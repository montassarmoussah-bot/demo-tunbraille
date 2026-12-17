"""SignoBoard · routeur automatique sur grille (2 couches, pas de 0,25 mm) pour signoboard.kicad_pcb.
Chaque net est relié pastille par pastille (A* avec vias, pistes horizontales dessus et verticales dessous).
Quand une liaison ne passe pas, on cherche le chemin qui gêne le moins de pistes déjà posées, on arrache ces pistes,
on pose la liaison, puis on refait les nets arrachés (« rip-up and reroute »). Les cases disputées coûtent de plus en plus cher.
Le script repart d'une carte neuve (gen_pcb.py). Lancer avec le Python de KiCad.
by TunBraille · Project STEM4ALL"""
import os, sys, math, heapq, time, subprocess, collections
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
import pcbnew
from definition import POWER, SIGNAL, W, H

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PCB = os.path.join(HERE, 'signoboard.kicad_pcb')
G = 0.25                                  # pas de la grille (mm)
NX, NY = int(W / G) + 1, int(H / G) + 1
CLR, CLR_P, MARGE = 0.2, 0.3, 0.03        # isolation : classe Default, classe Moteurs (pistes ≥ 1,2 mm), marge de grille
EDGE = 0.6                                # distance minimale au bord de la carte
VIA_COST = 14.0
PREF = ((1.0, 1.7), (1.7, 1.0))           # coût (horizontal, vertical) sur F.Cu puis B.Cu
PEN = 40.0                                # coût d'une case occupée par une autre piste (recherche des pistes à arracher)
HISTW = 1.5                               # coût ajouté par conflit passé sur une case
MAX_RIP = 10
mm = pcbnew.FromMM; tomm = pcbnew.ToMM


def width(net):
    return 0.5 if net == 'GND' else POWER.get(net, SIGNAL)


def via_size(net):
    return (1.0, 0.5) if width(net) >= 1.0 else (0.7, 0.35)


def dil(mask, k):
    out = mask.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            if dx * dx + dy * dy > k * k or (dx == 0 and dy == 0):
                continue
            sy0, sy1 = max(0, dy), NY + min(0, dy); sx0, sx1 = max(0, dx), NX + min(0, dx)
            out[:, sy0:sy1, sx0:sx1] |= mask[:, sy0 - dy:sy1 - dy, sx0 - dx:sx1 - dx]
    return out


class Grid:
    def __init__(self, b):
        self.pad = np.full((2, NY, NX), -1, dtype=np.int32)      # pastilles : -1 libre, -2 interdit, sinon net
        self.trk = np.full((2, NY, NX), -1, dtype=np.int32)      # pistes et vias
        self.names, self.ids = {}, {}
        yy, xx = np.mgrid[0:NY, 0:NX]; self.X = xx * G; self.Y = yy * G
        r = 5.0; dx = np.maximum(np.maximum(r - self.X, self.X - (W - r)), 0); dy = np.maximum(np.maximum(r - self.Y, self.Y - (H - r)), 0)
        inside = (np.hypot(dx, dy) <= r - EDGE) & (self.X >= EDGE) & (self.X <= W - EDGE) & (self.Y >= EDGE) & (self.Y <= H - EDGE)
        self.pad[:, ~inside] = -2
        for f in b.GetFootprints():
            for p in f.Pads():
                self.stamp_pad(p)

    def nid(self, name):
        if name not in self.ids:
            self.ids[name] = len(self.ids); self.names[self.ids[name]] = name
        return self.ids[name]

    def cells_box(self, x0, y0, x1, y1):
        return max(0, int(math.floor(x0 / G))), max(0, int(math.floor(y0 / G))), min(NX - 1, int(math.ceil(x1 / G))), min(NY - 1, int(math.ceil(y1 / G)))

    def stamp_pad(self, p):
        bb = p.GetBoundingBox(); x0, y0, x1, y1 = tomm(bb.GetLeft()), tomm(bb.GetTop()), tomm(bb.GetRight()), tomm(bb.GetBottom())
        net = p.GetNetname(); npth = p.GetAttribute() == pcbnew.PAD_ATTRIB_NPTH
        v = -2 if (npth or not net or net.startswith('unconnected-')) else self.nid(net)
        if npth and tomm(p.GetDrillSize().x) > 3:          # trou de fixation : place pour la tête de vis
            cx, cy = tomm(p.GetPosition().x), tomm(p.GetPosition().y)
            i0, j0, i1, j1 = self.cells_box(cx - 3.2, cy - 3.2, cx + 3.2, cy + 3.2)
            m = np.hypot(self.X[j0:j1 + 1, i0:i1 + 1] - cx, self.Y[j0:j1 + 1, i0:i1 + 1] - cy) <= 3.2
            self.pad[:, j0:j1 + 1, i0:i1 + 1][:, m] = -2
            return
        i0, j0, i1, j1 = self.cells_box(x0, y0, x1, y1)
        for j in range(j0, j1 + 1):
            for i in range(i0, i1 + 1):
                if p.HitTest(pcbnew.VECTOR2I(mm(i * G), mm(j * G)), mm(0.19)):
                    for L, lay in enumerate((pcbnew.F_Cu, pcbnew.B_Cu)):
                        if p.IsOnLayer(lay) and self.pad[L, j, i] != -2:
                            self.pad[L, j, i] = v

    def stamp_seg(self, L, x0, y0, x1, y1, hw, v):
        i0, j0, i1, j1 = self.cells_box(min(x0, x1) - hw - 0.25, min(y0, y1) - hw - 0.25, max(x0, x1) + hw + 0.25, max(y0, y1) + hw + 0.25)
        X, Y = self.X[j0:j1 + 1, i0:i1 + 1], self.Y[j0:j1 + 1, i0:i1 + 1]
        dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / l2, 0, 1) if l2 > 0 else 0
        d = np.hypot(X - (x0 + t * dx), Y - (y0 + t * dy))
        sub = self.trk[L, j0:j1 + 1, i0:i1 + 1]
        sub[(d <= hw + 0.19) & ((sub == -1) | (sub == v))] = v       # +0,19 : le cuivre déborde des centres de cases

    def masks(self, n, r):
        """(dur, mou) : cases interdites au net n pour une piste de demi-largeur r, à cause des pastilles (dur) ou des pistes (mou)"""
        power = [i for i, nm in self.names.items() if width(nm) >= 1.2]
        cl = CLR_P if width(self.names[n]) >= 1.2 else CLR
        k1, k2 = (int(math.ceil((r + c + MARGE) / G + 0.5)) for c in (cl, CLR_P))
        out = []
        for a in (self.pad, self.trk):
            f = (a != -1) & (a != n); pw = np.isin(a, power) & f
            out.append(dil(f & ~pw, k1) | dil(pw, k2))
        own = (self.pad == n) | (self.trk == n)
        for m in out:
            m[own] = False
        return out[0], out[1], max(k1, k2)


MOVES = [(1, 0, 1.0), (-1, 0, 1.0), (0, 1, 1.0), (0, -1, 1.0), (1, 1, 1.4142), (1, -1, 1.4142), (-1, 1, 1.4142), (-1, -1, 1.4142)]


def recent_via(prev, s, k=8):
    """une via vient d'être posée quelques cases plus tôt : on n'en pose pas une deuxième juste à côté (perçages trop proches)"""
    t = s
    for _ in range(k):
        p = prev.get(t)
        if p is None:
            return False
        if p[0] != t[0]:
            return True
        t = p
    return False


def astar(srcs, tgt_cells, tgt_xy, blk, vblk, hist, soft=None, vsoft=None):
    tx, ty = tgt_xy; tg = set(tgt_cells)
    h = lambda j, i: max(abs(i - tx), abs(j - ty)) + 0.4142 * min(abs(i - tx), abs(j - ty))
    dist, prev, pq = {}, {}, []
    for s in srcs:
        dist[s] = 0.0; heapq.heappush(pq, (h(s[1], s[2]), 0.0, s))
    n = 0
    while pq:
        f, g, s = heapq.heappop(pq)
        if g > dist.get(s, 1e18):
            continue
        if s in tg:
            path = [s]
            while path[-1] in prev:
                path.append(prev[path[-1]])
            return path[::-1]
        n += 1
        if n > 500000:
            return None
        L, j, i = s
        for di, dj, c in MOVES:
            ii, jj = i + di, j + dj
            if not (0 <= ii < NX and 0 <= jj < NY) or blk[L, jj, ii]:
                continue
            if di and dj and (blk[L, j, ii] and blk[L, jj, i]):
                continue
            ng = g + c * (PREF[L][0] if dj == 0 else PREF[L][1] if di == 0 else 1.15) + hist[L, jj, ii]
            if soft is not None and soft[L, jj, ii]:
                ng += PEN
            t = (L, jj, ii)
            if ng < dist.get(t, 1e18):
                dist[t] = ng; prev[t] = s; heapq.heappush(pq, (ng + h(jj, ii), ng, t))
        if not vblk[j, i] and not blk[1 - L, j, i] and not recent_via(prev, s):
            t = (1 - L, j, i); ng = g + VIA_COST + (PEN if vsoft is not None and vsoft[j, i] else 0)
            if ng < dist.get(t, 1e18):
                dist[t] = ng; prev[t] = s; heapq.heappush(pq, (ng + h(j, i), ng, t))
    return None


def simplify(path):
    """liste de cases → [(couche, [(x, y)…]), …] en gardant seulement les coins"""
    runs = []; cur = [path[0]]
    for a in path[1:]:
        if a[0] != cur[-1][0]:
            runs.append(cur); cur = [a]
        else:
            cur.append(a)
    runs.append(cur); out = []
    for r in runs:
        pts = [r[0]]
        for k in range(1, len(r) - 1):
            a, b, c = pts[-1], r[k], r[k + 1]
            if (b[1] - a[1]) * (c[2] - b[2]) != (b[2] - a[2]) * (c[1] - b[1]):
                pts.append(b)
        if len(r) > 1:
            pts.append(r[-1])
        out.append((r[0][0], [(p[2] * G, p[1] * G) for p in pts]))
    return out


class Router:
    def __init__(self, b):
        self.b = b; self.gr = Grid(b)
        self.pads = collections.defaultdict(list)
        for f in b.GetFootprints():
            for p in f.Pads():
                nm = p.GetNetname()
                if nm and not nm.startswith('unconnected-'):
                    self.pads[nm].append((tomm(p.GetPosition().x), tomm(p.GetPosition().y), p, f.GetReference() + '.' + p.GetNumber()))
        self.segs = collections.defaultdict(list)     # net → [(couche, x0, y0, x1, y1, largeur)]
        self.vias = collections.defaultdict(list)     # net → [(x, y, diamètre, perçage)]
        self.hist = np.zeros((2, NY, NX), dtype=np.float32)
        self.fails = {}; self.rips = collections.Counter()

    def rebuild(self):
        g = self.gr; g.trk.fill(-1)
        for nm, ss in self.segs.items():
            n = g.ids[nm]
            for L, x0, y0, x1, y1, w in ss:
                g.stamp_seg(L, x0, y0, x1, y1, w / 2, n)
            for x, y, d, _ in self.vias[nm]:
                for L in (0, 1):
                    g.stamp_seg(L, x, y, x, y, d / 2, n)

    def cells_of(self, n, p):
        g = self.gr; bb = p.GetBoundingBox(); i0, j0, i1, j1 = g.cells_box(tomm(bb.GetLeft()), tomm(bb.GetTop()), tomm(bb.GetRight()), tomm(bb.GetBottom()))
        return [(L, j, i) for j in range(j0, j1 + 1) for i in range(i0, i1 + 1) for L in (0, 1)
                if g.pad[L, j, i] == n and p.HitTest(pcbnew.VECTOR2I(mm(i * G), mm(j * G)), mm(0.06))]

    def state(self, n, w):
        vd, _ = via_size(self.gr.names[n])
        hard, soft, k = self.gr.masks(n, w / 2)
        vh, vs, _ = self.gr.masks(n, vd / 2)
        return dict(blk=hard | soft, hard=hard, soft=soft, k=k, vblk=(vh | vs).any(0), vhard=vh.any(0), vsoft=vs.any(0))

    def route_net(self, name, queue):
        g = self.gr; n = g.nid(name); w0 = width(name); vd, vdr = via_size(name)
        if self.segs[name] or self.vias[name]:
            self.segs[name] = []; self.vias[name] = []; self.rebuild()
        ps = self.pads[name]; fails = []
        st = self.state(n, w0)
        done = [ps[0]]; todo = list(ps[1:]); tree = set(self.cells_of(n, ps[0][2]))
        while todo:
            todo.sort(key=lambda q: min(math.dist(q[:2], d[:2]) for d in done))
            x, y, p, lab = todo.pop(0)
            tgt = self.cells_of(n, p); txy = (int(round(x / G)), int(round(y / G)))
            if not tgt:
                fails.append(lab); continue
            if tree & set(tgt):
                done.append((x, y, p, lab)); tree |= set(tgt); continue
            w = w0
            path = astar(list(tree), tgt, txy, st['blk'], st['vblk'], self.hist)
            if not path and w0 > 0.3:                                    # une piste plus fine passe parfois
                w = 0.8 if w0 >= 1.2 else 0.5 if w0 >= 0.8 else 0.3
                s2 = self.state(n, w); path = astar(list(tree), tgt, txy, s2['blk'], s2['vblk'], self.hist)
                if not path:
                    w = w0
            if not path and self.rips[name] < MAX_RIP:
                # chemin qui gêne le moins de pistes posées ; on arrache ces pistes et on repose la liaison
                soft_path = astar(list(tree), tgt, txy, st['hard'], st['vhard'], self.hist, st['soft'], st['vsoft'])
                if soft_path:
                    k = st['k']; victims = set()
                    for (L, j, i) in soft_path:
                        if st['soft'][L, j, i] or st['vsoft'][j, i]:
                            win = g.trk[:, max(0, j - k):j + k + 1, max(0, i - k):i + k + 1]
                            victims |= {int(v) for v in np.unique(win) if v >= 0 and v != n}
                            self.hist[:, j, i] += HISTW
                    if victims:
                        for v in victims:
                            vn = g.names[v]; self.segs[vn] = []; self.vias[vn] = []; self.rips[vn] += 1
                            if vn not in queue:
                                queue.append(vn)
                        self.rips[name] += 1; self.rebuild(); st = self.state(n, w0)
                        path = astar(list(tree), tgt, txy, st['blk'], st['vblk'], self.hist)
            if not path:
                fails.append(lab); done.append((x, y, p, lab)); tree |= set(tgt); continue
            for L, pts in simplify(path):
                for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                    self.segs[name].append((L, x0, y0, x1, y1, w)); g.stamp_seg(L, x0, y0, x1, y1, w / 2, n)
            for a, c in zip(path, path[1:]):
                if a[0] != c[0]:
                    x0, y0 = a[2] * G, a[1] * G; self.vias[name].append((x0, y0, vd, vdr))
                    for L in (0, 1):
                        g.stamp_seg(L, x0, y0, x0, y0, vd / 2, n)
            tree |= set(path) | set(tgt); done.append((x, y, p, lab))
            if w != w0:
                st = self.state(n, w0)
        self.fails[name] = fails

    def run(self):
        def mst(ps):
            return sum(math.dist(ps[0][:2], q[:2]) for q in ps[1:])
        order = sorted((n for n in self.pads if len(self.pads[n]) > 1), key=lambda n: (n == 'GND', -width(n) if width(n) >= 0.8 and n != 'GND' else 0, mst(self.pads[n])))
        queue = collections.deque(order); t0 = time.time(); k = 0
        while queue and k < 900:
            name = queue.popleft(); k += 1
            self.route_net(name, queue)
            print(f'{k:4d} {name:12s} file {len(queue):3d}  échecs {sum(len(v) for v in self.fails.values()):2d}  {time.time() - t0:6.1f} s', flush=True)
        return {n: f for n, f in self.fails.items() if f}

    def write(self):
        b = self.b; ntr = nv = 0
        for name, ss in self.segs.items():
            ni = b.FindNet(name)
            for L, x0, y0, x1, y1, w in ss:
                t = pcbnew.PCB_TRACK(b); t.SetStart(pcbnew.VECTOR2I(mm(x0), mm(y0))); t.SetEnd(pcbnew.VECTOR2I(mm(x1), mm(y1)))
                t.SetWidth(mm(w)); t.SetLayer(pcbnew.F_Cu if L == 0 else pcbnew.B_Cu); t.SetNet(ni); b.Add(t); ntr += 1
            for x, y, d, dr in self.vias[name]:
                v = pcbnew.PCB_VIA(b); v.SetPosition(pcbnew.VECTOR2I(mm(x), mm(y))); v.SetWidth(mm(d)); v.SetDrill(mm(dr)); v.SetNet(ni); b.Add(v); nv += 1
        pcbnew.SaveBoard(PCB, b)
        return ntr, nv


def main():
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'gen_pcb.py')], capture_output=True)   # carte neuve, sans pistes
    r = Router(pcbnew.LoadBoard(PCB))
    fails = r.run(); ntr, nv = r.write()
    print(f'pistes {ntr}, vias {nv}, liaisons en échec {sum(len(v) for v in fails.values())}')
    for n, f in fails.items():
        print('  ÉCHEC', n, ', '.join(f))


if __name__ == '__main__':
    main()

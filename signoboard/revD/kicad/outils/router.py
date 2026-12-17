"""SignoBoard · routeur automatique sur grille (2 couches, pas de 0,25 mm).
Chaque net est relié pastille par pastille (A* avec vias, pistes horizontales dessus et verticales dessous).
Les distances aux pastilles et aux pistes sont exactes : il passe entre les pattes fines des CMS.
Quand une liaison ne passe pas, on cherche le chemin qui gêne le moins de pistes déjà posées, on arrache ces pistes,
on pose la liaison, puis on refait les nets arrachés (« rip-up and reroute »). Les cases disputées coûtent de plus en plus cher.
Lancer avec le Python de KiCad, après gen_pcb.py :  router.py [carte_de_départ.kicad_pcb carte_routée.kicad_pcb]
by TunBraille · Project STEM4ALL"""
import os, sys, math, heapq, time, collections
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
import pcbnew
from definition import POWER, SIGNAL, W, H, RAYON

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PCB = os.path.join(HERE, 'signoboard_revD.kicad_pcb')
ENTREE, SORTIE = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else (PCB, PCB)
G = 0.25                                  # pas de la grille (mm)
NX, NY = int(W / G) + 1, int(H / G) + 1
CLR = 0.245                               # isolation visée (règle : 0,2 mm ; une diagonale passe un peu plus près que ses deux cases)
EDGE = 0.55                               # cuivre au bord de la carte
VIA_COST = 14.0
PREF = ((1.0, 1.7), (1.7, 1.0))           # coût (horizontal, vertical) sur F.Cu puis B.Cu
PEN = 40.0                                # coût d'une case occupée par une autre piste (recherche des pistes à arracher)
HISTW = 1.5                               # coût ajouté par conflit passé sur une case
MAX_RIP = 12
mm = pcbnew.FromMM; tomm = pcbnew.ToMM
COUCHES = (pcbnew.F_Cu, pcbnew.B_Cu)


def width(net):
    return 0.5 if net == 'GND' else POWER.get(net, SIGNAL)


def via_size(net):
    return (0.9, 0.45) if width(net) >= 0.6 else (0.6, 0.3)


class Grid:
    """Pour chaque demi-largeur r (piste ou via), une carte dit quel net interdit chaque case : −1 libre, n° de net, −2 interdit à tous."""
    def __init__(self, b):
        self.names, self.ids = {}, {}
        yy, xx = np.mgrid[0:NY, 0:NX]; self.X = xx * G; self.Y = yy * G
        r = RAYON; dx = np.maximum(np.maximum(r - self.X, self.X - (W - r)), 0); dy = np.maximum(np.maximum(r - self.Y, self.Y - (H - r)), 0)
        self.bord = np.where((dx > 0) & (dy > 0), r - np.hypot(dx, dy), np.minimum.reduce([self.X, W - self.X, self.Y, H - self.Y]))
        self.pads = [p for f in b.GetFootprints() for p in f.Pads()]
        for p in self.pads:
            if p.GetNetname() and not p.GetNetname().startswith('unconnected-'):
                self.nid(p.GetNetname())
        u = [p.GetBoundingBox() for p in b.FindFootprintByReference('U2').Pads() if p.GetNumber() == '21']          # dessus réservé aux vias thermiques
        self.semelle = [tuple(tomm(v) for v in (q.GetLeft(), q.GetTop(), q.GetRight(), q.GetBottom())) for q in u]
        self.pad, self.trk, self.tracks = {}, {}, []
        self.novia_pad = np.zeros((NY, NX), bool)
        for p in self.pads:
            for j, i in self.cells(p, 0.36):
                self.novia_pad[j, i] = True
        self.novia = self.novia_pad.copy()

    def nid(self, name):
        if name not in self.ids:
            self.ids[name] = len(self.ids); self.names[self.ids[name]] = name
        return self.ids[name]

    def box(self, x0, y0, x1, y1):
        return max(0, int(math.floor(x0 / G))), max(0, int(math.floor(y0 / G))), min(NX - 1, int(math.ceil(x1 / G))), min(NY - 1, int(math.ceil(y1 / G)))

    def cells(self, p, acc):
        """cases dont le centre est à moins de acc mm de la pastille"""
        bb = p.GetBoundingBox(); i0, j0, i1, j1 = self.box(tomm(bb.GetLeft()) - acc, tomm(bb.GetTop()) - acc, tomm(bb.GetRight()) + acc, tomm(bb.GetBottom()) + acc); a = mm(acc)
        return [(j, i) for j in range(j0, j1 + 1) for i in range(i0, i1 + 1) if p.HitTest(pcbnew.VECTOR2I(mm(i * G), mm(j * G)), a)]

    def ready(self, r):
        """carte des pastilles pour la demi-largeur r (calculée une fois)"""
        if r in self.pad:
            return
        a = np.full((2, NY, NX), -1, np.int32); a[:, self.bord < EDGE + r] = -2
        for p in self.pads:
            npth = p.GetAttribute() == pcbnew.PAD_ATTRIB_NPTH; v = -2 if npth else self.ids.get(p.GetNetname(), -2)
            acc = r + CLR + (0.05 if npth else 0)
            if npth and tomm(p.GetDrillSize().x) > 3:
                acc = r + 2.1                                        # entretoise et tête de vis
            cc = self.cells(p, acc)
            for L, lay in enumerate(COUCHES):
                if npth or p.IsOnLayer(lay):
                    for j, i in cc:
                        o = a[L, j, i]; a[L, j, i] = v if o == -1 or o == v else -2
        g = self.ids['GND']; d = r + CLR
        for x0, y0, x1, y1 in self.semelle:
            m = np.hypot(np.maximum(np.maximum(x0 - self.X, self.X - x1), 0), np.maximum(np.maximum(y0 - self.Y, self.Y - y1), 0)) <= d
            t = a[0]; t[m & (t != -1) & (t != g)] = -2; t[m & (t == -1)] = g
        self.pad[r] = a; self.trk[r] = np.full((2, NY, NX), -1, np.int32)
        for q in self.tracks:
            self.paint(r, *q)

    def paint(self, r, L, x0, y0, x1, y1, hw, v):
        d0 = hw + r + CLR; i0, j0, i1, j1 = self.box(min(x0, x1) - d0, min(y0, y1) - d0, max(x0, x1) + d0, max(y0, y1) + d0)
        X, Y = self.X[j0:j1 + 1, i0:i1 + 1], self.Y[j0:j1 + 1, i0:i1 + 1]; dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy
        t = np.clip(((X - x0) * dx + (Y - y0) * dy) / l2, 0, 1) if l2 > 0 else 0
        m = np.hypot(X - (x0 + t * dx), Y - (y0 + t * dy)) < d0 - 1e-6; sub = self.trk[r][L, j0:j1 + 1, i0:i1 + 1]
        sub[m & (sub != -1) & (sub != v)] = -2; sub[m & (sub == -1)] = v

    def stamp(self, *q):
        self.tracks.append(q)
        for r in self.trk:
            self.paint(r, *q)

    def stamp_via(self, x, y, d, v):
        for L in (0, 1):
            self.stamp(L, x, y, x, y, d / 2, v)
        self.novia |= np.hypot(self.X - x, self.Y - y) < 1.0          # perçages espacés, même dans un même net

    def reset(self):
        self.tracks = []; self.novia = self.novia_pad.copy()
        for a in self.trk.values():
            a.fill(-1)

    def masks(self, n, r):
        self.ready(r); p, t = self.pad[r], self.trk[r]
        return (p != -1) & (p != n), (t != -1) & (t != n)


MOVES = [(1, 0, 1.0), (-1, 0, 1.0), (0, 1, 1.0), (0, -1, 1.0), (1, 1, 1.4142), (1, -1, 1.4142), (-1, 1, 1.4142), (-1, -1, 1.4142)]


def recent_via(prev, s, k=4):
    """une via vient d'être posée quelques cases plus tôt : pas de deuxième via juste à côté"""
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
    tx, ty = tgt_xy; tg = {t for t in tgt_cells if not blk[t]}; srcs = [q for q in srcs if not blk[q]]          # départ et arrivée à bonne distance des voisins
    if not tg or not srcs:
        return None
    blk = blk.tolist(); vblk = vblk.tolist(); hist = hist.tolist()
    soft = None if soft is None else soft.tolist(); vsoft = None if vsoft is None else vsoft.tolist()
    h = lambda j, i: max(abs(i - tx), abs(j - ty)) + 0.4142 * min(abs(i - tx), abs(j - ty))
    dist, prev, pq = {}, {}, []
    for s in srcs:
        dist[s] = 0.0; heapq.heappush(pq, (h(s[1], s[2]), 0.0, s))
    while pq:
        f, g, s = heapq.heappop(pq)
        if g > dist.get(s, 1e18):
            continue
        if s in tg:
            path = [s]
            while path[-1] in prev:
                path.append(prev[path[-1]])
            return path[::-1]
        L, j, i = s; B = blk[L]; HL = hist[L]; pf = PREF[L]
        for di, dj, c in MOVES:
            ii, jj = i + di, j + dj
            if not (0 <= ii < NX and 0 <= jj < NY) or B[jj][ii]:
                continue
            ng = g + c * (pf[0] if dj == 0 else pf[1] if di == 0 else 1.15) + HL[jj][ii]
            if soft is not None and soft[L][jj][ii]:
                ng += PEN
            t = (L, jj, ii)
            if ng < dist.get(t, 1e18):
                dist[t] = ng; prev[t] = s; heapq.heappush(pq, (ng + h(jj, ii), ng, t))
        if not vblk[j][i] and not blk[1 - L][j][i] and not recent_via(prev, s):
            t = (1 - L, j, i); ng = g + VIA_COST + (PEN if vsoft is not None and vsoft[j][i] else 0)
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
        self.b = b; self.gr = Grid(b); self.pads = collections.defaultdict(list)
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
        g = self.gr; g.reset()
        for nm, ss in self.segs.items():
            for L, x0, y0, x1, y1, w in ss:
                g.stamp(L, x0, y0, x1, y1, w / 2, g.ids[nm])
        for nm, vs in self.vias.items():
            for x, y, d, _ in vs:
                g.stamp_via(x, y, d, g.ids[nm])

    def cells_of(self, p):
        cc = self.gr.cells(p, 0)
        return [(L, j, i) for L, lay in enumerate(COUCHES) if p.IsOnLayer(lay) for j, i in cc]

    def state(self, n, w):
        vd, _ = via_size(self.gr.names[n]); g = self.gr
        hard, soft = g.masks(n, w / 2); vh, vs = g.masks(n, vd / 2)
        return dict(blk=hard | soft, hard=hard, soft=soft, vblk=(vh | vs).any(0) | g.novia, vhard=vh.any(0) | g.novia_pad, vsoft=vs.any(0) | g.novia)

    def genants(self, n, path, w, vd):
        """nets dont une piste est trop près du chemin"""
        g = self.gr; out = set(); cells = [(a[0], a[2] * G, a[1] * G, w / 2) for a in path]
        for a, c in zip(path, path[1:]):
            if a[0] != c[0]:
                cells += [(L, a[2] * G, a[1] * G, vd / 2) for L in (0, 1)]
        for L in (0, 1):
            q = np.array([c[1:] for c in cells if c[0] == L])
            for T, x0, y0, x1, y1, hw, v in g.tracks:
                if T != L or v == n or v in out or not len(q):
                    continue
                dx, dy = x1 - x0, y1 - y0; l2 = dx * dx + dy * dy
                t = np.clip(((q[:, 0] - x0) * dx + (q[:, 1] - y0) * dy) / l2, 0, 1) if l2 > 0 else 0
                if (np.hypot(q[:, 0] - x0 - t * dx, q[:, 1] - y0 - t * dy) < hw + q[:, 2] + CLR).any():
                    out.add(v)
        return out

    def route_net(self, name, queue):
        g = self.gr; n = g.nid(name); w0 = width(name); vd, vdr = via_size(name)
        if self.segs[name] or self.vias[name]:
            self.segs[name] = []; self.vias[name] = []; self.rebuild()
        ps = self.pads[name]; fails = []
        done = [ps[0]]; todo = list(ps[1:]); tree = set(self.cells_of(ps[0][2]))
        larg = [w0] + [q for q in (0.8, 0.5, 0.35, 0.25) if q < w0]

        def essai(w, tgt, txy):
            s = self.state(n, w); return astar(list(tree), tgt, txy, s['blk'], s['vblk'], self.hist)

        def cherche(tgt, txy):
            """la piste la plus large qui passe ; la plus fine en deuxième, pour savoir tout de suite si c'est possible"""
            pa = essai(w0, tgt, txy)
            if pa or len(larg) == 1:
                return pa, w0
            fin = essai(larg[-1], tgt, txy)
            if fin:
                for w in larg[1:-1]:
                    pa = essai(w, tgt, txy)
                    if pa:
                        return pa, w
            return fin, larg[-1]

        while todo:
            todo.sort(key=lambda q: min(math.dist(q[:2], d[:2]) for d in done))
            x, y, p, lab = todo.pop(0); tgt = self.cells_of(p); txy = (int(round(x / G)), int(round(y / G)))
            if not tgt:
                fails.append(lab); continue
            if tree & set(tgt):
                done.append((x, y, p, lab)); tree |= set(tgt); continue
            path, w = cherche(tgt, txy)
            if not path and self.rips[name] < MAX_RIP:
                for ws in larg:                                           # chemin qui gêne le moins de pistes posées ; on les arrache
                    st = self.state(n, ws); sp = astar(list(tree), tgt, txy, st['hard'], st['vhard'], self.hist, st['soft'], st['vsoft'])
                    if sp:
                        break
                if sp:
                    for L, j, i in sp:
                        if st['soft'][L, j, i]:
                            self.hist[L, j, i] += HISTW
                    victims = self.genants(n, sp, ws, vd)
                    for v in victims:
                        vn = g.names[v]; self.segs[vn] = []; self.vias[vn] = []; self.rips[vn] += 1
                        if vn not in queue:
                            queue.append(vn)
                    if victims:
                        self.rips[name] += 1; self.rebuild(); path, w = cherche(tgt, txy)
            if not path:
                fails.append(lab); done.append((x, y, p, lab)); tree |= set(tgt); continue
            for L, pts in simplify(path):
                for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                    self.segs[name].append((L, x0, y0, x1, y1, w)); g.stamp(L, x0, y0, x1, y1, w / 2, n)
            for a, c in zip(path, path[1:]):
                if a[0] != c[0]:
                    self.vias[name].append((a[2] * G, a[1] * G, vd, vdr)); g.stamp_via(a[2] * G, a[1] * G, vd, n)
            tree |= set(path) | set(tgt); done.append((x, y, p, lab))
        self.fails[name] = fails

    def run(self):
        def mst(ps):
            return sum(math.dist(ps[0][:2], q[:2]) for q in ps[1:])
        order = sorted((n for n in self.pads if len(self.pads[n]) > 1), key=lambda n: (n == 'GND', n != 'N_SWB', n != 'N_BST', -width(n) if width(n) >= 0.8 else 0, mst(self.pads[n])))
        queue = collections.deque(order); t0 = time.time(); k = 0
        while queue and k < 900:
            name = queue.popleft(); k += 1
            self.route_net(name, queue)
            print(f'{k:4d} {name:12s} file {len(queue):3d}  échecs {sum(len(v) for v in self.fails.values()):2d}  {time.time() - t0:6.1f} s {self.fails[name] or ""}', flush=True)
        return {n: f for n, f in self.fails.items() if f}

    def write(self):
        b = self.b; ntr = nv = 0
        for name, ss in self.segs.items():
            ni = b.FindNet(name)
            for L, x0, y0, x1, y1, w in ss:
                t = pcbnew.PCB_TRACK(b); t.SetStart(pcbnew.VECTOR2I(mm(x0), mm(y0))); t.SetEnd(pcbnew.VECTOR2I(mm(x1), mm(y1)))
                t.SetWidth(mm(w)); t.SetLayer(COUCHES[L]); t.SetNet(ni); b.Add(t); ntr += 1
            for x, y, d, dr in self.vias[name]:
                v = pcbnew.PCB_VIA(b); v.SetPosition(pcbnew.VECTOR2I(mm(x), mm(y))); v.SetWidth(mm(d)); v.SetDrill(mm(dr)); v.SetNet(ni); b.Add(v); nv += 1
        pcbnew.SaveBoard(SORTIE, b)
        return ntr, nv


def main():
    r = Router(pcbnew.LoadBoard(ENTREE))
    fails = r.run(); ntr, nv = r.write()
    for nm, ss in r.segs.items():                                  # pistes de puissance amincies, à relire
        fin = [q for q in ss if q[5] < width(nm)]
        if fin and nm != 'GND':
            print(f'  aminci : {nm} {min(q[5] for q in fin)} mm sur {sum(math.dist(q[1:3], q[3:5]) for q in fin):.0f} mm (prévu {width(nm)}), de {tuple(round(v, 1) for v in fin[0][1:3])} à {tuple(round(v, 1) for v in fin[-1][3:5])}')
    print(f'pistes {ntr}, vias {nv}, liaisons en échec {sum(len(v) for v in fails.values())}')
    for n, f in fails.items():
        print('  ÉCHEC', n, ', '.join(f))


if __name__ == '__main__':
    main()

"""SignoBoard rév. C · boîtier imprimé en 3D : base, plaque tactile (braille français) et 4 entretoises.
Les formes viennent du circuit imprimé (../kicad/signoboard.kicad_pcb) : contour, trous de fixation et zones des composants.
Chaque couche est une forme 2D extrudée ; KiCad (kicad-cli, moteur OpenCascade) en fait des maillages STL fermés.
Lancer avec le Python de KiCad :  "C:\\Program Files\\KiCad\\10.0\\bin\\python.exe" boitier.py
by TunBraille · Project STEM4ALL"""
import os, sys, math, re, struct, subprocess, tempfile
import numpy as np
import pcbnew as P

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'kicad', 'outils'))
from definition import ZONES, HDR, W, H                     # noqa: E402

CLI = os.path.join(os.path.dirname(sys.executable), 'kicad-cli.exe')
PCB = os.path.join(HERE, '..', 'kicad', 'signoboard.kicad_pcb')
mm, tomm = P.FromMM, P.ToMM

# ------------------------------------------------------------------ cotes (mm)
T_FLOOR, H_SO, T_PCB, GAP, T_PLATE = 2.0, 8.0, 1.6, 3.6, 2.4
CLEAR, WALL, PLATE_CLEAR = 0.5, 2.4, 0.3
Z_PCB = T_FLOOR + H_SO                     # dessous de la carte
Z_TOP = Z_PCB + T_PCB                      # dessus de la carte
Z_PL0 = Z_TOP + GAP                        # dessous de la plaque
Z_PL1 = Z_PL0 + T_PLATE                    # dessus de la plaque = haut des murs
RIM_H, RIM_W, SINK_RIM = 0.6, 0.8, 1.5     # rebords des zones ; rebord autour du dissipateur du L298N
DOT_R, DOT_H, DOT_P = 0.75, 0.6, 2.5       # points braille : rayon de base, hauteur, pas (norme courante)
SO_D, PILOT_D, SLEEVE_D, HOLE_D, CB_D, CB_H = 7.0, 2.6, 6.0, 3.4, 6.6, 1.2
LOW = ('R_Axial', 'D_DO-35', 'D_DO-41', 'MountingHole')   # composants bas (< 3,2 mm) qui restent sous la plaque
HOLES = [(3.4, 3.4), (W - 3.4, 3.4), (3.4, H - 3.4), (W - 3.4, H - 3.4)]
BRL = {c: b for c, b in zip('abcdefghijklmno', (1, 3, 9, 25, 17, 11, 27, 19, 10, 26, 5, 7, 13, 29, 21))}   # braille français a…o


# ------------------------------------------------------------------ formes 2D (SHAPE_POLY_SET de KiCad)
def poly(pts):
    s = P.SHAPE_POLY_SET(); c = P.SHAPE_LINE_CHAIN()
    for x, y in pts:
        c.Append(mm(x), mm(y))
    c.SetClosed(True); s.AddOutline(c); return s


def circle(cx, cy, r, n=None):
    n = n or max(24, int(r * 12))
    return poly([(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n)])


def rrect(x, y, w, h, r, n=8):
    pts = []
    for cx, cy, a0 in [(x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]:
        for k in range(n + 1):
            a = math.radians(a0 + 90 * k / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return poly(pts)


def union(*ps):
    out = P.SHAPE_POLY_SET()
    for p in ps:
        out.BooleanAdd(p)
    return out


def minus(a, *bs):
    out = P.SHAPE_POLY_SET(a)
    for b in bs:
        out.BooleanSubtract(b)
    return out


def grow(p, d):
    q = P.SHAPE_POLY_SET(p); q.Inflate(mm(d), P.CORNER_STRATEGY_ROUND_ALL_CORNERS, mm(0.02)); return q


def contains(p, x, y):
    return p.Contains(P.VECTOR2I(mm(float(x)), mm(float(y))))


# ------------------------------------------------------------------ extrusion par kicad-cli
TMP = tempfile.mkdtemp(prefix='signoboard_boitier_')


def read_stl(path):
    txt = open(path, encoding='ascii', errors='ignore').read()
    v = np.array(re.findall(r'vertex\s+(\S+)\s+(\S+)\s+(\S+)', txt), dtype=np.float64)
    return v.reshape(-1, 3, 3)


def slab(region, z0, z1, name='couche'):
    """forme 2D extrudée de z0 à z1 → triangles (n, 3, 3) ; x vers la droite, y vers le haut (y = −y de la carte)"""
    if region.OutlineCount() == 0:
        return np.zeros((0, 3, 3))
    b = P.BOARD()
    for i in range(region.OutlineCount()):
        for ch in [region.Outline(i)] + [region.Hole(i, j) for j in range(region.HoleCount(i))]:
            s = P.PCB_SHAPE(b); s.SetShape(P.SHAPE_T_POLY); s.SetLayer(P.Edge_Cuts); s.SetWidth(mm(0.05))
            ps = P.SHAPE_POLY_SET(); ps.AddOutline(ch); s.SetPolyShape(ps); b.Add(s)
    b.GetDesignSettings().SetBoardThickness(mm(1.6))
    f = os.path.join(TMP, name + '.kicad_pcb'); o = f[:-10] + '.stl'
    P.SaveBoard(f, b)
    r = subprocess.run([CLI, 'pcb', 'export', 'stl', '--board-only', '-f', '-o', o, f], capture_output=True, text=True)
    if r.returncode or not os.path.exists(o):
        raise SystemExit(f'export STL impossible ({name}) : {r.stdout} {r.stderr}')
    t = read_stl(o); zmax = t[:, :, 2].max()
    t[:, :, 2] = np.where(t[:, :, 2] > zmax / 2, z1, z0)       # l'épaisseur exportée oublie cuivre et vernis : on remet les vraies cotes
    return t


def dot(x, y, z):
    """point braille : calotte sphérique fermée posée sur le plan z"""
    R = (DOT_R ** 2 + DOT_H ** 2) / (2 * DOT_H); zc = z + DOT_H - R; n, m = 20, 5
    rings = []
    for k in range(m + 1):                          # du bord (k = 0) au sommet (k = m)
        a0 = math.asin(DOT_R / R); a = a0 * (1 - k / m)
        rings.append([(x + R * math.sin(a) * math.cos(2 * math.pi * i / n), -(y + R * math.sin(a) * math.sin(2 * math.pi * i / n)), zc + R * math.cos(a)) for i in range(n)])
    tris = []
    for k in range(m):
        for i in range(n):
            a, b, c, d = rings[k][i], rings[k][(i + 1) % n], rings[k + 1][i], rings[k + 1][(i + 1) % n]
            tris += [(a, c, b), (b, c, d)] if k < m - 1 else [(a, c, b)]
    for i in range(n):                              # fond plat
        tris.append(((x, -y, z), rings[0][i], rings[0][(i + 1) % n]))
    return np.array(tris, dtype=np.float64)


def fits(x0, y0, support):
    """les 6 places de la cellule (et 0,9 mm autour de chaque point) sont sur la plaque, sans ouverture ni rebord"""
    return all(contains(support, x0 + (k // 3) * DOT_P + dx, y0 + (k % 3) * DOT_P + dy) for k in range(6) for dx, dy in [(0, 0), (0.9, 0), (-0.9, 0), (0, 0.9), (0, -0.9)])


def cell(letter, x0, y0, z, support):
    """cellule braille entière ; (x0, y0) = point 1 en haut à gauche, coordonnées de la carte"""
    if not fits(x0, y0, support):
        return [], 1
    return [dot(x0 + (k // 3) * DOT_P, y0 + (k % 3) * DOT_P, z) for k in range(6) if BRL[letter] & (1 << k)], 0


def spot(x, y, w, h, support):
    """place libre pour la lettre d'une zone : d'abord en haut à droite, puis en haut à gauche, puis ailleurs"""
    xs = [x + w - 6.0 - 0.5 * i for i in range(int((w - 8) / 0.5))]; ys = [y + 3.2 + 0.5 * j for j in range(int((h - 10) / 0.5))]
    for yy in ys:
        for xx in xs:
            if fits(xx, yy, support):
                return xx, yy
    return None


def orient(t):
    """triangles orientés vers l'extérieur (le maillage de kicad-cli l'est déjà ; les nôtres aussi)"""
    return t


def save(path, parts, dz=0.0):
    t = np.concatenate(parts).astype(np.float32); t[:, :, 2] += dz
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    with open(path, 'wb') as f:
        f.write(b'SignoBoard by TunBraille - Project STEM4ALL'.ljust(80, b' ')); f.write(struct.pack('<I', len(t)))
        rec = np.zeros(len(t), dtype=[('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]); rec['n'] = n; rec['v'] = t
        f.write(rec.tobytes())
    return t


def watertight(t):
    k = np.round(t.reshape(-1, 3), 3); _, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.reshape(-1, 3)
    e = np.sort(np.concatenate([inv[:, [0, 1]], inv[:, [1, 2]], inv[:, [2, 0]]]), axis=1)
    _, cnt = np.unique(e, axis=0, return_counts=True)
    return int((cnt % 2 != 0).sum())


# ------------------------------------------------------------------ pièces
def main():
    board = P.LoadBoard(PCB)
    crt = {}
    for f in board.GetFootprints():
        fp = str(f.GetFPID().GetLibItemName())
        c = f.GetCourtyard(P.F_CrtYd)
        if c.OutlineCount() and not fp.startswith(LOW):
            crt[f.GetReference()] = c
    cut = union(*[grow(c, 0.6) for c in crt.values()])          # ouvertures de la plaque : chaque composant haut, plus 0,6 mm

    inner = rrect(-CLEAR, -CLEAR, W + 2 * CLEAR, H + 2 * CLEAR, 5 + CLEAR)
    outer = rrect(-CLEAR - WALL, -CLEAR - WALL, W + 2 * (CLEAR + WALL), H + 2 * (CLEAR + WALL), 5 + CLEAR + WALL)
    plate = rrect(-CLEAR + PLATE_CLEAR, -CLEAR + PLATE_CLEAR, W + 2 * (CLEAR - PLATE_CLEAR), H + 2 * (CLEAR - PLATE_CLEAR), 5 + CLEAR - PLATE_CLEAR)
    holes = union(*[circle(x, y, HOLE_D / 2) for x, y in HOLES]); cbores = union(*[circle(x, y, CB_D / 2) for x, y in HOLES])
    pilots = union(*[circle(x, y, PILOT_D / 2) for x, y in HOLES])
    feet = union(*[circle(x, y, 5.2) for x, y in [(14, 14), (W - 14, 14), (14, H - 14), (W - 14, H - 14)]])

    # --- base : fond (logements de patins), entretoises de 8 mm, murs avec passage de la prise 7–12 V et encoches pour les doigts
    jack = board.FindFootprintByReference('J11').GetCourtyard(P.F_CrtYd).BBox()
    jy0, jy1 = tomm(jack.GetTop()) - 0.8, tomm(jack.GetBottom()) + 0.8
    slot = poly([(W - 2, jy0), (W + CLEAR + WALL + 1, jy0), (W + CLEAR + WALL + 1, jy1), (W - 2, jy1)])
    notches = union(circle(W / 2, -CLEAR - WALL / 2, 9), circle(W / 2, H + CLEAR + WALL / 2, 9))
    ring = minus(outer, inner)
    base = [slab(minus(outer, feet), 0, 1.0, 'fond1'), slab(outer, 1.0, 1.2, 'fond2'), slab(minus(outer, pilots), 1.2, T_FLOOR, 'fond3'),
            slab(minus(union(*[circle(x, y, SO_D / 2) for x, y in HOLES]), pilots), T_FLOOR, Z_PCB, 'entretoises'),
            slab(ring, T_FLOOR, Z_TOP, 'murs1'), slab(minus(ring, slot), Z_TOP, Z_PL1 - 4.0, 'murs2'), slab(minus(ring, slot, notches), Z_PL1 - 4.0, Z_PL1, 'murs3')]

    # --- plaque tactile
    solid = minus(plate, cut)
    top_support = minus(solid, cbores)
    pl = [slab(minus(solid, holes), Z_PL0, Z_PL0 + T_PLATE - CB_H, 'plaque1'), slab(top_support, Z_PL0 + T_PLATE - CB_H, Z_PL1, 'plaque2')]
    rims = union(*[minus(rrect(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 1.6), rrect(x + 0.6 + RIM_W, y + 0.6 + RIM_W, w - 1.2 - 2 * RIM_W, h - 1.2 - 2 * RIM_W, 1.6 - RIM_W)) for _, x, y, w, h, _ in ZONES])
    pl.append(slab(minus(rims, cut, cbores), Z_PL1, Z_PL1 + RIM_H, 'rebords'))
    u2 = grow(crt['U2'], 0.6)
    pl.append(slab(minus(grow(u2, 1.6), u2, cut), Z_PL1, Z_PL1 + SINK_RIM, 'dissipateur'))          # rebord : ne pas poser le doigt sur le dissipateur
    for yc in (127.0, 135.0):                                                                          # losange à côté de chaque connecteur de servo
        pl.append(slab(minus(poly([(187.2, yc - 1.6), (188.8, yc), (187.2, yc + 1.6), (185.6, yc)]), cut), Z_PL1, Z_PL1 + RIM_H, f'losange{int(yc)}'))
    flat = minus(top_support, rims)
    dots, skipped = [], 0
    for code, h in HDR.items():                                                                        # lettre de chaque groupe, au-dessus de ses broches
        if code != 'ALIM':
            cx = (h['xs'][0] + h['xs'][-1]) / 2; d, s = cell(code.lower(), cx - DOT_P / 2, h['yl'] - 3.5, Z_PL1, flat); dots += d; skipped += s
            if s:
                print('   lettre de barrette sans place :', code)
    for code, x, y, w, hh, _ in ZONES:                                                                 # lettre de chaque zone, dans son coin
        if code:
            pos = spot(x, y, w, hh, flat)
            if pos:
                d, s = cell(code.lower(), *pos, Z_PL1, flat); dots += d; skipped += s
            else:
                skipped += 1; print('   lettre de zone sans place :', code)
    pl += dots

    sleeves = [slab(minus(circle(0, 0, SLEEVE_D / 2), circle(0, 0, HOLE_D / 2)), 0, GAP, 'manchon')]
    sl = [np.concatenate([s + np.array([dx, dy, 0]) for s in sleeves]) for dx, dy in [(0, 0), (10, 0), (0, 10), (10, 10)]]

    out = os.path.join(HERE, 'stl'); os.makedirs(out, exist_ok=True)
    tb = save(os.path.join(out, 'SignoBoard_base.stl'), base)
    tp = save(os.path.join(out, 'SignoBoard_plaque_tactile_FR.stl'), pl, dz=-Z_PL0)
    ts = save(os.path.join(out, 'SignoBoard_entretoises_x4.stl'), sl)
    # aperçu monté : base + carte avec ses composants (export KiCad) + entretoises + plaque, chacun à sa place
    o = os.path.join(TMP, 'carte.stl')
    subprocess.run([CLI, 'pcb', 'export', 'stl', '--subst-models', '-f', '-o', o, PCB], capture_output=True)
    carte = read_stl(o); carte[:, :, 2] += Z_PCB                     # le dessous de la carte est à z = 0 dans l'export
    man = [np.concatenate(sleeves) + np.array([x, -y, Z_TOP]) for x, y in HOLES]
    save(os.path.join(out, 'SignoBoard_apercu_monte.stl'), base + [carte] + man + pl)

    # --- vérifications
    print(f'cotes : carte z {Z_PCB}–{Z_TOP} mm, plaque z {Z_PL0}–{Z_PL1} mm, base {W + 2 * (CLEAR + WALL):.1f} × {H + 2 * (CLEAR + WALL):.1f} × {Z_PL1:.1f} mm')
    for nm, t in [('base', tb), ('plaque', tp), ('entretoises', ts)]:
        lo, hi = t.reshape(-1, 3).min(0), t.reshape(-1, 3).max(0)
        print(f'{nm:12s} {len(t):7d} triangles  {hi[0] - lo[0]:6.1f} × {hi[1] - lo[1]:6.1f} × {hi[2] - lo[2]:5.1f} mm  arêtes ouvertes {watertight(t)}')
    print('points braille', len(dots), '· lettres sans place', skipped, '· ouvertures', cut.OutlineCount())
    # collisions : sommets des composants dans l'épaisseur de la plaque, hors des ouvertures
    zlo, zhi = carte[:, :, 2].min(1), carte[:, :, 2].max(1)
    band = carte[(zhi > Z_PL0 + 0.05) & (zlo < Z_PL1 - 0.05)].reshape(-1, 3)        # triangles qui traversent l'épaisseur de la plaque
    pts = np.unique(np.round(band[:, :2], 1), axis=0)
    hit = [(round(x, 1), round(-y, 1)) for x, y in pts if contains(solid, x, -y)]
    print('points de composants dans la plaque :', len(hit), hit[:5])
    v = carte.reshape(-1, 3); v = v[v[:, 2] > Z_TOP + 0.05]
    key = np.unique(np.round(v[:, :2] * 2) / 2, axis=0, return_inverse=True)[1].ravel()
    top = np.full(key.max() + 1, -1.0); np.maximum.at(top, key, v[:, 2]); xy = np.zeros((key.max() + 1, 2)); xy[key] = v[:, :2]
    under = [z for (x, y), z in zip(xy, top) if contains(solid, x, -y)]
    print(f'composants sous la plaque : {max(under) - Z_TOP:.2f} mm au plus haut (jeu {GAP} mm)')


if __name__ == '__main__':
    main()

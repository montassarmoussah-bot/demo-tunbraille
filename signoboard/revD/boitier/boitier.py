"""SignoBoard rév. D · boîtier imprimé en 3D : une base mince et un cadre à fenêtres, tenus par 4 vis M3 × 10 fraisées.
Le cadre pose sur la carte : une fenêtre nette par zone, une fente par rangée de la barrette, le braille sur les parties pleines.
Les formes viennent de ../kicad/outils/definition.py (zones, barrette) et du circuit imprimé (contrôle des collisions).
Chaque couche est une forme 2D extrudée ; KiCad (kicad-cli, moteur OpenCascade) en fait des maillages STL fermés.
Lancer avec le Python de KiCad :  "C:\\Program Files\\KiCad\\10.0\\bin\\python.exe" boitier.py
by TunBraille · Project STEM4ALL"""
import os, sys, math, re, struct, subprocess, tempfile
import numpy as np
import pcbnew as P

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'kicad', 'outils'))
from definition import ZONES, HDR, W, H, RAYON, HOLES, SLOT, BORD, BANDE            # noqa: E402

CLI = os.path.join(os.path.dirname(sys.executable), 'kicad-cli.exe')
PCB = os.path.join(HERE, '..', 'kicad', 'signoboard_revD.kicad_pcb')
mm, tomm = P.FromMM, P.ToMM

# ------------------------------------------------------------------ cotes (mm)
T_FLOOR, H_SO, T_PCB, T_CADRE = 1.6, 6.5, 1.6, 3.0      # fond, place sous la carte (composant le plus haut : 5,8), carte, cadre
CLEAR, WALL = 0.4, 2.0                                  # jeu autour de la carte, mur
Z_PCB = T_FLOOR + H_SO; Z_TOP = Z_PCB + T_PCB; Z_HAUT = Z_TOP + T_CADRE
CHANF, PAS = 1.0, 0.2                                   # chanfrein des arêtes visibles, en marches d'une couche
DOT_R, DOT_H, DOT_P = 0.75, 0.6, 2.5                    # points braille : rayon, hauteur, pas
SO_D, PILOT_D, HOLE_D, TETE_D = 7.0, 2.6, 3.4, 6.4      # entretoise, avant-trou, passage M3, tête fraisée
RELIEF = 0.6                                            # lettres et titres en relief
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
def texte(s, x, y, h, gras=0.17, just='c'):
    t = P.PCB_TEXT(P.BOARD()); t.SetText(s); t.SetPosition(P.VECTOR2I(mm(x), mm(y))); t.SetTextSize(P.VECTOR2I(mm(h), mm(h))); t.SetTextThickness(mm(h * gras)); t.SetLayer(P.F_SilkS)
    t.SetHorizJustify({'l': P.GR_TEXT_H_ALIGN_LEFT, 'c': P.GR_TEXT_H_ALIGN_CENTER, 'r': P.GR_TEXT_H_ALIGN_RIGHT}[just])
    out = P.SHAPE_POLY_SET(); t.TransformTextToPolySet(out, 0, mm(0.02), P.ERROR_INSIDE); out.Simplify(); return out


def rect(x0, y0, x1, y1, r=0.0):
    return rrect(x0, y0, x1 - x0, y1 - y0, r) if r else poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])



def main():
    board = P.LoadBoard(PCB); n = int(round(CHANF / PAS))
    ext = lambda d=0.0: rrect(-CLEAR - WALL + d, -CLEAR - WALL + d, W + 2 * (CLEAR + WALL - d), H + 2 * (CLEAR + WALL - d), RAYON + CLEAR + WALL - d)
    inner = rrect(-CLEAR, -CLEAR, W + 2 * CLEAR, H + 2 * CLEAR, RAYON + CLEAR)
    box = lambda ref: board.FindFootprintByReference(ref).GetCourtyard(P.F_CrtYd).BBox()
    jd = box('J11')                                                                        # prise 7–12 V (bord droit)
    prise = rect(W - 14, tomm(jd.GetTop()) - 0.5, W + 9, tomm(jd.GetBottom()) + 0.5)
    jack = P.SHAPE_POLY_SET()                                                              # plus de prise sur le bord du bas

    # --- base : fond avec ouïes sous le L298P et le régulateur, 4 entretoises, mur jusqu'au dessus de la carte
    pilots = union(*[circle(x, y, PILOT_D / 2) for x, y in HOLES]); feet = union(*[circle(x, y, 5.2) for x, y in [(13, 13), (W - 13, 13), (13, H - 13), (W - 13, H - 13)]])
    ouies = union(*[rrect(139 + 4.0 * k, 52, 2.0, 24, 1.0) for k in range(7)], *[rrect(139 + 4.0 * k, 84, 2.0, 12, 1.0) for k in range(7)])
    base = []
    for k in range(n):                                                                     # arête du bas chanfreinée, logements de patins de 0,6 mm
        z = PAS * k; s = ext(CHANF - z); base.append(slab(minus(s, ouies, *([feet] if z < 0.59 else []), *([pilots] if z > 0.79 else [])), z, z + PAS, f'b{k}'))
    base += [slab(minus(ext(), ouies, pilots), CHANF, T_FLOOR, 'fond'),
             slab(minus(union(*[circle(x, y, SO_D / 2) for x, y in HOLES]), pilots), T_FLOOR, Z_PCB, 'entretoises'), slab(minus(ext(), inner), T_FLOOR, Z_TOP - 1.6, 'mur1'), slab(minus(ext(), inner, prise, jack), Z_TOP - 1.6, Z_TOP, 'mur2')]   # échancré devant la prise et le jack

    # --- cadre
    coins = union(*[circle(x, y, 4.6) for x, y in HOLES])                                  # matière autour des 4 vis
    dec = lambda c: 4.0 if c == 'F' else 0.0                                               # la vis du coin occupe la place de la lettre F
    langues = union(*[rect(x + w - 8.4 - dec(c), y - 2, x + w + 2.2, y + 6.4, 1.2) for c, x, y, w, h, _ in ZONES if c])   # coin plein : lettre et braille de la zone
    fen = lambda g: minus(union(*[rrect(x - g, y - g, w + 2 * g, h + 2 * g, 1.6 + g) for c, x, y, w, h, _ in ZONES if c]), *([langues, coins] if g <= 0 else [grow(langues, -g), coins]))
    rang = {}
    for c, h in HDR.items():
        a, b, y = rang.get(h['row'], (999, -999, h['y'])); rang[h['row']] = (min(a, h['lx'] - 1.6), max(b, h['xs'][-1] + 1.8), y)
    fentes = [rrect(a, y + SLOT[0], b - a, SLOT[1] - SLOT[0], 1.0) for a, b, y in rang.values()]
    fentes += [rrect(h['ic'] - 2.8, h['y'] - 7.7, 5.6, 7.0, 0.8) for h in HDR.values()]        # la fente s'ouvre sur le pictogramme imprimé de chaque groupe
    alim = union(rrect(117.5, 35.7, 9.9, 11.2, 1.0), rect(119.5, 73.2, 128.2, 85.0, 1.0))      # LED verte et LED rouge ; prise d'alimentation détrompée, qui rejoint la fente de la barrette
    bornes = rect(111.7, 103.2, 135.0, 115.0, 1.0)                                       # borniers à vis des moteurs
    hdr = union(*fentes, alim, bornes)
    trous = lambda z: union(*[circle(x, y, (HOLE_D if z < Z_HAUT - 1.6 else min(TETE_D, HOLE_D + 2 * (z - (Z_HAUT - 1.6)) + 0.4)) / 2) for x, y in HOLES])
    plein = lambda z, g=0.0, gh=0.0, d=0.0: minus(ext(d), fen(g), grow(hdr, gh) if gh else hdr, prise, jack, trous(z))
    z0 = Z_HAUT - CHANF; cadre = [slab(plein(Z_TOP), Z_TOP, Z_HAUT - 1.6, 'c_bas'), slab(plein(Z_HAUT - 1.5), Z_HAUT - 1.6, Z_HAUT - 1.3, 'c_v1'), slab(plein(Z_HAUT - 1.2), Z_HAUT - 1.3, z0, 'c_v2')]
    for k in range(n):                                                                     # arêtes du dessus chanfreinées : contour et fenêtres ; 0,2 mm sur les fentes
        z = z0 + PAS * k; g = PAS * (k + 1); cadre.append(slab(plein(z + PAS, min(g, 0.8), 0.2 if k == n - 1 else 0.0, g), z, z + PAS, f'c{k}'))
    dessus = plein(Z_HAUT, 0.8, 0.2, CHANF)

    reliefs, dots, rate = [], [], []
    def lettre(c, x0, y0, quoi):
        pts = [(x0 + (q // 3) * DOT_P, y0 + (q % 3) * DOT_P) for q in range(6)]
        if not all(contains(dessus, x + dx, y + dy) for x, y in pts for dx, dy in [(0, 0), (0.78, 0), (-0.78, 0), (0, 0.78), (0, -0.78)]):
            rate.append(f'{quoi} {c}'); return
        dots.extend(dot(x, y, Z_HAUT) for q, (x, y) in enumerate(pts) if BRL[c.lower()] & (1 << q))
    for c, h in HDR.items():                                                               # au-dessus de chaque groupe de broches
        if c != 'ALIM':
            lettre(c, h['br'], h['y'] - 8.0, 'barrette')
    for c, x, y, w, h, _ in ZONES:                                                         # dans le coin de chaque zone : lettre en relief, puis braille
        if c:
            reliefs.append(texte(c, x + w - 5.0 - dec(c), y + 1.9, 3.0)); lettre(c, x + w - 2.4 - dec(c), y - 0.6, 'zone')
    yb = H - BANDE / 2 + 1.1
    reliefs += [texte('SignoBoard', 30, yb, 3.4, just='l'), texte('by TunBraille', W - 12, yb, 2.8, just='r'), texte('Project STEM4ALL', W / 2 + 8, yb, 2.2)]
    rel = union(*reliefs); coupe = P.SHAPE_POLY_SET(rel); coupe.BooleanSubtract(dessus)
    if coupe.Area() > 1e10:
        print(f'attention : {coupe.Area() / 1e12:.2f} mm² de relief hors du cadre')
    cadre += [slab(minus(rel, coupe), Z_HAUT, Z_HAUT + RELIEF, 'relief')] + dots

    out = os.path.join(HERE, 'stl'); os.makedirs(out, exist_ok=True)
    tb = save(os.path.join(out, 'SignoBoard_revD_base.stl'), base); tc = save(os.path.join(out, 'SignoBoard_revD_cadre_FR.stl'), cadre, dz=-Z_TOP)
    o = os.path.join(TMP, 'carte.stl'); subprocess.run([CLI, 'pcb', 'export', 'stl', '--subst-models', '-f', '-o', o, PCB], capture_output=True)
    carte = read_stl(o); carte[:, :, 2] += Z_PCB
    np.savez_compressed(os.path.join(TMP, 'carte.npz'), carte=carte.astype(np.float32)); save(os.path.join(HERE, 'stl', '.carte_apercu.stl'), [carte])

    # sérigraphie du dessus, en fine couche, pour les images d'aperçu
    seri = P.SHAPE_POLY_SET()
    for g in board.GetDrawings():
        if g.GetLayer() == P.F_SilkS:
            if g.GetClass() == 'PCB_TEXT':
                q = P.SHAPE_POLY_SET(); g.TransformTextToPolySet(q, 0, mm(0.02), P.ERROR_INSIDE); seri.BooleanAdd(q)
            elif g.GetShape() == P.SHAPE_T_POLY:
                seri.BooleanAdd(g.GetPolyShape())
    seri.Simplify(); save(os.path.join(HERE, 'stl', '.serigraphie.stl'), [slab(seri, Z_TOP, Z_TOP + 0.08, 'seri')])

    # --- vérifications
    print(f'base {W + 2 * (CLEAR + WALL):.1f} × {H + 2 * (CLEAR + WALL):.1f} mm, épaisseur fermée {Z_HAUT:.1f} mm (rév. C : 17,6 mm)')
    for nm, t in [('base', tb), ('cadre', tc)]:
        lo, hi = t.reshape(-1, 3).min(0), t.reshape(-1, 3).max(0); print(f'{nm:6s} {len(t):6d} triangles  {hi[0] - lo[0]:.1f} × {hi[1] - lo[1]:.1f} × {hi[2] - lo[2]:.1f} mm  arêtes ouvertes {watertight(t)}')
    print('points braille', len(dots), '· lettres sans place :', rate or 'aucune')
    def choc(region, za, zb):
        zlo, zhi = carte[:, :, 2].min(1), carte[:, :, 2].max(1); q = carte[(zhi > za + 0.05) & (zlo < zb - 0.05)].reshape(-1, 3)
        return [(round(x, 1), round(-y, 1)) for x, y in np.unique(np.round(q[:, :2], 1), axis=0) if contains(region, x, -y)]
    c1, c2, c3 = choc(plein(Z_TOP), Z_TOP + 0.15, Z_HAUT), choc(minus(ext(), inner, prise, jack), T_FLOOR, Z_TOP), choc(union(*[circle(x, y, SO_D / 2) for x, y in HOLES]), T_FLOOR, Z_PCB)
    print('composants qui touchent le cadre :', len(c1), c1[:6], '| le mur :', len(c2), c2[:6], '| les entretoises :', len(c3))
    print(f'place sous la carte : {H_SO} mm, il reste {carte[:, :, 2].min() - T_FLOOR:.2f} mm au plus juste')


if __name__ == '__main__':
    main()

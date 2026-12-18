"""SignoBoard rév. D · images réalistes : la carte avec ses modules enfichés, seule ou dans son boîtier.
Les modules (HC-SR04, HC-05, écran OLED, joystick, DHT11), les fiches des servos et les fils des moteurs sont dessinés ici en volumes simples (VRML).
Le cadre et la base viennent des STL de boitier.py. KiCad (kicad-cli pcb render) fait le rendu, avec ombres.
Lancer avec le Python de KiCad, après boitier.py :  "C:\\Program Files\\KiCad\\10.0\\bin\\python.exe" rendu_reel.py
by TunBraille · Project STEM4ALL"""
import os, sys, math, shutil, struct, subprocess, tempfile
import numpy as np
import pcbnew as P

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'kicad', 'outils'))
from definition import PARTS                                                              # noqa: E402

KICAD = os.path.join(HERE, '..', 'kicad')
CLI = os.path.join(os.path.dirname(sys.executable), 'kicad-cli.exe')
POUCE = 2.54                                                                              # une unité VRML de KiCad = 0,1 pouce
SOCLE = 8.5 + 2.5                                                                         # support femelle de 8,5 mm + plastique des broches du module


class Scene:
    """volumes en coordonnées de la carte : x vers la droite, y vers le bas, z vers le haut depuis le dessus de la carte (mm)"""
    def __init__(self):
        self.formes = []                                                                  # (couleur, émission, brillance, sommets, faces, volume convexe)

    def maillage(self, coul, pts, faces, lum=None, brillant=0.3, convexe=True):
        self.formes.append((coul, lum, brillant, pts, faces, convexe))

    def boite(self, x0, y0, z0, x1, y1, z1, coul, **k):
        p = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
        f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
        self.maillage(coul, p, f, **k)

    def cylindre(self, c, axe, r, a0, a1, coul, n=32, **k):
        """cylindre d'axe 'x', 'y' ou 'z', centré en c (deux autres coordonnées), de a0 à a1 sur l'axe"""
        i = 'xyz'.index(axe); u, v = [j for j in range(3) if j != i]; p = []
        for a in (a0, a1):
            for t in range(n):
                q = [0.0, 0.0, 0.0]; q[i] = a; q[u] = c[0] + r * math.cos(2 * math.pi * t / n); q[v] = c[1] + r * math.sin(2 * math.pi * t / n); p.append(tuple(q))
        f = [(t, (t + 1) % n, n + (t + 1) % n, n + t) for t in range(n)] + [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
        self.maillage(coul, p, f, **k)

    def ecrire(self, chemin):
        with open(chemin, 'w', encoding='ascii') as o:
            o.write('#VRML V2.0 utf8\n# SignoBoard by TunBraille - Project STEM4ALL\n')
            for coul, lum, brillant, pts, faces, convexe in self.formes:
                if convexe:                                                               # chaque face tournée vers l'extérieur du volume (l'axe y s'inverse en passant à KiCad)
                    q = np.array([(x, -y, z) for x, y, z in pts]); c = q.mean(0); ok = []
                    for f in faces:
                        v = q[list(f)]; n = sum(np.cross(v[i], v[(i + 1) % len(v)]) for i in range(len(v)))
                        ok.append(tuple(f) if np.dot(n, v.mean(0) - c) >= 0 else tuple(reversed(f)))
                    faces = ok
                m = f'diffuseColor {coul[0]:.3f} {coul[1]:.3f} {coul[2]:.3f} specularColor {brillant:.2f} {brillant:.2f} {brillant:.2f} shininess {0.2 + brillant * 0.6:.2f}'
                if lum:
                    m += f' emissiveColor {lum[0]:.3f} {lum[1]:.3f} {lum[2]:.3f}'
                pt = ', '.join(f'{x / POUCE:.4f} {-y / POUCE:.4f} {z / POUCE:.4f}' for x, y, z in pts)
                ix = ', '.join(' '.join(str(j) for j in f) + ' -1' for f in faces)
                o.write(f'Shape {{ appearance Appearance {{ material Material {{ {m} }} }} geometry IndexedFaceSet {{ solid FALSE creaseAngle 0.5 coord Coordinate {{ point [ {pt} ] }} coordIndex [ {ix} ] }} }}\n')


BLEU, NOIR, ARGENT, OR = (0.05, 0.22, 0.62), (0.04, 0.04, 0.05), (0.78, 0.79, 0.82), (0.85, 0.68, 0.25)
POLICE = {                                                                                # 5 × 7 points, pour l'écran OLED
    'S': ['.###.', '#...#', '#....', '.###.', '....#', '#...#', '.###.'], 'i': ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
    'g': ['.....', '.####', '#...#', '#...#', '.####', '....#', '.###.'], 'n': ['.....', '.....', '#.##.', '##..#', '#...#', '#...#', '#...#'],
    'o': ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'], 'B': ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
    't': ['.#...', '.#...', '####.', '.#...', '.#...', '.#..#', '..##.'], '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
    '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'], '°': ['.##..', '#..#.', '.##..', '.....', '.....', '.....', '.....'],
    'C': ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
    '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'], '%': ['##...', '##..#', '...#.', '..#..', '.#...', '#..##', '...##'], ' ': ['.....'] * 7}


def pos(ref):
    p = next(q for q in PARTS if q['ref'] == ref); return p['at'][0], p['at'][1]


def broches(s, x0, x1, y, z0, z1):
    for x in np.arange(x0, x1 + 0.01, 2.54):
        s.boite(x - 0.32, y - 0.32, z0, x + 0.32, y + 0.32, z1, OR, brillant=0.8)


def modules(s):
    # HC-SR04 debout, les deux capteurs tournés vers le haut de la carte (vers la main)
    x, y = pos('J1'); z0 = SOCLE
    s.boite(x - 5.1, y - 1.25, 8.5, x + 5.1, y + 1.25, z0, NOIR); broches(s, x - 3.81, x + 3.81, y, 8.5, z0 + 1)
    s.boite(x - 22.5, y - 0.8, z0, x + 22.5, y + 0.8, z0 + 20, BLEU)
    for dx in (-13, 13):
        s.cylindre((x + dx, z0 + 10), 'y', 8.0, y - 0.8, y - 12.8, ARGENT, brillant=0.7)
        s.cylindre((x + dx, z0 + 10), 'y', 6.6, y - 12.8, y - 13.0, (0.12, 0.12, 0.13))
    s.boite(x - 3, y - 2.5, z0 + 13, x + 3, y - 0.8, z0 + 17, ARGENT, brillant=0.8)        # quartz
    for dx in (-8, 0, 8):
        s.boite(x + dx - 2.5, y + 0.8, z0 + 5, x + dx + 2.5, y + 2.2, z0 + 11, NOIR)       # puces au dos
    # HC-05 debout : carte bleue et module Bluetooth
    x, y = pos('J2'); z0 = SOCLE
    s.boite(x - 7.6, y - 1.25, 8.5, x + 7.6, y + 1.25, z0, NOIR); broches(s, x - 6.35, x + 6.35, y, 8.5, z0 + 1)
    s.boite(x - 7.75, y - 0.8, z0, x + 7.75, y + 0.8, z0 + 37, BLEU)
    s.boite(x - 6.5, y - 2.9, z0 + 10, x + 6.5, y - 0.8, z0 + 36.5, (0.1, 0.45, 0.35))
    s.boite(x - 5.5, y - 3.1, z0 + 12, x + 5.5, y - 2.9, z0 + 22, ARGENT, brillant=0.8)
    for k in range(6):
        s.boite(x - 5 + 2 * k, y - 3.0, z0 + 29, x - 4.2 + 2 * k, y - 2.9, z0 + 35, OR)     # antenne gravée
    s.boite(x + 4, y - 1.6, z0 + 4, x + 5.5, y - 0.8, z0 + 5.5, (0.9, 0.1, 0.1), lum=(0.8, 0.05, 0.05))
    # écran OLED à plat, allumé
    x, y = pos('J3'); z0 = SOCLE; xc, y0, y1 = x, y - 1.6, y - 1.6 + 27.8
    s.boite(x - 5.1, y - 1.25, 8.5, x + 5.1, y + 1.25, z0, NOIR); broches(s, x - 3.81, x + 3.81, y, 8.5, z0 + 1.8)
    s.boite(xc - 13.65, y0, z0, xc + 13.65, y1, z0 + 1.6, BLEU)
    gy0 = y0 + 4.6; s.boite(xc - 13.35, gy0, z0 + 1.6, xc + 13.35, gy0 + 19.3, z0 + 2.9, (0.02, 0.02, 0.03), brillant=0.9)
    s.boite(xc - 6, gy0 + 19.3, z0 + 1.6, xc + 6, gy0 + 22.5, z0 + 1.8, (0.55, 0.35, 0.1))
    px = 0.17
    for ligne, (texte, ty) in enumerate([('SignoBot', gy0 + 5.0), ('23°C 45%', gy0 + 10.6)]):
        larg = len(texte) * 6 * 2 * px; tx = xc - larg / 2
        for i, ch in enumerate(texte):
            for r, rang in enumerate(POLICE[ch]):
                for c, pt in enumerate(rang):
                    if pt == '#':
                        X = tx + (i * 6 + c) * 2 * px; Y = ty + r * 2 * px
                        s.boite(X, Y, z0 + 2.9, X + 2 * px * 0.92, Y + 2 * px * 0.92, z0 + 2.95, (0.55, 0.85, 1.0), lum=(0.45, 0.75, 0.95))
    # joystick PS2 soudé sur la carte : potentiomètre X (vert) à gauche, Y (rouge) en haut, bouton à droite
    x, y = pos('JS1'); cx, cy = x - 1.016, y + 3.048
    s.boite(cx - 8.3, cy - 8.3, 0, cx + 8.3, cy + 8.3, 1.2, ARGENT, brillant=0.7)
    s.boite(cx - 7.5, cy - 7.5, 1.2, cx + 7.5, cy + 7.5, 10, (0.93, 0.93, 0.9))
    s.boite(cx - 11.6, cy - 4.2, 1.0, cx - 8.3, cy + 4.2, 9, (0.15, 0.6, 0.25))
    s.boite(cx - 4.2, cy - 11.6, 1.0, cx + 4.2, cy - 8.3, 9, (0.8, 0.12, 0.1))
    s.boite(cx + 8.3, cy - 5.2, 0, cx + 14.2, cy + 5.2, 4, NOIR)
    s.boite(cx - 2.6, cy - 6.2, 10, cx + 2.6, cy + 6.2, 10.3, NOIR)
    s.cylindre((cx, cy), 'z', 2.2, 10, 17, (0.2, 0.2, 0.21))
    s.cylindre((cx, cy), 'z', 10.0, 16.5, 23, (0.07, 0.07, 0.08), n=48, brillant=0.35)
    s.cylindre((cx, cy), 'z', 7.5, 23, 23.6, (0.13, 0.13, 0.14), n=48)
    # buzzer d'alarme de 9 mm (zone J) : KiCad n'a pas son modèle 3D
    x, y = pos('BZ2'); s.cylindre((x, y), 'z', 4.5, 0, 5.5, (0.06, 0.06, 0.07), n=40); s.cylindre((x, y), 'z', 1.0, 5.5, 5.6, (0.3, 0.3, 0.3))
    # DHT11 debout, grille tournée vers le thermomètre
    x, y = pos('J6'); z0 = SOCLE
    s.boite(x - 3.8, y - 1.25, 8.5, x + 3.8, y + 1.25, z0, NOIR); broches(s, x - 2.54, x + 2.54, y, 8.5, z0 + 1)
    s.boite(x - 7, y - 0.8, z0, x + 7, y + 0.8, z0 + 27, BLEU)
    s.boite(x - 6, y - 6.3, z0 + 9, x + 6, y - 0.8, z0 + 24.5, (0.1, 0.42, 0.78))
    for i in range(4):
        for j in range(6):
            s.boite(x - 4.6 + i * 2.6, y - 6.4, z0 + 10.5 + j * 2.3, x - 3.0 + i * 2.6, y - 6.3, z0 + 11.7 + j * 2.3, (0.02, 0.05, 0.1))
    # fiches des deux servos (signal orange, + rouge, − marron) et leurs fils vers la droite
    for ref in ('J9', 'J10'):
        x, y = pos(ref)
        s.boite(x - 3.9, y - 1.3, 2.5, x + 3.9, y + 1.3, 16, NOIR)
        for k, coul in enumerate([(0.95, 0.5, 0.05), (0.8, 0.05, 0.05), (0.35, 0.18, 0.08)]):
            fx, fz = x - 2.54 + 2.54 * k, 17.5 + 1.25 * k                                    # trois fils côte à côte, en nappe
            s.cylindre((fx, y), 'z', 0.6, 16, fz, coul); s.cylindre((y, fz), 'x', 0.6, fx, 178, coul)
    # fils des moteurs serrés dans les borniers, sortant par le bas
    for ref in ('J7', 'J8'):
        x, y = pos(ref)
        for k, coul in enumerate([(0.8, 0.05, 0.05), (0.06, 0.06, 0.06)]):
            s.cylindre((x - 2.54 + 5.08 * k, 4.5), 'y', 0.8, y + 2, 132, coul)


def stl(chemin):
    d = open(chemin, 'rb').read(); n = struct.unpack('<I', d[80:84])[0]
    t = np.frombuffer(d[84:84 + n * 50], dtype=[('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')])['v'].astype(np.float64)
    return t


def boitier(s):
    """cadre jaune (lettres et braille en noir, au-dessus de 3,6 mm) et base noire ; y de la carte = −y du STL"""
    d = os.path.join(HERE, 'stl')
    c = stl(os.path.join(d, 'SignoBoard_revD_cadre_FR.stl')); c[:, :, 2] += 0.04
    haut = c[:, :, 2].min(1) > 3.6 + 0.04 - 0.01
    b = stl(os.path.join(d, 'SignoBoard_revD_base.stl')); b[:, :, 2] -= 9.7
    for tri, coul, br in [(c[~haut], (0.95, 0.74, 0.12), 0.25), (c[haut], (0.06, 0.06, 0.07), 0.3), (b, (0.12, 0.13, 0.15), 0.2)]:
        pts = tri.reshape(-1, 3).copy(); pts[:, 1] = -pts[:, 1]
        s.maillage(coul, [tuple(p) for p in pts], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(tri))], brillant=br, convexe=False)


def carte(dossier, wrls):
    """copie du projet, avec un repère invisible qui porte les volumes"""
    for f in ('signoboard_revD.kicad_pcb', 'signoboard_revD.kicad_pro'):
        shutil.copy(os.path.join(KICAD, f), dossier)
    pcb = os.path.join(dossier, 'signoboard_revD.kicad_pcb'); b = P.LoadBoard(pcb)
    f = P.FOOTPRINT(b); f.SetReference('RENDU'); f.Reference().SetVisible(False); f.Value().SetVisible(False); f.SetPosition(P.VECTOR2I(0, 0))
    for w in wrls:
        m = P.FP_3DMODEL(); m.m_Filename = w.replace('\\', '/'); m.m_Scale = P.VECTOR3D(1, 1, 1); m.m_Offset = P.VECTOR3D(0, 0, 0); m.m_Rotation = P.VECTOR3D(0, 0, 0)
        f.Models().push_back(m)
    b.Add(f); P.SaveBoard(pcb, b); return pcb


def rendu(pcb, sortie, *opts):
    r = subprocess.run([CLI, 'pcb', 'render', '--quality', 'high', '--floor', '--use-board-stackup-colors', '--background', 'opaque', '-w', '2400', '-h', '1700', *opts, '-o', sortie, pcb], capture_output=True, text=True)
    if r.returncode or not os.path.exists(sortie):
        raise SystemExit('rendu impossible : ' + r.stdout + r.stderr)
    print('image :', os.path.basename(sortie))


def main():
    tmp = tempfile.mkdtemp(prefix='signoboard_rendu_')
    m = Scene(); modules(m); wm = os.path.join(tmp, 'modules.wrl'); m.ecrire(wm)
    bx = Scene(); boitier(bx); wb = os.path.join(tmp, 'boitier.wrl'); bx.ecrire(wb)
    seule = os.path.join(tmp, 'seule'); avec = os.path.join(tmp, 'avec'); os.makedirs(seule); os.makedirs(avec)
    p1 = carte(seule, [wm]); p2 = carte(avec, [wm, wb])
    rendu(p1, os.path.join(HERE, 'rendu_carte_modules_dessus.png'), '--side', 'top', '--zoom', '0.92')
    rendu(p1, os.path.join(HERE, 'rendu_carte_modules_3d.png'), '--perspective', '--rotate', '-38,0,-22', '--zoom', '0.85')
    rendu(p2, os.path.join(HERE, 'rendu_boitier_modules_3d.png'), '--perspective', '--rotate', '-38,0,-22', '--zoom', '0.82')
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()

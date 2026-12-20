"""SignoBoard rév. D · pour le web : l'image plate du dessus de la carte et ses données (zones, barrette, pièces).
La page signoboard/index.html et la carte 3D du Hub s'en servent. Tout vient du projet KiCad et de definition.py.
Unités des données : 0,1 mm, origine en haut à gauche de la carte (comme dans le Hub).
Lancer avec le Python de KiCad :  "C:\\Program Files\\KiCad\\10.0\\bin\\python.exe" export_web.py [dossier du Hub]
by TunBraille · Project STEM4ALL"""
import json, math, os, sys
import pcbnew as P
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
KICAD = os.path.join(HERE, '..', 'kicad')
sys.path.insert(0, os.path.join(KICAD, 'outils'))
from definition import ZONES, HDR, ROWS, PARTS, HOLES, W, H, RAYON, TITRES        # noqa: E402

PX = 10                                                                              # pixels par mm
VERNIS, PISTE, CUIVRE, OR, TROU, SERI = (27, 79, 168), (40, 98, 190), (34, 89, 180), (214, 178, 98), (20, 24, 28), (244, 244, 238)
ZONE_G = {'A': 'vision', 'B': 'vision', 'C': 'vision', 'D': 'vision', 'G': 'vision', 'H': 'vision', 'E': 'entree', 'I': 'entree', 'J': 'entree', 'K': 'entree', 'M': 'entree',
          'F': 'lien', 'N': 'sens', 'L': 'mouv', 'O': 'mouv'}


def poly_px(ps):
    """SHAPE_POLY_SET → liste de (contour, [trous]) en pixels"""
    out = []
    for i in range(ps.OutlineCount()):
        conv = lambda ch: [(P.ToMM(ch.CPoint(k).x) * PX, P.ToMM(ch.CPoint(k).y) * PX) for k in range(ch.PointCount())]
        out.append((conv(ps.Outline(i)), [conv(ps.Hole(i, j)) for j in range(ps.HoleCount(i))]))
    return out


def peindre(img, ps, coul):
    m = Image.new('L', img.size, 0); d = ImageDraw.Draw(m)
    for contour, trous in poly_px(ps):
        if len(contour) > 2:
            d.polygon(contour, fill=255)
        for t in trous:
            if len(t) > 2:
                d.polygon(t, fill=0)
    img.paste(Image.new('RGBA', img.size, coul + (255,)), (0, 0), m)


def image(b, chemin):
    img = Image.new('RGBA', (int(W * PX), int(H * PX)), (0, 0, 0, 0))
    bord = P.SHAPE_POLY_SET(); b.GetBoardPolygonOutlines(bord, True); peindre(img, bord, VERNIS)
    err = P.FromMM(0.01)
    for z in b.Zones():                                                              # plan de masse sous le vernis
        if z.IsOnLayer(P.F_Cu):
            peindre(img, z.GetFilledPolysList(P.F_Cu), CUIVRE)
    pistes = P.SHAPE_POLY_SET()
    for t in b.GetTracks():
        if t.IsOnLayer(P.F_Cu):
            t.TransformShapeToPolygon(pistes, P.F_Cu, 0, err, P.ERROR_INSIDE)
    peindre(img, pistes, PISTE)
    pads, trous = P.SHAPE_POLY_SET(), P.SHAPE_POLY_SET()
    for f in b.GetFootprints():
        for p in f.Pads():
            if p.IsOnLayer(P.F_Mask):
                p.TransformShapeToPolygon(pads, P.F_Cu, 0, err, P.ERROR_INSIDE)
            if p.GetDrillSizeX() > 0:
                trous.BooleanAdd(_cercle(p.GetPosition(), p.GetDrillSizeX() / 2))
    for t in b.GetTracks():
        if t.GetClass() == 'PCB_VIA':
            trous.BooleanAdd(_cercle(t.GetPosition(), t.GetDrillValue() / 2))
    peindre(img, pads, OR); peindre(img, trous, TROU)
    seri = P.SHAPE_POLY_SET()
    for d in list(b.GetDrawings()) + [g for f in b.GetFootprints() for g in f.GraphicalItems()]:
        if d.GetLayer() == P.F_SilkS:
            if d.GetClass() in ('PCB_TEXT', 'PCB_TEXTBOX') or 'TEXT' in d.GetClass():
                d.TransformTextToPolySet(seri, 0, err, P.ERROR_INSIDE)
            else:
                d.TransformShapeToPolygon(seri, P.F_SilkS, 0, err, P.ERROR_INSIDE)
    peindre(img, seri, SERI)
    img.save(chemin, optimize=True); print('image :', chemin, img.size)


def _cercle(c, r, n=24):
    s = P.SHAPE_POLY_SET(); ch = P.SHAPE_LINE_CHAIN()
    for k in range(n):
        ch.Append(int(c.x + r * math.cos(2 * math.pi * k / n)), int(c.y + r * math.sin(2 * math.pi * k / n)))
    ch.SetClosed(True); s.AddOutline(ch); return s


def donnees(b):
    q = lambda v: round(v * 10, 1)
    zones = [[c, q(x), q(y), q(w), q(h), t, ZONE_G.get(c, 'lien')] for c, x, y, w, h, t in ZONES]
    hdr = {c: {'xs': [q(x) for x in h['xs']], 'y': q(h['y']), 'pins': h['pins'], 'lx': q(h['lx']), 'ic': q(h['ic']), 'row': h['row']} for c, h in HDR.items()}
    pieces = {}
    for p in PARTS:
        f = b.FindFootprintByReference(p['ref'])
        if f is None or p['mod'] == 'meca':
            continue
        bb = f.GetCourtyard(P.B_CrtYd if f.IsFlipped() else P.F_CrtYd).BBox()
        pieces[p['ref']] = {'x': q(p['at'][0]), 'y': q(p['at'][1]), 'rot': p['at'][2], 'dessous': p.get('side') == 'B', 'valeur': p['value'], 'module': p['mod'],
                            'boite': [q(P.ToMM(bb.GetLeft())), q(P.ToMM(bb.GetTop())), q(P.ToMM(bb.GetRight())), q(P.ToMM(bb.GetBottom()))]}
    from definition import JX, JY                                                  # axe de la manette du joystick
    return {'revision': 'D', 'W': q(W), 'H': q(H), 'rayon': q(RAYON), 'trous': [[q(x), q(y)] for x, y in HOLES], 'zones': zones, 'rangs': ROWS, 'barrette': hdr,
            'pieces': pieces, 'manette': [q(JX), q(JY)], 'cms': sum(1 for p in PARTS if p.get('side') == 'B'), 'a_souder': sum(1 for p in PARTS if p.get('side') != 'B' and p['mod'] != 'meca')}


def main():
    pcb = os.path.join(KICAD, 'signoboard_revD.kicad_pcb'); b = P.LoadBoard(pcb)
    image(b, os.path.join(HERE, 'signoboard_revD_dessus.png'))
    d = donnees(b)
    with open(os.path.join(HERE, 'signoboard_revD.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(HERE, 'signoboard_revD_data.js'), 'w', encoding='utf-8', newline='\n') as f:      # même chose pour la page signoboard/index.html, lisible sans serveur
        f.write('/* SignoBoard rév. D : zones, barrette et pièces, tirées du projet KiCad par export_web.py · by TunBraille · Project STEM4ALL */\n')
        f.write('window.SIGNOBOARD = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('données :', len(d['zones']), 'zones,', sum(len(h['pins']) for h in d['barrette'].values()), 'broches,', len(d['pieces']), 'pièces')
    if len(sys.argv) > 1:                                                            # recopie dans le Hub : image et bloc de géométrie de assets/data/signoboard.js
        hub = sys.argv[1]; import shutil
        shutil.copy(os.path.join(HERE, 'signoboard_revD_dessus.png'), os.path.join(hub, 'assets', 'img', 'signoboard_revD.png'))
        js = os.path.join(hub, 'assets', 'data', 'signoboard.js'); t = open(js, encoding='utf-8').read()
        a, z = '/* GEO début : écrit par signoboard/revD/web/export_web.py */', '/* GEO fin */'
        bloc = a + '\nconst GEO = ' + json.dumps({k: d[k] for k in ('revision', 'W', 'H', 'rayon', 'trous', 'zones', 'rangs', 'barrette', 'pieces', 'manette')}, ensure_ascii=False, separators=(',', ':')) + ';\n' + z
        if a in t:
            t = t[:t.index(a)] + bloc + t[t.index(z) + len(z):]
            open(js, 'w', encoding='utf-8', newline='\n').write(t); print('Hub :', js)
        else:
            print('Hub : bloc GEO absent de', js)


if __name__ == '__main__':
    main()

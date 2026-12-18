"""SignoBoard · crée signoboard_revD.kicad_pcb (sans pistes) depuis definition.py : contour, composants, nets, sérigraphie.
Lancer avec le Python de KiCad : "C:\\Program Files\\KiCad\\10.0\\bin\\python.exe" outils/gen_pcb.py
by TunBraille · Project STEM4ALL"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import pcbnew
import kisym as K
from definition import PARTS, HDR, ZONES, W, H, POWER, RAYON, LABELS, SIGNAL, DESSINS, TITRES
from pictos import dessin

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(HERE, 'signoboard_revD.kicad_pcb')
mm = pcbnew.FromMM
V = lambda x, y: pcbnew.VECTOR2I(mm(x), mm(y))


def text(b, s, x, y, h, layer=pcbnew.F_SilkS, bold=False, just='c', angle=0):
    t = pcbnew.PCB_TEXT(b); t.SetText(s); t.SetPosition(V(x, y)); t.SetLayer(layer)
    t.SetTextSize(V(h, h)); t.SetTextThickness(mm(h * (0.2 if bold else 0.15))); t.SetBold(bold)
    t.SetHorizJustify({'l': pcbnew.GR_TEXT_H_ALIGN_LEFT, 'c': pcbnew.GR_TEXT_H_ALIGN_CENTER, 'r': pcbnew.GR_TEXT_H_ALIGN_RIGHT}[just])
    if angle:
        t.SetTextAngleDegrees(angle)
    b.Add(t); return t


def seg(b, x1, y1, x2, y2, w=0.15, layer=pcbnew.F_SilkS):
    s = pcbnew.PCB_SHAPE(b); s.SetShape(pcbnew.SHAPE_T_SEGMENT); s.SetStart(V(x1, y1)); s.SetEnd(V(x2, y2)); s.SetWidth(mm(w)); s.SetLayer(layer); b.Add(s)


def arc(b, cx, cy, r, a0, layer, w):
    import math
    s = pcbnew.PCB_SHAPE(b); s.SetShape(pcbnew.SHAPE_T_ARC); s.SetLayer(layer); s.SetWidth(mm(w))
    s.SetCenter(V(cx, cy)); s.SetStart(V(cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0)))); s.SetArcAngleAndEnd(pcbnew.EDA_ANGLE(90, pcbnew.DEGREES_T), True); b.Add(s)


def rrect(b, x, y, w, h, r, layer, lw):
    seg(b, x + r, y, x + w - r, y, lw, layer); seg(b, x + r, y + h, x + w - r, y + h, lw, layer)
    seg(b, x, y + r, x, y + h - r, lw, layer); seg(b, x + w, y + r, x + w, y + h - r, lw, layer)
    for cx, cy, a in [(x + w - r, y + r, 270), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]:
        arc(b, cx, cy, r, a, layer, lw)


def circle(b, cx, cy, r, w=0.15, layer=pcbnew.F_SilkS):
    s = pcbnew.PCB_SHAPE(b); s.SetShape(pcbnew.SHAPE_T_CIRCLE); s.SetCenter(V(cx, cy)); s.SetEnd(V(cx + r, cy)); s.SetWidth(mm(w)); s.SetLayer(layer); b.Add(s)


def place(f, x, y, rot, row, bottom=False):
    f.SetPosition(V(0, 0))
    if bottom:
        f.Flip(f.GetPosition(), pcbnew.FLIP_DIRECTION_LEFT_RIGHT)
    best = None
    for r in ([90, 270] if row else [rot]):
        f.SetOrientationDegrees(r)
        pads = sorted([p for p in f.Pads() if p.GetNumber()], key=lambda p: int(p.GetNumber()) if p.GetNumber().isdigit() else 0)
        if row and len(pads) > 1 and pcbnew.ToMM(pads[1].GetPosition().x) < pcbnew.ToMM(pads[0].GetPosition().x):
            continue
        best = r; break
    f.SetOrientationDegrees(best)
    pads = [p for p in f.Pads() if p.GetNumber()] or list(f.Pads())
    cx = sum(pcbnew.ToMM(p.GetPosition().x) for p in pads) / len(pads); cy = sum(pcbnew.ToMM(p.GetPosition().y) for p in pads) / len(pads)
    f.SetPosition(V(x - cx, y - cy))


def couleurs(chemin):
    """vernis bleu et sérigraphie blanche, écrits dans l'empilage de la carte (KiCad et les images d'aperçu les utilisent)"""
    c = lambda nom, typ, plus='': f'(layer "{nom}" (type "{typ}"){plus})'
    pile = ('(stackup ' + ' '.join([c('F.SilkS', 'Top Silk Screen', ' (color "White")'), c('F.Paste', 'Top Solder Paste'), c('F.Mask', 'Top Solder Mask', ' (color "#1B4FA8E6") (thickness 0.01)'),
                                    c('F.Cu', 'copper', ' (thickness 0.035)'), c('dielectric 1', 'core', ' (color "FR4 natural") (thickness 1.51) (material "FR4") (epsilon_r 4.5) (loss_tangent 0.02)'),
                                    c('B.Cu', 'copper', ' (thickness 0.035)'), c('B.Mask', 'Bottom Solder Mask', ' (color "#1B4FA8E6") (thickness 0.01)'), c('B.Paste', 'Bottom Solder Paste'),
                                    c('B.SilkS', 'Bottom Silk Screen', ' (color "White")')]) + ' (copper_finish "HAL lead-free") (dielectric_constraints no))')
    t = open(chemin, encoding='utf-8').read()
    if '(stackup' not in t:
        t = t.replace('(setup', '(setup\n\t\t' + pile, 1)
        open(chemin, 'w', encoding='utf-8', newline='\n').write(t)


def main():
    b = pcbnew.BOARD()
    b.SetCopperLayerCount(2)
    ds = b.GetDesignSettings()
    ds.m_TrackMinWidth = mm(0.2); ds.m_MinClearance = mm(0.2); ds.m_ViasMinSize = mm(0.6); ds.m_MinThroughDrill = mm(0.3); ds.m_HoleToHoleMin = mm(0.5); ds.m_CopperEdgeClearance = mm(0.5)
    rrect(b, 0, 0, W, H, RAYON, pcbnew.Edge_Cuts, 0.1)          # contour, coins arrondis
    nets = {}
    def net(n):
        if n not in nets:
            ni = pcbnew.NETINFO_ITEM(b, n); b.Add(ni); nets[n] = ni
        return nets[n]
    for p in PARTS:
        lib, name = p['fp'].split(':')
        f = pcbnew.FootprintLoad(os.path.join(HERE, lib + '.pretty') if lib == 'SignoBoard' else os.path.join(K.FPDIR, lib + '.pretty'), name)
        f.SetReference(p['ref']); f.SetValue(p['value']); f.SetFPIDAsString(p['fp'])
        f.Reference().SetLayer(pcbnew.F_Fab); f.Value().SetLayer(pcbnew.F_Fab); f.Value().SetVisible(False)
        for g in list(f.GraphicalItems()):
            if g.GetLayer() == pcbnew.Edge_Cuts:
                f.Remove(g)            # repères de façade du jack : pas de découpe dans la carte
        b.Add(f)
        x, y, rot = p['at']; place(f, x, y, rot, rot == 90 and ('PinSocket' in p['fp'] or 'PinHeader' in p['fp']), p.get('side') == 'B')
        if p.get('side') == 'B':
            f.Reference().SetLayer(pcbnew.B_Fab); f.Value().SetLayer(pcbnew.B_Fab)
        if p['mod'] != 'meca':
            f.SetExcludedFromBOM(False)
        pinname = {k: v[3] for k, v in K.pins(p['lib']).items()} if p['lib'] else {}
        for pad in f.Pads():
            num = pad.GetNumber(); n = p['pins'].get(num)
            if n:
                pad.SetNet(net(n))
            elif num in p.get('nc', []):          # même nom que le schéma pour une broche non connectée
                nm = pinname.get(num, '')
                pad.SetNet(net(f'unconnected-({p["ref"]}-{nm}-Pad{num})' if nm and nm != num else f'unconnected-({p["ref"]}-Pad{num})'))
        if p['mod'] == 'meca':
            for pad in f.Pads():
                pad.SetDrillSize(V(3.2, 3.2))
                try:
                    pad.SetSize(pcbnew.F_Cu, V(3.2, 3.2))
                except TypeError:
                    pad.SetSize(V(3.2, 3.2))
    # sérigraphie : zones, lettres, barrette, bande du bas
    S = pcbnew.F_SilkS
    for code, x, y, w, h, t in ZONES:                       # une zone = une fenêtre du cadre ; titre en haut à gauche
        rrect(b, x, y, w, h, 1.5, S, 0.2)
        if code:
            tx, ty = TITRES.get(code, (x + 1.5, y + 2.2)); text(b, t, tx, ty, min(1.5, (w - 9) / len(t) * 1.1), bold=True, just='l')
            circle(b, x + w - 3.6, y + 3.6, 2.2, 0.25); text(b, code, x + w - 3.6, y + 3.7, 2.0, bold=True)
    for code, h in HDR.items():
        text(b, code if code != 'ALIM' else '+', h['lx'], h['y'], 1.7, bold=True)
        for x, pn in zip(h['xs'], h['pins']):
            text(b, 'GND' if pn == 'GND2' else pn, x, h['y'] + 2.35, 0.8)
    for nom, x, y, taille in DESSINS:                       # pictogrammes pleins, sans contour
        ps = dessin(nom, x, y, taille); ps.Fracture()
        for i in range(ps.OutlineCount()):
            s = pcbnew.PCB_SHAPE(b); s.SetShape(pcbnew.SHAPE_T_POLY); s.SetLayer(S); s.SetWidth(0); s.SetFilled(True); q = pcbnew.SHAPE_POLY_SET(); q.AddOutline(ps.Outline(i)); s.SetPolyShape(q); b.Add(s)
    for t, x, y, hh, just in LABELS:
        text(b, t, x, y, hh, just=just)
    yb = H - 3.6
    text(b, 'SignoBoard', 32, yb, 2.6, bold=True, just='l'); text(b, 'kit SignoBot · Project STEM4ALL', W / 2 + 6, yb, 1.5); text(b, 'by TunBraille · rév. D', W - 12, yb, 1.7, bold=True, just='r')
    B = pcbnew.B_SilkS
    t = text(b, 'SignoBoard rév. D · by TunBraille · Project STEM4ALL', 60, 30, 1.6, layer=B); t.SetMirrored(True)
    pcbnew.SaveBoard(OUT, b)
    couleurs(OUT)
    # projet : classes de nets (pistes larges pour les moteurs et l'alimentation)
    classes = [{'name': 'Default', 'clearance': 0.2, 'track_width': SIGNAL, 'via_diameter': 0.6, 'via_drill': 0.3, 'microvia_diameter': 0.3, 'microvia_drill': 0.1,
                'diff_pair_width': 0.2, 'diff_pair_gap': 0.25, 'diff_pair_via_gap': 0.25, 'wire_width': 6, 'bus_width': 12, 'line_style': 0, 'schematic_color': 'rgba(0, 0, 0, 0.000)', 'pcb_color': 'rgba(0, 0, 0, 0.000)', 'priority': 2147483647}]
    for name, w in [('Puissance', 1.2), ('Alim', 0.6)]:
        c = dict(classes[0]); c.update(name=name, track_width=w, via_diameter=0.9, via_drill=0.45, priority=0); classes.append(c)
    assign = [{'netclass': 'Puissance' if w >= 0.8 else 'Alim', 'pattern': n} for n, w in POWER.items()]
    pro = {'board': {'design_settings': {'rules': {'min_clearance': 0.2, 'min_track_width': 0.2, 'min_via_diameter': 0.6, 'min_through_hole_diameter': 0.3, 'min_copper_edge_clearance': 0.5, 'min_hole_to_hole': 0.5, 'min_silk_clearance': 0.0, 'min_text_height': 0.8}}},
           'meta': {'filename': 'signoboard_revD.kicad_pro', 'version': 3}, 'net_settings': {'classes': classes, 'meta': {'version': 4}, 'netclass_assignments': None, 'netclass_patterns': assign},
           'schematic': {'meta': {'version': 1}}, 'text_variables': {}}
    with open(os.path.join(HERE, 'signoboard_revD.kicad_pro'), 'w', encoding='utf-8') as f:
        json.dump(pro, f, indent=2, ensure_ascii=False)
    print('PCB :', os.path.abspath(OUT), len(PARTS), 'empreintes,', len(nets), 'nets')


if __name__ == '__main__':
    main()

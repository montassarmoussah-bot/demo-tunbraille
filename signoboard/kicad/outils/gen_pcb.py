"""SignoBoard · crée signoboard.kicad_pcb (sans pistes) depuis definition.py : contour, composants, nets, sérigraphie.
Lancer avec le Python de KiCad : "C:\\Program Files\\KiCad\\10.0\\bin\\python.exe" outils/gen_pcb.py
by TunBraille · Project STEM4ALL"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import pcbnew
import kisym as K
from definition import PARTS, HDR, ROW_Y, NAMES, ZONES, W, H, POWER

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(HERE, 'signoboard.kicad_pcb')
mm = pcbnew.FromMM
V = lambda x, y: pcbnew.VECTOR2I(mm(x), mm(y))
ROW_T = ['LUMIÈRES', 'MOTEURS', 'ENTRÉES', 'LIAISONS']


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


def place(f, x, y, rot, row):
    f.SetPosition(V(0, 0))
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


def main():
    b = pcbnew.BOARD()
    b.SetCopperLayerCount(2)
    ds = b.GetDesignSettings()
    ds.m_TrackMinWidth = mm(0.2); ds.m_MinClearance = mm(0.2); ds.m_ViasMinSize = mm(0.6); ds.m_MinThroughDrill = mm(0.3); ds.m_HoleToHoleMin = mm(0.5); ds.m_CopperEdgeClearance = mm(0.5)
    # contour : 220 × 156 mm, coins arrondis R 5
    rrect(b, 0, 0, W, H, 5, pcbnew.Edge_Cuts, 0.1)
    nets = {}
    def net(n):
        if n not in nets:
            ni = pcbnew.NETINFO_ITEM(b, n); b.Add(ni); nets[n] = ni
        return nets[n]
    for p in PARTS:
        lib, name = p['fp'].split(':')
        f = pcbnew.FootprintLoad(os.path.join(K.FPDIR, lib + '.pretty'), name)
        f.SetReference(p['ref']); f.SetValue(p['value']); f.SetFPIDAsString(p['fp'])
        f.Reference().SetLayer(pcbnew.F_Fab); f.Value().SetLayer(pcbnew.F_Fab); f.Value().SetVisible(False)
        for g in list(f.GraphicalItems()):
            if g.GetLayer() == pcbnew.Edge_Cuts:
                f.Remove(g)            # repères de façade du jack : pas de découpe dans la carte
        b.Add(f)
        x, y, rot = p['at']; place(f, x, y, rot, rot == 90 and ('PinSocket' in p['fp'] or 'PinHeader' in p['fp']))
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
                pad.SetDrillSize(V(3.4, 3.4))
                try:
                    pad.SetSize(pcbnew.F_Cu, V(3.4, 3.4))
                except TypeError:
                    pad.SetSize(V(3.4, 3.4))
    # sérigraphie : zones, lettres, barrette, bande du bas
    S = pcbnew.F_SilkS
    for code, x, y, w, h, t in ZONES:
        rrect(b, x + 0.6, y + 0.6, w - 1.2, h - 1.2, 1.6, S, 0.25)
        text(b, t, x + 2.4, y + 3.4, 2.0, bold=True, just='l')
        if code:
            circle(b, x + w - 4.0, y + 4.0, 2.6, 0.3); text(b, code, x + w - 4.0, y + 4.1, 2.4, bold=True)
    for r, yl in enumerate(ROW_Y):
        text(b, ROW_T[r], 85.8, yl + 3.0, 1.2, bold=True, just='l')
    for code, h in HDR.items():
        cx = (h['xs'][0] + h['xs'][-1]) / 2
        text(b, NAMES[code], cx, h['yl'] + 0.9, 1.0, bold=True)
        if code != 'ALIM':
            text(b, code, h['lx'], h['y'], 1.8, bold=True)
        for x, pn in zip(h['xs'], h['pins']):
            text(b, 'GND' if pn == 'GND2' else pn, x, h['y'] + 2.6, 0.8)
    text(b, 'NIVEAU', 159.2, 96.0, 1.0, bold=True); [text(b, l, 161.0, 97.86 + i * 2.54, 0.9, just='l') for i, l in enumerate(['5V', 'VL', '3V3'])]
    text(b, 'ON', 154.2, 53.6, 1.2, just='r')
    for t, x, y in [('M1', 181.6, 127.8), ('M2', 181.6, 139.3), ('VM', 169.2, 141.6), ('7–12 V', 211, 131.2), ('S + −', 193.5, 124.6), ('S + −', 193.5, 132.6), ('VOL F D M', 128, 137.6), ('LDR', 62, 136.3), ('COM → GND', 26, 93.0)]:
        text(b, t, x, y, 1.1, just='l' if t in ('M1', 'M2', 'VM') else 'c')
    for t, x, y in [('servos : barrette / prise', 202, 125.3)]:
        text(b, t, x, y, 0.9)
    text(b, 'SignoBoard v1.0', 48, 151.3, 3.0, bold=True, just='l'); text(b, 'kit SignoBot · Project STEM4ALL', 90, 151.0, 1.8, just='l'); text(b, 'by TunBraille', 142, 151.1, 2.2, bold=True, just='l')
    text(b, 'rév. C · 2026', 180, 151.0, 1.5, just='l')
    pcbnew.SaveBoard(OUT, b)
    # projet : classes de nets (pistes larges pour les moteurs et l'alimentation)
    classes = [{'name': 'Default', 'clearance': 0.2, 'track_width': 0.3, 'via_diameter': 0.7, 'via_drill': 0.35, 'microvia_diameter': 0.3, 'microvia_drill': 0.1,
                'diff_pair_width': 0.2, 'diff_pair_gap': 0.25, 'diff_pair_via_gap': 0.25, 'wire_width': 6, 'bus_width': 12, 'line_style': 0, 'schematic_color': 'rgba(0, 0, 0, 0.000)', 'pcb_color': 'rgba(0, 0, 0, 0.000)', 'priority': 2147483647}]
    for name, w in [('Moteurs', 1.2), ('Alim', 0.8), ('Capteurs', 0.5)]:
        c = dict(classes[0]); c.update(name=name, clearance=0.3 if w >= 1 else 0.2, track_width=w, via_diameter=1.0 if w >= 1 else 0.8, via_drill=0.5 if w >= 1 else 0.4, priority=0); classes.append(c)
    assign = [{'netclass': 'Moteurs' if w >= 1.2 else 'Alim' if w >= 0.8 else 'Capteurs', 'pattern': n} for n, w in POWER.items()]
    pro = {'board': {'design_settings': {'rules': {'min_clearance': 0.2, 'min_track_width': 0.2, 'min_via_diameter': 0.6, 'min_through_hole_diameter': 0.3, 'min_copper_edge_clearance': 0.5, 'min_hole_to_hole': 0.5, 'min_silk_clearance': 0.0, 'min_text_height': 0.8}}},
           'meta': {'filename': 'signoboard.kicad_pro', 'version': 3}, 'net_settings': {'classes': classes, 'meta': {'version': 4}, 'netclass_assignments': None, 'netclass_patterns': assign},
           'schematic': {'meta': {'version': 1}}, 'text_variables': {}}
    with open(os.path.join(HERE, 'signoboard.kicad_pro'), 'w', encoding='utf-8') as f:
        json.dump(pro, f, indent=2, ensure_ascii=False)
    print('PCB :', os.path.abspath(OUT), len(PARTS), 'empreintes,', len(nets), 'nets')


if __name__ == '__main__':
    main()

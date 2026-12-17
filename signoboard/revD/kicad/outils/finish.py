"""SignoBoard · plans de masse GND sur les deux faces, vias de couture, remplissage, puis DRC.
Lancer avec le Python de KiCad, après router.py.
by TunBraille · Project STEM4ALL"""
import os, sys, json, subprocess, collections
sys.path.insert(0, os.path.dirname(__file__))
import pcbnew
from definition import W, H

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PCB = os.path.join(HERE, 'signoboard_revD.kicad_pcb')
CLI = os.path.join(os.path.dirname(sys.executable), 'kicad-cli.exe')
mm = pcbnew.FromMM


def zone(b, layer, net):
    z = pcbnew.ZONE(b); z.SetLayer(layer); z.SetNet(net); z.SetIsRuleArea(False)
    ol = z.Outline(); ol.NewOutline()
    for x, y in [(0.5, 0.5), (W - 0.5, 0.5), (W - 0.5, H - 0.5), (0.5, H - 0.5)]:
        ol.Append(mm(x), mm(y))
    z.SetLocalClearance(mm(0.25)); z.SetMinThickness(mm(0.3)); z.SetPadConnection(pcbnew.ZONE_CONNECTION_THERMAL)
    z.SetThermalReliefGap(mm(0.3)); z.SetThermalReliefSpokeWidth(mm(0.5)); z.SetIslandRemovalMode(pcbnew.ISLAND_REMOVAL_MODE_ALWAYS)
    z.SetAssignedPriority(0); b.Add(z); return z


def thermal_vias(b, gnd):
    """semelle du L298P (dessous) : vias vers le plan de masse du dessus, pour évacuer la chaleur ; elle est soudée en plein"""
    n = 0
    for p in b.FindFootprintByReference('U2').Pads():
        if p.GetNumber() != '21':
            continue
        p.SetLocalZoneConnection(pcbnew.ZONE_CONNECTION_FULL); bb = p.GetBoundingBox(); x = bb.GetLeft() + mm(0.9)
        while x < bb.GetRight() - mm(0.6):
            y = bb.GetTop() + mm(0.9)
            while y < bb.GetBottom() - mm(0.6):
                q = pcbnew.VECTOR2I(x, y)
                if all(p.HitTest(pcbnew.VECTOR2I(x + mm(dx), y + mm(dy))) for dx, dy in ((0.5, 0), (-0.5, 0), (0, 0.5), (0, -0.5))):
                    v = pcbnew.PCB_VIA(b); v.SetPosition(q); v.SetWidth(mm(0.6)); v.SetDrill(mm(0.3)); v.SetNet(gnd); b.Add(v); n += 1
                y += mm(1.7)
            x += mm(1.7)
    print('vias thermiques sous le L298P :', n)


def drc():
    rep = os.path.join(HERE, 'drc.json')
    subprocess.run([CLI, 'pcb', 'drc', '--severity-all', '--schematic-parity', '--format', 'json', '-o', rep, PCB], capture_output=True)
    return json.load(open(rep, encoding='utf-8'))


def main():
    b = pcbnew.LoadBoard(PCB)
    for z in list(b.Zones()):
        b.Remove(z)
    gnd = b.FindNet('GND')
    thermal_vias(b, gnd)
    zone(b, pcbnew.F_Cu, gnd); zone(b, pcbnew.B_Cu, gnd)
    pcbnew.ZONE_FILLER(b).Fill(b.Zones())
    pcbnew.SaveBoard(PCB, b)
    d = drc()
    # un pad de masse mal raccordé au plan (rayons vers des îlots) : raccord plein pour ce pad seulement
    bad = set()
    for v in d['violations']:
        if v['type'] == 'starved_thermal':
            for it in v['items']:
                if 'Pad' in it['description']:
                    bad.add((round(it['pos']['x'], 2), round(it['pos']['y'], 2)))
    morts = {it['uuid'] for v in d['violations'] if v['type'] == 'track_dangling' for it in v['items']}     # bouts de piste qui ne mènent nulle part
    if bad or morts:
        b = pcbnew.LoadBoard(PCB)
        for t in list(b.GetTracks()):
            if t.m_Uuid.AsString() in morts:
                b.Remove(t)
        if morts:
            print('bouts de piste enlevés :', len(morts))
        for f in b.GetFootprints():
            for p in f.Pads():
                if (round(pcbnew.ToMM(p.GetPosition().x), 2), round(pcbnew.ToMM(p.GetPosition().y), 2)) in bad:
                    p.SetLocalZoneConnection(pcbnew.ZONE_CONNECTION_FULL)
        pcbnew.ZONE_FILLER(b).Fill(b.Zones())
        pcbnew.SaveBoard(PCB, b)
        if bad:
            print('raccord plein pour', len(bad), 'pads de masse')
        d = drc()
    c = collections.Counter((v['severity'], v['type']) for v in d['violations'])
    for (sev, t), n in sorted(c.items()):
        print(f'{sev:8s} {t:28s} {n}')
    print('non reliés :', len(d.get('unconnected_items', [])), '· parité schéma :', len(d.get('schematic_parity', [])))
    for u in d.get('unconnected_items', [])[:20]:
        print('   ', ' / '.join(i['description'] for i in u['items']))


if __name__ == '__main__':
    main()

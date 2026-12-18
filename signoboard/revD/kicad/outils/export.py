"""SignoBoard · fichiers de fabrication : Gerber + perçage (zip pour JLCPCB), nomenclature, placement, PDF et vues 3D.
Lancer avec le Python de KiCad, après finish.py.
by TunBraille · Project STEM4ALL"""
import os, sys, subprocess, zipfile, glob, csv, collections, shutil
sys.path.insert(0, os.path.dirname(__file__))
from definition import PARTS

HERE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
CLI = os.path.join(os.path.dirname(sys.executable), 'kicad-cli.exe')
PCB, SCH = os.path.join(HERE, 'signoboard_revD.kicad_pcb'), os.path.join(HERE, 'signoboard_revD.kicad_sch')
FAB = os.path.join(HERE, 'fabrication'); GBR = os.path.join(FAB, 'gerber')


# références fabricant proposées ; le n° JLCPCB se choisit à la commande, selon le stock
MPN = {'SS34': 'SS34', 'SMAJ5.0CA': 'SMAJ5.0CA', '1N4148W': '1N4148W', 'BC817': 'BC817-40', 'BC807': 'BC807-40', 'BAT54C': 'BAT54C', 'BAT54A': 'BAT54A', 'BZT52C5V1': 'BZT52C5V1', 'SMAJ15A': 'SMAJ15A', 'SMAJ24A': 'SMAJ24A', 'NCP361SNT1G': 'NCP361SNT1G (LCSC C233714)', 'AP2112K-3.3': 'AP2112K-3.3TRG1', '0,5 Ω 1 W': '0,5 Ω 1 % 1 W 2512', '10 µF 50 V': '10 µF 50 V X5R 1206', 'AO3401A': 'AO3401A', 'L298P': 'L298P (PowerSO-20)', 'AP63205WU-7': 'AP63205WU-7',
       'PTC 1812 0,5 A': '1812L050/30 (0,5 A, 30 V)', 'PTC 1812 2 A': '1812L200 (2 A, 16 V minimum)', '6,8 µH 3 A': 'SRN6045TA-6R8', '47 µF 35 V': '47 µF 35 V D6.3 × 5.4 à 5.8 (hauteur 5,9 mm au plus)'}


def run(*a):
    r = subprocess.run([CLI, *a], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode:
        print(r.stdout, r.stderr); raise SystemExit('échec : ' + ' '.join(a[:3]))


def main():
    shutil.rmtree(FAB, ignore_errors=True); os.makedirs(GBR)
    run('pcb', 'export', 'gerbers', '--layers', 'F.Cu,B.Cu,F.Mask,B.Mask,B.Paste,F.Silkscreen,B.Silkscreen,Edge.Cuts', '--subtract-soldermask', '-o', GBR + os.sep, PCB)
    run('pcb', 'export', 'drill', '--format', 'excellon', '--excellon-separate-th', '--excellon-units', 'mm', '--generate-map', '--map-format', 'gerberx2', '-o', GBR + os.sep, PCB)
    z = os.path.join(FAB, 'SignoBoard_revD_gerber_JLCPCB.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as f:
        for p in sorted(glob.glob(os.path.join(GBR, '*'))):
            f.write(p, os.path.basename(p))
    # nomenclatures : CMS du dessous (montés par JLCPCB) et pièces traversantes du dessus (à souder à la main)
    def bom(nom, parts, tete):
        g = collections.OrderedDict()
        for p in parts:
            g.setdefault((p['value'], p['fp'].split(':')[1]), []).append(p['ref'])
        with open(os.path.join(FAB, nom), 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.writer(f); w.writerow(tete)
            for (v, fp), refs in g.items():
                w.writerow([v, ','.join(refs), fp, MPN.get(v, ''), ''] if len(tete) == 5 else [len(refs), v, ', '.join(refs), fp])
    cms = [p for p in PARTS if p.get('side') == 'B']; main_ = [p for p in PARTS if p.get('side') != 'B' and p['mod'] != 'meca']
    bom('SignoBoard_revD_BOM_JLCPCB.csv', cms, ['Comment', 'Designator', 'Footprint', 'Manufacturer Part Number', 'JLCPCB Part #'])
    bom('SignoBoard_revD_pieces_a_souder.csv', main_, ['Quantité', 'Pièce', 'Repères', 'Empreinte KiCad'])
    brut = os.path.join(FAB, 'cpl.csv'); run('pcb', 'export', 'pos', '--format', 'csv', '--units', 'mm', '--side', 'back', '-o', brut, PCB)
    refs = {p['ref'] for p in cms}; n = 0
    with open(brut, encoding='utf-8') as f, open(os.path.join(FAB, 'SignoBoard_revD_CPL_JLCPCB.csv'), 'w', newline='', encoding='utf-8') as o:
        w = csv.writer(o); w.writerow(['Designator', 'Mid X', 'Mid Y', 'Layer', 'Rotation'])
        for r in csv.DictReader(f):
            if r['Ref'] in refs:
                w.writerow([r['Ref'], f"{float(r['PosX']):.3f}mm", f"{float(r['PosY']):.3f}mm", 'Bottom', f"{float(r['Rot']):.0f}"]); n += 1
    os.remove(brut); print('CMS à monter :', n, 'sur', len(cms), '· pièces à souder :', len(main_))
    run('sch', 'export', 'pdf', '-o', os.path.join(FAB, 'SignoBoard_revD_schema.pdf'), SCH)
    run('pcb', 'export', 'pdf', '--layers', 'Edge.Cuts,F.Silkscreen,F.Fab', '--mode-single', '-o', os.path.join(FAB, 'SignoBoard_revD_montage_dessus.pdf'), PCB)
    run('pcb', 'export', 'pdf', '--layers', 'Edge.Cuts,B.Silkscreen,B.Fab', '--mirror', '--mode-single', '-o', os.path.join(FAB, 'SignoBoard_revD_montage_dessous.pdf'), PCB)
    run('pcb', 'export', 'pdf', '--layers', 'Edge.Cuts,F.Cu,B.Cu', '--mode-single', '-o', os.path.join(FAB, 'SignoBoard_revD_cuivre.pdf'), PCB)
    run('pcb', 'export', 'step', '--subst-models', '-o', os.path.join(FAB, 'SignoBoard_revD.step'), PCB)
    for side in ('top', 'bottom'):
        run('pcb', 'render', '--side', side, '--width', '2000', '--height', '1480', '--zoom', '1.25', '--quality', 'high', '--background', 'opaque', '--use-board-stackup-colors', '-o', os.path.join(FAB, f'SignoBoard_revD_{side}.png'), PCB)
    run('sch', 'erc', '--severity-all', '--format', 'report', '-o', os.path.join(FAB, 'SignoBoard_revD_ERC.rpt'), SCH)
    run('pcb', 'drc', '--severity-all', '--schematic-parity', '--format', 'report', '-o', os.path.join(FAB, 'SignoBoard_revD_DRC.rpt'), PCB)
    for p in sorted(os.listdir(FAB)):
        print(' ', p)


if __name__ == '__main__':
    main()

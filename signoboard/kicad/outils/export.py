"""SignoBoard · fichiers de fabrication : Gerber + perçage (zip pour JLCPCB), nomenclature, placement, PDF et vues 3D.
Lancer avec le Python de KiCad, après finish.py.
by TunBraille · Project STEM4ALL"""
import os, sys, subprocess, zipfile, glob, csv, collections, shutil
sys.path.insert(0, os.path.dirname(__file__))
from definition import PARTS

HERE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
CLI = os.path.join(os.path.dirname(sys.executable), 'kicad-cli.exe')
PCB, SCH = os.path.join(HERE, 'signoboard.kicad_pcb'), os.path.join(HERE, 'signoboard.kicad_sch')
FAB = os.path.join(HERE, 'fabrication'); GBR = os.path.join(FAB, 'gerber')


def run(*a):
    r = subprocess.run([CLI, *a], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode:
        print(r.stdout, r.stderr); raise SystemExit('échec : ' + ' '.join(a[:3]))


def main():
    shutil.rmtree(FAB, ignore_errors=True); os.makedirs(GBR)
    run('pcb', 'export', 'gerbers', '--layers', 'F.Cu,B.Cu,F.Mask,B.Mask,F.Silkscreen,B.Silkscreen,Edge.Cuts', '--subtract-soldermask', '-o', GBR + os.sep, PCB)
    run('pcb', 'export', 'drill', '--format', 'excellon', '--excellon-separate-th', '--excellon-units', 'mm', '--generate-map', '--map-format', 'gerberx2', '-o', GBR + os.sep, PCB)
    z = os.path.join(FAB, 'SignoBoard_revC_gerber_JLCPCB.zip')
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as f:
        for p in sorted(glob.glob(os.path.join(GBR, '*'))):
            f.write(p, os.path.basename(p))
    # nomenclature groupée (référence, valeur, empreinte, quantité)
    g = collections.OrderedDict()
    for p in PARTS:
        if p['mod'] == 'meca':
            continue
        g.setdefault((p['value'], p['fp'].split(':')[1]), []).append(p['ref'])
    with open(os.path.join(FAB, 'SignoBoard_revC_BOM.csv'), 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f); w.writerow(['Comment', 'Designator', 'Footprint', 'Quantity'])
        for (v, fp), refs in g.items():
            w.writerow([v, ','.join(refs), fp, len(refs)])
    run('pcb', 'export', 'pos', '--format', 'csv', '--units', 'mm', '--side', 'front', '-o', os.path.join(FAB, 'SignoBoard_revC_CPL.csv'), PCB)
    run('sch', 'export', 'pdf', '-o', os.path.join(FAB, 'SignoBoard_revC_schema.pdf'), SCH)
    run('pcb', 'export', 'pdf', '--layers', 'Edge.Cuts,F.Silkscreen,F.Fab', '--mode-single', '-o', os.path.join(FAB, 'SignoBoard_revC_montage.pdf'), PCB)
    run('pcb', 'export', 'pdf', '--layers', 'Edge.Cuts,F.Cu,B.Cu', '--mode-single', '-o', os.path.join(FAB, 'SignoBoard_revC_cuivre.pdf'), PCB)
    run('pcb', 'export', 'step', '--subst-models', '-o', os.path.join(FAB, 'SignoBoard_revC.step'), PCB)
    for side in ('top', 'bottom'):
        run('pcb', 'render', '--side', side, '--width', '2200', '--height', '1560', '--quality', 'high', '-o', os.path.join(FAB, f'SignoBoard_revC_{side}.png'), PCB)
    run('sch', 'erc', '--severity-all', '--format', 'report', '-o', os.path.join(FAB, 'SignoBoard_revC_ERC.rpt'), SCH)
    run('pcb', 'drc', '--severity-all', '--schematic-parity', '--format', 'report', '-o', os.path.join(FAB, 'SignoBoard_revC_DRC.rpt'), PCB)
    for p in sorted(os.listdir(FAB)):
        print(' ', p)


if __name__ == '__main__':
    main()

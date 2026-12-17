"""SignoBoard · génère signoboard_revD.kicad_sch depuis definition.py.
Chaque broche reçoit un petit fil et une étiquette globale au nom de son net : le schéma se lit module par module, sans fils croisés.
by TunBraille · Project STEM4ALL"""
import os, sys, uuid
sys.path.insert(0, os.path.dirname(__file__))
import kisym as K
from definition import PARTS

OUT = os.path.join(os.path.dirname(__file__), '..', 'signoboard_revD.kicad_sch')
ROOT = str(uuid.uuid5(uuid.NAMESPACE_URL, 'signoboard-sch-root'))
G = 1.27
snap = lambda v: round(round(v / G) * G, 4)
uid = lambda *k: str(uuid.uuid5(uuid.NAMESPACE_URL, 'signoboard:' + ':'.join(map(str, k))))
FONT = '(effects (font (size 1.27 1.27)))'
BLOCKS = [('alim', 'Alimentation : barrette 5 V protégée, prise détrompée, 3,3 V, cavalier NIVEAU'), ('alarme', 'Alarme : LED rouge et bip (inversion, plus de 5,9 V, court-circuit)'), ('A', 'A · LED'), ('B', 'B · Gyrophare'), ('C', 'C · Feu tricolore'),
          ('D', 'D · LED RGB'), ('E', 'E · Distance HC-SR04 (ECHO ramené à 3,4 V)'), ('F', 'F · Bluetooth HC-05 (RX ramené à 3,4 V)'), ('G', 'G · Afficheur 7 segments'),
          ('H', 'H · Écran OLED I2C'), ('I', 'I · Joystick (appui inversé : HIGH quand on appuie)'), ('J', 'J · Boutons et prise pour contacteur adapté'), ('K', 'K · Lumière'),
          ('M', 'M · Température DHT11'), ('N', 'N · Son et vibration, sélecteur VOL'), ('L', 'L · Moteurs CC L298P (dessous)'), ('O', 'O · Servos, prise 7–12 V, régulateur 5 V 2 A'),
          ('barrette', 'Barrette de contrôle : 44 broches femelles 2,54 mm'), ('meca', 'Fixation')]


def bbox(pins):
    if not pins:
        return (-2.54, -2.54, 2.54, 2.54)
    xs = [p[0] for p in pins.values()]; ys = [-p[1] for p in pins.values()]
    return (min(xs), min(ys), max(xs), max(ys))


def main():
    body, libs, used = [], {}, set()
    # disposition : des blocs de 200 mm de large, quatre par rangée
    bx, by, row_h, col = 20.0, 30.0, 0.0, 0
    flags_done = set()
    for mod, title in BLOCKS:
        parts = [p for p in PARTS if p['mod'] == mod]
        if not parts:
            continue
        x0, y0 = bx, by
        body.append(f'(text {K.q(title)} (exclude_from_sim no) (at {snap(x0)} {snap(y0)} 0) (effects (font (size 2.54 2.54) bold) (justify left bottom)) (uuid "{uid("t", mod)}"))')
        cx, cy, lh = x0 + 12, y0 + 14, 0.0
        for p in parts:
            pins = K.pins(p['lib']); l, t, r, b = bbox(pins)
            w, h = (r - l) + 26, (b - t) + 16
            if cx + w > x0 + 196 and cx > x0 + 12:
                cx, cy, lh = x0 + 12, cy + lh, 0.0
            X, Y = snap(cx - l + 10), snap(cy - t + 6)
            libs[p['lib']] = True
            props = [('Reference', p['ref'], (X, snap(Y + t - 3)), False), ('Value', p['value'], (X, snap(Y + b + 3)), False),
                     ('Footprint', p['fp'], (X, Y), True), ('Datasheet', '', (X, Y), True), ('Description', '', (X, Y), True)]
            ptxt = ' '.join(f'(property {K.q(k)} {K.q(v)} (at {a[0]} {a[1]} 0){" (hide yes)" if hid else ""} {FONT})' for k, v, a, hid in props)
            pinuu = ' '.join(f'(pin {K.q(n)} (uuid "{uid(p["ref"], "pin", n)}"))' for n in pins)
            onb = 'yes' if p['fp'] else 'no'
            body.append(f'(symbol (lib_id {K.q(p["lib"])}) (at {X} {Y} 0) (unit 1) (exclude_from_sim no) (in_bom {"no" if p["mod"] == "meca" else "yes"}) (on_board {onb}) (dnp no) (uuid "{uid(p["ref"])}") {ptxt} {pinuu} '
                        f'(instances (project "signoboard_revD" (path "/{ROOT}" (reference {K.q(p["ref"])}) (unit 1)))))')
            for n, (px, py, a, nm, unit, typ) in pins.items():
                ex, ey = snap(X + px), snap(Y - py)
                import math
                dx, dy = -round(math.cos(math.radians(a))), round(math.sin(math.radians(a)))
                net = p['pins'].get(n)
                if net is None:
                    body.append(f'(no_connect (at {ex} {ey}) (uuid "{uid(p["ref"], "nc", n)}"))')
                    continue
                wx, wy = snap(ex + dx * 2.54), snap(ey + dy * 2.54)
                ang = {(-1, 0): 180, (1, 0): 0, (0, 1): 270, (0, -1): 90}[(dx, dy)]
                body.append(f'(wire (pts (xy {ex} {ey}) (xy {wx} {wy})) (stroke (width 0) (type default)) (uuid "{uid(p["ref"], "w", n)}"))')
                just = 'left' if ang in (0, 90) else 'right'
                body.append(f'(global_label {K.q(net)} (shape passive) (at {wx} {wy} {ang}) (fields_autoplaced yes) (effects (font (size 1.27 1.27)) (justify {just})) (uuid "{uid(p["ref"], "l", n)}"))')
            cx += w; lh = max(lh, h)
        bh = (cy + lh) - y0 + 10
        row_h = max(row_h, bh); col += 1
        if col == 4:
            bx, by, row_h, col = 20.0, by + row_h, 0.0, 0
        else:
            bx += 205
    # drapeaux d'alimentation : les nets qui alimentent des broches « power input »
    fx, fy = 20.0, by + row_h + 20
    body.append(f'(text "Drapeaux d\'alimentation (ERC)" (exclude_from_sim no) (at {snap(fx)} {snap(fy - 8)} 0) (effects (font (size 2.54 2.54) bold) (justify left bottom)) (uuid "{uid("t", "pwr")}"))')
    libs['power:PWR_FLAG'] = True
    for i, net in enumerate(['GND', '5V_D', 'VM']):
        X, Y = snap(fx + i * 25), snap(fy + 6)
        ref = f'#FLG0{i + 1}'
        body.append(f'(symbol (lib_id "power:PWR_FLAG") (at {X} {Y} 0) (unit 1) (exclude_from_sim no) (in_bom yes) (on_board yes) (dnp no) (uuid "{uid(ref)}") '
                    f'(property "Reference" {K.q(ref)} (at {X} {snap(Y - 4)} 0) (hide yes) {FONT}) (property "Value" "PWR_FLAG" (at {X} {snap(Y - 4)} 0) {FONT}) '
                    f'(property "Footprint" "" (at {X} {Y} 0) (hide yes) {FONT}) (property "Datasheet" "" (at {X} {Y} 0) (hide yes) {FONT}) (property "Description" "" (at {X} {Y} 0) (hide yes) {FONT}) '
                    f'(pin "1" (uuid "{uid(ref, "pin")}")) (instances (project "signoboard_revD" (path "/{ROOT}" (reference {K.q(ref)}) (unit 1)))))')
        body.append(f'(wire (pts (xy {X} {Y}) (xy {X} {snap(Y + 2.54)})) (stroke (width 0) (type default)) (uuid "{uid(ref, "w")}"))')
        body.append(f'(global_label {K.q(net)} (shape passive) (at {X} {snap(Y + 2.54)} 270) (fields_autoplaced yes) (effects (font (size 1.27 1.27)) (justify right)) (uuid "{uid(ref, "l")}"))')
    lib_txt = []
    for lid in libs:
        s = K.symbol(lid); s = list(s); s[1] = K.q(lid)
        lib_txt.append(K.dump(s, 2))
    tb = ('(title_block (title "SignoBoard · carte de modules du kit SignoBot") (date "2026-12-14") (rev "D") (company "by TunBraille · Project STEM4ALL") '
          '(comment 1 "Sans microcontrôleur : à relier à une Arduino Uno, Nano, Mega ou ESP32 par la barrette") (comment 2 "Généré par outils/gen_sch.py depuis outils/definition.py"))')
    txt = ('(kicad_sch (version 20250610) (generator "eeschema") (generator_version "10.0") (uuid "' + ROOT + '") (paper "A1") ' + tb + '\n'
           '\t(lib_symbols\n\t\t' + '\n\t\t'.join(lib_txt) + '\n\t)\n\t' + '\n\t'.join(body) + '\n\t(sheet_instances (path "/" (page "1")))\n\t(embedded_fonts no)\n)\n')
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(txt)
    print('schéma :', os.path.abspath(OUT), len(PARTS), 'composants')


if __name__ == '__main__':
    main()

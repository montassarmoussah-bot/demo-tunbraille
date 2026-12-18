"""SignoBoard · empreintes propres au projet (bibliothèque ../SignoBoard.pretty).

Joystick_PS2_THT : le joystick « PS2 » à deux potentiomètres de 10 kΩ et bouton central, le même que celui soudé sur les modules KY-023.
Position des broches reprise de l'empreinte Joystick_PTH de la bibliothèque KiCad de SparkFun (licence CC BY-SA 4.0),
trous un peu agrandis pour des pattes plates. Origine : l'axe de la manette.
Numéros : 1 2 3 = potentiomètre X (alimentation, curseur, masse) ; 4 5 6 = potentiomètre Y ; 7 8 = bouton ; 9 10 = bouton, côté libre.
À vérifier avec la pièce achetée (impression du plan à l'échelle 1) avant de commander les cartes.
by TunBraille · Project STEM4ALL"""
import os

HERE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'SignoBoard.pretty'))

PADS = [('1', -2.54, 10.16), ('2', 0.0, 10.16), ('3', 2.54, 10.16),          # X : alimentation, curseur, masse
        ('4', -10.16, -2.54), ('5', -10.16, 0.0), ('6', -10.16, 2.54),       # Y
        ('7', -3.175, -7.62), ('8', -3.175, -12.7),                           # bouton : les deux broches reliées quand on appuie
        ('9', 3.175, -7.62), ('10', 3.175, -12.7)]                            # bouton, côté libre
PATTES = [(-7.62, -6.6675), (-7.62, 6.6675), (7.62, 6.6675), (7.62, -6.6675)]


def ligne(x0, y0, x1, y1, couche, e):
    return f'\t(fp_line (start {x0} {y0}) (end {x1} {y1}) (stroke (width {e}) (type solid)) (layer "{couche}"))\n'


def rect(x0, y0, x1, y1, couche, e):
    return f'\t(fp_rect (start {x0} {y0}) (end {x1} {y1}) (stroke (width {e}) (type solid)) (fill no) (layer "{couche}"))\n'


def texte(nom, valeur, x, y, couche, cache=False):
    return (f'\t(property "{nom}" "{valeur}" (at {x} {y} 0) (layer "{couche}"){" (hide yes)" if cache else ""}\n'
            '\t\t(effects (font (size 1 1) (thickness 0.15))))\n')


def joystick():
    s = '(footprint "Joystick_PS2_THT"\n\t(version 20260206)\n\t(generator "signoboard")\n\t(layer "F.Cu")\n'
    s += '\t(descr "Joystick PS2 2 axes, potentiometres 10 k, bouton central (comme sur le KY-023). Broches d\'apres SparkFun Joystick_PTH (CC BY-SA 4.0)")\n'
    s += '\t(tags "joystick PS2 thumb KY-023")\n'
    s += texte('Reference', 'REF**', 0, -16, 'F.Fab', True) + texte('Value', 'Joystick_PS2_THT', 0, 14, 'F.Fab', True)
    s += '\t(attr through_hole)\n'
    s += rect(-8.3, -8.3, 8.3, 8.3, 'F.SilkS', 0.15)                              # boîtier
    s += rect(-4.2, 8.3, 4.2, 11.6, 'F.SilkS', 0.15) + rect(-11.6, -4.2, -8.3, 4.2, 'F.SilkS', 0.15) + rect(-5.2, -14.2, 5.2, -8.3, 'F.SilkS', 0.15)
    s += rect(-12.0, -15.0, 10.5, 12.5, 'F.CrtYd', 0.05)
    s += f'\t(fp_circle (center 0 0) (end 10 0) (stroke (width 0.1) (type solid)) (fill no) (layer "F.Fab"))\n'
    for n, x, y in PADS:
        s += f'\t(pad "{n}" thru_hole circle (at {x} {y}) (size 1.9 1.9) (drill 1.05) (layers "*.Cu" "*.Mask") (remove_unused_layers no))\n'
    for x, y in PATTES:
        s += f'\t(pad "" thru_hole oval (at {x} {y}) (size 2.6 2.6) (drill 1.6) (layers "*.Cu" "*.Mask") (remove_unused_layers no))\n'
    s += '\t(embedded_fonts no)\n)\n'
    return s


def main():
    os.makedirs(HERE, exist_ok=True)
    with open(os.path.join(HERE, 'Joystick_PS2_THT.kicad_mod'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(joystick())
    t = os.path.join(HERE, '..', 'fp-lib-table')
    with open(t, 'w', encoding='utf-8', newline='\n') as f:
        f.write('(fp_lib_table\n\t(version 7)\n\t(lib (name "SignoBoard") (type "KiCad") (uri "${KIPRJMOD}/SignoBoard.pretty") (options "") (descr "Empreintes du projet SignoBoard"))\n)\n')
    print('empreintes :', HERE)


if __name__ == '__main__':
    main()

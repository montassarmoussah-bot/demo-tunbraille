"""SignoBoard · banc d'essai des mauvais branchements.
Le circuit simulé est construit depuis kicad/outils/definition.py : c'est le schéma de la carte, pas une copie.
Autour de la carte : un modèle simple de l'Arduino Uno et des modules enfichés. Pour chaque branchement, on calcule les tensions et
les courants, puis on les compare aux limites des composants (LIMITES).

    python simulation.py                    toutes les combinaisons de fils sur la carte actuelle
    python simulation.py autre_definition.py   la même chose sur une autre version, pour comparer

by TunBraille · Project STEM4ALL"""
import importlib.util, itertools, multiprocessing, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from ngspice import Ngspice                                                                   # noqa: E402

USB, VIN = 5.0, 11.3                   # broche 5V de l'Arduino ; broche VIN avec un adaptateur 12 V (12 V moins la diode de l'Uno)
PTC_COUPE = 1.0                        # au-delà, le fusible réarmable de 0,5 A se déclenche ; il reste alors environ 150 Ω

LIMITES = {                            # valeur maximale, unité, ce que la limite protège
    'broche Arduino': (20, 'mA', 'courant conseillé par broche (maximum absolu : 40 mA)'),
    'toutes les broches': (200, 'mA', 'total pour l’ATmega328P'),
    '5 V de la carte': (6.0, 'V', 'modules 5 V ; logique du L298P : 7 V au plus'),
    '5 V à l’envers': (0.8, 'V', 'alimentation inversée des puces'),
    'VL': (6.0, 'V', 'écran, DHT11, joystick'),
    'entrée L298P': (7.0, 'V', 'tension maximale des entrées'),
    'broche de module': (20, 'mA', 'courant forcé dans une entrée ou une sortie de module'),
    'LED': (30, 'mA', 'courant direct d’une LED 5 mm'),
    'résistance': (1.1, '×', 'puissance par rapport à la puissance nominale'),
    'diode de protection': (1.0, 'W', 'puissance continue d’une diode SMA'),
    'grille AO3401A': (12, 'V', 'tension grille-source'),
    'entrée NCP361': (21, 'V', 'tension maximale'),
    '5 V de l’Arduino': (900, 'mA', 'courant tiré en continu sur la broche 5V'),
    '3V3 de l’Arduino': (150, 'mA', 'courant tiré sur la broche 3V3'),
    'VIN de l’Arduino': (1000, 'mA', 'diode d’entrée de l’Uno'),
}

MODELES = """
.model DLR D(IS=1e-18 N=1.95 RS=4)
.model DLV D(IS=1e-20 N=2.05 RS=6)
.model DLB D(IS=1e-27 N=2.1 RS=8)
.model DSIG D(IS=4e-9 N=1.9 RS=.6)
.model DESD D(IS=1e-14 N=1.05 RS=3)
.model DSUB D(IS=1e-13 N=1.05 RS=.6)
.model DSK D(IS=2e-7 N=1.05 RS=3)
.model DPW D(IS=5e-6 N=1.05 RS=.06)
.model DZ51 D(IS=1e-14 N=1.1 RS=2 BV=5.1 IBV=5m NBV=3)
.model DT50 D(IS=1e-12 N=1.1 RS=.06 BV=6.7 IBV=10m)
.model DT150 D(IS=1e-12 N=1.1 RS=.35 BV=17.4 IBV=1m)
.model DT240 D(IS=1e-12 N=1.1 RS=.9 BV=28 IBV=1m)
.model QN NPN(IS=2e-14 BF=300 VAF=100 RB=10 RC=.5 RE=.2 CJE=40p CJC=12p TF=.6n TR=30n)
.model QP PNP(IS=2e-14 BF=300 VAF=60 RB=10 RC=.5 RE=.2 CJE=60p CJC=20p TF=1n TR=40n)
.model MP VDMOS(Pchan Vto=-.95 Kp=16 Rd=15m Rs=8m Rg=6 Rb=20m Is=1e-12 Cjo=.15n Cgdmax=.2n Cgdmin=.05n Cgs=.6n)
""".strip().splitlines()


def charger(chemin):
    s = importlib.util.spec_from_file_location('definition_' + str(abs(hash(chemin))), chemin); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m


def ohms(v):
    """« 2,2 kΩ » → 2200"""
    m = re.match(r'([\d,\.]+)\s*(k|M)?Ω', v)
    return float(m.group(1).replace(',', '.')) * {'k': 1e3, 'M': 1e6, None: 1}[m.group(2)]


def noeud(net):
    return 'b_' + re.sub(r'\W', '_', net.strip().replace('+', 'p')).lower()


def regulateur(a, o, g):
    """régulateur 3,3 V série : il fournit du courant sans jamais en absorber ; formes arrondies pour que le calcul converge"""
    u, w = f'(V({a},{g})-.15)', f'V({o},{g})'; cible = f'(.5*({u}+3.3-sqrt(({u}-3.3)*({u}-3.3)+1e-3)))'; e = f'({cible}-{w})'
    return f'.5*({e}+sqrt({e}*{e}+1e-6))'


class Carte:
    """la netlist de la carte, avec ses modules enfichés ; `etat` décrit la position des cavaliers, boutons et modules"""
    ETAT = dict(vl='5V', bouton=True, joy=(0.5, 0.5), joy_sw=False, dht=False, echo=1, bt_tx=1, oled_ack=False, ldr=500.0, modules=True, retourne='', dc=0.0, servo='',
                son=True, ptc={}, ncp='on')

    def __init__(self, definition):
        self.d = definition; self.parts = {p['ref']: p for p in definition.PARTS}; self.ncp = [r for r, p in self.parts.items() if p['value'].startswith('NCP361')]

    def lignes(self, etat):
        e = dict(self.ETAT); e.update(etat); L = []; self.res, self.led, self.tvs, self.inj, self.e = [], [], [], [], e; G = noeud('GND')
        def clamp(nom, n, haut, bas=G):                       # diodes de protection internes d'une puce
            L.extend([f'D{nom}h {n} {haut} DESD', f'D{nom}b {bas} {n} DESD'])
        for ref, p in self.parts.items():
            N = {k: noeud(v) for k, v in p['pins'].items()}; lib, val = p['lib'], p['value']; r = ref.lower()
            if lib == 'Device:R':
                w = ohms(val); L.append(f'R{r} {N["1"]} {N["2"]} {w}'); self.res.append((ref, N['1'], N['2'], w, 1.0 if '2512' in p['fp'] else .25 if '1206' in p['fp'] else .125))
            elif lib == 'Device:R_Photo':
                L.append(f'R{r} {N["1"]} {N["2"]} {e["ldr"]}')
            elif lib == 'Device:LED':
                m = 'DLB' if 'bleue' in val else 'DLV' if 'verte' in val else 'DLR'
                L += [f'V{r} {N["2"]} {r}_a 0', f'D{r} {r}_a {N["1"]} {m}']; self.led.append((ref, f'v{r}', N['2'], N['1']))
            elif lib == 'Device:LED_RKGB':
                for k, m in [('1', 'DLR'), ('3', 'DLV'), ('4', 'DLB')]:
                    L += [f'V{r}{k} {N[k]} {r}{k}_a 0', f'D{r}{k} {r}{k}_a {N["2"]} {m}']; self.led.append((f'{ref}.{k}', f'v{r}{k}', N[k], N['2']))
            elif lib.startswith('Display_Character'):
                for k, n in N.items():
                    if k not in ('3', '8'):
                        L += [f'V{r}{k} {n} {r}{k}_a 0', f'D{r}{k} {r}{k}_a {N["3"]} DLR']; self.led.append((f'{ref}.{k}', f'v{r}{k}', n, N['3']))
            elif lib.startswith('Transistor_BJT'):
                L.append(f'Q{r} {N["3"]} {N["1"]} {N["2"]} {"QP" if "BC807" in lib else "QN"}')
            elif 'AO3401A' in lib:
                L.append(f'M{r} {N["3"]} {N["1"]} {N["2"]} MP')
            elif val.startswith('BZT52'):
                L.append(f'D{r} {N["2"]} {N["1"]} DZ51')
            elif val in ('BAT54C', 'BAT54A'):
                for k in '12':
                    L.append(f'D{r}{k} {N[k]} {N["3"]} DSK' if val == 'BAT54C' else f'D{r}{k} {N["3"]} {N[k]} DSK')
            elif val.startswith('SMAJ5.0'):
                L += [f'V{r} {N["1"]} {r}_a 0', f'D{r}x {r}_m {r}_a DT50', f'D{r}y {r}_m {N["2"]} DT50']; self.tvs.append((ref, f'v{r}', N['1'], N['2']))
            elif val.startswith('SMAJ'):
                L += [f'V{r} {N["1"]} {r}_a 0', f'D{r} {N["2"]} {r}_a {"DT150" if "15" in val else "DT240"}']; self.tvs.append((ref, f'v{r}', N['1'], N['2']))
            elif val == 'SS34':
                L.append(f'D{r} {N["2"]} {N["1"]} DPW')
            elif val == '1N4148W':
                L.append(f'D{r} {N["2"]} {N["1"]} DSIG')
            elif lib == 'Device:Polyfuse':
                L += [f'V{r} {N["1"]} {r}_a 0', f'R{r} {r}_a {N["2"]} {e["ptc"].get(ref, .06 if " 2 A" in val else .25)}']
            elif lib == 'Device:L':
                pass                                          # le régulateur 5 V des servos est remplacé par une source
            elif 'AP63205' in val:
                L += [f'V{r} {r}_s {G} 5', f'R{r} {r}_s {N["1"]} .05'] if e['dc'] > 5 else []
            elif val.startswith('NCP361'):
                # trois états : passant (0,24 Ω), coupé (moins de 3,0 V ou plus de 5,675 V), coupure répétée au-dessus de 750 mA (en moyenne : environ 20 Ω)
                a, g, o, f = N['1'], N['2'], N['5'], N['4']
                L += [f'V{r} {a} {r}_a 0', f'R{r} {r}_a {o} {dict(on=.24, ocp=20).get(e["ncp"], 1e9)}', f'D{r} {o} {r}_a DSUB', f'D{r}n {g} {r}_a DSUB', f'R{r}f {f} {g} {1e9 if e["ncp"] in ("on", "bas") else 300}']
            elif 'AP2112K' in val:
                a, g, o = N['1'], N['2'], N['5']
                L += [f'B{r} {a} {o} I = {regulateur(a, o, g)}', f'D{r} {o} {a} DSUB', f'R{r}q {a} {g} 50k']
            elif 'Jumper_3' in lib:
                haut = e['vl'] == '5V' if ref == 'JP1' else not e['dc']                                  # broche 2 vers 1 ou vers 3
                L.append(f'R{r} {N["2"]} {N["1" if haut else "3"]} .02')
            elif lib == 'Switch:SW_Push':
                L.append(f'R{r} {N["1"]} {N["2"]} {.1 if e["bouton"] else 1e9}')
            elif lib == 'Switch:SW_SP3T':
                L.append(f'R{r} {N["3"]} {N["1"]} .1')
            elif lib == 'Device:Buzzer':
                L.append(f'R{r} {N["1"]} {N["2"]} {42 if "passif" in val else 120}')
            elif lib == 'Motor:Motor_DC':
                L.append(f'R{r} {N["1"]} {N["2"]} 40')
            elif 'L298P' in val:
                L += [f'R{r}q {N["12"]} {G} 200', f'D{r}s {G} {N["12"]} DSUB', f'R{r}m {N["6"]} {G} 1k']
                for k in ('7', '8', '9', '13', '14', '15'):
                    L += [f'V{r}{k} {N[k]} {r}{k}_a 0', f'R{r}{k} {r}{k}_a {G} 150k', f'D{r}{k} {G} {r}{k}_a DESD']; self.inj.append((f'L298P {p["pins"][k]}', f'v{r}{k}', N[k], 'l298'))
            elif val.startswith('Joystick PS2'):                        # deux potentiomètres de 10 kΩ et le bouton, soudés sur la carte
                for (a, w, g), f in [(('1', '2', '3'), e['joy'][0]), (('4', '5', '6'), e['joy'][1])]:
                    L.extend([f'R{r}{w}h {N[a]} {N[w]} {10e3 * (1 - f) + 20}', f'R{r}{w}b {N[w]} {N[g]} {10e3 * f + 20}'])
                L.append(f'R{r}s {N["7"]} {N["8"]} {.5 if e["joy_sw"] else 1e9}')
            elif ref in ('J1', 'J2', 'J3', 'J4', 'J6') and e['modules']:
                self.module(L, ref, p, e, clamp)
            elif ref in ('J9', 'J10') and e['servo']:
                o = ['1', '2', '3'] if e['servo'] == 'droit' else ['3', '2', '1']                        # S, +, −
                L += [f'V{r}s {N[o[0]]} {r}_q 0', f'R{r}q {r}_q {r}_s 470', f'R{r}s {r}_s {r}_g 100k', f'D{r}s {r}_g {r}_s DESD', f'D{r}t {r}_s {r}_p DESD', f'V{r}p {N[o[1]]} {r}_p 0', f'V{r}g {N[o[2]]} {r}_g 0', f'R{r}m {r}_p {r}_g 12']
                self.inj.append((f'servo {ref}', f'v{r}s', N[o[0]], 'servo'))
            elif ref == 'J11' and e['dc']:
                L += [f'Vdc dc_s {N["2"]} {e["dc"]}', f'Rdc dc_s {N["1"]} .3']
        return L

    def module(self, L, ref, p, e, clamp):
        """module enfiché ; `retourne` = la référence du support où il est mis à l'envers (tourné de 180°)"""
        r = ref.lower(); n = sum(1 for q in range(1, 9) if str(q) in p['pins'] or str(q) in p.get('nc', [])); out = {}
        for k in range(1, n + 1):
            src = str(n + 1 - k) if e['retourne'] == ref else str(k); net = p['pins'].get(src); out[k] = f'{r}_{k}'
            L.append(f'V{r}{k} {noeud(net) if net else f"{r}_nc{k}"} {r}_{k} 0')
            if net is None:
                L.append(f'R{r}n{k} {r}_nc{k} 0 1e9')
        def puce(a, g, conso):
            L.extend([f'D{r}r {g} {a} DSUB', f'R{r}c {a} {g} {conso}'])
        def reg33(a, g, conso):                                # module 5 V qui porte son régulateur 3,3 V
            L.extend([f'D{r}r {g} {a} DSUB', f'B{r}v {a} {r}_33 I = {regulateur(a, r + "_33", g)}', f'R{r}c {r}_33 {g} {conso}', f'D{r}x {r}_33 {a} DSUB', f'D{r}y {g} {r}_33 DSUB'])
            return f'{r}_33'
        sig = lambda k, nom: self.inj.append((nom, f'v{r}{k}', f'{r}_{k}', 'module'))
        if ref == 'J1':                                        # HC-SR04 : VCC TRIG ECHO GND
            a, t, c, g = out[1], out[2], out[3], out[4]; puce(a, g, 2200); clamp(r + 't', t, a, g); clamp(r + 'e', c, a, g)
            L.append(f'R{r}e {c} {a if e["echo"] else g} 60'); L.append(f'R{r}t {t} {a} 47k'); sig(2, 'HC-SR04 TRIG'); sig(3, 'HC-SR04 ECHO')
        elif ref == 'J2':                                      # HC-05 : EN VCC GND TXD RXD STATE
            a, g, tx, rx = out[2], out[3], out[4], out[5]; v = reg33(a, g, 82); clamp(r + 't', tx, v, g); clamp(r + 'r', rx, v, g)
            L.append(f'R{r}t {tx} {v if e["bt_tx"] else g} 60'); sig(4, 'HC-05 TXD'); sig(5, 'HC-05 RXD')
        elif ref == 'J3':                                      # OLED : GND VCC SCL SDA
            g, a, cl, da = out[1], out[2], out[3], out[4]; v = reg33(a, g, 220); clamp(r + 'c', cl, v, g); clamp(r + 'd', da, v, g); L.extend([f'R{r}pc {cl} {v} 4.7k', f'R{r}pd {da} {v} 4.7k'])
            if e['oled_ack']:
                L.append(f'R{r}ack {da} {g} 60')
            sig(3, 'OLED SCL'); sig(4, 'OLED SDA')
        elif ref == 'J4':                                      # joystick : GND +5V VRx VRy SW
            g, a, x, y, s = (out[k] for k in range(1, 6))
            for nm, w, f in [('x', x, e['joy'][0]), ('y', y, e['joy'][1])]:
                L.extend([f'R{r}{nm}h {a} {w} {10e3 * (1 - f) + 20}', f'R{r}{nm}b {w} {g} {10e3 * f + 20}'])
            L.append(f'R{r}s {s} {g} {.5 if e["joy_sw"] else 1e9}')
        elif ref == 'J6':                                      # DHT11 : VCC DATA GND
            a, d, g = out[1], out[2], out[3]; puce(a, g, 5000); clamp(r + 'd', d, a, g); L.append(f'R{r}p {d} {a} 10k')
            if e['dht']:
                L.append(f'R{r}l {d} {g} 60')
            sig(2, 'DHT11 DATA')


SOURCES = ['GND', '5V', '3V3', 'VIN', 'sortie HAUTE', 'sortie BASSE']


def arduino(fils):
    """fils : {net de la barrette: source de l'Arduino} ; la masse de l'Arduino est le zéro du calcul"""
    L = ['Vard5 ard5 0 %g' % USB, 'Rard5 ard5 ard5p .3', 'Vard3 ard3 0 3.3', 'Rard3 ard3 ard3q 1', 'Dard3 ard3q ard3p DPW', 'Rard3c ard3p 0 1000', 'Vardv ardv 0 %g' % VIN, 'Rardv ardv ardvp .3', 'Dardv ardvp av DPW', 'Va5 ard5p a5 0', 'Va3 ard3p a3 0']; io = []
    for i, (net, src) in enumerate(fils.items()):
        if not src:
            continue
        n = noeud(net); L.append(f'Rw{i} w{i} {n} .1');
        if src.startswith('sortie') or src == 'entrée':
            L += [f'Vio{i} p{i} w{i} 0', f'Dio{i}h p{i} a5 DESD', f'Dio{i}b 0 p{i} DESD']; io.append((net, f'vio{i}'))
            if src != 'entrée':
                L += [f'Rio{i} q{i} p{i} 25', f'Vq{i} q{i} 0 {USB if "HAUTE" in src else 0}']
        else:
            L.append(f'Vio{i} {dict(GND="0", V5="a5", V3="a3", VIN="av")[{"5V": "V5", "3V3": "V3"}.get(src, src)]} w{i} 0')
    return L, io


class Banc:
    def __init__(self, definition):
        self.c = Carte(definition); self.ng = Ngspice(); self.n = 0

    def resoudre(self, fils, etat):
        a, io = arduino(fils); L = self.c.lignes(etat) + a + MODELES; self.n += 1
        for opt in ('rshunt=1e11 gmin=1e-11', 'rshunt=1e9 gmin=1e-10', 'rshunt=1e8 gmin=1e-9 gminsteps=200', 'rshunt=1e8 gmin=1e-9 srcsteps=200 gminsteps=0'):   # du plus précis au plus facile à résoudre
            r = self.ng.run(L + [f'.options {opt} itl1=2000 itl2=1000 abstol=1e-9 reltol=.002'], 'op')
            if r and all(abs(v[-1]) < 1e4 for v in r.values()):
                return r, io
        return None, io

    def essai(self, fils, **etat):
        """calcule un branchement ; rend la liste (limite, valeur, détail) et le résultat brut. Les fusibles réarmables et la coupure du NCP361 sont rejoués jusqu'à l'état stable."""
        ptc, ncp, vus = dict(etat.pop('ptc', {})), 'on', set()
        for _ in range(8):
            r, io = self.resoudre(fils, dict(etat, ptc=ptc, ncp=ncp))
            if r is None:
                return None, None
            I = lambda v: r[v + '#branch'][-1]; change = False
            for ref, p in self.c.parts.items():
                if p['lib'] == 'Device:Polyfuse' and abs(I('v' + ref.lower())) > (PTC_COUPE * (4 if ' 2 A' in p['value'] else 1)) and ref not in ptc:
                    ptc[ref] = 150.0; change = True
            for ref in self.c.ncp:
                vi = r[noeud(self.c.parts[ref]['pins']['1'])][-1] - r[noeud('GND')][-1]; vus.add(ncp)
                neuf = ('haut' if vi > 5.675 else 'bas' if vi < 3 else 'ocp' if ncp == 'ocp' or I('v' + ref.lower()) > .75 else 'on')
                if neuf == 'on' and ncp == 'bas' and 'on' in vus:
                    neuf = 'ocp' if vi > 4 else 'bas'              # la charge fait chuter l'entrée dès que la puce s'ouvre
                if neuf != ncp:
                    ncp = neuf; change = True
            if not change:
                break
        return self.mesures(r, io), dict(r=r, ptc=ptc, ncp=ncp)

    def mesures(self, r, io):
        c = self.c; V = lambda n: r.get(n, [0.0])[-1]; I = lambda v: r[v + '#branch'][-1]; G = V(noeud('GND')); m = []
        ci = [(n, I(v)) for n, v in io]; m += [('broche Arduino', abs(i) * 1e3, n) for n, i in ci]; m.append(('toutes les broches', max(sum(abs(i) for _, i in ci if i > 0), sum(abs(i) for _, i in ci if i < 0)) * 1e3, ''))
        v5 = V(noeud('+5V')) - G; m += [('5 V de la carte', v5, ''), ('5 V à l’envers', -v5, ''), ('VL', V(noeud('VL')) - G, '')]
        for nom, amp, n, genre in c.inj:
            i = abs(I(amp))
            if genre == 'l298':
                m.append(('entrée L298P', V(n) - G, nom)); m.append(('broche de module', i * 1e3 if V(n) < G else 0, nom))
            else:
                m.append(('broche de module', i * 1e3, nom))
        m += [('LED', I(v) * 1e3, ref) for ref, v, _, _ in c.led]
        m += [('résistance', (V(a) - V(b)) ** 2 / w / pn, ref) for ref, a, b, w, pn in c.res]
        m += [('diode de protection', abs(I(v) * (V(a) - V(b))), ref) for ref, v, a, b in c.tvs]
        q = c.parts['Q4']['pins']; m.append(('grille AO3401A', abs(V(noeud(q['1'])) - V(noeud(q['2']))), 'Q4'))
        for ref in c.ncp:
            m.append(('entrée NCP361', V(noeud(c.parts[ref]['pins']['1'])) - G, ref))
        m += [('5 V de l’Arduino', I('va5') * 1e3, ''), ('3V3 de l’Arduino', I('va3') * 1e3, ''), ('VIN de l’Arduino', -I('vardv') * 1e3, '')]
        return m

    def alarme(self, r):
        """courant dans la LED rouge de défaut, en mA (None si la carte n'en a pas)"""
        for ref, v, _, _ in self.c.led:
            if 'défaut' in self.c.parts.get(ref, {}).get('value', ''):
                return r['r'][v + '#branch'][-1] * 1e3
        return None


def depasse(mes):
    """les limites dépassées, la plus grave d'abord : (limite, valeur, facteur, détail)"""
    pire = {}
    for k, v, d in mes:
        f = v / LIMITES[k][0]
        if f > 1 and (k not in pire or f > pire[k][1]):
            pire[k] = (v, f, d)
    return sorted([(k, v, f, d) for k, (v, f, d) in pire.items()], key=lambda t: -t[2])


def contact_12v(ng, tvs=True, c=.6e-6, l=.8e-6):
    """on pose un fil à 12 V sur le 5V de la carte : pic de tension à l'entrée du NCP361 (condensateur compté à 0,6 µF, car il perd de la valeur sous tension)"""
    r = ng.run(['V1 s 0 PWL(0 0 1u 0 1.05u 12)', f'L1 s a {l}', 'R1 a b .15', 'M1 b g d MP', 'R2 g 0 10k', 'D1 g d DZ51', f'C1 d e {c}', 'R3 e 0 .01'] + (['D2 0 d DT150'] if tvs else []) + MODELES, 'tran 5n 40u')
    return max(r['d'])


def moteur_court_circuit(ng, protege=True, duree=8e-3):
    """fils d'un moteur en contact, adaptateur 12 V. Le L298P est vu comme un interrupteur de 1,2 Ω limité à 6 A, qui s'ouvre 2 µs après l'ordre ; rend (pic en A, courant moyen en A, puissance moyenne en W)"""
    L = ['Vm vm 0 12', 'Vcc v5 0 5', 'Rin v5 en 1k', 'Rpd en 0 10k', 'Cen en 0 30p', 'Bd cmd 0 V = .5+.5*tanh((V(en)-1.9)*20)', 'Rd cmd cmd2 1k', 'Cd cmd2 0 1.6n', 'Bsw vm x I = (V(cmd2)>.35 ? 1 : 0)*6*tanh(V(vm,x)/7.2)',
         'Dr 0 x DPW', 'L1 x y 1.5u', 'R1 y sa .1', 'Rs sa 0 ' + ('.5' if protege else '.001')]
    if protege:
        L += ['D1 sa pic DSK', 'R46 pic h 10', 'C12 h 0 1u', 'R47 h 0 2.2k', 'R43 h b7 10k', 'Q7 en b7 0 QN', 'R44 h b8 10k', 'Q8 n8 b8 0 QN', 'R8 v5 n8 1k', 'R45 h b9 10k', 'Q9 n9 b9 0 QN', 'R9 v5 n9 20k']
    r = ng.run(L + MODELES + ['.options method=gear reltol=.005'], f'tran 50n {duree} 0 200n uic')
    if not r:
        return None
    t, i, x = r['time'], r['l1#branch'], r['x']; q = w = 0
    for k in range(1, len(t)):
        dt = t[k] - t[k - 1]; q += i[k] * dt; w += max(0, 12 - x[k]) * max(0, i[k]) * dt
    return max(i), q / t[-1], w / t[-1], sum(1 for k in range(1, len(i)) if i[k - 1] < 1.5 <= i[k])


SIGNAUX = ['A_L', 'B_R', 'B_B', 'C_R', 'C_J', 'C_V', 'D_R', 'D_V', 'D_B', 'E_TR', 'E_EC', 'F_TX', 'F_RX', 'G_a', 'G_b', 'G_c', 'G_d', 'G_e', 'G_f', 'G_g', 'G_dp', 'H_SDA', 'H_SCL', 'I_X', 'I_Y', 'I_SW',
           'J_B1', 'J_B2', 'K_L', 'L_ENA', 'L_IN1', 'L_IN2', 'L_IN3', 'L_IN4', 'L_ENB', 'M_T', 'N_BZ', 'N_VB', 'O_S1', 'O_S2']
BON = {'ALIM_5V': '5V', 'GND': 'GND'}
PROJET = {'A_L': 'sortie HAUTE', 'B_R': 'sortie BASSE', 'E_TR': 'sortie BASSE', 'E_EC': 'entrée', 'F_TX': 'entrée', 'F_RX': 'sortie HAUTE', 'H_SDA': 'sortie BASSE', 'H_SCL': 'sortie BASSE', 'I_X': 'entrée',
          'L_ENA': 'sortie HAUTE', 'L_IN1': 'sortie BASSE', 'L_IN2': 'sortie HAUTE', 'L_IN3': 'sortie BASSE', 'L_IN4': 'sortie BASSE', 'L_ENB': 'sortie BASSE', 'M_T': 'sortie BASSE', 'N_BZ': 'sortie BASSE',
          'O_S1': 'sortie BASSE', 'G_a': 'sortie BASSE'}                                       # un projet bien câblé, broches hautes et basses mélangées


def broches_alim(definition):
    """les quatre broches de la barrette ALIM, sous leur nom de net ; une broche non reliée est ignorée"""
    p = next(q for q in definition.PARTS if q['ref'] == 'J_ALIM')['pins']; return [(lab, p.get(str(i + 1))) for i, lab in enumerate(['5V', '3V3', 'GND', 'GND2'])]


def cas_alimentations(definition):
    """les 4 fils d'alimentation, chacun vers n'importe quelle broche d'alimentation de l'Arduino ou en l'air : 5 × 5 × 5 × 5 branchements, avec un projet déjà câblé"""
    pins = broches_alim(definition); out = []
    for combi in itertools.product([None, 'GND', '5V', '3V3', 'VIN'], repeat=4):
        fils = {}
        for (lab, net), src in zip(pins, combi):
            if net and src:
                if net in fils and fils[net] != src:            # deux broches de la carte sur le même net, reliées à deux sources : court-circuit franc entre elles
                    fils[net + ' '] = src
                else:
                    fils[net] = src
        out.append((dict(zip([p[0] for p in pins], combi)), {**fils, **PROJET}, dict(vl='3V3' if combi[1] else '5V')))
    return out


ETATS = {'E_EC': [dict(echo=0), dict(echo=1)], 'F_TX': [dict(bt_tx=0), dict(bt_tx=1)], 'H_SDA': [dict(), dict(oled_ack=True)], 'I_X': [dict(joy=(0, .5)), dict(joy=(1, .5))], 'I_Y': [dict(joy=(.5, 0)), dict(joy=(.5, 1))],
         'I_SW': [dict(), dict(joy_sw=True)], 'J_B1': [dict(bouton=True)], 'J_B2': [dict(bouton=True)], 'M_T': [dict(), dict(dht=True)]}


def cas_signaux(definition):
    """chaque broche de signal reliée par erreur à chaque source de l'Arduino, dans le pire état du module, pour les deux positions du cavalier NIVEAU"""
    out = []
    for s in SIGNAUX:
        for src in SOURCES:
            for vl in ('5V', '3V3'):
                al = dict(BON, **({'ALIM_3V3': '3V3'} if vl == '3V3' and any(n == 'ALIM_3V3' for _, n in broches_alim(definition)) else {}))
                for et in ETATS.get(s, [{}]):
                    out.append(((s, src, vl, et), {**al, s: src}, dict(et, vl=vl)))
    return out


BANC = None


def _ouvrir(chemin):
    global BANC
    sys.path.insert(0, os.path.dirname(os.path.abspath(chemin))); BANC = Banc(charger(chemin))


def _un(cas):
    nom, fils, etat = cas; mes, r = BANC.essai(fils, **etat)
    return nom, mes, None if r is None else dict(ptc=r['ptc'], ncp=r['ncp'], alarme=BANC.alarme(r))


def tout_calculer(chemin, cas):
    """les calculs en parallèle : un simulateur par processus"""
    with multiprocessing.Pool(max(1, min(10, (os.cpu_count() or 4) - 1)), _ouvrir, (chemin,)) as p:
        return p.map(_un, cas, chunksize=8)


def resume(nom, res):
    ok = sum(1 for _, m, _ in res if m is not None and not depasse(m)); nc = sum(1 for _, m, _ in res if m is None); causes = {}
    for _, m, _ in res:
        for k, v, f, d in depasse(m) if m else []:
            c = causes.setdefault(k, [0, 0, '']); c[0] += 1
            if v > c[1]:
                c[1], c[2] = v, d
    print(f'{nom} : {len(res)} branchements, {ok} sans aucun dépassement, {len(res) - ok - nc} avec dépassement' + (f', {nc} sans solution' if nc else ''))
    for k, (n, v, d) in sorted(causes.items(), key=lambda t: -t[1][0]):
        print(f'    {n:4d} × {k:22s} jusqu’à {v:7.1f} {LIMITES[k][1]} (limite {LIMITES[k][0]})  {d}')
    return ok, len(res)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    chemin = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'kicad', 'outils', 'definition.py')); _ouvrir(chemin); d = BANC.c.d
    mes, r = BANC.essai({**BON, **PROJET}); print('projet bien câblé :', depasse(mes) or 'rien au-dessus des limites', '· 5 V de la carte', round(next(v for k, v, _ in mes if k == '5 V de la carte'), 2), 'V')
    resume('fils d’alimentation', tout_calculer(chemin, cas_alimentations(d))); resume('fils de signal', tout_calculer(chemin, cas_signaux(d)))

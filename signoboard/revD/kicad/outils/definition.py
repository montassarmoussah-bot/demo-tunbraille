"""SignoBoard rév. D · définition électrique et placement : la source unique du schéma, du circuit imprimé et du boîtier.
Carte hybride : dessus, seulement ce qu'on touche et ce qu'on regarde (traversant) ; dessous, tout le reste en CMS, monté par JLCPCB.
by TunBraille · Project STEM4ALL

Coordonnées en mm, vues de dessus, origine en haut à gauche de la carte.
P(référence, symbole, valeur, empreinte, {broche: net}, (x, y, rotation) du centre des pastilles, module, side='B' pour le dessous)."""

BORD, BARRE, BANDE = 4.5, 2.5, 7.0                 # cadre du boîtier : bord, barres entre les zones, bande du bas (titre)
W, H = 170.0, 122.5
RAYON = 4.0
HOLES = [(3.5, 3.5), (W - 3.5, 3.5), (3.5, H - 3.5), (W - 3.5, H - 3.5)]

R08, C08, C12 = 'Resistor_SMD:R_0805_2012Metric', 'Capacitor_SMD:C_0805_2012Metric', 'Capacitor_SMD:C_1206_3216Metric'
LED5, LED3 = 'LED_THT:LED_D5.0mm', 'LED_THT:LED_D3.0mm'
SOCK = 'Connector_PinSocket_2.54mm:PinSocket_1x{:02d}_P2.54mm_Vertical'
HEAD = 'Connector_PinHeader_2.54mm:PinHeader_1x{:02d}_P2.54mm_Vertical'
SMA, SOD, SOT = 'Diode_SMD:D_SMA', 'Diode_SMD:D_SOD-123', 'Package_TO_SOT_SMD:SOT-23'
F18 = 'Fuse:Fuse_1812_4532Metric'
R12, R25W = 'Resistor_SMD:R_1206_3216Metric', 'Resistor_SMD:R_2512_6332Metric'

# ------------------------------------------------------------------ zones : lettre, x, y, l, h, titre (= fenêtres du cadre)
ZONES = []
y = BORD
for h, cells in [(28.0, [('A', 18.0, 'LED'), ('B', 24.0, 'Gyrophare'), ('C', 18.0, 'Feu'), ('D', 18.0, 'RGB'), ('E', 44.0, 'Distance'), ('F', 26.5, 'Bluetooth')]),
                 (50.0, [('G', 26.0, '7 segments'), ('H', 30.0, 'Écran'), ('', 62.0, 'Barrette'), ('I', 35.5, 'Joystick')]),
                 (28.0, [('J', 34.0, 'Boutons'), ('K', 16.0, 'Lumière'), ('M', 18.0, 'DHT11'), ('N', 30.0, 'Son'), ('L', 22.0, 'Moteurs'), ('O', 28.5, 'Servos')])]:
    x = BORD
    for code, w, t in cells:
        ZONES.append((code, x, y, w, h, t)); x += w + BARRE
    y += h + BARRE

# ------------------------------------------------------------------ barrette de contrôle (44 broches), quatre rangées
MODS = {
    'A': ['L'], 'B': ['R', 'B'], 'C': ['R', 'J', 'V'], 'D': ['R', 'V', 'B'], 'E': ['TR', 'EC'], 'F': ['TX', 'RX'],
    'G': ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'], 'H': ['SDA', 'SCL'], 'I': ['X', 'Y', 'SW'], 'J': ['B1', 'B2'], 'K': ['L'],
    'L': ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'], 'M': ['T'], 'N': ['BZ', 'VB'], 'O': ['S1', 'S2'], 'ALIM': ['5V', '3V3', 'GND', 'GND2'],
}
ROWS = [['A', 'B', 'C', 'D'], ['N', 'O', 'L', 'H'], ['J', 'K', 'I', 'E', 'M'], ['F', 'G', 'ALIM']]      # lumières · sorties · entrées · liaisons et alimentation
ROW_PIN_Y = [44.4, 56.8, 69.2, 81.6]               # y des broches ; fenêtre de chaque rangée : de y − 1,9 à y + 3,3
SLOT = (-1.9, 3.3)
NAMES = {'A': 'LED', 'B': 'GYRO', 'C': 'FEU', 'D': 'RGB', 'E': 'US', 'F': 'BT', 'G': '7SEG', 'H': 'OLED', 'I': 'JOY', 'J': 'BTN', 'K': 'LDR', 'L': 'L298', 'M': 'DHT', 'N': 'SON', 'O': 'SERVO', 'ALIM': 'ALIM'}
HDR = {}
for r, row in enumerate(ROWS):
    cur = 66.0
    for code in row:                                # à gauche, là où aucun connecteur ne le cache : pictogramme au-dessus de la lettre ; braille au-dessus des broches
        pins = MODS[code]; x1 = cur + 7.0; xs = [round(x1 + i * 2.54, 3) for i in range(len(pins))]
        HDR[code] = {'xs': xs, 'y': ROW_PIN_Y[r], 'lx': x1 - 2.9, 'pins': pins, 'row': r, 'br': x1 - 0.1, 'ic': x1 - 4.0}
        cur = max(x1 + 3.4, xs[-1] + 1.5) + 0.6


def hnet(code, pin):
    if code == 'ALIM':
        return {'5V': 'ALIM_5V', '3V3': None, 'GND': 'GND', 'GND2': 'GND2'}[pin]      # la broche 3V3 ne va nulle part : la carte fabrique son 3,3 V, un fil mal placé n'y fait rien
    return f'{code}_{pin}'


PARTS = []


def P(ref, lib, value, fp, pins, at, mod, **kw):
    PARTS.append(dict(ref=ref, lib=lib, value=value, fp=fp, pins=pins, at=at, mod=mod, **kw))


def R(ref, value, a, b, at, mod, fp=R08):
    P(ref, 'Device:R', value, fp, {'1': a, '2': b}, at, mod, side='B')


def serie(ref, value, code, pin, net, mod, fp=R08):
    """résistance en série, juste sous la broche de la barrette : elle limite le courant de tout mauvais branchement"""
    h = HDR[code]; R(ref, value, hnet(code, pin), net, (h['xs'][h['pins'].index(pin)], h['y'] + (3.5 if fp == R08 else 4.0), 90), mod, fp)


for code, h in HDR.items():
    n = len(h['pins']); cx = (h['xs'][0] + h['xs'][-1]) / 2
    P('J' + code if code != 'ALIM' else 'J_ALIM', f'Connector_Generic:Conn_01x{n:02d}', f'Barrette {code}', SOCK.format(n),
      {str(i + 1): hnet(code, p) for i, p in enumerate(h['pins']) if hnet(code, p)}, (cx, h['y'], 90), 'barrette', nc=[str(i + 1) for i, p in enumerate(h['pins']) if not hnet(code, p)])

# ------------------------------------------------------------------ alimentation : 5 V de la barrette ou des deux broches + et −, protégé
P('J12', 'Connector_Generic:Conn_01x01', 'Alimentation + (5V)', SOCK.format(1), {'1': 'ALIM_5V'}, (124.4, 81.5, 90), 'alim')        # deux broches simples, écartées de 5 mm
P('J13', 'Connector_Generic:Conn_01x01', 'Alimentation − (GND)', SOCK.format(1), {'1': 'GND'}, (124.4, 76.5, 90), 'alim')
P('Q4', 'Transistor_FET:AO3401A', 'AO3401A', SOT, {'3': 'ALIM_5V', '2': '5V_D', '1': 'N_GQ4'}, (116, 76.6, 0), 'alim', side='B')   # 5V et GND inversés : il reste ouvert
R('R36', '10 kΩ', 'N_GQ4', 'GND', (111.2, 78.5, 0), 'alim')
P('D24', 'Device:D_Zener', 'BZT52C5V1', SOD, {'1': '5V_D', '2': 'N_GQ4'}, (111.2, 76.0, 0), 'alim', side='B')                       # protège la grille de Q4 quand on met 12 V
P('D23', 'Diode:SMAJ15A', 'SMAJ15A', SMA, {'1': '5V_D', '2': 'GND'}, (104.8, 77.2, 0), 'alim', side='B')                           # pic au moment du contact
P('C9', 'Device:C', '1 µF 50 V', C08, {'1': '5V_D', '2': 'GND'}, (98.6, 76.3, 0), 'alim', side='B')
P('U4', 'Power_Protection:NCP361SN', 'NCP361SNT1G', 'Package_SO:TSOP-5_1.65x3.05mm_P0.95mm', {'1': '5V_D', '2': 'GND', '3': 'GND', '4': 'N_FLAG', '5': '+5V'}, (93.4, 77.2, 0), 'alim', side='B')   # coupe au-dessus de 5,9 V ou de 0,75 A
P('C1', 'Device:C', '22 µF 10 V', C12, {'1': '+5V', '2': 'GND'}, (88.2, 77.2, 0), 'alim', side='B')
P('D2', 'Diode:SMAJ5.0CA', 'SMAJ5.0CA', SMA, {'1': '+5V', '2': 'GND'}, (80.8, 77.2, 0), 'alim', side='B')
P('F1', 'Device:Polyfuse', 'PTC 1812 0,5 A', F18, {'1': 'GND2', '2': 'GND'}, (113.5, 86.3, 0), 'alim', side='B')                  # VIN et GND reliés par la carte
R('R1', '1 kΩ', '+5V', 'N_ON', (118.2, 48.0, 0), 'alim')
P('D3', 'Device:LED', 'LED 3 mm verte ON', LED3, {'2': 'N_ON', '1': 'GND'}, (120, 43.2, 90), 'alim')
P('U5', 'Regulator_Linear:AP2112K-3.3', 'AP2112K-3.3', 'Package_TO_SOT_SMD:SOT-23-5', {'1': '+5V', '2': 'GND', '3': '+5V', '5': '+3V3'}, (163.5, 52.0, 0), 'alim', side='B', nc=['4'])
P('C10', 'Device:C', '1 µF 50 V', C08, {'1': '+5V', '2': 'GND'}, (163.5, 48.8, 0), 'alim', side='B')
P('C11', 'Device:C', '1 µF 50 V', C08, {'1': '+3V3', '2': 'GND'}, (163.5, 55.2, 0), 'alim', side='B')
P('JP1', 'Jumper:Jumper_3_Open', 'NIVEAU 5 V / 3,3 V', HEAD.format(3), {'1': '+5V', '2': 'VL', '3': '+3V3'}, (132.6, 63.5, 0), 'alim')

# ------------------------------------------------------------------ alarme : LED rouge et bip quand un fil est mal mis (inversion, tension trop haute, court-circuit)
P('Q5', 'Transistor_BJT:BC807', 'BC807', SOT, {'1': 'N_QB5', '2': '5V_D', '3': 'N_ALC'}, (106.8, 52.4, 0), 'alarme', side='B')
R('R37', '10 kΩ', 'N_FLAG', 'N_QB5', (101.8, 50.2, 0), 'alarme')
R('R38', '10 kΩ', '5V_D', 'N_QB5', (106.8, 49.0, 0), 'alarme')
P('D25', 'Diode:BAT54C', 'BAT54C', SOT, {'1': 'GND', '2': 'N_ALC', '3': 'N_ERRP'}, (123.8, 49.2, 0), 'alarme', side='B')
P('D26', 'Diode:BAT54A', 'BAT54A', SOT, {'1': 'GND', '2': 'ALIM_5V', '3': 'N_ERRN'}, (126.2, 54.2, 0), 'alarme', side='B')
R('R39', '1 kΩ', 'N_ERRP', 'N_LEDR', (118.2, 50.6, 0), 'alarme')
P('D27', 'Device:LED', 'LED 3 mm rouge défaut', LED3, {'2': 'N_LEDR', '1': 'N_ERRN'}, (124.9, 43.2, 90), 'alarme')
P('Q6', 'Transistor_BJT:BC817', 'BC817', SOT, {'1': 'N_QB6', '2': 'N_BZA', '3': 'N_ERRP'}, (112.4, 51.8, 0), 'alarme', side='B')
R('R40', '1 kΩ', 'N_ERRP', 'N_QB6', (112.4, 48.6, 0), 'alarme')
P('D28', 'Device:D_Zener', 'BZT52C5V1', SOD, {'1': 'N_QB6', '2': 'N_ERRN'}, (112.4, 54.8, 0), 'alarme', side='B')
P('BZ2', 'Device:Buzzer', 'Buzzer ACTIF 9 mm 3–5 V', 'Buzzer_Beeper:MagneticBuzzer_PUI_AT-0927-TT-6-R', {'1': 'N_BZA', '2': 'N_ERRN'}, (21, 110.6, 0), 'alarme')


# ------------------------------------------------------------------ A · B · C · D : LED 5 mm, 330 Ω dessous (même reliée à VIN, la LED tient)
def led(rr, rd, net, col, rpos, dpos, mod):
    R(rr, '330 Ω', net, 'N_' + net, rpos, mod, R12)
    P(rd, 'Device:LED', f'LED 5 mm {col}', LED5, {'2': 'N_' + net, '1': 'GND'}, dpos, mod)


led('R2', 'D4', 'A_L', 'rouge', (13.5, 25.5, 0), (13.5, 18.6, 0), 'A')
led('R3', 'D5', 'B_R', 'rouge', (32, 24, 0), (33.5, 15.4, 0), 'B')
led('R4', 'D6', 'B_B', 'bleue', (42, 24, 0), (40.5, 15.4, 0), 'B')
led('R5', 'D7', 'C_R', 'rouge', (65.5, 17, 0), (56.6, 11, 0), 'C')
led('R6', 'D8', 'C_J', 'jaune', (65.5, 21, 0), (56.6, 18.5, 0), 'C')
led('R7', 'D9', 'C_V', 'verte', (65.5, 25, 0), (56.6, 26, 0), 'C')
for i, (c, n) in enumerate([('R', 'N_D_R'), ('V', 'N_D_V'), ('B', 'N_D_B')]):
    R(f'R{8 + i}', '330 Ω', 'D_' + c, n, (87, 16 + 4 * i, 0), 'D', R12)
P('D10', 'Device:LED_RKGB', 'LED RGB cathode commune', 'LED_THT:LED_D5.0mm-4_RGB_Staggered_Pins', {'1': 'N_D_R', '2': 'GND', '3': 'N_D_V', '4': 'N_D_B'}, (81, 20.2, 0), 'D')

# ------------------------------------------------------------------ E · HC-SR04 ; ECHO ramené à 3,4 V     F · HC-05 ; RX ramené à 3,4 V
P('J1', 'Connector_Generic:Conn_01x04', 'HC-SR04 (VCC TRIG ECHO GND)', SOCK.format(4), {'1': '+5V', '2': 'N_TRIG', '3': 'N_ECHO', '4': 'GND'}, (112, 27, 90), 'E')
serie('R48', '1 kΩ', 'E', 'TR', 'N_TRIG', 'E')
R('R11', '1 kΩ', 'N_ECHO', 'E_EC', (113.5, 22, 0), 'E')
R('R12', '2,2 kΩ', 'E_EC', 'GND', (119.5, 22, 0), 'E')
P('J2', 'Connector_Generic:Conn_01x06', 'HC-05 (EN VCC GND TXD RXD STATE)', SOCK.format(6), {'2': '+5V', '3': 'GND', '4': 'N_BTTX', '5': 'N_BTRX'}, (151, 27, 90), 'F', nc=['1', '6'])
serie('R49', '1 kΩ', 'F', 'TX', 'N_BTTX', 'F')
R('R13', '1 kΩ', 'F_RX', 'N_BTRX', (153.5, 22, 0), 'F')
R('R14', '2,2 kΩ', 'N_BTRX', 'GND', (159.5, 22, 0), 'F')

# ------------------------------------------------------------------ G · 7 segments, les 8 résistances entre ses deux rangées de broches, dessous
SEGPIN = {'a': '7', 'b': '6', 'c': '4', 'd': '2', 'e': '1', 'f': '9', 'g': '10', 'dp': '5'}
seg = {'3': 'GND', '8': 'GND'}
for i, s in enumerate(['f', 'g', 'a', 'b', 'e', 'd', 'c', 'dp']):
    R(f'R{15 + i}', '330 Ω', 'G_' + s, 'N_SEG_' + s, (12.5 + 5.5 * (i % 2), 55.5 + 3.0 * (i // 2), 0), 'G', R12); seg[SEGPIN[s]] = 'N_SEG_' + s
P('U1', 'Display_Character:LTS-6980HR', 'LTS-6980HR (cathode commune)', 'Display_7Segment:7SegmentLED_LTS6760_LTS6780', seg, (15.5, 60, 90), 'G')

# ------------------------------------------------------------------ H · OLED     I · joystick (appui inversé : HIGH quand on appuie)
P('J3', 'Connector_Generic:Conn_01x04', 'OLED 0,96" (GND VCC SCL SDA)', SOCK.format(4), {'1': 'GND', '2': 'VL', '3': 'N_SCL', '4': 'N_SDA'}, (46.5, 48, 90), 'H')
serie('R50', '560 Ω', 'H', 'SDA', 'N_SDA', 'H', R12); serie('R51', '560 Ω', 'H', 'SCL', 'N_SCL', 'H', R12)
JX, JY = 142.5, 47.2                                # axe de la manette ; place() vise le centre des broches numérotées, décalé de (1,016 ; −3,048) une fois tourné
P('JS1', 'Connector_Generic:Conn_01x10', 'Joystick PS2 10 kΩ à souder', 'SignoBoard:Joystick_PS2_THT', {'1': 'VL', '2': 'N_VRX', '3': 'GND', '4': 'VL', '5': 'N_VRY', '6': 'GND', '7': 'N_SW', '8': 'GND'}, (JX + 1.016, JY - 3.048, 270), 'I', nc=['9', '10'])
serie('R52', '1 kΩ', 'I', 'X', 'N_VRX', 'I'); serie('R53', '1 kΩ', 'I', 'Y', 'N_VRY', 'I'); serie('R54', '1 kΩ', 'I', 'SW', 'N_JSW', 'I')
P('Q1', 'Transistor_FET:AO3401A', 'AO3401A', SOT, {'1': 'N_SW', '2': 'VL', '3': 'N_JSW'}, (138.6, 48.2, 0), 'I', side='B')
R('R23', '10 kΩ', 'VL', 'N_SW', (143.2, 47.0, 0), 'I')
R('R24', '10 kΩ', 'N_JSW', 'GND', (143.2, 49.4, 0), 'I')

# ------------------------------------------------------------------ J · boutons     K · lumière     M · DHT11
P('SW1', 'Switch:SW_Push', 'Bouton rond B1 12 mm', 'Button_Switch_THT:SW_PUSH-12mm', {'1': 'N_VLJ', '2': 'J_B1'}, (12.8, 98.0, 0), 'J')
P('SW2', 'Switch:SW_Push', 'Bouton carré B2 12 mm', 'Button_Switch_THT:SW_PUSH-12mm', {'1': 'N_VLJ', '2': 'J_B2'}, (29.2, 98.0, 0), 'J')
R('R55', '1 kΩ', 'VL', 'N_VLJ', (14.5, 106.6, 0), 'J')
R('R25', '10 kΩ', 'J_B1', 'GND', (9, 108.5, 0), 'J')
R('R26', '10 kΩ', 'J_B2', 'GND', (33, 108.5, 0), 'J')
P('R27', 'Device:R_Photo', 'GL5528', 'OptoDevice:R_LDR_5.1x4.3mm_P3.4mm_Vertical', {'1': 'VL', '2': 'K_L'}, (49, 103.5, 0), 'K')
R('R28', '10 kΩ', 'K_L', 'GND', (49, 109, 0), 'K')
P('J6', 'Connector_Generic:Conn_01x03', 'DHT11 (VCC DATA GND)', SOCK.format(3), {'1': 'VL', '2': 'N_DHT', '3': 'GND'}, (68.5, 105, 90), 'M')
serie('R56', '560 Ω', 'M', 'T', 'N_DHT', 'M', R12)
R('R29', '10 kΩ', 'VL', 'N_DHT', (68.5, 110, 0), 'M')

# ------------------------------------------------------------------ N · buzzer et vibreur derrière un transistor ; sélecteur VOL
P('BZ1', 'Device:Buzzer', 'Buzzer passif 12 mm', 'Buzzer_Beeper:Buzzer_12x9.5RM7.6', {'1': 'N_BZP', '2': 'N_BZC'}, (87.5, 97.5, 0), 'N')
P('M1', 'Motor:Motor_DC', 'Vibreur pièce 10 mm', HEAD.format(2), {'1': '+5V', '2': 'N_VBC'}, (98.5, 100, 0), 'N')
P('SW3', 'Switch:SW_SP3T', 'VOL fort / doux / muet', 'Button_Switch_THT:SW_Slide_SP3T_Straight_CK_OS103012MU1QP1', {'3': '+5V', '1': 'N_BZP', '2': 'N_VOLD'}, (96.6, 110.5, 0), 'N', nc=['4'])
P('Q2', 'Transistor_BJT:BC817', 'BC817', SOT, {'1': 'N_QB1', '2': 'GND', '3': 'N_BZC'}, (83, 103.5, 0), 'N', side='B')
R('R31', '1 kΩ', 'N_BZ', 'N_QB1', (83, 107, 0), 'N')
P('D11', 'Diode:1N4148W', '1N4148W', SOD, {'1': 'N_BZP', '2': 'N_BZC'}, (90, 103.5, 0), 'N', side='B')
R('R30', '100 Ω', 'N_VOLD', 'N_BZP', (90.5, 106.5, 0), 'N')
P('Q3', 'Transistor_BJT:BC817', 'BC817', SOT, {'1': 'N_QB2', '2': 'GND', '3': 'N_VBC'}, (104.5, 96, 0), 'N', side='B')
R('R32', '1 kΩ', 'N_VB', 'N_QB2', (105, 92, 0), 'N')
P('D12', 'Diode:1N4148W', '1N4148W', SOD, {'1': '+5V', '2': 'N_VBC'}, (104.5, 101, 0), 'N', side='B')

# ------------------------------------------------------------------ L · L298P (CMS, semelle soudée au plan de masse) sous la zone du joystick ; 8 diodes SS34
P('U2', 'Driver_Motor:L298P', 'L298P', 'Package_SO:HSOP-20-1EP_11.0x15.9mm_P1.27mm_SlugDown',
  {'1': 'GND', '2': 'N_SA', '4': 'M1A', '5': 'M1B', '6': 'VM', '7': 'N_IN1', '8': 'N_ENA', '9': 'N_IN2', '10': 'GND', '11': 'GND', '12': '+5V', '13': 'N_IN3', '14': 'N_ENB', '15': 'N_IN4',
   '16': 'M2A', '17': 'M2B', '19': 'N_SB', '20': 'GND', '21': 'GND'}, (151, 66, 0), 'L', side='B', nc=['3', '18'])
# chaque sortie a ses deux diodes côté puce : M1 à gauche, M2 à droite ; VM et masse vers l'extérieur
for i, (out, dx, yy) in enumerate([('M1B', 138.6, 66.0), ('M1A', 138.6, 73.4), ('M2A', 163.4, 66.0), ('M2B', 163.4, 73.4)]):
    g = dx < 151
    P(f'D{13 + 2 * i}', 'Diode:SS34', 'SS34', SMA, {'2': out, '1': 'VM'}, (dx, yy, 0 if g else 180), 'L', side='B')
    P(f'D{14 + 2 * i}', 'Diode:SS34', 'SS34', SMA, {'2': 'GND', '1': out}, (dx, yy + 3.7, 180 if g else 0), 'L', side='B')
R('R33', '10 kΩ', 'N_ENA', 'GND', (146.2, 51.6, 0), 'L')
R('R34', '10 kΩ', 'N_ENB', 'GND', (158.4, 53.6, 0), 'L')
for i, (a, n) in enumerate([('ENA', 'N_ENA'), ('IN1', 'N_IN1'), ('IN2', 'N_IN2'), ('IN3', 'N_IN3'), ('IN4', 'N_IN4'), ('ENB', 'N_ENB')]):
    serie(f'R{57 + i}', '1 kΩ', 'L', a, n, 'L')
for i, (a, c) in enumerate([('N_ENA', 'N_IN1'), ('N_IN2', 'N_IN3'), ('N_IN4', 'N_ENB')]):                    # entrées bloquées à 5,3 V : le L298P n'en supporte que 7
    P(f'D{31 + i}', 'Diode:BAT54C', 'BAT54C', SOT, {'1': a, '2': c, '3': '+5V'}, (97.5 + 5.1 * i, 64.6, 0), 'L', side='B')
# court-circuit d'un moteur : au-dessus d'environ 1,7 A, ENA et ENB passent à 0 pendant quelques millisecondes, et l'alarme s'allume
R('R41', '0,5 Ω 1 W', 'N_SA', 'GND', (140.2, 82.6, 0), 'L', R25W)
R('R42', '0,5 Ω 1 W', 'N_SB', 'GND', (162.4, 82.6, 180), 'L', R25W)
P('D29', 'Diode:BAT54C', 'BAT54C', SOT, {'1': 'N_SA', '2': 'N_SB', '3': 'N_PIC'}, (146.3, 82.2, 90), 'L', side='B')
R('R46', '10 Ω', 'N_PIC', 'N_HOLD', (145.4, 86.3, 0), 'L')
P('C12', 'Device:C', '1 µF 50 V', C08, {'1': 'N_HOLD', '2': 'GND'}, (141.4, 86.6, 180), 'L', side='B')
R('R47', '2,2 kΩ', 'N_HOLD', 'GND', (137.4, 86.6, 180), 'L')
R('R43', '10 kΩ', 'N_HOLD', 'N_QB7', (146.0, 42.2, 0), 'L'); P('Q7', 'Transistor_BJT:BC817', 'BC817', SOT, {'1': 'N_QB7', '2': 'GND', '3': 'N_ENA'}, (149.6, 47.2, 0), 'L', side='B')
R('R44', '10 kΩ', 'N_HOLD', 'N_QB8', (160.6, 46.2, 0), 'L'); P('Q8', 'Transistor_BJT:BC817', 'BC817', SOT, {'1': 'N_QB8', '2': 'GND', '3': 'N_ENB'}, (156, 47.2, 0), 'L', side='B')
R('R45', '10 kΩ', 'N_HOLD', 'N_QB9', (96.8, 50.2, 0), 'L'); P('Q9', 'Transistor_BJT:BC817', 'BC817', SOT, {'1': 'N_QB9', '2': 'GND', '3': 'N_FLAG'}, (99.6, 53.4, 0), 'L', side='B')
P('C2', 'Device:C', '100 nF', C08, {'1': 'VM', '2': 'GND'}, (147, 77.2, 0), 'L', side='B')
P('C3', 'Device:C', '100 nF', C08, {'1': '+5V', '2': 'GND'}, (163, 61.0, 0), 'L', side='B')
P('C4', 'Device:C_Polarized', '47 µF 35 V', 'Capacitor_SMD:CP_Elec_6.3x5.8', {'1': 'VM', '2': 'GND'}, (153, 82.2, 0), 'L', side='B')
BORNIER = 'TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-2-5.08_1x02_P5.08mm_Horizontal'     # bornier à vis 2 points, pas de 5,08 mm (KF301-2P)
P('J7', 'Connector:Screw_Terminal_01x02', 'Moteur M1 (bornier à vis)', BORNIER, {'1': 'M1A', '2': 'M1B'}, (117.9, 109, 0), 'L')
P('J8', 'Connector:Screw_Terminal_01x02', 'Moteur M2 (bornier à vis)', BORNIER, {'1': 'M2A', '2': 'M2B'}, (129.1, 109, 0), 'L')
R('R35', '2,2 kΩ', 'VM', 'N_VM', (118, 101, 0), 'L', R12)
P('D21', 'Device:LED', 'LED 3 mm verte VM', LED3, {'2': 'N_VM', '1': 'GND'}, (117.5, 96, 0), 'L')

# ------------------------------------------------------------------ O · servos ; prise 7–12 V (bord droit) ; régulateur 5 V 2 A AP63205
P('J9', 'Connector_Generic:Conn_01x03', 'Servo 1 (S + −)', HEAD.format(3), {'1': 'N_S1', '2': '+5V_SERVO', '3': 'GND'}, (144, 97.5, 90), 'O')
P('J10', 'Connector_Generic:Conn_01x03', 'Servo 2 (S + −)', HEAD.format(3), {'1': 'N_S2', '2': '+5V_SERVO', '3': 'GND'}, (144, 107, 90), 'O')
serie('R63', '560 Ω', 'O', 'S1', 'N_S1', 'O', R12); serie('R64', '560 Ω', 'O', 'S2', 'N_S2', 'O', R12)
P('JP2', 'Jumper:Jumper_3_Open', 'Servos : barrette / prise', HEAD.format(3), {'1': '+5V', '2': '+5V_SERVO', '3': '+5V_BUCK'}, (151.5, 103.5, 0), 'O')
P('J11', 'Connector:Barrel_Jack_Switch', 'Prise DC 5,5 × 2,1 mm 7–12 V', 'Connector_BarrelJack:BarrelJack_Horizontal', {'1': 'VM_IN', '2': 'GND', '3': 'GND'}, (159, 107.5, 180), 'O')
P('F2', 'Device:Polyfuse', 'PTC 1812 2 A', F18, {'1': 'VM_IN', '2': 'VM_F'}, (163.5, 98, 0), 'O', side='B')
P('D22', 'Diode:SS34', 'SS34', SMA, {'2': 'VM_F', '1': 'VM'}, (163.5, 92.5, 0), 'O', side='B')
P('D30', 'Diode:SMAJ24A', 'SMAJ24A', SMA, {'1': 'VM', '2': 'GND'}, (164.0, 88.6, 0), 'O', side='B')
P('U3', 'Regulator_Switching:AP63205WU', 'AP63205WU-7', 'Package_TO_SOT_SMD:TSOT-23-6', {'1': '+5V_BUCK', '2': 'VM', '3': 'VM', '4': 'GND', '5': 'N_SWB', '6': 'N_BST'}, (155.5, 91, 180), 'O', side='B')
P('C8', 'Device:C', '100 nF', C08, {'1': 'N_BST', '2': 'N_SWB'}, (153.4, 87.4, 180), 'O', side='B')
P('L1', 'Device:L', '6,8 µH 3 A', 'Inductor_SMD:L_Bourns_SRN6045TA', {'1': 'N_SWB', '2': '+5V_BUCK'}, (148, 91, 180), 'O', side='B')
P('C5', 'Device:C', '10 µF 50 V', C12, {'1': 'VM', '2': 'GND'}, (158, 87.3, 0), 'O', side='B')
P('C6', 'Device:C', '22 µF 10 V', C12, {'1': '+5V_BUCK', '2': 'GND'}, (140.5, 90, 0), 'O', side='B')
P('C7', 'Device:C', '22 µF 10 V', C12, {'1': '+5V_BUCK', '2': 'GND'}, (140.5, 93, 0), 'O', side='B')

for i, (x, y) in enumerate(HOLES):
    P(f'H{i + 1}', 'Mechanical:MountingHole', 'M3', 'MountingHole:MountingHole_3.2mm_M3', {}, (x, y, 0), 'meca')

# ------------------------------------------------------------------ largeur des pistes (mm)
POWER = {'VM': 1.2, 'VM_IN': 1.2, 'VM_F': 1.2, 'M1A': 1.0, 'M1B': 1.0, 'M2A': 1.0, 'M2B': 1.0, 'N_SWB': 0.8, '+5V_BUCK': 1.0, '+5V_SERVO': 1.0,
         '+5V': 0.6, 'ALIM_5V': 0.6, '5V_D': 0.6, 'GND': 0.5, 'GND2': 0.6, 'N_SA': 1.0, 'N_SB': 1.0, 'VL': 0.4, '+3V3': 0.4}
SIGNAL = 0.25

# textes de sérigraphie, dessus : (texte, x, y, hauteur, alignement)
LABELS = [('+', 121.8, 81.5, 1.9, 'c'), ('−', 121.8, 76.5, 1.9, 'c'), ('5V', 124.4, 84.0, 0.9, 'c'), ('GND', 124.4, 74.2, 0.9, 'c'),
          ('+', 108.19, 24.2, 1.8, 'c'), ('−', 115.81, 24.2, 1.8, 'c'), ('+', 147.19, 24.1, 1.6, 'c'), ('−', 149.73, 24.1, 1.6, 'c'), ('−', 42.69, 45.4, 1.8, 'c'), ('+', 45.23, 45.4, 1.8, 'c'), ('+', 65.96, 102.6, 1.5, 'c'), ('−', 71.04, 102.6, 1.5, 'c'),
          ('NIVEAU', 133.3, 58.9, 0.9, 'c'), ('5V', 134.4, 60.96, 0.9, 'l'), ('VL', 134.4, 63.5, 0.9, 'l'), ('3V3', 134.4, 66.04, 0.9, 'l'),
          ('VCC TRIG ECHO GND', 112, 30.6, 0.9, 'c'), ('EN VCC GND TX RX ST', 151, 30.6, 0.9, 'c'), ('GND VCC SCL SDA', 46.5, 51.6, 0.9, 'c'),
          ('B1', 11.6, 111, 1.7, 'c'), ('B2', 30.6, 111, 1.7, 'c'), ('°C    %', 68.5, 112.6, 1.8, 'c'), ('VCC T GND', 68.5, 108.6, 0.9, 'c'),
          ('VOL  F  D  M', 95, 105.6, 1.0, 'c'), ('M1', 117.9, 102.9, 1.3, 'c'), ('M2', 129.1, 102.9, 1.3, 'c'), ('VM', 121.5, 96, 1.2, 'l'),
          ('1   S  +  −', 144, 94.2, 1.0, 'c'), ('2   S  +  −', 144, 103.7, 1.0, 'c'), ('SERVO 5V', 151.5, 98.4, 0.9, 'c'), ('7–12 V', 161.5, 100.7, 1.2, 'c')]
TITRES = {'A': (8.6, 7.6), 'C': (62.0, 13.2), 'I': (131.6, 83.0)}        # titres de zone déplacés (sinon : en haut à gauche de la fenêtre)

# dessins imprimés sur la carte (pictos.py) : nom, x, y, taille en mm ; sans taille, le dessin entoure un vrai composant, à l'échelle 1
DESSINS = [('scene_ampoule', 13.5, 18.6, None), ('scene_ambulance', 37.0, 15.4, None), ('scene_feu', 56.6, 18.5, None), ('pieton', 65.6, 22.5, 12), ('scene_couleurs', 81, 20.2, None),
           ('scene_distance', 112, 25.5, None), ('main', 112, 9.6, 9), ('chauve_souris', 99.2, 18.4, 11), ('scene_mesure', 126.5, 20.5, None),
           ('telephone', 145.4, 16.6, 11), ('robot', 159.6, 18, 10.5), ('chiffres', 14, 43.8, 17), ('scene_segments', 16, 77.3, None), ('ecran', 48, 67.5, 22),
           ('croix_fleches', 143.5, 71.5, 9.6), ('joystick', 155.5, 71.5, 10), ('bouton', 21, 90.0, 4.6), ('scene_soleil', 49, 103.5, None), ('lune', 53.2, 112.4, 4.6),
           ('thermometre', 65.5, 96.4, 9), ('goutte', 73, 97, 7.4), ('note', 97.6, 91.8, 5.8), ('vibreur', 105, 100, 8.4), ('haut_parleur', 83.3, 110.6, 4.4),
           ('roue', 128.6, 97.9, 7.4), ('bras', 153.4, 92.4, 6.6), ('pile', 161.5, 97, 5.6), ('coche', 120, 38.1, 4.0), ('stop', 124.9, 38.1, 4.0), ('rond', 7.8, 111, 3.2), ('carre', 34.6, 111, 3.2)]
DESSINS += [(c, h['ic'], h['y'] - 4.85, 4.9) for c, h in HDR.items()]                 # le même pictogramme au-dessus de son groupe de broches


def nets():
    s = set()
    for p in PARTS:
        s.update(p['pins'].values())
    return sorted(s)

"""SignoBoard rév. C · définition électrique et placement : la source unique du schéma et du circuit imprimé.
by TunBraille · Project STEM4ALL

Coordonnées en mm, origine en haut à gauche de la carte (220 × 156 mm), comme le dessin de signoboard/index.html (unités 0,1 mm ÷ 10).
Chaque composant : référence, symbole, valeur, empreinte, {broche du symbole: net}, (x, y, rotation) du centre des pastilles, module."""

W, H = 220.0, 156.0
R7 = 'Resistor_THT:R_Axial_DIN0207_L6.3mm_D2.5mm_P7.62mm_Horizontal'
LED5 = 'LED_THT:LED_D5.0mm'
SOCK = 'Connector_PinSocket_2.54mm:PinSocket_1x{:02d}_P2.54mm_Vertical'
HEAD = 'Connector_PinHeader_2.54mm:PinHeader_1x{:02d}_P2.54mm_Vertical'
DO41 = 'Diode_THT:D_DO-41_SOD81_P10.16mm_Horizontal'
DO35 = 'Diode_THT:D_DO-35_SOD27_P7.62mm_Horizontal'
DO201 = 'Diode_THT:D_DO-201AD_P15.24mm_Horizontal'
TO92 = 'Package_TO_SOT_THT:TO-92_Inline'
CDISC = 'Capacitor_THT:C_Disc_D5.0mm_W2.5mm_P5.00mm'

# ------------------------------------------------------------------ barrette de contrôle (44 broches)
MODS = {
    'A': ['L'], 'B': ['R', 'B'], 'C': ['R', 'J', 'V'], 'D': ['R', 'V', 'B'], 'E': ['TR', 'EC'], 'F': ['TX', 'RX'],
    'G': ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'], 'H': ['SDA', 'SCL'], 'I': ['X', 'Y', 'SW'], 'J': ['B1', 'B2'], 'K': ['L'],
    'L': ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'], 'M': ['T'], 'N': ['BZ', 'VB'], 'O': ['S1', 'S2'], 'ALIM': ['5V', '3V3', 'GND', 'GND2'],
}
ROWS = [['A', 'B', 'C', 'D'], ['N', 'O', 'L'], ['J', 'K', 'I', 'E', 'M'], ['H', 'F', 'G', 'ALIM']]
ROW_Y = [59.0, 71.2, 83.4, 95.6]
NAMES = {'A': 'LED', 'B': 'GYRO', 'C': 'FEU', 'D': 'RGB', 'E': 'US', 'F': 'BT', 'G': '7SEG', 'H': 'OLED', 'I': 'JOY', 'J': 'BTN', 'K': 'LDR', 'L': 'L298N', 'M': 'DHT', 'N': 'SON', 'O': 'SERVO', 'ALIM': 'ALIM'}
HDR = {}
for r, row in enumerate(ROWS):
    cur = 95.0
    for code in row:
        pins = MODS[code]; xs = [round(cur + 3.0 + i * 2.54, 3) for i in range(len(pins))]
        HDR[code] = {'xs': xs, 'y': ROW_Y[r] + 4.8, 'yl': ROW_Y[r], 'lx': cur + 0.8, 'pins': pins}
        cur = xs[-1] + 1.27 + 3.4


def hnet(code, pin):
    if code == 'ALIM':
        return {'5V': 'ALIM_5V', '3V3': 'ALIM_3V3', 'GND': 'GND', 'GND2': 'GND'}[pin]
    return f'{code}_{pin}'


PARTS = []


def P(ref, lib, value, fp, pins, at, mod, **kw):
    PARTS.append(dict(ref=ref, lib=lib, value=value, fp=fp, pins=pins, at=at, mod=mod, **kw))


# connecteurs de la barrette : la broche 1 de chaque groupe est à gauche
for code, h in HDR.items():
    n = len(h['pins']); cx = (h['xs'][0] + h['xs'][-1]) / 2
    P('J' + code if code != 'ALIM' else 'J_ALIM', f'Connector_Generic:Conn_01x{n:02d}', f'Barrette {code}', SOCK.format(n),
      {str(i + 1): hnet(code, p) for i, p in enumerate(h['pins'])}, (cx, h['y'], 90), 'barrette', row=True)

# ------------------------------------------------------------------ alimentation : barrette 5 V protégée, cavalier NIVEAU
P('D1', 'Diode:1N5819', '1N5819', DO41, {'2': 'ALIM_5V', '1': '5V_D'}, (133.0, 48.0, 0), 'alim')
P('F1', 'Device:Polyfuse', 'MF-RHT050 (0,5 A)', 'Fuse:Fuse_Bourns_MF-RHT050', {'1': '5V_D', '2': '+5V'}, (146.0, 48.0, 0), 'alim')
P('D2', 'Device:D_TVS', 'P4KE6.8CA', DO41, {'1': '+5V', '2': 'GND'}, (133.0, 53.5, 0), 'alim')   # boîtier bas : reste sous la plaque tactile
P('C1', 'Device:C_Polarized', '100 µF 10 V', 'Capacitor_THT:CP_Radial_D6.3mm_P2.50mm', {'1': '+5V', '2': 'GND'}, (153.5, 48.0, 0), 'alim')
P('R1', 'Device:R', '1 kΩ', R7, {'1': '+5V', '2': 'N_ON'}, (147.0, 53.5, 0), 'alim')
P('D3', 'Device:LED', 'LED verte ON', 'LED_THT:LED_D3.0mm', {'2': 'N_ON', '1': 'GND'}, (159.0, 54.0, 0), 'alim')
P('JP1', 'Jumper:Jumper_3_Open', 'NIVEAU 5 V / 3,3 V', HEAD.format(3), {'1': '+5V', '2': 'VL', '3': 'ALIM_3V3'}, (159.2, 100.4, 0), 'alim')

# ------------------------------------------------------------------ A · B · C · D : LED (220 Ω sur la carte)
def led(ref_r, ref_d, net, col, rpos, dpos, mod, fp=LED5):
    P(ref_r, 'Device:R', '220 Ω', R7, {'1': net, '2': 'N_' + net}, rpos, mod)
    P(ref_d, 'Device:LED', f'LED 5 mm {col}', fp, {'2': 'N_' + net, '1': 'GND'}, dpos, mod)


led('R2', 'D4', 'A_L', 'rouge', (18, 17, 0), (18, 31, 0), 'A')
led('R3', 'D5', 'B_R', 'rouge', (47, 14, 0), (41.5, 31, 0), 'B')
led('R4', 'D6', 'B_B', 'bleue', (47, 19, 0), (52.5, 31, 0), 'B')
led('R5', 'D7', 'C_R', 'rouge', (79, 10.5, 0), (78, 24.5, 0), 'C')
led('R6', 'D8', 'C_J', 'jaune', (79, 14.5, 0), (78, 31, 0), 'C')
led('R7', 'D9', 'C_V', 'verte', (79, 18.5, 0), (78, 37.5, 0), 'C')
for i, (c, n) in enumerate([('R', 'N_D_R'), ('V', 'N_D_V'), ('B', 'N_D_B')]):
    P(f'R{8 + i}', 'Device:R', '220 Ω', R7, {'1': 'D_' + c, '2': n}, (107, 10.5 + 4 * i, 0), 'D')
P('D10', 'Device:LED_RKGB', 'LED RGB cathode commune', 'LED_THT:LED_D5.0mm-4_RGB_Staggered_Pins', {'1': 'N_D_R', '2': 'GND', '3': 'N_D_V', '4': 'N_D_B'}, (107, 31, 0), 'D')

# ------------------------------------------------------------------ E · HC-SR04 debout dans un support 4 broches ; ECHO ramené à 3,4 V
P('J1', 'Connector_Generic:Conn_01x04', 'HC-SR04 (VCC TRIG ECHO GND)', SOCK.format(4), {'1': '+5V', '2': 'E_TR', '3': 'N_ECHO', '4': 'GND'}, (146, 35, 90), 'E')
P('R11', 'Device:R', '1 kΩ', R7, {'1': 'N_ECHO', '2': 'E_EC'}, (133, 15, 0), 'E')
P('R12', 'Device:R', '2,2 kΩ', R7, {'1': 'E_EC', '2': 'GND'}, (133, 20, 0), 'E')

# ------------------------------------------------------------------ F · HC-05 / HC-06 ; RX ramené à 3,4 V
P('J2', 'Connector_Generic:Conn_01x06', 'HC-05 (EN VCC GND TXD RXD STATE)', SOCK.format(6), {'2': '+5V', '3': 'GND', '4': 'F_TX', '5': 'N_BTRX'}, (177.2, 30.35, 0), 'F', nc=['1', '6'])
P('R13', 'Device:R', '1 kΩ', R7, {'1': 'F_RX', '2': 'N_BTRX'}, (190, 40, 0), 'F')
P('R14', 'Device:R', '2,2 kΩ', R7, {'1': 'N_BTRX', '2': 'GND'}, (203, 40, 0), 'F')

# ------------------------------------------------------------------ G · afficheur 7 segments, cathode commune
SEGPIN = {'a': '7', 'b': '6', 'c': '4', 'd': '2', 'e': '1', 'f': '9', 'g': '10', 'dp': '5'}
seg = {'3': 'GND', '8': 'GND'}
for i, s in enumerate(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp']):
    P(f'R{15 + i}', 'Device:R', '220 Ω', R7, {'1': 'G_' + s, '2': 'N_SEG_' + s}, (9.5 + i * 4.0, 100, 90), 'G')
    seg[SEGPIN[s]] = 'N_SEG_' + s
P('U1', 'Display_Character:LTS-6980HR', 'LTS-6980HR (cathode commune)', 'Display_7Segment:7SegmentLED_LTS6760_LTS6780', seg, (26, 80, 90), 'G')

# ------------------------------------------------------------------ H · écran OLED I2C (module enfiché)
P('J3', 'Connector_Generic:Conn_01x04', 'OLED 0,96" (GND VCC SCL SDA)', SOCK.format(4), {'1': 'GND', '2': 'VL', '3': 'H_SCL', '4': 'H_SDA'}, (63.5, 61.6, 90), 'H')

# ------------------------------------------------------------------ I · joystick (module) ; l'appui est inversé pour donner HIGH
P('J4', 'Connector_Generic:Conn_01x05', 'Joystick (GND +5V VRx VRy SW)', SOCK.format(5), {'1': 'GND', '2': 'VL', '3': 'I_X', '4': 'I_Y', '5': 'N_SW'}, (174, 73.08, 0), 'I')
P('R23', 'Device:R', '10 kΩ', R7, {'1': 'VL', '2': 'N_SW'}, (200, 52, 0), 'I')
P('Q1', 'Transistor_FET:BS250', 'BS250', TO92, {'3': 'VL', '2': 'N_SW', '1': 'I_SW'}, (210, 55, 0), 'I')
P('R24', 'Device:R', '10 kΩ', R7, {'1': 'I_SW', '2': 'GND'}, (200, 57, 0), 'I')

# ------------------------------------------------------------------ J · boutons et prise pour contacteur adapté (HIGH à l'appui)
P('SW1', 'Switch:SW_Push', 'Bouton rond B1 12 mm', 'Button_Switch_THT:SW_PUSH-12mm', {'1': 'VL', '2': 'J_B1'}, (15, 131, 0), 'J')
P('SW2', 'Switch:SW_Push', 'Bouton carré B2 12 mm', 'Button_Switch_THT:SW_PUSH-12mm', {'1': 'VL', '2': 'J_B2'}, (32.0, 131, 0), 'J')
P('J5', 'Connector_Audio:AudioJack2', 'Jack 3,5 mm contacteur', 'Connector_Audio:Jack_3.5mm_CUI_SJ1-3523N_Horizontal', {'T': 'J_B1', 'S': 'VL'}, (44.5, 129, 90), 'J')
P('R25', 'Device:R', '10 kΩ', R7, {'1': 'J_B1', '2': 'GND'}, (15, 142, 0), 'J')
P('R26', 'Device:R', '10 kΩ', R7, {'1': 'J_B2', '2': 'GND'}, (32.0, 142, 0), 'J')

# ------------------------------------------------------------------ K · photorésistance (forte lumière → tension haute)
P('R27', 'Device:R_Photo', 'GL5528', 'OptoDevice:R_LDR_5.1x4.3mm_P3.4mm_Vertical', {'1': 'VL', '2': 'K_L'}, (62, 131, 0), 'K')
P('R28', 'Device:R', '10 kΩ', R7, {'1': 'K_L', '2': 'GND'}, (62, 140, 0), 'K')

# ------------------------------------------------------------------ M · DHT11 sur support 3 broches
P('J6', 'Connector_Generic:Conn_01x03', 'DHT11 (VCC DATA GND)', SOCK.format(3), {'1': 'VL', '2': 'M_T', '3': 'GND'}, (93, 140.5, 90), 'M')
P('R29', 'Device:R', '10 kΩ', R7, {'1': 'VL', '2': 'M_T'}, (93, 117, 0), 'M')

# ------------------------------------------------------------------ N · buzzer passif et vibreur, chacun derrière un transistor ; sélecteur VOL
P('BZ1', 'Device:Buzzer', 'Buzzer passif 12 mm', 'Buzzer_Beeper:Buzzer_12x9.5RM7.6', {'1': 'N_BZP', '2': 'N_BZC'}, (118.5, 127.5, 0), 'N')
P('SW3', 'Switch:SW_SP3T', 'VOL fort / doux / muet', 'Button_Switch_THT:SW_Slide_SP3T_Straight_CK_OS103012MU1QP1', {'3': '+5V', '1': 'N_BZP', '2': 'N_VOLD'}, (128, 141, 0), 'N', nc=['4'])
P('R30', 'Device:R', '100 Ω', R7, {'1': 'N_VOLD', '2': 'N_BZP'}, (138, 135.5, 90), 'N')
P('R31', 'Device:R', '1 kΩ', R7, {'1': 'N_BZ', '2': 'N_QB1'}, (124, 113, 0), 'N')
P('Q2', 'Transistor_BJT:BC337', 'BC337', TO92, {'2': 'N_QB1', '1': 'N_BZC', '3': 'GND'}, (114.8, 116.5, 0), 'N')
P('D11', 'Diode:1N4148', '1N4148', DO35, {'1': 'N_BZP', '2': 'N_BZC'}, (124, 117.5, 0), 'N')
P('M1', 'Motor:Motor_DC', 'Vibreur pièce 10 mm', HEAD.format(2), {'1': '+5V', '2': 'N_VBC'}, (133, 124.5, 0), 'N')
P('R32', 'Device:R', '1 kΩ', R7, {'1': 'N_VB', '2': 'N_QB2'}, (134, 113, 0), 'N')
P('Q3', 'Transistor_BJT:BC337', 'BC337', TO92, {'2': 'N_QB2', '1': 'N_VBC', '3': 'GND'}, (135.5, 118.5, 0), 'N')
P('D12', 'Diode:1N4148', '1N4148', DO35, {'1': '+5V', '2': 'N_VBC'}, (131, 130, 0), 'N')

# ------------------------------------------------------------------ L · L298N, 8 diodes de roue libre, rappels à l'arrêt, borniers M1 et M2
P('U2', 'Driver_Motor:L298N', 'L298N + dissipateur', 'Package_TO_SOT_THT:TO-220-15_P2.54x5.08mm_StaggerOdd_Lead4.58mm_Vertical',
  {'1': 'GND', '2': 'M1A', '3': 'M1B', '4': 'VM', '5': 'L_IN1', '6': 'L_ENA', '7': 'L_IN2', '8': 'GND', '9': '+5V', '10': 'L_IN3', '11': 'L_ENB', '12': 'L_IN4', '13': 'M2A', '14': 'M2B', '15': 'GND'}, (153.5, 138, 0), 'L')
for i, out in enumerate(['M1A', 'M1B', 'M2A', 'M2B']):
    P(f'D{13 + 2 * i}', 'Diode:1N5819', '1N5819', DO41, {'2': out, '1': 'VM'}, (143.6 + i * 7.6, 115.0, 90), 'L')
    P(f'D{14 + 2 * i}', 'Diode:1N5819', '1N5819', DO41, {'2': 'GND', '1': out}, (147.4 + i * 7.6, 115.0, 90), 'L')
P('R33', 'Device:R', '10 kΩ', R7, {'1': 'L_ENA', '2': 'GND'}, (178, 110.5, 0), 'L')
P('R34', 'Device:R', '10 kΩ', R7, {'1': 'L_ENB', '2': 'GND'}, (178, 113.8, 0), 'L')
P('J7', 'Connector:Screw_Terminal_01x02', 'Moteur M1', 'TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-2_1x02_P5.00mm_Horizontal', {'1': 'M1A', '2': 'M1B'}, (175, 127.5, 0), 'L')
P('J8', 'Connector:Screw_Terminal_01x02', 'Moteur M2', 'TerminalBlock_Phoenix:TerminalBlock_Phoenix_MKDS-1,5-2_1x02_P5.00mm_Horizontal', {'1': 'M2A', '2': 'M2B'}, (175, 139, 0), 'L')
P('C2', 'Device:C', '100 nF', CDISC, {'1': 'VM', '2': 'GND'}, (166.5, 127, 90), 'L')
P('C3', 'Device:C', '100 nF', CDISC, {'1': '+5V', '2': 'GND'}, (166.5, 135, 270), 'L')
P('C4', 'Device:C_Polarized', '100 µF 25 V', 'Capacitor_THT:CP_Radial_D8.0mm_P3.50mm', {'1': 'VM', '2': 'GND'}, (188.5, 141, 0), 'L')
P('R35', 'Device:R', '2,2 kΩ', R7, {'1': 'VM', '2': 'N_VM'}, (178, 117.1, 0), 'L')
P('D21', 'Device:LED', 'LED verte VM', 'LED_THT:LED_D3.0mm', {'2': 'N_VM', '1': 'GND'}, (166.5, 141.5, 0), 'L')

# ------------------------------------------------------------------ O · servos ; prise 7–12 V et régulateur 5 V / 3 A
P('J9', 'Connector_Generic:Conn_01x03', 'Servo 1 (S + −)', HEAD.format(3), {'1': 'O_S1', '2': '+5V_SERVO', '3': 'GND'}, (193.5, 127, 90), 'O')
P('J10', 'Connector_Generic:Conn_01x03', 'Servo 2 (S + −)', HEAD.format(3), {'1': 'O_S2', '2': '+5V_SERVO', '3': 'GND'}, (193.5, 135, 90), 'O')
P('JP2', 'Jumper:Jumper_3_Open', 'Servos : barrette / prise', HEAD.format(3), {'1': '+5V', '2': '+5V_SERVO', '3': '+5V_BUCK'}, (202, 129.5, 0), 'O')
P('J11', 'Connector:Barrel_Jack_Switch', 'Prise DC 5,5 × 2,1 mm 7–12 V', 'Connector_BarrelJack:BarrelJack_Horizontal', {'1': 'VM_IN', '2': 'GND', '3': 'GND'}, (209, 139, 180), 'O')
P('F2', 'Device:Polyfuse', 'MF-RHT200 (2 A)', 'Fuse:Fuse_Bourns_MF-RHT200', {'1': 'VM_IN', '2': 'VM_F'}, (209.5, 124.5, 0), 'O')
P('D22', 'Diode:1N5822', '1N5822', DO201, {'2': 'VM_F', '1': 'VM'}, (198.5, 111.5, 0), 'O')
P('U3', 'Regulator_Switching:LM2596T-5', 'LM2596T-5.0', 'Package_TO_SOT_THT:TO-220-5_P3.4x3.7mm_StaggerOdd_Lead3.8mm_Vertical', {'1': 'VM', '2': 'N_SWB', '3': 'GND', '4': '+5V_BUCK', '5': 'GND'}, (172, 100, 0), 'O')
P('D23', 'Diode:1N5822', '1N5822', DO201, {'1': 'N_SWB', '2': 'GND'}, (198.5, 118.5, 0), 'O')
P('L1', 'Device:L', '33 µH 3 A', 'Inductor_THT:L_Radial_D12.0mm_P5.00mm_Fastron_11P', {'1': 'N_SWB', '2': '+5V_BUCK'}, (186, 98.5, 0), 'O')
P('C5', 'Device:C_Polarized', '100 µF 25 V', 'Capacitor_THT:CP_Radial_D8.0mm_P3.50mm', {'1': 'VM', '2': 'GND'}, (199, 98.5, 0), 'O')
P('C6', 'Device:C_Polarized', '220 µF 10 V', 'Capacitor_THT:CP_Radial_D8.0mm_P3.50mm', {'1': '+5V_BUCK', '2': 'GND'}, (209, 98.5, 0), 'O')

# ------------------------------------------------------------------ trous de fixation M3 à 3,4 mm des bords
for i, (x, y) in enumerate([(3.4, 3.4), (W - 3.4, 3.4), (3.4, H - 3.4), (W - 3.4, H - 3.4)]):
    P(f'H{i + 1}', 'Mechanical:MountingHole', 'M3', 'MountingHole:MountingHole_3.2mm_M3', {}, (x, y, 0), 'meca')

# classes de nets : largeur de piste (mm)
POWER = {'VM': 1.5, 'VM_IN': 1.5, 'VM_F': 1.5, 'M1A': 1.0, 'M1B': 1.0, 'M2A': 1.0, 'M2B': 1.0, 'N_SWB': 1.2, '+5V_BUCK': 1.2, '+5V_SERVO': 1.0,
         '+5V': 0.8, 'ALIM_5V': 0.8, '5V_D': 0.8, 'GND': 0.8, 'VL': 0.5, 'ALIM_3V3': 0.5}
SIGNAL = 0.3

# zones du dessin (sérigraphie) : lettre, x, y, l, h, titre
ZONES = [('A', 6, 6, 24, 36, 'LED'), ('B', 32, 6, 30, 36, 'Gyrophare'), ('C', 64, 6, 28, 36, 'Feu'), ('D', 94, 6, 26, 36, 'RGB'), ('E', 122, 6, 48, 36, 'Distance'),
         ('F', 172, 6, 42, 36, 'Bluetooth'), ('G', 6, 44, 40, 62, '7 segments'), ('H', 48, 44, 34, 62, 'Écran'), ('', 84, 44, 80, 62, 'Barrette de contrôle'),
         ('I', 166, 44, 48, 62, 'Joystick'), ('J', 6, 108, 42, 36, 'Boutons'), ('K', 50, 108, 24, 36, 'Lumière'), ('M', 76, 108, 34, 36, 'DHT11'),
         ('N', 112, 108, 28, 36, 'Son'), ('L', 142, 108, 40, 36, 'L298N'), ('O', 184, 108, 30, 36, 'Servos')]


def nets():
    s = set()
    for p in PARTS:
        s.update(p['pins'].values())
    return sorted(s)

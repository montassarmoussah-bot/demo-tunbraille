/* Hub STEM4ALL · les autres cartes, à l'échelle : ESP32, Nano, NodeMCU, Blue Pill et Pico, enfichées dans la plaque ; Mega et Raspberry Pi, posées à côté · by TunBraille · Project STEM4ALL
   Cotes en millimètres, relevées sur les fiches des fabricants. Chaque carte a sa prise USB à gauche. Tout est dessiné par le code.
   POSE[type](c, H) : enfichée ; HORS[type](c) : seule sur la table, debout sur ses broches. */
(function (root) {
'use strict';
const T = root.THREE, HC = root.HubCarte, HM = root.HubMontage, HP = root.HubParts; if (!T || !HM || !HM.outils) return;
const { K, PAS, M, ALU, OR, NOIR, mk, box, cyl, pave, serie, dessus, ecrit, mm, HB } = HC, { POSE, HORS } = HM, { grp, tige, temoin, anneaux } = HM.outils;
const V3 = T.Vector3, PI = Math.PI, CUBE = new T.BoxGeometry(1, 1, 1), ENF = root.HubPlaque.ENF, NOIR2 = () => M('#262D35', 0.62, 0, 0.35), BLANC = '#F4F8FB';
/* nom imprimé sur la carte */
const IMP = { esp32: { D16: 'RX2', D17: 'TX2', D3: 'RX0', D1: 'TX0' }, nano: { D0: 'RX0', D1: 'TX1' }, pico: { VSYS: 'VSYS', EN: '3V3EN' }, bluepill: { R: 'R', VB: 'VB' } };
const court = (type, n) => { const q = (IMP[type] || {})[n]; if (q) return q; let s = n.replace(/^(GND|3V3|5V|RST|RSV)\d$/, '$1'); if (type === 'bluepill') s = s.replace(/^P([ABC]\d+)$/, '$1'); return s; };
/* dessin à plat, en mm autour du centre : t(texte, x, z, hauteur, rotation, alignement, couleur) */
const impr = (g, w, d, y, draw, px = 150) => dessus(g, mm(w), mm(d), 0, y, 0, c => { c.scale(K, K); draw(c, (s, x, z, h, rot = 0, al = 'center', col = BLANC) => ecrit(c, s, x, z, h, col, rot, al)); }, px);
const bo = (g, w, h, d, m, x, y, z) => box(g, mm(w), mm(h), mm(d), m, mm(x), y, mm(z)), pa = (g, w, h, d, m, x, y, z, b = 0.02) => pave(g, mm(w), mm(h), mm(d), m, mm(x), y, mm(z), b);

/* ------------------------------------------------------------ morceaux communs */
const usb = (g, y, L, l = 7.6, h = 2.7, p = 5.6) => { const x = -L / 2 + p / 2 - 1.1; pa(g, p, h, l, ALU(), x, y, 0, 0.03); bo(g, 0.1, h * 0.5, l * 0.72, M('#0C1014', 0.9), x - p / 2 - 0.02, y + mm(h * 0.25), 0); };
const bouton = (g, y, x, z, col = '#D9DEE4', w = 4.2, d = 3.2) => { pa(g, w, 1.5, d, ALU(), x, y, z); return cyl(g, mm(0.85), mm(0.8), new T.MeshStandardMaterial({ color: col, roughness: 0.5 }), mm(x), y + mm(1.5), mm(z)); };
/* puce carrée à pattes sur quatre côtés, tournée ou non */
const carree = (g, y, x, z, l, n, nom, rot = 0, col = '#B9C3CC') => { const q = grp(g, mm(x), y, mm(z)), P = [], e = l * 0.86 / (n - 1); q.rotation.y = rot; pa(q, l, 1.3, l, NOIR(), 0, 0.012, 0); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * e; for (const s of [-1, 1]) P.push([mm(a), 0.018, s * mm(l / 2 + 0.45), mm(e * 0.5), 0.03, mm(0.9)], [s * mm(l / 2 + 0.45), 0.018, mm(a), mm(0.9), 0.03, mm(e * 0.5)]); } serie(q, CUBE, ALU(), P, 0); dessus(q, mm(l * 0.92), mm(l * 0.92), 0, mm(1.3) + 0.016, 0, c => nom.forEach((s, i) => ecrit(c, s, 0, (i - (nom.length - 1) / 2) * mm(1.5), mm(1.15), col)), 220); };
const petite = (g, y, x, z, w, d, n = 4) => { pa(g, w, 1.2, d, NOIR(), x, y, z); const P = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) P.push([mm(x + (i - (n - 1) / 2) * w * 0.8 / Math.max(1, n - 1)), y + 0.02, mm(z + s * (d / 2 + 0.5)), mm(0.4), 0.035, mm(1)]); serie(g, CUBE, ALU(), P, 0); };
const semis = (g, y, R, C) => { const f = L => L.map(([x, z, r]) => [mm(x), y + 0.045, mm(z), r ? mm(0.8) : mm(1.6), 0.09, r ? mm(1.6) : mm(0.8)]); if (R.length) serie(g, CUBE, NOIR(), f(R), 0); if (C.length) serie(g, CUBE, M('#B08D62', 0.6), f(C), 0); };
/* module radio : circuit noir, capot métallique, antenne en zigzag au bout */
const radio = (g, y, x0, L, l, nom, lo, la, ga = g) => { const x = x0 + L / 2; pa(g, L, 0.8, l, M('#14191E', 0.6), x, y, 0, 0.01); const Y = y + mm(0.8); pa(g, lo, 2.4, la, M('#C9D0D8', 0.38, 0.7, 0.95), x0 + 0.9 + lo / 2, Y, 0, 0.04); dessus(g, mm(lo * 0.94), mm(la * 0.94), mm(x0 + 0.9 + lo / 2), Y + mm(2.4) + 0.004, 0, c => { ecrit(c, nom[0], 0, -mm(2.2), mm(2.3), '#4E5965'); if (nom[1]) ecrit(c, nom[1], 0, mm(1.4), mm(1.5), '#6B7681'); }, 190);
  const ax = x0 + lo + 1.6, aw = L - lo - 2.2; dessus(ga, mm(aw), mm(l * 0.92), mm(ax + aw / 2), Y + 0.004, 0, c => { c.strokeStyle = '#D9B45C'; c.lineWidth = mm(0.7); c.lineJoin = 'round'; c.beginPath(); const n = 6, W = mm(aw * 0.72), D = mm(l * 0.78); for (let i = 0; i <= n; i++) { const z = -D / 2 + i * D / n; if (i === 0) c.moveTo(-W / 2, z); c.lineTo(i % 2 ? -W / 2 : W / 2, z); if (i < n) c.lineTo(i % 2 ? -W / 2 : W / 2, z + D / n); } c.stroke(); }, 200); };

/* ------------------------------------------------------------ cartes à broches sur deux rangées */
/* L × l circuit, e écart entre les deux rangées, col vernis, dec décalage des broches vers la droite */
const SPEC = {
  esp32: { L: 51.5, l: 28.3, e: 25.4, col: '#171D22', h: 1.5, zi: 11.3, fin: 7, h2: 1.12 },
  nano: { L: 45, l: 18, e: 15.24, col: '#0C7F89', h: 1.45, zi: 5.95 },
  nodemcu: { L: 48.6, l: 25.8, e: 22.86, col: '#171D22', h: 1.5, zi: 9.7, dec: -0.7 },
  bluepill: { L: 53.3, l: 22.8, e: 15.24, col: '#1D4FA8', h: 1.06, zi: 9.7, dehors: 1 },
  pico: { L: 51, l: 21, e: 17.78, col: '#1E7A46', h: 1.35, zi: 7.1 }
};
const TROUS = { esp32: [23.4, 11.8], nano: [21, 7.6], nodemcu: [21.9, 10.6], pico: [23.5, 5.7] };
function base(c, type, y) {
  const S = SPEC[type], R = ENF[type], n = R.bas.length, g = c.g, dec = S.dec || 0, x = i => (i - (n - 1) / 2) * 2.54 + dec, zb = S.e / 2, Y = y + mm(1.6), P = []; c.Y = Y;
  /* barrettes noires sous le circuit, broches dorées */
  [-1, 1].forEach(s => { pa(g, n * 2.54, 2.5, 2.5, NOIR(), dec, y - mm(2.5), s * zb, 0.015); for (let i = 0; i < n; i++) P.push([mm(x(i)), y - mm(2.5) - mm(3), mm(s * zb), 0.075, mm(6), 0.075]); }); serie(g, CUBE, OR(), P);
  pave(g, mm(S.L), mm(1.6), mm(S.l), M(S.col, 0.55, 0, 0.25), 0, y, 0, 0.025); serie(g, new T.CylinderGeometry(0.045, 0.06, mm(1), 8), ALU(), [-1, 1].flatMap(s => Array.from({ length: n }, (_, i) => [mm(x(i)), Y + mm(0.5), mm(s * zb)])), 0);
  impr(g, S.L, S.l, Y + 0.004, (k, t) => {
    [-1, 1].forEach(s => { for (let i = 0; i < n; i++) { k.fillStyle = '#E2BE6A'; k.beginPath(); k.arc(x(i), s * zb, 0.95, 0, 7); k.fill(); } }); const q = TROUS[type]; if (q) [-1, 1].forEach(a => [-1, 1].forEach(b => { k.fillStyle = '#C9D3DC'; k.beginPath(); k.arc(a * q[0], b * q[1], type === 'nano' ? 1.1 : 1.8, 0, 7); k.fill(); k.fillStyle = '#0D1216'; k.beginPath(); k.arc(a * q[0], b * q[1], type === 'nano' ? 0.7 : 1.3, 0, 7); k.fill(); }));
    /* à côté du module radio, la place manque : les noms y sont un peu plus petits */ const h = i => i >= (S.fin || 99) ? S.h2 : S.h; R.haut.forEach((m, i) => t(court(type, m), x(i), -S.zi, h(i), S.dehors ? 0 : PI / 2, S.dehors ? 'center' : 'left')); R.bas.forEach((m, i) => t(court(type, m), x(i), S.zi, h(i), S.dehors ? 0 : -PI / 2, S.dehors ? 'center' : 'left'));
  }, 170);
  /* une broche se touche par le dessus du circuit */
  R.haut.forEach((m, i) => { c.terms[m] = new V3(mm(x(i)), Y + mm(1), -mm(zb)); }); R.bas.forEach((m, i) => { c.terms[m] = new V3(mm(x(i)), Y + mm(1), mm(zb)); });
  c.mx = v => mm(v); c.mz = v => mm(v); c.zone = {}; c.zg = z => { const q = new T.Group(); q.userData.zone = z; g.add(q); c.zone[z] = q; return q; }; c.haut = new V3(0, Y + 0.3, 0); return Y;
}
const DESSIN = {
  esp32(c, Y) {
    const g = c.g; radio(c.zg('radio'), Y, 0.3, 25.5, 18, ['ESP32', 'WROOM-32'], 17.4, 15.8, c.zg('ant')); usb(c.zg('usb'), Y, 51.5); carree(c.zg('usbchip'), Y, -12.2, -0.4, 5, 7, ['CP2102']); { const q = c.zg('reg'); pa(q, 3.6, 1.7, 6.5, NOIR(), -6.2, Y, 0.6); bo(q, 1.6, 0.4, 3, ALU(), -3.7, Y, 0.6); [-2.3, 0, 2.3].forEach(z => bo(q, 1.6, 0.4, 0.8, ALU(), -8.7, Y, 0.6 + z)); }
    const en = bouton(c.zg('en'), Y, -21.4, -8.2), bt = bouton(c.zg('boot'), Y, -21.4, 8.2); c.press(bt); bt.userData.boot = 1; bt.userData.y = bt.position.y; void en; impr(g, 14, 26, Y + 0.005, (k, t) => { t('EN', 2, -5, 1.3); t('BOOT', 1.35, 11.3, 1.02); }).position.x = mm(-21.4);
    semis(g, Y, [[-16.4, -3], [-16.4, 3], [-9, -5.8, 1], [-10.6, -5.8, 1], [-1.2, -6.2, 1], [-1.2, 6.2, 1]], [[-9, 6, 1], [-10.6, 6, 1], [-2.8, -6.2, 1], [-2.8, 6.2, 1]]); const on = temoin(c.zg('on'), mm(-17.4), Y, mm(-6), '#FF3B2F', 0.075), d2 = temoin(c.zg('d2'), mm(-17.4), Y, mm(6), '#2F7DFF', 0.075), W = anneaux(g, 3, 0.7, '#1456A6', 'x');
    if (c.o.tag) impr(g, 8, 8, Y + 0.33, (k, t) => t(c.o.tag, 0, 0, 7, 0, 'center', '#14212E')).position.x = mm(15);
    c.up = (p, S) => { on(S.power ? 0.5 : 0); d2((p.led || 0) * 0.95); bt.position.y = bt.userData.y - (p.boot ? 0.06 : 0); const a = S.power && S.t - (p.sent === undefined ? -9 : p.sent) < 0.7; W.forEach((r, i) => { const k = (S.t * 1.6 + i / 3) % 1; r.scale.setScalar(0.6 + k * 2.2); r.material.opacity = a ? 1 - k : 0; r.position.set(mm(26) + k * 1.4, Y + 0.3, 0); }); };
  },
  nano(c, Y) {
    const g = c.g; usb(g, Y, 45, 7.7, 3.9, 9); carree(g, Y, 3.6, 0, 7, 8, ['ATMEGA', '328P'], PI / 4); const r = bouton(g, Y, -6.6, 0, '#F4F6F8', 3.4, 3); void r; pa(g, 7.6, 2.5, 5, NOIR(), 18.4, Y, 0); serie(g, CUBE, OR(), [-1, 0, 1].flatMap(i => [-1, 1].map(s => [mm(18.4 + i * 2.54), Y + mm(4.3), mm(s * 1.27), 0.075, mm(8.6), 0.075]))); semis(g, Y, [[-11.6, -3, 1], [-11.6, 3, 1], [11.6, 3.4], [-2, 4]], [[-2, -4], [11.6, -3.4]]);
    impr(g, 45, 18, Y + 0.005, (k, t) => t('NANO', -11.4, 0, 1.9, -PI / 2)); const on = temoin(g, mm(12.2), Y, mm(1.4), '#22E06B', 0.06), l = temoin(g, mm(12.2), Y, mm(-1.4), '#FFB21A', 0.06); c.up = (p, S) => { on(S.power ? 0.5 : 0); l((p.led || 0) * 0.95); };
  },
  nodemcu(c, Y) {
    const g = c.g; radio(g, Y, 0.1, 24, 16, ['ESP8266', 'ESP-12E'], 15, 12.4); usb(g, Y, 48.6); carree(g, Y, -10.6, 0, 5, 7, ['CP2102']); bouton(g, Y, -20.6, -7); bouton(g, Y, -20.6, 7); petite(g, Y, -4.6, 0, 3, 3, 3); semis(g, Y, [[-15, -3], [-15, 3], [-2, 5, 1]], [[-7, 5.6, 1], [-7, -5.6, 1]]); impr(g, 12, 18, Y + 0.005, (k, t) => { t('RST', 4.6, -7, 1.3); t('FLASH', 5.2, 7, 1.2); }).position.x = mm(-20.6); const l = temoin(g, mm(-14.6), Y, mm(5.6), '#2F7DFF', 0.07), W = anneaux(g, 3, 0.65, '#1456A6', 'x');
    c.up = (p, S) => { l(S.power ? 0.25 + (p.led || 0) * 0.7 : 0); const a = S.power && S.t - (p.sent === undefined ? -9 : p.sent) < 0.7; W.forEach((r, i) => { const k = (S.t * 1.6 + i / 3) % 1; r.scale.setScalar(0.6 + k * 2.2); r.material.opacity = a ? 1 - k : 0; r.position.set(mm(25) + k * 1.4, Y + 0.3, 0); }); };
  },
  bluepill(c, Y) {
    const g = c.g; usb(g, Y, 53.3); carree(g, Y, 5.4, 0, 7, 12, ['STM32', 'F103C8'], PI / 4); { const a = mm(3.4), b = mm(2.1), f = new T.Shape(); f.absarc(a, 0, b, -PI / 2, PI / 2, false); f.absarc(-a, 0, b, PI / 2, PI * 1.5, false); const u = new T.ExtrudeGeometry(f, { depth: mm(3), bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 16 }); u.rotateX(-PI / 2); u.rotateY(PI / 2); mk(g, u, ALU(), mm(-3), Y + 0.05, 0); }
    /* deux cavaliers jaunes BOOT0 et BOOT1 */
    pa(g, 7.6, 2.5, 5, NOIR(), -13.6, Y, 0); serie(g, CUBE, OR(), [-1, 0, 1].flatMap(i => [-1, 1].map(s => [mm(-13.6 + i * 2.54), Y + mm(3.6), mm(s * 1.27), 0.075, mm(7), 0.075]))); [-1, 1].forEach(s => pa(g, 5, 4.6, 2.2, M('#F2B600', 0.45), -14.9, Y + mm(2.5), s * 1.27)); const r = bouton(g, Y, 17.6, 0, '#F4F6F8', 3.6, 3.4); void r; petite(g, Y, -8, 0, 2.9, 1.6, 3); semis(g, Y, [[12.6, 3, 1], [12.6, -3, 1], [-20, 4]], [[0.6, 4.4], [0.6, -4.4], [-20, -4]]);
    const on = temoin(g, mm(21.6), Y, mm(-3), '#FF3B2F', 0.065), l = temoin(g, mm(21.6), Y, mm(3), '#22E06B', 0.065); c.up = (p, S) => { on(S.power ? 0.5 : 0); l((p.led || 0) * 0.95); };
  },
  pico(c, Y) {
    const g = c.g; usb(g, Y, 51, 7.6, 2.6, 5.6); carree(g, Y, 2.4, 0, 7, 12, ['RP2040']); { pa(g, 4.4, 1.5, 3.4, ALU(), -10.4, Y, -4.4); cyl(g, mm(1.1), mm(0.8), M('#F4F6F8', 0.5), mm(-10.4), Y + mm(1.5), mm(-4.4)); } petite(g, Y, -6, 3.2, 4, 3, 4); petite(g, Y, 12.4, 0, 3.2, 3, 4); bo(g, 3.2, 0.9, 2.5, M('#D8DCE1', 0.4, 0.6), -3.8, Y, -3.4); semis(g, Y, [[8.6, 4], [8.6, -4], [-13.6, 2]], [[-1.4, 5], [6, 5.4], [6, -5.4]]);
    impr(g, 51, 21, Y + 0.005, (k, t) => { t('Pico', 18, 0, 2.6, -PI / 2); t('BOOTSEL', -10.4, -1.6, 1.2); t('LED', -17, 5.4, 1.2); }); const l = temoin(g, mm(-19.4), Y, mm(5.4), '#22E06B', 0.07); c.up = p => l((p.led || 0) * 0.95);
  }
};
for (const type in DESSIN) {
  const S = SPEC[type], R = ENF[type], n = R.bas.length;
  POSE[type] = (c, H) => { const a = H[R.bas[0]], b = H[R.bas[n - 1]], d = H[R.haut[0]], G = c.g, g = grp(G, (a.x + b.x) / 2 - mm(S.dec || 0), 0, (a.z + d.z) / 2); c.g = g; const Y = base(c, type, HB + mm(2.5)); DESSIN[type](c, Y); c.g = G; c.corps = g; c.haut = new V3(g.position.x, Y + 0.3, g.position.z); };
  HORS[type] = c => { const Y = base(c, type, mm(8.5)); DESSIN[type](c, Y); c.corps = c.g; };
}

/* ------------------------------------------------------------ Mega 2560 : le même côté gauche que la Uno, et beaucoup plus de broches */
const HMEGA = [['SCL SDA AREF GND2 D13 D12 D11 D10 D9 D8', 18.796, 50.8], ['D7 D6 D5 D4 D3 D2 D1 D0', 45.72, 50.8], ['D14 D15 D16 D17 D18 D19 D20 D21', 68.58, 50.8], ['NC IOREF RST 3V3 5V GND GND3 VIN', 27.94, 2.54], ['A0 A1 A2 A3 A4 A5 A6 A7', 50.8, 2.54], ['A8 A9 A10 A11 A12 A13 A14 A15', 73.66, 2.54]];
HORS.mega = c => {
  const g = c.g, W = 101.6, X = x => mm(x - W / 2), Z = y => mm(26.67 - y), y0 = 0.1, Y = y0 + mm(1.6), H = mm(8.5), T1 = [], T2 = []; c.Y = Y; pave(g, mm(W), mm(1.6), mm(53.34), M('#0A7480', 0.5, 0, 0.15), 0, y0, 0, 0.03);
  HMEGA.forEach(([l, x0, y]) => { const N = l.split(' '); pave(g, mm(N.length * 2.54) - 0.01, H, mm(2.5), NOIR(), X(x0 + (N.length - 1) * 1.27), Y, Z(y), 0.02); N.forEach((n, i) => { const x = X(x0 + i * 2.54); T1.push([x, Y + H + 0.002, Z(y)]); if (n !== 'NC') c.terms[n] = new V3(x, Y + H, Z(y)); }); });
  for (let i = 0; i < 18; i++) for (const k of [0, 1]) T1.push([X(93.98 + k * 2.54), Y + H + 0.002, Z(5.08 + i * 2.54)]); pave(g, mm(5), H, mm(18 * 2.54), NOIR(), X(95.25), Y, Z(5.08 + 8.5 * 2.54), 0.02);
  serie(g, new T.PlaneGeometry(mm(1.75), mm(1.75)).rotateX(-PI / 2), M('#39424C', 0.7, 0, 0.3), T1, 0); serie(g, new T.PlaneGeometry(mm(1.05), mm(1.05)).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#07090B' }), T1.map(([x, y, z]) => [x, y + 0.003, z]), 0); void T2;
  dessus(g, mm(W), mm(53.34), 0, Y + 0.004, 0, k => { k.scale(K, K); const t = (s, x, y, h, rot = 0, al = 'center') => ecrit(k, s, x - W / 2, 26.67 - y, h, BLANC, rot, al); HMEGA.forEach(([l, x0, y]) => l.split(' ').forEach((n, i) => { if (n === 'NC') return; const h = y > 20, s = n.replace(/^(GND)\d$/, '$1').replace(/^D/, ''); t(s, x0 + i * 2.54, h ? 48.8 : 4.6, /^\d+$/.test(s) ? 1.7 : 1.35, h ? PI / 2 : -PI / 2, 'left'); })); t('ARDUINO', 47, 36.4, 4.7); k.strokeStyle = BLANC; k.lineWidth = 0.55; k.strokeRect(36.5 - W / 2, 26.67 - 33, 21, 5.4); t('MEGA 2560', 47, 30.3, 3.2); }, 110);
  { const w = mm(16.3), h = mm(10.9), d = mm(12), x = X(1.8), z = Z(38.1); pave(g, w, h, d, ALU(), x, Y, z, 0.035); box(g, 0.03, h * 0.78, d * 0.78, M('#3B434C', 0.5, 0.2, 0.4), x - w / 2 - 0.004, Y + h * 0.11, z); pave(g, mm(14.3), mm(10.8), mm(9), NOIR(), X(5.7), Y, Z(7.5), 0.05); [[18.5, 9.1], [25.6, 9.1]].forEach(([a, b]) => { cyl(g, mm(3.15), mm(6.8), ALU(), X(a), Y, Z(b)); }); }
  { const q = grp(g, X(62), Y, Z(24)); carree(q, 0, 0, 0, 14, 18, ['ATMEGA', '2560'], 0); } pave(g, mm(7.6), mm(2.5), mm(5), NOIR(), X(66), Y, Z(41), 0.02);
  const on = temoin(g, X(72), Y, Z(38), '#22E06B', 0.08), l = temoin(g, X(27), Y, Z(41), '#FFB21A', 0.08); c.sens = new V3(0, 1, 0); c.haut = new V3(X(47), Y + 0.3, Z(33)); c.up = (p, S) => { on(S.power ? 0.5 : 0); l((p.led || 0) * 0.95); };
};

/* ------------------------------------------------------------ Raspberry Pi 4 : 40 broches mâles en haut, prises USB et réseau à droite */
const GPIO = [['5V', '3V3'], ['5V2', 'GPIO2'], ['GND', 'GPIO3'], ['GPIO14', 'GPIO4'], ['GPIO15', 'GND6'], ['GPIO18', 'GPIO17'], ['GND2', 'GPIO27'], ['GPIO23', 'GPIO22'], ['GPIO24', '3V32'], ['GND3', 'GPIO10'], ['GPIO25', 'GPIO9'], ['GPIO8', 'GPIO11'], ['GPIO7', 'GND7'], ['ID', 'ID2'], ['GND4', 'GPIO5'], ['GPIO12', 'GPIO6'], ['GND5', 'GPIO13'], ['GPIO16', 'GPIO19'], ['GPIO20', 'GPIO26'], ['GPIO21', 'GND8']];
HORS.rpi = c => {
  const g = c.g, W = 85, D = 56, X = x => mm(x - W / 2), Z = y => mm(y - D / 2), y0 = mm(2.4), Y = y0 + mm(1.4), P = []; c.Y = Y; pave(g, mm(W), mm(1.4), mm(D), M('#1C7A45', 0.5, 0, 0.15), 0, y0, 0, 0.12); [[3.5, 3.5], [61.5, 3.5], [3.5, 52.5], [61.5, 52.5]].forEach(([x, y]) => cyl(g, mm(2.6), y0, M('#D9DEE4', 0.5), X(x), 0, Z(y)));
  pave(g, mm(20 * 2.54), mm(2.5), mm(5), NOIR(), X(32.5), Y, Z(3.5), 0.02); GPIO.forEach((q, i) => q.forEach((n, k) => { const x = X(32.5 + (i - 9.5) * 2.54), z = Z(3.5 + (k - 0.5) * 2.54); P.push([x, Y + mm(5), z, 0.08, mm(8.4), 0.08]); c.terms[n] = new V3(x, Y + mm(2.6), z); })); serie(g, CUBE, OR(), P);
  dessus(g, mm(W), mm(D), 0, Y + 0.004, 0, k => { k.scale(K, K); const t = (s, x, y, h, rot = 0) => ecrit(k, s, x - W / 2, y - D / 2, h, BLANC, rot); t('Raspberry Pi 4', 40, 47.6, 3); t('GPIO', 32.5, 8.6, 1.8); }, 110);
  pave(g, mm(15), mm(2), mm(15), M('#C9D0D8', 0.35, 0.7, 0.95), X(29), Y, Z(24), 0.04); dessus(g, mm(14), mm(14), X(29), Y + mm(2) + 0.004, Z(24), k => { ecrit(k, 'BCM2711', 0, 0, mm(2.1), '#4E5965'); }, 180); pave(g, mm(11), mm(1.2), mm(14), NOIR(), X(45), Y, Z(24), 0.03); pave(g, mm(6), mm(1.2), mm(6), NOIR(), X(57), Y, Z(40), 0.02);
  [[9, 16], [27, 16]].forEach(([y, h]) => { pave(g, mm(17.5), mm(h), mm(13.2), ALU(), X(79), Y, Z(y), 0.04); [3.2, 9.6].forEach((q, i) => box(g, 0.03, mm(4.6), mm(11), M(y < 20 ? '#1E57B8' : '#1D232A', 0.6), X(79 + 8.76), Y + mm(q), Z(y))); }); pave(g, mm(21), mm(13.5), mm(16), ALU(), X(77.5), Y, Z(45.8), 0.04); box(g, 0.03, mm(9), mm(11.5), M('#1D232A', 0.7), X(88.02), Y + mm(1.6), Z(45.8));
  pave(g, mm(9), mm(3.2), mm(7.4), ALU(), X(11.2), Y, Z(53.4), 0.05); [26, 39.5].forEach(x => pave(g, mm(6.6), mm(3), mm(7.4), ALU(), X(x), Y, Z(53.4), 0.04)); pave(g, mm(6), mm(5.6), mm(12), NOIR(), X(54), Y, Z(50.5), 0.04); const on = temoin(g, X(3), Y, Z(44), '#FF3B2F', 0.08), l = temoin(g, X(3), Y, Z(40), '#22E06B', 0.08); c.sens = new V3(0, 1, 0); c.haut = new V3(X(29), Y + 0.4, Z(24)); c.up = (p, S) => { on(S.power ? 0.6 : 0); l(S.power && p.act && S.t - (p.act[14] === undefined ? -9 : p.act[14]) < 0.25 ? 0.9 : 0); };
};
HM.courtBroche = court;
})(window);

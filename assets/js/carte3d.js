/* Hub STEM4ALL · la vraie carte Uno et la plaque d'essai de 400 points, à l'échelle, dessinées par le code · by TunBraille · Project STEM4ALL
   1 mm = K unités ; deux trous voisins sont à 2,54 mm (PAS). Les cotes et la place des pièces suivent la fiche technique officielle de l'Uno R3 (A000066).
   HubCarte.uno(ctx) et HubCarte.plaque(ctx) remplissent ctx.g et ctx.terms ; ctx.zone range les pièces de la carte que l'on peut toucher. */
(function (root) {
'use strict';
const T = root.THREE, HP = root.HubParts; if (!T || !HP) return;
const { canvas, FONT } = HP, V3 = T.Vector3, PI = Math.PI, K = 0.126, PAS = 2.54 * K;
const X = x => (x - 34.29) * K, Z = y => (26.67 - y) * K, mm = v => v * K;

/* ------------------------------------------------------------ matières : le métal renvoie un petit décor lumineux */
let ENV = null; const mats = {};
const M = (col, r = 0.6, m = 0, e = 0.35, x) => { const k = [col, r, m, e].join('_'); if (!x && mats[k]) return mats[k]; const q = new T.MeshStandardMaterial(Object.assign({ color: col, roughness: r, metalness: m, envMap: ENV, envMapIntensity: e }, x)); if (!x) mats[k] = q; return q; };
const ALU = () => M('#D3D8DF', 0.32, 0.85, 1.05), OR = () => M('#E2BE6A', 0.34, 0.8, 1), NOIR = () => M('#1D232A', 0.52, 0, 0.45), NOIR2 = () => M('#262D35', 0.62, 0, 0.35);
function decor(r) {
  if (ENV) return ENV; const s = new T.Scene(), g = new T.BoxGeometry(1, 1, 1), p = (c, x, y, z, a, b, d) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.scale.set(a, b, d); s.add(m); };
  p('#7E8894', 0, 0, 0, 20, 12, 20); p('#C9D2DC', 0, 5.9, 0, 19, 0.1, 19); p('#3C444E', 0, -5.9, 0, 19, 0.1, 19); p('#FFFFFF', -4, 5.6, 2, 7, 0.1, 5); p('#FFFFFF', 5, 5.6, -4, 4, 0.1, 6); p('#FFFFFF', -9.8, 1.5, 0, 0.1, 4, 7); p('#EAF2FF', 3, 1, 9.8, 8, 4, 0.1);
  const pm = new T.PMREMGenerator(r); ENV = pm.fromScene(s, 0.03).texture; pm.dispose(); Object.values(mats).forEach(q => { q.envMap = ENV; q.needsUpdate = true; }); decor.env = ENV; return ENV;
}

/* ------------------------------------------------------------ outils */
const mk = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const box = (g, w, h, d, m, x, y, z) => mk(g, new T.BoxGeometry(w, h, d), m, x, y + h / 2, z);
const cyl = (g, r, h, m, x, y, z, r2, s = 28) => mk(g, new T.CylinderGeometry(r2 === undefined ? r : r2, r, h, s), m, x, y + h / 2, z);
/* pavé aux arêtes adoucies : w (x) · h (y) · d (z), posé sur y */
function doux(w, h, d, b = 0.04) { const s = new T.Shape(), a = w / 2 - b, c = d / 2 - b; s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, b, 0); return g; }
const pave = (g, w, h, d, m, x, y, z, b) => mk(g, doux(w, h, d, b), m, x, y, z);
/* beaucoup de petites pièces identiques en un seul dessin : liste de [x, y, z, sx, sy, sz, ry] */
function serie(g, geo, m, L, ombre) { const o = new T.InstancedMesh(geo, m, L.length), q = new T.Object3D(); L.forEach(([x, y, z, a = 1, b = 1, c = 1, r = 0], i) => { q.position.set(x, y, z); q.scale.set(a, b, c); q.rotation.set(0, r, 0); q.updateMatrix(); o.setMatrixAt(i, q.matrix); }); o.castShadow = ombre !== 0; o.receiveShadow = true; g.add(o); return o; }
const CUBE = new T.BoxGeometry(1, 1, 1);
/* face imprimée posée à plat */
function dessus(g, w, d, x, y, z, draw, px = 120, opt) { const t = canvas(Math.round(w * px), Math.round(d * px), (c, W, H) => { c.scale(px, px); c.translate(w / 2, d / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(c); }); const o = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial(Object.assign({ map: t, transparent: true, depthWrite: false, roughness: 0.55, envMap: ENV, envMapIntensity: 0.25, polygonOffset: true, polygonOffsetFactor: -2 }, opt))); o.rotation.x = -PI / 2; o.position.set(x, y, z); o.receiveShadow = true; g.add(o); return o; }
/* texte net à toute taille : t(c, texte, x, y, hauteur, couleur, rotation, alignement) */
const ecrit = (c, s, x, y, h, col = '#FFFFFF', rot = 0, al = 'center', gras = 700) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(0.01, 0.01); c.font = `${gras} ${h * 100}px ${FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); };

/* ------------------------------------------------------------ carte Uno : broches à leur vraie place */
const HAUT = ['SCL', 'SDA', 'AREF', 'GND2', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8'], HAUT2 = ['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'], BAS = ['NC', 'IOREF', 'RST', '3V3', '5V', 'GND', 'GND3', 'VIN'], BAS2 = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const PINS = {}; [[HAUT, 18.796, 50.8], [HAUT2, 45.72, 50.8], [BAS, 27.94, 2.54], [BAS2, 50.8, 2.54]].forEach(([l, x, y]) => l.forEach((n, i) => { PINS[n] = [x + i * 2.54, y]; }));
const PWM = [3, 5, 6, 9, 10, 11];
/* contour réel de la carte, en mm */
const BORD = [[0, 0], [66.04, 0], [66.04, 2.54], [68.58, 5.08], [68.58, 37.846], [66.04, 40.386], [66.04, 51.816], [64.516, 53.34], [0, 53.34]], TROUS = [[13.97, 2.54], [15.24, 50.8], [66.04, 7.62], [66.04, 35.56]];

/* dessin de la carte : vernis, pistes, trous métallisés, sérigraphie blanche */
function circuit(c, W, H) {
  const s = W / 68.58; c.scale(s, s); const g = c.createLinearGradient(0, 0, 68, 53); g.addColorStop(0, '#0A7E88'); g.addColorStop(1, '#046A74'); c.fillStyle = g; c.fillRect(0, 0, 69, 54); const Y = y => 53.34 - y;
  /* plan de masse et pistes : un ton plus clair, à peine visible */
  c.lineCap = c.lineJoin = 'round'; const p = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, Y(y)) : c.moveTo(x, Y(y))); c.stroke(); };
  const T1 = 'rgba(120,226,226,.20)', T2 = 'rgba(0,58,66,.30)';
  for (let i = 0; i < 14; i++) { const [x] = PINS['D' + (13 - i)], x2 = 30.4 + i * 2.35, y1 = 45.4 - (i % 7) * 0.62; p([[x, 49], [x, y1 + 1], [x + (x2 > x ? 1 : -1), y1], [x2 - (x2 > x ? 1 : -1), y1], [x2, y1 - 1], [x2, 23 + (i % 3) * 0.7]], 0.3, T1); }
  for (let i = 0; i < 6; i++) { const [x] = PINS['A' + i]; p([[x, 4.5], [x, 8 + i * 0.6], [x - 2 - i, 10 + i * 0.6], [40 + i * 2.4, 10 + i * 0.6], [40 + i * 2.4, 13]], 0.3, T1); }
  p([[10, 38.6], [13, 38.6], [16.4, 35.2], [18, 35.2]], 0.35, T1); p([[10, 37.2], [12.6, 37.2], [15.4, 34.4], [18, 34.4]], 0.35, T1); p([[20.1, 32], [20.1, 29]], 0.35, T1); p([[11, 17.5], [14.6, 17.5], [17, 15], [17, 12.6]], 1.2, T1); p([[13, 8], [15, 6], [15, 4.6], [19.4, 3]], 1.2, T1); p([[24, 3], [26.4, 5], [30, 7.6], [38.1, 7.6], [38.1, 4]], 0.9, T1); p([[4.1, 29], [4.1, 31.6]], 1.2, T1); p([[7.9, 21.4], [7.9, 24], [4.1, 24.4]], 1, T1); p([[24, 15.3], [27, 12.6], [33, 12.2], [35.56, 9.8], [35.56, 4]], 0.7, T1);
  for (let i = 0; i < 7; i++) p([[33.4 + i * 0.62, 24.4 + i * 0.1], [33.4 + i * 0.62, 26 + i * 0.5], [36 + i * 0.5, 40.6 - i * 0.3], [57 - i * 0.6, 40.6 - i * 0.3], [62.4, 33.6 - i * 0.8]], 0.24, T1);
  c.strokeStyle = T2; c.lineWidth = 0.35; c.strokeRect(0.9, 0.9, 64.2, 51.5);
  let a = 7; const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = 3 + rnd() * 61, y = 5 + rnd() * 42; c.fillStyle = 'rgba(196,240,238,.55)'; c.beginPath(); c.arc(x, Y(y), 0.33, 0, 7); c.fill(); c.fillStyle = 'rgba(0,45,52,.9)'; c.beginPath(); c.arc(x, Y(y), 0.15, 0, 7); c.fill(); }
  /* trous de fixation */
  TROUS.forEach(([x, y]) => { c.fillStyle = 'rgba(236,247,247,.95)'; c.beginPath(); c.arc(x, Y(y), 2.5, 0, 7); c.fill(); });
  /* sérigraphie */
  const t = (q, x, y, h, rot, al, col) => ecrit(c, q, x, Y(y), h, col || '#F4FBFB', rot, al), cadre = (x, y, w, h, r = 0.5, e = 0.22) => { c.strokeStyle = 'rgba(244,251,251,.92)'; c.lineWidth = e; c.beginPath(); const a0 = x, b0 = Y(y + h); c.moveTo(a0 + r, b0); c.arcTo(a0 + w, b0, a0 + w, b0 + h, r); c.arcTo(a0 + w, b0 + h, a0, b0 + h, r); c.arcTo(a0, b0 + h, a0, b0, r); c.arcTo(a0, b0, a0 + w, b0, r); c.stroke(); };
  for (let i = 0; i < 14; i++) { const [x] = PINS['D' + i], w = PWM.includes(i); if (i < 2) { t(String(i), x, 47.9, 1.75); t(i ? 'TX' : 'RX', x, 45.7, 1.15); } else { t(String(i), x + (w ? 0.34 : 0), 47.9, 1.7); if (w) t('~', x - (i > 9 ? 0.98 : 0.72), 47.9, 1.5); } }
  t('GND', PINS.GND2[0], 48.9, 1.5, PI / 2, 'left'); t('AREF', PINS.AREF[0], 48.9, 1.35, PI / 2, 'left'); t('SDA', PINS.SDA[0], 48.9, 1.35, PI / 2, 'left'); t('SCL', PINS.SCL[0], 48.9, 1.35, PI / 2, 'left');
  [['IOREF', 'IOREF'], ['RST', 'RESET'], ['3V3', '3.3V'], ['5V', '5V'], ['GND', 'GND'], ['GND3', 'GND'], ['VIN', 'VIN']].forEach(([k, q]) => t(q, PINS[k][0], 4.5, 1.32, -PI / 2, 'left')); BAS2.forEach(k => t(k, PINS[k][0], 4.6, 1.7, -PI / 2, 'left'));
  t('DIGITAL (PWM ~)', 50, 43.2, 1.75); t('POWER', 36.8, 10.4, 1.35); t('ANALOG IN', 57.2, 9.2, 1.75);
  t('ARDUINO', 43.6, 36.6, 4.7, 0, 'center'); cadre(38, 27.6, 11.2, 5.4, 2.2, 0.55); t('UNO', 43.6, 30.3, 3.6);
  t('ON', 61.6, 36.7, 1.6); t('L', 30.6, 42.1, 1.7); t('TX', 31, 36.7, 1.5); t('RX', 31, 34.3, 1.5); t('RESET', 11.6, 46.4, 1.3, -PI / 2); t('ICSP', 60.9, 27.9, 1.3, -PI / 2);
  cadre(17.4, 49.4, 25.6, 2.9, 0.4); cadre(44.4, 49.4, 20.5, 2.9, 0.4); cadre(26.6, 1.1, 20.5, 2.9, 0.4); cadre(49.4, 1.1, 15.5, 2.9, 0.4); cadre(-1, 2.6, 14.4, 9.8, 0.4, 0.2); cadre(14.7, 43.2, 7.4, 5.8, 0.4, 0.2);
}
/* la carte et la plaque sont construites une seule fois, puis réutilisées d'un montage à l'autre */
const GARDE = {};
function garde(nom, c, fait) {
  const G = GARDE[nom]; if (G && !G.g.parent) { c.g.add(G.g); Object.keys(G.c).forEach(k => { c[k] = G.c[k]; }); c.terms = Object.assign({}, G.c.terms); if (G.touche) { G.touche.userData.part = c.p && c.p.id; if (c.hit) c.hit.push(G.touche); } return c; }
  const q = { g: new T.Group(), terms: {}, p: c.p }; fait(q); q.g.userData.garde = 1; c.g.add(q.g); const { g, p, ...reste } = q; void g; void p; if (!G) GARDE[nom] = { g: q.g, c: reste, touche: q.rst }; Object.assign(c, reste); c.terms = Object.assign({}, q.terms); if (q.rst) { q.rst.userData.part = c.p && c.p.id; q.rst.userData.key = 'reset'; if (c.hit) c.hit.push(q.rst); } return c;
}
const uno = c => garde('uno', c, faitUno), plaque = c => garde('plaque', c, faitPlaque), plaque2 = c => garde('plaque2', c, faitPlaque);
let TEX = null;
function faitUno(c) {
  const g = c.g, y0 = 0.1, e = mm(1.6), Y = y0 + e, zone = c.zone = {}, zg = n => { const q = new T.Group(); q.userData.zone = n; g.add(q); zone[n] = q; return q; }, mob = matchMedia('(max-width: 760px)').matches;
  if (!TEX) { const w = mob ? 1536 : 2048; TEX = canvas(w, Math.round(w * 53.34 / 68.58), circuit); TEX.keep = 1; TEX.repeat.set(1 / 68.58, 1 / 53.34); }
  /* circuit imprimé découpé, percé */
  const s = new T.Shape(); BORD.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); TROUS.forEach(([x, y]) => { const h = new T.Path(); h.absarc(x, y, 1.6, 0, 2 * PI, true); s.holes.push(h); });
  const geo = new T.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false, curveSegments: 20 }); geo.scale(K, K, K); geo.rotateX(-PI / 2); geo.translate(-34.29 * K, 0, 26.67 * K); mk(g, geo, [M('#CFCFCF', 0.5, 0, 0.12, { map: TEX }), M('#B9AA7E', 0.7, 0, 0.1)], 0, y0, 0);
  serie(g, new T.CylinderGeometry(0.05, 0.05, y0, 8), ALU(), Object.values(PINS).map(([x, y]) => [X(x), y0 / 2, Z(y)]));

  /* connecteurs femelles : 8,5 mm de haut, un trou par broche */
  const H = mm(8.5), trou = [], mt = [], con = (n, l) => { const q = zg(n), [x0, y] = PINS[l[0]], L = l.length * 2.54; pave(q, mm(L) - 0.01, H, mm(2.5), NOIR(), X(x0 + (l.length - 1) * 1.27), Y, Z(y), 0.02); l.forEach(k => { const [a, b] = PINS[k]; trou.push([X(a), Y + H + 0.002, Z(b)]); mt.push([X(a), Y + H - 0.03, Z(b)]); if (k !== 'NC') c.terms[k] = new V3(X(a), Y + H, Z(b)); }); return q; };
  con('haut', HAUT); con('haut2', HAUT2); con('power', BAS); con('analog', BAS2);
  serie(g, new T.PlaneGeometry(mm(1.75), mm(1.75)).rotateX(-PI / 2), M('#39424C', 0.7, 0, 0.3), trou, 0); serie(g, new T.PlaneGeometry(mm(1.05), mm(1.05)).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#07090B' }), trou.map(([x, y, z]) => [x, y + 0.003, z]), 0);

  /* prise USB-B : coque en métal pliée, ouverture à gauche */
  { const q = zg('usb'), w = mm(16.3), h = mm(10.9), d = mm(12), x = X(1.8), z = Z(38.1), coq = ALU(); pave(q, w, h, d, coq, x, Y, z, 0.035); const L = x - w / 2; box(q, 0.03, h * 0.78, d * 0.78, M('#3B434C', 0.5, 0.2, 0.4), L - 0.004, Y + h * 0.11, z); box(q, 0.05, h * 0.42, d * 0.42, M('#F2F4F6', 0.5), L - 0.008, Y + h * 0.24, z);
    const tr = M('#8E97A2', 0.45, 0.7, 0.8); [-0.26, 0.26].forEach(a => { box(q, w * 0.42, 0.012, 0.04, tr, x - w * 0.12, Y + h - 0.002, z + a * d); box(q, 0.04, 0.012, d * 0.16, tr, x + w * 0.09, Y + h - 0.002, z + a * d * 1.3); box(q, w * 0.4, 0.04, 0.012, tr, x - w * 0.1, Y + h * (0.5 + a), z + d / 2 - 0.002); }); box(q, w * 0.04, 0.012, d * 0.9, tr, x + w * 0.32, Y + h - 0.002, z); }
  /* prise d'alimentation ronde */
  { const q = zg('jack'), h = mm(10.8), d = mm(9), x = X(5.7), z = Z(7.5); pave(q, mm(14.3), h, d, NOIR(), x, Y, z, 0.05); const f = X(5.7 - 7.15), a = new T.Mesh(new T.RingGeometry(mm(1.1), mm(3.2), 32), M('#0A0D10', 0.8)); a.rotation.y = -PI / 2; a.position.set(f - 0.004, Y + h * 0.55, z); q.add(a); const an = mk(q, new T.TorusGeometry(mm(3.3), 0.03, 8, 36), M('#434D58', 0.5)); an.rotation.y = PI / 2; an.position.set(f - 0.004, Y + h * 0.55, z); const p = mk(q, new T.CylinderGeometry(mm(1), mm(1), 0.16, 16), ALU()); p.rotation.z = PI / 2; p.position.set(f - 0.02, Y + h * 0.55, z); pave(q, mm(3.2), h * 0.93, d * 0.98, NOIR2(), X(12.2), Y, z, 0.03); }
  /* deux condensateurs */
  { const q = zg('cap'); [[18.5, 9.1], [25.6, 9.1]].forEach(([x, y]) => { pave(q, mm(6.7), mm(1), mm(6.7), NOIR(), X(x), Y, Z(y), 0.02); cyl(q, mm(3.15), mm(6.8), ALU(), X(x), Y + mm(0.9), Z(y), undefined, 36); dessus(q, mm(6.2), mm(6.2), X(x), Y + mm(7.72), Z(y), k => { const r = mm(3.02); k.fillStyle = '#DDE2E8'; k.beginPath(); k.arc(0, 0, r, 0, 7); k.fill(); k.fillStyle = '#1D232A'; k.beginPath(); k.arc(0, 0, r, PI * 0.72, PI * 1.28); k.fill(); ecrit(k, '47', 0.05, -0.09, 0.2, '#20262C'); ecrit(k, '25V', 0.06, 0.11, 0.16, '#20262C'); }, 220); }); }
  /* quartz 16 MHz */
  { const q = zg('quartz'), a = mm(3.4), b = mm(2.3), f = new T.Shape(); f.absarc(a, 0, b, -PI / 2, PI / 2, false); f.absarc(-a, 0, b, PI / 2, PI * 1.5, false); const u = new T.ExtrudeGeometry(f, { depth: mm(2.6), bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 18 }); u.rotateX(-PI / 2); mk(q, u, ALU(), X(19), Y + 0.05, Z(26.4)); dessus(q, 1.1, 0.4, X(19), Y + 0.05 + mm(2.6) + 0.055, Z(26.4), k => ecrit(k, '16.000', 0, 0, 0.2, '#4A5560'), 200); }
  /* puce USB ATmega16U2, pattes sur les quatre côtés */
  { const q = zg('usbchip'), x = X(20.1), z = Z(34.7), l = mm(5.2), P = []; for (let i = 0; i < 8; i++) { const a = (i - 3.5) * mm(0.6); P.push([x + a, Y + 0.02, z - l / 2 - 0.045, 0.035, 0.03, 0.09], [x + a, Y + 0.02, z + l / 2 + 0.045, 0.035, 0.03, 0.09], [x - l / 2 - 0.045, Y + 0.02, z + a, 0.09, 0.03, 0.035], [x + l / 2 + 0.045, Y + 0.02, z + a, 0.09, 0.03, 0.035]); } pave(q, l, mm(1.2), l, NOIR(), x, Y + 0.015, z, 0.025); serie(q, CUBE, ALU(), P, 0); dessus(q, l * 0.9, l * 0.9, x, Y + 0.02 + mm(1.2), z, k => { k.fillStyle = '#59646F'; k.beginPath(); k.arc(-0.21, 0.21, 0.03, 0, 7); k.fill(); ecrit(k, '16U2', 0, -0.02, 0.16, '#B9C3CC'); }, 200); }
  /* microcontrôleur ATmega328P sur son support */
  { const q = zg('mcu'), x = X(46.3), z = Z(16.5), L = mm(35.4), P = []; pave(q, L + 0.12, mm(3.6), mm(10), NOIR2(), x, Y, z, 0.03); const yc = Y + mm(3.7), hc = mm(3.4), d = mm(6.7); pave(q, L, hc, d, NOIR(), x, yc, z, 0.035); for (let i = 0; i < 14; i++) { const a = X(46.3 + (i - 6.5) * 2.54); for (const s of [-1, 1]) P.push([a, yc + hc * 0.4, z + s * (d / 2 + 0.035), 0.14, 0.05, 0.1], [a, yc + hc * 0.05, z + s * (d / 2 + 0.08), 0.11, hc * 0.75, 0.04]); } serie(q, CUBE, ALU(), P); const en = cyl(q, mm(1.2), 0.02, M('#0B0E11', 0.8), x + L / 2 - 0.01, yc + hc - 0.012, z); void en; dessus(q, L * 0.96, d * 0.92, x, yc + hc + 0.004, z, k => { ecrit(k, 'ATMEGA328P-PU', -0.12, 0, 0.29, '#C9D2DA'); k.fillStyle = '#6A7682'; k.beginPath(); k.arc(L / 2 - 0.34, -d / 2 + 0.2, 0.05, 0, 7); k.fill(); }, 150); }
  /* régulateur (languette à gauche), diode, fusible, petites puces */
  { const q = zg('reg'), x = X(7.9), z = Z(17.5); pave(q, mm(3.6), mm(1.7), mm(6.5), NOIR(), x, Y + 0.02, z, 0.025); box(q, mm(1.8), 0.05, mm(3.2), ALU(), x - mm(2.6), Y, z); [-2.3, 0, 2.3].forEach(a => box(q, mm(1.8), 0.05, mm(0.75), ALU(), x + mm(2.6), Y, z + mm(a))); const e = dessus(q, 0.7, 0.36, x, Y + 0.03 + mm(1.7), z, k => ecrit(k, '5.0', 0, 0, 0.2, '#9AA6B1'), 160); e.rotation.z = PI / 2; }
  { const q = zg('fusible'); pave(q, mm(3.2), mm(1), mm(4.6), M('#3B5A34', 0.6), X(4.1), Y, Z(26.6), 0.02); [-1, 1].forEach(a => box(q, mm(3.2), mm(1.06), mm(0.7), ALU(), X(4.1), Y, Z(26.6 + a * 2.1))); }
  pave(g, mm(4.4), mm(2.1), mm(2.9), NOIR(), X(21.5), Y, Z(3), 0.03); box(g, mm(0.6), 0.006, mm(2.7), M('#D7DDE3', 0.6), X(20.1), Y + mm(2.1), Z(3)); [-1, 1].forEach(a => box(g, mm(0.9), 0.05, mm(1.8), ALU(), X(21.5 + a * 2.5), Y, Z(3)));
  { const P = [], ci = (x, y, w, h, n, pas) => { pave(g, mm(w), mm(1.1), mm(h), NOIR(), X(x), Y + 0.015, Z(y), 0.02); for (let i = 0; i < n; i++) for (const c of [-1, 1]) P.push([X(x) + c * mm(w / 2 + 0.45), Y + 0.02, Z(y) + (i - (n - 1) / 2) * mm(pas), mm(0.9), 0.035, mm(0.36)]); }; ci(19.2, 20.3, 3, 3, 4, 0.65); ci(22, 15.3, 1.7, 2.9, 3, 0.95); ci(8.4, 26.6, 1.4, 2.6, 2, 1.3); serie(g, CUBE, ALU(), P, 0); }
  box(g, mm(3.2), mm(1), mm(1.3), M('#C9B27C', 0.5), X(41), Y, Z(25)); [-1.2, 0, 1.2].forEach(a => box(g, mm(0.5), mm(1.05), mm(1.36), ALU(), X(41 + a), Y, Z(25)));
  /* petits composants : résistances noires, condensateurs beiges, bouts métalliques */
  { const R = [[28, 39.4, 1], [28, 44.6], [12.7, 36.8, 1], [12.7, 41.9], [12.1, 29.9], [28, 24, 1], [28, 31.5], [58.3, 33.8, 1], [59.3, 24.6], [44.2, 10.6], [33.4, 25.2], [13.2, 46.1, 1]], C = [[16, 29.7], [19.1, 29.7], [22.2, 29.7], [18.5, 15.5, 1], [25.5, 15.5, 1], [41, 22.9], [45.5, 23], [28, 29.8], [12.7, 39.4], [12.7, 33.6], [39, 8.2], [31, 27.2, 1]], bo = [], co = L => L.map(([x, y, r]) => { const w = 1.05, a = r ? 0 : w, b = r ? w : 0; bo.push([X(x - a), Y + 0.045, Z(y - b), r ? mm(1.3) : mm(0.55), 0.09, r ? mm(0.55) : mm(1.3)], [X(x + a), Y + 0.045, Z(y + b), r ? mm(1.3) : mm(0.55), 0.09, r ? mm(0.55) : mm(1.3)]); return [X(x), Y + 0.05, Z(y), r ? mm(1.3) : mm(1.6), 0.1, r ? mm(1.6) : mm(1.3)]; }); serie(g, CUBE, NOIR(), co(R), 0); serie(g, CUBE, M('#B08D62', 0.6), co(C), 0); serie(g, CUBE, ALU(), bo, 0); }
  /* barrettes ICSP : six pointes dorées */
  { const q = zg('icsp'), P = [], f = (x, y, v) => { pave(q, mm(v ? 5 : 7.6), mm(2.5), mm(v ? 7.6 : 5), NOIR(), X(x), Y, Z(y), 0.02); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) P.push([X(x + (v ? s * 1.27 : (i - 1) * 2.54)), Y + mm(4.3), Z(y + (v ? (i - 1) * 2.54 : s * 1.27)), 0.08, mm(8.6), 0.08]); }; f(18.4, 46.1); f(64.8, 27.9, 1); serie(q, CUBE, OR(), P); }
  /* bouton de remise à zéro : il se presse */
  { const q = zg('reset'), x = X(6.4), z = Z(49.2); pave(q, mm(6), mm(3.4), mm(6), ALU(), x, Y, z, 0.03); const b = cyl(q, mm(1.75), mm(1.5), M('#C8553D', 0.45, 0, 0.4), x, Y + mm(3.4), z); c.rst = b; b.userData.y = b.position.y; }
  /* quatre petites LED : ON, L, TX, RX */
  const led = (n, x, y, col) => { const q = zg(n), m = new T.MeshStandardMaterial({ color: '#F1EBD6', roughness: 0.4, emissive: col, emissiveIntensity: 0 }); box(q, mm(2.4), 0.05, mm(1.4), ALU(), X(x), Y, Z(y)); box(q, mm(1.3), 0.11, mm(1.3), m, X(x), Y, Z(y)); const s = new T.Sprite(new T.SpriteMaterial({ map: HP.glowTex(), color: col, transparent: true, opacity: 0, depthWrite: false, depthTest: false })); s.position.set(X(x), Y + 0.12, Z(y)); s.scale.setScalar(1.15); q.add(s); return v => { m.emissiveIntensity = v * 1.6; s.material.opacity = Math.min(0.95, v * 0.95); }; };
  const on = led('on', 58.3, 36.7, '#22E06B'), l = led('l', 28, 42.1, '#FFB21A'), tx = led('tx', 28, 36.7, '#FFC94A'), rx = led('rx', 28, 34.3, '#FFC94A'); let up = 0;
  c.Y = Y; c.H = H; c.led = { tx, rx, l, on };
  c.up = (p, S, dt) => { on(S.power ? 0.55 : 0); l((p.led || 0) * 0.95); const a = p.envoi ? Math.sin(p.envoi * 38) > 0 : 0, b = S.power && p.act && S.t - (p.act[1] === undefined ? -9 : p.act[1]) < 0.06; tx(a || b ? 0.8 : 0); rx(p.envoi ? (a ? 0 : 0.8) : 0); up = p.down ? 1 : 0; c.rst.position.y += (c.rst.userData.y - up * 0.08 - c.rst.position.y) * Math.min(1, dt * 30); };
  return c;
}

/* ------------------------------------------------------------ plaque d'essai de 400 points : 30 colonnes, rangées a à j, 4 rails */
const RANG = { a: 5.5, b: 4.5, c: 3.5, d: 2.5, e: 1.5, f: -1.5, g: -2.5, h: -3.5, i: -4.5, j: -5.5 }, RAIL = { 'p1': 8.4, 'n1': 9.4, 'p2': -9.4, 'n2': -8.4 }, HB = 8.6 * K;
/* « e10 » → position ; rails : « +b7 » (bas), « -h7 » (haut), trou 1 à 25 */
function trou(h) {
  h = h.toLowerCase(); let m = /^([a-j])(\d+)$/.exec(h); if (m && +m[2] >= 1 && +m[2] <= 30) return new V3((+m[2] - 15.5) * PAS, HB, RANG[m[1]] * PAS);
  m = /^([+-])([bh])(\d+)$/.exec(h); if (m && +m[3] >= 1 && +m[3] <= 25) { const n = +m[3] - 1; return new V3((n + Math.floor(n / 5) - 14) * PAS, HB, RAIL[(m[1] === '+' ? 'p' : 'n') + (m[2] === 'b' ? 1 : 2)] * PAS); }
  return null;
}
/* point touché → trou le plus proche */
function plusProche(x, z) {
  const c = Math.round(x / PAS + 15.5), r = z / PAS; let b = null, d = 9; for (const k in RANG) { const q = Math.abs(RANG[k] - r); if (q < d) { d = q; b = k; } } for (const k in RAIL) { const q = Math.abs(RAIL[k] - r); if (q < d) { d = q; b = k; } }
  if (d > 0.9) return null; if (RANG[b] !== undefined) return c >= 1 && c <= 30 ? b + c : null; const n = Math.round(x / PAS + 14), i = n % 6 === 5 ? n - (x / PAS + 14 < n ? 1 : -1) : n, q = i - Math.floor(i / 6) + 1; return i >= 0 && q >= 1 && q <= 25 ? (b[0] === 'p' ? '+' : '-') + (b[1] === '1' ? 'b' : 'h') + q : null;
}
let TPL = null;
function faitPlaque(c) {
  const g = c.g, W = 82.5 * K, D = 54.6 * K, r = mm(1.6), f = new T.Shape(), hz = D / 2, G = mm(1.55), pr = mm(4.2), b = 0.05;
  /* profil : bords cassés, sillon central, deux fines rainures le long des rails */
  [[-hz, 0], [hz, 0], [hz, HB - b], [hz - b, HB], [mm(18.4) + 0.03, HB], [mm(18.4), HB - 0.05], [mm(18.4) - 0.03, HB], [G + 0.03, HB], [G, HB - 0.03], [G, HB - pr], [-G, HB - pr], [-G, HB - 0.03], [-G - 0.03, HB], [-mm(18.4) + 0.03, HB], [-mm(18.4), HB - 0.05], [-mm(18.4) - 0.03, HB], [-hz + b, HB], [-hz, HB - b]].forEach(([z, y], i) => i ? f.lineTo(z, y) : f.moveTo(z, y)); void r;
  const geo = new T.ExtrudeGeometry(f, { depth: W, bevelEnabled: false }); geo.rotateY(PI / 2); geo.translate(-W / 2, 0, 0); mk(g, geo, M('#DBD6CA', 0.55, 0, 0.1));
  if (!TPL) { const mob = matchMedia('(max-width: 760px)').matches, w = mob ? 1536 : 2048; TPL = canvas(w, Math.round(w * D / W), (k, A, B) => {
    const s = A / W; k.scale(s, s); k.translate(W / 2, D / 2); const col = { r: '#D8433A', b: '#2F6FD6', t: '#7A8088' };
    const un = (x, z) => { const a = 0.098, i = 0.062; k.fillStyle = '#D5D1C6'; k.fillRect(x - a, z - a, a * 2, a * 2); k.fillStyle = '#BDB8AC'; k.fillRect(x - a, z - a, a * 2, 0.03); k.fillRect(x - a, z - a, 0.03, a * 2); k.fillStyle = '#2A2E34'; k.fillRect(x - i, z - i, i * 2, i * 2); k.fillStyle = '#6E757E'; k.fillRect(x - i, z + i - 0.022, i * 2, 0.022); };
    for (let i = 1; i <= 30; i++) for (const q in RANG) { const p = trou(q + i); un(p.x, p.z); } for (let i = 1; i <= 25; i++) for (const q of ['+b', '-b', '+h', '-h']) { const p = trou(q + i); un(p.x, p.z); }
    for (const q in RANG) [-15.75, 15.75].forEach(a => ecrit(k, q, a * PAS, RANG[q] * PAS, 0.24, col.t, 0, 'center', 600)); [1, 5, 10, 15, 20, 25, 30].forEach(i => [6.55, -6.55].forEach(a => ecrit(k, String(i), (i - 15.5) * PAS, a * PAS, 0.23, col.t, 0, 'center', 600)));
    for (const q in RAIL) { const p = q[0] === 'p', z = (RAIL[q] + (p ? -0.72 : 0.72)) * PAS; k.strokeStyle = p ? col.r : col.b; k.lineWidth = 0.035; k.beginPath(); k.moveTo(-14.6 * PAS, z); k.lineTo(14.6 * PAS, z); k.stroke(); [-15.6, 15.6].forEach(a => ecrit(k, p ? '+' : '−', a * PAS, RAIL[q] * PAS, 0.34, p ? col.r : col.b)); }
  }); TPL.keep = 1; TPL.anisotropy = 16; }
  const m = new T.MeshStandardMaterial({ map: TPL, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }), demi = hz - G; [1, -1].forEach(s => { const q = new T.PlaneGeometry(W, demi), uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, s > 0 ? uv.getY(i) * demi / D : 1 - (1 - uv.getY(i)) * demi / D); const o = new T.Mesh(q, m); o.rotation.x = -PI / 2; o.position.set(0, HB + 0.003, s * (G + demi / 2)); o.receiveShadow = true; g.add(o); });
  c.Y = HB; return c;
}
root.HubCarte = { K, PAS, X, Z, M, ALU, OR, NOIR, decor, uno, plaque, plaque2, trou, plusProche, PINS, HB, RANG, box, cyl, pave, mk, serie, dessus, ecrit, mm };
})(window);

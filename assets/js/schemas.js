/* Hub STEM4ALL · dessins des fiches composants : pattes nommées sur la photo, symbole électrique, plan de branchement · by TunBraille · Project STEM4ALL
   Tout est du SVG écrit ici, sans image copiée. Chaque fonction prend le type de la pièce et la langue (ar = vrai pour l'arabe).
   Les dessins gardent le sens de la vraie pièce : ils ne se retournent pas en arabe. */
(function (root) {
'use strict';
const H = root.HUB_PIECES || {}, IMGS = 'assets/img/pieces/';
const AR = /[\u0600-\u06FF]/, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* suite de lettres latines, de chiffres et d'unités : « 5 V », « A-IA », « 3 × 1,5 = 4,5 V » se lisent toujours de gauche à droite */
const RUN = /(?:[+−] ?(?=\d))?[A-Za-z0-9µΩτβλρ°₀½²](?:[A-Za-z0-9µΩτβλρ°₀½².,:'’%×÷=+−*/<>~_ \u00A0\u202F-]*[A-Za-z0-9µΩτβλρ°₀½²%])?(?:[+−]{1,2}(?![A-Za-z0-9]))?/g;
/* un nom arabe est isolé : le (+) reste du bon côté */
const iso = s => AR.test(s) ? '\u2067' + String(s).replace(RUN, '\u2066$&\u2069') + '\u2069' : s;
/* texte d'une fiche en HTML : {formule} et, en arabe, chaque suite latine gardent leur sens de lecture.
   Un nombre reste avec son unité, un signe double avec le mot qui le précède, une formule avec sa ponctuation. */
const colle = (s, ar) => { s = String(s).replace(/(\d) (?=(?:%|V|mV|A|mA|µA|W|Ω|kΩ|MΩ|µF|nF|s|ms|µs|Hz|kHz|MHz|mm|cm|m|°C|Ko|Mo|bits?|octets?|LED)(?![A-Za-zµΩ]))/g, '$1\u00A0'); return ar ? s : s.replace(/ ([:;?!»%])/g, '\u00A0$1').replace(/« /g, '«\u00A0'); };
const mots = (s, ar) => {
  const suite = p => { if (!ar) return esc(p); let o = '', i = 0; p.replace(RUN, (m, k) => { o += esc(p.slice(i, k)) + `<bdi dir="ltr">${esc(m)}</bdi>`; i = k + m.length; return m; }); return o + esc(p.slice(i)); };
  return colle(s, ar).split(/([^\s{}]*\{[^{}]*\}[^\s{}]*)/).map(p => { const q = /^([^{]*)\{([^}]*)\}(.*)$/.exec(p); if (!q) return suite(p); const f = `<bdi class="fx" dir="ltr">${esc(q[2])}</bdi>`; return q[1] || q[3] ? `<span class="nw">${suite(q[1])}${f}${suite(q[3])}</span>` : f; }).join('');
};
const L = (v, ar) => Array.isArray(v) ? v[ar ? 1 : 0] : v;
let ctx, fam;
function larg(s, px, gras = 600) {
  if (typeof document === 'undefined') return s.length * px * 0.56;
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  fam = getComputedStyle(document.documentElement).getPropertyValue('--f-body') || 'sans-serif';
  ctx.font = `${gras} ${px}px ${fam}`; return ctx.measureText(s).width * 1.04;
}
const svg = (w, h, corps, dit, cl = '') => `<svg class="sch ${cl}" viewBox="0 0 ${w} ${Math.round(h)}" ${dit ? `role="img" aria-label="${esc(dit)}"` : 'aria-hidden="true"'}>${corps}</svg>`;
const txt = (x, y, s, o = {}) => `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.s ? ` style="font-size:${o.s}px"` : ''}>${esc(iso(s))}</text>`;
const tr = (d, c) => `<path class="${c}" d="${d}"/>`;

/* ------------------------------------------------------------ couleur de chaque patte : p rouge (+), n sombre (−), a, g, b, u signaux */
const TON = {
  led: { a: 'p', k: 'n' }, diode: { a: 'p', k: 'n' }, cap: { a: 'p', b: 'n' }, rgb: { r: 'p', k: 'n', g: 'g', b: 'b' }, rgbmod: { r: 'p', g: 'g', b: 'b', gnd: 'n' }, npn: { e: 'n', b: 'a', c: 'p' },
  servo: { gnd: 'n', vcc: 'p', sig: 'a' }, relay: { com: 'a', no: 'g', nc: 'b', in: 'u' }, ic595: { ds: 'b', sh: 'a', st: 'g', oe: 'n', mr: 'p', qa: 'u', q7s: 'u' }, bar8: { q0: 'g' }, lampe: { '+': 'a', '-': 'b' }, rfid: { sck: 'a', mosi: 'g', miso: 'u', sda: 'b', rst: 'a' }, joy: { x: 'a', y: 'b', sw: 'g' }, lcd: { sda: 'g', scl: 'a' }, rtc: { sda: 'g', scl: 'a' }, seg7: { a: 'a', b: 'g', c: 'b', d: 'u', e: 'a', f: 'g', g: 'b', dp: 'u', com: 'n' }, spdt: { hi: 'p', lo: 'n', out: 'a' },
  uno: { usb: 'u', alim: 'p' }, bread: { p: 'p', n: 'b', col: 'a', gap: 'g' }, tank: { pompe: 'p', entree: 'b', sortie: 'g' }, shifter: { hv: 'p', lv: 'a', gnd: 'n', hv1: 'b', lv1: 'g' }, l298: { '12v': 'p', gnd: 'n', '5v': 'a', ena: 'u', in1: 'g', in3: 'b', out1: 'g', out3: 'b' }
};
function ton(t, k) {
  const f = (TON[t] || {})[k]; if (f) return f;
  if (/^(\+|vcc|5v|12v|vdd|vmot|hv|hi|vbus|alim)$/.test(k)) return 'p'; if (/^(-|gnd|lo|com)$/.test(k)) return 'n';
  const s = Object.keys((H.P[t] || {}).p || {}).filter(q => !(TON[t] || {})[q] && !/^(\+|vcc|5v|12v|vdd|vmot|hv|hi|vbus|alim|-|gnd|lo|com)$/.test(q)); return ['a', 'b', 'g', 'u'][Math.max(0, s.indexOf(k)) % 4];
}

/* ------------------------------------------------------------ la photo avec le nom des pattes */
/* place des noms sans qu'ils se touchent ; null quand la ligne est trop courte */
function etale(E, W) {
  const n = E.length, s = i => (E[i].w + E[i + 1].w) / 2 + 7, a = E.map(e => e.x), b = a.slice();
  const av = v => { v[0] = Math.max(v[0], 3 + E[0].w / 2); for (let i = 1; i < n; i++) v[i] = Math.max(v[i], v[i - 1] + s(i - 1)); };
  const re = v => { v[n - 1] = Math.min(v[n - 1], W - 3 - E[n - 1].w / 2); for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], v[i + 1] - s(i)); };
  av(a); re(a); re(b); av(b);
  return a[0] < 2.5 + E[0].w / 2 || b[n - 1] > W - 2.5 - E[n - 1].w / 2 ? null : a.map((v, i) => (v + b[i]) / 2);
}
/* une ou plusieurs lignes de noms : le trait d'un nom plus bas passe entre les noms du dessus */
function rangs(Q, W) {
  Q.sort((a, b) => a.X - b.X);
  for (let n = 1; n <= Q.length; n++) {
    Q.forEach((q, i) => { q.r = i % n; q.via = []; q.cx = q.X; }); let ok = true;
    for (let r = 0; r < n && ok; r++) { const E = Q.filter(q => q.r >= r), v = etale(E.map(q => ({ x: q.cx, w: q.r === r ? q.w : 9 })), W); if (!v) { ok = false; break; } E.forEach((q, i) => { q.cx = v[i]; if (q.r > r) q.via.push(v[i]); }); }
    if (ok) return n;
  }
  return Q.length;
}
function photo(t, ar) {
  const I = (H.IMG || {})[t], P = H.P[t] && H.P[t].p; if (!I || !P) return '';
  const W = 380, fs = 15.5, lh = 25, N = Object.keys(P).filter(k => I[2][k]).map(k => { const s = P[k][ar ? 1 : 0]; return { k, s, w: larg(s, fs) + 4, q: I[2][k], c: ton(t, k) }; }), de = z => N.filter(n => n.q[2] === z);
  const ml = de('l').length ? Math.max(...de('l').map(n => n.w)) + 24 : 8, mr = de('r').length ? Math.max(...de('r').map(n => n.w)) + 24 : 8, k = Math.min((W - ml - mr) / I[0], 236 / I[1]), iw = I[0] * k, ih = I[1] * k, ix = ml + (W - ml - mr - iw) / 2;
  N.forEach(n => { n.X = ix + n.q[0] * k; }); const T = de('t'), B = de('b'), nt = T.length ? rangs(T, W) : 0, nb = B.length ? rangs(B, W) : 0, iy = 8 + (nt ? nt * lh + 16 : 0); let h = iy + ih + (nb ? 14 + nb * lh + 4 : 10), traits = '', noms = '', pts = '';
  const pose = (Q, y0, s) => Q.forEach(n => {
    const Y = iy + n.q[1] * k, p = [[n.X, Y]]; n.via.forEach((v, r) => p.push([v, y0 + s * r * lh], [v, y0 + s * (r + 1) * lh])); const y = y0 + s * n.r * lh; p.push([n.cx, y + s * 3]);
    traits += tr('M' + p.map(a => a.map(v => +v.toFixed(1)).join(' ')).join('L'), 'lt0') + tr('M' + p.map(a => a.map(v => +v.toFixed(1)).join(' ')).join('L'), 'lt ' + n.c); noms += txt(n.cx, s > 0 ? y + 18 : y - 7, n.s, { a: 'middle' }); pts += `<circle class="pt ${n.c}" cx="${n.X.toFixed(1)}" cy="${Y.toFixed(1)}" r="4.6"/>`;
  });
  pose(B, iy + ih + 14, 1); pose(T, iy - 14, -1);
  [['l', ml - 14, 'end', 1], ['r', W - mr + 14, 'start', -1]].forEach(([z, x, a, s]) => { const Q = de(z).sort((u, v) => u.q[1] - v.q[1]); if (!Q.length) return; const v = etale(Q.map(n => ({ x: n.q[1] * k, w: 20 })), Math.max(ih, Q.length * 27 + 6)) || Q.map((n, i) => i * 27 + 13);
    Q.forEach((n, i) => { const Y = iy + n.q[1] * k, y = iy + v[i], d = `M${n.X.toFixed(1)} ${Y.toFixed(1)}L${(x + s * 5).toFixed(1)} ${y.toFixed(1)}`; h = Math.max(h, y + 16); traits += tr(d, 'lt0') + tr(d, 'lt ' + n.c); noms += txt(x, y + 5, n.s, { a }); pts += `<circle class="pt ${n.c}" cx="${n.X.toFixed(1)}" cy="${Y.toFixed(1)}" r="4.6"/>`; }); });
  return svg(W, h, `<image href="${IMGS}${t}.webp" x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}"/>${traits}${pts}${noms}`, (ar ? 'صورة القطعة مع أسماء أطرافها: ' : 'Photo de la pièce avec le nom de ses pattes : ') + N.map(n => n.s).join(ar ? '، ' : ', '), 'ph');
}
const vignette = (t, cl = '') => { const I = (H.IMG || {})[t]; if (!I) return ''; const k = Math.min(1, 240 / I[0], 180 / I[1]); return `<img class="vg ${cl}" src="${IMGS}${t}-s.webp" width="${Math.round(I[0] * k)}" height="${Math.round(I[1] * k)}" alt="" loading="lazy" decoding="async">`; };

/* ------------------------------------------------------------ symboles électriques (norme IEC 60617) */
const fil = (...p) => tr('M' + p.map(a => a.join(' ')).join('L'), 'o'), boite = (x, y, w, h, c = 'f') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`, rond = (x, y, r, c = 'f') => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`, noeud = (x, y) => rond(x, y, 4, 'k');
const fleche = (x, y, X, Y, c = 'o') => { const a = Math.atan2(Y - y, X - x), q = d => `${(X - 9 * Math.cos(a + d)).toFixed(1)} ${(Y - 9 * Math.sin(a + d)).toFixed(1)}`; return tr(`M${x} ${y}L${X} ${Y}M${q(0.5)}L${X} ${Y}L${q(-0.5)}`, c); };
const tri = (x, y, s = 1) => tr(`M${x - 20 * s} ${y - 18}V${y + 18}L${x + 20 * s} ${y}Z`, 'f') + fil([x + 20 * s, y - 18], [x + 20 * s, y + 18]);
const porteD = (x, y, bulle) => tr(`M${x} ${y}H${x + 22}A22 22 0 0 1 ${x + 22} ${y + 44}H${x}Z`, 'f') + (bulle ? rond(x + 49, y + 22, 5) : '');
const deuxNormes = (a, b) => ({ w: 340, h: 118, d: a + b, x: [[85, 112, ['en Europe', 'في أوروبا']], [255, 112, ['aux États-Unis', 'في الولايات المتحدة']]] });
const SY = {
  battery: { h: 96, d: fil([60, 48], [143, 48]) + fil([143, 24], [143, 72]) + `<path class="o gros" d="M157 36V60"/>` + fil([157, 48], [240, 48]), n: { '+': [104, 38], '-': [196, 38] } },
  res: deuxNormes(fil([20, 50], [50, 50]) + boite(50, 37, 70, 26) + fil([120, 50], [150, 50]), fil([190, 50], [220, 50], [226, 37], [238, 63], [250, 37], [262, 63], [274, 37], [286, 63], [292, 50], [320, 50])),
  led: { h: 112, d: fil([60, 66], [130, 66]) + tri(150, 66) + fil([170, 66], [240, 66]) + fleche(160, 36, 178, 16) + fleche(174, 42, 192, 22), n: { a: [122, 56, 'end'], k: [180, 56, 'start'] } },
  diode: { h: 88, d: fil([60, 52], [130, 52]) + tri(150, 52) + fil([170, 52], [240, 52]), n: { a: [122, 42, 'end'], k: [180, 42, 'start'] } },
  rgb: { w: 334, h: 150, d: [30, 76, 122].map(y => fil([84, y], [130, y]) + tri(150, y) + fil([170, y], [206, y]) + fleche(182, y - 14, 194, y - 26)).join('') + fil([206, 30], [206, 122]) + fil([206, 76], [232, 76]) + noeud(206, 76), n: { r: [78, 35, 'end'], g: [78, 81, 'end'], b: [78, 127, 'end'], k: [238, 81, 'start'] } },
  cap: { h: 96, d: fil([60, 52], [144, 52]) + fil([144, 28], [144, 76]) + fil([156, 28], [156, 76]) + fil([156, 52], [240, 52]) + fil([126, 30], [136, 30]) + fil([131, 25], [131, 35]), n: { a: [134, 74, 'end'], b: [166, 74, 'start'] } },
  npn: { w: 326, dx: 22, h: 146, d: rond(152, 72, 46, 'q') + fil([64, 72], [134, 72]) + `<path class="o gros" d="M134 46V98"/>` + fil([134, 60], [172, 38], [172, 12]) + fil([134, 84], [172, 106], [172, 134]) + fleche(148, 92, 168, 103.6), n: { b: [58, 77, 'end'], c: [182, 22, 'start'], e: [182, 134, 'start'] } },
  button: { h: 92, d: fil([60, 66], [122, 66]) + fil([178, 66], [240, 66]) + rond(126, 66, 4) + rond(174, 66, 4) + fil([118, 48], [182, 48]) + fil([150, 48], [150, 24]) + fil([138, 24], [162, 24]), n: { a: [88, 86], b: [212, 86] } },
  switch: { h: 92, d: fil([60, 58], [122, 58]) + fil([178, 58], [240, 58]) + rond(126, 58, 4) + rond(174, 58, 4) + fil([129, 55], [172, 30]), n: { a: [88, 80], b: [212, 80] } },
  spdt: { h: 112, d: fil([60, 56], [118, 56]) + rond(122, 56, 4) + fil([125, 53], [176, 30]) + rond(180, 28, 4) + rond(180, 84, 4) + fil([184, 28], [228, 28]) + fil([184, 84], [228, 84]), n: { out: [88, 46], hi: [234, 33, 'start'], lo: [234, 89, 'start'] } },
  pot: { h: 116, d: fil([60, 72], [112, 72]) + boite(112, 59, 76, 26) + fil([188, 72], [240, 72]) + fleche(150, 16, 150, 57), n: { a: [80, 104], w: [160, 24, 'start'], b: [220, 104] } },
  ldr: { h: 112, d: fil([60, 72], [112, 72]) + boite(112, 59, 76, 26) + fil([188, 72], [240, 72]) + fleche(108, 18, 130, 48) + fleche(128, 14, 150, 44), n: { a: [84, 100], b: [216, 100] } },
  ntc: { h: 104, d: fil([60, 50], [112, 50]) + boite(112, 37, 76, 26) + fil([188, 50], [240, 50]) + fil([104, 82], [124, 82], [180, 18]), n: { a: [106, 40, 'end'], b: [194, 40, 'start'] }, x: [[206, 86, '−t°']] },
  fsr: { h: 104, d: fil([60, 50], [112, 50]) + boite(112, 37, 76, 26) + fil([188, 50], [240, 50]) + fil([104, 82], [124, 82], [180, 18]), n: { a: [106, 40, 'end'], b: [194, 40, 'start'] }, x: [[206, 86, 'F']] },
  motor: { h: 92, d: fil([60, 46], [122, 46]) + rond(150, 46, 28) + fil([178, 46], [240, 46]), n: { '+': [88, 36], '-': [212, 36] }, x: [[150, 53, 'M', 21]] },
  buzzer: { h: 106, d: tr('M120 58A30 30 0 0 1 180 58Z', 'f') + fil([138, 58], [138, 78], [60, 78]) + fil([162, 58], [162, 78], [240, 78]), n: { '+': [142, 98, 'end'], '-': [158, 98, 'start'] } },
  reed: { h: 88, d: fil([60, 46], [118, 46], [160, 38]) + fil([240, 46], [182, 46], [142, 50]) + `<rect class="q" x="100" y="22" width="100" height="48" rx="24"/>`, n: { a: [94, 36, 'end'], b: [206, 36, 'start'] } },
  meter: { w: 340, h: 104, d: [60, 170, 280].map(x => fil([x - 46, 40], [x - 24, 40]) + rond(x, 40, 24) + fil([x + 24, 40], [x + 46, 40])).join(''), x: [[60, 47, 'V', 20], [170, 47, 'A', 20], [280, 47, 'Ω', 20], [60, 92, ['voltmètre', 'مقياس الجهد']], [170, 92, ['ampèremètre', 'مقياس التيار']], [280, 92, ['ohmmètre', 'مقياس المقاومة']]] },
  opamp: { h: 150, d: tr('M108 22V126L200 74Z', 'f') + fil([66, 50], [108, 50]) + fil([66, 98], [108, 98]) + fil([200, 74], [240, 74]) + fil([154, 48], [154, 14]) + fil([154, 100], [154, 136]) + fil([116, 50], [126, 50]) + fil([116, 98], [126, 98]) + fil([121, 93], [121, 103]), n: { 'in-': [62, 55, 'end'], 'in+': [62, 103, 'end'], out: [206, 64, 'start'], vcc: [162, 22, 'start'], gnd: [162, 140, 'start'] }, w: 330, dx: 18 },
  gate: deuxNormes(fil([24, 40], [58, 40]) + fil([24, 64], [58, 64]) + boite(58, 26, 52, 52) + fil([110, 52], [146, 52]) + txt(84, 58, '&', { a: 'middle', s: 20 }), fil([194, 40], [230, 40]) + fil([194, 64], [230, 64]) + porteD(230, 30) + fil([274, 52], [316, 52])),
  latch: { w: 340, h: 172, d: porteD(140, 18, 1) + porteD(140, 104, 1) + fil([70, 28], [140, 28]) + fil([70, 138], [140, 138]) + fil([194, 40], [250, 40]) + fil([194, 126], [250, 126]) + fil([232, 40], [232, 66], [112, 96], [112, 114], [140, 114]) + fil([214, 126], [214, 96], [112, 70], [112, 52], [140, 52]) + noeud(232, 40) + noeud(214, 126), n: { '1A': [66, 33, 'end'], '2B': [66, 143, 'end'], '1Y': [256, 45, 'start'], '2Y': [268, 148] }, x: [[128, 23, '1', 13], [128, 47, '2', 13], [206, 33, '3', 13], [128, 109, '4', 13], [128, 156, '5', 13], [204, 119, '6', 13]] },
  lampe: { h: 92, d: fil([60, 46], [122, 46]) + rond(150, 46, 28) + fil([130.2, 26.2], [169.8, 65.8]) + fil([169.8, 26.2], [130.2, 65.8]) + fil([178, 46], [240, 46]), n: { '+': [88, 36], '-': [212, 36] } },
  relay: { w: 340, h: 138, d: fil([74, 14], [74, 42]) + boite(50, 42, 48, 48) + fil([74, 90], [74, 122]) + `<path class="q" stroke-dasharray="5 5" d="M98 66H196"/>` + fil([110, 118], [178, 118], [178, 100]) + rond(178, 96, 4) + fil([180, 92], [204, 44]) + rond(206, 34, 4) + fil([210, 34], [248, 34]) + rond(160, 34, 4) + fil([156, 34], [124, 34], [124, 14]), n: { com: [186, 124, 'start'], no: [254, 39, 'start'] }, x: [[74, 71, ['bobine', 'ملفّ'], 12.5], [142, 20, 'NC']] },
  psu12: { h: 106, d: boite(112, 18, 76, 68) + fil([112, 86], [188, 18]) + tr('M122 38q7 -10 14 0t14 0', 'o') + fil([152, 68], [178, 68]) + fil([152, 75], [178, 75]) + fil([60, 40], [112, 40]) + fil([60, 64], [112, 64]) + fil([188, 40], [240, 40]) + fil([188, 64], [240, 64]), n: { '+': [246, 45, 'start'], '-': [246, 69, 'start'] }, x: [[54, 57, '230 V', 0, 'end']], w: 340, dx: 10 },
  magnet: { h: 92, d: fil([60, 56], [102, 56]) + tr('M102 56a12 12 0 0 1 24 0a12 12 0 0 1 24 0a12 12 0 0 1 24 0a12 12 0 0 1 24 0', 'o') + fil([198, 56], [240, 56]) + fil([104, 30], [196, 30]) + fil([104, 24], [196, 24]), x: [[150, 82, ['bobine avec noyau de fer', 'ملفّ بنواة حديد']]] },
  t555: { w: 340, h: 176, d: boite(112, 34, 116, 108) + fil([72, 60], [112, 60]) + fil([72, 88], [112, 88]) + fil([72, 116], [112, 116]) + fil([228, 88], [268, 88]) + fil([146, 34], [146, 12]) + fil([194, 34], [194, 12]) + fil([170, 142], [170, 164]), x: [[66, 65, '7', 0, 'end'], [66, 93, '6', 0, 'end'], [66, 121, '2', 0, 'end'], [274, 93, '3', 0, 'start'], [138, 24, '8', 0, 'end'], [202, 24, '4', 0, 'start'], [178, 164, '1', 0, 'start'], [118, 65, 'DIS', 12.5, 'start'], [118, 93, 'THR', 12.5, 'start'], [118, 121, 'TRIG', 12.5, 'start'], [222, 93, 'OUT', 12.5, 'end'], [146, 50, 'VCC', 12.5], [200, 50, 'RST', 12.5], [170, 136, 'GND', 12.5]] }
};
function symbole(t, ar) {
  const s = SY[t]; if (!s) return ''; const w = s.w || 300, P = H.P[t].p; let g = s.d;
  for (const k in s.n || {}) { const [x, y, a] = s.n[k]; g += txt(x, y, P[k][ar ? 1 : 0].replace(/^\d+ ?: /, m => m.trim().replace(/ ?:$/, '') + '. '), { a: a || 'middle' }); }
  (s.x || []).forEach(([x, y, v, z, a]) => { g += txt(x, y, L(v, ar), { a: a || 'middle', s: z || 0 }); });
  if (s.dx) g = `<g transform="translate(${s.dx})">${g}</g>`;
  return svg(w, s.h, g, ar ? 'رمز القطعة في المخطّط الكهربائي' : 'Symbole de la pièce sur un schéma électrique', 'sy');
}

/* ------------------------------------------------------------ plan de branchement : patte → fil → où il va
   groupe : { n: titre, i: image de droite, l: son nom, r: lignes }   ligne : [patte ou nom, destination, éléments sur le fil, dérivation, élément vers la ligne d'après, couleur]
   élément : 'r:220 Ω' résistance · 'led' · 'm' moteur · 'd' diode · 'c:100 µF' condensateur · 'b' bouton */
const D = {
  '+': ['+ de la pile', '+ البطارية'], '-': ['− de la pile', '− البطارية'], '+m': ['+ du montage', '+ الدارة'], '-m': ['− du montage', '− الدارة'], '+5': ['+ 5 V à part', '+ 5 V مستقلّ'], '+12': ['+ 12 V', '+ 12 V'], '-12': ['− 12 V', '− 12 V'],
  x: ['une broche', 'منفذ'], x2: ['une autre broche', 'منفذ آخر'], '~': ['une broche PWM', 'منفذ PWM'], '~2': ['une autre PWM', 'منفذ PWM آخر'], g2: ['GND des deux', 'GND الاثنين']
};
const dest = k => Array.isArray(k) ? k : D[k] || (/^\d+$/.test(k) ? ['broche ' + k, 'المنفذ ' + k] : [k, k]);
const UNO = { i: 'uno', l: 'Arduino Uno' }, PILE = { i: 'battery', l: ['pile', 'البطارية'] }, ESP = { i: 'esp32', l: 'ESP32' }, V12 = { i: 'psu12', l: ['alimentation 12 V', 'تغذية 12 V'] }, V5 = { i: 'uno', l: ['Arduino et 5 V à part', 'Arduino و5 V مستقلّ'] };
const div = [Object.assign({ r: [['a', '5V'], ['b', 'A0', '', ['r:10 kΩ', 'GND']]] }, UNO)], mod = (r, c = UNO) => [Object.assign({ r: [['vcc', '5V'], ['gnd', 'GND']].concat(r) }, c)], del = ['r:220 Ω', 'led'];
const BR = {
  battery: [Object.assign({ r: [['+', '+m'], ['-', '-m']] }, { i: 'bread', l: ['ton montage', 'دارتك'] })],
  res: [Object.assign({ r: [['a', '+'], ['b', ['patte longue de la LED', 'الساق الطويلة للمصباح']]] }, PILE)],
  led: [Object.assign({ r: [['a', '+', ['r:220 Ω']], ['k', '-']] }, PILE)],
  rgb: [Object.assign({ r: [['r', '9', ['r:220 Ω']], ['g', '10', ['r:220 Ω']], ['b', '11', ['r:220 Ω']], ['k', 'GND']] }, UNO)],
  diode: [Object.assign({ n: ['Contre une pile à l’envers', 'ضد بطارية مقلوبة'], r: [['a', '+'], ['k', '+m']] }, PILE), { n: ['Sur un moteur', 'على محرّك'], i: 'motor', l: ['moteur', 'المحرّك'], r: [['k', ['fil + du moteur', 'سلك + للمحرّك'], '', null, '', 'p'], ['a', ['l’autre fil', 'السلك الآخر'], '', null, '', 'n']] }],
  cap: [Object.assign({ r: [['a', '+'], ['b', '-']] }, PILE)],
  npn: [Object.assign({ r: [['c', '+', ['m']], ['b', '9', ['r:1 kΩ']], ['e', 'GND']] }, UNO)],
  button: [Object.assign({ n: ['Avec une résistance de 10 kΩ : appuyé = HIGH', 'مع مقاومة 10 kΩ: عند الضغط HIGH'], r: [['a', '5V'], ['b', '2', '', ['r:10 kΩ', 'GND']]] }, UNO), Object.assign({ n: ['Avec INPUT_PULLUP : appuyé = LOW', 'مع INPUT_PULLUP: عند الضغط LOW'], r: [['a', '2'], ['b', 'GND']] }, UNO)],
  switch: [Object.assign({ r: [['a', '+'], ['b', '+m']] }, PILE)],
  pot: [Object.assign({ r: [['a', '5V'], ['w', 'A0'], ['b', 'GND']] }, UNO)],
  ldr: div, ntc: div, fsr: div,
  motor: [{ i: 'npn', l: ['transistor', 'الترانزستور'], r: [['+', '+', '', null, 'd'], ['-', ['collecteur (C)', 'المجمّع (C)']]] }],
  buzzer: [Object.assign({ r: [['+', '8'], ['-', 'GND']] }, UNO)],
  servo: [Object.assign({ r: [['gnd', 'GND'], ['vcc', '5V'], ['sig', '9']] }, UNO)],
  bread: [Object.assign({ r: [['p', '+'], ['n', '-']] }, PILE)],
  meter: [Object.assign({ n: ['Mesurer la tension d’une pile', 'قياس جهد بطارية'], r: [['+', '+'], ['-', '-']] }, PILE)],
  psu12: [{ i: 'l298', l: ['pilote du moteur', 'مشغّل المحرّك'], r: [['+', ['12V ou VMOT', '12V أو VMOT']], ['-', ['GND du pilote', 'GND المشغّل'], '', ['', ['GND de la carte', 'GND البطاقة']]]] }],
  ledmod: [Object.assign({ r: [['sig', '13'], ['gnd', 'GND']] }, UNO)],
  rgbmod: [Object.assign({ r: [['r', '9'], ['g', '10'], ['b', '11'], ['gnd', 'GND']] }, UNO)],
  ring: [Object.assign({ r: [['5v', '+5', '', null, 'c:1000 µF'], ['gnd', 'g2'], ['din', 'x', ['r:330 Ω']]] }, V5)],
  seg7: [Object.assign({ r: [[['a à g', 'من a إلى g'], ['7 broches', '7 منافذ'], ['r:330 Ω']], ['com', 'GND']] }, UNO)],
  oled: [Object.assign({ r: [['gnd', 'GND'], ['vcc', '5V'], ['scl', 'A5'], ['sda', 'A4']] }, UNO)],
  uln: [Object.assign({ r: [['in1', '8'], ['in2', '9'], ['in3', '10'], ['in4', '11'], ['+', '+5'], ['-', 'g2']] }, V5)],
  tank: [{ i: 'relay', l: ['relais', 'المرحّل'], r: [[['+ 12 V', '+ 12 V'], 'COM'], [['pompe, fil 1', 'المضخّة، السلك 1'], 'NO'], [['pompe, fil 2', 'المضخّة، السلك 2'], '-12']] }],
  magnet: [Object.assign({ r: [['vcc', '+5'], ['gnd', 'g2'], ['sig', 'x']] }, V5)],
  axis: [Object.assign({ r: [['end', 'x'], ['gnd', 'GND']] }, UNO)],
  sonar: mod([['trig', '9'], ['echo', '10']]),
  tmp36: mod([['out', 'A0']]), soil: mod([['out', 'A0']]), ldrmod: mod([['out', 'A0']]), potmod: mod([['out', 'A0']]), btnmod: mod([['out', '2']]), dht: mod([['data', '2']]), laser: mod([['out', 'x']]),
  reed: [Object.assign({ r: [['a', 'x'], ['b', 'GND']] }, UNO)],
  bt: mod([['tx', ['RX de la carte', 'RX البطاقة']], ['rx', ['TX de la carte', 'TX البطاقة'], ['r:1 kΩ'], ['r:2 kΩ', 'GND']]]),
  spdt: [{ i: 'gate', l: ['porte logique', 'البوابة المنطقية'], r: [['hi', '+'], ['out', ['entrée de la porte', 'مدخل البوابة']], ['lo', '-']] }],
  touch: [{ i: 'npn', l: ['1er transistor', 'الترانزستور الأول'], r: [['a', '+'], ['b', ['base (B)', 'القاعدة (B)'], ['r:1 kΩ']]] }],
  keys: [Object.assign({ r: [['k0', ['8 broches', '8 منافذ']], ['gnd', 'GND']] }, UNO)],
  pads: [Object.assign({ r: [['k0', ['GPIO 4, 13, 14…', 'GPIO 4, 13, 14…']]] }, ESP)],
  keypad: [Object.assign({ r: [['c1', ['3 broches', '3 منافذ']], ['r1', ['4 broches', '4 منافذ']]] }, UNO)],
  opamp: [Object.assign({ r: [['vcc', '+'], ['gnd', '-'], ['in+', ['le capteur', 'الحسّاس']], ['in-', ['la référence', 'المرجع']], ['out', '-', del]] }, PILE)],
  t555: [Object.assign({ r: [['vcc', '+'], ['rst', '+'], [['6 et 7', '6 و7'], '+', ['r:R'], ['c:C', '-']], ['trig', '+', ['r:10 kΩ'], ['b', '-']], ['out', '-', del], ['gnd', '-']] }, PILE)],
  gate: [Object.assign({ r: [['vcc', '+'], ['1A', ['interrupteur A', 'القاطع A']], ['1B', ['interrupteur B', 'القاطع B']], ['1Y', '-', del], ['gnd', '-']] }, PILE)],
  latch: [Object.assign({ r: [['vcc', '+'], ['1A', '+', ['r:10 kΩ'], ['b', '-']], ['2B', '+', ['r:10 kΩ'], ['b', '-']], ['1Y', ['patte 4', 'الدبّوس 4'], '', del.concat('-')], ['2Y', ['patte 2', 'الدبّوس 2']], ['gnd', '-']] }, PILE)],
  a4988: [Object.assign({ r: [['vmot', '+12', '', null, 'c:100 µF'], [['GND (moteur)', 'GND (المحرّك)'], '-12'], ['vdd', ['5V de la carte', '5V البطاقة']], ['step', 'x'], ['dir', 'x2'], [['RESET', 'RESET'], ['SLEEP', 'SLEEP']]] }, V12)],
  l9110: [Object.assign({ r: [['vcc', ['+ du moteur', '+ المحرّك']], ['gnd', 'g2'], ['ia', '~'], ['ib', '~2'], ['ma', ['moteur, fil 1', 'المحرّك، السلك 1']], ['mb', ['moteur, fil 2', 'المحرّك، السلك 2']]] }, UNO)],
  l9110d: [Object.assign({ r: [['vcc', ['+ des piles', '+ البطاريات']], ['gnd', 'g2'], ['aia', ['broches 5 et 6', 'المنفذان 5 و6']], ['bia', ['broches 9 et 10', 'المنفذان 9 و10']], ['ma1', ['moteur gauche', 'المحرّك الأيسر']], ['mb1', ['moteur droit', 'المحرّك الأيمن']]] }, UNO)],
  l298: [Object.assign({ r: [['12v', '+12'], ['gnd', 'g2'], ['in1', ['2 broches', 'منفذان']], ['in3', ['2 broches', 'منفذان']], ['ena', ['2 broches PWM', 'منفذا PWM']], ['out1', ['moteur A', 'المحرّك A']], ['out3', ['moteur B', 'المحرّك B']]] }, UNO)],
  lcd: [Object.assign({ r: [['gnd', 'GND'], ['vcc', '5V'], ['sda', 'A4'], ['scl', 'A5']] }, UNO)],
  rtc: [Object.assign({ r: [['gnd', 'GND'], ['vcc', '5V'], ['sda', 'A4'], ['scl', 'A5']] }, UNO)],
  joy: [Object.assign({ r: [['gnd', 'GND'], ['vcc', '5V'], ['x', 'A0'], ['y', 'A1'], ['sw', '2']] }, UNO)],
  pir: mod([['out', '2']]), ir: mod([['out', '7']]),
  rfid: [Object.assign({ r: [['vcc', ['3.3V', '3.3V']], ['gnd', 'GND'], ['sda', '10'], ['mosi', '11'], ['miso', '12'], ['sck', '13'], ['rst', '9']] }, UNO)],
  ic595: [Object.assign({ r: [['vcc', '5V'], ['mr', '5V'], ['gnd', 'GND'], ['oe', 'GND'], ['ds', '11'], ['sh', '13'], ['st', '10'], ['qa', 'GND', ['r:470 Ω', 'led']]] }, UNO)],
  bar8: [{ i: 'ic595', l: ['puce 74HC595', 'الشريحة 74HC595'], r: [['q0', ['Q0 à Q7', 'Q0 إلى Q7']], ['gnd', 'GND']] }],
  lampe: [Object.assign({ r: [['+', ['NO du relais', 'NO المرحّل']], ['-', '-'], [['COM du relais', 'COM المرحّل'], '+']] }, PILE)],
  relay: [Object.assign({ n: ['Côté carte', 'جهة البطاقة'], r: [['vcc', '5V'], ['gnd', 'GND'], ['in', 'x']] }, UNO), Object.assign({ n: ['Côté lampe de 12 V', 'جهة مصباح 12 V'], r: [['com', '+12'], ['no', ['fil + de la lampe', 'سلك + للمصباح']]] }, V12)],
  shifter: [{ i: 'esp32', l: ['Uno et ESP32', 'Uno وESP32'], r: [['hv', ['5V de l’Uno', '5V من Uno']], ['lv', ['3V3 de l’ESP32', '3V3 من ESP32']], ['gnd', 'g2'], [['HV1', 'HV1'], ['signal de 5 V', 'إشارة 5 V']], [['LV1', 'LV1'], ['broche ESP32', 'منفذ ESP32']]] }],
  signoboard: [Object.assign({ r: [[['ALIM +', 'ALIM +'], '5V'], [['ALIM −', 'ALIM −'], 'GND'], [['A (LED)', 'A (LED)'], '13']] }, UNO)],
  bluepill: [{ i: '', l: ['sonde ST-Link', 'مبرمج ST-Link'], r: [[['3.3', '3.3'], ['3.3V', '3.3V']], [['G', 'G'], 'GND'], [['SWDIO', 'SWDIO'], ['SWDIO', 'SWDIO']], [['SWCLK', 'SWCLK'], ['SWCLK', 'SWCLK']]] }]
};
/* éléments posés sur un fil horizontal, au milieu x */
const EL = {
  r: (x, y, v, c) => `<rect class="f ${c}" x="${x - 26}" y="${y - 9}" width="52" height="18" rx="3"/>` + txt(x, y - 15, v, { a: 'middle', s: 14 }),
  led: (x, y, v, c) => tr(`M${x - 11} ${y - 11}V${y + 11}L${x + 10} ${y}Z`, 'f ' + c) + tr(`M${x + 10} ${y - 11}V${y + 11}`, 'w ' + c) + txt(x, y - 16, 'LED', { a: 'middle', s: 14 }),
  m: (x, y, v, c) => rond(x, y, 15, 'f ' + c) + txt(x, y + 5.5, 'M', { a: 'middle' }),
  b: (x, y, v, c, ar) => `<rect class="bg" x="${x - 17}" y="${y - 6}" width="34" height="12"/>` + rond(x - 16, y, 3.5, 'f ' + c) + rond(x + 16, y, 3.5, 'f ' + c) + tr(`M${x - 20} ${y - 9}H${x + 20}M${x} ${y - 9}V${y - 16}`, 'w ' + c) + txt(x, y - 20, ar ? 'زر' : 'bouton', { a: 'middle', s: 13.5 }),
  c: (x, y, v, c) => `<rect class="bg" x="${x - 4}" y="${y - 6}" width="8" height="12"/>` + tr(`M${x - 5} ${y - 12}V${y + 12}M${x + 5} ${y - 12}V${y + 12}`, 'w ' + c) + txt(x, y - 17, v, { a: 'middle', s: 14 })
};
function plan(t, g, ar) {
  const W = 380, P = H.P[t].p, nom = k => Array.isArray(k) ? L(k, ar) : P[k] ? P[k][ar ? 1 : 0].replace(/^(\d+) ?: /, '$1. ') : k, fs = 15, R = []; let lw = 0, rw = 0;
  g.r.forEach(([a, b, el, dv, vt, co]) => {
    const A = nom(a), B = L(dest(b), ar), cb = /^(\+|5V|3V3|\+5|\+12|\+m)$/.test(b) ? 'p' : /^(-|GND|-12|-m|g2)$/.test(b) ? 'n' : '', ca = Array.isArray(a) ? '' : ton(t, a), c = co || (/^rgb/.test(t) && cb !== 'n') || (el && el.length > 1) ? co || ca : cb || (/[pn]/.test(ca) && !Array.isArray(b) && cb === '' ? 'a' : ca) || (/GND|−/.test(A) ? 'n' : /\+|^5V|3\.3|^12/.test(A) ? 'p' : ['a', 'b', 'g', 'u'][R.length % 4]);
    R.push({ A, B, c, el: el || [], vt }); lw = Math.max(lw, larg(A, fs)); rw = Math.max(rw, larg(B, fs));
    if (dv) { const q = dv.length === 3 ? [dv.slice(0, 2), dv[2]] : [dv[0] ? [dv[0]] : [], dv[1]], C = L(dest(q[1]), ar); R.push({ dv: 1, B: C, c: /^(\+)/.test(q[1]) ? 'p' : 'n', el: q[0] }); rw = Math.max(rw, larg(C, fs)); }
  });
  const pl = Math.min(R.some(r => r.el.length > 1) ? 120 : 150, lw + 20), pr = Math.min(158, rw + 20), x0 = 2 + pl, x1 = W - 2 - pr, m = (x0 + x1) / 2, tete = 84, dy = 47; let y = tete + 26, s = '', dit = [];
  R.forEach((r, i) => { r.y = y; y += dy + (R[i + 1] && R[i + 1].dv ? 2 : 0); });
  const pastille = (x, w, yy, v, c) => `<rect class="pi ${c}" x="${x}" y="${yy - 15}" width="${w}" height="30" rx="9"/>` + txt(x + w / 2, yy + 5.2, v, { a: 'middle', s: larg(v, fs) > w - 12 ? 13 : 15 });
  R.forEach((r, i) => {
    const nx = r.dv ? x0 + 16 : x0; if (r.dv) { const h = R[i - 1]; s += tr(`M${nx} ${h.y}V${r.y}H${x1}`, 'w ' + r.c) + rond(nx, h.y, 4.5, 'k ' + h.c); } else s += tr(`M${x0} ${r.y}H${x1}`, 'w ' + r.c);
    const n = r.el.length, z0 = R[i + 1] && R[i + 1].dv ? x0 + 16 : nx; r.el.forEach((e, j) => { const [q, v] = e.split(':'), xx = z0 + (x1 - z0) * (j + 1) / (n + 1); s += EL[q](xx, r.y, v || '', r.c, ar); });
    if (r.vt) { const q = R[i + 1], b = (r.y + q.y) / 2, [k, v] = r.vt.split(':'); s += tr(`M${m} ${r.y}V${q.y}`, 'w ' + r.c) + (k === 'd' ? tr(`M${m - 11} ${b + 8}H${m + 11}L${m} ${b - 9}Z`, 'f ' + r.c) + tr(`M${m - 11} ${b - 9}H${m + 11}`, 'w ' + r.c) + txt(m + 18, b + 5, ar ? 'ديود' : 'diode', { s: 14 }) : `<rect class="bg" x="${m - 6}" y="${b - 4}" width="12" height="8"/>` + tr(`M${m - 12} ${b - 5}H${m + 12}M${m - 12} ${b + 5}H${m + 12}`, 'w ' + r.c) + txt(m + 18, b + 5, v, { s: 14 })) + rond(m, r.y, 4.5, 'k ' + r.c) + rond(m, q.y, 4.5, 'k ' + q.c); }
    if (!r.dv) s += pastille(2, pl, r.y, r.A, r.c); s += pastille(x1, pr, r.y, r.B, r.c);
    const via = r.el.map(e => e[0] === 'r' ? e.slice(2) : e === 'led' ? 'LED' : e === 'm' ? (ar ? 'المحرّك' : 'moteur') : e === 'b' ? (ar ? 'زر' : 'bouton') : e.slice(2)).join(', '); dit.push((r.dv ? (ar ? 'ومن نفس السلك' : 'et du même fil') : r.A) + (ar ? ' إلى ' : ' vers ') + r.B + (via ? (ar ? ' عبر ' : ' à travers ') + via : ''));
  });
  const im = (k, cx, l) => { const I = (H.IMG || {})[k]; let o = ''; if (I) { const z = Math.min(112 / I[0], 62 / I[1]); o = `<image href="${IMGS}${k}-s.webp" x="${(cx - I[0] * z / 2).toFixed(1)}" y="${(64 - I[1] * z).toFixed(1)}" width="${(I[0] * z).toFixed(1)}" height="${(I[1] * z).toFixed(1)}"/>`; } return o + (l ? txt(cx, 80, l, { a: 'middle', c: 'mu', s: 13.5 }) : ''); };
  const cl = Math.max(2 + pl / 2, 60), cr = Math.min(W - 2 - pr / 2, W - 66); s = im(t, cl, '') + im(g.i, cr, L(g.l, ar)) + s;
  return `<figure class="plan">${g.n ? `<figcaption>${mots(L(g.n, ar), ar)}</figcaption>` : ''}${svg(W, y - dy + 26, s, (ar ? 'التوصيل: ' : 'Branchement : ') + dit.join(ar ? '؛ ' : ' ; '), 'pl')}</figure>`;
}
const branche = (t, ar) => (BR[t] || []).map(g => plan(t, g, ar)).join('');

/* ------------------------------------------------------------ schéma électrique d'une activité, une liste de morceaux :
   { de: '13', el: ['r:220 Ω', 'led'], a: 'GND' }  le courant sort, traverse les éléments et revient
   { br: [['11', ['led:rouge|أحمر', 'r:220 Ω']], …], a: 'GND' }  plusieurs branches, un seul retour
   { div: ['5V', 'ldr', 'A0', 'r:10 kΩ', 'GND'] }  deux éléments l'un sur l'autre, la mesure se prend au milieu ; 'pot' prend toute la hauteur
   { tr: ['6', '1 kΩ', 'moteur|محرّك'] }  un transistor commande un moteur, une diode le protège
   { pile: '9 V', el: ['ct:NO', 'lampe'] }  un circuit à part, avec sa pile
   { mod: ['servo', 'سيرفو'], s: 'M', f: [['9', ['signal', 'إشارة'], 'a'], …] }  un module et ses fils
   « fr|ar » dans un nom donne ses deux langues. */
const W2 = (v, ar) => String(v || '').includes('|') ? v.split('|')[ar ? 1 : 0] : v || '', vide = (x, y, w) => `<rect class="bg" x="${x - w}" y="${y - 4}" width="${w * 2}" height="8"/>`;
const ES = {
  fil: (x, y, v, ar) => txt(x, y - 12, v || (ar ? 'سلك' : 'un fil'), { a: 'middle', s: 15 }),
  r: (x, y, v) => boite(x - 27, y - 11, 54, 22) + txt(x, y - 19, v, { a: 'middle', s: 15 }),
  led: (x, y, v) => `<g transform="translate(${x - 150} ${y - 66})">${tri(150, 66) + fleche(160, 42, 175, 25) + fleche(172, 46, 187, 29)}</g>` + txt(x, y + 36, v || 'LED', { a: 'middle', s: 15 }),
  b: (x, y, v, ar) => vide(x, y, 26) + rond(x - 24, y, 4) + rond(x + 24, y, 4) + fil([x - 30, y - 15], [x + 30, y - 15]) + fil([x, y - 15], [x, y - 30]) + txt(x, y + 24, v || (ar ? 'زر' : 'bouton'), { a: 'middle', s: 15 }),
  bz: (x, y, v, ar) => vide(x, y, 10) + fil([x - 10, y], [x - 10, y - 13]) + fil([x + 10, y], [x + 10, y - 13]) + tr(`M${x - 22} ${y - 13}A22 22 0 0 1 ${x + 22} ${y - 13}Z`, 'f') + txt(x, y + 24, v || (ar ? 'طنّان' : 'buzzer'), { a: 'middle', s: 15 }),
  ct: (x, y, v) => vide(x, y, 26) + rond(x - 24, y, 4) + rond(x + 24, y, 4) + fil([x - 21, y - 3], [x + 19, y - 24]) + txt(x, y + 24, v, { a: 'middle', s: 15 }),
  lampe: (x, y, v, ar) => rond(x, y, 19) + fil([x - 13.4, y - 13.4], [x + 13.4, y + 13.4]) + fil([x - 13.4, y + 13.4], [x + 13.4, y - 13.4]) + txt(x, y + 40, v || (ar ? 'مصباح' : 'ampoule'), { a: 'middle', s: 15 })
};
/* les mêmes, debout, le nom à droite */
const EV = {
  r: (x, y, v) => [boite(x - 11, y - 25, 22, 50), v], ldr: (x, y, v, ar) => [boite(x - 11, y - 25, 22, 50) + fleche(x - 48, y - 26, x - 20, y - 8) + fleche(x - 48, y - 6, x - 20, y + 12), v || (ar ? 'مقاومة ضوئية' : 'photorésistance')],
  fsr: (x, y, v, ar) => [boite(x - 11, y - 25, 22, 50) + fil([x - 30, y + 26], [x - 20, y + 26], [x + 22, y - 24]), v || (ar ? 'حسّاس القوّة' : 'capteur de force')], b: (x, y, v, ar) => [`<rect class="bg" x="${x - 4}" y="${y - 22}" width="8" height="44"/>` + rond(x, y - 22, 4) + rond(x, y + 22, 4) + fil([x - 14, y - 28], [x - 14, y + 28]) + fil([x - 14, y], [x - 28, y]), v || (ar ? 'زر' : 'bouton')]
};
const elem = e => { const i = e.indexOf(':'); return i < 0 ? [e, ''] : [e.slice(0, i), e.slice(i + 1)]; };
/* schéma libre, pour les montages sans carte : [{ h hauteur, t 'M… H… V…' fils, e 'r 120 80 220 Ω; led 260 120 LED; n 120 130', d [description fr, ar] }]
   Chaque élément est debout, sauf ceux en h (couché) et g (couché, tourné vers la gauche). Son nom s'écrit à droite ; < à gauche, ^ au-dessus, _ en dessous. */
const cache0 = (x, y, w, h) => `<rect class="bg" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"/>`, plusp = (x, y) => tr(`M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}`, 'o fin');
/* nom : [dessin(x, y, texte, côté du nom), écart à droite, au-dessus, en dessous] */
const LX = {
  r: [(x, y) => boite(x - 11, y - 25, 22, 50), 19, 34, 42], rh: [(x, y) => boite(x - 27, y - 11, 54, 22), 34, 19, 30],
  led: [(x, y, v, s) => { const k = s === '<' ? 1 : -1; void k; return tr(`M${x - 14} ${y - 12}H${x + 14}L${x} ${y + 12}Z`, 'f') + fil([x - 14, y + 12], [x + 14, y + 12]) + (s === '<' ? fleche(x + 16, y - 4, x + 29, y - 16) + fleche(x + 16, y + 9, x + 29, y - 3) : fleche(x - 16, y - 4, x - 29, y - 16) + fleche(x - 16, y + 9, x - 29, y - 3)); }, 22, 24, 34],
  ledh: [(x, y) => tr(`M${x - 12} ${y - 14}V${y + 14}L${x + 12} ${y}Z`, 'f') + fil([x + 12, y - 14], [x + 12, y + 14]) + fleche(x + 2, y - 18, x + 15, y - 31) + fleche(x + 15, y - 17, x + 28, y - 30), 22, 38, 34],
  ledg: [(x, y) => tr(`M${x + 12} ${y - 14}V${y + 14}L${x - 12} ${y}Z`, 'f') + fil([x - 12, y - 14], [x - 12, y + 14]) + fleche(x - 2, y - 18, x - 15, y - 31) + fleche(x - 15, y - 17, x - 28, y - 30), 22, 38, 34],
  b: [(x, y, v, s) => { const k = s === '<' ? 1 : -1; return cache0(x, y, 8, 44) + rond(x, y - 22, 4) + rond(x, y + 22, 4) + fil([x + k * 14, y - 28], [x + k * 14, y + 28]) + fil([x + k * 14, y], [x + k * 28, y]); }, 14, 36, 44],
  bh: [(x, y) => cache0(x, y, 48, 8) + rond(x - 24, y, 4) + rond(x + 24, y, 4) + fil([x - 30, y - 14], [x + 30, y - 14]) + fil([x, y - 14], [x, y - 28]), 34, 34, 26],
  swh: [(x, y) => cache0(x, y, 48, 8) + rond(x - 24, y, 4) + rond(x + 24, y, 4) + fil([x - 21, y - 3], [x + 19, y - 22]), 34, 30, 26],
  /* entrée 0 ou 1 : le contact mobile touche 3 V ou 0 V */
  sp: [(x, y, v, s, ar) => fil([x + 24, y], [x + 8, y]) + rond(x + 8, y, 4) + rond(x - 22, y - 22, 4) + rond(x - 22, y + 22, 4) + fil([x + 5, y - 3], [x - 17, y - 20]) + txt(x - 33, y - 17, '3 V', { a: 'end', s: 15 }) + txt(x - 33, y + 28, '0 V', { a: 'end', s: 15 }), 0, 18, 34],
  c: [(x, y) => cache0(x, y, 40, 10) + `<path class="o gros2" d="M${x - 20} ${y - 5}H${x + 20}M${x - 20} ${y + 6}H${x + 20}"/>` + plusp(x - 13, y - 17), 27, 24, 34],
  ch: [(x, y) => cache0(x, y, 10, 40) + `<path class="o gros2" d="M${x - 5} ${y - 18}V${y + 18}M${x + 6} ${y - 18}V${y + 18}"/>` + plusp(x - 16, y - 12), 18, 26, 34], cg: [(x, y) => cache0(x, y, 10, 40) + `<path class="o gros2" d="M${x - 6} ${y - 18}V${y + 18}M${x + 5} ${y - 18}V${y + 18}"/>` + plusp(x + 16, y - 12), 18, 26, 34],
  pot: [(x, y) => boite(x - 12, y - 38, 24, 76) + fleche(x + 26, y, x + 14, y), 20, 48, 54], ldr: [(x, y) => boite(x - 11, y - 25, 22, 50) + fleche(x - 46, y - 24, x - 19, y - 8) + fleche(x - 46, y - 5, x - 19, y + 11), 19, 34, 42], ntc: [(x, y) => boite(x - 11, y - 25, 22, 50) + fil([x - 28, y + 26], [x - 18, y + 26], [x + 20, y - 24]), 26, 34, 42],
  /* deux contacts et un doigt */
  t: [(x, y, v, s) => { const k = s === '<' ? 1 : -1; return cache0(x, y, 8, 34) + rond(x, y - 17, 4) + rond(x, y + 17, 4) + tr(`M${x + k * 34} ${y - 11}H${x + k * 18}A11 11 0 0 ${k > 0 ? 0 : 1} ${x + k * 18} ${y + 11}H${x + k * 34}`, 'f'); }, 12, 32, 38],
  q: [(x, y) => tr(`M${x - 30} ${y}H${x - 10}M${x - 10} ${y - 8}L${x + 10} ${y - 22}V${y - 34}M${x - 10} ${y + 8}L${x + 10} ${y + 22}V${y + 34}`, 'o') + `<path class="o gros" d="M${x - 10} ${y - 19}V${y + 19}"/>` + fleche(x - 2, y + 13.5, x + 9, y + 21), 20, 44, 52], qg: [(x, y) => tr(`M${x + 30} ${y}H${x + 10}M${x + 10} ${y - 8}L${x - 10} ${y - 22}V${y - 34}M${x + 10} ${y + 8}L${x - 10} ${y + 22}V${y + 34}`, 'o') + `<path class="o gros" d="M${x + 10} ${y - 19}V${y + 19}"/>` + fleche(x + 2, y + 13.5, x - 9, y + 21), 20, 44, 52],
  amp: [(x, y) => tr(`M${x - 35} ${y - 42}V${y + 42}L${x + 35} ${y}Z`, 'f') + txt(x - 23, y - 14, '+', { a: 'middle', s: 18 }) + txt(x - 23, y + 26, '−', { a: 'middle', s: 18 }), 40, 50, 58],
  m: [(x, y, v) => rond(x, y, 19) + txt(x, y + 6.5, v, { a: 'middle', s: 18 })], pile: [(x, y) => cache0(x, y, 48, 14) + fil([x - 20, y - 7], [x + 20, y - 7]) + `<path class="o gros" d="M${x - 10} ${y + 7}H${x + 10}"/>` + txt(x - 25, y - 8, '+', { a: 'end', s: 16 }), 26, 24, 34], n: [(x, y) => noeud(x, y)], o: [(x, y) => rond(x, y, 4.5), 10, 14, 24], x: [() => '', 0, 0, 0]
};
/* porte logique : g 220 130 60x100 & ; un ! met le petit rond de l'inversion · puce : ic 230 146 100x124 TLC555 */
const porte = (x, y, v) => { const [, w, h, s, n] = /^(\d+)x(\d+) (\S+?)(!?)$/.exec(v); return boite(x - w / 2, y - h / 2, +w, +h) + txt(x, y + 7, s, { a: 'middle', s: 21 }) + (n ? rond(x + w / 2 + 6, y, 6) : ''); };
function libre(c, ar) {
  let g = tr(c.t, 'o'), e2 = ''; c.e.split(';').forEach(q => {
    const m = /^\s*(\w+) (\S+) (\S+) ?(.*?)\s*$/.exec(q), k = m[1], x = +m[2], y = +m[3]; let v = W2(m[4], ar);
    if (k === 'g') { g += porte(x, y, v); return; } if (k === 'ic') { const z = /^(\d+)x(\d+) ?(.*)$/.exec(v); g += boite(x - z[1] / 2, y - z[2] / 2, +z[1], +z[2]) + txt(x, y + 5, z[3], { a: 'middle', s: 14 }); return; }
    const [f, dx, dh, db] = LX[k], p = /^[<^_]/.test(m[4]) ? m[4][0] : ''; v = v.replace(/^[<^_]/, ''); g += f(x, y, v, p, ar); if (k === 'n') return; if (k === 'm' || !v) return; const h1 = /^(rh|ledh|ledg|bh|swh|ch|cg|sp)$/.test(k) && !p ? '^' : p;
    e2 += h1 === '<' ? txt(x - dx, y + 5.5, v, { a: 'end', s: 15 }) : h1 === '^' ? txt(x, y - dh, v, { a: 'middle', s: 15 }) : h1 === '_' ? txt(x, y + db, v, { a: 'middle', s: 15 }) : txt(x + dx, y + 5.5, v, { a: 'start', s: k === 'x' && c.p ? 13 : 15 });
  });
  return svg(380, c.h, g + e2, (ar ? 'المخطّط الكهربائي: ' : 'Schéma électrique : ') + L(c.d, ar), 'ci');
}
function circuit(S, ar, nom = 'Arduino Uno') {
  if (S[0].e) return libre(S[0], ar);
  const W = 380, bx = 96; let y = 34, g = '', dit = []; const P = [], NOM = { fil: ['un fil', 'سلك'], led: ['LED', 'مصباح LED'], r: ['résistance', 'مقاومة'], b: ['bouton', 'زر'], bz: ['buzzer', 'طنّان'], ct: ['contact', 'تماسّ'], lampe: ['ampoule', 'مصباح'], ldr: ['photorésistance', 'مقاومة ضوئية'], fsr: ['capteur de force', 'حسّاس القوّة'], pot: ['potentiomètre', 'مقاومة متغيّرة'] }, parle = e => { const [k, v] = elem(e); return `${L(NOM[k], ar)} ${W2(v, ar)}`.trim(); };
  S.forEach((c, n0) => {
    if (c.mod) {
      const n = c.f.length, y0 = y, h = n * 40 + 8, x1 = 250; c.f.forEach(([b, t, k], i) => { const Y = y0 + 22 + i * 40; P.push([b, Y]); g += tr(`M${bx} ${Y}H${x1}`, 'w ' + (k || 'a')) + txt(x1 + 12, Y + 5.5, L(t, ar), { s: 15, a: 'start' }); dit.push(b + (ar ? ' إلى ' : ' vers ') + L(t, ar)); });
      g = `<rect class="f" x="${x1}" y="${y0}" width="116" height="${h}" rx="8"/>` + g + (c.s ? rond(x1 + 88, y0 + h / 2, 17) + txt(x1 + 88, y0 + h / 2 + 6, c.s, { a: 'middle', s: 17 }) : '') + txt(x1 + 58, y0 + h + 20, L(c.mod, ar), { a: 'middle', s: 15 }); y += h + 40 + (S[n0 + 1] && !S[n0 + 1].mod ? 14 : 0);
    } else if (c.div) {
      const [h, a, m, b, z] = c.div, X = 226, Y0 = y + 12, Y1 = Y0 + 76, Y2 = Y1 + 76; P.push([h, Y0], [m, Y1], [z, Y2]);
      if (elem(a)[0] === 'pot') { g += tr(`M${bx} ${Y0}H${X}V${Y2}H${bx}`, 'o') + boite(X - 13, Y1 - 38, 26, 76) + fleche(bx, Y1, X - 15, Y1) + txt(X + 24, Y1 + 5.5, W2(elem(a)[1], ar) || L(NOM.pot, ar), { s: 15, a: 'start' }); dit.push(`${h}, ${parle(a)}, ${z}${ar ? '؛ القياس على ' : ' ; mesure sur '}${m}`); }
      else { g += tr(`M${bx} ${Y0}H${X}V${Y2}H${bx}M${bx} ${Y1}H${X}`, 'o') + noeud(X, Y1); [[a, Y0 + 38], [b, Y1 + 38]].forEach(([e, Y]) => { const [k, v] = elem(e), [d, t] = EV[k](X, Y, W2(v, ar), ar); g += d + txt(X + 24, Y + 5.5, t, { s: 15, a: 'start' }); }); dit.push(ar ? `${h} عبر ${parle(a)} إلى ${m}، ثم ${parle(b)} إلى ${z}` : `${h}, à travers ${parle(a)}, vers ${m}, puis ${parle(b)} vers ${z}`); }
      y = Y2 + 34;
    } else if (c.tr) {
      const [p, r, m] = c.tr, X = 262, Y0 = y + 6, Y1 = Y0 + 132, Y2 = Y1 + 58, D = X + 50; P.push(['5V', Y0], [p, Y1], ['GND', Y2]);
      g += tr(`M${bx} ${Y0}H${X}V${Y1 - 22}L${X - 24} ${Y1 - 8}M${X - 24} ${Y1 + 8}L${X} ${Y1 + 22}V${Y2}H${bx}M${bx} ${Y1}H${X - 24}M${X} ${Y0 + 14}H${D}V${Y0 + 90}H${X}`, 'o') + `<path class="o gros" d="M${X - 24} ${Y1 - 19}V${Y1 + 19}"/>` + fleche(X - 14, Y1 + 14, X - 2, Y1 + 21) + noeud(X, Y0 + 14) + noeud(X, Y0 + 90) + rond(X, Y0 + 52, 20) + txt(X, Y0 + 59, 'M', { a: 'middle', s: 19 }) + tr(`M${D - 14} ${Y0 + 64}H${D + 14}L${D} ${Y0 + 42}Z`, 'f') + fil([D - 14, Y0 + 40], [D + 14, Y0 + 40]) + ES.r(158, Y1, r) + txt(X - 28, Y0 + 57, W2(m, ar), { s: 15, a: 'end' }) + txt(D + 18, Y0 + 57, ar ? 'ديود' : 'diode', { s: 14, a: 'start' }) + txt(X + 14, Y1 + 5.5, 'TIP120', { s: 15, a: 'start' });
      dit.push(ar ? `المنفذ ${p} عبر ${r} إلى قاعدة الترانزستور؛ 5V إلى ${W2(m, ar)} ثم المجمّع؛ الباعث إلى GND؛ ديود بين طرفي المحرّك` : `broche ${p}, à travers ${r}, vers la base du transistor ; 5V vers ${W2(m, ar)} puis le collecteur ; l’émetteur vers GND ; une diode aux bornes du moteur`); y = Y2 + 36;
    } else if (c.pile) {
      const X0 = 128, X1 = 352, Y = y + 30, B = Y + 84, n = c.el.length, d = (X1 - X0) / (n + 1); g += tr(`M${X0} ${(Y + B) / 2 - 7}V${Y}H${X1}V${B}H${X0}V${(Y + B) / 2 + 7}`, 'o') + fil([X0 - 20, (Y + B) / 2 - 7], [X0 + 20, (Y + B) / 2 - 7]) + `<path class="o gros" d="M${X0 - 10} ${(Y + B) / 2 + 7}H${X0 + 10}"/>` + txt(X0 + 28, (Y + B) / 2 + 6, c.pile, { s: 15, a: 'start' }) + txt(X0 - 26, (Y + B) / 2 - 8, '+', { s: 16, a: 'end' });
      c.el.forEach((e, i) => { const [k, v] = elem(e); g += ES[k](X0 + d * (i + 1), Y, W2(v, ar), ar); }); dit.push((ar ? 'دارة ثانية ببطاريتها ' : 'second circuit avec sa pile de ') + c.pile + (ar ? ': ' : ' : ') + c.el.map(parle).join(', ')); y = B + 34;
    } else {
      const R = c.br || [[c.de, c.el]], x1 = 352, pas = R.some(q => q[1].some(e => /^led/.test(e))) ? 90 : 70, Ys = R.map((_, i) => y + 20 + i * pas), B = Ys[R.length - 1] + (R.length > 1 ? 62 : 74); P.push(...R.map(([d], i) => [d, Ys[i]]), [c.a, B]);
      g += tr(Ys.map(Y => `M${bx} ${Y}H${x1}`).join('') + `M${x1} ${Ys[0]}V${B}H${bx}`, 'o') + Ys.slice(1).map(Y => noeud(x1, Y)).join('') + fleche(x1 - 104, B, x1 - 132, B);
      R.forEach(([de, el], j) => { const d = (x1 - bx) / (el.length + 1); el.forEach((e, i) => { const [k, v] = elem(e); g += ES[k](bx + d * (i + 1), Ys[j], W2(v, ar), ar); }); dit.push((ar ? 'من ' : 'de ') + de + (ar ? ' عبر ' : ', à travers ') + el.map(parle).join(', ') + (ar ? '، ثم إلى ' : ', puis ') + c.a); });
      const der = !S.slice(n0 + 1).some(q => q.el || q.br); if (der) g += txt((bx + x1) / 2, B + 24, ar ? 'يعود التيار إلى GND' : 'le courant revient à GND', { a: 'middle', s: 14, c: 'mu' }); y = B + (der ? 44 : 26);
    }
  });
  const ys = P.map(p => p[1]), h0 = Math.min(...ys) - 26, h1 = Math.max(...ys) + 26, u = `<rect class="f" x="10" y="${h0}" width="${bx - 10}" height="${h1 - h0}" rx="8"/>` + P.map(([b, Y]) => txt(bx - 9, Y + 5.5, b, { a: 'end', s: 16 })).join('') + txt(10 + (bx - 10) / 2, h1 + 20, nom, { a: 'middle', s: 14, c: 'mu' });
  return svg(W, Math.max(y, h1 + 32), u + g, (ar ? 'المخطّط الكهربائي: ' : 'Schéma électrique : ') + dit.join(ar ? '؛ ' : ' ; '), 'ci');
}

const api = { RUN, AR, mots, photo, vignette, symbole, branche, circuit, ton, BR, SY, svg, txt, tr, fil, boite, rond, noeud, fleche, tri, esc, iso, larg };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HubSchemas = api;
})(typeof window !== 'undefined' ? window : globalThis);

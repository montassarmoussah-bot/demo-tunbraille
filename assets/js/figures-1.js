/* Hub STEM4ALL · figures interactives du cours, 1 sur 2 : outils de dessin et pièces de base · by TunBraille · Project STEM4ALL
   Une figure : { n: titre, h: hauteur, c: commandes, d: dessin(état, ar), o: phrase(état, ar), m: règle(état, commande, valeur) }
   Commande : ['r', nom, [min, max, pas, départ], libellé, affichage] curseur · ['s', nom, départ, libellé, choix, si] boutons à choix unique
              ['b', nom, libellé, si] bouton d'action · ['p', nom, libellé, si] palette des dix couleurs
   Le dessin garde le sens gauche → droite dans les deux langues. La phrase dit en mots ce que le dessin montre. */
(function (root) {
'use strict';
const S = root.HubSchemas || (typeof require === 'function' ? require('./schemas.js') : null), { txt, tr, fil, rond, fleche } = S;
const x = (ar, f, a) => ar ? a : f, PI = Math.PI, borne = (v, a, b) => Math.max(a, Math.min(b, v)), c1 = v => +v.toFixed(1);

/* ------------------------------------------------------------ nombres */
const nb = (v, d = 1) => { const a = Math.abs(v), [e, q] = a.toFixed(d).split('.'), z = (q || '').replace(/0+$/, ''); return (v < 0 && +a.toFixed(d) ? '−' : '') + (e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, '\u202F') : e) + (z ? ',' + z : ''); };
const ohm = r => r >= 1e6 ? nb(r / 1e6, 2) + ' MΩ' : r >= 1e3 ? nb(r / 1e3, 2) + ' kΩ' : nb(r, 0) + ' Ω';
const mA = i => i >= 1 ? nb(i, 1) + ' mA' : nb(i, 2) + ' mA';

/* ------------------------------------------------------------ outils de dessin */
const li = (a, b, A, B, c) => `<line class="${c}" x1="${c1(a)}" y1="${c1(b)}" x2="${c1(A)}" y2="${c1(B)}"/>`;
const re = (a, b, w, h, c, r = 4, st = '') => `<rect class="${c}" x="${c1(a)}" y="${c1(b)}" width="${c1(Math.max(0, w))}" height="${c1(Math.max(0, h))}" rx="${r}"${st ? ` style="${st}"` : ''}/>`;
const ro = (a, b, r, c, st = '') => `<circle class="${c}" cx="${c1(a)}" cy="${c1(b)}" r="${c1(r)}"${st ? ` style="${st}"` : ''}/>`;
/* fil : quand le courant passe, des points avancent pendant 5 secondes */
const cable = (d, on, c = 'o') => tr(d, c + (on ? ' vif' : '')) + (on ? tr(d, 'flux') : '');
/* lampe, de 0 (éteinte) à 1 */
const lampe = (a, b, k, r = 14) => (k > 0.01 ? ro(a, b, r * (1.35 + 0.75 * k), 'halo', `opacity:${c1(0.15 + 0.4 * k)}`) : '') + ro(a, b, r, 'f') + (k > 0.01 ? ro(a, b, r - 1.3, 'jn', `opacity:${c1(0.3 + 0.7 * k)}`) : '') + tr(`M${c1(a - r * 0.7)} ${c1(b - r * 0.7)}L${c1(a + r * 0.7)} ${c1(b + r * 0.7)}M${c1(a + r * 0.7)} ${c1(b - r * 0.7)}L${c1(a - r * 0.7)} ${c1(b + r * 0.7)}`, k > 0.35 ? 'o fin nuit' : 'o fin');
/* pastille avec un nom : 5V, GND, A0… */
const past = (a, b, s, c = '', w) => { const W = w || Math.max(44, S.larg(s, 14) + 18); return re(a - W / 2, b - 14, W, 28, 'pi ' + c, 9) + txt(a, b + 5, s, { a: 'middle', s: 14 }); };
/* résistance couchée ou debout, centrée en (a, b) */
const resi = (a, b, v, deb, c = '') => deb ? re(a - 9, b - 22, 18, 44, 'f ' + c, 3) + (v ? txt(a + 18, b + 5, v, { s: 14 }) : '') : re(a - 24, b - 9, 48, 18, 'f ' + c, 3) + (v ? txt(a, b - 16, v, { a: 'middle', s: 14 }) : '');
/* pile debout : + en haut */
const pile = (a, b, v) => re(a - 6, b - 49, 12, 8, 'enc', 2) + re(a - 20, b - 42, 40, 84, 'bleu', 6) + re(a - 20, b - 42, 40, 18, 'jn', 6) + re(a - 20, b - 30, 40, 7, 'jn', 0) + txt(a, b + 6, v, { a: 'middle', s: 14, c: 'sur' }) + txt(a - 28, b - 32, '+', { a: 'end' }) + txt(a - 28, b + 42, '−', { a: 'end' });
/* carte qui lit une tension */
const lit = (a, b, w, h, haut, val, on) => re(a, b, w, h, on ? 'carte on' : 'carte', 10) + txt(a + w / 2, b + 19, haut, { a: 'middle', s: 13, c: 'mu' }) + txt(a + w / 2, b + h - 12, val, { a: 'middle', s: 20 });
/* courbe : X, Y = [min, max, graduations, nom] ; fn : fonction ; v : point choisi ; rf : repères [axe, valeur, nom] ; plus : autres courbes [fonction, nom] */
function courbe(o, ar) {
  const W = 360, h = o.h || 224, l = 46, r = 14, t = 30, b = 40, w = W - l - r, hh = h - t - b, px = a => l + (a - o.X[0]) / (o.X[1] - o.X[0]) * w, py = a => t + hh - (borne(a, o.Y[0], o.Y[1]) - o.Y[0]) / (o.Y[1] - o.Y[0]) * hh; let s = '';
  const trace = fn => { let d = '', hors = 0; for (let i = 0; i <= 120; i++) { const a = o.X[0] + (o.X[1] - o.X[0]) * i / 120, y = fn(a); if (y > o.Y[1]) { if (!hors) d += `L${c1(px(a))} ${c1(py(o.Y[1]))}`; hors = 1; continue; } d += (d ? 'L' : 'M') + c1(px(a)) + ' ' + c1(py(y)); } return d; };
  o.Y[2].forEach(q => { s += li(l, py(q), W - r, py(q), q === o.Y[0] ? 'ax' : 'gd') + txt(l - 7, py(q) + 4.5, nb(q, 2), { a: 'end', c: 'gr' }); });
  o.X[2].forEach(q => { s += li(px(q), h - b, px(q), h - b + 4, 'ax') + txt(px(q), h - b + 18, nb(q, 2), { a: 'middle', c: 'gr' }); });
  s += li(l, t, l, h - b, 'ax') + txt(6, 17, o.Y[3], { c: 'nx' }) + txt(W - r, h - 5, o.X[3], { a: 'end', c: 'nx' });
  (o.rf || []).forEach(([z, q, n, dx]) => { s += z === 'x' ? li(px(q), t, px(q), h - b, 'rf') + txt(px(q) + (dx || 6), t + 12, n, { c: 'gr', a: dx < 0 ? 'end' : 'start' }) : li(l, py(q), W - r, py(q), 'rf') + txt(dx || W - r, py(q) - 7, n, { a: 'end', c: 'gr' }); });
  (o.plus || []).forEach(([fn, n]) => { s += tr(trace(fn), 'cv2'); if (n) s += txt(W - r - 2, py(fn(o.X[1])) - 6, n, { a: 'end', c: 'gr' }); });
  const y = o.fn(o.v); s += tr(trace(o.fn), 'cv') + li(px(o.v), py(y), px(o.v), h - b, 'rp') + li(l, py(y), px(o.v), py(y), 'rp') + ro(px(o.v), py(y), 7, 'mk'); return s;
}
/* créneaux : L = [[durée, niveau 0 à 1], …] entre a et A ; b en bas, B en haut */
const creneaux = (L, a, A, b, B) => { const T = L.reduce((u, v) => u + v[0], 0); let q = a, d = ''; L.forEach(([u, v], i) => { const y = b - (b - B) * v; d += (i ? 'V' : `M${c1(q)} `) + c1(y); q += u / T * (A - a); d += 'H' + c1(q); }); return d; };
/* pont diviseur debout : tension du haut, pièce qui change, point lu, 10 kΩ vers GND */
function diviseur(ar, a, nom, val, us, U = 5, bas = '10 kΩ') {
  const g = us / U; return cable(`M${a} 24V56M${a} 100V122`, us > 0.02) + cable(`M${a} 122V146M${a} 190V214`, us > 0.02) + resi(a, 78, '', 1) + txt(a - 18, 74, nom, { a: 'end', s: 13, c: 'mu' }) + txt(a - 18, 92, val, { a: 'end', s: 14 }) + resi(a, 168, '', 1) + txt(a - 18, 173, bas, { a: 'end', s: 14 }) + past(a, 14, nb(U) + 'V', 'p') + past(a, 222, 'GND', 'n') + fil([a, 122], [a + 44, 122]) + S.noeud(a, 122) + re(a + 44, 40, 26, 164, 'jauge', 6) + re(a + 46, 40 + 2 + 160 * (1 - g), 22, 160 * g, 'plein', 4) + txt(a + 57, 30, 'A0', { a: 'middle', s: 14 }) + txt(a + 57, 226, nb(us, 2) + ' V', { a: 'middle' });
}
/* jonction PN, vue de très près : trous à gauche, électrons à droite */
function jonction(ar, on, photon) {
  let s = re(40, 52, 140, 96, 'rs', 0) + re(180, 52, 140, 96, 'bs', 0) + (on ? '' : re(136, 52, 88, 96, 'vide', 0)) + re(40, 52, 280, 96, 'o', 6) + li(180, 52, 180, 148, 'rf'); const D = [[18, 22], [46, 60], [30, 82], [70, 30], [86, 74], [108, 48], [122, 20], [118, 84]];
  D.forEach(([a, b]) => { const k = on ? a * 1.05 : a * 0.62; s += ro(40 + k, 52 + b, 7.5, 'trou') + li(40 + k - 3.5, 52 + b, 40 + k + 3.5, 52 + b, 'o fin') + li(40 + k, 52 + b - 3.5, 40 + k, 52 + b + 3.5, 'o fin'); s += ro(320 - k, 148 - b, 7.5, 'elec') + li(320 - k - 3.5, 148 - b, 320 - k + 3.5, 148 - b, 'blc'); });
  s += txt(44, 40, x(ar, 'P : des trous', 'P: ثقوب'), { s: 14 }) + txt(316, 40, x(ar, 'N : des électrons', 'N: إلكترونات'), { a: 'end', s: 14 });
  s += cable('M40 100H14V180H128', on) + cable('M232 180H346V100H320', on) + (on ? txt(150, 187, '+', { a: 'middle', s: 22 }) + txt(210, 187, '−', { a: 'middle', s: 22 }) : txt(150, 187, '−', { a: 'middle', s: 22 }) + txt(210, 187, '+', { a: 'middle', s: 22 })) + li(166, 168, 166, 194, 'o') + li(194, 168, 194, 194, 'o') + li(166, 181, 194, 181, 'q');
  if (on && photon) [[166, -12], [186, 12]].forEach(([a, e]) => { s += tr(`M${a} 50q6 -7 ${e / 5} -13t${e / 5} -13`, 'onde') + fleche(a + e / 2.5, 24, a + e / 1.9, 9, 'onde'); });
  return s;
}

/* ------------------------------------------------------------ les dix couleurs des anneaux */
const COUL = [['#1B1F24', 'noir', 'أسود'], ['#7A4A21', 'marron', 'بنّي'], ['#C8352B', 'rouge', 'أحمر'], ['#EE7F2F', 'orange', 'برتقالي'], ['#F2C200', 'jaune', 'أصفر'], ['#1E8A4B', 'vert', 'أخضر'], ['#1F5FBF', 'bleu', 'أزرق'], ['#7A3FA8', 'violet', 'بنفسجي'], ['#8A96A3', 'gris', 'رمادي'], ['#FFFFFF', 'blanc', 'أبيض']];
const zeros = (n, ar) => ar ? (n === 1 ? 'صفراً واحداً' : n === 2 ? 'صفرين' : n + ' أصفار') : n + (n > 1 ? ' zéros' : ' zéro');
const anneaux = s => { if (!s.m) return [s.r1, s.r2, s.r3]; const e = Math.floor(Math.log10(s.v)) - 1, q = Math.round(s.v / 10 ** e); return [Math.floor(q / 10), q % 10, e]; };
/* tension d'une LED selon sa couleur : même tableau que la fiche */
const LEDS = [['#E23B32', ['rouge', 'أحمر'], 2], ['#F2C200', ['jaune', 'أصفر'], 2.1], ['#28A35C', ['verte', 'أخضر'], 2.2], ['#2F7BE8', ['bleue', 'أزرق'], 3.2], ['#F4F8FF', ['blanche', 'أبيض'], 3.2]], E12 = [100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820];
const NOTES = [['do', 'دو', 262], ['ré', 'ري', 294], ['mi', 'مي', 330], ['fa', 'فا', 349], ['sol', 'صول', 392], ['la', 'لا', 440], ['si', 'سي', 494]];
const nomCouleur = (r, g, b, ar) => {
  const M = Math.max(r, g, b), m = Math.min(r, g, b); if (M < 30) return x(ar, 'éteinte', 'مطفأ'); if (M - m < 45) return M > 170 ? x(ar, 'blanc', 'أبيض') : x(ar, 'blanc faible', 'أبيض خافت');
  let h = M === r ? (g - b) / (M - m) : M === g ? 2 + (b - r) / (M - m) : 4 + (r - g) / (M - m); h = (h * 60 + 360) % 360;
  const L = [[14, 'rouge', 'أحمر'], [44, 'orange', 'برتقالي'], [72, 'jaune', 'أصفر'], [160, 'vert', 'أخضر'], [200, 'cyan', 'سماوي'], [255, 'bleu', 'أزرق'], [288, 'violet', 'بنفسجي'], [330, 'magenta', 'أرجواني'], [346, 'rose', 'وردي'], [361, 'rouge', 'أحمر']].find(q => h < q[0]); return ar ? L[2] : L[1];
};

const F = {};

/* ------------------------------------------------------------ pile */
F.battery = [{
  n: ['Assemble des piles', 'ركّب البطاريات'], h: 196,
  c: [['s', 'n', 3, ['nombre de piles', 'عدد البطاريات'], [[1, '1'], [2, '2'], [3, '3'], [4, '4']]], ['s', 'm', 0, ['montage', 'التركيب'], [[0, ['en série', 'على التسلسل']], [1, ['en parallèle', 'على التفرّع']]]]],
  d: (s, ar) => {
    const cel = (a, b) => re(a + 60, b + 8, 6, 12, 'enc', 2) + re(a, b, 60, 28, 'bleu', 5) + re(a + 46, b, 14, 28, 'jn', 5) + txt(a + 23, b + 19, '1,5 V', { a: 'middle', s: 12.5, c: 'sur' }); let g = '';
    if (!s.m) { const L = s.n * 66, a = 180 - L / 2; g += fil([a, 74], [a - 22, 74], [a - 22, 118]) + fil([a + L, 74], [a + L + 22, 74], [a + L + 22, 118]); for (let i = 0; i < s.n; i++) g += cel(a + i * 66, 60); g += txt(a - 22, 138, '−', { a: 'middle', s: 22 }) + txt(a + L + 22, 138, '+', { a: 'middle', s: 22 }) + fleche(180, 124, a - 4, 124, 'q') + fleche(180, 124, a + L + 4, 124, 'q'); }
    else { const h = s.n * 34, b = 74 - h / 2 + 3; for (let i = 0; i < s.n; i++) { const y = b + i * 34 + 14; g += fil([120, y], [148, y]) + fil([214, y], [242, y]) + cel(148, y - 14); } g += fil([120, b + 14], [120, b + (s.n - 1) * 34 + 14]) + fil([242, b + 14], [242, b + (s.n - 1) * 34 + 14]) + fil([120, 74], [82, 74], [82, 118]) + fil([242, 74], [280, 74], [280, 118]) + txt(82, 138, '−', { a: 'middle', s: 22 }) + txt(280, 138, '+', { a: 'middle', s: 22 }); }
    return g + txt(180, 172, nb(s.m ? 1.5 : 1.5 * s.n) + ' V', { a: 'middle', s: 30 });
  },
  o: (s, ar) => s.n === 1 ? x(ar, 'Une seule pile donne {1,5 V}.', 'بطارية واحدة تعطي {1,5 V}.') : s.m ? x(ar, `La tension reste à {1,5 V}. Ensemble, les ${s.n} piles durent ${s.n} fois plus longtemps.`, `يبقى الجهد {1,5 V}. ومعاً تدوم البطاريات مدة أطول {${s.n}} مرات.`) : x(ar, `Les tensions s’ajoutent : {${s.n} × 1,5 = ${nb(s.n * 1.5)} V}.`, `تُجمع الجهود: {${s.n} × 1,5 = ${nb(s.n * 1.5)} V}.`)
}];

/* ------------------------------------------------------------ résistance : lire les couleurs, puis la loi d'Ohm */
F.res = [{
  n: ['Lis les anneaux', 'اقرأ الحلقات'], h: 168, outil: 1,
  c: [['s', 'm', 0, ['Que veux-tu faire ?', 'ماذا تريد أن تفعل؟'], [[0, ['lire des couleurs', 'أقرأ الألوان']], [1, ['trouver une valeur', 'أبحث عن قيمة']]]], ['s', 'a', 0, ['anneau à colorer', 'الحلقة التي نلوّنها'], [[0, '1'], [1, '2'], [2, '3']], s => !s.m], ['p', 'c', ['sa couleur', 'لونها'], s => !s.m], ['s', 'v', 220, ['valeur cherchée', 'القيمة المطلوبة'], [100, 220, 330, 470, 1000, 2200, 4700, 10000, 47000, 100000].map(v => [v, ohm(v)]), s => s.m === 1]],
  i: { r1: 2, r2: 2, r3: 1 }, pal: s => ({ v: s['r' + (s.a + 1)], non: d => s.a === 0 ? d === 0 : s.a === 2 ? d > 6 : false }), m: (s, k, v) => { if (k === 'c') { s['r' + (s.a + 1)] = v; s.a = Math.min(2, s.a + 1); } },
  d: (s, ar) => {
    const A = anneaux(s), X = [112, 156, 200, 252]; let g = li(10, 72, 90, 72, 'patte') + li(270, 72, 350, 72, 'patte') + re(82, 40, 196, 64, 'beige', 20);
    X.forEach((a, i) => { const col = i < 3 ? COUL[A[i]][0] : '#C9A227'; g += re(a - 9, 40, 18, 64, 'bande', 0, `fill:${col}`); if (!s.m && s.a === i) g += tr(`M${a - 7} 20h14l-7 12z`, 'k'); g += txt(a, 126, i < 2 ? String(A[i]) : i === 2 ? '×10'.concat('⁰¹²³⁴⁵⁶'[A[2]]) : '±5 %', { a: 'middle', s: i < 2 ? 19 : 14 }) + txt(a, 145, i < 3 ? COUL[A[i]][ar ? 2 : 1] : x(ar, 'doré', 'ذهبي'), { a: 'middle', s: 12, c: 'mu' }); }); return g;
  },
  o: (s, ar) => {
    const A = anneaux(s), v = (A[0] * 10 + A[1]) * 10 ** A[2], n = A.map(i => COUL[i][ar ? 2 : 1]); if (s.m) return x(ar, `Pour {${ohm(v)}}, cherche : ${n.join(', ')}, puis doré.`, `لقيمة {${ohm(v)}} ابحث عن: ${n.join('، ')}، ثم ذهبي.`);
    return x(ar, `On lit {${A[0]}${A[1]}}${A[2] ? ', puis on ajoute ' + zeros(A[2]) : ', sans zéro'} : {${ohm(v)}}. Le doré : à 5 % près, donc entre {${ohm(v * 0.95)}} et {${ohm(v * 1.05)}}.`, `نقرأ {${A[0]}${A[1]}}${A[2] ? '، ثم نضيف ' + zeros(A[2], 1) : '، دون أصفار'}: {${ohm(v)}}. والذهبي يعني 5 % تقريباً، أي بين {${ohm(v * 0.95)}} و{${ohm(v * 1.05)}}.`);
  }
}, {
  n: ['La loi d’Ohm en courbe', 'قانون أوم بالمنحنى'], h: 224,
  c: [['r', 'u', [0, 9, 0.5, 5], ['tension U', 'الجهد U'], v => nb(v) + ' V'], ['s', 'r', 220, ['résistance R', 'المقاومة R'], [[220, '220 Ω'], [1000, '1 kΩ'], [10000, '10 kΩ']]]],
  d: (s, ar) => courbe({ X: [0, 9, [0, 3, 6, 9], x(ar, 'tension U (V)', 'الجهد U (V)')], Y: [0, 45, [0, 15, 30, 45], x(ar, 'courant I (mA)', 'التيار I (mA)')], fn: u => u / s.r * 1000, v: s.u, plus: [220, 1000, 10000].filter(r => r !== s.r).map(r => [u => u / r * 1000, ohm(r)]) }, ar),
  o: (s, ar) => { const i = s.u / s.r * 1000; return x(ar, `{I = ${nb(s.u)} ÷ ${nb(s.r, 0)} = ${nb(i / 1000, 4)} A}, soit {${mA(i)}}. ${s.r > 5000 ? 'Grande résistance : presque rien ne passe.' : 'Double la tension, et le courant double.'}`, `{I = ${nb(s.u)} ÷ ${nb(s.r, 0)} = ${nb(i / 1000, 4)} A}، أي {${mA(i)}}. ${s.r > 5000 ? 'المقاومة كبيرة: لا يمرّ شيء تقريباً.' : 'ضاعف الجهد يتضاعف التيار.'}`); }
}];

/* ------------------------------------------------------------ LED : choisir la résistance, retourner la LED */
const ledCalc = s => { const v = LEDS[s.k][2], du = s.u - v, i = s.f || du <= 0 ? 0 : s.r ? du / s.r * 1000 : 200; let b = du > 0 ? du / 0.015 : 0, e = 1; while (b / e > 820) e *= 10; const R = b ? E12.map(q => q * e).concat(E12.map(q => q * e / 10)).filter(q => q >= b - 0.01).sort((a, z) => a - z)[0] : 0; return { v, du, i, R }; };
F.led = [{
  n: ['Choisis la bonne résistance', 'اختر المقاومة المناسبة'], h: 236, outil: 1,
  c: [['s', 'u', 5, ['tension de la pile', 'جهد البطارية'], [[3, '3 V'], [4.5, '4,5 V'], [5, '5 V'], [9, '9 V']]], ['s', 'k', 0, ['couleur de la LED', 'لون المصباح'], LEDS.map((l, i) => [i, l[1], l[0]])], ['s', 'r', 220, ['résistance', 'المقاومة'], [[0, ['aucune', 'دون مقاومة']], [100, '100 Ω'], [220, '220 Ω'], [470, '470 Ω'], [1000, '1 kΩ'], [10000, '10 kΩ']]], ['b', 'f', ['Retourner la LED', 'اقلب المصباح']]],
  m: (s, k) => { if (k === 'f') s.f = !s.f; }, i: { f: false },
  d: (s, ar) => {
    const q = ledCalc(s), on = q.i > 0.05, grille = q.i > 30, k = grille ? 0 : borne(Math.log10(q.i / 0.3 + 1) / 1.7, 0, 1), col = LEDS[s.k][0], a = s.f ? 288 : 264, b = s.f ? 264 : 288;
    let g = cable('M52 78V42H100M152 42H206V198H264V' + (s.f ? 170 : 188), on) + cable('M288 ' + (s.f ? 188 : 170) + 'V216H52V170', on) + pile(52, 122, nb(s.u) + ' V');
    g += s.r ? resi(126, 42, ohm(s.r)) : cable('M100 42H152', on) + txt(126, 28, x(ar, 'pas de résistance', 'لا مقاومة'), { a: 'middle', s: 13, c: 'mu' });
    if (k > 0.02) g += `<circle cx="276" cy="100" r="${c1(34 + 26 * k)}" style="fill:${col};opacity:${c1(0.16 + 0.2 * k)}"/>`;
    g += li(a, 138, a, 190, 'patte') + li(b, 138, b, 170, 'patte') + `<path class="corps" d="M252 134V98a24 24 0 0 1 48 0V134Z" style="fill:${grille ? '#4A4F57' : col};fill-opacity:${grille ? 1 : k > 0.02 ? 0.55 + 0.45 * k : 0.28}"/>` + tr(s.f ? 'M254 134H306V142H254Z' : 'M246 134H298V142H246Z', 'f') + txt(a + (s.f ? 12 : -12), 184, '+', { a: 'middle' }) + txt(b + (s.f ? -12 : 12), 166, '−', { a: 'middle' });
    if (grille) g += tr('M262 66q-8 -10 0 -20t0 -20M280 62q-8 -10 0 -20t0 -20', 'q') + tr('M262 92l28 28M290 92l-28 28', 'blc');
    return g + txt(134, 122, s.r ? mA(q.i) : on ? x(ar, 'trop !', 'كثير!') : '0 mA', { a: 'middle', s: 26 }) + txt(134, 142, x(ar, 'courant', 'التيار'), { a: 'middle', s: 13, c: 'mu' });
  },
  o: (s, ar) => {
    const q = ledCalc(s), nom = LEDS[s.k][1][ar ? 1 : 0], cons = q.R ? x(ar, ` Bonne valeur ici : {${ohm(q.R)}}.`, ` القيمة المناسبة هنا: {${ohm(q.R)}}.`) : '', cal = s.r ? `{(${nb(s.u)} − ${nb(q.v)}) ÷ ${nb(s.r, 0)} = ${nb(q.i / 1000, 4)} A}` : '';
    if (s.f) return x(ar, `À l’envers, le courant ne passe pas : la LED reste éteinte.${s.u > 5 ? ' Sous 9 V, elle peut même s’abîmer.' : ' Retourne-la.'}`, `بالمقلوب لا يمرّ التيار: يبقى المصباح مطفأً.${s.u > 5 ? ' وعلى 9 V قد يتلف.' : ' اقلبه.'}`);
    if (q.du <= 0) return x(ar, `La pile est trop faible : une LED ${nom} demande environ {${nb(q.v)} V}. Prends une pile plus forte.`, `البطارية ضعيفة: مصباح LED ${nom} يحتاج نحو {${nb(q.v)} V}. خذ بطارية أقوى.`);
    if (!s.r) return x(ar, `Sans résistance, trop de courant passe : la LED grille.${cons}`, `دون مقاومة يمرّ تيار كبير: يحترق المصباح.${cons}`);
    if (q.i > 30) return x(ar, `${cal}, soit {${mA(q.i)}}. C’est trop : la LED grille.${cons}`, `${cal}، أي {${mA(q.i)}}. هذا كثير: يحترق المصباح.${cons}`);
    if (q.i > 20.5) return x(ar, `${cal}, soit {${mA(q.i)}}. Elle brille, mais elle chauffe et s’use vite.${cons}`, `${cal}، أي {${mA(q.i)}}. يضيء، لكنه يسخن ويتلف بسرعة.${cons}`);
    if (q.i < 2) return x(ar, `${cal}, soit {${mA(q.i)}}. Trop de résistance : elle brille à peine.${cons}`, `${cal}، أي {${mA(q.i)}}. المقاومة كبيرة: يضيء بصعوبة.${cons}`);
    return x(ar, `${cal}, soit {${mA(q.i)}}. La LED brille bien, sans danger.`, `${cal}، أي {${mA(q.i)}}. يضيء المصباح جيداً دون خطر.`);
  }
}, {
  n: ['Dans la LED, vue de très près', 'داخل المصباح، عن قرب شديد'], h: 200,
  c: [['s', 'v', 1, ['branchement', 'التوصيل'], [[1, ['dans le bon sens', 'في الاتجاه الصحيح']], [0, ['à l’envers', 'بالمقلوب']]]]],
  d: (s, ar) => jonction(ar, s.v, 1),
  o: (s, ar) => s.v ? x(ar, 'Les électrons et les trous se rencontrent au milieu. Chaque rencontre donne un grain de lumière.', 'تلتقي الإلكترونات والثقوب في الوسط. كل لقاء يعطي حبّة ضوء.') : x(ar, 'La pile tire les électrons d’un côté et les trous de l’autre. Au milieu, il n’y a plus rien : pas de courant, pas de lumière.', 'تجذب البطارية الإلكترونات إلى جهة والثقوب إلى الجهة الأخرى. يفرغ الوسط: لا تيار ولا ضوء.')
}];

/* ------------------------------------------------------------ LED RVB : mélange de lumières */
F.rgb = [{
  n: ['Mélange les lumières', 'امزج الأضواء'], h: 196,
  c: [['r', 'r', [0, 255, 5, 255], ['rouge', 'أحمر'], v => String(v)], ['r', 'g', [0, 255, 5, 100], ['vert', 'أخضر'], v => String(v)], ['r', 'b', [0, 255, 5, 0], ['bleu', 'أزرق'], v => String(v)]],
  d: s => `<g style="isolation:isolate"><rect x="0" y="0" width="360" height="196" rx="12" fill="#0A111C"/>${[[150, 76, `rgb(${s.r},0,0)`], [210, 76, `rgb(0,${s.g},0)`], [180, 126, `rgb(0,0,${s.b})`]].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="56" style="fill:${c};mix-blend-mode:screen"/>`).join('')}</g>${[[150, 76], [210, 76], [180, 126]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="56" style="fill:none;stroke:#fff;stroke-opacity:.45"/>`).join('')}<g class="blanc">${txt(84, 36, 'R', { a: 'middle' })}${txt(276, 36, 'G', { a: 'middle' })}${txt(258, 160, 'B', { a: 'middle' })}</g>`,
  o: (s, ar) => x(ar, `Au centre, les trois lumières se mélangent : {(${s.r}, ${s.g}, ${s.b})}. La couleur vue est : ${nomCouleur(s.r, s.g, s.b)}.`, `في الوسط تمتزج الأضواء الثلاثة: {(${s.r}, ${s.g}, ${s.b})}. اللون الذي نراه: ${nomCouleur(s.r, s.g, s.b, 1)}.`)
}];
F.rgbmod = F.rgb;

/* ------------------------------------------------------------ diode : courbe, puis jonction */
const idio = u => 20 * (Math.exp((u - 0.7) / 0.045));
F.diode = [{
  n: ['Le courant selon la tension', 'التيار حسب الجهد'], h: 224,
  c: [['r', 'u', [0, 0.76, 0.02, 0.7], ['tension aux bornes', 'الجهد بين الطرفين'], v => nb(v, 2) + ' V']],
  d: (s, ar) => courbe({ X: [0, 0.8, [0, 0.2, 0.4, 0.6, 0.8], x(ar, 'tension (V)', 'الجهد (V)')], Y: [0, 80, [0, 20, 40, 60, 80], x(ar, 'courant (mA)', 'التيار (mA)')], fn: idio, v: s.u, rf: [['x', 0.7, '0,7 V', -6]] }, ar),
  o: (s, ar) => { const i = idio(s.u); return i < 0.5 ? x(ar, `À {${nb(s.u, 2)} V}, la barrière tient : presque aucun courant ne passe.`, `عند {${nb(s.u, 2)} V} الحاجز صامد: لا يمرّ تيار تقريباً.`) : i < 12 ? x(ar, `À {${nb(s.u, 2)} V}, la barrière cède un peu : environ {${mA(i)}}.`, `عند {${nb(s.u, 2)} V} يبدأ الحاجز بالانفتاح: نحو {${mA(i)}}.`) : x(ar, `À {${nb(s.u, 2)} V}, le courant passe bien : environ {${nb(i, 0)} mA}. Un petit peu plus de tension, et il monte très vite.`, `عند {${nb(s.u, 2)} V} يمرّ التيار جيداً: نحو {${nb(i, 0)} mA}. زيادة صغيرة في الجهد ترفعه بسرعة كبيرة.`); }
}, {
  n: ['Dans la diode, vue de très près', 'داخل الديود، عن قرب شديد'], h: 200,
  c: [['s', 'v', 1, ['branchement', 'التوصيل'], [[1, ['dans le bon sens', 'في الاتجاه الصحيح']], [0, ['à l’envers', 'بالمقلوب']]]]],
  d: (s, ar) => jonction(ar, s.v),
  o: (s, ar) => s.v ? x(ar, 'La pile pousse les électrons et les trous vers le milieu. Ils passent la barrière : le courant circule.', 'تدفع البطارية الإلكترونات والثقوب نحو الوسط. تعبر الحاجز: يسري التيار.') : x(ar, 'La pile écarte les électrons et les trous. La zone vide s’élargit : le courant ne passe pas.', 'تبعد البطارية الإلكترونات والثقوب. تتّسع المنطقة الفارغة: لا يمرّ التيار.')
}];

/* ------------------------------------------------------------ condensateur */
F.cap = [{
  n: ['Remplir et vider', 'الملء والتفريغ'], h: 224,
  c: [['s', 'm', 0, ['action', 'العملية'], [[0, ['remplir', 'ملء']], [1, ['vider', 'تفريغ']]]], ['r', 't', [0, 5, 0.1, 1], ['temps', 'الزمن'], v => nb(v) + ' s']],
  d: (s, ar) => courbe({ X: [0, 5, [0, 1, 2, 3, 4, 5], x(ar, 'temps (s)', 'الزمن (s)')], Y: [0, 9, [0, 3, 6, 9], x(ar, 'tension (V)', 'الجهد (V)')], fn: t => s.m ? 9 * Math.exp(-t) : 9 * (1 - Math.exp(-t)), v: s.t, rf: [['x', 1, 'τ = 1 s']] }, ar),
  o: (s, ar) => { const p = s.m ? Math.exp(-s.t) : 1 - Math.exp(-s.t), v = nb(9 * p, 1), q = nb(p * 100, 0); return x(ar, `Pile de 9 V, 10 kΩ et 100 µF. Après {${nb(s.t)} s}, il est rempli à {${q} %} : {${v} V}.${Math.abs(s.t - 1) < 0.05 ? ' C’est la durée τ.' : s.t >= 5 ? (s.m ? ' Il est vide.' : ' On le considère plein.') : ''}`, `بطارية 9 V مع 10 kΩ و100 µF. بعد {${nb(s.t)} s} يكون ممتلئاً بنسبة {${q} %}: {${v} V}.${Math.abs(s.t - 1) < 0.05 ? ' هذه هي المدة τ.' : s.t >= 5 ? (s.m ? ' لقد فرغ.' : ' نعتبره ممتلئاً.') : ''}`); }
}];

/* ------------------------------------------------------------ transistor : le robinet et le circuit */
const npnCalc = s => { const m = 50, i = Math.min(s.i * 100, m); return { i, k: i / m, sat: s.i * 100 >= m }; };
F.npn = [{
  n: ['Ouvre le robinet', 'افتح الصنبور'], h: 250, outil: 1,
  c: [['r', 'i', [0, 1, 0.05, 0.2], ['courant de la base', 'تيار القاعدة'], v => nb(v, 2) + ' mA']],
  d: (s, ar) => {
    const q = npnCalc(s), k = q.k, w = 30 * k; let g = re(76, 14, 34, 86, 'eau', 0) + (k ? re(93 - w / 2, 126, w, 92, 'eau', 0) : '') + tr('M76 14V96M110 14V96M76 130V206M110 130V206', 'o') + re(68, 96, 50, 34, 'f', 5) + re(78, 102 + 22 * k * 0, 30, 22, 'vide', 2) + (k ? re(93 - w / 2, 102, w, 22, 'eau', 0) : '');
    const a = (-70 + 70 * k) * PI / 180, X = 68, Y = 113; g += li(X, Y, X - 34 * Math.cos(a), Y + 34 * Math.sin(a), 'manche') + ro(X, Y, 5, 'k') + txt(122, 34, x(ar, 'arrivée', 'الوصول'), { s: 13, c: 'mu' }) + txt(122, 210, x(ar, 'sortie', 'الخروج'), { s: 13, c: 'mu' }) + txt(8, 158, x(ar, 'poignée', 'المقبض'), { s: 13, c: 'mu' });
    g += cable('M272 26V52M272 80V100L236 122M236 142L272 164V214', q.i > 0.5) + cable('M184 132H236', s.i > 0) + tr('M236 110V154', 'o gros') + fleche(250, 150.6, 266, 160.4) + lampe(272, 66, k) + past(272, 14, x(ar, '+ 5 V', '+ 5 V'), 'p') + past(272, 226, 'GND', 'n') + txt(184, 122, nb(s.i, 2) + ' mA', { s: 14 }) + txt(184, 152, x(ar, 'base', 'القاعدة'), { s: 13, c: 'mu' }) + txt(284, 104, nb(q.i, 0) + ' mA', { s: 18 }) + txt(284, 122, x(ar, 'collecteur', 'المجمّع'), { s: 13, c: 'mu' }) + txt(284, 176, x(ar, 'émetteur', 'الباعث'), { s: 13, c: 'mu' }); return g;
  },
  o: (s, ar) => { const q = npnCalc(s); return !s.i ? x(ar, 'La base ne reçoit rien : le robinet est fermé et la lampe est éteinte.', 'القاعدة لا يصلها شيء: الصنبور مغلق والمصباح مطفأ.') : q.sat ? x(ar, 'Le robinet est ouvert en grand : le transistor est saturé. Plus de courant à la base ne change rien, la lampe prend déjà tout ce qu’elle demande.', 'الصنبور مفتوح بالكامل: الترانزستور مشبع. زيادة تيار القاعدة لا تغيّر شيئاً، فالمصباح يأخذ كل ما يحتاجه.') : x(ar, `{100 × ${nb(s.i, 2)} = ${nb(q.i, 0)} mA}. Un tout petit courant en commande un 100 fois plus grand.`, `{100 × ${nb(s.i, 2)} = ${nb(q.i, 0)} mA}. تيار صغير جداً يتحكّم في تيار أكبر منه 100 مرة.`); }
}];

/* ------------------------------------------------------------ bouton : résistance de rappel */
F.button = [{
  n: ['Ce que lit la carte', 'ما تقرؤه البطاقة'], h: 244,
  c: [['s', 'm', 0, ['montage', 'التركيب'], [[0, ['10 kΩ vers GND', '10 kΩ نحو GND']], [1, ['INPUT_PULLUP', 'INPUT_PULLUP']]]], ['s', 'a', 0, ['bouton', 'الزر'], [[0, ['relâché', 'غير مضغوط']], [1, ['appuyé', 'مضغوط']]]]],
  d: (s, ar) => {
    const bt = (y, on) => ro(120, y - 16, 4, 'f') + ro(120, y + 16, 4, 'f') + (on ? li(114, y - 22, 114, y + 22, 'o') : li(102, y - 22, 102, y + 22, 'o')) + li(on ? 114 : 102, y, on ? 88 : 76, y, 'o') + li(on ? 88 : 76, y - 9, on ? 88 : 76, y + 9, 'o'), on = s.a, haut = s.m ? !on : on; let g = '';
    if (!s.m) g += cable('M120 28V56', on) + bt(76, on) + (on ? cable('M120 60V92', 1) : '') + cable('M120 96V146M120 190V214', on) + resi(120, 168, '10 kΩ', 1); else g += cable('M120 28V42M120 86V160', on) + resi(120, 64, x(ar, 'dans la carte', 'داخل البطاقة'), 1) + bt(180, on) + (on ? cable('M120 164V196', 1) : '') + cable('M120 200V214', on);
    const n = s.m ? 128 : 124; return g + past(120, 16, '5V', 'p') + past(120, 228, 'GND', 'n') + cable(`M120 ${n}H232`, 0) + S.noeud(120, n) + lit(232, n - 32, 118, 64, x(ar, 'la broche lit', 'يقرأ المنفذ'), haut ? 'HIGH' : 'LOW', haut);
  },
  o: (s, ar) => s.m ? (s.a ? x(ar, 'Appuyé : le bouton relie la broche à GND. La carte lit {LOW}.', 'مضغوط: يصل الزر المنفذ بـ GND. تقرأ البطاقة {LOW}.') : x(ar, 'Relâché : la résistance cachée dans la carte tient la broche au +. La carte lit {HIGH}.', 'غير مضغوط: المقاومة داخل البطاقة تُبقي المنفذ على +. تقرأ البطاقة {HIGH}.')) : (s.a ? x(ar, 'Appuyé : le bouton relie la broche au 5 V. La carte lit {HIGH}. Dans la résistance, il ne passe que {0,5 mA}.', 'مضغوط: يصل الزر المنفذ بـ 5 V. تقرأ البطاقة {HIGH}. ولا يمرّ في المقاومة سوى {0,5 mA}.') : x(ar, 'Relâché : la résistance de 10 kΩ tient la broche à GND. La carte lit {LOW}.', 'غير مضغوط: مقاومة 10 kΩ تُبقي المنفذ على GND. تقرأ البطاقة {LOW}.'))
}];

/* ------------------------------------------------------------ interrupteurs : ET, OU */
F.switch = [{
  n: ['Deux interrupteurs, une lampe', 'قاطعان ومصباح واحد'], h: 200,
  c: [['s', 'm', 0, ['montage', 'التركيب'], [[0, ['en série', 'على التسلسل']], [1, ['en parallèle', 'على التفرّع']]]], ['s', 'a', 1, ['interrupteur A', 'القاطع A'], [[0, ['ouvert', 'مفتوح']], [1, ['fermé', 'مغلق']]]], ['s', 'b', 0, ['interrupteur B', 'القاطع B'], [[0, ['ouvert', 'مفتوح']], [1, ['fermé', 'مغلق']]]]],
  d: (s, ar) => {
    const it = (a, b, on, n) => ro(a - 22, b, 4, 'f') + ro(a + 22, b, 4, 'f') + (on ? li(a - 18, b, a + 18, b, 'o') : li(a - 19, b - 3, a + 17, b - 24, 'o')) + txt(a, b + 22, n, { a: 'middle' }), on = s.m ? s.a || s.b : s.a && s.b;
    let g = s.m ? cable('M44 62V62H100V36H128', s.a) + cable('M172 36H212V62H300V98', s.a) + cable('M44 62H100V88H128', s.b) + cable('M172 88H212V62H300V98', s.b) + (s.a ? cable('M128 36H172', 1) : '') + (s.b ? cable('M128 88H172', 1) : '') + it(150, 36, s.a, '') + it(150, 88, s.b, '') + txt(150, 22, s.a ? 'A' : '', { a: 'middle' }) + (s.a ? '' : txt(182, 26, 'A', {})) + txt(150, 112, 'B', { a: 'middle' }) : cable('M44 62V44H88M132 44H168M212 44H300V98', on) + (on ? cable('M88 44H212', 1) : '') + it(110, 44, s.a, 'A') + it(190, 44, s.b, 'B');
    return g + cable('M300 126V182H44V160', on) + pile(44, 111, '4,5 V') + lampe(300, 112, on ? 1 : 0);
  },
  o: (s, ar) => { const on = s.m ? s.a || s.b : s.a && s.b; return x(ar, (s.m ? 'En parallèle, chaque interrupteur ouvre son propre chemin. Un seul fermé suffit : c’est un OU.' : 'En série, le courant traverse A puis B. Il faut les deux fermés : c’est un ET.') + (on ? ' La lampe est allumée.' : ' La lampe est éteinte.'), (s.m ? 'على التفرّع لكل قاطع طريقه الخاص. يكفي قاطع واحد مغلق: هذه «أو».' : 'على التسلسل يعبر التيار A ثم B. يجب أن يكون الاثنان مغلقين: هذه «و».') + (on ? ' المصباح مشتعل.' : ' المصباح مطفأ.')); }
}];

/* ------------------------------------------------------------ potentiomètre */
F.pot = [{
  n: ['Déplace le curseur', 'حرّك المنزلق'], h: 190,
  c: [['r', 'p', [0, 100, 1, 50], ['position du curseur', 'موضع المنزلق'], v => v + ' %']],
  d: (s, ar) => { const X = 56 + 248 * s.p / 100, R2 = s.p / 10, us = s.p / 20; return re(56, 96, 248, 22, 'piste', 4) + re(56, 96, X - 56, 22, 'plein', 4) + fil([56, 107], [30, 107], [30, 142]) + fil([304, 107], [330, 107], [330, 142]) + past(30, 156, 'GND', 'n') + past(330, 156, '5V', 'p') + fleche(X, 56, X, 93) + lit(borne(X - 52, 4, 252), 4, 104, 52, x(ar, 'curseur', 'المنزلق'), nb(us, 2) + ' V', 1) + (s.p > 14 ? txt((56 + X) / 2, 140, 'R2 = ' + nb(R2) + ' kΩ', { a: 'middle', s: 14 }) : '') + (s.p < 86 ? txt((304 + X) / 2, 140, 'R1 = ' + nb(10 - R2) + ' kΩ', { a: 'middle', s: 14 }) : ''); },
  o: (s, ar) => { const r = nb(s.p / 10), u = nb(s.p / 20, 2), n = Math.floor(s.p / 100 * 1023); return x(ar, `{Us = 5 × ${r} ÷ 10 = ${u} V}. La carte lit {${n}}.`, `{Us = 5 × ${r} ÷ 10 = ${u} V}. تقرأ البطاقة {${n}}.`); }
}];

/* ------------------------------------------------------------ photorésistance */
const rldr = p => 200 * Math.pow(1 / 200, p / 100);
F.ldr = [{
  n: ['Change la lumière', 'غيّر الضوء'], h: 240,
  c: [['r', 'p', [0, 100, 1, 57], ['lumière', 'الضوء'], (v, ar) => v < 12 ? x(ar, 'noir', 'ظلام') : v < 45 ? x(ar, 'pénombre', 'ضوء خافت') : v < 75 ? x(ar, 'lumière faible', 'ضوء ضعيف') : x(ar, 'plein jour', 'ضوء النهار')]],
  d: (s, ar) => { const R = rldr(s.p), us = 5 * 10 / (R + 10), k = s.p / 100; let g = ''; for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = 26 + 14 * k; g += k > 0.05 ? li(72 + 24 * Math.cos(a), 56 + 24 * Math.sin(a), 72 + r * Math.cos(a), 56 + r * Math.sin(a), 'ray') : ''; } g += ro(72, 56, 18, 'jn', `opacity:${c1(0.12 + 0.88 * k)}`) + ro(72, 56, 18, 'o') + [0, 1, 2].map(i => k > 0.05 ? fleche(58 + i * 16, 102, 58 + i * 16, 102 + 8 + 20 * k, 'ray') : '').join('') + ro(72, 172, 34, 'cds') + tr('M52 158h34a5 5 0 0 1 0 10h-28a5 5 0 0 0 0 10h28a5 5 0 0 1 0 10h-34', 'pis') + li(62, 206, 62, 236, 'patte') + li(82, 206, 82, 236, 'patte'); return g + diviseur(ar, 258, 'R', ohm(R * 1000), us); },
  o: (s, ar) => { const R = rldr(s.p), us = 5 * 10 / (R + 10); return x(ar, `La photorésistance vaut {${ohm(R * 1000)}}. {Us = 5 × 10 ÷ (${nb(R)} + 10) = ${nb(us, 2)} V}, la carte lit environ {${nb(us / 5 * 1023, 0)}}.`, `قيمة المقاومة الضوئية {${ohm(R * 1000)}}. {Us = 5 × 10 ÷ (${nb(R)} + 10) = ${nb(us, 2)} V}، وتقرأ البطاقة نحو {${nb(us / 5 * 1023, 0)}}.`); }
}];
F.ldrmod = F.ldr;

/* ------------------------------------------------------------ moteur : la bobine entre les aimants */
F.motor = [{
  n: ['La bobine entre deux aimants', 'الملفّ بين مغناطيسين'], h: 214,
  c: [['r', 'a', [0, 360, 15, 30], ['position de la bobine', 'موضع الملفّ'], v => v + '°'], ['s', 'k', 1, ['collecteur', 'المبدّل'], [[1, ['avec', 'مع مبدّل']], [0, ['sans', 'دون مبدّل']]]]],
  d: (s, ar) => {
    const t = s.a * PI / 180, C = [180, 104], r = 58, co = Math.cos(t), si = Math.sin(t), A = [C[0] + r * co, C[1] - r * si], B = [C[0] - r * co, C[1] + r * si], pa = s.k ? co >= 0 : true, bord = Math.abs(co) < 0.05;
    const cote = (P, sort) => ro(P[0], P[1], 13, 'f') + (sort ? ro(P[0], P[1], 4, 'k') : tr(`M${c1(P[0] - 5)} ${c1(P[1] - 5)}l10 10m0 -10l-10 10`, 'o')) + (bord ? '' : fleche(P[0], P[1] + (sort ? -16 : 16), P[0], P[1] + (sort ? -46 : 46), 'force'));
    let g = re(10, 44, 62, 120, 'nord', 6) + re(288, 44, 62, 120, 'sud', 6) + txt(41, 112, 'N', { a: 'middle', s: 26, c: 'sur' }) + txt(319, 112, 'S', { a: 'middle', s: 26, c: 'sur' }); [66, 104, 142].forEach(y => { g += fleche(78, y, 282, y, 'q'); });
    return g + li(A[0], A[1], B[0], B[1], 'bob') + ro(C[0], C[1], 5, 'k') + cote(A, pa) + cote(B, !pa) + txt(180, 206, x(ar, 'point : le courant vient vers toi · croix : il s’éloigne', 'نقطة: التيار قادم نحوك · صليب: يبتعد'), { a: 'middle', s: 12, c: 'mu' });
  },
  o: (s, ar) => { const co = Math.cos(s.a * PI / 180); return Math.abs(co) < 0.05 ? x(ar, 'La bobine est debout : les forces ne la font plus tourner. Son élan lui fait passer ce point.', 'الملفّ عمودي: لم تعد القوى تديره. اندفاعه يجعله يعبر هذه النقطة.') : s.k ? x(ar, 'Une force monte à droite, l’autre descend à gauche : la bobine tourne. Le collecteur inverse le courant à chaque demi-tour, alors elle tourne toujours dans le même sens.', 'قوّة إلى أعلى على اليمين وقوّة إلى أسفل على اليسار: يدور الملفّ. يعكس المبدّل التيار كل نصف دورة، فيدور دائماً في الاتجاه نفسه.') : co > 0 ? x(ar, 'Pour l’instant, les forces font tourner la bobine. Continue après 90°.', 'الآن تدير القوى الملفّ. واصل بعد 90°.') : x(ar, 'Sans collecteur, les forces sont maintenant inversées : elles ramènent la bobine en arrière. Le moteur s’arrête.', 'دون مبدّل انعكست القوى الآن: تعيد الملفّ إلى الخلف. يتوقّف المحرّك.'); }
}];

/* ------------------------------------------------------------ buzzer : la note */
F.buzzer = [{
  n: ['Une note, une vitesse de vibration', 'لكل نغمة سرعة اهتزاز'], h: 176,
  c: [['s', 'k', 5, ['note', 'النغمة'], NOTES.map((q, i) => [i, [q[0], q[1]]])], ['b', 'son', ['Écouter la note', 'اسمع النغمة']]],
  son: s => NOTES[s.k][2],
  d: (s, ar) => { const f = NOTES[s.k][2], T = 1000 / f, L = []; let t = 0; while (t < 10) { L.push([Math.min(T / 2, 10 - t), 1]); t += T / 2; if (t < 10) L.push([Math.min(T / 2, 10 - t), 0]); t += T / 2; } let g = li(40, 126, 350, 126, 'ax'); [0, 2, 4, 6, 8, 10].forEach(q => { g += li(40 + q * 31, 126, 40 + q * 31, 131, 'ax') + txt(40 + q * 31, 146, String(q), { a: 'middle', c: 'gr' }); }); return g + txt(34, 62, '5 V', { a: 'end', c: 'gr' }) + txt(34, 122, '0', { a: 'end', c: 'gr' }) + tr(creneaux(L, 40, 350, 118, 58), 'cv') + txt(350, 170, x(ar, 'temps (ms)', 'الزمن (ms)'), { a: 'end', c: 'nx' }) + li(40, 44, 40 + T * 31, 44, 'rf') + li(40, 38, 40, 50, 'ax') + li(40 + T * 31, 38, 40 + T * 31, 50, 'ax') + txt(40 + T * 15.5, 32, 'T = ' + nb(T, 1) + ' ms', { a: 'middle', s: 14 }); },
  o: (s, ar) => { const [f, a, h] = NOTES[s.k]; return x(ar, `La note ${f} : {${h} Hz}. La membrane bat ${h} fois par seconde, une fois toutes les {${nb(1000 / h, 1)} ms}.`, `نغمة ${a}: {${h} Hz}. يهتزّ الغشاء {${h}} مرة في الثانية، مرة كل {${nb(1000 / h, 1)} ms}.`); }
}];

/* ------------------------------------------------------------ servomoteur */
F.servo = [{
  n: ['La durée donne l’angle', 'المدّة تحدّد الزاوية'], h: 196,
  c: [['r', 'a', [0, 180, 5, 90], ['angle demandé', 'الزاوية المطلوبة'], v => v + '°']],
  d: (s, ar) => { const w = 1 + s.a / 180, t = (180 - s.a) * PI / 180, C = [272, 124]; let g = li(20, 126, 176, 126, 'ax'); [0, 1, 2, 3].forEach(q => { g += li(24 + q * 48, 126, 24 + q * 48, 131, 'ax') + txt(24 + q * 48, 146, String(q), { a: 'middle', c: 'gr' }); }); g += tr(`M14 118H24V62H${c1(24 + w * 48)}V118H176`, 'cv') + txt(24 + w * 24, 50, nb(w, 2) + ' ms', { a: 'middle' }) + txt(176, 170, x(ar, 'temps (ms)', 'الزمن (ms)'), { a: 'end', c: 'nx' }); g += tr('M200 124A72 72 0 0 1 344 124', 'q') + txt(198, 146, '0°', { a: 'middle', c: 'gr' }) + txt(272, 42, '90°', { a: 'middle', c: 'gr' }) + txt(344, 146, '180°', { a: 'middle', c: 'gr' }) + re(244, 104, 56, 62, 'bleu', 6) + li(C[0], C[1], C[0] + 62 * Math.cos(t), C[1] - 62 * Math.sin(t), 'bras') + ro(C[0], C[1], 9, 'f'); return g; },
  o: (s, ar) => { const w = nb(1 + s.a / 180, 2); return x(ar, `La carte envoie une impulsion de {${w} ms}, 50 fois par seconde. Le bras va à {${s.a}°} et y reste.`, `ترسل البطاقة نبضة مدّتها {${w} ms}، 50 مرة في الثانية. يذهب الذراع إلى {${s.a}°} ويبقى فيها.`); }
}];

/* ------------------------------------------------------------ plaque d'essai */
F.bread = [{
  n: ['Quels trous sont reliés ?', 'أي ثقوب موصولة؟'], h: 234,
  c: [['s', 'z', 0, ['montre-moi', 'أرني'], [[0, ['une colonne', 'عموداً']], [1, ['la colonne d’en face', 'العمود المقابل']], [2, ['le rail +', 'خط +']], [3, ['le rail −', 'خط −']]]]],
  d: s => {
    const X = i => 30 + i * 20, H1 = [70, 84, 98, 112, 126], H2 = [154, 168, 182, 196, 210], vu = (i, y) => [i === 5 && H1.includes(y), i === 5 && H2.includes(y), y === 26, y === 42][s.z], lame = [[122, 62, 16, 72], [122, 146, 16, 72], [21, 18, 318, 16], [21, 34, 318, 16]][s.z];
    return re(8, 6, 344, 222, 'plaque', 8) + li(22, 14, 338, 14, 'w p') + li(22, 54, 338, 54, 'w b') + re(8, 136, 344, 8, 'rain', 0) + re(...lame, 'lame', 6) + [26, 42, ...H1, ...H2].map(y => [...Array(16).keys()].map(i => ro(X(i), y, 3.4, vu(i, y) ? 'trou1 vu' : 'trou1')).join('')).join('');
  },
  o: (s, ar) => [x(ar, 'Ces 5 trous partagent la même lame de métal. Deux pattes plantées ici se touchent.', 'هذه الثقوب الخمسة تتقاسم الشريحة المعدنية نفسها. ساقان هنا تتلامسان.'), x(ar, 'De l’autre côté de la rainure, c’est une autre lame. Les deux colonnes ne se touchent pas.', 'في الجهة الأخرى من الأخدود شريحة أخرى. العمودان لا يتلامسان.'), x(ar, 'Le rail + relie tous les trous de sa ligne. On y met le + de la pile.', 'خط + يصل كل ثقوب سطره. نضع فيه + البطارية.'), x(ar, 'Le rail − relie aussi toute sa ligne. On y met le − de la pile.', 'خط − يصل أيضاً كل سطره. نضع فيه − البطارية.')][s.z]
}];

/* ------------------------------------------------------------ multimètre */
F.meter = [{
  n: ['Où le brancher ?', 'أين نوصّله؟'], h: 236,
  c: [['s', 'z', 0, ['je mesure', 'أقيس'], [[0, ['la tension', 'الجهد']], [1, ['le courant', 'التيار']], [2, ['la résistance', 'المقاومة']]]]],
  d: (s, ar) => {
    const app = (a, b, v, l) => re(a - 42, b - 30, 84, 60, 'app', 10) + re(a - 34, b - 23, 68, 28, 'ecran', 4) + txt(a, b - 3, v, { a: 'middle', s: 16, c: 'enc2' }) + txt(a, b + 22, l, { a: 'middle', s: 14, c: 'sur' });
    if (s.z === 2) return resi(180, 176, '220 Ω') + tr('M156 176H96V100H138', 'w n') + tr('M204 176H264V100H222', 'w p') + app(180, 90, '220 Ω', 'Ω') + txt(180, 222, x(ar, 'pas de pile, pièce seule', 'دون بطارية، القطعة وحدها'), { a: 'middle', s: 13, c: 'mu' });
    let g = pile(52, 130, '4,5 V') + cable(s.z ? 'M52 82V44H138' : 'M52 82V44H300V108', 1) + cable('M300 152V214H52V178', 1) + resi(300, 130, '', 1) + txt(318, 135, '220 Ω', { s: 14 }); if (s.z === 1) g += cable('M222 44H300V108', 1) + app(180, 46, '20 mA', 'A'); else g += tr('M300 92H252', 'w p') + tr('M300 168H252V150', 'w n') + tr('M252 92V112', 'w p') + app(210, 131, '4,5 V', 'V') + S.noeud(300, 92) + S.noeud(300, 168); return g;
  },
  o: (s, ar) => [x(ar, 'La tension se mesure en parallèle : on pose les deux fils aux deux bouts de la pièce. Le circuit reste fermé.', 'يُقاس الجهد على التفرّع: نضع السلكين على طرفي القطعة. تبقى الدارة مغلقة.'), x(ar, 'Le courant se mesure en série : on ouvre le circuit et tout le courant traverse l’appareil. {4,5 ÷ 220 = 0,020 A}', 'يُقاس التيار على التسلسل: نفتح الدارة ويعبر كل التيار الجهاز. {4,5 ÷ 220 = 0,020 A}'), x(ar, 'La résistance se mesure sur une pièce seule, sans pile. L’appareil envoie lui-même un petit courant.', 'تُقاس المقاومة على قطعة وحدها دون بطارية. الجهاز نفسه يرسل تياراً صغيراً.')][s.z]
}];

const api = { F, COUL, LEDS, NOTES, nb, ohm, mA, x, borne, c1, li, re, ro, cable, lampe, past, resi, pile, lit, courbe, creneaux, diviseur, jonction, PI };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HubFigures = api;
})(typeof window !== 'undefined' ? window : globalThis);

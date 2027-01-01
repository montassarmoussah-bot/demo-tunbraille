/* Hub STEM4ALL · atelier libre : projets du jeune, composants posés et câblés tout seuls sur une plaque d'essai, à côté de l'Arduino Uno · by TunBraille · Project STEM4ALL
   Un projet : { i, n nom, p [{ c composant, b broches, o réglages }], m activité dont on reprend le montage, t date } */
(function (root) {
'use strict';
const D = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'], P = ['9', '10', '11', '6', '5', '3'], AN = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const env = (e, min, max, u, l, st) => ({ k: 'env', e, min, max, st: st || 1, u, l });
const COL = [['red', ['Rouge', 'أحمر']], ['green', ['Verte', 'أخضر']], ['yellow', ['Jaune', 'أصفر']], ['blue', ['Bleue', 'أزرق']], ['white', ['Blanche', 'أبيض']]];
/* t pièce tout-en-un, utilisée seulement quand il n'y a plus de place sur les plaques · w largeur · a placée devant (broches analogiques) · s signaux [borne, famille de broches, couleur du fil, nom] · v borne +, g borne − */
const C = {
  led: { t: 'ledmod', w: 2.4, s: [['sig', 'P', 'o']], g: 'gnd', o: { c: 'red' }, n: ['LED', 'مصباح LED'], d: ['S’allume et se règle.', 'يشتعل ويُضبط ضوؤه.'] },
  rgb: { t: 'rgbmod', w: 3.2, s: [['r', 'P', 'r', ['rouge', 'أحمر']], ['g', 'P', 'g', ['vert', 'أخضر']], ['b', 'P', 'b', ['bleu', 'أزرق']]], g: 'gnd', n: ['LED RVB', 'مصباح RGB'], d: ['Toutes les couleurs.', 'كل الألوان.'] },
  btn: { t: 'btnmod', w: 2.8, s: [['out', 'D', 'b']], v: 'vcc', g: 'gnd', n: ['Bouton', 'زر ضغط'], d: ['Donne HIGH quand on appuie.', 'يعطي HIGH عندما نضغط.'] },
  buz: { t: 'buzzer', w: 2.6, s: [['+', 'D', 'p']], g: '-', n: ['Buzzer', 'طنّان'], d: ['Joue des notes.', 'يعزف نغمات.'] },
  srv: { t: 'servo', w: 3.2, s: [['sig', 'D', 'o']], v: 'vcc', g: 'gnd', n: ['Servomoteur', 'محرّك سيرفو'], d: ['Va à un angle précis.', 'يذهب إلى زاوية محدّدة.'] },
  mot: { t: 'l9110', w: 3.8, s: [['ia', 'P', 'y', ['avant', 'أمام']], ['ib', 'P', 'g', ['arrière', 'خلف']]], v: 'vcc', g: 'gnd', plus: 'motor', n: ['Moteur avec pilote', 'محرّك مع مشغّله'], d: ['Tourne dans les deux sens.', 'يدور في الاتجاهين.'] },
  son: { t: 'sonar', w: 3.6, s: [['trig', 'D', 'y', ['TRIG', 'TRIG']], ['echo', 'D', 'g', ['ECHO', 'ECHO']]], v: 'vcc', g: 'gnd', one: 1, n: ['Distance (ultrasons)', 'المسافة (فوق صوتي)'], d: ['Mesure en centimètres.', 'يقيس بالسنتيمتر.'] },
  dht: { t: 'dht', w: 2.8, s: [['data', 'D', 'y']], v: 'vcc', g: 'gnd', one: 1, n: ['Température et humidité', 'الحرارة والرطوبة'], d: ['Capteur DHT11.', 'حسّاس DHT11.'] },
  pot: { t: 'potmod', w: 2.8, a: 1, s: [['out', 'A', 'y']], v: 'vcc', g: 'gnd', o: { x: 0.5 }, n: ['Potentiomètre', 'مقاومة متغيّرة'], d: ['Un bouton à tourner.', 'زر ندوّره.'] },
  ldr: { t: 'ldrmod', w: 2.8, a: 1, s: [['out', 'A', 'y']], v: 'vcc', g: 'gnd', n: ['Lumière', 'الضوء'], d: ['Mesure la lumière de la pièce.', 'يقيس ضوء الغرفة.'] },
  sol: { t: 'soil', w: 3.6, a: 1, s: [['out', 'A', 'y']], v: 'vcc', g: 'gnd', one: 1, n: ['Humidité du sol', 'رطوبة التربة'], d: ['Pour une plante.', 'لنبتة.'] },
  ecr: { t: 'oled', w: 3.6, a: 1, s: [['sda', 'SDA', 'g'], ['scl', 'SCL', 'b']], v: 'vcc', g: 'gnd', one: 1, n: ['Écran OLED', 'شاشة OLED'], d: ['Affiche du texte.', 'تعرض نصّاً.'] }
};
const fam = f => f === 'P' || f === 'D' ? D : f === 'A' ? AN : f === 'SDA' ? ['A4'] : ['A5'], first = f => f === 'P' ? P.concat(D) : f === 'D' ? ['2', '4', '7', '8', '12', '13', '3', '5', '6', '9', '10', '11'] : fam(f);
const used = p => new Set(p.flatMap(q => q.b));

/* ------------------------------------------------------------ place des pièces, comme on le ferait à la main (trous : voir plaque.js)
   Une zone est une moitié de plaque : 0 devant, 1 derrière le sillon ; 2 et 3 pareil sur la deuxième plaque.
   Chaque pièce prend quelques colonnes ; ses fils vont au rail + ou − le plus proche. */
const RAILS = ['b', 'h', 'B', 'H'], xr = n => n - 1 + Math.floor((n - 1) / 5) - 14, ORDRE = ['son', 'btn', 'pot', 'ecr', 'rgb', 'dht', 'ldr', 'buz', 'led'], CHEZ = { btn: [5, [0, 1], [2, 3]], pot: [6, [0], [2]], ecr: [11, [1], [3], [2], [0]], rgb: [12, [0], [1], [2], [3]], dht: [6, [1], [3], [0], [2]], ldr: [5, [0], [1], [2], [3]], buz: [5, [1], [0], [3], [2]], led: [3, [0], [1], [2], [3]] };
const RES = (r, tag) => ['res', null, { r, tag }];
function pose(liste, c0, zmax, jeu) {
  const pris = RAILS.map(() => new Set()), rail = {}, p = {}, b = {}, w = [], reste = [], niv = { '+': -1, '-': -1 };
  const T = (z, r, c) => { const s = (z & 1 ? 'jihgf' : 'abcde')['abcde'.indexOf(r)] + c; return z > 1 ? s.toUpperCase() : s; };
  /* trou libre d'un rail, le plus près possible d'une colonne ; les trous 1 et 2 servent à amener le courant */
  const R = (s, z, c) => { const k = s + RAILS[z], u = rail[k] = rail[k] || new Set(); let m = 0; for (let n = 3; n <= 25; n++) if (!u.has(n) && (!m || Math.abs(xr(n) - c + 15.5) < Math.abs(xr(m) - c + 15.5))) m = n; u.add(m); niv[s] = Math.max(niv[s], z); return 'bb.' + k + m; };
  const loge = ([l, ...Z]) => { for (const zs of Z) if (zs[0] <= zmax) for (let c = c0; c + l - 1 <= 30; c++) { let ok = true; for (let i = c; i < c + l + jeu && ok; i++) if (zs.some(z => pris[z].has(i))) ok = false; if (!ok) continue; for (let i = c; i < c + l + jeu; i++) zs.forEach(z => pris[z].add(i)); return [zs[0], c]; } return null; };
  const devant = liste.some(k => k[0].c === 'son'), L = liste.filter(k => ORDRE.includes(k[0].c)).sort((a, k) => ORDRE.indexOf(a[0].c) - ORDRE.indexOf(k[0].c));
  for (const [q, d, id] of L) {
    const [n0, n1, n2] = q.b.map(pinT), B = (z, r, c) => 'bb.' + T(z, r, c), met = (k, o, h) => { p[k] = o; b[k] = h; }, f = (x, y, c) => w.push(`${x} ${y} ${c}`);
    /* le capteur de distance regarde l'élève : bord avant de la première plaque, à droite */
    if (q.c === 'son') { for (let i = 13; i <= 30; i++) pris[0].add(i); met(id, ['sonar', null, {}], 'a20 a21 a22 a23'); f(R('+', 0, 11), 'bb.c20', 'r'); f('bb.c23', R('-', 0, 11), 'k'); f('uno.' + n0, 'bb.c21', 'y'); f('bb.c22', 'uno.' + n1, 'g'); continue; }
    const o = loge(CHEZ[q.c]); if (!o) { reste.push(id); continue; } const [z, c] = o, tag = n0;
    if (q.c === 'led') { met(id, ['led', null, Object.assign({}, q.o, { tag })], `${T(z, 'd', c)} ${T(z, 'd', c + 1)}`); met(id + 'r', RES(220, tag), `${T(z, 'a', c + 1)} ${R('-', z, c + 1).slice(3)}`); f('uno.' + n0, B(z, 'b', c), 'o'); }
    if (q.c === 'buz') { met(id, ['buzzer', null, { tag }], `${T(z, 'e', c + 1)} ${T(z, 'e', c + 4)}`); f('uno.' + n0, B(z, 'a', c + 1), 'p'); f(B(z, 'a', c + 4), R('-', z, c + 4), 'k'); }
    if (q.c === 'btn') { met(id, ['button', null, { tag, c: '#2F7DF0' }], `${T(z, 'd', c + 1)} ${T(z, 'd', c + 3)}`); met(id + 'r', RES(10000, tag), `${T(z, 'a', c + 3)} ${R('-', z, c + 3).slice(3)}`); f(R('+', z, c + 1), B(z, 'a', c + 1), 'r'); f(B(z, 'b', c + 3), 'uno.' + n0, 'b'); }
    if (q.c === 'pot') { met(id, ['pot', null, Object.assign({}, q.o, { tag })], [1, 3, 5].map(i => T(z, 'b', c + i)).join(' ')); f(R('+', z, c + 1), B(z, 'a', c + 1), 'r'); f(B(z, 'a', c + 5), R('-', z, c + 5), 'k'); f(B(z, 'a', c + 3), 'uno.' + n0, 'y'); }
    if (q.c === 'ldr') { met(id, ['ldr', null, { tag }], `${T(z, 'd', c + 1)} ${T(z, 'd', c + 3)}`); met(id + 'r', RES(10000, tag), `${T(z, 'a', c + 3)} ${R('-', z, c + 3).slice(3)}`); f(R('+', z, c + 1), B(z, 'a', c + 1), 'r'); f(B(z, 'b', c + 3), 'uno.' + n0, 'y'); }
    if (q.c === 'dht') { met(id, ['dht', null, { tag }], [2, 3, 4].map(i => T(z, z & 1 ? 'd' : 'b', c + i)).join(' ')); f(R('+', z, c + 2), B(z, 'a', c + 2), 'r'); f(B(z, 'a', c + 4), R('-', z, c + 4), 'k'); f(B(z, z & 1 ? 'b' : 'd', c + 3), 'uno.' + n0, 'y'); }
    if (q.c === 'ecr') { const r1 = z & 1 ? 'a' : 'c', r2 = z & 1 ? 'b' : 'd'; met(id, ['oled', null, {}], [4, 5, 6, 7].map(i => T(z, z & 1 ? 'd' : 'a', c + i)).join(' ')); f(B(z, r1, c + 4), R('-', z, c + 4), 'k'); f(R('+', z, c + 5), B(z, r1, c + 5), 'r'); f(B(z, r2, c + 7), 'uno.' + n0, 'g'); f(B(z, r2, c + 6), 'uno.' + n1, 'b'); }
    /* rouge à droite, vert et bleu à gauche : les trois résistances ne se touchent pas */
    if (q.c === 'rgb') { met(id, ['rgb', null, { tag }], [7, 5, 4, 6].map(i => T(z, 'd', c + i)).join(' ')); met(id + 'r', RES(220, n0), `${T(z, 'b', c + 11)} ${T(z, 'b', c + 7)}`); met(id + 'g', RES(220, n1), `${T(z, 'a', c + 1)} ${T(z, 'a', c + 5)}`); met(id + 'b', RES(220, n2), `${T(z, 'b', c)} ${T(z, 'b', c + 4)}`); f('uno.' + n0, B(z, 'e', c + 11), 'r'); f('uno.' + n1, B(z, 'e', c + 1), 'g'); f('uno.' + n2, B(z, 'e', c), 'b'); f(B(z, 'a', c + 6), R('-', z, c + 6), 'k'); }
  }
  /* moteurs, servos et plante restent sur la table, à droite des plaques */
  const X0 = 13.8, dz = devant ? 1 : 0; let k = 0, libre = null;
  liste.filter(q => !ORDRE.includes(q[0].c)).forEach(([q, d, id]) => {
    const tag = pinT(q.b[0]); let X, Z; if (d.plus) { X = X0 + 5.6 * k++; Z = 1.2; } else if (libre) { [X, Z] = libre; libre = null; } else { X = X0 + 5.6 * k++; Z = 0.4; libre = [X, -6.6]; }
    p[id] = [d.t, [X, Z], { tag }]; if (d.plus) p[id + 'm'] = [d.plus, [X, -4.6], { fan: 1 }]; w.push(`${id}.${d.v} ${R('+', dz, 30)} r`, `${id}.${d.g} ${R('-', dz, 30)} ${q.c === 'srv' ? 'n' : 'k'}`); d.s.forEach((s, i) => w.push(`uno.${pinT(q.b[i])} ${id}.${s[0]} ${s[2]}`)); if (d.plus) w.push(`${id}.ma ${id}m.+ o`, `${id}.mb ${id}m.- p`);
  });
  /* le courant : de l'Uno au premier rail, puis d'un rail au suivant */
  const amene = []; if (niv['+'] >= 0) amene.push('uno.5V bb.+b2 r'); if (niv['-'] >= 0) amene.push('uno.GND bb.-b1 k');
  [['b', 'h', 1, 2], ['h', 'B', 2, 1], ['B', 'H', 1, 2]].forEach(([u, v, n1, n2], i) => { if (niv['+'] > i) amene.push(`bb.+${u}${n1} bb.+${v}${n1} r`); if (niv['-'] > i) amene.push(`bb.-${u}${n2} bb.-${v}${n2} k`); });
  return { p, b, w: amene.concat(w), reste, deux: Math.max(niv['+'], niv['-']) > 1 || Object.values(b).some(h => /[A-J]\d/.test(h)) };
}
/* on aère quand il y a de la place, puis on serre, puis on ajoute une deuxième plaque */
function plaque(liste) { let r; for (const [c0, z, j] of [[6, 1, 1], [3, 1, 1], [1, 1, 0], [3, 3, 1], [1, 3, 0]]) { r = pose(liste, c0, z, j); if (!r.reste.length) break; } return r; }
const enListe = p => p.map((q, i) => [q, C[q.c], 'c' + i]).filter(k => k[1]);
/* ajoute un composant sur les premières broches libres ; null s'il n'y a plus de place */
function add(p, c) { const d = C[c], u = used(p), b = []; if (d.one && p.some(q => q.c === c)) return null; for (const s of d.s) { const n = first(s[1]).find(x => !u.has(x)); if (!n) return null; u.add(n); b.push(n); } const q = { c, b }; if (d.o) q.o = Object.assign({}, d.o); p.push(q); if (plaque(enListe(p)).reste.length) { p.pop(); return null; } return q; }
const pinT = b => /^A/.test(b) ? b : 'D' + b;

/* schéma électrique du projet, au format de schemas.js */
function schema(liste) {
  const S = [], n = b => (P.includes(b) ? '~' : '') + b, br = [], mod = (q, d, f) => S.push({ mod: d.n, s: /srv|mot/.test(q.c) ? 'M' : '', f: f.concat([['5V', d.v === 'vcc' && q.c === 'srv' ? '+' : 'VCC', 'p'], ['GND', q.c === 'srv' ? '−' : 'GND', 'n']]) });
  liste.forEach(([q, d]) => {
    if (q.c === 'led') br.push([n(q.b[0]), ['r:220 Ω', 'led']]); else if (q.c === 'rgb') [['rouge|أحمر'], ['verte|أخضر'], ['bleue|أزرق']].forEach(([c], i) => br.push([n(q.b[i]), ['r:220 Ω', 'led:' + c]]));
    else if (q.c === 'btn') S.push({ div: ['5V', 'b', q.b[0], 'r:10 kΩ', 'GND'] }); else if (q.c === 'pot') S.push({ div: ['5V', 'pot:10 kΩ', q.b[0], '', 'GND'] }); else if (q.c === 'ldr') S.push({ div: ['5V', 'ldr', q.b[0], 'r:10 kΩ', 'GND'] });
    else if (q.c === 'buz') S.push({ de: q.b[0], el: ['bz'], a: 'GND' });
    else mod(q, d, d.s.map((s, i) => [q.c === 'ecr' ? q.b[i] : n(q.b[i]), q.c === 'mot' ? ['A-IA', 'A-IB'][i] : q.c === 'srv' ? ['signal', 'إشارة'] : /sol|dht/.test(q.c) ? 'OUT' : { trig: 'Trig', echo: 'Echo', sda: 'SDA', scl: 'SCL' }[s[0]], ['a', 'b'][i] || 'a']));
  });
  if (br.length) S.push({ br, a: 'GND' }); return S.length ? S : undefined;
}
/* projet → montage au format des leçons (voir m1.js) */
function build(pr, HUB) {
  const base = { a: { t: pr.n, i: '', l: [] }, y: [], q: null, own: 1 };
  if (pr.m && HUB.L[pr.m]) { const L = HUB.L[pr.m], v = L.va ? L.va.v[L.va.d] : L; const o = Object.assign({}, L, v, base, { va: null, m: null, ide: 0, carte: 0, trous: 0, px: null, df: null }); if (L.rv) Object.assign(o, { goal: null, flow: [], edit: 1, ms: ['Arène libre : invente ta mission. Touche le plan pour poser une boîte.', 'ساحة حرّة: ابتكر مهمّتك. المس المخطّط لتضع صندوقاً.'] }); return o; }
  const liste = enListe(pr.p), M = plaque(liste), p = { uno: ['uno', [-6.2, 0.2], {}], bb: ['bb', [4.8, -0.4], {}] }, w = M.w, c = [], r = [], e = new Set(), et = []; let snd = 0;
  if (M.deux) p.b2 = ['bb', [4.8, -0.4 - 21 * 2.54 * 0.126], {}]; Object.assign(p, M.p);
  /* projet reçu avec trop de pièces : celles qui n'ont plus de place gardent leur module tout prêt */
  M.reste.forEach((id, n) => { const [q, d] = liste.find(k => k[2] === id); p[id] = [d.t, [-9 + (n % 6) * 4, 8.6 + Math.floor(n / 6) * 5], Object.assign({}, q.o, { back: 1, tag: pinT(q.b[0]) })]; d.s.forEach((s, k) => w.push(`uno.${pinT(q.b[k])} ${id}.${s[0]} ${s[2]}`)); if (d.v) w.push(`uno.5V ${id}.${d.v} r`); w.push(`uno.GND ${id}.${d.g} k`); });
  liste.forEach(([q, d, id]) => {
    et.push([id, q.b.length === 1 ? d.n.map(n => `${n} · ${pinT(q.b[0])}`) : d.n, d.d]);
    const T = (f, a) => [`${f} (${pinT(q.b[0])})`, `${a} (${pinT(q.b[0])})`];
    if (q.c === 'btn') c.push({ k: 'btn', id, l: T('Appuyer', 'اضغط') }); if (q.c === 'pot') c.push({ k: 'rng', id, o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: T('Potentiomètre', 'المقاومة المتغيّرة') }); if (q.c === 'led') c.push({ k: 'opt', id, o: 'c', v: COL, l: T('Couleur', 'اللون'), keep: q });
    if (q.c === 'ldr') e.add('light'); if (q.c === 'son') e.add('dist'); if (q.c === 'dht') { e.add('temp'); e.add('hum'); } if (q.c === 'sol') e.add('water'); if (q.c === 'buz') snd = 1; if (d.a && q.b.length === 1) r.push(`V uno.${q.b[0]} uno.GND`);
  });
  const E = { light: env('light', 0, 1, '%', ['Lumière de la pièce', 'ضوء الغرفة'], 0.01), dist: env('dist', 3, 100, 'cm', ['Distance de l’obstacle', 'بُعد العائق']), temp: env('temp', 0, 45, '°C', ['Température', 'الحرارة']), hum: env('hum', 10, 95, '%', ['Humidité', 'الرطوبة']), water: env('water', 0, 100, '%', ['Eau dans la terre', 'الماء في التربة']) };
  e.forEach(k => c.push(E[k])); return Object.assign(base, { bb: 1, p, b: M.b, w: w.join(' | '), cd: { uno: 0 }, c, r, snd, et, sch: schema(liste), fin: ['Tout est branché. Tu peux écrire ton programme.', 'كل شيء موصول. يمكنك الآن كتابة برنامجك.'], z: pr.p.length ? undefined : 0.9 });
}
/* blocs tout prêts pour les composants du projet, avec leurs broches */
function useful(pr, fly) {
  const out = [], seen = new Set(), sh = v => ({ P: { shadow: { type: 'l_pin', fields: { V: v } } } }), lv = v => ({ V: { shadow: { type: 'l_lvl', fields: { V: v } } } }), put = (t, f, i) => { const b = fly(t, f, i), k = JSON.stringify(b); if (!seen.has(k)) { seen.add(k); out.push(b); } };
  (pr.p || []).forEach(q => { const b = q.b, a = P.includes(b[0]); if (q.c === 'led') { put('io_dw', null, Object.assign(sh(b[0]), lv('HIGH'))); put('io_dw', null, Object.assign(sh(b[0]), lv('LOW'))); if (a) put('io_aw', null, sh(b[0])); } else if (q.c === 'rgb' || q.c === 'mot') b.forEach(n => put('io_aw', null, sh(n))); else if (q.c === 'btn') put('io_dr', null, sh(b[0])); else if (q.c === 'buz') { put('s_tone', null, sh(b[0])); put('s_off', null, sh(b[0])); } else if (q.c === 'srv') put('sv_to', { P: b[0] }); else if (q.c === 'son') put('x_dist', { A: b[0], B: b[1] }); else if (q.c === 'dht') { put('x_temp', { P: b[0] }); put('x_hum', { P: b[0] }); } else if (q.c === 'ecr') put('e_show'); else put('io_ar', null, sh(b[0])); });
  if (out.length) put('t_wait'); return out;
}
const clean = d => { if (!d || typeof d !== 'object') return null; const p = []; (Array.isArray(d.p) ? d.p : []).slice(0, 12).forEach(q => { const c = q && C[q.c]; if (!c || !Array.isArray(q.b) || q.b.length !== c.s.length || !q.b.every((b, i) => fam(c.s[i][1]).includes(b))) return; const r = { c: q.c, b: q.b.slice() }; if (c.o) r.o = Object.assign({}, c.o, q.o && q.o.c && COL.some(k => k[0] === q.o.c) ? { c: q.o.c } : {}); p.push(r); }); return { n: String(d.n || 'Projet').slice(0, 60), p, m: typeof d.m === 'string' ? d.m : undefined }; };

/* ================================================================ pages */
function Libre(A) {
  const { $, x, lx, esc, ic, store, HUB, F } = A, K = root.HubBlocs; let list = store.get('stem4all-projets', []); if (!Array.isArray(list)) list = [];
  const keep = () => store.set('stem4all-projets', list), get = i => list.find(q => 'P-' + q.i === i), sync = pr => { const i = 'P-' + pr.i; HUB.L[i] = build(pr, HUB); F[i] = { t: pr.n, i: '', l: [], h: '', c: [{ n: '', py: false, c: K.VIERGE }] }; return i; };
  function make(d, code) { const pr = Object.assign({ i: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), t: Date.now() }, d); list.unshift(pr); keep(); const i = sync(pr); if (code) A.prog().put(i, code); return i; }
  const fresh = () => { const b = x('Mon projet', 'مشروعي'); let n = list.length + 1; while (list.some(q => q.n === `${b} ${n}`)) n++; return `${b} ${n}`; };
  const what = pr => pr.m && HUB.L[pr.m] ? x('Montage : ', 'التركيب: ') + A.title(pr.m) : pr.p.length ? [...new Set(pr.p.map(q => lx(C[q.c].n)))].slice(0, 3).join(' · ') : x('Arduino Uno seul', 'Arduino Uno وحدها');
  /* trois projets pour démarrer : on garde le montage d'une activité et on change le programme */
  const STARTS = [['M2-A02', ['Ma lumière qui clignote', 'ضوئي الذي يومض'], ['Une LED qui clignote à ton rythme.', 'مصباح LED يومض على إيقاعك.'], 'bolt'],
    ['M2-A09', ['Mon mini piano', 'بيانوي الصغير'], ['Des boutons qui jouent des notes.', 'أزرار تعزف نغمات.'], 'voice'],
    ['M2-A07', ['Mon radar', 'راداري'], ['Un capteur qui mesure la distance.', 'حسّاس يقيس المسافة.'], 'wifi']];
  function page() {
    const M = A.mods(); $('#main').innerHTML = `<div class="page"><div class="sec-h"><div><h1>${x('Atelier libre', 'الورشة الحرّة')}</h1><p>${x('Ajoute des pièces, programme-les, puis teste. C’est ton projet.', 'أضف القطع وبرمجها ثم جرّب. إنه مشروعك.')}</p></div><button class="btn pri lg" data-la="new">${ic('plus')}${x('Nouveau projet', 'مشروع جديد')}</button></div>
    <section class="grp"><h2>${x('Pour démarrer', 'للبداية')}</h2><div class="starts">${STARTS.map(([m, n, d, i]) => HUB.L[m] ? `<article class="card part path"><span class="lico" aria-hidden="true">${ic(i)}</span><h3>${lx(n)}</h3><p>${lx(d)}</p><button class="btn pri" data-la="st" data-lm="${m}" data-ln="${esc(lx(n))}">${x('Commencer ce projet', 'ابدأ هذا المشروع')}</button></article>` : '').join('')}</div></section>
    <section class="grp"><h2>${x('Mes projets', 'مشاريعي')}</h2>${list.length ? `<ul class="prj">${list.map(pr => `<li class="card"><a href="#P-${pr.i}"><b><bdi>${esc(pr.n)}</bdi></b><small>${what(pr)}</small></a><button class="btn ic" data-ld="${pr.i}" aria-label="${x('Supprimer', 'احذف')} ${esc(pr.n)}" title="${x('Supprimer', 'احذف')}">${ic('trash')}</button></li>`).join('')}</ul>` : `<p class="lead">${x('Pas encore de projet. Commence par un Arduino Uno et une LED.', 'لا مشاريع بعد. ابدأ ببطاقة Arduino Uno ومصباح LED.')}</p>`}</section>
    <section class="grp"><h2>${x('Partir d’un montage tout fait', 'الانطلاق من تركيب جاهز')}</h2><p class="lead">${x('Tu gardes les composants et les fils d’une activité, et tu écris un autre programme.', 'تحتفظ بمكوّنات نشاط وأسلاكه، وتكتب برنامجاً آخر.')}</p><form class="bar2" id="lfrom"><label class="sr" for="lsel">${x('Montage', 'التركيب')}</label><select id="lsel" class="inp">${Object.keys(M).map(m => { const o = HUB.order.filter(i => i.startsWith(m) && F[i].c.length && !F[i].c.some(c => c.py) && F[i].c.length === 1 && (!HUB.L[i].rv || HUB.L[i].rv === 'drive')); return o.length ? `<optgroup label="${lx(M[m].t)}">${o.map(i => `<option value="${i}">${A.title(i)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select><button class="btn">${x('Créer le projet', 'أنشئ المشروع')}</button></form></section></div>`;
  }
  /* onglet Monter : composants du projet et broches */
  function pane(el, i) {
    const pr = get(i); if (pr.m) { el.innerHTML = `<p>${x('Ce projet reprend le montage de', 'يستعمل هذا المشروع تركيب')} <a href="#${pr.m}">${A.title(pr.m)}</a>. ${x('Les broches sont dans l’onglet Câbler.', 'المنافذ في تبويب «أوصّل».')}</p>`; return; }
    const u = used(pr.p), sel = (q, n, s, k) => `<label>${s[3] ? lx(s[3]) : x('Broche', 'المنفذ')} <select class="inp" data-lp="${n}" data-lk2="${k}" dir="ltr">${fam(s[1]).map(b => `<option value="${b}" ${q.b[k] === b ? 'selected' : ''} ${u.has(b) && q.b[k] !== b ? 'disabled' : ''}>${P.includes(b) ? '~' : ''}${pinT(b)}</option>`).join('')}</select></label>`;
    el.innerHTML = `<h2>${x('Sur la carte', 'على البطاقة')}</h2>${pr.p.length ? `<ul class="cps">${pr.p.map((q, n) => `<li><b>${lx(C[q.c].n)}</b><span class="pp">${C[q.c].s.map((s, k) => fam(s[1]).length > 1 ? sel(q, n, s, k) : `<span class="num" dir="ltr">${s[0].toUpperCase()} ${q.b[k]}</span>`).join('')}</span><button class="btn ic" data-lr="${n}" aria-label="${x('Enlever', 'أزل')} ${lx(C[q.c].n)} ${pinT(q.b[0])}" title="${x('Enlever', 'أزل')}">${ic('trash')}</button></li>`).join('')}</ul>` : `<p>${x('Rien pour l’instant. Touche un composant : il se branche tout seul.', 'لا شيء بعد. المس مكوّناً فيوصل نفسه.')}</p>`}
    <h2>${x('Ajouter', 'أضف')}</h2><div class="adds">${Object.keys(C).map(c => `<button class="add" data-lc="${c}" ${add(pr.p.slice(), c) && pr.p.length < 12 ? '' : 'disabled'}><b>${lx(C[c].n)}</b><small>${lx(C[c].d)}</small></button>`).join('')}</div>`;
  }
  function act(b) {
    const d = b.dataset, pr = get(A.cur() || ''); const redo = () => { keep(); sync(pr); A.remount(); };
    if (d.la === 'new') location.hash = make({ n: fresh(), p: [] }); else if (d.la === 'st') location.hash = make({ n: d.ln, p: [], m: d.lm }); else if (d.ld) { const i = list.findIndex(q => q.i === d.ld), q = list[i]; list.splice(i, 1); keep(); page(); A.undo(x('Projet supprimé', 'حُذف المشروع'), () => { list.splice(i, 0, q); keep(); if ($('[data-la="new"]')) page(); }, () => A.prog().forget('P-' + q.i)); }
    else if (d.lc && pr) { const q = add(pr.p, d.lc); if (!q) return true; redo(); A.toast(`${lx(C[d.lc].n)} : ${q.b.map(pinT).join(', ')}`); const f = $(`[data-lc="${d.lc}"]`); if (f && !f.disabled) f.focus({ preventScroll: true }); } else if (d.lr !== undefined && pr) { pr.p.splice(+d.lr, 1); redo(); } else return false; return true;
  }
  document.addEventListener('change', e => { const d = e.target.dataset, pr = d.lp !== undefined && get(A.cur() || ''); if (pr) { pr.p[+d.lp].b[+d.lk2] = e.target.value; keep(); sync(pr); A.remount(); const s = $(`[data-lp="${d.lp}"][data-lk2="${d.lk2}"]`); if (s) s.focus({ preventScroll: true }); } });
  document.addEventListener('submit', e => { if (e.target.id !== 'lfrom') return; e.preventDefault(); const m = $('#lsel').value; location.hash = make({ n: fresh(), p: [], m }); });
  document.addEventListener('input', e => { if (e.target.id !== 'pname') return; const pr = get(A.cur() || ''); if (!pr) return; pr.n = e.target.value.trim().slice(0, 60) || x('Sans nom', 'دون اسم'); keep(); sync(pr); });
  const take = d => { const c = clean(d); if (!c || c.m && !HUB.L[c.m]) return null; return make(c, typeof d.s === 'string' ? d.s.slice(0, 2e5) : ''); };
  return { page, pane, act, get, open: i => { const pr = get(i); return pr ? sync(pr) : null; }, data: i => { const pr = get(i); return { n: pr.n, p: pr.p, m: pr.m }; }, take, useful: i => { const pr = get(i), u = pr.m ? null : useful(pr, root.HubBlocsUI.fly); if (u) u.title = x('Mes composants', 'مكوّناتي'); return u || pr.m; }, color: (i, q, v) => { if (q) { q.o = Object.assign({}, q.o, { c: v }); keep(); } } };
}
const api = { C, add, build, useful, clean, Libre };
if (typeof module !== 'undefined') module.exports = api; else root.HubLibre = api;
})(typeof window !== 'undefined' ? window : globalThis);

/* Hub STEM4ALL · la plaque d'essai vue par le simulateur : trous reliés, étapes du montage, vérification · by TunBraille · Project STEM4ALL
   Une leçon sur plaque ajoute à ses données :  bb: 1  ·  b: { r: 'e10 e14', l: 'c14 c15' } (trous des pattes, dans l'ordre des bornes du modèle)
   et ses fils nomment un trou :  'uno.D13 bb.a10 o'.  Aucun lien avec l'affichage : ce fichier tourne aussi dans Node (tests).
   Deuxième plaque (p.b2), collée au-dessus de la première : ses trous s'écrivent en majuscules, « A12 », « +B5 ».
   Carte ou puce enfichée : b ne donne que le trou de sa première patte, b: { e: 'j2' } ; un fil « e.D2 » prend alors un trou libre à côté de cette broche. */
(function (root) {
'use strict';
const noeud = typeof module !== 'undefined' && module.exports, HS = noeud ? require('./sim.js') : root.HubSim;
const lire = w => w ? w.split('|').map(x => x.trim()).filter(Boolean).map(x => x.split(/\s+/)) : [];

/* ------------------------------------------------------------ trous
   rangées a à e : bande « B12 » ; f à j : « H12 » ; rails du bas « p1 n1 », du haut « p2 n2 » */
const trou = h => { const s = String(h || ''), b = s.toLowerCase(), pl = b === s ? 1 : 2, m = /^([a-j])([1-9]\d?)$/.exec(b); if (m && +m[2] <= 30) return { l: m[1], c: +m[2], z: m[1] <= 'e' ? 'B' : 'H', pl }; const r = /^([+-])([bh])([1-9]\d?)$/.exec(b); return r && +r[3] <= 25 ? { rail: r[1], z: r[2] === 'b' ? 'B' : 'H', n: +r[3], pl } : null; };
const haut = (s, pl) => pl === 2 ? s.toUpperCase() : s;
const bande = h => { const t = trou(h); return !t ? null : (t.pl === 2 ? '2' : '') + (t.rail ? (t.rail === '+' ? 'p' : 'n') + (t.z === 'B' ? 1 : 2) : t.z + t.c); };
/* nœud du simulateur : la bande d'une plaque */
const noeudDe = h => { const b = bande(h); return b[0] === '2' ? 'b2.' + b.slice(1) : 'bb.' + b; };
const voisins = h => { const t = trou(h); if (!t) return []; if (t.rail) return Array.from({ length: 25 }, (_, i) => haut(t.rail + (t.z === 'B' ? 'b' : 'h') + (i + 1), t.pl)); return (t.z === 'B' ? 'abcde' : 'fghij').split('').map(l => haut(l + t.c, t.pl)); };
/* place réelle, en pas de 2,54 mm : sert à savoir si une patte peut aller jusque-là */
const RG = { a: 5.5, b: 4.5, c: 3.5, d: 2.5, e: 1.5, f: -1.5, g: -2.5, h: -3.5, i: -4.5, j: -5.5 };
const ECART2 = 21, place = h => { const t = trou(h), d = t.pl === 2 ? -ECART2 : 0; return t.rail ? [t.n - 1 + Math.floor((t.n - 1) / 5) - 14, d + (t.z === 'B' ? (t.rail === '+' ? 8.4 : 9.4) : (t.rail === '+' ? -9.4 : -8.4))] : [t.c - 15.5, d + RG[t.l]]; };
const loin = (a, b) => { const p = place(a), q = place(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
const TROUS = [...'abcdefghij'].flatMap(l => Array.from({ length: 30 }, (_, i) => l + (i + 1))).concat(...['+b', '-b', '+h', '-h'].map(r => Array.from({ length: 25 }, (_, i) => r + (i + 1)))), TROUS2 = TROUS.concat(TROUS.map(h => h.toUpperCase()));
const trousDe = L => L.p.b2 ? TROUS2 : TROUS;
/* trou d'un rail en face d'une colonne */
const enFace = (r, c) => { let b = 1; for (let n = 2; n <= 25; n++) if (Math.abs(place(r + n)[0] - c + 15.5) <= Math.abs(place(r + b)[0] - c + 15.5)) b = n; return r + b; };

/* ------------------------------------------------------------ pièces à deux rangées de pattes : bas et haut, de gauche à droite ; b et h, leurs rangées
   « x' » est une autre patte de la borne x ; « _x » une patte qui ne sert pas dans le montage */
const seq = s => s.split(' ');
const ENF = {
  esp32: { bas: seq('3V3 GND2 D15 D2 D4 D16 D17 D5 D18 D19 D21 D3 D1 D22 D23'), haut: seq('VIN GND D13 D12 D14 D27 D26 D25 D33 D32 D35 D34 VN VP EN'), b: 'j', h: 'A' },
  nano: { bas: seq('D13 3V3 REF A0 A1 A2 A3 A4 A5 A6 A7 5V RST GND VIN'), haut: seq('D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 GND2 RST2 D0 D1'), b: 'c', h: 'g' },
  nodemcu: { bas: seq('3V3 GND TX RX D8 D7 D6 D5 GND2 3V32 D4 D3 D2 D1 D0'), haut: seq('VIN GND3 RST EN 3V33 GND4 CLK SD0 CMD SD1 SD2 SD3 RSV RSV2 A0'), b: 'b', h: 'i' },
  bluepill: { bas: seq('PB12 PB13 PB14 PB15 PA8 PA9 PA10 PA11 PA12 PA15 PB3 PB4 PB5 PB6 PB7 PB8 PB9 5V GND2 3V32'), haut: seq('GND GND3 3V3 R PB11 PB10 PB1 PB0 PA7 PA6 PA5 PA4 PA3 PA2 PA1 PA0 PC15 PC14 PC13 VB'), b: 'c', h: 'g' },
  pico: { bas: seq('GP0 GP1 GND GP2 GP3 GP4 GP5 GND2 GP6 GP7 GP8 GP9 GND3 GP10 GP11 GP12 GP13 GND4 GP14 GP15'), haut: seq('VBUS VSYS GND5 EN 3V3 REF GP28 GND6 GP27 GP26 RUN GP22 GND7 GP21 GP20 GP19 GP18 GND8 GP17 GP16'), b: 'c', h: 'h' }
};
/* puces : n pattes, la 1 en bas à gauche, puis on tourne ; p dit à quoi sert chacune */
const puce = (n, p) => ({ bas: Array.from({ length: n / 2 }, (_, i) => p[i + 1] || '_' + (i + 1)), haut: Array.from({ length: n / 2 }, (_, i) => p[n - i] || '_' + (n - i)), b: 'e', h: 'f', n });
const PUCE = {
  opamp: () => puce(8, { 1: 'out', 2: 'in-', 3: 'in+', 4: 'gnd', 8: 'vcc' }),
  t555: () => puce(8, { 1: 'gnd', 2: 'trig', 3: 'out', 4: 'rst', 6: 'thr', 7: 'dis', 8: 'vcc' }),
  gate: o => puce(14, o.g === 'not' ? { 1: '1A', 2: '1Y', 7: 'gnd', 14: 'vcc' } : { 1: '1A', 2: '1B', 3: '1Y', 7: 'gnd', 14: 'vcc' }),
  latch: () => puce(14, { 1: '1A', 2: '1B', 3: '1Y', 4: '2A', 5: '2B', 6: '2Y', 7: 'gnd', 14: 'vcc' }),
  a4988: () => ({ bas: seq('_EN _MS1 _MS2 _MS3 _RST _SLP step dir'), haut: seq("vmot gnd 2b 2a 1a 1b vdd gnd'"), b: 'd', h: 'g' }),
  shifter: () => ({ bas: seq('lv1 lv2 lv gnd _LV3 _LV4'), haut: seq("hv1 hv2 hv gnd' _HV3 _HV4"), b: 'd', h: 'f' })
};
const rangees = (type, o) => ENF[type] || PUCE[type] && PUCE[type](o || {}) || null;
/* toutes les pattes, à partir du trou de la première */
function etend(R, h) { const t = trou(h), q = {}; if (!t || t.rail) return q; const pl = R.b === R.b.toLowerCase() ? t.pl : 2; R.bas.forEach((n, i) => { q[n] = haut(R.b.toLowerCase() + (t.c + i), pl); }); R.haut.forEach((n, i) => { q[n] = R.h === R.h.toUpperCase() ? R.h + (t.c + i) : haut(R.h + (t.c + i), t.pl); }); return q; }
/* longueur permise entre deux pattes : [au moins, au plus] en pas */
const ECART = { res: [2.8, 11], led: [0.9, 4.5], ldr: [0.9, 4.5], ntc: [0.9, 5], buzzer: [2.5, 4], cap: [0.9, 4], diode: [2.8, 11], touch: [0.9, 4] }, SYM = { res: 1, ldr: 1, ntc: 1, fsr: 1, button: 1, reed: 1, touch: 1 };
/* pièces rigides : toutes les pattes entrent d'un seul geste ; la patte nommée ici sert de repère */
const RIGIDE = { button: 'a', pot: 'a', rgb: 'k', npn: 'b', tmp36: 'vcc', ic595: 'qb', bar8: 'q0', ir: 'out', sonar: 'vcc', oled: 'gnd', fsr: 'a', keys: 'k0', switch: 'a', spdt: 'hi', dht: 'vcc' };
/* patte repère : celle que l'on vise ; petit transistor BC547, face plate vers soi : collecteur, base, émetteur */
const repere = (L, id) => { const [type, , o] = L.p[id], R = rangees(type, o); return R ? R.bas[0] : type === 'npn' && !(o && o.tip) ? 'c' : RIGIDE[type]; };
/* autres trous d'une même borne : la clé « a'1 » est encore la borne a */
const nu = t => t.split("'")[0], JUMEAU = {
  button: q => ({ "a'": haut('g' + trou(q.a).c, trou(q.a).pl), "b'": haut('g' + trou(q.b).c, trou(q.b).pl) }),
  /* touches du piano : chaque bouton a deux pattes de plus, et un petit fil noir va de sa colonne de droite au rail − */
  keys: q => { const R = {}, pris = {}; for (let i = 0; i < 8 && q['k' + i]; i++) { const c = trou(q['k' + i]).c; R[`k${i}'`] = 'f' + c; if (q.gnd !== 'e' + (c + 2)) R[`gnd'e${i}`] = 'e' + (c + 2); R[`gnd'f${i}`] = 'f' + (c + 2); R[`gnd'a${i}`] = 'a' + (c + 2); let r = enFace('-b', c + 2); if (pris[r]) r = '-b' + (trou(r).n - 1); pris[r] = 1; R[`gnd'r${i}`] = r; } return R; }
};
const avecJumeaux = (type, q) => JUMEAU[type] ? Object.assign({}, q, JUMEAU[type](q)) : q;
/* trous cachés sous le corps d'une pièce : rectangle [x0, x1, z0, z1] en pas */
const moy = (...h) => { const p = h.map(place); return [p.reduce((s, v) => s + v[0], 0) / p.length, p.reduce((s, v) => s + v[1], 0) / p.length]; };
const cadre = (h1, h2, e = 0.6, x0 = 0.6, x1 = x0) => { const [a, z] = place(h1), [b, y] = place(h2); return [Math.min(a, b) - x0, Math.max(a, b) + x1, Math.min(z, y) - e, Math.max(z, y) + e]; };
/* rayon d'un condensateur, en pas, selon sa valeur */
const rayon = c => c >= 3e-4 ? 1.57 : c >= 9e-5 ? 1.24 : 0.98;
const CORPS = { cap: (q, o) => { const [x, z] = moy(q.a, q.b), r = rayon(o.c); return [x - r, x + r, z - r, z + r]; }, switch: q => { const [x, z] = place(q.b); return [x - 1.8, x + 1.8, z - 0.9, z + 0.9]; }, spdt: q => { const [x, z] = place(q.out); return [x - 1.8, x + 1.8, z - 0.9, z + 0.9]; }, esp32: q => cadre(q['3V3'], q.EN, 0.6, 3.2, 3.2), nano: q => cadre(q.D13, q.D1, 0.6, 1.5, 1.5), nodemcu: q => cadre(q['3V3'], q.A0, 0.6, 1.8, 2.4), bluepill: q => cadre(q.PB12, q.VB, 1.5, 1, 1), pico: q => cadre(q.GP0, q.GP16, 0.6, 0.6, 0.6), a4988: q => cadre(q._EN, q["gnd'"], 0.4, 0.5), shifter: q => cadre(q.lv1, q._HV4, 0.4, 0.5), button: q => { const [x] = moy(q.a, q.b), d = trou(q.a).pl === 2 ? -ECART2 : 0; return [x - 2.4, x + 2.4, d - 2.3, d + 2.3]; }, pot: q => { const [x, z] = place(q.w); return [x - 2.7, x + 2.7, z - 5.5, z - 0.45]; }, buzzer: q => { const [x, z] = moy(q['+'], q['-']); return [x - 2.2, x + 2.2, z - 1.6, z + 1.6]; }, bar8: q => { const [x, z] = moy(q.q0, q.gnd); return [x - 4.8, x + 4.8, z - 0.5, z + 4.1]; }, fsr: q => { const [x, z] = moy(q.a, q.b); return [x - 1.3, x + 1.3, z + 0.5, z + 5]; } };

/* ------------------------------------------------------------ état d'un montage : { t: { r: { a: 'e10', b: 'e14' } }, f: { 0: ['uno.D13', 'bb.a10'] } } */
const bornes = (L, id) => HS.MODELS[L.p[id][0]].t, poses = L => Object.keys(L.b || {}), estTrou = e => /^bb\./.test(e), trouDe = e => e.slice(3), idDe = e => e.slice(0, e.indexOf('.')), borneDe = e => e.slice(e.indexOf('.') + 1);
const vide = t => t[0] === '_';
const prevu = (L, id) => { const [type, , o] = L.p[id], h = L.b[id].split(/\s+/), R = h.length === 1 && rangees(type, o); if (R) return etend(R, h[0]); const q = {}; bornes(L, id).forEach((n, i) => { if (h[i]) q[n] = h[i]; }); return avecJumeaux(type, q); };
/* carte posée à côté, avec ses propres trous */
const CARTES = { uno: 1, mega: 1, rpi: 1 }, enCarte = (L, e) => !estTrou(e) && !!L.p[idDe(e)] && (!!CARTES[L.p[idDe(e)][0]] || !!ENF[L.p[idDe(e)][0]]), sorte = (L, e) => estTrou(e) ? 'trou' : enCarte(L, e) ? 'carte' : 'module';
/* fils du montage ; « e.D2 » d'une carte enfichée devient le trou libre le plus proche de cette broche, du côté dégagé */
const FILS = new WeakMap();
function fils(L) {
  const c = FILS.get(L); if (c && c.w === L.w && c.b === L.b) return c.l; const W = lire(L.w), pris = {}, enf = e => !estTrou(e) && L.b && L.b[idDe(e)] && ENF[L.p[idDe(e)][0]];
  { const T = {}; for (const id of poses(L)) { T[id] = prevu(L, id); Object.values(T[id]).forEach(h => { pris[h] = 1; }); } Object.assign(pris, caches(L, { t: T })); } W.forEach(w => [w[0], w[1]].forEach(e => { if (estTrou(e)) pris[trouDe(e)] = 1; }));
  const l = W.map(w => [0, 1].map(k => { const e = w[k]; if (!enf(e)) return e; const id = idDe(e), Q = prevu(L, id), R = ENF[L.p[id][0]], h = Q[borneDe(e)]; if (!h) throw new Error('broche absente : ' + e); const bas = R.bas.includes(borneDe(e)), l0 = trou(h).l, V = voisins(h).filter(v => bas ? trou(v).l < l0 : trou(v).l > l0); if (bas) V.reverse(); const v = V.find(x => !pris[x]); if (!v) throw new Error('plus de trou libre pour ' + e); pris[v] = 1; return 'bb.' + v; }).concat(w.slice(2)));
  FILS.set(L, { w: L.w, b: L.b, l }); return l;
}
/* à qui est la patte qui partage la bande d'un trou : [pièce, borne, numéro] pour une carte ou une puce */
function patteDe(L, E, h) { const b = bande(h); for (const id in E.t) { const [type, , o] = L.p[id], R = rangees(type, o); if (!R) continue; for (const t in E.t[id]) if (bande(E.t[id][t]) === b) { const i = R.bas.indexOf(t), j = R.haut.indexOf(t); return { id, t, n: R.n ? i >= 0 ? i + 1 : R.n - j : 0, carte: !!ENF[type] }; } } return null; }
function complet(L) { const E = { t: {}, f: {} }; for (const id of poses(L)) E.t[id] = prevu(L, id); fils(L).forEach((w, i) => { E.f[i] = [w[0], w[1]]; }); return E; }
/* état → pièces et fils du simulateur ; les pattes deviennent des contacts invisibles ('-') */
function monte(L, E) {
  const p = {}, w = [], bouts = [], W = fils(L), sert = {}; for (const id in L.p) if (!(L.b && L.b[id]) || E.t[id]) p[id] = L.p[id];
  const fin = e => estTrou(e) ? noeudDe(trouDe(e)) : e; for (const id in E.t) for (const t in E.t[id]) { const b = bande(E.t[id][t]); if (!vide(t)) sert[b] = (sert[b] || 0) + 1; } for (const i in E.f) E.f[i].forEach(e => { if (estTrou(e)) { const b = bande(trouDe(e)); sert[b] = (sert[b] || 0) + 1; } });
  W.forEach((f, i) => { const e = E.f[i]; if (!e) return; w.push([fin(e[0]), fin(e[1]), f[2]]); bouts.push({ i, a: estTrou(e[0]) ? trouDe(e[0]) : null, b: estTrou(e[1]) ? trouDe(e[1]) : null }); });
  /* une broche de carte que rien ne touche n'a pas besoin d'être calculée */
  for (const id in E.t) { const enf = ENF[L.p[id][0]]; for (const t in E.t[id]) { if (vide(t) || enf && sert[bande(E.t[id][t])] < 2) continue; w.push([id + '.' + nu(t), noeudDe(E.t[id][t]), '-']); bouts.push({ patte: 1, b: E.t[id][t] }); } }
  return { p, w, trous: E.t, bouts };
}

/* ------------------------------------------------------------ étapes : les pièces d'abord, puis les fils */
function etapes(L) { const W = fils(L); return [...poses(L).map(id => { const type = L.p[id][0], r = repere(L, id); return { k: 'p', id, type, rig: r ? 1 : 0, n: r ? [r] : Object.keys(prevu(L, id)) }; }), ...W.map((w, i) => ({ k: 'f', i, c: w[2], n: [0, 1], vers: [w[0], w[1]] }))]; }
const fait = (E, s) => s.k === 'p' ? !!E.t[s.id] : !!E.f[s.i];
const occupes = E => { const o = {}; for (const id in E.t) for (const t in E.t[id]) o[E.t[id][t]] = id; for (const i in E.f) E.f[i].forEach(e => { if (estTrou(e)) o[trouDe(e)] = 'fil'; else o[e] = 'fil'; }); return o; };
/* trous que l'on ne peut plus atteindre : une pièce est posée dessus */
function caches(L, E) { const o = {}; for (const id in E.t) { const f = CORPS[L.p[id][0]]; if (!f) continue; const [a, b, c, d] = f(E.t[id], L.p[id][2] || {}), m = new Set(Object.values(E.t[id])); trousDe(L).forEach(h => { const [x, z] = place(h); if (x > a && x < b && z > c && z < d && !m.has(h)) o[h] = id; }); } return o; }

/* bornes reliées entre elles : une même lettre = un même nœud ; tous les GND se valent */
const norme = e => e.replace(/^(\w+)\.(GND|3V3|5V|RST)\d$/, '$1.$2').replace(/^uno\.SDA$/, 'uno.A4').replace(/^uno\.SCL$/, 'uno.A5'), nom = (id, t) => norme(id + '.' + nu(t));
function reseau(L, E) {
  const f = {}, r = x => { if (f[x] === undefined) f[x] = x; while (f[x] !== x) x = f[x]; return x; }, u = (a, b) => { f[r(a)] = r(b); };
  for (const id in E.t) for (const t in E.t[id]) if (!vide(t)) u(nom(id, t), noeudDe(E.t[id][t])); for (const i in E.f) { const [a, b] = E.f[i].map(e => estTrou(e) ? noeudDe(trouDe(e)) : norme(e)); u(a, b); } return r;
}
const termes = (L, E) => { const T = new Set(), sert = {}, B = h => { const b = bande(h); sert[b] = (sert[b] || 0) + 1; }; for (const id in E.t) for (const t in E.t[id]) B(E.t[id][t]); for (const i in E.f) E.f[i].forEach(e => { if (estTrou(e)) B(trouDe(e)); }); for (const id in E.t) { const enf = ENF[L.p[id][0]]; for (const t in E.t[id]) if (!vide(t) && (!enf || sert[bande(E.t[id][t])] > 1)) T.add(nom(id, t)); } for (const i in E.f) E.f[i].forEach(e => { if (!estTrou(e)) T.add(norme(e)); }); return T; };
/* un rail compte comme une borne : sans cela, un fil posé sur un rail encore vide aurait toujours l'air juste */
const rails = E => { const R = new Set(), v = h => { const t = trou(h); if (t && t.rail) R.add(noeudDe(h)); }; for (const id in E.t) Object.values(E.t[id]).forEach(v); for (const i in E.f) E.f[i].forEach(e => { if (estTrou(e)) v(trouDe(e)); }); return R; }, estRail = e => /^b[b2]\.[pn]\d$/.test(e);
/* même montage, limité à ce qui est déjà posé */
function reduit(L, E) { const F = complet(L), R = { t: {}, f: {} }; for (const id in E.t) R.t[id] = F.t[id]; for (const i in E.f) R.f[i] = F.f[i]; return R; }
/* une pièce sans sens, retournée */
const retourne = q => { const n = [...new Set(Object.keys(q).map(nu))]; return Object.fromEntries(Object.entries(q).map(([k, h]) => [(nu(k) === n[0] ? n[1] : n[0]) + k.slice(nu(k).length), h])); };
function ecarts(L, E) {
  const B = reduit(L, E), T = [...new Set([...termes(L, E), ...termes(L, B), ...rails(E), ...rails(B)])], but = reseau(L, B), ids = Object.keys(E.t).filter(i => SYM[L.p[i][0]]); let best = null;
  for (let m = 0; m < 1 << ids.length; m++) {
    const X = { t: Object.assign({}, E.t), f: E.f }; ids.forEach((id, k) => { if (m >> k & 1) X.t[id] = retourne(E.t[id]); });
    const vu = reseau(L, X), D = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = vu(T[i]) === vu(T[j]), b = but(T[i]) === but(T[j]); if (a !== b) D.push({ a: T[i], b: T[j], manque: b }); } if (!best || D.length < best.D.length) best = { D, X }; if (!D.length) break;
  }
  return best;
}

/* ------------------------------------------------------------ pièce rigide : toute la pièce suit sa patte repère */
function decale(L, id, d) { const F = {}, h = L.b[id].split(/\s+/), G = h.length === 1 && rangees(L.p[id][0], L.p[id][2]); if (G) { const t = trou(h[0]), Q = etend(G, haut(t.l + (t.c + d), t.pl)), V = Object.values(Q); return V.length && V.every(trou) ? Q : null; } let ok = true; bornes(L, id).forEach((n, i) => { if (!h[i]) return; const t = trou(h[i]), x = t.rail ? h[i] : haut(t.l + (t.c + d), t.pl); if (!trou(x)) ok = false; F[n] = x; }); if (!ok) return null; const Q = avecJumeaux(L.p[id][0], F); return Object.values(Q).every(trou) ? Q : null; }
/* renvoie { t: trous } ou { c: code } quand la pièce ne peut pas aller là */
function rigide(L, E, s, h) {
  const r = trou(prevu(L, s.id)[s.n[0]]), t = trou(h); if (!t || t.rail) return { c: 'rail' }; if (t.pl !== r.pl) return { c: 'plaque', pl: r.pl }; if (t.z !== r.z) return { c: 'cote', z: r.z }; const q = decale(L, s.id, t.c - r.c); if (!q) return { c: 'bord' };
  const o = occupes(E), k = caches(L, E), p = Object.values(q).find(x => o[x] || k[x]); if (p) return { c: 'plein', h: p }; const moi = caches(L, { t: { [s.id]: q }, f: {} }), z = Object.keys(o).find(x => moi[x]); return z ? { c: 'plein', h: z } : { t: q };
}

/* où poser la patte n de l'étape s : à côté de ce qui est déjà posé, sinon à la place prévue, sinon un peu plus loin */
function cible(L, E, s, n, part = {}) {
  const F = complet(L), pris = Object.assign(caches(L, E), occupes(E)); Object.values(part).forEach(h => { if (h) pris[estTrou(h) ? trouDe(h) : h] = 1; }); const voulu = s.k === 'p' ? F.t[s.id][n] : F.f[s.i][n];
  if (s.k === 'f' && !estTrou(voulu)) return { e: voulu };
  if (s.rig) { for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 12, -12, 14, -14]) { const t = trou(voulu), x = haut(t.l + (t.c + d), t.pl); if (!trou(x)) continue; const R = rigide(L, E, s, x); if (R.t && !ecarts(L, { t: Object.assign({}, E.t, { [s.id]: R.t }), f: E.f }).D.length) return { h: x, bande: bande(x) }; } return { h: voulu, bande: bande(voulu) }; }
  const h0 = s.k === 'p' ? voulu : trouDe(voulu), S0 = bande(h0), R = ecarts(L, E); let h = null, de = null;
  /* une patte ou un fil déjà posé dans cette même bande */
  for (const id in E.t) { const q = R && R.X.t[id] || E.t[id]; for (const t in q) if (!h && F.t[id][t] && bande(F.t[id][t]) === S0) { h = q[t]; de = [id, nu(t)]; } }
  if (!h) for (const i in E.f) E.f[i].forEach((e, k) => { if (!h && estTrou(e) && estTrou(F.f[i][k]) && bande(trouDe(F.f[i][k])) === S0) { h = trouDe(e); de = ['f' + i]; } });
  const l0 = h0[0], libre = v => v.find(x => x === h0 && !pris[x]) || v.find(x => x[0] === l0 && !pris[x]) || v.find(x => !pris[x]);
  if (h) return { h: libre(voisins(h)) || h, de, bande: bande(h) };
  const t = trou(h0); if (t.rail) return { h: libre(voisins(h0)) || h0, bande: S0 };
  /* rien à toucher : la place prévue, ou la même décalée si sa colonne sert déjà à autre chose */
  const sert = {}; Object.keys(occupes(E)).concat(Object.values(part).filter(Boolean)).forEach(x => { const b = bande(estTrou(x) ? trouDe(x) : x); if (b) sert[b] = 1; });
  const dec = s.k === 'p' && Object.keys(part).length ? (() => { const n0 = Object.keys(part)[0], q = trou(part[n0]), z = trou(F.t[s.id][n0]), c0 = cible(L, E, s, n0, {}); if (c0.de && c0.bande !== bande(part[n0])) return 0; return q && !q.rail && z && !z.rail ? q.c - z.c : 0; })() : 0;
  for (const d of [dec, dec + 1, dec - 1, dec + 2, dec - 2, dec + 3, dec - 3, 4, 5, 6, 7, 8]) { const c = t.c + d, x = haut(t.l + c, t.pl); if (c >= 1 && c <= 30 && !sert[bande(x)] && !pris[x]) return { h: x, bande: bande(x) }; } return { h: h0, bande: S0 };
}
/* pose sans élève : « Montre-moi » et « Monter pour moi » */
function poser(L, E, s) {
  const R = { t: Object.assign({}, E.t), f: Object.assign({}, E.f) }; if (s.rig) { R.t[s.id] = rigide(L, E, s, cible(L, E, s, s.n[0]).h).t || prevu(L, s.id); return R; }
  if (s.k === 'p') { const q = {}; s.n.forEach(n => { q[n] = cible(L, E, s, n, q).h; }); R.t[s.id] = q; } else { const q = {}; s.n.forEach(n => { const c = cible(L, E, s, n, q); q[n] = c.e || 'bb.' + c.h; }); R.f[s.i] = s.n.map(n => q[n]); } return R;
}
const oter = (E, s) => { const R = { t: Object.assign({}, E.t), f: Object.assign({}, E.f) }; if (s.k === 'p') delete R.t[s.id]; else delete R.f[s.i]; return R; };
/* quel bout l'élève vient-il de poser ? sans sens, on prend celui dont la bande est la bonne */
function lequel(L, E, s, q, e) {
  const F = s.k === 'f' ? complet(L).f[s.i] : null, h = estTrou(e) ? trouDe(e) : null, C = s.n.filter(n => q[n] === undefined && (!F || sorte(L, F[n]) === sorte(L, e))); if (C.length < 2 || !h || s.k === 'p' && !SYM[s.type]) return C[0];
  const b = C.find(n => { const c = cible(L, E, s, n, q); return c.h && c.bande === bande(h); }); if (b !== undefined) return b; const r = C.find(n => { const x = trou(s.k === 'p' ? prevu(L, s.id)[n] : trouDe(F[n])), t = trou(h); return !!x.rail === !!t.rail; }); return r === undefined ? C[0] : r;
}

/* ------------------------------------------------------------ pourquoi ça ne marche pas : une seule raison, la plus utile
   renvoie null si l'étape est bonne, sinon { c: code, … } ; les phrases sont dans montage.js */
function verifie(L, E, s) {
  if (s.k === 'p' && !s.rig) {
    const q = E.t[s.id], n = Object.keys(q), e = ECART[s.type]; for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) if (bande(q[n[i]]) === bande(q[n[j]])) return { c: 'meme', h: q[n[i]], b: bande(q[n[i]]) };
    if (e && n.length === 2) { const d = loin(q[n[0]], q[n[1]]); if (d > e[1]) return { c: 'loin' }; if (d < e[0]) return { c: 'pres' }; }
  }
  /* rail attendu ou rail de trop : le + et le − ne se confondent jamais */
  const F = complet(L); { const v = s.k === 'p' ? F.t[s.id] : F.f[s.i], a = s.k === 'p' ? E.t[s.id] : E.f[s.i], sg = x => { const t = trou(estTrou(x) ? trouDe(x) : x); return t && t.rail || ''; }, K = Object.keys(v).filter(k => !/'/.test(k)), A = K.map(k => sg(a[k])), B = K.map(k => sg(v[k])), sym = s.k === 'p' && SYM[s.type]; if (sym ? A.slice().sort().join() !== B.slice().sort().join() : A.join() !== B.join()) { const k = K.find((_, i) => A[i] !== B[i] && (!sym || !A.includes(B[i]) || !B.includes(A[i]))) || K[0], i = K.indexOf(k); if (B[i]) return { c: 'signe', r: B[i], a: A[i] }; if (A[i]) { const c = cible(L, oter(E, s), s, s.k === 'p' ? k : +k, {}); return { c: 'pasrail', b: c.h }; } } }
  const { D } = ecarts(L, E); if (!D.length) return null;
  /* le + et le − d'une même source se touchent */
  const plus = /\.(5V|VIN|3V3|VBUS|\+)$/, moins = /\.(GND|-)$/, source = e => { const p = L.p[idDe(e)]; return p && (CARTES[p[0]] || ENF[p[0]] || /^(battery|psu12)$/.test(p[0])); }, cc = D.find(d => !d.manque && source(d.a) && source(d.b) && (plus.test(d.a) && moins.test(d.b) || plus.test(d.b) && moins.test(d.a))); if (cc) return { c: 'court', a: plus.test(cc.a) ? cc.a : cc.b, b: plus.test(cc.a) ? cc.b : cc.a };
  if (s.k === 'p' && !s.rig && !SYM[s.type]) { const q = E.t[s.id], n = Object.keys(q); if (n.length === 2) { const X = { t: Object.assign({}, E.t, { [s.id]: { [n[0]]: q[n[1]], [n[1]]: q[n[0]] } }), f: E.f }; if (!ecarts(L, X).D.length) return { c: 'envers' }; } }
  if (s.k === 'f') { const v = F.f[s.i], x = E.f[s.i]; for (const k of [0, 1]) if (!estTrou(v[k]) && !estTrou(x[k]) && norme(v[k]) !== norme(x[k])) return { c: 'broche', veut: v[k], a: x[k] };
    /* bout attendu à côté d'une broche d'une carte enfichée */
    for (const k of [0, 1]) if (estTrou(v[k]) && estTrou(x[k])) { const c = cible(L, oter(E, s), s, k), p = c.h && patteDe(L, E, c.h); if (p && p.carte && c.bande !== bande(trouDe(x[k]))) { const q = patteDe(L, E, trouDe(x[k])); if (!(q && norme(q.id + '.' + q.t) === norme(p.id + '.' + p.t))) return { c: 'enface', veut: p, h: c.h, a: trouDe(x[k]), q: q && q.carte ? q : null }; } } }
  /* une patte ou un bout de fil qui ne touche pas ce qu'il devrait toucher */
  if (s.k === 'f') { const x = E.f[s.i], sans = oter(E, s); for (const k of [0, 1]) { if (!estTrou(x[k])) continue; const c = cible(L, sans, s, k); if (c.h && c.bande !== bande(trouDe(x[k]))) { const A = trou(trouDe(x[k])), B = trou(c.h); return { c: A.c && A.c === B.c ? 'sillon' : 'fil', a: trouDe(x[k]), b: c.h, autre: c.de }; } } return { c: 'autre' }; }
  const mien = e => e.startsWith(s.id + '.'), ou = e => { const [id, t] = [e.slice(0, e.indexOf('.')), e.slice(e.indexOf('.') + 1)]; return E.t[id] ? E.t[id][t] : null; };
  for (const d of D.filter(q => q.manque)) { const [a, b] = mien(d.a) ? [d.a, d.b] : mien(d.b) ? [d.b, d.a] : [null, null]; if (!a) continue; const ha = ou(a), hb = ou(b); if (ha && hb && bande(F.t[s.id][nu(a.slice(a.indexOf('.') + 1))]) === bande((F.t[b.slice(0, b.indexOf('.'))] || {})[b.slice(b.indexOf('.') + 1)])) { const A = trou(ha), B = trou(hb); return { c: A.c && A.c === B.c ? 'sillon' : 'touche', moi: a, a: ha, autre: b, b: hb }; } }
  const p = D.slice().sort((a, b) => (estRail(a.a) || estRail(a.b) ? 1 : 0) - (estRail(b.a) || estRail(b.b) ? 1 : 0)).find(d => !d.manque && (mien(d.a) || mien(d.b))); if (p) return { c: 'trop', moi: mien(p.a) ? p.a : p.b, autre: mien(p.a) ? p.b : p.a, a: ou(mien(p.a) ? p.a : p.b) };
  return { c: 'autre' };
}
const api = { trou, bande, voisins, loin, place, ECART, ECART2, SYM, RIGIDE, TROUS, trousDe, ENF, PUCE, CARTES, rangees, repere, complet, monte, etapes, fait, occupes, caches, reseau, ecarts, rigide, cible, poser, oter, lequel, verifie, estTrou, trouDe, idDe, borneDe, sorte, patteDe, prevu, fils, noeudDe, norme, lire, nu, vide };
if (noeud) module.exports = api; else root.HubPlaque = api;
})(typeof window !== 'undefined' ? window : globalThis);

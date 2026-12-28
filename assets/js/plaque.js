/* Hub STEM4ALL · la plaque d'essai vue par le simulateur : trous reliés, étapes du montage, vérification · by TunBraille · Project STEM4ALL
   Une leçon sur plaque ajoute à ses données :  bb: 1  ·  b: { r: 'e10 e14', l: 'c14 c15' } (trous des pattes, dans l'ordre des bornes du modèle)
   et ses fils nomment un trou :  'uno.D13 bb.a10 o'.  Aucun lien avec l'affichage : ce fichier tourne aussi dans Node (tests). */
(function (root) {
'use strict';
const noeud = typeof module !== 'undefined' && module.exports, HS = noeud ? require('./sim.js') : root.HubSim;
const lire = w => w ? w.split('|').map(x => x.trim()).filter(Boolean).map(x => x.split(/\s+/)) : [];

/* ------------------------------------------------------------ trous
   rangées a à e : bande « B12 » ; f à j : « H12 » ; rails du bas « p1 n1 », du haut « p2 n2 » */
const trou = h => { const m = /^([a-j])([1-9]\d?)$/.exec(h || ''); if (m && +m[2] <= 30) return { l: m[1], c: +m[2], z: m[1] <= 'e' ? 'B' : 'H' }; const r = /^([+-])([bh])([1-9]\d?)$/.exec(h || ''); return r && +r[3] <= 25 ? { rail: r[1], z: r[2] === 'b' ? 'B' : 'H', n: +r[3] } : null; };
const bande = h => { const t = trou(h); return !t ? null : t.rail ? (t.rail === '+' ? 'p' : 'n') + (t.z === 'B' ? 1 : 2) : t.z + t.c; };
const voisins = h => { const t = trou(h); if (!t) return []; if (t.rail) return Array.from({ length: 25 }, (_, i) => t.rail + (t.z === 'B' ? 'b' : 'h') + (i + 1)); return (t.z === 'B' ? 'abcde' : 'fghij').split('').map(l => l + t.c); };
/* place réelle, en pas de 2,54 mm : sert à savoir si une patte peut aller jusque-là */
const RG = { a: 5.5, b: 4.5, c: 3.5, d: 2.5, e: 1.5, f: -1.5, g: -2.5, h: -3.5, i: -4.5, j: -5.5 };
const place = h => { const t = trou(h); return t.rail ? [t.n - 1 + Math.floor((t.n - 1) / 5) - 14, t.z === 'B' ? (t.rail === '+' ? 8.4 : 9.4) : (t.rail === '+' ? -9.4 : -8.4)] : [t.c - 15.5, RG[t.l]]; };
const loin = (a, b) => { const p = place(a), q = place(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
const TROUS = [...'abcdefghij'].flatMap(l => Array.from({ length: 30 }, (_, i) => l + (i + 1))).concat(...['+b', '-b', '+h', '-h'].map(r => Array.from({ length: 25 }, (_, i) => r + (i + 1))));
/* trou d'un rail en face d'une colonne */
const enFace = (r, c) => { let b = 1; for (let n = 2; n <= 25; n++) if (Math.abs(place(r + n)[0] - c + 15.5) <= Math.abs(place(r + b)[0] - c + 15.5)) b = n; return r + b; };
/* longueur permise entre deux pattes : [au moins, au plus] en pas */
const ECART = { res: [2.8, 11], led: [0.9, 4.5], ldr: [0.9, 4.5], ntc: [0.9, 5], buzzer: [2.5, 4], cap: [0.9, 4], diode: [2.8, 11] }, SYM = { res: 1, ldr: 1, ntc: 1, fsr: 1, button: 1, reed: 1, touch: 1 };
/* pièces rigides : toutes les pattes entrent d'un seul geste ; la patte nommée ici sert de repère */
const RIGIDE = { button: 'a', pot: 'a', rgb: 'k', npn: 'b', tmp36: 'vcc', ic595: 'qb', bar8: 'q0', ir: 'out', sonar: 'vcc', oled: 'gnd', fsr: 'a', keys: 'k0' };
/* autres trous d'une même borne : la clé « a'1 » est encore la borne a */
const nu = t => t.split("'")[0], JUMEAU = {
  button: q => ({ "a'": 'g' + trou(q.a).c, "b'": 'g' + trou(q.b).c }),
  /* touches du piano : chaque bouton a deux pattes de plus, et un petit fil noir va de sa colonne de droite au rail − */
  keys: q => { const R = {}, pris = {}; for (let i = 0; i < 8; i++) { const c = trou(q['k' + i]).c; R[`k${i}'`] = 'f' + c; if (q.gnd !== 'e' + (c + 2)) R[`gnd'e${i}`] = 'e' + (c + 2); R[`gnd'f${i}`] = 'f' + (c + 2); R[`gnd'a${i}`] = 'a' + (c + 2); let r = enFace('-b', c + 2); if (pris[r]) r = '-b' + (trou(r).n - 1); pris[r] = 1; R[`gnd'r${i}`] = r; } return R; }
};
const avecJumeaux = (type, q) => JUMEAU[type] ? Object.assign({}, q, JUMEAU[type](q)) : q;
/* trous cachés sous le corps d'une pièce : rectangle [x0, x1, z0, z1] en pas */
const moy = (...h) => { const p = h.map(place); return [p.reduce((s, v) => s + v[0], 0) / p.length, p.reduce((s, v) => s + v[1], 0) / p.length]; };
const CORPS = { button: q => { const [x] = moy(q.a, q.b); return [x - 2.4, x + 2.4, -2.3, 2.3]; }, pot: q => { const [x, z] = place(q.w); return [x - 2.7, x + 2.7, z - 5.5, z - 0.45]; }, buzzer: q => { const [x, z] = moy(q['+'], q['-']); return [x - 2.2, x + 2.2, z - 1.6, z + 1.6]; }, bar8: q => { const [x, z] = moy(q.q0, q.gnd); return [x - 4.8, x + 4.8, z - 0.5, z + 4.1]; }, fsr: q => { const [x, z] = moy(q.a, q.b); return [x - 1.3, x + 1.3, z + 0.5, z + 5]; } };

/* ------------------------------------------------------------ état d'un montage : { t: { r: { a: 'e10', b: 'e14' } }, f: { 0: ['uno.D13', 'bb.a10'] } } */
const bornes = (L, id) => HS.MODELS[L.p[id][0]].t, poses = L => Object.keys(L.b || {}), estTrou = e => /^bb\./.test(e), trouDe = e => e.slice(3);
const prevu = (L, id) => { const h = L.b[id].split(/\s+/), q = {}; bornes(L, id).forEach((n, i) => { if (h[i]) q[n] = h[i]; }); return avecJumeaux(L.p[id][0], q); };
function complet(L) { const E = { t: {}, f: {} }; for (const id of poses(L)) E.t[id] = prevu(L, id); lire(L.w).forEach((w, i) => { E.f[i] = [w[0], w[1]]; }); return E; }
/* état → pièces et fils du simulateur ; les pattes deviennent des contacts invisibles ('-') */
function monte(L, E) {
  const p = {}, w = [], bouts = [], W = lire(L.w); for (const id in L.p) if (!(L.b && L.b[id]) || E.t[id]) p[id] = L.p[id];
  const fin = e => estTrou(e) ? 'bb.' + bande(trouDe(e)) : e;
  W.forEach((f, i) => { const e = E.f[i]; if (!e) return; w.push([fin(e[0]), fin(e[1]), f[2]]); bouts.push({ i, a: estTrou(e[0]) ? trouDe(e[0]) : null, b: estTrou(e[1]) ? trouDe(e[1]) : null }); });
  for (const id in E.t) for (const t in E.t[id]) { w.push([id + '.' + nu(t), 'bb.' + bande(E.t[id][t]), '-']); bouts.push({ patte: 1, b: E.t[id][t] }); }
  return { p, w, trous: E.t, bouts };
}

/* ------------------------------------------------------------ étapes : les pièces d'abord, puis les fils */
function etapes(L) { const W = lire(L.w); return [...poses(L).map(id => { const type = L.p[id][0]; return { k: 'p', id, type, rig: RIGIDE[type] ? 1 : 0, n: RIGIDE[type] ? [RIGIDE[type]] : Object.keys(prevu(L, id)) }; }), ...W.map((w, i) => ({ k: 'f', i, c: w[2], n: [0, 1], vers: [w[0], w[1]] }))]; }
const fait = (E, s) => s.k === 'p' ? !!E.t[s.id] : !!E.f[s.i];
const occupes = E => { const o = {}; for (const id in E.t) for (const t in E.t[id]) o[E.t[id][t]] = id; for (const i in E.f) E.f[i].forEach(e => { if (estTrou(e)) o[trouDe(e)] = 'fil'; else if (/^uno\./.test(e)) o[e] = 'fil'; }); return o; };
/* trous que l'on ne peut plus atteindre : une pièce est posée dessus */
function caches(L, E) { const o = {}; for (const id in E.t) { const f = CORPS[L.p[id][0]]; if (!f) continue; const [a, b, c, d] = f(E.t[id]), m = new Set(Object.values(E.t[id])); TROUS.forEach(h => { const [x, z] = place(h); if (x > a && x < b && z > c && z < d && !m.has(h)) o[h] = id; }); } return o; }

/* bornes reliées entre elles : une même lettre = un même nœud ; tous les GND se valent */
const norme = e => e.replace(/^(\w+)\.GND\d$/, '$1.GND').replace(/^uno\.SDA$/, 'uno.A4').replace(/^uno\.SCL$/, 'uno.A5');
function reseau(L, E) {
  const f = {}, r = x => { if (f[x] === undefined) f[x] = x; while (f[x] !== x) x = f[x]; return x; }, u = (a, b) => { f[r(a)] = r(b); };
  for (const id in E.t) for (const t in E.t[id]) u(id + '.' + nu(t), 'bb.' + bande(E.t[id][t])); for (const i in E.f) { const [a, b] = E.f[i].map(e => estTrou(e) ? 'bb.' + bande(trouDe(e)) : norme(e)); u(a, b); } return r;
}
const termes = (L, E) => { const T = new Set(); for (const id in E.t) for (const t in E.t[id]) T.add(id + '.' + nu(t)); for (const i in E.f) E.f[i].forEach(e => { if (!estTrou(e)) T.add(norme(e)); }); return T; };
/* même montage, limité à ce qui est déjà posé */
function reduit(L, E) { const F = complet(L), R = { t: {}, f: {} }; for (const id in E.t) R.t[id] = F.t[id]; for (const i in E.f) R.f[i] = F.f[i]; return R; }
/* une pièce sans sens, retournée */
const retourne = q => { const n = [...new Set(Object.keys(q).map(nu))]; return Object.fromEntries(Object.entries(q).map(([k, h]) => [(nu(k) === n[0] ? n[1] : n[0]) + k.slice(nu(k).length), h])); };
function ecarts(L, E) {
  const B = reduit(L, E), T = [...new Set([...termes(L, E), ...termes(L, B)])], but = reseau(L, B), ids = Object.keys(E.t).filter(i => SYM[L.p[i][0]]); let best = null;
  for (let m = 0; m < 1 << ids.length; m++) {
    const X = { t: Object.assign({}, E.t), f: E.f }; ids.forEach((id, k) => { if (m >> k & 1) X.t[id] = retourne(E.t[id]); });
    const vu = reseau(L, X), D = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = vu(T[i]) === vu(T[j]), b = but(T[i]) === but(T[j]); if (a !== b) D.push({ a: T[i], b: T[j], manque: b }); } if (!best || D.length < best.D.length) best = { D, X }; if (!D.length) break;
  }
  return best;
}

/* ------------------------------------------------------------ pièce rigide : toute la pièce suit sa patte repère */
function decale(L, id, d) { const F = {}, h = L.b[id].split(/\s+/); let ok = true; bornes(L, id).forEach((n, i) => { if (!h[i]) return; const t = trou(h[i]), x = t.rail ? h[i] : t.l + (t.c + d); if (!trou(x)) ok = false; F[n] = x; }); if (!ok) return null; const Q = avecJumeaux(L.p[id][0], F); return Object.values(Q).every(trou) ? Q : null; }
/* renvoie { t: trous } ou { c: code } quand la pièce ne peut pas aller là */
function rigide(L, E, s, h) {
  const r = trou(prevu(L, s.id)[s.n[0]]), t = trou(h); if (!t || t.rail) return { c: 'rail' }; if (t.z !== r.z) return { c: 'cote', z: r.z }; const q = decale(L, s.id, t.c - r.c); if (!q) return { c: 'bord' };
  const o = occupes(E), k = caches(L, E), p = Object.values(q).find(x => o[x] || k[x]); if (p) return { c: 'plein', h: p }; const moi = caches(L, { t: { [s.id]: q }, f: {} }), z = Object.keys(o).find(x => moi[x]); return z ? { c: 'plein', h: z } : { t: q };
}

/* où poser la patte n de l'étape s : à côté de ce qui est déjà posé, sinon à la place prévue, sinon un peu plus loin */
function cible(L, E, s, n, part = {}) {
  const F = complet(L), pris = Object.assign(caches(L, E), occupes(E)); Object.values(part).forEach(h => { if (h) pris[estTrou(h) ? trouDe(h) : h] = 1; }); const voulu = s.k === 'p' ? F.t[s.id][n] : F.f[s.i][n];
  if (s.k === 'f' && !estTrou(voulu)) return { e: voulu };
  if (s.rig) { for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 12, -12, 14, -14]) { const t = trou(voulu), x = t.l + (t.c + d); if (!trou(x)) continue; const R = rigide(L, E, s, x); if (R.t && !ecarts(L, { t: Object.assign({}, E.t, { [s.id]: R.t }), f: E.f }).D.length) return { h: x, bande: bande(x) }; } return { h: voulu, bande: bande(voulu) }; }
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
  for (const d of [dec, dec + 1, dec - 1, dec + 2, dec - 2, dec + 3, dec - 3, 4, 5, 6, 7, 8]) { const c = t.c + d, x = t.l + c; if (c >= 1 && c <= 30 && !sert[t.z + c] && !pris[x]) return { h: x, bande: bande(x) }; } return { h: h0, bande: S0 };
}
/* pose sans élève : « Montre-moi » et « Monter pour moi » */
function poser(L, E, s) {
  const R = { t: Object.assign({}, E.t), f: Object.assign({}, E.f) }; if (s.rig) { R.t[s.id] = rigide(L, E, s, cible(L, E, s, s.n[0]).h).t || prevu(L, s.id); return R; }
  if (s.k === 'p') { const q = {}; s.n.forEach(n => { q[n] = cible(L, E, s, n, q).h; }); R.t[s.id] = q; } else { const q = {}; s.n.forEach(n => { const c = cible(L, E, s, n, q); q[n] = c.e || 'bb.' + c.h; }); R.f[s.i] = s.n.map(n => q[n]); } return R;
}
const oter = (E, s) => { const R = { t: Object.assign({}, E.t), f: Object.assign({}, E.f) }; if (s.k === 'p') delete R.t[s.id]; else delete R.f[s.i]; return R; };
/* quel bout l'élève vient-il de poser ? sans sens, on prend celui dont la bande est la bonne */
function lequel(L, E, s, q, e) {
  const F = s.k === 'f' ? complet(L).f[s.i] : null, h = estTrou(e) ? trouDe(e) : null, sorte = x => estTrou(x) ? 'trou' : x.startsWith('uno.') ? 'uno' : 'mod', C = s.n.filter(n => q[n] === undefined && (!F || sorte(F[n]) === sorte(e))); if (C.length < 2 || !h || s.k === 'p' && !SYM[s.type]) return C[0];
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
  const V = ['uno.5V', 'uno.VIN', 'uno.3V3'], cc = D.find(d => !d.manque && (V.includes(d.a) && d.b === 'uno.GND' || V.includes(d.b) && d.a === 'uno.GND')); if (cc) return { c: 'court' };
  if (s.k === 'p' && !s.rig && !SYM[s.type]) { const q = E.t[s.id], n = Object.keys(q); if (n.length === 2) { const X = { t: Object.assign({}, E.t, { [s.id]: { [n[0]]: q[n[1]], [n[1]]: q[n[0]] } }), f: E.f }; if (!ecarts(L, X).D.length) return { c: 'envers' }; } }
  if (s.k === 'f') { const v = F.f[s.i], x = E.f[s.i]; for (const k of [0, 1]) if (!estTrou(v[k]) && !estTrou(x[k]) && norme(v[k]) !== norme(x[k])) return { c: 'broche', veut: v[k], a: x[k] }; }
  /* une patte ou un bout de fil qui ne touche pas ce qu'il devrait toucher */
  if (s.k === 'f') { const x = E.f[s.i], sans = oter(E, s); for (const k of [0, 1]) { if (!estTrou(x[k])) continue; const c = cible(L, sans, s, k); if (c.h && c.bande !== bande(trouDe(x[k]))) { const A = trou(trouDe(x[k])), B = trou(c.h); return { c: A.c && A.c === B.c ? 'sillon' : 'fil', a: trouDe(x[k]), b: c.h, autre: c.de }; } } return { c: 'autre' }; }
  const mien = e => e.startsWith(s.id + '.'), ou = e => { const [id, t] = [e.slice(0, e.indexOf('.')), e.slice(e.indexOf('.') + 1)]; return E.t[id] ? E.t[id][t] : null; };
  for (const d of D.filter(q => q.manque)) { const [a, b] = mien(d.a) ? [d.a, d.b] : mien(d.b) ? [d.b, d.a] : [null, null]; if (!a) continue; const ha = ou(a), hb = ou(b); if (ha && hb && bande(F.t[s.id][nu(a.slice(a.indexOf('.') + 1))]) === bande((F.t[b.slice(0, b.indexOf('.'))] || {})[b.slice(b.indexOf('.') + 1)])) { const A = trou(ha), B = trou(hb); return { c: A.c && A.c === B.c ? 'sillon' : 'touche', moi: a, a: ha, autre: b, b: hb }; } }
  const p = D.find(d => !d.manque && (mien(d.a) || mien(d.b))); if (p) return { c: 'trop', moi: mien(p.a) ? p.a : p.b, autre: mien(p.a) ? p.b : p.a, a: ou(mien(p.a) ? p.a : p.b) };
  return { c: 'autre' };
}
const api = { trou, bande, voisins, loin, place, ECART, SYM, RIGIDE, TROUS, complet, monte, etapes, fait, occupes, caches, reseau, ecarts, rigide, cible, poser, oter, lequel, verifie, estTrou, trouDe, norme, lire, nu };
if (noeud) module.exports = api; else root.HubPlaque = api;
})(typeof window !== 'undefined' ? window : globalThis);

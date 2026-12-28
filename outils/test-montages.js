/* Montages sur plaque d'essai, sans navigateur : appelé par test.js. Trous valides et libres, chaque étape acceptée, chaque erreur
   courante reconnue, textes complets dans les deux langues. · by TunBraille · Project STEM4ALL */
module.exports = (t, d, HUB, F) => {
  const fs = require('fs'), P = require(d('js/plaque.js')), M = require(d('js/sim.js')).MODELS, K = require(d('data/carte.js')), SC = require(d('js/schemas.js')), AR = /[\u0600-\u06FF]/;
  const paire = q => Array.isArray(q) && q.length === 2 && q.every(z => typeof z === 'string' && z.trim()), deux = q => paire(q) && (AR.test(q[1]) || !/[a-zà-ÿ]{4,} [a-zà-ÿ]{2,}/i.test(q[0])) && !AR.test(q[0]);
  let n = 0;
  for (const id of HUB.order) {
    const L0 = HUB.L[id]; if (!L0.bb) continue; n++; const code = F[id].c[0] ? F[id].c[0].c.split('\n') : [], corps = L0.p;
    for (const L of L0.va ? L0.va.v.map(v => Object.assign({}, L0, v)) : [L0]) {
      /* trous : ils existent, chacun ne sert qu'une fois, aucun n'est caché sous une pièce */
      const C = P.complet(L), vu = {}, mal = []; for (const k in C.t) for (const b in C.t[k]) { const h = C.t[k][b]; if (!P.trou(h) || vu[h]) mal.push([k, b, h]); vu[h] = 1; }
      for (const i in C.f) C.f[i].forEach(e => { if (P.estTrou(e)) { const h = P.trouDe(e); if (!P.trou(h) || vu[h]) mal.push(['fil ' + i, h]); vu[h] = 1; return; } const [a, b] = [e.slice(0, e.indexOf('.')), e.slice(e.indexOf('.') + 1)]; if (!L.p[a] || (a === 'uno' ? !K.B[b] || vu[e] : !M[L.p[a][0]].t.includes(b))) mal.push(['fil ' + i, e]); vu[e] = 1; });
      const c = P.caches(L, C); t(id, 'trous', !mal.length && !Object.keys(vu).some(h => c[h]), [mal, Object.keys(vu).filter(h => c[h])]);
      /* étapes : posées dans l'ordre, elles redonnent le montage prévu */
      const S = P.etapes(L); let E = { t: {}, f: {} }, pb = null; S.forEach(s => { E = P.poser(L, E, s); pb = pb || P.verifie(L, E, s); }); t(id, 'montage pas à pas', !pb && JSON.stringify(E) === JSON.stringify(C), pb || E); t(id, '13 étapes au plus', S.length <= 13, S.length);
    }
    /* textes et image de la carte */
    t(id, 'image de l’activité', fs.existsSync(d(`img/activites/${id.toLowerCase()}.webp`)), id);
    t(id, 'noms dans la scène', L0.carte === 1 || (L0.et || []).length > 1 && L0.et.every(e => corps[e[0].split('.')[0]] && deux(e[1]) && deux(e[2])), L0.et);
    t(id, 'défis', L0.df && L0.df.length === 2 && L0.df.every(q => q.length === 4 && deux(q.slice(0, 2)) && paire(q.slice(2))), L0.df); if (L0.w) t(id, 'fin du montage', deux(L0.fin), L0.fin);
    if (code.length) t(id, 'programme expliqué', L0.px && L0.px.length > 3 && L0.px.every((q, i) => code[q[0] - 1] && !/^\s*[{}]?\s*$/.test(code[q[0] - 1]) && deux(q.slice(1)) && (!i || q[0] > L0.px[i - 1][0])), L0.px && L0.px.map(q => q[0]));
    t(id, 'valeurs utiles en arabe', AR.test(L0.a.h || ''), L0.a.h); t(id, 'pas de tiret long', !/[\u2014]/.test(JSON.stringify([L0.a, L0.et, L0.px, L0.df, L0.fin, L0.y, L0.q, F[id].t, F[id].i, F[id].l])), 0);
    if (L0.sch) for (const ar of [false, true]) { const s = SC.circuit(L0.sch, ar); t(id, 'schéma ' + (ar ? 'ar' : 'fr'), s.includes('<svg') && !/NaN|undefined|\[object/.test(s) && AR.test(s) === ar, s.slice(0, 200)); }
  }
  t('montages', '30 activités sur plaque', n === 30, n);
  /* les erreurs d'un débutant, une par une */
  const L = { bb: 1, p: { uno: ['uno', [0, 0], {}], bb: ['bb', [0, -7], {}], r: ['res', null, { r: 220 }], l: ['led', null, { c: 'red' }] }, b: { r: 'e10 e14', l: 'c14 c15' }, w: 'uno.D13 bb.a10 o | bb.a15 uno.GND2 k' }, S = P.etapes(L), r = { r: { a: 'e10', b: 'e14' } }, l = { ...r, l: { a: 'c14', k: 'c15' } }, f0 = ['uno.D13', 'bb.a10'];
  const cas = (nom, T, W, s, code) => { const v = P.verifie(L, { t: T, f: W }, S[s]); t('erreurs', nom, (v && v.c || null) === code, v); };
  cas('résistance dans une seule colonne', { r: { a: 'a10', b: 'd10' } }, {}, 0, 'meme'); cas('pattes trop écartées', { r: { a: 'a1', b: 'd20' } }, {}, 0, 'loin'); cas('résistance ailleurs, c’est bon', { r: { a: 'b3', b: 'b7' } }, {}, 0, null); cas('résistance retournée, c’est bon', { r: { a: 'e14', b: 'e10' } }, {}, 0, null);
  cas('LED à l’envers', { ...r, l: { a: 'c15', k: 'c14' } }, {}, 1, 'envers'); cas('LED à côté', { ...r, l: { a: 'c13', k: 'c12' } }, {}, 1, 'touche'); cas('LED de l’autre côté du sillon', { ...r, l: { a: 'h14', k: 'h15' } }, {}, 1, 'sillon'); cas('LED autour de la résistance', { ...r, l: { a: 'c14', k: 'd10' } }, {}, 1, 'trop');
  cas('mauvaise broche', l, { 0: ['uno.D12', 'bb.a10'] }, 2, 'broche'); cas('mauvaise colonne', l, { 0: ['uno.D13', 'bb.a11'] }, 2, 'fil'); cas('autre trou de la bonne colonne', l, { 0: ['uno.D13', 'bb.c10'] }, 2, null); cas('un autre GND, c’est bon', l, { 0: f0, 1: ['bb.b15', 'uno.GND'] }, 3, null); cas('5V au lieu de GND', l, { 0: f0, 1: ['bb.b15', 'uno.5V'] }, 3, 'broche');
  /* rails : le + et le − ne se confondent pas ; pièce rigide : elle suit sa patte repère */
  const R = HUB.L['M2-A03'], Z = P.etapes(R), i5 = Z.findIndex(s => s.k === 'f' && s.vers[1] === 'uno.GND2'), av = Z.slice(0, i5).reduce((e, s) => P.poser(R, e, s), { t: {}, f: {} }), q = P.verifie(R, { t: av.t, f: { ...av.f, [Z[i5].i]: ['bb.+b4', 'uno.GND2'] } }, Z[i5]); t('erreurs', 'GND sur le rail +', q && q.c === 'signe', q);
  const b1 = P.rigide(R, { t: {}, f: {} }, Z[0], 'c12'); t('erreurs', 'bouton posé ailleurs', b1.t && b1.t.a === 'd12' && b1.t.b === 'd14' && b1.t["a'"] === 'g12', b1); t('erreurs', 'bouton hors de la plaque', P.rigide(R, { t: {}, f: {} }, Z[0], 'c30').c === 'bord', 0); t('erreurs', 'bouton du mauvais côté', P.rigide(R, { t: {}, f: {} }, Z[0], 'h12').c === 'cote', 0);
  let D = { t: { [Z[0].id]: b1.t }, f: {} }, pb = null; Z.slice(1).forEach(s => { D = P.poser(R, D, s); pb = pb || P.verifie(R, D, s); }); t('erreurs', 'tout le montage suit un bouton décalé', !pb && Object.keys(D.f).length === Object.keys(P.complet(R).f).length, pb);
  return n;
};

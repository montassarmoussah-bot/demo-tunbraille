/* Montages sur plaque d'essai, sans navigateur : appelé par test.js. Trous valides et libres, chaque étape acceptée, chaque erreur
   courante reconnue, textes complets dans les deux langues. · by TunBraille · Project STEM4ALL */
module.exports = (t, d, HUB, F) => {
  const fs = require('fs'), P = require(d('js/plaque.js')), M = require(d('js/sim.js')).MODELS, K = require(d('data/carte.js')), SC = require(d('js/schemas.js')), { Lab } = require(d('js/lab.js')), AR = /[\u0600-\u06FF]/;
  const paire = q => Array.isArray(q) && q.length === 2 && q.every(z => typeof z === 'string' && z.trim()), deux = q => paire(q) && (AR.test(q[1]) || !/[a-zà-ÿ]{4,} [a-zà-ÿ]{2,}/i.test(q[0])) && !AR.test(q[0]);
  /* broches de chaque carte : celles de la fiche pour l'Uno, celles du programme pour les autres */
  const broche = (type, b) => type === 'uno' ? !!K.B[b] : type === 'mega' ? /^(D\d+|A\d+|5V|3V3|GND\d?|VIN)$/.test(b) : type === 'rpi' ? /^(GPIO\d+|5V|3V3|GND\d?)$/.test(b) : !!P.ENF[type] && [...P.ENF[type].bas, ...P.ENF[type].haut].includes(b);
  let n = 0;
  for (const id of HUB.order) {
    const L0 = HUB.L[id]; if (!L0.bb) continue; n++; const code = F[id].c[0] && !F[id].c[0].py ? F[id].c[0].c.split('\n') : [];
    for (const L of L0.va ? L0.va.v.map(v => Object.assign({}, L0, v)) : [L0]) {
      const corps = L.p;
      /* trous : ils existent, chacun ne sert qu'une fois, aucun n'est caché sous une pièce */
      const C = P.complet(L), vu = {}, mal = []; for (const k in C.t) for (const b in C.t[k]) { const h = C.t[k][b]; if (!P.trou(h) || vu[h]) mal.push([k, b, h]); vu[h] = 1; }
      for (const i in C.f) C.f[i].forEach(e => { if (P.estTrou(e)) { const h = P.trouDe(e); if (!P.trou(h) || vu[h]) mal.push(['fil ' + i, h]); vu[h] = 1; return; } const [a, b] = [e.slice(0, e.indexOf('.')), e.slice(e.indexOf('.') + 1)]; if (!L.p[a] || (P.sorte(L, e) === 'carte' ? !broche(L.p[a][0], b) || vu[e] : !M[L.p[a][0]].t.includes(b))) mal.push(['fil ' + i, e]); vu[e] = 1; });
      const c = P.caches(L, C); t(id, 'trous', !mal.length && !Object.keys(vu).some(h => c[h]), [mal, Object.keys(vu).filter(h => c[h])]);
      /* étapes : posées dans l'ordre, elles redonnent le montage prévu */
      t(id, 'noms dans la scène', L.carte === 1 || (L.et || []).length > 1 && L.et.every(e => corps[e[0].split('.')[0]] && deux(e[1]) && deux(e[2]) && (e[0].slice(0, 3) !== 'bb.' || P.trou(e[0].slice(3)))), L.et);
      if (L.w) t(id, 'fin du montage', deux(L.fin), L.fin); if (L.faux) t(id, 'erreur montrée exprès', deux(L.faux), L.faux);
      if (L.sch) for (const ar of [false, true]) { const s = SC.circuit(L.sch, ar); t(id, 'schéma ' + (ar ? 'ar' : 'fr'), s.includes('<svg') && !/NaN|undefined|\[object/.test(s) && AR.test(s) === ar, s.slice(0, 200)); } else t(id, 'schéma', !L.w || !!L.sansSchema, 0);
      if (L.faux) continue;
      const S = P.etapes(L); let E = { t: {}, f: {} }, pb = null; S.forEach(s => { E = P.poser(L, E, s); pb = pb || P.verifie(L, E, s); }); t(id, 'montage pas à pas', !pb && JSON.stringify(E) === JSON.stringify(C), pb || E); /* pendant le montage, il manque des pièces, parfois la carte elle-même : rien ne doit planter */
      { let e = { t: {}, f: {} }, err = null; const v = L0.va ? L0.va.v.findIndex(q => q.p === L.p && q.w === L.w) : undefined; try { [null, ...S].forEach(s => { if (s) e = P.poser(L, e, s); const l = new Lab(HUB, F, id, v < 0 ? undefined : v, undefined, () => {}, e); for (let i = 0; i < 3; i++) l.tick(1 / 60); }); } catch (x) { err = x.message; } t(id, 'montage en cours : rien ne plante', !err, err); }
      /* un élève qui se trompe : chaque bout de fil essayé une colonne ou une broche à côté. Refusé tout de suite, sauf si c'est le même point du circuit ; un autre trou du bon endroit est accepté */
      { let e = { t: {}, f: {} }; const rate = [], refus = []; S.forEach(s => { if (s.k === 'f') { const v = P.poser(L, e, s).f[s.i], avec = x => ({ t: e.t, f: Object.assign({}, e.f, { [s.i]: x }) }), pris = P.caches(L, e); for (const a in e.t) Object.values(e.t[a]).forEach(h => { pris[h] = 1; }); for (const a in e.f) e.f[a].forEach(z => { if (P.estTrou(z)) pris[P.trouDe(z)] = 1; }); v.forEach(z => { if (P.estTrou(z)) pris[P.trouDe(z)] = 1; });
        for (const k of [0, 1]) { const met = z => { const x = v.slice(); x[k] = z; return x; }; let F1 = [];
          if (P.estTrou(v[k])) { const h = P.trouDe(v[k]), q = P.trou(h), c = P.cible(L, e, s, k), b = P.voisins(h).find(z => !pris[z]); if (b) { const r = P.verifie(L, avec(met('bb.' + b)), s); if (r) refus.push([v.join(' '), b, r.c]); } if (!q.rail && c.de) F1 = [q.c - 1, q.c + 1].map(n => h.replace(/\d+$/, n)).filter(z => P.trou(z) && !pris[z]).map(z => 'bb.' + z); else if (q.rail) F1 = [h.replace(/[bh]/i, z => ({ b: 'h', h: 'b', B: 'H', H: 'B' })[z])].filter(z => !pris[z]).map(z => 'bb.' + z); }
          else if (P.sorte(L, v[k]) === 'carte') { const a = P.idDe(v[k]); F1 = [/\.GND/.test(v[k]) ? '5V' : 'GND', L.p[a][0] === 'rpi' ? 'GPIO26' : 'D7'].map(z => a + '.' + z).filter(z => z !== v[k]); }
          F1.forEach(z => { const x = avec(met(z)); if (!P.verifie(L, x, s) && P.ecarts(L, Object.assign({}, x, { t: x.t })).D.length) rate.push([v.join(' '), z]); let y = x; S.slice(S.indexOf(s) + 1).forEach(r => { y = P.poser(L, y, r); }); if (!P.verifie(L, x, s) && P.ecarts(L, y).D.length) rate.push([v.join(' '), z, 'à la fin']); }); } }
        e = P.poser(L, e, s); }); t(id, 'erreur vue tout de suite', !rate.length, rate); t(id, 'trou équivalent accepté', !refus.length, refus); }
      t(id, '20 étapes au plus, 26 pour le grand montage', S.length <= (id === 'M3-A19' ? 26 : 20), S.length);
    }
    /* textes et image de la carte */
    t(id, 'image de l’activité', fs.existsSync(d(`img/activites/${id.toLowerCase()}.webp`)), id);
    t(id, 'défis', L0.df && L0.df.length === 2 && L0.df.every(q => q.length === 4 && deux(q.slice(0, 2)) && paire(q.slice(2))), L0.df);
    if (code.length) t(id, 'programme expliqué', L0.px && L0.px.length > 3 && L0.px.every((q, i) => code[q[0] - 1] && !/^\s*[{}]?\s*$/.test(code[q[0] - 1]) && deux(q.slice(1)) && (!i || q[0] > L0.px[i - 1][0])), L0.px && L0.px.map(q => q[0]));
    /* programme en Python, ou deuxième carte : mêmes règles quand il est expliqué */
    [[0, L0.px], [1, L0.px2]].forEach(([k, X]) => { if (!X || !k && code.length) return; const G = F[id].c[k].c.split('\n'); t(id, 'programme ' + (k + 1) + ' expliqué', X.length > 3 && X.every((q, i) => G[q[0] - 1] && !/^\s*[{}]?\s*$/.test(G[q[0] - 1]) && deux(q.slice(1)) && (!i || q[0] > X[i - 1][0])), X.map(q => q[0])); });
    if (F[id].c.length > 1) t(id, 'deux programmes, deux explications', !!L0.px2, 0);
    t(id, 'valeurs utiles en arabe', AR.test(L0.a.h || ''), L0.a.h); t(id, 'pas de tiret long', !/[\u2014]/.test(JSON.stringify([L0.a, L0.et, L0.px, L0.df, L0.fin, L0.y, L0.q, L0.va && L0.va.v.map(v => [v.et, v.fin, v.faux]), F[id].t, F[id].i, F[id].l])), 0);
  }
  t('montages', '83 activités sur plaque', n === 83, n);
  /* atelier libre : des projets tirés au hasard se posent sans que deux choses se gênent, et se remontent pas à pas */
  { const LB = require(d('js/libre.js')), T = Object.keys(LB.C); let g = 12345, mal = [], np = 0; const al = k => { g = (g * 1103515245 + 12345) % 2147483648; return Math.floor(g / 2147483648 * k); }, P1 = T.map(c => { const p = []; while (p.length < 12 && LB.add(p, c)); return p; });
    for (let i = 0; i < 90; i++) { const p = [], k = 1 + al(12); for (let j = 0; j < k; j++) LB.add(p, T[al(T.length)]); if (p.length) P1.push(p); }
    P1.forEach(p => { np++; const L = LB.build({ n: 'x', p }, HUB), C = P.complet(L), vu = {}, E = []; for (const a in C.t) for (const b in C.t[a]) { const h = C.t[a][b]; if (!P.trou(h) || vu[h]) E.push([a, h]); vu[h] = 1; } for (const i in C.f) C.f[i].forEach(e => { const h = P.estTrou(e) ? P.trouDe(e) : e; if (P.estTrou(e) ? !P.trou(h) || vu[h] : P.sorte(L, e) === 'carte' ? vu[h] : !M[L.p[P.idDe(e)][0]].t.includes(P.borneDe(e))) E.push(['fil', e]); vu[h] = 1; }); const c = P.caches(L, C); Object.keys(vu).forEach(h => { if (c[h]) E.push(['caché', h]); });
      const S = P.etapes(L); if (S.length < 34) { let e = { t: {}, f: {} }; S.forEach(s => { e = P.poser(L, e, s); const v = P.verifie(L, e, s); if (v) E.push([s.id || s.i, v.c]); }); } for (const ar of [false, true]) if (L.sch && /NaN|undefined|\[object/.test(SC.circuit(L.sch, ar))) E.push(['schéma']); if (E.length) mal.push([p.map(q => q.c).join(' '), E.slice(0, 3)]); });
    t('atelier libre', np + ' projets posés sur la plaque', !mal.length, JSON.stringify(mal.slice(0, 3))); }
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
  /* ESP32 à cheval sur deux plaques : place de la carte, broche voisine, court-circuit, l'autre GND */
  { const X = HUB.L['M3-A04'], Q = P.etapes(X), V = { t: {}, f: {} }, pose = (nom, h, code) => { const r = P.rigide(X, V, Q[0], h); t('erreurs', 'ESP32 ' + nom, (r.c || null) === code, r); }; pose('à sa place', 'j2', null); pose('un peu plus loin', 'j7', null); pose('commencée sur la plaque du haut', 'J2', 'plaque'); pose('du mauvais côté du sillon', 'a2', 'cote'); pose('qui dépasse', 'j29', 'bord'); pose('sur un rail', '+b3', 'rail');
    const E = Q.slice(0, 3).reduce((e, s) => P.poser(X, e, s), V), fil = (nom, e, s, f, code) => { const v = P.verifie(X, { t: e.t, f: { ...e.f, [s.i]: f } }, s); t('erreurs', 'ESP32 ' + nom, (v && v.c || null) === code, v); }, E2 = P.poser(X, E, Q[3]);
    fil('GND', E, Q[3], ['bb.i3', 'bb.-b2'], null); fil('l’autre GND, plaque du haut', E, Q[3], ['bb.B3', 'bb.-b2'], null); fil('D15 au lieu de GND', E, Q[3], ['bb.i4', 'bb.-b2'], 'enface'); fil('D2', E2, Q[4], ['bb.i5', 'bb.e5'], null); fil('D4 au lieu de D2', E2, Q[4], ['bb.i6', 'bb.e5'], 'enface'); fil('D12 en face de D2', E2, Q[4], ['bb.B5', 'bb.e5'], 'enface');
    const Y = HUB.L['M3-A07'], Z7 = P.etapes(Y), k = Z7.findIndex(s => s.k === 'f' && s.vers[0] === 'bb.i3'), av7 = Z7.slice(0, k).reduce((e, s) => P.poser(Y, e, s), V), c7 = P.verifie(Y, { t: av7.t, f: { ...av7.f, [Z7[k].i]: ['bb.i3', 'bb.+b4'] } }, Z7[k]); t('erreurs', 'ESP32 GND sur le rail +', c7 && c7.c === 'signe', c7); }
  return n;
};

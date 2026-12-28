/* Fiches des composants, sans navigateur : appelé par test.js. Chaque pièce affichée a un cours complet dans les deux langues,
   de vraies pattes, ses images, ses dessins et ses figures dans tous leurs états. · by TunBraille · Project STEM4ALL */
const fs = require('fs');
module.exports = (t, d, HUB) => {
  const { C } = require(d('data/composants.js')); for (const f of ['pieces-1', 'pieces-2', 'pieces-3', 'pieces-4', 'pieces-img']) require(d(`data/${f}.js`));
  const H = globalThis.HUB_PIECES, SC = require(d('js/schemas.js')), FG = require(d('js/figures-3.js')).F, PZ = require(d('js/pieces.js')), M = require(d('js/sim.js')).MODELS;
  const AR = /[\u0600-\u06FF]/, paire = q => Array.isArray(q) && q.length === 2 && q.every(z => typeof z === 'string' && z.trim()), cassé = s => /NaN|undefined|null|Infinity|\[object/.exec(String(s).replace(/nulles?\b/g, ''));
  /* pièces qu'on ne montre pas, et pièces dont on nomme des groupes de broches au lieu des bornes du simulateur */
  const HORS = ['sun', 'phone'], GROUPES = ['uno', 'nano', 'mega', 'esp32', 'nodemcu', 'bluepill', 'pico', 'rpi', 'signoboard', 'tank', 'bread'], CONTACTS = { relay: ['com', 'no', 'nc'] };
  t('pièces', 'une fiche par composant', Object.keys(C).every(k => HORS.includes(k) || H.P[k]) && Object.keys(H.P).every(k => C[k]), Object.keys(C).filter(k => !H.P[k]));
  t('pièces', '16 bases', H.B.length === 16 && new Set(H.B).size === 16 && H.B.every(k => H.P[k]), H.B);
  t('pièces', 'sources en https', Object.values(H.S).every(s => s[0] && /^https:\/\//.test(s[1])), 0);
  for (const k in PZ.EN_TETE) t(k, 'activités citées en premier', H.P[k] && PZ.EN_TETE[k].every(i => HUB.L[i]), PZ.EN_TETE[k]);
  for (const k in H.P) {
    const p = H.P[k], im = H.IMG[k];
    t(k, 'textes', ['q', 'h', 'e', 't'].every(f => paire(p[f])) && p.c.length > 1 && p.c.every(paire) && p.b.length > 2 && p.b.every(paire), 0);
    t(k, 'formule ou tableau', !!(p.f || p.d) && (p.f || []).every(f => (typeof f[0] === 'string' || paire(f[0])) && paire(f[1]) && paire(f[2])) && (!p.d || p.d.r.every(l => l.length === p.d.h.length)), 0);
    t(k, 'quiz', p.z.length === 2 && p.z.every(z => paire(z[0]) && z[1].length === 3 && new Set(z[1].map(o => JSON.stringify(o))).size === 3 && z[2] >= 0 && z[2] < 3 && paire(z[3])), 0);
    t(k, 'sources', p.s.length > 0 && p.s.every(s => H.S[s]), p.s);
    const b = Object.keys(p.p); t(k, 'pattes', b.length > 0 && b.every(q => p.p[q].length === 4 && p.p[q].every(z => z && z.trim())), b);
    if (M[k] && !GROUPES.includes(k)) t(k, 'pattes du simulateur', b.every(q => M[k].t.includes(q) || (CONTACTS[k] || []).includes(q)), b.filter(q => !M[k].t.includes(q)));
    t(k, 'pattes placées sur la photo', !!im && b.every(q => im[2][q]), im && b.filter(q => !im[2][q]));
    t(k, 'images', ['', '-s'].every(s => fs.existsSync(d(`img/pieces/${k}${s}.webp`))), 0);
    /* aucun texte abîmé : tiret long, accolade oubliée, arabe du côté français, phrase arabe manquante */
    const mal = []; (function lit(v) {
      if (typeof v === 'string') { if (/[\u2013\u2014]| {2}/.test(v) || v.split('{').length !== v.split('}').length) mal.push(v); return; }
      if (paire(v) && (AR.test(v[0]) || (/[a-zà-ÿ]{4,} [a-zà-ÿ]{2,}/i.test(v[0]) && !AR.test(v[1])))) mal.push(v[0]);
      if (v && typeof v === 'object') Object.values(v).forEach(lit);
    })(p); t(k, 'écriture', !mal.length, mal[0]);
    for (const ar of [false, true]) {
      const s = SC.photo(k, ar) + SC.vignette(k) + (SC.symbole(k, ar) || '') + (SC.branche(k, ar) || ''); t(k, 'dessins ' + (ar ? 'ar' : 'fr'), s.includes('<svg') && !cassé(s), cassé(s));
      t(k, 'mise en page ' + (ar ? 'ar' : 'fr'), [p.q, p.h, p.e, p.t, ...p.c, ...p.b].every(q => { const h = PZ.html(q[ar ? 1 : 0], ar); return h && !/[{}]/.test(h); }), 0);
    }
    /* figures : état de départ, bouts et milieu de chaque curseur, chaque bouton */
    const F = FG[k] || []; t(k, 'figure du cours', F.length > 0, 0);
    F.forEach((f, n) => {
      const E = [PZ.depart(f)], joue = (c, v) => { const s = PZ.depart(f), av = Object.assign({}, s); if (c[0] !== 'b') s[c[1]] = v; if (f.m) f.m(s, c[1], v, av); E.push(s); };
      f.c.forEach(c => { if (c[0] === 'r') [c[2][0], c[2][1], (c[2][0] + c[2][1]) / 2].forEach(v => joue(c, v)); else if (c[0] === 's') c[4].forEach(o => joue(c, o[0])); else if (c[0] === 'b' && c[1] !== 'son') joue(c, 1); });
      let pb = null; for (const s of E) for (const ar of [false, true]) try { const w = f.d(s, ar), o = f.o(s, ar); if (cassé(w + o) || !o || AR.test(o) !== ar) pb = pb || [ar, JSON.stringify(s), o]; } catch (e) { pb = pb || e.message; }
      t(k, 'figure ' + n, paire(f.n) && !pb, pb);
    });
  }
  return Object.keys(H.P).length;
};

/* Hub STEM4ALL · essai sans serveur : une école inventée, gardée dans ce navigateur · by TunBraille · Project STEM4ALL
   Ce fichier ne sert que si le Hub est posé sur un simple hébergement de pages. Les règles sont celles du vrai serveur (noyau.js).
   Rien ne part sur internet, et rien n'est vraiment protégé : c'est fait pour montrer et pour essayer. */
(function (root) {
'use strict';
const N = root.HubNoyau, HUB = root.HUB, CLE = 'hub-essai-2', JETON = 'hub-essai-jeton', MIN = 6e4, JOUR = 864e5, PASSE = 'essai-hub';
const oct = s => new TextEncoder().encode(s), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), sub = root.crypto && root.crypto.subtle;
/* sans page sécurisée, le navigateur ne sait pas hacher : une empreinte simple suffit pour un essai */
const simple = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of s) { a = Math.imul(a ^ c.codePointAt(0), 2654435761); b = Math.imul(b ^ c.codePointAt(0), 1597334677); } return 'x' + (a >>> 0).toString(16) + (b >>> 0).toString(16); };
const O = {
  hache: async s => sub ? hex(await sub.digest('SHA-256', oct(s))) : simple(s),
  derive: async (p, sel) => sub ? hex(await sub.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: oct(sel), iterations: 1e5 }, await sub.importKey('raw', oct(p), 'PBKDF2', false, ['deriveBits']), 256)) : simple(p + sel),
  hasard: n => root.crypto.getRandomValues(new Uint8Array(n)),
  etatBase: () => { let n = 0; try { n = (localStorage.getItem(CLE) || '').length; } catch (e) {} return { taille: n, copies: 0, derniere: 0 }; }
};

/* ---------------------------------------------------------------- l'école inventée
   prénom, activités faites dans le module Arduino, étape en cours, minutes sur cette étape (null : absent) */
const NOMS = { 'École d’essai': 'مدرسة التجربة', 'Collège Exemple': 'إعدادية المثال', Tunis: 'تونس', Sfax: 'صفاقس', 'Leïla Exemple': 'ليلى مثال', 'Salma Exemple': 'سلمى مثال', 'Karim Exemple': 'كريم مثال', 'Hatem Exemple': 'حاتم مثال', 'Équipe TunBraille': 'فريق TunBraille', Amine: 'أمين', Yasmine: 'ياسمين', Rayen: 'ريان', Nour: 'نور', Youssef: 'يوسف', Ines: 'إيناس', Malek: 'مالك', Sarra: 'سارة', Adem: 'آدم', Farah: 'فرح', Skander: 'إسكندر', Mariem: 'مريم', Hamza: 'حمزة', Lina: 'لينا', Omar: 'عمر', Aya: 'آية', '7e B': 'السابعة ب', '8e A': 'الثامنة أ', '9e C': 'التاسعة ج', '7e A': 'السابعة أ' };
const CLASSES = [
  ['7e B', 'prof', '4821', [['Amine', 6, 'p', 4], ['Yasmine', 4, 'w', 3], ['Rayen', 3, 'w', 12], ['Nour', 5, 'q', 2], ['Youssef', 9, 'fini', 1], ['Ines', 2, '', null], ['Malek', 6, 'p', 7], ['Sarra', 7, 'q', 1], ['Adem', 3, 'p', 16], ['Farah', 8, 'fini', 3]]],
  ['8e A', 'prof', '3650', [['Skander', 12, '', null], ['Mariem', 15, '', null], ['Hamza', 9, '', null], ['Lina', 14, '', null]]],
  ['9e C', 'karim', '7294', [['Omar', 21, 'p', 5], ['Aya', 18, 'w', 2], ['Amine', 20, '', null]]]
];
const VIVANTS = {};      // élèves inventés qui semblent travailler : minutes sur l'étape
async function seme(B) {
  const t = Date.now(), M2 = HUB ? HUB.order.filter(i => i.startsWith('M2')) : ['M2-A01'], sel = 'essai-sel', cle = await O.derive(PASSE, sel), im = await O.hache('essai-sel:0,1,2'), c0 = t - 40 * JOUR;
  const compte = (id, role, ecole, nom, mail, vu) => B.mets('compte', { id, role, ecole, nom, mail, sel, cle, actif: 1, cree: c0, vu: t - vu * JOUR });
  B.tx(() => {
    B.mets('ecole', { id: 'e1', nom: 'École d’essai', ville: 'Tunis', actif: 1, cree: c0 }); B.mets('ecole', { id: 'e2', nom: 'Collège Exemple', ville: 'Sfax', actif: 1, cree: c0 });
    compte('admin', 'admin', '', 'Équipe TunBraille', 'admin@essai.tn', 0); compte('ecole', 'ecole', 'e1', 'Leïla Exemple', 'ecole@essai.tn', 1); compte('prof', 'prof', 'e1', 'Salma Exemple', 'prof@essai.tn', 0); compte('karim', 'prof', 'e1', 'Karim Exemple', 'karim@essai.tn', 2); compte('hatem', 'ecole', 'e2', 'Hatem Exemple', 'hatem@essai.tn', 6);
    let n = 0; const classe = (id, ecole, prof, nom, numero, E) => {
      B.mets('classe', { id, ecole, prof, nom, numero, regle: JSON.stringify(N.reglage({ f: { M3: 1, M4: 1, M5: 1 } }, id + 'clef')), filles: Math.ceil(E.length / 2), garcons: Math.floor(E.length / 2), ages: '13-15', cree: c0 });
      E.forEach(([nom, faits, e, min]) => {
        const el = `${id}-${nom.toLowerCase()}`, ident = nom === 'Yasmine' ? '204817' : String(312406 + ++n * 27449), cours = M2[Math.min(faits, M2.length - 1)], fin = e === 'fini', a = fin ? M2[faits - 1] : cours;
        B.mets('eleve', { id: el, classe: id, ecole, nom, ident, qr: 'essai' + ident, sel, images: im, essais: 0, bloque: 0, faites: faits, dernier: a, cree: c0, vu: min === null ? t - 3 * JOUR : t });
        M2.slice(0, faits).forEach((i, j) => B.mets('avance', { id: `${el}|${i}`, eleve: el, activite: i, fait: 1, etape: 'q', note: '{"q":1}', debut: c0, vu: t - (faits - j) * JOUR }));
        if (!fin && faits < M2.length) B.mets('avance', { id: `${el}|${cours}`, eleve: el, activite: cours, fait: 0, etape: e || 'a', note: '{}', debut: t, vu: t });
        if (min !== null) B.mets('direct', { id: el, a, e: fin ? 'q' : e, f: fin ? 1 : 0, d: t - min * MIN, v: t });
      });
    };
    CLASSES.forEach(([nom, p, numero, E], i) => classe('c' + (i + 1), 'e1', p, nom, numero, E)); classe('c9', 'e2', '', '7e A', '5183', [['Lina', 3, '', null], ['Hamza', 5, '', null], ['Nour', 1, '', null]]);
    B.mets('journal', { id: 'j1', quand: c0, qui: 'Équipe TunBraille', quoi: 'ecole+', sur: 'École d’essai' }); B.mets('journal', { id: 'j2', quand: c0, qui: 'Équipe TunBraille', quoi: 'ecole+', sur: 'Collège Exemple' });
  });
}
CLASSES.forEach(([, , , E], i) => E.forEach(([nom, , , min]) => { if (min !== null) VIVANTS[`c${i + 1}-${nom.toLowerCase()}`] = min; }));

/* ---------------------------------------------------------------- une demande : lire la base, l'exécuter, la garder */
const lis = () => { try { return JSON.parse(localStorage.getItem(CLE)) || undefined; } catch (e) { return undefined; } };
const jeton = () => { try { return sessionStorage.getItem(JETON) || ''; } catch (e) { return ''; } };
try { localStorage.removeItem('hub-essai'); } catch (e) {}      // l'essai d'avant, avec d'autres numéros
let file = Promise.resolve();
const seul = f => { const l = navigator.locks ? () => navigator.locks.request(CLE, f) : f, p = file.then(l, l); file = p.catch(() => {}); return p; };      // deux onglets, une seule écriture à la fois
/* les noms inventés suivent la langue de la page */
const RETOUR = Object.fromEntries(Object.entries(NOMS).map(([f, a]) => [a, f])), traduis = (v, ar) => typeof v === 'string' ? (ar ? NOMS : RETOUR)[v] || v : Array.isArray(v) ? v.map(q => traduis(q, ar)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, traduis(q, ar)])) : v;
function traite(m, chemin, q, ar) {
  return seul(async () => {
    const B = N.Memoire(lis()); if (!B.nombre('ecole')) await seme(B); const t = Date.now(), pris = new Set(B.tout('session').map(s => s.sujet)), v0 = B.change;
    for (const id in VIVANTS) { const d = !pris.has(id) && B.un('direct', id); if (d) B.mets('direct', { ...d, v: t, d: t - VIVANTS[id] * MIN }); } if (B.change !== v0) B.change = v0;
    try { const r = await N.Noyau(B, O).traite(m, chemin, q || {}, { jeton: jeton(), ip: 'ici' }); try { if (r.jeton) sessionStorage.setItem(JETON, r.jeton); else if (r.sortie) sessionStorage.removeItem(JETON); } catch (e) {} return traduis(r.d, ar); }
    finally { if (B.change) try { localStorage.setItem(CLE, JSON.stringify(B.T)); } catch (e) {} }
  });
}
/* entrer d'un geste, avec les comptes de l'essai */
const entrees = { eleve: ['entrer', { numero: '4821', ident: '204817' }], prof: ['connexion', { mail: 'prof@essai.tn', passe: PASSE }], ecole: ['connexion', { mail: 'ecole@essai.tn', passe: PASSE }], admin: ['connexion', { mail: 'admin@essai.tn', passe: PASSE }] };
const efface = () => seul(async () => { try { localStorage.removeItem(CLE); sessionStorage.removeItem(JETON); } catch (e) {} });
root.HubEssai = { traite, traduis, entrees, efface, PASSE, commence: () => !!lis() };
})(window);

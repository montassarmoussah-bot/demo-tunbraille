/* Hub STEM4ALL · comptes : écoles, profs, classes, élèves et avancement · by TunBraille · Project STEM4ALL
   Toutes les règles sont dans ce fichier. Il sert trois fois : au serveur d'un PC (serveur/serveur.js), au Hub en ligne (serveur/nuage.mjs)
   et à l'essai dans le navigateur (essai.js), quand le Hub est posé sur un simple hébergement de pages.
   Qui voit quoi : l'administration voit des nombres, l'école ses classes, le prof les siennes, l'élève son travail. */
(function (root) {
'use strict';
const MIN = 6e4, HEURE = 36e5, JOUR = 864e5;
const ABSENT = 90e3, BLOQUE = 10 * MIN;          // sans signal : absent · même étape plus longtemps : bloqué
const ESSAIS = 5, PAUSE = 10 * MIN;              // images fausses avant que l'ID se repose
const MAX = { eleves: 60, classes: 40, entrees: 900, poids: 6e6 };

/* tables ; l'identifiant est toujours « id » · index : ! veut dire unique */
const TABLES = {
  ecole: { champs: 'nom ville actif cree', index: '' },
  compte: { champs: 'role ecole nom mail sel cle actif cree vu', index: 'mail! ecole role' },
  invite: { champs: 'compte sorte fin', index: 'compte' },
  classe: { champs: 'ecole prof nom numero regle filles garcons ages cree', index: 'numero! ecole prof' },
  eleve: { champs: 'classe ecole nom ident qr sel images essais bloque faites poids dernier cree vu', index: 'ident! classe ecole' },
  avance: { champs: 'eleve activite fait etape note debut vu', index: 'eleve activite' },
  direct: { champs: 'a e f d v', index: '' },
  travail: { champs: 'eleve k i v m', index: 'eleve' },
  session: { champs: 'sorte sujet fin', index: 'sujet' },
  activite: { champs: 'cachee tf ta df da', index: '' },
  journal: { champs: 'quand qui quoi sur', index: '' }
};

/* ---------------------------------------------------------------- les deux numéros de l'élève
   4 chiffres pour la classe, écrits au tableau ; 6 chiffres pour son ID, donné par le prof, qui ne change pas.
   On accepte les chiffres arabes, et les touches é " ' ( - è _ ç à quand on oublie la majuscule sur un clavier français. */
const CLASSE = 4, IDENT = 6, ARABES = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', RANGEE = { '&': '1', 'é': '2', '"': '3', "'": '4', '’': '4', '(': '5', '-': '6', 'è': '7', '_': '8', 'ç': '9', 'à': '0' };
function lis(s) {
  const t = String(s == null ? '' : s).slice(0, 40).toLowerCase().replace(/[٠-٩۰-۹]/g, c => ARABES.indexOf(c) % 10), d = /\d/.test(t);
  return [...t].map(c => /\d/.test(c) ? c : c === '-' && d ? '' : RANGEE[c] || '').join('');      // dans « 204-817 », le tiret n'est pas un 6
}
const joli = n => String(n).replace(/^(\d{3})(\d{3})$/, '$1 $2');

/* ---------------------------------------------------------------- vérifier ce qui arrive */
class Refus extends Error { constructor(statut, quoi, plus) { super(quoi); this.statut = statut; this.quoi = quoi; this.plus = plus || {}; } }
const non = (statut, quoi, plus) => { throw new Refus(statut, quoi, plus); };
const texte = (v, champ, max, min = 1) => {
  const s = String(v == null ? '' : v).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (s.length < min || s.length > max) non(400, 'saisie', { champ }); return s;
};
const adresse = v => { const s = String(v == null ? '' : v).trim().toLowerCase(); if (s.length > 120 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(s)) non(400, 'saisie', { champ: 'mail' }); return s; };
const FACILES = ['12345678', '123456789', '1234567890', '11111111', '00000000', 'password', 'motdepasse', 'azertyui', 'qwertyui', 'azerty123', 'tunisie1', 'stem4all'];
const secret = (v, mail) => { const s = String(v == null ? '' : v).normalize('NFKC'), b = s.toLowerCase(); if (s.length < 8 || s.length > 200) non(400, 'saisie', { champ: 'passe' }); if (FACILES.includes(b) || b === mail || /^(.)\1+$/.test(b)) non(400, 'facile', { champ: 'passe' }); return s; };
/* pour les rapports : des nombres donnés par le prof pour toute la classe, jamais élève par élève */
const AGES = ['8-10', '11-12', '13-15', '16-18', '19+'], effectif = (v, champ) => { const n = v === '' || v == null ? 0 : Number(v); if (!Number.isInteger(n) || n < 0 || n > 99) non(400, 'saisie', { champ }); return n; };
const ACT = /^(M\d{1,2}-A\d{2}|SB-\d{2})$/, MODULE = /^(M\d{1,2}|SB)$/;
/* trois images sur neuf ; l'ordre ne compte pas */
const troisImages = v => { const a = Array.isArray(v) ? [...new Set(v.map(Number))].sort() : []; if (a.length !== 3 || a.some(n => !Number.isInteger(n) || n < 0 || n > 8)) non(400, 'saisie', { champ: 'images' }); return a.join(','); };
const egal = (a, b) => { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };

/* réglages d'une classe · d départ · c correction · v vues · i 3 images secrètes en plus de l'ID · a correction par activité · f fermé (1) ou ouvert (0), par module ou par activité */
function reglage(r, k) {
  const o = r && typeof r === 'object' ? r : {}, trie = (s, ok) => Object.fromEntries(Object.entries(s && typeof s === 'object' ? s : {}).filter(([i, v]) => ok(i, v)).slice(0, 400));
  return { k, d: ['v', 's', 'p'].includes(o.d) ? o.d : 'v', c: ['o', 't', 'l'].includes(o.c) ? o.c : 'o', v: ['bc', 'b', 'c'].includes(o.v) ? o.v : 'bc', i: o.i === 1 ? 1 : 0, a: trie(o.a, (i, v) => ACT.test(i) && ['o', 't', 'l'].includes(v)), f: trie(o.f, (i, v) => (ACT.test(i) || MODULE.test(i)) && (v === 0 || v === 1)) };
}
const ferme = (r, id) => { const f = r && r.f || {}; return !!(f[id] !== undefined ? f[id] : f[id.split('-')[0]]); };

/* affichage gardé avec l'ID : des réglages, jamais le nom d'un profil, qui dirait quelque chose de la santé de l'élève */
const AFF = { fs: v => [16, 18, 20, 23, 26].includes(v), color: v => ['auto', 'light', 'dark', 'contrast', 'gray', 'soft'].includes(v), rate: v => [0.75, 1, 1.25].includes(v) };
['tts', 'spacing', 'dys', 'links', 'tap', 'cursor', 'guide', 'mask', 'focus', 'calm'].forEach(k => { AFF[k] = v => v === 0 || v === 1; });
const affichage = v => Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).filter(([k, x]) => AFF[k] && AFF[k](x)));

/* où en est l'élève, d'après son dernier signal : a activité, e étape, f finie, d début de l'étape, v dernier signal */
const etat = (s, t) => !s || t - s.v > ABSENT ? 'absent' : s.f ? 'fini' : s.a && t - s.d >= BLOQUE ? 'bloque' : 'avance';

/* ---------------------------------------------------------------- base en mémoire (essai et tests)
   La base du serveur a les mêmes fonctions : serveur/base-commune.js */
function Memoire(T = {}) {
  for (const t in TABLES) T[t] = T[t] || {};
  const unique = Object.fromEntries(Object.entries(TABLES).map(([t, q]) => [t, q.index.split(' ').filter(i => i.endsWith('!')).map(i => i.slice(0, -1))]));
  let defaire = null; const lignes = t => Object.values(T[t]), garde = (t, id) => { if (defaire) defaire.push([t, id, T[t][id]]); B.change++; };
  const B = {
    T, change: 0,
    un: (t, id) => T[t][id] ? { ...T[t][id] } : null,
    par: (t, c, v) => lignes(t).filter(l => l[c] === v).map(l => ({ ...l })),
    tout: t => lignes(t).map(l => ({ ...l })),
    nombre: (t, c, v) => c ? lignes(t).reduce((n, l) => n + (l[c] === v ? 1 : 0), 0) : lignes(t).length,
    groupe: (t, c, f, v) => { const g = {}; lignes(t).forEach(l => { if (l[f] === v) g[l[c]] = (g[l[c]] || 0) + 1; }); return g; },
    mets: (t, l) => { unique[t].forEach(c => { if (lignes(t).some(x => x[c] === l[c] && x.id !== l.id)) throw new Error(`unique : ${t}.${c}`); }); garde(t, l.id); T[t][l.id] = { ...l }; },
    ote: (t, c, v) => lignes(t).forEach(l => { if (l[c] === v) { garde(t, l.id); delete T[t][l.id]; } }),
    perime: (t, c, v) => lignes(t).forEach(l => { if (l[c] < v) { garde(t, l.id); delete T[t][l.id]; } }),
    tx: f => { if (defaire) return f(); defaire = []; try { const r = f(); defaire = null; return r; } catch (e) { defaire.reverse().forEach(([t, id, l]) => { if (l) T[t][id] = l; else delete T[t][id]; }); defaire = null; throw e; } }
  };
  return B;
}

/* ================================================================ les règles
   O : { hache(texte), derive(secret, sel), hasard(n), maintenant(), installer }. Les trois premières changent entre serveur et navigateur.
   En ligne, la mémoire du serveur peut s'effacer entre deux demandes : O.freins rend les freins gardés, O.garde(cle, frein) en garde un.
   Une fonction prépare d'abord ce qui est lent (hacher), puis change la base d'un seul coup dans base.tx(). */
function Noyau(base, O) {
  const now = () => O.maintenant ? O.maintenant() : Date.now();
  const tire = s => { const max = 256 - 256 % s.length; for (;;) { const b = O.hasard(1)[0]; if (b < max) return s[b % s.length]; } }, mot = (n, s) => Array.from({ length: n }, () => tire(s)).join('');
  const nid = (n = 12) => mot(n, 'abcdefghijkmnpqrstuvwxyz23456789'), jeton = () => mot(40, 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789');
  /* un numéro libre, sans 1111 ni 1234 ; un chiffre de plus si la place manque */
  function numero(n, t, champ) { for (let e = 0; ; e++) { let c = tire('123456789'); while (c.length < n + (e > 300 ? 1 : 0)) c += tire('0123456789'); if (!/^(\d)\1+$/.test(c) && !'0123456789876543210'.includes(c) && !base.par(t, champ, c).length) return c; } }

  /* --- freins : trop d'erreurs de suite, on fait attendre */
  const freins = new Map(O.freins || []);
  function frein(cle, max, quoi) { const f = freins.get(cle), t = now(); if (f && f.fin > t && f.n >= max) non(429, quoi || 'trop', quoi ? {} : { attente: Math.ceil((f.fin - t) / 1000) }); }
  function rate(cle, duree = PAUSE) { const t = now(); let f = freins.get(cle); if (!f || f.fin <= t) freins.set(cle, f = { n: 1, fin: t + duree }); else f.n++; if (O.garde && (cle.startsWith('classe:') || f.n % 8 === 0)) O.garde(cle, f); if (freins.size > 5000) for (const [k, v] of freins) if (v.fin <= t) freins.delete(k); }

  /* --- qui demande ? */
  async function qui(j) {
    if (!j) return null; const id = await O.hache(j), s = base.un('session', id), t = now(); if (!s) return null;
    if (s.fin <= t) { base.ote('session', 'id', id); return null; }
    if (s.fin - t < 2 * HEURE) base.mets('session', { ...s, fin: t + 4 * HEURE });
    if (s.sorte === 'eleve') { const e = base.un('eleve', s.sujet), c = e && base.un('classe', e.classe), k = c && base.un('ecole', c.ecole); return k && k.actif ? { role: 'eleve', id: e.id, e, c, k, session: id } : null; }
    const a = base.un('compte', s.sujet), k = a && a.ecole ? base.un('ecole', a.ecole) : null; return a && a.actif && (a.role === 'admin' || k && k.actif) ? { role: a.role, id: a.id, a, k, session: id } : null;
  }
  function identite(q) {
    if (q.role !== 'eleve') return { role: q.role, id: q.id, nom: q.a.nom, mail: q.a.mail, ecole: q.k ? { id: q.k.id, nom: q.k.nom } : null };
    const p = q.c.prof && base.un('compte', q.c.prof); return { role: 'eleve', id: q.id, nom: q.e.nom, classe: { nom: q.c.nom, numero: q.c.numero }, ecole: { nom: q.k.nom }, prof: p ? p.nom : '', regle: JSON.parse(q.c.regle), faites: q.e.faites };
  }
  let menage = 0;
  async function ouvre(c, sorte, sujet) {
    const j = jeton(), id = await O.hache(j), t = now();
    base.tx(() => {
      if (t - menage > HEURE) { menage = t; base.perime('session', 'fin', t); base.perime('invite', 'fin', t); base.perime('journal', 'quand', t - 365 * JOUR); }
      if (c.qui) base.ote('session', 'id', c.qui.session);           // une seule personne à la fois dans un navigateur
      base.mets('session', { id, sorte, sujet, fin: t + (sorte === 'eleve' ? 4 : 10) * HEURE }); if (sorte === 'compte') base.mets('compte', { ...base.un('compte', sujet), vu: t });
    });
    c.jeton = j; const q = await qui(j); return { moi: identite(q), ...(sorte === 'eleve' ? { travail: travail(q.e) } : {}) };
  }
  const ecris = (c, quoi, sur) => base.mets('journal', { id: nid(), quand: now(), qui: c.qui.a.nom, quoi, sur: sur || '' });

  /* --- droits : l'école voit ses classes, le prof seulement les siennes ; le reste « n'existe pas » */
  const maClasse = (c, id) => { const l = base.un('classe', id); if (!l || l.ecole !== c.qui.a.ecole || c.qui.role === 'prof' && l.prof !== c.qui.id) non(404, 'introuvable'); return l; };
  const monEleve = (c, id) => { const e = base.un('eleve', id); if (!e) non(404, 'introuvable'); maClasse(c, e.classe); return e; };
  const monProf = (c, id) => { const p = base.un('compte', id); if (!p || p.role !== 'prof' || p.ecole !== c.qui.a.ecole) non(404, 'introuvable'); return p; };
  const effaceEleve = id => { ['avance', 'travail'].forEach(t => base.ote(t, 'eleve', id)); base.ote('direct', 'id', id); base.ote('session', 'sujet', id); base.ote('eleve', 'id', id); };
  const effaceCompte = id => { base.ote('session', 'sujet', id); base.ote('invite', 'compte', id); base.ote('compte', 'id', id); };

  /* --- invitations : un lien à donner, valable 14 jours ; la personne choisit elle-même son mot de passe */
  async function lien(compte, change) { const j = jeton(), id = await O.hache(j); base.tx(() => { if (change) change(); const a = base.un('compte', compte); if (!a) non(404, 'introuvable'); base.ote('invite', 'compte', compte); base.mets('invite', { id, compte, sorte: a.cle ? 'passe' : 'invite', fin: now() + (a.cle ? 3 : 14) * JOUR }); }); return j; }
  async function inviter(role, ecole, nom, mail, plus) {
    const id = nid(), j = await lien(id, () => { if (base.par('compte', 'mail', mail).length) non(409, 'deja', { champ: 'mail' }); if (plus) plus(); base.mets('compte', { id, role, ecole, nom, mail, sel: '', cle: '', actif: 0, cree: now(), vu: 0 }); });
    return { id, jeton: j };
  }

  /* --- l'élève : son avancement et ses programmes */
  const CLES = { code: 8e4, projets: 4e4, pieces: 6e3, vue: 200, ouvert: 6e3, affichage: 600 };
  function travail(e) {
    const fond = {}, o = { fond }; base.par('avance', 'eleve', e.id).forEach(a => { const n = JSON.parse(a.note); if (Object.keys(n).length) fond[a.activite] = n; }); if (e.dernier) fond.last = e.dernier;
    base.par('travail', 'eleve', e.id).forEach(l => { (o[l.k] = o[l.k] || {})[l.i] = l.v === null ? null : JSON.parse(l.v); }); return o;
  }
  function note(e, i, v, t) {
    const id = `${e.id}|${i}`, o = base.un('avance', id) || { id, eleve: e.id, activite: i, fait: 0, etape: '', note: '{}', debut: t, vu: t }, a = JSON.parse(o.note), n = {}; v = v && typeof v === 'object' ? v : {};
    if (v.q || a.q) n.q = 1; if (v.w || a.w) n.w = 1; if (Array.isArray(v.t)) n.t = v.t.slice(0, 40).map(b => b ? 1 : 0); else if (a.t) n.t = a.t;      // ce qui est réussi reste réussi
    if (n.q && !o.fait) { e.faites = (e.faites || 0) + 1; const d = base.un('direct', e.id); if (d && d.a === i) base.mets('direct', { ...d, f: 1 }); }
    base.mets('avance', { ...o, note: JSON.stringify(n), fait: n.q ? 1 : 0, vu: t });
  }

  /* --- la classe vue par le prof et par l'école */
  const nomProf = id => { const p = id && base.un('compte', id); return p ? { id: p.id, nom: p.nom } : null; };
  function resume(l, t) { const E = base.par('eleve', 'classe', l.id), S = E.map(e => etat(base.un('direct', e.id), t)); return { id: l.id, nom: l.nom, numero: l.numero, prof: nomProf(l.prof), eleves: E.length, faites: E.reduce((n, e) => n + (e.faites || 0), 0), presents: S.filter(s => s !== 'absent').length, bloques: S.filter(s => s === 'bloque').length }; }
  const parNom = (a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true });
  function classe(l) {
    const t = now(), E = base.par('eleve', 'classe', l.id).sort(parNom).map(e => { const d = base.un('direct', e.id), av = {}; base.par('avance', 'eleve', e.id).forEach(a => { av[a.activite] = a.fait ? 2 : 1; }); return { id: e.id, nom: e.nom, ident: e.ident, qr: e.qr, images: !!e.images, repos: e.bloque > t, faites: e.faites || 0, dernier: e.dernier || '', vu: e.vu || 0, etat: etat(d, t), a: d ? d.a : '', e: d ? d.e : '', d: d ? d.d : 0, av }; });
    return { id: l.id, nom: l.nom, numero: l.numero, prof: nomProf(l.prof), regle: JSON.parse(l.regle), filles: l.filles || 0, garcons: l.garcons || 0, ages: l.ages || '', eleves: E, t };
  }
  const ajoute = (l, noms) => {
    const L = (Array.isArray(noms) ? noms : []).map(n => String(n == null ? '' : n).trim()).filter(Boolean).map(n => texte(n, 'noms', 40)), t = now(); if (base.nombre('eleve', 'classe', l.id) + L.length > MAX.eleves) non(400, 'complet', { max: MAX.eleves });
    L.forEach(nom => base.mets('eleve', { id: nid(), classe: l.id, ecole: l.ecole, nom, ident: numero(IDENT, 'eleve', 'ident'), qr: nid(10), sel: '', images: '', essais: 0, bloque: 0, faites: 0, dernier: '', cree: t, vu: 0 }));
  };

  /* ------------------------------------------------ les demandes : méthode, adresse, qui a le droit, réponse */
  const R = [], route = (m, motif, roles, f) => R.push({ m, p: motif.split('/'), roles: roles && roles.split(' '), f });

  route('GET', 'etat', '', () => ({ installe: base.nombre('compte', 'role', 'admin') > 0, activites: base.tout('activite') }));
  /* première ouverture : le serveur affiche un code, pour que personne d'autre ne prenne l'administration */
  route('POST', 'installer', '', async c => {
    frein('installer', 20); if (!O.installer || !egal(String(c.q.code || '').trim(), O.installer)) { rate('installer'); non(403, 'code'); }
    const nom = texte(c.q.nom, 'nom', 60), mail = adresse(c.q.mail), passe = secret(c.q.passe, mail), sel = nid() + nid(), cle = await O.derive(passe, sel), id = nid();
    base.tx(() => { if (base.nombre('compte', 'role', 'admin')) non(409, 'deja', { champ: 'admin' }); base.mets('compte', { id, role: 'admin', ecole: '', nom, mail, sel, cle, actif: 1, cree: now(), vu: 0 }); }); return ouvre(c, 'compte', id);
  });
  route('POST', 'connexion', '', async c => {
    const mail = adresse(c.q.mail), passe = String(c.q.passe || '').slice(0, 200).normalize('NFKC'), K = [[`ici:${mail}|${c.ip}`, 8], ['mail:' + mail, 60], ['ip:' + c.ip, 60]]; K.forEach(([k, n]) => frein(k, n));
    const a = base.par('compte', 'mail', mail)[0], cle = await O.derive(passe, a && a.sel || 'personne');            // même durée si l'adresse n'existe pas
    if (!a || !a.actif || !a.cle || !egal(cle, a.cle)) { K.forEach(([k]) => rate(k)); non(401, 'mauvais'); }
    const k = a.ecole && base.un('ecole', a.ecole); if (a.role !== 'admin' && !(k && k.actif)) non(403, 'arret'); freins.delete(K[0][0]); return ouvre(c, 'compte', a.id);
  });
  route('POST', 'sortir', '', c => { if (c.qui) { if (c.qui.role === 'eleve') base.ote('direct', 'id', c.qui.id); base.ote('session', 'id', c.qui.session); } c.sortie = true; return {}; });
  const invite = async c => { frein('ip:' + c.ip, 60); const i = base.un('invite', await O.hache(String(c.id))), a = i && i.fin > now() && base.un('compte', i.compte); if (!a) { rate('ip:' + c.ip); non(404, 'lien'); } return { i, a }; };
  route('GET', 'invitations/:id', '', async c => { const { i, a } = await invite(c), k = a.ecole && base.un('ecole', a.ecole); return { sorte: i.sorte, role: a.role, nom: a.nom, mail: a.mail, ecole: k ? k.nom : '' }; });
  route('POST', 'invitations/:id', '', async c => {
    const { i, a } = await invite(c), nom = texte(c.q.nom === undefined ? a.nom : c.q.nom, 'nom', 60), passe = secret(c.q.passe, a.mail), sel = nid() + nid(), cle = await O.derive(passe, sel);
    base.tx(() => { if (!base.un('invite', i.id)) non(404, 'lien'); base.ote('invite', 'compte', a.id); base.ote('session', 'sujet', a.id); base.mets('compte', { ...a, nom, sel, cle, actif: 1 }); }); return ouvre(c, 'compte', a.id);
  });

  /* --- l'élève entre : le numéro de sa classe et son ID. Avec le QR de sa carte : son ID et une clé plus longue ; il marche encore s'il change de classe.
     Freins : 200 erreurs en 10 minutes pour un même réseau (toute une école) ; 300 en 6 heures pour un numéro de classe, d'où qu'elles viennent.
     Un ID a 900 000 valeurs possibles : en deviner un prendrait des semaines. Un nouveau numéro de classe lève le frein tout de suite. */
  function reconnais(c) {
    const ici = 'eleve:' + c.ip, par = c.q.qr !== undefined; frein(ici, 200); let l = null, k = '';
    if (!par) { l = base.par('classe', 'numero', lis(c.q.numero))[0]; if (!l || !(base.un('ecole', l.ecole) || {}).actif) { rate(ici); non(404, 'numero'); } k = 'classe:' + l.numero; frein(k, 300, 'classe'); }
    const e = base.par('eleve', 'ident', lis(c.q.ident))[0], bon = e && (par ? egal(c.q.qr, e.qr) && (base.un('ecole', e.ecole) || {}).actif : e.classe === l.id);
    if (!bon) { rate(ici); if (k) rate(k, 6 * HEURE); non(404, 'ident'); } return e;
  }
  /* si le prof l'a demandé pour sa classe, l'élève touche aussi ses 3 images secrètes : sans elles, la réponse les demande et n'ouvre rien */
  route('POST', 'entrer', '', async c => {
    const e = reconnais(c), l = base.un('classe', e.classe); if (!JSON.parse(l.regle).i) return ouvre(c, 'eleve', e.id); if (e.bloque > now()) non(429, 'repos', { attente: Math.ceil((e.bloque - now()) / 1000) });
    if (c.q.images === undefined) { const a = base.un('travail', `${e.id}|affichage|`); return { images: 1, nom: e.nom, premiere: !e.images, affichage: a && a.v ? JSON.parse(a.v) : null }; }
    const im = troisImages(c.q.images), sel = e.images ? e.sel : nid() + nid(), h = await O.hache(sel + ':' + im);
    const ok = base.tx(() => {
      const x = base.un('eleve', e.id); if (!x) non(404, 'ident');
      if (!x.images) { base.mets('eleve', { ...x, sel, images: h, essais: 0, bloque: 0 }); return true; }           // première fois : le choix est gardé
      if (x.sel === sel && egal(h, x.images)) { if (x.essais) base.mets('eleve', { ...x, essais: 0, bloque: 0 }); return true; }
      const n = (x.essais || 0) + 1; base.mets('eleve', { ...x, essais: n >= ESSAIS ? 0 : n, bloque: n >= ESSAIS ? now() + PAUSE : 0 }); c.reste = ESSAIS - n; return false;
    });
    if (!ok) non(c.reste > 0 ? 401 : 429, c.reste > 0 ? 'images' : 'repos', c.reste > 0 ? { reste: c.reste } : { attente: PAUSE / 1000 }); return ouvre(c, 'eleve', e.id);
  });

  /* --- chacun pour soi */
  route('GET', 'moi', 'admin ecole prof eleve', c => ({ moi: identite(c.qui), ...(c.qui.role === 'eleve' ? { travail: travail(c.qui.e) } : {}) }));
  route('POST', 'moi/passe', 'admin ecole prof', async c => {
    const a = c.qui.a, k = 'passe:' + a.id; frein(k, 8); if (!egal(await O.derive(String(c.q.ancien || '').slice(0, 200).normalize('NFKC'), a.sel), a.cle)) { rate(k); non(401, 'ancien'); }
    const sel = nid() + nid(), cle = await O.derive(secret(c.q.passe, a.mail), sel); base.tx(() => { base.mets('compte', { ...base.un('compte', a.id), sel, cle }); base.par('session', 'sujet', a.id).forEach(s => { if (s.id !== c.qui.session) base.ote('session', 'id', s.id); }); }); return {};
  });
  route('POST', 'moi/images', 'eleve', async c => { const e = c.qui.e, k = 'img:' + e.id; frein(k, 5); if (!egal(await O.hache(e.sel + ':' + troisImages(c.q.anciennes)), e.images)) { rate(k); non(401, 'images', {}); } const sel = nid() + nid(), h = await O.hache(sel + ':' + troisImages(c.q.images)); base.mets('eleve', { ...base.un('eleve', e.id), sel, images: h }); return {}; });
  const consignes = c => ({ regle: JSON.parse(c.qui.c.regle), classe: c.qui.c.nom, numero: c.qui.c.numero });
  route('PUT', 'moi/travail', 'eleve', c => base.tx(() => {
    const e = base.un('eleve', c.qui.id), t = now(); let n = base.nombre('travail', 'eleve', e.id), pris = 0;
    for (const x of (Array.isArray(c.q.e) ? c.q.e : []).slice(0, 600)) {
      if (!x || typeof x !== 'object') continue; const k = String(x.k), i = String(x.i == null ? '' : x.i), m = Math.min(t, +x.m || t);
      if (k === 'fond') { if (i === 'last') { if (ACT.test(x.v)) e.dernier = x.v; } else if (ACT.test(i)) note(e, i, x.v, t); pris++; continue; }
      if (!Object.prototype.hasOwnProperty.call(CLES, k) || !/^[\w/-]{0,40}$/.test(i)) continue; const v = x.v == null ? null : JSON.stringify(k === 'affichage' ? affichage(x.v) : x.v); if (v && v.length > CLES[k]) { c.gros = true; continue; }
      const id = `${e.id}|${k}|${i}`, o = base.un('travail', id); if (o && o.m > m) continue; if (!o && ++n > MAX.entrees) non(413, 'plein'); e.poids = Math.max(0, (e.poids || 0) + (v ? v.length : 0) - (o && o.v ? o.v.length : 0)); if (e.poids > MAX.poids) non(413, 'plein'); base.mets('travail', { id, eleve: e.id, k, i, v, m }); pris++;      // la version la plus récente gagne
    }
    /* un envoi de travail vaut un « je suis là » : même présence, même réponse */
    const d = base.un('direct', e.id); if (d) base.mets('direct', { ...d, v: t });
    base.mets('eleve', { ...e, vu: t }); return { pris, gros: !!c.gros, faites: e.faites || 0, ...consignes(c) };
  }));
  /* « je suis là, sur telle activité, à telle étape » : c'est ce que le prof voit en direct ; la réponse rapporte ses réglages */
  route('POST', 'moi/signal', 'eleve', c => base.tx(() => {
    const e = c.qui.e, t = now(), a = ACT.test(c.q.a) ? c.q.a : '', p = /^[a-z]$/.test(c.q.e) ? c.q.e : '', d = base.un('direct', e.id), id = `${e.id}|${a}`, av = a && base.un('avance', id), suite = d && d.a === a && d.e === p && t - d.v < 2 * ABSENT;
    base.mets('direct', { id: e.id, a, e: p, f: av && av.fait ? 1 : 0, d: suite ? d.d : t, v: t });
    if (a && !av) base.mets('avance', { id, eleve: e.id, activite: a, fait: 0, etape: p, note: '{}', debut: t, vu: t }); else if (a && av.etape !== p) base.mets('avance', { ...av, etape: p, vu: t });
    if (t - (e.vu || 0) > 5 * MIN || a && e.dernier !== a) base.mets('eleve', { ...base.un('eleve', e.id), vu: t, dernier: a || e.dernier }); return consignes(c);
  }));

  /* --- le prof et l'école : classes et élèves */
  const mesClasses = c => c.qui.role === 'prof' ? base.par('classe', 'prof', c.qui.id) : base.par('classe', 'ecole', c.qui.a.ecole);
  route('GET', 'classes', 'prof ecole', c => { const t = now(); return { classes: mesClasses(c).map(l => resume(l, t)).sort(parNom) }; });
  route('POST', 'classes', 'prof ecole', c => base.tx(() => {
    if (mesClasses(c).length >= (c.qui.role === 'prof' ? MAX.classes : 400)) non(400, 'complet', { max: MAX.classes }); const prof = c.qui.role === 'prof' ? c.qui.id : c.q.prof ? monProf(c, c.q.prof).id : '';
    const l = { id: nid(), ecole: c.qui.a.ecole, prof, nom: texte(c.q.nom, 'nom', 40), numero: numero(CLASSE, 'classe', 'numero'), regle: JSON.stringify(reglage(c.q.regle, nid().slice(0, 8))), filles: 0, garcons: 0, ages: '', cree: now() }; base.mets('classe', l); ajoute(l, c.q.eleves); return classe(l);
  }));
  route('GET', 'classes/:id', 'prof ecole', c => classe(maClasse(c, c.id)));
  route('PATCH', 'classes/:id', 'prof ecole', c => base.tx(() => {
    const l = maClasse(c, c.id); if (c.q.nom !== undefined) l.nom = texte(c.q.nom, 'nom', 40); if (c.q.regle !== undefined) l.regle = JSON.stringify(reglage(c.q.regle, JSON.parse(l.regle).k));
    if (c.q.filles !== undefined) l.filles = effectif(c.q.filles, 'filles'); if (c.q.garcons !== undefined) l.garcons = effectif(c.q.garcons, 'garcons'); if (c.q.ages !== undefined) l.ages = AGES.includes(c.q.ages) ? c.q.ages : '';
    if (c.q.prof !== undefined) { if (c.qui.role !== 'ecole') non(403, 'interdit'); l.prof = c.q.prof ? monProf(c, c.q.prof).id : ''; } base.mets('classe', l); return classe(l);
  }));
  route('POST', 'classes/:id/numero', 'prof ecole', c => base.tx(() => { const l = maClasse(c, c.id); l.numero = numero(CLASSE, 'classe', 'numero'); base.mets('classe', l); return classe(l); }));
  route('POST', 'classes/:id/eleves', 'prof ecole', c => base.tx(() => { const l = maClasse(c, c.id); ajoute(l, c.q.noms); return classe(l); }));
  /* une classe avec des élèves appartient à l'école : seul son responsable peut l'effacer */
  route('DELETE', 'classes/:id', 'prof ecole', c => base.tx(() => { const l = maClasse(c, c.id), E = base.par('eleve', 'classe', l.id); if (E.length && c.qui.role !== 'ecole') non(403, 'pleine'); E.forEach(e => effaceEleve(e.id)); base.ote('classe', 'id', l.id); return {}; }));
  route('GET', 'eleves/:id', 'prof ecole', c => { const e = monEleve(c, c.id), d = base.un('direct', e.id), a = d && d.a || e.dernier, p = a && base.un('travail', `${e.id}|code|${a}/0`); return { id: e.id, nom: e.nom, faites: e.faites || 0, vu: e.vu || 0, avance: base.par('avance', 'eleve', e.id).map(x => ({ a: x.activite, f: x.fait, e: x.etape, vu: x.vu })).sort((x, y) => y.vu - x.vu), programme: p && p.v ? { a, c: String(JSON.parse(p.v).c || '') } : null }; });
  route('PATCH', 'eleves/:id', 'prof ecole', c => base.tx(() => {
    const e = monEleve(c, c.id); if (c.q.nom !== undefined) e.nom = texte(c.q.nom, 'nom', 40);
    if (c.q.classe !== undefined) { if (c.qui.role !== 'ecole') non(403, 'interdit'); const l = maClasse(c, c.q.classe); if (l.id !== e.classe && base.nombre('eleve', 'classe', l.id) >= MAX.eleves) non(400, 'complet', { max: MAX.eleves }); e.classe = l.id; } base.mets('eleve', e); return {};
  }));
  route('POST', 'eleves/:id/ident', 'prof ecole', c => base.tx(() => { const e = monEleve(c, c.id); e.ident = numero(IDENT, 'eleve', 'ident'); e.qr = nid(10); base.ote('session', 'sujet', e.id); base.mets('eleve', e); return { ident: e.ident }; }));
  route('POST', 'eleves/:id/images', 'prof ecole', c => base.tx(() => { const e = monEleve(c, c.id); base.mets('eleve', { ...e, images: '', sel: '', essais: 0, bloque: 0 }); return {}; }));
  route('DELETE', 'eleves/:id', 'prof ecole', c => base.tx(() => { effaceEleve(monEleve(c, c.id).id); return {}; }));

  /* --- le responsable d'école : ses profs */
  route('GET', 'ecole', 'ecole', c => { const t = now(), k = c.qui.a.ecole, L = base.par('classe', 'ecole', k); return { ecole: { id: k, nom: c.qui.k.nom, ville: c.qui.k.ville }, classes: L.map(l => resume(l, t)).sort(parNom), profs: base.par('compte', 'ecole', k).filter(p => p.role === 'prof').map(p => ({ id: p.id, nom: p.nom, mail: p.mail, actif: p.actif, vu: p.vu || 0, classes: L.filter(l => l.prof === p.id).length })).sort(parNom) }; });
  route('POST', 'profs', 'ecole', c => inviter('prof', c.qui.a.ecole, texte(c.q.nom, 'nom', 60), adresse(c.q.mail)));
  route('POST', 'profs/:id/lien', 'ecole', async c => ({ jeton: await lien(monProf(c, c.id).id) }));
  route('POST', 'profs/:id/retirer', 'ecole', c => base.tx(() => { const p = monProf(c, c.id), r = c.q.par ? monProf(c, c.q.par) : null; if (r && r.id === p.id) non(400, 'saisie', { champ: 'par' }); base.par('classe', 'prof', p.id).forEach(l => base.mets('classe', { ...l, prof: r ? r.id : '' })); effaceCompte(p.id); return {}; }));      // la classe reste à l'école

  /* --- l'administration : des nombres, les écoles, les activités */
  const personne = ({ id, nom, mail, actif, vu }) => ({ id, nom, mail, actif, vu: vu || 0 });
  route('GET', 'admin', 'admin', c => {
    const t = now(), K = base.tout('ecole').map(k => { const G = base.par('compte', 'ecole', k.id), E = base.par('eleve', 'ecole', k.id); return { id: k.id, nom: k.nom, ville: k.ville, actif: k.actif, responsables: G.filter(a => a.role === 'ecole').map(personne), profs: G.filter(a => a.role === 'prof').length, classes: base.nombre('classe', 'ecole', k.id), eleves: E.length, mois: E.filter(e => e.vu > t - 30 * JOUR).length, faites: E.reduce((n, e) => n + (e.faites || 0), 0) }; }).sort(parNom);
    /* une ligne par classe, sans son nom : école, tranche d'âge, nombres */
    const lignes = K.flatMap(k => base.par('classe', 'ecole', k.id).map(l => { const E = base.par('eleve', 'classe', l.id); return { ecole: k.id, ages: l.ages || '', filles: l.filles || 0, garcons: l.garcons || 0, eleves: E.length, mois: E.filter(e => e.vu > t - 30 * JOUR).length, faites: E.reduce((n, e) => n + (e.faites || 0), 0) }; }));
    return { ecoles: K, lignes, parActivite: base.groupe('avance', 'activite', 'fait', 1), equipe: base.par('compte', 'role', 'admin').map(personne).sort(parNom), journal: base.tout('journal').sort((a, b) => b.quand - a.quand).slice(0, 60), moi: c.qui.id };
  });
  route('POST', 'ecoles', 'admin', async c => { const nom = texte(c.q.nom, 'nom', 80), ville = texte(c.q.ville, 'ville', 40, 0), id = nid(), r = await inviter('ecole', id, texte(c.q.resp, 'resp', 60), adresse(c.q.mail), () => { base.mets('ecole', { id, nom, ville, actif: 1, cree: now() }); ecris(c, 'ecole+', nom); }); return { id, jeton: r.jeton }; });
  route('PATCH', 'ecoles/:id', 'admin', c => base.tx(() => { const k = base.un('ecole', c.id); if (!k) non(404, 'introuvable'); if (c.q.nom !== undefined) k.nom = texte(c.q.nom, 'nom', 80); if (c.q.ville !== undefined) k.ville = texte(c.q.ville, 'ville', 40, 0); if (c.q.actif !== undefined) { k.actif = c.q.actif ? 1 : 0; ecris(c, k.actif ? 'ecole-ouverte' : 'ecole-arretee', k.nom); } base.mets('ecole', k); return {}; }));
  route('POST', 'ecoles/:id/responsables', 'admin', async c => { const k = base.un('ecole', c.id); if (!k) non(404, 'introuvable'); const r = await inviter('ecole', k.id, texte(c.q.nom, 'nom', 60), adresse(c.q.mail), () => ecris(c, 'responsable+', k.nom)); return { jeton: r.jeton }; });
  const parAdmin = (c, id) => { const a = base.un('compte', id); if (!a || a.role === 'prof') non(404, 'introuvable'); return a; };      // les profs sont l'affaire de l'école
  route('POST', 'comptes/:id/lien', 'admin', async c => ({ jeton: await lien(parAdmin(c, c.id).id) }));
  route('DELETE', 'comptes/:id', 'admin', c => base.tx(() => { const a = parAdmin(c, c.id); if (a.id === c.qui.id) non(400, 'soi'); effaceCompte(a.id); ecris(c, 'compte-', a.nom); return {}; }));
  route('POST', 'equipe', 'admin', async c => { const nom = texte(c.q.nom, 'nom', 60), r = await inviter('admin', '', nom, adresse(c.q.mail), () => ecris(c, 'equipe+', nom)); return { jeton: r.jeton }; });
  /* la base, en clair : combien de lignes, quelle place, où en sont les copies ; jamais un nom d'élève */
  route('GET', 'donnees', 'admin', () => ({ compte: { ecole: base.nombre('ecole'), adulte: base.nombre('compte'), classe: base.nombre('classe'), eleve: base.nombre('eleve'), fait: base.nombre('avance', 'fait', 1), programme: base.nombre('travail', 'k', 'code') }, base: O.etatBase ? O.etatBase() : null }));
  route('POST', 'donnees/copie', 'admin', c => { if (!O.copie) non(404, 'introuvable'); O.copie(); ecris(c, 'copie'); return { base: O.etatBase() }; });
  /* en ligne seulement : toute la base revient à une heure passée */
  route('POST', 'donnees/retour', 'admin', async c => { if (!O.retour) non(404, 'introuvable'); const t = Number(c.q.quand); if (!(t > now() - 30 * JOUR && t < now() - MIN)) non(400, 'saisie', { champ: 'quand' }); await O.retour(t); return {}; });
  /* textes et visibilité d'une activité : l'arabe et le français vont toujours ensemble */
  route('PUT', 'activites/:id', 'admin', c => base.tx(() => {
    if (!ACT.test(c.id)) non(404, 'introuvable'); const v = (k, max) => texte(c.q[k], k, max, 0), a = { id: c.id, cachee: c.q.cachee ? 1 : 0, tf: v('tf', 90), ta: v('ta', 90), df: v('df', 700), da: v('da', 700) }; if (!a.tf !== !a.ta) non(400, 'langue', { champ: a.tf ? 'ta' : 'tf' }); if (!a.df !== !a.da) non(400, 'langue', { champ: a.df ? 'da' : 'df' });
    const o = base.un('activite', c.id) || {}; if (a.cachee || a.tf || a.df) base.mets('activite', a); else base.ote('activite', 'id', a.id); ecris(c, !!o.cachee !== !!a.cachee ? a.cachee ? 'activite-cachee' : 'activite-visible' : 'activite', a.id); return { activites: base.tout('activite') };
  }));

  /* ------------------------------------------------ une demande arrive */
  async function traite(m, chemin, q, plus = {}) {
    const p = String(chemin).split('/').filter(Boolean); let c = null, r = null;
    for (const x of R) { if (x.m !== m || x.p.length !== p.length) continue; if (x.p.every((s, i) => s[0] === ':' || s === p[i])) { r = x; const i = x.p.findIndex(s => s[0] === ':'); c = { q: q && typeof q === 'object' && !Array.isArray(q) ? q : {}, id: i < 0 ? '' : p[i], ip: plus.ip || '', jeton: null, sortie: false }; break; } }
    if (!r) non(404, 'introuvable'); c.qui = await qui(plus.jeton); if (r.roles) { if (!c.qui) non(401, 'connexion'); if (!r.roles.includes(c.qui.role)) non(403, 'interdit'); }
    const d = await r.f(c); return { d, jeton: c.jeton, sortie: c.sortie };
  }
  /* mot de passe perdu par toute l'équipe : la commande du serveur donne un lien */
  async function secours(mail) { const a = base.par('compte', 'mail', adresse(mail))[0]; if (!a) non(404, 'introuvable'); return lien(a.id); }
  /* une base d'une version plus ancienne : un numéro pour chaque classe, un ID pour chaque élève qui n'en a pas */
  const complete = () => base.tx(() => { base.tout('classe').forEach(l => { if (!l.numero) base.mets('classe', { ...l, numero: numero(CLASSE, 'classe', 'numero') }); }); base.tout('eleve').forEach(e => { if (!e.ident) base.mets('eleve', { ...e, ident: numero(IDENT, 'eleve', 'ident') }); }); });
  return { traite, secours, complete, routes: R };
}

const api = { Noyau, Memoire, Refus, TABLES, AGES, CLASSE, IDENT, lis, joli, secret, etat, ferme, reglage, affichage, ACT };
if (typeof module !== 'undefined') module.exports = api; else root.HubNoyau = api;
})(typeof window !== 'undefined' ? window : globalThis);

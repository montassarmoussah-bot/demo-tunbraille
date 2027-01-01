/* Hub STEM4ALL · compte : qui est là, où va son travail, et ce que son prof voit en direct · by TunBraille · Project STEM4ALL
   Trois cas :
   - personne n'est entré : comme toujours, l'appareil garde tout (avec le serveur, c'est une visite : rien n'est gardé après) ;
   - un élève est entré : son travail est gardé avec son ID, sur le serveur, et le suit sur tous les appareils ;
   - un adulte est entré : ses essais restent dans ce navigateur.
   Sans internet, le travail attend ici et part tout seul quand le réseau revient. */
(function (root) {
'use strict';
const N = root.HubNoyau, HUB = root.HUB, F = root.HUB_FICHES, SERVEUR = document.documentElement.dataset.serveur === '1', NUAGE = document.documentElement.dataset.nuage === '1', MIN = 6e4;
/* en ligne, l'offre gratuite compte les demandes : on parle un peu moins souvent au serveur (signal de l'élève, envoi de son travail, suivi du prof) */
const RYTHME = NUAGE ? { signal: 55e3, envoi: 1e4, suivi: 12e3 } : { signal: 25e3, envoi: 2000, suivi: 5000 };
const boite = n => { try { return root[n]; } catch (e) { return null; } }, L = boite('localStorage'), S = boite('sessionStorage'), ICI = SERVEUR ? L : S;      // en essai, chaque onglet peut être une autre personne
const lis = (b, k, d) => { try { const v = b.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, ecris = (b, k, v) => { try { b.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, ote = (b, k) => { try { b.removeItem(k); } catch (e) {} };
const CLES = { 'stem4all-fond': 'fond', 'stem4all-code': 'code', 'stem4all-projets': 'projets', 'stem4all-pieces': 'pieces', 'stem4all-vue': 'vue', 'stem4all-ouvert': 'ouvert', 'stem4all-affichage': 'affichage' }, NOMS = Object.fromEntries(Object.entries(CLES).map(([a, b]) => [b, a]));
let moi = lis(ICI, 'hub-moi', null); const eleve = () => !!moi && moi.role === 'eleve', prive = k => `hub:${moi.id}:${k}`, ecoute = { regle: [], reseau: [], retour: [] }, dis = (q, v) => ecoute[q].forEach(f => f(v));

/* ---------------------------------------------------------------- parler au serveur, ou à l'essai */
class Panne extends Error { constructor(statut, d) { super(d.quoi || 'panne'); Object.assign(this, d, { statut, quoi: d.quoi || 'panne' }); } }
/* en ligne, un mot de passe ne part jamais tel quel : il est d'abord transformé ici, 600 000 fois. Le serveur ne garde que l'empreinte du résultat. */
async function fort(p, mail) { const s = root.crypto.subtle, o = t => new TextEncoder().encode(t), k = await s.importKey('raw', o(String(p || '').normalize('NFKC')), 'PBKDF2', false, ['deriveBits']); return 'h1.' + [...new Uint8Array(await s.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: o('hub-stem4all|' + mail), iterations: 6e5 }, k, 256))].map(b => b.toString(16).padStart(2, '0')).join(''); }
async function masque(chemin, q) {
  const mail = String(q.mail || moi && moi.mail || '').trim().toLowerCase(), r = { ...q }; if (chemin !== 'connexion') try { N.secret(q.passe, mail); } catch (e) { throw new Panne(e.statut, { quoi: e.quoi, ...e.plus }); }
  for (const c of ['passe', 'ancien']) if (q[c] !== undefined) r[c] = await fort(q[c], mail); return r;
}
async function appel(m, chemin, q, plus) { try { return await demande(m, chemin, NUAGE && q && q.passe !== undefined ? await masque(chemin, q) : q, plus); } catch (e) { if (e.statut === 401 && e.quoi === 'connexion') finie(); throw e; } }      // session finie, compte retiré ou école arrêtée : retour à l'entrée
async function demande(m, chemin, q, plus) {
  if (!SERVEUR) { try { return await root.HubEssai.traite(m, chemin, q, document.documentElement.lang === 'ar'); } catch (e) { if (e.statut) throw new Panne(e.statut, { quoi: e.quoi, ...e.plus }); throw e; } }
  let r; try { r = await fetch('api/' + chemin, { method: m, credentials: 'same-origin', cache: 'no-store', headers: q ? { 'Content-Type': 'application/json' } : {}, body: q ? JSON.stringify(q) : undefined, ...plus }); } catch (e) { throw new Panne(0, { quoi: 'reseau' }); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Panne(r.status, NUAGE && r.status === 429 && !d.quoi ? { quoi: 'limite' } : d); return d;      // 429 sans explication : la limite du jour de l'offre gratuite
}

/* ---------------------------------------------------------------- le rangement : une place par personne
   app.js et les autres fichiers lisent et écrivent par ici, sans savoir qui est là */
function place(k) {
  if (moi && CLES[k] && (eleve() || k !== 'stem4all-affichage')) return [ICI, prive(k)];
  if (SERVEUR && !moi && CLES[k] && k !== 'stem4all-affichage') return [S, 'visite:' + k]; return [L, k];
}
const store = {
  get(k, d) { if (k === 'stem4all-classe' && moi) return eleve() ? classe() : d; if (k === 'stem4all-progress' && (moi || SERVEUR)) return d; return lis(...place(k), d); },      // l'ancien avancement de l'appareil n'est à personne en particulier
  set(k, v) { if (k === 'stem4all-classe' && moi) return; ecris(...place(k), v); if (eleve() && CLES[k]) note(CLES[k], v); }
};
const classe = () => ({ n: moi.classe.nom, ...moi.regle });

/* ---------------------------------------------------------------- le travail de l'élève, morceau par morceau
   Un morceau : { k famille, i nom, v valeur, m heure }. On n'envoie que ce qui a changé. */
const su = {}; let attente = {}, minuteur = 0, vol = false, echecs = 0, coupe = false;
const attend = () => `hub-attente:${moi.id}`;
function morceaux(k, v) {
  if (!v || typeof v !== 'object') return {}; if (k === 'fond') return Object.fromEntries(Object.entries(v).map(([i, q]) => [i, q && q.t ? { ...q, t: Array.from(q.t, b => b ? 1 : 0) } : q]));
  if (k === 'code') return Object.fromEntries(Object.entries(v).filter(([, r]) => r && !(r.f && !r.n)).map(([i, r]) => { const o = { c: r.c, s: r.s, n: r.n || 0 }; if (r.b && JSON.stringify(r.b).length < 4e4) o.b = r.b; return [i, o]; }));
  if (k === 'projets') return Object.fromEntries((Array.isArray(v) ? v : []).map(p => [p.i, p])); if (k === 'affichage') { const { profile, ...r } = v; void profile; return { '': r }; }      // le nom du profil ne part jamais
  return { '': v };
}
/* même contenu, même empreinte, quel que soit l'ordre des champs */
const empreinte = v => JSON.stringify(v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().map(c => [c, v[c]]) : v), empreintes = o => Object.fromEntries(Object.entries(o).map(([i, v]) => [i, empreinte(v)]));
function note(k, v) {
  const M = morceaux(k, v), n = empreintes(M), a = su[k] || {}, m = Date.now(); let c = false;
  for (const i in n) if (n[i] !== a[i]) { attente[`${k}|${i}`] = { k, i, v: JSON.parse(JSON.stringify(M[i])), m }; c = true; }
  if (k !== 'fond') for (const i in a) if (!(i in n)) { attente[`${k}|${i}`] = { k, i, v: null, m }; c = true; }
  su[k] = n; if (c) { ecris(ICI, attend(), attente); prevois(RYTHME.envoi); }
}
const prevois = ms => { clearTimeout(minuteur); minuteur = setTimeout(envoie, ms); };
async function envoie(vite) {
  if (!eleve() || vol) return; const lot = []; let n = 0; for (const x of Object.values(attente)) { n += JSON.stringify(x).length; if (lot.length && n > (vite ? 5e4 : 4e5)) break; lot.push(x); } if (!lot.length) return; vol = true;
  try {
    const r = await appel('PUT', 'moi/travail', { e: lot }, vite ? { keepalive: true } : undefined); lot.forEach(x => { const q = attente[`${x.k}|${x.i}`]; if (q && q.m === x.m) delete attente[`${x.k}|${x.i}`]; }); ecris(ICI, attend(), attente); echecs = 0; reseau(true); if (moi) { moi.faites = r.faites; if (r.regle) { prochain(); recu(r); } }
  } catch (e) { echecs++; if (e.statut === 401) return; if (e.quoi === 'reseau') reseau(false); else if (e.statut === 413 || e.statut === 400) lot.forEach(x => delete attente[`${x.k}|${x.i}`]); }
  finally { vol = false; } if (Object.keys(attente).length) prevois(Math.min(MIN, 2000 * 2 ** echecs));
}
const reseau = ok => { if (coupe === !ok) return; coupe = !ok; dis('reseau', ok); };
/* ce que le serveur sait → la place de l'élève sur cet appareil */
function range(t) {
  const o = {}; for (const k in NOMS) o[k] = { ...(t[k] || {}) }; for (const x of Object.values(attente)) if (o[x.k]) o[x.k][x.i] = x.v;      // ce qui attend encore ici passe devant
  for (const k in o) { const v = Object.fromEntries(Object.entries(o[k]).filter(([, q]) => q !== null)); let f = k === 'fond' || k === 'code' ? v : k === 'projets' ? Object.values(v).sort((a, b) => (b.t || 0) - (a.t || 0)) : v[''];
    if (f === undefined && k === 'affichage') { f = { ...lis(L, NOMS[k], {}) }; delete f.profile; if (Object.keys(f).length) attente['affichage|'] = { k, i: '', v: f, m: Date.now() }; }      // première fois : on garde l'affichage de l'appareil
    if (f === undefined) ote(ICI, prive(NOMS[k])); else ecris(ICI, prive(NOMS[k]), f); } ecris(ICI, attend(), attente);
}
const releve = () => { for (const k in NOMS) su[k] = empreintes(morceaux(k, lis(ICI, prive(NOMS[k]), null))); };

/* ---------------------------------------------------------------- entrer, sortir */
const CHEZ = { eleve: '#moi', prof: '#prof', ecole: '#ecole', admin: '#admin' }, recharge = h => { if (h) history.replaceState(null, '', h); location.reload(); };
function vide(id) { for (const b of [L, S]) try { Object.keys(b).filter(k => k.startsWith(`hub:${id}:`) || k.startsWith('visite:')).forEach(k => b.removeItem(k)); } catch (e) {} }
function installe(d) { if (moi && moi.id !== d.moi.id) vide(moi.id); ote(ICI, 'hub-geste'); moi = d.moi; ecris(ICI, 'hub-moi', moi); if (eleve()) { ecris(L, 'hub-classe', moi.classe); attente = lis(ICI, attend(), {}); range(d.travail || {}); } }      // la prochaine fois, le numéro de la classe est déjà écrit
function entre(d) { installe(d); recharge(CHEZ[moi.role]); }
async function sors() { const e = eleve(), id = moi && moi.id; if (e) { clearTimeout(minuteur); await envoie(); } const reste = Object.keys(attente).length; try { await appel('POST', 'sortir', {}); } catch (x) {} if (id) vide(id); if (e && !reste) ote(ICI, attend()); ote(ICI, 'hub-moi'); moi = null; recharge('#connexion'); }
/* essai : l'école inventée revient comme au premier jour */
async function recommence() { if (SERVEUR) return; if (moi) vide(moi.id); await root.HubEssai.efface(); ['hub-moi', 'hub-geste'].forEach(k => ote(ICI, k)); ['hub-infos', 'hub-classe'].forEach(k => ote(L, k)); moi = null; recharge('#connexion'); }
/* la connexion est finie côté serveur : le travail qui attend reste ici, pour la prochaine fois */
function finie() { if (!moi) return; const h = eleve() ? '#connexion' : '#connexion-adulte'; vide(moi.id); ote(ICI, 'hub-moi'); moi = null; ecris(S, 'hub-fin', 1); recharge(h); }
async function verifie() {
  if (!moi) return; if (eleve() && dernier && Date.now() - dernier > LONG) dis('retour'); let d; try { d = await appel('GET', 'moi'); } catch (e) { if (e.quoi === 'reseau') reseau(false); return; } reseau(true);
  if (d.moi.id !== moi.id) return entre(d); const avant = moi; moi = d.moi; ecris(ICI, 'hub-moi', moi); if (!eleve()) return; if (JSON.stringify(avant.regle) !== JSON.stringify(moi.regle)) dis('regle', classe());
  /* l'élève a travaillé sur un autre appareil depuis : on reprend sa dernière version, une seule fois */
  const t = d.travail || {}, neuf = Object.keys(NOMS).some(k => { const n = empreintes(Object.fromEntries(Object.entries(t[k] || {}).filter(([, v]) => v !== null))); return Object.keys(n).some(i => !attente[`${k}|${i}`] && n[i] !== su[k][i]); });
  if (neuf && Date.now() - lis(S, 'hub-relu', 0) > MIN) { ecris(S, 'hub-relu', Date.now()); range(t); recharge(); }
}

/* ---------------------------------------------------------------- en direct : « je suis là, à cette étape » */
let ou = { a: '', e: '' }, geste = Date.now(), bientot = 0; const LONG = 20 * MIN, dernier = lis(ICI, 'hub-geste', 0);      // après une longue pause sur un PC partagé, on demande si c'est toujours le même élève
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(n => addEventListener(n, () => { const t = Date.now(), g = geste; geste = t; if (eleve() && t - g > LONG) dis('retour'); }, { passive: true, capture: true }));
function etape(a, e) { if (!eleve()) return; a = N.ACT.test(a || '') ? a : ''; if (ou.a === a && ou.e === (e || '')) return; ou = { a, e: a ? e || '' : '' }; clearTimeout(bientot); bientot = setTimeout(signale, 600); }
/* le prochain signal part une fois le délai passé depuis la dernière réponse du serveur, signal ou envoi de travail */
let tic = 0; const prochain = () => { clearTimeout(tic); tic = setTimeout(signale, RYTHME.signal); };
/* la réponse rapporte les réglages de la classe */
function recu(r) { if (!moi) return; const c = JSON.stringify([moi.regle, moi.classe]); moi.regle = r.regle; moi.classe = { nom: r.classe, numero: r.numero }; if (JSON.stringify([moi.regle, moi.classe]) !== c) { ecris(ICI, 'hub-moi', moi); dis('regle', classe()); } }
async function signale() {
  prochain(); if (!eleve() || document.hidden || Date.now() - geste > 10 * MIN) return; ecris(ICI, 'hub-geste', geste);      // plus aucun geste : l'élève n'est plus là
  try { const r = await appel('POST', 'moi/signal', ou); reseau(true); recu(r); }
  catch (e) { if (e.quoi === 'reseau') reseau(false); }
}

/* ---------------------------------------------------------------- activités : textes corrigés, cachées, fermées */
const origine = {}, ordre = HUB.order.slice(), parties = HUB.parts && Object.fromEntries(Object.entries(HUB.parts).map(([m, p]) => [m, p.map(q => q.a.slice())])); let cachees = new Set();
function applique(l) {
  for (const id in origine) { const o = origine[id]; F[id].t = o[0]; HUB.L[id].a.t = o[1]; F[id].i = o[2]; HUB.L[id].a.i = o[3]; }
  cachees = new Set(); (l || []).forEach(a => { if (!HUB.L[a.id]) return; origine[a.id] = origine[a.id] || [F[a.id].t, HUB.L[a.id].a.t, F[a.id].i, HUB.L[a.id].a.i]; if (a.cachee) cachees.add(a.id); if (a.tf) { F[a.id].t = a.tf; HUB.L[a.id].a.t = a.ta; } if (a.df) { F[a.id].i = a.df; HUB.L[a.id].a.i = a.da; } });
  const vu = i => moi && moi.role === 'admin' || !cachees.has(i); HUB.order = ordre.filter(vu); if (parties) for (const m in parties) HUB.parts[m].forEach((p, i) => { p.a = parties[m][i].filter(vu); });
}
let infos = lis(L, 'hub-infos', {}); if (SERVEUR || root.HubEssai.commence()) applique(infos.activites);
async function informe() { if (!SERVEUR && !root.HubEssai.commence()) return null; try { const d = await appel('GET', 'etat'), neuf = JSON.stringify(d.activites) !== JSON.stringify(infos.activites || []); infos = d; ecris(L, 'hub-infos', d); if (neuf) applique(d.activites); return { ...d, neuf }; } catch (e) { return null; } }
/* '' ouverte · 'prof' fermée par le prof · 'admin' cachée pour tout le monde */
const ferme = id => cachees.has(id) && !(moi && moi.role === 'admin') ? 'admin' : eleve() && N.ferme(moi.regle, id) ? 'prof' : '';

if (eleve()) {
  attente = lis(ICI, attend(), {}); releve(); if (Object.keys(attente).length) prevois(500); bientot = setTimeout(signale, 800); addEventListener('online', () => { echecs = 0; envoie(); signale(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) envoie(true); else signale(); }); addEventListener('pagehide', () => envoie(true));
}
root.HubCompte = {
  SERVEUR, NUAGE, RYTHME, N, store, appel, entre, sors, recommence, verifie, etape, signale, ferme, informe, applique, origine: id => origine[id], get moi() { return SERVEUR || !moi ? moi : root.HubEssai.traduis(moi, document.documentElement.lang === 'ar'); }, get infos() { return infos; }, eleve, adulte: () => !!moi && !eleve(), coupe: () => coupe,
  sur: (q, f) => ecoute[q].push(f), finie: () => { const v = lis(S, 'hub-fin', 0); ote(S, 'hub-fin'); return !!v; }, classe: () => { const c = lis(L, 'hub-classe', null); return c && c.numero ? c : null; },
  adresse: () => (infos.adresse || location.origin + location.pathname).replace(/index\.html$/, '')
};
})(window);

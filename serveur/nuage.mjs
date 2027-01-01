/* Hub STEM4ALL · le Hub en ligne avec sa base, sur l'offre gratuite de Cloudflare · by TunBraille · Project STEM4ALL
   Deux parties. L'entrée donne les pages et vérifie chaque demande. « Base » est un objet durable : il n'y en a qu'un, toujours le même,
   avec sa base SQLite, et il applique les règles de assets/js/noyau.js, les mêmes que sur un PC.
   Réglages : wrangler.jsonc, à la racine. Mode d'emploi : serveur/LISEZMOI.md */
import noyau from '../assets/js/noyau.js';
import commune from './base-commune.js';
import securite from './securite.js';

const { Noyau, Refus, TABLES } = noyau, MAX = 1e6, MIN = 6e4, NOM = '__Host-hub', ICI = 'https://base/';
const oct = s => new TextEncoder().encode(s), sha = s => crypto.subtle.digest('SHA-256', oct(s)), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rep = (s, d, h) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...h } });
/* l'offre gratuite a une limite par jour : au-delà, Cloudflare refuse jusqu'à minuit (heure UTC), sans rien facturer */
const panne = e => /free tier|free plan|exceeded allowed|limits? reset/i.test(String(e && e.message)) ? rep(503, { quoi: 'limite' }, { 'Retry-After': '3600' }) : rep(500, { quoi: 'panne' });

/* ================================================================ l'entrée */
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    try { return u.pathname.startsWith('/api/') ? await api(req, env, u) : await page(req, env, u); }
    catch (e) { if (e instanceof Refus) return rep(e.statut, { quoi: e.quoi, ...e.plus }); console.error('panne', req.method, cache(u.pathname), e && e.stack); return panne(e); }
  }
};
const cache = p => p.replace(/[\w-]{12,}/g, '…');      // un lien d'invitation ne s'écrit jamais dans le journal
/* la base reste en Europe ; sur un PC, pour les essais (HUB_LOCAL), cette option n'existe pas */
const laBase = env => { const B = env.HUB_LOCAL ? env.BASE : env.BASE.jurisdiction('eu'); return B.get(B.idFromName('hub')); };
const jetonDe = req => { for (const c of (req.headers.get('cookie') || '').split(';')) { const i = c.indexOf('='); if (i > 0 && c.slice(0, i).trim() === NOM) return c.slice(i + 1).replace(/\W/g, '').slice(0, 100); } return ''; };
/* une maison ou une école a des milliards d'adresses IPv6 : on ne regarde que le début, qui est le même pour tous ses appareils */
const reseau = ip => { if (!ip.includes(':')) return ip; const [a, b = ''] = ip.split('::'), g = a.split(':').filter(Boolean), d = b.split(':').filter(Boolean); return [...g, ...Array(Math.max(0, 8 - g.length - d.length)).fill('0'), ...d].slice(0, 4).join(':'); };

async function api(req, env, u) {
  const m = req.method, h = { 'x-jeton': jetonDe(req), 'x-ip': reseau(req.headers.get('cf-connecting-ip') || ''), 'x-ici': u.origin + '/' }; let corps;
  if (m !== 'GET') {
    /* une autre page web ne peut pas agir à la place de la personne connectée */
    const de = req.headers.get('origin'), site = req.headers.get('sec-fetch-site'); if (de ? de !== u.origin : site && site !== 'same-origin') throw new Refus(403, 'site');
    if (Number(req.headers.get('content-length')) > MAX) throw new Refus(413, 'gros'); corps = await req.text(); if (corps.length > MAX) throw new Refus(413, 'gros');
    if (corps && !/^application\/json\b/.test(req.headers.get('content-type') || '')) throw new Refus(415, 'type');
  }
  const r = await laBase(env).fetch(ICI + u.pathname.slice(5), { method: m, headers: h, body: corps || undefined }), o = new Headers(r.headers), fin = '; Path=/; HttpOnly; SameSite=Strict; Secure';
  if (r.headers.get('x-jeton')) o.set('Set-Cookie', `${NOM}=${r.headers.get('x-jeton')}${fin}`); else if (r.headers.get('x-sortie')) o.set('Set-Cookie', `${NOM}=; Max-Age=0${fin}`);
  o.delete('x-jeton'); o.delete('x-sortie'); return new Response(r.body, { status: r.status, headers: o });
}

/* les pages : les mêmes fichiers que sur GitHub ; l'accueil apprend en plus qu'il a un vrai serveur */
const pages = new Map();
async function page(req, env, u) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  if (u.pathname === '/index.html') return new Response(null, { status: 301, headers: { Location: '/' + u.search } });      // une seule adresse pour l'accueil
  const r = await env.PAGES.fetch(new Request(u.href)); if (r.status === 404) return new Response('Page introuvable. · الصفحة غير موجودة.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (r.status !== 200 || !/^text\/html/.test(r.headers.get('content-type') || '')) return r;
  const v = r.headers.get('etag') || ''; let p = pages.get(u.pathname);
  if (!p || !v || p.v !== v) {
    let s = await r.text(); if (u.pathname === '/') s = s.replace('<html ', '<html data-serveur="1" data-nuage="1" ');
    const H = await Promise.all(securite.scripts(s).map(async x => btoa(String.fromCharCode(...new Uint8Array(await sha(x)))))); p = { v, s, regle: securite.regle(H), tag: `"${hex(await sha(s)).slice(0, 16)}"` }; pages.set(u.pathname, p);
  }
  const h = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ETag: p.tag, 'Content-Security-Policy': p.regle, 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000' };
  if ((req.headers.get('if-none-match') || '').replace(/^W\//, '') === p.tag) return new Response(null, { status: 304, headers: h }); return new Response(req.method === 'HEAD' ? null : p.s, { headers: h });
}

/* ================================================================ la base
   L'offre gratuite compte les lignes lues et écrites. La mémoire évite de relire ce qui n'a pas changé, et de réécrire un élève à chaque
   « je suis là » ou à chaque envoi de son travail : sa présence, son dernier passage et le poids de ses programmes attendent ici, trois
   minutes au plus. Si l'objet s'endort avant, rien d'important n'est perdu. */
const ATTEND = { direct: ['v'], eleve: ['vu', 'poids'] };      // le premier champ est une heure
export function avecMemoire(b) {
  const copie = l => ({ ...l }), nul = v => v === undefined ? null : v, pareil = (a, l, sauf) => Object.keys({ ...a, ...l }).every(k => sauf.includes(k) || nul(a[k]) === nul(l[k]));
  const listes = { avance: new Map(), eleve: new Map(), classe: new Map() };      // listes déjà lues : une classe, ses élèves, leurs activités
  const lignes = { direct: new Map(), eleve: new Map() };                         // lignes à jour : { l, la ligne ; v, l'heure de sa dernière écriture }
  const heure = (t, l) => l && l[ATTEND[t][0]] || 0, range = () => { for (const t in lignes) for (const e of lignes[t].values()) if (heure(t, e.l) > e.v) { b.mets(t, e.l); e.v = heure(t, e.l); } };
  let avant = null; const note = (t, id) => { if (avant) { const e = lignes[t].get(id); avant.push([t, id, e && copie(e)]); } };
  /* les totaux de l'administration relisent toutes les activités de tous les élèves : ils servent cinq minutes */
  const totaux = new Map(), recent = (k, f) => { const o = totaux.get(k), t = Date.now(); if (o && t - o.t < 5 * MIN) return o.v; const v = f(); totaux.set(k, { t, v }); return v; };
  return {
    ...b, range,
    groupe: (t, ...q) => copie(recent([t, ...q].join('|'), () => b.groupe(t, ...q))), nombre: (t, c, v) => c === 'fait' || c === 'k' ? recent(`${t}|${c}|${v}`, () => b.nombre(t, c, v)) : b.nombre(t, c, v),
    tout: t => { if (lignes[t]) range(); return b.tout(t); },
    un: (t, id) => {
      const M = lignes[t]; if (!M) return b.un(t, id); let e = M.get(id);
      if (!e) { if (M.size > 3000 && !avant) { range(); M.clear(); } const l = b.un(t, id); M.set(id, e = { l, v: heure(t, l) }); } return e.l ? copie(e.l) : null;
    },
    par: (t, c, v) => {
      const M = listes[t], k = `${c}|${v}`; if (!M) return b.par(t, c, v); if (!M.has(k)) { if (M.size > 2000) M.clear(); M.set(k, b.par(t, c, v)); }
      return M.get(k).map(l => { const e = lignes[t] && lignes[t].get(l.id); return copie(e && e.l || l); });
    },
    mets: (t, l) => {
      const M = lignes[t]; if (!M) { if (t === 'avance') listes.avance.delete(`eleve|${l.eleve}`); else if (listes[t]) listes[t].clear(); b.mets(t, l); return; }
      const e = M.get(l.id); note(t, l.id); if (e && e.l && heure(t, l) - e.v < 3 * MIN && pareil(e.l, l, ATTEND[t])) { e.l = copie(l); return; }
      b.mets(t, l); M.set(l.id, { l: copie(l), v: heure(t, l) }); if (listes[t]) listes[t].clear();
    },
    ote: (t, c, v) => { if (lignes[t]) { if (c === 'id') { note(t, v); lignes[t].delete(v); } else { range(); lignes[t].clear(); } } if (listes[t]) listes[t].clear(); b.ote(t, c, v); },
    perime: (t, c, v) => { if (lignes[t]) { range(); lignes[t].clear(); } if (listes[t]) listes[t].clear(); b.perime(t, c, v); },
    /* si tout est annulé dans la base, la mémoire revient en arrière aussi */
    tx: f => { if (avant) return f(); avant = []; try { return b.tx(f); } catch (e) { avant.reverse().forEach(([t, id, o]) => { if (o) lignes[t].set(id, o); else lignes[t].delete(id); }); Object.values(listes).forEach(M => M.clear()); throw e; } finally { avant = null; } }
  };
}

export class Base {
  constructor(ctx, env) {
    const s = this.s = ctx.storage, sql = (q, v = []) => s.sql.exec(q, ...v).toArray(), b = commune({ tous: sql, fait: sql, tx: f => s.transactionSync(f) }, TABLES); this.ctx = ctx;
    /* une petite table à part : le plan de la base, le code de la première ouverture, et les freins en cours */
    sql('CREATE TABLE IF NOT EXISTS reste (k TEXT PRIMARY KEY NOT NULL, v TEXT, fin INTEGER) WITHOUT ROWID');
    const lis = k => { const l = sql('SELECT v FROM reste WHERE k = ?', [k])[0]; return l && l.v; }, garde = (k, v, fin) => { sql('INSERT INTO reste (k, v, fin) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, fin = excluded.fin', [k, String(v), fin || null]); };
    const plan = JSON.stringify(TABLES); if (lis('plan') !== plan) { b.prepare(); garde('plan', plan); }
    this.code = env.HUB_CODE || lis('code'); if (!this.code) garde('code', this.code = hex(crypto.getRandomValues(new Uint8Array(6))).toUpperCase().replace(/(.{4})(?=.)/g, '$1-'));
    /* mot de passe perdu par toute l'équipe : HUB_SECOURS contient l'e-mail du compte ; un nouveau lien sort une seule fois dans le journal */
    this.aide = env.HUB_SECOURS && lis('secours') !== env.HUB_SECOURS ? env.HUB_SECOURS : ''; this.aidee = () => garde('secours', env.HUB_SECOURS); if (!env.HUB_SECOURS && lis('secours')) garde('secours', '');
    const t = Date.now(), freins = sql('SELECT k, v, fin FROM reste WHERE fin > ?', [t]).map(l => [l.k.slice(6), { n: Number(l.v), fin: l.fin }]); if (sql('SELECT COUNT(*) n FROM reste WHERE fin <= ?', [t])[0].n) sql('DELETE FROM reste WHERE fin <= ?', [t]);
    const memoire = avecMemoire(b); this.range = memoire.range;
    this.noyau = Noyau(memoire, {
      hache: async x => hex(await sha(x)),
      /* le navigateur a déjà transformé le mot de passe 600 000 fois (compte.js) : ici, une empreinte suffit, et le temps de calcul gratuit aussi */
      derive: async (x, sel) => hex(await sha(`hub|${sel}|${x}`)),
      hasard: n => crypto.getRandomValues(new Uint8Array(n)), installer: this.code, freins, garde: (k, f) => garde('frein:' + k, f.n, f.fin),
      etatBase: () => ({ nuage: 1, taille: s.sql.databaseSize, jours: 30 }),
      /* Cloudflare garde 30 jours d'histoire de la base : elle redémarre à l'heure demandée, une fois la réponse partie */
      retour: async q => { await s.onNextSessionRestoreBookmark(await s.getBookmarkForTime(q)); setTimeout(() => ctx.abort('retour en arrière demandé par l’administration'), 500); }
    });
  }
  async fetch(req) {
    /* sans demande pendant 10 secondes, l'objet s'endort et oublie tout ; ce minuteur le garde éveillé une minute, puis écrit ce qui attend */
    clearTimeout(this.veille); this.veille = setTimeout(() => { try { this.range(); } catch (e) { console.error('rangement', e && e.message); } }, MIN);
    const chemin = new URL(req.url).pathname.slice(1);
    try {
      let q = {}; if (req.method !== 'GET') { const t = await req.text(); if (t) try { q = JSON.parse(t); } catch (e) { throw new Refus(400, 'json'); } }
      const r = await this.noyau.traite(req.method, chemin, q, { jeton: req.headers.get('x-jeton') || '', ip: req.headers.get('x-ip') || '' });
      if (chemin === 'etat' && !r.d.installe && !this.dit) { this.dit = 1; console.log(`Première ouverture. Crée le compte de l’administration avec ce lien : ${req.headers.get('x-ici')}#installer~${this.code}`); }
      if (chemin === 'etat' && this.aide) { const m = this.aide; this.aide = ''; this.aidee(); console.log(await this.noyau.secours(m).then(j => `Lien pour choisir un nouveau mot de passe (3 jours) : ${req.headers.get('x-ici')}#invitation~${j}`, () => 'HUB_SECOURS : aucun compte avec cette adresse.')); }
      return rep(200, r.d, r.jeton ? { 'x-jeton': r.jeton } : r.sortie ? { 'x-sortie': '1' } : {});
    } catch (e) {
      if (e instanceof Refus) return rep(e.statut, { quoi: e.quoi, ...e.plus }, e.plus.attente ? { 'Retry-After': String(e.plus.attente) } : {});
      console.error('panne', req.method, cache(chemin), e && e.stack); return panne(e);
    }
  }
}

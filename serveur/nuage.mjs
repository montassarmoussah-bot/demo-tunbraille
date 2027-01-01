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
   L'offre gratuite compte les lignes lues et écrites. La mémoire évite de relire ce qui n'a pas changé, et d'écrire chaque « je suis là ». */
export function avecMemoire(b) {
  const vu = { avance: new Map(), eleve: new Map(), classe: new Map() }, direct = new Map(), vide = t => { if (vu[t]) vu[t].clear(); };
  const copie = l => ({ ...l });
  /* les totaux de l'administration relisent toutes les activités de tous les élèves : ils servent cinq minutes */
  const totaux = new Map(), recent = (k, f) => { const o = totaux.get(k), t = Date.now(); if (o && t - o.t < 5 * MIN) return o.v; const v = f(); totaux.set(k, { t, v }); return v; };
  return {
    ...b,
    groupe: (t, ...q) => copie(recent([t, ...q].join('|'), () => b.groupe(t, ...q))), nombre: (t, c, v) => c === 'fait' || c === 'k' ? recent(`${t}|${c}|${v}`, () => b.nombre(t, c, v)) : b.nombre(t, c, v),
    un: (t, id) => { if (t !== 'direct') return b.un(t, id); if (!direct.has(id)) { const l = b.un(t, id); direct.set(id, { l, v: l ? l.v : 0 }); } const d = direct.get(id); return d.l ? copie(d.l) : null; },
    par: (t, c, v) => { const M = vu[t]; if (!M) return b.par(t, c, v); const k = `${c}|${v}`; if (!M.has(k)) { if (M.size > 2000) M.clear(); M.set(k, b.par(t, c, v)); } return M.get(k).map(copie); },
    mets: (t, l) => {
      if (t === 'direct') { const o = direct.get(l.id), e = !o || !o.l || ['a', 'e', 'f', 'd'].some(k => o.l[k] !== l[k]) || l.v - o.v > 3 * MIN; if (e) b.mets(t, l); direct.set(l.id, { l: copie(l), v: e ? l.v : o.v }); return; }
      if (t === 'avance') vu.avance.delete(`eleve|${l.eleve}`); else vide(t); b.mets(t, l);
    },
    ote: (t, c, v) => { if (t === 'direct') { if (c === 'id') direct.delete(v); else direct.clear(); } vide(t); b.ote(t, c, v); },
    perime: (t, c, v) => { if (t === 'direct') direct.clear(); vide(t); b.perime(t, c, v); },
    tx: f => { try { return b.tx(f); } catch (e) { Object.keys(vu).forEach(vide); direct.clear(); throw e; } }      // tout est annulé : la mémoire aussi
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
    this.noyau = Noyau(avecMemoire(b), {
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
    /* sans demande pendant 10 secondes, la mémoire s'efface ; ce minuteur vide la garde deux minutes, le temps d'une séance calme */
    clearTimeout(this.veille); this.veille = setTimeout(() => {}, 2 * MIN);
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

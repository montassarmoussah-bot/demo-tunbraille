#!/usr/bin/env node
/* Hub STEM4ALL · serveur : donne les pages du Hub et garde les comptes · by TunBraille · Project STEM4ALL
   Rien à installer en plus de Node 24 :    node serveur/serveur.js
     --port 8770        autre port
     --reseau           les autres appareils de la salle peuvent se connecter (sinon, ce PC seulement)
     --ouvrir           ouvre le navigateur
     --donnees DOSSIER  où garder la base et ses copies (par défaut : serveur/donnees)
     --lien MAIL        mot de passe perdu : affiche un lien pour en choisir un autre
   Derrière un serveur web avec SSL : HUB_HTTPS=1, HUB_PROXY=1 et HUB_ADRESSE=https://mon-hub.tn/ */
'use strict';
{ const [a, b] = process.versions.node.split('.').map(Number); if (a < 22 || a === 22 && b < 13) { console.error(`Il faut Node.js 24 (ici : ${process.versions.node}). Installe-le depuis https://nodejs.org`); process.exit(1); } }
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto'), zlib = require('node:zlib');
const { Noyau, Refus, TABLES } = require('../assets/js/noyau.js'), ouvreBase = require('./base.js');
const RACINE = path.join(__dirname, '..'), PUBLIC = ['assets', 'scenario', 'signobot', 'docs'];      // jamais serveur/, outils/ ni .git
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };
const MAX = 1e6;

/* mots de passe : scrypt, lent exprès ; jetons : seule leur empreinte est gardée */
const outils = {
  hache: async s => crypto.createHash('sha256').update(s).digest('hex'),
  derive: (secret, sel) => new Promise((ok, ko) => crypto.scrypt(secret, sel, 32, { N: 32768, r: 8, p: 3, maxmem: 7e7 }, (e, k) => e ? ko(e) : ok(k.toString('hex')))),
  hasard: n => crypto.randomBytes(n)
};

function cree(o = {}) {
  const dossier = path.resolve(o.donnees || path.join(__dirname, 'donnees')); fs.mkdirSync(path.join(dossier, 'sauvegardes'), { recursive: true });
  /* ce dossier contient des prénoms d'élèves : git l'ignore toujours */
  const gi = path.join(dossier, '.gitignore'); if (!fs.existsSync(gi)) fs.writeFileSync(gi, '*\n');
  const base = ouvreBase(path.join(dossier, 'hub.db'), TABLES), installer = o.installer || crypto.randomBytes(5).toString('hex').toUpperCase().replace(/(.{5})(?=.)/, '$1-');
  const noyau = Noyau(base, { ...outils, ...(o.outils || {}), installer, etatBase, copie: () => copie(true) }), cache = new Map(), nom = o.https ? '__Host-hub' : 'hub'; noyau.complete();

  /* ------------------------------------------------ demandes de l'application : /api/… */
  const lire = req => new Promise((ok, ko) => { let n = 0; const t = []; req.on('data', d => { n += d.length; if (n > MAX) { ko(new Refus(413, 'gros')); req.destroy(); } else t.push(d); }); req.on('end', () => ok(Buffer.concat(t).toString('utf8'))); req.on('error', ko); });
  const jetonDe = req => { for (const c of String(req.headers.cookie || '').split(';')) { const i = c.indexOf('='); if (i > 0 && c.slice(0, i).trim() === nom) return c.slice(i + 1).trim().slice(0, 100); } return ''; };
  const ipDe = req => { const f = o.proxy && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim(); return f || req.socket.remoteAddress || ''; };
  async function api(req, res, chemin) {
    const rep = (s, d, h) => { const b = JSON.stringify(d); res.writeHead(s, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...h }); res.end(b); };
    try {
      const m = req.method; let q = {};
      if (m !== 'GET') {
        /* une autre page web ne peut pas agir à la place de la personne connectée */
        const de = req.headers.origin, site = req.headers['sec-fetch-site']; let h = ''; try { h = de ? new URL(de).host : ''; } catch (e) { h = '?'; } if (de && h !== req.headers.host || !de && site && site !== 'same-origin') throw new Refus(403, 'site');
        const t = await lire(req); if (t) { if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw new Refus(415, 'type'); try { q = JSON.parse(t); } catch (e) { throw new Refus(400, 'json'); } }
      }
      const r = await noyau.traite(m, chemin, q, { jeton: jetonDe(req), ip: ipDe(req) }), h = {}, fin = `; Path=/; HttpOnly; SameSite=Strict${o.https ? '; Secure' : ''}`;
      if (r.jeton) h['Set-Cookie'] = `${nom}=${r.jeton}${fin}`; else if (r.sortie) h['Set-Cookie'] = `${nom}=; Max-Age=0${fin}`;
      if (chemin === 'etat') r.d.adresse = adresse(req); rep(200, r.d, h);
    } catch (e) {
      if (e instanceof Refus) return rep(e.statut, { quoi: e.quoi, ...e.plus }, e.plus.attente ? { 'Retry-After': String(e.plus.attente) } : {});
      console.error(new Date().toISOString(), 'panne', req.method, chemin.replace(/[\w-]{12,}/g, '…'), e && e.stack); rep(500, { quoi: 'panne' });
    }
  }
  /* adresse à écrire sur les cartes : jamais « localhost », qui ne marche que sur ce PC */
  const adresse = req => o.adresse || (/^(localhost|127\.|\[::1\])/.test(req.headers.host || '') ? o.reseau ? locales(o.port)[0] || '' : '' : '');

  /* ------------------------------------------------ pages et fichiers */
  function fichier(p) {
    let c; try { c = decodeURIComponent(p); } catch (e) { return null; } if (/[\0\\]|(^|\/)\.|:/.test(c)) return null;
    if (c === '/' || c === '/index.html') return path.join(RACINE, 'index.html'); const a = c.split('/').filter(Boolean); if (!PUBLIC.includes(a[0])) return null;
    const f = path.join(RACINE, ...a); return f.startsWith(RACINE + path.sep) ? f : null;
  }
  const securite = html => {
    /* seuls les scripts écrits dans la page passent : on calcule leur empreinte */
    const h = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).concat([...html.matchAll(/\son\w+="([^"]*)"/g)].map(m => m[1])).map(s => `'sha256-${crypto.createHash('sha256').update(s.replace(/\r\n?/g, '\n')).digest('base64')}'`);      // le navigateur lit toujours les fins de ligne en \n
    return `default-src 'self'; script-src 'self' https://cdn.jsdelivr.net${h.length ? " 'unsafe-hashes' " + h.join(' ') : ''}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://cdn.jsdelivr.net; media-src 'self' https://cdn.jsdelivr.net; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`;
  };
  function charge(f, st) {
    const cle = f + st.mtimeMs, d = cache.get(cle); if (d) return d; let b = fs.readFileSync(f); const ext = path.extname(f).toLowerCase(), h = { 'Content-Type': TYPES[ext] || 'application/octet-stream' };
    if (ext === '.html') { let s = b.toString('utf8'); if (f === path.join(RACINE, 'index.html')) s = s.replace('<html ', '<html data-serveur="1" '); b = Buffer.from(s); h['Content-Security-Policy'] = securite(s); h['X-Frame-Options'] = 'DENY'; }
    const e = { b, h, gz: /text|json|svg/.test(h['Content-Type']) && b.length > 900 ? zlib.gzipSync(b, { level: 6 }) : null, tag: `"${crypto.createHash('sha1').update(b).digest('hex').slice(0, 16)}"` }; for (const k of cache.keys()) if (k.startsWith(f) && k !== cle) cache.delete(k); cache.set(cle, e); return e;
  }
  function page(req, res, u) {
    const vide = (s, h) => { res.writeHead(s, { 'Content-Type': 'text/plain; charset=utf-8', ...h }); res.end(s === 404 ? 'Page introuvable. · الصفحة غير موجودة.' : ''); };
    if (req.method !== 'GET' && req.method !== 'HEAD') return vide(405, { Allow: 'GET, HEAD' }); let f = fichier(u.pathname), st; if (!f) return vide(404);
    try { st = fs.statSync(f); if (st.isDirectory()) { if (!u.pathname.endsWith('/')) return vide(301, { Location: u.pathname + '/' + u.search }); f = path.join(f, 'index.html'); st = fs.statSync(f); } } catch (e) { return vide(404); }
    const e = charge(f, st), h = { ...e.h, ETag: e.tag, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', Vary: 'Accept-Encoding', 'Cache-Control': u.searchParams.has('v') && !o.dev ? 'public, max-age=604800' : 'no-cache' };
    if (o.https) h['Strict-Transport-Security'] = 'max-age=31536000'; if (req.headers['if-none-match'] === e.tag) { res.writeHead(304, h); return res.end(); }
    const gz = e.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || ''), b = gz ? e.gz : e.b; if (gz) h['Content-Encoding'] = 'gzip'; h['Content-Length'] = b.length; res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : b);
  }
  const serveur = http.createServer((req, res) => {
    let u; try { u = new URL(req.url, 'http://hub'); } catch (e) { res.writeHead(400); return res.end(); }
    if (u.pathname.startsWith('/api/')) api(req, res, u.pathname.slice(5)); else page(req, res, u);
  });

  /* une copie de la base par jour, les 14 dernières sont gardées ; en plus, les 10 dernières demandées par l'administration */
  function copie(voulue) {
    const d = path.join(dossier, 'sauvegardes'), j = new Date(), z = n => String(n).padStart(2, '0'), jour = `hub-${j.getFullYear()}-${z(j.getMonth() + 1)}-${z(j.getDate())}`, f = path.join(d, voulue === true ? `${jour}-${z(j.getHours())}${z(j.getMinutes())}${z(j.getSeconds())}.db` : jour + '.db');
    try { if (!fs.existsSync(f)) base.sauve(f); [[/^hub-\d{4}-\d\d-\d\d\.db$/, 14], [/^hub-\d{4}-\d\d-\d\d-\d{6}\.db$/, 10]].forEach(([m, n]) => fs.readdirSync(d).filter(q => m.test(q)).sort().slice(0, -n).forEach(q => fs.unlinkSync(path.join(d, q)))); } catch (e) { console.error('La copie de la base a échoué :', e.message); if (voulue === true) throw e; }
  }
  function etatBase() {
    const t = f => { try { return fs.statSync(f); } catch (e) { return { size: 0, mtimeMs: 0 }; } }, d = path.join(dossier, 'sauvegardes'), C = fs.readdirSync(d).filter(n => /^hub-[\d-]+\.db$/.test(n)).map(n => t(path.join(d, n)).mtimeMs);
    return { taille: ['hub.db', 'hub.db-wal'].reduce((n, f) => n + t(path.join(dossier, f)).size, 0), copies: C.length, derniere: Math.round(Math.max(0, ...C)) };
  }
  const chaque = setInterval(copie, 6 * 36e5); chaque.unref();
  return { serveur, noyau, base, installer, dossier, copie, ferme: () => new Promise(ok => { clearInterval(chaque); serveur.close(() => { base.ferme(); ok(); }); serveur.closeAllConnections(); }) };
}
const locales = port => Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal && !/^169\.254\./.test(i.address)).map(i => `http://${i.address}:${port}/`);

async function demarre() {
  const A = process.argv.slice(2), opt = n => { const i = A.indexOf('--' + n); return i < 0 ? '' : A[i + 1] && !A[i + 1].startsWith('--') ? A[i + 1] : true; };
  const port = +(opt('port') || process.env.PORT || 8770), reseau = !!opt('reseau') || process.env.HUB_RESEAU === '1', ici = (process.env.HUB_ADRESSE || `http://localhost:${port}/`).replace(/\/*$/, '/');
  const s = cree({ port, reseau, donnees: opt('donnees') || process.env.HUB_DONNEES, https: process.env.HUB_HTTPS === '1', proxy: process.env.HUB_PROXY === '1', adresse: process.env.HUB_ADRESSE ? ici : '', dev: !!opt('dev') });
  if (opt('lien')) { try { console.log(`Ouvre ce lien pour choisir un autre mot de passe (valable 3 jours) :\n${ici}#invitation~${await s.noyau.secours(String(opt('lien')))}`); } catch (e) { console.log('Aucun compte avec cette adresse.'); process.exitCode = 1; } s.base.ferme(); return; }
  s.serveur.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Le port ${port} est déjà pris. Essaie : node serveur/serveur.js --port ${port + 1}` : e.message); process.exit(1); });
  s.serveur.listen(port, reseau ? '0.0.0.0' : '127.0.0.1', async () => {
    s.copie(); const neuf = !(await s.noyau.traite('GET', 'etat', {})).d.installe, lien = neuf ? `${ici}#installer~${s.installer}` : ici;
    console.log(`Hub STEM4ALL · by TunBraille · Project STEM4ALL\n\nAdresse sur ce PC : http://localhost:${port}/`); if (reseau) locales(port).forEach(a => console.log(`Adresse pour les autres appareils : ${a}`)); console.log(`Base et copies : ${s.dossier}`);
    if (neuf) console.log(`\nPremière ouverture. Crée le compte de l’administration avec ce lien :\n${lien}\n`); console.log('Pour arrêter : Ctrl + C');
    if (opt('ouvrir')) { const [c, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', lien.replace(/&/g, '^&')]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [lien]]; require('node:child_process').spawn(c, a, { stdio: 'ignore', detached: true, windowsVerbatimArguments: true }).on('error', () => {}).unref(); }
  });
  for (const n of ['SIGINT', 'SIGTERM']) process.on(n, () => s.ferme().then(() => process.exit(0)));
}
if (require.main === module) demarre(); else module.exports = { cree, outils };

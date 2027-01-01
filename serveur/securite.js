/* Hub STEM4ALL · ce que les pages ont le droit de charger, le même sur un PC et en ligne · by TunBraille · Project STEM4ALL
   Seuls les scripts écrits dans la page passent : le serveur calcule leur empreinte. */
'use strict';
const scripts = html => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).concat([...html.matchAll(/\son\w+="([^"]*)"/g)].map(m => m[1])).map(s => s.replace(/\r\n?/g, '\n'));      // le navigateur lit toujours les fins de ligne en \n
const regle = h => `default-src 'self'; script-src 'self' https://cdn.jsdelivr.net${h.length ? " 'unsafe-hashes' " + h.map(e => `'sha256-${e}'`).join(' ') : ''}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://cdn.jsdelivr.net; media-src 'self' https://cdn.jsdelivr.net; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'`;
module.exports = { scripts, regle };

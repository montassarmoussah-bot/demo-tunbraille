/* Hub STEM4ALL · cartes d'élève : QR, braille et fiche à imprimer · by TunBraille · Project STEM4ALL */
(function (root) {
'use strict';
const mot = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* ================================================================ QR
   Texte en octets, correction d'erreurs moyenne (M), versions 1 à 9 : assez pour une adresse de 180 signes.
   Norme ISO/IEC 18004. Aucune bibliothèque : la carte se fait aussi sans internet. */
const BLOCS = [null, [10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]], [18, [31, 31, 31, 31]], [22, [38, 38, 39, 39]], [22, [36, 36, 36, 37, 37]]];      // octets de correction, octets de texte par bloc
const REPERES = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]];
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x << 1 ^ (x > 127 ? 0x11D : 0); }
const fois = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function correction(d, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = g.concat(0); g.forEach((c, j) => { h[j + 1] ^= fois(c, EXP[i]); }); g = h; }
  const r = d.concat(Array(n).fill(0)); for (let i = 0; i < d.length; i++) { const c = r[i]; if (c) g.forEach((q, j) => { r[i + j] ^= fois(q, c); }); } return r.slice(d.length);
}
const MASQUES = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
function qr(texte) {
  const o = [...new TextEncoder().encode(texte)], v = BLOCS.findIndex((b, i) => i && b[1].reduce((a, c) => a + c, 0) >= o.length + 2); if (v < 1) throw new Error('texte trop long pour le QR');
  const [nc, B] = BLOCS[v], T = B.reduce((a, c) => a + c, 0), N = 17 + 4 * v;
  /* texte : mode octets, longueur, octets, puis remplissage */
  const bits = [0, 1, 0, 0]; const met = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push(val >> i & 1); }; met(o.length, 8); o.forEach(b => met(b, 8)); for (let i = 0; i < 4 && bits.length < T * 8; i++) bits.push(0); while (bits.length % 8) bits.push(0);
  const D = []; for (let i = 0; i < bits.length; i += 8) D.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xEC; D.length < T; p ^= 0xEC ^ 0x11) D.push(p);
  let k = 0; const blocs = B.map(n => D.slice(k, k += n)), corr = blocs.map(b => correction(b, nc)), suite = [];
  for (let i = 0; i < Math.max(...B); i++) blocs.forEach(b => { if (i < b.length) suite.push(b[i]); }); for (let i = 0; i < nc; i++) corr.forEach(c => suite.push(c[i]));
  /* dessin fixe : trois coins, lignes de comptage, repères */
  const M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(false)), pose = (x, y, b) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = b ? 1 : 0; F[y][x] = true; } };
  for (let i = 0; i < N; i++) { pose(6, i, i % 2 === 0); pose(i, 6, i % 2 === 0); }
  [[3, 3], [N - 4, 3], [3, N - 4]].forEach(([cx, cy]) => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); pose(cx + x, cy + y, d !== 2 && d !== 4); } });
  const R = REPERES[v], der = R.length - 1; R.forEach((cx, i) => R.forEach((cy, j) => { if (i === 0 && j === 0 || i === 0 && j === der || i === der && j === 0) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) pose(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  const format = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const f = (m << 10 | r) ^ 0x5412, b = i => f >> i & 1; for (let i = 0; i < 6; i++) pose(8, i, b(i)); pose(8, 7, b(6)); pose(8, 8, b(7)); pose(7, 8, b(8)); for (let i = 9; i < 15; i++) pose(14 - i, 8, b(i)); for (let i = 0; i < 8; i++) pose(N - 1 - i, 8, b(i)); for (let i = 8; i < 15; i++) pose(8, N - 15 + i, b(i)); pose(8, N - 8, 1); };
  format(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = i / 3 | 0; pose(a, c, b >> i & 1); pose(c, a, b >> i & 1); } }
  /* le texte monte et descend, deux colonnes à la fois, de droite à gauche */
  let n = 0; for (let d = N - 1; d > 0; d -= 2) { if (d === 6) d = 5; for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const x = d - j, y = (d + 1 & 2) === 0 ? N - 1 - i : i; if (!F[y][x] && n < suite.length * 8) { M[y][x] = suite[n >> 3] >> 7 - (n & 7) & 1; n++; } } }
  /* le masque qui donne le dessin le plus facile à lire */
  const masque = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && !MASQUES[m](x, y)) M[y][x] ^= 1; };
  const note = () => {
    let p = 0, noirs = 0; const lignes = [...M, ...M[0].map((_, x) => M.map(l => l[x]))];
    lignes.forEach(l => { let s = 1; for (let i = 1; i <= N; i++) if (l[i] === l[i - 1]) s++; else { if (s >= 5) p += s - 2; s = 1; } const t = l.join(''); for (let i = 0; i + 11 <= N; i++) { const q = t.substr(i, 11); if (q === '10111010000' || q === '00001011101') p += 40; } });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { noirs += M[y][x]; if (y && x && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; } return p + 10 * Math.floor(Math.abs(noirs * 20 - N * N * 10) / (N * N));
  };
  let mieux = 0, bas = Infinity; for (let m = 0; m < 8; m++) { masque(m); format(m); const p = note(); if (p < bas) { bas = p; mieux = m; } masque(m); } masque(mieux); format(mieux); return M;
}
/* dessin net à toutes les tailles, avec sa marge blanche */
function qrSvg(texte, nom) { const M = qr(texte), N = M.length; let d = ''; M.forEach((l, y) => { for (let x = 0; x < N; x++) if (l[x]) { let n = 1; while (l[x + n]) n++; d += `M${x} ${y}h${n}v1h-${n}z`; x += n; } }); return `<svg class="qr" viewBox="-4 -4 ${N + 8} ${N + 8}" role="img" aria-label="${mot(nom) || 'QR'}" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h${N + 8}v${N + 8}h-${N + 8}z"/><path fill="#000" d="${d}"/></svg>`; }

/* ================================================================ braille
   Lettres françaises et arabes, chiffres avec le signe ⠼. Un code n'a pas de lettre de A à J : aucun doute avec un chiffre. */
const BR = {}; const met = (l, b) => [...l].forEach((c, i) => { BR[c] = [...b][i]; });
met('abcdefghijklmnopqrstuvwxyz', '⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵'); met('éèàçêùâîôûëïüœ-\'’ ', '⠿⠮⠷⠯⠣⠾⠡⠩⠹⠱⠫⠻⠳⠪⠤⠄⠄⠀');
met('ابتثجحخدذرزسشصضطظعغفقكلمنهويىةءأإآؤئ', '⠁⠃⠞⠹⠚⠱⠭⠙⠮⠗⠵⠎⠩⠯⠫⠾⠿⠷⠣⠋⠟⠅⠇⠍⠝⠓⠺⠊⠕⠡⠄⠌⠨⠜⠳⠽');
const CH = '⠚⠁⠃⠉⠙⠑⠋⠛⠓⠊';
/* rend '' si un signe n'a pas son équivalent */
function braille(t) { let o = '', c = false; for (const s of String(t).toLowerCase().normalize('NFC').replace(/[\u064B-\u0652\u0640]/g, '')) { if (/\d/.test(s)) { o += (c ? '' : '⠼') + CH[+s]; c = true; continue; } c = false; if (!BR[s]) return ''; o += BR[s]; } return o; }
/* points à la taille d'une page en braille : 2,5 mm entre deux points, 6 mm entre deux signes. Sur papier thermogonflé, ils se lisent au doigt. */
function brailleSvg(t, nom) { const b = [...braille(t)]; if (!b.length) return ''; let c = ''; b.forEach((s, i) => { const m = s.codePointAt(0) - 0x2800; for (let p = 0; p < 6; p++) if (m >> p & 1) c += `<circle cx="${(i * 6 + 1.25 + (p > 2 ? 2.5 : 0)).toFixed(2)}" cy="${1.25 + p % 3 * 2.5}" r=".75"/>`; }); const L = b.length * 6 - 1; return `<svg class="brl" viewBox="0 0 ${L} 7.5" style="width:${L}mm;height:7.5mm" role="img" aria-label="${mot(nom)}">${c}</svg>`; }

const api = { qr, qrSvg, braille, brailleSvg };
if (typeof module !== 'undefined') module.exports = api; else root.HubCartes = api;
})(typeof window !== 'undefined' ? window : globalThis);

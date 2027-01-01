/* Hub STEM4ALL · composants : la liste, puis la fiche de chaque pièce (3D, pattes, cours, figures, branchement, quiz) · by TunBraille · Project STEM4ALL
   Textes : assets/data/pieces-1 à 3.js · dessins : schemas.js · figures du cours : figures-1 et 2.js · vraies pièces en 3D : pieces3d.js
   Adresses : #composants, #composants-lum (une famille), #composant-led (une fiche), #composant-led-cours (une partie de la fiche) */
(function (root) {
'use strict';
const noeud = typeof require === 'function' && typeof module !== 'undefined' ? require : null, H = root.HUB_PIECES, SC = root.HubSchemas || noeud && noeud('./schemas.js'), FIG = root.HubFigures || noeud && noeud('./figures-3.js');

/* caméra : chaque pièce se montre du côté où l'on voit le mieux ses pattes */
const BAS = [0, 1.15, 0.7], PLAT = [0.12, 1, 0.8];
const DIR = {
  lcd: [0.1, 0.62, 1], rtc: [0.12, 0.9, 1], joy: [0.18, 0.7, 1], pir: [0.18, 0.7, 1], ir: [0.12, 0.42, 1], rfid: [0.08, 1.1, 0.8], ic595: PLAT, bar8: [0.1, 0.9, 1], lampe: [0.12, 0.4, 1],
  bread: BAS, opamp: PLAT, t555: PLAT, gate: PLAT, latch: PLAT, a4988: [0.1, 1.1, 0.85], shifter: [0.1, 1.1, 0.85], keypad: [0.1, 1, 0.8], seg7: [0.12, 1.25, 0.62], keys: [0.1, 0.95, 0.95], pads: [0.1, 1, 0.85], fsr: [0.25, 1.1, 0.75], signoboard: [0, 1.25, 0.62],
  uno: BAS, mega: BAS, nano: BAS, esp32: BAS, nodemcu: BAS, bluepill: BAS, pico: BAS, rpi: BAS, l298: [0.15, 0.95, 0.95], relay: [0.12, 0.95, 0.95], meter: [0.1, 1, 0.8], uln: [0.15, 0.75, 1], servo: [0.15, 0.62, 1], npn: [0.12, 0.45, 1], tmp36: [0.12, 0.45, 1],
  led: [0.12, 0.4, 1], rgb: [0.12, 0.4, 1], cap: [0.12, 0.42, 1], ldr: [0.12, 0.35, 1], ntc: [0.12, 0.35, 1], buzzer: [0.12, 0.5, 1], pot: [0.1, 0.7, 1], res: [0.05, 0.6, 1], diode: [0.05, 0.6, 1], reed: [0.05, 0.7, 1]
};
/* comment s'appellent les contacts : des pattes, des broches, des bornes, des fils… */
const PATTES = ['Les pattes', 'الأطراف'], BROCHES = ['Les broches', 'الأطراف'], BORNES = ['Les deux bornes', 'الطرفان'], CARTE = ['Les broches et les prises', 'المنافذ والمقابس'];
const NOMS = { lampe: BORNES, battery: BORNES, switch: BORNES, motor: BORNES, psu12: BORNES, spdt: ['Les trois bornes', 'الأطراف الثلاثة'], meter: ['Les deux fils', 'السلكان'], servo: ['Les trois fils', 'الأسلاك الثلاثة'], bread: ['Les trous', 'الثقوب'], touch: ['Les deux pastilles', 'اللوحتان'], tank: ['Les branchements', 'التوصيلات'], signoboard: ['Les branchements', 'التوصيلات'] };
['res', 'led', 'rgb', 'diode', 'cap', 'npn', 'button', 'pot', 'ldr', 'buzzer', 'ntc', 'fsr', 'tmp36', 'reed', 'seg7', 'opamp', 't555', 'gate', 'latch', 'ic595', 'ir'].forEach(t => { NOMS[t] = PATTES; });
['uno', 'nano', 'mega', 'esp32', 'nodemcu', 'bluepill', 'pico', 'rpi'].forEach(t => { NOMS[t] = CARTE; });
/* les activités qui parlent vraiment de la pièce passent en premier */
const EN_TETE = { res: ['M1-A03', 'M1-A01', 'M1-A04'], led: ['M1-A05', 'M1-A06'], diode: ['M1-A05', 'M1-A06'], rgb: ['M2-A05'], cap: ['M1-A07', 'M1-A08'], npn: ['M1-A11', 'M1-A12', 'M1-A13'], button: ['M1-A09'], switch: ['M1-A10'], pot: ['M2-A04', 'M1-A15'], ldr: ['M1-A13', 'M1-A16'], bread: ['M1-A02'], motor: ['M2-A10'], buzzer: ['M2-A08'], servo: ['M2-A12'], sonar: ['M2-A07'], battery: ['M1-A01'], lcd: ['M2-A27', 'M2-A29'], rtc: ['M2-A28', 'M2-A29'], joy: ['M2-A25'], pir: ['M2-A24'], ir: ['M2-A23'], rfid: ['M2-A30'], ic595: ['M2-A22'], bar8: ['M2-A22'], lampe: ['M2-A26'], relay: ['M2-A26', 'M3-A15'], uno: ['M2-A01', 'M2-A16'], meter: ['M2-A17', 'M1-A03'] };
/* les trois outils : une figure qui a sa propre partie dans la fiche */
const OUTILS = [['res', ['Lis les couleurs d’une résistance', 'اقرأ ألوان المقاومة']], ['led', ['Choisis la résistance d’une LED', 'اختر مقاومة LED']], ['npn', ['Ouvre un transistor', 'افتح ترانزستوراً']]];
const PARTIES = ['pattes', 'outil', 'cours', 'brancher', 'quiz', 'activites', 'sources'];

/* indices comme au tableau : ULED, IB, R25 */
const ind = s => s.replace(/(^|[^A-Za-zÀ-ÿ0-9µ_])([UIRVβ])(LED|max|ref|sortie|entrée|[sBCE]|\d{1,2})(?![A-Za-zÀ-ÿ0-9])/g, '$1$2<sub>$3</sub>');
/* texte d'une fiche en HTML, indices compris */
const html = (s, ar) => SC.mots(s, ar).replace(/(<bdi class="fx" dir="ltr">)(.*?)(<\/bdi>)/g, (m, a, b, c) => a + ind(b) + c);
/* un nom seul sur sa ligne commence par une majuscule */
const maj = h => h.replace(/^[a-zà-ÿ]/, c => c.toUpperCase());
/* état de départ d'une figure */
const depart = f => { const s = {}; f.c.forEach(c => { if (c[0] === 'r') s[c[1]] = c[2][3]; else if (c[0] === 's') s[c[1]] = c[2]; }); return Object.assign(s, f.i ? JSON.parse(JSON.stringify(f.i)) : {}); };
/* une commande peut dépendre de l'état : son test est le dernier élément de sa ligne */
const visible = (c, s) => { const k = c[0] === 'r' || c[0] === 's' ? 5 : 3; return !c[k] || !!c[k](s); };
/* ordre des choix du quiz : fixe pour une question donnée ; des nombres restent dans leur ordre */
const melange = (z, t, i) => { const n = z[1].length, a = [...Array(n).keys()]; if (z[1].every(o => /^[\d{]/.test(Array.isArray(o) ? o[0] : o))) return a; const d = ([...t].reduce((u, c) => u + c.charCodeAt(0), 0) + i * 2) % n; return a.map(k => (k + d) % n); };

function Pieces(A) {
  const { $, $$, x, esc, ic, store, C, FAM } = A, ar = () => A.ar(), L2 = p => Array.isArray(p) ? p[ar() ? 1 : 0] : p, M = p => html(L2(p), ar());
  const nom = t => x(C[t][0], C[t][1]), role = t => x(C[t][3], C[t][4]), plat = p => L2(p).replace(/[{}]/g, ''), a11 = t => `${ic('voice')}<span class="sr">${t}</span>`;
  /* ordre des pièces : les bases, puis chaque famille */
  const familles = Object.keys(FAM).map(f => [f, Object.keys(H.P).filter(t => C[t][2] === f && !H.B.includes(t))]).filter(f => f[1].length), ordre = [...H.B, ...familles.flatMap(f => f[1])];
  const vues = store.get('stem4all-pieces', {});
  let t = null, G = [], Q = [], oeil = null, vise = null;
  /* dès que l'élève bouge la page, on ne le ramène plus à la partie demandée */
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { vise = null; }, { passive: true, capture: true }));

  /* ---------------------------------------------------------------- liste */
  const carte = k => `<a class="pcard" href="#composant-${k}" data-pzc="${k}"><span class="pim">${SC.vignette(k)}</span><b>${html(nom(k), ar())}</b><small>${html(role(k), ar())}</small>${vues[k] ? `<span class="lok">${ic('check')}<span class="sr">${x('quiz réussi', 'اختبار ناجح')}</span></span>` : ''}</a>`;
  const groupe = (id, h, l, p) => `<section class="grp fs0" id="s-${id}" aria-labelledby="h-${id}"><h2 id="h-${id}" tabindex="-1">${h}</h2>${p ? `<p class="lead">${p}</p>` : ''}<div class="pcs">${l.map(carte).join('')}</div></section>`;
  function liste(fam, retour) {
    const avant = t; A.nav('comp'); A.setTitle(x('Composants', 'المكوّنات')); A.off(); t = null; G = [];
    $('#main').innerHTML = `<div class="page"><div class="sec-h"><div><h1>${x('Composants', 'المكوّنات')}</h1><p>${x('Choisis une pièce. Sa page la montre en 3D, nomme ses pattes et explique le cours.', 'اختر قطعة. صفحتها تعرضها بالأبعاد الثلاثة، وتسمّي أطرافها، وتشرح الدرس.')}</p></div></div>
    <section class="grp" aria-labelledby="h-outils"><h2 id="h-outils">${x('Trois outils à essayer', 'ثلاث أدوات للتجربة')}</h2><div class="outils">${OUTILS.map(([k, n]) => `<a class="outil" href="#composant-${k}-outil">${SC.vignette(k)}<span>${esc(L2(n))}</span>${ic('next', 'flip')}</a>`).join('')}</div></section>
    <nav class="seg som" aria-label="${x('Aller à une famille', 'انتقل إلى مجموعة')}"><a href="#composants-bases">${x('Les bases', 'قطع البداية')}</a>${familles.map(([f]) => `<a href="#composants-${f}">${x(FAM[f][0], FAM[f][1])}</a>`).join('')}</nav>
    ${groupe('bases', x('Les bases', 'قطع البداية'), H.B, x('Commence par ces 16 pièces, dans l’ordre.', 'ابدأ بهذه القطع الـ16 بالترتيب.'))}${familles.map(([f, l]) => groupe(f, x(FAM[f][0], FAM[f][1]), l)).join('')}</div>`;
    if (fam) return vers(fam); const c = retour && avant && $(`[data-pzc="${avant}"]`); if (c) { c.scrollIntoView({ block: 'center' }); c.focus({ preventScroll: true }); return true; }
    return false;
  }

  /* ---------------------------------------------------------------- figures du cours */
  const intit = c => c[0] === 'r' || c[0] === 's' ? c[3] : c[2], attr = (g, j) => `data-fg="${g.k}" data-fc="${j}"`;
  function commande(g, c, j) {
    const f = g.f, s = g.s, id = `fg${g.k}-${j}`, n = maj(M(intit(c))), w = (q, k) => `<div class="ctl ${k}" data-fw="${j}">${q}</div>`;
    if (c[0] === 'r') { const [a, b, p] = c[2]; return w(`<label for="${id}"><span>${n}</span> <output for="${id}" dir="auto"></output></label><input type="range" dir="ltr" id="${id}" ${attr(g, j)} min="${a}" max="${b}" step="${p}">`, 'r'); }
    if (c[0] === 's') return w(`<span id="${id}">${n}</span><div class="seg" role="group" aria-labelledby="${id}">${c[4].map(([, q, h], i) => `<button type="button" ${attr(g, j)} data-fv="${i}">${h ? `<i class="teinte" style="background:${h}"></i>` : ''}<span dir="auto">${M(q)}</span></button>`).join('')}</div>`, '');
    if (c[0] === 'p') return w(`<span id="${id}">${n}</span><div class="pals" role="group" aria-labelledby="${id}">${FIG.COUL.map((q, i) => `<button type="button" ${attr(g, j)} data-fv="${i}"><i style="background:${q[0]}"></i>${esc(q[ar() ? 2 : 1])}</button>`).join('')}</div>`, 'pal');
    return w(`<button type="button" class="btn" ${attr(g, j)}>${c[1] === 'son' ? ic('voice') : ''}${n}</button>`, 'act');
  }
  const figure = g => `<figure class="fg${g.f.outil ? ' grand' : ''}" id="fg${g.k}" ${g.f.outil ? 'aria-labelledby="h-outil"' : ''}>${g.f.outil ? '' : `<figcaption>${M(g.f.n)}</figcaption>`}<div class="fgd"></div><div class="ctls">${g.f.c.map((c, j) => commande(g, c, j)).join('')}</div><p class="fgt" aria-live="polite"></p></figure>`;
  /* redessine la figure et remet ses commandes d'accord avec son état */
  function dessine(g) {
    const e = $('#fg' + g.k), f = g.f, s = g.s, a = ar(); if (!e) return; $('.fgd', e).innerHTML = SC.svg(360, f.h, f.d(s, a), ''); const p = html(f.o(s, a), a), z = $('.fgt', e); if (z.innerHTML !== p) z.innerHTML = p;
    f.c.forEach((c, j) => {
      const w = $(`[data-fw="${j}"]`, e); w.hidden = !visible(c, s);
      if (c[0] === 'r') { const i = $('input', w), v = c[4](s[c[1]], a); if (+i.value !== s[c[1]]) i.value = s[c[1]]; i.setAttribute('aria-valuetext', v); $('output', w).textContent = v; }
      else if (c[0] === 's') $$('button', w).forEach((b, i) => b.setAttribute('aria-pressed', c[4][i][0] === s[c[1]]));
      else if (c[0] === 'p') { const q = f.pal(s); $$('button', w).forEach((b, i) => { b.setAttribute('aria-pressed', q.v === i); b.disabled = !!q.non(i); }); }
    });
  }
  function change(g, c, v) {
    const f = g.f, s = g.s, k = c[1], av = Object.assign({}, s); if (k === 'son' && f.son) return A.note(f.son(s));
    if (c[0] === 'r' || c[0] === 's') s[k] = v; if (f.m) f.m(s, k, v, av); dessine(g);
  }

  /* ---------------------------------------------------------------- fiche */
  const tete = (id, h, lire) => `<div class="fh"><h2 id="h-${id}" tabindex="-1">${h}</h2>${lire ? `<button type="button" class="btn ic" data-pz="dis" data-pza="${id}" title="${x('Écouter', 'استمع')}">${a11(`${x('Écouter :', 'استمع:')} ${h}`)}</button>` : ''}</div>`;
  const partie = (id, h, corps, lire) => `<section class="fs" id="s-${id}" aria-labelledby="h-${id}">${tete(id, h, lire)}${corps}</section>`;
  const pattes = () => { const p = H.P[t].p, a = ar(), l = Object.keys(p); return `<ul class="legs${l.length > 6 ? ' deux' : ''}">${l.map(k => `<li><i class="rep ${SC.ton(t, k)}" aria-hidden="true"></i><b>${maj(html(p[k][a ? 1 : 0], a))}</b><span>${html(p[k][a ? 3 : 2], a)}</span></li>`).join('')}</ul>`; };
  const symbole = () => { const s = SC.symbole(t, ar()); return s ? `<figure class="pn"><figcaption>${x('Son symbole sur un schéma', 'رمزها في المخطّط')}</figcaption>${s}</figure>` : ''; };
  const formule = f => { const p = Array.isArray(f[0]), d = p && ar(); return `<div class="fo"><p class="fof" dir="${d ? 'rtl' : 'ltr'}">${d ? html(f[0][1], true).replace(/(<bdi dir="ltr">)(.*?)(<\/bdi>)/g, (m, a, b, c) => a + ind(b) + c) : ind(esc(p ? f[0][0] : f[0]))}</p><p>${M(f[1])}</p><p class="foe"><b>${x('Exemple', 'مثال')}</b> ${M(f[2])}</p></div>`; };
  const cellule = (c, k, n) => k ? `<td>${html(L2(c), ar())}</td>` : `<th scope="row">${html(L2(c), ar())}</th>`;
  const tableau = d => d ? `<div class="tw" role="region" tabindex="0" aria-label="${x('Tableau du cours', 'جدول الدرس')}"><table><thead><tr>${d.h.map(c => L2(c) ? `<th scope="col">${M(c)}</th>` : '<td></td>').join('')}</tr></thead><tbody>${d.r.map(r => `<tr>${r.map(cellule).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const lien = (k, cl, n, i, fin) => `<a class="pnx ${cl}" href="#composant-${k}">${fin ? '' : ic(i, 'flip')}${SC.vignette(k)}<span><small>${n}</small><b>${html(nom(k), ar())}</b></span>${fin ? ic(i, 'flip') : ''}</a>`;
  function activites() {
    const u = A.usedIn(t), l = [...new Set([...(EN_TETE[t] || []).filter(i => A.HUB.L[i]), ...u])], seule = !u.length;
    if (!l.length) return ''; const s = l.slice(0, 4), r = l.slice(4), L = q => `<div class="lessons grid">${q.map(i => A.lcard(i)).join('')}</div>`;
    return partie('activites', seule ? x('Des activités proches', 'أنشطة قريبة') : x('Dans les activités', 'في الأنشطة'), `${seule ? `<p>${x('Aucun montage du Hub n’utilise encore cette pièce. Ces activités montrent la même idée avec une LED, qui est aussi une diode.', 'لا يستعمل أي تركيب في المنصّة هذه القطعة بعد. هذه الأنشطة تعرض الفكرة نفسها بمصباح LED، وهو أيضاً ديود.')}</p>` : ''}${L(s)}${r.length ? `<details><summary>${x(`Voir ${r.length > 1 ? `les ${r.length} autres` : 'la dernière'}`, `عرض البقية (${r.length})`)}</summary><div>${L(r)}</div></details>` : ''}`);
  }
  function questions() {
    const z = H.P[t].z, tout = z.every((q, i) => Q[i] === q[2]);
    $('#s-quiz .quiz').innerHTML = z.map((q, i) => { const r = Q[i], ok = r === q[2]; return `<fieldset><legend>${M(q[0])}</legend>${melange(q, t, i).map(j => `<button type="button" class="op ${r === j ? (ok ? 'good' : 'bad') : ''}" data-pz="rep" data-pza="${i}" data-pzb="${j}" ${ok ? 'disabled' : ''}>${r === j ? ic(ok ? 'check' : 'reset') : ''}<span dir="auto">${M(q[1][j])}</span></button>`).join('')}<div role="status">${r === undefined ? '' : ok ? `<p class="good" tabindex="-1">${M(q[3])}</p>` : `<p class="err">${x('Pas encore. Relis le cours et essaie une autre réponse.', 'ليس بعد. أعد قراءة الدرس وجرّب إجابة أخرى.')}</p>`}</div></fieldset>`; }).join('');
    $('#fin').innerHTML = tout ? `<p class="good">${x('Quiz réussi. La pièce est cochée dans la liste.', 'نجحت في الاختبار. القطعة معلَّمة في القائمة.')}</p>` : '';
    if (tout && !vues[t]) { vues[t] = 1; store.set('stem4all-pieces', vues); }
  }
  function fiche(k, sec, suite) {
    if (!H.P[k]) return liste(); if (k === t && $('#fiche') && !suite) return vers(sec);
    const p = H.P[k], fs = FIG.F[k] || [], i = ordre.indexOf(k), av = ordre[i - 1], ap = ordre[i + 1], go = (root.HubParts && root.HubParts.GO || {})[k], meme = suite && k === t; t = k; A.note(0);
    G = fs.map((f, n) => ({ k: n, f, s: meme && G[n] ? G[n].s : depart(f) })); if (!meme) Q = []; vise = null; A.nav('comp'); A.setTitle(nom(k));
    const outil = G.filter(g => g.f.outil), cours = G.filter(g => !g.f.outil), H2 = { pattes: L2(NOMS[k] || BROCHES), outil: outil.length ? plat(outil[0].f.n) : '', cours: x('Le cours', 'الدرس'), brancher: x('Comment brancher ?', 'كيف نوصلها؟'), quiz: x('Quiz', 'اختبار'), activites: x('Activités', 'الأنشطة'), sources: x('Sources', 'المصادر') };
    const court = { outil: x('L’outil', 'الأداة'), brancher: x('Branchement', 'التوصيل') }, plan = SC.branche(k, ar()), act = activites(), im = H.IMG[k], peu = Object.keys(p.p).length < 4 && im[1] / im[0] > 0.45;
    const btn = (z, icn, n, l, extra = '') => `<button type="button" data-pz="${z}" aria-label="${l}" title="${l}" ${extra}>${ic(icn)}<span class="tl" aria-hidden="true">${n}</span></button>`;
    $('#main').innerHTML = `<div class="page fiche" id="fiche"><nav class="fnav" aria-label="${x('Fiches des composants', 'صفحات المكوّنات')}"><a class="btn" href="#composants">${ic('prev', 'flip')}${x('Tous les composants', 'كل المكوّنات')}</a></nav>
    <section class="card fhero"><div class="stage" id="stage" role="group" aria-label="${x('La pièce en 3D', 'القطعة بالأبعاد الثلاثة')}">${go ? `<div class="tools"><button type="button" class="txt" data-pz="go" aria-pressed="false">${esc(x(go[0], go[1]))}</button></div>` : ''}
      <div class="tools v">${btn('tour', 'turn', x('Tourner', 'دوّر'), x('Faire tourner la pièce', 'دوّر القطعة'), 'aria-pressed="false"')}${btn('loin', 'minus', x('Loin', 'أبعد'), x('Éloigner', 'إبعاد'))}${btn('pres', 'plus', x('Près', 'قرّب'), x('Rapprocher', 'تقريب'))}${btn('face', 'cube', x('De face', 'من الأمام'), x('Revenir à la vue de départ', 'العودة إلى المنظر الأول'))}</div></div>
      <div class="ftx"><h1>${html(nom(k), ar())}</h1><p class="lede">${html(role(k), ar())}</p><h2>${x('C’est quoi ?', 'ما هذه القطعة؟')}</h2><p>${M(p.q)}</p><h2>${x('Comment ça marche ?', 'كيف تعمل؟')}</h2><p>${M(p.h)}</p><button type="button" class="btn" data-pz="dis" data-pza="intro">${ic('voice')}${x('Écouter', 'استمع')}</button></div></section>
    <nav class="seg som" aria-label="${x('Dans cette fiche', 'في هذه الصفحة')}">${PARTIES.filter(z => z === 'outil' ? outil.length : z === 'activites' ? act : z !== 'sources').map(z => `<a href="#composant-${k}-${z}" data-pzs="${z}">${court[z] || H2[z]}</a>`).join('')}</nav>
    ${partie('pattes', H2.pattes, `<div class="duo"><div><div id="photo">${SC.photo(k, ar())}</div>${peu ? '' : symbole()}</div><div>${pattes()}${peu ? symbole() : ''}<div class="touch"><h3>${x('Au toucher', 'باللمس')}</h3><p>${M(p.t)}</p></div></div></div>`, 1)}
    ${outil.length ? partie('outil', H2.outil, outil.map(figure).join('')) : ''}
    ${partie('cours', H2.cours, `<div class="duo cours${cours.length ? '' : ' sans'}"><div>${p.c.map(c => `<p>${M(c)}</p>`).join('')}</div>${cours.length ? `<div class="figs">${cours.map(figure).join('')}</div>` : ''}<div>${p.f && p.f.length ? `<div class="fos" role="group" aria-label="${x('Formules', 'القوانين')}">${p.f.map(formule).join('')}</div>` : ''}${tableau(p.d)}</div></div>`, 1)}
    ${partie('brancher', H2.brancher, `<div class="duo${plan ? '' : ' seul'}"><div><ol class="etapes">${p.b.map(c => `<li>${M(c)}</li>`).join('')}</ol><div class="piege"><h3>${x('L’erreur à éviter', 'خطأ نتجنّبه')}</h3><p>${M(p.e)}</p></div></div>${plan ? `<div id="plan">${plan}</div>` : ''}</div>`, 1)}
    ${partie('quiz', H2.quiz, '<div class="quiz"></div><div id="fin" role="status"></div>')}
    ${act}
    ${partie('sources', H2.sources, `<ul class="srcs">${p.s.map(s => H.S[s]).filter(Boolean).map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer" lang="fr" dir="ltr">${esc(n)}</a></li>`).join('')}</ul>`)}
    <nav class="pnxs" aria-label="${x('Pièce suivante ou précédente', 'القطعة التالية أو السابقة')}">${av ? lien(av, 'av', x('Pièce précédente', 'القطعة السابقة'), 'prev') : '<span></span>'}${ap ? lien(ap, 'ap', x('Pièce suivante', 'القطعة التالية'), 'next', 1) : ''}</nav></div>`;
    G.forEach(dessine); questions(); en3d(); suis(); if (sec && !suite) return vers(sec);
    return false;
  }
  /* la vraie pièce en 3D : elle fait un tour, puis s'arrête face à toi */
  function en3d() {
    const M3 = root.HubSim.MODELS, o = Object.assign({ nu: 1 }, A.DEMO[t]), calme = A.disp().calm || root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = M3[t] ? new root.HubSim.Sim({ x: [t, [0, 0], o] }, []) : { parts: { x: { id: 'x', type: t, o, m: {}, terms: Object.keys(H.P[t].p) } }, wires: [], env: {}, t: 0, power: true, split: e => e.split('.') };
    const lab = { S, L: {}, partsDef: { x: [t, [0, 0]] }, demo: 1, dir: DIR[t] || [0.3, 0.6, 1], spin: calme ? 0 : Math.PI * 2, fiche: 1 }; A.pose(lab); A.mount($('#stage'), { click: p => { if (p && p.part) marche(); } }); const st = A.stage();
    if (st) { st.load(lab, A.lang()); if (!st.pz) { st.pz = 1; st.ctl.addEventListener('start', () => { const l = A.lab(); if (l && l.fiche && l.spin) tour(0); }); } } else { const n = $('#stage .nogl'), i = document.createElement('img'); i.src = `assets/img/pieces/${t}.webp`; i.alt = ''; i.className = 'pgl'; if (n) n.replaceWith(i); $$('#stage .tools').forEach(q => { q.hidden = true; }); }
    tour(lab.spin);
  }
  const tour = v => { const l = A.lab(), b = $('[data-pz="tour"]'); if (l && l.fiche) l.spin = v; if (b) b.setAttribute('aria-pressed', !!v); };
  const marche = () => { const b = $('[data-pz="go"]'), st = A.stage(), c = st && st.obj && st.obj.x; if (!b || !c) return; c.go = c.go ? 0 : 1; b.setAttribute('aria-pressed', !!c.go); if (t === 'buzzer') A.note(c.go ? 440 : 0, 900); };
  /* la partie qu'on lit est marquée dans la barre */
  function suis() {
    if (oeil) oeil.disconnect(); const n = $('.som'), marque = z => { $$('[data-pzs]', n).forEach(a => { if (a.dataset.pzs === z) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); const c = $('[aria-current]', n); if (c && n.scrollWidth > n.clientWidth) { const a = n.getBoundingClientRect(), b = c.getBoundingClientRect(); n.scrollLeft += b.left - a.left - (a.width - b.width) / 2; } };
    if (!root.IntersectionObserver) return; const dans = new Set(); oeil = new IntersectionObserver(E => { E.forEach(e => dans[e.isIntersecting ? 'add' : 'delete'](e.target.id.slice(2))); marque(PARTIES.find(z => dans.has(z))); }, { rootMargin: '-25% 0px -65% 0px' }); $$('.fiche .fs').forEach(s => oeil.observe(s));
  }
  /* va à une partie : le titre prend le focus, pour le lecteur d'écran et le clavier */
  function vers(z) {
    const s = z && $('#s-' + z), h = s && $('#h-' + z); if (!h) { scrollTo(0, 0); return false; }
    h.focus({ preventScroll: true }); s.scrollIntoView({ block: 'start' }); vise = z; return true;
  }
  /* ce que dit « Écouter » */
  function voix(z) {
    const p = H.P[t], a = ar(), o = [];
    if (z === 'intro') o.push(nom(t) + '.', plat(p.q), plat(p.h));
    if (z === 'pattes') { Object.values(p.p).forEach(v => o.push(`${v[a ? 1 : 0]} : ${v[a ? 3 : 2]}`)); o.push(x('Au toucher :', 'باللمس:'), plat(p.t)); }
    if (z === 'cours') { p.c.forEach(c => o.push(plat(c))); (p.f || []).forEach(f => o.push(plat(f[0]) + '.', plat(f[1]), x('Exemple :', 'مثال:'), plat(f[2]))); }
    if (z === 'brancher') { p.b.forEach(c => o.push(plat(c))); o.push(x('L’erreur à éviter :', 'خطأ نتجنّبه:'), plat(p.e)); }
    return o.join(' ');
  }

  return {
    page(h, avant, suite) {
      const l = /^composants(?:-(\w+))?$/.exec(h), q = /^composant-([a-z0-9]+)(?:-(\w+))?$/.exec(h); if (l || !q) return liste(l ? l[1] : undefined, /^composant-/.test(avant || '')); return fiche(q[1], q[2], suite);
    },
    act(b) {
      const d = b.dataset, st = A.stage();
      if (d.fg !== undefined && G[+d.fg]) { const g = G[+d.fg], c = g.f.c[+d.fc]; change(g, c, c[0] === 's' ? c[4][+d.fv][0] : c[0] === 'p' ? +d.fv : 1); return true; }
      if (d.pzs && location.hash === b.getAttribute('href')) { vers(d.pzs); return true; }
      if (!d.pz) return false;
      if (d.pz === 'dis') A.say(voix(d.pza)); else if (d.pz === 'go') marche(); else if (d.pz === 'tour') tour(A.lab() && A.lab().spin ? 0 : Infinity);
      else if (d.pz === 'rep') { Q[+d.pza] = +d.pzb; questions(); const f = $$('#s-quiz fieldset')[+d.pza], n = $(`[data-pzb="${d.pzb}"]`, f); (n.disabled ? $('.good[tabindex]', f) : n).focus(); }
      else if (st) { if (d.pz === 'loin') st.zoom(1.22); else if (d.pz === 'pres') st.zoom(0.82); else { tour(0); st.world.rotation.y = 0; st.touched = false; st.fit(); } }
      return true;
    },
    input(e) { const g = G[+e.dataset.fg]; if (g) change(g, g.f.c[+e.dataset.fc], +e.value); },
    /* un pas de rotation, demandé par l'horloge du Hub */
    tourne(dt) { const l = A.lab(), w = A.stage().world; if (!l.spin) return; const d = Math.min(l.spin, dt * 0.35); w.rotation.y += d; l.spin -= d; if (l.spin < 1e-4) tour(0); },
    /* les polices viennent d'arriver : la largeur des noms change */
    polices() { if (!t || !$('#fiche')) return; $('#photo').innerHTML = SC.photo(t, ar()); const p = $('#plan'); if (p) p.innerHTML = SC.branche(t, ar()); G.forEach(dessine); if (vise) vers(vise); },
    lire: () => t && $('#fiche') ? `${voix('intro')} ${voix('cours')}`.slice(0, 1800) : '',
    /* recherche : le nom d'une pièce, puis le nom d'une de ses pattes (« anode ») */
    cherche(k, n) { const a = ordre.filter(q => n(C[q][0] + ' ' + C[q][1]).includes(k)), b = k.length < 4 ? [] : ordre.filter(q => !a.includes(q) && Object.values(H.P[q].p).some(v => n(v[0] + ' ' + v[1]).includes(k))); return [...a, ...b]; },
    ordre
  };
}

const api = { Pieces, ind, html, depart, visible, melange, OUTILS, EN_TETE, NOMS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HubPieces = api;
})(typeof window !== 'undefined' ? window : globalThis);

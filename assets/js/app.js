/* Hub STEM4ALL · application : accueil, Fondamentaux, SignoBot, composants, leçon · by TunBraille · Project STEM4ALL */
(function () {
'use strict';
const HUB = window.HUB, F = window.HUB_FICHES, { C, FAM, term } = window.HUB_COMP, { Lab, COLORS } = window.HubLab, U = HUB.U;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
let lang = 'ar'; try { const l = localStorage.getItem('arduinolab-lang'); if (l === 'fr' || l === 'ar') lang = l; } catch (e) {}
const x = HUB.x = (fr, ar) => lang === 'ar' ? ar : fr, lx = a => Array.isArray(a) ? a[lang === 'ar' ? 1 : 0] : a;
const prog = store.get('stem4all-fond', {}), oldSB = store.get('stem4all-progress', null);
if (oldSB) { Object.keys(oldSB).forEach(k => { const n = /^sb-(\d+)$/.exec(k); if (n) prog['SB-' + n[1].padStart(2, '0')] = { q: 1 }; }); store.set('stem4all-fond', prog); try { localStorage.removeItem('stem4all-progress'); } catch (e) {} }
const IC = {
  home: '<path d="M3 11 12 3l9 8M5 9.5V20h5v-6h4v6h5V9.5"/>', book: '<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2Zm0 0v14"/>', bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M1.5 13v3M22.5 13v3"/>', chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', voice: '<path d="M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9H4ZM17 9.5l5 5M22 9.5l-5 5"/>', eye: '<circle cx="12" cy="4.5" r="1.8"/><path d="M4.5 8.5 12 10l7.5-1.5M12 10v4.5M12 14.5 8.8 21M12 14.5l3.2 6.5"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', folder: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6Z"/>', down: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', share: '<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="m8.4 10.8 6.8-4M8.4 13.2l6.8 4"/>', big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  board: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M8 12h8M8 15h8"/><circle cx="6" cy="8" r=".8"/><circle cx="18" cy="8" r=".8"/>', bolt: '<path d="M13 2 5 13.5h6L10 22l9-12h-6.5L13 2Z"/>', wifi: '<path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.6 8.6 0 0 1 12 0M9 16.4a4.2 4.2 0 0 1 6 0"/><circle cx="12" cy="19.4" r=".6"/>', car: '<path d="M4 15V9.5L7 5h9l4 4.5V15"/><path d="M4 11h16"/><circle cx="7.5" cy="16.5" r="2.4"/><circle cx="16.5" cy="16.5" r="2.4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.1.9-1.1 1.6v.4M12 17h.01"/>', eye2: '<path d="M3 8h11v9H3zM14 11l6-3v9l-6-3"/>', next: '<path d="m9 5 7 7-7 7"/>', prev: '<path d="m15 5-7 7 7 7"/>', power: '<path d="M12 3v8M6.5 6.5a8 8 0 1 0 11 0"/>', reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', top: '<rect x="5" y="5" width="14" height="14" rx="2"/><circle cx="12" cy="12" r="2"/>', cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 4.5 8-4.5M12 12v9"/>', say: '<path d="M4 5h16v11H9l-5 4V5ZM8 9h8M8 12h5"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', play: '<path d="M8 5.5v13l11-6.5-11-6.5Z"/>', turn: '<path d="M19 12a7 7 0 1 1-2.5-5.4M17 2.5v4.6h-4.6"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;

/* ---------------------------------------------------------------- textes de l'interface */
const MODS = {
  M1: { s: ['Électronique', 'إلكترونيات'], t: ['Électronique de base', 'الإلكترونيات الأساسية'], d: ['Courant, résistance, LED, condensateur, transistor, puces logiques.', 'التيار والمقاومة وLED والمكثّف والترانزستور والبوابات المنطقية.'], n: ['Découverte', 'اكتشاف'], m: 40 },
  M2: { s: ['Arduino', 'Arduino'], t: ['Programmer avec Arduino', 'البرمجة بـ Arduino'], d: ['Entrées, sorties, capteurs, son et moteurs, avec du vrai code.', 'مداخل ومخارج وحسّاسات وصوت ومحرّكات ببرامج حقيقية.'], n: ['Initiation', 'تمهيد'], m: 45 },
  M3: { s: ['ESP32', 'ESP32'], t: ['Objets connectés avec ESP32', 'الأشياء المتّصلة بـ ESP32'], d: ['Wi-Fi, Bluetooth, écrans, radar, serrure, suiveur solaire.', 'Wi-Fi وBluetooth وشاشات ورادار وقفل ومتتبّع شمس.'], n: ['Intermédiaire', 'متوسّط'], m: 60 },
  M4: { s: ['Robotique', 'روبوتات'], t: ['Laboratoire robotique', 'مختبر الروبوتات'], d: ['Huit cartes, des cartes qui se parlent, et un robot à deux roues.', 'ثماني بطاقات، وبطاقات تتحدّث، وروبوت بعجلتين.'], n: ['Intermédiaire', 'متوسّط'], m: 60 },
  M5: { s: ['Rover', 'العربة'], t: ['Rover NOQTA', 'عربة NOQTA'], d: ['Monte un vrai petit robot pièce par pièce, câble‑le, puis conduis‑le dans l’arène.', 'ركّب روبوتاً صغيراً حقيقياً قطعة قطعة، ووصّله، ثم قده في الساحة.'], n: ['Projet', 'مشروع'], m: 30 }
};
MODS.SB = { s: ['SignoBot', 'SignoBot'], t: ['SignoBot', 'SignoBot'], d: ['La carte SignoBoard : 15 modules, chacun avec sa lettre et son dessin. Câble, programme, regarde le résultat.', 'لوحة SignoBoard: ‏15 وحدة، لكل منها حرف ورسم. وصّل، برمج، وشاهد النتيجة.'], n: ['Initiation', 'تمهيد'], m: 20 };
const FONDS = ['M1', 'M2', 'M3', 'M4', 'M5'];
const mod = id => id.slice(0, 2), inMod = m => HUB.order.filter(i => mod(i) === m), num = id => inMod(mod(id)).indexOf(id) + 1, title = id => /^P-/.test(id) ? esc(F[id].t) : lang === 'ar' ? HUB.L[id].a.t : F[id].t, isDone = id => !!(prog[id] && prog[id].q);
const doneIn = m => inMod(m).filter(isDone).length, sbDone = () => doneIn('SB');
const href = id => `#${id}`;

/* ---------------------------------------------------------------- établi partagé entre les pages */
let stage = null, noGL = false, lab = null, cur = null, speed = 1, ui = {}, last = 0, view = '';
function mount(el, on) {
  if (noGL) return nogl(el);
  if (!stage) { try { stage = window.HubStage ? new window.HubStage(el, {}) : null; } catch (e) { stage = null; } if (!stage) { noGL = true; return nogl(el); } }
  else { stage.el = el; stage.dk = null; el.prepend(stage.r.domElement); if (mount.ro) mount.ro.disconnect(); }
  mount.ro = new ResizeObserver(() => stage.resize()); mount.ro.observe(el); stage.on = on || {}; stage.resize();
}
const nogl = el => { const d = document.createElement('div'); d.className = 'nogl'; d.innerHTML = `<b>${x('La 3D n’est pas disponible sur cet appareil.', 'العرض ثلاثي الأبعاد غير متوفّر على هذا الجهاز.')}</b><span>${x('La simulation, le câblage, le code et le quiz fonctionnent quand même.', 'المحاكاة والتوصيل والبرنامج والاختبار تعمل رغم ذلك.')}</span>`; el.append(d); };

/* ---------------------------------------------------------------- cadre */
/* marque : la lettre h en braille (points 1, 2 et 5) sur le bleu du Hub */
const MARK = '<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9"/><circle class="on" cx="12" cy="9" r="2.6"/><circle class="on" cx="12" cy="16" r="2.6"/><circle class="off" cx="12" cy="23" r="2.2"/><circle class="off" cx="20" cy="9" r="2.2"/><circle class="on" cx="20" cy="16" r="2.6"/><circle class="off" cx="20" cy="23" r="2.2"/></svg>';
function shell() {
  const h = document.documentElement; h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr'; AC.apply();
  $('.skip').textContent = x('Aller au contenu', 'انتقل إلى المحتوى');
  $('#top').innerHTML = `<a class="brand" href="#accueil">${MARK}<span class="bt"><b dir="ltr">Hub STEM4ALL</b><span>${x('Apprendre la robotique en 3D', 'تعلّم الروبوتات بالأبعاد الثلاثة')}</span></span></a><span class="credit" dir="ltr"><b>by TunBraille</b><span>Project STEM4ALL</span></span>
  <nav class="seg nav" aria-label="${x('Navigation principale', 'القائمة الرئيسية')}"><a href="#accueil" data-r="home">${x('Accueil', 'الرئيسية')}</a><a href="#fondamentaux" data-r="fond">${x('Fondamentaux', 'الأساسيات')}</a><a href="#signobot" data-r="sb">SignoBot</a><a href="#atelier" data-r="atl">${x('Atelier libre', 'الورشة الحرّة')}</a><a href="#composants" data-r="comp">${x('Composants', 'المكوّنات')}</a></nav>
  <div class="search" role="search">${ic('search')}<input id="q" type="search" autocomplete="off" aria-label="${x('Rechercher une activité ou un composant', 'ابحث عن نشاط أو مكوّن')}" placeholder="${x('Rechercher…', 'ابحث…')}"><ul class="results" id="res" hidden></ul></div>
  <button class="btn ic" id="help" aria-label="${x('Comment ça marche', 'كيف يعمل')}" title="${x('Comment ça marche', 'كيف يعمل')}">${ic('help')}</button><button class="btn ic" id="read" aria-label="${x('Lire à voix haute', 'اقرأ بصوت عالٍ')}" title="${x('Lire à voix haute', 'اقرأ بصوت عالٍ')}">${ic('voice')}</button>
  <div class="seg" role="group" aria-label="${x('Langue', 'اللغة')}"><button data-lang="ar" lang="ar" aria-pressed="${lang === 'ar'}">عربي</button><button data-lang="fr" lang="fr" aria-pressed="${lang === 'fr'}">FR</button></div>`;
  AC.shell();
  $('#foot').innerHTML = `<b dir="ltr">by TunBraille · Project STEM4ALL</b><span>${x('Hub numérique : activités, simulations 3D et programmes', 'المنصّة الرقمية: أنشطة ومحاكاة ثلاثية الأبعاد وبرامج')}</span><a href="#educateur">${x('Espace éducateur', 'فضاء المربّي')}</a>`;
}
const nav = r => { view = r; const k = /^M\d$/.test(r) ? 'fond' : r === 'SB' ? 'sb' : r; $$('#top [data-r]').forEach(a => { if (a.dataset.r === k) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); };
const setTitle = t => { document.title = `${t} · Hub STEM4ALL`; };
const bar = (a, b) => `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}" aria-label="${x('Progression', 'التقدّم')}"><i style="width:${b ? a / b * 100 : 0}%"></i></div>`;
/* cartes d'activité, comme dans l'atelier SignoBot */
const ACC = { M1: '#B45309', M2: '#0F766E', M3: '#6D28D9', M4: '#15803D', M5: '#B91C1C', SB: '#1456A6' }, MIC = { M1: 'bolt', M2: 'chip', M3: 'wifi', M4: 'bot', M5: 'car', SB: 'board' };
const BOARDS = window.HubSim.BOARDS, subOf = id => { const q = HUB.L[id], v = q.va ? q.va.v[q.va.d] : q; if (q.sbw) return [...new Set(q.sbw.map(([, k]) => k.split('.')[0]))].map(c => lx(window.HubSB.MODS[c].slice(0, 2))).join(' · '); if (q.rv) return { find: x('Explorer', 'استكشاف'), build: x('Montage', 'تركيب'), wire: x('Câblage', 'توصيل'), drive: x('Conduite', 'قيادة') }[q.rv]; const t = [...new Set(Object.values(v.p).map(p => p[0]))], n = t.filter(k => !['battery', 'res', 'phone', 'sun', 'deco', 'switch', 'psu12'].includes(k) && !BOARDS[k]), b = t.filter(k => BOARDS[k]); return (n.length ? n : b.length ? b : t).slice(0, 3).map(k => x(C[k][0], C[k][1])).join(' · '); };
/* en arabe, « 3,3 V » garde son sens de lecture dans un titre */
const sens = s => lang === 'ar' && !/[<&]/.test(s) ? window.HubSchemas.iso(s) : s;
const lcard = (id, now) => `<a class="lcard" href="${href(id)}" style="--acc:${ACC[mod(id)]}"${now ? ' aria-current="page"' : ''}><span class="lico" aria-hidden="true">${ic(MIC[mod(id)])}</span><span class="lt"><i>${x('Activité', 'النشاط')} ${num(id)}</i><b>${sens(title(id))}</b><small>${sens(subOf(id))}</small></span>${isDone(id) ? `<span class="lok">${ic('check')}<span class="sr">${x('terminée', 'مكتمل')}</span></span>` : ''}</a>`;
const modbar = m => { const n = inMod(m).length, d = doneIn(m); return `<div class="track"><nav class="seg" aria-label="${x('Modules', 'الوحدات')}">${(m === 'SB' ? ['SB'] : FONDS).map(k => `<a href="#${k === 'SB' ? 'signobot' : k}"${k === m ? ' aria-current="true"' : ''}>${lx(MODS[k].s)}</a>`).join('')}</nav><span id="trk">${x(`${d} / ${n} activités validées`, `${d} / ${n} أنشطة مكتملة`)}</span>${bar(d, n)}</div>`; };
/* titre en braille, quand chaque signe a son équivalent */
const BR = { a: '⠁', b: '⠃', c: '⠉', d: '⠙', e: '⠑', f: '⠋', g: '⠛', h: '⠓', i: '⠊', j: '⠚', k: '⠅', l: '⠇', m: '⠍', n: '⠝', o: '⠕', p: '⠏', q: '⠟', r: '⠗', s: '⠎', t: '⠞', u: '⠥', v: '⠧', w: '⠺', x: '⠭', y: '⠽', z: '⠵', 'é': '⠿', 'è': '⠮', 'à': '⠷', 'ç': '⠯', 'ê': '⠣', 'ù': '⠾', 'â': '⠡', 'î': '⠩', 'ô': '⠹', 'û': '⠱', ' ': '⠀', "'": '⠄', '’': '⠄', '-': '⠤' };
const braille = t => { const q = t.replace(/\s*\(.*/, '').toLowerCase(); return [...q].every(c => BR[c]) ? [...q].map(c => BR[c]).join('') : ''; };
/* la pastille du module ouvert reste visible quand la rangée défile */
const mid = () => { const c = $('.track [aria-current]'); if (c) { const p = c.parentElement, a = p.getBoundingClientRect(), b = c.getBoundingClientRect(); p.scrollLeft += b.left - a.left - (a.width - b.width) / 2; } };
const firstTodo = () => HUB.order.find(i => !isDone(i)) || HUB.order[0];

/* ---------------------------------------------------------------- pages */
/* le projet robot a sa grande carte, avec son image, sur l'accueil et à la fin de SignoBot */
const carteRobot = () => { const d = doneIn('M5'), n = inMod('M5').length; return `<section class="card projrob" aria-labelledby="h-rob"><div class="tx"><h2 id="h-rob">${x('Projet robot : le rover NOQTA', 'مشروع الروبوت: عربة NOQTA')}</h2><p>${lx(MODS.M5.d)}</p>${bar(d, n)}<div class="meta"><span>${x(`${d} sur ${n} activités`, `${d} من ${n} نشاطاً`)}</span></div><a class="btn pri" href="#M5">${x('Ouvrir le projet robot', 'افتح مشروع الروبوت')} ${ic('next', 'flip')}</a></div><div class="im"><img src="assets/img/noqta.webp" width="832" height="588" alt="${x('Robot à deux roues, avec un capteur à ultrasons à l’avant et quatre piles à l’arrière', 'روبوت بعجلتين، في مقدّمته حسّاس فوق صوتي وفي مؤخّرته أربع بطاريات')}" loading="lazy" decoding="async"></div></section>`; };
function home() {
  nav('home'); setTitle(x('Accueil', 'الرئيسية')); const fids = HUB.order.filter(i => mod(i) !== 'SB'), tot = fids.length, d = fids.filter(isDone).length, go = prog.last && HUB.L[prog.last] ? prog.last : firstTodo();
  const steps = GTX.map(([h], n) => `<li><span class="n" aria-hidden="true">${n + 1}</span><b>${lx(h)}</b><span>${lx(HOW[n])}</span></li>`).join(''), sbn = inMod('SB').length;
  const path = (icn, acc, h, p, a, b, link, btn) => `<article class="card part path" style="--acc:${acc}"><span class="lico" aria-hidden="true">${ic(icn)}</span><h2>${h}</h2><p>${p}</p>${b ? `${bar(a, b)}<div class="meta"><span>${x(`${a} sur ${b} activités`, `${a} من ${b} نشاطاً`)}</span></div>` : ''}<a class="btn pri" href="${link}">${btn} ${ic('next', 'flip')}</a></article>`;
  $('#main').innerHTML = `<div class="page"><section class="hero"><div class="tx"><h1>${x('Apprends la robotique en la faisant marcher', 'تعلّم الروبوتات بتشغيلها')}</h1><p>${x('Câble, programme et teste chaque montage en 3D, sans matériel. Essaie : appuie sur le bouton rouge.', 'وصّل وبرمج وجرّب كل تركيب بالأبعاد الثلاثة، دون معدّات. جرّب: اضغط الزر الأحمر.')}</p><div class="cta"><a class="btn pri lg" href="${href(go)}">${d || prog.last ? x('Continuer', 'تابع') : x('Commencer', 'ابدأ')} ${ic('next', 'flip')}</a><button class="btn lg" data-gd="0">${ic('help')}${x('Comment ça marche', 'كيف يعمل')}</button></div>${prog.last && HUB.L[prog.last] ? `<p class="calm">${x('Tu reprends :', 'تواصل:')} ${title(prog.last)}</p>` : ''}</div>
  <div class="stage" id="stage"><div class="tools v"><button class="txt" id="hb">${x('Appuyer', 'اضغط')}</button></div></div></section>
  <section aria-labelledby="h-how"><h2 id="h-how" class="sr">${x('Comment ça marche', 'كيف يعمل')}</h2><ol class="how">${steps}</ol></section>
  <section class="paths" aria-label="${x('Par où commencer', 'من أين تبدأ')}">${path('book', '#1456A6', x('Fondamentaux', 'الأساسيات'), x('Du premier circuit au rover, en 5 parties.', 'من أول دارة إلى العربة، في 5 أجزاء.'), d, tot, '#fondamentaux', x('Voir les parties', 'شاهد الأجزاء'))}
  ${path('board', '#0F766E', 'SignoBot', x('La carte SignoBoard : 15 modules à câbler et à programmer.', 'لوحة SignoBoard: ‏15 وحدة توصّلها وتبرمجها.'), sbDone(), sbn, '#signobot', x('Ouvrir SignoBot', 'افتح SignoBot'))}
  ${path('plus', '#6D28D9', x('Atelier libre', 'الورشة الحرّة'), x('Invente ton projet avec les pièces de ton choix.', 'ابتكر مشروعك بالقطع التي تختارها.'), 0, 0, '#atelier', x('Créer un projet', 'أنشئ مشروعاً'))}</section>
  ${carteRobot()}
  <p class="lead">${x('Éducateur ? Règle les activités de ta classe dans', 'مربٍّ؟ اضبط أنشطة قسمك في')} <a href="#educateur">${x('l’espace éducateur', 'فضاء المربّي')}</a>.</p></div>`;
  lab = new Lab(HUB, F, 'M1-A09'); cur = null; ui = {}; const p = lab.S.parts.s, press = on => { p.down = on ? 1 : 0; $('#hb').setAttribute('aria-pressed', !!on); }; mount($('#stage'), { press: (h, on) => press(on) }); if (stage) stage.load(lab, lang); hold($('#hb'), press);
}
const modCard = m => { const n = inMod(m).length, d = doneIn(m); return `<a class="card mod" href="#${m}"><span class="lico" style="--acc:${ACC[m]}" aria-hidden="true">${ic(MIC[m])}</span><h3>${lx(MODS[m].t)}</h3><p>${lx(MODS[m].d)}</p>${bar(d, n)}<div class="meta"><span>${lx(MODS[m].n)}</span><span>${x(`${d} sur ${n}`, `${d} من ${n}`)}</span></div></a>`; };
const actList = (m, a, b) => `<div class="lessons grid">${inMod(m).slice(a || 0, b || 99).map(i => lcard(i)).join('')}</div>`;
const partList = m => HUB.parts[m] ? HUB.parts[m].map(p => `<section class="grp"><h2>${lx(p.t)}</h2><p class="lead">${lx(p.d)}</p><div class="lessons grid">${p.a.map(i => lcard(i)).join('')}</div></section>`).join('') : actList(m);
function fond() {
  nav('fond'); setTitle(x('Fondamentaux', 'الأساسيات')); off();
  $('#main').innerHTML = `<div class="page"><div class="sec-h"><div><h1>${x('Fondamentaux', 'الأساسيات')}</h1><p>${x('Du premier circuit au rover. Suis l’ordre, ou ouvre directement ce qui t’intéresse.', 'من أول دارة إلى العربة. اتبع الترتيب أو افتح مباشرة ما يهمّك.')}</p></div></div><div class="mods">${FONDS.map(modCard).join('')}</div>${FONDS.map(m => `<section class="grp"><h2>${lx(MODS[m].t)}</h2>${actList(m)}</section>`).join('')}</div>`;
}
/* page du rover : le modèle terminé tourne au-dessus des deux parcours */
function roverPage() {
  const m = 'M5', n = inMod(m), t = n.find(i => !isDone(i)) || n[0]; nav(m); setTitle(lx(MODS[m].t));
  $('#main').innerHTML = `<div class="page">${modbar(m)}<section class="hero"><div class="tx"><h1>${lx(MODS[m].t)}</h1><p>${lx(MODS[m].d)}</p><a class="btn acc lg" href="${href(t)}">${doneIn(m) ? x('Continuer', 'تابع') : x('Commencer', 'ابدأ')} ${ic('next', 'flip')}</a></div><div class="stage" id="stage"></div></section>
  <section class="grp"><h2>${x('Construire', 'التركيب')}</h2><p class="lead">${x('Chaque pièce se pose d’un geste, dans l’ordre d’un vrai montage.', 'كل قطعة توضع بحركة، بترتيب التركيب الحقيقي.')}</p>${actList(m, 0, 6)}</section><section class="grp"><h2>${x('Conduire', 'القيادة')}</h2><p class="lead">${x('Le programme tourne dans la carte du rover. Une mission par activité.', 'يعمل البرنامج داخل بطاقة العربة. مهمّة لكل نشاط.')}</p>${actList(m, 6)}</section></div>`;
  lab = new Lab(HUB, F, 'M5-A01'); lab.demo = 1; cur = null; ui = {}; mount($('#stage')); if (stage) stage.load(lab, lang);
}
function modPage(m) {
  if (m === 'M5') return roverPage();
  if (!MODS[m]) return fond(); nav(m); setTitle(lx(MODS[m].t)); off(); const n = inMod(m), t = n.find(i => !isDone(i)) || n[0];
  $('#main').innerHTML = `<div class="page">${modbar(m)}<div class="sec-h"><div><h1>${lx(MODS[m].t)}</h1><p>${lx(MODS[m].d)}</p></div><a class="btn pri" href="${href(t)}">${doneIn(m) ? x('Continuer', 'تابع') : x('Commencer', 'ابدأ')} ${ic('next', 'flip')}</a></div>${partList(m)}</div>`;
}
function signobot() {
  const m = 'SB', n = inMod(m), t = n.find(i => !isDone(i)) || n[0]; nav('sb'); setTitle('SignoBot'); off();
  $('#main').innerHTML = `<div class="page">${modbar(m)}<section class="hero"><div class="tx"><h1>SignoBot</h1><p>${lx(MODS[m].d)}</p><a class="btn acc lg" href="${href(t)}">${doneIn(m) ? x('Continuer', 'تابع') : x('Commencer', 'ابدأ')} ${ic('next', 'flip')}</a></div><div class="stage" id="stage"></div></section>${partList(m)}${carteRobot()}</div>`;
  lab = new Lab(HUB, F, 'SB-04'); lab.demo = 1; cur = null; ui = {}; mount($('#stage')); if (stage) stage.load(lab, lang);
}
/* composants : réglages de la pièce montrée seule en 3D ; les pages sont dans pieces.js */
const DEMO = { battery: { n: 2 }, res: { r: 220 }, led: { c: 'red' }, cap: { c: 1e-4 }, meter: { m: 'V' }, pot: { x: 0.5 }, potmod: { x: 0.5 }, gate: { g: 'and', n: '74HC08' }, ledmod: { c: 'green' }, motor: { fan: 1 } };
const usedIn = t => HUB.order.filter(i => { const L = HUB.L[i], v = L.va ? L.va.v : [L]; return v.some(q => Object.values(q.p || {}).some(p => p[0] === t)); });
function off() { lab = null; cur = null; ui = {}; beep(0); PG.drop(); }

/* ---------------------------------------------------------------- leçon */
let sound = store.get('stem4all-son', false), logs = '', quizA = {}, tab = 'a', scopeD = [];
const bench = () => HUB.L[cur].rv && HUB.L[cur].rv !== 'drive', arena = () => HUB.L[cur].rv === 'drive';
const L = () => HUB.L[cur], hasCode = () => !!F[cur].c.length, own = () => /^P-/.test(cur || '');
function lesson(id, keep) {
  const pj = /^P-/.test(id); if (pj ? !LB.open(id) : !HUB.L[id]) return pj ? (off(), nav('atl'), LB.page()) : home(); const m = pj ? '' : mod(id), all = pj ? [] : inMod(m), k = all.indexOf(id), same = cur === id && keep;
  nav(pj ? 'atl' : m); cur = id; setTitle(pj ? F[id].t : title(id)); if (!pj) { prog.last = id; store.set('stem4all-fond', prog); } PG.enter(id, same);
  if (!same) { beep(0); logs = ''; quizA = {}; tab = pj ? (LB.get(id).m || LB.get(id).p.length ? 'p' : 'e') : bench() ? 'b' : 'a'; speed = 1; newLab(); }
  const o = L();
  const pins = [...new Set(lab.S.wires.flatMap(w => [w.a, w.b]).map(e => lab.S.split(e)).filter(([q, t]) => lab.S.parts[q].m.mcu && !/^(GND\d?|5V|3V3|VIN)$/.test(t)).map(e => e[1]))];
  $('#main').innerHTML = `<div class="les${PG.big() ? ' big' : ''}">${pj ? `<div class="track"><a class="btn" href="#atelier">${ic('prev', 'flip')}${x('Mes projets', 'مشاريعي')}</a></div>` : `${modbar(m)}<nav class="lessons" id="strip" aria-label="${x('Activités du module', 'أنشطة الوحدة')}">${all.map(q => lcard(q, q === id)).join('')}</nav>`}<div class="layout"><div class="bench">
  <div class="sw3"><section class="stage" id="stage" aria-label="${x('Atelier 3D', 'الورشة ثلاثية الأبعاد')}"><div class="tools">${tb('id="t-say"', 'say', x('Décrire', 'صِف'), x('Décrire le montage à voix haute', 'صف التركيب بصوت عالٍ'))}${o.snd ? `<button id="t-snd"></button>` : ''}<button id="t-spd" class="txt"></button>${tb('id="t-rst"', 'reset', x('Rejouer', 'أعد'), x('Remettre le montage à zéro', 'أعد التركيب إلى البداية'))}<button id="t-pow"></button></div>
  <div class="tools v">${arena() ? tb('data-v="cam" aria-pressed="true"', 'eye2', x('Suivre', 'تتبّع'), x('La caméra suit le rover', 'الكاميرا تتبع العربة')) : ''}${tb('data-v="turn"', 'turn', x('Tourner', 'دوّر'), x('Tourner la vue', 'دوّر المنظر'))}${tb('data-v="out"', 'minus', x('Loin', 'أبعد'), x('Éloigner', 'إبعاد'))}${tb('data-v="in"', 'plus', x('Près', 'قرّب'), x('Rapprocher', 'تقريب'))}${tb('data-v="top"', 'top', x('Dessus', 'من فوق'), x('Vue de dessus', 'منظر علوي'))}${tb('data-v="fit"', 'cube', x('Tout voir', 'الكل'), x('Voir tout le montage', 'عرض التركيب كاملاً'))}</div><div class="tip" id="tip" hidden></div><div class="alert" id="alert" role="status" hidden></div></section><div class="reads" id="reads"></div></div>
  <section class="dock" aria-label="${x('Réglages', 'الإعدادات')}"><div class="inst"><div class="inst-h"><h2>${o.rv ? (arena() ? x('Mission', 'المهمّة') : x('Montage', 'التركيب')) : x('Commandes', 'أدوات التحكّم')}</h2></div><div class="ctls" id="ctls"></div></div>${o.s ? `<details class="inst scope"${ui.scope ? ' open' : ''}><summary class="inst-h"><h2>${x('Pour aller plus loin : les courbes', 'للتعمّق: المنحنيات')}</h2>${ic('next', 'chev')}</summary><div class="lg">${o.s.map((s, i) => `<span><i style="background:${SC[i]}"></i>${esc(sl(s[1]))}</span>`).join('')}</div><canvas id="scope" role="img" aria-label="${x('Courbe des tensions dans le temps', 'منحنى الجهود عبر الزمن')}"></canvas></details>` : ''}${arena() ? `<div class="card rm"><canvas id="rmap" role="img" aria-label="${x('Plan de l’arène', 'مخطّط الساحة')}"></canvas></div>` : ''}</section></div>
  <aside class="sheet"><div class="sheet-h">${pj ? `<h1 class="sr">${title(id)}</h1><label class="eyebrow" for="pname">${x('Atelier libre · nom du projet', 'الورشة الحرّة · اسم المشروع')}</label><input id="pname" class="pname" maxlength="60" value="${title(id)}" dir="auto">` : `<h1>${title(id)}</h1><p class="lede">${lang === 'ar' ? o.a.i : F[id].i}</p><div class="chipz"><span class="chip">${lx(MODS[m].s)} · ${x('activité', 'النشاط')} ${k + 1}</span><span class="chip">${lx(MODS[m].n)}</span><span class="chip">≈ ${x(`${MODS[m].m} min`, `${MODS[m].m} دقيقة`)}</span>${pins.length ? `<span class="chip pins">${x('Broches', 'المنافذ')} ${pins.slice(0, 5).join(' · ')}${pins.length > 5 ? ' …' : ''}</span>` : ''}</div>`}</div><div class="tabs" role="tablist" aria-label="${x('Étapes de l’activité', 'مراحل النشاط')}">${TABS().map(tabBtn).join('')}</div>${TABS().map(([t]) => `<div class="tab ${t === 'p' ? 'prog' : ''}" role="tabpanel" id="tp-${t}" aria-labelledby="tb-${t}" tabindex="0"></div>`).join('')}<div class="stepnav" id="stepnav"></div></aside></div></div>`;
  if (!pj) { const st = $('#strip'), c = $('[aria-current]', st), a = st.getBoundingClientRect(), b = c.getBoundingClientRect(); st.scrollLeft += b.left - a.left - (a.width - b.width) / 2; }
  mount($('#stage'), { press: pressPart, click: clickPart, hover }); if (stage) stage.load(lab, lang, false);
  if (o.rv) { if (!same) RU.open(); const c = $('#rmap'); if (c) { c.style.cursor = o.edit ? 'pointer' : ''; c.addEventListener('click', RU.mapClick); } }
  controls(); reads(); panes(); showTab(tab); tools(); placeHead();
  const sc = $('.scope'); if (sc) sc.addEventListener('toggle', () => { ui.scope = sc.open; });
}
/* sur téléphone, le titre et la consigne passent avant l'atelier 3D */
const MQ = matchMedia('(max-width: 980px)'), placeHead = () => { const h = $('.sheet-h'), s = $('.sheet'), l = $('.layout'); if (!h || !s || !l) return; if (MQ.matches) { if (h.parentElement === s) l.before(h); } else if (h.parentElement !== s) s.prepend(h); };
MQ.addEventListener('change', placeHead);
const SC = ['#D8433A', '#3B7BE0', '#2E9E57'], SLA = { 'V condensateur': 'جهد المكثّف', 'Condensateur': 'المكثّف', 'Sortie': 'الخرج', 'V milieu': 'جهد الوسط', 'Base Q1': 'قاعدة Q1', 'Base Q2': 'قاعدة Q2', 'D2 (bouton)': 'D2 (الزر)', 'D13 (LED)': 'D13 (LED)', 'D9 (moyenne)': 'D9 (المعدّل)', 'D6 (moyenne)': 'D6 (المعدّل)', G: 'يسار', D: 'يمين' }, SLF = { G: 'Gauche', D: 'Droit' }, sl = s => lang === 'ar' ? SLA[s] || s : SLF[s] || s;
const TABS = () => own() ? [['e', x('Monter', 'أركّب')], ['p', x('Programmer', 'أبرمج')], ...(lab.S.wires.length ? [['w', x('Câbler', 'أوصّل')]] : [])] : bench() ? [['b', RU.tabs()], ['a', x('Comprendre', 'أفهم')], ['q', x('Quiz', 'أختبر')]] : [['a', x('Comprendre', 'أفهم')], ...(lab.S.wires.some(w => w.c !== '-') ? [['w', x('Câbler', 'أوصّل')]] : []), hasCode() ? ['p', x('Programmer', 'أبرمج')] : ['m', x('Calculer', 'أحسب')], ['q', x('Quiz', 'أختبر')]];
/* une étape = un onglet numéroté ; « Étape suivante » en bas de chaque étape, « Activité suivante » après la dernière */
const tabBtn = ([t, n], i, a) => `<button role="tab" id="tb-${t}" aria-controls="tp-${t}" data-t="${t}"><span class="stp" aria-hidden="true">${i + 1}</span>${n}<span class="sr">, ${x('étape', 'الخطوة')} ${i + 1} / ${a.length}</span></button>`;
function stepNav(t) {
  const el = $('#stepnav'); if (!el) return; const a = TABS(), i = a.findIndex(q => q[0] === t), nx = a[i + 1];
  if (nx) { el.innerHTML = `<button class="btn pri" data-t="${nx[0]}" data-up>${x('Étape suivante', 'الخطوة التالية')} : ${nx[1]} ${ic('next', 'flip')}</button>`; return; }
  const all = own() ? [] : inMod(mod(cur)), nid = all[all.indexOf(cur) + 1]; el.innerHTML = nid ? `<a class="btn" href="${href(nid)}">${x('Activité suivante', 'النشاط التالي')} : ${title(nid)} ${ic('next', 'flip')}</a>` : '';
}
function newLab(v) { scopeD = []; lab = new Lab(HUB, F, cur, v, PG.codes(), (t, id) => { const two = Object.keys(L().cd || {}).length > 1; if (two) { const n = C[lab && lab.S.parts[id] ? lab.S.parts[id].type : 'uno'][0] + (L().p[id] && L().p[id][2].tag ? ' ' + L().p[id][2].tag : ''); if (/\n$|^$/.test(logs) && t.trim()) logs += `[${n}] `; else if (t.trim() && newLab.who !== id && logs && !/\n$/.test(logs)) logs += `\n[${n}] `; newLab.who = id; } logs = (logs + t).slice(-4000); ui.log = true; }); }
const name = p => { const k = p.o.sb && Object.values(p.o.sb)[0]; if (k) { const c = k.split('.')[0], M = window.HubSB.MODS[c]; return `SignoBoard ${c} · ${x(M[0], M[1])}`; } const t = lx(p.o.tag || ''), n = x(C[p.type][0], C[p.type][1]); return t ? (Array.isArray(p.o.tag) ? `${n} (${t})` : `${n} ${t}`) : p.type === 'led' && !p.o.tag ? `${n} ${x({ red: 'rouge', green: 'verte', yellow: 'jaune', blue: 'bleue', white: 'blanche' }[p.o.c], { red: 'أحمر', green: 'أخضر', yellow: 'أصفر', blue: 'أزرق', white: 'أبيض' }[p.o.c])}` : p.type === 'res' && !p.o.big ? (p.o.r < 1 ? x('Fil', 'سلك') : `${n} ${U.O(p.o.r)}`) : n; };
const endName = e => { const [id, t] = lab.S.split(e), p = lab.S.parts[id]; if (p.o.sb && p.o.sb[t]) return `SignoBoard <b dir="ltr">${esc(window.HubSB.label(p.o.sb[t], lang === 'ar'))}</b>`; if (p.type === 'signoboard') return `SignoBoard <b dir="ltr">ALIM · ${t.toUpperCase()}</b>`; return `${esc(name(p))} <b dir="auto">${esc(p.m.mcu ? t.replace(/^GND\d$/, 'GND').replace(/^D(\d+)$/, p.type === 'esp32' ? 'GPIO $1' : 'D$1') : term(p.type, t, lang === 'ar'))}</b>`; };

/* conseils qui parlent du code, pas du montage */
const CODEY = /Change SEUIL|programme\b|dans le code|commentaire|Remplace|[A-Z]{2,}_?[A-Z]* à \d|[A-Z_]{5,} dans|delay\(|map\(|Color\(|analogWrite|digitalWrite|tableau|Limite le bras|valeurs du turquoise|LED en même temps|propre message|Change le texte|les deux notes|le premier 180|deux fois plus loin|un triangle|fonction |une lettre du plan|plan du retour|une fois à gauche/;
const AP = { $, $$, x, lx, esc, ic, store, F, HUB, title: i => title(i), mods: () => MODS, lab: () => lab, cur: () => cur, ar: () => lang === 'ar', css: v => HUB.css(v), paint: (c, p) => paint(c, p), toast: (t, m) => toast(t, m), undo: (...a) => undo(...a), copy: (...a) => copy(...a), logs: () => { ui.log = true; }, tab: t => showTab(t), prog: () => PG, correction: i => PG.correction(i),
  restart: c => { lab.codes = c; logs = ''; ui.log = true; if (L().rv && lab.S.parts.s) lab.S.parts.s.o.on = 1; lab.S.power = true; lab.run(); if (L().rv) RU.open(); tools(); },
  useful: (i, k) => { if (!/^P-/.test(i)) return window.HubBlocs.palette(F[i].c[k].c); const u = LB.useful(i); return typeof u === 'string' ? window.HubBlocs.palette(F[u].c[0].c) : u; },
  link: (i, d) => location.href.split('#')[0] + '#' + (/^P-/.test(i) ? 'projet~' + window.HubPack.pack(Object.assign(LB.data(i), { s: d.c })) : `${i}~${window.HubPack.pack(d)}`),
  remount: () => { newLab(); if (stage) { stage.load(lab, lang, true); stage.touched = false; stage.fly = null; stage.fit(true); } controls(); reads(); const t = tab; lessonTabs(); panes(); showTab(t); tools(); } };
const tb = (a, i, t, l) => `<button ${a} title="${l}">${ic(i)}<span class="tl">${t}</span></button>`;
const lessonTabs = () => { const a = TABS(), b = $('.tabs'); if (a.length === $$('[role=tab]', b).length) return; b.innerHTML = a.map(tabBtn).join(''); $$('.sheet > .tab').forEach(e => { if (!a.some(q => 'tp-' + q[0] === e.id)) e.remove(); }); a.forEach(([t]) => { if (!$('#tp-' + t)) $('.sheet').insertAdjacentHTML('beforeend', `<div class="tab" role="tabpanel" id="tp-${t}" aria-labelledby="tb-${t}" tabindex="0"></div>`); }); const sn = $('#stepnav'); if (sn) $('.sheet').append(sn); };
const AC = window.HubAcces({ $, x, esc, store, toast: m => toast(m), say: t => say(t), read: () => readPage(), setLang: l => setLang(l), restyle: () => { for (const k in cssv) delete cssv[k]; } }), disp = AC.S;
const ED = window.HubEduc(AP), PG = window.HubProg(AP, ED), LB = window.HubLibre.Libre(AP);
const PC = window.HubPieces.Pieces(Object.assign({ C, FAM, DEMO, usedIn, lcard: i => lcard(i), mount, off, nav, setTitle, say: t => say(t), note: (f, ms) => note(f, ms), stage: () => stage, lang: () => lang, disp: () => disp, pose: l => { lab = l; cur = null; ui = {}; } }, AP));
const RU = window.HubRoverUI({ demo: () => arena() && !own() && PG.src() === 'demo', $, $$, x, lx, esc, ic, hold: (b, f) => hold(b, f), lab: () => lab, stage: () => stage, L: () => L(), tools: () => tools(), live: t => { $('#live').textContent = t; }, css: v => HUB.css(v), next: () => HUB.order[HUB.order.indexOf(cur) + 1] || 'signobot', won: () => { if (own() || arena() && PG.src() === 'demo') return; prog[cur] = Object.assign({}, prog[cur], { w: 1 }); store.set('stem4all-fond', prog); toast(arena() ? x('Mission réussie', 'نجحت المهمّة') : x('Bravo, c’est fait', 'أحسنت، اكتمل العمل')); } });
/* --- onglets */
function panes() {
  const o = L(), f = F[cur], ar = lang === 'ar', tr = (prog[cur] && prog[cur].t) || [];
  if (own()) { if ($('#tp-e')) LB.pane($('#tp-e'), cur); wires(); PG.pane(); return; }
  const item = (y, i) => `<li><label><input type="checkbox" data-try="${i}" ${tr[i] ? 'checked' : ''}><span>${lx(y)}</span></label></li>`, inCode = y => hasCode() && !bench() && CODEY.test(y[0]), ul = f => { const h = o.y.map((y, i) => f(y) ? item(y, i) : '').join(''); return h && `<ul class="try">${h}</ul>`; }, t1 = ul(y => !inCode(y)), t2 = ul(inCode);
  const go = hasCode() && !bench() && !f.c[0].py ? `<p class="go">${x('L’atelier montre le résultat attendu. À toi de le programmer.', 'تعرض الورشة النتيجة المنتظرة. دورك الآن لبرمجتها.')} <button class="btn pri" data-t="p">${x('Programmer', 'أبرمج')} ${ic('next', 'flip')}</button></p>` : '';
  const tries = `${go}${t1 ? `<h2>${x('À essayer', 'جرّب')}</h2>${t1}` : ''}${t2 ? `<h2>${x('À changer dans le code prêt', 'غيّر في البرنامج الجاهز')}</h2>${t2}` : ''}`;
  const learn = l => `<ul>${l.slice(0, 3).map(q => `<li>${q}</li>`).join('')}</ul>${l.length > 3 ? `<details><summary>${x(`Voir la suite (${l.length - 3})`, `شاهد البقية (${l.length - 3})`)}</summary><ul>${l.slice(3).map(q => `<li>${q}</li>`).join('')}</ul></details>` : ''}`;
  $('#tp-a').innerHTML = ar ? `${tries}<h2>${'ما نتعلّمه'}</h2>${learn(o.a.l)}` : `${tries}${f.l.length ? `<h2>Ce qu’on apprend</h2>${learn(f.l)}${f.h ? `<details><summary>Fiche technique et matériel</summary><div>${f.h}</div></details>` : ''}` : `<h2>La fiche</h2>${f.h}`}`;
  if (o.rv) RU.pane(); wires(); if ($('#tp-m')) math(); if ($('#tp-p')) PG.pane(); quiz();
}
function wires() {
  const el = $('#tp-w'); if (!el) return; el.innerHTML = `<p>${x('Chaque ligne est un fil de l’atelier. Débranche-en un pour voir ce qui s’arrête.', 'كل سطر هو سلك في الورشة. انزع واحداً لترى ما الذي يتوقّف.')}</p><ol class="wires">${lab.S.wires.map(w => w.c === '-' ? '' : `<li data-w="${w.k}" class="${w.on ? '' : 'off'}"><span class="c" style="background:${COLORS[w.c]}"></span><span class="x">${endName(w.a)} <span aria-hidden="true">${x('→', '←')}</span><span class="sr">${x('vers', 'نحو')}</span> ${endName(w.b)}</span><button class="btn" data-un="${w.k}" aria-pressed="${!w.on}">${w.on ? x('Débrancher', 'انزع') : x('Brancher', 'وصّل')}</button></li>`).join('')}</ol>`;
}
function math() { const el = $('#tp-m'), o = L(); if (!el || !o.m) return; const r = o.m(lab.S, lab.v); if (!ui.math || ui.math.length !== r.length) { el.innerHTML = `<p>${x('Ces valeurs suivent le montage en direct. Change un réglage et regarde le calcul.', 'هذه القيم تتبع التركيب مباشرة. غيّر إعداداً وانظر إلى الحساب.')}</p><div class="math">${r.map(() => '<div><span></span><b></b></div>').join('')}</div>`; ui.math = $$('.math > div', el); } r.forEach(([a, b], i) => { const [s, v] = ui.math[i].children; if (s.innerHTML !== a) s.innerHTML = a; if (v.innerHTML !== b) v.innerHTML = b; }); }
function quiz() {
  const el = $('#tp-q'), o = L(), n = o.q.length, good = o.q.every((q, i) => quizA[i] === q[3]);
  el.innerHTML = `<div class="quiz">${o.q.map((q, i) => { const a = quizA[i], ok = a === q[3]; return `<fieldset><legend>${i + 1}. ${esc(x(q[0], q[1]))}</legend>${q[2].map((c, j) => `<button class="op ${a === j ? (ok ? 'good' : 'bad') : ''}" data-q="${i}" data-o="${j}" ${ok ? 'disabled' : ''}>${a === j ? ic(ok ? 'check' : 'reset') : ''}<span dir="auto">${esc(lx(c))}</span></button>`).join('')}${a !== undefined && !ok ? `<p class="err" role="status">${x('Pas encore. Regarde le montage et essaie une autre réponse.', 'ليس بعد. انظر إلى التركيب وجرّب إجابة أخرى.')}</p>` : ''}</fieldset>`; }).join('')}${good ? `<div class="done" role="status"><b>${x('Activité validée', 'تمّ إنجاز النشاط')}</b>${(i => i ? `<span>${x('La suite :', 'التالي:')} ${title(i)}</span><a class="btn pri" href="${href(i)}">${x('Activité suivante', 'النشاط التالي')} ${ic('next', 'flip')}</a>` : `<a class="btn pri" href="#signobot">${x('Passer à SignoBot', 'انتقل إلى SignoBot')}</a>`)(HUB.order[HUB.order.indexOf(cur) + 1])}</div>` : ''}</div>`; void n;
  if (good && !isDone(cur)) { prog[cur] = Object.assign({}, prog[cur], { q: 1 }); store.set('stem4all-fond', prog); const t = $('.track'); if (t) { t.outerHTML = modbar(mod(cur)); mid(); } }
}
function showTab(t) { if (!$('#tp-' + t)) t = 'a'; tab = t; $$('.tabs [role=tab]').forEach(b => { const s = b.dataset.t === t; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; $('#tp-' + b.dataset.t).hidden = !s; }); $('.layout').classList.toggle('wide', t === 'p'); if (t === 'p') PG.show(); stepNav(t); }

/* --- éditeur */
const HL = [[/^(\/\/.*|#.*)/, 'k4'], [/^("(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)/, 'k3'], [/^(void|int|long|float|bool|byte|char|const|unsigned|String|if|else|for|while|do|return|break|continue|true|false|switch|case|import|from|as|in|while|def|None|True|False|uint8_t)\b/, 'k1'], [/^(HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|A\d+|P[ABC]\d+)\b/, 'k5'], [/^(\d[\w.]*)/, 'k5'], [/^([A-Za-z_]\w*)(?=\()/, 'k2'], [/^([A-Za-z_]\w*|\s+|.)/, '']];
const paint = (c, py) => c.split('\n').map(l => { let o = '', s = l; while (s) for (const [r, k] of HL) { const m = r.exec(s); if (!m) continue; if (k === 'k4' && m[0][0] === '#' && !py) { o += `<span class="k1">${esc(m[0])}</span>`; } else if (k === 'k4' && py && m[0][0] === '/') continue; else o += k ? `<span class="${k}">${esc(m[0])}</span>` : esc(m[0]); s = s.slice(m[0].length); break; } return o; }).join('\n') + '\n';
/* --- réglages */
const fmt = (c, v) => c.u === '%' && c.max === 1 ? Math.round(v * 100) + ' %' : c.u ? `${Math.round(v)} ${c.u}`.replace(' °', '°').replace('°C', ' °C') : '';
function controls() {
  const o = L(), S = lab.S, h = [], phn = o.ph; ui.hold = null; if (o.rv) return RU.controls();
  if (o.va) h.push(`<div class="ctl"><span id="l-va">${lx(o.va.l)}</span><div class="seg" role="group" aria-labelledby="l-va">${o.va.v.map((v, i) => `<button data-va="${i}" aria-pressed="${i === lab.v}">${lx(v.l)}</button>`).join('')}</div></div>`);
  (o.c || []).forEach((c, i) => {
    const p = c.id && S.parts[c.id]; if (c.id && !p) return; const l = c.l && lx(c.l);
    if (c.k === 'opt') h.push(`<div class="ctl"><span id="l${i}">${l}</span><div class="seg" role="group" aria-labelledby="l${i}">${c.v.map((v, j) => `<button data-c="${i}" data-j="${j}" aria-pressed="${p.o[c.o] === v[0]}"><span dir="${Array.isArray(v[1]) ? 'auto' : 'ltr'}">${lx(v[1])}</span></button>`).join('')}</div></div>`);
    else if (c.k === 'tog') h.push(`<div class="ctl"><span id="l${i}">${l}</span><div class="seg" role="group" aria-labelledby="l${i}">${c.v.map((v, j) => `<button data-c="${i}" data-j="${j}" aria-pressed="${!!p.o[c.o] === !!j}">${lx(v)}</button>`).join('')}</div></div>`);
    else if (c.k === 'env' || c.k === 'rng' || c.k === 'obj') { const v = c.k === 'env' ? S.env[c.e] : c.k === 'obj' ? S.env.objs[c.i][c.f] : p.o[c.o]; h.push(`<div class="ctl r"><label for="r${i}">${l} <output id="o${i}">${fmt(c, v)}</output></label><input type="range" id="r${i}" data-c="${i}" min="${c.min}" max="${c.max}" step="${c.st || 1}" value="${v}" ${fmt(c, v) ? `aria-valuetext="${fmt(c, v)}"` : ''}></div>`); }
    else if (c.k === 'btn' || c.k === 'boot') h.push(`<button class="btn hold" data-h="${i}">${l}</button>`);
    else if (c.k === 'fix') h.push(`<button class="btn" data-fix="${c.id}">${l}</button>`);
    else if (c.k === 'keys') h.push(`<div class="ctl"><span id="l${i}">${l}</span><div class="keys ${c.pad ? 'pad' : ''}" role="group" aria-labelledby="l${i}">${c.v.map((v, j) => `<button class="btn hold" data-h="${i}" data-k="${j}">${lx(v)}</button>`).join('')}</div></div>`);
    else if (c.k === 'bands') { const N = [['Noir', 'أسود'], ['Marron', 'بنّي'], ['Rouge', 'أحمر'], ['Orange', 'برتقالي'], ['Jaune', 'أصفر'], ['Vert', 'أخضر'], ['Bleu', 'أزرق'], ['Violet', 'بنفسجي'], ['Gris', 'رمادي'], ['Blanc', 'أبيض']], s = (f, lab2, a, b) => `<select data-band="${f}" aria-label="${lab2}">${N.slice(a, b).map((n, j) => `<option value="${j + a}" ${p.o[f] === j + a ? 'selected' : ''}>${f === 'm' ? '×10' + '⁰¹²³⁴⁵'[j + a] : j + a} · ${lx(n)}</option>`).join('')}</select>`; h.push(`<div class="ctl"><span>${x('Anneaux', 'الحلقات')}</span><div class="bands">${s('d1', x('1er chiffre', 'الرقم الأول'), 1, 10)}${s('d2', x('2e chiffre', 'الرقم الثاني'), 0, 10)}${s('m', x('Multiplicateur', 'المضاعِف'), 0, 6)}</div></div>`); }
  });
  if (phn === 'web') h.push(`<div class="phone"><div class="scr"><div class="url"><span>192.168.1.42<span id="purl">/</span></span><button id="pgo">${x('Ouvrir', 'افتح')}</button></div><div class="pg" id="pg" aria-live="polite">${x('<span dir="auto">Attends l’adresse dans le moniteur série, puis ouvre la page.</span>', '<span dir="auto">انتظر ظهور العنوان في الشاشة التسلسلية ثم افتح الصفحة.</span>')}</div></div></div>`);
  if (phn === 'bt') h.push(`<div class="phone"><div class="scr"><div class="url"><span>${esc(o.phn || 'Lampe-ESP32')}</span>${(o.btv || ['on', 'off']).map((v, i) => `<button data-bt="${esc(v)}"${i ? ' style="margin-left:0"' : ''}>${esc(v)}</button>`).join('')}</div><div class="pg"><form id="btf" style="display:flex;gap:.4rem"><input id="bti" aria-label="${x('Message Bluetooth', 'رسالة Bluetooth')}"><button class="btn" style="min-height:2.4rem">${x('Envoyer', 'أرسل')}</button></form><span id="bto" aria-live="polite"></span></div></div></div>`);
  if (phn === 'post') h.push(`<div class="phone"><div class="scr"><div class="url"><span>serveur : 8000/readings</span></div><div class="pg" id="post">${x('En attente de la première mesure…', 'في انتظار أول قياس…')}</div></div></div>`);
  if (o.rob) h.push(`<div class="ctl"><span>${x('Le robot vu de dessus', 'الروبوت من الأعلى')}</span><canvas class="rob" id="rob" width="480" height="272" role="img" aria-label="${x('Trajet du robot', 'مسار الروبوت')}"></canvas></div>`);
  $('#ctls').innerHTML = h.join(''); $('#ctls').closest('.inst').hidden = !h.length;
  $$('[data-h]', $('#ctls')).forEach(b => { const c = o.c[+b.dataset.h], k = b.dataset.k, f = on => { b.classList.toggle('on', !!on); set(c.id, k, on, c.k === 'boot'); }; hold(b, f); if (!ui.hold && c.k === 'btn') ui.hold = f; if (k !== undefined) (ui.kb = ui.kb || {})[c.pad ? '123456789*0#'[k] : +k + 1] = f; });
  ui.bot = { x: 240, y: 170, a: -Math.PI / 2, p: [] };
}
function set(id, k, on, boot) { const p = lab.S.parts[id]; if (boot) p.boot = on ? 1 : 0; else if (k !== undefined) p.keys[k] = on ? 1 : 0; else p.down = on ? 1 : 0; }
/* bouton à maintenir : souris, doigt, clavier (Entrée / Espace) ou contacteur */
function hold(b, f) {
  let t0 = 0, h = 0; const dn = () => { clearTimeout(h); t0 = performance.now(); f(1); }, up = () => { const d = 130 - (performance.now() - t0); clearTimeout(h); h = setTimeout(() => f(0), Math.max(0, d)); };
  b.addEventListener('pointerdown', e => { if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch (q) {} dn(); }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => b.addEventListener(n, () => { if (t0) { t0 = t0 || 0; up(); } }));
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) dn(); } }); b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } }); b.addEventListener('click', e => { if (e.detail === 0 && performance.now() - t0 > 400) { dn(); setTimeout(up, 250); } }); b.addEventListener('contextmenu', e => e.preventDefault());
}
function pressPart(h, on) { const p = lab.S.parts[h.part]; if (stage.obj[h.part].toggle) { if (on) { p.o.on = p.o.on ? 0 : 1; controls(); } return; } set(h.part, h.key, on, h.boot); }
function clickPart(h) { if (bench()) return RU.click(h); if (h.wire !== undefined) unplug(h.wire); }
function unplug(k) { const w = lab.S.wires[k]; lab.S.toggleWire(k); if (stage) stage.rewire(k); wires(); toast(w.on ? x('Fil rebranché', 'أُعيد توصيل السلك') : x('Fil débranché', 'نُزع السلك')); }
function hover(h, e) {
  const t = $('#tip'); if (!t) return; if (!h || !e) { t.hidden = true; return; } const S = lab.S; let s;
  if (h.wire !== undefined) { const w = S.wires[h.wire]; s = `<b>${endName(w.a)} ${x('→', '←')} ${endName(w.b)}</b>${w.on ? `${x('Courant', 'التيار')} : <span dir="ltr">${U.A(Math.abs(w.i))}</span><br>${x('Clique pour débrancher', 'انقر لنزعه')}` : x('Clique pour rebrancher', 'انقر لإعادة توصيله')}`; }
  else if (L().rv) { s = RU.tip(h); if (!s) { t.hidden = true; return; } }
  else { const p = S.parts[h.part]; s = `<b>${esc(name(p))}</b>${esc(x(C[p.type][3], C[p.type][4]))}`; }
  t.innerHTML = s; t.hidden = false; const r = $('#stage').getBoundingClientRect(), w = t.offsetWidth, hh = t.offsetHeight; t.style.left = Math.max(6, Math.min(r.width - w - 6, e.clientX - r.left + 14)) + 'px'; t.style.top = Math.max(6, e.clientY - r.top - hh - 12 < 6 ? e.clientY - r.top + 18 : e.clientY - r.top - hh - 12) + 'px';
}
/* --- mesures : « I led », « V a.x b.y », « R capteur » */
function reads() { if (L().rv) { ui.reads = []; return RU.reads(); } const el = $('#reads'); el.innerHTML = (L().r || []).filter(r => r.split(' ').slice(1).every(e => lab.S.parts[e.split('.')[0]])).map(r => { const [k, a, b] = r.split(' '), [id, t] = lab.S.split(a), p = lab.S.parts[id === '' ? a : id] || lab.S.parts[a]; const n = k === 'V' ? (p.m.mcu ? `${x('Tension', 'الجهد')} ${t.replace(/^D(?=\d)/, p.type === 'esp32' ? 'GPIO ' : 'D')}` : `${x('Tension', 'الجهد')} · ${name(p)}${/in|out|Y/.test(t) ? ' ' + term(p.type, t, lang === 'ar') : ''}`) : k === 'I' ? `${x('Courant', 'التيار')} · ${name(p)}` : name(p); return `<div class="read" data-r="${r}"><small>${esc(n)}</small><b></b></div>`; }).join(''); ui.reads = $$('.read', el).map(e => [e.lastChild, e.dataset.r.split(' ')]); }
function upReads() { const S = lab.S, sk = Object.values(lab.sk || {})[0]; let st = $('#st'); if (sk) { if (!st) { $('#reads').insertAdjacentHTML('afterbegin', '<div class="read" id="st"><span class="dot"></span><b></b></div>'); st = $('#st'); } const on = S.power && (!L().rv || S.parts.n.alive), t = !on ? x('À l’arrêt', 'متوقّف') : PG.src() === 'demo' ? x('L’exemple tourne', 'المثال يعمل') : x('Ton programme tourne', 'برنامجك يعمل'); st.classList.toggle('run', !!on); if (st.lastChild.textContent !== t) st.lastChild.textContent = t; } for (const [el, [k, a, b]] of ui.reads) { const v = k === 'V' ? U.V(S.at(a) - S.at(b)) : k === 'I' ? U.A(Math.abs(S.parts[a].i.i || 0)) : S.parts[a].o.m ? U.O(S.parts[a].val || 0) : U.O(S.parts[a].R || S.parts[a].o.r || 0); if (el.textContent !== v) el.textContent = v; } }
function tools() { const b = $('#t-spd'); if (!b) return; b.innerHTML = `<b dir="ltr">${x(String(speed).replace('.', ','), speed)}×</b><span class="tl">${x('Vitesse', 'السرعة')}</span>`; b.title = x('Vitesse du temps', 'سرعة الوقت'); const p = $('#t-pow'), on = L().rv && lab.S.parts.s ? !!lab.S.parts.s.o.on : lab.S.power; p.hidden = !!L().rv && bench(); p.setAttribute('aria-pressed', on); p.innerHTML = `${ic('power')}<span class="tl">${on ? x('Éteindre', 'أطفئ') : x('Allumer', 'شغّل')}</span>`; p.title = x('Courant de la carte', 'تغذية البطاقة'); const s = $('#t-snd'); if (s) { s.innerHTML = `${ic(sound ? 'voice' : 'mute')}<span class="tl">${x('Son', 'الصوت')}</span>`; s.setAttribute('aria-pressed', sound); s.title = x('Son du montage', 'صوت التركيب'); } }
/* messages utiles : ce qui ne va pas, et quoi faire */
function watch() {
  const S = lab.S, el = $('#alert'); if (!el) return; let m = '', bad = 1; const ra = L().rv ? RU.alert() : null; const P = Object.values(S.parts), b = P.find(p => p.type === 'battery'), off = bench() ? 0 : S.wires.filter(w => !w.on).length;
  if (ra && !lab.error) { m = ra[0]; bad = ra[1]; } else if (!S.power) { m = x('L’alimentation est coupée. Touche le bouton marche pour la remettre.', 'التغذية مقطوعة. المس زر التشغيل لإعادتها.'); bad = 0; } else if (P.some(p => p.burnt)) m = x('La LED a grillé : trop de courant. Remets une résistance, puis remplace la LED.', 'احترق LED: التيار كبير جداً. أعد المقاومة ثم غيّر LED.'); else if (b && Math.abs(b.i.i || 0) > 1.2) m = x('Court-circuit : débranche un fil ou ajoute une résistance.', 'دارة قصيرة: انزع سلكاً أو أضف مقاومة.'); else if (P.some(p => p.hot)) m = x('Plus de 3,6 V sur une broche 3,3 V : la carte peut être abîmée.', 'أكثر من 3,6 V على منفذ 3,3 V: قد تتلف البطاقة.'); else if (lab.error && tab !== 'p') m = x('Le programme a une erreur : ouvre l’onglet Programmer.', 'في البرنامج خطأ: افتح تبويب «أبرمج».');
  else if (off) { m = x(off > 1 ? `${off} fils débranchés` : '1 fil débranché', off > 1 ? `${off} أسلاك منزوعة` : 'سلك واحد منزوع'); bad = 0; } else if (L().snd && !L().rv && !sound && P.some(p => p.f)) { m = x('Le buzzer joue. Active le son pour l’entendre.', 'الطنّان يعزف. شغّل الصوت لتسمعه.'); bad = 0; }
  if (el.dataset.m !== m) { el.dataset.m = m; el.textContent = m; el.hidden = !m; el.className = 'alert' + (bad ? ' bad' : ''); }
}
/* description parlée du montage, pour les lecteurs d'écran et la lecture à voix haute */
function describe() {
  if (L().rv) return `${title(cur)}. ${RU.describe()}`;
  const S = lab.S, out = [], pc = v => Math.round(Math.min(1, v) * 100) + ' %';
  for (const p of Object.values(S.parts)) { const n = name(p), t = p.type;
    if (t === 'led' || t === 'ledmod') out.push(`${n} : ${p.burnt ? x('grillée', 'محترق') : p.on > 0.06 ? x(`allumée, ${U.A(p.i.i)}`, `مشتعل، ${U.A(p.i.i)}`) : x('éteinte', 'مطفأ')}`); else if (t === 'rgb' || t === 'rgbmod') out.push(`${n} : ${x('rouge', 'أحمر')} ${pc(p.rgb[0])}, ${x('vert', 'أخضر')} ${pc(p.rgb[1])}, ${x('bleu', 'أزرق')} ${pc(p.rgb[2])}`); else if (t === 'buzzer') out.push(`${n} : ${p.f ? p.f + ' Hz' : x('silencieux', 'صامت')}`); else if (t === 'servo') out.push(`${n} : ${Math.round(p.a)}°`); else if (t === 'motor') out.push(`${n} : ${Math.abs(p.w) < 0.02 ? x('arrêté', 'متوقّف') : x(p.w > 0 ? 'avance' : 'recule', p.w > 0 ? 'يتقدّم' : 'يرجع') + ' ' + pc(Math.abs(p.w))}`); else if (t === 'meter') out.push(`${n} : ${(p.o.m === 'A' ? U.A : p.o.m === 'ohm' ? U.O : U.V)(p.val || 0)}`); else if (t === 'cap') out.push(`${n} : ${U.V(p.v)}`); else if (t === 'ring') out.push(`${n} : ${x(`${(p.px || []).filter(c => Math.max(...c) > 0.05).length} LED allumées sur 12`, `${(p.px || []).filter(c => Math.max(...c) > 0.05).length} مصباحاً من 12`)}`); else if (t === 'tank') out.push(`${n} : ${Math.round(p.lv)} %, ${p.fill ? x('la pompe remplit', 'المضخّة تملأ') : x('pompe arrêtée', 'المضخّة متوقّفة')}`); else if (t === 'relay') out.push(`${n} : ${p.on ? x('fermé', 'مغلق') : x('ouvert', 'مفتوح')}`); else if (p.m.mcu) out.push(`${n} : ${S.power ? x('sous tension', 'تعمل') : x('hors tension', 'مطفأة')}`); }
  const o = S.wires.filter(w => !w.on).length, l = logs.trim().split('\n').pop(); return `${title(cur)}. ${out.join('. ')}. ${o ? x(`${o} fil débranché. `, `${o} سلك منزوع. `) : ''}${l ? x('Dernier message : ', 'آخر رسالة: ') + l : ''}`;
}
const say = t => { const s = window.speechSynthesis; $('#live').textContent = ''; setTimeout(() => { $('#live').textContent = t; }, 60); if (!s) return; if (s.speaking) { s.cancel(); if (say.t === t) { say.t = ''; return; } } say.t = t; const u = new SpeechSynthesisUtterance(t.replace(/Ω/g, x(' ohms', ' أوم')).replace(/µ/g, 'micro ')); u.lang = lang === 'ar' ? 'ar-SA' : 'fr-FR'; const v = s.getVoices().find(q => q.lang.startsWith(lang)); if (v) u.voice = v; u.rate = 0.95 * (disp.rate || 1); s.speak(u); };
/* message avec « Annuler » : fin() passe quand le délai est écoulé */
function undo(t, back, fin) { toast(t, 7000); const d = $('.toast'), b = document.createElement('button'); b.textContent = x('Annuler', 'تراجع'); d.append(b); const h = setTimeout(fin, 7000); b.addEventListener('click', () => { clearTimeout(h); d.remove(); back(); }); }
function copy(t, el) { const ok = () => toast(x('Lien copié', 'نُسخ الرابط')), no = () => { el.focus(); el.select(); let r = false; try { r = document.execCommand('copy'); } catch (e) {} if (r) ok(); else toast(x('Copie le lien sélectionné', 'انسخ الرابط المحدّد')); }; try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); } }
function toast(t, ms) { $$('.toast').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), ms || 2200); }

/* --- son */
let ac, osc, gain; function beep(f) { if (!f || !sound) { if (gain) gain.gain.setTargetAtTime(0, ac.currentTime, 0.008); return; } if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); osc = ac.createOscillator(); osc.type = 'square'; gain = ac.createGain(); gain.gain.value = 0; const lp = ac.createBiquadFilter(); lp.frequency.value = 3800; osc.connect(lp).connect(gain).connect(ac.destination); osc.start(); } if (ac.state === 'suspended') ac.resume(); osc.frequency.setTargetAtTime(f, ac.currentTime, 0.002); gain.gain.setTargetAtTime(0.045, ac.currentTime, 0.006); }

/* une note courte, même quand le son des montages est coupé : c'est l'élève qui la demande */
const note = (f, ms = 700) => { clearTimeout(note.h); const s = sound; sound = true; beep(f); sound = s; if (f) note.h = setTimeout(() => beep(0), ms); };
const cssv = {}; const css = v => cssv[v] || (cssv[v] = getComputedStyle(document.documentElement).getPropertyValue(v).trim()); HUB.css = css; matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { for (const k in cssv) delete cssv[k]; });
/* --- courbe des tensions */
function scope(dt) {
  const cv = $('#scope'), o = L(); if (!cv || !o.s) return; const S = lab.S; scopeD.push([S.t, ...o.s.map(s => S.parts[s[0].split('.')[0]] ? S.at(s[0]) : 0)]); const W = o.ss || 8; while (scopeD.length > 2 && scopeD[1][0] < S.t - W) scopeD.shift();
  const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = w * r; cv.height = h * r; } const g = cv.getContext('2d'), lo = o.smin || 0, hi = o.sv || 5; g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const X = t => 30 + (w - 34) * (1 - (S.t - t) / W), Y = v => h - 8 - (h - 16) * (v - lo) / (hi - lo);
  g.font = '700 11px sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; const st = hi - lo > 4 ? 2 : hi - lo > 1.6 ? 1 : 0.5; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) { g.strokeStyle = v === 0 ? css('--line-2') : css('--line'); g.lineWidth = 1; g.beginPath(); g.moveTo(30, Y(v)); g.lineTo(w - 2, Y(v)); g.stroke(); g.fillStyle = css('--muted'); g.fillText(U.n(v, 1), 25, Y(v)); }
  o.s.forEach((_, i) => { g.strokeStyle = SC[i]; g.lineWidth = 2.2; g.lineJoin = 'round'; g.beginPath(); scopeD.forEach((p, j) => { const a = Math.max(30, X(p[0])), b = Y(Math.max(lo, Math.min(hi, p[i + 1]))); j ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); }); void dt;
}
function robot(dt) { const cv = $('#rob'); if (!cv) return; const b = ui.bot, [l, r] = L().rob.map(i => lab.S.parts[i].w || 0), v = (l + r) / 2 * 46, w = (l - r) * 1.55; b.a += w * dt; b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt; b.x = (b.x + 480) % 480; b.y = (b.y + 272) % 272; const q = b.p[b.p.length - 1]; if (!q || Math.hypot(q[0] - b.x, q[1] - b.y) > 4) b.p.push([b.x, b.y]); if (b.p.length > 160) b.p.shift(); const g = cv.getContext('2d'); g.fillStyle = css('--stage'); g.fillRect(0, 0, 480, 272); g.strokeStyle = css('--line'); for (let i = 0; i < 480; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 272); g.moveTo(0, i); g.lineTo(480, i); g.stroke(); } g.fillStyle = '#E08A45'; b.p.forEach(p => g.fillRect(p[0] - 2, p[1] - 2, 4, 4)); g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = '#586A75'; g.fillRect(-14, -27, 28, 9); g.fillRect(-14, 18, 28, 9); g.fillStyle = '#161C20'; g.fillRect(-24, -18, 48, 36); g.fillStyle = '#FFC233'; g.beginPath(); g.moveTo(22, 0); g.lineTo(6, -10); g.lineTo(6, 10); g.fill(); g.restore(); }
/* page servie par l'ESP32 : seules quelques balises simples sont affichées */
function webPage(r) { const el = $('#pg'); if (!el) return; el.textContent = ''; if (r.type !== 'text/html') { el.textContent = r.body; return; } const OK = ['H1', 'H2', 'P', 'A', 'BUTTON', 'METER', 'B', 'BR', 'DIV', 'SPAN'], cp = (n, to) => { n.childNodes.forEach(c => { if (c.nodeType === 3) to.append(c.textContent); else if (OK.includes(c.tagName)) { if (c.tagName === 'A') { const b = document.createElement('button'), u = c.getAttribute('href') || '/'; b.textContent = c.textContent; b.addEventListener('click', () => go(u)); to.append(b); return; } const e = document.createElement(c.tagName); if (c.tagName === 'METER') { e.max = +c.getAttribute('max') || 100; e.value = +c.getAttribute('value') || 0; } cp(c, e); to.append(e); } }); }; cp(new DOMParser().parseFromString(r.body, 'text/html').body, el); }
function go(p) { const el = $('#pg'); $('#purl').textContent = p; if (!lab.request(p, r => { webPage(r); if (r.type !== 'text/html') { const b = document.createElement('button'); b.textContent = '← 192.168.1.42/'; b.addEventListener('click', () => go('/')); el.append(b); if (p !== '/') { const c = document.createElement('button'); c.textContent = p; c.addEventListener('click', () => go(p)); el.prepend(c); } } ui.page = p; })) el.textContent = x('La carte n’est pas encore connectée. Attends une seconde.', 'البطاقة لم تتّصل بعد. انتظر ثانية.'); }

/* ---------------------------------------------------------------- boucle */
let slow = 0;
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; if (!lab) return;
  if (!lab.demo) lab.tick(dt * speed);
  if (stage) { if (lab.fiche) PC.tourne(dt); else if (lab.demo && !disp.calm) stage.world.rotation.y += dt * 0.35; else if (!lab.demo) stage.world.rotation.y = 0; stage.frame(dt); }
  if (!cur) return; if (L().rv) RU.frame(dt); scope(dt); if (L().rob) robot(dt * speed); const b = Object.values(lab.S.parts).find(p => p.type === 'buzzer'); if (L().snd) beep(b && b.f);
  if ((slow += dt) < 0.09) return; slow = 0; if (L().rv) RU.slow(); upReads(); watch(); if (tab === 'm') math();
  if (ui.log && $('#ser')) { const s = $('#ser'), end = s.scrollTop + s.clientHeight > s.scrollHeight - 30; s.textContent = logs; if (end) s.scrollTop = s.scrollHeight; ui.log = false; }
  if (tab === 'p' && $('#tp-p')) { const i = Object.keys(L().cd).find(q => L().cd[q] === PG.k()); PG.frame(lab.sk[i]); }
  const pb = $('#bto'); if (pb) { const m = Object.values(lab.S.parts).find(p => p.btOut !== undefined), s = (m && m.btOut || '').trim().split('\n').slice(-2).join(' · '); if (pb.textContent !== s) pb.textContent = s; } const po = $('#post'); if (po) { const m = Object.values(lab.S.parts).find(p => p.posted); if (m && po.dataset.n !== String(m.posted.n)) { po.dataset.n = m.posted.n; po.innerHTML = `<b>POST #${m.posted.n}</b><code>${esc(m.posted.body)}</code>`; } }
  if (ui.page === '/' && L().p && L().p.t && L().ph === 'web' && (ui.rf = (ui.rf || 0) + 0.09) > 2) { ui.rf = 0; lab.request('/', webPage); }
}

/* ---------------------------------------------------------------- événements */
function route(keep) {
  const h = location.hash.slice(1), q = /^composants?(-|$)/.test(h), sh = /^(M\d-A\d+|SB-\d+|projet|classe)~([\w-]+)$/.exec(h), w = route.was; let fait = false; if (/^(sb-\d+|feu|radar|barriere)$/.test(h)) { location.replace('#' + ({ feu: 'SB-16', radar: 'SB-17', barriere: 'SB-18' }[h] || 'SB-' + h.slice(3).padStart(2, '0'))); return; }
  if (window.speechSynthesis) speechSynthesis.cancel(); const d = $('#dlg'); if (d.open && !keep) d.close(); route.was = h;
  if (sh && sh[1] === 'projet') { const i = LB.take(window.HubPack.unpack(sh[2])); location.replace('#' + (i || 'atelier')); return; }
  if (sh && sh[1] !== 'classe' && HUB.L[sh[1]]) { history.replaceState(null, '', '#' + sh[1]); lesson(sh[1]); if ($('#tp-p')) { showTab('p'); PG.receive(window.HubPack.unpack(sh[2])); } }
  else if (/^(M\d-A\d+|SB-\d+|P-\w+)$/.test(h)) lesson(h, keep); else if (h === 'fondamentaux') fond(); else if (/^M\d$/.test(h)) modPage(h); else if (h === 'signobot' || h === 'SB') signobot(); else if (q) { PG.drop(); fait = PC.page(h, w, keep); }
  else if (h === 'atelier') { off(); nav('atl'); setTitle(x('Atelier libre', 'الورشة الحرّة')); LB.page(); } else if (h === 'educateur') { off(); nav(''); setTitle(x('Espace éducateur', 'فضاء المربّي')); ED.page(); } else if (/^classe/.test(h)) { off(); nav(''); setTitle(x('Classe', 'القسم')); ED.join(sh && sh[2]); } else { PG.drop(); home(); }
  mid(); if (!keep && !fait) scrollTo(0, 0); return fait;
}
/* « Comment ça marche » : 4 étapes, montrées à la première visite, à rouvrir avec le bouton ? */
const GART = [
  '<rect x="8" y="14" width="30" height="40" rx="6"/><rect x="45" y="14" width="30" height="40" rx="6" class="f"/><rect x="82" y="14" width="30" height="40" rx="6"/><path d="M52 34l5 5 10-10" class="w"/><path d="M15 62h16M52 62h16M89 62h16"/>',
  '<rect x="10" y="18" width="52" height="40" rx="5"/><path d="M18 26h4M26 26h4M34 26h4M42 26h4M50 26h4"/><circle cx="24" cy="44" r="5"/><path d="M52 26c20 0 22 30 44 30" class="a"/><path d="M92 44a8 8 0 1 1 8 0v8h-8z" class="f"/><path d="M95 52v8M99 52v8"/>',
  '<rect x="14" y="14" width="44" height="14" rx="4" class="f"/><rect x="22" y="32" width="44" height="14" rx="4"/><rect x="14" y="50" width="44" height="14" rx="4"/><circle cx="92" cy="39" r="20"/><path d="M86 29v20l16-10z" class="f"/>',
  '<rect x="16" y="12" width="56" height="56" rx="6"/><path d="M26 28h26M26 42h26M26 56h18"/><circle cx="92" cy="44" r="18" class="f"/><path d="M83 44l6 6 12-12" class="w"/>'
];
const GTX = [
  [['Choisis une activité', 'اختر نشاطاً'], ['Commence par Fondamentaux ou SignoBot. Les activités sont rangées dans l’ordre.', 'ابدأ بالأساسيات أو SignoBot. الأنشطة مرتّبة بالترتيب.']],
  [['Câble le montage', 'وصّل التركيب'], ['Regarde la carte en 3D. Tourne-la, et débranche un fil pour voir ce qui change.', 'شاهد البطاقة بالأبعاد الثلاثة. دوّرها، وانزع سلكاً لترى ما يتغيّر.']],
  [['Programme', 'برمج'], ['Assemble des blocs ou écris le code. L’atelier 3D montre tout de suite le résultat.', 'ركّب الكتل أو اكتب البرنامج. تعرض الورشة النتيجة فوراً.']],
  [['Vérifie avec le quiz', 'تحقّق بالاختبار'], ['Réponds aux questions. Quand tout est juste, l’activité est cochée.', 'أجب عن الأسئلة. عندما تكون كل الإجابات صحيحة، يُعلَّم النشاط.']]
];
const HOW = [['Fondamentaux ou SignoBot.', 'الأساسيات أو SignoBot.'], ['Sur la carte en 3D.', 'على البطاقة ثلاثية الأبعاد.'], ['Avec des blocs ou du code.', 'بالكتل أو بالبرنامج.'], ['Le quiz coche l’activité.', 'الاختبار يعلّم النشاط.']];
function guide(n) {
  const d = $('#dlg'); store.set('stem4all-guide', 1); d.className = 'gd'; d.setAttribute('aria-label', x('Comment ça marche', 'كيف يعمل')); const [h, p] = GTX[n], end = n === GTX.length - 1;
  d.innerHTML = `<div class="dlg guide"><svg class="gart" viewBox="0 0 120 80" aria-hidden="true">${GART[n]}</svg><h2 id="gd-t" tabindex="-1">${lx(h)}</h2><p>${lx(p)}</p>${end ? `<p class="calm">${x('Le bouton rond en bas règle le texte, les couleurs et la voix.', 'الزر الدائري في الأسفل يضبط النص والألوان والصوت.')}</p>` : ''}
  <div class="gdots" aria-hidden="true">${GTX.map((_, i) => `<i${i === n ? ' class="on"' : ''}></i>`).join('')}</div><p class="sr">${x(`Étape ${n + 1} sur ${GTX.length}`, `الخطوة ${n + 1} من ${GTX.length}`)}</p>
  <div class="gnav">${end ? '' : `<button class="btn" data-close>${x('Passer', 'تخطَّ')}</button>`}<span></span>${n ? `<button class="btn" data-gd="${n - 1}">${ic('prev', 'flip')}${x('Retour', 'رجوع')}</button>` : ''}<button class="btn pri" ${end ? 'data-close' : `data-gd="${n + 1}"`}>${end ? x('C’est parti', 'لنبدأ') : x('Suivant', 'التالي')}${end ? '' : ic('next', 'flip')}</button></div></div>`;
  if (!d.open) d.showModal(); $('#gd-t').focus();
}
/* lire à voix haute : l'étape ouverte dans une activité, sinon la page */
function readPage() { const f = !cur && PC.lire(); if (f) return say(f); const t = cur ? $(`#tp-${tab}`) : $('#main .page'); if (t) say((cur && tab === 'p' ? describe() + ' ' + PG.speech() : t.innerText).replace(/\s+/g, ' ').slice(0, 1800)); }
function setLang(l) { lang = l; try { localStorage.setItem('arduinolab-lang', lang); } catch (q) {} shell(); route(true); }
document.addEventListener('click', e => {
  const b = e.target.closest('button, a'), D = b && b.dataset; if (!e.target.closest('.search') && $('#res')) $('#res').hidden = true; if (!b) return;
  if (D.lang) { setLang(D.lang); $(`[data-lang="${lang}"]`).focus(); }
  else if (b.id === 'disp') AC.toggle(); else if (b.id === 'help') guide(0); else if (D.gd) guide(+D.gd); else if ('close' in D) $('#dlg').close();
  else if (b.id === 'read') readPage();
  else if (PC.act(b) || PG.act(b) || ED.act(b) || LB.act(b)) return; else if (!cur) return; else if (L().rv && RU.act(b)) return; else if (b.id === 't-say') say(describe());
  else if (b.id === 't-snd') { sound = !sound; store.set('stem4all-son', sound); tools(); } else if (b.id === 't-spd') { const s = [0.25, 1, 4]; speed = s[(s.indexOf(speed) + 1) % 3]; tools(); }
  else if (b.id === 't-pow') { if (L().rv) lab.S.parts.s.o.on = lab.S.parts.s.o.on ? 0 : 1; else lab.setPower(!lab.S.power); tools(); PG.err(); } else if (b.id === 't-rst') { logs = ''; ui.log = true; newLab(lab.v); if (stage) stage.load(lab, lang, true); ui.math = null; if (L().rv) { RU.open(); RU.pane(); } controls(); reads(); wires(); tools(); PG.err(); toast(x('Montage remis à zéro', 'أُعيد التركيب إلى البداية')); }
  else if (D.v === 'cam' && stage) { stage.follow = stage.follow === false; b.setAttribute('aria-pressed', stage.follow); }
  else if (D.v && stage) ({ turn: () => stage.turn(0.6), in: () => stage.zoom(0.82), out: () => stage.zoom(1.22), top: () => stage.view(true), fit: () => { stage.touched = false; stage.fly = null; if (stage.rv) stage.rv.frame(); stage.fit(true); } })[D.v]();
  else if (D.t) { showTab(D.t); if ('up' in D) { const tb = $('.tabs'); tb.scrollIntoView({ block: 'nearest', behavior: disp.calm ? 'auto' : 'smooth' }); $(`#tb-${D.t}`).focus({ preventScroll: true }); } } else if (D.un) { unplug(+D.un); const n = $(`[data-un="${D.un}"]`); if (n) n.focus(); }
  else if (D.va !== undefined) { newLab(+D.va); if (stage) stage.load(lab, lang, true); ui.math = null; controls(); reads(); wires(); if ($('#tp-m')) math(); $(`[data-va="${D.va}"]`).focus(); }
  else if (D.c !== undefined && D.j !== undefined) { const c = L().c[+D.c], p = lab.S.parts[c.id]; p.o[c.o] = c.k === 'tog' ? +D.j : c.v[+D.j][0]; if (c.keep) LB.color(cur, c.keep, p.o[c.o]); $$(`[data-c="${D.c}"]`, $('#ctls')).forEach(q => q.setAttribute('aria-pressed', q === b)); reads(); }
  else if (D.fix) { const p = lab.S.parts[D.fix]; p.burnt = false; p.heat = 0; } else if (D.q) { quizA[+D.q] = +D.o; quiz(); const n = $(`[data-q="${D.q}"][data-o="${D.o}"]`); if (n && !n.disabled) n.focus(); else { const z = $('.done a') || $(`[data-q="${+D.q + 1}"]`); if (z) z.focus(); } }
  else if (b.id === 'clr') { logs = ''; ui.log = true; }
  else if (b.id === 'pgo') go('/'); else if (D.bt) bt(D.bt);
});
const bt = s => { const m = Object.values(lab.S.parts).find(p => p.m.mcu); m.bt.push(...[...(s + '\n')].map(c => c.charCodeAt(0))); };
document.addEventListener('submit', e => { if (e.target.id === 'btf') { e.preventDefault(); const i = $('#bti'); if (i.value.trim()) bt(i.value.trim()); i.value = ''; } });
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'src') return PG.type(); if (t.id === 'q') return find(t.value); if (t.dataset.fg !== undefined) return PC.input(t);
  if (t.type === 'range' && cur) { const i = +t.dataset.c, c = L().c[i], v = +t.value; if (c.k === 'env') lab.S.env[c.e] = v; else if (c.k === 'obj') lab.S.env.objs[c.i][c.f] = v; else lab.S.parts[c.id].o[c.o] = v; const s = fmt(c, v); $('#o' + i).textContent = s; if (s) t.setAttribute('aria-valuetext', s); }
});
document.addEventListener('change', e => { const t = e.target, D = t.dataset; if (D.band) { const o = lab.S.parts.r.o; o[D.band] = +t.value; o.r = (o.d1 * 10 + o.d2) * 10 ** o.m; } else if (D.try !== undefined) { const q = prog[cur] = prog[cur] || {}; q.t = q.t || []; q.t[+D.try] = t.checked ? 1 : 0; store.set('stem4all-fond', prog); } else if (D.d) { disp[D.d] = t.checked ? 1 : 0; store.set('stem4all-affichage', disp); document.documentElement.dataset[D.d] = disp[D.d]; for (const k in cssv) delete cssv[k]; } });
document.addEventListener('pointerover', e => { const l = e.target.closest && e.target.closest('[data-w]'); if (stage && cur) { if (l) stage.hi(+l.dataset.w); else if (e.target !== stage.r.domElement) stage.hi(null); } });
document.addEventListener('focusin', e => { const l = e.target.closest && e.target.closest('[data-w]'); if (stage && cur && l) stage.hi(+l.dataset.w); });
const typing = t => /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || !!(t.closest && t.closest('.bx, dialog'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#res')) $('#res').hidden = true; }
  const t = e.target; if (t.getAttribute && t.getAttribute('role') === 'tab' && /Arrow(Left|Right)|Home|End/.test(e.key)) { const a = $$('.tabs [role=tab]'), i = a.indexOf(t), d = (e.key === 'ArrowRight') === (lang !== 'ar') ? 1 : -1, n = e.key === 'Home' ? 0 : e.key === 'End' ? a.length - 1 : (i + d + a.length) % a.length; e.preventDefault(); showTab(a[n].dataset.t); a[n].focus(); return; }
  if (t.id === 'src') { if (e.key === 'Tab' && !e.shiftKey && !t.readOnly && t.dataset.esc !== '1') { e.preventDefault(); const s = t.selectionStart; t.setRangeText('  ', s, t.selectionEnd, 'end'); PG.type(); } t.dataset.esc = e.key === 'Escape' ? '1' : '0'; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); PG.run(); } return; }
  if (cur && L().pad && /^Arrow/.test(e.key) && !typing(t)) e.preventDefault(); if (!cur || typing(t) || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return; if (L().rv && RU.key(e.key, 1)) return; if (e.key === ' ' && ui.hold && !/^(BUTTON|A|SUMMARY)$/.test(t.tagName)) { e.preventDefault(); ui.hold(1); } else if (ui.kb && ui.kb[e.key]) ui.kb[e.key](1);
});
document.addEventListener('keyup', e => { if (!cur || typing(e.target)) return; if (L().rv && RU.key(e.key, 0)) return; if (e.key === ' ' && ui.hold && !/^(BUTTON|A|SUMMARY)$/.test(e.target.tagName)) ui.hold(0); else if (ui.kb && ui.kb[e.key]) ui.kb[e.key](0); });
function find(v) {
  const r = $('#res'), n = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u0652]/g, ''), k = n(v.trim()); if (k.length < 2) { r.hidden = true; return; }
  const a = HUB.order.filter(i => n(F[i].t + ' ' + HUB.L[i].a.t).includes(k)).slice(0, 9).map(i => `<li><a href="${href(i)}">${title(i)}<small>${lx(MODS[mod(i)].t)} · ${num(i)}</small></a></li>`), c = PC.cherche(k, n).slice(0, 4).map(q => `<li><a href="#composant-${q}">${x(C[q][0], C[q][1])}<small>${x('Composant', 'مكوّن')}</small></a></li>`);
  r.innerHTML = [...a, ...c].join('') || `<li class="none">${x('Aucun résultat. Essaie « LED », « moteur » ou « radar ».', 'لا نتائج. جرّب «LED» أو «محرّك» أو «رادار».')}</li>`; r.hidden = false;
}
addEventListener('hashchange', () => { const r = $('#res'), q = $('#q'); if (r) r.hidden = true; if (q) q.value = ''; if (route()) return; const h = $('#main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = 'none'; } });
addEventListener('blur', () => { if (cur && lab) for (const p of Object.values(lab.S.parts)) { if (p.down) p.down = 0; if (p.keys) for (const k in p.keys) p.keys[k] = 0; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) beep(0); });
shell(); route(); requestAnimationFrame(frame); if (!store.get('stem4all-guide', 0) && !/^#(classe|projet|composant-)/.test(location.hash)) guide(0); if (document.fonts) { document.fonts.ready.then(() => { if (lab && stage) stage.load(lab, lang, true); PC.polices(); }); document.fonts.addEventListener('loadingdone', PC.polices); }
window.HubApp = { get lab() { return lab; }, get stage() { return stage; } };
})();

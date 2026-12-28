/* Hub STEM4ALL · programmer : blocs, code, départs, correction, partage ; réglages de l'éducateur · by TunBraille · Project STEM4ALL
   Sans compte, rien n'est envoyé sur internet : les programmes et les réglages restent dans le navigateur, ou voyagent dans un lien.
   Un élève entré avec sa carte garde ses programmes sur le serveur (compte.js), et les réglages viennent de son prof. */
(function (root) {
'use strict';
const K = root.HubBlocs;
const pack = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpack = s => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); } catch (e) { return null; } };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h ^ h >>> 13) >>> 0; };

/* ================================================================ réglages de l'éducateur
   c : correction — o visible, t après un essai, l fermée · d : départ — v vierge, s à compléter, p prêt · v : vues — bc, b, c */
root.HubEduc = function (A) {
  const { $, x, lx, esc, ic, store, HUB, F } = A, DEF = { n: '', c: 'o', d: 'v', v: 'bc', a: {} };
  const me = store.get('stem4all-educ', null) || {}, open = store.get('stem4all-ouvert', {}); let cls = store.get('stem4all-classe', null);
  const on = () => { try { return !!me.pin && sessionStorage.getItem('stem4all-educ') === '1'; } catch (e) { return false; } }, sess = v => { try { v ? sessionStorage.setItem('stem4all-educ', '1') : sessionStorage.removeItem('stem4all-educ'); } catch (e) {} };
  const cfg = () => cls || (me.pin && me.here !== 0 && me.cfg) || DEF, code = (c, id) => String(1000 + hash(c.k + id) % 9000), keep = () => store.set('stem4all-educ', me);
  const clean = c => c && typeof c === 'object' && typeof c.k === 'string' ? { n: String(c.n || '').slice(0, 40), k: c.k.slice(0, 12), c: 'otl'.includes(c.c) ? c.c : 'o', d: 'vsp'.includes(c.d) ? c.d : 'v', v: ['bc', 'b', 'c'].includes(c.v) ? c.v : 'bc', a: Object.fromEntries(Object.entries(c.a || {}).filter(([i, v]) => HUB.L[i] && 'otl'.includes(v))) } : null;
  /* la correction est-elle ouverte ? o oui · t essaie d'abord · l demande le code */
  const gate = (id, runs) => { if (!HUB.L[id] || on() || A.adulte() || open[id]) return 'o'; const c = cfg(), p = c.a[id] || c.c; return p === 't' ? (runs ? 'o' : 't') : p; };
  const unlock = (id, v) => { if (v.trim() !== code(cfg(), id)) return false; open[id] = 1; store.set('stem4all-ouvert', open); return true; };
  const link = () => location.href.split('#')[0] + '#classe~' + pack(me.cfg);
  const P = { o: ['Visible', 'ظاهر'], t: ['Après un essai', 'بعد محاولة'], l: ['Fermée', 'مغلق'] }, LD = { v: ['Vierge', 'فارغ'], s: ['À compléter', 'للإكمال'], p: ['Code prêt', 'جاهز'] }, LV = { bc: ['Blocs et code', 'الكتل والبرنامج'], b: ['Blocs seulement', 'الكتل فقط'], c: ['Code seulement', 'البرنامج فقط'] };
  const seg = (k, o, v, l) => `<div class="ctl"><span id="e-${k}">${l}</span><div class="seg" role="group" aria-labelledby="e-${k}">${Object.keys(o).map(i => `<button data-ek="${k}" data-ev="${i}" aria-pressed="${v === i}">${lx(o[i])}</button>`).join('')}</div></div>`;
  let opened = '';
  function page() {
    const H = t => `<div class="sec-h"><div><h1>${x('Espace éducateur', 'فضاء المربّي')}</h1><p>${t}</p></div>${on() ? `<button class="btn" data-ea="out">${ic('lock')}${x('Fermer l’espace', 'أغلق الفضاء')}</button>` : ''}</div>`;
    if (!on()) { $('#main').innerHTML = `<div class="page">${H(x('Choisis comment commencent les activités, et quand la correction s’ouvre.', 'اختر كيف تبدأ الأنشطة ومتى يُفتح التصحيح.'))}<form class="card pin" id="epin"><label for="epv"><b>${me.pin ? x('Ton code d’éducateur', 'رمز المربّي') : x('Choisis un code d’éducateur', 'اختر رمزاً للمربّي')}</b><span>${me.pin ? x('Celui que tu as choisi sur cet appareil.', 'الذي اخترته على هذا الجهاز.') : x('Au moins 4 chiffres ou lettres. Il reste sur cet appareil.', '4 أرقام أو حروف على الأقل. يبقى على هذا الجهاز.')}</span></label><div class="bar2"><input id="epv" type="password" autocomplete="off" minlength="4" required dir="ltr"><button class="btn pri">${me.pin ? x('Ouvrir', 'افتح') : x('Commencer', 'ابدأ')}</button></div><p class="err" id="eper" role="alert" hidden></p>${me.pin ? `<button type="button" class="lnk" data-ea="forget">${x('Code oublié : effacer les réglages de cet appareil', 'نسيت الرمز: امسح إعدادات هذا الجهاز')}</button>` : ''}</form></div>`; return; }
    const c = me.cfg, mods = A.mods(), rows = m => HUB.order.filter(i => i.startsWith(m) && F[i].c.length).map(i => `<li><span class="ea"><b>${A.title(i)}</b><small>${x('Code à donner', 'الرمز الذي تعطيه')} : <span class="num" dir="ltr">${code(c, i)}</span></small></span><select data-es="${i}" aria-label="${x('Correction de', 'تصحيح')} ${esc(A.title(i))}"><option value="">${x('Comme la classe', 'مثل القسم')}</option>${Object.keys(P).map(k => `<option value="${k}" ${c.a[i] === k ? 'selected' : ''}>${lx(P[k])}</option>`).join('')}</select><button class="btn" data-ec="${i}">${x('Voir', 'شاهد')}<span class="sr"> ${esc(A.title(i))}</span></button></li>`).join('');
    $('#main').innerHTML = `<div class="page">${H(x('Tes réglages valent pour cet appareil, et pour les jeunes qui ouvrent le lien de ta classe.', 'إعداداتك تصلح لهذا الجهاز، وللشباب الذين يفتحون رابط قسمك.'))}
    <section class="card esec"><h2>${x('Ma classe', 'قسمي')}</h2><div class="ctl"><label for="ecn">${x('Nom', 'الاسم')}</label><input id="ecn" class="inp" maxlength="40" value="${esc(c.n)}" placeholder="${x('Club robotique, groupe A', 'نادي الروبوتات، المجموعة أ')}"></div>
    ${seg('d', LD, c.d, x('Une activité commence par', 'يبدأ النشاط بـ'))}${seg('c', P, c.c, x('La correction est', 'التصحيح'))}<p class="calm">${{ o: x('Le jeune ouvre la correction quand il veut.', 'يفتح الشابّ التصحيح متى شاء.'), t: x('Elle s’ouvre quand le jeune a lancé son programme au moins une fois.', 'يُفتح عندما يشغّل الشابّ برنامجه مرّة على الأقل.'), l: x('Elle s’ouvre avec le code à 4 chiffres que tu donnes, activité par activité.', 'يُفتح بالرمز ذي الأرقام الأربعة الذي تعطيه، نشاطاً بنشاط.') }[c.c]}</p>${seg('v', LV, c.v, x('Les jeunes programment avec', 'يبرمج الشباب بـ'))}</section>
    <section class="card esec"><h2>${x('Donner ces réglages aux jeunes', 'إعطاء هذه الإعدادات للشباب')}</h2><p>${x('Envoie ce lien. Le jeune l’ouvre une fois sur son appareil et rejoint la classe. Si tu changes un réglage, renvoie le lien.', 'أرسل هذا الرابط. يفتحه الشابّ مرّة على جهازه وينضمّ إلى القسم. إذا غيّرت إعداداً فأعد إرسال الرابط.')}</p><div class="bar2"><input id="elk" class="inp" readonly dir="ltr" value="${esc(link())}" aria-label="${x('Lien de la classe', 'رابط القسم')}"><button class="btn pri" data-ea="copy">${ic('copy')}${x('Copier le lien', 'انسخ الرابط')}</button></div><p class="calm">${x('Code pour quitter la classe', 'رمز مغادرة القسم')} : <span class="num" dir="ltr">${code(c, 'sortie')}</span></p>
    <label class="sw"><span>${x('Appliquer aussi sur cet appareil', 'طبّقها أيضاً على هذا الجهاز')}</span><input type="checkbox" data-eh ${me.here !== 0 ? 'checked' : ''}></label></section>
    <section class="esec2"><h2>${x('Corrections, activité par activité', 'التصحيحات، نشاطاً بنشاط')}</h2>${Object.keys(mods).filter(m => rows(m)).map(m => `<details class="card" data-em="${m}" ${opened === m ? 'open' : ''}><summary>${lx(mods[m].t)}</summary><ul class="elist">${rows(m)}</ul></details>`).join('')}</section>
    <p class="calm">${x('Ces réglages guident la classe, mais un jeune qui sait fouiller dans le site peut retrouver une correction fermée.', 'هذه الإعدادات تنظّم القسم، لكن من يعرف البحث داخل الموقع قد يجد تصحيحاً مغلقاً.')} <a href="#connexion-adulte">${x('Avec un compte de prof, tu suis aussi chaque élève.', 'بحساب أستاذ يمكنك أيضاً متابعة كل تلميذ.')}</a></p></div>`;
  }
  /* rejoindre ou quitter une classe */
  function join(s) {
    const c = s ? clean(unpack(s)) : null, w = c || cls, n = w && w.n ? esc(w.n) : x('sans nom', 'دون اسم');
    $('#main').innerHTML = `<div class="page"><div class="card pin">${c ? `<h1>${x('Rejoindre la classe', 'الانضمام إلى القسم')} <bdi>${n}</bdi></h1><p>${x('Les activités suivront les réglages de ton éducateur. Tes programmes restent sur cet appareil.', 'ستتبع الأنشطة إعدادات المربّي. وتبقى برامجك على هذا الجهاز.')}</p><button class="btn pri lg" data-ea="join">${x('Rejoindre', 'انضمّ')}</button>` : cls ? `<h1>${x('Ma classe :', 'قسمي:')} <bdi>${n}</bdi></h1><form id="eout" class="bar2"><label for="eov">${x('Code pour quitter la classe', 'رمز مغادرة القسم')}</label><input id="eov" class="inp" inputmode="numeric" autocomplete="off" dir="ltr"><button class="btn">${x('Quitter', 'غادر')}</button></form><p class="err" id="eoe" role="alert" hidden></p>` : `<h1>${x('Aucune classe ici', 'لا يوجد قسم هنا')}</h1><p>${s ? x('Ce lien est incomplet. Demande-le à nouveau à ton éducateur.', 'هذا الرابط غير كامل. اطلبه من المربّي من جديد.') : x('Pour rejoindre une classe, ouvre le lien de ton éducateur.', 'للانضمام إلى قسم افتح رابط المربّي.')}</p><a class="btn pri" href="#fondamentaux">${x('Voir les activités', 'شاهد الأنشطة')}</a>`}</div></div>`; join.c = c;
  }
  function act(b) {
    const D = b.dataset; if (D.ek) { me.cfg[D.ek] = D.ev; keep(); page(); $(`[data-ek="${D.ek}"][data-ev="${D.ev}"]`).focus(); return true; } if (D.ec) { A.correction(D.ec); return true; } if (!D.ea) return false;
    if (D.ea === 'out') { sess(0); page(); } else if (D.ea === 'copy') A.copy(link(), $('#elk')); else if (D.ea === 'forget') { for (const k in me) delete me[k]; keep(); sess(0); page(); } else if (D.ea === 'join' && join.c) { cls = join.c; store.set('stem4all-classe', cls); A.toast(x('Classe rejointe', 'انضممت إلى القسم')); location.hash = 'fondamentaux'; } return true;
  }
  document.addEventListener('submit', e => {
    if (e.target.id === 'epin') { e.preventDefault(); const v = $('#epv').value; if (!me.pin) { me.s = Math.random().toString(36).slice(2, 10); me.pin = hash(me.s + v); me.cfg = Object.assign({}, DEF, { a: {}, k: Math.random().toString(36).slice(2, 8) }); keep(); sess(1); page(); } else if (hash(me.s + v) === me.pin) { sess(1); page(); } else { const q = $('#eper'); q.hidden = false; q.textContent = x('Ce n’est pas le bon code. Essaie encore.', 'ليس الرمز الصحيح. حاول مجدّداً.'); $('#epv').select(); } }
    if (e.target.id === 'eout') { e.preventDefault(); if ($('#eov').value.trim() === code(cls, 'sortie')) { cls = null; store.set('stem4all-classe', null); join(); } else { const q = $('#eoe'); q.hidden = false; q.textContent = x('Ce n’est pas le bon code. Demande-le à ton éducateur.', 'ليس الرمز الصحيح. اطلبه من المربّي.'); } }
  });
  document.addEventListener('change', e => { const D = e.target.dataset; if (D.es) { if (e.target.value) me.cfg.a[D.es] = e.target.value; else delete me.cfg.a[D.es]; keep(); $('#elk').value = link(); } else if ('eh' in D) { me.here = e.target.checked ? 1 : 0; keep(); } });
  document.addEventListener('input', e => { if (e.target.id === 'ecn') { me.cfg.n = e.target.value.trim(); keep(); $('#elk').value = link(); } });
  document.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.em) { if (e.target.open) opened = e.target.dataset.em; else if (opened === e.target.dataset.em) opened = ''; } }, true);
  return { page, join, act, gate, unlock, cfg, on, code, cls: () => cls, regle: c => { cls = clean(c); } };
};

/* ================================================================ onglet Programmer
   A : outils de app.js ; src() dit quel programme tourne : « demo » (la correction, code caché) ou « moi » */
root.HubProg = function (A, E) {
  const { $, $$, x, esc, ic, store, F, HUB } = A, UI = root.HubBlocsUI, S = store.get('stem4all-code', {}), pref = store.get('stem4all-vue', { v: 'b' });
  let k = 0, src = 'demo', W = null, map = [], timer = 0, undo = null, big = false, tok = 0, shown = false;
  const id = () => A.cur(), own = i => !HUB.order.includes(i), fiche = (i = id()) => F[i].c, py = () => fiche()[k].py, sol = (i = k, d = id()) => fiche(d)[i].c, keep = () => store.set('stem4all-code', S);
  const strip = s => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent.replace(/\s+/g, ' ').trim(); }, goal = i => [x('À toi : ', 'دورك: ') + strip(x(F[i].i, HUB.L[i].a.i)).slice(0, 150)];
  /* programme du jeune : { c code, b blocs, n essais, s départ } */
  const start = (s, i = k, d = id()) => { if (own(d) || s === 'v') return K.VIERGE; if (s === 'p') return sol(i, d); try { return K.skeleton(sol(i, d), goal(d)); } catch (e) { return K.VIERGE; } };
  const rec = (i = k, d = id()) => { const q = d + '/' + i, w = E.cfg().d, s = own(d) ? 'v' : w === 'p' && E.gate(d, 0) !== 'o' ? 's' : w; if (!S[q] || S[q].f && !S[q].n && S[q].s !== s) S[q] = { c: start(s, i, d), s, n: 0, f: 1 }; return S[q]; };      // f : pas encore touché
  const runs = (d = id()) => fiche(d).reduce((a, _, i) => a + (S[d + '/' + i] ? S[d + '/' + i].n : 0), 0), gate = (d = id()) => own(d) ? 'o' : E.gate(d, runs(d));
  const views = () => { const c = own(id()) ? 'bc' : E.cfg().v; return c === 'b' ? ['b', 'm'] : c === 'c' ? ['c'] : ['b', 'm', 'c']; }, view = () => py() ? 'c' : views().includes(pref.v) ? pref.v : views()[0];
  /* codes donnés à l'atelier : une carte que le jeune n'a pas encore programmée garde le programme de démonstration */
  const codes = () => fiche().map((c, i) => src === 'demo' || c.py || !S[id() + '/' + i] || !S[id() + '/' + i].n ? own(id()) ? rec(i).c : c.c : S[id() + '/' + i].c);
  function enter(d, same) { if (!same) { k = 0; undo = null; src = own(d) || runs(d) ? 'moi' : 'demo'; shown = false; } drop(); }
  function drop() { tok++; clearTimeout(timer); if (W) { W.close(); W = null; } }

  /* ------------------------------------------------ panneau */
  const VN = { b: ['Blocs', 'الكتل'], m: ['Blocs et code', 'الكتل والبرنامج'], c: ['Code', 'البرنامج'] }, SN = { v: ['Vierge', 'فارغ'], s: ['À compléter', 'للإكمال'], p: ['Code prêt', 'جاهز'] };
  function pane() {
    const el = $('#tp-p'); if (!el) return; drop(); const f = fiche(), p = own(id()), many = f.length > 1, g = gate(), v = view(), hide = py() && g !== 'o', c = E.cls(); el.dataset.v = v;
    el.innerHTML = `<div class="bar2">${py() ? `<span class="calm">${hide ? x('Le programme Python est fermé par ton éducateur.', 'أغلق المربّي برنامج Python.') : x('Programme Python, en lecture seule.', 'برنامج Python للقراءة فقط.')}</span>${hide ? `<button class="btn" data-pa="sol">${ic('lock')}${x('J’ai le code', 'لديّ الرمز')}</button>` : ''}` : `<button class="btn pri" id="run">${ic('play')}${x('Exécuter', 'نفّذ')}</button>${p ? '' : `<button class="btn" data-pa="demo" aria-pressed="${src === 'demo'}">${ic('eye2')}${x('Voir la démo', 'شاهد المثال')}</button>`}`}<span class="sp"></span>${py() || views().length < 2 ? '' : `<div class="seg" role="group" aria-label="${x('Façon de programmer', 'طريقة البرمجة')}">${views().map(q => `<button data-pv="${q}" aria-pressed="${v === q}">${x(...VN[q])}</button>`).join('')}</div>`}</div>
    ${many ? `<div class="bar2"><div class="seg" role="group" aria-label="${x('Programme de la carte', 'برنامج البطاقة')}">${f.map((q, i) => `<button data-code="${i}" aria-pressed="${i === k}" dir="ltr">${esc(q.n.replace(/\s*\(.*/, '') || 'Code ' + (i + 1))}</button>`).join('')}</div><span class="calm">${x('Une carte que tu n’as pas programmée garde le programme de démonstration.', 'البطاقة التي لم تبرمجها تحتفظ ببرنامج المثال.')}</span></div>` : ''}
    ${py() ? '' : `<div class="bar2 b3">${p ? `<button class="btn" data-ps="v">${x('Repartir de zéro', 'ابدأ من جديد')}</button>` : `<div class="ctl in"><span id="l-st">${x('Départ', 'البداية')}</span><div class="seg" role="group" aria-labelledby="l-st">${['v', 's', 'p'].map(q => `<button data-ps="${q}" aria-pressed="${rec().s === q}">${q === 'p' ? `<span data-lk>${g !== 'o' ? ic('lock') : ''}</span>` : ''}${x(...SN[q])}</button>`).join('')}</div></div><button class="btn" data-pa="sol"><span data-lk="c">${ic(g === 'o' ? 'check' : 'lock')}</span>${x('Correction', 'التصحيح')}</button>`}<span class="sp"></span><button class="btn ic" data-pa="undo" ${v === 'c' && !undo ? 'disabled' : ''} aria-label="${x('Annuler', 'تراجع')}" title="${x('Annuler', 'تراجع')}">${ic('undo', 'flip')}</button><button class="btn ic" data-pa="open" aria-label="${x('Ouvrir un fichier .ino', 'افتح ملف .ino')}" title="${x('Ouvrir un fichier .ino', 'افتح ملف .ino')}">${ic('folder')}</button><button class="btn ic" data-pa="save" aria-label="${x('Télécharger en .ino', 'نزّل بصيغة .ino')}" title="${x('Télécharger en .ino', 'نزّل بصيغة .ino')}">${ic('down')}</button><button class="btn ic" data-pa="share" aria-label="${x('Partager par un lien', 'شارك برابط')}" title="${x('Partager par un lien', 'شارك برابط')}">${ic('share')}</button><button class="btn ic" data-pa="big" aria-pressed="${big}" aria-label="${x('Agrandir', 'تكبير')}" title="${x('Agrandir', 'تكبير')}">${ic('big')}</button></div>`}
    <div class="pe" ${hide ? 'hidden' : ''}>${v === 'c' ? '' : `<div class="bx" id="bx"><p class="calm">${x('Les blocs arrivent…', 'الكتل قادمة…')}</p></div>`}${v === 'b' ? '' : `<div class="ed" id="ed"><div class="in"><div class="cur" id="cl" hidden></div><div class="ln" aria-hidden="true"></div><pre aria-hidden="true"></pre><textarea id="src" spellcheck="false" autocapitalize="off" autocomplete="off" ${py() || v === 'm' ? 'readonly' : ''} aria-label="${v === 'm' ? x('Code écrit par les blocs', 'البرنامج الذي تكتبه الكتل') : x('Mon programme', 'برنامجي')}"></textarea></div></div>`}</div>${v === 'c' ? '' : `<p class="calm tipb">${x('Touche un bloc pour l’ajouter à la suite, ou glisse-le où tu veux.', 'المس كتلة لتُضاف في مكانها، أو اسحبها إلى حيث تريد.')}</p>`}<div id="cerr" role="alert"></div>
    ${v === 'c' ? '' : `<details class="say" id="plist"><summary>${x('Mon programme en phrases', 'برنامجي في جمل')}</summary><div id="pl"></div></details>`}${g === 'o' && A.explique ? A.explique() : ''}
    <div class="ser"><header><span>${x('Moniteur série', 'الشاشة التسلسلية')}</span><button id="clr">${x('Effacer', 'مسح')}</button></header><pre id="ser" tabindex="0" aria-label="${x('Messages de la carte', 'رسائل البطاقة')}"></pre></div>${c && !p ? `<p class="calm"><a href="#classe">${x('Classe', 'القسم')} <bdi>${esc(c.n || '')}</bdi></a></p>` : ''}`;
    if ($('#src')) $('#src').value = py() ? (hide ? '' : sol()) : rec().c; A.logs(); draw(); err(); if (shown) show();
  }
  const draw = () => { const t = $('#src'); if (!t || !$('#ed')) return; const v = t.value, n = v.split('\n').length; $('#ed pre').innerHTML = A.paint(v, py()); $('#ed .ln').textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
  /* l'onglet devient visible : les blocs ont besoin d'une place réelle pour se dessiner */
  function show() {
    shown = true; const el = $('#bx'); if (!el || W || !el.offsetParent) { if (W) W.resize(); return; } const t = ++tok, r = rec();
    UI.load().then(() => {
      if (t !== tok || !$('#bx')) return; let st = r.b; if (!st || K.toCode(st).code !== r.c) st = blocks(r.c); if (!st) return;
      W = new UI.Blocs($('#bx'), st, { ar: A.ar(), css: A.css, useful: A.useful(id(), k), change: s => { r.b = s; take(s); }, added: () => A.toast(x('Bloc ajouté', 'أُضيفت الكتلة')) }); take(W.state(), true);
    }).catch(() => { if (t === tok && $('#bx')) $('#bx').innerHTML = `<p class="calm">${x('Les blocs n’ont pas pu se charger. Vérifie la connexion, ou passe en vue Code.', 'تعذّر تحميل الكتل. تثبّت من الاتصال أو انتقل إلى «البرنامج».')}</p>`; });
  }
  /* phrases emboîtées : [niveau, texte] → listes */
  const tree = L => { let h = '', d = -1; for (const [n, q] of L) { if (n > d) { h += '<ul>'; d = n; } else { h += '</li>'; while (d > n) { h += '</ul></li>'; d--; } } h += '<li>' + esc(q); } while (d >= 0) { h += '</li></ul>'; d--; } return h; };
  /* blocs → code, liste lue, enregistrement */
  function take(s, first) {
    const o = K.toCode(s), r = rec(); map = o.map; r.c = o.code; r.b = s; if (!first) { undo = null; delete r.f; } keep(); const t = $('#src'); if (t) { t.value = o.code; draw(); }
    const l = $('#pl'); if (l) l.innerHTML = tree(K.outline(s, A.ar()));
  }
  /* code → blocs ; une erreur de frappe est montrée, la vue reste en code */
  function blocks(c) { try { return K.toBlocks(c); } catch (e) { pref.v = 'c'; pane(); const q = $('#cerr'); if (q) q.innerHTML = `<p class="err">${x(`Ligne ${e.line || 1} : le code n’est pas complet. Corrige-la pour passer aux blocs.`, `السطر ${e.line || 1}: البرنامج غير كامل. أصلحه لتنتقل إلى الكتل.`)}</p>`; return null; } }
  function type() { const r = rec(); r.c = $('#src').value; delete r.b; delete r.f; undo = null; draw(); clearTimeout(timer); timer = setTimeout(keep, 250); }
  function err() { const e = A.lab().error, el = $('#cerr'); if (!el) return; const mine = e && e.code === k && src === 'moi', t = mine ? x(e.fr, e.ar) : ''; if (W) W.warn(mine ? map[e.line - 1] : null, t); el.innerHTML = mine ? `<p class="err">${view() === 'b' ? x('Bloc à revoir', 'كتلة للمراجعة') : `${x('Ligne', 'السطر')} ${e.line}`} : ${esc(t)}</p>` : ''; }

  /* ------------------------------------------------ actions */
  function run() {
    if (!$('#tp-p') || py()) return; const r = rec(); if (W) take(W.state()); else if ($('#src')) r.c = $('#src').value; r.n++; delete r.f; src = 'moi'; keep(); A.restart(codes()); const e = A.lab().error; if (e && e.code !== k) { k = e.code; pane(); } else pane2(); err();
    if (!e) A.toast(x('Ton programme tourne', 'برنامجك يعمل')); if (W) { const m = K.toCode(W.state()).miss[0]; if (m && !e) { W.warn(m, x('Il manque une valeur dans ce bloc.', 'تنقص قيمة في هذه الكتلة.')); } }
  }
  const pane2 = () => { $$('[data-pa="demo"]').forEach(b => b.setAttribute('aria-pressed', src === 'demo')); const o = gate() === 'o'; $$('#tp-p [data-lk]').forEach(s => { s.innerHTML = o ? (s.dataset.lk ? ic('check') : '') : ic('lock'); }); };
  function demo() { src = 'demo'; A.restart(codes()); pane2(); err(); A.toast(x('Voici le résultat attendu', 'هذه هي النتيجة المنتظرة')); }
  function load(c, s) { const r = rec(); undo = { c: r.c, b: r.b, s: r.s }; r.c = c; delete r.b; delete r.f; if (s) r.s = s; keep(); const u = undo; pane(); undo = u; const b = $('[data-pa="undo"]'); if (b) b.disabled = false; }
  function pick(s) { if (s === 'p' && gate() !== 'o') return ask(id(), () => pick('p')); load(start(s), s); if (s === 'p') pane2(); A.toast(x(...{ v: ['Page blanche : à toi', 'صفحة بيضاء: دورك'], s: ['Complète la boucle', 'أكمل الحلقة'], p: ['Code prêt : change-le et exécute', 'البرنامج جاهز: غيّره ونفّذه'] }[s])); }
  const dlg = (h, c) => { const d = $('#dlg'); d.className = c || ''; d.innerHTML = `<div class="dlg">${h}</div>`; d.setAttribute('aria-label', $('h2', d).textContent); if (!d.open) d.showModal(); return d; };
  /* correction fermée : code donné par l'éducateur, ou un essai d'abord */
  function ask(d, then) {
    const g = gate(d); if (g === 't') { dlg(`<h2>${x('Essaie d’abord', 'جرّب أولاً')}</h2><p>${x('Lance ton programme une fois, même incomplet. La correction s’ouvrira.', 'شغّل برنامجك مرّة، حتى لو كان ناقصاً. بعدها يُفتح التصحيح.')}</p><button class="btn pri" data-close>${x('D’accord', 'حسناً')}</button>`); return; }
    dlg(`<h2>${x('Correction fermée', 'التصحيح مغلق')}</h2><p>${x('Ton éducateur l’ouvre quand c’est le moment. Écris le code qu’il te donne.', 'يفتحه المربّي في الوقت المناسب. اكتب الرمز الذي يعطيك إيّاه.')}</p><form id="pun" class="bar2"><input id="puv" class="inp" inputmode="numeric" maxlength="4" autocomplete="off" dir="ltr" aria-label="${x('Code à 4 chiffres', 'رمز من 4 أرقام')}"><button class="btn pri">${x('Ouvrir', 'افتح')}</button><button type="button" class="btn" data-close>${x('Fermer', 'إغلاق')}</button></form><p class="err" id="pue" role="alert" hidden></p>`); ask.d = d; ask.then = then; $('#puv').focus();
  }
  /* correction à côté de son propre programme, en blocs ou en code */
  let CW = null, cv = 'b'; const cut = () => { if (CW) { CW.close(); CW = null; } };
  function correction(d, i = d === id() ? k : 0) {
    if (gate(d) !== 'o') return ask(d, () => correction(d, i)); const f = fiche(d), c = f[i], vs = c.py ? ['c'] : ['b', 'c'], v = vs.includes(cv) ? cv : 'c'; cut();
    dlg(`<div class="bar2"><h2>${x('Correction :', 'التصحيح:')} ${A.title(d)}</h2><span class="sp"></span>${vs.length > 1 ? `<div class="seg" role="group" aria-label="${x('Façon de lire', 'طريقة القراءة')}">${vs.map(q => `<button data-cv="${q}" aria-pressed="${v === q}">${x(...VN[q])}</button>`).join('')}</div>` : ''}</div>${f.length > 1 ? `<div class="seg" role="group" aria-label="${x('Programme de la carte', 'برنامج البطاقة')}">${f.map((q, j) => `<button data-ci="${j}" aria-pressed="${i === j}" dir="ltr">${esc(q.n.replace(/\s*\(.*/, '') || 'Code ' + (j + 1))}</button>`).join('')}</div>` : ''}${v === 'b' ? '<div class="bx" id="cbx"></div>' : `<pre class="cod" dir="ltr" tabindex="0">${A.paint(c.c, c.py)}</pre>`}<div class="bar2">${d === id() && !c.py ? `<button class="btn" data-pa="use">${x('Mettre dans mon programme', 'ضعه في برنامجي')}</button>` : ''}<span class="sp"></span><button class="btn pri" data-close>${x('Fermer', 'إغلاق')}</button></div>`, 'wide'); correction.d = d; correction.i = i;
    if (v === 'b') UI.load().then(() => { if ($('#cbx') && !CW) CW = new UI.Blocs($('#cbx'), K.toBlocks(c.c), { ar: A.ar(), css: A.css, ro: 1 }); }).catch(() => { cv = 'c'; correction(d, i); });
  }
  const name = () => (own(id()) ? F[id()].t : id() + '_' + F[id()].t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'programme';
  function save() { const b = new Blob([rec().c + '\n'], { type: 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name() + '.ino'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); A.toast(x('Ouvre ce fichier avec l’IDE Arduino pour l’envoyer à la carte', 'افتح هذا الملف ببرنامج Arduino IDE لإرساله إلى البطاقة')); }
  function open() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.ino,.txt,.cpp,text/plain'; i.onchange = () => { const f = i.files[0]; if (!f || f.size > 2e5) return; f.text().then(t => { load(t.replace(/\r\n/g, '\n').replace(/^﻿/, ''), 'f'); A.toast(x('Programme ouvert', 'فُتح البرنامج')); }); }; i.click(); }
  function share() { const u = A.link(id(), { k, c: rec().c }); dlg(`<h2>${x('Partager mon programme', 'مشاركة برنامجي')}</h2><p>${x('Ce lien contient ton programme. Envoie-le à ton éducateur ou à un ami : il le verra tourner.', 'يحتوي هذا الرابط على برنامجك. أرسله إلى المربّي أو إلى صديق ليراه يعمل.')}</p><div class="bar2"><input class="inp" id="shl" readonly dir="ltr" value="${esc(u)}" aria-label="${x('Lien', 'الرابط')}"><button class="btn pri" data-pa="cp">${ic('copy')}${x('Copier', 'انسخ')}</button></div><button class="btn" data-close>${x('Fermer', 'إغلاق')}</button>`); $('#shl').select(); }
  /* programme reçu par un lien : le jeune choisit de l'ouvrir */
  function receive(d) { if (!d || typeof d.c !== 'string' || d.c.length > 2e5) return; k = Math.min(fiche().length - 1, Math.max(0, d.k | 0)); if (py()) return; dlg(`<h2>${x('Programme partagé', 'برنامج مُشارَك')}</h2><p>${x('Quelqu’un t’a envoyé un programme pour cette activité. Il remplacera celui qui est dans l’éditeur ; « Annuler » le fera revenir.', 'أرسل إليك أحدهم برنامجاً لهذا النشاط. سيعوّض الموجود في المحرّر، و«تراجع» يعيده.')}</p><div class="bar2"><button class="btn pri" data-pa="take">${x('Ouvrir', 'افتح')}</button><button class="btn" data-close>${x('Non merci', 'لا شكراً')}</button></div>`); receive.c = d.c; }
  function act(b) {
    const D = b.dataset; if (b.id === 'run') run(); else if (D.pv) { if (W) take(W.state()); pref.v = D.pv; store.set('stem4all-vue', pref); pane(); const q = $(`[data-pv="${view()}"]`); if (q) q.focus(); } else if (D.ps) pick(D.ps); else if (D.code) { k = +D.code; pane(); $(`[data-code="${k}"]`).focus(); }
    else if (D.cv) { cv = D.cv; correction(correction.d, correction.i); $(`[data-cv="${cv}"]`).focus(); } else if (D.ci) correction(correction.d, +D.ci); else if (D.pa) ({
      demo, sol: () => correction(id()), undo: () => { if (undo) { const r = rec(), u = undo; Object.assign(r, { c: u.c, s: u.s }); if (u.b) r.b = u.b; else delete r.b; undo = null; keep(); pane(); } else if (W) W.undo(); }, open, save, share, cp: () => A.copy($('#shl').value, $('#shl')), use: () => { cut(); $('#dlg').close(); load(sol(correction.i), 'p'); }, take: () => { $('#dlg').close(); A.tab('p'); load(receive.c, 'f'); run(); },
      big: () => { big = !big; $('.les').classList.toggle('big', big); b.setAttribute('aria-pressed', big); if (W) W.resize(); }
    })[D.pa](); else return false; return true;
  }
  document.addEventListener('submit', e => { if (e.target.id !== 'pun') return; e.preventDefault(); if (E.unlock(ask.d, $('#puv').value)) { $('#dlg').close(); if ($('#tp-p')) pane(); if (ask.then) ask.then(); } else { const q = $('#pue'); q.hidden = false; q.textContent = x('Ce n’est pas le bon code. Vérifie les 4 chiffres.', 'ليس الرمز الصحيح. تثبّت من الأرقام الأربعة.'); $('#puv').select(); } });
  $('#dlg').addEventListener('close', () => { if ($('#dlg').open) return; cut(); $('#dlg').className = ''; });      // déjà rouverte pour autre chose
  /* suit l'exécution : ligne du code ou bloc en cours */
  function frame(sk) {
    const l = A.lab(), mine = src === 'moi' || py(), same = mine && l.S.power && l.codes[k] === (py() ? sol() : rec().c), e = l.error && l.error.code === k && mine, n = e ? l.error.line : sk && same ? sk.line : 0, cl = $('#cl');
    if (cl) { cl.hidden = !n; cl.className = 'cur' + (e ? ' e' : ''); if (n) cl.style.top = `calc(10px + ${n - 1} * var(--lh))`; } if (W) W.hi(n && !e ? map[n - 1] : null);
  }
  const speech = () => W || rec().b ? K.outline(rec().b || K.toBlocks(rec().c), A.ar()).map(q => q[1]).join('. ') : '';
  return { enter, pane, show, act, run, err, type, draw, frame, codes, correction, receive, speech, drop, gate, src: () => src, k: () => k, resize: () => W && W.resize(), leave: () => { shown = false; }, big: () => big, own, forget: d => { for (const q in S) if (q.startsWith(d + '/')) delete S[q]; keep(); }, get: d => S[d + '/0'], put: (d, c) => { S[d + '/0'] = { c, s: 'f', n: 1 }; keep(); } };
};
root.HubPack = { pack, unpack };
})(window);

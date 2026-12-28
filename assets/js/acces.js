/* Hub STEM4ALL · réglages d'accessibilité : profils, écoute, texte, couleurs, aides pour se repérer · by TunBraille · Project STEM4ALL */
(function (root) {
'use strict';
const SIZES = [16, 18, 20, 23, 26], RATES = [0.75, 1, 1.25], COLORS = ['auto', 'light', 'dark', 'contrast', 'gray', 'soft'];
const TOG = ['tts', 'spacing', 'dys', 'links', 'tap', 'cursor', 'guide', 'mask', 'focus', 'calm'];
const BASE = { fs: 16, color: 'auto', rate: 1, profile: '' }; TOG.forEach(k => { BASE[k] = 0; });
/* chaque profil part des réglages de base */
const PROF = {
  vision: { fs: 20, color: 'contrast', links: 1, cursor: 1, focus: 1 },
  dys: { dys: 1, spacing: 1, guide: 1 },
  lecture: { tts: 1, spacing: 1, fs: 18 },
  moteur: { tap: 1, focus: 1, cursor: 1, calm: 1 },
  attention: { mask: 1, calm: 1 },
  epilepsie: { calm: 1, color: 'soft' }
};
const PIC = { vision: 'view', dys: 'font', lecture: 'voice', moteur: 'keys', attention: 'target', epilepsie: 'pause' };
const T = {
  title: ['Accessibilité', 'إمكانية النفاذ'], sub: ['Gardé sur cet appareil', 'يُحفظ على هذا الجهاز'], close: ['Fermer', 'إغلاق'], open: ['Accessibilité', 'إمكانية النفاذ'],
  lang: ['عرض بالعربية', 'Afficher en français'],
  profiles: ['Profils prêts', 'ملفات جاهزة'], listen: ['Écouter', 'الاستماع'], text: ['Texte', 'النص'], colors: ['Couleurs', 'الألوان'], nav: ['Se repérer', 'التنقّل'],
  read: ['Lire la page', 'اقرأ الصفحة'], stop: ['Arrêter la lecture', 'أوقف القراءة'], speed: ['Vitesse', 'السرعة'],
  r075: ['Lente', 'بطيئة'], r1: ['Normale', 'عادية'], r125: ['Rapide', 'سريعة'],
  size: ['Taille du texte', 'حجم النص'], smaller: ['Texte plus petit', 'نص أصغر'], larger: ['Texte plus grand', 'نص أكبر'],
  tts: ['Écouter au toucher', 'الاستماع باللمس'], spacing: ['Espacement', 'تباعد الأسطر'], dys: ['Police lisible', 'خط واضح'], links: ['Liens visibles', 'إبراز الروابط'],
  tap: ['Grands boutons', 'أزرار كبيرة'], cursor: ['Grand curseur', 'مؤشر كبير'], guide: ['Règle de lecture', 'مسطرة القراءة'], mask: ['Masque de lecture', 'قناع القراءة'], focus: ['Focus visible', 'إبراز التركيز'], calm: ['Moins de mouvement', 'حركة أقلّ'],
  c_auto: ['Auto', 'تلقائي'], c_light: ['Clair', 'فاتح'], c_dark: ['Sombre', 'داكن'], c_contrast: ['Contraste fort', 'تباين قوي'], c_gray: ['Gris', 'رمادي'], c_soft: ['Douces', 'هادئة'],
  p_vision: ['Malvoyance', 'ضعف البصر'], p_dys: ['Dyslexie', 'عسر القراءة'], p_lecture: ['Lecture difficile', 'صعوبة القراءة'], p_moteur: ['Handicap moteur', 'إعاقة حركية'], p_attention: ['Concentration', 'التركيز'], p_epilepsie: ['Épilepsie', 'الصرع'],
  reset: ['Tout remettre', 'إعادة الضبط'], keys: ['Raccourci : Alt + A', 'اختصار: Alt + A'],
  on: ['activé', 'مفعّل'], off: ['désactivé', 'غير مفعّل'], done: ['Réglages remis à zéro', 'أُعيد الضبط'], again: ['Touche encore pour ouvrir', 'المس مرّة أخرى للفتح']
};
const P = {
  access: '<circle cx="12" cy="4.5" r="2"/><path d="M4.5 8.5 12 10l7.5-1.5M12 10v5m-3.5 6L12 15l3.5 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>', play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none"/>',
  voice: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  tap: '<path d="M9 12V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0v4a6 6 0 0 1-6 6h-.6a5 5 0 0 1-4-2l-2.6-3.5a1.5 1.5 0 0 1 2.3-1.9L9 15"/>',
  spacing: '<path d="M9 6h11M9 12h11M9 18h11M4.5 4v16M2.8 6 4.5 4l1.7 2M2.8 18l1.7 2 1.7-2"/>', font: '<path d="M4.5 19 10.5 5h1.5l6 14M7.2 14h9.1"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  big: '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M8 12h8"/>', cursor: '<path d="M6 3.5 18.5 10 13 11.8 10.8 17.5z"/><path d="m13 11.8 5 5.2"/>',
  guide: '<path d="M3 5h18M3 19h18"/><rect x="3" y="10" width="18" height="4" rx="1"/>', mask: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9.5h18M3 14.5h18"/>',
  focus: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/><rect x="9" y="9" width="6" height="6" rx="1"/>', pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5M3.5 3.5v5h5"/>', view: '<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  keys: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/>'
};
const svg = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n]}</svg>`;

/* A : { $, x, esc, store, toast, say, read, lang, setLang, restyle } */
function Acces(A) {
  const { $, esc } = A, t = k => A.x(T[k][0], T[k][1]);
  const S = Object.assign({}, BASE, A.store.get('stem4all-affichage', {}));
  if (S.contrast && S.color === 'auto') S.color = 'contrast'; delete S.contrast;
  if (!SIZES.includes(S.fs)) S.fs = 16; if (!COLORS.includes(S.color)) S.color = 'auto'; if (!RATES.includes(S.rate)) S.rate = 1; if (!PROF[S.profile]) S.profile = '';
  let panel, fab, guide, mt, mb, lastY = innerHeight / 2, timer = 0, armed = null, armedAt = 0, lastPtr = 0, prete = false;

  const tile = (k, ic, cls) => `<button type="button" class="acc-t${cls ? ' ' + cls : ''}" data-tg="${k}" aria-pressed="${!!S[k]}">${svg(ic)}<span>${esc(t(k))}</span></button>`;
  const sec = (k, h) => `<section aria-labelledby="ac-${k}"><h3 id="ac-${k}">${esc(t(k))}</h3>${h}</section>`;
  function html() {
    const i = SIZES.indexOf(S.fs);
    return `<div class="acc-h"><h2 id="acc-t" tabindex="-1">${esc(t('title'))}<small>${esc(A.sous() || t('sub'))}</small></h2><button type="button" class="acc-x" data-ac="lang" lang="${A.x('ar', 'fr')}" aria-label="${esc(t('lang'))}">${A.x('ع', 'FR')}</button><button type="button" class="acc-x" data-ac="close" aria-label="${esc(t('close'))}">${svg('close')}</button></div>
    <div class="acc-b">${sec('profiles', `<div class="acc-g two">${Object.keys(PROF).map(k => `<button type="button" class="acc-t pf" data-pf="${k}" aria-pressed="${S.profile === k}">${svg(PIC[k])}<span>${esc(t('p_' + k))}</span></button>`).join('')}</div>`)}
    ${sec('listen', `<button type="button" class="btn pri lg acc-read" data-ac="read">${svg(speaking() ? 'stop' : 'play')}<span>${esc(t(speaking() ? 'stop' : 'read'))}</span></button><div class="acc-g one">${tile('tts', 'tap', 'pf')}</div><div class="acc-l"><span id="ac-rate">${esc(t('speed'))}</span><div class="seg" role="group" aria-labelledby="ac-rate">${RATES.map(r => `<button type="button" data-rate="${r}" aria-pressed="${S.rate === r}">${esc(t('r' + String(r).replace('.', '')))}</button>`).join('')}</div></div>`)}
    ${sec('text', `<div class="acc-st" role="group" aria-label="${esc(t('size'))}"><button type="button" data-ac="smaller" aria-label="${esc(t('smaller'))}" ${i <= 0 ? 'disabled' : ''}>A−</button><output aria-live="polite">${[100, 115, 125, 145, 160][i]} %</output><button type="button" data-ac="larger" aria-label="${esc(t('larger'))}" ${i >= SIZES.length - 1 ? 'disabled' : ''}>A+</button></div><div class="acc-g">${tile('spacing', 'spacing')}${tile('dys', 'font')}${tile('links', 'link')}</div>`)}
    ${sec('colors', `<div class="seg acc-c" role="group" aria-labelledby="ac-colors">${COLORS.map(c => `<button type="button" data-col="${c}" aria-pressed="${S.color === c}">${esc(t('c_' + c))}</button>`).join('')}</div>`)}
    ${sec('nav', `<div class="acc-g">${tile('tap', 'big')}${tile('cursor', 'cursor')}${tile('guide', 'guide')}${tile('mask', 'mask')}${tile('focus', 'focus')}${tile('calm', 'pause')}</div>`)}</div>
    <div class="acc-f"><button type="button" class="btn" data-ac="reset">${svg('reset')}<span>${esc(t('reset'))}</span></button><small>${esc(t('keys'))}</small></div>`;
  }
  const speaking = () => !!(root.speechSynthesis && root.speechSynthesis.speaking);
  const busy = () => TOG.some(k => S[k]) || S.fs !== 16 || S.color !== 'auto';

  function apply() {
    const h = document.documentElement;
    h.style.setProperty('--fs', S.fs + 'px'); h.dataset.contrast = S.color === 'contrast' ? 1 : 0; h.dataset.calm = S.calm; h.dataset.tap = S.tap;
    if (S.color === 'light' || S.color === 'dark') h.dataset.theme = S.color; else delete h.dataset.theme;
    ['spacing', 'dys', 'links', 'cursor', 'focus'].forEach(k => h.classList.toggle('a-' + k, !!S[k])); h.classList.toggle('a-gray', S.color === 'gray'); h.classList.toggle('a-soft', S.color === 'soft');
    if (!guide) { document.body.insertAdjacentHTML('beforeend', '<div class="acc-guide" aria-hidden="true" hidden></div><div class="acc-mt" aria-hidden="true" hidden></div><div class="acc-mb" aria-hidden="true" hidden></div>'); guide = $('.acc-guide'); mt = $('.acc-mt'); mb = $('.acc-mb'); }
    guide.hidden = !S.guide; mt.hidden = mb.hidden = !S.mask; move(lastY);
    if (fab) fab.classList.toggle('on', busy());
    if (!prete) A.store.set('stem4all-affichage', S); A.restyle();
  }
  /* la carte d'un élève est reconnue : la page prend son affichage, sans changer celui de l'appareil ; affiche() le rend */
  function affiche(v) { const d = v || (prete ? A.store.get('stem4all-affichage', {}) : null); if (!d) return; prete = !!v; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, BASE, d); apply(); render(); }
  function move(y) { lastY = y; if (S.guide) guide.style.transform = `translateY(${y}px)`; if (S.mask) { mt.style.height = Math.max(0, y - 60) + 'px'; mb.style.height = Math.max(0, innerHeight - y - 60) + 'px'; } }
  function render(focusSel) {
    if (!panel || panel.hidden) return; panel.innerHTML = html(); panel.setAttribute('aria-label', t('title'));
    if (focusSel) { const n = $(focusSel, panel); if (n) n.focus(); }
  }
  function shell() {
    fab = $('#disp'); fab.innerHTML = `${svg('access')}<span class="dot" aria-hidden="true"></span>`; fab.setAttribute('aria-label', t('open') + ' (Alt + A)'); fab.title = t('open'); fab.setAttribute('aria-controls', 'acc'); fab.setAttribute('aria-expanded', String(!!(panel && !panel.hidden)));
    fab.classList.toggle('on', busy()); render();
  }
  function open() {
    if (!panel) { panel = document.createElement('div'); panel.id = 'acc'; panel.className = 'a11y'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); panel.hidden = true; document.body.append(panel); panel.addEventListener('click', act); panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }); }
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true'); render(); $('#acc-t', panel).focus();
    clearInterval(timer); timer = setInterval(() => { const b = $('.acc-read', panel); if (b && b.dataset.s !== String(speaking())) { b.dataset.s = speaking(); b.innerHTML = `${svg(speaking() ? 'stop' : 'play')}<span>${esc(t(speaking() ? 'stop' : 'read'))}</span>`; } }, 400);
  }
  function close() { if (!panel || panel.hidden) return; panel.hidden = true; clearInterval(timer); fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
  const toggle = () => (panel && !panel.hidden ? close() : open());
  function set(k, v) { S[k] = v; S.profile = ''; apply(); }
  function reset() { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, BASE); apply(); A.toast(t('done')); }
  function act(e) {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset; let f = '';
    if (D.tg) { set(D.tg, S[D.tg] ? 0 : 1); A.toast(`${t(D.tg)} : ${t(S[D.tg] ? 'on' : 'off')}`); f = `[data-tg="${D.tg}"]`; }
    else if (D.pf) { if (S.profile === D.pf) reset(); else { const r = S.rate; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, BASE, PROF[D.pf], { rate: r, profile: D.pf }); apply(); A.toast(`${t('p_' + D.pf)} : ${t('on')}`); } f = `[data-pf="${D.pf}"]`; }
    else if (D.col) { set('color', D.col); f = `[data-col="${D.col}"]`; }
    else if (D.rate) { S.rate = +D.rate; apply(); f = `[data-rate="${D.rate}"]`; }
    else if (D.ac === 'close') return close();
    else if (D.ac === 'lang') { A.setLang(A.x('ar', 'fr')); f = '[data-ac="lang"]'; }
    else if (D.ac === 'read') { if (speaking()) root.speechSynthesis.cancel(); else A.read(); return; }
    else if (D.ac === 'smaller' || D.ac === 'larger') { const i = SIZES.indexOf(S.fs) + (D.ac === 'larger' ? 1 : -1); set('fs', SIZES[Math.max(0, Math.min(SIZES.length - 1, i))]); f = `[data-ac="${D.ac}"]:not(:disabled), .acc-st output`; }
    else if (D.ac === 'reset') { reset(); f = '[data-ac="reset"]'; }
    const y = $('.acc-b', panel).scrollTop; render(f); $('.acc-b', panel).scrollTop = y;
  }
  /* écouter au toucher : un texte se lit ; un bouton ou un lien se lit d'abord, et s'ouvre au second toucher */
  const SKIP = '#acc, #disp, canvas, .stage, .ctls, .pe, input, textarea, select, .blocklyDiv, [contenteditable]';
  const label = el => (el.getAttribute('aria-label') || el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  document.addEventListener('pointerdown', () => { lastPtr = Date.now(); }, true);
  document.addEventListener('click', e => {
    if (!S.tts || !e.target.closest || e.target.closest(SKIP)) return; const el = e.target.closest('p, li, h1, h2, h3, h4, a, button, label, td, th, dt, dd, summary, legend, small, b'); if (!el) return;
    const a = el.closest('a[href], button, summary, [role="tab"]'), txt = label(a || el); if (!txt) return;
    if (a) { if (armed === a && Date.now() - armedAt < 6000) { armed = null; return; } e.preventDefault(); e.stopImmediatePropagation(); armed = a; armedAt = Date.now(); A.say(txt); A.toast(t('again')); return; }
    A.say(txt);
  }, true);
  document.addEventListener('focusin', e => { if (!S.tts || Date.now() - lastPtr < 600 || e.target.closest(SKIP)) return; const s = label(e.target); if (s) A.say(s); });
  document.addEventListener('keydown', e => { if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyA') { e.preventDefault(); toggle(); } });
  document.addEventListener('pointermove', e => { if (S.guide || S.mask) move(e.clientY); }, { passive: true });
  document.addEventListener('touchmove', e => { if ((S.guide || S.mask) && e.touches[0]) move(e.touches[0].clientY); }, { passive: true });
  return { S, apply, affiche, shell, open, close, toggle };
}
root.HubAcces = Acces;
})(window);

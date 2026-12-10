/* Hub STEM4ALL · interface du module Rover : trouver, monter, câbler, conduire · by TunBraille · Project STEM4ALL
   A : outils de app.js ({ $, $$, x, lx, esc, ic, toast, say, hold, lab(), stage(), L(), next(), won() }) */
(function (root) {
'use strict';
root.HubRoverUI = function (A) {
  const { $, $$, x, esc, ic } = A, N = root.HUB.ROV, nm = id => x(N[id][0], N[id][1]), role = id => x(N[id][2], N[id][3]), U = root.HUB.U;
  const kind = id => N[id][4], twin = { mot: ['Moteur', 'محرّك'], whe: ['Roue', 'عجلة'] }, knm = id => twin[kind(id)] ? x(...twin[kind(id)]) : nm(id);
  const TOP = 'GND2 D13 D12 D11 D10 D9 D8 D7 D6 D5 D4 D3 D2 D1 D0'.split(' '), BOT = 'RST 3V3 5V GND GND3 VIN A0 A1 A2 A3 A4 A5'.split(' '), pn = p => p.replace(/^GND\d$/, 'GND');
  let kb = false, msg = '', bad = false, done = false, cmd = '', cmdT = 0, node = -1;
  const md = () => A.L().rv, steps = () => A.L().do || A.L().ask, lab = () => A.lab(), rv = () => { const s = A.stage(); return s && s.rv; };
  const cur = () => steps()[lab().k], txt = s => md() === 'wire' ? x(s[2], s[3]) : x(s[1], s[2]);

  function open() { msg = ''; bad = false; done = !!lab().win; cmd = ''; node = -1; }
  const tabs = () => ({ find: x('Trouver', 'أبحث'), build: x('Monter', 'أركّب'), wire: x('Brancher', 'أوصّل') })[md()];

  /* ------------------------------------------------ panneau : trouver, monter, câbler */
  function pane() {
    const el = $('#tp-b'); if (!el) return; const L = A.L(), l = lab(), S = steps(), c = cur(); let h = '';
    if (md() === 'build') h += `<h2>${x('Il te faut', 'تحتاج إلى')}</h2><div class="need">${[...new Set(S.map(s => kind(s[0])))].map(k => { const n = S.filter(s => kind(s[0]) === k); return `<span><b>${n.length}×</b> ${esc(knm(n[0][0]))}</span>`; }).join('')}</div><h2>${x('À faire', 'الخطوات')}</h2>`;
    if (md() === 'wire') h += c ? `<p class="ask">${x('Cherche la broche', 'ابحث عن المنفذ')} <b dir="ltr">${c[0]}</b></p><p>${txt(c)}</p>` : `<p class="idea">${x('Tous les fils sont branchés. Mets l’interrupteur sur marche.', 'كل الأسلاك موصولة. شغّل القاطع.')}</p>`;
    if (md() === 'wire') { const ok = new Set(S.slice(0, l.k).map(s => s[0])); const row = r => `<div class="pins">${r.map(p => `<button data-pin="${p}" class="${ok.has(pn(p)) ? 'ok' : ''}" aria-label="${x('Broche', 'المنفذ')} ${pn(p)}${ok.has(pn(p)) ? x(', branchée', '، موصول') : ''}">${pn(p)}</button>`).join('')}</div>`; h += `<div class="uno" role="group" aria-label="${x('Broches de l’Arduino Uno', 'منافذ Arduino Uno')}">${row(TOP)}<span aria-hidden="true">ARDUINO UNO</span>${row(BOT)}</div>`; }
    else { h += `<ol class="steps">${S.map((s, i) => `<li class="${i < l.k ? 'ok' : i === l.k ? 'now' : ''}" ${i === l.k ? 'aria-current="step"' : ''}><i>${i < l.k ? ic('check') : i + 1}</i><span>${i > l.k && md() === 'find' ? '…' : txt(s)}</span></li>`).join('')}</ol>`;
      if (c) { const ids = md() === 'find' ? Object.keys(N).filter(k => k !== 'base') : [...S.slice(l.k).map(s => s[0]), ...(L.more || [])].filter((v, i, a) => a.findIndex(q => kind(q) === kind(v)) === i).sort(); h += `<h2>${x('Touche la pièce en 3D, ou choisis son nom', 'المس القطعة في المشهد أو اختر اسمها')}</h2><div class="chips">${ids.map(id => `<button class="btn" data-rp="${id}">${esc(md() === 'find' ? nm(id) : knm(id))}</button>`).join('')}</div>`; } }
    h += `<p id="rmsg" role="status" class="${msg ? bad ? 'err' : 'good' : ''}">${msg}</p>`; el.innerHTML = h;
  }
  /* ------------------------------------------------ bandeau sous l'atelier */
  function controls() {
    const el = $('#ctls'), L = A.L(), l = lab();
    if (md() !== 'drive') {
      const c = cur(), n = steps().length, sw = md() === 'wire' ? `<div class="ctl"><span id="l-sw">${x('Interrupteur', 'القاطع')}</span><div class="seg" role="group" aria-labelledby="l-sw"><button data-sw="0" aria-pressed="${!l.S.parts.s.o.on}">${x('Arrêt', 'إيقاف')}</button><button data-sw="1" aria-pressed="${!!l.S.parts.s.o.on}">${x('Marche', 'تشغيل')}</button></div></div>` : '';
      el.innerHTML = `<div class="mis"><b>${c ? `${x('Geste', 'الخطوة')} ${l.k + 1} / ${n}` : x('Terminé', 'اكتمل')}</b><p>${c ? (md() === 'wire' ? `<b dir="ltr">${c[0]}</b> · ` : '') + txt(c) : { find: x('Tu connais toutes les pièces du rover.', 'أصبحت تعرف كل قطع العربة.'), build: x('Tout est en place.', 'كل شيء في مكانه.'), wire: l.S.parts.s && l.S.parts.s.o.on ? x('Le rover est vivant : un bip, et les phares clignotent.', 'العربة حيّة: صفير ومصابيح تومض.') : x('Mets l’interrupteur sur marche.', 'شغّل القاطع.') }[md()]}</p><div class="bar"><i style="width:${l.k / n * 100}%"></i></div></div>${sw}${c ? `<button class="btn" id="hint">${x('Indice', 'تلميح')}</button>` : `<a class="btn pri" href="#${A.next()}">${x('Activité suivante', 'النشاط التالي')} ${ic('next', 'flip')}</a>`}`; return;
    }
    el.innerHTML = `<div class="mw"><div class="mis"><p>${x(...L.ms)}</p><b><span id="mst"></span></b><div class="bar" id="mbar"><i style="width:0"></i></div></div><ol class="flow" aria-label="${x('Déroulement du programme', 'مراحل البرنامج')}">${L.flow.map(f => `<li>${x(f[1], f[2])}</li>`).join('')}</ol></div>${L.pad ? `<div class="pad" role="group" aria-label="${x('Commandes Bluetooth', 'أوامر Bluetooth')}">${[['F', x('Avant', 'أمام'), 'M12 5v14M6 11l6-6 6 6'], ['L', x('Gauche', 'يسار'), 'M19 12H5M11 6l-6 6 6 6'], ['S', x('Stop', 'قف'), 'M7 7h10v10H7z'], ['R', x('Droite', 'يمين'), 'M5 12h14M13 6l6 6-6 6'], ['B', x('Arrière', 'خلف'), 'M12 5v14M6 13l6 6 6-6']].map(([c, n, d]) => `<button class="p${c}" data-cmd="${c}" aria-label="${n}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`).join('')}</div><div class="ctl"><button class="btn" data-one="H">${x('Klaxon', 'البوق')}</button><button class="btn" data-one="P">${x('Phares', 'المصابيح')}</button></div>` : ''}${L.edit ? `<div class="ctl"><button class="btn" id="boxadd">${x('Ajouter une boîte', 'أضف صندوقاً')}</button><button class="btn" id="boxclr">${x('Vider l’arène', 'أفرغ الساحة')}</button></div>` : ''}`;
    const old = $('#stage .pad'), pd = $('.pad', el), big = matchMedia('(min-width: 761px)').matches; if (old) old.replaceWith(); if (pd && big) $('#stage').append(pd);      // sur grand écran, les flèches sont dans l'atelier
    $$('[data-cmd]').forEach(b => A.hold(b, on => drive(b.dataset.cmd, on))); node = -1;
  }
  const KEYS = { ArrowUp: 'F', ArrowDown: 'B', ArrowLeft: 'L', ArrowRight: 'R' };
  function drive(c, on) { const b = $(`[data-cmd="${c}"]`); if (b) b.classList.toggle('on', !!on); if (on) { cmd = c; cmdT = 1; } else if (cmd === c) { cmd = ''; lab().bt('S'); } }
  function key(k, on) { if (!A.L().pad || !KEYS[k]) return false; drive(KEYS[k], on); return true; }

  /* ------------------------------------------------ réponses */
  function refresh(focus) { pane(); controls(); if (focus) { const b = $('#tp-b [data-rp], #tp-b [data-pin]:not(.ok)') || $('#ctls a, #ctls [data-sw="1"]'); if (b && document.activeElement === document.body) b.focus({ preventScroll: true }); } }
  function say(t, b) { msg = t; bad = b; }
  function pick(id) {
    const l = lab(), c = cur(), v = rv(); if (!c || !N[id]) return;
    if (md() === 'find') { if (l.found(id)) { if (v) { v.ring(); v.tag(id); } say(`${esc(nm(id))} : ${role(id)}`, false); } else { if (v) v.shake(id); say(x(`Ça, c’est : ${esc(nm(id))}. ${role(id)} Cherche encore.`, `هذه: ${esc(nm(id))}. ${role(id)} واصل البحث.`), true); } }
    else if (md() === 'build') { const t = c[0]; if (v && !v.tray[id] && !l.L.do.slice(l.k).some(s => kind(s[0]) === kind(id))) { if (!(l.L.more || []).includes(id)) return; } if (l.mount(id, root.HUB)) { if (v) v.mounted(t, v.tray[id] ? id : t); say(`${esc(nm(t))} : ${role(t)}`, false); } else { if (v) v.shake(id); say(x(`${esc(knm(id))} : ${role(id)} Ce n’est pas encore son tour.`, `${esc(knm(id))}: ${role(id)} لم يحن دورها بعد.`), true); } }
    after();
  }
  function plug(p) { const l = lab(), c = cur(), v = rv(); if (!c || !p) return; if (l.plug(pn(p))) { if (v) { v.ring(); c[1].forEach(k => v.wire(k, true)); } say(x(`${pn(p)} : branché.`, `${pn(p)}: تمّ التوصيل.`), false); } else say(x(`Ça, c’est ${pn(p)}. Cherche ${c[0]}.`, `هذا ${pn(p)}. ابحث عن ${c[0]}.`), true); after(); }
  function after() { const l = lab(); refresh(kb);      // le focus ne bouge que si la réponse vient d'un bouton
    if (msg) A.live(msg.replace(/<[^>]+>/g, '') + (cur() && !bad ? ' ' + txt(cur()).replace(/<[^>]+>/g, '') : '')); if (l.win && !done) { done = true; A.won(); } }
  function hint() { const c = cur(), v = rv(); if (!c) return; if (v) v.ring(c[0]); say(md() === 'wire' ? x(`${c[0]} est entourée sur la carte.`, `${c[0]} محاط بدائرة على البطاقة.`) : x(`Regarde l’anneau : ${esc(md() === 'find' ? nm(c[0]) : knm(c[0]))}. ${role(c[0])}`, `انظر إلى الحلقة: ${esc(md() === 'find' ? nm(c[0]) : knm(c[0]))}. ${role(c[0])}`), false); pane(); }
  function click(h) { kb = false; if (md() === 'wire') { if (h.part === 'n' && h.pt) plug(rv().pin(h.pt)); } else if (h.part) pick(h.part); }
  /* clics du panneau ; renvoie true si le clic est traité */
  function act(b) {
    const D = b.dataset; kb = true; if (D.rp) pick(D.rp); else if (D.pin) plug(D.pin); else if (b.id === 'hint') hint(); else if (D.sw) { lab().S.parts.s.o.on = +D.sw; controls(); A.tools(); const n = $(`[data-sw="${D.sw}"]`); if (n) n.focus(); } else if (D.one) lab().bt(D.one);
    else if (b.id === 'boxclr') { lab().W.obs = []; if (rv()) rv().obstacles(); } else if (b.id === 'boxadd') { const W = lab().W; for (let i = 0; i < 40; i++) if (box(Math.random() * 2.5 - 1.25, Math.random() * 2.5 - 1.25, true)) break; void W; } else return false; return true;
  }
  function box(a, b, add) { const W = lab().W, i = W.obs.findIndex(o => Math.hypot(o.x - a, o.y - b) < 0.22); if (i >= 0) { if (add) return false; W.obs.splice(i, 1); } else { if (Math.hypot(W.x - a, W.y - b) < 0.38 || Math.hypot(W.x0 - a, W.y0 - b) < 0.38 || W.obs.length > 24) return false; W.obs.push({ k: 'box', x: a, y: b, w: 0.26, d: 0.26, a: Math.round(Math.random() * 6) * 0.26 }); } if (rv()) rv().obstacles(); return true; }
  function mapClick(e) { if (!A.L().edit) return; const r = e.currentTarget.getBoundingClientRect(), s = lab().W.size; box(((e.clientX - r.left) / r.width - 0.5) * s, (0.5 - (e.clientY - r.top) / r.height) * s); }

  /* ------------------------------------------------ mesures, plan, déroulement */
  const RD = () => [['d', x('Distance', 'المسافة')], ['v', x('Vitesse', 'السرعة')], ['m', x('Moteurs G · D', 'المحرّكان (يسار · يمين)')]];
  function reads() { $('#reads').innerHTML = md() === 'drive' ? RD().map(([k, n]) => `<div class="read"><small>${n}</small><b data-rd="${k}"></b></div>`).join('') : ''; }
  function slow() {
    if (md() !== 'drive') return; const l = lab(), W = l.W, P = l.S.parts, u = P.u.ok, d = W.sonar(), V = { d: u ? U.n(Math.min(400, d), 0) + ' cm' : '—', v: U.n(Math.abs(W.v) * 100, 0) + ' cm/s', m: U.n(P.g.w / 1.12 * 100, 0).replace(/^-0$/, '0') + ' · ' + U.n(P.h.w / 1.12 * 100, 0).replace(/^-0$/, '0') + ' %' }; $$('[data-rd]').forEach(e => { const t = V[e.dataset.rd].replace(/^-0 /, '0 '); if (e.textContent !== t) e.textContent = t; });
    const b = $('#mbar i'), s = $('#mst'); if (b) b.style.width = (l.win ? 100 : (l.pc || 0) * 100) + '%'; if (s) { const t = A.demo() ? x('Démonstration : à toi ensuite', 'مثال: ثم يأتي دورك') : l.win ? x('Mission réussie', 'نجحت المهمّة') : W.hits ? x(`${W.hits} choc${W.hits > 1 ? 's' : ''}`, `${W.hits} اصطدام`) : x('En cours', 'جارية'); if (s.textContent !== t) s.textContent = t; s.parentNode.parentNode.classList.toggle('ok', !!l.win && !A.demo()); } if (l.win && !done) { done = true; A.won(); } if (!l.win) done = false;
    const k = l.sk.n, src = l.codes[0]; if (k && k.src !== src) { k.src = src; k.mark = {}; const Q = src.split('\n'); A.L().flow.forEach((f, i) => { Q.forEach((q, n) => { if (q.includes(f[0]) && k.mark[n + 1] === undefined) k.mark[n + 1] = i; }); }); const fl = $('.flow'); if (fl) fl.hidden = !Object.keys(k.mark).length; } const n = k && P.n.alive && k.node !== undefined ? k.node : -1; if (n !== node) { node = n; $$('.flow li').forEach((e, i) => { e.classList.toggle('on', i === n); }); }
  }
  function map() {
    const c = $('#rmap'); if (!c) return; const W = lab().W, w = c.clientWidth, r = Math.min(devicePixelRatio || 1, 2); if (c.width !== Math.round(w * r)) c.width = c.height = Math.round(w * r); const g = c.getContext('2d'), s = w / W.size; g.setTransform(r * s, 0, 0, -r * s, c.width / 2, c.height / 2); g.fillStyle = A.css('--stage'); g.fillRect(-9, -9, 18, 18); g.strokeStyle = A.css('--line'); g.lineWidth = 1 / s; for (let i = -1; i <= 1; i += 0.5) { g.beginPath(); g.moveTo(i, -2); g.lineTo(i, 2); g.moveTo(-2, i); g.lineTo(2, i); g.stroke(); }
    W.obs.forEach((o, i) => { g.fillStyle = o.w <= 0.12 ? '#586A75' : o.k === 'cyl' ? ['#D8433A', '#1FA898'][i % 2] : ['#EE7F2F', '#3E86E0', '#9B6FDE'][i % 3]; g.save(); g.translate(o.x, o.y); g.rotate(o.a || 0); g.beginPath(); if (o.k === 'cyl') g.arc(0, 0, o.r, 0, 7); else g.rect(-o.w / 2, -o.d / 2, o.w, o.d); g.fill(); g.restore(); });
    g.strokeStyle = A.css('--copper'); g.lineWidth = 2.5 / s; g.lineJoin = 'round'; g.beginPath(); W.trail.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); W.flags.forEach((f, i) => { g.fillStyle = f.ok ? '#2E9E57' : A.css('--ink'); g.beginPath(); g.arc(f.x, f.y, 0.1, 0, 7); g.fill(); g.save(); g.translate(f.x, f.y); g.scale(1, -1); g.fillStyle = f.ok ? '#FFFFFF' : A.css('--surface'); g.font = '800 0.15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, 0, 0.01); g.restore(); });
    g.save(); g.translate(W.x, W.y); g.rotate(W.a); if (lab().S.parts.u.ok) { const d = Math.min(1.4, W.sonar() / 100); g.fillStyle = 'rgba(47,211,192,.35)'; g.beginPath(); g.moveTo(0.1, 0); g.lineTo(0.1 + d, d * 0.13); g.lineTo(0.1 + d, -d * 0.13); g.fill(); } g.fillStyle = A.css('--ink'); g.beginPath(); g.moveTo(0.14, 0); g.lineTo(-0.1, 0.09); g.lineTo(-0.1, -0.09); g.fill(); g.restore();
  }
  function frame(dt) { if (md() !== 'drive') return; if (cmd && (cmdT += dt) > 0.15) { cmdT = 0; lab().bt(cmd); } map(); }
  function alert() { const l = lab(), P = l.S.parts; if (md() !== 'drive') return null; if (!P.s.o.on) return [x('L’interrupteur est sur arrêt. Touche le bouton marche.', 'القاطع مطفأ. المس زر التشغيل.'), 0]; if (!P.n.alive) return [x('La carte n’est plus alimentée : vérifie les fils de la batterie.', 'لم تعد البطاقة مغذّاة: تثبّت من أسلاك البطارية.'), 1]; if (l.win) return [x('Mission réussie. Le quiz t’attend.', 'نجحت المهمّة. الاختبار ينتظرك.'), 0]; return null; }
  function describe() { const l = lab(); if (md() !== 'drive') { const c = cur(); return c ? `${x('Geste', 'الخطوة')} ${l.k + 1} / ${steps().length}. ${md() === 'wire' ? c[0] + '. ' : ''}${txt(c)}` : x('Activité terminée.', 'اكتمل النشاط.'); } const W = l.W, q = ((W.a0 - W.a) * 180 / Math.PI) % 360, a = Math.round(q > 180 ? q - 360 : q < -180 ? q + 360 : q), P = l.S.parts; return `${x(...A.L().ms)} ${x('Obstacle devant à', 'العائق في الأمام على بعد')} ${Math.round(Math.min(400, W.sonar()))} cm. ${Math.abs(W.v) < 0.01 && Math.abs(W.w) < 0.1 ? x('Le rover est à l’arrêt.', 'العربة متوقّفة.') : Math.abs(W.w) > 0.4 ? (W.w > 0 ? x('Il tourne à gauche.', 'تنعطف يساراً.') : x('Il tourne à droite.', 'تنعطف يميناً.')) : W.v > 0 ? x('Il avance.', 'تتقدّم.') : x('Il recule.', 'ترجع.')} ${x(`Il est à ${Math.round(W.home() * 100)} cm du départ${Math.abs(a) > 5 ? `, tourné de ${Math.abs(a)}° vers la ${a > 0 ? 'droite' : 'gauche'}` : ''}.`, `على بعد ${Math.round(W.home() * 100)} cm من الانطلاق${Math.abs(a) > 5 ? `، مستديرة ${Math.abs(a)}° نحو ${a > 0 ? 'اليمين' : 'اليسار'}` : ''}.`)} ${W.hits ? x(`${W.hits} choc.`, `${W.hits} اصطدام.`) : ''} ${P.l.on > 0.1 ? x('Phares allumés.', 'المصابيح مشتعلة.') : ''}`; }
  const tip = h => h.part && N[h.part] ? `<b>${md() === 'find' ? '?' : esc(md() === 'wire' && h.part === 'n' && h.pt && rv().pin(h.pt) ? pn(rv().pin(h.pt)) : md() === 'build' ? knm(h.part) : nm(h.part))}</b>${md() === 'find' ? '' : role(h.part)}` : '';
  return { open, tabs, pane, controls, reads, slow, frame, click, act, key, alert, describe, tip, mapClick };
};
})(window);

/* Hub STEM4ALL · atelier libre : projets du jeune, composants câblés tout seuls sur l'Arduino Uno · by TunBraille · Project STEM4ALL
   Un projet : { i, n nom, p [{ c composant, b broches, o réglages }], m activité dont on reprend le montage, t date } */
(function (root) {
'use strict';
const D = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'], P = ['9', '10', '11', '6', '5', '3'], AN = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
const env = (e, min, max, u, l, st) => ({ k: 'env', e, min, max, st: st || 1, u, l });
const COL = [['red', ['Rouge', 'أحمر']], ['green', ['Verte', 'أخضر']], ['yellow', ['Jaune', 'أصفر']], ['blue', ['Bleue', 'أزرق']], ['white', ['Blanche', 'أبيض']]];
/* t pièce 3D · w largeur · a placée devant (broches analogiques) · s signaux [borne, famille de broches, couleur du fil, nom] · v borne +, g borne − */
const C = {
  led: { t: 'ledmod', w: 2.4, s: [['sig', 'P', 'o']], g: 'gnd', o: { c: 'red' }, n: ['LED', 'مصباح LED'], d: ['S’allume et se règle.', 'يشتعل ويُضبط ضوؤه.'] },
  rgb: { t: 'rgbmod', w: 3.2, s: [['r', 'P', 'r', ['rouge', 'أحمر']], ['g', 'P', 'g', ['vert', 'أخضر']], ['b', 'P', 'b', ['bleu', 'أزرق']]], g: 'gnd', n: ['LED RVB', 'مصباح RGB'], d: ['Toutes les couleurs.', 'كل الألوان.'] },
  btn: { t: 'btnmod', w: 2.8, s: [['out', 'D', 'b']], v: 'vcc', g: 'gnd', n: ['Bouton', 'زر ضغط'], d: ['Donne HIGH quand on appuie.', 'يعطي HIGH عندما نضغط.'] },
  buz: { t: 'buzzer', w: 2.6, s: [['+', 'D', 'p']], g: '-', n: ['Buzzer', 'طنّان'], d: ['Joue des notes.', 'يعزف نغمات.'] },
  srv: { t: 'servo', w: 3.2, s: [['sig', 'D', 'o']], v: 'vcc', g: 'gnd', n: ['Servomoteur', 'محرّك سيرفو'], d: ['Va à un angle précis.', 'يذهب إلى زاوية محدّدة.'] },
  mot: { t: 'l9110', w: 3.8, s: [['ia', 'P', 'y', ['avant', 'أمام']], ['ib', 'P', 'g', ['arrière', 'خلف']]], v: 'vcc', g: 'gnd', plus: 'motor', n: ['Moteur avec pilote', 'محرّك مع مشغّله'], d: ['Tourne dans les deux sens.', 'يدور في الاتجاهين.'] },
  son: { t: 'sonar', w: 3.6, s: [['trig', 'D', 'y', ['TRIG', 'TRIG']], ['echo', 'D', 'g', ['ECHO', 'ECHO']]], v: 'vcc', g: 'gnd', one: 1, n: ['Distance (ultrasons)', 'المسافة (فوق صوتي)'], d: ['Mesure en centimètres.', 'يقيس بالسنتيمتر.'] },
  dht: { t: 'dht', w: 2.8, s: [['data', 'D', 'y']], v: 'vcc', g: 'gnd', one: 1, n: ['Température et humidité', 'الحرارة والرطوبة'], d: ['Capteur DHT11.', 'حسّاس DHT11.'] },
  pot: { t: 'potmod', w: 2.8, a: 1, s: [['out', 'A', 'y']], v: 'vcc', g: 'gnd', o: { x: 0.5 }, n: ['Potentiomètre', 'مقاومة متغيّرة'], d: ['Un bouton à tourner.', 'زر ندوّره.'] },
  ldr: { t: 'ldrmod', w: 2.8, a: 1, s: [['out', 'A', 'y']], v: 'vcc', g: 'gnd', n: ['Lumière', 'الضوء'], d: ['Mesure la lumière de la pièce.', 'يقيس ضوء الغرفة.'] },
  sol: { t: 'soil', w: 3.6, a: 1, s: [['out', 'A', 'y']], v: 'vcc', g: 'gnd', one: 1, n: ['Humidité du sol', 'رطوبة التربة'], d: ['Pour une plante.', 'لنبتة.'] },
  ecr: { t: 'oled', w: 3.6, a: 1, s: [['sda', 'SDA', 'g'], ['scl', 'SCL', 'b']], v: 'vcc', g: 'gnd', one: 1, n: ['Écran OLED', 'شاشة OLED'], d: ['Affiche du texte.', 'تعرض نصّاً.'] }
};
const fam = f => f === 'P' || f === 'D' ? D : f === 'A' ? AN : f === 'SDA' ? ['A4'] : ['A5'], first = f => f === 'P' ? P.concat(D) : f === 'D' ? ['2', '4', '7', '8', '12', '13', '3', '5', '6', '9', '10', '11'] : fam(f);
const used = p => new Set(p.flatMap(q => q.b));
/* ajoute un composant sur les premières broches libres ; null s'il n'y a plus de place */
function add(p, c) { const d = C[c], u = used(p), b = []; if (d.one && p.some(q => q.c === c)) return null; for (const s of d.s) { const n = first(s[1]).find(x => !u.has(x)); if (!n) return null; u.add(n); b.push(n); } const q = { c, b }; if (d.o) q.o = Object.assign({}, d.o); p.push(q); return q; }
const pinT = b => /^A/.test(b) ? b : 'D' + b;

/* projet → montage au format des leçons (voir m1.js) */
function build(pr, HUB) {
  const base = { a: { t: pr.n, i: '', l: [] }, y: [], q: null, own: 1 };
  if (pr.m && HUB.L[pr.m]) { const L = HUB.L[pr.m], v = L.va ? L.va.v[L.va.d] : L; const o = Object.assign({}, L, v, base, { va: null, m: null, ide: 0, carte: 0, trous: 0, px: null, df: null }); if (L.rv) Object.assign(o, { goal: null, flow: [], edit: 1, ms: ['Arène libre : invente ta mission. Touche le plan pour poser une boîte.', 'ساحة حرّة: ابتكر مهمّتك. المس المخطّط لتضع صندوقاً.'] }); return o; }
  const p = { uno: ['uno', [0, 0], {}] }, w = [], c = [], r = [], e = new Set(), back = [], front = []; let snd = 0;
  pr.p.forEach((q, i) => { const d = C[q.c]; if (d) (d.a ? front : back).push([q, d, 'c' + i]); });
  const place = (row, z, dz) => { for (let i = 0; i < row.length;) { let W = 0, n = 0; while (i + n < row.length && (n === 0 || W + row[i + n][1].w + 0.7 <= 19)) { W += row[i + n][1].w + 0.7; n++; } let x = -(W - 0.7) / 2; for (const [q, d, id] of row.slice(i, i + n)) { const X = +(x + d.w / 2).toFixed(2), o = Object.assign({}, q.o, d.a ? { back: 1 } : {}); if (q.b.length === 1) o.tag = pinT(q.b[0]); p[id] = [d.t, [X, z], o]; if (d.plus) p[id + 'm'] = [d.plus, [X, z - 4.6], { fan: 1 }]; x += d.w + 0.7; } if (row.slice(i, i + n).some(k => k[1].plus)) z += dz * 0.8; i += n; z += dz; } };
  place(back, -6.2, -5.2); place(front, 5.8, 5);
  [...back, ...front].forEach(([q, d, id]) => {
    d.s.forEach((s, k) => w.push(`uno.${pinT(q.b[k])} ${id}.${s[0]} ${s[2]}`)); if (d.v) w.push(`uno.5V ${id}.${d.v} r`); w.push(`uno.${d.a ? 'GND' : 'GND2'} ${id}.${d.g} k`); if (d.plus) w.push(`${id}.ma ${id}m.+ r`, `${id}.mb ${id}m.- k`);
    const T = (f, a) => [`${f} (${pinT(q.b[0])})`, `${a} (${pinT(q.b[0])})`];
    if (q.c === 'btn') c.push({ k: 'btn', id, l: T('Appuyer', 'اضغط') }); if (q.c === 'pot') c.push({ k: 'rng', id, o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: T('Potentiomètre', 'المقاومة المتغيّرة') }); if (q.c === 'led') c.push({ k: 'opt', id, o: 'c', v: COL, l: T('Couleur', 'اللون'), keep: q });
    if (q.c === 'ldr') e.add('light'); if (q.c === 'son') e.add('dist'); if (q.c === 'dht') { e.add('temp'); e.add('hum'); } if (q.c === 'sol') e.add('water'); if (q.c === 'buz') snd = 1; if (d.a && q.b.length === 1) r.push(`V uno.${q.b[0]} uno.GND`);
  });
  const E = { light: env('light', 0, 1, '%', ['Lumière de la pièce', 'ضوء الغرفة'], 0.01), dist: env('dist', 3, 100, 'cm', ['Distance de l’obstacle', 'بُعد العائق']), temp: env('temp', 0, 45, '°C', ['Température', 'الحرارة']), hum: env('hum', 10, 95, '%', ['Humidité', 'الرطوبة']), water: env('water', 0, 100, '%', ['Eau dans la terre', 'الماء في التربة']) };
  e.forEach(k => c.push(E[k])); return Object.assign(base, { p, w: w.join(' | '), cd: { uno: 0 }, c, r, snd, z: pr.p.length ? undefined : 0.8 });
}
/* blocs tout prêts pour les composants du projet, avec leurs broches */
function useful(pr, fly) {
  const out = [], seen = new Set(), sh = v => ({ P: { shadow: { type: 'l_pin', fields: { V: v } } } }), lv = v => ({ V: { shadow: { type: 'l_lvl', fields: { V: v } } } }), put = (t, f, i) => { const b = fly(t, f, i), k = JSON.stringify(b); if (!seen.has(k)) { seen.add(k); out.push(b); } };
  (pr.p || []).forEach(q => { const b = q.b, a = P.includes(b[0]); if (q.c === 'led') { put('io_dw', null, Object.assign(sh(b[0]), lv('HIGH'))); put('io_dw', null, Object.assign(sh(b[0]), lv('LOW'))); if (a) put('io_aw', null, sh(b[0])); } else if (q.c === 'rgb' || q.c === 'mot') b.forEach(n => put('io_aw', null, sh(n))); else if (q.c === 'btn') put('io_dr', null, sh(b[0])); else if (q.c === 'buz') { put('s_tone', null, sh(b[0])); put('s_off', null, sh(b[0])); } else if (q.c === 'srv') put('sv_to', { P: b[0] }); else if (q.c === 'son') put('x_dist', { A: b[0], B: b[1] }); else if (q.c === 'dht') { put('x_temp', { P: b[0] }); put('x_hum', { P: b[0] }); } else if (q.c === 'ecr') put('e_show'); else put('io_ar', null, sh(b[0])); });
  if (out.length) put('t_wait'); return out;
}
const clean = d => { if (!d || typeof d !== 'object') return null; const p = []; (Array.isArray(d.p) ? d.p : []).slice(0, 12).forEach(q => { const c = q && C[q.c]; if (!c || !Array.isArray(q.b) || q.b.length !== c.s.length || !q.b.every((b, i) => fam(c.s[i][1]).includes(b))) return; const r = { c: q.c, b: q.b.slice() }; if (c.o) r.o = Object.assign({}, c.o, q.o && q.o.c && COL.some(k => k[0] === q.o.c) ? { c: q.o.c } : {}); p.push(r); }); return { n: String(d.n || 'Projet').slice(0, 60), p, m: typeof d.m === 'string' ? d.m : undefined }; };

/* ================================================================ pages */
function Libre(A) {
  const { $, x, lx, esc, ic, store, HUB, F } = A, K = root.HubBlocs; let list = store.get('stem4all-projets', []); if (!Array.isArray(list)) list = [];
  const keep = () => store.set('stem4all-projets', list), get = i => list.find(q => 'P-' + q.i === i), sync = pr => { const i = 'P-' + pr.i; HUB.L[i] = build(pr, HUB); F[i] = { t: pr.n, i: '', l: [], h: '', c: [{ n: '', py: false, c: K.VIERGE }] }; return i; };
  function make(d, code) { const pr = Object.assign({ i: Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), t: Date.now() }, d); list.unshift(pr); keep(); const i = sync(pr); if (code) A.prog().put(i, code); return i; }
  const fresh = () => { const b = x('Mon projet', 'مشروعي'); let n = list.length + 1; while (list.some(q => q.n === `${b} ${n}`)) n++; return `${b} ${n}`; };
  const what = pr => pr.m && HUB.L[pr.m] ? x('Montage : ', 'التركيب: ') + A.title(pr.m) : pr.p.length ? [...new Set(pr.p.map(q => lx(C[q.c].n)))].slice(0, 3).join(' · ') : x('Arduino Uno seul', 'Arduino Uno وحدها');
  /* trois projets pour démarrer : on garde le montage d'une activité et on change le programme */
  const STARTS = [['M2-A02', ['Ma lumière qui clignote', 'ضوئي الذي يومض'], ['Une LED qui clignote à ton rythme.', 'مصباح LED يومض على إيقاعك.'], 'bolt'],
    ['M2-A09', ['Mon mini piano', 'بيانوي الصغير'], ['Des boutons qui jouent des notes.', 'أزرار تعزف نغمات.'], 'voice'],
    ['M2-A07', ['Mon radar', 'راداري'], ['Un capteur qui mesure la distance.', 'حسّاس يقيس المسافة.'], 'wifi']];
  function page() {
    const M = A.mods(); $('#main').innerHTML = `<div class="page"><div class="sec-h"><div><h1>${x('Atelier libre', 'الورشة الحرّة')}</h1><p>${x('Ajoute des pièces, programme-les, puis teste. C’est ton projet.', 'أضف القطع وبرمجها ثم جرّب. إنه مشروعك.')}</p></div><button class="btn pri lg" data-la="new">${ic('plus')}${x('Nouveau projet', 'مشروع جديد')}</button></div>
    <section class="grp"><h2>${x('Pour démarrer', 'للبداية')}</h2><div class="starts">${STARTS.map(([m, n, d, i]) => HUB.L[m] ? `<article class="card part path"><span class="lico" aria-hidden="true">${ic(i)}</span><h3>${lx(n)}</h3><p>${lx(d)}</p><button class="btn pri" data-la="st" data-lm="${m}" data-ln="${esc(lx(n))}">${x('Commencer ce projet', 'ابدأ هذا المشروع')}</button></article>` : '').join('')}</div></section>
    <section class="grp"><h2>${x('Mes projets', 'مشاريعي')}</h2>${list.length ? `<ul class="prj">${list.map(pr => `<li class="card"><a href="#P-${pr.i}"><b><bdi>${esc(pr.n)}</bdi></b><small>${what(pr)}</small></a><button class="btn ic" data-ld="${pr.i}" aria-label="${x('Supprimer', 'احذف')} ${esc(pr.n)}" title="${x('Supprimer', 'احذف')}">${ic('trash')}</button></li>`).join('')}</ul>` : `<p class="lead">${x('Pas encore de projet. Commence par un Arduino Uno et une LED.', 'لا مشاريع بعد. ابدأ ببطاقة Arduino Uno ومصباح LED.')}</p>`}</section>
    <section class="grp"><h2>${x('Partir d’un montage tout fait', 'الانطلاق من تركيب جاهز')}</h2><p class="lead">${x('Tu gardes les composants et les fils d’une activité, et tu écris un autre programme.', 'تحتفظ بمكوّنات نشاط وأسلاكه، وتكتب برنامجاً آخر.')}</p><form class="bar2" id="lfrom"><label class="sr" for="lsel">${x('Montage', 'التركيب')}</label><select id="lsel" class="inp">${Object.keys(M).map(m => { const o = HUB.order.filter(i => i.startsWith(m) && F[i].c.length && !F[i].c.some(c => c.py) && F[i].c.length === 1 && (!HUB.L[i].rv || HUB.L[i].rv === 'drive')); return o.length ? `<optgroup label="${lx(M[m].t)}">${o.map(i => `<option value="${i}">${A.title(i)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select><button class="btn">${x('Créer le projet', 'أنشئ المشروع')}</button></form></section></div>`;
  }
  /* onglet Monter : composants du projet et broches */
  function pane(el, i) {
    const pr = get(i); if (pr.m) { el.innerHTML = `<p>${x('Ce projet reprend le montage de', 'يستعمل هذا المشروع تركيب')} <a href="#${pr.m}">${A.title(pr.m)}</a>. ${x('Les broches sont dans l’onglet Câbler.', 'المنافذ في تبويب «أوصّل».')}</p>`; return; }
    const u = used(pr.p), sel = (q, n, s, k) => `<label>${s[3] ? lx(s[3]) : x('Broche', 'المنفذ')} <select class="inp" data-lp="${n}" data-lk2="${k}" dir="ltr">${fam(s[1]).map(b => `<option value="${b}" ${q.b[k] === b ? 'selected' : ''} ${u.has(b) && q.b[k] !== b ? 'disabled' : ''}>${P.includes(b) ? '~' : ''}${pinT(b)}</option>`).join('')}</select></label>`;
    el.innerHTML = `<h2>${x('Sur la carte', 'على البطاقة')}</h2>${pr.p.length ? `<ul class="cps">${pr.p.map((q, n) => `<li><b>${lx(C[q.c].n)}</b><span class="pp">${C[q.c].s.map((s, k) => fam(s[1]).length > 1 ? sel(q, n, s, k) : `<span class="num" dir="ltr">${s[0].toUpperCase()} ${q.b[k]}</span>`).join('')}</span><button class="btn ic" data-lr="${n}" aria-label="${x('Enlever', 'أزل')} ${lx(C[q.c].n)} ${pinT(q.b[0])}" title="${x('Enlever', 'أزل')}">${ic('trash')}</button></li>`).join('')}</ul>` : `<p>${x('Rien pour l’instant. Touche un composant : il se branche tout seul.', 'لا شيء بعد. المس مكوّناً فيوصل نفسه.')}</p>`}
    <h2>${x('Ajouter', 'أضف')}</h2><div class="adds">${Object.keys(C).map(c => `<button class="add" data-lc="${c}" ${add(pr.p.slice(), c) && pr.p.length < 12 ? '' : 'disabled'}><b>${lx(C[c].n)}</b><small>${lx(C[c].d)}</small></button>`).join('')}</div>`;
  }
  function act(b) {
    const d = b.dataset, pr = get(A.cur() || ''); const redo = () => { keep(); sync(pr); A.remount(); };
    if (d.la === 'new') location.hash = make({ n: fresh(), p: [] }); else if (d.la === 'st') location.hash = make({ n: d.ln, p: [], m: d.lm }); else if (d.ld) { const i = list.findIndex(q => q.i === d.ld), q = list[i]; list.splice(i, 1); keep(); page(); A.undo(x('Projet supprimé', 'حُذف المشروع'), () => { list.splice(i, 0, q); keep(); if ($('[data-la="new"]')) page(); }, () => A.prog().forget('P-' + q.i)); }
    else if (d.lc && pr) { const q = add(pr.p, d.lc); if (!q) return true; redo(); A.toast(`${lx(C[d.lc].n)} : ${q.b.map(pinT).join(', ')}`); const f = $(`[data-lc="${d.lc}"]`); if (f && !f.disabled) f.focus({ preventScroll: true }); } else if (d.lr !== undefined && pr) { pr.p.splice(+d.lr, 1); redo(); } else return false; return true;
  }
  document.addEventListener('change', e => { const d = e.target.dataset, pr = d.lp !== undefined && get(A.cur() || ''); if (pr) { pr.p[+d.lp].b[+d.lk2] = e.target.value; keep(); sync(pr); A.remount(); const s = $(`[data-lp="${d.lp}"][data-lk2="${d.lk2}"]`); if (s) s.focus({ preventScroll: true }); } });
  document.addEventListener('submit', e => { if (e.target.id !== 'lfrom') return; e.preventDefault(); const m = $('#lsel').value; location.hash = make({ n: fresh(), p: [], m }); });
  document.addEventListener('input', e => { if (e.target.id !== 'pname') return; const pr = get(A.cur() || ''); if (!pr) return; pr.n = e.target.value.trim().slice(0, 60) || x('Sans nom', 'دون اسم'); keep(); sync(pr); });
  const take = d => { const c = clean(d); if (!c || c.m && !HUB.L[c.m]) return null; return make(c, typeof d.s === 'string' ? d.s.slice(0, 2e5) : ''); };
  return { page, pane, act, get, open: i => { const pr = get(i); return pr ? sync(pr) : null; }, data: i => { const pr = get(i); return { n: pr.n, p: pr.p, m: pr.m }; }, take, useful: i => { const pr = get(i), u = pr.m ? null : useful(pr, root.HubBlocsUI.fly); if (u) u.title = x('Mes composants', 'مكوّناتي'); return u || pr.m; }, color: (i, q, v) => { if (q) { q.o = Object.assign({}, q.o, { c: v }); keep(); } } };
}
const api = { C, add, build, useful, clean, Libre };
if (typeof module !== 'undefined') module.exports = api; else root.HubLibre = api;
})(typeof window !== 'undefined' ? window : globalThis);

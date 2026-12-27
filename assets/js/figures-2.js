/* Hub STEM4ALL · figures interactives du cours, 2 sur 2 : modules, capteurs, commandes, puces et cartes · by TunBraille · Project STEM4ALL
   Même format que figures-1.js. */
(function (root) {
'use strict';
const S = root.HubSchemas || (typeof require === 'function' ? require('./schemas.js') : null), K = root.HubFigures || (typeof require === 'function' ? require('./figures-1.js') : null);
const { txt, tr, fil, noeud, fleche } = S, { F, nb, ohm, x, borne, c1, li, re, ro, cable, lampe, past, resi, pile, lit, courbe, creneaux, diviseur, PI } = K;
const mu = (a, b, s, k = 'middle') => txt(a, b, s, { a: k, s: 13, c: 'mu' }), gros = (a, b, s, z = 22, k = 'middle') => txt(a, b, s, { a: k, s: z });
const OUI = [[1, ['1', '1']], [0, ['0', '0']]];

/* ------------------------------------------------------------ alimentation 12 V : du mur au courant continu */
F.psu12 = [{
  n: ['Du mur jusqu’au moteur', 'من الحائط إلى المحرّك'], h: 202,
  c: [['s', 'z', 0, ['étape', 'المرحلة'], [[0, ['dans le mur', 'في الحائط']], [1, ['redressé', 'بعد التقويم']], [2, ['lissé et réglé', 'بعد التنعيم والضبط']]]]],
  d: (s, ar) => { const f = t => s.z === 2 ? 0.62 : s.z ? Math.abs(Math.sin(t)) : Math.sin(t); let d = '', g = li(40, 92, 348, 92, 'ax'); for (let i = 0; i <= 160; i++) d += (i ? 'L' : 'M') + c1(40 + i * 1.925) + ' ' + c1(92 - 62 * f(i / 160 * 4 * PI)); [0, 10, 20, 30, 40].forEach(q => { g += li(40 + q * 7.7, 92, 40 + q * 7.7, 97, 'ax') + txt(40 + q * 7.7, 176, String(q), { a: 'middle', c: 'gr' }); }); return g + tr(d, 'cv') + txt(32, 38, '+', { a: 'end' }) + txt(32, 156, '−', { a: 'end' }) + txt(348, 197, x(ar, 'temps (ms)', 'الزمن (ms)'), { a: 'end', c: 'nx' }) + (s.z === 2 ? txt(346, 44, '12 V', { a: 'end' }) : s.z ? '' : txt(346, 24, '230 V', { a: 'end' })); },
  o: (s, ar) => [x(ar, 'Le courant du mur va dans un sens, puis dans l’autre, 100 fois par seconde.', 'تيار الحائط يسير في اتجاه ثم في الآخر، 100 مرة في الثانية.'), x(ar, 'Des diodes remettent toutes les bosses du même côté : le courant ne change plus de sens.', 'تضع الديودات كل الموجات في جهة واحدة: لم يعد التيار يغيّر اتجاهه.'), x(ar, 'Un condensateur bouche les creux et un circuit règle la tension : {12 V}, bien stables.', 'يملأ مكثّف الفراغات وتضبط دارة الجهد: {12 V} مستقرّة.')][s.z]
}];

/* ------------------------------------------------------------ PWM */
F.ledmod = [{
  n: ['Allumer une partie du temps', 'التشغيل جزءاً من الوقت'], h: 160,
  c: [['r', 'v', [0, 255, 1, 128], ['valeur de analogWrite()', 'قيمة analogWrite()'], v => String(v)]],
  d: (s, ar) => { const k = s.v / 255, L = []; for (let i = 0; i < 4; i++) L.push([k || 0.0001, 1], [1 - k || 0.0001, 0]); return li(34, 116, 240, 116, 'ax') + txt(28, 46, '5 V', { a: 'end', c: 'gr' }) + txt(28, 114, '0', { a: 'end', c: 'gr' }) + tr(k >= 1 ? 'M34 42H240' : k <= 0 ? 'M34 110H240' : creneaux(L, 34, 240, 110, 42), 'cv') + li(34, 110 - 68 * k, 240, 110 - 68 * k, 'rf') + txt(240, 138, x(ar, '4 périodes, 8 ms', '4 دورات، 8 ms'), { a: 'end', c: 'nx' }) + lampe(304, 76, k, 22) + gros(304, 138, nb(k * 100, 0) + ' %', 20); },
  o: (s, ar) => { const p = nb(s.v / 2.55, 0); return x(ar, `{${s.v} ÷ 255 = ${p} %} du temps allumée. La LED s’allume et s’éteint 490 fois par seconde : ton œil voit une lumière ${s.v < 5 ? 'éteinte' : s.v < 90 ? 'faible' : s.v < 200 ? 'moyenne' : 'forte'}.`, `{${s.v} ÷ 255 = ${p} %} من الوقت مشتعل. يشتعل المصباح وينطفئ 490 مرة في الثانية: ترى عينك ضوءاً ${s.v < 5 ? 'منعدماً' : s.v < 90 ? 'ضعيفاً' : s.v < 200 ? 'متوسطاً' : 'قوياً'}.`); }
}];

/* ------------------------------------------------------------ anneau de LED */
F.ring = [{
  n: ['Combien de courant ?', 'كم من التيار؟'], h: 206,
  c: [['r', 'n', [0, 12, 1, 4], ['LED allumées en blanc', 'المصابيح المشتعلة بالأبيض'], v => String(v)]],
  d: (s, ar) => { let g = ro(98, 100, 82, 'app') + ro(98, 100, 48, 'fond'); for (let i = 0; i < 12; i++) { const a = -PI / 2 + i * PI / 6, X = 98 + 65 * Math.cos(a), Y = 100 + 65 * Math.sin(a); g += (i < s.n ? ro(X, Y, 15, 'halo', 'opacity:.5') : '') + re(X - 8, Y - 8, 16, 16, i < s.n ? 'jn2' : 'eteint', 3); } const Y = v => 184 - v * 0.21, m = s.n * 60; return g + gros(98, 106, String(s.n)) + re(214, Y(720), 30, 720 * 0.21, 'jauge', 5) + (m ? re(216, Y(m) + 2, 26, m * 0.21 - 4, 'plein', 3) : '') + li(208, Y(500), 250, Y(500), 'rf') + txt(256, Y(500) + 5, '500 mA', { s: 13 }) + mu(256, Y(500) + 21, x(ar, 'port USB', 'منفذ USB'), 'start') + li(208, Y(20), 250, Y(20), 'rf') + txt(256, Y(20) + 5, '20 mA', { s: 13 }) + mu(256, Y(20) + 21, x(ar, 'une broche', 'منفذ واحد'), 'start') + txt(229, 24, m + ' mA', { a: 'middle' }); },
  o: (s, ar) => { const m = s.n * 60; return x(ar, `{${s.n} × 60 = ${m} mA}. ${!m ? 'Tout est éteint.' : m > 500 ? 'C’est trop pour le port USB : il faut une alimentation 5 V à part.' : 'C’est trop pour une broche : l’anneau prend son courant sur le 5 V.'} Pour choisir les couleurs, la carte envoie toujours {12 × 24 = 288 bits}.`, `{${s.n} × 60 = ${m} mA}. ${!m ? 'كل شيء مطفأ.' : m > 500 ? 'هذا كثير على منفذ USB: يلزم مصدر 5 V مستقلّ.' : 'هذا كثير على منفذ واحد: تأخذ الحلقة تيارها من 5 V.'} ولاختيار الألوان ترسل البطاقة دائماً {12 × 24 = 288 bits}.`); }
}];

/* ------------------------------------------------------------ afficheur 7 segments */
const CHIF = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
F.seg7 = [{
  n: ['Écris un chiffre', 'اكتب رقماً'], h: 206,
  c: [['s', 'k', 3, ['chiffre', 'الرقم'], [...Array(10).keys()].map(i => [i, String(i)])]],
  d: (s, ar) => { const C = CHIF[s.k], P = [[54, 26, 0], [106, 32, 1], [106, 102, 1], [54, 166, 0], [44, 102, 1], [44, 32, 1], [54, 96, 0]]; let g = re(24, 8, 116, 190, 'puce', 10); P.forEach(([a, b, v], i) => { const o = C[i] === '1'; g += re(a, b, v ? 14 : 56, v ? 62 : 14, o ? 'seg on' : 'seg', 6); }); 'abcdefg'.split('').forEach((q, i) => { const o = C[i] === '1', X = 172 + i * 27; g += txt(X, 78, q, { a: 'middle' }) + re(X - 11.5, 88, 23, 30, o ? 'jn2' : 'f', 5) + txt(X, 109, C[i], { a: 'middle', c: o ? 'enc2' : '' }); }); return g + mu(253, 142, x(ar, 'le code envoyé par la carte', 'الرمز الذي ترسله البطاقة')); },
  o: (s, ar) => { const L = 'abcdefg'.split('').filter((q, i) => CHIF[s.k][i] === '1'); return x(ar, `Pour écrire ${s.k}, on allume ${L.length} segments : ${L.join(', ')}. {${L.length} × 9 = ${L.length * 9} mA} sortent par la patte commune.`, `لكتابة ${s.k} نشعل {${L.length}} قطع: {${L.join(', ')}}. ويخرج من الساق المشتركة {${L.length} × 9 = ${L.length * 9} mA}.`); }
}];

/* ------------------------------------------------------------ écran OLED : des points et des bits */
const PIX = [[['lettre A', 'حرف A'], [24, 36, 66, 66, 126, 66, 66, 0]], [['cœur', 'قلب'], [0, 102, 255, 255, 126, 60, 24, 0]], [['flèche', 'سهم'], [0, 8, 12, 254, 254, 12, 8, 0]]];
F.oled = [{
  n: ['Un dessin en 0 et en 1', 'رسم بالأرقام 0 و1'], h: 200,
  c: [['s', 'k', 0, ['dessin', 'الرسم'], PIX.map((p, i) => [i, p[0]])]],
  d: s => { let g = re(16, 12, 176, 176, 'puce', 8); PIX[s.k][1].forEach((o, i) => { const b = o.toString(2).padStart(8, '0'); for (let j = 0; j < 8; j++) g += re(24 + j * 20 + 1, 20 + i * 20 + 1, 18, 18, b[j] === '1' ? 'px on' : 'px', 3); g += txt(212, 20 + i * 20 + 15, b, { c: 'mono' }); }); return g; },
  o: (s, ar) => x(ar, '8 lignes de 8 points : {8 octets}. Un 1 allume le point, un 0 le laisse noir.', '8 أسطر من 8 نقاط: {8} بايت. الرقم 1 يشعل النقطة، والرقم 0 يتركها سوداء.')
}];

/* ------------------------------------------------------------ moteur pas à pas */
F.uln = [{
  n: ['Une bobine après l’autre', 'ملفّ بعد آخر'], h: 214, i: { p: 0 }, m: (s, k) => { s.p = k === 'z' ? 0 : s.p + 1; },
  c: [['b', 'pas', ['Pas suivant', 'الخطوة التالية']], ['b', 'z', ['Recommencer', 'من جديد']]],
  d: (s, ar) => { const k = s.p % 4, C = [122, 106]; let g = ro(C[0], C[1], 92, 'fond'); for (let i = 0; i < 4; i++) { const a = -PI / 2 + i * PI / 2, X = C[0] + 72 * Math.cos(a), Y = C[1] + 72 * Math.sin(a); g += (i === k ? ro(X, Y, 27, 'halo', 'opacity:.55') : '') + ro(X, Y, 19, i === k ? 'jn2' : 'f') + txt(X, Y + 5.5, String(i + 1), { a: 'middle', c: i === k ? 'enc2' : '' }); } const a = -90 + s.p * 90; g += `<g transform="rotate(${a} ${C[0]} ${C[1]})">` + re(C[0], C[1] - 11, 44, 22, 'nord', 4) + re(C[0] - 44, C[1] - 11, 44, 22, 'sud', 4) + '</g>' + ro(C[0], C[1], 7, 'f'); for (let i = 0; i < 4; i++) g += txt(254, 50 + i * 34, 'IN' + (i + 1), { a: 'start' }) + lampe(312, 45 + i * 34, i === k ? 1 : 0, 10); return g; },
  o: (s, ar) => { const k = s.p % 4 + 1; return x(ar, `Pas n° ${s.p} : IN${k} est allumée. La bobine ${k} attire l’aimant de l’axe, qui se tourne vers elle. Dans le vrai moteur, un tour demande 2048 pas.`, `الخطوة رقم ${s.p}: IN${k} مشتعل. يجذب الملفّ ${k} مغناطيس المحور فيستدير نحوه. في المحرّك الحقيقي يلزم 2048 خطوة لدورة كاملة.`); }
}];

/* ------------------------------------------------------------ pompe et réservoir : hystérésis */
F.tank = [{
  n: ['Fais monter et descendre l’eau', 'ارفع الماء وأنزله'], h: 214, i: { on: 1 }, m: (s, k, v) => { if (k === 'e') { if (v <= 20) s.on = 1; if (v >= 80) s.on = 0; } },
  c: [['r', 'e', [0, 100, 2, 50], ['niveau de l’eau', 'مستوى الماء'], v => v + ' %']],
  d: (s, ar) => { const Y = v => 196 - v * 1.76; return re(150, 20, 118, 176, 'verre', 8) + re(153, Y(s.e), 112, 196 - Y(s.e) - 3, 'eau', 4) + li(142, Y(80), 276, Y(80), 'rf') + li(142, Y(20), 276, Y(20), 'rf') + mu(282, Y(80) + 5, x(ar, 'repère haut', 'الحدّ الأعلى'), 'start') + mu(282, Y(20) + 5, x(ar, 'repère bas', 'الحدّ الأدنى'), 'start') + cable('M92 150H122V10H176V22', s.on, 'tuy') + ro(66, 150, 27, s.on ? 'carte on' : 'carte') + tr('M56 136L82 150L56 164Z', 'k') + gros(66, 206, s.on ? x(ar, 'en marche', 'تعمل') : x(ar, 'arrêtée', 'متوقّفة'), 15) + mu(66, 112, x(ar, 'pompe', 'المضخّة')); },
  o: (s, ar) => s.e <= 20 ? x(ar, 'L’eau touche le repère bas : la pompe démarre.', 'وصل الماء إلى الحدّ الأدنى: تنطلق المضخّة.') : s.e >= 80 ? x(ar, 'L’eau touche le repère haut : la pompe s’arrête.', 'وصل الماء إلى الحدّ الأعلى: تتوقّف المضخّة.') : s.on ? x(ar, 'Entre les deux repères, rien ne change : la pompe continue de tourner.', 'بين الحدّين لا يتغيّر شيء: تواصل المضخّة العمل.') : x(ar, 'Entre les deux repères, rien ne change : la pompe reste arrêtée.', 'بين الحدّين لا يتغيّر شيء: تبقى المضخّة متوقّفة.')
}];

/* ------------------------------------------------------------ électroaimant */
F.magnet = [{
  n: ['Du courant, un aimant', 'تيار ثم مغناطيس'], h: 216,
  c: [['r', 'i', [0, 0.5, 0.05, 0.4], ['courant', 'التيار'], v => nb(v, 2) + ' A'], ['s', 'f', 1, ['au milieu de la bobine', 'في وسط الملفّ'], [[1, ['du fer', 'حديد']], [0, ['rien', 'لا شيء']]]]],
  d: s => { let g = ''; const n = Math.round(s.i * 10), el = y => `<ellipse class="champ${s.f ? ' fort' : ''}" cx="180" cy="${c1(86 + y * 7)}" rx="${92 + Math.abs(y) * 8}" ry="${8 + Math.abs(y) * 6}"/>`; for (let i = 1; i <= n; i++) g += el(-i) + el(i); g += re(96, 72, 168, 28, s.f ? 'fer' : 'vide2', 3); for (let i = 0; i < 11; i++) g += tr(`M${108 + i * 14} 64q8 22 0 44`, 'spire'); const c = s.f ? Math.round(s.i * 20) : 0; for (let i = 0; i < 10; i++) g += tr(`M${118 + i * 14} ${i < c ? 118 : 192}v14a4 4 0 0 0 8 0v-16a5 5 0 0 0 -10 0v14`, 'clip'); return g + li(20, 212, 340, 212, 'ax'); },
  o: (s, ar) => !s.i ? x(ar, 'Pas de courant, plus d’aimant : tout retombe.', 'لا تيار إذن لا مغناطيس: يسقط كل شيء.') : s.f ? x(ar, 'Le fer s’aimante à son tour : le champ devient beaucoup plus fort et il porte des trombones.', 'يتمغنط الحديد بدوره: يصبح الحقل أقوى بكثير ويحمل مشابك.') : x(ar, `Sans fer, le champ reste faible : {B = 0,000 001 26 × 10 000 × ${nb(s.i, 2)} = ${nb(0.0126 * s.i, 4)} T}.`, `دون حديد يبقى الحقل ضعيفاً: {B = 0,000 001 26 × 10 000 × ${nb(s.i, 2)} = ${nb(0.0126 * s.i, 4)} T}.`)
}];

/* ------------------------------------------------------------ axe à vis */
F.axis = [{
  n: ['Tourne la vis', 'أدر البرغي'], h: 160,
  c: [['r', 't', [0, 10, 0.5, 5], ['tours du moteur', 'دورات المحرّك'], v => nb(v)]],
  d: s => { const X = 74 + s.t * 24; let g = re(12, 34, 44, 62, 'puce', 5) + re(56, 57, 296, 16, 'f', 3); for (let i = 0; i < 26; i++) { const a = 62 + ((i * 11 + s.t * 11 * 2) % 286); g += li(a, 72, a + 6, 58, 'q'); } g += re(X - 16, 40, 32, 50, 'orange', 5); [0, 10, 20, 30, 40, 50, 60, 70, 80].forEach(q => { g += li(74 + q * 3, 112, 74 + q * 3, q % 20 ? 117 : 122, 'ax') + (q % 20 ? '' : txt(74 + q * 3, 138, String(q), { a: 'middle', c: 'gr' })); }); return g + li(74, 112, 314, 112, 'ax') + tr(`M${X - 6} 98h12l-6 10z`, 'k') + txt(348, 138, 'mm', { a: 'end', c: 'nx' }); },
  o: (s, ar) => x(ar, `{${nb(s.t)} × 8 = ${nb(s.t * 8)} mm}. Le moteur a fait {${nb(s.t)} × 200 = ${nb(s.t * 200, 0)} pas}.`, `{${nb(s.t)} × 8 = ${nb(s.t * 8)} mm}. قام المحرّك بـ {${nb(s.t)} × 200 = ${nb(s.t * 200, 0)}} خطوة.`)
}];

/* ------------------------------------------------------------ capteurs qui changent de résistance */
const rntc = t => 10 * Math.exp(3950 * (1 / (t + 273) - 1 / 298));
F.ntc = [{
  n: ['La résistance selon la chaleur', 'المقاومة حسب الحرارة'], h: 224,
  c: [['r', 't', [0, 100, 1, 25], ['température', 'الحرارة'], v => v + ' °C']],
  d: (s, ar) => courbe({ X: [0, 100, [0, 25, 50, 75, 100], x(ar, 'température (°C)', 'الحرارة (°C)')], Y: [0, 35, [0, 10, 20, 30], x(ar, 'résistance (kΩ)', 'المقاومة (kΩ)')], fn: rntc, v: s.t }, ar),
  o: (s, ar) => { const R = rntc(s.t), u = 50 / (R + 10); return x(ar, `À {${s.t} °C}, elle vaut {${ohm(R * 1000)}}. Avec 10 kΩ vers GND : {Us = 5 × 10 ÷ (${nb(R)} + 10) = ${nb(u, 2)} V}.`, `عند {${s.t} °C} قيمتها {${ohm(R * 1000)}}. ومع 10 kΩ نحو GND: {Us = 5 × 10 ÷ (${nb(R)} + 10) = ${nb(u, 2)} V}.`); }
}];
const rfsr = p => p ? 100 * Math.pow(0.002, p / 100) : Infinity;
F.fsr = [{
  n: ['Appuie de plus en plus fort', 'اضغط أقوى فأقوى'], h: 240,
  c: [['r', 'p', [0, 100, 1, 50], ['force du doigt', 'قوّة الإصبع'], (v, ar) => !v ? x(ar, 'rien', 'لا شيء') : v < 34 ? x(ar, 'légère', 'خفيفة') : v < 70 ? x(ar, 'moyenne', 'متوسّطة') : x(ar, 'forte', 'قوية')]],
  d: (s, ar) => {
    const R = rfsr(s.p), us = s.p ? 50 / (R + 10) : 0, D = s.p ? 26 + 34 * s.p / 100 : 0, Y = X => { const t = (X - 14) / 156; return Math.min(158, 132 + 4 * D * t * (1 - t)); }, B = [...Array(27).keys()].map(i => 14 + i * 6), y0 = s.p ? 124 : 74; let n = 0, g = re(14, 176, 156, 12, 'plaque', 3);
    for (let i = 0; i < 7; i++) g += re(20 + i * 22, 166, 12, 10, i % 2 ? 'w1' : 'w2', 1);
    for (let i = 0; i < 11; i++) { const X = 26 + i * 13.2, t = Y(X) > 157.5; n += t; g += ro(X, Y(X) + 4, 4, t ? 'jn2' : 'eteint'); }
    g += tr(`M74 ${y0}a18 18 0 0 0 36 0V14H74Z`, 'doigt') + tr('M' + B.map(X => `${X} ${c1(Y(X))}`).join('L') + 'L' + B.reverse().map(X => `${X} ${c1(Y(X) - 14)}`).join('L') + 'Z', 'poly') + (s.p ? fleche(136, 26, 136, 38 + s.p * 0.4, 'force') : '') + mu(92, 210, x(ar, 'points de contact : ', 'نقاط التماس: ') + n);
    return g + diviseur(ar, 262, 'R', s.p ? ohm(R * 1000) : '∞', us);
  },
  o: (s, ar) => { const R = rfsr(s.p); return !s.p ? x(ar, 'Sans pression, les pistes ne se touchent pas : la résistance est presque infinie et A0 reste à {0 V}.', 'دون ضغط لا تتلامس المسارات: المقاومة شبه لا نهائية ويبقى A0 عند {0 V}.') : x(ar, `Plus de points se touchent : la résistance tombe à {${ohm(R * 1000)}}. {Us = 5 × 10 ÷ (${nb(R)} + 10) = ${nb(50 / (R + 10), 2)} V}`, `تتلامس نقاط أكثر: تنزل المقاومة إلى {${ohm(R * 1000)}}. {Us = 5 × 10 ÷ (${nb(R)} + 10) = ${nb(50 / (R + 10), 2)} V}`); }
}];
F.tmp36 = [{
  n: ['Des degrés en millivolts', 'من الدرجات إلى الميلي فولت'], h: 224,
  c: [['r', 't', [-20, 80, 1, 25], ['température', 'الحرارة'], v => nb(v, 0) + ' °C']],
  d: (s, ar) => courbe({ X: [-20, 80, [-20, 0, 20, 40, 60, 80], x(ar, 'température (°C)', 'الحرارة (°C)')], Y: [0, 1400, [0, 500, 1000], x(ar, 'sortie (mV)', 'الخرج (mV)')], fn: t => 500 + 10 * t, v: s.t }, ar),
  o: (s, ar) => { const m = 500 + 10 * s.t; return x(ar, `À {${nb(s.t, 0)} °C}, la sortie donne {${m} mV}. La carte fait le chemin inverse : {(${m} − 500) ÷ 10 = ${nb(s.t, 0)} °C}.`, `عند {${nb(s.t, 0)} °C} يعطي الخرج {${m} mV}. وتقوم البطاقة بالعكس: {(${m} − 500) ÷ 10 = ${nb(s.t, 0)} °C}.`); }
}];
F.soil = [{
  n: ['De la terre sèche à la terre mouillée', 'من تربة جافّة إلى تربة مبلّلة'], h: 210,
  c: [['r', 'h', [0, 100, 1, 50], ['eau dans la terre', 'الماء في التربة'], v => v + ' %']],
  d: (s, ar) => { const v = Math.round(520 - 2.6 * s.h), k = s.h / 100; let g = tr('M30 78H190L172 198H48Z', 'pot') + tr('M36 92H184L170 188H50Z', 'terre') + tr('M36 92H184L170 188H50Z', 'eauT').replace('"eauT"', `"eauT" style="opacity:${c1(0.75 * k)}"`); for (let i = 0; i < Math.round(k * 10); i++) g += tr(`M${58 + (i * 37) % 108} ${112 + (i * 23) % 62}q-6 9 0 12q6 -3 0 -12z`, 'goutte'); return g + re(98, 26, 24, 128, 'puce', 4) + tr('M98 154H122L110 172Z', 'k') + li(94, 88, 126, 88, 'rf') + fil([110, 26], [110, 12], [232, 12], [232, 62]) + lit(204, 62, 116, 70, x(ar, 'A0 lit', 'يقرأ A0'), String(v), 1) + mu(262, 158, x(ar, 'sec : 520', 'جاف: 520')) + mu(262, 178, x(ar, 'mouillé : 260', 'مبلّل: 260')); },
  o: (s, ar) => { const v = Math.round(520 - 2.6 * s.h); return x(ar, `Plus il y a d’eau, plus le nombre baisse. {(520 − ${v}) ÷ 260 × 100 = ${nb((520 - v) / 2.6, 0)} %}`, `كلّما زاد الماء نقص الرقم. {(520 − ${v}) ÷ 260 × 100 = ${nb((520 - v) / 2.6, 0)} %}`); }
}];

/* ------------------------------------------------------------ ultrasons */
F.sonar = [{
  n: ['Le trajet du son', 'مسار الصوت'], h: 184,
  c: [['r', 'd', [5, 200, 5, 100], ['distance du mur', 'بعد الجدار'], v => v + ' cm']],
  d: (s, ar) => { const X = 74 + s.d * 1.32, n = Math.max(1, Math.round((X - 74) / 34)); let g = re(12, 44, 40, 78, 'bleu', 5) + re(48, 50, 16, 28, 'f', 3) + re(48, 88, 16, 28, 'f', 3) + re(X, 24, 14, 118, 'mur', 2); for (let i = 1; i <= n; i++) { const a = 66 + (X - 72) * (i - 0.5) / n; g += tr(`M${c1(a - 6)} 48Q${c1(a + 8)} 64 ${c1(a - 6)} 80`, 'cv') + tr(`M${c1(a + 6)} 86Q${c1(a - 8)} 102 ${c1(a + 6)} 118`, 'echo'); } return g + (X - 74 > 60 ? fleche(72, 34, X - 8, 34, 'cv2') + fleche(X - 8, 134, 72, 134, 'echo') : '') + li(66, 156, X, 156, 'ax') + li(66, 151, 66, 161, 'ax') + li(X, 151, X, 161, 'ax') + txt((66 + X) / 2 < 90 ? 96 : (66 + X) / 2, 174, s.d + ' cm', { a: 'middle' }) + mu(32, 140, 'HC-SR04'); },
  o: (s, ar) => { const t = nb(s.d * 2 / 0.0343, 0); return x(ar, `L’écho revient après {${t} µs}. La carte calcule : {0,0343 × ${t} ÷ 2 = ${s.d} cm}.`, `يعود الصدى بعد {${t} µs}. تحسب البطاقة: {0,0343 × ${t} ÷ 2 = ${s.d} cm}.`); }
}];

/* ------------------------------------------------------------ contacts, faisceau */
F.reed = [{
  n: ['Approche l’aimant', 'قرّب المغناطيس'], h: 190,
  c: [['r', 'd', [0, 40, 1, 25], ['distance de l’aimant', 'بعد المغناطيس'], v => v + ' mm']],
  d: (s, ar) => { const on = s.d <= 10, y = 84 - s.d * 1.3; return re(132, y - 32, 48, 26, 'nord', 3) + re(180, y - 32, 48, 26, 'sud', 3) + re(70, 92, 220, 56, 'verre', 28) + cable('M14 120H76', on) + cable('M284 120H346', on) + tr(on ? 'M76 120Q140 120 196 119' : 'M76 120Q140 122 194 130', 'lam') + tr(on ? 'M284 120Q220 118 164 116' : 'M284 120Q220 116 166 108', 'lam') + (on ? cable('M76 120H284', 1) : '') + mu(180, 176, on ? x(ar, 'lames collées', 'الشريحتان متلامستان') : x(ar, 'lames séparées', 'الشريحتان منفصلتان')) + li(248, y - 4, 248, 92, 'q') + (s.d > 12 ? txt(256, (y + 92) / 2 + 2, s.d + ' mm', { s: 13 }) : ''); },
  o: (s, ar) => s.d <= 10 ? x(ar, `À {${s.d} mm}, l’aimant colle les lames : le contact est fermé et la broche lit {LOW}.`, `عند {${s.d} mm} يلصق المغناطيس الشريحتين: التماس مغلق ويقرأ المنفذ {LOW}.`) : x(ar, `À {${s.d} mm}, l’aimant est trop loin : les lames restent séparées et la broche lit {HIGH}.`, `عند {${s.d} mm} المغناطيس بعيد: تبقى الشريحتان منفصلتين ويقرأ المنفذ {HIGH}.`)
}];
F.laser = [{
  n: ['Coupe le faisceau', 'اقطع الشعاع'], h: 150,
  c: [['s', 'c', 0, ['passage', 'الممرّ'], [[0, ['libre', 'حرّ']], [1, ['un objet passe', 'يمرّ شيء']]]]],
  d: (s, ar) => re(14, 50, 58, 34, 'app', 5) + re(72, 60, 10, 14, 'jn2', 2) + tr(s.c ? 'M82 67H166' : 'M82 67H232', 'faisc') + (s.c ? re(166, 30, 34, 74, 'orange', 6) : '') + re(232, 46, 24, 42, 'puce', 4) + (s.c ? '' : ro(232, 67, 11, 'halo', 'opacity:.7')) + lit(262, 34, 90, 66, 'OUT', s.c ? 'LOW' : 'HIGH', !s.c) + mu(44, 106, x(ar, 'laser', 'الليزر')) + mu(244, 122, x(ar, 'récepteur', 'المستقبل')),
  o: (s, ar) => s.c ? x(ar, 'L’objet arrête la lumière : le récepteur ne voit plus rien et la carte lit {LOW}.', 'يوقف الشيء الضوء: لا يرى المستقبل شيئاً وتقرأ البطاقة {LOW}.') : x(ar, 'La lumière arrive au récepteur : la carte lit {HIGH}.', 'يصل الضوء إلى المستقبل: تقرأ البطاقة {HIGH}.')
}];

/* ------------------------------------------------------------ Bluetooth : une lettre sur un fil */
const LET = ['A', 'B', 'C', '5', '?'];
F.bt = [{
  n: ['Une lettre voyage sur un fil', 'حرف يسافر في سلك'], h: 178,
  c: [['s', 'k', 0, ['lettre envoyée', 'الحرف المرسل'], LET.map((l, i) => [i, l])]],
  d: (s, ar) => { const v = LET[s.k].charCodeAt(0), B = [0, ...[...Array(8).keys()].map(i => v >> i & 1), 1], w = 29; let g = ''; B.forEach((b, i) => { const X = 34 + i * w; g += (i === 0 || i === 9 ? re(X, 34, w, 92, 'hl', 0) : '') + txt(X + w / 2, 122, String(b), { a: 'middle', s: 16 }) + li(X, 34, X, 104, 'gd'); }); g += tr('M10 46H34' + B.map((b, i) => `V${b ? 46 : 96}H${34 + (i + 1) * w}`).join('') + 'V46H350', 'cv'); return g + mu(34 + w / 2, 146, x(ar, 'départ', 'بداية')) + mu(34 + 9.5 * w, 146, x(ar, 'arrêt', 'نهاية')) + mu(34 + 5 * w, 146, x(ar, 'les 8 bits de la lettre', 'بتات الحرف الثمانية')) + mu(180, 20, x(ar, 'tension sur le fil TX', 'الجهد على سلك TX')) + mu(180, 170, x(ar, '10 bits à 9600 bauds : environ 1 ms', '10 بتات بسرعة 9600: نحو 1 ms')); },
  o: (s, ar) => { const c = LET[s.k], v = c.charCodeAt(0), b = v.toString(2).padStart(8, '0'); return x(ar, `Pour la carte, « ${c} » est le nombre {${v}}, soit {${b}} en binaire. Les bits partent en commençant par le dernier.`, `عند البطاقة «{${c}}» هو العدد {${v}}، أي {${b}} بالثنائي. تنطلق البتات بدءاً من الأخير.`); }
}];

/* ------------------------------------------------------------ DHT : 5 octets */
F.dht = [{
  n: ['Les 40 bits du capteur', 'بتات الحسّاس الأربعون'], h: 156,
  c: [['r', 'h', [20, 90, 1, 45], ['humidité', 'الرطوبة'], v => v + ' %'], ['r', 't', [0, 50, 1, 24], ['température', 'الحرارة'], v => v + ' °C']],
  d: (s, ar) => { const V = [s.h, 0, s.t, 0, s.h + s.t], N = [['humidité', 'الرطوبة'], ['après ,', 'بعد ,'], ['degrés', 'الدرجات'], ['après ,', 'بعد ,'], ['contrôle', 'المراقبة']]; return V.map((v, i) => re(8 + i * 69.5, 34, 66, 74, i === 4 ? 'jn3' : i < 2 ? 'hl' : 'hl2', 8) + mu(41 + i * 69.5, 22, x(ar, ...N[i])) + gros(41 + i * 69.5, 72, String(v), 24) + txt(41 + i * 69.5, 97, v.toString(2).padStart(8, '0'), { a: 'middle', c: 'mono pt2' }) + (i < 4 ? txt(8 + (i + 1) * 69.5 - 1.8, 134, i === 3 ? '=' : '+', { a: 'middle' }) : '')).join(''); },
  o: (s, ar) => x(ar, `Le dernier octet est la somme : {${s.h} + 0 + ${s.t} + 0 = ${s.h + s.t}}. La carte refait l’addition. Si elle trouve autre chose, elle jette la mesure.`, `البايت الأخير هو المجموع: {${s.h} + 0 + ${s.t} + 0 = ${s.h + s.t}}. تعيد البطاقة الجمع. وإن وجدت غيره رمت القياس.`)
}];

/* ------------------------------------------------------------ commandes */
F.spdt = [{
  n: ['Un chemin, toujours', 'هناك دائماً طريق'], h: 176,
  c: [['s', 'v', 1, ['position', 'الوضع'], OUI]],
  d: (s, ar) => past(76, 24, '+', 'p') + past(76, 152, 'GND', 'n') + fil([76, 38], [76, 56], [128, 56]) + fil([76, 138], [76, 120], [128, 120]) + ro(132, 56, 4.5, 'f') + ro(132, 120, 4.5, 'f') + ro(196, 88, 4.5, 'f') + cable(s.v ? 'M192 86L136 58' : 'M192 90L136 118', 1) + cable('M200 88H244', 0) + lit(244, 56, 104, 66, x(ar, 'sortie', 'الخرج'), String(s.v), s.v),
  o: (s, ar) => s.v ? x(ar, 'La sortie touche le + : elle vaut 1. Elle ne reste jamais en l’air.', 'يلمس الخرج +: قيمته 1. ولا يبقى أبداً معلّقاً.') : x(ar, 'La sortie touche GND : elle vaut 0. Elle ne reste jamais en l’air.', 'يلمس الخرج GND: قيمته 0. ولا يبقى أبداً معلّقاً.')
}];
F.touch = [{
  n: ['Du doigt à la lampe', 'من الإصبع إلى المصباح'], h: 160,
  c: [['s', 'd', 1, ['doigt', 'الإصبع'], [[1, ['posé', 'موضوع']], [0, ['levé', 'مرفوع']]]]],
  d: (s, ar) => { const b = (a, h, v) => re(a, 62, 62, 46, 'f', 8) + txt(a + 31, 91, v, { a: 'middle' }) + mu(a + 31, 128, h); return re(10, 76, 34, 20, 'cuiv', 3) + re(52, 76, 34, 20, 'cuiv', 3) + tr(s.d ? 'M30 80a18 18 0 0 0 36 0V22H30Z' : 'M30 40a18 18 0 0 0 36 0V4H30Z', 'doigt') + cable('M86 86H122', s.d) + b(122, x(ar, '1er transistor', 'الترانزستور 1'), '× 100') + cable('M184 86H214', s.d) + b(214, x(ar, '2e transistor', 'الترانزستور 2'), '× 100') + cable('M276 86H306', s.d) + lampe(322, 86, s.d ? 1 : 0, 15) + (s.d ? txt(104, 54, '4,5 µA', { a: 'middle', s: 13 }) + txt(199, 54, '0,45 mA', { a: 'middle', s: 13 }) : ''); },
  o: (s, ar) => s.d ? x(ar, 'Le doigt laisse passer {4,5 µA}. Le premier transistor en fait {0,45 mA}, le second assez pour la LED. Sa résistance limite ensuite le courant.', 'يمرّر الإصبع {4,5 µA}. يجعلها الترانزستور الأول {0,45 mA}، والثاني ما يكفي للمصباح. ثم تحدّ مقاومته من التيار.') : x(ar, 'Sans doigt, le chemin est coupé : rien n’arrive à la base et la LED est éteinte.', 'دون إصبع الطريق مقطوع: لا يصل شيء إلى القاعدة والمصباح مطفأ.')
}];
/* conversion d'une tension en nombre */
const adc = (V, B, b0) => ({
  n: ['La tension devient un nombre', 'الجهد يصبح رقماً'], h: 224,
  c: [['r', 'u', [0, V, V / 100, V / 2], ['tension', 'الجهد'], v => nb(v, 2) + ' V'], ['s', 'b', b0, ['convertisseur', 'المحوّل'], B.map(b => [b, [b + ' bits', b + ' bits']])]],
  d: (s, ar) => { const N = 2 ** s.b, k = N - 1, gr = s.b === 3 ? [0, 2, 4, 6] : s.b === 10 ? [0, 256, 512, 768, 1023] : [0, 1024, 2048, 3072, 4095]; return courbe({ X: [0, V, V === 5 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3], x(ar, 'tension (V)', 'الجهد (V)')], Y: [0, k, gr, x(ar, 'nombre lu', 'الرقم المقروء')], fn: u => Math.min(k, Math.floor(u / V * N + 1e-9)), v: s.u }, ar); },
  o: (s, ar) => { const N = 2 ** s.b, v = Math.min(N - 1, Math.floor(s.u / V * N + 1e-9)), p = V / N, q = p >= 0.1 ? nb(p, 2) + ' V' : nb(p * 1000, 1) + ' mV'; return x(ar, `${s.b} bits : ${nb(N, 0)} marches de {${q}}. À {${nb(s.u, 2)} V}, la carte donne {${v}}.${s.b === 3 ? ' C’est grossier.' : ' Les marches sont trop fines pour être vues.'}`, `{${s.b} bits}: {${nb(N, 0)}} درجة، كل درجة {${q}}. عند {${nb(s.u, 2)} V} تعطي البطاقة {${v}}.${s.b === 3 ? ' القياس تقريبي.' : ' الدرجات أدقّ من أن تُرى.'}`); }
});
F.potmod = [adc(5, [3, 10], 3)];
F.btnmod = [{
  n: ['Compter les appuis', 'عدّ الضغطات'], h: 160, i: { L: [0, 0, 0], n: 0 }, m: (s, k, v, av) => { if (k !== 'a') return; if (v !== av.a) { s.L = s.L.concat(v).slice(-10); if (v) s.n++; } },
  c: [['s', 'a', 0, ['bouton', 'الزر'], [[0, ['relâché', 'غير مضغوط']], [1, ['appuyé', 'مضغوط']]]]],
  d: (s, ar) => { const w = 23, X = i => 16 + i * w; let d = '', g = ''; s.L.forEach((b, i) => { d += (i ? '' : `M${X(0)} ${b ? 50 : 106}`) + `V${b ? 50 : 106}H${X(i + 1)}`; if (i && b && !s.L[i - 1]) g += ro(X(i), 78, 7, 'jn2'); }); return li(16, 118, 246, 118, 'ax') + tr(d, 'cv') + g + mu(16, 36, 'HIGH', 'start') + mu(16, 138, 'LOW', 'start') + re(262, 40, 86, 78, 'carte on', 10) + mu(305, 60, x(ar, 'compte', 'العدد')) + gros(305, 100, String(s.n), 32); },
  o: (s, ar) => { const n = s.L.length, m = s.L[n - 1] && !s.L[n - 2]; return m ? x(ar, `LOW devient HIGH : c’est un appui, on ajoute 1. Total : {${s.n}}.`, `تحوّل LOW إلى HIGH: هذه ضغطة، نضيف 1. المجموع: {${s.n}}.`) : x(ar, `Appuie : le programme compte seulement le passage de LOW à HIGH. Total : {${s.n}}.`, `اضغط: يعدّ البرنامج فقط الانتقال من LOW إلى HIGH. المجموع: {${s.n}}.`); }
}];
F.keys = [{
  n: ['Une touche, une broche', 'لكل زر منفذ'], h: 168,
  c: [['s', 'k', 3, ['touche appuyée', 'الزر المضغوط'], [[0, ['aucune', 'لا شيء']]].concat([1, 2, 3, 4, 5, 6, 7, 8].map(i => [i, String(i)]))]],
  d: (s, ar) => { let g = ''; for (let i = 1; i <= 8; i++) { const X = 14 + (i - 1) * 42, on = s.k === i; g += re(X, on ? 20 : 12, 38, 62, on ? 'jn2' : 'f', 6) + txt(X + 19, on ? 58 : 50, String(i), { a: 'middle', c: on ? 'enc2' : '' }) + cable(`M${X + 19} ${on ? 82 : 74}V112`, on) + re(X, 112, 38, 28, on ? 'carte on' : 'carte', 6) + txt(X + 19, 131, on ? 'LOW' : 'HIGH', { a: 'middle', s: 12.5 }); } return g + mu(180, 160, x(ar, 'ce que lit chaque broche', 'ما يقرؤه كل منفذ')); },
  o: (s, ar) => s.k ? x(ar, `La touche ${s.k} relie sa broche à GND : elle lit {LOW}. Les 7 autres restent à {HIGH}.`, `الزر ${s.k} يصل منفذه بـ GND: يقرأ {LOW}. وتبقى المنافذ السبعة الأخرى على {HIGH}.`) : x(ar, 'Aucune touche appuyée : les 8 broches lisent {HIGH}.', 'لا زر مضغوط: تقرأ المنافذ الثمانية {HIGH}.')
}];
F.pads = [{
  n: ['Le nombre baisse sous le doigt', 'ينقص الرقم تحت الإصبع'], h: 206,
  c: [['s', 'd', 0, ['doigt', 'الإصبع'], [[0, ['levé', 'مرفوع']], [1, ['posé', 'موضوع']]]]],
  d: (s, ar) => { const v = s.d ? 15 : 65, Y = q => 176 - q * 1.9; return re(20, 128, 126, 20, 'cuiv', 4) + tr(s.d ? 'M62 108a21 21 0 0 0 42 0V20H62Z' : 'M62 62a21 21 0 0 0 42 0V4H62Z', 'doigt') + mu(83, 174, x(ar, 'touche en aluminium', 'لمسة من ألمنيوم')) + re(216, Y(80), 46, 152, 'jauge', 6) + re(219, Y(v), 40, v * 1.9 - 3, 'plein', 4) + li(204, Y(40), 278, Y(40), 'rf') + txt(284, Y(40) + 5, x(ar, 'seuil 40', 'العتبة 40'), { s: 13.5 }) + gros(239, 200, String(v)); },
  o: (s, ar) => s.d ? x(ar, 'Doigt posé : {touchRead()} donne environ {15}, sous le seuil. La carte sait que tu touches.', 'الإصبع موضوع: يعطي {touchRead()} نحو {15}، تحت العتبة. تعرف البطاقة أنك تلمس.') : x(ar, 'Sans doigt : {touchRead()} donne environ {65}, au-dessus du seuil.', 'دون إصبع: يعطي {touchRead()} نحو {65}، فوق العتبة.')
}];
const TCH = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
F.keypad = [{
  n: ['Appuie sur une touche', 'اضغط على زر'], h: 214,
  c: [['s', 'k', 7, ['touche', 'الزر'], TCH.map((t, i) => [i, t])]],
  d: s => { const C = s.k % 3, R = Math.floor(s.k / 3); let g = ''; for (let i = 0; i < 3; i++) g += cable(`M${130 + i * 62} 26V206`, 0, i === C ? 'fort1' : 'q') + txt(130 + i * 62, 18, 'C' + (i + 1), { a: 'middle', c: i === C ? '' : 'mu' }); for (let j = 0; j < 4; j++) g += cable(`M84 ${52 + j * 44}H290`, 0, j === R ? 'fort2' : 'q') + txt(74, 57 + j * 44, 'R' + (j + 1), { a: 'end', c: j === R ? '' : 'mu' }); TCH.forEach((t, i) => { const X = 130 + i % 3 * 62, Y = 52 + Math.floor(i / 3) * 44, on = i === s.k; g += re(X - 19, Y - 16, 38, 32, on ? 'jn2' : 'f', 7) + txt(X, Y + 6, t, { a: 'middle', c: on ? 'enc2' : '' }); }); return g; },
  o: (s, ar) => { const C = s.k % 3 + 1, R = Math.floor(s.k / 3) + 1; return x(ar, `La touche « ${TCH[s.k]} » relie C${C} et R${R}. Quand la carte met C${C} à LOW, elle lit LOW sur R${R} : elle a trouvé.`, `الزر «{${TCH[s.k]}}» يصل C${C} بـ R${R}. عندما تضع البطاقة C${C} على LOW تقرأ LOW على R${R}: لقد وجدته.`); }
}];

/* ------------------------------------------------------------ puces */
F.opamp = [{
  n: ['Lequel est le plus grand ?', 'أيّهما أكبر؟'], h: 206,
  c: [['r', 'v', [0, 3, 0.1, 2], ['tension du capteur (entrée +)', 'جهد الحسّاس (المدخل +)'], v => nb(v) + ' V']],
  d: (s, ar) => { const on = s.v > 1.5 + 1e-6, Y = v => 172 - v * 44, j = (X, v, n, c) => re(X, Y(3), 28, 132, 'jauge', 6) + (v > 0.02 ? re(X + 2, Y(v), 24, v * 44 - 2, c, 4) : '') + txt(X + 14, 192, n, { a: 'middle' }) + txt(X + 14, 30, nb(v) + ' V', { a: 'middle', s: 14 }); return j(28, s.v, 'V+', 'plein') + j(86, 1.5, 'V−', 'plein2') + tr('M146 62V148L214 105Z', 'f') + txt(162, 90, '+', { a: 'middle' }) + txt(162, 132, '−', { a: 'middle' }) + cable('M214 105H244', on) + j(244, on ? 3 : 0, x(ar, 'sortie', 'الخرج'), 'plein') + cable('M272 105H304', on) + lampe(322, 105, on ? 1 : 0, 16); },
  o: (s, ar) => Math.abs(s.v - 1.5) < 0.01 ? x(ar, 'Les deux entrées sont égales : la sortie hésite. C’est le point de bascule.', 'المدخلان متساويان: يتردّد الخرج. هذه نقطة الانقلاب.') : s.v > 1.5 ? x(ar, `{V+ = ${nb(s.v)} V} est plus haut que {V− = 1,5 V} : la sortie monte à {3 V} et la LED s’allume.`, `{V+ = ${nb(s.v)} V} أعلى من {V− = 1,5 V}: يصعد الخرج إلى {3 V} ويشتعل المصباح.`) : x(ar, `{V+ = ${nb(s.v)} V} est plus bas que {V− = 1,5 V} : la sortie descend à {0 V} et la LED s’éteint.`, `{V+ = ${nb(s.v)} V} أخفض من {V− = 1,5 V}: ينزل الخرج إلى {0 V} وينطفئ المصباح.`)
}];
F.t555 = [{
  n: ['Le condensateur bat la mesure', 'المكثّف يضبط الإيقاع'], h: 236,
  c: [['r', 'r', [10, 100, 1, 47], ['résistance R2', 'المقاومة R2'], v => v + ' kΩ']],
  d: (s, ar) => {
    const a = 0.693 * (1 + s.r) * 0.01, b = 0.693 * s.r * 0.01, X = t => 52 + t * 98, Y = v => 128 - v * 98; let t = 0, d = `M${X(0)} ${c1(Y(1 / 3))}`, L = []; while (t < 3) { for (let i = 1; i <= 12; i++) { const u = t + a * i / 12; if (u <= 3) d += `L${c1(X(u))} ${c1(Y(1 - 2 / 3 * Math.exp(-0.693 * i / 12)))}`; } L.push([Math.min(a, 3 - t), 1]); t += a; if (t >= 3) break; for (let i = 1; i <= 12; i++) { const u = t + b * i / 12; if (u <= 3) d += `L${c1(X(u))} ${c1(Y(2 / 3 * Math.exp(-0.693 * i / 12)))}`; } L.push([Math.min(b, 3 - t), 0]); t += b; }
    let g = li(52, 128, 350, 128, 'ax') + li(52, 30, 52, 128, 'ax') + li(52, Y(1 / 3), 350, Y(1 / 3), 'rf') + li(52, Y(2 / 3), 350, Y(2 / 3), 'rf') + txt(46, Y(1 / 3) + 5, '1/3', { a: 'end', c: 'gr' }) + txt(46, Y(2 / 3) + 5, '2/3', { a: 'end', c: 'gr' }) + txt(6, 18, x(ar, 'tension du condensateur', 'جهد المكثّف'), { c: 'nx' }) + tr(d, 'cv') + txt(6, 150, x(ar, 'sortie (patte 3)', 'الخرج (الدبّوس 3)'), { c: 'nx' }) + tr(creneaux(L, 52, 350, 198, 162), 'cv') + li(52, 206, 350, 206, 'ax'); [0, 1, 2, 3].forEach(q => { g += txt(X(q) - (q === 3 ? 4 : 0), 222, q + ' s', { a: 'middle', c: 'gr' }); }); return g;
  },
  o: (s, ar) => { const f = 1.44 / ((1 + 2 * s.r) * 0.01); return x(ar, `Avec 10 µF : {f = 1,44 ÷ ((1000 + 2 × ${nb(s.r * 1000, 0)}) × 0,00001) = ${nb(f, 1)} Hz}. La lampe clignote ${nb(f, 1)} fois par seconde.`, `مع 10 µF: {f = 1,44 ÷ ((1000 + 2 × ${nb(s.r * 1000, 0)}) × 0,00001) = ${nb(f, 1)} Hz}. يومض المصباح {${nb(f, 1)}} مرة في الثانية.`); }
}];
const PORTE = [['&', ['ET', '«و»'], (a, b) => a & b, ['La sortie vaut 1 seulement si les deux entrées valent 1.', 'قيمة الخرج 1 فقط إذا كان المدخلان 1.']], ['≥1', ['OU', '«أو»'], (a, b) => a | b, ['La sortie vaut 1 dès qu’une entrée vaut 1.', 'قيمة الخرج 1 متى كان أحد المدخلين 1.']], ['=1', ['OU exclusif', '«أو» الحصرية'], (a, b) => a ^ b, ['La sortie vaut 1 si les entrées sont différentes.', 'قيمة الخرج 1 إذا اختلف المدخلان.']], ['1', ['NON', '«لا»'], a => 1 - a, ['La sortie dit le contraire de l’entrée.', 'يقول الخرج عكس المدخل.']]];
F.gate = [{
  n: ['Essaie les portes', 'جرّب البوابات'], h: 170,
  c: [['s', 'g', 0, ['porte', 'البوابة'], PORTE.map((p, i) => [i, p[1]])], ['s', 'a', 1, ['entrée A', 'المدخل A'], OUI], ['s', 'b', 0, ['entrée B', 'المدخل B'], OUI, s => s.g !== 3]],
  d: (s, ar) => { const P = PORTE[s.g], q = P[2](s.a, s.b), un = s.g === 3; return (un ? cable('M74 82H140', s.a) + past(52, 82, 'A = ' + s.a, s.a ? 'g' : 'n', 62) : cable('M74 56H140', s.a) + cable('M74 108H140', s.b) + past(52, 56, 'A = ' + s.a, s.a ? 'g' : 'n', 62) + past(52, 108, 'B = ' + s.b, s.b ? 'g' : 'n', 62)) + re(140, 36, 82, 92, 'f', 4) + gros(181, 90, P[0], 26) + (un ? ro(228, 82, 6, 'f') : '') + cable(`M${un ? 234 : 222} 82H278`, q) + lampe(296, 82, q, 18) + gros(296, 146, String(q), 24) + mu(181, 152, L(P[1], ar)); },
  o: (s, ar) => { const P = PORTE[s.g], q = P[2](s.a, s.b); return x(ar, `${P[3][0]} Ici : {${s.g === 3 ? `A = ${s.a}` : `A = ${s.a}, B = ${s.b}`}}, donc la sortie vaut {${q}}.`, `${P[3][1]} هنا: {${s.g === 3 ? `A = ${s.a}` : `A = ${s.a}, B = ${s.b}`}}، إذن قيمة الخرج {${q}}.`); }
}];
const L = (v, ar) => v[ar ? 1 : 0];
F.latch = [{
  n: ['Appuie, puis lâche', 'اضغط ثم اترك'], h: 200, i: { q: 0, d: '' }, m: (s, k) => { if (k === 'set') { s.q = 1; s.d = 'Set'; } if (k === 'rst') { s.q = 0; s.d = 'Reset'; } },
  c: [['b', 'set', ['Appuyer sur Set', 'اضغط Set']], ['b', 'rst', ['Appuyer sur Reset', 'اضغط Reset']]],
  d: (s, ar) => { const p = (X, Y) => tr(`M${X} ${Y}H${X + 26}A25 25 0 0 1 ${X + 26} ${Y + 50}H${X}Z`, 'f') + ro(X + 57, Y + 25, 5.5, 'f'), q = s.q, n = 1 - q; return cable('M62 32H128', 0) + cable('M62 168H128', 0) + txt(56, 37, 'Set', { a: 'end' }) + txt(56, 173, 'Reset', { a: 'end' }) + tr('M224 45V74L100 108V130H128', 'w ' + (q ? 'g' : 'n')) + tr('M204 155V124L100 90V60H128', 'w ' + (n ? 'g' : 'n')) + tr('M191 45H262', 'w ' + (q ? 'g' : 'n')) + tr('M191 155H262', 'w ' + (n ? 'g' : 'n')) + noeud(224, 45) + noeud(204, 155) + p(128, 20) + p(128, 130) + lampe(280, 45, q, 17) + txt(306, 51, 'Q = ' + q, { s: 17 }) + txt(270, 160, x(ar, 'contraire : ', 'العكس: ') + n, { s: 14 }); },
  o: (s, ar) => !s.d ? x(ar, 'Q vaut 0. Appuie sur Set.', 'قيمة Q هي 0. اضغط على Set.') : x(ar, `Tu as appuyé sur ${s.d}, puis lâché. Q reste à {${s.q}} : la boucle garde la réponse.`, `ضغطت على ${s.d} ثم تركته. تبقى Q على {${s.q}}: الحلقة تحفظ الجواب.`)
}];
F.a4988 = [{
  n: ['Une impulsion, un pas', 'نبضة واحدة، خطوة واحدة'], h: 200,
  c: [['r', 'n', [0, 200, 5, 50], ['impulsions sur STEP', 'النبضات على STEP'], v => String(v)]],
  d: (s, ar) => { const a = s.n * 1.8, C = [262, 98], t = (a - 90) * PI / 180, k = Math.min(8, Math.ceil(s.n / 25)); let g = '', L = []; for (let i = 0; i < 8; i++) L.push([1, i < k ? 1 : 0], [1, 0]); g += li(16, 122, 166, 122, 'ax') + tr(creneaux(L, 16, 166, 116, 74), 'cv') + mu(16, 62, 'STEP', 'start') + mu(166, 144, x(ar, '1 créneau dessiné = 25 pas', 'كل نبضة مرسومة = 25 خطوة'), 'end'); g += ro(C[0], C[1], 74, 'fond') + ro(C[0], C[1], 74, 'o'); for (let i = 0; i < 20; i++) { const u = i * PI / 10; g += li(C[0] + 74 * Math.cos(u), C[1] + 74 * Math.sin(u), C[0] + 67 * Math.cos(u), C[1] + 67 * Math.sin(u), 'ax'); } const gr = a > 180 ? 1 : 0; g += a > 0 && a < 360 ? tr(`M${C[0]} ${C[1]}V${C[1] - 60}A60 60 0 ${gr} 1 ${c1(C[0] + 60 * Math.cos(t))} ${c1(C[1] + 60 * Math.sin(t))}Z`, 'hl') : a >= 360 ? ro(C[0], C[1], 60, 'hl') : ''; return g + li(C[0], C[1], C[0] + 60 * Math.cos(t), C[1] + 60 * Math.sin(t), 'bras') + ro(C[0], C[1], 8, 'f') + gros(C[0], 194, nb(a, 0) + '°', 20); },
  o: (s, ar) => x(ar, `{${s.n} × 1,8 = ${nb(s.n * 1.8, 0)}°}. ${s.n === 200 ? 'Un tour complet : 200 pas.' : 'Chaque impulsion fait avancer l’axe de 1,8°.'}`, `{${s.n} × 1,8 = ${nb(s.n * 1.8, 0)}°}. ${s.n === 200 ? 'دورة كاملة: 200 خطوة.' : 'كل نبضة تقدّم المحور بـ 1,8°.'}`)
}];
/* pont en H : z = 0 avance, 1 recule, 3 frein (les deux interrupteurs du bas fermés) */
function pontH(z) {
  const it = (X, Y, on, n) => ro(X, Y - 18, 4, 'f') + ro(X, Y + 18, 4, 'f') + (on ? li(X, Y - 14, X, Y + 14, 'o') : li(X - 2, Y - 15, X - 17, Y + 12, 'o')) + txt(X + (X < 180 ? -26 : 26), Y + 5, String(n), { a: X < 180 ? 'end' : 'start', s: 13 }), h1 = z === 0, h2 = z === 1, b1 = z === 1 || z === 3, b2 = z === 0 || z === 3, on = z < 2;
  let g = past(180, 16, '+', 'p') + past(180, 204, 'GND', 'n') + fil([108, 34], [252, 34]) + fil([180, 30], [180, 34]) + fil([108, 186], [252, 186]) + fil([180, 186], [180, 190]) + fil([108, 34], [108, 50]) + fil([252, 34], [252, 50]) + fil([108, 94], [108, 126]) + fil([252, 94], [252, 126]) + fil([108, 170], [108, 186]) + fil([252, 170], [252, 186]) + fil([108, 110], [158, 110]) + fil([202, 110], [252, 110]);
  g += it(108, 72, h1, 1) + it(252, 72, h2, 2) + it(108, 148, b1, 3) + it(252, 148, b2, 4); if (on) g += tr(h1 ? 'M180 34H108V110H252V186H180' : 'M180 34H252V110H108V186H180', 'flux'); if (z === 3) g += tr('M158 110H108V186H252V110H202', 'flux');
  g += ro(180, 110, 22, on ? 'carte on' : 'carte') + txt(180, 116, 'M', { a: 'middle', s: 18 }); if (on) g += tr(h1 ? 'M160 82a34 34 0 0 1 40 0' : 'M200 82a34 34 0 0 0 -40 0', 'force') + (h1 ? fleche(196, 79, 203, 85, 'force') : fleche(164, 79, 157, 85, 'force')); return g;
}
F.l9110 = [{
  n: ['Quatre interrupteurs autour du moteur', 'أربعة قواطع حول المحرّك'], h: 222,
  c: [['s', 'z', 0, ['sens', 'الاتجاه'], [[0, ['avance', 'إلى الأمام']], [1, ['recule', 'إلى الخلف']], [3, ['frein', 'كبح']]]], ['r', 'v', [0, 255, 1, 128], ['PWM', 'PWM'], v => String(v), s => s.z < 2]],
  d: s => pontH(s.v ? s.z : 3),
  o: (s, ar) => s.z === 3 ? x(ar, 'Les deux entrées sont à 0. Les interrupteurs 3 et 4 relient les deux fils du moteur au GND : il freine et s’arrête.', 'المدخلان على 0. القاطعان 3 و4 يصلان سلكي المحرّك بـ GND: يكبح ويتوقّف.') : !s.v ? x(ar, 'PWM à 0 : les deux entrées sont à 0. Les deux fils du moteur sont reliés au GND et il s’arrête.', 'PWM يساوي 0: المدخلان على 0. سلكا المحرّك موصولان بـ GND فيتوقّف.') : x(ar, `${s.z ? 'Interrupteurs 2 et 3 fermés : le courant traverse le moteur de droite à gauche.' : 'Interrupteurs 1 et 4 fermés : le courant traverse le moteur de gauche à droite.'} En moyenne, il reçoit {5 × ${s.v} ÷ 255 = ${nb(s.v / 51, 1)} V}.`, `${s.z ? 'القاطعان 2 و3 مغلقان: يعبر التيار المحرّك من اليمين إلى اليسار.' : 'القاطعان 1 و4 مغلقان: يعبر التيار المحرّك من اليسار إلى اليمين.'} ويصله في المتوسط {5 × ${s.v} ÷ 255 = ${nb(s.v / 51, 1)} V}.`)
}];
F.l298 = [{
  n: ['IN1 et IN2 choisissent le sens', 'IN1 وIN2 يختاران الاتجاه'], h: 222,
  c: [['s', 'z', 0, ['IN1 et IN2', 'IN1 وIN2'], [[0, 'HIGH, LOW'], [1, 'LOW, HIGH'], [3, 'LOW, LOW']]], ['r', 'i', [0.2, 2, 0.1, 1], ['courant du moteur', 'تيار المحرّك'], v => nb(v) + ' A', s => s.z < 2]],
  d: s => pontH(s.z),
  o: (s, ar) => s.z === 3 ? x(ar, 'Les deux bornes du moteur sont reliées au même point : il freine tout de suite.', 'طرفا المحرّك موصولان بالنقطة نفسها: يكبح فوراً.') : x(ar, `Le moteur reçoit {12 − 2 = 10 V}. Les 2 V perdus chauffent la puce : {2 × ${nb(s.i)} = ${nb(2 * s.i)} W}.`, `يصل المحرّك {12 − 2 = 10 V}. والفولتان الضائعان يسخّنان الشريحة: {2 × ${nb(s.i)} = ${nb(2 * s.i)} W}.`)
}];
F.l9110d = [{
  n: ['Conduis avec deux roues', 'قُد بعجلتين'], h: 226,
  c: [['r', 'g', [-100, 100, 10, 60], ['roue gauche', 'العجلة اليسرى'], v => nb(v, 0) + ' %'], ['r', 'd', [-100, 100, 10, 30], ['roue droite', 'العجلة اليمنى'], v => nb(v, 0) + ' %']],
  d: s => { let X = 180, Y = 150, a = -PI / 2, d = `M${X} ${Y}`; for (let i = 0; i < 64 && X > 16 && X < 344 && Y > 16 && Y < 210; i++) { const v = (s.g + s.d) / 200 * 3.2, w = (s.g - s.d) / 100 * 0.045; a += w; X += v * Math.cos(a); Y += v * Math.sin(a); d += `L${c1(X)} ${c1(Y)}`; } const bouge = s.g || s.d, tour = s.g === -s.d && bouge, r = (X, Y, k) => k ? fleche(X, Y, X, Y - k * 0.32, 'force') : ''; return re(4, 4, 352, 218, 'fond', 10) + (bouge && !tour ? tr(d, 'cv') + ro(X, Y, 7, 'mk') : '') + re(158, 128, 44, 50, 'bleu', 7) + re(146, 134, 12, 38, 'puce', 3) + re(202, 134, 12, 38, 'puce', 3) + tr('M173 140L180 130L187 140Z', 'blcf') + r(134, 153, s.g) + r(226, 153, s.d) + (tour ? tr(s.g > 0 ? 'M150 112a44 44 0 0 1 60 0' : 'M210 112a44 44 0 0 0 -60 0', 'cv') + (s.g > 0 ? fleche(204, 107, 213, 115, 'cv') : fleche(156, 107, 147, 115, 'cv')) : ''); },
  o: (s, ar) => { const { g, d } = s; const T = !g && !d ? ['Les deux roues sont arrêtées.', 'العجلتان متوقّفتان.'] : g === -d ? ['Même vitesse, sens contraires : le rover tourne sur place.', 'السرعة نفسها في اتجاهين متعاكسين: يدور الروفر في مكانه.'] : g === d ? (g > 0 ? ['Même vitesse des deux côtés : le rover va tout droit.', 'السرعة نفسها في الجهتين: يسير الروفر مستقيماً.'] : ['Les deux roues reculent ensemble : marche arrière, tout droit.', 'تتراجع العجلتان معاً: رجوع مستقيم إلى الخلف.']) : g > d ? ['La roue gauche va plus vite : le rover tourne à droite.', 'العجلة اليسرى أسرع: ينعطف الروفر يميناً.'] : ['La roue droite va plus vite : le rover tourne à gauche.', 'العجلة اليمنى أسرع: ينعطف الروفر يساراً.']; if (g + d < 0 && g !== d && g !== -d) return x(ar, 'Le rover recule en tournant.', 'يتراجع الروفر وهو ينعطف.'); return L(T, ar); }
}];
F.relay = [{
  n: ['Deux circuits qui ne se touchent pas', 'دارتان لا تتلامسان'], h: 220,
  c: [['s', 'a', 0, ['broche IN', 'المنفذ IN'], [[0, ['au repos', 'في الراحة']], [1, ['active', 'مفعّل']]]]],
  d: (s, ar) => { const on = s.a; let g = re(6, 6, 144, 208, 'zone1', 12) + re(168, 6, 186, 208, 'zone2', 12) + mu(78, 26, x(ar, 'petit circuit', 'الدارة الصغيرة')) + mu(262, 26, x(ar, 'gros circuit, 12 V', 'الدارة الكبيرة 12 V')); g += cable('M60 48V78M60 148V178', on) + re(48, 78, 56, 70, on ? 'carte on' : 'f', 4); for (let i = 0; i < 6; i++) g += li(42, 86 + i * 11, 110, 82 + i * 11, 'spire1'); g += past(60, 46, '5V', 'p') + past(60, 192, 'GND', 'n') + (on ? tr('M116 98q12 14 0 28M128 92q16 20 0 40', 'onde') : ''); g += ro(214, 160, 5, 'f') + ro(196, 78, 5, 'f') + ro(238, 78, 5, 'f') + cable('M214 196V165', on) + cable(on ? 'M215 155L236 83' : 'M213 155L198 83', on) + mu(190, 66, 'NC') + mu(240, 66, 'NO') + mu(196, 168, 'COM', 'end').replace('x="196"', 'x="204"') + cable('M243 78H312V100', on) + lampe(312, 116, on ? 1 : 0, 16) + cable('M312 132V196H262', on) + cable('M214 196H238', on) + li(238, 184, 238, 208, 'o') + li(250, 190, 250, 202, 'o gros') + fil([250, 196], [262, 196]); return g; },
  o: (s, ar) => s.a ? x(ar, 'La bobine attire la lame : COM touche NO et la lampe s’allume. Aucun fil ne relie les deux circuits.', 'يجذب الملفّ الشريحة: يلمس COM الطرف NO ويشتعل المصباح. لا سلك يربط الدارتين.') : x(ar, 'La bobine n’a pas de courant : un ressort garde COM contre NC. La lampe est éteinte.', 'لا تيار في الملفّ: نابض يُبقي COM على NC. المصباح مطفأ.')
}];
F.shifter = [{
  n: ['Le même bit des deux côtés', 'البتّ نفسه في الجهتين'], h: 196,
  c: [['s', 'b', 1, ['bit envoyé', 'البتّ المرسل'], OUI]],
  d: (s, ar) => { const j = (X, V, n, m) => re(X, 34, 40, 128, 'jauge', 7) + (s.b ? re(X + 3, 160 - V * 24, 34, V * 24, 'plein', 5) : '') + txt(X + 20, 184, n, { a: 'middle' }) + gros(X + 20, 24, (s.b ? nb(V) : '0') + ' V', 17) + m; return j(58, 5, 'HV1', '') + j(262, 3.3, 'LV1', '') + re(140, 66, 80, 64, 'f', 8) + mu(180, 94, x(ar, 'transistor', 'ترانزستور')) + mu(180, 112, 'MOSFET') + tr('M98 98H140M220 98H262', 'o') + gros(180, 160, String(s.b), 24) + mu(36, 104, 'Uno') + mu(330, 104, 'ESP32'); },
  o: (s, ar) => s.b ? x(ar, 'Un 1 vaut {5 V} côté Uno et {3,3 V} côté ESP32. Le message est le même, chacun à sa bonne tension.', 'الرقم 1 يساوي {5 V} من جهة Uno و{3,3 V} من جهة ESP32. الرسالة نفسها، ولكل واحد جهده المناسب.') : x(ar, 'Un 0 vaut {0 V} des deux côtés : quand l’un descend, le transistor fait descendre l’autre.', 'الرقم 0 يساوي {0 V} في الجهتين: عندما ينزل أحدهما ينزل الترانزستور الآخر.')
}];

/* ------------------------------------------------------------ cartes */
F.signoboard = [{
  n: ['Le fil GND, c’est le retour', 'سلك GND هو طريق الرجوع'], h: 186,
  c: [['s', 'g', 1, ['fil GND', 'سلك GND'], [[1, ['relié', 'موصول']], [0, ['oublié', 'منسيّ']]]]],
  d: (s, ar) => re(10, 34, 110, 124, 'app', 10) + txt(65, 62, x(ar, 'ta carte', 'بطاقتك'), { a: 'middle', c: 'sur' }) + txt(110, 91, '13', { a: 'end', c: 'sur' }) + txt(110, 139, 'GND', { a: 'end', c: 'sur' }) + re(236, 34, 114, 124, 'bleu', 10) + txt(293, 62, 'SignoBoard', { a: 'middle', c: 'sur' }) + cable('M120 86H270', s.g) + (s.g ? cable('M286 102V134H120', 1) : tr('M286 102V134H214M120 134H164', 'o') + tr('M180 126l16 16m0 -16l-16 16', 'croix')) + lampe(286, 86, s.g ? 1 : 0, 15) + txt(322, 92, 'A', { c: 'sur' }) + mu(178, 74, x(ar, 'signal', 'الإشارة')),
  o: (s, ar) => s.g ? x(ar, 'Le courant part par la broche 13, traverse la LED et revient par GND : la boucle est fermée.', 'ينطلق التيار من المنفذ 13، يعبر المصباح ويعود عبر GND: الحلقة مغلقة.') : x(ar, 'Sans fil GND, le courant ne peut pas revenir : la LED reste éteinte, même si le programme est juste.', 'دون سلك GND لا يستطيع التيار الرجوع: يبقى المصباح مطفأً حتى لو كان البرنامج صحيحاً.')
}];
const CODE = ['void setup() {', '  pinMode(13, OUTPUT);', '}', 'void loop() {', '  digitalWrite(13, HIGH);', '  delay(1000);', '  digitalWrite(13, LOW);', '  delay(1000);', '}'], ETAPE = [1, 4, 5, 6, 7];
F.uno = [{
  n: ['setup() une fois, loop() sans fin', 'setup() مرة واحدة، loop() دون نهاية'], h: 222, i: { e: 0, t: 0 }, m: (s, k) => { if (k === 'z') { s.e = 0; s.t = 0; } else if (s.e === 4) { s.e = 1; s.t++; } else s.e++; },
  c: [['b', 'pas', ['Ligne suivante', 'السطر التالي']], ['b', 'z', ['Recommencer', 'من جديد']]],
  d: (s, ar) => { const on = s.e === 1 || s.e === 2; return re(6, 6, 246, 210, 'code', 10) + CODE.map((c, i) => (ETAPE[s.e] === i ? re(12, 14 + i * 22, 234, 21, 'cur', 5) : '') + txt(20 + (c.startsWith(' ') ? 14 : 0), 30 + i * 22, c.trim(), { c: 'cod' + (ETAPE[s.e] === i ? ' vu' : '') })).join('') + lampe(306, 64, on ? 1 : 0, 20) + mu(306, 108, x(ar, 'LED 13', 'LED 13')) + gros(306, 162, String(s.t + (s.e ? 1 : 0)), 28) + mu(306, 184, x(ar, 'tours de loop', 'دورات loop')); },
  o: (s, ar) => [x(ar, 'La carte démarre : {setup()} règle la broche 13 en sortie. Cette ligne ne sera lue qu’une fois.', 'تنطلق البطاقة: {setup()} يضبط المنفذ 13 كخرج. هذا السطر يُقرأ مرة واحدة فقط.'), x(ar, '{HIGH} met la broche à 5 V : la LED s’allume.', '{HIGH} يضع المنفذ على 5 V: يشتعل المصباح.'), x(ar, 'La carte attend {1000 ms}, soit une seconde. La LED reste allumée.', 'تنتظر البطاقة {1000 ms} أي ثانية. يبقى المصباح مشتعلاً.'), x(ar, '{LOW} met la broche à 0 V : la LED s’éteint.', '{LOW} يضع المنفذ على 0 V: ينطفئ المصباح.'), x(ar, 'Encore une seconde d’attente. À la fin, {loop()} recommence depuis sa première ligne.', 'ثانية انتظار أخرى. ثم يبدأ {loop()} من جديد من سطره الأول.')][s.e]
}, adc(5, [3, 10], 10)];
F.nano = [{
  n: ['Combien de LED sans danger ?', 'كم مصباحاً دون خطر؟'], h: 176,
  c: [['r', 'n', [1, 20, 1, 8], ['LED allumées ensemble', 'المصابيح المشتعلة معاً'], v => String(v)]],
  d: (s, ar) => { const m = s.n * 14; let g = ''; for (let i = 0; i < 20; i++) g += lampe(26 + (i % 10) * 34, 26 + Math.floor(i / 10) * 34, i < s.n ? 1 : 0, 10); return g + re(16, 96, 328, 26, 'jauge', 7) + re(18, 98, 324 * Math.min(1, m / 280), 22, m > 200 ? 'trop' : 'plein', 5) + li(18 + 324 * 200 / 280, 88, 18 + 324 * 200 / 280, 130, 'rf2') + txt(18 + 324 * 200 / 280, 148, '200 mA', { a: 'middle' }) + gros(60, 152, m + ' mA', 19); },
  o: (s, ar) => { const m = s.n * 14; return x(ar, `{${s.n} × 14 = ${m} mA}. ${m > 200 ? 'C’est trop : la puce chauffe et peut mourir.' : 'La puce supporte ce courant.'}`, `{${s.n} × 14 = ${m} mA}. ${m > 200 ? 'هذا كثير: تسخن الشريحة وقد تتلف.' : 'الشريحة تتحمّل هذا التيار.'}`); }
}];
/* deux cartes comparées : [nom, valeur Uno, valeur autre, unité] */
const duel = (nom, Q, fin) => ({
  n: ['Compare avec l’Uno', 'قارن مع Uno'], h: 140,
  c: [['s', 'q', 0, ['je compare', 'أقارن'], Q.map((q, i) => [i, q[0]])]],
  d: s => { const [, a, b, u] = Q[s.q], M = Math.max(a, b), w = v => Math.max(3, 232 * v / M); return txt(10, 44, 'Uno', {}) + txt(10, 98, nom, {}) + re(92, 24, w(a), 32, 'barre0', 5) + re(92, 78, w(b), 32, 'barre1', 5) + li(92, 14, 92, 120, 'ax') + [[a, 40], [b, 94]].map(([v, y]) => { const X = 92 + w(v), dans = X > 260; return txt(dans ? X - 8 : X + 8, y + 6, nb(v, 0) + (u ? ' ' + u : ''), { a: dans ? 'end' : 'start', c: dans ? 'surb' : '' }); }).join(''); },
  o: (s, ar) => { const [q, a, b] = Q[s.q], r = b / a; return a === b ? x(ar, `Égalité : elles battent au même rythme, donc la ${nom} ne calcule pas plus vite.`, `تعادل: لهما الإيقاع نفسه، إذن ${nom} لا تحسب أسرع.`) : x(ar, `{${nb(b, 0)} ÷ ${nb(a, 0)} = ${nb(r, r < 10 ? 1 : 0)}} : ${fin[0]} ${nb(r, r < 10 ? 1 : 0)} fois plus.`, `{${nb(b, 0)} ÷ ${nb(a, 0)} = ${nb(r, r < 10 ? 1 : 0)}}: ${fin[1]} {${nb(r, r < 10 ? 1 : 0)}} مرة.`); }
});
F.mega = [duel('Mega', [[['broches', 'المنافذ'], 14, 54], [['programme (flash)', 'البرنامج (flash)'], 32, 256, 'Ko'], [['mémoire vive', 'الذاكرة الحيّة'], 2, 8, 'Ko'], [['horloge', 'الساعة'], 16, 16, 'MHz']], ['la Mega en a', 'لدى Mega أكثر بـ'])];
F.esp32 = [duel('ESP32', [[['horloge', 'الساعة'], 16, 240, 'MHz'], [['cœurs', 'الأنوية'], 1, 2], [['valeurs du convertisseur', 'قيم المحوّل'], 1024, 4096]], ['l’ESP32 en a', 'لدى ESP32 أكثر بـ']), adc(3.3, [3, 10, 12], 12)];
F.bluepill = [{
  n: ['La LED s’allume avec LOW', 'يشتعل المصباح مع LOW'], h: 160,
  c: [['s', 'v', 1, ['broche PC13', 'المنفذ PC13'], [[1, 'HIGH'], [0, 'LOW']]]],
  d: s => { const on = !s.v; return past(52, 76, '3,3 V', 'p', 66) + cable('M85 76H118M166 76H198M226 76H262', on) + resi(142, 76, '') + lampe(212, 76, on ? 1 : 0, 14) + lit(262, 42, 88, 68, 'PC13', s.v ? 'HIGH' : 'LOW', s.v) + txt(306, 130, s.v ? '3,3 V' : '0 V', { a: 'middle', s: 14 }); },
  o: (s, ar) => s.v ? x(ar, 'Il y a {3,3 V} des deux côtés de la LED : aucune différence, donc aucun courant. Elle est éteinte.', 'يوجد {3,3 V} على جانبي المصباح: لا فرق إذن لا تيار. المصباح مطفأ.') : x(ar, 'La broche descend à {0 V} : le courant va du 3,3 V vers la broche et la LED s’allume.', 'ينزل المنفذ إلى {0 V}: يسير التيار من 3,3 V نحو المنفذ ويشتعل المصباح.')
}, duel('Blue Pill', [[['horloge', 'الساعة'], 16, 72, 'MHz'], [['mémoire vive', 'الذاكرة الحيّة'], 2, 20, 'Ko'], [['bits par calcul', 'البتات في كل عملية'], 8, 32]], ['la Blue Pill en a', 'لدى Blue Pill أكثر بـ'])];
F.pico = [duel('Pico', [[['horloge', 'الساعة'], 16, 133, 'MHz'], [['cœurs', 'الأنوية'], 1, 2], [['mémoire vive', 'الذاكرة الحيّة'], 2, 264, 'Ko']], ['la Pico en a', 'لدى Pico أكثر بـ'])];
F.nodemcu = [{
  n: ['De la carte jusqu’au site', 'من البطاقة إلى الموقع'], h: 156,
  c: [['s', 'z', 1, ['étape', 'المرحلة'], [[1, ['rejoindre', 'الانضمام']], [2, ['chercher', 'البحث']], [3, ['envoyer', 'الإرسال']]]]],
  d: (s, ar) => { const b = (X, t, on, q) => re(X, 44, 88, 58, on ? 'carte on' : 'carte', 10) + txt(X + 44, 79, t, { a: 'middle' }) + mu(X + 44, 124, q); return b(8, 'NodeMCU', 1, x(ar, 'la carte', 'البطاقة')) + b(136, x(ar, 'box Wi-Fi', 'موزّع Wi-Fi'), 1, x(ar, 'le réseau', 'الشبكة')) + b(264, x(ar, 'site', 'الموقع'), s.z > 1, x(ar, 'sur Internet', 'على الإنترنت')) + (s.z === 1 ? tr('M100 64q8 9 0 18M110 58q14 15 0 30M120 52q20 21 0 42', 'onde') : cable('M96 73H136', 1)) + (s.z === 1 ? '' : s.z === 2 ? tr('M224 73H264', 'rf') + gros(244, 62, '?', 20) : cable('M224 73H264', 1) + txt(244, 34, '24 °C', { a: 'middle', s: 14 })); },
  o: (s, ar) => [x(ar, 'La carte donne le nom du réseau et le mot de passe. La box lui répond et l’accepte.', 'تعطي البطاقة اسم الشبكة وكلمة السرّ. يجيبها الموزّع ويقبلها.'), x(ar, 'La carte connaît le nom du site. Elle demande son adresse, comme on cherche un numéro dans un annuaire.', 'تعرف البطاقة اسم الموقع. تسأل عن عنوانه كما نبحث عن رقم في دليل الهاتف.'), x(ar, 'La carte envoie sa mesure en HTTP, et le site répond qu’il l’a bien reçue.', 'ترسل البطاقة قياسها عبر HTTP، ويجيب الموقع بأنه استلمه.')][s.z - 1]
}];
F.rpi = [{
  n: ['Partager son temps', 'تقاسم الوقت'], h: 170,
  c: [['s', 'z', 0, ['carte', 'البطاقة'], [[0, 'Arduino'], [1, 'Raspberry Pi']]]],
  d: (s, ar) => { const R = [0, 0, 9, 3, 0, 14, 0, 6], T = [...Array(8).keys()].map(i => 26 + i * 40 + (s.z ? R[i] : 0)); let g = li(20, 72, 350, 72, 'ax'); g += tr('M20 66' + T.map(t => `H${t}V30H${t + 12}V66`).join('') + 'H350', 'cv') + mu(20, 20, x(ar, 'signal envoyé au moteur', 'الإشارة المرسلة إلى المحرّك'), 'start') + mu(20, 98, x(ar, 'ce que fait le processeur', 'ما يفعله المعالج'), 'start') + re(20, 106, 330, 30, 'jauge', 6); T.forEach((t, i) => { g += re(t, 108, 12, 26, 'plein', 2); if (s.z) { const f = (T[i + 1] || 348) - 3; [['hl2', 0.5], ['jn3', 0.42]].reduce((X, [c, k]) => { const w = (f - t - 15) * k; g += re(X, 108, w, 26, c, 2); return X + w + 2; }, t + 15); } }); return g + mu(350, 158, s.z ? x(ar, 'bleu : ton programme, le reste : Linux', 'الأزرق: برنامجك، والباقي: لينكس') : x(ar, 'un seul programme : le tien', 'برنامج واحد: برنامجك'), 'end'); },
  o: (s, ar) => s.z ? x(ar, 'Le Raspberry Pi passe d’un programme à l’autre. Certaines impulsions partent un peu en retard.', 'ينتقل Raspberry Pi من برنامج إلى آخر. تنطلق بعض النبضات متأخّرة قليلاً.') : x(ar, 'L’Arduino ne fait que ton programme : les impulsions partent toujours à l’heure.', 'لا تنفّذ Arduino سوى برنامجك: تنطلق النبضات دائماً في وقتها.')
}, duel('Pi 4', [[['horloge', 'الساعة'], 16, 1800, 'MHz'], [['cœurs', 'الأنوية'], 1, 4]], ['le Raspberry Pi en a', 'لدى Raspberry Pi أكثر بـ'])];

if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);

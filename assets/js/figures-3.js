/* Hub STEM4ALL · figures interactives du cours, suite : les pièces des activités Arduino · by TunBraille · Project STEM4ALL
   Même format que figures-1.js. */
(function (root) {
'use strict';
const S = root.HubSchemas || (typeof require === 'function' ? require('./schemas.js') : null), K = root.HubFigures || (typeof require === 'function' ? require('./figures-2.js') : null);
const { txt, tr, fil, fleche } = S, { F, nb, x, c1, li, re, ro, cable, lampe, past, lit, courbe } = K;
const mu = (a, b, s, k = 'middle') => txt(a, b, s, { a: k, s: 13, c: 'mu' }), gros = (a, b, s, z = 22, k = 'middle') => txt(a, b, s, { a: k, s: z });

/* ------------------------------------------------------------ écran LCD : une lettre en 40 points */
const CAR = [[['lettre A', 'حرف A'], [14, 17, 17, 17, 31, 17, 17, 0]], [['chiffre 7', 'الرقم 7'], [31, 1, 2, 4, 8, 8, 8, 0]], [['un point ?', 'علامة ?'], [14, 17, 1, 2, 4, 0, 4, 0]], [['cœur', 'قلب'], [0, 10, 31, 31, 14, 4, 0, 0]]];
F.lcd = [{
  n: ['Une lettre dans une case de 40 points', 'حرف في خانة من 40 نقطة'], h: 206,
  c: [['s', 'k', 0, ['dessin', 'الرسم'], CAR.map((p, i) => [i, p[0]])]],
  d: (s, ar) => { let g = re(20, 10, 128, 186, 'puce', 8); CAR[s.k][1].forEach((o, i) => { const b = o.toString(2).padStart(5, '0'); for (let j = 0; j < 5; j++) g += re(30 + j * 22, 20 + i * 21, 19, 18.5, b[j] === '1' ? 'px on' : 'px', 2); g += txt(172, 20 + i * 21 + 15, b, { c: 'mono' }); }); return g + mu(286, 60, x(ar, '1 : le point', '1: النقطة')) + mu(286, 78, x(ar, 'laisse passer', 'تمرّر الضوء')) + mu(286, 128, x(ar, '0 : le point', '0: النقطة')) + mu(286, 146, x(ar, 'cache la lumière', 'تحجب الضوء')); },
  o: (s, ar) => { const n = CAR[s.k][1].reduce((a, o) => a + o.toString(2).split('1').length - 1, 0); return x(ar, `{${n}} points ouverts sur 40. La carte envoie seulement le numéro du dessin, la puce de l’écran connaît la forme.`, `{${n}} نقطة مفتوحة من 40. ترسل البطاقة رقم الرسم فقط، وشريحة الشاشة تعرف الشكل.`); }
}];

/* ------------------------------------------------------------ horloge : le quartz divisé quinze fois par deux */
F.rtc = [{
  n: ['De 32 768 battements à un seul', 'من 32 768 نبضة إلى واحدة'], h: 190,
  c: [['r', 'n', [0, 15, 1, 0], ['nombre de divisions par 2', 'عدد القسمات على 2'], v => String(v)]],
  d: (s, ar) => { const f = 32768 / 2 ** s.n; let g = ''; for (let i = 0; i < 15; i++) g += re(20 + i * 21.6, 20, 18, 22, i < s.n ? 'plein' : 'jauge', 3); g += mu(180, 62, x(ar, 'quinze petites mémoires qui divisent par 2', 'خمس عشرة ذاكرة صغيرة تقسم على 2')); const T = Math.min(40, Math.max(1, f)), w = 320 / T; let d = `M20 146`; for (let i = 0; i < T; i++) d += `V98H${c1(20 + (i + 0.5) * w)}V146H${c1(20 + (i + 1) * w)}`; return g + tr(d, 'cv') + li(20, 156, 340, 156, 'ax') + mu(180, 176, x(ar, f > 40 ? 'trop de battements pour les dessiner' : 'pendant une seconde', f > 40 ? 'نبضات كثيرة جداً لرسمها' : 'خلال ثانية واحدة')); },
  o: (s, ar) => { const f = 32768 / 2 ** s.n; return s.n === 15 ? x(ar, 'Quinze divisions : {32768 → 1}. Il reste un battement par seconde, et l’horloge avance.', 'خمس عشرة قسمة: {32768 → 1}. تبقى نبضة في الثانية فتتقدّم الساعة.') : x(ar, `${s.n ? `Après ${s.n} division${s.n > 1 ? 's' : ''}` : 'Le quartz seul'} : {${nb(f, 0)}} battements par seconde. C’est encore trop.`, `${s.n ? `بعد ${s.n} قسمة` : 'الكوارتز وحده'}: {${nb(f, 0)}} نبضة في الثانية. ما زال هذا كثيراً.`); }
}];

/* ------------------------------------------------------------ joystick */
F.joy = [{
  n: ['Penche le manche', 'أمل العصا'], h: 214,
  c: [['r', 'a', [0, 1023, 1, 512], ['VRx, de côté', 'VRx، جانبياً'], v => String(v)], ['r', 'b', [0, 1023, 1, 512], ['VRy, de haut en bas', 'VRy، عمودياً'], v => String(v)]],
  d: (s, ar) => { const X = 24 + s.a / 1023 * 150, Y = 20 + s.b / 1023 * 150, bar = (a, v, n) => re(a, 24, 30, 146, 'jauge', 6) + re(a + 2, 26 + 142 * (1 - v / 1023), 26, 142 * v / 1023, 'plein', 4) + txt(a + 15, 192, n, { a: 'middle', s: 14 }) + txt(a + 15, 210, nb(v / 1023 * 5, 1) + ' V', { a: 'middle', c: 'gr' }); return re(14, 10, 170, 170, 'fond', 18) + ro(99, 95, 14, 'vide') + li(99, 95, X, Y, 'o gros') + ro(X, Y, 24, 'app') + ro(X, Y, 14, 'f') + bar(226, s.a, 'VRx') + bar(296, s.b, 'VRy') + mu(99, 200, x(ar, 'vu de dessus', 'منظر من فوق')); },
  o: (s, ar) => { const cal = v => Math.abs(v - 512) < 40, h = cal(s.a) ? '' : s.a < 512 ? x(ar, 'à gauche', 'إلى اليسار') : x(ar, 'à droite', 'إلى اليمين'), v = cal(s.b) ? '' : s.b < 512 ? x(ar, 'vers l’avant', 'إلى الأمام') : x(ar, 'vers l’arrière', 'إلى الخلف'); return h || v ? x(ar, `Le manche penche ${[h, v].filter(Boolean).join(' et ')}. La carte lit {${s.a}} et {${s.b}}.`, `العصا مائلة ${[h, v].filter(Boolean).join(' و')}. تقرأ البطاقة {${s.a}} و{${s.b}}.`) : x(ar, `Le manche est au repos : {${s.a}} et {${s.b}}, près du milieu.`, `العصا في الراحة: {${s.a}} و{${s.b}}، قرب الوسط.`); }
}];

/* ------------------------------------------------------------ détecteur PIR : deux plaques et leur différence */
F.pir = [{
  n: ['Deux yeux qui voient la chaleur', 'عينان تريان الحرارة'], h: 214,
  c: [['r', 'p', [0, 100, 1, 50], ['place de la personne', 'موضع الشخص'], v => v + ' %']],
  d: (s, ar) => { const g0 = c => Math.exp(-(((s.p - c) / 15) ** 2)), A = g0(36), B = g0(64), X = 24 + s.p * 3.12, D = Math.abs(A - B), on = D > 0.25, bon = `<g transform="translate(${c1(X)} 0)">` + ro(0, 20, 10, 'doigt') + tr('M-13 62Q-13 34 0 34Q13 34 13 62Z', 'elec') + '</g>', pl = (a, v, n) => re(a, 96, 62, 46, 'jauge', 6) + re(a, 96, 62, 46, 'trop', 6).replace('class="trop"', `class="trop" style="opacity:${c1(v)}"`) + txt(a + 31, 160, n, { a: 'middle', s: 14 }); return bon + li(14, 66, 346, 66, 'ax') + pl(60, A, x(ar, 'œil 1', 'العين 1')) + pl(134, B, x(ar, 'œil 2', 'العين 2')) + lit(232, 88, 112, 70, x(ar, 'sortie OUT', 'المخرج OUT'), on ? 'HIGH' : 'LOW', on) + mu(128, 186, x(ar, 'différence', 'الفرق')) + re(40, 194, 176, 12, 'jauge', 5) + re(40, 194, 176 * Math.min(1, D), 12, on ? 'trop' : 'plein', 5); },
  o: (s, ar) => { const g0 = c => Math.exp(-(((s.p - c) / 15) ** 2)), A = g0(36), B = g0(64), on = Math.abs(A - B) > 0.25; return on ? A > B ? x(ar, 'L’œil 1 reçoit plus de chaleur que l’œil 2 : la sortie passe à {HIGH}.', 'تستقبل العين 1 حرارة أكثر من العين 2: يصبح المخرج {HIGH}.') : x(ar, 'L’œil 2 reçoit plus de chaleur que l’œil 1 : la sortie passe à {HIGH}.', 'تستقبل العين 2 حرارة أكثر من العين 1: يصبح المخرج {HIGH}.') : A > 0.2 ? x(ar, 'Les deux yeux reçoivent la même chaleur : rien ne se passe. Une personne immobile ne se voit pas.', 'تستقبل العينان الحرارة نفسها: لا يحدث شيء. الشخص الساكن لا يُرى.') : x(ar, 'La personne est trop loin sur le côté : aucun œil ne la voit.', 'الشخص بعيد جداً على الجانب: لا تراه أي عين.'); }
}];

/* ------------------------------------------------------------ infrarouge : pauses courtes et longues */
const TOU = [['1', 12], ['2', 24], ['3', 94]];
F.ir = [{
  n: ['Le code d’une touche', 'رمز الزر'], h: 176,
  c: [['s', 'k', 0, ['touche', 'الزر'], TOU.map(([n], i) => [i, n])]],
  d: (s, ar) => { const v = TOU[s.k][1], B = [...Array(8).keys()].map(i => v >> i & 1), u = 318 / (B.reduce((a, b) => a + 1 + (b ? 3 : 1), 0) + 1); let X = 20, d = `M${X} 104`, g = ''; B.forEach(b => { const w = u * (1 + (b ? 3 : 1)); g += re(X, 44, w, 62, b ? 'hl2' : 'hl', 0) + gros(X + w / 2, 134, String(b), 18); d += `V56H${c1(X + u)}V104H${c1(X + w)}`; X += w; }); d += `V56H${c1(X + u)}V104H344`; return g + tr(d, 'cv') + mu(180, 28, x(ar, 'éclairs de la télécommande', 'ومضات جهاز التحكّم')) + mu(180, 160, x(ar, 'pause courte : 0, pause longue : 1', 'توقّف قصير: 0، توقّف طويل: 1')); },
  o: (s, ar) => { const [n, v] = TOU[s.k], b = v.toString(2).padStart(8, '0'); return x(ar, `La touche ${n} envoie le nombre {${v}}, soit {${b}} en binaire. Les bits partent en commençant par le dernier.`, `الزر ${n} يرسل العدد {${v}}، أي {${b}} بالثنائي. تنطلق البتات بدءاً من الأخير.`); }
}];

/* ------------------------------------------------------------ badge : l'énergie baisse très vite avec la distance */
F.rfid = [{
  n: ['Approche le badge', 'قرّب الشارة'], h: 196,
  c: [['r', 'd', [0, 80, 1, 65], ['distance du badge', 'بعد الشارة'], v => v + ' mm']],
  d: (s, ar) => { const e = (1 + (s.d / 20) ** 2) ** -1.5, on = e >= 0.05, X = 96 + s.d * 2.1; let g = re(16, 24, 44, 116, 'bleu', 5) + re(24, 36, 28, 60, 'blc', 3) + re(30, 44, 16, 44, 'blc', 2); for (let i = 1; i <= 4; i++) g += tr(`M${60 + i * 9} ${82 - i * 11}q${8 + i * 3} ${i * 11} 0 ${i * 22}`, 'onde').replace('class="onde"', `class="onde" style="opacity:${c1(Math.max(0.12, 1 - i * 0.2))}"`); g += ro(X, 82, 26, on ? 'elec' : 'eteint') + ro(X, 82, 15, 'blc') + (on ? tr(`M${X + 32} 66q12 16 0 32M${X + 42} 58q18 24 0 48`, 'echo') : ''); return g + mu(38, 160, x(ar, 'lecteur', 'القارئ')) + mu(X, 128, x(ar, 'badge', 'الشارة')) + mu(128, 186, x(ar, 'énergie reçue', 'الطاقة المستقبلة'), 'end') + re(136, 174, 206, 14, 'jauge', 5) + re(136, 174, 206 * Math.sqrt(e), 14, on ? 'plein' : 'plein2', 5) + li(136 + 206 * Math.sqrt(0.05), 168, 136 + 206 * Math.sqrt(0.05), 194, 'rf2'); },
  o: (s, ar) => { const on = (1 + (s.d / 20) ** 2) ** -1.5 >= 0.05; return on ? x(ar, `À {${s.d} mm}, le badge reçoit assez d’énergie. Il se réveille et répond {4A 1B 7C 22}.`, `عند {${s.d} mm} تستقبل الشارة طاقة كافية. تستيقظ وتجيب {4A 1B 7C 22}.`) : x(ar, `À {${s.d} mm}, l’énergie est trop faible : le badge dort. Le trait rouge marque le minimum.`, `عند {${s.d} mm} الطاقة ضعيفة جداً: الشارة نائمة. الخطّ الأحمر هو الحدّ الأدنى.`); }
}];

/* ------------------------------------------------------------ registre à décalage */
F.ic595 = [{
  n: ['Fais entrer les bits un par un', 'أدخل البتات واحداً واحداً'], h: 214, i: { r: [0, 0, 0, 0, 0, 0, 0, 0], q: [0, 0, 0, 0, 0, 0, 0, 0], n: 0, v: 0 },
  m: (s, k) => { if (k === 'un' || k === 'zero') { s.r = [k === 'un' ? 1 : 0].concat(s.r.slice(0, 7)); s.n++; s.v = 0; } else if (k === 'verrou') { s.q = s.r.slice(); s.v = 1; } else if (k === 'z') { s.r = s.r.map(() => 0); s.q = s.q.map(() => 0); s.n = 0; s.v = 0; } },
  c: [['b', 'un', ['Envoyer 1', 'أرسل 1']], ['b', 'zero', ['Envoyer 0', 'أرسل 0']], ['b', 'verrou', ['Ouvrir le verrou', 'افتح القفل']], ['b', 'z', ['Recommencer', 'من جديد']]],
  d: (s, ar) => { const w = 37, X = i => 48 + i * w; let g = mu(20, 40, 'DS') + fleche(14, 56, 42, 56); for (let i = 0; i < 8; i++) { g += re(X(i), 36, w - 4, 38, s.r[i] ? 'hl2' : 'hl', 5) + re(X(i), 36, w - 4, 38, 'o', 5) + gros(X(i) + w / 2 - 2, 62, String(s.r[i]), 20) + tr(`M${X(i) + w / 2 - 2} 78V${s.v ? 122 : 92}`, s.v ? 'o' : 'q') + re(X(i), 124, w - 4, 30, s.q[i] ? 'hl2' : 'hl', 5) + re(X(i), 124, w - 4, 30, 'q', 5) + txt(X(i) + w / 2 - 2, 145, String(s.q[i]), { a: 'middle', s: 16 }) + lampe(X(i) + w / 2 - 2, 178, s.q[i], 11) + txt(X(i) + w / 2 - 2, 209, 'Q' + i, { a: 'middle', c: 'gr' }); } return g + mu(194, 24, x(ar, 'couloir : un bit entre, les autres avancent', 'الممرّ: يدخل بتّ وتتقدّم البقية')) + (s.v ? '' : mu(194, 112, x(ar, 'verrou fermé', 'القفل مغلق'))); },
  o: (s, ar) => s.v ? x(ar, 'Le verrou est ouvert : les huit LED prennent d’un coup les bits du couloir.', 'القفل مفتوح: تأخذ المصابيح الثمانية بتات الممرّ دفعة واحدة.') : s.n ? x(ar, `${s.n} bit${s.n > 1 ? 's' : ''} envoyé${s.n > 1 ? 's' : ''}. Les LED ne bougent pas tant que le verrou est fermé.`, `أُرسل ${s.n} بتّ. لا تتغيّر المصابيح ما دام القفل مغلقاً.`) : x(ar, 'Envoie huit bits, puis ouvre le verrou.', 'أرسل ثماني بتات ثم افتح القفل.')
}];

/* ------------------------------------------------------------ huit LED : un nombre en binaire */
F.bar8 = [{
  n: ['Un nombre écrit avec huit LED', 'عدد مكتوب بثمانية مصابيح'], h: 142,
  c: [['r', 'v', [0, 255, 1, 37], ['nombre', 'العدد'], v => String(v)]],
  d: (s, ar) => { let g = ''; for (let i = 0; i < 8; i++) { const p = 7 - i, b = s.v >> p & 1, X = 28 + i * 43.5; g += lampe(X, 44, b, 14) + gros(X, 88, String(b), 19) + txt(X, 112, String(1 << p), { a: 'middle', c: 'gr' }); } return g + mu(180, 134, x(ar, 'chaque LED vaut le double de sa voisine de droite', 'كل مصباح يساوي ضعف جاره من اليمين')); },
  o: (s, ar) => { const P = [128, 64, 32, 16, 8, 4, 2, 1].filter(p => s.v & p); return P.length > 1 ? x(ar, `On ajoute les LED allumées : {${P.join(' + ')} = ${s.v}}.`, `نجمع المصابيح المشتعلة: {${P.join(' + ')} = ${s.v}}.`) : P.length ? x(ar, `Une seule LED est allumée : elle vaut {${s.v}}.`, `مصباح واحد مشتعل: يساوي {${s.v}}.`) : x(ar, 'Toutes les LED sont éteintes : le nombre est {0}.', 'كل المصابيح مطفأة: العدد هو {0}.'); }
}];

/* ------------------------------------------------------------ ampoule : le filament chaud freine le courant */
const IF = u => 0.2 * Math.pow(u / 9, 0.55);
F.lampe = [{
  n: ['Plus il chauffe, plus il freine', 'كلّما سخن زادت مقاومته'], h: 224,
  c: [['r', 'u', [0, 9, 0.5, 6], ['tension', 'الجهد'], v => nb(v) + ' V']],
  d: (s, ar) => courbe({ X: [0, 9, [0, 3, 6, 9], x(ar, 'tension (V)', 'الجهد (V)')], Y: [0, 240, [0, 100, 200], x(ar, 'courant (mA)', 'التيار (mA)')], fn: u => IF(u) * 1000, v: s.u, plus: [[u => u * 200 / 9, '']] }, ar) + lampe(100, 60, Math.max(0, (s.u - 1.5) / 7.5), 17) + txt(338, 178, x(ar, 'une résistance ordinaire', 'مقاومة عادية'), { a: 'end', c: 'gr' }),
  o: (s, ar) => { const i = IF(s.u), t = s.u < 1.5 ? x(ar, 'Le filament est tiède, on ne voit rien.', 'السلك دافئ ولا نرى شيئاً.') : s.u < 4 ? x(ar, 'Le filament est rouge sombre.', 'السلك أحمر داكن.') : s.u < 7 ? x(ar, 'Le filament est orange.', 'السلك برتقالي.') : x(ar, 'Le filament est jaune vif.', 'السلك أصفر ساطع.'); return s.u ? t + ' ' + `{${nb(s.u)} × ${nb(i, 2)} = ${nb(s.u * i, 1)} W}` : t; }
}];

if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);

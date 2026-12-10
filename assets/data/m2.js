/* Hub STEM4ALL · module 2 · Programmer avec Arduino · contenus du projet (format : voir m1.js) */
(function (root) {
const HUB = root.HUB, L = HUB.lesson, { RES, LIGHT, U } = HUB;
const UNO = ['uno', [0, 0], {}];
const env = (e, min, max, u, l, st) => ({ k: 'env', e, min, max, st: st || 1, u, l });
const DIST = env('dist', 3, 100, 'cm', ['Distance de l’obstacle', 'بُعد العائق']);
Object.assign(HUB, { env, DIST });

L('M2-A01', {
  p: { uno: UNO }, w: '', cd: { uno: 0 }, pins: 'uno', z: 0.8,
  a: { t: 'اكتشاف البطاقة', i: 'التعرّف على مناطق Arduino Uno وإرسال أول برنامج.', l: ['المتحكّم ATmega328P هو الذي ينفّذ البرنامج.', 'منفذ USB يغذّي البطاقة ويبرمجها في آن واحد.', 'مقبس التغذية يقبل من 7 إلى 12 V. المنافذ 5V و3.3V وGND وVIN تغذّي التركيبات.', 'المنافذ من D0 إلى D13 رقمية. المنافذ التي تحمل ~ تعطي PWM.', 'المنافذ من A0 إلى A5 تقيس الجهد.', '<code dir="ltr">setup()</code> تُنفَّذ مرّة واحدة عند البداية، ثم تتكرّر <code dir="ltr">loop()</code>.', 'المصباح «L» على البطاقة موصول بالمنفذ 13.'] },
  y: [['Remplace HIGH par LOW, puis appuie sur « Exécuter ».', 'عوّض HIGH بـ LOW ثم اضغط «نفّذ».'], ['Ajoute delay(500) et un digitalWrite LOW pour faire clignoter la LED « L ».', 'أضف delay(500) وdigitalWrite بقيمة LOW ليومض المصباح «L».']],
  q: [['Combien de fois setup() s’exécute-t-elle ?', 'كم مرّة تُنفَّذ setup()؟', [['Une seule fois', 'مرّة واحدة'], ['Sans arrêt', 'دون توقّف'], ['Jamais', 'أبداً']], 0], ['Quelles broches mesurent une tension ?', 'أي منافذ تقيس الجهد؟', [['D0 à D13', 'D0 إلى D13'], ['A0 à A5', 'A0 إلى A5'], ['GND', 'GND']], 1]]
});
const LEDS = { k: 'opt', id: 'l', o: 'c', v: [['red', ['Rouge', 'أحمر']], ['green', ['Verte', 'أخضر']], ['yellow', ['Jaune', 'أصفر']], ['blue', ['Bleue', 'أزرق']]], l: ['Couleur de la LED', 'لون المصباح'] };
L('M2-A02', {
  p: { uno: UNO, r: ['res', [1.4, -5.6, 180], { r: 220 }], l: ['led', [-2.4, -5.6, 180], { c: 'red' }] }, w: 'uno.D13 r.a o | r.b l.a y | l.k uno.GND2 k', cd: { uno: 0 },
  c: [RES('r', [220, 1000, 10000]), LEDS], r: ['I l'], s: [['uno.D13', 'D13']], sv: 5.5, ss: 4,
  a: { t: 'وميض مصباح LED', i: 'أول دارة خارجية: مصباح LED يومض.', l: ['الخرج الرقمي ينتقل بين 0 V ‏(LOW) و5 V ‏(HIGH).', 'يحتاج LED دائماً إلى مقاومة على التوالي للحدّ من التيار.', 'الإيقاع تحدّده وقفتا <code dir="ltr">delay()</code>.', 'مع مقاومة أكبر (10 kΩ) يضيء LED أقلّ بكثير.'] },
  y: [['Change DUREE_ON à 100 dans le code, puis exécute.', 'غيّر DUREE_ON إلى 100 في البرنامج ثم نفّذ.'], ['Essaie 10 kΩ : la LED est à peine visible.', 'جرّب 10 kΩ: يكاد LED لا يُرى.']],
  q: [['delay(500) attend…', 'delay(500) تنتظر…', [['5 secondes', '5 ثوانٍ'], ['une demi-seconde', 'نصف ثانية'], ['500 secondes', '500 ثانية']], 1], ['Quel courant traverse la LED avec 220 Ω sous 5 V ?', 'ما التيار في LED مع 220 Ω تحت 5 V؟', ['≈ 14 mA', '≈ 1 A', '≈ 0'], 0]]
});
L('M2-A03', {
  p: { uno: UNO, s: ['button', [3.6, -8, 180], {}], rd: ['res', [6.4, -5.2, 180], { r: 10000 }], r: ['res', [0.6, -5.6, 180], { r: 220 }], l: ['led', [-3, -5.6, 180], { c: 'green' }] },
  w: 'uno.5V s.b r | s.a uno.D2 b | rd.b uno.D2 b | rd.a uno.GND k | uno.D13 r.a o | r.b l.a y | l.k uno.GND2 k', cd: { uno: 0 },
  c: [{ k: 'btn', id: 's', l: ['Appuyer sur le bouton', 'اضغط الزر'] }], r: ['V uno.D2 uno.GND'], s: [['uno.D2', 'D2 (bouton)'], ['uno.D13', 'D13 (LED)']], sv: 5.5, ss: 6,
  a: { t: 'الضغط على زر', i: 'قراءة دخل رقمي.', l: ['<code dir="ltr">pinMode(…, INPUT)</code> تجعل المنفذ في وضع القراءة.', 'مقاومة سحب نحو الأرضي (pull-down) تثبّت المنفذ على 0 V عند ترك الزر. بدونها «يطفو» المنفذ.', 'طريقتان ممكنتان: <b>المتابعة</b> (LED يتبع الزر) أو <b>التبديل</b> (كل ضغطة تعكس LED).', 'أطراف الزر ترتدّ خلال حوالي 5 ms.', 'دون مقاومة: <code dir="ltr">INPUT_PULLUP</code>، وعندها ينعكس المنطق.'] },
  y: [['Appuie une fois, puis encore une fois : la LED change à chaque appui.', 'اضغط مرّة ثم مرّة أخرى: يتغيّر LED مع كل ضغطة.'], ['Débranche la résistance de 10 kΩ : l’entrée n’a plus de repère.', 'انزع مقاومة 10 kΩ: لم يعد للدخل مرجع.']],
  q: [['À quoi sert la résistance de 10 kΩ ?', 'ما دور مقاومة 10 kΩ؟', [['Fixer la broche à 0 V quand on relâche', 'تثبيت المنفذ على 0 V عند ترك الزر'], ['Faire briller la LED', 'إضاءة LED'], ['Alimenter la carte', 'تغذية البطاقة']], 0], ['digitalRead() renvoie…', 'digitalRead() تعطي…', [['0 à 1023', 'من 0 إلى 1023'], ['HIGH ou LOW', 'HIGH أو LOW']], 1]]
});
L('M2-A04', {
  p: { uno: UNO, p1: ['pot', [3.2, 5.8], { x: 0.5 }], r: ['res', [2.6, -5.6, 180], { r: 220 }], l: ['led', [-1.4, -5.6, 180], { c: 'yellow' }] },
  w: 'uno.5V p1.a r | p1.w uno.A0 y | p1.b uno.GND k | uno.D9 r.a o | r.b l.a y | l.k uno.GND2 k', cd: { uno: 0 },
  c: [{ k: 'rng', id: 'p1', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Potentiomètre', 'المقاومة المتغيّرة'] }], r: ['V uno.A0 uno.GND', 'I l'], s: [['uno.A0', 'A0'], ['uno.D9', 'D9 (moyenne)']], sv: 5.5, ss: 8,
  a: { t: 'إدارة مقاومة متغيّرة', i: 'قراءة جهد متغيّر وضبط سطوع LED.', l: ['المقاومة المتغيّرة مقسّم جهد قابل للضبط: الطرف الأوسط يتغيّر من 0 إلى 5 V.', '<code dir="ltr">analogRead()</code> تعطي من 0 إلى 1023 (حوالي 4,9 mV لكل خطوة).', '<code dir="ltr">analogWrite()</code> تنتج PWM من 0 إلى 255.', 'يجعل PWM المنفذ يومض بسرعة كبيرة فترى العين سطوعاً متوسّطاً.'] },
  y: [['Tourne le potentiomètre et lis les valeurs dans le moniteur série.', 'أدر المقاومة المتغيّرة واقرأ القيم في الشاشة التسلسلية.'], ['Inverse la lampe : remplace 0, 255 par 255, 0 dans map().', 'اعكس المصباح: عوّض 0, 255 بـ 255, 0 في map().']],
  q: [['analogRead() au milieu de la course donne environ…', 'analogRead() في منتصف المسار تعطي حوالي…', ['128', '512', '1023'], 1], ['analogWrite(9, 255) allume la LED…', 'analogWrite(9, 255) تشعل LED…', [['au maximum', 'إلى الأقصى'], ['à moitié', 'إلى النصف'], ['pas du tout', 'لا تشعله']], 0]]
});
L('M2-A05', {
  p: { uno: UNO, r1: ['res', [-2.6, -5, 90], { r: 220 }], r2: ['res', [0.2, -5, 90], { r: 220 }], r3: ['res', [3, -5, 90], { r: 220 }], l: ['rgb', [0.4, -8.6], {}] },
  w: 'uno.D9 r1.b r | r1.a l.r r | uno.D10 r2.b g | r2.a l.g g | uno.D11 r3.b b | r3.a l.b b | l.k uno.GND2 k', cd: { uno: 0 }, r: ['I r1', 'I r2', 'I r3'],
  a: { t: 'مزج الألوان', i: 'إنشاء أي لون بمصباح RGB.', l: ['يحتوي مصباح RGB على ثلاثة مصابيح (أحمر وأخضر وأزرق) تحت عدسة واحدة.', 'لكل لون منفذ PWM ومقاومة خاصة به.', 'المزج يحدث في العين: أحمر + أخضر = أصفر، أحمر + أزرق = بنفسجي، والثلاثة معاً = أبيض.', '256 مستوى لكل لون، أي حوالي 16,7 مليون لون.'] },
  y: [['Remplace 170, 0, 255 par 255, 160, 0 : orange.', 'عوّض 170, 0, 255 بـ 255, 160, 0: برتقالي.'], ['Trouve les valeurs du turquoise et du blanc.', 'ابحث عن قيم الفيروزي والأبيض.']],
  q: [['Rouge + vert donne…', 'أحمر + أخضر يعطي…', [['du jaune', 'الأصفر'], ['du violet', 'البنفسجي'], ['du noir', 'الأسود']], 0], ['Combien de broches PWM faut-il pour une LED RVB ?', 'كم منفذ PWM يلزم لمصباح RGB؟', ['1', '2', '3'], 2]]
});
L('M2-A06', {
  p: { uno: UNO, ldr: ['ldr', [0.4, 5.6], {}], rd: ['res', [4.6, 5.6], { r: 10000 }], r: ['res', [2.6, -5.6, 180], { r: 220 }], l: ['led', [-1.4, -5.6, 180], { c: 'white' }] },
  w: 'uno.5V ldr.a r | ldr.b uno.A0 y | rd.a uno.A0 y | rd.b uno.GND k | uno.D9 r.a o | r.b l.a y | l.k uno.GND2 k', cd: { uno: 0 }, c: [LIGHT], r: ['V uno.A0 uno.GND', 'R ldr'], s: [['uno.A0', 'A0']], sv: 5.5, ss: 10,
  a: { t: 'كشف الضوء', i: 'مصباح ليليّ يشتعل في الظلام.', l: ['تنخفض مقاومة LDR عندما يزيد الضوء.', 'مع مقاومة ثابتة 10 kΩ تكوّن مقسّم جهد: ضوء أكثر يعطي جهداً أكبر على A0.', 'نقارن القياس بعتبة لنقرّر هل الجوّ مظلم.', 'ينقص الضوء بسرعة عندما نبعد المصباح.'] },
  y: [['Baisse la lumière jusqu’à ce que la LED s’allume.', 'أنقص الضوء حتى يشتعل LED.'], ['Change SEUIL pour l’allumer plus tôt ou plus tard.', 'غيّر SEUIL ليشتعل أبكر أو لاحقاً.']],
  q: [['Plus de lumière donne sur A0 une valeur…', 'ضوء أكثر يعطي على A0 قيمة…', [['plus haute', 'أعلى'], ['plus basse', 'أدنى']], 0], ['SEUIL sert à…', 'SEUIL تُستعمل…', [['décider s’il fait sombre', 'لتقرير هل الجوّ مظلم'], ['régler le son', 'لضبط الصوت']], 0]]
});
L('M2-A07', {
  p: { uno: UNO, u: ['sonar', [0.6, -6], {}] }, w: 'uno.5V u.vcc r | uno.GND2 u.gnd k | uno.D9 u.trig y | u.echo uno.D10 g', cd: { uno: 0 }, c: [DIST],
  a: { t: 'قراءة حسّاس (الموجات فوق الصوتية)', i: 'قياس مسافة بالحسّاس HC-SR04.', l: ['نبضة من 10 µs على Trig تطلق دفعة من 8 نبضات بتردّد 40 kHz.', 'يبقى المنفذ Echo على HIGH خلال ذهاب الصوت وعودته.', '<code dir="ltr">pulseIn()</code> تقيس هذه المدّة بالميكروثانية، وبقسمتها على 58 نحصل على السنتيمترات.', 'بعض العوائق تعيد الصدى أفضل من غيرها (الجدار أفضل من الكرة).'] },
  y: [['Déplace l’obstacle et lis la distance dans le moniteur série.', 'حرّك العائق واقرأ المسافة في الشاشة التسلسلية.'], ['Débranche le fil Echo : la mesure tombe à 0.', 'انزع سلك Echo: يصبح القياس 0.']],
  q: [['Un écho de 580 µs correspond à…', 'صدى مدّته 580 µs يعني…', ['5 cm', '10 cm', '58 cm'], 1], ['Que mesure pulseIn() ici ?', 'ماذا تقيس pulseIn() هنا؟', [['La durée de l’écho', 'مدّة الصدى'], ['La lumière', 'الضوء'], ['La température', 'الحرارة']], 0]]
});
L('M2-A08', {
  p: { uno: UNO, z: ['buzzer', [1, -5.6], {}] }, w: 'uno.D8 z.+ y | z.- uno.GND2 k', cd: { uno: 0 }, snd: 1,
  a: { t: 'إصدار الصوت', i: 'عزف لحن بطنّان سلبي.', l: ['يصدر الطنّان السلبي نقرة مع كل تغيّر حالة. مئات النقرات في الثانية تكوّن نغمة.', '<code dir="ltr">tone(المنفذ, التردّد, المدّة)</code> تولّد هذه الإشارة المربّعة.', 'يُحفظ اللحن في جدول من التردّدات.', 'وقفة قصيرة بين النغمات تبقيها متمايزة.', 'الطنّان <b>النشط</b> لا يعزف إلا نغمة واحدة.'] },
  y: [['Active le son, puis écoute la gamme.', 'شغّل الصوت ثم استمع إلى السلّم.'], ['Change l’ordre des nombres du tableau pour écrire ta mélodie.', 'غيّر ترتيب أعداد الجدول لتكتب لحنك.']],
  q: [['Plus la fréquence est grande, plus le son est…', 'كلّما كبر التردّد كان الصوت…', [['aigu', 'حادّاً'], ['grave', 'غليظاً'], ['fort', 'قوياً']], 0], ['Le la fait…', 'نغمة «لا» تردّدها…', ['262 Hz', '440 Hz', '1000 Hz'], 1]]
});
const K8 = p => [...Array(8)].map((_, i) => `uno.D${i + 2} p.k${i} ${'roygbpnw'[i]}`).join(' | ');
L('M2-A09', {
  p: { uno: UNO, p: ['keys', [0.8, -6.4], {}], z: ['buzzer', [-5.8, -4.6], {}] }, w: K8() + ' | p.gnd uno.GND2 k | uno.D10 z.+ y | z.- uno.GND2 k', cd: { uno: 0 }, snd: 1,
  c: [{ k: 'keys', id: 'p', n: 8, v: [['Do', 'دو'], ['Ré', 'ري'], ['Mi', 'مي'], ['Fa', 'فا'], ['Sol', 'صول'], ['La', 'لا'], ['Si', 'سي'], ['Do', 'دو']], l: ['Touches', 'المفاتيح'] }],
  a: { t: 'بيانو صغير', i: 'ثمانية مفاتيح وثماني نغمات.', l: ['<code dir="ltr">INPUT_PULLUP</code> تفعّل مقاومة داخلية نحو 5 V: لا حاجة إلى مقاومة خارجية. المفتاح المضغوط = LOW.', 'جدولان متوازيان: المنافذ والنغمات بالترتيب نفسه.', 'لا نستدعي <code dir="ltr">tone()</code> أو <code dir="ltr">noTone()</code> إلا عند تغيّر المفتاح.', 'كل جواب يضاعف التردّد.'] },
  y: [['Joue do, ré, mi, do avec les touches 1 à 8 du clavier.', 'اعزف دو، ري، مي، دو بالأرقام من 1 إلى 8.'], ['Double toutes les notes du tableau : une octave plus haut.', 'ضاعف كل نغمات الجدول: جواب أعلى.']],
  q: [['Avec INPUT_PULLUP, une touche enfoncée se lit…', 'مع INPUT_PULLUP، المفتاح المضغوط يُقرأ…', ['HIGH', 'LOW'], 1], ['Pourquoi deux tableaux dans le même ordre ?', 'لماذا جدولان بالترتيب نفسه؟', [['Pour relier chaque broche à sa note', 'لربط كل منفذ بنغمته'], ['Pour aller plus vite', 'للسرعة']], 0]]
});
const DRV = { uno: UNO, r: ['res', [4.2, -5, 0], { r: 1000 }], q: ['npn', [8, -6.6], { beta: 1000, tip: 1, tag: 'TIP120' }] };
L('M2-A10', {
  p: { ...DRV, m: ['motor', [3.2, -8.8], { fan: 1 }] }, w: 'uno.D6 r.a y | r.b q.b b | uno.5V m.+ r | m.- q.c o | q.e uno.GND k', cd: { uno: 0 }, r: ['I m'], s: [['uno.D6', 'D6 (moyenne)']], sv: 5.5, ss: 10,
  a: { t: 'التحكّم في محرّك', i: 'تغيير سرعة محرّك تيار مستمر.', l: ['المنفذ لا يعطي تياراً كافياً للمحرّك: الترانزستور يعمل كقاطع قدرة.', 'نسبة تشغيل PWM تضبط السرعة (0 = توقّف، 255 = أقصى سرعة).', 'حلقة <code dir="ltr">for</code> تصنع انطلاقاً تدريجياً.', 'ثنائيّ حماية بين طرفي المحرّك يحمي الترانزستور.'] },
  y: [['Mets VITESSE_MAX à 120 : l’hélice tourne moins vite.', 'اجعل VITESSE_MAX ‏120: تدور المروحة أبطأ.'], ['Débranche l’émetteur du transistor : le moteur s’arrête.', 'انزع باعث الترانزستور: يتوقّف المحرّك.']],
  q: [['Pourquoi ne pas brancher le moteur directement sur la broche ?', 'لماذا لا نوصل المحرّك مباشرة بالمنفذ؟', [['Il demande trop de courant', 'يحتاج إلى تيار كبير'], ['Il tournerait à l’envers', 'سيدور بالعكس']], 0], ['analogWrite(6, 127) donne environ…', 'analogWrite(6, 127) تعطي حوالي…', [['la moitié de la vitesse', 'نصف السرعة'], ['l’arrêt', 'التوقّف'], ['toute la vitesse', 'كل السرعة']], 0]]
});
L('M2-A11', {
  p: { ...DRV, m: ['motor', [3.2, -8.8], { fan: 1 }], t: ['tmp36', [2.8, 5.6], { back: 1, fan: 'm' }] }, w: 'uno.5V t.vcc r | t.out uno.A0 y | t.gnd uno.GND k | uno.D6 r.a y | r.b q.b b | uno.5V m.+ r | m.- q.c o | q.e uno.GND k', cd: { uno: 0 },
  e: { temp: 26 }, c: [env('temp', 10, 60, '°C', ['Chaleur autour du capteur', 'الحرارة حول الحسّاس'])], r: ['V uno.A0 uno.GND', 'I m'], s: [['uno.A0', 'A0']], sv: 1.2, ss: 16,
  a: { t: 'قياس الحرارة', i: 'منظّم حرارة يشغّل مروحة.', l: ['يعطي TMP36 ‏0,5 V عند 0 °C ثم 10 mV إضافية لكل درجة.', 'التحويل: الجهد = القياس × 5 / 1023، ثم °C = (الجهد − 0,5) × 100.', 'فوق الحدّ تنطلق المروحة عبر ترانزستور (كما في نشاط «التحكّم في محرّك»).', 'المروحة تبرّد الحسّاس: تستقرّ الحرارة حول الحدّ (تنظيم).'] },
  y: [['Monte à 45 °C : le ventilateur démarre, refroidit, s’arrête, repart.', 'ارفع إلى 45 °C: تنطلق المروحة وتبرّد ثم تتوقّف وتنطلق من جديد.'], ['Change LIMITE à 25.', 'غيّر LIMITE إلى 25.']],
  q: [['Le TMP36 donne 0,75 V. Il fait…', 'يعطي TMP36 ‏0,75 V. الحرارة…', ['7,5 °C', '25 °C', '75 °C'], 1], ['Le ventilateur démarre quand…', 'تنطلق المروحة عندما…', [['la température dépasse LIMITE', 'تتجاوز الحرارة LIMITE'], ['on appuie sur un bouton', 'نضغط زراً']], 0]]
});
L('M2-A12', {
  p: { uno: UNO, s: ['servo', [1, -6.2], {}] }, w: 'uno.GND2 s.gnd n | uno.5V s.vcc r | uno.D9 s.sig o', cd: { uno: 0 },
  a: { t: 'المسح بمحرّك سيرفو', i: 'توجيه سيرفو إلى زاوية محدّدة.', l: ['السيرفو يعرف موضعه: نعطيه زاوية من 0 إلى 180° فيذهب إليها ويبقى فيها.', 'المكتبة <code dir="ltr">Servo</code> تولّد الإشارة: نبضة من 0,5 إلى 2,4 ms كل 20 ms.', 'حلقتا <code dir="ltr">for</code> للذهاب والعودة، و<code dir="ltr">delay</code> تضبط سرعة المسح.'] },
  y: [['Mets ATTENTE à 5 : le balayage accélère.', 'اجعل ATTENTE ‏5: يتسارع المسح.'], ['Limite le bras entre 45 et 135°.', 'احصر الذراع بين 45 و135°.']],
  q: [['bras.write(90) place le bras…', 'bras.write(90) تضع الذراع…', [['au milieu', 'في الوسط'], ['à fond à droite', 'في أقصى اليمين'], ['hors tension', 'دون تغذية']], 0], ['Le fil orange du servo transporte…', 'السلك البرتقالي للسيرفو ينقل…', [['le 5 V', '5 V'], ['la masse', 'الأرضي'], ['le signal', 'الإشارة']], 2]]
});
L('M2-A13', {
  p: { uno: UNO, d: ['uln', [0, -7.6], {}], s: ['button', [6.6, -2.2, 90], {}], rd: ['res', [6.6, 1.8, 90], { r: 10000 }] }, w: 'uno.D8 d.in1 b | uno.D9 d.in2 p | uno.D10 d.in3 y | uno.D11 d.in4 o | uno.5V d.+ r | uno.GND2 d.- k | uno.5V s.a r | s.b uno.D2 g | rd.a uno.D2 g | rd.b uno.GND k', cd: { uno: 0 },
  c: [{ k: 'btn', id: 's', l: ['Tourner la roue', 'أدر العجلة'] }],
  a: { t: 'إدارة العجلة (محرّك خطوي)', i: 'عجلة حظّ تتوقّف بالضبط على قطاع.', l: ['يتقدّم المحرّك الخطوي بخطوات دقيقة: 2048 خطوة للدورة مع 28BYJ-48.', '‏2048 ÷ 8 قطاعات = 256 خطوة لكل قطاع: تتوقّف العجلة دائماً في وسط قطاع.', 'المكتبة AccelStepper تتحكّم في الملفّات الأربعة. ترتيب المنافذ: IN1 وIN3 وIN2 وIN4.', '<code dir="ltr">setAcceleration()</code> تعطي انطلاقاً تدريجياً فلا تضيع الخطوات.', '<code dir="ltr">random()</code> تختار الجائزة، ونضيف دورات كاملة للتشويق.'] },
  y: [['Appuie sur le bouton et attends le résultat dans le moniteur série.', 'اضغط الزر وانتظر النتيجة في الشاشة التسلسلية.'], ['Remplace 3L par 1L : la roue fait moins de tours.', 'عوّض 3L بـ 1L: تدور العجلة أقلّ.']],
  q: [['2048 pas pour un tour : un quart de tour fait…', '2048 خطوة للدورة: ربع دورة يساوي…', [['256 pas', '256 خطوة'], ['512 pas', '512 خطوة'], ['1024 pas', '1024 خطوة']], 1], ['random(8) donne un nombre entre…', 'random(8) تعطي عدداً بين…', [['0 et 7', '0 و7'], ['1 et 8', '1 و8'], ['0 et 8', '0 و8']], 0]]
});
L('M2-A14', {
  p: { uno: UNO, h: ['soil', [4.4, 6.4], { back: 1 }], o: ['oled', [-2, 6.2], { back: 1 }] }, w: 'uno.5V h.vcc r | uno.GND h.gnd k | h.out uno.A0 y | uno.3V3 o.vcc r | uno.GND o.gnd k | uno.A5 o.scl b | uno.A4 o.sda g', cd: { uno: 0 }, c: [env('water', 0, 100, '%', ['Eau dans la terre', 'الماء في التربة'])], r: ['V uno.A0 uno.GND'],
  a: { t: 'نبتة متّصلة', i: 'عرض رطوبة التربة و«مزاج» النبتة على شاشة OLED.', l: ['الحسّاس السعوي لا يحتوي على معدن مكشوف في التربة فلا يصدأ.', '<b>ينخفض</b> القياس عندما تكون التربة رطبة (حوالي 520 في الهواء و260 في الماء).', '<code dir="ltr">map()</code> تحوّل القيمتين إلى 0–100 %، و<code dir="ltr">constrain()</code> تبقي النتيجة في المجال.', 'شاشة OLED تعمل بـ I²C على العنوان 0x3C: نرسم في الذاكرة ثم ترسل <code dir="ltr">display()</code> الصورة.', '<code dir="ltr">if / else if / else</code> تختار إحدى الرسائل الثلاث.'] },
  y: [['Assèche la terre, puis arrose : l’écran change de message.', 'جفّف التربة ثم اسقها: تتغيّر رسالة الشاشة.'], ['Écris ton propre message à la place de « Ca va :) ».', 'اكتب رسالتك مكان «Ca va :)».']],
  q: [['Quand la terre est humide, la mesure…', 'عندما تكون التربة رطبة فإن القياس…', [['monte', 'يرتفع'], ['baisse', 'ينخفض']], 1], ['L’image apparaît à l’écran après…', 'تظهر الصورة على الشاشة بعد…', ['display()', 'clearDisplay()', 'setCursor()'], 0]]
});
L('M2-A15', {
  p: { uno: UNO, f: ['fsr', [0.2, 5.8], {}], rd: ['res', [4.4, 5.8], { r: 10000 }], s: ['servo', [2.6, -6.6], { k: 'dial' }], z: ['buzzer', [-2.4, -5.6], {}] }, w: 'uno.5V f.a r | f.b uno.A0 y | rd.a uno.A0 y | rd.b uno.GND k | uno.5V s.vcc r | uno.GND2 s.gnd n | uno.D9 s.sig o | uno.D8 z.+ y | z.- uno.GND2 k', cd: { uno: 0 }, snd: 1,
  c: [env('force', 0, 500, 'g', ['Force du doigt', 'قوّة الإصبع'], 5)], r: ['V uno.A0 uno.GND', 'R f'],
  a: { t: 'قياس القوّة', i: '«مقياس قوّة» كما في مدينة الألعاب: مؤشّر على سيرفو وجرس.', l: ['تنتقل مقاومة حسّاس القوّة (FSR) من أكثر من 1 MΩ إلى بضع مئات من الأوم عند الضغط القوي.', 'مع مقاومة 10 kΩ نحو الأرضي تكوّن مقسّماً: كلّما ضغطنا ارتفع A0.', 'الاستجابة غير خطّية: ‏50 g ≈ 460، ‏100 g ≈ 640، ‏500 g ≈ 870. هو مؤشّر قوّة وليس ميزاناً.', 'نحتفظ بالرقم القياسي لحظة ثم ينزل المؤشّر. يرنّ الجرس مرّة واحدة فوق علامة محدّدة.'] },
  y: [['Appuie de plus en plus fort jusqu’à faire sonner la cloche.', 'اضغط أقوى فأقوى حتى يرنّ الجرس.'], ['Baisse REPERE à 600 pour une cloche plus facile.', 'أنقص REPERE إلى 600 ليصبح الجرس أسهل.']],
  q: [['Quand on appuie, la résistance du capteur…', 'عندما نضغط فإن مقاومة الحسّاس…', [['monte', 'ترتفع'], ['baisse', 'تنخفض']], 1], ['Pourquoi ce n’est pas une balance ?', 'لماذا هو ليس ميزاناً؟', [['La réponse n’est pas proportionnelle', 'الاستجابة غير متناسبة'], ['Il est trop petit', 'هو صغير جداً']], 0]]
});
/* ordre des activités : quatre parties, chacune finit par quelque chose qui marche.
   Le code M2-Axx reste celui de la fiche ; le numéro affiché est la place dans le module. */
HUB.parts = HUB.parts || {};
HUB.parts.M2 = [
  { t: ['Premiers programmes', 'البرامج الأولى'], d: ['Allumer une LED, lire un bouton, jouer une note. À la fin, un piano.', 'تشغيل LED وقراءة زر وعزف نغمة. وفي النهاية بيانو.'], a: ['M2-A01', 'M2-A02', 'M2-A03', 'M2-A08', 'M2-A09'] },
  { t: ['Doser la lumière et la vitesse', 'ضبط الضوء والسرعة'], d: ['Une même idée, le PWM, pour une lampe, une couleur et un moteur.', 'فكرة واحدة، PWM، لمصباح ولون ومحرّك.'], a: ['M2-A04', 'M2-A05', 'M2-A10'] },
  { t: ['Mesurer et bouger', 'القياس والحركة'], d: ['Deux capteurs, puis deux moteurs qui s’arrêtent où on veut.', 'حسّاسان، ثم محرّكان يتوقّفان حيث نريد.'], a: ['M2-A06', 'M2-A07', 'M2-A12', 'M2-A13'] },
  { t: ['Projets', 'مشاريع'], d: ['Un capteur et une réaction : un écran, un ventilateur, une cloche.', 'حسّاس وردّة فعل: شاشة ومروحة وجرس.'], a: ['M2-A14', 'M2-A11', 'M2-A15'] }
];
{ const o = HUB.parts.M2.flatMap(p => p.a); HUB.order = HUB.order.filter(i => !o.includes(i)).concat(o); }
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

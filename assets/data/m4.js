/* Hub STEM4ALL · module 4 · Laboratoire robotique · contenus du projet (format : voir m1.js) */
(function (root) {
const HUB = root.HUB, L = HUB.lesson, { env, DIST, LIGHT } = HUB;
const UNO = ['uno', [0, 0], {}], POT = { k: 'rng', id: 'p1', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Potentiomètre', 'المقاومة المتغيّرة'] };
const PRESS = { k: 'btn', id: 's', l: ['Appuyer sur le bouton', 'اضغط الزر'] };

L('M4-A01', {
  p: { uno: UNO, l: ['ledmod', [-0.6, -5.4], { c: 'red' }] }, w: 'uno.D13 l.sig o | uno.GND2 l.gnd k', cd: { uno: 0 }, r: ['I l'], s: [['uno.D13', 'D13']], sv: 5.5, ss: 4,
  a: { t: 'مرحباً LED', i: 'وميض LED بـ Arduino Uno.', l: ['ينتقل المنفذ الرقمي بين 0 V و5 V.', 'لا يوجد تيار إلا في حلقة مغلقة.', 'يحتاج LED دائماً إلى مقاومة. هنا توجد على الوحدة.', '<code dir="ltr">delay(500)</code> = نصف ثانية.'] },
  y: [['Lis les messages du moniteur série pendant que la LED clignote.', 'اقرأ رسائل الشاشة التسلسلية أثناء وميض LED.'], ['Débranche GND : plus de boucle, plus de lumière.', 'انزع GND: لا حلقة ولا ضوء.']],
  q: [['La LED « L » de la carte clignote aussi, car elle est sur…', 'المصباح «L» على البطاقة يومض أيضاً لأنه على…', ['D13', 'A0', '5V'], 0], ['Sans le fil GND, la LED…', 'دون سلك GND، المصباح…', [['s’éteint', 'ينطفئ'], ['brille plus', 'يضيء أكثر']], 0]]
});
L('M4-A02', {
  p: { n: ['nano', [0, 0], {}], s: ['btnmod', [3.6, -4.6], {}], l: ['ledmod', [-1, -4.6], { c: 'green' }] }, w: 'n.5V s.vcc r | n.GND s.gnd k | s.out n.D2 b | n.D9 l.sig o | n.GND2 l.gnd k', cd: { n: 0 }, c: [PRESS], r: ['V n.D2 n.GND'], s: [['n.D2', 'D2'], ['n.D9', 'D9']], sv: 5.5, ss: 6,
  a: { t: 'اضغط ليشتعل', i: 'زر على Arduino Nano يشعل LED.', l: ['<code dir="ltr">digitalRead()</code> تقرأ حالة الزر.', 'لوحدة الزر 3 أسلاك: تغذية وأرضي وإشارة.', 'مقاومة السحب على الوحدة تمنع دخلاً طافياً.', 'تتكرّر <code dir="ltr">loop()</code> آلاف المرّات في الثانية.'] },
  y: [['Appuie : la LED suit le bouton.', 'اضغط: يتبع LED الزر.'], ['Inverse la logique : écris digitalWrite(LED, !etat).', 'اعكس المنطق: اكتب digitalWrite(LED, !etat).']],
  q: [['Le Nano et l’Uno ont…', 'Nano وUno لهما…', [['le même microcontrôleur', 'المتحكّم نفسه'], ['un écran', 'شاشة']], 0], ['Bouton appuyé, OUT vaut…', 'الزر مضغوط، OUT يساوي…', ['0 V', '5 V'], 1]]
});
L('M4-A03', {
  p: { uno: UNO, p1: ['potmod', [3, 5.4], { x: 0.4, back: 1 }], l: ['ledmod', [0.6, -5.4], { c: 'blue' }] }, w: 'uno.5V p1.vcc r | uno.GND p1.gnd k | p1.out uno.A0 y | uno.D9 l.sig o | uno.GND2 l.gnd k', cd: { uno: 0 }, c: [POT], r: ['V uno.A0 uno.GND', 'I l'], s: [['uno.A0', 'A0'], ['uno.D9', 'D9']], sv: 5.5, ss: 8,
  a: { t: 'ضابط السطوع', i: 'ضبط سطوع LED بمقاومة متغيّرة.', l: ['<code dir="ltr">analogRead()</code> من 0 إلى 1023.', '<code dir="ltr">analogWrite()</code> تعطي PWM بحوالي 490 Hz.', '<code dir="ltr">map()</code> تحوّل مجالاً إلى آخر.', 'المنافذ ~ وحدها (3 و5 و6 و9 و10 و11) تعطي PWM.'] },
  y: [['Tourne le bouton et compare « pot » et « PWM ».', 'أدر الزر وقارن «pot» و«PWM».'], ['Divise la luminosité par deux : écris analogWrite(LED, pwm / 2).', 'اقسم السطوع على اثنين: اكتب analogWrite(LED, pwm / 2).']],
  q: [['map(512, 0, 1023, 0, 255) donne environ…', 'map(512, 0, 1023, 0, 255) تعطي حوالي…', ['127', '255', '512'], 0], ['Quelle broche fait du PWM sur l’Uno ?', 'أي منفذ يعطي PWM على Uno؟', ['8', '9', '12'], 1]]
});
L('M4-A04', {
  p: { uno: UNO, p1: ['potmod', [3, 5.4], { x: 0.5, back: 1 }], s: ['servo', [1, -6.2], {}] }, w: 'uno.5V s.vcc r | uno.GND2 s.gnd n | uno.D9 s.sig o | uno.5V p1.vcc r | uno.GND p1.gnd k | p1.out uno.A0 y', cd: { uno: 0 }, c: [POT], r: ['V uno.A0 uno.GND'],
  a: { t: 'السيرفو يتبع الزر', i: 'توجيه ذراع سيرفو بمقاومة متغيّرة (مثل عصا التحكّم).', l: ['أسلاك السيرفو: أحمر للتغذية، بنّي للأرضي، برتقالي للإشارة.', 'نبضة من 0,5 إلى 2,4 ms، ‏50 مرّة في الثانية.', 'المكتبة Servo تولّد الإشارة.', 'السيرفو الصغير يعمل بـ USB، والكبير يحتاج إلى تغذيته الخاصة.'] },
  y: [['Tourne : le bras suit.', 'أدر: تتبع الذراع.'], ['Inverse le sens avec map(analogRead(A0), 0, 1023, 180, 0).', 'اعكس الاتجاه بـ map(analogRead(A0), 0, 1023, 180, 0).']],
  q: [['Le potentiomètre au milieu place le bras à…', 'المقاومة في الوسط تضع الذراع عند…', ['0°', '90°', '180°'], 1], ['Le fil marron du servo va à…', 'السلك البنّي للسيرفو يذهب إلى…', ['GND', '5V', 'D9'], 0]]
});
L('M4-A05', {
  p: { uno: UNO, u: ['sonar', [2.6, -6], {}], z: ['buzzer', [-2.4, -5.4], {}] }, w: 'uno.5V u.vcc r | uno.GND2 u.gnd k | uno.D9 u.trig y | u.echo uno.D10 g | uno.D8 z.+ o | uno.GND2 z.- k', cd: { uno: 0 }, c: [DIST], snd: 1,
  a: { t: 'رادار الرجوع', i: 'صفير يتسارع عندما يقترب جسم.', l: ['نبضة بتردّد 40 kHz، ويبقى Echo على HIGH خلال المسار.', 'المسافة = الزمن × سرعة الصوت ÷ 2 (حوالي 58 µs لكل cm).', '<code dir="ltr">pulseIn()</code> تقيس الزمن، و<code dir="ltr">tone()</code> تصدر الصفير.', 'كلّما اقترب الجسم قصرت الوقفة بين الصفيرين.'] },
  y: [['Active le son et rapproche l’obstacle jusqu’à 4 cm.', 'شغّل الصوت وقرّب العائق حتى 4 cm.'], ['Remplace 2000 par 800 pour un bip plus grave.', 'عوّض 2000 بـ 800 لصفير أغلظ.']],
  q: [['Objet à 3 cm : le son est…', 'جسم على بعد 3 cm: الصوت…', [['continu', 'متواصل'], ['absent', 'غائب'], ['très lent', 'بطيء جداً']], 0], ['Pourquoi diviser le trajet par 2 ?', 'لماذا نقسم المسار على 2؟', [['Le son fait l’aller-retour', 'الصوت يذهب ويعود'], ['Il y a deux capteurs', 'يوجد حسّاسان']], 0]]
});
L('M4-A06', {
  p: { b: ['bluepill', [0, 0], {}], c: ['ldrmod', [2.6, -4.6], { inv: 1 }], l: ['ledmod', [2.8, 4.6], { c: 'yellow', back: 1 }] }, w: 'b.3V3 c.vcc r | b.GND c.gnd k | c.out b.PA0 y | b.PB9 l.sig o | b.GND2 l.gnd k', cd: { b: 0 }, c: [LIGHT], r: ['V b.PA0 b.GND'], s: [['b.PA0', 'PA0']], sv: 3.6, ss: 10,
  a: { t: 'مصباح ليليّ بـ 3,3 V ‏(STM32 Blue Pill)', i: 'قياس الضوء ببطاقة Blue Pill وإشعال مصباح في الظلام.', l: ['بطاقة 3,3 V: يجب ألا تتجاوز المداخل التماثلية 3,3 V أبداً.', 'محوّل 12 بت (0–4095): أدقّ أربع مرّات من Uno.', 'في هذه الوحدة <b>يرتفع</b> جهد AO عندما يظلم المكان.', 'عتبتان (تخلّف) تمنعان الوميض عند الغروب.'] },
  y: [['Baisse la lumière jusqu’à ON, puis remonte doucement : OFF arrive plus tard.', 'أنقص الضوء حتى ON ثم ارفعه ببطء: يأتي OFF لاحقاً.'], ['Écarte les seuils : SOMBRE à 3200 et CLAIR à 1200.', 'باعد بين العتبتين: SOMBRE ‏3200 وCLAIR ‏1200.']],
  q: [['Deux seuils différents évitent…', 'عتبتان مختلفتان تمنعان…', [['le scintillement', 'الوميض'], ['la poussière', 'الغبار']], 0], ['Que peut recevoir au maximum une entrée analogique de la Blue Pill ?', 'ما أقصى جهد لدخل تماثلي في Blue Pill؟', ['3,3 V', '5 V', '12 V'], 0]]
});
L('M4-A07', {
  p: { uno: ['uno', [-5, 0], {}], s: ['btnmod', [-3.2, -5.6], {}], n: ['nano', [5.4, 0], {}], l: ['ledmod', [5.4, -4.6], { c: 'green' }] }, w: 'uno.5V s.vcc r | uno.GND s.gnd k | s.out uno.D2 b | n.D9 l.sig o | n.GND2 l.gnd k | uno.GND2 n.GND k | uno.D1 n.D0 y | n.D1 uno.D0 g', cd: { uno: 0, n: 1 }, c: [PRESS],
  a: { t: 'بطاقتان تتحدّثان (UART)', i: 'زر على Uno يشعل LED على Nano عبر وصلة تسلسلية.', l: ['TX يتكلّم وRX يستمع: أسلاك البيانات <b>تتقاطع</b>.', 'البطاقتان تتقاسمان الأرضي.', 'لا سلك ساعة: يتّفق الطرفان على السرعة (9600 بود).', 'على البطاقات الحقيقية انزع D0 وD1 أثناء إرسال البرنامج.'] },
  y: [['Appuie sur le bouton de l’Uno et regarde le Nano.', 'اضغط زر Uno وانظر إلى Nano.'], ['Débranche la masse commune : les cartes ne se comprennent plus.', 'انزع الأرضي المشترك: لم تعد البطاقتان تتفاهمان.']],
  q: [['TX de l’Uno va sur…', 'TX في Uno يوصل بـ…', [['RX du Nano', 'RX في Nano'], ['TX du Nano', 'TX في Nano'], ['5V', '5V']], 0], ['Le fil le plus souvent oublié est…', 'السلك الذي يُنسى غالباً هو…', [['la masse commune', 'الأرضي المشترك'], ['le 5 V', '5 V']], 0]]
});
L('M4-A08', {
  p: { uno: ['uno', [-5.6, 1], {}], c: ['shifter', [0.6, -4.6], {}], e: ['esp32', [6, 1], {}], l: ['ledmod', [7.6, -3.8], { c: 'red' }] }, w: 'uno.5V c.hv r | e.3V3 c.lv o | uno.GND2 c.gnd k | e.GND2 c.gnd k | uno.D1 c.hv1 y | c.lv1 e.D16 y | e.D17 c.lv2 g | c.hv2 uno.D0 g | e.D4 l.sig o | e.GND2 l.gnd k', cd: { uno: 0, e: 1 },
  a: { t: 'حين يلتقي 5 V بـ 3,3 V', i: 'بطاقة Uno ‏(5 V) تتحكّم في ESP32 ‏(3,3 V) دون إتلافها، بفضل محوّل مستوى.', l: ['يجب ألا يتجاوز منفذ ESP32 ‏3,3 V أبداً (3,6 V كحدّ مطلق).', 'يترجم المحوّل في الاتجاهين.', 'يحتاج إلى المرجعين (HV = 5 V وLV = 3,3 V) وإلى أرضي مشترك.'] },
  y: [['Suis l’ordre ON / OFF d’une carte à l’autre dans le moniteur série.', 'تابع أمر ON / OFF من بطاقة إلى أخرى في الشاشة التسلسلية.'], ['Débranche LV : le convertisseur ne traduit plus.', 'انزع LV: لم يعد المحوّل يترجم.']],
  q: [['Brancher du 5 V sur une broche d’ESP32…', 'وصل 5 V بمنفذ ESP32…', [['peut l’abîmer', 'قد يتلفه'], ['l’accélère', 'يسرّعه']], 0], ['LV se branche sur…', 'LV يوصل بـ…', ['3,3 V', '5 V', 'GND'], 0]]
});
L('M4-A09', {
  p: { b: ['pico', [0, 0], {}], o: ['oled', [-2, 5.2], { back: 1 }], d: ['dht', [3.4, 4.8], { back: 1 }] }, w: 'b.3V3 o.vcc r | b.3V3 d.vcc r | b.GND o.gnd k | b.GND d.gnd k | b.GP4 o.sda g | b.GP5 o.scl b | d.data b.GP15 y', cd: { b: 0 }, c: [env('temp', 0, 45, '°C', ['Température', 'الحرارة']), env('hum', 10, 95, '%', ['Humidité', 'الرطوبة'])],
  a: { t: 'شاشة طقس على Pico ‏(I²C)', i: 'عرض الحرارة والرطوبة على OLED ببطاقة Raspberry Pi Pico وبلغة MicroPython.', l: ['I²C سلكان: SDA للبيانات وSCL للساعة، ولكل جهاز عنوان.', 'شاشة OLED تجيب على 0x3C (60)، و<code dir="ltr">i2c.scan()</code> تعرض الأجهزة.', 'غذِّ الوحدات بـ 3,3 V.', 'DHT11 بطيء وتقريبي: قياس واحد في الثانية، ±2 °C.'] },
  y: [['Change la température et l’humidité.', 'غيّر الحرارة والرطوبة.'], ['Débranche SDA : l’écran s’éteint.', 'انزع SDA: تنطفئ الشاشة.']],
  q: [['L’I²C utilise…', 'I²C يستعمل…', [['2 fils : SDA et SCL', 'سلكين: SDA وSCL'], ['8 fils', '8 أسلاك']], 0], ['Ce programme est écrit en…', 'هذا البرنامج مكتوب بلغة…', ['MicroPython', 'C++', 'HTML'], 0]]
});
L('M4-A10', {
  p: { n: ['nodemcu', [0, 0], {}], d: ['dht', [-2.6, -4.6], {}], l: ['rgbmod', [2.4, -4.6], {}] }, w: 'n.3V3 d.vcc r | n.GND d.gnd k | d.data n.D2 y | n.D5 l.r r | n.D6 l.g g | n.D7 l.b b | n.GND2 l.gnd k', cd: { n: 0 }, ph: 'post', c: [env('temp', 0, 45, '°C', ['Température', 'الحرارة']), env('hum', 10, 95, '%', ['Humidité', 'الرطوبة'])],
  a: { t: 'عقدة طقس Wi-Fi ‏(NodeMCU)', i: 'شيء متّصل يقيس ويعرض لوناً ويرسل بياناته عبر Wi-Fi.', l: ['في ESP8266 ‏Wi-Fi مدمج.', 'الحسّاسات على 3V3، لا على Vin ‏(5 V) أبداً.', 'تُستعمل D3 وD4 وD8 عند الإقلاع، لذلك نختار D2 وD5 وD6 وD7.', 'الحلقة: نقيس ثم نعرض ثم نرسل.', 'أزرق تحت 18 °C، أخضر حتى 26 °C، أحمر فوقها.'] },
  y: [['Passe de 15 à 22 puis 30 °C et regarde la couleur.', 'انتقل من 15 إلى 22 ثم 30 °C وانظر إلى اللون.'], ['Repère l’envoi JSON, une mesure sur trois.', 'لاحظ إرسال JSON، قياس من كل ثلاثة.']],
  q: [['À 30 °C, la LED est…', 'عند 30 °C، المصباح…', [['bleue', 'أزرق'], ['verte', 'أخضر'], ['rouge', 'أحمر']], 2], ['Les données partent au format…', 'ترسل البيانات بصيغة…', ['JSON', 'MP3', 'PDF'], 0]]
});
L('M4-A11', {
  p: { pi: ['rpi', [-9, -0.4], {}], m: ['mega', [3, 2.4], {}], bt: ['battery', [-6.8, -7.4], { v: 6, n: 4 }], d: ['l298', [1.6, -5.4], {}], g: ['motor', [-1.6, -10.6], { wheel: 1, tag: ['Gauche', 'يسار'] }], h: ['motor', [5, -10.6], { wheel: 1, tag: ['Droit', 'يمين'] }] }, w: 'bt.+ d.12v r | bt.- d.gnd k | m.GND2 d.gnd k | m.5V d.5v r | m.D10 d.ena o | m.D9 d.in1 y | m.D8 d.in2 y | m.D7 d.in3 b | m.D6 d.in4 b | m.D5 d.enb o | d.out1 g.+ r | d.out2 g.- k | d.out3 h.+ r | d.out4 h.- k | pi.GND m.GND k | pi.GPIO14 m.D19 g', cd: { pi: 0, m: 1 }, rob: ['g', 'h'], r: ['V g.+ g.-', 'V h.+ h.-'],
  a: { t: 'روبوت بدماغ وعضلات (Raspberry Pi 4 + Arduino Mega)', i: 'يرسل Raspberry Pi أوامر القيادة، ويتحكّم Arduino Mega في محرّكين عبر L298N.', l: ['الروبوت الحقيقي يوزّع العمل: الحاسوب يخطّط والمتحكّم ينفّذ في الوقت الحقيقي.', 'جسر H يقطع ويعكس تيارات كبيرة.', 'بطارية منفصلة للمحرّكات، لكن <b>كل الأراضي موصولة</b>.', 'TX الخاص بـ Pi ‏(3,3 V) نحو RX الخاص بـ Arduino ‏(5 V) آمن، والعكس يتلف Pi.'] },
  y: [['Observe : avant, pivot gauche, avant, pivot droit, recul, arrêt.', 'لاحظ: أمام، دوران يسار، أمام، دوران يمين، رجوع، توقّف.'], ['Débranche un fil du moteur gauche : le robot tourne en rond.', 'انزع سلكاً من المحرّك الأيسر: يدور الروبوت في حلقة.']],
  q: [['Les deux roues dans des sens opposés : le robot…', 'العجلتان في اتجاهين متعاكسين: الروبوت…', [['pivote sur place', 'يدور في مكانه'], ['va tout droit', 'يسير مستقيماً']], 0], ['Qui pilote les moteurs en temps réel ?', 'من يتحكّم في المحرّكات في الوقت الحقيقي؟', [['L’Arduino Mega', 'Arduino Mega'], ['Le Raspberry Pi', 'Raspberry Pi']], 0]]
});
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

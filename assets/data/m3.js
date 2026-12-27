/* Hub STEM4ALL · module 3 · Objets connectés avec ESP32 · contenus du projet (format : voir m1.js) */
(function (root) {
const HUB = root.HUB, L = HUB.lesson, { LIGHT, env, DIST } = HUB;
const ESP = ['esp32', [0, 0], {}], LED1 = { r: ['res', [1.4, -4.6, 180], { r: 220 }], l: ['led', [-2.6, -4.6, 180], { c: 'red' }] }, W1 = 'e.D2 r.a o | r.b l.a y | l.k e.GND2 k';
const NOTES = [['Do', 'دو'], ['Ré', 'ري'], ['Mi', 'مي'], ['Fa', 'فا'], ['Sol', 'صول'], ['La', 'لا'], ['Si', 'سي'], ['Do', 'دو']];
const POT = { k: 'rng', id: 'p1', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Potentiomètre', 'المقاومة المتغيّرة'] };

L('M3-A01', {
  p: { e: ESP }, w: '', cd: { e: 0 }, pins: 'e', z: 0.8,
  a: { t: 'اكتشف ESP32', i: 'التعرّف على البطاقة وإرسال أول برنامج.', l: ['لـ ESP32 نواتان بسرعة تصل إلى 240 MHz، وWi-Fi وBluetooth على الشريحة نفسها.', 'كل شيء يعمل بـ 3,3 V.', '<code dir="ltr">Serial.begin(115200)</code> تفتح الشاشة التسلسلية بالسرعة المعتادة لـ ESP32.', 'المصباح الأزرق على البطاقة موصول بـ GPIO 2.'] },
  y: [['Change le texte du message, puis exécute.', 'غيّر نصّ الرسالة ثم نفّذ.'], ['Remplace HIGH par LOW : la LED bleue s’éteint.', 'عوّض HIGH بـ LOW: ينطفئ المصباح الأزرق.']],
  q: [['Les broches de l’ESP32 fonctionnent en…', 'منافذ ESP32 تعمل بـ…', ['3,3 V', '5 V', '12 V'], 0], ['Qu’a l’ESP32 de plus que l’Arduino Uno ?', 'ماذا يملك ESP32 أكثر من Arduino Uno؟', [['Le Wi-Fi et le Bluetooth', 'Wi-Fi وBluetooth'], ['Un écran', 'شاشة'], ['Une pile', 'بطارية']], 0]]
});
L('M3-A02', {
  p: { e: ESP, r1: ['res', [-4, -4.4, 90], { r: 220 }], l1: ['led', [-4.6, -7.6], { c: 'red' }], r2: ['res', [1.4, -4.4, 90], { r: 220 }], l2: ['led', [1, -7.6], { c: 'red' }] },
  w: 'e.D2 r1.b o | r1.a l1.a o | l1.k e.GND2 k | e.D4 r2.b y | r2.a l2.a y | l2.k e.GND2 k', cd: { e: 0 }, r: ['I l1', 'I l2'], s: [['e.D2', 'GPIO 2'], ['e.D4', 'GPIO 4']], sv: 3.6, ss: 4,
  a: { t: 'تقاطع السكة (مصباحان بالتناوب)', i: 'مصباحا LED يشتعلان بالتناوب.', l: ['لكل LED منفذه ومقاومته.', 'يشعل البرنامج واحداً ويطفئ الآخر وينتظر ثم يعكس.', 'المصباح الأزرق على البطاقة (GPIO 2) يومض مع LED الأيسر.', 'بـ 3,3 V يسحب كل LED حوالي 6 mA.'] },
  y: [['Mets RYTHME à 150.', 'اجعل RYTHME ‏150.'], ['Fais s’allumer les deux LED en même temps.', 'اجعل المصباحين يشتعلان معاً.']],
  q: [['Quand GPIO 2 est à HIGH, GPIO 4 est à…', 'عندما يكون GPIO 2 على HIGH يكون GPIO 4 على…', ['HIGH', 'LOW'], 1], ['Pourquoi une résistance par LED ?', 'لماذا مقاومة لكل LED؟', [['Chaque LED a son propre courant à limiter', 'لكل LED تياره الذي يجب حدّه'], ['Pour la couleur', 'من أجل اللون']], 0]]
});
L('M3-A03', {
  p: { e: ESP, f: ['reed', [4.8, -5.6], {}], r: ['res', [-1, -4.6, 180], { r: 220 }], l: ['led', [-5, -4.6, 180], { c: 'red' }] }, w: 'e.D4 f.a y | f.b e.GND2 k | ' + W1, cd: { e: 0 },
  c: [env('door', 0, 90, '°', ['Ouverture de la porte', 'فتح الباب'])], r: ['V e.D4 e.GND'], s: [['e.D4', 'GPIO 4'], ['e.D2', 'GPIO 2']], sv: 3.6, ss: 16,
  a: { t: 'إنذار الثلاجة (قاطع مغناطيسي)', i: 'إشعال إنذار إذا بقي الباب مفتوحاً مدّة طويلة.', l: ['يحتوي القاطع المغناطيسي (reed) على شفرتين تتلامسان عندما يقترب مغناطيس (حوالي 15 mm).', '<code dir="ltr">INPUT_PULLUP</code> تغني عن مقاومة خارجية: الباب مغلق = LOW، مفتوح = HIGH.', '<code dir="ltr">millis()</code> تعمل كمؤقّت: نحفظ آخر لحظة كان فيها الباب مغلقاً.', 'يتوقّف الإنذار بمجرّد إغلاق الباب.'] },
  y: [['Ouvre la porte et attends 10 s. Accélère le temps si tu veux.', 'افتح الباب وانتظر 10 s. يمكنك تسريع الوقت.'], ['Change DELAI à 3000.', 'غيّر DELAI إلى 3000.']],
  q: [['Porte fermée, la broche lit…', 'الباب مغلق، المنفذ يقرأ…', ['HIGH', 'LOW'], 1], ['millis() renvoie…', 'millis() تعطي…', [['le temps depuis le démarrage', 'الوقت منذ التشغيل'], ['l’heure de la journée', 'ساعة اليوم']], 0]]
});
L('M3-A04', {
  p: { e: ESP, ...LED1, ph: ['phone', [6.4, -1.2], { k: 'web' }] }, w: W1, cd: { e: 0 }, ph: 'web',
  a: { t: 'استعمال Wi-Fi', i: 'التحكّم في LED من متصفّح الهاتف.', l: ['<code dir="ltr">WiFi.begin()</code> تتّصل بالشبكة، وننتظر الاتصال في حلقة.', '<code dir="ltr">WiFi.localIP()</code> تعطي العنوان الذي نكتبه في المتصفّح.', '<code dir="ltr">server.on("/toggle", …)</code> تربط عنواناً بفعل.', '<code dir="ltr">server.handleClient()</code> في <code dir="ltr">loop()</code> تعالج الطلبات.'] },
  y: [['Ouvre la page sur le téléphone, puis touche le bouton LED.', 'افتح الصفحة على الهاتف ثم المس زر LED.'], ['Change le texte « ALLUMEE » dans le programme.', 'غيّر النصّ «ALLUMEE» في البرنامج.']],
  q: [['Que demande le téléphone quand on touche le bouton ?', 'ماذا يطلب الهاتف عند لمس الزر؟', [['L’adresse /toggle', 'العنوان /toggle'], ['Le mot de passe', 'كلمة السرّ'], ['La date', 'التاريخ']], 0], ['Sans serveur.handleClient() dans loop()…', 'دون serveur.handleClient() في loop()…', [['la page ne répond plus', 'الصفحة لا تستجيب'], ['la LED clignote', 'يومض LED']], 0]]
});
L('M3-A05', {
  p: { e: ESP, z: ['buzzer', [5.6, -4.2], {}], r1: ['res', [-0.4, -4.4, 90], { r: 220 }], l1: ['led', [0, -7.6], { c: 'red' }], r2: ['res', [-3.6, -4.4, 90], { r: 220 }], l2: ['led', [-4.6, -7.6], { c: 'blue' }] },
  w: 'e.D18 z.+ y | z.- e.GND2 k | e.D17 r1.b r | r1.a l1.a r | l1.k e.GND2 k | e.D16 r2.b b | r2.a l2.a b | l2.k e.GND2 k', cd: { e: 0 }, snd: 1,
  a: { t: 'صفّارة إنذار', i: 'صفّارة تصعد وتنزل مع ضوءين دوّارين.', l: ['ينتج الطنّان السلبي نغمة عندما ينقلب منفذه مئات المرّات في الثانية.', 'حلقة <code dir="ltr">for</code> تغيّر التردّد، و<code dir="ltr">delay</code> تحدّد السرعة.', 'ثلاث صفّارات: بطيئة (تصعد وتنزل)، سريعة (تصعد ثم تعيد)، ثنائية النغمة.', 'على ESP32 تستعمل <code dir="ltr">tone()</code> ‏PWM العتادي.'] },
  y: [['Active le son et écoute la sirène lente.', 'شغّل الصوت واستمع إلى الصفّارة البطيئة.'], ['Utilise les lignes en commentaire pour la sirène à deux tons.', 'استعمل الأسطر الموجودة في التعليق للصفّارة ثنائية النغمة.']],
  q: [['Que fait la boucle for ?', 'ماذا تفعل حلقة for؟', [['Elle fait varier la fréquence', 'تغيّر التردّد'], ['Elle coupe le son', 'تقطع الصوت']], 0], ['Pour une sirène plus rapide, il faut…', 'لصفّارة أسرع يجب…', [['réduire le delay', 'إنقاص delay'], ['augmenter le delay', 'زيادة delay']], 0]]
});
L('M3-A06', {
  p: { e: ESP, t: ['pads', [0.4, 5.4], { back: 1 }], z: ['buzzer', [3.2, -4.2], {}] }, w: [4, 2, 15, 13, 14, 27, 33, 32].map((n, i) => `e.D${n} t.k${i} ${'roygbpnw'[i]}`).join(' | ') + ' | e.D18 z.+ y | z.- e.GND2 k', cd: { e: 0 }, snd: 1,
  c: [{ k: 'keys', id: 't', n: 8, v: NOTES, l: ['Touches', 'المفاتيح'] }],
  a: { t: 'بيانو صغير باللمس', i: 'بيانو دون أزرار، بالمنافذ اللمسية.', l: ['تقيس المنافذ اللمسية الشحنة التي تخزنها. الإصبع يضيف شحنة: تنتقل <code dir="ltr">touchRead()</code> من حوالي 60–75 إلى 10–20.', 'نقرأ المفاتيح الثمانية، والقيمة تحت العتبة تعني أن المفتاح ملموس.', 'لا نعيد النغمة إلا عند تغيّر المفتاح.', 'شريط من ورق الألمنيوم مفتاح جيّد.'] },
  y: [['Joue avec les touches 1 à 8 du clavier ou en touchant les plaques.', 'اعزف بالأرقام من 1 إلى 8 أو بلمس الصفائح.'], ['Mets SEUIL à 10 : plus rien ne réagit. Pourquoi ?', 'اجعل SEUIL ‏10: لا شيء يستجيب. لماذا؟']],
  q: [['Quand on touche la plaque, touchRead()…', 'عند لمس الصفيحة فإن touchRead()…', [['baisse', 'تنخفض'], ['monte', 'ترتفع']], 0], ['Avec quoi fabriquer une touche ?', 'بماذا نصنع مفتاحاً؟', [['Du papier aluminium', 'ورق الألمنيوم'], ['Du bois sec', 'خشب جافّ'], ['Du plastique', 'بلاستيك']], 0]]
});
L('M3-A07', {
  p: { e: ESP, p1: ['potmod', [1.8, 5], { x: 0.5, back: 1 }], n: ['ring', [0.2, -5.6], {}] }, w: 'e.3V3 p1.vcc r | e.GND p1.gnd k | p1.out e.D34 y | e.D5 n.din g | e.VIN n.5v r | e.GND2 n.gnd k', cd: { e: 0 }, c: [POT], r: ['V e.D34 e.GND'],
  a: { t: 'ملء حلقة من مصابيح LED', i: 'مقياس ضوئي تتحكّم فيه مقاومة متغيّرة.', l: ['جهد المقاومة المتغيّرة من 0 إلى 3,3 V، والمحوّل 12 بت يقرأ من 0 إلى 4095.', '<code dir="ltr">map()</code> تحوّل القياس إلى عدد المصابيح (0 إلى 12).', 'حلقة WS2812B تعمل <b>بسلك واحد</b>: كل LED يحتفظ بأول لون ويمرّر الباقي.', '<code dir="ltr">show()</code> ترسل كل الألوان دفعة واحدة.', 'بالأبيض الكامل قد تسحب الحلقة 0,7 A: أبقِ السطوع منخفضاً على USB.'] },
  y: [['Remplis l’anneau avec le potentiomètre.', 'املأ الحلقة بالمقاومة المتغيّرة.'], ['Change Color(0, 200, 150) pour une autre couleur.', 'غيّر Color(0, 200, 150) إلى لون آخر.']],
  q: [['Combien de fils de données pour 12 LED WS2812B ?', 'كم سلك بيانات لـ 12 مصباحاً WS2812B؟', ['1', '3', '12'], 0], ['L’ADC de l’ESP32 va jusqu’à…', 'محوّل ESP32 يصل إلى…', ['255', '1023', '4095'], 2]]
});
L('M3-A08', {
  p: { e: ESP, r1: ['res', [-3.4, -4.2, 90], { r: 220 }], r2: ['res', [-0.8, -4.2, 90], { r: 220 }], r3: ['res', [1.8, -4.2, 90], { r: 220 }], l: ['rgb', [-0.6, -7.8], { globe: 1, low: 1 }], k: ['keys', [0.2, 5], { n: 3, back: 1, cols: ['#F2750A', '#0FB5A0', '#8E3BEF'] }] },
  w: 'e.D17 r1.b r | r1.a l.r r | e.D16 r2.b g | r2.a l.g g | e.D4 r3.b b | r3.a l.b b | l.k e.GND2 k | e.D25 k.k0 o | e.D26 k.k1 y | e.D27 k.k2 p | k.gnd e.GND k', cd: { e: 0 },
  c: [{ k: 'keys', id: 'k', n: 3, v: [['Orange', 'برتقالي'], ['Turquoise', 'فيروزي'], ['Violet', 'بنفسجي']], l: ['Couleurs', 'الألوان'] }],
  a: { t: 'مصباح أجواء', i: 'مصباح RGB داخل كرة شبه شفّافة، وثلاثة أزرار لثلاثة ألوان.', l: ['مصباح RGB هو ثلاثة مصابيح، والكرة تمزج ضوءها.', 'الأزرار موصولة بالأرضي، و<code dir="ltr">INPUT_PULLUP</code> تغني عن المقاومات.', 'على ESP32 كل منفذ يعطي PWM: ‏<code dir="ltr">ledcAttach()</code> ثم <code dir="ltr">ledcWrite()</code> من 0 إلى 255.', 'يحتفظ المصباح بآخر لون مختار.'] },
  y: [['Choisis les trois couleurs avec les boutons.', 'اختر الألوان الثلاثة بالأزرار.'], ['Invente une couleur dans le tableau COULEURS.', 'ابتكر لوناً في الجدول COULEURS.']],
  q: [['ledcWrite(R, 255) donne…', 'ledcWrite(R, 255) تعطي…', [['le rouge au maximum', 'الأحمر إلى الأقصى'], ['le rouge éteint', 'الأحمر مطفأً']], 0], ['À quoi sert la boule dépolie ?', 'ما دور الكرة شبه الشفّافة؟', [['Mélanger les trois lumières', 'مزج الأضواء الثلاثة'], ['Refroidir la LED', 'تبريد LED']], 0]]
});
L('M3-A09', {
  p: { e: ESP, c: ['ldrmod', [1.8, 5], { back: 1 }], r: ['res', [1.4, -4.6, 180], { r: 220 }], l: ['led', [-2.6, -4.6, 180], { c: 'white' }] }, w: 'e.3V3 c.vcc r | e.GND c.gnd k | c.out e.D34 y | ' + W1, cd: { e: 0 }, c: [LIGHT], r: ['V e.D34 e.GND'], s: [['e.D34', 'GPIO 34']], sv: 3.6, ss: 10,
  a: { t: 'مصباح طاولة (حسّاس ضوء)', i: 'مصباح ليليّ يشتعل عندما تظلم الغرفة.', l: ['تجمع وحدة الحسّاس بين LDR ومقاومة 10 kΩ: يرتفع خرجها مع الضوء.', '<code dir="ltr">analogRead()</code> تعطي من 0 (ظلام) إلى 4095 (ضوء قوي).', 'نقارن بالعتبة مرّتين في الثانية.'] },
  y: [['Baisse la lumière sous le seuil.', 'أنقص الضوء تحت العتبة.'], ['Mets SEUIL à 3000 : la lampe s’allume presque toujours.', 'اجعل SEUIL ‏3000: يشتعل المصباح في أغلب الأحيان.']],
  q: [['La lampe s’allume quand la mesure est…', 'يشتعل المصباح عندما يكون القياس…', [['sous le seuil', 'تحت العتبة'], ['au-dessus du seuil', 'فوق العتبة']], 0], ['delay(500) : combien de mesures par seconde ?', 'delay(500): كم قياساً في الثانية؟', ['2', '5', '500'], 0]]
});
L('M3-A10', {
  p: { e: ESP, u: ['sonar', [4.4, -5], {}], o: ['oled', [-1.6, -5.4], {}] }, w: 'e.3V3 u.vcc r | e.3V3 o.vcc r | e.D5 u.trig y | u.echo e.D18 g | e.D21 o.sda g | e.D22 o.scl b | e.GND2 u.gnd k | e.GND2 o.gnd k', cd: { e: 0 }, c: [DIST],
  a: { t: 'مقياس مسافة بشاشة OLED', i: 'عرض المسافة بأرقام كبيرة مع شريط تقدّم.', l: ['HC-SR04<b>P</b> هي النسخة التي تعمل بـ 3,3 V.', 'نبضة من 10 µs على Trig. ‏<code dir="ltr">pulseIn()</code> تعطي 0 إذا لم يعد شيء خلال 30 ms. بالقسمة على 58 نحصل على cm.', 'شاشة OLED تعمل بـ I²C على المنفذين 21 و22 والعنوان 0x3C.', 'تُرسم الصورة في الذاكرة ثم تُرسل دفعة واحدة.'] },
  y: [['Rapproche l’obstacle et regarde la barre.', 'قرّب العائق وانظر إلى الشريط.'], ['Mets PLEINE_ECHELLE à 50.', 'اجعل PLEINE_ECHELLE ‏50.']],
  q: [['Sur l’ESP32, SDA et SCL sont par défaut…', 'على ESP32، ‏SDA وSCL هما…', [['21 et 22', '21 و22'], ['2 et 4', '2 و4'], ['34 et 35', '34 و35']], 0], ['Si rien ne revient, l’écran affiche…', 'إذا لم يعد شيء تعرض الشاشة…', ['0 cm', '-- cm', '100 cm'], 1]]
});
L('M3-A11', {
  p: { e: ESP, d: ['l9110', [1, -4.6], {}], m: ['motor', [1, -8.2], { wheel: 1 }] }, w: 'e.D18 d.ia y | e.D19 d.ib b | e.VIN d.vcc r | e.GND2 d.gnd k | d.ma m.+ o | d.mb m.- p', cd: { e: 0 }, r: ['V m.+ m.-'], s: [['e.D18', 'A-IA'], ['e.D19', 'A-IB']], sv: 3.6, ss: 8,
  a: { t: 'عجلة محرّكة (جسر H)', i: 'إدارة محرّك في الاتجاهين بسرعة قابلة للضبط.', l: ['ترانزستور واحد يدير المحرّك في اتجاه واحد. <b>جسر H</b> (أربعة قواطع) يعكس التيار.', 'PWM على الدخل A-IA يقدّم، وعلى A-IB يرجع.', '0 على الدخلين: يكبح المحرّك ويتوقّف. HIGH على الاثنين يوقفه أيضاً.', 'الروبوتات تغذّي محرّكاتها ببطارية لا بـ USB.'] },
  y: [['Mets VITESSE à 100, puis à 255.', 'اجعل VITESSE ‏100 ثم 255.'], ['Débranche le fil A-IB : la roue ne recule plus.', 'انزع سلك A-IB: لم تعد العجلة ترجع.']],
  q: [['Pour inverser le sens du moteur, il faut inverser…', 'لعكس اتجاه المحرّك يجب عكس…', [['le courant', 'التيار'], ['la carte', 'البطاقة'], ['la roue', 'العجلة']], 0], ['rouler(0) : la roue…', 'rouler(0): العجلة…', [['s’arrête', 'تتوقّف'], ['recule', 'ترجع']], 0]]
});
L('M3-A12', {
  p: { e: ESP, f: ['laser', [0, -6.6], {}], s: ['servo', [-5.6, -2.4], { k: 'barrier' }] }, w: 'e.D4 f.out y | e.3V3 f.vcc r | e.GND2 f.gnd k | e.D27 s.sig o | e.VIN s.vcc r | e.GND s.gnd n', cd: { e: 0 }, e: { car: 5 }, c: [env('car', -5, 5, '', ['Position de la voiture', 'موضع السيارة'], 0.1)], s: [['e.D4', 'GPIO 4']], sv: 3.6, ss: 12,
  a: { t: 'حاجز بالليزر (سيرفو)', i: 'رفع حاجز عندما تقطع سيارة شعاع ليزر.', l: ['يضيء الليزر مستقبِلاً: خرجه HIGH ما دام الشعاع يصل، وLOW عندما تقطعه سيارة.', 'حلقة <code dir="ltr">for</code> ترفع الحاجز برفق درجة بعد درجة.', 'حلقة <code dir="ltr">while</code> تنتظر خروج السيارة من الشعاع، ثم مهلة قبل الإنزال.', 'في الحواجز الحقيقية شعاع ثانٍ تحت الذراع كي لا ينزل على سيارة متوقّفة.', '<b>لا تنظر أبداً إلى شعاع الليزر.</b>'] },
  y: [['Avance la voiture dans le faisceau, puis sors-la.', 'قدّم السيارة إلى الشعاع ثم أخرجها.'], ['Change MAINTIEN_MS à 4000.', 'غيّر MAINTIEN_MS إلى 4000.']],
  q: [['Faisceau coupé : le récepteur donne…', 'الشعاع مقطوع: المستقبِل يعطي…', ['HIGH', 'LOW'], 1], ['Pourquoi attendre avant de redescendre ?', 'لماذا ننتظر قبل الإنزال؟', [['Pour laisser passer la voiture', 'لتمرّ السيارة'], ['Pour charger le laser', 'لشحن الليزر']], 0]]
});
L('M3-A13', {
  p: { e: ESP, ...LED1, ph: ['phone', [6.4, -1.2], { k: 'bt' }] }, w: W1, cd: { e: 0 }, ph: 'bt',
  a: { t: 'التحدّث عبر Bluetooth', i: 'التحكّم في LED من تطبيق «طرفية Bluetooth» على الهاتف.', l: ['Bluetooth Classic بنمط المنفذ التسلسلي (SPP): لا حاجة إلى شبكة.', '<code dir="ltr">bt.begin("الاسم")</code> تعطي الاسم الذي يراه الهاتف.', 'نقرأ سطراً كاملاً بـ <code dir="ltr">readStringUntil()</code> ثم <code dir="ltr">trim()</code>.', '<b>Bluetooth Classic موجود فقط على ESP32 الأصلي</b> (ليس على C3 أو S3).'] },
  y: [['Envoie « on », puis « off » depuis le téléphone.', 'أرسل «on» ثم «off» من الهاتف.'], ['Change le mot « on » en « allume » dans le programme, puis envoie-le.', 'غيّر كلمة «on» إلى «allume» في البرنامج ثم أرسلها.']],
  q: [['Faut-il une box pour ce montage ?', 'هل نحتاج إلى جهاز Wi-Fi في هذا التركيب؟', [['Oui', 'نعم'], ['Non', 'لا']], 1], ['trim() sert à…', 'trim() تُستعمل…', [['enlever les espaces autour du mot', 'لحذف الفراغات حول الكلمة'], ['mettre en majuscules', 'للتحويل إلى أحرف كبيرة']], 0]]
});
L('M3-A14', {
  p: { e: ['esp32', [-4.6, 0], { tag: 'A' }], g: ['esp32', [4.6, 0], { tag: 'B' }] }, w: '', cd: { e: 0, g: 0 }, c: [{ k: 'boot', id: 'e', l: ['BOOT · carte A', 'BOOT · البطاقة A'] }, { k: 'boot', id: 'g', l: ['BOOT · carte B', 'BOOT · البطاقة B'] }],
  a: { t: 'من بطاقة إلى بطاقة (ESP-NOW)', i: 'بطاقتا ESP32 تتحكّم كلّ منهما في الأخرى دون شبكة.', l: ['يرسل ESP-NOW رسائل مباشرة بين البطاقات في بضع أجزاء من الألف من الثانية.', '<code dir="ltr">WiFi.mode(WIFI_STA)</code> تشغّل الراديو دون الاتصال بشبكة.', 'العنوان FF:FF:FF:FF:FF:FF يعني كل البطاقات القريبة: <b>البرنامج نفسه</b> على البطاقتين.', 'زر BOOT (‏GPIO 0) على بطاقة يغيّر المصباح الأزرق على الأخرى.', 'تعرض دالة الاستقبال أيضاً قوّة الإشارة (RSSI).'] },
  y: [['Appuie sur BOOT de la carte A : la LED de la carte B change.', 'اضغط BOOT على البطاقة A: يتغيّر مصباح البطاقة B.'], ['Lis la force du signal dans le moniteur série.', 'اقرأ قوّة الإشارة في الشاشة التسلسلية.']],
  q: [['Le même programme va sur…', 'البرنامج نفسه يوضع على…', [['les deux cartes', 'البطاقتين'], ['une seule carte', 'بطاقة واحدة']], 0], ['ESP-NOW a besoin d’une box Wi-Fi.', 'يحتاج ESP-NOW إلى جهاز Wi-Fi.', [['Vrai', 'صحيح'], ['Faux', 'خطأ']], 1]]
});
L('M3-A15', {
  p: { e: ESP, u: ['sonar', [1.6, -4.8], { jsn: 1 }], rl: ['relay', [0.4, 4.8], { back: 1 }], t: ['tank', [7, -0.6], { relay: 'rl' }], ph: ['phone', [-6.6, -0.6], { k: 'web' }] }, w: 'e.3V3 u.vcc r | e.GND2 u.gnd k | e.D18 u.trig y | u.echo e.D19 g | e.VIN rl.vcc r | e.GND rl.gnd k | e.D27 rl.in o', cd: { e: 0 }, ph: 'web', e: { dist: 96 }, c: [env('use', 0, 100, '%', ['Robinet ouvert', 'فتح الحنفية'])],
  a: { t: 'مضخّة ماء آلية', i: 'ملء خزّان آلياً ومتابعة المستوى على الهاتف.', l: ['مسبار بالموجات فوق الصوتية في الغطاء يقيس المسافة إلى الماء، و<code dir="ltr">map()</code> تحوّلها إلى 0–100 %.', 'تشغيل عند العلامة السفلى وإيقاف عند العليا، وبينهما تحتفظ المضخّة بحالتها: هذا هو <b>التخلّف</b> (hystérésis) الذي يمنع التشغيل المتكرّر.', 'المُرحِّل يقطع الطور الكهربائي.', 'دون صدى تُعتبر القراءة «ممتلئ»: تبقى المضخّة متوقّفة (سلامة).', '<b>السلامة:</b> كهرباء الشبكة داخل علبة مغلقة ومؤرّضة فقط. تدرّب بمضخّة 12 V.'] },
  y: [['Ouvre le robinet : sous 25 %, la pompe démarre, jusqu’à 90 %.', 'افتح الحنفية: تحت 25 % تنطلق المضخّة حتى 90 %.'], ['Ouvre la page du réservoir sur le téléphone.', 'افتح صفحة الخزّان على الهاتف.']],
  q: [['Entre 25 % et 90 %, la pompe…', 'بين 25 % و90 %، المضخّة…', [['garde son état', 'تحتفظ بحالتها'], ['est toujours arrêtée', 'متوقّفة دائماً'], ['est toujours en marche', 'تعمل دائماً']], 0], ['Si le capteur ne répond pas, la pompe…', 'إذا لم يجب الحسّاس فإن المضخّة…', [['reste arrêtée', 'تبقى متوقّفة'], ['tourne à fond', 'تعمل بأقصى سرعة']], 0]]
});
L('M3-A16', {
  p: { e: ESP, k: ['keypad', [-1, -6.4], {}], s: ['servo', [3, 5.2], { k: 'safe', back: 1 }], z: ['buzzer', [4.6, -4.4], {}] }, w: 'e.D4 k.c1 y | e.D2 k.c2 y | e.D15 k.c3 y | e.D13 k.r1 b | e.D14 k.r2 b | e.D27 k.r3 b | e.D33 k.r4 b | e.D26 s.sig o | e.VIN s.vcc r | e.GND s.gnd n | e.D18 z.+ p | z.- e.GND2 k', cd: { e: 0 }, snd: 1,
  c: [{ k: 'keys', id: 'k', n: 12, pad: 1, v: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(x => [x, x]), l: ['Clavier', 'لوحة الأرقام'] }],
  a: { t: 'قفل برمز (لوحة أرقام)', i: 'خزنة تفتح بالرمز الصحيح.', l: ['لوحة 3 × 4 شبكة: يضع ESP32 عموداً على LOW في كل مرّة ويقرأ الصفوف. ‏7 أسلاك لـ 12 مفتاحاً.', 'تتجمّع الأرقام، و<code dir="ltr">*</code> تمسح و<code dir="ltr">#</code> تؤكّد.', 'رمز صحيح: يدير السيرفو المزلاج من 0° إلى 90° ثم يعود.', 'رمز خاطئ: صوت غليظ. عند الخطأ الثالث إنذار طويل ثم إعادة الحساب.', 'المنافذ 34–39 لا تصلح (دون مقاومة رفع).'] },
  y: [['Tape 2 5 8 0 puis #.', 'اكتب 2 5 8 0 ثم #.'], ['Change CODE dans le programme et essaie le tien.', 'غيّر CODE في البرنامج وجرّب رمزك.']],
  q: [['Combien de fils pour lire 12 touches ?', 'كم سلكاً لقراءة 12 مفتاحاً؟', ['7', '12', '24'], 0], ['La touche * sert à…', 'المفتاح * يُستعمل…', [['effacer', 'للمسح'], ['valider', 'للتأكيد']], 0]]
});
L('M3-A17', {
  p: { e: ESP, s: ['servo', [0.6, 6], { k: 'panel', back: 1, a0: 90 }], g: ['ldrmod', [-4.4, -4.4], { side: -1, servo: 's', tag: ['Gauche', 'يسار'] }], d: ['ldrmod', [1.4, -4.4], { side: 1, servo: 's', tag: ['Droit', 'يمين'] }], su: ['sun', [0.6, 6], {}] }, w: 'e.D15 g.out y | e.D4 d.out b | e.3V3 g.vcc r | e.3V3 d.vcc r | e.GND2 g.gnd k | e.GND2 d.gnd k | e.D13 s.sig o | e.VIN s.vcc r | e.GND s.gnd n', cd: { e: 0 }, c: [env('sun', 30, 150, '°', ['Position du soleil', 'موضع الشمس'])], s: [['e.D15', 'G'], ['e.D4', 'D']], sv: 3.6, ss: 8,
  a: { t: 'متتبّع الشمس', i: 'لوح يتوجّه نحو الضوء.', l: ['حسّاسا ضوء يفصلهما حاجز صغير: أمام الضوء القياسان متساويان، ومن الجانب يقع أحدهما في الظلّ.', 'نقارن بينهما وندير درجة واحدة نحو الجانب الأكثر ضوءاً: <b>حلقة تغذية راجعة</b>.', '<b>منطقة ميتة</b> تمنع اللوح من الارتجاف.', 'المنفذان 15 و4 على ADC2: يعملان ما دام Wi-Fi مطفأً.'] },
  y: [['Déplace le soleil : le panneau le suit.', 'حرّك الشمس: يتبعها اللوح.'], ['Mets ZONE_MORTE à 900 : le panneau devient paresseux.', 'اجعل ZONE_MORTE ‏900: يصبح اللوح كسولاً.']],
  q: [['Les deux capteurs donnent la même valeur : le panneau…', 'الحسّاسان يعطيان القيمة نفسها: اللوح…', [['ne bouge pas', 'لا يتحرّك'], ['tourne à droite', 'يدور يميناً']], 0], ['La zone morte évite…', 'المنطقة الميتة تمنع…', [['les tremblements', 'الارتجاف'], ['la pluie', 'المطر']], 0]]
});
L('M3-A18', {
  p: { e: ESP, s: ['servo', [6.4, -4.6], { k: 'radar', a0: 90 }], u: ['sonar', [1.4, -4.6], { servo: 's', ghost: 1 }], o: ['oled', [-4.2, -4.8], {}] }, w: 'e.D15 u.trig y | u.echo e.D4 g | e.D21 o.sda g | e.D22 o.scl b | e.3V3 u.vcc r | e.3V3 o.vcc r | e.GND2 u.gnd k | e.GND2 o.gnd k | e.D13 s.sig o | e.VIN s.vcc r | e.GND s.gnd n', cd: { e: 0 }, e: { objs: [{ a: 55, d: 45, w: 9 }, { a: 120, d: 75, w: 11 }] },
  c: [{ k: 'obj', i: 0, f: 'a', min: 25, max: 155, u: '°', l: ['Objet 1 : angle', 'الجسم 1: الزاوية'] }, { k: 'obj', i: 0, f: 'd', min: 15, max: 110, u: 'cm', l: ['Objet 1 : distance', 'الجسم 1: المسافة'] }],
  a: { t: 'رادار بالموجات فوق الصوتية', i: 'المسح بحسّاس على سيرفو ورسم الصدى على OLED.', l: ['ندير السيرفو درجة بعد درجة (20 إلى 160°) ونقيس ونحفظ كل مسافة في جدول حسب الزاوية.', '<code dir="ltr">cos</code> و<code dir="ltr">sin</code> تحوّلان (الزاوية، المسافة) إلى (x، y) لوضع نقطة على الشاشة.', 'بعد كل مسح نعرض أقرب جسم.', 'الكرة تعطي قياسات أقلّ استقراراً من علبة الكرتون.'] },
  y: [['Laisse le radar balayer, puis lis l’objet le plus proche.', 'دع الرادار يمسح ثم اقرأ أقرب جسم.'], ['Éloigne l’objet au-delà de 100 cm : il disparaît.', 'أبعد الجسم أكثر من 100 cm: يختفي.']],
  q: [['cos et sin servent à…', 'cos وsin تُستعملان…', [['placer le point à l’écran', 'لوضع النقطة على الشاشة'], ['mesurer le son', 'لقياس الصوت']], 0], ['Le tableau vu[] est rangé par…', 'الجدول vu[] مرتّب حسب…', [['angle', 'الزاوية'], ['couleur', 'اللون'], ['date', 'التاريخ']], 0]]
});
L('M3-A19', {
  p: { e: ESP, d: ['a4988', [-3.4, -4.6], {}], mg: ['magnet', [1.4, -4.6], {}], ps: ['psu12', [-8, -4.6], {}], ax: ['axis', [0, -9], { drv: 'd', mag: 'mg' }], k: ['keys', [0.2, 5], { n: 3, back: 1 }] }, w: 'e.D19 d.step y | e.D18 d.dir b | e.3V3 d.vdd r | e.GND2 d.gnd k | ps.+ d.vmot o | ps.- d.gnd k | e.D22 ax.end g | e.GND2 ax.gnd k | e.D23 mg.sig p | e.3V3 mg.vcc r | e.GND2 mg.gnd k | e.D25 k.k0 o | e.D26 k.k1 y | e.D27 k.k2 p | k.gnd e.GND k', cd: { e: 0 },
  c: [{ k: 'keys', id: 'k', n: 3, v: [['Bac 1', 'الصندوق 1'], ['Bac 2', 'الصندوق 2'], ['Bac 3', 'الصندوق 3']], l: ['Choisir le bac', 'اختر الصندوق'] }],
  a: { t: 'الأخذ والوضع (محرّك خطوي)', i: 'محور خطّي مثل آلات CNC ينقل كريات فولاذية بمغناطيس كهربائي.', l: ['محرّك NEMA 17 ‏200 خطوة للدورة، والبرغي يتقدّم 8 mm للدورة، أي <b>25 خطوة لكل mm</b>.', 'عند التشغيل لا يعرف المحرّك أين هو: نرجع ببطء حتى <b>قاطع نهاية الشوط</b> الذي يصبح الصفر.', 'AccelStepper تدير التسارع والسرعة والتباطؤ.', 'A4988 تحوّل كل نبضة STEP إلى تيارات في الملفّات (12 V).', 'SIG على HIGH = المغناطيس يعمل.'] },
  y: [['Attends la prise d’origine, puis choisis un bac.', 'انتظر إيجاد نقطة الأصل ثم اختر صندوقاً.'], ['Débranche le 12 V : le chariot ne bouge plus.', 'انزع 12 V: لا تتحرّك العربة.']],
  q: [['Pour avancer de 10 mm, il faut…', 'للتقدّم 10 mm يلزم…', [['25 pas', '25 خطوة'], ['250 pas', '250 خطوة'], ['2500 pas', '2500 خطوة']], 1], ['Le fin de course donne…', 'قاطع نهاية الشوط يعطي…', [['la position zéro', 'موضع الصفر'], ['la vitesse', 'السرعة']], 0]]
});
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

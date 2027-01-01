/* Hub STEM4ALL · module 3 · Objets connectés avec ESP32 · 19 activités montées sur de vraies plaques d'essai · by TunBraille · Project STEM4ALL
   Format : voir m1.js et m2.js. L'ESP32 est trop large pour une seule plaque : elle est à cheval sur deux plaques collées, bb et b2.
   Un trou de la plaque du bas s'écrit en minuscules (a10), un trou de celle du haut en majuscules (A10).
   Un fil « e.D2 » prend tout seul un trou libre à côté de cette broche. */
(function (root) {
const HUB = root.HUB, L = HUB.lesson, FI = root.HUB_FICHES = root.HUB_FICHES || {}, { LIGHT, env, DIST, W, H } = HUB;
const NOTES = [['Do', 'دو'], ['Ré', 'ري'], ['Mi', 'مي'], ['Fa', 'فا'], ['Sol', 'صول'], ['La', 'لا'], ['Si', 'سي'], ['Do', 'دو']];
const POT = { k: 'rng', id: 'p1', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Potentiomètre', 'المقاومة المتغيّرة'] };
/* les deux plaques se touchent : 21 pas de 2,54 mm d'une plaque à l'autre */
const PL = { bb: ['bb', [0, 0], {}], b2: ['bb', [0, -21 * 2.54 * 0.126], {}], e: ['esp32', null, {}] };
const RS = r => ['res', null, { r }], LED = c => ['led', null, { c: c || 'red' }];
/* une LED et sa résistance, commandées par la broche D2 */
const LED1 = c => ({ r: RS(220), l: LED(c) }), T1 = { r: 'c5 c9', l: 'd9 d10' }, W1 = 'e.D2 e5 o | a10 -b8 k', GND = 'e.GND2 -b2 k', V33 = 'e.3V3 +b1 r';
/* un texte français de la fiche, repris pour parler du montage sur plaque */
const change = (id, k, a, b) => { const f = FI[id]; if (!f) return; const t = Array.isArray(f[k]) ? f[k].map(q => q.replace(a, b)) : f[k].replace(a, b); FI[id] = Object.assign({}, f, { [k]: t }); };
/* noms qui reviennent dans la scène */
const N = {
  esp: ['e', ['ESP32', 'ESP32'], ['Elle est à cheval sur deux plaques. Chaque broche garde des trous libres à côté d’elle.', 'هي فوق لوحتين. بجانب كل منفذ ثقوب فارغة.']],
  b: (t, n, f, a) => ['e.' + t, [`Broche ${n || t}`, `المنفذ ${n || t}`], [f, a]],
  r: ['r', ['Résistance', 'مقاومة'], ['Elle limite le courant pour protéger la LED.', 'تحدّ من التيار لتحمي مصباح LED.']],
  led: ['l', ['LED', 'مصباح LED'], ['Sa patte longue reçoit le courant, sa patte courte va vers GND.', 'ساقه الطويلة تستقبل التيار، وساقه القصيرة تذهب نحو GND.']],
  moins: e => [e, ['Rail −', 'خطّ −'], ['Tous ses trous sont reliés à GND.', 'كل ثقوبه موصولة بـ GND.']],
  plus: e => [e, ['Rail +', 'خطّ +'], ['Tous ses trous sont reliés à 3V3.', 'كل ثقوبه موصولة بـ 3V3.']],
  vin: ['e.VIN', ['VIN : 5 V', 'VIN: ‏5 V'], ['Cette broche donne les 5 V de la prise USB.', 'يعطي هذا المنفذ 5 V القادمة من مقبس USB.']]
};
const SCH1 = { de: 'D2', el: ['r:220 Ω', 'led'], a: 'GND' };
const SERVO = (b, n) => ({ mod: n || ['servo SG90', 'سيرفو SG90'], s: 'M', f: [[b, ['signal', 'إشارة'], 'a'], ['VIN', '+', 'p'], ['GND', '−', 'n']] });
const OLED = { mod: ['écran OLED', 'شاشة OLED'], f: [['D21', 'SDA', 'g'], ['D22', 'SCL', 'b'], ['3V3', 'VCC', 'p'], ['GND', 'GND', 'n']] };

L('M3-A01', {
  bb: 1, carte: 1, p: { e: ['esp32', [0, 0], {}] }, w: '', cd: { e: 0 }, pins: 'e',
  a: { t: 'اكتشف ESP32', i: 'التعرّف على البطاقة وإرسال أول برنامج.', l: ['لـ ESP32 نواتان بسرعة تصل إلى 240 MHz، وWi-Fi وBluetooth على الشريحة نفسها.', 'كل شيء يعمل بـ 3,3 V.', '<code dir="ltr">Serial.begin(115200)</code> تفتح الشاشة التسلسلية بالسرعة المعتادة لـ ESP32.', 'المصباح الأزرق على البطاقة موصول بـ GPIO 2.'], h: H('*قيم مفيدة:* شريحة {ESP32-D0WD}، نواتان بتردّد {240 MHz}، ذاكرة برنامج 4 ميغابايت، ذاكرة حيّة 520 كيلوبايت.|*اللاسلكي:* ‏{Wi-Fi 2,4 GHz} و{Bluetooth 4.2}.|*المنافذ:* 25 منفذاً، والمنافذ من 34 إلى 39 مداخل فقط. القياس {51 × 28 mm}.') },
  y: [['Change le texte du message, puis exécute.', 'غيّر نصّ الرسالة ثم نفّذ.'], ['Remplace HIGH par LOW : la LED bleue s’éteint.', 'عوّض HIGH بـ LOW: ينطفئ المصباح الأزرق.']],
  px: [
    [1, 'Donne un nom à la broche 2. La LED bleue de la carte y est reliée.', 'يعطي اسماً للمنفذ 2. المصباح الأزرق في البطاقة موصول به.'],
    [4, 'Ouvre la conversation avec l’ordinateur, à 115200 bits par seconde.', 'يفتح المحادثة مع الحاسوب بسرعة 115200 بت في الثانية.'],
    [5, 'Écrit une phrase dans le moniteur série.', 'يكتب جملة في الشاشة التسلسلية.'],
    [6, 'La broche 2 devient une sortie.', 'يصبح المنفذ 2 مخرجاً.'],
    [7, 'Met 3,3 V sur la broche 2 : la LED bleue s’allume.', 'يضع 3,3 V على المنفذ 2: يشتعل المصباح الأزرق.'],
    [10, 'loop() est vide : la LED reste allumée, rien ne change.', 'loop() فارغة: يبقى المصباح مشتعلاً ولا يتغيّر شيء.']],
  df: [
    ['Fais clignoter la LED bleue deux fois par seconde.', 'اجعل المصباح الأزرق يومض مرّتين في الثانية.', 'Dans loop() : HIGH, delay(250), LOW, delay(250).', 'داخل loop(): ‏HIGH ثم delay(250) ثم LOW ثم delay(250).'],
    ['Écris dans le moniteur série depuis combien de secondes la carte est allumée.', 'اكتب في الشاشة التسلسلية منذ كم ثانية تعمل البطاقة.', 'millis() donne des millièmes de seconde. Divise par 1000, puis attends 1 s avec delay(1000).', 'millis() تعطي أجزاء من الألف من الثانية. اقسم على 1000 ثم انتظر ثانية بـ delay(1000).']],
  q: [['Les broches de l’ESP32 fonctionnent en…', 'منافذ ESP32 تعمل بـ…', ['3,3 V', '5 V', '12 V'], 0], ['Qu’a l’ESP32 de plus que l’Arduino Uno ?', 'ماذا يملك ESP32 أكثر من Arduino Uno؟', [['Le Wi-Fi et le Bluetooth', 'Wi-Fi وBluetooth'], ['Un écran', 'شاشة'], ['Une pile', 'بطارية']], 0]]
});

L('M3-A02', {
  bb: 1, p: { ...PL, r1: RS(220), l1: LED(), r2: RS(220), l2: LED() }, b: { e: 'j2', r1: 'c5 c9', l1: 'd9 d10', r2: 'c13 c17', l2: 'd17 d18' }, w: W(GND + ' | e.D2 e5 o | a10 -b8 k | e.D4 e13 y | a18 -b15 k'),
  cd: { e: 0 }, r: ['I l1', 'I l2'], s: [['e.D2', 'GPIO 2'], ['e.D4', 'GPIO 4']], sv: 3.6, ss: 4,
  et: [N.esp, ['l1', ['LED de gauche', 'المصباح الأيسر'], ['La broche D2 l’allume. La LED bleue de la carte clignote avec elle.', 'يشعله المنفذ D2. يومض معه المصباح الأزرق في البطاقة.']], ['l2', ['LED de droite', 'المصباح الأيمن'], ['La broche D4 l’allume quand l’autre s’éteint.', 'يشعله المنفذ D4 عندما ينطفئ الآخر.']], ['r1', ['Résistance', 'مقاومة'], ['Une par LED : chacune limite son courant.', 'واحدة لكل مصباح: كل منها تحدّ من تياره.']], N.moins('bb.-b20')],
  sch: [{ br: [['D2', ['r:220 Ω', 'led:gauche|أيسر']], ['D4', ['r:220 Ω', 'led:droite|أيمن']]], a: 'GND' }],
  fin: ['Les deux LED ont chacune leur broche et leur résistance. Elles partagent le retour vers GND.', 'لكل مصباح منفذه ومقاومته. ويشتركان في الرجوع إلى GND.'],
  a: { t: 'تقاطع السكة (مصباحان بالتناوب)', i: 'مصباحا LED يشتعلان بالتناوب.', l: ['لكل LED منفذه ومقاومته.', 'يشعل البرنامج واحداً ويطفئ الآخر وينتظر ثم يعكس.', 'المصباح الأزرق على البطاقة (GPIO 2) يومض مع LED الأيسر.', 'بـ 3,3 V يسحب كل LED حوالي 6 mA.'], h: H('*قيم مفيدة:* {I ≈ (3,3 − 2) ÷ 220 ≈ 6 mA}. مع {1 kΩ}: حوالي {1,3 mA}، ومع {10 kΩ}: حوالي {0,13 mA}.|تقاطع السكة الحقيقي يومض حوالي مرّة في الثانية لكل مصباح.') },
  y: [['Mets RYTHME à 150.', 'اجعل RYTHME ‏150.'], ['Fais s’allumer les deux LED en même temps.', 'اجعل المصباحين يشتعلان معاً.']],
  px: [
    [1, 'La LED de gauche est sur la broche 2.', 'المصباح الأيسر على المنفذ 2.'],
    [3, 'Chaque LED reste allumée 500 millièmes de seconde, donc une demi-seconde.', 'يبقى كل مصباح مشتعلاً 500 جزء من الألف من الثانية، أي نصف ثانية.'],
    [6, 'La broche de gauche devient une sortie.', 'يصبح المنفذ الأيسر مخرجاً.'],
    [11, 'Allume la LED de gauche et éteint celle de droite.', 'يشعل المصباح الأيسر ويطفئ الأيمن.'],
    [12, 'Attend une demi-seconde sans rien changer.', 'ينتظر نصف ثانية دون تغيير شيء.'],
    [13, 'Fait l’inverse : gauche éteinte, droite allumée.', 'يعكس: الأيسر مطفأ والأيمن مشتعل.']],
  df: [
    ['Fais clignoter la gauche trois fois, puis la droite trois fois.', 'اجعل الأيسر يومض ثلاث مرّات ثم الأيمن ثلاث مرّات.', 'Une boucle for de 0 à 2 autour du clignotement de gauche, puis une autre pour la droite.', 'حلقة for من 0 إلى 2 حول وميض الأيسر، ثم أخرى للأيمن.'],
    ['Accélère peu à peu, comme un train qui approche.', 'سرّع شيئاً فشيئاً، مثل قطار يقترب.', 'Enlève const devant RYTHME, puis diminue-le de 20 à chaque tour, sans descendre sous 60.', 'احذف const أمام RYTHME، ثم أنقصه بـ 20 في كل دورة دون أن ينزل تحت 60.']],
  q: [['Quand GPIO 2 est à HIGH, GPIO 4 est à…', 'عندما يكون GPIO 2 على HIGH يكون GPIO 4 على…', ['HIGH', 'LOW'], 1], ['Pourquoi une résistance par LED ?', 'لماذا مقاومة لكل LED؟', [['Chaque LED a son propre courant à limiter', 'لكل LED تياره الذي يجب حدّه'], ['Pour la couleur', 'من أجل اللون']], 0]]
});

L('M3-A03', {
  bb: 1, p: { ...PL, f: ['reed', [-8.9, -1.5], {}], ...LED1() }, b: { e: 'j2', ...T1 }, w: W('f.a e.D4 y | f.b -b1 k | e.GND2 -b3 k | ' + W1), cd: { e: 0 },
  c: [env('door', 0, 90, '°', ['Ouverture de la porte', 'فتح الباب'])], r: ['V e.D4 e.GND'], s: [['e.D4', 'GPIO 4'], ['e.D2', 'GPIO 2']], sv: 3.6, ss: 16,
  et: [['f', ['Interrupteur reed', 'قاطع مغناطيسي'], ['Un aimant est collé à la porte. Porte fermée, il rapproche deux lames de métal et le contact se ferme.', 'مغناطيس ملصوق على الباب. والباب مغلق، يقرّب شفرتين معدنيتين فتنغلق الدارة.']], N.b('D4', 0, 'Elle lit LOW quand la porte est fermée, HIGH quand elle est ouverte.', 'يقرأ LOW والباب مغلق، وHIGH والباب مفتوح.'), ['l', ['LED d’alarme', 'مصباح الإنذار'], ['Elle s’allume quand la porte reste ouverte plus de 10 secondes.', 'يشتعل عندما يبقى الباب مفتوحاً أكثر من 10 ثوانٍ.']], N.moins('bb.-b16')],
  sch: [{ de: 'D4', el: ['ct:reed'], a: 'GND' }, SCH1],
  fin: ['Le reed relie la broche D4 à GND tant que la porte est fermée. La broche D2 commande l’alarme.', 'القاطع يصل المنفذ D4 بـ GND ما دام الباب مغلقاً. والمنفذ D2 يتحكّم في الإنذار.'],
  a: { t: 'إنذار الثلاجة (قاطع مغناطيسي)', i: 'إشعال إنذار إذا بقي الباب مفتوحاً مدّة طويلة.', l: ['يحتوي القاطع المغناطيسي (reed) على شفرتين تتلامسان عندما يقترب مغناطيس (حوالي 15 mm).', '<code dir="ltr">INPUT_PULLUP</code> تغني عن مقاومة خارجية: الباب مغلق = LOW، مفتوح = HIGH.', '<code dir="ltr">millis()</code> تعمل كمؤقّت: نحفظ آخر لحظة كان فيها الباب مغلقاً.', 'يتوقّف الإنذار بمجرّد إغلاق الباب.'], h: H('*قيم مفيدة:* القاطع {MC-38} مفتوح في العادة. ترجع {millis()} إلى 0 بعد حوالي 49 يوماً. ترتدّ الشفرتان حوالي {1 ms} عند الإغلاق.') },
  y: [['Ouvre la porte et attends 10 s. Accélère le temps si tu veux.', 'افتح الباب وانتظر 10 s. يمكنك تسريع الوقت.'], ['Change DELAI à 3000.', 'غيّر DELAI إلى 3000.']],
  px: [
    [1, 'Le capteur de porte est entre la broche 4 et GND.', 'حسّاس الباب بين المنفذ 4 وGND.'],
    [3, 'L’alarme attend 10 000 millièmes de seconde, donc 10 secondes.', 'ينتظر الإنذار 10000 جزء من الألف من الثانية، أي 10 ثوانٍ.'],
    [7, 'La carte tient la broche 4 à 3,3 V avec une résistance cachée dans la puce.', 'تثبّت البطاقة المنفذ 4 على 3,3 V بمقاومة مخفية داخل الشريحة.'],
    [12, 'HIGH veut dire que le contact est ouvert, donc la porte aussi.', 'HIGH تعني أن القاطع مفتوح، إذن الباب مفتوح.'],
    [13, 'Tant que la porte est fermée, on note l’heure.', 'ما دام الباب مغلقاً نسجّل الوقت.'],
    [14, 'Allume l’alarme si la dernière fermeture date de plus de 10 secondes.', 'يشعل الإنذار إذا مرّ على آخر إغلاق أكثر من 10 ثوانٍ.']],
  df: [
    ['Fais clignoter l’alarme au lieu de la laisser allumée.', 'اجعل الإنذار يومض بدل أن يبقى مشتعلاً.', 'Ajoute && (millis() / 250) % 2 à la condition de la ligne 14.', 'أضف {&& (millis() / 250) % 2} إلى الشرط في السطر 14.'],
    ['Écris dans le moniteur série combien de temps la porte est restée ouverte.', 'اكتب في الشاشة التسلسلية كم بقي الباب مفتوحاً.', 'Quand la porte se referme, millis() − derniereFermeture donne la durée. Pense à Serial.begin(115200).', 'عندما ينغلق الباب تعطي {millis() − derniereFermeture} المدّة. لا تنس Serial.begin(115200).']],
  q: [['Porte fermée, la broche lit…', 'الباب مغلق، المنفذ يقرأ…', ['HIGH', 'LOW'], 1], ['millis() renvoie…', 'millis() تعطي…', [['le temps depuis le démarrage', 'الوقت منذ التشغيل'], ['l’heure de la journée', 'ساعة اليوم']], 0]]
});

L('M3-A04', {
  bb: 1, p: { ...PL, ...LED1(), ph: ['phone', [8.4, -2.8], { k: 'web' }] }, b: { e: 'j2', ...T1 }, w: W(GND + ' | ' + W1), cd: { e: 0 }, ph: 'web',
  et: [['ph', ['Téléphone', 'الهاتف'], ['Il ouvre la page de la carte avec son navigateur. Aucune application à installer.', 'يفتح صفحة البطاقة في المتصفّح. لا حاجة إلى أي تطبيق.']], ['e', ['ESP32', 'ESP32'], ['Elle rejoint le réseau Wi-Fi et envoie une petite page à ceux qui la demandent.', 'تدخل شبكة Wi-Fi وترسل صفحة صغيرة لمن يطلبها.']], ['l', ['LED', 'مصباح LED'], ['Chaque appui sur le bouton de la page l’allume ou l’éteint.', 'كل ضغطة على زر الصفحة تشعله أو تطفئه.']], N.r],
  sch: [SCH1], fin: ['Le téléphone parle à la carte par Wi-Fi. La broche D2 allume la LED.', 'يتكلّم الهاتف مع البطاقة عبر Wi-Fi. والمنفذ D2 يشعل المصباح.'],
  a: { t: 'استعمال Wi-Fi', i: 'التحكّم في LED من متصفّح الهاتف.', l: ['<code dir="ltr">WiFi.begin()</code> تتّصل بالشبكة، وننتظر الاتصال في حلقة.', '<code dir="ltr">WiFi.localIP()</code> تعطي العنوان الذي نكتبه في المتصفّح.', '<code dir="ltr">server.on("/toggle", …)</code> تربط عنواناً بفعل.', '<code dir="ltr">server.handleClient()</code> في <code dir="ltr">loop()</code> تعالج الطلبات.'], h: H('*قيم مفيدة:* شبكة {2,4 GHz} فقط، المدى حوالي {30 m} داخل البيت، المنفذ 80 ‏({HTTP})، من {100} إلى {240 mA} عند الإرسال.') },
  y: [['Ouvre la page sur le téléphone, puis touche le bouton LED.', 'افتح الصفحة على الهاتف ثم المس زر LED.'], ['Change le texte « ALLUMEE » dans le programme.', 'غيّر النصّ «ALLUMEE» في البرنامج.']],
  px: [
    [1, 'Ajoute les outils du Wi-Fi au programme.', 'يضيف أدوات Wi-Fi إلى البرنامج.'],
    [4, 'Le nom de ton réseau. Remplace-le par le tien sur une vraie carte.', 'اسم شبكتك. عوّضه باسم شبكتك على بطاقة حقيقية.'],
    [8, 'Crée un petit serveur web. 80 est la porte habituelle des pages web.', 'ينشئ خادم ويب صغيراً. 80 هو الباب المعتاد لصفحات الويب.'],
    [12, 'Le point d’exclamation veut dire « le contraire » : allumée devient éteinte.', 'علامة التعجّب تعني «العكس»: المشتعل يصبح مطفأً.'],
    [25, 'Demande à rejoindre le réseau.', 'يطلب الدخول إلى الشبكة.'],
    [26, 'Attend, par petits pas de 250 ms, que la connexion soit faite.', 'ينتظر بخطوات صغيرة من 250 ms حتى يتمّ الاتصال.'],
    [29, 'Quand le téléphone demande /toggle, la carte lance basculer().', 'عندما يطلب الهاتف /toggle تنفّذ البطاقة basculer().'],
    [34, 'Regarde sans arrêt si quelqu’un demande une page.', 'يراقب دون توقّف هل يطلب أحد صفحة.']],
  df: [
    ['Ajoute une adresse /off qui éteint toujours la LED.', 'أضف عنواناً /off يطفئ المصباح دائماً.', 'Écris une fonction qui met allumee à false, puis relie-la avec serveur.on("/off", …).', 'اكتب دالة تجعل allumee ‏false، ثم اربطها بـ serveur.on("/off", …).'],
    ['Affiche sur la page si la LED est allumée ou éteinte.', 'اعرض في الصفحة هل المصباح مشتعل أم مطفأ.', 'Dans accueil(), fabrique une String avec le texte du bouton et la valeur de allumee.', 'داخل accueil() كوّن String فيها نصّ الزر وقيمة allumee.']],
  q: [['Que demande le téléphone quand on touche le bouton ?', 'ماذا يطلب الهاتف عند لمس الزر؟', [['L’adresse /toggle', 'العنوان /toggle'], ['Le mot de passe', 'كلمة السرّ'], ['La date', 'التاريخ']], 0], ['Sans serveur.handleClient() dans loop()…', 'دون serveur.handleClient() في loop()…', [['la page ne répond plus', 'الصفحة لا تستجيب'], ['la LED clignote', 'يومض LED']], 0]]
});

L('M3-A05', {
  bb: 1, p: { ...PL, r2: RS(220), l2: LED('blue'), r1: RS(220), l1: LED('red'), z: ['buzzer', null, {}] }, b: { e: 'j2', r2: 'c2 c6', l2: 'd6 d7', r1: 'c11 c15', l1: 'd15 d16', z: 'e21 e24' },
  w: W('e.GND2 -b3 k | e.D16 e2 b | a7 -b6 k | e.D17 e11 r | a16 -b13 k | e.D18 a21 y | a24 -b20 k'), cd: { e: 0 }, snd: 1,
  et: [['z', ['Buzzer passif', 'طنّان سلبي'], ['Sa membrane suit la broche D18. Vite, c’est aigu ; lentement, c’est grave.', 'غشاؤه يتبع المنفذ D18. بسرعة يكون الصوت حادّاً، وببطء غليظاً.']], ['l1', ['Gyrophare rouge', 'الضوء الأحمر'], ['Commandé par la broche TX2, qui s’appelle 17 dans le programme.', 'يتحكّم فيه المنفذ TX2، واسمه 17 في البرنامج.']], ['l2', ['Gyrophare bleu', 'الضوء الأزرق'], ['Commandé par la broche RX2, qui s’appelle 16 dans le programme.', 'يتحكّم فيه المنفذ RX2، واسمه 16 في البرنامج.']], N.esp, N.moins('bb.-b17')],
  sch: [{ br: [['TX2 (17)', ['r:220 Ω', 'led:rouge|أحمر']], ['RX2 (16)', ['r:220 Ω', 'led:bleue|أزرق']]], a: 'GND' }, { de: 'D18', el: ['bz'], a: 'GND' }],
  fin: ['Trois broches commandent le buzzer et les deux gyrophares. Tout revient à GND par le rail −.', 'ثلاثة منافذ تتحكّم في الطنّان والضوءين. ويعود كل شيء إلى GND عبر خطّ −.'],
  a: { t: 'صفّارة إنذار', i: 'صفّارة تصعد وتنزل مع ضوءين دوّارين.', l: ['ينتج الطنّان السلبي نغمة عندما ينقلب منفذه مئات المرّات في الثانية.', 'حلقة <code dir="ltr">for</code> تغيّر التردّد، و<code dir="ltr">delay</code> تحدّد السرعة.', 'ثلاث صفّارات: بطيئة (تصعد وتنزل)، سريعة (تصعد ثم تعيد)، ثنائية النغمة.', 'على ESP32 تستعمل <code dir="ltr">tone()</code> ‏PWM العتادي.'], h: H('*قيم مفيدة:* طنّان سلبي قطره {12 mm}، الصوت من {600} إلى {1400 Hz}، والصفّارة ثنائية النغمة {960 Hz} و{770 Hz}.') },
  y: [['Active le son et écoute la sirène lente.', 'شغّل الصوت واستمع إلى الصفّارة البطيئة.'], ['Utilise les lignes en commentaire pour la sirène à deux tons.', 'استعمل الأسطر الموجودة في التعليق للصفّارة ثنائية النغمة.']],
  px: [
    [2, 'Les deux LED : 17 est la broche TX2, 16 la broche RX2.', 'المصباحان: 17 هو المنفذ TX2، و16 هو المنفذ RX2.'],
    [3, 'Une mémoire qui vaut vrai ou faux : à qui le tour ?', 'ذاكرة قيمتها صحيح أو خطأ: دور من الآن؟'],
    [6, 'Allume la rouge quand tourRouge est vrai.', 'يشعل الأحمر عندما تكون tourRouge صحيحة.'],
    [8, 'Change de tour pour la prochaine fois.', 'يغيّر الدور للمرّة القادمة.'],
    [18, 'La fréquence monte de 600 à 1400 Hz, par pas de 10. Chaque pas dure 5 ms.', 'يصعد التردّد من 600 إلى 1400 Hz بخطوات من 10. تدوم كل خطوة 5 ms.'],
    [20, 'Puis elle redescend de la même façon.', 'ثم ينزل بالطريقة نفسها.']],
  df: [
    ['Fais la sirène rapide : elle monte, puis repart d’en bas.', 'اصنع الصفّارة السريعة: تصعد ثم تبدأ من الأسفل.', 'Supprime la deuxième boucle for et mets delay(2) dans la première.', 'احذف حلقة for الثانية واجعل delay(2) في الأولى.'],
    ['Joue trois sirènes, puis deux secondes de silence.', 'شغّل ثلاث صفّارات ثم ثانيتين من الصمت.', 'Mets les deux boucles dans un for de 0 à 2, puis noTone(BUZZER) et delay(2000).', 'ضع الحلقتين داخل for من 0 إلى 2، ثم noTone(BUZZER) وdelay(2000).']],
  q: [['Que fait la boucle for ?', 'ماذا تفعل حلقة for؟', [['Elle fait varier la fréquence', 'تغيّر التردّد'], ['Elle coupe le son', 'تقطع الصوت']], 0], ['Pour une sirène plus rapide, il faut…', 'لصفّارة أسرع يجب…', [['réduire le delay', 'إنقاص delay'], ['augmenter le delay', 'زيادة delay']], 0]]
});

L('M3-A06', {
  bb: 1, p: { ...PL, z: ['buzzer', null, {}], t: ['pads', [0, 6.7], {}] }, b: { e: 'j2', z: 'e21 e24' }, w: W([4, 2, 15, 13, 14, 27, 33, 32].map((n, i) => `t.k${i} e.D${n} ${'roygbpnw'[i]}`).join(' | ') + ' | e.D18 a21 y | a24 -b20 k | ' + GND), cd: { e: 0 }, snd: 1,
  c: [{ k: 'keys', id: 't', n: 8, v: NOTES, l: ['Touches', 'المفاتيح'] }],
  et: [['t', ['Touches en aluminium', 'مفاتيح من الألمنيوم'], ['Huit bandes de papier aluminium. Un seul fil va de chacune à une broche tactile.', 'ثمانية أشرطة من ورق الألمنيوم. سلك واحد يذهب من كل منها إلى منفذ لمسي.']], N.b('D4', 0, 'Elle mesure la charge de la première touche, le do.', 'يقيس شحنة المفتاح الأول، نغمة دو.'), ['z', ['Buzzer', 'الطنّان'], ['Il joue la note de la touche que tu touches.', 'يعزف نغمة المفتاح الذي تلمسه.']], N.moins('bb.-b17')],
  sch: [{ mod: ['8 bandes d’aluminium', '8 أشرطة ألمنيوم'], f: [['D4', ['touche 1', 'المفتاح 1'], 'p'], ['D2', ['touche 2', 'المفتاح 2'], 'a'], ['D15 … D33', ['touches 3 à 7', 'المفاتيح 3 إلى 7'], 'g'], ['D32', ['touche 8', 'المفتاح 8'], 'b']] }, { de: 'D18', el: ['bz'], a: 'GND' }],
  fin: ['Chaque touche a son fil. Ton doigt suffit : rien d’autre ne ferme le circuit.', 'لكل مفتاح سلكه. إصبعك يكفي: لا شيء آخر يغلق الدارة.'],
  a: { t: 'بيانو صغير باللمس', i: 'بيانو دون أزرار، بالمنافذ اللمسية.', l: ['تقيس المنافذ اللمسية الشحنة التي تخزنها. الإصبع يضيف شحنة: تنتقل <code dir="ltr">touchRead()</code> من حوالي 60–75 إلى 10–20.', 'نقرأ المفاتيح الثمانية، والقيمة تحت العتبة تعني أن المفتاح ملموس.', 'لا نعيد النغمة إلا عند تغيّر المفتاح.', 'شريط من ورق الألمنيوم مفتاح جيّد.'], h: H('*النغمات:* من دو إلى دو الحادّة، من {262} إلى {523 Hz}.') },
  y: [['Joue avec les touches 1 à 8 du clavier ou en touchant les plaques.', 'اعزف بالأرقام من 1 إلى 8 أو بلمس الصفائح.'], ['Mets SEUIL à 10 : plus rien ne réagit. Pourquoi ?', 'اجعل SEUIL ‏10: لا شيء يستجيب. لماذا؟']],
  px: [
    [2, 'La liste des huit broches tactiles, dans l’ordre des touches.', 'قائمة المنافذ اللمسية الثمانية بترتيب المفاتيح.'],
    [3, 'La fréquence de chaque note, dans le même ordre.', 'تردّد كل نغمة بالترتيب نفسه.'],
    [5, 'Sous 40, on considère que la touche est touchée.', 'تحت 40 نعتبر أن المفتاح ملموس.'],
    [15, 'Lit une touche. Ton doigt fait baisser la valeur.', 'يقرأ مفتاحاً. إصبعك يُنقص القيمة.'],
    [17, 'Ne fait quelque chose que si la touche a changé.', 'لا يفعل شيئاً إلا إذا تغيّر المفتاح.'],
    [20, 'Joue la note et écrit son nom dans le moniteur série.', 'يعزف النغمة ويكتب اسمها في الشاشة التسلسلية.']],
  df: [
    ['Joue une octave plus haut.', 'اعزف أعلى بأوكتاف واحد.', 'Une octave plus haut, la fréquence double : tone(BUZZER, NOTES[touche] * 2).', 'عندما نصعد أوكتافاً يتضاعف التردّد: ‏tone(BUZZER, NOTES[touche] * 2).'],
    ['Cherche le meilleur seuil : affiche la mesure d’une touche, avec et sans le doigt.', 'ابحث عن أفضل عتبة: اعرض قياس مفتاح واحد، بالإصبع وبدونه.', 'Ajoute Serial.println(touchRead(4)). Prends une valeur au milieu des deux nombres.', 'أضف Serial.println(touchRead(4)). خذ قيمة في وسط العددين.']],
  q: [['Quand on touche la plaque, touchRead()…', 'عند لمس الصفيحة فإن touchRead()…', [['baisse', 'تنخفض'], ['monte', 'ترتفع']], 0], ['Avec quoi fabriquer une touche ?', 'بماذا نصنع مفتاحاً؟', [['Du papier aluminium', 'ورق الألمنيوم'], ['Du bois sec', 'خشب جافّ'], ['Du plastique', 'بلاستيك']], 0]]
});

change('M3-A07', 'h', 'potentiomètre 10 kΩ sur module (270°)', 'potentiomètre 10 kΩ (270°)');
L('M3-A07', {
  bb: 1, p: { ...PL, p1: ['pot', null, { x: 0.5 }], n: ['ring', [-9.1, -5.2], {}] }, b: { e: 'j2', p1: 'b20 b22 b24' }, w: W('e.3V3 +b2 r | e.GND2 -b3 k | +b16 a20 r | a24 -b20 k | a22 e.D34 y | n.5v e.VIN r | n.gnd -b1 k | n.din e.D5 g'), cd: { e: 0 }, c: [POT], r: ['V e.D34 e.GND'],
  et: [['n', ['Anneau de 12 LED', 'حلقة من 12 مصباحاً'], ['Un seul fil de données suffit. Chaque LED garde sa couleur et passe la suite à la voisine.', 'سلك بيانات واحد يكفي. كل مصباح يحتفظ بلونه ويمرّر الباقي إلى جاره.']], ['p1', ['Potentiomètre', 'مقاومة متغيّرة'], ['Sa patte du milieu donne une tension entre 0 et 3,3 V.', 'ساقه الوسطى تعطي جهداً بين 0 و3,3 V.']], N.b('D34', 0, 'Elle mesure cette tension et donne un nombre de 0 à 4095.', 'يقيس هذا الجهد ويعطي عدداً من 0 إلى 4095.'), N.vin],
  sch: [{ div: ['3V3', 'pot:10 kΩ', 'D34', '', 'GND'] }, { mod: ['anneau de 12 LED', 'حلقة 12 مصباحاً'], f: [['D5', 'DIN', 'g'], ['VIN', '5V', 'p'], ['GND', 'GND', 'n']] }],
  fin: ['Le potentiomètre donne la mesure à D34. L’anneau prend ses 5 V sur VIN et ses couleurs sur D5.', 'تعطي المقاومة المتغيّرة القياس للمنفذ D34. وتأخذ الحلقة 5 V من VIN وألوانها من D5.'],
  a: { t: 'ملء حلقة من مصابيح LED', i: 'مقياس ضوئي تتحكّم فيه مقاومة متغيّرة.', l: ['جهد المقاومة المتغيّرة من 0 إلى 3,3 V، والمحوّل 12 بت يقرأ من 0 إلى 4095.', '<code dir="ltr">map()</code> تحوّل القياس إلى عدد المصابيح (0 إلى 12).', 'حلقة WS2812B تعمل <b>بسلك واحد</b>: كل LED يحتفظ بأول لون ويمرّر الباقي.', '<code dir="ltr">show()</code> ترسل كل الألوان دفعة واحدة.', 'بالأبيض الكامل قد تسحب الحلقة 0,7 A: أبقِ السطوع منخفضاً على USB.'], h: H('*قيم مفيدة:* مقاومة متغيّرة {10 kΩ}، و12 مصباحاً {WS2812B} بـ {5 V}، كل واحد يسحب حتى {60 mA}.|*المكتبة:* ‏{Adafruit NeoPixel}.') },
  y: [['Remplis l’anneau avec le potentiomètre.', 'املأ الحلقة بالمقاومة المتغيّرة.'], ['Change Color(0, 200, 150) pour une autre couleur.', 'غيّر Color(0, 200, 150) إلى لون آخر.']],
  px: [
    [1, 'Ajoute la bibliothèque qui sait parler à l’anneau.', 'يضيف المكتبة التي تعرف التحدّث مع الحلقة.'],
    [6, 'Décrit l’anneau : 12 LED, données sur la broche 5.', 'يصف الحلقة: 12 مصباحاً، والبيانات على المنفذ 5.'],
    [11, 'Limite la lumière à 40 sur 255, pour ne pas trop tirer sur la prise USB.', 'يحدّ الضوء إلى 40 من 255 حتى لا نجهد مقبس USB.'],
    [15, 'Lit le potentiomètre : un nombre de 0 à 4095.', 'يقرأ المقاومة المتغيّرة: عدد من 0 إلى 4095.'],
    [16, 'Change ce nombre en 0 à 12 LED.', 'يحوّل هذا العدد إلى 0 إلى 12 مصباحاً.'],
    [18, 'Les nb premières LED prennent la couleur, les autres restent éteintes.', 'المصابيح الأولى وعددها nb تأخذ اللون، والباقي يبقى مطفأً.'],
    [20, 'Envoie les 12 couleurs d’un coup.', 'يرسل الألوان الاثني عشر دفعة واحدة.']],
  df: [
    ['Passe du vert au rouge quand l’anneau se remplit.', 'انتقل من الأخضر إلى الأحمر عندما تمتلئ الحلقة.', 'Utilise i dans la couleur : anneau.Color(i * 20, 200 - i * 16, 0).', 'استعمل i في اللون: ‏anneau.Color(i * 20, 200 - i * 16, 0).'],
    ['N’allume qu’une seule LED, qui tourne avec le bouton.', 'أشعل مصباحاً واحداً فقط يدور مع الزر الدوّار.', 'Remplace i < nb par i == nb - 1.', 'عوّض {i < nb} بـ {i == nb - 1}.']],
  q: [['Combien de fils de données pour 12 LED WS2812B ?', 'كم سلك بيانات لـ 12 مصباحاً WS2812B؟', ['1', '3', '12'], 0], ['L’ADC de l’ESP32 va jusqu’à…', 'محوّل ESP32 يصل إلى…', ['255', '1023', '4095'], 2]]
});

L('M3-A08', {
  bb: 1, p: { ...PL, l: ['rgb', null, { globe: 1, low: 1 }], r1: RS(220), r2: RS(220), r3: RS(220), k: ['keys', null, { n: 3, cols: ['#F2750A', '#0FB5A0', '#8E3BEF'] }] }, b: { e: 'j2', l: 'd11 d9 d8 d10', r1: 'b15 b11', r2: 'a5 a9', r3: 'b4 b8', k: 'e21 e19 e22 e25' },
  w: W('e.GND2 -b2 k | e.D17 e15 r | e.D16 e5 g | e.D4 e4 b | a10 -b9 k | e.D25 i19 o | e.D26 i22 y | e.D27 i25 p'), cd: { e: 0 },
  c: [{ k: 'keys', id: 'k', n: 3, v: [['Orange', 'برتقالي'], ['Turquoise', 'فيروزي'], ['Violet', 'بنفسجي']], l: ['Couleurs', 'الألوان'] }],
  et: [['l', ['LED RVB et sa boule', 'مصباح RGB وكرته'], ['Trois petites LED dans une seule. La boule dépolie mélange leurs lumières.', 'ثلاثة مصابيح صغيرة في واحد. تمزج الكرة شبه الشفّافة أضواءها.']], ['r1', ['Résistance du rouge', 'مقاومة الأحمر'], ['Chaque couleur a sa résistance de 220 Ω.', 'لكل لون مقاومته من 220 Ω.']], ['k', ['Trois boutons', 'ثلاثة أزرار'], ['Un bouton appuyé relie sa broche à GND : elle lit LOW.', 'الزر المضغوط يصل منفذه بـ GND: يقرأ LOW.']], N.moins('bb.-b14')],
  sch: [{ br: [['TX2 (17)', ['r:220 Ω', 'led:rouge|أحمر']], ['RX2 (16)', ['r:220 Ω', 'led:verte|أخضر']], ['D4', ['r:220 Ω', 'led:bleue|أزرق']]], a: 'GND' }, { de: 'D25', el: ['b:orange|برتقالي'], a: 'GND' }, { de: 'D26', el: ['b:turquoise|فيروزي'], a: 'GND' }, { de: 'D27', el: ['b:violet|بنفسجي'], a: 'GND' }],
  fin: ['Trois broches dosent les couleurs. Trois autres lisent les boutons.', 'ثلاثة منافذ تضبط الألوان. وثلاثة أخرى تقرأ الأزرار.'],
  a: { t: 'مصباح أجواء', i: 'مصباح RGB داخل كرة شبه شفّافة، وثلاثة أزرار لثلاثة ألوان.', l: ['مصباح RGB هو ثلاثة مصابيح، والكرة تمزج ضوءها.', 'الأزرار موصولة بالأرضي، و<code dir="ltr">INPUT_PULLUP</code> تغني عن المقاومات.', 'على ESP32 كل منفذ يعطي PWM: ‏<code dir="ltr">ledcAttach()</code> ثم <code dir="ltr">ledcWrite()</code> من 0 إلى 255.', 'يحتفظ المصباح بآخر لون مختار.'], h: H('*قيم مفيدة:* مصباح RGB ‏{5 mm} بقطب سالب مشترك، وثلاث مقاومات {220 Ω}، وكرة قطرها {30 mm} (كرة تنس الطاولة تصلح).|*الألوان:* برتقالي {(255, 90, 0)}، فيروزي {(0, 200, 150)}، بنفسجي {(170, 0, 255)}.') },
  y: [['Choisis les trois couleurs avec les boutons.', 'اختر الألوان الثلاثة بالأزرار.'], ['Invente une couleur dans le tableau COULEURS.', 'ابتكر لوناً في الجدول COULEURS.']],
  px: [
    [1, 'Les trois couleurs : rouge sur 17 (TX2), vert sur 16 (RX2), bleu sur 4.', 'الألوان الثلاثة: الأحمر على 17 ‏(TX2)، والأخضر على 16 ‏(RX2)، والأزرق على 4.'],
    [3, 'Un tableau de trois couleurs. Chacune a trois nombres de 0 à 255.', 'جدول من ثلاثة ألوان. لكل لون ثلاثة أعداد من 0 إلى 255.'],
    [10, 'Dose le rouge avec le premier nombre de la couleur choisie.', 'يضبط الأحمر بالعدد الأول من اللون المختار.'],
    [16, 'Prépare la broche : 5000 impulsions par seconde, réglables de 0 à 255.', 'يهيّئ المنفذ: 5000 نبضة في الثانية، قابلة للضبط من 0 إلى 255.'],
    [19, 'Les trois boutons sont des entrées, tenues à 3,3 V par la puce.', 'الأزرار الثلاثة مداخل تثبّتها الشريحة على 3,3 V.'],
    [25, 'Un bouton appuyé lit LOW : on affiche sa couleur.', 'الزر المضغوط يقرأ LOW: نعرض لونه.']],
  df: [
    ['Fais passer la lampe d’une couleur à l’autre toute seule, toutes les 2 secondes.', 'اجعل المصباح ينتقل من لون إلى آخر وحده كل ثانيتين.', 'Dans loop(), une boucle for de 0 à 2 : afficher(i), puis delay(2000).', 'داخل loop() حلقة for من 0 إلى 2: ‏afficher(i) ثم delay(2000).'],
    ['Éteins la lampe quand on appuie sur les trois boutons à la fois.', 'أطفئ المصباح عند الضغط على الأزرار الثلاثة معاً.', 'Teste les trois digitalRead avec &&, puis mets les trois ledcWrite à 0.', 'اختبر digitalRead الثلاثة بـ &&، ثم اجعل ledcWrite الثلاثة 0.']],
  q: [['ledcWrite(R, 255) donne…', 'ledcWrite(R, 255) تعطي…', [['le rouge au maximum', 'الأحمر إلى الأقصى'], ['le rouge éteint', 'الأحمر مطفأً']], 0], ['À quoi sert la boule dépolie ?', 'ما دور الكرة شبه الشفّافة؟', [['Mélanger les trois lumières', 'مزج الأضواء الثلاثة'], ['Refroidir la LED', 'تبريد LED']], 0]]
});

change('M3-A09', 'l', /^Le module capteur associe une LDR et une résistance de 10 kΩ : sa sortie monte avec la lumière\.$/, 'La LDR et une résistance de 10 kΩ se partagent les 3,3 V : la tension entre les deux monte avec la lumière.');
L('M3-A09', {
  bb: 1, p: { ...PL, c: ['ldr', null, {}], rd: RS(10000), ...LED1('white') }, b: { e: 'j2', c: 'd20 d22', rd: 'c22 c26', ...T1 }, w: W(V33 + ' | e.GND2 -b3 k | +b16 a20 r | a26 -b21 k | a22 e.D34 y | ' + W1), cd: { e: 0 }, c: [LIGHT], r: ['V e.D34 e.GND'], s: [['e.D34', 'GPIO 34']], sv: 3.6, ss: 10,
  et: [['c', ['Photorésistance (LDR)', 'مقاومة ضوئية (LDR)'], ['Dans le noir, elle freine beaucoup. En pleine lumière, elle freine peu.', 'في الظلام تكبح كثيراً، وفي الضوء تكبح قليلاً.']], ['rd', ['Résistance de 10 kΩ', 'مقاومة 10 kΩ'], ['Elle partage les 3,3 V avec la LDR. La broche D34 mesure entre les deux.', 'تتقاسم 3,3 V مع المقاومة الضوئية. يقيس المنفذ D34 بينهما.']], ['l', ['LED blanche', 'مصباح أبيض'], ['C’est la lampe de table. Elle s’allume quand il fait sombre.', 'هو مصباح الطاولة. يشتعل عندما تظلم الغرفة.']], N.b('D34', 0, 'Elle donne un nombre de 0 (noir) à 4095 (très clair).', 'يعطي عدداً من 0 (ظلام) إلى 4095 (ضوء قوي).'), N.plus('bb.+b11')],
  sch: [{ div: ['3V3', 'ldr', 'D34', 'r:10 kΩ', 'GND'] }, SCH1],
  fin: ['La LDR et la résistance de 10 kΩ donnent la mesure. La broche D2 allume la lampe.', 'تعطي المقاومة الضوئية ومقاومة 10 kΩ القياس. والمنفذ D2 يشعل المصباح.'],
  a: { t: 'مصباح طاولة (حسّاس ضوء)', i: 'مصباح ليليّ يشتعل عندما تظلم الغرفة.', l: ['تتقاسم المقاومة الضوئية ومقاومة 10 kΩ جهد 3,3 V: يرتفع الجهد بينهما مع الضوء.', '<code dir="ltr">analogRead()</code> تعطي من 0 (ظلام) إلى 4095 (ضوء قوي).', 'نقارن بالعتبة مرّتين في الثانية.'], h: H('*قيم مفيدة:* مقاومة ضوئية {GL5528}، من {10} إلى {20 kΩ} في ضوء الغرفة، وحوالي {1 MΩ} في الظلام. تشتعل المصابيح الليلية تحت {10 lux} تقريباً.') },
  y: [['Baisse la lumière sous le seuil.', 'أنقص الضوء تحت العتبة.'], ['Mets SEUIL à 3000 : la lampe s’allume presque toujours.', 'اجعل SEUIL ‏3000: يشتعل المصباح في أغلب الأحيان.']],
  px: [
    [1, 'La mesure de la lumière arrive sur la broche 34.', 'قياس الضوء يصل إلى المنفذ 34.'],
    [3, 'Sous 1200, on considère qu’il fait sombre. À régler chez toi.', 'تحت 1200 نعتبر أن المكان مظلم. اضبطها حسب غرفتك.'],
    [11, 'Lit la lumière : un nombre de 0 à 4095.', 'يقرأ الضوء: عدد من 0 إلى 4095.'],
    [12, 'Écrit ce nombre dans le moniteur série, pour choisir le bon seuil.', 'يكتب هذا العدد في الشاشة التسلسلية لاختيار العتبة المناسبة.'],
    [13, 'Allume la lampe si la mesure est sous le seuil, l’éteint sinon.', 'يشعل المصباح إذا كان القياس تحت العتبة ويطفئه في غير ذلك.'],
    [14, 'Attend une demi-seconde avant la mesure suivante.', 'ينتظر نصف ثانية قبل القياس التالي.']],
  df: [
    ['Évite que la lampe clignote quand la lumière est juste au seuil.', 'امنع المصباح من الوميض عندما يكون الضوء عند العتبة بالضبط.', 'Prends deux seuils : allume sous 1200, éteins au-dessus de 1500.', 'استعمل عتبتين: أشعل تحت 1200 وأطفئ فوق 1500.'],
    ['Fais briller la lampe de plus en plus fort quand il fait plus sombre.', 'اجعل المصباح يضيء أقوى كلّما زاد الظلام.', 'Avec ledcAttach(LAMPE, 5000, 8), puis ledcWrite(LAMPE, map(lumiere, 0, 4095, 255, 0)).', 'استعمل ledcAttach(LAMPE, 5000, 8) ثم ledcWrite(LAMPE, map(lumiere, 0, 4095, 255, 0)).']],
  q: [['La lampe s’allume quand la mesure est…', 'يشتعل المصباح عندما يكون القياس…', [['sous le seuil', 'تحت العتبة'], ['au-dessus du seuil', 'فوق العتبة']], 0], ['delay(500) : combien de mesures par seconde ?', 'delay(500): كم قياساً في الثانية؟', ['2', '5', '500'], 0]]
});

L('M3-A10', {
  bb: 1, p: { ...PL, u: ['sonar', null, {}], o: ['oled', null, {}] }, b: { e: 'j2', u: 'a6 a7 a8 a9', o: 'a22 a23 a24 a25' }, w: W('e.3V3 c6 r | e.GND2 c9 k | e.D5 c7 y | c8 e.D18 g | e.3V3 d23 r | e.GND2 d22 k | e.D21 d25 g | e.D22 d24 b'), cd: { e: 0 }, c: [DIST],
  et: [['u', ['Capteur HC-SR04P', 'الحسّاس HC-SR04P'], ['Un œil envoie un son trop aigu pour toi. L’autre attend l’écho.', 'عين ترسل صوتاً حادّاً لا تسمعه. والأخرى تنتظر الصدى.']], ['o', ['Écran OLED', 'شاشة OLED'], ['128 points sur 64. Deux fils suffisent pour lui envoyer l’image.', '128 نقطة على 64. سلكان يكفيان لإرسال الصورة إليها.']], N.b('D21', 0, 'SDA : les données de l’écran.', 'SDA: بيانات الشاشة.'), N.b('3V3', '3V3', 'Elle alimente le capteur et l’écran en 3,3 V.', 'يغذّي الحسّاس والشاشة بـ 3,3 V.')],
  sch: [{ mod: ['HC-SR04P', 'HC-SR04P'], f: [['3V3', 'VCC', 'p'], ['D5', 'Trig', 'a'], ['D18', 'Echo', 'g'], ['GND', 'GND', 'n']] }, OLED],
  fin: ['Le capteur prend D5 et D18. L’écran prend D21 et D22. Les deux partagent 3V3 et GND.', 'يأخذ الحسّاس D5 وD18. وتأخذ الشاشة D21 وD22. ويتقاسمان 3V3 وGND.'],
  a: { t: 'مقياس مسافة بشاشة OLED', i: 'عرض المسافة بأرقام كبيرة مع شريط تقدّم.', l: ['HC-SR04<b>P</b> هي النسخة التي تعمل بـ 3,3 V.', 'نبضة من 10 µs على Trig. ‏<code dir="ltr">pulseIn()</code> تعطي 0 إذا لم يعد شيء خلال 30 ms. بالقسمة على 58 نحصل على cm.', 'شاشة OLED تعمل بـ I²C على المنفذين 21 و22 والعنوان 0x3C.', 'تُرسم الصورة في الذاكرة ثم تُرسل دفعة واحدة.'], h: H('*قيم مفيدة:* المدى من {2} إلى {400 cm}، بدقّة حوالي {3 mm}. الشاشة {0,96″}، ‏{128 × 64} نقطة.') },
  y: [['Rapproche l’obstacle et regarde la barre.', 'قرّب العائق وانظر إلى الشريط.'], ['Mets PLEINE_ECHELLE à 50.', 'اجعل PLEINE_ECHELLE ‏50.']],
  px: [
    [5, 'Trig envoie le son, Echo attend son retour.', 'Trig يرسل الصوت، وEcho ينتظر رجوعه.'],
    [7, 'Décrit l’écran : 128 points de large, 64 de haut.', 'يصف الشاشة: عرضها 128 نقطة وارتفاعها 64.'],
    [13, 'Mesure le temps d’aller et retour du son. Divisé par 58, il donne des centimètres.', 'يقيس زمن ذهاب الصوت ورجوعه. وبقسمته على 58 نحصل على السنتيمترات.'],
    [20, 'Allume l’écran, à l’adresse 0x3C.', 'يشغّل الشاشة على العنوان 0x3C.'],
    [31, 'Écrit la distance, ou deux tirets quand aucun écho ne revient.', 'يكتب المسافة، أو شرطتين عندما لا يرجع أي صدى.'],
    [33, 'Change la distance en longueur de barre, de 0 à 124 points.', 'يحوّل المسافة إلى طول الشريط، من 0 إلى 124 نقطة.'],
    [36, 'Envoie l’image finie à l’écran.', 'يرسل الصورة الجاهزة إلى الشاشة.']],
  df: [
    ['Affiche « STOP » quand l’obstacle est à moins de 10 cm.', 'اعرض «STOP» عندما يكون العائق أقرب من 10 cm.', 'Teste cm > 0 && cm < 10 avant d’écrire le nombre.', 'اختبر {cm > 0 && cm < 10} قبل كتابة العدد.'],
    ['Garde à l’écran la plus petite distance vue depuis le début.', 'أبقِ على الشاشة أصغر مسافة منذ البداية.', 'Crée long mini = 999 en haut, et remplace-la quand cm est plus petit et plus grand que 0.', 'أنشئ long mini = 999 في الأعلى، وعوّضها عندما يكون cm أصغر منها وأكبر من 0.']],
  q: [['Sur l’ESP32, SDA et SCL sont par défaut…', 'على ESP32، ‏SDA وSCL هما…', [['21 et 22', '21 و22'], ['2 et 4', '2 و4'], ['34 et 35', '34 و35']], 0], ['Si rien ne revient, l’écran affiche…', 'إذا لم يعد شيء تعرض الشاشة…', ['0 cm', '-- cm', '100 cm'], 1]]
});

L('M3-A11', {
  bb: 1, p: { ...PL, d: ['l9110', [8.0, 1.0], {}], m: ['motor', [13.4, -5.2], { wheel: 1 }] }, b: { e: 'j2' }, w: W('e.D18 d.ia y | e.D19 d.ib b | e.VIN d.vcc r | e.GND2 d.gnd k | d.ma m.+ o | d.mb m.- p'), cd: { e: 0 }, r: ['V m.+ m.-'], s: [['e.D18', 'A-IA'], ['e.D19', 'A-IB']], sv: 3.6, ss: 8,
  et: [['d', ['Pilote L9110S', 'المشغّل L9110S'], ['C’est un pont en H. Il donne au moteur le courant que la carte ne peut pas fournir, dans un sens ou dans l’autre.', 'هو جسر H. يعطي المحرّك التيار الذي لا تقدر عليه البطاقة، في هذا الاتجاه أو ذاك.']], ['m', ['Moteur et sa roue', 'المحرّك وعجلته'], ['Des engrenages ralentissent le moteur et lui donnent de la force.', 'مسنّنات تبطّئ المحرّك وتعطيه قوّة.']], N.b('D18', 0, 'Le PWM sur A-IA fait avancer la roue.', 'PWM على A-IA يجعل العجلة تتقدّم.'), N.b('D19', 0, 'Le PWM sur A-IB la fait reculer.', 'PWM على A-IB يجعلها ترجع.'), N.vin],
  sch: [{ mod: ['pilote L9110S', 'المشغّل L9110S'], s: 'M', f: [['D18', 'A-IA', 'a'], ['D19', 'A-IB', 'b'], ['VIN', 'VCC', 'p'], ['GND', 'GND', 'n']] }],
  fin: ['La carte donne les ordres au pilote. Le pilote donne le courant au moteur.', 'تعطي البطاقة الأوامر للمشغّل. ويعطي المشغّل التيار للمحرّك.'],
  a: { t: 'عجلة محرّكة (جسر H)', i: 'إدارة محرّك في الاتجاهين بسرعة قابلة للضبط.', l: ['ترانزستور واحد يدير المحرّك في اتجاه واحد. <b>جسر H</b> (أربعة قواطع) يعكس التيار.', 'PWM على الدخل A-IA يقدّم، وعلى A-IB يرجع.', '0 على الدخلين: يكبح المحرّك ويتوقّف. HIGH على الاثنين يوقفه أيضاً.', 'الروبوتات تغذّي محرّكاتها ببطارية لا بـ USB.'], h: H('*قيم مفيدة:* محرّك بمسنّنات {TT} من {3} إلى {6 V}، نسبة {1:48}، حوالي 200 دورة في الدقيقة بـ {5 V}. المشغّل {L9110S}: قناتان بـ {800 mA} لكل منهما.') },
  y: [['Mets VITESSE à 100, puis à 255.', 'اجعل VITESSE ‏100 ثم 255.'], ['Débranche le fil A-IB : la roue ne recule plus.', 'انزع سلك A-IB: لم تعد العجلة ترجع.']],
  px: [
    [1, 'La broche 18 commande la marche avant.', 'المنفذ 18 يتحكّم في التقدّم.'],
    [3, 'La vitesse, de 0 à 255. Ici, un peu plus des trois quarts.', 'السرعة من 0 إلى 255. هنا أكثر قليلاً من ثلاثة أرباع.'],
    [7, 'Prépare la broche : 1000 impulsions par seconde, réglables de 0 à 255.', 'يهيّئ المنفذ: 1000 نبضة في الثانية، قابلة للضبط من 0 إلى 255.'],
    [13, 'Pour avancer : la puissance sur A-IA, zéro sur A-IB.', 'للتقدّم: القدرة على A-IA وصفر على A-IB.'],
    [14, 'Pour reculer : l’inverse. Le signe moins rend le nombre positif.', 'للرجوع: العكس. علامة الناقص تجعل العدد موجباً.'],
    [18, 'Avance pendant 2 secondes.', 'يتقدّم مدّة ثانيتين.'],
    [19, 'S’arrête une demi-seconde avant de changer de sens.', 'يتوقّف نصف ثانية قبل تغيير الاتجاه.']],
  df: [
    ['Fais démarrer la roue en douceur, sans secousse.', 'اجعل العجلة تنطلق برفق دون هزّة.', 'Une boucle for de 0 à VITESSE : rouler(v), puis delay(10).', 'حلقة for من 0 إلى VITESSE: ‏rouler(v) ثم delay(10).'],
    ['Avance 3 secondes, recule 1 seconde, et recommence.', 'تقدّم 3 ثوانٍ، ارجع ثانية واحدة، ثم أعد.', 'Remplace les deux DUREE par 3000 et 1000.', 'عوّض DUREE مرّتين بـ 3000 و1000.']],
  q: [['Pour inverser le sens du moteur, il faut inverser…', 'لعكس اتجاه المحرّك يجب عكس…', [['le courant', 'التيار'], ['la carte', 'البطاقة'], ['la roue', 'العجلة']], 0], ['rouler(0) : la roue…', 'rouler(0): العجلة…', [['s’arrête', 'تتوقّف'], ['recule', 'ترجع']], 0]]
});

L('M3-A12', {
  bb: 1, p: { ...PL, f: ['laser', [11.4, -3.7], {}, 90], s: ['servo', [14.1, -2.7], { k: 'barrier', n: 5, tour: [[1.5, 2.4], [0.4, 5.6], [-2.6, 6.2], [-6.1, 5.6]] }] }, b: { e: 'j2' }, w: W('e.3V3 +b2 r | e.GND2 -b3 k | f.vcc +b25 r | f.gnd -b25 k | f.out e.D4 y | s.vcc e.VIN r | s.gnd -b24 n | s.sig e.D27 o'), cd: { e: 0 }, e: { car: -5 }, c: [env('car', -5, 5, '', ['Position de la voiture', 'موضع السيارة'], 0.1)], s: [['e.D4', 'GPIO 4']], sv: 3.6, ss: 12,
  et: [['f', ['Récepteur du laser', 'مستقبِل الليزر'], ['Le laser l’éclaire depuis l’autre côté de la route. Une voiture coupe le rayon : sa sortie passe à LOW.', 'يضيئه الليزر من الجهة الأخرى للطريق. تقطع سيارة الشعاع: ينتقل خرجه إلى LOW.']], ['s', ['Barrière', 'الحاجز'], ['Un petit servo lève le bras de 0° à 90°.', 'سيرفو صغير يرفع الذراع من 0° إلى 90°.']], N.b('D27', 0, 'Elle donne l’angle au servo.', 'يعطي الزاوية للسيرفو.'), N.vin, N.plus('bb.+b12')],
  sch: [{ mod: ['récepteur laser', 'مستقبِل الليزر'], f: [['D4', 'OUT', 'a'], ['3V3', 'VCC', 'p'], ['GND', 'GND', 'n']] }, SERVO('D27')],
  fin: ['Le récepteur surveille la route, le servo tient la barrière. Le servo prend ses 5 V sur VIN.', 'المستقبِل يراقب الطريق، والسيرفو يحمل الحاجز. يأخذ السيرفو 5 V من VIN.'],
  a: { t: 'حاجز بالليزر (سيرفو)', i: 'رفع حاجز عندما تقطع سيارة شعاع ليزر.', l: ['يضيء الليزر مستقبِلاً: خرجه HIGH ما دام الشعاع يصل، وLOW عندما تقطعه سيارة.', 'حلقة <code dir="ltr">for</code> ترفع الحاجز برفق درجة بعد درجة.', 'حلقة <code dir="ltr">while</code> تنتظر خروج السيارة من الشعاع، ثم مهلة قبل الإنزال.', 'في الحواجز الحقيقية شعاع ثانٍ تحت الذراع كي لا ينزل على سيارة متوقّفة.', '<b>لا تنظر أبداً إلى شعاع الليزر.</b>'], h: H('*قيم مفيدة:* ليزر {KY-008}، ‏{650 nm}، أقلّ من {5 mW} (*لا تنظر أبداً إلى الشعاع*). سيرفو {SG90} من {4,8} إلى {6 V}.|*المكتبة:* ‏{ESP32Servo}.') },
  y: [['Avance la voiture dans le faisceau, puis sors-la.', 'قدّم السيارة إلى الشعاع ثم أخرجها.'], ['Change MAINTIEN_MS à 4000.', 'غيّر MAINTIEN_MS إلى 4000.']],
  px: [
    [6, 'Attend 10 ms entre deux degrés : plus c’est grand, plus la barrière est lente.', 'ينتظر 10 ms بين درجة وأخرى: كلّما كبر الرقم كان الحاجز أبطأ.'],
    [14, 'Dit au servo quelle broche écouter.', 'يخبر السيرفو أي منفذ يتبع.'],
    [19, 'LOW : une voiture coupe le rayon.', 'LOW: سيارة تقطع الشعاع.'],
    [20, 'Compte une voiture de plus.', 'يزيد عدد السيارات بواحدة.'],
    [22, 'Lève la barrière degré par degré, de 0 à 90.', 'يرفع الحاجز درجة بعد درجة، من 0 إلى 90.'],
    [23, 'Reste ici tant que la voiture est dans le rayon.', 'يبقى هنا ما دامت السيارة في الشعاع.'],
    [24, 'Attend encore 1,5 seconde, pour la laisser passer.', 'ينتظر ثانية ونصفاً أخرى حتى تمرّ.']],
  df: [
    ['Garde la barrière levée 4 secondes.', 'أبقِ الحاجز مرفوعاً 4 ثوانٍ.', 'MAINTIEN_MS est en millièmes de seconde : 4000.', 'MAINTIEN_MS بأجزاء الألف من الثانية: 4000.'],
    ['Ferme le parking après 5 voitures.', 'أغلق الموقف بعد 5 سيارات.', 'Ne lève la barrière que si voitures est plus petit que 5. Sinon, écris « Complet ».', 'لا ترفع الحاجز إلا إذا كانت voitures أصغر من 5. وإلا فاكتب «Complet».']],
  q: [['Faisceau coupé : le récepteur donne…', 'الشعاع مقطوع: المستقبِل يعطي…', ['HIGH', 'LOW'], 1], ['Pourquoi attendre avant de redescendre ?', 'لماذا ننتظر قبل الإنزال؟', [['Pour laisser passer la voiture', 'لتمرّ السيارة'], ['Pour charger le laser', 'لشحن الليزر']], 0]]
});

L('M3-A13', {
  bb: 1, p: { ...PL, ...LED1('yellow'), ph: ['phone', [8.4, -2.8], { k: 'bt' }] }, b: { e: 'j2', ...T1 }, w: W(GND + ' | ' + W1), cd: { e: 0 }, ph: 'bt',
  et: [['ph', ['Téléphone', 'الهاتف'], ['Une application de terminal Bluetooth lui permet d’envoyer des mots à la carte.', 'تطبيق «طرفية Bluetooth» يرسل كلمات إلى البطاقة.']], ['e', ['ESP32', 'ESP32'], ['Son nom visible est Lampe-ESP32. Elle lit chaque mot reçu.', 'اسمها الظاهر Lampe-ESP32. تقرأ كل كلمة تصلها.']], ['l', ['LED', 'مصباح LED'], ['« on » l’allume, « off » l’éteint.', '«on» تشعله و«off» تطفئه.']], N.r],
  sch: [SCH1], fin: ['Le téléphone parle directement à la carte, sans réseau. La broche D2 allume la LED.', 'يتكلّم الهاتف مع البطاقة مباشرة دون شبكة. والمنفذ D2 يشعل المصباح.'],
  a: { t: 'التحدّث عبر Bluetooth', i: 'التحكّم في LED من تطبيق «طرفية Bluetooth» على الهاتف.', l: ['Bluetooth Classic بنمط المنفذ التسلسلي (SPP): لا حاجة إلى شبكة.', '<code dir="ltr">bt.begin("الاسم")</code> تعطي الاسم الذي يراه الهاتف.', 'نقرأ سطراً كاملاً بـ <code dir="ltr">readStringUntil()</code> ثم <code dir="ltr">trim()</code>.', '<b>Bluetooth Classic موجود فقط على ESP32 الأصلي</b> (ليس على C3 أو S3).'], h: H('*للتذكّر:* اختر على الهاتف تطبيقاً من نوع {Serial Bluetooth Terminal}. الأمران هما {on} و{off}.|*انتبه:* هواتف {iPhone} لا تقبل {Bluetooth Classic} مع هذا النوع من التطبيقات.') },
  y: [['Envoie « on », puis « off » depuis le téléphone.', 'أرسل «on» ثم «off» من الهاتف.'], ['Change le mot « on » en « allume » dans le programme, puis envoie-le.', 'غيّر كلمة «on» إلى «allume» في البرنامج ثم أرسلها.']],
  px: [
    [1, 'Ajoute les outils du Bluetooth.', 'يضيف أدوات Bluetooth.'],
    [8, 'Démarre le Bluetooth et choisit le nom que le téléphone verra.', 'يشغّل Bluetooth ويختار الاسم الذي سيراه الهاتف.'],
    [12, 'Y a-t-il un message qui attend ?', 'هل هناك رسالة تنتظر؟'],
    [13, 'Lit le message jusqu’à la fin de la ligne.', 'يقرأ الرسالة حتى آخر السطر.'],
    [14, 'Enlève les espaces au début et à la fin.', 'يحذف الفراغات في البداية والنهاية.'],
    [15, 'Si le mot est « on », allume la LED.', 'إذا كانت الكلمة «on» يشعل المصباح.'],
    [17, 'Répond au téléphone, pour qu’il sache que c’est fait.', 'يجيب الهاتف ليعرف أن الأمر نُفّذ.']],
  df: [
    ['Ajoute la commande « clignote » : cinq éclats.', 'أضف الأمر «clignote»: خمس ومضات.', 'Un if de plus, avec une boucle for de 0 à 4 : HIGH, delay(150), LOW, delay(150).', 'شرط if إضافي مع حلقة for من 0 إلى 4: ‏HIGH ثم delay(150) ثم LOW ثم delay(150).'],
    ['Réponds « inconnu » quand le mot n’existe pas.', 'أجب «inconnu» عندما تكون الكلمة غير معروفة.', 'Enchaîne avec else if, puis else, et envoie bt.println("inconnu").', 'استعمل else if ثم else، وأرسل bt.println("inconnu").']],
  q: [['Faut-il une box pour ce montage ?', 'هل نحتاج إلى جهاز Wi-Fi في هذا التركيب؟', [['Oui', 'نعم'], ['Non', 'لا']], 1], ['trim() sert à…', 'trim() تُستعمل…', [['enlever les espaces autour du mot', 'لحذف الفراغات حول الكلمة'], ['mettre en majuscules', 'للتحويل إلى أحرف كبيرة']], 0]]
});

L('M3-A14', {
  bb: 1, p: { e: ['esp32', [-4.6, 0], { tag: 'A' }], g: ['esp32', [4.6, 0], { tag: 'B' }] }, w: '', cd: { e: 0, g: 0 }, c: [{ k: 'boot', id: 'e', l: ['BOOT · carte A', 'BOOT · البطاقة A'] }, { k: 'boot', id: 'g', l: ['BOOT · carte B', 'BOOT · البطاقة B'] }],
  et: [['e', ['Carte A', 'البطاقة A'], ['Son bouton BOOT change la LED bleue de la carte B.', 'زر BOOT فيها يغيّر المصباح الأزرق في البطاقة B.']], ['g', ['Carte B', 'البطاقة B'], ['Elle a le même programme. Son bouton BOOT change la LED bleue de la carte A.', 'فيها البرنامج نفسه. زر BOOT فيها يغيّر المصباح الأزرق في البطاقة A.']]],
  a: { t: 'من بطاقة إلى بطاقة (ESP-NOW)', i: 'بطاقتا ESP32 تتحكّم كلّ منهما في الأخرى دون شبكة.', l: ['يرسل ESP-NOW رسائل مباشرة بين البطاقات في بضع أجزاء من الألف من الثانية.', '<code dir="ltr">WiFi.mode(WIFI_STA)</code> تشغّل الراديو دون الاتصال بشبكة.', 'العنوان FF:FF:FF:FF:FF:FF يعني كل البطاقات القريبة: <b>البرنامج نفسه</b> على البطاقتين.', 'زر BOOT (‏GPIO 0) على بطاقة يغيّر المصباح الأزرق على الأخرى.', 'تعرض دالة الاستقبال أيضاً قوّة الإشارة (RSSI).'], h: H('*قيم مفيدة:* المدى حوالي {200 m} في مكان مفتوح، والرسالة 250 بايت على الأكثر، وحتى 20 بطاقة شريكة.|لا يأتي تأكيد الاستلام إلا عند الإرسال إلى عنوان محدّد.') },
  y: [['Appuie sur BOOT de la carte A : la LED de la carte B change.', 'اضغط BOOT على البطاقة A: يتغيّر مصباح البطاقة B.'], ['Lis la force du signal dans le moniteur série.', 'اقرأ قوّة الإشارة في الشاشة التسلسلية.']],
  px: [
    [4, 'Six fois FF : l’adresse qui veut dire « tout le monde ».', 'ستّ مرّات FF: العنوان الذي يعني «الجميع».'],
    [5, 'Le bouton BOOT est relié à la broche 0.', 'زر BOOT موصول بالمنفذ 0.'],
    [11, 'Quand un message arrive, met la LED dans l’état reçu.', 'عندما تصل رسالة يضع المصباح في الحالة المستلَمة.'],
    [19, 'Allume la radio sans rejoindre de réseau.', 'يشغّل الراديو دون الدخول إلى أي شبكة.'],
    [23, 'Dit quelle fonction lancer à chaque message reçu.', 'يحدّد الدالة التي تعمل عند كل رسالة مستلَمة.'],
    [31, 'Réagit au moment où le bouton s’enfonce, une seule fois.', 'يتفاعل لحظة الضغط على الزر، مرّة واحدة فقط.'],
    [33, 'Envoie un seul octet : allumé ou éteint.', 'يرسل بايت واحداً: مشتعل أو مطفأ.']],
  df: [
    ['Fais clignoter la LED bleue trois fois à chaque message reçu.', 'اجعل المصباح الأزرق يومض ثلاث مرّات عند كل رسالة.', 'Dans reception(), mets une mémoire à 3. Fais les éclats dans loop() : une réception doit rester courte.', 'داخل reception() اجعل ذاكرة قيمتها 3، واصنع الومضات في loop(): يجب أن يبقى الاستقبال قصيراً.'],
    ['Envoie l’état du bouton sans arrêt : la LED suit ton doigt.', 'أرسل حالة الزر باستمرار: يتبع المصباح إصبعك.', 'Envoie appui à chaque changement, à l’appui et au relâchement : if (appui != avant).', 'أرسل appui عند كل تغيّر، عند الضغط وعند الرفع: ‏if (appui != avant).']],
  q: [['Le même programme va sur…', 'البرنامج نفسه يوضع على…', [['les deux cartes', 'البطاقتين'], ['une seule carte', 'بطاقة واحدة']], 0], ['ESP-NOW a besoin d’une box Wi-Fi.', 'يحتاج ESP-NOW إلى جهاز Wi-Fi.', [['Vrai', 'صحيح'], ['Faux', 'خطأ']], 1]]
});

FI['M3-A13'] = Object.assign({}, FI['M3-A13'], { h: '<p><b>Sur le téléphone :</b> une application comme Serial Bluetooth Terminal, sur Android. Les deux commandes sont « on » et « off ».</p><p><b>Attention :</b> un iPhone ne laisse pas ces applications utiliser le Bluetooth Classic.</p>' });

change('M3-A15', 'l', 'Le relais commute la phase du secteur ; le neutre va directement à la pompe.', 'Ici, le relais ouvre et ferme le fil + d’une pompe 12 V. Avec une pompe du secteur, il couperait la phase.');
L('M3-A15', {
  bb: 1, p: { ...PL, u: ['sonar', [8.6, 1.6], { jsn: 1, vers: [9.6, 5.5, -5.2] }], rl: ['relay', [10.2, -4.6], {}], t: ['tank', [16, -3.6], { relay: 'rl' }], ps: ['psu12', [15.4, 4.2], {}], ph: ['phone', [-8.4, -2.8], { k: 'web' }] }, b: { e: 'j2' },
  w: W('e.VIN rl.vcc r | e.GND rl.gnd k | e.D27 rl.in o | e.3V3 u.vcc r | e.GND2 u.gnd k | e.D18 u.trig y | u.echo e.D19 g | ps.+ rl.com r | rl.no t.+ y | t.- ps.- k'), cd: { e: 0 }, ph: 'web', e: { dist: 96 }, c: [env('use', 0, 100, '%', ['Robinet ouvert', 'فتح الحنفية'])],
  et: [['rl', ['Relais', 'المرحّل'], ['Un petit courant de la carte commande un contact. Ce contact ouvre ou ferme le circuit de la pompe.', 'تيار صغير من البطاقة يتحكّم في قاطع. وهذا القاطع يفتح دارة المضخّة أو يغلقها.']], ['t', ['Réservoir', 'الخزّان'], ['Anneau rouge : 25 %, la pompe démarre. Anneau vert : 90 %, elle s’arrête.', 'الحلقة الحمراء: 25 %، تنطلق المضخّة. الحلقة الخضراء: 90 %، تتوقّف.']], ['u', ['Sonde à ultrasons', 'مسبار بالموجات فوق الصوتية'], ['Sa tête est dans le couvercle. Elle mesure la distance jusqu’à l’eau.', 'رأسه في الغطاء. يقيس المسافة إلى الماء.']], ['ps', ['Alimentation 12 V', 'تغذية 12 V'], ['Elle alimente seulement la pompe, à travers le relais.', 'تغذّي المضخّة فقط، عبر المرحّل.']], ['ph', ['Téléphone', 'الهاتف'], ['Il montre le niveau de l’eau et l’état de la pompe.', 'يعرض مستوى الماء وحالة المضخّة.']]],
  sch: [{ mod: ['sonde JSN-SR04T', 'مسبار JSN-SR04T'], f: [['3V3', 'VCC', 'p'], ['D18', 'Trig', 'a'], ['D19', 'Echo', 'g'], ['GND', 'GND', 'n']] }, { mod: ['relais, côté carte', 'المرحّل، جهة البطاقة'], f: [['VIN', 'VCC', 'p'], ['D27', 'IN', 'a'], ['GND', 'GND', 'n']] }, { pile: '12 V', el: ['ct:COM – NO', 'lampe:pompe|مضخّة'] }],
  fin: ['Deux circuits séparés : la carte commande le relais, l’alimentation 12 V fait tourner la pompe.', 'دارتان منفصلتان: تتحكّم البطاقة في المرحّل، وتدير تغذية 12 V المضخّة.'],
  a: { t: 'مضخّة ماء آلية', i: 'ملء خزّان آلياً ومتابعة المستوى على الهاتف.', l: ['مسبار بالموجات فوق الصوتية في الغطاء يقيس المسافة إلى الماء، و<code dir="ltr">map()</code> تحوّلها إلى 0–100 %.', 'تشغيل عند العلامة السفلى وإيقاف عند العليا، وبينهما تحتفظ المضخّة بحالتها: هذا هو <b>التخلّف</b> (hystérésis) الذي يمنع التشغيل المتكرّر.', 'هنا يفتح المرحّل ويغلق السلك + لمضخّة 12 V. مع مضخّة تعمل بكهرباء البيت يقطع سلك الطور.', 'دون صدى تُعتبر القراءة «ممتلئ»: تبقى المضخّة متوقّفة (سلامة).', '<b>السلامة:</b> كهرباء الشبكة داخل علبة مغلقة ومؤرّضة فقط. تدرّب بمضخّة 12 V.'], h: H('*قيم مفيدة:* ملفّ المرحّل {5 V}، وتماسّاته {10 A / 250 V AC}. مضخّة {230 V AC} بقدرة {370 W} تسحب {1,6 A}. المسبار {JSN-SR04T} من {25} إلى {450 cm}.|بعض وحدات المرحّل تشتغل عند {LOW}.') },
  y: [['Ouvre le robinet : sous 25 %, la pompe démarre, jusqu’à 90 %.', 'افتح الحنفية: تحت 25 % تنطلق المضخّة حتى 90 %.'], ['Ouvre la page du réservoir sur le téléphone.', 'افتح صفحة الخزّان على الهاتف.']],
  px: [
    [6, 'Réservoir vide : l’eau est à 150 cm du capteur.', 'الخزّان فارغ: الماء على بعد 150 cm من الحسّاس.'],
    [8, 'La pompe démarre à 25 % et s’arrête à 90 %.', 'تنطلق المضخّة عند 25 % وتتوقّف عند 90 %.'],
    [17, 'Aucun écho : on préfère croire que c’est plein. Ainsi, rien ne déborde.', 'لا صدى: نفضّل أن نعتبره ممتلئاً. هكذا لا يفيض شيء.'],
    [18, 'Change la distance en pourcentage d’eau.', 'يحوّل المسافة إلى نسبة مئوية من الماء.'],
    [42, 'Trop bas : la pompe doit marcher.', 'منخفض جداً: يجب أن تعمل المضخّة.'],
    [43, 'Assez haut : elle s’arrête. Entre les deux, elle garde son état.', 'مرتفع بما يكفي: تتوقّف. وبينهما تحتفظ بحالتها.'],
    [45, 'Donne l’ordre au relais.', 'يعطي الأمر للمرحّل.']],
  df: [
    ['Ajoute une protection : la pompe s’arrête après 60 secondes de marche, même si le niveau reste bas.', 'أضف حماية: تتوقّف المضخّة بعد 60 ثانية من التشغيل حتى لو بقي المستوى منخفضاً.', 'Note millis() quand la pompe démarre. Compare à chaque tour.', 'سجّل millis() عندما تنطلق المضخّة، وقارن في كل دورة.'],
    ['Affiche « Presque vide » sur la page quand le niveau passe sous 30 %.', 'اعرض «Presque vide» في الصفحة عندما ينزل المستوى تحت 30 %.', 'Dans page(), ajoute un paragraphe à html si niveau < 30.', 'داخل page() أضف فقرة إلى html إذا كان {niveau < 30}.']],
  q: [['Entre 25 % et 90 %, la pompe…', 'بين 25 % و90 %، المضخّة…', [['garde son état', 'تحتفظ بحالتها'], ['est toujours arrêtée', 'متوقّفة دائماً'], ['est toujours en marche', 'تعمل دائماً']], 0], ['Si le capteur ne répond pas, la pompe…', 'إذا لم يجب الحسّاس فإن المضخّة…', [['reste arrêtée', 'تبقى متوقّفة'], ['tourne à fond', 'تعمل بأقصى سرعة']], 0]]
});

L('M3-A16', {
  bb: 1, p: { ...PL, z: ['buzzer', null, {}], k: ['keypad', [-9.4, 1.6], {}], s: ['servo', [8.4, 0.6], { k: 'safe' }] }, b: { e: 'j2', z: 'e21 e24' },
  w: W('k.r1 e.D13 b | k.r2 e.D14 b | k.r3 e.D27 b | k.r4 e.D33 b | k.c1 e.D4 y | k.c2 e.D2 y | k.c3 e.D15 y | s.sig e.D26 o | s.vcc e.VIN r | s.gnd e.GND n | e.D18 a21 p | a24 -b20 k | ' + GND), cd: { e: 0 }, snd: 1,
  c: [{ k: 'keys', id: 'k', n: 12, pad: 1, v: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(x => [x, x]), l: ['Clavier', 'لوحة الأرقام'] }],
  et: [['k', ['Clavier 3 × 4', 'لوحة أرقام 3 × 4'], ['Douze touches et sept fils : un fil par colonne, un fil par rangée.', '12 مفتاحاً و7 أسلاك: سلك لكل عمود وسلك لكل صفّ.']], ['s', ['Coffre', 'الخزنة'], ['Le servo tourne le loquet de 0° à 90°, et la porte s’ouvre.', 'يدير السيرفو المزلاج من 0° إلى 90° فينفتح الباب.']], ['z', ['Buzzer', 'الطنّان'], ['Un clic à chaque touche, un son grave si le code est faux.', 'نقرة عند كل مفتاح، وصوت غليظ إذا كان الرمز خاطئاً.']], N.vin, N.moins('bb.-b14')],
  sch: [{ mod: ['clavier 3 × 4', 'لوحة أرقام'], f: [['D4, D2, D15', ['colonnes', 'الأعمدة'], 'a'], ['D13, D14', ['rangées 1, 2', 'الصفّان 1 و2'], 'b'], ['D27, D33', ['rangées 3, 4', 'الصفّان 3 و4'], 'b']] }, SERVO('D26', ['servo du loquet', 'سيرفو المزلاج']), { de: 'D18', el: ['bz'], a: 'GND' }],
  fin: ['Sept fils pour le clavier, trois pour le servo, deux pour le buzzer. Le code est 2 5 8 0.', 'سبعة أسلاك للوحة الأرقام، وثلاثة للسيرفو، واثنان للطنّان. الرمز هو 2 5 8 0.'],
  a: { t: 'قفل برمز (لوحة أرقام)', i: 'خزنة تفتح بالرمز الصحيح.', l: ['لوحة 3 × 4 شبكة: يضع ESP32 عموداً على LOW في كل مرّة ويقرأ الصفوف. ‏7 أسلاك لـ 12 مفتاحاً.', 'تتجمّع الأرقام، و<code dir="ltr">*</code> تمسح و<code dir="ltr">#</code> تؤكّد.', 'رمز صحيح: يدير السيرفو المزلاج من 0° إلى 90° ثم يعود.', 'رمز خاطئ: صوت غليظ. عند الخطأ الثالث إنذار طويل ثم إعادة الحساب.', 'المنافذ 34–39 لا تصلح (دون مقاومة رفع).'], h: H('*المكتبات:* ‏{Keypad} ‏({Mark Stanley, Alexander Brevig}) و{ESP32Servo}.') },
  y: [['Tape 2 5 8 0 puis #.', 'اكتب 2 5 8 0 ثم #.'], ['Change CODE dans le programme et essaie le tien.', 'غيّر CODE في البرنامج وجرّب رمزك.']],
  px: [
    [5, 'La place des touches, rangée par rangée.', 'مكان المفاتيح صفّاً بعد صفّ.'],
    [7, 'Les broches des quatre rangées.', 'منافذ الصفوف الأربعة.'],
    [11, 'Le code secret. Choisis le tien.', 'الرمز السرّي. اختر رمزك.'],
    [24, 'Demande quelle touche vient d’être appuyée.', 'يسأل أي مفتاح ضُغط الآن.'],
    [31, 'Un chiffre : il s’ajoute à ce que tu as déjà tapé.', 'رقم: يُضاف إلى ما كتبته من قبل.'],
    [32, 'Touche # : compare ce que tu as tapé avec le code.', 'المفتاح #: يقارن ما كتبته بالرمز.'],
    [34, 'C’est bon : le servo tourne le loquet.', 'صحيح: يدير السيرفو المزلاج.'],
    [40, 'C’est faux : un son grave, plus long à la troisième erreur.', 'خطأ: صوت غليظ، أطول عند الخطأ الثالث.']],
  df: [
    ['Efface la saisie si personne n’appuie pendant 5 secondes.', 'امسح ما كُتب إذا لم يضغط أحد مدّة 5 ثوانٍ.', 'Note millis() à chaque touche. Au début de loop(), compare et vide saisie.', 'سجّل millis() عند كل مفتاح. في بداية loop() قارن ثم أفرغ saisie.'],
    ['Joue une petite mélodie quand le coffre s’ouvre.', 'شغّل لحناً قصيراً عندما تنفتح الخزنة.', 'Trois tone() courts avant delay(OUVERT_MS), avec un delay(120) entre chacun.', 'ثلاث مرّات tone() قصيرة قبل delay(OUVERT_MS)، مع delay(120) بينها.']],
  q: [['Combien de fils pour lire 12 touches ?', 'كم سلكاً لقراءة 12 مفتاحاً؟', ['7', '12', '24'], 0], ['La touche * sert à…', 'المفتاح * يُستعمل…', [['effacer', 'للمسح'], ['valider', 'للتأكيد']], 0]]
});

L('M3-A17', {
  bb: 1, p: { ...PL, rg: RS(10000), rd: RS(10000), g: ['ldr', [7.4, 1.4], { side: -1, servo: 's', de: [3.4, 3.6, -3.6], tag: ['Gauche', 'يسار'] }], d: ['ldr', [8.7, 1.4], { side: 1, servo: 's', de: [2.9, 3.6, -3.6], tag: ['Droit', 'يمين'] }], s: ['servo', [11.2, -4.6], { k: 'panel', a0: 90 }], su: ['sun', [11.2, -4.6], {}] }, b: { e: 'j2', rg: 'a20 -b16', rd: 'a26 -b21' },
  w: W('e.3V3 +b2 r | e.GND2 -b3 k | g.a +b19 r | g.b b20 o | e20 e.D15 y | d.a +b24 r | d.b b26 p | e26 e.D4 b | s.sig e.D13 o | s.vcc e.VIN r | s.gnd -b25 n'), cd: { e: 0 }, c: [env('sun', 30, 150, '°', ['Position du soleil', 'موضع الشمس'])], s: [['e.D15', 'G'], ['e.D4', 'D']], sv: 3.6, ss: 8,
  et: [['s', ['Panneau et ses deux yeux', 'اللوح وعيناه'], ['Une petite cloison sépare deux photorésistances. De biais, l’une passe à l’ombre.', 'حاجز صغير يفصل بين مقاومتين ضوئيتين. عندما يأتي الضوء من الجانب تقع إحداهما في الظلّ.']], ['g', ['Fils du capteur gauche', 'سلكا الحسّاس الأيسر'], ['Un fil va à 3,3 V, l’autre à la mesure.', 'سلك يذهب إلى 3,3 V والآخر إلى القياس.']], ['rg', ['10 kΩ du capteur gauche', '10 kΩ للحسّاس الأيسر'], ['Elle partage les 3,3 V avec la photorésistance de gauche.', 'تتقاسم 3,3 V مع المقاومة الضوئية اليسرى.']], ['rd', ['10 kΩ du capteur droit', '10 kΩ للحسّاس الأيمن'], ['Elle partage les 3,3 V avec la photorésistance de droite.', 'تتقاسم 3,3 V مع المقاومة الضوئية اليمنى.']], N.vin],
  sch: [{ div: ['3V3', 'ldr:LDR gauche|LDR اليسرى', 'D15', 'r:10 kΩ', 'GND'] }, { div: ['3V3', 'ldr:LDR droite|LDR اليمنى', 'D4', 'r:10 kΩ', 'GND'] }, SERVO('D13')],
  fin: ['Deux mesures de lumière entrent, un angle sort. Le panneau cherche l’endroit où elles sont égales.', 'يدخل قياسان للضوء وتخرج زاوية. يبحث اللوح عن المكان الذي يتساويان فيه.'],
  a: { t: 'متتبّع الشمس', i: 'لوح يتوجّه نحو الضوء.', l: ['حسّاسا ضوء يفصلهما حاجز صغير: أمام الضوء القياسان متساويان، ومن الجانب يقع أحدهما في الظلّ.', 'نقارن بينهما وندير درجة واحدة نحو الجانب الأكثر ضوءاً: <b>حلقة تغذية راجعة</b>.', '<b>منطقة ميتة</b> تمنع اللوح من الارتجاف.', 'المنفذان 15 و4 على ADC2: يعملان ما دام Wi-Fi مطفأً.'], h: H('*قيم مفيدة:* مقاومتان ضوئيتان مع {10 kΩ} لكل واحدة، وسيرفو {SG90} من {30°} إلى {150°}.') },
  y: [['Déplace le soleil : le panneau le suit.', 'حرّك الشمس: يتبعها اللوح.'], ['Mets ZONE_MORTE à 900 : le panneau devient paresseux.', 'اجعل ZONE_MORTE ‏900: يصبح اللوح كسولاً.']],
  px: [
    [5, 'En dessous de 60 d’écart, on ne bouge pas : c’est la zone morte.', 'إذا كان الفرق أقلّ من 60 لا نتحرّك: هذه هي المنطقة الميتة.'],
    [7, 'Le panneau commence au milieu, à 90°.', 'يبدأ اللوح من الوسط، عند 90°.'],
    [17, 'Lit la lumière du côté gauche.', 'يقرأ الضوء من الجهة اليسرى.'],
    [19, 'Compare les deux côtés. Positif : plus clair à droite.', 'يقارن بين الجهتين. موجب: الضوء أقوى على اليمين.'],
    [21, 'Tourne d’un degré vers la droite, sans dépasser 150°.', 'يدور درجة واحدة نحو اليمين دون أن يتجاوز 150°.'],
    [23, 'Donne le nouvel angle au servo.', 'يعطي الزاوية الجديدة للسيرفو.'],
    [29, 'Attend 20 ms : le panneau fait au plus 50 degrés par seconde.', 'ينتظر 20 ms: يتحرّك اللوح 50 درجة في الثانية على الأكثر.']],
  df: [
    ['Quand il fait nuit, ramène le panneau à gauche pour attendre le matin.', 'عندما يحلّ الليل أعد اللوح إلى اليسار لينتظر الصباح.', 'Il fait nuit si g et d sont tous les deux petits : if (g < 300 && d < 300) angle = 30.', 'يكون الليل إذا كان g وd صغيرين معاً: ‏if (g < 300 && d < 300) angle = 30.'],
    ['Va plus vite quand l’écart est grand.', 'أسرع عندما يكون الفرق كبيراً.', 'Remplace angle++ par angle += ecart > 600 ? 3 : 1.', 'عوّض angle++ بـ {angle += ecart > 600 ? 3 : 1}.']],
  q: [['Les deux capteurs donnent la même valeur : le panneau…', 'الحسّاسان يعطيان القيمة نفسها: اللوح…', [['ne bouge pas', 'لا يتحرّك'], ['tourne à droite', 'يدور يميناً']], 0], ['La zone morte évite…', 'المنطقة الميتة تمنع…', [['les tremblements', 'الارتجاف'], ['la pluie', 'المطر']], 0]]
});

L('M3-A18', {
  bb: 1, p: { ...PL, o: ['oled', null, {}], u: ['sonar', [8.2, 2.6], { servo: 's', ghost: 1, vers: [4.4, 7.1, -1.6] }], s: ['servo', [12.6, 1.0], { k: 'radar', a0: 90 }] }, b: { e: 'j2', o: 'a22 a23 a24 a25' },
  w: W('e.D15 u.trig y | u.echo e.D4 g | u.vcc e.3V3 r | u.gnd e.GND2 k | e.3V3 d23 r | e.GND2 d22 k | e.D21 d25 g | e.D22 d24 b | s.sig e.D13 o | s.vcc e.VIN r | s.gnd e.GND n'), cd: { e: 0 }, e: { objs: [{ a: 55, d: 45, w: 9 }, { a: 120, d: 75, w: 11 }] },
  c: [{ k: 'obj', i: 0, f: 'a', min: 25, max: 155, u: '°', l: ['Objet 1 : angle', 'الجسم 1: الزاوية'] }, { k: 'obj', i: 0, f: 'd', min: 15, max: 110, u: 'cm', l: ['Objet 1 : distance', 'الجسم 1: المسافة'] }],
  et: [['s', ['Capteur sur son servo', 'الحسّاس فوق السيرفو'], ['Le servo tourne d’un degré, le capteur mesure, et ainsi de suite.', 'يدور السيرفو درجة واحدة، ثم يقيس الحسّاس، وهكذا.']], ['o', ['Écran radar', 'شاشة الرادار'], ['Chaque écho devient un point. Le trait montre où regarde le capteur.', 'كل صدى يصبح نقطة. والخطّ يبيّن إلى أين ينظر الحسّاس.']], ['u', ['Fils du capteur', 'أسلاك الحسّاس'], ['Garde-les longs : le capteur doit pouvoir tourner.', 'اتركها طويلة: يجب أن يستطيع الحسّاس الدوران.']], N.b('D13', 0, 'Elle donne l’angle au servo.', 'يعطي الزاوية للسيرفو.'), N.vin],
  sch: [{ mod: ['HC-SR04P', 'HC-SR04P'], f: [['3V3', 'VCC', 'p'], ['D15', 'Trig', 'a'], ['D4', 'Echo', 'g'], ['GND', 'GND', 'n']] }, SERVO('D13', ['servo tourelle', 'سيرفو البرج']), OLED],
  fin: ['Le servo oriente le capteur, la carte calcule, l’écran dessine.', 'السيرفو يوجّه الحسّاس، والبطاقة تحسب، والشاشة ترسم.'],
  a: { t: 'رادار بالموجات فوق الصوتية', i: 'المسح بحسّاس على سيرفو ورسم الصدى على OLED.', l: ['ندير السيرفو درجة بعد درجة (20 إلى 160°) ونقيس ونحفظ كل مسافة في جدول حسب الزاوية.', '<code dir="ltr">cos</code> و<code dir="ltr">sin</code> تحوّلان (الزاوية، المسافة) إلى (x، y) لوضع نقطة على الشاشة.', 'بعد كل مسح نعرض أقرب جسم.', 'الكرة تعطي قياسات أقلّ استقراراً من علبة الكرتون.'], h: H('*قيم مفيدة:* حسّاس {HC-SR04P} بـ {3,3 V}، وحزمته حوالي {15°}. سيرفو {SG90}. شاشة {SH1106} ‏{1,3″}، ‏{128 × 64} نقطة.|*المكتبات:* ‏{ESP32Servo} و{Adafruit SH110X}.') },
  y: [['Laisse le radar balayer, puis lis l’objet le plus proche.', 'دع الرادار يمسح ثم اقرأ أقرب جسم.'], ['Éloigne l’objet au-delà de 100 cm : il disparaît.', 'أبعد الجسم أكثر من 100 cm: يختفي.']],
  px: [
    [9, 'Une case de mémoire pour chaque angle, de 0 à 180.', 'خانة في الذاكرة لكل زاوية، من 0 إلى 180.'],
    [18, 'Dessine le grand demi-cercle du radar : 100 cm.', 'يرسم نصف الدائرة الكبير للرادار: 100 cm.'],
    [21, 'Trace le trait qui montre la direction du capteur.', 'يرسم الخطّ الذي يبيّن اتجاه الحسّاس.'],
    [25, 'Place un point : l’angle et la distance deviennent une place sur l’écran.', 'يضع نقطة: تتحوّل الزاوية والمسافة إلى مكان على الشاشة.'],
    [32, 'Tourne le capteur vers l’angle a.', 'يدير الحسّاس نحو الزاوية a.'],
    [34, 'Mesure, puis range la distance dans la case de cet angle.', 'يقيس ثم يضع المسافة في خانة هذه الزاوية.'],
    [55, 'Balaye de 20° à 160°, un degré à la fois.', 'يمسح من 20° إلى 160°، درجة في كل مرّة.']],
  df: [
    ['Balaye deux fois plus vite.', 'امسح أسرع بمرّتين.', 'Avance de 2 degrés à chaque pas : a += 2 dans les deux boucles for.', 'تقدّم درجتين في كل خطوة: ‏a += 2 في حلقتي for.'],
    ['Écris une alerte quand un objet arrive à moins de 20 cm.', 'اكتب تنبيهاً عندما يقترب جسم إلى أقلّ من 20 cm.', 'Dans viser(), teste vu[a] > 0 && vu[a] < 20 après la mesure.', 'داخل viser() اختبر {vu[a] > 0 && vu[a] < 20} بعد القياس.']],
  q: [['cos et sin servent à…', 'cos وsin تُستعملان…', [['placer le point à l’écran', 'لوضع النقطة على الشاشة'], ['mesurer le son', 'لقياس الصوت']], 0], ['Le tableau vu[] est rangé par…', 'الجدول vu[] مرتّب حسب…', [['angle', 'الزاوية'], ['couleur', 'اللون'], ['date', 'التاريخ']], 0]]
});

L('M3-A19', {
  bb: 1, p: { ...PL, d: ['a4988', null, {}], cp: ['cap', null, { c: 100e-6 }], k: ['keys', null, { n: 3, cols: ['#E23B3B', '#1D8A4B', '#1456A6'] }], ps: ['psu12', [9.9, -6.4], {}], mg: ['magnet', [8.4, 1.6], {}], ax: ['axis', [1.4, -14.6], { drv: 'd', mag: 'mg' }] }, b: { e: 'j2', d: 'D20', cp: 'J20 J21', k: 'e21 e19 e22 e25' },
  w: W('e.3V3 +H1 r | e.GND -H2 k | e.GND2 -b2 k | A24 A25 w | e.D19 A26 y | e.D18 A27 b | J26 +H22 r | J27 -H23 k | ps.+ H20 r | ps.- H21 k | ax.2b J22 k | ax.2a J23 g | ax.1a J24 r | ax.1b J25 b | ax.end e.D22 g | ax.gnd -H20 k | mg.vcc +H25 r | mg.gnd -H25 k | mg.sig e.D23 p | e.D25 i19 r | e.D26 i22 g | e.D27 i25 b'), cd: { e: 0 },
  c: [{ k: 'keys', id: 'k', n: 3, v: [['Bac 1', 'الصندوق 1'], ['Bac 2', 'الصندوق 2'], ['Bac 3', 'الصندوق 3']], l: ['Choisir le bac', 'اختر الصندوق'] }],
  et: [['d', ['Pilote A4988', 'المشغّل A4988'], ['Une impulsion sur STEP : le moteur fait un pas. DIR choisit le sens.', 'نبضة على STEP: يخطو المحرّك خطوة واحدة. وDIR يختار الاتجاه.']], ['cp', ['Condensateur 100 µF', 'مكثّف 100 µF'], ['Il protège le pilote des pics de tension du 12 V.', 'يحمي المشغّل من قفزات جهد 12 V.']], ['ax', ['Moteur pas à pas et sa vis', 'محرّك خطوي وبرغيه'], ['La vis change la rotation en déplacement : 25 pas par millimètre.', 'يحوّل البرغي الدوران إلى حركة: 25 خطوة لكل مليمتر.']], ['mg', ['Module électroaimant', 'وحدة المغناطيس الكهربائي'], ['La broche D23 allume ou coupe l’aimant.', 'يشغّل المنفذ D23 المغناطيس أو يطفئه.']], ['k', ['Trois boutons', 'ثلاثة أزرار'], ['Un bouton par bac.', 'زر لكل صندوق.']], ['ps', ['Alimentation 12 V', 'تغذية 12 V'], ['Elle nourrit le moteur. La carte n’en serait pas capable.', 'تغذّي المحرّك. لا تقدر البطاقة على ذلك.']]],
  sch: [{ mod: ['pilote A4988', 'المشغّل A4988'], s: 'M', f: [['D19', 'STEP', 'a'], ['D18', 'DIR', 'b'], ['3V3', 'VDD', 'p'], ['GND', 'GND', 'n']] }, { mod: ['module aimant', 'وحدة المغناطيس'], f: [['D23', 'SIG', 'g'], ['3V3', 'VCC', 'p'], ['GND', 'GND', 'n']] }, { de: 'D22', el: ['ct:fin de course|نهاية الشوط'], a: 'GND' }, { de: 'D25', el: ['b:bac 1|صندوق 1'], a: 'GND' }, { de: 'D26', el: ['b:bac 2|صندوق 2'], a: 'GND' }, { de: 'D27', el: ['b:bac 3|صندوق 3'], a: 'GND' }],
  fin: ['C’est le plus grand montage du module : la carte donne les ordres, le pilote et le 12 V font bouger l’axe.', 'هذا أكبر تركيب في الوحدة: تعطي البطاقة الأوامر، ويحرّك المشغّل و12 V المحور.'],
  a: { t: 'الأخذ والوضع (محرّك خطوي)', i: 'محور خطّي مثل آلات CNC ينقل كريات فولاذية بمغناطيس كهربائي.', l: ['محرّك NEMA 17 ‏200 خطوة للدورة، والبرغي يتقدّم 8 mm للدورة، أي <b>25 خطوة لكل mm</b>.', 'عند التشغيل لا يعرف المحرّك أين هو: نرجع ببطء حتى <b>قاطع نهاية الشوط</b> الذي يصبح الصفر.', 'AccelStepper تدير التسارع والسرعة والتباطؤ.', 'A4988 تحوّل كل نبضة STEP إلى تيارات في الملفّات (12 V). ومكثّف 100 µF يمتصّ القفزات.', 'SIG على HIGH = المغناطيس يعمل.'], h: H('*قيم مفيدة:* محرّك {NEMA 17}، برغي {T8}، مشغّل {A4988} بخطوات كاملة، شوط {106 mm}، تغذية {12 V 2 A}. الأخذ عند {10 mm}، والصناديق عند {44} و{74} و{104 mm}.|*المكتبة:* ‏{AccelStepper}.') },
  y: [['Attends la prise d’origine, puis choisis un bac.', 'انتظر إيجاد نقطة الأصل ثم اختر صندوقاً.'], ['Débranche le 12 V : le chariot ne bouge plus.', 'انزع 12 V: لا تتحرّك العربة.']],
  px: [
    [7, '200 pas par tour, 8 mm par tour : 25 pas pour un millimètre.', '200 خطوة في الدورة و8 mm في الدورة: 25 خطوة لكل مليمتر.'],
    [9, 'La place des trois bacs, en millimètres.', 'أماكن الصناديق الثلاثة بالمليمتر.'],
    [13, 'Va à la place demandée, en accélérant puis en freinant.', 'يذهب إلى المكان المطلوب، يتسارع ثم يتباطأ.'],
    [18, 'Recule doucement jusqu’à toucher le fin de course.', 'يرجع ببطء حتى يلمس قاطع نهاية الشوط.'],
    [19, 'Cette place devient le zéro.', 'يصبح هذا المكان هو الصفر.'],
    [37, 'Allume l’aimant : il attrape la bille.', 'يشغّل المغناطيس: يمسك الكرية.'],
    [39, 'Va au-dessus du bac choisi.', 'يذهب فوق الصندوق المختار.'],
    [40, 'Coupe l’aimant : la bille tombe dans le bac.', 'يطفئ المغناطيس: تسقط الكرية في الصندوق.']],
  df: [
    ['Remplis les trois bacs l’un après l’autre, avec un seul appui.', 'املأ الصناديق الثلاثة الواحد بعد الآخر بضغطة واحدة.', 'Mets les actions d’un bac dans une fonction livrer(i), puis appelle-la avec 0, 1 et 2.', 'ضع أعمال الصندوق في دالة livrer(i)، ثم نادها بـ 0 و1 و2.'],
    ['Compte les billes de chaque bac et écris le total.', 'عُدّ الكريات في كل صندوق واكتب المجموع.', 'Un tableau int billes[3], avec billes[i]++ après chaque dépôt.', 'جدول int billes[3]، مع billes[i]++ بعد كل وضع.']],
  q: [['Pour avancer de 10 mm, il faut…', 'للتقدّم 10 mm يلزم…', [['25 pas', '25 خطوة'], ['250 pas', '250 خطوة'], ['2500 pas', '2500 خطوة']], 1], ['Le fin de course donne…', 'قاطع نهاية الشوط يعطي…', [['la position zéro', 'موضع الصفر'], ['la vitesse', 'السرعة']], 0]]
});
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

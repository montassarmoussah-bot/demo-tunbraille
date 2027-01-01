/* Hub STEM4ALL · module 4 · Laboratoire robotique · 11 activités, chacune avec sa vraie carte et sa plaque d'essai · by TunBraille · Project STEM4ALL
   Format : voir m1.js et m2.js. Les cartes étroites (Nano, Blue Pill, Pico, NodeMCU) sont piquées dans la plaque :
   b: { n: 'c5' } donne le trou de leur première broche, et un fil « n.D2 » prend un trou libre à côté de cette broche. */
(function (root) {
const HUB = root.HUB, L = HUB.lesson, FI = root.HUB_FICHES = root.HUB_FICHES || {}, { env, DIST, LIGHT, W, H } = HUB;
const UNO = ['uno', [0, 0], {}], BB = ['bb', [0.5, -7.5], {}], B0 = ['bb', [0, 0], {}], RS = r => ['res', null, { r }], LED = c => ['led', null, { c }], POT = { k: 'rng', id: 'p1', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Potentiomètre', 'المقاومة المتغيّرة'] };
const PRESS = { k: 'btn', id: 's', l: ['Appuyer sur le bouton', 'اضغط الزر'] };
/* les textes français viennent des fiches ; ceux qui parlaient de modules tout faits sont repris ici */
const fiche = (id, h, l) => { const f = FI[id]; if (!f) return; const o = { h }; if (l) o.l = f.l.map((q, i) => l[i] || q); FI[id] = Object.assign({}, f, o); };
const pieces = (p, suite) => `<p><b>Pièces :</b> ${p}.</p>${suite || ''}`;
const N = {
  r: ['r', ['Résistance 220 Ω', 'مقاومة 220 Ω'], ['Elle limite le courant pour protéger la LED.', 'تحدّ من التيار لتحمي مصباح LED.']],
  rd: ['rd', ['Résistance 10 kΩ', 'مقاومة 10 kΩ'], ['Bouton relâché, elle tient la broche à 0 V. C’est la résistance de rappel.', 'والزر غير مضغوط تثبّت المنفذ على 0 V. هذه مقاومة السحب.']],
  moins: e => [e, ['Rail −', 'خطّ −'], ['Tous ses trous sont reliés à GND.', 'كل ثقوبه موصولة بـ GND.']],
  plus: (e, v) => [e, ['Rail +', 'خطّ +'], [`Tous ses trous sont reliés à ${v}.`, `كل ثقوبه موصولة بـ ${v}.`]]
};
const SCHL = (b, c) => ({ de: b, el: ['r:220 Ω', c ? 'led:' + c : 'led'], a: 'GND' });

fiche('M4-A01', pieces('Arduino Uno, plaque d’essai, LED rouge, résistance de 220 Ω', '<p><b>À observer :</b> la LED « L » de l’Uno clignote en même temps.</p>'));
L('M4-A01', {
  bb: 1, p: { uno: UNO, bb: BB, r: RS(220), l: LED('red') }, b: { r: 'e15 e11', l: 'd11 d10' }, w: W('uno.D13 a15 o | a10 uno.GND2 k'), cd: { uno: 0 }, r: ['I l'], s: [['uno.D13', 'D13']], sv: 5.5, ss: 4,
  et: [['uno.D13', ['Broche 13', 'المنفذ 13'], ['Elle passe de 0 V à 5 V, toutes les demi-secondes.', 'ينتقل من 0 V إلى 5 V كل نصف ثانية.']], N.r, ['l', ['LED rouge', 'مصباح أحمر'], ['Sa patte longue reçoit le courant de la résistance.', 'ساقه الطويلة تستقبل التيار القادم من المقاومة.']], ['uno.GND2', ['GND', 'GND'], ['Le courant revient à la carte : la boucle est fermée.', 'يعود التيار إلى البطاقة: الحلقة مغلقة.']]],
  sch: [SCHL('13')], fin: ['Une seule boucle : broche 13, résistance, LED, GND.', 'حلقة واحدة: المنفذ 13، المقاومة، المصباح، GND.'],
  a: { t: 'مرحباً LED', i: 'وميض LED بـ Arduino Uno.', l: ['ينتقل المنفذ الرقمي بين 0 V و5 V.', 'لا يوجد تيار إلا في حلقة مغلقة.', 'يحتاج LED دائماً إلى مقاومة. هنا 220 Ω على اللوحة.', '<code dir="ltr">delay(500)</code> = نصف ثانية.'], h: H('*القطع:* ‏{Arduino Uno}، لوحة تجارب، مصباح أحمر، مقاومة {220 Ω}.|*لاحظ:* المصباح «L» على بطاقة Uno يومض في الوقت نفسه.') },
  y: [['Lis les messages du moniteur série pendant que la LED clignote.', 'اقرأ رسائل الشاشة التسلسلية أثناء وميض LED.'], ['Débranche GND : plus de boucle, plus de lumière.', 'انزع GND: لا حلقة ولا ضوء.']],
  px: [
    [1, 'Donne le nom LED à la broche 13.', 'يعطي الاسم LED للمنفذ 13.'],
    [4, 'La broche 13 devient une sortie.', 'يصبح المنفذ 13 مخرجاً.'],
    [5, 'Ouvre la conversation avec l’ordinateur.', 'يفتح المحادثة مع الحاسوب.'],
    [9, 'Met 5 V sur la broche : la LED s’allume.', 'يضع 5 V على المنفذ: يشتعل المصباح.'],
    [10, 'Écrit dans le moniteur série ce que fait la carte.', 'يكتب في الشاشة التسلسلية ما تفعله البطاقة.'],
    [11, 'Attend 500 millièmes de seconde.', 'ينتظر 500 جزء من الألف من الثانية.'],
    [12, 'Remet 0 V : la LED s’éteint.', 'يعيد 0 V: ينطفئ المصباح.']],
  df: [
    ['Fais un éclat court et une longue pause, comme un phare.', 'اصنع ومضة قصيرة ثم توقّفاً طويلاً، مثل المنارة.', 'Mets delay(100) après HIGH et delay(1500) après LOW.', 'ضع delay(100) بعد HIGH وdelay(1500) بعد LOW.'],
    ['Compte les éclats et écris le nombre dans le moniteur série.', 'عُدّ الومضات واكتب العدد في الشاشة التسلسلية.', 'Crée int n = 0 en haut. Dans loop(), n++ puis Serial.println(n).', 'أنشئ int n = 0 في الأعلى. وداخل loop() اكتب n++ ثم Serial.println(n).']],
  q: [['La LED « L » de la carte clignote aussi, car elle est sur…', 'المصباح «L» على البطاقة يومض أيضاً لأنه على…', ['D13', 'A0', '5V'], 0], ['Sans le fil GND, la LED…', 'دون سلك GND، المصباح…', [['s’éteint', 'ينطفئ'], ['brille plus', 'يضيء أكثر']], 0]]
});

fiche('M4-A02', pieces('Arduino Nano, plaque d’essai, bouton, résistance de 10 kΩ, LED verte, résistance de 220 Ω'), { 0: '<code dir="ltr">digitalRead()</code> lit l’état du bouton.', 1: 'Le bouton relie la broche D2 à 5 V quand on appuie.', 2: 'Une résistance de 10 kΩ vers GND (pull-down) évite une entrée flottante.' });
L('M4-A02', {
  bb: 1, p: { bb: B0, n: ['nano', null, {}], s: ['button', null, { c: '#2F7DF0' }], rd: RS(10000), r: RS(220), l: LED('green') }, b: { n: 'c5', s: 'd22 d24', rd: 'a24 -b20', r: 'j8 j4', l: 'i4 i3' }, w: W('n.5V +b14 r | n.GND -b15 k | +b18 a22 r | h24 n.D2 b | n.GND2 -h14 k | j3 -h2 k'),
  cd: { n: 0 }, c: [PRESS], r: ['V n.D2 n.GND'], s: [['n.D2', 'D2'], ['n.D9', 'D9']], sv: 5.5, ss: 6,
  et: [['n', ['Arduino Nano', 'بطاقة Arduino Nano'], ['Le même cerveau que l’Uno, en plus petit. Il se pique dans la plaque.', 'دماغ Uno نفسه لكن أصغر. يُغرس في اللوحة.']], ['s', ['Bouton', 'زر'], ['Appuyé, il relie la broche D2 à 5 V.', 'عند الضغط يصل المنفذ D2 بـ 5 V.']], N.rd, ['l', ['LED verte', 'مصباح أخضر'], ['La broche D9 l’allume à travers la résistance de 220 Ω.', 'يشعله المنفذ D9 عبر مقاومة 220 Ω.']], N.plus('bb.+b8', '5V')],
  sch: [{ div: ['5V', 'b', 'D2', 'r:10 kΩ', 'GND'] }, SCHL('D9')],
  fin: ['Le bouton parle à D2, le Nano décide, D9 allume la LED.', 'الزر يكلّم D2، وNano يقرّر، وD9 يشعل المصباح.'],
  a: { t: 'اضغط ليشتعل', i: 'زر على Arduino Nano يشعل LED.', l: ['<code dir="ltr">digitalRead()</code> تقرأ حالة الزر.', 'عند الضغط يصل الزر المنفذ D2 بـ 5 V.', 'مقاومة 10 kΩ نحو GND (مقاومة سحب) تمنع دخلاً طافياً.', 'تتكرّر <code dir="ltr">loop()</code> آلاف المرّات في الثانية.'], h: H('*القطع:* ‏{Arduino Nano}، لوحة تجارب، زر، مقاومة {10 kΩ}، مصباح أخضر، مقاومة {220 Ω}.') },
  y: [['Appuie : la LED suit le bouton.', 'اضغط: يتبع LED الزر.'], ['Inverse la logique : écris digitalWrite(LED, !etat).', 'اعكس المنطق: اكتب digitalWrite(LED, !etat).']],
  px: [
    [1, 'Le bouton est sur la broche 2, la LED sur la broche 9.', 'الزر على المنفذ 2 والمصباح على المنفذ 9.'],
    [2, 'Une mémoire : comment était le bouton la dernière fois ?', 'ذاكرة: كيف كان الزر في المرّة السابقة؟'],
    [5, 'La broche du bouton est une entrée : elle lit.', 'منفذ الزر مدخل: يقرأ.'],
    [11, 'Lit le bouton : HIGH s’il est appuyé, LOW sinon.', 'يقرأ الزر: HIGH إذا كان مضغوطاً وإلا LOW.'],
    [12, 'Recopie l’état du bouton sur la LED.', 'ينقل حالة الزر إلى المصباح.'],
    [13, 'N’écrit un message que si quelque chose a changé.', 'لا يكتب رسالة إلا إذا تغيّر شيء.'],
    [15, 'Choisit l’une des deux phrases. Le point d’interrogation veut dire « si oui…, sinon… ».', 'يختار إحدى الجملتين. علامة الاستفهام تعني «إذا نعم… وإلا…».']],
  df: [
    ['Un appui allume la LED, l’appui suivant l’éteint.', 'ضغطة تشعل المصباح والضغطة التالية تطفئه.', 'Garde l’état de la LED dans une mémoire, et inverse-la quand le bouton passe de LOW à HIGH.', 'احفظ حالة المصباح في ذاكرة، واعكسها عندما ينتقل الزر من LOW إلى HIGH.'],
    ['Garde la LED allumée 3 secondes après chaque appui.', 'أبقِ المصباح مشتعلاً 3 ثوانٍ بعد كل ضغطة.', 'Note millis() à chaque appui. Allume tant que millis() - moment < 3000.', 'سجّل millis() عند كل ضغطة، وأشعل ما دام {millis() - moment < 3000}.']],
  q: [['Le Nano et l’Uno ont…', 'Nano وUno لهما…', [['le même microcontrôleur', 'المتحكّم نفسه'], ['un écran', 'شاشة']], 0], ['Bouton appuyé, la broche D2 reçoit…', 'الزر مضغوط، يصل إلى المنفذ D2…', ['0 V', '5 V'], 1]]
});

fiche('M4-A03', pieces('Arduino Uno, plaque d’essai, potentiomètre de 10 kΩ, LED bleue, résistance de 220 Ω'), { 0: '<code dir="ltr">analogRead()</code> donne un nombre de 0 à 1023.', 2: '<code dir="ltr">map()</code> change une échelle en une autre.' });
L('M4-A03', {
  bb: 1, p: { uno: UNO, bb: BB, p1: ['pot', null, { x: 0.4 }], r: RS(220), l: LED('blue') }, b: { p1: 'b20 b22 b24', r: 'e17 e13', l: 'd13 d12' }, w: W('uno.5V a20 r | a22 uno.A0 y | a24 uno.GND k | uno.D9 a17 o | a12 uno.GND2 k'), cd: { uno: 0 }, c: [POT], r: ['V uno.A0 uno.GND', 'I l'], s: [['uno.A0', 'A0'], ['uno.D9', 'D9']], sv: 5.5, ss: 8,
  et: [['p1', ['Potentiomètre', 'مقاومة متغيّرة'], ['Sa patte du milieu donne une tension entre 0 et 5 V.', 'ساقه الوسطى تعطي جهداً بين 0 و5 V.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['Elle change cette tension en un nombre de 0 à 1023.', 'يحوّل هذا الجهد إلى عدد من 0 إلى 1023.']], ['uno.D9', ['Broche ~9', 'المنفذ ~9'], ['Elle dose la lumière par PWM.', 'يضبط الضوء بـ PWM.']], ['l', ['LED bleue', 'مصباح أزرق'], ['Elle s’allume et s’éteint 490 fois par seconde. L’œil ne voit que la moyenne.', 'يشتعل وينطفئ 490 مرّة في الثانية. لا ترى العين إلا المتوسّط.']], N.r],
  sch: [{ div: ['5V', 'pot:10 kΩ', 'A0', '', 'GND'] }, SCHL('~9')],
  fin: ['Le potentiomètre donne la mesure à A0. La broche ~9 dose la LED.', 'تعطي المقاومة المتغيّرة القياس للمنفذ A0. والمنفذ ~9 يضبط المصباح.'],
  a: { t: 'ضابط السطوع', i: 'ضبط سطوع LED بمقاومة متغيّرة.', l: ['<code dir="ltr">analogRead()</code> من 0 إلى 1023.', '<code dir="ltr">analogWrite()</code> تعطي PWM بحوالي 490 Hz.', '<code dir="ltr">map()</code> تحوّل مجالاً إلى آخر.', 'المنافذ ~ وحدها (3 و5 و6 و9 و10 و11) تعطي PWM.'], h: H('*القطع:* ‏{Arduino Uno}، لوحة تجارب، مقاومة متغيّرة {10 kΩ}، مصباح أزرق، مقاومة {220 Ω}.') },
  y: [['Tourne le bouton et compare « pot » et « PWM ».', 'أدر الزر وقارن «pot» و«PWM».'], ['Divise la luminosité par deux : écris analogWrite(LED, pwm / 2).', 'اقسم السطوع على اثنين: اكتب analogWrite(LED, pwm / 2).']],
  px: [
    [1, 'Le potentiomètre est sur A0, la LED sur la broche 9.', 'المقاومة المتغيّرة على A0 والمصباح على المنفذ 9.'],
    [10, 'Mesure la tension : un nombre de 0 à 1023.', 'يقيس الجهد: عدد من 0 إلى 1023.'],
    [11, 'Change ce nombre en 0 à 255, l’échelle du PWM.', 'يحوّل هذا العدد إلى 0 إلى 255، وهو مجال PWM.'],
    [12, 'Dose la lumière.', 'يضبط الضوء.'],
    [13, 'Écrit seulement toutes les 300 ms, sans arrêter le reste.', 'يكتب فقط كل 300 ms دون إيقاف بقية البرنامج.'],
    [15, 'Écrit la mesure dans le moniteur série.', 'يكتب القياس في الشاشة التسلسلية.']],
  df: [
    ['Éteins complètement la LED quand le bouton est tout en bas.', 'أطفئ المصباح تماماً عندما يكون الزر في أدنى موضع.', 'Si pwm < 5, écris 0 : les petites valeurs laissent une lueur.', 'إذا كان {pwm < 5} اكتب 0: القيم الصغيرة تترك ضوءاً خافتاً.'],
    ['Fais respirer la LED toute seule : elle monte, puis descend.', 'اجعل المصباح يتنفّس وحده: يصعد ثم ينزل.', 'Deux boucles for, de 0 à 255 puis de 255 à 0, avec delay(8).', 'حلقتا for، من 0 إلى 255 ثم من 255 إلى 0، مع delay(8).']],
  q: [['map(512, 0, 1023, 0, 255) donne environ…', 'map(512, 0, 1023, 0, 255) تعطي حوالي…', ['127', '255', '512'], 0], ['Quelle broche fait du PWM sur l’Uno ?', 'أي منفذ يعطي PWM على Uno؟', ['8', '9', '12'], 1]]
});

fiche('M4-A04', pieces('Arduino Uno, plaque d’essai, potentiomètre de 10 kΩ, servo SG90'), { 0: 'Le servo a trois fils : rouge pour l’alimentation, marron pour la masse, orange pour le signal.', 1: 'La carte lui envoie une impulsion de 0,5 à 2,4 ms, 50 fois par seconde.', 2: 'La bibliothèque Servo fabrique ce signal.' });
L('M4-A04', {
  bb: 1, p: { uno: UNO, bb: BB, p1: ['pot', null, { x: 0.5 }], s: ['servo', [9.6, -7.6], {}] }, b: { p1: 'b20 b22 b24' }, w: W('uno.5V +b3 r | uno.GND2 -b3 k | +b17 a20 r | a24 -b20 k | a22 uno.A0 y | s.vcc +b23 r | s.gnd -b23 n | uno.D9 s.sig o'), cd: { uno: 0 }, c: [POT], r: ['V uno.A0 uno.GND'],
  et: [['p1', ['Potentiomètre', 'مقاومة متغيّرة'], ['C’est ta manette : il donne une tension entre 0 et 5 V.', 'هو مقبضك: يعطي جهداً بين 0 و5 V.']], ['s', ['Servo SG90', 'سيرفو SG90'], ['Il va à l’angle demandé, puis il y reste.', 'يذهب إلى الزاوية المطلوبة ثم يبقى فيها.']], ['uno.D9', ['Broche 9', 'المنفذ 9'], ['Elle envoie l’angle au servo, par le fil orange.', 'يرسل الزاوية إلى السيرفو عبر السلك البرتقالي.']], N.plus('bb.+b11', '5V'), N.moins('bb.-b14')],
  sch: [{ div: ['5V', 'pot:10 kΩ', 'A0', '', 'GND'] }, { mod: ['servo SG90', 'سيرفو SG90'], s: 'M', f: [['9', ['signal', 'إشارة'], 'a'], ['5V', '+', 'p'], ['GND', '−', 'n']] }],
  fin: ['Le potentiomètre et le servo partagent les deux rails. A0 lit, la broche 9 commande.', 'تتقاسم المقاومة المتغيّرة والسيرفو الخطّين. A0 يقرأ والمنفذ 9 يأمر.'],
  a: { t: 'السيرفو يتبع الزر', i: 'توجيه ذراع سيرفو بمقاومة متغيّرة (مثل عصا التحكّم).', l: ['أسلاك السيرفو: أحمر للتغذية، بنّي للأرضي، برتقالي للإشارة.', 'نبضة من 0,5 إلى 2,4 ms، ‏50 مرّة في الثانية.', 'المكتبة Servo تولّد الإشارة.', 'السيرفو الصغير يعمل بـ USB، والكبير يحتاج إلى تغذيته الخاصة.'], h: H('*القطع:* ‏{Arduino Uno}، لوحة تجارب، مقاومة متغيّرة {10 kΩ}، سيرفو {SG90}.') },
  y: [['Tourne : le bras suit.', 'أدر: تتبع الذراع.'], ['Inverse le sens avec map(analogRead(A0), 0, 1023, 180, 0).', 'اعكس الاتجاه بـ map(analogRead(A0), 0, 1023, 180, 0).']],
  px: [
    [1, 'Ajoute la bibliothèque qui sait parler aux servos.', 'يضيف المكتبة التي تعرف التحدّث مع محرّكات السيرفو.'],
    [2, 'Crée un servo et l’appelle bras.', 'ينشئ سيرفو ويسمّيه bras.'],
    [5, 'Dit que le fil orange est sur la broche 9.', 'يقول إن السلك البرتقالي على المنفذ 9.'],
    [10, 'Lit le bouton et change la mesure en angle, de 0 à 180°.', 'يقرأ الزر ويحوّل القياس إلى زاوية من 0 إلى 180°.'],
    [11, 'Donne l’ordre au servo.', 'يعطي الأمر للسيرفو.'],
    [13, 'Attend 15 ms : le bras a le temps de bouger.', 'ينتظر 15 ms: للذراع وقت لتتحرّك.']],
  df: [
    ['Limite le bras entre 45° et 135°.', 'احصر الذراع بين 45° و135°.', 'Change les deux derniers nombres de map() : 45 et 135.', 'غيّر آخر عددين في map(): ‏45 و135.'],
    ['Fais un balayage automatique, comme un essuie-glace.', 'اصنع حركة آلية مثل ماسحة زجاج السيارة.', 'Une boucle for de 0 à 180, puis une autre de 180 à 0, avec delay(10).', 'حلقة for من 0 إلى 180 ثم أخرى من 180 إلى 0، مع delay(10).']],
  q: [['Le potentiomètre au milieu place le bras à…', 'المقاومة في الوسط تضع الذراع عند…', ['0°', '90°', '180°'], 1], ['Le fil marron du servo va à…', 'السلك البنّي للسيرفو يذهب إلى…', ['GND', '5V', 'D9'], 0]]
});

fiche('M4-A05', pieces('Arduino Uno, plaque d’essai, capteur HC-SR04, buzzer passif'), { 0: 'Le capteur envoie un son à 40 kHz. Sa broche Echo reste à HIGH pendant tout le trajet.', 2: '<code dir="ltr">pulseIn()</code> mesure ce temps.', 3: '<code dir="ltr">tone()</code> joue le bip. Plus l’objet est proche, plus la pause est courte.' });
L('M4-A05', {
  bb: 1, p: { uno: UNO, bb: ['bb', [10.4, -0.6], {}], z: ['buzzer', null, {}], u: ['sonar', null, {}] }, b: { z: 'h21 h24', u: 'a13 a14 a15 a16' }, w: W('uno.5V c13 r | uno.GND c16 k | uno.D9 c14 y | c15 uno.D10 g | uno.D8 j21 o | j24 uno.GND2 k'), cd: { uno: 0 }, c: [DIST], snd: 1,
  et: [['u', ['Capteur HC-SR04', 'الحسّاس HC-SR04'], ['Un œil envoie un son que tu n’entends pas. L’autre attend l’écho.', 'عين ترسل صوتاً لا تسمعه، والأخرى تنتظر الصدى.']], ['z', ['Buzzer', 'الطنّان'], ['Il bipe de plus en plus vite quand l’objet approche.', 'يصفر أسرع فأسرع عندما يقترب الجسم.']], ['uno.D9', ['Broche 9 : Trig', 'المنفذ 9: ‏Trig'], ['Elle demande une mesure.', 'يطلب قياساً.']], ['uno.D10', ['Broche 10 : Echo', 'المنفذ 10: ‏Echo'], ['Elle chronomètre le retour du son.', 'يحسب زمن رجوع الصوت.']]],
  sch: [{ mod: ['HC-SR04', 'HC-SR04'], f: [['5V', 'VCC', 'p'], ['9', 'Trig', 'a'], ['10', 'Echo', 'g'], ['GND', 'GND', 'n']] }, { de: '8', el: ['bz'], a: 'GND' }],
  fin: ['Le capteur mesure, la carte calcule la pause, le buzzer bipe.', 'يقيس الحسّاس، وتحسب البطاقة مدّة التوقّف، ويصفر الطنّان.'],
  a: { t: 'رادار الرجوع', i: 'صفير يتسارع عندما يقترب جسم.', l: ['نبضة بتردّد 40 kHz، ويبقى Echo على HIGH خلال المسار.', 'المسافة = الزمن × سرعة الصوت ÷ 2 (حوالي 58 µs لكل cm).', '<code dir="ltr">pulseIn()</code> تقيس الزمن، و<code dir="ltr">tone()</code> تصدر الصفير.', 'كلّما اقترب الجسم قصرت الوقفة بين الصفيرين.'], h: H('*القطع:* ‏{Arduino Uno}، لوحة تجارب، حسّاس {HC-SR04}، طنّان سلبي.') },
  y: [['Active le son et rapproche l’obstacle jusqu’à 4 cm.', 'شغّل الصوت وقرّب العائق حتى 4 cm.'], ['Remplace 2000 par 800 pour un bip plus grave.', 'عوّض 2000 بـ 800 لصفير أغلظ.']],
  px: [
    [5, 'Un ordre de 10 millionièmes de seconde sur Trig lance la mesure.', 'أمر مدّته 10 أجزاء من المليون من الثانية على Trig يطلق القياس.'],
    [7, 'Mesure le temps d’aller et retour. Divisé par 58, il donne des centimètres.', 'يقيس زمن الذهاب والرجوع. وبقسمته على 58 نحصل على السنتيمترات.'],
    [18, 'Aucun écho ou objet trop loin : silence.', 'لا صدى أو جسم بعيد جداً: صمت.'],
    [22, 'Presque contact : le son ne s’arrête plus.', 'شبه تلامس: لا يتوقّف الصوت.'],
    [25, 'Change la distance en pause, de 40 à 600 ms.', 'يحوّل المسافة إلى توقّف من 40 إلى 600 ms.'],
    [26, 'Un bip de 60 ms à 2000 Hz.', 'صفير مدّته 60 ms بتردّد 2000 Hz.'],
    [27, 'Attend la fin du bip, puis la pause.', 'ينتظر نهاية الصفير ثم مدّة التوقّف.']],
  df: [
    ['Change la note avec la distance : de plus en plus aigu.', 'غيّر النغمة حسب المسافة: أكثر حدّة كلّما اقترب.', 'Remplace 2000 par map(cm, 5, 100, 2500, 500).', 'عوّض 2000 بـ map(cm, 5, 100, 2500, 500).'],
    ['Écris « Proche », « Moyen » ou « Loin » dans le moniteur série.', 'اكتب «Proche» أو «Moyen» أو «Loin» في الشاشة التسلسلية.', 'Trois cas avec if, else if et else : 20 cm et 60 cm font de bonnes limites.', 'ثلاث حالات بـ if وelse if وelse: ‏20 cm و60 cm حدّان مناسبان.']],
  q: [['Objet à 3 cm : le son est…', 'جسم على بعد 3 cm: الصوت…', [['continu', 'متواصل'], ['absent', 'غائب'], ['très lent', 'بطيء جداً']], 0], ['Pourquoi diviser le trajet par 2 ?', 'لماذا نقسم المسار على 2؟', [['Le son fait l’aller-retour', 'الصوت يذهب ويعود'], ['Il y a deux capteurs', 'يوجد حسّاسان']], 0]]
});

fiche('M4-A06', pieces('Blue Pill, plaque d’essai, LDR, résistance de 10 kΩ, LED jaune, résistance de 220 Ω'), { 0: 'C’est une carte 3,3 V : ses entrées analogiques ne doivent jamais dépasser 3,3 V.', 1: 'Son convertisseur a 12 bits (0 à 4095). Il est 4 fois plus fin que celui de l’Uno.', 2: 'Ici, la LDR est du côté de GND : la tension sur PA0 <b>monte</b> quand il fait sombre.' });
L('M4-A06', {
  bb: 1, p: { bb: B0, b: ['bluepill', null, {}], c: ['ldr', null, {}], rd: RS(10000), r: RS(220), l: LED('yellow') }, b: { b: 'c5', c: 'h28 h30', rd: 'j28 +h23', r: 'a21 a26', l: 'c26 c27' }, w: W('b.3V3 +h6 r | b.GND -h4 k | j30 -h25 k | b.PA0 g28 y | b.GND2 -b19 k | a27 -b22 k'),
  cd: { b: 0 }, c: [LIGHT], r: ['V b.PA0 b.GND'], s: [['b.PA0', 'PA0']], sv: 3.6, ss: 10,
  et: [['b', ['Blue Pill (STM32)', 'بطاقة Blue Pill'], ['Une petite carte rapide, en 3,3 V. Sur le circuit, PA0 est écrit A0.', 'بطاقة صغيرة وسريعة بـ 3,3 V. على البطاقة كُتب PA0 هكذا: A0.']], ['c', ['Photorésistance (LDR)', 'مقاومة ضوئية (LDR)'], ['Dans le noir, elle freine beaucoup : la tension sur PA0 monte.', 'في الظلام تكبح كثيراً: يرتفع الجهد على PA0.']], ['rd', ['Résistance 10 kΩ', 'مقاومة 10 kΩ'], ['Elle partage les 3,3 V avec la LDR.', 'تتقاسم 3,3 V مع المقاومة الضوئية.']], ['l', ['LED jaune', 'مصباح أصفر'], ['La broche PB9 l’allume quand il fait sombre.', 'يشعله المنفذ PB9 عندما يظلم المكان.']], N.plus('bb.+h12', '3V3')],
  sch: [{ div: ['3V3', 'r:10 kΩ', 'PA0', 'ldr', 'GND'] }, SCHL('PB9')],
  fin: ['La LDR et la résistance de 10 kΩ donnent la mesure à PA0. PB9 allume la lampe.', 'تعطي المقاومة الضوئية ومقاومة 10 kΩ القياس للمنفذ PA0. وPB9 يشعل المصباح.'],
  a: { t: 'مصباح ليليّ بـ 3,3 V ‏(STM32 Blue Pill)', i: 'قياس الضوء ببطاقة Blue Pill وإشعال مصباح في الظلام.', l: ['بطاقة 3,3 V: يجب ألا تتجاوز المداخل التماثلية 3,3 V أبداً.', 'محوّل 12 بت (0–4095): أدقّ أربع مرّات من Uno.', 'هنا المقاومة الضوئية من جهة GND: <b>يرتفع</b> الجهد على PA0 عندما يظلم المكان.', 'عتبتان (تخلّف) تمنعان الوميض عند الغروب.'], h: H('*القطع:* ‏{Blue Pill}، لوحة تجارب، مقاومة ضوئية، مقاومة {10 kΩ}، مصباح أصفر، مقاومة {220 Ω}.') },
  y: [['Baisse la lumière jusqu’à ON, puis remonte doucement : OFF arrive plus tard.', 'أنقص الضوء حتى ON ثم ارفعه ببطء: يأتي OFF لاحقاً.'], ['Écarte les seuils : SOMBRE à 3200 et CLAIR à 1200.', 'باعد بين العتبتين: SOMBRE ‏3200 وCLAIR ‏1200.']],
  px: [
    [2, 'La mesure arrive sur PA0, la lampe est sur PB9.', 'يصل القياس إلى PA0، والمصباح على PB9.'],
    [3, 'Au-dessus de 2600, il fait assez sombre pour allumer.', 'فوق 2600 يكون المكان مظلماً بما يكفي للإشعال.'],
    [4, 'En dessous de 2200, il fait assez clair pour éteindre.', 'تحت 2200 يكون المكان مضيئاً بما يكفي للإطفاء.'],
    [8, 'Demande des mesures de 0 à 4095.', 'يطلب قياسات من 0 إلى 4095.'],
    [16, 'Trop sombre : on allume.', 'مظلم جداً: نشعل.'],
    [17, 'Assez clair : on éteint. Entre les deux seuils, rien ne change.', 'مضيء بما يكفي: نطفئ. وبين العتبتين لا يتغيّر شيء.'],
    [19, 'La LED de la carte fait la même chose. Elle s’allume avec LOW, d’où le point d’exclamation.', 'مصباح البطاقة يفعل الشيء نفسه. يشتعل بـ LOW، ولهذا نضع علامة التعجّب.']],
  df: [
    ['Rapproche les deux seuils jusqu’à voir la lampe hésiter.', 'قرّب العتبتين حتى ترى المصباح يتردّد.', 'Essaie SOMBRE = 2410 et CLAIR = 2400.', 'جرّب {SOMBRE = 2410} و{CLAIR = 2400}.'],
    ['N’éteins la lampe qu’après 5 secondes de lumière.', 'لا تطفئ المصباح إلا بعد 5 ثوانٍ من الضوء.', 'Note millis() quand il fait clair pour la première fois, puis compare.', 'سجّل millis() عندما يظهر الضوء أول مرّة ثم قارن.']],
  q: [['Deux seuils différents évitent…', 'عتبتان مختلفتان تمنعان…', [['le scintillement', 'الوميض'], ['la poussière', 'الغبار']], 0], ['Que peut recevoir au maximum une entrée analogique de la Blue Pill ?', 'ما أقصى جهد لدخل تماثلي في Blue Pill؟', ['3,3 V', '5 V', '12 V'], 0]]
});

fiche('M4-A07', pieces('Arduino Uno, Arduino Nano, plaque d’essai, bouton, résistance de 10 kΩ, LED verte, résistance de 220 Ω', '<p><b>Attention :</b> sur de vraies cartes, débrancher D0/D1 pendant le téléversement (l’USB utilise les mêmes broches).</p>'));
L('M4-A07', {
  bb: 1, p: { uno: ['uno', [-6.2, 0.2], {}], bb: ['bb', [5.2, -0.4], {}], n: ['nano', null, {}], s: ['button', null, { c: '#2F7DF0' }], rd: RS(10000), r: RS(220), l: LED('green') }, b: { n: 'c14', s: 'd3 d5', rd: 'a5 -b4', r: 'h17 h13', l: 'i13 i12' },
  w: W('uno.5V a3 r | uno.GND -b1 k | b5 uno.D2 b | n.GND2 -h21 k | j12 -h10 k | n.GND -b22 k | uno.D1 n.D0 y | n.D1 uno.D0 g'), cd: { uno: 0, n: 1 }, c: [PRESS],
  et: [['uno', ['Uno : elle parle', 'Uno: تتكلّم'], ['Elle lit le bouton et envoie 1 ou 0.', 'تقرأ الزر وترسل 1 أو 0.']], ['n', ['Nano : il écoute', 'Nano: يستمع'], ['Il reçoit le chiffre et allume la LED.', 'يستقبل الرقم ويشعل المصباح.']], ['uno.D1', ['TX vers RX', 'TX نحو RX'], ['La bouche de l’Uno va à l’oreille du Nano. Les deux fils se croisent.', 'فم Uno يذهب إلى أذن Nano. السلكان يتقاطعان.']], ['s', ['Bouton', 'زر'], ['Il est relié à l’Uno, pas au Nano.', 'هو موصول بـ Uno وليس بـ Nano.']], ['bb.-b14', ['Masse commune', 'الأرضي المشترك'], ['Sans ce rail partagé, les deux cartes ne se comprennent pas.', 'دون هذا الخطّ المشترك لا تتفاهم البطاقتان.']]],
  sch: [{ h: 300, p: 1, t: 'M26 34V48M26 92V110H74M26 110V122M26 172V262M116 262H26M116 262H352M116 236V262M240 236V262M158 86L198 122M158 122L198 86M282 86H352V104M352 154V174M352 198V262', e: 'o 26 30 ^5V;b 26 70 <;r 26 147 ;ic 116 146 84x180 ;ic 240 146 84x180 ;x 116 48 ^Arduino Uno;x 240 48 ^Arduino Nano;x 80 110 2;x 152 86 <TX 1;x 152 122 <RX 0;x 204 86 1 TX;x 204 122 0 RX;x 276 86 <9;x 116 228 ^GND;x 240 228 ^GND;x 32 200 10 kΩ;r 352 129 <220 Ω;led 352 186 <LED;n 26 110;n 116 262;n 240 262', d: ['le bouton relie la broche 2 de l’Uno à 5V, 10 kΩ la tient à GND ; TX de l’Uno va à RX du Nano et RX de l’Uno à TX du Nano ; la broche 9 du Nano allume une LED à travers 220 Ω ; les deux GND sont reliés', 'الزر يصل المنفذ 2 في Uno بـ 5V، ومقاومة 10 kΩ تثبّته على GND؛ TX في Uno يذهب إلى RX في Nano وRX في Uno إلى TX في Nano؛ المنفذ 9 في Nano يشعل مصباحاً عبر 220 Ω؛ وGND في البطاقتين موصولان'] }],
  fin: ['Deux cartes, deux programmes et deux fils de données qui se croisent. La masse est commune.', 'بطاقتان وبرنامجان وسلكا بيانات يتقاطعان. والأرضي مشترك.'],
  a: { t: 'بطاقتان تتحدّثان (UART)', i: 'زر على Uno يشعل LED على Nano عبر وصلة تسلسلية.', l: ['TX يتكلّم وRX يستمع: أسلاك البيانات <b>تتقاطع</b>.', 'البطاقتان تتقاسمان الأرضي.', 'لا سلك ساعة: يتّفق الطرفان على السرعة (9600 بود).', 'على البطاقات الحقيقية انزع D0 وD1 أثناء إرسال البرنامج.'], h: H('*القطع:* ‏{Arduino Uno} و{Arduino Nano}، لوحة تجارب، زر، مقاومة {10 kΩ}، مصباح أخضر، مقاومة {220 Ω}.|*انتبه:* على البطاقات الحقيقية انزع سلكي {D0} و{D1} أثناء إرسال البرنامج: مقبس USB يستعمل المنفذين نفسيهما.') },
  y: [['Appuie sur le bouton de l’Uno et regarde le Nano.', 'اضغط زر Uno وانظر إلى Nano.'], ['Débranche la masse commune : les cartes ne se comprennent plus.', 'انزع الأرضي المشترك: لم تعد البطاقتان تتفاهمان.']],
  px: [
    [1, 'Une mémoire : l’état du bouton la dernière fois.', 'ذاكرة: حالة الزر في المرّة السابقة.'],
    [6, 'Ouvre la conversation à 9600. L’autre carte doit choisir la même vitesse.', 'يفتح المحادثة بسرعة 9600. على البطاقة الأخرى أن تختار السرعة نفسها.'],
    [10, 'Lit le bouton.', 'يقرأ الزر.'],
    [13, 'Envoie un seul caractère : 1 si le bouton est appuyé, 0 sinon.', 'يرسل حرفاً واحداً: 1 إذا كان الزر مضغوطاً وإلا 0.'],
    [14, 'Attend 20 ms : les rebonds du bouton ne comptent pas.', 'ينتظر 20 ms: لا تُحسب ارتدادات الزر.'],
    [17, 'Le Nano a répondu Y : l’Uno allume sa LED « L ».', 'أجاب Nano بـ Y: يشعل Uno مصباحه «L».']],
  px2: [
    [3, 'La même vitesse que l’Uno.', 'السرعة نفسها كما في Uno.'],
    [7, 'Un caractère est-il arrivé ?', 'هل وصل حرف؟'],
    [8, 'Le lit et le garde dans c.', 'يقرؤه ويحفظه في c.'],
    [9, 'C’est un 1 : allume la LED et répond Y, comme oui.', 'إنه 1: يشعل المصباح ويجيب بـ Y أي نعم.'],
    [10, 'C’est un 0 : éteint la LED et répond N.', 'إنه 0: يطفئ المصباح ويجيب بـ N.']],
  df: [
    ['Un appui long envoie un autre caractère, et la LED clignote.', 'الضغط الطويل يرسل حرفاً آخر فيومض المصباح.', 'Côté Uno, mesure la durée avec millis() et envoie L. Côté Nano, ajoute un if (c == \'L\').', 'في Uno احسب المدّة بـ millis() وأرسل L. وفي Nano أضف {if (c == \'L\')}.'],
    ['Fais compter les appuis par le Nano.', 'اجعل Nano يعدّ الضغطات.', 'Sur le Nano, crée int n = 0 et ajoute 1 à chaque caractère 1 reçu.', 'في Nano أنشئ int n = 0 وأضف 1 عند كل حرف 1 يصل.']],
  q: [['TX de l’Uno va sur…', 'TX في Uno يوصل بـ…', [['RX du Nano', 'RX في Nano'], ['TX du Nano', 'TX في Nano'], ['5V', '5V']], 0], ['Le fil le plus souvent oublié est…', 'السلك الذي يُنسى غالباً هو…', [['la masse commune', 'الأرضي المشترك'], ['le 5 V', '5 V']], 0]]
});

fiche('M4-A08', pieces('Arduino Uno, ESP32, deux plaques d’essai, convertisseur de niveau, LED rouge, résistance de 220 Ω'));
L('M4-A08', {
  bb: 1, p: { uno: ['uno', [-11, -1.2], {}], bb: B0, b2: ['bb', [0, -21 * 2.54 * 0.126], {}], e: ['esp32', null, {}], c: ['shifter', null, {}], r: RS(220), l: LED('red') }, b: { e: 'j14', c: 'd3', r: 'c18 c22', l: 'd22 d23' },
  w: W('uno.5V h5 r | e.3V3 b5 o | uno.GND -b1 k | a6 -b5 k | e.GND2 -b12 k | uno.D1 h3 y | b3 e.D16 y | e.D17 b4 g | h4 uno.D0 g | e.D4 e18 o | a23 -b19 k'), cd: { uno: 0, e: 1 },
  et: [['uno', ['Uno : 5 V', 'Uno: ‏5 V'], ['Ses broches parlent en 5 V.', 'منافذها تتكلّم بـ 5 V.']], ['c', ['Convertisseur de niveau', 'محوّل المستوى'], ['Il traduit : 5 V d’un côté, 3,3 V de l’autre, dans les deux sens.', 'يترجم: 5 V من جهة و3,3 V من الجهة الأخرى، في الاتجاهين.']], ['e', ['ESP32 : 3,3 V', 'ESP32: ‏3,3 V'], ['Plus de 3,6 V sur une broche peut la détruire.', 'أكثر من 3,6 V على منفذ قد يتلفه.']], ['bb.h5', ['HV : 5 V', 'HV: ‏5 V'], ['La référence du côté de l’Uno.', 'المرجع من جهة Uno.']], ['bb.b5', ['LV : 3,3 V', 'LV: ‏3,3 V'], ['La référence du côté de l’ESP32.', 'المرجع من جهة ESP32.']], ['l', ['LED rouge', 'مصباح أحمر'], ['L’ESP32 l’allume quand il reçoit ON.', 'يشعله ESP32 عندما يستقبل ON.']]],
  sch: [{ h: 300, p: 1, t: 'M94 66H146M94 98H146M94 130H146M94 162H146M234 66H286M234 98H286M234 130H286M234 162H286M330 196V240H282M228 240H206M182 240H124', e: 'ic 54 118 80x156 ;ic 190 118 88x156 ;ic 330 118 88x156 ;x 54 34 ^Arduino Uno;x 190 34 ^convertisseur|محوّل;x 330 34 ^ESP32;x 88 66 <5V;x 88 98 <TX 1;x 88 130 <RX 0;x 88 162 <GND;x 152 66 HV;x 152 98 HV1;x 152 130 HV2;x 152 162 GND;x 228 66 <LV;x 228 98 <LV1;x 228 130 <LV2;x 228 162 <GND;x 292 66 3V3;x 292 98 RX2;x 292 130 TX2;x 292 162 GND;x 330 190 ^D4;rh 255 240 _220 Ω;ledg 194 240 _LED;o 120 240 <GND', d: ['5V de l’Uno va à HV et 3V3 de l’ESP32 à LV ; TX de l’Uno passe par HV1 et LV1 vers RX2, TX2 revient par LV2 et HV2 vers RX ; les GND sont reliés ; la broche D4 allume une LED à travers 220 Ω', '5V من Uno يذهب إلى HV و3V3 من ESP32 إلى LV؛ TX في Uno يمرّ عبر HV1 وLV1 نحو RX2، ويعود TX2 عبر LV2 وHV2 نحو RX؛ كل GND موصولة؛ المنفذ D4 يشعل مصباحاً عبر 220 Ω'] }],
  fin: ['Le convertisseur se tient entre les deux cartes : chacune garde sa tension, et elles se comprennent.', 'يقف المحوّل بين البطاقتين: تحتفظ كل واحدة بجهدها وتتفاهمان.'],
  a: { t: 'حين يلتقي 5 V بـ 3,3 V', i: 'بطاقة Uno ‏(5 V) تتحكّم في ESP32 ‏(3,3 V) دون إتلافها، بفضل محوّل مستوى.', l: ['يجب ألا يتجاوز منفذ ESP32 ‏3,3 V أبداً (3,6 V كحدّ مطلق).', 'يترجم المحوّل في الاتجاهين.', 'يحتاج إلى المرجعين (HV = 5 V وLV = 3,3 V) وإلى أرضي مشترك.'], h: H('*القطع:* ‏{Arduino Uno} و{ESP32}، لوحتا تجارب، محوّل مستوى، مصباح أحمر، مقاومة {220 Ω}.') },
  y: [['Suis l’ordre ON / OFF d’une carte à l’autre dans le moniteur série.', 'تابع أمر ON / OFF من بطاقة إلى أخرى في الشاشة التسلسلية.'], ['Débranche LV : le convertisseur ne traduit plus.', 'انزع LV: لم يعد المحوّل يترجم.']],
  px: [
    [1, 'Une mémoire : le dernier ordre envoyé.', 'ذاكرة: آخر أمر أُرسل.'],
    [9, 'Change d’avis à chaque tour.', 'يغيّر رأيه في كل دورة.'],
    [10, 'Envoie le mot ON ou OFF, puis la fin de ligne.', 'يرسل الكلمة ON أو OFF ثم نهاية السطر.'],
    [12, 'L’ESP32 a-t-il répondu ?', 'هل أجاب ESP32؟'],
    [13, 'Lit la réponse jusqu’à la fin de la ligne.', 'يقرأ الجواب حتى نهاية السطر.'],
    [15, 'Allume la LED « L » si la réponse est OK ON.', 'يشعل المصباح «L» إذا كان الجواب OK ON.']],
  px2: [
    [5, 'La conversation avec l’ordinateur, à 115200.', 'المحادثة مع الحاسوب بسرعة 115200.'],
    [6, 'Une deuxième conversation, avec l’Uno : broches 16 (RX2) et 17 (TX2), à 9600.', 'محادثة ثانية مع Uno: المنفذان 16 ‏(RX2) و17 ‏(TX2) بسرعة 9600.'],
    [11, 'Lit le mot reçu.', 'يقرأ الكلمة التي وصلت.'],
    [13, 'C’est ON : la LED s’allume.', 'إنها ON: يشتعل المصباح.'],
    [15, 'Répond à l’Uno : OK, suivi du mot.', 'يجيب Uno: ‏OK ثم الكلمة.']],
  df: [
    ['Ajoute un troisième ordre, CLIGNOTE.', 'أضف أمراً ثالثاً: CLIGNOTE.', 'L’Uno envoie le mot, l’ESP32 ajoute un if avec une boucle for de cinq éclats.', 'يرسل Uno الكلمة، ويضيف ESP32 شرط if مع حلقة for لخمس ومضات.'],
    ['Que se passe-t-il si les deux vitesses sont différentes ? Essaie.', 'ماذا يحدث إذا اختلفت السرعتان؟ جرّب.', 'Change 9600 en 4800 d’un seul côté, puis lis le moniteur série.', 'غيّر 9600 إلى 4800 في جهة واحدة فقط ثم اقرأ الشاشة التسلسلية.']],
  q: [['Brancher du 5 V sur une broche d’ESP32…', 'وصل 5 V بمنفذ ESP32…', [['peut l’abîmer', 'قد يتلفه'], ['l’accélère', 'يسرّعه']], 0], ['LV se branche sur…', 'LV يوصل بـ…', ['3,3 V', '5 V', 'GND'], 0]]
});

fiche('M4-A09', pieces('Raspberry Pi Pico, plaque d’essai, écran OLED, capteur DHT11'));
L('M4-A09', {
  bb: 1, p: { bb: B0, b: ['pico', null, {}], o: ['oled', null, {}], d: ['dht', null, {}] }, b: { b: 'c1', o: 'h24 h25 h26 h27', d: 'b25 b26 b27' },
  w: W('b.3V3 +h4 r | b.GND6 -h7 k | b.GND3 -b11 k | j24 -h20 k | j25 +h21 r | f25 e25 r | b.GP4 g27 g | b.GP5 f26 b | a27 -b22 k | a26 b.GP15 y'), cd: { b: 0 }, c: [env('temp', 0, 45, '°C', ['Température', 'الحرارة']), env('hum', 10, 95, '%', ['Humidité', 'الرطوبة'])],
  et: [['b', ['Raspberry Pi Pico', 'بطاقة Raspberry Pi Pico'], ['Une carte en 3,3 V. Elle comprend MicroPython.', 'بطاقة تعمل بـ 3,3 V وتفهم MicroPython.']], ['o', ['Écran OLED', 'شاشة OLED'], ['Il répond à l’adresse 0x3C.', 'تجيب على العنوان 0x3C.']], ['d', ['Capteur DHT11', 'الحسّاس DHT11'], ['Il mesure la température et l’humidité, une fois par seconde.', 'يقيس الحرارة والرطوبة مرّة في الثانية.']], ['b.GP4', ['GP4 : SDA', 'GP4: ‏SDA'], ['Les données de l’écran.', 'بيانات الشاشة.']], ['b.GP15', ['GP15', 'GP15'], ['Le capteur envoie ses mesures ici, sur un seul fil.', 'يرسل الحسّاس قياساته هنا على سلك واحد.']]],
  sch: [{ mod: ['écran OLED', 'شاشة OLED'], f: [['GP4', 'SDA', 'g'], ['GP5', 'SCL', 'b'], ['3V3', 'VCC', 'p'], ['GND', 'GND', 'n']] }, { mod: ['capteur DHT11', 'الحسّاس DHT11'], f: [['GP15', 'OUT', 'a'], ['3V3', '+', 'p'], ['GND', '−', 'n']] }],
  fin: ['Deux fils pour l’écran, un fil pour le capteur, et les rails pour l’énergie.', 'سلكان للشاشة، وسلك للحسّاس، والخطّان للطاقة.'],
  a: { t: 'شاشة طقس على Pico ‏(I²C)', i: 'عرض الحرارة والرطوبة على OLED ببطاقة Raspberry Pi Pico وبلغة MicroPython.', l: ['I²C سلكان: SDA للبيانات وSCL للساعة، ولكل جهاز عنوان.', 'شاشة OLED تجيب على 0x3C (60)، و<code dir="ltr">i2c.scan()</code> تعرض الأجهزة.', 'غذِّ الوحدات بـ 3,3 V.', 'DHT11 بطيء وتقريبي: قياس واحد في الثانية، ±2 °C.'], h: H('*القطع:* ‏{Raspberry Pi Pico}، لوحة تجارب، شاشة {OLED}، حسّاس {DHT11}.') },
  y: [['Change la température et l’humidité.', 'غيّر الحرارة والرطوبة.'], ['Débranche SDA : l’écran s’éteint.', 'انزع SDA: تنطفئ الشاشة.']],
  px: [
    [6, 'Prépare la liaison I²C : données sur GP4, horloge sur GP5.', 'يهيّئ وصلة I²C: البيانات على GP4 والساعة على GP5.'],
    [7, 'Demande qui est branché. L’écran répond 60, c’est 0x3C.', 'يسأل من هو موصول. تجيب الشاشة 60 أي 0x3C.'],
    [10, 'Le capteur est sur GP15.', 'الحسّاس على GP15.'],
    [13, 'Répète sans fin tout ce qui est décalé en dessous.', 'يكرّر دون نهاية كل ما هو مزاح تحته.'],
    [15, 'Lance une mesure.', 'يطلق قياساً.'],
    [18, 'Efface l’image dans la mémoire.', 'يمحو الصورة من الذاكرة.'],
    [20, 'Écrit la température à la ligne 24 de l’écran.', 'يكتب الحرارة عند السطر 24 من الشاشة.'],
    [22, 'Envoie l’image à l’écran.', 'يرسل الصورة إلى الشاشة.']],
  df: [
    ['Affiche « Chaud ! » quand il fait plus de 30 °C.', 'اعرض «Chaud !» عندما تتجاوز الحرارة 30 °C.', 'Avant ecran.show(), écris : if t > 30: ecran.text("Chaud !", 0, 54).', 'قبل ecran.show() اكتب: ‏{if t > 30: ecran.text("Chaud !", 0, 54)}.'],
    ['Garde à l’écran la température la plus haute de la journée.', 'أبقِ على الشاشة أعلى حرارة في اليوم.', 'Crée maxi = 0 avant while, puis maxi = max(maxi, t) dans la boucle.', 'أنشئ maxi = 0 قبل while، ثم {maxi = max(maxi, t)} داخل الحلقة.']],
  q: [['L’I²C utilise…', 'I²C يستعمل…', [['2 fils : SDA et SCL', 'سلكين: SDA وSCL'], ['8 fils', '8 أسلاك']], 0], ['Ce programme est écrit en…', 'هذا البرنامج مكتوب بلغة…', ['MicroPython', 'C++', 'HTML'], 0]]
});

fiche('M4-A10', pieces('NodeMCU, plaque d’essai, capteur DHT11, LED RVB à cathode commune, trois résistances de 220 Ω', '<p><b>Couleurs :</b> bleu sous 18 °C, vert jusqu’à 26 °C, rouge au-dessus. Une mesure sur trois est envoyée au serveur en JSON (sans serveur disponible, l’envoi peut être simulé).</p>'));
L('M4-A10', {
  bb: 1, p: { bb: B0, n: ['nodemcu', null, {}], d: ['dht', null, {}], l: ['rgb', null, { low: 1 }], r1: RS(220), r2: RS(220), r3: RS(220) }, b: { n: 'b3', d: 'h23 h24 h25', l: 'd27 d25 d24 d26', r1: 'b30 b27', r2: 'a21 a25', r3: 'b20 b24' },
  w: W('n.3V33 +h6 r | n.GND4 -h7 k | j23 +h19 r | j25 -h21 k | f24 n.D2 y | n.D5 e30 r | n.D6 e21 g | n.D7 e20 b | a26 -b21 k | n.GND2 -b10 k'), cd: { n: 0 }, ph: 'post', c: [env('temp', 0, 45, '°C', ['Température', 'الحرارة']), env('hum', 10, 95, '%', ['Humidité', 'الرطوبة'])],
  et: [['n', ['NodeMCU', 'بطاقة NodeMCU'], ['Une petite carte avec le Wi-Fi intégré. Sa puce est l’ESP8266.', 'بطاقة صغيرة فيها Wi-Fi. شريحتها ESP8266.']], ['d', ['Capteur DHT11', 'الحسّاس DHT11'], ['Il mesure la température et l’humidité.', 'يقيس الحرارة والرطوبة.']], ['l', ['LED RVB', 'مصباح RGB'], ['Bleue s’il fait froid, verte s’il fait bon, rouge s’il fait chaud.', 'أزرق إذا كان الجوّ بارداً، وأخضر إذا كان معتدلاً، وأحمر إذا كان حارّاً.']], ['r1', ['Résistance du rouge', 'مقاومة الأحمر'], ['Une résistance de 220 Ω par couleur.', 'مقاومة 220 Ω لكل لون.']], N.plus('bb.+h12', '3V3')],
  sch: [{ mod: ['capteur DHT11', 'الحسّاس DHT11'], f: [['D2', 'OUT', 'a'], ['3V3', '+', 'p'], ['GND', '−', 'n']] }, { br: [['D5', ['r:220 Ω', 'led:rouge|أحمر']], ['D6', ['r:220 Ω', 'led:verte|أخضر']], ['D7', ['r:220 Ω', 'led:bleue|أزرق']]], a: 'GND' }],
  fin: ['Le capteur entre par D2. Les trois couleurs sortent par D5, D6 et D7. Le Wi-Fi n’a besoin d’aucun fil.', 'يدخل الحسّاس من D2. وتخرج الألوان الثلاثة من D5 وD6 وD7. ولا يحتاج Wi-Fi إلى أي سلك.'],
  a: { t: 'عقدة طقس Wi-Fi ‏(NodeMCU)', i: 'شيء متّصل يقيس ويعرض لوناً ويرسل بياناته عبر Wi-Fi.', l: ['في ESP8266 ‏Wi-Fi مدمج.', 'الحسّاسات على 3V3، لا على Vin ‏(5 V) أبداً.', 'تُستعمل D3 وD4 وD8 عند الإقلاع، لذلك نختار D2 وD5 وD6 وD7.', 'الحلقة: نقيس ثم نعرض ثم نرسل.', 'أزرق تحت 18 °C، أخضر حتى 26 °C، أحمر فوقها.'], h: H('*القطع:* ‏{NodeMCU}، لوحة تجارب، حسّاس {DHT11}، مصباح RGB بقطب سالب مشترك، ثلاث مقاومات {220 Ω}.|*الألوان:* أزرق تحت {18 °C}، أخضر حتى {26 °C}، أحمر فوقها. يُرسل قياس من كل ثلاثة إلى الخادم بصيغة {JSON}.') },
  y: [['Passe de 15 à 22 puis 30 °C et regarde la couleur.', 'انتقل من 15 إلى 22 ثم 30 °C وانظر إلى اللون.'], ['Repère l’envoi JSON, une mesure sur trois.', 'لاحظ إرسال JSON، قياس من كل ثلاثة.']],
  px: [
    [8, 'Le DHT11 est sur la broche D2.', 'DHT11 على المنفذ D2.'],
    [12, 'Allume ou éteint chaque couleur : 1 pour oui, 0 pour non.', 'يشعل كل لون أو يطفئه: 1 لنعم و0 للا.'],
    [19, 'Demande à rejoindre le réseau Wi-Fi.', 'يطلب الدخول إلى شبكة Wi-Fi.'],
    [25, 'Lit la température et l’humidité.', 'يقرأ الحرارة والرطوبة.'],
    [28, 'Moins de 18 °C : bleu.', 'أقلّ من 18 °C: أزرق.'],
    [30, 'Ni froid, ni doux : rouge.', 'ليس بارداً ولا معتدلاً: أحمر.'],
    [33, 'Une mesure sur trois part sur le réseau.', 'يُرسل قياس من كل ثلاثة عبر الشبكة.'],
    [34, 'Fabrique le message, au format JSON.', 'يصنع الرسالة بصيغة JSON.'],
    [39, 'L’envoie et garde la réponse. 200 veut dire que tout va bien.', 'يرسلها ويحفظ الجواب. 200 تعني أن كل شيء بخير.']],
  df: [
    ['Ajoute le jaune entre 26 et 30 °C.', 'أضف الأصفر بين 26 و30 °C.', 'Le jaune, c’est rouge et vert ensemble : couleur(1, 1, 0).', 'الأصفر هو الأحمر والأخضر معاً: ‏couleur(1, 1, 0).'],
    ['Envoie une mesure sur dix.', 'أرسل قياساً من كل عشرة.', 'Change le 3 de la ligne 33 en 10.', 'غيّر 3 في السطر 33 إلى 10.']],
  q: [['À 30 °C, la LED est…', 'عند 30 °C، المصباح…', [['bleue', 'أزرق'], ['verte', 'أخضر'], ['rouge', 'أحمر']], 2], ['Les données partent au format…', 'ترسل البيانات بصيغة…', ['JSON', 'MP3', 'PDF'], 0]]
});

{ const f = FI['M4-A11']; if (f) FI['M4-A11'] = Object.assign({}, f, { h: f.h.replace(/<p>## (.*?)<\/p>/g, '<h4>$1</h4>').replace(/<li>\[ \] /g, '<li>').replace('batterie 6 V, driver L298N, 2 moteurs', 'boîtier de 4 piles AA (6 V), pont en H L298N, 2 moteurs avec leur roue') }); }
L('M4-A11', {
  bb: 1, p: { pi: ['rpi', [-10.4, 3.6], {}], m: ['mega', [3.4, 3.4], {}], d: ['l298', [1.2, -6.2], {}], g: ['motor', [-9.6, -7], { wheel: 1, dir: -1, tag: ['Gauche', 'يسار'] }, 180], h: ['motor', [12, -7], { wheel: 1, tag: ['Droit', 'يمين'] }], bt: ['battery', [15, 3.6], { v: 6, n: 4 }] }, w: 'bt.+ d.12v r | bt.- d.gnd k | m.GND2 d.gnd k | m.5V d.5v r | m.D10 d.ena o | m.D9 d.in1 y | m.D8 d.in2 y | m.D7 d.in3 b | m.D6 d.in4 b | m.D5 d.enb o | d.out1 g.+ r | d.out2 g.- k | d.out3 h.+ r | d.out4 h.- k | pi.GND m.GND k | pi.GPIO14 m.D19 g', cd: { pi: 0, m: 1 }, rob: ['g', 'h'], r: ['V g.+ g.-', 'V h.+ h.-'],
  et: [['pi', ['Raspberry Pi 4 : le cerveau', 'Raspberry Pi 4: الدماغ'], ['Il décide du trajet et envoie une lettre par ordre.', 'يقرّر المسار ويرسل حرفاً لكل أمر.']], ['m', ['Arduino Mega : les muscles', 'Arduino Mega: العضلات'], ['Il traduit la lettre en vitesse pour chaque roue.', 'يترجم الحرف إلى سرعة لكل عجلة.']], ['d', ['Pont en H L298N', 'جسر H ‏L298N'], ['Il donne aux moteurs le courant des piles, dans un sens ou dans l’autre.', 'يعطي المحرّكين تيار البطاريات في هذا الاتجاه أو ذاك.']], ['bt', ['4 piles AA', '4 بطاريات AA'], ['6 V, seulement pour les moteurs.', '6 V للمحرّكين فقط.']], ['g', ['Roue gauche', 'العجلة اليسرى'], ['Reliée à OUT1 et OUT2.', 'موصولة بـ OUT1 وOUT2.']], ['h', ['Roue droite', 'العجلة اليمنى'], ['Reliée à OUT3 et OUT4.', 'موصولة بـ OUT3 وOUT4.']]],
  sch: [{ h: 350, p: 1, t: 'M50 86V132M92 86V132M124 168H176M124 188H176M124 208H176M124 228H176M124 248H176M124 268H176M124 288H176M124 308H176M206 124V34H296V65M296 79V104H248V124M272 160H349V166M272 210H349V204M272 242H349V248M272 292H349V286', e: 'ic 76 56 100x60 ;x 76 48 ^Raspberry Pi;x 50 80 ^14;x 92 80 ^GND;ic 76 227 96x190 ;x 50 148 ^19;x 92 148 ^GND;x 76 341 ^Mega;ic 224 223 96x198 ;x 206 140 ^12V;x 248 140 ^GND;x 224 341 ^L298N;x 118 168 <GND;x 118 188 <10;x 118 208 <9;x 118 228 <8;x 118 248 <7;x 118 268 <6;x 118 288 <5;x 118 308 <5V;x 182 168 GND;x 182 188 ENA;x 182 208 IN1;x 182 228 IN2;x 182 248 IN3;x 182 268 IN4;x 182 288 ENB;x 182 308 5V;x 266 160 <OUT1;x 266 210 <OUT2;x 266 242 <OUT3;x 266 292 <OUT4;pile 296 72 6 V;m 349 185 M;m 349 267 M', d: ['la broche 14 du Raspberry Pi va à la broche 19 du Mega ; les broches 10 à 5 du Mega commandent ENA, IN1, IN2, IN3, IN4 et ENB du L298N ; les piles de 6 V alimentent 12V et GND ; chaque sortie double alimente un moteur ; toutes les masses sont reliées', 'المنفذ 14 في Raspberry Pi يذهب إلى المنفذ 19 في Mega؛ المنافذ من 10 إلى 5 في Mega تتحكّم في ENA وIN1 وIN2 وIN3 وIN4 وENB في L298N؛ بطاريات 6 V تغذّي 12V وGND؛ وكل خرج مزدوج يغذّي محرّكاً؛ وكل الأراضي موصولة'] }],
  fin: ['Deux cartes, un pont en H et deux moteurs. Toutes les masses se rejoignent.', 'بطاقتان وجسر H ومحرّكان. وتلتقي كل الأراضي.'],
  a: { t: 'روبوت بدماغ وعضلات (Raspberry Pi 4 + Arduino Mega)', i: 'يرسل Raspberry Pi أوامر القيادة، ويتحكّم Arduino Mega في محرّكين عبر L298N.', l: ['الروبوت الحقيقي يوزّع العمل: الحاسوب يخطّط والمتحكّم ينفّذ في الوقت الحقيقي.', 'جسر H يقطع ويعكس تيارات كبيرة.', 'بطارية منفصلة للمحرّكات، لكن <b>كل الأراضي موصولة</b>.', 'TX الخاص بـ Pi ‏(3,3 V) نحو RX الخاص بـ Arduino ‏(5 V) آمن، والعكس يتلف Pi.'], h: H('*القطع:* ‏{Arduino Mega} و{Raspberry Pi 4}، علبة 4 بطاريات {AA} ‏({6 V})، جسر {L298N}، محرّكان بعجلتيهما.|*لاحظ:* أمام، دوران يسار، أمام، دوران يمين، رجوع، توقّف، ثم من البداية.|العجلتان في الاتجاه نفسه: خطّ مستقيم. وفي اتجاهين متعاكسين: دوران في المكان.') },
  y: [['Observe : avant, pivot gauche, avant, pivot droit, recul, arrêt.', 'لاحظ: أمام، دوران يسار، أمام، دوران يمين، رجوع، توقّف.'], ['Débranche un fil du moteur gauche : le robot tourne en rond.', 'انزع سلكاً من المحرّك الأيسر: يدور الروبوت في حلقة.']],
  px: [
    [4, 'Ouvre la liaison série avec l’Arduino, à 9600.', 'يفتح الوصلة التسلسلية مع Arduino بسرعة 9600.'],
    [5, 'Le trajet : une lettre et une durée en secondes, étape par étape.', 'المسار: حرف ومدّة بالثواني، خطوة بخطوة.'],
    [8, 'Prend les étapes l’une après l’autre.', 'يأخذ الخطوات الواحدة بعد الأخرى.'],
    [9, 'Envoie la lettre à l’Arduino.', 'يرسل الحرف إلى Arduino.'],
    [11, 'Laisse rouler le robot pendant la durée prévue.', 'يترك الروبوت يسير المدّة المقرّرة.']],
  px2: [
    [5, 'Marche avant : la première entrée du moteur est à HIGH.', 'السير إلى الأمام: الدخل الأول للمحرّك على HIGH.'],
    [6, 'Marche arrière : c’est la deuxième.', 'السير إلى الخلف: الدخل الثاني.'],
    [7, 'Règle la vitesse. abs() enlève le signe moins.', 'يضبط السرعة. abs() تحذف علامة الناقص.'],
    [18, 'Écoute le Raspberry Pi sur la broche 19.', 'يستمع إلى Raspberry Pi على المنفذ 19.'],
    [24, 'Lit la lettre reçue.', 'يقرأ الحرف الذي وصل.'],
    [26, 'F comme avant : les deux roues à la même vitesse.', 'F تعني إلى الأمام: العجلتان بالسرعة نفسها.'],
    [28, 'L : la roue gauche recule, la droite avance. Le robot pivote.', 'L: العجلة اليسرى ترجع واليمنى تتقدّم. يدور الروبوت في مكانه.']],
  df: [
    ['Fais dessiner un carré au robot.', 'اجعل الروبوت يرسم مربّعاً.', 'Quatre fois la même chose : ("F", 2.0), ("R", 0.6). Ajuste 0.6 jusqu’à un angle droit.', 'أربع مرّات الشيء نفسه: ‏{("F", 2.0), ("R", 0.6)}. اضبط 0.6 حتى تحصل على زاوية قائمة.'],
    ['Ajoute un ordre T, demi-vitesse.', 'أضف الأمر T: نصف السرعة.', 'Côté Mega : if (c == \'T\') rouler(100, 100). Côté Pi : ajoute ("T", 2.0) au trajet.', 'في Mega: ‏{if (c == \'T\') rouler(100, 100)}. وفي Pi أضف {("T", 2.0)} إلى المسار.']],
  q: [['Les deux roues dans des sens opposés : le robot…', 'العجلتان في اتجاهين متعاكسين: الروبوت…', [['pivote sur place', 'يدور في مكانه'], ['va tout droit', 'يسير مستقيماً']], 0], ['Qui pilote les moteurs en temps réel ?', 'من يتحكّم في المحرّكات في الوقت الحقيقي؟', [['L’Arduino Mega', 'Arduino Mega'], ['Le Raspberry Pi', 'Raspberry Pi']], 0]]
});
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

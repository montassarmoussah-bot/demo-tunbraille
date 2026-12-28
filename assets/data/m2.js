/* Hub STEM4ALL · module 2 · Programmer avec Arduino · 30 activités montées sur une vraie plaque d'essai · by TunBraille · Project STEM4ALL
   Format commun : voir m1.js.  En plus, pour un montage (bb: 1) :
   b  trous des pattes, dans l'ordre des bornes du modèle      w   fils : 'uno.D13 bb.a15 o'
   et noms des pièces dans la scène [ancre, nom, explication]  sch schéma électrique (schemas.js, circuit)
   px programme expliqué [ligne, français, arabe]              df  deux défis [consigne fr, ar, indice fr, ar]
   Les textes français des activités 16 à 30 sont ici ; ceux des activités 1 à 15 viennent de fiches.js. */
(function (root) {
const HUB = root.HUB, L = HUB.lesson, { RES, LIGHT, U } = HUB, FI = root.HUB_FICHES = root.HUB_FICHES || {};
const UNO = ['uno', [0, 0], {}], BB = ['bb', [0.5, -7.5], {}];
const env = (e, min, max, u, l, st) => ({ k: 'env', e, min, max, st: st || 1, u, l });
const DIST = env('dist', 3, 100, 'cm', ['Distance de l’obstacle', 'بُعد العائق']);
Object.assign(HUB, { env, DIST });
const fr = (id, t, i, l, h, c) => { FI[id] = { t, i, l, h, c: c ? [{ n: 'Code', py: false, c }] : [] }; };
const code = s => `<code dir="ltr">${s}</code>`;
/* noms qui reviennent souvent */
const N = {
  gnd: e => [e, ['GND', 'GND'], ['Le courant revient à la carte par ici.', 'يعود التيار إلى البطاقة من هنا.']],
  v5: e => [e, ['5V', '5V'], ['Cette broche donne l’énergie au montage.', 'يعطي هذا المنفذ الطاقة للتركيب.']],
  r: e => [e, ['Résistance', 'مقاومة'], ['Elle freine le courant pour protéger la LED.', 'تكبح التيار لتحمي مصباح LED.']],
  moins: e => [e, ['Rail −', 'خطّ −'], ['Tous les trous de ce rail sont reliés à GND.', 'كل ثقوب هذا الخطّ موصولة بـ GND.']],
  plus: e => [e, ['Rail +', 'خطّ +'], ['Tous les trous de ce rail sont reliés au 5V.', 'كل ثقوب هذا الخطّ موصولة بـ 5V.']]
};

/* ============================================================ 1 · Carte et plaque */
L('M2-A01', {
  bb: 1, carte: 1, p: { uno: UNO }, w: '', cd: { uno: 0 }, pins: 'uno',
  a: { t: 'اكتشاف البطاقة', i: 'التعرّف على مناطق Arduino Uno وإرسال أول برنامج.', l: ['المتحكّم ATmega328P هو الذي ينفّذ البرنامج.', 'منفذ USB يغذّي البطاقة ويبرمجها في آن واحد.', 'مقبس التغذية يقبل من 7 إلى 12 V. المنافذ 5V و3.3V وGND وVIN تغذّي التركيبات.', 'المنافذ من D0 إلى D13 رقمية. المنافذ التي تحمل ~ تعطي PWM.', 'المنافذ من A0 إلى A5 تقيس الجهد.', '<code dir="ltr">setup()</code> تُنفَّذ مرّة واحدة عند البداية، ثم تتكرّر <code dir="ltr">loop()</code>.', 'المصباح «L» على البطاقة موصول بالمنفذ 13.'], h: '<p><b>قيم مفيدة:</b> المتحكّم ATmega328P، تعمل بـ <bdi dir="ltr">5 V</bdi>، مدخل التغذية من 7 إلى <bdi dir="ltr">12 V</bdi>، السرعة <bdi dir="ltr">16 MHz</bdi>، القياس <bdi dir="ltr">68,6 × 53,4 mm</bdi>.</p>' },
  y: [['Appuie sur le bouton RESET de la carte en 3D : le programme repart.', 'اضغط زر RESET في البطاقة ثلاثية الأبعاد: يعيد البرنامج من البداية.'], ['Remplace HIGH par LOW, puis appuie sur « Exécuter ».', 'عوّض HIGH بـ LOW ثم اضغط «نفّذ».'], ['Ajoute delay(500) et un digitalWrite LOW pour faire clignoter la LED « L ».', 'أضف delay(500) وdigitalWrite بقيمة LOW ليومض المصباح «L».']],
  px: [
    [1, 'Un commentaire. Tout ce qui suit // est écrit pour toi, la carte ne le lit pas.', 'تعليق. كل ما يأتي بعد // مكتوب لك، ولا تقرؤه البطاقة.'],
    [2, 'setup() s’exécute une seule fois, quand la carte démarre.', 'setup() تُنفَّذ مرّة واحدة عندما تشتغل البطاقة.'],
    [3, 'LED_BUILTIN est l’autre nom de la broche 13. Elle devient une sortie.', 'LED_BUILTIN هو الاسم الآخر للمنفذ 13. يصبح مخرجاً.'],
    [6, 'loop() recommence sans arrêt, tant que la carte a du courant.', 'loop() تعيد نفسها دون توقّف ما دامت البطاقة تصلها الكهرباء.'],
    [7, 'Met 5 V sur la broche 13 : la LED « L » s’allume.', 'يضع 5 V على المنفذ 13: يشتعل المصباح «L».']],
  df: [
    ['Fais clignoter la LED « L » : une seconde allumée, une seconde éteinte.', 'اجعل المصباح «L» يومض: ثانية مشتعلاً وثانية مطفأً.', 'Après HIGH, ajoute delay(1000), puis LOW, puis encore delay(1000).', 'بعد HIGH أضف delay(1000)، ثم LOW، ثم delay(1000) مرّة أخرى.'],
    ['Fais-la battre comme un cœur : deux éclats courts, puis une longue pause.', 'اجعله ينبض مثل القلب: ومضتان قصيرتان ثم توقّف طويل.', 'Un éclat court : HIGH, delay(100), LOW, delay(100). La longue pause : delay(900).', 'الومضة القصيرة: HIGH ثم delay(100) ثم LOW ثم delay(100). والتوقّف الطويل: delay(900).']],
  q: [['Combien de fois setup() s’exécute-t-elle ?', 'كم مرّة تُنفَّذ setup()؟', [['Une seule fois', 'مرّة واحدة'], ['Sans arrêt', 'دون توقّف'], ['Jamais', 'أبداً']], 0], ['Quelles broches mesurent une tension ?', 'أي منافذ تقيس الجهد؟', [['0 à 13', 'من 0 إلى 13'], ['A0 à A5', 'من A0 إلى A5'], ['GND', 'GND']], 1]]
});

fr('M2-A16', 'Les broches', 'Savoir à quoi sert chaque trou de la carte, et en lire un.', [
  'Les broches 0 à 13 sont numériques : 0 V (LOW) ou 5 V (HIGH).', 'Celles marquées ~ savent aussi doser la puissance. C’est le PWM.', 'A0 à A5 mesurent une tension et donnent un nombre de 0 à 1023.',
  '5V, 3.3V et GND ne se programment pas : elles alimentent le montage.', `Une entrée reliée à rien lit n’importe quoi. ${code('INPUT_PULLUP')} la tient à 5 V grâce à une résistance cachée dans la puce.`],
  '<p><b>Valeurs clés :</b> 20 mA conseillés par broche, 40 mA au maximum, 200 mA pour toute la carte.</p><p><b>À laisser libres :</b> les broches 0 et 1 servent à parler avec l’ordinateur.</p>',
`// Broche 2 : libre, ou reliee a GND ?
const int BROCHE = 2;

void setup() {
  Serial.begin(9600);
  pinMode(BROCHE, INPUT_PULLUP);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  int etat = digitalRead(BROCHE);
  digitalWrite(LED_BUILTIN, etat == LOW);
  if (etat == LOW) Serial.println("Reliee a GND : LOW");
  else Serial.println("Libre : HIGH");
  delay(500);
}`);
L('M2-A16', {
  bb: 1, carte: 'b', p: { uno: UNO }, w: 'uno.D2 uno.GND2 b', cd: { uno: 0 }, r: ['V uno.D2 uno.GND'],
  et: [['uno.D7', ['0 à 13 : numériques', '0 إلى 13: رقمية'], ['Elles valent 0 V ou 5 V. Celles marquées ~ dosent la puissance.', 'قيمتها 0 V أو 5 V. وتلك التي تحمل ~ تضبط القدرة.']], ['uno.A2', ['A0 à A5 : mesurer', 'A0 إلى A5: القياس'], ['Elles lisent une tension et donnent un nombre de 0 à 1023.', 'تقرأ جهداً وتعطي عدداً من 0 إلى 1023.']], ['uno.GND', ['5V, 3.3V, GND : alimenter', '5V و3.3V وGND: التغذية'], ['Elles donnent l’énergie au montage.', 'تعطي الطاقة للتركيب.']], ['uno.D2', ['Broche 2', 'المنفذ 2'], ['Le fil bleu la relie à GND : elle lit LOW.', 'يصلها السلك الأزرق بـ GND: تقرأ LOW.']]],
  sch: [{ de: '2', el: ['fil'], a: 'GND' }], fin: ['La broche 2 est reliée à GND : la carte lit LOW, et la LED « L » s’allume.', 'المنفذ 2 موصول بـ GND: تقرأ البطاقة LOW ويشتعل المصباح «L».'],
  a: { t: 'المنافذ', i: 'معرفة دور كل ثقب في البطاقة، وقراءة واحد منها.', l: ['المنافذ من 0 إلى 13 رقمية: ‏0 V ‏(LOW) أو 5 V ‏(HIGH).', 'المنافذ التي تحمل العلامة ~ تستطيع أيضاً ضبط القدرة. هذا هو PWM.', 'المنافذ من A0 إلى A5 تقيس الجهد وتعطي عدداً من 0 إلى 1023.', 'المنافذ 5V و3.3V وGND لا تُبرمج: هي تغذّي التركيب.', `الدخل غير الموصول يقرأ أي شيء. ${code('INPUT_PULLUP')} تثبّته على 5 V بمقاومة مخفية داخل الشريحة.`], h: '<p><b>قيم مفيدة:</b> يُنصح بـ <bdi dir="ltr">20 mA</bdi> لكل منفذ، والحدّ الأقصى <bdi dir="ltr">40 mA</bdi>، و<bdi dir="ltr">200 mA</bdi> للبطاقة كلها.</p><p><b>اتركهما حرّين:</b> المنفذان 0 و1 يستعملهما الحاسوب للتحدّث مع البطاقة.</p>' },
  y: [['Trouve dans la liste les six broches marquées ~.', 'ابحث في القائمة عن المنافذ الستّة التي تحمل ~.'], ['Onglet Monter : débranche le fil bleu. La broche passe à HIGH.', 'تبويب «أركّب»: انزع السلك الأزرق. ينتقل المنفذ إلى HIGH.'], ['Remplace delay(500) par delay(100) : les messages défilent plus vite.', 'عوّض delay(500) بـ delay(100): تمرّ الرسائل أسرع.']],
  px: [
    [2, 'Donne un nom à la broche 2.', 'يعطي اسماً للمنفذ 2.'],
    [5, 'Ouvre la conversation avec l’ordinateur, à 9600 bits par seconde.', 'يفتح المحادثة مع الحاسوب بسرعة 9600 بت في الثانية.'],
    [6, 'La broche 2 devient une entrée, tenue à 5 V par la résistance de la puce.', 'يصبح المنفذ 2 دخلاً، تثبّته مقاومة الشريحة على 5 V.'],
    [11, 'Lit la broche : LOW si le fil la relie à GND, HIGH sinon.', 'يقرأ المنفذ: LOW إذا وصله السلك بـ GND، وإلا HIGH.'],
    [12, 'Allume la LED « L » seulement quand la broche vaut LOW.', 'يشعل المصباح «L» فقط عندما تكون قيمة المنفذ LOW.'],
    [13, 'Écrit le résultat dans le moniteur série.', 'يكتب النتيجة في الشاشة التسلسلية.']],
  df: [
    ['Compte combien de fois le fil a touché GND.', 'احسب كم مرّة لمس السلك GND.', 'Crée int fois = 0 en haut. Ajoute 1 quand la broche passe de HIGH à LOW.', 'أنشئ int fois = 0 في الأعلى. أضف 1 عندما ينتقل المنفذ من HIGH إلى LOW.'],
    ['Fais clignoter la LED « L » très vite tant que le fil touche GND.', 'اجعل المصباح «L» يومض بسرعة ما دام السلك يلمس GND.', 'Dans le if : HIGH, delay(80), LOW, delay(80).', 'داخل if: HIGH ثم delay(80) ثم LOW ثم delay(80).']],
  q: [['Une broche numérique peut valoir…', 'قيمة المنفذ الرقمي تكون…', [['LOW ou HIGH', 'LOW أو HIGH'], ['0 à 1023', 'من 0 إلى 1023'], ['une couleur', 'لوناً']], 0], ['Pour mesurer une tension, on prend la broche…', 'لقياس جهد نستعمل المنفذ…', ['13', 'A0', 'GND'], 1]]
});

fr('M2-A17', 'Alimenter sans danger', 'Mesurer les tensions de la carte, et éviter les branchements qui l’abîment.', [
  'Le port USB donne 5 V à la carte, et 500 mA au maximum.', 'La broche 5V alimente les pièces. La broche 3.3V alimente les modules plus fragiles.', 'Tous les GND de la carte sont reliés entre eux.',
  'Ne relie jamais 5V à GND avec un fil : c’est un court-circuit, tout chauffe.', 'Ne mets jamais plus de 5 V sur une broche, et ne branche jamais un moteur directement dessus.', 'Débranche le câble USB avant de changer un montage.'],
  '<p><b>Valeurs clés :</b> 3.3V : 50 mA au maximum. Prise ronde : 7 à 12 V.</p><p><b>Multimètre :</b> bouton sur V continu, pointe noire sur GND, pointe rouge sur la broche à mesurer.</p>',
`// Trois broches a mesurer : 13, 7 et 9
void setup() {
  pinMode(13, OUTPUT);
  pinMode(7, OUTPUT);
  pinMode(9, OUTPUT);
  digitalWrite(13, HIGH);   // 5 V
  digitalWrite(7, LOW);     // 0 V
  analogWrite(9, 127);      // 5 V la moitie du temps
}

void loop() {
}`);
const PM = { uno: UNO, v: ['meter', [8.4, -0.5], { m: 'V' }] }, WM = b => `uno.GND3 v.- k | uno.${b} v.+ r`;
L('M2-A17', {
  bb: 1, carte: 'p', p: PM, w: WM('5V'), cd: { uno: 0 }, r: ['V v.+ v.-'],
  va: { d: 0, l: ['Où va la pointe rouge ?', 'أين يوضع الطرف الأحمر؟'], v: [['5V', '5V'], ['3.3V', '3V3'], ['13', 'D13'], ['9', 'D9'], ['7', 'D7']].map(([l, b]) => ({ l: [l, l], p: PM, w: WM(b) })) },
  et: [['v', ['Multimètre', 'جهاز القياس'], ['Il affiche la tension entre ses deux pointes.', 'يعرض الجهد بين طرفيه.']], ['uno.5V', ['5V', '5V'], ['Toujours 5 V, tant que la carte est branchée.', 'دائماً 5 V ما دامت البطاقة موصولة.']], ['uno.3V3', ['3.3V', '3.3V'], ['Pour les modules qui ne supportent pas 5 V.', 'للوحدات التي لا تتحمّل 5 V.']], ['uno.GND3', ['GND', 'GND'], ['Le zéro : on mesure toujours par rapport à lui.', 'الصفر: نقيس دائماً بالنسبة إليه.']]],
  sch: [{ mod: ['multimètre', 'جهاز القياس'], s: 'V', f: [['5V', ['pointe +', 'الطرف +'], 'p'], ['GND', ['pointe −', 'الطرف −'], 'n']] }], fin: ['Le multimètre affiche 5 V : la carte est bien alimentée.', 'يعرض الجهاز 5 V: التغذية سليمة.'],
  a: { t: 'تغذية آمنة', i: 'قياس جهود البطاقة وتجنّب التوصيلات التي تتلفها.', l: ['منفذ USB يعطي البطاقة 5 V، و500 mA كحدّ أقصى.', 'المنفذ 5V يغذّي القطع. والمنفذ 3.3V يغذّي الوحدات الأكثر حساسية.', 'كل منافذ GND في البطاقة موصولة ببعضها.', 'لا تصل أبداً 5V بـ GND بسلك: هذه دارة قصيرة وكل شيء يسخن.', 'لا تضع أبداً أكثر من 5 V على منفذ، ولا توصل محرّكاً به مباشرة.', 'انزع كابل USB قبل تغيير التركيب.'], h: '<p><b>قيم مفيدة:</b> المنفذ <bdi dir="ltr">3.3V</bdi>: ‏<bdi dir="ltr">50 mA</bdi> كحدّ أقصى. المقبس الدائري: من 7 إلى <bdi dir="ltr">12 V</bdi>.</p><p><b>جهاز القياس:</b> الزر على V المستمر، الطرف الأسود على GND، والطرف الأحمر على المنفذ المطلوب.</p>' },
  y: [['Sous la scène, pose la pointe rouge sur 3.3V, puis sur 13, 9 et 7. Lis l’écran.', 'أسفل المشهد، ضع الطرف الأحمر على 3.3V ثم على 13 و9 و7. اقرأ الشاشة.'], ['Broche 9 : 2,5 V. Elle passe la moitié du temps à 5 V, et l’appareil montre la moyenne.', 'المنفذ 9: ‏2,5 V. يبقى نصف الوقت على 5 V، ويعرض الجهاز المعدّل.'], ['Remplace 127 par 64 : la broche 9 descend vers 1,25 V.', 'عوّض 127 بـ 64: ينزل المنفذ 9 إلى حوالي 1,25 V.']],
  px: [
    [3, 'Les trois broches deviennent des sorties.', 'تصبح المنافذ الثلاثة مخارج.'],
    [6, 'La broche 13 reste à 5 V.', 'يبقى المنفذ 13 على 5 V.'],
    [7, 'La broche 7 reste à 0 V.', 'يبقى المنفذ 7 على 0 V.'],
    [8, 'La broche 9 bascule très vite. 127 est la moitié de 255 : elle est à 5 V la moitié du temps.', 'المنفذ 9 ينقلب بسرعة كبيرة. 127 هي نصف 255: يكون على 5 V نصف الوقت.'],
    [11, 'Rien à répéter : les broches gardent leur état.', 'لا شيء يتكرّر: تحتفظ المنافذ بحالتها.']],
  df: [
    ['Règle la broche 9 pour lire 1 V sur le multimètre.', 'اضبط المنفذ 9 لتقرأ 1 V على الجهاز.', '1 V est le cinquième de 5 V. Le cinquième de 255 est 51.', '‏1 V هو خُمس 5 V. وخُمس 255 هو 51.'],
    ['Fais monter la broche 9 volt par volt, toutes les deux secondes.', 'ارفع جهد المنفذ 9 فولطاً بعد فولط كل ثانيتين.', 'Dans loop() : analogWrite(9, 51), delay(2000), puis 102, 153, 204 et 255.', 'في loop(): اكتب analogWrite(9, 51) ثم delay(2000)، بعدها 102 و153 و204 و255.']],
  q: [['Relier 5V à GND avec un fil, c’est…', 'وصل 5V بـ GND بسلك هو…', [['un court-circuit', 'دارة قصيرة'], ['une bonne masse', 'تأريض جيّد'], ['une mesure', 'قياس']], 0], ['La pointe noire du multimètre se pose sur…', 'يوضع الطرف الأسود لجهاز القياس على…', ['5V', 'GND', '13'], 1]]
});

fr('M2-A18', 'Envoyer un programme', 'Envoyer un programme depuis l’ordinateur, et comprendre les messages d’erreur.', [
  'Le logiciel Arduino IDE est gratuit. On y écrit le programme, puis on l’envoie par le câble USB.', 'Avant d’envoyer, on choisit la carte et le port. Le port est la prise où la carte est branchée.', 'Le bouton ✓ vérifie le programme. Le bouton → l’envoie dans la carte.',
  'Pendant l’envoi, les LED TX et RX clignotent : la carte et l’ordinateur se parlent.', 'La carte garde le programme, même débranchée.'],
  '<p><b>Câble :</b> USB-A vers USB-B, le même que celui d’une imprimante.</p><p><b>Mémoire :</b> 32 Ko pour le programme, 2 Ko pour les variables.</p>',
`int tours = 0;

void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.println("Programme bien recu !");
}

void loop() {
  tours = tours + 1;
  Serial.print("Tour ");
  Serial.println(tours);
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}`);
L('M2-A18', {
  bb: 1, ide: 1, p: { uno: UNO, pc: ['deco', [-11.5, -1.5], { k: 'pc', cable: [[5.9, 0.5, 0.2], [6.2, 0.62, -0.9]] }] }, w: '', cd: { uno: 0 },
  et: [['pc', ['Ordinateur', 'الحاسوب'], ['On y écrit le programme avec Arduino IDE.', 'نكتب عليه البرنامج في Arduino IDE.']], ['uno', ['Carte Uno', 'بطاقة Uno'], ['Elle reçoit le programme et le garde en mémoire.', 'تستقبل البرنامج وتحفظه في ذاكرتها.']]],
  a: { t: 'إرسال برنامج', i: 'إرسال برنامج من الحاسوب وفهم رسائل الخطأ.', l: ['برنامج Arduino IDE مجاني. نكتب فيه البرنامج ثم نرسله بكابل USB.', 'قبل الإرسال نختار البطاقة والمنفذ. المنفذ هو المكان الذي وُصلت به البطاقة.', 'الزر ✓ يتحقّق من البرنامج. والزر → يرسله إلى البطاقة.', 'أثناء الإرسال يومض المصباحان TX وRX: البطاقة والحاسوب يتحدّثان.', 'تحتفظ البطاقة بالبرنامج حتى بعد نزع الكابل.'], h: '<p><b>الكابل:</b> من USB-A إلى USB-B، مثل كابل الطابعة.</p><p><b>الذاكرة:</b> <bdi dir="ltr">32 Ko</bdi> للبرنامج و<bdi dir="ltr">2 Ko</bdi> للمتغيّرات.</p>' },
  y: [['Choisis exprès la mauvaise carte, envoie, et lis le message.', 'اختر عمداً بطاقة خاطئة ثم أرسل واقرأ الرسالة.'], ['Débranche le câble et essaie d’envoyer.', 'انزع الكابل وحاول الإرسال.'], ['Remplace "Programme bien recu !" par ton prénom.', 'عوّض "Programme bien recu !" باسمك.']],
  px: [
    [1, 'Une variable : une case de mémoire qui s’appelle « tours ». Elle commence à 0.', 'متغيّر: خانة في الذاكرة اسمها «tours». تبدأ من 0.'],
    [4, 'Ouvre la conversation avec l’ordinateur.', 'يفتح المحادثة مع الحاسوب.'],
    [6, 'Écrit ce message une seule fois, au démarrage.', 'يكتب هذه الرسالة مرّة واحدة عند البداية.'],
    [10, 'Ajoute 1 à chaque tour de loop().', 'يضيف 1 في كل دورة من loop().'],
    [11, 'print() reste sur la même ligne. println() passe à la ligne suivante.', 'print() تبقى في السطر نفسه. println() تنتقل إلى السطر التالي.'],
    [13, 'Puis la LED « L » clignote, une fois par seconde.', 'ثم يومض المصباح «L» مرّة في الثانية.']],
  df: [
    ['Affiche ton prénom une seule fois, puis compte les tours de 10 en 10.', 'اكتب اسمك مرّة واحدة، ثم احسب الدورات عشرة عشرة.', 'Une seule fois : dans setup(). De 10 en 10 : tours = tours + 10.', 'مرّة واحدة: داخل setup(). عشرة عشرة: tours = tours + 10.'],
    ['Affiche les secondes écoulées depuis le départ.', 'اعرض الثواني منذ البداية.', 'millis() compte les millièmes de seconde. Écris Serial.println(millis() / 1000).', 'millis() تعدّ أجزاء الألف من الثانية. اكتب Serial.println(millis() / 1000).']],
  q: [['Le port, c’est…', 'المنفذ (port) هو…', [['la prise où la carte est branchée', 'المكان الذي وُصلت به البطاقة'], ['la vitesse du programme', 'سرعة البرنامج'], ['le nom du fichier', 'اسم الملف']], 0], ['Tu débranches la carte, puis tu la rebranches. Le programme…', 'تنزع البطاقة ثم تعيد وصلها. البرنامج…', [['est effacé', 'يُمحى'], ['est encore là', 'ما زال موجوداً']], 1]]
});

fr('M2-A19', 'La plaque d’essai', 'Savoir quels trous sont reliés, pour monter un circuit sans soudure.', [
  'Les cinq trous d’une colonne, de a à e, sont reliés par une petite lame de métal. De f à j aussi.', 'Le sillon du milieu sépare les deux moitiés : e et f ne se touchent pas.', 'Les rails + et − sont reliés sur toute leur longueur. Ils distribuent le 5 V et le GND.',
  'Deux pattes dans la même colonne se touchent, comme si elles étaient soudées.', 'Les pattes d’une pièce vont donc dans des colonnes différentes.'],
  '<p><b>Plaque de 400 trous :</b> 30 colonnes, 10 rangées et 4 rails de 25 trous. Un trou tous les 2,54 mm.</p><p><b>Attention :</b> sur certaines grandes plaques, les rails sont coupés au milieu.</p>');
L('M2-A19', {
  bb: 1, trous: 1, p: { uno: UNO, bb: BB, r: ['res', null, { r: 220 }], l: ['led', null, { c: 'green' }] }, b: { r: 'e15 e11', l: 'd11 d10' }, w: 'uno.5V bb.a15 r | bb.a10 uno.GND2 k', r: ['I l', 'V uno.5V uno.GND'],
  et: [['bb.a15', ['Colonne 15', 'العمود 15'], ['Le fil rouge et la résistance se touchent ici.', 'هنا يتلامس السلك الأحمر والمقاومة.']], N.r('r'), ['l', ['LED', 'مصباح LED'], ['Sa patte longue touche la résistance, colonne 11.', 'ساقه الطويلة تلمس المقاومة في العمود 11.']], ['bb.a10', ['Colonne 10', 'العمود 10'], ['Le fil noir et la patte courte de la LED se touchent ici.', 'هنا يتلامس السلك الأسود والساق القصيرة للمصباح.']]],
  sch: [{ de: '5V', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['La LED s’allume sans programme : le 5 V fait le tour complet.', 'يشتعل LED دون برنامج: التيار يدور الدورة كلها.'],
  m: S => [['I = (5 − V<sub>LED</sub>) ÷ 220', S.parts.l ? U.A(Math.abs(S.parts.l.i.i || 0)) : '0 mA'], ['V<sub>LED</sub>', S.parts.l ? U.V(Math.abs(S.v('l', 'a') - S.v('l', 'k'))) : '0 V']],
  a: { t: 'لوحة التجارب', i: 'معرفة الثقوب الموصولة ببعضها لتركيب دارة دون لحام.', l: ['الثقوب الخمسة في العمود الواحد، من a إلى e، موصولة بصفيحة معدنية صغيرة. ومن f إلى j كذلك.', 'الأخدود في الوسط يفصل النصفين: ‏e وf لا يتلامسان.', 'الخطّان + و− موصولان على طولهما. يوزّعان 5 V وGND.', 'ساقان في العمود نفسه تتلامسان كأنهما ملحومتان.', 'لذلك توضع أرجل القطعة في أعمدة مختلفة.'], h: '<p><b>لوحة 400 ثقب:</b> ‏30 عموداً و10 صفوف و4 خطوط من 25 ثقباً. ثقب كل <bdi dir="ltr">2,54 mm</bdi>.</p><p><b>انتبه:</b> في بعض اللوحات الكبيرة تنقطع الخطوط في الوسط.</p>' },
  y: [['Touche un trou de la plaque : ses voisins reliés s’allument.', 'المس ثقباً في اللوحة: تضيء الثقوب الموصولة به.'], ['Joue à « Reliés ou pas ? » et vise 6 bonnes réponses.', 'العب «موصولان أم لا؟» وحاول الحصول على 6 إجابات صحيحة.'], ['Onglet Monter : débranche le fil rouge. Tout s’éteint, le tour est coupé.', 'تبويب «أركّب»: انزع السلك الأحمر. ينطفئ كل شيء لأن الدورة انقطعت.']],
  df: [
    ['La LED est en d20 et d19. Où vont les deux pattes de la résistance ?', 'مصباح LED في d20 وd19. أين توضع ساقا المقاومة؟', 'Une patte touche la patte longue de la LED : colonne 20. L’autre va quatre colonnes plus loin.', 'ساق تلمس الساق الطويلة للمصباح: العمود 20. والأخرى أبعد بأربعة أعمدة.'],
    ['Refais ce circuit sur papier avec les rails : 5V sur le rail +, GND sur le rail −.', 'ارسم هذه الدارة على الورق باستعمال الخطّين: 5V على خطّ + وGND على خطّ −.', 'Il faut deux fils de plus : du rail + à la colonne 15, et de la colonne 10 au rail −.', 'تحتاج إلى سلكين إضافيين: من خطّ + إلى العمود 15، ومن العمود 10 إلى خطّ −.']],
  q: [['Les trous b12 et e12 sont…', 'الثقبان b12 وe12…', [['reliés', 'موصولان'], ['séparés', 'منفصلان']], 0], ['Les trous e12 et f12 sont…', 'الثقبان e12 وf12…', [['reliés', 'موصولان'], ['séparés par le sillon', 'يفصلهما الأخدود']], 1]]
});

/* ============================================================ 2 · Lumière */
const LEDS = { k: 'opt', id: 'l', o: 'c', v: [['red', ['Rouge', 'أحمر']], ['green', ['Verte', 'أخضر']], ['yellow', ['Jaune', 'أصفر']], ['blue', ['Bleue', 'أزرق']]], l: ['Couleur de la LED', 'لون المصباح'] };
L('M2-A02', {
  bb: 1, p: { uno: UNO, bb: BB, r: ['res', null, { r: 220 }], l: ['led', null, { c: 'red' }] },
  b: { r: 'e15 e11', l: 'd11 d10' }, w: 'uno.D13 bb.a15 o | bb.a10 uno.GND2 k', cd: { uno: 0 },
  c: [RES('r', [220, 1000, 10000]), LEDS], r: ['I l'], s: [['uno.D13', 'D13']], sv: 5.5, ss: 4,
  et: [
    ['uno.D13', ['Broche 13', 'المنفذ 13'], ['Ton programme la met à HIGH (5 V), puis à LOW (0 V).', 'يضعه برنامجك على HIGH ‏(5 V) ثم على LOW ‏(0 V).']], N.gnd('uno.GND2'), N.r('r'),
    ['l', ['LED', 'مصباح LED'], ['Elle s’allume quand le courant entre par sa patte longue.', 'يشتعل عندما يدخل التيار من ساقه الطويلة.']],
    ['bb', ['Plaque d’essai', 'لوحة التجارب'], ['Les cinq trous d’une même colonne sont reliés entre eux.', 'الثقوب الخمسة في العمود نفسه موصولة ببعضها.']]],
  sch: [{ de: '13', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['La LED clignote : le courant fait tout le tour.', 'يومض مصباح LED: التيار يدور الدورة كلها.'],
  a: { t: 'وميض مصباح LED', i: 'أول دارة خارجية: مصباح LED يومض.', l: ['الخرج الرقمي ينتقل بين 0 V ‏(LOW) و5 V ‏(HIGH).', 'يحتاج LED دائماً إلى مقاومة على التوالي للحدّ من التيار.', 'الإيقاع تحدّده وقفتا <code dir="ltr">delay()</code>.', 'مع مقاومة أكبر (10 kΩ) يضيء LED أقلّ بكثير.'], h: '<p><b>قيم مفيدة:</b> التيار <bdi dir="ltr">I ≈ (5 − 2) ÷ 220 ≈ 14 mA</bdi>. حدّ المصباح <bdi dir="ltr">20 mA</bdi>.</p>' },
  y: [['Change DUREE_ON à 100 dans le code, puis exécute.', 'غيّر DUREE_ON إلى 100 في البرنامج ثم نفّذ.'], ['Essaie 10 kΩ : la LED est à peine visible.', 'جرّب 10 kΩ: يكاد LED لا يُرى.']],
  px: [
    [1, 'Donne un nom à la broche 13. Si tu changes de broche, tu ne modifies que cette ligne.', 'يعطي اسماً للمنفذ 13. إذا غيّرت المنفذ تعدّل هذا السطر فقط.'],
    [2, 'Temps allumé, en millièmes de seconde : 500, c’est une demi-seconde.', 'مدّة الاشتعال بأجزاء من الألف من الثانية: 500 تعني نصف ثانية.'],
    [3, 'Temps éteint : une demi-seconde aussi.', 'مدّة الانطفاء: نصف ثانية أيضاً.'],
    [6, 'Une seule fois au départ : la broche devient une sortie.', 'مرّة واحدة في البداية: يصبح المنفذ مخرجاً.'],
    [10, 'Met 5 V sur la broche : la LED s’allume.', 'يضع 5 V على المنفذ: يشتعل LED.'],
    [11, 'Attend, sans rien changer.', 'ينتظر دون أن يغيّر شيئاً.'],
    [12, 'Met 0 V : la LED s’éteint.', 'يضع 0 V: ينطفئ LED.'],
    [13, 'Attend encore. Ensuite loop() recommence au début.', 'ينتظر من جديد، ثم تعيد loop() من البداية.']],
  df: [
    ['Fais clignoter la LED deux fois très vite, puis attends une seconde.', 'اجعل LED يومض مرّتين بسرعة، ثم انتظر ثانية.', 'Écris deux fois : HIGH, delay(100), LOW, delay(100). Puis ajoute delay(1000).', 'اكتب مرّتين: HIGH ثم delay(100) ثم LOW ثم delay(100). بعدها أضف delay(1000).'],
    ['Envoie SOS en morse : trois courts, trois longs, trois courts.', 'أرسل SOS برموز مورس: ثلاث قصيرة، ثلاث طويلة، ثلاث قصيرة.', 'Court : delay(200). Long : delay(600). Une boucle for évite de recopier trois fois.', 'القصيرة: delay(200). الطويلة: delay(600). حلقة for تغنيك عن النسخ ثلاث مرّات.']],
  q: [['delay(500) attend…', 'delay(500) تنتظر…', [['5 secondes', '5 ثوانٍ'], ['une demi-seconde', 'نصف ثانية'], ['500 secondes', '500 ثانية']], 1], ['Deux pattes dans la même colonne de la plaque, rangées a à e :', 'ساقان في العمود نفسه من اللوحة، بين الصفّين a وe:', [['elles sont reliées', 'هما موصولتان'], ['elles ne se touchent pas', 'لا تتلامسان']], 0], ['Quel courant traverse la LED avec 220 Ω sous 5 V ?', 'ما التيار في LED مع 220 Ω تحت 5 V؟', ['≈ 14 mA', '≈ 1 A', '≈ 0'], 0]]
});

fr('M2-A20', 'Feu tricolore', 'Trois LED qui s’allument l’une après l’autre, comme au carrefour.', [
  'Chaque LED a sa broche et sa résistance.', 'Le rail − rassemble les trois retours : un seul fil va à GND.', `Une fonction range des lignes qui reviennent : ${code('feu(broche, duree)')} allume, attend, puis éteint.`, `L’ordre des lignes dans ${code('loop()')} fait l’ordre du feu.`],
  '<p><b>Valeurs clés :</b> 220 Ω par LED, environ 14 mA chacune.</p>',
`const int ROUGE = 11, JAUNE = 10, VERT = 9;

// allume une LED, attend, puis l'eteint
void feu(int broche, int duree) {
  digitalWrite(broche, HIGH);
  delay(duree);
  digitalWrite(broche, LOW);
}

void setup() {
  pinMode(ROUGE, OUTPUT);
  pinMode(JAUNE, OUTPUT);
  pinMode(VERT, OUTPUT);
}

void loop() {
  feu(VERT, 3000);
  feu(JAUNE, 1000);
  feu(ROUGE, 3000);
}`);
const R220 = ['res', null, { r: 220 }];
L('M2-A20', {
  bb: 1, p: { uno: UNO, bb: BB, l1: ['led', null, { c: 'red' }], r1: R220, l2: ['led', null, { c: 'yellow' }], r2: R220, l3: ['led', null, { c: 'green' }], r3: R220 },
  b: { l1: 'd8 d9', r1: 'a9 -b7', l2: 'd14 d15', r2: 'a15 -b12', l3: 'd20 d21', r3: 'a21 -b17' }, w: 'uno.D11 bb.b8 r | uno.D10 bb.b14 y | uno.D9 bb.b20 g | bb.-b3 uno.GND2 k', cd: { uno: 0 }, r: ['I l1', 'I l2', 'I l3'],
  et: [['l1', ['Rouge : stop', 'أحمر: قف'], ['Broche 11.', 'المنفذ 11.']], ['l2', ['Jaune : attention', 'أصفر: انتبه'], ['Broche 10.', 'المنفذ 10.']], ['l3', ['Vert : passe', 'أخضر: اعبر'], ['Broche 9.', 'المنفذ 9.']], ['bb.-b3', ['Rail −', 'خطّ −'], ['Les trois résistances y arrivent. Un seul fil le relie à GND.', 'تصل إليه المقاومات الثلاث. سلك واحد يصله بـ GND.']], N.gnd('uno.GND2')],
  sch: [{ br: [['11', ['led:rouge|أحمر', 'r:220 Ω']], ['10', ['led:jaune|أصفر', 'r:220 Ω']], ['9', ['led:verte|أخضر', 'r:220 Ω']]], a: 'GND' }], fin: ['Vert, jaune, rouge : ton carrefour fonctionne.', 'أخضر ثم أصفر ثم أحمر: مفترق الطرق يعمل.'],
  a: { t: 'إشارة المرور', i: 'ثلاثة مصابيح تشتعل واحداً بعد الآخر كما في مفترق الطرق.', l: ['لكل مصباح منفذه ومقاومته.', 'خطّ − يجمع العودات الثلاث: سلك واحد يذهب إلى GND.', `الدالة تجمع الأسطر المتكرّرة: ${code('feu(broche, duree)')} تشعل ثم تنتظر ثم تطفئ.`, `ترتيب الأسطر في ${code('loop()')} هو ترتيب الإشارة.`], h: '<p><b>قيم مفيدة:</b> <bdi dir="ltr">220 Ω</bdi> لكل مصباح، أي حوالي <bdi dir="ltr">14 mA</bdi>.</p>' },
  y: [['Débranche le fil jaune : le feu passe directement du vert au rouge.', 'انزع السلك الأصفر: تنتقل الإشارة مباشرة من الأخضر إلى الأحمر.'], ['Remplace 3000 par 1500 : le carrefour va deux fois plus vite.', 'عوّض 3000 بـ 1500: تصبح الإشارة أسرع مرّتين.']],
  px: [
    [1, 'Trois noms pour trois broches, sur une seule ligne.', 'ثلاثة أسماء لثلاثة منافذ في سطر واحد.'],
    [4, 'Une fonction à nous. On lui donne une broche et une durée.', 'دالة نصنعها نحن. نعطيها منفذاً ومدّة.'],
    [5, 'Allume la LED de cette broche.', 'يشعل مصباح هذا المنفذ.'],
    [6, 'Attend la durée demandée.', 'ينتظر المدّة المطلوبة.'],
    [11, 'Les trois broches deviennent des sorties.', 'تصبح المنافذ الثلاثة مخارج.'],
    [17, 'Le vert reste allumé 3 secondes, puis on passe au jaune et au rouge.', 'يبقى الأخضر مشتعلاً 3 ثوانٍ، ثم ننتقل إلى الأصفر فالأحمر.']],
  df: [
    ['La nuit, seul le jaune clignote. Écris ce programme.', 'في الليل يومض الأصفر وحده. اكتب هذا البرنامج.', 'Dans loop() : feu(JAUNE, 500), puis delay(500).', 'في loop(): اكتب feu(JAUNE, 500) ثم delay(500).'],
    ['Avant le vert, allume le rouge et le jaune ensemble pendant une seconde.', 'قبل الأخضر أشعل الأحمر والأصفر معاً لمدّة ثانية.', 'Mets ROUGE et JAUNE à HIGH, attends, puis remets les deux à LOW.', 'ضع ROUGE وJAUNE على HIGH ثم انتظر ثم أعدهما إلى LOW.']],
  q: [['Pourquoi trois résistances ?', 'لماذا ثلاث مقاومات؟', [['Une pour protéger chaque LED', 'واحدة لحماية كل مصباح'], ['Pour aller plus vite', 'للسرعة'], ['Pour faire joli', 'للزينة']], 0], ['feu(VERT, 3000) allume le vert pendant…', 'feu(VERT, 3000) تشعل الأخضر مدّة…', [['3 secondes', '3 ثوانٍ'], ['30 secondes', '30 ثانية'], ['300 secondes', '300 ثانية']], 0]]
});

fr('M2-A21', 'LED qui respire', 'Faire monter et descendre la lumière en douceur.', [
  `${code('digitalWrite')} ne connaît que allumé ou éteint. ${code('analogWrite')} dose de 0 à 255.`, 'La broche bascule environ 490 fois par seconde. L’œil ne voit que la moyenne : c’est le PWM.', `Une boucle ${code('for')} répète des lignes en changeant un nombre à chaque tour.`, 'Seules les broches marquées ~ savent le faire : 3, 5, 6, 9, 10 et 11.'],
  '<p><b>Valeurs clés :</b> 256 niveaux, de 0 à 255. Fréquence du PWM sur la broche 9 : environ 490 Hz.</p>',
`const int LED = 9;   // une broche ~

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int lum = 0; lum <= 255; lum += 5) {   // elle inspire
    analogWrite(LED, lum);
    delay(20);
  }
  for (int lum = 255; lum >= 0; lum -= 5) {   // elle expire
    analogWrite(LED, lum);
    delay(20);
  }
}`);
L('M2-A21', {
  bb: 1, p: { uno: UNO, bb: BB, r: R220, l: ['led', null, { c: 'blue' }] }, b: { r: 'e17 e13', l: 'd13 d12' }, w: 'uno.D9 bb.a17 o | bb.a12 uno.GND2 k', cd: { uno: 0 }, c: [LEDS], r: ['I l', 'V uno.D9 uno.GND'], s: [['uno.D9', 'D9 (moyenne)']], sv: 5.5, ss: 6,
  et: [['uno.D9', ['Broche ~9', 'المنفذ ~9'], ['Le signe ~ : elle sait doser la puissance.', 'العلامة ~ تعني أنه يستطيع ضبط القدرة.']], N.gnd('uno.GND2'), N.r('r'), ['l', ['LED', 'مصباح LED'], ['Sa lumière suit le nombre envoyé, de 0 à 255.', 'ضوؤه يتبع العدد المرسل، من 0 إلى 255.']]],
  sch: [{ de: '~9', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['La LED respire : la lumière monte puis redescend.', 'يتنفّس مصباح LED: يزيد الضوء ثم ينقص.'],
  a: { t: 'مصباح يتنفّس', i: 'رفع الضوء وخفضه بلطف.', l: [`${code('digitalWrite')} لا تعرف إلا مشتعلاً أو مطفأً. أما ${code('analogWrite')} فتضبط من 0 إلى 255.`, 'ينقلب المنفذ حوالي 490 مرّة في الثانية. لا ترى العين إلا المعدّل: هذا هو PWM.', `حلقة ${code('for')} تعيد الأسطر وتغيّر عدداً في كل دورة.`, 'فقط المنافذ التي تحمل ~ تستطيع ذلك: 3 و5 و6 و9 و10 و11.'], h: '<p><b>قيم مفيدة:</b> ‏256 مستوى من 0 إلى 255. تردّد PWM على المنفذ 9 حوالي <bdi dir="ltr">490 Hz</bdi>.</p>' },
  y: [['Mets la vitesse à 0,25× et regarde la tension monter.', 'اجعل السرعة 0.25× وشاهد الجهد يرتفع.'], ['Remplace delay(20) par delay(60) : la respiration ralentit.', 'عوّض delay(20) بـ delay(60): يصبح التنفّس أبطأ.']],
  px: [
    [1, 'Il faut une broche marquée ~ pour doser la lumière.', 'نحتاج إلى منفذ يحمل ~ لضبط الضوء.'],
    [8, 'lum commence à 0 et gagne 5 à chaque tour, jusqu’à 255.', 'تبدأ lum من 0 وتزيد 5 في كل دورة حتى 255.'],
    [9, 'Envoie ce niveau à la LED.', 'يرسل هذا المستوى إلى LED.'],
    [10, 'Une petite pause, pour que l’œil suive.', 'توقّف صغير حتى تتبعه العين.'],
    [12, 'Le retour : de 255 à 0, en enlevant 5.', 'العودة: من 255 إلى 0 مع إنقاص 5.']],
  df: [
    ['Fais-la respirer comme quelqu’un qui dort : lentement, avec une pause en bas.', 'اجعله يتنفّس مثل شخص نائم: ببطء مع توقّف في الأسفل.', 'Mets 40 dans les deux delay, et ajoute delay(800) à la fin de loop().', 'ضع 40 في كلا delay، وأضف delay(800) في آخر loop().'],
    ['Fais un flash : montée très rapide, descente lente.', 'اصنع ومضة: صعود سريع جداً ونزول بطيء.', 'Mets delay(2) dans la première boucle et delay(30) dans la seconde.', 'ضع delay(2) في الحلقة الأولى وdelay(30) في الثانية.']],
  q: [['analogWrite(9, 0) laisse la LED…', 'analogWrite(9, 0) تجعل LED…', [['éteinte', 'مطفأً'], ['à moitié allumée', 'مشتعلاً إلى النصف'], ['au maximum', 'في أقصى ضوئه']], 0], ['Quelle broche sait doser la lumière ?', 'أي منفذ يستطيع ضبط الضوء؟', ['~9', '8', '13'], 0]]
});

L('M2-A05', {
  bb: 1, p: { uno: UNO, bb: BB, l: ['rgb', null, {}], r1: R220, r2: R220, r3: R220 }, b: { l: 'd17 d15 d14 d16', r1: 'c21 c17', r2: 'b11 b15', r3: 'e10 e14' }, w: 'uno.D9 bb.a21 r | uno.D10 bb.a11 g | uno.D11 bb.a10 b | bb.a16 uno.GND2 k', cd: { uno: 0 }, r: ['I r1', 'I r2', 'I r3'],
  et: [['l', ['LED RVB', 'مصباح RGB'], ['Trois petites LED sous le même dôme : rouge, verte et bleue.', 'ثلاثة مصابيح صغيرة تحت قبّة واحدة: أحمر وأخضر وأزرق.']], ['uno.D9', ['Broche 9 : rouge', 'المنفذ 9: أحمر'], ['Elle dose le rouge, de 0 à 255.', 'يضبط الأحمر من 0 إلى 255.']], ['uno.D10', ['Broche 10 : vert', 'المنفذ 10: أخضر'], ['Elle dose le vert.', 'يضبط الأخضر.']], ['uno.D11', ['Broche 11 : bleu', 'المنفذ 11: أزرق'], ['Elle dose le bleu.', 'يضبط الأزرق.']], ['bb.a16', ['Patte longue', 'الساق الطويلة'], ['Elle est commune aux trois couleurs et va à GND.', 'مشتركة بين الألوان الثلاثة وتذهب إلى GND.']]],
  sch: [{ br: [['~9', ['r:220 Ω', 'led:rouge|أحمر']], ['~10', ['r:220 Ω', 'led:verte|أخضر']], ['~11', ['r:220 Ω', 'led:bleue|أزرق']]], a: 'GND' }], fin: ['La LED est violette : du rouge et du bleu, sans vert.', 'لون المصباح بنفسجي: أحمر وأزرق دون أخضر.'],
  a: { t: 'مزج الألوان', i: 'إنشاء أي لون بمصباح RGB.', l: ['يحتوي مصباح RGB على ثلاثة مصابيح (أحمر وأخضر وأزرق) تحت عدسة واحدة.', 'لكل لون منفذ PWM ومقاومة خاصة به.', 'المزج يحدث في العين: أحمر + أخضر = أصفر، أحمر + أزرق = بنفسجي، والثلاثة معاً = أبيض.', '256 مستوى لكل لون، أي حوالي 16,7 مليون لون.'], h: '<p><b>قيم مفيدة:</b> جهد الأحمر حوالي <bdi dir="ltr">2,0 V</bdi>، والأخضر والأزرق حوالي <bdi dir="ltr">3,0 V</bdi>.</p>' },
  y: [['Remplace 170, 0, 255 par 255, 160, 0 : orange.', 'عوّض 170, 0, 255 بـ 255, 160, 0: برتقالي.'], ['Trouve les valeurs du turquoise et du blanc.', 'ابحث عن قيم الفيروزي والأبيض.']],
  px: [
    [1, 'Une broche ~ par couleur.', 'منفذ ~ لكل لون.'],
    [3, 'Une fonction à nous : on lui donne trois nombres, de 0 à 255.', 'دالة نصنعها نحن: نعطيها ثلاثة أعداد من 0 إلى 255.'],
    [4, 'Envoie le premier nombre à la LED rouge.', 'يرسل العدد الأول إلى المصباح الأحمر.'],
    [16, 'Beaucoup de rouge, pas de vert, tout le bleu : du violet.', 'أحمر كثير، دون أخضر، وكل الأزرق: بنفسجي.']],
  df: [
    ['Fais défiler les couleurs de l’arc-en-ciel, une par seconde.', 'مرّر ألوان قوس قزح، لوناً كل ثانية.', 'Appelle couleur() plusieurs fois, avec delay(1000) entre deux : rouge 255,0,0, puis orange 255,90,0…', 'استدع couleur() عدّة مرّات مع delay(1000) بينها: الأحمر 255,0,0 ثم البرتقالي 255,90,0…'],
    ['Passe doucement du bleu au rouge.', 'انتقل بلطف من الأزرق إلى الأحمر.', 'Une boucle for de 0 à 255 : couleur(i, 0, 255 - i), puis delay(10).', 'حلقة for من 0 إلى 255: اكتب couleur(i, 0, 255 - i) ثم delay(10).']],
  q: [['Rouge + vert donne…', 'أحمر + أخضر يعطي…', [['du jaune', 'الأصفر'], ['du violet', 'البنفسجي'], ['du noir', 'الأسود']], 0], ['Combien de broches PWM faut-il pour une LED RVB ?', 'كم منفذ PWM يلزم لمصباح RGB؟', ['1', '2', '3'], 2]]
});

fr('M2-A22', '8 LED avec 3 fils', 'Commander huit LED avec trois broches, grâce à une puce 74HC595.', [
  'La puce 74HC595 reçoit huit ordres à la suite sur un seul fil, puis les montre tous ensemble.', 'DS reçoit les ordres. SHCP (horloge) fait entrer un ordre à chaque battement. STCP (verrou) affiche les huit.', `${code('shiftOut()')} envoie un octet : huit bits, un pour chaque LED.`,
  `${code('0b00000101')} est un nombre écrit en binaire : 1 allume une LED, 0 l’éteint.`, 'On peut relier plusieurs puces à la suite et garder trois fils.'],
  '<p><b>Valeurs clés :</b> 8 sorties, environ 6 mA chacune sans fatiguer la puce, 70 mA au total.</p><p><b>Barrette :</b> les huit LED ont déjà leur résistance.</p>',
`const int DONNEE = 11, HORLOGE = 13, VERROU = 10;

void affiche(byte leds) {
  digitalWrite(VERROU, LOW);
  shiftOut(DONNEE, HORLOGE, MSBFIRST, leds);   // 8 bits, un par un
  digitalWrite(VERROU, HIGH);                  // tout apparait
}

void setup() {
  pinMode(DONNEE, OUTPUT);
  pinMode(HORLOGE, OUTPUT);
  pinMode(VERROU, OUTPUT);
}

void loop() {
  for (int i = 0; i < 8; i++) {
    affiche(1 << i);   // une seule LED, de plus en plus loin
    delay(120);
  }
}`);
L('M2-A22', {
  bb: 1, p: { uno: UNO, bb: BB, i: ['ic595', null, {}], b: ['bar8', null, {}] }, b: { i: 'e5 e6 e7 e8 e9 e10 e11 e12 f12 f11 f10 f9 f8 f7 f6 f5', b: 'a4 a5 a6 a7 a8 a9 a10 a11 a12' },
  w: 'uno.5V bb.j5 r | bb.b12 uno.GND2 k | bb.i11 bb.i5 r | bb.h8 bb.d12 k | bb.h6 bb.b4 w | uno.D11 bb.j7 b | uno.D13 bb.j10 y | uno.D10 bb.j9 g', cd: { uno: 0 },
  et: [['i', ['Puce 74HC595', 'الشريحة 74HC595'], ['Elle range huit ordres, puis les donne aux huit LED.', 'تخزّن ثمانية أوامر ثم تعطيها للمصابيح الثمانية.']], ['b', ['8 LED', '8 مصابيح'], ['Leurs résistances sont déjà soudées.', 'مقاوماتها ملحومة مسبقاً.']], ['bb.j7', ['Données', 'البيانات'], ['Broche 11 : les ordres entrent un par un.', 'المنفذ 11: تدخل الأوامر واحداً واحداً.']], ['bb.j10', ['Horloge', 'الساعة'], ['Broche 13 : un battement, un ordre.', 'المنفذ 13: نبضة لكل أمر.']], ['bb.j9', ['Verrou', 'القفل'], ['Broche 10 : montre les huit d’un coup.', 'المنفذ 10: يُظهر الثمانية دفعة واحدة.']]],
  sch: [{ mod: ['74HC595, puis 8 LED', '74HC595 ثم 8 مصابيح'], f: [['11', 'DS', 'b'], ['13', 'SHCP', 'a'], ['10', 'STCP', 'g'], ['5V', 'VCC, MR', 'p'], ['GND', 'GND, OE', 'n']] }], fin: ['Une lumière court sur les huit LED. Trois broches suffisent.', 'ضوء يجري على المصابيح الثمانية. تكفي ثلاثة منافذ.'],
  a: { t: '8 مصابيح بثلاثة أسلاك', i: 'التحكّم في ثمانية مصابيح بثلاثة منافذ بفضل الشريحة 74HC595.', l: ['تستقبل الشريحة 74HC595 ثمانية أوامر متتالية على سلك واحد، ثم تُظهرها كلها معاً.', 'المنفذ DS يستقبل الأوامر. وSHCP (الساعة) يُدخل أمراً مع كل نبضة. وSTCP (القفل) يعرض الثمانية.', `${code('shiftOut()')} ترسل بايت: ثماني بتات، واحد لكل مصباح.`, `${code('0b00000101')} عدد مكتوب بالنظام الثنائي: ‏1 يشعل مصباحاً و0 يطفئه.`, 'يمكن وصل عدّة شرائح متتالية والإبقاء على ثلاثة أسلاك.'], h: '<p><b>قيم مفيدة:</b> ‏8 مخارج، حوالي <bdi dir="ltr">6 mA</bdi> لكل واحد دون إجهاد الشريحة، و<bdi dir="ltr">70 mA</bdi> في المجموع.</p><p><b>الشريط:</b> المصابيح الثمانية معها مقاوماتها.</p>' },
  y: [['Mets la vitesse à 0,25× et suis la lumière.', 'اجعل السرعة 0.25× وتابع الضوء.'], ['Débranche le fil vert (verrou) : l’affichage se fige.', 'انزع السلك الأخضر (القفل): يتجمّد العرض.'], ['Dans loop(), remplace 1 << i par 0b10101010.', 'في loop() عوّض 1 << i بـ 0b10101010.']],
  px: [
    [1, 'Trois broches pour les trois fils de commande.', 'ثلاثة منافذ لأسلاك التحكّم الثلاثة.'],
    [4, 'Ferme le verrou : les LED ne bougent pas pendant l’envoi.', 'يغلق القفل: لا تتغيّر المصابيح أثناء الإرسال.'],
    [5, 'Envoie huit bits, un par battement d’horloge.', 'يرسل ثماني بتات، واحداً مع كل نبضة ساعة.'],
    [6, 'Ouvre le verrou : les huit LED prennent leur nouvel état.', 'يفتح القفل: تأخذ المصابيح الثمانية حالتها الجديدة.'],
    [17, '1 << i décale le 1 de i places : une seule LED à la fois.', '1 << i تزيح الرقم 1 بمقدار i: مصباح واحد كل مرّة.']],
  df: [
    ['Fais aller et revenir la lumière, sans arrêt.', 'اجعل الضوء يذهب ويعود دون توقّف.', 'Ajoute une seconde boucle : for (int i = 6; i > 0; i--).', 'أضف حلقة ثانية: for (int i = 6; i > 0; i--).'],
    ['Compte en binaire de 0 à 255.', 'عُدّ بالنظام الثنائي من 0 إلى 255.', 'for (int n = 0; n < 256; n++) { affiche(n); delay(150); }', 'for (int n = 0; n < 256; n++) { affiche(n); delay(150); }']],
  q: [['0b00000011 allume…', '0b00000011 يشعل…', [['2 LED', 'مصباحين'], ['3 LED', '3 مصابيح'], ['11 LED', '11 مصباحاً']], 0], ['À quoi sert le verrou ?', 'ما دور القفل؟', [['À montrer les huit ordres ensemble', 'إظهار الأوامر الثمانية معاً'], ['À couper le courant', 'قطع التيار'], ['À changer de couleur', 'تغيير اللون']], 0]]
});

/* ============================================================ 3 · Boutons et sons */
L('M2-A03', {
  bb: 1, p: { uno: UNO, bb: BB, s: ['button', null, { c: '#E23B3B' }], rd: ['res', null, { r: 10000 }], r: R220, l: ['led', null, { c: 'green' }] }, b: { s: 'd20 d22', rd: 'a22 -b18', r: 'e15 e11', l: 'd11 d10' },
  w: 'uno.5V bb.a20 r | bb.b22 uno.D2 b | uno.D13 bb.a15 o | bb.a10 bb.-b8 k | bb.-b4 uno.GND2 k', cd: { uno: 0 },
  c: [{ k: 'btn', id: 's', l: ['Appuyer sur le bouton', 'اضغط الزر'] }], r: ['V uno.D2 uno.GND'], s: [['uno.D2', 'D2 (bouton)'], ['uno.D13', 'D13 (LED)']], sv: 5.5, ss: 6,
  et: [['s', ['Bouton', 'زر'], ['Appuyé, il relie sa gauche à sa droite : le 5 V arrive à la broche 2.', 'عند الضغط يصل يساره بيمينه: تصل 5 V إلى المنفذ 2.']], ['rd', ['Résistance 10 kΩ', 'مقاومة 10 kΩ'], ['Elle tient la broche 2 à 0 V quand personne n’appuie.', 'تبقي المنفذ 2 على 0 V عندما لا يضغط أحد.']], ['uno.D2', ['Broche 2', 'المنفذ 2'], ['La carte y lit HIGH ou LOW.', 'تقرأ البطاقة منه HIGH أو LOW.']], ['l', ['LED', 'مصباح LED'], ['Elle change à chaque appui.', 'يتغيّر مع كل ضغطة.']], N.moins('bb.-b4')],
  sch: [{ div: ['5V', 'b', '2', 'r:10 kΩ', 'GND'] }, { de: '13', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['Appuie sur le bouton : la LED s’allume. Appuie encore : elle s’éteint.', 'اضغط الزر: يشتعل LED. اضغط مرّة أخرى: ينطفئ.'],
  a: { t: 'الضغط على زر', i: 'قراءة دخل رقمي.', l: ['<code dir="ltr">pinMode(…, INPUT)</code> تجعل المنفذ في وضع القراءة.', 'مقاومة سحب نحو الأرضي (pull-down) تثبّت المنفذ على 0 V عند ترك الزر. بدونها «يطفو» المنفذ.', 'طريقتان ممكنتان: <b>المتابعة</b> (LED يتبع الزر) أو <b>التبديل</b> (كل ضغطة تعكس LED).', 'أطراف الزر ترتدّ خلال حوالي 5 ms.', 'دون مقاومة: <code dir="ltr">INPUT_PULLUP</code>، وعندها ينعكس المنطق.'], h: '<p><b>قيم مفيدة:</b> ‏LOW تحت <bdi dir="ltr">1,5 V</bdi>، و HIGH فوق <bdi dir="ltr">3 V</bdi>.</p>' },
  y: [['Appuie une fois, puis encore une fois : la LED change à chaque appui.', 'اضغط مرّة ثم مرّة أخرى: يتغيّر LED مع كل ضغطة.'], ['Débranche le fil noir du rail −, près de GND : l’entrée n’a plus de repère.', 'انزع السلك الأسود بين خطّ − وGND: لم يعد للدخل مرجع.']],
  px: [
    [3, 'Une mémoire à deux valeurs, vrai ou faux : la LED est-elle allumée ?', 'ذاكرة بقيمتين، صحيح أو خطأ: هل LED مشتعل؟'],
    [4, 'Ce que la broche valait au tour d’avant.', 'قيمة المنفذ في الدورة السابقة.'],
    [7, 'La broche 2 devient une entrée : elle lit.', 'يصبح المنفذ 2 دخلاً: يقرأ.'],
    [12, 'Lit le bouton : HIGH appuyé, LOW relâché.', 'يقرأ الزر: HIGH عند الضغط، LOW عند الترك.'],
    [17, 'Vrai seulement à l’instant où on appuie : maintenant HIGH, juste avant LOW.', 'صحيح فقط لحظة الضغط: الآن HIGH وقبل قليل LOW.'],
    [18, 'Le ! inverse : allumée devient éteinte, et le contraire.', 'العلامة ! تعكس: المشتعل يصبح مطفأً والعكس.'],
    [20, 'Le métal du bouton rebondit un instant. On attend qu’il se calme.', 'يرتدّ معدن الزر لحظة. ننتظر حتى يهدأ.'],
    [22, 'Retient la valeur pour le tour suivant.', 'يحفظ القيمة للدورة التالية.']],
  df: [
    ['La LED s’allume seulement tant que tu appuies.', 'يشتعل LED فقط ما دمت تضغط.', 'Une seule ligne suffit : digitalWrite(LED, lecture).', 'يكفي سطر واحد: digitalWrite(LED, lecture).'],
    ['Un appui allume la LED pendant 3 secondes, puis elle s’éteint seule.', 'ضغطة تشعل LED مدّة 3 ثوانٍ ثم ينطفئ وحده.', 'Dans le if : HIGH, delay(3000), LOW.', 'داخل if: HIGH ثم delay(3000) ثم LOW.']],
  q: [['À quoi sert la résistance de 10 kΩ ?', 'ما دور مقاومة 10 kΩ؟', [['Fixer la broche à 0 V quand on relâche', 'تثبيت المنفذ على 0 V عند ترك الزر'], ['Faire briller la LED', 'إضاءة LED'], ['Alimenter la carte', 'تغذية البطاقة']], 0], ['digitalRead() renvoie…', 'digitalRead() تعطي…', [['0 à 1023', 'من 0 إلى 1023'], ['HIGH ou LOW', 'HIGH أو LOW']], 1]]
});
L('M2-A04', {
  bb: 1, p: { uno: UNO, bb: BB, p1: ['pot', null, { x: 0.5 }], r: R220, l: ['led', null, { c: 'yellow' }] }, b: { p1: 'b20 b22 b24', r: 'e17 e13', l: 'd13 d12' },
  w: 'uno.5V bb.a20 r | bb.a22 uno.A0 y | bb.a24 uno.GND k | uno.D9 bb.a17 o | bb.a12 uno.GND2 k', cd: { uno: 0 },
  c: [{ k: 'rng', id: 'p1', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Potentiomètre', 'المقاومة المتغيّرة'] }], r: ['V uno.A0 uno.GND', 'I l'], s: [['uno.A0', 'A0'], ['uno.D9', 'D9 (moyenne)']], sv: 5.5, ss: 8,
  et: [['p1', ['Potentiomètre', 'مقاومة متغيّرة'], ['Un bouton qui tourne. Sa patte du milieu donne de 0 à 5 V.', 'زر يدور. ساقه الوسطى تعطي من 0 إلى 5 V.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['La carte y mesure la tension : un nombre de 0 à 1023.', 'تقيس البطاقة الجهد هنا: عدد من 0 إلى 1023.']], ['uno.D9', ['Broche ~9', 'المنفذ ~9'], ['Elle dose la lumière de la LED.', 'يضبط ضوء LED.']], ['l', ['LED', 'مصباح LED'], ['Elle suit le bouton que tu tournes.', 'يتبع الزر الذي تديره.']]],
  sch: [{ div: ['5V', 'pot:10 kΩ', 'A0', '', 'GND'] }, { de: '~9', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['Tourne le bouton : la LED brille plus ou moins fort.', 'أدر الزر: يزيد ضوء LED أو ينقص.'],
  a: { t: 'إدارة مقاومة متغيّرة', i: 'قراءة جهد متغيّر وضبط سطوع LED.', l: ['المقاومة المتغيّرة مقسّم جهد قابل للضبط: الطرف الأوسط يتغيّر من 0 إلى 5 V.', '<code dir="ltr">analogRead()</code> تعطي من 0 إلى 1023 (حوالي 4,9 mV لكل خطوة).', '<code dir="ltr">analogWrite()</code> تنتج PWM من 0 إلى 255.', 'يجعل PWM المنفذ يومض بسرعة كبيرة فترى العين سطوعاً متوسّطاً.'], h: '<p><b>قيم مفيدة:</b> القراءة على 10 بتات، وPWM على 8 بتات بتردّد حوالي <bdi dir="ltr">490 Hz</bdi>.</p>' },
  y: [['Tourne le potentiomètre et lis les valeurs dans le moniteur série.', 'أدر المقاومة المتغيّرة واقرأ القيم في الشاشة التسلسلية.'], ['Inverse la lampe : remplace 0, 255 par 255, 0 dans map().', 'اعكس المصباح: عوّض 0, 255 بـ 255, 0 في map().']],
  px: [
    [1, 'Le bouton tournant est relié à A0.', 'الزر الدوّار موصول بـ A0.'],
    [10, 'Mesure la tension : 0 pour 0 V, 1023 pour 5 V.', 'يقيس الجهد: ‏0 عند 0 V، و1023 عند 5 V.'],
    [11, 'map() change d’échelle : 0 à 1023 devient 0 à 255.', 'map() تغيّر السلّم: من 0 إلى 1023 يصبح من 0 إلى 255.'],
    [12, 'Donne cette force à la LED.', 'يعطي هذه القوّة لـ LED.'],
    [13, 'Écrit la mesure, pour la voir sur l’écran.', 'يكتب القياس لتراه على الشاشة.']],
  df: [
    ['Fais clignoter la LED, et règle sa vitesse avec le bouton.', 'اجعل LED يومض واضبط سرعته بالزر.', 'Allume, delay(mesure), éteins, delay(mesure).', 'أشعل ثم delay(mesure) ثم أطفئ ثم delay(mesure).'],
    ['Allume la LED seulement quand le bouton dépasse la moitié.', 'أشعل LED فقط عندما يتجاوز الزر النصف.', 'if (mesure > 512) … else …', 'if (mesure > 512) … else …']],
  q: [['analogRead() au milieu de la course donne environ…', 'analogRead() في منتصف المسار تعطي حوالي…', ['128', '512', '1023'], 1], ['analogWrite(9, 255) allume la LED…', 'analogWrite(9, 255) تشعل LED…', [['au maximum', 'إلى الأقصى'], ['à moitié', 'إلى النصف'], ['pas du tout', 'لا تشعله']], 0]]
});
L('M2-A08', {
  bb: 1, p: { uno: UNO, bb: BB, z: ['buzzer', null, {}] }, b: { z: 'e17 e14' }, w: 'uno.D8 bb.a17 y | bb.a14 uno.GND2 k', cd: { uno: 0 }, snd: 1,
  et: [['z', ['Buzzer', 'طنّان'], ['Une lame vibre à l’intérieur. Plus elle vibre vite, plus le son est aigu.', 'صفيحة تهتزّ في الداخل. كلّما أسرعت كان الصوت أحدّ.']], ['uno.D8', ['Broche 8', 'المنفذ 8'], ['Elle bascule des centaines de fois par seconde.', 'ينقلب مئات المرّات في الثانية.']], N.gnd('uno.GND2')],
  sch: [{ de: '8', el: ['bz'], a: 'GND' }], fin: ['Le buzzer joue la gamme. Active le son pour l’entendre.', 'يعزف الطنّان السلّم. شغّل الصوت لتسمعه.'],
  a: { t: 'إصدار الصوت', i: 'عزف لحن بطنّان سلبي.', l: ['يصدر الطنّان السلبي نقرة مع كل تغيّر حالة. مئات النقرات في الثانية تكوّن نغمة.', '<code dir="ltr">tone(المنفذ, التردّد, المدّة)</code> تولّد هذه الإشارة المربّعة.', 'يُحفظ اللحن في جدول من التردّدات.', 'وقفة قصيرة بين النغمات تبقيها متمايزة.', 'الطنّان <b>النشط</b> لا يعزف إلا نغمة واحدة.'], h: '<p><b>قيم مفيدة:</b> دو الوسطى <bdi dir="ltr">262 Hz</bdi>، ونغمة لا <bdi dir="ltr">440 Hz</bdi>.</p>' },
  y: [['Active le son, puis écoute la gamme.', 'شغّل الصوت ثم استمع إلى السلّم.'], ['Change l’ordre des nombres du tableau pour écrire ta mélodie.', 'غيّر ترتيب أعداد الجدول لتكتب لحنك.']],
  px: [
    [3, 'Un tableau : huit notes rangées dans l’ordre, du do au do plus aigu.', 'جدول: ثماني نغمات مرتّبة من دو إلى دو الأحدّ.'],
    [4, 'Compte les notes du tableau. Si tu en ajoutes, le programme suit tout seul.', 'يعدّ نغمات الجدول. إذا أضفت نغمة يتبعك البرنامج وحده.'],
    [10, 'Passe les notes une par une.', 'يمرّ على النغمات واحدة واحدة.'],
    [11, 'Joue la note numéro i pendant un quart de seconde.', 'يعزف النغمة رقم i مدّة ربع ثانية.'],
    [12, 'Attend la fin de la note, plus un petit silence.', 'ينتظر نهاية النغمة مع صمت قصير.']],
  df: [
    ['Fais une sirène : le son monte puis descend.', 'اصنع صفّارة: يرتفع الصوت ثم ينخفض.', 'for (int f = 600; f < 1200; f += 10) { tone(BUZZER, f); delay(5); } puis l’inverse.', 'for (int f = 600; f < 1200; f += 10) { tone(BUZZER, f); delay(5); } ثم العكس.'],
    ['Écris le début de « Au clair de la lune » : do do do ré mi ré.', 'اكتب لحناً: دو دو دو ري مي ري.', 'Dans le tableau : 262, 262, 262, 294, 330, 294.', 'في الجدول: 262, 262, 262, 294, 330, 294.']],
  q: [['Plus la fréquence est grande, plus le son est…', 'كلّما كبر التردّد كان الصوت…', [['aigu', 'حادّاً'], ['grave', 'غليظاً'], ['fort', 'قوياً']], 0], ['Le la fait…', 'نغمة «لا» تردّدها…', ['262 Hz', '440 Hz', '1000 Hz'], 1]]
});
/* piano : la touche de gauche est sur la broche 9, pour que les fils ne se croisent pas */
{ const P9 = (typeof module !== 'undefined' && module.exports ? require('./fiches.js') : FI)['M2-A09'].c[0]; P9.c = P9.c.replace('{2, 3, 4, 5, 6, 7, 8, 9}', '{9, 8, 7, 6, 5, 4, 3, 2}'); }
L('M2-A09', {
  bb: 1, p: { uno: UNO, bb: BB, p: ['keys', null, { n: 8 }], z: ['buzzer', null, {}] }, b: { p: 'e9 e7 e10 e13 e16 e19 e22 e25 e28', z: 'e4 e1' },
  w: [...Array(8)].map((_, i) => `uno.D${9 - i} bb.a${7 + 3 * i} ${'roygbpnw'[i]}`).join(' | ') + ' | uno.D10 bb.a4 y | bb.a1 bb.-b1 k | bb.-b3 uno.GND2 k', cd: { uno: 0 }, snd: 1,
  c: [{ k: 'keys', id: 'p', n: 8, v: [['Do', 'دو'], ['Ré', 'ري'], ['Mi', 'مي'], ['Fa', 'فا'], ['Sol', 'صول'], ['La', 'لا'], ['Si', 'سي'], ['Do', 'دو']], l: ['Touches', 'المفاتيح'] }],
  et: [['p', ['Huit touches', 'ثمانية مفاتيح'], ['Chaque touche relie sa broche à GND quand on appuie.', 'كل مفتاح يصل منفذه بـ GND عند الضغط.']], ['z', ['Buzzer', 'طنّان'], ['Il joue la note de la touche enfoncée.', 'يعزف نغمة المفتاح المضغوط.']], ['uno.D9', ['Broche 9 : do', 'المنفذ 9: دو'], ['Puis 8 pour ré, 7 pour mi… jusqu’à la broche 2.', 'ثم 8 لـ ري و7 لـ مي… حتى المنفذ 2.']], N.moins('bb.-b3')],
  sch: [{ de: '9', el: ['b:touche do|مفتاح دو'], a: 'GND' }, { de: '2', el: ['b:touche do aigu|مفتاح دو الحادّة'], a: 'GND' }, { de: '10', el: ['bz'], a: 'GND' }], fin: ['Ton piano est prêt. Active le son et joue.', 'البيانو جاهز. شغّل الصوت واعزف.'],
  a: { t: 'بيانو صغير', i: 'ثمانية مفاتيح وثماني نغمات.', l: ['<code dir="ltr">INPUT_PULLUP</code> تفعّل مقاومة داخلية نحو 5 V: لا حاجة إلى مقاومة خارجية. المفتاح المضغوط = LOW.', 'جدولان متوازيان: المنافذ والنغمات بالترتيب نفسه.', 'لا نستدعي <code dir="ltr">tone()</code> أو <code dir="ltr">noTone()</code> إلا عند تغيّر المفتاح.', 'كل جواب يضاعف التردّد.'], h: '<p><b>القطع:</b> ‏8 أزرار <bdi dir="ltr">6 mm</bdi> وطنّان سلبي.</p>' },
  y: [['Joue do, ré, mi, do avec les touches 1 à 8 du clavier.', 'اعزف دو، ري، مي، دو بالأرقام من 1 إلى 8.'], ['Double toutes les notes du tableau : une octave plus haut.', 'ضاعف كل نغمات الجدول: جواب أعلى.']],
  px: [
    [2, 'Les huit broches des touches, de gauche à droite.', 'المنافذ الثمانية للمفاتيح من اليسار إلى اليمين.'],
    [3, 'Les huit notes, dans le même ordre que les broches.', 'النغمات الثماني بترتيب المنافذ نفسه.'],
    [9, 'Huit entrées d’un coup. INPUT_PULLUP les tient à 5 V sans résistance dehors.', 'ثمانية مداخل دفعة واحدة. INPUT_PULLUP تثبّتها على 5 V دون مقاومة خارجية.'],
    [15, 'Une touche enfoncée lit LOW, car elle relie la broche à GND.', 'المفتاح المضغوط يقرأ LOW لأنه يصل المنفذ بـ GND.'],
    [17, 'On ne fait rien tant que la touche est la même. La note reste propre.', 'لا نفعل شيئاً ما دام المفتاح نفسه. تبقى النغمة صافية.'],
    [20, 'Plus aucune touche : silence.', 'لا مفتاح مضغوط: صمت.'],
    [22, 'Joue la note qui a le même numéro que la touche.', 'يعزف النغمة التي تحمل رقم المفتاح نفسه.']],
  df: [
    ['Allume la LED « L » pendant que tu joues.', 'أشعل المصباح «L» أثناء العزف.', 'digitalWrite(LED_BUILTIN, noteEnCours >= 0), à la fin de loop().', 'digitalWrite(LED_BUILTIN, noteEnCours >= 0) في آخر loop().'],
    ['Transforme le piano en boîte à rythmes : huit sons courts.', 'حوّل البيانو إلى آلة إيقاع: ثمانية أصوات قصيرة.', 'Ajoute une durée : tone(BUZZER, NOTES[noteEnCours], 60).', 'أضف مدّة: tone(BUZZER, NOTES[noteEnCours], 60).']],
  q: [['Avec INPUT_PULLUP, une touche enfoncée se lit…', 'مع INPUT_PULLUP، المفتاح المضغوط يُقرأ…', ['HIGH', 'LOW'], 1], ['Pourquoi deux tableaux dans le même ordre ?', 'لماذا جدولان بالترتيب نفسه؟', [['Pour relier chaque broche à sa note', 'لربط كل منفذ بنغمته'], ['Pour aller plus vite', 'للسرعة']], 0]]
});

fr('M2-A23', 'Télécommande', 'Allumer une LED de loin, avec une télécommande.', [
  'La télécommande envoie des éclairs de lumière infrarouge, que l’œil ne voit pas.', 'Chaque touche a son code. Ici, la touche 1 envoie 12.', 'Le récepteur a trois pattes : signal, GND et 5 V.', `La bibliothèque ${code('IRremote')} traduit les éclairs en nombre.`, `${code('IrReceiver.resume()')} se remet à l’écoute. Sans elle, on ne reçoit qu’une touche.`],
  '<p><b>Valeurs clés :</b> lumière hachée 38 000 fois par seconde, portée d’environ 5 à 10 m.</p><p><b>Récepteurs courants :</b> VS1838B, TSOP38238. Vérifie toujours l’ordre des pattes sur la notice.</p>',
`#include <IRremote.hpp>

const int RECEPTEUR = 7;
const int LED = 9;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  IrReceiver.begin(RECEPTEUR);
}

void loop() {
  if (IrReceiver.decode()) {
    int touche = IrReceiver.decodedIRData.command;
    Serial.println(touche);
    if (touche == 12) analogWrite(LED, 255);   // touche 1 : forte
    if (touche == 24) analogWrite(LED, 40);    // touche 2 : douce
    if (touche == 94) analogWrite(LED, 0);     // touche 3 : eteinte
    IrReceiver.resume();
  }
}`);
L('M2-A23', {
  bb: 1, p: { uno: UNO, bb: BB, t: ['ir', null, {}], r: R220, l: ['led', null, { c: 'white' }], z: ['deco', [7.6, 0.6], { k: 'tele', ir: 't' }] }, b: { t: 'c18 c19 c20', r: 'e15 e11', l: 'd11 d10' },
  w: 'bb.a18 uno.D7 g | bb.a19 uno.GND k | bb.a20 uno.5V r | uno.D9 bb.a15 o | bb.a10 uno.GND2 k', cd: { uno: 0 }, r: ['I l'],
  c: [{ k: 'keys', id: 't', kx: [12, 13, 14, 15, 16, 17], v: ['1', '2', '3', '4', '5', '6'], l: ['Touches de la télécommande', 'أزرار جهاز التحكّم'] }],
  et: [['t', ['Récepteur infrarouge', 'مستقبل الأشعّة'], ['Il voit les éclairs de la télécommande.', 'يرى ومضات جهاز التحكّم.']], ['z', ['Télécommande', 'جهاز التحكّم'], ['Appuie sur une touche, ici ou sur le dessin.', 'اضغط زراً هنا أو على الرسم.']], ['uno.D7', ['Broche 7', 'المنفذ 7'], ['Elle reçoit le code de la touche.', 'يستقبل رمز الزر.']], ['l', ['LED', 'مصباح LED'], ['Touche 1 : forte. Touche 2 : douce. Touche 3 : éteinte.', 'الزر 1: قوي. الزر 2: خافت. الزر 3: مطفأ.']]],
  sch: [{ mod: ['récepteur IR', 'مستقبل الأشعّة'], f: [['7', ['signal', 'إشارة'], 'g'], ['GND', '−', 'n'], ['5V', '+', 'p']] }, { de: '~9', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['Appuie sur la touche 1 de la télécommande.', 'اضغط الزر 1 في جهاز التحكّم.'],
  a: { t: 'جهاز التحكّم عن بعد', i: 'إشعال LED من بعيد بجهاز تحكّم.', l: ['يرسل جهاز التحكّم ومضات من الأشعّة تحت الحمراء لا تراها العين.', 'لكل زر رمزه. هنا الزر 1 يرسل 12.', 'للمستقبل ثلاث أرجل: الإشارة وGND و5 V.', `المكتبة ${code('IRremote')} تترجم الومضات إلى عدد.`, `${code('IrReceiver.resume()')} تعيد الاستماع. بدونها لا نستقبل إلا زراً واحداً.`], h: '<p><b>قيم مفيدة:</b> ضوء يُقطَّع <bdi dir="ltr">38 000</bdi> مرّة في الثانية، والمدى من 5 إلى <bdi dir="ltr">10 m</bdi> تقريباً.</p><p><b>قطع شائعة:</b> VS1838B وTSOP38238. تحقّق دائماً من ترتيب الأرجل في الوثيقة.</p>' },
  y: [['Touche 1 : lumière forte. Touche 2 : lumière douce. Touche 3 : éteinte.', 'الزر 1: ضوء قوي. الزر 2: ضوء خافت. الزر 3: مطفأ.'], ['Appuie sur les autres touches et note leur code.', 'اضغط الأزرار الأخرى وسجّل رموزها.'], ['Remplace 40 par 120 : la lumière douce devient plus vive.', 'عوّض 40 بـ 120: يصبح الضوء الخافت أقوى.']],
  px: [
    [1, 'Ajoute la bibliothèque qui comprend les télécommandes.', 'يضيف المكتبة التي تفهم أجهزة التحكّم.'],
    [9, 'Écoute le récepteur sur la broche 7.', 'يستمع إلى المستقبل على المنفذ 7.'],
    [13, 'Vrai quand une touche vient d’arriver.', 'صحيح عندما تصل ضغطة جديدة.'],
    [14, 'Prend le code de la touche.', 'يأخذ رمز الزر.'],
    [16, 'Code 12 : c’est la touche 1. La LED est au maximum.', 'الرمز 12 هو الزر 1. يضيء LED إلى الأقصى.'],
    [19, 'Prêt pour la touche suivante.', 'جاهز للزر التالي.']],
  df: [
    ['La touche 4 fait clignoter la LED trois fois.', 'الزر 4 يجعل LED يومض ثلاث مرّات.', 'Le code de la touche 4 est 8. Mets une boucle for dans if (touche == 8) { … }.', 'رمز الزر 4 هو 8. ضع حلقة for داخل if (touche == 8) { … }.'],
    ['Règle la lumière en plusieurs crans avec les touches + et −.', 'اضبط الضوء على عدّة درجات بالزرّين + و−.', 'Lis leurs codes dans le moniteur. Garde une variable niveau et ajoute ou enlève 40.', 'اقرأ رمزيهما في الشاشة. احتفظ بمتغيّر niveau وأضف أو أنقص 40.']],
  q: [['La lumière de la télécommande est…', 'ضوء جهاز التحكّم…', [['invisible pour l’œil', 'لا تراه العين'], ['rouge vif', 'أحمر ساطع'], ['bleue', 'أزرق']], 0], ['Comment la carte reconnaît-elle une touche ?', 'كيف تعرف البطاقة الزر؟', [['À son code', 'من رمزه'], ['À sa couleur', 'من لونه'], ['À son bruit', 'من صوته']], 0]]
});

/* ============================================================ 4 · Capteurs */
L('M2-A06', {
  bb: 1, p: { uno: UNO, bb: BB, ldr: ['ldr', null, {}], rd: ['res', null, { r: 10000 }], r: R220, l: ['led', null, { c: 'white' }], lum: ['deco', [7.3, -7.0], { k: 'lampe' }] }, b: { ldr: 'd25 d27', rd: 'a27 -b22', r: 'e17 e13', l: 'd13 d12' },
  w: 'uno.5V bb.a25 r | bb.b27 uno.A0 y | uno.D9 bb.a17 o | bb.a12 bb.-b10 k | bb.-b4 uno.GND2 k', cd: { uno: 0 }, c: [LIGHT], r: ['V uno.A0 uno.GND', 'R ldr'], s: [['uno.A0', 'A0']], sv: 5.5, ss: 10,
  et: [['ldr', ['Photorésistance', 'مقاومة ضوئية'], ['Plus il y a de lumière, mieux elle laisse passer le courant.', 'كلّما زاد الضوء مرّ التيار فيها بسهولة.']], ['rd', ['Résistance 10 kΩ', 'مقاومة 10 kΩ'], ['Avec la photorésistance, elle fabrique la tension mesurée.', 'مع المقاومة الضوئية تصنع الجهد الذي نقيسه.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['Elle lit un nombre : haut quand il fait clair.', 'يقرأ عدداً: كبيراً عندما يكون الضوء قوياً.']], ['l', ['LED', 'مصباح LED'], ['La veilleuse : elle s’allume dans le noir.', 'المصباح الليلي: يشتعل في الظلام.']], ['lum', ['Lampe de bureau', 'مصباح المكتب'], ['Règle sa lumière avec le curseur sous la scène.', 'اضبط ضوءها بالمؤشّر أسفل المشهد.']]],
  sch: [{ div: ['5V', 'ldr', 'A0', 'r:10 kΩ', 'GND'] }, { de: '9', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['Baisse la lumière de la lampe : la veilleuse s’allume.', 'أنقص ضوء المصباح: يشتعل المصباح الليلي.'],
  a: { t: 'كشف الضوء', i: 'مصباح ليليّ يشتعل في الظلام.', l: ['تنخفض مقاومة LDR عندما يزيد الضوء.', 'مع مقاومة ثابتة 10 kΩ تكوّن مقسّم جهد: ضوء أكثر يعطي جهداً أكبر على A0.', 'نقارن القياس بعتبة لنقرّر هل الجوّ مظلم.', 'ينقص الضوء بسرعة عندما نبعد المصباح.'], h: '<p><b>قيم مفيدة:</b> من 10 إلى <bdi dir="ltr">20 kΩ</bdi> في النهار، وحوالي <bdi dir="ltr">1 MΩ</bdi> في الظلام.</p>' },
  y: [['Baisse la lumière jusqu’à ce que la LED s’allume.', 'أنقص الضوء حتى يشتعل LED.'], ['Change SEUIL pour l’allumer plus tôt ou plus tard.', 'غيّر SEUIL ليشتعل أبكر أو لاحقاً.']],
  px: [
    [3, 'Le seuil : en dessous, on décide qu’il fait sombre.', 'العتبة: تحتها نقرّر أن الجوّ مظلم.'],
    [11, 'Mesure la lumière, de 0 à 1023.', 'يقيس الضوء من 0 إلى 1023.'],
    [12, 'Écrit la mesure. Regarde-la pour choisir un bon seuil.', 'يكتب القياس. انظر إليه لتختار عتبة مناسبة.'],
    [13, 'Si c’est sombre, HIGH ; sinon LOW. Le ? et le : écrivent un « si » en une ligne.', 'إذا كان مظلماً HIGH وإلا LOW. العلامتان ? و: تكتبان «إذا» في سطر واحد.']],
  df: [
    ['Rends la lumière progressive : plus il fait noir, plus la LED brille.', 'اجعل الضوء متدرّجاً: كلّما زاد الظلام زاد ضوء LED.', 'analogWrite(LED, map(lumiere, 0, 1023, 255, 0)).', 'analogWrite(LED, map(lumiere, 0, 1023, 255, 0)).'],
    ['Autour du seuil, la LED hésite. Fais-la décider pour de bon.', 'قرب العتبة يتردّد LED. اجعله يقرّر نهائياً.', 'Deux seuils : allume sous 280, éteins au-dessus de 340.', 'عتبتان: أشعل تحت 280 وأطفئ فوق 340.']],
  q: [['Plus de lumière donne sur A0 une valeur…', 'ضوء أكثر يعطي على A0 قيمة…', [['plus haute', 'أعلى'], ['plus basse', 'أدنى']], 0], ['SEUIL sert à…', 'SEUIL تُستعمل…', [['décider s’il fait sombre', 'لتقرير هل الجوّ مظلم'], ['régler le son', 'لضبط الصوت']], 0]]
});
L('M2-A07', {
  bb: 1, p: { uno: UNO, bb: ['bb', [10.4, -0.6], {}], u: ['sonar', null, {}] }, b: { u: 'a14 a15 a16 a17' }, w: 'uno.5V bb.c14 r | uno.GND bb.c17 k | uno.D9 bb.c15 y | bb.c16 uno.D10 g', cd: { uno: 0 }, c: [DIST],
  et: [['u', ['Capteur à ultrasons', 'حسّاس فوق صوتي'], ['Un œil envoie un son que l’oreille n’entend pas, l’autre écoute l’écho.', 'عين ترسل صوتاً لا تسمعه الأذن، والأخرى تستمع إلى الصدى.']], ['uno.D9', ['Broche 9 : Trig', 'المنفذ 9: Trig'], ['Elle donne l’ordre d’envoyer le son.', 'يعطي أمر إرسال الصوت.']], ['uno.D10', ['Broche 10 : Echo', 'المنفذ 10: Echo'], ['Elle mesure le temps du voyage.', 'يقيس زمن الرحلة.']], ['uno.5V', ['5V', '5V'], ['Elle alimente le capteur.', 'يغذّي الحسّاس.']]],
  sch: [{ mod: ['HC-SR04', 'HC-SR04'], f: [['5V', 'VCC', 'p'], ['9', 'Trig', 'a'], ['10', 'Echo', 'g'], ['GND', 'GND', 'n']] }], fin: ['Déplace le carton : la distance s’affiche dans le moniteur.', 'حرّك الصندوق: تظهر المسافة في الشاشة.'],
  a: { t: 'قراءة حسّاس (الموجات فوق الصوتية)', i: 'قياس مسافة بالحسّاس HC-SR04.', l: ['نبضة من 10 µs على Trig تطلق دفعة من 8 نبضات بتردّد 40 kHz.', 'يبقى المنفذ Echo على HIGH خلال ذهاب الصوت وعودته.', '<code dir="ltr">pulseIn()</code> تقيس هذه المدّة بالميكروثانية، وبقسمتها على 58 نحصل على السنتيمترات.', 'بعض العوائق تعيد الصدى أفضل من غيرها (الجدار أفضل من الكرة).'], h: '<p><b>قيم مفيدة:</b> المدى من 2 إلى <bdi dir="ltr">400 cm</bdi>، وزاوية الرؤية حوالي <bdi dir="ltr">15°</bdi>.</p>' },
  y: [['Déplace l’obstacle et lis la distance dans le moniteur série.', 'حرّك العائق واقرأ المسافة في الشاشة التسلسلية.'], ['Débranche le fil Echo : la mesure tombe à 0.', 'انزع سلك Echo: يصبح القياس 0.']],
  px: [
    [4, 'Une fonction à nous, qui rend un nombre : la distance.', 'دالة نصنعها نحن تعيد عدداً: المسافة.'],
    [7, 'Lève Trig pendant 10 millionièmes de seconde : le capteur envoie son cri.', 'يرفع Trig مدّة 10 أجزاء من المليون من الثانية: يرسل الحسّاس صوته.'],
    [10, 'Mesure le temps où Echo reste à HIGH. Après 30 millièmes de seconde, on abandonne.', 'يقيس المدّة التي يبقى فيها Echo على HIGH. بعد 30 جزءاً من الألف من الثانية نتوقّف.'],
    [11, 'Le son met 58 millionièmes de seconde pour faire 1 cm, aller et retour.', 'يحتاج الصوت إلى 58 جزءاً من المليون من الثانية ليقطع 1 cm ذهاباً وإياباً.'],
    [21, 'Appelle la fonction et écrit le résultat.', 'يستدعي الدالة ويكتب النتيجة.']],
  df: [
    ['Allume la LED « L » quand l’obstacle est à moins de 15 cm.', 'أشعل المصباح «L» عندما يكون العائق أقرب من 15 cm.', 'digitalWrite(LED_BUILTIN, mesurerCm() < 15). Attention : 0 veut dire « pas d’écho ».', 'digitalWrite(LED_BUILTIN, mesurerCm() < 15). انتبه: 0 تعني «لا صدى».'],
    ['Fais clignoter la LED « L » de plus en plus vite quand l’obstacle approche.', 'اجعل المصباح «L» يومض أسرع كلّما اقترب العائق.', 'Utilise la distance comme pause : delay(mesurerCm() * 10).', 'استعمل المسافة كتوقّف: delay(mesurerCm() * 10).']],
  q: [['Un écho de 580 µs correspond à…', 'صدى مدّته 580 µs يعني…', ['5 cm', '10 cm', '58 cm'], 1], ['Que mesure pulseIn() ici ?', 'ماذا تقيس pulseIn() هنا؟', [['La durée de l’écho', 'مدّة الصدى'], ['La lumière', 'الضوء'], ['La température', 'الحرارة']], 0]]
});
const Q = ['npn', null, { beta: 1000, tip: 1, tag: 'TIP120' }], K1 = ['res', null, { r: 1000 }], MOT = [8.6, -6.6];
L('M2-A11', {
  bb: 1, p: { uno: UNO, bb: BB, q: Q, r: K1, d: ['diode', null, {}], t: ['tmp36', null, { fan: 'm' }], m: ['motor', MOT, { fan: 1 }] }, b: { q: 'd21 d20 d22', r: 'e16 e20', d: 'a21 +b17', t: 'd25 d26 d27' },
  w: 'uno.D6 bb.a16 y | bb.a22 bb.-b18 k | bb.a25 bb.+b21 r | bb.a26 uno.A0 g | bb.a27 bb.-b22 k | uno.5V bb.+b3 r | uno.GND2 bb.-b3 k | m.+ bb.+b24 r | m.- bb.b21 o', cd: { uno: 0 },
  e: { temp: 26 }, c: [env('temp', 10, 60, '°C', ['Chaleur autour du capteur', 'الحرارة حول الحسّاس'])], r: ['V uno.A0 uno.GND', 'I m'], s: [['uno.A0', 'A0']], sv: 1.2, ss: 16,
  et: [['t', ['Capteur TMP36', 'حسّاس TMP36'], ['Sa tension monte de 10 mV à chaque degré.', 'يرتفع جهده 10 mV مع كل درجة.']], ['m', ['Ventilateur', 'مروحة'], ['Il démarre quand il fait trop chaud.', 'تشتغل عندما ترتفع الحرارة.']], ['q', ['Transistor TIP120', 'ترانزستور TIP120'], ['Un petit courant de la broche 6 commande le grand courant du moteur.', 'تيار صغير من المنفذ 6 يتحكّم في التيار الكبير للمحرّك.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['Elle mesure la tension du capteur.', 'يقيس جهد الحسّاس.']], ['d', ['Diode', 'ديود'], ['Elle avale le choc électrique quand le moteur s’arrête.', 'تمتصّ الصدمة الكهربائية عند توقّف المحرّك.']]],
  sch: [{ mod: ['TMP36', 'TMP36'], f: [['5V', '+', 'p'], ['A0', ['mesure', 'القياس'], 'g'], ['GND', '−', 'n']] }, { tr: ['6', '1 kΩ', 'ventilateur|مروحة'] }], fin: ['Chauffe l’air : au-dessus de 30 degrés, le ventilateur démarre.', 'سخّن الهواء: فوق 30 درجة تشتغل المروحة.'],
  a: { t: 'قياس الحرارة', i: 'منظّم حرارة يشغّل مروحة.', l: ['يعطي TMP36 ‏0,5 V عند 0 °C ثم 10 mV إضافية لكل درجة.', 'التحويل: الجهد = القياس × 5 / 1023، ثم °C = (الجهد − 0,5) × 100.', 'فوق الحدّ تنطلق المروحة عبر ترانزستور (كما في نشاط «التحكّم في محرّك»).', 'المروحة تبرّد الحسّاس: تستقرّ الحرارة حول الحدّ (تنظيم).'], h: '<p><b>قيم مفيدة:</b> ‏<bdi dir="ltr">0,75 V</bdi> عند <bdi dir="ltr">25 °C</bdi>، والدقّة حوالي <bdi dir="ltr">±2 °C</bdi>.</p>' },
  y: [['Monte à 45 °C : le ventilateur démarre, refroidit, s’arrête, repart.', 'ارفع إلى 45 °C: تنطلق المروحة وتبرّد ثم تتوقّف وتنطلق من جديد.'], ['Change LIMITE à 25.', 'غيّر LIMITE إلى 25.']],
  px: [
    [3, 'La température à ne pas dépasser. float est un nombre à virgule.', 'الحرارة التي لا نريد تجاوزها. float عدد بفاصلة.'],
    [11, 'Lit le capteur, de 0 à 1023.', 'يقرأ الحسّاس من 0 إلى 1023.'],
    [12, 'Traduit ce nombre en volts.', 'يحوّل هذا العدد إلى فولط.'],
    [13, 'Traduit les volts en degrés : on enlève 0,5 V, puis 10 mV font 1 degré.', 'يحوّل الفولط إلى درجات: ننقص 0,5 V ثم كل 10 mV تساوي درجة.'],
    [16, 'Trop chaud : le ventilateur tourne. Sinon il s’arrête.', 'الحرارة مرتفعة: تدور المروحة. وإلا تتوقّف.']],
  df: [
    ['Fais tourner le ventilateur plus vite quand il fait plus chaud.', 'اجعل المروحة أسرع كلّما زادت الحرارة.', 'analogWrite(VENTILO, constrain(map(temperature, 30, 50, 100, 255), 0, 255)).', 'analogWrite(VENTILO, constrain(map(temperature, 30, 50, 100, 255), 0, 255)).'],
    ['Affiche « trop chaud », « bien » ou « trop froid ».', 'اعرض «حارّ جداً» أو «جيّد» أو «بارد جداً».', 'if (temperature > 30) … else if (temperature < 18) … else …', 'if (temperature > 30) … else if (temperature < 18) … else …']],
  q: [['Le TMP36 donne 0,75 V. Il fait…', 'يعطي TMP36 ‏0,75 V. الحرارة…', ['7,5 °C', '25 °C', '75 °C'], 1], ['Le ventilateur démarre quand…', 'تنطلق المروحة عندما…', [['la température dépasse LIMITE', 'تتجاوز الحرارة LIMITE'], ['on appuie sur un bouton', 'نضغط زراً']], 0]]
});
L('M2-A15', {
  bb: 1, p: { uno: UNO, bb: ['bb', [2.6, -7.5], {}], f: ['fsr', null, {}], rd: ['res', null, { r: 10000 }], z: ['buzzer', null, {}], s: ['servo', [11.4, -3.2], { k: 'dial' }] }, b: { f: 'a26 a27', rd: 'c27 c30', z: 'e15 e12' },
  w: 'bb.b26 bb.+b19 r | bb.b27 uno.A0 y | bb.a30 bb.-b25 k | uno.D8 bb.a15 y | bb.a12 bb.-b10 k | uno.5V bb.+b3 r | uno.GND2 bb.-b3 k | uno.D9 s.sig o | s.vcc bb.+b24 r | s.gnd bb.-b24 n', cd: { uno: 0 }, snd: 1,
  c: [env('force', 0, 500, 'g', ['Force du doigt', 'قوّة الإصبع'], 5)], r: ['V uno.A0 uno.GND', 'R f'],
  et: [['f', ['Capteur de force', 'حسّاس القوّة'], ['Plus on appuie, mieux il laisse passer le courant.', 'كلّما ضغطنا مرّ التيار فيه بسهولة.']], ['s', ['Aiguille', 'المؤشّر'], ['Un servo montre le meilleur score.', 'سيرفو يبيّن أفضل نتيجة.']], ['z', ['Cloche', 'الجرس'], ['Elle sonne si tu dépasses le repère.', 'يرنّ إذا تجاوزت العلامة.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['Elle mesure la force, de 0 à 1023.', 'يقيس القوّة من 0 إلى 1023.']]],
  sch: [{ div: ['5V', 'fsr', 'A0', 'r:10 kΩ', 'GND'] }, { mod: ['servo SG90', 'سيرفو SG90'], s: 'M', f: [['9', ['signal', 'إشارة'], 'a'], ['5V', '+', 'p'], ['GND', '−', 'n']] }, { de: '8', el: ['bz'], a: 'GND' }], fin: ['Appuie de plus en plus fort jusqu’à faire sonner la cloche.', 'اضغط أقوى فأقوى حتى يرنّ الجرس.'],
  a: { t: 'قياس القوّة', i: '«مقياس قوّة» كما في مدينة الألعاب: مؤشّر على سيرفو وجرس.', l: ['تنتقل مقاومة حسّاس القوّة (FSR) من أكثر من 1 MΩ إلى بضع مئات من الأوم عند الضغط القوي.', 'مع مقاومة 10 kΩ نحو الأرضي تكوّن مقسّماً: كلّما ضغطنا ارتفع A0.', 'الاستجابة غير خطّية: ‏50 g ≈ 460، ‏100 g ≈ 640، ‏500 g ≈ 870. هو مؤشّر قوّة وليس ميزاناً.', 'نحتفظ بالرقم القياسي لحظة ثم ينزل المؤشّر. يرنّ الجرس مرّة واحدة فوق علامة محدّدة.'], h: '<p><b>القطع:</b> حسّاس FSR 402 بقطر <bdi dir="ltr">18 mm</bdi>، مقاومة <bdi dir="ltr">10 kΩ</bdi>، سيرفو SG90، طنّان.</p>' },
  y: [['Appuie de plus en plus fort jusqu’à faire sonner la cloche.', 'اضغط أقوى فأقوى حتى يرنّ الجرس.'], ['Baisse REPERE à 600 pour une cloche plus facile.', 'أنقص REPERE إلى 600 ليصبح الجرس أسهل.']],
  px: [
    [6, 'Le repère : au-dessus de 800, la cloche sonne.', 'العلامة: فوق 800 يرنّ الجرس.'],
    [10, 'Le meilleur score du moment.', 'أفضل نتيجة في هذه اللحظة.'],
    [20, 'Lit la force du doigt.', 'يقرأ قوّة الإصبع.'],
    [22, 'Nouveau record, ou ancien record trop vieux : on garde la force actuelle.', 'رقم قياسي جديد، أو القديم انتهت مدّته: نحتفظ بالقوّة الحالية.'],
    [26, 'Place l’aiguille : 0 à 1023 devient 0 à 180 degrés.', 'يضع المؤشّر: من 0 إلى 1023 يصبح من 0 إلى 180 درجة.'],
    [28, 'Repère dépassé et cloche pas encore sonnée : ding.', 'تجاوزنا العلامة والجرس لم يرنّ بعد: دينغ.'],
    [31, 'Le doigt est parti : la cloche peut resonner la prochaine fois.', 'ابتعد الإصبع: يمكن للجرس أن يرنّ في المرّة القادمة.']],
  df: [
    ['Joue une petite musique quand le repère est dépassé.', 'اعزف لحناً صغيراً عند تجاوز العلامة.', 'Remplace tone() par trois notes : 523, 659, 784, avec delay(120) entre elles.', 'عوّض tone() بثلاث نغمات: 523 و659 و784 مع delay(120) بينها.'],
    ['Affiche « faible », « moyen » ou « fort » dans le moniteur.', 'اعرض «ضعيف» أو «متوسّط» أو «قوي» في الشاشة.', 'Deux seuils : moins de 400, moins de 750, sinon fort.', 'عتبتان: أقلّ من 400، أقلّ من 750، وإلا قوي.']],
  q: [['Quand on appuie, la résistance du capteur…', 'عندما نضغط فإن مقاومة الحسّاس…', [['monte', 'ترتفع'], ['baisse', 'تنخفض']], 1], ['Pourquoi ce n’est pas une balance ?', 'لماذا هو ليس ميزاناً؟', [['La réponse n’est pas proportionnelle', 'الاستجابة غير متناسبة'], ['Il est trop petit', 'هو صغير جداً']], 0]]
});

fr('M2-A24', 'Détecter un mouvement', 'Allumer une LED quand quelqu’un passe.', [
  'Le détecteur PIR sent la chaleur d’un corps qui bouge. Il ne voit ni les couleurs ni les visages.', 'Sa sortie donne HIGH quand ça bouge, et reste haute quelques secondes.', 'Le dôme blanc est fait de petites loupes qui surveillent plusieurs directions.', 'Au démarrage, il lui faut environ une minute de calme pour se régler.', 'Un petit bouton orange règle la durée, un autre règle la distance.'],
  '<p><b>Valeurs clés :</b> 5 V, sortie 3,3 V que la carte lit comme HIGH, portée d’environ 6 m, angle d’environ 110°.</p>',
`const int CAPTEUR = 2;
const int LED = 13;
int avant = LOW;

void setup() {
  Serial.begin(9600);
  pinMode(CAPTEUR, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  int mouvement = digitalRead(CAPTEUR);
  digitalWrite(LED, mouvement);
  if (mouvement == HIGH && avant == LOW) {
    Serial.println("Quelqu'un passe");
  }
  avant = mouvement;
  delay(50);
}`);
L('M2-A24', {
  bb: 1, p: { uno: UNO, bb: BB, r: R220, l: ['led', null, { c: 'red' }], c: ['pir', [8.2, 0.4], {}, 90] }, b: { r: 'e15 e11', l: 'd11 d10' }, w: 'uno.D13 bb.a15 o | bb.a10 uno.GND2 k | uno.5V c.vcc r | uno.GND c.gnd k | uno.D2 c.out y', cd: { uno: 0 },
  c: [env('pas', -100, 100, '', ['Déplacer la personne', 'حرّك الشخص'])], r: ['V uno.D2 uno.GND', 'I l'], s: [['uno.D2', 'D2']], sv: 5.5, ss: 12,
  et: [['c', ['Détecteur PIR', 'كاشف الحركة PIR'], ['Il sent la chaleur d’un corps qui bouge.', 'يحسّ بحرارة جسم يتحرّك.']], ['uno.D2', ['Broche 2', 'المنفذ 2'], ['Elle lit HIGH quand quelqu’un bouge.', 'تقرأ HIGH عندما يتحرّك أحد.']], ['l', ['LED', 'مصباح LED'], ['Elle reste allumée trois secondes après le dernier mouvement.', 'يبقى مشتعلاً ثلاث ثوانٍ بعد آخر حركة.']]],
  sch: [{ mod: ['détecteur PIR', 'كاشف الحركة'], f: [['5V', 'VCC', 'p'], ['2', 'OUT', 'a'], ['GND', 'GND', 'n']] }, { de: '13', el: ['r:220 Ω', 'led'], a: 'GND' }], fin: ['Fais marcher la personne : la LED s’allume.', 'اجعل الشخص يمشي: يشتعل LED.'],
  a: { t: 'كشف الحركة', i: 'إشعال LED عندما يمرّ شخص.', l: ['كاشف PIR يحسّ بحرارة جسم يتحرّك. لا يرى الألوان ولا الوجوه.', 'يعطي مخرجه HIGH عند الحركة ويبقى مرتفعاً بضع ثوانٍ.', 'القبّة البيضاء عدسات صغيرة تراقب عدّة اتجاهات.', 'عند التشغيل يحتاج إلى دقيقة من الهدوء تقريباً ليضبط نفسه.', 'برغي برتقالي صغير يضبط المدّة، وآخر يضبط المسافة.'], h: '<p><b>قيم مفيدة:</b> يعمل بـ <bdi dir="ltr">5 V</bdi>، ومخرجه <bdi dir="ltr">3,3 V</bdi> تقرؤه البطاقة HIGH، والمدى حوالي <bdi dir="ltr">6 m</bdi>، والزاوية حوالي <bdi dir="ltr">110°</bdi>.</p>' },
  y: [['Déplace la personne, puis arrête-la. La LED s’éteint après trois secondes.', 'حرّك الشخص ثم أوقفه. ينطفئ LED بعد ثلاث ثوانٍ.'], ['Déplace-la tout doucement, avec les flèches du clavier.', 'حرّكه ببطء شديد بأسهم لوحة المفاتيح.'], ['Remplace "Quelqu\'un passe" par ton message.', 'عوّض "Quelqu\'un passe" برسالتك.']],
  px: [
    [3, 'Ce que le capteur disait au tour d’avant.', 'ما قاله الحسّاس في الدورة السابقة.'],
    [12, 'Lit le détecteur : HIGH si ça bouge.', 'يقرأ الكاشف: HIGH إذا كانت هناك حركة.'],
    [13, 'La LED copie le détecteur.', 'مصباح LED ينسخ حالة الكاشف.'],
    [14, 'Vrai seulement au début du mouvement. Le message s’écrit une seule fois.', 'صحيح فقط عند بداية الحركة. تُكتب الرسالة مرّة واحدة.'],
    [17, 'Garde la valeur pour le tour suivant.', 'يحفظ القيمة للدورة التالية.']],
  df: [
    ['Compte les personnes qui passent.', 'احسب عدد الأشخاص الذين يمرّون.', 'Crée int passages = 0 et ajoute 1 dans le if.', 'أنشئ int passages = 0 وأضف 1 داخل if.'],
    ['Fais une alarme : la LED clignote vite tant que ça bouge.', 'اصنع إنذاراً: يومض LED بسرعة ما دامت هناك حركة.', 'if (mouvement == HIGH) : HIGH, delay(80), LOW, delay(80).', 'if (mouvement == HIGH): ضع HIGH ثم delay(80) ثم LOW ثم delay(80).']],
  q: [['Le détecteur PIR réagit à…', 'كاشف PIR يستجيب لـ…', [['un corps chaud qui bouge', 'جسم دافئ يتحرّك'], ['la musique', 'الموسيقى'], ['la couleur des habits', 'لون الثياب']], 0], ['La personne ne bouge plus. Après quelques secondes, la sortie passe à…', 'توقّف الشخص عن الحركة. بعد بضع ثوانٍ يصبح المخرج…', ['HIGH', 'LOW'], 1]]
});

/* ============================================================ 5 · Moteurs */
L('M2-A12', {
  bb: 1, p: { uno: UNO, s: ['servo', [2.5, -7.4], {}] }, w: 'uno.GND s.gnd n | uno.5V s.vcc r | uno.D9 s.sig o', cd: { uno: 0 },
  et: [
    ['uno.D9', ['Broche 9', 'المنفذ 9'], ['Elle envoie l’angle demandé au servo.', 'يرسل الزاوية المطلوبة إلى السيرفو.']],
    ['uno.5V', ['5V', '5V'], ['Le fil rouge donne l’énergie au servo.', 'السلك الأحمر يعطي الطاقة للسيرفو.']],
    ['uno.GND', ['GND', 'GND'], ['Le fil marron : le courant revient par là.', 'السلك البنّي: يعود التيار من هنا.']],
    ['s', ['Servo SG90', 'سيرفو SG90'], ['Son bras va de 0 à 180 degrés et tient sa position.', 'ذراعه تنتقل من 0 إلى 180 درجة وتثبت في مكانها.']],
    ['s.vcc', ['Connecteur', 'الموصّل'], ['Trois trous : marron GND, rouge 5 V, orange signal.', 'ثلاثة ثقوب: البنّي GND، الأحمر 5 V، البرتقالي الإشارة.']]],
  sch: [{ mod: ['servo SG90', 'سيرفو SG90'], s: 'M', f: [['9', ['signal', 'إشارة'], 'a'], ['5V', '+', 'p'], ['GND', '−', 'n']] }], fin: ['Le bras balaie de 0 à 180 degrés.', 'يمسح الذراع من 0 إلى 180 درجة.'],
  a: { t: 'المسح بمحرّك سيرفو', i: 'توجيه سيرفو إلى زاوية محدّدة.', l: ['السيرفو يعرف موضعه: نعطيه زاوية من 0 إلى 180° فيذهب إليها ويبقى فيها.', 'المكتبة <code dir="ltr">Servo</code> تولّد الإشارة: نبضة من 0,5 إلى 2,4 ms كل 20 ms.', 'حلقتا <code dir="ltr">for</code> للذهاب والعودة، و<code dir="ltr">delay</code> تضبط سرعة المسح.'], h: '<p><b>قيم مفيدة:</b> سيرفو SG90 وزنه <bdi dir="ltr">9 g</bdi>، ويقطع 60 درجة في <bdi dir="ltr">0,1 s</bdi> تقريباً.</p>' },
  y: [['Débranche le fil orange : le servo ne reçoit plus d’ordre et s’arrête.', 'انزع السلك البرتقالي: لا يتلقّى السيرفو أي أمر فيتوقّف.'], ['Mets ATTENTE à 5 : le balayage accélère.', 'اجعل ATTENTE ‏5: يتسارع المسح.'], ['Limite le bras entre 45 et 135°.', 'احصر الذراع بين 45 و135°.']],
  px: [
    [1, 'Ajoute la bibliothèque Servo : elle sait fabriquer le signal du servo.', 'يضيف مكتبة Servo: تعرف كيف تصنع إشارة السيرفو.'],
    [3, 'Crée un servo qui s’appelle « bras ».', 'ينشئ محرّك سيرفو اسمه «bras».'],
    [4, 'Angle de départ, angle d’arrivée, et la pause entre deux degrés : 15 millièmes de seconde.', 'زاوية البداية وزاوية النهاية، والتوقّف بين درجتين: 15 جزءاً من الألف من الثانية.'],
    [7, 'Dit que le fil orange est sur la broche 9.', 'يقول إن السلك البرتقالي على المنفذ 9.'],
    [11, 'La boucle for fait monter a de 0 à 180. À chaque tour, le bras avance d’un degré puis attend.', 'حلقة for ترفع a من 0 إلى 180. في كل دورة يتقدّم الذراع درجة ثم ينتظر.'],
    [12, 'Le retour : la même chose de 180 à 0.', 'العودة: الشيء نفسه من 180 إلى 0.']],
  df: [
    ['Arrête le bras une seconde à 0, puis à 90, puis à 180 degrés.', 'أوقف الذراع ثانية عند 0 ثم عند 90 ثم عند 180 درجة.', 'Pas besoin de boucle for : bras.write(90), puis delay(1000), et ainsi de suite.', 'لا حاجة إلى حلقة for: اكتب bras.write(90) ثم delay(1000) وهكذا.'],
    ['Fais avancer le bras comme une aiguille : 6 degrés à chaque seconde.', 'اجعل الذراع يتقدّم مثل عقرب الساعة: 6 درجات كل ثانية.', 'Dans la boucle for, remplace a++ par a = a + 6, et la pause par delay(1000).', 'في حلقة for عوّض a++ بـ a = a + 6، والتوقّف بـ delay(1000).']],
  q: [['bras.write(90) place le bras…', 'bras.write(90) تضع الذراع…', [['au milieu', 'في الوسط'], ['à fond à droite', 'في أقصى اليمين'], ['hors tension', 'دون تغذية']], 0], ['Le fil orange du servo transporte…', 'السلك البرتقالي للسيرفو ينقل…', [['le 5 V', '5 V'], ['la masse', 'الأرضي'], ['le signal', 'الإشارة']], 2]]
});

fr('M2-A25', 'Servo au joystick', 'Diriger le bras d’un servo avec un joystick.', [
  'Un joystick contient deux potentiomètres : un pour gauche-droite, un pour haut-bas.', 'Au repos, le manche est au milieu : la carte lit environ 512.', `${code('map()')} change d’échelle : 0 à 1023 devient 0 à 180 degrés.`, 'La carte n’a qu’une broche 5V. Le rail + la partage entre les deux pièces.', 'Le manche s’enfonce aussi : c’est un bouton, sur la broche SW.'],
  '<p><b>Valeurs clés :</b> joystick 5 V, deux sorties analogiques VRx et VRy, un bouton SW.</p><p><b>Servo :</b> il peut demander plus de 200 mA. Avec deux servos ou plus, prends une alimentation à part et relie les GND.</p>',
`#include <Servo.h>

Servo bras;
const int JOY_X = A0;

void setup() {
  bras.attach(9);
}

void loop() {
  int x = analogRead(JOY_X);              // 0 a 1023
  int angle = map(x, 0, 1023, 0, 180);    // 0 a 180 degres
  bras.write(angle);
  delay(15);
}`);
L('M2-A25', {
  bb: 1, p: { uno: UNO, bb: BB, s: ['servo', [9.6, -7.6], {}], j: ['joy', [8.0, -0.4], { x: 0.5, y: 0.5 }] }, w: 'uno.5V bb.+b3 r | uno.GND2 bb.-b3 k | uno.D9 s.sig o | s.vcc bb.+b22 r | s.gnd bb.-b22 n | j.vcc bb.+b25 r | j.gnd bb.-b25 k | j.x uno.A0 y', cd: { uno: 0 },
  c: [{ k: 'rng', id: 'j', o: 'x', min: 0, max: 1, st: 0.01, u: '%', l: ['Manche : gauche, droite', 'العصا: يسار ويمين'] }], r: ['V uno.A0 uno.GND'],
  et: [['j', ['Joystick', 'عصا التحكّم'], ['Penche-le avec le curseur sous la scène.', 'أملها بالمؤشّر أسفل المشهد.']], ['s', ['Servo', 'سيرفو'], ['Son bras suit le joystick.', 'ذراعه تتبع العصا.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['Elle lit la position du manche, de 0 à 1023.', 'يقرأ موضع العصا من 0 إلى 1023.']], N.plus('bb.+b3'), N.moins('bb.-b3')],
  sch: [{ mod: ['joystick', 'عصا التحكّم'], f: [['A0', 'VRx', 'a'], ['5V', '+5V', 'p'], ['GND', 'GND', 'n']] }, { mod: ['servo SG90', 'سيرفو SG90'], s: 'M', f: [['9', ['signal', 'إشارة'], 'a'], ['5V', '+', 'p'], ['GND', '−', 'n']] }], fin: ['Penche le joystick : le bras du servo suit.', 'أمل العصا: تتبعها ذراع السيرفو.'],
  a: { t: 'سيرفو بعصا التحكّم', i: 'توجيه ذراع سيرفو بعصا تحكّم.', l: ['عصا التحكّم تحتوي على مقاومتين متغيّرتين: واحدة لليسار واليمين وأخرى للأعلى والأسفل.', 'عند الراحة تكون العصا في الوسط: تقرأ البطاقة حوالي 512.', `${code('map()')} تغيّر السلّم: من 0 إلى 1023 يصبح من 0 إلى 180 درجة.`, 'في البطاقة منفذ 5V واحد. خطّ + يقسمه بين القطعتين.', 'العصا تُضغط أيضاً: هي زر على المنفذ SW.'], h: '<p><b>قيم مفيدة:</b> تعمل العصا بـ <bdi dir="ltr">5 V</bdi>، ولها مخرجان تماثليان VRx وVRy وزر SW.</p><p><b>السيرفو:</b> قد يطلب أكثر من <bdi dir="ltr">200 mA</bdi>. مع محرّكين أو أكثر استعمل تغذية مستقلّة وصِل منافذ GND ببعضها.</p>' },
  y: [['Mets le manche à fond d’un côté, puis de l’autre.', 'ادفع العصا إلى أقصى جهة ثم إلى الأخرى.'], ['Débranche le fil jaune : la broche A0 ne sait plus où est le manche.', 'انزع السلك الأصفر: لم يعد المنفذ A0 يعرف موضع العصا.'], ['Inverse le sens : remplace 0, 180 par 180, 0 dans map().', 'اعكس الاتجاه: عوّض 0, 180 بـ 180, 0 في map().']],
  px: [
    [4, 'La direction gauche-droite arrive sur A0.', 'اتجاه اليسار واليمين يصل إلى A0.'],
    [11, 'Lit le manche : 0 d’un côté, 1023 de l’autre, 512 au milieu.', 'يقرأ العصا: ‏0 في جهة و1023 في الأخرى و512 في الوسط.'],
    [12, 'Transforme cette lecture en angle.', 'يحوّل هذه القراءة إلى زاوية.'],
    [13, 'Envoie le bras à cet angle.', 'يرسل الذراع إلى هذه الزاوية.'],
    [14, 'Laisse au servo le temps de bouger.', 'يترك للسيرفو وقتاً ليتحرّك.']],
  df: [
    ['Rends le bras plus doux : il ne va que de 45 à 135 degrés.', 'اجعل الذراع أهدأ: من 45 إلى 135 درجة فقط.', 'map(x, 0, 1023, 45, 135).', 'map(x, 0, 1023, 45, 135).'],
    ['Le bras garde sa place quand tu lâches le manche.', 'يبقى الذراع في مكانه عندما تترك العصا.', 'Garde une variable angle. Ajoute 1 si x > 700, enlève 1 si x < 300.', 'احتفظ بمتغيّر angle. أضف 1 إذا كان x > 700 وأنقص 1 إذا كان x < 300.']],
  q: [['Le manche est au milieu. analogRead() donne environ…', 'العصا في الوسط. تعطي analogRead() حوالي…', ['0', '512', '1023'], 1], ['À quoi sert le rail + ici ?', 'ما دور خطّ + هنا؟', [['À partager le 5V entre deux pièces', 'تقسيم 5V بين قطعتين'], ['À envoyer l’angle', 'إرسال الزاوية'], ['À décorer', 'للزينة']], 0]]
});

L('M2-A10', {
  bb: 1, p: { uno: UNO, bb: BB, q: Q, r: K1, d: ['diode', null, {}], m: ['motor', MOT, { fan: 1 }] }, b: { q: 'd21 d20 d22', r: 'e16 e20', d: 'a21 +b17' },
  w: 'uno.D6 bb.a16 y | bb.a22 bb.-b18 k | uno.5V bb.+b3 r | uno.GND2 bb.-b3 k | m.+ bb.+b24 r | m.- bb.b21 o', cd: { uno: 0 }, r: ['I m'], s: [['uno.D6', 'D6 (moyenne)']], sv: 5.5, ss: 10,
  et: [['m', ['Moteur', 'محرّك'], ['Il demande bien plus de courant qu’une broche ne peut en donner.', 'يحتاج إلى تيار أكبر بكثير ممّا يعطيه المنفذ.']], ['q', ['Transistor TIP120', 'ترانزستور TIP120'], ['Un robinet électrique : la broche 6 l’ouvre, le courant du moteur passe.', 'صنبور كهربائي: يفتحه المنفذ 6 فيمرّ تيار المحرّك.']], ['r', ['Résistance 1 kΩ', 'مقاومة 1 kΩ'], ['Elle protège la broche 6.', 'تحمي المنفذ 6.']], ['d', ['Diode', 'ديود'], ['Elle avale le choc électrique quand le moteur s’arrête.', 'تمتصّ الصدمة الكهربائية عند توقّف المحرّك.']], ['uno.D6', ['Broche ~6', 'المنفذ ~6'], ['Elle dose la vitesse.', 'يضبط السرعة.']]],
  sch: [{ tr: ['~6', '1 kΩ', 'moteur|محرّك'] }], fin: ['Le moteur accélère, tourne à fond, puis s’arrête.', 'يتسارع المحرّك ثم يدور بأقصى سرعة ثم يتوقّف.'],
  a: { t: 'التحكّم في محرّك', i: 'تغيير سرعة محرّك تيار مستمر.', l: ['المنفذ لا يعطي تياراً كافياً للمحرّك: الترانزستور يعمل كقاطع قدرة.', 'نسبة تشغيل PWM تضبط السرعة (0 = توقّف، 255 = أقصى سرعة).', 'حلقة <code dir="ltr">for</code> تصنع انطلاقاً تدريجياً.', 'ثنائيّ حماية بين طرفي المحرّك يحمي الترانزستور.'], h: '<p><b>قيم مفيدة:</b> محرّك صغير يحتاج إلى حوالي <bdi dir="ltr">200 mA</bdi>. الترانزستور TIP120 يتحمّل حتى <bdi dir="ltr">5 A</bdi>.</p>' },
  y: [['Mets VITESSE_MAX à 120 : l’hélice tourne moins vite.', 'اجعل VITESSE_MAX ‏120: تدور المروحة أبطأ.'], ['Débranche le fil noir du transistor, colonne 22 : le moteur s’arrête.', 'انزع السلك الأسود للترانزستور في العمود 22: يتوقّف المحرّك.']],
  px: [
    [2, 'La vitesse à ne pas dépasser, de 0 à 255.', 'السرعة القصوى من 0 إلى 255.'],
    [3, 'De combien on augmente à chaque tour.', 'مقدار الزيادة في كل دورة.'],
    [10, 'v part de 0 et gagne 5 à chaque tour : le moteur démarre en douceur.', 'تبدأ v من 0 وتزيد 5 في كل دورة: ينطلق المحرّك بلطف.'],
    [11, 'Envoie cette vitesse au transistor.', 'يرسل هذه السرعة إلى الترانزستور.'],
    [14, 'Pleine vitesse pendant une seconde et demie.', 'أقصى سرعة مدّة ثانية ونصف.'],
    [15, 'Arrête le moteur.', 'يوقف المحرّك.']],
  df: [
    ['Fais aussi ralentir le moteur en douceur.', 'اجعل المحرّك يتباطأ بلطف أيضاً.', 'Une seconde boucle, à l’envers : for (int v = VITESSE_MAX; v >= 0; v -= PAS).', 'حلقة ثانية معكوسة: for (int v = VITESSE_MAX; v >= 0; v -= PAS).'],
    ['Trois vitesses, comme un ventilateur : lente, moyenne, rapide.', 'ثلاث سرعات مثل المروحة: بطيئة ومتوسّطة وسريعة.', 'analogWrite(MOTEUR, 110), delay(2000), puis 170, puis 255.', 'analogWrite(MOTEUR, 110) ثم delay(2000) ثم 170 ثم 255.']],
  q: [['Pourquoi ne pas brancher le moteur directement sur la broche ?', 'لماذا لا نوصل المحرّك مباشرة بالمنفذ؟', [['Il demande trop de courant', 'يحتاج إلى تيار كبير'], ['Il tournerait à l’envers', 'سيدور بالعكس']], 0], ['analogWrite(6, 127) donne environ…', 'analogWrite(6, 127) تعطي حوالي…', [['la moitié de la vitesse', 'نصف السرعة'], ['l’arrêt', 'التوقّف'], ['toute la vitesse', 'كل السرعة']], 0]]
});
L('M2-A13', {
  bb: 1, p: { uno: UNO, bb: BB, s: ['button', null, { c: '#2F7DF0' }], rd: ['res', null, { r: 10000 }], d: ['uln', [11.6, -5.2], {}] }, b: { s: 'd20 d22', rd: 'a22 -b18' },
  w: 'uno.D8 d.in1 b | uno.D9 d.in2 p | uno.D10 d.in3 y | uno.D11 d.in4 o | uno.5V bb.+b3 r | uno.GND2 bb.-b3 k | bb.a20 bb.+b16 r | bb.b22 uno.D2 g | d.+ bb.+b24 r | d.- bb.-b24 k', cd: { uno: 0 },
  c: [{ k: 'btn', id: 's', l: ['Tourner la roue', 'أدر العجلة'] }], r: ['V uno.D2 uno.GND'],
  et: [['d', ['Roue des lots', 'عجلة الجوائز'], ['Un moteur pas à pas la fait tourner : 2048 pas pour un tour.', 'يديرها محرّك خطوي: ‏2048 خطوة للدورة.']], ['d.in1', ['Pilote ULN2003', 'المشغّل ULN2003'], ['Il donne au moteur le courant que la carte ne peut pas donner.', 'يعطي المحرّك التيار الذي لا تستطيع البطاقة إعطاءه.']], ['s', ['Bouton', 'زر'], ['Un appui lance la roue.', 'ضغطة تطلق العجلة.']], N.plus('bb.+b3')],
  sch: [{ mod: ['pilote ULN2003', 'المشغّل ULN2003'], s: 'M', f: [['8', 'IN1', 'b'], ['9', 'IN2', 'u'], ['10', 'IN3', 'a'], ['11', 'IN4', 'g'], ['5V', '+', 'p'], ['GND', '−', 'n']] }, { div: ['5V', 'b', '2', 'r:10 kΩ', 'GND'] }], fin: ['Appuie sur le bouton : la roue tourne et s’arrête sur un lot.', 'اضغط الزر: تدور العجلة وتتوقّف على جائزة.'],
  a: { t: 'إدارة العجلة (محرّك خطوي)', i: 'عجلة حظّ تتوقّف بالضبط على قطاع.', l: ['يتقدّم المحرّك الخطوي بخطوات دقيقة: 2048 خطوة للدورة مع 28BYJ-48.', '‏2048 ÷ 8 قطاعات = 256 خطوة لكل قطاع: تتوقّف العجلة دائماً في وسط قطاع.', 'المكتبة AccelStepper تتحكّم في الملفّات الأربعة. ترتيب المنافذ: IN1 وIN3 وIN2 وIN4.', '<code dir="ltr">setAcceleration()</code> تعطي انطلاقاً تدريجياً فلا تضيع الخطوات.', '<code dir="ltr">random()</code> تختار الجائزة، ونضيف دورات كاملة للتشويق.'], h: '<p><b>القطع:</b> محرّك 28BYJ-48 بـ <bdi dir="ltr">5 V</bdi>، المشغّل ULN2003، زر، ومقاومة <bdi dir="ltr">10 kΩ</bdi>.</p>' },
  y: [['Appuie sur le bouton et attends le résultat dans le moniteur série.', 'اضغط الزر وانتظر النتيجة في الشاشة التسلسلية.'], ['Remplace 3L par 1L : la roue fait moins de tours.', 'عوّض 3L بـ 1L: تدور العجلة أقلّ.']],
  px: [
    [5, 'Un secteur fait 256 pas.', 'القطاع الواحد 256 خطوة.'],
    [9, 'Les quatre broches du pilote, dans l’ordre demandé par ce moteur.', 'منافذ المشغّل الأربعة بالترتيب الذي يطلبه هذا المحرّك.'],
    [10, 'Le nom des huit lots.', 'أسماء الجوائز الثماني.'],
    [17, 'La roue accélère et ralentit, au lieu de partir d’un coup.', 'تتسارع العجلة ثم تتباطأ، ولا تنطلق دفعة واحدة.'],
    [18, 'A0 n’est reliée à rien : elle capte du hasard. C’est la graine du tirage.', 'A0 غير موصول: يلتقط قيماً عشوائية. هي بذرة السحب.'],
    [23, 'Tire un lot au hasard, de 0 à 7.', 'يسحب جائزة عشوائياً من 0 إلى 7.'],
    [25, 'Trois tours complets, plus le chemin jusqu’au lot.', 'ثلاث دورات كاملة مع الطريق حتى الجائزة.'],
    [27, 'Attend que la roue soit arrivée.', 'ينتظر وصول العجلة.']],
  df: [
    ['Fais tourner la roue dans l’autre sens.', 'أدر العجلة في الاتجاه الآخر.', 'Un nombre négatif suffit : roue.move(-pas). Le lot affiché change aussi : il faut recalculer avance.', 'يكفي عدد سالب: roue.move(-pas). تتغيّر الجائزة أيضاً: يجب إعادة حساب avance.'],
    ['Une aiguille des secondes : un soixantième de tour chaque seconde.', 'عقرب الثواني: جزء من ستين من الدورة كل ثانية.', '2048 divisé par 60 fait 34 pas. roue.move(34), runToPosition(), puis une pause.', '‏2048 على 60 يساوي 34 خطوة. اكتب roue.move(34) ثم runToPosition() ثم توقّفاً.']],
  q: [['2048 pas pour un tour : un quart de tour fait…', '2048 خطوة للدورة: ربع دورة يساوي…', [['256 pas', '256 خطوة'], ['512 pas', '512 خطوة'], ['1024 pas', '1024 خطوة']], 1], ['random(8) donne un nombre entre…', 'random(8) تعطي عدداً بين…', [['0 et 7', '0 و7'], ['1 et 8', '1 و8'], ['0 et 8', '0 و8']], 0]]
});

fr('M2-A26', 'Relais et lampe', 'Allumer une ampoule de 9 V avec la carte, grâce à un relais.', [
  'Un relais est un interrupteur que la carte ferme avec un petit aimant électrique.', 'Les deux circuits ne se touchent pas : la carte d’un côté, l’ampoule et sa pile de l’autre.', 'COM est l’entrée du contact. NO est ouvert au repos, NC est fermé au repos.', 'On entend un petit clic à chaque changement.', 'Certains modules marchent à l’envers : LOW ferme le contact.'],
  '<p><b>Danger :</b> n’utilise jamais la prise du mur (230 V) avec un relais. Ici, une pile de 9 V suffit.</p><p><b>Valeurs clés :</b> bobine 5 V, environ 70 mA. Le module contient déjà le transistor et la diode.</p>',
`const int RELAIS = 7;

void setup() {
  pinMode(RELAIS, OUTPUT);
}

void loop() {
  digitalWrite(RELAIS, HIGH);   // contact ferme : lampe allumee
  delay(2000);
  digitalWrite(RELAIS, LOW);    // contact ouvert : lampe eteinte
  delay(2000);
}`);
L('M2-A26', {
  bb: 1, p: { uno: UNO, r: ['relay', [8.8, 0.6], {}], l: ['lampe', [14.6, -3.0], {}], b: ['battery', [10.4, 5.2], { v: 9, n: 1 }] }, w: 'uno.5V r.vcc r | uno.GND r.gnd k | uno.D7 r.in o | b.+ r.com r | r.no l.+ y | l.- b.- k', cd: { uno: 0 }, r: ['I l'],
  et: [['r', ['Relais', 'مُرحِّل'], ['Un interrupteur commandé par la carte. On l’entend cliquer.', 'قاطع تتحكّم فيه البطاقة. نسمع نقرته.']], ['l', ['Ampoule', 'مصباح'], ['Elle s’allume quand le contact se ferme.', 'يشتعل عندما ينغلق التماسّ.']], ['b', ['Pile de 9 V', 'بطارية 9 V'], ['Elle alimente l’ampoule, pas la carte.', 'تغذّي المصباح وليس البطاقة.']], ['uno.D7', ['Broche 7', 'المنفذ 7'], ['Elle donne l’ordre au relais.', 'يعطي الأمر للمرحّل.']], ['r.no', ['Contact NO', 'التماسّ NO'], ['Ouvert au repos. Il se ferme quand la broche 7 est à HIGH.', 'مفتوح عند الراحة. ينغلق عندما يكون المنفذ 7 على HIGH.']]],
  sch: [{ mod: ['relais, côté carte', 'المرحّل، جهة البطاقة'], f: [['5V', 'VCC', 'p'], ['7', 'IN', 'a'], ['GND', 'GND', 'n']] }, { pile: '9 V', el: ['ct:COM – NO', 'lampe'] }], fin: ['L’ampoule s’allume deux secondes, s’éteint deux secondes.', 'يشتعل المصباح ثانيتين ثم ينطفئ ثانيتين.'],
  a: { t: 'المرحّل والمصباح', i: 'إشعال مصباح 9 V بالبطاقة بفضل مرحّل.', l: ['المرحّل قاطع تغلقه البطاقة بمغناطيس كهربائي صغير.', 'الدارتان لا تتلامسان: البطاقة في جهة، والمصباح وبطاريته في الأخرى.', 'COM هو مدخل التماسّ. ‏NO مفتوح عند الراحة، وNC مغلق عند الراحة.', 'نسمع نقرة صغيرة عند كل تغيير.', 'بعض الوحدات تعمل بالعكس: LOW يغلق التماسّ.'], h: '<p><b>خطر:</b> لا تستعمل أبداً مقبس الحائط (<bdi dir="ltr">230 V</bdi>) مع المرحّل. هنا تكفي بطارية <bdi dir="ltr">9 V</bdi>.</p><p><b>قيم مفيدة:</b> ملفّ بـ <bdi dir="ltr">5 V</bdi> وحوالي <bdi dir="ltr">70 mA</bdi>. الوحدة تحتوي على الترانزستور والديود.</p>' },
  y: [['Débranche le fil jaune, entre NO et l’ampoule : le relais clique, mais l’ampoule reste éteinte.', 'انزع السلك الأصفر بين NO والمصباح: ينقر المرحّل لكن المصباح يبقى مطفأً.'], ['Regarde la LED verte du relais : elle montre l’ordre de la carte.', 'انظر إلى المصباح الأخضر في المرحّل: يبيّن أمر البطاقة.'], ['Remplace 2000 par 500 : le relais clique plus souvent.', 'عوّض 2000 بـ 500: ينقر المرحّل أكثر.']],
  px: [
    [1, 'Le relais écoute la broche 7.', 'يستمع المرحّل إلى المنفذ 7.'],
    [8, 'Donne l’ordre : l’aimant attire la lame, le contact se ferme.', 'يعطي الأمر: يجذب المغناطيس الصفيحة وينغلق التماسّ.'],
    [9, 'L’ampoule reste allumée deux secondes.', 'يبقى المصباح مشتعلاً ثانيتين.'],
    [10, 'Plus d’ordre : le ressort ouvre le contact.', 'لا أمر: يفتح النابض التماسّ.']],
  df: [
    ['Fais un phare de port : une seconde allumé, trois secondes éteint.', 'اصنع منارة ميناء: ثانية مشتعلة وثلاث ثوانٍ مطفأة.', 'Change les deux delay : 1000, puis 3000.', 'غيّر كلا delay: ‏1000 ثم 3000.'],
    ['L’ampoule s’allume une seule fois, pendant 10 secondes, puis reste éteinte.', 'يشتعل المصباح مرّة واحدة مدّة 10 ثوانٍ ثم يبقى مطفأً.', 'Mets les lignes dans setup() et laisse loop() vide.', 'ضع الأسطر في setup() واترك loop() فارغة.']],
  q: [['Le contact NO est… quand le relais est au repos.', 'التماسّ NO يكون… عند راحة المرحّل.', [['ouvert', 'مفتوحاً'], ['fermé', 'مغلقاً']], 0], ['Pourquoi utiliser un relais ?', 'لماذا نستعمل المرحّل؟', [['Pour commander un circuit séparé, plus puissant', 'للتحكّم في دارة منفصلة وأقوى'], ['Pour lire un capteur', 'لقراءة حسّاس'], ['Pour jouer une note', 'لعزف نغمة']], 0]]
});

/* ============================================================ 6 · Temps et projets */
const LCD = [10.6, -0.4];
fr('M2-A27', 'Écran LCD', 'Écrire un message et un compteur sur un écran.', [
  'Cet écran a 2 lignes de 16 cases. Chaque case montre une lettre ou un chiffre.', 'Deux fils suffisent pour lui parler : SDA porte les données, SCL donne le rythme. C’est le bus I²C.', 'Sur la carte Uno, SDA est aussi la broche A4, et SCL la broche A5.', `${code('setCursor(colonne, ligne)')} choisit où écrire. On compte à partir de 0.`, 'Chaque module I²C a une adresse. Celui-ci répond à 0x27, d’autres à 0x3F.'],
  '<p><b>Valeurs clés :</b> 5 V, environ 25 mA avec la lumière du fond.</p><p><b>Écran vide ?</b> Tourne la petite vis bleue derrière l’écran : elle règle le contraste.</p>',
`#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C ecran(0x27, 16, 2);   // adresse, colonnes, lignes

void setup() {
  ecran.init();
  ecran.backlight();
  ecran.setCursor(0, 0);
  ecran.print("Bonjour STEM4ALL");
}

void loop() {
  ecran.setCursor(0, 1);
  ecran.print("Temps : ");
  ecran.print(millis() / 1000);
  ecran.print(" s   ");
  delay(200);
}`);
L('M2-A27', {
  bb: 1, p: { uno: UNO, e: ['lcd', LCD, {}] }, w: 'uno.GND e.gnd k | uno.5V e.vcc r | uno.A4 e.sda g | uno.A5 e.scl y', cd: { uno: 0 },
  et: [['e', ['Écran LCD 16 × 2', 'شاشة LCD ‏16 × 2'], ['Deux lignes de seize cases.', 'سطران من ستّ عشرة خانة.']], ['uno.A4', ['A4 : SDA', 'A4: ‏SDA'], ['Les données passent par ici.', 'تمرّ البيانات من هنا.']], ['uno.A5', ['A5 : SCL', 'A5: ‏SCL'], ['Cette broche donne le rythme.', 'يعطي هذا المنفذ الإيقاع.']], ['uno.5V', ['5V', '5V'], ['Il alimente l’écran et sa lumière.', 'يغذّي الشاشة وضوءها.']]],
  sch: [{ mod: ['écran LCD I²C', 'شاشة LCD'], f: [['A4', 'SDA', 'g'], ['A5', 'SCL', 'a'], ['5V', 'VCC', 'p'], ['GND', 'GND', 'n']] }], fin: ['L’écran dit bonjour et compte les secondes.', 'تلقي الشاشة التحية وتعدّ الثواني.'],
  a: { t: 'شاشة LCD', i: 'كتابة رسالة وعدّاد على شاشة.', l: ['لهذه الشاشة سطران من 16 خانة. كل خانة تعرض حرفاً أو رقماً.', 'يكفي سلكان للتحدّث معها: ‏SDA ينقل البيانات وSCL يعطي الإيقاع. هذا هو الناقل I²C.', 'في بطاقة Uno، المنفذ SDA هو أيضاً A4، وSCL هو A5.', `${code('setCursor(colonne, ligne)')} تختار مكان الكتابة. نبدأ العدّ من 0.`, 'لكل وحدة I²C عنوان. هذه تجيب على 0x27 وأخرى على 0x3F.'], h: '<p><b>قيم مفيدة:</b> تعمل بـ <bdi dir="ltr">5 V</bdi> وحوالي <bdi dir="ltr">25 mA</bdi> مع الإضاءة الخلفية.</p><p><b>الشاشة فارغة؟</b> أدر البرغي الأزرق الصغير خلف الشاشة: يضبط التباين.</p>' },
  y: [['Débranche le fil jaune (SCL) : l’écran n’entend plus la carte.', 'انزع السلك الأصفر (SCL): لا تسمع الشاشة البطاقة.'], ['Remplace "Bonjour STEM4ALL" par ton prénom.', 'عوّض "Bonjour STEM4ALL" باسمك.'], ['Écris un mot arabe : l’écran ne sait pas. Ses lettres sont gravées dans sa puce, et il n’a que l’alphabet latin.', 'اكتب كلمة عربية: لا تعرفها الشاشة. حروفها محفورة في شريحتها وليس فيها إلا الأبجدية اللاتينية.']],
  px: [
    [4, 'Décrit l’écran : son adresse, 16 colonnes, 2 lignes.', 'يصف الشاشة: عنوانها و16 عموداً وسطرين.'],
    [7, 'Réveille l’écran.', 'يوقظ الشاشة.'],
    [8, 'Allume la lumière du fond.', 'يشعل الإضاءة الخلفية.'],
    [9, 'Première case, première ligne.', 'الخانة الأولى في السطر الأول.'],
    [14, 'La seconde ligne porte le numéro 1.', 'السطر الثاني رقمه 1.'],
    [16, 'millis() compte les millièmes de seconde depuis le départ.', 'millis() تعدّ أجزاء الألف من الثانية منذ البداية.'],
    [17, 'Les espaces effacent les vieux chiffres.', 'المسافات تمحو الأرقام القديمة.']],
  df: [
    ['Fais un compte à rebours de 10 à 0, puis affiche « Partez ! ».', 'اصنع عدّاً تنازلياً من 10 إلى 0 ثم اعرض «Partez !».', 'for (int n = 10; n >= 0; n--) : place le curseur, écris n et deux espaces, puis delay(1000).', 'for (int n = 10; n >= 0; n--): ضع المؤشّر ثم اكتب n ومسافتين ثم delay(1000).'],
    ['Affiche la valeur d’une broche analogique, avec une barre qui grandit.', 'اعرض قيمة منفذ تماثلي مع شريط يكبر.', 'Écris le caractère # autant de fois que map(valeur, 0, 1023, 0, 16).', 'اكتب الرمز # بعدد map(valeur, 0, 1023, 0, 16).']],
  q: [['setCursor(0, 1) place le curseur…', 'setCursor(0, 1) تضع المؤشّر…', [['au début de la première ligne', 'في بداية السطر الأول'], ['au début de la seconde ligne', 'في بداية السطر الثاني'], ['à la fin de l’écran', 'في نهاية الشاشة']], 1], ['Combien de fils de données pour l’I²C ?', 'كم سلك بيانات يلزم لـ I²C؟', ['2', '8', '16'], 0]]
});

fr('M2-A28', 'Horloge RTC', 'Lire l’heure exacte avec un module DS3231.', [
  'La carte Uno oublie l’heure quand on la débranche. Le module RTC a sa pile et continue à compter.', 'RTC veut dire « horloge en temps réel ».', 'Le DS3231 se trompe de quelques minutes par an au maximum.', `La première fois, on règle l’heure avec celle de l’ordinateur : ${code('__DATE__')} et ${code('__TIME__')}.`, 'Il parle en I²C, comme l’écran LCD : SDA et SCL.'],
  '<p><b>Valeurs clés :</b> 3,3 à 5 V, adresse 0x68, pile CR2032 qui tient plusieurs années.</p><p><b>Erreur :</b> ±2 secondes sur un million, soit environ une minute par an.</p>',
`#include <Wire.h>
#include <RTClib.h>

RTC_DS3231 horloge;

void deuxChiffres(int n) {
  if (n < 10) Serial.print('0');
  Serial.print(n);
}

void setup() {
  Serial.begin(9600);
  horloge.begin();
  if (horloge.lostPower()) {
    horloge.adjust(DateTime(F(__DATE__), F(__TIME__)));
  }
}

void loop() {
  DateTime t = horloge.now();
  deuxChiffres(t.hour());
  Serial.print(':');
  deuxChiffres(t.minute());
  Serial.print(':');
  deuxChiffres(t.second());
  Serial.println();
  delay(1000);
}`);
const HEURE = env('mn', 0, 1439, 'h', ['Heure de l’horloge', 'وقت الساعة']);
L('M2-A28', {
  bb: 1, p: { uno: UNO, h: ['rtc', [-0.6, -6.6], {}] }, w: 'uno.5V h.vcc r | uno.GND2 h.gnd k | uno.SDA h.sda g | uno.SCL h.scl y', cd: { uno: 0 }, c: [HEURE],
  et: [['h', ['Horloge DS3231', 'الساعة DS3231'], ['Elle compte le temps, même sans la carte.', 'تعدّ الوقت حتى دون البطاقة.']], ['uno.SDA', ['SDA', 'SDA'], ['Les données : l’heure arrive par ce fil.', 'البيانات: يصل الوقت عبر هذا السلك.']], ['uno.SCL', ['SCL', 'SCL'], ['Le rythme de la conversation.', 'إيقاع المحادثة.']]],
  sch: [{ mod: ['horloge DS3231', 'الساعة DS3231'], f: [['SDA', 'SDA', 'g'], ['SCL', 'SCL', 'a'], ['5V', 'VCC', 'p'], ['GND', 'GND', 'n']] }], fin: ['L’heure s’affiche chaque seconde dans le moniteur.', 'يظهر الوقت كل ثانية في الشاشة.'],
  a: { t: 'ساعة RTC', i: 'قراءة الوقت الدقيق بوحدة DS3231.', l: ['بطاقة Uno تنسى الوقت عند نزعها. أما وحدة RTC فلها بطاريتها وتواصل العدّ.', 'RTC تعني «ساعة الوقت الحقيقي».', 'خطأ DS3231 لا يتجاوز بضع دقائق في السنة.', `في المرّة الأولى نضبط الوقت على وقت الحاسوب: ${code('__DATE__')} و${code('__TIME__')}.`, 'تتحدّث بـ I²C مثل شاشة LCD: ‏SDA وSCL.'], h: '<p><b>قيم مفيدة:</b> من <bdi dir="ltr">3,3</bdi> إلى <bdi dir="ltr">5 V</bdi>، العنوان <bdi dir="ltr">0x68</bdi>، وبطارية CR2032 تدوم عدّة سنوات.</p><p><b>الخطأ:</b> ‏<bdi dir="ltr">±2</bdi> ثانية في المليون، أي حوالي دقيقة في السنة.</p>' },
  y: [['Change l’heure avec le curseur et regarde les aiguilles.', 'غيّر الوقت بالمؤشّر وشاهد العقارب.'], ['Éteins la carte, attends, puis rallume : l’heure a continué.', 'أطفئ البطاقة وانتظر ثم شغّلها: واصل الوقت العدّ.'], ['Remplace delay(1000) par delay(10000) : une ligne toutes les 10 secondes.', 'عوّض delay(1000) بـ delay(10000): سطر كل 10 ثوانٍ.']],
  px: [
    [4, 'Crée l’horloge.', 'ينشئ الساعة.'],
    [6, 'Une fonction à nous : elle écrit 07 au lieu de 7.', 'دالة نصنعها نحن: تكتب 07 عوض 7.'],
    [14, 'La pile a-t-elle été retirée ? Alors on règle l’heure.', 'هل نُزعت البطارية؟ إذن نضبط الوقت.'],
    [15, 'Prend la date et l’heure de l’ordinateur au moment de l’envoi.', 'يأخذ تاريخ الحاسوب ووقته عند الإرسال.'],
    [20, 'Demande l’heure et la range dans t.', 'يطلب الوقت ويضعه في t.'],
    [21, 'Écrit les heures, puis deux points, puis les minutes et les secondes.', 'يكتب الساعات ثم نقطتين ثم الدقائق والثواني.']],
  df: [
    ['Affiche aussi la date : jour, mois, année.', 'اعرض التاريخ أيضاً: اليوم والشهر والسنة.', 't.day(), t.month() et t.year().', 't.day() وt.month() وt.year().'],
    ['Dis « matin », « après-midi » ou « nuit » selon l’heure.', 'اكتب «صباح» أو «مساء» أو «ليل» حسب الوقت.', 'if (t.hour() < 6) … else if (t.hour() < 12) … else …', 'if (t.hour() < 6) … else if (t.hour() < 12) … else …']],
  q: [['À quoi sert la pile du module ?', 'ما دور بطارية الوحدة؟', [['À garder l’heure sans la carte', 'حفظ الوقت دون البطاقة'], ['À alimenter la carte', 'تغذية البطاقة'], ['À éclairer l’écran', 'إضاءة الشاشة']], 0], ['Que renvoie t.minute() ?', 'ماذا تعطي t.minute()؟', [['Un nombre de 0 à 59', 'عدداً من 0 إلى 59'], ['Un nombre de 0 à 1023', 'عدداً من 0 إلى 1023'], ['HIGH ou LOW', 'HIGH أو LOW']], 0]]
});

fr('M2-A29', 'Réveil', 'Un vrai réveil : l’heure à l’écran, et une sonnerie à 7 h 30.', [
  'Deux modules I²C partagent la même ligne : SDA et A4 sont reliées dans la carte, SCL et A5 aussi.', 'Chacun a son adresse : 0x68 pour l’horloge, 0x27 pour l’écran. Ils ne se mélangent pas.', `${code('&&')} veut dire « et » : la bonne heure et la bonne minute.`, 'Le réveil sonne tant que la minute n’a pas changé.', 'On relie tous les GND, sinon les modules ne se comprennent pas.'],
  '<p><b>Matériel :</b> horloge DS3231, écran LCD 16 × 2 I²C, buzzer passif.</p><p><b>Alimentation :</b> l’horloge accepte 3,3 V, ce qui laisse la broche 5V à l’écran.</p>',
`#include <Wire.h>
#include <RTClib.h>
#include <LiquidCrystal_I2C.h>

const int BUZZER = 8;
const int HEURE = 7, MINUTE = 30;   // heure du reveil
RTC_DS3231 horloge;
LiquidCrystal_I2C ecran(0x27, 16, 2);

void deux(int n) {
  if (n < 10) ecran.print('0');
  ecran.print(n);
}

void setup() {
  pinMode(BUZZER, OUTPUT);
  horloge.begin();
  ecran.init();
  ecran.backlight();
}

void loop() {
  DateTime t = horloge.now();
  ecran.setCursor(4, 0);
  deux(t.hour());
  ecran.print(':');
  deux(t.minute());
  ecran.print(':');
  deux(t.second());

  bool sonne = t.hour() == HEURE && t.minute() == MINUTE;
  ecran.setCursor(0, 1);
  ecran.print(sonne ? "    Debout !    " : "Reveil a 07:30  ");
  if (sonne) tone(BUZZER, 880, 150);
  delay(300);
}`);
L('M2-A29', {
  bb: 1, p: { uno: UNO, bb: ['bb', [2.4, -7.5], {}], z: ['buzzer', null, {}], h: ['rtc', [-6.2, -5.4], {}], e: ['lcd', LCD, {}] }, b: { z: 'e13 e10' }, w: 'uno.GND e.gnd k | uno.5V e.vcc r | uno.A4 e.sda g | uno.A5 e.scl y | uno.3V3 h.vcc r | uno.GND3 h.gnd k | uno.SDA h.sda g | uno.SCL h.scl y | uno.D8 bb.a13 o | bb.a10 uno.GND2 k', cd: { uno: 0 }, snd: 1, c: [HEURE],
  et: [['h', ['Horloge', 'الساعة'], ['Elle donne l’heure exacte.', 'تعطي الوقت الدقيق.']], ['e', ['Écran', 'الشاشة'], ['Il montre l’heure et le message.', 'تعرض الوقت والرسالة.']], ['z', ['Buzzer', 'طنّان'], ['Il sonne à 7 h 30.', 'يرنّ على الساعة 7:30.']], ['uno.SDA', ['SDA = A4', 'SDA = A4'], ['La même ligne, sortie à deux endroits de la carte.', 'الخطّ نفسه يخرج في مكانين من البطاقة.']]],
  sch: [{ mod: ['horloge DS3231', 'الساعة DS3231'], f: [['SDA', 'SDA', 'g'], ['SCL', 'SCL', 'a'], ['3.3V', 'VCC', 'p'], ['GND', 'GND', 'n']] }, { mod: ['écran LCD I²C', 'شاشة LCD'], f: [['A4', 'SDA', 'g'], ['A5', 'SCL', 'a'], ['5V', 'VCC', 'p'], ['GND', 'GND', 'n']] }, { de: '8', el: ['bz'], a: 'GND' }], e: { mn: 449 }, fin: ['Il est 7 h 29. Attends une minute, ou avance l’heure avec le curseur.', 'الساعة 7:29. انتظر دقيقة أو قدّم الوقت بالمؤشّر.'],
  a: { t: 'منبّه', i: 'منبّه حقيقي: الوقت على الشاشة، ورنين على الساعة 7:30.', l: ['وحدتا I²C تتقاسمان الخطّ نفسه: ‏SDA وA4 موصولان داخل البطاقة، وSCL وA5 كذلك.', 'لكل واحدة عنوانها: ‏0x68 للساعة و0x27 للشاشة. لا تختلطان.', `${code('&amp;&amp;')} تعني «و»: الساعة الصحيحة والدقيقة الصحيحة.`, 'يرنّ المنبّه ما دامت الدقيقة لم تتغيّر.', 'نصل كل منافذ GND ببعضها وإلا لا تتفاهم الوحدات.'], h: '<p><b>القطع:</b> ساعة DS3231، شاشة LCD ‏<bdi dir="ltr">16 × 2</bdi> بـ I²C، وطنّان سلبي.</p><p><b>التغذية:</b> تقبل الساعة <bdi dir="ltr">3,3 V</bdi>، فيبقى المنفذ 5V للشاشة.</p>' },
  y: [['Active le son et mets l’heure à 7 h 30 : le réveil sonne.', 'شغّل الصوت واضبط الوقت على 7:30: يرنّ المنبّه.'], ['Débranche le fil vert de l’horloge : l’heure n’arrive plus.', 'انزع السلك الأخضر للساعة: لا يصل الوقت.'], ['Dans le code, mets HEURE à 8 et MINUTE à 15.', 'في البرنامج اجعل HEURE ‏8 وMINUTE ‏15.']],
  px: [
    [6, 'L’heure du réveil. Change ces deux nombres pour ton heure à toi.', 'وقت المنبّه. غيّر هذين العددين إلى وقتك.'],
    [10, 'Écrit un nombre sur deux chiffres : 07 au lieu de 7.', 'يكتب العدد برقمين: 07 عوض 7.'],
    [23, 'Demande l’heure à l’horloge.', 'يطلب الوقت من الساعة.'],
    [24, 'Colonne 4 : l’heure est au milieu de l’écran.', 'العمود 4: الوقت في وسط الشاشة.'],
    [31, 'sonne est vrai seulement si l’heure et la minute sont les bonnes.', 'sonne صحيح فقط إذا كانت الساعة والدقيقة صحيحتين.'],
    [33, 'Choisit un message selon sonne.', 'يختار رسالة حسب sonne.'],
    [34, 'Un bip court à chaque tour, pendant toute la minute.', 'رنّة قصيرة في كل دورة طوال الدقيقة.']],
  df: [
    ['Ajoute un second réveil, à 13 h 00.', 'أضف منبّهاً ثانياً على الساعة 13:00.', '|| veut dire « ou » : sonne est vrai pour 7 h 30 ou pour 13 h 00.', '|| تعني «أو»: ‏sonne صحيح على 7:30 أو على 13:00.'],
    ['Le réveil sonne de plus en plus aigu.', 'يصبح رنين المنبّه أحدّ شيئاً فشيئاً.', 'La fréquence peut suivre les secondes : tone(BUZZER, 600 + t.second() * 10, 150).', 'يمكن للتردّد أن يتبع الثواني: tone(BUZZER, 600 + t.second() * 10, 150).']],
  q: [['Comment la carte distingue-t-elle l’horloge et l’écran ?', 'كيف تميّز البطاقة بين الساعة والشاشة؟', [['Par leur adresse', 'بعنوانهما'], ['Par la couleur des fils', 'بلون الأسلاك'], ['Elle ne peut pas', 'لا تستطيع']], 0], ['Le réveil sonne pendant…', 'يرنّ المنبّه مدّة…', [['une minute', 'دقيقة'], ['une seconde', 'ثانية'], ['une heure', 'ساعة']], 0]]
});

fr('M2-A30', 'Badge RFID', 'Ouvrir une serrure avec un badge.', [
  'Le badge n’a pas de pile. Le lecteur lui envoie de l’énergie par les ondes, et le badge répond son numéro.', 'Ce numéro s’appelle l’UID. Ici, le bon badge répond 4A 1B 7C 22.', 'Le lecteur se branche sur 3.3V. Le 5V l’abîme.', 'Il parle en SPI : quatre fils, sur les broches 10 à 13.', 'Une serrure sérieuse ne compare pas seulement l’UID, car il se copie. C’est un bon début pour apprendre.'],
  '<p><b>Valeurs clés :</b> 13,56 MHz, portée de 2 à 5 cm, alimentation 3,3 V.</p><p><b>Bibliothèque :</b> MFRC522.</p>',
`#include <SPI.h>
#include <MFRC522.h>
#include <Servo.h>

MFRC522 lecteur(10, 9);   // broches SDA et RST
Servo serrure;
const byte BON_BADGE[] = {0x4A, 0x1B, 0x7C, 0x22};

void setup() {
  Serial.begin(9600);
  SPI.begin();
  lecteur.PCD_Init();
  serrure.attach(6);
  serrure.write(0);       // porte fermee
}

void loop() {
  if (!lecteur.PICC_IsNewCardPresent()) return;
  if (!lecteur.PICC_ReadCardSerial()) return;

  bool ok = true;
  for (int i = 0; i < 4; i++) {
    Serial.print(lecteur.uid.uidByte[i], HEX);
    Serial.print(' ');
    if (lecteur.uid.uidByte[i] != BON_BADGE[i]) ok = false;
  }
  Serial.println(ok ? "ouvert" : "refuse");

  if (ok) {
    serrure.write(90);    // porte ouverte
    delay(3000);
    serrure.write(0);
  }
  lecteur.PICC_HaltA();
}`);
L('M2-A30', {
  bb: 1, p: { uno: UNO, k: ['rfid', [0.4, -8.9], {}], s: ['servo', [9.6, -3.6], { k: 'porte' }] }, w: 'uno.D10 k.sda b | uno.D13 k.sck y | uno.D11 k.mosi g | uno.D12 k.miso o | uno.GND2 k.gnd k | uno.D9 k.rst w | uno.3V3 k.vcc r | uno.5V s.vcc r | uno.GND s.gnd n | uno.D6 s.sig o', cd: { uno: 0 },
  c: [{ k: 'opt', env: 'badge', v: [[0, ['Aucun', 'لا شيء']], [1, ['Badge bleu', 'الشارة الزرقاء']], [2, ['Carte blanche', 'البطاقة البيضاء']]], l: ['Présenter un badge', 'قرّب شارة'] }],
  et: [['k', ['Lecteur RC522', 'القارئ RC522'], ['Ses ondes donnent de l’énergie au badge, qui répond son numéro.', 'موجاته تعطي الطاقة للشارة فتجيب برقمها.']], ['s', ['Serrure', 'القفل'], ['Un servo : 0 degré fermé, 90 degrés ouvert.', 'سيرفو: ‏0 درجة مغلق و90 درجة مفتوح.']], ['uno.3V3', ['3.3V', '3.3V'], ['Obligatoire pour ce lecteur. Jamais 5V.', 'ضروري لهذا القارئ. أبداً 5V.']], ['uno.D13', ['Broches 10 à 13', 'المنافذ من 10 إلى 13'], ['Les quatre fils du bus SPI.', 'أسلاك ناقل SPI الأربعة.']]],
  sch: [{ mod: ['lecteur RC522', 'القارئ RC522'], f: [['10', 'SDA', 'b'], ['13', 'SCK', 'a'], ['11', 'MOSI', 'g'], ['12', 'MISO', 'u'], ['9', 'RST', 'a'], ['3.3V', '3.3V', 'p'], ['GND', 'GND', 'n']] }, { mod: ['servo SG90', 'سيرفو SG90'], s: 'M', f: [['6', ['signal', 'إشارة'], 'a'], ['5V', '+', 'p'], ['GND', '−', 'n']] }], fin: ['Approche le badge bleu : la serrure s’ouvre trois secondes.', 'قرّب الشارة الزرقاء: ينفتح القفل ثلاث ثوانٍ.'],
  a: { t: 'شارة RFID', i: 'فتح قفل بشارة.', l: ['ليس للشارة بطارية. يرسل إليها القارئ الطاقة بالموجات فتجيب برقمها.', 'هذا الرقم اسمه UID. هنا تجيب الشارة الصحيحة 4A 1B 7C 22.', 'يُوصل القارئ بـ 3.3V. أما 5V فيتلفه.', 'يتحدّث بـ SPI: أربعة أسلاك على المنافذ من 10 إلى 13.', 'القفل الجدّي لا يكتفي بمقارنة UID لأنه يُنسخ. لكنه بداية جيّدة للتعلّم.'], h: '<p><b>قيم مفيدة:</b> ‏<bdi dir="ltr">13,56 MHz</bdi>، المدى من 2 إلى <bdi dir="ltr">5 cm</bdi>، والتغذية <bdi dir="ltr">3,3 V</bdi>.</p><p><b>المكتبة:</b> MFRC522.</p>' },
  y: [['Présente le badge bleu, puis la carte blanche. Compare les numéros.', 'قرّب الشارة الزرقاء ثم البطاقة البيضاء. قارن الرقمين.'], ['Dans le code, remplace BON_BADGE par le numéro de la carte blanche.', 'في البرنامج عوّض BON_BADGE برقم البطاقة البيضاء.']],
  px: [
    [5, 'Le lecteur est sur les broches 10 (SDA) et 9 (RST).', 'القارئ على المنفذين 10 (SDA) و9 (RST).'],
    [7, 'Le numéro du bon badge, en quatre morceaux. 0x veut dire « écrit en base 16 ».', 'رقم الشارة الصحيحة في أربعة أجزاء. ‏0x تعني «مكتوب بالأساس 16».'],
    [18, 'Pas de badge ? On recommence loop() tout de suite.', 'لا توجد شارة؟ نعيد loop() فوراً.'],
    [21, 'On suppose que le badge est bon.', 'نفترض أن الشارة صحيحة.'],
    [25, 'Un seul morceau différent, et le badge est refusé.', 'يكفي جزء واحد مختلف لتُرفض الشارة.'],
    [29, 'Bon badge : la serrure tourne.', 'شارة صحيحة: يدور القفل.'],
    [30, 'Elle reste ouverte trois secondes, puis se referme.', 'يبقى مفتوحاً ثلاث ثوانٍ ثم ينغلق.'],
    [34, 'Dit au badge que la lecture est finie.', 'يخبر الشارة أن القراءة انتهت.']],
  df: [
    ['Allume une LED verte pour « ouvert », une rouge pour « refusé ».', 'أشعل مصباحاً أخضر لـ «مفتوح» وأحمر لـ «مرفوض».', 'Broches libres : 7 et 8. Dans if (ok), allume la verte ; dans else, la rouge.', 'منفذان حرّان: 7 و8. داخل if (ok) أشعل الأخضر، وداخل else الأحمر.'],
    ['Après trois badges refusés, bloque tout pendant 10 secondes.', 'بعد ثلاث شارات مرفوضة أوقف كل شيء مدّة 10 ثوانٍ.', 'Compte les refus dans une variable. À 3 : delay(10000), puis remets-la à 0.', 'احسب الرفض في متغيّر. عند 3: ‏delay(10000) ثم أعده إلى 0.']],
  q: [['Sur quelle broche alimente-t-on le lecteur RC522 ?', 'بأي منفذ نغذّي القارئ RC522؟', ['5V', '3.3V', 'VIN'], 1], ['D’où vient l’énergie du badge ?', 'من أين تأتي طاقة الشارة؟', [['Des ondes du lecteur', 'من موجات القارئ'], ['D’une pile', 'من بطارية'], ['De la main', 'من اليد']], 0]]
});

L('M2-A14', {
  bb: 1, p: { uno: UNO, bb: BB, o: ['oled', null, {}], h: ['soil', [9.2, -2.2], {}] }, b: { o: 'e12 e13 e14 e15' }, w: 'bb.a12 uno.GND2 k | bb.a13 uno.3V3 r | bb.a14 uno.SCL b | bb.a15 uno.SDA g | h.vcc uno.5V r | h.gnd uno.GND k | h.out uno.A0 y', cd: { uno: 0 }, c: [env('water', 0, 100, '%', ['Eau dans la terre', 'الماء في التربة'])], r: ['V uno.A0 uno.GND'],
  et: [['h', ['Plante et capteur', 'النبتة والحسّاس'], ['Le capteur mesure l’eau de la terre.', 'يقيس الحسّاس ماء التربة.']], ['o', ['Écran OLED', 'شاشة OLED'], ['Il montre l’humidité et l’humeur de la plante.', 'تعرض الرطوبة ومزاج النبتة.']], ['uno.A0', ['Broche A0', 'المنفذ A0'], ['La mesure baisse quand la terre est humide.', 'ينخفض القياس عندما تكون التربة رطبة.']], ['uno.3V3', ['3.3V', '3.3V'], ['Il alimente l’écran.', 'يغذّي الشاشة.']]],
  sch: [{ mod: ['écran OLED', 'شاشة OLED'], f: [['SDA', 'SDA', 'g'], ['SCL', 'SCL', 'b'], ['3.3V', 'VCC', 'p'], ['GND', 'GND', 'n']] }, { mod: ['capteur de sol', 'حسّاس التربة'], f: [['A0', 'OUT', 'a'], ['5V', 'VCC', 'p'], ['GND', 'GND', 'n']] }], fin: ['Arrose la plante avec le curseur : elle te répond.', 'اسق النبتة بالمؤشّر: تجيبك.'],
  a: { t: 'نبتة متّصلة', i: 'عرض رطوبة التربة و«مزاج» النبتة على شاشة OLED.', l: ['الحسّاس السعوي لا يحتوي على معدن مكشوف في التربة فلا يصدأ.', '<b>ينخفض</b> القياس عندما تكون التربة رطبة (حوالي 520 في الهواء و260 في الماء).', '<code dir="ltr">map()</code> تحوّل القيمتين إلى 0–100 %، و<code dir="ltr">constrain()</code> تبقي النتيجة في المجال.', 'شاشة OLED تعمل بـ I²C على العنوان 0x3C: نرسم في الذاكرة ثم ترسل <code dir="ltr">display()</code> الصورة.', '<code dir="ltr">if / else if / else</code> تختار إحدى الرسائل الثلاث.'], h: '<p><b>القطع:</b> حسّاس رطوبة سعوي v1.2 وشاشة OLED ‏<bdi dir="ltr">128 × 64</bdi>.</p><p><b>المكتبتان:</b> Adafruit SSD1306 وAdafruit GFX.</p>' },
  y: [['Assèche la terre, puis arrose : l’écran change de message.', 'جفّف التربة ثم اسقها: تتغيّر رسالة الشاشة.'], ['Écris ton propre message à la place de « Ca va :) ».', 'اكتب رسالتك مكان «Ca va :)».']],
  px: [
    [6, 'Ce que lit le capteur dans l’air. Mesure-le avec ton capteur.', 'ما يقرؤه الحسّاس في الهواء. قِسه بحسّاسك.'],
    [7, 'Ce qu’il lit dans un verre d’eau.', 'ما يقرؤه في كأس ماء.'],
    [9, 'Un écran de 128 points sur 64.', 'شاشة من 128 نقطة في 64.'],
    [18, 'Lit le capteur, change d’échelle vers 0 à 100, et reste entre ces deux bornes.', 'يقرأ الحسّاس ويغيّر السلّم إلى 0–100 ويبقى بين هذين الحدّين.'],
    [21, 'Efface le dessin en mémoire.', 'يمحو الرسم في الذاكرة.'],
    [27, 'Remplit la barre selon l’humidité.', 'يملأ الشريط حسب الرطوبة.'],
    [31, 'Choisit l’un des trois messages.', 'يختار إحدى الرسائل الثلاث.'],
    [34, 'Envoie le dessin à l’écran. Sans cette ligne, rien n’apparaît.', 'يرسل الرسم إلى الشاشة. بدون هذا السطر لا يظهر شيء.']],
  df: [
    ['Allume la LED « L » quand la plante a soif.', 'أشعل المصباح «L» عندما تعطش النبتة.', 'digitalWrite(LED_BUILTIN, humidite < SOIF).', 'digitalWrite(LED_BUILTIN, humidite < SOIF).'],
    ['Dessine un visage : content ou triste.', 'ارسم وجهاً: مسروراً أو حزيناً.', 'ecran.drawCircle(100, 48, 14, SSD1306_WHITE), puis deux petits cercles pour les yeux.', 'ecran.drawCircle(100, 48, 14, SSD1306_WHITE) ثم دائرتان صغيرتان للعينين.']],
  q: [['Quand la terre est humide, la mesure…', 'عندما تكون التربة رطبة فإن القياس…', [['monte', 'يرتفع'], ['baisse', 'ينخفض']], 1], ['L’image apparaît à l’écran après…', 'تظهر الصورة على الشاشة بعد…', ['display()', 'clearDisplay()', 'setCursor()'], 0]]
});

/* ordre des activités : six parties de cinq, chacune finit par quelque chose qui marche.
   Le code M2-Axx reste celui de la fiche ; le numéro affiché est la place dans le module. */
HUB.parts = HUB.parts || {};
HUB.parts.M2 = [
  { t: ['Carte et plaque', 'البطاقة واللوحة'], d: ['Connaître la carte, l’alimenter sans danger, envoyer un programme, monter sans soudure.', 'التعرّف على البطاقة وتغذيتها بأمان وإرسال برنامج والتركيب دون لحام.'], a: ['M2-A01', 'M2-A16', 'M2-A17', 'M2-A18', 'M2-A19'] },
  { t: ['Lumière', 'الضوء'], d: ['Une LED, puis trois, puis toutes les couleurs, puis huit avec trois fils.', 'مصباح LED ثم ثلاثة ثم كل الألوان ثم ثمانية بثلاثة أسلاك.'], a: ['M2-A02', 'M2-A20', 'M2-A21', 'M2-A05', 'M2-A22'] },
  { t: ['Boutons et sons', 'الأزرار والأصوات'], d: ['Appuyer, tourner, jouer une note. À la fin, un piano et une télécommande.', 'اضغط ودوّر واعزف نغمة. وفي النهاية بيانو وجهاز تحكّم.'], a: ['M2-A03', 'M2-A04', 'M2-A08', 'M2-A09', 'M2-A23'] },
  { t: ['Moteurs', 'المحرّكات'], d: ['Un bras, un ventilateur, une roue et une ampoule obéissent à ton programme.', 'ذراع ومروحة وعجلة ومصباح تطيع برنامجك.'], a: ['M2-A12', 'M2-A25', 'M2-A10', 'M2-A13', 'M2-A26'] },
  { t: ['Capteurs', 'الحسّاسات'], d: ['La carte sent la lumière, la distance, la chaleur, le mouvement et la force.', 'تحسّ البطاقة بالضوء والمسافة والحرارة والحركة والقوّة.'], a: ['M2-A06', 'M2-A07', 'M2-A24', 'M2-A11', 'M2-A15'] },
  { t: ['Temps et projets', 'الوقت والمشاريع'], d: ['Un écran, une horloge, un réveil, un badge et une plante qui parle.', 'شاشة وساعة ومنبّه وشارة ونبتة تتكلّم.'], a: ['M2-A27', 'M2-A28', 'M2-A29', 'M2-A30', 'M2-A14'] }
];
{ const o = HUB.parts.M2.flatMap(p => p.a); HUB.order = HUB.order.filter(i => !o.includes(i)).concat(o); }
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

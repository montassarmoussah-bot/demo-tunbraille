/* Hub STEM4ALL · module 5 · Rover NOQTA : le construire, puis le conduire · contenus du projet (dossier SignoBot L3, parcours 5)
   rv : 'find' (trouver les pièces) · 'build' (monter) · 'wire' (câbler) · 'drive' (arène)
   do : gestes [pièce, texte fr, texte ar] · have : pièces déjà montées · ask : broches à brancher [broche, fils, fr, ar]
   ar : arène { start, obs, flags } · goal(W, S, lab) : mission, renvoie [réussie, avancement 0-1]
   flow : déroulement du programme [extrait de ligne, fr, ar] · f : fiche française { t, i, l, c } · le reste : voir m1.js */
(function (root) {
const HUB = root.HUB, FI = root.HUB_FICHES = root.HUB_FICHES || {}, PI = Math.PI;
const L = (id, o) => { HUB.lesson(id, o); FI[id] = { t: o.f.t, i: o.f.i, l: o.f.l, h: o.f.h || '', c: (o.f.c || []).map(c => ({ n: '', py: false, c })) }; };

/* pièces du rover : nom, rôle, famille de pièce (kind) */
HUB.ROV = {
  base: ['Châssis', 'الهيكل', 'Le plateau qui porte tout.', 'اللوحة التي تحمل كل شيء.', 'base'],
  g: ['Moteur gauche', 'المحرّك الأيسر', 'Un motoréducteur : il tourne lentement, mais avec force.', 'محرّك بمخفّض: يدور ببطء لكن بقوّة.', 'mot'],
  h: ['Moteur droit', 'المحرّك الأيمن', 'Le jumeau du moteur gauche.', 'توأم المحرّك الأيسر.', 'mot'],
  wl: ['Roue gauche', 'العجلة اليسرى', 'S’emboîte sur l’axe du moteur gauche.', 'تركّب على محور المحرّك الأيسر.', 'whe'],
  wr: ['Roue droite', 'العجلة اليمنى', 'S’emboîte sur l’axe du moteur droit.', 'تركّب على محور المحرّك الأيمن.', 'whe'],
  ca: ['Roulette', 'العجلة الصغيرة', 'Porte l’arrière et roule dans tous les sens.', 'تحمل الخلف وتدور في كل الاتجاهات.', 'ca'],
  n: ['Arduino Uno', 'Arduino Uno', 'Le cerveau : elle exécute le programme.', 'الدماغ: تنفّذ البرنامج.', 'n'],
  d: ['Pilote L9110S', 'مشغّل L9110S', 'Donne aux moteurs le courant de la batterie, dans les deux sens.', 'يعطي المحرّكين تيار البطارية في الاتجاهين.', 'd'],
  u: ['Capteur à ultrasons', 'حسّاس فوق صوتي', 'Les « yeux », à l’avant : il mesure la distance.', '«العينان» في الأمام: يقيس المسافة.', 'u'],
  l: ['Phares', 'المصابيح الأمامية', 'Deux LED blanches à l’avant.', 'مصباحا LED أبيضان في الأمام.', 'l'],
  z: ['Klaxon', 'البوق', 'Un buzzer qui annonce les mouvements.', 'طنّان يعلن الحركات.', 'z'],
  b: ['Module Bluetooth', 'وحدة Bluetooth', 'Reçoit les ordres de la tablette.', 'تستقبل أوامر اللوحة.', 'b'],
  bat: ['Batterie', 'البطارية', 'Quatre piles AA, soit 6 V.', 'أربع بطاريات AA، أي 6 V.', 'bat'],
  s: ['Interrupteur', 'القاطع', 'Coupe le + de la batterie.', 'يقطع + البطارية.', 's']
};
const P = { n: ['uno', [0, 0], { bat: 1 }], d: ['l9110d', [0, 0], {}], g: ['motor', [0, 0], { lag: 14, rate: 13, tag: ['Gauche', 'يسار'] }], h: ['motor', [0, 0], { lag: 14, rate: 13, tag: ['Droit', 'يمين'] }], u: ['sonar', [0, 0], { arena: 1 }], l: ['ledmod', [0, 0], { c: 'white', tag: ['Phares', 'المصابيح'] }], z: ['buzzer', [0, 0], {}], b: ['bt', [0, 0], {}], bat: ['battery', [0, 0], { v: 6, n: 4 }], s: ['switch', [0, 0], { on: 1 }] };
const W = 'bat.+ s.a r | s.b n.VIN r | s.b d.vcc r | bat.- n.GND k | d.gnd n.GND k | d.ma1 g.+ o | d.ma2 g.- w | d.mb1 h.+ o | d.mb2 h.- w | n.D5 d.aia y | n.D6 d.aib y | n.D9 d.bia g | n.D10 d.bib g | n.5V u.vcc r | n.GND2 u.gnd k | n.D7 u.trig b | u.echo n.D8 p | n.D4 l.sig w | l.gnd n.GND2 k | n.D3 z.+ o | z.- n.GND2 k | n.5V b.vcc r | b.gnd n.GND2 k | b.tx n.D11 g | n.D12 b.rx b';
const DRIVE = { rv: 'drive', p: P, w: W, cd: { n: 0 }, snd: 1 };

/* morceaux de programme communs, comme dans les fiches du rover */
const MOT = `void cote(int av, int ar, int v) {      // v de -255 à 255
  if (v >= 0) { analogWrite(av, v); analogWrite(ar, 0); }
  else        { analogWrite(av, 0); analogWrite(ar, -v); }
}
void rouler(int g, int d) { cote(G_AV, G_AR, g); cote(D_AV, D_AR, d); }
`;
const PINS = 'const int G_AV = 5, G_AR = 6, D_AV = 9, D_AR = 10, KLAXON = 3';
const DIST = `
long distanceCm() {
  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 30000);
  return us == 0 ? 400 : us / 58;
}
`;

L('M5-A01', {
  rv: 'find', ask: [['u', 'Trouve l’avant : touche le capteur à ultrasons.', 'ابحث عن الأمام: المس الحسّاس فوق الصوتي.'], ['ca', 'Trouve l’arrière : touche la roulette.', 'ابحث عن الخلف: المس العجلة الصغيرة.'], ['wl', 'Touche la roue gauche. Le rover regarde devant lui, comme toi.', 'المس العجلة اليسرى. العربة تنظر إلى الأمام مثلك.'], ['wr', 'Touche la roue droite.', 'المس العجلة اليمنى.'], ['n', 'Touche le cerveau : l’Arduino Uno.', 'المس الدماغ: Arduino Uno.'], ['d', 'Touche le pilote des moteurs.', 'المس مشغّل المحرّكين.'], ['b', 'Touche le module Bluetooth.', 'المس وحدة Bluetooth.'], ['s', 'Touche l’interrupteur de la batterie.', 'المس قاطع البطارية.']],
  f: { t: 'Découvrir le rover', i: 'Explorer le rover et nommer ses parties.', l: ['L’avant porte les « yeux », c’est-à-dire le capteur à ultrasons.', 'L’arrière repose sur une roulette qui suit le mouvement.', 'Les deux roues ont chacune leur moteur. « Gauche » et « droit » sont écrits en braille.', 'L’interrupteur coupe la batterie : il reste sur arrêt tant qu’on monte ou qu’on câble.'] },
  a: { t: 'اكتشاف العربة', i: 'استكشاف العربة وتسمية أجزائها.', l: ['في الأمام «العينان»، أي الحسّاس فوق الصوتي.', 'يستند الخلف على عجلة صغيرة تتبع الحركة.', 'لكل عجلة محرّكها. كلمتا «gauche» و«droit» مكتوبتان بالبراي.', 'القاطع يقطع البطارية: يبقى مطفأً أثناء التركيب والتوصيل.'] },
  y: [['Fais tourner la vue et regarde le rover par-dessous.', 'أدر المنظر وانظر إلى العربة من الأسفل.'], ['Nomme chaque pièce avant de la toucher.', 'سمِّ كل قطعة قبل أن تلمسها.']],
  q: [['Où est le capteur à ultrasons ?', 'أين يوجد الحسّاس فوق الصوتي؟', [['À l’avant', 'في الأمام'], ['À l’arrière', 'في الخلف'], ['Sous le châssis', 'تحت الهيكل']], 0], ['Combien de roues ont un moteur ?', 'كم عجلة لها محرّك؟', ['1', '2', '4'], 1]]
});

L('M5-A02', {
  rv: 'build', flip: 1, have: ['base'], more: ['d', 'z'], do: [['g', 'Retourne le châssis. Pose le premier moteur du côté gauche, axe vers l’extérieur.', 'اقلب الهيكل. ضع المحرّك الأول في الجهة اليسرى، محوره نحو الخارج.'], ['h', 'Pose le second moteur du côté droit, en miroir du premier.', 'ضع المحرّك الثاني في الجهة اليمنى، معاكساً للأول.'], ['wl', 'Enfonce une roue sur l’axe gauche. Les méplats de l’axe entrent dans le moyeu.', 'أدخل عجلة في المحور الأيسر. الجانبان المسطّحان للمحور يدخلان في المركز.'], ['wr', 'Enfonce l’autre roue sur l’axe droit.', 'أدخل العجلة الأخرى في المحور الأيمن.'], ['ca', 'Visse la roulette à l’arrière. Le rover tient sur trois points.', 'ثبّت العجلة الصغيرة في الخلف. ترتكز العربة على ثلاث نقاط.']],
  f: { t: 'Moteurs et roues', i: 'Donner au rover de quoi rouler.', l: ['Un motoréducteur tourne moins vite qu’un moteur nu, mais il pousse plus fort.', 'Deux roues motrices suffisent : on tourne en leur donnant des vitesses différentes.', 'Trois points d’appui ne sont jamais bancals.', 'Les moteurs sont en miroir : pour avancer, l’un tourne dans un sens et l’autre dans l’autre. Le câblage en tient compte.'], h: '<h4>Outils</h4><ul><li>Petit tournevis cruciforme</li><li>Deux vis M3 × 30 et leurs écrous par moteur</li></ul>' },
  a: { t: 'المحرّكان والعجلتان', i: 'إعطاء العربة ما تسير به.', l: ['المحرّك ذو المخفّض أبطأ من المحرّك العادي لكنه يدفع بقوّة أكبر.', 'عجلتان بمحرّكين تكفيان: ننعطف بإعطائهما سرعتين مختلفتين.', 'ثلاث نقاط ارتكاز لا تتأرجح أبداً.', 'المحرّكان متعاكسان: للتقدّم يدور كلّ منهما في اتجاه. التوصيل يأخذ ذلك في الحساب.'] },
  y: [['Regarde la roulette : elle n’a pas de moteur.', 'انظر إلى العجلة الصغيرة: ليس لها محرّك.'], ['Imagine le rover avec une seule roue motrice. Où irait-il ?', 'تخيّل العربة بعجلة واحدة ذات محرّك. إلى أين ستذهب؟']],
  q: [['À quoi sert le réducteur du moteur ?', 'ما دور مخفّض المحرّك؟', [['Tourner moins vite, avec plus de force', 'الدوران أبطأ بقوّة أكبر'], ['Faire de la lumière', 'إعطاء الضوء'], ['Mesurer la distance', 'قياس المسافة']], 0], ['Sur combien de points le rover s’appuie-t-il ?', 'على كم نقطة ترتكز العربة؟', ['2', '3', '4'], 1]]
});

L('M5-A03', {
  rv: 'build', have: ['base', 'g', 'h', 'wl', 'wr', 'ca'], more: ['bat', 'u'], do: [['n', 'Pose l’Arduino Uno au centre, prise USB vers la gauche : on pourra la programmer sans rien démonter.', 'ضع بطاقة Arduino Uno في الوسط، منفذ USB نحو اليسار: يمكن برمجتها دون تفكيك.'], ['d', 'Fixe le pilote L9110S derrière la carte Uno, du côté gauche. Ses bornes regardent les moteurs.', 'ثبّت المشغّل L9110S خلف بطاقة Uno في الجهة اليسرى. أطرافه نحو المحرّكين.']],
  f: { t: 'Le cerveau et le pilote', i: 'Installer la carte qui décide et le module qui donne la puissance.', l: ['Une broche de l’Uno fournit 20 à 40 mA. Un moteur en demande plusieurs centaines.', 'Le pilote L9110S contient deux ponts en H, un par moteur.', 'L’Uno envoie l’ordre, le pilote laisse passer le courant de la batterie.', 'On place la carte au centre : les fils restent courts.'] },
  a: { t: 'الدماغ والمشغّل', i: 'تركيب البطاقة التي تقرّر والوحدة التي تعطي القدرة.', l: ['منفذ Uno يعطي من 20 إلى 40 mA، والمحرّك يحتاج إلى مئات منها.', 'يحتوي المشغّل L9110S على جسرَي H، واحد لكل محرّك.', 'ترسل Uno الأمر، والمشغّل يمرّر تيار البطارية.', 'نضع البطاقة في الوسط: تبقى الأسلاك قصيرة.'] },
  y: [['Compare avec l’activité « Une roue motrice » du module ESP32 : c’est le même pilote.', 'قارن مع نشاط «عجلة محرّكة» في وحدة ESP32: إنه المشغّل نفسه.']],
  q: [['Pourquoi ne pas brancher les moteurs directement sur l’Uno ?', 'لماذا لا نوصل المحرّكين مباشرة بـ Uno؟', [['Ils demandent trop de courant', 'يحتاجان إلى تيار كبير'], ['Ils sont trop lourds', 'هما ثقيلان جداً']], 0], ['Combien de moteurs le L9110S peut-il commander ?', 'كم محرّكاً يتحكّم فيه L9110S؟', ['1', '2', '4'], 1]]
});

L('M5-A04', {
  rv: 'build', have: ['base', 'g', 'h', 'wl', 'wr', 'ca', 'n', 'd'], more: ['bat', 's'], do: [['u', 'Monte le capteur à ultrasons debout à l’avant, les deux yeux vers la route.', 'ركّب الحسّاس فوق الصوتي واقفاً في الأمام، والعينان نحو الطريق.'], ['l', 'Glisse les phares dans les coins avant.', 'أدخل المصباحين في الركنين الأماميين.'], ['z', 'Colle le klaxon à droite, derrière le capteur.', 'ألصق البوق في اليمين خلف الحسّاس.'], ['b', 'Fixe le module Bluetooth à droite du pilote, loin des moteurs : sa radio sera moins gênée.', 'ثبّت وحدة Bluetooth على يمين المشغّل، بعيداً عن المحرّكين: يقلّ التشويش على إشارتها.']],
  f: { t: 'Les sens et les signaux', i: 'Donner au rover des yeux, une voix et une oreille.', l: ['Le capteur à ultrasons est une <b>entrée</b> : il informe la carte.', 'Les phares et le klaxon sont des <b>sorties</b> : la carte les commande.', 'Le Bluetooth fait les deux : il reçoit des ordres et renvoie une réponse.', 'Le klaxon aide une personne qui ne voit pas le rover à savoir ce qu’il fait.'] },
  a: { t: 'الحواسّ والإشارات', i: 'إعطاء العربة عينين وصوتاً وأذناً.', l: ['الحسّاس فوق الصوتي <b>دخل</b>: يخبر البطاقة.', 'المصابيح والبوق <b>مخارج</b>: تتحكّم فيها البطاقة.', 'Bluetooth يقوم بالاثنين: يستقبل الأوامر ويرسل الجواب.', 'يساعد البوق من لا يرى العربة على معرفة ما تفعله.'] },
  y: [['Classe les quatre pièces : entrée, sortie, ou les deux ?', 'صنّف القطع الأربع: دخل أم خرج أم الاثنان؟']],
  q: [['Le capteur à ultrasons est…', 'الحسّاس فوق الصوتي…', [['une entrée', 'دخل'], ['une sortie', 'خرج']], 0], ['Quelle pièce envoie et reçoit ?', 'أي قطعة ترسل وتستقبل؟', [['Les phares', 'المصابيح'], ['Le Bluetooth', 'Bluetooth'], ['Le klaxon', 'البوق']], 1]]
});

L('M5-A05', {
  rv: 'build', have: ['base', 'g', 'h', 'wl', 'wr', 'ca', 'n', 'd', 'u', 'l', 'z', 'b'], more: [], do: [['bat', 'Pose le boîtier de piles à l’arrière, au-dessus de la roulette. Son poids aide les roues à accrocher.', 'ضع علبة البطاريات في الخلف فوق العجلة الصغيرة. وزنها يساعد العجلتين على التماسك.'], ['s', 'Fixe l’interrupteur à droite des piles, sur ARRÊT.', 'ثبّت القاطع على يمين البطاريات، في وضع الإيقاف.']],
  f: { t: 'L’énergie', i: 'Alimenter le rover, sans danger.', l: ['Quatre piles AA en série donnent 4 × 1,5 = 6 V.', 'Le 6 V va au pilote, et à la broche VIN de l’Uno, qui fabrique son 5 V.', 'L’interrupteur se place sur le fil + : sur arrêt, tout est coupé.', 'Avec des accus 18650, on prend toujours des modèles <b>protégés</b>.'], h: '<h4>Sécurité</h4><ul><li>Vérifier le sens de chaque pile : + avec +.</li><li>Ne jamais relier directement le + et le −.</li><li>Retirer les piles quand le rover est rangé.</li></ul>' },
  a: { t: 'الطاقة', i: 'تغذية العربة دون خطر.', l: ['أربع بطاريات AA على التوالي تعطي 4 × 1,5 = 6 V.', 'يذهب 6 V إلى المشغّل وإلى منفذ VIN في Uno التي تصنع منه 5 V.', 'يوضع القاطع على سلك +: في وضع الإيقاف ينقطع كل شيء.', 'مع بطاريات 18650 نختار دائماً النوع <b>المحميّ</b>.', 'تثبّت من اتجاه كل بطارية، ولا تصل أبداً + بـ − مباشرة.'] },
  y: [['Calcule la tension avec trois piles au lieu de quatre.', 'احسب الجهد بثلاث بطاريات بدل أربع.']],
  q: [['Quatre piles de 1,5 V en série donnent…', 'أربع بطاريات 1,5 V على التوالي تعطي…', ['1,5 V', '4 V', '6 V'], 2], ['L’interrupteur se place sur…', 'يوضع القاطع على…', [['le fil +', 'سلك +'], ['le fil du klaxon', 'سلك البوق']], 0]]
});

L('M5-A06', {
  rv: 'wire', p: { ...P, s: ['switch', [0, 0], { on: 0 }] }, w: W, cd: { n: 0 }, snd: 1,
  ask: [['GND', [3, 4, 14, 18, 20, 22], 'Tous les fils noirs : batterie, pilote, capteur, phares, klaxon et Bluetooth.', 'كل الأسلاك السوداء: البطارية والمشغّل والحسّاس والمصابيح والبوق وBluetooth.'], ['VIN', [0, 1, 2], 'Le + de la batterie, après l’interrupteur.', '+ البطارية بعد القاطع.'], ['5V', [13, 21], 'L’alimentation du capteur et du Bluetooth.', 'تغذية الحسّاس وBluetooth.'], ['D5', [5, 6, 9], 'Moteur gauche, avant (A-IA).', 'المحرّك الأيسر، أمام (A-IA).'], ['D6', [10], 'Moteur gauche, arrière (A-IB).', 'المحرّك الأيسر، خلف (A-IB).'], ['D9', [7, 8, 11], 'Moteur droit, avant (B-IA).', 'المحرّك الأيمن، أمام (B-IA).'], ['D10', [12], 'Moteur droit, arrière (B-IB).', 'المحرّك الأيمن، خلف (B-IB).'], ['D7', [15], 'Capteur à ultrasons, TRIG.', 'الحسّاس فوق الصوتي، TRIG.'], ['D8', [16], 'Capteur à ultrasons, ECHO.', 'الحسّاس فوق الصوتي، ECHO.'], ['D4', [17], 'Phares.', 'المصابيح الأمامية.'], ['D3', [19], 'Klaxon.', 'البوق.'], ['D11', [23], 'Bluetooth, TX.', 'Bluetooth، ‏TX.'], ['D12', [24], 'Bluetooth, RX, par le pont 1 kΩ / 2 kΩ.', 'Bluetooth، ‏RX، عبر مقسّم 1 kΩ / 2 kΩ.']],
  f: { t: 'Câbler le rover', i: 'Relier chaque pièce à la bonne broche, interrupteur sur arrêt.', l: ['L’ordre compte : les masses (GND) d’abord, puis les alimentations, puis les signaux.', 'Toutes les pièces partagent la même masse.', 'D5, D6, D9 et D10 font du PWM : on règle la vitesse dans les deux sens.', 'La broche RX du Bluetooth fonctionne en 3,3 V : un pont diviseur abaisse le 5 V.'], c: [`// Test du câblage : phares et klaxon
const int PHARES = 4, KLAXON = 3;

void setup() {
  pinMode(PHARES, OUTPUT);
  tone(KLAXON, 880, 150);       // un bip : la carte est alimentée
}

void loop() {
  digitalWrite(PHARES, HIGH); delay(400);
  digitalWrite(PHARES, LOW);  delay(400);
}`] },
  a: { t: 'توصيل العربة', i: 'وصل كل قطعة بالمنفذ الصحيح، والقاطع في وضع الإيقاف.', l: ['الترتيب مهمّ: الأراضي (GND) أولاً، ثم التغذية، ثم الإشارات.', 'كل القطع تتقاسم الأرضي نفسه.', 'المنافذ D5 وD6 وD9 وD10 تعطي PWM: نضبط السرعة في الاتجاهين.', 'طرف RX في Bluetooth يعمل بـ 3,3 V: مقسّم جهد يخفض 5 V.'] },
  y: [['Branche tous les fils, puis mets l’interrupteur sur marche : un bip, et les phares clignotent.', 'وصّل كل الأسلاك ثم شغّل القاطع: تسمع صفيراً وتومض المصابيح.']],
  q: [['Quel fil branche-t-on en premier ?', 'أي سلك نوصله أولاً؟', [['La masse (GND)', 'الأرضي (GND)'], ['Le signal', 'الإشارة'], ['Le 5 V', '5 V']], 0], ['D5 et D6 commandent…', 'D5 وD6 تتحكّمان في…', [['le moteur gauche', 'المحرّك الأيسر'], ['les phares', 'المصابيح'], ['le capteur', 'الحسّاس']], 0]]
});

/* ------------------------------------------------------------------ conduite */
L('M5-A07', {
  ...DRIVE, ar: { start: { x: 0, y: -0.6, a: PI / 2 }, obs: [{ k: 'box', x: 0, y: 0.7, w: 0.5, d: 0.25 }] }, ms: ['Le rover teste chaque moteur, puis annonce la distance.', 'تختبر العربة كل محرّك ثم تعلن المسافة.'],
  goal: (w, S, lab) => { const t = lab.sk.n ? lab.sk.n.m.now : 0; return [t > 8500 && w.len > 0.05, Math.min(1, t / 8500)]; },
  flow: [['moteur gauche', 'Moteur gauche', 'المحرّك الأيسر'], ['moteur droit', 'Moteur droit', 'المحرّك الأيمن'], ['phares', 'Phares', 'المصابيح'], ['Distance', 'Distance', 'المسافة']],
  f: { t: 'Vérifier avant de partir', i: 'Tester chaque pièce, une par une, avant le premier trajet.', l: ['Un test simple évite de chercher une panne au milieu d’un grand programme.', 'Un seul moteur en marche : le rover tourne autour de l’autre roue.', 'Si une roue tourne à l’envers, on échange ses deux fils sur le pilote.', 'Le moniteur série dit ce que le capteur voit.'], c: [`// Test des moteurs, des phares et du capteur
${PINS}, PHARES = 4, TRIG = 7, ECHO = 8;

${MOT}${DIST}
void setup() {
  Serial.begin(9600);
  pinMode(PHARES, OUTPUT); pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  delay(2000);
  Serial.println("moteur gauche"); rouler(140, 0);  delay(700);
  rouler(0, 0); delay(800);
  Serial.println("moteur droit");  rouler(0, 140);  delay(700);
  rouler(0, 0); delay(800);
  digitalWrite(PHARES, HIGH);      // phares
  tone(KLAXON, 880, 200); delay(1000);
  digitalWrite(PHARES, LOW);
}

void loop() {
  Serial.print("Distance : ");
  Serial.print(distanceCm());
  Serial.println(" cm");
  delay(1000);
}`] },
  a: { t: 'التحقّق قبل الانطلاق', i: 'اختبار كل قطعة على حدة قبل أول رحلة.', l: ['اختبار بسيط يجنّبنا البحث عن عطل داخل برنامج كبير.', 'محرّك واحد يعمل: تدور العربة حول العجلة الأخرى.', 'إذا دارت عجلة بالعكس نبدّل سلكيها على المشغّل.', 'الشاشة التسلسلية تقول ما يراه الحسّاس.'] },
  y: [['Débranche le moteur gauche dans l’onglet Câbler, puis recommence.', 'انزع المحرّك الأيسر في تبويب «أوصّل» ثم أعد.'], ['Remplace 140 par -140 pour un moteur : il recule.', 'عوّض 140 بـ -140 لأحد المحرّكين: يرجع.']],
  q: [['Seul le moteur droit tourne en avant : le rover…', 'المحرّك الأيمن وحده يدور إلى الأمام: العربة…', [['tourne à gauche', 'تنعطف يساراً'], ['va tout droit', 'تسير مستقيمة'], ['recule', 'ترجع']], 0], ['Pourquoi tester pièce par pièce ?', 'لماذا نختبر قطعة قطعة؟', [['Pour trouver vite une panne', 'لإيجاد العطل بسرعة'], ['Pour user les piles', 'لاستهلاك البطاريات']], 0]]
});

L('M5-A08', {
  ...DRIVE, ar: { start: { x: 0, y: -1, a: PI / 2 }, obs: [] }, ms: ['Avance, puis reviens au point de départ.', 'تقدّم ثم عد إلى نقطة الانطلاق.'],
  goal: w => [w.far > 0.35 && w.home() < 0.12 && w.t - w.moved > 0.5, Math.min(1, w.far / 0.35) * (w.home() < 0.12 && w.far > 0.35 ? 1 : 0.6)],
  flow: [['delay(3000)', 'Attendre', 'انتظار'], ['rouler(180', 'Avancer', 'تقدّم'], ['rouler(0, 0);     delay', 'Arrêt', 'توقّف'], ['rouler(-180', 'Reculer', 'رجوع']],
  f: { t: 'Avancer et reculer', i: 'Faire avancer le rover 2 secondes, s’arrêter, puis reculer.', l: ['Les deux moteurs dans le même sens, à la même vitesse : ligne droite.', 'Un bip avant chaque mouvement prévient les personnes autour.', '<code dir="ltr">rouler(g, d)</code> donne la vitesse de chaque côté, de −255 à 255.'], c: [`${PINS};

${MOT}
void setup() {
  delay(3000);                          // le temps de poser le rover
  tone(KLAXON, 1000, 150); delay(500);
  rouler(180, 180); delay(2000);        // avancer
  rouler(0, 0);     delay(1000);
  tone(KLAXON, 600, 150); delay(500);
  rouler(-180, -180); delay(2000);      // reculer
  rouler(0, 0);
}

void loop() {}`] },
  a: { t: 'التقدّم والرجوع', i: 'جعل العربة تتقدّم ثانيتين ثم تتوقّف ثم ترجع.', l: ['المحرّكان في الاتجاه نفسه وبالسرعة نفسها: خط مستقيم.', 'صفير قبل كل حركة ينبّه من حولها.', '<code dir="ltr">rouler(g, d)</code> تعطي سرعة كل جهة من −255 إلى 255.'] },
  y: [['Remplace le premier 180, 180 par 180, 140 : le rover dévie. De quel côté ?', 'عوّض أول 180, 180 بـ 180, 140: تنحرف العربة. إلى أي جهة؟'], ['Fais-le aller deux fois plus loin, sans changer la vitesse.', 'اجعلها تذهب أبعد بمرّتين دون تغيير السرعة.']],
  q: [['Pour aller tout droit, comment tournent les deux moteurs ?', 'للسير مستقيماً، كيف يدور المحرّكان؟', [['Même sens, même vitesse', 'الاتجاه نفسه والسرعة نفسها'], ['Sens opposés', 'اتجاهان متعاكسان'], ['Un seul tourne', 'واحد فقط يدور']], 0], ['rouler(180, 100) fait tourner le rover…', 'rouler(180, 100) تجعل العربة تنعطف…', [['à droite', 'يميناً'], ['à gauche', 'يساراً']], 0]]
});

L('M5-A09', {
  ...DRIVE, ar: { start: { x: 0.55, y: -0.5, a: PI / 2 }, obs: [] }, ms: ['Dessine un carré et reviens à ton point de départ.', 'ارسم مربّعاً وعد إلى نقطة انطلاقك.'],
  goal: w => [w.turn > 5.9 && w.turn < 6.7 && w.len > 1 && w.home() < 0.15 && w.t - w.moved > 0.4, Math.min(1, w.turn / 6.28)],
  flow: [['for (int i', 'Répéter 4 fois', 'كرّر 4 مرّات'], ['rouler(180', 'Un côté', 'ضلع'], ['tone(KLAXON', 'Bip au coin', 'صفير في الركن'], ['rouler(-170', 'Quart de tour', 'ربع دورة']],
  f: { t: 'Dessiner un carré', i: 'Parcourir un carré : 4 fois « avancer, puis tourner d’un quart de tour ».', l: ['La boucle <code dir="ltr">for</code> répète les mêmes ordres quatre fois.', 'Tourner sur place : les moteurs vont en sens opposés.', '<code dir="ltr">QUART_DE_TOUR</code> se règle : sur un vrai sol, il dépend de l’adhérence et des piles.'], c: [`${PINS};
const int QUART_DE_TOUR = 450;   // ms : à régler selon le sol

${MOT}
void setup() {
  delay(3000);
  for (int i = 0; i < 4; i++) {
    rouler(180, 180); delay(1500);                 // un côté du carré
    rouler(0, 0); tone(KLAXON, 900, 120); delay(300);
    rouler(-170, 170); delay(QUART_DE_TOUR);       // quart de tour à gauche
    rouler(0, 0); delay(300);
  }
}

void loop() {}`] },
  a: { t: 'رسم مربّع', i: 'السير على مربّع: 4 مرّات «تقدّم ثم انعطف ربع دورة».', l: ['حلقة <code dir="ltr">for</code> تكرّر الأوامر نفسها أربع مرّات.', 'الدوران في المكان: المحرّكان في اتجاهين متعاكسين.', 'يُضبط <code dir="ltr">QUART_DE_TOUR</code>: على أرضية حقيقية يتعلّق بالتماسك وبالبطاريات.'] },
  y: [['Fais un triangle : 3 côtés, et un tiers de tour à chaque coin.', 'ارسم مثلّثاً: 3 أضلاع وثلث دورة في كل ركن.'], ['Mets QUART_DE_TOUR à 300 : quelle figure obtiens-tu ?', 'اجعل QUART_DE_TOUR ‏300: أي شكل تحصل عليه؟']],
  q: [['Combien de fois tourne-t-on pour faire un carré ?', 'كم مرّة ننعطف لرسم مربّع؟', ['3', '4', '5'], 1], ['Pour tourner sur place, les moteurs vont…', 'للدوران في المكان، المحرّكان…', [['en sens opposés', 'في اتجاهين متعاكسين'], ['dans le même sens', 'في الاتجاه نفسه']], 0]]
});

L('M5-A10', {
  ...DRIVE, dark: 0.28, ar: { start: { x: 0, y: -1, a: PI / 2 }, obs: [{ k: 'box', x: -0.55, y: 0, w: 0.2, d: 0.2 }, { k: 'box', x: 0.55, y: 0, w: 0.2, d: 0.2 }] }, ms: ['Traverse le passage, phares allumés, puis éteins-les.', 'اعبر الممرّ والمصابيح مشتعلة ثم أطفئها.'],
  goal: (w, S, lab) => { if (S.parts.l.on > 0.2 && w.v > 0.1) lab.lit = true; return [!!lab.lit && w.far > 0.35 && S.parts.l.on < 0.1 && w.t - w.moved > 0.8, Math.min(1, w.far / 0.35) * 0.9]; },
  flow: [['phares(true)', 'Phares allumés', 'إشعال المصابيح'], ['rouler(170', 'Avancer', 'تقدّم'], ['phares(false)', 'Arrêt, phares éteints', 'توقّف وإطفاء']],
  f: { t: 'Phares et klaxon', i: 'Allumer les phares et klaxonner avant chaque départ, comme une vraie voiture.', l: ['On organise le programme en fonctions : <code dir="ltr">phares()</code>, <code dir="ltr">klaxon()</code>, <code dir="ltr">rouler()</code>.', 'Une fonction se relit facilement et se réutilise.', 'Deux tons de klaxon se reconnaissent mieux qu’un seul bip.'], c: [`${PINS}, PHARES = 4;

${MOT}void phares(bool on) { digitalWrite(PHARES, on); }
void klaxon() { tone(KLAXON, 880, 200); delay(250); tone(KLAXON, 660, 300); delay(350); }

void setup() {
  pinMode(PHARES, OUTPUT);
  delay(3000);
  phares(true); klaxon();
  rouler(170, 170); delay(2000);
  rouler(0, 0); klaxon(); phares(false);
}

void loop() {}`] },
  a: { t: 'المصابيح والبوق', i: 'إشعال المصابيح وإطلاق البوق قبل كل انطلاق، كسيارة حقيقية.', l: ['ننظّم البرنامج في دوال: <code dir="ltr">phares()</code> و<code dir="ltr">klaxon()</code> و<code dir="ltr">rouler()</code>.', 'الدالة سهلة القراءة ويمكن إعادة استعمالها.', 'نغمتان للبوق أوضح من صفير واحد.'] },
  y: [['Écris une fonction clignoter() et appelle-la à l’arrivée.', 'اكتب دالة clignoter() واستدعها عند الوصول.'], ['Change les deux notes du klaxon.', 'غيّر نغمتَي البوق.']],
  q: [['Pourquoi faire des fonctions ?', 'لماذا نكتب دوالّ؟', [['Pour réutiliser une action sans la réécrire', 'لإعادة استعمال فعل دون كتابته من جديد'], ['Pour aller plus vite sur la route', 'للسير أسرع']], 0], ['phares(true) appelle…', 'phares(true) تستدعي…', ['digitalWrite', 'analogRead', 'pulseIn'], 0]]
});

L('M5-A11', {
  ...DRIVE, ar: { start: { x: 0, y: -1.1, a: PI / 2 }, obs: [{ k: 'box', x: 0, y: 1.1, w: 1.2, d: 0.2 }] }, ms: ['Arrête-toi devant le mur, entre 10 et 25 cm, sans le toucher.', 'توقّف أمام الجدار بين 10 و25 cm دون لمسه.'],
  goal: w => { const d = w.sonar(); return [w.len > 0.5 && d > 10 && d < 25 && !w.hits && w.t - w.moved > 0.6, Math.min(1, w.len / 1.8)]; },
  flow: [['long cm', 'Mesurer', 'قياس'], ['rouler(vitesse', 'Avancer', 'تقدّم'], ['rouler(0, 0)', 'Arrêt', 'توقّف']],
  f: { t: 'S’arrêter avant le mur', i: 'Ralentir quand le mur approche, puis s’arrêter à temps.', l: ['On mesure la distance sans arrêt, pas une seule fois.', '<code dir="ltr">map()</code> transforme la distance en vitesse : plus c’est près, plus c’est lent.', '<code dir="ltr">constrain()</code> garde la vitesse dans une plage utile.', 'En dessous d’environ 70, un vrai moteur grogne sans tourner.'], c: [`${PINS}, TRIG = 7, ECHO = 8;
const int STOP_CM = 18;

${MOT}${DIST}
void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  delay(2000);
}

void loop() {
  long cm = distanceCm();
  Serial.println(cm);
  if (cm > STOP_CM) {
    int vitesse = constrain(map(cm, STOP_CM, 80, 90, 200), 90, 200);
    rouler(vitesse, vitesse);      // ralentit en approchant
  } else {
    rouler(0, 0);
  }
  delay(40);
}`] },
  a: { t: 'التوقّف قبل الجدار', i: 'الإبطاء عند اقتراب الجدار ثم التوقّف في الوقت المناسب.', l: ['نقيس المسافة باستمرار، لا مرّة واحدة.', '<code dir="ltr">map()</code> تحوّل المسافة إلى سرعة: كلّما اقتربنا أبطأنا.', '<code dir="ltr">constrain()</code> تبقي السرعة في مجال مفيد.', 'تحت حوالي 70 يئنّ المحرّك الحقيقي دون أن يدور.'] },
  y: [['Mets STOP_CM à 5 : le rover s’arrête-t-il à temps ?', 'اجعل STOP_CM ‏5: هل تتوقّف العربة في الوقت المناسب؟'], ['Débranche ECHO dans l’onglet Câbler : que voit le rover ?', 'انزع ECHO في تبويب «أوصّل»: ماذا ترى العربة؟']],
  q: [['Plus le mur est proche, plus la vitesse est…', 'كلّما اقترب الجدار كانت السرعة…', [['petite', 'أصغر'], ['grande', 'أكبر']], 0], ['Sans écho, distanceCm() renvoie…', 'دون صدى، distanceCm() تعطي…', ['0', '18', '400'], 2]]
});

const ROOM = [{ k: 'box', x: -0.75, y: 0.55, w: 0.4, d: 0.3, a: 0.3 }, { k: 'cyl', x: 0.65, y: 0.7, r: 0.16 }, { k: 'box', x: 0.85, y: -0.45, w: 0.3, d: 0.45, a: -0.2 }, { k: 'cyl', x: -0.8, y: -0.7, r: 0.13 }, { k: 'box', x: 0.05, y: 0.15, w: 0.3, d: 0.3, a: 0.6 }];
const AVOID = `${PINS}, TRIG = 7, ECHO = 8;
const int STOP_CM = 20;

${MOT}${DIST}
void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  delay(3000);
}

void loop() {
  if (distanceCm() > STOP_CM) {
    rouler(160, 160);                     // voie libre
  } else {
    rouler(0, 0);
    tone(KLAXON, 1200, 200); delay(300);  // obstacle !
    rouler(-150, -150); delay(500);       // reculer
    rouler(-160, 160); delay(450);        // tourner à gauche
  }
  delay(50);
}`;
const FLOW = [['if (distanceCm', 'Mesurer', 'قياس'], ['rouler(160', 'Voie libre : avancer', 'الطريق خالٍ: تقدّم'], ['tone(KLAXON', 'Obstacle : arrêt et bip', 'عائق: توقّف وصفير'], ['rouler(-150', 'Reculer', 'رجوع'], ['rouler(-160', 'Tourner à gauche', 'انعطاف يساراً']];
L('M5-A12', {
  ...DRIVE, ar: { start: { x: 0, y: -1.1, a: PI / 2 + 0.12 }, obs: ROOM }, ms: ['Roule 4 mètres dans la pièce encombrée.', 'سر 4 أمتار في الغرفة المزدحمة.'], goal: w => [w.len > 4, Math.min(1, w.len / 4)], flow: FLOW,
  f: { t: 'Éviter les obstacles', i: 'Le rover avance, s’arrête et bipe devant un obstacle, recule, puis tourne.', l: ['Une boucle de décision : <b>mesurer, décider, agir</b>, puis recommencer.', 'Le rover ne connaît pas la pièce : il réagit à ce qu’il voit.', 'Le capteur regarde droit devant, dans un faisceau étroit : une roue peut accrocher un coin qu’il n’a pas vu.'], c: [AVOID] },
  a: { t: 'تفادي العوائق', i: 'تتقدّم العربة، وتتوقّف وتصفّر أمام العائق، ثم ترجع وتنعطف.', l: ['حلقة قرار: <b>قياس ثم قرار ثم فعل</b>، ثم نعيد.', 'لا تعرف العربة الغرفة: تتفاعل مع ما تراه.', 'ينظر الحسّاس إلى الأمام في حزمة ضيّقة: قد تعلق عجلة بركن لم يره.'] },
  y: [['Suis le déroulement pendant que le rover décide.', 'تابع مراحل البرنامج بينما تقرّر العربة.'], ['Mets STOP_CM à 35, puis à 10. Quel réglage touche le moins ?', 'اجعل STOP_CM ‏35 ثم 10. أي إعداد يلمس أقلّ؟']],
  q: [['À quelle distance le rover s’arrête-t-il ?', 'على أي مسافة تتوقّف العربة؟', ['5 cm', '20 cm', '1 m'], 1], ['Dans quel ordre le rover travaille-t-il ?', 'بأي ترتيب تعمل العربة؟', [['Mesurer, décider, agir', 'قياس، قرار، فعل'], ['Agir, mesurer, décider', 'فعل، قياس، قرار']], 0]]
});

L('M5-A13', {
  ...DRIVE, pad: 1, ar: { start: { x: 0, y: -1.15, a: PI / 2 }, flags: [[-0.6, -0.45], [0.6, 0.1], [-0.55, 0.65], [0.2, 1.15]], obs: [{ k: 'cyl', x: 0, y: -0.25, r: 0.14 }, { k: 'cyl', x: 0, y: 0.45, r: 0.14 }] }, ms: ['Passe par les quatre drapeaux, dans l’ordre.', 'مرّ بالأعلام الأربعة بالترتيب.'],
  goal: w => { const n = w.flags.filter(f => f.ok).length; return [n === w.flags.length, n / w.flags.length]; },
  flow: [['bt.read()', 'Lire la lettre', 'قراءة الحرف'], ['case \'F\'', 'F : avant', 'F: أمام'], ['case \'B\'', 'B : arrière', 'B: خلف'], ['case \'L\'', 'L : gauche', 'L: يسار'], ['case \'R\'', 'R : droite', 'R: يمين']],
  f: { t: 'Piloter depuis la tablette', i: 'Conduire le rover avec les commandes Bluetooth de l’application NOQTA Controller.', l: ['Chaque ordre est une lettre : <code>F</code> avant, <code>B</code> arrière, <code>L</code> gauche, <code>R</code> droite, <code>S</code> stop, <code>H</code> klaxon, <code>P</code> phares.', '<code dir="ltr">switch</code> choisit l’action selon la lettre reçue.', 'Le rover répond « OK » : l’application peut l’annoncer à voix haute.', 'Sécurité : sans ordre pendant 1 seconde, il s’arrête.'], c: [`#include <SoftwareSerial.h>

${PINS}, PHARES = 4;
SoftwareSerial bt(11, 12);    // RX, TX
bool pharesOn = false;
unsigned long dernier = 0;

${MOT}
void setup() {
  pinMode(PHARES, OUTPUT);
  bt.begin(9600);
  bt.println("NOQTA PRET");
}

void loop() {
  if (bt.available()) {
    char c = bt.read();
    dernier = millis();
    switch (c) {
      case 'F': rouler(180, 180); break;
      case 'B': rouler(-180, -180); break;
      case 'L': rouler(-110, 110); break;
      case 'R': rouler(110, -110); break;
      case 'S': rouler(0, 0); break;
      case 'H': tone(KLAXON, 880, 300); break;
      case 'P': pharesOn = !pharesOn; digitalWrite(PHARES, pharesOn); break;
    }
    bt.print("OK "); bt.println(c);   // l'application annonce la confirmation
  }
  if (millis() - dernier > 1000) rouler(0, 0);   // sécurité : plus de commande = arrêt
}`] },
  a: { t: 'القيادة من اللوحة', i: 'قيادة العربة بأوامر Bluetooth من تطبيق NOQTA Controller.', l: ['كل أمر حرف واحد: <code>F</code> أمام، <code>B</code> خلف، <code>L</code> يسار، <code>R</code> يمين، <code>S</code> توقّف، <code>H</code> بوق، <code>P</code> مصابيح.', '<code dir="ltr">switch</code> تختار الفعل حسب الحرف.', 'تجيب العربة «OK»: يمكن للتطبيق أن يعلن ذلك بصوت عالٍ.', 'الأمان: دون أمر خلال ثانية واحدة تتوقّف.'] },
  y: [['Conduis avec les flèches du clavier, ou avec les boutons.', 'قد العربة بأسهم لوحة المفاتيح أو بالأزرار.'], ['Débranche le TX du Bluetooth : le rover n’entend plus rien.', 'انزع TX من Bluetooth: لم تعد العربة تسمع شيئاً.']],
  q: [['Que fait le rover s’il ne reçoit plus d’ordre ?', 'ماذا تفعل العربة إذا لم يصلها أمر؟', [['Il s’arrête après 1 seconde', 'تتوقّف بعد ثانية واحدة'], ['Il continue tout droit', 'تواصل السير'], ['Il klaxonne', 'تطلق البوق']], 0], ['Quelle lettre allume les phares ?', 'أي حرف يشعل المصابيح؟', ['F', 'H', 'P'], 2]]
});

L('M5-A14', {
  ...DRIVE, ar: { start: { x: -1.15, y: -1.2, a: PI / 2 }, flags: [[1.15, 1.2]], obs: [{ k: 'box', x: -0.75, y: -0.4, w: 0.1, d: 2.2 }, { k: 'box', x: 0.0, y: 0.35, w: 0.1, d: 2.3 }, { k: 'box', x: 0.75, y: -0.4, w: 0.1, d: 2.2 }] }, ms: ['Sors du labyrinthe : atteins le drapeau.', 'اخرج من المتاهة: ابلغ العلم.'],
  goal: w => [w.flags[0].ok, Math.min(0.95, w.len / 8.5)],
  flow: [['while (distanceCm', 'Avancer jusqu’au mur', 'تقدّم حتى الجدار'], ['char v', 'Lire le virage', 'قراءة المنعطف'], ['quartDeTour(v', 'Tourner', 'انعطاف'], ['tone(KLAXON, 1500', 'Arrivée', 'الوصول']],
  f: { t: 'Sortir du labyrinthe', i: 'Suivre un plan : avancer jusqu’au mur, prendre le virage prévu, recommencer.', l: ['Le plan est un tableau de lettres : <code>D</code> pour droite, <code>G</code> pour gauche.', '<code dir="ltr">while</code> avance tant que la voie est libre.', 'Le capteur corrige la distance : inutile de compter les secondes.', 'On mélange un plan (le tableau) et une mesure (le capteur).'], c: [`${PINS}, TRIG = 7, ECHO = 8;
const char PLAN[] = {'D', 'D', 'G', 'G', 'D'};   // les virages, dans l'ordre
const int NB = 5;
const int QUART_DE_TOUR = 450;
const int STOP_CM = 22;

${MOT}${DIST}
void quartDeTour(bool droite) {
  if (droite) rouler(170, -170); else rouler(-170, 170);
  delay(QUART_DE_TOUR);
  rouler(0, 0); delay(250);
}

void avancer() {                  // jusqu'au prochain mur
  while (distanceCm() > STOP_CM) { rouler(170, 170); delay(20); }
  rouler(0, 0); delay(250);
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  delay(2000);
  for (int i = 0; i < NB; i++) {
    avancer();
    char v = PLAN[i];
    Serial.print("Virage "); Serial.println(v);
    quartDeTour(v == 'D');
  }
  avancer(); tone(KLAXON, 1500, 500);   // arrivé
}

void loop() {}`] },
  a: { t: 'الخروج من المتاهة', i: 'اتّباع خطّة: التقدّم حتى الجدار، أخذ المنعطف المحدّد، ثم الإعادة.', l: ['الخطّة جدول حروف: <code>D</code> لليمين و<code>G</code> لليسار.', '<code dir="ltr">while</code> تتقدّم ما دام الطريق خالياً.', 'يصحّح الحسّاس المسافة: لا حاجة إلى عدّ الثواني.', 'نجمع بين خطّة (الجدول) وقياس (الحسّاس).'] },
  y: [['Change une lettre du plan et regarde où le rover se perd.', 'غيّر حرفاً في الخطّة وانظر أين تضيع العربة.'], ['Écris le plan du retour.', 'اكتب خطّة العودة.']],
  q: [['while (distanceCm() > STOP_CM) avance…', 'while (distanceCm() > STOP_CM) تتقدّم…', [['tant que la voie est libre', 'ما دام الطريق خالياً'], ['pendant 1 seconde', 'ثانية واحدة']], 0], ['Le plan des virages est rangé dans…', 'خطّة المنعطفات محفوظة في…', [['un tableau', 'جدول'], ['une LED', 'LED']], 0]]
});

L('M5-A15', {
  ...DRIVE, pad: 0, edit: 1, ar: { start: { x: 0, y: -1.1, a: PI / 2 }, obs: ROOM.slice(0, 3) }, ms: ['Invente ton arène et ton programme. Roule 6 mètres sans toucher.', 'ابتكر ساحتك وبرنامجك. سر 6 أمتار دون لمس.'], goal: w => [w.len > 6 && !w.hits, w.hits ? 0 : Math.min(1, w.len / 6)], flow: FLOW,
  f: { t: 'Mission libre', i: 'Dessiner son arène, modifier le programme et l’améliorer essai après essai.', l: ['Un ingénieur essaie, observe, corrige, puis recommence.', 'On change une seule chose à la fois, pour savoir ce qui a aidé.', 'Pistes : ralentir près d’un obstacle, alterner gauche et droite, klaxonner autrement.'], c: [AVOID] },
  a: { t: 'مهمّة حرّة', i: 'رسم ساحتك وتعديل البرنامج وتحسينه محاولة بعد محاولة.', l: ['المهندس يجرّب ويلاحظ ويصحّح ثم يعيد.', 'نغيّر شيئاً واحداً في كل مرّة لنعرف ما الذي ساعد.', 'أفكار: الإبطاء قرب العائق، التناوب بين اليسار واليمين، بوق مختلف.'] },
  y: [['Touche le plan de l’arène pour poser ou enlever une boîte.', 'المس مخطّط الساحة لوضع صندوق أو إزالته.'], ['Fais tourner le rover une fois à gauche, une fois à droite.', 'اجعل العربة تنعطف مرّة يساراً ومرّة يميناً.'], ['Note ton record sans toucher.', 'سجّل رقمك القياسي دون لمس.']],
  q: [['Pour savoir ce qui améliore le rover, on change…', 'لمعرفة ما يحسّن العربة نغيّر…', [['une seule chose à la fois', 'شيئاً واحداً في كل مرّة'], ['tout en même temps', 'كل شيء معاً']], 0], ['Après un essai raté, on…', 'بعد محاولة فاشلة…', [['observe et corrige', 'نلاحظ ونصحّح'], ['abandonne', 'نتوقّف']], 0]]
});
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

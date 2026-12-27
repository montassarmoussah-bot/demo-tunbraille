/* Hub STEM4ALL · composants : nom, famille, rôle et bornes (français, arabe) · by TunBraille · Project STEM4ALL
   familles : src alimentation · pas passifs · lum sorties (lumière, son, mouvement) · cap capteurs · cmd commandes · puc puces et pilotes · car cartes */
(function (r) {
const C = {
  battery: ['Pile', 'بطارية', 'src', 'Fournit la tension. Le courant sort par le + et revient par le −.', 'تعطي الجهد. يخرج التيار من + ويعود إلى −.'],
  res: ['Résistance', 'مقاومة', 'pas', 'Limite le courant. Sa valeur se lit sur ses anneaux de couleur.', 'تحدّ من التيار. تُقرأ قيمتها على حلقاتها الملوّنة.'],
  led: ['LED', 'مصباح LED', 'lum', 'S’allume quand le courant entre par sa patte longue (+).', 'يشتعل عندما يدخل التيار من ساقه الطويلة (+).'],
  rgb: ['LED RVB', 'مصباح RGB', 'lum', 'Trois LED en une : rouge, verte et bleue.', 'ثلاثة مصابيح في واحد: أحمر وأخضر وأزرق.'],
  diode: ['Diode', 'ديود', 'pas', 'Laisse passer le courant dans un seul sens.', 'يمرّر التيار في اتجاه واحد فقط.'],
  cap: ['Condensateur', 'مكثّف', 'pas', 'Se remplit de charges, puis les rend.', 'يمتلئ بالشحنات ثم يعيدها.'],
  button: ['Bouton', 'زر ضغط', 'cmd', 'Ferme le circuit tant qu’on appuie.', 'يغلق الدارة ما دمنا نضغط.'],
  switch: ['Interrupteur', 'قاطع', 'cmd', 'Reste ouvert ou fermé.', 'يبقى مفتوحاً أو مغلقاً.'],
  spdt: ['Entrée 0 / 1', 'دخل 0 / 1', 'cmd', 'Relie la sortie au + (1) ou au − (0).', 'يصل الخرج بـ + (1) أو بـ − (0).'],
  pot: ['Potentiomètre', 'مقاومة متغيّرة', 'cmd', 'Un bouton tournant qui règle une tension.', 'زر دوّار يضبط الجهد.'],
  ldr: ['Photorésistance', 'مقاومة ضوئية', 'cap', 'Sa résistance baisse quand la lumière augmente.', 'تنخفض مقاومتها عندما يزيد الضوء.'],
  ntc: ['Thermistance', 'مقاومة حرارية', 'cap', 'Sa résistance baisse quand elle chauffe.', 'تنخفض مقاومتها عندما تسخن.'],
  fsr: ['Capteur de force', 'حسّاس القوّة', 'cap', 'Sa résistance baisse quand on appuie.', 'تنخفض مقاومته عندما نضغط.'],
  touch: ['Pastille tactile', 'لوحة لمس', 'cmd', 'Le doigt laisse passer un tout petit courant.', 'يمرّر الإصبع تياراً صغيراً جداً.'],
  npn: ['Transistor NPN', 'ترانزستور NPN', 'puc', 'Un petit courant de base commande un grand courant.', 'تيار صغير في القاعدة يتحكّم في تيار كبير.'],
  meter: ['Multimètre', 'جهاز قياس', 'cap', 'Mesure une tension, un courant ou une résistance.', 'يقيس الجهد أو التيار أو المقاومة.'],
  motor: ['Moteur', 'محرّك', 'lum', 'Tourne d’autant plus vite que la tension est grande.', 'يدور أسرع كلّما زاد الجهد.'],
  bread: ['Plaque d’essai', 'لوحة التجارب', 'pas', 'Relie les composants sans soudure.', 'تربط المكوّنات دون لحام.'],
  opamp: ['Ampli-op MCP6002', 'مضخّم MCP6002', 'puc', 'Compare ses deux entrées.', 'يقارن بين دخليه.'],
  t555: ['Minuteur 555', 'مؤقّت 555', 'puc', 'Compte le temps avec un condensateur.', 'يحسب الوقت بمكثّف.'],
  gate: ['Porte logique', 'بوابة منطقية', 'puc', 'Donne 0 ou 1 selon ses entrées.', 'تعطي 0 أو 1 حسب مداخلها.'],
  latch: ['Bascule 74HC00', 'قلّاب 74HC00', 'puc', 'Garde un bit en mémoire.', 'يحفظ بتّاً واحداً.'],
  sonar: ['Capteur à ultrasons', 'حسّاس فوق صوتي', 'cap', 'Mesure une distance avec l’écho du son.', 'يقيس المسافة بصدى الصوت.'],
  buzzer: ['Buzzer', 'طنّان', 'lum', 'Joue une note quand sa broche bascule très vite.', 'يعزف نغمة عندما ينقلب منفذه بسرعة.'],
  servo: ['Servomoteur', 'محرّك سيرفو', 'lum', 'Va à l’angle demandé et s’y tient.', 'يذهب إلى الزاوية المطلوبة ويبقى فيها.'],
  oled: ['Écran OLED', 'شاشة OLED', 'lum', 'Affiche du texte et des dessins, sur deux fils.', 'تعرض نصوصاً ورسوماً بسلكين.'],
  tmp36: ['Capteur TMP36', 'حسّاس TMP36', 'cap', 'Donne 10 mV de plus par degré.', 'يعطي 10 mV إضافية لكل درجة.'],
  soil: ['Humidité du sol', 'رطوبة التربة', 'cap', 'Sa tension baisse quand la terre est humide.', 'ينخفض جهده عندما تكون التربة رطبة.'],
  uln: ['Pas à pas + ULN2003', 'محرّك خطوي + ULN2003', 'lum', 'Avance par pas exacts, 2048 par tour.', 'يتقدّم بخطوات دقيقة، 2048 للدورة.'],
  a4988: ['Pilote A4988', 'مشغّل A4988', 'puc', 'Transforme chaque impulsion en un pas du moteur.', 'يحوّل كل نبضة إلى خطوة للمحرّك.'],
  psu12: ['Alimentation 12 V', 'تغذية 12 V', 'src', 'Alimente les moteurs puissants.', 'تغذّي المحرّكات القوية.'],
  ring: ['Anneau de 12 LED', 'حلقة من 12 LED', 'lum', 'Douze LED couleur sur un seul fil de données.', 'اثنا عشر مصباحاً ملوّناً بسلك بيانات واحد.'],
  ldrmod: ['Module lumière', 'وحدة الضوء', 'cap', 'Donne une tension selon la lumière.', 'تعطي جهداً حسب الضوء.'],
  potmod: ['Module potentiomètre', 'وحدة المقاومة المتغيّرة', 'cmd', 'Donne une tension réglable.', 'تعطي جهداً قابلاً للضبط.'],
  btnmod: ['Module bouton', 'وحدة الزر', 'cmd', 'Donne HIGH quand on appuie.', 'تعطي HIGH عندما نضغط.'],
  ledmod: ['Module LED', 'وحدة LED', 'lum', 'Une LED avec sa résistance déjà montée.', 'مصباح LED مع مقاومته.'],
  rgbmod: ['Module LED RVB', 'وحدة RGB', 'lum', 'Trois couleurs, résistances incluses.', 'ثلاثة ألوان مع المقاومات.'],
  seg7: ['Afficheur 7 segments', 'شاشة سبع قطع', 'lum', 'Sept LED en forme de barres dessinent un chiffre.', 'سبعة مصابيح على شكل قطع ترسم رقماً.'],
  signoboard: ['SignoBoard', 'SignoBoard', 'car', 'La carte de modules du kit SignoBot : 15 modules de A à O, reliés à l’Arduino par la barrette.', 'لوحة وحدات عدّة SignoBot: ‏15 وحدة من A إلى O، موصولة بـ Arduino عبر لوحة التوصيل.'],
  keys: ['Boutons', 'أزرار', 'cmd', 'Chaque touche relie sa broche à la masse.', 'كل مفتاح يصل منفذه بالأرضي.'],
  pads: ['Touches tactiles', 'مفاتيح لمس', 'cmd', 'La carte sent le doigt sans bouton.', 'تحسّ البطاقة بالإصبع دون زر.'],
  keypad: ['Clavier 3 × 4', 'لوحة أرقام 3 × 4', 'cmd', 'Douze touches lues avec sept fils.', 'اثنا عشر مفتاحاً بسبعة أسلاك.'],
  reed: ['Contact magnétique', 'قاطع مغناطيسي', 'cap', 'Se ferme quand l’aimant de la porte est proche.', 'ينغلق عندما يقترب مغناطيس الباب.'],
  laser: ['Barrière laser', 'حاجز ليزر', 'cap', 'Donne LOW quand un objet coupe le faisceau.', 'يعطي LOW عندما يقطع جسمٌ الشعاع.'],
  l9110: ['Pilote L9110S', 'مشغّل L9110S', 'puc', 'Un pont en H : le moteur tourne dans les deux sens.', 'جسر H: يدور المحرّك في الاتجاهين.'],
  l9110d: ['Pilote double L9110S', 'مشغّل مزدوج L9110S', 'puc', 'Deux ponts en H : un par moteur du rover.', 'جسرا H: واحد لكل محرّك في العربة.'],
  bt: ['Module Bluetooth', 'وحدة Bluetooth', 'cap', 'Reçoit les ordres de la tablette.', 'تستقبل أوامر اللوحة.'],
  l298: ['Pilote L298N', 'مشغّل L298N', 'puc', 'Commande deux moteurs : sens et vitesse.', 'يتحكّم في محرّكين: الاتجاه والسرعة.'],
  relay: ['Relais', 'مُرحِّل', 'puc', 'Un interrupteur que la carte commande.', 'قاطع تتحكّم فيه البطاقة.'],
  tank: ['Réservoir et pompe', 'خزّان ومضخّة', 'lum', 'La pompe remplit, le robinet vide.', 'المضخّة تملأ والحنفية تفرغ.'],
  dht: ['Capteur DHT11', 'حسّاس DHT11', 'cap', 'Mesure la température et l’humidité de l’air.', 'يقيس حرارة الهواء ورطوبته.'],
  shifter: ['Convertisseur de niveau', 'محوّل مستوى', 'puc', 'Traduit 5 V en 3,3 V, et l’inverse.', 'يترجم 5 V إلى 3,3 V والعكس.'],
  magnet: ['Électroaimant', 'مغناطيس كهربائي', 'lum', 'Attire la bille quand SIG est à HIGH.', 'يجذب الكرة عندما يكون SIG على HIGH.'],
  axis: ['Axe linéaire', 'محور خطّي', 'lum', 'Un moteur et une vis déplacent le chariot.', 'محرّك وبرغي يحرّكان العربة.'],
  phone: ['Téléphone', 'هاتف', 'cmd', 'Envoie des ordres par Wi-Fi ou Bluetooth.', 'يرسل الأوامر عبر Wi-Fi أو Bluetooth.'],
  sun: ['Soleil', 'الشمس', 'src', 'La source de lumière à suivre.', 'مصدر الضوء الذي نتبعه.'],
  uno: ['Arduino Uno', 'Arduino Uno', 'car', 'La carte des débuts : 14 broches numériques, 6 analogiques, 5 V.', 'بطاقة البداية: 14 منفذاً رقمياً و6 تماثلية، 5 V.'],
  nano: ['Arduino Nano', 'Arduino Nano', 'car', 'La même puce que l’Uno, en petit.', 'شريحة Uno نفسها بحجم صغير.'],
  mega: ['Arduino Mega', 'Arduino Mega', 'car', 'Beaucoup de broches et quatre liaisons série.', 'منافذ كثيرة وأربع وصلات تسلسلية.'],
  esp32: ['ESP32', 'ESP32', 'car', 'Wi-Fi et Bluetooth intégrés, broches en 3,3 V.', 'Wi-Fi وBluetooth مدمجان، منافذ 3,3 V.'],
  nodemcu: ['NodeMCU', 'NodeMCU', 'car', 'Une carte ESP8266 avec Wi-Fi, en 3,3 V.', 'بطاقة ESP8266 مع Wi-Fi، ‏3,3 V.'],
  bluepill: ['Blue Pill STM32', 'Blue Pill STM32', 'car', 'Un processeur 32 bits rapide, en 3,3 V.', 'معالج 32 بت سريع، 3,3 V.'],
  pico: ['Raspberry Pi Pico', 'Raspberry Pi Pico', 'car', 'Se programme en Python ou en C++.', 'تُبرمج بـ Python أو C++.'],
  rpi: ['Raspberry Pi 4', 'Raspberry Pi 4', 'car', 'Un petit ordinateur complet.', 'حاسوب صغير كامل.']
};
const FAM = { src: ['Alimentation', 'التغذية', '#D8433A'], pas: ['Passifs', 'مكوّنات سلبية', '#8FA3AE'], lum: ['Lumière, son, mouvement', 'ضوء وصوت وحركة', '#E8B321'], cap: ['Capteurs', 'الحسّاسات', '#3E86E0'], cmd: ['Commandes', 'أدوات التحكّم', '#3E86E0'], puc: ['Puces et pilotes', 'الشرائح والمشغّلات', '#1FA898'], car: ['Cartes', 'البطاقات', '#0E7C86'] };
/* bornes : seulement celles dont le nom imprimé ne suffit pas */
const T = {
  'led.a': ['patte longue (+)', 'الساق الطويلة (+)'], 'led.k': ['patte courte (−)', 'الساق القصيرة (−)'], 'rgb.r': ['rouge', 'أحمر'], 'rgb.g': ['vert', 'أخضر'], 'rgb.b': ['bleu', 'أزرق'], 'rgb.k': ['commune (−)', 'المشترك (−)'],
  'diode.a': ['anode (+)', 'المصعد (+)'], 'diode.k': ['cathode (−), côté de l’anneau', 'المهبط (−)، جهة الحلقة'],
  'npn.c': ['collecteur', 'المجمّع'], 'npn.b': ['base', 'القاعدة'], 'npn.e': ['émetteur', 'الباعث'], 'cap.a': ['+', '+'], 'cap.b': ['−', '−'], 'pot.a': ['+', '+'], 'pot.w': ['curseur', 'الطرف الأوسط'], 'pot.b': ['−', '−'],
  'spdt.hi': ['1 (+)', '1 (+)'], 'spdt.lo': ['0 (−)', '0 (−)'], 'spdt.out': ['sortie', 'الخرج'], 'bread.p': ['rail +', 'خط +'], 'bread.n': ['rail −', 'خط −'], 'bread.c8': ['colonne 8', 'العمود 8'], 'bread.c12': ['colonne 12', 'العمود 12'], 'bread.c13': ['colonne 13', 'العمود 13'],
  'servo.vcc': ['rouge (5 V)', 'أحمر (5 V)'], 'servo.gnd': ['marron (GND)', 'بنّي (GND)'], 'servo.sig': ['orange (signal)', 'برتقالي (إشارة)'], 'opamp.in+': ['entrée +', 'الدخل +'], 'opamp.in-': ['entrée −', 'الدخل −'], 'opamp.out': ['sortie', 'الخرج'],
  'l9110d.aia': ['A-IA', 'A-IA'], 'l9110d.aib': ['A-IB', 'A-IB'], 'l9110d.bia': ['B-IA', 'B-IA'], 'l9110d.bib': ['B-IB', 'B-IB'], 'l9110d.ma1': ['Motor A +', 'Motor A +'], 'l9110d.ma2': ['Motor A −', 'Motor A −'], 'l9110d.mb1': ['Motor B +', 'Motor B +'], 'l9110d.mb2': ['Motor B −', 'Motor B −'],
  'l9110.ma': ['Motor A +', 'Motor A +'], 'l9110.mb': ['Motor A −', 'Motor A −'], 'axis.end': ['fin de course', 'قاطع نهاية الشوط']
};
/* lettre et couleur du module équivalent sur la SignoBoard */
const SB = { led: 'A', ledmod: 'A', rgb: 'D', rgbmod: 'D', sonar: 'E', bt: 'F', oled: 'H', button: 'J', btnmod: 'J', keys: 'J', ldr: 'K', ldrmod: 'K', seg7: 'G', l298: 'L', l9110: 'L', l9110d: 'L', motor: 'L', dht: 'M', buzzer: 'N', servo: 'O' }, SBC = { L: '#EE7F2F', O: '#EE7F2F', N: '#9B6FDE', F: '#1FA898' };
const side = [['a', 'b'], [['côté 1', 'الطرف 1'], ['côté 2', 'الطرف 2']]];
const term = (type, t) => T[type + '.' + t] || (side[0].includes(t) && !/mod|gate|latch/.test(type) ? side[1][side[0].indexOf(t)] : [/^GND\d$/.test(t) ? 'GND' : t === '-' ? '−' : /^(k|c|r)\d$/.test(t) ? (t[0] === 'k' ? String(+t[1] + 1) : t.toUpperCase()) : /^[a-z]|^\d+v$/.test(t) ? t.toUpperCase() : t, null]);
const api = { C, FAM, badge: t => [SB[t] || '', SBC[SB[t]] || (t === 'uln' || t === 'a4988' || t === 'axis' ? '#EE7F2F' : FAM[C[t][2]][2])], term: (type, t, ar) => { const x = term(type, t); return ar && x[1] ? x[1] : x[0]; } };
if (typeof module !== 'undefined') module.exports = api; else r.HUB_COMP = api;
})(typeof window !== 'undefined' ? window : globalThis);

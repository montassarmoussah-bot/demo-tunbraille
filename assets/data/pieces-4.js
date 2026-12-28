/* Hub STEM4ALL · cours des composants, 4 : les pièces ajoutées avec les activités Arduino · by TunBraille · Project STEM4ALL
   Même format que pieces-1.js. */
(function (r) {
'use strict';
const H = r.HUB_PIECES = r.HUB_PIECES || { B: [], S: {}, P: {} };

Object.assign(H.S, {
  lcd: ['Arduino, Liquid Crystal Displays', 'https://docs.arduino.cc/learn/electronics/lcd-displays/'],
  lcd2: ['SunFounder, écran LCD I2C', 'https://docs.sunfounder.com/projects/sf-components/en/latest/component_i2c_lcd.html'],
  lcd3: ['Wikipedia, Liquid-crystal display', 'https://en.wikipedia.org/wiki/Liquid-crystal_display'],
  rtc: ['Adafruit, DS3231', 'https://learn.adafruit.com/adafruit-ds3231-precision-rtc-breakout/overview'],
  rtc2: ['University of Illinois, DS3231 (notice)', 'https://courses.physics.illinois.edu/PHYS371/sp2023/code/DS3231.pdf'],
  rtc3: ['Forum Arduino, la pile du module ZS-042', 'https://forum.arduino.cc/t/zs-042-ds3231-rtc-module/268862'],
  joy: ['SparkFun, Thumb Joystick', 'https://learn.sparkfun.com/tutorials/thumb-joystick-hookup-guide'],
  joy2: ['SparkFun, comment marche un joystick', 'https://learn.sparkfun.com/tutorials/thumb-joystick-hookup-guide/how-does-an-analog-thumb-joystick-work'],
  pir: ['Adafruit, PIR Motion Sensor', 'https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/overview'],
  pir2: ['Adafruit, How PIRs Work', 'https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor/how-pirs-work'],
  wien: ['HyperPhysics, loi de Wien', 'https://hyperphysics.gsu.edu/hbase/wien.html'],
  nec: ['SB-Projects, NEC Protocol', 'https://www.sbprojects.net/knowledge/ir/nec.php'],
  tsop: ['Vishay, TSOP382 (notice)', 'https://www.vishay.com/docs/82491/tsop382.pdf'],
  irlib: ['Bibliothèque Arduino-IRremote', 'https://github.com/Arduino-IRremote/Arduino-IRremote'],
  rfid: ['NXP, MFRC522', 'https://www.nxp.com/products/rfid-nfc/nfc-hf/nfc-readers/standard-performance-mifare-and-ntag-frontend:MFRC52202HN1'],
  rfid2: ['Bibliothèque MFRC522', 'https://github.com/miguelbalboa/rfid'],
  induc: ['HyperPhysics, loi de Faraday', 'https://hyperphysics.gsu.edu/hbase/electric/farlaw.html'],
  sr: ['Texas Instruments, SN74HC595', 'https://www.ti.com/product/SN74HC595'],
  sr2: ['Arduino, Guide to Shift Out', 'https://docs.arduino.cc/tutorials/communication/guide-to-shift-out/'],
  bulb: ['Penn State, Incandescent Bulbs', 'https://courses.ems.psu.edu/egee102/node/2364'],
  bulb2: ['Fluke, la résistance d’un filament', 'https://www.fluke.com/en-us/learn/blog/energy-efficiency/say-goodbye-to-the-incandescent-lightbulb']
});

Object.assign(H.P, {

/* ------------------------------------------------------------ écran LCD */
lcd: {
  q: ['Un écran qui écrit deux lignes de seize lettres.', 'شاشة تكتب سطرين من ستّة عشر حرفاً.'],
  p: {
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    vcc: ['VCC', 'VCC', 'L’alimentation, 5 V.', 'التغذية، 5 V.'],
    sda: ['données (SDA)', 'البيانات (SDA)', 'Porte les lettres. A4 sur l’Uno.', 'يحمل الحروف. A4 على Uno.'],
    scl: ['horloge (SCL)', 'الساعة (SCL)', 'Donne le rythme. A5 sur l’Uno.', 'يعطي الإيقاع. A5 على Uno.']
  },
  h: ['Pense à un mur de petits volets devant une lampe. Chaque volet s’ouvre ou se ferme, et les volets ouverts dessinent la lettre.',
    'فكّر في جدار من نوافذ صغيرة أمام مصباح. كل نافذة تنفتح أو تنغلق، والنوافذ المفتوحة ترسم الحرف.'],
  c: [
    ['Entre deux vitres se trouve un cristal liquide. Une petite tension fait tourner ses molécules : la lumière passe, ou ne passe plus. L’écran ne fabrique pas de lumière, une LED l’éclaire par derrière.',
      'بين لوحين زجاجيين توجد بلّورات سائلة. جهد صغير يدير جزيئاتها: يمرّ الضوء أو لا يمرّ. الشاشة لا تصنع الضوء، بل يضيئها مصباح LED من الخلف.'],
    ['Une puce connaît le dessin de chaque lettre, dans une case de 5 points sur 8. La carte envoie seulement le numéro de la lettre. Un petit circuit au dos reçoit ces numéros en I2C.',
      'تعرف شريحة رسم كل حرف في خانة من 5 نقاط على 8. ترسل البطاقة رقم الحرف فقط. دارة صغيرة في الخلف تستقبل هذه الأرقام بـ I2C.']
  ],
  f: [
    [['points = cases × 40', 'النقاط = الخانات × 40'], ['Une case a {5 × 8 = 40} points.', 'في الخانة الواحدة {5 × 8 = 40} نقطة.'], ['Tout l’écran : {32 × 40 = 1280} points.', 'الشاشة كلها: {32 × 40 = 1280} نقطة.']]
  ],
  b: [
    ['GND vers GND, VCC vers 5 V.', 'GND إلى GND وVCC إلى 5 V.'],
    ['SDA vers A4, SCL vers A5.', 'SDA إلى A4 وSCL إلى A5.'],
    ['Installe la bibliothèque LiquidCrystal I2C.', 'ثبّت مكتبة LiquidCrystal I2C.'],
    ['Rien ne se voit, ou une rangée de carrés ? Tourne la petite vis bleue au dos : elle règle le contraste.', 'لا يظهر شيء أو يظهر صفّ من المربّعات؟ أدر البرغي الأزرق الصغير في الخلف: يضبط التباين.']
  ],
  e: ['Si l’écran s’allume sans rien écrire, son adresse est peut-être {0x3F} au lieu de {0x27}. Il ne connaît pas non plus les lettres arabes ni les accents.',
    'إذا أضاءت الشاشة دون كتابة فقد يكون عنوانها {0x3F} عوض {0x27}. وهي لا تعرف الحروف العربية ولا الحركات اللاتينية.'],
  t: ['Une plaque épaisse avec une vitre rectangulaire et un trou de vis à chaque coin. Au dos, une petite carte porte quatre broches sur un côté. Les lettres ne se sentent pas avec les doigts : ajoute un son.',
    'لوحة سميكة فيها زجاج مستطيل وثقب برغي في كل زاوية. في الخلف بطاقة صغيرة عليها أربعة دبابيس في جهة. لا تُحَسّ الحروف بالأصابع: أضف صوتاً.'],
  z: [
    [['Combien de lettres tiennent sur l’écran ?', 'كم حرفاً تتّسع له الشاشة؟'], ['16', '32', '1280'], 1, ['Deux lignes de seize : {2 × 16 = 32}.', 'سطران من ستّة عشر: {2 × 16 = 32}.']],
    [['D’où vient la lumière ?', 'من أين يأتي الضوء؟'], [['D’une LED placée derrière', 'من مصباح LED في الخلف'], ['De chaque lettre', 'من كل حرف'], ['Du câble SDA', 'من السلك SDA']], 0, ['Le cristal liquide laisse passer la lumière ou la bloque.', 'البلّورات السائلة تمرّر الضوء أو تحجبه.']]
  ],
  s: ['lcd', 'lcd2', 'lcd3']
},

/* ------------------------------------------------------------ horloge */
rtc: {
  q: ['Une petite horloge qui garde l’heure, même quand la carte est débranchée.', 'ساعة صغيرة تحفظ الوقت حتى عندما تكون البطاقة منزوعة.'],
  p: {
    scl: ['horloge du bus (SCL)', 'ساعة الناقل (SCL)', 'Donne le rythme de la conversation. A5 sur l’Uno.', 'يعطي إيقاع المحادثة. A5 على Uno.'],
    sda: ['données (SDA)', 'البيانات (SDA)', 'L’heure passe par ici. A4 sur l’Uno.', 'يمرّ الوقت من هنا. A4 على Uno.'],
    vcc: ['VCC', 'VCC', 'L’alimentation : 3,3 V ou 5 V.', 'التغذية: 3,3 V أو 5 V.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.']
  },
  h: ['Pense à une montre collée à côté de ta carte. Elle a sa propre pile, alors elle continue à compter pendant que tout le reste dort.',
    'فكّر في ساعة يد ملصقة بجانب بطاقتك. لها بطاريتها الخاصة، فتواصل العدّ بينما ينام كل شيء آخر.'],
  c: [
    ['Dedans, un cristal de quartz vibre 32 768 fois par seconde. La puce divise ce nombre par 2, quinze fois de suite. Il reste un battement par seconde.',
      'في الداخل بلّورة كوارتز تهتزّ 32 768 مرّة في الثانية. تقسم الشريحة هذا العدد على 2 خمس عشرة مرّة متتالية. تبقى نبضة واحدة في الثانية.'],
    ['Un quartz va un peu plus vite ou plus lentement selon la température. Le DS3231 mesure sa propre température et corrige. Entre 0 et 40 °C, il se trompe au plus de 2 secondes sur un million.',
      'يسرع الكوارتز أو يبطئ قليلاً حسب الحرارة. يقيس DS3231 حرارته بنفسه ويصحّح. بين 0 و40 °C لا يتجاوز خطؤه ثانيتين في المليون.']
  ],
  f: [
    ['32768 = 2 × 2 × … × 2', ['Quinze fois le nombre 2. C’est pour cela qu’on taille le quartz à cette valeur.', 'خمس عشرة مرّة العدد 2. لهذا يُقطع الكوارتز على هذه القيمة.'], ['Après trois divisions : {32768 ÷ 8 = 4096}.', 'بعد ثلاث قسمات: {32768 ÷ 8 = 4096}.']],
    [['erreur = 2 × secondes ÷ 1000000', 'الخطأ = 2 × الثواني ÷ 1000000'], ['Au pire, au bout d’un an.', 'في أسوأ حالة بعد سنة.'], ['{2 × 31536000 ÷ 1000000 = 63 s}, une minute.', '{2 × 31536000 ÷ 1000000 = 63 s}، أي دقيقة.']]
  ],
  b: [
    ['Glisse la pile dans son logement, le côté + vers le haut.', 'أدخل البطارية في مكانها والوجه + إلى أعلى.'],
    ['GND vers GND, VCC vers 5 V ou 3,3 V.', 'GND إلى GND وVCC إلى 5 V أو 3,3 V.'],
    ['SDA vers A4, SCL vers A5.', 'SDA إلى A4 وSCL إلى A5.'],
    ['Installe la bibliothèque RTClib, puis règle l’heure une seule fois.', 'ثبّت مكتبة RTClib ثم اضبط الوقت مرّة واحدة.']
  ],
  e: ['Le module bleu courant (ZS-042) essaie de recharger sa pile. Une CR2032 ne se recharge pas : avec elle, alimente le module en 3,3 V, ou mets une pile LIR2032.',
    'الوحدة الزرقاء الشائعة (ZS-042) تحاول شحن بطاريتها. بطارية CR2032 لا تُشحن: معها غذِّ الوحدة بـ 3,3 V، أو ضع بطارية LIR2032.'],
  t: ['Une petite carte avec un disque plat, lisse et froid : la pile. Six broches sortent d’un bord : 32K, SQW, SCL, SDA, VCC, GND, de gauche à droite quand la pile est au-dessus.',
    'بطاقة صغيرة عليها قرص مسطّح أملس وبارد: البطارية. ستّة دبابيس تخرج من حافة: 32K ثم SQW ثم SCL ثم SDA ثم VCC ثم GND، من اليسار إلى اليمين عندما تكون البطارية إلى أعلى.'],
  z: [
    [['À quoi sert la pile ronde ?', 'ما دور البطارية المستديرة؟'], [['À compter quand la carte est éteinte', 'مواصلة العدّ عندما تكون البطاقة مطفأة'], ['À alimenter la carte Uno', 'تغذية بطاقة Uno'], ['À éclairer l’écran', 'إضاءة الشاشة']], 0, ['L’horloge ne s’arrête jamais, alors l’heure reste juste.', 'لا تتوقّف الساعة أبداً فيبقى الوقت صحيحاً.']],
    [['Combien de vibrations du quartz font une seconde ?', 'كم اهتزازة للكوارتز تساوي ثانية؟'], ['60', '1000', '32 768'], 2, ['On divise ce nombre par 2 quinze fois, et on obtient 1.', 'نقسم هذا العدد على 2 خمس عشرة مرّة فنحصل على 1.']]
  ],
  s: ['rtc', 'rtc2', 'rtc3']
},

/* ------------------------------------------------------------ joystick */
joy: {
  q: ['Un manche qui donne deux positions à la fois : de côté et de haut en bas.', 'عصا تعطي موضعين في الوقت نفسه: جانبياً وعمودياً.'],
  p: {
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    vcc: ['+5V', '+5V', 'L’alimentation, 5 V.', 'التغذية، 5 V.'],
    x: ['VRx', 'VRx', 'Position de côté. Va à une entrée analogique.', 'الموضع الجانبي. يذهب إلى مدخل تماثلي.'],
    y: ['VRy', 'VRy', 'Position de haut en bas. Va à une autre entrée analogique.', 'الموضع العمودي. يذهب إلى مدخل تماثلي آخر.'],
    sw: ['SW', 'SW', 'Le bouton du manche. Il se ferme quand on appuie dessus.', 'زر العصا. ينغلق عندما نضغط عليها.']
  },
  h: ['Pense à la manette d’un jeu vidéo. Sous le manche se cachent deux boutons tournants : l’un suit les mouvements de côté, l’autre ceux de haut en bas.',
    'فكّر في ذراع لعبة فيديو. تحت العصا زرّان دوّاران: أحدهما يتبع الحركة الجانبية والآخر الحركة العمودية.'],
  c: [
    ['Chaque bouton tournant est un potentiomètre : il partage le 5 V en deux. Un ressort ramène le manche au milieu, où chaque sortie donne environ la moitié, 2,5 V.',
      'كل زر دوّار هو مقاومة متغيّرة: يقسم 5 V إلى جزأين. نابض يعيد العصا إلى الوسط حيث يعطي كل مخرج النصف تقريباً، أي 2,5 V.'],
    ['Quand tu enfonces le manche, un contact relie SW à GND. Avec {INPUT_PULLUP}, la carte lit alors {LOW}.',
      'عندما تضغط على العصا يصل تماسّ SW بـ GND. مع {INPUT_PULLUP} تقرأ البطاقة عندها {LOW}.']
  ],
  f: [[['lecture = 1023 × U ÷ 5', 'القراءة = 1023 × U ÷ 5'], ['U : tension de VRx ou de VRy, en volts.', 'U: جهد VRx أو VRy بالفولت.'], ['Au repos : {1023 × 2,5 ÷ 5 = 512}, à peu près.', 'في الراحة: {1023 × 2,5 ÷ 5 = 512} تقريباً.']]],
  d: { h: [['Le manche', 'العصا'], ['VRx', 'VRx'], ['VRy', 'VRy']], r: [[['au repos', 'في الراحة'], ['environ 512', 'حوالي 512'], ['environ 512', 'حوالي 512']], [['à fond d’un côté', 'إلى أقصى جهة'], ['0', '0'], ['environ 512', 'حوالي 512']], [['à fond de l’autre', 'إلى أقصى الجهة الأخرى'], ['1023', '1023'], ['environ 512', 'حوالي 512']]] },
  b: [
    ['GND vers GND, +5V vers 5 V.', 'GND إلى GND و+5V إلى 5 V.'],
    ['VRx vers A0, VRy vers A1.', 'VRx إلى A0 وVRy إلى A1.'],
    ['SW vers une broche numérique, par exemple 2, avec {INPUT_PULLUP}.', 'SW إلى منفذ رقمي، مثلاً 2، مع {INPUT_PULLUP}.'],
    ['Lis les valeurs au repos et à fond : note-les pour ton programme.', 'اقرأ القيم في الراحة وفي الأقصى: سجّلها لبرنامجك.']
  ],
  e: ['Au repos, il ne donne jamais tout à fait 512. Garde une zone calme au milieu, par exemple de 480 à 540, sinon ton robot avance tout seul.',
    'في الراحة لا يعطي أبداً 512 بالضبط. اترك منطقة هادئة في الوسط، مثلاً من 480 إلى 540، وإلا سار الروبوت وحده.'],
  t: ['Un petit champignon en plastique qui penche dans tous les sens et revient au centre. Il s’enfonce avec un clic. Cinq broches sur un bord, dans l’ordre : GND, +5V, VRx, VRy, SW.',
    'فطر بلاستيكي صغير يميل في كل الاتجاهات ويعود إلى الوسط. ينغرز مع صوت «كليك». خمسة دبابيس على حافة بالترتيب: GND ثم +5V ثم VRx ثم VRy ثم SW.'],
  z: [
    [['Combien de potentiomètres y a-t-il dedans ?', 'كم مقاومة متغيّرة في الداخل؟'], ['1', '2', '5'], 1, ['Un par direction.', 'واحدة لكل اتجاه.']],
    [['Le manche est au repos. La carte lit environ :', 'العصا في الراحة. تقرأ البطاقة حوالي:'], ['0', '512', '1023'], 1, ['Le milieu de l’échelle de 0 à 1023.', 'وسط السلّم من 0 إلى 1023.']]
  ],
  s: ['joy', 'joy2']
},

/* ------------------------------------------------------------ détecteur de mouvement */
pir: {
  q: ['Il sent la chaleur d’un corps qui bouge et prévient la carte.', 'يحسّ بحرارة جسم يتحرّك وينبّه البطاقة.'],
  p: {
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    out: ['OUT', 'OUT', 'Donne HIGH quand ça bouge.', 'يعطي HIGH عند وجود حركة.'],
    vcc: ['VCC', 'VCC', 'L’alimentation, 5 V.', 'التغذية، 5 V.']
  },
  h: ['Pense à deux yeux qui voient seulement la chaleur. Quand tu passes, un œil te voit avant l’autre. Cette différence dit que quelque chose bouge.',
    'فكّر في عينين لا تريان إلا الحرارة. عندما تمرّ تراك عين قبل الأخرى. هذا الفرق يقول إن شيئاً يتحرّك.'],
  c: [
    ['Tout corps tiède envoie une lumière invisible, l’infrarouge. Le capteur contient deux plaques sensibles à cette lumière. Si rien ne bouge, elles reçoivent la même chose et s’annulent.',
      'كل جسم دافئ يرسل ضوءاً غير مرئي هو الأشعّة تحت الحمراء. في الحسّاس صفيحتان تتأثّران بهذا الضوء. إذا لم يتحرّك شيء تستقبلان الشيء نفسه فتلغي إحداهما الأخرى.'],
    ['Quand quelqu’un passe, une plaque reçoit plus que l’autre et la sortie monte. Le dôme blanc est fait de petites loupes plates, les lentilles de Fresnel. Elles rassemblent la chaleur et élargissent la vue.',
      'عندما يمرّ أحد تستقبل صفيحة أكثر من الأخرى فيرتفع المخرج. القبّة البيضاء عدسات صغيرة مسطّحة تسمّى عدسات فرينل. تجمع الحرارة وتوسّع مجال الرؤية.']
  ],
  f: [['λ = 2898 ÷ T', ['λ : longueur d’onde en micromètres. T : température en kelvins, soit °C + 273.', 'λ: طول الموجة بالميكرومتر. ‏T: الحرارة بالكلفن، أي °C + 273.'], ['Un corps à 37 °C : {2898 ÷ 310 = 9,3 µm}. L’œil s’arrête à 0,7 µm.', 'جسم حرارته 37 °C: {2898 ÷ 310 = 9,3 µm}. تتوقّف العين عند 0,7 µm.']]],
  b: [
    ['VCC vers 5 V, GND vers GND, OUT vers une broche.', 'VCC إلى 5 V وGND إلى GND وOUT إلى منفذ.'],
    ['Attends une minute sans bouger devant lui, le temps qu’il se règle.', 'انتظر دقيقة دون حركة أمامه حتى يضبط نفسه.'],
    ['Règle la distance et la durée avec les deux vis orange.', 'اضبط المسافة والمدّة بالبرغيين البرتقاليين.'],
    ['Place-le loin du soleil, d’un radiateur ou d’un ventilateur.', 'ضعه بعيداً عن الشمس أو المدفأة أو المروحة.']
  ],
  e: ['Il ne voit pas une personne immobile : dans une pièce équipée, la lumière s’éteint si tu ne bouges plus. Il ne voit pas non plus à travers une vitre.',
    'لا يرى شخصاً ساكناً: في غرفة مجهّزة به ينطفئ الضوء إذا توقّفت عن الحركة. ولا يرى أيضاً عبر الزجاج.'],
  t: ['Un dôme en plastique à petites facettes, comme un demi-ballon. Dessous, une carte carrée avec trois broches sur un bord et deux petites vis de réglage.',
    'قبّة بلاستيكية بأوجه صغيرة مثل نصف كرة. تحتها بطاقة مربّعة عليها ثلاثة دبابيس على حافة وبرغيان صغيران للضبط.'],
  z: [
    [['Une personne ne bouge plus. La sortie finit par passer à :', 'شخص توقّف عن الحركة. يصبح المخرج في النهاية:'], ['HIGH', 'LOW', '512'], 1, ['Les deux plaques reçoivent de nouveau la même chaleur.', 'تستقبل الصفيحتان الحرارة نفسها من جديد.']],
    [['À quoi sert le dôme blanc ?', 'ما دور القبّة البيضاء؟'], [['À rassembler la chaleur et élargir la vue', 'تجميع الحرارة وتوسيع مجال الرؤية'], ['À éclairer la pièce', 'إضاءة الغرفة'], ['À protéger de la pluie', 'الحماية من المطر']], 0, ['Il est fait de petites lentilles.', 'هي مكوّنة من عدسات صغيرة.']]
  ],
  s: ['pir', 'pir2', 'wien']
},

/* ------------------------------------------------------------ récepteur infrarouge */
ir: {
  q: ['Il reçoit les messages d’une télécommande, faits d’éclairs de lumière invisible.', 'يستقبل رسائل جهاز التحكّم، وهي ومضات من ضوء غير مرئي.'],
  p: {
    out: ['signal (OUT)', 'الإشارة (OUT)', 'Patte de gauche, la bosse vers toi. Va à une broche.', 'الساق اليسرى والجزء البارز نحوك. تذهب إلى منفذ.'],
    gnd: ['− (GND)', '− (GND)', 'Patte du milieu.', 'الساق الوسطى.'],
    vcc: ['+ (5 V)', '+ (5 V)', 'Patte de droite. De 2,5 à 5,5 V.', 'الساق اليمنى. من 2,5 إلى 5,5 V.']
  },
  h: ['Pense à quelqu’un qui te parle avec une lampe de poche, en faisant des pauses courtes et des pauses longues. La télécommande fait pareil, avec une lumière que l’œil ne voit pas.',
    'فكّر في شخص يكلّمك بمصباح يدوي، مع توقّفات قصيرة وأخرى طويلة. يفعل جهاز التحكّم الشيء نفسه بضوء لا تراه العين.'],
  c: [
    ['Pendant un éclair, la LED de la télécommande s’allume et s’éteint 38 000 fois par seconde. Le récepteur n’écoute que ce rythme. Il ignore ainsi le soleil et les lampes.',
      'أثناء الومضة يشتعل مصباح جهاز التحكّم وينطفئ 38 000 مرّة في الثانية. لا يستمع المستقبل إلا إلى هذا الإيقاع، فيتجاهل الشمس والمصابيح.'],
    ['Un message NEC commence par un long éclair de 9 ms, puis envoie 32 bits. C’est la pause après chaque éclair qui compte : courte pour un 0, longue pour un 1.',
      'تبدأ رسالة NEC بومضة طويلة مدّتها 9 ms ثم ترسل 32 بتاً. المهمّ هو التوقّف بعد كل ومضة: قصير للرقم 0 وطويل للرقم 1.']
  ],
  f: [['T = 1 ÷ f', ['Durée d’un battement à 38 kHz.', 'مدّة نبضة واحدة عند 38 kHz.'], ['{1 ÷ 38000 = 0,000026 s = 26 µs}', '{1 ÷ 38000 = 0,000026 s = 26 µs}']]],
  d: { h: [['Bit', 'البتّ'], ['Éclair', 'الومضة'], ['Pause', 'التوقّف']], r: [['0', '562 µs', '562 µs'], ['1', '562 µs', '1687 µs']] },
  b: [
    ['Tiens la bosse vers toi : signal, GND, puis +.', 'أمسكه والجزء البارز نحوك: الإشارة ثم GND ثم +.'],
    ['Signal vers une broche, par exemple 7.', 'الإشارة إلى منفذ، مثلاً 7.'],
    ['GND vers GND, + vers 5 V.', 'GND إلى GND و+ إلى 5 V.'],
    ['Installe la bibliothèque IRremote et lis le code de chaque touche.', 'ثبّت مكتبة IRremote واقرأ رمز كل زر.']
  ],
  e: ['L’ordre des pattes change d’un modèle à l’autre. Avec + et − inversés, la pièce chauffe et meurt : lis la notice avant de brancher.',
    'يتغيّر ترتيب الأرجل من نوع إلى آخر. إذا قلبت + و− تسخن القطعة وتتلف: اقرأ الوثيقة قبل التوصيل.'],
  t: ['Un petit bloc noir et lisse, avec une bosse ronde sur le devant et trois pattes dessous.',
    'قطعة سوداء صغيرة ملساء، في واجهتها جزء مستدير بارز وتحتها ثلاث أرجل.'],
  z: [
    [['Dans un message NEC, un 1 se reconnaît à :', 'في رسالة NEC نعرف الرقم 1 من:'], [['une pause plus longue', 'توقّف أطول'], ['un éclair plus fort', 'ومضة أقوى'], ['une autre couleur', 'لون آخر']], 0, ['Les éclairs sont tous pareils. Seule la pause change.', 'الومضات متشابهة كلها. التوقّف وحده يتغيّر.']],
    [['Pourquoi 38 000 battements par seconde ?', 'لماذا 38 000 نبضة في الثانية؟'], [['Pour ne pas confondre avec les lampes', 'حتى لا يختلط بضوء المصابيح'], ['Pour éclairer plus loin', 'للإضاءة أبعد'], ['Pour économiser les touches', 'لتوفير الأزرار']], 0, ['Le récepteur filtre ce rythme et ignore le reste.', 'يرشّح المستقبل هذا الإيقاع ويتجاهل الباقي.']]
  ],
  s: ['nec', 'tsop', 'irlib']
},

/* ------------------------------------------------------------ lecteur de badges */
rfid: {
  q: ['Il lit le numéro d’un badge posé devant lui, sans le toucher.', 'يقرأ رقم شارة أمامه دون أن يلمسها.'],
  p: {
    sda: ['SDA', 'SDA', 'Choisit ce lecteur. Broche 10.', 'يختار هذا القارئ. المنفذ 10.'],
    sck: ['SCK', 'SCK', 'Le rythme. Broche 13.', 'الإيقاع. المنفذ 13.'],
    mosi: ['MOSI', 'MOSI', 'Les données vers le lecteur. Broche 11.', 'البيانات نحو القارئ. المنفذ 11.'],
    miso: ['MISO', 'MISO', 'Les données vers la carte. Broche 12.', 'البيانات نحو البطاقة. المنفذ 12.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    rst: ['RST', 'RST', 'Redémarre le lecteur. Broche 9.', 'يعيد تشغيل القارئ. المنفذ 9.'],
    vcc: ['3.3V', '3.3V', 'L’alimentation : 3,3 V, jamais 5 V.', 'التغذية: 3,3 V وليس 5 V أبداً.']
  },
  h: ['Pense à quelqu’un qui dort et que tu réveilles en l’éclairant. Le lecteur envoie des ondes : elles réveillent le badge, et le badge dit son numéro.',
    'فكّر في شخص نائم توقظه بالضوء. يرسل القارئ موجات توقظ الشارة فتقول رقمها.'],
  c: [
    ['Sur le lecteur, un courant change de sens 13,56 millions de fois par seconde dans une bobine plate. Le badge contient aussi une bobine. Tout près, un courant y naît et alimente sa puce : c’est l’induction.',
      'في القارئ تيار يغيّر اتجاهه 13,56 مليون مرّة في الثانية داخل ملفّ مسطّح. في الشارة ملفّ أيضاً. عن قرب ينشأ فيه تيار يغذّي شريحتها: هذا هو الحثّ.'],
    ['La puce du badge renvoie son numéro, l’UID, souvent sur 4 octets. Le lecteur le donne à la carte par le bus SPI : un fil pour le rythme, un pour chaque sens, un pour choisir le lecteur.',
      'تعيد شريحة الشارة رقمها، أي UID، غالباً على 4 بايتات. يعطيه القارئ للبطاقة عبر ناقل SPI: سلك للإيقاع، وسلك لكل اتجاه، وسلك لاختيار القارئ.']
  ],
  f: [['N = 256 × 256 × 256 × 256', ['Nombre d’UID différents sur 4 octets.', 'عدد أرقام UID المختلفة على 4 بايتات.'], ['{N = 4294967296}, plus de 4 milliards.', '{N = 4294967296}، أي أكثر من 4 مليارات.']]],
  b: [
    ['3.3V vers 3.3V, GND vers GND.', '3.3V إلى 3.3V وGND إلى GND.'],
    ['SDA vers 10, MOSI vers 11, MISO vers 12, SCK vers 13.', 'SDA إلى 10 وMOSI إلى 11 وMISO إلى 12 وSCK إلى 13.'],
    ['RST vers 9. La broche IRQ reste libre.', 'RST إلى 9. يبقى المنفذ IRQ حرّاً.'],
    ['Installe la bibliothèque MFRC522 et lis l’UID de chaque badge.', 'ثبّت مكتبة MFRC522 واقرأ UID كل شارة.']
  ],
  e: ['L’UID se copie facilement : ne protège rien de précieux avec lui seul. Et un badge posé sur du métal ne répond plus.',
    'يُنسخ UID بسهولة: لا تحمِ به وحده شيئاً ثميناً. والشارة الموضوعة على معدن لا تجيب.'],
  t: ['Une carte plate et lisse, grande comme trois doigts, avec huit broches sur un petit côté. Le badge porte-clés est rond, l’autre a la forme d’une carte de bus.',
    'بطاقة مسطّحة ملساء بعرض ثلاث أصابع، عليها ثمانية دبابيس في جهة قصيرة. شارة المفاتيح مستديرة، والأخرى على شكل بطاقة الحافلة.'],
  z: [
    [['D’où vient l’énergie du badge ?', 'من أين تأتي طاقة الشارة؟'], [['D’une pile cachée', 'من بطارية مخفية'], ['Des ondes du lecteur', 'من موجات القارئ'], ['De la chaleur de la main', 'من حرارة اليد']], 1, ['La bobine du badge transforme les ondes en courant.', 'ملفّ الشارة يحوّل الموجات إلى تيار.']],
    [['Le lecteur RC522 s’alimente en :', 'يُغذّى القارئ RC522 بجهد:'], ['3,3 V', '5 V', '9 V'], 0, ['Le 5 V l’abîme.', '5 V يتلفه.']]
  ],
  s: ['rfid', 'rfid2', 'induc']
},

/* ------------------------------------------------------------ registre à décalage */
ic595: {
  q: ['Une puce qui transforme trois broches de la carte en huit sorties.', 'شريحة تحوّل ثلاثة منافذ من البطاقة إلى ثمانية مخارج.'],
  p: {
    qa: ['Q0 à Q7', 'Q0 إلى Q7', 'Les huit sorties : patte 15 pour Q0, pattes 1 à 7 pour les autres.', 'المخارج الثمانية: الدبّوس 15 لـ Q0 والدبابيس من 1 إلى 7 للبقية.'],
    gnd: ['8 : GND', '8: ‏GND', 'Va au GND.', 'يذهب إلى GND.'],
    q7s: ['9 : Q7S', '9: ‏Q7S', 'Passe les bits à une deuxième puce.', 'يمرّر البتات إلى شريحة ثانية.'],
    mr: ['10 : MR', '10: ‏MR', 'Au 5 V. À GND, elle efface tout.', 'على 5 V. إذا وُصل بـ GND يمحو كل شيء.'],
    sh: ['11 : SHCP', '11: ‏SHCP', 'L’horloge : à chaque battement, un bit entre.', 'الساعة: مع كل نبضة يدخل بتّ.'],
    st: ['12 : STCP', '12: ‏STCP', 'Le verrou : il montre les huit bits d’un coup.', 'القفل: يُظهر البتات الثمانية دفعة واحدة.'],
    oe: ['13 : OE', '13: ‏OE', 'À GND, les sorties marchent.', 'على GND تعمل المخارج.'],
    ds: ['14 : DS', '14: ‏DS', 'Les données : les bits entrent ici, un par un.', 'البيانات: تدخل البتات من هنا واحداً واحداً.'],
    vcc: ['16 : VCC', '16: ‏VCC', 'De 2 à 6 V.', 'من 2 إلى 6 V.']
  },
  h: ['Pense à huit enfants qui entrent un par un dans un couloir. Quand le huitième est entré, on ouvre tous les rideaux en même temps.',
    'فكّر في ثمانية أطفال يدخلون ممرّاً واحداً واحداً. عندما يدخل الثامن نفتح كل الستائر في الوقت نفسه.'],
  c: [
    ['Dedans, huit petites mémoires se suivent. À chaque battement d’horloge, chacune donne son bit à la suivante, et la première prend le bit présent sur DS. C’est un registre à décalage.',
      'في الداخل ثماني ذاكرات صغيرة متتالية. مع كل نبضة ساعة تعطي كل واحدة بتّها إلى التالية، وتأخذ الأولى البتّ الموجود على DS. هذا هو سجلّ الإزاحة.'],
    ['Une deuxième rangée de mémoires tient les sorties. Elle copie la première seulement quand le verrou monte. Les LED ne clignotent donc pas pendant l’envoi.',
      'صفّ ثانٍ من الذاكرات يمسك المخارج. ينسخ الأول فقط عندما يرتفع القفل. لذلك لا تومض المصابيح أثناء الإرسال.']
  ],
  f: [
    [['sorties = 8 × puces', 'المخارج = 8 × الشرائح'], ['Relie Q7S d’une puce au DS de la suivante.', 'صل Q7S لشريحة بـ DS للتي بعدها.'], ['Trois puces : {8 × 3 = 24} sorties, toujours avec 3 broches.', 'ثلاث شرائح: {8 × 3 = 24} مخرجاً، ودائماً بثلاثة منافذ.']],
    ['I = (5 − 2) ÷ 470', ['Courant d’une LED rouge avec 470 Ω.', 'تيار مصباح أحمر مع 470 Ω.'], ['{3 ÷ 470 = 0,0064 A = 6,4 mA}', '{3 ÷ 470 = 0,0064 A = 6,4 mA}']]
  ],
  b: [
    ['Pose la puce à cheval sur le sillon, encoche à gauche.', 'ضع الشريحة فوق الأخدود والشقّ إلى اليسار.'],
    ['VCC et MR vers 5 V. GND et OE vers GND.', 'VCC وMR إلى 5 V. ‏GND وOE إلى GND.'],
    ['DS vers 11, SHCP vers 13, STCP vers 10.', 'DS إلى 11 وSHCP إلى 13 وSTCP إلى 10.'],
    ['Une LED et sa résistance de 470 Ω sur chaque sortie.', 'مصباح LED ومقاومته 470 Ω على كل مخرج.']
  ],
  e: ['La puce entière supporte 70 mA. Huit LED à 20 mA en demanderaient 160 : garde environ 6 mA par LED.',
    'تتحمّل الشريحة كلها 70 mA. ثمانية مصابيح بـ 20 mA تطلب 160: اكتفِ بحوالي 6 mA لكل مصباح.'],
  t: ['Un rectangle de plastique avec huit pattes de chaque côté et une encoche en demi-lune sur un petit bord. Encoche à gauche, la patte 1 est en bas à gauche.',
    'مستطيل بلاستيكي له ثماني أرجل في كل جهة وشقّ على شكل نصف هلال في حافة قصيرة. عندما يكون الشقّ إلى اليسار تكون الساق 1 في الأسفل يساراً.'],
  z: [
    [['Combien de broches de la carte pour commander 24 LED avec trois puces ?', 'كم منفذاً من البطاقة للتحكّم في 24 مصباحاً بثلاث شرائح؟'], ['3', '9', '24'], 0, ['Les puces se passent les bits l’une à l’autre.', 'تمرّر الشرائح البتات بعضها إلى بعض.']],
    [['Quand les LED prennent-elles leur nouvel état ?', 'متى تأخذ المصابيح حالتها الجديدة؟'], [['À chaque bit', 'مع كل بتّ'], ['Quand le verrou monte', 'عندما يرتفع القفل'], ['Quand on coupe le courant', 'عندما نقطع التيار']], 1, ['STCP copie les huit bits vers les sorties.', 'ينسخ STCP البتات الثمانية إلى المخارج.']]
  ],
  s: ['sr', 'sr2']
},

/* ------------------------------------------------------------ barrette de LED */
bar8: {
  q: ['Huit LED alignées sur une petite carte, chacune avec sa résistance.', 'ثمانية مصابيح في صفّ على بطاقة صغيرة، لكل واحد مقاومته.'],
  p: {
    q0: ['LED 1 à 8', 'المصابيح 1 إلى 8', 'Huit broches. HIGH allume la LED.', 'ثمانية منافذ. HIGH يشعل المصباح.'],
    gnd: ['GND', 'GND', 'Le retour des huit LED.', 'عودة المصابيح الثمانية.']
  },
  h: ['Pense aux huit fenêtres d’une maison la nuit. Chaque fil allume une seule fenêtre, et toutes partagent le même retour.',
    'فكّر في ثماني نوافذ لبيت في الليل. كل سلك يضيء نافذة واحدة، وكلها تتقاسم طريق العودة نفسه.'],
  c: [
    ['Chaque LED a son fil et sa résistance. Les huit courants se rejoignent dans GND : ce fil porte donc la somme des huit.',
      'لكل مصباح سلكه ومقاومته. تلتقي التيارات الثمانية في GND: لذلك يحمل هذا السلك مجموعها.'],
    ['Avec huit LED, on écrit un nombre de 0 à 255. Chaque LED vaut le double de sa voisine de droite : 1, 2, 4, 8, 16, 32, 64, 128. C’est l’écriture binaire.',
      'بثمانية مصابيح نكتب عدداً من 0 إلى 255. كل مصباح يساوي ضعف جاره من اليمين: 1 ثم 2 ثم 4 ثم 8 ثم 16 ثم 32 ثم 64 ثم 128. هذه هي الكتابة الثنائية.']
  ],
  f: [
    ['I = (5 − 2) ÷ 470', ['Courant d’une LED rouge avec sa résistance de 470 Ω.', 'تيار مصباح أحمر مع مقاومته 470 Ω.'], ['{3 ÷ 470 = 0,0064 A = 6,4 mA}', '{3 ÷ 470 = 0,0064 A = 6,4 mA}']],
    [['total = 8 × I', 'المجموع = 8 × I'], ['Quand les huit LED sont allumées.', 'عندما تشتعل المصابيح الثمانية.'], ['{8 × 6,4 = 51 mA}', '{8 × 6,4 = 51 mA}']]
  ],
  b: [
    ['Relie GND au GND de la carte.', 'صل GND بـ GND البطاقة.'],
    ['Relie chaque broche à une sortie de la carte ou d’une puce 74HC595.', 'صل كل منفذ بمخرج من البطاقة أو من شريحة 74HC595.'],
    ['Allume les LED une par une pour vérifier l’ordre.', 'أشعل المصابيح واحداً واحداً للتحقّق من الترتيب.']
  ],
  e: ['Vérifie que ta barrette porte bien ses résistances : ce sont les petits rectangles noirs, un par LED. Sans elles, ajoute une résistance sur chaque fil.',
    'تأكّد أن في شريطك مقاوماته: هي المستطيلات السوداء الصغيرة، واحدة لكل مصباح. بدونها أضف مقاومة على كل سلك.'],
  t: ['Une réglette plate avec huit petits dômes en ligne. Neuf broches le long d’un bord : les huit LED, puis GND.',
    'مسطرة مسطّحة عليها ثماني قباب صغيرة في صفّ. تسعة دبابيس على طول الحافة: المصابيح الثمانية ثم GND.'],
  z: [
    [['Les LED 4, 2 et 1 sont allumées. Quel nombre est écrit ?', 'المصابيح 4 و2 و1 مشتعلة. ما العدد المكتوب؟'], ['3', '7', '421'], 1, ['On ajoute : {4 + 2 + 1 = 7}.', 'نجمع: {4 + 2 + 1 = 7}.']],
    [['Quel fil porte le plus de courant ?', 'أي سلك يحمل أكبر تيار؟'], [['Celui de la LED 1', 'سلك المصباح 1'], ['Celui de la LED 8', 'سلك المصباح 8'], ['GND', 'GND']], 2, ['Les huit courants y reviennent ensemble.', 'تعود فيه التيارات الثمانية معاً.']]
  ],
  s: ['led', 'sr2']
},

/* ------------------------------------------------------------ ampoule */
lampe: {
  q: ['Une ampoule à filament : un fil très fin chauffe jusqu’à briller.', 'مصباح بسلك رفيع جداً يسخن حتى يضيء.'],
  p: {
    '+': ['vis 1', 'البرغي 1', 'Le courant entre par ici, ou par l’autre vis : elle n’a pas de sens.', 'يدخل التيار من هنا أو من البرغي الآخر: ليس لها اتجاه.'],
    '-': ['vis 2', 'البرغي 2', 'Le courant ressort.', 'يخرج التيار.']
  },
  h: ['Pense à un morceau de fer dans le feu : il devient rouge, puis orange, puis presque blanc. Le filament fait la même chose, en une fraction de seconde.',
    'فكّر في قطعة حديد في النار: تصبح حمراء ثم برتقالية ثم تكاد تكون بيضاء. يفعل السلك الشيء نفسه في جزء من الثانية.'],
  c: [
    ['Le filament est en tungstène, un métal qui supporte plus de 2500 °C. Le courant le traverse avec peine, alors il chauffe et brille. Il n’y a pas d’air dans l’ampoule, sinon le filament brûlerait tout de suite.',
      'السلك من التنغستن، وهو معدن يتحمّل أكثر من 2500 °C. يمرّ فيه التيار بصعوبة فيسخن ويضيء. لا يوجد هواء داخل المصباح وإلا احترق السلك فوراً.'],
    ['Environ neuf dixièmes de l’énergie partent en chaleur. Une LED donne la même lumière avec bien moins de courant. C’est pour cela qu’elle a pris sa place à la maison.',
      'حوالي تسعة أعشار الطاقة تصبح حرارة. مصباح LED يعطي الضوء نفسه بتيار أقلّ بكثير. لذلك أخذ مكانه في البيت.']
  ],
  f: [
    ['P = U × I', ['P : puissance en watts.', 'P: القدرة بالواط.'], ['Sous 9 V : {9 × 0,2 = 1,8 W}', 'تحت 9 V: {9 × 0,2 = 1,8 W}']],
    ['R = U ÷ I', ['Résistance du filament chaud. À froid, il résiste environ dix fois moins.', 'مقاومة السلك الساخن. وهو بارد تكون أقلّ بعشر مرات تقريباً.'], ['{9 ÷ 0,2 = 45 Ω}', '{9 ÷ 0,2 = 45 Ω}']]
  ],
  b: [
    ['Visse l’ampoule dans son support.', 'ثبّت المصباح في حامله.'],
    ['Relie le + de la pile au COM du relais.', 'صل + البطارية بـ COM المرحّل.'],
    ['Relie le NO du relais à une vis de l’ampoule.', 'صل NO المرحّل ببرغي المصباح.'],
    ['Relie l’autre vis au − de la pile.', 'صل البرغي الآخر بـ − البطارية.']
  ],
  e: ['Ne la branche jamais sur une broche : elle demande 200 mA, dix fois trop. Et ne la touche pas quand elle est allumée, elle brûle.',
    'لا توصلها أبداً بمنفذ: تطلب 200 mA، أي عشرة أضعاف المسموح. ولا تلمسها وهي مشتعلة لأنها تحرق.'],
  t: ['Une boule de verre lisse sur un culot de métal rayé comme une vis. Allumée, elle chauffe : approche la main pour sentir la chaleur, sans toucher.',
    'كرة زجاجية ملساء على قاعدة معدنية محزّزة مثل البرغي. عندما تشتعل تسخن: قرّب يدك لتحسّ بالحرارة دون لمس.'],
  z: [
    [['La plus grande partie de l’énergie devient :', 'أكبر جزء من الطاقة يصبح:'], [['de la lumière', 'ضوءاً'], ['de la chaleur', 'حرارة'], ['du son', 'صوتاً']], 1, ['Environ 90 % de chaleur, 10 % de lumière.', 'حوالي 90 % حرارة و10 % ضوء.']],
    [['Pourquoi passer par un relais ?', 'لماذا نستعمل مرحّلاً؟'], [['Elle demande trop de courant pour une broche', 'لأنها تطلب تياراً أكبر ممّا يعطيه المنفذ'], ['Elle a un sens', 'لأن لها اتجاهاً'], ['Elle parle en I2C', 'لأنها تتحدّث بـ I2C']], 0, ['{200 mA} pour l’ampoule, {20 mA} pour la broche.', '{200 mA} للمصباح و{20 mA} للمنفذ.']]
  ],
  s: ['bulb', 'bulb2', 'rel']
}

});
if (typeof module !== 'undefined') module.exports = H;
})(typeof window !== 'undefined' ? window : globalThis);

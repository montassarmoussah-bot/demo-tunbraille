/* Hub STEM4ALL · cours des composants, 2 sur 3 : alimentation, sorties, capteurs et commandes · by TunBraille · Project STEM4ALL
   Même format que pieces-1.js. */
(function (r) {
'use strict';
const H = r.HUB_PIECES = r.HUB_PIECES || { B: [], S: {}, P: {} };

Object.assign(H.P, {

/* ------------------------------------------------------------ alimentation */
psu12: {
  q: ['Une alimentation 12 V prend le courant de la prise du mur et donne 12 V, assez pour de gros moteurs.', 'تغذية 12 V تأخذ الكهرباء من مقبس الحائط وتعطي 12 V، وهو كافٍ للمحرّكات الكبيرة.'],
  p: {
    '+': ['+ 12 V', '+ 12 V', 'Va à l’entrée « moteur » du pilote.', 'يذهب إلى مدخل «المحرّك» في المشغّل.'],
    '-': ['− (GND)', '− (GND)', 'Va au GND du pilote et au GND de la carte.', 'يذهب إلى GND المشغّل وGND البطاقة.']
  },
  h: ['Pense à un barrage qui laisse sortir l’eau toujours à la même force. Le mur donne 230 V, l’alimentation n’en laisse sortir que 12, bien stables.',
    'فكّر في سدّ يُخرج الماء دائماً بالقوّة نفسها. الحائط يعطي 230 V، والتغذية لا تُخرج إلا 12 V ثابتة.'],
  c: [
    ['Le courant du mur est alternatif : il change de sens 100 fois par seconde. L’alimentation le transforme en courant continu, qui va toujours dans le même sens.',
      'تيار الحائط متناوب: يغيّر اتجاهه 100 مرّة في الثانية. تحوّله التغذية إلى تيار مستمرّ يسير دائماً في الاتجاه نفسه.'],
    ['L’alimentation fixe la tension. C’est le montage qui décide du courant : une alimentation marquée 2 A donne ce que le moteur demande, jusqu’à 2 A.',
      'التغذية تحدّد الجهد. والتركيب هو الذي يحدّد التيار: تغذية مكتوب عليها 2 A تعطي ما يطلبه المحرّك، حتى 2 A.']
  ],
  f: [['P = U × I', ['P : puissance maximale en watts.', 'P: القدرة القصوى بالواط.'], ['{12 × 2 = 24 W}', '{12 × 2 = 24 W}']]],
  b: [
    ['Choisis un modèle qui donne plus d’ampères que ton moteur.', 'اختر نوعاً يعطي أمبيراً أكثر من محرّكك.'],
    ['Relie le + à l’entrée VMOT ou 12V du pilote.', 'صل + بمدخل VMOT أو 12V في المشغّل.'],
    ['Relie le − au GND du pilote et au GND de la carte.', 'صل − بـ GND المشغّل وGND البطاقة.'],
    ['Branche la prise du mur en dernier.', 'وصّل مقبس الحائط في الأخير.']
  ],
  e: ['Le 12 V ne doit toucher ni une broche ni le 5V de la carte : elle serait détruite aussitôt.',
    'يجب ألا يلمس 12 V أي منفذ ولا 5V البطاقة: تتلف في الحال.'],
  t: ['Un bloc avec une prise d’un côté et un fil de l’autre. Au bout du fil, un connecteur rond et creux. Demande à quelqu’un de lire l’étiquette : elle dit où est le +.',
    'علبة فيها قابس من جهة وسلك من الجهة الأخرى. في نهاية السلك موصّل مستدير مجوّف. اطلب من شخص قراءة البطاقة: تبيّن مكان +.'],
  z: [
    [['Une alimentation 12 V, 2 A peut donner au plus :', 'تغذية 12 V و2 A تعطي على الأكثر:'], ['6 W', '14 W', '24 W'], 2, ['{P = U × I = 12 × 2 = 24 W}', '{P = U × I = 12 × 2 = 24 W}']],
    [['Pourquoi relier son − au GND de la carte ?', 'لماذا نصل − التغذية بـ GND البطاقة؟'], [['Pour avoir la même référence', 'ليكون لهما المرجع نفسه'], ['Pour charger la carte', 'لشحن البطاقة'], ['Pour aller plus vite', 'للسرعة']], 0, ['Sans masse commune, le pilote ne comprend pas les signaux de la carte.', 'بدون أرضي مشترك لا يفهم المشغّل إشارات البطاقة.']]
  ],
  s: ['psu', 'ohm']
},

/* ------------------------------------------------------------ lumière, son, mouvement */
ledmod: {
  q: ['Une LED déjà soudée sur une petite carte, avec sa résistance. Deux fils et c’est prêt.', 'مصباح LED ملحوم على بطاقة صغيرة مع مقاومته. سلكان ويصبح جاهزاً.'],
  p: {
    sig: ['signal (SIG)', 'الإشارة (SIG)', 'Va à une broche de la carte. HIGH allume la LED.', 'تذهب إلى منفذ في البطاقة. HIGH يشعل LED.'],
    gnd: ['masse (GND)', 'الأرضي (GND)', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.']
  },
  h: ['C’est une LED prête à l’emploi. La résistance est soudée à côté d’elle : tu ne peux pas l’oublier.',
    'إنه LED جاهز للاستعمال. المقاومة ملحومة بجانبه: لا يمكنك أن تنساها.'],
  c: [
    ['La résistance du module, souvent 220 Ω, limite le courant. La LED reçoit ce qu’il lui faut, même branchée en direct sur une broche.',
      'مقاومة الوحدة، غالباً 220 Ω، تحدّ من التيار. يتلقّى LED ما يحتاجه حتى لو وُصّل مباشرة بالمنفذ.'],
    ['Pour régler la lumière, la carte allume et éteint la LED environ 490 fois par seconde : c’est le PWM. L’œil ne voit pas le clignotement, il voit une lumière plus ou moins forte.',
      'لضبط الضوء تشعل البطاقة LED وتطفئه حوالي 490 مرّة في الثانية: هذا هو PWM. لا ترى العين الوميض، بل ترى ضوءاً أقوى أو أضعف.']
  ],
  f: [
    ['I = (U − ULED) ÷ R', ['Courant dans la LED rouge du module.', 'التيار في LED الأحمر للوحدة.'], ['{(5 − 2) ÷ 220 = 0,014 A = 14 mA}', '{(5 − 2) ÷ 220 = 0,014 A = 14 mA}']],
    [['part allumée = valeur ÷ 255', 'نسبة الاشتعال = القيمة ÷ 255'], ['La valeur donnée à {analogWrite()}, de 0 à 255.', 'القيمة المعطاة لـ {analogWrite()}، من 0 إلى 255.'], ['{128 ÷ 255 = 50 %}', '{128 ÷ 255 = 50 %}']]
  ],
  b: [
    ['Relie GND au GND de la carte.', 'صل GND بـ GND البطاقة.'],
    ['Relie SIG à une broche, par exemple 13.', 'صل SIG بمنفذ، مثلاً 13.'],
    ['Écris {digitalWrite(13, HIGH)} pour allumer.', 'اكتب {digitalWrite(13, HIGH)} للإشعال.']
  ],
  e: ['N’ajoute pas une deuxième résistance : la LED serait trop faible. Si elle reste éteinte, vérifie que SIG et GND ne sont pas échangés.',
    'لا تضف مقاومة ثانية: يصبح الضوء ضعيفاً. إذا بقي مطفأً تحقّق أنك لم تبدّل بين SIG وGND.'],
  t: ['Une petite carte plate avec un dôme lisse d’un côté et deux ou trois broches de l’autre.',
    'بطاقة صغيرة مسطّحة فيها قبّة ملساء من جهة ودبّوسان أو ثلاثة من الجهة الأخرى.'],
  z: [
    [['Pourquoi ce module n’a-t-il pas besoin d’une résistance en plus ?', 'لماذا لا تحتاج هذه الوحدة إلى مقاومة إضافية؟'], [['Elle est déjà soudée dessus', 'لأنها ملحومة عليها'], ['La LED est plus solide', 'لأن LED أقوى'], ['La carte la remplace', 'لأن البطاقة تعوّضها']], 0, ['La résistance se trouve à côté de la LED, sur la petite carte.', 'توجد المقاومة بجانب LED على البطاقة الصغيرة.']],
    [['{analogWrite(9, 128)} allume la LED :', '{analogWrite(9, 128)} يشعل LED:'], [['à fond', 'بالكامل'], ['à moitié', 'إلى النصف'], ['pas du tout', 'لا يشعله']], 1, ['128 est la moitié de 255.', '128 هو نصف 255.']]
  ],
  s: ['led', 'pwm']
},

rgbmod: {
  q: ['Une LED de trois couleurs sur une petite carte. Ses trois résistances sont déjà soudées.', 'مصباح بثلاثة ألوان على بطاقة صغيرة. مقاوماته الثلاث ملحومة مسبقاً.'],
  p: {
    r: ['rouge (R)', 'أحمر (R)', 'Va à une broche PWM.', 'يذهب إلى منفذ PWM.'],
    g: ['vert (G)', 'أخضر (G)', 'Va à une broche PWM.', 'يذهب إلى منفذ PWM.'],
    b: ['bleu (B)', 'أزرق (B)', 'Va à une broche PWM.', 'يذهب إلى منفذ PWM.'],
    gnd: ['masse (GND)', 'الأرضي (GND)', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.']
  },
  h: ['Pense à trois robinets de lumière : rouge, vert, bleu. Tu ouvres chacun plus ou moins, et les couleurs se mélangent dans ton œil.',
    'فكّر في ثلاث حنفيات ضوء: أحمر وأخضر وأزرق. تفتح كل واحدة بقدر، فتختلط الألوان في عينك.'],
  c: [
    ['Chaque couleur est une vraie LED, avec sa propre tension. C’est pour cela qu’il y a trois résistances.',
      'كل لون هو LED حقيقي له جهده الخاص. لهذا توجد ثلاث مقاومات.'],
    ['Le PWM règle la part de temps où chaque LED est allumée. Trois nombres de 0 à 255 décrivent une couleur, comme sur un écran.',
      'يضبط PWM نسبة الوقت الذي يكون فيه كل LED مشتعلاً. ثلاثة أعداد من 0 إلى 255 تصف لوناً، مثل الشاشات.']
  ],
  f: [[['couleur = (R, V, B)', 'اللون = (R, G, B)'], ['Trois nombres de 0 à 255 : rouge, vert, bleu.', 'ثلاثة أعداد من 0 إلى 255: أحمر، أخضر، أزرق.'], ['Orange : {(255, 100, 0)}. Violet : {(150, 0, 255)}.', 'برتقالي: {(255, 100, 0)}. بنفسجي: {(150, 0, 255)}.']]],
  d: { h: [['Couleur', 'اللون'], ['R', 'R'], ['V', 'G'], ['B', 'B']], r: [[['jaune', 'أصفر'], '255', '255', '0'], [['cyan', 'سماوي'], '0', '255', '255'], [['magenta', 'أرجواني'], '255', '0', '255'], [['blanc', 'أبيض'], '255', '255', '255']] },
  b: [
    ['Relie GND au GND de la carte.', 'صل GND بـ GND البطاقة.'],
    ['Relie R, G et B à trois broches PWM : 9, 10 et 11 sur l’Uno.', 'صل R وG وB بثلاثة منافذ PWM: ‏9 و10 و11 على Uno.'],
    ['Écris trois {analogWrite()}, un par couleur.', 'اكتب ثلاث مرّات {analogWrite()}، واحدة لكل لون.']
  ],
  e: ['Sur une broche sans PWM, la couleur est seulement allumée ou éteinte. Sur l’Uno, les broches PWM portent le signe ~.',
    'على منفذ بدون PWM يكون اللون مشتعلاً أو مطفأً فقط. على Uno تحمل منافذ PWM العلامة ~.'],
  t: ['Une petite carte avec un dôme lisse et quatre broches en ligne. Colle un repère en relief du côté de GND.',
    'بطاقة صغيرة فيها قبّة ملساء وأربعة دبابيس على خطّ واحد. ألصق علامة بارزة من جهة GND.'],
  z: [
    [['Que donne (255, 255, 0) ?', 'ماذا يعطي (255, 255, 0)؟'], [['du jaune', 'الأصفر'], ['du bleu', 'الأزرق'], ['du blanc', 'الأبيض']], 0, ['Rouge et vert à fond, bleu éteint : jaune.', 'الأحمر والأخضر كاملان والأزرق مطفأ: أصفر.']],
    [['Combien de broches de la carte pilotent la couleur ?', 'كم منفذاً من البطاقة يتحكّم في اللون؟'], ['1', '3', '4'], 1, ['Une par couleur. La quatrième broche du module va à GND.', 'واحد لكل لون. الدبّوس الرابع للوحدة يذهب إلى GND.']]
  ],
  s: ['led', 'pwm']
},

ring: {
  q: ['Douze LED de toutes les couleurs, posées en cercle. Un seul fil de données les commande toutes.', 'اثنا عشر مصباحاً بكل الألوان على شكل دائرة. سلك بيانات واحد يتحكّم فيها كلها.'],
  p: {
    '5v': ['5V', '5V', 'L’alimentation. Prends une source 5 V assez forte.', 'التغذية. استعمل مصدر 5 V قوياً بما يكفي.'],
    gnd: ['GND', 'GND', 'Va au GND de l’alimentation et de la carte.', 'يذهب إلى GND التغذية والبطاقة.'],
    din: ['données (DIN)', 'البيانات (DIN)', 'La carte envoie les couleurs par ici.', 'ترسل البطاقة الألوان من هنا.']
  },
  h: ['Pense à une file d’élèves qui font passer des papiers. Le premier garde le premier papier et donne le reste au suivant. Chaque LED garde sa couleur et transmet la suite.',
    'فكّر في صفّ تلاميذ يمرّرون أوراقاً. الأول يحتفظ بأول ورقة ويعطي الباقي لمن بعده. كل LED يحتفظ بلونه ويمرّر البقية.'],
  c: [
    ['Chaque LED contient une minuscule puce. Elle lit 24 bits, 8 par couleur, puis elle laisse passer le reste.',
      'في كل LED شريحة صغيرة جداً. تقرأ 24 بتاً، 8 لكل لون، ثم تمرّر الباقي.'],
    ['Un bit est une impulsion. Longue, elle veut dire 1. Courte, elle veut dire 0. Il en passe environ 800 000 par seconde.',
      'البت هو نبضة. إذا كانت طويلة تعني 1. وإذا كانت قصيرة تعني 0. يمرّ منها حوالي 800 000 في الثانية.']
  ],
  f: [
    ['Imax = n × 60 mA', ['n : nombre de LED. 60 mA : une LED en blanc à fond.', 'n: عدد المصابيح. 60 mA: مصباح أبيض بالكامل.'], ['{12 × 60 = 720 mA}. C’est trop pour une broche.', '{12 × 60 = 720 mA}. هذا أكثر مما يتحمّله منفذ.']],
    [['bits = n × 24', 'عدد البتات = n × 24'], ['Le nombre de bits à envoyer pour tout l’anneau.', 'عدد البتات اللازمة للحلقة كلها.'], ['{12 × 24 = 288}', '{12 × 24 = 288}']]
  ],
  b: [
    ['Relie 5V et GND à une alimentation 5 V.', 'صل 5V وGND بتغذية 5 V.'],
    ['Relie aussi ce GND au GND de la carte.', 'صل هذا GND أيضاً بـ GND البطاقة.'],
    ['Mets une résistance de 330 Ω entre la broche et DIN.', 'ضع مقاومة 330 Ω بين المنفذ وDIN.'],
    ['Ajoute un condensateur de 1000 µF entre + et −, près de l’anneau.', 'أضف مكثّفاً 1000 µF بين + و− قرب الحلقة.']
  ],
  e: ['Les données entrent par DIN, jamais par DOUT. Une flèche imprimée montre le sens. Si rien ne s’allume, regarde d’abord ce point.',
    'تدخل البيانات من DIN وليس من DOUT أبداً. سهم مطبوع يبيّن الاتجاه. إذا لم يشتعل شيء فابدأ بهذه النقطة.'],
  t: ['Un anneau plat avec douze petits carrés sur une face. Les fils sont soudés sur l’autre face. L’anneau ne chauffe presque pas : ajoute un son pour savoir s’il est allumé.',
    'حلقة مسطّحة عليها اثنا عشر مربّعاً صغيراً في وجه واحد. الأسلاك ملحومة في الوجه الآخر. لا تكاد تسخن: أضف صوتاً لتعرف هل هي مشتعلة.'],
  z: [
    [['Combien de fils de données pour 12 LED ?', 'كم سلك بيانات لـ 12 مصباحاً؟'], ['1', '3', '12'], 0, ['Chaque LED transmet la suite à la LED d’après.', 'كل مصباح يمرّر البقية إلى الذي بعده.']],
    [['12 LED en blanc à fond demandent :', '12 مصباحاً أبيض بالكامل تطلب:'], ['20 mA', '60 mA', '720 mA'], 2, ['{12 × 60 = 720 mA} : il faut une vraie alimentation.', '{12 × 60 = 720 mA}: نحتاج إلى تغذية حقيقية.']]
  ],
  s: ['neo']
},

seg7: {
  q: ['Sept barres lumineuses qui dessinent un chiffre. Chaque barre est une LED.', 'سبع قطع مضيئة ترسم رقماً. كل قطعة هي LED.'],
  p: {
    a: ['segment a', 'القطعة a', 'La barre du haut.', 'القطعة العليا.'],
    b: ['segment b', 'القطعة b', 'En haut à droite.', 'أعلى اليمين.'],
    c: ['segment c', 'القطعة c', 'En bas à droite.', 'أسفل اليمين.'],
    d: ['segment d', 'القطعة d', 'La barre du bas.', 'القطعة السفلى.'],
    e: ['segment e', 'القطعة e', 'En bas à gauche.', 'أسفل اليسار.'],
    f: ['segment f', 'القطعة f', 'En haut à gauche.', 'أعلى اليسار.'],
    g: ['segment g', 'القطعة g', 'La barre du milieu.', 'القطعة الوسطى.'],
    dp: ['point (dp)', 'النقطة (dp)', 'Le point, en bas à droite.', 'النقطة، أسفل اليمين.'],
    com: ['commune (−)', 'المشترك (−)', 'Toutes les LED la partagent. Elle va à GND.', 'تتقاسمه كل المصابيح. يذهب إلى GND.']
  },
  h: ['Pense à des allumettes posées en forme de 8. Pour écrire 1, tu en laisses deux. Pour écrire 8, tu les gardes toutes.',
    'فكّر في أعواد ثقاب على شكل 8. لكتابة 1 تترك عودين. ولكتابة 8 تبقيها كلها.'],
  c: [
    ['Les segments portent des lettres, de a à g, dans le sens des aiguilles d’une montre en partant du haut. La barre du milieu est g.',
      'تحمل القطع حروفاً من a إلى g، مع اتجاه عقارب الساعة انطلاقاً من الأعلى. القطعة الوسطى هي g.'],
    ['Un chiffre devient un code de 7 bits : 1 pour un segment allumé, 0 pour un segment éteint. L’afficheur de ta calculatrice utilise le même code.',
      'يصبح الرقم رمزاً من 7 بتات: 1 للقطعة المشتعلة و0 للقطعة المطفأة. شاشة آلتك الحاسبة تستعمل الرمز نفسه.'],
    ['Cathode commune : la patte partagée va à GND, HIGH allume. Anode commune : elle va au 5 V, et c’est LOW qui allume.',
      'المهبط المشترك: الساق المشتركة تذهب إلى GND وHIGH يشعل. المصعد المشترك: تذهب إلى 5 V وLOW هو الذي يشعل.']
  ],
  f: [[['I total = segments × I', 'التيار الكلّي = عدد القطع × I'], ['Courant qui sort par la patte commune.', 'التيار الذي يخرج من الساق المشتركة.'], ['Le 8 allume 7 segments de 9 mA : {7 × 9 = 63 mA}', 'الرقم 8 يشعل 7 قطع بـ 9 mA: {7 × 9 = 63 mA}']]],
  d: { h: [['Chiffre', 'الرقم'], ['Segments allumés', 'القطع المشتعلة']], r: [['0', 'a b c d e f'], ['1', 'b c'], ['2', 'a b d e g'], ['3', 'a b c d g'], ['4', 'b c f g'], ['5', 'a c d f g'], ['6', 'a c d e f g'], ['7', 'a b c'], ['8', 'a b c d e f g'], ['9', 'a b c d f g']] },
  b: [
    ['Relie la patte commune à GND.', 'صل الساق المشتركة بـ GND.'],
    ['Mets une résistance de 330 Ω sur chaque segment.', 'ضع مقاومة 330 Ω على كل قطعة.'],
    ['Relie les 7 segments à 7 broches de la carte.', 'صل القطع السبع بـ 7 منافذ في البطاقة.'],
    ['Range les chiffres dans un tableau du programme.', 'ضع الأرقام في جدول داخل البرنامج.']
  ],
  e: ['Une seule résistance sur la patte commune : le 1 brille plus fort que le 8. Mets une résistance par segment.',
    'مقاومة واحدة على الساق المشتركة: يضيء 1 أقوى من 8. ضع مقاومة لكل قطعة.'],
  t: ['Un bloc plat et lisse avec deux rangées de cinq pattes. Les barres ne se sentent pas : fais dire le chiffre par un buzzer, un « bip » par unité.',
    'كتلة مسطّحة ملساء بصفّين من خمس سيقان. القطع لا تُحسّ: اجعل الطنّان يقول الرقم، «بيب» لكل وحدة.'],
  z: [
    [['Quels segments dessinent le 1 ?', 'أي قطع ترسم 1؟'], ['a, b', 'b, c', 'e, f'], 1, ['Les deux barres de droite.', 'القطعتان على اليمين.']],
    [['Combien de LED s’allument pour le 8 ?', 'كم LED يشتعل للرقم 8؟'], ['5', '7', '8'], 1, ['Les sept segments. Le point est à part.', 'القطع السبع. النقطة منفصلة.']]
  ],
  s: ['s7', 'led']
},

oled: {
  q: ['Un petit écran qui affiche du texte et des dessins, avec deux fils de données.', 'شاشة صغيرة تعرض نصوصاً ورسوماً بسلكي بيانات.'],
  p: {
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    vcc: ['VCC', 'VCC', 'L’alimentation : 3,3 V ou 5 V selon le module.', 'التغذية: 3,3 V أو 5 V حسب الوحدة.'],
    scl: ['horloge (SCL)', 'الساعة (SCL)', 'Donne le rythme. A5 sur l’Uno.', 'يعطي الإيقاع. A5 على Uno.'],
    sda: ['données (SDA)', 'البيانات (SDA)', 'Porte les bits. A4 sur l’Uno.', 'يحمل البتات. A4 على Uno.']
  },
  h: ['Pense à un mur de 8192 petites lampes. La carte dit lesquelles allumer, et tu vois une image.',
    'فكّر في جدار من 8192 مصباحاً صغيراً. تقول البطاقة أيها يشتعل فترى صورة.'],
  c: [
    ['Chaque point de l’écran (pixel) est une LED faite d’une matière organique. Il produit sa propre lumière, sans lampe derrière. Un point éteint est donc vraiment noir.',
      'كل نقطة في الشاشة (بكسل) هي LED من مادّة عضوية. تنتج ضوءها بنفسها دون مصباح خلفها. لذلك تكون النقطة المطفأة سوداء حقاً.'],
    ['L’écran parle en I2C. SCL bat la mesure, SDA porte les bits. Chaque appareil a une adresse, souvent {0x3C} pour cet écran, alors plusieurs appareils partagent les mêmes fils.',
      'تتكلّم الشاشة بلغة I2C. يعطي SCL الإيقاع ويحمل SDA البتات. لكل جهاز عنوان، غالباً {0x3C} لهذه الشاشة، فتتقاسم عدّة أجهزة الأسلاك نفسها.']
  ],
  f: [
    [['pixels = largeur × hauteur', 'عدد البكسلات = العرض × الارتفاع'], ['Un écran de 128 points sur 64.', 'شاشة من 128 نقطة على 64.'], ['{128 × 64 = 8192}', '{128 × 64 = 8192}']],
    [['octets = pixels ÷ 8', 'عدد البايتات = عدد البكسلات ÷ 8'], ['Un octet garde 8 points allumés ou éteints.', 'البايت الواحد يحفظ 8 نقاط مشتعلة أو مطفأة.'], ['{8192 ÷ 8 = 1024}. C’est la moitié de la mémoire de l’Uno.', '{8192 ÷ 8 = 1024}. هذا نصف ذاكرة Uno.']]
  ],
  b: [
    ['Lis les noms des broches sur ton module : l’ordre change d’un modèle à l’autre.', 'اقرأ أسماء المنافذ على وحدتك: يتغيّر الترتيب من نوع إلى آخر.'],
    ['Relie GND, puis VCC.', 'صل GND ثم VCC.'],
    ['Uno : SDA vers A4, SCL vers A5. ESP32 : SDA vers 21, SCL vers 22.', 'Uno: ‏SDA إلى A4 وSCL إلى A5. ‏ESP32: ‏SDA إلى 21 وSCL إلى 22.'],
    ['Installe la bibliothèque Adafruit SSD1306.', 'ثبّت مكتبة Adafruit SSD1306.']
  ],
  e: ['Sur certains modules, VCC et GND sont échangés. Une inversion peut détruire l’écran : lis avant de brancher.',
    'في بعض الوحدات يكون VCC وGND مقلوبين. القلب قد يتلف الشاشة: اقرأ قبل التوصيل.'],
  t: ['Une vitre lisse et fine, avec quatre broches sur un bord. On ne peut pas lire un écran avec les doigts : donne la même information avec un son.',
    'زجاج أملس رقيق مع أربعة دبابيس على حافة. لا يمكن قراءة شاشة بالأصابع: أعطِ المعلومة نفسها بالصوت.'],
  z: [
    [['Quels fils portent les données ?', 'أي أسلاك تحمل البيانات؟'], [['VCC et GND', 'VCC وGND'], ['SCL et SDA', 'SCL وSDA'], ['TX et RX', 'TX وRX']], 1, ['SCL donne le rythme, SDA porte les bits.', 'SCL يعطي الإيقاع وSDA يحمل البتات.']],
    [['Pourquoi le noir est-il si noir ?', 'لماذا يكون الأسود شديد السواد؟'], [['Un filtre cache la lumière', 'مرشّح يخفي الضوء'], ['Le point éteint ne donne aucune lumière', 'النقطة المطفأة لا تعطي أي ضوء'], ['L’écran est peint en noir', 'الشاشة مطلية بالأسود']], 1, ['Il n’y a pas de lampe derrière l’écran.', 'لا يوجد مصباح خلف الشاشة.']]
  ],
  s: ['oled', 'oled2']
},

uln: {
  q: ['Un moteur pas à pas avance par petits pas exacts. La carte ULN2003 lui donne le courant.', 'المحرّك الخطوي يتقدّم بخطوات صغيرة دقيقة. بطاقة ULN2003 تعطيه التيار.'],
  p: {
    in1: ['IN1', 'IN1', 'Commande la bobine 1.', 'يتحكّم في الملفّ 1.'],
    in2: ['IN2', 'IN2', 'Commande la bobine 2.', 'يتحكّم في الملفّ 2.'],
    in3: ['IN3', 'IN3', 'Commande la bobine 3.', 'يتحكّم في الملفّ 3.'],
    in4: ['IN4', 'IN4', 'Commande la bobine 4.', 'يتحكّم في الملفّ 4.'],
    '+': ['+ 5 V', '+ 5 V', 'L’alimentation du moteur.', 'تغذية المحرّك.'],
    '-': ['− (GND)', '− (GND)', 'Va aussi au GND de la carte.', 'يذهب أيضاً إلى GND البطاقة.']
  },
  h: ['Pense à une ronde où l’on appelle les enfants un par un : l’aimant du centre se tourne vers celui qu’on appelle. Les quatre bobines s’allument l’une après l’autre et l’axe suit.',
    'فكّر في حلقة ننادي فيها الأطفال واحداً واحداً: يستدير المغناطيس في الوسط نحو من ننادي. تشتغل الملفّات الأربعة واحداً بعد الآخر فيتبعها المحور.'],
  c: [
    ['Une bobine alimentée devient un aimant. Elle attire l’aimant de l’axe, qui s’aligne sur elle. On coupe cette bobine, on allume la suivante, et l’axe avance d’un pas.',
      'الملفّ المغذّى يصبح مغناطيساً. يجذب مغناطيس المحور فيصطفّ معه. نقطع هذا الملفّ ونشغّل التالي فيتقدّم المحور خطوة.'],
    ['Des engrenages ralentissent l’axe environ 64 fois. Il tourne moins vite, mais il pousse plus fort. Un tour complet demande 2048 pas.',
      'تروس تبطّئ المحور حوالي 64 مرّة. يدور أبطأ لكنه يدفع أقوى. دورة كاملة تحتاج إلى 2048 خطوة.'],
    ['Une broche ne peut pas nourrir une bobine. La puce ULN2003 contient des transistors qui supportent jusqu’à 500 mA chacun.',
      'المنفذ لا يستطيع تغذية ملفّ. شريحة ULN2003 فيها ترانزستورات يتحمّل كل واحد منها حتى 500 mA.']
  ],
  f: [
    [['pas = angle ÷ 360 × 2048', 'عدد الخطوات = الزاوية ÷ 360 × 2048'], ['Nombre de pas pour tourner d’un angle donné.', 'عدد الخطوات للدوران بزاوية معيّنة.'], ['Un quart de tour : {90 ÷ 360 × 2048 = 512 pas}', 'ربع دورة: {90 ÷ 360 × 2048 = 512}']],
    [['1 pas = 360 ÷ 2048', 'خطوة واحدة = 360 ÷ 2048'], ['Le plus petit angle possible, en pas entiers.', 'أصغر زاوية ممكنة بالخطوات الكاملة.'], ['{360 ÷ 2048 = 0,18°}', '{360 ÷ 2048 = 0,18°}']]
  ],
  b: [
    ['Enfonce la prise blanche du moteur dans la carte : elle n’entre que dans un sens.', 'أدخل قابس المحرّك الأبيض في البطاقة: لا يدخل إلا في اتجاه واحد.'],
    ['Relie IN1 à IN4 à quatre broches, par exemple 8 à 11.', 'صل IN1 إلى IN4 بأربعة منافذ، مثلاً 8 إلى 11.'],
    ['Donne du 5 V au + avec une alimentation séparée.', 'أعطِ + جهد 5 V من تغذية منفصلة.'],
    ['Relie le − au GND de l’alimentation et de la carte.', 'صل − بـ GND التغذية والبطاقة.']
  ],
  e: ['S’il vibre sans tourner, on lui demande d’aller trop vite ou les fils IN sont dans le désordre. Ralentis d’abord, vérifie l’ordre ensuite.',
    'إذا اهتزّ دون أن يدور فأنت تطلب سرعة كبيرة أو أن أسلاك IN غير مرتّبة. أبطئ أولاً ثم تحقّق من الترتيب.'],
  t: ['Un moteur rond et plat, avec un axe décentré qui a deux côtés plats. Pose le doigt sur l’axe : tu sens chaque pas quand il tourne lentement.',
    'محرّك مستدير مسطّح، محوره ليس في الوسط وله جانبان مسطّحان. ضع إصبعك على المحور: تحسّ بكل خطوة عندما يدور ببطء.'],
  z: [
    [['Un demi-tour demande :', 'نصف دورة يحتاج إلى:'], [['512 pas', '512 خطوة'], ['1024 pas', '1024 خطوة'], ['2048 pas', '2048 خطوة']], 1, ['{2048 ÷ 2 = 1024}', '{2048 ÷ 2 = 1024}']],
    [['Pourquoi passer par la carte ULN2003 ?', 'لماذا نستعمل بطاقة ULN2003؟'], [['Une broche ne donne pas assez de courant', 'لأن المنفذ لا يعطي تياراً كافياً'], ['Pour changer la couleur', 'لتغيير اللون'], ['Pour mesurer l’angle', 'لقياس الزاوية']], 0, ['Ses transistors portent le courant des bobines.', 'ترانزستوراتها تحمل تيار الملفّات.']]
  ],
  s: ['stp', 'stp2']
},

tank: {
  q: ['Une pompe envoie l’eau dans un réservoir. Un relais la met en marche et l’arrête.', 'مضخّة ترسل الماء إلى خزّان. يشغّلها مرحّل ويوقفها.'],
  p: {
    pompe: ['fils de la pompe', 'سلكا المضخّة', 'Un fil passe par le relais, l’autre va au − de l’alimentation.', 'سلك يمرّ عبر المرحّل، والآخر يذهب إلى − التغذية.'],
    entree: ['entrée d’eau', 'مدخل الماء', 'Reste toujours sous l’eau.', 'يبقى دائماً تحت الماء.'],
    sortie: ['sortie d’eau', 'مخرج الماء', 'Le tuyau qui monte vers le réservoir.', 'الأنبوب الصاعد إلى الخزّان.']
  },
  h: ['Pense à une hélice enfermée dans une boîte. Elle tourne et pousse l’eau vers le tuyau. Quand elle s’arrête, l’eau ne monte plus.',
    'فكّر في مروحة داخل علبة. تدور وتدفع الماء نحو الأنبوب. عندما تتوقّف لا يصعد الماء.'],
  c: [
    ['Dans la pompe, un moteur fait tourner une roue à pales. L’eau est projetée vers le bord et sort par le tuyau.',
      'داخل المضخّة محرّك يدير عجلة ذات ريش. يُقذف الماء نحو الحافة ويخرج من الأنبوب.'],
    ['Pour monter, l’eau doit vaincre son propre poids. Plus le réservoir est haut, plus la pompe doit pousser fort.',
      'ليصعد الماء يجب أن يتغلّب على وزنه. كلّما كان الخزّان أعلى وجب على المضخّة أن تدفع أقوى.'],
    ['Le programme démarre la pompe au repère bas et l’arrête au repère haut. Entre les deux, il ne change rien : c’est l’hystérésis. Elle évite que la pompe s’allume et s’éteigne sans arrêt.',
      'يشغّل البرنامج المضخّة عند العلامة السفلى ويوقفها عند العليا. وبينهما لا يغيّر شيئاً: هذا هو التباطؤ (هيستيريسيس). يمنع المضخّة من الاشتغال والتوقّف باستمرار.']
  ],
  f: [
    [['t = volume ÷ débit', 't = الحجم ÷ التدفّق'], ['Volume en litres, débit en litres par minute, t en minutes.', 'الحجم باللتر، والتدفّق باللتر في الدقيقة، وt بالدقائق.'], ['{6 ÷ 2 = 3 min}', '{6 ÷ 2 = 3 min}']],
    ['p = ρ × g × h', ['p : pression en pascals. {ρ} : 1000 kg par m³ d’eau. g : 9,8. h : hauteur en mètres.', 'p: الضغط بالباسكال. {ρ}: ‏1000 kg لكل m³ من الماء. g: ‏9,8. ‏h: الارتفاع بالمتر.'], ['1 m d’eau : {1000 × 9,8 × 1 = 9800 Pa}', '1 m من الماء: {1000 × 9,8 × 1 = 9800 Pa}']]
  ],
  b: [
    ['Prends une pompe 12 V avec son alimentation 12 V.', 'استعمل مضخّة 12 V مع تغذية 12 V.'],
    ['Relie le + de l’alimentation à COM, et NO à la pompe.', 'صل + التغذية بـ COM، وNO بالمضخّة.'],
    ['Relie l’autre fil de la pompe au − de l’alimentation.', 'صل السلك الآخر للمضخّة بـ − التغذية.'],
    ['Pose la carte et le relais loin de l’eau.', 'ضع البطاقة والمرحّل بعيداً عن الماء.']
  ],
  e: ['Ne fais pas tourner la pompe sans eau : l’eau la refroidit. Et n’utilise jamais une pompe branchée sur le 230 V pour apprendre.',
    'لا تشغّل المضخّة دون ماء: الماء يبرّدها. ولا تستعمل أبداً مضخّة موصولة بـ 230 V للتعلّم.'],
  t: ['Un petit bloc avec deux embouts ronds pour les tuyaux et deux fils. Tu sens la vibration quand elle marche, et tu entends l’eau couler.',
    'كتلة صغيرة فيها فتحتان مستديرتان للأنابيب وسلكان. تحسّ بالاهتزاز عندما تعمل وتسمع جريان الماء.'],
  z: [
    [['6 litres à 2 litres par minute. Combien de temps ?', '6 لترات بمعدّل لترين في الدقيقة. كم من الوقت؟'], ['2 min', '3 min', '12 min'], 1, ['{6 ÷ 2 = 3}', '{6 ÷ 2 = 3}']],
    [['Pourquoi deux repères, un bas et un haut ?', 'لماذا علامتان، سفلى وعليا؟'], [['Pour éviter que la pompe clignote', 'لتجنّب اشتغال المضخّة وتوقّفها باستمرار'], ['Pour chauffer l’eau', 'لتسخين الماء'], ['Pour faire joli', 'للزينة']], 0, ['Entre les deux repères, la pompe garde son état.', 'بين العلامتين تحافظ المضخّة على حالتها.']]
  ],
  s: ['rel', 'son']
},

magnet: {
  q: ['Un aimant que tu allumes et que tu éteins avec du courant.', 'مغناطيس تشغّله وتطفئه بالتيار.'],
  p: {
    vcc: ['VCC', 'VCC', 'L’alimentation 5 V, capable de donner 400 mA.', 'تغذية 5 V قادرة على إعطاء 400 mA.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    sig: ['signal (SIG)', 'الإشارة (SIG)', 'HIGH : il attire. LOW : il lâche.', 'HIGH: يجذب. LOW: يترك.']
  },
  h: ['Pense à la grue d’une casse de voitures. Elle colle une voiture, la déplace, coupe le courant, et la voiture tombe.',
    'فكّر في رافعة ساحة الخردة. تلتصق بالسيارة وتنقلها ثم تقطع التيار فتسقط السيارة.'],
  c: [
    ['Un courant dans un fil crée un champ magnétique autour de lui. En enroulant le fil, les champs de tous les tours s’ajoutent.',
      'التيار في السلك يولّد حوله مجالاً مغناطيسياً. عندما نلفّ السلك تُجمع مجالات كل اللفّات.'],
    ['Un noyau de fer au milieu rend le champ beaucoup plus fort. Le fer s’aimante tant que le courant passe, puis il redevient presque neutre.',
      'نواة من الحديد في الوسط تجعل المجال أقوى بكثير. يتمغنط الحديد ما دام التيار يمرّ ثم يعود شبه محايد.']
  ],
  f: [['B = µ₀ × n × I', ['B : champ en teslas. n : tours de fil par mètre. I : courant. {µ₀ = 0,000 001 26}.', 'B: المجال بالتسلا. n: عدد اللفّات في المتر. I: التيار. {µ₀ = 0,000 001 26}.'], ['Sans noyau, {n = 10 000} et {I = 0,4 A} : {B = 0,005 T}', 'بدون نواة، {n = 10 000} و{I = 0,4 A}: {B = 0,005 T}']]],
  b: [
    ['Relie VCC à une alimentation 5 V, pas à une broche.', 'صل VCC بتغذية 5 V لا بمنفذ.'],
    ['Relie GND au GND de l’alimentation et de la carte.', 'صل GND بـ GND التغذية والبطاقة.'],
    ['Relie SIG à une broche. Le transistor du module fait le reste.', 'صل SIG بمنفذ. ترانزستور الوحدة يقوم بالباقي.']
  ],
  e: ['Il chauffe s’il reste allumé longtemps. Éteins-le dès que l’objet est posé.',
    'يسخن إذا بقي مشتغلاً طويلاً. أطفئه بمجرّد وضع الجسم.'],
  t: ['Un cylindre de métal lisse et froid. Il faut que l’objet le touche pour qu’il colle : à 1 cm, tu ne sens presque rien.',
    'أسطوانة معدنية ملساء وباردة. يجب أن يلمسها الجسم حتى يلتصق: على بعد 1 cm لا تكاد تحسّ بشيء.'],
  z: [
    [['On coupe le courant. L’électroaimant :', 'نقطع التيار. المغناطيس الكهربائي:'], [['attire plus fort', 'يجذب أقوى'], ['lâche l’objet', 'يترك الجسم'], ['repousse l’objet', 'يدفع الجسم']], 1, ['Sans courant, le champ magnétique disparaît.', 'لا تيار، إذن لا مجال مغناطيسي.']],
    [['Que peut-il attirer ?', 'ماذا يمكنه أن يجذب؟'], [['Une vis en fer', 'برغياً من الحديد'], ['Une feuille d’aluminium', 'ورقة ألمنيوم'], ['Un bouchon en plastique', 'غطاءً بلاستيكياً']], 0, ['Il attire le fer. L’aluminium et le plastique ne collent pas.', 'يجذب الحديد. الألمنيوم والبلاستيك لا يلتصقان.']]
  ],
  s: ['mag', 'sol']
},

axis: {
  q: ['Un chariot qui glisse en ligne droite, poussé par une vis que tourne un moteur.', 'عربة تنزلق في خطّ مستقيم يدفعها برغي يديره محرّك.'],
  p: {
    end: ['fin de course', 'قاطع نهاية الشوط', 'Un petit bouton au bout du rail. Il dit : « le chariot est arrivé ».', 'زر صغير في نهاية السكّة. يقول: «وصلت العربة».'],
    gnd: ['GND', 'GND', 'L’autre fil de ce bouton, vers le GND de la carte.', 'السلك الآخر لهذا الزر، نحو GND البطاقة.']
  },
  h: ['Pense à un boulon sur une vis. Si tu empêches le boulon de tourner, il avance quand la vis tourne. Le chariot est fixé sur ce boulon.',
    'فكّر في صمولة على برغي. إذا منعت الصمولة من الدوران تتقدّم عندما يدور البرغي. العربة مثبّتة على هذه الصمولة.'],
  c: [
    ['La vis change une rotation en déplacement droit. À chaque tour, le chariot avance toujours de la même longueur. Pour la vis T8 de nos activités, c’est 8 mm.',
      'يحوّل البرغي الدوران إلى حركة مستقيمة. في كل دورة تتقدّم العربة المسافة نفسها دائماً. لبرغي T8 في أنشطتنا هي 8 mm.'],
    ['Le moteur fait 200 pas par tour. On connaît donc la position en comptant les pas, sans la mesurer.',
      'يقوم المحرّك بـ 200 خطوة في الدورة. إذن نعرف الموضع بعدّ الخطوات دون قياسه.'],
    ['À l’allumage, le chariot ne sait pas où il est. Il recule doucement jusqu’au fin de course, et cet endroit devient le zéro.',
      'عند التشغيل لا تعرف العربة مكانها. تتراجع ببطء حتى قاطع نهاية الشوط، فيصبح هذا المكان هو الصفر.']
  ],
  f: [
    [['distance = tours × 8 mm', 'المسافة = عدد الدورات × 8 mm'], ['8 mm : avance de la vis par tour.', '8 mm: تقدّم البرغي في الدورة.'], ['{5 × 8 = 40 mm}', '{5 × 8 = 40 mm}']],
    [['pas par mm = 200 ÷ 8', 'الخطوات في كل mm = 200 ÷ 8'], ['200 : pas du moteur pour un tour.', '200: خطوات المحرّك في الدورة.'], ['{200 ÷ 8 = 25}. Pour 10 mm : {25 × 10 = 250 pas}', '{200 ÷ 8 = 25}. لـ 10 mm: {25 × 10 = 250}']]
  ],
  b: [
    ['Relie le moteur à son pilote A4988.', 'صل المحرّك بمشغّله A4988.'],
    ['Relie le fin de course entre une broche et GND.', 'صل قاطع نهاية الشوط بين منفذ وGND.'],
    ['Déclare la broche en INPUT_PULLUP : LOW veut dire « touché ».', 'اجعل المنفذ INPUT_PULLUP: ‏LOW تعني «ملموس».'],
    ['Cherche le zéro au début du programme, puis compte les pas.', 'ابحث عن الصفر في بداية البرنامج ثم عُدّ الخطوات.']
  ],
  e: ['Ne laisse pas le chariot forcer contre le bout du rail : le moteur saute des pas et le compte devient faux.',
    'لا تترك العربة تضغط على نهاية السكّة: يقفز المحرّك خطوات ويصبح العدّ خاطئاً.'],
  t: ['Moteur éteint, suis la vis avec le doigt : elle est filetée, un peu grasse. Au bout du rail, un petit levier fait « clic » : c’est le fin de course.',
    'والمحرّك مطفأ، تتبّع البرغي بإصبعك: هو مسنّن وفيه قليل من الشحم. في نهاية السكّة ذراع صغيرة تصدر «كليك»: هي قاطع نهاية الشوط.'],
  z: [
    [['La vis fait 3 tours. Le chariot avance de :', 'يدور البرغي 3 دورات. تتقدّم العربة:'], ['8 mm', '24 mm', '30 mm'], 1, ['{3 × 8 = 24 mm}', '{3 × 8 = 24 mm}']],
    [['À quoi sert le fin de course ?', 'ما فائدة قاطع نهاية الشوط؟'], [['À trouver le zéro', 'لإيجاد الصفر'], ['À aller plus vite', 'للسرعة'], ['À éclairer le rail', 'لإنارة السكّة']], 0, ['Le chariot recule jusqu’à lui et commence à compter.', 'تتراجع العربة إليه ثم تبدأ العدّ.']]
  ],
  s: ['psu', 'stp2']
},

/* ------------------------------------------------------------ capteurs */
ntc: {
  q: ['Une thermistance sent la chaleur. Sa résistance baisse quand elle chauffe.', 'المقاومة الحرارية تحسّ بالحرارة. تنخفض مقاومتها عندما تسخن.'],
  p: {
    a: ['patte 1', 'الساق 1', 'Les deux pattes sont pareilles : elle n’a pas de sens.', 'الساقان متشابهتان: ليس لها اتجاه.'],
    b: ['patte 2', 'الساق 2', 'Va vers la résistance fixe et vers l’entrée analogique.', 'تذهب نحو المقاومة الثابتة والمدخل التماثلي.']
  },
  h: ['Pense à du miel. Froid, il coule mal. Chaud, il coule bien. Dans la thermistance, c’est le courant qui passe mieux quand il fait chaud.',
    'فكّر في العسل. البارد يسيل بصعوبة والساخن يسيل بسهولة. في المقاومة الحرارية يمرّ التيار أحسن عندما ترتفع الحرارة.'],
  c: [
    ['On la note CTN ou NTC : coefficient de température négatif. « Négatif » veut dire que la résistance baisse quand la température monte.',
      'نرمز لها بـ NTC: معامل حرارة سالب. «سالب» تعني أن المقاومة تنخفض عندما ترتفع الحرارة.'],
    ['Elle est faite d’oxydes de métaux, un semi-conducteur. La chaleur agite la matière et libère des électrons, alors le courant passe mieux. Dans un simple fil de cuivre, c’est l’inverse.',
      'مصنوعة من أكاسيد معادن، وهي نصف ناقل. تهزّ الحرارة المادّة وتحرّر إلكترونات فيمرّ التيار أحسن. في سلك نحاس عادي يحدث العكس.']
  ],
  f: [
    ['R = R25 × e^(β × (1 ÷ T − 1 ÷ 298))', ['{R25} : valeur à 25 °C. {β} : donné par la notice, ici 3950. T : température en kelvins, soit °C + 273.', '{R25}: القيمة عند 25 °C. ‏{β}: من النشرة، هنا 3950. T: الحرارة بالكلفن، أي °C + 273.'], ['À 50 °C, une 10 kΩ tombe à environ 3,6 kΩ.', 'عند 50 °C تنزل مقاومة 10 kΩ إلى حوالي 3,6 kΩ.']],
    ['Us = U × 10 ÷ (R + 10)', ['Diviseur avec une résistance fixe de 10 kΩ vers le −.', 'مقسّم جهد مع مقاومة ثابتة 10 kΩ نحو −.'], ['À 25 °C : {5 × 10 ÷ 20 = 2,5 V}', 'عند 25 °C: {5 × 10 ÷ 20 = 2,5 V}']]
  ],
  d: { h: [['Température', 'الحرارة'], ['Résistance', 'المقاومة']], r: [['0 °C', '≈ 34 kΩ'], ['25 °C', '10 kΩ'], ['50 °C', '≈ 3,6 kΩ']] },
  b: [
    ['Relie une patte au 5 V.', 'صل ساقاً بـ 5 V.'],
    ['Relie l’autre patte à A0.', 'صل الساق الأخرى بـ A0.'],
    ['Mets 10 kΩ entre A0 et GND.', 'ضع 10 kΩ بين A0 وGND.'],
    ['Lis A0 : le nombre monte quand il fait plus chaud.', 'اقرأ A0: يرتفع العدد عندما ترتفع الحرارة.']
  ],
  e: ['Si tu la tiens entre les doigts, elle mesure ta main. Laisse-la à l’air une minute avant de lire.',
    'إذا أمسكتها بين أصابعك تقيس حرارة يدك. اتركها في الهواء دقيقة قبل القراءة.'],
  t: ['Une petite goutte dure au bout de deux fils fins. Pince-la entre deux doigts : la valeur change en quelques secondes.',
    'قطرة صغيرة صلبة في نهاية سلكين رقيقين. اضغطها بين إصبعين: تتغيّر القيمة خلال ثوانٍ.'],
  z: [
    [['Il fait plus chaud. La résistance d’une NTC :', 'ترتفع الحرارة. مقاومة NTC:'], [['baisse', 'تنخفض'], ['augmente', 'تزيد'], ['devient nulle', 'تنعدم']], 0, ['N pour négatif : les deux varient en sens contraire.', 'N تعني سالب: يتغيّران في اتجاهين متعاكسين.']],
    [['Une 10 kΩ vaut 10 kΩ à :', 'مقاومة 10 kΩ تساوي 10 kΩ عند:'], ['0 °C', '25 °C', '100 °C'], 1, ['La valeur écrite est toujours donnée à 25 °C.', 'القيمة المكتوبة تُعطى دائماً عند 25 °C.']]
  ],
  s: ['ntc', 'ntc2', 'div']
},

fsr: {
  q: ['Ce capteur plat sent quand tu appuies. Plus tu appuies fort, plus sa résistance est petite.', 'هذا الحسّاس المسطّح يحسّ بالضغط. كلّما ضغطت أقوى صغرت مقاومته.'],
  p: {
    a: ['patte 1', 'الساق 1', 'Les deux pattes sont pareilles : il n’a pas de sens.', 'الساقان متشابهتان: ليس له اتجاه.'],
    b: ['patte 2', 'الساق 2', 'Va vers la résistance fixe et vers l’entrée analogique.', 'تذهب نحو المقاومة الثابتة والمدخل التماثلي.']
  },
  h: ['Pense à une éponge posée sur une route. Tu l’écrases, elle touche la route en plus de points. Ici, chaque point de contact est un chemin de plus pour le courant.',
    'فكّر في إسفنجة على طريق. عندما تضغطها تلمس الطريق في نقاط أكثر. هنا كل نقطة تماسّ طريق إضافي للتيار.'],
  c: [
    ['Il contient une couche de polymère mêlée de grains qui conduisent. Au repos, elle touche à peine les pistes de métal. Quand tu appuies, la surface en contact grandit et la résistance chute.',
      'يحتوي على طبقة من البوليمر فيها حبيبات ناقلة. في حالة الراحة تكاد لا تلمس المسارات المعدنية. عندما تضغط تكبر مساحة التماسّ وتنخفض المقاومة.'],
    ['Au repos, sa résistance est presque infinie. Elle vaut environ 100 kΩ pour une pression légère et 200 Ω quand on appuie à fond.',
      'في حالة الراحة تكون مقاومته شبه لا نهائية. تساوي حوالي 100 kΩ لضغط خفيف و200 Ω عند الضغط بقوّة.']
  ],
  f: [
    ['Us = U × 10 ÷ (R + 10)', ['Diviseur avec une résistance fixe de 10 kΩ. R en kΩ.', 'مقسّم جهد مع مقاومة ثابتة 10 kΩ. ‏R بـ kΩ.'], ['Léger, 100 kΩ : {0,45 V}. Fort, 1 kΩ : {4,5 V}.', 'خفيف، 100 kΩ: {0,45 V}. قوي، 1 kΩ: {4,5 V}.']],
    ['p = F ÷ S', ['p : pression en pascals. F : force en newtons. S : surface en m².', 'p: الضغط بالباسكال. F: القوّة بالنيوتن. S: المساحة بـ m².'], ['La même force sur un doigt fait plus de pression que sur toute la main.', 'القوّة نفسها على إصبع تعطي ضغطاً أكبر منها على اليد كلها.']]
  ],
  b: [
    ['Relie une patte au 5 V.', 'صل ساقاً بـ 5 V.'],
    ['Relie l’autre à A0, avec 10 kΩ entre A0 et GND.', 'صل الأخرى بـ A0، مع 10 kΩ بين A0 وGND.'],
    ['Colle le rond sur une surface dure et plate.', 'ألصق الجزء المستدير على سطح صلب ومستوٍ.']
  ],
  e: ['Ce capteur dit « un peu » ou « beaucoup », il ne donne pas des grammes précis. Ne plie pas sa queue : les pistes cassent.',
    'هذا الحسّاس يقول «قليل» أو «كثير» ولا يعطي غرامات دقيقة. لا تثنِ ذيله: تنكسر المسارات.'],
  t: ['Un rond fin et souple, plat comme une carte, avec une longue queue et deux pattes au bout. Il répond au doigt : c’est un très bon bouton pour quelqu’un qui a peu de force.',
    'دائرة رقيقة ومرنة، مسطّحة مثل ورقة، مع ذيل طويل وساقين في نهايته. يستجيب للإصبع: هو زر جيّد جداً لمن قوّته ضعيفة.'],
  z: [
    [['Tu appuies plus fort. La résistance :', 'تضغط أقوى. المقاومة:'], [['baisse', 'تنخفض'], ['augmente', 'تزيد'], ['reste pareille', 'تبقى نفسها']], 0, ['Plus de points de contact, plus de chemins pour le courant.', 'نقاط تماسّ أكثر، طرق أكثر للتيار.']],
    [['Peut-il remplacer une balance ?', 'هل يمكنه أن يعوّض الميزان؟'], [['Oui, au gramme près', 'نعم، بدقّة الغرام'], ['Non, il est trop imprécis', 'لا، دقّته ضعيفة'], ['Oui, si on le plie', 'نعم، إذا ثنيناه']], 1, ['Il compare des appuis, il ne pèse pas.', 'يقارن بين الضغطات ولا يزن.']]
  ],
  s: ['fsr', 'fsr2']
},

sonar: {
  q: ['Il mesure une distance avec un son trop aigu pour nos oreilles.', 'يقيس المسافة بصوت حادّ لا تسمعه آذاننا.'],
  p: {
    vcc: ['VCC', 'VCC', 'L’alimentation, 5 V.', 'التغذية، 5 V.'],
    trig: ['TRIG', 'TRIG', 'La carte demande une mesure : une impulsion de 10 µs.', 'تطلب البطاقة قياساً: نبضة مدّتها 10 µs.'],
    echo: ['ECHO', 'ECHO', 'Reste à HIGH pendant tout le trajet du son.', 'يبقى على HIGH طوال رحلة الصوت.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.']
  },
  h: ['Il fait comme la chauve-souris : il crie, il écoute l’écho, et le temps d’attente lui dit où est le mur. Plus l’attente est longue, plus le mur est loin.',
    'يفعل مثل الخفّاش: يصيح ويسمع الصدى، ومدّة الانتظار تخبره بمكان الحائط. كلّما طال الانتظار كان الحائط أبعد.'],
  c: [
    ['Un des deux yeux envoie 8 vibrations à 40 000 Hz. L’autre écoute. Notre oreille s’arrête vers 20 000 Hz, alors on n’entend rien : c’est un ultrason.',
      'إحدى العينين ترسل 8 اهتزازات بتردّد 40 000 Hz. والأخرى تستمع. تتوقّف أذننا عند حوالي 20 000 Hz فلا نسمع شيئاً: هذا فوق صوتي.'],
    ['Dans l’air à 20 °C, le son parcourt 343 mètres par seconde, soit 0,0343 cm par microseconde. Il fait l’aller et le retour : on divise donc par 2.',
      'في الهواء عند 20 °C يقطع الصوت 343 متراً في الثانية، أي 0,0343 cm في الميكروثانية. يقطع الذهاب والإياب: لذلك نقسم على 2.']
  ],
  f: [['d = 0,0343 × t ÷ 2', ['d : distance en cm. t : durée de ECHO en microsecondes.', 'd: المسافة بـ cm. ‏t: مدّة ECHO بالميكروثانية.'], ['{t = 1000 µs} : {0,0343 × 1000 ÷ 2 = 17 cm}', '{t = 1000 µs}: {0,0343 × 1000 ÷ 2 = 17 cm}']]],
  b: [
    ['VCC vers 5 V, GND vers GND.', 'VCC إلى 5 V وGND إلى GND.'],
    ['TRIG vers une broche, par exemple 9.', 'TRIG إلى منفذ، مثلاً 9.'],
    ['ECHO vers une autre broche, par exemple 10.', 'ECHO إلى منفذ آخر، مثلاً 10.'],
    ['Avec une ESP32, protège l’entrée : ECHO sort en 5 V. Mets un pont diviseur.', 'مع ESP32 احمِ المدخل: يخرج ECHO بجهد 5 V. ضع مقسّم جهد.']
  ],
  e: ['Un tissu absorbe le son et un mur de biais le renvoie ailleurs : la mesure devient fausse. Il ne voit rien non plus à moins de 2 cm.',
    'القماش يمتصّ الصوت والحائط المائل يعكسه إلى مكان آخر: يصبح القياس خاطئاً. ولا يرى شيئاً أيضاً على أقلّ من 2 cm.'],
  t: ['Deux ronds côte à côte, comme des yeux, couverts d’une grille. Quatre broches en bas : VCC, TRIG, ECHO, GND, de gauche à droite quand les yeux te regardent.',
    'دائرتان جنباً إلى جنب مثل العينين، مغطّاتان بشبكة. أربعة دبابيس في الأسفل: VCC ثم TRIG ثم ECHO ثم GND، من اليسار إلى اليمين عندما تنظر إليك العينان.'],
  z: [
    [['Pourquoi divise-t-on par 2 ?', 'لماذا نقسم على 2؟'], [['Le son fait l’aller et le retour', 'لأن الصوت يذهب ويعود'], ['Il y a deux yeux', 'لأن هناك عينين'], ['Le capteur est lent', 'لأن الحسّاس بطيء']], 0, ['Le temps mesuré compte deux fois la distance.', 'الزمن المقيس يحسب المسافة مرّتين.']],
    [['ECHO dure 2000 µs. L’objet est à environ :', 'ECHO يدوم 2000 µs. الجسم على بعد حوالي:'], ['17 cm', '34 cm', '68 cm'], 1, ['{0,0343 × 2000 ÷ 2 = 34 cm}', '{0,0343 × 2000 ÷ 2 = 34 cm}']]
  ],
  s: ['son']
},

tmp36: {
  q: ['Un petit capteur qui donne une tension selon la température.', 'حسّاس صغير يعطي جهداً حسب الحرارة.'],
  p: {
    vcc: ['+ (5 V)', '+ (5 V)', 'Patte de gauche, face plate vers toi. De 2,7 à 5,5 V.', 'الساق اليسرى، والوجه المسطّح نحوك. من 2,7 إلى 5,5 V.'],
    out: ['sortie', 'الخرج', 'Patte du milieu. Va à une entrée analogique.', 'الساق الوسطى. تذهب إلى مدخل تماثلي.'],
    gnd: ['− (GND)', '− (GND)', 'Patte de droite.', 'الساق اليمنى.']
  },
  h: ['Pense à un thermomètre dont la graduation est en volts. À chaque degré de plus, la sortie monte de {10 mV}.',
    'فكّر في ميزان حرارة تدريجه بالفولت. مع كل درجة إضافية يرتفع الخرج {10 mV}.'],
  c: [
    ['Dedans, de minuscules transistors changent un peu de tension quand il fait plus chaud, et toujours de la même façon. La puce amplifie ce changement.',
      'في الداخل ترانزستورات صغيرة جداً يتغيّر جهدها قليلاً عندما ترتفع الحرارة، ودائماً بالطريقة نفسها. تضخّم الشريحة هذا التغيّر.'],
    ['À 0 °C, la sortie vaut déjà 500 mV. Ce décalage permet de mesurer aussi sous zéro sans tension négative.',
      'عند 0 °C يساوي الخرج 500 mV أصلاً. هذا الفرق يسمح بالقياس تحت الصفر دون جهد سالب.']
  ],
  f: [
    ['°C = (mV − 500) ÷ 10', ['mV : tension de sortie en millivolts.', 'mV: جهد الخرج بالميلي فولت.'], ['750 mV : {(750 − 500) ÷ 10 = 25 °C}', '750 mV: {(750 − 500) ÷ 10 = 25 °C}']],
    [['mV = lecture × 5000 ÷ 1024', 'mV = القراءة × 5000 ÷ 1024'], ['lecture : ce que donne {analogRead()} sur une carte 5 V.', 'القراءة: ما تعطيه {analogRead()} على بطاقة 5 V.'], ['Lecture 154 : {752 mV}, soit {25 °C}', 'القراءة 154: {752 mV}، أي {25 °C}']]
  ],
  b: [
    ['Tourne la face plate vers toi, les pattes en bas.', 'وجّه الوجه المسطّح نحوك والسيقان إلى الأسفل.'],
    ['Patte de gauche au 5 V, patte de droite à GND.', 'الساق اليسرى بـ 5 V واليمنى بـ GND.'],
    ['Patte du milieu à A0.', 'الساق الوسطى بـ A0.']
  ],
  e: ['Monté à l’envers, il devient brûlant en quelques secondes. Coupe l’alimentation avant de le toucher.',
    'إذا وُصّل بالمقلوب يصبح حارقاً خلال ثوانٍ. اقطع التغذية قبل لمسه.'],
  t: ['Une demi-lune avec trois pattes, la même forme que le transistor. Range-les dans deux boîtes différentes avec une étiquette en braille.',
    'نصف قمر بثلاث سيقان، بشكل الترانزستور نفسه. احفظهما في علبتين مختلفتين عليهما بطاقة برايل.'],
  z: [
    [['La sortie donne 700 mV. Il fait :', 'الخرج يعطي 700 mV. الحرارة:'], ['7 °C', '20 °C', '70 °C'], 1, ['{(700 − 500) ÷ 10 = 20 °C}', '{(700 − 500) ÷ 10 = 20 °C}']],
    [['Combien de millivolts en plus par degré ?', 'كم ميلي فولت إضافياً لكل درجة؟'], ['1 mV', '10 mV', '500 mV'], 1, ['10 mV par degré. Les 500 mV sont le point de départ, à 0 °C.', '10 mV لكل درجة. أما 500 mV فهي نقطة البداية عند 0 °C.']]
  ],
  s: ['tmp']
},

soil: {
  q: ['Il dit si la terre d’une plante est sèche ou humide.', 'يقول هل تربة النبتة جافّة أم رطبة.'],
  p: {
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    vcc: ['VCC', 'VCC', 'L’alimentation.', 'التغذية.'],
    out: ['sortie (AOUT)', 'الخرج (AOUT)', 'Va à une entrée analogique.', 'يذهب إلى مدخل تماثلي.']
  },
  h: ['Pense à ton doigt dans un pot de fleurs : tu sens tout de suite si la terre est mouillée. Le capteur fait pareil et donne un nombre.',
    'فكّر في إصبعك داخل أصيص: تحسّ فوراً هل التربة مبلّلة. يفعل الحسّاس الشيء نفسه ويعطي عدداً.'],
  c: [
    ['Le modèle capacitif a deux pistes de métal cachées sous un vernis. Avec la terre entre elles, elles forment un condensateur. L’eau augmente sa capacité.',
      'في النوع السعوي مساران معدنيان تحت طلاء. مع التربة بينهما يكوّنان مكثّفاً. الماء يزيد من سعته.'],
    ['Le circuit du capteur change cette capacité en tension. Ici, plus la terre est humide, plus la tension baisse.',
      'تحوّل دارة الحسّاس هذه السعة إلى جهد. هنا كلّما كانت التربة أرطب انخفض الجهد.'],
    ['Les modèles à deux pointes nues mesurent la résistance de la terre. Le courant et l’eau les rongent : on les alimente seulement pendant la mesure.',
      'الأنواع ذات الرأسين العاريين تقيس مقاومة التربة. التيار والماء يأكلانهما: نغذّيها أثناء القياس فقط.']
  ],
  f: [[['humidité = (sec − lecture) ÷ (sec − mouillé) × 100', 'الرطوبة = (جافّ − القراءة) ÷ (جافّ − مبلّل) × 100'], ['sec : nombre lu dans l’air. mouillé : nombre lu dans un verre d’eau.', 'جافّ: العدد المقروء في الهواء. مبلّل: العدد المقروء في كأس ماء.'], ['Avec 520, 260 et une lecture de 390 : {130 ÷ 260 × 100 = 50 %}', 'مع 520 و260 وقراءة 390: {130 ÷ 260 × 100 = 50 %}']]],
  b: [
    ['Relie GND et VCC à la carte.', 'صل GND وVCC بالبطاقة.'],
    ['Relie la sortie à A0.', 'صل الخرج بـ A0.'],
    ['Lis la valeur dans l’air, puis dans un verre d’eau : c’est l’étalonnage.', 'اقرأ القيمة في الهواء ثم في كأس ماء: هذه هي المعايرة.'],
    ['Plante le capteur jusqu’au trait, sans mouiller le haut.', 'اغرس الحسّاس حتى الخطّ دون تبليل الجزء العلوي.']
  ],
  e: ['L’électronique est en haut, sans protection. L’eau ne doit pas dépasser le trait dessiné sur la carte.',
    'الإلكترونيات في الأعلى دون حماية. يجب ألا يتجاوز الماء الخطّ المرسوم على البطاقة.'],
  t: ['Une longue lame plate avec une pointe en bas et un connecteur en haut. Colle un élastique à la hauteur du trait : tu sauras où t’arrêter.',
    'شفرة طويلة مسطّحة برأس في الأسفل وموصّل في الأعلى. ضع شريطاً مطّاطياً عند الخطّ: ستعرف أين تتوقّف.'],
  z: [
    [['Ici, la terre devient humide. La tension :', 'هنا تصبح التربة رطبة. الجهد:'], [['monte', 'يرتفع'], ['baisse', 'ينخفض'], ['ne bouge pas', 'لا يتغيّر']], 1, ['Environ 520 dans l’air, 260 dans l’eau.', 'حوالي 520 في الهواء و260 في الماء.']],
    [['Pourquoi étalonner le capteur ?', 'لماذا نعاير الحسّاس؟'], [['Chaque capteur donne des nombres un peu différents', 'لأن كل حسّاس يعطي أعداداً مختلفة قليلاً'], ['Pour le nettoyer', 'لتنظيفه'], ['Pour le recharger', 'لشحنه']], 0, ['On mesure les deux extrêmes, sec et mouillé, avec ton capteur.', 'نقيس الحدّين، الجافّ والمبلّل، بحسّاسك أنت.']]
  ],
  s: ['soil']
},

ldrmod: {
  q: ['Une photorésistance déjà montée avec sa résistance fixe. Elle donne une tension prête à lire.', 'مقاومة ضوئية مركّبة مع مقاومتها الثابتة. تعطي جهداً جاهزاً للقراءة.'],
  p: {
    vcc: ['VCC', 'VCC', 'L’alimentation : la même que ta carte, 5 V ou 3,3 V.', 'التغذية: مثل بطاقتك، 5 V أو 3,3 V.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    out: ['sortie (AO)', 'الخرج (AO)', 'Va à une entrée analogique.', 'يذهب إلى مدخل تماثلي.']
  },
  h: ['Le module contient deux résistances : une qui change avec la lumière, une qui ne change pas. La sortie est au milieu, et sa tension suit la lumière.',
    'في الوحدة مقاومتان: واحدة تتغيّر مع الضوء وأخرى ثابتة. الخرج في الوسط وجهده يتبع الضوء.'],
  c: [
    ['C’est un diviseur de tension. Quand la lumière monte, la photorésistance baisse et la sortie se rapproche de VCC.',
      'هذا مقسّم جهد. عندما يزيد الضوء تنخفض المقاومة الضوئية ويقترب الخرج من VCC.'],
    ['Certains modules sont câblés à l’envers : la tension baisse avec la lumière. Teste le tien avec ta main avant d’écrire le programme.',
      'بعض الوحدات موصولة بالعكس: ينخفض الجهد مع الضوء. اختبر وحدتك بيدك قبل كتابة البرنامج.'],
    ['Une carte 12 bits comme l’ESP32 donne un nombre de 0 à 4095. L’Uno, en 10 bits, donne de 0 à 1023.',
      'بطاقة 12 بت مثل ESP32 تعطي عدداً من 0 إلى 4095. أما Uno بـ 10 بت فتعطي من 0 إلى 1023.']
  ],
  f: [['Us = VCC × 10 ÷ (R + 10)', ['R : photorésistance en kΩ. 10 : résistance fixe en kΩ.', 'R: المقاومة الضوئية بـ kΩ. و10: المقاومة الثابتة بـ kΩ.'], ['Forte lumière, 1 kΩ sous 5 V : {5 × 10 ÷ 11 = 4,5 V}', 'ضوء قوي، 1 kΩ تحت 5 V: {5 × 10 ÷ 11 = 4,5 V}']]],
  b: [
    ['Relie VCC et GND à la carte.', 'صل VCC وGND بالبطاقة.'],
    ['Relie la sortie à A0. Sur l’ESP32, prends le GPIO 34.', 'صل الخرج بـ A0. على ESP32 استعمل GPIO 34.'],
    ['Note le nombre au noir et le nombre au soleil. Choisis un seuil entre les deux.', 'سجّل العدد في الظلام والعدد في الشمس. اختر عتبة بينهما.']
  ],
  e: ['N’alimente pas le module en 5 V avec une carte 3,3 V : sa sortie dépasserait ce que la broche supporte.',
    'لا تغذِّ الوحدة بـ 5 V مع بطاقة 3,3 V: يتجاوز خرجها ما يتحمّله المنفذ.'],
  t: ['Une petite carte avec un disque lisse au bout et trois ou quatre broches. Le disque est l’œil : c’est lui qu’il faut couvrir.',
    'بطاقة صغيرة في نهايتها قرص أملس وثلاثة أو أربعة دبابيس. القرص هو العين: هو الذي نغطّيه.'],
  z: [
    [['Le module contient :', 'تحتوي الوحدة على:'], [['une LED et un moteur', 'LED ومحرّك'], ['une photorésistance et une résistance fixe', 'مقاومة ضوئية ومقاومة ثابتة'], ['une pile', 'بطارية']], 1, ['Les deux ensemble forment un diviseur de tension.', 'الاثنتان معاً تكوّنان مقسّم جهد.']],
    [['Sur l’ESP32, la lecture va jusqu’à :', 'على ESP32 تصل القراءة إلى:'], ['255', '1023', '4095'], 2, ['12 bits donnent 4096 valeurs, de 0 à 4095.', '12 بت تعطي 4096 قيمة، من 0 إلى 4095.']]
  ],
  s: ['ldr', 'div', 'espa']
},

reed: {
  q: ['Un interrupteur qui se ferme quand un aimant approche, sans qu’on le touche.', 'قاطع ينغلق عندما يقترب مغناطيس، دون لمسه.'],
  p: {
    a: ['patte 1', 'الساق 1', 'Va à une broche de la carte. Il n’a pas de sens.', 'تذهب إلى منفذ في البطاقة. ليس له اتجاه.'],
    b: ['patte 2', 'الساق 2', 'Va à GND.', 'تذهب إلى GND.']
  },
  h: ['Pense à l’alarme d’un magasin. L’aimant est sur la porte, le contact est sur le mur. Porte fermée, ils sont proches. Porte ouverte, l’alarme sonne.',
    'فكّر في إنذار متجر. المغناطيس على الباب والقاطع على الحائط. الباب مغلق: هما متقاربان. الباب مفتوح: يرنّ الإنذار.'],
  c: [
    ['Dans un petit tube de verre, deux lames de fer très fines se font face sans se toucher. L’aimant les aimante à leur tour. Elles s’attirent, se touchent, et le courant passe.',
      'في أنبوب زجاجي صغير صفيحتان رقيقتان من الحديد متقابلتان دون تلامس. يمغنطهما المغناطيس. تتجاذبان وتتلامسان فيمرّ التيار.'],
    ['Quand l’aimant s’éloigne, les lames se séparent comme des ressorts. Le verre les protège de la poussière et de la rouille.',
      'عندما يبتعد المغناطيس تنفصل الصفيحتان مثل النوابض. يحميهما الزجاج من الغبار والصدأ.']
  ],
  d: { h: [['Porte', 'الباب'], ['Aimant', 'المغناطيس'], ['Broche lue', 'المنفذ المقروء']], r: [[['fermée', 'مغلق'], ['proche', 'قريب'], 'LOW'], [['ouverte', 'مفتوح'], ['loin', 'بعيد'], 'HIGH']] },
  b: [
    ['Relie une patte à une broche, l’autre à GND.', 'صل ساقاً بمنفذ والأخرى بـ GND.'],
    ['Déclare la broche en INPUT_PULLUP.', 'اجعل المنفذ INPUT_PULLUP.'],
    ['Colle l’aimant sur la porte, à moins de 1 cm du contact.', 'ألصق المغناطيس على الباب على أقلّ من 1 cm من القاطع.']
  ],
  e: ['Ne plie pas les pattes au ras du verre : il casse. Tiens la patte avec une pince et plie plus loin.',
    'لا تثنِ الساقين قرب الزجاج مباشرة: ينكسر. أمسك الساق بملقط واثنِها أبعد.'],
  t: ['Un tube de verre fin avec un fil à chaque bout. Approche l’aimant près de ton oreille : tu entends un clic très léger.',
    'أنبوب زجاجي رفيع مع سلك في كل طرف. قرّب المغناطيس قرب أذنك: تسمع «كليك» خفيفة جداً.'],
  z: [
    [['Qu’est-ce qui ferme le contact ?', 'ما الذي يغلق القاطع؟'], [['Un aimant', 'مغناطيس'], ['La lumière', 'الضوء'], ['Le bruit', 'الضجيج']], 0, ['L’aimant aimante les deux lames, et elles s’attirent.', 'يمغنط المغناطيس الصفيحتين فتتجاذبان.']],
    [['Avec INPUT_PULLUP, la porte ouverte donne :', 'مع INPUT_PULLUP، الباب المفتوح يعطي:'], ['HIGH', 'LOW', ['rien', 'لا شيء']], 0, ['Contact ouvert : la résistance interne tire la broche vers HIGH.', 'القاطع مفتوح: المقاومة الداخلية تسحب المنفذ إلى HIGH.']]
  ],
  s: ['reed']
},

laser: {
  q: ['Un faisceau laser éclaire un récepteur. Quand un objet coupe le faisceau, la sortie change.', 'شعاع ليزر يضيء مستقبلاً. عندما يقطع جسم الشعاع يتغيّر الخرج.'],
  p: {
    vcc: ['VCC', 'VCC', 'L’alimentation du récepteur.', 'تغذية المستقبل.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    out: ['sortie (OUT)', 'الخرج (OUT)', 'HIGH : faisceau reçu. LOW : faisceau coupé.', 'HIGH: وصل الشعاع. LOW: انقطع الشعاع.']
  },
  h: ['Pense à un fil tendu en travers d’une porte. Quelqu’un passe, le fil bouge, tu le sais. Ici le fil est en lumière, et personne ne trébuche.',
    'فكّر في خيط مشدود أمام باب. يمرّ شخص فيتحرّك الخيط فتعرف. هنا الخيط من ضوء ولا يتعثّر أحد.'],
  c: [
    ['Une lampe envoie sa lumière partout. Un laser envoie une seule couleur, et tous ses rayons vont dans la même direction. Le faisceau reste donc fin, même loin.',
      'المصباح يرسل ضوءه في كل مكان. أما الليزر فيرسل لوناً واحداً وكل أشعّته في الاتجاه نفسه. لذلك يبقى الشعاع رفيعاً حتى بعيداً.'],
    ['En face, un récepteur change la lumière en signal électrique. La carte lit HIGH ou LOW, comme avec un bouton.',
      'في المقابل مستقبل يحوّل الضوء إلى إشارة كهربائية. تقرأ البطاقة HIGH أو LOW كما تفعل مع الزر.']
  ],
  f: [['v = L ÷ t', ['v : vitesse de l’objet. L : longueur de l’objet. t : durée où le faisceau est coupé.', 'v: سرعة الجسم. L: طول الجسم. t: مدّة انقطاع الشعاع.'], ['Voiture jouet de 0,1 m, coupure de 0,2 s : {0,1 ÷ 0,2 = 0,5 m/s}', 'سيارة لعبة طولها 0,1 m وانقطاع 0,2 s: {0,1 ÷ 0,2 = 0,5 m/s}']]],
  b: [
    ['Fixe le laser et le récepteur face à face, plus bas que les yeux.', 'ثبّت الليزر والمستقبل متقابلين، أخفض من مستوى العينين.'],
    ['Relie VCC, GND et OUT du récepteur à la carte.', 'صل VCC وGND وOUT المستقبل بالبطاقة.'],
    ['Règle la direction jusqu’à lire HIGH.', 'اضبط الاتجاه حتى تقرأ HIGH.'],
    ['Passe la main : la lecture doit tomber à LOW.', 'مرّر يدك: يجب أن تنزل القراءة إلى LOW.']
  ],
  e: ['Ne regarde jamais le faisceau et ne le dirige vers personne. Un miroir ou une vitre peut aussi le renvoyer dans un œil. Un adulte installe et règle le laser.',
    'لا تنظر أبداً إلى الشعاع ولا توجّهه نحو أحد. وقد تعكسه مرآة أو زجاج إلى العين. شخص راشد يركّب الليزر ويضبطه.'],
  t: ['Le faisceau ne se sent pas et ne chauffe pas la main. Demande un « bip » à la carte quand il est coupé : tu sauras où il passe.',
    'الشعاع لا يُحسّ ولا يسخّن اليد. اطلب من البطاقة «بيب» عندما ينقطع: ستعرف أين يمرّ.'],
  z: [
    [['Un objet passe dans le faisceau. La sortie donne :', 'يمرّ جسم في الشعاع. الخرج يعطي:'], ['HIGH', 'LOW', ['un son', 'صوتاً']], 1, ['Le récepteur ne voit plus la lumière.', 'لم يعد المستقبل يرى الضوء.']],
    [['Que faut-il ne jamais faire ?', 'ما الذي لا يجب فعله أبداً؟'], [['Regarder le faisceau', 'النظر إلى الشعاع'], ['Couper le faisceau avec un carton', 'قطع الشعاع بورق مقوّى'], ['Éteindre le laser', 'إطفاء الليزر']], 0, ['Même faible, un laser peut blesser l’œil.', 'حتى الليزر الضعيف قد يؤذي العين.']]
  ],
  s: ['las']
},

bt: {
  q: ['Il relie la carte à un téléphone ou à une tablette, sans fil.', 'يصل البطاقة بهاتف أو لوحة دون سلك.'],
  p: {
    vcc: ['VCC', 'VCC', 'L’alimentation, 5 V pour un HC-05.', 'التغذية، 5 V لوحدة HC-05.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    tx: ['TX', 'TX', 'Le module parle. Va au RX de la carte.', 'الوحدة تتكلّم. يذهب إلى RX البطاقة.'],
    rx: ['RX', 'RX', 'Le module écoute. Va au TX de la carte, en 3,3 V.', 'الوحدة تستمع. يذهب إلى TX البطاقة، بجهد 3,3 V.']
  },
  h: ['Pense à deux talkies-walkies réglés ensemble. Le téléphone envoie une lettre, le module la reçoit et la répète à la carte par un fil.',
    'فكّر في جهازي لاسلكي مضبوطين معاً. يرسل الهاتف حرفاً، تستقبله الوحدة وتعيده للبطاقة عبر سلك.'],
  c: [
    ['Bluetooth utilise des ondes radio autour de 2,4 GHz, comme le Wi-Fi. La portée est d’une dizaine de mètres.',
      'يستعمل Bluetooth موجات راديو حول 2,4 GHz مثل Wi-Fi. المدى حوالي عشرة أمتار.'],
    ['Entre le module et la carte, les lettres passent bit après bit sur un seul fil : c’est une liaison série. À 9600 bauds, il passe 9600 bits par seconde.',
      'بين الوحدة والبطاقة تمرّ الحروف بتاً بعد بت على سلك واحد: هذا اتصال تسلسلي. بسرعة 9600 باود يمرّ 9600 بت في الثانية.'],
    ['Les fils se croisent : le TX de l’un va au RX de l’autre. Celui qui parle doit être relié à celui qui écoute.',
      'تتقاطع الأسلاك: TX الأول يذهب إلى RX الثاني. من يتكلّم يجب أن يوصل بمن يستمع.']
  ],
  f: [
    ['λ = c ÷ f', ['{λ} : longueur d’onde. c : 300 000 000 m/s. f : fréquence.', '{λ}: طول الموجة. c: ‏300 000 000 m/s. ‏f: التردّد.'], ['{300 000 000 ÷ 2 400 000 000 = 0,125 m = 12,5 cm}', '{300 000 000 ÷ 2 400 000 000 = 0,125 m = 12,5 cm}']],
    [['lettres par seconde = bauds ÷ 10', 'الحروف في الثانية = باود ÷ 10'], ['Chaque lettre prend 10 bits : un départ, huit bits, un arrêt.', 'كل حرف يأخذ 10 بتات: بداية وثمانية بتات ونهاية.'], ['{9600 ÷ 10 = 960}', '{9600 ÷ 10 = 960}']]
  ],
  b: [
    ['VCC vers 5 V, GND vers GND.', 'VCC إلى 5 V وGND إلى GND.'],
    ['TX du module vers le RX de la carte.', 'TX الوحدة إلى RX البطاقة.'],
    ['TX de la carte vers le RX du module, à travers 1 kΩ, avec 2 kΩ entre RX et GND.', 'TX البطاقة إلى RX الوحدة عبر 1 kΩ، مع 2 kΩ بين RX وGND.'],
    ['Sur le téléphone, choisis HC-05. Le code est souvent 1234.', 'على الهاتف اختر HC-05. الرمز غالباً 1234.']
  ],
  e: ['TX sur TX : les deux parlent, personne n’écoute. Croise les fils. Et enlève-les pendant que tu envoies un programme dans l’Uno.',
    'TX على TX: الاثنان يتكلّمان ولا أحد يستمع. اعكس السلكين. وانزعهما أثناء إرسال البرنامج إلى Uno.'],
  t: ['Une petite carte étroite avec six broches au bout. Une piste en zigzag dépasse à l’autre bout : c’est l’antenne, ne la couvre pas.',
    'بطاقة صغيرة ضيّقة بستّة دبابيس في طرفها. في الطرف الآخر مسار متعرّج: هو الهوائي، لا تغطّه.'],
  z: [
    [['Le TX du module va :', 'TX الوحدة يذهب إلى:'], [['au TX de la carte', 'TX البطاقة'], ['au RX de la carte', 'RX البطاقة'], ['au 5 V', '5 V']], 1, ['Celui qui parle est relié à celui qui écoute.', 'من يتكلّم يوصل بمن يستمع.']],
    [['Pourquoi mettre 1 kΩ et 2 kΩ sur RX ?', 'لماذا نضع 1 kΩ و2 kΩ على RX؟'], [['Pour descendre de 5 V à 3,3 V', 'للنزول من 5 V إلى 3,3 V'], ['Pour aller plus loin', 'لزيادة المدى'], ['Pour économiser la pile', 'لتوفير البطارية']], 0, ['C’est un diviseur : {5 × 2 ÷ 3 = 3,3 V}.', 'هذا مقسّم جهد: {5 × 2 ÷ 3 = 3,3 V}.']]
  ],
  s: ['bt']
},

dht: {
  q: ['Il mesure la température et l’humidité de l’air.', 'يقيس حرارة الهواء ورطوبته.'],
  p: {
    vcc: ['VCC', 'VCC', 'L’alimentation, de 3 à 5 V.', 'التغذية، من 3 إلى 5 V.'],
    data: ['données (DATA)', 'البيانات (DATA)', 'Un seul fil pour les deux mesures.', 'سلك واحد للقياسين.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.']
  },
  h: ['Pense à un petit bulletin météo : tu poses une question, il répond « 24 degrés, 45 % ». Il lui faut une seconde de repos entre deux questions.',
    'فكّر في نشرة جوّية صغيرة: تسأل فيجيب «24 درجة، 45 %». يحتاج إلى ثانية راحة بين سؤالين.'],
  c: [
    ['Pour l’humidité, une fine couche absorbe l’eau de l’air entre deux électrodes. Plus elle est humide, mieux elle conduit. Pour la température, il utilise une thermistance.',
      'للرطوبة، طبقة رقيقة بين قطبين تمتصّ ماء الهواء. كلّما كانت أرطب كان نقلها للكهرباء أفضل. وللحرارة يستعمل مقاومة حرارية.'],
    ['Une petite puce fait les calculs et envoie 40 bits : 16 pour l’humidité, 16 pour la température, 8 pour vérifier qu’il n’y a pas d’erreur.',
      'شريحة صغيرة تقوم بالحسابات وترسل 40 بتاً: 16 للرطوبة و16 للحرارة و8 للتحقّق من عدم وجود خطأ.'],
    ['Une humidité de 50 % veut dire que l’air contient la moitié de l’eau qu’il pourrait contenir à cette température.',
      'رطوبة 50 % تعني أن الهواء يحتوي نصف الماء الذي يمكنه أن يحتويه عند هذه الحرارة.']
  ],
  f: [[['contrôle = somme des 4 octets', 'التحقّق = مجموع البايتات الأربعة'], ['Si la somme est fausse, la carte jette la mesure.', 'إذا كان المجموع خاطئاً ترفض البطاقة القياس.'], ['Humidité 45,0 et température 24,0 : {45 + 0 + 24 + 0 = 69}', 'رطوبة 45,0 وحرارة 24,0: {45 + 0 + 24 + 0 = 69}']]],
  d: { h: [['Mesure', 'القياس'], ['De', 'من'], ['À', 'إلى'], ['Précision', 'الدقّة']], r: [[['température', 'الحرارة'], '0 °C', '50 °C', '± 2 °C'], [['humidité', 'الرطوبة'], '20 %', '80 %', '± 5 %']] },
  b: [
    ['VCC vers 5 V (3,3 V avec une ESP32), GND vers GND.', 'VCC إلى 5 V (‏3,3 V مع ESP32) وGND إلى GND.'],
    ['DATA vers une broche, par exemple 2.', 'DATA إلى منفذ، مثلاً 2.'],
    ['Capteur nu à quatre pattes : ajoute 10 kΩ entre DATA et VCC.', 'حسّاس وحده بأربع سيقان: أضف 10 kΩ بين DATA وVCC.'],
    ['Attends au moins une seconde entre deux lectures.', 'انتظر ثانية على الأقلّ بين قراءتين.']
  ],
  e: ['Si tu lis trop vite, il répond « nan » : ce n’est pas un nombre. Attends 1 à 2 secondes entre deux mesures.',
    'إذا قرأت بسرعة كبيرة يجيب «nan»: أي ليس عدداً. انتظر من ثانية إلى ثانيتين بين قياسين.'],
  t: ['Une petite boîte avec des fentes sur une face et trois ou quatre broches en bas. Souffle dedans : l’humidité lue monte.',
    'علبة صغيرة فيها شقوق في وجه واحد وثلاثة أو أربعة دبابيس في الأسفل. انفخ فيها: ترتفع الرطوبة المقروءة.'],
  z: [
    [['Combien de fils pour les deux mesures ?', 'كم سلك بيانات للقياسين؟'], [['Un', 'واحد'], ['Deux', 'اثنان'], ['Quatre', 'أربعة']], 0, ['Les 40 bits passent l’un après l’autre sur DATA.', 'تمرّ 40 بتاً واحداً بعد الآخر على DATA.']],
    [['Tu lis toutes les 100 ms. Que se passe-t-il ?', 'تقرأ كل 100 ms. ماذا يحدث؟'], [['La mesure est plus précise', 'يصبح القياس أدقّ'], ['Le capteur répond « nan »', 'يجيب الحسّاس «nan»'], ['Il chauffe', 'يسخن']], 1, ['Le DHT11 donne au plus une mesure par seconde.', 'يعطي DHT11 قياساً واحداً في الثانية على الأكثر.']]
  ],
  s: ['dht', 'dht2']
},

/* ------------------------------------------------------------ commandes */
spdt: {
  q: ['Un interrupteur à trois bornes. Il relie la sortie au + ou au −, jamais aux deux.', 'قاطع بثلاثة أطراف. يصل الخرج بـ + أو بـ −، وليس بالاثنين أبداً.'],
  p: {
    hi: ['1 (+)', '1 (+)', 'Va au + de la pile.', 'يذهب إلى + البطارية.'],
    out: ['sortie', 'الخرج', 'La borne du milieu. Elle donne 1 ou 0.', 'الطرف الأوسط. يعطي 1 أو 0.'],
    lo: ['0 (−)', '0 (−)', 'Va au − de la pile.', 'يذهب إلى − البطارية.']
  },
  h: ['Pense à un aiguillage de train : la voie du milieu continue à gauche ou à droite. Il y a toujours un chemin, donc toujours une réponse claire.',
    'فكّر في محوّل سكّة القطار: السكّة الوسطى تكمل يساراً أو يميناً. هناك دائماً طريق، إذن دائماً جواب واضح.'],
  c: [
    ['On l’appelle SPDT ou va-et-vient : un contact commun, deux positions. Le contact du milieu touche toujours un des deux côtés.',
      'نسمّيه SPDT: تماسّ مشترك واحد ووضعان. التماسّ الأوسط يلمس دائماً إحدى الجهتين.'],
    ['En logique, 1 veut dire « tension haute » et 0 veut dire « tension basse ». Relier la sortie au + ou au − donne un vrai 1 ou un vrai 0, sans résistance de rappel.',
      'في المنطق، 1 تعني «جهد عالٍ» و0 تعني «جهد منخفض». وصل الخرج بـ + أو − يعطي 1 حقيقياً أو 0 حقيقياً دون مقاومة سحب.']
  ],
  d: { h: [['Position', 'الوضع'], ['Sortie reliée au', 'الخرج موصول بـ'], ['Valeur', 'القيمة']], r: [[['haut', 'فوق'], '+', '1'], [['bas', 'تحت'], '−', '0']] },
  b: [
    ['Relie la borne 1 au + de la pile.', 'صل الطرف 1 بـ + البطارية.'],
    ['Relie la borne 0 au −.', 'صل الطرف 0 بـ −.'],
    ['Relie la sortie à l’entrée de la porte logique.', 'صل الخرج بمدخل البوابة المنطقية.']
  ],
  e: ['Le + sur la borne du milieu et le − sur un côté : quand le levier passe de ce côté, c’est un court-circuit.',
    '+ على الطرف الأوسط و− على جهة: عندما يصل الذراع إلى تلك الجهة تحدث دارة قصيرة.'],
  t: ['Un petit bloc avec un levier qui glisse entre deux crans. Trois pattes alignées : celle du milieu est la sortie.',
    'كتلة صغيرة فيها ذراع تنزلق بين وضعين. ثلاث سيقان على خطّ واحد: الوسطى هي الخرج.'],
  z: [
    [['Quelle borne est la sortie ?', 'أي طرف هو الخرج؟'], [['Celle du milieu', 'الأوسط'], ['Celle de gauche', 'الأيسر'], ['Celle de droite', 'الأيمن']], 0, ['Le contact commun est au milieu.', 'التماسّ المشترك في الوسط.']],
    [['Pourquoi n’a-t-on pas besoin de résistance de rappel ?', 'لماذا لا نحتاج إلى مقاومة سحب؟'], [['La sortie est toujours reliée au + ou au −', 'لأن الخرج موصول دائماً بـ + أو −'], ['La pile est faible', 'لأن البطارية ضعيفة'], ['Il n’y a pas de courant', 'لأنه لا يوجد تيار']], 0, ['Elle ne reste jamais en l’air.', 'لا يبقى معلّقاً أبداً.']]
  ],
  s: ['sw']
},

touch: {
  q: ['Deux surfaces de métal séparées. Ton doigt les relie et laisse passer un tout petit courant.', 'سطحان معدنيان منفصلان. إصبعك يصل بينهما ويمرّر تياراً صغيراً جداً.'],
  p: {
    a: ['pastille 1', 'اللوحة 1', 'Va vers la base du transistor, à travers une résistance.', 'تذهب نحو قاعدة الترانزستور عبر مقاومة.'],
    b: ['pastille 2', 'اللوحة 2', 'Va au + de la pile.', 'تذهب إلى + البطارية.']
  },
  h: ['Ta peau conduit un peu l’électricité, surtout si elle est humide. Le doigt devient un fil, mais un fil très résistant.',
    'جلدك ينقل الكهرباء قليلاً، خاصة إذا كان رطباً. يصبح الإصبع سلكاً، لكنه سلك مقاومته كبيرة جداً.'],
  c: [
    ['La résistance du doigt est de l’ordre de {1 MΩ}. Le courant est minuscule, quelques millionièmes d’ampère : tu ne sens rien et une LED ne s’allume pas.',
      'مقاومة الإصبع في حدود {1 MΩ}. التيار ضئيل جداً، بضعة أجزاء من مليون من الأمبير: لا تحسّ بشيء ولا يشتعل LED.'],
    ['Deux transistors montés en cascade amplifient ce courant deux fois. On appelle ce montage une paire Darlington. Les gains se multiplient.',
      'ترانزستوران متتاليان يضخّمان هذا التيار مرّتين. نسمّي هذا التركيب زوج دارلنغتون. يُضرب الكسبان في بعضهما.']
  ],
  f: [
    ['I = U ÷ R', ['Courant qui passe par le doigt.', 'التيار الذي يمرّ عبر الإصبع.'], ['{4,5 ÷ 1 000 000 = 0,000 0045 A = 4,5 µA}', '{4,5 ÷ 1 000 000 = 0,000 0045 A = 4,5 µA}']],
    [['gain = β1 × β2', 'الكسب = β1 × β2'], ['Gain de deux transistors en Darlington.', 'كسب ترانزستورين على شكل دارلنغتون.'], ['{100 × 100 = 10 000}', '{100 × 100 = 10 000}']]
  ],
  b: [
    ['Relie une pastille au + de la pile (4,5 V).', 'صل لوحة بـ + البطارية (4,5 V).'],
    ['Relie l’autre à la base du premier transistor, avec 1 kΩ.', 'صل الأخرى بقاعدة الترانزستور الأول مع 1 kΩ.'],
    ['Pose un doigt sur les deux à la fois.', 'ضع إصبعاً على الاثنتين معاً.']
  ],
  e: ['Utilise seulement des piles. Ne touche jamais un montage relié à la prise du mur.',
    'استعمل البطاريات فقط. لا تلمس أبداً تركيباً موصولاً بمقبس الحائط.'],
  t: ['Deux plaques lisses et froides, séparées par un petit creux. Le doigt doit toucher les deux. Une peau très sèche marche moins bien.',
    'لوحتان ملساوان باردتان يفصل بينهما فراغ صغير. يجب أن يلمسهما الإصبع معاً. الجلد الجافّ جداً يعمل أقلّ.'],
  z: [
    [['Pourquoi faut-il des transistors ?', 'لماذا نحتاج إلى ترانزستورات؟'], [['Le courant du doigt est trop faible pour une LED', 'لأن تيار الإصبع ضعيف جداً بالنسبة إلى LED'], ['Pour protéger le doigt', 'لحماية الإصبع'], ['Pour faire du son', 'لإصدار صوت']], 0, ['Quelques microampères ne suffisent pas : on amplifie.', 'بضعة ميكروأمبير لا تكفي: نضخّمها.']],
    [['Deux transistors de gain 100 en Darlington :', 'ترانزستوران كسب كل منهما 100 على شكل دارلنغتون:'], ['200', '1000', '10 000'], 2, ['Les gains se multiplient : {100 × 100}.', 'يُضرب الكسبان: {100 × 100}.']]
  ],
  s: ['tr', 'bjt']
},

potmod: {
  q: ['Un bouton tournant sur une petite carte. Il donne une tension réglable, prête à lire.', 'زر دوّار على بطاقة صغيرة. يعطي جهداً قابلاً للضبط وجاهزاً للقراءة.'],
  p: {
    vcc: ['VCC', 'VCC', 'La même tension que la carte : 5 V ou 3,3 V.', 'الجهد نفسه للبطاقة: 5 V أو 3,3 V.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    out: ['sortie (OUT)', 'الخرج (OUT)', 'La tension du curseur. Va à une entrée analogique.', 'جهد المنزلق. يذهب إلى مدخل تماثلي.']
  },
  h: ['C’est un potentiomètre dont les trois pattes sont déjà soudées. Tu tournes, et la sortie passe de 0 à VCC.',
    'هو مقاومة متغيّرة سيقانها الثلاث ملحومة. تدير الزر فينتقل الخرج من 0 إلى VCC.'],
  c: [
    ['La carte découpe la tension en marches d’escalier. L’Uno a 1024 marches (10 bits), l’ESP32 en a 4096 (12 bits). Plus il y a de marches, plus la mesure est fine.',
      'تقسّم البطاقة الجهد إلى درجات سلّم. لـ Uno ‏1024 درجة (10 بت)، ولـ ESP32 ‏4096 درجة (12 بت). كلّما زادت الدرجات كان القياس أدقّ.'],
    ['Cette transformation s’appelle la conversion analogique-numérique. Une tension peut prendre toutes les valeurs, un nombre avance par sauts.',
      'هذا التحويل يسمّى التحويل التماثلي الرقمي. الجهد يأخذ كل القيم، أما العدد فيتقدّم بقفزات.']
  ],
  f: [
    [['1 marche = VCC ÷ 1024', 'درجة واحدة = VCC ÷ 1024'], ['Le plus petit écart que l’Uno voit.', 'أصغر فرق تراه Uno.'], ['{5 ÷ 1024 = 0,0049 V = 4,9 mV}', '{5 ÷ 1024 = 0,0049 V = 4,9 mV}']],
    [['angle = lecture ÷ 1023 × 180', 'الزاوية = القراءة ÷ 1023 × 180'], ['Pour commander un servo avec le bouton. C’est ce que fait {map()}.', 'للتحكّم في سيرفو بالزر. هذا ما تفعله {map()}.'], ['{512 ÷ 1023 × 180 = 90°}', '{512 ÷ 1023 × 180 = 90°}']]
  ],
  b: [
    ['Relie VCC et GND à la carte.', 'صل VCC وGND بالبطاقة.'],
    ['Relie OUT à A0. Sur l’ESP32, prends le GPIO 34.', 'صل OUT بـ A0. على ESP32 استعمل GPIO 34.'],
    ['Lis avec {analogRead()} et tourne le bouton.', 'اقرأ بـ {analogRead()} وأدر الزر.']
  ],
  e: ['Relié à une broche sans entrée analogique, il ne donne que 0 ou 1. Sur l’Uno, choisis de A0 à A5.',
    'إذا وُصّل بمنفذ ليس مدخلاً تماثلياً لا يعطي إلا 0 أو 1. على Uno اختر من A0 إلى A5.'],
  t: ['Un bouton rond qui tourne et s’arrête aux deux bouts. Colle un point en relief sur le bouton : tu sentiras sa position.',
    'زر مستدير يدور ويتوقّف في الطرفين. ألصق نقطة بارزة على الزر: ستحسّ بوضعه.'],
  z: [
    [['Sur l’Uno, la lecture va de 0 à :', 'على Uno تكون القراءة من 0 إلى:'], ['255', '1023', '4095'], 1, ['10 bits donnent 1024 valeurs, de 0 à 1023.', '10 بت تعطي 1024 قيمة، من 0 إلى 1023.']],
    [['OUT doit aller à :', 'OUT يجب أن يذهب إلى:'], [['une entrée analogique', 'مدخل تماثلي'], ['une broche 5V', 'منفذ 5V'], ['GND', 'GND']], 0, ['Une entrée analogique mesure une tension, pas seulement 0 ou 1.', 'المدخل التماثلي يقيس جهداً، وليس 0 أو 1 فقط.']]
  ],
  s: ['div', 'espa', 'uno']
},

btnmod: {
  q: ['Un bouton sur une petite carte, avec sa résistance de rappel. Il donne HIGH quand tu appuies.', 'زر على بطاقة صغيرة مع مقاومة السحب. يعطي HIGH عندما تضغط.'],
  p: {
    vcc: ['VCC', 'VCC', 'La même tension que la carte.', 'الجهد نفسه للبطاقة.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    out: ['sortie (OUT)', 'الخرج (OUT)', 'HIGH quand on appuie, LOW sinon.', 'HIGH عند الضغط، وLOW في غير ذلك.']
  },
  h: ['C’est une question à deux réponses : « on appuie ? » Oui, c’est HIGH. Non, c’est LOW.',
    'هو سؤال له جوابان: «هل نضغط؟» نعم: HIGH. لا: LOW.'],
  c: [
    ['Relâché, une résistance de 10 kΩ relie la sortie à GND : la carte lit LOW. Appuyé, le bouton relie la sortie à VCC : la carte lit HIGH.',
      'عند تركه تصل مقاومة 10 kΩ الخرج بـ GND: تقرأ البطاقة LOW. عند الضغط يصل الزر الخرج بـ VCC: تقرأ البطاقة HIGH.'],
    ['Le programme peut réagir à l’appui (LOW devient HIGH) ou à l’état (tant que c’est HIGH). Pour compter des appuis, on cherche le passage de LOW à HIGH.',
      'يمكن للبرنامج أن يتفاعل مع لحظة الضغط (LOW يصبح HIGH) أو مع الحالة (ما دام HIGH). لعدّ الضغطات نبحث عن الانتقال من LOW إلى HIGH.']
  ],
  d: { h: [['Bouton', 'الزر'], ['OUT', 'OUT'], ['digitalRead()', 'digitalRead()']], r: [[['relâché', 'متروك'], '0 V', 'LOW'], [['appuyé', 'مضغوط'], 'VCC', 'HIGH']] },
  b: [
    ['Relie VCC et GND à la carte.', 'صل VCC وGND بالبطاقة.'],
    ['Relie OUT à une broche, par exemple 2.', 'صل OUT بمنفذ، مثلاً 2.'],
    ['Déclare la broche en INPUT, puis lis-la avec {digitalRead(2)}.', 'اجعل المنفذ INPUT ثم اقرأه بـ {digitalRead(2)}.']
  ],
  e: ['Certains modules donnent LOW quand on appuie. Fais un essai avec le moniteur série avant d’écrire la suite.',
    'بعض الوحدات تعطي LOW عند الضغط. جرّب بالشاشة التسلسلية قبل كتابة البقية.'],
  t: ['Une petite carte avec un rond qui s’enfonce et fait « clic ». Les trois broches sont sur un bord.',
    'بطاقة صغيرة فيها دائرة تنخفض وتصدر «كليك». الدبابيس الثلاثة على حافة.'],
  z: [
    [['On appuie. OUT donne :', 'نضغط. OUT يعطي:'], ['LOW', 'HIGH', ['rien', 'لا شيء']], 1, ['Le bouton relie OUT à VCC.', 'يصل الزر OUT بـ VCC.']],
    [['Quelle fonction lit ce module ?', 'أي دالّة تقرأ هذه الوحدة؟'], ['digitalRead()', 'analogWrite()', 'tone()'], 0, ['Il n’y a que deux états, HIGH et LOW.', 'هناك حالتان فقط، HIGH وLOW.']]
  ],
  s: ['btn', 'deb']
},

keys: {
  q: ['Plusieurs boutons sur une carte. Chaque touche a son fil, et toutes partagent GND.', 'عدّة أزرار على بطاقة. لكل زر سلكه، وكلها تتقاسم GND.'],
  p: {
    gnd: ['GND', 'GND', 'Commun à toutes les touches.', 'مشترك لكل الأزرار.'],
    k0: ['touches 1 à 8', 'الأزرار 1 إلى 8', 'Un fil par touche, vers une broche en INPUT_PULLUP.', 'سلك لكل زر نحو منفذ INPUT_PULLUP.']
  },
  h: ['Pense à un piano : chaque touche a sa propre corde. Ici, chaque touche a sa propre broche.',
    'فكّر في بيانو: لكل مفتاح وتر خاص. هنا لكل زر منفذ خاص.'],
  c: [
    ['La carte tient chaque broche à HIGH avec une résistance interne (INPUT_PULLUP). Appuyer relie la broche à GND : elle passe à LOW.',
      'تُبقي البطاقة كل منفذ على HIGH بمقاومة داخلية (INPUT_PULLUP). الضغط يصل المنفذ بـ GND فيصبح LOW.'],
    ['Le programme fait le tour des broches très vite, des milliers de fois par seconde. Il trouve la touche appuyée avant que tu la relâches.',
      'يمرّ البرنامج على المنافذ بسرعة كبيرة، آلاف المرّات في الثانية. يجد الزر المضغوط قبل أن تتركه.']
  ],
  f: [[['fils = touches + 1', 'الأسلاك = الأزرار + 1'], ['Un fil par touche, plus GND.', 'سلك لكل زر، زائد GND.'], ['{8 + 1 = 9 fils}', '{8 + 1 = 9}']]],
  b: [
    ['Relie GND au GND de la carte.', 'صل GND بـ GND البطاقة.'],
    ['Relie chaque touche à une broche.', 'صل كل زر بمنفذ.'],
    ['Déclare les broches en INPUT_PULLUP dans une boucle {for}.', 'اجعل المنافذ INPUT_PULLUP داخل حلقة {for}.'],
    ['Appuyée, une touche se lit LOW.', 'الزر المضغوط يُقرأ LOW.']
  ],
  e: ['Avec INPUT au lieu de INPUT_PULLUP, les broches restent en l’air et les touches semblent s’appuyer toutes seules.',
    'مع INPUT بدل INPUT_PULLUP تبقى المنافذ معلّقة وتبدو الأزرار كأنها تُضغط وحدها.'],
  t: ['Une rangée de boutons qui font « clic ». Colle un point en relief sur la première touche pour trouver le début.',
    'صفّ من الأزرار تصدر «كليك». ألصق نقطة بارزة على الزر الأول لتجد البداية.'],
  z: [
    [['Une touche est appuyée. Sa broche donne :', 'زر مضغوط. منفذه يعطي:'], ['HIGH', 'LOW', ['un nombre de 0 à 1023', 'عدداً من 0 إلى 1023']], 1, ['La touche relie la broche à GND.', 'يصل الزر المنفذ بـ GND.']],
    [['Combien de fils pour 8 touches ?', 'كم سلكاً لـ 8 أزرار؟'], ['8', '9', '16'], 1, ['Huit touches et un GND commun.', 'ثمانية أزرار وGND مشترك.']]
  ],
  s: ['btn', 'sw']
},

pads: {
  q: ['Des surfaces de métal que la carte ESP32 sent quand un doigt les touche. Il n’y a aucune pièce qui bouge.', 'أسطح معدنية تحسّ بها بطاقة ESP32 عندما يلمسها إصبع. لا توجد أي قطعة متحرّكة.'],
  p: {
    k0: ['touches 1 à 8', 'اللمسات 1 إلى 8', 'Un seul fil par touche, vers une broche tactile de l’ESP32.', 'سلك واحد لكل لمسة نحو منفذ لمس في ESP32.']
  },
  h: ['Pense à un verre qu’on remplit et qu’on vide sans arrêt. Ton doigt agrandit le verre : il met plus de temps à se remplir, et la carte le remarque.',
    'فكّر في كأس نملؤها ونفرغها باستمرار. إصبعك يكبّر الكأس: يطول ملؤها فتلاحظ البطاقة ذلك.'],
  c: [
    ['La touche et ton doigt forment un condensateur. Ton corps ajoute de la capacité, parce qu’il est grand et qu’il conduit.',
      'تكوّن اللمسة مع إصبعك مكثّفاً. جسمك يضيف سعة لأنه كبير وناقل للكهرباء.'],
    ['L’ESP32 charge et décharge la touche en boucle et compte les tours pendant un temps fixe. Doigt posé, les tours sont plus lents et le nombre baisse.',
      'تشحن ESP32 اللمسة وتفرغها باستمرار وتعدّ الدورات خلال زمن ثابت. عند وضع الإصبع تبطؤ الدورات وينخفض العدد.'],
    ['Les écrans de téléphone utilisent la même idée. C’est pour cela qu’ils ne sentent pas un gant épais.',
      'شاشات الهواتف تستعمل الفكرة نفسها. لهذا لا تحسّ بقفّاز سميك.']
  ],
  f: [[['touché si touchRead() est plus petit que le seuil', 'لمس إذا كان touchRead() أصغر من العتبة'], ['Le seuil se choisit entre la valeur au repos et la valeur avec le doigt.', 'تُختار العتبة بين قيمة الراحة وقيمة وضع الإصبع.'], ['Repos : 60 à 75. Doigt : 10 à 20. Seuil : 40.', 'راحة: من 60 إلى 75. إصبع: من 10 إلى 20. العتبة: 40.']]],
  b: [
    ['Découpe des morceaux de papier aluminium, un par touche.', 'اقطع قطعاً من ورق الألمنيوم، واحدة لكل لمسة.'],
    ['Relie chacun à une broche tactile : GPIO 4, 13, 14, 27, 32 ou 33.', 'صل كل واحدة بمنفذ لمس: GPIO 4 أو 13 أو 14 أو 27 أو 32 أو 33.'],
    ['Affiche {touchRead()} au repos, puis avec le doigt.', 'اعرض {touchRead()} في الراحة ثم مع الإصبع.'],
    ['Choisis un seuil entre les deux.', 'اختر عتبة بينهما.']
  ],
  e: ['Garde les fils courts et ne touche pas le métal des fils : ils sentent aussi ton doigt. L’Uno n’a pas de broches tactiles.',
    'اجعل الأسلاك قصيرة ولا تلمس معدنها: هي أيضاً تحسّ بإصبعك. Uno ليس فيها منافذ لمس.'],
  t: ['Une surface lisse, sans clic. Colle un contour en relief autour de chaque touche, et ajoute un son pour confirmer l’appui.',
    'سطح أملس بدون «كليك». ألصق إطاراً بارزاً حول كل لمسة، وأضف صوتاً لتأكيد اللمس.'],
  z: [
    [['Ton doigt touche la plaque. Sur l’ESP32, {touchRead()} :', 'يلمس إصبعك اللوحة. على ESP32، {touchRead()}:'], [['monte', 'يرتفع'], ['baisse', 'ينخفض'], ['ne bouge pas', 'لا يتغيّر']], 1, ['Le doigt ajoute de la capacité : la charge est plus lente, le nombre baisse.', 'يضيف الإصبع سعة: يصبح الشحن أبطأ وينخفض العدد.']],
    [['Combien de fils par touche ?', 'كم سلكاً لكل لمسة؟'], [['Un', 'واحد'], ['Deux', 'اثنان'], ['Trois', 'ثلاثة']], 0, ['Ton corps fait l’autre côté du condensateur.', 'جسمك هو الجانب الآخر للمكثّف.']]
  ],
  s: ['tch']
},

keypad: {
  q: ['Douze touches lues avec sept fils seulement.', 'اثنا عشر زراً نقرؤها بسبعة أسلاك فقط.'],
  p: {
    c1: ['colonnes C1 à C3', 'الأعمدة C1 إلى C3', 'Trois fils, un par colonne.', 'ثلاثة أسلاك، واحد لكل عمود.'],
    r1: ['rangées R1 à R4', 'الصفوف R1 إلى R4', 'Quatre fils, un par rangée.', 'أربعة أسلاك، واحد لكل صفّ.']
  },
  h: ['Pense à la bataille navale : « colonne 2, rangée 3 » suffit pour trouver une case. Chaque touche relie une colonne et une rangée.',
    'فكّر في لعبة السفن: «العمود 2، الصفّ 3» يكفي لإيجاد خانة. كل زر يصل عموداً بصفّ.'],
  c: [
    ['La carte met une seule colonne à LOW et lit les quatre rangées. Une rangée à LOW veut dire : la touche de ce croisement est appuyée.',
      'تضع البطاقة عموداً واحداً على LOW وتقرأ الصفوف الأربعة. صفّ على LOW يعني: الزر عند هذا التقاطع مضغوط.'],
    ['Elle passe ensuite à la colonne suivante, et ainsi de suite. Ce tour s’appelle le balayage. Il est si rapide que tu ne le remarques pas.',
      'ثم تنتقل إلى العمود التالي وهكذا. تسمّى هذه الجولة المسح. هي سريعة إلى درجة أنك لا تلاحظها.']
  ],
  f: [
    [['fils = colonnes + rangées', 'الأسلاك = الأعمدة + الصفوف'], ['Beaucoup moins que 12 fils séparés.', 'أقلّ بكثير من 12 سلكاً منفصلاً.'], ['{3 + 4 = 7}', '{3 + 4 = 7}']],
    [['touches = colonnes × rangées', 'الأزرار = الأعمدة × الصفوف'], ['Le nombre de croisements.', 'عدد التقاطعات.'], ['{3 × 4 = 12}', '{3 × 4 = 12}']]
  ],
  b: [
    ['Relie les 7 fils à 7 broches, dans l’ordre.', 'صل الأسلاك السبعة بـ 7 منافذ بالترتيب.'],
    ['Installe la bibliothèque Keypad.', 'ثبّت مكتبة Keypad.'],
    ['Écris le plan des touches dans le programme.', 'اكتب مخطّط الأزرار في البرنامج.'],
    ['Si les chiffres sont mélangés, échange les colonnes et les rangées.', 'إذا اختلطت الأرقام بدّل بين الأعمدة والصفوف.']
  ],
  e: ['Sur l’ESP32, évite les GPIO 34 à 39 pour les rangées : ils n’ont pas de résistance interne.',
    'على ESP32 تجنّب GPIO من 34 إلى 39 للصفوف: ليس فيها مقاومة داخلية.'],
  t: ['Un clavier plat et souple, ou des touches en relief, rangés comme un téléphone. Le 5 est au centre : colle un point dessus, comme sur les vrais claviers.',
    'لوحة مسطّحة مرنة، أو أزرار بارزة، مرتّبة مثل الهاتف. الرقم 5 في الوسط: ألصق عليه نقطة كما في اللوحات الحقيقية.'],
  z: [
    [['Pourquoi 7 fils suffisent-ils pour 12 touches ?', 'لماذا تكفي 7 أسلاك لـ 12 زراً؟'], [['Les touches sont au croisement de 3 colonnes et 4 rangées', 'لأن الأزرار عند تقاطع 3 أعمدة و4 صفوف'], ['Cinq touches ne marchent pas', 'لأن خمسة أزرار لا تعمل'], ['Les fils sont plus gros', 'لأن الأسلاك أغلظ']], 0, ['{3 + 4 = 7} fils et {3 × 4 = 12} croisements.', '{3 + 4 = 7} أسلاك و{3 × 4 = 12} تقاطعاً.']],
    [['Un clavier de 4 colonnes et 4 rangées demande :', 'لوحة من 4 أعمدة و4 صفوف تحتاج إلى:'], [['8 fils', '8 أسلاك'], ['12 fils', '12 سلكاً'], ['16 fils', '16 سلكاً']], 0, ['{4 + 4 = 8} fils, pour 16 touches.', '{4 + 4 = 8} أسلاك لـ 16 زراً.']]
  ],
  s: ['kpd']
}

});
if (typeof module !== 'undefined') module.exports = H;
})(typeof window !== 'undefined' ? window : globalThis);

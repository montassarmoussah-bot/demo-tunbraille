/* Hub STEM4ALL · cours des composants, 3 sur 3 : puces, pilotes de puissance et cartes · by TunBraille · Project STEM4ALL
   Même format que pieces-1.js. */
(function (r) {
'use strict';
const H = r.HUB_PIECES = r.HUB_PIECES || { B: [], S: {}, P: {} };

Object.assign(H.S, {
  add: ['LibreTexts, Half adder', 'https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Digital_Circuit_Projects_-_An_Overview_of_Digital_Circuits_Through_Implementing_Integrated_Circuits_(Kahn)/06%3A_Adders/6.02%3A_Half_Adder'],
  ram: ['Wikipedia, Static random-access memory', 'https://en.wikipedia.org/wiki/Static_random-access_memory'],
  l298c: ['SunFounder, module L298N', 'https://docs.sunfounder.com/projects/3in1-kit-v2/en/latest/components/component_l298n_module.html'],
  srd: ['LCSC, relais Songle SRD-05VDC-SL-C', 'https://www.lcsc.com/product-detail/C35449.html']
});

Object.assign(H.P, {

/* ------------------------------------------------------------ puces */
opamp: {
  q: ['Un ampli-op compare deux tensions. Sa sortie dit laquelle est la plus grande.', 'مضخّم العمليات يقارن بين جهدين. خرجه يقول أيهما أكبر.'],
  p: {
    out: ['1 : sortie (OUT)', '1: الخرج (OUT)', 'Haute ou basse, selon la comparaison.', 'عالٍ أو منخفض حسب المقارنة.'],
    'in-': ['2 : entrée −', '2: المدخل −', 'La tension à comparer.', 'الجهد الذي نقارنه.'],
    'in+': ['3 : entrée +', '3: المدخل +', 'L’autre tension.', 'الجهد الآخر.'],
    gnd: ['4 : − (GND)', '4: − (GND)', 'Va au − de la pile.', 'يذهب إلى − البطارية.'],
    vcc: ['8 : + (VCC)', '8: + (VCC)', 'De 1,8 à 6 V pour un MCP6002.', 'من 1,8 إلى 6 V لشريحة MCP6002.']
  },
  h: ['Pense à une balance à deux plateaux. Le côté le plus lourd descend jusqu’en bas, même si la différence est toute petite.',
    'فكّر في ميزان بكفّتين. الجهة الأثقل تنزل حتى الأسفل، ولو كان الفرق صغيراً جداً.'],
  c: [
    ['Il calcule la différence entre l’entrée + et l’entrée −, puis il la multiplie par environ 100 000. La sortie ne peut pas dépasser la pile : elle monte donc au maximum ou descend à zéro.',
      'يحسب الفرق بين المدخل + والمدخل − ثم يضربه في حوالي 100 000. لا يمكن للخرج أن يتجاوز البطارية: لذلك يصعد إلى الأقصى أو ينزل إلى الصفر.'],
    ['Utilisé ainsi, il s’appelle un comparateur. Une entrée reçoit une tension de référence, l’autre reçoit celle du capteur.',
      'عندما نستعمله هكذا نسمّيه مقارناً. مدخل يتلقّى جهداً مرجعياً، والآخر يتلقّى جهد الحسّاس.'],
    ['Ses entrées ne prennent presque pas de courant. Il mesure donc sans déranger le capteur.',
      'مدخلاه لا يأخذان تياراً تقريباً. لذلك يقيس دون أن يؤثّر في الحسّاس.']
  ],
  f: [
    ['Vs = 100 000 × (V+ − V−)', ['Vs : tension de sortie. Elle reste toujours entre 0 V et la tension de la pile.', 'Vs: جهد الخرج. يبقى دائماً بين 0 V وجهد البطارية.'], ['V+ = 2 V et V− = 1,5 V : le calcul donne {50 000 V}, la sortie s’arrête à {3 V}.', '{V+ = 2 V} و{V− = 1,5 V}: الحساب يعطي {50 000 V}، والخرج يتوقّف عند {3 V}.']],
    ['Vref = U × R2 ÷ (R1 + R2)', ['Deux résistances fixent la référence.', 'مقاومتان تحدّدان المرجع.'], ['Deux fois 10 kΩ sous 3 V : {3 × 10 ÷ 20 = 1,5 V}', 'مرّتين 10 kΩ تحت 3 V: {3 × 10 ÷ 20 = 1,5 V}']]
  ],
  d: { h: [['Comparaison', 'المقارنة'], ['Sortie', 'الخرج'], ['LED', 'LED']], r: [[['+ plus haute que −', '+ أعلى من −'], ['haute', 'عالٍ'], ['allumée', 'مشتعل']], [['+ plus basse que −', '+ أخفض من −'], ['basse', 'منخفض'], ['éteinte', 'مطفأ']]] },
  b: [
    ['Mets le petit creux en haut : la patte 1 est en haut à gauche.', 'ضع الفجوة الصغيرة في الأعلى: الساق 1 أعلى اليسار.'],
    ['Patte 8 au +, patte 4 au −.', 'الساق 8 بـ + والساق 4 بـ −.'],
    ['Patte 3 : l’entrée +. Patte 2 : l’entrée −.', 'الساق 3: المدخل +. الساق 2: المدخل −.'],
    ['Patte 1 : 220 Ω, puis la LED, puis le −.', 'الساق 1: ‏220 Ω ثم LED ثم −.']
  ],
  e: ['Si la LED fait le contraire de ce que tu veux, échange les deux entrées. Si la puce chauffe, coupe la pile : le + et le − sont inversés.',
    'إذا فعل LED عكس ما تريد فبدّل بين المدخلين. إذا سخنت الشريحة فافصل البطارية: + و− مقلوبان.'],
  t: ['Une petite puce noire à huit pattes, quatre de chaque côté. Cherche avec l’ongle le creux en demi-rond et mets-le en haut. On compte de 1 à 4 en descendant à gauche, puis de 5 à 8 en remontant à droite.',
    'شريحة سوداء صغيرة بثماني سيقان، أربع من كل جهة. ابحث بظفرك عن الفجوة نصف الدائرية وضعها في الأعلى. نعدّ من 1 إلى 4 نزولاً على اليسار، ثم من 5 إلى 8 صعوداً على اليمين.'],
  z: [
    [['L’entrée + est à 1 V et l’entrée − à 2 V. La sortie est :', 'المدخل + عند 1 V والمدخل − عند 2 V. الخرج يكون:'], [['haute', 'عالياً'], ['basse', 'منخفضاً'], ['à 1,5 V', 'عند 1,5 V']], 1, ['L’entrée + est la plus petite : la sortie descend à zéro.', 'المدخل + هو الأصغر: ينزل الخرج إلى الصفر.']],
    [['Creux en haut, où est la patte 1 ?', 'الفجوة في الأعلى، أين الساق 1؟'], [['En haut à gauche', 'أعلى اليسار'], ['En haut à droite', 'أعلى اليمين'], ['En bas à gauche', 'أسفل اليسار']], 0, ['C’est la règle pour toutes les puces à deux rangées de pattes.', 'هذه هي القاعدة لكل الشرائح ذات الصفّين.']]
  ],
  s: ['opa', 'opa2']
},

t555: {
  q: ['Le 555 mesure le temps. Il allume une lampe pendant quelques secondes, ou il la fait clignoter tout seul.', 'شريحة 555 تقيس الزمن. تشعل مصباحاً لبضع ثوانٍ أو تجعله يومض وحدها.'],
  p: {
    gnd: ['1 : GND', '1: GND', 'Va au −.', 'يذهب إلى −.'],
    trig: ['2 : TRIG (départ)', '2: TRIG (البداية)', 'Lance le compte quand sa tension passe sous un tiers de la pile.', 'يبدأ العدّ عندما ينزل جهده تحت ثلث البطارية.'],
    out: ['3 : OUT (sortie)', '3: OUT (الخرج)', 'Haute pendant la durée, puis basse.', 'عالٍ طوال المدّة ثم منخفض.'],
    rst: ['4 : RESET', '4: RESET', 'Arrête tout quand on le met à 0. On le relie au +.', 'يوقف كل شيء إذا وُضع على 0. نصله بـ +.'],
    thr: ['6 : THR (seuil)', '6: THR (العتبة)', 'Arrête le compte à deux tiers de la pile.', 'يوقف العدّ عند ثلثي البطارية.'],
    dis: ['7 : DIS (décharge)', '7: DIS (التفريغ)', 'Vide le condensateur.', 'يفرغ المكثّف.'],
    vcc: ['8 : VCC', '8: VCC', 'Va au +.', 'يذهب إلى +.']
  },
  h: ['Pense à un sablier. Tu le retournes, le sable coule et la lampe reste allumée jusqu’au dernier grain. Ici, le sable est un condensateur qui se remplit.',
    'فكّر في ساعة رملية. تقلبها فيسيل الرمل ويبقى المصباح مشتعلاً حتى آخر حبّة. هنا الرمل هو مكثّف يمتلئ.'],
  c: [
    ['Le condensateur se remplit à travers une résistance. Le 555 surveille sa tension avec deux comparateurs : l’un réagit à un tiers de la pile, l’autre à deux tiers.',
      'يمتلئ المكثّف عبر مقاومة. تراقب 555 جهده بمقارنين: واحد يتفاعل عند ثلث البطارية والآخر عند ثلثيها.'],
    ['Montage monostable : un appui donne une seule durée. Montage astable : le condensateur se remplit et se vide sans fin, et la lampe clignote.',
      'تركيب أحادي الاستقرار: ضغطة تعطي مدّة واحدة. تركيب غير مستقرّ: يمتلئ المكثّف ويفرغ بلا نهاية فيومض المصباح.'],
    ['Les deux seuils sont des parts de la pile. Si la pile faiblit, les seuils baissent avec elle et la durée ne change presque pas.',
      'العتبتان جزء من جهد البطارية. إذا ضعفت البطارية تنخفض العتبتان معها ولا تتغيّر المدّة تقريباً.']
  ],
  f: [
    ['t = 1,1 × R × C', ['Monostable. t en secondes, R en ohms, C en farads.', 'أحادي الاستقرار. t بالثواني، R بالأوم، C بالفاراد.'], ['47 kΩ et 47 µF : {1,1 × 47 000 × 0,000047 = 2,4 s}', '47 kΩ و47 µF: {1,1 × 47 000 × 0,000047 = 2,4 s}']],
    ['f = 1,44 ÷ ((R1 + 2 × R2) × C)', ['Astable. f : nombre de clignotements par seconde.', 'غير مستقرّ. f: عدد الومضات في الثانية.'], ['1 kΩ, 47 kΩ et 10 µF : {1,44 ÷ (95 000 × 0,00001) = 1,5 Hz}', '1 kΩ و47 kΩ و10 µF: {1,44 ÷ (95 000 × 0,00001) = 1,5 Hz}']]
  ],
  b: [
    ['Creux en haut : patte 1 au −, pattes 4 et 8 au +.', 'الفجوة في الأعلى: الساق 1 بـ −، والساقان 4 و8 بـ +.'],
    ['Relie les pattes 6 et 7 ensemble : R vers le +, C vers le −.', 'صل الساقين 6 و7 معاً: R نحو + وC نحو −.'],
    ['Patte 2 : 10 kΩ vers le +, et le bouton vers le −.', 'الساق 2: ‏10 kΩ نحو + والزر نحو −.'],
    ['Patte 3 : 220 Ω, puis la LED, puis le −.', 'الساق 3: ‏220 Ω ثم LED ثم −.']
  ],
  e: ['Un NE555 classique ne marche pas avec deux piles : il lui faut au moins 4,5 V. Avec 3 V, prends un TLC555.',
    'NE555 العادي لا يعمل ببطاريتين: يحتاج إلى 4,5 V على الأقلّ. مع 3 V استعمل TLC555.'],
  t: ['Huit pattes, comme l’ampli-op. Colle une étiquette en braille sur la boîte pour ne pas les confondre. Remplace la LED par un buzzer : tu entends la durée.',
    'ثماني سيقان مثل مضخّم العمليات. ضع بطاقة برايل على العلبة حتى لا تخلط بينهما. عوّض LED بطنّان: تسمع المدّة.'],
  z: [
    [['On double la résistance. La durée :', 'نضاعف المقاومة. المدّة:'], [['double', 'تتضاعف'], ['reste pareille', 'تبقى نفسها'], ['est divisée par deux', 'تصبح نصفها']], 0, ['{t = 1,1 × R × C}. Si R double, t double.', '{t = 1,1 × R × C}. إذا تضاعفت R تضاعفت t.']],
    [['Quel montage fait clignoter la lampe sans fin ?', 'أي تركيب يجعل المصباح يومض بلا نهاية؟'], [['le monostable', 'أحادي الاستقرار'], ['l’astable', 'غير المستقرّ'], ['aucun des deux', 'لا هذا ولا ذاك']], 1, ['Le condensateur se remplit et se vide en boucle.', 'يمتلئ المكثّف ويفرغ باستمرار.']]
  ],
  s: ['ne', 'ne2', 'orc']
},

gate: {
  q: ['Une porte logique donne une réponse, 1 ou 0, selon ses entrées. Un processeur en contient des millions.', 'البوابة المنطقية تعطي جواباً، 1 أو 0، حسب مداخلها. المعالج يحتوي على ملايين منها.'],
  p: {
    vcc: ['14 : VCC', '14: VCC', 'Le +, entre 2 et 6 V.', '+، بين 2 و6 V.'],
    gnd: ['7 : GND', '7: GND', 'Le −.', '−.'],
    '1A': ['1 : entrée A', '1: المدخل A', 'Reçoit 1 ou 0.', 'يتلقّى 1 أو 0.'],
    '1B': ['2 : entrée B', '2: المدخل B', 'Reçoit 1 ou 0.', 'يتلقّى 1 أو 0.'],
    '1Y': ['3 : sortie Y', '3: الخرج Y', 'Donne la réponse. Sur la 74HC04, la sortie est la patte 2.', 'يعطي الجواب. في 74HC04 الخرج هو الساق 2.']
  },
  h: ['Pense à une porte avec deux gardiens. Porte ET : les deux doivent dire oui. Porte OU : un seul oui suffit.',
    'فكّر في باب عليه حارسان. بوابة «و»: يجب أن يقول الاثنان نعم. بوابة «أو»: تكفي نعم واحدة.'],
  c: [
    ['1 veut dire « tension haute » et 0 veut dire « tension basse ». Avec ces deux chiffres, on écrit les nombres, les textes et les images. C’est le binaire.',
      '1 تعني «جهد عالٍ» و0 تعني «جهد منخفض». بهذين الرقمين نكتب الأعداد والنصوص والصور. هذا هو النظام الثنائي.'],
    ['Dans la puce, chaque porte est faite de transistors qui travaillent par paires. Quand l’un relie la sortie au +, l’autre la coupe du −.',
      'داخل الشريحة تتكوّن كل بوابة من ترانزستورات تعمل أزواجاً. عندما يصل أحدهما الخرج بـ + يقطعه الآخر عن −.'],
    ['Une porte OU exclusif et une porte ET additionnent deux bits. Le OU exclusif donne la somme, le ET donne la retenue. C’est la base du calcul dans un ordinateur.',
      'بوابة «أو الحصرية» وبوابة «و» تجمعان بتّين. «أو الحصرية» تعطي المجموع و«و» تعطي الرقم المحتفظ به. هذا أساس الحساب في الحاسوب.']
  ],
  f: [
    ['1 + 1 = 10', ['En binaire, après 1 vient 10. On lit « un, zéro », et cela vaut 2.', 'في النظام الثنائي يأتي 10 بعد 1. نقرؤها «واحد، صفر» وقيمتها 2.'], ['A = 1 et B = 1 : le OU exclusif donne 0, le ET donne la retenue 1.', '{A = 1} و{B = 1}: «أو الحصرية» تعطي 0 و«و» تعطي 1 نحتفظ به.']],
    [['un 1 commence à 0,7 × VCC', 'يبدأ 1 عند 0,7 × VCC'], ['Au-dessus de ce seuil, une puce 74HC lit 1.', 'فوق هذه العتبة تقرأ شريحة 74HC القيمة 1.'], ['Sous 3 V : {0,7 × 3 = 2,1 V}', 'تحت 3 V: {0,7 × 3 = 2,1 V}']]
  ],
  d: { h: [['A', 'A'], ['B', 'B'], ['NON A', 'لا A'], ['ET', 'و'], ['OU', 'أو'], ['OU exclusif', 'أو الحصرية']], r: [['0', '0', '1', '0', '0', '0'], ['0', '1', '1', '0', '1', '1'], ['1', '0', '0', '0', '1', '1'], ['1', '1', '0', '1', '1', '0']] },
  b: [
    ['Creux en haut : patte 14 au +, patte 7 au −.', 'الفجوة في الأعلى: الساق 14 بـ + والساق 7 بـ −.'],
    ['Relie la patte 1 (A) et la patte 2 (B) à deux interrupteurs.', 'صل الساق 1 (A) والساق 2 (B) بقاطعين.'],
    ['Patte 3 : 220 Ω, puis la LED, puis le −.', 'الساق 3: ‏220 Ω ثم LED ثم −.'],
    ['Relie au − les entrées des portes que tu n’utilises pas.', 'صل بـ − مداخل البوابات التي لا تستعملها.']
  ],
  e: ['Une entrée reliée à rien lit 0 ou 1 au hasard et la puce consomme plus. Relie toujours chaque entrée au + ou au −.',
    'المدخل غير الموصول بشيء يقرأ 0 أو 1 عشوائياً وتستهلك الشريحة أكثر. صل دائماً كل مدخل بـ + أو −.'],
  t: ['Une puce noire à 14 pattes, sept de chaque côté. Creux en haut, la patte 1 est en haut à gauche et la patte 14 est juste en face. Toutes ces puces ont la même forme : range-les avec une étiquette en braille.',
    'شريحة سوداء بـ 14 ساقاً، سبع من كل جهة. والفجوة في الأعلى تكون الساق 1 أعلى اليسار والساق 14 مقابلها. كل هذه الشرائح لها الشكل نفسه: احفظها مع بطاقة برايل.'],
  z: [
    [['A = 1 et B = 0. La porte ET donne :', 'A = 1 وB = 0. بوابة «و» تعطي:'], ['0', '1', '10'], 0, ['Il faut deux 1 pour que ET donne 1.', 'تحتاج «و» إلى 1 مرّتين لتعطي 1.']],
    [['Quelle porte donne 1 seulement si A et B sont différents ?', 'أي بوابة تعطي 1 فقط إذا كان A وB مختلفين؟'], [['ET', 'و'], ['OU', 'أو'], ['OU exclusif', 'أو الحصرية']], 2, ['Exclusif veut dire : l’un ou l’autre, pas les deux.', 'الحصرية تعني: هذا أو ذاك، وليس الاثنين معاً.']]
  ],
  s: ['hc', 'hc2', 'add']
},

latch: {
  q: ['Une bascule garde un bit en mémoire. Elle se souvient du dernier bouton appuyé.', 'القلّاب يحفظ بتاً واحداً في الذاكرة. يتذكّر آخر زر ضغطت عليه.'],
  p: {
    vcc: ['14 : VCC', '14: VCC', 'Le +, entre 2 et 6 V.', '+، بين 2 و6 V.'],
    gnd: ['7 : GND', '7: GND', 'Le −.', '−.'],
    '1A': ['1 : Set', '1: Set', 'Mis à 0, il allume la sortie Q.', 'إذا وُضع على 0 يشعل الخرج Q.'],
    '1B': ['2 : retour', '2: الرجوع', 'Reçoit la sortie de la patte 6.', 'يتلقّى خرج الساق 6.'],
    '1Y': ['3 : sortie Q', '3: الخرج Q', 'Le bit gardé en mémoire.', 'البت المحفوظ في الذاكرة.'],
    '2A': ['4 : retour', '4: الرجوع', 'Reçoit la sortie Q, patte 3.', 'يتلقّى الخرج Q من الساق 3.'],
    '2B': ['5 : Reset', '5: Reset', 'Mis à 0, il éteint la sortie Q.', 'إذا وُضع على 0 يطفئ الخرج Q.'],
    '2Y': ['6 : contraire de Q', '6: عكس Q', 'Donne 1 quand Q vaut 0.', 'يعطي 1 عندما يكون Q صفراً.']
  },
  h: ['Pense à l’interrupteur à bascule d’une lampe. Tu appuies d’un côté, tu lâches, il reste là. Il se souvient de ton dernier geste.',
    'فكّر في قاطع مصباح يميل من جهة إلى أخرى. تضغط من جهة وتتركه فيبقى هناك. يتذكّر آخر حركة لك.'],
  c: [
    ['Elle utilise deux portes NON-ET. Une porte NON-ET donne 0 seulement si ses deux entrées sont à 1.',
      'يستعمل بوابتين «لا و». بوابة «لا و» تعطي 0 فقط إذا كان مدخلاها على 1.'],
    ['La sortie de chaque porte revient à l’entrée de l’autre. Cette boucle maintient la réponse, même quand tu lâches le bouton.',
      'خرج كل بوابة يعود إلى مدخل الأخرى. هذه الحلقة تحافظ على الجواب حتى عندما تترك الزر.'],
    ['Un bit est la plus petite information possible : 0 ou 1. La mémoire vive des microcontrôleurs garde chaque bit dans une boucle comme celle-ci. Sans courant, elle oublie tout.',
      'البت هو أصغر معلومة ممكنة: 0 أو 1. الذاكرة الحيّة في المتحكّمات تحفظ كل بت في حلقة مثل هذه. بدون تيار تنسى كل شيء.']
  ],
  f: [[['bits = octets × 8', 'البتات = البايتات × 8'], ['Un octet contient 8 bits.', 'البايت الواحد فيه 8 بتات.'], ['L’Uno a 2048 octets de mémoire vive : {2048 × 8 = 16 384 bits}', 'في Uno ‏2048 بايت من الذاكرة الحيّة: {2048 × 8 = 16 384}']]],
  d: { h: [['Set', 'Set'], ['Reset', 'Reset'], ['Sortie Q', 'الخرج Q']], r: [[['appuyé', 'مضغوط'], ['relâché', 'متروك'], '1'], [['relâché', 'متروك'], ['appuyé', 'مضغوط'], '0'], [['relâché', 'متروك'], ['relâché', 'متروك'], ['ne change pas', 'لا يتغيّر']], [['appuyé', 'مضغوط'], ['appuyé', 'مضغوط'], ['interdit', 'ممنوع']]] },
  b: [
    ['Creux en haut : patte 14 au +, patte 7 au −.', 'الفجوة في الأعلى: الساق 14 بـ + والساق 7 بـ −.'],
    ['Relie la patte 3 à la patte 4, et la patte 6 à la patte 2.', 'صل الساق 3 بالساق 4، والساق 6 بالساق 2.'],
    ['Mets 10 kΩ entre le + et la patte 1, et 10 kΩ entre le + et la patte 5.', 'ضع 10 kΩ بين + والساق 1، و10 kΩ بين + والساق 5.'],
    ['Bouton Set entre la patte 1 et le −, bouton Reset entre la patte 5 et le −.', 'زر Set بين الساق 1 و−، وزر Reset بين الساق 5 و−.'],
    ['Patte 3 : 220 Ω, puis la LED, puis le −.', 'الساق 3: ‏220 Ω ثم LED ثم −.']
  ],
  e: ['N’appuie pas sur Set et Reset en même temps : les deux sorties passent à 1 et la bascule ne sait plus quoi garder.',
    'لا تضغط على Set وReset معاً: يصبح الخرجان على 1 ولا يعرف القلّاب ماذا يحفظ.'],
  t: ['La même puce à 14 pattes que les portes logiques. Colle un point en relief sur le bouton Set et deux points sur Reset.',
    'الشريحة نفسها بـ 14 ساقاً مثل البوابات المنطقية. ألصق نقطة بارزة على زر Set ونقطتين على Reset.'],
  z: [
    [['Tu appuies sur Set, puis tu lâches. La LED :', 'تضغط على Set ثم تتركه. LED:'], [['s’éteint', 'ينطفئ'], ['reste allumée', 'يبقى مشتعلاً'], ['clignote', 'يومض']], 1, ['La boucle garde la réponse.', 'الحلقة تحافظ على الجواب.']],
    [['On enlève la pile et on la remet. La bascule :', 'ننزع البطارية ثم نعيدها. القلّاب:'], [['a tout oublié', 'نسي كل شيء'], ['a gardé son bit', 'حفظ البت'], ['est cassée', 'انكسر']], 0, ['Cette mémoire a besoin de courant pour se souvenir.', 'هذه الذاكرة تحتاج إلى تيار لتتذكّر.']]
  ],
  s: ['hc', 'sr', 'ram']
},

/* ------------------------------------------------------------ pilotes de puissance */
a4988: {
  q: ['Ce pilote fait avancer un gros moteur pas à pas. Une impulsion de la carte donne un pas.', 'هذا المشغّل يحرّك محرّكاً خطوياً كبيراً. كل نبضة من البطاقة تعطي خطوة.'],
  p: {
    step: ['STEP', 'STEP', 'Une impulsion ici fait un pas.', 'نبضة هنا تعطي خطوة.'],
    dir: ['DIR', 'DIR', 'Choisit le sens : HIGH ou LOW.', 'يختار الاتجاه: HIGH أو LOW.'],
    vdd: ['VDD', 'VDD', 'Alimente la logique : 3,3 V ou 5 V, comme la carte.', 'يغذّي المنطق: 3,3 V أو 5 V مثل البطاقة.'],
    gnd: ['GND', 'GND', 'Commun à la carte et à l’alimentation du moteur.', 'مشترك بين البطاقة وتغذية المحرّك.'],
    vmot: ['VMOT', 'VMOT', 'Alimente le moteur : de 8 à 35 V.', 'يغذّي المحرّك: من 8 إلى 35 V.']
  },
  h: ['Pense à un chef d’orchestre. La carte tape dans ses mains, le pilote dit à chaque bobine quand jouer. Un coup, un pas.',
    'فكّر في قائد فرقة موسيقية. تصفّق البطاقة، فيقول المشغّل لكل ملفّ متى يعزف. تصفيقة، خطوة.'],
  c: [
    ['Le moteur a deux bobines. Le pilote y fait passer le courant dans un sens, puis dans l’autre, toujours dans le bon ordre. L’axe suit, et un tour complet fait 200 pas.',
      'في المحرّك ملفّان. يمرّر المشغّل التيار فيهما في اتجاه ثم في الآخر، دائماً بالترتيب الصحيح. يتبعهما المحور، والدورة الكاملة 200 خطوة.'],
    ['Pour inverser le courant, chaque bobine est entourée de quatre transistors : c’est un pont en H.',
      'لعكس التيار يحيط بكل ملفّ أربعة ترانزستورات: هذا هو جسر H.'],
    ['Le pilote mesure le courant et le coupe des milliers de fois par seconde pour qu’il ne dépasse pas une limite. Une petite vis règle cette limite.',
      'يقيس المشغّل التيار ويقطعه آلاف المرّات في الثانية حتى لا يتجاوز حدّاً معيّناً. برغي صغير يضبط هذا الحدّ.']
  ],
  f: [
    [['angle = impulsions × 1,8°', 'الزاوية = النبضات × 1,8°'], ['Pour un moteur de 200 pas par tour, en pas entiers.', 'لمحرّك 200 خطوة في الدورة، بخطوات كاملة.'], ['{50 × 1,8 = 90°}', '{50 × 1,8 = 90°}']],
    [['tours par seconde = impulsions par seconde ÷ 200', 'الدورات في الثانية = النبضات في الثانية ÷ 200'], ['Plus les impulsions sont rapides, plus le moteur tourne vite.', 'كلّما كانت النبضات أسرع دار المحرّك أسرع.'], ['{400 ÷ 200 = 2}', '{400 ÷ 200 = 2}']]
  ],
  b: [
    ['Mets un condensateur de 100 µF entre VMOT et GND, tout près du pilote.', 'ضع مكثّفاً 100 µF بين VMOT وGND قريباً جداً من المشغّل.'],
    ['Relie VDD et GND à la carte, VMOT et GND à l’alimentation 12 V.', 'صل VDD وGND بالبطاقة، وVMOT وGND بتغذية 12 V.'],
    ['Relie STEP et DIR à deux broches.', 'صل STEP وDIR بمنفذين.'],
    ['Relie RESET à SLEEP, sinon le moteur ne bouge pas.', 'صل RESET بـ SLEEP وإلا لا يتحرّك المحرّك.'],
    ['Relie une bobine à 1A et 1B, l’autre à 2A et 2B.', 'صل ملفّاً بـ 1A و1B، والآخر بـ 2A و2B.']
  ],
  e: ['Ne branche et ne débranche jamais le moteur quand le pilote est alimenté : il peut griller aussitôt.',
    'لا توصّل المحرّك ولا تفصله أبداً والمشغّل مغذّى: قد يحترق في الحال.'],
  t: ['Une carte très étroite avec deux rangées de huit broches et une petite vis ronde dessus. Elle devient très chaude : coupe le courant et attends avant de la toucher.',
    'بطاقة ضيّقة جداً بصفّين من ثمانية دبابيس وفوقها برغي صغير مستدير. تسخن كثيراً: اقطع التيار وانتظر قبل لمسها.'],
  z: [
    [['100 impulsions sur STEP. Le moteur tourne de :', '100 نبضة على STEP. يدور المحرّك:'], ['90°', '180°', '360°'], 1, ['{100 × 1,8 = 180°}', '{100 × 1,8 = 180°}']],
    [['Que fait la broche DIR ?', 'ماذا يفعل المنفذ DIR؟'], [['Elle change le sens', 'يغيّر الاتجاه'], ['Elle règle la vitesse', 'يضبط السرعة'], ['Elle alimente le moteur', 'يغذّي المحرّك']], 0, ['La vitesse vient du rythme des impulsions sur STEP.', 'السرعة تأتي من إيقاع النبضات على STEP.']]
  ],
  s: ['psu', 'stp2', 'hb']
},

l9110: {
  q: ['Ce petit pilote fait tourner un moteur dans les deux sens et règle sa vitesse.', 'هذا المشغّل الصغير يدير محرّكاً في الاتجاهين ويضبط سرعته.'],
  p: {
    ia: ['A-IA', 'A-IA', 'Un PWM ici : le moteur avance.', 'PWM هنا: يتقدّم المحرّك.'],
    ib: ['A-IB', 'A-IB', 'Un PWM ici : le moteur recule.', 'PWM هنا: يتراجع المحرّك.'],
    vcc: ['VCC', 'VCC', 'L’alimentation du moteur, de 2,5 à 12 V.', 'تغذية المحرّك، من 2,5 إلى 12 V.'],
    gnd: ['GND', 'GND', 'Commun à l’alimentation et à la carte.', 'مشترك بين التغذية والبطاقة.'],
    ma: ['moteur, borne 1', 'المحرّك، الطرف 1', 'Un fil du moteur.', 'سلك من المحرّك.'],
    mb: ['moteur, borne 2', 'المحرّك، الطرف 2', 'L’autre fil du moteur.', 'السلك الآخر للمحرّك.']
  },
  h: ['Pense à une roue à eau avec quatre vannes. Tu en ouvres deux en diagonale, l’eau pousse la roue dans un sens. Tu ouvres les deux autres, elle part dans l’autre sens.',
    'فكّر في ناعورة لها أربعة صمّامات. تفتح اثنين متقابلين قطرياً فيدفع الماء العجلة في اتجاه. تفتح الاثنين الآخرين فتدور في الاتجاه الآخر.'],
  c: [
    ['Ces quatre interrupteurs s’appellent un pont en H : sur le schéma, ils forment un H avec le moteur au milieu.',
      'هذه القواطع الأربعة تسمّى جسر H: في الرسم تشكّل حرف H والمحرّك في الوسط.'],
    ['Si les deux interrupteurs d’un même côté se fermaient ensemble, le + toucherait le −. La puce regroupe les quatre et évite ce court-circuit.',
      'لو أُغلق القاطعان من الجهة نفسها معاً للمس + الـ −. تجمع الشريحة الأربعة وتتجنّب هذه الدارة القصيرة.'],
    ['Pour régler la vitesse, la carte coupe et rétablit le courant très vite : c’est le PWM. Le moteur est trop lourd pour suivre chaque coupure, alors il réagit à la tension moyenne.',
      'لضبط السرعة تقطع البطاقة التيار وتعيده بسرعة كبيرة: هذا هو PWM. المحرّك أثقل من أن يتبع كل انقطاع، فيستجيب للجهد المتوسّط.']
  ],
  f: [[['tension moyenne = U × valeur ÷ 255', 'الجهد المتوسّط = U × القيمة ÷ 255'], ['La valeur donnée à {analogWrite()}, de 0 à 255.', 'القيمة المعطاة لـ {analogWrite()}، من 0 إلى 255.'], ['Sous 5 V avec 128 : {5 × 128 ÷ 255 = 2,5 V}', 'تحت 5 V مع 128: {5 × 128 ÷ 255 = 2,5 V}']]],
  d: { h: [['A-IA', 'A-IA'], ['A-IB', 'A-IB'], ['Moteur', 'المحرّك']], r: [['PWM', '0', ['avance', 'يتقدّم']], ['0', 'PWM', ['recule', 'يتراجع']], ['0', '0', ['freine', 'يكبح']], ['1', '1', ['freine', 'يكبح']]] },
  b: [
    ['Relie VCC et GND à l’alimentation du moteur.', 'صل VCC وGND بتغذية المحرّك.'],
    ['Relie aussi ce GND au GND de la carte.', 'صل هذا GND أيضاً بـ GND البطاقة.'],
    ['Relie A-IA et A-IB à deux broches PWM.', 'صل A-IA وA-IB بمنفذي PWM.'],
    ['Serre les deux fils du moteur dans le bornier.', 'ثبّت سلكي المحرّك في المربط بالبراغي.']
  ],
  e: ['Cette puce donne 0,8 A au plus par moteur. Un moteur bloqué en demande davantage : elle chauffe et peut griller. Si la roue est coincée, coupe le courant.',
    'تعطي هذه الشريحة 0,8 A على الأكثر لكل محرّك. المحرّك العالق يطلب أكثر: تسخن الشريحة وقد تحترق. إذا علقت العجلة فاقطع التيار.'],
  t: ['Une petite carte avec un bornier à vis d’un côté et des broches de l’autre. Tire doucement sur chaque fil : s’il bouge, resserre la vis.',
    'بطاقة صغيرة فيها مربط ببراغٍ من جهة ودبابيس من الجهة الأخرى. اسحب كل سلك بلطف: إذا تحرّك فشدّ البرغي.'],
  z: [
    [['A-IA reçoit 0 et A-IB reçoit un PWM. Le moteur :', 'A-IA يتلقّى 0 وA-IB يتلقّى PWM. المحرّك:'], [['avance', 'يتقدّم'], ['recule', 'يتراجع'], ['s’arrête', 'يتوقّف']], 1, ['Le PWM sur A-IB fait passer le courant dans l’autre sens.', 'PWM على A-IB يمرّر التيار في الاتجاه الآخر.']],
    [['Sous 5 V, un PWM de 255 donne en moyenne :', 'تحت 5 V، ‏PWM بقيمة 255 يعطي في المتوسّط:'], ['5 V', '2,5 V', '0 V'], 0, ['255 veut dire : allumé tout le temps.', '255 تعني: مشتغل طوال الوقت.']]
  ],
  s: ['l91f', 'l91', 'hb', 'pwm']
},

l9110d: {
  q: ['Deux ponts en H sur une carte : un pour le moteur gauche, un pour le moteur droit. C’est le pilote du rover.', 'جسرا H على بطاقة واحدة: واحد للمحرّك الأيسر وواحد للأيمن. هو مشغّل العربة.'],
  p: {
    vcc: ['VCC', 'VCC', 'Le + des piles du rover, de 2,5 à 12 V.', '+ بطاريات العربة، من 2,5 إلى 12 V.'],
    gnd: ['GND', 'GND', 'Commun aux piles et à la carte.', 'مشترك بين البطاريات والبطاقة.'],
    aia: ['A-IA et A-IB', 'A-IA وA-IB', 'Commandent le moteur A, à gauche.', 'يتحكّمان في المحرّك A على اليسار.'],
    bia: ['B-IA et B-IB', 'B-IA وB-IB', 'Commandent le moteur B, à droite.', 'يتحكّمان في المحرّك B على اليمين.'],
    ma1: ['bornes du moteur A', 'طرفا المحرّك A', 'Les deux fils du moteur gauche.', 'سلكا المحرّك الأيسر.'],
    mb1: ['bornes du moteur B', 'طرفا المحرّك B', 'Les deux fils du moteur droit.', 'سلكا المحرّك الأيمن.']
  },
  h: ['Pense à une barque avec deux rames. Les deux ensemble : tu vas tout droit. Une seule : la barque tourne. Le rover fait pareil avec ses deux roues.',
    'فكّر في قارب بمجدافين. الاثنان معاً: تسير مستقيماً. واحد فقط: يدور القارب. تفعل العربة الشيء نفسه بعجلتيها.'],
  c: [
    ['Tourner grâce à deux vitesses différentes s’appelle la conduite différentielle. Les robots aspirateurs et les pelleteuses tournent ainsi, sans volant.',
      'الدوران بفضل سرعتين مختلفتين يسمّى القيادة التفاضلية. هكذا تدور المكانس الآلية والحفّارات بدون مقود.'],
    ['Deux roues à la même vitesse, en sens contraires : le rover tourne sur place. Une roue arrêtée : il tourne autour d’elle.',
      'عجلتان بالسرعة نفسها في اتجاهين متعاكسين: تدور العربة في مكانها. عجلة متوقّفة: تدور العربة حولها.'],
    ['Deux moteurs ne sont jamais tout à fait pareils. Si le rover dévie, on baisse un peu le PWM de la roue la plus rapide.',
      'لا يوجد محرّكان متطابقان تماماً. إذا انحرفت العربة نخفض قليلاً PWM العجلة الأسرع.']
  ],
  f: [
    [['distance par tour = 3,14 × diamètre', 'المسافة في الدورة = 3,14 × القطر'], ['C’est le périmètre de la roue.', 'هذا هو محيط العجلة.'], ['Roue de 65 mm : {3,14 × 65 = 204 mm}', 'عجلة 65 mm: {3,14 × 65 = 204 mm}']],
    [['vitesse = distance ÷ temps', 'السرعة = المسافة ÷ الزمن'], ['Mesure avec une règle et un chronomètre.', 'قِس بمسطرة وساعة توقيت.'], ['60 cm en 3 s : {60 ÷ 3 = 20 cm/s}', '60 cm في 3 s: {60 ÷ 3 = 20 cm/s}']]
  ],
  d: { h: [['Roue gauche', 'العجلة اليسرى'], ['Roue droite', 'العجلة اليمنى'], ['Le rover', 'العربة']], r: [[['avance', 'تتقدّم'], ['avance', 'تتقدّم'], ['va tout droit', 'تسير مستقيمة']], [['recule', 'تتراجع'], ['recule', 'تتراجع'], ['recule', 'تتراجع']], [['recule', 'تتراجع'], ['avance', 'تتقدّم'], ['tourne à gauche', 'تدور يساراً']], [['avance', 'تتقدّم'], ['recule', 'تتراجع'], ['tourne à droite', 'تدور يميناً']]] },
  b: [
    ['Relie VCC au + des piles, après l’interrupteur.', 'صل VCC بـ + البطاريات، بعد القاطع.'],
    ['Relie GND au − des piles et au GND de la carte.', 'صل GND بـ − البطاريات وبـ GND البطاقة.'],
    ['Relie A-IA, A-IB, B-IA et B-IB aux broches 5, 6, 9 et 10 de l’Uno.', 'صل A-IA وA-IB وB-IA وB-IB بالمنافذ 5 و6 و9 و10 في Uno.'],
    ['Moteur gauche sur A, moteur droit sur B.', 'المحرّك الأيسر على A والأيمن على B.']
  ],
  e: ['Une roue tourne à l’envers ? Coupe les piles et échange les deux fils de ce moteur dans le bornier.',
    'عجلة تدور بالعكس؟ افصل البطاريات وبدّل بين سلكي هذا المحرّك في المربط.'],
  t: ['Deux paires de vis sur un bord, six broches sur l’autre. Colle un point en relief du côté du moteur gauche.',
    'زوجان من البراغي على حافة وستّة دبابيس على الأخرى. ألصق نقطة بارزة من جهة المحرّك الأيسر.'],
  z: [
    [['La roue gauche recule, la roue droite avance. Le rover :', 'العجلة اليسرى تتراجع واليمنى تتقدّم. العربة:'], [['va tout droit', 'تسير مستقيمة'], ['tourne à gauche', 'تدور يساراً'], ['tourne à droite', 'تدور يميناً']], 1, ['Il tourne du côté de la roue qui recule.', 'تدور نحو جهة العجلة التي تتراجع.']],
    [['Le rover dévie vers la droite. Quelle roue va trop vite ?', 'تنحرف العربة نحو اليمين. أي عجلة أسرع مما يجب؟'], [['La gauche', 'اليسرى'], ['La droite', 'اليمنى'], ['Aucune', 'لا واحدة']], 0, ['La roue gauche fait plus de chemin et pousse le rover vers la droite.', 'العجلة اليسرى تقطع مسافة أكبر فتدفع العربة نحو اليمين.']]
  ],
  s: ['l91', 'hb']
},

l298: {
  q: ['Ce pilote fait tourner deux moteurs plus gros, dans les deux sens, jusqu’à 2 A chacun.', 'هذا المشغّل يدير محرّكين أكبر في الاتجاهين، حتى 2 A لكل واحد.'],
  p: {
    '12v': ['12V', '12V', 'Le + des moteurs. Avec le cavalier 5V-EN, de 7 à 12 V.', '+ المحرّكات. مع الوصلة 5V-EN من 7 إلى 12 V.'],
    gnd: ['GND', 'GND', 'Commun à l’alimentation et à la carte.', 'مشترك بين التغذية والبطاقة.'],
    '5v': ['5V', '5V', 'La logique. Cavalier en place : la carte donne 5 V ici. Cavalier retiré : tu dois lui apporter 5 V.', 'المنطق. الوصلة في مكانها: تعطي البطاقة 5 V هنا. الوصلة منزوعة: عليك أن تعطيها 5 V.'],
    ena: ['ENA et ENB', 'ENA وENB', 'La vitesse des moteurs A et B, en PWM.', 'سرعة المحرّكين A وB بـ PWM.'],
    in1: ['IN1 et IN2', 'IN1 وIN2', 'Le sens du moteur A.', 'اتجاه المحرّك A.'],
    in3: ['IN3 et IN4', 'IN3 وIN4', 'Le sens du moteur B.', 'اتجاه المحرّك B.'],
    out1: ['OUT1 et OUT2', 'OUT1 وOUT2', 'Les deux fils du moteur A.', 'سلكا المحرّك A.'],
    out3: ['OUT3 et OUT4', 'OUT3 وOUT4', 'Les deux fils du moteur B.', 'سلكا المحرّك B.']
  },
  h: ['Pense à une voiture : un levier choisit marche avant ou marche arrière, la pédale règle la vitesse. IN1 et IN2 sont le levier, ENA est la pédale.',
    'فكّر في سيارة: ذراع تختار إلى الأمام أو إلى الخلف، والدوّاسة تضبط السرعة. IN1 وIN2 هما الذراع، وENA هو الدوّاسة.'],
  c: [
    ['La puce contient deux ponts en H. Chaque pont a quatre transistors et commande un moteur.',
      'في الشريحة جسرا H. لكل جسر أربعة ترانزستورات ويتحكّم في محرّك.'],
    ['Ses transistors sont d’un type ancien, le bipolaire. Ils gardent environ 2 V pour eux, et cette énergie devient de la chaleur. Le gros radiateur en métal l’évacue dans l’air.',
      'ترانزستوراته من نوع قديم هو ثنائي القطب. تأخذ حوالي 2 V لنفسها وتتحوّل هذه الطاقة إلى حرارة. المبرّد المعدني الكبير يطردها في الهواء.'],
    ['ENA reçoit un PWM. Plus la part de temps allumée est grande, plus le moteur tourne vite.',
      'يتلقّى ENA إشارة PWM. كلّما كبرت نسبة وقت التشغيل دار المحرّك أسرع.']
  ],
  f: [
    [['tension du moteur = U − 2 V', 'جهد المحرّك = U − 2 V'], ['Environ 2 V restent dans la puce.', 'يبقى حوالي 2 V في الشريحة.'], ['{12 − 2 = 10 V}', '{12 − 2 = 10 V}']],
    ['P = 2 V × I', ['Chaleur produite dans la puce, en watts.', 'الحرارة الناتجة في الشريحة بالواط.'], ['Avec 1 A : {2 × 1 = 2 W}', 'مع 1 A: {2 × 1 = 2 W}']]
  ],
  d: { h: [['IN1', 'IN1'], ['IN2', 'IN2'], ['Moteur A', 'المحرّك A']], r: [['HIGH', 'LOW', ['un sens', 'اتجاه']], ['LOW', 'HIGH', ['l’autre sens', 'الاتجاه الآخر']], ['HIGH', 'HIGH', ['freine', 'يتوقّف بالكبح']], ['LOW', 'LOW', ['freine', 'يتوقّف بالكبح']]] },
  b: [
    ['Relie 12V et GND à l’alimentation des moteurs.', 'صل 12V وGND بتغذية المحرّكات.'],
    ['Relie aussi GND au GND de la carte : c’est le fil qu’on oublie le plus.', 'صل GND أيضاً بـ GND البطاقة: هو السلك الذي ننساه أكثر.'],
    ['Relie IN1, IN2, IN3 et IN4 à quatre broches.', 'صل IN1 وIN2 وIN3 وIN4 بأربعة منافذ.'],
    ['Retire les cavaliers de ENA et ENB, puis relie-les à deux broches PWM.', 'انزع وصلتي ENA وENB ثم صلهما بمنفذي PWM.'],
    ['Moteur A sur OUT1 et OUT2, moteur B sur OUT3 et OUT4.', 'المحرّك A على OUT1 وOUT2، والمحرّك B على OUT3 وOUT4.']
  ],
  e: ['Au-dessus de 12 V, retire le cavalier 5V-EN : sinon le petit régulateur de la carte grille. Apporte alors du 5 V sur la borne 5V.',
    'فوق 12 V انزع الوصلة 5V-EN: وإلا يحترق المنظّم الصغير في البطاقة. وأعطِ عندها 5 V للطرف 5V.'],
  t: ['Un gros radiateur à ailettes au milieu : il peut brûler les doigts. Trois borniers à vis autour, et une rangée de six broches devant.',
    'مبرّد كبير بزعانف في الوسط: قد يحرق الأصابع. حوله ثلاثة مرابط ببراغٍ، وأمامه صفّ من ستّة دبابيس.'],
  z: [
    [['L’alimentation donne 12 V. Le moteur reçoit environ :', 'التغذية تعطي 12 V. يتلقّى المحرّك حوالي:'], ['12 V', '10 V', '5 V'], 1, ['Les transistors de la puce gardent environ 2 V.', 'ترانزستورات الشريحة تأخذ حوالي 2 V.']],
    [['Quelle broche règle la vitesse du moteur A ?', 'أي منفذ يضبط سرعة المحرّك A؟'], ['IN1', 'OUT1', 'ENA'], 2, ['ENA est la pédale. IN1 et IN2 choisissent le sens.', 'ENA هو الدوّاسة. IN1 وIN2 يختاران الاتجاه.']]
  ],
  s: ['l298', 'l298b', 'l298c', 'hb']
},

relay: {
  q: ['Un relais est un interrupteur commandé par la carte. Un petit signal allume un gros appareil.', 'المرحّل قاطع تتحكّم فيه البطاقة. إشارة صغيرة تشغّل جهازاً كبيراً.'],
  p: {
    vcc: ['VCC', 'VCC', 'Le 5 V de la bobine.', '5 V للملفّ.'],
    gnd: ['GND', 'GND', 'Va au GND de la carte.', 'يذهب إلى GND البطاقة.'],
    in: ['IN', 'IN', 'Le signal de la carte.', 'إشارة البطاقة.'],
    com: ['COM', 'COM', 'Le contact commun, du côté du gros circuit.', 'التماسّ المشترك من جهة الدارة الكبيرة.'],
    no: ['NO', 'NO', 'Ouvert au repos. Il se ferme quand le relais est actif.', 'مفتوح في الراحة. ينغلق عندما يعمل المرحّل.'],
    nc: ['NC', 'NC', 'Fermé au repos. Il s’ouvre quand le relais est actif.', 'مغلق في الراحة. ينفتح عندما يعمل المرحّل.']
  },
  h: ['Pense à un ami qui appuie sur l’interrupteur à ta place. Tu lui fais un petit signe, et lui ferme le gros circuit. Toi, tu ne touches jamais au gros courant.',
    'فكّر في صديق يضغط على القاطع مكانك. تعطيه إشارة صغيرة فيغلق هو الدارة الكبيرة. أنت لا تلمس التيار الكبير أبداً.'],
  c: [
    ['Dedans, une bobine devient un aimant quand le courant passe. Elle attire une lame de métal, la lame ferme le contact, et tu entends un clic.',
      'في الداخل ملفّ يصبح مغناطيساً عندما يمرّ التيار. يجذب صفيحة معدنية فتغلق التماسّ وتسمع «كليك».'],
    ['Aucun fil ne relie la bobine aux contacts : le petit circuit et le gros circuit sont séparés. On appelle cela une isolation galvanique.',
      'لا يصل أي سلك بين الملفّ والتماسّات: الدارة الصغيرة والدارة الكبيرة منفصلتان. نسمّي هذا العزل الغلفاني.'],
    ['La bobine demande trop de courant pour une broche. Un transistor et une diode sont donc soudés sur le module.',
      'يطلب الملفّ تياراً أكبر مما يعطيه المنفذ. لذلك لُحم على الوحدة ترانزستور وديود.']
  ],
  f: [['I = U ÷ R', ['Courant dans une bobine de 70 Ω sous 5 V.', 'التيار في ملفّ 70 Ω تحت 5 V.'], ['{5 ÷ 70 = 0,071 A = 71 mA}. Une broche d’Uno donne 20 mA.', '{5 ÷ 70 = 0,071 A = 71 mA}. منفذ Uno يعطي 20 mA.']]],
  d: { h: [['Relais', 'المرحّل'], ['COM et NO', 'COM وNO'], ['COM et NC', 'COM وNC']], r: [[['au repos', 'في الراحة'], ['séparés', 'منفصلان'], ['reliés', 'موصولان']], [['actif', 'يعمل'], ['reliés', 'موصولان'], ['séparés', 'منفصلان']]] },
  b: [
    ['VCC au 5 V, GND au GND, IN à une broche.', 'VCC بـ 5 V وGND بـ GND وIN بمنفذ.'],
    ['Teste sans rien sur les contacts : tu dois entendre le clic.', 'اختبر دون شيء على التماسّات: يجب أن تسمع «كليك».'],
    ['Coupe le fil + de la lampe ou de la pompe de 12 V.', 'اقطع سلك + المصباح أو المضخّة 12 V.'],
    ['Mets un bout dans COM et l’autre dans NO.', 'ضع طرفاً في COM والآخر في NO.']
  ],
  e: ['Ne touche jamais au 230 V : commande seulement des appareils de 12 V au plus. Beaucoup de modules s’allument avec LOW, alors fais un essai avant.',
    'لا تلمس 230 V أبداً: تحكّم فقط في أجهزة 12 V على الأكثر. وحدات كثيرة تعمل مع LOW، لذلك جرّب أولاً.'],
  t: ['Un cube en plastique lisse sur une petite carte. D’un côté trois broches, de l’autre trois grosses vis : COM est souvent au milieu. Le clic te dit quand il change.',
    'مكعّب بلاستيكي أملس على بطاقة صغيرة. من جهة ثلاثة دبابيس ومن الأخرى ثلاثة براغٍ كبيرة: COM غالباً في الوسط. صوت «كليك» يخبرك متى يتغيّر.'],
  z: [
    [['Au repos, le contact entre COM et NO est :', 'في الراحة، التماسّ بين COM وNO:'], [['ouvert', 'مفتوح'], ['fermé', 'مغلق'], ['en court-circuit', 'دارة قصيرة']], 0, ['NO vient de « normally open » : normalement ouvert.', 'NO من الإنجليزية «normally open»: مفتوح في العادة.']],
    [['Pourquoi y a-t-il un transistor sur le module ?', 'لماذا يوجد ترانزستور على الوحدة؟'], [['Pour faire le clic', 'لإصدار الصوت'], ['La bobine demande trop de courant pour une broche', 'لأن الملفّ يطلب تياراً أكبر مما يعطيه المنفذ'], ['Pour mesurer le temps', 'لقياس الزمن']], 1, ['{71 mA} pour la bobine, {20 mA} pour la broche.', '{71 mA} للملفّ و{20 mA} للمنفذ.']]
  ],
  s: ['rel', 'srd', 'fly']
},

shifter: {
  q: ['Il traduit les signaux entre une carte 5 V et une carte 3,3 V, dans les deux sens.', 'يترجم الإشارات بين بطاقة 5 V وبطاقة 3,3 V في الاتجاهين.'],
  p: {
    hv: ['HV', 'HV', 'La tension haute : le 5 V.', 'الجهد العالي: 5 V.'],
    lv: ['LV', 'LV', 'La tension basse : le 3,3 V.', 'الجهد المنخفض: 3,3 V.'],
    gnd: ['GND', 'GND', 'Commun aux deux cartes.', 'مشترك بين البطاقتين.'],
    hv1: ['HV1 à HV4', 'HV1 إلى HV4', 'Les signaux du côté 5 V.', 'الإشارات من جهة 5 V.'],
    lv1: ['LV1 à LV4', 'LV1 إلى LV4', 'Les mêmes signaux du côté 3,3 V. LV1 va avec HV1.', 'الإشارات نفسها من جهة 3,3 V. ‏LV1 مع HV1.']
  },
  h: ['Pense à un interprète entre deux personnes. L’une parle fort, l’autre parle doucement. Il répète le même mot, à la bonne force pour chacune.',
    'فكّر في مترجم بين شخصين. واحد يتكلّم بصوت عالٍ والآخر بصوت خافت. يعيد الكلمة نفسها بالقوّة المناسبة لكل واحد.'],
  c: [
    ['Une broche d’ESP32 supporte 3,3 V. Un signal de 5 V peut la détruire.',
      'منفذ ESP32 يتحمّل 3,3 V. إشارة 5 V قد تتلفه.'],
    ['Chaque canal contient un transistor MOSFET et deux résistances. Au repos, les résistances tirent chaque côté vers sa propre tension : c’est un 1 des deux côtés. Quand un côté descend à 0, le transistor entraîne l’autre à 0.',
      'في كل قناة ترانزستور MOSFET ومقاومتان. في الراحة تسحب المقاومتان كل جهة نحو جهدها: هذا 1 في الجهتين. عندما تنزل جهة إلى 0 يجرّ الترانزستور الأخرى إلى 0.'],
    ['Il marche dans les deux sens. C’est utile pour l’I2C, où le même fil sert à parler et à écouter.',
      'يعمل في الاتجاهين. هذا مفيد في I2C حيث يُستعمل السلك نفسه للكلام والاستماع.']
  ],
  f: [['Us = U × R2 ÷ (R1 + R2)', ['Pour un seul signal qui descend de 5 V à 3,3 V, deux résistances suffisent.', 'لإشارة واحدة تنزل من 5 V إلى 3,3 V تكفي مقاومتان.'], ['1 kΩ et 2 kΩ : {5 × 2 ÷ 3 = 3,3 V}', '1 kΩ و2 kΩ: {5 × 2 ÷ 3 = 3,3 V}']]],
  d: { h: [['Signal', 'الإشارة'], ['Côté HV', 'جهة HV'], ['Côté LV', 'جهة LV']], r: [['1', '5 V', '3,3 V'], ['0', '0 V', '0 V']] },
  b: [
    ['Relie HV au 5 V de l’Uno et LV au 3V3 de l’ESP32.', 'صل HV بـ 5 V في Uno وLV بـ 3V3 في ESP32.'],
    ['Relie GND aux deux cartes.', 'صل GND بالبطاقتين.'],
    ['Mets le signal 5 V sur HV1 et la broche de l’ESP32 sur LV1.', 'ضع إشارة 5 V على HV1 ومنفذ ESP32 على LV1.'],
    ['Un deuxième signal passe par HV2 et LV2.', 'إشارة ثانية تمرّ عبر HV2 وLV2.']
  ],
  e: ['HV et LV échangés : l’ESP32 reçoit 5 V. Vérifie les deux tensions au multimètre avant de relier les signaux.',
    'إذا بدّلت بين HV وLV تتلقّى ESP32 جهد 5 V. تحقّق من الجهدين بجهاز القياس قبل وصل الإشارات.'],
  t: ['Une très petite carte avec six broches de chaque côté. Colle un point en relief sur le côté HV, celui du 5 V.',
    'بطاقة صغيرة جداً بستّة دبابيس من كل جهة. ألصق نقطة بارزة على جهة HV، أي جهة 5 V.'],
  z: [
    [['Avec une ESP32, LV va au :', 'مع ESP32 نصل LV بـ:'], ['3V3', '5V', 'GND'], 0, ['LV reçoit la tension basse, celle de l’ESP32.', 'LV يتلقّى الجهد المنخفض، أي جهد ESP32.']],
    [['Une broche d’ESP32 reçoit 5 V. Que risque-t-elle ?', 'منفذ ESP32 يتلقّى 5 V. ما الخطر؟'], [['Rien', 'لا شيء'], ['Elle va plus vite', 'يصبح أسرع'], ['Elle peut être détruite', 'قد يتلف']], 2, ['Elle supporte 3,3 V.', 'يتحمّل 3,3 V.']]
  ],
  s: ['lvl', 'espg']
},

/* ------------------------------------------------------------ cartes */
signoboard: {
  q: ['SignoBoard réunit 15 modules sur une carte : lumières, sons, capteurs, écran et moteurs. Une Arduino ou une ESP32 les commande.', 'تجمع SignoBoard ‏15 وحدة على بطاقة واحدة: أضواء وأصوات وحسّاسات وشاشة ومحرّكات. تتحكّم فيها Arduino أو ESP32.'],
  p: {
    alim: ['ALIM', 'ALIM', 'Le 5V et le GND arrivent de ta carte par ici.', 'يصل 5V وGND من بطاقتك من هنا.'],
    zone: ['zones A à O', 'المناطق A إلى O', 'Un module par zone, avec son dessin et sa lettre.', 'وحدة في كل منطقة، مع رسمها وحرفها.'],
    bar: ['barrette de 44 broches', 'شريط من 44 منفذاً', 'Les fils se branchent ici, sous la lettre du module.', 'توصل الأسلاك هنا تحت حرف الوحدة.'],
    niv: ['cavalier NIVEAU', 'الوصلة NIVEAU', '5 V pour une Arduino, 3,3 V pour une ESP32.', '5 V لبطاقة Arduino و3,3 V لبطاقة ESP32.']
  },
  h: ['Pense à une boîte à outils bien rangée : chaque outil a sa place et sa lettre. Tu relies seulement les fils des modules que tu veux.',
    'فكّر في علبة أدوات مرتّبة: لكل أداة مكانها وحرفها. تصل فقط أسلاك الوحدات التي تريدها.'],
  c: [
    ['Il n’y a pas de microcontrôleur sur SignoBoard. Le programme reste dans la carte Arduino ou ESP32, qui envoie les signaux par les fils.',
      'لا يوجد متحكّم على SignoBoard. يبقى البرنامج في بطاقة Arduino أو ESP32، وهي ترسل الإشارات عبر الأسلاك.'],
    ['Une tension se mesure toujours entre deux points. Il faut donc un GND commun : sans ce fil, les modules ne comprennent pas les signaux de ta carte.',
      'يُقاس الجهد دائماً بين نقطتين. لذلك نحتاج إلى GND مشترك: بدون هذا السلك لا تفهم الوحدات إشارات بطاقتك.'],
    ['À l’entrée, un transistor sert de gardien. Si 5V et GND sont inversés, il bloque le courant.',
      'عند المدخل ترانزستور يعمل حارساً. إذا قُلب 5V وGND يمنع مرور التيار.']
  ],
  f: [[['courant total = somme des courants', 'التيار الكلّي = مجموع التيارات'], ['Les modules sont en parallèle : leurs courants s’ajoutent.', 'الوحدات على التفرّع: تُجمع تياراتها.'], ['Quatre LED de 14 mA : {4 × 14 = 56 mA}', 'أربعة مصابيح بـ 14 mA: {4 × 14 = 56 mA}']]],
  d: { h: [['Lettre', 'الحرف'], ['Module', 'الوحدة']], r: [['A', ['LED', 'مصباح LED']], ['B', ['gyrophare', 'ضوء الشرطة']], ['C', ['feu tricolore', 'إشارة المرور']], ['D', ['LED RGB', 'مصباح RGB']], ['E', ['distance', 'المسافة']], ['F', ['Bluetooth', 'بلوتوث']], ['G', ['7 segments', 'سبع قطع']], ['H', ['écran OLED', 'الشاشة']], ['I', ['joystick', 'عصا التحكّم']], ['J', ['boutons', 'الأزرار']], ['K', ['lumière', 'الضوء']], ['L', ['moteurs', 'المحرّكات']], ['M', ['température', 'الحرارة']], ['N', ['son et vibration', 'الصوت والاهتزاز']], ['O', ['servos', 'السيرفو']]] },
  b: [
    ['Relie 5V et GND de ta carte à ALIM : la LED ON s’allume.', 'صل 5V وGND بطاقتك بـ ALIM: يشتعل LED ON.'],
    ['Choisis un module et retrouve sa lettre sur la barrette.', 'اختر وحدة وابحث عن حرفها على الشريط.'],
    ['Relie sa broche à une broche de ta carte, par exemple A vers 13.', 'صل منفذها بمنفذ في بطاقتك، مثلاً A إلى 13.'],
    ['Envoie le programme de l’activité.', 'أرسل برنامج النشاط.']
  ],
  e: ['Vérifie le cavalier NIVEAU avant de brancher : 5 V avec une Arduino, 3,3 V avec une ESP32.',
    'تحقّق من الوصلة NIVEAU قبل التوصيل: 5 V مع Arduino و3,3 V مع ESP32.'],
  t: ['Chaque zone a sa lettre en relief et en braille sur le cadre. La même lettre se retrouve au-dessus de ses broches.',
    'لكل منطقة حرفها البارز وبطريقة برايل على الإطار. ونجد الحرف نفسه فوق منافذها.'],
  z: [
    [['Où se trouve le programme ?', 'أين يوجد البرنامج؟'], [['Dans la carte Arduino ou ESP32', 'في بطاقة Arduino أو ESP32'], ['Dans SignoBoard', 'في SignoBoard'], ['Dans le câble', 'في السلك']], 0, ['SignoBoard n’a pas de microcontrôleur.', 'لا يوجد متحكّم على SignoBoard.']],
    [['Que faut-il relier en plus du signal ?', 'ماذا نصل زيادة على الإشارة؟'], [['Rien', 'لا شيء'], ['Le GND', 'GND'], ['Un deuxième ordinateur', 'حاسوباً ثانياً']], 1, ['Sans masse commune, une tension n’a pas de sens pour l’autre carte.', 'بدون أرضي مشترك لا معنى للجهد عند البطاقة الأخرى.']]
  ],
  s: ['sb']
},

uno: {
  q: ['L’Arduino Uno est un petit ordinateur qui exécute un seul programme : le tien. Elle lit des capteurs et commande des pièces.', 'Arduino Uno حاسوب صغير ينفّذ برنامجاً واحداً: برنامجك. تقرأ الحسّاسات وتتحكّم في القطع.'],
  p: {
    num: ['broches 0 à 13', 'المنافذ 0 إلى 13', 'Entrée ou sortie, HIGH ou LOW.', 'مدخل أو مخرج، HIGH أو LOW.'],
    pwm: ['broches ~ : 3, 5, 6, 9, 10, 11', 'المنافذ ~: ‏3 و5 و6 و9 و10 و11', 'PWM : règlent une lumière ou une vitesse.', 'PWM: تضبط الضوء أو السرعة.'],
    ana: ['A0 à A5', 'A0 إلى A5', 'Mesurent une tension et donnent un nombre de 0 à 1023.', 'تقيس الجهد وتعطي عدداً من 0 إلى 1023.'],
    alim: ['5V, 3.3V, GND', '5V و3.3V وGND', 'Alimentent les pièces du montage.', 'تغذّي قطع التركيب.'],
    usb: ['prise USB', 'مقبس USB', 'Donne le courant et reçoit le programme.', 'يعطي التيار ويستقبل البرنامج.']
  },
  h: ['Pense à un cerveau avec 20 doigts. Ton programme lui dit : « sens avec ce doigt, allume avec celui-là ».',
    'فكّر في دماغ له 20 إصبعاً. يقول له برنامجك: «تحسّس بهذا الإصبع، وأشعل بذاك».'],
  c: [
    ['Au centre se trouve un microcontrôleur, l’ATmega328P. Dans cette seule puce, il y a un processeur, de la mémoire et des broches d’entrée et de sortie.',
      'في الوسط متحكّم اسمه ATmega328P. في هذه الشريحة الواحدة معالج وذاكرة ومنافذ دخل وخرج.'],
    ['La mémoire flash (32 Ko) garde ton programme, même sans courant. La mémoire vive (2 Ko) garde les variables et s’efface dès qu’on coupe.',
      'ذاكرة الفلاش (32 كيلوبايت) تحفظ برنامجك حتى بدون تيار. والذاكرة الحيّة (2 كيلوبايت) تحفظ المتغيّرات وتُمحى بمجرّد قطع التيار.'],
    ['Au démarrage, {setup()} s’exécute une fois. Ensuite, {loop()} recommence sans fin.',
      'عند التشغيل تُنفّذ {setup()} مرّة واحدة. ثم تعيد {loop()} نفسها بلا نهاية.']
  ],
  f: [
    ['T = 1 ÷ f', ['Durée d’un battement de l’horloge. f : 16 MHz.', 'مدّة نبضة واحدة للساعة. f: ‏16 MHz.'], ['{1 ÷ 16 000 000 = 0,000 000 0625 s}. La puce fait environ un calcul simple à chaque battement.', '{1 ÷ 16 000 000 = 0,000 000 0625 s}. تقوم الشريحة بحساب بسيط تقريباً في كل نبضة.']],
    [['U = lecture × 5 ÷ 1023', 'U = القراءة × 5 ÷ 1023'], ['Change le nombre de {analogRead()} en volts.', 'تحوّل عدد {analogRead()} إلى فولت.'], ['{512 × 5 ÷ 1023 = 2,5 V}', '{512 × 5 ÷ 1023 = 2,5 V}']]
  ],
  b: [
    ['Relie la carte à l’ordinateur avec le câble USB.', 'صل البطاقة بالحاسوب بسلك USB.'],
    ['Dans l’IDE Arduino, choisis « Arduino Uno » et le port.', 'في برنامج Arduino IDE اختر «Arduino Uno» والمنفذ.'],
    ['Ouvre l’exemple Blink et clique sur Téléverser.', 'افتح المثال Blink واضغط على زر الرفع.'],
    ['La petite LED « L » clignote : la carte marche.', 'يومض LED الصغير «L»: البطاقة تعمل.']
  ],
  e: ['Une broche donne 20 mA au plus. Un moteur passe toujours par un transistor ou un pilote. Et ne pose pas la carte sur du métal : ses soudures se toucheraient.',
    'المنفذ يعطي 20 mA على الأكثر. المحرّك يمرّ دائماً عبر ترانزستور أو مشغّل. ولا تضع البطاقة على معدن: تتلامس نقاط اللحام.'],
  t: ['Une carte un peu plus courte qu’une carte bancaire. Sur un petit côté : la grosse prise USB en métal et une prise ronde. Sur un grand côté : les broches 0 à 13. En face : l’alimentation, puis A0 à A5.',
    'بطاقة أقصر قليلاً من البطاقة البنكية. على جانب قصير: مقبس USB المعدني الكبير ومقبس مستدير. على جانب طويل: المنافذ 0 إلى 13. وفي الجهة المقابلة: التغذية ثم A0 إلى A5.'],
  z: [
    [['Quelle broche peut régler la force d’une lumière ?', 'أي منفذ يستطيع ضبط قوّة الضوء؟'], ['2', '9', '13'], 1, ['La 9 porte le signe ~ : elle fait du PWM.', 'المنفذ 9 عليه العلامة ~: يعطي PWM.']],
    [['On débranche la carte. Le programme :', 'نفصل البطاقة. البرنامج:'], [['est perdu', 'يضيع'], ['retourne dans l’ordinateur', 'يعود إلى الحاسوب'], ['reste dans la carte', 'يبقى في البطاقة']], 2, ['La mémoire flash garde tout, même sans courant.', 'ذاكرة الفلاش تحفظ كل شيء حتى بدون تيار.']]
  ],
  s: ['uno', 'unop']
},

nano: {
  q: ['La Nano est une Uno en petit. Elle se plante directement dans la plaque d’essai.', 'Nano هي Uno بحجم صغير. تُغرز مباشرة في لوحة التجارب.'],
  p: {
    num: ['D0 à D13', 'D0 إلى D13', 'Entrée ou sortie, comme sur l’Uno.', 'مدخل أو مخرج مثل Uno.'],
    ana: ['A0 à A7', 'A0 إلى A7', 'Mesurent une tension. A6 et A7 savent seulement mesurer.', 'تقيس الجهد. A6 وA7 للقياس فقط.'],
    alim: ['5V, 3V3, GND', '5V و3V3 وGND', 'Alimentent les pièces.', 'تغذّي القطع.'],
    vin: ['VIN', 'VIN', 'Reçoit une alimentation de 7 à 12 V.', 'يستقبل تغذية من 7 إلى 12 V.'],
    usb: ['prise USB', 'مقبس USB', 'Donne le courant et reçoit le programme.', 'يعطي التيار ويستقبل البرنامج.']
  },
  h: ['Pense au même cerveau dans un corps plus petit. Ce que sait faire l’Uno, la Nano le fait aussi.',
    'فكّر في الدماغ نفسه داخل جسم أصغر. ما تعرفه Uno تعرفه Nano أيضاً.'],
  c: [
    ['La puce est la même que sur l’Uno : ATmega328P à 16 MHz, 32 Ko de flash, 2 Ko de mémoire vive. Un programme écrit pour l’Uno marche donc ici.',
      'الشريحة هي نفسها في Uno: ‏ATmega328P بتردّد 16 MHz، و32 كيلوبايت فلاش، و2 كيلوبايت ذاكرة حيّة. لذلك يعمل هنا برنامج مكتوب لـ Uno.'],
    ['Les pièces sont soudées à la surface de la carte, sans pattes qui la traversent. On appelle cela le montage en surface (CMS). C’est ce qui la rend si petite.',
      'القطع ملحومة على سطح البطاقة دون سيقان تخترقها. نسمّي هذا التركيب السطحي (SMD). هذا ما يجعلها صغيرة جداً.'],
    ['Toutes les broches partagent le courant de la même puce. Chacune donne 20 mA au plus, et l’ensemble ne doit pas dépasser 200 mA.',
      'تتقاسم كل المنافذ تيار الشريحة نفسها. كل واحد يعطي 20 mA على الأكثر، ويجب ألا يتجاوز المجموع 200 mA.']
  ],
  f: [[['nombre de LED = 200 ÷ I', 'عدد المصابيح = 200 ÷ I'], ['I : courant d’une LED en mA. 200 mA : limite de la puce.', 'I: تيار المصباح بـ mA. و200 mA: حدّ الشريحة.'], ['LED de 14 mA : {200 ÷ 14 = 14 LED} au plus', 'مصباح 14 mA: {200 ÷ 14 = 14} على الأكثر']]],
  b: [
    ['Pose la carte à cheval sur la rainure de la plaque d’essai.', 'ضع البطاقة فوق أخدود لوحة التجارب.'],
    ['Appuie doucement sur les deux bouts en même temps.', 'اضغط بلطف على الطرفين معاً.'],
    ['Branche le câble USB et choisis « Arduino Nano » dans l’IDE.', 'صل سلك USB واختر «Arduino Nano» في البرنامج.'],
    ['Si l’envoi échoue, choisis le processeur « ATmega328P (Old Bootloader) ».', 'إذا فشل الإرسال فاختر المعالج «ATmega328P (Old Bootloader)».']
  ],
  e: ['Les deux grands côtés se ressemblent. Repère la prise USB avant de brancher : à l’envers, le 5 V arrive dans la mauvaise colonne.',
    'الجانبان الطويلان متشابهان. حدّد مكان مقبس USB قبل التوصيل: إذا قلبتها يصل 5 V إلى العمود الخطأ.'],
  t: ['Une carte étroite, longue comme un pouce, avec 15 broches de chaque côté. La prise USB en métal est à un bout : c’est ton repère.',
    'بطاقة ضيّقة بطول الإبهام، فيها 15 دبّوساً من كل جهة. مقبس USB المعدني في طرف: هو علامتك.'],
  z: [
    [['Un programme d’Uno marche-t-il sur la Nano ?', 'هل يعمل برنامج Uno على Nano؟'], [['Oui, la puce est la même', 'نعم، الشريحة نفسها'], ['Non, jamais', 'لا، أبداً'], ['Oui, mais plus lentement', 'نعم، لكن أبطأ']], 0, ['Même puce et même horloge.', 'الشريحة نفسها والساعة نفسها.']],
    [['Que savent faire A6 et A7 ?', 'ماذا يعرف A6 وA7؟'], [['Allumer une LED', 'إشعال LED'], ['Mesurer une tension', 'قياس الجهد'], ['Donner du 5 V', 'إعطاء 5 V']], 1, ['Ce sont des entrées de mesure, pas des sorties.', 'هما مدخلان للقياس وليسا مخرجين.']]
  ],
  s: ['nano', 'unop']
},

mega: {
  q: ['La Mega est la grande sœur de l’Uno. Elle a beaucoup plus de broches et de mémoire.', 'Mega هي الأخت الكبرى لـ Uno. لها منافذ وذاكرة أكثر بكثير.'],
  p: {
    num: ['broches 0 à 53', 'المنافذ 0 إلى 53', 'Entrée ou sortie.', 'مدخل أو مخرج.'],
    pwm: ['PWM : 2 à 13, 44 à 46', 'PWM: من 2 إلى 13، ومن 44 إلى 46', 'Règlent une lumière ou une vitesse.', 'تضبط الضوء أو السرعة.'],
    ana: ['A0 à A15', 'A0 إلى A15', 'Mesurent une tension, de 0 à 1023.', 'تقيس الجهد، من 0 إلى 1023.'],
    ser: ['TX et RX, 4 paires', 'TX وRX، 4 أزواج', 'Quatre liaisons série : 0 et 1, puis 14 à 19.', 'أربعة اتصالات تسلسلية: 0 و1 ثم 14 إلى 19.'],
    i2c: ['20 (SDA) et 21 (SCL)', '20 (SDA) و21 (SCL)', 'Pour les écrans et les capteurs I2C.', 'للشاشات والحسّاسات I2C.'],
    alim: ['5V, 3.3V, GND', '5V و3.3V وGND', 'Alimentent les pièces.', 'تغذّي القطع.']
  },
  h: ['Pense à une table plus grande : tu ne travailles pas plus vite, mais tu peux poser beaucoup plus de choses.',
    'فكّر في طاولة أكبر: لا تعمل أسرع، لكن يمكنك أن تضع عليها أشياء أكثر بكثير.'],
  c: [
    ['Sa puce est l’ATmega2560. Elle bat au même rythme que l’Uno, 16 MHz, alors elle ne calcule pas plus vite.',
      'شريحتها هي ATmega2560. تعمل بإيقاع Uno نفسه، 16 MHz، لذلك لا تحسب أسرع.'],
    ['Sa mémoire vive de 8 Ko accepte un grand écran, beaucoup de LED ou un long programme.',
      'ذاكرتها الحيّة، 8 كيلوبايت، تسع شاشة كبيرة أو مصابيح كثيرة أو برنامجاً طويلاً.'],
    ['Avec quatre liaisons série, elle parle en même temps à l’ordinateur, à un module Bluetooth et à une autre carte.',
      'بأربعة اتصالات تسلسلية تتكلّم في الوقت نفسه مع الحاسوب ووحدة Bluetooth وبطاقة أخرى.']
  ],
  f: [[['rapport = Mega ÷ Uno', 'النسبة = Mega ÷ Uno'], ['Compare les mémoires des deux cartes.', 'قارن بين ذاكرتي البطاقتين.'], ['Flash : {256 ÷ 32 = 8}. Mémoire vive : {8 ÷ 2 = 4}.', 'الفلاش: {256 ÷ 32 = 8}. الذاكرة الحيّة: {8 ÷ 2 = 4}.']]],
  d: { h: [['', ''], ['Uno', 'Uno'], ['Mega', 'Mega']], r: [[['broches numériques', 'منافذ رقمية'], '14', '54'], [['broches PWM', 'منافذ PWM'], '6', '15'], [['entrées analogiques', 'مداخل تماثلية'], '6', '16'], [['liaisons série', 'اتصالات تسلسلية'], '1', '4'], [['flash', 'الفلاش'], ['32 Ko', '32 كيلوبايت'], ['256 Ko', '256 كيلوبايت']], [['mémoire vive', 'الذاكرة الحيّة'], ['2 Ko', '2 كيلوبايت'], ['8 Ko', '8 كيلوبايت']]] },
  b: [
    ['Branche le câble USB et choisis « Arduino Mega 2560 » dans l’IDE.', 'صل سلك USB واختر «Arduino Mega 2560» في البرنامج.'],
    ['Écran ou capteur I2C : SDA sur 20, SCL sur 21.', 'شاشة أو حسّاس I2C: ‏SDA على 20 وSCL على 21.'],
    ['Moteurs et servos : prends une alimentation séparée et relie les GND.', 'المحرّكات والسيرفو: استعمل تغذية منفصلة وصل أسلاك GND معاً.']
  ],
  e: ['Un écran I2C branché sur A4 et A5 reste noir. C’est juste sur l’Uno, mais la Mega utilise 20 et 21.',
    'شاشة I2C موصولة بـ A4 وA5 تبقى سوداء. هذا صحيح على Uno، لكن Mega تستعمل 20 و21.'],
  t: ['La même largeur que l’Uno, mais une fois et demie plus longue. Les prises sont du même côté. À l’autre bout, une double rangée de trous porte les broches 22 à 53.',
    'العرض نفسه مثل Uno لكنها أطول مرّة ونصفاً. المقابس في الجهة نفسها. في الطرف الآخر صفّ مزدوج من الثقوب للمنافذ 22 إلى 53.'],
  z: [
    [['La Mega calcule-t-elle plus vite que l’Uno ?', 'هل تحسب Mega أسرع من Uno؟'], [['Oui, huit fois', 'نعم، ثماني مرّات'], ['Non, l’horloge est la même', 'لا، الساعة نفسها'], ['Oui, deux fois', 'نعم، مرّتين']], 1, ['Les deux battent à 16 MHz. La Mega a surtout plus de place.', 'كلتاهما بتردّد 16 MHz. لكن Mega فيها مكان أكثر.']],
    [['Où brancher un écran I2C ?', 'أين نصل شاشة I2C؟'], [['20 et 21', '20 و21'], ['A4 et A5', 'A4 وA5'], ['0 et 1', '0 و1']], 0, ['SDA est la broche 20, SCL est la broche 21.', 'SDA هو المنفذ 20 وSCL هو المنفذ 21.']]
  ],
  s: ['mega', 'uno']
},

esp32: {
  q: ['L’ESP32 est une carte rapide avec le Wi-Fi et le Bluetooth intégrés. Elle travaille en 3,3 V.', 'ESP32 بطاقة سريعة فيها Wi-Fi وBluetooth. تعمل بجهد 3,3 V.'],
  p: {
    gpio: ['GPIO', 'GPIO', 'Entrée ou sortie, toujours en 3,3 V.', 'مدخل أو مخرج، دائماً بجهد 3,3 V.'],
    ana: ['GPIO 32 à 39', 'GPIO من 32 إلى 39', 'Mesurent une tension, de 0 à 4095, même avec le Wi-Fi.', 'تقيس الجهد من 0 إلى 4095 حتى مع Wi-Fi.'],
    ent: ['GPIO 34, 35, 36, 39', 'GPIO ‏34 و35 و36 و39', 'Des entrées seulement : elles n’allument rien.', 'مداخل فقط: لا تشعل شيئاً.'],
    alim: ['3V3, GND', '3V3 وGND', 'Alimentent les capteurs.', 'تغذّي الحسّاسات.'],
    vin: ['VIN (5V)', 'VIN (5V)', 'Le 5 V de l’USB, pour un module qui en a besoin.', '5 V من USB، لوحدة تحتاج إليه.']
  },
  h: ['Pense à un cerveau avec une radio. Il commande tes LED, et il parle aussi à ton téléphone sans fil.',
    'فكّر في دماغ معه راديو. يتحكّم في مصابيحك ويتكلّم أيضاً مع هاتفك دون سلك.'],
  c: [
    ['Elle a deux cœurs à 240 MHz. L’un s’occupe du Wi-Fi pendant que l’autre exécute ton programme.',
      'لها نواتان بتردّد 240 MHz. واحدة تهتمّ بـ Wi-Fi بينما تنفّذ الأخرى برنامجك.'],
    ['Le Wi-Fi utilise des ondes radio à 2,4 GHz. La carte peut créer une petite page web que ton téléphone ouvre pour commander une lampe.',
      'يستعمل Wi-Fi موجات راديو بتردّد 2,4 GHz. يمكن للبطاقة أن تنشئ صفحة ويب صغيرة يفتحها هاتفك للتحكّم في مصباح.'],
    ['Son convertisseur a 12 bits : il donne 4096 valeurs. Celui de l’Uno a 10 bits et en donne 1024.',
      'محوّلها 12 بت: يعطي 4096 قيمة. محوّل Uno ‏10 بت ويعطي 1024.']
  ],
  f: [
    [['U = lecture × 3,3 ÷ 4095', 'U = القراءة × 3,3 ÷ 4095'], ['Change le nombre de {analogRead()} en volts.', 'تحوّل عدد {analogRead()} إلى فولت.'], ['{2048 × 3,3 ÷ 4095 = 1,65 V}', '{2048 × 3,3 ÷ 4095 = 1,65 V}']],
    ['240 ÷ 16 = 15', ['Horloge de l’ESP32 divisée par celle de l’Uno, en MHz.', 'ساعة ESP32 مقسومة على ساعة Uno، بـ MHz.'], ['Elle bat 15 fois plus vite.', 'تنبض أسرع 15 مرّة.']]
  ],
  b: [
    ['Dans l’IDE Arduino, installe « esp32 by Espressif Systems » avec le gestionnaire de cartes.', 'في Arduino IDE ثبّت «esp32 by Espressif Systems» من مدير البطاقات.'],
    ['Branche le câble USB et choisis « ESP32 Dev Module ».', 'صل سلك USB واختر «ESP32 Dev Module».'],
    ['Si l’envoi attend sur « Connecting », garde le bouton BOOT appuyé.', 'إذا بقي الإرسال عند «Connecting» فاضغط على زر BOOT دون تركه.'],
    ['Alimente les capteurs avec 3V3.', 'غذِّ الحسّاسات من 3V3.']
  ],
  e: ['Ne mets jamais 5 V sur une broche : elle supporte 3,3 V. Utilise un convertisseur de niveau ou deux résistances.',
    'لا تضع أبداً 5 V على منفذ: يتحمّل 3,3 V. استعمل محوّل مستوى أو مقاومتين.'],
  t: ['Une carte étroite avec la prise USB à un bout et une plaque de métal lisse à l’autre : la puce est dessous. Deux petits boutons entourent la prise, EN et BOOT.',
    'بطاقة ضيّقة، مقبس USB في طرف وصفيحة معدنية ملساء في الطرف الآخر: الشريحة تحتها. زرّان صغيران بجانب المقبس، EN وBOOT.'],
  z: [
    [['Le GPIO 34 peut-il allumer une LED ?', 'هل يستطيع GPIO 34 إشعال LED؟'], [['Oui', 'نعم'], ['Non, c’est une entrée seulement', 'لا، هو مدخل فقط'], ['Seulement une LED rouge', 'LED أحمر فقط']], 1, ['34, 35, 36 et 39 savent lire, pas commander.', '34 و35 و36 و39 تقرأ ولا تتحكّم.']],
    [['Quelle tension maximale sur une broche ?', 'ما أقصى جهد على المنفذ؟'], ['3,3 V', '5 V', '12 V'], 0, ['Au-dessus, la puce peut être détruite.', 'فوق ذلك قد تتلف الشريحة.']]
  ],
  s: ['esp', 'espg', 'espa']
},

nodemcu: {
  q: ['La NodeMCU est une petite carte Wi-Fi. Sa puce est l’ESP8266, l’aînée de l’ESP32.', 'NodeMCU بطاقة Wi-Fi صغيرة. شريحتها ESP8266، الأخت الأقدم لـ ESP32.'],
  p: {
    dig: ['D0 à D8', 'D0 إلى D8', 'Entrées et sorties en 3,3 V.', 'مداخل ومخارج بجهد 3,3 V.'],
    boot: ['D3, D4, D8', 'D3 وD4 وD8', 'Servent au démarrage. Évite-les pour un bouton.', 'تُستعمل عند التشغيل. تجنّبها للأزرار.'],
    a0: ['A0', 'A0', 'La seule entrée analogique, de 0 à 1023.', 'المدخل التماثلي الوحيد، من 0 إلى 1023.'],
    alim: ['3V3, GND', '3V3 وGND', 'Alimentent les capteurs.', 'تغذّي الحسّاسات.'],
    vin: ['Vin (5V)', 'Vin (5V)', 'Le 5 V de l’USB.', '5 V من USB.']
  },
  h: ['Pense à un facteur. La carte lit un capteur, écrit une lettre et l’envoie par le Wi-Fi à un site.',
    'فكّر في ساعي البريد. تقرأ البطاقة حسّاساً وتكتب رسالة وترسلها عبر Wi-Fi إلى موقع.'],
  c: [
    ['L’ESP8266 a un seul cœur, à 80 ou 160 MHz. Il partage son temps entre ton programme et le Wi-Fi. Une longue boucle sans pause bloque le Wi-Fi, et la carte redémarre.',
      'لـ ESP8266 نواة واحدة بتردّد 80 أو 160 MHz. تقسم وقتها بين برنامجك وWi-Fi. حلقة طويلة دون توقّف تعطّل Wi-Fi فتعيد البطاقة تشغيل نفسها.'],
    ['Les noms imprimés ne sont pas les numéros de la puce : D1 est le GPIO 5, D2 est le GPIO 4.',
      'الأسماء المطبوعة ليست أرقام الشريحة: D1 هو GPIO 5 وD2 هو GPIO 4.'],
    ['Pour envoyer une mesure, la carte rejoint le réseau, trouve l’adresse du site et lui parle en HTTP, la langue du web.',
      'لإرسال قياس تدخل البطاقة إلى الشبكة وتجد عنوان الموقع وتكلّمه بـ HTTP، لغة الويب.']
  ],
  f: [[['U = lecture × 3,3 ÷ 1023', 'U = القراءة × 3,3 ÷ 1023'], ['Convertit la lecture de A0 en volts.', 'تحوّل قراءة A0 إلى فولت.'], ['{512 × 3,3 ÷ 1023 = 1,65 V}', '{512 × 3,3 ÷ 1023 = 1,65 V}']]],
  d: { h: [['Nom', 'الاسم'], ['GPIO', 'GPIO'], ['Usage', 'الاستعمال']], r: [['D1', '5', ['I2C (SCL)', 'I2C (SCL)']], ['D2', '4', ['I2C (SDA)', 'I2C (SDA)']], ['D5', '14', ['libre', 'حرّ']], ['D6', '12', ['libre', 'حرّ']], ['D7', '13', ['libre', 'حرّ']], ['D3', '0', ['démarrage', 'التشغيل']], ['D4', '2', ['démarrage, LED', 'التشغيل، LED']], ['D8', '15', ['démarrage', 'التشغيل']]] },
  b: [
    ['Installe « esp8266 by ESP8266 Community » avec le gestionnaire de cartes.', 'ثبّت «esp8266 by ESP8266 Community» من مدير البطاقات.'],
    ['Choisis « NodeMCU 1.0 (ESP-12E Module) ».', 'اختر «NodeMCU 1.0 (ESP-12E Module)».'],
    ['Alimente les capteurs avec 3V3.', 'غذِّ الحسّاسات من 3V3.'],
    ['Dans le programme, écris D2 et pas 2.', 'في البرنامج اكتب D2 وليس 2.']
  ],
  e: ['Un bouton sur D3 peut empêcher la carte de démarrer. Prends D1, D2, D5, D6 ou D7.',
    'زر على D3 قد يمنع البطاقة من التشغيل. استعمل D1 أو D2 أو D5 أو D6 أو D7.'],
  t: ['Une carte étroite, la prise USB à un bout et une plaque de métal à l’autre. Quinze broches de chaque côté. Deux petits boutons près de l’USB : RST et FLASH.',
    'بطاقة ضيّقة، مقبس USB في طرف وصفيحة معدنية في الآخر. خمسة عشر دبّوساً من كل جهة. زرّان صغيران قرب USB: ‏RST وFLASH.'],
  z: [
    [['D2 est le :', 'D2 هو:'], ['GPIO 2', 'GPIO 4', 'GPIO 5'], 1, ['Les noms imprimés ne suivent pas les numéros de la puce.', 'الأسماء المطبوعة لا تتبع أرقام الشريحة.']],
    [['Combien d’entrées analogiques ?', 'كم مدخلاً تماثلياً؟'], ['1', '6', '16'], 0, ['Une seule : A0.', 'واحد فقط: A0.']]
  ],
  s: ['nod', 'nod2']
},

bluepill: {
  q: ['La Blue Pill est une petite carte bleue, rapide et peu chère. Sa puce est une STM32.', 'Blue Pill بطاقة زرقاء صغيرة وسريعة ورخيصة. شريحتها STM32.'],
  p: {
    pa: ['PA0 à PA15', 'PA0 إلى PA15', 'PA0 à PA7 mesurent aussi une tension.', 'PA0 إلى PA7 تقيس الجهد أيضاً.'],
    pb: ['PB0 à PB15', 'PB0 إلى PB15', 'Entrées et sorties.', 'مداخل ومخارج.'],
    pc: ['PC13', 'PC13', 'La LED de la carte. LOW l’allume.', 'مصباح البطاقة. LOW يشعله.'],
    alim: ['3.3, G', '3.3 وG', 'Le 3,3 V et le GND.', '3,3 V وGND.'],
    swd: ['SWDIO, SWCLK', 'SWDIO وSWCLK', 'La sonde ST-Link envoie le programme par ici.', 'يرسل جهاز ST-Link البرنامج من هنا.']
  },
  h: ['Pense à un vélo de course. Il va plus vite que l’Uno, mais il demande un peu plus de réglages au début.',
    'فكّر في درّاجة سباق. هي أسرع من Uno، لكنها تحتاج إلى ضبط أكثر في البداية.'],
  c: [
    ['Son cœur ARM Cortex-M3 bat à 72 MHz et traite les nombres par paquets de 32 bits. L’Uno travaille par paquets de 8 bits : un grand calcul lui demande plusieurs étapes.',
      'نواتها ARM Cortex-M3 تعمل بتردّد 72 MHz وتعالج الأعداد بحزم من 32 بت. أما Uno فتعمل بحزم من 8 بتات: الحساب الكبير يحتاج عندها إلى عدّة مراحل.'],
    ['Elle a 64 Ko de flash et 20 Ko de mémoire vive, dix fois plus que l’Uno.',
      'فيها 64 كيلوبايت فلاش و20 كيلوبايت ذاكرة حيّة، أي عشرة أضعاف Uno.'],
    ['Sa LED est reliée au 3,3 V. Le courant passe quand la broche PC13 est à LOW. On appelle cela une logique inversée.',
      'مصباحها موصول بـ 3,3 V. يمرّ التيار عندما يكون المنفذ PC13 على LOW. نسمّي هذا منطقاً معكوساً.']
  ],
  f: [[['nombre de valeurs = 2 × 2 × 2… (n fois)', 'عدد القيم = 2 × 2 × 2… (n مرّة)'], ['n : nombre de bits du convertisseur.', 'n: عدد بتات المحوّل.'], ['10 bits : {1024}. 12 bits : {4096}, donc quatre fois plus fin.', '10 بت: {1024}. و12 بت: {4096}، أي أدقّ أربع مرّات.']]],
  b: [
    ['Relie la sonde ST-Link : 3.3, GND, SWDIO, SWCLK.', 'صل جهاز ST-Link: ‏3.3 وGND وSWDIO وSWCLK.'],
    ['Installe « STM32 MCU based boards » avec le gestionnaire de cartes.', 'ثبّت «STM32 MCU based boards» من مدير البطاقات.'],
    ['Choisis « Generic STM32F1 series », puis « BluePill F103C8 ».', 'اختر «Generic STM32F1 series» ثم «BluePill F103C8».'],
    ['Essaie Blink avec la broche PC13.', 'جرّب Blink مع المنفذ PC13.']
  ],
  e: ['Certaines broches ne supportent pas 5 V. Reste en 3,3 V partout, surtout sur les entrées analogiques.',
    'بعض المنافذ لا تتحمّل 5 V. ابقَ على 3,3 V في كل مكان، خاصة على المداخل التماثلية.'],
  t: ['Une carte étroite avec 20 broches de chaque côté. La prise micro-USB est à un bout, quatre broches dépassent à l’autre bout. Deux petits cavaliers carrés dépassent sur le dessus.',
    'بطاقة ضيّقة بـ 20 دبّوساً من كل جهة. مقبس micro-USB في طرف، وأربعة دبابيس بارزة في الطرف الآخر. وصلتان مربّعتان صغيرتان تبرزان على الوجه الأعلى.'],
  z: [
    [['Comment allumer la LED de la carte ?', 'كيف نشعل مصباح البطاقة؟'], [['PC13 à HIGH', 'PC13 على HIGH'], ['PC13 à LOW', 'PC13 على LOW'], ['PC13 à 5 V', 'PC13 على 5 V']], 1, ['La LED est reliée au 3,3 V : LOW ferme le circuit.', 'المصباح موصول بـ 3,3 V: ‏LOW يغلق الدارة.']],
    [['Un convertisseur de 12 bits donne :', 'محوّل 12 بت يعطي:'], [['12 valeurs', '12 قيمة'], ['1024 valeurs', '1024 قيمة'], ['4096 valeurs', '4096 قيمة']], 2, ['On multiplie 2 par lui-même 12 fois.', 'نضرب 2 في نفسه 12 مرّة.']]
  ],
  s: ['blu', 'blu2']
},

pico: {
  q: ['La Pico est une petite carte de Raspberry Pi. On la programme souvent en Python.', 'Pico بطاقة صغيرة من Raspberry Pi. نبرمجها غالباً بـ Python.'],
  p: {
    gp: ['GP0 à GP28', 'GP0 إلى GP28', 'Entrées et sorties en 3,3 V.', 'مداخل ومخارج بجهد 3,3 V.'],
    ana: ['GP26, GP27, GP28', 'GP26 وGP27 وGP28', 'Mesurent une tension.', 'تقيس الجهد.'],
    alim: ['3V3, GND', '3V3 وGND', 'Alimentent les capteurs.', 'تغذّي الحسّاسات.'],
    vbus: ['VBUS (5V)', 'VBUS (5V)', 'Le 5 V de l’USB.', '5 V من USB.'],
    boot: ['bouton BOOTSEL', 'زر BOOTSEL', 'Appuyé au branchement, il ouvre la carte comme une clé USB.', 'إذا ضغطته عند التوصيل تفتح البطاقة مثل مفتاح USB.']
  },
  h: ['Pense à une clé USB qui sait réfléchir : tu glisses un fichier dessus, et elle l’exécute.',
    'فكّر في مفتاح USB يعرف التفكير: تسحب إليه ملفّاً فينفّذه.'],
  c: [
    ['Sa puce, le RP2040, a deux cœurs jusqu’à 133 MHz et 264 Ko de mémoire vive.',
      'شريحتها RP2040 لها نواتان حتى 133 MHz و264 كيلوبايت من الذاكرة الحيّة.'],
    ['En MicroPython, un programme dans la carte lit tes lignes une par une et les exécute. C’est plus lent que le C++ de l’Arduino, mais tu testes une ligne tout de suite.',
      'في MicroPython يقرأ برنامج داخل البطاقة أسطرك واحداً واحداً وينفّذها. هذا أبطأ من C++ في Arduino، لكنك تجرّب السطر فوراً.'],
    ['L’I2C relie plusieurs appareils avec deux fils. Sur nos activités, GP4 porte les données (SDA) et GP5 donne le rythme (SCL).',
      'يصل I2C عدّة أجهزة بسلكين. في أنشطتنا يحمل GP4 البيانات (SDA) ويعطي GP5 الإيقاع (SCL).']
  ],
  f: [
    [['U = lecture × 3,3 ÷ 65535', 'U = القراءة × 3,3 ÷ 65535'], ['{read_u16()} donne un nombre de 0 à 65535.', '{read_u16()} تعطي عدداً من 0 إلى 65535.'], ['{32768 × 3,3 ÷ 65535 = 1,65 V}', '{32768 × 3,3 ÷ 65535 = 1,65 V}']],
    ['264 ÷ 2 = 132', ['Mémoire vive de la Pico divisée par celle de l’Uno, en Ko.', 'الذاكرة الحيّة في Pico مقسومة على ذاكرة Uno، بالكيلوبايت.'], ['Elle en a 132 fois plus.', 'فيها 132 ضعفاً.']]
  ],
  b: [
    ['Garde BOOTSEL appuyé et branche le câble USB.', 'اضغط BOOTSEL دون تركه وصل سلك USB.'],
    ['Un disque RPI-RP2 apparaît : glisse dessus le fichier MicroPython.', 'يظهر قرص RPI-RP2: اسحب إليه ملفّ MicroPython.'],
    ['Ouvre Thonny et choisis « MicroPython (Raspberry Pi Pico) ».', 'افتح Thonny واختر «MicroPython (Raspberry Pi Pico)».'],
    ['Enregistre ton programme dans la carte sous le nom {main.py} : il démarre tout seul.', 'احفظ برنامجك في البطاقة باسم {main.py}: يبدأ وحده.']
  ],
  e: ['Les broches supportent 3,3 V, jamais 5 V. Alimente les modules avec 3V3 : leurs signaux restent alors à 3,3 V.',
    'المنافذ تتحمّل 3,3 V وليس 5 V أبداً. غذِّ الوحدات من 3V3: تبقى إشاراتها عندها على 3,3 V.'],
  t: ['Une carte étroite, longue comme un doigt, avec 20 broches de chaque côté. La prise micro-USB est à un bout. Juste à côté, un petit bouton : BOOTSEL.',
    'بطاقة ضيّقة بطول الإصبع، فيها 20 دبّوساً من كل جهة. مقبس micro-USB في طرف. وبجانبه زر صغير: BOOTSEL.'],
  z: [
    [['Quelle broche mesure une tension ?', 'أي منفذ يقيس الجهد؟'], ['GP2', 'GP15', 'GP26'], 2, ['Seules GP26, GP27 et GP28 ont cette fonction.', 'فقط GP26 وGP27 وGP28 لها هذه الوظيفة.']],
    [['À quoi sert BOOTSEL ?', 'ما فائدة BOOTSEL؟'], [['À installer un programme par l’USB', 'لتثبيت برنامج عبر USB'], ['À allumer la LED', 'لإشعال LED'], ['À couper le courant', 'لقطع التيار']], 0, ['La carte apparaît alors comme un disque.', 'تظهر البطاقة عندها مثل قرص.']]
  ],
  s: ['pico', 'pico2']
},

rpi: {
  q: ['Le Raspberry Pi 4 est un vrai petit ordinateur. On y branche un écran, un clavier et des composants.', 'Raspberry Pi 4 حاسوب صغير حقيقي. نصل به شاشة ولوحة مفاتيح وقطعاً إلكترونية.'],
  p: {
    gpio: ['40 broches GPIO', '40 منفذ GPIO', 'En 3,3 V, 16 mA au plus par broche.', 'بجهد 3,3 V و16 mA على الأكثر لكل منفذ.'],
    alim: ['USB-C (5 V, 3 A)', 'USB-C (5 V, 3 A)', 'L’alimentation de l’ordinateur.', 'تغذية الحاسوب.'],
    usb: ['USB et réseau', 'USB والشبكة', 'Clavier, souris, câble Internet, carte Arduino.', 'لوحة مفاتيح وفأرة وسلك إنترنت وبطاقة Arduino.'],
    sd: ['carte microSD', 'بطاقة microSD', 'Contient le système et tes fichiers.', 'تحتوي النظام وملفّاتك.']
  },
  h: ['L’Arduino est un ouvrier qui répète une tâche avec précision. Le Raspberry Pi est un chef : il fait plusieurs choses à la fois et il se connecte à Internet.',
    'Arduino عامل يعيد مهمّة واحدة بدقّة. أما Raspberry Pi فهو مدير: يقوم بأشياء كثيرة معاً ويتّصل بالإنترنت.'],
  c: [
    ['Il a quatre cœurs à 1,8 GHz et de 1 à 8 Go de mémoire. Il fait tourner un système complet, Linux, comme un ordinateur de bureau.',
      'له أربع نوى بتردّد 1,8 GHz ومن 1 إلى 8 جيغابايت من الذاكرة. يشغّل نظاماً كاملاً هو Linux مثل حاسوب المكتب.'],
    ['Le système partage le temps entre plusieurs programmes. Un signal très précis peut donc partir un peu en retard. Pour les moteurs d’un robot, on lui ajoute souvent une Arduino.',
      'يقسم النظام الوقت بين عدّة برامج. لذلك قد تخرج إشارة دقيقة متأخّرة قليلاً. لمحرّكات الروبوت نضيف إليه غالباً Arduino.'],
    ['Ses broches lisent 0 ou 1. Il n’a pas d’entrée analogique : pour lire un potentiomètre, il faut un convertisseur ou une Arduino.',
      'منافذه تقرأ 0 أو 1. ليس فيه مدخل تماثلي: لقراءة مقاومة متغيّرة نحتاج إلى محوّل أو Arduino.']
  ],
  f: [
    ['P = U × I', ['Puissance de l’alimentation conseillée.', 'قدرة التغذية المنصوح بها.'], ['{5 × 3 = 15 W}', '{5 × 3 = 15 W}']],
    ['1800 ÷ 16 = 112', ['Horloge du Raspberry Pi divisée par celle de l’Uno, en MHz.', 'ساعة Raspberry Pi مقسومة على ساعة Uno، بـ MHz.'], ['Elle bat environ 112 fois plus vite.', 'تنبض أسرع بحوالي 112 مرّة.']]
  ],
  b: [
    ['Avec Raspberry Pi Imager, écris le système sur une carte microSD.', 'اكتب النظام على بطاقة microSD ببرنامج Raspberry Pi Imager.'],
    ['Mets la carte microSD, puis branche l’écran, le clavier et la souris.', 'ضع بطاقة microSD ثم صل الشاشة ولوحة المفاتيح والفأرة.'],
    ['Branche l’alimentation USB-C en dernier.', 'صل تغذية USB-C في الأخير.'],
    ['Pour parler à une Arduino, relie les deux par un câble USB.', 'للتكلّم مع Arduino صل بينهما بسلك USB.']
  ],
  e: ['N’enlève pas l’alimentation d’un coup : la carte microSD peut s’abîmer. Choisis d’abord « Arrêter ». Et ne mets jamais 5 V sur une broche GPIO.',
    'لا تنزع التغذية فجأة: قد تتلف بطاقة microSD. اختر أولاً «إيقاف التشغيل». ولا تضع أبداً 5 V على منفذ GPIO.'],
  t: ['La taille d’une carte bancaire, avec de grosses prises en métal : deux blocs USB et la prise réseau sur un petit côté. La double rangée de 40 broches longe un grand bord.',
    'بحجم البطاقة البنكية مع مقابس معدنية كبيرة: كتلتا USB ومقبس الشبكة على جانب قصير. والصفّ المزدوج من 40 دبّوساً على طول حافة طويلة.'],
  z: [
    [['Que manque-t-il pour lire un potentiomètre ?', 'ما الذي ينقصه لقراءة مقاومة متغيّرة؟'], [['Une entrée analogique', 'مدخل تماثلي'], ['Le Wi-Fi', 'Wi-Fi'], ['Un écran', 'شاشة']], 0, ['Ses broches ne lisent que 0 ou 1.', 'منافذه لا تقرأ إلا 0 أو 1.']],
    [['Comment l’éteindre ?', 'كيف نطفئه؟'], [['Débrancher tout de suite', 'نفصله فوراً'], ['Choisir « Arrêter », puis débrancher', 'نختار «إيقاف التشغيل» ثم نفصله'], ['Retirer la carte microSD', 'ننزع بطاقة microSD']], 1, ['Le système finit d’abord d’écrire sur la carte.', 'ينهي النظام أولاً الكتابة على البطاقة.']]
  ],
  s: ['rpi', 'rpi2']
}

});
if (typeof module !== 'undefined') module.exports = H;
})(typeof window !== 'undefined' ? window : globalThis);

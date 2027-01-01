/* Hub STEM4ALL · cours des composants, 1 sur 3 : les 16 pièces de base et la liste des sources · by TunBraille · Project STEM4ALL
   Chaque texte est une paire [français, arabe]. Une formule ou une valeur se met entre accolades : {U = R × I}.
   q  c'est quoi          p  pattes : [nom fr, nom ar, rôle fr, rôle ar]      h  comment ça marche, avec une image simple
   c  le cours            f  formules : [formule, légende, exemple calculé]   d  tableau : { h: titres, r: lignes }
      une formule en lettres s'écrit une fois ; une formule avec des mots est une paire [français, arabe]
   b  étapes pour brancher   e  l'erreur à éviter   t  au toucher   z  quiz : [question, choix, bonne réponse, pourquoi]   s  sources */
(function (r) {
'use strict';
const H = r.HUB_PIECES = r.HUB_PIECES || { B: [], S: {}, P: {} };

/* « Les bases », dans l'ordre où on les apprend */
H.B = ['battery', 'res', 'led', 'rgb', 'diode', 'cap', 'npn', 'button', 'switch', 'pot', 'ldr', 'motor', 'buzzer', 'servo', 'bread', 'meter'];

H.S = {
  led: ['SparkFun, Light-Emitting Diodes', 'https://learn.sparkfun.com/tutorials/light-emitting-diodes-leds'],
  pol: ['SparkFun, Polarity', 'https://learn.sparkfun.com/tutorials/polarity'],
  dio: ['SparkFun, Diodes', 'https://learn.sparkfun.com/tutorials/diodes'],
  fly: ['Wikipedia, Flyback diode', 'https://en.wikipedia.org/wiki/Flyback_diode'],
  cap: ['SparkFun, Capacitors', 'https://learn.sparkfun.com/tutorials/capacitors'],
  capp: ['SparkFun, Electrolytic capacitors', 'https://learn.sparkfun.com/tutorials/polarity/electrolytic-capacitors'],
  res: ['SparkFun, Decoding resistor markings', 'https://learn.sparkfun.com/tutorials/resistors/decoding-resistor-markings'],
  resc: ['Duke University, Resistor color codes', 'https://pundit.pratt.duke.edu/wiki/Resistor_Color_Codes'],
  tr: ['SparkFun, Transistors', 'https://learn.sparkfun.com/tutorials/transistors'],
  pn2: ['onsemi, P2N2222A (notice)', 'https://www.onsemi.com/pdf/datasheet/p2n2222a-d.pdf'],
  bjt: ['Wikipedia, Bipolar junction transistor', 'https://en.wikipedia.org/wiki/Bipolar_junction_transistor'],
  btn: ['Arduino, Button', 'https://wiki-content.arduino.cc/en/Tutorial/BuiltInExamples/Button'],
  deb: ['Arduino, Debounce', 'https://docs.arduino.cc/built-in-examples/digital/Debounce/'],
  sw: ['SparkFun, Button and switch basics', 'https://learn.sparkfun.com/tutorials/button-and-switch-basics'],
  div: ['SparkFun, Voltage dividers', 'https://learn.sparkfun.com/tutorials/voltage-dividers'],
  bb: ['SparkFun, How to use a breadboard', 'https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard'],
  bb2: ['Science Buddies, Breadboard tutorial', 'https://www.sciencebuddies.org/science-fair-projects/breadboard-tutorial'],
  mm: ['SparkFun, How to use a multimeter', 'https://learn.sparkfun.com/tutorials/how-to-use-a-multimeter'],
  alk: ['Wikipedia, Alkaline battery', 'https://en.wikipedia.org/wiki/Alkaline_battery'],
  aa: ['CLEAPSS, danger de quatre piles AA en court-circuit', 'https://science.cleapss.org.uk/Resource-Info/Four-AA-Batteries-Short-circuit-Danger.aspx'],
  mot: ['Adafruit, DC motors', 'https://learn.adafruit.com/adafruit-arduino-lesson-13-dc-motors'],
  mot2: ['Monash University, DC motors', 'https://www.monash.edu/student-academic-success/physics/application-of-field-concepts/dc-motors'],
  buz: ['SunFounder, Buzzer', 'https://docs.sunfounder.com/projects/uno-mega-kit/en/latest/components/component_buzzer.html'],
  pz: ['Murata, comment un disque piézoélectrique fait du son', 'https://www.murata.com/en-global/products/sound/library/basic/mechanism'],
  srv: ['Components101, Servo motor', 'https://components101.com/motors/servo-motor-basics-pinout-datasheet'],
  ldr: ['Adafruit, Photocells', 'https://learn.adafruit.com/photocells/overview'],
  ldr2: ['Wikipedia, Photoresistor', 'https://en.wikipedia.org/wiki/Photoresistor'],
  ohm: ['OpenStax, courant et résistance', 'https://openstax.org/books/university-physics-volume-2/pages/9-key-equations'],
  osc: ['OpenStax, condensateurs', 'https://openstax.org/books/university-physics-volume-2/pages/8-key-equations'],
  orc: ['OpenStax, circuits RC', 'https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits'],
  pho: ['OpenStax, énergie des photons', 'https://openstax.org/books/college-physics-2e/pages/29-3-photon-energies-and-the-electromagnetic-spectrum'],
  hled: ['HyperPhysics, LED', 'https://hyperphysics.gsu.edu/hbase/electronic/led.html'],
  sol: ['HyperPhysics, champ d’une bobine', 'https://hyperphysics.gsu.edu/hbase/magnetic/solenoid.html'],
  psu: ['Pololu, pilote A4988', 'https://www.pololu.com/product/1182'],
  neo: ['Adafruit, NeoPixel Überguide', 'https://learn.adafruit.com/adafruit-neopixel-uberguide/powering-neopixels'],
  pwm: ['Arduino, analogWrite()', 'https://docs.arduino.cc/language-reference/en/functions/analog-io/analogWrite/'],
  s7: ['SunFounder, 7-segment display', 'https://docs.sunfounder.com/projects/uno-mega-kit/en/latest/components/component_7_segment.html'],
  oled: ['Adafruit, écrans OLED monochromes', 'https://learn.adafruit.com/monochrome-oled-breakouts/wiring-128x64-oleds'],
  oled2: ['University of Southern California, OLED', 'https://dornsife.usc.edu/met-research-group/organic-light-emitting-diodes-oleds/'],
  stp: ['Makerguides, 28BYJ-48 et ULN2003', 'https://www.makerguides.com/28byj-48-stepper-motor-arduino-tutorial/'],
  stp2: ['NXP, Stepper motors', 'https://www.nxp.com/docs/en/supporting-information/MOTORSTEPTUT.html'],
  mag: ['Seeed Studio, Grove Electromagnet', 'https://wiki.seeedstudio.com/Grove-Electromagnet/'],
  ntc: ['Adafruit, Thermistor', 'https://learn.adafruit.com/thermistor/using-a-thermistor'],
  ntc2: ['Murata, courbe d’une thermistance NTC', 'https://www.murata.com/en-global/products/thermistor/ntc/overview/basic/characteristic'],
  fsr: ['Adafruit, Force sensitive resistor', 'https://learn.adafruit.com/force-sensitive-resistor-fsr/overview'],
  fsr2: ['Wikipedia, Force-sensing resistor', 'https://en.wikipedia.org/wiki/Force-sensing_resistor'],
  son: ['Random Nerd Tutorials, HC-SR04', 'https://randomnerdtutorials.com/complete-guide-for-ultrasonic-sensor-hc-sr04/'],
  tmp: ['Adafruit, TMP36', 'https://learn.adafruit.com/tmp36-temperature-sensor/overview'],
  soil: ['SparkFun, Soil moisture sensor', 'https://learn.sparkfun.com/tutorials/soil-moisture-sensor-hookup-guide'],
  reed: ['SparkFun, Reed switch', 'https://learn.sparkfun.com/tutorials/reed-switch-hookup-guide'],
  las: ['FDA, Illuminating facts about laser pointers', 'https://www.fda.gov/radiation-emitting-products/alerts-and-notices/illuminating-facts-about-laser-pointers'],
  bt: ['Core Electronics, modules Bluetooth', 'https://core-electronics.com.au/guides/wireless/how-to-use-bluetooth-modules/'],
  dht: ['Adafruit, DHT11', 'https://learn.adafruit.com/dht/overview'],
  dht2: ['Digi-Key, DHT11', 'https://www.digikey.com/en/maker/projects/the-dht11-your-portable-weather-sensor/bf8ee5ce9db643a6a2b55a75677bbbc6'],
  tch: ['Espressif, Touch sensor', 'https://docs.espressif.com/projects/esp-idf/en/v5.1/esp32/api-reference/peripherals/touch_pad.html'],
  kpd: ['Adafruit, Matrix keypad', 'https://learn.adafruit.com/matrix-keypad'],
  opa: ['Digi-Key, MCP6002', 'https://www.digikey.com/en/products/detail/microchip-technology/MCP6002-E-SN/683197'],
  opa2: ['University of Massachusetts, comparateur', 'https://openbooks.library.umass.edu/funee/chapter/6-3/'],
  ne: ['Texas Instruments, NE555', 'https://www.ti.com/lit/gpn/NE555'],
  ne2: ['Jameco, calcul du 555', 'https://www.jameco.com/Jameco/workshop/techtip/555-timer-tutorial.html'],
  hc: ['Texas Instruments, SN74HC00', 'https://www.ti.com/lit/gpn/SN74HC00'],
  hc2: ['Texas Instruments, entrées non utilisées', 'https://ti.com/lit/SCBA004'],
  sr: ['University of Vermont, Latch and flip-flop', 'https://www.uvm.edu/~cbcafier/cs2210/content/04_logic_gates/latch_and_flip_flop.html'],
  hb: ['Wikipedia, H-bridge', 'https://en.wikipedia.org/wiki/H-bridge'],
  l91f: ['Elecrow, L9110 (notice)', 'https://elecrow.com/download/Datasheet-l9110.pdf'],
  l91: ['SunFounder, L9110', 'https://docs.sunfounder.com/projects/umsk/en/latest/01_components_basic/37-component_l9110.html'],
  l298: ['STMicroelectronics, L298', 'https://www.st.com/en/motor-drivers/l298.html'],
  l298b: ['DFRobot, module L298N', 'https://wiki.dfrobot.com/DRI0002'],
  rel: ['Random Nerd Tutorials, Relay module', 'https://randomnerdtutorials.com/guide-for-relay-module-with-arduino/'],
  lvl: ['SparkFun, Logic level converter', 'https://learn.sparkfun.com/tutorials/bi-directional-logic-level-converter-hookup-guide'],
  uno: ['Arduino, Uno R3', 'https://docs.arduino.cc/hardware/uno-rev3'],
  unop: ['Arduino, brochage de l’Uno', 'https://docs.arduino.cc/resources/pinouts/A000073-full-pinout.pdf'],
  nano: ['Arduino, Nano (notice)', 'https://docs.arduino.cc/resources/datasheets/A000005-datasheet.pdf'],
  mega: ['Arduino, Mega 2560', 'https://docs.arduino.cc/hardware/mega-2560/'],
  esp: ['Espressif, ESP32 (notice)', 'https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf'],
  espg: ['Espressif, broches de l’ESP32', 'https://docs.espressif.com/projects/esp-faq/en/latest/software-framework/peripherals/gpio.html'],
  espa: ['Espressif, convertisseur analogique de l’ESP32', 'https://docs.espressif.com/projects/esp-idf/en/latest/esp32/api-reference/peripherals/adc/index.html'],
  nod: ['Random Nerd Tutorials, broches de l’ESP8266', 'https://randomnerdtutorials.com/esp8266-pinout-reference-gpios/'],
  nod2: ['Wikipedia, ESP8266', 'https://en.wikipedia.org/wiki/ESP8266'],
  blu: ['STM32-base, Blue Pill', 'https://stm32-base.org/boards/STM32F103C8T6-Blue-Pill'],
  blu2: ['STMicroelectronics, STM32F103C8', 'https://www.st.com/en/microcontrollers-microprocessors/stm32f103c8.html'],
  pico: ['Raspberry Pi, Pico', 'https://www.raspberrypi.com/documentation/microcontrollers/pico-series.html'],
  pico2: ['Raspberry Pi, RP2040', 'https://www.raspberrypi.com/products/rp2040/specifications/'],
  rpi: ['Raspberry Pi, documentation', 'https://www.raspberrypi.com/documentation/computers/raspberry-pi.html'],
  rpi2: ['Raspberry Pi 4, caractéristiques', 'https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/'],
  sb: ['TunBraille, SignoBoard', 'https://montassarmoussah-bot.github.io/demo-tunbraille/#signobot']
};

Object.assign(H.P, {

battery: {
  q: ['Une pile pousse le courant dans le circuit. Une pile AA donne {1,5 V}.', 'البطارية تدفع التيار في الدارة. بطارية AA تعطي {1,5 V}.'],
  p: {
    '+': ['borne +', 'القطب +', 'Le courant sort par ici. C’est le côté du petit bouton en métal.', 'يخرج التيار من هنا. هو طرف الزر المعدني الصغير.'],
    '-': ['borne −', 'القطب −', 'Le courant revient par ici. C’est le côté plat.', 'يعود التيار من هنا. هو الطرف المسطّح.']
  },
  h: ['Pense à une pompe à eau. Elle pousse l’eau dans un tuyau, puis l’eau revient à la pompe. La pile fait pareil avec le courant dans les fils. Si le chemin est coupé, rien ne circule.',
    'فكّر في مضخّة ماء. تدفع الماء في الأنبوب ثم يعود الماء إليها. البطارية تفعل الشيء نفسه بالتيار في الأسلاك. إذا انقطع الطريق، لا يمرّ شيء.'],
  c: [
    ['Dans une pile alcaline, le zinc donne des électrons et le dioxyde de manganèse les reçoit. Cette réaction chimique crée la tension. Quand le zinc est consommé, la pile est vide.',
      'في البطارية القلوية، يعطي الزنك إلكترونات ويستقبلها ثاني أكسيد المنغنيز. هذا التفاعل الكيميائي يولّد الجهد. عندما ينفد الزنك، تفرغ البطارية.'],
    ['Hors de la pile, les électrons vont du − vers le +. Par convention, on dessine le courant dans l’autre sens : du + vers le −.',
      'خارج البطارية، تتحرّك الإلكترونات من − إلى +. لكننا اتّفقنا على رسم التيار في الاتجاه المعاكس: من + إلى −.'],
    ['Piles en série (bout à bout) : les tensions s’ajoutent. Piles en parallèle (côte à côte) : la tension reste la même et elles durent plus longtemps.',
      'بطاريات على التسلسل (واحدة بعد الأخرى): تُجمع الجهود. بطاريات على التفرّع (جنباً إلى جنب): يبقى الجهد نفسه وتدوم أكثر.']
  ],
  f: [
    ['U = n × 1,5 V', ['U : tension totale en volts. n : nombre de piles en série.', 'U: الجهد الكلّي بالفولت. n: عدد البطاريات على التسلسل.'], ['3 piles : {3 × 1,5 = 4,5 V}', '3 بطاريات: {3 × 1,5 = 4,5 V}']],
    [['t = capacité ÷ I', 't = السعة ÷ I'], ['t : durée en heures. Capacité en mAh, courant I en mA.', 't: المدّة بالساعات. السعة بـ mAh والتيار I بـ mA.'], ['Une pile de 2000 mAh qui donne 20 mA : {2000 ÷ 20 = 100 h}', 'بطارية 2000 mAh تعطي 20 mA: {2000 ÷ 20 = 100 h}']]
  ],
  b: [
    ['Lis les signes + et − au fond du boîtier.', 'اقرأ علامتي + و− في قاع العلبة.'],
    ['Pose chaque pile : le côté plat contre le ressort.', 'ضع كل بطارية: الطرف المسطّح على النابض.'],
    ['Relie le fil rouge au + du montage et le fil noir au −.', 'صل السلك الأحمر بـ + التركيب والسلك الأسود بـ −.'],
    ['Branche la pile en dernier, quand tout le reste est vérifié.', 'وصّل البطارية في الأخير، بعد التحقّق من كل شيء.']
  ],
  e: ['Ne relie jamais directement le + et le −. C’est un court-circuit : les piles et les fils chauffent fort et peuvent brûler les doigts.',
    'لا تصل أبداً + بـ − مباشرة. هذه دارة قصيرة: تسخن البطاريات والأسلاك كثيراً وقد تحرق الأصابع.'],
  t: ['Un bout a un petit bouton qui dépasse : c’est le +. L’autre bout est plat : c’est le −. Dans le boîtier, le ressort touche le −.',
    'في طرفٍ زر صغير بارز: هذا هو +. الطرف الآخر مسطّح: هذا هو −. في العلبة، النابض يلمس −.'],
  z: [
    [['Trois piles de 1,5 V en série donnent :', 'ثلاث بطاريات 1,5 V على التسلسل تعطي:'], ['1,5 V', '4,5 V', '3 V'], 1, ['En série, les tensions s’ajoutent : {1,5 + 1,5 + 1,5 = 4,5 V}.', 'على التسلسل تُجمع الجهود: {1,5 + 1,5 + 1,5 = 4,5 V}.']],
    [['Un fil relie le + et le − de la pile. Que se passe-t-il ?', 'سلك يصل + بـ − البطارية. ماذا يحدث؟'], [['La pile se recharge', 'تُشحن البطارية'], ['Rien du tout', 'لا شيء'], ['La pile et le fil chauffent', 'تسخن البطارية والسلك']], 2, ['Rien ne limite le courant : c’est un court-circuit.', 'لا شيء يحدّ من التيار: هذه دارة قصيرة.']]
  ],
  s: ['alk', 'aa', 'pol']
},

res: {
  q: ['Une résistance freine le courant. Elle protège les pièces fragiles, comme la LED.', 'المقاومة تكبح التيار. تحمي القطع الحسّاسة مثل LED.'],
  p: {
    a: ['patte 1', 'الساق 1', 'Les deux pattes sont pareilles : une résistance n’a pas de sens.', 'الساقان متشابهتان: ليس للمقاومة اتجاه.'],
    b: ['patte 2', 'الساق 2', 'Si tu la retournes, rien ne change.', 'إذا قلبتها لا يتغيّر شيء.']
  },
  h: ['Pense à un tuyau étroit : l’eau passe, mais moins vite. Plus la résistance est grande, moins il passe de courant. Sa valeur se mesure en ohms ({Ω}) et s’écrit avec des anneaux de couleur.',
    'فكّر في أنبوب ضيّق: يمرّ الماء لكن أبطأ. كلّما كبرت المقاومة قلّ التيار. تُقاس قيمتها بالأوم ({Ω}) وتُكتب بحلقات ملوّنة.'],
  c: [
    ['La loi d’Ohm relie trois grandeurs : la tension U en volts, le courant I en ampères et la résistance R en ohms.',
      'قانون أوم يربط بين ثلاثة مقادير: الجهد U بالفولت، والتيار I بالأمبير، والمقاومة R بالأوم.'],
    ['Dans la matière, les électrons se cognent aux atomes. Ces chocs freinent le courant et produisent de la chaleur : c’est l’effet Joule.',
      'داخل المادّة تصطدم الإلكترونات بالذرّات. هذه الصدمات تكبح التيار وتنتج حرارة: هذا هو تأثير جول.'],
    ['Pour lire les anneaux, place l’anneau doré à droite. Les deux premiers donnent deux chiffres. Le troisième donne le nombre de zéros. Le doré veut dire : valeur juste à 5 % près.',
      'لقراءة الحلقات ضع الحلقة الذهبية على اليمين واقرأ من اليسار. الحلقتان الأوليان تعطيان رقمين. الثالثة تعطي عدد الأصفار. الذهبية تعني أن القيمة دقيقة بنسبة 5 %.']
  ],
  f: [
    ['U = R × I', ['U en volts (V), R en ohms (Ω), I en ampères (A).', 'U بالفولت (V)، وR بالأوم (Ω)، وI بالأمبير (A).'], ['5 V sur 220 Ω : {I = 5 ÷ 220 = 0,023 A = 23 mA}', '5 V على 220 Ω: {I = 5 ÷ 220 = 0,023 A = 23 mA}']],
    ['P = U × I', ['P : puissance en watts (W). C’est la chaleur produite chaque seconde.', 'P: القدرة بالواط (W). هي الحرارة الناتجة كل ثانية.'], ['{5 × 0,023 = 0,11 W}. Une petite résistance de 0,25 W tient sans problème.', '{5 × 0,023 = 0,11 W}. مقاومة صغيرة 0,25 W تتحمّل ذلك.']]
  ],
  b: [
    ['Choisis la valeur : 220 Ω pour une LED sur 5 V, 10 kΩ pour un bouton.', 'اختر القيمة: 220 Ω لمصباح LED على 5 V، و10 kΩ لزر.'],
    ['Plie les deux pattes à angle droit.', 'اثنِ الساقين بزاوية قائمة.'],
    ['Place-la sur le chemin du courant, avant ou après la pièce à protéger.', 'ضعها في طريق التيار، قبل القطعة التي تحميها أو بعدها.'],
    ['Vérifie sa valeur au multimètre si les couleurs sont difficiles à voir.', 'تحقّق من قيمتها بجهاز القياس إذا كانت الألوان صعبة الرؤية.']
  ],
  e: ['Ne confonds pas rouge, rouge, marron (220 Ω) et rouge, rouge, orange (22 000 Ω). Avec la deuxième, la LED brille à peine.',
    'لا تخلط بين أحمر، أحمر، بنّي (220 Ω) وأحمر، أحمر، برتقالي (22 000 Ω). مع الثانية يكاد LED لا يضيء.'],
  t: ['Un petit corps un peu renflé aux deux bouts, avec un fil de chaque côté. Les couleurs ne se sentent pas au doigt : range chaque valeur dans un sachet avec une étiquette en relief, ou mesure-la avec un multimètre qui parle.',
    'جسم صغير منتفخ قليلاً في الطرفين، مع سلك من كل جهة. الألوان لا تُحسّ بالإصبع: ضع كل قيمة في كيس عليه بطاقة بارزة، أو قسها بجهاز قياس ناطق.'],
  z: [
    [['Rouge, rouge, marron : quelle valeur ?', 'أحمر، أحمر، بنّي: ما القيمة؟'], ['22 Ω', '220 Ω', '2200 Ω'], 1, ['Rouge = 2, rouge = 2, marron = un zéro : 220 Ω.', 'أحمر = 2، أحمر = 2، بنّي = صفر واحد: 220 Ω.']],
    [['On double la résistance. Le courant :', 'نضاعف المقاومة. التيار:'], [['double', 'يتضاعف'], ['ne change pas', 'لا يتغيّر'], ['est divisé par deux', 'يصبح نصفه']], 2, ['{I = U ÷ R}. Si R double, I devient deux fois plus petit.', '{I = U ÷ R}. إذا تضاعفت R صار I أصغر مرّتين.']]
  ],
  s: ['res', 'resc', 'ohm']
},

led: {
  q: ['Une LED est une petite lampe. Elle s’allume quand le courant la traverse dans le bon sens.', 'LED مصباح صغير. يشتعل عندما يعبره التيار في الاتجاه الصحيح.'],
  p: {
    a: ['anode (+)', 'المصعد (+)', 'La patte longue. Le courant entre par ici.', 'الساق الطويلة. يدخل التيار من هنا.'],
    k: ['cathode (−)', 'المهبط (−)', 'La patte courte, du côté plat du bord. Le courant sort par ici.', 'الساق القصيرة، من جهة الحافة المسطّحة. يخرج التيار من هنا.']
  },
  h: ['Pense à une porte qui s’ouvre dans un seul sens. De l’anode vers la cathode, le courant passe et la LED brille. Dans l’autre sens, la porte reste fermée et la LED reste éteinte. Il lui faut toujours une résistance : sans elle, trop de courant passe et la LED grille.',
    'فكّر في باب ينفتح في اتجاه واحد. من المصعد إلى المهبط يمرّ التيار ويضيء LED. في الاتجاه الآخر يبقى الباب مغلقاً ويبقى LED مطفأً. يحتاج دائماً إلى مقاومة: بدونها يمرّ تيار كبير ويحترق.'],
  c: [
    ['LED vient de l’anglais « light-emitting diode » : une diode qui donne de la lumière.', 'LED اختصار إنجليزي معناه «ديود باعث للضوء».'],
    ['Elle contient deux couches d’un semi-conducteur : N, riche en électrons, et P, pleine de places vides qu’on appelle des trous. À la jonction, un électron tombe dans un trou et rend son énergie sous forme d’un grain de lumière, le photon.',
      'يحتوي على طبقتين من نصف ناقل: N غنيّة بالإلكترونات، وP مليئة بأماكن فارغة نسمّيها الثقوب. عند الوصلة يسقط إلكترون في ثقب ويعطي طاقته على شكل حبّة ضوء اسمها الفوتون.'],
    ['La matière choisie fixe l’énergie du photon, donc la couleur. Un photon bleu a plus d’énergie qu’un photon rouge : une LED bleue demande donc une tension plus haute.',
      'المادّة المختارة تحدّد طاقة الفوتون، أي اللون. الفوتون الأزرق طاقته أكبر من الأحمر: لذلك يحتاج LED الأزرق إلى جهد أعلى.']
  ],
  f: [
    ['R = (U − ULED) ÷ I', ['U : tension de la pile. {ULED} : tension de la LED. I : courant voulu en ampères.', 'U: جهد البطارية. {ULED}: جهد LED. ‏I: التيار المطلوب بالأمبير.'], ['LED rouge sur 5 V, 15 mA : {(5 − 2) ÷ 0,015 = 200 Ω}. On prend la valeur juste au-dessus : 220 Ω.', 'LED أحمر على 5 V و15 mA: {(5 − 2) ÷ 0,015 = 200 Ω}. نأخذ القيمة الأكبر مباشرة: 220 Ω.']],
    ['E = h × c ÷ λ', ['E : énergie du photon. {λ} : longueur d’onde de la lumière. h et c sont deux constantes de la physique.', 'E: طاقة الفوتون. {λ}: طول موجة الضوء. ‏h وc ثابتان في الفيزياء.'], ['Rouge ({700 nm}) : {1,8 eV}. Violet ({400 nm}) : {3,1 eV}.', 'أحمر ({700 nm}): {1,8 eV}. بنفسجي ({400 nm}): {3,1 eV}.']]
  ],
  d: { h: [['Couleur', 'اللون'], ['Tension de la LED', 'جهد LED']], r: [[['rouge', 'أحمر'], '≈ 2,0 V'], [['jaune', 'أصفر'], '≈ 2,1 V'], [['verte', 'أخضر'], '≈ 2,2 V'], [['bleue', 'أزرق'], '≈ 3,2 V'], [['blanche', 'أبيض'], ['3 à 3,6 V', 'من 3 إلى 3,6 V']]] },
  b: [
    ['Repère la patte longue : c’est l’anode (+).', 'حدّد الساق الطويلة: هي المصعد (+).'],
    ['Relie le + de la pile à une résistance de 220 Ω.', 'صل + البطارية بمقاومة 220 Ω.'],
    ['Relie l’autre bout de la résistance à la patte longue.', 'صل الطرف الآخر للمقاومة بالساق الطويلة.'],
    ['Relie la patte courte au −.', 'صل الساق القصيرة بـ −.']
  ],
  e: ['Ne branche jamais une LED directement sur 5 V ou sur une pile de 9 V. Sans résistance, elle peut griller tout de suite.',
    'لا توصّل LED مباشرة بـ 5 V أو ببطارية 9 V. بدون مقاومة قد يحترق فوراً.'],
  t: ['La patte longue est le +. Passe le doigt autour du bord, en bas du dôme : un côté est plat, c’est celui du −.',
    'الساق الطويلة هي +. مرّر إصبعك حول الحافة أسفل القبّة: جهة منها مسطّحة، وهي جهة −.'],
  z: [
    [['Quelle patte va vers le + ?', 'أي ساق نصلها بـ +؟'], [['La longue, l’anode', 'الطويلة، المصعد'], ['La courte, la cathode', 'القصيرة، المهبط'], ['L’une ou l’autre', 'أي واحدة منهما']], 0, ['La patte longue est l’anode : le courant entre par elle.', 'الساق الطويلة هي المصعد: يدخل التيار منها.']],
    [['Une LED et sa résistance : la LED est à l’envers. Que vois-tu ?', 'LED مع مقاومته، لكنه مقلوب. ماذا ترى؟'], [['Elle brille moins', 'يضيء أقل'], ['Elle reste éteinte', 'يبقى مطفأً'], ['Elle change de couleur', 'يغيّر لونه']], 1, ['Le courant ne passe que de l’anode vers la cathode. Retourne la LED.', 'لا يمرّ التيار إلا من المصعد إلى المهبط. اقلب LED.']]
  ],
  s: ['led', 'pol', 'hled', 'pho']
},

rgb: {
  q: ['Trois LED dans une seule : une rouge, une verte et une bleue. En les mélangeant, tu fabriques d’autres couleurs.', 'ثلاثة مصابيح في واحد: أحمر وأخضر وأزرق. بخلطها تصنع ألواناً أخرى.'],
  p: {
    r: ['rouge (R)', 'أحمر (R)', 'Allume le rouge, avec sa résistance de 220 Ω.', 'يشعل الأحمر، مع مقاومته 220 Ω.'],
    k: ['commune (−)', 'المشترك (−)', 'La patte la plus longue. Les trois LED la partagent. Elle va au −.', 'الساق الأطول. تتقاسمها المصابيح الثلاثة. تذهب إلى −.'],
    g: ['vert (V)', 'أخضر (G)', 'Allume le vert, avec sa résistance de 220 Ω.', 'يشعل الأخضر، مع مقاومته 220 Ω.'],
    b: ['bleu (B)', 'أزرق (B)', 'Allume le bleu, avec sa résistance de 220 Ω.', 'يشعل الأزرق، مع مقاومته 220 Ω.']
  },
  h: ['Pense à trois lampes de poche de couleurs différentes sur le même mur. Rouge et vert ensemble donnent du jaune. Les trois ensemble donnent du blanc.',
    'فكّر في ثلاثة مصابيح يدوية بألوان مختلفة على الحائط نفسه. الأحمر والأخضر معاً يعطيان الأصفر. والثلاثة معاً تعطي الأبيض.'],
  c: [
    ['Notre œil a trois sortes de cellules pour les couleurs. Elles sont sensibles surtout au rouge, au vert ou au bleu. Le cerveau construit toutes les autres couleurs avec ces trois signaux.',
      'في عيننا ثلاثة أنواع من خلايا الألوان، حسّاسة خصوصاً للأحمر أو الأخضر أو الأزرق. يصنع الدماغ كل الألوان الأخرى من هذه الإشارات الثلاث.'],
    ['Ajouter des lumières s’appelle la synthèse additive. Les écrans de téléphone font la même chose avec des points minuscules.',
      'جمع الأضواء يسمّى التركيب الجمعي للألوان. شاشات الهواتف تفعل الشيء نفسه بنقاط صغيرة جداً.'],
    ['La carte règle chaque couleur avec des impulsions très rapides, le PWM. Le nombre va de 0 (éteint) à 255 (plein).',
      'تضبط البطاقة كل لون بنبضات سريعة جداً اسمها PWM. العدد من 0 (مطفأ) إلى 255 (كامل).']
  ],
  f: [['256 × 256 × 256 = 16 777 216', ['256 niveaux pour chaque couleur.', '256 مستوى لكل لون.'], ['Cela fait plus de 16 millions de couleurs possibles.', 'أي أكثر من 16 مليون لون ممكن.']]],
  d: { h: [['Lumières allumées', 'الأضواء المشتعلة'], ['Couleur vue', 'اللون الذي نراه']], r: [[['rouge + vert', 'أحمر + أخضر'], ['jaune', 'أصفر']], [['vert + bleu', 'أخضر + أزرق'], ['cyan', 'سماوي']], [['rouge + bleu', 'أحمر + أزرق'], ['magenta', 'أرجواني']], [['les trois', 'الثلاثة'], ['blanc', 'أبيض']]] },
  b: [
    ['Relie la patte la plus longue au − (GND).', 'صل الساق الأطول بـ − (GND).'],
    ['Mets une résistance de 220 Ω sur chacune des trois autres.', 'ضع مقاومة 220 Ω على كل ساق من الثلاث الأخرى.'],
    ['Relie ces résistances à trois broches PWM, par exemple 9, 10 et 11 sur l’Uno.', 'صل هذه المقاومات بثلاثة منافذ PWM، مثلاً 9 و10 و11 على Uno.']
  ],
  e: ['Une seule résistance sur la patte commune ne suffit pas : les couleurs se gênent. Mets-en une par couleur. Attention aussi au modèle « anode commune » : sa patte longue va au +.',
    'مقاومة واحدة على الساق المشتركة لا تكفي: تتزاحم الألوان. ضع واحدة لكل لون. وانتبه إلى نوع «المصعد المشترك»: ساقه الطويلة تذهب إلى +.'],
  t: ['Quatre pattes. La plus longue est la commune. D’un côté il y a une seule patte, la rouge. De l’autre il y en a deux : la verte, puis la bleue.',
    'أربع سيقان. الأطول هي المشتركة. من جهة ساق واحدة، هي الحمراء. ومن الجهة الأخرى ساقان: الخضراء ثم الزرقاء.'],
  z: [
    [['Rouge et vert allumés ensemble donnent :', 'الأحمر والأخضر معاً يعطيان:'], [['du jaune', 'الأصفر'], ['du marron', 'البنّي'], ['du blanc', 'الأبيض']], 0, ['On ajoute des lumières : rouge + vert = jaune.', 'نجمع الأضواء: أحمر + أخضر = أصفر.']],
    [['Combien de résistances faut-il ?', 'كم مقاومة نحتاج؟'], [['Une', 'واحدة'], ['Trois', 'ثلاث'], ['Aucune', 'ولا واحدة']], 1, ['Une par couleur, car chaque LED a sa propre tension.', 'واحدة لكل لون، لأن لكل مصباح جهده الخاص.']]
  ],
  s: ['led', 'pwm']
},

diode: {
  q: ['Une diode laisse passer le courant dans un seul sens. Elle protège les montages.', 'الديود يسمح للتيار بالمرور في اتجاه واحد فقط. يحمي التركيبات.'],
  p: {
    a: ['anode (+)', 'المصعد (+)', 'Le courant entre par ici.', 'يدخل التيار من هنا.'],
    k: ['cathode (−)', 'المهبط (−)', 'Le côté de l’anneau peint. Le courant sort par ici.', 'جهة الحلقة المرسومة. يخرج التيار من هنا.']
  },
  h: ['Pense à la valve d’une roue de vélo : l’air entre, il ne ressort pas. La diode fait pareil avec le courant.',
    'فكّر في صمّام عجلة الدرّاجة: يدخل الهواء ولا يخرج. الديود يفعل الشيء نفسه بالتيار، ولذلك نسمّيه أيضاً الصمّام الثنائي.'],
  c: [
    ['La diode est faite de deux couches de silicium. La couche N a des électrons en trop. La couche P a des places vides, les trous. Entre les deux se forme une barrière.',
      'يتكوّن الديود من طبقتين من السيليكون. الطبقة N فيها إلكترونات زائدة. والطبقة P فيها أماكن فارغة هي الثقوب. بينهما يتكوّن حاجز.'],
    ['Dans le bon sens, il faut environ {0,7 V} pour passer la barrière. Dans l’autre sens, la barrière s’élargit et le courant ne passe plus.',
      'في الاتجاه الصحيح نحتاج إلى حوالي {0,7 V} لعبور الحاجز. في الاتجاه الآخر يتّسع الحاجز ولا يمرّ التيار.'],
    ['Quand on coupe un moteur ou un relais, sa bobine crée un pic de tension qui peut détruire le transistor. Une diode en parallèle laisse ce courant tourner sans danger. On l’appelle diode de roue libre.',
      'عندما نقطع محرّكاً أو مرحّلاً، يولّد ملفّه قفزة جهد قد تتلف الترانزستور. ديود على التفرّع يترك هذا التيار يدور دون خطر. نسمّيه ديود الحماية.']
  ],
  f: [
    [['Usortie = Uentrée − 0,7 V', 'جهد الخرج = جهد الدخل − 0,7 V'], ['La diode garde environ 0,7 V pour elle.', 'يأخذ الديود حوالي 0,7 V لنفسه.'], ['{5 − 0,7 = 4,3 V}', '{5 − 0,7 = 4,3 V}']],
    ['P = 0,7 V × I', ['Chaleur produite par la diode, en watts.', 'الحرارة التي ينتجها الديود، بالواط.'], ['Avec 0,5 A : {0,7 × 0,5 = 0,35 W}', 'مع 0,5 A: {0,7 × 0,5 = 0,35 W}']]
  ],
  b: [
    ['Trouve l’anneau peint : c’est la cathode.', 'ابحث عن الحلقة المرسومة: هي المهبط.'],
    ['Contre une pile à l’envers : mets la diode sur le fil +, l’anneau du côté du montage.', 'للحماية من بطارية مقلوبة: ضع الديود على سلك +، والحلقة من جهة التركيب.'],
    ['Sur un moteur : mets-la en parallèle, l’anneau du côté du +.', 'مع محرّك: ضعه على التفرّع، والحلقة من جهة +.']
  ],
  e: ['Ne branche pas une diode seule entre le + et le −. Dans le bon sens, rien ne limite le courant : elle chauffe et grille.',
    'لا توصّل ديوداً وحده بين + و−. في الاتجاه الصحيح لا شيء يحدّ من التيار: يسخن ويحترق.'],
  t: ['Un petit cylindre lisse avec un fil à chaque bout. L’anneau peint ne se sent presque pas : colle un petit repère en relief de ce côté avant de l’utiliser.',
    'أسطوانة صغيرة ملساء مع سلك في كل طرف. الحلقة المرسومة لا تكاد تُحسّ: ألصق علامة بارزة صغيرة من جهتها قبل الاستعمال.'],
  z: [
    [['L’anneau peint montre :', 'الحلقة المرسومة تدلّ على:'], [['l’anode', 'المصعد'], ['la cathode', 'المهبط'], ['la valeur', 'القيمة']], 1, ['L’anneau est comme la barre du symbole : c’est la cathode.', 'الحلقة مثل خطّ الرمز: هي المهبط.']],
    [['Pourquoi mettre une diode à côté d’un moteur ?', 'لماذا نضع ديوداً بجانب المحرّك؟'], [['Pour qu’il tourne plus vite', 'ليدور أسرع'], ['Pour l’arrêter', 'لإيقافه'], ['Pour absorber le pic de tension quand on le coupe', 'لامتصاص قفزة الجهد عند قطعه']], 2, ['La bobine crée un pic de tension à la coupure. La diode protège le transistor.', 'يولّد الملفّ قفزة جهد عند القطع. الديود يحمي الترانزستور.']]
  ],
  s: ['dio', 'pol', 'fly']
},

cap: {
  q: ['Un condensateur garde une petite réserve d’électricité. Il se remplit, puis il la rend.', 'المكثّف يحفظ مخزوناً صغيراً من الكهرباء. يمتلئ ثم يعيدها.'],
  p: {
    a: ['patte longue (+)', 'الساق الطويلة (+)', 'Va du côté du +.', 'نصلها من جهة +.'],
    b: ['patte courte (−)', 'الساق القصيرة (−)', 'Va du côté du −. La bande claire sur le corps montre ce côté.', 'نصلها من جهة −. الشريط الفاتح على الجسم يدلّ على هذه الجهة.']
  },
  h: ['Pense à un seau sous un robinet. Il se remplit, et tu peux le vider plus tard, même si le robinet est fermé. Le condensateur se remplit vite au début, puis de plus en plus lentement.',
    'فكّر في دلو تحت حنفية. يمتلئ، ويمكنك إفراغه لاحقاً حتى لو أُغلقت الحنفية. يمتلئ المكثّف بسرعة في البداية ثم أبطأ فأبطأ.'],
  c: [
    ['Il contient deux plaques de métal séparées par un isolant. Le courant ne traverse pas l’isolant : les charges s’entassent sur les plaques. L’une devient +, l’autre −.',
      'يحتوي على صفيحتين من المعدن يفصل بينهما عازل. لا يعبر التيار العازل: تتجمّع الشحنات على الصفيحتين. تصبح واحدة + والأخرى −.'],
    ['Sa capacité C se mesure en farads (F). Un farad est énorme : on utilise surtout le microfarad, {1 µF = 0,000 001 F}.',
      'تُقاس سعته C بالفاراد (F). الفاراد كبير جداً: نستعمل غالباً الميكروفاراد، {1 µF = 0,000 001 F}.'],
    ['À travers une résistance, il est rempli à 63 % après un temps {τ = R × C}. Après 5 fois ce temps, il est presque plein (99 %).',
      'عبر مقاومة، يمتلئ بنسبة 63 % بعد زمن {τ = R × C}. وبعد 5 أضعاف هذا الزمن يكون شبه ممتلئ (99 %).']
  ],
  f: [
    ['Q = C × U', ['Q : charge en coulombs. C : capacité en farads. U : tension en volts.', 'Q: الشحنة بالكولوم. C: السعة بالفاراد. U: الجهد بالفولت.'], ['100 µF sous 9 V : {0,0001 × 9 = 0,0009 C}', '100 µF تحت 9 V: {0,0001 × 9 = 0,0009 C}']],
    ['τ = R × C', ['{τ} se lit « tau » : c’est la constante de temps, en secondes.', '{τ} تُقرأ «تاو»: هي ثابت الزمن بالثواني.'], ['10 kΩ et 100 µF : {10 000 × 0,0001 = 1 s}. Il est plein après 5 s.', '10 kΩ و100 µF: {10 000 × 0,0001 = 1 s}. يمتلئ بعد 5 ثوانٍ.']],
    ['E = ½ × C × U²', ['E : énergie gardée, en joules.', 'E: الطاقة المخزونة بالجول.'], ['{½ × 0,0001 × 9 × 9 = 0,004 J}', '{½ × 0,0001 × 9 × 9 = 0,004 J}']]
  ],
  b: [
    ['Repère la bande claire : c’est le côté −.', 'حدّد الشريط الفاتح: هو جهة −.'],
    ['Lis la tension écrite sur le corps (16 V, 25 V…). Elle doit dépasser celle de la pile.', 'اقرأ الجهد المكتوب على الجسم (16 V أو 25 V…). يجب أن يكون أكبر من جهد البطارية.'],
    ['Mets la patte longue vers le + et la courte vers le −.', 'ضع الساق الطويلة نحو + والقصيرة نحو −.'],
    ['Avant de le ranger, vide-le : relie ses pattes par une résistance de 1 kΩ quelques secondes.', 'قبل تخزينه أفرغه: صل ساقيه بمقاومة 1 kΩ بضع ثوانٍ.']
  ],
  e: ['Un condensateur électrolytique monté à l’envers gonfle et peut éclater. Vérifie la bande avant de mettre la pile. Les petits condensateurs céramiques, eux, n’ont pas de sens.',
    'المكثّف الكهرليتي المقلوب ينتفخ وقد ينفجر. تحقّق من الشريط قبل وضع البطارية. أما المكثّفات الخزفية الصغيرة فليس لها اتجاه.'],
  t: ['Un petit tonneau lisse avec deux pattes du même côté. La patte longue est le +. Sur les gros modèles, le dessus porte une croix gravée : c’est là qu’il s’ouvre s’il gonfle.',
    'برميل صغير أملس بساقين من الجهة نفسها. الساق الطويلة هي +. في الأحجام الكبيرة يحمل السطح العلوي صليباً محفوراً: ينفتح من هناك إذا انتفخ.'],
  z: [
    [['Avec 10 kΩ et 100 µF, la constante de temps vaut :', 'مع 10 kΩ و100 µF، ثابت الزمن يساوي:'], ['0,1 s', '1 s', '10 s'], 1, ['{10 000 × 0,0001 = 1 s}', '{10 000 × 0,0001 = 1 s}']],
    [['La bande claire sur le corps montre :', 'الشريط الفاتح على الجسم يدلّ على:'], [['le côté −', 'جهة −'], ['le côté +', 'جهة +'], ['la tension maximale', 'الجهد الأقصى']], 0, ['La bande est du côté de la patte courte, le −.', 'الشريط من جهة الساق القصيرة، أي −.']]
  ],
  s: ['cap', 'capp', 'osc', 'orc']
},

npn: {
  q: ['Un transistor est un interrupteur sans pièce qui bouge. Un petit courant commande un grand courant.', 'الترانزستور قاطع بلا أجزاء متحرّكة. تيار صغير يتحكّم في تيار كبير.'],
  p: {
    e: ['émetteur (E)', 'الباعث (E)', 'Le courant sort par ici, vers le −.', 'يخرج التيار من هنا نحو −.'],
    b: ['base (B)', 'القاعدة (B)', 'La commande. Un petit courant ici ouvre le passage.', 'التحكّم. تيار صغير هنا يفتح الممرّ.'],
    c: ['collecteur (C)', 'المجمّع (C)', 'Le grand courant entre par ici.', 'يدخل التيار الكبير من هنا.']
  },
  h: ['Pense à un robinet. La base est la poignée : tu la tournes un peu et beaucoup d’eau coule du collecteur vers l’émetteur. Poignée fermée, rien ne passe.',
    'فكّر في حنفية. القاعدة هي المقبض: تديره قليلاً فيجري ماء كثير من المجمّع إلى الباعث. إذا كان المقبض مغلقاً لا يمرّ شيء.'],
  c: [
    ['Un transistor NPN est un sandwich de trois couches de silicium : N, P, N. La couche du milieu, la base, est très fine.',
      'ترانزستور NPN مثل شطيرة من ثلاث طبقات سيليكون: N ثم P ثم N. الطبقة الوسطى، وهي القاعدة، رقيقة جداً.'],
    ['Quand la base est à environ {0,7 V} au-dessus de l’émetteur, les électrons quittent l’émetteur. Presque tous traversent la base et arrivent au collecteur. Quelques-uns sortent par la base : c’est le petit courant de commande.',
      'عندما يكون جهد القاعدة أعلى من الباعث بحوالي {0,7 V}، تغادر الإلكترونات الباعث. تعبر كلها تقريباً القاعدة وتصل إلى المجمّع. ويخرج القليل من القاعدة: هذا هو تيار التحكّم الصغير.'],
    ['Le rapport entre les deux courants est le gain, {β}. Il vaut souvent entre 50 et 200. Quand la base reçoit assez de courant, le transistor est ouvert en grand : on dit qu’il est saturé.',
      'النسبة بين التيارين هي الكسب {β}. تكون غالباً بين 50 و200. عندما تتلقّى القاعدة تياراً كافياً ينفتح الترانزستور بالكامل: نقول إنه مشبع.'],
    ['Sur le symbole, la flèche est toujours sur l’émetteur. Elle sort pour un NPN, elle entre pour un PNP.',
      'في الرمز يكون السهم دائماً على الباعث. يخرج في NPN ويدخل في PNP.']
  ],
  f: [
    ['IC = β × IB', ['{IC} : courant du collecteur. {IB} : courant de la base. {β} : gain.', '{IC}: تيار المجمّع. {IB}: تيار القاعدة. {β}: الكسب.'], ['Avec {β = 100} et 1 mA à la base : {100 × 1 = 100 mA}', 'مع {β = 100} و1 mA في القاعدة: {100 × 1 = 100 mA}']],
    ['RB = (U − 0,7) ÷ IB', ['{RB} : résistance de base. U : tension de la broche.', '{RB}: مقاومة القاعدة. U: جهد المنفذ.'], ['{(5 − 0,7) ÷ 0,0043 = 1000 Ω}', '{(5 − 0,7) ÷ 0,0043 = 1000 Ω}']]
  ],
  b: [
    ['Cherche l’ordre des pattes sur la notice : il change d’un modèle à l’autre.', 'ابحث عن ترتيب السيقان في النشرة: يتغيّر من نوع إلى آخر.'],
    ['Relie l’émetteur au − (GND).', 'صل الباعث بـ − (GND).'],
    ['Mets la lampe ou le moteur entre le + et le collecteur.', 'ضع المصباح أو المحرّك بين + والمجمّع.'],
    ['Relie la broche de la carte à la base par une résistance de 1 kΩ.', 'صل منفذ البطاقة بالقاعدة عبر مقاومة 1 kΩ.'],
    ['Avec un moteur, ajoute une diode en parallèle.', 'مع محرّك أضف ديوداً على التفرّع.']
  ],
  e: ['Ne relie jamais la base directement au +. Sans résistance, le transistor grille.',
    'لا تصل القاعدة أبداً بـ + مباشرة. بدون مقاومة يحترق الترانزستور.'],
  t: ['Une demi-lune en plastique avec trois pattes. Mets la face plate vers toi, les pattes en bas, et compte de gauche à droite : 1, 2, 3. Sur le BC547 des montages du Hub, c’est collecteur, base, émetteur. Sur un PN2222A, c’est l’ordre contraire.',
    'نصف قمر من البلاستيك بثلاث سيقان. ضع الوجه المسطّح نحوك والسيقان إلى الأسفل، وعُدّ من اليسار إلى اليمين: 1، 2، 3. في BC547 المستعمل في تركيبات Hub الترتيب هو المجمّع ثم القاعدة ثم الباعث. وفي PN2222A الترتيب معكوس.'],
  z: [
    [['Dans l’image du robinet, la base est :', 'في مثال الحنفية، القاعدة هي:'], [['le tuyau', 'الأنبوب'], ['la poignée', 'المقبض'], ['l’eau', 'الماء']], 1, ['On commande avec la base, comme avec une poignée.', 'نتحكّم بالقاعدة كما نتحكّم بالمقبض.']],
    [['Gain 100, courant de base 2 mA. Le courant du collecteur vaut :', 'الكسب 100 وتيار القاعدة 2 mA. تيار المجمّع يساوي:'], ['50 mA', '102 mA', '200 mA'], 2, ['{IC = β × IB = 100 × 2 = 200 mA}', '{IC = β × IB = 100 × 2 = 200 mA}']]
  ],
  s: ['tr', 'pn2', 'bjt']
},

button: {
  q: ['Un bouton ferme le circuit tant que tu appuies. Quand tu relâches, il l’ouvre.', 'الزر يغلق الدارة ما دمت تضغط. عندما تتركه يفتحها.'],
  p: {
    a: ['contact 1', 'التماس 1', 'Deux pattes déjà reliées entre elles, sous le bouton.', 'ساقان موصولتان ببعضهما أصلاً تحت الزر.'],
    b: ['contact 2', 'التماس 2', 'Les deux autres pattes. Elles touchent le contact 1 seulement quand tu appuies.', 'الساقان الأخريان. تلمسان التماس 1 فقط عندما تضغط.']
  },
  h: ['Pense à une sonnette : elle sonne tant que ton doigt appuie. Dedans, une petite lame de métal touche les deux contacts. Elle remonte toute seule quand tu relâches.',
    'فكّر في جرس الباب: يرنّ ما دام إصبعك يضغط. في الداخل صفيحة معدنية صغيرة تلمس التماسين. ترتفع وحدها عندما تترك الزر.'],
  c: [
    ['Circuit fermé : le courant a un chemin complet et il passe. Circuit ouvert : le chemin est coupé. Le bouton passe de l’un à l’autre.',
      'دارة مغلقة: للتيار طريق كامل فيمرّ. دارة مفتوحة: الطريق مقطوع. الزر ينقلنا من واحدة إلى الأخرى.'],
    ['Une broche reliée à rien capte les parasites et lit au hasard. Une résistance de 10 kΩ vers le − la garde à 0 quand le bouton est relâché. On l’appelle résistance de rappel.',
      'المنفذ غير الموصول بشيء يلتقط التشويش ويقرأ قيماً عشوائية. مقاومة 10 kΩ نحو − تبقيه على 0 عندما يكون الزر حرّاً. نسمّيها مقاومة السحب.'],
    ['La lame rebondit pendant quelques millisecondes. La carte peut croire à plusieurs appuis. Le programme attend un peu avant de relire : c’est l’anti-rebond.',
      'ترتدّ الصفيحة لبضع ميلي ثوانٍ. قد تظنّ البطاقة أنها ضغطات كثيرة. ينتظر البرنامج قليلاً قبل القراءة من جديد: هذا هو منع الارتداد.']
  ],
  f: [['I = U ÷ R', ['Courant dans la résistance de rappel quand on appuie.', 'التيار في مقاومة السحب عندما نضغط.'], ['{5 ÷ 10 000 = 0,0005 A = 0,5 mA}. C’est très peu.', '{5 ÷ 10 000 = 0,0005 A = 0,5 mA}. هذا قليل جداً.']]],
  b: [
    ['Pose le bouton à cheval sur la rainure de la plaque d’essai.', 'ضع الزر فوق أخدود لوحة التجارب.'],
    ['Choisis deux pattes en diagonale : elles ne sont jamais reliées d’avance.', 'اختر ساقين متقابلتين قطرياً: لا تكونان موصولتين مسبقاً أبداً.'],
    ['Relie l’une au 5 V, l’autre à la broche de la carte.', 'صل واحدة بـ 5 V والأخرى بمنفذ البطاقة.'],
    ['Ajoute 10 kΩ entre cette broche et GND. Appuyé : HIGH.', 'أضف 10 kΩ بين هذا المنفذ وGND. عند الضغط: HIGH.'],
    ['Plus simple : INPUT_PULLUP et le bouton entre la broche et GND. Appuyé : LOW.', 'أبسط: INPUT_PULLUP والزر بين المنفذ وGND. عند الضغط: LOW.']
  ],
  e: ['Si tu prends deux pattes déjà reliées, le bouton semble appuyé tout le temps. Prends-les en diagonale.',
    'إذا أخذت ساقين موصولتين أصلاً، يبدو الزر مضغوطاً طوال الوقت. خذهما قطرياً.'],
  t: ['Un petit carré avec un rond au milieu qui s’enfonce et fait « clic ». Quatre pattes, deux de chaque côté.',
    'مربّع صغير في وسطه دائرة تنخفض وتصدر صوت «كليك». أربع سيقان، اثنتان من كل جهة.'],
  z: [
    [['Tu relâches le bouton. Le circuit est :', 'تترك الزر. الدارة تكون:'], [['fermé', 'مغلقة'], ['ouvert', 'مفتوحة'], ['en court-circuit', 'قصيرة']], 1, ['La lame remonte, le chemin est coupé.', 'ترتفع الصفيحة وينقطع الطريق.']],
    [['À quoi sert la résistance de 10 kΩ ?', 'ما فائدة المقاومة 10 kΩ؟'], [['À garder la broche à 0 quand on n’appuie pas', 'لإبقاء المنفذ على 0 عندما لا نضغط'], ['À allumer une LED', 'لإشعال LED'], ['À rendre le bouton plus dur', 'لجعل الزر أصعب']], 0, ['Sans elle, la broche lit au hasard.', 'بدونها يقرأ المنفذ قيماً عشوائية.']]
  ],
  s: ['btn', 'deb', 'sw']
},

switch: {
  q: ['Un interrupteur reste dans la position où tu le mets : ouvert ou fermé.', 'القاطع يبقى في الوضع الذي تختاره: مفتوح أو مغلق.'],
  p: {
    a: ['borne 1', 'الطرف 1', 'Le courant arrive par ici. Les deux bornes sont pareilles.', 'يصل التيار من هنا. الطرفان متشابهان.'],
    b: ['borne 2', 'الطرف 2', 'Le courant repart vers le montage quand il est fermé.', 'ينطلق التيار نحو التركيب عندما يكون مغلقاً.']
  },
  h: ['Pense à l’interrupteur de ta chambre : tu appuies une fois et la lampe reste allumée. Le bouton oublie ton doigt, l’interrupteur garde sa position.',
    'فكّر في قاطع غرفتك: تضغط مرّة واحدة ويبقى المصباح مشتعلاً. الزر ينسى إصبعك، أما القاطع فيحفظ وضعه.'],
  c: [
    ['Fermé, les deux lames se touchent : la résistance est presque nulle et le courant passe. Ouvert, l’air entre les lames bloque le courant.',
      'عندما يكون مغلقاً تتلامس الصفيحتان: المقاومة شبه معدومة ويمرّ التيار. عندما يكون مفتوحاً يمنع الهواء بينهما مرور التيار.'],
    ['On le place en série, sur le chemin du courant. Il coupe alors tout le circuit.',
      'نضعه على التسلسل، في طريق التيار. عندها يقطع الدارة كلها.'],
    ['Deux interrupteurs en série font un ET : il faut fermer les deux. Deux interrupteurs en parallèle font un OU : un seul suffit.',
      'قاطعان على التسلسل يعطيان «و»: يجب إغلاق الاثنين. قاطعان على التفرّع يعطيان «أو»: واحد يكفي.']
  ],
  d: { h: [['Position', 'الوضع'], ['Résistance', 'المقاومة'], ['Courant', 'التيار']], r: [[['fermé', 'مغلق'], '≈ 0 Ω', ['passe', 'يمرّ']], [['ouvert', 'مفتوح'], ['infinie', 'لا نهائية'], ['nul', 'معدوم']]] },
  b: [
    ['Coupe la pile avant de brancher.', 'افصل البطارية قبل التوصيل.'],
    ['Mets l’interrupteur sur le fil +, entre la pile et le montage.', 'ضع القاطع على سلك +، بين البطارية والتركيب.'],
    ['Ferme-le en dernier et regarde si tout s’allume.', 'أغلقه في الأخير وانظر هل يشتغل كل شيء.']
  ],
  e: ['Un interrupteur relié entre le + et le − fait un court-circuit dès que tu le fermes. Il faut toujours une pièce sur le chemin.',
    'قاطع موصول بين + و− يصنع دارة قصيرة بمجرّد إغلاقه. يجب أن تكون دائماً قطعة في الطريق.'],
  t: ['Un petit levier qui bascule ou qui glisse. Tu sens un cran, et il reste en place de chaque côté.',
    'ذراع صغيرة تميل أو تنزلق. تحسّ بنقرة، وتبقى في مكانها من كل جهة.'],
  z: [
    [['Quelle est la différence avec un bouton ?', 'ما الفرق بينه وبين الزر؟'], [['Il garde sa position', 'يحفظ وضعه'], ['Il donne plus de courant', 'يعطي تياراً أكبر'], ['Il a une couleur', 'له لون']], 0, ['Le bouton s’ouvre dès qu’on le lâche. L’interrupteur reste.', 'الزر ينفتح عندما نتركه. القاطع يبقى.']],
    [['Deux interrupteurs en série. La lampe s’allume quand :', 'قاطعان على التسلسل. يشتعل المصباح عندما:'], [['un seul est fermé', 'يكون واحد مغلقاً'], ['les deux sont ouverts', 'يكون الاثنان مفتوحين'], ['les deux sont fermés', 'يكون الاثنان مغلقين']], 2, ['En série, un seul interrupteur ouvert coupe le chemin.', 'على التسلسل، قاطع واحد مفتوح يقطع الطريق.']]
  ],
  s: ['sw']
},

pot: {
  q: ['Un potentiomètre est une résistance que tu règles en tournant un bouton.', 'مقاومة تضبطها بإدارة زر.'],
  p: {
    a: ['extrémité 1', 'الطرف 1', 'Relie-la au + (5 V).', 'صله بـ + (5 V).'],
    w: ['curseur', 'المنزلق', 'La patte du milieu. Sa tension suit la position du bouton.', 'الساق الوسطى. جهدها يتبع وضع الزر.'],
    b: ['extrémité 2', 'الطرف 2', 'Relie-la au − (GND).', 'صله بـ − (GND).']
  },
  h: ['Pense au bouton de volume d’une radio. Dedans, un contact glisse sur une piste qui résiste. En tournant, tu choisis où il se pose entre le + et le −.',
    'فكّر في زر الصوت في الراديو. في الداخل تماسّ ينزلق على مسار مقاوم. عندما تدير الزر تختار مكانه بين + و−.'],
  c: [
    ['La piste entière a une valeur fixe, par exemple 10 kΩ. Le curseur la partage en deux morceaux, {R1} et {R2}. Leur somme reste 10 kΩ.',
      'للمسار كله قيمة ثابتة، مثلاً 10 kΩ. يقسمه المنزلق إلى جزأين، {R1} و{R2}. ويبقى مجموعهما 10 kΩ.'],
    ['C’est un diviseur de tension : la sortie prend une part de la tension, selon la place du curseur.',
      'هذا مقسّم جهد: يأخذ الخرج جزءاً من الجهد حسب مكان المنزلق.'],
    ['La carte lit cette tension et la change en nombre. Sur l’Uno, ce nombre va de 0 à 1023.',
      'تقرأ البطاقة هذا الجهد وتحوّله إلى عدد. على Uno يكون العدد من 0 إلى 1023.']
  ],
  f: [
    ['Us = U × R2 ÷ (R1 + R2)', ['{Us} : tension du curseur. {R2} : morceau entre le curseur et le −.', '{Us}: جهد المنزلق. {R2}: الجزء بين المنزلق و−.'], ['Curseur au milieu : {5 × 5 ÷ 10 = 2,5 V}', 'المنزلق في الوسط: {5 × 5 ÷ 10 = 2,5 V}']],
    [['nombre = Us ÷ 5 × 1023', 'العدد = Us ÷ 5 × 1023'], ['Ce que donne {analogRead()} sur une carte 5 V.', 'ما تعطيه {analogRead()} على بطاقة 5 V.'], ['{2,5 ÷ 5 × 1023 = 511}', '{2,5 ÷ 5 × 1023 = 511}']]
  ],
  b: [
    ['Relie une extrémité au 5 V.', 'صل طرفاً بـ 5 V.'],
    ['Relie l’autre extrémité à GND.', 'صل الطرف الآخر بـ GND.'],
    ['Relie le curseur à une entrée analogique, par exemple A0.', 'صل المنزلق بمدخل تماثلي، مثلاً A0.'],
    ['Si le réglage marche à l’envers, échange les deux extrémités.', 'إذا عمل الضبط بالعكس، بدّل بين الطرفين.']
  ],
  e: ['Ne fais pas passer le courant d’un moteur dans un potentiomètre : la piste brûle. Il donne une consigne, le transistor fait le travail.',
    'لا تمرّر تيار محرّك في مقاومة متغيّرة: يحترق المسار. هي تعطي أمراً، والترانزستور يقوم بالعمل.'],
  t: ['Un bouton rond qui tourne et s’arrête aux deux bouts, un peu moins d’un tour. Trois pattes alignées : celle du milieu est le curseur.',
    'زر مستدير يدور ويتوقّف في الطرفين، أقلّ من دورة كاملة بقليل. ثلاث سيقان على خطّ واحد: الوسطى هي المنزلق.'],
  z: [
    [['Bouton au milieu, 5 V en haut. Le curseur donne :', 'الزر في الوسط و5 V في الأعلى. المنزلق يعطي:'], ['0 V', '2,5 V', '5 V'], 1, ['La moitié de la piste donne la moitié de la tension.', 'نصف المسار يعطي نصف الجهد.']],
    [['Quelle patte va à l’entrée analogique ?', 'أي ساق نصلها بالمدخل التماثلي؟'], [['Celle du milieu', 'الوسطى'], ['Celle de gauche', 'اليسرى'], ['Celle de droite', 'اليمنى']], 0, ['Le curseur est la seule patte dont la tension change.', 'المنزلق هو الساق الوحيدة التي يتغيّر جهدها.']]
  ],
  s: ['div', 'ohm']
},

ldr: {
  q: ['Une photorésistance sent la lumière. Plus il fait clair, plus sa résistance est petite.', 'المقاومة الضوئية تحسّ بالضوء. كلّما زاد الضوء صغرت مقاومتها.'],
  p: {
    a: ['patte 1', 'الساق 1', 'Les deux pattes sont pareilles : elle n’a pas de sens.', 'الساقان متشابهتان: ليس لها اتجاه.'],
    b: ['patte 2', 'الساق 2', 'Va vers la résistance fixe et vers l’entrée analogique.', 'تذهب نحو المقاومة الثابتة والمدخل التماثلي.']
  },
  h: ['Pense à un rideau. Dans le noir, il est fermé et presque rien ne passe. En plein jour, il s’ouvre et le courant passe bien.',
    'فكّر في ستارة. في الظلام تكون مغلقة ولا يمرّ شيء تقريباً. في وضح النهار تنفتح ويمرّ التيار جيداً.'],
  c: [
    ['Elle est faite de sulfure de cadmium, un semi-conducteur. Dans le noir, ses électrons restent accrochés aux atomes.',
      'مصنوعة من كبريتيد الكادميوم، وهو نصف ناقل. في الظلام تبقى إلكتروناته مرتبطة بالذرّات.'],
    ['Un photon assez énergique libère un électron. Plus il y a de lumière, plus il y a d’électrons libres, et la résistance baisse. Ce phénomène s’appelle la photoconductivité.',
      'الفوتون ذو الطاقة الكافية يحرّر إلكتروناً. كلّما زاد الضوء زادت الإلكترونات الحرّة وانخفضت المقاومة. تسمّى هذه الظاهرة الناقلية الضوئية.'],
    ['La carte mesure des volts et ne sait pas mesurer des ohms. On ajoute donc une résistance fixe de 10 kΩ pour former un diviseur de tension.',
      'تقيس البطاقة الفولت ولا تعرف قياس الأوم. لذلك نضيف مقاومة ثابتة 10 kΩ لنصنع مقسّم جهد.']
  ],
  f: [['Us = U × 10 ÷ (R + 10)', ['R : photorésistance en kΩ, reliée au +. 10 : résistance fixe en kΩ, reliée au −.', 'R: المقاومة الضوئية بـ kΩ، موصولة بـ +. و10: المقاومة الثابتة بـ kΩ، موصولة بـ −.'], ['Lumière faible, 10 kΩ : {5 × 10 ÷ 20 = 2,5 V}. Noir, 200 kΩ : {0,24 V}.', 'ضوء ضعيف، 10 kΩ: {5 × 10 ÷ 20 = 2,5 V}. ظلام، 200 kΩ: {0,24 V}.']]],
  d: { h: [['Lumière', 'الضوء'], ['Résistance', 'المقاومة']], r: [[['noir', 'ظلام'], '≈ 200 kΩ'], [['faible', 'ضعيف'], '≈ 10 kΩ'], [['très forte', 'قوي جداً'], '≈ 1 kΩ']] },
  b: [
    ['Relie une patte au 5 V.', 'صل ساقاً بـ 5 V.'],
    ['Relie l’autre patte à A0.', 'صل الساق الأخرى بـ A0.'],
    ['Mets une résistance de 10 kΩ entre A0 et GND.', 'ضع مقاومة 10 kΩ بين A0 وGND.'],
    ['Lis A0 : le nombre monte avec la lumière.', 'اقرأ A0: يرتفع العدد مع الضوء.']
  ],
  e: ['Sans la résistance fixe, la mesure reste bloquée au maximum. Autre point : la pièce contient du cadmium, alors ne la casse pas et ne la jette pas à la poubelle.',
    'بدون المقاومة الثابتة يبقى القياس عند القيمة القصوى. وانتبه: تحتوي القطعة على الكادميوم، فلا تكسرها ولا ترمِها في القمامة.'],
  t: ['Un petit disque plat et lisse, avec deux pattes du même côté. Couvre-le avec le doigt : la valeur lue baisse, et tu peux la faire sonner avec un buzzer.',
    'قرص صغير مسطّح أملس بساقين من الجهة نفسها. غطّه بإصبعك: تنخفض القيمة المقروءة، ويمكنك جعلها صوتاً بطنّان.'],
  z: [
    [['La lumière augmente. La résistance :', 'يزيد الضوء. المقاومة:'], [['augmente', 'تزيد'], ['baisse', 'تنخفض'], ['ne change pas', 'لا تتغيّر']], 1, ['La lumière libère des électrons : le courant passe mieux.', 'يحرّر الضوء إلكترونات: يمرّ التيار أحسن.']],
    [['Pourquoi ajouter une résistance de 10 kΩ ?', 'لماذا نضيف مقاومة 10 kΩ؟'], [['Pour changer des ohms en volts', 'لتحويل الأوم إلى فولت'], ['Pour protéger la lumière', 'لحماية الضوء'], ['Pour aller plus vite', 'للسرعة']], 0, ['Les deux résistances forment un diviseur de tension que la carte peut lire.', 'تصنع المقاومتان مقسّم جهد تستطيع البطاقة قراءته.']]
  ],
  s: ['ldr', 'ldr2', 'div']
},

motor: {
  q: ['Un moteur change l’électricité en rotation. Plus la tension monte, plus il tourne vite.', 'المحرّك يحوّل الكهرباء إلى دوران. كلّما زاد الجهد دار أسرع.'],
  p: {
    '+': ['borne 1', 'الطرف 1', 'Au +, le moteur tourne dans un sens.', 'مع + يدور المحرّك في اتجاه.'],
    '-': ['borne 2', 'الطرف 2', 'Si tu échanges les deux fils, il tourne dans l’autre sens.', 'إذا بدّلت بين السلكين دار في الاتجاه الآخر.']
  },
  h: ['Dedans, une bobine de fil tourne entre deux aimants. Le courant change la bobine en aimant. Les aimants se repoussent et s’attirent, et l’axe tourne.',
    'في الداخل ملفّ من السلك يدور بين مغناطيسين. يحوّل التيار الملفّ إلى مغناطيس. تتنافر المغانط وتتجاذب فيدور المحور.'],
  c: [
    ['Un fil parcouru par un courant, placé près d’un aimant, reçoit une force : la force de Laplace. Elle pousse les deux côtés de la bobine en sens opposé, alors la bobine tourne.',
      'السلك الذي يمرّ فيه تيار قرب مغناطيس يتلقّى قوّة: قوّة لابلاس. تدفع جانبي الملفّ في اتجاهين متعاكسين فيدور.'],
    ['Une pièce appelée collecteur inverse le courant à chaque demi-tour. Sans elle, la bobine s’arrêterait face à l’aimant.',
      'قطعة اسمها المبدّل تعكس التيار كل نصف دورة. بدونها يتوقّف الملفّ أمام المغناطيس.'],
    ['En tournant, le moteur fabrique lui-même une tension qui s’oppose à la pile. Elle limite le courant. Au démarrage ou quand l’axe est bloqué, cette tension est nulle : c’est là que le courant est le plus fort.',
      'أثناء الدوران يولّد المحرّك نفسه جهداً معاكساً للبطارية. هذا الجهد يحدّ من التيار. عند الانطلاق أو عندما يكون المحور محصوراً يكون معدوماً: عندها يكون التيار في أقصاه.']
  ],
  f: [['F = n × B × I × L', ['F : force en newtons. n : tours de fil. B : champ de l’aimant en teslas. I : courant. L : longueur du fil en mètres.', 'F: القوّة بالنيوتن. n: عدد اللفّات. B: مجال المغناطيس بالتسلا. I: التيار. L: طول السلك بالمتر.'], ['{100 × 0,1 × 0,5 × 0,05 = 0,25 N}', '{100 × 0,1 × 0,5 × 0,05 = 0,25 N}']]],
  b: [
    ['Ne branche pas le moteur sur une broche : passe par un transistor ou un pilote.', 'لا توصّل المحرّك بمنفذ: استعمل ترانزستوراً أو مشغّلاً.'],
    ['Relie une borne au +, l’autre au collecteur du transistor.', 'صل طرفاً بـ + والآخر بمجمّع الترانزستور.'],
    ['Ajoute une diode en parallèle, l’anneau du côté du +.', 'أضف ديوداً على التفرّع، والحلقة من جهة +.'],
    ['Relie le − de la pile du moteur au GND de la carte.', 'صل − بطارية المحرّك بـ GND البطاقة.']
  ],
  e: ['Une broche d’Arduino donne au plus 20 mA. Un petit moteur en demande souvent dix fois plus. Branché en direct, il peut détruire la carte.',
    'منفذ Arduino يعطي 20 mA على الأكثر. محرّك صغير يطلب غالباً عشرة أضعاف ذلك. إذا وصّلته مباشرة قد يتلف البطاقة.'],
  t: ['Un petit cylindre en métal avec un axe qui dépasse. Pose un doigt sur le corps : tu sens la vibration quand il tourne. Garde les doigts loin de l’hélice.',
    'أسطوانة معدنية صغيرة يبرز منها محور. ضع إصبعك على الجسم: تحسّ بالاهتزاز عندما يدور. أبعد أصابعك عن المروحة.'],
  z: [
    [['Comment changer le sens de rotation ?', 'كيف نغيّر اتجاه الدوران؟'], [['Échanger les deux fils', 'نبدّل بين السلكين'], ['Ajouter une pile', 'نضيف بطارية'], ['Tourner le moteur', 'ندير المحرّك']], 0, ['Le courant change de sens, la force aussi.', 'يتغيّر اتجاه التيار فيتغيّر اتجاه القوّة.']],
    [['Quand le courant est-il le plus fort ?', 'متى يكون التيار أقوى؟'], [['Quand il tourne vite', 'عندما يدور بسرعة'], ['Quand l’axe est bloqué', 'عندما يكون المحور محصوراً'], ['Quand il est froid', 'عندما يكون بارداً']], 1, ['Bloqué, le moteur ne fabrique plus la tension qui limite le courant.', 'عندما يُحصر لا يولّد الجهد الذي يحدّ من التيار.']]
  ],
  s: ['mot', 'mot2', 'unop']
},

buzzer: {
  q: ['Un buzzer fait du bruit avec de l’électricité. Il sert d’alarme, ou il joue des notes.', 'الطنّان يصدر صوتاً بالكهرباء. يُستعمل كإنذار أو لعزف نغمات.'],
  p: {
    '+': ['patte longue (+)', 'الساق الطويلة (+)', 'Va à la broche de la carte.', 'تذهب إلى منفذ البطاقة.'],
    '-': ['patte courte (−)', 'الساق القصيرة (−)', 'Va à GND.', 'تذهب إلى GND.']
  },
  h: ['Pose la main sur un haut-parleur : il tremble. Le buzzer fait pareil. Une membrane fine avance et recule très vite, elle pousse l’air, et ton oreille entend un son.',
    'ضع يدك على مكبّر صوت: إنه يرتجف. الطنّان يفعل الشيء نفسه. غشاء رقيق يتقدّم ويتراجع بسرعة كبيرة، يدفع الهواء، فتسمع أذنك صوتاً.'],
  c: [
    ['Un son est une vibration de l’air. Sa fréquence est le nombre de vibrations par seconde, en hertz (Hz). Plus elle est grande, plus le son est aigu. Notre oreille entend de 20 Hz à 20 000 Hz environ.',
      'الصوت اهتزاز في الهواء. تردّده هو عدد الاهتزازات في الثانية، بالهرتز (Hz). كلّما كبر كان الصوت أحدّ. تسمع أذننا من 20 Hz إلى حوالي 20 000 Hz.'],
    ['Beaucoup de buzzers contiennent un disque de céramique piézoélectrique : une tension le plie, la tension inverse le plie de l’autre côté. En changeant la tension très vite, on le fait vibrer.',
      'في كثير من الطنّانات قرص خزفي كهروضغطي: جهدٌ يثنيه، والجهد المعاكس يثنيه إلى الجهة الأخرى. عندما نغيّر الجهد بسرعة كبيرة يهتزّ.'],
    ['Buzzer actif : il contient son propre oscillateur et joue toujours la même note, vers 2000 Hz. Buzzer passif : la carte choisit la note avec {tone()}.',
      'طنّان نشِط: فيه مذبذب خاص ويعزف دائماً النغمة نفسها، حوالي 2000 Hz. طنّان سلبي: تختار البطاقة النغمة بـ {tone()}.']
  ],
  f: [['T = 1 ÷ f', ['T : durée d’une vibration en secondes. f : fréquence en hertz.', 'T: مدّة اهتزازة واحدة بالثواني. f: التردّد بالهرتز.'], ['La note la, 440 Hz : {1 ÷ 440 = 0,0023 s = 2,3 ms}', 'نغمة لا، 440 Hz: {1 ÷ 440 = 0,0023 s = 2,3 ms}']]],
  d: { h: [['Note', 'النغمة'], ['Fréquence', 'التردّد']], r: [[['do', 'دو'], '262 Hz'], [['ré', 'ري'], '294 Hz'], [['mi', 'مي'], '330 Hz'], [['fa', 'فا'], '349 Hz'], [['sol', 'صول'], '392 Hz'], [['la', 'لا'], '440 Hz'], [['si', 'سي'], '494 Hz']] },
  b: [
    ['Relie la patte longue à une broche, par exemple 8.', 'صل الساق الطويلة بمنفذ، مثلاً 8.'],
    ['Relie la patte courte à GND.', 'صل الساق القصيرة بـ GND.'],
    ['Buzzer passif : écris {tone(8, 440)}. Buzzer actif : écris {digitalWrite(8, HIGH)}.', 'طنّان سلبي: اكتب {tone(8, 440)}. طنّان نشِط: اكتب {digitalWrite(8, HIGH)}.']
  ],
  e: ['Un buzzer actif ne sait pas jouer une mélodie. Pour le reconnaître, branche-le sur 5 V : s’il sonne tout seul, il est actif.',
    'الطنّان النشِط لا يعرف عزف لحن. لتعرفه صله بـ 5 V: إذا رنّ وحده فهو نشِط.'],
  t: ['Un petit cylindre avec un trou au-dessus : le son sort par là. La patte longue est le +. Pose le doigt dessus, tu sens la vibration.',
    'أسطوانة صغيرة في أعلاها ثقب: يخرج الصوت منه. الساق الطويلة هي +. ضع إصبعك عليه فتحسّ بالاهتزاز.'],
  z: [
    [['On augmente la fréquence. Le son devient :', 'نزيد التردّد. يصبح الصوت:'], [['plus grave', 'أغلظ'], ['plus aigu', 'أحدّ'], ['plus long', 'أطول']], 1, ['Plus de vibrations par seconde : un son plus aigu.', 'اهتزازات أكثر في الثانية: صوت أحدّ.']],
    [['Pour jouer une mélodie, il faut un buzzer :', 'لعزف لحن نحتاج إلى طنّان:'], [['actif', 'نشِط'], ['passif', 'سلبي'], ['les deux marchent', 'كلاهما يصلح']], 1, ['Le passif suit la fréquence envoyée par la carte.', 'السلبي يتبع التردّد الذي ترسله البطاقة.']]
  ],
  s: ['buz', 'pz']
},

servo: {
  q: ['Un servomoteur va à l’angle que tu demandes, puis il y reste.', 'محرّك السيرفو يذهب إلى الزاوية التي تطلبها ثم يبقى فيها.'],
  p: {
    gnd: ['marron (GND)', 'بنّي (GND)', 'Va à GND.', 'يذهب إلى GND.'],
    vcc: ['rouge (5 V)', 'أحمر (5 V)', 'L’alimentation, de 4,8 à 6 V.', 'التغذية، من 4,8 إلى 6 V.'],
    sig: ['orange (signal)', 'برتقالي (إشارة)', 'La carte envoie l’angle par ce fil.', 'ترسل البطاقة الزاوية عبر هذا السلك.']
  },
  h: ['Pense à un bras qui obéit : « va à 90 degrés ». Dedans, il y a un petit moteur, des engrenages et un capteur de position. Le servo compare l’endroit où il est et l’endroit demandé, puis il corrige.',
    'فكّر في ذراع تطيع: «اذهبي إلى 90 درجة». في الداخل محرّك صغير وتروس وحسّاس للموضع. يقارن السيرفو بين مكانه والمكان المطلوب ثم يصحّح.'],
  c: [
    ['La carte envoie une impulsion environ 50 fois par seconde. La durée de l’impulsion donne l’angle : {1,5 ms} met le bras au milieu, à 90°.',
      'ترسل البطاقة نبضة حوالي 50 مرّة في الثانية. مدّة النبضة تعطي الزاوية: {1,5 ms} تضع الذراع في الوسط، عند 90°.'],
    ['Mesurer, comparer, corriger : c’est une boucle fermée. Un petit potentiomètre caché mesure l’angle de l’axe.',
      'نقيس، نقارن، نصحّح: هذه حلقة مغلقة. مقاومة متغيّرة صغيرة مخفية تقيس زاوية المحور.'],
    ['La force d’un axe qui tourne s’appelle le couple. Un petit SG90 a un couple d’environ {1,8 kg·cm} : il porte 1,8 kg à 1 cm de l’axe.',
      'قوّة المحور الدوّار تسمّى العزم. سيرفو SG90 الصغير عزمه حوالي {1,8 kg·cm}: يحمل 1,8 kg على بعد 1 cm من المحور.']
  ],
  f: [[['masse = couple ÷ distance', 'الكتلة = العزم ÷ المسافة'], ['Masse en kg, couple en kg·cm, distance à l’axe en cm.', 'الكتلة بـ kg، والعزم بـ kg·cm، والمسافة إلى المحور بـ cm.'], ['À 10 cm : {1,8 ÷ 10 = 0,18 kg = 180 g}', 'على بعد 10 cm: {1,8 ÷ 10 = 0,18 kg = 180 g}']]],
  b: [
    ['Fil marron vers GND.', 'السلك البنّي إلى GND.'],
    ['Fil rouge vers 5 V.', 'السلك الأحمر إلى 5 V.'],
    ['Fil orange vers une broche, par exemple 9.', 'السلك البرتقالي إلى منفذ، مثلاً 9.'],
    ['Avec plusieurs servos, prends une alimentation 5 V séparée et relie tous les GND ensemble.', 'مع عدّة محرّكات سيرفو استعمل تغذية 5 V منفصلة وصل كل أسلاك GND معاً.']
  ],
  e: ['Ne tourne pas le bras à la main et ne le bloque pas : les engrenages cassent et le moteur chauffe.',
    'لا تدر الذراع بيدك ولا تحصرها: تنكسر التروس ويسخن المحرّك.'],
  t: ['Une petite boîte avec deux oreilles et un axe cranté. Trois fils collés ensemble : le marron sur un bord, le rouge au milieu, l’orange sur l’autre bord.',
    'علبة صغيرة لها أذنان ومحور مسنّن. ثلاثة أسلاك ملتصقة: البنّي في حافة، والأحمر في الوسط، والبرتقالي في الحافة الأخرى.'],
  z: [
    [['Quel fil porte l’ordre de la carte ?', 'أي سلك يحمل أمر البطاقة؟'], [['Le marron', 'البنّي'], ['Le rouge', 'الأحمر'], ['L’orange', 'البرتقالي']], 2, ['L’orange porte les impulsions. Les deux autres apportent l’énergie.', 'البرتقالي يحمل النبضات. الآخران يجلبان الطاقة.']],
    [['Quelle est la différence avec un moteur simple ?', 'ما الفرق بينه وبين محرّك بسيط؟'], [['Il connaît son angle', 'يعرف زاويته'], ['Il n’a pas besoin de courant', 'لا يحتاج إلى تيار'], ['Il tourne plus vite', 'يدور أسرع']], 0, ['Son capteur mesure l’angle, et il corrige tout seul.', 'حسّاسه يقيس الزاوية ويصحّح وحده.']]
  ],
  s: ['srv']
},

bread: {
  q: ['La plaque d’essai relie les pièces sans soudure. Tu enfonces une patte et le contact se fait.', 'لوحة التجارب تربط القطع دون لحام. تغرز الساق فيحدث التماس.'],
  p: {
    p: ['rail +', 'خط +', 'Toute la ligne rouge est reliée. Mets-y le + de la pile.', 'الخطّ الأحمر كله موصول. ضع فيه + البطارية.'],
    n: ['rail −', 'خط −', 'Toute la ligne bleue est reliée. Mets-y le −.', 'الخطّ الأزرق كله موصول. ضع فيه −.'],
    col: ['colonne de 5 trous', 'عمود من 5 ثقوب', 'Les 5 trous d’une même colonne sont reliés entre eux.', 'الثقوب الخمسة في العمود نفسه موصولة ببعضها.'],
    gap: ['rainure', 'الأخدود', 'Elle sépare les deux moitiés. Les puces se posent à cheval dessus.', 'يفصل بين النصفين. توضع الشرائح فوقه.']
  },
  h: ['Sous les trous se cachent des lames de métal. Chaque lame relie 5 trous. Deux pattes dans la même lame se touchent, comme si un fil les reliait.',
    'تحت الثقوب تختبئ صفائح معدنية. كل صفيحة تربط 5 ثقوب. ساقان في الصفيحة نفسها متلامستان كأن سلكاً يربطهما.'],
  c: [
    ['Le métal conduit si bien que tous les points d’une lame ont la même tension. On dit que c’est un nœud du circuit.',
      'المعدن ينقل الكهرباء جيداً، فيكون لكل نقاط الصفيحة الجهد نفسه. نقول إنها عقدة في الدارة.'],
    ['Loi des nœuds : le courant qui arrive à un nœud est égal au courant qui en repart. Rien ne se perd en route.',
      'قانون العُقد: التيار الذي يصل إلى العقدة يساوي التيار الذي يخرج منها. لا يضيع شيء في الطريق.'],
    ['Sur certaines plaques, les rails sont coupés au milieu. Teste-les au multimètre, ou relie les deux moitiés avec un fil.',
      'في بعض اللوحات تكون الخطوط مقطوعة في الوسط. اختبرها بجهاز القياس، أو صل النصفين بسلك.']
  ],
  f: [['I1 = I2 + I3', ['{I1} arrive au nœud, {I2} et {I3} en repartent.', '{I1} يصل إلى العقدة، و{I2} و{I3} يخرجان منها.'], ['30 mA arrivent et 10 mA partent vers une LED : il reste {30 − 10 = 20 mA} pour l’autre fil.', 'يصل 30 mA ويذهب 10 mA إلى LED: يبقى {30 − 10 = 20 mA} للسلك الآخر.']]],
  b: [
    ['Relie le + de la pile au rail rouge et le − au rail bleu.', 'صل + البطارية بالخطّ الأحمر و− بالخطّ الأزرق.'],
    ['Mets les deux pattes d’une pièce dans deux colonnes différentes.', 'ضع ساقَي القطعة في عمودين مختلفين.'],
    ['Pose les puces à cheval sur la rainure.', 'ضع الشرائح فوق الأخدود.'],
    ['Utilise des fils courts et garde une couleur par rôle : rouge pour le +, noir pour le −.', 'استعمل أسلاكاً قصيرة ولوناً لكل دور: الأحمر لـ + والأسود لـ −.']
  ],
  e: ['Les deux pattes d’une pièce dans la même colonne : elles sont déjà reliées, et le courant évite la pièce.',
    'ساقا القطعة في العمود نفسه: هما موصولتان أصلاً، فيتجنّب التيار القطعة.'],
  t: ['Passe l’ongle sur la plaque : la rainure du milieu se sent bien. Les deux rails sont le long des grands bords. Compte les trous à partir d’un coin.',
    'مرّر ظفرك على اللوحة: يُحسّ الأخدود الأوسط جيداً. الخطّان على طول الحافتين الطويلتين. عُدّ الثقوب انطلاقاً من زاوية.'],
  z: [
    [['Combien de trous sont reliés dans une colonne ?', 'كم ثقباً موصولاً في العمود الواحد؟'], ['2', '5', '10'], 1, ['Une lame de métal relie 5 trous. La rainure sépare les 5 suivants.', 'صفيحة معدنية تربط 5 ثقوب. والأخدود يفصل الخمسة التالية.']],
    [['Où pose-t-on une puce ?', 'أين نضع الشريحة؟'], [['À cheval sur la rainure', 'فوق الأخدود'], ['Dans un rail', 'في خطّ التغذية'], ['N’importe où', 'في أي مكان']], 0, ['Ses pattes de gauche et de droite restent séparées.', 'تبقى سيقان اليمين واليسار منفصلة.']]
  ],
  s: ['bb', 'bb2']
},

meter: {
  q: ['Le multimètre mesure ce que l’œil ne voit pas : la tension, le courant et la résistance.', 'جهاز القياس يقيس ما لا تراه العين: الجهد والتيار والمقاومة.'],
  p: {
    '+': ['fil rouge (VΩmA)', 'السلك الأحمر (VΩmA)', 'Touche le point à mesurer.', 'يلمس النقطة التي نقيسها.'],
    '-': ['fil noir (COM)', 'السلك الأسود (COM)', 'Touche le −, qui sert de référence.', 'يلمس −، وهو المرجع.']
  },
  h: ['Pour la tension, il compare deux points, comme une différence de hauteur. Pour le courant, il compte ce qui passe : il doit donc être sur le chemin.',
    'للجهد يقارن بين نقطتين، مثل الفرق في الارتفاع. وللتيار يعدّ ما يمرّ: لذلك يجب أن يكون في الطريق.'],
  c: [
    ['Voltmètre : il se branche en parallèle, aux deux bouts de la pièce. Sa résistance est très grande, alors presque aucun courant n’y passe.',
      'مقياس الفولت: يوصل على التفرّع، على طرفي القطعة. مقاومته كبيرة جداً فلا يكاد يمرّ فيه تيار.'],
    ['Ampèremètre : il se branche en série. On ouvre le circuit et le courant traverse l’appareil. Sa résistance est très petite.',
      'مقياس الأمبير: يوصل على التسلسل. نفتح الدارة فيعبر التيار الجهاز. مقاومته صغيرة جداً.'],
    ['Ohmmètre : l’appareil envoie un petit courant connu et calcule la résistance. La pièce doit être hors du circuit, sans pile.',
      'مقياس الأوم: يرسل الجهاز تياراً صغيراً معروفاً ويحسب المقاومة. يجب أن تكون القطعة خارج الدارة وبدون بطارية.']
  ],
  f: [['R = U ÷ I', ['Le calcul que fait l’ohmmètre.', 'الحساب الذي يقوم به مقياس الأوم.'], ['0,2 V et 0,001 A : {0,2 ÷ 0,001 = 200 Ω}', '0,2 V و0,001 A: {0,2 ÷ 0,001 = 200 Ω}']]],
  d: { h: [['Grandeur', 'المقدار'], ['Unité', 'الوحدة'], ['Branchement', 'التوصيل']], r: [[['tension U', 'الجهد U'], ['volt (V)', 'فولت (V)'], ['en parallèle', 'على التفرّع']], [['courant I', 'التيار I'], ['ampère (A)', 'أمبير (A)'], ['en série', 'على التسلسل']], [['résistance R', 'المقاومة R'], ['ohm (Ω)', 'أوم (Ω)'], ['pièce seule', 'القطعة وحدها']]] },
  b: [
    ['Fil noir dans COM, fil rouge dans VΩmA.', 'السلك الأسود في COM والأحمر في VΩmA.'],
    ['Tourne le bouton sur la mesure voulue, avec un calibre plus grand que la valeur attendue.', 'أدر الزر إلى القياس المطلوب، بمجال أكبر من القيمة المنتظرة.'],
    ['Pour une pile : pose le rouge sur le + et le noir sur le −.', 'لقياس بطارية: ضع الأحمر على + والأسود على −.'],
    ['Lis le nombre. Un signe − veut dire que les fils sont inversés.', 'اقرأ العدد. علامة − تعني أن السلكين مقلوبان.']
  ],
  e: ['Ne mesure jamais une pile avec le réglage ampères. L’appareil devient un court-circuit et son fusible saute.',
    'لا تقس بطارية أبداً على وضع الأمبير. يصبح الجهاز دارة قصيرة ويحترق فيوزه.'],
  t: ['Un gros bouton rond au milieu choisit la mesure. Les prises des fils sont en bas. Colle un repère en relief en face de la position V. Il existe aussi des multimètres qui parlent.',
    'زر كبير مستدير في الوسط يختار القياس. مقابس الأسلاك في الأسفل. ألصق علامة بارزة أمام الوضع V. وتوجد أيضاً أجهزة قياس ناطقة.'],
  z: [
    [['Pour mesurer une tension, on branche l’appareil :', 'لقياس الجهد نوصّل الجهاز:'], [['en série', 'على التسلسل'], ['en parallèle', 'على التفرّع'], ['sans fil', 'دون سلك']], 1, ['On touche les deux bouts de la pièce, sans ouvrir le circuit.', 'نلمس طرفي القطعة دون فتح الدارة.']],
    [['Dans quelle prise va le fil noir ?', 'في أي مقبس نضع السلك الأسود؟'], ['COM', 'VΩmA', '10A'], 0, ['COM est la prise commune : le fil noir n’en bouge pas.', 'COM هو المقبس المشترك: يبقى السلك الأسود فيه.']]
  ],
  s: ['mm']
}

});
if (typeof module !== 'undefined') module.exports = H;
})(typeof window !== 'undefined' ? window : globalThis);

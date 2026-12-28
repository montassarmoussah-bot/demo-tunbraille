/* Hub STEM4ALL · blocs : catalogue, blocs → code Arduino, code Arduino → blocs · by TunBraille · Project STEM4ALL
   Tout se fait sur l'état enregistré des blocs (JSON), sans navigateur : outils/test.js fait l'aller-retour sur tous les programmes. */
(function (root) {
'use strict';

/* ------------------------------------------------------------ catalogue
   type: [catégorie, genre, texte français, texte arabe, arguments, code, priorité, sortie]
   genre : h conteneur · s instruction · v valeur — arguments : V entrée (nom, ombre, valeur) · D liste · T texte · M texte long · S suite d'instructions */
const V = (n, sh, v, cond) => ({ k: 'v', n, sh, v, cond }), D = (n, o) => ({ k: 'd', n, o }), T = (n, v) => ({ k: 't', n, v }), M = (n, v) => ({ k: 'm', n, v }), S = n => ({ k: 's', n });
const same = a => a.map(v => [v, v, v]);
const DPINS = Array.from({ length: 14 }, (_, i) => String(i)), APINS = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'], PINS = [...DPINS, ...APINS, 'LED_BUILTIN'];
const TY = [['nombre', 'عدد', 'int'], ['nombre fixe', 'عدد ثابت', 'const int'], ['grand nombre', 'عدد كبير', 'long'], ['grand nombre fixe', 'عدد كبير ثابت', 'const long'], ['temps (ms)', 'وقت (ms)', 'unsigned long'], ['temps fixe (ms)', 'وقت ثابت (ms)', 'const unsigned long'], ['nombre à virgule', 'عدد عشري', 'float'], ['nombre à virgule fixe', 'عدد عشري ثابت', 'const float'], ['vrai ou faux', 'صحيح أو خطأ', 'bool'], ['petit nombre (0 à 255)', 'عدد صغير (0–255)', 'byte'], ['petit nombre fixe', 'عدد صغير ثابت', 'const byte'], ['lettre', 'حرف', 'char'], ['lettre fixe', 'حرف ثابت', 'const char'], ['texte', 'نصّ', 'String'], ['texte fixe', 'نصّ ثابت', 'const String'], ['textes', 'نصوص', 'const char*']];
const RTY = [['rien', 'لا شيء', 'void'], ...TY.filter(t => !/const|\*/.test(t[2]))];
const NOTES = [['do', 'دو', '262'], ['ré', 'ري', '294'], ['mi', 'مي', '330'], ['fa', 'فا', '349'], ['sol', 'صول', '392'], ['la', 'لا', '440'], ['si', 'سي', '494'], ['do aigu', 'دو عالٍ', '523'], ['ré aigu', 'ري عالٍ', '587'], ['mi aigu', 'مي عالٍ', '659'], ['sol aigu', 'صول عالٍ', '784']];
const B = {
  p_vars: ['prog', 'h', 'variables et réglages\n%1', 'المتغيّرات والإعدادات\n%1', [S('DO')]],
  p_setup: ['prog', 'h', 'au démarrage\n%1', 'عند البداية\n%1', [S('DO')]],
  p_loop: ['prog', 'h', 'répéter sans fin\n%1', 'كرّر دون توقّف\n%1', [S('DO')]],
  /* broches */
  io_dw: ['io', 's', 'mettre la broche %1 à %2', 'ضع المنفذ %1 على %2', [V('P', 'l_pin', '13'), V('V', 'l_lvl', 'HIGH')], 'digitalWrite({P}, {V});'],
  io_aw: ['io', 's', 'mettre la broche ~ %1 à %2 (0 à 255)', 'ضع المنفذ ~ %1 على %2 (من 0 إلى 255)', [V('P', 'l_pin', '9'), V('V', 'l_num', '128')], 'analogWrite({P}, {V});'],
  io_dr: ['io', 'v', 'état de la broche %1', 'حالة المنفذ %1', [V('P', 'l_pin', '2')], 'digitalRead({P})', 19, ['Boolean', 'Number']],
  io_ar: ['io', 'v', 'mesure de la broche %1', 'قياس المنفذ %1', [V('P', 'l_pin', 'A0')], 'analogRead({P})', 19, 'Number'],
  io_mode: ['io', 's', 'régler la broche %1 en %2', 'اضبط المنفذ %1 على %2', [V('P', 'l_pin', '13'), D('M', [['sortie', 'خرج', 'OUTPUT'], ['entrée', 'دخل', 'INPUT'], ['entrée avec tirage', 'دخل مع مقاومة رفع', 'INPUT_PULLUP']])], 'pinMode({P}, {M});'],
  l_pin: ['io', 'v', '%1', '%1', [D('V', PINS.map(p => p === 'LED_BUILTIN' ? ['LED de la carte', 'LED البطاقة', p] : /^(3|5|6|9|10|11)$/.test(p) ? ['~' + p, '~' + p, p] : [p, p, p]))], '{V}', 20, 'Number'],
  l_lvl: ['io', 'v', '%1', '%1', [D('V', [['HIGH (allumé)', 'HIGH (مشتعل)', 'HIGH'], ['LOW (éteint)', 'LOW (مطفأ)', 'LOW']])], '{V}', 20, ['Boolean', 'Number']],
  /* contrôle */
  t_wait: ['ctl', 's', 'attendre %1 ms', 'انتظر %1 ms', [V('T', 'l_num', '1000')], 'delay({T});'],
  c_rep: ['ctl', 's', 'répéter %1 fois\n%2', 'كرّر %1 مرّات\n%2', [V('N', 'l_num', '3'), S('DO')]],
  c_if: ['ctl', 's', 'si %1 alors\n%2', 'إذا %1 إذن\n%2', [V('C', null, null, 1), S('DO')]],
  c_ife: ['ctl', 's', 'si %1 alors\n%2\nsinon\n%3', 'إذا %1 إذن\n%2\nوإلا\n%3', [V('C', null, null, 1), S('DO'), S('EL')]],
  c_while: ['ctl', 's', 'tant que %1\n%2', 'ما دام %1\n%2', [V('C', null, null, 1), S('DO')]],
  c_until: ['ctl', 's', 'attendre jusqu’à %1', 'انتظر حتى %1', [V('C', null, null, 1)]],
  c_for: ['ctl', 's', 'pour %1 = %2 , tant que %3 %4 , pas %5\n%6', 'من أجل %1 = %2 ، ما دام %3 %4 ، الخطوة %5\n%6', [T('N', 'i'), V('A', 'l_num', '0'), D('O', same(['<=', '<', '>=', '>'])), V('B', 'l_num', '10'), V('P', 'l_num', '1'), S('DO')]],
  c_break: ['ctl', 's', 'sortir de la boucle', 'اخرج من الحلقة', [], 'break;'],
  c_cont: ['ctl', 's', 'passer au tour suivant', 'انتقل إلى الدورة التالية', [], 'continue;'],
  t_us: ['ctl', 's', 'attendre %1 µs', 'انتظر %1 µs', [V('T', 'l_num', '10')], 'delayMicroseconds({T});'],
  t_ms: ['ctl', 'v', 'temps écoulé (ms)', 'الوقت المنقضي (ms)', [], 'millis()', 19, 'Number'],
  /* capteurs */
  x_dist: ['cap', 'v', 'distance en cm, TRIG %1 ECHO %2', 'المسافة بـ cm، ‏TRIG %1 ECHO %2', [D('A', same(DPINS)), D('B', same(DPINS))], 'lireDistance({A}, {B})', 19, 'Number'],
  x_temp: ['cap', 'v', 'température DHT11, broche %1', 'حرارة DHT11، المنفذ %1', [D('P', same(DPINS))], 'dht{P}.readTemperature()', 19, 'Number'],
  x_hum: ['cap', 'v', 'humidité DHT11, broche %1', 'رطوبة DHT11، المنفذ %1', [D('P', same(DPINS))], 'dht{P}.readHumidity()', 19, 'Number'],
  x_pulse: ['cap', 'v', 'durée de l’impulsion %2 sur la broche %1', 'مدّة النبضة %2 على المنفذ %1', [V('P', 'l_pin', '8'), V('V', 'l_lvl', 'HIGH')], 'pulseIn({P}, {V})', 19, 'Number'],
  x_pulse3: ['cap', 'v', 'durée de l’impulsion %2 sur la broche %1, au plus %3 µs', 'مدّة النبضة %2 على المنفذ %1، أقصاها %3 µs', [V('P', 'l_pin', '8'), V('V', 'l_lvl', 'HIGH'), V('T', 'l_num', '30000')], 'pulseIn({P}, {V}, {T})', 19, 'Number'],
  /* son et mouvement */
  s_tone: ['act', 's', 'jouer %2 sur la broche %1 pendant %3 ms', 'اعزف %2 على المنفذ %1 مدّة %3 ms', [V('P', 'l_pin', '8'), V('F', 's_note', '262'), V('D', 'l_num', '300')], 'tone({P}, {F}, {D});'],
  s_tone2: ['act', 's', 'jouer %2 sur la broche %1', 'اعزف %2 على المنفذ %1', [V('P', 'l_pin', '8'), V('F', 's_note', '262')], 'tone({P}, {F});'],
  s_off: ['act', 's', 'arrêter le son de la broche %1', 'أوقف صوت المنفذ %1', [V('P', 'l_pin', '8')], 'noTone({P});'],
  s_note: ['act', 'v', 'note %1', 'النغمة %1', [D('V', NOTES)], '{V}', 20, 'Number'],
  sv_to: ['act', 's', 'tourner le servo de la broche %1 à %2 °', 'أدر سيرفو المنفذ %1 إلى %2 °', [D('P', same(DPINS)), V('A', 'l_num', '90')], 'servo{P}.write({A});'],
  sv_att: ['act', 's', 'brancher le servo %1 sur la broche %2', 'صل السيرفو %1 بالمنفذ %2', [T('O', 'bras'), V('P', 'l_pin', '9')], '{O}.attach({P});', 0, 0, 'Servo'],
  sv_wr: ['act', 's', 'tourner le servo %1 à %2 °', 'أدر السيرفو %1 إلى %2 °', [T('O', 'bras'), V('A', 'l_num', '90')], '{O}.write({A});', 0, 0, 'Servo'],
  /* écran et messages */
  m_println: ['msg', 's', 'écrire %1 dans le moniteur', 'اكتب %1 في الشاشة التسلسلية', [V('V', 'l_str', 'Salam')], 'Serial.println({V});'],
  m_print: ['msg', 's', 'écrire %1 sans aller à la ligne', 'اكتب %1 دون الرجوع إلى السطر', [V('V', 'l_str', 'x = ')], 'Serial.print({V});'],
  m_print2: ['msg', 's', 'écrire %1 avec %2 décimales', 'اكتب %1 بـ %2 أرقام عشرية', [V('V', 'l_num', '3.14'), V('D', 'l_num', '1')], 'Serial.print({V}, {D});'],
  m_beg: ['msg', 's', 'ouvrir le moniteur à %1 bauds', 'افتح الشاشة التسلسلية بسرعة %1', [V('B', 'l_num', '9600')], 'Serial.begin({B});'],
  m_av: ['msg', 'v', 'nombre de lettres reçues', 'عدد الحروف المستلمة', [], 'Serial.available()', 19, 'Number'],
  m_rd: ['msg', 'v', 'lettre reçue', 'الحرف المستلم', [], 'Serial.read()', 19, 'Number'],
  e_show: ['msg', 's', 'écran : écrire %1 à la ligne %2', 'الشاشة: اكتب %1 في السطر %2', [V('V', 'l_str', 'Salam'), D('L', same(['1', '2', '3', '4']))]],
  ol_clr: ['msg', 's', 'effacer l’écran %1', 'امسح الشاشة %1', [T('O', 'ecran')], '{O}.clearDisplay();', 0, 0, 'OLED'],
  ol_size: ['msg', 's', 'écran %1 : taille du texte %2', 'الشاشة %1: حجم النصّ %2', [T('O', 'ecran'), V('A', 'l_num', '2')], '{O}.setTextSize({A});', 0, 0, 'OLED'],
  ol_cur: ['msg', 's', 'écran %1 : aller à x %2 y %3', 'الشاشة %1: انتقل إلى x %2 y %3', [T('O', 'ecran'), V('A', 'l_num', '0'), V('B', 'l_num', '0')], '{O}.setCursor({A}, {B});', 0, 0, 'OLED'],
  ol_prt: ['msg', 's', 'écran %1 : préparer %2', 'الشاشة %1: حضّر %2', [T('O', 'ecran'), V('A', 'l_str', 'Salam')], '{O}.print({A});', 0, 0, 'OLED'],
  ol_prl: ['msg', 's', 'écran %1 : préparer %2 et aller à la ligne', 'الشاشة %1: حضّر %2 وارجع إلى السطر', [T('O', 'ecran'), V('A', 'l_str', 'Salam')], '{O}.println({A});', 0, 0, 'OLED'],
  ol_dsp: ['msg', 's', 'montrer l’écran %1', 'أظهر الشاشة %1', [T('O', 'ecran')], '{O}.display();', 0, 0, 'OLED'],
  /* calcul et logique */
  l_num: ['ops', 'v', '%1', '%1', [T('V', '0')], '{V}', 20, 'Number'],
  l_math: ['ops', 'v', '%1 %2 %3', '%1 %2 %3', [V('A', 'l_num', '1'), D('O', [['+', '+', '+'], ['−', '−', '-'], ['×', '×', '*'], ['÷', '÷', '/'], ['reste ÷', 'باقي ÷', '%']]), V('B', 'l_num', '1')], 0, 0, 'Number'],
  l_cmp: ['ops', 'v', '%1 %2 %3', '%1 %2 %3', [V('A', 'l_num', '0'), D('O', [['=', '=', '=='], ['≠', '≠', '!='], ['<', '<', '<'], ['≤', '≤', '<='], ['>', '>', '>'], ['≥', '≥', '>=']]), V('B', 'l_num', '0')], 0, 0, 'Boolean'],
  l_log: ['ops', 'v', '%1 %2 %3', '%1 %2 %3', [V('A', null, null, 1), D('O', [['et', 'و', '&&'], ['ou', 'أو', '||']]), V('B', null, null, 1)], 0, 0, 'Boolean'],
  l_not: ['ops', 'v', 'pas %1', 'ليس %1', [V('A', null, null, 1)], 0, 0, 'Boolean'],
  l_bool: ['ops', 'v', '%1', '%1', [D('V', [['vrai', 'صحيح', 'true'], ['faux', 'خطأ', 'false']])], '{V}', 20, 'Boolean'],
  l_rnd: ['ops', 'v', 'nombre au hasard de %1 à %2 exclu', 'عدد عشوائي من %1 إلى ما قبل %2', [V('A', 'l_num', '0'), V('B', 'l_num', '10')], 'random({A}, {B})', 19, 'Number'],
  l_map: ['ops', 'v', 'convertir %1 de %2 … %3 vers %4 … %5', 'حوّل %1 من %2 … %3 إلى %4 … %5', [V('V', 'l_num', '512'), V('A', 'l_num', '0'), V('B', 'l_num', '1023'), V('C', 'l_num', '0'), V('D', 'l_num', '255')], 'map({V}, {A}, {B}, {C}, {D})', 19, 'Number'],
  l_con: ['ops', 'v', 'garder %1 entre %2 et %3', 'أبق %1 بين %2 و %3', [V('V', 'l_num', '50'), V('A', 'l_num', '0'), V('B', 'l_num', '255')], 'constrain({V}, {A}, {B})', 19, 'Number'],
  l_fn: ['ops', 'v', '%1 de %2', '%1 لـ %2', [D('F', [['valeur sans signe', 'القيمة المطلقة', 'abs'], ['arrondi', 'تقريب', 'round'], ['racine carrée', 'الجذر التربيعي', 'sqrt'], ['sinus', 'جيب', 'sin'], ['cosinus', 'جيب التمام', 'cos']]), V('A', 'l_num', '9')], '{F}({A})', 19, 'Number'],
  l_mm: ['ops', 'v', 'le plus %1 de %2 et %3', 'القيمة %1 بين %2 و %3', [D('F', [['petit', 'الصغرى', 'min'], ['grand', 'الكبرى', 'max']]), V('A', 'l_num', '1'), V('B', 'l_num', '2')], '{F}({A}, {B})', 19, 'Number'],
  l_neg: ['ops', 'v', '− %1', '− %1', [V('A', 'l_num', '1')], 0, 0, 'Number'],
  l_if: ['ops', 'v', 'si %1 alors %2 sinon %3', 'إذا %1 إذن %2 وإلا %3', [V('C', null, null, 1), V('A', 'l_num', '1'), V('B', 'l_num', '0')]],
  l_str: ['ops', 'v', '« %1 »', '« %1 »', [T('V', 'Salam')], '"{V}"', 20, 'String'],
  l_chr: ['ops', 'v', 'lettre %1', 'الحرف %1', [T('V', 'A')], "'{V}'", 20, 'Number'],
  l_cast: ['ops', 'v', '%2 en %1', '%2 كـ %1', [D('T', [['texte', 'نصّ', 'String'], ['nombre entier', 'عدد صحيح', 'int'], ['nombre à virgule', 'عدد عشري', 'float'], ['lettre', 'حرف', 'char'], ['grand nombre', 'عدد كبير', 'long']]), V('A', 'l_num', '5')], '{T}({A})', 19],
  l_bit: ['ops', 'v', '%1 %2 %3 (bits)', '%1 %2 %3 (بتّات)', [V('A', 'l_num', '1'), D('O', same(['&', '|', '^', '<<', '>>'])), V('B', 'l_num', '1')], 0, 0, 'Number'],
  /* variables */
  v_decl: ['var', 's', 'créer %2 (%1) = %3', 'أنشئ %2 (%1) = %3', [D('T', TY), T('N', 'compteur'), V('V', 'l_num', '0')]],
  v_decl0: ['var', 's', 'créer %2 (%1)', 'أنشئ %2 (%1)', [D('T', TY), T('N', 'compteur')], '{T} {N};'],
  v_set: ['var', 's', 'mettre %1 à %2', 'ضع في %1 القيمة %2', [T('N', 'compteur'), V('V', 'l_num', '0')]],
  v_add: ['var', 's', '%1 %2 %3', '%1 %2 %3', [T('N', 'compteur'), D('O', [['+ =', '+ =', '+='], ['− =', '− =', '-='], ['× =', '× =', '*='], ['÷ =', '÷ =', '/=']]), V('V', 'l_num', '1')]],
  v_get: ['var', 'v', '%1', '%1', [T('N', 'compteur')], '{N}', 20],
  v_arr: ['var', 's', 'créer la liste %2 (%1) [%3] = { %4 }', 'أنشئ القائمة %2 (%1) [%3] = { %4 }', [D('T', TY), T('N', 'notes'), T('S', ''), T('V', '262, 294, 330')]],
  v_item: ['var', 'v', 'élément %2 de %1', 'العنصر %2 من %1', [T('N', 'notes'), V('I', 'l_num', '0')], '{N}[{I}]', 19],
  v_seti: ['var', 's', 'mettre l’élément %2 de %1 à %3', 'ضع في العنصر %2 من %1 القيمة %3', [T('N', 'notes'), V('I', 'l_num', '0'), V('V', 'l_num', '0')], '{N}[{I}] = {V};'],
  /* fonctions */
  f_def: ['fun', 'h', 'fonction %2 ( %3 ) qui donne %1\n%4', 'الدالة %2 ( %3 ) تعطي %1\n%4', [D('T', RTY), T('N', 'clignoter'), T('P', ''), S('DO')]],
  f_ret: ['fun', 's', 'répondre %1', 'أجب بـ %1', [V('V', 'l_num', '0')], 'return {V};'],
  f_ret0: ['fun', 's', 'quitter la fonction', 'اخرج من الدالة', [], 'return;'],
  /* pour aller plus loin */
  r_note: ['adv', 's', 'note : %1', 'ملاحظة: %1', [T('V', 'À compléter')], '// {V}'],
  r_line: ['adv', 's', 'code %1', 'برنامج %1', [M('V', 'digitalWrite(13, HIGH);')]],
  r_val: ['adv', 'v', 'code %1', 'برنامج %1', [T('V', 'A0')], '{V}', 0],
  d_obj: ['adv', 's', 'créer l’objet %1 %2 ( %3 )', 'أنشئ الكائن %1 %2 ( %3 )', [T('C', 'Servo'), T('N', 'bras'), T('A', '')]],
  d_inc: ['adv', 's', 'bibliothèque %1', 'المكتبة %1', [T('V', 'Servo.h')], '#include <{V}>']
};
const ABC = 'ABCDEF';
for (let n = 0; n <= 6; n++) {
  const A = [...ABC.slice(0, n)].map(c => V(c, 'l_num', '0')), p = k => A.map((_, i) => '%' + (i + k)).join(' , ');
  B['f_call' + n] = ['fun', 's', `%1 ( ${p(2)} )`, `%1 ( ${p(2)} )`, [T('N', 'clignoter'), ...A]]; B['f_val' + n] = ['fun', 'v', `%1 ( ${p(2)} )`, `%1 ( ${p(2)} )`, [T('N', 'lire'), ...A]];
  B['o_call' + n] = ['adv', 's', `%1 . %2 ( ${p(3)} )`, `%1 . %2 ( ${p(3)} )`, [T('O', 'objet'), T('N', 'begin'), ...A]]; B['o_val' + n] = ['adv', 'v', `%1 . %2 ( ${p(3)} )`, `%1 . %2 ( ${p(3)} )`, [T('O', 'objet'), T('N', 'read'), ...A]];
}
const CATS = { prog: ['Programme', 'البرنامج', '#95600F'], io: ['Broches', 'المنافذ', '#2D6CDF'], ctl: ['Contrôle', 'التحكّم', '#B4560F'], cap: ['Capteurs', 'الحسّاسات', '#14808C'], act: ['Son et moteurs', 'الصوت والمحرّكات', '#A63D8F'], msg: ['Messages et écran', 'الرسائل والشاشة', '#2E7D5B'], ops: ['Calcul et logique', 'الحساب والمنطق', '#4B7A1E'], var: ['Variables', 'المتغيّرات', '#B4452F'], fun: ['Fonctions', 'الدوال', '#7A4FC0'], adv: ['Code libre', 'برنامج حرّ', '#52646F'] };
const LIB = { Servo: ['Servo.h'], LiquidCrystal_I2C: ['Wire.h', 'LiquidCrystal_I2C.h'], RTC_DS3231: ['Wire.h', 'RTClib.h'], MFRC522: ['SPI.h', 'MFRC522.h'], DHT: ['DHT.h'], Adafruit_SSD1306: ['Wire.h', 'Adafruit_GFX.h', 'Adafruit_SSD1306.h'], Adafruit_SH1106G: ['Wire.h', 'Adafruit_GFX.h', 'Adafruit_SH110X.h'], AccelStepper: ['AccelStepper.h'], Adafruit_NeoPixel: ['Adafruit_NeoPixel.h'], SoftwareSerial: ['SoftwareSerial.h'], Keypad: ['Keypad.h'], BluetoothSerial: ['BluetoothSerial.h'] };
const KIND = { Adafruit_SSD1306: 'OLED', Adafruit_SH1106G: 'OLED' };
/* aides : un seul bloc suffit, le code nécessaire s'ajoute tout seul */
const HELP = {
  dist: 'long lireDistance(int trig, int echo) {\n  pinMode(trig, OUTPUT);\n  pinMode(echo, INPUT);\n  digitalWrite(trig, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(trig, LOW);\n  long us = pulseIn(echo, HIGH, 30000);\n  return us == 0 ? 400 : us / 58;\n}',
  show: 'void ecrire(int ligne, String texte) {\n  ecran.fillRect(0, (ligne - 1) * 16, 128, 16, SSD1306_BLACK);\n  ecran.setCursor(0, (ligne - 1) * 16);\n  ecran.print(texte);\n  ecran.display();\n}',
  oled: 'Adafruit_SSD1306 ecran(128, 64, &Wire, -1);', oinit: ['ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);', 'ecran.clearDisplay();', 'ecran.setTextSize(2);', 'ecran.setTextColor(SSD1306_WHITE);']
};
const VIERGE = 'void setup() {\n\n}\n\nvoid loop() {\n\n}';

/* ------------------------------------------------------------ blocs → code */
const PR = { '||': 5, '&&': 6, '|': 7, '^': 8, '&': 9, '==': 10, '!=': 10, '<': 11, '>': 11, '<=': 11, '>=': 11, '<<': 13, '>>': 13, '+': 14, '-': 14, '*': 15, '/': 15, '%': 15 };
const kid = (b, n) => { const i = b.inputs && b.inputs[n]; return i && (i.block && i.block.enabled !== false && !i.block.disabledReasons ? i.block : i.shadow) || null; };
const fld = (b, n) => { const v = b.fields && b.fields[n]; return v === undefined || v === null ? '' : typeof v === 'object' ? String(v.name || v.id || '') : String(v); };
const chain = b => { const a = []; for (; b; b = b.next && b.next.block) if (b.enabled !== false && !b.disabledReasons) a.push(b); return a; };
const idOk = s => /^[A-Za-z_]\w*$/.test(s), ident = s => { const t = s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_'); return idOk(t) ? t : t ? '_' + t : 'x'; };
const note = b => b.icons && b.icons.comment && b.icons.comment.text ? b.icons.comment.text.replace(/\s*\n\s*/g, ' ') : '';

function toCode(state) {
  const tops = (state && state.blocks && state.blocks.blocks || []).filter(b => b.enabled !== false && !b.disabledReasons), miss = [], used = new Set(), needs = { servo: new Set(), dht: new Set(), cls: new Set() }, names = new Set(), depth = [];
  const look = o => { for (const k in o) if (k === 'fields') Object.values(o[k] || {}).forEach(v => (String(v).match(/[A-Za-z_]\w*/g) || []).forEach(n => names.add(n))); else if (o[k] && typeof o[k] === 'object') look(o[k]); }; look(state || {});
  const pins = { mode: new Set(), out: new Map(), in: new Map() }; let serial = false, begun = false;
  const get = (b, n, p, def) => { const k = kid(b, n); if (!k) { miss.push(b.id); return def; } const [c, q] = val(k); return q < p ? `(${c})` : c; };
  const tpl = (b, s) => s.replace(/\{(\w+)\}/g, (_, n) => { const a = B[b.type][4].find(q => q.n === n); return a.k === 'v' ? get(b, n, 3, a.cond ? 'false' : a.sh === 'l_str' ? '""' : '0') : a.k === 't' && n !== 'V' && n !== 'P' && n !== 'A' ? ident(fld(b, n)) : fld(b, n); });
  function val(b) {
    const t = b.type, d = B[t]; if (!d) return ['0', 20];
    if (t === 'l_num') { const v = fld(b, 'V').trim().replace(',', '.'); return /^-?(0x[0-9a-f]+|0b[01]+|\d+\.?\d*|\.\d+)[uUlLfF]*$/i.test(v) ? [v, v[0] === '-' ? 17 : 20] : ['0', 20]; }
    if (t === 'l_str') return [`"${fld(b, 'V').replace(/(^|[^\\])"/g, '$1\\"')}"`, 20];
    if (t === 'l_chr') { const v = fld(b, 'V'); return [`'${v[0] === '\\' ? v.slice(0, 2) : v[0] === "'" ? "\\'" : v[0] || ' '}'`, 20]; }
    if (t === 'l_math' || t === 'l_cmp' || t === 'l_log' || t === 'l_bit') { const o = fld(b, 'O'), p = PR[o], z = t === 'l_log' ? 'false' : '0'; return [`${get(b, 'A', p, z)} ${o} ${get(b, 'B', p + 1, z)}`, p]; }
    if (t === 'l_not') return ['!' + get(b, 'A', 17, 'false'), 17]; if (t === 'l_neg') { const c = get(b, 'A', 17, '0'); return [c[0] === '-' ? `-(${c})` : '-' + c, 17]; }
    if (t === 'l_if') return [`${get(b, 'C', 5, 'false')} ? ${get(b, 'A', 3, '0')} : ${get(b, 'B', 3, '0')}`, 3];
    if (t === 'r_val') { const v = fld(b, 'V').trim() || '0'; return [v, /^[\w.]+(\([^()]*\)|\[[^\[\]]*\])*$/.test(v) ? 19 : 0]; }
    if (t === 'x_dist') used.add('dist'); if (t === 'x_temp' || t === 'x_hum') needs.dht.add(fld(b, 'P')); if (t === 'm_av' || t === 'm_rd') serial = true;
    if (t === 'io_dr') pin(b, 'in');
    if (/^[fo]_val/.test(t)) return [call(b), 19];
    return [tpl(b, d[5]), d[6]];
  }
  const call = b => { const n = +b.type.slice(-1), a = [...ABC.slice(0, n)].map(c => get(b, c, 3, '0')).join(', '); return (b.type[0] === 'o' ? fld(b, 'O') + '.' : '') + fld(b, 'N') + `(${a})`; };
  const pin = (b, k) => { const q = kid(b, 'P'); if (q && (q.type === 'l_pin' || q.type === 'l_num' || q.type === 'v_get')) { const c = val(q)[0]; if (!pins[k].has(c)) pins[k].set(c, q.type === 'v_get'); } };
  function list(bs, ind, out) { for (const b of bs) stmt(b, ind, out); return out; }
  function stmt(b, ind, out) {
    const t = b.type, d = B[t], w = '  '.repeat(ind), at = out.length, put = s => out.push([w + s, b.id]), body = n => list(chain(kid(b, n)), ind + 1, out); if (!d || d[1] !== 's') return;
    if (t === 'c_if' || t === 'c_ife') { let q = b, head = 'if'; for (;;) { put0(q, `${head} (${get(q, 'C', 3, 'false')}) {`); list(chain(kid(q, 'DO')), ind + 1, out); if (q.type !== 'c_ife') break; const e = chain(kid(q, 'EL')); if (e.length === 1 && /^c_ife?$/.test(e[0].type) && !note(e[0])) { q = e[0]; head = '} else if'; continue; } put('} else {'); list(e, ind + 1, out); break; } put('}'); }
    else if (t === 'c_while') { put(`while (${get(b, 'C', 3, 'false')}) {`); body('DO'); put('}'); }
    else if (t === 'c_until') put(`while (!${get(b, 'C', 17, 'true')}) {}`);
    else if (t === 'c_rep') { const v = [...'ijklmnpqrst'].find(c => !names.has(c) && !depth.includes(c)) || 'tour' + depth.length; put(`for (int ${v} = 0; ${v} < ${get(b, 'N', 12, '0')}; ${v}++) {`); depth.push(v); body('DO'); depth.pop(); put('}'); }
    else if (t === 'c_for') { const v = ident(fld(b, 'N')), s = get(b, 'P', 3, '1'); put(`for (int ${v} = ${get(b, 'A', 3, '0')}; ${v} ${fld(b, 'O')} ${get(b, 'B', 12, '0')}; ${s === '1' ? v + '++' : s === '-1' ? v + '--' : /^-\w+$/.test(s) ? `${v} -= ${s.slice(1)}` : `${v} += ${s}`}) {`); body('DO'); put('}'); }
    else if (t === 'v_decl') put(`${fld(b, 'T')} ${ident(fld(b, 'N'))} = ${get(b, 'V', 3, '0')};`);
    else if (t === 'v_set') put(`${ident(fld(b, 'N'))} = ${get(b, 'V', 2, '0')};`);
    else if (t === 'v_add') { const n = ident(fld(b, 'N')), o = fld(b, 'O'), v = get(b, 'V', 2, '1'); put(v === '1' && o === '+=' ? n + '++;' : v === '1' && o === '-=' ? n + '--;' : `${n} ${o} ${v};`); }
    else if (t === 'v_arr') { const v = fld(b, 'V').trim(); put(`${fld(b, 'T')} ${ident(fld(b, 'N'))}[${fld(b, 'S')}]${v ? ` = {${v}}` : ''};`); }
    else if (t === 'd_obj') { const c = fld(b, 'C'), a = fld(b, 'A'); needs.cls.add(c); put(`${c} ${fld(b, 'N')}${a ? `(${a})` : ''};`); }
    else if (t === 'r_line') fld(b, 'V').split('\n').forEach(put);
    else if (t === 'e_show') { used.add('show'); const k = kid(b, 'V'), c = get(b, 'V', 3, '""'); put(`ecrire(${fld(b, 'L')}, ${k && k.type === 'l_str' ? c : `String(${c})`});`); }
    else if (/^[fo]_call/.test(t)) put(call(b) + ';');
    else {
      if (t === 'io_dw') pin(b, 'out'); if (t === 'io_mode') { const q = kid(b, 'P'); if (q) pins.mode.add(val(q)[0]); } if (t === 'sv_to') needs.servo.add(fld(b, 'P'));
      if (t === 'm_beg') begun = true; else if (/^m_p/.test(t)) serial = true; put(tpl(b, d[5]));
    }
    const c = note(b); if (c && out[at] && !/\/\//.test(out[at][0])) out[at][0] += '   // ' + c;
    function put0(q, s) { out.push([w + s, q.id]); if (q !== b && note(q)) out[out.length - 1][0] += '   // ' + note(q); }
  }
  const one = t => tops.filter(b => b.type === t).flatMap(b => chain(kid(b, 'DO'))), head = t => tops.filter(b => b.type === t).map(note).filter(Boolean);
  const vars = list(one('p_vars').filter(b => b.type !== 'd_inc'), 0, []), incs = one('p_vars').filter(b => b.type === 'd_inc'), funs = tops.filter(b => b.type === 'f_def').map(b => { const o = []; if (note(b)) o.push(['// ' + note(b), b.id]); o.push([`${fld(b, 'T')} ${ident(fld(b, 'N'))}(${fld(b, 'P')}) {`, b.id]); list(chain(kid(b, 'DO')), 1, o); o.push(['}', b.id]); return o; });
  const sid = (tops.find(b => b.type === 'p_setup') || {}).id, lid = (tops.find(b => b.type === 'p_loop') || {}).id, setup = list(one('p_setup'), 1, []), loop = list(one('p_loop'), 1, []);
  /* ajouts automatiques : bibliothèques, broches, moniteur, servos, écran */
  const auto = [], decl = [], raw = JSON.stringify(state || {}), glob = new Set(one('p_vars').filter(b => /^v_decl/.test(b.type)).map(b => ident(fld(b, 'N'))));
  const raws = raw.match(/pinMode\([^,]+/g) || []; raws.forEach(s => pins.mode.add(s.slice(8).trim()));
  needs.servo.forEach(p => { decl.push(`Servo servo${p};`); needs.cls.add('Servo'); auto.push(`servo${p}.attach(${p});`); }); needs.dht.forEach(p => { decl.push(`DHT dht${p}(${p}, DHT11);`); needs.cls.add('DHT'); auto.push(`dht${p}.begin();`); });
  if (used.has('show')) { decl.push(HELP.oled); needs.cls.add('Adafruit_SSD1306'); auto.push(...HELP.oinit); }
  pins.out.forEach((v, c) => { if (!pins.mode.has(c) && (!v || glob.has(c))) { auto.push(`pinMode(${c}, OUTPUT);`); pins.mode.add(c); } }); pins.in.forEach((v, c) => { if (!pins.mode.has(c) && (!v || glob.has(c))) auto.push(`pinMode(${c}, INPUT);`); });
  if (serial && !begun && !/Serial\.begin/.test(raw) && !/"O":"Serial","N":"begin"/.test(raw)) auto.push('Serial.begin(9600);');
  const have = incs.map(b => fld(b, 'V')), lib = []; needs.cls.forEach(c => { const l = LIB[c] || []; if (!have.some(q => q.endsWith(l[l.length - 1]))) l.forEach(h => { if (!have.includes(h) && !lib.includes(h)) lib.push(h); }); });
  const L = [], sec = a => { if (!a.length) return; if (L.length) L.push(['', null]); L.push(...a); }, N = a => a.map(s => [s, null]);
  sec([...incs.map(b => [`#include <${fld(b, 'V')}>` + (note(b) ? '   // ' + note(b) : ''), b.id]), ...N(lib.map(h => `#include <${h}>`))]); sec([...vars, ...N(decl)]);
  if (used.has('dist')) sec(N(HELP.dist.split('\n'))); if (used.has('show')) sec(N(HELP.show.split('\n'))); funs.forEach(sec);
  sec([...N(head('p_setup').map(s => '// ' + s)), ['void setup() {', sid], ...N(auto.map(s => '  ' + s)), ...setup, ['}', sid]]); sec([...N(head('p_loop').map(s => '// ' + s)), ['void loop() {', lid], ...loop, ['}', lid]]);
  return { code: L.map(l => l[0]).join('\n'), map: L.map(l => l[1]), miss };
}

/* ------------------------------------------------------------ code → arbre */
class ParseError extends Error { constructor(line) { super('ligne ' + line); this.line = line; } }
function scan(src) {
  const T = [], K = []; let i = 0, line = 1, fresh = true; const n = src.length;
  while (i < n) {
    const c = src[i]; if (c === '\n') { line++; i++; fresh = true; continue; } if (/\s/.test(c)) { i++; continue; }
    if (src.startsWith('//', i)) { let j = src.indexOf('\n', i); if (j < 0) j = n; K.push({ s: i, line, own: fresh, v: src.slice(i + 2, j).trim() }); i = j; continue; }
    if (src.startsWith('/*', i)) { let j = src.indexOf('*/', i + 2); if (j < 0) j = n; const v = src.slice(i + 2, j); K.push({ s: i, line, own: fresh, v: v.replace(/\s*\n[\s*]*/g, ' ').trim() }); line += v.split('\n').length - 1; i = j + 2; continue; }
    fresh = false; const s = i; let k;
    if (c === '#') { let j = src.indexOf('\n', i); if (j < 0) j = n; let v = src.slice(i, j); const q = v.indexOf('//'); if (q > 0) v = v.slice(0, q); i += v.length; T.push({ k: 'pre', v: v.trim(), s, e: s + v.trimEnd().length, line }); continue; }
    if (c === '"' || c === "'") { i++; while (i < n && src[i] !== c) { if (src[i] === '\n') throw new ParseError(line); i += src[i] === '\\' ? 2 : 1; } if (i >= n) throw new ParseError(line); i++; k = c === '"' ? 'str' : 'chr'; }
    else { const m = /^(0[xX][0-9a-fA-F]+[uUlL]*|(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?[uUlLfF]*)/.exec(src.slice(i, i + 40)) || /^[A-Za-z_]\w*/.exec(src.slice(i, i + 80)) || /^(<<=|>>=|::|->|\+\+|--|&&|\|\||==|!=|<=|>=|<<|>>|[-+*\/%&|^]=|[-+*\/%=<>!&|^~?:;,.(){}\[\]])/.exec(src.slice(i, i + 3)); if (!m) throw new ParseError(line); i += m[0].length; k = /^[\d.]/.test(m[0]) && m[0] !== '.' ? 'num' : /^[A-Za-z_]/.test(m[0]) ? 'id' : 'op'; }
    T.push({ k, v: src.slice(s, i), s, e: i, line });
  }
  T.push({ k: 'end', v: '', s: n, e: n, line }); return { T, K };
}
const TYPEW = new Set('int long short byte unsigned float double bool boolean char void String const static volatile uint8_t int8_t uint16_t int16_t uint32_t int32_t size_t word'.split(' '));
function parse(src) {
  const { T, K } = scan(src); let p = 0, ck = 0;
  const pk = (o = 0) => T[Math.min(p + o, T.length - 1)], is = v => pk().v === v && (pk().k === 'op' || pk().k === 'id'), bad = () => { const t = pk(), q = T[p - 1]; throw new ParseError(t.k === 'end' && q ? q.line : t.line); };
  const eat = v => is(v) && (p++, true), need = v => { if (!eat(v)) { if (v === ';' && p) throw new ParseError(T[p - 1].line); bad(); } }, end = () => T[p - 1].e, N = (t, s, o) => Object.assign({ t, s, e: end() }, o);
  const LV = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  function asg() { const s = pk().s, l = tern(); if (pk().k === 'op' && /^([-+*\/%&|^]|<<|>>)?=$/.test(pk().v)) { const op = pk().v; p++; const r = asg(); return N('asg', s, { op, l, r }); } return l; }
  function tern() { const s = pk().s, c = bin(0); if (!eat('?')) return c; const a = asg(); need(':'); const b = asg(); return N('tern', s, { c, a, b }); }
  function bin(l) { if (l >= LV.length) return un(); const s = pk().s; let a = bin(l + 1); while (pk().k === 'op' && LV[l].includes(pk().v)) { const op = pk().v; p++; const b = bin(l + 1); a = N('bin', s, { op, a, b }); } return a; }
  function un() {
    const t = pk(); if (t.k === 'op' && ['!', '-', '+', '~', '&', '*', '++', '--'].includes(t.v)) { p++; const a = un(); return N('un', t.s, { op: t.v, a }); }
    if (is('(') && pk(1).k === 'id' && TYPEW.has(pk(1).v)) { const q = p; p++; const w = []; while (pk().k === 'id' || is('*')) { w.push(pk().v); p++; } if (eat(')')) { const a = un(); return N('cast', t.s, { ty: w.join(' ').replace(' *', '*'), a }); } p = q; }
    return post(prim());
  }
  function args() { const a = []; need('('); if (!is(')')) do a.push(is('{') ? braces() : asg()); while (eat(',')); need(')'); return a; }
  function braces() { const s = pk().s; need('{'); let d = 1; while (d) { if (pk().k === 'end') bad(); if (is('{')) d++; if (is('}')) d--; p++; } return N('raw', s); }
  function post(x) {
    for (;;) {
      if (eat('[')) { const i = asg(); need(']'); x = N('idx', x.s, { o: x, i }); } else if (is('.') || is('->') || is('::')) { const c = pk().v; p++; if (pk().k !== 'id') bad(); const n = pk().v; p++; if (c === '.' && is('(')) { const a = args(); x = N('meth', x.s, { o: x, n, a }); } else if (is('(')) { args(); x = N('raw', x.s); } else x = N('raw', x.s); }
      else if (is('++') || is('--')) { const op = pk().v; p++; x = N('post', x.s, { op, a: x }); } else return x;
    }
  }
  function prim() {
    const t = pk(); p++; if (t.k === 'num') return N('num', t.s, { v: t.v }); if (t.k === 'str') { if (pk().k === 'str') { while (pk().k === 'str') p++; return N('raw', t.s); } return N('str', t.s, { v: t.v.slice(1, -1) }); } if (t.k === 'chr') return N('chr', t.s, { v: t.v.slice(1, -1) });
    if (t.v === '(' && t.k === 'op') { const x = asg(); need(')'); return Object.assign({}, x, { s: t.s, e: end(), in: [x.s, x.e] }); }
    if (t.k === 'id') { if (TYPEW.has(t.v) && is('(')) { const a = args(); return a.length === 1 ? N('cast', t.s, { ty: t.v, a: a[0] }) : N('raw', t.s); } if (is('(')) { const a = args(); return N('call', t.s, { n: t.v, a }); } return N('id', t.s, { v: t.v }); }
    p--; return bad();
  }
  const isDecl = () => { const t = pk(); if (t.k !== 'id' || ['return', 'else', 'case', 'goto', 'delete', 'new', 'break', 'continue'].includes(t.v)) return false; if (TYPEW.has(t.v)) return pk(1).v !== '('; return pk(1).k === 'id' || pk(1).v === '*' && pk(2).k === 'id' && [';', '=', '('].includes(pk(3).v); };
  function type() { const w = []; while (pk().k === 'id' && TYPEW.has(pk().v)) { w.push(pk().v); p++; } if (!w.some(v => !/^(const|static|volatile)$/.test(v))) { if (pk().k !== 'id') bad(); w.push(pk().v); p++; } let st = ''; while (is('*') || is('&')) { st += pk().v; p++; } return w.join(' ') + st; }
  function decl() {
    const s = pk().s, line = pk().line, ty = type(), it = [];
    do { while (is('*')) p++; if (pk().k !== 'id') bad(); const o = { n: pk().v, d: [] }; p++; while (eat('[')) { const a = pk().s; if (!is(']')) asg(); o.d.push(src.slice(a, pk().s).trim()); need(']'); } if (is('(')) { const a = pk().e; args(); o.ctor = src.slice(a, T[p - 1].s).trim(); } else if (eat('=')) o.v = is('{') ? braces() : asg(); it.push(o); } while (eat(','));
    need(';'); while (ck < K.length && K[ck].s < end()) ck++; return N('decl', s, { ty, it, line });
  }
  /* commentaires : seuls sur leur ligne → note ; en fin de ligne → bulle du bloc */
  const notes = (a, to) => { while (ck < K.length && K[ck].s < to) { const c = K[ck++]; if (c.v) a.push({ t: 'note', v: c.v }); } }, tail = x => { const c = K[ck], l = T[p - 1]; if (c && !c.own && c.line === l.line && c.s >= l.e && c.s < pk().s) { x.cm = x.cm ? x.cm + ' · ' + c.v : c.v; ck++; } return x; };
  function body(h) { const a = []; if (eat('{')) { tail(h); for (;;) { notes(a, pk().s); if (eat('}')) break; if (pk().k === 'end') throw new ParseError(T[p - 1].line); a.push(...stmt()); } return a; } notes(a, pk().s); a.push(...stmt()); return a; }
  function stmt() {
    const t = pk(), s = t.s, L = t.line; if (eat(';')) return []; if (is('{')) { const x = {}; const a = body(x); return a.some(q => q.t === 'decl') ? [N('raws', s)] : a; }
    const F = (n, o) => [tail(N(n, s, Object.assign({ line: L }, o)))];
    if (eat('if')) { const h = {}; need('('); const cond = asg(); need(')'); const a = body(h); let b = null; if (is('else')) { p++; b = body(h); } return [tail(N('if', s, { cond, a, b, line: L, cm: h.cm }))]; }
    if (eat('while')) { const h = {}; need('('); const cond = asg(); need(')'); const a = body(h); return [tail(N('while', s, { cond, a, line: L, cm: h.cm }))]; }
    if (eat('for')) { const h = {}; need('('); const i = is(';') ? (p++, null) : isDecl() ? decl() : (() => { const q = asg(); need(';'); return q; })(), cond = is(';') ? null : asg(); need(';'); const u = is(')') ? null : asg(); need(')'); const a = body(h); return [tail(N('for', s, { i, cond, u, a, line: L, cm: h.cm }))]; }
    if (is('switch')) {
      const q = p, k0 = ck, cs = []; let fine = true; p++; need('('); const x = asg(); need(')'); need('{'); let cur = null;
      while (!eat('}')) { if (pk().k === 'end') bad(); if (is('case') || is('default')) { const d = is('default'); p++; const v = d ? null : tern(); need(':'); if (cur && !cur.a.length) { if (d || !cur.v) fine = false; else cur.v.push(v); } else { if (cur && !cur.end) fine = false; cur = { v: d ? null : [v], a: [] }; cs.push(cur); } } else { if (!cur) bad(); notes(cur.a, pk().s); if (is('}') || is('case') || is('default')) continue; const a = stmt(); if (cur.end) fine = false; if (a.length === 1 && a[0].t === 'break') { cur.end = 1; if (!cur.a.length) cur.a.push({ t: 'note', v: '' }); } else { if (a.some(z => JSON.stringify(z).includes('"t":"break"') && z.t !== 'for' && z.t !== 'while')) fine = false; cur.a.push(...a); } } }
      const dk = cs.findIndex(c => !c.v); if (fine && x.t === 'id' && cs.length && (dk < 0 || dk === cs.length - 1)) { let r = dk >= 0 ? cs[dk].a : null; for (let i = cs.length - 1 - (dk >= 0); i >= 0; i--) { const E = v => ({ t: 'bin', op: '==', a: x, b: v, s: v.s, e: v.e }), cond = cs[i].v.map(E).reduce((a, b) => ({ t: 'bin', op: '||', a, b, s: a.s, e: b.e })); r = [{ t: 'if', cond, a: cs[i].a.filter(z => z.t !== 'note' || z.v), b: r, s, e: end(), line: L }]; } return tail(r[0]) && r; }
      p = q; ck = k0;
    }
    if (is('switch') || is('do')) { const sw = is('switch'); p++; if (sw) { need('('); asg(); need(')'); need('{'); let d = 1; while (d) { if (pk().k === 'end') bad(); if (is('{')) d++; if (is('}')) d--; p++; } } else { body({}); need('while'); need('('); asg(); need(')'); need(';'); } while (ck < K.length && K[ck].s < end()) ck++; return F('raws'); }
    if (eat('break')) { need(';'); return F('break'); } if (eat('continue')) { need(';'); return F('cont'); } if (eat('return')) { if (eat(';')) return F('ret', { v: null }); const v = asg(); need(';'); return F('ret', { v }); }
    if (isDecl()) return [tail(decl())]; const x = asg(); need(';'); return F('expr', { x });
  }
  const top = [];
  while (pk().k !== 'end') {
    const c = []; notes(c, pk().s); if (eat(';')) continue; const t = pk(), s = t.s;
    if (t.k === 'pre') { p++; top.push(...c, tail(N('pre', s, { v: t.v }))); continue; }
    if (t.k !== 'id') bad(); const q = p, ty = type(); if (pk().k === 'id' && pk(1).v === '(') { let d = 0, k = p + 1; do { if (T[k].k === 'op') { if (T[k].v === '(') d++; if (T[k].v === ')') d--; } k++; } while (d && k < T.length); if (T[k] && T[k].v === '{' && T[k].k === 'op') { const n = pk().v, a = T[p + 1].e, b = T[k - 1].s; p = k; const h = {}, bd = body(h); top.push(N('fun', s, { ty, n, p: src.slice(a, b).replace(/\s+/g, ' ').trim(), a: bd, c: [...c.map(z => z.v), ...h.cm ? [h.cm] : []].join(' ') })); continue; } if (T[k] && T[k].v === ';' && TYPEW.has(ty.split(' ').pop().replace(/[*&]/g, ''))) { p = k + 1; continue; } }
    p = q; if (!isDecl()) bad(); top.push(...c, tail(decl()));
  }
  const z = []; notes(z, Infinity); top.push(...z); return top;
}

/* ------------------------------------------------------------ arbre → blocs */
const RV = {}; for (const t in B) { const d = B[t], m = d[5] && /^(?:(\w+|\{O\})\.)?(\w+|\{F\})\(([^()]*)\);?$/.exec(d[5]); if (!m || t === 'l_cast' || /^(lireDistance|servo|dht)/.test(d[5])) continue; const a = m[3] ? m[3].split(/,\s*/).map(s => s.slice(1, -1)) : []; const k = n => `${d[1]}:${m[1] ? (m[1] === '{O}' ? d[8] : m[1]) + '.' : ''}${n}/${a.length}`; if (m[2] === '{F}') d[4][0].o.forEach(o => { RV[k(o[2])] = { t, a, f: o[2] }; }); else RV[k(m[2])] = { t, a }; }
const opt = (a, v) => a.o.some(o => o[2] === v), norm = s => s.replace(/\s+/g, ' ').trim();
function toBlocks(src) {
  const top = parse(src), cls = {}, slice = x => src.slice(x.s, x.e), inner = x => x.in ? src.slice(x.in[0], x.in[1]) : slice(x);
  const bl = (type, fields, inputs, c) => { const b = { type }; if (fields && Object.keys(fields).length) b.fields = fields; if (inputs) { const i = {}; for (const k in inputs) if (inputs[k]) i[k] = inputs[k]; if (Object.keys(i).length) b.inputs = i; } if (c) b.icons = { comment: { text: c, pinned: false, height: 70, width: 220 } }; return b; };
  const seq = a => { let r = null; for (let i = a.length - 1; i >= 0; i--) { if (r) a[i].next = { block: r }; r = a[i]; } return r && { block: r }; };
  /* pièce attendue par l'entrée → ombre (modifiable sur place, remplaçable) ; sinon vrai bloc */
  const put = (x, a) => { const b = value(x, a && a.sh); return a && a.sh && (b.type === a.sh || b.type === 'l_num' && a.sh === 's_note') ? { shadow: b } : { block: b }; };
  top.forEach(q => { if (q.t === 'decl') q.it.forEach(i => { cls[i.n] = KIND[q.ty] || q.ty; }); });
  const funs = new Map(top.filter(q => q.t === 'fun').map(q => [q.n, q])), canon = (n, h) => funs.has(n) && norm(slice(funs.get(n))) === norm(h), hDist = canon('lireDistance', HELP.dist), hShow = canon('ecrire', HELP.show) && top.some(q => q.t === 'decl' && norm(slice(q)) === HELP.oled);
  const setupL = (funs.get('setup') || { a: [] }).a.map(q => q.s === undefined ? '' : norm(slice(q))), hObj = {};
  top.forEach(q => { if (q.t !== 'decl' || q.it.length > 1) return; const s = norm(slice(q)); let m = /^Servo servo(\d+);$/.exec(s); if (m && setupL.includes(`servo${m[1]}.attach(${m[1]});`)) hObj['servo' + m[1]] = `servo${m[1]}.attach(${m[1]});`; m = /^DHT dht(\d+)\(\1, DHT11\);$/.exec(s); if (m && setupL.includes(`dht${m[1]}.begin();`)) hObj['dht' + m[1]] = `dht${m[1]}.begin();`; });
  const skip = new Set(Object.values(hObj).concat(hShow ? HELP.oinit : []));

  function byCall(kind, key, x, o, c) {
    const r = RV[`${kind}:${key}/${x.a.length}`]; if (!r) return null; const d = B[r.t], f = {}, i = {}; if (o) f.O = o; if (r.f) f.F = r.f; const ar = r.a;
    for (let k = 0; k < ar.length; k++) { const a = d[4].find(q => q.n === ar[k]); if (a.k === 'v') i[a.n] = put(x.a[k], a); else { const v = slice(x.a[k]); if (a.k === 'd' && !opt(a, v)) return null; f[a.n] = v; } }
    return bl(r.t, f, i, c);
  }
  const generic = (pre, kind, x, c) => { const f = { N: x.n }, i = {}; if (x.t === 'meth') f.O = slice(x.o); if (x.a.length > 6) return null; x.a.forEach((a, k) => { i[ABC[k]] = put(a, { sh: 'l_num' }); }); return bl(`${pre}_${kind === 's' ? 'call' : 'val'}${x.a.length}`, f, i, c); };
  function call(kind, x, c) {
    if (x.t === 'call') {
      if (hDist && x.n === 'lireDistance' && x.a.length === 2 && x.a.every(a => DPINS.includes(slice(a)))) return bl('x_dist', { A: slice(x.a[0]), B: slice(x.a[1]) });
      if (hShow && kind === 's' && x.n === 'ecrire' && x.a.length === 2 && /^[1-4]$/.test(slice(x.a[0]))) { const a = x.a[1]; return bl('e_show', { L: slice(x.a[0]) }, { V: put(a.t === 'cast' && a.ty === 'String' ? a.a : a, B.e_show[4][0]) }, c); }
      return (!funs.has(x.n) && byCall(kind, x.n, x, null, c)) || generic('f', kind, x, c);
    }
    if (x.o.t !== 'id') return null; const o = x.o.v, m = /^(servo|dht)(\d+)$/.exec(o);
    if (m && hObj[o]) { if (x.n === 'write' && kind === 's') return bl('sv_to', { P: m[2] }, { A: put(x.a[0], B.sv_to[4][1]) }, c); if (x.n === 'readTemperature' && kind === 'v') return bl('x_temp', { P: m[2] }); if (x.n === 'readHumidity' && kind === 'v') return bl('x_hum', { P: m[2] }); }
    return (o === 'Serial' ? byCall(kind, 'Serial.' + x.n, x, null, c) : cls[o] ? byCall(kind, cls[o] + '.' + x.n, x, o, c) : null) || generic('o', kind, x, c);
  }
  function value(x, sh) {
    const raw = () => bl('r_val', { V: inner(x) });
    switch (x.t) {
      case 'num': return sh === 'l_pin' && PINS.includes(x.v) ? bl('l_pin', { V: x.v }) : sh === 's_note' && NOTES.some(n => n[2] === x.v) ? bl('s_note', { V: x.v }) : bl('l_num', { V: x.v });
      case 'str': return bl('l_str', { V: x.v }); case 'chr': return bl('l_chr', { V: x.v });
      case 'id': return x.v === 'HIGH' || x.v === 'LOW' ? bl('l_lvl', { V: x.v }) : x.v === 'true' || x.v === 'false' ? bl('l_bool', { V: x.v }) : PINS.includes(x.v) ? bl('l_pin', { V: x.v }) : bl('v_get', { N: x.v });
      case 'un': if (x.op === '-') return x.a.t === 'num' ? bl('l_num', { V: '-' + x.a.v }) : bl('l_neg', null, { A: put(x.a, { sh: 'l_num' }) }); if (x.op === '!') return bl('l_not', null, { A: put(x.a) }); return x.op === '+' ? value(x.a, sh) : raw();
      case 'bin': { const t = '+-*/%'.includes(x.op) ? 'l_math' : /^(&&|\|\|)$/.test(x.op) ? 'l_log' : /^(==|!=|<=?|>=?)$/.test(x.op) && x.op.length <= 2 && !/<<|>>/.test(x.op) ? 'l_cmp' : 'l_bit', a = t === 'l_log' ? null : { sh: 'l_num' }; return bl(t, { O: x.op }, { A: put(x.a, a), B: put(x.b, a) }); }
      case 'tern': return bl('l_if', null, { C: put(x.c), A: put(x.a, { sh: 'l_num' }), B: put(x.b, { sh: 'l_num' }) });
      case 'cast': return opt(B.l_cast[4][0], x.ty) ? bl('l_cast', { T: x.ty }, { A: put(x.a, { sh: 'l_num' }) }) : raw();
      case 'idx': return x.o.t === 'id' ? bl('v_item', { N: x.o.v }, { I: put(x.i, { sh: 'l_num' }) }) : raw();
      case 'call': case 'meth': return call('v', x) || raw();
    }
    return raw();
  }
  const cut = x => { const s = slice(x), k = src.lastIndexOf('\n', x.s) + 1, w = /^\s*/.exec(src.slice(k, x.s))[0].length; return s.split('\n').map((l, i) => i ? l.slice(Math.min(w, /^\s*/.exec(l)[0].length)) : l).join('\n'); }, line = x => bl('r_line', { V: cut(x) }, null, x.cm);
  const uses = (n, a) => new RegExp(`\\b${n}\\b`).test(a), stms = a => a.flatMap(stm);
  function stm(q) {
    const c = q.cm;
    switch (q.t) {
      case 'note': return [bl('r_note', { V: q.v })]; case 'raws': return [line(q)];
      case 'break': return [bl('c_break', null, null, c)]; case 'cont': return [bl('c_cont', null, null, c)]; case 'ret': return [q.v ? bl('f_ret', null, { V: put(q.v, B.f_ret[4][0]) }, c) : bl('f_ret0', null, null, c)];
      case 'if': return [bl(q.b ? 'c_ife' : 'c_if', null, { C: put(q.cond), DO: seq(stms(q.a)), EL: q.b && seq(stms(q.b)) }, q.cm)];
      case 'while': return [q.a.length ? bl('c_while', null, { C: put(q.cond), DO: seq(stms(q.a)) }, q.cm) : bl('c_until', null, { C: q.cond.t === 'un' && q.cond.op === '!' ? put(q.cond.a) : { block: bl('l_not', null, { A: put(q.cond) }) } }, q.cm)];
      case 'for': {
        const i = q.i, k = q.cond, u = q.u; if (!i || i.t !== 'decl' || i.ty !== 'int' || i.it.length !== 1 || !i.it[0].v || !k || k.t !== 'bin' || k.a.t !== 'id' || k.a.v !== i.it[0].n || !/^[<>]=?$/.test(k.op) || !u) return [line(q)]; const n = i.it[0].n; let st = null;
        if ((u.t === 'post' || u.t === 'un') && /^(\+\+|--)$/.test(u.op) && u.a.v === n) st = { shadow: bl('l_num', { V: u.op === '++' ? '1' : '-1' }) }; else if (u.t === 'asg' && u.l.v === n && u.op === '+=') st = put(u.r, { sh: 'l_num' }); else if (u.t === 'asg' && u.l.v === n && u.op === '-=') st = u.r.t === 'num' ? { shadow: bl('l_num', { V: '-' + u.r.v }) } : { block: bl('l_neg', null, { A: put(u.r, { sh: 'l_num' }) }) };
        if (!st) return [line(q)]; const z = i.it[0].v; if (z.t === 'num' && z.v === '0' && k.op === '<' && st.shadow && st.shadow.fields.V === '1' && !q.a.some(w => w.t === 'note' ? false : uses(n, slice(w)))) return [bl('c_rep', null, { N: put(k.b, B.c_rep[4][0]), DO: seq(stms(q.a)) }, q.cm)];
        return [bl('c_for', { N: n, O: k.op }, { A: put(z, { sh: 'l_num' }), B: put(k.b, { sh: 'l_num' }), P: st, DO: seq(stms(q.a)) }, q.cm)];
      }
      case 'decl': {
        const scal = TY.some(t => t[2] === q.ty), out = []; for (const i of q.it) {
          if (hObj[i.n] && q.it.length === 1) return []; if (hShow && norm(slice(q)) === HELP.oled) return [];
          if (i.d.length > 1) return [line(q)]; if (i.d.length) { if (!scal || i.v && i.v.t !== 'raw') return [line(q)]; out.push(bl('v_arr', { T: q.ty, N: i.n, S: i.d[0], V: i.v ? norm(slice(i.v).replace(/\/\/.*$/gm, '').replace(/^\{|\}$/g, '')) : '' })); }
          else if (!scal) { if (i.v || /[*&]/.test(q.ty) || /^(const|static|volatile) /.test(q.ty)) return [line(q)]; out.push(bl('d_obj', { C: q.ty, N: i.n, A: i.ctor || '' })); } else if (i.ctor !== undefined) return [line(q)]; else out.push(i.v ? bl('v_decl', { T: q.ty, N: i.n }, { V: put(i.v, B.v_decl[4][2]) }) : bl('v_decl0', { T: q.ty, N: i.n }));
        } if (q.cm) out[out.length - 1].icons = { comment: { text: q.cm, pinned: false, height: 70, width: 220 } }; return out;
      }
      case 'expr': {
        const x = q.x; if (skip.has(norm(slice(q)))) return [];
        if (x.t === 'asg') { if (x.l.t === 'id') { if (x.op === '=') return [bl('v_set', { N: x.l.v }, { V: put(x.r, B.v_set[4][1]) }, q.cm)]; if (opt(B.v_add[4][1], x.op)) return [bl('v_add', { N: x.l.v, O: x.op }, { V: put(x.r, B.v_add[4][2]) }, q.cm)]; } if (x.l.t === 'idx' && x.l.o.t === 'id' && x.op === '=') return [bl('v_seti', { N: x.l.o.v }, { I: put(x.l.i, { sh: 'l_num' }), V: put(x.r, { sh: 'l_num' }) }, q.cm)]; return [line(q)]; }
        if ((x.t === 'post' || x.t === 'un') && /^(\+\+|--)$/.test(x.op) && x.a.t === 'id') return [bl('v_add', { N: x.a.v, O: x.op === '++' ? '+=' : '-=' }, { V: { shadow: bl('l_num', { V: '1' }) } }, q.cm)];
        if (x.t === 'call' || x.t === 'meth') { const b = call('s', x, q.cm); if (b) return [b]; } return [line(q)];
      }
    }
    return [line(q)];
  }
  /* programme : réglages, fonctions, démarrage, boucle */
  const known = new Set(top.filter(q => q.t === 'decl').map(q => q.ty).concat(hShow ? ['Adafruit_SSD1306'] : [])), inc = top.filter(q => q.t === 'pre' && /^#\s*include/.test(q.v)).map(q => (/[<"](.+?)[>"]/.exec(q.v) || [])[1]).filter(Boolean), gone = new Set(); known.forEach(c => { if (LIB[c] && LIB[c].every(h => inc.includes(h))) LIB[c].forEach(h => gone.add(h)); });
  const vars = [], tops = []; for (const q of top) { if (q.t === 'pre') { const h = /^#\s*include\s*[<"](.+?)[>"]/.exec(q.v); if (h) { if (!gone.has(h[1])) vars.push(bl('d_inc', { V: h[1] }, null, q.cm)); } else vars.push(bl('r_line', { V: q.v }, null, q.cm)); } else if (q.t !== 'fun') vars.push(...stm(q)); else if (!RTY.some(t => t[2] === q.ty)) { vars.push(line(q)); q.out = 1; } }
  if (vars.length) tops.push(bl('p_vars', null, { DO: seq(vars) })); const F = n => funs.get(n) || { a: [] };
  funs.forEach((q, n) => { if (n === 'setup' || n === 'loop' || hDist && n === 'lireDistance' || hShow && n === 'ecrire') return; if (q.out) return; tops.push(bl('f_def', { T: q.ty, N: n, P: q.p }, { DO: seq(stms(q.a)) }, q.c)); });
  tops.push(bl('p_setup', null, { DO: seq(stms(F('setup').a)) }, F('setup').c), bl('p_loop', null, { DO: seq(stms(F('loop').a)) }, F('loop').c)); tops.forEach((b, i) => { b.x = 24; b.y = 24 + i * 260; });
  return { blocks: { languageVersion: 0, blocks: tops } };
}

/* ------------------------------------------------------------ départs : vierge, à compléter, prêt */
/* garde les réglages, les fonctions et le démarrage ; vide la boucle et dit ce qu'il reste à faire */
function skeleton(src, todo) {
  const q = parse(src).find(f => f.t === 'fun' && f.n === 'loop'); if (!q) return src; const s = src.indexOf('{', q.s) + 1;
  return src.slice(0, s) + '\n' + (todo || []).map(l => '  // ' + l + '\n').join('') + '\n' + src.slice(q.e - 1);
}
/* blocs qui servent dans ce programme, sans les noms propres à la correction */
function palette(src) {
  const seen = []; const walk = b => { if (!b || typeof b !== 'object') return; if (Array.isArray(b)) return b.forEach(walk); if (b.type && B[b.type] && !seen.includes(b.type)) seen.push(b.type); Object.values(b).forEach(walk); }; try { walk(toBlocks(src)); } catch (e) { return []; }
  return seen.filter(t => !/^(p_|[fo]_(call|val|def)|r_|d_|v_get|l_(num|pin|lvl|str|bool)$|s_note)/.test(t));
}
/* programme dit avec des mots, pour la lecture à voix haute et les lecteurs d'écran */
function outline(state, ar) {
  const L = [], txt = b => { if (!b) return ar ? 'فراغ' : 'vide'; const d = B[b.type]; if (!d) return ''; return d[ar ? 3 : 2].split('\n')[0].replace(/%(\d)(b?)/g, (_, n) => { const a = d[4][n - 1]; if (!a || a.k === 's') return ''; if (a.k === 'v') return txt(kid(b, a.n)); const v = fld(b, a.n); if (a.k === 'd') { const o = a.o.find(q => q[2] === v); return o ? o[ar ? 1 : 0] : v; } return v; }).replace(/\s+/g, ' ').trim(); };
  const walk = (bs, k) => bs.forEach(b => { L.push([k, txt(b)]); const s = B[b.type] ? B[b.type][4].filter(a => a.k === 's') : []; s.forEach((a, i) => { if (i) L.push([k, ar ? 'وإلا' : 'sinon']); walk(chain(kid(b, a.n)), k + 1); }); });
  walk((state.blocks && state.blocks.blocks || []).filter(b => B[b.type] && B[b.type][1] === 'h'), 0); return L;
}
const api = { B, CATS, VIERGE, PINS, toCode, toBlocks, parse, skeleton, palette, outline, ParseError };
if (typeof module !== 'undefined') module.exports = api; else root.HubBlocs = api;
})(typeof window !== 'undefined' ? window : globalThis);

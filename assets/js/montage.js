/* Hub STEM4ALL · monter soi-même sur la plaque d'essai, étiquettes de la scène, découverte de la carte · by TunBraille · Project STEM4ALL
   L'élève choisit un trou en le touchant dans la scène, ou dans des listes (clavier, lecteur d'écran). La vérification est dans plaque.js. */
(function (root) {
'use strict';
const CO = { r: ['rouge', 'الأحمر'], k: ['noir', 'الأسود'], y: ['jaune', 'الأصفر'], g: ['vert', 'الأخضر'], b: ['bleu', 'الأزرق'], o: ['orange', 'البرتقالي'], p: ['violet', 'البنفسجي'], w: ['blanc', 'الأبيض'], n: ['marron', 'البنّي'] };
/* une patte dans une phrase */
const PATTE = {
  res: { a: ['une patte', 'ساقاً'], b: ['l’autre patte', 'الساق الأخرى'] }, ldr: { a: ['une patte', 'ساقاً'], b: ['l’autre patte', 'الساق الأخرى'] }, fsr: { a: ['une broche', 'منفذاً'], b: ['l’autre broche', 'المنفذ الآخر'] },
  led: { a: ['la patte longue (+)', 'الساق الطويلة (+)'], k: ['la patte courte (−)', 'الساق القصيرة (−)'] }, diode: { a: ['la patte sans anneau (+)', 'الساق البعيدة عن الحلقة (+)'], k: ['la patte côté anneau (−)', 'الساق القريبة من الحلقة (−)'] }, buzzer: { '+': ['la patte +', 'الساق +'], '-': ['la patte −', 'الساق −'] },
  button: { a: ['le côté gauche du bouton', 'الجهة اليسرى للزر'], b: ['le côté droit du bouton', 'الجهة اليمنى للزر'] }, pot: { a: ['la patte de gauche', 'الساق اليسرى'], w: ['la patte du milieu', 'الساق الوسطى'], b: ['la patte de droite', 'الساق اليمنى'] },
  rgb: { r: ['la patte du rouge', 'ساق الأحمر'], g: ['la patte du vert', 'ساق الأخضر'], b: ['la patte du bleu', 'ساق الأزرق'], k: ['la patte longue (−)', 'الساق الطويلة (−)'] }, npn: { b: ['la patte B', 'الساق B'], c: ['la patte C', 'الساق C'], e: ['la patte E', 'الساق E'] },
  tmp36: { vcc: ['la patte de gauche (+)', 'الساق اليسرى (+)'], out: ['la patte du milieu (mesure)', 'الساق الوسطى (القياس)'], gnd: ['la patte de droite (−)', 'الساق اليمنى (−)'] }, ir: { out: ['la patte de gauche (signal)', 'الساق اليسرى (الإشارة)'], gnd: ['la patte du milieu (−)', 'الساق الوسطى (−)'], vcc: ['la patte de droite (+)', 'الساق اليمنى (+)'] },
  sonar: { vcc: ['la broche VCC', 'المنفذ VCC'], trig: ['la broche Trig', 'المنفذ Trig'], echo: ['la broche Echo', 'المنفذ Echo'], gnd: ['la broche GND', 'المنفذ GND'] }, oled: { gnd: ['la broche GND', 'المنفذ GND'], vcc: ['la broche VCC', 'المنفذ VCC'], scl: ['la broche SCL', 'المنفذ SCL'], sda: ['la broche SDA', 'المنفذ SDA'] },
  ic595: Object.assign({}, ...[['qa', 'Q0'], ['qb', 'Q1'], ['qc', 'Q2'], ['qd', 'Q3'], ['qe', 'Q4'], ['qf', 'Q5'], ['qg', 'Q6'], ['qh', 'Q7'], ['gnd', 'GND'], ['q7s', 'Q7S'], ['mr', 'MR'], ['sh', 'SHCP'], ['st', 'STCP'], ['oe', 'OE'], ['ds', 'DS'], ['vcc', 'VCC']].map(([k, n]) => ({ [k]: ['la patte ' + n, 'الساق ' + n] }))),
  bar8: Object.assign({ gnd: ['la broche GND', 'المنفذ GND'] }, ...[...Array(8)].map((_, i) => ({ ['q' + i]: ['la LED ' + (i + 1), 'المصباح ' + (i + 1)] }))), keys: Object.assign({ gnd: ['le côté droit des touches', 'الجهة اليمنى للمفاتيح'] }, ...[['Do', 'دو'], ['Ré', 'ري'], ['Mi', 'مي'], ['Fa', 'فا'], ['Sol', 'صول'], ['La', 'لا'], ['Si', 'سي'], ['Do aigu', 'دو الحادّة']].map(([f, a], i) => ({ ['k' + i]: ['la touche ' + f, 'المفتاح ' + a] })))
};
/* bornes des modules posés à côté : le mot de tête donne l'article */
const bo = (N, fr, ar, mf = 'broche', ma = 'المنفذ') => Object.fromEntries(N.map(n => [n.toLowerCase(), [`${mf} ${n} ${fr}`, `${ma} ${n} ${ar}`]]));
const BORNE = {
  servo: { gnd: ['trou marron du servo', 'ثقب السلك البنّي للسيرفو'], vcc: ['trou rouge du servo', 'ثقب السلك الأحمر للسيرفو'], sig: ['trou orange du servo', 'ثقب السلك البرتقالي للسيرفو'] },
  motor: { '+': ['patte + du moteur', 'الطرف + للمحرّك'], '-': ['patte − du moteur', 'الطرف − للمحرّك'] }, battery: { '+': ['borne + de la pile', 'القطب + للبطارية'], '-': ['borne − de la pile', 'القطب − للبطارية'] }, lampe: { '+': ['vis de gauche de l’ampoule', 'البرغي الأيسر للمصباح'], '-': ['vis de droite de l’ampoule', 'البرغي الأيمن للمصباح'] }, meter: { '+': ['fiche rouge du multimètre', 'المقبس الأحمر لجهاز القياس'], '-': ['fiche noire du multimètre', 'المقبس الأسود لجهاز القياس'] },
  soil: { gnd: ['fil GND du capteur', 'السلك GND للحسّاس'], vcc: ['fil VCC du capteur', 'السلك VCC للحسّاس'], out: ['fil OUT du capteur', 'السلك OUT للحسّاس'] }, uln: Object.assign(bo(['IN1', 'IN2', 'IN3', 'IN4'], 'du pilote', 'للمشغّل'), { '+': ['broche + du pilote', 'المنفذ + للمشغّل'], '-': ['broche − du pilote', 'المنفذ − للمشغّل'] }),
  lcd: bo(['GND', 'VCC', 'SDA', 'SCL'], 'de l’écran', 'للشاشة'), rtc: bo(['SCL', 'SDA', 'VCC', 'GND'], 'de l’horloge', 'للساعة'), pir: bo(['GND', 'OUT', 'VCC'], 'du détecteur', 'للكاشف'), relay: Object.assign(bo(['VCC', 'GND', 'IN'], 'du relais', 'للمرحّل'), bo(['NO', 'COM', 'NC'], 'du relais', 'للمرحّل', 'vis', 'البرغي')),
  rfid: Object.assign(bo(['SDA', 'SCK', 'MOSI', 'MISO', 'GND', 'RST'], 'du lecteur', 'للقارئ'), { vcc: ['broche 3.3V du lecteur', 'المنفذ 3.3V للقارئ'] }), joy: Object.assign(bo(['GND', 'SW'], 'du joystick', 'لعصا التحكّم'), { vcc: ['broche +5V du joystick', 'المنفذ +5V لعصا التحكّم'], x: ['broche VRx du joystick', 'المنفذ VRx لعصا التحكّم'], y: ['broche VRy du joystick', 'المنفذ VRy لعصا التحكّم'] })
};
const LA = { res: ['la résistance', 'المقاومة'], led: ['la LED', 'مصباح LED'], ldr: ['la photorésistance', 'المقاومة الضوئية'], diode: ['la diode', 'الديود'], buzzer: ['le buzzer', 'الطنّان'], fsr: ['le capteur de force', 'حسّاس القوّة'] };
/* une pièce rigide entre d'un seul geste : comment la tenir, et où va sa patte repère ({c}) */
const POSEE = {
  button: ['Pose-le à cheval sur le sillon. Ses pattes de gauche vont {c}.', 'ضعه فوق الأخدود. ساقاه اليسريان {c}.'],
  pot: ['Le bouton est en haut. Sa patte de gauche va {c}.', 'الزر الدوّار إلى أعلى. ساقه اليسرى {c}.'],
  rgb: ['Sa patte la plus longue va {c}. La patte du rouge est seule, à sa droite.', 'ساقه الأطول {c}. ساق الأحمر وحدها على يمينها.'],
  npn: ['L’écriture est tournée vers toi. Sa patte de gauche, B, va {c}.', 'الكتابة نحوك. ساقه اليسرى B {c}.'],
  tmp36: ['La face plate est tournée vers toi. Sa patte de gauche va {c}.', 'الوجه المسطّح نحوك. ساقه اليسرى {c}.'],
  ir: ['La bosse est tournée vers toi. Sa patte de gauche va {c}.', 'الجزء البارز نحوك. ساقه اليسرى {c}.'],
  sonar: ['Ses deux yeux sont tournés vers toi. Sa broche de gauche, VCC, va {c}.', 'عيناه نحوك. منفذه الأيسر VCC {c}.'],
  oled: ['L’écran est tourné vers toi. Sa broche de gauche, GND, va {c}.', 'الشاشة نحوك. منفذها الأيسر GND {c}.'],
  fsr: ['La pastille ronde sort de la plaque, vers toi. Sa broche de gauche va {c}.', 'القرص الدائري خارج اللوحة نحوك. منفذه الأيسر {c}.'],
  ic595: ['Pose-la à cheval sur le sillon, son encoche à gauche. Sa première patte va {c}.', 'ضعها فوق الأخدود، والشقّ الصغير إلى اليسار. ساقها الأولى {c}.'],
  bar8: ['Les LED sont tournées vers toi. Sa première broche va {c}.', 'المصابيح نحوك. منفذها الأول {c}.'],
  keys: ['Huit petits boutons à cheval sur le sillon. Le premier, le do, va {c}. Leurs petits fils noirs vont au rail −.', 'ثمانية أزرار صغيرة فوق الأخدود. الأول، نغمة دو، {c}. أسلاكها السوداء الصغيرة تذهب إلى خطّ −.']
};

root.HubMontageUI = A => {
  const { $, $$, x, lx, esc, ic, store } = A, P = root.HubPlaque, K = root.HUB_CARTE, m = t => root.HubSchemas.mots(t, x(0, 1) === 1), maj = s => s.charAt(0).toUpperCase() + s.slice(1);
  let M = null, voix = store.get('stem4all-voix', false), sel = { l: 'a', c: '1', b: 'D13', t: '' };
  const L = () => { const l = A.lab(); return l && l.M && l.id === A.cur() ? l.M : A.L(); }, st = () => A.stage(), type = id => L().p[id][0], sorte = e => P.estTrou(e) ? 'trou' : e.startsWith('uno.') ? 'carte' : 'module', part = e => [e.slice(0, e.indexOf('.')), e.slice(e.indexOf('.') + 1)];

  /* ------------------------------------------------------------ noms */
  /* quand un montage se sert des deux moitiés de la plaque, une colonne se dit avec ses rangées */
  const deux = () => { const o = L(); if (deux.o !== o) { deux.o = o; deux.v = P.lire(o.w).some(w => w.slice(0, 2).some(e => P.estTrou(e) && /^[f-j]/.test(P.trouDe(e)))); } return deux.v; };
  const colonne = h => { const t = P.trou(h); return t.rail ? x(`rail ${t.rail === '+' ? '+' : '−'}`, `خطّ ${t.rail === '+' ? '+' : '−'}`) : deux() ? (t.z === 'B' ? x(`colonne ${t.c} (rangées a à e)`, `العمود ${t.c} (الصفوف من a إلى e)`) : x(`colonne ${t.c} (rangées f à j)`, `العمود ${t.c} (الصفوف من f إلى j)`)) : x(`colonne ${t.c}`, `العمود ${t.c}`); };
  /* « c12 », ou « le trou 6 du rail + du bas » */
  const nomTrou = h => { const t = P.trou(h); return t.rail ? x(`le trou ${t.n} du rail ${t.rail === '+' ? '+' : '−'} du ${t.z === 'B' ? 'bas' : 'haut'}`, `الثقب ${t.n} من خطّ ${t.rail === '+' ? '+' : '−'} ${t.z === 'B' ? 'السفلي' : 'العلوي'}`) : h; };
  const broche = t => /^(GND\d?|5V|3V3|VIN|AREF|SDA|SCL|IOREF|RST)$/.test(t) ? K.court(t) : x(`broche ${K.court(t)}`, `المنفذ ${K.court(t)}`);
  const bout = e => { const k = sorte(e); return k === 'trou' ? colonne(P.trouDe(e)) : k === 'carte' ? broche(part(e)[1]) : lx(BORNE[type(part(e)[0])][part(e)[1]]); };
  const FEM = /^(broche|colonne|patte|borne|vis|fiche)/, MAS = /^(rail|trou|fil)/, mot = (e, d, u) => { const b = bout(e); return x((FEM.test(b) ? d + ' la ' : MAS.test(b) ? u + ' ' : d + ' ') + b, b); }, du = e => mot(e, 'de', 'du'), au = e => mot(e, 'à', 'au'), le = e => { const b = bout(e); return x((FEM.test(b) ? 'la ' : MAS.test(b) ? 'le ' : '') + b, b); };
  /* « dans la colonne 12 », « dans le rail − » */
  const dans = h => { const c = colonne(h); return x(`dans ${P.trou(h).rail ? 'le' : 'la'} ${c}`, `${P.trou(h).rail ? 'على' : 'في'} ${c}`); }, laCol = h => { const c = colonne(h); return x(`${P.trou(h).rail ? 'le' : 'la'} ${c}`, c); };
  const la = id => LA[type(id)] ? lx(LA[type(id)]) : A.name(id), patte = (s, n) => lx((PATTE[s.type] || {})[n] || ['une patte', 'ساقاً']);
  /* même patte, au début d'une consigne */
  const tete = (s, n) => P.SYM[s.type] || !PATTE[s.type] ? (Object.keys(M.q).length ? x('Deuxième patte', 'الساق الثانية') : x('Première patte', 'الساق الأولى')) : maj(patte(s, n));
  const nom = s => s.k === 'p' ? A.name(s.id) : x(`Fil ${CO[s.c][0]}`, `السلك ${CO[s.c][1]}`);
  /* bouts d'un fil de l'étape, avec la bonne colonne même si le montage est décalé */
  const sans = s => M ? P.oter(M.E, s) : { t: {}, f: {} }, bouts = s => s.n.map(n => { const c = P.cible(L(), sans(s), s, n); return c.e || 'bb.' + c.h; });
  function consigne(s) {
    if (s.k === 'f') { const [a, b] = bouts(s); return x(`Il va ${du(a)} ${au(b)}.`, `يصل بين ${bout(a)} و${bout(b)}.`); }
    if (s.rig) return lx(POSEE[s.type]).replace('{c}', dans(P.cible(L(), sans(s), s, s.n[0]).h));
    const q = {}, E = sans(s), C = s.n.map(n => { const h = !M.err && M.q[n] || P.cible(L(), E, s, n, q).h; q[n] = h; return dans(h); }); return P.SYM[s.type] ? x(`Une patte ${C[0]}, l’autre ${C[1]}. Elle n’a pas de sens.`, `ساق ${C[0]} والأخرى ${C[1]}. ليس لها اتجاه.`) : maj(s.n.map((n, i) => `${patte(s, n)} ${C[i]}`).join(x(', ', '، '))) + '.';
  }
  const fini = () => !!M && M.n >= M.S.length, cour = () => M && !fini() ? M.S[M.n] : null;
  /* prochain geste : quel bout, et où */
  function geste(apres) { const s = cour(); if (!s || M.err && !apres) return null; const E = M.mal ? P.oter(M.E, s) : M.E, q = M.mal ? {} : M.q, n = s.n.find(k => q[k] === undefined), c = P.cible(L(), E, s, n, s.k === 'p' ? q : {}); return { s, n, e: c.e, h: c.h, bande: c.bande, de: c.de, sorte: c.e ? sorte(c.e) : 'trou' }; }
  function appel(g) {
    const q = g.s.k === 'p' && !g.s.rig ? x(`${tete(g.s, g.n)} : `, `${tete(g.s, g.n)}: `) : '';
    return q + (g.sorte === 'trou' ? P.trou(g.h).rail ? x(`touche un trou du ${colonne(g.h)}.`, `المس ثقباً في ${colonne(g.h)}.`) : x(`touche un trou de la ${colonne(g.h)}. Par exemple ${g.h}.`, `المس ثقباً في ${colonne(g.h)}. مثلاً ${g.h}.`) : g.sorte === 'carte' ? x(`touche ${le(g.e)} sur la carte.`, `المس ${bout(g.e)} على البطاقة.`) : x(`touche ${le(g.e)}.`, `المس ${bout(g.e)}.`));
  }
  /* pourquoi l'étape ne va pas, en une ou deux phrases */
  function raison(v, s) {
    const A1 = e => { const [id, t] = part(e); return L().b && L().b[id] ? (P.SYM[type(id)] && LA[type(id)] ? la(id) : lx((PATTE[type(id)] || {})[t] || LA[type(id)] || ['la pièce', 'القطعة'])) : bout(e); };
    switch (v.c) {
      case 'cache': return x(`Le trou ${v.h} est caché sous une pièce. Prends un autre trou de la même colonne.`, `الثقب ${v.h} مخفي تحت قطعة. خذ ثقباً آخر من العمود نفسه.`);
      case 'rail': return x('Cette pièce se pose dans les colonnes numérotées, pas sur un rail.', 'هذه القطعة توضع في الأعمدة المرقّمة وليس على خطّ + أو −.');
      case 'cote': return v.z === 'B' ? x('Pose-la de l’autre côté du sillon, dans les rangées a à e.', 'ضعها في الجهة الأخرى من الأخدود، في الصفوف من a إلى e.') : x('Pose-la de l’autre côté du sillon, dans les rangées f à j.', 'ضعها في الجهة الأخرى من الأخدود، في الصفوف من f إلى j.');
      case 'bord': return x('La pièce dépasse de la plaque. Choisis une colonne plus proche du milieu.', 'تخرج القطعة عن اللوحة. اختر عموداً أقرب إلى الوسط.');
      case 'plein': return x(`Il n’y a pas la place ici : le trou ${v.h} est déjà pris. Décale la pièce.`, `لا يوجد مكان هنا: الثقب ${v.h} مشغول. حرّك القطعة قليلاً.`);
      case 'signe': return v.r === '+' ? x('Ici, il faut le rail +, celui de la ligne rouge.', 'هنا نحتاج إلى خطّ +، وهو الخطّ الأحمر.') : x('Ici, il faut le rail −, celui de la ligne bleue.', 'هنا نحتاج إلى خطّ −، وهو الخطّ الأزرق.');
      case 'pasrail': return x(`Ici, il faut une colonne numérotée, pas un rail : ${laCol(v.b)}.`, `هنا نحتاج إلى عمود مرقّم وليس إلى خطّ تغذية: ${colonne(v.b)}.`);
      case 'pris': return P.trou(v.h) && P.trou(v.h).rail ? x('Ce trou est déjà pris. Prends un autre trou du même rail.', 'هذا الثقب مشغول. خذ ثقباً آخر من الخطّ نفسه.') : x(`Le trou ${v.h} est déjà pris. Prends un autre trou de la même colonne.`, `الثقب ${v.h} مشغول. خذ ثقباً آخر من العمود نفسه.`);
      case 'sorte': return v.v === 'trou' ? x('Il faut un trou de la plaque d’essai.', 'نحتاج إلى ثقب في لوحة التجارب.') : v.v === 'carte' ? x('Il faut une broche de la carte Arduino.', 'نحتاج إلى منفذ في بطاقة Arduino.') : x('Il faut un trou du connecteur noir de la pièce.', 'نحتاج إلى ثقب في الموصّل الأسود للقطعة.');
      case 'meme': return x(`Les deux pattes sont dans ${P.trou(v.h).rail ? 'le même' : 'la même'} ${colonne(v.h)}. Ces trous sont déjà reliés entre eux : le courant ne passerait pas par la pièce. Écarte les pattes.`, `الساقان في ${colonne(v.h)} نفسه. هذه الثقوب موصولة ببعضها أصلاً، فلن يمرّ التيار في القطعة. باعد بين الساقين.`);
      case 'loin': return x('C’est trop loin : les pattes n’arrivent pas jusque-là. Choisis deux trous plus proches.', 'بعيد جداً: لا تصل الساقان إلى هناك. اختر ثقبين أقرب.');
      case 'pres': return x('C’est trop serré : le corps de la pièce ne passe pas. Écarte les pattes.', 'المكان ضيّق: لا يتّسع لجسم القطعة. باعد بين الساقين.');
      case 'envers': return s.type === 'led' ? x('La LED est à l’envers. La patte longue (+) va du côté de la broche, la patte courte (−) du côté de GND.', 'مصباح LED مقلوب. الساق الطويلة (+) من جهة المنفذ، والساق القصيرة (−) من جهة GND.') : x('La pièce est à l’envers. Échange ses deux pattes.', 'القطعة مقلوبة. بدّل بين ساقيها.');
      case 'court': return x('Attention : 5V et GND se touchent. C’est un court-circuit. Retire ce fil.', 'انتبه: 5V وGND متلامسان. هذه دارة قصيرة. انزع هذا السلك.');
      case 'broche': return x(`Ce fil doit aller ${au(v.veut)}. Tu as choisi ${le(v.a)}.`, `هذا السلك يذهب إلى ${bout(v.veut)}. لقد اخترت ${bout(v.a)}.`);
      case 'sillon': return x('C’est la bonne colonne, mais de l’autre côté du sillon. Les trous a à e ne sont pas reliés aux trous f à j.', 'هذا هو العمود الصحيح، لكن من الجهة الأخرى للأخدود. الثقوب من a إلى e غير موصولة بالثقوب من f إلى j.');
      case 'touche': return x(`${maj(A1(v.moi))} est ${dans(v.a)}. ${maj(A1(v.autre))} est ${dans(v.b)}. Pour se toucher, ils doivent être au même endroit.`.replace(/ils( doivent.*)$/, /^l[ae’] ?(patte|résistance|photo|broche|touche|LED|diode|autre)/.test(A1(v.moi)) && /^l[ae’] ?(patte|résistance|photo|broche|touche|LED|diode|autre)/.test(A1(v.autre)) ? 'elles$1' : 'ils$1').replace('au même endroit', P.trou(v.b).rail ? 'sur le même rail' : 'dans la même colonne'), `${A1(v.moi)} في ${colonne(v.a)}. ${A1(v.autre)} في ${colonne(v.b)}. لكي تتلامسا يجب أن تكونا في العمود نفسه.`);
      case 'fil': return x(`Ce fil arrive ${dans(v.a)}. Il doit ${v.autre ? `toucher ${v.autre.length > 1 ? A1(v.autre.join('.')) : 'l’autre fil'}, ${dans(v.b)}` : `aller ${dans(v.b)}`}.`, `يصل هذا السلك إلى ${colonne(v.a)}. يجب أن ${v.autre ? `يلمس ${v.autre.length > 1 ? A1(v.autre.join('.')) : 'السلك الآخر'} ${dans(v.b)}` : `يذهب إلى ${colonne(v.b)}`}.`);
      case 'trop': return x(`Ici, ${A1(v.moi)} touche aussi ${A1(v.autre)}. Choisis une autre colonne.`, `هنا ${A1(v.moi)} تلمس أيضاً ${A1(v.autre)}. اختر عموداً آخر.`);
      default: return x('Ce n’est pas encore le bon montage. Reprends cette étape.', 'ليس هذا هو التركيب الصحيح بعد. أعد هذه الخطوة.');
    }
  }

  /* ------------------------------------------------------------ gestes */
  const dire = t => { if (voix) A.say(t); else A.live(t); };
  const annonce = () => { const s = cour(), g = geste(); if (s && g) dire(x(`Étape ${M.n + 1} sur ${M.S.length}. ${nom(s)}. ${consigne(s)} ${appel(g)}`, `الخطوة ${M.n + 1} من ${M.S.length}. ${nom(s)}. ${consigne(s)} ${appel(g)}`)); };
  function commence() { M = { S: P.etapes(L()), n: 0, E: { t: {}, f: {} }, q: {}, err: null, ok: '' }; A.remonte(M.E); pane(); vise(); annonce(); }
  function quitte(garde) { if (!M) return; M = null; if (st()) st().reperes(null); if (!garde) { A.remonte(null); if (st()) st().viser(null); } }
  /* e : 'bb.a10', 'uno.D13' ou 's.sig' */
  function choisir(e) {
    const s = cour(); if (!s) return false; if (M.err) { M.err = null; if (M.mal) { M.E = P.oter(M.E, s); M.mal = 0; A.remonte(M.E); } }
    const g = geste(), k = sorte(e); if (s.k === 'p' && k !== 'trou') return rate({ c: 'sorte', v: 'trou' });
    if (s.rig) { const R = P.rigide(L(), M.E, s, P.trouDe(e)); if (!R.t) return rate(R); const E = { t: Object.assign({}, M.E.t, { [s.id]: R.t }), f: M.E.f }, v = P.verifie(L(), E, s); M.E = E; A.remonte(E); if (v) { M.mal = 1; return rate(v); } suite(s, E); return true; }
    const n = P.lequel(L(), M.E, s, M.q, e); if (n === undefined) return rate({ c: 'sorte', v: g.sorte });
    if (k === 'trou') { const h = P.trouDe(e); if (P.occupes(M.E)[h] || Object.values(M.q).includes(h) || Object.values(M.q).includes(e)) return rate({ c: 'pris', h }); if (P.caches(L(), M.E)[h]) return rate({ c: 'cache', h }); }
    M.q[n] = s.k === 'p' ? P.trouDe(e) : e; M.ok = ''; if (s.n.some(i => M.q[i] === undefined)) { pane(); vise(); const q = geste(); dire(appel(q)); return true; }
    const E = { t: Object.assign({}, M.E.t), f: Object.assign({}, M.E.f) }; if (s.k === 'p') E.t[s.id] = Object.assign({}, M.q); else E.f[s.i] = s.n.map(i => M.q[i]);
    const v = P.verifie(L(), E, s); M.q = {}; if (v && /loin|pres/.test(v.c)) return rate(v); M.E = E; A.remonte(E); if (v) { M.mal = 1; return rate(v); } suite(s, E); return true;
  }
  /* étape réussie : on dit pourquoi, puis on passe à la suivante */
  function suite(s, E) {
    let t = ''; const h = s.k === 'p' ? Object.values(E.t[s.id]) : E.f[s.i].filter(P.estTrou).map(P.trouDe);
    for (const a of h) { const o = P.occupes(P.oter(E, s)), b = Object.keys(o).find(q => q !== a && P.trou(q) && P.bande(q) === P.bande(a)); if (b && !P.trou(a).rail) { t = x(`${a} et ${b} sont dans la même colonne : ils se touchent.`, `${a} و${b} في العمود نفسه: هما متلامسان.`); break; } }
    M.ok = x('C’est bon. ', 'أحسنت. ') + t; M.n++; if (fini()) { M.ok = ''; if (st()) { st().reperes(null); st().viser(null); } pane(); dire(finTxt()); const b = $('#mo-suite'), z = b && b.getBoundingClientRect(); if (z && (z.top > innerHeight - 40 || z.bottom < 40)) A.toast(x('Montage terminé. Descends pour continuer.', 'اكتمل التركيب. انزل للمتابعة.'), 4000); if (b) b.focus({ preventScroll: true }); return; } pane(); vise(); annonce();
  }
  const finTxt = () => x('Montage terminé. ', 'اكتمل التركيب. ') + (L().fin ? lx(L().fin) : '');
  function rate(v) { M.err = raison(v, cour()); pane(); if (!M.mal) { M.err2 = M.err; } dire(M.err); vise(); return true; }
  function montre() { const s = cour(); if (!s) return; if (M.mal) { M.E = P.oter(M.E, s); M.mal = 0; } M.err = null; M.q = {}; M.E = P.poser(L(), M.E, s); A.remonte(M.E); suite(s, M.E); }
  function reprend() { const s = cour(); if (!s) return; if (M.mal) { M.E = P.oter(M.E, s); M.mal = 0; A.remonte(M.E); } M.err = null; M.q = {}; pane(); vise(); annonce(); }
  /* repères et cadrage : la caméra va au prochain geste */
  function vise() {
    const S = st(), H = root.HubCarte; if (!S || !H || !S.obj.uno) return; const R = [], bb = S.obj.bb, W = h => H.trou(h).applyMatrix4(bb.g.matrixWorld), pos = e => sorte(e) === 'trou' ? W(P.trouDe(e)) : S.obj[part(e)[0]].terms[part(e)[1]].clone().applyMatrix4(S.obj[part(e)[0]].g.matrixWorld), col = A.css('--accent') || '#1456A6';
    if (!M || fini()) { S.reperes(null); return; } (M.mal ? [] : Object.values(M.q)).forEach(v => { R.push({ p: pos(/^\w+\./.test(v) ? v : 'bb.' + v), col: '#1F8A4C', fixe: 1 }); });
    const g = geste(1); if (!g) { S.reperes(R); return; } const p = g.e ? pos(g.e) : W(g.h); if (g.h) { const V = P.voisins(g.h).map(W), t = P.trou(g.h); if (!t.rail) { const c = V[0].clone().lerp(V[4], 0.5); R.push({ p: c, large: [0.3, 1.62], col }); } } R.push({ p, col }); S.reperes(R);
    const V = p.clone(), d = g.h ? 1.9 : 1.5, pts = [V.clone().set(p.x - d, p.y, p.z - d * 0.5), V.clone().set(p.x + d, p.y, p.z + d * 0.5)]; if (g.de && g.s.k === 'p') pts.push(p); S.viser(pts, A.petit() ? 1.25 : 1.5);
  }
  /* clic dans la scène : le trou, la broche ou la borne le plus proche du doigt, même si une pièce ou un fil le cache.
     On cherche d'abord ce que l'étape attend ; ailleurs, il faut viser juste. */
  function touche() {
    const g0 = cour(); if (!g0 || A.onglet() !== 'w') return false; const S = st(), H = root.HubCarte; if (!S || !S.obj.uno) return false; const X = (S.ptr.x + 1) / 2 * S.el.clientWidth, Y = (1 - S.ptr.y) / 2 * S.el.clientHeight, B = { trou: null, carte: null, module: null };
    const essaie = (k, e, p) => { const [a, b, ok] = S.ecran(p); if (!ok) return; const d = Math.hypot(a - X, b - Y); if (!B[k] || d < B[k][0]) B[k] = [d, e]; };
    if (S.obj.bb) { const m = S.obj.bb.g.matrixWorld; P.TROUS.forEach(h => essaie('trou', 'bb.' + h, H.trou(h).applyMatrix4(m))); } for (const id in S.obj) { const o = S.obj[id], ty = L().p[id] && type(id); if (id === 'uno') for (const t in o.terms) essaie('carte', 'uno.' + t, o.terms[t].clone().applyMatrix4(o.g.matrixWorld)); else if (BORNE[ty] && !(L().b && L().b[id])) for (const t in BORNE[ty]) if (o.terms[t]) essaie('module', id + '.' + t, o.terms[t].clone().applyMatrix4(o.g.matrixWorld)); }
    const veut = g0.k === 'p' ? ['trou'] : [...new Set(g0.n.filter(i => M.q[i] === undefined).map(i => sorte(P.complet(L()).f[g0.i][i])))], pres = (l, r) => l.filter(v => v && v[0] < r).sort((u, v) => u[0] - v[0])[0], c = pres(veut.map(k => B[k]), 26) || pres(Object.values(B), 13); return c ? choisir(c[1]) : true;
  }

  /* ------------------------------------------------------------ panneau « Monter » */
  const bouton = (a, i, t, c = '') => `<button class="btn ${c}" ${a}>${i ? ic(i) : ''}${t}</button>`;
  function listes(g) {
    const o = (v, t, s) => `<option value="${v}"${v === s ? ' selected' : ''}>${t}</option>`; let c;
    if (g.sorte === 'trou') { const r = P.trou('+b1') ? [['+b', x('rail + (bas)', 'خطّ + (أسفل)')], ['-b', x('rail − (bas)', 'خطّ − (أسفل)')], ['+h', x('rail + (haut)', 'خطّ + (أعلى)')], ['-h', x('rail − (haut)', 'خطّ − (أعلى)')]] : []; c = `<label>${x('Rangée', 'الصفّ')}<select class="inp" id="mo-l">${'abcdefghij'.split('').map(q => o(q, q, sel.l)).join('')}${r.map(q => o(q[0], q[1], sel.l)).join('')}</select></label><label>${x('Colonne', 'العمود')}<select class="inp" id="mo-c">${Array.from({ length: 30 }, (_, i) => o(String(i + 1), i + 1, sel.c)).join('')}</select></label>`; }
    else if (g.sorte === 'carte') c = `<label>${x('Broche', 'المنفذ')}<select class="inp" id="mo-b" dir="ltr">${[...K.H, ...K.L].filter(q => q !== '|').map(q => o(q, K.court(q), sel.b)).join('')}</select></label>`;
    else { const [id] = part(g.e), T = BORNE[type(id)]; c = `<label>${x('Trou du connecteur', 'ثقب الموصّل')}<select class="inp" id="mo-t">${Object.keys(T).map(q => o(id + '.' + q, lx(T[q]), sel.t)).join('')}</select></label>`; }
    return `<details class="mo-k"${M.liste ? ' open' : ''}><summary>${x('Choisir dans une liste', 'اختر من قائمة')}</summary><div><div class="mo-s">${c}${bouton('data-mo="met"', '', x('Placer', 'ضع'), 'pri')}</div></div></details>`;
  }
  function guide() {
    if (!M) return `<div class="mo-e"><p>${x('Le montage est prêt. Démonte-le et remonte-le toi-même : le Hub te guide trou par trou.', 'التركيب جاهز. فكّكه وأعد تركيبه بنفسك: يرشدك Hub ثقباً ثقباً.').replace('Hub', '<bdi>Hub</bdi>')}</p><p>${bouton('data-mo="go" id="mo-go"', 'cube', x('Je le monte', 'أركّبه بنفسي'), 'pri')}</p></div>`;
    if (fini()) return `<div class="done" role="status"><b>${x('Montage terminé', 'اكتمل التركيب')}</b>${L().fin ? `<span>${m(lx(L().fin))}</span>` : ''}<div class="mo-b"><button class="btn pri" id="mo-suite" data-t="${A.hasCode() ? 'p' : 'm'}" data-up>${A.hasCode() ? x('Programmer', 'أبرمج') : x('Calculer', 'أحسب')} ${ic('next', 'flip')}</button>${bouton('data-mo="go"', 'reset', x('Recommencer', 'أعد من البداية'))}</div></div>`;
    const s = cour(), g = geste(), im = s.k === 'p' ? `<img src="assets/img/pieces/${A.photo(s.type, L().p[s.id][2])}-s.webp" alt="" width="64" height="64">` : `<span class="mo-f" style="background:${A.COLORS[s.c]}" aria-hidden="true"></span>`;
    return `<section class="mo-e" aria-labelledby="mo-t0"><p class="mo-n">${x(`Étape ${M.n + 1} sur ${M.S.length}`, `الخطوة ${M.n + 1} من ${M.S.length}`)}</p><div class="mo-c">${im}<div><h3 id="mo-t0">${m(nom(s))}</h3><p>${m(consigne(s))}</p></div></div>
      ${M.ok && !M.err ? `<p class="mo-ok">${ic('check')}<span>${m(M.ok)}</span></p>` : ''}${M.err ? `<p class="err">${m(M.err)}</p>` : `<p class="mo-a">${m(maj(appel(g)))}</p>`}
      <div class="mo-b">${M.err ? bouton('data-mo="reprend" id="mo-r"', 'reset', x('Reprendre', 'أعد المحاولة'), 'pri') : ''}${bouton('data-mo="montre"', 'eye2', x('Montre-moi', 'أرني'))}<button class="btn ic" data-mo="lire" aria-label="${x('Lire l’étape', 'اقرأ الخطوة')}" title="${x('Lire l’étape', 'اقرأ الخطوة')}">${ic('say')}</button></div>
      ${g ? listes(g) : ''}</section>`;
  }
  const liste = () => M && !fini() ? `<ol class="mo-l">${M.S.map((s, i) => `<li class="${i < M.n ? 'ok' : i === M.n ? 'la' : ''}"${i === M.n ? ' aria-current="step"' : ''}>${i < M.n ? ic('check') : `<span aria-hidden="true">${i + 1}</span>`}${m(nom(s))}${i < M.n ? `<span class="sr">, ${x('fait', 'تمّ')}</span>` : ''}</li>`).join('')}</ol><div class="mo-b">${bouton('data-mo="tout"', 'cube', x('Monter pour moi', 'ركّبه لي'))}<label class="mo-v"><input type="checkbox" id="mo-voix"${voix ? ' checked' : ''}> ${x('Lire chaque étape à voix haute', 'اقرأ كل خطوة بصوت عالٍ')}</label></div>` : '';
  /* branchements : les pièces, puis les fils, que l'on peut débrancher */
  function tableau() {
    const l = A.lab(), E = l.E, W = l.S.wires, lieu = e => sorte(e) === 'trou' ? colonne(P.trouDe(e)) : bout(e), rang = (a, b, c, d) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td><td>${d || ''}</td></tr>`, R = [];
    const nue = v => v.replace(/^(la|le|l’) ?/, '').replace(/^patte |^broche |^LED (?=\d)/, '').trim();
    for (const id in E.t) {
      const T = Object.keys(E.t[id]).filter(q => !/'/.test(q)), ty = type(id), n = q => { const v = (PATTE[ty] || {})[q]; return P.SYM[ty] || !v ? '' : maj(x(nue(v[0]), v[1])) + x(' : ', ': '); }, trou = q => P.trou(E.t[id][q]).rail ? m(maj(colonne(E.t[id][q]))) : `<b dir="ltr">${E.t[id][q]}</b>`;
      if (T.length < 3) R.push(rang(m(A.name(id)), m(n(T[0])) + trou(T[0]), T[1] ? m(n(T[1])) + trou(T[1]) : '')); else R.push(`<tr><th scope="row">${m(A.name(id))}</th><td colspan="3"><span class="mo-pt">${T.map(q => `<span>${m(n(q))}${trou(q)}</span>`).join(' ')}</span></td></tr>`);
    }
    W.forEach((w, k) => { if (w.c === '-') return; const b = l.bouts[k], f = E.f[b.i], v = f.map(e => sorte(e) === 'trou' && !P.trou(P.trouDe(e)).rail ? `<b dir="ltr">${P.trouDe(e)}</b>` : m(maj(lieu(e)))); R.push(rang(`<span class="mo-p" style="background:${A.COLORS[w.c]}" aria-hidden="true"></span>${m(nom({ k: 'f', c: w.c }))}`, v[0], v[1], `<button class="btn" data-un="${k}" aria-pressed="${!w.on}">${w.on ? x('Débrancher', 'انزع') : x('Brancher', 'وصّل')}</button>`)); });
    return R.length ? `<h2>${x('Les branchements', 'التوصيلات')}</h2><div class="tw" tabindex="0" role="region" aria-label="${x('Tableau des branchements', 'جدول التوصيلات')}"><table class="mo-tb"><thead><tr><th scope="col">${x('Pièce ou fil', 'القطعة أو السلك')}</th><th scope="col">${x('D’un côté', 'من جهة')}</th><th scope="col">${x('De l’autre', 'من الجهة الأخرى')}</th><th><span class="sr">${x('Action', 'إجراء')}</span></th></tr></thead><tbody>${R.join('')}</tbody></table></div>` : '';
  }
  /* ce qu'il faut poser sur la table : pièces, puis fils (mâle-mâle, ou mâle-femelle vers un module à broches) */
  /* petits dessins : fils, câble, ordinateur, télécommande */
  const DES = { mm: '<path d="M6 27C8 6 32 6 34 27" stroke="#1FA35C" stroke-width="3"/><path d="M6 25v9M34 25v9" stroke="currentColor" stroke-width="5"/>', mf: '<path d="M6 27C8 6 32 6 34 27" stroke="#2F7DF0" stroke-width="3"/><path d="M6 25v9" stroke="currentColor" stroke-width="5"/><path d="M31 26h6v9h-6z" fill="currentColor"/>', usb: '<path d="M12 6v8c0 8 14 6 14 14v6" stroke="currentColor" stroke-width="3"/><path d="M8 4h8v8H8zM22 28h8v8h-8z" fill="currentColor"/>', pc: '<path d="M8 9h24v17H8zM4 31h32" stroke="currentColor" stroke-width="3"/>', tele: '<path d="M13 4h14v32H13z" stroke="currentColor" stroke-width="3"/><path d="M17 11h.01M23 11h.01M17 17h.01M23 17h.01M17 23h.01M23 23h.01" stroke="currentColor" stroke-width="3.6"/>' };
  const PICOTS = { lcd: 1, rtc: 1, pir: 1, rfid: 1, joy: 1, uln: 1, relay: ['vcc', 'gnd', 'in'] };
  function materiel() {
    const o = L(), N = {}, F = { mm: 0, mf: 0 }, ord = []; const met = (k, ty, n, opt) => { if (!N[k]) { N[k] = { ty, n, q: 0, o: opt }; ord.push(k); } N[k].q++; };
    for (const id in o.p) { const ty = type(id); if (ty === 'deco') { if (o.p[id][2].k === 'tele') met('tele', null, x('Télécommande infrarouge', 'جهاز تحكّم بالأشعّة')); if (o.p[id][2].k === 'pc') met('pc', null, x('Ordinateur avec Arduino IDE', 'حاسوب عليه Arduino IDE')); continue; } const n = A.name(id); met(n, ty, n, o.p[id][2]); }
    P.lire(o.w).forEach(w => { const m1 = w.slice(0, 2).some(e => { if (P.estTrou(e) || e.startsWith('uno.')) return false; const [id, t] = part(e), v = PICOTS[type(id)]; return v === 1 || v && v.includes(t); }); F[m1 ? 'mf' : 'mm']++; }); if (o.ide || !o.w) met('usb', null, x('Câble USB', 'كابل USB'));
    if (F.mm) met('mm', null, x('Fils mâle-mâle', 'أسلاك ذكر-ذكر')), N.mm.q = F.mm; if (F.mf) met('mf', null, x('Fils mâle-femelle', 'أسلاك ذكر-أنثى')), N.mf.q = F.mf;
    return `<details class="mat"><summary>${x('Ce qu’il te faut', 'ما تحتاجه')}</summary><div><ul class="mat-l">${ord.map(k => { const q = N[k], f = `${q.q > 1 ? `<b dir="ltr">${q.q} ×</b> ` : ''}${m(q.n)}`; return `<li>${q.ty ? `<img src="assets/img/pieces/${A.photo(q.ty, q.o)}-s.webp" alt="" width="40" height="40" loading="lazy"><a href="#composant-${A.fiche(q.ty)}">${f}</a>` : `<svg class="mat-v" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DES[k] || ''}</svg><span>${f}</span>`}</li>`; }).join('')}</ul></div></details>`;
  }
  function pane() {
    const el = $('#tp-w'); if (!el) return; const le = $('.les'); if (le) le.classList.toggle('monte', !!M && !fini()); const a = document.activeElement, id = a && el.contains(a) ? a.id : '', mo = a && el.contains(a) && a.dataset.mo; const sc = L().sch ? `<h2>${x('Le schéma électrique', 'المخطّط الكهربائي')}</h2>${root.HubSchemas.circuit(L().sch, x(0, 1) === 1)}` : '';
    const ouv = $('.mat', el), mo0 = ouv && ouv.open; el.innerHTML = `<div class="mo">${guide()}${liste()}</div>${materiel()}${tableau()}${sc}`; if (mo0) $('.mat', el).open = true; const f = id && $('#' + id) || mo && $(`[data-mo="${mo}"]`, el) || (mo ? $('#mo-r') || $('#mo-t0') : null); if (f) { if (f.id === 'mo-t0') f.tabIndex = -1; f.focus({ preventScroll: true }); }
  }
  function act(b) {
    const d = b.dataset; if (d.mo) { ({ go: commence, montre, reprend, tout: () => { const S = P.etapes(L()); let E = M.E; if (M.mal) E = P.oter(E, cour()); S.slice(M.n).forEach(s => { E = P.poser(L(), E, s); }); M.E = E; M.n = S.length; M.err = null; M.mal = 0; M.ok = ''; A.remonte(E); if (st()) { st().reperes(null); st().viser(null); } pane(); dire(finTxt()); }, lire: () => { const s = cour(), g = geste(); if (s) A.say(`${nom(s)}. ${consigne(s)} ${M.err || appel(g)}`); }, met: () => { M.liste = 1; const g = geste(); if (!g) return; if (g.sorte === 'trou') { sel.l = $('#mo-l').value; sel.c = $('#mo-c').value; const h = sel.l + sel.c; if (!P.trou(h)) return A.toast(x('Un rail a 25 trous.', 'في الخطّ 25 ثقباً.')); choisir('bb.' + h); } else if (g.sorte === 'carte') { sel.b = $('#mo-b').value; choisir('uno.' + sel.b); } else { sel.t = $('#mo-t').value; choisir(sel.t); } } })[d.mo](); return true; }
    if (d.et !== undefined) { eti.clic(+d.et); return true; } if (d.pl || d.id) return (d.pl ? plaque : ide).act(b); return carte.act(b);
  }
  document.addEventListener('change', e => { if (e.target.id === 'mo-voix') { voix = e.target.checked; store.set('stem4all-voix', voix); if (voix) annonce(); } });

  /* ------------------------------------------------------------ étiquettes reliées aux pièces */
  const eti = (() => {
    let box = null, svg = null, T = [], ouvert = -1, cle = '', vieux = 1, on = store.get('stem4all-noms', true);
    const ancre = (a, S) => { const V = root.THREE.Vector3; if (a.c) { const o = S.obj.uno, H = root.HubCarte; return new V(H.X((a.c[0] + a.c[2]) / 2), o.Y + H.mm(a.h), H.Z((a.c[1] + a.c[3]) / 2)).applyMatrix4(o.g.matrixWorld); } const [id, t] = a.split('.'), o = S.obj[id]; if (!o) return null; if (t) return o.terms[t] ? o.terms[t].clone().applyMatrix4(o.g.matrixWorld) : null; return (o.haut || new V(0, 1, 0)).clone().applyMatrix4(o.g.matrixWorld); };
    function pose() {
      retire(); const S = st(), o = L(), el = $('#stage'); if (!S || !el || !o.bb) return; const D = o.carte === 1 ? K.Z.map(z => [z, z.n, z.d, z.id]) : (o.et || []); if (!D.length) return;
      box = document.createElement('div'); box.className = 'ets'; box.innerHTML = `<svg aria-hidden="true"></svg>${D.map((d, i) => `<button type="button" class="et" data-et="${i}"${o.carte === 1 ? '' : ' aria-expanded="false"'}><span class="et-n">${m(lx(d[1]))}</span>${o.carte === 1 ? '' : `<span class="et-d">${m(lx(d[2]))}</span>`}</button>`).join('')}`; el.append(box); svg = $('svg', box); svg.innerHTML = D.map(() => '<path/><circle r="5"/>').join('');
      T = $$('.et', box).map((b, i) => ({ b, d: D[i], l: svg.children[2 * i], c: svg.children[2 * i + 1], k: null, x: null })); cle = ''; vieux = 1; box.hidden = !on; ouvert = -1; if (document.fonts) document.fonts.ready.then(() => { vieux = 1; cle = ''; });
    }
    const retire = () => { if (box) box.remove(); box = null; T = []; };
    const heurte = (a, b, g = 4) => a[0] < b[2] + g && a[2] > b[0] - g && a[1] < b[3] + g && a[3] > b[1] - g, aire = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    /* un message ou une mesure est apparu dans la scène : on replace les noms, au plus deux fois par seconde */
    let g0 = 0, tg = 0; const gene = S => { const t = performance.now(); if (t - tg > 500) { tg = t; g0 = $$('.read, .alert:not([hidden])', S.el).reduce((a, e) => a + Math.round(e.offsetWidth / 24) * 31 + Math.round(e.offsetTop / 24) + 1, 0); } return g0; };
    /* chaque nom cherche la place libre la plus proche de sa pièce, d'abord vers l'extérieur */
    function suit() {
      const S = st(); if (!box || !on || !S || !S.lab) return; const r = S.el.getBoundingClientRect(), W = r.width, H = r.height, q = S.cam.position, k = [q.x, q.y, q.z, S.ctl.target.x, S.ctl.target.z, W, H, ouvert, M ? 1 : 0, gene(S)].map(v => v.toFixed(2)).join(); if (k === cle && S.lab === suit.lab) return; cle = k; suit.lab = S.lab;
      if (M && !fini() || L().trous && A.onglet() === 'a') { box.classList.add('off'); return; } box.classList.remove('off');
      if (vieux) { T.forEach((t, i) => { t.b.hidden = false; t.b.classList.remove('pt'); t.b.classList.toggle('la', i === ouvert); }); T.forEach(t => { t.w = t.b.offsetWidth; t.h = t.b.offsetHeight; }); vieux = 0; }
      const Z = $$('.tools button, .read, .alert:not([hidden])', S.el.parentElement).filter(e => e.offsetParent).map(e => { const a = e.getBoundingClientRect(); return [a.left - r.left, a.top - r.top, a.right - r.left, a.bottom - r.top]; }), V = T.map(t => { const p = ancre(t.d[0], S); return p ? S.ecran(p) : null; }), ok = V.filter(v => v), cx = ok.reduce((a, v) => a + v[0], 0) / (ok.length || 1), cy = ok.reduce((a, v) => a + v[1], 0) / (ok.length || 1), pris = [];
      const ordre = T.map((_, i) => i); if (ouvert >= 0) ordre.sort((a, b) => (b === ouvert) - (a === ouvert));
      ordre.forEach(i => {
        const t = T[i], v = V[i], la = i === ouvert; if (!v || !v[2] || v[0] < 4 || v[1] < 4 || v[0] > W - 4 || v[1] > H - 4) { t.b.hidden = true; t.l.setAttribute('d', ''); t.c.setAttribute('visibility', 'hidden'); t.k = null; return; }
        t.b.hidden = false; const w = t.w, h = t.h, a0 = Math.atan2(v[1] - cy, v[0] - cx) || 0; let best = null;
        for (const d of [30, 52, 78, 110]) for (let j = 0; j < 12; j++) { const a = a0 + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * PI6, X = v[0] + Math.cos(a) * (d + w / 2 * Math.abs(Math.cos(a))), Y = v[1] + Math.sin(a) * (d + h / 2 * Math.abs(Math.sin(a))), R = [X - w / 2, Y - h / 2, X + w / 2, Y + h / 2]; if (R[0] < 4 || R[1] < 4 || R[2] > W - 4 || R[3] > H - 4) continue; let c = d * 0.22 + Math.ceil(j / 2) * 7; Z.forEach(z => { if (heurte(R, z, 2)) c += 900; }); pris.forEach(z => { if (heurte(R, z)) c += 700 + aire(R, z) * 0.02; }); V.forEach((u, n) => { if (n !== i && u && u[0] > R[0] - 7 && u[0] < R[2] + 7 && u[1] > R[1] - 7 && u[1] < R[3] + 7) c += 60; }); if (t.k && t.k[0] === d && t.k[1] === j) c -= 9; if (!best || c < best.c) best = { c, R, X, Y, k: [d, j] }; }
        const plein = !best || best.c > 600 && !la; if (plein) { t.b.classList.add('pt'); t.k = null; t.b.style.transform = `translate(${v[0]}px,${v[1]}px) translate(-50%,-50%)`; t.l.setAttribute('d', ''); } else { t.b.classList.remove('pt'); t.k = best.k; pris.push(best.R); t.b.style.transform = `translate(${best.R[0].toFixed(1)}px,${best.R[1].toFixed(1)}px)`; const ex = Math.max(best.R[0], Math.min(best.R[2], v[0])), ey = Math.max(best.R[1], Math.min(best.R[3], v[1])); t.l.setAttribute('d', `M${v[0].toFixed(1)} ${v[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`); }
        t.l.setAttribute('class', la ? 'la' : ''); t.c.setAttribute('visibility', 'visible'); t.c.setAttribute('class', la ? 'la' : ''); t.c.setAttribute('cx', v[0].toFixed(1)); t.c.setAttribute('cy', v[1].toFixed(1));
      });
    }
    const PI6 = Math.PI / 6;
    return { pose, suit, retire, clic: i => { if (L().carte === 1) return carte.choisir(i); ouvert = ouvert === i ? -1 : i; T.forEach((t, n) => t.b.setAttribute('aria-expanded', n === ouvert)); cle = ''; vieux = 1; if (ouvert >= 0) A.live(`${lx(T[i].d[1])}. ${lx(T[i].d[2])}`); }, montre: i => { ouvert = i; cle = ''; vieux = 1; }, actif: () => on, bascule: () => { on = !on; store.set('stem4all-noms', on); if (box) box.hidden = !on; cle = ''; vieux = 1; return on; } };
  })();

  /* ------------------------------------------------------------ découvrir la carte : pièces, broches, jeu */
  const carte = (() => {
    let mode = 'z', i = 0, b = 'D13', J = null; const Z = K.Z, el = () => $('#ca'), toutes = [...K.H, ...K.L].filter(q => q !== '|'), ALIM = ['5V', '3V3', 'GND', 'VIN', 'IOREF', 'AREF', 'RST'], ordre = () => L().carte === 'p' ? ALIM : toutes;
    const nomB = k => lx(K.B[k].n), melange = l => l.map(q => [Math.random(), q]).sort((a, c) => a[0] - c[0]).map(q => q[1]);
    function fiche() {
      const z = mode === 'z' ? Z[i] : K.B[b], n = mode === 'z' ? `${i + 1} / ${Z.length}` : '';
      return `<div class="ca-f" id="ca-f"><div class="ca-h"><h2 id="ca-t" tabindex="-1">${m(lx(z.n))}</h2>${n ? `<span class="calm" dir="ltr">${n}</span>` : ''}</div><p>${m(lx(z.d))}</p>${z.l ? `<p class="ca-l"><b>${x('À retenir', 'احفظ')}</b> ${m(lx(z.l))}</p>` : ''}${z.u ? `<p>${m(lx(z.u))}</p>` : ''}<div class="mo-b">${bouton('data-ca="-1"', '', `${ic('prev', 'flip')}${x('Précédent', 'السابق')}`)}${bouton('data-ca="1"', '', `${x('Suivant', 'التالي')}${ic('next', 'flip')}`, 'pri')}<button class="btn ic" data-ca="lire" aria-label="${x('Lire à voix haute', 'اقرأ بصوت عالٍ')}" title="${x('Lire à voix haute', 'اقرأ بصوت عالٍ')}">${ic('say')}</button></div></div>`;
    }
    const puces = () => L().carte === 'p' ? `<ul class="ca-g br" dir="ltr">${ALIM.map(q => `<li><button class="btn" data-cb="${q}"${q === b ? ' aria-current="true"' : ''} aria-label="${esc(nomB(q))}">${K.court(q)}</button></li>`).join('')}</ul>` : mode === 'z' ? `<ul class="ca-g" aria-label="${x('Pièces de la carte', 'قطع البطاقة')}">${Z.map((z, n) => `<li><button class="btn" data-cz="${n}"${n === i ? ' aria-current="true"' : ''}>${m(lx(z.n))}</button></li>`).join('')}</ul>` : [[x('En haut de la carte', 'أعلى البطاقة'), K.H], [x('En bas de la carte', 'أسفل البطاقة'), K.L]].map(([t, l]) => `<h3>${t}</h3><ul class="ca-g br" dir="ltr">${l.map(q => q === '|' ? '<li class="sep" aria-hidden="true"></li>' : `<li><button class="btn" data-cb="${q}"${q === b ? ' aria-current="true"' : ''} aria-label="${esc(nomB(q))}">${/^D(3|5|6|9|10|11)$/.test(q) ? '~' : ''}${K.court(q)}</button></li>`).join('')}</ul>`).join('');
    const jeu = () => !J ? `<p>${bouton('data-ca="jeu"', 'play', x('Jouer : trouve-la', 'العب: ابحث عنها'))}</p>` : J.n >= J.Q.length ? `<div class="done" role="status"><b>${x(`${J.ok} sur ${J.Q.length}`, `${J.ok} من ${J.Q.length}`)}</b><span>${J.ok === J.Q.length ? x('Tu connais la carte.', 'أنت تعرف البطاقة.') : x('Regarde encore les pièces, puis rejoue.', 'انظر إلى القطع مرّة أخرى ثم أعد اللعب.')}</span>${bouton('data-ca="jeu"', 'reset', x('Rejouer', 'أعد اللعب'))}</div>` : `<div class="ca-j" id="ca-j"><p class="calm">${x(`Question ${J.n + 1} sur ${J.Q.length}`, `السؤال ${J.n + 1} من ${J.Q.length}`)}</p><p class="mo-a">${m(x('Touche sur la carte : ', 'المس على البطاقة: ') + question())}</p>${J.msg ? `<p class="${J.bien ? 'good' : 'err'}">${m(J.msg)}</p>` : ''}<p>${bouton('data-ca="stop"', '', x('Arrêter le jeu', 'أوقف اللعبة'))}</p></div>`;
    const question = () => { const q = J.Q[J.n]; return q[0] === 'z' ? lx(Z[q[1]].n) : nomB(q[1]); };
    function pane() { const e = el(); if (!e) return; const a = document.activeElement, d = a && e.contains(a) ? { ca: a.dataset.ca, cz: a.dataset.cz, cb: a.dataset.cb, cm: a.dataset.cm } : null; e.innerHTML = `${J ? '' : `${L().carte === 'p' ? '' : `<div class="seg" role="group" aria-label="${x('Quoi regarder', 'ماذا نشاهد')}">${[['z', x('Les pièces', 'القطع')], ['b', x('Les broches', 'المنافذ')]].map(([k, t]) => `<button data-cm="${k}" aria-pressed="${mode === k}">${t}</button>`).join('')}</div>`}<p class="calm">${mode === 'z' ? x('Touche une pièce sur la carte, ou choisis-la dans la liste.', 'المس قطعة على البطاقة، أو اخترها من القائمة.') : x('Touche une broche sur la carte, ou choisis-la dans la liste.', 'المس منفذاً على البطاقة، أو اختره من القائمة.')}</p>${fiche()}`}${L().carte === 'p' ? '' : jeu()}${J ? '' : puces()}`; if (d) for (const k in d) if (d[k] !== undefined) { const f = $(`[data-${k}="${d[k]}"]`, e) || $('#ca-j button', e); if (f) f.focus({ preventScroll: true }); break; } }
    function montre(sans) {
      const S = st(); if (!S || !S.obj.uno) return; const H = root.HubCarte, o = S.obj.uno, col = A.css('--accent') || '#1456A6'; if (J) { S.reperes(null); eti.montre(-1); return; }
      if (mode === 'z') { const c = Z[i].c, V = root.THREE.Vector3, p = new V(H.X((c[0] + c[2]) / 2), o.Y + 0.02, H.Z((c[1] + c[3]) / 2)); S.reperes([{ p, col, cadre: [H.mm(c[2] - c[0]) + 0.16, H.mm(c[3] - c[1]) + 0.16] }]); eti.montre(i); if (!sans) { const a = p.clone(), q = p.clone(), dx = Math.max(1.5, H.mm(c[2] - c[0]) / 2), dz = Math.max(1, H.mm(c[3] - c[1]) / 2); a.x -= dx; a.z -= dz; q.x += dx; q.z += dz; S.viser([a, q], 1.9); } }
      else { const p = o.terms[b].clone(); S.reperes([{ p, col }]); eti.montre(-1); if (!sans) { const a = p.clone(), q = p.clone(); a.x -= 1.5; q.x += 1.5; q.z += p.z < 0 ? 0.9 : -0.9; S.viser([a, q], 1.7); } }
    }
    const dit = () => { const z = mode === 'z' ? Z[i] : K.B[b]; return [z.n, z.d, z.l, z.u].filter(Boolean).map(lx).join('. '); };
    function choisir(n) { if (J) return repond('z', n); mode = 'z'; i = n; pane(); montre(); dire(dit()); }
    function broche(k) { if (J) return repond('b', k); mode = 'b'; b = k; pane(); montre(); dire(dit()); }
    function repond(t, v) {
      const q = J.Q[J.n]; if (!q) return; const groupe = q[0] === 'z' && Z[q[1]].b && t === 'b', bon = q[0] === t ? (t === 'z' ? q[1] === v : K.court(q[1]) === K.court(v)) : groupe ? zoneDe(v) === q[1] : false; if (q[0] === 'b' && t === 'z') return;
      J.bien = bon; if (bon) { if (!J.rate) J.ok++; J.msg = x('Oui, c’est bien ', 'نعم، هذا هو ') + question() + '.'; J.rate = 0; J.n++; const g = J; clearTimeout(repond.t); pane(); repond.t = setTimeout(() => { if (J === g) { J.msg = ''; pane(); } }, 1600); } else { J.rate = 1; J.msg = x('Non : tu as touché ', 'لا: لقد لمست ') + (t === 'z' ? lx(Z[v].n) : nomB(v)) + '.'; pane(); } A.live(J.msg + (J.n < J.Q.length ? ' ' + question() : ''));
    }
    const zoneDe = k => Z.findIndex(z => z.id === (/^A\d$/.test(k) ? 'ana' : /^(5V|3V3|GND|GND3|VIN|RST|IOREF)$/.test(k) ? 'pow' : 'num'));
    function touche(h) {
      if (h.part !== 'uno' || !h.pt) return false; const o = st().obj.uno, p = o.g.worldToLocal(h.pt.clone()); let k = null, d = 0.36; if (p.y > o.Y + 0.5) for (const t in o.terms) { const q = o.terms[t], e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; k = t; } }
      const n = L().carte === 'p' ? -1 : Z.findIndex(z => z.z.includes(h.zone)); if (k && (mode === 'b' || J || n < 0)) { broche(k); return true; } if (n >= 0) { choisir(n); return true; } if (k) { broche(k); return true; } return false;
    }
    function act(e) {
      const d = e.dataset; if (d.cz !== undefined) { choisir(+d.cz); return true; } if (d.cb) { broche(d.cb); return true; } if (d.cm) { mode = d.cm; pane(); montre(); return true; } if (!d.ca) return false;
      if (d.ca === 'lire') A.say(dit()); else if (d.ca === 'jeu') { J = { Q: melange([...melange(Z.map((_, n) => ['z', n])).slice(0, 3), ...melange(['D13', 'D9', 'D3', 'D7', 'A0', 'A5', '5V', 'GND', 'VIN'].map(k => ['b', k])).slice(0, 3)]), n: 0, ok: 0, msg: '' }; pane(); montre(); if (st()) st().viser(null); A.live(x('Touche : ', 'المس: ') + question()); const q = $('#ca-j button'); if (q) q.focus({ preventScroll: true }); } else if (d.ca === 'stop') { J = null; pane(); montre(1); } else if (mode === 'z') choisir((i + +d.ca + Z.length) % Z.length); else { const O = ordre(), n = O.indexOf(b); broche(O[(n + +d.ca + O.length) % O.length]); } return true;
    }
    return { pane, act, touche, montre, choisir, raz: () => { const c = (A.HUB.L[A.cur()] || {}).carte; mode = c === 'b' || c === 'p' ? 'b' : 'z'; i = 0; b = c === 'p' ? '5V' : c === 'b' ? 'D2' : 'D13'; J = null; }, nom: z => { const q = Z.find(k => k.z.includes(z)); return q ? [lx(q.n), lx(q.d)] : null; } };
  })();

  /* ------------------------------------------------------------ découvrir la plaque : trous reliés, lames de métal, jeu */
  const plaque = (() => {
    let h = 'c12', J = null, lames = false; const el = () => $('#ca'), NB = 6, au = n => Math.floor(Math.random() * n), lettre = z => (z === 'B' ? 'abcde' : 'fghij');
    const dit = t => { const q = P.trou(t); return q.rail ? x(`${maj(nomTrou(t))} est relié aux 24 autres trous de ce rail, d’un bout à l’autre.`, `${nomTrou(t)} موصول بثقوب هذا الخطّ الأربعة والعشرين الأخرى من طرف إلى طرف.`) : x(`Le trou ${t} est relié à ${P.voisins(t).filter(v => v !== t).join(', ')}.`, `الثقب ${t} موصول بـ ${P.voisins(t).filter(v => v !== t).join('، ')}.`); };
    const demande = () => { const [a, b] = J.q; return P.trou(a).rail ? maj(x(`${nomTrou(a)} et ${nomTrou(b)} sont-ils reliés ?`, `هل ${nomTrou(a)} و${nomTrou(b)} موصولان؟`)) : x(`Les trous ${a} et ${b} sont-ils reliés ?`, `هل الثقبان ${a} و${b} موصولان؟`); };
    /* la vue se rapproche de la plaque entière */
    function vue() { const S = st(), H = root.HubCarte; if (!S || !S.obj.bb) return; const W = t => H.trou(t).applyMatrix4(S.obj.bb.g.matrixWorld); S.viser([W('+h1'), W('-b25')], 0.98); }
    function question() {
      const c = 2 + au(28), z = 'BH'[au(2)], l = lettre(z), a = l[au(5)]; let b = l[au(5)]; while (b === a) b = l[au(5)]; const k = J ? J.ordre[J.n] : 0;
      if (k === 0) return [a + c, b + c, 1, ['Même colonne, même côté du sillon : la même lame les relie.', 'العمود نفسه والجهة نفسها من الأخدود: تصلهما الصفيحة نفسها.']];
      if (k === 1) return ['abcde'[au(5)] + c, 'fghij'[au(5)] + c, 0, ['Même colonne, mais le sillon les sépare.', 'العمود نفسه لكن الأخدود يفصلهما.']];
      if (k === 2) return [a + c, a + (c + (c > 28 ? -1 : 1)), 0, ['Colonnes voisines : chacune a sa lame.', 'عمودان متجاوران: لكل واحد صفيحته.']];
      const s1 = '+-'[au(2)], n = 1 + au(8), n2 = 17 + au(8); if (k === 3) return [`${s1}b${n}`, `${s1}b${n2}`, 1, ['Le même rail : il est relié sur toute sa longueur.', 'الخطّ نفسه: موصول على طوله.']];
      if (k === 4) return [`+b${n}`, `-b${n}`, 0, ['Le rail + et le rail − ne se touchent jamais.', 'خطّ + وخطّ − لا يتلامسان أبداً.']]; return [`+b${n}`, `+h${n}`, 0, ['Deux rails + différents. Il faut un fil pour les relier.', 'خطّا + مختلفان. يلزم سلك لوصلهما.']];
    }
    function montre() {
      const S = st(), H = root.HubCarte; if (!S || !S.obj.bb) return; const W = t => H.trou(t).applyMatrix4(S.obj.bb.g.matrixWorld), col = A.css('--accent') || '#1456A6', bandeau = (t, c) => { const V = P.voisins(t).map(W), a = V[0], b = V[V.length - 1]; return { p: a.clone().lerp(b, 0.5), large: P.trou(t).rail ? [b.x - a.x + 0.3, 0.3] : [0.3, Math.abs(b.z - a.z) + 0.3], col: c }; }, R = [];
      if (J) { const q = J.q; if (q) { R.push({ p: W(q[0]), col, fixe: 1 }, { p: W(q[1]), col, fixe: 1 }); if (J.msg) { R.push(bandeau(q[0], col)); if (P.bande(q[0]) !== P.bande(q[1])) R.push(bandeau(q[1], '#D9480F')); } } }
      else { if (lames) { const vu = {}; P.TROUS.forEach(t => { const b = P.bande(t); if (!vu[b]) { vu[b] = 1; R.push(Object.assign(bandeau(t, '#C27A00'), { op: 0.42 })); } }); } R.push(bandeau(h, col)); P.voisins(h).forEach(t => R.push({ p: W(t), col: t === h ? '#D9480F' : col, fixe: t !== h })); }
      S.reperes(R);
    }
    function pane() {
      const e = el(); if (!e) return; const t = P.trou(h), o = (v, n, s0) => `<option value="${v}"${String(v) === String(s0) ? ' selected' : ''}>${n}</option>`, ac = document.activeElement, foc = ac && e.contains(ac) ? ac.id || ac.dataset.pl : '';
      e.innerHTML = J ? (J.n >= NB ? `<div class="done" role="status"><b>${x(`${J.ok} sur ${NB}`, `${J.ok} من ${NB}`)}</b><span>${J.ok === NB ? x('Tu connais la plaque d’essai.', 'أنت تعرف لوحة التجارب.') : x('Regarde les lames de métal, puis rejoue.', 'انظر إلى الصفائح المعدنية ثم أعد اللعب.')}</span><div class="mo-b">${bouton('data-pl="jeu"', 'reset', x('Rejouer', 'أعد اللعب'))}${bouton('data-pl="stop"', '', x('Explorer', 'استكشف'))}</div></div>`
        : `<div class="ca-j" id="pl-j"><p class="calm">${x(`Question ${J.n + 1} sur ${NB}`, `السؤال ${J.n + 1} من ${NB}`)}</p><p class="mo-a">${m(demande())}</p>${J.msg ? `<p class="${J.bien ? 'good' : 'err'}" role="status">${m(J.msg)}</p><p>${bouton('data-pl="suite" id="pl-s"', '', `${x('Continuer', 'تابع')}${ic('next', 'flip')}`, 'pri')}</p>` : `<div class="mo-b">${bouton('data-pl="oui" id="pl-o"', 'check', x('Reliés', 'موصولان'))}${bouton('data-pl="non"', '', x('Pas reliés', 'غير موصولين'))}</div>`}<p>${bouton('data-pl="stop"', '', x('Arrêter le jeu', 'أوقف اللعبة'))}</p></div>`)
        : `<div class="ca-f"><div class="ca-h"><h2>${x('Quels trous sont reliés ?', 'أي الثقوب موصولة؟')}</h2></div><p>${x('Touche un trou de la plaque en 3D, ou choisis-le ici.', 'المس ثقباً في اللوحة ثلاثية الأبعاد أو اختره هنا.')}</p><div class="mo-s"><label>${x('Rangée', 'الصفّ')}<select class="inp" id="pl-l">${'abcdefghij'.split('').map(q => o(q, q, t.l)).join('')}${[['+b', x('rail + (bas)', 'خطّ + (أسفل)')], ['-b', x('rail − (bas)', 'خطّ − (أسفل)')], ['+h', x('rail + (haut)', 'خطّ + (أعلى)')], ['-h', x('rail − (haut)', 'خطّ − (أعلى)')]].map(q => o(q[0], q[1], h.slice(0, 2))).join('')}</select></label><label>${x('Colonne', 'العمود')}<select class="inp" id="pl-c">${Array.from({ length: t.rail ? 25 : 30 }, (_, i) => o(i + 1, i + 1, t.c || t.n)).join('')}</select></label></div><p class="mo-a" id="pl-d">${m(dit(h))}</p><div class="mo-b"><button class="btn" data-pl="lames" aria-pressed="${lames}">${ic('eye2')}${x('Voir toutes les lames', 'أظهر كل الصفائح')}</button><button class="btn ic" data-pl="lire" aria-label="${x('Lire à voix haute', 'اقرأ بصوت عالٍ')}" title="${x('Lire à voix haute', 'اقرأ بصوت عالٍ')}">${ic('say')}</button></div></div><p>${bouton('data-pl="jeu"', 'play', x('Jouer : reliés ou pas ?', 'العب: موصولان أم لا؟'))}</p>`;
      const f = foc && ($('#' + foc, e) || $(`[data-pl="${foc}"]`, e)); if (f) f.focus({ preventScroll: true }); else if (foc) { const n = $('#pl-s', e) || $('#pl-o', e) || $('button', e); if (n) n.focus({ preventScroll: true }); }
    }
    function choisir(t) { h = t; pane(); montre(); dire(dit(t)); }
    function suivante() { J.q = question(); J.msg = ''; pane(); montre(); A.live(demande()); }
    function repond(v) { if (!J.q || J.msg) return; J.bien = v === J.q[2]; if (J.bien) J.ok++; J.msg = (J.bien ? x('Oui. ', 'نعم. ') : x('Non. ', 'لا. ')) + lx(J.q[3]); pane(); montre(); A.live(J.msg); }
    function touche(e) { if (e.part !== 'bb' || !e.pt || J) return e.part === 'bb'; const p = st().obj.bb.g.worldToLocal(e.pt.clone()), t = root.HubCarte.plusProche(p.x, p.z); if (t) choisir(t); return true; }
    function act(b) {
      const k = b.dataset.pl; if (k === 'jeu') { J = { n: 0, ok: 0, ordre: [0, 1, 2, 3, 4, 5].map(q => [Math.random(), q]).sort((a, c) => a[0] - c[0]).map(q => q[1]) }; suivante(); const f = $('#pl-o'); if (f) f.focus({ preventScroll: true }); } else if (k === 'stop') { J = null; pane(); montre(); } else if (k === 'oui') repond(1); else if (k === 'non') repond(0); else if (k === 'suite') { J.n++; if (J.n >= NB) { J.q = null; pane(); montre(); A.live(x(`${J.ok} sur ${NB}`, `${J.ok} من ${NB}`)); } else suivante(); } else if (k === 'lames') { lames = !lames; pane(); montre(); } else if (k === 'lire') A.say(dit(h)); return true;
    }
    document.addEventListener('change', e => { if (e.target.id !== 'pl-l' && e.target.id !== 'pl-c') return; const l = $('#pl-l').value, c = +$('#pl-c').value, t = l + Math.min(c, l.length > 1 ? 25 : 30); choisir(t); });
    return { pane, montre, vue, act, touche, raz: () => { h = 'c12'; J = null; lames = false; } };
  })();

  /* ------------------------------------------------------------ envoyer un programme : le logiciel Arduino en petit, avec ses erreurs les plus courantes */
  const ide = (() => {
    let E = null; const neuf = () => ({ usb: 1, carte: '', port: '', etat: '', log: '', aide: null, fini: 0 }), el = () => $('#ca'), uno = () => A.lab().S.parts.uno, CARTES = ['Arduino Uno', 'Arduino Nano', 'Arduino Mega'];
    const etape = () => !E.usb ? 0 : !E.carte ? 1 : !E.port ? 2 : E.fini ? 4 : 3;
    function pane() {
      const e = el(); if (!e) return; if (!E) E = neuf(); const o = (v, n, s0) => `<option value="${v}"${v === s0 ? ' selected' : ''}>${n}</option>`, n = etape(), oc = /^(verif|envoi)$/.test(E.etat), ac = document.activeElement, foc = ac && e.contains(ac) ? ac.id : '', T = [x('Brancher le câble USB', 'وصّل كابل USB'), x('Choisir la carte', 'اختر البطاقة'), x('Choisir le port', 'اختر المنفذ (port)'), x('Envoyer le programme', 'أرسل البرنامج')], c = A.F[A.cur()].c[0].c.split('\n').slice(0, 7).join('\n');
      e.innerHTML = `<div class="ca-f"><div class="ca-h"><h2>${x('Envoie ton premier programme', 'أرسل أول برنامج لك')}</h2></div><ol class="mo-l ide-l">${T.map((t, i) => `<li class="${i < n ? 'ok' : i === n ? 'la' : ''}"${i === n ? ' aria-current="step"' : ''}>${i < n ? ic('check') : `<span aria-hidden="true">${i + 1}</span>`}${m(t)}${i < n ? `<span class="sr">, ${x('fait', 'تمّ')}</span>` : ''}</li>`).join('')}</ol>
      <div class="ide"><div class="ide-b"><button class="btn" data-id="verif" id="id-v"${oc ? ' disabled' : ''}>${ic('check')}${x('Vérifier', 'تحقّق')}</button><button class="btn pri" data-id="envoi" id="id-e"${oc ? ' disabled' : ''}>${ic('next')}${x('Envoyer', 'أرسل')}</button><label>${x('Carte', 'البطاقة')}<select class="inp" id="id-c" dir="ltr">${o('', '…', E.carte)}${CARTES.map(q => o(q, q, E.carte)).join('')}</select></label><label>${x('Port', 'المنفذ')}<select class="inp" id="id-p" dir="ltr">${o('', '…', E.port)}${o('COM1', 'COM1', E.port)}${E.usb ? o('COM5', 'COM5 (Arduino Uno)', E.port) : ''}</select></label></div><pre class="ide-c" dir="ltr">${A.paint(c, false)}…</pre><div class="ide-j" role="progressbar" aria-label="${x('Envoi', 'الإرسال')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="id-j"></i></div><pre class="ide-o" dir="ltr" id="id-o">${esc(E.log)}</pre></div>
      ${E.aide ? `<p class="${E.fini ? 'good' : 'err'}" role="status">${m(lx(E.aide))}</p>` : ''}<div class="mo-b"><button class="btn" data-id="usb" id="id-u" aria-pressed="${!!E.usb}">${ic('power')}${E.usb ? x('Débrancher le câble', 'انزع الكابل') : x('Brancher le câble', 'وصّل الكابل')}</button>${E.fini ? `<button class="btn" data-t="p" data-up>${x('Voir le moniteur série', 'شاهد الشاشة التسلسلية')} ${ic('next', 'flip')}</button>` : ''}</div></div>`;
      const f = foc && $('#' + foc, e); if (f && !f.disabled) f.focus({ preventScroll: true }); else if (foc) { const q = $('#id-u', e); if (q) q.focus({ preventScroll: true }); }
    }
    const erreur = (log, aide) => { E.etat = 'erreur'; E.log += log; E.aide = aide; uno().envoi = 0; pane(); A.live(lx(aide)); };
    function lance(k) {
      E.etat = k; E.fini = 0; E.aide = null; E.log = 'Compilation...\n'; pane(); const moi = E; clearTimeout(ide.t);
      ide.t = setTimeout(() => {
        if (moi !== E) return; if (!E.carte) return erreur('Erreur : aucune carte choisie\n', ['Le logiciel ne sait pas pour quelle carte préparer le programme. Choisis Arduino Uno.', 'لا يعرف البرنامج لأي بطاقة يحضّر. اختر Arduino Uno.']); E.log += 'Compilation terminee.\n';
        if (k === 'verif') { E.etat = ''; E.aide = null; E.log += 'Aucune erreur dans le programme.\n'; pane(); A.live(x('Aucune erreur dans le programme.', 'لا يوجد خطأ في البرنامج.')); return; }
        if (!E.port) return erreur('Erreur : aucun port choisi\n', E.usb ? ['Le programme est prêt, mais où l’envoyer ? Choisis le port où la carte est branchée.', 'البرنامج جاهز، لكن إلى أين نرسله؟ اختر المنفذ الذي وُصلت به البطاقة.'] : ['Le câble est débranché : l’ordinateur ne voit pas la carte. Branche-le.', 'الكابل منزوع: الحاسوب لا يرى البطاقة. وصّله.']);
        if (E.port === 'COM1' || !E.usb) return erreur(`avrdude: ser_open(): can't open device "${E.port}"\n`, E.usb ? ['Rien ne répond sur ce port. Prends celui où il est écrit Arduino Uno.', 'لا أحد يجيب على هذا المنفذ. اختر الذي كُتب عليه Arduino Uno.'] : ['Le câble est débranché : l’ordinateur ne voit pas la carte. Branche-le.', 'الكابل منزوع: الحاسوب لا يرى البطاقة. وصّله.']);
        E.log += 'Envoi vers ' + E.port + '...\n'; pane(); const u = uno(), dur = 2600, t0 = performance.now(); u.fini = 0;
        const pas = () => { if (moi !== E || !A.lab() || uno() !== u) return; const q = performance.now() - t0; if (E.carte !== 'Arduino Uno' && q > 1200) return erreur(E.carte === 'Arduino Mega' ? 'avrdude: stk500v2_ReceiveMessage(): timeout\n' : 'avrdude: stk500_getsync(): not in sync: resp=0x00\n', ['La carte ne comprend pas : tu as choisi un autre modèle. Prends Arduino Uno.', 'البطاقة لا تفهم: لقد اخترت نوعاً آخر. اختر Arduino Uno.']); u.envoi = q / 1000; const j = $('#id-j'), v = Math.min(100, Math.round(q / dur * 100)); if (j) { j.style.width = v + '%'; j.parentElement.setAttribute('aria-valuenow', v); } if (q < dur) return requestAnimationFrame(pas); u.envoi = 0; u.fini = 1; E.etat = ''; E.fini = 1; E.log += 'Programme envoye.\n'; E.aide = ['C’est envoyé. Le programme tourne dans la carte : la LED « L » clignote.', 'تمّ الإرسال. يعمل البرنامج داخل البطاقة: يومض المصباح «L».']; A.demarre(); pane(); const q2 = $('#id-j'); if (q2) q2.style.width = '100%'; A.live(lx(E.aide)); }; requestAnimationFrame(pas);
      }, 700);
    }
    function act(b) { const k = b.dataset.id; if (k === 'usb') { E.usb = E.usb ? 0 : 1; if (!E.usb) { E.port = E.port === 'COM5' ? '' : E.port; } E.etat = ''; E.aide = null; const S = A.lab().S; S.parts.pc.o.usb = E.usb; A.courant(E.usb, E.fini); pane(); } else lance(k); return true; }
    document.addEventListener('change', e => { if (e.target.id === 'id-c') { E.carte = e.target.value; E.aide = null; pane(); } else if (e.target.id === 'id-p') { E.port = e.target.value; E.aide = null; pane(); } });
    return { pane, act, raz: () => { E = null; clearTimeout(ide.t); }, vide: () => !(E && E.fini) };
  })();

  /* une autre étape s'ouvre : les repères de l'explorateur ne restent pas sur le montage */
  function onglet(t) { const o = L(), S = st(); if (!S || !o.bb || M && !fini()) return; if (t === 'a' && o.trous) { plaque.montre(); if (onglet.de !== S.lab) { onglet.de = S.lab; plaque.vue(); } } else if (t === 'a' && o.carte) carte.montre(1); else { S.reperes(null); if (o.trous && onglet.de) { onglet.de = null; S.viser(null); } } }
  const raz = () => { carte.raz(); plaque.raz(); ide.raz(); }, decouvre = () => { const o = L(); (o.ide ? ide : o.trous ? plaque : carte).pane(); };
  return { onglet, raz, decouvre, ide, pane, act, touche: h => L().trous && A.onglet() !== 'w' ? plaque.touche(h) : L().carte && A.onglet() !== 'w' ? carte.touche(h) : touche(h), quitte, enCours: () => !!M && !fini(), erreur: () => !!M && !!M.err, court: () => { const g = geste(); return M && M.err ? M.err : g ? maj(appel(g).replace(/ (Par exemple|مثلاً) .*$/, '')) : ''; }, etat: () => M && M.E, vise, etapes: () => M && [M.n, M.S.length], eti, carte,
    /* nom d'un trou ou d'une pièce de la carte sous la souris */
    nomme: h => { const S = st(), H = root.HubCarte; if (!S || !h.pt || !H) return null; if (h.part === 'bb') { const p = S.obj.bb.g.worldToLocal(h.pt.clone()), t = H.plusProche(p.x, p.z); return t ? [P.trou(t).rail ? maj(nomTrou(t)) : x(`Trou ${t}`, `الثقب ${t}`), P.trou(t).rail ? x('Tout ce rail est relié.', 'كل هذا الخطّ موصول ببعضه.') : x(`Colonne ${P.trou(t).c} : cinq trous reliés.`, `العمود ${P.trou(t).c}: خمسة ثقوب موصولة ببعضها.`)] : null; } if (h.part === 'uno') { const o = S.obj.uno, p = o.g.worldToLocal(h.pt.clone()); if (p.y > o.Y + 0.5) for (const t in o.terms) if (Math.hypot(o.terms[t].x - p.x, o.terms[t].z - p.z) < 0.17) return [lx(K.B[t].n), lx(K.B[t].d)]; return carte.nom(h.zone); } return null; },
    explique: () => { const o = L(), c = A.F[A.cur()].c[0]; if (!o.px || !c) return ''; const G = c.c.split('\n'); return `<details class="say" id="pexp"><summary>${x('Le programme expliqué, ligne par ligne', 'شرح البرنامج سطراً سطراً')}</summary><div><ol class="px">${o.px.map(([n, f, a]) => `<li><code dir="ltr">${A.paint(G[n - 1].trim().replace(/(\S)\s*\/\/.*$/, '$1'), false).trim()}</code><span>${m(x(f, a))}</span></li>`).join('')}</ol></div></details>`; },
    defis: () => (L().df ? `<h2>${x('Deux défis', 'تحدّيان')}</h2><ol class="dfs">${L().df.map(([f, a, i, j]) => `<li><p>${m(x(f, a))}</p><details><summary>${x('Un indice', 'مساعدة')}</summary><div><p>${m(x(i, j))}</p></div></details></li>`).join('')}</ol>` : '') };
};
})(window);

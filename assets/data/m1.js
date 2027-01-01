/* Hub STEM4ALL · module 1 · Électronique de base · contenus du projet
   p : composants { id: [type, [x, z, rotation], options] } · w : fils « de vers couleur » séparés par |
   c : réglages · r : mesures affichées · s : tensions tracées · m : calculs en direct
   a : textes arabes (t titre, i idée, l points) · y : à essayer [fr, ar] · q : quiz [fr, ar, [[fr, ar]…], bonne réponse]
   Le texte français vient des fiches (fiches.js). */
(function (root) {
const HUB = root.HUB = root.HUB || { L: {}, order: [] };
const num = (x, d) => String(+x.toFixed(d)).replace('.', ',');
const U = HUB.U = {
  A: x => { const a = Math.abs(x); return a < 5e-7 ? '0 mA' : a < 1e-3 ? num(x * 1e6, a < 1e-5 ? 1 : 0) + ' µA' : a < 1 ? num(x * 1e3, a < 0.1 ? 1 : 0) + ' mA' : num(x, 2) + ' A'; },
  V: x => num(Math.abs(x) < 5e-3 ? 0 : x, 2) + ' V',
  O: x => !isFinite(x) ? '∞' : x >= 1e6 ? num(x / 1e6, 2) + ' MΩ' : x >= 1e3 ? num(x / 1e3, x < 1e4 ? 1 : 0) + ' kΩ' : num(x, x < 10 ? 1 : 0) + ' Ω',
  F: x => num(x * 1e6, 0) + ' µF', s: x => num(x, x < 1 ? 2 : 1) + ' s', n: num
};
const L = HUB.lesson = (id, o) => { HUB.L[id] = o; HUB.order.push(id); };
const RES = (id, vals, l) => ({ k: 'opt', id, o: 'r', v: vals.map(v => [v, v < 1 ? ['Fil', 'سلك'] : U.O(v)]), l: l || ['Résistance', 'المقاومة'] });
const LIGHT = { k: 'env', e: 'light', min: 0, max: 1, st: 0.01, u: '%', l: ['Lumière de la pièce', 'ضوء الغرفة'] };
Object.assign(HUB, { RES, LIGHT });
const I = (S, id) => U.A(Math.abs(S.parts[id].i.i || 0));
const VB = S => S.power ? (S.parts.b.o.n || 2) * 1.5 : 0;
/* ------------------------------------------------------------ montage sur plaque d'essai (voir m2.js pour le format)
   un trou s'écrit « a10 » ou « +b3 » : W ajoute le nom de la plaque · la pile est devant, le multimètre à côté */
const W = HUB.W = s => s.split('|').map(f => f.trim().split(/\s+/).map(e => /^(?:[a-j]\d+|[+-][bh]\d+)$/i.test(e) ? 'bb.' + e : e).join(' ')).join(' | ');
const BB = ['bb', [0, 0], {}], PILE = n => ['battery', [0, n > 2 ? 6.9 : 5.9], { n }], MET = (m, x, tag) => ['meter', [x || 8.4, 0.2], tag ? { m, tag } : { m }], RS = (r, tag) => ['res', null, tag ? { r, tag } : { r }], LED = c => ['led', null, { c: c || 'red' }], ALIM = ' | b.+ +b1 r | b.- -b1 k';
/* noms qui reviennent souvent */
const N = {
  pile: ['b', ['Piles', 'البطاريات'], ['Deux piles de 1,5 V. Ensemble, elles donnent 3 V.', 'بطاريتان من 1,5 V. معاً تعطيان 3 V.']],
  r: e => [e || 'r', ['Résistance', 'مقاومة'], ['Elle limite le courant pour protéger la LED.', 'تحدّ من التيار لتحمي مصباح LED.']],
  led: ['l', ['LED', 'مصباح LED'], ['Sa patte longue est du côté du +, sa patte courte du côté du −.', 'ساقه الطويلة من جهة + وساقه القصيرة من جهة −.']],
  plus: e => [e, ['Rail +', 'خطّ +'], ['Tous ses trous sont reliés au + de la pile.', 'كل ثقوبه موصولة بالقطب + للبطارية.']],
  moins: e => [e, ['Rail −', 'خطّ −'], ['Tous ses trous sont reliés au − de la pile.', 'كل ثقوبه موصولة بالقطب − للبطارية.']]
};
/* schéma : une seule boucle, la pile à gauche */
const BOUCLE = (e, d, h) => [{ h: h || 196, t: 'M44 40H320V160H44Z', e: 'pile 44 100 3 V;' + e, d }];

L('M1-A01', {
  bb: 1, p: { bb: BB, b: PILE(2), r: RS(100), m: MET('A') }, b: { r: 'c19 c14' }, w: W('m.+ +b22 r | m.- a19 k | a14 -b11 k' + ALIM),
  et: [['b', ['Piles', 'البطاريات'], ['Elles poussent le courant. Chaque pile ajoute 1,5 V.', 'تدفع التيار. كل بطارية تضيف 1,5 V.']], ['m', ['Ampèremètre', 'جهاز قياس التيار'], ['Le courant le traverse, et il affiche sa valeur.', 'يمرّ التيار داخله فيعرض قيمته.']], ['r', ['Résistance', 'مقاومة'], ['Elle freine le courant. Plus elle est grande, moins il en passe.', 'تكبح التيار. كلّما كبرت مرّ تيار أقلّ.']], N.moins('bb.-b17')],
  sch: BOUCLE('m 182 40 A;r 320 100 <100 Ω', ['une pile de 3 V, un ampèremètre et une résistance de 100 Ω dans la même boucle', 'بطارية 3 V وجهاز قياس التيار ومقاومة 100 Ω في الحلقة نفسها']),
  fin: ['Le courant fait une boucle : pile, ampèremètre, résistance, pile. L’écran affiche 30 mA.', 'يدور التيار في حلقة: البطارية، جهاز القياس، المقاومة، البطارية. تعرض الشاشة 30 mA.'],
  c: [{ k: 'opt', id: 'b', o: 'n', v: [[1, '1,5 V'], [2, '3 V'], [3, '4,5 V']], l: ['Piles', 'البطاريات'] }, RES('r', [47, 100, 220, 1000])],
  r: ['I r', 'V r.a r.b'],
  m: S => [['I = V ÷ R', `${U.V(VB(S))} ÷ ${U.O(S.parts.r.o.r)} = ${I(S, 'r')}`], ['V = I × R', `${I(S, 'r')} × ${U.O(S.parts.r.o.r)} = ${U.V(S.v('r', 'a') - S.v('r', 'b'))}`]],
  a: { t: 'الفولت والأمبير والأوم (قانون أوم)', i: 'نشبّه السلك بأنبوب ماء. <b>الجهد</b> (V) يدفع، و<b>التيار</b> (A) هو ما يمرّ، و<b>المقاومة</b> (Ω) تضيّق الأنبوب. كلّما دفعنا أكثر مرّ أكثر، وكلّما ضيّقنا مرّ أقلّ.', l: ['قانون أوم: I = V ÷ R.', 'إذا ضاعفنا الجهد تضاعف التيار.', 'مع 100 Ω: ‏1,5 V تعطي 15 mA، و3 V تعطي 30 mA، و4,5 V تعطي 45 mA.', 'أسماء الوحدات من العلماء فولتا وأمبير وأوم.'] },
  y: [['Passe de 1 à 2 piles : le courant double.', 'انتقل من بطارية إلى بطاريتين: يتضاعف التيار.'], ['Garde 3 V et choisis 1 kΩ. Les billes de courant ralentissent.', 'أبقِ 3 V واختر 1 kΩ: تتباطأ كريات التيار.'], ['Débranche un fil : le courant s’arrête partout.', 'انزع سلكاً: يتوقّف التيار في كل مكان.']],
  df: [
    ['Fais passer exactement 45 mA.', 'اجعل التيار 45 mA بالضبط.', '45 mA, c’est 4,5 V ÷ 100 Ω.', '‏45 mA هي 4,5 V ÷ 100 Ω.'],
    ['Avant de regarder l’écran, calcule le courant avec 3 V et 220 Ω.', 'قبل النظر إلى الشاشة، احسب التيار مع 3 V و220 Ω.', 'Divise 3 par 220. Le résultat est en ampères : multiplie-le par 1000 pour avoir des mA.', 'اقسم 3 على 220. النتيجة بالأمبير: اضربها في 1000 لتحصل على mA.']],
  q: [['Avec 3 V et 100 Ω, quel courant passe ?', 'مع 3 V و100 Ω، ما هو التيار؟', ['30 mA', '300 mA', '3 mA'], 0], ['Si la résistance augmente, le courant…', 'إذا زادت المقاومة فإن التيار…', [['augmente', 'يزيد'], ['diminue', 'ينقص'], ['ne change pas', 'لا يتغيّر']], 1]]
});

L('M1-A02', {
  bb: 1, trous: 1, va: { l: ['Étape', 'المرحلة'], d: 1, v: [
    { l: ['1. La pile', '1. البطارية'], p: { bb: BB, b: PILE(2) }, b: {}, w: W('b.+ +b1 r | b.- -b1 k'),
      et: [N.pile, N.plus('bb.+b13'), N.moins('bb.-b18'), ['bb.c8', ['Colonne 8', 'العمود 8'], ['Ses cinq trous, de a à e, sont reliés entre eux.', 'ثقوبه الخمسة من a إلى e موصولة ببعضها.']]],
      sch: [{ h: 196, t: 'M44 40H300M44 160H300M44 40V160', e: 'pile 44 100 3 V;x 306 40 rail +|خطّ +;x 306 160 rail −|خطّ −', d: ['la pile alimente les deux rails, sans aucune boucle', 'تغذّي البطارية الخطّين دون أي حلقة'] }],
      fin: ['Les deux rails sont alimentés. Aucun courant ne passe : il manque une boucle.', 'الخطّان مغذّيان. لا يمرّ أي تيار: تنقص حلقة.'] },
    { l: ['2. La boucle', '2. الحلقة'], p: { bb: BB, b: PILE(2), r: RS(220), l: LED() }, b: { r: 'e8 e12', l: 'd12 d13' }, w: W('+b6 a8 r | a13 -b11 k' + ALIM),
      et: [N.r(), N.led, ['bb.a12', ['Colonne 12', 'العمود 12'], ['La résistance et la patte longue de la LED se touchent ici.', 'هنا تتلامس المقاومة والساق الطويلة للمصباح.']], N.moins('bb.-b18')],
      sch: BOUCLE('rh 182 40 220 Ω;led 320 100 <LED', ['une pile de 3 V, une résistance de 220 Ω et une LED dans la même boucle', 'بطارية 3 V ومقاومة 220 Ω ومصباح LED في الحلقة نفسها']),
      fin: ['La LED s’allume : le courant fait le tour complet.', 'يشتعل المصباح: يدور التيار دورة كاملة.'] },
    { l: ['3. L’erreur', '3. الخطأ'], p: { bb: BB, b: PILE(2), r: RS(220), l: LED() }, b: { r: 'e8 e12', l: 'd12 c12' }, w: W('+b6 a8 r | a12 -b10 k' + ALIM),
      et: [['l', ['LED éteinte', 'مصباح مطفأ'], ['Ses deux pattes touchent la même lame de métal : elle n’a aucune tension à ses bornes.', 'ساقاه تلمسان الصفيحة المعدنية نفسها: لا جهد بين طرفيه.']], ['bb.b12', ['Colonne 12', 'العمود 12'], ['Tout le courant passe par cette lame et saute la LED.', 'يمرّ كل التيار في هذه الصفيحة ويتجاوز المصباح.']], ['r', ['Résistance', 'مقاومة'], ['Elle laisse passer 13,6 mA, trois fois plus qu’avec la LED.', 'تمرّر 13,6 mA، أي ثلاثة أضعاف ما يمرّ مع المصباح.']]],
      sch: [{ h: 196, t: 'M44 40H330V160H44ZM220 40V160', e: 'pile 44 100 3 V;rh 132 40 220 Ω;led 220 100 <LED;n 220 40;n 220 160;x 322 100 <lame|الصفيحة', d: ['la lame de métal de la colonne 12 relie les deux pattes de la LED : le courant passe par la lame', 'صفيحة العمود 12 تصل ساقي المصباح ببعضهما: يمرّ التيار في الصفيحة'] }],
      faux: ['Ce montage est faux exprès : les deux pattes de la LED sont dans la même colonne. Compare-le avec l’étape 2.', 'هذا التركيب خاطئ عمداً: ساقا المصباح في العمود نفسه. قارنه بالمرحلة 2.'], fin: ['La LED reste éteinte, et pourtant le courant passe.', 'يبقى المصباح مطفأً رغم أن التيار يمرّ.'] }] },
  r: ['I r', 'V l.a l.k'],
  m: S => S.parts.r ? [['I = (3 − V<sub>LED</sub>) ÷ 220', I(S, 'r')], ['V<sub>LED</sub>', U.V(S.v('l', 'a') - S.v('l', 'k'))]] : [['I', '0 mA']],
  a: { t: 'استعمال لوحة التجارب', i: 'لوحة التجارب تسمح بالتوصيل دون لحام. في داخلها مشابك معدنية تربط الثقوب.', l: ['كل <b>عمود من 5 ثقوب</b> مشبك واحد. الأخدود في الوسط يفصل بين النصفين.', 'كل <b>خط تغذية</b> (+ أحمر و− أزرق) مشبك طويل.', 'لا تربط الخطّين بسلك مباشرة: هذه دارة قصيرة.', 'إذا وُضعت ساقا LED في العمود نفسه، يمرّ التيار كله في المشبك ويبقى المصباح مطفأً.'] },
  y: [['Passe par les étapes 1, 2 et 3 et regarde quand la LED s’allume.', 'مرّ بالمراحل 1 و2 و3 وانظر متى يشتعل المصباح.'], ['À l’étape 3, la LED est éteinte mais le courant passe. Trouve par où.', 'في المرحلة 3 المصباح مطفأ لكن التيار يمرّ. ابحث من أين.']],
  df: [
    ['Remonte la boucle cinq colonnes plus à droite. La LED s’allume-t-elle encore ?', 'أعد تركيب الحلقة خمسة أعمدة إلى اليمين. هل ما زال المصباح يشتعل؟', 'Garde les mêmes écarts : ce qui doit se toucher reste dans la même colonne.', 'احتفظ بالمسافات نفسها: ما يجب أن يتلامس يبقى في العمود نفسه.'],
    ['À l’étape 3, explique à quelqu’un par où passe le courant.', 'في المرحلة 3، اشرح لأحد من أين يمرّ التيار.', 'Suis les billes de courant jusqu’à la colonne 12.', 'اتبع كريات التيار حتى العمود 12.']],
  q: [['Deux trous de la même colonne sont…', 'ثقبان في العمود نفسه…', [['reliés', 'مترابطان'], ['séparés', 'منفصلان'], ['toujours au +', 'دائماً على +']], 0], ['La LED a ses deux pattes dans la même colonne. Elle…', 'ساقا LED في العمود نفسه. المصباح…', [['éclaire fort', 'يضيء بقوة'], ['reste éteinte', 'يبقى مطفأً'], ['clignote', 'يومض']], 1]]
});

L('M1-A03', {
  bb: 1, p: { bb: BB, r: ['res', null, { r: 220, big: 1, d1: 2, d2: 2, m: 1 }], m: MET('ohm') }, b: { r: 'e8 e17' }, w: W('m.- a8 k | m.+ a17 r'),
  et: [['r', ['Résistance', 'مقاومة'], ['Elle est agrandie pour que tu lises ses anneaux. Le doré est à droite.', 'كبّرناها لتقرأ حلقاتها. الحلقة الذهبية إلى اليمين.']], ['m', ['Ohmmètre', 'جهاز قياس الأوم'], ['Il envoie un tout petit courant et calcule la résistance.', 'يرسل تياراً صغيراً جداً ويحسب المقاومة.']]],
  sch: [{ h: 190, t: 'M120 40H260V150H120Z', e: 'm 120 95 Ω;r 260 95 220 Ω', d: ['un ohmmètre relié aux deux pattes d’une résistance de 220 Ω', 'جهاز قياس الأوم موصول بساقي مقاومة 220 Ω'] }], fin: ['L’ohmmètre lit 220 Ω : rouge, rouge, marron.', 'يقرأ الجهاز 220 Ω: أحمر، أحمر، بنّي.'],
  c: [{ k: 'bands', id: 'r' }], r: ['R m'],
  m: S => { const o = S.parts.r.o; return [['(10 × a + b) × 10<sup>c</sup>', `${o.d1}${o.d2} × ${o.m < 4 ? 10 ** o.m : '10<sup>' + o.m + '</sup>'} = ${U.O(o.r)}`], ['± 5 %', `${U.O(o.r * 0.95)} … ${U.O(o.r * 1.05)}`]]; },
  a: { t: 'قراءة رمز الألوان', i: 'قيمة المقاومة مرسومة بحلقات ملوّنة: رقمان، ثم مُضاعِف (عدد الأصفار)، ثم نسبة الدقة. نقرأ من الطرف الذي تتقارب فيه الحلقات.', l: ['أسود 0، بنّي 1، أحمر 2، برتقالي 3، أصفر 4، أخضر 5، أزرق 6، بنفسجي 7، رمادي 8، أبيض 9.', 'أحمر-أحمر-بنّي-ذهبي = 22 × 10 = <b>220 Ω ± 5 %</b>.', 'بنّي-أسود-برتقالي-ذهبي = 10 × 1000 = <b>10 kΩ ± 5 %</b>.', 'للتذكّر: الترتيب يتبع ألوان قوس قزح، الداكنة في الأسفل والفاتحة في الأعلى.'] },
  y: [['Compose 220 Ω, puis 1 kΩ, puis 10 kΩ avec les anneaux.', 'كوّن 220 Ω ثم 1 kΩ ثم 10 kΩ بالحلقات.'], ['L’ohmmètre confirme ta lecture.', 'جهاز قياس الأوم يؤكّد قراءتك.']],
  df: [
    ['Compose 4,7 kΩ avec les anneaux.', 'كوّن 4,7 kΩ بالحلقات.', '4700, c’est 47 suivi de deux zéros. Cherche les couleurs de 4, de 7, puis de 2.', '‏4700 هي 47 يليها صفران. ابحث عن ألوان 4 ثم 7 ثم 2.'],
    ['Une résistance porte marron, vert, jaune. Lis sa valeur avant de vérifier.', 'مقاومة تحمل بنّي، أخضر، أصفر. اقرأ قيمتها قبل التحقّق.', '1, puis 5, puis quatre zéros.', '‏1 ثم 5 ثم أربعة أصفار.']],
  q: [['Marron, noir, rouge : quelle valeur ?', 'بنّي، أسود، أحمر: ما هي القيمة؟', ['100 Ω', '1 kΩ', '10 kΩ'], 1], ['L’anneau doré à part indique…', 'الحلقة الذهبية المنفردة تدلّ على…', [['la tolérance', 'نسبة الدقة'], ['le premier chiffre', 'الرقم الأول'], ['la marque', 'العلامة التجارية']], 0]]
});

L('M1-A04', {
  bb: 1, p: { bb: BB, b: PILE(2), r1: RS(1000, 'R1'), r2: RS(2000, 'R2'), m1: MET('V', -8.6, 'V1'), m2: MET('V', 8.4, 'V2') }, b: { r1: 'c8 c13', r2: 'd13 d18' }, w: W('+b6 a8 r | a18 -b15 k | m1.+ e8 r | m1.- e13 k | m2.+ b13 r | m2.- e18 k' + ALIM),
  et: [['r1', ['R1', 'R1'], ['La résistance du haut du pont : du + au point milieu.', 'المقاومة العليا: من + إلى النقطة الوسطى.']], ['r2', ['R2', 'R2'], ['La résistance du bas du pont : du point milieu au −.', 'المقاومة السفلى: من النقطة الوسطى إلى −.']], ['bb.a13', ['Point milieu', 'النقطة الوسطى'], ['Les deux résistances se touchent ici. La tension se partage à cet endroit.', 'هنا تتلامس المقاومتان، وهنا يُقسَّم الجهد.']], ['m1', ['Voltmètre V1', 'جهاز القياس V1'], ['Il mesure la tension sur R1.', 'يقيس الجهد على R1.']], ['m2', ['Voltmètre V2', 'جهاز القياس V2'], ['Il mesure la tension sur R2.', 'يقيس الجهد على R2.']]],
  sch: [{ h: 262, t: 'M44 30H300V230H44ZM170 30V230M170 130H300', e: 'pile 44 130 3 V;r 170 80 <R1 1 kΩ;r 170 180 <R2 2 kΩ;m 300 80 V;m 300 180 V;x 326 80 V1;x 326 180 V2;n 170 30;n 170 130;n 170 230;n 300 130', d: ['R1 de 1 kΩ puis R2 de 2 kΩ, l’une après l’autre entre le + et le −, avec un voltmètre sur chacune', 'R1 ‏1 kΩ ثم R2 ‏2 kΩ على التوالي بين + و−، مع جهاز قياس على كل واحدة'] }],
  fin: ['Les 3 V sont partagés : 1 V sur R1 et 2 V sur R2.', 'تُقسَّم 3 V: ‏1 V على R1 و2 V على R2.'],
  c: [RES('r1', [1000, 2000, 10000], ['R1 (en haut)', 'R1 (الأعلى)']), RES('r2', [1000, 2000, 10000], ['R2 (en bas)', 'R2 (الأسفل)'])],
  r: ['I r1', 'V r2.a r2.b'],
  m: S => { const a = S.parts.r1.o.r, b = S.parts.r2.o.r; return [['V<sub>sortie</sub> = V × R2 ÷ (R1 + R2)', `${U.V(VB(S))} × ${U.O(b)} ÷ ${U.O(a + b)} = ${U.V(S.v('r2', 'a') - S.v('r2', 'b'))}`], ['V1 + V2', `${U.V(S.v('r1', 'a') - S.v('r1', 'b'))} + ${U.V(S.v('r2', 'a') - S.v('r2', 'b'))}`]]; },
  a: { t: 'مقسّم الجهد', i: 'مقاومتان على التوالي تتقاسمان جهد التغذية حسب قيمتيهما. جهد النقطة الوسطى تحدّده النسبة بينهما.', l: ['<b>V = جهد التغذية × R2 ÷ (R1 + R2)</b>.', 'النسبة وحدها تهمّ: ‏1 kΩ/1 kΩ و10 kΩ/10 kΩ يعطيان النصف.', 'هذا صحيح ما دام لا شيء يسحب تياراً من النقطة الوسطى.', 'معظم الحسّاسات تعمل بهذه الطريقة.'] },
  y: [['Mets R1 = R2 : chaque voltmètre affiche 1,5 V.', 'اجعل R1 = R2: كل جهاز يعرض 1,5 V.'], ['Multiplie les deux par 10 : rien ne change, sauf le courant.', 'اضرب الاثنتين في 10: لا شيء يتغيّر سوى التيار.']],
  df: [
    ['Obtiens 1 V sur R2.', 'احصل على 1 V على R2.', 'R1 doit être deux fois plus grande que R2.', 'يجب أن تكون R1 ضعف R2.'],
    ['Quelle est la plus petite tension que tu peux lire sur R2 ?', 'ما أصغر جهد يمكنك قراءته على R2؟', 'Mets la plus grande résistance en haut et la plus petite en bas.', 'ضع أكبر مقاومة في الأعلى وأصغرها في الأسفل.']],
  q: [['R1 = R2 sous 3 V. Au point milieu :', 'R1 = R2 تحت 3 V. في النقطة الوسطى:', ['3 V', '1,5 V', '0 V'], 1], ['Pour augmenter la tension de sortie, il faut…', 'لرفع جهد الخروج يجب…', [['augmenter R2', 'زيادة R2'], ['augmenter R1', 'زيادة R1'], ['retirer R2 et garder un fil', 'وضع سلك مكان R2']], 0]]
});

/* la boucle de base : rail +, résistance, LED, rail − */
const LOOP = r => ({ bb: 1, p: { bb: BB, b: PILE(2), r: RS(r), l: LED() }, b: { r: 'c10 c14', l: 'd14 d15' }, w: W('+b8 a10 r | a15 -b12 k' + ALIM) }), SCHL = v => BOUCLE(`rh 182 40 ${v};led 320 100 <LED`, ['une pile de 3 V, une résistance et une LED dans la même boucle', 'بطارية 3 V ومقاومة ومصباح LED في الحلقة نفسها']);
L('M1-A05', {
  ...LOOP(220),
  et: [['l', ['LED', 'مصباح LED'], ['Le côté plat de sa base marque la patte courte, celle du −.', 'الجهة المسطّحة من قاعدته تدلّ على الساق القصيرة، ساق −.']], N.r(), N.plus('bb.+b18'), N.moins('bb.-b20')], sch: SCHL('220 Ω'), fin: ['La LED s’allume : le courant la traverse dans le bon sens.', 'يشتعل المصباح: يعبره التيار في الاتجاه الصحيح.'],
  c: [{ k: 'tog', id: 'l', o: 'flip', l: ['Retourner la LED', 'اقلب المصباح'], v: [['Bon sens', 'الاتجاه الصحيح'], ['À l’envers', 'معكوس']] }],
  r: ['I l', 'V l.a l.k'],
  m: S => [['I = (3 − V<sub>LED</sub>) ÷ 220', S.parts.l.o.flip ? '0 mA' : `(3 − 2) ÷ 220 ≈ ${I(S, 'l')}`], ['V<sub>LED</sub>', U.V(Math.abs(S.v('l', 'a') - S.v('l', 'k')))]],
  a: { t: 'اتجاه واحد فقط (قطبية LED)', i: 'مصباح LED ثنائيّ: التيار يمرّ في اتجاه واحد. الساق <b>الطويلة</b> (المصعد) نحو +، والساق <b>القصيرة</b> (المهبط) نحو −.', l: ['في الاتجاه الصحيح: I = (3 − 2) ÷ 220 ≈ 4,5 mA والمصباح يضيء.', 'معكوساً: I = 0، ويظهر الجهد كله بين طرفي LED.', 'لا يتحمّل LED أكثر من حوالي 5 V معكوسة.'] },
  y: [['Retourne la LED : elle s’éteint, sans se casser.', 'اقلب LED: ينطفئ دون أن يتلف.'], ['Regarde la tension à ses bornes : elle passe de 2 V à 3 V.', 'انظر إلى الجهد بين طرفيه: ينتقل من 2 V إلى 3 V.']],
  df: [
    ['Monte la LED à l’envers exprès, et lis ce que le Hub te dit.', 'ركّب المصباح مقلوباً عمداً واقرأ ما يقوله لك Hub.', 'Dans l’étape Monter, mets la patte longue du côté du −.', 'في مرحلة «أركّب» ضع الساق الطويلة من جهة −.'],
    ['La LED est à l’envers. Où sont passés les 3 V ?', 'المصباح مقلوب. أين ذهبت 3 V؟', 'Regarde la tension affichée aux bornes de la LED.', 'انظر إلى الجهد المعروض بين طرفي المصباح.']],
  q: [['La patte longue de la LED va vers…', 'الساق الطويلة لـ LED تتّجه نحو…', [['le +', '+'], ['le −', '−'], ['peu importe', 'لا يهمّ']], 0], ['LED à l’envers sous 3 V : le courant vaut…', 'LED معكوس تحت 3 V: التيار…', ['0 mA', '4,5 mA', '30 mA'], 0]]
});

L('M1-A06', {
  ...LOOP(220),
  et: [['r', ['Résistance', 'مقاومة'], ['C’est elle qui décide du courant. Change-la sous la scène.', 'هي التي تحدّد التيار. غيّرها أسفل المشهد.']], ['l', ['LED', 'مصباح LED'], ['Au-delà de 20 mA, elle chauffe, puis elle grille.', 'فوق 20 mA يسخن ثم يحترق.']], N.plus('bb.+b18'), N.moins('bb.-b20')], sch: SCHL('R'), fin: ['La LED s’allume avec 4,5 mA. La résistance la protège.', 'يشتعل المصباح بتيار 4,5 mA. المقاومة تحميه.'],
  c: [RES('r', [220, 100, 47, 0.5], ['À la place de la résistance', 'مكان المقاومة']), { k: 'fix', id: 'l', l: ['Remplacer la LED', 'غيّر المصباح'] }],
  r: ['I l', 'V l.a l.k'],
  m: S => [['I = (V − V<sub>LED</sub>) ÷ R', I(S, 'l')], ['P = V × I', U.n((S.v('l', 'a') - S.v('l', 'k')) * (S.parts.l.i.i || 0) * 1000, 0) + ' mW'], ['Max', '20 mA']],
  a: { t: 'تيار أكثر من اللازم', i: 'بعد جهد العتبة يرتفع تيار LED بسرعة كبيرة. المقاومة هي التي تحدّه. بدونها يحترق LED في حوالي ثانية.', l: ['220 Ω: حوالي 4,5 mA، مريح.', '47 Ω: حوالي 20 mA، في الحدّ الأقصى.', 'سلك فقط: حوالي 100 mA، يتلف LED ويصبح دارة مفتوحة.', 'القاعدة: كل LED يحتاج إلى ما يحدّ التيار، 20 mA كحدّ أقصى.'] },
  y: [['Essaie 100 Ω puis 47 Ω : la LED brille de plus en plus.', 'جرّب 100 Ω ثم 47 Ω: يزداد ضوء LED.'], ['Mets un simple fil, compte une seconde… puis remplace la LED.', 'ضع سلكاً فقط وعدّ ثانية واحدة… ثم غيّر LED.']],
  df: [
    ['Avec 100 Ω, quel courant passe ? Calcule-le, puis vérifie.', 'مع 100 Ω، ما هو التيار؟ احسبه ثم تحقّق.', '(3 − 2) ÷ 100, en ampères.', '(3 − 2) ÷ 100 بالأمبير.'],
    ['Grille une LED exprès, puis regarde quel courant elle laisse passer.', 'احرق مصباحاً عمداً ثم انظر أي تيار يمرّره.', 'Choisis « Fil » et attends deux secondes.', 'اختر «سلك» وانتظر ثانيتين.']],
  q: [['À quoi sert la résistance devant la LED ?', 'ما دور المقاومة أمام LED؟', [['Limiter le courant', 'الحدّ من التيار'], ['Changer la couleur', 'تغيير اللون'], ['Stocker l’énergie', 'تخزين الطاقة']], 0], ['Une LED grillée se comporte comme…', 'LED المحترق يتصرّف مثل…', [['un fil', 'سلك'], ['un circuit ouvert', 'دارة مفتوحة'], ['une pile', 'بطارية']], 1]]
});

L('M1-A07', {
  bb: 1, p: { bb: BB, b: PILE(2), r: RS(4700), c: ['cap', null, { c: 470e-6 }], s: ['button', null, { c: '#B91C1C', tag: ['Vider', 'تفريغ'] }] }, b: { r: 'b8 b12', c: 'd12 d13', s: 'd17 d19' }, w: W('+b6 a8 r | a13 -b11 k | a12 a17 y | a19 -b16 k' + ALIM),
  et: [['c', ['Condensateur', 'مكثّف'], ['Sa bande claire est du côté du −. La petite jauge montre sa charge.', 'شريطه الفاتح من جهة −. المقياس الصغير يبيّن شحنته.']], ['r', ['Résistance', 'مقاومة'], ['Elle ralentit le remplissage.', 'تبطئ الامتلاء.']], ['s', ['Bouton « Vider »', 'زر «تفريغ»'], ['Il relie les deux pattes du condensateur, qui se vide d’un coup.', 'يصل ساقي المكثّف ببعضهما فيفرغ دفعة واحدة.']], N.moins('bb.-b21')],
  sch: [{ h: 254, t: 'M44 40H330V220H44ZM220 40V220', e: 'pile 44 130 3 V;rh 138 40 4,7 kΩ;c 220 130 <470 µF;b 330 130 <Vider|تفريغ;n 220 40;n 220 220', d: ['la pile charge un condensateur de 470 µF à travers une résistance de 4,7 kΩ ; un bouton relie les deux pattes du condensateur', 'تشحن البطارية مكثّف 470 µF عبر مقاومة 4,7 kΩ، وزرّ يصل ساقي المكثّف ببعضهما'] }],
  fin: ['Le condensateur se remplit : sa tension monte vers 3 V.', 'يمتلئ المكثّف: يصعد جهده نحو 3 V.'],
  c: [RES('r', [1000, 4700, 10000]), { k: 'opt', id: 'c', o: 'c', v: [[100e-6, '100 µF'], [470e-6, '470 µF']], l: ['Condensateur', 'المكثّف'] }, { k: 'btn', id: 's', l: ['Vider le condensateur', 'أفرغ المكثّف'] }, { k: 'pow' }],
  r: ['V c.a c.b', 'I r'], s: [['c.a', 'V condensateur']], sv: 3.2, ss: 12,
  m: S => { const R = S.parts.r.o.r, C = S.parts.c.o.c, v = S.parts.c.v; return [['τ = R × C', `${U.O(R)} × ${U.F(C)} = ${U.s(R * C)}`], ['V ÷ 3 V', U.n(v / 3 * 100, 0) + ' %'], ['Q = C × V', U.n(C * v * 1000, 2) + ' mC']]; },
  a: { t: 'شحن مكثّف', i: 'المكثّف صفيحتان معدنيتان بينهما عازل رقيق. عند وصله بالتغذية يجمع الشحنات حتى يساوي جهده جهد التغذية، ثم يحتفظ بها حتى لو قُطعت التغذية.', l: ['ثابت الزمن: <b>τ = R × C</b>.', 'بعد τ واحدة: 63 % من الجهد. بعد 5 τ: ممتلئ تقريباً.', 'تيار الشحن قويّ في البداية ثم يضعف شيئاً فشيئاً.', '<b>السلامة:</b> المكثّفات الكبيرة تبقى مشحونة بعد فصل الجهاز.'] },
  y: [['Appuie sur « Vider », relâche et regarde la courbe remonter.', 'اضغط «تفريغ» ثم اترك الزر وانظر إلى المنحنى يصعد.'], ['Coupe l’alimentation : la tension reste.', 'اقطع التغذية: الجهد يبقى.'], ['Passe à 10 kΩ : c’est deux fois plus lent.', 'انتقل إلى 10 kΩ: أبطأ بمرّتين.']],
  df: [
    ['Règle le montage pour atteindre 63 % en 5 secondes environ.', 'اضبط التركيب ليبلغ 63 % في حوالي 5 ثوانٍ.', 'Multiplie R par C. 10 kΩ × 470 µF donne 4,7 s.', 'اضرب R في C. ‏10 kΩ × 470 µF تعطي 4,7 s.'],
    ['Coupe l’alimentation, attends, puis vide le condensateur. Que montre la courbe ?', 'اقطع التغذية وانتظر ثم أفرغ المكثّف. ماذا يظهر المنحنى؟', 'La tension reste presque la même, puis elle tombe à 0 V quand tu appuies.', 'يبقى الجهد تقريباً كما هو، ثم ينزل إلى 0 V عندما تضغط.']],
  q: [['Après 1 τ, le condensateur est chargé à environ…', 'بعد τ واحدة يُشحن المكثّف بحوالي…', ['50 %', '63 %', '100 %'], 1], ['Pour charger plus lentement, on peut…', 'لشحن أبطأ يمكن…', [['augmenter R', 'زيادة R'], ['diminuer C', 'إنقاص C'], ['enlever la résistance', 'نزع المقاومة']], 0]]
});

L('M1-A08', {
  bb: 1, p: { bb: BB, b: PILE(2), q1: ['npn', null, { tag: 'Q1' }], q2: ['npn', null, { tag: 'Q2' }], l1: LED(), l2: LED('green'), r1: RS(220), r2: RS(220), rb1: RS(47000), rb2: RS(47000), c1: ['cap', null, { c: 22e-6, tag: 'C1' }], c2: ['cap', null, { c: 22e-6, tag: 'C2' }] },
  b: { q1: 'b6 b7 b8', q2: 'b20 b21 b22', l1: 'f6 e6', l2: 'f20 e20', r1: '+h5 j6', r2: '+h17 j20', rb1: '+b6 a7', rb2: '+b17 a21', c1: 'd6 d4', c2: 'd20 d18' }, w: W('c4 c21 p | c18 c7 b | a8 -b7 k | a22 -b19 k | +b25 +h25 r' + ALIM),
  et: [['q1', ['Transistor Q1', 'الترانزستور Q1'], ['Il allume la LED rouge.', 'يشعل المصباح الأحمر.']], ['q2', ['Transistor Q2', 'الترانزستور Q2'], ['Il allume la LED verte.', 'يشعل المصباح الأخضر.']], ['c1', ['Condensateur C1', 'المكثّف C1'], ['Quand Q1 s’allume, il bloque Q2 un moment.', 'عندما يوصل Q1 يوقف Q2 لحظة.']], ['c2', ['Condensateur C2', 'المكثّف C2'], ['Quand Q2 s’allume, il bloque Q1 un moment.', 'عندما يوصل Q2 يوقف Q1 لحظة.']], ['rb2', ['47 kΩ', '47 kΩ'], ['Elle fait remonter la base de Q2 peu à peu. Elle règle le rythme avec C1.', 'ترفع قاعدة Q2 شيئاً فشيئاً. تحدّد الإيقاع مع C1.']]],
  sch: [{ h: 288, t: 'M34 30H310V180M310 248V262H34M70 30V180M70 248V262M150 30V158M230 30V158M70 158H150M230 158H310M150 158L270 214M230 158L110 214', e: 'o 30 30 ^+ 3 V;o 30 262 ^−;r 70 72 220 Ω;led 70 122;r 150 72 47 kΩ;r 230 72 47 kΩ;r 310 72 220 Ω;led 310 122;ch 110 158 C1;cg 270 158 C2;qg 80 214 <Q1;q 300 214 Q2;x 110 194 ^22 µF;x 270 194 ^22 µF;n 70 30;n 150 30;n 230 30;n 70 158;n 150 158;n 230 158;n 310 158;n 70 262', d: ['deux moitiés pareilles : une résistance de 220 Ω, une LED et un transistor ; C1 va du collecteur de Q1 à la base de Q2, C2 du collecteur de Q2 à la base de Q1 ; une résistance de 47 kΩ va du + à chaque base', 'نصفان متشابهان: مقاومة 220 Ω ومصباح وترانزستور. يصل C1 مجمّع Q1 بقاعدة Q2، ويصل C2 مجمّع Q2 بقاعدة Q1، ومقاومة 47 kΩ من + إلى كل قاعدة'] }],
  fin: ['Les deux LED s’allument chacune à leur tour.', 'يشتعل المصباحان بالتناوب.'],
  init: S => { if (S.parts.c1) S.parts.c1.v = 0.8; },
  c: [{ k: 'opt', id: 'c1', o: 'c', v: [[10e-6, '10 µF'], [22e-6, '22 µF'], [47e-6, '47 µF']], l: ['C1 (LED rouge)', 'C1 (الأحمر)'] }, { k: 'opt', id: 'c2', o: 'c', v: [[10e-6, '10 µF'], [22e-6, '22 µF'], [47e-6, '47 µF']], l: ['C2 (LED verte)', 'C2 (الأخضر)'] }],
  r: ['I l1', 'I l2'], s: [['q1.b', 'Base Q1'], ['q2.b', 'Base Q2']], sv: 1, smin: -1.2, ss: 4, sub: 8,
  m: S => [['τ1 = 47 kΩ × C1', U.s(47000 * S.parts.c1.o.c)], ['τ2 = 47 kΩ × C2', U.s(47000 * S.parts.c2.o.c)]],
  a: { t: 'مصباحان يومضان بالتناوب', i: 'بترانزستورين ومكثّفين متقاطعين يشتعل مصباحان بالتناوب دون توقّف. عندما يوصل ترانزستور، يُبقي المكثّف قاعدة الآخر تحت 0 V، ثم ترتفع ببطء عبر 47 kΩ. عند 0,7 V تنعكس الأدوار.', l: ['47 kΩ × C1 تحدّد مدّة المصباح الأحمر، و47 kΩ × C2 مدّة الأخضر.', 'مكثّف أكبر يعني وميضاً أبطأ.', 'هذه الدارة «ساعة» إلكترونية: نجدها في الوامضات والطنّانات.', 'نسخة منها بحالتين ثابتتين تخزّن بتّاً واحداً في الحاسوب.'] },
  y: [['Mets C1 à 47 µF et garde C2 : une LED reste allumée plus longtemps.', 'اجعل C1 ‏47 µF وأبقِ C2: يبقى أحد المصباحين مشتعلاً مدّة أطول.'], ['Suis les courbes : chaque base remonte jusqu’à 0,7 V, puis tout bascule.', 'تابع المنحنيات: كل قاعدة تصعد إلى 0,7 V ثم ينقلب كل شيء.']],
  df: [
    ['Fais rester la LED verte allumée deux fois plus longtemps que la rouge.', 'اجعل المصباح الأخضر يبقى مشتعلاً ضعف مدّة الأحمر.', 'C2 règle la LED verte. Prends une valeur environ deux fois plus grande que C1.', '‏C2 يحدّد المصباح الأخضر. اختر قيمة تساوي حوالي ضعف C1.'],
    ['Trouve le réglage qui clignote le plus vite.', 'ابحث عن الإعداد الذي يومض أسرع.', 'Un petit condensateur se remplit vite.', 'المكثّف الصغير يمتلئ بسرعة.']],
  q: [['Qu’est-ce qui fixe le rythme ?', 'ما الذي يحدّد الإيقاع؟', [['Les condensateurs et les 47 kΩ', 'المكثّفات و47 kΩ'], ['La couleur des LED', 'لون المصابيح'], ['La longueur des fils', 'طول الأسلاك']], 0], ['À quelle tension de base un transistor commence-t-il à conduire ?', 'عند أي جهد للقاعدة يبدأ الترانزستور بالتوصيل؟', ['0,1 V', '0,7 V', '3 V'], 1]]
});

L('M1-A09', {
  bb: 1, p: { bb: BB, b: PILE(2), s: ['button', null, {}], r: RS(220), l: LED() }, b: { s: 'd8 d10', r: 'c10 c14', l: 'd14 d15' }, w: W('+b6 a8 r | a15 -b12 k' + ALIM), c: [{ k: 'btn', id: 's', l: ['Appuyer', 'اضغط'] }], r: ['I l', 'V s.a s.b'],
  et: [['s', ['Bouton', 'زر ضغط'], ['Appuyé, il relie ses deux côtés. Relâché, un ressort les sépare.', 'عند الضغط يصل جهتيه. عند الترك يفصلهما نابض.']], N.r(), N.led, N.moins('bb.-b18')],
  sch: BOUCLE('bh 130 40;x 130 76 ^bouton|زر;rh 236 40 220 Ω;led 320 100 <LED', ['une pile de 3 V, un bouton, une résistance de 220 Ω et une LED dans la même boucle', 'بطارية 3 V وزر ومقاومة 220 Ω ومصباح LED في الحلقة نفسها']), fin: ['Appuie sur le bouton : la LED s’allume.', 'اضغط الزر: يشتعل المصباح.'],
  m: S => [['I', I(S, 'l')], [HUB.x('V bouton', 'V الزر'), U.V(S.v('s', 'a') - S.v('s', 'b'))]],
  a: { t: 'اضغط ليشتعل (زر الضغط)', i: 'زر الضغط يصل سلكين فقط ما دمنا نضغط. عند تركه يفتح نابضٌ الدارة.', l: ['مضغوط: I = (3 − 2) ÷ 220 ≈ 4,5 mA. التيار نفسه في كل الحلقة.', 'متروك: I = 0 في كل مكان، والجهد كله (3 V) بين طرفي الزر.', 'قطعٌ في أي نقطة من الحلقة يوقف كل شيء.'] },
  y: [['Appuie sur le bouton de la scène 3D, ou maintiens la barre d’espace.', 'اضغط الزر في المشهد ثلاثي الأبعاد، أو أبقِ الضغط على مفتاح المسافة.'], ['Compare la tension du bouton appuyé et relâché.', 'قارن جهد الزر مضغوطاً ومتروكاً.']],
  df: [
    ['Envoie SOS en morse avec le bouton.', 'أرسل SOS بلغة مورس بالزر.', 'Trois appuis courts, trois longs, trois courts.', 'ثلاث ضغطات قصيرة، ثلاث طويلة، ثلاث قصيرة.'],
    ['Bouton relâché, trouve où sont les 3 V.', 'الزر متروك: ابحث أين توجد 3 V.', 'Regarde la tension affichée pour le bouton.', 'انظر إلى الجهد المعروض للزر.']],
  q: [['Bouton relâché : où se trouvent les 3 V ?', 'الزر متروك: أين توجد 3 V؟', [['Sur la LED', 'على LED'], ['Sur la résistance', 'على المقاومة'], ['Entre les contacts du bouton', 'بين طرفي الزر']], 2], ['Le courant dans la LED et dans la résistance est…', 'التيار في LED وفي المقاومة…', [['le même', 'نفسه'], ['plus grand dans la LED', 'أكبر في LED'], ['plus petit dans la LED', 'أصغر في LED']], 0]]
});

const SW = (id, l) => ({ k: 'tog', id, o: 'on', l, v: [['Ouvert', 'مفتوح'], ['Fermé', 'مغلق']] });
const S12 = { bb: BB, b: PILE(2), s1: ['switch', null, { on: 0, tag: 'S1' }], s2: ['switch', null, { on: 0, tag: 'S2' }], r: RS(220), l: LED() }, B12 = { s1: 'd6 d7 d8', s2: 'd11 d12 d13', r: 'c12 c17', l: 'd17 d18' }, NS1 = ['s1', ['Interrupteur S1', 'القاطع S1'], ['Touche son curseur : à gauche, il relie ses pattes 1 et 2.', 'المس مزلاجه: عندما يكون إلى اليسار يصل ساقيه 1 و2.']];
L('M1-A10', {
  bb: 1, va: { l: ['Montage', 'التركيب'], d: 0, v: [
    { l: ['Série (ET)', 'توالٍ (AND)'], p: S12, b: B12, w: W('+b5 a6 r | b7 b11 y | a18 -b15 k' + ALIM),
      et: [NS1, ['s2', ['Interrupteur S2', 'القاطع S2'], ['Il vient après S1 : le courant doit passer par les deux.', 'يأتي بعد S1: يجب أن يمرّ التيار في الاثنين.']], N.r(), N.led],
      sch: [{ h: 224, t: 'M44 40H330V180H44Z', e: 'pile 44 110 3 V;swh 146 40 S1;swh 252 40 S2;r 330 110 <220 Ω;ledg 190 180 _LED', d: ['S1, puis S2, une résistance de 220 Ω et une LED, à la suite dans la même boucle', 'S1 ثم S2 ثم مقاومة 220 Ω ومصباح LED، واحداً بعد الآخر في الحلقة نفسها'] }],
      fin: ['La LED ne s’allume que si les deux interrupteurs sont fermés.', 'لا يشتعل المصباح إلا إذا أُغلق القاطعان.'] },
    { l: ['Parallèle (OU)', 'توازٍ (OR)'], p: S12, b: B12, w: W('+b5 a6 r | +b9 a11 r | b7 b12 y | a18 -b15 k' + ALIM),
      et: [NS1, ['s2', ['Interrupteur S2', 'القاطع S2'], ['Il est à côté de S1 : le courant a deux chemins possibles.', 'هو بجانب S1: أمام التيار طريقان.']], N.r(), N.led],
      sch: [{ h: 236, t: 'M44 40H330V192H44ZM100 40V96H270V40', e: 'pile 44 116 3 V;swh 185 40 S1;swh 185 96 S2;n 100 40;n 270 40;r 330 132 <220 Ω;ledg 190 192 _LED', d: ['S1 et S2 côte à côte, puis une résistance de 220 Ω et une LED', 'S1 وS2 جنباً إلى جنب، ثم مقاومة 220 Ω ومصباح LED'] }],
      fin: ['Un seul interrupteur fermé suffit pour allumer la LED.', 'يكفي قاطع واحد مغلق ليشتعل المصباح.'] }] },
  c: [SW('s1', ['Interrupteur S1', 'القاطع S1']), SW('s2', ['Interrupteur S2', 'القاطع S2'])], r: ['I l'],
  m: (S, v) => [[v ? 'S1 ∨ S2' : 'S1 ∧ S2', `${+S.parts.s1.o.on} ${v ? '∨' : '∧'} ${+S.parts.s2.o.on} = ${S.parts.l.on > 0.2 ? 1 : 0}`]],
  a: { t: 'AND وOR بقاطعين', i: 'قاطعان <b>على التوالي</b> يجب أن يُغلقا معاً (AND). <b>على التوازي</b> يكفي واحد (OR). هذان هما القراران الأساسيان في كل حاسوب.', l: ['على التوالي: المصباح يشتعل فقط إذا كان S1 وS2 مغلقين.', 'على التوازي: يشتعل إذا أُغلق S1 أو S2.', 'بتعويض القاطعين بترانزستورات نحصل على بوابتي AND وOR.'] },
  y: [['Remplis la table : essaie les 4 combinaisons de S1 et S2.', 'املأ الجدول: جرّب التركيبات الأربع لـ S1 وS2.'], ['Change de montage et recommence.', 'غيّر التركيب وأعد التجربة.']],
  df: [
    ['Un coffre s’ouvre seulement si deux personnes tournent leur clé. Quel montage choisis-tu ?', 'خزنة لا تُفتح إلا إذا أدار شخصان مفتاحيهما. أي تركيب تختار؟', 'Il faut S1 et S2 en même temps.', 'يجب S1 وS2 في الوقت نفسه.'],
    ['Imagine un troisième interrupteur en série. Combien de combinaisons allument la LED ?', 'تخيّل قاطعاً ثالثاً على التوالي. كم تركيبة تشعل المصباح؟', 'Les trois doivent être fermés : il n’y en a qu’une.', 'يجب أن تكون الثلاثة مغلقة: تركيبة واحدة فقط.']],
  q: [['En série, S1 fermé et S2 ouvert : la LED est…', 'على التوالي، S1 مغلق وS2 مفتوح: المصباح…', [['allumée', 'مشتعل'], ['éteinte', 'مطفأ']], 1], ['La sonnette d’une maison à deux portes, un bouton par porte : c’est…', 'جرس منزل ببابين وزر لكل باب: هذا…', [['ET (série)', 'AND (توالٍ)'], ['OU (parallèle)', 'OR (توازٍ)']], 1]]
});

L('M1-A11', {
  bb: 1, p: { bb: BB, b: PILE(2), q: ['npn', null, {}], l: LED(), r: RS(220), rb: RS(47000), s: ['button', null, {}] }, b: { q: 'b15 b16 b17', l: 'd14 d15', r: 'c10 c14', rb: 'c21 c16', s: 'd21 d23' }, w: W('+b8 a10 r | a17 -b14 k | +b20 a23 r' + ALIM), c: [{ k: 'btn', id: 's', l: ['Appuyer', 'اضغط'] }, RES('rb', [10000, 47000, 1000000], ['Résistance de base', 'مقاومة القاعدة'])], r: ['I rb', 'I l'],
  et: [['q', ['Transistor BC547', 'الترانزستور BC547'], ['De gauche à droite : collecteur, base, émetteur.', 'من اليسار إلى اليمين: المجمّع، القاعدة، الباعث.']], ['rb', ['Résistance de base', 'مقاومة القاعدة'], ['Elle ne laisse entrer qu’un tout petit courant dans la base.', 'لا تترك إلا تياراً صغيراً جداً يدخل القاعدة.']], ['s', ['Bouton', 'زر ضغط'], ['Il envoie le petit courant qui commande.', 'يرسل التيار الصغير الذي يتحكّم.']], ['l', ['LED', 'مصباح LED'], ['Le grand courant la traverse, puis il passe par le transistor.', 'يعبرها التيار الكبير ثم يمرّ في الترانزستور.']]],
  sch: [{ h: 292, t: 'M44 30H290V180M290 248V262H44V30M150 30V214H250', e: 'pile 44 146 3 V;b 150 78 bouton|زر;r 150 150 47 kΩ;r 290 72 220 Ω;led 290 128 LED;q 280 214 BC547;n 150 30', d: ['du + à la base, à travers le bouton et 47 kΩ ; du + au collecteur, à travers 220 Ω et la LED ; l’émetteur va au −', 'من + إلى القاعدة عبر الزر و47 kΩ، ومن + إلى المجمّع عبر 220 Ω والمصباح، والباعث إلى −'] }],
  fin: ['Appuie : un tout petit courant dans la base allume la LED.', 'اضغط: تيار صغير جداً في القاعدة يشعل المصباح.'],
  m: S => { const ib = Math.abs(S.parts.rb.i.i || 0), ic = S.parts.l.i.i || 0; return [['I<sub>B</sub> = (3 − 0,7) ÷ R<sub>B</sub>', U.A(ib)], ['I<sub>C</sub>', U.A(ic)], ['I<sub>C</sub> ÷ I<sub>B</sub>', ib > 1e-7 ? '× ' + U.n(ic / ib, 0) : '—']]; },
  a: { t: 'قاطع يتحكّم فيه التيار', i: 'إذا أرسلنا إلى القاعدة تياراً أكبر من اللازم يصبح الترانزستور موصلاً تماماً (<b>مشبعاً</b>): يتصرّف كقاطع. تيار صغير يتحكّم في تيار كبير.', l: ['تيار القاعدة: (3 − 0,7) ÷ 47 kΩ ≈ 49 µA.', 'الترانزستور قادر على 200 × 49 µA ≈ 10 mA، لكن LED ومقاومته يحدّان التيار بحوالي 4 mA.', 'إذن 49 µA في الدخول تتحكّم في حوالي 80 مرّة أكثر.'] },
  y: [['Appuie et compare les deux courants.', 'اضغط وقارن التيارين.'], ['Avec 1 MΩ à la base, le transistor n’est plus saturé : la LED faiblit.', 'مع 1 MΩ على القاعدة لم يعد الترانزستور مشبعاً: يضعف المصباح.']],
  df: [
    ['Compare 10 kΩ et 1 MΩ à la base. Dans quel cas la LED faiblit-elle ?', 'قارن 10 kΩ و1 MΩ على القاعدة. متى يضعف المصباح؟', 'Moins de courant dans la base donne moins de courant dans la LED.', 'تيار أقلّ في القاعدة يعطي تياراً أقلّ في المصباح.'],
    ['Calcule combien de fois le courant de la LED est plus grand que celui de la base.', 'احسب كم مرّة تيار المصباح أكبر من تيار القاعدة.', 'Divise le courant de la LED par celui de la résistance de base. Mets les deux en µA.', 'اقسم تيار المصباح على تيار مقاومة القاعدة. اكتب الاثنين بـ µA.']],
  q: [['Les trois pattes du transistor NPN s’appellent…', 'أسماء أطراف الترانزستور NPN الثلاثة…', [['collecteur, base, émetteur', 'المجمّع والقاعدة والباعث'], ['plus, moins, masse', 'زائد وناقص وأرضي'], ['anode, cathode, grille', 'مصعد ومهبط وشبكة']], 0], ['Quel courant commande l’autre ?', 'أي تيار يتحكّم في الآخر؟', [['Celui de la base', 'تيار القاعدة'], ['Celui de la LED', 'تيار LED']], 0]]
});

L('M1-A12', {
  bb: 1, va: { l: ['Transistors', 'الترانزستورات'], d: 1, v: [
    { l: ['Un seul', 'واحد'], p: { bb: BB, b: PILE(3), q1: ['npn', null, { tag: 'Q1' }], l: LED(), r: RS(220), rp: RS(1000), t: ['touch', null, {}] }, b: { q1: 'b12 b13 b14', l: 'd11 d12', r: 'c7 c11', rp: 'c18 c13', t: 'd18 d20' }, w: W('+b6 a7 r | a14 -b12 k | +b17 a20 r' + ALIM),
      et: [['t', ['Contact à toucher', 'نقطة اللمس'], ['Deux fils nus. Ton doigt ferme le circuit.', 'سلكان عاريان. إصبعك يغلق الدارة.']], ['rp', ['1 kΩ', '1 kΩ'], ['Elle protège la base si les deux fils se touchent.', 'تحمي القاعدة إذا تلامس السلكان.']], ['q1', ['Transistor', 'ترانزستور'], ['Il multiplie le courant du doigt par 200 environ.', 'يضرب تيار الإصبع في حوالي 200.']], N.led],
      sch: [{ h: 292, t: 'M44 30H290V180M290 248V262H44V30M150 30V214H250', e: 'pile 44 146 4,5 V;t 150 78 doigt|إصبع;r 150 150 1 kΩ;r 290 72 220 Ω;led 290 128 LED;q 280 214 Q1;n 150 30', d: ['du + à la base, à travers le doigt et 1 kΩ ; du + au collecteur, à travers 220 Ω et la LED ; l’émetteur va au −', 'من + إلى القاعدة عبر الإصبع و1 kΩ، ومن + إلى المجمّع عبر 220 Ω والمصباح، والباعث إلى −'] }],
      fin: ['Pose le doigt : la LED brille faiblement.', 'ضع إصبعك: يضيء المصباح ضوءاً ضعيفاً.'] },
    { l: ['Paire Darlington', 'زوج دارلنغتون'], p: { bb: BB, b: PILE(3), q1: ['npn', null, { tag: 'Q1' }], q2: ['npn', null, { tag: 'Q2' }], l: LED(), r: RS(220), rp: RS(1000), t: ['touch', null, {}] }, b: { q1: 'b16 b17 b18', q2: 'b10 b11 b12', l: 'd9 d10', r: 'c5 c9', rp: 'c22 c17', t: 'd22 d24' }, w: W('+b4 a5 r | a18 a11 p | a16 a10 y | a12 -b10 k | +b20 a24 r' + ALIM),
      et: [['t', ['Contact à toucher', 'نقطة اللمس'], ['Deux fils nus. Ton doigt ferme le circuit.', 'سلكان عاريان. إصبعك يغلق الدارة.']], ['q1', ['Transistor Q1', 'الترانزستور Q1'], ['Il amplifie le courant du doigt et l’envoie à Q2.', 'يضخّم تيار الإصبع ويرسله إلى Q2.']], ['q2', ['Transistor Q2', 'الترانزستور Q2'], ['Il l’amplifie encore et allume la LED.', 'يضخّمه مرّة أخرى ويشعل المصباح.']], N.led],
      sch: [{ h: 304, t: 'M44 30H300V191M300 259V274H44V30M130 30V170H170M210 136H300M210 204V225H260', e: 'pile 44 152 4,5 V;t 130 74 doigt|إصبع;r 130 134 1 kΩ;r 300 66 220 Ω;led 300 114 LED;q 200 170 Q1;q 290 225 Q2;n 130 30;n 300 136', d: ['le doigt commande la base de Q1 à travers 1 kΩ ; l’émetteur de Q1 va à la base de Q2 ; les deux collecteurs sont reliés à la LED ; l’émetteur de Q2 va au −', 'يتحكّم الإصبع في قاعدة Q1 عبر 1 kΩ، وباعث Q1 إلى قاعدة Q2، والمجمّعان موصولان بالمصباح، وباعث Q2 إلى −'] }],
      fin: ['Pose le doigt : la LED s’allume franchement.', 'ضع إصبعك: يشتعل المصباح بوضوح.'] }] },
  c: [{ k: 'btn', id: 't', l: ['Poser le doigt', 'ضع إصبعك'] }], r: ['I t', 'I l'],
  m: (S, v) => [['I<sub>B</sub>', I(S, 't')], [v ? '× 200 × 200' : '× 200', U.A((S.parts.t.i.i || 0) * (v ? -40000 : -200))], ['I<sub>LED</sub>', I(S, 'l')]],
  a: { t: 'قاطع باللمس (زوج دارلنغتون)', i: 'الجلد موصل ضعيف: عبر الإصبع (حوالي 1 MΩ) لا تمرّ سوى ميكروأمبيرات قليلة. ترانزستور واحد يعطي ضوءاً ضعيفاً. ترانزستوران متتاليان يضربان ربحيهما ويشعلان LED بوضوح.', l: ['ترانزستور واحد: حوالي 3,8 µA × 200 ≈ 0,76 mA.', 'زوج دارلنغتون: الربح 200 × 200 = 40 000.', 'باعث الأول يغذّي قاعدة الثاني، والمجمّعان موصولان معاً.', 'يحتفظ الزوج بحوالي 0,8 V: LED يأخذ أقلّ قليلاً.'] },
  y: [['Pose le doigt avec un seul transistor, puis avec deux.', 'ضع إصبعك مع ترانزستور واحد ثم مع اثنين.'], ['Compare : le courant du doigt reste minuscule.', 'قارن: تيار الإصبع يبقى ضئيلاً جداً.']],
  df: [
    ['Avec un seul transistor, combien de fois le courant de la LED est-il plus grand que celui du doigt ?', 'مع ترانزستور واحد، كم مرّة تيار المصباح أكبر من تيار الإصبع؟', 'Regarde les deux courants sous la scène et divise.', 'انظر إلى التيارين أسفل المشهد ثم اقسم.'],
    ['Suis le fil violet. Pourquoi va-t-il de l’émetteur de Q1 à la base de Q2 ?', 'اتبع السلك البنفسجي. لماذا يذهب من باعث Q1 إلى قاعدة Q2؟', 'Le courant déjà amplifié entre dans Q2, qui l’amplifie encore.', 'التيار الذي ضُخّم يدخل Q2 فيضخّمه مرّة أخرى.']],
  q: [['Gain d’une paire Darlington de deux transistors × 200 :', 'ربح زوج دارلنغتون من ترانزستورين × 200:', ['× 400', '× 4 000', '× 40 000'], 2], ['Pourquoi faut-il amplifier ?', 'لماذا نحتاج إلى التضخيم؟', [['La peau laisse passer très peu de courant', 'الجلد يمرّر تياراً قليلاً جداً'], ['La pile est trop forte', 'البطارية قوية جداً']], 0]]
});

L('M1-A13', {
  bb: 1, p: { bb: BB, b: PILE(2), q: ['npn', null, {}], l: LED(), r: RS(220), rt: RS(100000), ldr: ['ldr', null, {}] }, b: { q: 'b10 b11 b12', l: 'd9 d10', r: 'c5 c9', rt: 'b22 b17', ldr: 'd17 d19' }, w: W('+b4 a5 r | a12 -b10 k | +b19 a22 r | a17 a11 b | a19 -b16 k' + ALIM),
  et: [['ldr', ['Photorésistance', 'مقاومة ضوئية'], ['Dans le noir, sa résistance monte.', 'في الظلام ترتفع مقاومتها.']], ['rt', ['100 kΩ', '100 kΩ'], ['Avec la photorésistance, elle forme un pont diviseur.', 'تكوّن مع المقاومة الضوئية مقسّم جهد.']], ['bb.c17', ['Point milieu', 'النقطة الوسطى'], ['Le fil bleu porte sa tension jusqu’à la base du transistor.', 'يحمل السلك الأزرق جهدها إلى قاعدة الترانزستور.']], ['q', ['Transistor', 'ترانزستور'], ['Au-dessus de 0,7 V sur sa base, il laisse passer le courant de la LED.', 'فوق 0,7 V على قاعدته يمرّر تيار المصباح.']]],
  sch: [{ h: 292, t: 'M44 30H290V180M290 248V262H44V30M140 30V262M140 146H215V214H250', e: 'pile 44 146 3 V;r 140 88 100 kΩ;ldr 140 204 LDR;r 290 72 220 Ω;led 290 128 LED;q 280 214 BC547;n 140 30;n 140 146;n 140 262', d: ['100 kΩ en haut et la photorésistance en bas forment un pont ; son point milieu va à la base ; la LED et 220 Ω sont entre le + et le collecteur ; l’émetteur va au −', '100 kΩ في الأعلى والمقاومة الضوئية في الأسفل تكوّنان مقسّماً، نقطته الوسطى إلى القاعدة، والمصباح و220 Ω بين + والمجمّع، والباعث إلى −'] }],
  fin: ['Baisse la lumière : la LED s’allume peu à peu.', 'أنقص الضوء: يشتعل المصباح شيئاً فشيئاً.'],
  c: [LIGHT, RES('rt', [47000, 100000, 1000000], ['Résistance du haut', 'المقاومة العليا'])], r: ['V q.b q.e', 'I l'], s: [['q.b', 'V milieu']], sv: 1, ss: 10,
  m: S => [['R<sub>LDR</sub>', U.O(S.parts.ldr.R)], [HUB.x('V milieu (sans transistor)', 'V الوسط (دون ترانزستور)'), U.V(VB(S) * S.parts.ldr.R / (S.parts.rt.o.r + S.parts.ldr.R))], [HUB.x('Seuil', 'العتبة'), '0,7 V']],
  a: { t: 'مصباح ليليّ آليّ (LDR + ترانزستور)', i: 'المقاومة الضوئية (LDR) في أسفل مقسّم جهد مع 100 kΩ في الأعلى، والنقطة الوسطى تتحكّم في القاعدة. في الضوء تكون مقاومتها صغيرة فينخفض الجهد. في الظلام ترتفع مقاومتها، يتجاوز الجهد 0,7 V ويشتعل LED.', l: ['العتبة 0,7 V تُبلغ عندما تكون LDR حوالي 30 kΩ، أي عند الغروب.', 'الترانزستور لا ينقلب دفعة واحدة: LED يشتعل تدريجياً.', 'مقاومة عليا أكبر: يحتاج إلى ظلام أشدّ. أصغر: يشتعل أبكر.'] },
  y: [['Baisse la lumière lentement : la LED s’allume en fondu.', 'أنقص الضوء ببطء: يشتعل LED تدريجياً.'], ['Passe à 47 kΩ : elle s’allume plus tôt, dès que la lumière baisse un peu.', 'انتقل إلى 47 kΩ: يشتعل أبكر، بمجرّد أن ينقص الضوء قليلاً.']],
  df: [
    ['Règle la veilleuse pour qu’elle s’allume dès que la lumière baisse un peu.', 'اضبط المصباح ليشتعل بمجرّد أن ينقص الضوء قليلاً.', 'Prends une résistance du haut plus petite.', 'اختر مقاومة عليا أصغر.'],
    ['Trouve la lumière, en %, où la LED commence à briller avec 100 kΩ.', 'ابحث عن نسبة الضوء التي يبدأ عندها المصباح بالإضاءة مع 100 kΩ.', 'Baisse le curseur doucement et surveille la tension de la base : le seuil est vers 0,7 V.', 'أنقص المؤشّر ببطء وراقب جهد القاعدة: العتبة حوالي 0,7 V.']],
  q: [['Dans le noir, la résistance de la LDR…', 'في الظلام، مقاومة LDR…', [['monte', 'ترتفع'], ['baisse', 'تنخفض'], ['vaut zéro', 'تساوي صفراً']], 0], ['La LED s’allume quand le point milieu dépasse environ…', 'يشتعل LED عندما يتجاوز جهد الوسط حوالي…', ['0,2 V', '0,7 V', '3 V'], 1]]
});

L('M1-A14', {
  bb: 1, p: { bb: BB, b: PILE(2), t: ['ntc', null, {}], r: RS(10000), m: MET('V') }, b: { t: 'd8 d10', r: 'c10 c15' }, w: W('+b6 a8 r | a15 -b12 k | m.+ e10 r | m.- e15 k' + ALIM), c: [{ k: 'env', e: 'temp', min: 5, max: 45, st: 1, u: '°C', l: ['Température', 'الحرارة'] }], r: ['V r.a r.b', 'R t'], s: [['r.a', 'V']], sv: 3, ss: 10,
  et: [['t', ['Thermistance', 'مقاومة حرارية'], ['Plus elle est chaude, plus sa résistance baisse.', 'كلّما سخنت انخفضت مقاومتها.']], ['r', ['10 kΩ', '10 kΩ'], ['Elle partage les 3 V avec la thermistance.', 'تتقاسم 3 V مع المقاومة الحرارية.']], ['m', ['Voltmètre', 'جهاز قياس الجهد'], ['Il lit la tension sur la 10 kΩ.', 'يقرأ الجهد على 10 kΩ.']], N.moins('bb.-b19')],
  sch: [{ h: 254, t: 'M44 220V30H170V220ZM170 125H290V220H170', e: 'pile 44 125 3 V;ntc 170 76 CTN 10 kΩ|NTC 10 kΩ;r 170 174 10 kΩ;m 290 174 V;n 170 125;n 170 220', d: ['la thermistance du + au point milieu, 10 kΩ du point milieu au −, et un voltmètre sur la 10 kΩ', 'المقاومة الحرارية من + إلى النقطة الوسطى، و10 kΩ من النقطة الوسطى إلى −، وجهاز قياس على 10 kΩ'] }],
  fin: ['Le voltmètre affiche 1,40 V à 22 °C. Chauffe : la tension monte.', 'يعرض الجهاز 1,40 V عند 22 °C. عند التسخين يرتفع الجهد.'],
  m: S => [['R<sub>T</sub>', U.O(S.parts.t.R)], ['V = 3 × 10 kΩ ÷ (10 kΩ + R<sub>T</sub>)', U.V(S.v('r', 'a') - S.v('r', 'b'))]],
  a: { t: 'حسّاس حرارة (مقاومة حرارية NTC)', i: 'المقاومة الحرارية NTC <b>تنخفض</b> مقاومتها عندما تسخن. في مقسّم مع 10 kΩ يصبح ذلك جهداً نقرؤه بالجهاز. نضع إصبعنا عليها: يرتفع الجهد.', l: ['V = 3 × 10 kΩ ÷ (10 kΩ + R<sub>T</sub>).', 'حول حرارة الغرفة: حوالي 0,03 V لكل درجة.', 'عند 22 °C: حوالي 11,5 kΩ و1,40 V. عند 37 °C: حوالي 5,9 kΩ و1,89 V.', 'المنحنى ليس مستقيماً: المحرار الرقمي يستعمل معادلة أو جدولاً.'] },
  y: [['Règle 22 °C puis 37 °C, la température d’un doigt.', 'اضبط 22 °C ثم 37 °C، أي حرارة الإصبع.'], ['Cherche la température où R vaut 10 kΩ.', 'ابحث عن الحرارة التي تكون فيها R ‏10 kΩ.']],
  df: [
    ['Trouve la température qui donne 1,5 V.', 'ابحث عن الحرارة التي تعطي 1,5 V.', '1,5 V est la moitié de 3 V : la thermistance vaut alors 10 kΩ.', '‏1,5 V نصف 3 V: عندها تساوي المقاومة الحرارية 10 kΩ.'],
    ['De combien monte la tension entre 22 °C et 37 °C ?', 'كم يرتفع الجهد بين 22 °C و37 °C؟', 'Lis les deux valeurs, puis fais la différence.', 'اقرأ القيمتين ثم احسب الفرق.']],
  q: [['Une CTN qui chauffe voit sa résistance…', 'عندما تسخن NTC فإن مقاومتها…', [['monter', 'ترتفع'], ['baisser', 'تنخفض']], 1], ['Que transforme le pont en tension ?', 'ماذا يحوّل المقسّم إلى جهد؟', [['La résistance de la CTN', 'مقاومة NTC'], ['La couleur des fils', 'لون الأسلاك']], 0]]
});

const X = (id, l) => ({ k: 'rng', id, o: 'x', min: 0, max: 1, st: 0.01, u: '%', l });
L('M1-A15', {
  bb: 1, p: { bb: BB, b: PILE(2), u: ['opamp', null, {}], p1: ['pot', null, { x: 0.65, tag: '+' }], p2: ['pot', null, { x: 0.4, tag: '−' }], r: RS(220), l: LED() }, b: { u: 'e13', p1: 'b3 b4 b5', p2: 'b9 b10 b11', r: 'c13 c18', l: 'd18 d19' },
  w: W('+b2 a3 r | a5 -b4 k | +b8 a9 r | a11 -b9 k | a4 a15 y | a10 a14 b | j13 +h11 r | a16 -b13 k | a19 -b16 k | +b25 +h25 r' + ALIM),
  et: [['u', ['Ampli-op MCP6002', 'مضخّم MCP6002'], ['Il compare sa patte 3 (+) et sa patte 2 (−). Sa sortie est la patte 1.', 'يقارن ساقه 3 (+) وساقه 2 (−). خرجه على الساق 1.']], ['p1', ['Entrée +', 'الدخل +'], ['Ce bouton règle la tension de la patte 3.', 'يضبط هذا الزر جهد الساق 3.']], ['p2', ['Entrée −', 'الدخل −'], ['Ce bouton règle la tension de la patte 2.', 'يضبط هذا الزر جهد الساق 2.']], ['l', ['LED', 'مصباح LED'], ['Elle s’allume quand l’entrée + est la plus haute.', 'يشتعل عندما يكون الدخل + هو الأعلى.']]],
  sch: [{ h: 292, t: 'M34 30H270V125M34 262H340M80 30V262M170 30V262M270 167V262M104 96H205V126H235M194 190H205V166H235M305 146H340V262', e: 'o 30 30 ^+ 3 V;o 30 262 ^−;pot 80 96 <+;pot 170 190 <−;amp 270 146;x 286 98 MCP6002;r 340 186 <220 Ω;led 340 234 <LED;n 80 30;n 170 30;n 80 262;n 170 262;n 270 262', d: ['un potentiomètre donne l’entrée + de l’ampli-op, un autre l’entrée − ; la sortie allume une LED à travers 220 Ω', 'مقاومة متغيّرة تعطي الدخل + للمضخّم وأخرى الدخل −، والخرج يشعل مصباحاً عبر 220 Ω'] }],
  fin: ['L’entrée + est la plus haute : la LED est allumée.', 'الدخل + هو الأعلى: المصباح مشتعل.'],
  c: [X('p1', ['Entrée +', 'الدخل +']), X('p2', ['Entrée −', 'الدخل −'])], r: ['V u.in+ u.gnd', 'V u.in- u.gnd', 'V u.out u.gnd'], s: [['u.in+', 'V+'], ['u.in-', 'V−'], ['u.out', 'Sortie']], sv: 3.2, ss: 8,
  m: S => { const a = S.v('u', 'in+') - S.v('u', 'gnd'), b = S.v('u', 'in-') - S.v('u', 'gnd'); return [['V+ − V−', U.V(a - b)], ['× 100 000', U.n((a - b) * 1e5, 0) + ' V → ' + U.V(S.v('u', 'out') - S.v('u', 'gnd'))]]; },
  a: { t: 'مضخّم العمليات يقارن', i: 'لمضخّم العمليات دخلان (+ و−) وخرج. إذا كان الدخل + أعلى يصعد الخرج إلى الأقصى (3 V)، وإذا كان الدخل − أعلى ينزل إلى 0 V.', l: ['يضرب الفرق في حوالي 100 000، لذلك يصل الخرج دائماً إلى أحد الطرفين.', 'بهذا الاستعمال يسمّى <b>مقارِناً</b>.', 'فرق 1 mV وحده يتطلّب 100 V: مستحيل، فيتوقّف الخرج عند الحدّ.'] },
  y: [['Approche les deux curseurs, puis dépasse d’un tout petit peu.', 'قرّب المؤشّرين ثم تجاوز قليلاً جداً.'], ['Trouve l’instant exact où la LED bascule.', 'ابحث عن اللحظة التي ينقلب فيها LED.']],
  df: [
    ['Règle l’entrée − à 1 V, puis cherche l’instant où la LED bascule.', 'اضبط الدخل − على 1 V ثم ابحث عن لحظة انقلاب المصباح.', '1 V sur 3 V, c’est 33 %.', '‏1 V من 3 V هي 33 %.'],
    ['Allume la LED avec l’entrée + la plus basse possible.', 'أشعل المصباح بأصغر جهد ممكن على الدخل +.', 'Baisse d’abord l’entrée −.', 'أنقص الدخل − أولاً.']],
  q: [['Entrée + à 2 V, entrée − à 1 V : la LED est…', 'الدخل + عند 2 V والدخل − عند 1 V: المصباح…', [['allumée', 'مشتعل'], ['éteinte', 'مطفأ']], 0], ['Un ampli-op qui compare deux tensions est un…', 'مضخّم عمليات يقارن جهدين هو…', [['comparateur', 'مقارِن'], ['condensateur', 'مكثّف'], ['moteur', 'محرّك']], 0]]
});

L('M1-A16', {
  bb: 1, p: { bb: BB, b: PILE(2), u: ['opamp', null, {}], ra: RS(10000), rb: RS(10000), ldr: ['ldr', null, {}], rl: RS(100000), r: RS(220), l: LED() }, b: { u: 'e13', ra: '+b4 a5', rb: 'c5 c10', ldr: '+h2 j3', rl: 'i3 i8', r: 'c13 c18', l: 'd18 d19' },
  w: W('a10 -b8 k | j8 -h7 k | b5 a15 y | h3 b14 b | j13 +h11 r | a16 -b13 k | a19 -b16 k | +b25 +h25 r | -b25 -h25 k' + ALIM),
  et: [['u', ['Ampli-op MCP6002', 'مضخّم MCP6002'], ['Il compare les deux ponts. Sa sortie est la patte 1.', 'يقارن المقسّمين. خرجه على الساق 1.']], ['ldr', ['Photorésistance', 'مقاومة ضوئية'], ['Dans le noir, sa résistance monte et la tension du fil bleu baisse.', 'في الظلام ترتفع مقاومتها وينخفض جهد السلك الأزرق.']], ['rb', ['Deux fois 10 kΩ', 'مقاومتان 10 kΩ'], ['Elles fixent l’entrée + à 1,5 V, par le fil jaune.', 'تثبّتان الدخل + على 1,5 V عبر السلك الأصفر.']], ['l', ['LED', 'مصباح LED'], ['Elle s’allume quand l’entrée − descend sous 1,5 V.', 'يشتعل عندما ينزل الدخل − تحت 1,5 V.']]],
  sch: [{ h: 292, t: 'M34 30H270V125M34 262H340M90 30V262M170 30V262M270 167V262M90 126H235M170 166H235M305 146H340V262', e: 'o 30 30 ^+ 3 V;o 30 262 ^−;r 90 84 <10 kΩ;r 90 196 <10 kΩ;ldr 170 78 LDR;r 170 216 100 kΩ;amp 270 146;x 286 98 MCP6002;r 340 186 <220 Ω;led 340 234 <LED;n 90 30;n 170 30;n 90 126;n 170 166;n 90 262;n 170 262;n 270 262', d: ['deux résistances de 10 kΩ fixent l’entrée + ; la photorésistance et 100 kΩ donnent l’entrée − ; la sortie allume une LED à travers 220 Ω', 'مقاومتان 10 kΩ تثبّتان الدخل +، والمقاومة الضوئية مع 100 kΩ تعطي الدخل −، والخرج يشعل مصباحاً عبر 220 Ω'] }],
  fin: ['Baisse la lumière : la LED s’allume d’un coup.', 'أنقص الضوء: يشتعل المصباح دفعة واحدة.'],
  c: [LIGHT], r: ['V u.in- u.gnd', 'V u.out u.gnd'], s: [['u.in+', 'V+'], ['u.in-', 'V−'], ['u.out', 'Sortie']], sv: 3.2, ss: 10,
  m: S => [['R<sub>LDR</sub>', U.O(S.parts.ldr.R)], ['V− = 3 × 100 kΩ ÷ (R<sub>LDR</sub> + 100 kΩ)', U.V(S.v('u', 'in-') - S.v('u', 'gnd'))], ['V+', U.V(S.v('u', 'in+') - S.v('u', 'gnd'))]],
  a: { t: 'مصباح ليليّ بمقارِن', i: 'المصباح الليليّ نفسه كما في النشاط 13، لكن بمقارِن: ينتقل LED دفعة واحدة من مطفأ إلى مشتعل، دون تدرّج.', l: ['مقاومتان 10 kΩ تثبّتان الدخل + على 1,5 V.', 'في الظلام ينخفض الدخل −. ينقلب الخرج عندما تصبح LDR ‏100 kΩ.', 'الدارة MCP6002 يصل خرجها إلى 3 V كاملة. الدارة LM358 لا تكفي مع 3 V.'] },
  y: [['Baisse la lumière : la LED s’allume d’un coup.', 'أنقص الضوء: يشتعل LED دفعة واحدة.'], ['Compare avec l’activité 13, qui allume en fondu.', 'قارن مع النشاط 13 الذي يشتعل تدريجياً.']],
  df: [
    ['Trouve la lumière, en %, où la LED bascule.', 'ابحث عن نسبة الضوء التي ينقلب عندها المصباح.', 'Baisse le curseur un point à la fois.', 'أنقص المؤشّر نقطة بعد نقطة.'],
    ['Que changerait une résistance de 47 kΩ à la place des 100 kΩ ?', 'ماذا يتغيّر لو وضعنا 47 kΩ مكان 100 kΩ؟', 'La bascule arrive quand la photorésistance a la même valeur : ici 47 kΩ, donc avec plus de lumière.', 'يحدث الانقلاب عندما تكون للمقاومة الضوئية القيمة نفسها: هنا 47 kΩ، أي مع ضوء أكثر.']],
  q: [['Quelle est la différence avec la veilleuse à transistor ?', 'ما الفرق مع المصباح ذي الترانزستور؟', [['Elle bascule d’un coup', 'ينقلب دفعة واحدة'], ['Elle ne s’éteint jamais', 'لا ينطفئ أبداً'], ['Elle marche sans pile', 'يعمل دون بطارية']], 0], ['L’entrée + est fixée à…', 'الدخل + مثبّت على…', ['0 V', '1,5 V', '3 V'], 1]]
});

L('M1-A17', {
  bb: 1, p: { bb: BB, b: PILE(2), u: ['t555', null, {}], rp: RS(10000), s: ['button', null, {}], rt: RS(47000, 'R'), c: ['cap', null, { c: 47e-6 }], r: RS(220), l: LED() }, b: { u: 'e12', rp: '+b11 a13', s: 'd5 d7', rt: '+h11 j13', c: 'j14 -h13', r: 'c14 c19', l: 'd19 d20' },
  w: W('a12 -b10 k | a15 +b13 r | i12 +h10 r | b7 b13 b | a5 -b4 k | h13 h14 y | a20 -b17 k | +b25 +h25 r | -b25 -h25 k' + ALIM),
  et: [['u', ['Minuteur TLC555', 'المؤقّت TLC555'], ['Il surveille le condensateur et commande la LED.', 'يراقب المكثّف ويتحكّم في المصباح.']], ['s', ['Bouton', 'زر ضغط'], ['Il met la patte 2 à 0 V : la minuterie démarre.', 'يضع الساق 2 على 0 V فينطلق المؤقّت.']], ['c', ['Condensateur', 'مكثّف'], ['Il se remplit à travers R. À 2 V, le temps est écoulé.', 'يمتلئ عبر R. عند 2 V ينتهي الوقت.']], ['rt', ['Résistance R', 'المقاومة R'], ['Plus elle est grande, plus la durée est longue.', 'كلّما كبرت طالت المدّة.']]],
  sch: [{ h: 292, p: 1, t: 'M34 30H265V84M215 30V84M240 208V262M34 262H352M50 30V262M50 180H190M135 30V262M135 118H190M135 146H190M290 150H352V262', e: 'o 30 30 ^+ 3 V;o 30 262 ^−;r 50 96 10 kΩ;b 50 210 bouton|زر;r 135 66 R 47 kΩ;c 135 236 47 µF;ic 240 146 100x124 ;x 240 172 ^TLC555;x 196 118 7 DIS;x 196 146 6 THR;x 196 180 2 TRIG;x 284 150 <3 OUT;x 217 100 ^8 VCC;x 266 100 ^4 RST;x 240 202 ^1 GND;rh 321 150 220 Ω;led 352 206 <LED;n 50 30;n 135 30;n 215 30;n 50 180;n 135 118;n 135 146;n 50 262;n 135 262;n 240 262', d: ['un minuteur 555 : le bouton met la patte 2 au − ; R et le condensateur, reliés aux pattes 6 et 7, fixent la durée ; la patte 3 allume la LED à travers 220 Ω', 'مؤقّت 555: يصل الزر الساق 2 بـ −، وR والمكثّف الموصولان بالساقين 6 و7 يحدّدان المدّة، والساق 3 تشعل المصباح عبر 220 Ω'] }],
  fin: ['Appuie sur le bouton : la LED reste allumée 2,4 secondes.', 'اضغط الزر: يبقى المصباح مشتعلاً 2,4 ثانية.'],
  c: [{ k: 'btn', id: 's', l: ['Lancer la minuterie', 'شغّل المؤقّت'] }, RES('rt', [10000, 47000, 100000], ['R', 'R']), { k: 'opt', id: 'c', o: 'c', v: [[10e-6, '10 µF'], [47e-6, '47 µF'], [100e-6, '100 µF']], l: ['Condensateur', 'المكثّف'] }],
  r: ['V c.a c.b', 'V u.out u.gnd'], s: [['c.a', 'Condensateur'], ['u.out', 'Sortie']], sv: 3.2, ss: 8, sub: 4,
  m: S => [['t = 1,1 × R × C', `1,1 × ${U.O(S.parts.rt.o.r)} × ${U.F(S.parts.c.o.c)} = ${U.s(1.1 * S.parts.rt.o.r * S.parts.c.o.c)}`], ['2/3 × 3 V', '2 V']],
  a: { t: 'مؤقّت (555 أحادي الاستقرار)', i: 'مثل مؤقّت ضوء السلالم. ضغطة على الزر تشعل LED لمدّة محدّدة ثم ينطفئ وحده. يُشحن المكثّف عبر R، وعند 2/3 من الجهد تقطع 555 الخرج وتفرغ المكثّف.', l: ['<b>t = 1,1 × R × C</b>.', 'مع 47 kΩ و47 µF: حوالي 2,4 s.', 'المدّة لا تتعلّق بجهد البطارية.', 'صمّم هانس كامنزيند الدارة 555 سنة 1971.'] },
  y: [['Lance, puis compte les secondes.', 'شغّل ثم عدّ الثواني.'], ['Passe à 100 kΩ et 100 µF : environ 11 s.', 'انتقل إلى 100 kΩ و100 µF: حوالي 11 s.'], ['Garde le bouton appuyé : la LED reste allumée.', 'أبقِ الزر مضغوطاً: يبقى LED مشتعلاً.']],
  df: [
    ['Règle la minuterie sur 5 secondes environ.', 'اضبط المؤقّت على حوالي 5 ثوانٍ.', '47 kΩ avec 100 µF, ou 100 kΩ avec 47 µF.', '‏47 kΩ مع 100 µF، أو 100 kΩ مع 47 µF.'],
    ['Appuie une deuxième fois pendant que la LED est allumée. La durée recommence-t-elle ?', 'اضغط مرّة ثانية والمصباح مشتعل. هل تبدأ المدّة من جديد؟', 'Regarde la courbe du condensateur : elle continue sans repartir de zéro.', 'انظر إلى منحنى المكثّف: يواصل دون العودة إلى الصفر.']],
  q: [['Pour doubler la durée, on peut…', 'لمضاعفة المدّة يمكن…', [['doubler R', 'مضاعفة R'], ['doubler la tension', 'مضاعفة الجهد'], ['changer la LED', 'تغيير LED']], 0], ['Le 555 coupe la sortie quand le condensateur atteint…', 'تقطع 555 الخرج عندما يبلغ المكثّف…', [['1/3 de l’alimentation', '1/3 من التغذية'], ['2/3 de l’alimentation', '2/3 من التغذية'], ['toute l’alimentation', 'كل التغذية']], 1]]
});

L('M1-A18', {
  bb: 1, p: { bb: BB, b: PILE(2), u: ['t555', null, {}], r1: RS(1000, 'R1'), r2: RS(47000, 'R2'), c: ['cap', null, { c: 10e-6 }], r: RS(220), l: LED() }, b: { u: 'e12', r1: '+h11 j13', r2: 'i13 i18', c: 'j14 -h13', r: 'c14 c19', l: 'd19 d20' },
  w: W('a12 -b10 k | a15 +b13 r | j12 +h10 r | h18 h14 b | g14 b13 b | a20 -b17 k | +b25 +h25 r | -b25 -h25 k' + ALIM),
  et: [['u', ['Minuteur TLC555', 'المؤقّت TLC555'], ['Il se relance tout seul, sans arrêt.', 'يعيد تشغيل نفسه دون توقّف.']], ['r1', ['R1', 'R1'], ['Avec R2, elle règle le temps allumé.', 'مع R2 تحدّد مدّة الاشتعال.']], ['r2', ['R2', 'R2'], ['Elle règle le temps éteint.', 'تحدّد مدّة الانطفاء.']], ['c', ['Condensateur', 'مكثّف'], ['Sa tension monte et descend entre 1 V et 2 V.', 'يصعد جهده وينزل بين 1 V و2 V.']]],
  sch: [{ h: 292, p: 1, t: 'M34 30H255V84M205 30V84M230 208V262M34 262H352M100 30V262M100 98H150V118H180M100 170H165V146H180M165 170V180H180M280 150H352V262', e: 'o 30 30 ^+ 3 V;o 30 262 ^−;r 100 62 <R1 1 kΩ;r 100 132 <R2 47 kΩ;c 100 222 10 µF;ic 230 146 100x124 ;x 230 172 ^TLC555;x 186 118 7 DIS;x 186 146 6 THR;x 186 180 2 TRIG;x 274 150 <3 OUT;x 207 100 ^8 VCC;x 256 100 ^4 RST;x 230 202 ^1 GND;rh 316 150 220 Ω;led 352 206 <LED;n 100 30;n 205 30;n 100 98;n 100 170;n 165 170;n 100 262;n 230 262', d: ['un minuteur 555 : R1 du + à la patte 7, R2 de la patte 7 aux pattes 6 et 2, un condensateur de 10 µF des pattes 6 et 2 au − ; la patte 3 allume la LED à travers 220 Ω', 'مؤقّت 555: ‏R1 من + إلى الساق 7، وR2 من الساق 7 إلى الساقين 6 و2، ومكثّف 10 µF من الساقين 6 و2 إلى −، والساق 3 تشعل المصباح عبر 220 Ω'] }],
  fin: ['La LED clignote toute seule, une fois et demie par seconde.', 'يومض المصباح وحده مرّة ونصفاً في الثانية.'],
  c: [RES('r1', [1000, 10000, 47000], ['R1', 'R1']), RES('r2', [10000, 47000, 100000], ['R2', 'R2']), { k: 'opt', id: 'c', o: 'c', v: [[10e-6, '10 µF'], [47e-6, '47 µF']], l: ['Condensateur', 'المكثّف'] }],
  r: ['V c.a c.b', 'V u.out u.gnd'], s: [['c.a', 'Condensateur'], ['u.out', 'Sortie']], sv: 3.2, ss: 4, sub: 8,
  m: S => { const a = S.parts.r1.o.r, b = S.parts.r2.o.r, C = S.parts.c.o.c, h = 0.693 * (a + b) * C, l = 0.693 * b * C; return [['t<sub>haut</sub> = 0,693 × (R1 + R2) × C', U.s(h)], ['t<sub>bas</sub> = 0,693 × R2 × C', U.s(l)], ['f', U.n(1 / (h + l), 2) + ' Hz'], ['(R1 + R2) ÷ (R1 + 2 R2)', U.n(h / (h + l) * 100, 0) + ' %']]; },
  a: { t: 'وامض ونسبة التشغيل (555 غير مستقرّ)', i: 'عندما توصل 555 بحيث تعيد تشغيل نفسها، تجعل LED يومض دون توقّف. يتأرجح المكثّف بين 1/3 و2/3 من التغذية.', l: ['مدّة الاشتعال: 0,693 × (R1 + R2) × C. مدّة الانطفاء: 0,693 × R2 × C.', 'نسبة التشغيل دائماً أكبر من 50 %.', 'R1 صغيرة وR2 كبيرة تعطيان حوالي 50 %.', 'الومضة الأولى أطول لأن المكثّف يبدأ من 0 V.'] },
  y: [['Mets R1 à 47 kΩ : la LED reste allumée plus longtemps qu’éteinte.', 'اجعل R1 ‏47 kΩ: يبقى LED مشتعلاً أطول ممّا ينطفئ.'], ['Regarde la courbe : elle va de 1 V à 2 V.', 'انظر إلى المنحنى: يتحرّك بين 1 V و2 V.']],
  df: [
    ['Fais clignoter la LED le plus lentement possible.', 'اجعل المصباح يومض بأبطأ ما يمكن.', 'Prends le plus gros condensateur et les plus grandes résistances.', 'اختر أكبر مكثّف وأكبر المقاومات.'],
    ['Obtiens une LED allumée deux fois plus longtemps qu’éteinte.', 'اجعل المصباح مشتعلاً ضعف مدّة انطفائه.', 'R1 + R2 doit valoir deux fois R2 : prends R1 égale à R2.', '‏R1 + R2 يجب أن تساوي ضعف R2: اختر R1 مساوية لـ R2.']],
  q: [['Entre quelles tensions oscille le condensateur sous 3 V ?', 'بين أي جهدين يتأرجح المكثّف تحت 3 V؟', [['0 et 3 V', '0 و3 V'], ['1 et 2 V', '1 و2 V'], ['2 et 3 V', '2 و3 V']], 1], ['Un condensateur plus gros donne un clignotement…', 'مكثّف أكبر يعطي وميضاً…', [['plus lent', 'أبطأ'], ['plus rapide', 'أسرع']], 0]]
});

const PORTES = { not: ['NON', 'NOT', 'Six portes NON', 'ستّ بوابات NOT', '1', ['La LED fait le contraire de l’entrée A.', 'يفعل المصباح عكس الدخل A.']], and: ['ET', 'AND', 'Quatre portes ET', 'أربع بوابات AND', '&', ['La LED s’allume seulement si A et B valent 1.', 'يشتعل المصباح فقط إذا كان A وB يساويان 1.']], or: ['OU', 'OR', 'Quatre portes OU', 'أربع بوابات OR', '≥1', ['La LED s’allume dès que A ou B vaut 1.', 'يشتعل المصباح بمجرّد أن يساوي A أو B ‏1.']], xor: ['OU exclusif', 'XOR', 'Quatre portes OU exclusif', 'أربع بوابات XOR', '=1', ['La LED s’allume quand A et B sont différents.', 'يشتعل المصباح عندما يكون A وB مختلفين.']] };
const GATE = (g, n) => {
  const q = PORTES[g], un = g === 'not', AB = (id, x, y) => [id, [`Entrée ${x}`, `الدخل ${x}`], ['Curseur à gauche : 3 V, donc 1. Curseur à droite : 0 V, donc 0.', 'المزلاج إلى اليسار: 3 V أي 1. المزلاج إلى اليمين: 0 V أي 0.']];
  return { l: [q[0], q[1]], p: { bb: BB, b: PILE(2), u: ['gate', null, { g, n }], sa: ['spdt', null, { on: 1, tag: 'A' }], ...(un ? {} : { sb: ['spdt', null, { on: 0, tag: 'B' }] }), r: RS(220), l: LED() }, b: { u: 'e11', sa: 'd3 d4 d5', ...(un ? {} : { sb: 'd7 d8 d9' }), r: un ? 'c12 c20' : 'c13 c20', l: 'd20 d21' },
    w: W('+b2 a3 r | a5 -b4 k | b4 b11 y | ' + (un ? '' : '+b6 a7 r | a9 -b7 k | b8 b12 b | ') + 'j11 +h9 r | a17 -b14 k | a21 -b18 k | +b25 +h25 r' + ALIM),
    et: [['u', [`Puce ${n}`, `الشريحة ${n}`], [`${q[2]} dans la même puce : on se sert de la première. Avec une vraie puce, relie au − les entrées libres.`, `${q[3]} في الشريحة نفسها: نستعمل الأولى. في الشريحة الحقيقية صِل المداخل الحرّة بـ −.`]], AB('sa', 'A'), ...(un ? [] : [AB('sb', 'B')]), ['l', ['Sortie Y', 'الخرج Y'], ['Allumée : 1. Éteinte : 0.', 'مشتعل: 1. مطفأ: 0.']]],
    sch: [un ? { h: 250, t: 'M126 120H190M250 120H340V210', e: `sp 102 120 A;g 218 120 56x96 1!;rh 292 120 220 Ω;led 340 170 <LED;o 340 214 _−`, d: ['l’entrée A, à 3 V ou à 0 V, va à une porte NON ; sa sortie allume une LED à travers 220 Ω', 'الدخل A على 3 V أو 0 V يذهب إلى بوابة NOT، وخرجها يشعل مصباحاً عبر 220 Ω'] }
      : { h: 270, t: 'M126 70H160V102H190M126 176H160V146H190M246 124H340V214', e: `sp 102 70 A;sp 102 176 B;g 218 124 56x104 ${q[4]};rh 292 124 220 Ω;led 340 174 <LED;o 340 218 _−`, d: [`les entrées A et B, à 3 V ou à 0 V, vont à une porte ${q[0]} ; sa sortie allume une LED à travers 220 Ω`, `الدخلان A وB على 3 V أو 0 V يذهبان إلى بوابة ${q[1]}، وخرجها يشعل مصباحاً عبر 220 Ω`] }],
    fin: q[5] };
};
const LV = (id, l) => ({ k: 'tog', id, o: 'on', l, v: [['0', '0'], ['1', '1']] });
L('M1-A19', {
  bb: 1, va: { l: ['Porte', 'البوابة'], d: 1, v: [GATE('not', '74HC04'), GATE('and', '74HC08'), GATE('or', '74HC32'), GATE('xor', '74HC86')] },
  c: [LV('sa', ['Entrée A', 'الدخل A']), LV('sb', ['Entrée B', 'الدخل B'])], r: ['V u.1Y u.gnd'],
  m: (S, v) => { const a = +S.parts.sa.o.on, b = S.parts.sb ? +S.parts.sb.o.on : 0, y = S.parts.u.out['1Y'] > 1 ? 1 : 0; return [[['Y = ¬A', 'Y = A ∧ B', 'Y = A ∨ B', 'Y = A ⊕ B'][v], v ? `${a} , ${b} → ${y}` : `${a} → ${y}`]]; },
  a: { t: 'البوابات المنطقية NOT وAND وOR وXOR', i: 'تأخذ البوابة المنطقية مداخل قيمتها 1 (+3 V) أو 0 (0 V) وتعطي خرجاً حسب قاعدة. قاطعان A وB يحدّدان المداخل وLED يبيّن الخرج Y.', l: ['NOT: ‏Y عكس A.', 'AND: ‏Y = 1 فقط إذا كان A = 1 وB = 1.', 'OR: ‏Y = 1 إذا كان A = 1 أو B = 1.', 'XOR: ‏Y = 1 إذا كان A وB مختلفين.', 'بوابة XOR (المجموع) مع AND (الاحتفاظ) تكوّنان نصف جامع: هكذا تجمع الشريحة الأعداد.'] },
  y: [['Pour chaque porte, essaie les 4 combinaisons de A et B.', 'لكل بوابة جرّب التركيبات الأربع لـ A وB.'], ['Trouve la porte qui s’éteint quand A et B valent 1.', 'ابحث عن البوابة التي تنطفئ عندما يكون A وB ‏1.']],
  df: [
    ['Quelle porte se comporte comme la lampe d’un escalier, avec un interrupteur en haut et un en bas ?', 'أي بوابة تعمل مثل مصباح السلالم، بقاطع في الأعلى وآخر في الأسفل؟', 'Cherche la porte où changer A, ou changer B, change toujours la LED.', 'ابحث عن البوابة التي يتغيّر فيها المصباح دائماً عند تغيير A أو تغيير B.'],
    ['Trouve les deux portes qui additionnent A et B : une pour la somme, une pour la retenue.', 'ابحث عن البوابتين اللتين تجمعان A وB: واحدة للمجموع وواحدة للاحتفاظ.', 'En binaire, 1 + 1 = 10 : la somme vaut 0 et la retenue vaut 1.', 'في النظام الثنائي 1 + 1 = 10: المجموع 0 والاحتفاظ 1.']],
  q: [['A = 1, B = 1 avec un OU exclusif : Y vaut…', 'A = 1 وB = 1 مع XOR: ‏Y يساوي…', ['0', '1'], 0], ['Quelle porte donne 1 seulement si les deux entrées valent 1 ?', 'أي بوابة تعطي 1 فقط إذا كان الدخلان 1؟', [['OU', 'OR'], ['ET', 'AND'], ['NON', 'NOT']], 1]]
});

L('M1-A20', {
  bb: 1, p: { bb: BB, b: PILE(2), u: ['latch', null, {}], rs: RS(10000), rr: RS(10000), s: ['button', null, { c: '#15803D', tag: 'Set' }], t: ['button', null, { c: '#B91C1C', tag: 'Reset' }], r: RS(220), l: ['led', null, { c: 'red', tag: 'Q' }] }, b: { u: 'e11', rs: '+b9 a11', rr: '+b13 a15', s: 'd4 d6', t: 'd26 d28', r: 'c18 c22', l: 'd22 d23' },
  w: W('b6 b11 y | a4 -b3 k | b15 b26 b | a28 -b24 k | c13 c14 p | d12 d16 g | a13 a18 o | a23 -b19 k | j11 +h9 r | a17 -b14 k | +b25 +h25 r' + ALIM),
  et: [['u', ['Puce 74HC00', 'الشريحة 74HC00'], ['Deux portes NON-ET : la sortie de chacune va à une entrée de l’autre.', 'بوابتا NAND: خرج كل واحدة يذهب إلى دخل الأخرى.']], ['s', ['Set', 'Set'], ['Un appui met la mémoire à 1.', 'ضغطة تضع الذاكرة على 1.']], ['t', ['Reset', 'Reset'], ['Un appui remet la mémoire à 0.', 'ضغطة تعيد الذاكرة إلى 0.']], ['l', ['LED Q', 'المصباح Q'], ['Elle montre le bit gardé en mémoire.', 'يبيّن البتّ المحفوظ في الذاكرة.']], ['rs', ['10 kΩ', '10 kΩ'], ['Elle tient l’entrée à 1 tant qu’on n’appuie pas.', 'تُبقي الدخل على 1 ما دمنا لا نضغط.']]],
  sch: [{ h: 316, t: 'M24 64H191M24 232H191M110 64V126M110 232V290M247 80H352V180M247 216H276M264 80V118L166 178V200H191M264 216V178L166 118V96H191', e: 'o 20 64 ^+ 3 V;o 20 232 ^+ 3 V;rh 66 64 10 kΩ;rh 66 232 10 kΩ;b 110 95 Set;b 110 262 Reset;o 110 130 _−;o 110 294 _−;g 215 80 48x64 &!;g 215 216 48x64 &!;n 110 64;n 110 232;n 264 80;n 264 216;x 262 66 ^Q;x 282 216 Q̅;rh 312 80 220 Ω;led 352 136 <LED;o 352 184 _−', d: ['deux portes NON-ET ; la sortie de chacune va à une entrée de l’autre ; l’autre entrée est tenue à 3 V par 10 kΩ et mise au − par son bouton, Set ou Reset ; la sortie Q allume une LED à travers 220 Ω', 'بوابتا NAND: خرج كل واحدة إلى دخل الأخرى، والدخل الثاني مرفوع إلى 3 V عبر 10 kΩ ويوصل بـ − بزرّه Set أو Reset، والخرج Q يشعل مصباحاً عبر 220 Ω'] }],
  fin: ['Appuie sur Set, puis lâche : la LED reste allumée.', 'اضغط Set ثم اترك: يبقى المصباح مشتعلاً.'],
  c: [{ k: 'btn', id: 's', l: ['Set (allumer)', 'Set (إشعال)'] }, { k: 'btn', id: 't', l: ['Reset (éteindre)', 'Reset (إطفاء)'] }, { k: 'pow' }],
  r: ['V u.1Y u.gnd', 'V u.2Y u.gnd'], s: [['u.1Y', 'Q'], ['u.2Y', 'Q̅']], sv: 3.2, ss: 8, sub: 3,
  m: S => [['Q', S.parts.u.out['1Y'] > 1 ? '1' : '0'], ['Q̅', S.parts.u.out['2Y'] > 1 ? '1' : '0']],
  a: { t: 'قلّاب يتذكّر (ماسك RS)', i: 'بوابتا NAND موصولتان إحداهما بالأخرى تحافظ كلّ منهما على الثانية. «Set» يشعل LED فيبقى مشتعلاً بعد ترك الزر، و«Reset» يطفئه. هذا <b>بتّ واحد من الذاكرة</b>.', l: ['الزرّان متروكان: الحالة محفوظة.', 'Set مضغوط: Q = 1. ‏Reset مضغوط: Q = 0.', 'الضغط على الاثنين معاً ممنوع: يصبح الخرجان 1.', 'هذا مبدأ الذاكرة SRAM. عند قطع التغذية تضيع الذاكرة.'] },
  y: [['Appuie sur Set, relâche : la LED se souvient.', 'اضغط Set ثم اترك: LED يتذكّر.'], ['Coupe puis rallume l’alimentation : la mémoire est perdue.', 'اقطع التغذية ثم أعدها: ضاعت الذاكرة.']],
  df: [
    ['Mets la mémoire à 1, puis lâche tout. Combien de temps la garde-t-elle ?', 'ضع الذاكرة على 1 ثم اترك كل شيء. كم من الوقت تحتفظ بها؟', 'Tant que la pile est branchée.', 'ما دامت البطارية موصولة.'],
    ['Appuie sur Set et Reset en même temps. Que deviennent Q et Q̅ ?', 'اضغط Set وReset معاً. ماذا يصبح Q وQ̅؟', 'Regarde les deux tensions sous la scène : elles passent toutes les deux à 3 V.', 'انظر إلى الجهدين أسفل المشهد: يصبحان كلاهما 3 V.']],
  q: [['Après avoir relâché Set, la LED…', 'بعد ترك Set، المصباح…', [['s’éteint', 'ينطفئ'], ['reste allumée', 'يبقى مشتعلاً'], ['clignote', 'يومض']], 1], ['Une bascule RS garde en mémoire…', 'ماسك RS يحفظ…', [['1 bit', 'بتّاً واحداً'], ['1 octet', 'بايتاً واحداً'], ['1 image', 'صورة']], 0]]
});
/* valeurs utiles, en arabe ; la fiche française les donne dans ses tableaux. {…} se lit de gauche à droite, *…* est en gras, | sépare deux lignes */
const H = HUB.H = s => '<p>' + s.replace(/\{([^}]+)\}/g, '<bdi dir="ltr">$1</bdi>').replace(/\*([^*]+)\*/g, '<b>$1</b>').split('|').join('</p><p>') + '</p>';
Object.entries({
  'M1-A01': '*قيم مفيدة:* بطارية AA واحدة تعطي {1,5 V}. و{1 A = 1000 mA}، و{1 kΩ = 1000 Ω}.|*القانون بثلاث صيغ:* {I = V ÷ R} و{V = I × R} و{R = V ÷ I}.',
  'M1-A02': '*هذه اللوحة:* 400 ثقب، منها 30 عموداً و4 خطوط تغذية.|*انتبه:* في بعض اللوحات الكبيرة تنقطع خطوط التغذية في الوسط، فيلزم سلك لوصلها.',
  'M1-A03': '*نسبة الدقّة:* ذهبي {± 5 %}، فضّي {± 10 %}، أحمر {± 2 %}، بنّي {± 1 %}.|*مثال:* مقاومة {220 Ω ± 5 %} تكون بين {209 Ω} و{231 Ω}.',
  'M1-A04': '*القانون:* {V2 = 3 V × R2 ÷ (R1 + R2)}.|*قاعدة:* ما نوصله بالنقطة الوسطى يجب أن تكون مقاومته أكبر من مقاومات المقسّم بعشر مرّات على الأقل.',
  'M1-A05': '*جهد العتبة:* حوالي {2 V} للمصباح الأحمر، وحوالي {3 V} للأزرق والأبيض.|*أقصى جهد معكوس:* حوالي {5 V}.',
  'M1-A06': '*حساب المقاومة:* {R = (V − 2) ÷ I}. مع {3 V} و{20 mA} نجد {50 Ω}.|*الحدّ:* {20 mA} لمصباح LED عادي.',
  'M1-A07': '*مثال:* {10 kΩ × 470 µF = 4,7 s}. يمتلئ المكثّف في حوالي {23 s}.|*الشحنة:* {Q = C × V}، أي {470 µF × 3 V = 1,41 mC}.|*الاتجاه:* للمكثّف الكيميائي قطب − عند الشريط الفاتح. لا تقلبه.',
  'M1-A08': '*القطع:* ترانزستوران BC547، ومكثّفان {22 µF}، ومقاومتان {47 kΩ}، ومقاومتان {220 Ω}، ومصباحان.|*الإيقاع:* {47 kΩ × 22 µF} تعطي حوالي ثانية واحدة.',
  'M1-A09': '*الزر الحقيقي:* له أربع سيقان. الساقان الموجودتان في العمود نفسه موصولتان دائماً.|*التيار:* {(3 − 2) ÷ 220 ≈ 4,5 mA} عند الضغط.',
  'M1-A10': '*على التوالي (AND):* يشتعل المصباح في حالة واحدة من أربع، عندما يُغلق القاطعان.|*على التوازي (OR):* يبقى مطفأً في حالة واحدة من أربع، عندما يُفتح القاطعان.',
  'M1-A11': '*BC547:* الوجه المسطّح نحوك، من اليسار إلى اليمين: المجمّع C، القاعدة B، الباعث E.|*الحساب:* {(3 − 0,7) ÷ 47 kΩ ≈ 49 µA} في القاعدة، وحوالي {4 mA} في المصباح.',
  'M1-A12': '*مقاومة الإصبع:* حوالي {1 MΩ}.|*ترانزستور واحد:* {3,8 µA × 200 ≈ 0,76 mA}.|*زوج دارلنغتون:* الربح {200 × 200 = 40 000}.',
  'M1-A13': '*المقاومة الضوئية:* بضعة كيلوأوم في الضوء، وأكثر من {100 kΩ} في الظلام.|*العتبة:* {0,7 V} على القاعدة، عندما تساوي المقاومة الضوئية حوالي {30 kΩ}.',
  'M1-A14': '*قيم تقريبية:* {15 °C} تعطي {1,17 V}، و{22 °C} تعطي {1,40 V}، و{30 °C} تعطي {1,67 V}، و{37 °C} تعطي {1,89 V}.',
  'M1-A15': '*الشريحة MCP6002:* مضخّمان في غلاف من ثماني سيقان. الساق 8 إلى + والساق 4 إلى −.|*نستعمل هنا:* الساق 3 (الدخل +) والساق 2 (الدخل −) والساق 1 (الخرج).',
  'M1-A16': '*الدخل −:* {3 V × 100 kΩ ÷ (R + 100 kΩ)}، حيث R هي المقاومة الضوئية.|*الانقلاب:* عندما تساوي المقاومة الضوئية {100 kΩ}.',
  'M1-A17': '*القانون:* {t = 1,1 × R × C}.|*أمثلة:* {10 kΩ} مع {100 µF} تعطي {1,1 s}، و{47 kΩ} مع {47 µF} تعطي {2,4 s}، و{100 kΩ} مع {100 µF} تعطي {11 s}.|*TLC555* تعمل بـ {3 V}. أما NE555 القديمة فتحتاج إلى {4,5 V} على الأقل.',
  'M1-A18': '*الاشتعال:* {0,693 × (R1 + R2) × C}.|*الانطفاء:* {0,693 × R2 × C}.|*مثال:* {1 kΩ} و{47 kΩ} و{10 µF} تعطي حوالي {1,5} ومضة في الثانية.',
  'M1-A19': '*الشرائح:* {74HC04} لـ NOT، و{74HC08} لـ AND، و{74HC32} لـ OR، و{74HC86} لـ XOR.|*التغذية:* الساق 14 إلى + والساق 7 إلى −.|*في الشريحة الحقيقية:* صِل كل المداخل الحرّة بـ −.',
  'M1-A20': '*الشريحة 74HC00:* أربع بوابات NAND، نستعمل اثنتين. الساق 14 إلى + والساق 7 إلى −.|*المقاومتان {10 kΩ}:* تُبقيان المدخلين على 1 ما دمنا لا نضغط.'
}).forEach(([id, h]) => { HUB.L[id].a.h = H(h); });
/* fiche française : le montage sur la plaque a cinq fils */
{ const q = root.HUB_FICHES && root.HUB_FICHES['M1-A08']; if (q) q.h = q.h.replace('LED rouge et verte, 6 fils.', 'LED rouge et verte, 5 fils.'); }
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

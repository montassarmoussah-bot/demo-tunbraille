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

L('M1-A01', {
  p: { b: ['battery', [0, 3.4], { n: 2 }], r: ['res', [-2.8, -1.4, 180], { r: 100 }], m: ['meter', [3, -2.6], { m: 'A' }] },
  w: 'b.+ m.+ r | m.- r.a y | r.b b.- k',
  c: [{ k: 'opt', id: 'b', o: 'n', v: [[1, '1,5 V'], [2, '3 V'], [3, '4,5 V']], l: ['Piles', 'البطاريات'] }, RES('r', [47, 100, 220, 1000])],
  r: ['I r', 'V r.a r.b'],
  m: S => [['I = V ÷ R', `${U.V(VB(S))} ÷ ${U.O(S.parts.r.o.r)} = ${I(S, 'r')}`], ['V = I × R', `${I(S, 'r')} × ${U.O(S.parts.r.o.r)} = ${U.V(S.v('r', 'a') - S.v('r', 'b'))}`]],
  a: { t: 'الفولت والأمبير والأوم (قانون أوم)', i: 'نشبّه السلك بأنبوب ماء. <b>الجهد</b> (V) يدفع، و<b>التيار</b> (A) هو ما يمرّ، و<b>المقاومة</b> (Ω) تضيّق الأنبوب. كلّما دفعنا أكثر مرّ أكثر، وكلّما ضيّقنا مرّ أقلّ.', l: ['قانون أوم: I = V ÷ R.', 'إذا ضاعفنا الجهد تضاعف التيار.', 'مع 100 Ω: ‏1,5 V تعطي 15 mA، و3 V تعطي 30 mA، و4,5 V تعطي 45 mA.', 'أسماء الوحدات من العلماء فولتا وأمبير وأوم.'] },
  y: [['Passe de 1 à 2 piles : le courant double.', 'انتقل من بطارية إلى بطاريتين: يتضاعف التيار.'], ['Garde 3 V et choisis 1 kΩ. Les billes de courant ralentissent.', 'أبقِ 3 V واختر 1 kΩ: تتباطأ كريات التيار.'], ['Débranche un fil : le courant s’arrête partout.', 'انزع سلكاً: يتوقّف التيار في كل مكان.']],
  q: [['Avec 3 V et 100 Ω, quel courant passe ?', 'مع 3 V و100 Ω، ما هو التيار؟', ['30 mA', '300 mA', '3 mA'], 0], ['Si la résistance augmente, le courant…', 'إذا زادت المقاومة فإن التيار…', [['augmente', 'يزيد'], ['diminue', 'ينقص'], ['ne change pas', 'لا يتغيّر']], 1]]
});

const BB = { b: ['battery', [-1, 4.6], { n: 2 }], bb: ['bread', [0, -0.8], {}] };
L('M1-A02', {
  va: { l: ['Étape', 'المرحلة'], v: [
    { l: ['1. La pile', '1. البطارية'], p: BB, w: 'b.+ bb.p r | b.- bb.n k' },
    { l: ['2. La boucle', '2. الحلقة'], p: { ...BB, r: ['res', [-0.63, -0.3], { r: 220, bare: 1.68 }], l: ['led', [0.42, -0.3], { c: 'red', bare: 0.42 }] }, w: 'b.+ bb.p r | b.- bb.n k | bb.p bb.c8 r | r.a bb.c8 - | r.b bb.c12 - | l.a bb.c12 - | l.k bb.c13 - | bb.c13 bb.n k' },
    { l: ['3. L’erreur', '3. الخطأ'], p: { ...BB, r: ['res', [-0.63, -0.3], { r: 220, bare: 1.68 }], l: ['led', [0.21, 0.12, 90], { c: 'red', bare: 0.42 }] }, w: 'b.+ bb.p r | b.- bb.n k | bb.p bb.c8 r | r.a bb.c8 - | r.b bb.c12 - | l.a bb.c12 - | l.k bb.c12 - | bb.c12 bb.n k' }], d: 1 },
  r: ['I r', 'V l.a l.k'],
  m: S => S.parts.r ? [['I = (3 − V<sub>LED</sub>) ÷ 220', I(S, 'r')], ['V<sub>LED</sub>', U.V(S.v('l', 'a') - S.v('l', 'k'))]] : [['I', '0 mA']],
  a: { t: 'استعمال لوحة التجارب', i: 'لوحة التجارب تسمح بالتوصيل دون لحام. في داخلها مشابك معدنية تربط الثقوب.', l: ['كل <b>عمود من 5 ثقوب</b> مشبك واحد. الأخدود في الوسط يفصل بين النصفين.', 'كل <b>خط تغذية</b> (+ أحمر و− أزرق) مشبك طويل.', 'لا تربط الخطّين بسلك مباشرة: هذه دارة قصيرة.', 'إذا وُضعت ساقا LED في العمود نفسه، يمرّ التيار كله في المشبك ويبقى المصباح مطفأً.'] },
  y: [['Passe par les étapes 1, 2 et 3 et regarde quand la LED s’allume.', 'مرّ بالمراحل 1 و2 و3 وانظر متى يشتعل المصباح.'], ['À l’étape 3, la LED est éteinte mais le courant passe. Trouve par où.', 'في المرحلة 3 المصباح مطفأ لكن التيار يمرّ. ابحث من أين.']],
  q: [['Deux trous de la même colonne sont…', 'ثقبان في العمود نفسه…', [['reliés', 'مترابطان'], ['séparés', 'منفصلان'], ['toujours au +', 'دائماً على +']], 0], ['La LED a ses deux pattes dans la même colonne. Elle…', 'ساقا LED في العمود نفسه. المصباح…', [['éclaire fort', 'يضيء بقوة'], ['reste éteinte', 'يبقى مطفأً'], ['clignote', 'يومض']], 1]]
});

L('M1-A03', {
  p: { m: ['meter', [0, -3], { m: 'ohm' }], r: ['res', [0, 1.6], { r: 220, big: 1, d1: 2, d2: 2, m: 1 }] },
  w: 'm.- r.a k | m.+ r.b r',
  c: [{ k: 'bands', id: 'r' }], r: ['R m'],
  m: S => { const o = S.parts.r.o; return [['(10 × a + b) × 10<sup>c</sup>', `${o.d1}${o.d2} × ${o.m < 4 ? 10 ** o.m : '10<sup>' + o.m + '</sup>'} = ${U.O(o.r)}`], ['± 5 %', `${U.O(o.r * 0.95)} … ${U.O(o.r * 1.05)}`]]; },
  a: { t: 'قراءة رمز الألوان', i: 'قيمة المقاومة مرسومة بحلقات ملوّنة: رقمان، ثم مُضاعِف (عدد الأصفار)، ثم نسبة الدقة. نقرأ من الطرف الذي تتقارب فيه الحلقات.', l: ['أسود 0، بنّي 1، أحمر 2، برتقالي 3، أصفر 4، أخضر 5، أزرق 6، بنفسجي 7، رمادي 8، أبيض 9.', 'أحمر-أحمر-بنّي-ذهبي = 22 × 10 = <b>220 Ω ± 5 %</b>.', 'بنّي-أسود-برتقالي-ذهبي = 10 × 1000 = <b>10 kΩ ± 5 %</b>.', 'للتذكّر: الترتيب يتبع ألوان قوس قزح، الداكنة في الأسفل والفاتحة في الأعلى.'] },
  y: [['Compose 220 Ω, puis 1 kΩ, puis 10 kΩ avec les anneaux.', 'كوّن 220 Ω ثم 1 kΩ ثم 10 kΩ بالحلقات.'], ['L’ohmmètre confirme ta lecture.', 'جهاز قياس الأوم يؤكّد قراءتك.']],
  q: [['Marron, noir, rouge : quelle valeur ?', 'بنّي، أسود، أحمر: ما هي القيمة؟', ['100 Ω', '1 kΩ', '10 kΩ'], 1], ['L’anneau doré à part indique…', 'الحلقة الذهبية المنفردة تدلّ على…', [['la tolérance', 'نسبة الدقة'], ['le premier chiffre', 'الرقم الأول'], ['la marque', 'العلامة التجارية']], 0]]
});

L('M1-A04', {
  p: { b: ['battery', [0, 3.6], { n: 2 }], r2: ['res', [-2.6, 0, 180], { r: 2000, tag: 'R2' }], r1: ['res', [2.6, 0, 180], { r: 1000, tag: 'R1' }], m2: ['meter', [-2.6, -3.8], { m: 'V' }], m1: ['meter', [2.6, -3.8], { m: 'V' }] },
  w: 'b.+ r1.a r | r1.b r2.a y | r2.b b.- k | m1.+ r1.a r | m1.- r1.b w | m2.+ r2.a o | m2.- r2.b w',
  c: [RES('r1', [1000, 2000, 10000], ['R1 (en haut)', 'R1 (الأعلى)']), RES('r2', [1000, 2000, 10000], ['R2 (en bas)', 'R2 (الأسفل)'])],
  r: ['I r1', 'V r2.a r2.b'],
  m: S => { const a = S.parts.r1.o.r, b = S.parts.r2.o.r; return [['V<sub>sortie</sub> = V × R2 ÷ (R1 + R2)', `${U.V(VB(S))} × ${U.O(b)} ÷ ${U.O(a + b)} = ${U.V(S.v('r2', 'a') - S.v('r2', 'b'))}`], ['V1 + V2', `${U.V(S.v('r1', 'a') - S.v('r1', 'b'))} + ${U.V(S.v('r2', 'a') - S.v('r2', 'b'))}`]]; },
  a: { t: 'مقسّم الجهد', i: 'مقاومتان على التوالي تتقاسمان جهد التغذية حسب قيمتيهما. جهد النقطة الوسطى تحدّده النسبة بينهما.', l: ['<b>V = جهد التغذية × R2 ÷ (R1 + R2)</b>.', 'النسبة وحدها تهمّ: ‏1 kΩ/1 kΩ و10 kΩ/10 kΩ يعطيان النصف.', 'هذا صحيح ما دام لا شيء يسحب تياراً من النقطة الوسطى.', 'معظم الحسّاسات تعمل بهذه الطريقة.'] },
  y: [['Mets R1 = R2 : chaque voltmètre affiche 1,5 V.', 'اجعل R1 = R2: كل جهاز يعرض 1,5 V.'], ['Multiplie les deux par 10 : rien ne change, sauf le courant.', 'اضرب الاثنتين في 10: لا شيء يتغيّر سوى التيار.']],
  q: [['R1 = R2 sous 3 V. Au point milieu :', 'R1 = R2 تحت 3 V. في النقطة الوسطى:', ['3 V', '1,5 V', '0 V'], 1], ['Pour augmenter la tension de sortie, il faut…', 'لرفع جهد الخروج يجب…', [['augmenter R2', 'زيادة R2'], ['augmenter R1', 'زيادة R1'], ['retirer R2 et garder un fil', 'وضع سلك مكان R2']], 0]]
});

const LOOP = (r, o) => ({ b: ['battery', [0, 3.2], { n: 2 }], r: ['res', [2.6, -1.2, 180], { r }], l: ['led', [-2.6, -1.2, 180], { c: 'red', ...o }] });
L('M1-A05', {
  p: LOOP(220), w: 'b.+ r.a r | r.b l.a y | l.k b.- k',
  c: [{ k: 'tog', id: 'l', o: 'flip', l: ['Retourner la LED', 'اقلب المصباح'], v: [['Bon sens', 'الاتجاه الصحيح'], ['À l’envers', 'معكوس']] }],
  r: ['I l', 'V l.a l.k'],
  m: S => [['I = (3 − V<sub>LED</sub>) ÷ 220', S.parts.l.o.flip ? '0 mA' : `(3 − 2) ÷ 220 ≈ ${I(S, 'l')}`], ['V<sub>LED</sub>', U.V(Math.abs(S.v('l', 'a') - S.v('l', 'k')))]],
  a: { t: 'اتجاه واحد فقط (قطبية LED)', i: 'مصباح LED ثنائيّ: التيار يمرّ في اتجاه واحد. الساق <b>الطويلة</b> (المصعد) نحو +، والساق <b>القصيرة</b> (المهبط) نحو −.', l: ['في الاتجاه الصحيح: I = (3 − 2) ÷ 220 ≈ 4,5 mA والمصباح يضيء.', 'معكوساً: I = 0، ويظهر الجهد كله بين طرفي LED.', 'لا يتحمّل LED أكثر من حوالي 5 V معكوسة.'] },
  y: [['Retourne la LED : elle s’éteint, sans se casser.', 'اقلب LED: ينطفئ دون أن يتلف.'], ['Regarde la tension à ses bornes : elle passe de 2 V à 3 V.', 'انظر إلى الجهد بين طرفيه: ينتقل من 2 V إلى 3 V.']],
  q: [['La patte longue de la LED va vers…', 'الساق الطويلة لـ LED تتّجه نحو…', [['le +', '+'], ['le −', '−'], ['peu importe', 'لا يهمّ']], 0], ['LED à l’envers sous 3 V : le courant vaut…', 'LED معكوس تحت 3 V: التيار…', ['0 mA', '4,5 mA', '30 mA'], 0]]
});

L('M1-A06', {
  p: LOOP(220), w: 'b.+ r.a r | r.b l.a y | l.k b.- k',
  c: [RES('r', [220, 100, 47, 0.5], ['À la place de la résistance', 'مكان المقاومة']), { k: 'fix', id: 'l', l: ['Remplacer la LED', 'غيّر المصباح'] }],
  r: ['I l', 'V l.a l.k'],
  m: S => [['I = (V − V<sub>LED</sub>) ÷ R', I(S, 'l')], ['P = V × I', U.n((S.v('l', 'a') - S.v('l', 'k')) * (S.parts.l.i.i || 0) * 1000, 0) + ' mW'], ['Max', '20 mA']],
  a: { t: 'تيار أكثر من اللازم', i: 'بعد جهد العتبة يرتفع تيار LED بسرعة كبيرة. المقاومة هي التي تحدّه. بدونها يحترق LED في حوالي ثانية.', l: ['220 Ω: حوالي 4,5 mA، مريح.', '47 Ω: حوالي 20 mA، في الحدّ الأقصى.', 'سلك فقط: حوالي 100 mA، يتلف LED ويصبح دارة مفتوحة.', 'القاعدة: كل LED يحتاج إلى ما يحدّ التيار، 20 mA كحدّ أقصى.'] },
  y: [['Essaie 100 Ω puis 47 Ω : la LED brille de plus en plus.', 'جرّب 100 Ω ثم 47 Ω: يزداد ضوء LED.'], ['Mets un simple fil, compte une seconde… puis remplace la LED.', 'ضع سلكاً فقط وعدّ ثانية واحدة… ثم غيّر LED.']],
  q: [['À quoi sert la résistance devant la LED ?', 'ما دور المقاومة أمام LED؟', [['Limiter le courant', 'الحدّ من التيار'], ['Changer la couleur', 'تغيير اللون'], ['Stocker l’énergie', 'تخزين الطاقة']], 0], ['Une LED grillée se comporte comme…', 'LED المحترق يتصرّف مثل…', [['un fil', 'سلك'], ['un circuit ouvert', 'دارة مفتوحة'], ['une pile', 'بطارية']], 1]]
});

L('M1-A07', {
  p: { b: ['battery', [0, 3.6], { n: 2 }], r: ['res', [2.7, 0, 180], { r: 4700 }], c: ['cap', [-2.7, 0, 180], { c: 470e-6 }], s: ['button', [-2.7, -3, 180], { c: '#B91C1C', tag: ['Vider', 'تفريغ'] }] },
  w: 'b.+ r.a r | r.b c.a y | c.b b.- k | s.a c.a y | s.b c.b k',
  c: [RES('r', [1000, 4700, 10000]), { k: 'opt', id: 'c', o: 'c', v: [[100e-6, '100 µF'], [470e-6, '470 µF']], l: ['Condensateur', 'المكثّف'] }, { k: 'btn', id: 's', l: ['Vider le condensateur', 'أفرغ المكثّف'] }, { k: 'pow' }],
  r: ['V c.a c.b', 'I r'], s: [['c.a', 'V condensateur']], sv: 3.2, ss: 12,
  m: S => { const R = S.parts.r.o.r, C = S.parts.c.o.c, v = S.parts.c.v; return [['τ = R × C', `${U.O(R)} × ${U.F(C)} = ${U.s(R * C)}`], ['V ÷ 3 V', U.n(v / 3 * 100, 0) + ' %'], ['Q = C × V', U.n(C * v * 1000, 2) + ' mC']]; },
  a: { t: 'شحن مكثّف', i: 'المكثّف صفيحتان معدنيتان بينهما عازل رقيق. عند وصله بالتغذية يجمع الشحنات حتى يساوي جهده جهد التغذية، ثم يحتفظ بها حتى لو قُطعت التغذية.', l: ['ثابت الزمن: <b>τ = R × C</b>.', 'بعد τ واحدة: 63 % من الجهد. بعد 5 τ: ممتلئ تقريباً.', 'تيار الشحن قويّ في البداية ثم يضعف شيئاً فشيئاً.', '<b>السلامة:</b> المكثّفات الكبيرة تبقى مشحونة بعد فصل الجهاز.'] },
  y: [['Appuie sur « Vider », relâche et regarde la courbe remonter.', 'اضغط «تفريغ» ثم اترك الزر وانظر إلى المنحنى يصعد.'], ['Coupe l’alimentation : la tension reste.', 'اقطع التغذية: الجهد يبقى.'], ['Passe à 10 kΩ : c’est deux fois plus lent.', 'انتقل إلى 10 kΩ: أبطأ بمرّتين.']],
  q: [['Après 1 τ, le condensateur est chargé à environ…', 'بعد τ واحدة يُشحن المكثّف بحوالي…', ['50 %', '63 %', '100 %'], 1], ['Pour charger plus lentement, on peut…', 'لشحن أبطأ يمكن…', [['augmenter R', 'زيادة R'], ['diminuer C', 'إنقاص C'], ['enlever la résistance', 'نزع المقاومة']], 0]]
});

L('M1-A08', {
  p: { b: ['battery', [0, 5.4], { n: 2 }], r1: ['res', [-5.6, -4.6], { r: 220 }], rb1: ['res', [-2, -4.6], { r: 47000 }], rb2: ['res', [2, -4.6, 180], { r: 47000 }], r2: ['res', [5.6, -4.6, 180], { r: 220 }], l1: ['led', [-5.6, -1.6, 90], { c: 'red' }], l2: ['led', [5.6, -1.6, 90], { c: 'green' }], c1: ['cap', [-1.6, -1.7], { c: 22e-6, tag: 'C1' }], c2: ['cap', [1.8, 0.7, 180], { c: 22e-6, tag: 'C2' }], q1: ['npn', [-4, 2], { tag: 'Q1' }], q2: ['npn', [5, 2], { tag: 'Q2' }] },
  w: 'b.+ r2.a r | r2.a rb2.a r | rb2.a rb1.a r | rb1.a r1.a r | r1.b l1.a o | l1.k q1.c y | r2.b l2.a o | l2.k q2.c g | q1.c c1.a y | c1.b q2.b p | q2.c c2.a g | c2.b q1.b b | rb1.b q1.b b | rb2.b q2.b p | q1.e b.- k | q2.e b.- k',
  init: S => { S.parts.c1.v = 0.8; },
  c: [{ k: 'opt', id: 'c1', o: 'c', v: [[10e-6, '10 µF'], [22e-6, '22 µF'], [47e-6, '47 µF']], l: ['C1 (LED rouge)', 'C1 (الأحمر)'] }, { k: 'opt', id: 'c2', o: 'c', v: [[10e-6, '10 µF'], [22e-6, '22 µF'], [47e-6, '47 µF']], l: ['C2 (LED verte)', 'C2 (الأخضر)'] }],
  r: ['I l1', 'I l2'], s: [['q1.b', 'Base Q1'], ['q2.b', 'Base Q2']], sv: 1, smin: -1.2, ss: 4, sub: 8,
  m: S => [['τ1 = 47 kΩ × C1', U.s(47000 * S.parts.c1.o.c)], ['τ2 = 47 kΩ × C2', U.s(47000 * S.parts.c2.o.c)]],
  a: { t: 'مصباحان يومضان بالتناوب', i: 'بترانزستورين ومكثّفين متقاطعين يشتعل مصباحان بالتناوب دون توقّف. عندما يوصل ترانزستور، يُبقي المكثّف قاعدة الآخر تحت 0 V، ثم ترتفع ببطء عبر 47 kΩ. عند 0,7 V تنعكس الأدوار.', l: ['47 kΩ × C1 تحدّد مدّة المصباح الأحمر، و47 kΩ × C2 مدّة الأخضر.', 'مكثّف أكبر يعني وميضاً أبطأ.', 'هذه الدارة «ساعة» إلكترونية: نجدها في الوامضات والطنّانات.', 'نسخة منها بحالتين ثابتتين تخزّن بتّاً واحداً في الحاسوب.'] },
  y: [['Mets C1 à 47 µF et garde C2 : une LED reste allumée plus longtemps.', 'اجعل C1 ‏47 µF وأبقِ C2: يبقى أحد المصباحين مشتعلاً مدّة أطول.'], ['Suis les courbes : chaque base remonte jusqu’à 0,7 V, puis tout bascule.', 'تابع المنحنيات: كل قاعدة تصعد إلى 0,7 V ثم ينقلب كل شيء.']],
  q: [['Qu’est-ce qui fixe le rythme ?', 'ما الذي يحدّد الإيقاع؟', [['Les condensateurs et les 47 kΩ', 'المكثّفات و47 kΩ'], ['La couleur des LED', 'لون المصابيح'], ['La longueur des fils', 'طول الأسلاك']], 0], ['À quelle tension de base un transistor commence-t-il à conduire ?', 'عند أي جهد للقاعدة يبدأ الترانزستور بالتوصيل؟', ['0,1 V', '0,7 V', '3 V'], 1]]
});

L('M1-A09', {
  p: { b: ['battery', [0, 3.4], { n: 2 }], s: ['button', [4, -1, 180], {}], r: ['res', [0, -1, 180], { r: 220 }], l: ['led', [-4, -1, 180], { c: 'red' }] },
  w: 'b.+ s.a r | s.b r.a o | r.b l.a y | l.k b.- k', c: [{ k: 'btn', id: 's', l: ['Appuyer', 'اضغط'] }], r: ['I l', 'V s.a s.b'],
  m: S => [['I', I(S, 'l')], [HUB.x('V bouton', 'V الزر'), U.V(S.v('s', 'a') - S.v('s', 'b'))]],
  a: { t: 'اضغط ليشتعل (زر الضغط)', i: 'زر الضغط يصل سلكين فقط ما دمنا نضغط. عند تركه يفتح نابضٌ الدارة.', l: ['مضغوط: I = (3 − 2) ÷ 220 ≈ 4,5 mA. التيار نفسه في كل الحلقة.', 'متروك: I = 0 في كل مكان، والجهد كله (3 V) بين طرفي الزر.', 'قطعٌ في أي نقطة من الحلقة يوقف كل شيء.'] },
  y: [['Appuie sur le bouton de la scène 3D, ou maintiens la barre d’espace.', 'اضغط الزر في المشهد ثلاثي الأبعاد، أو أبقِ الضغط على مفتاح المسافة.'], ['Compare la tension du bouton appuyé et relâché.', 'قارن جهد الزر مضغوطاً ومتروكاً.']],
  q: [['Bouton relâché : où se trouvent les 3 V ?', 'الزر متروك: أين توجد 3 V؟', [['Sur la LED', 'على LED'], ['Sur la résistance', 'على المقاومة'], ['Entre les contacts du bouton', 'بين طرفي الزر']], 2], ['Le courant dans la LED et dans la résistance est…', 'التيار في LED وفي المقاومة…', [['le même', 'نفسه'], ['plus grand dans la LED', 'أكبر في LED'], ['plus petit dans la LED', 'أصغر في LED']], 0]]
});

const SW = (id, l) => ({ k: 'tog', id, o: 'on', l, v: [['Ouvert', 'مفتوح'], ['Fermé', 'مغلق']] });
L('M1-A10', {
  va: { l: ['Montage', 'التركيب'], d: 0, v: [
    { l: ['Série (ET)', 'توالٍ (AND)'], p: { b: ['battery', [0, 3.8], { n: 2 }], s1: ['switch', [4.4, 0, 180], { on: 0, tag: 'S1' }], s2: ['switch', [1.4, -2.4, 180], { on: 0, tag: 'S2' }], r: ['res', [-2.2, -2.4, 180], { r: 220 }], l: ['led', [-4.6, 0, 180], { c: 'red' }] }, w: 'b.+ s1.a r | s1.b s2.a o | s2.b r.a o | r.b l.a y | l.k b.- k' },
    { l: ['Parallèle (OU)', 'توازٍ (OR)'], p: { b: ['battery', [0, 3.8], { n: 2 }], s1: ['switch', [3.6, 0, 180], { on: 0, tag: 'S1' }], s2: ['switch', [3.6, -2.6, 180], { on: 0, tag: 'S2' }], r: ['res', [-0.4, -1.4, 180], { r: 220 }], l: ['led', [-4.2, -1.4, 180], { c: 'red' }] }, w: 'b.+ s1.a r | s1.a s2.a r | s1.b r.a o | s2.b r.a o | r.b l.a y | l.k b.- k' }] },
  c: [SW('s1', ['Interrupteur S1', 'القاطع S1']), SW('s2', ['Interrupteur S2', 'القاطع S2'])], r: ['I l'],
  m: (S, v) => [[v ? 'S1 ∨ S2' : 'S1 ∧ S2', `${+S.parts.s1.o.on} ${v ? '∨' : '∧'} ${+S.parts.s2.o.on} = ${S.parts.l.on > 0.2 ? 1 : 0}`]],
  a: { t: 'AND وOR بقاطعين', i: 'قاطعان <b>على التوالي</b> يجب أن يُغلقا معاً (AND). <b>على التوازي</b> يكفي واحد (OR). هذان هما القراران الأساسيان في كل حاسوب.', l: ['على التوالي: المصباح يشتعل فقط إذا كان S1 وS2 مغلقين.', 'على التوازي: يشتعل إذا أُغلق S1 أو S2.', 'بتعويض القاطعين بترانزستورات نحصل على بوابتي AND وOR.'] },
  y: [['Remplis la table : essaie les 4 combinaisons de S1 et S2.', 'املأ الجدول: جرّب التركيبات الأربع لـ S1 وS2.'], ['Change de montage et recommence.', 'غيّر التركيب وأعد التجربة.']],
  q: [['En série, S1 fermé et S2 ouvert : la LED est…', 'على التوالي، S1 مغلق وS2 مفتوح: المصباح…', [['allumée', 'مشتعل'], ['éteinte', 'مطفأ']], 1], ['La sonnette d’une maison à deux portes, un bouton par porte : c’est…', 'جرس منزل ببابين وزر لكل باب: هذا…', [['ET (série)', 'AND (توالٍ)'], ['OU (parallèle)', 'OR (توازٍ)']], 1]]
});

L('M1-A11', {
  p: { b: ['battery', [0, 4.4], { n: 2 }], s: ['button', [-5.4, 0.6], {}], rb: ['res', [-5.4, -2.4], { r: 47000 }], q: ['npn', [-0.6, -0.2], {}], r: ['res', [4.6, 0.4, 180], { r: 220 }], l: ['led', [4.6, -2.8, 180], { c: 'red' }] },
  w: 'b.+ r.a r | r.b l.a o | l.k q.c y | b.+ s.b r | s.a rb.a o | rb.b q.b b | q.e b.- k', c: [{ k: 'btn', id: 's', l: ['Appuyer', 'اضغط'] }, RES('rb', [10000, 47000, 1000000], ['Résistance de base', 'مقاومة القاعدة'])], r: ['I rb', 'I l'],
  m: S => { const ib = Math.abs(S.parts.rb.i.i || 0), ic = S.parts.l.i.i || 0; return [['I<sub>B</sub> = (3 − 0,7) ÷ R<sub>B</sub>', U.A(ib)], ['I<sub>C</sub>', U.A(ic)], ['I<sub>C</sub> ÷ I<sub>B</sub>', ib > 1e-7 ? '× ' + U.n(ic / ib, 0) : '—']]; },
  a: { t: 'قاطع يتحكّم فيه التيار', i: 'إذا أرسلنا إلى القاعدة تياراً أكبر من اللازم يصبح الترانزستور موصلاً تماماً (<b>مشبعاً</b>): يتصرّف كقاطع. تيار صغير يتحكّم في تيار كبير.', l: ['تيار القاعدة: (3 − 0,7) ÷ 47 kΩ ≈ 49 µA.', 'الترانزستور قادر على 200 × 49 µA ≈ 10 mA، لكن LED ومقاومته يحدّان التيار بحوالي 4 mA.', 'إذن 49 µA في الدخول تتحكّم في حوالي 80 مرّة أكثر.'] },
  y: [['Appuie et compare les deux courants.', 'اضغط وقارن التيارين.'], ['Avec 1 MΩ à la base, le transistor n’est plus saturé : la LED faiblit.', 'مع 1 MΩ على القاعدة لم يعد الترانزستور مشبعاً: يضعف المصباح.']],
  q: [['Les trois pattes du transistor NPN s’appellent…', 'أسماء أطراف الترانزستور NPN الثلاثة…', [['collecteur, base, émetteur', 'المجمّع والقاعدة والباعث'], ['plus, moins, masse', 'زائد وناقص وأرضي'], ['anode, cathode, grille', 'مصعد ومهبط وشبكة']], 0], ['Quel courant commande l’autre ?', 'أي تيار يتحكّم في الآخر؟', [['Celui de la base', 'تيار القاعدة'], ['Celui de la LED', 'تيار LED']], 0]]
});

L('M1-A12', {
  va: { l: ['Transistors', 'الترانزستورات'], d: 1, v: [
    { l: ['Un seul', 'واحد'], p: { b: ['battery', [0, 4.6], { n: 3 }], t: ['touch', [-5.2, 1], {}], rp: ['res', [-5.2, -2.2], { r: 1000 }], q1: ['npn', [-0.6, 0], { tag: 'Q1' }], r: ['res', [4.8, 0.6, 180], { r: 220 }], l: ['led', [4.8, -2.6, 180], { c: 'red' }] }, w: 'b.+ r.a r | r.b l.a o | l.k q1.c y | b.+ t.b r | t.a rp.a o | rp.b q1.b b | q1.e b.- k' },
    { l: ['Paire Darlington', 'زوج دارلنغتون'], p: { b: ['battery', [0, 5.2], { n: 3 }], t: ['touch', [-5.6, 1], {}], rp: ['res', [-5.6, -2.2], { r: 1000 }], q1: ['npn', [-1.8, -1.2], { tag: 'Q1' }], q2: ['npn', [1.4, 1.2], { tag: 'Q2' }], r: ['res', [5.4, 1, 180], { r: 220 }], l: ['led', [5.4, -2.2, 180], { c: 'red' }] }, w: 'b.+ r.a r | r.b l.a o | l.k q2.c y | q1.c q2.c y | b.+ t.b r | t.a rp.a o | rp.b q1.b b | q1.e q2.b p | q2.e b.- k' }] },
  c: [{ k: 'btn', id: 't', l: ['Poser le doigt', 'ضع إصبعك'] }], r: ['I t', 'I l'],
  m: (S, v) => [['I<sub>B</sub>', I(S, 't')], [v ? '× 200 × 200' : '× 200', U.A((S.parts.t.i.i || 0) * (v ? -40000 : -200))], ['I<sub>LED</sub>', I(S, 'l')]],
  a: { t: 'قاطع باللمس (زوج دارلنغتون)', i: 'الجلد موصل ضعيف: عبر الإصبع (حوالي 1 MΩ) لا تمرّ سوى ميكروأمبيرات قليلة. ترانزستور واحد يعطي ضوءاً ضعيفاً. ترانزستوران متتاليان يضربان ربحيهما ويشعلان LED بوضوح.', l: ['ترانزستور واحد: حوالي 3,8 µA × 200 ≈ 0,76 mA.', 'زوج دارلنغتون: الربح 200 × 200 = 40 000.', 'باعث الأول يغذّي قاعدة الثاني، والمجمّعان موصولان معاً.', 'يحتفظ الزوج بحوالي 0,8 V: LED يأخذ أقلّ قليلاً.'] },
  y: [['Pose le doigt avec un seul transistor, puis avec deux.', 'ضع إصبعك مع ترانزستور واحد ثم مع اثنين.'], ['Compare : le courant du doigt reste minuscule.', 'قارن: تيار الإصبع يبقى ضئيلاً جداً.']],
  q: [['Gain d’une paire Darlington de deux transistors × 200 :', 'ربح زوج دارلنغتون من ترانزستورين × 200:', ['× 400', '× 4 000', '× 40 000'], 2], ['Pourquoi faut-il amplifier ?', 'لماذا نحتاج إلى التضخيم؟', [['La peau laisse passer très peu de courant', 'الجلد يمرّر تياراً قليلاً جداً'], ['La pile est trop forte', 'البطارية قوية جداً']], 0]]
});

L('M1-A13', {
  p: { b: ['battery', [0, 4.8], { n: 2 }], rt: ['res', [-4.8, -3.2], { r: 100000 }], ldr: ['ldr', [-4.8, 1.4, 180], {}], q: ['npn', [-0.4, -0.6], {}], r: ['res', [4.8, 1, 180], { r: 220 }], l: ['led', [4.8, -2.4, 180], { c: 'red' }] },
  w: 'b.+ rt.a r | rt.b ldr.a b | ldr.b b.- k | rt.b q.b b | b.+ r.a r | r.b l.a o | l.k q.c y | q.e b.- k',
  c: [LIGHT, RES('rt', [47000, 100000, 1000000], ['Résistance du haut', 'المقاومة العليا'])], r: ['V q.b q.e', 'I l'], s: [['q.b', 'V milieu']], sv: 1, ss: 10,
  m: S => [['R<sub>LDR</sub>', U.O(S.parts.ldr.R)], [HUB.x('V milieu (sans transistor)', 'V الوسط (دون ترانزستور)'), U.V(VB(S) * S.parts.ldr.R / (S.parts.rt.o.r + S.parts.ldr.R))], [HUB.x('Seuil', 'العتبة'), '0,7 V']],
  a: { t: 'مصباح ليليّ آليّ (LDR + ترانزستور)', i: 'المقاومة الضوئية (LDR) في أسفل مقسّم جهد مع 100 kΩ في الأعلى، والنقطة الوسطى تتحكّم في القاعدة. في الضوء تكون مقاومتها صغيرة فينخفض الجهد. في الظلام ترتفع مقاومتها، يتجاوز الجهد 0,7 V ويشتعل LED.', l: ['العتبة 0,7 V تُبلغ عندما تكون LDR حوالي 30 kΩ، أي عند الغروب.', 'الترانزستور لا ينقلب دفعة واحدة: LED يشتعل تدريجياً.', 'مقاومة عليا أكبر: يحتاج إلى ظلام أشدّ. أصغر: يشتعل أبكر.'] },
  y: [['Baisse la lumière lentement : la LED s’allume en fondu.', 'أنقص الضوء ببطء: يشتعل LED تدريجياً.'], ['Passe à 47 kΩ : elle s’allume plus tôt, dès que la lumière baisse un peu.', 'انتقل إلى 47 kΩ: يشتعل أبكر، بمجرّد أن ينقص الضوء قليلاً.']],
  q: [['Dans le noir, la résistance de la LDR…', 'في الظلام، مقاومة LDR…', [['monte', 'ترتفع'], ['baisse', 'تنخفض'], ['vaut zéro', 'تساوي صفراً']], 0], ['La LED s’allume quand le point milieu dépasse environ…', 'يشتعل LED عندما يتجاوز جهد الوسط حوالي…', ['0,2 V', '0,7 V', '3 V'], 1]]
});

L('M1-A14', {
  p: { b: ['battery', [0, 4], { n: 2 }], t: ['ntc', [3.2, 0, 180], {}], r: ['res', [-2.6, 0, 180], { r: 10000 }], m: ['meter', [-2.6, -3.8], { m: 'V' }] },
  w: 'b.+ t.a r | t.b r.a y | r.b b.- k | m.+ r.a o | m.- r.b w', c: [{ k: 'env', e: 'temp', min: 5, max: 45, st: 1, u: '°C', l: ['Température', 'الحرارة'] }], r: ['V r.a r.b', 'R t'], s: [['r.a', 'V']], sv: 3, ss: 10,
  m: S => [['R<sub>T</sub>', U.O(S.parts.t.R)], ['V = 3 × 10 kΩ ÷ (10 kΩ + R<sub>T</sub>)', U.V(S.v('r', 'a') - S.v('r', 'b'))]],
  a: { t: 'حسّاس حرارة (مقاومة حرارية NTC)', i: 'المقاومة الحرارية NTC <b>تنخفض</b> مقاومتها عندما تسخن. في مقسّم مع 10 kΩ يصبح ذلك جهداً نقرؤه بالجهاز. نضع إصبعنا عليها: يرتفع الجهد.', l: ['V = 3 × 10 kΩ ÷ (10 kΩ + R<sub>T</sub>).', 'حول حرارة الغرفة: حوالي 0,03 V لكل درجة.', 'عند 22 °C: حوالي 11,5 kΩ و1,40 V. عند 37 °C: حوالي 5,9 kΩ و1,89 V.', 'المنحنى ليس مستقيماً: المحرار الرقمي يستعمل معادلة أو جدولاً.'] },
  y: [['Règle 22 °C puis 37 °C, la température d’un doigt.', 'اضبط 22 °C ثم 37 °C، أي حرارة الإصبع.'], ['Cherche la température où R vaut 10 kΩ.', 'ابحث عن الحرارة التي تكون فيها R ‏10 kΩ.']],
  q: [['Une CTN qui chauffe voit sa résistance…', 'عندما تسخن NTC فإن مقاومتها…', [['monter', 'ترتفع'], ['baisser', 'تنخفض']], 1], ['Que transforme le pont en tension ?', 'ماذا يحوّل المقسّم إلى جهد؟', [['La résistance de la CTN', 'مقاومة NTC'], ['La couleur des fils', 'لون الأسلاك']], 0]]
});

const X = (id, l) => ({ k: 'rng', id, o: 'x', min: 0, max: 1, st: 0.01, u: '%', l });
L('M1-A15', {
  p: { b: ['battery', [0, 5], { n: 2 }], p1: ['pot', [-5, 1.6], { x: 0.65, tag: '+' }], p2: ['pot', [-5, -2.6], { x: 0.4, tag: '−' }], u: ['opamp', [0, -0.6], {}], r: ['res', [4.8, -1.8], { r: 220 }], l: ['led', [4.8, 1.4, 180], { c: 'red' }] },
  w: 'b.+ u.vcc r | b.- u.gnd k | u.vcc p1.a r | p1.a p2.a r | u.gnd p1.b k | p1.b p2.b k | p1.w u.in+ y | p2.w u.in- b | u.out r.a o | r.b l.a o | l.k b.- k',
  c: [X('p1', ['Entrée +', 'الدخل +']), X('p2', ['Entrée −', 'الدخل −'])], r: ['V u.in+ u.gnd', 'V u.in- u.gnd', 'V u.out u.gnd'], s: [['u.in+', 'V+'], ['u.in-', 'V−'], ['u.out', 'Sortie']], sv: 3.2, ss: 8,
  m: S => { const a = S.v('u', 'in+') - S.v('u', 'gnd'), b = S.v('u', 'in-') - S.v('u', 'gnd'); return [['V+ − V−', U.V(a - b)], ['× 100 000', U.n((a - b) * 1e5, 0) + ' V → ' + U.V(S.v('u', 'out') - S.v('u', 'gnd'))]]; },
  a: { t: 'مضخّم العمليات يقارن', i: 'لمضخّم العمليات دخلان (+ و−) وخرج. إذا كان الدخل + أعلى يصعد الخرج إلى الأقصى (3 V)، وإذا كان الدخل − أعلى ينزل إلى 0 V.', l: ['يضرب الفرق في حوالي 100 000، لذلك يصل الخرج دائماً إلى أحد الطرفين.', 'بهذا الاستعمال يسمّى <b>مقارِناً</b>.', 'فرق 1 mV وحده يتطلّب 100 V: مستحيل، فيتوقّف الخرج عند الحدّ.'] },
  y: [['Approche les deux curseurs, puis dépasse d’un tout petit peu.', 'قرّب المؤشّرين ثم تجاوز قليلاً جداً.'], ['Trouve l’instant exact où la LED bascule.', 'ابحث عن اللحظة التي ينقلب فيها LED.']],
  q: [['Entrée + à 2 V, entrée − à 1 V : la LED est…', 'الدخل + عند 2 V والدخل − عند 1 V: المصباح…', [['allumée', 'مشتعل'], ['éteinte', 'مطفأ']], 0], ['Un ampli-op qui compare deux tensions est un…', 'مضخّم عمليات يقارن جهدين هو…', [['comparateur', 'مقارِن'], ['condensateur', 'مكثّف'], ['moteur', 'محرّك']], 0]]
});

L('M1-A16', {
  p: { b: ['battery', [0, 5.2], { n: 2 }], ldr: ['ldr', [-6.2, -3.4], {}], rl: ['res', [-6.2, 0.8, 180], { r: 100000 }], ra: ['res', [-2.2, -4.4], { r: 10000 }], rb: ['res', [2.4, -4.4], { r: 10000 }], u: ['opamp', [0, -0.4], {}], r: ['res', [5.2, -1.2], { r: 220 }], l: ['led', [5.2, 1.8, 180], { c: 'red' }] },
  w: 'b.+ u.vcc r | b.- u.gnd k | b.+ ra.a r | ra.b rb.a y | rb.b b.- k | ra.b u.in+ y | ra.a ldr.a r | ldr.b rl.a b | rl.b b.- k | ldr.b u.in- b | u.out r.a o | r.b l.a o | l.k b.- k',
  c: [LIGHT], r: ['V u.in- u.gnd', 'V u.out u.gnd'], s: [['u.in+', 'V+'], ['u.in-', 'V−'], ['u.out', 'Sortie']], sv: 3.2, ss: 10,
  m: S => [['R<sub>LDR</sub>', U.O(S.parts.ldr.R)], ['V− = 3 × 100 kΩ ÷ (R<sub>LDR</sub> + 100 kΩ)', U.V(S.v('u', 'in-') - S.v('u', 'gnd'))], ['V+', U.V(S.v('u', 'in+') - S.v('u', 'gnd'))]],
  a: { t: 'مصباح ليليّ بمقارِن', i: 'المصباح الليليّ نفسه كما في النشاط 13، لكن بمقارِن: ينتقل LED دفعة واحدة من مطفأ إلى مشتعل، دون تدرّج.', l: ['مقاومتان 10 kΩ تثبّتان الدخل + على 1,5 V.', 'في الظلام ينخفض الدخل −. ينقلب الخرج عندما تصبح LDR ‏100 kΩ.', 'الدارة MCP6002 يصل خرجها إلى 3 V كاملة. الدارة LM358 لا تكفي مع 3 V.'] },
  y: [['Baisse la lumière : la LED s’allume d’un coup.', 'أنقص الضوء: يشتعل LED دفعة واحدة.'], ['Compare avec l’activité 13, qui allume en fondu.', 'قارن مع النشاط 13 الذي يشتعل تدريجياً.']],
  q: [['Quelle est la différence avec la veilleuse à transistor ?', 'ما الفرق مع المصباح ذي الترانزستور؟', [['Elle bascule d’un coup', 'ينقلب دفعة واحدة'], ['Elle ne s’éteint jamais', 'لا ينطفئ أبداً'], ['Elle marche sans pile', 'يعمل دون بطارية']], 0], ['L’entrée + est fixée à…', 'الدخل + مثبّت على…', ['0 V', '1,5 V', '3 V'], 1]]
});

L('M1-A17', {
  p: { b: ['battery', [0, 5.4], { n: 2 }], u: ['t555', [0, -0.4], {}], rp: ['res', [-5.4, -3.4], { r: 10000 }], s: ['button', [-5.4, 1, 180], {}], rt: ['res', [1, -4.8, 180], { r: 47000 }], c: ['cap', [5.4, -3.4], { c: 47e-6 }], r: ['res', [5.4, -0.4], { r: 220 }], l: ['led', [5.4, 2.4, 180], { c: 'red' }] },
  w: 'b.+ u.vcc r | u.vcc u.rst r | b.- u.gnd k | u.vcc rp.a r | rp.b u.trig b | s.a u.trig b | s.b b.- k | rt.a u.vcc r | rt.b u.dis y | u.dis u.thr y | u.thr c.a y | c.b b.- k | u.out r.a o | r.b l.a o | l.k b.- k',
  c: [{ k: 'btn', id: 's', l: ['Lancer la minuterie', 'شغّل المؤقّت'] }, RES('rt', [10000, 47000, 100000], ['R', 'R']), { k: 'opt', id: 'c', o: 'c', v: [[10e-6, '10 µF'], [47e-6, '47 µF'], [100e-6, '100 µF']], l: ['Condensateur', 'المكثّف'] }],
  r: ['V c.a c.b', 'V u.out u.gnd'], s: [['c.a', 'Condensateur'], ['u.out', 'Sortie']], sv: 3.2, ss: 8, sub: 4,
  m: S => [['t = 1,1 × R × C', `1,1 × ${U.O(S.parts.rt.o.r)} × ${U.F(S.parts.c.o.c)} = ${U.s(1.1 * S.parts.rt.o.r * S.parts.c.o.c)}`], ['2/3 × 3 V', '2 V']],
  a: { t: 'مؤقّت (555 أحادي الاستقرار)', i: 'مثل مؤقّت ضوء السلالم. ضغطة على الزر تشعل LED لمدّة محدّدة ثم ينطفئ وحده. يُشحن المكثّف عبر R، وعند 2/3 من الجهد تقطع 555 الخرج وتفرغ المكثّف.', l: ['<b>t = 1,1 × R × C</b>.', 'مع 47 kΩ و47 µF: حوالي 2,4 s.', 'المدّة لا تتعلّق بجهد البطارية.', 'صمّم هانس كامنزيند الدارة 555 سنة 1971.'] },
  y: [['Lance, puis compte les secondes.', 'شغّل ثم عدّ الثواني.'], ['Passe à 100 kΩ et 100 µF : environ 11 s.', 'انتقل إلى 100 kΩ و100 µF: حوالي 11 s.'], ['Garde le bouton appuyé : la LED reste allumée.', 'أبقِ الزر مضغوطاً: يبقى LED مشتعلاً.']],
  q: [['Pour doubler la durée, on peut…', 'لمضاعفة المدّة يمكن…', [['doubler R', 'مضاعفة R'], ['doubler la tension', 'مضاعفة الجهد'], ['changer la LED', 'تغيير LED']], 0], ['Le 555 coupe la sortie quand le condensateur atteint…', 'تقطع 555 الخرج عندما يبلغ المكثّف…', [['1/3 de l’alimentation', '1/3 من التغذية'], ['2/3 de l’alimentation', '2/3 من التغذية'], ['toute l’alimentation', 'كل التغذية']], 1]]
});

L('M1-A18', {
  p: { b: ['battery', [0, 5.4], { n: 2 }], u: ['t555', [0, -0.4], {}], r1: ['res', [-3, -4.6], { r: 1000, tag: 'R1' }], r2: ['res', [2.4, -4.6], { r: 47000, tag: 'R2' }], c: ['cap', [5.8, -2.6], { c: 10e-6 }], r: ['res', [5.6, 0.2], { r: 220 }], l: ['led', [5.4, 3, 180], { c: 'red' }] },
  w: 'b.+ u.vcc r | u.vcc u.rst r | b.- u.gnd k | r1.a u.vcc r | r1.b u.dis y | r2.a u.dis y | r2.b u.thr b | u.thr u.trig b | u.thr c.a b | c.b b.- k | u.out r.a o | r.b l.a o | l.k b.- k',
  c: [RES('r1', [1000, 10000, 47000], ['R1', 'R1']), RES('r2', [10000, 47000, 100000], ['R2', 'R2']), { k: 'opt', id: 'c', o: 'c', v: [[10e-6, '10 µF'], [47e-6, '47 µF']], l: ['Condensateur', 'المكثّف'] }],
  r: ['V c.a c.b', 'V u.out u.gnd'], s: [['c.a', 'Condensateur'], ['u.out', 'Sortie']], sv: 3.2, ss: 4, sub: 8,
  m: S => { const a = S.parts.r1.o.r, b = S.parts.r2.o.r, C = S.parts.c.o.c, h = 0.693 * (a + b) * C, l = 0.693 * b * C; return [['t<sub>haut</sub> = 0,693 × (R1 + R2) × C', U.s(h)], ['t<sub>bas</sub> = 0,693 × R2 × C', U.s(l)], ['f', U.n(1 / (h + l), 2) + ' Hz'], ['(R1 + R2) ÷ (R1 + 2 R2)', U.n(h / (h + l) * 100, 0) + ' %']]; },
  a: { t: 'وامض ونسبة التشغيل (555 غير مستقرّ)', i: 'عندما توصل 555 بحيث تعيد تشغيل نفسها، تجعل LED يومض دون توقّف. يتأرجح المكثّف بين 1/3 و2/3 من التغذية.', l: ['مدّة الاشتعال: 0,693 × (R1 + R2) × C. مدّة الانطفاء: 0,693 × R2 × C.', 'نسبة التشغيل دائماً أكبر من 50 %.', 'R1 صغيرة وR2 كبيرة تعطيان حوالي 50 %.', 'الومضة الأولى أطول لأن المكثّف يبدأ من 0 V.'] },
  y: [['Mets R1 à 47 kΩ : la LED reste allumée plus longtemps qu’éteinte.', 'اجعل R1 ‏47 kΩ: يبقى LED مشتعلاً أطول ممّا ينطفئ.'], ['Regarde la courbe : elle va de 1 V à 2 V.', 'انظر إلى المنحنى: يتحرّك بين 1 V و2 V.']],
  q: [['Entre quelles tensions oscille le condensateur sous 3 V ?', 'بين أي جهدين يتأرجح المكثّف تحت 3 V؟', [['0 et 3 V', '0 و3 V'], ['1 et 2 V', '1 و2 V'], ['2 et 3 V', '2 و3 V']], 1], ['Un condensateur plus gros donne un clignotement…', 'مكثّف أكبر يعطي وميضاً…', [['plus lent', 'أبطأ'], ['plus rapide', 'أسرع']], 0]]
});

const GATE = (g, n) => ({ p: { b: ['battery', [0, 5], { n: 2 }], sa: ['spdt', [-5.4, -2.8, 0], { on: 1, tag: 'A' }], ...(g === 'not' ? {} : { sb: ['spdt', [-5.4, 1.2, 0], { on: 0, tag: 'B' }] }), u: ['gate', [0, -0.6], { g, n }], r: ['res', [4.8, -1.8], { r: 220 }], l: ['led', [4.8, 1.4, 180], { c: 'red' }] },
  w: 'b.+ u.vcc r | b.- u.gnd k | u.vcc sa.hi r | u.gnd sa.lo k | sa.out u.1A y | ' + (g === 'not' ? '' : 'u.vcc sb.hi r | u.gnd sb.lo k | sb.out u.1B b | ') + 'u.1Y r.a o | r.b l.a o | l.k b.- k' });
const LV = (id, l) => ({ k: 'tog', id, o: 'on', l, v: [['0', '0'], ['1', '1']] });
L('M1-A19', {
  va: { l: ['Porte', 'البوابة'], d: 1, v: [{ l: ['NON', 'NOT'], ...GATE('not', '74HC04') }, { l: ['ET', 'AND'], ...GATE('and', '74HC08') }, { l: ['OU', 'OR'], ...GATE('or', '74HC32') }, { l: ['OU exclusif', 'XOR'], ...GATE('xor', '74HC86') }] },
  c: [LV('sa', ['Entrée A', 'الدخل A']), LV('sb', ['Entrée B', 'الدخل B'])], r: ['V u.1Y u.gnd'],
  m: (S, v) => { const a = +S.parts.sa.o.on, b = S.parts.sb ? +S.parts.sb.o.on : 0, y = S.parts.u.out['1Y'] > 1 ? 1 : 0; return [[['Y = ¬A', 'Y = A ∧ B', 'Y = A ∨ B', 'Y = A ⊕ B'][v], v ? `${a} , ${b} → ${y}` : `${a} → ${y}`]]; },
  a: { t: 'البوابات المنطقية NOT وAND وOR وXOR', i: 'تأخذ البوابة المنطقية مداخل قيمتها 1 (+3 V) أو 0 (0 V) وتعطي خرجاً حسب قاعدة. قاطعان A وB يحدّدان المداخل وLED يبيّن الخرج Y.', l: ['NOT: ‏Y عكس A.', 'AND: ‏Y = 1 فقط إذا كان A = 1 وB = 1.', 'OR: ‏Y = 1 إذا كان A = 1 أو B = 1.', 'XOR: ‏Y = 1 إذا كان A وB مختلفين.', 'بوابة XOR (المجموع) مع AND (الاحتفاظ) تكوّنان نصف جامع: هكذا تجمع الشريحة الأعداد.'] },
  y: [['Pour chaque porte, essaie les 4 combinaisons de A et B.', 'لكل بوابة جرّب التركيبات الأربع لـ A وB.'], ['Trouve la porte qui s’éteint quand A et B valent 1.', 'ابحث عن البوابة التي تنطفئ عندما يكون A وB ‏1.']],
  q: [['A = 1, B = 1 avec un OU exclusif : Y vaut…', 'A = 1 وB = 1 مع XOR: ‏Y يساوي…', ['0', '1'], 0], ['Quelle porte donne 1 seulement si les deux entrées valent 1 ?', 'أي بوابة تعطي 1 فقط إذا كان الدخلان 1؟', [['OU', 'OR'], ['ET', 'AND'], ['NON', 'NOT']], 1]]
});

L('M1-A20', {
  p: { b: ['battery', [0, 5.6], { n: 2 }], u: ['latch', [0, -0.4], {}], rs: ['res', [-5.8, -4.2], { r: 10000 }], s: ['button', [-5.8, -1.2, 180], { c: '#15803D', tag: 'Set' }], rr: ['res', [5.8, -4.2, 180], { r: 10000 }], t: ['button', [5.8, -1.2], { c: '#B91C1C', tag: 'Reset' }], r: ['res', [-5.4, 2], { r: 220 }], l: ['led', [-5.4, 4.8], { c: 'red', tag: 'Q' }] },
  w: 'b.+ u.vcc r | b.- u.gnd k | u.vcc rs.a r | u.vcc rr.a r | rs.b u.1A y | s.a u.1A y | s.b b.- k | rr.b u.2B b | t.a u.2B b | t.b b.- k | u.1Y u.2A p | u.2Y u.1B g | u.1Y r.a o | r.b l.a o | l.k b.- k',
  c: [{ k: 'btn', id: 's', l: ['Set (allumer)', 'Set (إشعال)'] }, { k: 'btn', id: 't', l: ['Reset (éteindre)', 'Reset (إطفاء)'] }, { k: 'pow' }],
  r: ['V u.1Y u.gnd', 'V u.2Y u.gnd'], s: [['u.1Y', 'Q'], ['u.2Y', 'Q̅']], sv: 3.2, ss: 8, sub: 3,
  m: S => [['Q', S.parts.u.out['1Y'] > 1 ? '1' : '0'], ['Q̅', S.parts.u.out['2Y'] > 1 ? '1' : '0']],
  a: { t: 'قلّاب يتذكّر (ماسك RS)', i: 'بوابتا NAND موصولتان إحداهما بالأخرى تحافظ كلّ منهما على الثانية. «Set» يشعل LED فيبقى مشتعلاً بعد ترك الزر، و«Reset» يطفئه. هذا <b>بتّ واحد من الذاكرة</b>.', l: ['الزرّان متروكان: الحالة محفوظة.', 'Set مضغوط: Q = 1. ‏Reset مضغوط: Q = 0.', 'الضغط على الاثنين معاً ممنوع: يصبح الخرجان 1.', 'هذا مبدأ الذاكرة SRAM. عند قطع التغذية تضيع الذاكرة.'] },
  y: [['Appuie sur Set, relâche : la LED se souvient.', 'اضغط Set ثم اترك: LED يتذكّر.'], ['Coupe puis rallume l’alimentation : la mémoire est perdue.', 'اقطع التغذية ثم أعدها: ضاعت الذاكرة.']],
  q: [['Après avoir relâché Set, la LED…', 'بعد ترك Set، المصباح…', [['s’éteint', 'ينطفئ'], ['reste allumée', 'يبقى مشتعلاً'], ['clignote', 'يومض']], 1], ['Une bascule RS garde en mémoire…', 'ماسك RS يحفظ…', [['1 bit', 'بتّاً واحداً'], ['1 octet', 'بايتاً واحداً'], ['1 image', 'صورة']], 0]]
});
if (typeof module !== 'undefined') module.exports = HUB;
})(typeof window !== 'undefined' ? window : globalThis);

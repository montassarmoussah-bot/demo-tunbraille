/* Tests sans navigateur : node outils/test.js — chaque leçon est montée, exécutée et vérifiée. */
globalThis.HUB = undefined;
const path = require('path'), d = f => path.join(__dirname, '../assets', f);
globalThis.HUB_FICHES = require(d('data/fiches.js'));      // comme dans index.html : les fiches d'abord, puis les modules qui les complètent
for (const m of ['m1', 'm2', 'm3', 'm4', 'm5', 'sb']) require(d(`data/${m}.js`));
const HUB = globalThis.HUB, F = globalThis.HUB_FICHES, { Lab } = require(d('js/lab.js'));
HUB.x = fr => fr;
let ok = 0, ko = 0; const t = (id, n, c, v) => { if (c) ok++; else { ko++; console.log('ÉCHEC', id, n, v); } };
const near = (a, b, p = 0.12) => Math.abs(a - b) <= Math.abs(b) * p;
const lab = (id, v, code) => { const o = { out: '' }; const l = new Lab(HUB, F, id, v, code, (s, m) => { o.out += s; }); l.o = o; l.go = s => { for (let i = 0; i < s * 60; i++) l.tick(1 / 60); return l; }; l.P = l.S.parts; return l; };
const series = (l, s, f) => { const r = []; for (let i = 0; i < s * 60; i++) { l.tick(1 / 60); r.push(f()); } return r; };
const T = {
  'M1-A01': l => { l.go(0.2); t('M1-A01', '30 mA', near(l.P.m.val, 0.03), l.P.m.val); l.P.b.o.n = 3; l.go(0.1); t('M1-A01', '45 mA', near(l.P.m.val, 0.045), l.P.m.val); l.S.toggleWire(1, false); l.go(0.1); t('M1-A01', 'fil retiré', Math.abs(l.P.m.val) < 1e-6, l.P.m.val); },
  'M1-A02': l => { l.go(0.1); t('M1-A02', 'boucle', near(l.P.l.i.i, 0.0045), l.P.l.i.i); const e = lab('M1-A02', 2).go(0.1); t('M1-A02', 'erreur : LED éteinte', e.P.l.on < 0.02 && near(e.P.r.i.i, 0.0136), [e.P.l.on, e.P.r.i.i]); },
  'M1-A03': l => { l.go(0.1); t('M1-A03', 'ohmmètre', near(l.P.m.val, 220, 0.02), l.P.m.val); },
  'M1-A04': l => { l.go(0.1); t('M1-A04', 'V2 = 2 V', near(l.P.m2.val, 2, 0.02) && near(l.P.m1.val, 1, 0.02), [l.P.m1.val, l.P.m2.val]); },
  'M1-A05': l => { l.go(0.1); t('M1-A05', '4,5 mA', near(l.P.l.i.i, 0.0045), l.P.l.i.i); l.P.l.o.flip = 1; l.go(0.1); t('M1-A05', 'envers', l.P.l.on === 0, l.P.l.on); },
  'M1-A06': l => { l.P.r.o.r = 47; l.go(2); t('M1-A06', '47 Ω tient', !l.P.l.burnt && near(l.P.l.i.i, 0.019, 0.2), l.P.l.i.i); l.P.r.o.r = 0.5; l.go(0.1); t('M1-A06', 'fil ≈ 80-100 mA', l.P.l.i.i > 0.06, l.P.l.i.i); l.go(1.5); t('M1-A06', 'grillée', l.P.l.burnt, 0); },
  'M1-A07': l => { l.go(2.2); t('M1-A07', '63 % après τ', near(l.P.c.v, 1.9, 0.08), l.P.c.v); l.S.power = false; l.go(1); t('M1-A07', 'garde la charge', l.P.c.v > 1.8, l.P.c.v); l.P.s.down = 1; l.go(0.3); t('M1-A07', 'vidé', l.P.c.v < 0.1, l.P.c.v); },
  'M1-A08': l => { let a = 0, p = 0; for (let i = 0; i < 480; i++) { l.tick(1 / 60); const s = l.P.l1.on > l.P.l2.on ? 1 : 2; if (s !== p) { a++; p = s; } } t('M1-A08', 'alterne', a >= 8, a); },
  'M1-A09': l => { l.go(0.1); t('M1-A09', 'relâché', l.P.l.on === 0 || l.P.l.on < 0.01, l.P.l.on); l.P.s.down = 1; l.go(0.1); t('M1-A09', 'appuyé', near(l.P.l.i.i, 0.0045), l.P.l.i.i); },
  'M1-A10': l => { const s = (v, a, b) => { const k = lab('M1-A10', v); k.P.s1.o.on = a; k.P.s2.o.on = b; k.go(0.05); return k.P.l.on > 0.2 ? 1 : 0; }; t('M1-A10', 'ET', [s(0, 0, 0), s(0, 1, 0), s(0, 0, 1), s(0, 1, 1)].join('') === '0001', 0); t('M1-A10', 'OU', [s(1, 0, 0), s(1, 1, 0), s(1, 0, 1), s(1, 1, 1)].join('') === '0111', 0); },
  'M1-A11': l => { l.P.s.down = 1; l.go(0.1); t('M1-A11', 'IC ≈ 4 mA, IB ≈ 49 µA', near(l.P.l.i.i, 0.0042, 0.15) && near(Math.abs(l.P.rb.i.i), 49e-6, 0.1), [l.P.l.i.i, l.P.rb.i.i]); },
  'M1-A12': l => { l.P.t.down = 1; l.go(0.1); const a = l.P.l.i.i; const k = lab('M1-A12', 0); k.P.t.down = 1; k.go(0.1); t('M1-A12', 'Darlington ≫ seul', a > 0.006 && near(k.P.l.i.i, 0.00076, 0.15), [a, k.P.l.i.i]); },
  'M1-A13': l => { l.S.env.light = 0.8; l.go(0.1); const a = l.P.l.on; l.S.env.light = 0.1; l.go(0.1); t('M1-A13', 'noir → allumée', a < 0.15 && l.P.l.on > 0.6, [a, l.P.l.on]); },
  'M1-A14': l => { l.S.env.temp = 22; l.go(0.1); t('M1-A14', '1,40 V à 22 °C', near(l.P.m.val, 1.4, 0.02), l.P.m.val); l.S.env.temp = 37; l.go(0.1); t('M1-A14', '1,89 V à 37 °C', near(l.P.m.val, 1.89, 0.02), l.P.m.val); },
  'M1-A15': l => { l.go(0.1); const a = l.P.l.on; l.P.p1.o.x = 0.3; l.go(0.1); t('M1-A15', 'compare', a > 0.5 && l.P.l.on < 0.05, [a, l.P.l.on]); },
  'M1-A16': l => { l.S.env.light = 0.7; l.go(0.1); const a = l.P.l.on; l.S.env.light = 0.2; l.go(0.1); t('M1-A16', 'bascule', a < 0.05 && l.P.l.on > 0.5, [a, l.P.l.on]); },
  'M1-A17': l => { l.go(0.5); const a = l.P.l.on; l.P.s.down = 1; l.go(0.1); l.P.s.down = 0; let n = 0; while (l.P.u.q && n < 600) { l.tick(1 / 60); n++; } t('M1-A17', '≈ 2,4 s', a < 0.05 && near(n / 60 + 0.1, 2.43, 0.08), n / 60); },
  'M1-A18': l => { l.go(2); let n = 0, p = l.P.u.q; for (let i = 0; i < 600; i++) { l.tick(1 / 60); if (l.P.u.q !== p) { n++; p = l.P.u.q; } } t('M1-A18', '≈ 1,5 Hz', near(n / 20, 1.5, 0.12), n / 20); },
  'M1-A19': () => { [['not', '10'], ['and', '0001'], ['or', '0111'], ['xor', '0110']].forEach(([g, e], v) => { let r = ''; for (const [a, b] of v ? [[0, 0], [0, 1], [1, 0], [1, 1]] : [[0], [1]]) { const k = lab('M1-A19', v); k.P.sa.o.on = a; if (k.P.sb) k.P.sb.o.on = b; k.go(0.1); r += k.P.l.on > 0.3 ? 1 : 0; } t('M1-A19', g, r === e, r); }); },
  'M1-A20': l => { l.go(0.2); const a = l.P.l.on; l.P.s.down = 1; l.go(0.1); l.P.s.down = 0; l.go(0.5); const b = l.P.l.on; l.P.t.down = 1; l.go(0.1); l.P.t.down = 0; l.go(0.3); t('M1-A20', 'mémoire', a < 0.1 && b > 0.5 && l.P.l.on < 0.1, [a, b, l.P.l.on]); l.P.s.down = 1; l.go(0.1); l.P.s.down = 0; l.setPower(false); l.go(0.2); l.setPower(true); l.go(0.2); t('M1-A20', 'mémoire perdue', l.P.l.on < 0.1, l.P.l.on); },
  'M2-A01': l => { l.go(0.3); t('M2-A01', 'LED L', l.P.uno.led === 1, l.P.uno.led); },
  'M2-A02': l => { let m = 0, z = 9; for (let i = 0; i < 90; i++) { l.tick(1 / 60); m = Math.max(m, l.P.l.i.i); z = Math.min(z, l.P.l.i.i); } t('M2-A02', 'clignote ≈ 13 mA', near(m, 0.0125, 0.15) && z < 1e-4, [m, z]); },
  'M2-A03': l => { const on = () => l.P.l.on > 0.3; l.go(0.3); const a = on(); l.P.s.down = 1; l.go(0.2); l.P.s.down = 0; l.go(0.2); const b = on(); l.P.s.down = 1; l.go(0.2); l.P.s.down = 0; l.go(0.2); t('M2-A03', 'bascule', !a && b && !on(), [a, b, on()]); },
  'M2-A04': l => { l.P.p1.o.x = 0.5; l.go(0.5); t('M2-A04', '≈ 512', near(+l.o.out.trim().split('\n').pop(), 512, 0.03), l.o.out.slice(-9)); const a = l.P.l.i.i; l.P.p1.o.x = 1; l.go(0.3); t('M2-A04', 'PWM', near(a * 2, l.P.l.i.i, 0.06), [a, l.P.l.i.i]); },
  'M2-A05': l => { l.go(0.4); const [r, g, b] = l.P.l.rgb; t('M2-A05', 'violet', r > 0.5 && g < 0.05 && b > 0.6, [r, g, b]); },
  'M2-A06': l => { l.S.env.light = 0.8; l.go(0.4); const a = l.P.l.on; l.S.env.light = 0.2; l.go(0.4); t('M2-A06', 'veilleuse', a < 0.1 && l.P.l.on > 0.6, [a, l.P.l.on]); },
  'M2-A07': l => { l.S.env.dist = 42; l.go(0.6); t('M2-A07', '42 cm', /4[12] cm/.test(l.o.out), l.o.out); l.S.toggleWire(3, false); l.o.out = ''; l.go(0.5); t('M2-A07', 'sans Echo → 0', /^0 cm/m.test(l.o.out), l.o.out); },
  'M2-A08': l => { const f = new Set(); for (let i = 0; i < 150; i++) { l.tick(1 / 60); if (l.P.z.f) f.add(l.P.z.f); } t('M2-A08', 'gamme', f.size === 8, [...f]); },
  'M2-A09': l => { l.go(0.2); l.P.p.keys[5] = 1; l.go(0.2); t('M2-A09', 'la = 440', l.P.z.f === 440 && /La/.test(l.o.out), [l.P.z.f, l.o.out]); l.P.p.keys[5] = 0; l.go(0.2); t('M2-A09', 'silence', !l.P.z.f, l.P.z.f); },
  'M2-A10': l => { l.go(3); t('M2-A10', 'tourne', l.P.m.w > 0.6, l.P.m.w); },
  'M2-A11': l => { l.S.env.temp = 45; let on = 0, off = 0; for (let i = 0; i < 1500; i++) { l.tick(1 / 60); if (i > 300) l.P.m.w > 0.5 ? on++ : off++; } t('M2-A11', 'régule autour de 30 °C', on > 50 && off > 50 && near(l.P.t.T, 30, 0.12), [on, off, l.P.t.T]); },
  'M2-A12': l => { let lo = 999, hi = 0; for (let i = 0; i < 420; i++) { l.tick(1 / 60); hi = Math.max(hi, l.P.s.a); if (i > 250) lo = Math.min(lo, l.P.s.a); } t('M2-A12', 'balaye', hi > 170 && lo < 60, [lo, hi]); },
  'M2-A13': l => { l.go(0.3); l.P.s.down = 1; l.go(0.1); l.P.s.down = 0; l.go(22); const r = (l.P.d.pos / 256); t('M2-A13', 'secteur exact', l.P.d.pos > 6000 && Math.abs(r - Math.round(r)) < 0.01 && /Gagn/.test(l.o.out), [l.P.d.pos, l.o.out]); },
  'M2-A14': l => { l.S.env.water = 10; l.go(1.2); const a = l.o.out.trim().split('\n').pop(); t('M2-A14', '10 % + écran', near(+a, 10, 0.2) && l.P.o.src && l.P.o.src.buf.some(x => x), a); },
  'M2-A15': l => { l.S.env.force = 100; l.go(0.6); t('M2-A15', '100 g ≈ 620', near(+/(\d+)/.exec(l.o.out.trim().split('\n').pop())[1], 620, 0.08), l.o.out.slice(-30)); l.S.env.force = 500; let b = 0; for (let i = 0; i < 40; i++) { l.tick(1 / 60); b = b || l.P.z.f; } t('M2-A15', 'cloche', b === 1568, b); },
  /* les 15 activités ajoutées au module Arduino */
  'M2-A16': l => { l.go(0.6); const a = l.o.out; l.S.toggleWire(0, false); l.o.out = ''; l.go(1.2); t('M2-A16', 'fil → LOW, libre → HIGH', /Reliee a GND/.test(a) && /Libre : HIGH/.test(l.o.out.split('\n').slice(1).join('\n')) && l.P.uno.led === 0, [a, l.o.out]); },
  'M2-A17': () => { const v = [0, 1, 2, 3, 4].map(k => lab('M2-A17', k).go(0.4).P.v.val); t('M2-A17', '5 ; 3,3 ; 5 ; 2,5 ; 0 V', near(v[0], 5, 0.02) && near(v[1], 3.3, 0.02) && near(v[2], 5, 0.02) && near(v[3], 2.49, 0.03) && Math.abs(v[4]) < 0.02, v); },
  'M2-A18': l => { l.go(2.3); t('M2-A18', 'message une fois, puis les tours', (l.o.out.match(/bien recu/g) || []).length === 1 && /Tour 3/.test(l.o.out), l.o.out); },
  'M2-A19': l => { l.go(0.1); t('M2-A19', 'LED sans programme', near(l.P.l.i.i, 0.0118, 0.15), l.P.l.i.i); l.S.toggleWire(0, false); l.go(0.1); t('M2-A19', 'fil retiré', l.P.l.on < 0.01, l.P.l.on); },
  'M2-A20': l => { const f = () => [l.P.l1.on, l.P.l2.on, l.P.l3.on].map(v => v > 0.5 ? 1 : 0).join(''); l.go(1); const a = f(); l.go(2.5); const b = f(); l.go(2); t('M2-A20', 'vert, jaune, rouge', [a, b, f()].join() === '001,010,100', [a, b, f()]); },
  'M2-A21': l => { const v = series(l, 3, () => l.P.l.on); t('M2-A21', 'monte et descend', Math.max(...v) > 0.95 && Math.min(...v) < 0.05 && v.some(x => x > 0.4 && x < 0.7), [Math.max(...v), Math.min(...v)]); },
  'M2-A22': l => { const o = []; series(l, 1.4, () => { const s = l.P.b.seg.map(v => v > 0.4 ? 1 : 0), n = s.reduce((a, b) => a + b, 0); if (n === 1 && o[o.length - 1] !== s.indexOf(1)) o.push(s.indexOf(1)); else if (n > 1) o.push('trop'); }); t('M2-A22', 'une LED à la fois, dans l’ordre', o.slice(0, 8).join('') === '01234567' && !o.includes('trop'), o); },
  'M2-A23': l => { const k = n => { l.P.t.keys[n] = 1; l.go(0.1); l.P.t.keys[n] = 0; l.go(0.2); return l.P.l.on; }; l.go(0.2); const a = l.P.l.on, b = k(12), c = k(13), e = k(14); t('M2-A23', 'forte, douce, éteinte', a < 0.05 && b > 0.8 && c > 0.05 && c < b * 0.6 && e < 0.05 && /12\n24\n94/.test(l.o.out), [a, b, c, e, l.o.out]); },
  'M2-A24': l => { l.go(0.5); const a = l.P.l.on; for (let i = 0; i < 30; i++) { l.S.env.pas = -60 + i * 4; l.tick(1 / 60); } l.go(0.3); const b = l.P.l.on; l.go(3.5); t('M2-A24', 'mouvement, puis calme', a < 0.05 && b > 0.5 && l.P.l.on < 0.05 && (l.o.out.match(/passe/g) || []).length === 1, [a, b, l.P.l.on, l.o.out]); },
  'M2-A25': l => { const v = [0, 1, 0.5].map(q => { l.P.j.o.x = q; l.go(1); return l.P.s.a; }); t('M2-A25', 'le bras suit', v[0] < 4 && v[1] > 176 && near(v[2], 90, 0.04), v); },
  'M2-A26': l => { l.go(1); const a = l.P.l.on; l.go(2); t('M2-A26', 'lampe allumée, éteinte', a > 0.8 && l.P.l.on < 0.05, [a, l.P.l.on]); },
  'M2-A27': l => { l.go(3.1); const s = l.P.e.src; t('M2-A27', 'deux lignes', s && s.L[0] === 'Bonjour STEM4ALL' && /^Temps : [23] s/.test(s.L[1]) && s.feu, s && s.L); l.S.toggleWire(3, false); l.go(0.2); t('M2-A27', 'sans SCL', !l.P.e.src, 0); },
  'M2-A28': l => { l.go(2.5); t('M2-A28', '07:29:00, une ligne par seconde', /^07:29:0[01]\n07:29:0[12]\n/.test(l.o.out), l.o.out); l.S.env.mn = 790; l.o.out = ''; l.go(2); t('M2-A28', '13:10', /13:10:0/.test(l.o.out), l.o.out); },
  'M2-A29': l => { l.go(0.8); const s = l.P.e.src, a = s && s.L.slice(), b = l.P.z.f; l.S.env.mn = 450; const f = series(l, 1.2, () => l.P.z.f || 0); t('M2-A29', 'avant : silence ; 7 h 30 : sonne', a && /07:29:0/.test(a[0]) && /Reveil a 07:30/.test(a[1]) && !b && f.includes(880) && /Debout/.test(l.P.e.src.L[1]), [a, b, l.P.e.src && l.P.e.src.L]); },
  'M2-A30': l => { l.go(0.4); l.S.env.badge = 2; l.go(0.6); const a = l.P.s.a, u = l.o.out; l.S.env.badge = 0; l.go(0.3); l.S.env.badge = 1; l.go(0.8); const b = l.P.s.a; l.go(3.2); t('M2-A30', 'refusé, ouvert, refermé', a < 3 && /refuse/.test(u) && b > 80 && /4A 1B 7C 22 ouvert/.test(l.o.out) && l.P.s.a < 5, [a, b, l.P.s.a, l.o.out]); },
  'M3-A01': l => { l.go(0.2); t('M3-A01', 'bonjour', /Bonjour/.test(l.o.out) && l.P.e.led === 1, l.o.out); },
  'M3-A02': l => { l.go(0.3); const a = [l.P.l1.on > 0.3, l.P.l2.on > 0.3]; l.go(0.5); t('M3-A02', 'alterne ≈ 6 mA', a[0] !== a[1] && (l.P.l1.on > 0.3) === a[1] && near(Math.max(l.P.l1.i.i, l.P.l2.i.i), 0.0052, 0.2), a); },
  'M3-A03': l => { l.go(1); l.S.env.door = 60; l.go(9); const a = l.P.l.on; l.go(2); const b = l.P.l.on; l.S.env.door = 0; l.go(0.2); t('M3-A03', 'alarme après 10 s', a < 0.1 && b > 0.4 && l.P.l.on < 0.1, [a, b, l.P.l.on]); },
  'M3-A04': l => { l.go(1.5); let r = null; l.request('/', x => { r = x; }); l.go(0.1); t('M3-A04', 'page', r && /toggle/.test(r.body), r); l.request('/toggle', x => { r = x; }); l.go(0.1); t('M3-A04', 'bascule', r.body === 'ALLUMEE' && l.P.l.on > 0.4, r); },
  'M3-A05': l => { let a = 9999, b = 0; for (let i = 0; i < 90; i++) { l.tick(1 / 60); if (l.P.z.f) { a = Math.min(a, l.P.z.f); b = Math.max(b, l.P.z.f); } } t('M3-A05', '600-1400 Hz', a < 660 && b > 1350, [a, b]); },
  'M3-A06': l => { l.go(0.2); l.P.t.keys[0] = 1; l.go(0.1); t('M3-A06', 'do = 262', l.P.z.f === 262, l.P.z.f); },
  'M3-A07': l => { l.P.p1.o.x = 0.5; l.go(0.3); t('M3-A07', '6 LED sur 12', l.P.n.px && l.P.n.px.filter(c => c[1] > 0.1).length === 6 || l.P.n.px.filter(c => c[1] > 0.1).length === 5, l.P.n.px); },
  'M3-A08': l => { l.go(0.2); const a = l.P.l.rgb.slice(); l.P.k.keys[2] = 1; l.go(0.1); l.P.k.keys[2] = 0; l.go(0.1); t('M3-A08', 'orange → violet', a[0] > a[2] && l.P.l.rgb[2] > l.P.l.rgb[1], [a, l.P.l.rgb]); },
  'M3-A09': l => { l.S.env.light = 0.9; l.go(0.8); const a = l.P.l.on; l.S.env.light = 0.2; l.go(0.8); t('M3-A09', 'lampe', a < 0.1 && l.P.l.on > 0.15, [a, l.P.l.on]); },
  'M3-A10': l => { l.S.env.dist = 33; l.go(0.6); t('M3-A10', '33 cm + écran', /3[23]/.test(l.o.out) && l.P.o.src, l.o.out); },
  'M3-A11': l => { l.go(1.5); const a = l.P.m.w; l.go(2.6); t('M3-A11', 'avant puis arrière', a > 0.4 && l.P.m.w < -0.4, [a, l.P.m.w]); },
  'M3-A12': l => { l.go(0.5); const a = l.P.s.a; l.S.env.car = 0; l.go(1.6); const b = l.P.s.a; l.S.env.car = -5; l.go(3.6); t('M3-A12', 'barrière', a < 3 && b > 85 && l.P.s.a < 3 && /Voiture 1/.test(l.o.out) && !/Voiture 2/.test(l.o.out), [a, b, l.P.s.a, l.o.out]); },
  'M3-A13': l => { l.go(0.2); l.P.e.bt.push(...[...'on\n'].map(c => c.charCodeAt(0))); l.go(0.2); t('M3-A13', 'on', l.P.l.on > 0.4 && /LED : on/.test(l.P.e.btOut), l.P.e.btOut); },
  'M3-A14': l => { l.go(0.2); l.P.e.boot = 1; l.go(0.1); l.P.e.boot = 0; l.go(0.1); t('M3-A14', 'A → B', l.P.g.led === 1 && l.P.e.led === 0 && /Recu 1/.test(l.o.out), [l.P.g.led, l.o.out]); },
  'M3-A15': l => { l.S.env.use = 100; l.go(6); let on = 0, off = 0, mx = 0, mn = 100; for (let i = 0; i < 3600; i++) { l.tick(1 / 60); l.P.rl.on ? on++ : off++; mx = Math.max(mx, l.P.t.lv); mn = Math.min(mn, l.P.t.lv); } t('M3-A15', 'hystérésis 25-90', on && off && near(mx, 91, 0.06) && near(mn, 24, 0.12), [mn, mx, on, off]); let r; l.request('/', x => { r = x; }); l.go(0.5); t('M3-A15', 'page', r && /Reservoir/.test(r.body), r); },
  'M3-A16': l => { const k = n => { l.P.k.keys[n] = 1; l.go(0.12); l.P.k.keys[n] = 0; l.go(0.12); }; l.go(0.6); [1, 4, 7, 10, 11].forEach(k); l.go(0.4); const a = l.P.s.a; l.go(4); t('M3-A16', '2580# ouvre', a > 80 && l.P.s.a < 5, [a, l.P.s.a]); [0, 11].forEach(k); t('M3-A16', 'mauvais code', l.P.s.a < 5, 0); },
  'M3-A17': l => { l.S.env.sun = 130; l.go(4); const a = l.P.s.a; l.S.env.sun = 50; l.go(4); t('M3-A17', 'suit le soleil', Math.abs(a - 130) < 12 && Math.abs(l.P.s.a - 50) < 12, [a, l.P.s.a]); },
  'M3-A18': l => { l.go(20); t('M3-A18', 'plus proche 45 cm', /Plus proche : 4[45] cm a (4|5|6)\d deg/.test(l.o.out) && l.P.o.src, l.o.out); },
  'M3-A19': l => { l.go(3); t('M3-A19', 'origine', /Origine/.test(l.o.out) && near(l.P.ax.mm, 10, 0.1), [l.P.ax.mm, l.o.out]); l.P.k.keys[1] = 1; l.go(0.1); l.P.k.keys[1] = 0; l.go(5); t('M3-A19', 'bac 2', l.P.ax.balls[1] === 1 && near(l.P.ax.mm, 10, 0.1), [l.P.ax.balls, l.P.ax.mm]); },
  'M4-A01': l => { l.go(0.2); t('M4-A01', 'allumée', l.P.l.on > 0.5, l.P.l.on); },
  'M4-A02': l => { l.go(0.1); l.P.s.down = 1; l.go(0.1); t('M4-A02', 'suit', l.P.l.on > 0.5 && /appuye/.test(l.o.out), l.o.out); },
  'M4-A03': l => { l.go(0.5); t('M4-A03', 'PWM', /pot 4\d\d -> PWM 10\d/.test(l.o.out), l.o.out); },
  'M4-A04': l => { l.P.p1.o.x = 0.5; l.go(1); t('M4-A04', '90°', near(l.P.s.a, 90, 0.03), l.P.s.a); },
  'M4-A05': l => { const n = d => { l.S.env.dist = d; l.go(0.8); let b = 0, p = 0; for (let i = 0; i < 180; i++) { l.tick(1 / 60); const f = l.P.z.f ? 1 : 0; if (f && !p) b++; p = f; } return b; }; const far = n(90), close = n(15); t('M4-A05', 'plus vite de près', close > far * 2, [far, close]); },
  'M4-A06': l => { l.S.env.light = 0.9; l.go(0.8); const a = l.P.l.on; l.S.env.light = 0.3; l.go(0.8); t('M4-A06', 'lampe', a < 0.05 && l.P.l.on > 0.2, [a, l.P.l.on, l.o.out.slice(-60)]); },
  'M4-A07': l => { l.go(0.2); l.P.s.down = 1; l.go(0.3); const a = l.P.l.on, b = l.P.uno.led; t('M4-A07', 'Uno → Nano → Uno', a > 0.5 && b === 1, [a, b]); l.P.s.down = 0; l.go(0.3); l.S.toggleWire(5, false); l.P.s.down = 1; l.go(0.3); t('M4-A07', 'sans masse commune', l.P.l.on < 0.1, l.P.l.on); },
  'M4-A08': l => { let m = 0; for (let i = 0; i < 180; i++) { l.tick(1 / 60); m = Math.max(m, l.P.l.on); } t('M4-A08', 'ON/OFF', m > 0.2 && /recu ON/.test(l.o.out), [m, l.o.out]); l.S.toggleWire(1, false); l.go(1); l.o.out = ''; l.go(2); t('M4-A08', 'sans LV', !/recu/.test(l.o.out), l.o.out); },
  'M4-A09': l => { l.S.env.temp = 31; l.go(3); t('M4-A09', 'écran', /T = 31/.test(l.o.out) && l.P.o.src && l.P.o.src.buf.some(x => x), l.o.out); },
  'M4-A10': l => { l.S.env.temp = 30; l.go(8); t('M4-A10', 'rouge + JSON', l.P.l.rgb[0] > 0.3 && l.P.l.rgb[1] < 0.05 && /POST \{"temp":30/.test(l.o.out), [l.P.l.rgb, l.o.out]); },
  'M4-A11': l => { l.go(1.5); const a = [l.P.g.w, l.P.h.w]; l.go(1.2); t('M4-A11', 'avant puis pivot', a[0] > 0.3 && a[1] > 0.3 && l.P.g.w < 0 && l.P.h.w > 0 && /recu L/.test(l.o.out), [a, l.P.g.w, l.P.h.w, l.o.out]); }
};
const win = (id, s) => l => { let k = 0; while (!l.win && k < s * 60) { l.tick(1 / 60); k++; } t(id, 'mission réussie', l.win, [k / 60, l.W.x, l.W.y, l.W.a * 57.3, l.W.len, l.W.hits, l.o.out.slice(-60)]); return k / 60; };
Object.assign(T, {
  'M5-A01': l => { t('M5-A01', 'mauvaise pièce refusée', !l.found('n'), 0); HUB.L['M5-A01'].ask.forEach(a => t('M5-A01', a[0], l.found(a[0]), 0)); t('M5-A01', 'fini', l.win, 0); },
  'M5-A02': l => { t('M5-A02', 'mauvaise pièce refusée', !l.mount('d', HUB), 0); t('M5-A02', 'moteur jumeau accepté', l.mount('h', HUB) && l.on.has('g'), 0); ['h', 'wl', 'wr', 'ca'].forEach(p => t('M5-A02', p, l.mount(p, HUB), 0)); t('M5-A02', 'fini', l.win, 0); },
  'M5-A03': l => { ['n', 'd'].forEach(p => t('M5-A03', p, l.mount(p, HUB), 0)); t('M5-A03', 'fini', l.win, 0); },
  'M5-A04': l => { ['u', 'l', 'z', 'b'].forEach(p => t('M5-A04', p, l.mount(p, HUB), 0)); t('M5-A04', 'fini', l.win, 0); },
  'M5-A05': l => { ['bat', 's'].forEach(p => t('M5-A05', p, l.mount(p, HUB), 0)); t('M5-A05', 'fini', l.win, 0); },
  'M5-A06': l => { t('M5-A06', 'mauvaise broche refusée', !l.plug('D5'), 0); const seen = new Set(); HUB.L['M5-A06'].ask.forEach(a => { a[1].forEach(k => seen.add(k)); t('M5-A06', a[0], l.plug(a[0]), 0); }); t('M5-A06', 'tous les fils', l.win && seen.size === l.S.wires.length && l.S.wires.every(w => w.on), seen.size); l.go(1); t('M5-A06', 'interrupteur sur arrêt', !l.P.n.alive && l.P.l.on < 0.01, l.P.n.alive); l.P.s.o.on = 1; let m = 0; for (let i = 0; i < 60; i++) { l.tick(1 / 60); m = Math.max(m, l.P.l.on); } t('M5-A06', 'marche : phares', l.P.n.alive && m > 0.3, m); },
  'M5-A07': win('M5-A07', 14),
  'M5-A08': l => { win('M5-A08', 16)(l); t('M5-A08', 'ligne droite', Math.abs(l.W.x) < 0.01 && l.W.far > 0.4, [l.W.x, l.W.far]); const k = lab('M5-A08'); k.S.toggleWire(5, false); k.go(7); t('M5-A08', 'moteur gauche débranché : tourne à gauche', k.W.turn > 1, k.W.turn); },
  'M5-A09': l => { l.go(6); t('M5-A09', 'quart de tour ≈ 90°', Math.abs(l.W.turn * 57.3 - 90) < 3, l.W.turn * 57.3); win('M5-A09', 20)(l); },
  'M5-A10': win('M5-A10', 12),
  'M5-A11': l => { win('M5-A11', 20)(l); t('M5-A11', 'sans toucher', !l.W.hits, l.W.hits); const k = lab('M5-A11'); k.S.toggleWire(16, false); k.go(14); t('M5-A11', 'sans ECHO : touche le mur', k.W.hits > 0, k.W.sonar()); },
  'M5-A12': win('M5-A12', 90),
  'M5-A13': l => { l.go(0.3); t('M5-A13', 'prêt', /NOQTA PRET/.test(l.P.n.btOut), l.P.n.btOut); l.bt('F'); l.go(0.5); t('M5-A13', 'F avance', l.W.v > 0.2 && /OK F/.test(l.P.n.btOut), l.W.v); l.go(1.2); t('M5-A13', 'arrêt de sécurité', Math.abs(l.W.v) < 0.01, l.W.v);
    const W = l.W; let k = 0, last = ''; while (!l.win && k++ < 60 * 90) { if (k % 6 === 0) { const f = W.flags.find(q => !q.ok); let e = f ? Math.atan2(f.y - W.y, f.x - W.x) - W.a : 0; e = Math.atan2(Math.sin(e), Math.cos(e)); const c = e > 0.16 ? 'L' : e < -0.16 ? 'R' : 'F'; l.bt(c); last = c; } l.tick(1 / 60); } t('M5-A13', 'quatre drapeaux', l.win, [W.flags.map(f => f.ok), k / 60, last]); },
  'M5-A14': win('M5-A14', 60),
  'M5-A15': l => { l.go(10); t('M5-A15', 'roule', l.W.len > 0.5, l.W.len); }
});
/* SignoBot : la carte et ses modules, puis les trois niveaux sans la carte */
Object.assign(T, {
  'SB-01': l => { const v = series(l, 2.5, () => l.P.a.on); t('SB-01', 'clignote', Math.max(...v) > 0.6 && Math.min(...v) < 0.05, [Math.max(...v), Math.min(...v)]); l.S.toggleWire(0, false); l.go(0.2); t('SB-01', 'sans ALIM 5V la carte s’éteint', !l.P.sb.on, l.P.sb.on); },
  'SB-02': l => { let a = 0, p = 0; series(l, 2, () => { const s = l.P.b.rgb[0] > l.P.b.rgb[2] ? 1 : 2; if (s !== p) { a++; p = s; } }); t('SB-02', 'rouge et bleu alternent', a >= 8, a); },
  'SB-03': l => { l.go(1); const g = l.P.c.rgb.slice(); l.go(2.5); const y = l.P.c.rgb.slice(); l.go(1.5); const r = l.P.c.rgb.slice(); t('SB-03', 'vert, jaune, rouge', g[1] > 0.5 && g[0] < 0.05 && y[2] > 0.5 && y[1] < 0.05 && r[0] > 0.5 && r[2] < 0.05, [g, y, r]); },
  'SB-04': l => { l.go(0.4); const a = l.P.d.rgb.slice(); l.go(2.8); const w = l.P.d.rgb.slice(); t('SB-04', 'rouge puis jaune', a[0] > 0.5 && a[1] < 0.05 && w[0] > 0.5 && w[1] > 0.5 && w[2] < 0.05, [a, w]); },
  'SB-05': l => { l.go(0.2); const a = l.P.a.on; l.P.j1.down = 1; l.go(0.2); t('SB-05', 'le bouton allume la LED', a < 0.05 && l.P.a.on > 0.5, [a, l.P.a.on]); },
  'SB-06': l => { const f = new Set(); series(l, 3, () => { if (l.P.nb.f) f.add(l.P.nb.f); }); t('SB-06', 'gamme de 8 notes', f.size === 8, [...f]); },
  'SB-07': l => { l.go(0.5); const z = l.P.g.seg.map(v => v > 0.5 ? 1 : 0).join(''); l.go(1); const u = l.P.g.seg.map(v => v > 0.5 ? 1 : 0).join(''); t('SB-07', '0 puis 1', z === '11111100' && u === '01100000', [z, u]); },
  'SB-08': l => { l.S.env.light = 0.9; l.go(0.6); const a = l.P.a.on; l.S.env.light = 0.03; l.go(0.6); t('SB-08', 'noir → LED allumée', a < 0.05 && l.P.a.on > 0.5, [a, l.P.a.on]); },
  'SB-09': l => { l.S.env.dist = 25; let b = 0; series(l, 1.5, () => { if (l.P.nb.f) b++; }); l.S.env.dist = 6; l.go(1); const v = l.P.nv.on; l.S.env.dist = 60; l.go(1); t('SB-09', 'bips, puis vibreur près', b > 0 && v > 0.5 && l.P.nv.on < 0.05, [b, v, l.P.nv.on]); },
  'SB-10': l => { l.P.ix.o.x = 0.05; l.go(0.5); const a = l.P.b.rgb.slice(); l.P.ix.o.x = 0.95; l.go(0.5); const c = l.P.b.rgb.slice(); l.P.ix.o.x = 0.5; l.P.isw.down = 1; l.go(0.5); const e = l.P.b.rgb.slice(); t('SB-10', 'gauche rouge, droite bleu, appui les deux', a[0] > 0.5 && a[2] < 0.05 && c[2] > 0.5 && c[0] < 0.05 && e[0] > 0.5 && e[2] > 0.5, [a, c, e]); },
  'SB-11': l => { l.P.ix.o.x = 1; l.go(1.2); const a = l.P.o1.a; l.P.ix.o.x = 0; l.go(1.2); t('SB-11', 'le servo suit le joystick', a > 160 && l.P.o1.a < 20, [a, l.P.o1.a]); },
  'SB-12': l => { l.go(1); const a = [l.P.m1.w, l.P.m2.w]; l.go(1.5); const b = [l.P.m1.w, l.P.m2.w]; t('SB-12', 'avance puis tourne', a[0] > 0.3 && a[1] > 0.3 && b[0] > 0.3 && b[1] < -0.3, [a, b]); },
  'SB-13': l => { l.go(1); const px = l.P.h.src ? [...l.P.h.src.buf].some(v => v) : false; t('SB-13', 'écran et moniteur', px && /24\.00 C/.test(l.o.out), l.o.out); },
  'SB-14': l => { l.go(0.2); l.bt('On\n'); l.go(0.5); const a = l.P.a.on; l.bt('Off\n'); l.go(0.5); t('SB-14', 'On puis Off', a > 0.5 && l.P.a.on < 0.05, [a, l.P.a.on]); },
  'SB-15': l => { l.S.env.dist = 45; l.go(0.8); const a = [l.P.m1.w, l.P.m2.w]; l.S.env.dist = 8; l.go(0.4); const b = [l.P.m1.w, l.P.m2.w]; t('SB-15', 'avance, puis recule devant l’obstacle', a[0] > 0.3 && a[1] > 0.3 && b[0] < -0.2 && b[1] < -0.2, [a, b]); },
  'SB-16': l => { l.go(1); const a = [l.P.l1.on, l.P.l2.on, l.P.l3.on]; l.go(2.5); const b = [l.P.l1.on, l.P.l2.on, l.P.l3.on]; t('SB-16', 'vert puis jaune', a[2] > 0.5 && a[0] < 0.05 && b[1] > 0.5 && b[2] < 0.05, [a, b]); },
  'SB-17': l => { const s = d => { l.S.env.dist = d; l.go(0.8); return [l.P.l1.on, l.P.l2.on, l.P.l3.on].map(v => v > 0.4 ? 1 : 0).join(''); }; const r = [s(45), s(20), s(5)]; t('SB-17', 'vert, jaune, rouge', r.join() === '001,010,100', r); },
  'SB-18': l => { l.go(0.3); const a = [l.P.l1.on, l.P.sv.a]; l.P.b.down = 1; l.go(0.3); l.P.b.down = 0; l.go(1); t('SB-18', 'la barrière se lève', a[0] > 0.5 && a[1] < 5 && l.P.sv.a > 80 && l.P.l3.on > 0.5, [a, l.P.sv.a, l.P.l3.on]); }
});
const t0 = Date.now(), K = require(d('js/blocs.js'));
/* module Arduino : chaque activité une seule fois, et jamais avant ce dont elle a besoin */
{ const o = HUB.order.filter(i => i.startsWith('M2')), p = k => o.indexOf('M2-A' + k), need = [['02', '19'], ['20', '02'], ['21', '02'], ['05', '21'], ['22', '20'], ['09', '03'], ['09', '08'], ['04', '21'], ['23', '21'], ['12', '21'], ['25', '12'], ['25', '04'], ['10', '21'], ['06', '04'], ['11', '10'], ['11', '06'], ['13', '03'], ['24', '03'], ['15', '06'], ['15', '08'], ['15', '12'], ['29', '27'], ['29', '28'], ['29', '08'], ['30', '12'], ['14', '04']]; t('M2', 'ordre complet', o.length === 30 && new Set(o).size === 30 && HUB.order.indexOf(o[0]) === HUB.order.filter(i => i.startsWith('M1')).length, o); need.forEach(([a, b]) => t('M2', `A${a} après A${b}`, p(a) > p(b), o)); }
const check = id => {
  try {
    const L = HUB.L[id]; t(id, 'fiche', !!F[id], 0); t(id, 'test écrit', !!T[id], 0);
    (L.q || []).forEach((q, k) => t(id, 'quiz ' + k, q[3] < q[2].length && q[0] && q[1], q)); t(id, 'arabe', L.a && L.a.t && L.a.i && L.a.l.length > 2, 0);
    const l = lab(id); (L.flow || []).forEach(f => t(id, 'déroulement ' + f[1], F[id].c[0].c.includes(f[0]), f[0])); if (l.error) t(id, 'programme', false, l.error);
    if (L.m) t(id, 'calculs', L.m(l.S, l.v).every(x => x[0] && x[1] !== undefined && !/NaN|undefined/.test(x.join())), L.m(l.S, l.v));
    T[id](l);
  } catch (e) { ko++; console.log('ERREUR', id, e.message, (e.stack || '').split('\n')[1]); }
};
HUB.order.forEach(check); const ok1 = ok; let ok2 = 0;
/* blocs : chaque programme devient des blocs, redevient du code, et doit passer les mêmes vérifications */
let np = 0; for (const id of HUB.order) { if (!F[id].c.some(c => !c.py)) continue; const keep = F[id].c, fl = HUB.L[id].flow; F[id] = Object.assign({}, F[id], { c: keep.map(c => { if (c.py) return c; np++; const a = K.toCode(K.toBlocks(c.c)).code; t(id, 'aller-retour stable', K.toCode(K.toBlocks(a)).code === a, a); return Object.assign({}, c, { c: a }); }) }); HUB.L[id].flow = null; check(id); HUB.L[id].flow = fl; F[id] = Object.assign({}, F[id], { c: keep }); }
ok2 = ok;
/* atelier libre : chaque composant se branche tout seul et répond à ses blocs */
const LB = require(d('js/libre.js')), N = v => ({ shadow: { type: 'l_num', fields: { V: String(v) } } }), PN = v => ({ shadow: { type: 'l_pin', fields: { V: v } } }), Q = (type, fields, inputs) => ({ type, fields, inputs }), ch = a => { for (let i = a.length - 2; i >= 0; i--) a[i].next = { block: a[i + 1] }; return { block: a[0] }; };
const free = (cs, f) => { const pr = { n: 'Essai', p: [] }; cs.forEach(c => { if (!LB.add(pr.p, c)) throw new Error('pas de broche pour ' + c); }); const b = pr.p.map(q => q.b), st = { blocks: { blocks: [Q('p_loop', null, { DO: ch(f(...b)) })] } }, code = K.toCode(st).code; HUB.L['P-t'] = LB.build(pr, HUB); F['P-t'] = { t: 'Essai', c: [{ c: code }] }; t('atelier', cs + ' stable', K.toCode(K.toBlocks(code)).code === code, code); const l = lab('P-t'); if (l.error) t('atelier', cs + ' programme', false, [l.error, code]); return l; };
const wait = Q('t_wait', null, { T: N(50) }), say = v => Q('m_println', null, { V: { block: v } }), W8 = () => JSON.parse(JSON.stringify(wait));
try {
  let l = free(['led'], a => [Q('io_dw', null, { P: PN(a[0]), V: { shadow: Q('l_lvl', { V: 'HIGH' }) } }), W8()]).go(0.4); t('atelier', 'LED', l.P.c0.on > 0.5, l.P.c0.on);
  l = free(['led', 'btn'], (a, b) => [Q('c_ife', null, { C: { block: Q('io_dr', null, { P: PN(b[0]) }) }, DO: ch([Q('io_dw', null, { P: PN(a[0]), V: { shadow: Q('l_lvl', { V: 'HIGH' }) } })]), EL: ch([Q('io_dw', null, { P: PN(a[0]), V: { shadow: Q('l_lvl', { V: 'LOW' }) } })]) }), W8()]).go(0.4); const off = l.P.c0.on; l.P.c1.down = 1; l.go(0.4); t('atelier', 'bouton → LED', off < 0.1 && l.P.c0.on > 0.5, [off, l.P.c0.on]);
  l = free(['rgb'], a => [Q('io_aw', null, { P: PN(a[0]), V: N(255) }), Q('io_aw', null, { P: PN(a[2]), V: N(255) }), W8()]).go(0.4); t('atelier', 'RVB violet', l.P.c0.rgb[0] > 0.5 && l.P.c0.rgb[1] < 0.1 && l.P.c0.rgb[2] > 0.5, l.P.c0.rgb);
  l = free(['buz'], a => [Q('s_tone2', null, { P: PN(a[0]), F: { shadow: Q('s_note', { V: '440' }) } }), W8()]).go(0.4); t('atelier', 'buzzer la', l.P.c0.f === 440, l.P.c0.f);
  l = free(['srv'], a => [Q('sv_to', { P: a[0] }, { A: N(120) }), W8()]).go(1.2); t('atelier', 'servo 120°', near(l.P.c0.a, 120, 0.03), l.P.c0.a);
  l = free(['mot'], a => [Q('io_aw', null, { P: PN(a[1]), V: N(255) }), W8()]).go(1.5); t('atelier', 'moteur en arrière', l.P.c0m.w < -0.5, l.P.c0m.w);
  l = free(['son'], a => [say(Q('x_dist', { A: a[0], B: a[1] })), W8()]).go(1); t('atelier', 'distance 40 cm', /(39|40)\n/.test(l.o.out), l.o.out);
  l = free(['dht'], a => [say(Q('x_temp', { P: a[0] })), W8()]).go(1); t('atelier', 'DHT 22 °C', /22\.00/.test(l.o.out), l.o.out);
  for (const [c, re] of [['pot', /51\d/], ['ldr', /\d{3}/], ['sol', /\d{3}/]]) { l = free([c], a => [say(Q('io_ar', null, { P: PN(a[0]) })), W8()]).go(0.6); t('atelier', c, re.test(l.o.out), l.o.out); }
  l = free(['ecr'], () => [Q('e_show', { L: '2' }, { V: { shadow: Q('l_str', { V: 'Salam' }) } }), W8()]).go(1); const px = l.P.c0.src ? [...l.P.c0.src.buf] : []; t('atelier', 'écran, ligne 2', px.slice(0, 128 * 16).every(v => !v) && px.slice(128 * 16, 128 * 32).some(v => v), px.length);
  l = free(['led', 'rgb', 'btn', 'buz', 'srv', 'son', 'dht', 'pot', 'ldr', 'sol', 'ecr'], a => [Q('io_dw', null, { P: PN(a[0]), V: { shadow: Q('l_lvl', { V: 'HIGH' }) } }), W8()]).go(0.5); const bs = Object.values(LB.build({ n: '', p: [] }, HUB)); t('atelier', 'onze composants ensemble', l.P.c0.on > 0.4 && bs.length > 5, l.P.c0.on);
  const u = []; ['led', 'rgb', 'btn', 'buz', 'srv', 'son', 'dht', 'pot', 'ldr', 'sol', 'ecr'].forEach(c => LB.add(u, c)); const all = u.flatMap(q => q.b); t('atelier', 'une broche par signal', new Set(all).size === all.length, all);
  const cl = LB.clean({ n: 'x'.repeat(99), p: [{ c: 'led', b: ['9'] }, { c: 'led', b: ['99'] }, { c: 'zzz', b: [] }, null] }); t('atelier', 'projet reçu vérifié', cl.p.length === 1 && cl.n.length === 60, cl);
  for (const m of ['M2-A02', 'M5-A15']) { HUB.L['P-t'] = LB.build({ n: 'Copie', p: [], m }, HUB); F['P-t'] = { c: [{ c: K.VIERGE }] }; const z = lab('P-t').go(0.5); t('atelier', 'montage de ' + m, !z.error && !z.win, z.error); }
} catch (e) { ko++; console.log('ERREUR atelier', e.message, (e.stack || '').split('\n')[1]); }
/* départ « à compléter » : il se compile, et sa boucle ne contient pas la correction */
for (const id of HUB.order) F[id].c.forEach((c, k) => { if (c.py) return; const s = K.skeleton(c.c, ['À toi']), q = K.toCode(K.toBlocks(s)).code, l = lab(id, undefined, F[id].c.map((x, i) => i === k ? s : x.c)); t(id, 'à compléter', !l.error && /void loop\(\) \{\s*\/\/ À toi\s*\}/.test(q), [l.error, s.slice(-120)]); });
const ok3 = ok, nf = require('./test-pieces.js')(t, d, HUB), ok4 = ok, nm = require('./test-montages.js')(t, d, HUB, F);
console.log(`${ok1} vérifications avec le code d’origine, ${ok2 - ok1} avec le code refait par les blocs (${np} programmes), ${ok3 - ok2} pour l’atelier libre et les départs, ${ok4 - ok3} pour les ${nf} fiches de composants, ${ok - ok4} pour les ${nm} montages sur plaque d’essai`);
console.log(`${HUB.order.length} leçons · ${ok} vérifications réussies · ${ko} échecs · ${Date.now() - t0} ms`);
process.exit(ko ? 1 : 0);

/* Hub STEM4ALL · moteur de simulation électrique · by TunBraille · Project STEM4ALL
   Le circuit est calculé à partir des fils réellement branchés dans la scène 3D :
   analyse nodale + Newton (LED, transistors), condensateurs en Euler implicite.
   Aucun lien avec l'affichage : ce fichier tourne aussi dans Node (tests). */
(function (root) {
'use strict';
const VT = 0.02585, OFF = 1e9, RW = 0.02;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

/* courant dans une diode + résistance série, pour une tension v donnée → [i, di/dv] */
function diode(v, is, nvt, rs) {
  if (v < -5 * nvt) return [-is + v * 1e-12, 1e-12];
  let i = v > 25 * nvt ? Math.max(1e-12, (v - nvt * Math.log(1e-3 / is)) / rs) : is * (Math.exp(v / nvt) - 1);
  if (!(i > 0)) i = v <= 0 ? i : 1e-12;
  if (v > 0) {
    i = Math.min(i, v / rs);
    for (let k = 0; k < 30; k++) {          // nvt·ln(i/is + 1) + i·rs = v
      const f = nvt * Math.log(i / is + 1) + i * rs - v, d = nvt / (i + is) + rs;
      let n = i - f / d; if (n <= 0) n = i / 10;
      if (Math.abs(n - i) <= 1e-9 * (i + 1e-12)) { i = n; break; }
      i = n;
    }
  }
  return [i, 1 / (nvt / (i + is) + rs)];
}

/* résolution d'un système linéaire dense (pivot partiel) */
function solve(A, b, n) {
  for (let c = 0; c < n; c++) {
    let p = c, m = Math.abs(A[c * n + c]);
    for (let r = c + 1; r < n; r++) { const a = Math.abs(A[r * n + c]); if (a > m) { m = a; p = r; } }
    if (m < 1e-18) { A[c * n + c] = 1; b[c] = 0; continue; }
    if (p !== c) { for (let k = c; k < n; k++) { const t = A[c * n + k]; A[c * n + k] = A[p * n + k]; A[p * n + k] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
    for (let r = c + 1; r < n; r++) {
      const f = A[r * n + c] / A[c * n + c]; if (!f) continue;
      for (let k = c + 1; k < n; k++) A[r * n + k] -= f * A[c * n + k];
      b[r] -= f * b[c];
    }
  }
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r * n + k] * b[k]; b[r] = s / A[r * n + r]; }
}

/* ------------------------------------------------------------------ modèles des composants
   t : bornes · el(p, S) : éléments électriques · tick(p, S, dt) : état (chaleur, angle, mémoire…)
   Éléments : R résistance, V source + résistance série, D diode, Q transistor NPN, C condensateur, P broche PWM */
const LED_V = { red: 2.0, yellow: 2.1, green: 2.2, orange: 2.05, blue: 2.75, white: 2.8 };
const ledIs = (vf, nvt) => 4.5e-3 / (Math.exp(vf / nvt) - 1);
const D_LED = (a, b, color, id) => ({ k: 'D', a, b, is: ledIs(LED_V[color] - 0.04, 2 * VT), nvt: 2 * VT, rs: 9, id });
const M = {};
const def = (name, o) => { o.name = name; M[name] = o; };
const R = (a, b, r, id) => ({ k: 'R', a, b, r, id });
const V = (a, b, v, rs, id) => ({ k: 'V', a, b, v, rs, id });

def('battery', { t: ['+', '-'], el: (p, S) => [S.power ? V('+', '-', p.o.v || 1.5 * p.o.n, 0.4, 'i') : R('+', '-', OFF, 'i')] });
def('res', { t: ['a', 'b'], el: p => [R('a', 'b', p.o.r, 'i')] });
def('wirelink', { t: ['a', 'b'], el: p => [R('a', 'b', p.o.r || 0.05, 'i')] });
def('led', {
  t: ['a', 'k'],
  el: p => p.burnt ? [R('a', 'k', OFF, 'i')] : [p.o.flip ? D_LED('k', 'a', p.o.c, 'i') : D_LED('a', 'k', p.o.c, 'i')],
  tick(p, S, dt) { p.heat = clamp((p.heat || 0) + ((p.i.i || 0) > 0.045 ? dt : -dt), 0, 1); if (p.heat >= 1) p.burnt = true; p.on = p.burnt ? 0 : clamp(Math.sqrt(Math.max(0, p.i.i || 0) / 0.009), 0, 1.25); }
});
def('rgb', {
  t: ['r', 'g', 'b', 'k'],
  el: () => [D_LED('r', 'k', 'red', 'r'), D_LED('g', 'k', 'green', 'g'), D_LED('b', 'k', 'blue', 'b')],
  /* la teinte garde le rapport des trois PWM */ tick(p) { const n = p.o.low ? 0.0052 : 0.0125, a = [p.i.r, p.i.g * (p.o.low ? 1.2 : 1.08), p.i.b * (p.o.low ? 2.4 : 1.36)].map(x => clamp(Math.max(0, x || 0) / n, 0, 1)), m = Math.max(...a); p.rgb = a.map(x => m > 1e-3 ? x * Math.sqrt(m) / m : 0); }
});
def('cap', { t: ['a', 'b'], init: p => { p.v = 0; }, el: p => [{ k: 'C', a: 'a', b: 'b', c: p.o.c, id: 'i' }] });
def('button', { t: ['a', 'b'], el: p => [R('a', 'b', p.down ? 0.05 : OFF, 'i')], press: 1 });
/* interrupteur à glissière : trois pattes ; la troisième ne sert pas ici */
def('switch', { t: ['a', 'b', 'n'], el: p => [R('a', 'b', p.o.on ? 0.05 : OFF, 'i')] });
def('spdt', { t: ['hi', 'out', 'lo'], el: p => [R('hi', 'out', p.o.on ? 0.05 : OFF), R('out', 'lo', p.o.on ? OFF : 0.05)] });
def('pot', { t: ['a', 'w', 'b'], el: p => { const r = p.o.r || 1e4; return [R('a', 'w', 20 + r * (1 - p.o.x)), R('w', 'b', 20 + r * p.o.x)]; } });
def('ldr', { t: ['a', 'b'], el: (p, S) => [R('a', 'b', p.R = ldrR(lightFor(p, S)), 'i')] });
def('ntc', { t: ['a', 'b'], el: (p, S) => [R('a', 'b', p.R = 1e4 * Math.exp(3950 * (1 / (S.env.temp + 273.15) - 1 / 298.15)), 'i')] });
def('fsr', { t: ['a', 'b'], el: (p, S) => [R('a', 'b', p.R = S.env.force < 1 ? 1.2e6 : 12200 * Math.pow(50 / S.env.force, 0.85), 'i')] });
def('touch', { t: ['a', 'b'], el: p => [R('a', 'b', p.down ? 1e6 : OFF, 'i')], press: 1 });
def('npn', { t: ['c', 'b', 'e'], el: p => [{ k: 'Q', c: 'c', b: 'b', e: 'e', beta: p.o.beta || 200, id: 'c' }], tick(p) { p.on = clamp((p.i.c || 0) / 0.003, 0, 1); } });
def('meter', {
  t: ['+', '-'],
  el: p => p.o.m === 'A' ? [R('+', '-', 0.05, 'i')] : p.o.m === 'ohm' ? [V('+', '-', 0.2, 1000, 'i')] : [R('+', '-', 1e7, 'i')],
  tick(p, S) { const v = S.v(p.id, '+') - S.v(p.id, '-'); p.val = p.o.m === 'A' ? p.i.i : p.o.m === 'ohm' ? (v > 0.1995 ? Infinity : 1000 * v / (0.2 - v)) : v; }
});
def('motor', { t: ['+', '-'], el: () => [R('+', '-', 22, 'i')], tick(p, S, dt) { const w = (S.v(p.id, '+') - S.v(p.id, '-')) / 5; p.w = (p.w || 0) + (w - (p.w || 0)) * Math.min(1, dt * (p.o.lag || 5)); if (Math.abs(p.w) < 0.004) p.w = 0; p.ang = (p.ang || 0) + p.w * dt * (p.o.rate || 16); } });

/* plaque d'essai : chaque borne est une pince (colonne ou rail) */
def('bread', { t: ['p', 'n', 'c8', 'c12', 'c13'], el: () => [] });

/* circuits intégrés : la sortie est recalculée à partir du pas précédent */
const outSrc = (p, pin, gnd) => V(pin, gnd, p.out[pin] || 0, 60);
def('opamp', {
  t: ['out', 'in-', 'in+', 'gnd', 'vcc'], init: p => { p.out = { out: 0 }; },
  el: p => [outSrc(p, 'out', 'gnd'), R('in+', 'gnd', 1e9), R('in-', 'gnd', 1e9)],
  tick(p, S) { const g = S.v(p.id, 'gnd'), vcc = S.v(p.id, 'vcc') - g; p.out.out = vcc < 1.6 ? 0 : clamp(vcc / 2 + (S.v(p.id, 'in+') - S.v(p.id, 'in-')) * 1e5, 0, vcc); }
});
def('t555', {
  t: ['gnd', 'trig', 'out', 'rst', 'thr', 'dis', 'vcc'], init: p => { p.out = { out: 0 }; p.q = false; },
  el: p => [outSrc(p, 'out', 'gnd'), R('dis', 'gnd', p.q ? OFF : 12), R('trig', 'gnd', 1e9), R('thr', 'gnd', 1e9)],
  tick(p, S) {
    const v = t => S.v(p.id, t) - S.v(p.id, 'gnd'), vcc = v('vcc');
    if (vcc < 1.8 || v('rst') < 0.7) p.q = false;
    else if (v('trig') < vcc / 3) p.q = true;
    else if (v('thr') > vcc * 2 / 3) p.q = false;
    p.out.out = p.q && vcc >= 1.8 ? vcc : 0;
  }
});
const GATES = { not: a => !a, and: (a, b) => a && b, or: (a, b) => a || b, xor: (a, b) => a !== b, nand: (a, b) => !(a && b) };
def('gate', {
  t: ['vcc', 'gnd', '1A', '1B', '1Y'], init: p => { p.out = { '1Y': 0 }; },
  el: p => [outSrc(p, '1Y', 'gnd'), R('1A', 'gnd', 1e7), R('1B', 'gnd', 1e7)],
  tick(p, S) { const v = t => S.v(p.id, t) - S.v(p.id, 'gnd'), c = v('vcc'); p.out['1Y'] = c > 1.8 && GATES[p.o.g](v('1A') > c / 2, v('1B') > c / 2) ? c : 0; }
});
def('latch', {
  t: ['vcc', 'gnd', '1A', '1B', '1Y', '2A', '2B', '2Y'], init: p => { p.out = { '1Y': 0, '2Y': 3 }; },
  el: p => [outSrc(p, '1Y', 'gnd'), outSrc(p, '2Y', 'gnd'), R('1A', 'gnd', 1e7), R('1B', 'gnd', 1e7), R('2A', 'gnd', 1e7), R('2B', 'gnd', 1e7)],
  tick(p, S) {
    const v = t => S.v(p.id, t) - S.v(p.id, 'gnd'), c = v('vcc'), h = t => v(t) > c / 2;
    if (c < 1.8) { p.out['1Y'] = p.out['2Y'] = 0; p.off = true; return; }
    if (p.off) { p.off = false; p.out['1Y'] = 0; p.out['2Y'] = c; return; }      // à la mise sous tension : Q = 0
    const y1 = h('1A') && h('1B') ? 0 : c, y2 = h('2A') && h('2B') ? 0 : c, o1 = p.out['1Y'] > 1 ? c : 0, o2 = p.out['2Y'] > 1 ? c : 0;
    p.out['2Y'] = y2; if (!(y1 !== o1 && y2 !== o2 && y1 === y2)) p.out['1Y'] = y1;
  }
});

/* modules : ils ne fonctionnent que si leur alimentation est vraiment branchée */
const load = (a, b, r) => R(a, b, r || 2000, 'pw');
const pw = (p, S, a = 'vcc', b = 'gnd', min = 2.7) => S.v(p.id, a) - S.v(p.id, b) > min;
def('sonar', { t: ['vcc', 'trig', 'echo', 'gnd'], el: () => [load('vcc', 'gnd')], init(p, S) { if (p.o.servo) p.read = () => { const a = S.parts[p.o.servo].a; return S.env.objs.reduce((d, o) => Math.abs(o.a - a) < o.w ? Math.min(d, o.d) : d, 999); }; }, tick(p, S) { p.ok = pw(p, S); } });
def('buzzer', { t: ['+', '-'], el: () => [R('+', '-', 1500, 'i')], tick(p, S) { const m = S.pinAt(p.id, '+'); const t = m && m.mcu.tones[m.pin]; p.f = t && S.sameNet(p.id, '-', m.mcu.id, 'GND') ? t.f : 0; } });
def('servo', {
  t: ['gnd', 'vcc', 'sig'], init: p => { p.a = p.o.a0 || 0; },
  el: () => [load('vcc', 'gnd', 500)],
  tick(p, S, dt) { const m = S.pinAt(p.id, 'sig'); if (m && pw(p, S, 'vcc', 'gnd', 2.7)) { const t = m.mcu.servos[m.pin]; if (t !== undefined) p.a += clamp(t - p.a, -520 * dt, 520 * dt); } }
});
def('oled', {
  t: ['gnd', 'vcc', 'scl', 'sda'], el: () => [load('vcc', 'gnd', 1500)],
  tick(p, S) { const a = S.pinAt(p.id, 'sda'), b = S.pinAt(p.id, 'scl'); const m = a && b && a.mcu === b.mcu ? a.mcu : null; const i2c = m && (m.i2c || m.B.i2c); p.src = m && pw(p, S) && i2c[0] === a.pin && i2c[1] === b.pin ? m.screen : null; }
});
def('tmp36', {           // le ventilateur refroidit le capteur : la température se régule
  t: ['vcc', 'out', 'gnd'], init: (p, S) => { p.T = S.env.temp; },
  el: p => [load('vcc', 'gnd', 1e5), V('out', 'gnd', p.ok ? 0.5 + p.T * 0.01 : 0, 100)],
  tick(p, S, dt) { p.ok = pw(p, S); const f = p.o.fan && S.parts[p.o.fan] ? clamp(S.parts[p.o.fan].w || 0, 0, 1) * 0.75 : 0, goal = S.env.temp * (1 - f) + 22 * f; p.T += (goal - p.T) * Math.min(1, dt * 0.5); }
});
def('soil', { t: ['gnd', 'vcc', 'out'], el: (p, S) => [load('vcc', 'gnd', 1000), V('out', 'gnd', p.ok ? (520 - 2.6 * S.env.water) / 1023 * 5 : 0, 1000)], tick(p, S) { p.ok = pw(p, S); } });
def('uln', { t: ['in1', 'in2', 'in3', 'in4', '+', '-'], el: () => [load('+', '-', 200)], tick(p, S, dt) { stepTick(p, S, ['in1', 'in2', 'in3', 'in4'], pw(p, S, '+', '-', 4)); } });
def('a4988', { t: ['step', 'dir', 'vdd', 'gnd', 'vmot', '1a', '1b', '2a', '2b'], el: () => [load('vdd', 'gnd'), load('vmot', 'gnd', 100)], tick(p, S) { stepTick(p, S, ['step', 'dir'], pw(p, S, 'vdd', 'gnd', 2.7) && pw(p, S, 'vmot', 'gnd', 8)); } });
function stepTick(p, S, ts, ok) {
  const m = S.pinAt(p.id, ts[0]); if (!m) return;
  const pins = ts.map(t => { const q = S.pinAt(p.id, t); return q && q.mcu === m.mcu ? q.pin : -1; });
  const st = m.mcu.steppers.find(s => s.pins.length === pins.length && s.pins.every(x => pins.includes(x)));
  if (!st) return;
  if (p.last === undefined || p.st !== st) { p.st = st; p.last = st.abs; }
  if (ok) p.pos = (p.pos || 0) + st.abs - p.last; p.last = st.abs; p.spd = st.v;
}
def('psu12', { t: ['+', '-'], el: (p, S) => [V('+', '-', S.power ? 12 : 0, 0.2, 'i')] });
def('ring', { t: ['5v', 'gnd', 'din'], el: () => [load('5v', 'gnd', 300)], tick(p, S) { const m = S.pinAt(p.id, 'din'); p.px = m && pw(p, S, '5v', 'gnd', 3) ? m.mcu.neo[m.pin] : null; } });
def('ldrmod', {
  t: ['vcc', 'gnd', 'out'],
  el: (p, S) => { const r = ldrR(lightFor(p, S)); return p.o.inv ? [R('vcc', 'out', 1e4), R('out', 'gnd', r)] : [R('vcc', 'out', r), R('out', 'gnd', 1e4)]; }
});
/* suiveur solaire : chaque capteur perd de la lumière quand le soleil passe de l'autre côté de la cloison */
function lightFor(p, S) { if (!p.o.side) return S.env.light; const sv = S.parts[p.o.servo]; const d = (S.env.sun - (sv ? sv.a : 90)) * p.o.side; return clamp(0.74 + clamp(d, -35, 35) * 0.006 - Math.abs(d) * 0.001, 0.2, 0.95); }
function ldrR(x) { return Math.pow(10, 6 - 3 * clamp(x, 0, 1)); }
def('potmod', { t: ['vcc', 'gnd', 'out'], el: p => [R('vcc', 'out', 20 + 1e4 * (1 - p.o.x)), R('out', 'gnd', 20 + 1e4 * p.o.x)] });
def('btnmod', { t: ['vcc', 'gnd', 'out'], el: p => [R('vcc', 'out', p.down ? 1 : OFF), R('out', 'gnd', 1e4)], press: 1 });
def('ledmod', { t: ['sig', 'gnd'], init: p => { p.o.c = p.o.c || 'red'; }, el: p => [{ ...D_LED('sig', 'gnd', p.o.c, 'i'), rs: 220 }], tick(p) { p.on = clamp(Math.sqrt(Math.max(0, p.i.i || 0) / 0.009), 0, 1.25); } });
/* afficheur 7 segments à cathode commune : une LED (et sa résistance) par segment */
const SEG = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
def('seg7', { t: [...SEG, 'com'], el: () => SEG.map(s => ({ ...D_LED(s, 'com', 'red', s), rs: 330 })), tick(p) { p.seg = SEG.map(s => clamp(Math.sqrt(Math.max(0, p.i[s] || 0) / 0.006), 0, 1)); } });
/* SignoBoard : la carte ne porte pas de microcontrôleur ; ALIM 5V et GND alimentent ses modules (LED ON) */
def('signoboard', { t: ['5v', 'gnd'], el: () => [load('5v', 'gnd', 2500)], tick(p, S) { p.on = pw(p, S, '5v', 'gnd', 4); } });
def('rgbmod', { t: ['r', 'g', 'b', 'gnd'], el: () => ['r', 'g', 'b'].map((c, k) => ({ ...D_LED(c, 'gnd', ['red', 'green', 'blue'][k], c), rs: 150 })), tick(p) { p.rgb = ['r', 'g', 'b'].map(c => clamp(Math.sqrt(Math.max(0, p.i[c] || 0) / 0.004), 0, 1)); } });
def('keys', { t: ['gnd', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7'], init: p => { p.keys = {}; }, el: p => [...Array(p.o.n || 8)].map((_, i) => R('k' + i, 'gnd', p.keys[i] ? 1 : OFF)), press: 8 });
def('pads', { t: ['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7'], init: p => { p.keys = {}; }, el: () => [], press: 8 });
def('keypad', { t: ['c1', 'c2', 'c3', 'r1', 'r2', 'r3', 'r4'], init: p => { p.keys = {}; }, el: p => Object.keys(p.keys).filter(k => p.keys[k]).map(k => R('r' + (1 + (k / 3 | 0)), 'c' + (1 + k % 3), 5)), press: 12 });
def('reed', { t: ['a', 'b'], el: (p, S) => [R('a', 'b', S.env.door < 12 ? 0.1 : OFF, 'i')] });
def('laser', { t: ['vcc', 'gnd', 'out'], el: p => [load('vcc', 'gnd'), V('out', 'gnd', p.ok && !p.cut ? 3.2 : 0, 200)], tick(p, S) { p.ok = pw(p, S); p.cut = Math.abs(S.env.car) < 1.45; } });
const bridge = (p, S, ins, sup, vl) => { const g = S.v(p.id, 'gnd'), vm = S.v(p.id, sup) - g; return ins.map(t => clamp((S.v(p.id, t) - g) / vl, 0, 1) * Math.max(0, vm - 0.3)); };
def('l9110', { t: ['ia', 'ib', 'vcc', 'gnd', 'ma', 'mb'], init: p => { p.o1 = p.o2 = 0; }, el: p => [R('ia', 'gnd', 1e5), R('ib', 'gnd', 1e5), V('ma', 'gnd', p.o1, 1), V('mb', 'gnd', p.o2, 1)], tick(p, S) { [p.o1, p.o2] = bridge(p, S, ['ia', 'ib'], 'vcc', 3.3); } });
def('l9110d', {            // les deux ponts en H du rover : A = gauche, B = droite
  t: ['vcc', 'gnd', 'aia', 'aib', 'bia', 'bib', 'ma1', 'ma2', 'mb1', 'mb2'], init: p => { p.o4 = [0, 0, 0, 0]; },
  el: p => [load('vcc', 'gnd', 3000), ...['aia', 'aib', 'bia', 'bib'].map(t => R(t, 'gnd', 1e5)), ...['ma1', 'ma2', 'mb1', 'mb2'].map((t, i) => V(t, 'gnd', p.o4[i], 1))],
  tick(p, S) { p.o4 = bridge(p, S, ['aia', 'aib', 'bia', 'bib'], 'vcc', 5); }
});
def('bt', { t: ['vcc', 'gnd', 'tx', 'rx'], el: () => [load('vcc', 'gnd', 200)], tick(p, S) { p.ok = pw(p, S); } });
def('l298', {
  t: ['12v', 'gnd', '5v', 'ena', 'in1', 'in2', 'in3', 'in4', 'enb', 'out1', 'out2', 'out3', 'out4'], init: p => { p.o4 = [0, 0, 0, 0]; },
  el: p => [load('12v', 'gnd', 1000), load('5v', 'gnd', 1000), ...['ena', 'in1', 'in2', 'in3', 'in4', 'enb'].map(t => R(t, 'gnd', 1e5)), ...p.o4.map((v, i) => V('out' + (i + 1), 'gnd', v, 2))],
  tick(p, S) { const g = S.v(p.id, 'gnd'), h = t => clamp((S.v(p.id, t) - g) / 5, 0, 1), vm = S.v(p.id, '5v') - g > 4 ? Math.max(0, S.v(p.id, '12v') - g - 1) : 0; p.o4 = [1, 2, 3, 4].map(i => vm * (h('in' + i) > 0.5 ? 1 : 0) * h(i < 3 ? 'ena' : 'enb')); }
});
def('relay', { t: ['vcc', 'gnd', 'in', 'com', 'no', 'nc'], el: p => [load('vcc', 'gnd', 400), R('in', 'gnd', 5000), R('com', 'no', p.on ? 0.05 : OFF), R('com', 'nc', p.on ? OFF : 0.05)], tick(p, S) { p.on = pw(p, S, 'vcc', 'gnd', 4) && S.v(p.id, 'in') - S.v(p.id, 'gnd') > 1.8; } });
/* réservoir et sa pompe 12 V : elle ne tourne que si le courant passe vraiment par le relais */
def('tank', { t: ['+', '-'], init: p => { p.lv = 45; }, el: () => [R('+', '-', 24, 'i')], tick(p, S, dt) { p.fill = Math.abs(p.i.i || 0) > 0.3; p.lv = clamp(p.lv + (p.fill ? 11 : 0) * dt - S.env.use * 0.09 * dt, 0, 100); S.env.dist = 150 - 1.2 * p.lv; } });
def('dht', { t: ['vcc', 'data', 'gnd'], el: () => [load('vcc', 'gnd', 5000)], tick(p, S) { p.ok = pw(p, S); } });
def('shifter', { t: ['hv', 'hv1', 'hv2', 'gnd', 'lv', 'lv1', 'lv2'], el: () => [load('hv', 'gnd', 1e4), load('lv', 'gnd', 1e4)], tick(p, S) { p.ok = pw(p, S, 'hv', 'gnd', 4.2) && pw(p, S, 'lv', 'gnd', 2.7); } });
def('magnet', { t: ['vcc', 'gnd', 'sig'], el: () => [load('vcc', 'gnd', 2000), R('sig', 'gnd', 1e4)], tick(p, S) { p.on = pw(p, S) && S.v(p.id, 'sig') - S.v(p.id, 'gnd') > 1.8; } });
def('axis', {           // axe linéaire : position issue du pilote pas à pas, si les quatre fils des bobines sont branchés
  t: ['end', 'gnd', '1a', '1b', '2a', '2b'], init: p => { p.mm = 26; p.balls = [0, 0, 0]; p.carry = false; },
  el: p => [R('end', 'gnd', p.mm <= 0.05 ? 1 : OFF)],
  tick(p, S) {
    const d = S.parts[p.o.drv], mg = S.parts[p.o.mag] || {}, pos = d && d.pos || 0;      // pendant le montage, le pilote peut manquer
    if (p.p0 === undefined || !d || !['1a', '1b', '2a', '2b'].every(t => S.sameNet(p.id, t, d.id, t))) p.p0 = pos;
    p.mm = clamp(p.mm + (pos - p.p0) / 25, 0, 108); p.p0 = pos;
    if (mg.on && !p.carry && Math.abs(p.mm - 10) < 2) p.carry = true;
    if (!mg.on && p.carry) { p.carry = false; const b = [44, 74, 104].findIndex(x => Math.abs(x - p.mm) < 4); if (b >= 0) p.balls[b] = Math.min(6, p.balls[b] + 1); }
  }
});
['phone', 'sun', 'deco'].forEach(n => def(n, { t: [], el: () => [] }));
/* ------------------------------------------------------------ pièces des activités sur plaque d'essai */
def('diode', { t: ['a', 'k'], el: () => [{ k: 'D', a: 'a', b: 'k', is: 1e-9, nvt: 1.8 * VT, rs: 0.1, id: 'i' }] });
def('lampe', { t: ['+', '-'], el: () => [R('+', '-', 45, 'i')], tick(p) { const g = clamp(Math.abs(p.i.i || 0) / 0.19, 0, 1.1); p.on = (p.on || 0) + (g - (p.on || 0)) * 0.35; } });
/* joystick : deux potentiomètres et un bouton vers GND */
def('joy', { t: ['gnd', 'vcc', 'x', 'y', 'sw'], init: p => { p.o.x = p.o.x === undefined ? 0.5 : p.o.x; p.o.y = p.o.y === undefined ? 0.5 : p.o.y; }, el: p => [R('vcc', 'x', 20 + 1e4 * (1 - p.o.x)), R('x', 'gnd', 20 + 1e4 * p.o.x), R('vcc', 'y', 20 + 1e4 * (1 - p.o.y)), R('y', 'gnd', 20 + 1e4 * p.o.y), R('sw', 'gnd', p.down ? 1 : OFF)], press: 1 });
/* détecteur de mouvement : sa sortie reste haute trois secondes après le dernier mouvement */
def('pir', { t: ['vcc', 'out', 'gnd'], el: p => [load('vcc', 'gnd', 1e5), V('out', 'gnd', p.on ? 3.3 : 0, 1000)], tick(p, S, dt) { const x = S.env.pas, v = Math.abs(x - (p.x0 === undefined ? x : p.x0)) / Math.max(dt, 1e-3); p.x0 = x; if (v > 4 && Math.abs(x) < 90) p.vu = S.t; p.on = pw(p, S, 'vcc', 'gnd', 4.4) && p.vu !== undefined && S.t - p.vu < 3; } });
/* récepteur infrarouge : la télécommande dépose le code de la touche */
def('ir', { t: ['out', 'gnd', 'vcc'], init: p => { p.keys = {}; p.file = []; }, el: () => [load('vcc', 'gnd', 5000), R('vcc', 'out', 3e4)], tick(p, S) { p.ok = pw(p, S); const k = Object.keys(p.keys).find(q => p.keys[q]); if (k !== p.der) { if (k !== undefined && p.ok) { p.file.push(TELE[k]); p.vu = S.t; } p.der = k; } }, press: 21 });
/* lecteur de badges : 3,3 V obligatoire ; S.env.badge = 0 rien, 1 le bon, 2 un autre */
def('rfid', { t: ['sda', 'sck', 'mosi', 'miso', 'gnd', 'rst', 'vcc'], el: () => [load('vcc', 'gnd', 300)], tick(p, S) { const v = S.v(p.id, 'vcc') - S.v(p.id, 'gnd'); p.ok = v > 2.7 && v < 3.7; p.trop = v > 4; if (S.env.badge !== p.b0) { p.b0 = S.env.badge; p.neuf = S.env.badge ? 1 : 0; } } });
/* écran 2 lignes et horloge : modules I2C, sur SDA et SCL */
const i2cOn = (p, S, min = 4.4) => { const a = S.pinAt(p.id, 'sda'), b = S.pinAt(p.id, 'scl'), m = a && b && a.mcu === b.mcu ? a.mcu : null, i = m && (m.i2c || m.B.i2c); return m && pw(p, S, 'vcc', 'gnd', min) && i[0] === a.pin && i[1] === b.pin ? m : null; };
def('lcd', { t: ['gnd', 'vcc', 'sda', 'scl'], el: () => [load('vcc', 'gnd', 250)], tick(p, S) { const m = i2cOn(p, S); p.src = m && m.lcd ? m.lcd : null; p.ok = pw(p, S, 'vcc', 'gnd', 4.4); } });
def('rtc', { t: ['gnd', 'vcc', 'sda', 'scl'], init: (p, S) => { p.base = S.env.mn * 60; p.mn = S.env.mn; }, el: () => [load('vcc', 'gnd', 5000)], tick(p, S) { if (S.env.mn !== p.mn) { p.base = S.env.mn * 60 - S.t; p.mn = S.env.mn; } p.ok = !!i2cOn(p, S, 2.7); p.s = ((p.base + S.t) % 86400 + 86400) % 86400; } });
/* 74HC595 : les bits entrent un par un, le verrou les montre ensemble */
const Q8 = ['qa', 'qb', 'qc', 'qd', 'qe', 'qf', 'qg', 'qh'], BARRE = ['q0', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7'];
def('ic595', { t: ['qb', 'qc', 'qd', 'qe', 'qf', 'qg', 'qh', 'gnd', 'q7s', 'mr', 'sh', 'st', 'oe', 'ds', 'qa', 'vcc'], init: p => { p.reg = 0; p.sortie = 0; }, el: p => [load('vcc', 'gnd', 1e5), ...['mr', 'sh', 'st', 'oe', 'ds'].map(t => R(t, 'gnd', 1e6)), ...Q8.map((t, i) => p.vis ? V(t, 'gnd', p.sortie >> i & 1 ? p.vis : 0, 40) : R(t, 'gnd', OFF))], tick(p, S) { const g = S.v(p.id, 'gnd'), v = S.v(p.id, 'vcc') - g; p.ok = v > 2; p.vis = p.ok && S.v(p.id, 'oe') - g < v / 2 ? v : 0; if (p.ok && S.v(p.id, 'mr') - g < v / 2) p.reg = 0; } });
def('bar8', { t: [...BARRE, 'gnd'], el: () => BARRE.map(s => ({ ...D_LED(s, 'gnd', 'red', s), rs: 470 })), tick(p) { p.seg = BARRE.map(s => clamp(Math.sqrt(Math.max(0, p.i[s] || 0) / 0.006), 0, 1)); } });
/* code de chaque touche de la petite télécommande (norme NEC) */
const TELE = [69, 70, 71, 68, 64, 67, 7, 21, 9, 22, 25, 13, 12, 24, 94, 8, 28, 90, 66, 82, 74];
/* plaque d'essai d'un montage : ses bornes sont les colonnes et les rails vraiment utilisés (plaque.js) */
def('bb', { t: null, el: () => [] });

/* ------------------------------------------------------------------ cartes programmables */
const rng = (a, b, f) => Array.from({ length: b - a + 1 }, (_, i) => f(a + i));
const BOARDS = {
  uno: { v: 5, adc: 1023, led: 13, uart: { Serial: [1, 0] }, i2c: [18, 19], pwm: [3, 5, 6, 9, 10, 11], A0: 14 },
  nano: { v: 5, adc: 1023, led: 13, uart: { Serial: [1, 0] }, i2c: [18, 19], pwm: [3, 5, 6, 9, 10, 11], A0: 14 },
  mega: { v: 5, adc: 1023, led: 13, uart: { Serial: [1, 0], Serial1: [18, 19] }, i2c: [20, 21], pwm: rng(2, 13, x => x), A0: 54 },
  esp32: { v: 3.3, adc: 4095, led: 2, uart: { Serial: [1, 3], Serial2: [17, 16] }, i2c: [21, 22], pwm: null },
  nodemcu: { v: 3.3, adc: 1023, led: 2, uart: { Serial: [1, 3] }, i2c: [4, 5], pwm: null },
  bluepill: { v: 3.3, adc: 4095, led: 313, uart: { Serial: [109, 110] }, i2c: [207, 206], pwm: null },
  pico: { v: 3.3, adc: 4095, led: 25, uart: {}, i2c: [4, 5], pwm: null },
  rpi: { v: 3.3, adc: 0, led: -1, uart: { Serial: [14, 15] }, i2c: [2, 3], pwm: null }
};
const NODE_D = { D0: 16, D1: 5, D2: 4, D3: 0, D4: 2, D5: 14, D6: 12, D7: 13, D8: 15 };
/* nom imprimé sur la carte → numéro de broche du programme (null = alimentation) */
function pinNum(type, t) {
  if (/^(5V\d?|3V3\d?|GND\d?|VIN|VBUS|VSYS|VB|RST\d?|IOREF|AREF|REF|NC|EN|R|RUN|RSV\d?|CLK|CMD|SD\d)$/.test(t)) return null;
  const B = BOARDS[type]; if (type === 'uno' && (t === 'SDA' || t === 'SCL')) return B.i2c[t === 'SDA' ? 0 : 1];      // les mêmes que A4 et A5
  if (type === 'nodemcu') return NODE_D[t] !== undefined ? NODE_D[t] : t;
  if (type === 'bluepill') { const m = /^P([ABC])(\d+)$/.exec(t); return m ? ' ABC'.indexOf(m[1]) * 100 + +m[2] : t; }      // PA0 → 100, PB9 → 209
  if (/^A\d+$/.test(t)) return B.A0 + +t.slice(1);
  const m = /(\d+)$/.exec(t); return m ? +m[1] : t;
}
Object.keys(BOARDS).forEach(type => def(type, {
  mcu: true, t: null,
  init(p) { p.B = BOARDS[type]; p.type2 = type; p.noise = 0.5; resetMcu(p); },
  el(p, S) {
    /* carte sur batterie (rover) : elle ne vit que si VIN est vraiment alimentée */
    const B = p.B, e = [], bat = p.o.bat, on = S.power && (!bat || !!p.vin);
    e.push(V('5V', 'GND', on ? 5 : 0, 0.15, 'u5'), V('3V3', 'GND', on ? 3.3 : 0, 0.15, 'u3'));
    for (const t of p.terms) {
      if (/^(GND|3V3|5V)\d$/.test(t)) { e.push(R(t, t.slice(0, -1), 0.01)); continue; }
      if (t === 'VIN' && bat) { e.push(R(t, 'GND', 250)); continue; }
      if (t === 'VIN' || t === 'VBUS') { e.push(R(t, '5V', 0.01)); continue; }
      const n = pinNum(type, t); if (n === null) continue;
      const s = p.pins[n] || {};
      if (!on) { e.push(R(t, 'GND', 1e7)); continue; }
      if (p.tones[n] && s.mode !== 'in') e.push({ k: 'P', a: t, b: 'GND', v: B.v, duty: 0.5, rs: 25, id: 'p' + t });
      else if (s.mode === 'out') e.push({ k: 'P', a: t, b: 'GND', v: B.v, duty: s.duty || 0, rs: 25, id: 'p' + t });
      else if (s.mode === 'up') e.push(R(t, B.v === 5 ? '5V' : '3V3', 3e4));
      else e.push(V(t, 'GND', p.noise * B.v, 1e7));        // entrée « en l'air » : elle capte du bruit
    }
    return e;
  },
  tick(p, S) {
    for (const n in p.tones) if (p.tones[n].until && p.now > p.tones[n].until) delete p.tones[n];
    const L = p.pins[p.B.led] || {}; if (S.t - (p.nt || 0) > 0.07) { p.nt = S.t; p.noise = Math.random(); } if (p.o.bat) p.vin = p.terms.includes('VIN') && S.v(p.id, 'VIN') - S.v(p.id, 'GND') > 4.8; p.alive = S.power && (!p.o.bat || p.vin); p.led = L.mode === 'out' && p.alive ? (p.type2 === 'bluepill' ? 1 - L.duty : L.duty) : 0;
    p.hot = null;
    if (p.B.v < 4) for (const t of p.terms) if (pinNum(type, t) !== null && S.v(p.id, t) - S.v(p.id, 'GND') > 3.7) p.hot = t;
  }
}));
function resetMcu(p) { p.pins = {}; p.tones = {}; p.servos = {}; p.steppers = []; p.neo = {}; p.screen = null; p.lcd = null; p.i2c = null; p.act = {}; p.rx = {}; p.now = 0; p.http = []; p.bt = []; p.led = 0; }

/* ------------------------------------------------------------------ circuit */
class Sim {
  /* parts : { id: [type, pos, options, …] } · wires : [[ 'a.x', 'b.y', couleur ], …] */
  constructor(parts, wires, env, fond) {
    this.parts = {}; this.power = true; this.t = 0; this.msgs = [];
    this.env = Object.assign({ light: 0.65, temp: 22, dist: 40, force: 0, water: 45, door: 0, car: 6, sun: 60, hum: 55, use: 40, pas: -100, badge: 0, mn: 449, objs: [] }, env);
    this.wires = wires.map((w, k) => ({ k, a: w[0], b: w[1], c: w[2], on: true, i: 0 }));
    for (const id in parts) {
      const [type, , o] = parts[id], m = M[type];
      if (!m) throw new Error('composant inconnu : ' + type);
      const p = this.parts[id] = { id, type, m, o: Object.assign({}, o), i: {} };
      p.terms = m.t ? m.t.slice() : m.mcu ? ['5V', '3V3', 'GND'] : [];
    }
    for (const w of this.wires) for (const e of [w.a, w.b]) {
      const [id, t] = this.split(e), p = this.parts[id];
      if (!p) throw new Error('fil vers un composant absent : ' + e);
      if (!p.terms.includes(t)) { if (p.m.t) throw new Error('borne absente : ' + e); p.terms.push(t); }
    }
    /* plaque d'essai : une patte et la colonne où elle est piquée ne font qu'un seul nœud (calcul bien plus court) */
    const m = {}, pere = x => { while (m[x] !== undefined) x = m[x]; return x; }; if (fond) for (const w of this.wires) if (w.c === '-') { const a = pere(w.a), b = pere(w.b); if (a !== b) m[a] = b; }
    this.idx = {}; let n = 0; const num = {};
    for (const id in this.parts) for (const t of this.parts[id].terms) { const k = pere(id + '.' + t); this.idx[id + '.' + t] = num[k] === undefined ? num[k] = n++ : num[k]; }
    this.n = n; this.x = new Float64Array(n); this.avg = new Float64Array(n);
    for (const id in this.parts) { const p = this.parts[id]; if (p.m.init) p.m.init(p, this); }
    const src = Object.values(this.parts).find(p => p.terms.includes('GND') || p.terms.includes('-'));
    this.ref = src ? this.idx[src.id + (src.terms.includes('GND') ? '.GND' : '.-')] : 0;
    this.nets();
  }
  split(e) { const k = e.indexOf('.'); return [e.slice(0, k), e.slice(k + 1)]; }
  v(id, t) { const k = this.idx[id + '.' + t]; return k === undefined ? 0 : this.avg[k]; }
  at(e) { const k = this.idx[e]; return k === undefined ? 0 : this.avg[k] - this.avg[this.ref]; }
  toggleWire(k, on) { const w = this.wires[k]; w.on = on === undefined ? !w.on : on; this.nets(); }
  /* ensembles de bornes reliées par des fils branchés */
  nets() {
    const f = Array.from({ length: this.n }, (_, i) => i), r = i => { while (f[i] !== i) i = f[i] = f[f[i]]; return i; };
    for (const w of this.wires) if (w.on) f[r(this.idx[w.a])] = r(this.idx[w.b]);
    for (const id in this.parts) { const p = this.parts[id]; if (p.m.mcu) for (const t of p.terms) { if (/^(GND|3V3|5V)\d$/.test(t)) f[r(this.idx[id + '.' + t])] = r(this.idx[id + '.' + t.slice(0, -1)]); const j = p.type === 'uno' && { SDA: 'A4', SCL: 'A5' }[t]; if (j && p.terms.includes(j)) f[r(this.idx[id + '.' + t])] = r(this.idx[id + '.' + j]); } }
    this.net = f.map((_, i) => r(i));
  }
  sameNet(a, ta, b, tb) { return this.net[this.idx[a + '.' + ta]] === this.net[this.idx[b + '.' + tb]]; }
  /* broche de carte reliée à la borne d'un module */
  pinAt(id, t) {
    const net = this.net[this.idx[id + '.' + t]];
    for (const k in this.parts) { const p = this.parts[k]; if (!p.m.mcu) continue; for (const u of p.terms) { if (this.net[this.idx[k + '.' + u]] !== net) continue; const n = pinNum(p.type, u); if (n !== null) return { mcu: p, pin: n, t: u }; } }
    return null;
  }
  termOf(mcu, pin) { return mcu.terms.find(t => pinNum(mcu.type, t) === pin); }
  /* volts lus par une broche, ou null si rien n'y est branché */
  pinV(mcu, pin) { const t = this.termOf(mcu, pin); return t === undefined ? null : this.v(mcu.id, t) - this.v(mcu.id, 'GND'); }
  /* module d'un type donné dont la borne t est reliée à cette broche */
  modOn(mcu, pin, type, t) { for (const id in this.parts) { const p = this.parts[id]; if (p.type !== type) continue; const q = this.pinAt(id, t); if (q && q.mcu === mcu && q.pin === pin) return p; } return null; }
  /* suit une liaison série : broche TX → carte qui écoute (à travers un convertisseur de niveau alimenté) */
  listener(mcu, tx) {
    const t = this.termOf(mcu, tx); if (t === undefined) return null;
    const seen = new Set([this.net[this.idx[mcu.id + '.' + t]]]);
    for (const id in this.parts) { const p = this.parts[id]; if (p.type === 'shifter' && p.ok) [['hv1', 'lv1'], ['hv2', 'lv2']].forEach(([a, b]) => { const A = this.net[this.idx[id + '.' + a]], B = this.net[this.idx[id + '.' + b]]; if (seen.has(A)) seen.add(B); else if (seen.has(B)) seen.add(A); }); }
    for (const id in this.parts) {
      const p = this.parts[id]; if (!p.m.mcu || p === mcu || !this.sameNet(id, 'GND', mcu.id, 'GND')) continue;
      for (const u in p.B.uart) { const rt = this.termOf(p, p.B.uart[u][1]); if (rt !== undefined && seen.has(this.net[this.idx[id + '.' + rt]])) return { mcu: p, port: u }; }
    }
    return null;
  }

  step(dt) {
    this.t += dt;
    const n = this.n, els = [], lev = new Set([0]);
    for (const id in this.parts) {
      const p = this.parts[id]; p.acc = {};
      for (const e of p.m.el(p, this)) { e.p = p; e.A = this.idx[id + '.' + (e.a || e.c)]; e.B = this.idx[id + '.' + (e.b && e.k !== 'Q' ? e.b : e.e)]; if (e.k === 'Q') e.Bs = this.idx[id + '.' + e.b]; if (e.k === 'P' && e.duty > 0 && e.duty < 1) lev.add(e.duty); els.push(e); }
    }
    const L = [...lev].sort((a, b) => a - b); this.avg.fill(0);
    for (const w of this.wires) w.i = 0;
    for (let s = 0; s < L.length; s++) {           // une phase par niveau de PWM, pondérée par sa durée
      const ph = L[s], wt = (s + 1 < L.length ? L[s + 1] : 1) - ph;
      if (wt <= 0) continue;
      const x = this.newton(els, ph, dt);
      for (let i = 0; i < n; i++) this.avg[i] += x[i] * wt;
      for (const e of els) if (e.id) e.p.acc[e.id] = (e.p.acc[e.id] || 0) + e.I * wt;
      for (const w of this.wires) if (w.on) w.i += (x[this.idx[w.a]] - x[this.idx[w.b]]) / RW * wt;
    }
    for (const e of els) if (e.k === 'C') e.p.v = this.avg[e.A] - this.avg[e.B];
    for (const id in this.parts) { const p = this.parts[id]; p.i = p.acc; if (p.m.tick) p.m.tick(p, this, dt); }
  }
  newton(els, ph, dt) {
    const n = this.n, x = this.x, G = new Float64Array(n * n), b = new Float64Array(n);
    const g2 = (A, B, g) => { G[A * n + A] += g; G[B * n + B] += g; G[A * n + B] -= g; G[B * n + A] -= g; };
    for (let it = 0; it < 80; it++) {
      G.fill(0); b.fill(0);
      for (let i = 0; i < n; i++) G[i * n + i] = 1e-12;
      G[this.ref * n + this.ref] += 1;                 // masse = 0 V
      for (let i = 0; i < n; i++) if (i !== this.ref) g2(i, this.ref, 1e-11);
      for (const w of this.wires) if (w.on) g2(this.idx[w.a], this.idx[w.b], 1 / RW);
      let nl = false;
      for (const e of els) {
        const A = e.A, B = e.B;
        if (e.k === 'R') g2(A, B, 1 / e.r);
        else if (e.k === 'V' || e.k === 'P') { const v = e.k === 'P' ? (e.duty > ph ? e.v : 0) : e.v, g = 1 / e.rs; e.vs = v; g2(A, B, g); b[A] += v * g; b[B] -= v * g; }
        else if (e.k === 'C') { const g = e.c / dt, v = e.p.v; g2(A, B, g); b[A] += g * v; b[B] -= g * v; }
        else if (e.k === 'D') { nl = true; const v = x[A] - x[B], [i, g] = diode(v, e.is, e.nvt, e.rs); g2(A, B, g + 1e-12); const q = i - g * v; b[A] -= q; b[B] += q; }
        else if (e.k === 'Q') {
          nl = true; const C = A, E = B, Bn = e.Bs, vbe = x[Bn] - x[E], vce = x[C] - x[E];
          const [ib, gb] = diode(vbe, 50e-6 / (Math.exp(0.68 / (1.2 * VT)) - 1), 1.2 * VT, 60);
          const ex = vce > 0 ? Math.exp(-vce / 0.045) : 1, sat = vce > 0 ? 1 - ex : vce / 0.045 * 0.02;
          const ic = e.beta * ib * sat, gm = e.beta * gb * sat, go = Math.max(1e-10, e.beta * Math.max(ib, 0) * (vce > 0 ? ex / 0.045 : 0.02 / 0.045));
          g2(Bn, E, gb + 1e-12); const qb = ib - gb * vbe; b[Bn] -= qb; b[E] += qb;
          G[C * n + Bn] += gm; G[C * n + E] -= gm + go; G[C * n + C] += go;
          G[E * n + Bn] -= gm; G[E * n + E] += gm + go; G[E * n + C] -= go;
          const qc = ic - gm * vbe - go * vce; b[C] -= qc; b[E] += qc; e.ic = ic;
        }
      }
      solve(G, b, n);
      let d = 0; const lim = it < 25 ? 1.2 : it < 50 ? 0.3 : 0.05;
      for (let i = 0; i < n; i++) { let q = b[i] - x[i]; const a = Math.abs(q); if (a > d) d = a; x[i] += nl ? clamp(q, -lim, lim) : q; }
      if (!nl || d < 2e-6) break;
    }
    for (const e of els) {
      const v = x[e.A] - x[e.B];
      e.I = e.k === 'R' ? v / e.r : e.k === 'V' || e.k === 'P' ? (e.vs - v) / e.rs : e.k === 'C' ? e.c / dt * (v - e.p.v) : e.k === 'D' ? diode(v, e.is, e.nvt, e.rs)[0] : e.ic;
    }
    return x;
  }
}
const api = { Sim, MODELS: M, BOARDS, pinNum, resetMcu, clamp, TELE };
if (typeof module !== 'undefined') module.exports = api; else root.HubSim = api;
})(typeof window !== 'undefined' ? window : globalThis);

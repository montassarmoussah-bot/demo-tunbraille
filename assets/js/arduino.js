/* Hub STEM4ALL · interpréteur Arduino (C++ simplifié) · by TunBraille · Project STEM4ALL
   Lit le vrai programme de l'activité, l'exécute ligne par ligne et agit sur la carte simulée (sim.js).
   Pas d'eval : le code est analysé puis transformé en fonctions. */
(function (root) {
'use strict';
const HS = typeof module !== 'undefined' ? require('./sim.js') : root.HubSim;
const clamp = HS.clamp;
class SketchError extends Error { constructor(fr, ar, line) { super(fr); this.fr = fr; this.ar = ar; this.line = line; } }
const err = (line, fr, ar) => { throw new SketchError(fr, ar, line); };

/* ------------------------------------------------------------ analyse lexicale */
function lex(src) {
  const T = []; let i = 0, line = 1; const n = src.length, defs = {};
  const esc = c => ({ n: '\n', t: '\t', r: '\r', 0: '\0' }[c] || c);
  while (i < n) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; } i += 2; continue; }
    if (c === '#') { let j = i; while (j < n && src[j] !== '\n') j++; const m = /^#\s*define\s+(\w+)\s+(.+?)\s*(\/\/.*)?$/.exec(src.slice(i, j)); if (m) defs[m[1]] = lex(m[2]).slice(0, -1); i = j; continue; }
    if (c === '"') { let s = ''; i++; while (i < n && src[i] !== '"') { if (src[i] === '\n') err(line, 'Il manque un guillemet " à la fin du texte.', 'تنقص علامة " في آخر النص.'); if (src[i] === '\\') { s += esc(src[i + 1]); i += 2; } else s += src[i++]; } i++; T.push({ k: 'str', v: s, line }); continue; }
    if (c === "'") { let v = src[i + 1]; if (v === '\\') { v = esc(src[i + 2]); i += 4; } else i += 3; T.push({ k: 'chr', v: v.charCodeAt(0), line }); continue; }
    let m;
    if ((m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d+\.\d*(?:[eE][-+]?\d+)?|\.\d+|\d+(?:[eE][-+]?\d+)?)([uUlLfF]*)/.exec(src.slice(i, i + 40)))) { T.push({ k: 'num', v: Number(m[1]), f: /[.eE]/.test(m[1]) && !/^0x/i.test(m[1]) || /f/i.test(m[2]) && !/^0x/i.test(m[1]), line }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z_]\w*/.exec(src.slice(i, i + 80)))) { i += m[0].length; if (defs[m[0]]) defs[m[0]].forEach(t => T.push({ ...t, line })); else T.push({ k: 'id', v: m[0], line }); continue; }
    m = /^(<<=|>>=|::|->|\+\+|--|&&|\|\||==|!=|<=|>=|<<|>>|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|[-+*\/%=<>!&|^~?:;,.(){}\[\]])/.exec(src.slice(i, i + 3));
    if (!m) err(line, `Caractère inattendu : ${c}`, `رمز غير متوقّع: ${c}`);
    T.push({ k: 'op', v: m[0], line }); i += m[0].length;
  }
  T.push({ k: 'end', v: '', line });
  return T;
}

/* ------------------------------------------------------------ analyse + compilation
   Chaque expression devient { t: type, f(env): valeur } ou { t, g*(env) } si elle peut attendre (delay, pulseIn…). */
const INT = new Set(['int', 'long', 'short', 'byte', 'uint8_t', 'int8_t', 'uint16_t', 'int16_t', 'uint32_t', 'int32_t', 'size_t', 'unsigned', 'word']);
const CLASSES = new Set(['Servo', 'AccelStepper', 'Adafruit_SSD1306', 'Adafruit_SH1106G', 'WebServer', 'BluetoothSerial', 'Adafruit_NeoPixel', 'Keypad', 'DHT', 'WiFiClient', 'HTTPClient', 'SoftwareSerial', 'esp_now_peer_info_t', 'esp_now_recv_info_t', 'LiquidCrystal_I2C', 'RTC_DS3231', 'DateTime', 'MFRC522']);
const isType = v => INT.has(v) || ['float', 'double', 'bool', 'boolean', 'char', 'void', 'String', 'const', 'static', 'volatile'].includes(v) || CLASSES.has(v);
const norm = t => INT.has(t) ? 'int' : t === 'double' ? 'float' : t === 'boolean' ? 'bool' : t;
const num = (t) => t === 'int' || t === 'char' || t === 'bool';

function compile(src, lib) {
  const T = lex(src); let p = 0, loopDepth = 0;
  const funcs = {}, globals = { __t: {} }; let scope = null;
  const pk = (o = 0) => T[p + o], is = v => T[p].v === v && T[p].k !== 'str' && T[p].k !== 'chr';
  const eat = v => { if (is(v)) { p++; return true; } return false; };
  const need = v => { if (!eat(v)) { const t = pk(), prev = T[p - 1] || t; if (v === ';') err(prev.line, 'Il manque un point-virgule ; à la fin de cette ligne.', 'تنقص فاصلة منقوطة ; في آخر هذا السطر.'); err(t.line, `Il manque « ${v} »${t.k === 'end' ? ' à la fin du programme' : ` avant « ${t.v} »`}.`, `ينقص «${v}»${t.k === 'end' ? ' في آخر البرنامج' : ` قبل «${t.v}»`}.`); } };
  const ident = () => { const t = pk(); if (t.k !== 'id') err(t.line, `Un nom est attendu ici, pas « ${t.v} ».`, `يجب كتابة اسم هنا، وليس «${t.v}».`); p++; return t.v; };
  const find = n => { for (let s = scope; s; s = s.up) if (n in s.v) return s.v[n]; return null; };
  const push = () => { scope = { v: {}, up: scope }; }, pop = () => { scope = scope.up; };
  let slots = 0, maxSlots = 0;
  const declare = (n, t, dim) => { const global = !scope.up; const v = global ? { g: 1, n, t, dim } : { n: slots++, t, dim }; if (slots > maxSlots) maxSlots = slots; scope.v[n] = v; return v; };
  const get = v => v.g ? (() => { const n = v.n; return () => globals[n]; })() : (() => { const n = v.n; return e => e[n]; })();
  const set = v => v.g ? (() => { const n = v.n; return (e, x) => { globals[n] = x; }; })() : (() => { const n = v.n; return (e, x) => { e[n] = x; }; })();

  /* combine des sous-expressions : version directe si possible, sinon générateur */
  const mk = (t, kids, fn) => {
    if (kids.every(k => k.f)) {
      if (kids.length === 1) { const a = kids[0].f; return { t, f: e => fn(a(e)) }; }
      if (kids.length === 2) { const a = kids[0].f, b = kids[1].f; return { t, f: e => fn(a(e), b(e)) }; }
      const fs = kids.map(k => k.f); return { t, f: e => fn(...fs.map(f => f(e))) };
    }
    return { t, g: function* (e) { const v = []; for (const k of kids) v.push(k.f ? k.f(e) : yield* k.g(e)); return fn(...v); } };
  };
  const cast = (x, t) => {
    if (x.t === t || t === 'any' || t === 'void') return x;
    if (t === 'int') return x.t === 'float' ? { ...mk('int', [x], Math.trunc) } : { ...x, t: 'int', f: x.f && (x.t === 'bool' ? e => +x.f(e) : x.f), g: x.g };
    if (t === 'float' && num(x.t)) return { ...x, t: 'float' };
    if (t === 'bool') return mk('bool', [x], v => v ? 1 : 0);
    if (t === 'char') return { ...x, t: 'char' };
    if (t === 'String') return mk('String', [x], strOf(x.t));
    return x;
  };
  const conv = (t, raw) => t === 'int' ? (raw === 'byte' || raw === 'uint8_t' ? x => Math.trunc(x) & 255 : Math.trunc) : t === 'bool' ? x => x ? 1 : 0 : x => x;

  /* ---- expressions */
  const BIN = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  function expr() { const x = assign(); while (is(',')) { p++; const y = assign(); const z = x; return mk(y.t, [z, y], (a, b) => b); } return x; }
  function assign() {
    const l = tern();
    const op = pk().v; if (pk().k !== 'op' || !/^([-+*\/%&|^]|<<|>>)?=$/.test(op)) return l;
    const line = pk().line; p++;
    if (!l.set) err(line, 'On ne peut pas donner une valeur à cet élément. Pour comparer, utilise ==.', 'لا يمكن إعطاء قيمة لهذا العنصر. للمقارنة استعمل ==.');
    if (l.konst) err(line, `« ${l.name} » est une constante (const) : sa valeur ne change pas.`, `«${l.name}» ثابت (const): قيمته لا تتغيّر.`);
    let r = assign(); if (op !== '=') r = bin(op.slice(0, -1), l, r, line);
    r = cast(r, l.t); const cv = conv(l.t, l.raw);
    return l.set(r, cv);
  }
  function tern() {
    const c = binary(0); if (!eat('?')) return c;
    const a = assign(); need(':'); const b = assign();
    const t = a.t === b.t ? a.t : (a.t === 'String' || b.t === 'String') ? 'String' : (a.t === 'float' || b.t === 'float') ? 'float' : num(a.t) && num(b.t) ? 'int' : a.t;
    if (c.f && a.f && b.f) return { t, f: e => c.f(e) ? a.f(e) : b.f(e) };
    return { t, g: function* (e) { const r = c.f ? c.f(e) : yield* c.g(e); const k = r ? a : b; return k.f ? k.f(e) : yield* k.g(e); } };
  }
  function binary(l) {
    if (l >= BIN.length) return unary();
    let a = binary(l + 1);
    while (pk().k === 'op' && BIN[l].includes(pk().v)) { const op = pk().v, line = pk().line; p++; const b = binary(l + 1); a = bin(op, a, b, line); }
    return a;
  }
  function strOf(t) { return t === 'char' ? c => c ? String.fromCharCode(c) : '' : t === 'float' ? x => (+x).toFixed(2) : t === 'bool' ? x => x ? '1' : '0' : x => String(x); }
  function bin(op, a, b, line) {
    if (op === '&&' || op === '||') {
      const and = op === '&&';
      if (a.f && b.f) return { t: 'bool', f: and ? e => a.f(e) && b.f(e) ? 1 : 0 : e => a.f(e) || b.f(e) ? 1 : 0 };
      return { t: 'bool', g: function* (e) { const x = a.f ? a.f(e) : yield* a.g(e); if (and ? !x : x) return and ? 0 : 1; return (b.f ? b.f(e) : yield* b.g(e)) ? 1 : 0; } };
    }
    if (op === '+' && (a.t === 'String' || b.t === 'String')) { const x = strOf(a.t), y = strOf(b.t); return mk('String', [a, b], (u, v) => x(u) + y(v)); }
    const fl = a.t === 'float' || b.t === 'float', t = fl ? 'float' : 'int';
    switch (op) {
      case '+': return mk(t, [a, b], (x, y) => x + y);
      case '-': return mk(t, [a, b], (x, y) => x - y);
      case '*': return mk(t, [a, b], (x, y) => x * y);
      case '/': return mk(t, [a, b], fl ? (x, y) => x / y : (x, y) => y === 0 ? 0 : Math.trunc(x / y));
      case '%': return mk('int', [a, b], (x, y) => y === 0 ? 0 : x % y);
      case '<<': return mk('int', [a, b], (x, y) => x << y); case '>>': return mk('int', [a, b], (x, y) => x >> y);
      case '&': return mk('int', [a, b], (x, y) => x & y); case '|': return mk('int', [a, b], (x, y) => x | y); case '^': return mk('int', [a, b], (x, y) => x ^ y);
      case '==': return mk('bool', [a, b], (x, y) => x === y || x == y && typeof x !== 'string' ? 1 : 0); case '!=': return mk('bool', [a, b], (x, y) => x === y || x == y && typeof x !== 'string' ? 0 : 1);
      case '<': return mk('bool', [a, b], (x, y) => x < y ? 1 : 0); case '>': return mk('bool', [a, b], (x, y) => x > y ? 1 : 0);
      case '<=': return mk('bool', [a, b], (x, y) => x <= y ? 1 : 0); case '>=': return mk('bool', [a, b], (x, y) => x >= y ? 1 : 0);
    }
    err(line, 'Opération inconnue : ' + op, 'عملية غير معروفة: ' + op);
  }
  function unary() {
    const t = pk();
    if (t.k === 'op') {
      if (eat('!')) return mk('bool', [unary()], x => x ? 0 : 1);
      if (eat('-')) { const x = unary(); return mk(x.t === 'float' ? 'float' : 'int', [x], v => -v); }
      if (eat('+')) return unary();
      if (eat('~')) return mk('int', [unary()], x => ~x);
      if (eat('&') || eat('*')) return unary();
      if (is('++') || is('--')) { const d = t.v === '++' ? 1 : -1; p++; const x = unary(); if (!x.set) err(t.line, '++ et -- s’utilisent sur une variable.', '++ و -- تُستعمل مع متغيّر.'); return x.set(mk(x.t, [x], v => v + d), v => v); }
      if (is('(') && T[p + 1].k === 'id' && isType(T[p + 1].v) && T[p + 2].v !== '(') {       // conversion (int)x
        p++; let ty = 'int'; while (pk().k === 'id') { if (!['const', 'unsigned'].includes(pk().v)) ty = pk().v; p++; } const ptr = eat('*'); need(')'); const x = unary(); return ptr ? mk('any', [x], v => Array.isArray(v) ? v : [v]) : cast(x, norm(ty));
      }
    }
    return postfix(primary());
  }
  function args() { const a = []; need('('); if (!is(')')) do a.push(assign()); while (eat(',')); need(')'); return a; }
  function postfix(x) {
    for (;;) {
      const t = pk();
      if (eat('[')) {
        const i = expr(); need(']'); const a = x, t2 = a.el || (a.t === 'String' ? 'char' : 'int');
        const r = mk(t2, [a, i], (v, k) => typeof v === 'string' ? v.charCodeAt(k) || 0 : v[k] === undefined ? 0 : v[k]);
        if (a.dim > 1) { r.dim = a.dim - 1; r.el = a.el; }
        r.set = (val, cv) => mk(t2, [a, i, val], (v, k, y) => (v[k] = cv(y))); r.raw = a.raw; r.konst = a.konst; r.name = a.name; x = r; continue;
      }
      if (eat('.') || eat('->')) {
        const line = t.line, n = ident();
        if (is('(')) {
          const a = args(), cls = x.t === 'String' || x.t === 'any' && x.name === undefined ? 'String' : x.t, m = lib.method(cls, n);
          if (!m) err(line, `La commande « .${n}() » n’existe pas dans ce simulateur.`, `الأمر «.${n}()» غير موجود في هذا المحاكي.`);
          if (m.mut) { const r = mk('String', [x, ...a], m.f), o = x; x = o.set ? o.set(r, v => v) : r; continue; }
          const ts = a.map(k => k.t);
          if (m.g) { const o = x; x = { t: m.t, g: function* (e) { const v = [o.f ? o.f(e) : yield* o.g(e)]; for (const k of a) v.push(k.f ? k.f(e) : yield* k.g(e)); return yield* m.g(...v, ts); } }; }
          else x = mk(m.t, [x, ...a], (...v) => m.f(...v, ts));
        } else { const r = mk('any', [x], o => o && o[n] !== undefined ? o[n] : 0); x = r; }
        continue;
      }
      if ((is('++') || is('--')) && x.set) { const d = t.v === '++' ? 1 : -1; p++; if (x.konst) err(t.line, `« ${x.name} » est une constante.`, `«${x.name}» ثابت.`); const o = x, s = o.set(mk(o.t, [o], v => v + d), v => v); x = mk(o.t, [s], v => v - d); continue; }
      return x;
    }
  }
  function primary() {
    const t = pk(); p++;
    if (t.k === 'num') { const v = t.v; return { t: t.f ? 'float' : 'int', f: () => v, lit: v }; }
    if (t.k === 'chr') { const v = t.v; return { t: 'char', f: () => v }; }
    if (t.k === 'str') { let s = t.v; while (pk().k === 'str') s += T[p++].v; return { t: 'String', f: () => s }; }
    if (t.v === '(') { const x = expr(); need(')'); return x; }
    if (t.v === '{') { p--; return list(); }
    if (t.k === 'id') {
      const n = t.v;
      if (n === 'true' || n === 'false') { const v = n === 'true' ? 1 : 0; return { t: 'bool', f: () => v }; }
      if (n === 'sizeof') { need('('); const x = expr(); need(')'); return { t: 'int', f: e => { const v = x.f(e); return Array.isArray(v) ? v.length * 2 : 2; } }; }
      if (eat('::')) { const m = ident(); return { t: 'int', f: () => m }; }
      if (is('(')) {
        if (n === 'DateTime') return mk('DateTime', args(), (...v) => lib.make('DateTime', v));
        if (isType(n)) { const a = args(); const c = norm(n); if (c === 'String') return a.length > 1 ? mk('String', a, (v, d) => (+v).toFixed(d)) : cast(a[0] || { t: 'String', f: () => '' }, 'String'); return cast(a[0], c); }
        const a = args(), line = t.line;
        if (lib.fn[n] && !funcs[n]) {
          const L = lib.fn[n]; if (a.length < (L.min || 0)) err(line, `Il manque une valeur entre les parenthèses de ${n}( ).`, `تنقص قيمة بين قوسي ${n}( ).`);
          const ty = L.t === 'same' ? (a.some(x => x.t === 'float') ? 'float' : 'int') : L.t;
          if (L.ints) a.forEach((x, i) => { a[i] = cast(x, 'int'); });
          const ts = a.map(x => x.t);
          if (L.g) return { t: ty, g: function* (e) { const v = []; for (const k of a) v.push(k.f ? k.f(e) : yield* k.g(e)); return yield* L.g(...v); } };
          return a.length ? mk(ty, a, (...v) => L.f(...v, ts)) : { t: ty, f: () => L.f() };
        }
        calls.push({ n, line, c: a.length });
        const F = funcs[n] || (funcs[n] = { n }); const ty = protos[n] || 'int';
        return { t: ty, g: function* (e) { const fr = new Array(F.slots); for (let i = 0; i < a.length; i++) { const k = a[i]; fr[i] = F.cv[i](k.f ? k.f(e) : yield* k.g(e)); } return yield* F.run(fr); } };
      }
      const v = find(n);
      if (v) { const r = { t: v.t, f: get(v), dim: v.dim, el: v.el, raw: v.raw, konst: v.konst, name: n }; const st = set(v); r.set = (val, cv) => val.f ? { t: v.t, f: e => { const y = cv(val.f(e)); st(e, y); return y; } } : { t: v.t, g: function* (e) { const y = cv(yield* val.g(e)); st(e, y); return y; } }; return r; }
      if (n in lib.konst) { const k = lib.konst[n]; const val = typeof k === 'function' ? k : () => k; return { t: typeof k === 'number' && !Number.isInteger(k) ? 'float' : lib.objs[n] || 'int', f: val, name: lib.objs[n] ? n : undefined }; }
      if (n in protos) { return { t: 'any', f: () => funcs[n] }; }
      err(t.line, `« ${n} » n’est pas connu. Vérifie l’orthographe et les majuscules.`, `«${n}» غير معروف. تثبّت من الكتابة ومن الأحرف الكبيرة.`);
    }
    err(t.line, t.k === 'end' ? 'Le programme s’arrête trop tôt : il manque peut-être une accolade }.' : `« ${t.v} » n’est pas attendu ici.`, t.k === 'end' ? 'البرنامج ينتهي قبل الأوان: قد تنقص الحاضنة }.' : `«${t.v}» غير متوقّع هنا.`);
  }
  function list() { need('{'); const a = []; while (!is('}')) { a.push(is('{') ? list() : assign()); if (!eat(',')) break; } need('}'); const r = a.length ? mk('any', a, (...v) => v) : { t: 'any', f: () => [] }; r.kids = a; return r; }

  /* ---- instructions : chacune est un générateur ; le moteur avance à chaque « yield » */
  const BRK = { b: 1 }, CNT = { c: 1 };
  function type() {
    let konst = false, ty = null, raw = null;
    while (pk().k === 'id' && (isType(pk().v))) { const v = pk().v; if (v === 'const') konst = true; else if (v !== 'static' && v !== 'volatile') { if (ty && !['unsigned', 'long', 'short'].includes(raw)) break; raw = v; ty = norm(v); } p++; }
    let ptr = false; while (eat('*') || eat('&')) ptr = true; if (is('const')) p++;
    return { ty: ptr && ty === 'char' ? 'String' : ty, raw, konst, ptr };
  }
  function decl() {
    const line = pk().line, b = type(), out = [];
    do {
      while (eat('*')) b.ty = b.ty === 'char' ? 'String' : b.ty;
      const n = ident(), dims = []; while (eat('[')) { dims.push(is(']') ? null : expr()); need(']'); }
      let init = null, ctor = null;
      if (is('(')) ctor = args(); else if (eat('=')) init = is('{') ? list() : assign();
      if (scope.v[n]) err(line, `« ${n} » est déjà déclaré plus haut.`, `«${n}» مُعرَّف من قبل.`);
      const cls = CLASSES.has(b.raw);
      const v = declare(n, dims.length ? 'any' : b.ty, dims.length); v.el = b.ty; v.raw = b.raw; v.konst = b.konst && !cls; const st = set(v), cv = conv(b.ty, b.raw);
      if (cls && b.raw === 'DateTime' && init) { const x = init; out.push(x.f ? function* (e) { st(e, x.f(e)); } : function* (e) { st(e, yield* x.g(e)); }); }
      else if (cls) { const a = ctor || []; const mkobj = mk('any', a.length ? a : [{ t: 'int', f: () => 0 }], (...x) => lib.make(b.raw, a.length ? x : [])); out.push(function* (e) { st(e, mkobj.f(e)); }); }
      else if (dims.length) {
        const zero = b.ty === 'String' ? '' : 0, fill = (x, d, e) => { const L = d[0] ? d[0].f(e) : x ? x.length : 0; return Array.from({ length: L }, (_, i) => d.length > 1 ? fill(x && x[i], d.slice(1), e) : x && x[i] !== undefined ? cv(x[i]) : zero); };
        out.push(function* (e) { const x = init ? init.f(e) : null; st(e, typeof x === 'string' ? x : fill(x, dims, e)); });
      } else if (init || ctor) { const x = cast(init || ctor[0], b.ty); out.push(x.f ? function* (e) { st(e, cv(x.f(e))); } : function* (e) { st(e, cv(yield* x.g(e))); }); }
      else { const z = b.ty === 'String' ? '' : 0; out.push(function* (e) { st(e, z); }); }
    } while (eat(','));
    need(';');
    return { line, run: out.length === 1 ? out[0] : function* (e) { for (const f of out) yield* f(e); } };
  }
  function stmt() {
    const t = pk(), line = t.line;
    if (is('{')) { push(); const keep = slots; p++; const b = []; while (!is('}')) { if (pk().k === 'end') err(pk().line, 'Il manque une accolade } pour fermer un bloc.', 'تنقص الحاضنة } لإغلاق كتلة.'); b.push(stmt()); } p++; pop(); slots = keep; return { line, blk: 1, run: function* (e) { for (const s of b) { if (!s.blk) yield s.line; const r = yield* s.run(e); if (r !== undefined) return r; } } }; }
    if (eat(';')) return { line, run: function* () {} };
    if (t.k === 'id') {
      if (eat('if')) { need('('); const c = expr(); need(')'); const a = stmt(), b = eat('else') ? stmt() : null; return { line, run: function* (e) { const k = (c.f ? c.f(e) : yield* c.g(e)) ? a : b; if (k) { if (!k.blk) yield k.line; return yield* k.run(e); } } }; }
      if (eat('while')) { need('('); const c = expr(); need(')'); const b = stmt(); return { line, run: function* (e) { while (c.f ? c.f(e) : yield* c.g(e)) { yield b.line; const r = yield* b.run(e); if (r === BRK) break; if (r !== undefined && r !== CNT) return r; yield line; } } }; }
      if (eat('do')) { const b = stmt(); if (!eat('while')) err(pk().line, 'Il manque while après do { }.', 'تنقص while بعد do { }.'); need('('); const c = expr(); need(')'); need(';'); return { line, run: function* (e) { do { yield b.line; const r = yield* b.run(e); if (r === BRK) break; if (r !== undefined && r !== CNT) return r; } while (c.f ? c.f(e) : yield* c.g(e)); } }; }
      if (eat('for')) {
        need('('); push(); const keep = slots; const i = is(';') ? (p++, null) : pk().k === 'id' && isType(pk().v) ? decl() : (() => { const x = expr(); need(';'); return { run: function* (e) { x.f ? x.f(e) : yield* x.g(e); } }; })();
        const c = is(';') ? null : expr(); need(';'); const u = is(')') ? null : expr(); need(')'); const b = stmt(); pop(); slots = keep;
        return { line, run: function* (e) { if (i) yield* i.run(e); while (!c || (c.f ? c.f(e) : yield* c.g(e))) { if (!b.blk) yield b.line; const r = yield* b.run(e); if (r === BRK) break; if (r !== undefined && r !== CNT) return r; if (u) u.f ? u.f(e) : yield* u.g(e); yield line; } } };
      }
      if (eat('switch')) {
        need('('); const x = expr(); need(')'); need('{'); push(); const cs = []; let cur = null;
        while (!is('}')) { if (eat('case')) { const v = expr(); need(':'); cur = { v, b: [] }; cs.push(cur); } else if (eat('default')) { need(':'); cur = { v: null, b: [] }; cs.push(cur); } else cur.b.push(stmt()); }
        p++; pop();
        return { line, run: function* (e) { const v = x.f ? x.f(e) : yield* x.g(e); let k = cs.findIndex(c => c.v && c.v.f(e) === v); if (k < 0) k = cs.findIndex(c => !c.v); if (k < 0) return; for (; k < cs.length; k++) for (const s of cs[k].b) { if (!s.blk) yield s.line; const r = yield* s.run(e); if (r === BRK) return; if (r !== undefined) return r; } } };
      }
      if (eat('break')) { need(';'); return { line, run: function* () { return BRK; } }; }
      if (eat('continue')) { need(';'); return { line, run: function* () { return CNT; } }; }
      if (eat('return')) { if (eat(';')) return { line, run: function* () { return { v: 0 }; } }; const x = cast(expr(), retT); need(';'); return { line, run: function* (e) { return { v: x.f ? x.f(e) : yield* x.g(e) }; } }; }
      if (isType(t.v) && !(T[p + 1].v === '(')) return decl();
    }
    const x = expr(); need(';');
    return { line, run: x.f ? function* (e) { x.f(e); } : function* (e) { yield* x.g(e); } };
  }

  /* ---- programme : déclarations globales et fonctions */
  const protos = {}, calls = []; let retT = 'void';
  for (let q = 0, d = 0; q < T.length; q++) {           // repère les fonctions avant de compiler
    if (T[q].k === 'op') { if (T[q].v === '{') d++; else if (T[q].v === '}') d--; }
    if (d === 0 && T[q].k === 'id' && !isType(T[q].v) && T[q + 1] && T[q + 1].v === '(' && q && (isType(T[q - 1].v) || T[q - 1].v === '*')) {
      if (CLASSES.has(T[q - 1].v)) continue;
      let k = q + 1, e = 0; do { if (T[k].v === '(' && T[k].k === 'op') e++; if (T[k].v === ')' && T[k].k === 'op') e--; k++; } while (e && k < T.length);
      if (T[k] && T[k].v === '{') protos[T[q].v] = norm(T[q - 1].v);
    }
  }
  push(); const initG = [];
  while (pk().k !== 'end') {
    if (eat(';')) continue;
    const st = p;
    if (pk().k !== 'id' || !isType(pk().v)) err(pk().line, `« ${pk().v} » n’est pas attendu ici, en dehors des fonctions.`, `«${pk().v}» غير متوقّع هنا، خارج الدوال.`);
    const b = type();
    if (pk().k === 'id' && pk().v in protos && pk(1).v === '(') {
      const n = ident(), F = funcs[n] || (funcs[n] = { n }); F.line = T[st].line; need('('); push(); slots = 0; maxSlots = 0; F.cv = [];
      if (!is(')')) do { if (is('void')) { p++; break; } const a = type(), an = ident(); let dim = 0; while (eat('[')) { if (!is(']')) expr(); need(']'); dim++; } const v = declare(an, dim || a.ptr && a.ty !== 'String' ? 'any' : a.ty, dim || (a.ptr ? 1 : 0)); v.el = a.ty; v.raw = a.raw; F.cv.push(dim || a.ptr ? x => x : conv(a.ty, a.raw)); } while (eat(','));
      need(')'); retT = b.ty; const body = stmt(); pop(); F.slots = maxSlots; F.t = b.ty;
      F.run = function* (fr) { const r = yield* body.run(fr); return r && r.v !== undefined ? r.v : 0; };
    } else { p = st; initG.push(decl()); }
  }
  for (const c of calls) { const F = funcs[c.n]; if (!F.run) err(c.line, `La fonction « ${c.n}() » n’existe pas. Vérifie l’orthographe et les majuscules.`, `الدالة «${c.n}()» غير موجودة. تثبّت من الكتابة ومن الأحرف الكبيرة.`); if (F.cv.length !== c.c) err(c.line, `« ${c.n}() » attend ${F.cv.length} valeur(s), pas ${c.c}.`, `«${c.n}()» تنتظر ${F.cv.length} قيمة، وليس ${c.c}.`); }
  for (const f of ['setup', 'loop']) if (!funcs[f]) err(1, `Il manque la fonction ${f}( ).`, `تنقص الدالة ${f}( ).`);
  return { initG, funcs, globals };
}

/* ------------------------------------------------------------ bibliothèque Arduino reliée à la carte simulée */
function library(m, S, log) {                           // m : carte, S : circuit, log : moniteur série
  const B = m.B, act = n => { m.act[n] = S.t; };
  const pin = n => m.pins[n] || (m.pins[n] = { mode: 'in', duty: 0 });
  const wait = function* (ms) { const end = m.now + Math.max(0, ms); while (m.now < end) yield { until: end }; };
  const out = (n, d) => { const q = pin(n); if (q.mode === 'up' || q.mode === 'in') { if (q.mode === 'in' && d) q.mode = 'up'; return; } q.duty = d; act(n); };
  const high = n => { const v = S.pinV(m, n); if (v === null) { const q = m.pins[n]; if (n === 0 && B === HS.BOARDS.esp32) return m.boot ? 0 : 1; return q && q.mode === 'up' ? 1 : 0; } return v > B.v * 0.5 ? 1 : 0; };
  const uart = port => {
    const pins = B.uart[port] || [1, 0], rx = () => m.rx[port] || (m.rx[port] = []);
    const send = s => { const l = S.listener(m, pins[0]); if (l) { (l.mcu.rx[l.port] || (l.mcu.rx[l.port] = [])).push(...[...s].map(c => c.charCodeAt(0))); act(pins[0]); } if (port === 'Serial') log(s, m); };
    return { send, rx };
  };
  const BASE = { x: 16, d: 10, b: 2 };
  const fmt = (v, t, d) => typeof d === 'string' && BASE[d] && typeof v === 'number' ? Math.trunc(v).toString(BASE[d]).toUpperCase() : t === 'char' ? String.fromCharCode(v) : t === 'float' || typeof v === 'number' && !Number.isInteger(v) ? (+v).toFixed(typeof d === 'number' ? d : 2) : t === 'bool' ? (v ? '1' : '0') : String(v);
  const printf = (f, a) => { let i = 0; return f.replace(/%(-?\d*)(?:\.(\d+))?l*([dufscxX%])/g, (_, w, d, c) => { if (c === '%') return '%'; const v = a[i++]; let s = c === 'f' ? (+v).toFixed(d === undefined ? 6 : +d) : c === 'c' ? String.fromCharCode(v) : c === 'x' ? Math.trunc(v).toString(16) : c === 's' ? String(v) : String(Math.trunc(v)); return s.padStart(+w || 0); }); };
  const stream = { // méthodes communes : Serial, Bluetooth…
    begin: { t: 'bool', f: () => 1 }, end: { t: 'void', f: () => 0 }, setTimeout: { t: 'void', f: () => 0 }, flush: { t: 'void', f: () => 0 },
    available: { t: 'int', f: o => o.rx().length }, read: { t: 'int', f: o => o.rx().length ? o.rx().shift() : -1 },
    print: { t: 'int', f: (o, v, ...r) => { const ts = r.pop(); o.send(v === undefined ? '' : fmt(v, ts[0], r[0])); return 1; } },
    println: { t: 'int', f: (o, ...r) => { const ts = r.pop(); o.send((r.length ? fmt(r[0], ts[0], r[1]) : '') + '\n'); return 1; } },
    printf: { t: 'int', f: (o, f, ...r) => { r.pop(); o.send(printf(f, r)); return 1; } },
    write: { t: 'int', f: (o, v) => { o.send(typeof v === 'string' ? v : String.fromCharCode(v)); return 1; } },
    readStringUntil: { t: 'String', g: function* (o, c) { let s = ''; const end = m.now + 1000; for (;;) { if (o.rx().length) { const k = o.rx().shift(); if (k === c) return s; s += String.fromCharCode(k); } else if (m.now > end) return s; else yield { until: m.now + 1 }; } } }
  };
  const str = { length: { t: 'int', f: s => s.length }, c_str: { t: 'String', f: s => s }, toInt: { t: 'int', f: s => parseInt(s, 10) || 0 }, toFloat: { t: 'float', f: s => parseFloat(s) || 0 }, indexOf: { t: 'int', f: (s, x) => s.indexOf(typeof x === 'number' ? String.fromCharCode(x) : x) }, charAt: { t: 'char', f: (s, i) => s.charCodeAt(i) || 0 }, substring: { t: 'String', f: (s, a, b) => typeof b === 'number' ? s.substring(a, b) : s.substring(a) }, startsWith: { t: 'bool', f: (s, x) => s.startsWith(x) ? 1 : 0 }, equals: { t: 'bool', f: (s, x) => s === x ? 1 : 0 }, trim: { mut: 1, f: s => s.trim() }, toUpperCase: { mut: 1, f: s => s.toUpperCase() }, toLowerCase: { mut: 1, f: s => s.toLowerCase() } };

  /* écran OLED 128 × 64 : points en mémoire, envoyés par display() */
  const FONT = 'AAAAAAAAAF8AAAAHAAcAFH8UfxQkKn8qEiMTCGRiNklWIFAACAcDAAAcIkEAAEEiHAAqHH8cKggIPggIAIBwMAAICAgICAAAYGAAIBAIBAI+UUlFPgBCf0AAcklJSUYhQUlNMxgUEn8QJ0VFRTk8SklJMUEhEQkHNklJSTZGSUkpHgAAFAAAAEA0AAAACBQiQRQUFBQUAEEiFAgCAVkJBj5BXVlOfBIREnx/SUlJNj5BQUEif0FBQT5/SUlJQX8JCQkBPkFBUXN/CAgIfwBBf0EAIEBBPwF/CBQiQX9AQEBAfwIcAn9/BAgQfz5BQUE+fwkJCQY+QVEhXn8JGSlGJklJSTIDAX8BAz9AQEA/HyBAIB8/QDhAP2MUCBRjAwR4BANhWUlNQwB/QUFBAgQIECAAQUFBfwQCAQIEQEBAQEAAAwcIACBUVHhAfyhERDg4REREKDhERCh/OFRUVBgACH4JAhikpJx4fwgEBHgARH1AACBAQD0AfxAoRAAAQX9AAHwEeAR4fAgEBHg4REREOPwYJCQYGCQkGPx8CAQECEhUVFQkBAQ/RCQ8QEAgfBwgQCAcPEAwQDxEKBAoREyQkJB8RGRUTEQACDZBAAAAdwAAAEE2CAACAQIEAg==';
  const GL = (() => { const b = typeof atob === 'function' ? atob(FONT) : Buffer.from(FONT, 'base64').toString('binary'); return c => { const k = (c - 32) * 5; return k < 0 || k + 5 > b.length ? [0, 0, 0, 0, 0] : [0, 1, 2, 3, 4].map(i => b.charCodeAt(k + i)); }; })();
  const px = (o, x, y, c = 1) => { x = Math.trunc(x); y = Math.trunc(y); if (x >= 0 && y >= 0 && x < 128 && y < 64) o.buf[y * 128 + x] = c ? 1 : 0; };
  const line = (o, a, b, c, d, k) => { a |= 0; b |= 0; c |= 0; d |= 0; const n = Math.max(Math.abs(c - a), Math.abs(d - b), 1); for (let i = 0; i <= n; i++) px(o, Math.round(a + (c - a) * i / n), Math.round(b + (d - b) * i / n), k); };
  const fill = (o, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(o, x + i, y + j, c); };
  const text = (o, s) => { for (const ch of String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')) { if (ch === '\n') { o.cx = 0; o.cy += 8 * o.sz; continue; } if (o.cx + 5 * o.sz > 128) { o.cx = 0; o.cy += 8 * o.sz; } GL(ch.charCodeAt(0)).forEach((b, i) => { for (let j = 0; j < 8; j++) if (b >> j & 1) fill(o, o.cx + i * o.sz, o.cy + j * o.sz, o.sz, o.sz, 1); }); o.cx += 6 * o.sz; } };
  const V0 = f => ({ t: 'void', f: (...a) => { f(...a); return 0; } });
  const oled = {
    begin: { t: 'bool', f: o => { o.ready = true; act(B.i2c[0]); return 1; } }, clearDisplay: V0(o => o.buf.fill(0)),
    display: V0(o => { if (o.ready) { m.screen = { buf: o.buf.slice(), v: (m.screen ? m.screen.v : 0) + 1 }; act(B.i2c[0]); act(B.i2c[1]); } }),
    setTextColor: V0(() => {}), setTextSize: V0((o, s) => { o.sz = s; }), setCursor: V0((o, x, y) => { o.cx = x; o.cy = y; }), setRotation: V0(() => {}),
    print: V0((o, v, ...r) => { const ts = r.pop(); text(o, fmt(v, ts[0], r[0])); }), println: V0((o, v, ...r) => { const ts = r.pop(); text(o, fmt(v, ts[0], r[0]) + '\n'); }), printf: V0((o, f, ...r) => { r.pop(); text(o, printf(f, r)); }),
    drawPixel: V0((o, x, y) => px(o, x, y)), drawLine: V0((o, a, b, c, d) => line(o, a, b, c, d, 1)),
    drawRect: V0((o, x, y, w, h) => { line(o, x, y, x + w - 1, y); line(o, x, y + h - 1, x + w - 1, y + h - 1); line(o, x, y, x, y + h - 1); line(o, x + w - 1, y, x + w - 1, y + h - 1); }), fillRect: V0((o, x, y, w, h, c) => fill(o, x, y, w, h, c === 0 ? 0 : 1)),
    drawCircle: V0((o, x, y, r) => { for (let a = 0; a < 360; a += 2) px(o, Math.round(x + r * Math.cos(a / 57.3)), Math.round(y + r * Math.sin(a / 57.3))); }),
    fillCircle: V0((o, x, y, r) => { x = Math.trunc(x); y = Math.trunc(y); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) px(o, x + i, y + j); })
  };
  /* moteur pas à pas : accélération, vitesse de croisière, freinage */
  const stepRun = function* (o) {
    let last = m.now; o.v = 0;
    while (o.abs !== o.to || o.pos !== o.tgt) {
      yield { until: m.now + 4 }; const dt = Math.min(0.05, (m.now - last) / 1000); last = m.now; if (dt <= 0) continue;
      const d = o.tgt - o.pos, s = Math.sign(d) || 1, stop = o.v * o.v / (2 * o.acc);
      o.v = Math.abs(d) <= stop + 1 ? Math.max(20, o.v - o.acc * dt) : Math.min(o.max, o.v + o.acc * dt);
      const q = Math.min(Math.abs(d), o.v * dt) * s; o.pos += q; o.abs += q; o.pins.forEach(act);
      if (Math.abs(o.tgt - o.pos) < 0.5) { o.abs += o.tgt - o.pos; o.pos = o.tgt; break; }
    }
    o.v = 0;
  };
  const M = {
    String: str, Stream: stream,
    Servo: { attach: V0((o, n) => { o.n = n; pin(n).mode = 'out'; if (m.servos[n] === undefined) m.servos[n] = 90; }), write: V0((o, a) => { if (o.n !== undefined) { m.servos[o.n] = clamp(a, 0, 180); o.a = a; act(o.n); } }), read: { t: 'int', f: o => o.a || 0 }, detach: V0(() => {}), attached: { t: 'bool', f: o => o.n !== undefined ? 1 : 0 }, setPeriodHertz: V0(() => {}) },
    AccelStepper: {
      setMaxSpeed: V0((o, v) => { o.max = Math.max(1, v); }), setAcceleration: V0((o, a) => { o.acc = Math.max(1, a); }), setSpeed: V0((o, v) => { o.sp = v; }),
      move: V0((o, d) => { o.tgt = o.pos + d; }), moveTo: V0((o, d) => { o.tgt = d; }), currentPosition: { t: 'int', f: o => Math.round(o.pos) }, setCurrentPosition: V0((o, x) => { o.pos = o.tgt = x; }), distanceToGo: { t: 'int', f: o => Math.round(o.tgt - o.pos) },
      runToPosition: { t: 'void', g: stepRun }, runToNewPosition: { t: 'void', g: function* (o, x) { o.tgt = x; yield* stepRun(o); } },
      runSpeed: { t: 'bool', g: function* (o) { const t0 = m.now; yield { until: m.now + 4 }; const q = o.sp * Math.min(0.05, (m.now - t0) / 1000); o.pos += q; o.abs += q; o.tgt = o.pos; o.pins.forEach(act); return 1; } }
    },
    Adafruit_SSD1306: oled, Adafruit_SH1106G: oled,
    WebServer: {
      on: V0((o, path, fn) => { o.routes[path] = fn; }), begin: V0(o => { m.server = o; }), send: V0((o, code, type, body) => { if (o.req) o.req.done({ code, type, body: String(body) }); }),
      handleClient: { t: 'void', g: function* (o) { const r = m.http.shift(); if (!r) return 0; o.req = r; const f = o.routes[r.path]; if (f && f.run) yield* f.run(new Array(f.slots)); else r.done({ code: 404, type: 'text/plain', body: '404' }); o.req = null; return 0; } }
    },
    Adafruit_NeoPixel: {
      begin: V0(() => {}), setBrightness: V0((o, b) => { o.br = b; }), Color: { t: 'int', f: (o, r, g, b) => (r & 255) * 65536 + (g & 255) * 256 + (b & 255) }, numPixels: { t: 'int', f: o => o.n },
      setPixelColor: V0((o, i, a, b, c) => { o.b[i] = typeof b === 'number' ? (a * 65536 + b * 256 + c) : a; }), clear: V0(o => o.b.fill(0)), fill: V0((o, c) => o.b.fill(c)), show: V0(o => { m.neo[o.pin] = o.b.map(c => [c >> 16 & 255, c >> 8 & 255, c & 255].map(x => x / 255 * Math.min(1, 0.35 + o.br / 120))); act(o.pin); })
    },
    Keypad: { getKey: { t: 'char', f: o => { const r = o.r, c = o.c; let hit = -1; for (let i = 0; i < r.length; i++) for (let j = 0; j < c.length; j++) { const A = S.modOn(m, c[j], 'keypad', 'c' + (j + 1)), B2 = S.modOn(m, r[i], 'keypad', 'r' + (i + 1)); if (A && A === B2 && A.keys[i * 3 + j]) hit = i * 3 + j; } const k = hit !== o.last && hit >= 0 ? o.map[hit / 3 | 0][hit % 3] : 0; o.last = hit; return k; } } },
    DHT: { begin: V0(() => {}), readTemperature: { t: 'float', f: o => dht(o.n) ? Math.round(S.env.temp) : NaN }, readHumidity: { t: 'float', f: o => dht(o.n) ? Math.round(S.env.hum) : NaN } },
    HTTPClient: { begin: V0(() => {}), addHeader: V0(() => {}), end: V0(() => {}), POST: { t: 'int', g: function* (o, j) { yield* wait(120); m.posted = { body: j, n: (m.posted ? m.posted.n : 0) + 1 }; return 200; } } },
    WiFi: { begin: V0(() => { m.wifiAt = m.now + 900; }), status: { t: 'int', f: () => m.wifiAt !== undefined && m.now > m.wifiAt ? 3 : 6 }, localIP: { t: 'String', f: () => '192.168.1.42' }, mode: V0(() => {}), macAddress: { t: 'String', f: () => '24:6F:28:4A:1B:' + (m.id.length > 1 ? 'C' + m.id.length : '0C') } },
    /* écran à deux lignes : 2 × 16 caractères */
    LiquidCrystal_I2C: (() => { const montre = o => { if (!o.ok) return; m.lcd = { L: o.L.map(q => q.join('')), feu: o.feu }; act(B.i2c[0]); act(B.i2c[1]); }, poser = (o, s) => { for (const k of String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')) { if (o.y >= 0 && o.y < o.r && o.x >= 0 && o.x < o.c) o.L[o.y][o.x] = k; o.x++; } montre(o); }, vide = o => { o.L = Array.from({ length: o.r }, () => new Array(o.c).fill(' ')); o.x = o.y = 0; }, ini = V0(o => { o.ok = 1; vide(o); montre(o); });
      return { init: ini, begin: ini, backlight: V0(o => { o.feu = 1; montre(o); }), noBacklight: V0(o => { o.feu = 0; montre(o); }), clear: V0(o => { vide(o); montre(o); }), home: V0(o => { o.x = o.y = 0; }), setCursor: V0((o, a, b) => { o.x = a; o.y = b; }), print: V0((o, v, ...r) => { const ts = r.pop(); poser(o, fmt(v, ts[0], r[0])); }), write: V0((o, v) => poser(o, typeof v === 'string' ? v : String.fromCharCode(v))) }; })(),
    /* horloge DS3231 : elle continue de compter grâce à sa pile */
    RTC_DS3231: { begin: { t: 'bool', f: () => heure() ? 1 : 0 }, lostPower: { t: 'bool', f: () => 0 }, adjust: V0((o, d) => { const p = heure(); if (p && d && d.s) p.base = d.s - S.t; }), now: { t: 'DateTime', f: () => { const p = heure(); act(B.i2c[0]); act(B.i2c[1]); return { cls: 'DateTime', s: p ? Math.floor(p.s) : 0 }; } }, getTemperature: { t: 'float', f: () => heure() ? Math.round(S.env.temp * 4) / 4 : 0 } },
    DateTime: { hour: { t: 'int', f: o => Math.floor(o.s / 3600) }, minute: { t: 'int', f: o => Math.floor(o.s / 60) % 60 }, second: { t: 'int', f: o => o.s % 60 }, day: { t: 'int', f: () => new Date().getDate() }, month: { t: 'int', f: () => new Date().getMonth() + 1 }, year: { t: 'int', f: () => new Date().getFullYear() }, dayOfTheWeek: { t: 'int', f: () => new Date().getDay() } },
    /* récepteur infrarouge, bibliothèque IRremote */
    IrReceiver: { begin: V0((o, n) => { o.n = n; o.attente = 0; }), decode: { t: 'bool', f: o => { const p = tele(o.n); if (!p) return 0; if (o.attente) return 1; if (!p.file.length) return 0; o.decodedIRData.command = p.file.shift(); o.attente = 1; act(o.n); return 1; } }, resume: V0(o => { o.attente = 0; }) },
    /* lecteur de badges RC522 */
    MFRC522: { PCD_Init: V0(o => { o.pret = 1; }), PICC_IsNewCardPresent: { t: 'bool', f: o => { const p = badge(o); return p && p.neuf ? 1 : 0; } }, PICC_ReadCardSerial: { t: 'bool', f: o => { const p = badge(o); if (!p || !p.neuf) return 0; p.neuf = 0; o.uid.size = 4; o.uid.uidByte = (S.env.badge === 1 ? [74, 27, 124, 34] : [147, 8, 210, 61]).slice(); [10, 11, 12, 13].forEach(act); return 1; } }, PICC_HaltA: V0(() => {}), PCD_StopCrypto1: V0(() => {}) },
    SPI: { begin: V0(() => {}) },
    Wire: { begin: V0((o, a, b) => { if (typeof a === 'number' && typeof b === 'number') m.i2c = [a, b]; }) }, any: {}
  };
  const dht = n => { const d = S.modOn(m, n, 'dht', 'data'); return d && d.ok; };
  const heure = () => Object.values(S.parts).find(p => p.type === 'rtc' && p.ok), tele = n => { const p = S.modOn(m, n, 'ir', 'out'); return p && p.ok ? p : null; };
  const badge = o => { if (!o.pret) return null; const p = Object.values(S.parts).find(q => q.type === 'rfid' && q.ok), ou = (t, n) => { const q = S.pinAt(p.id, t); return q && q.mcu === m && q.pin === n; }; return p && ou('sda', o.ss) && ou('rst', o.rst) && ou('mosi', 11) && ou('miso', 12) && ou('sck', 13) ? p : null; };
  /* registre à décalage : huit bits d'un coup, puis le front montant du verrou les affiche */
  const registre = (t, n) => Object.values(S.parts).filter(p => p.type === 'ic595' && p.ok && (q => q && q.mcu === m && q.pin === n)(S.pinAt(p.id, t)));
  const serial = {}; ['Serial', 'Serial1', 'Serial2'].forEach(s => { serial[s] = uart(s); });
  const objs = { Serial: 'Stream', Serial1: 'Stream', Serial2: 'Stream', WiFi: 'WiFi', Wire: 'Wire', SPI: 'SPI', IrReceiver: 'IrReceiver' };
  const F = (t, f, o) => Object.assign({ t, f }, o), N1 = f => F('float', f);
  const toneOn = (n, f, d) => { n = Math.trunc(n); const q = pin(n); if (q.mode !== 'out') q.mode = 'out'; if (f > 0) m.tones[n] = { f, until: typeof d === 'number' ? m.now + d : 0 }; act(n); return 0; };
  const fn = {
    pinMode: F('void', (n, k) => { const q = pin(n); q.mode = k === 1 ? 'out' : k === 2 ? 'up' : 'in'; if (k !== 1) m.hold = true; return 0; }, { min: 2 }),
    digitalWrite: F('void', (n, v) => { const av = pin(n).duty || 0; out(n, v ? 1 : 0); if (v && !av) registre('st', n).forEach(p => { p.sortie = p.reg; }); return 0; }, { min: 2 }),
    shiftOut: F('void', (d, c, o, v) => { act(d); act(c); registre('ds', d).filter(p => registre('sh', c).includes(p)).forEach(p => { let r = 0; for (let i = 0; i < 8; i++) if (v >> i & 1) r |= 1 << (o ? i : 7 - i); p.reg = r; }); return 0; }, { min: 4 }),
    F: F('String', s => s, { min: 1 }), digitalRead: F('int', n => high(n), { min: 1 }),
    analogRead: F('int', n => { const v = S.pinV(m, typeof n === 'number' && n < 8 && B.A0 ? B.A0 + n : n); const mx = m.adc || B.adc; return v === null ? Math.floor(mx * (0.2 + 0.15 * Math.random())) : clamp(Math.round(v / B.v * mx), 0, mx); }, { min: 1 }),
    analogReadResolution: F('void', b => { m.adc = 2 ** b - 1; return 0; }),
    analogWrite: F('void', (n, v) => { const q = pin(n); q.mode = 'out'; q.duty = B.pwm && !B.pwm.includes(n) ? (v > 127 ? 1 : 0) : clamp(v, 0, 255) / 255; act(n); return 0; }, { min: 2 }),
    ledcAttach: F('bool', n => { pin(n).mode = 'out'; return 1; }), ledcWrite: F('bool', (n, v) => { const q = pin(n); q.mode = 'out'; q.duty = clamp(v, 0, 255) / 255; act(n); return 1; }),
    delay: { t: 'void', g: wait, min: 1 }, delayMicroseconds: { t: 'void', g: function* (u) { m.now += u / 1000; return 0; }, min: 1 },
    millis: F('int', () => Math.floor(m.now)), micros: F('int', () => Math.floor(m.now * 1000)),
    pulseIn: { t: 'int', min: 2, g: function* (n, lv, to = 1e6) {
      const d = S.modOn(m, n, 'sonar', 'echo'), q = d && S.pinAt(d.id, 'trig'), cm = d && d.ok && q && q.mcu === m && S.t - (m.act[q.pin] || -9) < 0.2 ? d.read ? d.read() : S.env.dist : 0;
      if (d && d.ok) d.ping = S.t; const us = cm >= 2 && cm <= 400 ? Math.round(cm * 58 + (Math.random() - 0.5) * 20) : 0; yield* wait((us && us < to ? us : to) / 1000); return us < to ? us : 0;
    } },
    tone: F('void', toneOn, { min: 2 }), noTone: F('void', n => { delete m.tones[n]; pin(n).duty = 0; return 0; }),
    touchRead: F('int', n => { for (const id in S.parts) { const p = S.parts[id]; if (p.type === 'pads') for (let i = 0; i < 8; i++) { const q = S.pinAt(id, 'k' + i); if (q && q.mcu === m && q.pin === n) return Math.round((p.keys[i] ? 14 : 68) + Math.random() * 4); } } return 70; }),
    map: F('int', (x, a, b, c, d) => b === a ? c : Math.trunc((x - a) * (d - c) / (b - a)) + c, { min: 5, ints: 1 }), constrain: F('same', (x, a, b) => clamp(x, a, b), { min: 3 }),
    abs: F('same', x => Math.abs(x), { min: 1 }), min: F('same', (a, b) => Math.min(a, b), { min: 2 }), max: F('same', (a, b) => Math.max(a, b), { min: 2 }), sq: F('same', x => x * x), bitRead: F('int', (x, n) => (Math.trunc(x) >> n) & 1, { min: 2, ints: 1 }), bitSet: F('same', (x, n) => x | (1 << n), { min: 2 }), bitClear: F('same', (x, n) => x & ~(1 << n), { min: 2 }),
    sin: N1(Math.sin), cos: N1(Math.cos), tan: N1(Math.tan), sqrt: N1(x => Math.sqrt(x)), pow: F('float', (a, b) => Math.pow(a, b)), log: N1(x => Math.log(x)), exp: N1(x => Math.exp(x)), round: F('int', x => Math.round(x)), floor: N1(x => Math.floor(x)), ceil: N1(x => Math.ceil(x)), isnan: F('bool', x => Number.isNaN(x) ? 1 : 0),
    random: F('int', (a, b) => typeof b === 'number' ? a + Math.floor(Math.random() * (b - a)) : Math.floor(Math.random() * a), { min: 1 }), randomSeed: F('void', () => 0),
    makeKeymap: F('any', x => x), memcpy: F('void', () => 0), yield: { t: 'void', g: function* () { yield { until: m.now + 1 }; } },
    esp_now_init: F('int', () => { m.now_on = true; return 0; }), esp_now_register_recv_cb: F('int', f => { m.recv = f; return 0; }), esp_now_add_peer: F('int', () => 0),
    esp_now_send: F('int', (to, data) => { m.sent = S.t; for (const id in S.parts) { const q = S.parts[id]; if (q !== m && q.m.mcu && q.recv) (q.cbs = q.cbs || []).push([0, (Array.isArray(data) ? data : [data]).slice()]); } return 0; })
  };
  const konst = Object.assign({ HIGH: 1, LOW: 0, INPUT: 0, OUTPUT: 1, INPUT_PULLUP: 2, PI: Math.PI, LED_BUILTIN: B.led, SSD1306_WHITE: 1, SH110X_WHITE: 1, WHITE: 1, SSD1306_BLACK: 0, SH110X_BLACK: 0, BLACK: 0, SSD1306_SWITCHCAPVCC: 2, WL_CONNECTED: 3, WIFI_STA: 1, WIFI_AP: 2, NEO_GRB: 82, NEO_KHZ800: 0, SERIAL_8N1: 28, DHT11: 11, DHT22: 22, WiFi: {}, Wire: {}, SPI: {}, IrReceiver: { cls: 'IrReceiver', decodedIRData: { command: 0 } }, MSBFIRST: 1, LSBFIRST: 0, HEX: 'x', DEC: 'd', BIN: 'b', __DATE__: '', __TIME__: '' }, serial);
  if (B.A0) for (let i = 0; i < 16; i++) konst['A' + i] = B.A0 + i;
  if (B === HS.BOARDS.nodemcu) Object.assign(konst, { D0: 16, D1: 5, D2: 4, D3: 0, D4: 2, D5: 14, D6: 12, D7: 13, D8: 15, A0: 17 });
  if (B === HS.BOARDS.bluepill) ['A', 'B', 'C'].forEach(l => { for (let i = 0; i < 16; i++) konst['P' + l + i] = ' ABC'.indexOf(l) * 100 + i; });
  const make = (c, a) => {
    if (c === 'AccelStepper') { const o = { cls: c, pins: a.slice(1), pos: 0, abs: 0, tgt: 0, max: 200, acc: 200, sp: 0, v: 0 }; m.steppers.push(o); o.pins.forEach(n => { pin(n).mode = 'out'; }); return o; }
    if (c === 'Adafruit_NeoPixel') return { cls: c, n: a[0], pin: a[1], b: new Array(a[0]).fill(0), br: 255 };
    if (/^Adafruit_S/.test(c)) return { cls: c, buf: new Uint8Array(128 * 64), cx: 0, cy: 0, sz: 1 };
    if (c === 'WebServer') return { cls: c, routes: {} };
    if (c === 'BluetoothSerial') return { cls: c, rx: () => m.bt, send: s => { m.btOut = (m.btOut || '') + s; } };
    if (c === 'SoftwareSerial') { const mod = (t, n) => { const b = S.modOn(m, n, 'bt', t); return b && b.ok; }; return { cls: c, rx: () => { if (!mod('tx', a[0])) m.bt.length = 0; return m.bt; }, send: s => { if (mod('rx', a[1])) { m.btOut = ((m.btOut || '') + s).slice(-400); act(a[1]); } } }; }
    if (c === 'Keypad') return { cls: c, map: a[0], r: a[1], c: a[2], last: -1 };
    if (c === 'DHT') return { cls: c, n: a[0] };
    if (c === 'LiquidCrystal_I2C') return { cls: c, c: a[1] || 16, r: a[2] || 2, x: 0, y: 0, feu: 0, L: Array.from({ length: a[2] || 2 }, () => new Array(a[1] || 16).fill(' ')) };
    if (c === 'MFRC522') return { cls: c, ss: a[0], rst: a[1], uid: { size: 0, uidByte: [0, 0, 0, 0] } };
    if (c === 'DateTime') return { cls: c, s: a.length > 3 ? a[3] * 3600 + (a[4] || 0) * 60 + (a[5] || 0) : 0 };
    return { cls: c };
  };
  return { fn, konst, objs, make, method: (c, n) => (M[c === 'BluetoothSerial' || c === 'SoftwareSerial' ? 'Stream' : c] || M.any)[n] || (c === 'any' ? str[n] : null) };
}

/* ------------------------------------------------------------ exécution */
class Sketch {
  constructor(code, mcu, sim, log) {
    HS.resetMcu(mcu); delete mcu.server; delete mcu.recv; delete mcu.wifiAt; mcu.btOut = ''; mcu.posted = null; mcu.cbs = []; mcu.adc = 0;
    this.m = mcu; this.S = sim; this.line = 0; this.wake = 0; this.clock = 0; this.n = 0; this.loops = 0;
    this.pg = compile(code, library(mcu, sim, log)); this.run = this.main();
  }
  *main() {
    const { initG, funcs } = this.pg, m = this.m;
    for (const d of initG) { const g = d.run(null); for (let r = g.next(); !r.done; r = g.next()); }
    yield funcs.setup.line; yield* funcs.setup.run(new Array(funcs.setup.slots));
    for (;;) {
      while (m.cbs && m.cbs.length) { const [, data] = m.cbs.shift(), f = m.recv; const fr = new Array(f.slots); fr[0] = { rx_ctrl: { rssi: -38 - Math.floor(Math.random() * 9) } }; fr[1] = data; fr[2] = data.length; yield* f.run(fr); }
      this.loops++; yield funcs.loop.line; yield* funcs.loop.run(new Array(funcs.loop.slots));
    }
  }
  /* avance le programme de dt secondes ; chaque instruction « coûte » 0,04 ms */
  advance(dt) {
    const m = this.m; this.clock += dt * 1000; let k = 0;
    while (m.now < this.clock && k++ < 6000) {
      if (this.wake > m.now) { m.now = Math.min(this.wake, this.clock); if (m.now < this.wake) break; }
      const r = this.run.next(); if (r.done) break;
      if (typeof r.value === 'object' && r.value) this.wake = r.value.until; else { if (r.value) { this.line = r.value; if (this.mark && this.mark[r.value] !== undefined) this.node = this.mark[r.value]; } m.now += 0.04; }
      if (m.hold) { m.hold = false; m.now = this.clock; break; }      // laisse la tension d'une entrée s'établir avant de la lire
    }
    if (k >= 6000) m.now = this.clock;
  }
}
const api = { Sketch, compile, SketchError };
if (typeof module !== 'undefined') module.exports = api; else root.HubArduino = api;
})(typeof window !== 'undefined' ? window : globalThis);

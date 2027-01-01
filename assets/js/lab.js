/* Hub STEM4ALL · atelier : relie une leçon (données), le circuit (sim.js) et les programmes (arduino.js) · by TunBraille · Project STEM4ALL */
(function (root) {
'use strict';
const node = typeof module !== 'undefined';
const HS = node ? require('./sim.js') : root.HubSim, HA = node ? require('./arduino.js') : root.HubArduino, HR = node ? require('./rover.js') : root.HubRover, HQ = node ? require('./plaque.js') : root.HubPlaque;
const COLORS = { r: '#E23B3B', k: '#2B3442', y: '#F4C430', g: '#1FA35C', b: '#2F7DF0', o: '#F2842B', p: '#8B5CF6', w: '#D5DEEA', n: '#8A5A3B' };
const parseWires = w => w ? w.split('|').map(x => x.trim()).filter(Boolean).map(x => x.split(/\s+/)) : [];

/* programmes Python des fiches M4-A09 et M4-A11 : même déroulé, ligne par ligne */
const at = (code, s) => code.split('\n').findIndex(l => l.includes(s)) + 1;
const PY = {
  *'M4-A09'(c, m, S, log, oled) {
    const L = s => at(c, s), dht = () => S.modOn(m, 15, 'dht', 'data'), scr = () => Object.values(S.parts).find(p => p.type === 'oled');
    yield [L('i2c = I2C'), 60]; const a = S.pinAt(scr().id, 'sda'), b = S.pinAt(scr().id, 'scl');
    log(`Appareils I2C : [${a && b && a.pin === 4 && b.pin === 5 ? 60 : ''}]\n`); yield [L('print("Appareils'), 80]; yield [L('ecran ='), 60]; yield [L('led = Pin'), 60]; m.pins[25] = { mode: 'out', duty: 0 };
    for (;;) {
      m.pins[25].duty = 1; yield [L('led.on()'), 60]; yield [L('capteur.measure()'), 180];
      const d = dht(); if (!d || !d.ok) { log('OSError: DHT11 introuvable\n'); yield [L('capteur.measure()'), 1500]; continue; }
      const t = Math.round(S.env.temp), h = Math.round(S.env.hum); yield [L('t, h ='), 60]; m.pins[25].duty = 0; yield [L('led.off()'), 60];
      oled(m, [['Meteo Pico', 0], [`Temp : ${t} C`, 24], [`Hum  : ${h} %`, 40]]); yield [L('ecran.show()'), 80];
      log(`T = ${t} C  H = ${h} %\n`); yield [L('print("T ='), 40]; yield [L('time.sleep(1)'), 1000];
    }
  },
  *'M4-A11'(c, m, S, log) {
    const L = s => at(c, s);
    yield [L('liaison ='), 200]; yield [L('PARCOURS ='), 100];
    for (;;) for (const [o, d] of [['F', 2], ['L', 1], ['F', 2], ['R', 1], ['B', 2], ['S', 2]]) {
      const l = S.listener(m, 14); if (l) (l.mcu.rx[l.port] = l.mcu.rx[l.port] || []).push(o.charCodeAt(0)); m.act[14] = S.t; m.order = o;
      yield [L('liaison.write'), 30]; log(`envoye ${o}\n`); yield [L('print("envoye"'), 30]; yield [L('time.sleep'), d * 1000];
    }
  }
};
class PySketch {
  constructor(id, code, m, S, log) { HS.resetMcu(m); this.line = 1; this.wait = 0; this.g = PY[id](code, m, S, log, (mc, rows) => {
    const buf = new Uint8Array(8192), A = new HA.Sketch('Adafruit_SSD1306 e(1,1,0); void setup(){ e.begin(0,0); ' + rows.map(([t, y]) => `e.setCursor(0,${y}); e.print("${t}");`).join('') + ' e.display(); } void loop(){}', { B: mc.B, id: 'x', pins: {}, act: {} }, S, () => {});
    for (let i = 0; i < 3; i++) A.advance(0.05); mc.screen = { buf: A.m.screen ? A.m.screen.buf : buf, v: (mc.screen ? mc.screen.v : 0) + 1 }; }); }
  advance(dt) { this.wait -= dt * 1000; let k = 0; while (this.wait <= 0 && k++ < 20) { const r = this.g.next(); this.line = r.value[0]; this.wait += r.value[1]; } }
}

class Lab {
  constructor(hub, fiches, id, variant, codes, onLog, etat) {
    const L = this.L = hub.L[id]; this.id = id; this.v = variant === undefined ? (L.va ? L.va.d : 0) : variant;
    const V = L.va ? L.va.v[this.v] : L, B = this.M = V === L ? L : Object.assign({}, L, V); this.partsDef = V.p || {}; this.wiresDef = parseWires(V.w);
    /* montage sur plaque d'essai : ce que l'élève a posé, ou le montage complet */
    if (L.bb) { const q = HQ.monte(B, this.E = etat || HQ.complet(B)); this.partsDef = q.p; this.wiresDef = q.w; this.trous = q.trous; this.bouts = q.bouts; }
    this.S = new HS.Sim(this.partsDef, this.wiresDef, L.e, !!L.bb); if (L.init) L.init(this.S);
    /* rover : pièces montées, fils branchés, arène */
    if (L.rv) { this.k = 0; this.on = new Set(L.have || (L.rv === 'build' ? ['base'] : Object.keys(hub.ROV))); }
    if (L.rv === 'wire') this.S.wires.forEach(w => this.S.toggleWire(w.k, false));
    if (L.ar) { this.W = new HR.World(L.ar); this.S.parts.u.read = () => this.W.sonar(); }
    this.codes = (codes || fiches[id].c.map(c => c.c)).slice(); this.py = fiches[id].c.map(c => c.py); this.log = onLog || (() => {});
    this.S.step(0.005); this.S.step(0.005); this.run();
  }
  /* (re)démarre tous les programmes ; une erreur de saisie est renvoyée avec son numéro de ligne */
  run() {
    this.sk = {}; this.error = null; if (this.W) { this.W.reset(); this.win = false; this.lit = false; this.pc = 0; } for (const id in this.L.cd || {}) if (this.S.parts[id]) this.start(id);   // une carte enfichée peut manquer pendant le montage
  }
  start(id) {
    const m = this.S.parts[id], k = this.L.cd[id], log = t => this.log(t, id); delete this.sk[id];
    try { this.sk[id] = this.py[k] ? new PySketch(this.id, this.codes[k], m, this.S, log) : new HA.Sketch(this.codes[k], m, this.S, log); }
    catch (e) { if (!(e instanceof HA.SketchError)) throw e; HS.resetMcu(m); this.error = { fr: e.fr, ar: e.ar, line: e.line, code: k }; }
  }
  tick(dt) {
    const S = this.S, n = Math.max(1, Math.ceil(dt / 0.017)) * (this.L.sub || 1), h = dt / n;
    for (let i = 0; i < n; i++) {
      if (S.power) for (const id in this.sk) { const m = S.parts[id]; if (!m.o.bat) this.sk[id].advance(h); else if (!m.vin) { if (m.up) { m.up = false; HS.resetMcu(m); } } else { if (!m.up) { m.up = true; this.start(id); } if (this.sk[id]) this.sk[id].advance(h); } }
      S.step(h); if (this.W) { this.W.step(h, S.parts.g.w || 0, S.parts.h.w || 0); if (this.L.goal) { const g = this.L.goal(this.W, S, this); this.pc = g[1]; if (g[0]) this.win = true; } }
    }
  }
  setPower(on) { this.S.power = on; if (on) this.run(); else for (const id in this.sk) HS.resetMcu(this.S.parts[id]); }
  /* rover, montage : pose la pièce demandée (une pièce jumelle convient) ; renvoie true si c'est la bonne */
  mount(id, hub) { const s = this.L.do[this.k]; if (!s || hub.ROV[id][4] !== hub.ROV[s[0]][4]) return false; this.on.add(s[0]); this.k++; this.win = this.k >= this.L.do.length; return true; }
  /* rover, câblage : branche les fils de la broche demandée */
  plug(pin) { const s = this.L.ask[this.k]; if (!s || s[0] !== pin) return false; s[1].forEach(k => this.S.toggleWire(k, true)); this.k++; this.win = this.k >= this.L.ask.length; return true; }
  found(id) { const s = this.L.ask[this.k]; if (!s || s[0] !== id) return false; this.k++; this.win = this.k >= this.L.ask.length; return true; }
  bt(c) { const m = Object.values(this.S.parts).find(p => p.m.mcu); if (m) m.bt.push(...[...c].map(x => x.charCodeAt(0))); }
  request(path, done) { const m = Object.values(this.S.parts).find(p => p.server); if (!m || !this.S.power) return false; m.http.push({ path, done }); return true; }
}
const api = { Lab, COLORS, parseWires };
if (node) module.exports = api; else root.HubLab = api;
})(typeof window !== 'undefined' ? window : globalThis);

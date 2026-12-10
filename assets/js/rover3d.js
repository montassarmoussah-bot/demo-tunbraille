/* Hub STEM4ALL · rover NOQTA en 3D : montage pièce par pièce, câblage, arène · by TunBraille · Project STEM4ALL
   Le rover est modélisé en centimètres, d'après la vue de dessus du dossier SignoBot (L3). Avant = −z. */
(function (root) {
'use strict';
const T = root.THREE; if (!T || !root.HubParts) return;
const { Ctx, rounded, canvas, mat, build } = root.HubParts, { COLORS } = root.HubLab, V3 = T.Vector3, PI = Math.PI;
const FONT = '"Chakra Petch", "IBM Plex Sans Arabic", "Segoe UI", Arial, sans-serif';
const HOME = { base: [0, 0, 0], g: [-4.7, -1.5, 1], h: [4.7, -1.5, 1], wl: [-8.2, -1.5, 1], wr: [8.2, -1.5, 1], ca: [0, 0, 7.4], n: [0, 0.35, -2], d: [-3.4, 0.35, 2.9], b: [3.6, 0.35, 2.9], u: [0, 0.35, -8.2], l: [0, 0.35, -8.5], z: [4.7, 0.35, -5.3], bat: [-0.9, 0.35, 7.1], s: [5.6, 0.35, 7] };
const NS = 0.8;                                        // échelle de l'Arduino Uno sur le rover (6,9 cm)
const TP = { 'bat.+': [3.8, 1.3, 6.1], 'bat.-': [3.8, 1.3, 8], 's.a': [5.2, 1.2, 6.2], 's.b': [6, 1.2, 6.2], 'g.+': [-4.3, -0.2, 4.4], 'g.-': [-5.1, -0.2, 4.4], 'h.+': [4.3, -0.2, 4.4], 'h.-': [5.1, -0.2, 4.4], 'l.sig': [-5.9, 0.9, -7.9], 'l.gnd': [-5.3, 0.9, -7.9], 'z.+': [4.3, 1, -4.3], 'z.-': [5.1, 1, -4.3] };
['aia', 'aib', 'vcc', 'gnd', 'bia', 'bib'].forEach((t, i) => { TP['d.' + t] = [-5.15 + i * 0.7, 1.2, 1.7]; }); ['ma1', 'ma2', 'mb1', 'mb2'].forEach((t, i) => { TP['d.' + t] = [[-5.2, -4.5, -2.3, -1.6][i], 1.3, 4.1]; });
['vcc', 'trig', 'echo', 'gnd'].forEach((t, i) => { TP['u.' + t] = [-1.05 + i * 0.7, 1.1, -7.5]; }); ['vcc', 'gnd', 'tx', 'rx'].forEach((t, i) => { TP['b.' + t] = [2.5 + i * 0.7, 1.2, 1.9]; });
const DOT = { a: '1', b: '12', c: '14', d: '145', e: '15', g: '1245', h: '125', i: '24', o: '135', r: '1235', t: '2345', u: '136' };

const bbox = g => { const b = new T.Box3(), q = new T.Box3(); g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh && !(o.material.opacity === 0)) { q.setFromObject(o); b.union(q); } }); return b; };

/* ---------------------------------------------------------------- pièces (origine = point de fixation) */
const ctx = lang => new Ctx({ type: 'led', o: {}, id: 'x', terms: [] }, null, lang);
const MK = {
  base(c) {
    c.add(rounded(14, 19, 2.6, 0.35), mat('#171E23', 0.6)); const s = 60;
    const t = canvas(14 * s, 19 * s, g => {
      g.scale(s, s); g.translate(7, 9.5); g.strokeStyle = 'rgba(241,241,234,.85)'; g.lineWidth = 0.09; const x = 6.6, y = 9.1, r = 2.3; g.beginPath(); g.moveTo(-x + r, -y); g.arcTo(x, -y, x, y, r); g.arcTo(x, y, -x, y, r); g.arcTo(-x, y, -x, -y, r); g.arcTo(-x, -y, x, -y, r); g.stroke();
      const tx = (q, a, b, px, rot) => { g.save(); g.translate(a, b); g.rotate(rot || 0); g.scale(0.01, 0.01); g.font = `700 ${px * 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F1F1EA'; g.fillText(q, 0, 0); g.restore(); };
      const br = (w, a, b, rot) => { g.save(); g.translate(a, b); g.rotate(rot || 0); g.fillStyle = '#F1F1EA'; [...w].forEach((ch, i) => [...(DOT[ch] || '')].forEach(d => { const k = +d - 1; g.beginPath(); g.arc((i - (w.length - 1) / 2) * 0.62 + (k > 2 ? 0.25 : 0), (k % 3) * 0.25 - 0.25, 0.085, 0, 7); g.fill(); })); g.restore(); };
      tx('NOQTA', -3.2, -5.6, 1); tx('▲', -3.2, -6.6, 0.7); br('gauche', -6.05, -1.8, -PI / 2); br('droit', 6.05, -1.8, PI / 2); br('batterie', -0.9, 4.95);
      g.strokeStyle = 'rgba(241,241,234,.45)'; g.setLineDash([0.25, 0.2]); [[0, -2, 7.2, 5], [-3.4, 2.9, 4.6, 3.2], [3.6, 2.9, 4, 2.6], [-0.9, 7.1, 9.2, 3.6], [0, -8.2, 6, 1], [4.7, -5.3, 2, 2]].forEach(([a, b, w, d]) => g.strokeRect(a - w / 2, b - d / 2, w, d));
    }), p = new T.Mesh(new T.PlaneGeometry(14, 19), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, depthWrite: false })); p.rotation.x = -PI / 2; p.position.y = 0.356; c.g.add(p);
    /* dessous : emplacements des moteurs et de la roulette */
    const u = canvas(14 * s, 19 * s, g => { g.scale(s, s); g.translate(7, 9.5); const tx = (q, a, b, px) => { g.save(); g.translate(a, b); g.scale(0.01, 0.01); g.font = `700 ${px * 100}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#F1F1EA'; g.fillText(q, 0, 0); g.restore(); }; g.strokeStyle = 'rgba(241,241,234,.7)'; g.lineWidth = 0.1; g.setLineDash([0.35, 0.25]); g.strokeRect(-6, -5.9, 2.6, 7); g.strokeRect(3.4, -5.9, 2.6, 7); g.beginPath(); g.arc(0, -7.4, 1.4, 0, 7); g.stroke(); tx(c.ar ? 'يسار' : 'gauche', -4.7, 2.1, 0.95); tx(c.ar ? 'يمين' : 'droit', 4.7, 2.1, 0.95); tx(c.ar ? 'خلف' : 'arrière', 0, -5.1, 0.95); tx(c.ar ? 'أمام' : 'avant', 0, 7.6, 0.95); }), v = new T.Mesh(new T.PlaneGeometry(14, 19), new T.MeshStandardMaterial({ map: u, transparent: true, roughness: 0.6, depthWrite: false })); v.rotation.x = PI / 2; v.position.y = -0.006; c.g.add(v);
  },
  mot(c, dir) { c.box(2.3, 2, 3.9, '#F5B82E', 0, -1, 0); c.box(2.1, 1.8, 0.5, '#E2A31C', 0, -0.9, 2.1); const b = c.cyl(0.92, 2.6, mat('#C3CCD8', 0.35, 0.15), 0, 0, 0); b.rotation.x = PI / 2; b.position.set(0, 0, 3.5); const e = c.cyl(0.5, 0.5, '#F8FAFD', 0, 0, 0); e.rotation.x = PI / 2; e.position.set(0, 0, 4.9); const a = c.cyl(0.3, 1.6, '#F8FAFD', 0, 0, 0); a.rotation.z = PI / 2; a.position.set(dir * 1.9, 0, 0); },
  whe(c, dir) { const a = (r, h, m, x) => { const q = c.cyl(r, h, m, 0, 0, 0, null, r, 40); q.rotation.z = PI / 2; q.position.set(x || 0, 0, 0); return q; }; a(3.3, 2.1, '#1B2330'); a(2.45, 2.16, '#F2C230'); a(0.75, 2.5, '#F8FAFD'); for (let i = 0; i < 5; i++) { const s = c.box(2.24, 0.55, 2.1, '#132029', 0, -0.27, 0); s.position.set(0, Math.sin(i * PI * 0.4) * 1.4, Math.cos(i * PI * 0.4) * 1.4); s.rotation.x = -i * PI * 0.4 + PI / 2; s.scale.set(1, 0.5, 0.85); } for (let i = 0; i < 24; i++) { const k = i * PI / 12, t = c.box(2.12, 0.22, 0.42, '#2B3648', 0, -0.11, 0); t.position.set(0, Math.sin(k) * 3.28, Math.cos(k) * 3.28); t.rotation.x = -k + PI / 2; } void dir; },
  ca(c) { c.cyl(1.3, 0.3, mat('#C3CCD8', 0.35, 0.15), 0, -0.3, 0); c.cyl(0.9, 3, '#334155', 0, -3.3, 0); c.add(new T.SphereGeometry(1.05, 24, 18), mat('#DDE5F0', 0.2, 0.2), 0, -3.75, 0); },
  d(c) { c.box(4.5, 0.18, 3.1, '#D92D2D', 0, 0.25, 0); [-1, 1].forEach(x => c.box(0.9, 0.35, 0.6, '#1B2330', x * 0.95, 0.43, 0.1)); for (let i = 0; i < 6; i++) { c.box(0.6, 0.45, 0.5, '#1B2330', -1.75 + i * 0.7, 0.43, -1.2); } [[-1.45], [1.45]].forEach(([x]) => c.box(1.5, 0.8, 0.8, '#1F9D55', x, 0.43, 1.1)); [[-2, -1.3], [2, -1.3], [-2, 1.3], [2, 1.3]].forEach(([x, z]) => c.cyl(0.13, 0.25, mat('#E3BC66', 0.4, 0.1), x, 0, z)); },
  b(c) { c.box(4, 0.16, 2.4, '#1D4ED8', 0, 0.25, 0); c.box(1.9, 0.22, 1.5, '#CBD5E1', 0.6, 0.41, 0.2); for (let i = 0; i < 4; i++) c.box(0.5, 0.45, 0.5, '#1B2330', -1.1 + i * 0.7, 0.41, -0.95); c.ld = c.led(-1.5, 0.41, 0.6, 'red', 0.16); },
  u(c) { c.box(4.2, 0.5, 0.6, '#1B2330', 0, 0, 0.35); c.box(5.9, 2.7, 0.2, '#1559C7', 0, 0.35, 0); [-1.55, 1.55].forEach(x => { const a = c.cyl(1.05, 1.5, mat('#C3CCD8', 0.35, 0.15), 0, 0, 0); a.rotation.x = PI / 2; a.position.set(x, 1.75, -0.8); const b = c.cyl(0.82, 1.54, '#1B2330', 0, 0, 0); b.rotation.x = PI / 2; b.position.set(x, 1.75, -0.8); }); },
  l(c) { c.sd = [-1, 1].map(i => { const g = c.grp(i * 5.6, 0, 0); g.sx = i; return g; }); c.L = c.sd.map(g => { c.box(1.3, 1.1, 0.8, '#1B2330', 0, 0, 0.3, g); const q = c.led(0, 0.6, -0.1, 'white', 0.46, g); q.rotation.x = -PI / 2; return q; }); },
  z(c) { c.cyl(0.95, 1, '#1B2330', 0, 0, 0); c.cyl(0.2, 1.02, '#000000', 0, 0, 0); c.rg = [0, 1, 2].map(() => { const r = c.add(new T.TorusGeometry(1.1, 0.07, 6, 36), new T.MeshBasicMaterial({ color: '#FFC233', transparent: true, opacity: 0, depthWrite: false }), 0, 1.2, 0); r.rotation.x = PI / 2; r.castShadow = false; return r; }); },
  bat(c) { c.box(9.2, 0.5, 3.7, '#111827', 0, 0, 0); [-1.72, 1.72].forEach(z => c.box(9.2, 1.5, 0.25, '#111827', 0, 0, z)); for (let i = 0; i < 4; i++) { const x = -3.4 + i * 2.25, f = i % 2 ? 1 : -1, a = c.cyl(0.9, 2.5, '#0A5FD6', 0, 0, 0); a.rotation.x = PI / 2; a.position.set(x, 1.15, -0.25 * f); const b = c.cyl(0.91, 0.5, '#FFC233', 0, 0, 0); b.rotation.x = PI / 2; b.position.set(x, 1.15, 1.2 * f); const e = c.cyl(0.3, 0.25, mat('#C3CCD8', 0.35, 0.15), 0, 0, 0); e.rotation.x = PI / 2; e.position.set(x, 1.15, 1.5 * f); } },
  s(c) { c.box(1.6, 0.7, 2.4, '#1B2330', 0, 0, 0); c.kn = c.box(0.9, 0.5, 0.8, '#E23B3B', 0, 0.7, 0.45); }
};
const DIR = { g: -1, h: 1, wl: -1, wr: 1 };

class RoverView {
  constructor(stage, lab, lang) {
    const L = lab.L, md = this.md = L.rv, w = this.w = new T.Group(); this.st = stage; this.lab = lab; this.ar = lang === 'ar'; stage.world.add(w); this.anim = []; this.P = {}; this.tags = {}; this.N = root.HUB.ROV; this.t = 0;
    const sc = this.sc = md === 'drive' ? 0.1 : 0.5, R = this.R = new T.Group(); R.scale.setScalar(sc); w.add(R); this.flip = md === 'build' && L.flip && !lab.win ? 1 : 0; this.fz = this.flip * PI;
    for (const id of Object.keys(HOME)) if (lab.on.has(id)) { this.make(id, lang); this.place(id); }
    if (md === 'drive') this.arena(L); else this.bench(L, lang);
    this.wires = lab.S.wires.map((q, k) => ({ q, k })); if (md === 'drive' || md === 'wire') this.wires.forEach(x => this.wire(x.k)); else if (lab.on.has('s') || md === 'find') this.decor();
    this.up(0.001, true); w.updateMatrixWorld(true); this.frame();
  }
  make(id, lang) {
    let c, g; if (id === 'n') { c = build({ type: 'uno', o: {}, id: 'n', terms: [], m: { mcu: true } }, this.lab.S, lang); g = new T.Group(); c.g.scale.setScalar(NS); g.add(c.g); this.uno = c; this.nl = c.up; } else { c = ctx(lang); MK[this.N[id][4]](c, DIR[id]); g = c.g; }
    g.userData.part = id; g.traverse(o => { if (o.isMesh) o.userData.rp = id; }); this.P[id] = { g, c }; return g;
  }
  place(id) { const g = this.P[id].g; this.R.add(g); g.position.set(...HOME[id]); g.rotation.set(0, 0, 0); g.scale.setScalar(1); }
  /* ---- établi : rover, pièces à monter sur des fiches */
  bench(L, lang) {
    this.y = this.flip ? 1.1 : 2.5; const tall = this.st.cam.aspect < 1.25; this.R.position.set(L.rv === 'build' && !tall ? -4.4 : 0, this.y, L.rv === 'build' && tall ? -5.4 : 0); this.R.rotation.x = this.fz; const x0 = this.R.position.x, z0 = this.R.position.z, s = new T.Mesh(rounded(3.4, 3.4, 0.5, 2.3), mat('#B9C6CD', 0.7)); s.position.set(x0, 0, z0 - 0.6); s.receiveShadow = s.castShadow = true; this.stand = s; s.visible = !this.flip; this.w.add(s); if (L.rv !== 'build') return;
    const todo = L.do.slice(this.lab.k).map(d => d[0]).concat(L.more || []), mix = todo.map((id, i) => [id, (i * 7 + 3) % (todo.length || 1) + i * 0.01]).sort((a, b) => a[1] - b[1]).map(q => q[0]); this.tray = {}; this.more = L.more || [];
    const cols = tall ? mix.length === 4 ? 2 : Math.min(3, mix.length) : mix.length > 6 ? 3 : mix.length > 1 ? 2 : 1, W = 4.5, D = 4.3;
    mix.forEach((id, i) => {
      const x = tall ? (i % cols - (cols - 1) / 2) * (W + 0.35) : 3.6 + (i % cols) * (W + 0.35), z = tall ? 2 + (i / cols | 0) * (D + 0.35) : ((i / cols | 0) - (Math.ceil(mix.length / cols) - 1) / 2) * (D + 0.35), n = this.N[id][this.ar ? 1 : 0].replace(/ (gauche|droite?)$| (الأيسر|الأيمن|اليسرى|اليمنى)$/, ''), card = new T.Group(); card.position.set(x, 0, z); card.add(Object.assign(new T.Mesh(rounded(W, D, 0.3, 0.16), mat('#FBFCFC', 0.7)), { receiveShadow: true }));
      const t = canvas(W * 80, D * 80, g => { g.fillStyle = '#132029'; g.fillRect(16, D * 80 - 66, W * 80 - 32, 50); g.fillStyle = '#FFFFFF'; g.font = `700 ${n.length > 16 ? 26 : 32}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, W * 40, D * 80 - 40, W * 80 - 50); }), p = new T.Mesh(new T.PlaneGeometry(W, D), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); p.rotation.x = -PI / 2; p.position.y = 0.165; card.add(p); card.traverse(o => { o.userData.part = id; }); this.w.add(card);
      const g = this.make(id, lang); if (id === 'l') this.P.l.c.sd.forEach(q => { q.position.x = q.sx * 1.5; }); const b = bbox(g), q = b.getCenter(new V3()), k = Math.min(0.62, 3.6 / Math.max(b.max.x - b.min.x, 0.1), 3 / Math.max(b.max.z - b.min.z, 0.1)); g.scale.setScalar(k); g.position.set(x - q.x * k, 0.18 - b.min.y * k, z - 0.4 - q.z * k); this.w.add(g); this.tray[id] = { card, x, z };
    });
  }
  /* ---- arène */
  arena(L) {
    const H = this.lab.W.size * 5, w = this.w, wall = (x, z, a, d) => { const m = new T.Mesh(new T.BoxGeometry(a, 1.1, d), mat('#FBFCFC', 0.6)); m.position.set(x, 0.55, z); m.castShadow = m.receiveShadow = true; w.add(m); const b = new T.Mesh(new T.BoxGeometry(a + 0.02, 0.22, d + 0.02), mat('#A65A22', 0.5)); b.position.set(x, 1.1, z); w.add(b); };
    wall(0, -H - 0.25, H * 2 + 1, 0.5); wall(0, H + 0.25, H * 2 + 1, 0.5); wall(-H - 0.25, 0, 0.5, H * 2); wall(H + 0.25, 0, 0.5, H * 2); const W = this.lab.W;
    const ring = new T.Mesh(new T.RingGeometry(1.45, 1.6, 40), new T.MeshBasicMaterial({ color: '#586A75', transparent: true, opacity: 0.8 })); ring.rotation.x = -PI / 2; ring.position.set(W.x0 * 10, 0.02, -W.y0 * 10); w.add(ring);
    this.obsG = new T.Group(); w.add(this.obsG); this.obstacles(); this.flags = W.flags.map((f, i) => { const g = new T.Group(); g.position.set(f.x * 10, 0, -f.y * 10); const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.4, 10), mat('#F8FAFD')); p.position.y = 1.7; p.castShadow = true; const t = canvas(128, 96, q => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, 128, 96); q.fillStyle = '#132029'; q.font = `800 72px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(i + 1, 64, 52); }), m = new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, roughness: 0.6 }), c = new T.Mesh(new T.PlaneGeometry(1.7, 1.2), m); c.position.set(0.9, 2.75, 0); c.castShadow = true; const r = new T.Mesh(new T.RingGeometry(1.7, 2, 40), new T.MeshBasicMaterial({ color: '#A65A22', transparent: true, opacity: 0.8 })); r.rotation.x = -PI / 2; r.position.y = 0.02; g.add(p, c, r); w.add(g); return { m, r }; });
    this.tr = new T.InstancedMesh(new T.CircleGeometry(0.11, 10), new T.MeshBasicMaterial({ color: '#A65A22', transparent: true, opacity: 0.75, depthWrite: false }), 900); this.tr.rotation.x = -PI / 2; this.tr.position.y = 0.03; this.tr.count = 0; this.tr.frustumCulled = false; w.add(this.tr);
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-0.13, 1); s.lineTo(0.13, 1); this.fan = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: '#2FD3C0', transparent: true, opacity: 0.25, side: T.DoubleSide, depthWrite: false })); this.fan.rotation.x = -PI / 2; this.fan.position.set(0, 2.1, -10); this.R.add(this.fan);
    this.spot = new T.SpotLight('#FFF6DC', 0, 16, 0.55, 0.6, 1.2); this.spot.position.set(0, 2.5, -8); this.spot.target.position.set(0, -4, -50); this.R.add(this.spot, this.spot.target); this.last = new V3(W.x * 10, 0, -W.y * 10);
  }
  obstacles() { const g = this.obsG; g.children.forEach(o => o.geometry.dispose()); g.clear(); this.lab.W.obs.forEach((o, i) => { const thin = o.w <= 0.12, h = thin ? 1.6 : 2.4, m = o.k === 'cyl' ? new T.Mesh(new T.CylinderGeometry(o.r * 10, o.r * 10, h, 32), mat(['#D8433A', '#1FA898'][i % 2], 0.55)) : new T.Mesh(new T.BoxGeometry(o.w * 10, h, o.d * 10), mat(thin ? '#FBFCFC' : ['#EE7F2F', '#3E86E0', '#9B6FDE'][i % 3], 0.6)); m.position.set(o.x * 10, h / 2, -o.y * 10); m.rotation.y = o.a || 0; m.castShadow = m.receiveShadow = true; g.add(m); }); }
  /* ---- fils */
  at(e) { const [id, t] = this.lab.S.split(e); if (id === 'n') { const p = this.uno.terms[t]; return new V3(p.x * NS + HOME.n[0], p.y * NS + HOME.n[1], p.z * NS + HOME.n[2]); } return new V3(...TP[e]); }
  wire(k, grow) {
    const x = this.wires[k]; if (x.m) { this.R.remove(x.m); x.m.geometry.dispose(); x.m = null; } if (!x.q.on) return; const a = this.at(x.q.a), b = this.at(x.q.b), n = (k % 5) * 0.28, h = Math.max(a.y, b.y) + 1.1 + Math.min(2, a.distanceTo(b) * 0.16) + n, m = a.clone().lerp(b, 0.5), low = a.y < 0 || b.y < 0;
    const c = new T.CatmullRomCurve3(low ? [a, new V3(a.x, a.y + 1, a.z), new V3(m.x, h * 0.75, m.z + 0.7), new V3(b.x, Math.max(0.9, b.y + 0.6), b.z + 0.5), b] : [a, new V3(a.x, a.y + 0.8, a.z), new V3(m.x, h, m.z), new V3(b.x, b.y + 0.8, b.z), b], false, 'centripetal'), g = new T.TubeGeometry(c, 40, 0.13, 7);
    x.mat = x.mat || new T.MeshStandardMaterial({ color: COLORS[x.q.c], roughness: 0.45, emissive: COLORS[x.q.c], emissiveIntensity: 0.08 }); x.m = new T.Mesh(g, x.mat); x.m.castShadow = true; x.m.userData.wire = k; this.R.add(x.m); if (grow) { const t = g.index.count; g.setDrawRange(0, 0); this.anim.push({ t: 0, d: 0.7, f: q => g.setDrawRange(0, Math.floor(t * q / 3) * 3) }); }
  }
  /* montage terminé ou exploration : le faisceau complet, pour l'allure */
  decor() { const d = root.HUB.L['M5-A06']; const S = new root.HubSim.Sim(d.p, root.HubLab.parseWires(d.w)), keep = this.lab, w = this.wires; if (!this.uno || !['u', 'l', 'z', 'b', 'd', 's', 'bat'].every(i => this.lab.on.has(i)) || this.md !== 'find') return; this.lab = { S }; this.wires = S.wires.map((q, k) => ({ q, k })); S.wires.forEach((_, k) => this.wire(k)); this.lab = keep; this.wires = w; }
  hi(k) { this.wires.forEach(x => { if (x.mat) x.mat.emissiveIntensity = x.k === k ? 0.9 : 0.08; }); }
  /* ---- gestes */
  mounted(slot, clicked) {
    if (clicked !== slot) { const a = this.tray[slot], b = this.tray[clicked], ga = this.P[slot].g, gb = this.P[clicked].g, p = ga.position.clone(); ga.position.copy(gb.position); gb.position.copy(p); this.tray[slot] = b; this.tray[clicked] = a; b.card.traverse(o => { o.userData.part = slot; }); a.card.traverse(o => { o.userData.part = clicked; }); }
    const o = this.P[slot].g, tr = this.tray[slot]; delete this.tray[slot]; tr.card.visible = false; this.ring(); this.w.updateMatrixWorld(true); this.R.attach(o); const p0 = o.position.clone(), q0 = o.quaternion.clone(), s0 = o.scale.x, p1 = new V3(...HOME[slot]), up = new V3(0, 1, 0).applyQuaternion(this.R.quaternion.clone().conjugate()).multiplyScalar(9), side = DIR[slot] ? new V3(DIR[slot] * 5, 0, 0) : new V3();
    const mid = p1.clone().add(/^w/.test(slot) ? side : up); this.anim.push({ t: 0, d: 1.25, f: k => { const e = k * k * (3 - 2 * k), a = Math.min(1, e / 0.7), b = Math.max(0, (e - 0.7) / 0.3); o.position.lerpVectors(p0, mid, a).addScaledVector(up, Math.sin(a * PI) * 0.6 * (1 - b)); if (b) o.position.lerpVectors(mid, p1, b); o.quaternion.copy(q0).slerp(new T.Quaternion(), a); o.scale.setScalar(s0 + (1 - s0) * a); if (slot === 'l') this.P.l.c.sd.forEach(q => { q.position.x = q.sx * (1.5 + 4.1 * a); }); }, end: () => { this.place(slot); if (this.lab.win) this.finish(); } });
  }
  finish() { for (const id in this.tray) { this.tray[id].card.visible = false; this.P[id].g.visible = false; } this.tray = {}; this.fz = 0; this.flip = 0; this.y = 2.5; this.stand.visible = true; const x = this.R.position.x, z = this.R.position.z; this.anim.push({ t: 0, d: 1.2, f: k => { this.R.position.x = x * (1 - k); this.R.position.z = z * (1 - k); this.stand.position.set(this.R.position.x, 0, this.R.position.z - 0.6); }, end: () => { this.frame(); this.st.touched = false; this.st.fit(); } }); }
  shake(id) { const g = this.P[id] && this.P[id].g; if (!g) return; const x = g.position.x; this.anim.push({ t: 0, d: 0.45, f: k => { g.position.x = x + Math.sin(k * 22) * (this.md === 'build' ? 0.22 : 0.5) * (1 - k); } }); }
  /* anneau d'aide autour de la pièce ou de la broche cherchée */
  ring(id) {
    if (!this.rg) { this.rg = new T.Mesh(new T.TorusGeometry(1, 0.07, 8, 48), new T.MeshBasicMaterial({ color: '#E08A45', transparent: true, depthTest: false })); this.rg.rotation.x = PI / 2; this.rg.renderOrder = 9; this.w.add(this.rg); } this.rg.visible = !!id; if (!id) return; const v = new V3();
    if (this.md === 'wire') { this.uno.terms[id] && v.copy(this.uno.terms[id]).applyMatrix4(this.uno.g.matrixWorld); this.rs = 0.42; } else { const b = bbox(this.P[id].g), s = b.getSize(new V3()); b.getCenter(v); v.y = this.md === 'build' ? 0.4 : v.y; this.rs = Math.max(s.x, s.z) * 0.62 + 0.25; } this.w.worldToLocal(v); this.rg.position.copy(v);
  }
  /* étiquette flottante sur une pièce trouvée */
  tag(id) { if (this.tags[id]) return; const n = this.N[id][this.ar ? 1 : 0], t = canvas(512, 112, g => { g.font = `600 46px ${FONT}`; const w = Math.min(500, g.measureText(n).width + 76); g.fillStyle = '#FBFCFC'; g.strokeStyle = '#CAD5DA'; g.lineWidth = 3; const a = 256 - w / 2, b = 256 + w / 2; g.beginPath(); g.arc(a + 44, 56, 42, Math.PI / 2, Math.PI * 1.5); g.arc(b - 44, 56, 42, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#132029'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 256, 58, 460); }), s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })), b = bbox(this.P[id].g), c = b.getCenter(new V3()); s.position.set(c.x, b.max.y + 0.45, c.z); this.w.worldToLocal(s.position); s.scale.set(3.3, 0.72, 1); s.renderOrder = 10; this.w.add(s); this.tags[id] = s; }
  pin(pt) { let m = 0.5, r = null; const v = new V3(); for (const t in this.uno.terms) { v.copy(this.uno.terms[t]).applyMatrix4(this.uno.g.matrixWorld); const d = Math.hypot(v.x - pt.x, v.z - pt.z); if (d < m) { m = d; r = t; } } return r; }
  frame() { const b = new T.Box3(), pts = this.st.pts = [], add = (x0, x1, y1, z0, z1) => { b.expandByPoint(new V3(x0, 0, z0)); b.expandByPoint(new V3(x1, y1, z1)); for (let i = 0; i < 8; i++) pts.push(new V3(i & 1 ? x1 : x0, i & 2 ? y1 : 0, i & 4 ? z1 : z0)); };
    if (this.md === 'drive') { const p = this.R.position; add(p.x - 4.6, p.x + 4.6, 1.6, p.z - 6.4, p.z + 1.8); } else { const x = this.R.position.x, z = this.R.position.z; if (this.md === 'wire') add(x - 4.4, x + 4.4, 3.4, -3.4, 3.6); else { const r = this.lab.on.has('wl') || this.md === 'find' ? 4.8 : 3.8; add(x - r, x + r, 3.4, z - 4.8, z + 4.8); } for (const id in this.tray || {}) { const t = this.tray[id]; add(t.x - 2.25, t.x + 2.25, 0.5, t.z - 2.15, t.z + 2.15); } } this.st.box = b; this.box = b; }
  up(dt, first) {
    this.t += dt; const S = this.lab.S, P = S.parts, R = this.R; for (const a of this.anim.slice()) { a.t = Math.min(1, a.t + dt / a.d); a.f(a.t); if (a.t >= 1) { this.anim.splice(this.anim.indexOf(a), 1); if (a.end) a.end(); } }
    if (this.rg && this.rg.visible) { const k = this.rs * (1 + Math.sin(this.t * 5) * 0.08); this.rg.scale.set(k, k, 1); }
    if (this.md !== 'drive') { const k = first ? 1 : Math.min(1, dt * 4); R.rotation.x += (this.fz - R.rotation.x) * k; R.position.y += (this.y - R.position.y + Math.sin(Math.abs(R.rotation.x - this.fz)) * 2) * k; }
    const on = P.n ? !!P.n.alive : false; if (this.nl && P.n) this.nl(P.n, { power: on, t: S.t }); else if (this.nl) this.nl({ led: 0 }, { power: false, t: 0 });
    if (this.P.l && P.l) { this.P.l.c.L.forEach(q => q.set(P.l.on || 0)); if (this.spot) this.spot.intensity = Math.min(1, P.l.on || 0) * 2.2; } if (this.P.b && P.b) this.P.b.c.ld.set(on && P.b.ok ? 0.35 + 0.35 * Math.sin(this.t * 9) : 0); if (this.P.s) { const z = P.s && P.s.o.on ? -0.45 : 0.45, k = this.P.s.c.kn; k.position.z += (z - k.position.z) * Math.min(1, dt * 16 + (first ? 1 : 0)); }
    if (this.P.z && P.z) this.P.z.c.rg.forEach((r, i) => { const k = (this.t * 2.2 + i / 3) % 1; r.material.opacity = P.z.f ? 1 - k : 0; r.scale.setScalar(0.7 + k * 2.2); r.position.y = 1.2 + k * 2; });
    if (this.md !== 'drive') return; const W = this.lab.W, x = W.x * 10, z = -W.y * 10; R.position.set(x, 0.485, z); R.rotation.y = W.a - PI / 2;
    this.P.wl.g.rotation.x -= (P.g.w || 0) * dt * 12.7; this.P.wr.g.rotation.x -= (P.h.w || 0) * dt * 12.7;
    const d = this.last, q = new V3(x, 0, z), m = q.clone().sub(d); if (m.lengthSq() > 0 && this.st.follow !== false) { if (m.length() > 2) m.multiplyScalar(1); this.st.cam.position.add(m); this.st.ctl.target.add(m); if (this.st.fly) { this.st.fly.a.add(m); this.st.fly.b.add(m); this.st.fly.tb.add(m); this.st.fly.ta.add(m); } } d.copy(q);
    const ping = P.u.ok && S.t - (P.u.ping === undefined ? -9 : P.u.ping) < 0.5, c = W.sonar(); this.fan.visible = ping; this.fan.scale.set(Math.min(c, 150), Math.min(c, 150), 1); this.fan.material.color.set(c < 25 ? '#FF6B5E' : '#2FD3C0');
    const M = new T.Matrix4(), tr = W.trail; for (let i = 0; i < tr.length; i++) this.tr.setMatrixAt(i, M.makeTranslation(tr[i][0] * 10, tr[i][1] * 10, 0)); this.tr.count = tr.length; this.tr.instanceMatrix.needsUpdate = true;
    const nx = W.flags.findIndex(f => !f.ok); this.flags.forEach((f, i) => { const ok = W.flags[i].ok; f.m.color.set(ok ? '#7BE0A0' : i === nx ? '#FFE08A' : '#FFFFFF'); f.r.material.color.set(ok ? '#2E9E57' : '#A65A22'); f.r.material.opacity = ok ? 0.5 : i === nx ? 0.65 + 0.35 * Math.sin(this.t * 5) : 0.25; });
  }
}
root.HubRoverView = RoverView;
})(window);

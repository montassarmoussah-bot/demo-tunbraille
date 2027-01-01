/* Hub STEM4ALL · établi 3D : tapis, lumières, fils, billes de courant, caméra, clics · by TunBraille · Project STEM4ALL */
(function (root) {
'use strict';
const T = root.THREE; if (!T) return;
const { build, mat } = root.HubParts, { COLORS } = root.HubLab, V3 = T.Vector3;
const still = () => root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calm === '1';

/* cadre arrondi posé à plat, pour montrer une zone */
const cadre = (w, d, e = 0.075, r = 0.12) => { const f = (s, a, b, q) => { s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b); s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b); return s; }, s = f(new T.Shape(), w / 2 + e, d / 2 + e, r + e); s.holes.push(f(new T.Path(), w / 2, d / 2, r)); return new T.ShapeGeometry(s, 8); };

class Stage {
  constructor(el, on) {
    this.el = el; this.on = on || {}; this.lang = 'ar';
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); /* couleurs des jetons affichées telles quelles */ r.outputEncoding = T.LinearEncoding; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.domElement.setAttribute('aria-hidden', 'true'); el.prepend(r.domElement);
    const s = this.s = new T.Scene();      // fond transparent : le quadrillage vient de la page
    this.cam = new T.PerspectiveCamera(32, 1, 0.5, 220); this.ctl = new T.OrbitControls(this.cam, r.domElement);
    Object.assign(this.ctl, { enableDamping: true, dampingFactor: 0.09, maxPolarAngle: 1.36, minPolarAngle: 0.05, minDistance: 5, maxDistance: 70, rotateSpeed: 0.7, zoomSpeed: 0.8 });
    this.hemi = new T.HemisphereLight('#FFFFFF', '#9AA8B2', 0.72); this.sun = new T.DirectionalLight('#FFFFFF', 0.5); this.sun.position.set(-9, 22, 10); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    const c = this.sun.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.far = 60; this.fill = new T.DirectionalLight('#DCE8FF', 0.14); this.fill.position.set(12, 9, -10); s.add(this.hemi, this.sun, this.sun.target, this.fill);
    const f = this.floor = new T.Mesh(new T.PlaneGeometry(160, 160), new T.ShadowMaterial({ opacity: 0.17 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f);
    this.world = new T.Group(); s.add(this.world); this.ray = new T.Raycaster(); this.ray.params.Line = { threshold: 0.2 }; this.lum = 1; this.fly = null; this.ptr = new T.Vector2();
    const ro = new ResizeObserver(() => this.resize()); ro.observe(el); this.resize(); this.events();
  }
  resize() { const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.box && !this.touched) { if (this.rv) this.rv.frame(); this.fit(true); } }
  clear() {
    const G = []; this.world.traverse(o => { if (o.userData.garde) G.push(o); }); G.forEach(o => o.parent.remove(o));
    this.world.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : [m]).forEach(x => { if (x && x.map && x.map.cv && !x.map.keep && x.map !== root.HubParts.glowTex()) { x.map.dispose(); x.dispose(); } }); });
    this.world.clear(); this.rep = null; this.col = {}; this.obj = {}; this.wires = []; this.hits = []; this.lab = null; this.rv = null; this.follow = true;
  }
  /* monte la scène d'une leçon */
  load(lab, lang, keep) {
    this.clear(); this.world.rotation.y = 0; this.world.updateMatrixWorld(true); this.lab = lab; this.lang = lang; const S = lab.S, box = new T.Box3(), pts = this.pts = [];
    if (lab.L.rv) { this.beads = null; this.rv = new root.HubRoverView(this, lab, lang); if (!keep || lab.L.rv === 'drive') { this.touched = false; this.fit(lab.L.rv === 'drive' && keep); } return; }
    const HM = lab.L.bb && root.HubMontage; if ((HM || lab.fiche) && root.HubCarte) root.HubCarte.decor(this.r);
    for (const id in S.parts) {
      const p = S.parts[id], pos = lab.partsDef[id][1] || [0, 0]; let c = HM && HM.piece(p, S, lang, lab); if (!c) { c = build(p, S, lang, pos[2]); c.g.position.set(pos[0], 0, pos[1]); c.g.rotation.y = -(pos[2] || 0) * Math.PI / 180; } this.world.add(c.g); c.g.updateMatrixWorld(true); this.obj[id] = c; this.hits.push(...c.hit);
      if (!c.nofit) { const b = new T.Box3(), q = new T.Box3(); c.g.traverse(o => { if (o.isMesh && !(o.material.depthWrite === false && !o.material.map)) { q.setFromObject(o); if (!q.isEmpty()) b.union(q); } }); (c.more || []).forEach(v => b.expandByPoint(v)); if (p.type === 'sonar' && !c.o.jsn && !c.o.ghost && !c.o.nu) b.expandByPoint(new V3(pos[0] + 5, 1, pos[1])); if (c.o.k === 'radar') { b.expandByPoint(new V3(pos[0] + 3, 1, pos[1] - 4)); b.expandByPoint(new V3(pos[0] - 3, 1, pos[1] - 4)); } box.union(b); for (let i = 0; i < 8; i++) pts.push(new V3(i & 1 ? b.max.x : b.min.x, i & 2 ? Math.min(b.max.y, 5.4) : 0, i & 4 ? b.max.z : b.min.z)); }
    }
    /* carte enfichée : chaque colonne connaît la broche qui la touche */
    const HQ = root.HubPlaque; if (HM && HQ && lab.trous) for (const id in lab.trous) if (S.parts[id].m.mcu) for (const t in lab.trous[id]) this.col[HQ.noeudDe(lab.trous[id][t])] = id + '.' + t;
    const geo = new T.SphereGeometry(0.115, 10, 8); this.beads = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: '#FFFFFF' }), Math.max(1, S.wires.length * 14)); this.beads.frustumCulled = false; this.beads.setColorAt(0, new T.Color('#fff')); this.world.add(this.beads);
    const used = {}; S.wires.forEach((w, k) => { if (w.c === '-') { this.wires.push(null); return; } const h = lab.bouts ? lab.bouts[k] : {}, a = this.pt(w.a, used, h.a), b = this.pt(w.b, used, h.b); this.wires.push({ w, k, a, b, ...this.bout(w.a, 'a'), ...this.bout(w.b, 'b'), u: Math.random(), col: COLORS[w.c] || '#888' }); this.draw(this.wires[k]); });
    this.box = box; if (!keep) { this.touched = false; this.fit(); }
    this.focusRing = null;
  }
  /* sens de départ d'un fil, et bout nu quand il est soudé à la pièce */
  bout(e, k) { const [id, t] = this.lab.S.split(e), c = this.obj[id]; const d = c.dirs && c.dirs[t] || c.sens; return { ['d' + k]: d && c.g.rotation.y ? d.clone().applyQuaternion(c.g.quaternion) : d, ['n' + k]: c.nu || c.nus && c.nus[t] }; }
  pt(e, used, trou) {
    const [id, t] = this.lab.S.split(e), c = this.obj[id]; if (trou) return root.HubCarte.trou(trou).applyMatrix4(c.g.matrixWorld); let p = c.terms[t]; used[e] = (used[e] || 0) + 1; if (c.alt && c.alt[t] && used[e] > 1) p = c.alt[t];
    p = p.clone(); if (used[e] > 1 && !c.alt) { const n = used[e] - 1, small = c.p.m.mcu; p.x += (n % 2 ? 1 : -1) * (small ? 0.05 : 0.1) * Math.ceil(n / 2); p.y += small ? 0.05 * n : 0.02 * n; } return p.applyMatrix4(c.g.matrixWorld);
  }
  draw(q) {
    if (this.lab.L.bb && root.HubMontage) return root.HubMontage.fil(this, q);
    if (q.m) { this.world.remove(q.g); q.m.geometry.dispose(); }
    const { a } = q, off = !q.w.on, b = off ? q.b.clone().add(new V3(0.35, 1.15, 0.5)) : q.b, d = a.distanceTo(b), h = Math.max(a.y, b.y) + 0.55 + Math.min(2.2, d * 0.16) + (q.k % 5) * 0.1, m = a.clone().lerp(b, 0.5);
    const n = new V3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(((q.k % 3) - 1) * 0.16 * Math.min(1, d / 4));
    q.curve = new T.CatmullRomCurve3([a, new V3(a.x, a.y + 0.42, a.z), new V3(a.x * 0.72 + m.x * 0.28 + n.x, h * 0.9, a.z * 0.72 + m.z * 0.28 + n.z), new V3(m.x + n.x, h, m.z + n.z), new V3(b.x * 0.72 + m.x * 0.28 + n.x, h * 0.9, b.z * 0.72 + m.z * 0.28 + n.z), new V3(b.x, b.y + 0.42, b.z), b], false, 'centripetal'); q.len = q.curve.getLength();
    const r = this.lab.S.parts[Object.keys(this.lab.S.parts).find(i => this.lab.S.parts[i].m.mcu)] ? 0.062 : 0.085, g = q.g = new T.Group(), M = q.mat || (q.mat = new T.MeshStandardMaterial({ color: q.col, roughness: 0.42, emissive: q.col, emissiveIntensity: 0.08 }));
    q.m = new T.Mesh(new T.TubeGeometry(q.curve, 56, r, 8), M); q.m.castShadow = true; q.m.userData.wire = q.k; g.add(q.m);
    [a, b].forEach(p => { const c = new T.Mesh(new T.CylinderGeometry(r * 1.7, r * 1.7, 0.34, 10), mat('#1B212B', 0.5)); c.position.set(p.x, p.y + 0.14, p.z); c.castShadow = true; c.userData.wire = q.k; g.add(c); });
    this.world.add(g);
  }
  rewire(k) { if (this.rv) this.rv.wire(k, true); else if (this.wires[k]) this.draw(this.wires[k]); }
  hi(k) { this.hk = k; if (this.rv) this.rv.hi(k); }
  /* cadrage : tout le montage tient dans la vue */
  fit(now) {
    const b = this.box; if (!b || b.isEmpty()) return; const c = b.getCenter(new V3()), dir = (this.lab.dir ? new V3(...this.lab.dir) : this.lab.L.ar ? new V3(0, 0.72, 1) : new V3(0, 1.06, 0.9)).normalize(), cam = this.cam.clone(), w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, demo = this.lab.demo; c.y = 0.4;
    /* marges en pixels pour les mesures (haut) et les boutons (bas) */
    const top = demo ? 14 : this.lab.L.va !== undefined || this.lab.L.p ? Math.min(74, h * 0.16) : 14, bot = this.lab.fiche ? 72 : demo ? 14 : this.rv && !this.lab.L.ar ? 68 : Math.min(60, h * 0.14), side = 16, x1 = 1 - side * 2 / w, y1 = 1 - top * 2 / h, y0 = -1 + bot * 2 / h, q = new V3(); let hi = 30;
    for (let k = 0; k < 5; k++) {
      let lo = 5; hi = 70; const span = d => { cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld(true); let a = 9, e = -9, f = 9, g = -9; for (const p of this.pts) { q.copy(p).project(cam); a = Math.min(a, q.x); e = Math.max(e, q.x); f = Math.min(f, q.y); g = Math.max(g, q.y); } return [a, e, f, g]; };
      for (let i = 0; i < 18; i++) { const d = (lo + hi) / 2, [a, e, f, g] = span(d); if (e - a < 2 * x1 && g - f < y1 - y0) hi = d; else lo = d; }
      const [a, e, f, g] = span(hi), t = Math.tan(this.cam.fov * Math.PI / 360) * hi, dx = (a + e) / 2 * t * this.cam.aspect, dy = ((f + g) / 2 - (y1 + y0) / 2) * t; c.x += dx; c.z -= dy / Math.max(0.35, dir.y);
    }
    const z = this.lab && this.lab.L.z ? 1 / this.lab.L.z * 0.82 : 1, to = c.clone().addScaledVector(dir, hi * z); this.sun.target.position.copy(c); if (now || still()) { this.cam.position.copy(to); this.ctl.target.copy(c); this.fly = null; } else { this.fly = { a: this.cam.position.lengthSq() < 1 ? to.clone().multiplyScalar(1.35) : c.clone().addScaledVector(new V3(0.75, 0.9, 0.8).normalize(), hi * 1.35), b: to, ta: this.ctl.target.clone(), tb: c, t: 0 }; }
  }
  /* rapproche la vue de quelques points, sans changer l'angle ; null : tout revoir */
  viser(P, marge = 1.5, haut) {
    if (!P) { this.touched = false; this.fit(); return; } const b = new T.Box3().setFromPoints(P), c = b.getCenter(new V3()), r = Math.max(1.1, b.getSize(new V3()).length() / 2) * marge, t = Math.tan(this.cam.fov * Math.PI / 360), d = Math.max(6, r / t / Math.min(1, this.cam.aspect)), dir = this.cam.position.clone().sub(this.ctl.target).normalize(); if (dir.y < 0.72) { dir.y = 0.95; dir.normalize(); } if (haut) dir.set(dir.x * 0.3, 1, Math.max(0.12, dir.z * 0.28)).normalize();
    const to = c.clone().addScaledVector(dir, d); this.touched = true; if (still()) { this.cam.position.copy(to); this.ctl.target.copy(c); this.fly = null; } else this.fly = { a: this.cam.position.clone(), b: to, ta: this.ctl.target.clone(), tb: c, t: 0 };
  }
  /* repères qui clignotent sur des trous ou des broches : [{ p, col, large }] */
  reperes(L) {
    if (this.rep) { this.world.remove(this.rep); this.rep.children.forEach(o => { o.geometry.dispose(); o.material.dispose(); }); this.rep = null; } if (!L || !L.length) return; const g = this.rep = new T.Group();
    L.forEach(q => { const m = new T.MeshBasicMaterial({ color: q.col || '#1456A6', transparent: true, opacity: 0.9, depthTest: false, side: T.DoubleSide }), o = new T.Mesh(q.cadre ? cadre(q.cadre[0], q.cadre[1]) : q.large ? new T.PlaneGeometry(q.large[0], q.large[1]) : new T.RingGeometry(0.13, 0.2, 28), m); o.rotation.x = -Math.PI / 2; o.position.copy(q.p); o.position.y += 0.03; o.renderOrder = q.large ? 6 : 7; o.userData.large = q.large; o.userData.op = q.op; o.raycast = () => {}; g.add(o); if (!q.large && !q.fixe && !q.cadre) { const h = new T.Mesh(new T.RingGeometry(0.2, 0.26, 28), m.clone()); h.rotation.x = -Math.PI / 2; h.position.copy(o.position); h.renderOrder = 7; h.userData.onde = 1; h.raycast = () => {}; g.add(h); } }); this.world.add(g);
  }
  view(top) { const c = this.ctl.target.clone(), d = this.cam.position.distanceTo(c); this.fly = { a: this.cam.position.clone(), b: c.clone().addScaledVector(top ? new V3(0, 1, 0.06).normalize() : new V3(0, 1.06, 0.9).normalize(), d), ta: this.ctl.target.clone(), tb: c, t: 0 }; this.touched = true; }
  zoom(k) { const o = this.cam.position.clone().sub(this.ctl.target).multiplyScalar(k); if (o.length() > 5 && o.length() < 70) { this.cam.position.copy(this.ctl.target).add(o); this.touched = true; } }
  turn(a) { const o = this.cam.position.clone().sub(this.ctl.target).applyAxisAngle(new V3(0, 1, 0), a); this.fly = { a: this.cam.position.clone(), b: this.ctl.target.clone().add(o), ta: this.ctl.target.clone(), tb: this.ctl.target.clone(), t: 0.2 }; this.touched = true; }
  pick(e) {
    const r = this.r.domElement.getBoundingClientRect(); this.ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); this.ray.setFromCamera(this.ptr, this.cam);
    const h = this.ray.intersectObject(this.world, true).filter(x => x.object.visible && !x.object.isInstancedMesh || x.object !== this.beads)[0]; if (!h) return null;
    const u = h.object.userData; if (u.wire !== undefined && (!this.rv || this.rv.md === 'drive')) return { wire: u.wire }; if (this.rv && u.wire !== undefined) return null; if (this.hits.includes(h.object)) return { part: u.part, key: u.key, press: !u.boot, boot: u.boot }; let o = h.object, zone; while (o && !o.userData.part) { zone = zone || o.userData.zone; o = o.parent; } return o ? { part: o.userData.part, pt: h.point, zone } : null;
  }
  events() {
    const el = this.r.domElement; let down = null, held = null;
    el.addEventListener('pointerdown', e => { if (!this.lab) return; const p = this.pick(e); down = { x: e.clientX, y: e.clientY, p }; /* pendant un montage, toucher un bouton ne l'enfonce pas : on vise peut-être le trou qu'il cache */ if (p && (p.press || p.boot) && !(this.on.monte && this.on.monte())) { this.ctl.enabled = false; held = p; this.on.press && this.on.press(p, true); } }, true);
    const up = e => { if (held) { this.on.press && this.on.press(held, false); held = null; this.ctl.enabled = true; } else if (down && e.type === 'pointerup' && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { if (down.p) this.on.click && this.on.click(down.p); else this.on.vide && this.on.vide(); } down = null; };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    this.ctl.addEventListener('start', () => { this.touched = true; this.fly = null; });
    let tm = 0; el.addEventListener('pointermove', e => { if (down || !this.lab || e.pointerType === 'touch' || performance.now() - tm < 60) return; tm = performance.now(); const p = this.pick(e); el.style.cursor = p && (p.wire !== undefined || p.press || p.boot || this.rv && this.rv.md !== 'drive' && p.part) ? 'pointer' : 'grab'; this.hk = p && p.wire !== undefined ? p.wire : null; this.on.hover && this.on.hover(p, e); });
    el.addEventListener('pointerleave', () => { this.hk = null; this.on.hover && this.on.hover(null); });
    el.addEventListener('wheel', e => { if (!e.ctrlKey && !document.fullscreenElement && !this.wheel) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  }
  frame(dt) {
    const L = this.lab; if (this.fly) { const f = this.fly; f.t = Math.min(1, f.t + dt / 1.1); const k = 1 - Math.pow(1 - f.t, 3); this.cam.position.lerpVectors(f.a, f.b, k); this.ctl.target.lerpVectors(f.ta, f.tb, k); if (f.t >= 1) this.fly = null; }
    this.ctl.update();
    if (this.rep) { const c = still(), t = this.rt = ((this.rt || 0) + dt) % 1.4; this.rep.children.forEach(o => { if (o.userData.large) o.material.opacity = o.userData.op || 0.3; else if (o.userData.onde) { const k = t / 1.4; o.scale.setScalar(c ? 1.2 : 1 + k * 1.1); o.material.opacity = c ? 0.5 : 1 - k; } }); }
    if (L) {
      const S = L.S; if (this.rv) this.rv.up(dt); for (const id in this.obj) { const c = this.obj[id]; if (c.up) c.up(S.parts[id], S, dt); }
      const hasLight = L.L.c && L.L.c.some(c => c.e === 'light'), goal = L.L.dark ? L.L.dark : hasLight ? 0.2 + 0.8 * Math.pow(S.env.light, 0.8) : 1; this.lum += (goal - this.lum) * Math.min(1, dt * 6); this.hemi.intensity = 0.72 * this.lum; this.sun.intensity = 0.5 * this.lum; this.fill.intensity = 0.14 * this.lum; const dk = Math.max(0, Math.round((1 - this.lum) * 120) / 100).toFixed(2); if (dk !== this.dk) { this.dk = dk; this.el.style.setProperty('--dk', Math.min(1, dk)); }
      if (!this.beads) { this.r.render(this.s, this.cam); return; }
      let n = 0; const M = new T.Matrix4(), v = new V3(), col = new T.Color(), calm = still();
      for (const q of this.wires) {
        if (!q) continue; const i = q.w.i || 0, a = Math.abs(i); q.mat.emissiveIntensity += ((this.hk === q.k ? 0.75 : 0.08) - q.mat.emissiveIntensity) * Math.min(1, dt * 14);
        if (!q.w.on) continue; let dir = 0, sp = 0, z = 1; if (a > 3e-6) { dir = Math.sign(i); sp = 0.5 + 0.75 * Math.log10(a / 3e-6); z = 0.75 + 0.14 * Math.log10(a / 3e-6); } else { const s = this.sig(q.w, S); if (s) { dir = s; sp = 4; z = 0.62; } }
        if (!dir) continue; if (!calm) q.u = (q.u + dir * sp * dt / q.len + 1) % 1; const cnt = Math.min(13, Math.max(2, Math.round(q.len / 1.1))); col.set(a > 3e-6 ? '#FFF3B8' : '#8FF5E6');
        for (let j = 0; j < cnt; j++) { q.curve.getPointAt((q.u + j / cnt) % 1, v); M.makeScale(z, z, z).setPosition(v); this.beads.setMatrixAt(n, M); this.beads.setColorAt(n, col); n++; }
      }
      this.beads.count = n; this.beads.instanceMatrix.needsUpdate = true; if (this.beads.instanceColor) this.beads.instanceColor.needsUpdate = true;
    }
    this.r.render(this.s, this.cam); if (this.on.image) this.on.image();
  }
  /* point 3D → place dans la scène, en pixels */
  ecran(p) { const v = p.clone().project(this.cam); return [(v.x + 1) / 2 * this.el.clientWidth, (1 - v.y) / 2 * this.el.clientHeight, v.z < 1]; }
  /* fil de données : impulsions visibles quand la broche vient d'agir */
  sig(w, S) { for (const [e0, d] of [[w.a, 1], [w.b, -1]]) { const e = this.col[e0] || e0, [id, t] = S.split(e), p = S.parts[id]; if (!p.m.mcu) continue; const n = root.HubSim.pinNum(p.type, t); if (n === null) continue; if (S.t - (p.act[n] === undefined ? -9 : p.act[n]) < 0.25) return d; } return 0; }
}
root.HubStage = Stage;
})(window);

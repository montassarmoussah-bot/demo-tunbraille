/* Hub STEM4ALL · rover NOQTA : déplacement, chocs et capteur dans l'arène (sans affichage) · by TunBraille · Project STEM4ALL
   Unités : mètres, radians. x vers la droite, y vers le haut du plan, a = 0 vers la droite, sens direct. */
(function (root) {
'use strict';
const V = 0.42, TRACK = 0.1655, R = 0.115;                // vitesse à pleine tension (m/s), voie utile, rayon du rover
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
/* obstacle : { k: 'box', x, y, w, d, a } ou { k: 'cyl', x, y, r } */
class World {
  constructor(o) { this.o = o; this.size = o.size || 3; this.obs = (o.obs || []).map(b => ({ ...b })); this.flags = (o.flags || []).map(f => ({ x: f[0], y: f[1], ok: false })); this.reset(); }
  reset() { Object.assign(this, this.o.start || { x: 0, y: -1, a: Math.PI / 2 }); this.x0 = this.x; this.y0 = this.y; this.a0 = this.a; this.v = 0; this.w = 0; this.t = 0; this.len = 0; this.turn = 0; this.hits = 0; this.touch = false; this.trail = [[this.x, this.y]]; this.far = 0; this.moved = 0; this.flags.forEach(f => { f.ok = false; }); }
  step(dt, wl, wr) {
    const l = clamp(wl, -1.3, 1.3) * V, r = clamp(wr, -1.3, 1.3) * V, v = this.v = (l + r) / 2, w = this.w = (r - l) / TRACK; this.t += dt;
    const am = this.a + w * dt / 2, px = this.x, py = this.y; this.x += Math.cos(am) * v * dt; this.y += Math.sin(am) * v * dt; this.a += w * dt; this.turn += w * dt;
    const was = this.touch; this.touch = false; for (let k = 0; k < 2; k++) this.collide(); if (this.touch && !was) this.hits++;
    const d = Math.hypot(this.x - px, this.y - py); this.len += d; this.far = Math.max(this.far, Math.hypot(this.x - this.x0, this.y - this.y0)); if (Math.abs(v) > 0.02 || Math.abs(w) > 0.1) this.moved = this.t;
    const q = this.trail[this.trail.length - 1]; if (Math.hypot(q[0] - this.x, q[1] - this.y) > 0.025) { this.trail.push([this.x, this.y]); if (this.trail.length > 900) this.trail.shift(); }
    const n = this.flags.find(f => !f.ok); if (n && Math.hypot(n.x - this.x, n.y - this.y) < 0.2) n.ok = true;
  }
  push(nx, ny, d) { this.x += nx * d; this.y += ny * d; this.touch = true; }
  collide() {
    const m = this.size / 2 - R; if (this.x > m) this.push(m - this.x, 0, 1); if (this.x < -m) this.push(-m - this.x, 0, 1); if (this.y > m) this.push(0, m - this.y, 1); if (this.y < -m) this.push(0, -m - this.y, 1);
    for (const o of this.obs) {
      const dx = this.x - o.x, dy = this.y - o.y;
      if (o.k === 'cyl') { const d = Math.hypot(dx, dy) || 1e-6; if (d < o.r + R) this.push(dx / d, dy / d, o.r + R - d); continue; }
      const c = Math.cos(o.a || 0), s = Math.sin(o.a || 0), u = dx * c + dy * s, v = -dx * s + dy * c, qx = clamp(u, -o.w / 2, o.w / 2), qy = clamp(v, -o.d / 2, o.d / 2); let ex = u - qx, ey = v - qy, d = Math.hypot(ex, ey);
      if (d >= R) continue; if (d < 1e-6) { const gx = o.w / 2 - Math.abs(u), gy = o.d / 2 - Math.abs(v); if (gx < gy) { ex = Math.sign(u) || 1; ey = 0; d = -gx; } else { ex = 0; ey = Math.sign(v) || 1; d = -gy; } } else { ex /= d; ey /= d; } this.push(ex * c - ey * s, ex * s + ey * c, R - d);
    }
  }
  /* distance le long d'un rayon (m) */
  ray(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a), H = this.size / 2; let t = Math.min(c > 0 ? (H - x) / c : c < 0 ? (-H - x) / c : 9, s > 0 ? (H - y) / s : s < 0 ? (-H - y) / s : 9);
    for (const o of this.obs) {
      if (o.k === 'cyl') { const dx = o.x - x, dy = o.y - y, p = dx * c + dy * s, q = o.r * o.r - (dx * dx + dy * dy - p * p); if (p > 0 && q > 0) { const k = p - Math.sqrt(q); if (k > 0 && k < t) t = k; } continue; }
      const C = Math.cos(o.a || 0), S = Math.sin(o.a || 0), X = (x - o.x) * C + (y - o.y) * S, Y = -(x - o.x) * S + (y - o.y) * C, u = c * C + s * S, v = -c * S + s * C; let lo = -1e9, hi = 1e9;
      for (const [p, d, h] of [[X, u, o.w / 2], [Y, v, o.d / 2]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(p) > h) { lo = 1; hi = 0; } continue; } const a1 = (-h - p) / d, b1 = (h - p) / d; lo = Math.max(lo, Math.min(a1, b1)); hi = Math.min(hi, Math.max(a1, b1)); }
      if (hi >= lo && lo > 0 && lo < t) t = lo;
    }
    return t;
  }
  /* capteur à ultrasons : le plus proche écho dans un faisceau de 15° (cm) */
  sonar() { const x = this.x + Math.cos(this.a) * 0.095, y = this.y + Math.sin(this.a) * 0.095; let m = 9; for (let i = -3; i <= 3; i++) m = Math.min(m, this.ray(x, y, this.a + i * 0.0436)); return m * 100; }
  home() { return Math.hypot(this.x - this.x0, this.y - this.y0); }
}
const api = { World, R };
if (typeof module !== 'undefined') module.exports = api; else root.HubRover = api;
})(typeof window !== 'undefined' ? window : globalThis);

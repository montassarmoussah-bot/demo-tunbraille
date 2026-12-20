/* Hub STEM4ALL · SignoBoard rév. D en 3D : la carte (image tirée de KiCad), ses 15 modules et la barrette de 44 broches · by TunBraille · Project STEM4ALL
   La carte est une pièce (signoboard). Les modules utilisés par l'activité sont des pièces du simulateur sans dessin propre :
   leurs bornes sont posées sur la barrette et la carte affiche leur état (LED, segments, écran, servo…). */
(function (root) {
'use strict';
const T = root.THREE, HP = root.HubParts, SB = root.HubSB; if (!T || !HP || !SB) return;
const { P, mat, canvas, glowTex, METAL, BRASS, DARK, FONT } = HP, V3 = T.Vector3;
const K = 0.01, Y0 = 0.5, PCB_T = 0.16, TOP = Y0 + PCB_T, HDR_H = 0.85;          // 1 unité du dessin = 0,1 mm ; la carte repose sur 4 entretoises
const G = SB.GEO, AT = ref => [G.pieces[ref].x, G.pieces[ref].y];                // positions des pièces, tirées du projet KiCad
const P2 = (x, y) => [(x - G.W / 2) * K, (y - G.H / 2) * K];
const pinPos = key => { const [x, z] = P2(...SB.PIN[key]); return new V3(x, TOP + HDR_H, z); };
const IMG = (document.currentScript && document.currentScript.src || '').replace(/js\/signoboard3d\.js.*$/, '') + 'img/signoboard_revD.png';
let TEX = null;                                                                     // le dessus de la carte : image plate tirée de KiCad (vernis bleu, dessins, pastilles)
const boardTex = () => {
  if (TEX) return TEX;
  TEX = new T.TextureLoader().load(IMG); if ('colorSpace' in TEX) TEX.colorSpace = T.SRGBColorSpace; TEX.anisotropy = 8; return TEX;
};

/* ------------------------------------------------------------ la carte */
P.signoboard = c => {
  const W = G.W * K, D = G.H * K, S = c.S;
  const side = mat('#173E82', 0.6);
  c.add(new T.BoxGeometry(W, PCB_T, D), [side, side, new T.MeshStandardMaterial({ map: boardTex(), roughness: 0.55, transparent: true }), side, side, side], 0, Y0 + PCB_T / 2, 0);
  G.trous.forEach(([x, y]) => { const [px, pz] = P2(x, y); c.cyl(0.2, Y0, METAL(), px, 0, pz); });
  const put = (geo, m, x, y, h) => { const [px, pz] = P2(x, y); return c.add(geo, typeof m === 'string' ? mat(m) : m, px, TOP + h, pz); };
  const putAt = (geo, m, ref, h, dx = 0, dy = 0) => { const [x, y] = AT(ref); return put(geo, m, x + dx, y + dy, h); };
  /* barrette : un support noir par groupe, une broche dorée par trou ; à droite, les deux broches + (5V) et − (GND) */
  Object.values(SB.HDR).forEach(h => { const x0 = h.xs[0], xn = h.xs[h.xs.length - 1]; put(new T.BoxGeometry((xn - x0 + 26) * K, HDR_H, 26 * K), '#15191C', (x0 + xn) / 2, h.yP, HDR_H / 2); });
  ['J12', 'J13'].forEach(r => putAt(new T.BoxGeometry(0.26, HDR_H, 0.26), '#15191C', r, HDR_H / 2));
  const pins = Object.keys(SB.PIN), hm = new T.InstancedMesh(new T.BoxGeometry(0.08, 0.04, 0.08), mat('#D2AE62', 0.35, 0.6), pins.length), M4 = new T.Matrix4();
  pins.forEach((k, i) => { const v = pinPos(k); M4.makeTranslation(v.x, v.y + 0.005, v.z); hm.setMatrixAt(i, M4); }); c.g.add(hm);
  const led = (ref, col, r, dx = 0) => { const [x, y] = AT(ref), [px, pz] = P2(x + dx, y); return c.led(px, TOP, pz, col, r); };
  const on = led('D3', 'green', 0.15); led('D27', 'red', 0.15);                     // LED verte « ça va », LED rouge de l'alarme
  /* A, B, C, D : LED 5 mm */
  const L = { 'A.L': led('D4', 'red', 0.25), 'B.R': led('D5', 'red', 0.25), 'B.B': led('D6', 'blue', 0.25), 'C.R': led('D7', 'red', 0.25), 'C.J': led('D8', 'yellow', 0.25), 'C.V': led('D9', 'green', 0.25), D: led('D10', 'white', 0.25) };
  /* E : HC-SR04 debout dans son support, capteurs tournés vers le haut de la carte ; une main qui s'approche */
  const SOC = HDR_H + 0.25;                                                         // dessous d'un module enfiché
  putAt(new T.BoxGeometry(1.02, HDR_H, 0.26), '#15191C', 'J1', HDR_H / 2);
  const [ex, ez] = P2(...AT('J1')); c.box(4.5, 2.0, 0.16, mat('#1F5FBF', 0.5), ex, TOP + SOC + 1.0, ez);
  [-1.3, 1.3].forEach(dx => { const t = c.add(new T.CylinderGeometry(0.8, 0.8, 1.2, 28), METAL(), ex + dx, TOP + SOC + 1.0, ez - 0.68); t.rotation.x = Math.PI / 2; const m = c.add(new T.CylinderGeometry(0.66, 0.66, 0.03, 24), mat('#23272B', 0.9), ex + dx, TOP + SOC + 1.0, ez - 1.3); m.rotation.x = Math.PI / 2; });
  const hand = c.add(new T.BoxGeometry(3.4, 2.6, 0.14), mat('#9FB4C4', 0.6, 0, { transparent: true, opacity: 0.55, depthWrite: false }), ex, TOP + 1.6, ez - 4); hand.castShadow = false; hand.visible = false;
  const beam = c.add(new T.PlaneGeometry(1.6, 1), new T.MeshBasicMaterial({ color: '#22A6B3', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }), ex, TOP + 1.9, ez - 1); beam.rotation.x = -Math.PI / 2; beam.castShadow = false;
  /* F : Bluetooth HC-05 debout */
  putAt(new T.BoxGeometry(1.52, HDR_H, 0.26), '#15191C', 'J2', HDR_H / 2);
  const [fx, fz] = P2(...AT('J2')); c.box(1.55, 3.7, 0.16, mat('#1F5FBF', 0.5), fx, TOP + SOC + 1.85, fz); c.box(1.3, 2.65, 0.2, mat('#1E6B5A', 0.5), fx, TOP + SOC + 2.35, fz - 0.18);
  const bl = c.led(fx + 0.45, TOP + SOC + 0.45, fz - 0.12, 'red', 0.06);
  /* G : afficheur 7 segments de 0,56 pouce */
  putAt(new T.BoxGeometry(1.26, 0.8, 1.9), mat('#E9E9E4', 0.6), 'U1', 0.4);
  const [gx, gy] = AT('U1');
  const seg = [[0, -72, 1], [40, -36, 0], [40, 36, 0], [0, 72, 1], [-40, 36, 0], [-40, -36, 0], [0, 0, 1]].map(([dx, dy, hz]) => { const m = mat('#3A1414', 0.5, 0, { emissive: '#FF1A0A', emissiveIntensity: 0 }); put(new T.BoxGeometry(hz ? 0.55 : 0.1, 0.02, hz ? 0.1 : 0.6), m, gx + dx, gy + dy, 0.81); return m; });
  const dpM = mat('#3A1414', 0.5, 0, { emissive: '#FF1A0A', emissiveIntensity: 0 }); put(new T.CylinderGeometry(0.06, 0.06, 0.02, 12), dpM, gx + 58, gy + 82, 0.81); seg.push(dpM);
  /* H : écran OLED posé à plat sur son support, redessiné à chaque nouvelle image du programme */
  putAt(new T.BoxGeometry(1.02, HDR_H, 0.26), '#15191C', 'J3', HDR_H / 2);
  const [hx, hy] = AT('J3'); put(new T.BoxGeometry(2.73, 0.16, 2.78), '#1F4E9B', hx, hy - 16 + 139, SOC + 0.08); put(new T.BoxGeometry(2.67, 0.1, 1.93), mat('#05070B', 0.3), hx, hy - 16 + 46 + 96, SOC + 0.21);
  const ot = canvas(256, 128, g => { g.fillStyle = '#03070F'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#4C6A7A'; g.font = `700 22px ${FONT}`; g.textAlign = 'center'; g.fillText('SignoBoard', 128, 58); g.font = `16px ${FONT}`; g.fillText('by TunBraille', 128, 86); }); ot.magFilter = T.NearestFilter;
  const scr = c.add(new T.PlaneGeometry(2.17, 1.09), new T.MeshBasicMaterial({ map: ot }), ...(() => { const [px, pz] = P2(hx, hy - 16 + 46 + 90); return [px, TOP + SOC + 0.27, pz]; })()); scr.rotation.x = -Math.PI / 2; scr.castShadow = false;
  /* I : joystick soudé sur la carte : potentiomètres vert et rouge, bouton à droite, manette au centre */
  const [jx, jy] = G.manette; put(new T.BoxGeometry(1.5, 0.9, 1.5), mat('#E8E8E4', 0.5), jx, jy, 0.45);
  put(new T.BoxGeometry(0.33, 0.8, 0.84), mat('#2E9A4E', 0.5), jx - 100, jy, 0.4); put(new T.BoxGeometry(0.84, 0.8, 0.33), mat('#C42A22', 0.5), jx, jy - 100, 0.4); put(new T.BoxGeometry(0.6, 0.4, 1.04), '#15191C', jx + 112, jy, 0.2);
  const joy = new T.Group(); { const [px, pz] = P2(jx, jy); joy.position.set(px, TOP + 0.95, pz); } c.g.add(joy);
  c.add(new T.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2A2D31', 0.6), 0, 0, 0, joy); c.add(new T.CylinderGeometry(0.2, 0.2, 0.75, 12), mat('#2A2D31', 0.5), 0, 0.4, 0, joy);
  const cap = c.add(new T.CylinderGeometry(1.0, 1.0, 0.6, 32), mat('#1B1D20', 0.8), 0, 0.95, 0, joy);
  /* J : bouton rond B1, bouton carré B2 ; entre les deux, le buzzer de l'alarme */
  ['SW1', 'SW2'].forEach(r => putAt(new T.BoxGeometry(1.2, 0.5, 1.2), '#1E2226', r, 0.25));
  const b1 = putAt(new T.CylinderGeometry(0.55, 0.55, 0.3, 28), mat('#1D2329', 0.45, 0, { emissive: '#F2C230', emissiveIntensity: 0 }), 'SW1', 0.65), b2 = putAt(new T.BoxGeometry(1.05, 0.3, 1.05), mat('#1D2329', 0.45, 0, { emissive: '#F2C230', emissiveIntensity: 0 }), 'SW2', 0.65);
  putAt(new T.CylinderGeometry(0.45, 0.45, 0.55, 28), '#141518', 'BZ2', 0.27);
  /* K : photorésistance et halo de lumière */
  putAt(new T.CylinderGeometry(0.25, 0.25, 0.2, 24), '#D98A3A', 'R27', 0.1);
  const sun = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: '#FFD34D', transparent: true, opacity: 0, depthWrite: false })); { const [px, pz] = P2(...AT('R27')); sun.position.set(px, TOP + 1.6, pz); } sun.scale.set(3, 3, 1); c.g.add(sun);
  /* M : DHT11 debout dans son support, grille tournée vers le thermomètre */
  putAt(new T.BoxGeometry(0.78, HDR_H, 0.26), '#15191C', 'J6', HDR_H / 2);
  const dt = canvas(120, 156, (g, w, h) => { g.fillStyle = '#2E7DD1'; g.fillRect(0, 0, w, h); g.fillStyle = '#1D5FA8'; for (let r = 0; r < 6; r++) for (let q = 0; q < 4; q++) g.fillRect(10 + q * 27, 12 + r * 22, 19, 12); }), dm = mat('#2E7DD1', 0.6);
  { const [px, pz] = P2(...AT('J6')); c.box(1.4, 2.7, 0.16, mat('#1F5FBF', 0.5), px, TOP + SOC + 1.35, pz); c.add(new T.BoxGeometry(1.2, 1.55, 0.55), [dm, dm, dm, dm, dm, new T.MeshStandardMaterial({ map: dt, roughness: 0.6 })], px, TOP + SOC + 1.65, pz - 0.36); }
  /* N : buzzer et vibreur, sélecteur VOL (fort, doux, muet) */
  putAt(new T.CylinderGeometry(0.6, 0.6, 0.95, 32), '#141518', 'BZ1', 0.47);
  const rings = [0, 1, 2].map(() => { const m = c.add(new T.TorusGeometry(0.62, 0.035, 6, 40), new T.MeshBasicMaterial({ color: '#A77BE6', transparent: true, opacity: 0, depthWrite: false }), ...(() => { const [px, pz] = P2(...AT('BZ1')); return [px, TOP + 1.0, pz]; })()); m.rotation.x = Math.PI / 2; m.castShadow = false; return m; });
  const vib = putAt(new T.CylinderGeometry(0.5, 0.5, 0.27, 28), mat('#BFC5CB', 0.3, 0.6), 'M1', 0.14, 60), vx = vib.position.x;
  putAt(new T.BoxGeometry(1.7, 0.55, 0.62), '#2A2F34', 'SW3', 0.28); putAt(new T.BoxGeometry(0.26, 0.3, 0.2), '#F1F1EA', 'SW3', 0.65, -50);
  /* L : la puce des moteurs est dessous ; on voit les deux borniers à vis et la LED VM */
  ['J7', 'J8'].forEach(r => { putAt(new T.BoxGeometry(1.02, 1.0, 0.98), mat('#3FAE5C', 0.55), r, 0.5); [-25.4, 25.4].forEach(dx => putAt(new T.CylinderGeometry(0.2, 0.2, 0.06, 16), METAL(), r, 1.02, dx, -15)); });
  const vm = led('D21', 'green', 0.15);
  /* cavalier NIVEAU (5 V ou 3,3 V), connecteurs des servos et leur cavalier, prise 7–12 V */
  putAt(new T.BoxGeometry(0.26, HDR_H, 0.78), '#0E1113', 'JP1', HDR_H / 2); putAt(new T.BoxGeometry(0.3, 0.5, 0.55), '#2F6FDB', 'JP1', HDR_H + 0.05, 0, -12.7);
  ['J9', 'J10'].forEach(r => putAt(new T.BoxGeometry(0.78, 0.25, 0.26), '#15191C', r, 0.13)); putAt(new T.BoxGeometry(0.26, 0.25, 0.78), '#15191C', 'JP2', 0.13);
  put(new T.BoxGeometry(1.4, 1.1, 0.9), '#1A1D20', AT('J11')[0] + 35, AT('J11')[1], 0.55);
  /* boutons et joystick : un clic dans la scène appuie */
  const who = key => Object.keys(S.parts).find(i => S.parts[i].o.sb && Object.values(S.parts[i].o.sb).includes(key));
  [[b1, 'J.B1'], [b2, 'J.B2'], [cap, 'I.SW']].forEach(([m, k]) => { const id = who(k); if (id) { m.userData.part = id; c.hit.push(m); } });
  c.terms['5v'] = pinPos('ALIM.5V'); c.terms.gnd = pinPos('ALIM.GND');
  let ov = -1, t0 = 0;
  c.up = (p, S2, dt2) => {
    t0 += dt2 || 0.016; on.set(p.on ? 0.6 : 0);
    for (const id in S2.parts) {
      const q = S2.parts[id], sb = q.o.sb; if (!sb) continue;
      if (q.type === 'ledmod') { if (q.o.vib) vib.position.x = vx + (q.on > 0.2 ? Math.sin(t0 * 90) * 0.05 : 0); else if (L[sb.sig]) L[sb.sig].set(q.on || 0); }
      else if (q.type === 'rgbmod') { const v = q.rgb || [0, 0, 0]; if (sb.r === 'D.R') { const m = Math.max(...v); L.D.set(m * 1.1, m ? v.map(x => x / m) : [1, 1, 1]); } else Object.entries(sb).forEach(([t, k]) => { if (L[k]) L[k].set(v['rgb'.indexOf(t)] * 1.1); }); }
      else if (q.type === 'seg7') (q.seg || []).forEach((v, i) => { seg[i].emissiveIntensity = v * 2.2; });
      else if (q.type === 'sonar') { hand.visible = true; const d = Math.min(60, Math.max(2, S2.env.dist || 30)); hand.position.z = ez - 0.8 - d * 0.12; beam.scale.y = d * 0.12; beam.position.z = ez - 0.8 - d * 0.06; beam.material.opacity = q.ok ? 0.16 : 0; }
      else if (q.type === 'bt') bl.set(q.ok ? (Math.sin(t0 * 12) > 0 ? 0.9 : 0) : 0);
      else if (q.type === 'oled') { const s = q.src; if (s && s.v !== ov) { ov = s.v; const g = ot.g; g.fillStyle = '#03070F'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#9FE8FF'; for (let i = 0; i < 8192; i++) if (s.buf[i]) g.fillRect((i & 127) * 2, (i >> 7) * 2, 2, 2); ot.needsUpdate = true; } }
      else if (q.type === 'potmod') { const a = (q.o.x - 0.5) * 0.7; if (sb.out === 'I.X') joy.rotation.z = -a; else joy.rotation.x = a; }
      else if (q.type === 'btnmod') { const m = sb.out === 'J.B1' ? b1 : sb.out === 'J.B2' ? b2 : cap; m.position.y = m.userData.y0 === undefined ? (m.userData.y0 = m.position.y) : m.userData.y0 - (q.down ? 0.1 : 0); if (m.material.emissive) m.material.emissiveIntensity = q.down ? 0.5 : 0; }
      else if (q.type === 'ldrmod') sun.material.opacity = Math.min(0.9, (S2.env.light === undefined ? 0.6 : S2.env.light) * 0.9);
      else if (q.type === 'buzzer') rings.forEach((r, i) => { const k = (t0 * 1.6 + i / 3) % 1; r.scale.setScalar(1 + k * 1.8); r.material.opacity = q.f ? (1 - k) * 0.8 : 0; });
      else if (q.type === 'l298') vm.set(S2.power ? 0.6 : 0);
    }
  };
};

/* ------------------------------------------------------------ un module de la carte : bornes sur la barrette, dessin par la carte */
P.sbmod = c => {
  const o = c.o, off = o.at || [0, 0], loc = v => new V3(v.x - off[0], v.y, v.z - off[1]);
  c.nofit = !o.at;
  if (o.at && P[c.p.type]) {
    /* pièce hors de la carte (servo SG90, moteur TT) : son dessin habituel, et un câble jusqu'à son connecteur */
    P[c.p.type](c); c.done(); const from = Object.values(c.terms).reduce((a, v) => a.add(v), new V3()).multiplyScalar(1 / Math.max(1, Object.keys(c.terms).length));
    const [tx, tz] = P2(...AT(c.p.type === 'servo' ? (o.sb.sig === 'O.S2' ? 'J10' : 'J9') : (o.tag === 'M2' ? 'J8' : 'J7'))), to = new V3(tx - off[0], TOP + 0.4, tz - off[1]), mid = from.clone().lerp(to, 0.5); mid.y = Math.max(from.y, to.y) + 1.2;
    const cv = new T.CatmullRomCurve3([from, mid, to]); [-0.07, 0, 0.07].forEach((d, i) => { const q = cv.getPoints(24).map(v => v.clone().add(new V3(d, 0, 0))); const m = c.add(new T.TubeGeometry(new T.CatmullRomCurve3(q), 40, 0.05, 6), mat(c.p.type === 'servo' ? ['#7A4A21', '#D83A34', '#F2842B'][i] : ['#D83A34', '#20262B', '#20262B'][i], 0.5)); m.castShadow = true; if (c.p.type !== 'servo' && i === 2) m.visible = false; });
  }
  c.terms = {}; for (const [t, key] of Object.entries(o.sb || {})) c.terms[t] = loc(pinPos(key));
  if (o.at) c.hit = c.hit.filter(m => m.userData.part === c.p.id);
};
})(window);

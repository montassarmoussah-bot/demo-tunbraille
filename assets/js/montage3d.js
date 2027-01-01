/* Hub STEM4ALL · montages sur la plaque d'essai : pièces à vraies pattes, fils à connecteurs, repères et étiquettes · by TunBraille · Project STEM4ALL
   HubMontage.piece(p, S, lang, lab) construit une pièce : ses pattes entrent dans les trous donnés par lab.trous[id].
   HubMontage.fil(stage, q) dessine un fil mâle-mâle entre une broche et un trou. */
(function (root) {
'use strict';
const T = root.THREE, HC = root.HubCarte, HP = root.HubParts; if (!T || !HC) return;
const { K, PAS, M, ALU, NOIR, OR, mk, box, cyl, pave, serie, dessus, ecrit, mm, HB } = HC, V3 = T.Vector3, PI = Math.PI, UP = new V3(0, 1, 0);
const LEDC = { red: ['#E5342B', '#FF2A1F'], green: ['#23A559', '#18E05A'], yellow: ['#F2B01E', '#FFC400'], blue: ['#2F6BEF', '#2E6BFF'], white: ['#F1F4F8', '#FFF3D6'], orange: ['#F07A1E', '#FF7A00'] };
const BAGUE = ['#1B1B1B', '#7A4A21', '#D32F2F', '#F57C00', '#F4CB2F', '#2E9E4F', '#2468D8', '#8B4FD0', '#8A9099', '#F7F7F7'];

/* patte de métal qui suit des points ; ses coudes sont arrondis */
const patte = (g, pts, r = 0.036) => { const c = new T.CurvePath(), P = pts.map(p => new V3(...p)); let a = P[0]; for (let i = 1; i < P.length - 1; i++) { const u = P[i - 1].clone().sub(P[i]), v = P[i + 1].clone().sub(P[i]), d = Math.min(0.13, u.length() / 2, v.length() / 2), b = P[i].clone().addScaledVector(u.normalize(), d), e = P[i].clone().addScaledVector(v.normalize(), d); c.add(new T.LineCurve3(a, b)); c.add(new T.QuadraticBezierCurve3(b, P[i], e)); a = e; } c.add(new T.LineCurve3(a, P[P.length - 1])); return mk(g, new T.TubeGeometry(c, 14 * P.length, r, 7), ALU()); };

/* ------------------------------------------------------------ pièces piquées dans la plaque : H[patte] = position du trou */
const POSE = {
  res(c, H) {
    const g = c.g, a = H.a, b = H.b, m = a.clone().lerp(b, 0.5), d = b.clone().sub(a), n = d.length() || 0.001, gr = c.o.big ? 2 : 1, y = HB + 0.24 * gr, q = new T.Group(), pattes = []; g.add(q); q.position.set(m.x, y, m.z); q.rotation.y = -Math.atan2(d.z, d.x);
    const f = [[0, -0.5], [0.12, -0.5], [0.185, -0.44], [0.195, -0.34], [0.15, -0.24], [0.15, 0.24], [0.195, 0.34], [0.185, 0.44], [0.12, 0.5], [0, 0.5]].map(p => new T.Vector2(p[0], p[1])), s = 0.98 * gr, L = mk(q, new T.LatheGeometry(f, 32), M('#E0C594', 0.45, 0, 0.3)); L.rotation.z = -PI / 2; L.scale.setScalar(s);
    const an = [-0.36, -0.13, 0.05, 0.36].map((x, i) => { const R = (i % 3 ? 0.154 : 0.199) * gr, o = mk(q, new T.CylinderGeometry(R, R, 0.075 * gr, 28), new T.MeshStandardMaterial({ roughness: 0.4 }), x * s, 0, 0); o.rotation.z = PI / 2; return o; }), e = Math.min(0.48 * gr, n / 2 - 0.05);
    [[a, -1], [b, 1]].forEach(([t, k]) => { const u = d.clone().normalize().multiplyScalar(k * e); pattes.push(patte(g, [[m.x + u.x, y, m.z + u.z], [t.x, y, t.z], [t.x, HB - 0.2, t.z]], 0.036 * (gr > 1 ? 1.4 : 1))); }); let R = -1, lien = null; c.haut = new V3(m.x, y + 0.2 * gr, m.z);
    /* moins d'un ohm : un simple fil a pris la place de la résistance */
    const fil1 = () => lien || (lien = mk(g, new T.TubeGeometry(new T.CatmullRomCurve3([new V3(a.x, HB - 0.2, a.z), new V3(a.x, HB + 0.42, a.z), new V3(m.x, HB + 0.72, m.z), new V3(b.x, HB + 0.42, b.z), new V3(b.x, HB - 0.2, b.z)]), 40, 0.06, 8), M('#E23B3B', 0.45)));
    c.up = p => { if (p.o.r === R) return; R = p.o.r; const f = R < 1; q.visible = !f; pattes.forEach(o => { o.visible = !f; }); if (f) { fil1().visible = true; return; } if (lien) lien.visible = false; let k = Math.floor(Math.log10(R)) - 1, v = Math.round(R / 10 ** k); if (v >= 100) { v /= 10; k++; } [BAGUE[v / 10 | 0], BAGUE[v % 10], k < 0 ? '#C9A227' : BAGUE[k], '#C9A227'].forEach((x, i) => an[i].material.color.set(x)); };
  },
  led(c, H) {
    const g = c.g, a = H.a, k = H.k, m = a.clone().lerp(k, 0.5), y = HB + 0.62, q = new T.Group(); g.add(q); q.position.set(m.x, y, m.z); q.rotation.y = -Math.atan2(k.z - a.z, k.x - a.x); let col = c.o.c || 'red';
    const [A, B] = LEDC[col], mt = new T.MeshStandardMaterial({ color: A, roughness: 0.16, transparent: true, opacity: 0.86, emissive: B, emissiveIntensity: 0, envMap: HC.decor.env, envMapIntensity: 0.6 }), r = 0.36;
    /* collerette avec son bord plat du côté −, corps, dôme */
    const s = new T.Shape(), f = 0.5; s.absarc(0, 0, r * 1.17, f, PI * 2 - f, false); s.closePath(); const col0 = new T.ExtrudeGeometry(s, { depth: 0.11, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 36 }); col0.rotateX(-PI / 2); mk(q, col0, mt); mk(q, new T.CylinderGeometry(r, r, 0.56, 36, 1, true), mt, 0, 0.4, 0); mk(q, new T.SphereGeometry(r, 36, 16, 0, PI * 2, 0, PI / 2), mt, 0, 0.68, 0);
    box(q, 0.05, 0.42, 0.05, ALU(), -0.13, 0.05, 0); const en = box(q, 0.24, 0.16, 0.08, ALU(), 0.09, 0.42, 0); en.rotation.z = -0.35; box(q, 0.05, 0.38, 0.05, ALU(), 0.13, 0.05, 0);
    const gl = new T.Sprite(new T.SpriteMaterial({ map: HP.glowTex(), color: B, transparent: true, opacity: 0, depthWrite: false })); gl.position.y = 0.6; q.add(gl);
    const w = 0.13, cs = Math.cos(q.rotation.y), sn = -Math.sin(q.rotation.y); [[a, -1], [k, 1]].forEach(([t, z]) => patte(g, [[m.x + z * w * cs, y + 0.03, m.z + z * w * sn], [m.x + z * w * cs, y - 0.12, m.z + z * w * sn], [t.x, y - 0.26, t.z], [t.x, HB - 0.2, t.z]])); c.haut = new V3(m.x, y + 1.05, m.z);
    const fum = mk(q, new T.SphereGeometry(0.2, 10, 8), new T.MeshStandardMaterial({ color: '#6B7280', transparent: true, opacity: 0.5 }), 0, 1.3, 0); fum.castShadow = false; let v = 0;
    const r0 = q.rotation.y; c.up = (p, S) => { q.rotation.y += (r0 + (p.o.flip ? PI : 0) - q.rotation.y) * 0.18; if (p.o.c !== col) { col = p.o.c; mt.color.set(LEDC[col][0]); mt.emissive.set(LEDC[col][1]); gl.material.color.set(LEDC[col][1]); } v = p.on || 0; mt.emissiveIntensity = v * 1.25; gl.material.opacity = Math.min(0.85, v * 0.7); gl.scale.setScalar(1.7 + 1.1 * Math.min(1, v)); fum.visible = !!p.burnt; if (p.burnt) { mt.color.set('#4B4038'); fum.position.y = 1.2 + (S.t * 0.6) % 0.8; } else if (c.brule) mt.color.set(LEDC[col][0]); c.brule = p.burnt; };
  }
};

/* ------------------------------------------------------------ pièces posées à côté : elles arrivent avec leur propre câble */
const SW = mm(22.8), SD = mm(12.2), SH = mm(22.6);
/* corps du micro-servo, axe vers le haut ; renvoie le bras, qui tourne autour de l'axe */
function corpsServo(g, nu) {
    const bl = M('#2E63D8', 0.34, 0, 0.5), w = SW, d = SD, h = SH, bc = M('#F4F6F8', 0.45, 0, 0.3), vs = M('#AEB6C0', 0.35, 0.8, 0.9); pave(g, w, h, d, bl, 0, 0, 0, 0.05); pave(g, mm(32.2), mm(2.4), d, bl, 0, mm(15.6), 0, 0.04);
    [-1, 1].forEach(s => { cyl(g, mm(1.9), 0.03, M('#1B2C5C', 0.8), s * mm(13.9), mm(18) - 0.012, 0); cyl(g, mm(1.7), mm(1.3), vs, s * mm(13.9), mm(18), 0); box(g, mm(2.4), 0.012, 0.05, NOIR(), s * mm(13.9), mm(19.3), 0); });
    cyl(g, mm(5.9), mm(4.2), bl, mm(5.4), h, 0, undefined, 36); cyl(g, mm(2.7), mm(4.2), bl, mm(-1.2), h, 0, undefined, 28); cyl(g, mm(2.3), mm(3), bc, mm(5.4), h + mm(4.2), 0);
    { const t = HP.canvas(512, 256, k => { k.fillStyle = '#F7F9FB'; k.fillRect(0, 0, 512, 256); k.fillStyle = '#1E4FC0'; k.fillRect(0, 0, 512, 54); k.font = `700 100px ${HP.FONT}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#142844'; k.fillText('SG90', 256, 134); k.font = `600 34px ${HP.FONT}`; k.fillText('MICRO SERVO 9 g', 256, 210); }), q = new T.Mesh(new T.PlaneGeometry(w * 0.82, h * 0.46), new T.MeshStandardMaterial({ map: t, roughness: 0.5 })); q.position.set(0, h * 0.36, d / 2 + 0.006); q.receiveShadow = true; g.add(q); }
    /* bras blanc percé : 0° à droite, 180° à gauche */
    const b = new T.Group(); b.position.set(mm(5.4), h + mm(6.4), 0); g.add(b); if (!nu) { const s = new T.Shape(), R = mm(3.6), r = mm(1.9), L = mm(18.5); s.absarc(0, 0, R, PI * 0.42, PI * 1.58, false); s.absarc(L, 0, r, -PI / 2, PI / 2, false); s.closePath(); for (let i = 0; i < 5; i++) { const o = new T.Path(); o.absarc(mm(7.2 + i * 2.7), 0, mm(0.62), 0, PI * 2, true); s.holes.push(o); } const e = new T.ExtrudeGeometry(s, { depth: mm(1.4), bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 20 }); e.rotateX(-PI / 2); mk(b, e, bc); cyl(b, mm(1.7), mm(0.9), vs, 0, mm(1.5), 0); box(b, mm(2.2), 0.012, 0.05, NOIR(), 0, mm(2.4), 0); }
    return b;
}
/* câble plat à trois fils, puis connecteur noir à trois trous tourné vers la carte ; de : d'où il sort, xc et z0 : où il s'arrête */
function cableServo(c, de = [-SW / 2 + 0.06, 0.5, -0.1], xc = -SW / 2 - 0.62, z0 = SD / 2 + 0.75) {
    const g = c.g, z1 = z0 + 0.86, F = [['gnd', '#7A4A21'], ['vcc', '#D32F2F'], ['sig', '#F08A1C']]; F.forEach(([n, q], i) => { const x = xc + (i - 1) * PAS, e = (i - 1) * 0.14; mk(g, new T.TubeGeometry(new T.CatmullRomCurve3([new V3(de[0], de[1] + e, de[2]), new V3(de[0] - 0.36 - e * 0.4, de[1] - 0.04 + e, de[2]), new V3(xc + (i - 1) * 0.17, 0.24 + e * 0.3, z0 - 0.94), new V3(x, 0.17, z0 - 0.22), new V3(x, 0.17, z0 + 0.12)], false, 'catmullrom', 0.4), 40, 0.075, 8), M(q, 0.5)); c.terms[n] = new V3(x, 0.17, z1); });
    pave(g, PAS * 3, 0.33, 0.86, NOIR(), xc, 0.005, z0 + 0.43, 0.02); F.forEach((_, i) => box(g, 0.13, 0.13, 0.012, M('#05070A', 0.8), xc + (i - 1) * PAS, 0.1, z1 + 0.004)); c.sens = new V3(0, 0, 1);
}
const HORS = {
  servo(c) {
    const g = c.g, h = SH, b = corpsServo(g); cableServo(c); c.haut = new V3(mm(5.4), h + mm(9), 0);
    /* cadran du testeur de force : un éventail de couleurs sous le bras */
    if (c.o.k === 'dial') { const y = h + mm(5.4), R = 3.1, CC = ['#2FA35C', '#7DBE3C', '#F4C430', '#F2842B', '#E23B3B'], t = HP.canvas(512, 256, k => { k.translate(256, 250); CC.forEach((q, i) => { k.fillStyle = q; k.beginPath(); k.moveTo(0, 0); k.arc(0, 0, 246, -i * PI / 5, -(i + 1) * PI / 5, true); k.fill(); }); k.fillStyle = '#FFFFFF'; k.beginPath(); k.arc(0, 0, 96, 0, 7); k.fill(); k.fillStyle = '#14212E'; k.font = `800 44px ${HP.FONT}`; k.textAlign = 'center'; k.textBaseline = 'middle'; ['0', '25', '50', '75', '100'].forEach((q, i) => { const a = (i + 0.5) * PI / 5; k.fillText(q, Math.cos(a) * 196, -Math.sin(a) * 196); }); }), q = new T.Mesh(new T.PlaneGeometry(2 * R, R), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, side: T.DoubleSide })); q.rotation.x = -PI / 2; q.position.set(mm(5.4), y, -R / 2 + 0.07); q.receiveShadow = true; g.add(q); }
    /* petite porte : elle s'ouvre avec l'angle du servo */
    let porte = null; if (c.o.k === 'porte') { const X = mm(5.4), Z = -2.3, bois = M('#B9803F', 0.7), cad = M('#7A5223', 0.7); [-1.5, 1.5].forEach(x => pave(g, 0.34, 5.2, 0.5, cad, X + x, 0, Z, 0.03)); pave(g, 3.34, 0.36, 0.5, cad, X, 5.2, Z, 0.03); const fond = box(g, 2.7, 5.1, 0.05, M('#0E1A2B', 0.9), X, 0.05, Z - 0.22); void fond; porte = new T.Group(); porte.position.set(X - 1.32, 0, Z + 0.1); g.add(porte); pave(porte, 2.62, 5.1, 0.2, bois, 1.31, 0.05, 0, 0.03); [[1.31, 3.5], [1.31, 1.15]].forEach(([x, y]) => box(porte, 1.9, 1.7, 0.03, M('#CF9A5C', 0.6), x, y - 0.6, 0.11)); mk(porte, new T.SphereGeometry(0.15, 18, 12), OR(), 2.3, 2.6, 0.24); c.haut = new V3(X, 5.8, Z); }
    c.up = p => { b.rotation.y = p.a * PI / 180; if (porte) porte.rotation.y = -Math.min(1, p.a / 90) * 1.25; };
  }
};

/* place d'un trou, dans le repère de la première plaque ; ceux de la deuxième s'écrivent en majuscules */
const lieu = (h, lab) => { const p = HC.trou(h); if (h !== h.toLowerCase()) { const a = lab.partsDef.bb[1], b = lab.partsDef.b2[1]; p.x += b[0] - a[0]; p.z += b[1] - a[1]; } return p; };

/* ------------------------------------------------------------ construit une pièce du montage */
function piece(p, S, lang, lab) {
  const c = new HP.Ctx(p, S, lang, 0), d = lab.partsDef[p.id], o = d[1] || [0, 0]; c.g.userData.part = p.id;
  if (p.type === 'uno') HC.uno(c); else if (p.type === 'bb') (p.id === 'b2' ? HC.plaque2 : HC.plaque)(c); else if (POSE[p.type] && lab.trous && lab.trous[p.id]) { const Q = lab.trous[p.id], d2 = Object.values(Q).every(h => h !== h.toLowerCase()), b = lab.partsDef[d2 ? 'b2' : 'bb'][1], H = {}; /* tout sur la deuxième plaque : la pièce se place dans le repère de cette plaque */ for (const t in Q) H[t] = d2 ? HC.trou(Q[t]) : lieu(Q[t], lab); c.trous = Q; c.lab = lab; POSE[p.type](c, H); c.g.position.set(b[0], 0, b[1]); for (const t in Q) if (t[0] !== '_' && !/'/.test(t)) c.terms[t] = H[t]; return c; } else if (HORS[p.type]) HORS[p.type](c); else return null;
  c.g.position.set(o[0], 0, o[1]); if (d[3]) c.g.rotation.y = -d[3] * PI / 180; return c;
}

/* ------------------------------------------------------------ fil mâle-mâle : deux connecteurs noirs et une gaine souple */
const HF = 1.0, LP = [mm(82.5) / 2 + 0.12, mm(54.6) / 2 + 0.12];
/* la gaine entre-t-elle dans une plaque ? (les deux bouts, dans leurs trous, ne comptent pas) */
const enterre = (c, A, B, P) => { for (let i = 1; i < 30; i++) { const p = c.getPoint(i / 30); if (p.y < HB + 0.1 && p.distanceTo(A) > 0.6 && p.distanceTo(B) > 0.6 && P.some(([x, z]) => Math.abs(p.x - x) < LP[0] && Math.abs(p.z - z) < LP[1])) return true; } return false; };
function fil(st, q) {
  if (q.m) { st.world.remove(q.g); q.g.traverse(o => { if (o.geometry && o.geometry !== FICHE && o.geometry !== TIGE) o.geometry.dispose(); }); }
  const off = !q.w.on, A = q.a.clone(), B = q.b.clone(), da = q.da || UP, db = q.db || UP; if (off) B.add(new V3(0.5, 0.9, 0.7));
  const ha = q.na ? 0.05 : HF, hb = q.nb ? 0.05 : HF, a = A.clone().addScaledVector(da, ha), b = B.clone().addScaledVector(db, hb), L = 0.42 + 0.24 * a.distanceTo(b), n = new V3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(((q.k % 3) - 1) * 0.12);
  /* un module posé sur la table, tout près d'une plaque : le fil monte assez vite pour passer au-dessus */
  const PL = Object.values(st.lab.partsDef).filter(d => d[0] === 'bb').map(d => d[1] || [0, 0]), bas = v => v.y < HB ? 1 : 0, trace = h => new T.CubicBezierCurve3(a.clone().addScaledVector(da, -0.05), a.clone().addScaledVector(da, L * (bas(a) && h ? Math.max(0.35, 1 - h * 0.16) : 1)).add(n).addScaledVector(UP, bas(a) * h), b.clone().addScaledVector(db, L * (bas(b) && h ? Math.max(0.35, 1 - h * 0.16) : 1)).add(n).addScaledVector(UP, bas(b) * h), b.clone().addScaledVector(db, -0.05));
  q.curve = trace(0); if (PL.length && (bas(a) || bas(b))) for (const h of [0.9, 1.8, 2.7, 3.6, 4.8, 6]) { if (!enterre(q.curve, A, B, PL)) break; q.curve = trace(h); } q.len = q.curve.getLength();
  const g = q.g = new T.Group(), mt = q.mat || (q.mat = new T.MeshStandardMaterial({ color: q.col, roughness: 0.42, emissive: q.col, emissiveIntensity: 0.06, envMap: HC.decor.env, envMapIntensity: 0.3 })); q.m = mk(g, new T.TubeGeometry(q.curve, 48, 0.08, 10), mt); q.m.userData.wire = q.k;
  [[A, da, q.na], [B, db, q.nb]].forEach(([p, d, nu]) => { if (nu) return; const u = new T.Quaternion().setFromUnitVectors(UP, d), o = mk(g, FICHE, NOIR()); o.position.copy(p).addScaledVector(d, HF / 2 + 0.03); o.quaternion.copy(u); o.userData.wire = q.k; const t = mk(g, TIGE, OR()); t.position.copy(p).addScaledVector(d, -0.08); t.quaternion.copy(u); });
  st.world.add(g);
}
const FICHE = doux0(0.29, HF, 0.29), TIGE = new T.CylinderGeometry(0.035, 0.035, 0.4, 8);
function doux0(w, h, d) { const b = 0.025, s = new T.Shape(), a = w / 2 - b, c = d / 2 - b; s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, b - h / 2, 0); return g; }

root.HubMontage = { piece, fil, lieu, POSE, HORS, patte, LEDC, corpsServo, cableServo, SH };
})(window);

// Tempat aksi baru di Arena Raksasa: cuci truk, sungai lava, jungkat-jungkit, boling, piano, dan lapangan huruf. Hanya untuk halaman rancangan.
import * as THREE from 'three';
import { V, S, tenang } from '../js/arena3d.js';
import { tekstur } from '../js/panggung3d.js';
import { teksturButir } from '../js/medan3d.js';
import { nada, hembus, brak } from '../js/suara3d.js';
import { A } from './konsep-ukuran.js';

const { PI, sin, cos, abs, min, max, hypot, exp, sqrt, sign, random, atan } = Math, TINTA = 0x2b2350, HURUF = 'ui-rounded,"Nunito","Trebuchet MS",sans-serif';
export const NADA = [['do', '#e0454f', 262], ['mi', '#3a86d8', 330], ['sol', '#f3b71d', 392]];

export function buatTempatBaru(ruang, efek, arena) {
  const wadah = nama => { const g = new THREE.Group(); ruang(nama).add(g); return g; }, P = g => (geo, mat, bayang = true, induk = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; };
  const batuan = (g, titik, warna = 0x6d6470) => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.55, 1), S(warna, .95, { flatShading: true }), titik.length), o = new THREE.Object3D(); titik.forEach(([x, z, s], i) => { o.position.set(x, .12 * s, z); o.rotation.set(i, i * 2, i * .7); o.scale.set(s, s * .7, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; g.add(m); };

  /* ---------- cuci truk: lumpur, sabun, air ---------- */
  const cuci = (() => {
    const K = A.cuci, g = wadah('cuci'), pasang = P(g), lumpur = S(0x4a2a14, .16), geo = new THREE.SphereGeometry(1, 56, 10, 0, PI * 2, 0, PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 + .09 * sin(a * 5) + .05 * sin(a * 9); p.setXYZ(i, x * 2.6 * w, .02 + p.getY(i) * (.07 + .03 * sin(x * 9) * cos(z * 7)), z * 2 * w); } geo.computeVertexNormals(); pasang(geo, lumpur, false).position.set(K.lumpur, 0, K.z);
    for (let i = 0; i < 12; i++) { const o = pasang(new THREE.SphereGeometry(.12 + i % 3 * .06, 12, 8).scale(1.3, .5, 1), lumpur); o.position.set(K.lumpur + sin(i * 2.1) * 2.2, .08, K.z + cos(i * 2.7) * 1.7); }
    // Sikat berputar bergaris di kedua sisi dan di atas.
    const garis = tekstur(128, 32, (k, w, h) => { for (let i = 0; i < 8; i++) { k.fillStyle = ['#3a86d8', '#fffaf0', '#ff7fb0', '#fffaf0'][i % 4]; k.fillRect(i * 16, 0, 16, h); } }), bulu = S(0xffffff, .9, { map: garis.t }), tiang = S(0xffc93c, .45), sikat = [];
    for (const a of [-1, 1]) for (const dx of [-1.1, 1.1]) { pasang(new THREE.CylinderGeometry(.09, .12, 3.5, 12), tiang).position.set(K.sabun + dx, 1.75, K.z + a * 2.15); const s = pasang(new THREE.CylinderGeometry(.55, .55, 2.5, 22), bulu); s.position.set(K.sabun + dx, 1.35, K.z + a * 1.6); sikat.push([s, 'y', a]); }
    for (const dx of [-1.1, 1.1]) { const s = pasang(new THREE.CylinderGeometry(.5, .5, 4.2, 22), bulu); s.rotation.x = PI / 2; s.position.set(K.sabun + dx, 3.3, K.z); sikat.push([s, 'y', dx]); } pasang(new THREE.BoxGeometry(3.4, .22, 4.8), tiang).position.set(K.sabun, 3.95, K.z);
    const busa = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 14, 10), S(0xffffff, .1, { transparent: true, opacity: .75 }), 46), o = new THREE.Object3D(); g.add(busa);
    return { maju(dt, t) { for (const [s, k, a] of sikat) s.rotation[k] += dt * 3 * a; for (let i = 0; i < 46; i++) { const u = (i * .137 + t * .16) % 1; o.position.set(K.sabun + sin(i * 3.3) * 2.1, .1 + u * 3.4, K.z + cos(i * 5.1) * 2.3 + .2 * sin(t + i)); o.scale.setScalar((.5 + i % 4 * .3) * (1 - u * .7)); o.updateMatrix(); busa.setMatrixAt(i, o.matrix); } busa.instanceMatrix.needsUpdate = true; } };
  })();

  /* ---------- sungai lava dan gunung api ---------- */
  const lava = (() => {
    const L = A.lava, [gx, gz] = L.gunung, g = wadah('lava'), pasang = P(g), butir = teksturButir().clone(); butir.repeat.set(1.2, 1.2); butir.needsUpdate = true;
    const cair = new THREE.MeshStandardMaterial({ color: 0xff5a12, roughness: .35, map: butir, emissive: 0xff3a00, emissiveMap: butir, emissiveIntensity: 1.1 }), W = 1.55, z0 = gz + 3.4, z1 = -14.9, pos = [], uv = [], idx = [], n = 26; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, w = W * (i > n - 4 ? sqrt(max(.02, (n - i) / 4)) : 1) * (1 + .1 * sin(i * 1.7)); for (const s of [-1, 1]) { pos.push(L.x + s * w + .16 * sin(i * .9), .035 + max(0, z0 + 2.4 - z) * .5, z); uv.push(s * .5 + .5, i / 4); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx.map((_, i) => idx[i - i % 3 + [0, 2, 1][i % 3]])); geo.computeVertexNormals(); cair.side = THREE.DoubleSide; pasang(geo, cair, false);
    batuan(g, Array.from({ length: 34 }, (_, i) => { const z = z0 + (z1 - z0) * (i >> 1) / 17, s = i % 2 ? 1 : -1; return abs(z - L.z) < 1.9 ? [L.x + s * 1.95, z, .7] : [L.x + s * (2.15 + .2 * sin(i * 3)), z, 1 + .35 * sin(i * 7)]; }));
    const r = [[5.6, 0], [4.9, .9], [3.9, 2.6], [3, 4.6], [2.3, 6.4], [1.85, 7.7], [1.55, 7.9], [1.3, 7.4], [1.1, 6.7]], kerucut = new THREE.LatheGeometry(r.map(([a, b]) => new THREE.Vector2(a, b)), 44), p = kerucut.attributes.position, warna = [], c = new THREE.Color(), gelap = new THREE.Color(0x4b3a44), abu = new THREE.Color(0x8a6a5c), panas = new THREE.Color(0xff6a1a);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (.09 * sin(a * 7 + y) + .05 * sin(a * 13 - y * 2)) * min(1, max(0, 7.6 - y) / 3); p.setXYZ(i, x * k, y, z * k); c.copy(abu).lerp(gelap, min(1, y / 7 + .2 * sin(a * 7))).lerp(panas, max(0, exp(-((a - PI / 2) ** 2) * 14) * min(1, y / 2)) + (hypot(x, z) < 1.5 ? 1 : 0)); warna.push(c.r, c.g, c.b); } kerucut.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3)); kerucut.computeVertexNormals(); pasang(kerucut, S(0xffffff, .9, { vertexColors: true, side: THREE.DoubleSide })).position.set(gx, 0, gz);
    pasang(new THREE.CircleGeometry(1.3, 24).rotateX(-PI / 2), cair, false).position.set(gx, 7.2, gz); let letus = 0;
    return { letus() { letus = 1; hembus(120, 1.4, .4, 50); brak(); arena.goncang(.6); for (let i = 0; i < 3; i++) arena.sembur(V(gx, 8, gz), 40, ['#ff5a12', '#ffd23c', '#ff9a3c'], 1.6 + i * .4); }, maju(dt, t) { if (!tenang) butir.offset.y -= dt * .12; letus = max(0, letus - dt * .5); cair.emissiveIntensity = 1.05 + .25 * sin(t * 2.2) + letus; if (!tenang && random() < dt * (3 + letus * 40)) efek.asap(V(gx + random() - .5, 8, gz), V(random() - .5, 1.6 + letus * 3, random() - .5), .9 + letus, letus > .3 ? '#ffb27a' : '#9a8f96', 2.2, .45); } };
  })();

  /* ---------- jungkat-jungkit: menimbang truk ---------- */
  const jungkat = (() => {
    const J = A.jungkat, g = wadah('jungkat'), pasang = P(g), papan = new THREE.Group(); papan.position.set(J.x, J.tinggi, J.z); g.add(papan); const warna = tekstur(512, 64, (k, w, h) => { for (let i = 0; i < 14; i++) { k.fillStyle = i % 2 ? '#fffaf0' : '#ff7a4d'; k.fillRect(i * w / 14, 0, w / 14, h); } });
    pasang(new THREE.BoxGeometry(J.L * 2, .18, 2.7).translate(0, -.1, 0), S(0xffffff, .6, { map: warna.t }), true, papan); pasang(new THREE.CylinderGeometry(.42, .42, 3.1, 24).rotateX(PI / 2), S(TINTA, .45)).position.set(J.x, J.tinggi - .55, J.z); for (const a of [1, -1]) pasang(new THREE.ConeGeometry(1.15, 1.25, 4).rotateY(PI / 4), S(0x2f9e8f, .5)).position.set(J.x, .5, J.z + a * 1.75);
    const kotak = Array.from({ length: 3 }, (_, i) => { const o = pasang(new THREE.BoxGeometry(1.15, 1.15, 1.15), S(0xc8803f, .75), true, papan), b = pasang(new THREE.BoxGeometry(1.2, .2, 1.2), S(0x8f5426, .75), true, papan); o.visible = b.visible = false; return { o, b, t: 0, x: -J.L + .75 + (i > 1 ? .6 : i * 1.2), y: i > 1 ? 1.75 : .58 }; }); let sl = -.2, v = 0, n = 0;
    const miring = J.tinggi / J.L;
    return { kotak(k) { if (k > n) { nada(300 + k * 60, .2); brak(); arena.goncang(.15); } n = k; }, tinggi(x, z) { return abs(z - J.z) < 1.35 && abs(x - J.x) < J.L ? max(0, J.tinggi + (x - J.x) * sl) : -9; }, lereng: () => sl,
      maju(dt, Q) { const naik = abs(Q.z - J.z) < 1.3 && abs(Q.x - J.x) < J.L && Q.y > .02, M = (naik ? 3 * (Q.x - J.x) / 4.1 : n ? 0 : -sl * 8) - n, tuju = -miring * max(-1, min(1, M * 1.6)); v += ((tuju - sl) * 26 - v * 5.5) * dt; sl = max(-miring, min(miring, sl + v * dt)); if (abs(sl) >= miring && abs(v) > .12) { nada(70, .18); v = 0; } papan.rotation.z = atan(sl);
        kotak.forEach((k, i) => { k.t = max(0, min(1, k.t + (i < n ? dt * 2.4 : -dt * 4))); k.o.visible = k.b.visible = k.t > .01; const y = k.y + (1 - k.t * k.t) * 4; k.o.position.set(k.x, y, 0); k.b.position.set(k.x, y, 0); }); } };
  })();

  /* ---------- boling raksasa ---------- */
  const boling = (() => {
    const B = A.boling, g = wadah('boling'), pasang = P(g), kayu = tekstur(256, 256, (k, w, h) => { for (let i = 0; i < 8; i++) { k.fillStyle = ['#e9b877', '#dda763', '#f0c48c'][i % 3]; k.fillRect(i * 32, 0, 32, h); k.fillStyle = 'rgba(90,50,20,.35)'; k.fillRect(i * 32, 0, 2, h); } }); pasang(new THREE.PlaneGeometry(6.4, 16.4).rotateX(-PI / 2), S(0xffffff, .28, { map: kayu.t }), false).position.set(B.x, .03, -24.6); for (const a of [1, -1]) pasang(new THREE.CapsuleGeometry(.24, 15.8, 6, 14).rotateX(PI / 2), S(a > 0 ? 0xff7fb0 : 0x3a86d8, .4)).position.set(B.x + a * 3.35, .24, -24.6);
    const bola = pasang(new THREE.SphereGeometry(B.r, 36, 24), S(0x5b3fc4, .12, { metalness: .15 })); for (const [a, b] of [[0, .25], [-.3, -.1], [.3, -.1]]) { const o = pasang(new THREE.SphereGeometry(.13, 12, 8), S(0x140f24, .4), false, bola); o.position.set(a, .9, b).setLength(B.r - .04); }
    const putar = t => new THREE.LatheGeometry(t.map(([r, y]) => new THREE.Vector2(r, y)), 20), badan = new THREE.InstancedMesh(putar([[0, 0], [.2, 0], [.33, .4], [.34, .62], [.22, 1.05], [.15, 1.25], [.2, 1.48], [.17, 1.66], [0, 1.74]]), S(0xfffaf0, .2), 10), pita = new THREE.InstancedMesh(putar([[.232, 1.02], [.2, 1.12]]), S(0xe0454f, .35, { side: THREE.DoubleSide }), 10); badan.castShadow = true; badan.frustumCulled = pita.frustumCulled = false; g.add(badan, pita);
    let pin = [], b = { x: B.x, z: B.bola, vx: 0, vz: 0 }; const o = new THREE.Object3D(), q = new THREE.Quaternion(), s = V(0, 0, 0);
    const siap = () => { pin = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) pin.push({ x: B.x + (i - r / 2) * 1.12, z: B.pin - r * 1, u: 0, a: 0, vx: 0, vz: 0 }); b = { x: B.x, z: B.bola, vx: 0, vz: 0 }; bola.quaternion.identity(); }; siap();
    const jatuhkan = (p, vx, vz) => { if (p.u) return; p.u = .001; p.vx = vx; p.vz = vz; p.a = Math.atan2(-vz, vx); nada(900 + random() * 500, .06); hembus(2400, .1, .16, 900); };
    return { siap, jatuh: () => pin.filter(p => p.u).length, bola: () => b, maju(dt, Q) {
      const dx = b.x - Q.x - cos(Q.a) * .5, dz = b.z - Q.z + sin(Q.a) * .5, d = hypot(dx, dz) || 1; if (d < B.r + .85) { const f = Q.vx * dx / d + Q.vz * dz / d, sb = b.vx * dx / d + b.vz * dz / d; if (f > sb) { b.vx += dx / d * (f - sb) * 1.35; b.vz += dz / d * (f - sb) * 1.35; for (const k of ['v', 'vx', 'vz']) Q[k] *= .8; nada(120, .2); hembus(300, .2, .3, 90); arena.goncang(.25); } b.x = Q.x + cos(Q.a) * .5 + dx / d * (B.r + .85); b.z = Q.z - sin(Q.a) * .5 + dz / d * (B.r + .85); }
      const v = hypot(b.vx, b.vz); if (v > .02) { b.x += b.vx * dt; b.z += b.vz * dt; const k = exp(-dt * .22); b.vx *= k; b.vz *= k; s.set(b.vz, 0, -b.vx).normalize(); bola.quaternion.premultiply(q.setFromAxisAngle(s, v * dt / B.r)); if (abs(b.x - B.x) > 2.05) { b.x = B.x + sign(b.x - B.x) * 2.05; b.vx *= -.5; } if (b.z < -32.6) { b.z = -32.6; b.vz *= -.2; } } bola.position.set(b.x, B.r, b.z);
      pin.forEach((p, i) => { if (!p.u) { const ex = p.x - b.x, ez = p.z - b.z, e = hypot(ex, ez); if (e < B.r + .3 && v > .5) jatuhkan(p, ex / e * v * .5 + b.vx * .35, ez / e * v * .5 + b.vz * .35); else for (const r of pin) if (r.u > .25 && r.u < 1 && hypot(r.vx, r.vz) > .8) { const fx = p.x - r.x, fz = p.z - r.z, f = hypot(fx, fz); if (f < .62 || f < 1.5 && (fx * r.vx + fz * r.vz) / f / hypot(r.vx, r.vz) > .86) jatuhkan(p, r.vx * .7, r.vz * .7); } } else { p.u = min(1, p.u + dt * 2.6); p.x += p.vx * dt; p.z = max(-33.4, p.z + p.vz * dt); const k = exp(-dt * 2.2); p.vx *= k; p.vz *= k; }
        o.position.set(p.x, .03 + .3 * sin(p.u * PI / 2), p.z); o.quaternion.setFromAxisAngle(s.set(-sin(p.a), 0, -cos(p.a)), p.u ** 1.6 * PI / 2 * .98); o.updateMatrix(); badan.setMatrixAt(i, o.matrix); pita.setMatrixAt(i, o.matrix); }); badan.instanceMatrix.needsUpdate = pita.instanceMatrix.needsUpdate = true;
    } };
  })();

  /* ---------- jalan piano ---------- */
  const piano = (() => {
    const N = A.piano, g = wadah('piano'), pasang = P(g), SUSUN = [[0, 1, 2], [2, 1, 0], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0]], tuts = []; pasang(new THREE.BoxGeometry(N.kolom * 3 + .5, .1, N.jarak * N.baris + .4), S(TINTA, .5), false).position.set(N.x, .0, N.awal - N.jarak * (N.baris - 1) / 2);
    SUSUN.forEach((b, i) => b.forEach((m, k) => { const mat = S(new THREE.Color(NADA[m][1]), .35, { emissive: new THREE.Color(NADA[m][1]), emissiveIntensity: 0 }), o = pasang(new THREE.BoxGeometry(N.kolom - .16, .18, N.jarak - .18), mat); o.position.set(N.x + (k - 1) * N.kolom, .06, N.awal - i * N.jarak); tuts.push({ o, m, mat, u: 0, x: o.position.x, z: o.position.z, tekan: false }); }));
    return { tuts, kolomDari: (i, m) => N.x + (SUSUN[i].indexOf(m) - 1) * N.kolom, z: i => N.awal - i * N.jarak, maju(dt, Q, main) { for (const k of tuts) { const diatas = abs(Q.x - k.x) < N.kolom / 2 && abs(Q.z - k.z) < N.jarak / 2 && Q.y < .5; if (diatas && !k.tekan) { k.u = 1; nada(NADA[k.m][2], .45); nada(NADA[k.m][2] * 2, .3); main?.(k); } k.tekan = diatas; k.u = max(diatas ? .55 : 0, k.u - dt * 1.5); k.mat.emissiveIntensity = k.u * .9; k.o.position.y = .06 - .05 * k.u; } } };
  })();

  /* ---------- lapangan huruf: jejak ban menulis ---------- */
  const huruf = (() => {
    const H = A.huruf, g = wadah('huruf'), pasang = P(g), U = 60, titik = []; for (let i = 0; i <= 22; i++) { const a = (35 + i / 22 * 235) * PI / 180; titik.push([H.x + 2.35 * cos(a), H.z - 2.1 - 2.1 * sin(a)]); } for (let i = 1; i <= 22; i++) { const a = (90 - i / 22 * 235) * PI / 180; titik.push([H.x + 2.35 * cos(a), H.z + 2.1 - 2.1 * sin(a)]); }
    const c = tekstur(H.l * U, H.t * U, () => {}), k = c.t.image.getContext('2d'), P2 = (x, z) => [(x - H.x + H.l / 2) * U, (z - H.z + H.t / 2) * U];
    const siap = () => { k.fillStyle = '#f3dba6'; k.fillRect(0, 0, 1000, 1000); k.strokeStyle = 'rgba(160,110,50,.18)'; k.lineWidth = 5; for (let i = 0; i < 22; i++) { k.beginPath(); for (let x = 0; x <= H.l * U; x += 24) k.lineTo(x, i * 30 + 6 * sin(x / 60 + i)); k.stroke(); } k.lineCap = k.lineJoin = 'round'; k.strokeStyle = '#fffdf5'; k.lineWidth = 104; k.beginPath(); titik.forEach(p => k.lineTo(...P2(...p))); k.stroke(); k.setLineDash([4, 34]); k.strokeStyle = '#b98a4a'; k.lineWidth = 12; k.stroke(); k.setLineDash([]); const [x, y] = P2(...titik[0]); k.fillStyle = '#46a552'; k.beginPath(); k.arc(x, y, 34, 0, 7); k.fill(); k.fillStyle = '#fff'; k.font = `800 46px ${HURUF}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('1', x, y + 3); c.t.needsUpdate = true; }; siap();
    pasang(new THREE.PlaneGeometry(H.l, H.t).rotateX(-PI / 2), S(0xffffff, .95, { map: c.t }), false).position.set(H.x, .028, H.z); for (const [x, z, l, t] of [[0, H.t / 2, H.l, .2], [0, -H.t / 2, H.l, .2], [H.l / 2, 0, .2, H.t], [-H.l / 2, 0, .2, H.t]]) pasang(new THREE.BoxGeometry(l + .2, .14, t + .2), S(0xff7a4d, .6), false).position.set(H.x + x, .04, H.z + z);
    let lalu = null, kotor = 0; return { titik, siap, tulis: false, maju(dt, Q) { if (!huruf.tulis || abs(Q.x - H.x) > H.l / 2 || abs(Q.z - H.z) > H.t / 2) { lalu = null; return; } const p = P2(Q.x, Q.z); if (lalu && hypot(p[0] - lalu[0], p[1] - lalu[1]) < 5) return; if (lalu) { k.strokeStyle = '#2f7fe0'; k.lineWidth = 62; k.beginPath(); k.moveTo(...lalu); k.lineTo(...p); k.stroke(); k.save(); k.strokeStyle = 'rgba(20,40,110,.5)'; k.lineWidth = 62; k.lineCap = 'butt'; k.setLineDash([5, 11]); k.lineDashOffset = -kotor; k.beginPath(); k.moveTo(...lalu); k.lineTo(...p); k.stroke(); k.restore(); kotor += hypot(p[0] - lalu[0], p[1] - lalu[1]); } lalu = p; c.t.needsUpdate = true; } };
  })();
  return { cuci, lava, jungkat, boling, piano, huruf };
}

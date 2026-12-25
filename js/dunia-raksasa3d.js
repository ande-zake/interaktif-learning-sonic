// Tempat aksi bagian tengah dan kiri Arena Raksasa: landaian, tiga lingkaran api, kepala naga, mulut hiu, cuci truk, dan sungai lava.
// Tempat bagian belakang dan kanan ada di dunia-kanan3d.js. Setiap tempat punya kelompoknya sendiri; yang di luar pandangan tidak digambar.
import * as THREE from 'three';
import { V, S, tenang } from './arena3d.js';
import { tekstur } from './panggung3d.js';
import { teksturButir } from './medan3d.js';
import { buatRintang } from './rintang3d.js';
import { nada, hembus, brak } from './suara3d.js';
import { gabung } from './gabung3d.js';
import { A, RAMPA, landai } from './ukuran-raksasa3d.js';
import { buatDuniaKanan } from './dunia-kanan3d.js';

const { PI, sin, cos, abs, min, max, hypot, exp, sqrt, random } = Math, EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif', HURUF = 'ui-rounded,"Nunito","Trebuchet MS",sans-serif';
export function pemasang(g) { return (geo, mat, bayang = true, induk = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; }; }

// Lidah api berjajar dalam satu gambar. letak(i, P) mengisi titik dan mengembalikan sudut miringnya.
function buatApi(g, N, letak, besar = 1) {
  const lidah = new THREE.LatheGeometry([[0, -.12], [.13, -.06], [.17, .08], [.13, .28], [.06, .5], [0, .68]].map(([q, y]) => new THREE.Vector2(q, y)), 8), M = new THREE.Matrix4(), q = new THREE.Quaternion(), P = V(0, 0, 0), uk = V(1, 1, 1), Z = V(0, 0, 1);
  const lapis = [[0xff5a12, 1, .8], [0xffd23c, .62, 1]].map(([w, k, o]) => { const m = new THREE.InstancedMesh(lidah, new THREE.MeshBasicMaterial({ color: w, transparent: true, depthWrite: false, opacity: o, fog: false }), N); m.renderOrder = k < 1 ? 3 : 2; m.userData.k = k; m.frustumCulled = false; g.add(m); return m; });
  return (t, nyala) => { for (const m of lapis) { m.visible = nyala > .02; if (m.visible) { for (let i = 0; i < N; i++) { const k = m.userData.k * besar, f = tenang ? 1 : .85 + .3 * sin(t * 9 + i * 2.7) + .16 * sin(t * 14 + i * 5.1), l = min(1, nyala); q.setFromAxisAngle(Z, letak(i, P)); m.setMatrixAt(i, M.compose(P, q, uk.set(k * 1.2 * l, k * f * nyala, k * 1.2 * l))); } m.instanceMatrix.needsUpdate = true; } } };
}

export function buatDunia(arena, efek) {
  const { scene } = arena, akar = new THREE.Group(), RUANG = {}, BULAT = {}; scene.add(akar); const ruang = n => { if (!RUANG[n]) { RUANG[n] = new THREE.Group(); akar.add(RUANG[n]); } return RUANG[n]; };
  const C = A.cincin, M = A.mobil, N = A.naga, H = A.hiu, K = A.cuci, W = A.setengah * 2;

  /* ---------- landaian ---------- */
  const kuning = S(0xffc93c, .5), strip = S(0x2b2350, .6);
  for (const r of RAMPA) {
    const L = abs(r.bibir - r.kaki), b = new THREE.Shape(), mundur = r.bibir < r.kaki, e = new THREE.Group(), pasang = pemasang(e); b.moveTo(0, 0); for (let i = 1; i <= 16; i++) b.lineTo(L * i / 16, r.t * landai(i / 16)); b.lineTo(L, 0); if (r.s === 'z') { e.position.set(r.c, 0, r.kaki); e.rotation.y = mundur ? PI / 2 : -PI / 2; } else { e.position.set(r.kaki, 0, r.c); e.rotation.y = mundur ? PI : 0; } ruang(r.n).add(e);
    pasang(new THREE.ExtrudeGeometry(b, { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2), kuning); for (let i = 0; i < 4; i++) { const u = .3 + i * .19, o = pasang(new THREE.BoxGeometry(.24, .02, W - .06), strip, false); o.position.set(L * u, r.t * landai(u) + .008, 0); o.rotation.z = Math.atan(r.t * 1.6 * u ** .6 / L); }
  }

  /* ---------- lingkaran api ---------- */
  const besi = S(0x5a4650, .45, { metalness: .5, emissive: 0xff4a00, emissiveIntensity: .35 }), putih = S(0xf4efe2, .7), busaMat = new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, roughness: .05, transparent: true, opacity: .5, iridescence: 1, iridescenceIOR: 1.6, depthWrite: false }), bolaBusa = new THREE.SphereGeometry(.26, 14, 10), oB = new THREE.Object3D();
  const cincin = C.x.map((x, n) => {
    const e = new THREE.Group(), pasang = pemasang(e); e.position.set(x, 0, C.z); ruang('cincin').add(e); pasang(new THREE.TorusGeometry(C.r, .11, 12, 48).translate(0, C.y, 0), besi); for (const a of [1, -1]) pasang(new THREE.CylinderGeometry(.1, .16, C.y, 10).translate(a * (C.r + .06), C.y / 2, 0), putih);
    const api = buatApi(e, 26, (i, P) => { const a = i / 26 * PI * 2; P.set(cos(a) * (C.r + .02), C.y + sin(a) * (C.r + .02), 0); return Math.atan2(-cos(a), sin(a) * .75 + .55); }), busa = new THREE.InstancedMesh(bolaBusa, busaMat, 26); busa.visible = false; busa.frustumCulled = false; e.add(busa);
    const muka = tekstur(192, 192, () => {}), papan = new THREE.Group(), pasangP = pemasang(papan); papan.position.set(0, C.y + C.r + 1.25, 0); e.add(papan); pasangP(new THREE.BoxGeometry(1.52, 1.52, .16), S(0x2b2350, .5)); const mm = new THREE.MeshStandardMaterial({ map: muka.t, roughness: .6 }); for (const a of [1, -1]) { const m = pasangP(new THREE.PlaneGeometry(1.42, 1.42), mm, false); m.position.z = a * .09; m.rotation.y = a < 0 ? PI : 0; }
    const c = { x, papan, letup: 0, sabun: 0, ubah: 0, gambar(f) { const g = muka.t.image.getContext('2d'); g.save(); g.clearRect(0, 0, 192, 192); if (f) f(g, 192); else { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 192, 192); g.font = `120px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔥', 96, 106); } g.restore(); muka.t.needsUpdate = true; },
      // sabun: 1 membuat apinya berubah menjadi gelembung sabun.
      maju(dt, t) { c.letup = max(0, c.letup - dt * 1.3); c.ubah += (c.sabun - c.ubah) * (1 - exp(-dt * 7)); api(t + n, (1 + c.letup * .9) * (1 - c.ubah)); busa.visible = c.ubah > .05; if (busa.visible) { for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, k = tenang ? 0 : 1, r = C.r + .1 * sin(i * 3) + k * .08 * sin(t * 2 + i); oB.position.set(cos(a) * r, C.y + sin(a) * r + k * .1 * sin(t * 1.7 + i * 2), .1 * sin(i * 5)); oB.scale.setScalar(c.ubah * (.7 + i % 4 * .3)); oB.updateMatrix(); busa.setMatrixAt(i, oB.matrix); } busa.instanceMatrix.needsUpdate = true; } papan.rotation.y = tenang ? 0 : .12 * sin(t * 1.3 + n); } };
    c.gambar(null); return c;
  }); gabung(ruang('cincin'), cincin.map(c => c.papan)); cincin.forEach(c => c.papan.updateMatrixWorld()); gabung(ruang('mobil'));

  /* ---------- naga dan hiu memakai kepala dari Sirkuit, diperbesar ---------- */
  const rintang = (n, jenis, x, z, mx, mz, s) => { const r = buatRintang(ruang(n), { isi: [[jenis, 0]], panjang: 1, di: (_, O) => { O.p.set(x, 0, z); O.maju.set(mx, 0, mz); O.atas.set(0, 1, 0); return O; } }, { tenang, naga: 0x39a845 }).daftar[0]; r.g.scale.setScalar(s); return r; };
  const r = rintang('naga', 'naga', N.x, N.z, 0, -1, N.s), kulit = S(0x2f9340, .45), selaput = S(0xffb53d, .55, { side: THREE.DoubleSide }), gading = S(0xfff6dd, .35), diKepala = pemasang(r.kepala);
  const sayap = [1, -1].map(a => {
    const w = new THREE.Group(), pasang = pemasang(w); w.position.set(1.5, 2.6, a * 1.45); r.kepala.add(w); const jari = [[-.9, 2.9, 1.3], [-.2, 2.5, 2.5], [.9, 1.5, 3.1], [1.7, .3, 2.6]], b = new THREE.BufferGeometry(), pos = [0, 0, 0, ...jari.flatMap(([x, y, z], i) => { const n = jari[i + 1]; return n ? [x, y, z * a, (x + n[0]) * .4, (y + n[1]) * .4, (z + n[2]) * .4 * a] : [x, y, z * a]; })]; b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(Array.from({ length: jari.length * 2 - 2 }, (_, i) => [0, i + 1, i + 2]).flat()); b.computeVertexNormals(); pasang(b, selaput);
    for (const [x, y, z] of jari) { const d = V(x, y, z * a), L = d.length(), o = pasang(new THREE.CylinderGeometry(.03, .11, L, 8).translate(0, L / 2, 0), kulit); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } return w;
  });
  for (const a of [1, -1]) { const o = diKepala(new THREE.SphereGeometry(1, 24, 16).scale(1.05, .5, .62), kulit); o.position.set(-2.3, .32, a * 2.5); for (const k of [-1, 0, 1]) { const q = diKepala(new THREE.ConeGeometry(.15, .6, 12).rotateZ(PI / 2), gading); q.position.set(-3.4, .22, a * 2.5 + k * .36); } }
  gabung(r.kepala, sayap); sayap.forEach(w => gabung(w)); const bahanNaga = new Set(); r.kepala.traverse(o => { if (o.isMesh) { o.material.transparent = true; bahanNaga.add(o.material); } });
  const kata = tekstur(640, 256, () => {}), gelembung = pemasang(ruang('naga'))(new THREE.PlaneGeometry(5.4, 2.16), new THREE.MeshBasicMaterial({ map: kata.t, transparent: true, fog: false, depthWrite: false }), false); gelembung.position.set(N.x, 9.1, N.z + 2); gelembung.receiveShadow = false; gelembung.renderOrder = 4;
  let geleng = 0, tembus = 0, kunyah = 0, nyala = 1;
  const naga = {
    // isi: tulisan atau deret emoji di gelembung kata. Kosong berarti gelembungnya hilang.
    bicara(isi) { gelembung.visible = !!isi; if (!isi) return; const g = kata.t.image.getContext('2d'), emoji = /\p{Extended_Pictographic}/u.test(isi); g.clearRect(0, 0, 640, 256); g.fillStyle = '#fffaf0'; g.strokeStyle = '#2b2350'; g.lineWidth = 10; g.beginPath(); g.roundRect(12, 12, 616, 188, 60); g.fill(); g.stroke(); g.beginPath(); g.moveTo(270, 196); g.lineTo(320, 246); g.lineTo(366, 196); g.fill(); g.beginPath(); g.moveTo(270, 200); g.lineTo(320, 246); g.lineTo(366, 200); g.stroke(); let u = emoji ? 112 : 78; do { g.font = `800 ${u}px ${HURUF},${EMOJI}`; u -= 4; } while (g.measureText(isi).width > 560 && u > 30); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2350'; g.fillText(isi, 320, 114); kata.t.needsUpdate = true; },
    geleng() { geleng = 1.2; hembus(170, .6, .35, 80); if (!tenang) for (let i = 0; i < 12; i++) efek.asap(V(N.x + (random() - .5) * 2, 1.4 + random(), N.mulut + .3), V((random() - .5) * 2, .4, 4 + random() * 3), .8, '#ffffff', 1, .45); },
    nyam() { kunyah = 1.6; hembus(180, .5, .3, 90); nada(110, .5); },
    maju(dt, t, Q) {
      const dalam = abs(Q.x - N.x) < 2 && Q.z < N.mulut + 1.2 && Q.z > N.leher - .8, dekat = abs(Q.x - N.x) < 2 && Q.z < N.mulut + 6 && Q.z > N.leher; nyala += ((dekat ? 0 : 1) - nyala) * (1 - exp(-dt * 5)); const tertutup = dalam && Q.z < N.mulut - 3 || Q.z < N.leher + 3 && abs(Q.x - N.x) < 7; tembus += ((tertutup ? 1 : 0) - tembus) * (1 - exp(-dt * 5)); kunyah = max(0, kunyah - dt); geleng = max(0, geleng - dt); const u = dalam || kunyah > .1 ? 1 : 0; r.pagar(t, nyala, tenang);
      for (const m of bahanNaga) m.opacity = 1 - .55 * tembus; const k = tenang ? 0 : 1; r.kepala.scale.set(1, 1 + k * (.012 * sin(t * 1.7) + .03 * u * sin(t * 15)), 1 + k * .03 * u * sin(t * 15 + 2)); r.kepala.rotation.y = geleng ? .14 * sin(geleng * 15) * min(1, geleng) : 0; sayap.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * k * (.1 * sin(t * 1.5) + .16 * u * sin(t * 9)); });
      if (k && !dalam && random() < dt * 3) for (const a of [-.9, .9]) efek.asap(V(N.x + a, 5.6, N.mulut + .2), V(a * .3, .5, 1), .5, '#ffffff', 1.2, .3); return dalam;
    }
  };
  const rh = rintang('hiu', 'hiu', H.x, H.z, 0, -1, H.s); rh.kepalaHiu.position.y = .25; { const atas = rh.kepalaHiu.userData.atas; gabung(rh.kepalaHiu, [atas]); gabung(atas); }
  const hiu = { buka: 1, u: 1, gigit() { hembus(500, .2, .3, 120); nada(90, .15); }, semprot() { hembus(900, .7, .35, 300); for (let i = 0; i < 3; i++) efek.cebur(V(H.x + (i - 1) * .7, 1.2, H.z + 5), 16, 1.3, ['#9fe0ff', '#ffffff', '#5fc0ee']); }, maju(dt) { hiu.u += (hiu.buka - hiu.u) * (1 - exp(-dt * (hiu.buka ? 8 : 13))); rh.kepalaHiu.userData.atas.rotation.z = (1 - hiu.u) * .3 - .02; rh.lampu(hiu.buka > .5); } };

  /* ---------- cuci truk: lumpur, sabun, air ---------- */
  const airMat = []; { const ra = rintang('cuci', 'air', K.air, K.z, 1, 0, 1.55); gabung(ra.g); ra.g.traverse(o => { if (o.material?.uniforms?.t) airMat.push(o.material); }); }
  const cuci = (() => {
    const g = new THREE.Group(), pasang = pemasang(g); ruang('cuci').add(g); const lumpur = S(0x4a2a14, .16), geo = new THREE.SphereGeometry(1, 48, 10, 0, PI * 2, 0, PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 + .09 * sin(a * 5) + .05 * sin(a * 9); p.setXYZ(i, x * 2.6 * w, .02 + p.getY(i) * (.07 + .03 * sin(x * 9) * cos(z * 7)), z * 2 * w); } geo.computeVertexNormals(); pasang(geo, lumpur, false).position.set(K.lumpur, 0, K.z);
    for (let i = 0; i < 12; i++) { const o = pasang(new THREE.SphereGeometry(.12 + i % 3 * .06, 10, 8).scale(1.3, .5, 1), lumpur, false); o.position.set(K.lumpur + sin(i * 2.1) * 2.2, .08, K.z + cos(i * 2.7) * 1.7); }
    // Sikat berputar bergaris di kedua sisi dan di atas.
    const garis = tekstur(128, 32, (k, w, h) => { for (let i = 0; i < 8; i++) { k.fillStyle = ['#3a86d8', '#fffaf0', '#ff7fb0', '#fffaf0'][i % 4]; k.fillRect(i * 16, 0, 16, h); } }), bulu = S(0xffffff, .9, { map: garis.t }), tiang = S(0xffc93c, .45), sikat = [];
    for (const a of [-1, 1]) for (const dx of [-1.1, 1.1]) { pasang(new THREE.CylinderGeometry(.09, .12, 3.5, 10), tiang).position.set(K.sabun + dx, 1.75, K.z + a * 2.15); const s = pasang(new THREE.CylinderGeometry(.55, .55, 2.5, 20), bulu); s.position.set(K.sabun + dx, 1.35, K.z + a * 1.6); sikat.push([s, a]); }
    for (const dx of [-1.1, 1.1]) { const s = pasang(new THREE.CylinderGeometry(.5, .5, 4.2, 20), bulu); s.rotation.x = PI / 2; s.position.set(K.sabun + dx, 3.3, K.z); sikat.push([s, dx]); } pasang(new THREE.BoxGeometry(3.4, .22, 4.8), tiang).position.set(K.sabun, 3.95, K.z); gabung(g, sikat.map(s => s[0]));
    const busa = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 12, 8), S(0xffffff, .1, { transparent: true, opacity: .75 }), 46), o = new THREE.Object3D(); busa.frustumCulled = false; g.add(busa);
    return { cepat: 0, maju(dt, t) { cuci.cepat = max(0, cuci.cepat - dt); for (const [s, a] of sikat) s.rotation.y += dt * (cuci.cepat ? 9 : 3) * a; for (let i = 0; i < 46; i++) { const u = (i * .137 + t * .16) % 1; o.position.set(K.sabun + sin(i * 3.3) * 2.1, .1 + u * 3.4, K.z + cos(i * 5.1) * 2.3 + .2 * sin(t + i)); o.scale.setScalar((.5 + i % 4 * .3) * (1 - u * .7)); o.updateMatrix(); busa.setMatrixAt(i, o.matrix); } busa.instanceMatrix.needsUpdate = true; for (const m of airMat) m.uniforms.t.value = tenang ? 0 : t; } };
  })();

  /* ---------- sungai lava dan gunung api ---------- */
  const lava = (() => {
    const L = A.lava, [gx, gz] = L.gunung, g = new THREE.Group(), pasang = pemasang(g); ruang('lava').add(g); const butir = teksturButir().clone(); butir.repeat.set(1.2, 1.2); butir.needsUpdate = true;
    const cair = new THREE.MeshStandardMaterial({ color: 0xff5a12, roughness: .35, map: butir, emissive: 0xff3a00, emissiveMap: butir, emissiveIntensity: 1.1, side: THREE.DoubleSide }), w0 = 1.55, z0 = gz + 3.4, z1 = -14.9, pos = [], uv = [], idx = [], n = 26; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, w = w0 * (i > n - 4 ? sqrt(max(.02, (n - i) / 4)) : 1) * (1 + .1 * sin(i * 1.7)); for (const s of [-1, 1]) { pos.push(L.x + s * w + .16 * sin(i * .9), .035 + max(0, z0 + 2.4 - z) * .5, z); uv.push(s * .5 + .5, i / 4); } if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); pasang(geo, cair, false);
    { const titik = Array.from({ length: 34 }, (_, i) => { const z = z0 + (z1 - z0) * (i >> 1) / 17, s = i % 2 ? 1 : -1; return abs(z - L.z) < 1.9 ? [L.x + s * 1.95, z, .7] : [L.x + s * (2.15 + .2 * sin(i * 3)), z, 1 + .35 * sin(i * 7)]; }), m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.55, 1), S(0x6d6470, .95, { flatShading: true }), titik.length), o = new THREE.Object3D(); titik.forEach(([x, z, s], i) => { o.position.set(x, .12 * s, z); o.rotation.set(i, i * 2, i * .7); o.scale.set(s, s * .7, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; g.add(m); }
    const kerucut = new THREE.LatheGeometry([[5.6, 0], [4.9, .9], [3.9, 2.6], [3, 4.6], [2.3, 6.4], [1.85, 7.7], [1.55, 7.9], [1.3, 7.4], [1.1, 6.7]].map(([a, b]) => new THREE.Vector2(a, b)), 40), p = kerucut.attributes.position, warna = [], c = new THREE.Color(), gelap = new THREE.Color(0x4b3a44), abu = new THREE.Color(0x8a6a5c), panas = new THREE.Color(0xff6a1a);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (.09 * sin(a * 7 + y) + .05 * sin(a * 13 - y * 2)) * min(1, max(0, 7.6 - y) / 3); p.setXYZ(i, x * k, y, z * k); c.copy(abu).lerp(gelap, min(1, y / 7 + .2 * sin(a * 7))).lerp(panas, max(0, exp(-((a - PI / 2) ** 2) * 14) * min(1, y / 2)) + (hypot(x, z) < 1.5 ? 1 : 0)); warna.push(c.r, c.g, c.b); } kerucut.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3)); kerucut.computeVertexNormals(); pasang(kerucut, S(0xffffff, .9, { vertexColors: true, side: THREE.DoubleSide })).position.set(gx, 0, gz);
    pasang(new THREE.CircleGeometry(1.3, 24).rotateX(-PI / 2), cair, false).position.set(gx, 7.2, gz); let letus = 0, panasnya = 0;
    return { panas(k) { panasnya = k; }, letus() { letus = 1; panasnya = 0; hembus(120, 1.4, .4, 50); brak(); arena.goncang(.6); for (let i = 0; i < 3; i++) arena.sembur(V(gx, 8, gz), 40, ['#ff5a12', '#ffd23c', '#ff9a3c'], 1.6 + i * .4); }, maju(dt, t) { if (!tenang) butir.offset.y -= dt * .12; letus = max(0, letus - dt * .5); cair.emissiveIntensity = 1.05 + .25 * sin(t * 2.2) + letus + panasnya * .6; if (!tenang && random() < dt * (3 + letus * 40 + panasnya * 14)) efek.asap(V(gx + random() - .5, 8, gz), V(random() - .5, 1.6 + letus * 3 + panasnya, random() - .5), .9 + letus, letus > .3 || panasnya > .5 ? '#ffb27a' : '#9a8f96', 2.2, .45); } };
  })(); gabung(ruang('lava'));

  const kanan = buatDuniaKanan(ruang, arena);
  // Bola pembungkus tiap tempat, untuk memeriksa apakah tempat itu terlihat.
  akar.updateMatrixWorld(true); const kotak = new THREE.Box3(), pandang = new THREE.Frustum(), MP = new THREE.Matrix4(); for (const n in RUANG) { kotak.setFromObject(RUANG[n]); BULAT[n] = kotak.getBoundingSphere(new THREE.Sphere()); BULAT[n].radius = min(BULAT[n].radius, 12) + 1.5; }
  return {
    cincin, naga, hiu, cuci, lava, ...kanan, RUANG,
    maju(dt, t, Q) { const s = n => RUANG[n].visible; if (s('cincin')) for (const c of cincin) c.maju(dt, t); naga.maju(dt, t, Q); hiu.maju(dt); if (s('cuci')) cuci.maju(tenang ? 0 : dt, t); if (s('lava')) lava.maju(dt, t); kanan.jungkat.maju(dt, Q); kanan.boling.maju(dt, Q); kanan.piano.maju(dt, Q); kanan.huruf.maju(dt, Q); },
    saring(kamera, tutup = '') { pandang.setFromProjectionMatrix(MP.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse)); for (const n in RUANG) RUANG[n].visible = !tutup.includes(n) && pandang.intersectsSphere(BULAT[n]); }
  };
}

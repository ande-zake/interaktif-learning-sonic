// Benda khas daerah untuk reli: laut, jalan di atas tiang, Jembatan Suramadu, kapal pinisi, tebing karst, karapan sapi, perahu, dan peti kemas.
// Semua bentuk disederhanakan dan dibuat sendiri.
import * as THREE from 'three';
import { teksturButir, derau2 } from './medan3d.js';
import { ringkas } from './pahat3d.js';

const { sin, cos, abs, min, max, PI, exp, floor } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), halus = THREE.MathUtils.smoothstep;
export const S = (color, roughness = .7, lain) => new THREE.MeshStandardMaterial({ color, roughness, ...lain });
const ATAS = V(0, 1, 0);

/* ---------- laut ---------- */
// Gelombang yang sama dipakai untuk gambar laut dan untuk mengapungkan truk.
export const ombak = (x, z, t) => .085 * sin(x * .62 - t * 1.25) + .05 * sin(x * 1.35 + z * .5 + t * 1.8) + .035 * sin(z * .9 - t * 1.1);
const OMBAK = 'float ombak(float x,float z,float t){ return .085*sin(x*.62-t*1.25)+.05*sin(x*1.35+z*.5+t*1.8)+.035*sin(z*.9-t*1.1); }';
// Kedalaman dasar di sekitar laut [a, b, dalam]. Pantainya landai supaya truk bisa keluar masuk.
export const cekung = (x, daftar, dalam = 3.4) => daftar.reduce((y, [a, b, d = dalam]) => y - d * halus(x, a - 1.5, a + 5) * (1 - halus(x, b - 5, b + 1.5)), 0);
export function buatLaut(scene, daftar, muka, warna = [0x1787b8, 0x5fd3d6]) {
  const waktu = { value: 0 }, bahan = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .2, envMapIntensity: .8, bumpMap: teksturButir(), bumpScale: 1.4 }), dalam = { value: new THREE.Color(warna[0]) }, dangkal = { value: new THREE.Color(warna[1]) };
  bahan.onBeforeCompile = s => {
    Object.assign(s.uniforms, { waktu, dalam, dangkal });
    s.vertexShader = `uniform float waktu; attribute float tepi; varying float vTepi; varying vec2 vL;\n${OMBAK}\n` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTepi=tepi; vL=position.xz; transformed.y+=ombak(position.x,position.z,waktu);')
      .replace('#include <beginnormal_vertex>', 'float e=.15; vec3 objectNormal=normalize(vec3(ombak(position.x-e,position.z,waktu)-ombak(position.x+e,position.z,waktu),2.*e,ombak(position.x,position.z-e,waktu)-ombak(position.x,position.z+e,waktu)));');
    s.fragmentShader = 'uniform float waktu; uniform vec3 dalam,dangkal; varying float vTepi; varying vec2 vL;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      float d=vTepi+.35*sin(vL.y*.8+waktu*.4)+.2*sin(vL.y*2.1-waktu*.7);
      diffuseColor.rgb=mix(dangkal,dalam,smoothstep(.6,7.,d));
      float buih=smoothstep(.55,.0,abs(d-1.5-.55*sin(waktu*.8)))*.75+smoothstep(.3,.0,abs(d-3.1-.5*sin(waktu*.8+1.)))*.35;
      float kilau=smoothstep(.955,1.,sin(vL.x*1.1+sin(vL.y*.7+waktu*.6)*1.6+waktu*.5)*sin(vL.y*1.7-waktu*.4+sin(vL.x*.6)))*.5;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),clamp(buih+kilau,0.,.9));`);
  };
  for (const [a, b] of daftar) {
    const p = a - 2, q = b + 2, NX = Math.ceil((q - p) / .7), zs = [-78, -52, -36, -26, -19, -14, -11, -8.8, -7, -5.6, -4.4, -3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3, 4.4, 5.8, 7.5, 10, 14, 20, 34], pos = [], tepi = [], uv = [], idx = [];
    zs.forEach((z, j) => { for (let i = 0; i <= NX; i++) { const x = p + (q - p) * i / NX; pos.push(x, 0, z); uv.push(x / 5, z / 5); tepi.push(min(x - a, b - x)); if (i && j) { const n = j * (NX + 1) + i; idx.push(n - NX - 2, n - 1, n - NX - 1, n - NX - 1, n - 1, n); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('tepi', new THREE.Float32BufferAttribute(tepi, 1)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, bahan); m.position.y = muka; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  }
  return { maju(t) { waktu.value = t; } };
}

/* ---------- alat bantu ---------- */
// Gabungkan banyak balok atau tabung sewarna dalam satu gambar.
export function kawanan(induk, geo, mat, daftar, bayang = true) {
  const m = new THREE.InstancedMesh(geo, mat, daftar.length), o = new THREE.Object3D(), c = new THREE.Color();
  daftar.forEach(({ p, s = [1, 1, 1], r = [0, 0, 0], q, w }, i) => { o.position.set(...p); o.scale.set(...s); if (q) o.quaternion.copy(q); else o.rotation.set(...r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (w !== undefined) m.setColorAt(i, c.set(w)); });
  m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m;
}
export const KOTAK = new THREE.BoxGeometry(1, 1, 1), TALI = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
export const tali = (a, b, r) => { const d = V(0, 0, 0).subVectors(b, a), L = d.length(); return { p: a.clone().add(b).multiplyScalar(.5).toArray(), s: [r, L, r], q: new THREE.Quaternion().setFromUnitVectors(ATAS, d.divideScalar(L)) }; };

/* ---------- jalan di atas tiang ---------- */
const L = 4.35;
// Lembar jalan yang mengikuti dek(x). gaya 'aspal' bergaris, 'papan' dari kayu.
export function lembarDek(dek, a, b, geser = 0, gaya = 'aspal') {
  const kayu = gaya === 'papan', pos = [], col = [], uv = [], idx = [], profil = [[-L, .16], [-L + .3, .16], [-L + .32, 0], [-2.55, 0], [-2.5, 0], [-2.45, 0], [.7, 0], [.74, 0], [.84, 0], [.88, 0], [L - .32, 0], [L - .3, .16], [L, .16], [L, -.34], [-L, -.34], [-L, .16]], n = max(2, Math.ceil((b - a) / (kayu ? .2 : .6))), W = profil.length;
  for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; profil.forEach(([z, y], j) => { pos.push(x - geser, dek(x) + y, z); uv.push(x / 3, z / 3); if (kayu) { const k = (.74 + .26 * derau2(floor(x / .6) * 7.3, 3)) * (((x / .6) % 1 + 1) % 1 < .3 ? .55 : 1) * (j < 2 || j > 10 ? .8 : 1); col.push(.72 * k, .47 * k, .27 * k); } else { const garis = j === 4 || j === 7 || j === 8 ? floor(x / 1.6) % 2 === 0 || j === 4 : false, k = j < 2 || j > 10 ? .84 : garis ? .95 : .36; col.push(k, k, k * (garis ? .8 : 1.02)); } if (i && j) { const q = i * W + j; idx.push(q - W - 1, q - W, q - 1, q - W, q, q - 1); } }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: teksturButir(), roughness: .85, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
// Jembatan atau jalan layang biasa: jalan, tiang, dan pagar. lengkung: [[awal, akhir, tinggi]] busur merah. celah: bagian yang diurus rintangan.
export function buatDek(scene, { awal, akhir, dek, muka = 0, gaya = 'aspal', celah, lengkung = [], pagar: wPagar = 0xf4f1e8, tiang: wTiang = 0xe0dccf }) {
  for (const [a, b] of celah ? [[awal, celah[0]], [celah[1], akhir]] : [[awal, akhir]]) scene.add(lembarDek(dek, a, b, 0, gaya));
  const kosong = x => celah && x > celah[0] - .2 && x < celah[1] + .2, pagar = [], tiang = [], jarak = gaya === 'papan' ? 3.4 : 7.5;
  for (let x = awal + 1; x < akhir - .5; x += 1.9) for (const z of [-L + .15, L - .15]) { if (!kosong(x)) pagar.push({ p: [x, dek(x) + .34, z], s: [.1, .46, .1] }); if (x + 1.9 < akhir - .3 && !kosong(x) && !kosong(x + 1.9) && !(celah && x < celah[0] && x + 1.9 > celah[1])) { const a = dek(x), b = dek(x + 1.9); pagar.push({ p: [x + .95, (a + b) / 2 + .55, z], s: [1.95, .08, .08], r: [0, 0, Math.atan2(b - a, 1.9)] }); } }
  for (let x = awal + 3; x < akhir - 1; x += jarak) { const h = dek(x) - muka; if (h < .5 || kosong(x)) continue; if (gaya === 'papan') for (const z of [-3.4, 0, 3.4]) tiang.push({ p: [x, (dek(x) + muka) / 2 - .9, z], s: [.28, h + 1.4, .28] }); else { tiang.push({ p: [x, (dek(x) + muka) / 2 - 1.1, 0], s: [.95, h + 1.8, 2.2] }, { p: [x, dek(x) - .55, 0], s: [1.1, .45, 7.6] }); } }
  kawanan(scene, KOTAK, S(wPagar, .5), pagar, false); if (tiang.length) kawanan(scene, KOTAK, S(gaya === 'papan' ? 0x7d5230 : wTiang, .8), tiang);
  const gantung = []; for (const [a, b, h] of lengkung) for (const z of [-L - .1, L + .1]) {
    const y = x => dek(x) + h * (1 - ((x - a) / (b - a) * 2 - 1) ** 2), p = Array.from({ length: 17 }, (_, i) => { const x = a + (b - a) * i / 16; return V(x, y(x) - (i % 16 ? 0 : .4), z); });
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 40, .24, 10), S(0xd3242c, .4)); m.castShadow = true; scene.add(m); for (let x = a + 1.4; x < b - 1; x += 1.4) gantung.push(tali(V(x, y(x), z), V(x, dek(x) + .1, z), .035));
  }
  for (const [a, b, h] of lengkung) { const palang = []; for (const u of [-.45, 0, .45]) { const x = (a + b) / 2 + u * (b - a) / 2; palang.push({ p: [x, dek(x) + h * (1 - u * u), 0], s: [.22, .22, L * 2] }); } kawanan(scene, KOTAK, S(0xd3242c, .4), palang); }
  if (gantung.length) kawanan(scene, TALI, S(0xfffaf0, .45), gantung, false);
}

/* ---------- Jembatan Suramadu ---------- */
// dek(x): tinggi jalan. celah: [awal, akhir] bagian tengah yang belum terpasang.
export function buatSuramadu(scene, { awal, akhir, dek, celah, menara, muka }) {
  const beton = S(0xe9e6dc, .7), lembar = (a, b, geser) => lembarDek(dek, a, b, geser);
  scene.add(lembar(awal, celah[0]), lembar(celah[1], akhir));
  // Bagian tengah tergantung rendah sampai kabelnya tersambung.
  const tengah = new THREE.Group(), xt = (celah[0] + celah[1]) / 2; tengah.position.x = xt; tengah.add(lembar(celah[0] + .06, celah[1] - .06, xt)); scene.add(tengah);
  const tiang = [], pagar = []; for (let x = awal + 1; x < akhir - .5; x += 1.9) { if (x > celah[0] - .3 && x < celah[1] + .3) continue; for (const z of [-L + .15, L - .15]) pagar.push({ p: [x, dek(x) + .34, z], s: [.09, .42, .09] }); }
  for (let x = awal + 1; x < akhir - 2; x += 1.9) { if (x + 1.9 > celah[0] && x < celah[1]) continue; for (const z of [-L + .15, L - .15]) { const a = dek(x), b = dek(x + 1.9); pagar.push({ p: [x + .95, (a + b) / 2 + .53, z], s: [1.95, .07, .07], r: [0, 0, Math.atan2(b - a, 1.9)] }); } }
  kawanan(scene, KOTAK, S(0xf4f1e8, .5), pagar, false);
  for (let x = awal + 5; x < akhir - 1; x += 7.5) { if (menara.some(m => abs(m - x) < 3.4) || abs(x - xt) < 4) continue; for (const z of [-2.6, 2.6]) tiang.push({ p: [x, (dek(x) + muka) / 2 - 1.3, z], s: [.75, dek(x) - muka + 2, .75] }); tiang.push({ p: [x, dek(x) - .5, 0], s: [.9, .4, 7.4] }); }
  // Dua menara tinggi dengan kabel miring seperti kipas.
  const kabel = [], T = 11.5;
  for (const m of menara) {
    const d = dek(m); for (const z of [-L - .45, L + .45]) { tiang.push({ p: [m, d + T / 2 - 2.4, z], s: [.62, T + 5, .5] }, { p: [m, muka, z], s: [1.5, 1.1, 1.3] }); }
    for (const y of [5.6, 9.3]) tiang.push({ p: [m, d + y, 0], s: [.5, .55, L * 2 + 1] });
    for (const z of [-L - .1, L + .1]) for (const s of [-1, 1]) for (let i = 1; i <= 6; i++) { const x = m + s * (1.3 + i * 1.5); if (x < awal + .5 || x > akhir - .5 || x > celah[0] && x < celah[1]) continue; kabel.push(tali(V(m + s * .2, d + 4.6 + i * .98, z), V(x, dek(x) + .2, z), .034)); }
  }
  kawanan(scene, KOTAK, beton, tiang); kawanan(scene, TALI, S(0xfffaf0, .45), kabel, false);
  // Kabel pengangkat berwarna: muncul saat jawabannya pas.
  const angkat = menara.flatMap((m, i) => [-L - .1, L + .1].flatMap(z => [0, 1, 2].map(k => { const o = new THREE.Mesh(TALI, S(0xf3b71d, .4)); o.userData = { m, z, k, i }; o.visible = false; scene.add(o); return o; })));
  const a = V(0, 0, 0), b = V(0, 0, 0), d = V(0, 0, 0); let y = -2.1, vy = 0, mau = -2.1, tarik = 0, sambung = 0, bunyi = false;
  return {
    pasang() { y = mau = -2.1; vy = 0; tarik = sambung = 0; bunyi = false; angkat.forEach(o => { o.visible = false; }); },
    warna(c) { angkat.forEach(o => o.material.color.set(c)); },
    goyang() { vy = -2.4; },
    benar() { sambung = 1; },
    maju(dt, t, tenang, kena) {
      if (sambung) { tarik = min(1, tarik + dt * 1.6); if (tarik > .75) mau = 0; }
      vy += ((mau - y) * 34 - vy * 7) * dt; y += vy * dt; if (mau === 0 && !bunyi && y > -.06) { bunyi = true; kena(); }
      tengah.position.y = y; tengah.rotation.z = mau ? .05 * sin(t * .9) * (tenang ? 0 : 1) : 0; tengah.rotation.x = mau && !tenang ? .03 * sin(t * 1.3) : 0;
      for (const o of angkat) { o.visible = tarik > .02; if (!o.visible) continue; const { m, z, k, i } = o.userData, s = i ? -1 : 1, x = xt - s * (.5 + k * .9); a.set(m + s * .2, dek(m) + 7 + k * 1.5, z); b.set(x, dek(x) + y + .2, z); b.lerpVectors(a, b, min(1, tarik * 1.25)); d.subVectors(b, a); const l = d.length(); o.position.copy(a).add(b).multiplyScalar(.5); o.scale.set(.06, l, .06); o.quaternion.setFromUnitVectors(ATAS, d.divideScalar(l)); }
    }
  };
}

/* ---------- kapal pinisi ---------- */
// Tujuh layar: tiga layar depan, dua layar besar, dan dua layar puncak.
const LAYAR = [[[3.6, 1.25], [1.75, 4.5], [2.75, 1.35]], [[4.3, 1.45], [1.7, 5.1], [3.5, 1.5]], [[4.95, 1.62], [1.65, 5.6], [4.25, 1.65]], [[1.15, 1.35], [1.2, 4.1], [-.75, 4.7], [-1.05, 1.5]], [[-1.55, 1.35], [-1.5, 3.75], [-3.25, 4.35], [-3.6, 1.6]], [[1.15, 4.3], [1.2, 5.75], [-.6, 4.9]], [[-1.55, 3.95], [-1.5, 5.35], [-3.1, 4.55]]];
export function buatPinisi(scene, skala = 1, lengkap = false) {
  const g = new THREE.Group(), badan = new THREE.Group(); g.add(badan); scene.add(g); g.scale.setScalar(skala);
  // Lambung melengkung dari irisan melintang.
  const pos = [], col = [], idx = [], N = 22, M = 10, c = new THREE.Color();
  for (let i = 0; i <= N; i++) { const u = i / N, x = -3.7 + 7.4 * u, isi = max(0, 1 - Math.pow(abs(u * 2 - .96), 2.7)), lebar = .06 + 1.02 * Math.pow(isi, .62), atas = .95 + .62 * Math.pow(abs(u * 2 - 1), 2.4) + (u > .5 ? .2 * (u - .5) : 0), bawah = -.62 * Math.pow(isi, .35);
    for (let j = 0; j <= M; j++) { const a = j / M * 2 - 1, h = Math.pow(abs(a), 1.7), y = bawah + (atas - bawah) * h, z = Math.sign(a) * lebar * Math.pow(sin(min(1, abs(a) * 1.05) * PI / 2), .8); pos.push(x, y, z); c.set(h > .86 ? 0xf6efe0 : h > .68 ? 0x1f7f8c : h > .62 ? 0xf6efe0 : 0x7a4526); col.push(c.r, c.g, c.b); if (i && j) { const q = i * (M + 1) + j; idx.push(q - M - 2, q - 1, q - M - 1, q - M - 1, q - 1, q); } } }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); h.setIndex(idx); h.computeVertexNormals();
  const tambah = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; badan.add(m); return m; }, kayu = S(0x9a6236, .7), tiang = S(0xc79257, .6);
  tambah(h, S(0xffffff, .6, { vertexColors: true, side: THREE.DoubleSide }));
  tambah(new THREE.BoxGeometry(6, .08, 1.5).translate(-.1, .86, 0), kayu); tambah(new THREE.BoxGeometry(1.5, .75, 1).translate(-2.4, 1.25, 0), S(0xfaf3e2, .6)); tambah(new THREE.BoxGeometry(1.75, .1, 1.25).translate(-2.4, 1.67, 0), S(0xc7362f, .6));
  for (const [x, t] of [[1.25, 5.3], [-1.45, 4.9]]) tambah(new THREE.CylinderGeometry(.045, .09, t, 10).translate(x, .8 + t / 2, 0), tiang);
  tambah(new THREE.CylinderGeometry(.035, .075, 2.4, 10).rotateZ(-PI / 2 + .16).translate(4.4, 1.62, 0), tiang);
  const kain = S(0xfffaf0, .8, { side: THREE.DoubleSide }), layar = LAYAR.map((t, n) => {
    const p = [], ix = [], K = 8, T = t.length === 3 ? [...t, t[2]] : t; for (let i = 0; i <= K; i++) for (let j = 0; j <= K; j++) { const u = i / K, v = j / K, l = k => (T[0][k] * (1 - v) + T[1][k] * v) * (1 - u) + (T[3][k] * (1 - v) + T[2][k] * v) * u; p.push(l(0), l(1), .34 * sin(u * PI) * sin(v * PI * .9 + .15)); if (i && j) { const q = i * (K + 1) + j; ix.push(q - K - 2, q - 1, q - K - 1, q - K - 1, q - 1, q); } }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); f.setIndex(ix); f.computeVertexNormals(); const y0 = max(...t.map(k => k[1])); f.translate(0, -y0, 0); const m = tambah(f, kain); m.position.y = y0; m.userData = { buka: 1, mau: 1, tunda: 0, n }; return m;
  });
  return {
    g, badan, layar,
    pasang(n) { layar.forEach((m, i) => { m.userData.buka = m.userData.mau = i < n ? 1 : 0; }); },
    kembang() { let k = 0; layar.forEach(m => { if (!m.userData.mau) { m.userData.mau = 1; m.userData.tunda = .15 + k++ * .28; } }); return k; },
    maju(dt, t, tenang) { for (const m of layar) { const u = m.userData; if (u.tunda > 0) u.tunda -= dt; else u.buka += (u.mau - u.buka) * (1 - exp(-dt * 6)); m.visible = u.buka > .03; m.scale.set(1, max(.03, u.buka), (tenang ? 1 : 1 + .16 * sin(t * 2 + u.n)) * u.buka); } badan.rotation.x = tenang ? 0 : .035 * sin(t * .9); badan.rotation.z = tenang ? 0 : .02 * sin(t * 1.15); }
  };
}

/* ---------- tebing karst ---------- */
export function buatKarst(scene, daftar) {
  const g = new THREE.SphereGeometry(1, 44, 22), p = g.attributes.position, c = [], batu = new THREE.Color(0xb9b7a8), gelap = new THREE.Color(0x77786c), hijau = new THREE.Color(0x4e8f45), w = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = halus(y, -1, 1), k = 1 + .16 * sin(a * 5 + y * 2) + .1 * sin(a * 11) + .1 * (derau2(a * 3 + 9, y * 5 + 4) - .5), r = (.62 + .38 * Math.pow(max(0, 1 - y * y), .3)) * k; const l = Math.hypot(x, z) || 1; const rr = min(1, Math.pow(l, .45)) * r; p.setXYZ(i, x / l * rr, y + .1 * sin(a * 4), z / l * rr); const n = derau2(a * 6, y * 9); w.copy(gelap).lerp(batu, n * .8 + .2).lerp(hijau, halus(t + n * .28 + .06 * sin(a * 7), .72, .9)); c.push(w.r, w.g, w.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  return kawanan(scene, g, S(0xffffff, .92, { vertexColors: true, flatShading: false }), daftar.map(([x, z, r, t], i) => ({ p: [x, t * .55 - 1.4, z], s: [r, t, r * .9], r: [0, i * 1.7, 0] })), false);
}

/* ---------- karapan sapi ---------- */
// Dua pasang sapi berhias menarik kaleles. Jokinya hanya berdiri dan berpegangan.
export function buatKarapan(scene, z0) {
  const kulit = S(0xb9743f, .75), gelap = S(0x3a2a22, .7), tanduk = S(0xf4ead2, .5), emas = S(0xf3b71d, .4), kayu = S(0x8a5a34, .8), pasangan = [];
  const bola = new THREE.SphereGeometry(1, 16, 12), kaki = new THREE.CylinderGeometry(.075, .055, .62, 8).translate(0, -.3, 0);
  for (let n = 0; n < 2; n++) {
    const g = new THREE.Group(); scene.add(g); const kakiku = [], T = (geo, mat, p, s = [1, 1, 1], r = [0, 0, 0], i = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; i.add(m); return m; }, kain = S([0xd8283c, 0x1f7fd0][n], .6);
    const sapi = [-.42, .42].map(z => { const s = new THREE.Group(); s.position.set(1.2, .62, z); g.add(s); T(bola, kulit, [0, .28, 0], [.72, .36, .3], [0, 0, .05], s); T(bola, kulit, [.42, .46, 0], [.34, .32, .25], [0, 0, 0], s); T(bola, kulit, [.88, .66, 0], [.29, .19, .16], [0, 0, -.35], s); T(bola, gelap, [1.08, .56, 0], [.11, .1, .12], [0, 0, 0], s); T(bola, kain, [-.05, .4, 0], [.5, .27, .325], [0, 0, 0], s); T(new THREE.TorusGeometry(.24, .045, 8, 18), emas, [.6, .53, 0], [1, 1.1, 1], [0, PI / 2, 0], s);
      for (const k of [-1, 1]) { T(new THREE.ConeGeometry(.045, .3, 8), tanduk, [.84, .9, k * .15], [1, 1, 1], [k * .45, 0, .25], s); T(bola, gelap, [1, .72, k * .125], [.032, .038, .03], [0, 0, 0], s); T(bola, kulit, [.72, .74, k * .2], [.05, .035, .11], [0, 0, 0], s); }
      for (const [x, k] of [[.42, -.14], [.42, .14], [-.5, -.14], [-.5, .14]]) { const m = T(kaki, kulit, [x, .06, k], [1, 1, 1], [0, 0, 0], s); m.userData.sendiri = true; kakiku.push(m); }
      T(new THREE.CylinderGeometry(.018, .03, .5, 6).translate(0, -.25, 0), gelap, [-.7, .42, 0], [1, 1, 1], [0, 0, -.35], s); return s; });
    T(new THREE.BoxGeometry(.09, .09, 1.25), emas, [1.55, 1.38, 0]); for (const z of [-.2, .2]) T(new THREE.CylinderGeometry(.035, .035, 3.1, 8).rotateZ(PI / 2), kayu, [.15, .55, z], [1, 1, 1], [0, 0, .38]);
    const joki = new THREE.Group(); joki.position.set(-.95, .28, 0); g.add(joki); T(new THREE.CapsuleGeometry(.15, .28, 4, 10), kain, [0, .55, 0], [1, 1, 1], [0, 0, -.12], joki); T(bola, S(0xa86d44, .7), [.05, .95, 0], [.16, .17, .16], [0, 0, 0], joki); T(bola, emas, [.04, 1.03, 0], [.172, .11, .172], [0, 0, 0], joki); for (const z of [-.1, .1]) { T(new THREE.CylinderGeometry(.055, .055, .4, 8), gelap, [-.02, .18, z], [1, 1, 1], [0, 0, 0], joki); T(new THREE.CylinderGeometry(.04, .04, .5, 8), S(0xa86d44, .7), [.24, .62, z * 1.6], [1, 1, 1], [0, 0, 1.15], joki); }
    ringkas(g); pasangan.push({ g, sapi, joki, kakiku, z: z0 - n * 2.1, x: 0, fase: n * 1.7 });
  }
  return { pasangan, maju(dt, t, laju, tinggi, efek) { for (const p of pasangan) { p.fase += dt * (2 + laju * 1.35); const lari = min(1, laju / 4); p.g.position.set(p.x, tinggi(p.x) , p.z); p.kakiku.forEach((k, i) => { k.rotation.z = lari * .85 * sin(p.fase + [0, .5, PI, PI + .5][i % 4] + floor(i / 4) * .4); }); p.sapi.forEach((s, i) => { s.position.y = .62 + lari * .09 * sin(p.fase + i * .5 + 1); s.rotation.z = lari * .07 * sin(p.fase + i * .5); }); p.joki.rotation.z = lari * .08 * sin(p.fase); if (laju > 3 && Math.random() < dt * 9) efek?.asap(V(p.x - 1.2, tinggi(p.x) + .1, p.z), V(-1, .5, 0), .5, 0xd9bd8c, .8, .35); } } };
}

/* ---------- perahu dan benda pelabuhan ---------- */
export function buatPerahu(scene, daftar, warna = [0xe83e52, 0x1f7fd0, 0xf3b71d, 0x0d8f80]) {
  const g = new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, PI * .5, PI * .5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * 1.9, p.getY(i) * .55 + .42 * x ** 4, p.getZ(i) * .72 * (1 - .25 * x ** 4)); } g.computeVertexNormals();
  const isi = daftar.map(([x, z, r = 0, s = 1], i) => ({ x, z, r, s, w: warna[i % 4] })), lambung = kawanan(scene, g, S(0xffffff, .5, { side: THREE.DoubleSide }), isi.map(b => ({ p: [b.x, 0, b.z], w: b.w }))), lantai = kawanan(scene, new THREE.CylinderGeometry(1, 1, .06, 20).scale(1.62, 1, .6).translate(0, -.12, 0), S(0xc99a62, .8), isi.map(b => ({ p: [b.x, 0, b.z] })), false); lambung.frustumCulled = lantai.frustumCulled = false;
  const o = new THREE.Object3D(); return { isi, maju(t, muka) { isi.forEach((b, i) => { b.y = muka + .34 + ombak(b.x, b.z, t); o.position.set(b.x, b.y, b.z); o.rotation.set(.05 * sin(t * 1.2 + i), b.r, .05 * sin(t + i)); o.scale.setScalar(b.s); o.updateMatrix(); lambung.setMatrixAt(i, o.matrix); lantai.setMatrixAt(i, o.matrix); }); lambung.instanceMatrix.needsUpdate = lantai.instanceMatrix.needsUpdate = true; } };
}
// Rakit bambu miring untuk melompat dari air.
export function buatRakit(scene, x0, x1, tinggi) {
  const n = Math.ceil((x1 - x0) / .32), d = []; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n; d.push({ p: [x, tinggi(x) - .13, 0], s: [.15, 7.4, .15], r: [PI / 2, 0, 0], w: i % 5 === 2 ? 0xd8863a : i % 2 ? 0xe2c477 : 0xd4b463 }); }
  kawanan(scene, new THREE.CylinderGeometry(1, 1, 1, 10), S(0xffffff, .55), d);
}
// Derek pelabuhan yang berdiri di belakang trek.
// Titian apung: papan di atas tong yang naik turun mengikuti ombak. ubah(x) menggeser papan saat titian belum tersambung.
export function buatTitian(scene, daftar, tinggi, celah = [], ubah = () => null) {
  const xs = []; for (const [a, b] of daftar) for (let x = a + .3; x < b; x += .6) if (!celah.some(([p, q]) => x > p && x < q)) xs.push(x);
  const papan = kawanan(scene, KOTAK, S(0xffffff, .8), xs.map((x, i) => ({ p: [x, 0, 0], w: [0xc08a52, 0xb07a44, 0xcb9a62][(i * 7) % 3] }))), xt = xs.filter((_, i) => i % 4 === 1), tong = kawanan(scene, new THREE.CylinderGeometry(1, 1, 1, 14).rotateX(PI / 2), S(0xffffff, .45), xt.flatMap((x, i) => [-2.6, 0, 2.6].map(z => ({ p: [x, 0, z], w: [0x1f7fd0, 0x2f9e6a, 0xf0892a][i % 3] })))), pagar = kawanan(scene, KOTAK, S(0xffffff, .6), xt.flatMap(x => [-3.7, 3.7].map(z => ({ p: [x, 0, z], w: 0xfffaf0 }))), false), o = new THREE.Object3D(); papan.frustumCulled = tong.frustumCulled = pagar.frustumCulled = false;
  const letak = (m, n, x, y, z, sx, sy, sz, r) => { const u = ubah(x); o.position.set(x + (u?.[0] || 0), y + (u?.[1] || 0), z + (u?.[2] || 0)); o.rotation.set(0, 0, r); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(n, o.matrix); };
  return { maju() { xs.forEach((x, i) => letak(papan, i, x, tinggi(x) - .08, 0, .55, .14, 7.6, Math.atan2(tinggi(x + .3) - tinggi(x - .3), .6))); xt.forEach((x, i) => { const y = tinggi(x); [-2.6, 0, 2.6].forEach((z, j) => letak(tong, i * 3 + j, x, y - .48, z, .36, .36, 1.5, 0)); [-3.7, 3.7].forEach((z, j) => letak(pagar, i * 2 + j, x, y + .2, z, .14, .5, .14, 0)); }); papan.instanceMatrix.needsUpdate = tong.instanceMatrix.needsUpdate = pagar.instanceMatrix.needsUpdate = true; } };
}
export function buatDerek(scene, daftar) {
  const b = []; for (const [x, z, w] of daftar) { for (const dx of [-1.4, 1.4]) for (const dz of [-.8, .8]) b.push({ p: [x + dx, 3, z + dz], s: [.24, 6, .24], w }); b.push({ p: [x, 6, z], s: [3.3, .34, 2], w }, { p: [x + 1.2, 6.4, z], s: [8.4, .3, .5], w }, { p: [x - .8, 7.6, z], s: [.22, 2.6, .3], w }, { p: [x - .6, 5.7, z], s: [1, .8, 1.1], w: 0xfffaf0 }, { p: [x + 3.4, 4.8, z], s: [.05, 3, .05], w: 0x2b2350 }, { p: [x + 3.4, 3, z], s: [2, .85, .9], w: 0x1f7fd0 }); for (const s of [[-.8, 8.8, 5.2, 6.5], [-.8, 8.8, -2.8, 6.5]]) { const q = tali(V(x + s[0], s[1], z), V(x + s[2], s[3], z), .05); b.push({ ...q, s: [.07, q.s[1], .07], w }); } }
  kawanan(scene, KOTAK, S(0xffffff, .5), b);
}

// Kapal feri yang lewat pelan di kejauhan.
export function buatFeri(scene, daftar, muka) {
  const semua = daftar.map(([x, z, laju, w], n) => { const g = new THREE.Group(); scene.add(g); const s = new THREE.Shape(); s.moveTo(-6.4, 2); s.lineTo(7.6, 2); s.quadraticCurveTo(6.6, .3, 5.4, -.8); s.lineTo(-5.8, -.8); s.closePath(); const h = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelSize: .25, bevelThickness: .4, bevelSegments: 2 }).translate(0, 0, -1.5), S(w, .5)); g.add(h);
    const b = [{ p: [0, .15, 1.93], s: [12, .3, .06], w: 0xffffff }, { p: [-.6, 2.9, 0], s: [9.6, 1.5, 2.9], w: 0xffffff }, { p: [-.8, 4.25, 0], s: [7.2, 1.2, 2.5], w: 0xfff3da }, { p: [2.2, 5.4, 0], s: [1.8, 1.1, 2.2], w: 0xffffff }, { p: [-2.4, 5.7, 0], s: [1.1, 1.8, 1], w: 0xf3b71d }, { p: [-2.4, 6.4, 0], s: [1.14, .4, 1.04], w: 0x2b2350 }]; for (let i = 0; i < 9; i++) b.push({ p: [-4.6 + i, 3, 1.46], s: [.55, .55, .06], w: 0x4c7ea3 }); for (let i = 0; i < 6; i++) b.push({ p: [-3.6 + i * 1.1, 4.3, 1.26], s: [.6, .5, .06], w: 0x4c7ea3 }); kawanan(g, KOTAK, S(0xffffff, .5), b, false); g.position.set(x, muka, z); if (laju < 0) g.rotation.y = PI; return { g, x, laju, n }; });
  return { maju(dt, t, a, b) { for (const k of semua) { k.x += k.laju * dt; if (k.x > b) k.x = a; if (k.x < a) k.x = b; k.g.position.set(k.x, muka + .1 + .12 * sin(t * .8 + k.n), k.g.position.z); k.g.rotation.x = .02 * sin(t * .7 + k.n * 2); } } };
}
// Gedung kota di kejauhan, jendelanya dari satu gambar kecil.
export function buatGedung(scene, daftar) {
  const k = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 16; i++) { g.fillStyle = (i * 7) % 5 ? '#5f88a8' : '#ffe49a'; g.fillRect((i % 4) * 16 + 3, floor(i / 4) * 16 + 3, 10, 9); }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  const warna = [0xf3e3c8, 0xe9a38a, 0xa9cfd8, 0xf6cf86, 0xc8d9b4, 0xe7e4ef], bagi = [[], [], []]; daftar.forEach(([x, z, l, h], i) => bagi[i % 3].push({ p: [x, h / 2 - .5, z], s: [l, h, 4], w: warna[i % 6] }));
  bagi.forEach((d, i) => { if (!d.length) return; const geo = new THREE.BoxGeometry(1, 1, 1), uv = geo.attributes.uv, n = geo.attributes.normal; for (let j = 0; j < uv.count; j++) if (abs(n.getY(j)) > .5) uv.setXY(j, .02, .02); else uv.setXY(j, uv.getX(j) * (1 + i % 2), uv.getY(j) * (2 + i)); kawanan(scene, geo, S(0xffffff, .8, { map: t }), d, false); });
}

/* ---------- pelampung truk ---------- */
// Ban pelampung bergaris yang mengembang begitu truk masuk air.
export function buatPelampung(truk) {
  const g = new THREE.TorusGeometry(1, .17, 14, 44).rotateX(PI / 2), p = g.attributes.position, c = [], a = new THREE.Color(0xff7a1a), b = new THREE.Color(0xfffaf0); for (let i = 0; i < p.count; i++) { const s = Math.atan2(p.getZ(i), p.getX(i)); const w = floor((s + PI) / (PI / 4)) % 2 ? a : b; c.push(w.r, w.g, w.b); p.setXYZ(i, p.getX(i) * 1.5, p.getY(i) * 1.35, p.getZ(i) * .98); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, S(0xffffff, .35, { vertexColors: true })); m.position.y = .58; m.visible = false; m.castShadow = true; truk.add(m); let k = 0;
  return { maju(dt, air) { k += ((air ? 1 : 0) - k) * (1 - exp(-dt * (air ? 7 : 5))); m.visible = k > .04; m.scale.set(.6 + .4 * k, k, .6 + .4 * k); } };
}

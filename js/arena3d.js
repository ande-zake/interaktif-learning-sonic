// Bagian bersama permainan khusus: pemandangan, kamera, konfeti, pesan, tombol, dan tingkat.
import * as THREE from 'three';
import { buatStudio, CAT } from './studio3d.js';
import { nada, ubahSuara, adaMusik, ubahMusik, suaraNyala } from './suara3d.js';
import { pesan, ulangi as ucapLagi } from './bahasa3d.js';
import { telur, adonan, pahat } from './pahat3d.js';
import { teksturButir } from './medan3d.js';

export const $ = id => document.getElementById(id);
export { KATA, WORD } from './bahasa3d.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const S = (color, roughness = .7, lain) => new THREE.MeshStandardMaterial({ color, roughness, ...lain });
export const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const acak = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Tingkat naik bila 4 dari 5 jawaban terakhir benar tanpa bantuan, turun bila 2 terakhir perlu bantuan.
export function buatTingkat(id, maks) {
  const KUNCI = 'garasi-kilat-ajar';
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
  const d = baca()[id] || {}, st = { t: Number.isInteger(d.t) ? Math.max(0, Math.min(maks, d.t)) : 0, h: Array.isArray(d.h) ? d.h.slice(-5) : [] };
  return {
    nilai: () => st.t,
    catat(mandiri) {
      st.h = [...st.h, mandiri ? 1 : 0].slice(-5);
      if (st.h.reduce((a, b) => a + b, 0) >= 4 && st.t < maks) { st.t++; st.h = []; }
      else if (st.h.length > 1 && !st.h.slice(-2).some(Boolean) && st.t) { st.t--; st.h = []; }
      try { localStorage.setItem(KUNCI, JSON.stringify({ ...baca(), [id]: st })); } catch { /* tetap bisa main */ }
    }
  };
}

// Tajuk rimbun: beberapa bola dilebur menjadi satu, gelap di bawah dan terang di atas.
function tajukRimbun() {
  const g = pahat(adonan([[telur(0, 2.2, 0, .92, .8, .9), 0], [telur(.62, 1.95, .3, .56, .5, .5), .22], [telur(-.6, 2.05, .34, .58, .52, .52), .22], [telur(.12, 2.85, .2, .6, .52, .5), .22], [telur(-.2, 1.85, .62, .5, .42, .42), .22]]), [-1.4, 1.2, 0], [1.4, 3.6, 1.3], .2);
  return bayangi(g, y => .5 + .55 * THREE.MathUtils.smoothstep(y, 1.4, 3.1));
}
const bayangi = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = f(p.getY(i), p.getX(i), p.getZ(i)); c.push(k, k, k); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
function tajukPinus() {
  const g = new THREE.LatheGeometry([[0, 5.3], [.1, 5.1], [.5, 4.25], [.34, 4.2], [.8, 3.3], [.56, 3.22], [1.08, 2.2], [.8, 2.12], [1.3, 1.1], [.9, 1.02], [0, 1.25]].map(([r, y]) => new THREE.Vector2(r, y)), 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .11 * Math.sin(a * 6 + p.getY(i) * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return bayangi(g, (y, x, z) => .55 + .1 * y * .8 + .12 * Math.hypot(x, z));
}
const lengkungKelapa = t => .55 * t * t;
function batangKelapa() { const g = new THREE.CylinderGeometry(.085, .17, 3.6, 8, 9).translate(0, 1.8, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 3.6; p.setX(i, p.getX(i) * (1 + .1 * Math.sin(t * 9 * Math.PI + .5)) + lengkungKelapa(t)); } g.computeVertexNormals(); return g; }
function daunKelapa() {
  const pos = [], idx = [], c = [], P = 9, R = 9;
  for (let k = 0; k < P; k++) { const a = k * Math.PI * 2 / P + (k % 2) * .2, L = 1.35 + k % 3 * .18, naik = .5 + k % 2 * .28; for (let i = 0; i <= R; i++) { const t = i / R, r = L * t, y = 3.58 + naik * t * 1.1 - 1.35 * t * t, w = .2 * Math.sin(Math.PI * Math.min(1, t * .92 + .08)) * (i % 2 ? 1 : .72); for (const s of [-1, 0, 1]) { pos.push(lengkungKelapa(1) + Math.cos(a) * r - Math.sin(a) * w * s, y - Math.abs(s) * w * .45, Math.sin(a) * r + Math.cos(a) * w * s); const q = s ? .72 + .3 * t : 1; c.push(q, q, q * .9); } if (i) { const n = (k * (R + 1) + i) * 3; idx.push(n - 3, n - 2, n, n - 2, n + 1, n, n - 2, n - 1, n + 1, n - 1, n + 2, n + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function buatArena({ luas = 5.5, pohon = 14, awalPohon = -14, jarakPohon = 2.3, kosong = [0, 0], jauhPohon = 6.5, celah = 0, polos = false, kelapa = false, musik = false, laut = [], dasarLaut = () => 0, pantai = 0, kabut = [26, 66], pinus = false, rentang = [-130, 210], warna: W = {} } = {}) {
  W = { rumput: 0x6fae55, bukit: [0x58924a, 0x4c8743, 0x5f9a4e, 0x538d47], kabut: 0xcdeefb, tajuk: 0x47a043, ...W };
  const kanvas = $('kanvas'), { renderer, scene, matahari, jagaKualitas } = buatStudio(kanvas, { luas, bayangan: 1024 });
  scene.fog = new THREE.Fog(W.kabut, ...kabut);
  const taruh = (geo, mat, bayang = true, induk = scene) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; };
  const petak = teksturButir().clone(); petak.repeat.set(70, 33); petak.needsUpdate = true;
  // `celah`: jalur kosong di tengah untuk medan trek yang punya cekungan sendiri.
  const matRumput = S(W.rumput, .95, { map: petak }), rumput = z => { const g = new THREE.PlaneGeometry(340, 80 - celah).rotateX(-Math.PI / 2).translate(40, -.02, z * (40 + celah / 2)), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) / 2); return g; };
  if (!polos && !laut.length) for (const z of [1, -1]) taruh(rumput(z), matRumput, false);
  // Bila ada laut, daratan dipotong dan tepinya melandai menjadi pantai berpasir.
  if (!polos && laut.length) {
    const xs = [rentang[0], ...laut.flatMap(([a, b]) => [a - 7, a - 4.5, a - 2.5, a - 1.2, a, a + 1, a + 2, a + 3.2, a + 5, NaN, b - 5, b - 3.2, b - 2, b - 1, b, b + 1.2, b + 2.5, ...(pantai ? [b + 2 + pantai, b + 3.5 + pantai, b + 6 + pantai] : [b + 4.5, b + 7])]), rentang[1]], pos = [], uv = [], col = [], idx = [], h = new THREE.Color(W.rumput), p = new THREE.Color(W.pasir || 0xecd3a0), c = new THREE.Color();
    for (const z of [1, -1]) for (let i = 1; i < xs.length; i++) { const a = xs[i - 1], b = xs[i]; if (!(b > a)) continue; const o = pos.length / 3; for (const x of [a, b]) for (const w of [celah, 14, 80]) { pos.push(x, -.02 + dasarLaut(x), z * w); uv.push(x / 4.9, w / 4.9); c.copy(h).lerp(p, laut.reduce((k, [q, r]) => Math.max(k, THREE.MathUtils.smoothstep(x, q - 5, q - 2) * (1 - THREE.MathUtils.smoothstep(x, r + 2 + pantai, r + 5 + pantai))), 0)); col.push(c.r, c.g, c.b); } for (const k of [0, 1]) z > 0 ? idx.push(o + k, o + k + 1, o + k + 3, o + k + 1, o + k + 4, o + k + 3) : idx.push(o + k, o + k + 3, o + k + 1, o + k + 1, o + k + 3, o + k + 4); }
    const g = new THREE.BufferGeometry(), t = petak.clone(); t.repeat.set(1, 1); t.needsUpdate = true; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); taruh(g, S(0xffffff, .95, { map: t, vertexColors: true }), false);
  }
  const bukit = new THREE.Group(); scene.add(bukit);
  if (polos) pohon = 0; else for (const [x, z, r, c] of [[-24, -28, 12, W.bukit[0]], [-6, -34, 15, W.bukit[1]], [14, -30, 12, W.bukit[2]], [30, -26, 13, W.bukit[3]]])
    taruh(new THREE.SphereGeometry(r, 40, 24).scale(1.3, .5, 1).translate(x, -1.5, z), S(c, 1), false, bukit);
  // Pohon dibagi per kelompok supaya yang di luar layar tidak ikut digambar.
  const xPohon = i => { const x = awalPohon + i * jarakPohon; return x > kosong[0] && x < kosong[1] ? x + kosong[1] - kosong[0] : x; }, daftarPohon = [], ISI = 10;
  if (pohon) {
    const gBatang = kelapa ? batangKelapa() : pinus ? new THREE.CylinderGeometry(.09, .2, 2.4, 10).translate(0, 1.1, 0) : new THREE.CylinderGeometry(.11, .2, 1.7, 12).translate(0, .8, 0), gTajuk = kelapa ? daunKelapa() : pinus ? tajukPinus() : tajukRimbun(), mBatang = S(kelapa ? 0xa07c52 : 0x7d5230, .9), mTajuk = S(W.tajuk, .8, { vertexColors: true, side: kelapa ? THREE.DoubleSide : THREE.FrontSide });
    for (let a = 0; a < pohon; a += ISI) {
      const n = Math.min(ISI, pohon - a), batang = new THREE.InstancedMesh(gBatang, mBatang, n), tajuk = new THREE.InstancedMesh(gTajuk, mTajuk, n);
      for (let k = 0; k < n; k++) {
        const i = a + k, s = .85 + (i * 37 % 10) / 13, m = new THREE.Matrix4().makeRotationY(i * 1.9).scale(V(s, s * (.92 + i % 4 * .07), s)).setPosition(xPohon(i), 0, i % 3 ? -jauhPohon - (i * 53 % 7) : -jauhPohon - 3.5);
        batang.setMatrixAt(k, m); tajuk.setMatrixAt(k, m); tajuk.setColorAt(k, new THREE.Color().setHSL(0, 0, .82 + (i * 29 % 10) / 55));
      }
      if (laut.length) { const mp = new THREE.Matrix4(), vp = V(0, 0, 0); for (let k = 0; k < n; k++) { batang.getMatrixAt(k, mp); vp.setFromMatrixPosition(mp); if (laut.some(([p, r]) => vp.x > p - 2.5 && vp.x < r + 2.5)) { batang.setMatrixAt(k, mp.makeScale(0, 0, 0)); tajuk.setMatrixAt(k, mp); } } }
      batang.castShadow = tajuk.castShadow = true; scene.add(batang, tajuk); daftarPohon.push(batang, tajuk);
    }
  }

  // Kamera menghitung jaraknya sendiri supaya `lebar` dan `tinggi` selalu masuk layar.
  const kamera = new THREE.PerspectiveCamera(38, 1, .1, 140), incar = V(0, 1, 0), tuju = V(0, 0, 0), pos = V(0, 0, 0);
  const lihat = { incar: V(0, 1, 0), arah: V(0, .5, 1), lebar: 7, tinggi: 5, cepat: 3 };
  // surya: 1 = matahari tepat di atas kepala. gelap: 1 = di dalam gua. z: pusat bayangan ke depan atau belakang.
  const suasana = { surya: 0, gelap: 0, z: 0 }; let segera = true, trauma = 0, jam = 0;
  function kameraMaju(dt) {
    const t = Math.tan(kamera.fov * Math.PI / 360), d = Math.max(lihat.lebar / 2 / t / kamera.aspect, lihat.tinggi / 2 / t);
    tuju.copy(lihat.arah).setLength(d).add(lihat.incar);
    const k = segera ? 1 : 1 - Math.exp(-dt * lihat.cepat); segera = false;
    pos.lerp(tuju, k); incar.lerp(lihat.incar, k); kamera.position.copy(pos); kamera.lookAt(incar);
    // Guncangan mengecil dengan halus dan tidak pernah mengubah posisi asli kamera.
    trauma = Math.max(0, trauma - dt * 1.5); jam += dt * 30; const g = tenang ? 0 : trauma * trauma * .16;
    if (g) { kamera.position.x += g * Math.sin(jam * 1.7); kamera.position.y += g * Math.sin(jam * 2.3); kamera.rotation.z += g * .12 * Math.sin(jam * 1.1); }
    const s = suasana.surya, terang = 1 - suasana.gelap; matahari.target.position.set(incar.x, 0, suasana.z); matahari.position.set(incar.x + 3.5 - 3.4 * s, 9.5 + 2.5 * s, 6 - 5.9 * s + suasana.z);
    matahari.intensity = 3.4 * (.16 + .84 * terang); scene.environmentIntensity = .55 * (.3 + .7 * terang);
  }
  function ukuran() {
    const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); segera = true;
  }
  new ResizeObserver(ukuran).observe(kanvas); kanvas.addEventListener('ketajaman', ukuran); ukuran();

  // Butiran: konfeti, cipratan air, dan lumpur memakai kolam yang sama.
  const N = 160, butir = Array.from({ length: N }, () => ({ p: V(0, -9, 0), v: V(0, 0, 0), u: 0, a: 0, s: 0 }));
  const kumpulan = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .12, .03), new THREE.MeshStandardMaterial({ roughness: .5 }), N), warna = new THREE.Color();
  for (let i = 0; i < N; i++) kumpulan.setColorAt(i, warna.set('#fff'));
  kumpulan.frustumCulled = false; scene.add(kumpulan);
  let giliran = 0;
  function sembur(p, n, warnawarni, kuat = 1) {
    if (tenang) return;
    for (let i = 0; i < n; i++) {
      const k = giliran++ % N, b = butir[k], a = i * 2.4, r = kuat * (.8 + i % 5 * .4);
      b.p.copy(p); b.v.set(Math.cos(a) * r, kuat * (3 + i % 7 * .45), Math.sin(a) * r); b.u = 2.6; b.a = i; b.s = 4 + i % 5;
      kumpulan.setColorAt(k, warna.set(warnawarni[i % warnawarni.length]));
    }
    kumpulan.instanceColor.needsUpdate = true;
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), uk = V(1, 1, 1);
  function butirMaju(dt) {
    butir.forEach((b, i) => {
      if (b.u > 0) { b.u -= dt; b.v.y -= 7 * dt; b.v.multiplyScalar(1 - .5 * dt); b.p.addScaledVector(b.v, dt); if (b.p.y < .03) { b.p.y = .03; b.v.set(0, 0, 0); b.s = 0; } b.a += b.s * dt; }
      kumpulan.setMatrixAt(i, m4.compose(b.p, q.setFromEuler(e.set(b.a, b.a * .7, i)), uk.setScalar(Math.max(.0001, Math.min(1, b.u * 2)))));
    });
    kumpulan.instanceMatrix.needsUpdate = true;
  }

  // Pesan, tombol, dan ketukan di dalam arena.
  let jedaAngka;
  const angka = t => { $('hitung').textContent = t; clearTimeout(jedaAngka); jedaAngka = setTimeout(() => { $('hitung').textContent = ''; }, 1300); };
  // daftar: [isi, label, aksi, kelas]
  function tombol(daftar) {
    $('jawab').replaceChildren(...daftar.map(([isi, label, aksi, kelas = '']) => {
      const b = document.createElement('button'); b.innerHTML = isi; b.className = kelas; if (label) b.setAttribute('aria-label', label); b.onclick = () => aksi(b); return b;
    }));
  }
  const kunciTombol = mati => $('jawab').querySelectorAll('button').forEach(b => { b.disabled = mati; });
  const sinar = new THREE.Raycaster(), titik = new THREE.Vector2();
  function ketuk(sasaran, aksi) {
    kanvas.onclick = ev => {
      const r = kanvas.getBoundingClientRect();
      sinar.setFromCamera(titik.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), kamera);
      const kena = sinar.intersectObjects(sasaran, false)[0]; if (kena) aksi(kena.object);
    };
  }
  const rayakan = p => { [523, 659, 784].forEach((f, i) => nada(f, .3, i * .13)); sembur(p, 90, CAT.map(c => c[1])); };

  // Di halaman bermusik, tombol suara berputar: musik dan suara, suara saja, lalu diam.
  const tandaSuara = () => { $('suara').textContent = !suaraNyala() ? '🔇' : musik && adaMusik() ? '🎵' : '🔊'; $('suara').setAttribute('aria-pressed', suaraNyala()); if (musik) $('suara').setAttribute('aria-label', !suaraNyala() ? 'Diam' : adaMusik() ? 'Musik dan suara' : 'Suara tanpa musik'); };
  $('suara').onclick = () => { if (musik && suaraNyala() && adaMusik()) ubahMusik(false); else { ubahSuara(); if (musik && suaraNyala()) ubahMusik(true); } tandaSuara(); }; tandaSuara();

  function jalankan(langkahMain, mulaiMain, ulangi) {
    let waktu = 0;
    const langkah = dt => { waktu += dt; langkahMain(dt, waktu); butirMaju(dt); kameraMaju(dt); };
    $('kabar3d').hidden = true; $('main').hidden = false;
    // Suara di HP baru boleh menyala sesudah ketukan pertama.
    $('main').onclick = () => { $('main').hidden = true; $('alat3d').hidden = false; nada(520); mulaiMain(); };
    $('ulang').onclick = () => { if (ulangi) ulangi(); else ucapLagi(); };
    const timer = new THREE.Timer(); timer.connect(document);
    // Jarak antar-gambar dari peramban sedikit bergetar. Yang dipakai rata-ratanya, selisihnya dibayar perlahan, supaya gerak tidak tersendat.
    let halus = 1 / 60, utang = 0; const ratakan = dt => { if (dt > .1) { utang = 0; return .05; } halus += (dt - halus) * .12; utang += dt - halus; const bayar = Math.max(-halus * .3, Math.min(halus * .3, utang * .1)); utang -= bayar; return halus + bayar; };
    renderer.setAnimationLoop(() => { timer.update(); const dt = Math.max(timer.getDelta(), 0); jagaKualitas(dt); langkah(Math.min(ratakan(dt), .05)); renderer.render(scene, kamera); });
    return langkah;
  }
  return { suasana, goncang: k => { trauma = Math.min(1, trauma + k); }, pohon: daftarPohon, loncatKamera: () => { segera = true; }, scene, kamera, renderer, lihat, bukit, taruh, sembur, rayakan, pesan, ucapLagi, angka, tombol, kunciTombol, ketuk, jalankan };
}

// Bagian bersama permainan khusus: pemandangan, kamera, konfeti, pesan, tombol, dan tingkat.
import * as THREE from 'three';
import { buatStudio, CAT } from './studio3d.js';
import { nada, ucap, ubahSuara, suaraNyala } from './suara3d.js';

export const $ = id => document.getElementById(id);
export const KATA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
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

export function buatArena({ luas = 5.5, pohon = 14, awalPohon = -14, jarakPohon = 2.3, kosong = [0, 0] } = {}) {
  const kanvas = $('kanvas'), { renderer, scene, matahari, jagaKualitas } = buatStudio(kanvas, { luas, bayangan: 1024 });
  scene.fog = new THREE.Fog(0xcdeefb, 26, 66);
  const taruh = (geo, mat, bayang = true, induk = scene) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; };
  taruh(new THREE.PlaneGeometry(340, 160).rotateX(-Math.PI / 2).translate(40, -.02, 0), S(0x5f9d49, .95), false);
  const bukit = new THREE.Group(); scene.add(bukit);
  for (const [x, z, r, c] of [[-24, -28, 12, 0x58924a], [-6, -34, 15, 0x4c8743], [14, -30, 12, 0x5f9a4e], [30, -26, 13, 0x538d47]])
    taruh(new THREE.SphereGeometry(r, 40, 24).scale(1.3, .5, 1).translate(x, -1.5, z), S(c, 1), false, bukit);
  const batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .19, 1.4, 10).translate(0, .7, 0), S(0x8a5a34, .9), pohon);
  const tajuk = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3).scale(1, 1.1, 1).translate(0, 2.1, 0), S(0x3f9440, .85), pohon);
  const xPohon = i => { const x = awalPohon + i * jarakPohon; return x > kosong[0] && x < kosong[1] ? x + kosong[1] - kosong[0] : x; };
  for (let i = 0; i < pohon; i++) {
    const s = .8 + (i * 37 % 10) / 14, m = new THREE.Matrix4().makeScale(s, s, s).setPosition(xPohon(i), 0, i % 3 ? -6.5 - (i * 53 % 7) : -10);
    batang.setMatrixAt(i, m); tajuk.setMatrixAt(i, m);
  }
  batang.castShadow = tajuk.castShadow = true; scene.add(batang, tajuk);

  // Kamera menghitung jaraknya sendiri supaya `lebar` dan `tinggi` selalu masuk layar.
  const kamera = new THREE.PerspectiveCamera(38, 1, .1, 140), incar = V(0, 1, 0), tuju = V(0, 0, 0);
  const lihat = { incar: V(0, 1, 0), arah: V(0, .5, 1), lebar: 7, tinggi: 5, cepat: 3 };
  let segera = true;
  function kameraMaju(dt) {
    const t = Math.tan(kamera.fov * Math.PI / 360), d = Math.max(lihat.lebar / 2 / t / kamera.aspect, lihat.tinggi / 2 / t);
    tuju.copy(lihat.arah).setLength(d).add(lihat.incar);
    const k = segera ? 1 : 1 - Math.exp(-dt * lihat.cepat); segera = false;
    kamera.position.lerp(tuju, k); incar.lerp(lihat.incar, k); kamera.lookAt(incar);
    matahari.target.position.set(incar.x, 0, 0); matahari.position.set(incar.x + 3.5, 9.5, 6);
  }
  function ukuran() {
    const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); segera = true;
  }
  new ResizeObserver(ukuran).observe(kanvas); kanvas.addEventListener('kualitas', ukuran); ukuran();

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
  let terakhir = '', jedaAngka;
  const pesan = (t, suara = t) => { $('pesan').textContent = t; if (suara) { terakhir = suara; ucap(suara); } };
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

  const tandaSuara = () => { $('suara').textContent = suaraNyala() ? '🔊' : '🔇'; $('suara').setAttribute('aria-pressed', suaraNyala()); };
  $('suara').onclick = () => { ubahSuara(); tandaSuara(); }; tandaSuara();

  function jalankan(langkahMain, mulaiMain, ulangi) {
    let waktu = 0;
    const langkah = dt => { waktu += dt; langkahMain(dt, waktu); butirMaju(dt); kameraMaju(dt); };
    $('kabar3d').hidden = true; $('main').hidden = false;
    // Suara di HP baru boleh menyala sesudah ketukan pertama.
    $('main').onclick = () => { $('main').hidden = true; $('alat3d').hidden = false; nada(520); mulaiMain(); };
    $('ulang').onclick = () => { if (ulangi) ulangi(); else ucap(terakhir); };
    const timer = new THREE.Timer(); timer.connect(document);
    renderer.setAnimationLoop(() => { timer.update(); const dt = Math.max(timer.getDelta(), 0); jagaKualitas(dt); langkah(Math.min(dt, .05)); renderer.render(scene, kamera); });
    return langkah;
  }
  return { scene, kamera, renderer, lihat, bukit, taruh, sembur, rayakan, pesan, angka, tombol, kunciTombol, ketuk, jalankan };
}

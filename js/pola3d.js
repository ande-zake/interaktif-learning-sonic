// Bengkel Pola: satu arena berisi tujuh permainan pola. main3d.html?main=pola, atau langsung ke satu permainan dengan &pola=jejak.
// Alurnya sama di semua permainan: pola dibacakan, anak menjawab, lalu truk beraksi. Tidak ada kalah dan waktu.
import * as THREE from 'three';
import { $, V, S, tenang, buatArena, buatTingkat } from './arena3d.js';
import { buatMobil, mobilDipilih } from './mobil3d.js';
import { nada, buatMesin, hembus } from './suara3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { buatMusik } from './musik3d.js';
import { buatMedan, buatRumput } from './medan3d.js';
import { label } from './bahasa3d.js';
import { BATU } from './soal3d.js';
import { PERMAINAN } from './pola-main3d.js';

const SK = .5, { min, max, abs, exp, PI } = Math, TINTA = '#2b2350';

export function mulai() {
  const arena = buatArena({ luas: 8.5, pohon: 46, awalPohon: -26, jauhPohon: 8.6, celah: 3.4, musik: true }), { scene, taruh, pesan, lihat } = arena;
  const dasar = new THREE.Group(); scene.add(dasar); const medanUtama = buatMedan(dasar, { tanah: () => .04, mulai: -24, akhir: 78, setengah: 2.1 }); let medan = medanUtama;
  buatRumput(scene, { mulai: -20, akhir: 76, tepi: 5, n: 240 });
  const efek = buatEfek(scene, arena.kamera, arena.renderer, tenang), mesin = buatMesin(), musik = buatMusik('rawa');

  /* ---------- truk pemain ---------- */
  const idTruk = mobilDipilih() === 'durian' ? 'landak' : mobilDipilih(), truk = buatMobil(idTruk), mobil = new THREE.Group(); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); scene.add(mobil);
  const nos = pasangNos(truk), kuasa = pasangKuasa(idTruk, truk, scene, { tenang }), D = { x: 0, z: 0, v: 0, skala: SK, tanah: () => P.y };
  const P = { x: 0, y: .04, z: 0, v: 0, sudut: 0, miring: 0, api: 0, tuju: null, truk, mobil, sumbu: truk.sumbu * SK, sakti: kuasa.info,
    taruh(o) { Object.assign(P, { x: -8, y: .04, z: 0, v: 0, sudut: 0, miring: 0, api: 0, tuju: null }, o); mobil.visible = o?.tampak !== false; },
    // Jalan sendiri ke x, lalu panggil `lalu`.
    ke(x, maks = 5, lalu, api = 0) { P.tuju = { x, maks, lalu, api }; } };
  function gerakTruk(dt, t) {
    if (P.tuju) { const s = P.tuju.x - P.x, mau = Math.sign(s) * min(P.tuju.maks, abs(s) * 2.6 + .3); P.v += (mau - P.v) * (1 - exp(-dt * 4)); P.x += P.v * dt; P.api = P.tuju.api && abs(s) > 1 ? P.tuju.api : 0; if (abs(P.tuju.x - P.x) < .06 || (P.tuju.x - P.x) * s < 0) { P.x = P.tuju.x; P.v = 0; const f = P.tuju.lalu; P.tuju = null; f?.(); } }
    mobil.position.set(P.x, P.y, P.z); mobil.rotation.set(0, P.sudut, 0); mobil.rotateZ(P.miring);
    truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * P.v / SK / truk.jari * dt; });
    nos.maju(dt, t, P.api, efek, SK, tenang); truk.gerak(dt, tenang ? 0 : abs(P.v) / SK, t, nos.nilai()); Object.assign(D, { x: P.x, z: P.z, v: P.v }); if (mobil.visible) kuasa.maju(dt, t, nos.nilai(), D, efek, arena.goncang);
  }

  /* ---------- alat bersama untuk semua permainan ---------- */
  let jam = 0, janji = [], baca = null, soal = null, kini = null, kotor = false;
  const nanti = (d, f) => janji.push({ t: jam + d, f }), bicara = () => !!window.speechSynthesis?.speaking;
  // Tunggu ucapan selesai, tetapi tidak lebih dari `sabar` detik.
  const sesudahBicara = (d, f, sabar = 7) => nanti(d, () => { if (bicara() && sabar > 0) sesudahBicara(.25, f, sabar - .25); else f(); });
  const bahanUbin = new Map();
  // Ubin bergambar batu berbentuk: dipakai untuk jejak ban, papan jembatan, dan kartu.
  function ubin(i, l = 1, h = 1) {
    const kunci = [i, l.toFixed(2), h.toFixed(2)].join(); if (bahanUbin.has(kunci)) return bahanUbin.get(kunci);
    const u = 150, c = document.createElement('canvas'); c.width = Math.round(l * u); c.height = Math.round(h * u); const g = c.getContext('2d'), b = BATU[i], s = min(c.width, c.height) * .8 / 48;
    g.lineWidth = 7; g.strokeStyle = TINTA; g.fillStyle = b[1]; g.beginPath(); g.roundRect(5, 5, c.width - 10, c.height - 10, 24); g.fill(); g.stroke(); g.translate(c.width / 2 - 24 * s, c.height / 2 - 24 * s); g.scale(s, s); g.lineWidth = 2.6; g.lineJoin = 'round'; g.fillStyle = '#fffaf0'; const p = new Path2D(b[2]); g.fill(p); g.stroke(p);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }); bahanUbin.set(kunci, m); return m;
  }
  // Papan gambar berbingkai. isi(g, W, H) menggambar ulang.
  function papan(w, h, kaki = 0, warna = 0x0d8f80) {
    const g = new THREE.Group(), c = document.createElement('canvas'); c.width = 1280; c.height = Math.round(1280 * h / w); const k = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    taruh(kotakBulat(w + .3, h + .3, .16, .16), S(warna, .4), true, g); const m = taruh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }), false, g); m.position.z = .115; m.receiveShadow = false;
    if (kaki) for (const s of [-1, 1]) taruh(new THREE.CylinderGeometry(.09, .12, kaki, 14).translate(s * w * .38, -h / 2 - kaki / 2, -.05), S(0x8a5a34, .8), true, g);
    return { g, isi(f) { k.save(); k.fillStyle = '#fffaf0'; k.fillRect(0, 0, c.width, c.height); f(k, c.width, c.height); k.restore(); t.needsUpdate = true; } };
  }
  function kotakBulat(w, h, d, r) { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r); s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r); const t = min(.05, d * .3); return new THREE.ExtrudeGeometry(s, { depth: d - t * 2, bevelEnabled: true, bevelSize: t, bevelThickness: t, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, -(d - t * 2) / 2); }

  function tampilPilihan() { const q = soal; arena.tombol(q.aktif.map(i => [q.pilihan[i][0], q.pilihan[i][1], () => jawab(i), `jawaban ${q.kelas || ''}${q.meleset > 2 && i === q.benar ? ' petunjuk' : ''}`])); }
  function bacakan(awal = '', awalEn = '') { const q = soal; pesan(q.tanya[0], q.tanya[1], { sId: `${awal}${q.sebut ? q.sebut + '. ' : ''}${q.tanya[0]}`, sEn: awalEn + q.tanya[1] }); if (q.sorot) baca = { i: 0, n: q.n, t: -.35, f: q.sorot }; }
  // q: { pilihan: [[isi, label]], benar, tanya: [id, en], jawab: [id, en], sebut, n, sorot(i), saatBenar(i), saatSalah(i, lanjut, kali), tetap, kelas, catat }
  function ajukan(q) { soal = { meleset: 0, sibuk: false, aktif: q.pilihan.map((_, i) => i), ...q }; tampilPilihan(); if (q.diam) pesan(...q.tanya); else bacakan(); }
  function hentikanBaca() { if (baca) { const f = baca.f; baca = null; f(-1); } }
  function jawab(i) {
    const q = soal; if (!q || q.sibuk) return; q.sibuk = true; arena.kunciTombol(true); hentikanBaca();
    if (i === q.benar) { soal = null; if (!q.diam) [523, 659, 784].forEach((f, k) => nada(f, .22, k * .09)); q.saatBenar(i); return; }
    q.meleset++; kotor = true; nada(196, .25); pesan('Boing! Ayo, coba lagi!', 'Boing! You can do it!');
    q.saatSalah(i, () => {
      if (soal !== q) return; q.sibuk = false; if (!q.tetap) { if (q.meleset === 1 && q.aktif.length > 2) q.aktif = q.aktif.filter(k => k !== i); else if (q.meleset === 2 && q.aktif.length > 2) q.aktif = [q.benar, q.aktif.find(k => k !== q.benar)].sort((a, b) => a - b); }
      tampilPilihan(); if (q.meleset > 2) bacakan(`Aku bantu: ${q.jawab[0]}. `, `It is ${q.jawab[1]}. `); else bacakan();
    }, q.meleset);
  }
  const A = { arena, scene, taruh, pesan, lihat, P, efek, mesin, nanti, sesudahBicara, ubin, papan, kotakBulat, ajukan, jawab: i => jawab(i), S, V, bantu() { kotor = true; }, baca: (n, f) => { baca = { i: 0, n, t: -.35, f }; }, berhentiBaca: hentikanBaca, bacaKe: () => baca ? baca.i - 1 : -1, tegak: () => arena.kamera.aspect < 1 || $('kanvas').clientWidth < 600, // layar sempit: kamera mendekat dan mengikuti
    pakaiMedan(m) { medan = m || medanUtama; dasar.visible = !m; },
    // Tombol yang ditahan, sama seperti di Trek dan Reli.
    tombolGas(f, isi = label('Gas! 🚀', 'Go!'), kelas = '') { arena.tombol([[isi, '', () => {}, 'utama gas ' + kelas]]); const t = $('jawab').firstChild, nyala = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); f(true); }, lepas = () => f(false); t.onpointerdown = e => { nyala(e); try { t.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } }; t.onpointerup = t.onpointercancel = t.onblur = t.onkeyup = lepas; t.onkeydown = nyala; t.oncontextmenu = e => e.preventDefault(); },
    // Akhir satu babak: rayakan, lalu sebut aturannya dengan lengkap.
    tuntas([id, en], tambahan = []) { kini.beres = true; arena.rayakan(V(P.mobil.visible ? P.x : lihat.incar.x, 2.6, 0)); truk.hentak(2.2); mesin.diam(); pesan(`Hore! ${id}!`, `Hooray! ${en}!`); arena.tombol([[label('Lagi! ➡️', 'Again!'), '', () => babak(), 'utama'], ...tambahan.map(([isi, sebut, f]) => [isi, sebut, () => { kini.beres = false; f(); }]), [label('🧩 Pilih', 'Menu'), 'Pilih permainan', menu]]); } };

  /* ---------- menu dan pergantian permainan ---------- */
  const uji = { tingkat: null }; // dipakai alat uji untuk memaksa tingkat
  const isi = {}; // permainan dibuat saat pertama kali dibuka
  function bersihkan() { janji = []; hentikanBaca(); soal = null; kotor = false; $('kanvas').onclick = null; $('soal').hidden = true; $('soal').replaceChildren(); $('hitung').textContent = ''; mesin.diam(); for (const k in isi) isi[k].g.visible = false; A.pakaiMedan(null); }
  function menu() {
    bersihkan(); kini = null; P.taruh({ x: 0 }); $('judul').textContent = 'Bengkel Pola'; pesan('Mau main pola apa?', 'Pick a pattern game!');
    arena.tombol(Object.entries(PERMAINAN).map(([id, m]) => { const t = buatTingkat('pola-' + id, 3).nilai(); return [`<b class="ikon">${m.ikon}${t ? `<i>${'★'.repeat(t)}</i>` : ''}</b> ${label(...m.nama)}`, `${m.nama[0]}${t ? `, ${t} bintang` : ''}`, () => buka(id), 'tema menu']; }));
  }
  function buka(id) { bersihkan(); const m = PERMAINAN[id]; if (!isi[id]) { const g = new THREE.Group(); scene.add(g); isi[id] = { id, g, tingkat: buatTingkat('pola-' + id, 3), ...m.buat({ ...A, g, letak: (geo, mat, bayang = true, induk = g) => taruh(geo, mat, bayang, induk) }) }; } kini = isi[id]; $('judul').textContent = m.nama[0]; babak(); }
  function babak() { const k = kini; bersihkan(); kini = k; k.beres = false; k.g.visible = true; k.mulai(uji.tingkat ?? k.tingkat.nilai()); arena.loncatKamera(); }
  // Dipanggil permainan ketika satu babak terjawab: tingkat naik bila dijawab tanpa bantuan.
  A.catat = () => { kini.tingkat.catat(!kotor); kotor = false; };

  const langkah = arena.jalankan((dt, t) => {
    jam += dt; for (const j of janji.filter(j => j.t <= jam)) { const k = janji.indexOf(j); if (k >= 0) { janji.splice(k, 1); j.f(); } }
    if (baca && (baca.t += dt) > .55) { baca.t = 0; const b = baca; if (b.i < b.n) b.f(b.i++); else { baca = null; b.f(-1); } }
    if (kini) kini.maju(dt, t); else { lihat.incar.set(.2, .95, 0); lihat.arah.set(-.4, .32, 1); lihat.lebar = A.tegak() ? 4.6 : 8; lihat.tinggi = 4.4; lihat.cepat = 3; }
    gerakTruk(dt, t); medan.maju(dt); efek.maju(dt, () => .05, nos.nilai() > .6 && P.v > 6 ? 1 : 0, P.x);
    musik.maju(kini?.beres ? 2 : kini && !kini.ramai?.() ? 0 : 1, kini?.sunyi && !kini.beres ? 0 : soal ? .35 : .8); arena.bukit.position.x = lihat.incar.x * .85;
  }, () => { const mau = new URLSearchParams(location.search).get('pola'); if (Object.hasOwn(PERMAINAN, mau)) buka(mau); else menu(); }, () => { if (kini?.ulangi && !kini.beres && kini.ulangi() !== false) return; if (soal && !soal.sibuk) bacakan(); else arena.ucapLagi(); });
  addEventListener('pagehide', () => kuasa.lepas(), { once: true });
  P.taruh({ x: 0 }); Object.assign(lihat, { incar: V(.2, .95, 0), arah: V(-.4, .32, 1), lebar: 8, tinggi: 4.4 });
  window.arena3d = { uji, langkah, ...arena, P, buka, menu, jawab, kini: () => kini, info: () => ({ main: kini?.id, beres: !!kini?.beres, benar: soal?.benar, sibuk: soal?.sibuk, meleset: soal?.meleset, aktif: soal?.aktif, x: +P.x.toFixed(2), tingkat: uji.tingkat ?? kini?.tingkat.nilai(), ...kini?.info?.() }) };
}

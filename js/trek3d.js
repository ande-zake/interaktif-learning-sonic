// Trek Lumpur: tahan Gas, lompati gundukan, dan kumpulkan sepuluh bintang. Setiap tiga bintang, kekuatan truk menyala sebentar. Tanpa waktu dan tanpa kalah.
import * as THREE from 'three';
import { $, V, S, KATA, WORD, tenang, buatArena } from './arena3d.js';
import { buatMobil, mobilDipilih } from './mobil3d.js';
import { nada, buatMesin, cebur, letupan } from './suara3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { buatMedan, buatRumput } from './medan3d.js';
import { label } from './bahasa3d.js';

const SK = .5, AKHIR = 92, G = 13;
// [tengah, setengah lebar, tinggi]
const GUNDUK = [[9, 2.6, .7], [17, 2.2, .85], [27, 3.4, 1.35], [34.5, 1.4, .35], [37.3, 1.4, .35], [40.1, 1.4, .35], [51, 3.2, 1.3], [58.5, 2.4, .8], [70, 3.6, 1.6], [78, 1.5, .4], [81, 1.5, .4]];
const LUMPUR = [[20.5, 23], [43, 47], [62, 65.5], [84, 87]];
const AJAK = ['Tahan tombol Gas! Ambil semua bintang.', 'Hold Go! Get all the stars!'];
const BINTANG = [5, 13, 20, 28.5, 37.3, 45, 52.5, 61, 71.5, 82.5];
const tanah = x => GUNDUK.reduce((y, [c, w, h]) => y + (Math.abs(x - c) < w ? h * .5 * (1 + Math.cos(Math.PI * (x - c) / w)) : 0), .04);
const berlumpur = x => LUMPUR.some(([a, b]) => x > a && x < b);

export function mulai() {
  const arena = buatArena({ pohon: 48, awalPohon: -12, celah: 3.4 }), { scene, taruh, pesan, lihat } = arena;
  const id = mobilDipilih() === 'durian' ? 'landak' : mobilDipilih();

  const medan = buatMedan(scene, { tanah, mulai: -14, akhir: AKHIR + 16, setengah: 2.1, kubang: LUMPUR }); buatRumput(scene, { mulai: -12, akhir: AKHIR + 14, tepi: 3.3, n: 260 });
  // Ban bekas berwarna sebagai pembatas.
  const ban = new THREE.InstancedMesh(new THREE.TorusGeometry(.24, .11, 12, 28).rotateX(Math.PI / 2), S(0xffffff, .6), 104);
  for (let i = 0; i < 104; i++) { const x = -3 + (i >> 1) * 1.95; ban.setMatrixAt(i, new THREE.Matrix4().setPosition(x, medan.tinggi(x, i % 2 ? 2.7 : -2.7) + .09, i % 2 ? 2.7 : -2.7)); ban.setColorAt(i, new THREE.Color([0xe83e52, 0xfff0cf][(i >> 1) % 2])); }
  ban.castShadow = true; scene.add(ban);
  // Gerbang akhir.
  for (const z of [-1.9, 1.9]) taruh(new THREE.CylinderGeometry(.14, .16, 3.6, 18).translate(AKHIR, 1.8, z), S(0x0d8f80, .4));
  for (let i = 0; i < 16; i++) taruh(new THREE.BoxGeometry(.12, .3, .475).translate(AKHIR, 3.2 + (i >> 3) * .3, -1.66 + (i % 8) * .475), S((i + (i >> 3)) % 2 ? 0x2b2350 : 0xfffaf0, .5));

  const gb = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .36, a = Math.PI / 2 + i * Math.PI / 5; gb[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } gb.closePath();
  const gBintang = new THREE.ExtrudeGeometry(gb, { depth: .08, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }).translate(0, 0, -.04), matBintang = S(0xffc21a, .25, { emissive: 0xff9d00, emissiveIntensity: .25 });
  const bintang = BINTANG.map(x => { const m = taruh(gBintang, matBintang); m.position.set(x, tanah(x) + 1.9, 0); return { m, x, y: tanah(x) + 1.9, ambil: 0 }; });

  const truk = buatMobil(id), SUMBU = truk.sumbu * SK, mobil = new THREE.Group(); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); scene.add(mobil);
  const efek = buatEfek(scene, arena.kamera, arena.renderer, tenang), nos = pasangNos(truk), kuasa = pasangKuasa(id, truk, scene, { tenang }), mesin = buatMesin(), D = { x: 0, z: 0, v: 0, skala: SK, tanah }; let sakti = 0, kotor = 0;
  let x = 0, v = 0, y = 0, vy = 0, gas = false, dorong = 0, keadaan = 'siap', dapat = 0, cip = 0;
  const bawah = x => (tanah(x - SUMBU) + tanah(x + SUMBU)) / 2, lereng = x => (tanah(x + SUMBU) - tanah(x - SUMBU)) / (2 * SUMBU);
  y = bawah(0);

  function mulaiMain() {
    x = 0; v = vy = dorong = 0; y = bawah(0); gas = false; dapat = 0; sakti = kotor = 0; truk.kotor(0); keadaan = 'main';
    bintang.forEach(b => { b.ambil = 0; b.m.visible = true; b.m.scale.setScalar(1); });
    pesan(...AJAK);
    arena.tombol([[label('Gas! 🚀', 'Go!'), '', () => {}, 'utama gas']]);
    const t = $('jawab').firstChild;
    const nyala = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!gas) nada(180, .3); gas = true; dorong = .7; };
    const lepas = () => { gas = false; };
    t.onpointerdown = e => { nyala(e); try { t.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } }; t.onpointerup = t.onpointercancel = t.onblur = t.onkeyup = lepas; t.onkeydown = nyala; t.oncontextmenu = e => e.preventDefault();
  }
  const kPos = V(0, 0, 0);
  const langkah = arena.jalankan((dt, t) => {
    dorong = Math.max(0, dorong - dt); if (sakti > 0 && (sakti -= dt) <= 0) { nos.letup(); letupan(); }
    const napak = y <= bawah(x) + .02, lumpur = napak && berlumpur(x), injak = keadaan === 'main' && (gas || dorong > 0 || sakti > 0);
    const maks = sakti > 0 ? 10 : lumpur ? 3.4 : 8;
    if (napak) { v += ((injak ? sakti > 0 ? 9 : 6.5 : 0) - 1.6 * lereng(x)) * dt; v -= v * (lumpur ? 1.6 : injak ? .35 : 1.1) * dt; if (v > maks) v += (maks - v) * (1 - Math.exp(-dt * 4)); }
    if (injak) v = Math.max(v, 1.2); // selalu kuat menanjak
    v = Math.max(keadaan === 'main' && napak && !injak && Math.abs(lereng(x)) > .12 ? -2 : 0, v);
    if (x <= 0 && v < 0) v = 0;
    x += v * dt;
    // Ikuti tanah; bila tanah turun lebih cepat daripada gravitasi, truk terbang.
    vy -= G * dt; y += vy * dt;
    const dasar = bawah(x);
    if (y <= dasar) { if (vy < -3.2 && !napak) { truk.hentak(Math.max(-3.4, vy * .5)); nada(110, .18); arena.goncang(.3); if (berlumpur(x)) { efek.cebur(V(x, dasar + .1, .3), 24, 1.1); cebur(1.2); } else for (let i = 0; i < 6; i++) efek.asap(V(x + (i % 2 ? .6 : -.6), dasar + .1, (i % 3 - 1) * .5), V(i % 2 ? 1.3 : -1.3, .5, i % 3 - 1), .5, 0xcfae83, .8, .35); } y = dasar; vy = lereng(x) * v; }
    mobil.position.set(x, y, 0);
    const miring = Math.atan(lereng(x)); mobil.rotation.z += ((y > dasar + .05 ? Math.atan2(vy, Math.max(v, 3)) * .35 : miring) - mobil.rotation.z) * (1 - Math.exp(-dt * (y > dasar + .05 ? 4 : 18)));
    const laju = v / SK; truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * laju / truk.jari * dt; });
    nos.maju(dt, t, sakti > 0 ? 1 : injak ? .3 : 0, efek, SK, tenang); truk.gerak(dt, tenang ? 0 : Math.abs(laju), t, nos.nilai()); D.x = x; D.v = v; kuasa.maju(dt, t, nos.nilai(), D, efek, arena.goncang);
    if (keadaan === 'main') mesin.atur(Math.min(1, v / 11 + (injak ? .15 : .04)), nos.nilai() > .6 ? 1 : 0); medan.maju(dt); efek.maju(dt, medan.tinggi, nos.nilai() > .6 && v > 6 ? 1 : 0, x);
    if (lumpur && v > .6) { const k = Math.min(.6, kotor + dt * .1); if (k - kotor > .0005) truk.kotor(kotor = k); }
    if (lumpur && v > .6 && (cip += dt) > .09) { cip = 0; efek.cebur(V(x - SUMBU, dasar + .12, (Math.random() < .5 ? 1 : -1) * .5), 5, .8); }
    for (const b of bintang) {
      if (!b.ambil && x > b.x - .7) { b.ambil = 1; dapat++; if (dapat % 3 === 0) sakti = 2.2; nada(420 + dapat * 45, .25); arena.angka(dapat); pesan(`${dapat} bintang${dapat % 3 ? '' : `. ${kuasa.info.nama[0]}! ${kuasa.info.ikon}`}`, `${dapat} ${dapat === 1 ? 'star' : 'stars'}${dapat % 3 ? '' : `. ${kuasa.info.nama[1]}!`}`, { sId: KATA[dapat], sEn: WORD[dapat] }); }
      if (b.ambil && b.m.visible) { b.ambil += dt * 2.4; b.m.position.lerp(kPos.set(x, y + 1.6, 0), 1 - Math.exp(-dt * 12)); b.m.scale.setScalar(Math.max(.01, 2 - b.ambil)); if (b.ambil > 2) b.m.visible = false; }
      if (!b.ambil) b.m.position.set(b.x, b.y + (tenang ? 0 : Math.sin(t * 2.5 + b.x) * .1), 0);
      b.m.rotation.y = tenang ? 0 : t * 1.6 + b.x;
    }
    if (keadaan === 'main' && x > AKHIR) { keadaan = 'selesai'; mesin.diam(); sakti = 0; arena.rayakan(V(x + 1, 2.6, 0)); pesan('Sampai! Kamu mengumpulkan sepuluh bintang!', 'You made it! Ten stars!'); arena.tombol([[label('Lagi! 🔁', 'Again!'), '', mulaiMain, 'utama']]); }
    if (keadaan === 'selesai') v *= 1 - Math.min(1, 2.2 * dt);
    lihat.incar.set(x + .9, .9 + y * .55, 0); arena.bukit.position.x = x * .85;
  }, mulaiMain, () => pesan(...(keadaan === 'main' ? AJAK : ['Tekan Lagi untuk main sekali lagi!', 'Tap Again to play again!'])));
  Object.assign(lihat, { incar: V(.9, 1, 0), arah: V(-.22, .3, 1), lebar: 7.6, tinggi: 5.2, cepat: 7 });
  window.arena3d = { langkah, ...arena, gas: g => { gas = g; }, info: () => ({ x, y, v, dapat, keadaan }) };
}

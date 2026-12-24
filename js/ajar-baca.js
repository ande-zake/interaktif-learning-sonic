// Gerbang Kata: lengkapi kata di papan supaya palang terbuka dan Si Durian bisa lewat.
import * as THREE from 'three';
import { V, S, tenang, acak, buatArena, buatTingkat } from './arena3d.js';
import { buatMobil } from './mobil3d.js';
import { ucap, nada } from './suara3d.js';
import { label, modus } from './bahasa3d.js';

// [gambar, potongan kata, bahasa Inggris]
const VOKAL = [['🐔', 'a yam', 'chicken'], ['🍎', 'a pel', 'apple'], ['🔥', 'a pi', 'fire'], ['🐟', 'i kan', 'fish'], ['🐍', 'u lar', 'snake'], ['🦐', 'u dang', 'shrimp'], ['🪣', 'e mber', 'bucket'], ['🍦', 'e s', 'ice cream'], ['💊', 'o bat', 'medicine'], ['🧠', 'o tak', 'brain']];
const SUKU = [['⚽', 'bo la', 'ball'], ['📖', 'bu ku', 'book'], ['👕', 'ba ju', 'shirt'], ['👀', 'ma ta', 'eyes'], ['🍯', 'ma du', 'honey'], ['🎩', 'to pi', 'hat'], ['🍚', 'na si', 'rice'], ['🐄', 'sa pi', 'cow'], ['🐴', 'ku da', 'horse'], ['🦶', 'ka ki', 'foot'], ['🍞', 'ro ti', 'bread'], ['🎲', 'da du', 'dice'], ['🔨', 'pa lu', 'hammer'], ['🎀', 'pi ta', 'ribbon'], ['🛋️', 'so fa', 'sofa']], HURUF = ['a', 'i', 'u', 'e', 'o'];
// Tiap tingkat: daftar kata, banyaknya bagian yang hilang, banyaknya pilihan.
const TINGKAT = [[VOKAL, 1, 2], [VOKAL, 1, 3], [SUKU, 1, 3], [SUKU, 2, 3], [SUKU, 2, 4]];
const N = 5, JARAK = 9, SK = .68;

export function mulai() {
  const arena = buatArena({ pohon: 30, awalPohon: -16 }), { scene, taruh } = arena, tingkat = buatTingkat('baca', TINGKAT.length - 1);
  const pesan = (id, en, lain) => arena.pesan(id, en, { dua: true, ...lain });
  Object.assign(arena.lihat, { arah: V(-.16, .24, 1), lebar: 6.6, tinggi: 5.1, cepat: 3.4 });
  const truk = buatMobil('durian'); truk.mobil.scale.setScalar(SK); scene.add(truk.mobil);
  taruh(new THREE.BoxGeometry(80, .05, 2.6).translate(16, -.01, 0), S(0x6d6a80, .85), false);
  for (let i = 0; i < 40; i++) taruh(new THREE.BoxGeometry(.8, .01, .1).translate(-20 + i * 1.8, .02, 0), S(0xfffaf0, .7), false);

  const kayu = S(0x8a5a34, .8), belang = [S(0xe83e52, .5), S(0xfffaf0, .5)];
  const gerbang = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(); g.position.x = i * JARAK; scene.add(g);
    const c = document.createElement('canvas'); c.width = 768; c.height = 560;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const bingkai = taruh(new THREE.BoxGeometry(3.84, 2.84, .14), S(0x0d8f80, .45), true, g), muka = taruh(new THREE.PlaneGeometry(3.6, 2.62), new THREE.MeshStandardMaterial({ map: t, roughness: .7 }), false, g);
    bingkai.position.set(-1.7, 2.3, -2); muka.position.set(-1.7, 2.3, -1.92);
    for (const s of [-1.4, 1.4]) taruh(new THREE.CylinderGeometry(.09, .09, 1.1, 14).translate(-1.7 + s, .5, -2), kayu, true, g);
    // Palang belang merah putih yang terangkat.
    taruh(new THREE.CylinderGeometry(.13, .16, 1.1, 18).translate(.5, .55, -1.5), S(0xffc93c, .4), true, g);
    const palang = new THREE.Group(); palang.position.set(.5, .95, -1.5); g.add(palang);
    for (let k = 0; k < 7; k++) taruh(new THREE.BoxGeometry(.13, .16, .44).translate(0, 0, .22 + k * .44), belang[k % 2], true, palang);
    return { g, c, t, palang, buka: 0 };
  });

  let soal = [], ke = 0, isi = 0, pilihan = [], meleset = 0, bantu = false, keadaan = 'siap', x = -9, terbang = null, sisa = { v: [], s: [] };
  const kini = () => soal[ke], tujuan = () => ke * JARAK - 2.1;
  function gambarPapan(i) {
    const { c, t } = gerbang[i], s = soal[i], g = c.getContext('2d'), w = c.width; g.clearRect(0, 0, w, c.height);
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, c.height); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#2b2350'; g.font = '230px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.fillText(s.gambar, w / 2, 170);
    g.font = '800 150px ui-rounded,"Trebuchet MS",sans-serif';
    const lebar = s.bagian.map(b => Math.max(g.measureText(b).width, 96) + 36), total = lebar.reduce((a, b) => a + b, 0); let px = (w - total) / 2;
    s.letak = [];
    s.bagian.forEach((b, k) => {
      const hilang = k < s.hilang, isiNya = !hilang || k < s.terisi;
      if (hilang) { g.lineWidth = 8; g.strokeStyle = '#2b2350'; g.fillStyle = isiNya ? '#ffd23f' : k === s.terisi ? '#d8f3ee' : '#f0ebe0'; g.beginPath(); g.roundRect(px + 6, 345, lebar[k] - 12, 176, 26); g.fill(); if (!isiNya) g.setLineDash([20, 14]); g.stroke(); g.setLineDash([]); }
      g.fillStyle = '#2b2350'; if (isiNya) g.fillText(b, px + lebar[k] / 2, 430);
      s.letak.push([(px + lebar[k] / 2) / w * 3.6 - 1.8, 1.31 - 433 / c.height * 2.62]); px += lebar[k];
    });
    t.needsUpdate = true;
  }
  const butuh = () => kini().bagian[kini().terisi], kata = s => s.bagian.join('');
  function ambil(daftar, kunci) { if (!sisa[kunci].length) sisa[kunci] = acak(daftar); return sisa[kunci].pop(); }
  function buatSoal() {
    const [daftar, hilang, nPilih] = TINGKAT[tingkat.nilai()], [gambar, potong, en] = ambil(daftar, daftar === VOKAL ? 'v' : 's'), bagian = potong.split(' ');
    return { gambar, en, bagian, hilang, nPilih, terisi: 0, vokal: daftar === VOKAL };
  }
  function buatPilihan() {
    const s = kini(), lain = s.vokal ? HURUF : [...new Set(SUKU.flatMap(k => k[1].split(' ')))], benar = s.bagian.slice(0, s.hilang);
    pilihan = acak([...benar, ...acak(lain.filter(p => !benar.includes(p))).slice(0, s.nPilih - benar.length)]);
  }
  function ajak() {
    const s = kini(), k = kata(s), eja = s.bagian.join(', ');
    if (s.hilang > 1) pesan(`Susun kata: ${k}`, s.en, { sId: `${k}. Susun, ${eja}.` });
    else pesan(s.vokal ? `${k}: huruf depannya apa?` : `${k}: bagian depannya apa?`, s.en, { sId: s.vokal ? `${k}. ${k} dimulai dengan bunyi apa?` : `${k}. ${eja}. Bagian depannya apa?` });
  }
  const tampilPilihan = () => arena.tombol(pilihan.map(p => [p, '', () => jawab(p), 'huruf' + (meleset > 2 && p === butuh() ? ' petunjuk' : '')]));
  function tiba() { keadaan = 'main'; meleset = 0; bantu = false; buatPilihan(); tampilPilihan(); ajak(); }
  function ubin(p) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#2b2350'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${p.length > 1 ? 72 : 96}px ui-rounded,"Trebuchet MS",sans-serif`; g.fillText(p, 64, 66);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = taruh(new THREE.BoxGeometry(.8, .8, .8), S(0xffffff, .5, { map: t })); m.position.set(ke * JARAK - 1.7, .6, 2.6); return m;
  }
  function jawab(p) {
    if (keadaan !== 'main') return;
    if (p === butuh()) {
      keadaan = 'terbang'; arena.kunciTombol(true); ucap(p); nada(440 + kini().terisi * 110, .2);
      const [lx, ly] = kini().letak[kini().terisi]; terbang = { m: ubin(p), t: 0, ke: V(ke * JARAK - 1.7 + lx, 2.3 + ly, -1.75) }; terbang.dari = terbang.m.position.clone(); return;
    }
    meleset++; bantu = true; nada(260, .2);
    if (meleset === 2 && pilihan.length > 2) { const sisaPerlu = kini().bagian.slice(kini().terisi, kini().hilang), kecoh = pilihan.find(q => !sisaPerlu.includes(q)); pilihan = pilihan.filter(q => sisaPerlu.includes(q) || q === kecoh); }
    tampilPilihan();
    pesan(meleset > 2 ? `Aku bantu: ini "${butuh()}".` : `Itu "${p}". Kita cari "${butuh()}".`, kini().en, { sId: meleset > 2 ? `Aku bantu. Ini, ${butuh()}.` : `Itu, ${p}. Kita cari, ${butuh()}.`, sEn: '' });
  }
  function terpasang() {
    const s = kini(); s.terisi++; gambarPapan(ke); truk.hentak?.(1);
    if (s.terisi < s.hilang) { meleset = 0; keadaan = 'main'; tampilPilihan(); return; }
    tingkat.catat(!bantu); gerbang[ke].buka = 1; keadaan = 'lewat'; isi++; arena.angka(isi); nada(660, .25); nada(880, .3, .12);
    arena.sembur(V(ke * JARAK - 1.7, 3.6, -1.6), 40, ['#ffd23f', '#e83e52', '#0d8f80', '#3a86d8']);
    pesan(`${kata(s)}!`, `${s.en}!`, { sId: `${s.bagian.join(', ')}. ${kata(s)}!` }); arena.tombol([]);
    ke++;
    if (ke < N) { soal[ke] = buatSoal(); gambarPapan(ke); }
  }
  function ronde() {
    ke = isi = 0; x = -9; soal = [buatSoal()]; gerbang.forEach(g => { g.buka = 0; }); gambarPapan(0);
    for (let i = 1; i < N; i++) { const g = gerbang[i].c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 768, 560); gerbang[i].t.needsUpdate = true; }
    keadaan = 'lewat'; arena.tombol([]); pesan('Ayo buka gerbangnya!', "Let's open the gates!");
  }
  let tunggu = 0;
  const langkah = arena.jalankan((dt, t) => {
    let laju = 0; const mau = tujuan();
    if (keadaan === 'lewat') {
      // Beri waktu kata selesai diucapkan sebelum berangkat.
      tunggu += dt;
      if (ke === 0 || tunggu > 1.3) {
        const v = Math.min(6.5, Math.max(1.2, (mau - x) * 1.9)), maju = Math.min(v * dt, mau - x); x += maju; laju = v;
        truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * maju / (truk.jari * SK); });
        if (mau - x < 1e-3) {
          tunggu = 0;
          if (ke < N) tiba();
          else { keadaan = 'selesai'; arena.rayakan(V(x, 2.6, 0)); pesan('Hebat! Lima kata selesai kamu baca!', 'Great reading! Five words!'); arena.tombol([[label('Lagi! ➡️', 'Again!'), '', ronde, 'utama']]); }
        }
      }
    }
    if (terbang) {
      terbang.t = Math.min(1, terbang.t + dt * (tenang ? 9 : 1.9)); const k = terbang.t * terbang.t * (3 - 2 * terbang.t), m = terbang.m;
      m.position.lerpVectors(terbang.dari, terbang.ke, k); m.position.y += Math.sin(k * Math.PI) * 1.1; m.scale.setScalar(1 - k * .3);
      if (terbang.t >= 1) { terbang = null; scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); terpasang(); }
    }
    gerbang.forEach(g => { g.palang.rotation.x += (-g.buka * 1.45 - g.palang.rotation.x) * (1 - Math.exp(-dt * 4)); });
    truk.mobil.position.set(x, .02, 0); if (!tenang) truk.badan.position.y = Math.sin(t * 30) * .004 * Math.min(1, laju);
    arena.lihat.incar.set(ke < N && keadaan !== 'lewat' ? ke * JARAK - 1.7 : x + .3, 1.75, -.6); arena.bukit.position.x = arena.lihat.incar.x * .8;
  }, ronde, () => { if (keadaan === 'main') ajak(); });
  window.arena3d = { langkah, ...arena, info: () => ({ keadaan, ke, kata: soal[ke] && kata(soal[ke]), perlu: soal[ke] && butuh(), pilihan: pilihan.join(), meleset, tingkat: tingkat.nilai(), modus: modus() }) };
}

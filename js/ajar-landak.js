// Hitung Daun: ambil daun sebanyak angka yang diminta, lalu periksa sendiri.
import * as THREE from 'three';
import { $, V, S, KATA, WORD, tenang, buatArena, buatTingkat } from './arena3d.js';
import { buatMobil } from './mobil3d.js';
import { nada } from './suara3d.js';
import { label } from './bahasa3d.js';

const daunEn = n => `${n} ${n === 1 ? 'leaf' : 'leaves'}`, RENTANG = [[1, 3], [2, 5], [4, 8], [6, 10]], JUMLAH = 12;

export function mulai() {
  const arena = buatArena(), { scene, taruh, pesan } = arena, tingkat = buatTingkat('landak', RENTANG.length - 1);
  Object.assign(arena.lihat, { incar: V(0, 1.05, .9), arah: V(.08, .62, 1), lebar: 6.8, tinggi: 6.1 });
  const truk = buatMobil('landak'), SK = .8; truk.mobil.scale.setScalar(SK); truk.mobil.position.set(0, 0, -.7); scene.add(truk.mobil);
  taruh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2).scale(3.5, 1, 1.15).translate(0, .004, 2.05), S(0xb98a56, .95), false);

  // Dua baris berisi lima tempat, supaya mudah dihitung: lima di puncak, lima di sisi.
  const terdekat = (x, z) => truk.pucuk.reduce((a, b) => { const j = p => Math.hypot(p.x - x, (p.z - z) * .8) + (p.y < 2.1 ? 9 : 0); return j(b) < j(a) ? b : a; });
  const tempat = [-.15, .72].flatMap(z => [-1.75, -1.2, -.65, -.1, .45].map(x => { const p = terdekat(x, z).clone(); p.x = x; return p; }));

  const bentuk = new THREE.Shape(); bentuk.moveTo(0, -.5); bentuk.bezierCurveTo(.48, -.25, .4, .25, 0, .6); bentuk.bezierCurveTo(-.4, .25, -.48, -.25, 0, -.5);
  const gDaun = new THREE.ExtrudeGeometry(bentuk, { depth: .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 18 }).translate(0, 0, -.025);
  const gTulang = new THREE.CapsuleGeometry(.022, .95, 4, 8).translate(0, -.08, .06), gSentuh = new THREE.SphereGeometry(.47, 8, 6);
  const daun = Array.from({ length: JUMLAH }, (_, i) => {
    const g = new THREE.Group(), rumah = V((i % 6 - 2.5) * .98 + (i > 5 ? .12 : -.12), .1, i > 5 ? 2.65 : 1.6);
    taruh(gDaun, S([0x3f9b3a, 0xe0782a, 0xd8a21c, 0xc4452f][i % 4], .5), true, g); taruh(gTulang, S(0xfff0cf, .6), false, g);
    const sentuh = new THREE.Mesh(gSentuh, new THREE.MeshBasicMaterial()); sentuh.visible = false; sentuh.userData.i = i; g.add(sentuh);
    g.scale.setScalar(.62); g.position.copy(rumah); scene.add(g);
    return { g, sentuh, rumah, di: -1, putar: i * 1.3 };
  });

  let target = 0, meleset = 0, keadaan = 'siap', contoh = null, senang = 0;
  const jumlah = () => daun.filter(d => d.di >= 0).length;
  function pindah(d) {
    if (d.di >= 0) d.di = -1;
    else { const pakai = daun.map(x => x.di), k = tempat.findIndex((_, i) => !pakai.includes(i)); if (k < 0) return pesan('Durinya sudah penuh!', 'The spines are full!'); d.di = k; }
    const n = jumlah(); nada(330 + n * 45); arena.angka(n); pesan(`${n} daun`, daunEn(n), { sId: KATA[n], sEn: WORD[n] }); truk.hentak(-.7);
  }
  const boleh = () => keadaan === 'main';
  const ajak = () => pesan(`Taruh ${target} daun di duri Landak!`, `Put ${daunEn(target)} on Hedgehog!`);
  function tampilSoal() { $('soal').hidden = false; $('soal').innerHTML = `<b>${target}</b>${meleset > 1 ? `<span aria-label="${KATA[target]} titik">${'<i></i>'.repeat(target)}</span>` : ''}`; }
  const alat = () => arena.tombol([
    ['➖ 🍃', 'Kembalikan satu daun', () => { const d = daun.findLast(d => d.di >= 0); if (boleh() && d) pindah(d); }],
    ['➕ 🍃', 'Ambil satu daun', () => { const d = daun.find(d => d.di < 0); if (boleh() && d) pindah(d); }],
    [label('Sudah! ✋', 'Done!'), '', periksa, 'utama']]);
  function soalBaru() {
    const [a, b] = RENTANG[tingkat.nilai()], dulu = target;
    do target = a + Math.floor(Math.random() * (b - a + 1)); while (target === dulu);
    meleset = 0; keadaan = 'main'; daun.forEach(d => { d.di = -1; }); tampilSoal(); alat(); ajak();
  }
  function periksa() {
    if (!boleh()) return;
    const n = jumlah(), beda = Math.abs(n - target);
    if (!beda) {
      keadaan = 'selesai'; tingkat.catat(!meleset); senang = 1.6; truk.hentak(2); arena.rayakan(V(0, 3, .6));
      pesan(`Pas! Ada ${KATA[n]} daun. Kamu menghitung dengan teliti!`, `Yes! ${daunEn(n)}. Great counting!`);
      return arena.tombol([[label('Lagi! ➡️', 'Again!'), '', soalBaru, 'utama']]);
    }
    meleset++; nada(260, .25); tampilSoal();
    const arah = n < target ? 'tambah' : 'kurangi';
    if (meleset === 1) pesan(`Landak perlu ${KATA[target]}. Di duri ada ${KATA[n]}. Coba ${arah}, ya!`, `We need ${WORD[target]}. ${n < target ? 'Add more!' : 'Take some off!'}`);
    else if (meleset === 2) pesan(`Di duri ada ${KATA[n]}. Coba ${arah} ${KATA[beda]} lagi!`, n < target ? `Add ${WORD[beda]} more!` : `Take ${WORD[beda]} off!`);
    else { keadaan = 'contoh'; arena.kunciTombol(true); daun.forEach(d => { d.di = -1; }); contoh = { n: 0, t: -2.4 }; pesan('Lihat, aku beri contoh dulu.', 'Watch me first.'); }
  }
  arena.ketuk(daun.map(d => d.sentuh), o => { if (boleh()) pindah(daun[o.userData.i]); });

  const mau = V(0, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  const langkah = arena.jalankan((dt, t) => {
    if (contoh) {
      contoh.t += dt;
      if (contoh.t > .95 && contoh.n < target) { contoh.t = 0; daun[contoh.n].di = contoh.n++; nada(330 + contoh.n * 45); arena.angka(contoh.n); pesan(`${contoh.n} daun`, daunEn(contoh.n), { sId: KATA[contoh.n], sEn: '' }); }
      else if (contoh.t > 2) { contoh = null; keadaan = 'main'; meleset = 2; daun.forEach(d => { d.di = -1; }); arena.kunciTombol(false); pesan(`Itu tadi ${KATA[target]} daun. Sekarang giliranmu!`, `That was ${WORD[target]}. Your turn!`); }
    }
    senang = Math.max(0, senang - dt); truk.gerak(dt, senang && !tenang ? 6 : 0, t);
    truk.mobil.updateWorldMatrix(true, true);
    const k = tenang ? 1 : 1 - Math.exp(-dt * 7);
    for (const d of daun) {
      if (d.di >= 0) { truk.badan.localToWorld(mau.copy(tempat[d.di])); e.set(-.25, .1, Math.sin(d.di * 2) * .5); }
      else { mau.copy(d.rumah); e.set(-Math.PI / 2 + .25, 0, d.putar); }
      d.g.position.lerp(mau, k); d.g.scale.setScalar(d.g.scale.x + ((d.di >= 0 ? .46 : .62) - d.g.scale.x) * k); d.g.quaternion.slerp(q.setFromEuler(e), k);
    }
  }, soalBaru, () => { if (boleh()) ajak(); });
  window.arena3d = { langkah, ...arena, info: () => ({ target, ada: jumlah(), keadaan, meleset, tingkat: tingkat.nilai() }) };
}

// Jembatan Pola: lengkapi urutan batu supaya Komodo bisa menyeberang. Warna selalu ditemani bentuk.
import * as THREE from 'three';
import { V, S, tenang, acak, buatArena, buatTingkat } from './arena3d.js';
import { buatMobil } from './mobil3d.js';
import { nada } from './suara3d.js';
import { label, modus } from './bahasa3d.js';

const BATU = [
  ['merah', '#e0454f', 'M24 9a15 15 0 1 0 .01 0Z', 392], ['biru', '#3a86d8', 'M24 8 41 39H7Z', 494],
  ['kuning', '#f3b71d', 'M24 6l5.5 11.6 12.7 1.7-9.3 8.8 2.3 12.6L24 34.6l-11.2 6.1 2.3-12.6-9.3-8.8 12.7-1.700Z', 587], ['hijau', '#46a552', 'M10 10H38V38H10Z', 330]];
// Pola tiap tingkat, banyaknya pilihan, dan banyaknya batu yang hilang.
const TINGKAT = [[['AB'], 2, 1], [['AAB', 'ABB'], 2, 1], [['ABC'], 3, 1], [['AAB', 'ABB', 'ABC', 'AB'], 3, 2]];
const EN = ['red', 'blue', 'yellow', 'green'], N = 6, LEBAR = 1.22, ATAS = .24, KIRI = -4.75, KANAN = 5.6, SK = .46;
const xBatu = i => (i - (N - 1) / 2) * LEBAR + .45;
const gambar = ([nama, warna, jalur], u = 52) => `<svg width="${u}" height="${u}" viewBox="0 0 48 48" aria-hidden="true"><rect x="1.5" y="1.5" width="45" height="45" rx="11" fill="${warna}" stroke="#2b2350" stroke-width="3"/><path d="${jalur}" fill="#fffaf0" stroke="#2b2350" stroke-width="2.5" stroke-linejoin="round" transform="translate(4.8 4.8) scale(.8)"/></svg>`;

export function mulai() {
  const arena = buatArena({ luas: 7, kosong: [-4.6, 5.2] }), { scene, taruh, pesan } = arena, tingkat = buatTingkat('komodo', TINGKAT.length - 1);
  Object.assign(arena.lihat, { incar: V(-.8, .5, 0), arah: V(0, .85, 1), lebar: 12.6, tinggi: 5.6 });
  const truk = buatMobil('komodo'), mobil = new THREE.Group(); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); mobil.position.x = KIRI; scene.add(mobil);

  // Sungai dan batu-batunya.
  taruh(new THREE.PlaneGeometry(N * LEBAR + .7, 60).rotateX(-Math.PI / 2).translate(.45, .003, -12), S(0xd9b777, .95), false);
  taruh(new THREE.PlaneGeometry(N * LEBAR + .2, 60).rotateX(-Math.PI / 2).translate(.45, .012, -12), new THREE.MeshPhysicalMaterial({ color: 0x2b93d1, roughness: .45 }), false);
  const kotak = new THREE.Shape(), a = .42, b = .14; // sudut membulat
  kotak.moveTo(-a + b, -a); kotak.lineTo(a - b, -a); kotak.quadraticCurveTo(a, -a, a, -a + b); kotak.lineTo(a, a - b); kotak.quadraticCurveTo(a, a, a - b, a); kotak.lineTo(-a + b, a); kotak.quadraticCurveTo(-a, a, -a, a - b); kotak.lineTo(-a, -a + b); kotak.quadraticCurveTo(-a, -a, -a + b, -a);
  const gBatu = new THREE.ExtrudeGeometry(kotak, { depth: .16, bevelEnabled: true, bevelSize: .1, bevelThickness: .06, bevelSegments: 6, curveSegments: 10 }).rotateX(-Math.PI / 2).scale(1, 1, 1.6).translate(0, -.22, 0);
  const gMuka = new THREE.PlaneGeometry(.74, .74).rotateX(-Math.PI / 2).scale(1, 1, 1.2).translate(0, .004, 0);
  const tekstur = isi => { const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'); g.scale(4, 4); isi(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2 }); };
  const matMuka = BATU.map(([, , jalur]) => tekstur(g => { const p = new Path2D(jalur); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = '#2b2350'; g.fillStyle = '#fffaf0'; g.fill(p); g.stroke(p); }));
  const matTanya = tekstur(g => { g.font = '900 42px ui-rounded, "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fffaf0'; g.strokeStyle = '#2b2350'; g.lineWidth = 6; g.strokeText('?', 24, 26); g.fillText('?', 24, 26); });
  const matBatu = BATU.map(b => S(b[1], .5)), matKosong = S(0xdff3ff, .4, { transparent: true, opacity: .4 });
  const batu = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(), badan = taruh(gBatu, matKosong, true, g), muka = taruh(gMuka, matTanya, false, g); g.position.set(xBatu(i), ATAS, 0); scene.add(g);
    return { g, loncat: 0, dasar: ATAS, pasang(j) { badan.material = j < 0 ? matKosong : matBatu[j]; badan.castShadow = j >= 0; muka.material = j < 0 ? matTanya : matMuka[j]; } };
  });

  let urut = [], hilang = 0, pilihan = [], meleset = 0, bantu = false, keadaan = 'siap', baca = null, coba = null, x = KIRI, dulu = '';
  const nama = i => BATU[urut[i]][0], terlihat = () => N - hilang;
  function bacakan(awal = '', awalEn = '') {
    baca = { i: 0, t: -.1 };
    const kata = urut.slice(0, terlihat()).map((_, i) => nama(i)).join(', ');
    const en = urut.slice(0, terlihat()).map(j => EN[j]).join(', ');
    pesan(awal + 'Batu apa berikutnya?', awalEn + 'What comes next?', { sId: `${awal}${kata}. Lalu, batu apa?`, sEn: awalEn + (modus() === 'en' ? en + '. ' : '') + 'What comes next?' });
  }
  function tampilPilihan() {
    arena.tombol(pilihan.map(j => [gambar(BATU[j]), 'Batu ' + BATU[j][0], () => jawab(j), 'batu' + (meleset > 2 && j === urut[terlihat()] ? ' petunjuk' : '')]));
  }
  function soalBaru() {
    const [pola, nPilih, nHilang] = TINGKAT[tingkat.nilai()];
    let kunci; do { const p = pola[Math.floor(Math.random() * pola.length)], w = acak([0, 1, 2, 3]); urut = Array.from({ length: N }, (_, i) => w['ABC'.indexOf(p[i % p.length])]); pilihan = acak(w.slice(0, nPilih)); kunci = urut.join(); } while (kunci === dulu);
    dulu = kunci; hilang = nHilang; meleset = 0; bantu = false; keadaan = 'main'; x = KIRI; coba = null; mobil.position.x = x;
    batu.forEach((b, i) => b.pasang(i < terlihat() ? urut[i] : -1)); tampilPilihan(); bacakan();
  }
  function jawab(j) {
    if (keadaan !== 'main') return;
    const i = terlihat(); keadaan = 'pasang'; baca = null; arena.kunciTombol(true);
    batu[i].pasang(j); batu[i].g.position.y = 2.4; nada(BATU[j][3], .25); coba = { i, j, t: 0, pas: j === urut[i] };
  }
  function sesudah({ i, pas }) {
    if (pas) {
      hilang--; meleset = 0; nada(660, .25);
      if (hilang) { keadaan = 'main'; if (pilihan.length < TINGKAT[tingkat.nilai()][1]) pilihan = acak([...new Set(urut)]); tampilPilihan(); return bacakan(`Cocok, ${nama(i)}! `, `Yes, ${EN[urut[i]]}! `); }
      keadaan = 'jalan'; tingkat.catat(!bantu); return pesan(`Cocok, ${nama(i)}! Jembatannya lengkap.`, `Yes, ${EN[urut[i]]}! The bridge is ready.`);
    }
    batu[i].pasang(-1); meleset++; bantu = true; keadaan = 'main';
    if (meleset === 2 && pilihan.length > 2) pilihan = pilihan.filter((p, k, s) => p === urut[i] || p === s.find(q => q !== urut[i]));
    tampilPilihan(); if (meleset > 2) bacakan(`Aku bantu: ${nama(i)}. `, `It is ${EN[urut[i]]}. `); else bacakan('Batunya hanyut. Lihat polanya lagi! ', 'Look again! ');
  }
  const langkah = arena.jalankan((dt, t) => {
    if (baca && (baca.t += dt) > .5) { baca.t = 0; if (baca.i < terlihat()) { batu[baca.i].loncat = 1; nada(BATU[urut[baca.i]][3], .2); baca.i++; } else baca = null; }
    let mau = ATAS;
    if (coba) {
      const c = coba; c.t += dt;
      if (c.t > .75 && c.pas) { coba = null; truk.hentak(1.2); sesudah(c); }
      else if (c.t > .75) mau = -.9;
      if (c.t > 1.5 && !c.pas) { coba = null; batu[c.i].g.position.y = ATAS; sesudah(c); }
      else if (!c.ciprat && c.t > .32) { c.ciprat = true; arena.sembur(V(xBatu(c.i), .3, .7), 18, ['#9fe0ff', '#ffffff', '#5cbdf0'], .5); }
    }
    batu.forEach((b, i) => {
      b.loncat = Math.max(0, b.loncat - dt * 2.4);
      const aktif = coba && coba.i === i;
      if (aktif) b.g.position.y += (mau - b.g.position.y) * (1 - Math.exp(-dt * (mau < 0 ? 5 : 11)));
      else b.g.position.y = ATAS + (tenang ? 0 : Math.sin(b.loncat * Math.PI) * .32);
    });
    // Di layar tegak, dekatkan kamera ke batu supaya bentuknya jelas.
    const tegak = arena.kamera.aspect < 1; arena.lihat.lebar = tegak ? 9.4 : 12.6; arena.lihat.incar.x = tegak ? 0 : -.8;
    let laju = 0;
    if (keadaan === 'jalan') {
      const maju = Math.min(3.1 * dt, KANAN - x); x += maju; laju = 3.1 / SK;
      const k = Math.floor((x - xBatu(0)) / LEBAR + .5); if (k >= 0 && k < N && batu[k].injak !== dulu) { batu[k].injak = dulu; nada(BATU[urut[k]][3], .2); }
      truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * maju / (truk.jari * SK); });
      if (x >= KANAN - 1e-4) { keadaan = 'selesai'; arena.rayakan(V(x - 1, 2, 0)); truk.hentak(1.6); pesan('Hore, sampai! Kamu memperhatikan polanya.', 'Hooray! You found the pattern!'); arena.tombol([[label('Lagi! ➡️', 'Again!'), '', soalBaru, 'utama']]); }
    }
    // Naik ke batu pertama dan turun di seberang dengan halus.
    const h = THREE.MathUtils.smoothstep(x, xBatu(0) - 1.3, xBatu(0) - .3) - THREE.MathUtils.smoothstep(x, xBatu(N - 1) + .3, xBatu(N - 1) + 1.3);
    mobil.position.set(x, h * ATAS, 0); truk.gerak(dt, tenang ? 0 : laju, t);
  }, soalBaru, () => { if (keadaan === 'main') bacakan(); });
  window.arena3d = { langkah, ...arena, jawab, info: () => ({ urut: urut.join(''), hilang, pilihan: pilihan.join(''), meleset, keadaan, perlu: urut[N - hilang], tingkat: tingkat.nilai() }) };
}

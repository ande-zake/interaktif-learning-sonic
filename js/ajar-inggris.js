// Balon Inggris: kenalan dengan kata baru, lalu cari balon yang disebut.
import * as THREE from 'three';
import { V, S, tenang, acak, buatArena, buatTingkat } from './arena3d.js';
import { buatMobil, mobilDipilih } from './mobil3d.js';
import { nada } from './suara3d.js';
import { KATA, WORD, tampil } from './bahasa3d.js';

const WARNA = [['red', 'merah', '#e0303c'], ['blue', 'biru', '#2a74d8'], ['yellow', 'kuning', '#f7c81e'], ['green', 'hijau', '#3a9b3e'], ['orange', 'jingga', '#f2791a'], ['purple', 'ungu', '#7a45c9'], ['pink', 'merah muda', '#f48ab8'], ['brown', 'cokelat', '#80502f'], ['black', 'hitam', '#26242c'], ['white', 'putih', '#f7f7f7']];
const benda = d => d.map(([en, id, gambar, a = 'a']) => ({ en, id, gambar, sebut: a ? `${a} ${en}` : en, cari: `Find the ${en}!`, cariId: `Cari ${id}!` }));
const HEWAN = [['cat', 'kucing', '🐱'], ['dog', 'anjing', '🐶'], ['cow', 'sapi', '🐮'], ['bird', 'burung', '🐦'], ['fish', 'ikan', '🐟'], ['elephant', 'gajah', '🐘', 'an'], ['lion', 'singa', '🦁'], ['rabbit', 'kelinci', '🐰'], ['duck', 'bebek', '🦆'], ['monkey', 'monyet', '🐵']];
const warnaSaja = () => WARNA.map(([en, id, warna]) => ({ en, id, warna, sebut: en, cari: `Find the ${en} balloon!`, cariId: `Cari balon ${id}!` }));
const TEMA = {
  warna: ['🎨', 'Colors', warnaSaja], hewan: ['🐘', 'Animals', () => benda(HEWAN)],
  angka: ['🔢', 'Numbers', () => WORD.slice(1).map((en, i) => ({ en, id: KATA[i + 1], gambar: String(i + 1), sebut: en, cari: `Find number ${en}!`, cariId: `Cari angka ${KATA[i + 1]}!` }))],
  makanan: ['🍎', 'Food', () => benda([['apple', 'apel', '🍎', 'an'], ['banana', 'pisang', '🍌'], ['bread', 'roti', '🍞', ''], ['milk', 'susu', '🥛', ''], ['egg', 'telur', '🥚', 'an'], ['rice', 'nasi', '🍚', ''], ['orange', 'jeruk', '🍊', 'an'], ['watermelon', 'semangka', '🍉']])],
  kendaraan: ['🚗', 'Vehicles', () => benda([['car', 'mobil', '🚗'], ['bus', 'bus', '🚌'], ['train', 'kereta', '🚂'], ['plane', 'pesawat', '✈️'], ['boat', 'perahu', '⛵'], ['bike', 'sepeda', '🚲'], ['truck', 'truk', '🚚'], ['helicopter', 'helikopter', '🚁']])],
  frasa: ['🌈', 'Color + Animal', () => { const w = acak(WARNA.slice(0, 7)).slice(0, 2), h = acak(HEWAN).slice(0, 2); return w.flatMap(([we, wi, warna]) => h.map(([he, hi, gambar]) => ({ en: `${we} ${he}`, id: `${hi} ${wi}`, gambar, warna, sebut: `a ${we} ${he}`.replace('a orange', 'an orange'), cari: `Find the ${we} ${he}!`, cariId: `Cari ${hi} ${wi}!` }))); }]
};
const PUJIAN = ['Yes!', 'Great!', 'Well done!', 'Super!', 'You got it!'], SOAL = 5, POLOS = ['#e0586a', '#4a8fe0', '#f0a030', '#4aa85a'];

export function mulai() {
  const arena = buatArena(), { scene, taruh } = arena, tingkat = buatTingkat('inggris', 2);
  Object.assign(arena.lihat, { incar: V(0, 2.35, 0), arah: V(0, .13, 1), lebar: 7.2, tinggi: 6.2 });
  const truk = buatMobil(), besar = mobilDipilih() === 'durian' ? 1 : .8; truk.mobil.scale.setScalar(besar); truk.mobil.position.z = -.6; scene.add(truk.mobil);
  // Balon mengilap dengan simpul dan tali.
  const gBalon = new THREE.LatheGeometry(new THREE.SplineCurve([[0, -.86], [.12, -.8], [.42, -.52], [.66, -.05], [.62, .38], [.34, .7], [0, .78]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(40), 48), gSimpul = new THREE.ConeGeometry(.09, .13, 16).translate(0, -.89, 0);
  const gTali = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -.94, 0), V(.09, -1.25, 0), V(-.07, -1.6, 0), V(.03, -1.95, 0)]), 30, .012, 6);
  const balon = Array.from({ length: 4 }, (_, i) => {
    const g = new THREE.Group(), mat = new THREE.MeshPhysicalMaterial({ roughness: .16, clearcoat: 1, clearcoatRoughness: .08 }), c = document.createElement('canvas'); c.width = c.height = 256;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const isi = taruh(gBalon, mat, true, g), simpul = taruh(gSimpul, mat, false, g); taruh(gTali, S(0xfffaf0, .6), false, g);
    const kartu = taruh(new THREE.CircleGeometry(.44, 48), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), false, g); kartu.position.set(0, .06, .7);
    isi.userData.i = simpul.userData.i = kartu.userData.i = i; g.visible = false; scene.add(g);
    return { g, mat, c, t, kartu, isi, kata: null, x: 0, y: 7, goyang: 0, pecah: 0 };
  });
  function hias(b, k, i, n) {
    b.kata = k; b.x = (i - (n - 1) / 2) * Math.min(1.75, 6 / n); b.y = 7; b.pecah = 0; b.g.visible = true; b.g.scale.setScalar(1);
    b.mat.color.set(k.warna || POLOS[i]); b.kartu.visible = !!k.gambar;
    if (k.gambar) { const g = b.c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2350'; g.font = k.gambar.length < 3 && /\d/.test(k.gambar) ? '800 170px ui-rounded,"Trebuchet MS",sans-serif' : '150px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.fillText(k.gambar, 128, 138); b.t.needsUpdate = true; }
  }
  const sembunyi = () => balon.forEach(b => { b.g.visible = false; b.kata = null; });

  let tema = 'warna', stok = [], kata = [], ke = 0, soal = [], target = null, meleset = 0, keadaan = 'menu', senang = 0;
  function menu() {
    keadaan = 'menu'; sembunyi(); tampil('What do you want to play?', 'Mau main apa?', [['What do you want to play?', 'en'], ['Mau main apa?', 'id']]);
    arena.tombol(Object.entries(TEMA).map(([id, [ikon, nama]]) => [`${ikon} ${nama}`, '', () => { tema = id; stok = []; ronde(); }, 'tema']));
  }
  function ronde() {
    const n = tema === 'frasa' ? 4 : [3, 3, 4][tingkat.nilai()];
    if (stok.length < n) stok = acak(TEMA[tema][2]());
    kata = stok.splice(0, n); ke = 0; kenalan();
  }
  function kenalan() {
    const k = kata[ke]; keadaan = 'kenalan'; sembunyi(); hias(balon[0], k, 0, 1); nada(520, .15);
    tampil(k.sebut, k.id, [[k.sebut, 'en'], [k.id, 'id'], [k.sebut, 'en']]);
    arena.tombol([['Next ➡️', 'Lanjut', () => { if (++ke < kata.length) kenalan(); else { ke = 0; soal = acak([...kata, ...acak(kata)]).slice(0, SOAL); for (const w of kata) if (!soal.includes(w)) soal[soal.findIndex((s, i) => soal.indexOf(s) !== i)] = w; tanya(); } }, 'utama']]);
  }
  const isiTombol = k => (k.warna ? `<i class="bulat" style="background:${k.warna}"></i>` : '') + (k.gambar ? `<b>${k.gambar}</b>` : '');
  const tampilTombol = () => arena.tombol(balon.filter(b => b.kata).map(b => [isiTombol(b.kata), b.kata.en, () => pilih(b), 'batu' + (meleset > 2 && b.kata === target ? ' petunjuk' : '')]));
  function tanya() {
    keadaan = 'main'; meleset = 0; target = soal[ke]; sembunyi();
    const n = Math.min(kata.length, 2 + tingkat.nilai()), opsi = acak([target, ...acak(kata.filter(k => k !== target)).slice(0, n - 1)]);
    opsi.forEach((k, i) => hias(balon[i], k, i, n)); tampilTombol(); ajak();
  }
  const ajak = () => tampil(target.cari, meleset ? target.cariId : '', [[target.cari, 'en'], ...(meleset ? [[target.cariId, 'id']] : [[target.en, 'en']])]);
  function pilih(b) {
    if (keadaan !== 'main' || !b.kata || b.pecah) return;
    if (b.kata === target) {
      keadaan = 'pecah'; arena.kunciTombol(true); b.pecah = .01; senang = 1.2; truk.hentak?.(2); tingkat.catat(!meleset); nada(700, .12); nada(930, .25, .1);
      const p = PUJIAN[ke % PUJIAN.length]; tampil(`${p} ${target.sebut[0].toUpperCase() + target.sebut.slice(1)}!`, target.id, [[`${p} ${target.sebut}!`, 'en']]);
      return arena.tombol([['Next ➡️', 'Lanjut', () => { if (++ke < soal.length) tanya(); else tutup(); }, 'utama']]);
    }
    meleset++; b.goyang = 1; nada(260, .2);
    if (meleset === 2 && balon.filter(x => x.kata).length > 2) { const buang = balon.find(x => x.kata && x.kata !== target && x !== b); buang.kata = null; buang.g.visible = false; }
    tampilTombol(); const itu = `That is ${b.kata.sebut}.`;
    tampil(`${itu} ${target.cari}`, target.cariId, [[itu, 'en'], [target.cari, 'en'], [target.cariId, 'id']]);
  }
  function tutup() {
    keadaan = 'selesai'; sembunyi(); senang = 2; arena.rayakan(V(0, 3.6, .6)); const s = kata.map(k => k.en).join(', ');
    tampil(`Great job! ${s}.`, `Hebat! Kamu belajar: ${kata.map(k => k.id).join(', ')}.`, [['Great job! You know:', 'en'], [s, 'en']]);
    arena.tombol([['🎈 New words', 'Kata baru', ronde, 'utama'], ['🏠 Menu', '', menu]]);
  }
  arena.ketuk(balon.flatMap(b => [b.isi, b.kartu]), o => pilih(balon[o.userData.i]));
  const langkah = arena.jalankan((dt, t) => {
    senang = Math.max(0, senang - dt); truk.gerak?.(dt, senang && !tenang ? 6 : 0, t);
    balon.forEach((b, i) => {
      if (!b.g.visible) return;
      b.goyang = Math.max(0, b.goyang - dt * 1.5); const satu = keadaan === 'kenalan' || balon.filter(x => x.g.visible).length === 1;
      b.y += (4 - b.y) * (tenang ? 1 : 1 - Math.exp(-dt * 3.4));
      b.g.position.set(b.x + Math.sin(b.goyang * 22) * b.goyang * .18, b.y + (tenang ? 0 : Math.sin(t * 1.5 + i * 1.7) * .09), 1); b.g.rotation.z = tenang ? 0 : Math.sin(t * 1.1 + i) * .05;
      if (satu && !b.pecah) b.g.scale.setScalar(1.15);
      if (b.pecah) { b.pecah += dt * 6; b.g.scale.setScalar(1 + b.pecah * .25); if (b.pecah > 1) { b.g.visible = false; arena.sembur(b.g.position, 46, [b.kata.warna || POLOS[i], '#fffaf0', '#ffd23f'], .8); } }
    });
  }, menu, () => { if (keadaan === 'main') ajak(); else if (keadaan === 'kenalan') { const k = kata[ke]; tampil(k.sebut, k.id, [[k.sebut, 'en'], [k.id, 'id'], [k.sebut, 'en']]); } else arena.ucapLagi(); });
  window.arena3d = { langkah, ...arena, info: () => ({ keadaan, tema, ke, target: target?.en, kata: kata.map(k => k.en).join(), tampak: balon.filter(b => b.kata).map(b => b.kata.en).join(), tingkat: tingkat.nilai() }) };
}

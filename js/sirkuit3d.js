// Sirkuit Mainan: anak memilih trek, lalu berputar tiga kali. main3d.html?main=sirkuit, atau langsung dengan &trek=loop
// Dua putaran. Setiap putaran dimulai dengan satu soal, lalu truk melaju sendiri dan anak menjawab tantangan rintangan dengan satu tombol.
import * as THREE from 'three';
import { $, V, S, KATA, WORD, tenang, buatArena, buatTingkat } from './arena3d.js';
import { buatMobil, mobilDipilih } from './mobil3d.js';
import { nada, hembus, buatMesin, buatSorak, cebur, brak } from './suara3d.js';
import { buatMusik } from './musik3d.js';
import { buatPenonton, buatTribun, kerumunan } from './penonton3d.js';
import { bentukBintang, buatPapan } from './panggung3d.js';
import { buatTanya } from './tanya3d.js';
import { buatSoal } from './soal3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { label, sebut } from './bahasa3d.js';
import { KEPING, MAKS, WARNA, rakit, permintaan } from './rakit3d.js';
import { buatJalur, sapu, letakTiang } from './jalur3d.js';
import { buatRintang, NAMA } from './rintang3d.js';

const { PI, sin, cos, min, max, abs, exp } = Math, SK = .48, PUTARAN = 2, GARIS = .4, BATAS = .72, KUNCI = 'garasi-kilat-sirkuit';
const BAN = { benda: ['🛞', 'ban', 'tires'] }, MOBIL = { benda: ['🚗', 'mobil', 'cars'] }, API = { benda: ['🔥', 'api', 'fires'], lawan: [['🔥', 'api', 'fires'], ['🐉', 'naga', 'dragons']] }, NAGA = { benda: ['🐉', 'naga', 'dragon'] };
const piala = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
export const TREK = {
  buatan: { nama: ['Trekku', 'My Track'], warna: WARNA[0], naga: 0x2f9e58, soal: [['jumlah', MOBIL], ['pola'], ['inggris']], keping: [] },
  loop: { nama: ['Putaran Langit', 'Sky Loop'], warna: 0x2f7fe0, naga: 0xe0483c, soal: [['jumlah', BAN], ['pola'], ['inggris']], keping: [{ j: 'lurus', L: 9, isi: [['lumpur', .6]] }, { j: 'dorong', L: 2 }, { j: 'lurus', L: 1.5 }, { j: 'loop', R: 3.1, w: 2.9 }, { j: 'lurus', L: 18, isi: [['naga', .34], ['palu', .82]] }, { j: 'belok', R: 4.6, a: 180, miring: .5 }, { j: 'lurus', L: 15, isi: [['api', .42]] }, { j: 'bukit', L: 8, h: 1.2 }, { j: 'lurus', L: 18, pas: 1, isi: [['mobil', .25], ['air', .68]] }, { j: 'belok', R: 3.4, a: 180, miring: .5, pas: 1 }] },
  delapan: { nama: ['Angka Delapan', 'Figure Eight'], warna: 0xe8505b, naga: 0x2f9e58, soal: [['banding', API], ['kata'], ['jumlah', API]], f: u => { const t = (u + .585) * 2 * PI, d = 1 + sin(t) ** 2, k = .5 * (1 + cos(PI * min(1, abs(((t / PI - .5 + 1) % 2) - 1) / .42))); return [20 * cos(t) / d, 3.2 * k, 27 * sin(t) * cos(t) / d]; }, dorong: [[.016, .03], [.448, .465]], isi: [['naga', .082], ['api', .262], ['mobil', .34], ['lumpur', .382], ['air', .422], ['palu', .665]] },
  menara: { nama: ['Menara Spiral', 'Spiral Tower'], warna: 0x8a5bd6, naga: 0x2f9e58, soal: [['ukuran', NAGA], ['inggris'], ['pola']], keping: [{ j: 'lurus', L: 29, pas: 1, isi: [['lumpur', .18], ['naga', .46], ['air', .78]] }, { j: 'dorong', L: 2 }, { j: 'belok', R: 4.2, a: 720, miring: .3, h: 6 }, { j: 'lurus', L: 4 }, { j: 'lurus', L: 11, h: -3.6 }, { j: 'belok', R: 6.4, a: 180, miring: .5, h: -.6 }, { j: 'lurus', L: 12, isi: [['mobil', .5]] }, { j: 'lurus', L: 11, h: -1.8 }, { j: 'lurus', L: 27, isi: [['api', .3], ['hiu', .82]] }, { j: 'belok', R: 6.4, a: 180, miring: .4, pas: 1 }] },
  gelombang: { nama: ['Bukit Gelombang', 'Wave Hills'], warna: 0x25a87a, naga: 0x8a4fd0, soal: [['pola'], ['jumlah', MOBIL], ['kata']], keping: [{ j: 'lurus', L: 9, isi: [['lumpur', .6]] }, { j: 'dorong', L: 2 }, { j: 'bukit', L: 10, h: 3.2 }, { j: 'bukit', L: 8, h: 2.2 }, { j: 'bukit', L: 6, h: 1.2 }, { j: 'lurus', L: 16, isi: [['hiu', .3], ['palu', .82]] }, { j: 'belok', R: 4.6, a: 180, miring: .6 }, { j: 'dorong', L: 2 }, { j: 'bukit', L: 12, h: 3 }, { j: 'lurus', L: 15, isi: [['api', .42]] }, { j: 'lurus', L: 18, pas: 1, isi: [['mobil', .28], ['air', .72]] }, { j: 'belok', R: 4.2, a: 180, miring: .6, pas: 1 }] }
};
const kecil = {}, jalurTrek = id => kecil[id] ||= buatJalur(TREK[id]);
// Gambar kecil trek dari sudut yang sama dengan kamera, diambil dari jalur aslinya.
function gambarTrek(id) { const T = jalurTrek(id).titik, p = T.filter((_, i) => i % 6 === 0).map(({ p }) => [p.x, p.z * .55 - p.y * .85]), x = p.map(a => a[0]), y = p.map(a => a[1]), a = min(...x), b = min(...y), s = Math.min(76 / (max(...x) - a), 40 / (max(...y) - b)), d = 'M' + p.map(q => `${((q[0] - a) * s + 7).toFixed(1)} ${((q[1] - b) * s + 7).toFixed(1)}`).join('L') + 'Z', w = Math.round((max(...x) - a) * s + 14), h = Math.round((max(...y) - b) * s + 14); return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke-linejoin="round" aria-hidden="true"><path d="${d}" stroke="#2b2350" stroke-width="9"/><path d="${d}" stroke="#${TREK[id].warna.toString(16).padStart(6, '0')}" stroke-width="5"/></svg>`; }

export function mulai() {
  const arena = buatArena({ musik: true, luas: 13, pohon: 34, awalPohon: -38, jauhPohon: 17, kabut: [80, 170] }), { scene, taruh, pesan, lihat } = arena, id = mobilDipilih() === 'durian' ? 'landak' : mobilDipilih();
  const truk = buatMobil(id), mobil = new THREE.Group(); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); scene.add(mobil);
  const efek = buatEfek(scene, arena.kamera, arena.renderer, tenang), nos = pasangNos(truk), mesin = buatMesin(), sorak = buatSorak(), musik = buatMusik('sirkuit'), gBintang = bentukBintang(), matBintang = S(0xffc21a, .25, { emissive: 0xff9d00, emissiveIntensity: .3 });
  const sakti = pasangKuasa(id, truk, scene, { tenang });
  let penonton = null, papan = null, lampuJalan = null, bintang = [], letakBintang = [], dapat = 0, belajar = [], semangat = .3, trek = null, jalur = null, benda = null, rintang = null, h = 0, vh = 0, angguk = 0, kotor = 0, d = 0, v = 0, putaran = 0, keadaan = 'pilih', api = 0, tampil = 0, tugas = [], ke = 0, aktif = null, tekan = false, luncur = false, siapLoncat = false, lecut = 0, terbang = 0, remuk = 0, diamnya = 0; const O = { p: V(0, 0, 0), maju: V(1, 0, 0), atas: V(0, 1, 0) }, M = new THREE.Matrix4(), sisi = V(0, 0, 0);

  // Papan soal berdiri di samping garis mulai.
  const tanya = buatTanya({ arena, papan: () => papan, saat: {
    benar(s) { belajar.push(s); arena.sembur(papan.g.position.clone().add(V(0, 3.4, .5)), 40, ['#e0454f', '#3a86d8', '#f3b71d', '#46a552'], .8); },
    lanjut() { keadaan = 'jalan'; ledak(.9); pesan(...(putaran ? ['Hari mulai malam! Rintangannya lebih cepat!', 'Night is coming! Faster obstacles!'] : ['Ketuk Lompat untuk ambil bintang!', 'Tap Jump to grab the stars!'])); tombolAksi(); },
    meleset() { truk.hentak?.(-1.4); } } });
  const mulaiTanya = () => { keadaan = 'tanya'; tekan = false; aktif = null; v = 0; ukur(); mesin.diam(); const [j, tema] = TREK[trek].soal[putaran]; susunTugas(); tanya.mulai(buatSoal(j, tema)); tebar(); };
  const ledak = lama => { lecut = lama; nos.letup(); hembus(420, .5, .25, 1800, 'bandpass'); };

  /* ---------- tantangan ---------- */
  // Truk melaju sendiri dan berhenti di depan setiap rintangan. Satu tombol besar berubah tugas sesuai rintangannya.
  const HENTI = { lumpur: .2, naga: 5.8, palu: 3.7, hiu: 5.7, api: 1.6 };
  const AKSI = { lompat: ['Lompat! 🦘', 'Jump!'], loop: ['Tahan! ⚡', 'Hold!'], jalan: ['Jalan! 🚦', 'Go!'], naga: ['Klakson! 📯', 'Honk!'], lumpur: ['Ketuk! 👊', 'Tap tap!'], api: ['Lompat! 🔥', 'Jump!'] };
  function susunTugas() {
    tugas = [...rintang.daftar.filter(r => HENTI[r.jenis]).map(r => ({ jenis: r.jenis, r, s: r.s, henti: r.s - HENTI[r.jenis] })), ...jalur.loop.map(([a, b]) => { const q = jalur.dorong.find(([, y]) => y < a && a - y < 5); return { jenis: 'loop', s: a, akhir: b, henti: (q ? q[0] : a - 3) - .8 }; })].sort((a, b) => a.henti - b.henti); ke = 0; rintang.ulang(putaran);
  }
  const ajakan = () => ({
    lumpur: ['Terjebak lumpur! Ketuk cepat-cepat!', 'Stuck in the mud! Tap, tap, tap!'], api: ['Lompat lewat lingkaran api!', 'Jump through the fire ring!'],
    naga: [`Naga menyembur api! Klakson ${KATA[aktif?.n]} kali!`, `The dragon breathes fire! Honk ${WORD[aktif?.n]} times!`], hiu: ['Tunggu mulut hiu terbuka. Hijau, jalan!', 'Wait for the shark to open. Green means go!'],
    palu: ['Tunggu palunya menjauh. Hijau, jalan!', 'Wait for the hammer. Green means go!'], loop: ['Tahan tombolnya sampai penuh, lalu lepas!', 'Hold until it is full, then let go!'] })[aktif.jenis];
  // Pengukur di atas layar: batang yang terisi, atau titik yang dihitung.
  const alatUkur = document.createElement('div'); alatUkur.id = 'ukur'; alatUkur.hidden = true; $('kanvas').parentElement.append(alatUkur); const papanBintang = document.createElement('div'); papanBintang.id = 'tangki'; papanBintang.hidden = true; $('kanvas').parentElement.append(papanBintang);
  function ukur(isi, titik) { alatUkur.hidden = isi === undefined; if (alatUkur.hidden) return; alatUkur.className = titik ? 'titik' : `${aktif?.jenis === 'loop' ? 'sasar' : ''} ${isi >= BATAS ? 'penuh' : ''}`; alatUkur.innerHTML = titik ? '<i class="isi">📯</i>'.repeat(isi) + '<i>📯</i>'.repeat(titik - isi) : `<b style="width:${Math.round(min(1, isi) * 100)}%"></b>`; }
  const hitungBintang = () => { papanBintang.hidden = keadaan === 'pilih' || keadaan === 'rakit'; papanBintang.textContent = `⭐ ${dapat}`; };
  function dapatBintang(p) { dapat++; hitungBintang(); papanBintang.animate?.([{ transform: 'scale(1.35)' }, { transform: 'none' }], 350); nada(520 + dapat % 10 * 45, .22); if (p) arena.sembur(p, 14, ['#ffd23f', '#fffaf0'], .6); }
  function mulaiTugas(T) { aktif = T; T.tahap = 'tunggu'; T.isi = 0; T.gagal = 0; T.asal = d; diamnya = 0; if (T.jenis === 'naga') { T.n = putaran ? 3 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 3); T.kali = 0; ukur(0, T.n); hembus(260, .8, .3, 90); nada(82, .5); } else if (T.jenis === 'loop' || T.jenis === 'lumpur') ukur(0); pesan(...ajakan()); }
  function bereskan(lama = 1) { const T = aktif; if (!T) return; aktif = null; ke++; ukur(); ledak(lama); dapatBintang(O.p.clone().addScaledVector(O.atas, 1.8)); return T; }
  const PUJI = [['Hebat!', 'Great!'], ['Keren!', 'Awesome!'], ['Mantap!', 'Super!'], ['Kuat sekali!', 'So strong!']], puji = () => pesan(...PUJI[Math.floor(Math.random() * PUJI.length)]);
  function loncat(kuat) { vh = kuat; h += .02; truk.hentak?.(-1.6); nada(200, .12); nada(300, .16, .07); hembus(700, .25, .16, 1600); }
  function tekanTombol() {
    if (keadaan !== 'jalan' || tekan) return; tekan = true; diamnya = 0; const T = aktif, dekatApi = tugas[ke]?.jenis === 'api' && putaran * jalur.panjang + tugas[ke].henti - d < 4.2;
    if (!T) { if (dekatApi) { siapLoncat = true; nada(620, .1); } else if (!luncur && h <= rintang.tinggi(d) + .02 && O.atas.y > .75) loncat(5); return; }
    if (T.jenis === 'lumpur') { T.isi = min(1, T.isi + (putaran ? .13 : .17)); cebur(.7); truk.hentak?.(1.3); for (let i = 0; i < 10; i++) cipratan(5); if (T.isi >= 1) { bereskan(1.1); cebur(1.8); efek.cebur(O.p, 24, 1.2); puji(); } else ukur(T.isi); }
    else if (T.jenis === 'naga') { if (T.kali >= T.n) return; T.kali++; nada(311, .3); nada(392, .3); arena.angka(T.kali); ukur(T.kali, T.n); T.r.sisa = 1 - T.kali / T.n; truk.hentak?.(.8); if (T.kali >= T.n) T.jeda = .8; }
    else if (T.jenis === 'api') terbangApi();
    else if (T.jenis === 'palu' || T.jenis === 'hiu') { if (T.tahap !== 'tunggu') return; if (T.r.aman) { T.r.lewat = true; bereskan(1.3); puji(); } else { T.tahap = 'maju'; T.r.gigit = 1.1; } }
  }
  function lepasTombol() { tekan = false; const T = aktif; if (T?.jenis === 'loop' && T.tahap === 'tunggu' && T.isi > .12 && T.gagal < 2) luncurkan(); }
  function luncurkan() { const T = aktif; T.tahap = 'luncur'; luncur = true; v = 4 + 6.4 * min(1, T.isi); lecut = .2; api = .9; nos.letup(); hembus(420, .7, .3, 2200, 'bandpass'); arena.goncang(.25); ukur(); }
  function terbangApi() { siapLoncat = false; bereskan(.9); v = 7.4; loncat(4.7); terbang = 1; hembus(1400, .8, .28, 300); }
  function mentok(T) { // terantuk mulut hiu atau palu busa: memantul mundur, lalu coba lagi
    T.tahap = 'mundur'; v = -4.6; T.gagal++; nada(180, .14); nada(120, .25, .09); arena.goncang(.4); truk.hentak?.(-2.4); efek.cebur(O.p.clone().addScaledVector(O.maju, 1).add(V(0, 1, 0)), 10, .8, ['#ffd23c', '#ffffff', '#e8404f']); if (T.gagal > 1) T.r.laju = .6; if (T.gagal > 2) T.r.dibuka = true; pesan('Boing! Tunggu lampu hijau, ya!', 'Boing! Wait for the green light!');
  }

  /* ---------- bintang ---------- */
  // Sepuluh bintang melayang di atas jalan yang lengang; lima muncul di setiap putaran, dan yang terlewat bisa diambil lagi.
  function susunBintang() {
    const p = jalur.panjang, beda = (a, b) => ((a - b + p * 1.5) % p) - p / 2, calon = (jauh) => { const c = []; for (let s = 6; s < p - 8; s += .5) { jalur.di(s, O); if (O.atas.y < .86 || rintang.daftar.some(r => { const x = beda(s, r.s); return x > -jauh - (r.jenis === 'naga' || r.jenis === 'hiu' ? 2 : 0) && x < (r.jenis === 'api' ? 8.5 : jauh); }) || jalur.loop.some(([a, b]) => s > a - 7 && s < b + 2.5)) continue; if (!c.length || s - c.at(-1) >= 4.5) c.push(s); } return c; };
    let c = calon(4.6); if (c.length < 10) c = calon(3.4); const n = min(10, c.length); letakBintang = Array.from({ length: n }, (_, i) => c[Math.floor((i + .5) * c.length / n)]);
  }
  function tebar() {
    letakBintang.forEach((s, i) => { if (i % 2 !== putaran % 2) return; const m = new THREE.Mesh(gBintang, matBintang); jalur.di(s, O); m.position.copy(O.p).addScaledVector(O.atas, 2.35); m.castShadow = true; m.scale.setScalar(1.35); scene.add(m); bintang.push({ m, s, u: 0 }); });
  }
  function pasang(baru) {
    trek = baru; jalur = jalurTrek(baru); if (benda) { benda.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); scene.remove(benda); } benda = new THREE.Group(); scene.add(benda);
    const L = 1.12, cat = S(TREK[baru].warna, .42, { side: THREE.DoubleSide }), kuning = S(0xffc93c, .4), pasang = (g, m) => taruh(g, m, true, benda);
    pasang(sapu(jalur, [[-L, -.02], [L, -.02], [L, -.16], [-L, -.16]].reverse(), { langkah: 4 }), cat); for (const s of [-1, 1]) pasang(sapu(jalur, Array.from({ length: 6 }, (_, i) => [s * (L + .04) + .1 * cos(-i * PI / 3), .05 + .14 * sin(-i * PI / 3)]), { lembut: true, langkah: 4 }), kuning).castShadow = false;
    // Garis putus di tengah, papan dorong, garis mulai, dan tiang.
    const putih = S(0xffffff, .6), T = jalur.titik, n = T.length, garis = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, .012, .09), putih, Math.floor(n / 16)); for (let i = 0; i < garis.count; i++) { const t = T[i * 16]; garis.setMatrixAt(i, M.makeBasis(t.maju, t.atas, t.sisi).setPosition(t.p)); } garis.receiveShadow = true; benda.add(garis);
    const panah = new THREE.Shape(); panah.moveTo(-.3, -.7); panah.lineTo(.15, 0); panah.lineTo(-.3, .7); panah.lineTo(0, .7); panah.lineTo(.45, 0); panah.lineTo(0, -.7); const gPanah = new THREE.ExtrudeGeometry(panah, { depth: .02, bevelEnabled: false }).rotateX(-PI / 2), nyala = S(0xff8a1e, .35, { emissive: 0xff6a00, emissiveIntensity: .5 }); for (const [a, b] of jalur.dorong) for (let s = a + .3; s < b; s += .62) { jalur.di(s, O); const m = pasang(gPanah, nyala); m.applyMatrix4(M.makeBasis(O.maju, O.atas, sisi.crossVectors(O.maju, O.atas)).setPosition(O.p)); }
    for (let i = 0; i < 16; i++) { jalur.di(1.2 + (i >> 3) * .28, O); sisi.crossVectors(O.maju, O.atas); const m = pasang(new THREE.BoxGeometry(.28, .014, .28), S(i + (i >> 3) & 1 ? 0x2b2350 : 0xfffaf0, .6)); m.applyMatrix4(M.makeBasis(O.maju, O.atas, sisi).setPosition(O.p.addScaledVector(sisi, (i % 8 - 3.5) * .28))); }
    const tiang = letakTiang(jalur), gT = new THREE.CylinderGeometry(.11, .16, 1, 12).translate(0, .5, 0), iT = new THREE.InstancedMesh(gT, S(0xf4efe2, .7), tiang.length); tiang.forEach((p, i) => iT.setMatrixAt(i, M.makeScale(1, p.y - .15, 1).setPosition(p.x, 0, p.z))); iT.castShadow = true; benda.add(iT);
    // Lampu kecil di kedua tepi jalan, menyala di putaran malam.
    { const n = Math.floor(T.length / 38); lampuJalan = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), n * 2); for (let i = 0; i < n * 2; i++) { const t = T[(i >> 1) * 38]; lampuJalan.setMatrixAt(i, M.makeTranslation(...t.p.clone().addScaledVector(t.sisi, (i & 1 ? 1 : -1) * (L + .04)).addScaledVector(t.atas, .27))); } benda.add(lampuJalan); }
    rintang = buatRintang(benda, jalur, { tenang, naga: TREK[baru].naga }); h = vh = angguk = 0; mulus = false;
    jalur.di(GARIS, O); const [px, pz] = TREK[baru].papan || [1.4, -3.7], g = new THREE.Group(); g.position.set(O.p.x + px, 0, O.p.z + pz); benda.add(g); papan = { g, ...buatPapan(taruh, g) }; papan.isi((k, W, H) => { k.font = `${H * .6}px sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('🏁', W / 2, H / 2); });
    const mundur = min(0, jalur.kotak.min.z + 9); arena.pohon.forEach(p => { p.position.z = mundur; }); arena.bukit.position.z = mundur; // pepohonan memberi tempat untuk trek yang besar
    const { min: a, max: b } = jalur.kotak, lebar = b.x - a.x; penonton = buatPenonton(benda, [...[-.27, .27].flatMap(k => buatTribun(benda, k * lebar, a.z - 3.4, 9, 3)), ...kerumunan(0, a.z - 2.8, 9, lebar * .2), ...kerumunan(-lebar * .62, a.z + 1, 6, 5)], tenang);
  }
  // Merakit trek sendiri: ketuk kepingan untuk menambah, ketuk yang sudah terpasang untuk melepas.
  const SIMPAN = 'garasi-kilat-rakitan', tingkatRakit = buatTingkat('rakit', 2); let rakitan = [], cat = 0, pinta = null;
  try { const s = JSON.parse(localStorage.getItem(SIMPAN)); rakitan = (s?.daftar || []).filter(k => Object.hasOwn(KEPING, k)).slice(0, MAKS); cat = s?.cat % WARNA.length || 0; } catch { /* mulai kosong */ }
  function bangun() { TREK.buatan.warna = WARNA[cat]; TREK.buatan.keping = rakit(rakitan); delete kecil.buatan; pasang('buatan'); d = GARIS; try { localStorage.setItem(SIMPAN, JSON.stringify({ daftar: rakitan, cat })); } catch { /* tetap bisa main */ } }
  const tutupRakit = () => { $('soal').hidden = true; $('soal').replaceChildren(); $('soal').className = ''; };
  function mintaBaru() { pinta = permintaan(tingkatRakit.nilai()); pesan(pinta.id, pinta.en); }
  function ubahRakit(f, nama) {
    f(); bangun(); if (nama) sebut(nama[1], nama[2]); nada(392 + rakitan.length * 45, .15); tampilRakit();
    if (pinta?.cek(rakitan)) { pinta = null; tingkatRakit.catat(true); arena.rayakan(V(0, 4, 4)); pesan('Hebat, tepat sekali!', 'Great, just right!'); jedaPinta = 3.2; }
  }
  let jedaPinta = 0;
  function tampilRakit() {
    const wadah = $('soal'); wadah.hidden = false; wadah.className = 'rakitan'; wadah.replaceChildren(...Array.from({ length: MAKS }, (_, i) => { const k = rakitan[i], b = document.createElement('button'); b.textContent = k ? KEPING[k][0] : ''; b.disabled = !k; b.setAttribute('aria-label', k ? `Lepas ${KEPING[k][1]}` : 'Kosong'); b.onclick = () => ubahRakit(() => rakitan.splice(i, 1)); return b; }));
    const penuh = rakitan.length >= MAKS; arena.tombol([...Object.entries(KEPING).map(([k, n]) => [n[0], n[1], () => ubahRakit(() => rakitan.push(k), n), 'kepingtrek']), ['🎨', 'Ganti warna', () => ubahRakit(() => { cat = (cat + 1) % WARNA.length; }), 'kepingtrek alat'], ['🗺️', 'Ganti trek', () => { tutupRakit(); pilihan(); }, 'kepingtrek alat'], [label('Main! 🏁', 'Play!'), '', () => { tutupRakit(); mainkan('buatan'); }, 'utama']]);
    $('jawab').querySelectorAll('.kepingtrek:not(.alat)').forEach(b => { b.disabled = penuh; });
  }
  function merakit() { keadaan = 'rakit'; tanya.batal(); bersihBintang(); aktif = null; luncur = false; putaran = 0; v = h = vh = 0; hitungBintang(); $('judul').textContent = 'Trek Buatanku'; bangun(); tampilRakit(); mintaBaru(); }
  const bersihBintang = () => { bintang.forEach(b => scene.remove(b.m)); bintang = []; };
  function pilihan() {
    keadaan = 'pilih'; tanya.batal(); aktif = null; luncur = false; putaran = 0; v = h = vh = 0; d = GARIS; mesin.diam(); ukur(); hitungBintang(); const menang = piala(); $('judul').textContent = 'Sirkuit Mainan'; pesan('Mau trek yang mana?', 'Which track?');
    bersihBintang(); arena.tombol(Object.entries(TREK).filter(([k]) => k !== 'buatan').map(([k, t]) => [`${gambarTrek(k)}<span class="nama">${label(...t.nama)}</span>${menang[k] ? `<i>${'★'.repeat(min(3, menang[k]))}</i>` : ''}`, t.nama[0], () => mainkan(k), 'trekmini']).concat([[`<b class="ikon">⛰️</b><span class="nama">${label('Trek Lumpur', 'Mud Trail')}</span>`, 'Trek Lumpur', () => { location.href = 'main3d.html?main=trek'; }, 'trekmini'], [`<b class="ikon">🧰</b><span class="nama">${label('Buat Sendiri', 'Build My Own')}</span>`, 'Buat trek sendiri', merakit, 'trekmini buatan']]));
  }
  function mainkan(k) {
    if (k === 'buatan') bangun(); else if (k !== trek) pasang(k); tanya.batal(); bersihBintang(); dapat = 0; belajar = []; keadaan = 'lihat'; tampil = 2.6; d = GARIS; v = h = vh = 0; putaran = 0; aktif = null; luncur = siapLoncat = false; lecut = terbang = 0; susunBintang(); ukur(); hitungBintang(); $('judul').textContent = TREK[k].nama[0]; pesan(`${TREK[k].nama[0]}! Dua putaran, banyak tantangan!`, `${TREK[k].nama[1]}! Two laps, lots of challenges!`); arena.tombol([['🗺️', 'Ganti trek', pilihan, 'kecil']]);
  }
  // Satu tombol besar. Ketukan di gambar juga dihitung supaya jari kecil tidak perlu membidik.
  let tombol = null, aksiKini = '';
  function tombolAksi() {
    arena.tombol([['', 'Aksi', () => {}, 'utama gas aksi'], ['🗺️', 'Ganti trek', pilihan, 'kecil']]); tombol = $('jawab').firstChild; aksiKini = '';
    tombol.onpointerdown = e => { e.preventDefault(); tekanTombol(); try { tombol.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } }; tombol.onpointerup = tombol.onpointercancel = tombol.onblur = lepasTombol; tombol.oncontextmenu = e => e.preventDefault(); aturTombol();
  }
  $('kanvas').addEventListener('pointerdown', tekanTombol); addEventListener('pointerup', lepasTombol);
  addEventListener('keydown', e => { if (keadaan === 'jalan' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) tekanTombol(); } }); addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') lepasTombol(); });
  function aturTombol() {
    if (keadaan !== 'jalan' || !tombol) return; const T = aktif, dekatApi = tugas[ke]?.jenis === 'api' && putaran * jalur.panjang + tugas[ke].henti - d < 4.2, a = T ? T.jenis === 'palu' || T.jenis === 'hiu' ? 'jalan' : T.jenis : dekatApi ? 'api' : 'lompat';
    if (a !== aksiKini) { aksiKini = a; tombol.innerHTML = label(...AKSI[a]); }
    // Tombol berkedip saat waktunya tepat. Di putaran kedua, lampu hijau dibiarkan ditebak sendiri dulu.
    const s = d % jalur.panjang, pas = T ? T.jenis === 'palu' || T.jenis === 'hiu' ? T.r.aman && (!putaran || T.gagal > 0) : T.jenis === 'loop' ? T.isi < BATAS : true : dekatApi || bintang.some(b => !b.u && b.s - s > .9 && b.s - s < 3.1) || rintang.daftar.some(r => r.jenis === 'mobil' && r.s - s > 2 && r.s - s < 5); tombol.classList.toggle('pas', pas);
  }
  function selesai() {
    keadaan = 'selesai'; ukur(); mesin.diam(); arena.rayakan(O.p.clone().add(V(0, 2, 0))); try { const m = piala(); m[trek] = min(3, (m[trek] || 0) + 1); localStorage.setItem(KUNCI, JSON.stringify(m)); } catch { /* tetap bisa main */ }
    const kata = belajar.map(s => s.jawab); pesan(`Hore! ${dapat} bintang! ⭐`, `Hooray! ${dapat} stars!`, { sId: `Hore! Kamu mengumpulkan ${KATA[dapat] || dapat} bintang! Tadi kamu menemukan: ${kata.map(k => k[0]).join(', ')}.`, sEn: `Hooray! ${WORD[dapat] || dapat} stars! You found: ${kata.map(k => k[1]).join(', ')}.` });
    arena.tombol([[label('Lagi! 🔁', 'Again!'), '', () => mainkan(trek), 'utama'], ...(trek === 'buatan' ? [[label('🧰 Ubah', 'Change'), 'Ubah trek', merakit]] : []), [label('🗺️ Ganti trek', 'Pick a track'), 'Ganti trek', pilihan]]);
  }
  const cokelat = ['#4a2a14', '#5d3820', '#35200f'], cipratan = laju => { for (const z of [-1, 1]) efek.gumpal(V(-.55, .1, z * .5).applyMatrix4(mobil.matrixWorld), V(-laju * .3, 1.5 + laju * .28 * Math.random(), z * (.6 + Math.random() * 1.6)).transformDirection(mobil.matrixWorld).multiplyScalar(1.5 + laju * .35), cokelat[Math.floor(Math.random() * 3)], .05 + Math.random() * .07); };
  // Truk bertemu rintangan yang tidak menghentikannya.
  function bertemu(r, apa) {
    if (keadaan !== 'jalan') return; if (apa === 'dekat') { if (r.jenis === 'mobil' && !aktif) pesan(...NAMA.mobil); else if (r.jenis === 'air') pesan(...NAMA.air); return; }
    if (r.jenis === 'lumpur') cebur(1.4); else if (r.jenis === 'api') { [523, 784].forEach((f, i) => nada(f, .2, i * .1)); efek.cebur(O.p.clone().addScaledVector(O.atas, h + 1), 20, 1, ['#ff7a1a', '#ffd23c']); }
    else if (r.jenis === 'mobil') { const besar = h > rintang.tinggi(d) + .3; brak(); arena.goncang(besar ? .7 : .35); efek.cebur(O.p, besar ? 26 : 10, besar ? 1.2 : .8, ['#5aa9e6', '#f28c38', '#cfd6de']); if (besar) { vh = min(vh, -5); remuk = .7; dapatBintang(O.p.clone().addScaledVector(O.atas, 1.6)); pesan('Remuk! Brak!', 'Crunch! Smash!'); } }
    else if (r.jenis === 'air') { cebur(1.8); kotor = 0; truk.kotor?.(0); efek.cebur(O.p.clone().add(V(0, 1, 0)), 26, 1.1, ['#9fe0ff', '#5cbdf0', '#ffffff']); }
    else if (r.jenis === 'hiu') { hembus(500, .3, .25, 1500); nada(140, .2); efek.cebur(O.p.clone().add(V(0, .1, 0)), 14, .9, ['#9fe0ff', '#5cbdf0', '#ffffff']); } else if (r.jenis === 'naga') nada(330, .25);
  }
  const depan = { p: V(0, 0, 0), maju: V(1, 0, 0), atas: V(0, 1, 0) }, belakang = { p: V(0, 0, 0), maju: V(1, 0, 0), atas: V(0, 1, 0) }, arahLama = V(1, 0, 0), K = { incar: V(0, 1, 0), arah: V(-.5, .62, 1), lebar: 20, tinggi: 10 }, LANGIT = [scene.fog.color.clone(), new THREE.Color(0xc9803f)]; let vLama = 0, angguk2 = 0, vAngguk = 0, guling = 0, vGuling = 0, lambat = 1, senja = 0, mulus = false, putarRoda = 0;
  function gerakTruk(dt) {
    const T = aktif, dasar = putaran * jalur.panjang, terakhir = putaran >= PUTARAN - 1, garis = dasar + jalur.panjang + GARIS, lereng = O.maju.y; diamnya += dt; lecut = max(0, lecut - dt); putarRoda = v;
    if (T && T.tahap === 'tunggu') {
      v = 0; if (diamnya > 7) { diamnya = 0; pesan(...ajakan()); }
      if (T.jenis === 'lumpur') { d += (dasar + T.henti + T.isi * .9 - d) * (1 - exp(-dt * 7)); putarRoda = T.isi * 9; kotor = min(1, kotor + dt * .5); }
      else if (T.jenis === 'naga' && T.jeda && (T.jeda -= dt) <= 0) { bereskan(1.2); pesan(`${KATA[T.n][0].toUpperCase() + KATA[T.n].slice(1)} kali! Naganya senang!`, `${WORD[T.n][0].toUpperCase() + WORD[T.n].slice(1)} times! Happy dragon!`); }
      else if (T.jenis === 'loop') { if (tekan || T.isi && T.gagal > 1) { T.isi += dt / 1.5; putarRoda = T.isi * 14; api = .2; if (Math.random() < .5) efek.asap(V(-.7, .1, Math.random() - .5).applyMatrix4(mobil.matrixWorld), V(-1.5, .5, 0).transformDirection(mobil.matrixWorld), .5, '#f3f6fa', .7, .4); if (T.isi > 1.35) luncurkan(); } if (T.tahap === 'tunggu') ukur(T.isi); }
      else if (T.jenis === 'api' && siapLoncat) terbangApi();
    } else if (luncur) { // meluncur bebas lewat loop: cukup kencang tembus, kurang kencang mundur dan coba lagi
      v -= 4.6 * lereng * dt; api = max(api, .1); d += v * dt; if (d > dasar + T.akhir + .5) { luncur = false; bereskan(.3); puji(); } else if (v <= 0 && d <= dasar + T.henti) { luncur = false; d = dasar + T.henti; v = 0; T.tahap = 'tunggu'; T.isi = 0; T.gagal++; ukur(0); pesan('Hampir! Tahan sampai penuh, lalu lepas!', 'Almost! Hold until full, then let go!'); }
    } else if (T) { // palu dan hiu: maju, terantuk, memantul
      if (T.tahap === 'maju') { v = min(5.5, v + 9 * dt); d += v * dt; if (d >= dasar + T.s - (T.jenis === 'palu' ? 1.6 : 4.1)) mentok(T); }
      else { v = max(v, -Math.sqrt(9 * max(0, d - dasar - T.henti)) - .12); d += v * dt; if (d <= dasar + T.henti + .02) { d = dasar + T.henti; v = 0; T.tahap = 'tunggu'; } }
    } else {
      const N = tugas[ke], henti = N ? min(garis, dasar + N.henti) : garis, sisa = henti - d, s = d % jalur.panjang; let tuju = 5.6 + putaran * .5 - max(-.6, min(.6, lereng)) * 3.2; if (lecut) tuju = 8.2; if (terbang) tuju = 7.4;
      if (jalur.dorong.some(([a, b]) => s > a && s < b) && !lecut && (!N || N.jenis !== 'loop')) ledak(.8);
      v += max(-6 * dt, min((lecut ? 11 : 4.2) * dt, tuju - v)); if (N || !terakhir) v = min(v, Math.sqrt(8 * max(0, sisa)) + .15); if (lecut) api = max(api, .15); d += v * dt;
      if (N && siapLoncat && N.jenis === 'api' && henti - d < .08) { aktif = N; terbangApi(); } else if (N && henti - d < .04 && h <= rintang.tinggi(d) + .05) mulaiTugas(N);
      else if (d >= garis - (terakhir ? 0 : .04)) { putaran++; nada(440 + putaran * 80, .3); if (putaran >= PUTARAN) selesai(); else mulaiTanya(); }
    }
    for (const b of bintang) if (!b.u && abs(b.s - d % jalur.panjang) < .8 && h > rintang.tinggi(d) + .42) { b.u = .01; dapatBintang(); }
  }
  // Arah kamera untuk setiap bagian trek. Dihitung sekali untuk seluruh jalur: sesedikit mungkin truk tertutup jalan lain, dengan perpindahan sudut sekecil mungkin.
  const ARAH = [[-.5, .55, 1], [-.5, .1, 1], [.5, .12, 1], [0, .3, 1], [-.9, .5, .7], [.9, .5, .7], [-.42, .95, 1], [.4, .8, 1], [-.32, 1.6, 1], [-.2, 3, 1]].map(a => V(...a).normalize()), PINDAH = ARAH.map(a => ARAH.map(b => a.angleTo(b) * 5));
  function arahKamera(jalur) {
    const T = jalur.titik.filter((_, i) => i % 3 === 0), n = Math.ceil(jalur.panjang), A = V(0, 0, 0), q = V(0, 0, 0), tutup = [];
    for (let s = 0; s < n; s++) {
      jalur.di(s, O); A.copy(O.p).addScaledVector(O.atas, .9); const loop = jalur.loop.some(([a, b]) => s > a - 5 && s < b + 4);
      tutup.push(ARAH.map((arah, k) => { if (loop) return k ? 9 : 0; let c = 0; for (const t of T) { const j = q.subVectors(t.p, A).dot(arah); if (j < 1.6 || j > 17) continue; q.addScaledVector(arah, -j); if (abs(q.dot(t.sisi)) < 1.6 && abs(q.dot(t.maju)) < .8 && abs(q.dot(t.atas)) < .9) c++; } return c ? 4 + c * .3 : k ? .25 : 0; }));
    }
    let biaya = ARAH.map((_, k) => k ? 9 : 0); const dari = []; for (let s = 0; s < n; s++) { const lama = biaya, asal = []; biaya = ARAH.map((_, k) => { let m = 1e9; for (let j = 0; j < ARAH.length; j++) if (lama[j] + PINDAH[j][k] < m) { m = lama[j] + PINDAH[j][k]; asal[k] = j; } return m + tutup[s][k]; }); dari.push(asal); }
    const pilih = []; for (let s = n - 1, k = biaya.indexOf(min(...biaya)); s >= 0; s--) { pilih[s] = k; k = dari[s][k]; }
    return pilih.map((_, i) => { const a = V(0, 0, 0); for (let j = -1; j <= 4; j++) a.add(ARAH[pilih[(i + j + n) % n]]); return a.normalize(); });
  }
  let arahK = [], jalurK = null, adegan = '', seret = 4.2;
  const langkah = arena.jalankan((dtAsli, t) => {
    // Gerak lambat sebentar saat aksi besar: menembus api, puncak loop, dan meremukkan mobil.
    remuk = max(0, remuk - dtAsli); const lambatTuju = keadaan !== 'jalan' ? 1 : terbang && h > .5 ? .5 : luncur && O.atas.y < .1 ? .62 : remuk ? .5 : 1; lambat += (lambatTuju - lambat) * (1 - exp(-dtAsli * 9)); const dt = dtAsli * lambat;
    if (keadaan === 'lihat' && (tampil -= dtAsli) <= 0) mulaiTanya(); tanya.maju(dtAsli); papan.maju(dtAsli); if (keadaan === 'rakit' && jedaPinta && (jedaPinta = max(0, jedaPinta - dtAsli)) === 0) mintaBaru();
    // Papan soal turun ke tanah saat truk melaju supaya tidak menutupi trek, lalu muncul lagi menjelang garis.
    { const y = keadaan === 'jalan' && (putaran >= PUTARAN - 1 || (putaran + 1) * jalur.panjang - d > 9) || keadaan === 'selesai' ? -5.4 : 0; papan.g.position.y += (y - papan.g.position.y) * (1 - exp(-dtAsli * 5)); papan.g.visible = papan.g.position.y > -5.2; }
    api = max(0, api - dt); jalur.di(d, O);
    if (keadaan === 'jalan') gerakTruk(dt); else if (keadaan === 'selesai') { v += (2.6 - v) * (1 - exp(-dt * 1.6)); d += v * dt; putarRoda = v; } else putarRoda = 0;
    // Letak truk memakai titik depan dan belakang supaya peralihan tanjakan dan belokan halus.
    jalur.di(d + .5, depan); jalur.di(d - .5, belakang); O.maju.subVectors(depan.p, belakang.p).normalize(); O.p.addVectors(depan.p, belakang.p).multiplyScalar(.5); O.atas.addVectors(depan.atas, belakang.atas); O.atas.addScaledVector(O.maju, -O.atas.dot(O.maju)).normalize(); sisi.crossVectors(O.maju, O.atas); mobil.quaternion.setFromRotationMatrix(M.makeBasis(O.maju, O.atas, sisi)); mobil.position.copy(O.p);
    // Lompatan dan pendaratan berat.
    const tanah = rintang.tinggi(d) - (aktif?.jenis === 'lumpur' ? .1 * (1 - aktif.isi) : 0), lama = h; vh -= 11 * dt; h += vh * dt;
    if (h <= tanah) { if (vh < -2.6) { const k = min(1, -vh / 7); arena.goncang(.3 * k); hembus(240, .3, .3 * k, 60); nada(52, .22); truk.hentak?.(-3 * k); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; efek.asap(O.p, V(cos(a) * 1.8, .3, sin(a) * 1.8), .55, '#d8c7a6', .8, .45); } } h = tanah; vh = max(0, min(2.2, (tanah - lama) / max(dt, .001))); if (terbang && d > (tugas[ke - 1]?.s ?? 0) + putaran * jalur.panjang) terbang = 0; }
    const lepas = h > tanah + .03, condong = lepas ? Math.atan2(vh, max(5, abs(v))) * .55 : Math.atan((rintang.tinggi(d + .55) - rintang.tinggi(d - .55)) / 1.1); angguk += (condong - angguk) * (1 - exp(-dt * (lepas ? 4 : 11))); mobil.position.addScaledVector(O.atas, h); mobil.rotateZ(angguk); mobil.updateMatrixWorld(); rintang.maju(dt, t, d, bertemu);
    if (!aktif && keadaan === 'jalan' && h < .1 && rintang.lumpur(d % jalur.panjang)) { kotor = min(1, kotor + dt * .8); if (v > 1) cipratan(v); } if (kotor) { truk.kotor?.(kotor); kotor = max(0, kotor - dt * .03); }
    // Badan truk bergoyang di atas pegasnya: mendongak saat digas, menunduk saat mengerem, dan miring ke luar di belokan.
    if (dt > 0) { const gas = max(-14, min(14, (v - vLama) / dt)), belok = arahLama.clone().cross(O.maju).dot(O.atas) / dt * v; vLama = v; arahLama.copy(O.maju); vAngguk += ((gas * .007 - angguk2) * 70 - vAngguk * 7.5) * dt; angguk2 += vAngguk * dt; vGuling += ((max(-9, min(9, belok)) * .013 - guling) * 60 - vGuling * 7) * dt; guling += vGuling * dt; }
    for (const b of bintang) { if (b.u) { b.u += dtAsli * 2.6; b.m.position.lerp(sisi.copy(mobil.position).addScaledVector(O.atas, 1), 1 - exp(-dtAsli * 14)); b.m.scale.setScalar(max(.01, 1.5 - b.u)); b.m.visible = b.u < 1.5; } else if (!tenang) b.m.rotation.y = t * 1.8 + b.s; }
    // Penonton duduk tenang saat soal muncul, lalu bersorak saat truk beraksi. Musik ikut pelan saat soal.
    const diam = ['tanya', 'pilih', 'lihat', 'rakit'].includes(keadaan), aksi = lecut || luncur || h > .3; semangat = keadaan === 'selesai' ? 1 : diam ? tanya.keadaan() === 'benar' ? .8 : 0 : aksi ? 1 : .4; penonton.maju(dtAsli, t, semangat, diam && tanya.keadaan() !== 'benar', O.p.x); sorak.atur(keadaan === 'selesai' ? .7 : semangat, dtAsli);
    musik.maju(keadaan === 'jalan' ? aksi ? 2 : 1 : keadaan === 'selesai' ? 2 : 0, keadaan === 'tanya' ? .4 : 1);
    const semprot = lecut || luncur && v > 2 ? 1 : keadaan === 'jalan' ? .22 : 0; truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * putarRoda / SK / truk.jari * dt; }); nos.maju(dt, t, semprot, efek, SK, tenang); truk.gerak(dt, tenang ? 0 : abs(putarRoda) / SK, t, nos.nilai()); if (!tenang) { truk.badan.rotation.z = max(-.12, min(.14, angguk2)); truk.badan.rotation.x = max(-.13, min(.13, guling)); } sakti.maju(dt, t, O.atas.y > .8 ? semprot : 0, { x: O.p.x, z: O.p.z, v, skala: SK, tanah: () => O.p.y }, efek, arena.goncang); efek.maju(dt, () => .02);
    if (keadaan === 'jalan') mesin.atur(min(1, .06 + abs(putarRoda) / 16), semprot > .5 ? 1 : 0); aturTombol();
    // Putaran kedua menjelang malam: langit jingga dan lampu di tepi jalan menyala.
    senja += ((keadaan === 'selesai' || putaran ? 1 : 0) * (diam && keadaan !== 'tanya' ? 0 : 1) - senja) * (1 - exp(-dtAsli * 1.2)); arena.suasana.gelap = .5 * senja; scene.fog.color.lerpColors(LANGIT[0], LANGIT[1], senja); lampuJalan.material.color.setRGB(1 + senja * .6, .93 + senja * .35, .72 - senja * .1); document.body.classList.toggle('senja', senja > .3);
    // Kamera tidak pernah ikut miring atau terbalik. Sasarannya dihaluskan dua kali supaya tidak ada sentakan saat berganti adegan.
    const tegak = arena.kamera.aspect < 1, T = aktif || (luncur ? tugas[ke] : null);
    if (['lihat', 'pilih', 'rakit'].includes(keadaan)) { const u = jalur.kotak.getSize(sisi); K.incar.set(0, u.y * .4, 0); K.lebar = u.x * 1.15 + u.z * .22 + 2; K.tinggi = u.y + u.z * .55 + 2; K.arah.set(-.5, .62, 1); }
    else if (keadaan === 'tanya') { const q = papan.g.position; K.incar.set(q.x - (tegak ? .1 : 1.5), tegak ? 2.2 : 2.05, q.z + 2.4); K.lebar = tegak ? 6.9 : 12.4; K.tinggi = tegak ? 7.2 : 6.6; K.arah.set(.02, .22, 1); }
    else { const loop = T?.jenis === 'loop', maju = loop ? 2.4 : T ? 1.9 : 1.3 + v * .3; K.incar.copy(O.p).addScaledVector(O.maju, loop ? 0 : maju); if (loop) K.incar.x += maju; K.incar.y = O.p.y * (loop ? .5 : .85) + 1 + h * .35; K.lebar = loop ? tegak ? 10.5 : 15 : tegak ? 7.8 : 11.5; K.tinggi = loop ? 10.5 : 6.9; if (jalurK !== jalur) { jalurK = jalur; arahK = arahKamera(jalur); jalur.di(d, O); } K.arah.copy(arahK[Math.floor(d % jalur.panjang) % arahK.length]); }
    // Setelah berganti adegan kamera berangkat pelan dulu, lalu menyusul.
    const kini = keadaan === 'tanya' ? 'soal' : ['lihat', 'pilih', 'rakit'].includes(keadaan) ? 'jauh' : 'jalan'; if (kini !== adegan) { adegan = kini; seret = 0; } seret = min(4.2, seret + dtAsli * 5);
    const k = mulus ? 1 - exp(-dtAsli * seret) : 1; lihat.incar.lerp(K.incar, k); lihat.arah.lerp(K.arah, k); lihat.lebar += (K.lebar - lihat.lebar) * k; lihat.tinggi += (K.tinggi - lihat.tinggi) * k; lihat.cepat = 5.5; mulus = true; arena.bukit.position.x = lihat.incar.x * .6;
  }, () => { const mau = new URLSearchParams(location.search).get('trek'); if (Object.hasOwn(TREK, mau)) mainkan(mau); else pilihan(); }, () => { if (keadaan === 'tanya') tanya.bacakan(); else if (keadaan === 'jalan' && aktif) pesan(...ajakan()); else arena.ucapLagi(); });
  addEventListener('pagehide', () => sakti.lepas(), { once: true });
  pasang('loop'); d = GARIS; window.arena3d = { langkah, mobil, benda: () => benda, THREE, ...arena, loncatKamera: () => { mulus = false; arena.loncatKamera(); }, mainkan, pilihan, merakit, rakitan: f => { rakitan = f; }, jawab: tanya.jawab, tanya: tanya.info, tekan: tekanTombol, lepas: lepasTombol, jalur: () => jalur, bintang: () => bintang.filter(b => !b.u).map(b => b.s), rintang: () => rintang.daftar, info: () => ({ dapat, trek, keadaan, d: +d.toFixed(2), v: +v.toFixed(2), putaran, y: +O.p.y.toFixed(2), h: +h.toFixed(2), atas: +O.atas.y.toFixed(2), tugas: aktif && { jenis: aktif.jenis, tahap: aktif.tahap, isi: aktif.isi, n: aktif.n, kali: aktif.kali, aman: aktif.r?.aman, gagal: aktif.gagal }, aksi: aksiKini }) };
}

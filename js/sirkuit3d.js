// Sirkuit Mainan: anak memilih trek, lalu berputar tiga kali. main3d.html?main=sirkuit, atau langsung dengan &trek=loop
// Setiap putaran dimulai dengan satu soal di papan garis mulai. Jawaban benar menyalakan dorongan dan menebar bintang.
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
import { label, sebut } from './bahasa3d.js';
import { KEPING, MAKS, WARNA, rakit, permintaan } from './rakit3d.js';
import { buatJalur, sapu, letakTiang } from './jalur3d.js';
import { buatRintang, NAMA } from './rintang3d.js';

const { PI, sin, cos, min, max, abs, exp } = Math, SK = .42, G = 9, PUTARAN = 3, GARIS = .4, TEBAR = [[1, 4, 8], [2, 6, 9], [0, 3, 5, 7]], KUNCI = 'garasi-kilat-sirkuit';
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
  let penonton = null, papan = null, bintang = [], dapat = 0, belajar = [], semangat = .3, trek = null, jalur = null, benda = null, rintang = null, h = 0, vh = 0, angguk = 0, kotor = 0, gagal = 0, bantu = 0, macet = 0, sejak = 9, d = 0, v = 0, gas = false, putaran = 0, keadaan = 'pilih', api = 0, tampil = 0, sisaPesan = 0; const O = { p: V(0, 0, 0), maju: V(1, 0, 0), atas: V(0, 1, 0) }, M = new THREE.Matrix4(), sisi = V(0, 0, 0);

  // Papan soal berdiri di samping garis mulai; bintang ditebar ulang setiap putaran.
  const tanya = buatTanya({ arena, papan: () => papan, saat: {
    benar(s) { belajar.push(s); arena.sembur(papan.g.position.clone().add(V(0, 3.4, .5)), 40, ['#e0454f', '#3a86d8', '#f3b71d', '#46a552'], .8); },
    lanjut() { keadaan = 'jalan'; v = max(v, 7); api = 1.1; nos.letup(); hembus(420, .5, .25, 1800, 'bandpass'); pesan(...(putaran ? [`Putaran ${KATA[putaran + 1]}! Kumpulkan bintangnya!`, `Lap ${WORD[putaran + 1]}! Collect the stars!`] : ['Tahan Gas! Kumpulkan bintangnya!', 'Hold Go! Collect the stars!'])); tombolGas(); },
    meleset() { truk.hentak?.(-1.4); } } });
  const mulaiTanya = () => { keadaan = 'tanya'; gas = false; v = 0; mesin.diam(); const [j, tema] = TREK[trek].soal[putaran]; tanya.mulai(buatSoal(j, tema)); tebar(); };
  function tebar() {
    bintang.forEach(b => scene.remove(b.m)); const n = 10, p = jalur.panjang, api = rintang.daftar.filter(r => r.jenis === 'api').map(r => r.s), naga = rintang.daftar.filter(r => ['naga', 'hiu'].includes(r.jenis)).map(r => r.s), puncak = jalur.loop.map(([a, b]) => (a + b) / 2);
    const letak = Array.from({ length: n }, (_, i) => { let s = 6 + (p - 18) * (i + .5) / n; for (const t of [...api, ...puncak]) if (abs(t - s) < p / n / 2) s = t; for (const t of naga) if (abs(t - s) < 3.6) s = t + (s < t ? -3.8 : 3.8); return s; });
    bintang = TEBAR[putaran].map(i => { const m = new THREE.Mesh(gBintang, matBintang), s = letak[i]; jalur.di(s, O); m.position.copy(O.p).addScaledVector(O.atas, api.includes(s) ? 1.75 : .95 + rintang.tinggi(s)); m.castShadow = true; scene.add(m); return { m, s: s + putaran * p, u: 0 }; });
  }
  function pasang(baru) {
    trek = baru; jalur = jalurTrek(baru); if (benda) { benda.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); scene.remove(benda); } benda = new THREE.Group(); scene.add(benda);
    const L = 1.12, cat = S(TREK[baru].warna, .42, { side: THREE.DoubleSide }), kuning = S(0xffc93c, .4), pasang = (g, m) => taruh(g, m, true, benda);
    pasang(sapu(jalur, [[-L, -.02], [L, -.02], [L, -.16], [-L, -.16]].reverse()), cat); for (const s of [-1, 1]) pasang(sapu(jalur, Array.from({ length: 8 }, (_, i) => [s * (L + .04) + .1 * cos(-i * PI / 4), .05 + .14 * sin(-i * PI / 4)]), { lembut: true }), kuning);
    // Garis putus di tengah, papan dorong, garis mulai, dan tiang.
    const putih = S(0xffffff, .6), T = jalur.titik, n = T.length, garis = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, .012, .09), putih, Math.floor(n / 16)); for (let i = 0; i < garis.count; i++) { const t = T[i * 16]; garis.setMatrixAt(i, M.makeBasis(t.maju, t.atas, t.sisi).setPosition(t.p)); } garis.receiveShadow = true; benda.add(garis);
    const panah = new THREE.Shape(); panah.moveTo(-.3, -.7); panah.lineTo(.15, 0); panah.lineTo(-.3, .7); panah.lineTo(0, .7); panah.lineTo(.45, 0); panah.lineTo(0, -.7); const gPanah = new THREE.ExtrudeGeometry(panah, { depth: .02, bevelEnabled: false }).rotateX(-PI / 2), nyala = S(0xff8a1e, .35, { emissive: 0xff6a00, emissiveIntensity: .5 }); for (const [a, b] of jalur.dorong) for (let s = a + .3; s < b; s += .62) { jalur.di(s, O); const m = pasang(gPanah, nyala); m.applyMatrix4(M.makeBasis(O.maju, O.atas, sisi.crossVectors(O.maju, O.atas)).setPosition(O.p)); }
    for (let i = 0; i < 16; i++) { jalur.di(1.2 + (i >> 3) * .28, O); sisi.crossVectors(O.maju, O.atas); const m = pasang(new THREE.BoxGeometry(.28, .014, .28), S(i + (i >> 3) & 1 ? 0x2b2350 : 0xfffaf0, .6)); m.applyMatrix4(M.makeBasis(O.maju, O.atas, sisi).setPosition(O.p.addScaledVector(sisi, (i % 8 - 3.5) * .28))); }
    const tiang = letakTiang(jalur), gT = new THREE.CylinderGeometry(.11, .16, 1, 12).translate(0, .5, 0), iT = new THREE.InstancedMesh(gT, S(0xf4efe2, .7), tiang.length); tiang.forEach((p, i) => iT.setMatrixAt(i, M.makeScale(1, p.y - .15, 1).setPosition(p.x, 0, p.z))); iT.castShadow = true; benda.add(iT);
    rintang = buatRintang(benda, jalur, { tenang, naga: TREK[baru].naga }); h = vh = angguk = 0;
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
  function merakit() { keadaan = 'rakit'; tanya.batal(); bersihBintang(); gas = false; v = 0; $('judul').textContent = 'Trek Buatanku'; bangun(); tampilRakit(); mintaBaru(); }
  const bersihBintang = () => { bintang.forEach(b => scene.remove(b.m)); bintang = []; };
  function pilihan() {
    keadaan = 'pilih'; tanya.batal(); gas = false; v = 0; d = GARIS; mesin.diam(); const menang = piala(); $('judul').textContent = 'Sirkuit Mainan'; pesan('Mau trek yang mana?', 'Which track?');
    bersihBintang(); arena.tombol(Object.entries(TREK).filter(([k]) => k !== 'buatan').map(([k, t]) => [`${gambarTrek(k)}<span class="nama">${label(...t.nama)}</span>${menang[k] ? `<i>${'★'.repeat(min(3, menang[k]))}</i>` : ''}`, t.nama[0], () => mainkan(k), 'trekmini']).concat([[`<b class="ikon">⛰️</b><span class="nama">${label('Trek Lumpur', 'Mud Trail')}</span>`, 'Trek Lumpur', () => { location.href = 'main3d.html?main=trek'; }, 'trekmini'], [`<b class="ikon">🧰</b><span class="nama">${label('Buat Sendiri', 'Build My Own')}</span>`, 'Buat trek sendiri', merakit, 'trekmini buatan']]));
  }
  function mainkan(k) {
    if (k === 'buatan') bangun(); else if (k !== trek) pasang(k); tanya.batal(); bersihBintang(); dapat = 0; belajar = []; keadaan = 'lihat'; tampil = 2.6; d = GARIS; v = 0; putaran = gagal = bantu = macet = 0; sejak = 9; gas = false; $('judul').textContent = TREK[k].nama[0]; pesan(`${TREK[k].nama[0]}! Tiga putaran, sepuluh bintang.`, `${TREK[k].nama[1]}! Three laps, ten stars.`); arena.tombol([['🗺️', 'Ganti trek', pilihan, 'kecil']]);
  }
  function tombolGas() {
    arena.tombol([[label('Gas! 🚀', 'Go!'), '', () => {}, 'utama gas'], ['🗺️', 'Ganti trek', pilihan, 'kecil']]); const t = $('jawab').firstChild, nyala = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); gas = true; }, lepas = () => { gas = false; };
    t.onpointerdown = e => { nyala(e); try { t.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } }; t.onpointerup = t.onpointercancel = t.onblur = t.onkeyup = lepas; t.onkeydown = nyala; t.oncontextmenu = e => e.preventDefault();
  }
  function selesai() {
    keadaan = 'selesai'; mesin.diam(); arena.rayakan(O.p.clone().add(V(0, 2, 0))); try { const m = piala(); m[trek] = min(3, (m[trek] || 0) + 1); localStorage.setItem(KUNCI, JSON.stringify(m)); } catch { /* tetap bisa main */ }
    const kata = belajar.map(s => s.jawab); pesan(`Hore! ${dapat} bintang! ⭐`, `Hooray! ${dapat} stars!`, { sId: `Hore! Kamu mengumpulkan ${KATA[dapat]} bintang! Tadi kamu menemukan: ${kata.map(k => k[0]).join(', ')}.`, sEn: `Hooray! ${WORD[dapat]} stars! You found: ${kata.map(k => k[1]).join(', ')}.` });
    arena.tombol([[label('Lagi! 🔁', 'Again!'), '', () => mainkan(trek), 'utama'], ...(trek === 'buatan' ? [[label('🧰 Ubah', 'Change'), 'Ubah trek', merakit]] : []), [label('🗺️ Ganti trek', 'Pick a track'), 'Ganti trek', pilihan]]);
  }
  const dorongan = () => { bantu = 2.2; gagal = 0; hembus(420, .5, .25, 1800, 'bandpass'); pesan('Teman mendorong! Pegangan!', 'A friend gives a push! Hold on!'); };
  const cokelat = ['#4a2a14', '#5d3820', '#35200f'];
  // Bunyi, pesan, dan cipratan saat truk bertemu rintangan. Pesan hanya di putaran pertama.
  function bertemu(r, apa) {
    if (keadaan !== 'jalan') return; if (apa === 'dekat') { if (!putaran) pesan(...NAMA[r.jenis]); if (r.jenis === 'naga') { hembus(260, .8, .3, 90); nada(82, .5); for (let i = 0; i < 14; i++) efek.asap(V(-3, 1 + i % 4 * .3, (i % 5 - 2) * .4).applyMatrix4(r.g.matrixWorld), V(-2 - i % 3, .6, 0).transformDirection(r.g.matrixWorld).multiplyScalar(2.4), .5, i % 3 ? '#ffb347' : '#fff1d0', .8, .5); } return; }
    if (r.jenis === 'lumpur') cebur(1.4); else if (r.jenis === 'api') { hembus(1400, .6, .28, 300); [523, 784].forEach((f, i) => nada(f, .2, i * .1)); efek.cebur(O.p.clone().add(V(0, 1.4, 0)), 16, .9, ['#ff7a1a', '#ffd23c']); } else if (r.jenis === 'mobil') { brak(); arena.goncang(.35); efek.cebur(O.p, 10, .8, ['#5aa9e6', '#f28c38', '#cfd6de']); } else if (r.jenis === 'air') { cebur(1.8); kotor = 0; truk.kotor?.(0); efek.cebur(O.p.clone().add(V(0, 1, 0)), 26, 1.1, ['#9fe0ff', '#5cbdf0', '#ffffff']); }
    else if (r.jenis === 'palu') { if (abs(r.ayun) < .5) { vh = 4.2; h += .03; nada(180, .12); nada(300, .2, .08); truk.hentak?.(1.6); efek.cebur(O.p.clone().add(V(0, 1.3, 0)), 8, .7, ['#ffd23c', '#ffffff', '#e8404f']); } }
    else if (r.jenis === 'hiu') { hembus(500, .3, .25, 1500); nada(140, .2); efek.cebur(O.p.clone().add(V(0, .1, 0)), 14, .9, ['#9fe0ff', '#5cbdf0', '#ffffff']); } else nada(330, .25);
  }
  const langkah = arena.jalankan((dt, t) => {
    if (keadaan === 'lihat' && (tampil -= dt) <= 0) mulaiTanya(); tanya.maju(dt); papan.maju(dt); if (keadaan === 'rakit' && jedaPinta && (jedaPinta = max(0, jedaPinta - dt)) === 0) mintaBaru();
    // Papan soal turun ke tanah saat truk melaju supaya tidak menutupi trek, lalu muncul lagi menjelang garis.
    { const y = keadaan === 'jalan' && (putaran + 1) * jalur.panjang - d > 9 ? -5.4 : keadaan === 'selesai' ? -5.4 : 0; papan.g.position.y += (y - papan.g.position.y) * (1 - exp(-dt * 5)); papan.g.visible = papan.g.position.y > -5.2; }
    api = max(0, api - dt); sisaPesan = max(0, sisaPesan - dt);
    if (jalur) {
      jalur.di(d, O); const lereng = O.maju.y;
      if (keadaan === 'jalan') {
        const s = d % jalur.panjang, becek = h < .1 && rintang.lumpur(s); v += ((gas ? 5.5 : 0) - G * lereng - v * ((gas ? .22 : .5) + (becek ? .9 : 0))) * dt;
        // Anak yang mengetuk Gas pelan-pelan tetap bisa sampai: setelah tertahan sebentar, ada dorongan.
        sejak = gas ? 0 : sejak + dt; macet = v < 2 && sejak < 4 ? macet + dt : max(0, macet - dt * .5); if (macet > 5) { macet = 0; dorongan(); }
        if ((bantu = max(0, bantu - dt)) > 0) { v = min(13, v + 30 * dt); api = .4; }
        if (becek) { kotor = min(1, kotor + dt * 1.6); if (v > 1) for (const z of [-1, 1]) efek.gumpal(V(-.5, .1, z * .45).applyMatrix4(mobil.matrixWorld), V(-v * .3, 2 + v * .28 * Math.random(), z * (1 + Math.random() * 2)).transformDirection(mobil.matrixWorld).multiplyScalar(2 + v * .3), cokelat[Math.floor(Math.random() * 3)], .05 + Math.random() * .07); }
        if (v > .5 && jalur.dorong.some(([a, b]) => s > a && s < b)) { if (!api) { hembus(420, .5, .25, 1800, 'bandpass'); nada(520, .2); } v = max(v, min(13.2, v + 26 * dt)); api = .9; }
        v = min(14, v); const sisa = (putaran + 1) * jalur.panjang + GARIS - d; if (putaran < PUTARAN - 1 && sisa < 11) v = max(1.4, min(v, Math.sqrt(16 * max(0, sisa)) + .4)); d += v * dt; // mengerem sendiri sampai garis if (d < .3) { d = .3; v = max(0, v); }
        if (v < -1.5 && !sisaPesan) { sisaPesan = 5; if (++gagal > 1) dorongan(); else pesan('Kurang kencang! Tahan Gas, ambil ancang-ancang.', 'Not fast enough! Hold Go and try again.'); }
        if (d >= (putaran + 1) * jalur.panjang + GARIS) { putaran++; arena.angka(putaran); nada(440 + putaran * 80, .3); if (putaran >= PUTARAN) selesai(); else mulaiTanya(); }
        for (const b of bintang) if (!b.u && d > b.s - .4) { b.u = .01; dapat++; nada(520 + dapat * 45, .22); arena.angka(dapat); }
      } else if (keadaan === 'selesai') { v += (3 - v) * (1 - exp(-dt * 2)) - G * lereng * dt * .3; d += v * dt; }
      jalur.di(d, O); sisi.crossVectors(O.maju, O.atas); mobil.quaternion.setFromRotationMatrix(M.makeBasis(O.maju, O.atas, sisi)); mobil.position.copy(O.p);
      // Lompatan: truk lepas dari jalan searah sumbu atasnya, lalu mendarat lagi.
      const tanah = rintang.tinggi(d), lama = h; vh -= 20 * dt; h += vh * dt; if (h <= tanah) { if (vh < -3.5) { arena.goncang(.25); hembus(300, .2, .2, 90); efek.asap(O.p, V(0, .4, 0), .8, '#d8c7a6'); } h = tanah; vh = max(0, min(4.6, (tanah - lama) / max(dt, .001))); }
      const terbang = h > tanah + .02, condong = terbang ? Math.atan2(vh, max(4, abs(v))) * .8 : Math.atan((rintang.tinggi(d + .45) - rintang.tinggi(d - .45)) / .9); angguk += (condong - angguk) * (1 - exp(-dt * (terbang ? 5 : 14))); mobil.position.addScaledVector(O.atas, h); mobil.rotateZ(angguk); mobil.updateMatrixWorld(); rintang.maju(dt, t, d, bertemu); if (kotor) { truk.kotor?.(kotor); kotor = max(0, kotor - dt * .05); }
    }
    for (const b of bintang) { if (b.u) { b.u += dt * 2.6; b.m.position.lerp(sisi.copy(mobil.position).addScaledVector(O.atas, 1), 1 - exp(-dt * 14)); b.m.scale.setScalar(max(.01, 1.5 - b.u)); b.m.visible = b.u < 1.5; } else if (!tenang) b.m.rotation.y = t * 1.8 + b.s; }
    // Penonton duduk tenang saat soal muncul, lalu bersorak saat truk beraksi. Musik ikut pelan saat soal.
    const diam = ['tanya', 'pilih', 'lihat', 'rakit'].includes(keadaan), aksi = api || h > .3 || O.atas.y < .4; semangat = keadaan === 'selesai' ? 1 : diam ? tanya.keadaan() === 'benar' ? .8 : 0 : aksi ? 1 : .4; penonton.maju(dt, t, semangat, diam && tanya.keadaan() !== 'benar', O.p.x); sorak.atur(keadaan === 'selesai' ? .7 : semangat, dt);
    if (keadaan !== 'mulai') musik.maju(keadaan === 'jalan' ? aksi ? 2 : 1 : keadaan === 'selesai' ? 2 : 0, keadaan === 'tanya' ? .4 : 1);
    truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * v / SK / truk.jari * dt; }); nos.maju(dt, t, api ? 1 : gas && keadaan === 'jalan' ? .3 : 0, efek, SK, tenang); truk.gerak(dt, tenang ? 0 : abs(v) / SK, t, nos.nilai()); efek.maju(dt, () => .02);
    if (keadaan === 'jalan') mesin.atur(min(1, abs(v) / 14 + (gas ? .15 : .04)), api ? 1 : 0);
    // Kamera tidak pernah ikut miring atau terbalik: arahnya tetap, hanya bergeser mengikuti truk.
    const tegak = arena.kamera.aspect < 1; if (['lihat', 'pilih', 'rakit'].includes(keadaan)) { const k = jalur?.kotak, u = k ? k.getSize(sisi) : V(20, 4, 10); lihat.incar.set(0, u.y * .4, 0); lihat.lebar = u.x * 1.15 + u.z * .22 + 2; lihat.tinggi = u.y + u.z * .55 + 2; lihat.cepat = 2.6; } else { lihat.incar.set(O.p.x, .8 + O.p.y * .72, O.p.z); lihat.lebar = tegak ? 10.5 : 15; lihat.tinggi = 8.6; lihat.cepat = 4.5; }
    if (keadaan === 'tanya') { const q = papan.g.position; lihat.incar.set(q.x - (tegak ? .1 : 1.5), tegak ? 2.2 : 2.05, q.z + 2.4); lihat.lebar = tegak ? 6.9 : 12.4; lihat.tinggi = tegak ? 7.2 : 6.6; lihat.arah.set(.02, .22, 1); lihat.cepat = 2.8; } else lihat.arah.set(-.5, .62, 1);
    arena.bukit.position.x = lihat.incar.x * .6;
  }, () => { const mau = new URLSearchParams(location.search).get('trek'); if (Object.hasOwn(TREK, mau)) mainkan(mau); else pilihan(); }, () => { if (keadaan === 'tanya') tanya.bacakan(); else arena.ucapLagi(); });
  pasang('loop'); d = GARIS; window.arena3d = { langkah, ...arena, mainkan, pilihan, merakit, rakitan: f => { rakitan = f; }, jawab: tanya.jawab, tanya: tanya.info, jalur: () => jalur, gas: g => { gas = g; }, info: () => ({ dapat, trek, keadaan, d: +d.toFixed(2), v: +v.toFixed(2), putaran, y: +O.p.y.toFixed(2), h: +h.toFixed(2), atas: +O.atas.y.toFixed(2) }) };
}

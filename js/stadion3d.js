// Stadion Remuk: anak mengemudi dengan jari, menghancurkan kotak dan mobil tua, menjawab misi dengan menabrak kotak yang tepat,
// lalu mengeluarkan jurus dengan melanjutkan kode polanya. Di Arena Raksasa, setiap ronde juga mengunjungi satu wilayah dengan dua tantangan aksi (aksi3d.js).
// Tidak ada nyawa, batas waktu, atau jawaban yang disalahkan.
import * as THREE from 'three';
import { buatArena, buatTingkat, $, S, V, KATA, WORD, tenang, acak } from './arena3d.js';
import { mobilDipilih, buatMobil } from './mobil3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { nada, hembus, buatMesin, buatSorak, brak } from './suara3d.js';
import { buatMusik } from './musik3d.js';
import { sebut, label, tampil } from './bahasa3d.js';
import { buatGelanggang, SUASANA } from './gelanggang3d.js';
import { buatDunia } from './dunia-raksasa3d.js';
import { buatAksi, TEMPAT, WILAYAH } from './aksi3d.js';
import { A, tanah, tahanDinding, cariJalan, diCelah, garisJari, jalurDi, keJalan, keluarLorong, lapangTerdekat, tertutup } from './ukuran-raksasa3d.js';
import { buatRemuk, WARNA_MOBIL, kayu } from './remuk3d.js';
import { buatBerat, GRAV } from './berat3d.js';
import { buatMisi, buatTembok, tingkatMisi } from './misi3d.js';
import { JURUS, namaJurus, ikonJurus, lambang, buatKode, buatTebakan, maunyaTebak, catatJurus } from './jurus3d.js';
import { MUR, mur, ronde, selesaiRonde, jurusTerbuka } from './hadiah3d.js';

const { PI, sin, cos, abs, min, max, hypot, exp, random, sign } = Math, SK = .5, LAJU = 4.7, KUNCI = 'garasi-kilat-stadion';
// Halaman ada di depan arena. HZ: titik tengahnya. HX, HA, HB: batas kiri kanan, belakang, dan depan yang dipakai jurus.
const HZ = A.halaman[1], HX = 12.8, HA = -2.6, HB = 13, KUNCI_TEMPAT = 'garasi-kilat-arena';
const LUAR = [[-12.6, -1.6], [-5.4, -2.4], [11.2, -1], [-12.5, 5], [11.6, 4.4], [-11.6, 12.8], [-7.4, 13.3], [-3.2, 13.8], [2.8, 13.8], [7.4, 13.2], [11.8, 12.4]], DALAM = [[-4.6, 1.6], [4.6, 1.6], [4.4, 7.4], [-4.4, 7.4], [.2, -.4]];
const JAUH = [[-27.6, 13.6], [-15, 13.8], [-16.2, -9.6], [-28.4, -9.6], [-5, -25.4], [11.3, -16.6], [18.4, -9], [18.6, -27], [29.8, -2], [18.4, 1]];
const dekatSudut = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

export function mulai() {
  const arena = buatArena({ musik: true, luas: 14, polos: true, kabut: [70, 190] }), { scene, kamera, pesan, lihat } = arena, id = mobilDipilih(), kanvas = $('kanvas'), goncangAsli = arena.goncang; arena.goncang = k => goncangAsli(k * .62); kanvas.style.touchAction = 'none';
  const truk = buatMobil(id), mobil = new THREE.Group(); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); scene.add(mobil);
  const efek = buatEfek(scene, kamera, arena.renderer, tenang), nos = pasangNos(truk), sakti = pasangKuasa(id, truk, scene, { tenang }), mesin = buatMesin(), sorak = buatSorak(), musik = buatMusik('stadion'), R = buatRemuk(scene, tanah, { efek, tenang, batas: [A.batas[0] + .7, A.batas[1] + .7, A.tengah] }), D = buatDunia(arena, efek);
  // Bayangan ikut kamera. Bidang dekatnya dimundurkan supaya gunung dan lingkaran api yang tinggi tetap berbayang.
  const surya = scene.children.find(o => o.isDirectionalLight), luasBayangan = l => { const c = surya.shadow.camera; if (c.right === l) return; Object.assign(c, { left: -l, right: l, top: l, bottom: -l, near: -40, far: 80 }); c.updateProjectionMatrix(); }; luasBayangan(14.001); kamera.far = 260; kamera.updateProjectionMatrix();
  let G = null, keadaan = 'pilih', langkahKe = 0, urutan = [], jam = 0, sisa = 0, semangat = 0, misi = null, item = [], ke = 0, meleset = 0, diam = 0, dapat = 0, belajar = [], aksi = null, kode = null, lambat = 1, jeda = 0, gelombang = null, janji = [], wilayah = 'tengah', jalan = [], tujuLama = null, isiLagi = 0;
  const Q = Object.assign(buatBerat({ permukaan: (x, z) => max(R.permukaan(x, z), D.jungkat.tinggi(x, z)), injak: R.injak }), { tuju: null, kunci: null, pantul: 0 }), hentak = k => { Q.badan.vy += k * .3; }, yBadan = truk.badan.position.y, O = V(0, 0, 0), M = new THREE.Matrix4(), naik = V(0, 1, 0), maju3 = V(1, 0, 0), kanan = V(0, 0, 1), tegak = () => kamera.aspect < 1, nanti = (t, f) => janji.push([t, f]);

  /* ---------- tampilan di atas gambar ---------- */
  const lapis = (nama, isi = '') => { const e = document.createElement('div'); e.id = nama; e.innerHTML = isi; e.hidden = true; kanvas.parentElement.append(e); return e; }, layar = lapis('layarmisi'), kantong = lapis('tangki'), batang = lapis('semangat', '<span>📣</span><i><b></b></i>');
  const isiKantong = () => { kantong.hidden = false; kantong.innerHTML = `${MUR} ${mur()}`; }, tampilSemangat = () => { batang.hidden = ['pilih', 'selesai'].includes(keadaan); batang.classList.toggle('penuh', semangat >= 1); batang.querySelector('b').style.width = `${Math.round(min(1, semangat) * 100)}%`; };
  function pasangLayar(ubin, satuan) { layar.hidden = !ubin; if (!ubin) return; layar.className = ubin.length > 8 ? 'rapat' : ''; layar.dataset.satuan = satuan || ''; layar.replaceChildren(...ubin.map((u, i) => { const e = document.createElement('span'); e.innerHTML = u.html; e.className = (u.kosong ? 'kosong' : '') + (u.tanda ? ' tanda' : '') + (u.bayang ? ' bayang' : ''); if (satuan) e.dataset.putaran = Math.floor(i / satuan) % 2; return e; })); tandaiUbin(); }
  const tandaiUbin = () => { layar.querySelectorAll('.kini').forEach(e => e.classList.remove('kini')); layar.querySelector('.kosong')?.classList.add('kini'); };
  const isiUbin = (i, html) => { const e = layar.children[i]; if (e) { if (html) e.innerHTML = html; e.classList.remove('kosong', 'bayang'); e.classList.add('baru'); } tandaiUbin(); }, putaranUbin = () => { if (layar.dataset.satuan) layar.classList.add('putaran'); };
  const kataMisi = ([a, b, o = {}]) => o.inggris ? tampil(a, b, [[a, 'en']]) : pesan(a, b, o);
  const penunjuk = new THREE.Group(); { const m = S(0xffd23f, .35, { emissive: 0xff9d00, emissiveIntensity: .5 }), k = new THREE.Mesh(new THREE.ConeGeometry(.42, .7, 20).rotateX(PI), m), b = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .6, 16).translate(0, .6, 0), m); k.castShadow = b.castShadow = true; penunjuk.add(k, b); penunjuk.visible = false; scene.add(penunjuk); }
  const cincin = new THREE.Mesh(new THREE.RingGeometry(.42, .56, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .9, depthWrite: false })); cincin.visible = false; cincin.renderOrder = 4; { const tepi = new THREE.Mesh(new THREE.RingGeometry(.35, .63, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x2b2350, transparent: true, opacity: .9, depthWrite: false })); tepi.renderOrder = 3; cincin.add(tepi); } scene.add(cincin);
  // Tanda panah kecil di tanah, dari truk ke arah yang ditunjuk jari.
  const rambu = (() => { const buat = (p, w, o) => { const m = new THREE.InstancedMesh(new THREE.ShapeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q)))).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: w, transparent: true, opacity: .95, depthWrite: false }), 5); m.frustumCulled = false; m.renderOrder = o; return m; }, m = buat([[-.24, -.42], [.06, -.42], [.38, 0], [.06, .42], [-.24, .42], [.08, 0]], 0xffd23f, 4), tepi = buat([[-.42, -.52], [.1, -.52], [.5, 0], [.1, .52], [-.42, .52], [-.04, 0]], 0x2b2350, 3); tepi.instanceMatrix = m.instanceMatrix; m.add(tepi); m.visible = false; scene.add(m); return m; })(), oR = new THREE.Object3D();
  const riak = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 8, 64).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, depthWrite: false })); riak.visible = false; scene.add(riak);
  const pusar = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1.2 + (i % 3) * .5 + i * .06, .05, 6, 30, PI * 1.2).rotateX(PI / 2).rotateY(i * 2.1).translate(0, .3 + i * .22, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0xbfe9ff, transparent: true, opacity: .6, depthWrite: false })); pusar.add(m); } pusar.visible = false; scene.add(pusar);

  /* ---------- isi arena ---------- */
  function pasangGelanggang(nama) { if (G?.id === nama) return; G?.lepas(); G = buatGelanggang(arena, nama); const W = G.W; R.muka(0, W.kayu ? (g, u) => kayu(g, u, ...W.kayu) : kayu); document.body.classList.add('arenaluas'); document.body.classList.toggle('malamstadion', !!W.malam); document.body.classList.toggle('saljustadion', !!W.salju); arena.suasana.gelap = W.malam ? .42 : 0; judulLayar(); try { localStorage.setItem(KUNCI, nama); } catch { /* abaikan */ } }
  const judulLayar = (teks = G.W.nama[0], ikon = G.W.ikon) => G.layar((k, w, h) => { k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '150px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; k.fillText(ikon, w / 2, h * .36); k.font = '800 74px ui-rounded,"Nunito","Trebuchet MS",sans-serif'; k.fillStyle = '#ffd23f'; k.fillText(teks, w / 2, h * .78); });
  const satu = a => a[Math.floor(random() * a.length)];
  const BANGUN = {
    menara(x, z, o) { for (const [a, b, n] of [[-.45, 0, 4], [.45, .1, 3]]) R.menara(x + a, z + b, n, { s: .86, ...o }); },
    piramida(x, z, o) { const s = .82; let bawah = [-1, 0, 1].map(i => R.menara(x + i * s * 1.02, z, 1, { s, lurus: 1, ...o })[0]); for (let b = 1; b < 3; b++) bawah = bawah.slice(1).map((q, i) => q && bawah[i] && R.tambah('kotak0', (q.p.x + bawah[i].p.x) / 2, z, { s, tumpu: q, ...o, dari: o.dari ? o.dari + b * 1.6 : 0 })); },
    dinding(x, z, o) { for (const i of [-1, 0, 1]) R.menara(x + i * .88, z, 2, { s: .86, lurus: 1, ...o }); },
    mobil(x, z, o) { for (const i of [-1, 0, 1]) R.tambah('mobil', x + i * 1.04, z + (random() - .5) * .16, { s: .9 + random() * .1, putar: PI / 2 * (random() < .5 ? 1 : -1) + (random() - .5) * .16, w: satu(WARNA_MOBIL), ...o }); },
    kerucut(x, z, o) { for (let i = 0; i < 6; i++) R.tambah('kerucut', x + (i % 3 - 1) * .8, z + (i > 2 ? .5 : -.5), o); },
    ban(x, z, o) { for (const i of [-.5, .5]) { let b = null; for (let k = 0; k < 4; k++) b = R.tambah('ban', x + i, z, { tumpu: b, ...o, dari: o.dari ? o.dari + k * .8 : 0 }) || b; } },
    tong(x, z, o) { for (const [a, b] of [[-.55, 0], [.15, -.45], [.2, .45]]) R.tambah('tong', x + a, z + b, { w: satu(['#2f9e8f', '#e0454f', '#f3b71d']), ...o }); }
  };
  // Isi tempat yang masih lengang dengan benda baru yang jatuh dari atas.
  function isiDunia(dalam, dari = 7, jauh = false) { const jenis = acak(['menara', 'piramida', 'dinding', 'mobil', 'kerucut', 'ban', 'tong', 'menara', 'piramida', 'mobil', 'dinding', 'menara']); [...LUAR, ...(dalam ? DALAM : []), ...(jauh ? JAUH : [])].forEach(([x, z], i) => { if (hypot(x - Q.x, z - Q.z) < 2.6) return; for (const o of [...R.semua]) if (hypot(o.p.x - x, o.p.z - z) < 1.9) { if (o.st === 0 && !o.gepeng && o.p.y > 1.1) return; R.buang(o); } BANGUN[jenis[i % jenis.length]](x, z, { dari, tunda: i * .07, ...(G.W.serpih ? { warna: G.W.serpih } : {}) }); }); }
  const letakItem = n => { const [a, b] = tegak() ? [3.7, 5.3] : [6.1, 4.4]; return Array.from({ length: n }, (_, i) => { const w = PI / 2 + PI / n + i * 2 * PI / n; return [a * cos(w), HZ + .2 - b * sin(w)]; }); };
  const bersihDalam = (a = 7.4, b = 6.2) => R.kosongkan(o => hypot(o.p.x / a, (o.p.z - HZ) / b) < 1);

  /* ---------- alur ronde ---------- */
  const bersihkan = nama => { tempat.batal(); pasangGelanggang(nama); R.kosongkan(); janji = []; semangat = dapat = 0; belajar = []; aksi = kode = misi = null; Object.assign(Q, { tuju: null, kunci: null, pantul: 0 }); Q.taruh(0, HZ + 2.2, PI / 2); isiDunia(true, 0, true); tempat.isiMobil(4); pasangLayar(null); tutupKode(); penunjuk.visible = false; jatuhMur = null; murEmas.visible = false; };
  // Tempat yang paling lama tidak dimainkan didahulukan, jadi dalam beberapa ronde semuanya kebagian.
  const pernah = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI_TEMPAT)); return Array.isArray(d) ? d.filter(x => Object.hasOwn(TEMPAT, x)) : []; } catch { return []; } }, catatTempat = n => { try { localStorage.setItem(KUNCI_TEMPAT, JSON.stringify([...pernah().filter(x => x !== n), n])); } catch { /* tetap bisa main */ } };
  function mulaiRonde(nama, w = Object.keys(WILAYAH)[ronde() % 3], pilihanAksi) {
    bersihkan(nama); wilayah = w; const W = WILAYAH[w], dulu = pernah(), dua = pilihanAksi || [...W.isi, ...(ronde() > 2 ? ['rute'] : [])].map((n, i) => [dulu.indexOf(n), i, n]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 2).map(a => a[2]);
    const lain = acak(['pola', 'pola', 'hitung', 'kata', 'inggris', 'menara']).filter(j => j !== akhirMisi); akhirMisi = lain[0]; urutan = ['bebas', lain[0], 'jurus', ...dua.map(n => '@' + n), 'tembok', 'jurus', 'selesai']; langkahKe = -1; keadaan = 'terbang'; sisa = tenang ? .8 : TERBANG; tampilSemangat(); isiKantong(); $('judul').textContent = G.W.nama[0]; pesan(`Hari ini kita ke ${W.nama[0]}!`, `Today we visit the ${W.nama[1]}!`); arena.tombol([]);
  }
  const TERBANG = 5; let akhirMisi = '';
  // Truk pulang dulu ke halaman bila sedang jauh, baru misinya dimulai.
  const diHalaman = () => abs(Q.x) < 12.5 && Q.z > -3.4 && Q.z < 14.5; function pulang(f) { if (diHalaman()) return f(); keadaan = 'jalan'; tampilSemangat(); pesan('Ayo kembali ke halaman!', 'Back to the yard!'); arena.kunciTombol(true); tempat.pergi(0, HZ + 3.4, f); }
  function lanjut() {
    const j = urutan[++langkahKe]; jam = 0; diam = 0; penunjuk.visible = false; misi = null; pasangLayar(null);
    if (j === 'bebas') { keadaan = 'bebas'; pesan('Geser jarimu di arena. Tabrak semuanya!', 'Slide your finger. Smash everything!'); tombolJalan(); }
    else if (j === 'jurus') pulang(siapJurus); else if (j === 'selesai') rayakan(); else if (j === 'tembok') pulang(mulaiTembok); else if (j[0] === '@') mulaiAksi(j.slice(1)); else pulang(() => mulaiMisi(j));
    tampilSemangat();
  }
  function siapJurus() { jam = diam = 0; keadaan = 'siapjurus'; semangat = 1; isiDunia(true); const baru = jurusTerbuka() < 5 && !kenalan && ronde() < 4; kenalan = true; const J = JURUS[jurusTerbuka() - 1]; if (baru) pesan(`Jurus baru: ${namaJurus(J, id)[0]}! Tekan tombolnya!`, `New power: ${namaJurus(J, id)[1]}! Press the button!`); else pesan('Penonton bersorak! Tekan tombol jurus!', 'The crowd is cheering! Press the power button!'); tombolJalan(); tampilSemangat(); }
  /* ---------- tantangan aksi dan Main Bebas ---------- */
  const tempat = buatAksi({ D, Q, R, arena, efek, nos, mobil, scene, layar: pasangLayar, isi: isiUbin, putaran: putaranUbin, nyala: i => [...layar.children].forEach((e, k) => e.classList.toggle('nyala', k === i)), kata: k => kataMisi(k), sebut, ulang: () => arena.ucapLagi(), tombol: d => arena.tombol([...d, ['🏟️', 'Ganti stadion', pilihan, 'kecil']]), panah: d => { penunjuk.visible = !!d; if (d) penunjuk.userData = { x: d[0], y: d[1] + min(1.6, d[3] || 1) + .5, z: d[2] }; }, api: k => { api = max(api, k); }, senang: k => { semangat = min(1, semangat + k); }, beres: beresAksi });
  function mulaiAksi(n, t) { keadaan = 'aksi'; Q.tuju = Q.kunci = null; catatTempat(n); judulLayar(TEMPAT[n].judul, TEMPAT[n].ikon); arena.kunciTombol(true); tempat.mulai(n, { t, daftar: acak(WILAYAH[wilayah].isi).slice(0, 3) }); }
  function beresAksi(T) { keadaan = 'jeda'; semangat = 1; Q.tuju = null; belajar.push({ jenis: T.jenis }); arena.kunciTombol(true); arena.rayakan(V(Q.x, 2, Q.z)); if (T.akhir) nanti(.3, () => kataMisi(T.akhir)); nanti(T.akhir ? 3.9 : 2.6, lanjut); }
  function mainBebas(nama = G.id) { bersihkan(nama); keadaan = 'bebasluas'; isiLagi = 14; Q.a = PI / 2; isiKantong(); tampilSemangat(); judulLayar('MAIN BEBAS', '🎉'); $('judul').textContent = 'Main Bebas'; pesan('Main bebas! Ketuk tempatnya, atau geser jarimu!', 'Free play! Tap a place, or slide your finger!'); arena.tombol([...Object.entries(TEMPAT).filter(([k]) => k !== 'rute').map(([k, t]) => [t.ikon, t.nama[0], () => kunjungi(k), 'tempat']), ['🏟️', 'Ganti stadion', pilihan, 'tempat keluar']]); }
  // Pergi ke satu tempat dan melewatinya, tanpa pertanyaan.
  function kunjungi(n, i) { if (!['bebas', 'bebasluas'].includes(keadaan) || tempat.sibuk() && tempat.dalamAksi() || Q.terbang) return false; const e = TEMPAT[n]; Q.tuju = Q.kunci = null; nada(440, .1); if (keadaan === 'bebasluas') pesan(`Ayo ke ${e.nama[0]}!`, `Let's go to ${e.nama[1]}!`); tempat.lewat(n, i ?? (n === 'cincin' ? Math.floor(random() * 3) : undefined), () => { skor(.3); if (keadaan === 'bebasluas') { arena.rayakan(V(Q.x, 2, Q.z)); sebut('Seru sekali!', 'So much fun!'); } }); return true; }
  let kenalan = false;
  function mulaiMisi(jenis, t) {
    bersihDalam(); misi = buatMisi(jenis, t); keadaan = 'misi'; ke = 0; meleset = 0; diam = 0; Q.kunci = Q.tuju = null; misi.macam.forEach((m, i) => R.muka(i + 1, m.gambar)); const letak = letakItem(misi.item.length); jam = 0; tampilSemangat(); if (hypot(Q.x, Q.z - HZ) > 2) Q.tuju = V(0, 0, HZ + .2);
    item = acak(misi.item).map((d, i) => { const [x, z] = letak[i], o = { ...d, x, z, hidup: true, isi: [] }, dasar = { item: o, dari: 9, tunda: .25 + i * .09 }; if (d.mobil) o.isi = [R.tambah('mobil', x, z, { ...dasar, s: 1.15, putar: random() * 6, w: WARNA_MOBIL[i % 6] })]; else o.isi = R.menara(x, z, d.tumpuk || 1, { ...dasar, slot: d.m + 1, s: d.tumpuk ? .95 : 1.3 * (d.besar || 1), lurus: 1, warna: misi.macam[d.m].serpih }); return o; });
    pasangLayar(misi.ubin, misi.satuan); kataMisi(misi.kata); judulLayar('MISI!', '🎯'); tombolJalan();
  }
  function mulaiTembok(t) {
    bersihDalam(12.9, 7.4); misi = buatTembok(t); keadaan = 'misi'; ke = 0; meleset = 0; Q.kunci = Q.tuju = null; tampilSemangat(); lompatKe({ x: 0, z: HZ + 4.4 }, hypot(Q.x, Q.z - HZ - 4.4) > 2 ? 2.2 : .6); misi.macam.forEach((m, i) => R.muka(i + 1, m.gambar)); const n = misi.urut.length, s = 1.32, L = s * 1.06; item = [];
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * L, z = HZ - 2.6, o = { m: misi.urut[i], i, x, z, hidup: true, tembok: true, isi: [] }, d = { item: o, dari: 10, tunda: i * .08, s }; const b = R.tambah('kotak0', x, z, d); const k = R.tambah('kotak' + (misi.urut[i] + 1), x, z, { ...d, tumpu: b, dari: 11.6, warna: misi.macam[misi.urut[i]].serpih }); const a = R.tambah('kotak0', x, z, { ...d, tumpu: k, dari: 13.2 }); o.isi = [b, k, a].filter(Boolean); item.push(o); }
    kataMisi(misi.kata); judulLayar('TEMBOK RAKSASA', '🧱'); hembus(90, 1.2, .3, 60); tombolJalan();
  }
  const benarkah = o => misi.jenis === 'tembok' ? o.i === misi.keliru : misi.cek(o, ke), PUJI = [['Remuk!', 'Smash!'], ['Hebat!', 'Great!'], ['Mantap!', 'Awesome!']];
  // Truk menyentuh benda misi. `sengaja` berarti anak memang menuju benda itu.
  function sentuhItem(o, sengaja) {
    if (!o.hidup || keadaan !== 'misi') return; if (benarkah(o)) {
      o.hidup = false; diam = 0; penunjuk.visible = false; Q.kunci = null; const F = V(cos(Q.a), 0, -sin(Q.a)).multiplyScalar(Q.v); brak(); arena.goncang(.6); lambat = .35; Q.v *= .72; Q.vx *= .72; Q.vz *= .72; Q.badan.vp -= .5; semangat = min(1, semangat + .2);
      if (misi.jenis === 'tembok') return runtuh(F);
      o.isi.forEach((b, i) => { b.item = null; if (o.mobil) { Q.tuju = V(b.p.x + F.x * .25, 0, b.p.z + F.z * .25); nanti(1.6, () => R.gepengkan(b)); efek.cebur(b.p, 8, .7, ['#cfd6de', '#ffd23f']); } else if (!i) R.pecah(b, F, 1.5); else { R.bangun(b, V(F.x * .12, 0, F.z * .12)); nanti(.35 + i * .22, () => R.pecah(b, V(b.v.x, 0, b.v.z), 1.2)); } });
      const [a, b] = misi.ucap(ke); isiUbin(misi.isi(ke)); nada([523, 587, 659, 784, 880][min(4, ke)], .3); if (misi.angka) arena.angka(misi.angka(ke)); ke++;
      if (ke < misi.langkah) { if (misi.lanjut) nanti(.5, () => kataMisi(misi.lanjut(ke))); else sebut(a || b, b || a); } else { if (!misi.lanjut && misi.jenis !== 'hitung') sebut(a || b, b || a); beres(); }
    } else { Q.pantul = .55; Q.v = -2.7; Q.vx = cos(Q.a) * Q.v; Q.vz = -sin(Q.a) * Q.v; Q.gas = 0; Q.vMiring -= .5; Q.tuju = Q.kunci = null; beban = 0; if (tekan) rehat = [...jariKini]; hentak(-1.6); nada(170, .13); nada(118, .24, .09); for (const b of o.isi) { R.goyang(b, .9); b.kena = .7; } arena.goncang(.25); if (sengaja) { meleset++; diam = 0; if (meleset > 1) { tunjuk(); if (misi.satuan) layar.classList.add('putaran'); } pesan(...(meleset > 1 ? ['Boing! Ikuti panahnya!', 'Boing! Follow the arrow!'] : ['Boing! Karet! Coba kotak lain!', 'Boing! Rubber! Try another box!'])); } }
  }
  const tunjuk = () => { const o = item.find(o => o.hidup && benarkah(o)); penunjuk.visible = !!o; if (o) penunjuk.userData = { x: o.x, z: o.z, y: max(...o.isi.map(b => b.tujuY + .5 * b.s)) + .9 }; };
  function beres() { keadaan = 'jeda'; tingkatMisi(misi.jenis).catat(!meleset); belajar.push(misi); semangat = 1; const m = misi; nanti(.7, () => { arena.rayakan(V(Q.x, 2, Q.z)); kataMisi(m.akhir); for (const o of item) if (o.hidup) for (const b of o.isi) { b.item = null; if (!o.mobil) nanti(random() * .5, () => R.pecah(b, V(0, 0, 0), .9)); } item = []; }); nanti(4.2, lanjut); }
  // Tembok runtuh menyebar dari kotak yang ditabrak.
  function runtuh(F) { const pusat = item[misi.keliru].x; for (const o of item) { o.hidup = false; const d = abs(o.x - pusat); for (const b of o.isi) nanti(.04 + d * .075, () => { b.item = null; const dekat = max(.35, 1 - d * .11), atas = b.tujuY > 2 ? 1.5 : 1; if (random() < .42 || !d && b === o.isi[0]) R.pecah(b, F, 1.7); else R.bangun(b, V(sign(o.x - pusat) * 1.6 * dekat + (random() - .5) * 2.4, .8 + random() * 2.4 * dekat, (random() < .22 ? 2.4 : -3.6 - random() * 2) * dekat * atas)); }); } arena.goncang(1); for (let i = 0; i < 4; i++) nanti(i * .16, brak); lambat = .2; jeda = .35; beres(); }
  /* ---------- jurus ---------- */
  function tombolJalan() {
    const boleh = keadaan === 'siapjurus'; arena.tombol([[label('⚡ Jurus!', 'Power!'), 'Jurus', bukaJurus, 'utama jurus' + (boleh ? ' siap' : '')], ['🏟️', 'Ganti stadion', pilihan, 'kecil']]); $('jawab').firstChild.disabled = !boleh;
  }
  function tutupKode() { kode = null; const e = $('soal'); e.hidden = true; e.className = ''; e.replaceChildren(); }
  function bukaJurus() {
    if (keadaan !== 'siapjurus') return; const n = jurusTerbuka(); Q.kunci = null; Q.tuju = V(0, 0, HZ + .3); keadaan = 'kode'; diam = 0; meleset = 0; nada(392, .2); nada(587, .3, .1);
    if (maunyaTebak(n)) return tebak(n); if (n === 1) return mulaiKode(JURUS[0]);
    pesan('Pilih jurusmu!', 'Pick your power!'); arena.tombol(JURUS.slice(0, n).map(j => [`<span class="ikon">${ikonJurus(j, id)}</span><span>${namaJurus(j, id)[0]}<br>${lambang(j.bentuk[0], 15)}</span>`, namaJurus(j, id)[0], () => mulaiKode(j), 'pilihjurus']));
  }
  const ubinKode = (k, isi) => { const e = $('soal'); e.hidden = false; e.className = 'kode' + (meleset > 1 ? ' putaran' : ''); e.replaceChildren(...k.urut.map((x, i) => { const s = document.createElement('span'); s.dataset.putaran = Math.floor(i / k.satuan) % 2; if (i < isi) s.innerHTML = k.benda[x].ubin; else s.className = 'kosong' + (i === isi ? ' kini' : ''); return s; })); };
  function mulaiKode(j) {
    kode = { ...buatKode(j), j }; kode.isi = kode.awal; ubinKode(kode, kode.isi); pesan(`${namaJurus(j, id)[0]}: ${j.ciri[0]}. Lanjutkan kodenya!`, `${namaJurus(j, id)[1]}: ${j.ciri[1]}. Continue the code!`); arena.tombol(kode.pilihan.map(i => [kode.benda[i].ubin, kode.benda[i].nama, () => jawabKode(i), 'jawaban kodejurus']));
  }
  function jawabKode(i) {
    const k = kode; if (!k || keadaan !== 'kode' || k.selesai) return; diam = 0; if (i !== k.urut[k.isi]) { meleset++; nada(196, .2); ubinKode(k, k.isi); if (meleset > 1) [...$('jawab').children][k.pilihan.indexOf(k.urut[k.isi])]?.classList.add('petunjuk'); pesan('Boing! Lihat urutannya lagi!', 'Boing! Look at the order again!'); return; }
    [...$('jawab').children].forEach(b => b.classList.remove('petunjuk')); const b = k.benda[i]; nada(b.nada, .3); sebut(b.nama, b.en); k.isi++; ubinKode(k, k.isi); hentak(1.4); api = .35; if (k.isi >= k.urut.length) { k.selesai = true; nanti(.55, () => keluarkan(k.j)); }
  }
  function tebak(n) { const k = kode = buatTebakan(n); ubinKode(k, k.urut.length); pesan('Jurus apa yang polanya seperti ini?', 'Which power has this pattern?'); arena.tombol(k.pilihan.map(({ j, bentuk }, i) => [`<span class="ikon">${ikonJurus(j, id)}</span><span>${namaJurus(j, id)[0]}<br>${lambang(bentuk, 17)}</span>`, namaJurus(j, id)[0], () => { if (k.selesai) return; diam = 0; if (i !== k.benar) { meleset++; nada(196, .2); ubinKode(k, k.urut.length); pesan('Boing! Cari yang sama dan yang beda!', 'Boing! Look for same and different!'); if (meleset > 1) $('jawab').children[k.benar].classList.add('petunjuk'); return; } k.selesai = true; nada(659, .3); nada(880, .4, .12); nanti(.5, () => keluarkan(j)); }, 'pilihjurus'])); }
  // Kelompok benda terdekat yang masih utuh, dari yang paling ramai.
  function gugus(n) { const utuh = R.semua.filter(o => !o.item && !o.gepeng && !o.lajur && o.p.y > -1 && abs(o.p.x) < HX + 1 && o.p.z > HA - 1 && o.p.z < HB + 1), T = []; for (let i = 0; i < n && utuh.length; i++) { let b = null, s = -1; for (const o of utuh) { let k = 0; for (const q of utuh) if (abs(q.p.x - o.p.x) + abs(q.p.z - o.p.z) < 2.4) k++; const a = T.at(-1) || Q; k -= hypot(o.p.x - a.x, o.p.z - a.z) * .35; if (k > s || !b) { s = k; b = o; } } T.push({ x: b.p.x, z: b.p.z }); for (let k = utuh.length - 1; k >= 0; k--) if (hypot(utuh[k].p.x - b.p.x, utuh[k].p.z - b.p.z) < 3) utuh.splice(k, 1); } return T.length ? T : [{ x: 0, z: HZ }]; }
  const jepit = p => ({ x: max(-HX, min(HX, p.x)), z: max(HA, min(HB, p.z)) });
  function keluarkan(j) {
    catatJurus(!meleset); tutupKode(); keadaan = 'jurus'; aksi = { j, t: 0, tuju: gugus(j.id === 'gempa' ? 1 : j.id === 'khas' ? 6 : 4).map(jepit), i: 0, hop: 0 }; arena.tombol([]); pesan(`${namaJurus(j, id)[0]}!`, `${namaJurus(j, id)[1]}!`); hembus(420, .8, .3, 2400, 'bandpass'); nos.letup(); Q.vx = Q.vz = Q.v = 0; semangat = 1;
  }
  const lontar = (x, z, r, kuat, hancur) => { for (const o of [...R.semua]) { if (o.item || o.lajur) continue; const dx = o.p.x - x, dz = o.p.z - z, d = hypot(dx, dz); if (d > r || o.lempar === aksi) continue; o.lempar = aksi; if (o.jenis === 'mobil') { R.gepengkan(o); continue; } const F = V(dx / (d || 1) * kuat, 2.4 + random() * 2.6, dz / (d || 1) * kuat); if (o.jenis.startsWith('kotak') && d < hancur) R.pecah(o, F, 1.6); else R.bangun(o, F); } };
  function lompatKe(p, tinggi, arah) { const T = 2 * Math.sqrt(2 * tinggi / GRAV); Q.vx = (p.x - Q.x) / T; Q.vz = (p.z - Q.z) / T; Q.lompat(GRAV * T / 2, arah ?? (hypot(Q.vx, Q.vz) > .4 ? Math.atan2(-Q.vz, Q.vx) : Q.a)); nada(200, .14); nada(320, .2, .08); hembus(700, .4, .22, 1900); return T; }
  function mendarat(besar) { arena.goncang(besar ? 1 : .7); brak(); nada(46, .4); gelombang = { x: Q.x, z: Q.z, r: .4, maks: besar ? 10 : 4.6 }; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; efek.asap(V(Q.x, tanah(Q.x, Q.z) + .1, Q.z), V(cos(a) * 4, .5, sin(a) * 4), .8, G.W.debu, .9, .5); } }
  function jurusMaju(dt) {
    const A = aksi, j = A.j.id; A.t += dt; const target = A.tuju[A.i];
    if (j === 'gempa' || j === 'roket') { if (!A.hop) { A.hop = 1; lompatKe(target, j === 'gempa' ? 4.2 : 3); } else if (!Q.terbang && A.hop === 1) { A.hop = 2; A.tunggu = j === 'gempa' ? 1.5 : .4; mendarat(j === 'gempa'); } else if (A.hop === 2 && (A.tunggu -= dt) <= 0) { if (++A.i < A.tuju.length) A.hop = 0; else tamat(); } if (j === 'roket' && Q.terbang) api = .2; }
    else { const topan = j === 'topan', laju = topan ? 6 : 9, dx = target.x - Q.x, dz = target.z - Q.z, d = hypot(dx, dz) || 1, k = 1 - exp(-dt * 4); Q.vx += (dx / d * laju - Q.vx) * k; Q.vz += (dz / d * laju - Q.vz) * k; if (topan) { Q.a += dt * (tenang ? 4 : 15); Q.v = 3; lontar(Q.x, Q.z, 3.8, 7, 2.4); } else { Q.a += dekatSudut(Q.a, Math.atan2(-Q.vz, Q.vx)) * (1 - exp(-dt * 7)); Q.v = hypot(Q.vx, Q.vz); lontar(Q.x, Q.z, 3.4, 8, 2.7); api = .2; } if (d < .8 || A.t > (A.i + 1) * 2.4) if (++A.i >= A.tuju.length) tamat(); }
  }
  function tamat() { aksi = null; Q.vx *= .4; Q.vz *= .4; semangat = 0; keadaan = 'jeda'; Q.tuju = null; sebut('Luar biasa!', 'Amazing!'); arena.sembur(V(Q.x, 2, Q.z), 40, ['#ffd23f', '#e0454f', '#3a86d8', '#46a552'], 1); tombolJalan(); nanti(1.9, lanjut); tampilSemangat(); }

  /* ---------- perayaan dan mur emas ---------- */
  const murEmas = new THREE.Mesh((() => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](cos(a) * .62, sin(a) * .62); } s.closePath(); const l = new THREE.Path(); l.absarc(0, 0, .3, 0, 2 * PI, true); s.holes.push(l); return new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, -.15); })(), S(0xffc021, .2, { metalness: .85, emissive: 0xb86a00, emissiveIntensity: .35 })); murEmas.castShadow = true; murEmas.visible = false; scene.add(murEmas); let jatuhMur = null;
  function rayakan() {
    keadaan = 'rayakan'; judulLayar('JUARA!', '🏆'); bersihDalam(5.5, 4.5); Q.tuju = Q.kunci = null; const letak = [[-1.08, -1.12], [0, -1.16], [1.08, -1.12], [-1.08, 1.12], [0, 1.16], [1.08, 1.12]]; let alas = letak.map(([x, z], i) => R.tambah('mobil', x, z + HZ, { s: 1.05, putar: (i % 2 ? 1 : -1) * PI / 2 + (random() - .5) * .1, dari: 8, tunda: i * .1, w: WARNA_MOBIL[i] })).filter(Boolean);
    if (hypot(Q.x, Q.z - HZ) < 3.6) lompatKe({ x: Q.x < 0 ? -3.9 : 3.9, z: HZ + .6 }, 1.3);
    nanti(1.7, () => { aksi = { j: { id: 'naik' } }; lompatKe({ x: 0, z: HZ }, 3.2, -.95); }); pesan('Kamu juara stadion!', 'You are the stadium champion!');
    for (let i = 0; i < (tenang ? 1 : 7); i++) nanti(3.1 + i * .45, () => { const p = V((random() - .5) * 13, 4 + random() * 3, HZ - 2 - random() * 5); arena.sembur(p, 26, [['#ffd23f', '#fffaf0'], ['#e0454f', '#ffb3c7'], ['#3a86d8', '#8fd8ff'], ['#46a552', '#d8ff9a']][i % 4], 1.5); hembus(1600, .5, .16, 200); nada(90, .2); });
    nanti(3.7, () => { jatuhMur = { t: 0 }; murEmas.visible = true; nada(784, .3); nada(988, .3, .15); nada(1175, .5, .3); });
    nanti(5.7, () => { selesaiRonde(); isiKantong(); kantong.animate?.([{ transform: 'scale(1.6)' }, { transform: 'none' }], 500); keadaan = 'selesai'; tampilSemangat(); const n = mur(); pesan('Kamu dapat satu mur emas!', 'You got a golden nut!', { sId: `Kamu dapat satu mur emas! Sekarang kamu punya ${KATA[n] || n}.`, sEn: `You got a golden nut! Now you have ${WORD[n] || n}.` }); const J = jurusTerbuka() > min(4, ronde()) ? JURUS[jurusTerbuka() - 1] : null; if (J) nanti(5, () => keadaan === 'selesai' && pesan(`Jurus baru menunggu: ${namaJurus(J, id)[0]}!`, `A new power is waiting: ${namaJurus(J, id)[1]}!`)); kenalan = false;
      arena.tombol([[label('Lagi! 🔁', 'Again!'), 'Main lagi', () => mulaiRonde(G.id), 'utama'], [label('🎉 Main Bebas', 'Free play'), 'Main bebas', () => mainBebas()], [label('🎨 Hias truk', 'Paint'), 'Hias truk', () => { location.href = 'main3d.html?main=bengkel'; }], [label('🏟️ Stadion', 'Stadiums'), 'Ganti stadion', pilihan]]); });
  }
  function pilihan() {
    tempat.batal(); keadaan = 'pilih'; janji = []; aksi = misi = null; tutupKode(); pasangLayar(null); jatuhMur = null; murEmas.visible = false; penunjuk.visible = false; Q.tuju = Q.kunci = null; lambat = 1; mesin.diam(); tampilSemangat(); isiKantong(); judulLayar(); $('judul').textContent = 'Stadion Remuk'; if (!R.semua.length) { isiDunia(true, 0, true); tempat.isiMobil(4); } pesan('Pilih stadionnya!', 'Pick a stadium!');
    arena.tombol([...Object.entries(SUASANA).map(([k, w]) => [`<span class="ikon">${w.ikon}</span><span class="nama">${label(...w.nama)}</span>`, w.nama[0], () => mulaiRonde(k), 'keping stadion']), [`<span class="ikon">🎉</span><span class="nama">${label('Main Bebas', 'Free play')}</span>`, 'Main bebas', () => mainBebas(), 'keping stadion bebas'], ['🎨', 'Hias truk', () => { location.href = 'main3d.html?main=bengkel'; }, 'keping stadion hias']]);
  }

  /* ---------- kemudi ---------- */
  const sinar = new THREE.Raycaster(), jari = new THREE.Vector2(), bidang = new THREE.Plane(V(0, 1, 0), 0), kena = V(0, 0, 0); let tekan = false, api = 0;
  // jariJam: lama jari menekan. jariJauh: sejauh apa jari bergeser di layar. rehat: sesudah memantul dari kotak, jari perlu digeser dulu supaya truk tidak menabrak terus.
  let jariJam = 0, jariJauh = 0, jariAwal = [0, 0], rehat = null, ketuk = null, jalur = null, lawan = 0, rute = null, cekRute = 0, memutar = false, lajuJari = LAJU, bidik = null;
  const LUWES = ['cincin', 'naga', 'cuci', 'rute'], bolehKemudi = () => !aksi && (['bebas', 'misi', 'siapjurus', 'jeda', 'bebasluas'].includes(keadaan) && !tempat.sibuk() || keadaan === 'aksi' && !!tempat.tantangan()?.tunggu && LUWES.includes(tempat.tantangan().jenis));
  const jepitArena = (x, z) => [max(-A.batas[0] + .6, min(A.batas[0] - .6, x)), max(A.tengah - A.batas[1] + .6, min(A.tengah + A.batas[1] - .6, z))], keTanah = () => { kamera.updateMatrixWorld(); sinar.setFromCamera(jari, kamera); return !!sinar.ray.intersectPlane(bidang, kena); };
  function arahkan(e, awal) {
    const r = kanvas.getBoundingClientRect(); jari.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (awal) { jariAwal = [e.clientX, e.clientY]; jariJam = jariJauh = 0; ketuk = rehat = usaiDi = null; } jariJauh = max(jariJauh, hypot(e.clientX - jariAwal[0], e.clientY - jariAwal[1])); if (rehat && hypot(e.clientX - rehat[0], e.clientY - rehat[1]) > 18) rehat = null; jariKini = [e.clientX, e.clientY]; if (!keTanah()) return;
    if (keadaan === 'aksi' && tempat.sentuh(sinar.ray, kena.x, kena.z, awal)) { ketuk = 'jawab'; return; }
    // Ketukan singkat pada satu tempat mengantar truk ke sana. Jari yang ditahan atau digeser selalu berarti mengemudi.
    if (awal && ['bebas', 'bebasluas'].includes(keadaan)) { ketuk = tempat.tempatDi(sinar.ray, kena.x, kena.z); if (tempat.sibuk() && !tempat.dalamAksi() && !Q.terbang) tempat.batal(); }
    if (!bolehKemudi() || rehat) return; const [tx, tz] = jepitArena(kena.x, kena.z); if (!Q.tuju || Q.kunci || hypot(Q.tuju.x - tx, Q.tuju.z - tz) > .2) Q.tuju = V(tx, 0, tz); Q.kunci = null; diam = min(diam, 6);
    // Ketukan pada benda misi langsung menuju benda itu.
    if (keadaan === 'misi') { let b = null, jarak = 1.05; for (const o of item) if (o.hidup) for (const k of o.isi) { const d = sinar.ray.distanceToPoint(k.p) / k.s; if (d < jarak) { jarak = d; b = o; } } if (b) { Q.kunci = b; Q.tuju.set(b.x, 0, b.z); } } if (awal) nada(330, .05);
  }
  let jariKini = [0, 0], corong = null, mundurJari = false, usaiDi = null, buntu = 0, tunjukJam = 0, tunjukLalu = null;
  // Jari diangkat: ketukan singkat berarti "pergi ke sana", sedangkan sesudah menyetir truk mengerem dan berhenti.
  function lepasJari() {
    if (!tekan) return; tekan = false; const singkat = jariJam < .55 && jariJauh < 18; if (singkat && Array.isArray(ketuk) && ['bebas', 'bebasluas'].includes(keadaan) && !tempat.sibuk() && kunjungi(...ketuk)) return;
    if (!Q.tuju || Q.kunci || !bolehKemudi()) return; Q.tuju = singkat ? V(...(([x, z]) => [x, 0, z])(lapangTerdekat(Q.tuju.x, Q.tuju.z))) : null;
  }
  // Setiap bingkai selama jari menempel: titik di bawah jari dihitung ulang, sebab kameranya ikut berjalan.
  function pandu(dt) {
    if (panah.size) { const x = panah.has('ArrowRight') - panah.has('ArrowLeft'), z = panah.has('ArrowDown') - panah.has('ArrowUp'); if (!x && !z) return false; kena.set(Q.x + x * 4.6 / hypot(x, z), 0, Q.z + z * 4.6 / hypot(x, z)); if (tempat.sibuk() && !tempat.dalamAksi() && ['bebas', 'bebasluas'].includes(keadaan) && !jalur) tempat.batal(); } else if (!tekan) { jalur = null; return false; } else { jariJam += dt; if (ketuk === 'jawab' || !keTanah()) return false; }
    // Truk sedang meluncur di satu jalur, lalu jari menunjuk ke arah lain: jari yang menang.
    if (jalur) { if (!tempat.sibuk()) { jalur = null; usaiDi = [...jariKini]; } else if (jalur.jari) { if (hypot(jariKini[0] - jalur.jari[0], jariKini[1] - jalur.jari[1]) > 36 && !tempat.dalamAksi() && !Q.terbang) { tempat.batal(); jalur = null; } else return false; } else { const u = (kena.x - Q.x) * jalur[4] + (kena.z - Q.z) * jalur[5], d = hypot(kena.x - Q.x, kena.z - Q.z); lawan = u < d * .35 && d > 1 ? lawan + dt : 0; if (lawan > .18 && !tempat.dalamAksi() && !Q.terbang && keadaan !== 'aksi') { tempat.batal(); jalur = null; } else return false; } }
    if (!bolehKemudi() || Q.kunci || rehat || Q.pantul) return false; const [x, z] = jepitArena(kena.x, kena.z); (Q.tuju ||= V(0, 0, 0)).set(x, 0, z); diam = min(diam, 6);
    // Jari yang sebentar saja menetap di satu jalur, misalnya lingkaran api, membawa truk masuk ke jalur itu.
    const bebas = ['bebas', 'bebasluas'].includes(keadaan), uji = keadaan === 'aksi' && tempat.tantangan()?.jenis === 'cincin', m = bebas || uji ? jalurDi(Q.x, Q.z, x, z, Q.a) : null; if (usaiDi && hypot(jariKini[0] - usaiDi[0], jariKini[1] - usaiDi[1]) > 36) usaiDi = null; corong = m && (bebas ? !usaiDi : m.m[0] === 'cincin') ? m : null; tunjukJam = corong && corong.m === tunjukLalu ? tunjukJam + dt : 0; tunjukLalu = corong?.m;
    if (corong?.siap && tunjukJam > .22 && !Q.terbang) { const [n, i] = corong.m; if (bebas ? kunjungi(n, i) : tempat.jawab(i)) { if (bebas) jalur = corong.m; lawan = 0; corong = null; Q.tuju = null; return false; } }
    return true;
  }
  // Menyetir langsung ke arah jari. Bangunan diputari hanya bila jalannya dekat, selain itu truk berhenti di depannya.
  // Di celah bawah lingkaran api truk keluar lewat samping: sisi yang ditunjuk jari, atau yang terdekat bila jari menunjuk lurus ke landaian.
  let sisi = 0;
  function setirJari(dt, licin) {
    const { x: tx, z: tz } = Q.tuju, d = hypot(tx - Q.x, tz - Q.z); let ax = tx, az = tz, jauh = d; const pintu = keluarLorong(Q.x, Q.z, tx, tz), garis = pintu ? null : garisJari(Q.x, Q.z, tx, tz);
    const serasi = corong && ((corong.x - Q.x) * (tx - Q.x) + (corong.z - Q.z) * (tz - Q.z)) / (hypot(corong.x - Q.x, corong.z - Q.z) * d || 1); if (corong && tunjukJam > .15 && (serasi > .93 || corong.siap || garis && !garis[0])) { [ax, az] = [corong.x, corong.z]; jauh = max(2.4, hypot(ax - Q.x, az - Q.z)); rute = null; } else if (pintu) { [ax, az] = pintu; jauh = max(d, 2); rute = null; } else if (garis[0]) { rute = null; memutar = false; sisi = 0; }
    else if (diCelah(Q.x, Q.z, sisi ? .8 : 0) && !(abs(tx - Q.x) < 1 && diCelah(tx, tz, 1))) { const u = tx - Q.x, [kiri, , kanan] = A.cincin.x; if (!sisi || u * sisi < -1.5) sisi = abs(u) > 1 ? sign(u) : Q.x < (kiri + kanan) / 2 ? -1 : 1; [ax, az] = [sisi < 0 ? kiri - 3.8 : kanan + 3.8, A.cincin.z]; jauh = max(2.4, abs(ax - Q.x)); rute = null; memutar = true; }
    else { if ((cekRute -= dt) <= 0 || !rute) { cekRute = .3; rute = cariJalan(Q.x, Q.z, ...lapangTerdekat(tx, tz)); } while (rute.length > 1 && hypot(rute[0][0] - Q.x, rute[0][1] - Q.z) < 1.1) rute.shift(); let l = 0, px = Q.x, pz = Q.z; for (const [x, z] of rute) { l += hypot(x - px, z - pz); px = x; pz = z; } { const [rx, rz] = rute[0], u = ((rx - Q.x) * (tx - Q.x) + (rz - Q.z) * (tz - Q.z)) / (hypot(rx - Q.x, rz - Q.z) * d || 1); memutar = tertutup(Q.x, Q.z, .55, true) || l < d + (memutar ? 4.5 : 3.4) && u > (memutar ? .1 : .3); } if (memutar) { [ax, az] = rute[0]; jauh = l; } else { [, ax, az] = garis; jauh = hypot(ax - Q.x, az - Q.z); } }
    // Jari menetap di sebuah tempat, tetapi bangunannya menghalangi: truk diantar ke pintunya, sama seperti bila tempat itu diketuk.
    buntu = !corong && !pintu && !garis[0] && !memutar && jauh < .8 && tekan ? buntu + dt : 0; if (buntu > .5 && !usaiDi && ['bebas', 'bebasluas'].includes(keadaan)) { buntu = 0; const p = tempat.tempatDi(sinar.ray, kena.x, kena.z); if (p && kunjungi(...p)) { jalur = { jari: [...jariKini] }; return; } }
    // Moncongnya terhalang dan jari ada di belakang: truk mundur dulu sampai cukup lega untuk berputar.
    { const hx = cos(Q.a), hz = -sin(Q.a), u = ((tx - Q.x) * hx + (tz - Q.z) * hz) / (d || 1); mundurJari = u < (mundurJari ? .1 : -.35) && d > 1 && !garisJari(Q.x, Q.z, Q.x + hx * (mundurJari ? 2.6 : 1.5), Q.z + hz * (mundurJari ? 2.6 : 1.5))[0] && garisJari(Q.x, Q.z, Q.x - hx * 1.4, Q.z - hz * 1.4)[0]; if (mundurJari) { bidik = [tx, tz]; Q.poros = false; Q.belok *= exp(-dt * 6); Q.tarik(dt, -2.6, licin, 1); return; } }
    const maks = keadaan === 'misi' ? LAJU : diHalaman() ? LAJU + .5 : 6.3; lajuJari += (maks - lajuJari) * (1 - exp(-dt * 2)); const laju = min(lajuJari, 2.5 * max(0, jauh - .5)); bidik = [ax, az]; if (laju < .1) { Q.genggam = licin; Q.lepas(dt); } else Q.kemudi(dt, ax - Q.x, az - Q.z, laju, false, licin, true);
  }
  kanvas.addEventListener('pointerdown', e => { tekan = true; try { kanvas.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } arahkan(e, true); }); kanvas.addEventListener('pointermove', e => { if (tekan) arahkan(e); }); for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, lepasJari);
  const panah = new Set(); addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { panah.add(e.key); e.preventDefault(); } }); addEventListener('keyup', e => { if (panah.delete(e.key) && !panah.size && !Q.kunci) Q.tuju = null; }); addEventListener('blur', () => { if (panah.size) Q.tuju = null; panah.clear(); });
  // Saat menuju satu benda, truk memutari kotak lain yang berdiri di jalurnya.
  function hindari(K, dx, dz) {
    if (!K || K.tembok) return [dx, dz]; const d = hypot(dx, dz), ux = dx / d, uz = dz / d; let b = null, dekat = d - .8;
    for (const o of item) if (o !== K && o.hidup) { const ox = o.x - Q.x, oz = o.z - Q.z, u = ox * ux + oz * uz, w = ox * -uz + oz * ux; if (u > -.4 && u < dekat && abs(w) < 1.9) { dekat = u; b = { ox, oz, w }; } }
    if (!b) return [dx, dz]; const s = b.w > 0 ? -1 : 1; return [b.ox - uz * s * 2.3, b.oz + ux * s * 2.3];
  }
  let lurus = null, beban = 0;
  // Laju yang hilang karena tabrakan dibayar dalam sekejap yang halus, bukan dalam satu bingkai.
  function seretLaju(dt) { if (beban < .002) { beban = 0; return; } const k = beban * (1 - exp(-dt * 13)), f = exp(-k); beban -= k; for (const n of ['v', 'vx', 'vz']) Q[n] *= f; }
  function gerakTruk(dt) {
    if (dt <= 0) return; Q.pantul = max(0, Q.pantul - dt); bidik = null; const dipandu = pandu(dt); seretLaju(dt); const licin = Q.pantul ? 2 : G.W.licin; Q.bebas = !!aksi; if (tempat.sibuk() && !(Q.tuju && bolehKemudi())) { tempat.kemudi(dt, licin); Q.maju(dt); tahanJatuh(tahanDinding(Q), dt); return; }
    if (aksi) { Q.gas = 0; Q.belok *= exp(-dt * 4); }
    else if (Q.tuju && !Q.pantul && !Q.terbang && (bolehKemudi() || keadaan === 'kode')) {
      const K = Q.kunci;
      // Ke tembok, truk melengkung dulu supaya datang dari depan. Begitu dekat, ia langsung menuju kotaknya agar tidak berputar-putar.
      if (K?.tembok) { if (Q.z < 1.3 || abs(Q.x - K.x) < .4) lurus = K; } else lurus = null;
      const serong = K?.tembok && lurus !== K ? min(3.6, max(0, abs(Q.x - K.x) - .2) * 3.2) : 0, [dx, dz] = hindari(K, Q.tuju.x - Q.x, Q.tuju.z + serong - Q.z);
      let d; if (dipandu && !K) { tujuLama = null; setirJari(dt, licin); } else if (K) { const pintu = keluarLorong(Q.x, Q.z, Q.tuju.x, Q.tuju.z); d = pintu ? Q.kemudi(dt, pintu[0] - Q.x, pintu[1] - Q.z, LAJU, false, licin, true) : Q.kemudi(dt, dx, dz, LAJU, false, licin, true); } else { if (Q.tuju !== tujuLama) { tujuLama = Q.tuju; jalan = cariJalan(Q.x, Q.z, Q.tuju.x, Q.tuju.z); } while (jalan.length > 1 && hypot(jalan[0][0] - Q.x, jalan[0][1] - Q.z) < 1.7) jalan.shift(); const akhir = jalan.length < 2, [px, pz] = jalan[0]; d = Q.kemudi(dt, px - Q.x, pz - Q.z, keadaan === 'kode' ? 2.4 : keadaan === 'misi' ? LAJU : keJalan(Q.x, Q.z) < 1.8 && !diHalaman() ? 7.2 : LAJU + .5, akhir, licin, true); bidik = [px, pz]; if (akhir && d < .4 && !tekan) Q.tuju = null; }
    } else { Q.genggam = licin; Q.lepas(dt); }
    Q.maju(dt); if (misi?.jenis === 'tembok' && keadaan === 'misi' && !Q.terbang && Q.z < HZ - 1.5) { Q.z = HZ - 1.5; Q.vz = max(0, Q.vz); } tahanJatuh(tahanDinding(Q), dt);
  }
  // Dinding menahan truk yang berat: ia berhenti, bukan memantul seperti bola. Lalu akibat mendarat.
  function tahanJatuh(kena, dt) {
    if (kena) { const f = Q.vx * cos(Q.a) - Q.vz * sin(Q.a), keras = abs(Q.v) - abs(f); if (Q.v > 0) Q.v = min(Q.v, max(0, f) + .7); if (keras > 1.8 && bunyi <= 0) { bunyi = .3; hembus(260, .3, .2, 70); nada(48, .22); arena.goncang(.12 + keras * .05); Q.badan.vp -= .4; } } tempat.sesudah(dt);
    if (Q.jatuh) { const keras = Q.jatuh; Q.jatuh = 0; if (keras > .9) { arena.goncang(min(.55, keras * .1)); if (keras > 1.6) { nada(46, .3); hembus(180, .3, min(.3, keras * .06), 60); } if (!tenang) for (const r of Q.roda) for (let i = 0; i < min(5, keras * 1.6); i++) efek.asap(V(r.x, r.g + .1, r.z), V((random() - .5) * 2.4, .3, (random() - .5) * 2.4), .5, G.W.debu, .8, .4); } if (aksi?.j.id === 'naik') { aksi = null; Q.vx = Q.vz = Q.v = 0; brak(); arena.goncang(.6); } }
  }
  const HITBOX = { p: 1, l: .72, t: 1.15 }; let bunyi = 0;
  function tabrakan() {
    if (['terbang', 'pilih', 'selesai'].includes(keadaan)) { R.truk = null; return; } const T = { ...HITBOX, x: Q.x, y: Q.y, z: Q.z, a: Q.a };
    R.truk = { x: Q.x, y: Q.y, z: Q.z, c: cos(Q.a), s: sin(Q.a), vx: Q.vx, vy: Q.vy, vz: Q.vz, va: Q.va }; if (keadaan === 'rayakan') return;
    // Yang sedang dituju anak diperiksa lebih dulu, lalu yang paling dekat dengan moncong truk.
    const kenaItem = []; R.tabrak(T, (o, u, w) => { if (o.st !== 3) kenaItem.push([o, abs(w) + (o.item === Q.kunci ? -5 : 0)]);
    }); if (kenaItem.length) { kenaItem.sort((a, b) => a[1] - b[1]); const o = kenaItem[0][0].item; if (Q.kunci && Q.kunci !== o) { if (!o.tembok) { const x = Q.x - o.x, z = Q.z - o.z, d = hypot(x, z) || 1; Q.x += x / d * .06; Q.z += z / d * .06; if (!kenaItem[0][0].goyang) R.goyang(kenaItem[0][0], .5); } return; } const sengaja = Q.kunci === o || !!Q.tuju && hypot(Q.tuju.x - o.x, Q.tuju.z - o.z) < 1.5; sentuhItem(o, sengaja); }
  }
  // Kotak yang tertabrak keras pecah menjadi papan, yang tersenggol pelan hanya terdorong. Setiap tabrakan memakan sedikit laju truk.
  R.saatTruk = (o, keras) => {
    if (o.jenis.startsWith('kotak')) { if (keras < (o.p.y > Q.y + .85 ? 4 : 2)) { if (keras > .8 && jam - (o.bunyi || -9) > .3) { o.bunyi = jam; nada(120 + random() * 50, .08); } return; } R.pecah(o, V(Q.vx * .85, 0, Q.vz * .85), .8 + keras * .08); skor(.03); if (!aksi) { beban = min(.7, beban + .046); Q.badan.vp -= .09; } if (bunyi <= 0) { bunyi = .06; hembus(1500 + random() * 900, .26, .24, 220); nada(84 + random() * 40, .13); } arena.goncang(.13); }
    else if (keras > .7 && jam - (o.bunyi || -9) > .4) { o.bunyi = jam; if (!o.dihitung) { o.dihitung = 1; skor(.02); } if (bunyi <= 0) { bunyi = .07; nada(200 + random() * 160, .08); hembus(700, .12, .14, 260); } }
  };
  // Mobil mulai remuk di bawah roda: bunyi logam, kaca berhamburan, laju truk tertahan, dan mobilnya sedikit terseret.
  R.saatInjak = o => { skor(.07); brak(); hembus(3200, .3, .12, 900); arena.goncang(.2); if (!aksi) beban = min(.7, beban + .15); o.v.x += Q.vx * .3; o.v.z += Q.vz * .3; o.w.y += (random() - .5) * .8; if (!tenang) for (let i = 0; i < 9; i++) efek.gumpal(V(o.p.x + (random() - .5) * .9, o.p.y + .2, o.p.z + (random() - .5) * .9), V((random() - .5) * 3 + Q.vx * .3, 1 + random() * 1.8, (random() - .5) * 3 + Q.vz * .3), ['#cfe9f5', '#dfe6ec', '#8a93a5'][i % 3], .035); };
  const skor = n => { if (['bebas', 'misi', 'bebasluas'].includes(keadaan)) semangat = min(1, semangat + n); };

  /* ---------- gerak setiap bingkai ---------- */
  const incarHalus = V(0, 1.4, -1.5), arahHalus = V(0, .5, 1); let sorakan = .3, pelan = 1, tampilLama = -1, seret = 0, adegan = '';
  const langkah = arena.jalankan((dtAsli, t) => {
    if (jeda > 0) jeda -= dtAsli; else lambat += (1 - lambat) * (1 - exp(-dtAsli * 5)); pelan += (tempat.lambat() - pelan) * (1 - exp(-dtAsli * 9)); const dt = dtAsli * (keadaan === 'kode' && !Q.tuju ? .25 : lambat * pelan); jam += dtAsli; bunyi -= dtAsli; api = max(0, api - dt);
    for (const J of [...janji]) if ((J[0] -= dtAsli) <= 0) { const i = janji.indexOf(J); if (i >= 0) { janji.splice(i, 1); J[1](); } }
    if (keadaan === 'terbang' && (sisa -= dtAsli) <= 0) lanjut(); else if (keadaan === 'bebas' && (jam > 15 || semangat > .75 && jam > 6) && !tempat.sibuk() && !Q.terbang) { lanjut(); } else if (keadaan === 'bebasluas' && (isiLagi -= dtAsli) < 0) { isiLagi = 12; if (R.semua.length < 70) isiDunia(true, 7, true); if (semangat >= 1) { semangat = 0; arena.rayakan(V(Q.x, 2, Q.z)); } } if (keadaan === 'bebasluas') D.huruf.tulis = true;
    if (['misi', 'siapjurus', 'kode'].includes(keadaan)) { const lalu = diam; diam += dtAsli; if (keadaan === 'misi') { if (lalu < 11 && diam >= 11) kataMisi(misi.lanjut && ke ? misi.lanjut(ke) : misi.kata); if (lalu < 19 && diam >= 19) { tunjuk(); if (misi.satuan) layar.classList.add('putaran'); meleset = max(1, meleset); } if (diam > 32) diam = 5; } else if (diam > 11) { diam = 0; if (keadaan === 'siapjurus') pesan('Tekan tombol jurus!', 'Press the power button!'); else arena.ucapLagi(); } }
    if (aksi && aksi.j.id !== 'naik') jurusMaju(dt); if (G) { tempat.langkah(dt, dtAsli); gerakTruk(dt); tabrakan(); }
    if (gelombang) { gelombang.r += dt * 10; lontar(gelombang.x, gelombang.z, gelombang.r, 5.5, gelombang.maks * .6); riak.visible = true; riak.position.set(gelombang.x, tanah(gelombang.x, gelombang.z) + .15, gelombang.z); riak.scale.set(gelombang.r, 1, gelombang.r); riak.material.opacity = max(0, 1 - gelombang.r / gelombang.maks); if (gelombang.r > gelombang.maks) { gelombang = null; riak.visible = false; } }
    R.maju(dt); D.maju(dt, t, Q); G?.maju(dt, t, lihat.incar.x, lihat.incar.z);
    // Kerangka mengikuti keempat pegas, roda naik turun sendiri-sendiri, dan roda depan belakang ikut membelok.
    const c = cos(Q.a), s = sin(Q.a); maju3.set(c, Q.miring, -s).normalize(); kanan.set(s, Q.guling, c); naik.crossVectors(kanan, maju3).normalize(); kanan.crossVectors(maju3, naik); mobil.quaternion.setFromRotationMatrix(M.makeBasis(maju3, naik, kanan)); mobil.position.set(Q.x, Q.y, Q.z); mobil.updateMatrixWorld();
    { const setir = Math.atan(Q.belok * .625) * .8, k = truk.gardan ? 1 : .45; truk.roda.forEach((r, i) => { const w = Q.roda[i]; r.position.y = truk.jari + w.y / SK * k; r.rotation.y = (r.userData.arah < 0 ? PI : 0) + (w.lx > 0 ? setir : -setir) * k; }); truk.gardan?.forEach((g, i) => { const a = Q.roda[i * 2].y / SK, b = Q.roda[i * 2 + 1].y / SK; g.position.y = truk.jari + (a + b) / 2; g.rotation.x = -Math.atan((a - b) / 1.96); }); }
    const laju = Q.v, semprot = aksi && ['khas', 'roket'].includes(aksi.j.id) || api > 0 || Q.terbang && tempat.sibuk() ? 1 : keadaan === 'kode' ? .3 : abs(laju) > 1 ? .2 : 0, khas = aksi?.j.id === 'khas' ? 1 : 0; truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * (keadaan === 'kode' && kode && !Q.tuju ? 7 : laju) / SK / truk.jari * dt; }); nos.maju(dt, t, semprot, efek, SK, tenang); truk.gerak?.(dt, tenang ? 0 : abs(laju) / SK, t, nos.nilai()); { const b = Q.badan, k = tenang ? .3 : 1; if (truk.sandar) truk.sandar(b.y / SK * k); else truk.badan.position.y = yBadan + b.y / SK * k * .4; truk.badan.rotation.z = b.p * k; truk.badan.rotation.x = b.r * k; } sakti.maju(dt, t, khas, { x: Q.x, z: Q.z, v: laju, skala: SK, tanah }, efek, arena.goncang);
    if (!tenang && !Q.terbang && abs(laju) > 2 && random() < dt * 16) efek.asap(V(Q.x - c * .9 + (random() - .5) * .6, Q.y + .1, Q.z + s * .9 + (random() - .5) * .6), V(-Q.vx * .15, .4, -Q.vz * .15), .42, G.W.debu, .8, .3);
    efek.maju(dt, tanah); pusar.visible = aksi?.j.id === 'topan' && !tenang; if (pusar.visible) { pusar.position.set(Q.x, Q.y, Q.z); pusar.rotation.y = -t * 9; }
    cincin.visible = !!Q.tuju && bolehKemudi(); if (cincin.visible) { cincin.position.set(Q.tuju.x, tanah(Q.tuju.x, Q.tuju.z) + .05, Q.tuju.z); const k = (Q.kunci ? 1.7 : 1) * (1 + (tenang ? 0 : .1 * sin(t * 8))); cincin.scale.set(k, 1, k); } { const [ax, az] = bidik || [Q.tuju?.x, Q.tuju?.z], dx = ax - Q.x, dz = az - Q.z, d = hypot(dx, dz); rambu.visible = cincin.visible && !Q.terbang && d > 2; if (rambu.visible) { const n = min(5, Math.floor((d - .8) / .9)), geser = tenang ? 0 : t * 1.6 % 1; for (let i = 0; i < 5; i++) { const l = 1.3 + (i + geser) * .9, x = Q.x + dx / d * l, z = Q.z + dz / d * l; oR.position.set(x, tanah(x, z) + .06, z); oR.rotation.y = Math.atan2(-dz, dx); oR.scale.setScalar(i < n ? min(1, (i + geser) * 2, max(0, (d - .5 - l) * 2)) : 0); oR.updateMatrix(); rambu.setMatrixAt(i, oR.matrix); } rambu.instanceMatrix.needsUpdate = true; } }
    if (penunjuk.visible) { const u = penunjuk.userData; penunjuk.position.set(u.x, u.y + .25 * abs(sin(t * 3.4)), u.z); }
    if (jatuhMur) { jatuhMur.t += dtAsli; const k = min(1, jatuhMur.t / 1.1); murEmas.position.set(Q.x, 7 - 3.9 * (1 - (1 - k) ** 3), Q.z); murEmas.rotation.y = t * 2.6; }
    if (abs(semangat - tampilLama) > .004) { tampilLama = semangat; tampilSemangat(); }
    const ramai = ['rayakan', 'selesai', 'jurus'].includes(keadaan) ? 1 : keadaan === 'kode' ? .1 : keadaan === 'pilih' ? .25 : .25 + semangat * .6; sorakan += (ramai - sorakan) * (1 - exp(-dtAsli * 3)); G?.penonton.maju(dtAsli, t, Q.terbang && tempat.sibuk() ? 1 : sorakan, keadaan === 'kode'); sorak.atur(keadaan === 'pilih' ? 0 : sorakan * .8, dtAsli); musik.maju(aksi ? 2 : keadaan === 'pilih' || keadaan === 'kode' ? 0 : 1, keadaan === 'kode' ? .4 : .9); if (['pilih', 'selesai'].includes(keadaan)) mesin.diam(); else mesin.atur(min(1, .07 + abs(laju) / 10 + max(0, Q.gas) * .07), semprot > .5 ? 1 : 0);
    // Kamera mengikuti dari atas depan dan tidak pernah berputar.
    const tg = tegak(), dekat = keadaan === 'kode' || keadaan === 'rayakan' || keadaan === 'selesai'; let L, H;
    const pas = !dekat && keadaan !== 'misi' && keadaan !== 'jurus' && (tempat.sibuk() || Q.terbang) ? tempat.kamera(tg) : null;
    if (keadaan === 'pilih') { lihat.incar.set((tg ? 13 : 3) * sin(t * (tg ? .22 : .12)), 1, A.tengah + 2); lihat.arah.set(.4 * sin(t * .1), .8, 1); L = tg ? 40 : 66; H = 42; }
    // Pembuka: kamera terbang ke wilayah hari ini, lalu turun ke truk.
    else if (keadaan === 'terbang') { const u = max(0, sisa / TERBANG); if (u > .42) { const [x, z] = { tengah: [1.5, -9], kiri: [-21, -6], kanan: [16, -13] }[wilayah]; lihat.incar.set(x, 1.5, z); lihat.arah.set(.25, .85, 1); L = tg ? 24 : 38; H = 26; } else { lihat.incar.set(0, .8, HZ - 1); lihat.arah.set(-.2, .7, 1); L = tg ? 13 : 18; H = 12; } }
    else if (dekat) { lihat.incar.set(Q.x, Q.y * .7 + (keadaan === 'kode' ? .7 : 1.7), Q.z); lihat.arah.set(-.25, keadaan === 'kode' ? .5 : .34, 1); L = tg ? 5.6 : 9; H = keadaan === 'kode' ? 4.6 : 6.6; }
    else if (keadaan === 'misi' || misi) { const tb = misi?.jenis === 'tembok', z = Q.z - HZ; lihat.incar.set(tb ? Q.x * .12 : Q.x * .25, .3, HZ + (tb ? z * .25 : .1 + z * (tg ? .3 : .25))); lihat.arah.set(0, tb ? .72 : 1.02, 1); L = tb ? (tg ? 13.2 : 17) : tg ? 10.8 : 17.5; H = tb ? 9.5 : tg ? 14 : 12.6; }
    else if (pas) { lihat.incar.set(...pas.incar); lihat.arah.set(...pas.arah, 1); L = pas.L; H = pas.H; }
    else if (diHalaman()) { const bx = tg ? 9 : 7; lihat.incar.set(max(-bx, min(bx, Q.x + Q.vx * .25)), Q.y * .5 + .3, HZ + max(-5, min(4, Q.z - HZ + Q.vz * .2))); const jauh = keadaan === 'bebasluas'; lihat.arah.set(0, jauh ? .72 : .95, 1); L = (tg ? 9.6 : 14.5) * (jauh ? 1.3 : 1); H = aksi ? 11.5 : jauh ? 13 : 9.8; }
    else { lihat.incar.set(max(-27, min(27, Q.x + Q.vx * .3)), Q.y * .5 + 1.2, max(-30, min(12, Q.z - 1.5))); // Di belakang naga dan hiu, kamera naik supaya truknya tetap terlihat.
      const balik = (x, z, l, a, b) => max(0, min(1, (l - abs(Q.x - x)) / 2)) * max(0, min(1, (a - Q.z) / 3, (Q.z - b) / 3)); lihat.arah.set(0, .84 + 1.3 * max(balik(A.naga.x, 0, 7.5, -12, -27), balik(A.hiu.x, 0, 6, -7, -18)), 1); L = tg ? 11.5 : 17; H = 12.6; }
    { const a = (dekat ? 'dekat' : keadaan === 'pilih' ? keadaan : keadaan === 'terbang' ? keadaan + (sisa / TERBANG > .42) : misi ? misi.jenis : pas ? 'tempat' + (tempat.tantangan()?.tunggu ? 1 : 0) : 'jalan') + (keadaan === 'kode'); if (a !== adegan) { adegan = a; seret = .12; } seret += (3.4 - seret) * (1 - exp(-dtAsli * 1.7)); } lihat.lebar += (L - lihat.lebar) * (1 - exp(-dtAsli * 2.6)); lihat.tinggi += (H - lihat.tinggi) * (1 - exp(-dtAsli * 2.6)); lihat.cepat = seret + 1.4;
    // Titik incar ikut dihaluskan, jadi kamera berangkat dan berhenti perlahan, tidak ikut tersentak saat truk menabrak.
    { const k = 1 - exp(-dtAsli * 5); incarHalus.lerp(lihat.incar, k); arahHalus.lerp(lihat.arah, k); lihat.incar.copy(incarHalus); lihat.arah.copy(arahHalus); } arena.suasana.z = lihat.incar.z; luasBayangan(lihat.lebar > 25 ? 40 : 14); D.saring(kamera, lihat.lebar > 25 ? '' : tempat.tutup());
  }, pilihan, () => { if (keadaan === 'misi' && misi) kataMisi(misi.lanjut && ke ? misi.lanjut(ke) : misi.kata); else arena.ucapLagi(); });
  tempat.batal(); addEventListener('pagehide', () => sakti.lepas(), { once: true });
  let awal = 'tanah'; try { const a = new URLSearchParams(location.search).get('stadion') || localStorage.getItem(KUNCI); if (Object.hasOwn(SUASANA, a)) awal = a; } catch { /* abaikan */ } pasangGelanggang(awal); isiDunia(true, 0, true); tempat.isiMobil(4);
  window.arena3d = { langkah, ...arena, THREE, mulaiRonde, pilihan, mainBebas, kunjungi, mulaiAksi, tempat, D, G: () => G, lihat, Q, R, lanjut, mulaiMisi, mulaiTembok, keluarkan: i => { semangat = 1; keluarkan(JURUS[i]); }, item: () => item, misi: () => misi, kode: () => kode, benarkah, jawabKode, bukaJurus, info: () => ({ keadaan, urutan: urutan[langkahKe], ke, meleset, semangat: +semangat.toFixed(2), x: +Q.x.toFixed(1), z: +Q.z.toFixed(1), y: +Q.y.toFixed(2), v: +Q.v.toFixed(1), benda: R.semua.length, misi: misi?.jenis, aksi: aksi?.j.id, tempat: tempat.tantangan()?.jenis, macet: tempat.st.macet }) };
}

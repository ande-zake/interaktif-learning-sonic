// Turun ke Pantai: truk keluar dari garasi, menuruni kampung, menyelam di laut, lewat gua naga, lalu pulang ke garasi.
// Truk berjalan dan menikung sendiri. Anak memilih tempat di jalan dan memakai tombol lompat, NOS, klakson, dan putar. Tidak ada nyawa atau batas waktu.
import * as THREE from 'three';
import { buatStudio } from './studio3d.js';
import { $, V, S, tenang } from './arena3d.js';
import { mobilDipilih, buatMobil } from './mobil3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { buatBerat } from './berat3d.js';
import { buatRemuk, WARNA_MOBIL } from './remuk3d.js';
import { nada, hembus, brak, cebur, buatMesin, letupan, ubahSuara, suaraNyala, adaMusik, ubahMusik } from './suara3d.js';
import { buatMusik } from './musik3d.js';
import { pesan as tulisPesan, ulangi, label, modus } from './bahasa3d.js';
import { MUR, tambahMur } from './hadiah3d.js';
import { L, AWAL, AKHIR, LEBAR, LANDAI, PANTAI, NAGA, ASPAL, GARASI, MUKA, Y, di, tanah, proyeksi, lipat, mulus } from './jalan-pantai3d.js';
import { buatDunia, SURYA, satukan } from './dunia-pantai3d.js';
import { buatIsi, KAMBING, GELEMBUNG } from './isi-pantai3d.js';
import { buatSoalJalan } from './soal-jalan3d.js';
import { buatTombol } from './tombol3d.js';

const { PI, sin, cos, abs, min, max, hypot, exp, random, sign } = Math, SK = .5, LAJU = 7.4, WARNA = ['#e0454f', '#2f86d8', '#ffc91f', '#46a552'];
// Tempat lima soal di sepanjang jalan. Gerbang keempat berdiri di dasar laut, yang kelima di pulau.
const LETAK_SOAL = [[128, 'pola'], [262, 'hitung'], [372, 'huruf'], [PANTAI + 126, 'inggris'], [ASPAL + 26, 'banding']], LAJUR = [-2.3, 0, 2.3];
// Garis bintang: [dari, sampai, geser ke samping, tinggi lengkung].
const GARIS = [[20, 40, 0], [52, 66, 1.4], [92, 108, -1.2], [144, 158, 1, 1.5], [168, 180, -1.4], [200, 207, 0], [232, 248, 0], [282, 300, 1.2, 1.5], [345, 360, -1], [390, 408, 0], [418, 432, 1.4, 1.5], [452, 470, -1], [PANTAI + 30, PANTAI + 50, 1.2], [PANTAI + 56, PANTAI + 68, -1.2, 2], [PANTAI + 84, PANTAI + 98, 1.4], [PANTAI + 112, PANTAI + 120, 0], [PANTAI + 132, PANTAI + 142, -1.2], [NAGA - 6, NAGA + 8, 0], [NAGA + 18, NAGA + 40, 1.2, 1.5], [PANTAI + 232, PANTAI + 246, -1], [ASPAL + 32, ASPAL + 42, 0]];

export function mulai() {
document.body.classList.add('jelajah'); const ruang = $('kanvas').parentElement;
const kanvas = $('kanvas'), { renderer, scene, matahari, jagaKualitas } = buatStudio(kanvas, { luas: 15, bayangan: 2048 }); renderer.setPixelRatio(min(devicePixelRatio, 1.5)); kanvas.style.touchAction = 'none';
Object.assign(matahari.shadow.camera, { near: 1, far: 90 }); matahari.shadow.radius = 3; matahari.shadow.normalBias = .05;
const kamera = new THREE.PerspectiveCamera(52, 1, .2, 460), dunia = buatDunia({ scene, matahari, renderer }), efek = buatEfek(scene, kamera, renderer, tenang), isi = buatIsi({ scene, dunia, efek }), mesin = buatMesin(), musik = buatMusik('jelajah');
const idTruk = mobilDipilih(), truk = buatMobil(idTruk), mobil = new THREE.Group(), poros = new THREE.Group(), nos = pasangNos(truk), sakti = pasangKuasa(idTruk, truk, scene, { tenang }); truk.mobil.scale.setScalar(SK); poros.add(truk.mobil); mobil.add(poros); scene.add(mobil); mobil.rotation.order = 'YXZ';
const R = buatRemuk(scene, tanah, { efek, tenang, batas: [600, 1200] }), Q = buatBerat({ permukaan: (x, z) => R.permukaan(x, z), injak: (x, z, f, dt) => R.injak(x, z, f, dt) });

/* ---------- gerbang soal ---------- */
let SOAL = []; const gerbang = [];
{
  const kerangka = satukan([[new THREE.TorusGeometry(1.06, .13, 10, 30, PI).rotateY(PI / 2).translate(0, 1.55, 0), '#ffffff'], ...[-1.06, 1.06].flatMap(z => [[new THREE.CylinderGeometry(.13, .15, 1.6, 12).translate(0, .77, z), '#ffffff'], [new THREE.CylinderGeometry(.24, .28, .18, 14).translate(0, .06, z), '#2b2350']])]);
  for (const [s] of LETAK_SOAL) for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(), p = di(s, LAJUR[i]), m = new THREE.Mesh(kerangka, S(0xffffff, .45, { vertexColors: true })), c = document.createElement('canvas'), t = new THREE.CanvasTexture(c); m.castShadow = true; c.width = c.height = 256; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const papan = new THREE.Mesh(new THREE.CircleGeometry(.78, 36), new THREE.MeshBasicMaterial({ transparent: true, map: t, fog: false })); papan.position.set(-.12, 3.3, 0); papan.rotation.y = -PI / 2;
    g.add(m, papan); g.position.set(p.x, p.y, p.z); g.rotation.y = p.a; scene.add(g); gerbang.push({ g, m, papan, t, k: c.getContext('2d'), s, i, goyang: 0 });
  }
}
function pasangSoal() {
  SOAL = LETAK_SOAL.map(([s, jenis]) => ({ s, selesai: false, tepat: false, ...buatSoalJalan(jenis) }));
  gerbang.forEach((g, n) => { const o = g.o = SOAL[n / 3 | 0], d = o.pilihan[g.i], k = g.k; g.goyang = 0; g.g.visible = true; g.g.rotation.z = 0; g.papan.material.opacity = 1; g.m.material.color.set(d.warna); k.clearRect(0, 0, 256, 256); k.fillStyle = '#fffaf0'; k.beginPath(); k.arc(128, 128, 122, 0, 7); k.fill(); k.lineWidth = 12; k.strokeStyle = '#2b2350'; k.stroke(); d.gambar(k); g.t.needsUpdate = true; });
}

/* ---------- isi jalan ---------- */
let bintang = []; const gBintang = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .16 : .34, a = PI / 2 + i * PI / 5; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }).translate(0, 0, -.04); })(), LETAK = [];
for (const [a, b, c, h = 0] of GARIS) for (let s = a; s <= b; s += 3.2) { const u = sin((s - a) / (b - a) * PI); LETAK.push([s, c * u, h * u]); }
for (const [b] of LANDAI) for (const k of [2.4, 4, 5.6]) LETAK.push([b + k, 0, 1.75 - abs(k - 4) * .22]); for (const [s, d] of GELEMBUNG) for (const h of [1.4, 2.4, 3.4]) LETAK.push([s + h * .5, d, h]);
const kolamBintang = new THREE.InstancedMesh(gBintang, S(0xffc91f, .3, { emissive: 0xff9d00, emissiveIntensity: .35 }), LETAK.length); kolamBintang.frustumCulled = false; scene.add(kolamBintang);
function pasangIsi() {
  R.kosongkan(); pasangSoal(); isi.kambing.ulang(); bintang = LETAK.map(([s, d, h]) => { const p = di(s, d); return { s, x: p.x, y: p.y + .85 + h, z: p.z, ada: 1 }; });
  const taruh = (j, s, d, o = {}) => { const p = di(s, d); return R.tambah(j, p.x, p.z, { putar: p.a, ...o }); };
  for (const [b] of LANDAI) for (let i = 0; i < 3; i++) taruh('mobil', b + 2 + i * 1.25, 0, { putar: di(b).a + PI / 2, w: WARNA_MOBIL[(i + b) % 6] });
  for (const [s, d] of [[46, -1.6], [112, 1.6], [172, 1.5], [240, -1.6], [304, -1.7], [352, 1.4], [442, 1.5], [PANTAI + 40, -1.5], [PANTAI + 90, -1.6], [PANTAI + 136, 1.6], [PANTAI + 240, 1.5]]) for (let k = 0; k < 3; k++) { const a = taruh('kotak0', s, d + (k - 1) * .74, { s: .7 }); if (k < 2) { const p = di(s, d + (k - .5) * .74); R.tambah('kotak0', p.x, p.z, { putar: p.a, s: .7, tumpu: a }); } }
  for (const [s, d] of [[60, -2.2], [100, 2.4], [186, 2.2], [246, -2.2], [316, 2.3]]) for (let k = 0; k < 3; k++) taruh('kerucut', s + k * 1.3, d); for (const [s, d] of [[154, -2.1], [290, -2], [396, -2.2], [398, 2.2], [PANTAI + 62, 2], [PANTAI + 110, -2.1]]) for (let k = 0; k < 2; k++) taruh('tong', s + k * .8, d, { w: ['#e0454f', '#2fa89a'][k] });
}

/* ---------- layar: jarak, bintang, tangki NOS, dan pesan ---------- */
const layar = document.createElement('div'); layar.id = 'layarjalan'; layar.innerHTML = '<div id="kilat"></div><div id="skor"><span>⭐</span><b>0</b></div><div id="jarak"></div><div id="akhir" hidden></div>'; ruang.append(layar);
{ const w = 300, atas = Y[0], bawah = min(...Y), t = Array.from({ length: 91 }, (_, i) => { const s = i / 90 * AKHIR; return `${(s / AKHIR * w).toFixed(1)} ${(4 + (atas - lipat(Y, s)) / (atas - bawah) * 34).toFixed(1)}`; }), air = 4 + (atas - MUKA) / (atas - bawah) * 34, x = s => (s / AKHIR * w).toFixed(1); $('jarak').innerHTML = `<svg viewBox="-14 -12 328 62" aria-hidden="true"><path d="M${x(PANTAI + 8)} ${air}H${x(PANTAI + 214)}V46H${x(PANTAI + 8)}Z" fill="#3fc3dc" stroke="none"/><path d="M${t.join('L')}" fill="none" stroke="#2b2350" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M${t.join('L')}" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="300" y="18" font-size="21" text-anchor="middle">🏠</text><circle id="titik" r="8" fill="#ffd23f" stroke="#2b2350" stroke-width="3"/></svg>`; $('titik').y = s => 4 + (atas - lipat(Y, s)) / (atas - bawah) * 34; }
const titikEl = $('titik'), titikJarak = s => { titikEl.setAttribute('cx', (min(1, s / AKHIR) * 300).toFixed(1)); titikEl.setAttribute('cy', titikEl.y(s).toFixed(1)); };
let jedaPesan = 0; const atas = $('alat3d'), pesan = (id, en, opsi, lama = 2.6) => { atas.classList.toggle('kosong', !id); if (!id) return; $('soal').hidden = true; jedaPesan = lama; tulisPesan(id, en, opsi); };

/* ---------- kemudi: tuas, papan ketik, atau geser jari di jalan ---------- */
// Tuas menggeser truk selama ditahan. Jari di jalan menunjuk langsung tempat yang dituju.
let ingin = 0, tuju = 0, penunjuk = null, kemudiUji = null; const TEPI = LEBAR - .75, arahkan = e => { const r = kanvas.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * 2 - 1, k = min(1, 520 / r.width); ingin = max(-1, min(1, u / (k * .72))) * TEPI; };
kanvas.addEventListener('pointerdown', e => { if (penunjuk !== null) return; penunjuk = e.pointerId; try { kanvas.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } arahkan(e); }); kanvas.addEventListener('pointermove', e => { if (e.pointerId === penunjuk) arahkan(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) kanvas.addEventListener(n, e => { if (e.pointerId === penunjuk) penunjuk = null; });
const AKSI = { lompat, nos: pakaiNos, klakson, putar }, kendali = buatTombol(ruang, [
  { id: 'putar', nama: ['Putar', 'Spin'], warna: '#ff6fa3', tuts: ['KeyX', 'ArrowDown'], pad: 3 }, { id: 'klakson', nama: ['Klakson', 'Horn'], warna: '#ffd23f', tuts: ['KeyK', 'KeyH'], pad: 2 },
  { id: 'nos', nama: ['NOS', 'NOS'], warna: '#3fb8ff', tuts: ['KeyN', 'ShiftLeft', 'ShiftRight'], pad: 1 }, { id: 'lompat', nama: ['Lompat', 'Jump'], warna: '#35d6ae', tuts: ['Space', 'ArrowUp', 'KeyW'], pad: 0 }], id => AKSI[id](), (id, en) => modus() === 'en' ? en : id);

/* ---------- permainan ---------- */
let main = false, siap = 0, tamat = 0, t = 0, dorong = 0, beban = 0, skor = 0, tangki = 1, sLalu = 0, soalKini = null, lambat = 1, sorak = 0, laju = 0, bawah = false, basah = false, putaran = 0, kayuh = 0, kambingTunggu = 0, ajakan = '';
const P = { s: AWAL, d: 0 }, skorkan = (n = 0) => { skor += n; $('skor').lastChild.textContent = skor; }, isiTangki = k => { const dulu = tangki; tangki = max(0, min(3, tangki + k)); kendali.isi('nos', tangki / 3); if (Math.floor(tangki + 1e-6) > Math.floor(dulu + 1e-6) && k > 0) { nada(740, .12); nada(988, .2, .08); } };
const ajak = id => { if (ajakan === id) return; if (ajakan) kendali.ajak(ajakan, false); ajakan = id; if (id) kendali.ajak(id, true); };
function ulang() {
  pasangIsi(); const p = di(AWAL); Q.taruh(p.x, p.z, p.a); ingin = tuju = 0; main = false; siap = tamat = 0; dorong = beban = laju = putaran = kambingTunggu = 0; skor = 0; tangki = 1; lambat = 1; soalKini = null; segera = true; basah = false; sLalu = AWAL; P.s = AWAL; P.d = 0; poros.rotation.y = 0; ajak(''); isiTangki(0); skorkan(); isi.awal.atur(0); isi.akhir.atur(1); $('akhir').hidden = true; kendali.tampil(false); musik.ganti('jelajah'); atas.classList.add('kosong');
}
function berangkat() { siap = .01; $('main').hidden = true; atas.hidden = false; kendali.tampil(true); nada(520); hembus(700, 1.1, .12, 240); pesan('Ayo turun ke pantai!', 'Let’s go to the beach!', undefined, 3.2); }

/* ---------- tombol ---------- */
const boleh = () => main && !tamat;
function lompat() {
  if (!boleh()) return; if (ajakan === 'lompat') ajak('');
  if (!Q.terbang) { Q.lompat(basah ? 3.4 : 4.1, di(min(L - 1, P.s + 5)).a); if (basah) { hembus(500, .35, .16, 900); buih(8); } else { hembus(600, .3, .14, 1500); if (!tenang) for (let i = 0; i < 8; i++) efek.asap(V(Q.x, Q.y + .1, Q.z), V(cos(i * .8) * 2, .3, sin(i * .8) * 2), .45, '#e9d3b4', .7, .35); } nada(392, .12); nada(587, .16, .08); }
  // Di dalam air, setiap ketukan mengayuh truk naik lagi.
  else if (basah && kayuh <= 0 && Q.y < MUKA - 2.3) { kayuh = .28; Q.vy = max(Q.vy, 0) + 1.9; nada(494, .1); hembus(600, .25, .12, 1100); buih(5); }
}
function putar() { if (!boleh() || putaran > 0) return; if (!Q.terbang) { Q.lompat(basah ? 2.6 : 2.9, di(min(L - 1, P.s + 4)).a); } else skorkan(2); putaran = 1; hembus(900, .6, .16, 2600, 'bandpass'); [523, 659, 784].forEach((f, i) => nada(f, .1, i * .09)); }
function pakaiNos() {
  if (!boleh() || dorong > .6) return; if (tangki < .999) { hembus(1400, .16, .1, 500); pesan('Kumpulkan bintang untuk mengisi NOS!', 'Collect stars to fill the NOS!'); return; }
  isiTangki(-1); if (ajakan === 'nos') ajak(''); nyalakan(2.3);
}
function nyalakan(lama) { dorong = max(dorong, lama); letupan(); nos.letup(); goncang(.12); }
function klakson() {
  if (!boleh() && !siap) return; for (const [f, k] of basah ? [[156, 0], [196, 0], [156, .3], [196, .3]] : [[349, 0], [440, 0], [349, .24], [440, .24]]) { nada(f, .2, k); nada(f * 2.01, .16, k); } if (basah) buih(6);
  if (abs(P.s - KAMBING) < 34 && P.s < KAMBING && !isi.kambing.pergi) { isi.kambing.minggir(); ajak(''); skorkan(3); [0, .35, .8].forEach((k, i) => { nada(520 - i * 40, .12, .45 + k); nada(480 - i * 40, .14, .55 + k); }); pesan('Terima kasih, kambing!', 'Thank you, goats!'); }
}
// Gelembung kecil yang naik di sekitar truk.
const buih = n => { if (!tenang) for (let i = 0; i < n; i++) efek.asap(V(Q.x + (random() - .5) * 1.6, Q.y + .2 + random(), Q.z + (random() - .5) * 1.6), V((random() - .5) * .6, 1.4 + random(), (random() - .5) * .6), .16 + random() * .14, '#e8fbff', 1.2, .8); };
function byur(keluar) { cebur(3); hembus(1500, .8, .24, 260); goncang(.3); const c = cos(Q.a), q = -sin(Q.a); efek.cebur(V(Q.x + c * .8, MUKA + .3, Q.z + q * .8), 46, 1.7, ['#ffffff', '#c8f3ff', '#6fd0ee']); if (!tenang) for (let i = 0; i < 20; i++) efek.asap(V(Q.x + (random() - .5) * 3, MUKA + .3 + random(), Q.z + (random() - .5) * 3), V((random() - .5) * 2, 2 + random() * 1.5, (random() - .5) * 2), .7, '#eafcff', 1.1, .6); if (keluar) pesan('Kembali ke darat!', 'Back on land!'); else pesan('Byur! Kita menyelam!', 'Splash! We are diving!', undefined, 3); musik.ganti(keluar ? 'jelajah' : 'laut'); }
R.saatTruk = (o, keras) => { if (o.jenis.startsWith('kotak') && keras > 1.8) { R.pecah(o, V(Q.vx, 0, Q.vz).multiplyScalar(.6), .9); hembus(1500, .16, .22, 300); goncang(.12); beban = min(.4, beban + .07); if (basah) buih(3); if (random() < .3) { isiTangki(.05); } } else if (keras > 1.4) nada(150 + random() * 60, .07); };
R.saatInjak = o => { brak(); goncang(.2); skorkan(1); for (let i = 0; i < 8 && !tenang; i++) efek.gumpal(V(o.p.x, o.p.y + .3, o.p.z), V((random() - .5) * 3 + Q.vx * .4, 1.2 + random() * 2, (random() - .5) * 3 + Q.vz * .4), ['#cfe9f5', '#dfe6ec', '#8a93a5'][i % 3], .035); };
const konfeti = (x, y, z, n = 46) => { for (let i = 0; i < n; i++) efek.gumpal(V(x, y, z), V((random() - .5) * 7, 2 + random() * 4.5, (random() - .5) * 7), WARNA[i % 4], .05 + random() * .04); };
function lewatGerbang(o) {
  let g = null; for (const q of gerbang) if (q.o === o && (!g || abs(P.d - LAJUR[q.i]) < abs(P.d - LAJUR[g.i]))) g = q; const p = g.g.position; o.selesai = true; o.tepat = g.i === o.benar; o.catat(o.tepat);
  if (o.tepat) { nyalakan(1.3); isiTangki(1); skorkan(5); [523, 659, 784, 1047].forEach((f, i) => nada(f, .25, i * .09)); konfeti(p.x, p.y + 2, p.z); pesan(`Pas, ${o.jawab[0]}!`, `Yes, ${o.jawab[1]}!`); if (!nosDiajari) { nosDiajari = true; ajak('nos'); } }
  else { g.goyang = 1; beban = .55; nada(196, .16); nada(147, .26, .1); goncang(.15); pesan(`Boing! Yang pas: ${o.jawab[0]}.`, `Boing! It is ${o.jawab[1]}.`, undefined, 3.2); }
  soalKini = null;
}
let nosDiajari = false, trauma = 0; const goncang = k => { trauma = min(1, trauma + k); };

/* ---------- kamera di belakang truk ---------- */
// Kamera mengikuti arah jalan di depan, bukan arah badan truk, jadi belokan kecil tidak menggoyang gambar. Naik-turun tanah diredam terpisah.
const K = { x: 0, y: 0, z: 0, a: 0, fov: 52, lx: 0, ly: 0, lz: 0 }, pegas = {}; let segera = true, tegak = false;
const halusi = (n, tujuan, k, dt) => { const o = pegas[n] ||= { x: tujuan, v: 0 }; if (segera) { o.x = tujuan; o.v = 0; return tujuan; } const w = 2 * k, a = w * w / 4; const e = exp(-k * dt), c = (o.x - tujuan), q = (o.v + k * c) * dt; o.v = (o.v - k * q) * e; o.x = tujuan + (c + q) * e; return o.x; };
function kameraMaju(dt) {
  const s = P.s, depan = di(s + 5.5 + laju * .35, 0), kini = di(s, 0), beda = ((depan.a - (pegas.a?.x ?? depan.a) + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, aT = (pegas.a?.x ?? depan.a) + beda, a = halusi('a', segera ? kini.a : aT, 2.6, dt), jauh = tegak ? 7.6 : 6.4, tinggi = halusi('tinggi', (tegak ? 3.9 : 3) - (basah || s > PANTAI + 10 && s < PANTAI + 200 ? .9 : 0), 1.6, dt);
  const d = halusi('d', P.d * .72, 4, dt), y = halusi('y', max(lipat(Y, s), Q.y * (basah ? .6 : .35) + lipat(Y, s) * (basah ? .4 : .65)), 5, dt), turun = halusi('turun', lipat(Y, s + 8) - lipat(Y, s), 2.4, dt), maju = halusi('maju', laju * .05 + dorong * .3, 2.5, dt), x0 = kini.x - kini.tz * d, z0 = kini.z + kini.tx * d, c = cos(a), q = -sin(a), j = jauh + maju;
  // Di akhir, kamera berhenti di depan pintu garasi dan melihat truk masuk.
  { const e = mulus(tamat, 0, 1.8), h = di(L - GARASI - .5, 1.5); K.x = x0 - c * j; K.z = z0 - q * j; K.y = max(y + tinggi - turun * .28, tanah(K.x, K.z) + 1); K.x += (h.x - K.x) * e; K.z += (h.z - K.z) * e; K.y += (h.y + 3 - K.y) * e; kamera.position.set(K.x, K.y, K.z); const l = 4.2 * (1 - e); kamera.lookAt(x0 + c * l, y + 1.05 + turun * .42 * (1 - e), z0 + q * l); }
  trauma = max(0, trauma - dt * 1.8); if (!tenang && trauma) { const g = trauma * trauma * .12; kamera.position.y += g * sin(t * 47); kamera.rotation.z += g * .08 * sin(t * 39); }
  const f = (tegak ? 58 : 46) + (tenang ? 0 : halusi('fov', dorong > 0 ? 7 : max(0, laju - 5) * .7, 2.2, dt)); if (abs(f - kamera.fov) > .01) { kamera.fov = f; kamera.updateProjectionMatrix(); } segera = false;
  { const b = kamera.position.y < MUKA; if (b !== bawah) { bawah = b; if (!tenang) $('kilat').animate?.([{ opacity: .85 }, { opacity: 0 }], 520); } }
  // Bayangan ikut truk dan digeser per titik gambar supaya tepinya tidak berkedip.
  const u = 30 / 2048 * 8, m = matahari.target.position; m.set(Math.round((x0 + c * 7) / u) * u, Math.round(lipat(Y, s) / u) * u, Math.round((z0 + q * 7) / u) * u); matahari.position.copy(m).addScaledVector(SURYA, 45);
}

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), uk = V(1, 1, 1), pv = V(0, 0, 0);
function langkah(dt) {
  t += dt; { const p = proyeksi(Q.x, Q.z); P.s = p.s; P.d = p.d; } const s = P.s; jedaPesan = max(0, jedaPesan - dt); kayuh = max(0, kayuh - dt);
  if (siap && !main && !tamat) { siap += dt; isi.awal.atur(mulus(siap, .1, 1.3)); if (siap > 1.05) { main = true; } }
  // Soal: truk melambat sendiri menjelang gerbang supaya anak sempat berpikir.
  const o = SOAL.find(o => !o.selesai && s > o.s - 46 && s < o.s); if (o && o !== soalKini && main) { soalKini = o; pesan(...o.kata); $('soal').innerHTML = o.gambar; $('soal').hidden = !o.gambar; nada(660, .12); nada(880, .16, .12); } if (o && s > o.s - .5) lewatGerbang(o); if (!soalKini && !jedaPesan && !tamat) pesan('');
  // Kambing: truk berhenti sampai klakson berbunyi. Bila lama, mereka menyingkir sendiri.
  let tahan = 1; if (main && !isi.kambing.pergi && s > KAMBING - 26 && s < KAMBING) { if (!kambingTunggu) pesan('Ada kambing! Tekan klakson!', 'Goats! Beep the horn!', undefined, 9); ajak('klakson'); kambingTunggu += dt; tahan = mulus(KAMBING - 5.2 - s, 0, 9); if (kambingTunggu > 10) { isi.kambing.minggir(); ajak(''); pesan('Kambingnya menyingkir sendiri!', 'The goats moved away!'); } }
  if (main && !ajakan && s > 36 && s < 39 && !lompatDiajari) { lompatDiajari = true; ajak('lompat'); pesan('Tekan tombol lompat!', 'Press jump!'); } if (ajakan === 'lompat' && s > 60 || ajakan === 'nos' && s > 200) ajak('');
  lambat += ((o ? .5 + .3 * mulus(o.s - s, 26, 46) : 1) - lambat) * (1 - exp(-dt * 1.6)); dorong = max(0, dorong - dt); beban = max(0, beban - dt * .5);
  // Tempat truk di lebar jalan. Tujuannya dihaluskan, lalu truk menyetir ke titik di depannya. Di landaian berapi, gua naga, dan garasi, jalurnya menyempit.
  const arah = kendali.baca(); if (arah && penunjuk === null) ingin = max(-TEPI, min(TEPI, ingin + arah * 5.4 * dt)); if (kemudiUji !== null) ingin = kemudiUji * TEPI;
  let sempit = TEPI; for (const [b] of LANDAI.slice(1)) if (s > b - 15 && s < b + 7) sempit = 1; if (abs(s - NAGA) < 17) sempit = .8; if (s < GARASI + 2) sempit = .3; if (s > L - GARASI - 14) sempit = .4;
  tuju += (max(-sempit, min(sempit, ingin)) - tuju) * (1 - exp(-dt * 10)); if (s > AKHIR - 1.6 && main) selesai();
  if (tamat) tamat += dt; if (tamat && tamat < 3 && (sorak -= dt) < 0) { sorak = .5; const p = di(L - 8, (random() - .5) * 6); konfeti(p.x, p.y + 3.2, p.z, 30); } if (tamat > 2.4 && $('akhir').hidden) tampilAkhir();
  const cepat = LAJU * (basah ? .76 : 1), maks = main ? (cepat * lambat * (s > L - GARASI - 16 ? .7 : 1) + (dorong > 0 ? (o ? 1.4 : 3.4) * min(1, dorong) : 0)) * (1 - beban) * tahan : 0, lihat = 2.5 + max(0, Q.v) * .32, p = di(min(L - 1, s + lihat), tuju);
  // Di dalam air truk tetap bisa diarahkan sambil melayang.
  if (main && basah && Q.terbang) { const x = p.x - Q.x, z = p.z - Q.z, n = hypot(x, z) || 1, l = max(3, hypot(Q.vx, Q.vz)), k = 1 - exp(-dt * 2.6), a = Math.atan2(-z, x) - Q.a; Q.vx += (x / n * l - Q.vx) * k; Q.vz += (z / n * l - Q.vz) * k; Q.a += Math.atan2(sin(a), cos(a)) * k; }
  if (main) Q.kemudi(dt, p.x - Q.x, p.z - Q.z, maks, false, 7, true); else Q.lepas(dt);
  // Bibir landaian: lompatan lurus dan sedikit dibantu supaya terasa melayang.
  if (!Q.terbang) for (const [b, c, w] of LANDAI) if (sLalu < b - .55 && s >= b - .55 && abs(P.d - c) < w && Q.v > 3) { Q.lompat(3.5, di(b + 5).a); { const c = isi.cincin.find(c => c.s > b && c.s < b + 6); if (c) { c.letup = 1; hembus(420, .8, .22, 1500); } } hembus(500, .4, .16, 1400); nada(392, .12); nada(587, .2, .1); } sLalu = s;
  R.truk = { x: Q.x, y: Q.y, z: Q.z, c: cos(Q.a), s: sin(Q.a), vx: Q.vx, vy: Q.vy, vz: Q.vz, va: Q.va }; 
  // Air menahan jatuhnya truk, dan kolom gelembung mengangkatnya.
  { const b = Q.y < MUKA - (basah ? .35 : .75); if (b !== basah) { basah = b; byur(!b); } if (basah) { if (Q.terbang) { Q.vy += 4.6 * dt; Q.vy = max(-2.4, Q.vy); } if (Q.y > MUKA - 1.9 && Q.vy > 0) Q.vy *= exp(-dt * 6); for (const k of isi.kolom) if (hypot(Q.x - k.x, Q.z - k.z) < 1.5 && Q.y < k.y + 2.6) { if (!Q.terbang) { Q.lompat(2.6); hembus(500, .8, .16, 1500); [659, 784, 988].forEach((f, i) => nada(f, .14, i * .08)); } else Q.vy = min(3.2, Q.vy + 9 * dt); } if (main && random() < dt * 7) buih(1); } }
  Q.maju(dt); R.maju(dt); if (abs(P.d) > LEBAR - .5) { const c = di(s, sign(P.d) * (LEBAR - .5)), k = 1 - exp(-dt * 6); Q.x += (c.x - Q.x) * k; Q.z += (c.z - Q.z) * k; }
  if (Q.jatuh) { const k = min(1, Q.jatuh / 4); if (k > .2) { goncang(.3 * k * (basah ? .4 : 1)); nada(82, .2); hembus(420, .25, .2 * k, 120); if (!tenang) for (let i = 0; i < 12; i++) efek.asap(V(Q.x, Q.y + .1, Q.z), V(cos(i) * 2.6, .4, sin(i) * 2.6), .6, basah ? '#e6dcb8' : '#e9d3b4', .9, .4); } Q.jatuh = 0; }
  laju += (Q.v - laju) * (1 - exp(-dt * 4)); mobil.position.set(Q.x, Q.y, Q.z); mobil.rotation.set(Q.guling * -1, Q.a, Q.miring);
  const api = dorong > 0 ? 1 : main && Q.v > 1 ? .22 : 0; truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * Q.v / SK / truk.jari * dt; }); pegasRoda(); nos.maju(dt, t, api, efek, SK, tenang); truk.gerak?.(dt, tenang ? 0 : abs(Q.v) / SK, t, nos.nilai()); sakti.maju(dt, t, dorong > .25 ? 1 : 0, { x: Q.x, z: Q.z, v: Q.v, skala: SK, tanah }, efek, goncang);
  if (putaran > 0) { putaran = max(0, putaran - dt / .8); const u = 1 - putaran; poros.rotation.y = tenang ? 0 : 2 * PI * u * u * (3 - 2 * u); } else poros.rotation.y = 0;
  { const b = Q.badan, k = tenang ? .3 : 1; if (truk.sandar) truk.sandar(b.y / SK * k); truk.badan.rotation.z = b.p * k; truk.badan.rotation.x = b.r * k; }
  if (!Q.terbang && Q.v > 3 && !tenang && random() < dt * 9) { const r = Q.roda[2 + (random() * 2 | 0)]; efek.asap(V(r.x, r.g + .08, r.z), V(-Q.vx * .12, .35, -Q.vz * .12), .34, s > PANTAI - 47 && s < ASPAL ? '#f2dcae' : '#cdbfae', .7, .22); } mesin.atur((main ? min(1, .25 + Q.v / 12) : .08) * (basah ? .5 : 1), dorong > 0 ? 1 : 0); if (siap) musik.maju(tamat ? 1 : dorong > 0 || o ? 2 : 1, .9); isi.maju(dt, t, s, bawah);
  // Hanya bintang di sekitar truk yang digambar.
  let nb = 0; bintang.forEach((b, i) => { if (b.ada <= 0 || b.s < s - 3.4 || b.s > s + 75) return; if (b.ada === 1 && abs(b.x - Q.x) + abs(b.z - Q.z) < 3 && hypot(b.x - Q.x, (b.y - Q.y - .7) * .8, b.z - Q.z) < 1.2) { b.ada = .99; skorkan(1); isiTangki(.07); nada(880 + skor % 5 * 110, .1); } if (b.ada < 1) { b.ada = max(0, b.ada - dt * 4); b.y += dt * 4; } kolamBintang.setMatrixAt(nb++, m4.compose(pv.set(b.x, b.y + sin(t * 2.4 + i) * .07, b.z), q4.setFromEuler(e4.set(0, t * 2 + i * .4, 0)), uk.setScalar(max(.0001, b.ada * mulus(b.s, s - 3.4, s - 1.4))))); }); kolamBintang.count = nb; kolamBintang.instanceMatrix.needsUpdate = true;
  for (const g of gerbang) { if (g.goyang > 0) { g.goyang = max(0, g.goyang - dt * .8); g.g.rotation.z = sin(t * 17) * g.goyang * .12; } if (abs(P.s - g.s) > 130 || g.o.selesai && P.s > g.s + 3) g.g.visible = false; else { g.g.visible = true; const k = 1 - mulus(P.s, g.s - 3.4, g.s + .6) * .75; g.papan.material.opacity = k; } }
  dunia.maju(tenang ? 0 : dt, kamera); efek.maju(dt, tanah, 0, 0); kameraMaju(dt); titikJarak(s);
}
function selesai() { main = false; tamat = .01; ajak(''); kendali.tampil(false); mur = tambahMur(); [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, .3, i * .12)); pesan('Sampai di garasi!', 'Home at the garage!', undefined, 99); }
function tampilAkhir() {
  const tepat = SOAL.filter(o => o.tepat).length; $('akhir').innerHTML = `<p>⭐ ${skor} &nbsp; 🎯 ${tepat} &nbsp; ${MUR} +1</p><div><button type="button" class="utama">🔁 ${label('Lagi', 'Again')}</button><a class="utama" href="./">🔧 ${label('Garasi', 'Garage')}</a></div>`; $('akhir').hidden = false; $('akhir').querySelector('button').onclick = () => { ulang(); berangkat(); };
}
let mur = 0, lompatDiajari = false;
// Roda mengikuti pegasnya masing-masing.
function pegasRoda() { const setir = Math.atan(Q.belok * .625) * .8, k = truk.gardan ? 1 : .45; truk.roda.forEach((r, i) => { const w = Q.roda[i]; r.position.y = truk.jari + w.y / SK * k; r.rotation.y = (r.userData.arah < 0 ? PI : 0) + (w.lx > 0 ? setir : -setir * .4) * k; }); truk.gardan?.forEach((g, i) => { const a = Q.roda[i * 2].y / SK, b = Q.roda[i * 2 + 1].y / SK; g.position.y = truk.jari + (a + b) / 2; g.rotation.x = -Math.atan((a - b) / 1.96); }); }

function ukuran() { const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); kamera.aspect = w / h; tegak = w / h < .9; kamera.updateProjectionMatrix(); }
new ResizeObserver(ukuran).observe(kanvas); kanvas.addEventListener('ketajaman', ukuran); ukuran(); ulang();
// Tombol suara berputar: musik dan suara, suara saja, lalu diam.
const tandaSuara = () => { $('suara').textContent = !suaraNyala() ? '🔇' : adaMusik() ? '🎵' : '🔊'; $('suara').setAttribute('aria-label', !suaraNyala() ? 'Diam' : adaMusik() ? 'Musik dan suara' : 'Suara tanpa musik'); }; $('suara').onclick = () => { if (suaraNyala() && adaMusik()) ubahMusik(false); else { ubahSuara(); if (suaraNyala()) ubahMusik(true); } tandaSuara(); }; tandaSuara();
$('ulang').onclick = ulangi; $('main').onclick = berangkat; $('main').textContent = '▶ Jalan!'; $('kabar3d').hidden = true; $('main').hidden = false;
const timer = new THREE.Timer(); timer.connect(document); let halus = 1 / 60, utang = 0; const ratakan = dt => { if (dt > .1) { utang = 0; return .05; } halus += (dt - halus) * .12; utang += dt - halus; const b = max(-halus * .3, min(halus * .3, utang * .1)); utang -= b; return halus + b; };
renderer.setAnimationLoop(() => { timer.update(); const dt = max(timer.getDelta(), 0); jagaKualitas(dt); langkah(min(ratakan(dt), .05)); renderer.render(scene, kamera); });
window.jelajah = { Q, P, R, L, soal: () => SOAL, LAJUR, renderer, scene, kamera, langkah, ulang, berangkat, isi, AKSI, kendali, setir: v => { kemudiUji = v; }, info: () => ({ s: +P.s.toFixed(1), d: +P.d.toFixed(2), y: +Q.y.toFixed(2), v: +Q.v.toFixed(1), skor, tangki: +tangki.toFixed(2), tamat, basah, bawah, terbang: Q.terbang, tepat: SOAL.filter(o => o.tepat).length }) }; // untuk pemeriksaan di konsol
}

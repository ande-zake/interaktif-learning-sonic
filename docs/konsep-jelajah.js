// Contoh 3D untuk rancangan "Turun ke Pantai" (docs/konsep-jelajah.html). Hanya contoh: permainan yang sudah tayang tidak memakai berkas ini.
// Truk, pegas, mobil penyok, dan kotak memakai modul permainan yang asli, jadi rasa berat dan lompatannya bisa dipercaya.
import * as THREE from 'three';
import { buatStudio } from '../js/studio3d.js';
import { V, S, tenang } from '../js/arena3d.js';
import { mobilDipilih, buatMobil, MOBIL3D } from '../js/mobil3d.js';
import { buatEfek, pasangNos } from '../js/efek3d.js';
import { buatBerat } from '../js/berat3d.js';
import { buatRemuk, WARNA_MOBIL } from '../js/remuk3d.js';
import { tekstur } from '../js/panggung3d.js';
import { nada, hembus, brak, buatMesin, letupan } from '../js/suara3d.js';
import { L, AWAL, AKHIR, LEBAR, LANDAI, Y, di, tanah, proyeksi, lipat, mulus } from './konsep-jalan.js';
import { buatDunia, SURYA, satukan } from './konsep-dunia.js';

const { PI, sin, cos, abs, min, max, hypot, exp, random, sign } = Math, $ = id => document.getElementById(id), SK = .5, LAJU = 7.4;
const kanvas = $('kanvas'), { renderer, scene, matahari, jagaKualitas } = buatStudio(kanvas, { luas: 15, bayangan: 2048 }); renderer.setPixelRatio(min(devicePixelRatio, 1.5));
Object.assign(matahari.shadow.camera, { near: 1, far: 90 }); matahari.shadow.radius = 3; matahari.shadow.normalBias = .05;
const kamera = new THREE.PerspectiveCamera(52, 1, .2, 460), dunia = buatDunia({ scene, matahari, renderer }), efek = buatEfek(scene, kamera, renderer, tenang), mesin = buatMesin();
// Memakai truk dari garasi. Si Durian berbentuk mobil, jadi contohnya memakai truk monster. Bisa dicoba dengan ?truk=naga.
const minta = new URLSearchParams(location.search).get('truk'), idTruk = MOBIL3D[minta] ? minta : mobilDipilih() === 'durian' ? 'landak' : mobilDipilih(), truk = buatMobil(idTruk), mobil = new THREE.Group(), nos = pasangNos(truk); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); scene.add(mobil); mobil.rotation.order = 'YXZ';
const R = buatRemuk(scene, tanah, { efek, tenang, batas: [600, 900] }), Q = buatBerat({ permukaan: (x, z) => R.permukaan(x, z), injak: (x, z, f, dt) => R.injak(x, z, f, dt) });

/* ---------- gerbang soal ---------- */
const WARNA = { merah: '#e0454f', biru: '#2f86d8', kuning: '#ffc91f', hijau: '#46a552' }, bulat = w => `<i style="background:${WARNA[w]}"></i>`;
const SOAL = [
  { s: 128, teks: 'Warna apa berikutnya?', gambar: ['merah', 'biru', 'merah', 'biru'].map(bulat).join('') + '<b>?</b>', jenis: 'warna', pilih: ['biru', 'merah', 'kuning'], benar: 'merah' },
  { s: 262, teks: 'Ada berapa mangga?', gambar: '🥭🥭🥭🥭', jenis: 'teks', pilih: ['3', '4', '5'], benar: '4' },
  { s: 372, teks: 'Mana huruf awal <u>b</u>ola?', gambar: '⚽', jenis: 'teks', pilih: ['b', 'm', 's'], benar: 'b' }
];
const LAJUR = [-2.3, 0, 2.3], gerbang = [];
{
  const kerangka = satukan([[new THREE.TorusGeometry(1.06, .13, 10, 30, PI).rotateY(PI / 2).translate(0, 1.55, 0), '#ffffff'], ...[-1.06, 1.06].flatMap(z => [[new THREE.CylinderGeometry(.13, .15, 1.6, 12).translate(0, .77, z), '#ffffff'], [new THREE.CylinderGeometry(.24, .28, .18, 14).translate(0, .06, z), '#2b2350']])]);
  for (const o of SOAL) for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(), p = di(o.s, LAJUR[i]), isi = o.pilih[i], warna = o.jenis === 'warna' ? WARNA[isi] : ['#2fa89a', '#ff8a2a', '#8b5bd6'][i], mat = S(warna, .45, { vertexColors: true, transparent: true }), m = new THREE.Mesh(kerangka, mat); m.castShadow = true;
    const papan = new THREE.Mesh(new THREE.CircleGeometry(.72, 36), new THREE.MeshBasicMaterial({ transparent: true, map: tekstur(256, 256, (k, w) => { k.fillStyle = '#fffaf0'; k.beginPath(); k.arc(128, 128, 122, 0, 7); k.fill(); k.lineWidth = 12; k.strokeStyle = '#2b2350'; k.stroke(); if (o.jenis === 'warna') { k.fillStyle = warna; k.beginPath(); k.arc(128, 128, 72, 0, 7); k.fill(); } else { k.fillStyle = '#2b2350'; k.font = '800 168px ui-rounded,Nunito,"Trebuchet MS",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(isi, 128, 140); } }).t })); papan.position.set(-.12, 3.25, 0); papan.rotation.y = -PI / 2;
    g.add(m, papan); g.position.set(p.x, p.y, p.z); g.rotation.y = p.a; scene.add(g); gerbang.push({ g, m, papan, o, i, isi, goyang: 0, buka: 0 });
  }
}

/* ---------- isi jalan ---------- */
let bintang = []; const gBintang = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .16 : .34, a = PI / 2 + i * PI / 5; s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }).translate(0, 0, -.04); })(), LETAK = [];
for (const [a, b, c] of [[24, 42, 0], [52, 66, 1.4], [92, 112, -1.2], [146, 166, 1], [180, 200, -1.4], [232, 250, 0], [282, 306, 1.2], [345, 360, -1], [388, 404, 0]]) for (let s = a; s <= b; s += 3.2) LETAK.push([s, c * sin((s - a) / (b - a) * PI)]);
for (const [b] of LANDAI) for (const k of [2.4, 4, 5.6]) LETAK.push([b + k, 0, 1.75 - abs(k - 4) * .22]);
const kolamBintang = new THREE.InstancedMesh(gBintang, S(0xffc91f, .3, { emissive: 0xff9d00, emissiveIntensity: .35 }), LETAK.length); kolamBintang.frustumCulled = false; scene.add(kolamBintang);
function pasangIsi() {
  R.kosongkan?.(); bintang = LETAK.map(([s, d, h = 0]) => { const p = di(s, d); return { x: p.x, y: p.y + .85 + h, z: p.z, ada: 1 }; });
  const taruh = (j, s, d, o = {}) => { const p = di(s, d); return R.tambah(j, p.x, p.z, { putar: p.a, ...o }); };
  for (const [b] of LANDAI) for (let i = 0; i < 3; i++) taruh('mobil', b + 2 + i * 1.25, 0, { putar: di(b).a + PI / 2, w: WARNA_MOBIL[(i + b) % 6] });
  for (const [s, d] of [[46, -1.6], [112, 1.6], [172, -1.5], [238, 1.6], [300, -1.7], [352, 1.4]]) for (let k = 0; k < 3; k++) { const a = taruh('kotak0', s, d + (k - 1) * .74, { s: .7 }); if (k < 2) { const p = di(s, d + (k - .5) * .74); R.tambah('kotak0', p.x, p.z, { putar: p.a, s: .7, tumpu: a }); } }
  for (const [s, d] of [[60, -2.2], [100, 2.4], [186, 2.2], [246, -2.2], [316, 2.3]]) for (let k = 0; k < 3; k++) taruh('kerucut', s + k * 1.3, d); for (const [s, d] of [[154, -2.1], [290, 2], [396, -2.2], [398, 2.2]]) for (let k = 0; k < 2; k++) taruh('tong', s + k * .8, d, { w: ['#e0454f', '#2fa89a'][k] });
  for (const g of gerbang) { g.goyang = g.buka = 0; g.g.visible = true; g.m.material.opacity = g.papan.material.opacity = 1; } for (const o of SOAL) { o.selesai = false; o.meleset = 0; }
}

/* ---------- jarak dan pesan ---------- */
{ const w = 300, h = 46, y1 = Y[0], t = Array.from({ length: 61 }, (_, i) => { const s = i / 60 * AKHIR; return `${(s / AKHIR * w).toFixed(1)} ${(6 + (1 - lipat(Y, s) / y1) * (h - 14)).toFixed(1)}`; }); $('jarak').innerHTML = `<svg viewBox="-10 -6 320 60" aria-hidden="true"><path d="M${t.join('L')}" fill="none" stroke="#2b2350" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M${t.join('L')}" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="296" y="26" font-size="20" text-anchor="middle">🏖️</text><circle id="titik" r="8" fill="#ffd23f" stroke="#2b2350" stroke-width="3"/></svg>`; }
const titikJarak = s => { const u = min(1, s / AKHIR); $('titik').setAttribute('cx', u * 300); $('titik').setAttribute('cy', 6 + (1 - lipat(Y, s) / Y[0]) * 32); };
const pesan = (t, g = '') => { $('atas').classList.toggle('kosong', !t); if (!t) return; $('teks').innerHTML = t; $('gambar').innerHTML = g; $('gambar').hidden = !g; };

/* ---------- kemudi: geser jari ke kiri atau kanan, truk berjalan sendiri ---------- */
let jari = 0, tuju = 0, tekan = false; const panah = new Set(), arahkan = e => { const r = kanvas.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * 2 - 1, k = min(1, 520 / r.width); jari = max(-1, min(1, u / (k * .72))); };
kanvas.addEventListener('pointerdown', e => { tekan = true; try { kanvas.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } arahkan(e); if (!main) mulai(); }); kanvas.addEventListener('pointermove', e => { if (tekan) arahkan(e); }); for (const n of ['pointerup', 'pointercancel']) kanvas.addEventListener(n, () => { tekan = false; });
addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { panah.add(e.key); e.preventDefault(); } }); addEventListener('keyup', e => panah.delete(e.key));

/* ---------- permainan ---------- */
let main = false, tamat = 0, t = 0, dorong = 0, beban = 0, skor = 0, sLalu = 0, soalKini = null, lambat = 1, dUdara = false, sorak = 0, laju = 0;
const P = { s: AWAL, d: 0 }, skorkan = () => { $('skor').textContent = '⭐ ' + skor; };
function ulang() { pasangIsi(); const p = di(AWAL); Q.taruh(p.x, p.z, p.a); jari = tuju = 0; main = false; tamat = 0; dorong = beban = laju = 0; skor = 0; soalKini = null; segera = true; skorkan(); pesan('Ayo turun ke pantai!'); $('mulai').hidden = false; $('mulai').textContent = '▶ Jalan!'; }
function mulai() { if (tamat) ulang(); main = true; $('mulai').hidden = true; nada(520); pesan('Geser jarimu ke kiri dan kanan'); jedaPesan = 4; }
$('mulai').onclick = mulai;
R.saatTruk = (o, keras) => { if (o.jenis.startsWith('kotak') && keras > 1.8) { R.pecah(o, V(Q.vx, 0, Q.vz).multiplyScalar(.6), .9); hembus(1500, .16, .22, 300); goncang(.12); beban = min(.4, beban + .07); } else if (keras > 1.4) nada(150 + random() * 60, .07); };
R.saatInjak = o => { brak(); goncang(.2); skor += 1; skorkan(); for (let i = 0; i < 8 && !tenang; i++) efek.gumpal(V(o.p.x, o.p.y + .3, o.p.z), V((random() - .5) * 3 + Q.vx * .4, 1.2 + random() * 2, (random() - .5) * 3 + Q.vz * .4), ['#cfe9f5', '#dfe6ec', '#8a93a5'][i % 3], .035); };
const konfeti = (x, y, z, n = 46) => { for (let i = 0; i < n; i++) efek.gumpal(V(x, y, z), V((random() - .5) * 7, 2 + random() * 4.5, (random() - .5) * 7), Object.values(WARNA)[i % 4], .05 + random() * .04); };
function lewatGerbang(o) {
  let g = null; for (const q of gerbang) if (q.o === o && (!g || abs(P.d - LAJUR[q.i]) < abs(P.d - LAJUR[g.i]))) g = q; const p = g.g.position;
  if (g.isi === o.benar) { o.selesai = true; dorong = 1.6; skor += 5; skorkan(); [523, 659, 784, 1047].forEach((f, i) => nada(f, .25, i * .09)); letupan(); nos.letup(); konfeti(p.x, p.y + 2, p.z); pesan('Pas! NOS menyala!'); }
  else { o.selesai = true; o.meleset++; g.goyang = 1; beban = .55; nada(196, .16); nada(147, .26, .1); goncang(.15); pesan(`Boing! Yang pas: ${o.jenis === 'warna' ? bulat(o.benar) : o.benar}`); }
  soalKini = null; jedaPesan = 2.2;
}
let jedaPesan = 0, trauma = 0; const goncang = k => { trauma = min(1, trauma + k); };

/* ---------- kamera di belakang truk ---------- */
// Kamera mengikuti arah jalan di depan, bukan arah badan truk, jadi belokan kecil tidak menggoyang gambar. Naik-turun tanah diredam terpisah.
const K = { x: 0, y: 0, z: 0, a: 0, fov: 52, lx: 0, ly: 0, lz: 0 }, pegas = {}; let segera = true, tegak = false;
const halusi = (n, tujuan, k, dt) => { const o = pegas[n] ||= { x: tujuan, v: 0 }; if (segera) { o.x = tujuan; o.v = 0; return tujuan; } const w = 2 * k, a = w * w / 4; const e = exp(-k * dt), c = (o.x - tujuan), q = (o.v + k * c) * dt; o.v = (o.v - k * q) * e; o.x = tujuan + (c + q) * e; return o.x; };
function kameraMaju(dt) {
  const s = P.s, depan = di(s + 5.5 + laju * .35, 0), kini = di(s, 0), beda = ((depan.a - (pegas.a?.x ?? depan.a) + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, aT = (pegas.a?.x ?? depan.a) + beda, a = halusi('a', segera ? kini.a : aT, 2.6, dt), jauh = tegak ? 7.6 : 6.4, tinggi = tegak ? 3.9 : 3;
  const d = halusi('d', P.d * .72, 4, dt), y = halusi('y', max(lipat(Y, s), Q.y * .35 + lipat(Y, s) * .65), 5, dt), turun = halusi('turun', lipat(Y, s + 8) - lipat(Y, s), 2.4, dt), maju = halusi('maju', laju * .05 + dorong * .3, 2.5, dt), x0 = kini.x - kini.tz * d, z0 = kini.z + kini.tx * d, c = cos(a), q = -sin(a), j = jauh + maju;
  if (tamat) { const u = mulus(tamat, 0, 4) * .95, c1 = cos(a + u), q1 = -sin(a + u); K.x = x0 - c1 * j; K.z = z0 - q1 * j; K.y = max(y + tinggi - .6 * u, tanah(K.x, K.z) + 1); } else { K.x = x0 - c * j; K.z = z0 - q * j; K.y = max(y + tinggi - turun * .28, tanah(K.x, K.z) + 1); } kamera.position.set(K.x, K.y, K.z); { const l = tamat ? 4.2 * (1 - mulus(tamat, 0, 2.5)) : 4.2; kamera.lookAt(x0 + c * l, y + 1.05 + turun * .42, z0 + q * l); }
  trauma = max(0, trauma - dt * 1.8); if (!tenang && trauma) { const g = trauma * trauma * .12; kamera.position.y += g * sin(t * 47); kamera.rotation.z += g * .08 * sin(t * 39); }
  const f = (tegak ? 58 : 46) + (tenang ? 0 : halusi('fov', dorong > 0 ? 7 : max(0, laju - 5) * .7, 2.2, dt)); if (abs(f - kamera.fov) > .01) { kamera.fov = f; kamera.updateProjectionMatrix(); } segera = false;
  // Bayangan ikut truk dan digeser per titik gambar supaya tepinya tidak berkedip.
  const u = 30 / 2048 * 8, m = matahari.target.position; m.set(Math.round((x0 + c * 7) / u) * u, Math.round(lipat(Y, s) / u) * u, Math.round((z0 + q * 7) / u) * u); matahari.position.copy(m).addScaledVector(SURYA, 45);
}

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), uk = V(1, 1, 1), pv = V(0, 0, 0);
function langkah(dt) {
  t += dt; { const p = proyeksi(Q.x, Q.z); P.s = p.s; P.d = p.d; } const s = P.s; jedaPesan = max(0, jedaPesan - dt);
  // Soal: truk melambat sendiri menjelang gerbang supaya anak sempat berpikir.
  const o = SOAL.find(o => !o.selesai && s > o.s - 46 && s < o.s); if (o && o !== soalKini && main) { soalKini = o; pesan(o.teks, o.gambar); nada(660, .12); nada(880, .16, .12); } if (o && s > o.s - .5) lewatGerbang(o); if (!soalKini && !jedaPesan && main) pesan('');
  lambat += ((o ? .5 + .3 * mulus(o.s - s, 26, 46) : 1) - lambat) * (1 - exp(-dt * 1.6)); dorong = max(0, dorong - dt); beban = max(0, beban - dt * .5);
  if (panah.size) jari = max(-1, min(1, jari + (panah.has('ArrowRight') - panah.has('ArrowLeft')) * dt * 2.2));
  // Jari menentukan letak truk di lebar jalan. Tujuannya dihaluskan, lalu truk menyetir ke titik di depannya.
  const ingin = jari * (LEBAR - .75) * (o && s > o.s - 14 ? .92 : 1); tuju += (ingin - tuju) * (1 - exp(-dt * 7)); const selesai = s > AKHIR; if (selesai && main && !tamat) { tamat = .01; main = false; [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, .3, i * .12)); pesan('Sampai di pantai!'); jedaPesan = 9; }
  if (tamat) tamat += dt; if (tamat && tamat < 3 && (sorak -= dt) < 0) { sorak = .5; const p = di(AKHIR + 8, (random() - .5) * 7); konfeti(p.x, p.y + 2.5, p.z, 30); } if (tamat > 3 && $('mulai').hidden) { $('mulai').textContent = '↻ Main lagi'; $('mulai').hidden = false; }
  const maks = main ? (LAJU * lambat + (dorong > 0 ? 3.2 * min(1, dorong) : 0)) * (1 - beban) : 0, lihat = 3 + max(0, Q.v) * .42, p = di(min(L - 1, s + lihat), max(-LEBAR + .7, min(LEBAR - .7, tuju)));
  if (main || abs(Q.v) > .1 && !tamat) Q.kemudi(dt, p.x - Q.x, p.z - Q.z, maks, false, 7, true); else Q.lepas(dt);
  // Bibir landaian: lompatan lurus dan sedikit dibantu supaya terasa melayang.
  if (!Q.terbang) for (const [b, c, w] of LANDAI) if (sLalu < b - .55 && s >= b - .55 && abs(P.d - c) < w && Q.v > 3) { Q.lompat(3.5, di(b + 5).a); hembus(500, .4, .16, 1400); nada(392, .12); nada(587, .2, .1); } sLalu = s;
  R.truk = { x: Q.x, y: Q.y, z: Q.z, c: cos(Q.a), s: sin(Q.a), vx: Q.vx, vy: Q.vy, vz: Q.vz, va: Q.va }; Q.maju(dt); R.maju(dt); if (abs(P.d) > LEBAR - .5) { const c = di(s, sign(P.d) * (LEBAR - .5)), k = 1 - exp(-dt * 6); Q.x += (c.x - Q.x) * k; Q.z += (c.z - Q.z) * k; }
  if (Q.jatuh) { const k = min(1, Q.jatuh / 4); if (k > .2) { goncang(.3 * k); nada(82, .2); hembus(420, .25, .2 * k, 120); if (!tenang) for (let i = 0; i < 12; i++) efek.asap(V(Q.x, Q.y + .1, Q.z), V(cos(i) * 2.6, .4, sin(i) * 2.6), .6, '#e9d3b4', .9, .4); } Q.jatuh = 0; }
  laju += (Q.v - laju) * (1 - exp(-dt * 4)); mobil.position.set(Q.x, Q.y, Q.z); mobil.rotation.set(Q.guling * -1, Q.a, Q.miring);
  const api = dorong > 0 ? 1 : main && Q.v > 1 ? .22 : 0; truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * Q.v / SK / truk.jari * dt; }); pegasRoda(); nos.maju(dt, t, api, efek, SK, tenang); truk.gerak?.(dt, tenang ? 0 : abs(Q.v) / SK, t, nos.nilai()); { const b = Q.badan, k = tenang ? .3 : 1; if (truk.sandar) truk.sandar(b.y / SK * k); truk.badan.rotation.z = b.p * k; truk.badan.rotation.x = b.r * k; }
  if (!Q.terbang && Q.v > 3 && !tenang && random() < dt * 9) { const r = Q.roda[2 + (random() * 2 | 0)]; efek.asap(V(r.x, r.g + .08, r.z), V(-Q.vx * .12, .35, -Q.vz * .12), .34, s > L - 80 ? '#f2dcae' : '#cdbfae', .7, .22); } mesin.atur(main ? min(1, .25 + Q.v / 12) : .08, dorong > 0 ? 1 : 0);
  bintang.forEach((b, i) => { if (b.ada === 1 && abs(b.x - Q.x) + abs(b.z - Q.z) < 3 && hypot(b.x - Q.x, (b.y - Q.y - .7) * .8, b.z - Q.z) < 1.15) { b.ada = .99; skor++; skorkan(); nada(880 + skor % 5 * 110, .1); } if (b.ada < 1 && b.ada > 0) { b.ada = max(0, b.ada - dt * 4); b.y += dt * 4; } kolamBintang.setMatrixAt(i, m4.compose(pv.set(b.x, b.y + sin(t * 2.4 + i) * .07, b.z), q4.setFromEuler(e4.set(0, t * 2 + i * .4, 0)), uk.setScalar(max(.0001, b.ada)))); }); kolamBintang.instanceMatrix.needsUpdate = true;
  for (const g of gerbang) { if (g.goyang > 0) { g.goyang = max(0, g.goyang - dt * .8); g.g.rotation.z = sin(t * 17) * g.goyang * .12; } if (g.o.selesai && P.s > g.o.s + 3) { g.g.visible = false; } else { const k = 1 - mulus(P.s, g.o.s - 3.4, g.o.s + .6) * .75; g.papan.material.opacity = k; } }
  dunia.maju(tenang ? 0 : dt, kamera); efek.maju(dt, tanah, 0, 0); kameraMaju(dt); titikJarak(s);
}
// Roda mengikuti pegasnya masing-masing.
function pegasRoda() { const setir = Math.atan(Q.belok * .625) * .8, k = truk.gardan ? 1 : .45; truk.roda.forEach((r, i) => { const w = Q.roda[i]; r.position.y = truk.jari + w.y / SK * k; r.rotation.y = (r.userData.arah < 0 ? PI : 0) + (w.lx > 0 ? setir : -setir * .4) * k; }); truk.gardan?.forEach((g, i) => { const a = Q.roda[i * 2].y / SK, b = Q.roda[i * 2 + 1].y / SK; g.position.y = truk.jari + (a + b) / 2; g.rotation.x = -Math.atan((a - b) / 1.96); }); }

function ukuran() { const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); kamera.aspect = w / h; tegak = w / h < .9; kamera.updateProjectionMatrix(); }
addEventListener('resize', ukuran); new ResizeObserver(ukuran).observe(kanvas); kanvas.addEventListener('ketajaman', ukuran); ukuran(); ulang();
const timer = new THREE.Timer(); timer.connect(document); let halus = 1 / 60, utang = 0; const ratakan = dt => { if (dt > .1) { utang = 0; return .05; } halus += (dt - halus) * .12; utang += dt - halus; const b = max(-halus * .3, min(halus * .3, utang * .1)); utang -= b; return halus + b; };
let tampak = true; new IntersectionObserver(e => { tampak = e[0].isIntersecting; if (!tampak) mesin.diam(); }).observe(kanvas);
renderer.setAnimationLoop(() => { timer.update(); const dt = max(timer.getDelta(), 0); if (!tampak) return; jagaKualitas(dt); langkah(min(ratakan(dt), .05)); renderer.render(scene, kamera); });
window.jelajah = { Q, P, R, SOAL, LAJUR, renderer, scene, kamera, langkah, ulang, mulai, setir: v => { jari = v; }, info: () => ({ s: +P.s.toFixed(1), d: +P.d.toFixed(2), v: +Q.v.toFixed(1), skor, tamat, terbang: Q.terbang }) };

// Reli lumpur: tiga truk, tiga rintangan bersoal, lalu Lompatan Turbo. Dipakai Reli Rawa dan setiap kota di peta.
// Jawaban benar membuka rintangan dan mengisi NOS. Jawaban meleset hanya memercikkan lumpur. Tidak ada kalah dan waktu.
import * as THREE from 'three';
import { $, V, S, tenang, acak, buatArena } from './arena3d.js';
import { MOBIL3D, buatMobil, mobilDipilih } from './mobil3d.js';
import { nada, buatMesin, buatSorak, letupan, hembus, cebur, brak } from './suara3d.js';
import { label, modus, KATA } from './bahasa3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { buatMusik } from './musik3d.js';
import { buatMedan, buatRumput, teksturButir } from './medan3d.js';
import { buatSoal, tingkatSoal, BATU } from './soal3d.js';
import { buatIkon } from './ikon3d.js';
import { buatDek, buatLaut, cekung, ombak, buatSuramadu, buatPinisi, buatKarst, buatKarapan, buatPerahu, buatRakit, buatDerek, buatGedung, buatFeri, buatPelampung, buatTitian } from './khas3d.js';
import { buatPenonton, buatTribun, kerumunan } from './penonton3d.js';
import { DUNIA, batuan } from './dunia3d.js';
import { DUNIA_LANJUT } from './dunia-lanjut3d.js';
import { buatRintanganKhas, tanjakBatu } from './rintangan3d.js';

const SK = .5, G = 13, LAJUR = [1.75, -.25, -2.2], { min, max, abs, sin, cos, exp, PI } = Math, halus = THREE.MathUtils.smoothstep;
// Susunan jalan bawaan: tiga rintangan, tempat berhenti untuk turbo, tanjakan, tumpukan ban, dan garis akhir. Kota boleh memakai susunannya sendiri lewat `jalur`.
const JALUR = {
  X: [31, 67, 102], TURBO: 117, LOMPAT: [122.4, 126.4], TUMPUK: [128, 135.5], AKHIR: 172, UJUNG: 194,
  GUNDUK: [[9, 2.8, .75], [16.5, 2.4, .9], [41, 2.8, 1.05], [55, 2.2, .5], [59, 2.2, .6], [77, 3, 1.15], [90, 1.7, .42], [93.6, 1.7, .42], [139.5, 4, 1.25]],
  KUBANG: [[20.5, 25.5], [46, 51.5], [82, 87], [146, 151]]
};
// Truk bersayap turun perlahan (satuan per detik) sehingga melompat lebih jauh.
const SAYAP = { capung: 2.45, naga: 2 };
const TRUK = Object.keys(MOBIL3D).filter(k => k !== 'durian');

export const RAWA = {
  id: 'rawa', pilihJenis: true,
  rintangan: [['jembatan', 'pola'], ['teman', 'jumlah'], ['tembok', 'kata']], tema: {}
};

export function mulai(opsi = RAWA) {
  const warna = opsi.warna || {}, daftarR = opsi.rintangan, { X, TURBO, LOMPAT, TUMPUK, AKHIR, UJUNG, GUNDUK, KUBANG } = { ...JALUR, ...opsi.jalur }, PUNCAK = LOMPAT[1] + 9;
  // laut: { muka, daftar: [[awal, akhir]] }. jembatan: { awal, akhir, celah, menara, tinggi }. rakit: [[awal, akhir, tinggi]].
  // naik: [[awal, akhir, beda tinggi]] lereng atau undakan. perahuPijak: [[awal, akhir]]. pantul: [x] tifa di jalan. gua: [awal, akhir] gelap. surya: [awal, akhir] matahari di atas kepala.
  // apung: [[awal, akhir]] titian yang naik turun di atas ombak. malam dan selam: [awal, akhir] langit gelap berbintang, atau suasana di bawah laut.
  const APUNG = opsi.apung || [], SELAM = opsi.selam, diApung = x => APUNG.some(([a, b]) => x > a && x < b);
  const NAIK = opsi.naik || [], PIJAK = opsi.perahuPijak || [], pantul = (opsi.pantul || []).map((x, i) => ({ x, i, u: 0 })), BATUX = daftarR.map(([r], i) => r === 'batu' ? X[i] : null).filter(x => x !== null);
  const LT = opsi.laut?.daftar || [], MUKA = opsi.laut?.muka ?? -9, JB = opsi.jembatan, RAKIT = opsi.rakit || []; let jamLaut = 0;
  const diLaut = (x, r = 0) => LT.some(([a, b]) => x > a - r && x < b + r), diDek = x => !!JB && x >= JB.awal && x <= JB.akhir;
  const lereng = x => NAIK.reduce((y, [a, b, h]) => y + h * halus(x, a, b), 0), luar = x => cekung(x, LT) + lereng(x);
  // Tinggi tanah di samping jalan: lereng melandai ke rumput. Sawah dibuat berundak.
  const samping = (x, z) => { const h = lereng(x), k = abs(z); if (h < .01) return 0; let y = h * (1 - halus(k, 5.4, z < 0 ? 19 : 12.5)); if (opsi.sawah) { const q = y / opsi.sawah, i = Math.floor(q + .001); y = (i + halus(q - i, .72, 1)) * opsi.sawah; } return y; };
  const arena = buatArena({ luas: 7.5, pohon: 78, jarakPohon: max(2.3, (UJUNG + 30) / 78), pinus: opsi.pinus, kabut: opsi.kabut, pantai: opsi.laut?.pantai, awalPohon: -14, jarakPohon: 2.7, jauhPohon: 8.2, celah: 5.2, kelapa: opsi.kelapa, musik: true, warna, laut: LT, dasarLaut: x => cekung(x, LT), rentang: [-130, 280] }), { scene, taruh, pesan, lihat } = arena, efek = buatEfek(scene, arena.kamera, arena.renderer, tenang), mesin = buatMesin(), sorak = buatSorak(), musik = buatMusik(opsi.musik || opsi.id);
  const tema = { ...opsi.tema };
  const jurang = daftarR.map(([r], i) => r === 'jembatan' || r === 'angkat' ? [X[i] - 2.7, X[i] + 2.7, 1.5] : null).filter(Boolean), kubang = [...KUBANG, ...daftarR.map(([r], i) => r === 'teman' ? [X[i] - .4, X[i] + 5.2] : null).filter(Boolean)];
  const dasar = x => {
    let y = GUNDUK.reduce((y, [c, w, h]) => y + (abs(x - c) < w ? h * .5 * (1 + cos(PI * (x - c) / w)) : 0), .04) + lereng(x);
    if (x > LOMPAT[0] && x < LOMPAT[1] + .5) { const t = (x - LOMPAT[0]) / (LOMPAT[1] - LOMPAT[0]); y += x < LOMPAT[1] ? 1.65 * t * t * (1.5 - .5 * t) : 1.65 * (1 - (x - LOMPAT[1]) / .5); }
    if (diDek(x)) y += JB.tinggi * halus(x, JB.awal + 1, JB.awal + 15) * (1 - halus(x, JB.akhir - 20, JB.akhir - 7)); return y;
  };
  const darat = x => (diDek(x) && diLaut(x) ? .04 : diDek(x) ? min(dasar(x), .04) - .1 * halus(x, JB.awal, JB.awal + 1.5) * (1 - halus(x, JB.akhir - 1.5, JB.akhir)) : dasar(x)) + cekung(x, LT);
  const terapung = x => MUKA - .44 + ombak(x, 0, jamLaut), tinggiRakit = x => { for (const [a, b, h] of RAKIT) if (x > a && x < b) { const t = (x - a) / (b - a); return MUKA - .5 + (h + .5) * t * t * (1.5 - .5 * t) * 1; } return tinggiPijak(x); };
  // Perahu lebar: lantainya sedikit menanjak supaya truk melompat ke perahu berikutnya.
  function apungY(x) { let y = .04; for (const [a, b] of APUNG) { const k = halus(x, a - 1.5, a + 4) * (1 - halus(x, b - 4, b + 1.5)); y += (MUKA + .52 + 2.2 * ombak(x, 0, jamLaut) - .04) * k; } return y; }
  function tinggiPijak(x) { if (APUNG.some(([a, b]) => x > a - 1.6 && x < b + 1.6)) return apungY(x); for (const [a, b] of PIJAK) if (x > a && x < b) return MUKA + .62 + ombak((a + b) / 2, 0, jamLaut) * .6 + .55 * ((x - a) / (b - a)) ** 2; return -99; }
  const diAir = x => diLaut(x, 1) && !diDek(x) && darat(x) < terapung(x) && tinggiRakit(x) < terapung(x);
  const basah = x => kubang.some(([a, b]) => x > a && x < b), di = (x, a, b, r) => halus(x, a - r, a + r) * (1 - halus(x, b - r, b + r));
  // Tinggi yang diinjak roda: jembatan rata, kubangan sedikit tenggelam, tumpukan ban bisa dilindas.
  const injak = x => { if (diDek(x)) return dasar(x); if (diLaut(x, 1.6)) return max(darat(x), terapung(x), tinggiRakit(x)); let y = dasar(x); for (const [a, b] of kubang) y -= .13 * di(x, a, b, .5); for (const [a, b] of jurang) y += .1 * di(x, a, b, .3); for (const c of BATUX) y += tanjakBatu(x, c); return y + (TUMPUK ? .72 * di(x, TUMPUK[0], TUMPUK[1], .5) : 0); };
  const ruas = []; { let a = -18; for (const [p, q] of LT) { ruas.push([a, p + 5]); a = q - 5; } ruas.push([a, UJUNG]); }
  const isiRuas = d => ([a, b]) => d.filter(k => k[0] >= a - 1 && k[1] <= b + 1), PT = opsi.laut?.pantai || 0, pasirDi = LT.length || SELAM ? x => LT.reduce((k, [a, b]) => max(k, halus(x, a - 6, a - 2) * (1 - halus(x, b + 2 + PT, b + 6 + PT))), SELAM ? halus(x, SELAM[0] - 5, SELAM[0] + 1) * (1 - halus(x, SELAM[1] - 1, SELAM[1] + 5)) : 0) : null;
  const medanRuas = ruas.map(r => buatMedan(scene, { tanah: LT.length || JB ? darat : dasar, mulai: r[0], akhir: r[1], setengah: 3.9, kubang: isiRuas(kubang)(r), jurang: isiRuas(jurang)(r), lajur: LAJUR, warna, pasir: pasirDi, luar }));
  const medan = { maju(dt) { medanRuas.forEach(m => m.maju(dt)); }, tinggi(x, z) { if (diDek(x)) return dasar(x); const i = ruas.findIndex(([a, b]) => x >= a && x <= b), y = i < 0 ? -9 : medanRuas[i].tinggi(x, z); return diLaut(x, 1) ? max(y, MUKA) : y; } };
  ruas.forEach(([a, b], i) => buatRumput(scene, { mulai: max(-14, a + (i ? 9 : 0)), akhir: b - (i < ruas.length - 1 ? 9 : 0), tepi: 5, n: Math.round((opsi.rumput ?? 420) * (b - a) / (UJUNG + 18)), warna: warna.semak, dasar: samping }));
  // Lereng di kiri dan kanan jalan, dan pohon yang ikut naik.
  if (NAIK.length) {
    const a = min(...NAIK.map(n => n[0])) - 1, b = max(...NAIK.map(n => n[1])) + 1, NX = Math.ceil((b - a) / .5), pos = [], uv = [], col = [], idx = [], c = new THREE.Color(), hijau = new THREE.Color(warna.rumput || 0x6fae55), tebing = new THREE.Color(opsi.sawah ? 0x8a6a3c : warna.rumput || 0x6fae55), muda = new THREE.Color(opsi.sawah ? 0xa9cf52 : warna.rumput || 0x6fae55);
    for (const s of [-1, 1]) { const zs = Array.from({ length: 27 }, (_, j) => 5.1 + j / 26 * (s < 0 ? 14.4 : 7.8)), o = pos.length / 3, W = zs.length; for (let i = 0; i <= NX; i++) { const x = a + (b - a) * i / NX; zs.forEach((z, j) => { const y = samping(x, s * z), t = opsi.sawah ? min(1, (abs(samping(x + .3, s * z) - samping(x - .3, s * z)) + abs(samping(x, s * (z + .3)) - samping(x, s * (z - .3)))) * 2.4) : 0; pos.push(x, y - (j === W - 1 || lereng(x) < .01 ? .06 : 0) - (j ? 0 : .06), s * z); uv.push(x / 4.9, z / 4.9); c.copy(hijau).lerp(muda, .8).lerp(tebing, t).multiplyScalar(opsi.sawah ? 1 : .94 + .1 * sin(x * .7 + z)); col.push(c.r, c.g, c.b); if (i && j) { const q = o + i * W + j; s > 0 ? idx.push(q - W - 1, q - 1, q - W, q - W, q - 1, q) : idx.push(q - W - 1, q - W, q - 1, q - W, q, q - 1); } }); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); taruh(g, S(0xffffff, .95, { vertexColors: true, map: teksturButir(), side: THREE.DoubleSide }), false);
    const m4 = new THREE.Matrix4(); for (const k of arena.pohon) for (let i = 0; i < k.count; i++) { k.getMatrixAt(i, m4); const y = samping(m4.elements[12], m4.elements[14]); if (y) { m4.elements[13] += y - .1; k.setMatrixAt(i, m4); } }
  }
  if (JB && !JB.menara) buatDek(scene, { ...JB, dek: dasar, muka: LT.length ? MUKA : 0 });
  const lepasTitian = APUNG.length ? buatTitian(scene, APUNG, apungY, daftarR.map(([r], i) => r === 'titian' ? [X[i] - 2.4, X[i] + 2.4] : null).filter(Boolean)) : null;
  const laut = LT.length ? buatLaut(scene, LT, MUKA, opsi.laut.warna) : null;
  RAKIT.forEach(([a, b]) => buatRakit(scene, a, b, tinggiRakit));
  const singkirkan = (x, r, zmin = -99) => { const m4 = new THREE.Matrix4(), v = V(0, 0, 0); for (const k of arena.pohon) for (let i = 0; i < k.count; i++) { k.getMatrixAt(i, m4); v.setFromMatrixPosition(m4); if (abs(v.x - x) < r && v.z > zmin && m4.elements[5]) k.setMatrixAt(i, m4.makeScale(0, 0, 0)); } };
  // Ikon kota berdiri di awal, tengah, dan akhir trek. Pohon di sekitarnya disingkirkan.
  if (opsi.ikonKota) { const asli = buatIkon(opsi.ikonKota); for (const x of opsi.tempatIkon || [10, 48, AKHIR + 8]) { const g = asli.clone(); g.scale.setScalar(3.1); g.position.set(x, -.05, -9.3); g.rotation.y = -.12; scene.add(g); singkirkan(x, 5.6); } }

  /* ---------- hiasan trek ---------- */
  const ban = new THREE.LatheGeometry([[.2, -.13], [.25, -.17], [.34, -.17], [.4, -.11], [.41, 0], [.4, .11], [.34, .17], [.25, .17], [.2, .13], [.2, -.13]].map(([r, y]) => new THREE.Vector2(r, y)), 16), putih = new THREE.Color(0xf4efe4), merah = new THREE.Color(0xd8283c), hitam = new THREE.Color(0x26252c);
  const letakBan = []; for (let i = 0; i < (UJUNG + 6) / 2; i++) { const x = -8 + (i >> 1) * 4; if (X.some(q => abs(x - q) < 6) || diLaut(x, 2) || diDek(x) || opsi.gua && x > opsi.gua[0] && x < opsi.gua[1] || SELAM && x > SELAM[0] - 2 && x < SELAM[1] + 2) continue; letakBan.push([x, .16, i % 2 ? 4.55 : -4.55, 0, (i >> 1) % 2 ? putih : merah]); }
  if (TUMPUK) for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) letakBan.push([TUMPUK[0] + .3 + i * .86 + (j % 2) * .2, .22 + (i + j) % 2 * .3, -3.4 + j * .84, (i * 7 + j * 3) % 5 * .09, hitam]);
  const banyakBan = new THREE.InstancedMesh(ban, S(0xffffff, .75), letakBan.length), alat = new THREE.Object3D();
  letakBan.forEach(([x, y, z, m, c], i) => { alat.position.set(x, dasar(x) + y, z); alat.rotation.set(m, i, m); alat.updateMatrix(); banyakBan.setMatrixAt(i, alat.matrix); banyakBan.setColorAt(i, c); }); banyakBan.receiveShadow = true; scene.add(banyakBan);
  const tekstur = (w, h, isi) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const ulang = o => { g.clearRect(0, 0, w, h); isi(g, w, h, o); t.needsUpdate = true; }; ulang({}); return { t, ulang }; };
  function gerbang(x, tulisan, w1, w2) {
    const { t } = tekstur(1024, 160, (g, W, H) => { g.fillStyle = w1; g.fillRect(0, 0, W, H); g.fillStyle = w2; for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) for (const s of [0, W - 192]) if (i < 8) g.fillRect(s + i * 24, j * 24 + (H - 48), 24, 24); g.fillStyle = '#fff'; let u = 104; g.font = `900 ${u}px ui-rounded,"Trebuchet MS",sans-serif`; u = min(u, u * 940 / g.measureText(tulisan).width); g.font = `900 ${u}px ui-rounded,"Trebuchet MS",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tulisan, W / 2, H * .46); });
    for (const z of [-4.7, 4.7]) taruh(new THREE.CylinderGeometry(.16, .2, 4.7, 20).translate(x, 2.3, z), S(0xf3efe6, .4));
    // Papan melengkung menghadap truk yang datang dan kamera.
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5 }); for (const s of [1, -1]) { const p = taruh(new THREE.PlaneGeometry(9.6, 1.4), m); p.position.set(x + s * .07, 4.3, 0); p.rotation.y = s * PI / 2; } taruh(new THREE.BoxGeometry(.12, 1.44, 9.6).translate(x, 4.3, 0), S(0x2b2350, .5));
  }
  /* ---------- pemandangan khas dan penonton ---------- */
  const H = opsi.hias || {}, hidupkan = [], orang = [];
  if (H.karst) buatKarst(scene, H.karst); if (H.derek) buatDerek(scene, H.derek); if (H.gedung) buatGedung(scene, H.gedung);
  if (H.pinisi) for (const [x, z, s, r] of H.pinisi) { const k = buatPinisi(scene, s); k.g.position.set(x, MUKA + .25, z); k.g.rotation.y = r; hidupkan.push((dt, t) => { k.g.position.y = MUKA + .3 + ombak(x, z, t); k.maju(dt, t, tenang); }); }
  if (H.feri) { const [a, b] = [LT[0][0] + 12, LT[0][1] - 12], f = buatFeri(scene, H.feri, MUKA); hidupkan.push((dt, t) => f.maju(tenang ? 0 : dt, t, a, b)); }
  if (H.pelampung) { const d = []; for (const [a, b] of H.pelampung) for (let x = a; x < b; x += 4.5) for (const z of [-4.5, 4.5]) d.push([x, z]); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.3, 14, 10), S(0xffffff, .35), d.length), o = new THREE.Object3D(); d.forEach((_, i) => m.setColorAt(i, new THREE.Color((i >> 1) % 2 ? 0xfffaf0 : 0xff6a1a))); m.frustumCulled = false; scene.add(m); hidupkan.push((dt, t) => { d.forEach(([x, z], i) => { o.position.set(x, MUKA + .08 + ombak(x, z, t), z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }); }
  if (H.perahu) { const p = buatPerahu(scene, H.perahu); hidupkan.push((dt, t) => p.maju(t, MUKA)); p.maju(0, MUKA); p.isi.forEach((b, i) => { for (let k = 0; k < 4; k++) orang.push({ x: b.x + (k - 1.5) * .62 * b.s * cos(b.r), y: 0, z: b.z - (k - 1.5) * .62 * b.s * sin(b.r), perahu: b, putar: (k - 1.5) * .12 }); }); }
  for (const x of [-1.5, AKHIR - 1.5]) { orang.push(...buatTribun(scene, x, H.karapan && x > 9 ? -10.4 : -6.7, 8, 3)); singkirkan(x, 5.4, -15); }
  for (const [x, n, lebar, z = -6.1] of opsi.kerumunan || [[17, 9, 7], [X[0] + 6.5, 8, 6], [X[1] + 9.5, 8, 6], [X[2] + 7, 8, 6], [LOMPAT[1] + 14, 12, 9]]) { orang.push(...kerumunan(x, z, n, lebar)); singkirkan(x, lebar / 2 + 1, -9); }
  const suasana = [opsi.malam && [opsi.malam, 0x0d1338, 0x34457e, 0x1c2857, [16, 60], .5], SELAM && [SELAM, 0x86e4ee, 0x1b7fb6, 0x2f97c2, [18, 52], .12]].filter(Boolean).map(s => buatLangit(...s));
  const alatDunia = { scene, MUKA, laut: LT, naik: NAIK, JB, X, LOMPAT, AKHIR, UJUNG, LAJUR, dasar, diDek, samping, singkirkan, efek, arena, pantul, gua: opsi.gua, perahuPijak: PIJAK, tinggiPijak, gerak: f => hidupkan.push(f), SELAM, malam: opsi.malam, rintangan: () => rintangan }; (DUNIA[opsi.id] || DUNIA_LANJUT[opsi.id])?.(alatDunia);
  // Pohon yang disingkirkan dibuang dari daftar gambar supaya ringan.
  { const m4 = new THREE.Matrix4(), w = new THREE.Color(); for (const k of arena.pohon) { let j = 0; for (let i = 0; i < k.count; i++) { k.getMatrixAt(i, m4); if (!m4.elements[5]) continue; if (i !== j) { k.setMatrixAt(j, m4); if (k.instanceColor) { k.getColorAt(i, w); k.setColorAt(j, w); } } j++; } k.count = j; k.visible = j > 0; k.instanceMatrix.needsUpdate = true; if (k.instanceColor) k.instanceColor.needsUpdate = true; } }
  const penonton = buatPenonton(scene, orang, tenang), karapan = H.karapan ? buatKarapan(scene, -6.5) : null; if (karapan) singkirkan((H.karapan + AKHIR) / 2 + 2, (AKHIR - H.karapan) / 2 + 9, -10.8);
  // Langit pengganti untuk malam dan bawah laut: bola besar yang memudar masuk, diikuti warna kabut.
  function buatLangit(daerah, atas, bawah, kabut, jauh, gelap) {
    const g = new THREE.SphereGeometry(118, 24, 16), p = g.attributes.position, c = [], w = new THREE.Color(), a = new THREE.Color(atas), b = new THREE.Color(bawah); for (let i = 0; i < p.count; i++) { w.copy(b).lerp(a, halus(p.getY(i), -30, 62)); c.push(w.r, w.g, w.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })), asal = scene.fog.color.clone(), dekat = scene.fog.near, ujung = scene.fog.far, tuju = new THREE.Color(kabut); m.renderOrder = -6; m.frustumCulled = false; m.visible = false; scene.add(m); let bintang = null;
    if (daerah === opsi.malam) { const q = []; for (let i = 0; i < 260; i++) { const u = i * 2.39996, y = .06 + .9 * ((i * .618) % 1), r = Math.sqrt(1 - y * y); q.push(cos(u) * r * 108, y * 108, sin(u) * r * 108); } const gq = new THREE.BufferGeometry(); gq.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); bintang = new THREE.Points(gq, new THREE.PointsMaterial({ color: 0xfff6d8, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); bintang.renderOrder = -5; bintang.frustumCulled = false; scene.add(bintang); }
    return { maju(x) { const k = di(x, daerah[0], daerah[1], 5); m.visible = k > .005; m.material.opacity = k; m.position.copy(arena.kamera.position); if (bintang) { bintang.visible = m.visible; bintang.material.opacity = k; bintang.position.copy(m.position); } scene.fog.color.copy(asal).lerp(tuju, k); scene.fog.near = dekat + (jauh[0] - dekat) * k; scene.fog.far = ujung + (jauh[1] - ujung) * k; arena.suasana.gelap = max(arena.suasana.gelap, k * gelap); return k; } };
  }
  // Bintang di udara mengikuti jalur terbang truk pemain. Truk bersayap terbang lebih lama, jadi bintangnya lebih banyak.
  const gb = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .36, a = PI / 2 + i * PI / 5; gb[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } gb.closePath();
  const gBintang = new THREE.ExtrudeGeometry(gb, { depth: .08, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }).translate(0, 0, -.04), matBintang = S(0xffc21a, .25, { emissive: 0xff9d00, emissiveIntensity: .25 }); let bintang = [];
  gerbang(2.6, 'START', '#0d8f80', '#fffaf0'); gerbang(AKHIR - 3, 'FINISH', '#d8283c', '#fffaf0');

  /* ---------- papan soal ---------- */
  const kayu = S(0x8a5a34, .8), bingkaiMat = S(0x0d8f80, .4);
  function papanSoal(x) {
    const g = new THREE.Group(), air = diAir(x) || diApung(x), yp = air ? MUKA + .15 : diDek(x) ? dasar(x) : 0; g.position.set(x, yp, diDek(x) ? -5.1 : -4.55); if (air) taruh(new THREE.BoxGeometry(5.6, .3, 1.7).translate(0, -.12, -.2), S(0xd8a25a, .7), true, g); g.rotation.set(-.05, 0, 0); scene.add(g); let isi = null;
    const c = tekstur(1024, 512, (k, W, H, o) => { k.fillStyle = '#fffaf0'; k.fillRect(0, 0, W, H); if (isi) { k.save(); isi(k, W, H, o); k.restore(); } });
    const bentuk = new THREE.Shape(), a = 2.9, b = 1.52, r = .25; bentuk.moveTo(-a + r, -b); bentuk.lineTo(a - r, -b); bentuk.quadraticCurveTo(a, -b, a, -b + r); bentuk.lineTo(a, b - r); bentuk.quadraticCurveTo(a, b, a - r, b); bentuk.lineTo(-a + r, b); bentuk.quadraticCurveTo(-a, b, -a, b - r); bentuk.lineTo(-a, -b + r); bentuk.quadraticCurveTo(-a, -b, -a + r, -b);
    const papan = new THREE.Group(); papan.position.y = 3.25; g.add(papan);
    taruh(new THREE.ExtrudeGeometry(bentuk, { depth: .1, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }).translate(0, 0, -.14), bingkaiMat, true, papan);
    const muka = taruh(new THREE.PlaneGeometry(5.5, 2.75), new THREE.MeshStandardMaterial({ map: c.t, roughness: .7 }), false, papan); muka.position.z = .035; muka.receiveShadow = false;
    for (const s of [-2.1, 2.1]) taruh(new THREE.CylinderGeometry(.1, .13, 2.6, 16).translate(s, 1, -.15), kayu, true, g);
    let denyut = 0, bantu = false;
    return { g, isi(f) { isi = f; bantu = false; c.ulang({}); }, bantu() { bantu = true; c.ulang({ bantu }); }, nyala(i) { c.ulang({ nyala: i, bantu }); }, lengkap() { c.ulang({ terisi: true }); }, denyut() { denyut = 1; }, maju(dt) { denyut = max(0, denyut - dt * 2.2); const k = 1 + (tenang ? 0 : sin(denyut * PI) * .06); papan.scale.set(k, k, k); } };
  }

  /* ---------- rintangan ---------- */
  const lumpurMuncrat = (x, y, z, n, k) => efek.cebur(V(x, y, z), n, k, opsi.air ? ['#9fe0ff', '#5cbdf0', '#ffffff'] : undefined);
  const bulatKotak = (w, h, d, r) => { const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r); s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r); return new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelSize: r * .5, bevelThickness: r * .5, bevelSegments: 2, curveSegments: 3 }).translate(0, 0, -(d - r) / 2); };
  const PEMBUAT = {
    jembatan(x) {
      const P = 5.7, geo = bulatKotak(.84, .17, 7, .06), papan = Array.from({ length: 9 }, () => { const m = taruh(geo, S(0xb98550, .75)); m.userData.sendiri = true; return { m, y: .06, v: 0, ada: true, tujuan: .06, goyang: 0 }; }); let n = 6, dipakai = papan;
      for (const z of [-3.1, 3.1]) taruh(new THREE.CylinderGeometry(.12, .12, 6.4, 14).rotateZ(PI / 2).translate(x, -.13, z), kayu);
      let hilang = [], coba = null;
      return {
        henti: x - 4.6, lewat: x + 3.4,
        pasang(s) { n = s.urut && s.warna ? s.urut.length : 6; dipakai = papan.slice(0, n); hilang = s.montir ? [] : s.lubang !== undefined ? [s.lubang] : [2, 3]; coba = null; papan.forEach((p, i) => { p.pakai = i < n; p.m.visible = p.pakai; p.goyang = 0; p.m.scale.x = P / n; p.m.position.x = x + (i - (n - 1) / 2) * P / n; p.m.material.color.set(s.warna ? s.warna[i] : i % 2 ? '#c08d57' : '#a97646'); p.ada = !hilang.includes(i); p.y = p.ada ? .06 : 9; p.v = 0; p.tenggelam = false; p.m.rotation.set(0, 0, 0); }); },
        nyala(i) { papan[i].goyang = 1; },
        salah(s, j) { if (s.montir) { papan[s.nomor[j]].goyang = 1; return; } const p = papan[hilang[0]]; if (s.warna) p.m.material.color.set(s.warnaPilihan[j]); coba = p; p.y = 4; p.v = 0; p.tenggelam = true; },
        benar(s) { if (s.montir) hilang = [s.lubang]; hilang.forEach((i, k) => { const p = papan[i]; if (s.warna) p.m.material.color.set((s.warnaBenar || s.warna)[i]); p.ada = true; p.tenggelam = false; p.y = 4 + k * 1.2; p.v = 0; }); },
        maju(dt, t, truk) { dipakai.forEach(p => { p.goyang = max(0, p.goyang - dt * 2.4); const batas = p.tenggelam ? -1.8 : .06; if (p.ada || p.tenggelam) { p.v -= 20 * dt; p.y += p.v * dt; if (p.tenggelam && p.y < -.55) { if (!p.basah) { p.basah = true; lumpurMuncrat(p.m.position.x, -.4, 1.5, 26, 1.1); cebur(1.2); } p.v *= .8; p.m.rotation.x += dt * .5; } else p.basah = false; if (p.y < batas) { if (p.v < -4 && !p.tenggelam) { arena.goncang(.3); nada(150, .2); hembus(500, .15, .2, 150); } p.y = batas; p.v *= p.tenggelam ? 0 : -.28; if (p.tenggelam) p.tenggelam = false; } }
          const beban = truk.reduce((a, q) => max(a, 1 - min(1, abs(q.x - p.m.position.x) / 1)), 0); p.m.position.y = p.y - beban * .05 + (tenang ? 0 : sin(p.goyang * PI) * .3); p.m.visible = p.y < 8 && p.y > -1.7; }); }
      };
    },
    angkat(x) {
      const sisi = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(x + s * 2.85, -.02, 0); scene.add(g); taruh(new THREE.BoxGeometry(2.85, .16, 7).translate(-s * 1.42, 0, 0), S(0xc7362f, .5, { metalness: .3 }), true, g); for (const z of [-3.2, 3.2]) taruh(new THREE.BoxGeometry(2.85, .34, .1).translate(-s * 1.42, .24, z), S(0xf0b429, .45), true, g); for (let i = 0; i < 4; i++) taruh(new THREE.BoxGeometry(.1, .03, 6.2).translate(-s * (.4 + i * .66), .09, 0), S(0xfffaf0, .6), false, g); return g; });
      for (const s of [-1, 1]) for (const z of [-4.1, 4.1]) { taruh(new THREE.BoxGeometry(.5, 3.6, .5).translate(x + s * 3, 1.5, z), S(0xc7362f, .5)); taruh(new THREE.ConeGeometry(.42, .5, 4).rotateY(PI / 4).translate(x + s * 3, 3.5, z), S(0xf0b429, .45)); }
      let sudut = 1.05, mau = 1.05;
      return { henti: x - 5, lewat: x + 3.6, pasang() { sudut = mau = 1.05; }, salah() { sudut = .82; hembus(400, .3, .15, 120); }, benar() { mau = 0; hembus(300, 1.1, .16, 700, 'bandpass'); },
        maju(dt) { const dulu = sudut; sudut += (mau - sudut) * (1 - exp(-dt * 3)); if (dulu > .03 && sudut <= .03) { arena.goncang(.4); nada(110, .25); } sisi[0].rotation.z = sudut; sisi[1].rotation.z = -sudut; } };
    },
    // Bagian tengah Suramadu tergantung rendah sampai kabel yang dicari tersambung.
    kabel(x) {
      const j = buatSuramadu(scene, { ...JB, dek: dasar, muka: MUKA }), kena = () => { arena.goncang(.45); nada(130, .3); nada(262, .4, .05); };
      return { henti: x - 4.8, lewat: x + 3.6, geser: 1.4, lebar: 15, pasang() { j.pasang(); }, salah() { j.goyang(); hembus(500, .4, .15, 160); }, benar(s) { j.warna(s.pas); j.benar(); [392, 494, 587, 784].forEach((f, i) => nada(f, .3, i * .12)); }, selalu: true, maju(dt, t) { j.maju(dt, t, tenang, kena); } };
    },
    // Kapal pinisi menutup jalan. Setelah layarnya lengkap, angin membawanya pergi.
    pinisi(x) {
      const k = buatPinisi(scene, 1.3), p = V(x + 5, 0, -.3); let pergi = 0, laju = 0;
      return { henti: x - 4.6, lewat: x + 3.4, geser: 2.6, lebar: 15.5, tinggi: 9, pasang(s) { k.pasang(s.terpasang ?? 4); pergi = laju = 0; p.set(x + 5, 0, -.3); k.g.rotation.y = 0; }, salah() { k.badan.rotation.z = .09; hembus(260, .5, .16, 120); }, benar() { const n = k.kembang(); for (let i = 0; i < n; i++) nanti(.15 + i * .28, () => { hembus(900, .3, .14, 2400, 'bandpass'); nada(392 + i * 60, .2); }); pergi = .01; },
        selalu: true, maju(dt, t) { if (pergi) { pergi += dt; const q = halus(pergi, .5, 2.5); p.z = -.3 - 9.4 * q; laju += ((pergi > .9 ? 3.4 : 0) - laju) * (1 - exp(-dt * 2)); if (p.x < x + 13) p.x += laju * dt; k.g.rotation.y = .5 * sin(q * PI); } k.g.position.set(p.x, MUKA + .32 + ombak(p.x, p.z, t), p.z); k.maju(dt, t, tenang); } };
    },
    tembok(x) {
      const peti = opsi.peti, [NZ, NY, sy, sz, y0] = { batu: [4, 3, .98, 1.84, .5], gelondong: [2, 4, .84, 3.66, .44], kristal: [5, 3, 1.1, 1.45, .55] }[peti] || (peti ? [4, 3, 1.06, 1.84, .55] : [8, 5, .64, .93, .4]), n = NZ * NY * 2, kulit = (peti === 'kontainer' || peti === 'kayu') && tekstur(128, 128, (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); if (peti === 'kayu') { for (let i = 0; i < 4; i++) { g.fillStyle = ['#f4ead8', '#e6d5b8', '#fff6e6', '#ddc9a8'][i]; g.fillRect(0, i * 32, W, 29); g.fillStyle = '#7a5a38'; g.fillRect(0, i * 32 + 29, W, 3); } } else for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c9c9c9' : '#ffffff'; g.fillRect(i * 16, 0, 16, H); } }).t; if (kulit) kulit.wrapS = kulit.wrapT = THREE.RepeatWrapping;
      const m = new THREE.InstancedMesh(peti === 'batu' ? batuan().scale(.62, .74, 1.12) : peti === 'gelondong' ? new THREE.CylinderGeometry(.43, .43, 3.5, 20).rotateX(PI / 2) : peti === 'kristal' ? new THREE.OctahedronGeometry(1).scale(.56, .78, .72) : peti ? bulatKotak(.88, 1, 1.78, .05) : bulatKotak(.86, .6, .9, .12), S(0xffffff, peti === 'batu' ? .95 : peti === 'kristal' ? .12 : .55, kulit ? { map: kulit } : peti === 'kristal' ? { emissive: 0x5fb8d8, emissiveIntensity: .35, flatShading: true } : {}), n), warnaB = (opsi.bata || ['#e83e52', '#f7bd1f', '#2f86d8', '#46a552']).map(c => new THREE.Color(c)), bata = [], o = new THREE.Object3D(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
      for (let i = 0; i < n; i++) { const k = i % 2, y = (i >> 1) % NY, z = Math.floor(i / 2 / NY); m.setColorAt(i, warnaB[(y + z + k) % warnaB.length]); bata.push({ awal: V(x + k * .92, y0 + y * sy, (z - (NZ - 1) / 2) * sz + (y % 2 ? .12 : -.12)), p: V(0, 0, 0), v: V(0, 0, 0), r: V(0, 0, 0), w: V(0, 0, 0) }); }
      let pecah = false, goyang = 0; const tulis = () => { bata.forEach((b, i) => { o.position.copy(b.p); o.rotation.set(b.r.x, b.r.y, b.r.z); if (!pecah) o.position.x += sin(goyang * 40) * goyang * .05 * (b.p.y); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
      const susun = () => { pecah = false; goyang = 0; bata.forEach(b => { b.p.copy(b.awal); b.v.set(0, 0, 0); b.r.set(0, 0, 0); b.w.set(0, 0, 0); }); tulis(); }; susun();
      return { henti: x - 4.4, lewat: x + 3.5, pasang: susun, salah() { goyang = 1; hembus(700, .25, .2, 200); }, benar() { goyang = .6; }, sentuh: x - 1.55,
        hancur(v) { pecah = true; bata.forEach((b, i) => { b.v.set(v * (.55 + (i * 37 % 10) / 14), 3 + (i * 53 % 10) * .55 + b.p.y * .9, b.p.z * 1.1 + ((i * 29 % 10) - 4.5) * .4); b.w.set((i * 13 % 7) - 3, (i * 17 % 7) - 3, (i * 19 % 9) - 4); }); brak(); arena.goncang(.9); arena.sembur(V(x, 1.6, 0), 60, warnaB.map(c => '#' + c.getHexString()), 1); for (let i = 0; i < 12; i++) efek.asap(V(x + .5, .6 + i % 4 * .5, (i % 6 - 2.5) * 1.1), V(2 + i % 3, .8, (i % 5 - 2) * .6), 1.1, 0xe9dcc6, 1.1, .4); },
        tampil(v) { m.visible = v; }, maju(dt) { if (pecah) { for (const b of bata) { b.v.y -= 15 * dt; b.p.addScaledVector(b.v, dt); const y = dasar(b.p.x) + (peti ? .5 : .3); if (b.p.y < y) { b.p.y = y; b.v.y = abs(b.v.y) > 1.4 ? -b.v.y * .42 : 0; b.v.x *= .72; b.v.z *= .72; b.w.multiplyScalar(.6); } b.r.addScaledVector(b.w, dt); } tulis(); } else if (goyang) { goyang = max(0, goyang - dt * 1.5); tulis(); } } };
    },
    gapura(x) {
      const batu = S(opsi.warnaGapura || 0xb5694a, .85), tepi = S(opsi.tepiGapura || 0xd9a066, .7), belah = [-1, 1].map(s => { const g = new THREE.Group(); scene.add(g); g.position.x = x; [[3.3, .7, 1.5], [2.7, .75, 1.3], [2.1, .75, 1.1], [1.5, .75, .9], [.9, .75, .7]].forEach(([w, h, d], i) => { taruh(new THREE.BoxGeometry(d, h, w).translate(0, .35 + i * .8, s * (w / 2 + .05)), batu, true, g); taruh(new THREE.BoxGeometry(d + .2, .12, w + .16).translate(0, .74 + i * .8, s * (w / 2 + .1)), tepi, true, g); }); return g; });
      let buka = 0, mau = 0, goyang = 0;
      return { henti: x - 4.4, lewat: x + 2.6, pasang() { buka = mau = 0; }, salah() { goyang = 1; hembus(260, .4, .2, 110); arena.goncang(.25); }, benar() { mau = 1; hembus(240, 1.3, .2, 120); arena.goncang(.35); },
        maju(dt) { goyang = max(0, goyang - dt * 1.6); buka += (mau - buka) * (1 - exp(-dt * 2.4)); belah.forEach((g, i) => { g.position.z = (i ? 1 : -1) * (buka * 4 + sin(goyang * 30) * goyang * .05); }); if (mau && buka < .8 && Math.random() < dt * 30) efek.asap(V(x, .3, (Math.random() - .5) * 7), V(0, .5, 0), .7, 0xd8c3a0, .9, .3); } };
    },
    teman(x) {
      const tali = taruh(new THREE.CylinderGeometry(.045, .045, 1, 10), S(0xf2c230, .6)), papan = Array.from({ length: 10 }, (_, i) => { const m = taruh(bulatKotak(.34, .1, 1.7, .04), kayu); m.userData.t = i * .09; m.visible = false; return m; }), a = V(0, 0, 0), b = V(0, 0, 0), d = V(0, 0, 0);
      let n = 0, umur = 0, lepas = false;
      const r = { macet: x + 1.6, henti: x + 4.9, lewat: x + 9, pasang() { n = 0; lepas = false; tali.visible = false; papan.forEach(p => { p.visible = false; }); }, salah(s, j, T) { T[1].tenggelam = min(.34, T[1].tenggelam + .05); T[1].selip = 1.2; lumpurMuncrat(T[1].x - .8, .2, LAJUR[1], 30, 1.2); cebur(1.3); },
        benar(s) { n = min(10, max(2, s.papan || 4)); umur = 0; tali.visible = true; },
        bebas: () => lepas,
        maju(dt, t, T, main) {
          umur += dt; papan.forEach((p, i) => { p.visible = i < n; if (i < n) { const k = min(1, max(0, umur - p.userData.t) * 2.6); p.position.set(x + .1 + i * .36, .1 + (1 - k) * (1 - k) * 4, LAJUR[1]); if (k >= 1 && !p.userData.bunyi) { p.userData.bunyi = 1; nada(210 + i * 24, .12); } if (k < 1) p.userData.bunyi = 0; } });
          if (tali.visible) { a.set(T[0].x - 1, T[0].y + .75, LAJUR[0]); b.set(T[1].x + 1, T[1].y + .6, LAJUR[1]); d.subVectors(a, b); const L = d.length(); tali.position.copy(a).add(b).multiplyScalar(.5); tali.scale.set(1, L, 1); tali.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(L)); if (!lepas && T[0].x > this.henti + 1.5) { lepas = true; T[1].tenggelam = 0; T[1].vy = 4.4; T[1].v = 6; lumpurMuncrat(T[1].x, .2, LAJUR[1], 46, 1.7); cebur(1.8); arena.goncang(.6); main.ditolong(); } if (lepas && T[0].x > x + 13) tali.visible = false; }
        } };
      return r;
    }
  };
  const nantiKhas = (d, f) => nanti(d, f), khas = buatRintanganKhas({ scene, taruh, arena, dasar, JB, MUKA, nanti: nantiKhas, LAJUR, efek, bulatKotak, apungY });
  const rintangan = daftarR.map(([r], i) => { const o = (PEMBUAT[r] || khas[r])(X[i]); o.jenisR = r; o.papan = papanSoal(r === 'teman' ? X[i] + 2.4 : r === 'jembatan' || r === 'angkat' ? X[i] : r === 'ampera' ? X[i] - 6.9 : r === 'lawang' ? X[i] - 4.6 : r === 'tembok' || r === 'gapura' ? X[i] - 3.3 : r === 'kabel' || r === 'ondel' ? X[i] - 1.2 : X[i] - 2.4); return o; });

  /* ---------- truk ---------- */
  const pilih = mobilDipilih() === 'durian' ? 'macan' : mobilDipilih(), teman = acak(TRUK.filter(k => k !== pilih)).slice(0, 2);
  // Hanya bodi dan ban yang membuat bayangan; bagian kecil tidak terlihat bedanya di trek.
  const ringanBayangan = g => g.traverse(o => { if (!o.isMesh || !o.castShadow) return; o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < .6) o.castShadow = false; });
  const T = [pilih, ...teman].map((id, i) => { const m = buatMobil(id), g = new THREE.Group(); m.mobil.scale.setScalar(SK); g.add(m.mobil); scene.add(g); ringanBayangan(m.mobil); return { id, m, g, nos: pasangNos(m), kuasa: pasangKuasa(id, m, scene, { tenang, bersuara: !i }), sayap: SAYAP[id] || 0, renang: id === 'paus' ? 1.35 : 1, pelampung: LT.length ? buatPelampung(g) : null, d: { x: 0, z: LAJUR[i], v: 0, skala: SK, tanah: x => injak(x) }, i, x: 0, v: 0, y: 0, vy: 0, kotor: 0, tenggelam: 0, selip: 0, api: 0, miring: 0, air: false, cip: 0, udara: 0, sumbu: m.sumbu * SK }; });
  arena.renderer.domElement.addEventListener('kualitas', () => { T[2].g.visible = false; T[2].libur = true; }); // HP berat: satu teman saja
  function gerakTruk(q, dt, t, laju) {
    const napak = q.y <= q.alas + (q.air ? .35 : .03), lumpur = basah(q.x); if (keadaan === 'lompat' && q.x > LOMPAT[0] && q.x < LOMPAT[1] + .3) q.v = max(q.v, 12.2); q.x += q.v * dt; const air = LT.length && diAir(q.x);
    const yb = injak(q.x - q.sumbu), yd = injak(q.x + q.sumbu), alas = max((yb + yd) / 2, injak(q.x) - .12) - q.tenggelam, lereng = (yd - yb) / (2 * q.sumbu);
    q.vy -= G * dt; if (q.sayap && keadaan === 'lompat' && q.udara > .05 && q.x > LOMPAT[1]) { const turun = -q.sayap * (q.i || tekan ? 1 : 1.7); if (q.vy < turun) { q.vy += G * dt; q.vy += (turun - q.vy) * (1 - exp(-dt * 9)); } }
    q.y += q.vy * dt; q.alas = alas;
    for (const p of pantul) if (abs(q.x - p.x) < .7 && q.x - q.v * dt < p.x && q.x >= p.x && q.y < alas + .25 && q.v > 2) { q.vy = 4.3; q.y = alas + .06; q.m.hentak(2.2); if (!q.i) { p.baru = 1; nada([262, 294, 349, 392, 440, 523][p.i % 6], .35); hembus(520, .12, .3, 120); arena.goncang(.12); } }
    // Sungai dangkal: roda menyentuh dasar, air menyembur tinggi di kiri dan kanan.
    const dangkal = !air && LT.length && diLaut(q.x) && !diDek(q.x) && q.y < MUKA + .1 && q.y <= alas + .1; if (dangkal && q.v > 1.5 && !q.libur) { q.kotor = max(0, q.kotor - dt * .2); if (!q.basahKaki && !q.i) { cebur(2.4); hembus(1500, .6, .22, 280); arena.goncang(.4); } q.basahKaki = true; q.semprot = (q.semprot || 0) + dt * q.v * (q.i ? 2 : 5.5); while (q.semprot > 1) { q.semprot--; for (const s of [1, -1]) { efek.gumpal(V(q.x + q.sumbu * .8, MUKA + .1, LAJUR[q.i] + s * .6), V(q.v * .35 - Math.random() * 1.5, 2.6 + q.v * .3 + Math.random() * 2.4, s * (1 + Math.random() * 2)), BUIH[Math.floor(Math.random() * 3)], .03 + Math.random() * .045); efek.asap(V(q.x + .4, MUKA + .15, LAJUR[q.i] + s * .6), V(q.v * .2, 1.6 + q.v * .16, s * 1.2), .5, 0xf0fbff, .8, .42); } } } else if (!dangkal) q.basahKaki = false;
    if (air && q.y < alas + .3) {
      // Mengapung: didorong ke atas oleh air, sambil bergoyang.
      if (!q.air) { const k = min(1.5, max(.5, -q.vy / 5)); q.air = true; efek.cebur(V(q.x + .3, MUKA + .1, LAJUR[q.i]), q.i ? 16 : 34, 1 + k * .8, BUIH); for (let i = 0; i < (q.i ? 4 : 10); i++) efek.asap(V(q.x + (i % 5 - 2) * .4, MUKA + .15, LAJUR[q.i] + (i % 3 - 1) * .6), V((i % 5 - 2) * .7, 1.5 + k, (i % 3 - 1)), .8, 0xe9fbff, 1, .5); if (!q.i) { cebur(2.2 + k); hembus(1600, .5, .22 * k, 300); arena.goncang(.3 + k * .25); if (keadaan === 'lompat' || k > .7) pesan('Byuuur! Trukmu bisa berenang!', 'Splash! Your truck can swim!'); } }
      q.vy += (G + (alas - q.y) * 46 - q.vy * 5.5) * dt; q.y = max(q.y, darat(q.x), alas - .75); q.udara = 0; if (q.y > alas + .3) q.udara = .06;
    } else if (q.y <= alas) { q.air = false; if (q.vy < -3 && q.udara > .12) { const k = min(1, -q.vy / 9); q.m.hentak(-k * 3.6); if (!q.i) { arena.goncang(.25 + k * .5); cebur(.8 + k); } if (basah(q.x)) lumpurMuncrat(q.x, alas + .15, LAJUR[q.i], 34, 1 + k); else for (let i = 0; i < 6; i++) efek.asap(V(q.x + (i % 2 ? .6 : -.6), alas + .1, LAJUR[q.i] + (i % 3 - 1) * .5), V((i % 2 ? 1 : -1) * 1.4, .5, (i % 3 - 1)), .55, 0xcfae83, .8, .35); } q.y = alas; q.vy = lereng * q.v; q.udara = 0; } else { if (q.y > alas + .4) q.air = false; if (q.y > alas + .05) q.udara += dt; }
    q.g.position.set(q.x, q.y, LAJUR[q.i]);
    const nos = q.nos.nilai(), mau = q.udara > .05 ? Math.atan2(q.vy, max(q.v, 4)) * .4 : Math.atan(lereng) + (nos > .5 ? .07 : 0) - q.tenggelam * .5;
    q.miring += (mau - q.miring) * (1 - exp(-dt * (q.udara > .05 ? 4 : 15))); q.g.rotation.z = q.miring; q.g.rotation.x = tenang ? 0 : sin(t * 7 + q.i * 2) * min(.03, q.v * .004) * (lumpur ? 1.7 : .6);
    q.selip = max(0, q.selip - dt); const putar = (q.v + (q.selip > 0 ? 9 : 0) + (lumpur && q.gas ? 3 : 0)) / SK; q.m.roda.forEach(r => { r.rotation.z -= r.userData.arah * putar / q.m.jari * dt; });
    const tarik = THREE.MathUtils.clamp((q.v - (q.vDulu ?? q.v)) / max(dt, .001) * .006, -.05, .06); q.vDulu = q.v; q.m.badan.rotation.z += ((tenang ? 0 : tarik) - q.m.badan.rotation.z) * (1 - exp(-dt * 7));
    q.m.gerak(dt, tenang ? 0 : abs(q.v) / SK * .8, t, nos); q.nos.maju(dt, t + q.i, q.api, q.libur ? null : efek, SK, tenang); q.d.x = q.x; q.d.v = q.v; if (!q.libur) q.kuasa.maju(dt, t + q.i * .37, nos, q.d, q.i ? null : efek, arena.goncang);
    q.pelampung?.maju(dt, q.air);
    if (q.air) { q.kotor = max(0, q.kotor - dt * .14); if (!q.libur && (q.cip += dt * q.v * (q.i ? 2.2 : 5)) > 1) { q.cip = 0; for (const s of [1, -1]) { efek.gumpal(V(q.x - q.sumbu * 1.2, MUKA + .1, LAJUR[q.i] + s * .55), V(-1.2 + q.v * .25, 1.2 + Math.random() * 2.2, s * (.5 + Math.random())), BUIH[Math.floor(Math.random() * 3)], .025 + Math.random() * .04); efek.asap(V(q.x - q.sumbu * 1.5, MUKA + .1, LAJUR[q.i] + s * .4), V(-.5, .25, s * .5), .42, 0xf2fdff, .9, .4); } } }
    else if (napak && (lumpur && q.v > .6 || q.selip > 0) && !q.libur) { q.kotor = min(.62, q.kotor + dt * .16); q.cip += dt * (q.selip > 0 ? 50 : 6 + q.v * 4) * (q.i ? .6 : 1); while (q.cip > 1) { q.cip--; const s = Math.random() < .5 ? 1 : -1, dep = Math.random() < .35; efek.gumpal(V(q.x + (dep ? q.sumbu : -q.sumbu) - .25, q.y + .12, LAJUR[q.i] + s * .49), V(-1.4 - Math.random() * 2.6 + q.v * .35, 1.6 + Math.random() * 2.8, s * Math.random() * 1.3), opsi.air ? '#8fd0ee' : ['#3a2010', '#54301a', '#2c180c'][Math.floor(Math.random() * 3)], .018 + Math.random() ** 2 * .042); } }
    else if (napak && q.v > 4 && !q.libur && Math.random() < dt * 9) efek.asap(V(q.x - q.sumbu - .3, q.y + .12, LAJUR[q.i] + (Math.random() < .5 ? .5 : -.5)), V(-.6, .4, 0), .34, 0xcfae83, .7, .26);
    if (abs(q.kotor - (q.kotorTampil ?? -1)) > .012) q.m.kotor(q.kotorTampil = q.kotor);
  }

  /* ---------- alur permainan ---------- */
  const sakti = T[0].kuasa.info, BUIH = ['#ffffff', '#c8f3ff', '#6fd0ee']; let semangat = .3, dapat = 0, ceritaKe = new Set();
  let keadaan = 'pilih', ke = 0, soal = null, meleset = 0, bantu = false, aktif = [], tekan = false, kotak = 0, sisaNos = 0, letup = 0, hitungan = null, lambat = 1, jenisPilihan = null, belajar = [], janji = [], jam = 0;
  const nanti = (d, f) => janji.push({ t: jam + d, f }), nantiBicara = (d, f, sabar = d > 2 ? 16 : 0) => nanti(d, () => { if (sabar && window.speechSynthesis?.speaking) nantiBicara(.3, f, sabar - 1); else f(); }), rin = () => rintangan[ke], AJAK = ['Tahan Gas, terobos lumpurnya!', 'Hold Go, drive through the mud!'], ajak = () => opsi.ajak?.[ke] || AJAK;
  const lampu = document.createElement('div'); lampu.id = 'tangki'; lampu.setAttribute('aria-hidden', 'true'); lampu.innerHTML = '<b>NOS</b><i></i><i></i><i></i>'; $('kanvas').parentNode.append(lampu); const isiTangki = () => lampu.querySelectorAll('i').forEach((e, i) => e.classList.toggle('isi', i < kotak));
  function tombolGas(nos) {
    arena.tombol([[nos ? `${sakti.ikon} ${label(sakti.nama[0] + '!', sakti.nama[1] + '!')}` : label('Gas! 🚀', 'Go!'), '', () => {}, 'utama gas' + (nos ? ' nos' : '')]]);
    const t = $('jawab').firstChild, nyala = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); injakGas(true); }, lepas = () => injakGas(false);
    t.onpointerdown = e => { nyala(e); try { t.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } }; t.onpointerup = t.onpointercancel = t.onblur = t.onkeyup = lepas; t.onkeydown = nyala; t.oncontextmenu = e => e.preventDefault();
  }
  function injakGas(v) {
    if (v === tekan) return; tekan = v;
    if (v && (keadaan === 'siap' || keadaan === 'turbo')) { hembus(5200, .4, .09, 2400, 'highpass'); if (!tenang) for (let i = 0; i < 10; i++) { const { p, a } = T[0].nos.ujung(i); efek.asap(p, a.clone().multiplyScalar(2 + i % 3).add(V(0, .4, (i % 5 - 2) * .3)), .3, 0xffffff, .6, .5); } }
    if (!v && sisaNos <= 0 && T[0].nos.nilai() > .25) letup = .45;
  }
  let sudahSalam = false, bunyiMulai = false;
  function mulaiPilih() {
    keadaan = 'pilih'; bunyiMulai = true; aturUlang();
    if (!opsi.pilihJenis) { if (!opsi.salam || sudahSalam) return mulaiMain(null); sudahSalam = true; pesan(...opsi.salam); return arena.tombol([[label('Mulai! 🏁', 'Start!'), '', () => mulaiMain(null), 'utama']]); }
    pesan('Mau tantangan apa?', 'Pick a challenge!');
    arena.tombol([['🎲', 'Campur', 'Mix', null], ['🧩', 'Pola', 'Patterns', 'pola'], ['➕', 'Jumlah', 'Adding', 'jumlah'], ['🔤', 'Kata', 'Words', 'kata']].map(([e, id, en, j]) => [`${e} ${label(id, en)}`, id, () => mulaiMain(j), 'tema']));
  }
  function aturUlang() { ke = 0; kotak = 0; sisaNos = letup = 0; tekan = false; lambat = 1; belajar = []; janji = []; isiTangki(); T.forEach((q, i) => Object.assign(q, { x: [0, -.9, .5][i], v: 0, y: .1, vy: 0, kotor: 0, tenggelam: 0, selip: 0, api: 0, udara: 0, alas: 0, lepas: false, air: false })); arena.loncatKamera(); siapkan(); dapat = 0; ceritaKe.clear(); pasangBintang(); karapan?.pasangan.forEach((p, i) => { p.x = H.karapan + i * .9; p.v = 0; }); karapan?.maju(0, 0, 0, x => medan.tinggi(x, -6.6)); }
  function pasangBintang() {
    bintang.forEach(b => scene.remove(b.m)); const s = T[0].sayap, jejak = []; let x = LOMPAT[1], y = dasar(x - .01), v = 13.2, vy = v * .6; while (y > -.5 && x < AKHIR) { x += v / 60; vy -= G / 60; if (s && vy < -s) { vy += G / 60; vy += (-s - vy) * .14; } y += vy / 60; jejak.push([x, y]); if (jejak.length > 20 && y < (diLaut(x) ? MUKA : .1)) break; }
    const n = s ? 9 : 5; bintang = Array.from({ length: n }, (_, i) => { const [px, py] = jejak[Math.floor((i + 1) / (n + 1) * jejak.length)], m = taruh(gBintang, matBintang, false); m.position.set(px, py + .95, LAJUR[0]); return { m, x: px, y: py + .95, u: 0 }; });
  }
  // Tantangan pola memakai beberapa bentuk: papan jembatan yang tidak cocok, konvoi, lalu yang lebih sulit setelah anak lancar.
  const jenisPola = () => { const lain = tingkatSoal('pola').nilai() > 1 ? ['pola', 'tumbuh', 'kembar'] : ['pola']; let k = 0; const u = acak(['konvoi', ...lain]); return daftarR.map(([r]) => r === 'jembatan' ? 'montir' : u[k++ % u.length]); };
  function siapkan() { const p = jenisPilihan === 'pola' ? jenisPola() : null; rintangan.forEach((r, i) => { r.soal = buatSoal(p?.[i] || jenisPilihan || daftarR[i][1], { ...tema, ...(daftarR[i][2] || {}) }); r.papan.isi(r.soal.gambar); r.pasang(r.soal); r.selesai = r.hancurkan = false; }); }
  function mulaiMain(j) {
    jenisPilihan = j; aturUlang(); keadaan = 'hitung'; const n = [['tiga', 'three'], ['dua', 'two'], ['satu', 'one']];
    arena.tombol([[label('Siap-siap...', 'Get ready...'), '', () => {}, 'utama gas']]); arena.kunciTombol(true);
    n.forEach(([id, en], i) => nanti(i * .95 + .2, () => { arena.angka(3 - i); nada(392, .2); pesan(id[0].toUpperCase() + id.slice(1) + '!', en[0].toUpperCase() + en.slice(1) + '!', { sId: modus() === 'dua' ? '' : id, sEn: en }); T.forEach(q => q.nos.letup()); }));
    nanti(3.05, () => { arena.angka('GO!'); nada(784, .5); keadaan = 'jalan'; pesan(...ajak()); tombolGas(false); });
  }
  const urutHitung = () => { // sorot benda satu per satu sambil dihitung
    const s = soal; hitungan = null; if (s.bacaan) hitungan = { i: 0, t: -.35, n: s.bacaan.length, pola: true }; else if (s.hitung && bantu) hitungan = { i: 0, t: -.5, n: s.hitung };
  };
  function bacakan(awal = '', awalEn = '') {
    const s = soal, [u, e] = s.ucap || s.tanya, lihat = s.bacaan?.map(b => b || '...').join(', '), kata = s.selaluEn ? (modus() === 'id' ? s.tanya[0] : awal.replace(/^$/, '')) : awal + (lihat ? `${lihat}. ` : '') + u;
    pesan(s.tanya[0], s.tanya[1], { sId: s.selaluEn ? (modus() === 'id' ? `${awal}Cari ${s.jawab[0]}. Bahasa Inggrisnya ${s.jawab[1]}.` : '') : kata, sEn: awalEn + e, dua: s.selaluId }); urutHitung();
  }
  function tampilPilihan() { arena.tombol(aktif.map(i => [soal.pilihan[i][0], soal.pilihan[i][1], () => jawab(i), 'jawaban' + (meleset > 2 && i === soal.benar ? ' petunjuk' : '')])); }
  function mulaiTanya() { keadaan = 'tanya'; tekan = false; soal = rin().soal; meleset = 0; bantu = false; aktif = soal.pilihan.map((_, i) => i); rin().papan.denyut(); tampilPilihan(); bacakan(); }
  function jawab(i) {
    if (keadaan !== 'tanya') return; arena.kunciTombol(true); hitungan = null;
    if (i === soal.benar) {
      keadaan = 'benar'; soal.catat(!bantu); belajar.push(soal); kotak = min(3, kotak + 1); isiTangki(); rin().benar(soal); rin().papan.lengkap(); rin().papan.denyut(); [523, 659, 784].forEach((f, k) => nada(f, .25, k * .1)); arena.sembur(V(rin().papan.g.position.x, 3.4, -4), 40, BATU.map(b => b[1]), .8);
      const [id, en] = soal.jawab; const [a, ae] = soal.aturan || []; pesan(`Benar, ${id}!${a ? ` ${a}!` : ''}`, `Yes, ${en}!`, { dua: soal.selaluId, sEn: a && modus() === 'en' ? `Yes, ${en}! ${ae}!` : `Yes, ${en}!` });
      nantiBicara(a ? 2.4 : 1.7, () => { keadaan = 'siap'; tombolGas(true); const r = rin().jenisR; pesan(...(r === 'teman' ? [`Tarik ${MOBIL3D[T[1].id].sebut[0]} dengan ${sakti.nama[0]}!`, `Pull ${MOBIL3D[T[1].id].sebut[1]} out with ${sakti.nama[1]}!`] : r === 'tembok' ? [`Hancurkan ${opsi.namaTembok?.[0] || 'temboknya'} dengan ${sakti.nama[0]}!`, `Smash the ${opsi.namaTembok?.[1] || 'wall'} with ${sakti.nama[1]}!`] : [`Jalan terbuka! Tahan tombol ${sakti.nama[0]}!`, `The way is open! Hold ${sakti.nama[1]}!`])); });
    } else {
      keadaan = 'salah'; meleset++; bantu = true; rin().salah(soal, i, T); nada(196, .25); T[0].m.hentak(-1.4); pesan('Boing! Ayo, coba lagi!', 'Boing! You can do it!');
      nanti(1.7, () => { keadaan = 'tanya'; if (soal.aturan) rin().papan.bantu(); if (meleset === 1) aktif = aktif.filter(k => k !== i); if (meleset === 2 && aktif.length > 2) aktif = [soal.benar, aktif.find(k => k !== soal.benar)].sort(); if (!aktif.includes(soal.benar)) aktif.push(soal.benar); tampilPilihan(); if (meleset > 2) bacakan(`Aku bantu: ${soal.jawab[0]}. `, `It is ${soal.jawab[1]}. `); else bacakan(); });
    }
  }
  const main = { ditolong() { const [id, en] = MOBIL3D[T[1].id].sebut; T[1].lepas = true; pesan(`${id} bebas! Terima kasih, teman!`, `${en} is free! Thank you, friend!`); } };
  function selesai() {
    keadaan = 'selesai'; mesin.diam(); arena.rayakan(V(T[0].x + .5, 3, 0)); T.forEach((q, i) => nanti(.25 * i, () => q.m.hentak(2.6)));
    const kata = belajar.map(s => s.jawab), cap = opsi.tuntas?.(); if (cap) nanti(.9, () => arena.sembur(V(T[0].x, 4, 0), 70, ['#ffd23f', '#fffaf0', '#f0b429'], 1.1)); pesan(cap ? cap[0] + ' ⭐' : 'Semua sampai! Kalian hebat!', cap ? cap[1] : 'We all made it! Great job!', { sId: `${cap ? cap[0] : 'Semua sampai!'} ${dapat ? `Bintangmu ${KATA[dapat]}. ` : ''}Tadi kamu menemukan: ${kata.map(k => k[0]).join(', ')}.`, sEn: `${cap ? cap[1] + ' ' : ''}You found: ${kata.map(k => k[1]).join(', ')}. Great job!` });
    arena.tombol([[label('Lagi! 🔁', 'Again!'), '', mulaiPilih, 'utama'], [label('🗺️ Peta', 'Map'), '', () => { location.href = 'main3d.html?main=peta'; }]]);
  }

  const langkah = arena.jalankan((dtAsli, t) => {
    jam += dtAsli; for (const j of janji.filter(j => j.t <= jam)) { janji.splice(janji.indexOf(j), 1); j.f(); }
    // Gerak lambat sebentar di puncak Lompatan Turbo.
    const terbang = keadaan === 'lompat' && T[0].x > LOMPAT[1] && T[0].x < LOMPAT[1] + (T[0].sayap ? 20 : 9) && T[0].udara > .1; lambat += ((terbang && !tenang ? T[0].sayap ? .55 : .38 : 1) - lambat) * (1 - exp(-dtAsli * 7)); const dt = dtAsli * lambat, P = T[0]; jamLaut = t; laut?.maju(t); lepasTitian?.maju(); hidupkan.forEach(f => f(dtAsli, t, P.x, keadaan, P));
    if (opsi.gua) arena.suasana.gelap = di(P.x, opsi.gua[0], opsi.gua[1], 4) * .8; if (opsi.surya) arena.suasana.surya = di(P.x, opsi.surya[0], opsi.surya[1], 5);
    if (suasana.length) { if (!opsi.gua) arena.suasana.gelap = 0; suasana.forEach(s => s.maju(P.x)); }
    if (hitungan && (hitungan.t += dtAsli) > (hitungan.pola ? .55 : .7)) { const h = hitungan; h.t = 0; if (h.i < h.n) { rin().papan.nyala(h.i); if (h.pola) { if (soal.bacaan[h.i]) { nada(soal.nada[h.i], .2); rin().nyala?.(h.i); } } else { arena.angka(h.i + 1); nada(392 + h.i * 40, .15); } h.i++; } else { rin().papan.nyala(-1); hitungan = null; } }

    /* pemain */
    const napak = P.y <= P.alas + (P.air ? .35 : .03), lumpur = basah(P.x) && napak; sisaNos = max(0, sisaNos - dt);
    let batas = keadaan === 'jalan' ? (ke < 3 ? rin().henti : TURBO) : Infinity, mau = 0, tenaga = 5.5, api = 0;
    const bolehGas = ['jalan', 'siap', 'nos', 'turbo', 'lompat'].includes(keadaan); P.gas = tekan && bolehGas;
    if (keadaan === 'jalan') { mau = tekan ? (P.air ? 5.6 * P.renang : lumpur ? 4 : 8.2) : 0; api = tekan ? .3 : 0; }
    if (keadaan === 'siap' && tekan) { keadaan = 'nos'; sisaNos = 2.3; P.selip = .5; }
    if (keadaan === 'turbo' && tekan) { keadaan = 'lompat'; sisaNos = 9; P.selip = .6; kotak = 0; isiTangki(); pesan(...(T[0].sayap ? ['Tahan terus, kamu terbang!', 'Keep holding, you can fly!'] : ['Lompatan Turbo!', 'Turbo jump!'])); }
    if (keadaan === 'nos') { const rem = ke < 2 ? rintangan[ke + 1].henti : TURBO; if (P.x > rem - 10) sisaNos = 0; mau = P.air ? 8.4 * P.renang : 11.5; tenaga = 3.2; api = 1; if (P.x > rin().lewat && sisaNos <= 0) { keadaan = 'jalan'; ke++; letup = .45; tombolGas(false); pesan(...(ke === 3 ? ['Tangki NOS penuh! Ayo ke tanjakan!', 'NOS is full! Go to the big ramp!'] : ajak())); } }
    if (keadaan === 'lompat') { mau = P.x < PUNCAK || P.sayap && P.udara > .1 ? 13.5 : H.karapan ? 9.5 : 8; tenaga = 3.5; api = P.x < PUNCAK + 2 || P.udara > .05 ? 1 : 0; if (P.x > AKHIR) { api = 0; selesai(); } }
    if (keadaan === 'selesai') mau = P.x < AKHIR + 6 ? 3 : 0;
    const direm = batas < Infinity && (batas - P.x) * 1.9 < P.v; if (batas < Infinity) mau = min(mau, max(0, (batas - P.x) * 1.9)); if (letup > 0) { const s = letup; letup -= dtAsli; for (const w of [.38, .16]) if (s > w && letup <= w) { P.nos.letup(); letupan(); } }
    if (napak || keadaan === 'nos') P.v += (mau - P.v) * (1 - exp(-dt * (mau > P.v ? tenaga * .55 : direm ? 9 : lumpur ? 2.6 : 1.1))); if (P.v < .02) P.v = 0; P.api = api;
    if (keadaan === 'jalan' && batas - P.x < .35 && P.v < .8) { P.v = 0; if (ke < 3) mulaiTanya(); else { keadaan = 'turbo'; tekan = false; tombolGas(true); pesan('Tahan NOS, lompat tinggi!', 'Hold NOS and jump high!'); } }
    const r = rintangan[ke]; if (r?.sentuh && !r.hancurkan && keadaan === 'nos' && max(...T.map(q => q.x)) > r.sentuh) { r.hancurkan = true; r.hancur(P.v); }

    /* teman: menyalip bergantian, menunggu di rintangan */
    for (const q of [T[1], T[2]]) {
      const goyang = q.i === 1 ? -1.1 + 1.7 * sin(jam * .42) : .8 + 1.8 * sin(jam * .33 + 2.4); let tuju = P.x + goyang, lim = batas < Infinity || ['tanya', 'salah', 'benar', 'siap'].includes(keadaan) ? (ke < 3 ? rin().henti : TURBO) + (q.i === 1 ? -.7 : .35) : Infinity, macet = ke < 3 && q.i === 1 && rin().macet && !rin().bebas();
      if (macet) { lim = rin().macet; if (P.x > lim - 9) tuju = lim + 1; }
      if (keadaan === 'hitung' || keadaan === 'pilih') tuju = q.x; if (keadaan === 'turbo') lim = TURBO + (q.i === 1 ? -.7 : .35); if (keadaan === 'lompat' && P.x < AKHIR - 16) tuju = P.x + (q.i === 1 ? -1.9 : -.7); if (keadaan === 'selesai') tuju = P.x + (q.i === 1 ? -1.4 : .9);
      if (q.udara > .3 && keadaan === 'lompat') continue; const v = THREE.MathUtils.clamp(P.v + (min(tuju, lim) - q.x) * 1.7, 0, 14.5), w = min(v, max(0, (lim - q.x) * 2.4)); q.v += (w - q.v) * (1 - exp(-dt * 5)); q.gas = q.v > 1; q.api = P.api === 1 && !macet && q.v > 4 ? 1 : q.v > P.v + .8 && q.v > 3 ? .3 : 0;
      if (macet && q.x > lim - .5) { q.tenggelam += (.24 - q.tenggelam) * (1 - exp(-dt * 1.6)); if (sin(jam * 1.7) > .93 && !tenang) q.selip = .25; } else if (!macet) q.tenggelam *= exp(-dt * 6);
    }
    T.forEach(q => gerakTruk(q, dt, t)); rintangan.forEach((q, i) => { const dekat = abs(q.henti - P.x) < 34; q.tampil?.(dekat); if (dekat || q.selalu && abs(q.henti - P.x) < 70) { q.maju(dt, t, T, main); q.papan.maju(dtAsli); } });
    for (const b of bintang) { if (!b.u && P.x > b.x - .5 && keadaan === 'lompat') { b.u = .01; dapat++; nada(520 + dapat * 55, .22); arena.angka(dapat); } if (b.u) { b.u += dtAsli * 2.6; b.m.position.lerp(V(P.x, P.y + 1, LAJUR[0]), 1 - exp(-dtAsli * 12)); b.m.scale.setScalar(max(.01, 1.5 - b.u)); b.m.visible = b.u < 1.5; } else if (!tenang) { b.m.rotation.y = t * 1.8 + b.x; } }
    if (karapan) { const jalan = keadaan === 'lompat' && P.x > H.karapan - 12 || keadaan === 'selesai'; karapan.pasangan.forEach((p, i) => { const batasX = AKHIR + 7 - i * 1.6, m = jalan ? min(max(0, (batasX - p.x) * 1.4), THREE.MathUtils.clamp(7.6 + (P.x + (i ? 3.2 : 5.6) + sin(jam * 1.1 + i * 2) * 1.3 - p.x) * .8, 5.5, 12.5)) : 0; p.v += (m - p.v) * (1 - exp(-dt * 2.6)); p.x += p.v * dt; }); const tampak = P.x > H.karapan - 45; karapan.pasangan.forEach(p => { p.g.visible = tampak; }); if (tampak) karapan.maju(dt, t, karapan.pasangan[0].v, x => medan.tinggi(x, -6.6), efek); }
    for (const [i, [x, c]] of (opsi.cerita || []).entries()) if (!ceritaKe.has(i) && P.x > x && ['jalan', 'lompat'].includes(keadaan)) { ceritaKe.add(i); pesan(...c); }
    // Penonton duduk tenang saat soal muncul, lalu bersorak saat truk beraksi.
    const diam = keadaan === 'tanya' || keadaan === 'pilih'; semangat = { hitung: .5, jalan: .38, tanya: 0, salah: .3, benar: .8, siap: .55, nos: 1, turbo: .6, lompat: 1, selesai: 1 }[keadaan] ?? .25; penonton.maju(dtAsli, t, semangat, diam, P.x);
    // Musik daerah: pelan dan tanpa gendang saat soal, ramai saat NOS, lompatan, dan garis akhir. musikLanjut: [x, lagu] setelah menyeberang.
    if (opsi.musikLanjut) musik.ganti(P.x > opsi.musikLanjut[0] ? opsi.musikLanjut[1] : opsi.musik || opsi.id); if (bunyiMulai) musik.maju(['nos', 'lompat'].includes(keadaan) || keadaan === 'selesai' && P.x < AKHIR + 5.5 ? 2 : ['tanya', 'salah', 'pilih'].includes(keadaan) ? 0 : 1, keadaan === 'tanya' || keadaan === 'salah' ? .4 : 1); sorak.atur(keadaan === 'selesai' && P.x > AKHIR + 5.5 ? .45 : semangat, dtAsli);
    const nos = P.nos.nilai(); if (['jalan', 'siap', 'nos', 'turbo', 'lompat', 'hitung', 'tanya'].includes(keadaan)) mesin.atur(min(1, P.v / 12 + (P.gas ? .16 : .04)), nos > .6 ? 1 : 0);
    medan.maju(dt); efek.maju(dt, (x, z) => medan.tinggi(x, z), nos > .6 && P.v > 7 ? 1 : 0, P.x);

    /* kamera */
    const tegak = arena.kamera.aspect < 1, tanya = ['tanya', 'salah', 'benar'].includes(keadaan), sampai = keadaan === 'selesai';
    if (tanya) { const Q = rin(), xp = Q.papan.g.position.x + (tegak && Q.tegak ? Q.tegak[0] : tegak && Q.geser ? -.8 : Q.geser ?? (Q.macet ? 1.6 : 0)), yp = Q.papan.g.position.y; lihat.incar.set(tegak ? xp - (rin().macet ? 1 : .1) : xp - 1.6, (tegak ? 2.2 : 2.05) + yp * .85, -1); lihat.arah.set(.02, .2, 1); lihat.lebar = tegak ? Q.tegak?.[1] || 6.8 + (Q.geser ? .8 : 0) : Q.lebar || 12.4; lihat.tinggi = tegak ? 7 : Q.tinggi || 6.6; lihat.cepat = 3.2; }
    else if (sampai) { lihat.incar.set(P.x + .2, 1.2, -.4); lihat.arah.set(.75, .32, 1); lihat.lebar = tegak ? 6.4 : 10; lihat.tinggi = 6.2; lihat.cepat = 2.4; }
    else { const cepat = nos > .6 ? 1 : 0; lihat.incar.set(P.x + (tegak ? .7 : 1.5) + P.v * .09, 1.05 + (P.y - .04) * .7, -.4); lihat.arah.set(-.46, .36, 1); lihat.lebar = (tegak ? 6.6 : 11.5) * (1 + cepat * .14); lihat.tinggi = 6.3 * (1 + cepat * .12); lihat.cepat = 6.5; for (const [a, b, f] of opsi.pandang || []) { const k = di(P.x, a, b, 5) * (f - 1); lihat.lebar *= 1 + k; lihat.tinggi *= 1 + k; lihat.incar.y += k * 2.2; lihat.cepat = 4; }
      // Kamera di belakang truk, misalnya saat menembus deretan pintu.
      for (const [a, b] of opsi.belakang || []) { const k = di(P.x, a, b, 3); if (k > .01) { lihat.arah.lerp(V(-1, tegak ? .06 : .085, .03), k); lihat.incar.x += .8 * k; lihat.incar.y += .3 * k; lihat.incar.z += .8 * k; lihat.lebar *= 1 - (tegak ? 0 : .2) * k; lihat.tinggi *= 1 - .25 * k; lihat.cepat = 4.5; } } }
    arena.bukit.position.x = P.x * .86; arena.bukit.position.y = -13 * LT.reduce((k, [a, b]) => b - a > 20 ? max(k, halus(P.x, a - 6, a + 10) * (1 - halus(P.x, b - 6, b + 10)))  : k, 0) - (SELAM ? 13 * di(P.x, SELAM[0], SELAM[1], 6) : 0);
  }, mulaiPilih, () => { if (keadaan === 'tanya') bacakan(); else if (keadaan === 'jalan') pesan(...ajak()); else if (keadaan === 'pilih' && opsi.pilihJenis) pesan('Mau tantangan apa?', 'Pick a challenge!'); else arena.ucapLagi(); });
  addEventListener('pagehide', () => T[0].kuasa.lepas(), { once: true });
  aturUlang(); Object.assign(lihat, { incar: V(1.5, 1.05, -.4), arah: V(-.46, .36, 1), lebar: 11.5, tinggi: 6.3 });
  window.arena3d = { langkah, ...arena, T, rintangan, penonton, bintang: () => [dapat, bintang.length], injak, medan, jawab, gas: injakGas, pilih: mulaiMain, info: () => ({ keadaan, ke, x: +P0().x.toFixed(1), v: +P0().v.toFixed(1), kotak, jenis: soal?.jenis, benar: soal?.benar, meleset, aktif: aktif.join(''), teman: T.slice(1).map(q => [q.id, +q.x.toFixed(1)]) }) };
  function P0() { return T[0]; }
}

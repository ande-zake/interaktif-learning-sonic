// Skin truk: motif badan, warna velg, dan jejak ban. Motif ditempelkan pada bentuk badan apa pun lewat letaknya di truk,
// jadi satu gambar berlaku untuk kesepuluh truk. Semua gambar dibuat sendiri dengan kanvas.
import * as THREE from 'three';
import { BATIK } from './soal3d.js';
import { skinTruk } from './hadiah3d.js';

const { PI, sin, cos, floor, min } = Math, TINTA = '#2b2350';
const acakTetap = n => { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const garis = (g, w, t) => { g.strokeStyle = w; g.lineWidth = t; g.lineJoin = g.lineCap = 'round'; g.stroke(); }, isi = (g, w) => { g.fillStyle = w; g.fill(); };
const poli = (g, t) => { g.beginPath(); t.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };

/* ---------- stempel untuk pola buatan anak: digambar di kotak -24..24 ---------- */
const jalur = d => (g, w) => { const p = new Path2D(d); g.fillStyle = w; g.fill(p); g.strokeStyle = TINTA; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(p); };
export const STEMPEL = [
  ['bintang', 'star', '#ffd23f', jalur('M0-19 5.500-7 19-6 8.500 3 12 17 0 9.500-12 17-8.500 3-19-6-5.500-7Z'), 784],
  ['hati', 'heart', '#ff5d7e', jalur('M0 17C-23 1-18-17-8-16-3-16 0-12 0-9 0-12 3-16 8-16 18-17 23 1 0 17Z'), 659],
  ['petir', 'lightning', '#ffe14a', jalur('M5-20-13 3H-1L-6 20 13-4H1Z'), 988],
  ['daun', 'leaf', '#6ecb4a', jalur('M-15 15C-18-8-2-19 17-17 18 2 8 17-15 15Z'), 523],
  ['bola', 'ball', '#ff8a2a', jalur('M0-16A16 16 0 1 1 0 16 16 16 0 1 1 0-16Z'), 440],
  ['tetes', 'drop', '#5cc8ff', jalur('M0-19C10-5 14 1 14 6A14 13 0 0 1-14 6C-14 1-10-5 0-19Z'), 587],
  ['bulan', 'moon', '#fff3c0', jalur('M6-18A18 18 0 1 0 17 9 15 15 0 0 1 6-18Z'), 392],
  ['wajik', 'diamond', '#b78bff', jalur('M0-19 14 0 0 19-14 0Z'), 698]
];
export const gambarStempel = (i, u = 40) => { const s = STEMPEL[i], c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(48, 48); g.scale(1.9, 1.9); s[3](g, s[2]); return `<img src="${c.toDataURL()}" width="${u}" height="${u}" alt="">`; };

/* ---------- motif ---------- */
// Menggambar satu benda beserta salinannya di seberang tepi, supaya ubinnya bersambung.
const sambung = (g, u, x, y, f) => { for (const a of [-u, 0, u]) for (const b of [-u, 0, u]) { g.save(); g.translate(x + a, y + b); f(g); g.restore(); } };
const kain = i => (g, u) => { const k = u / 4, m = BATIK[i]; g.fillStyle = m[1]; g.fillRect(0, 0, u, u); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.save(); g.beginPath(); g.rect(x * k, y * k, k, k); g.clip(); g.translate((x + .5) * k, (y + .5) * k); g.scale(k / 48, k / 48); m[2](g); g.restore(); } };
// [nama id, nama en, harga atau 0, gambar(g, u), lebar ubin di truk, kota pembukanya]
export const MOTIF = {
  polos: ['Polos', 'Plain', 0, null],
  buatanku: ['Buatanku', 'My own', 0, null],
  petir: ['Petir', 'Lightning', 2, (g, u) => { for (const [x, y, s] of [[64, 60, 1.7], [190, 190, 1.7], [190, 62, 1], [62, 190, 1]]) sambung(g, u, x, y, g => { g.rotate(.2); g.scale(s, s); STEMPEL[2][3](g, '#ffe14a'); }); }, 1.1],
  permen: ['Permen', 'Candy', 2, (g, u) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, u, u); g.lineCap = 'butt'; for (let i = -4; i < 9; i++) { g.beginPath(); g.moveTo(i * 64 - 40, u + 40); g.lineTo(i * 64 + u + 40, -40); g.strokeStyle = i % 2 ? '#ff5d8f' : '#5fd3e8'; g.lineWidth = 24; g.stroke(); } }, 1.2],
  rimba: ['Rimba', 'Jungle', 2, (g, u) => { const r = acakTetap(7); g.fillStyle = '#2f7a3d'; g.fillRect(0, 0, u, u); for (let i = 0; i < 26; i++) { const x = r() * u, y = r() * u, a = r() * 7, w = ['#1f5a2e', '#57b04a', '#8fd45a', '#3f9a4a'][i % 4]; sambung(g, u, x, y, g => { g.rotate(a); g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(0, -24, 34, 0); g.quadraticCurveTo(0, 24, -34, 0); isi(g, w); g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); garis(g, 'rgba(20,50,20,.45)', 2.5); }); } }, 1.3],
  lava: ['Lava', 'Lava', 3, (g, u) => { const r = acakTetap(5); g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, u, u); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = (i + .5 + (j % 2) * .5 + (r() - .5) * .18) * u / 4, y = (j + .5 + (r() - .5) * .18) * u / 4, n = 6 + floor(r() * 2), T = Array.from({ length: n }, (_, k) => [cos(k / n * 2 * PI) * (27 + r() * 7), sin(k / n * 2 * PI) * (27 + r() * 7)]); sambung(g, u, x, y, g => { poli(g, T); garis(g, '#ffd23f', 7); poli(g, T); isi(g, '#33151a'); garis(g, '#5a2020', 3); }); } }, 1.3],
  es: ['Es', 'Ice', 3, (g, u) => { const r = acakTetap(11), k = u / 4, T = [0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4].map(j => { const a = (i % 4) * 5 + (j % 4); return [i * k + sin(a * 9) * 15, j * k + cos(a * 7) * 15]; })), W = ['#c8f0ff', '#8fdcf8', '#ffffff', '#62bfe8', '#aee8fb']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const [a, b, c, d] = [T[i][j], T[i + 1][j], T[i + 1][j + 1], T[i][j + 1]]; for (const t of [[a, b, c], [a, c, d]]) { poli(g, t); isi(g, W[floor(r() * 5)]); garis(g, '#e9fbff', 2.5); } } }, 1.4],
  galaksi: ['Galaksi', 'Galaxy', 4, (g, u) => { const r = acakTetap(3); g.fillStyle = '#1d1450'; g.fillRect(0, 0, u, u); for (let i = 0; i < 9; i++) { const x = r() * u, y = r() * u, R = 40 + r() * 50, w = ['122,60,200', '40,120,220', '230,80,170'][i % 3]; sambung(g, u, x, y, g => { const a = g.createRadialGradient(0, 0, 0, 0, 0, R); a.addColorStop(0, `rgba(${w},.75)`); a.addColorStop(1, `rgba(${w},0)`); g.fillStyle = a; g.fillRect(-R, -R, R * 2, R * 2); }); } for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(r() * u, r() * u, 1 + r() * 2.4, 0, 7); isi(g, i % 4 ? '#ffffff' : '#ffe27a'); } for (const [x, y] of [[60, 70], [190, 180]]) { g.save(); g.translate(x, y); g.scale(.9, .9); STEMPEL[0][3](g, '#ffe27a'); g.restore(); } }, 1.6],
  api: ['Api', 'Flames', 4, (g, u) => { for (const [y, geser] of [[u * .5, 0], [u, 32]]) for (let i = 0; i < 4; i++) sambung(g, u, i * 64 + geser, y, g => { for (const [s, w] of [[1, '#ff3d1f'], [.7, '#ff9a1f'], [.4, '#ffe14a']]) { g.save(); g.scale(s, s); g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-30, -48, 10, -104); g.quadraticCurveTo(4, -60, 30, -34); g.quadraticCurveTo(34, -10, 30, 0); g.quadraticCurveTo(0, 14, -30, 0); isi(g, w); g.restore(); } }); }, 1.2],
  emas: ['Lumpur Emas', 'Golden Mud', 5, (g, u) => { const r = acakTetap(17); g.fillStyle = '#f5b521'; g.fillRect(0, 0, u, u); for (let i = 0; i < 30; i++) { const x = r() * u, y = r() * u, s = 8 + r() * 22, w = ['#ffdc6b', '#d98a10', '#fff0b0', '#e9a317'][i % 4]; sambung(g, u, x, y, g => { g.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * 2 * PI, q = s * (.8 + .35 * sin(k * 2.4 + i)); g[k ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } g.closePath(); isi(g, w); }); } }, 1.3],
  kawung: ['Batik Kawung', 'Kawung Batik', 0, kain(0), 1.3, 'yogyakarta'],
  mega: ['Mega Mendung', 'Cloud Batik', 0, (g, u) => { g.fillStyle = '#c42f3a'; g.fillRect(0, 0, u, u); const awan = (x, y) => sambung(g, u, x, y, g => { ['#ffffff', '#a8d4f2', '#5b9fdc', '#2f6fc0', '#1d4a94'].forEach((w, i) => { const s = 1 - i * .17; g.beginPath(); for (const [a, b, R] of [[-34, 8, 20], [-12, -8, 25], [18, -4, 22], [40, 10, 16], [4, 12, 22]]) { g.moveTo((a + R) * s, b * s); g.arc(a * s, b * s, R * s, 0, 7); } isi(g, w); }); }); awan(64, 66); awan(192, 194); }, 1.4, 'bandung'],
  ulos: ['Ulos', 'Ulos Cloth', 0, (g, u) => { g.fillStyle = '#7a1520'; g.fillRect(0, 0, u, u); for (const y of [0, 128]) { g.fillStyle = '#1b1520'; g.fillRect(0, y, u, 44); g.fillStyle = '#f3e6cf'; g.fillRect(0, y + 46, u, 5); g.fillRect(0, y + 120, u, 5); for (let i = 0; i < 8; i++) { poli(g, [[i * 32 + 16, y + 6], [i * 32 + 28, y + 22], [i * 32 + 16, y + 38], [i * 32 + 4, y + 22]]); isi(g, i % 2 ? '#e2a13a' : '#f3e6cf'); poli(g, [[i * 32, y + 112], [i * 32 + 16, y + 62], [i * 32 + 32, y + 112]]); isi(g, i % 2 ? '#e2a13a' : '#c8323c'); } } }, 1.2, 'medan'],
  songket: ['Songket', 'Songket Cloth', 0, (g, u) => { g.fillStyle = '#8c1036'; g.fillRect(0, 0, u, u); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128 + 64, y = j * 128 + 64; for (const [s, w] of [[62, '#f2c24b'], [50, '#8c1036'], [40, '#f2c24b'], [26, '#5c0a24']]) { poli(g, [[x, y - s], [x + s, y], [x, y + s], [x - s, y]]); isi(g, w); } for (let k = 0; k < 8; k++) { const a = k * PI / 4; g.beginPath(); g.ellipse(x + cos(a) * 12, y + sin(a) * 12, 8, 4, a, 0, 7); isi(g, '#ffe39a'); } } for (const [x, y] of [[0, 0], [u, 0], [0, u], [u, u], [128, 128], [128, 0], [0, 128], [u, 128], [128, u]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); isi(g, '#f2c24b'); } }, 1.3, 'palembang'],
  endek: ['Endek', 'Endek Cloth', 0, (g, u) => { g.fillStyle = '#0f6f7d'; g.fillRect(0, 0, u, u); for (let y = -1; y < 5; y++) for (const [d, w, t] of [[0, '#f6d365', 12], [16, '#ffffff', 5], [30, '#e4568b', 12]]) { g.beginPath(); for (let i = -1; i <= 17; i++) g[i > -1 ? 'lineTo' : 'moveTo'](i * 16, y * 64 + d + (i % 2 ? 22 : 0)); g.strokeStyle = w; g.lineWidth = t; g.lineJoin = 'miter'; g.stroke(); } }, 1.2, 'denpasar'],
  sasirangan: ['Sasirangan', 'Sasirangan Cloth', 0, (g, u) => { g.fillStyle = '#5b2a9a'; g.fillRect(0, 0, u, u); for (let i = 0; i < 4; i++) { g.beginPath(); for (let y = -4; y <= u + 4; y += 4) g[y > -4 ? 'lineTo' : 'moveTo'](i * 64 + 32 + sin(y / u * 4 * PI) * 15, y); garis(g, ['#ffd23f', '#ff7fb0'][i % 2], 20); g.setLineDash([3, 13]); garis(g, '#ffffff', 7); g.setLineDash([]); } }, 1.2, 'banjarmasin'],
  lipa: ['Lipa Sabbe', 'Bugis Silk', 0, (g, u) => { g.fillStyle = '#e0417c'; g.fillRect(0, 0, u, u); for (const p of [0, 128]) for (const [d, l, w] of [[10, 40, 'rgba(70,20,90,.5)'], [62, 10, 'rgba(255,225,110,.85)'], [86, 22, 'rgba(255,255,255,.4)'], [116, 5, 'rgba(255,225,110,.85)']]) { g.fillStyle = w; g.fillRect(p + d, 0, l, u); g.fillRect(0, p + d, u, l); } }, 1.1, 'makassar'],
  sentani: ['Ukiran Sentani', 'Sentani Carving', 0, (g, u) => { g.fillStyle = '#f0e2c4'; g.fillRect(0, 0, u, u); const pilin = (x, y, b, w) => sambung(g, u, x, y, g => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 5 * PI, R = 4 + i * .88; g[i ? 'lineTo' : 'moveTo'](cos(a) * R * b, sin(a) * R); } garis(g, w, 9); }); pilin(64, 64, 1, '#2a1a16'); pilin(192, 64, -1, '#b5381f'); pilin(64, 192, -1, '#b5381f'); pilin(192, 192, 1, '#2a1a16'); }, 1.3, 'jayapura']
};

/* ---------- velg dan jejak ---------- */
// Velg: [nama, en, harga, warna, warna kedua untuk belang, banyak belang, menyala]
export const VELG = {
  asli: ['Asli', 'Original', 0], emas: ['Emas', 'Gold', 2, '#ffc021', '#ffe89a', 10, .12], biru: ['Neon Biru', 'Neon Blue', 2, '#19b8ff', '#0a5fe0', 6, .7], permen: ['Permen', 'Candy', 3, '#ff4f86', '#ffffff', 8, .12], lahar: ['Lahar', 'Magma', 3, '#ff5a1a', '#ffd23f', 7, .75], pelangi: ['Pelangi', 'Rainbow', 4, 'pelangi', '', 0, .3]
};
// Jejak: [nama, en, harga, lambang, jenis butir, warna berurutan]
export const JEJAK = {
  debu: ['Debu', 'Dust', 0, '💨'], daun: ['Daun', 'Leaves', 2, '🍃', 'gumpal', ['#6ecb4a', '#3f9a3a', '#c7e05a']], salju: ['Salju', 'Snow', 2, '❄️', 'asap', ['#ffffff', '#cfefff']], gelembung: ['Gelembung', 'Bubbles', 3, '🫧', 'asap', ['#9fe9ff', '#ffc4ea', '#d3ffe0']], percik: ['Percikan', 'Sparks', 3, '✨', 'gumpal', ['#ffd23f', '#ff8a1e', '#fff6c0']], pelangi: ['Pelangi', 'Rainbow', 4, '🌈', 'asap', ['#ff4b4b', '#ff9a2a', '#ffe14a', '#4fca5a', '#3a9bff', '#a45cff']]
};

const kanvasPolos = u => { const c = document.createElement('canvas'); c.width = c.height = u; return [c, c.getContext('2d')]; };
const jadiTekstur = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.premultiplyAlpha = true; return t; };
const lukis = (g, u, f) => { g.save(); g.beginPath(); g.rect(0, 0, u, u); g.clip(); f(g, u); g.restore(); };
// Pola buatan anak: urutan stempel berulang ke samping, tiap baris bergeser setengah.
const kanvasCap = cap => { const n = cap.length, c = document.createElement('canvas'); c.width = n * 128; c.height = 256; const g = c.getContext('2d'); for (let b = 0; b < 2; b++) cap.forEach((s, i) => { g.save(); g.translate(i * 128 + 64, b * 128 + 64); g.scale(2.5, 2.5); STEMPEL[s][3](g, STEMPEL[s][2]); g.restore(); }); return c; };
export function gambarMotif(id, cap, u = 64) { const [c, g] = kanvasPolos(u); if (id === 'polos') { g.fillStyle = '#d9d3e6'; g.fillRect(0, 0, u, u); return c.toDataURL(); } g.fillStyle = '#7d8bb0'; g.fillRect(0, 0, u, u); if (id === 'buatanku') { const q = cap?.length > 1 ? cap : [0, 0, 1]; for (let b = 0; b < 3; b++) for (let i = 0; i < 3; i++) { g.save(); g.translate((i + .5) * u / 3, (b + .5) * u / 3); g.scale(u / 160, u / 160); const s = STEMPEL[q[i % q.length]]; s[3](g, s[2]); g.restore(); } } else { const [k, h] = kanvasPolos(256); lukis(h, 256, MOTIF[id][3]); g.drawImage(k, 0, 0, u, u); } return c.toDataURL('image/png'); }

// Pasang skin pada truk yang sudah jadi. Truk tetap memakai cat pilihan anak bila motifnya tembus pandang.
export function pasangSkin(truk, pilihan) {
  let gambar = null; const bahan = new Set(); truk.mobil.traverse(o => { const m = o.material; if (m?.userData?.pakai) bahan.add(m); });
  truk.skin = ({ motif = 'polos', velg = 'asli', jejak = 'debu', cap = [] } = {}) => {
    gambar?.dispose(); gambar = null; let lebar = 1, tinggi = 1; if (motif === 'buatanku' && cap.length > 1) { gambar = jadiTekstur(kanvasCap(cap)); lebar = cap.length * .5; tinggi = 1; } else if (MOTIF[motif]?.[3]) { const [c, g] = kanvasPolos(256); lukis(g, 256, MOTIF[motif][3]); gambar = jadiTekstur(c); lebar = tinggi = MOTIF[motif][4]; }
    for (const m of bahan) { m.userData.gambar.value = gambar; m.userData.pakai.value.set(gambar ? 1 : 0, lebar, tinggi); }
    if (duri.length && (gambar || peta)) { if (gambar) { const s = gambar.image, l = s.width / 16, c = document.createElement('canvas'); c.width = l; c.height = 16; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s, 0, 0, l, 16); peta = { d: g.getImageData(0, 0, l, 16).data, l, t: 16, a: lebar, b: tinggi }; } else peta = null; warnaiDuri(); }
    const v = VELG[velg]; truk.velg?.(v?.[3] ? { warna: v[3], dua: v[4], belang: v[5], nyala: v[6] } : null); const j = JEJAK[jejak]; truk.jejak = j?.[4] ? { jenis: j[4], warna: j[5] } : null;
  };
  // Duri ikut berwarna: tiap duri mengambil warna motif di tempatnya berdiri.
  const duri = []; truk.mobil.traverse(o => { if (o.isInstancedMesh && o.material.userData.duri) duri.push(o); }); let peta = null;
  function warnaiDuri() {
    const M = new THREE.Matrix4(), p = new THREE.Vector3(), w = new THREE.Color(), putih = new THREE.Color(1, 1, 1);
    for (const o of duri) { const cat = o.material.color; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); p.setFromMatrixPosition(M); w.copy(putih); if (peta) { const { d, l, t, a, b } = peta, u = ((p.x / a % 1) + 1) % 1, v = 1 - (((p.y > 2 ? -p.z : p.y) / b % 1) + 1) % 1, k = (min(t - 1, floor(v * t)) * l + min(l - 1, floor(u * l))) * 4; if (d[k + 3] > 90) { w.setRGB(d[k] / 255, d[k + 1] / 255, d[k + 2] / 255, THREE.SRGBColorSpace); w.setRGB(min(9, w.r / (cat.r + .02)), min(9, w.g / (cat.g + .02)), min(9, w.b / (cat.b + .02))); } } o.setColorAt(i, w); } o.instanceColor.needsUpdate = true; }
  }
  if (duri.length) { const dasar = truk.ubahWarna; truk.ubahWarna = w => { dasar(w); if (peta) warnaiDuri(); }; }
  if (pilihan) truk.skin(pilihan); return truk;
}
export const pakaikan = (truk, id) => pasangSkin(truk, skinTruk(id));

// Velg berwarna: belang atau pelangi mengikuti sudut roda. `m` bahan velgnya, `asal` warna dan sifat bawaannya.
export function aturVelg(m) {
  const asal = { warna: m.color.clone(), nyala: m.emissive.clone(), kuat: m.emissiveIntensity, logam: m.metalness }, kunci = m.customProgramCacheKey, ubah = m.onBeforeCompile;
  return o => {
    if (!o) { m.color.copy(asal.warna); m.emissive.copy(asal.nyala); m.emissiveIntensity = asal.kuat; m.metalness = asal.logam; m.onBeforeCompile = ubah; m.customProgramCacheKey = kunci; m.needsUpdate = true; return m.color; }
    const pelangi = o.warna === 'pelangi', a = new THREE.Color(pelangi ? '#ffffff' : o.warna), b = new THREE.Color(pelangi ? '#ffffff' : o.dua); m.color.copy(a); m.emissive.set('#ffffff'); m.emissiveIntensity = o.nyala; m.metalness = .25;
    m.customProgramCacheKey = () => 'velg-' + (pelangi ? 'pelangi' : 'belang'); m.onBeforeCompile = s => { s.uniforms.uDua = { value: new THREE.Vector3(b.r / a.r, b.g / a.g, b.b / Math.max(a.b, .01)) }; s.uniforms.uBelang = { value: o.belang }; s.vertexShader = 'varying vec3 vRoda;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoda=position;'); s.fragmentShader = 'varying vec3 vRoda; uniform vec3 uDua; uniform float uBelang;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat sR=atan(vRoda.y,vRoda.x);' + (pelangi ? 'diffuseColor.rgb*=.5+.5*cos(sR+vec3(0.,2.1,4.2));' : 'diffuseColor.rgb*=mix(vec3(1.),uDua,smoothstep(-.15,.15,sin(sR*uBelang)));')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb;'); }; m.needsUpdate = true; return m.color;
  };
}

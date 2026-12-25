// Bank soal untuk reli, peta, dan Taman Pola: pola, montir, konvoi, tumbuh, kembar, jumlah, kata, inggris, banding, ukuran, layar, kabel, lengkap, pasangan, bayangan, cermin. Setiap soal menggambar sendiri papannya.
import { buatTingkat, acak } from './arena3d.js';
import { KATA, WORD } from './bahasa3d.js';
import * as LP from './logika-pola3d.js';

export const BATU = [['merah', '#e0454f', 'M24 9a15 15 0 1 0 .01 0Z', 392, 'red'], ['biru', '#3a86d8', 'M24 8 41 39H7Z', 494, 'blue'], ['kuning', '#f3b71d', 'M24 6l5.5 11.6 12.7 1.7-9.3 8.8 2.3 12.6L24 34.6l-11.2 6.1 2.3-12.6-9.3-8.8 12.7-1.7Z', 587, 'yellow'], ['hijau', '#46a552', 'M10 10H38V38H10Z', 330, 'green']];
export const KATA_UMUM = [['⚽', 'bo la', 'ball'], ['📖', 'bu ku', 'book'], ['👕', 'ba ju', 'shirt'], ['👀', 'ma ta', 'eyes'], ['🎩', 'to pi', 'hat'], ['🐄', 'sa pi', 'cow'], ['🐴', 'ku da', 'horse'], ['🍞', 'ro ti', 'bread'], ['🎲', 'da du', 'dice'], ['🔨', 'pa lu', 'hammer'], ['🐟', 'i kan', 'fish'], ['🍎', 'a pel', 'apple'], ['🐔', 'a yam', 'chicken'], ['🐍', 'u lar', 'snake'], ['🥚', 'te lur', 'egg'], ['🚗', 'mo bil', 'car']];
const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif', HURUF = 'ui-rounded,"Nunito","Trebuchet MS",sans-serif', TINTA = '#2b2350';
const { abs } = Math, satu = a => a[Math.floor(Math.random() * a.length)], antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const teks = (g, s, x, y, u, c = TINTA) => { g.font = `800 ${u}px ${HURUF}`; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const emoji = (g, s, x, y, u) => { g.font = `${u}px ${EMOJI}`; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
export const gambarBatu = ([, warna, jalur], u = 52) => `<svg width="${u}" height="${u}" viewBox="0 0 48 48" aria-hidden="true"><rect x="1.5" y="1.5" width="45" height="45" rx="11" fill="${warna}" stroke="#2b2350" stroke-width="3"/><path d="${jalur}" fill="#fffaf0" stroke="#2b2350" stroke-width="2.5" stroke-linejoin="round" transform="translate(4.8 4.8) scale(.8)"/></svg>`;
const tanya = (...a) => kotakTanya(...a);
function kotakTanya(g, x, y, u) { g.lineWidth = u * .07; g.strokeStyle = TINTA; g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(x - u / 2, y - u / 2, u, u, u * .2); g.fill(); g.setLineDash([u * .16, u * .1]); g.stroke(); g.setLineDash([]); teks(g, '?', x, y + u * .03, u * .72); }
function batu(g, b, x, y, u) { g.save(); g.translate(x - u / 2, y - u / 2); g.scale(u / 48, u / 48); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.fillStyle = b[1]; g.beginPath(); g.roundRect(1.5, 1.5, 45, 45, 11); g.fill(); g.stroke(); g.translate(4.8, 4.8); g.scale(.8, .8); const p = new Path2D(b[2]); g.fillStyle = '#fffaf0'; g.fill(p); g.stroke(p); g.restore(); }
// Sekelompok benda tersusun rapi supaya mudah dihitung. `nyala` membesarkan benda yang sedang dihitung.
function kelompok(g, e, n, cx, cy, lebar, u, mulai = 0, nyala = -1, tinggi = 430) {
  const kol = n <= 3 ? n : n === 4 ? 2 : Math.min(3, Math.ceil(n / 2)), bar = Math.ceil(n / kol), s = Math.min(u, lebar / kol, tinggi / bar);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / kol), isi = Math.min(kol, n - r * kol), besar = mulai + i === nyala ? 1.25 : 1; emoji(g, e, cx + (i % kol - (isi - 1) / 2) * s, cy + (r - (bar - 1) / 2) * s, s * .78 * besar); }
}
// Letak jawaban diundi dulu supaya angka yang benar tidak selalu di tengah.
const pilihAngka = (n, banyak, maks) => { const muat = acak(Array.from({ length: banyak }, (_, k) => k)).find(k => n - k >= 1 && n + banyak - 1 - k <= maks) ?? 0, s = [n]; for (let i = 0; i < muat; i++) s.unshift(s[0] - (s[0] - 1 > muat - i && Math.random() < .3 ? 2 : 1)); for (let i = muat + 1; i < banyak; i++) { const a = s.at(-1); s.push(a + (a + 2 + banyak - 1 - i <= maks && Math.random() < .3 ? 2 : 1)); } return s; };
const angkaTombol = n => [`<b class="besar">${n}</b>`, String(n)];

// Layar kapal pinisi: tiga layar depan, dua layar besar, dua layar puncak.
const LAYAR = [[[650, 372], [452, 118], [572, 368]], [[716, 352], [456, 84], [636, 354]], [[778, 332], [460, 52], [702, 340]], [[422, 366], [426, 150], [274, 112], [252, 360]], [[214, 366], [216, 176], [84, 138], [62, 354]], [[422, 138], [426, 30], [284, 98]], [[214, 164], [216, 56], [94, 122]]];
function gambarPinisi(g, W, H, ada, nyala, tandai) {
  g.save(); g.translate(W * .09, 0); g.fillStyle = '#bfe9f7'; g.fillRect(-W, H * .84, W * 3, H); g.lineJoin = 'round'; g.strokeStyle = TINTA; g.lineWidth = 9; g.beginPath(); g.moveTo(432, 390); g.lineTo(432, 22); g.moveTo(222, 390); g.lineTo(222, 48); g.moveTo(640, 388); g.lineTo(800, 326); g.stroke();
  LAYAR.forEach((t, i) => { const isi = i < ada; if (!isi && !tandai) return; g.beginPath(); t.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.lineWidth = i === nyala ? 11 : 6; if (isi) { g.fillStyle = i === nyala ? '#ffd23f' : ['#e83e52', '#f7bd1f', '#2f86d8', '#ff8a2a', '#46a552', '#8b5bd6', '#0d8f80'][i]; g.fill(); g.stroke(); } else { g.setLineDash([16, 12]); g.fillStyle = i === nyala ? '#ffe89a' : 'rgba(255,255,255,.8)'; g.fill(); g.stroke(); g.setLineDash([]); } });
  g.fillStyle = '#8a5230'; g.beginPath(); g.moveTo(18, 372); g.quadraticCurveTo(340, 416, 690, 366); g.quadraticCurveTo(620, 476, 520, 480); g.lineTo(130, 480); g.quadraticCurveTo(44, 466, 18, 372); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); g.restore();
}
// Gambar untuk tombol, digambar dengan cara yang sama seperti di papan. gambar(g, u) memakai kotak u x u.
export function gbrTombol(gambar, lebar = 72, tinggi = 72) { const c = document.createElement('canvas'), k = 2.5; c.width = lebar * k; c.height = tinggi * k; const g = c.getContext('2d'); g.scale(k, k); gambar(g, lebar, tinggi); return `<img src="${c.toDataURL()}" width="${lebar}" height="${tinggi}" alt="">`; }
const garis = (g, w, l) => { g.lineWidth = l; g.strokeStyle = w; g.stroke(); };
function bulat(g, x, y, r, w, rx = r) { g.beginPath(); g.ellipse(x, y, rx, r, 0, 0, 7); g.fillStyle = w; g.fill(); }

// Motif: [nama, warna, gambar(g) di tengah kotak -24..24, nada, nama Inggris].
const ubin = (g, m, x, y, u) => { g.save(); g.translate(x, y); g.scale(u / 48, u / 48); g.beginPath(); g.roundRect(-22.5, -22.5, 45, 45, 9); g.fillStyle = m[1]; g.fill(); g.save(); g.clip(); m[2](g); g.restore(); g.beginPath(); g.roundRect(-22.5, -22.5, 45, 45, 9); garis(g, TINTA, 3); g.restore(); };
export const BATIK = [
  ['kawung', '#5a3320', g => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(Math.PI / 4 + i * Math.PI / 2); g.beginPath(); g.ellipse(11.5, 0, 9.5, 6.2, 0, 0, 7); g.fillStyle = '#f6e3b8'; g.fill(); bulat(g, 11.5, 0, 1.6, '#5a3320'); g.restore(); } bulat(g, 0, 0, 2.6, '#e2a13a'); }, 392, 'kawung'],
  ['parang', '#f3dfb2', g => { g.rotate(-Math.PI / 4); for (let i = -2; i < 3; i++) { g.beginPath(); for (let x = -36; x <= 36; x += 2) g[x > -36 ? 'lineTo' : 'moveTo'](x, i * 15 + 2.6 * Math.sin(x * .42)); garis(g, '#6b3a1e', 6.5); } }, 494, 'parang'],
  ['truntum', '#1f3f63', g => { for (const [x, y, s] of [[0, 0, 1], [-14, -14, .45], [14, -14, .45], [-14, 14, .45], [14, 14, .45]]) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s); g.lineCap = 'round'; garis(g, '#fff3d6', 4 * s + .6); } bulat(g, x, y, 3.6 * s, '#f0b429'); } }, 587, 'truntum'],
  ['ceplok', '#a8432c', g => { g.save(); g.rotate(Math.PI / 4); g.beginPath(); g.rect(-13, -13, 26, 26); g.fillStyle = '#f6e3b8'; g.fill(); g.beginPath(); g.rect(-7, -7, 14, 14); g.fillStyle = '#2c5a4a'; g.fill(); g.restore(); bulat(g, 0, 0, 4, '#f0b429'); }, 330, 'ceplok']
];
const bulu = (w, isi) => g => { g.save(); g.scale(1.15, 1.05); g.rotate(.5); g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(-13, 4, 0, -20); g.quadraticCurveTo(13, 4, 0, 20); g.fillStyle = w; g.fill(); garis(g, TINTA, 2.4); isi(g); g.beginPath(); g.moveTo(0, 22); g.lineTo(0, -13); garis(g, TINTA, 2); g.restore(); };
export const BULU = [
  ['kuning', '#fff3cf', bulu('#f3b71d', () => {}), 587, 'yellow', '#f3b71d'], ['merah', '#ffe0dd', bulu('#dd3b3f', g => { for (const y of [-8, 0, 8]) bulat(g, 0, y, 2.4, '#fffaf0'); }), 392, 'red', '#dd3b3f'],
  ['hijau', '#dff3e0', bulu('#2f9e55', g => { for (const y of [-6, 2, 10]) { g.beginPath(); g.moveTo(-5, y + 3); g.lineTo(0, y); g.lineTo(5, y + 3); garis(g, '#fffaf0', 2.2); } }), 330, 'green', '#2f9e55'], ['cokelat', '#f1e2d2', bulu('#8a5230', g => { bulat(g, 0, -7, 4.4, '#f3b71d', 3.4); }), 494, 'brown', '#8a5230']
];

// Perahu bidar: pendayung duduk berbaris. Susunan batu Nias: makin tinggi makin sempit.
const LENGKAP = {
  dayung(g, W, H, ada, nyala, tandai, n) {
    g.fillStyle = '#a8dce8'; g.fillRect(0, H * .62, W, H); g.lineJoin = 'round'; const s = (W - 190) / n;
    for (let i = 0; i < n; i++) { const x = 95 + s * (i + .5), isi = i < ada, b = i === nyala ? 1.16 : 1, r = Math.min(40, s * .38) * b; if (!isi && !tandai) continue; g.setLineDash(isi ? [] : [12, 9]); g.beginPath(); g.moveTo(x - s * .1, H * .5); g.lineTo(x - s * .46, H * .86); garis(g, isi ? '#7a4a28' : '#8a93a5', isi ? 13 : 6); g.beginPath(); g.roundRect(x - r * .95, H * .4, r * 1.9, H * .24, r * .5); g.fillStyle = isi ? i === nyala ? '#ffd23f' : BATU[i % 4][1] : '#fff'; g.fill(); garis(g, TINTA, 6); g.beginPath(); g.arc(x, H * .31, r, 0, 7); g.fillStyle = isi ? '#c98a5a' : '#fff'; g.fill(); garis(g, TINTA, 6); g.setLineDash([]); if (isi) { bulat(g, x - r * .34, H * .31, r * .13, TINTA); bulat(g, x + r * .34, H * .31, r * .13, TINTA); g.beginPath(); g.arc(x, H * .325, r * .42, .4, 2.74); garis(g, TINTA, 4); } }
    g.beginPath(); g.moveTo(14, H * .5); g.quadraticCurveTo(70, H * .6, 120, H * .6); g.lineTo(W - 120, H * .6); g.quadraticCurveTo(W - 70, H * .6, W - 14, H * .5); g.quadraticCurveTo(W - 70, H * .8, W - 150, H * .8); g.lineTo(150, H * .8); g.quadraticCurveTo(70, H * .8, 14, H * .5); g.closePath(); g.fillStyle = '#d8283c'; g.fill(); garis(g, TINTA, 8);
  },
  batu(g, W, H, ada, nyala, tandai, n) {
    g.fillStyle = '#b9d98a'; g.fillRect(0, H * .9, W, H); const t = H * .8 / n;
    for (let i = 0; i < n; i++) { const isi = i < ada; if (!isi && !tandai) continue; const l = W * (.62 - .3 * i / n) * (i === nyala ? 1.07 : 1), y = H * .92 - t * (i + 1); g.setLineDash(isi ? [] : [14, 10]); g.beginPath(); g.roundRect(W / 2 - l / 2, y + 2, l, t - 4, Math.min(20, t * .35)); g.fillStyle = isi ? i === nyala ? '#ffd23f' : ['#9a978f', '#b1ada3', '#8b8880'][i % 3] : '#fff'; g.fill(); garis(g, TINTA, 6); } g.setLineDash([]);
  }
};
// Ondel-ondel: wajah merah atau putih, baju bermotif, dan hiasan kembang kelapa di kepala.
function ondel(g, x, y, u, [warna, motif, putih], bayang) {
  g.save(); g.translate(x, y); g.scale(u / 100, u / 100); g.lineJoin = 'round'; g.lineCap = 'round';
  for (let i = -4; i < 5; i++) { const a = i * .3; g.beginPath(); g.moveTo(Math.sin(a) * 12, -34); g.lineTo(Math.sin(a) * 27, -30 - Math.cos(a) * 18); garis(g, bayang ? '#c9c6d6' : ['#e0454f', '#f3b71d', '#46a552', '#3a86d8'][(i + 4) % 4], 4); }
  g.beginPath(); g.moveTo(-15, -6); g.quadraticCurveTo(-32, 4, -30, 48); g.lineTo(30, 48); g.quadraticCurveTo(32, 4, 15, -6); g.closePath(); g.fillStyle = bayang ? '#e4e1ee' : warna; g.fill(); garis(g, TINTA, 3.4);
  if (!bayang) { g.save(); g.clip(); g.fillStyle = '#fffaf0'; if (motif === 0) for (const [p, q] of [[-14, 12], [14, 12], [0, 24], [-14, 36], [14, 36]]) bulat(g, p, q, 4.6, '#fffaf0'); else if (motif === 1) for (const q of [10, 23, 36]) { g.beginPath(); g.moveTo(-40, q); g.lineTo(40, q); garis(g, '#fffaf0', 5.5); } else for (const p of [-20, -7, 6, 19]) { g.beginPath(); g.moveTo(p, -10); g.lineTo(p, 52); garis(g, '#fffaf0', 4.6); } g.restore(); }
  g.beginPath(); g.ellipse(0, -20, 17, 18, 0, 0, 7); g.fillStyle = bayang ? '#f4f2fa' : putih ? '#fff4e6' : '#e2574c'; g.fill(); garis(g, TINTA, 3.4); if (bayang) { teks(g, '?', 0, -18, 26); teks(g, '?', 0, 26, 34); } else { for (const s of [-1, 1]) { bulat(g, s * 7, -23, 4.4, '#fff'); bulat(g, s * 7, -22.5, 2.2, TINTA); } g.beginPath(); g.arc(0, -15, 7, .3, 2.84); garis(g, TINTA, 2.8); if (!putih) { g.beginPath(); g.moveTo(-8, -14.5); g.quadraticCurveTo(-3, -18.5, 0, -15); g.quadraticCurveTo(3, -18.5, 8, -14.5); garis(g, TINTA, 2.6); } }
  g.restore();
}
// Truk kecil dari samping untuk soal bayangan. arah: -1 bayangan di kiri, 0 di bawah, 1 di kanan.
function trukBayang(g, x, y, u, arah) {
  g.save(); g.translate(x, y); g.scale(u / 100, u / 100); g.fillStyle = '#eccf98'; g.fillRect(-50, 24, 100, 26); if (arah !== null) { g.fillStyle = 'rgba(43,35,80,.62)'; g.beginPath(); if (arah) { g.moveTo(-arah * 22, 30); g.lineTo(arah * 22, 27); g.lineTo(arah * 49, 33); g.lineTo(arah * 49, 42); g.lineTo(arah * 6, 41); } else g.ellipse(0, 33, 30, 5.5, 0, 0, 7); g.fill(); }
  g.lineJoin = 'round'; g.beginPath(); g.moveTo(-28, 14); g.lineTo(-28, 0); g.lineTo(-10, -2); g.lineTo(-4, -16); g.lineTo(15, -16); g.lineTo(19, -2); g.lineTo(28, 1); g.lineTo(28, 14); g.closePath(); g.fillStyle = '#e83e52'; g.fill(); garis(g, TINTA, 3); g.beginPath(); g.roundRect(-1, -12, 13, 10, 2); g.fillStyle = '#bfe9f7'; g.fill(); garis(g, TINTA, 2.4); for (const s of [-16, 16]) { bulat(g, s, 19, 11, TINTA); bulat(g, s, 19, 4.6, '#ffd23f'); } g.restore();
}
const matahari = (g, x, y, r) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25); g.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); g.lineCap = 'round'; garis(g, '#ff9d1e', r * .22); } bulat(g, x, y, r, '#ffd23f'); garis(g, TINTA, r * .13); };
const SISI = { '-1': ['di sebelah kiri', 'on the left'], 0: ['di bawah truk', 'under the truck'], 1: ['di sebelah kanan', 'on the right'] };
// Gambar yang jelas punya arah, untuk soal cermin.
const BERARAH = [['🐟', 'ikan', 'fish'], ['🐘', 'gajah', 'elephant'], ['🐎', 'kuda', 'horse'], ['🚗', 'mobil', 'car'], ['🦆', 'bebek', 'duck'], ['🐢', 'kura-kura', 'turtle']];
const emojiArah = (g, e, x, y, u, a = 1, b = 1) => { g.save(); g.translate(x, y); g.scale(a, b); emoji(g, e, 0, 0, u); g.restore(); };

// Benda yang dipakai satu pola: batu berbentuk, emoji, atau motif kain. nama, en, warna papan, gambar, dan tombolnya.
export const BUAH = [['🍌', 'pisang', 'banana'], ['🍎', 'apel', 'apple'], ['🍇', 'anggur', 'grapes'], ['🍉', 'semangka', 'watermelon'], ['🍓', 'stroberi', 'strawberry'], ['🍍', 'nanas', 'pineapple']];
const TRUK_SOAL = [['🐯', 'macan', 'tiger'], ['🦏', 'badak', 'rhino'], ['🐘', 'gajah', 'elephant'], ['🦔', 'landak', 'hedgehog'], ['🐋', 'paus', 'whale'], ['🦎', 'komodo', 'komodo'], ['🐉', 'naga', 'dragon'], ['🦂', 'kalajengking', 'scorpion'], ['🐛', 'ulat', 'caterpillar'], ['🐢', 'kura-kura', 'turtle']];
export function perangkat(tema = {}) {
  const isi = tema.simbol, M = tema.motif || BATU;
  return {
    isi, nama: i => isi ? isi[i][1] : M[i][0], en: i => isi ? isi[i][2] : M[i][4], papan: i => isi ? BATU[i][1] : M[i][5] || M[i][1],
    gambar(g, i, x, y, u) { if (!isi) return (tema.motif ? ubin : batu)(g, M[i], x, y, u); g.fillStyle = tema.polos ? '#fff' : BATU[i][1]; g.beginPath(); g.roundRect(x - u / 2, y - u / 2, u, u, u * .2); g.fill(); g.lineWidth = u * .055; g.strokeStyle = TINTA; g.stroke(); emoji(g, isi[i][0], x, y + u * .03, u * .66); },
    tombol: i => isi ? `<b class="besar">${isi[i][0]}</b>` : tema.motif ? gbrTombol((g, l) => ubin(g, M[i], l / 2, l / 2, l * .97), 64, 64) : gambarBatu(BATU[i])
  };
}
// Satu baris pola. `bantu` memberi alas berselang-seling di bawah tiap putaran supaya bagian yang berulang terlihat.
export function barisPola(g, W, H, urut, k, { nyala = -1, terisi, bantu, unit, nomor } = {}) {
  const n = urut.length, l = (W - 24) / n, u = Math.min(l * .9, H * .6), cy = H * (nomor ? .42 : .5), x = i => 12 + l * (i + .5);
  if (unit && (bantu || terisi)) for (let a = 0; a < n; a += unit) { const b = Math.min(n, a + unit); g.beginPath(); g.roundRect(x(a) - l / 2 + 3, cy - u * .74, l * (b - a) - 6, u * 1.48, 26); g.fillStyle = a / unit % 2 ? '#bfe6e0' : '#ffdf8a'; g.fill(); g.lineWidth = 6; g.strokeStyle = a / unit % 2 ? '#0d8a7b' : '#e09a10'; g.stroke(); }
  urut.forEach((v, i) => { const b = i === nyala ? 1.1 : 1; if (v === null) kotakTanya(g, x(i), cy, u); else k.gambar(g, v, x(i), cy, u * b); if (nomor) teks(g, i + 1, x(i), H * .83, Math.min(78, l * .7)); });
}
// Mobil mainan bekas dari samping, untuk tumpukan.
function mobilTumpuk(g, x, y, l, h, w) { g.save(); g.translate(x, y); g.lineJoin = 'round'; g.beginPath(); g.roundRect(-l / 2, -h * .12, l, h * .42, h * .14); g.fillStyle = w; g.fill(); garis(g, TINTA, 4); g.beginPath(); g.moveTo(-l * .3, -h * .1); g.lineTo(-l * .2, -h * .44); g.lineTo(l * .16, -h * .44); g.lineTo(l * .3, -h * .1); g.closePath(); g.fillStyle = '#d6f1fa'; g.fill(); garis(g, TINTA, 4); for (const s of [-.28, .28]) bulat(g, l * s, h * .32, h * .15, TINTA); g.restore(); }

const RESEP = {
  // Susunan yang harus genap: pendayung perahu atau tumpukan batu.
  lengkap(t, tema) {
    const [bentuk, id, en, satu1, wadah, wadahEn, maks = 8] = tema.lengkap, n = t ? t === 1 ? 5 : t === 2 ? Math.min(7, maks) : maks : 6, ada = t ? antara(t === 1 ? 2 : 1, n - 1) : antara(2, 5), jawab = t ? n - ada : ada, p = pilihAngka(jawab, 3, 9);
    return { terpasang: ada, total: n, hitung: t < 2 ? jawab : 0, papan: jawab, gambar(g, W, H, { nyala = -1, terisi } = {}) { LENGKAP[bentuk](g, W, H, terisi && t ? n : ada, nyala < 0 ? -1 : t ? ada + nyala : nyala, t > 0 && t < 3, n); },
      tanya: t ? [`Perlu ${n} ${id}. Kurang berapa?`, `It needs ${n} ${en}. How many more?`] : [`Ada berapa ${id}?`, `How many ${en}?`], ucap: t ? [`${wadah} perlu ${KATA[n]} ${id}. Baru ada ${KATA[ada]}. Kurang berapa?`, `${wadahEn} needs ${WORD[n]} ${en}. It has ${WORD[ada]}. How many more?`] : undefined, pilihan: p.map(angkaTombol), benar: p.indexOf(jawab), jawab: [`${KATA[jawab]} ${id}`, `${WORD[jawab]} ${jawab === 1 ? satu1 : en}`] };
  },
  // Pasangan ondel-ondel: bajunya sama.
  pasangan(t) {
    const w = acak([0, 1, 2, 3]), m = acak([0, 1, 2]), pas = [w[0], m[0]], lain = t === 0 ? [[w[1], m[0]]] : t === 1 ? [[w[1], m[0]], [w[2], m[0]]] : t === 2 ? [[w[1], m[1]], [w[0], m[1]]] : [[w[0], m[1]], [w[1], m[0]]], p = acak([pas, ...lain]), putih = Math.random() < .5, MOTIF = ['bulat-bulat', 'garis tidur', 'garis berdiri'], EN = ['dots', 'stripes', 'lines'], sebut = ([a, b]) => `${BATU[a][0]} ${MOTIF[b]}`;
    return { gambar(g, W, H, { terisi } = {}) { ondel(g, W * .28, H * .54, H * .92, [BATU[pas[0]][1], pas[1], putih]); ondel(g, W * .72, H * .54, H * .92, [BATU[pas[0]][1], pas[1], !putih], !terisi); }, tanya: ['Mana pasangannya?', 'Find the matching one!'], ucap: ['Ondel-ondel mencari pasangannya. Bajunya sama persis. Yang mana?', 'Find the one with the same clothes!'], pilihan: p.map(k => [gbrTombol((g, l, h) => ondel(g, l / 2, h * .54, h * .94, [BATU[k[0]][1], k[1], !putih])), 'baju ' + sebut(k)]), benar: p.indexOf(pas), jawab: [`baju ${sebut(pas)}`, `${BATU[pas[0]][4]} with ${EN[pas[1]]}`] };
  },
  // Bayangan selalu jatuh di seberang matahari. Saat matahari tepat di atas, bayangannya di bawah.
  bayangan(t) {
    const balik = t === 3 && Math.random() < .6, arah = satu(t ? [-1, 0, 1] : [-1, 0, 1, 0]), p = t || !arah ? [-1, 0, 1] : acak([arah, 0]), xM = (W, a) => W / 2 - a * W * .36;
    if (balik) { const pj = [-1, 0, 1], mata = -arah; return { gambar(g, W, H, { terisi } = {}) { g.fillStyle = '#d3effa'; g.fillRect(0, 0, W, H); g.fillStyle = '#eccf98'; g.fillRect(0, H * .77, W, H); trukBayang(g, W / 2, H * .6, H * .72, arah); if (terisi) matahari(g, xM(W, arah), H * (arah ? .24 : .13), 42); }, tanya: ['Di mana mataharinya?', 'Where is the sun?'], ucap: ['Lihat bayangannya. Di mana mataharinya?', 'Look at the shadow. Where is the sun?'], pilihan: pj.map(a => [gbrTombol((g, l, h) => { g.fillStyle = '#d3effa'; g.fillRect(0, 0, l, h); matahari(g, l / 2 + a * l * .28, h * (a ? .34 : .24), 10); trukBayang(g, l / 2, h * .74, h * .5, null); }), ['kiri', 'atas', 'kanan'][a + 1]]), benar: pj.indexOf(mata), jawab: [['di sebelah kiri', 'tepat di atas', 'di sebelah kanan'][mata + 1], ['on the left', 'right above', 'on the right'][mata + 1]] }; }
    return { gambar(g, W, H, { terisi } = {}) { g.fillStyle = '#d3effa'; g.fillRect(0, 0, W, H); g.fillStyle = '#eccf98'; g.fillRect(0, H * .77, W, H); matahari(g, xM(W, arah), H * (arah ? .24 : .13), 42); trukBayang(g, W / 2, H * .6, H * .72, terisi ? arah : null); if (!terisi) teks(g, '?', W * .5, H * .9, 70); }, tanya: ['Di mana bayangannya?', 'Where is the shadow?'], ucap: [`Mataharinya ${arah ? arah > 0 ? 'di sebelah kiri' : 'di sebelah kanan' : 'tepat di atas'}. Di mana bayangan truknya?`, `The sun is ${arah ? arah > 0 ? 'on the left' : 'on the right' : 'right above'}. Where is the shadow?`], pilihan: p.map(a => [gbrTombol((g, l, h) => { g.fillStyle = '#d3effa'; g.fillRect(0, 0, l, h); trukBayang(g, l / 2, h * .52, h, a); }), SISI[a][0]]), benar: p.indexOf(arah), jawab: SISI[arah] };
  },
  // Bayangan cermin menghadap ke arah sebaliknya.
  cermin(t) {
    const [e, id, en] = satu(BERARAH), lain = satu(BERARAH.filter(k => k[0] !== e)), p = acak(t === 0 ? [['pas', e, -1, 1], ['lain', lain[0], -1, 1]] : t === 1 ? [['pas', e, -1, 1], ['sama', e, 1, 1]] : [['pas', e, -1, 1], ['sama', e, 1, 1], t === 2 ? ['lain', lain[0], -1, 1] : ['balik', e, -1, -1]]);
    return { gambar(g, W, H, { terisi } = {}) { g.fillStyle = '#e6f6ff'; g.fillRect(0, 0, W, H); const c = g.createLinearGradient(W / 2, 0, W, H); c.addColorStop(0, '#c9e8f5'); c.addColorStop(.5, '#eefaff'); c.addColorStop(1, '#b5dcee'); g.fillStyle = c; g.fillRect(W / 2, 0, W / 2, H); g.fillStyle = '#c08a2e'; g.fillRect(W / 2 - 13, 0, 26, H); emojiArah(g, e, W * .25, H / 2, 290); if (terisi) emojiArah(g, e, W * .75, H / 2, 290, -1); else tanya(g, W * .75, H / 2, 200); }, tanya: ['Mana bayangan cerminnya?', 'Find the mirror picture!'], ucap: [`Ada ${id} di depan cermin. Mana bayangannya di cermin?`, `The ${en} looks in the mirror. Find the mirror picture!`], pilihan: p.map(([k, s, a, b]) => [gbrTombol((g, l, h) => emojiArah(g, s, l / 2, h / 2 + 2, 54, a, b)), { pas: 'menghadap sebaliknya', sama: 'menghadap sama', lain: 'gambar lain', balik: 'terbalik ke bawah' }[k]]), benar: p.findIndex(k => k[0] === 'pas'), jawab: [`${id} yang menghadap sebaliknya`, `the ${en} facing the other way`] };
  },
  // Kapal pinisi punya tujuh layar. Hitung layarnya, lalu cari berapa yang belum terpasang.
  layar(t) {
    const ada = t ? antara(t === 1 ? 4 : 2, 6) : antara(2, 5), jawab = t ? 7 - ada : ada, p = pilihAngka(jawab, 3, 7);
    return { terpasang: ada, hitung: t < 2 ? jawab : 0, papan: jawab, gambar(g, W, H, { nyala = -1, terisi } = {}) { gambarPinisi(g, W, H, terisi && t ? 7 : ada, nyala < 0 ? -1 : t ? ada + nyala : nyala, t > 0 && t < 3); },
      tanya: t ? ['Pinisi punya 7 layar. Kurang berapa?', 'It needs 7 sails. How many more?'] : ['Ada berapa layar?', 'How many sails?'], ucap: t ? [`Kapal pinisi punya tujuh layar. Baru ada ${KATA[ada]}. Kurang berapa?`, `It needs seven sails. It has ${WORD[ada]}. How many more?`] : undefined, pilihan: p.map(angkaTombol), benar: p.indexOf(jawab), jawab: [`${KATA[jawab]} layar`, `${WORD[jawab]} ${jawab === 1 ? 'sail' : 'sails'}`] };
  },
  // Kabel jembatan: bandingkan panjangnya.
  kabel(t) {
    const n = t > 2 ? 4 : t ? 3 : 2, pj = n === 2 ? [.42, 1] : n === 3 ? t > 1 ? [.55, .76, 1] : [.38, .68, 1] : [.4, .6, .8, 1], w = acak([0, 1, 2, 3]).slice(0, n), pendek = Math.random() < .5, pas = pendek ? 0 : n - 1, urut = acak(w.map((c, i) => i));
    return { pas: BATU[w[pas]][1], gambar(g, W, H) { g.fillStyle = '#bfe9f7'; g.fillRect(0, H * .86, W, H); g.fillStyle = '#e3e0d6'; g.strokeStyle = TINTA; g.lineWidth = 7; g.fillRect(70, 24, 56, H * .82); g.strokeRect(70, 24, 56, H * .82); g.fillStyle = '#6b6f7a'; g.fillRect(0, H * .8, W, 34); g.strokeRect(-9, H * .8, W + 18, 34); pj.forEach((p, i) => { const x = 130 + p * 800, y = H * .72 - p * H * .6; g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(126, y); g.lineTo(x, H * .79); g.stroke(); g.lineWidth = 22; g.strokeStyle = BATU[w[i]][1]; g.stroke(); }); },
      tanya: pendek ? ['Mana kabel paling pendek?', 'Which cable is the shortest?'] : ['Mana kabel paling panjang?', 'Which cable is the longest?'], pilihan: urut.map(i => [gambarBatu([, BATU[w[i]][1], 'M0 0']), BATU[w[i]][0]]), benar: urut.indexOf(pas), jawab: [`kabel ${BATU[w[pas]][0]}`, `the ${BATU[w[pas]][4]} cable`] };
  },
  // Melanjutkan pola atau mengisi yang hilang.
  pola(t, tema) {
    const P = LP.lanjut(t), k = perangkat(tema), w = acak([0, 1, 2, 3]), urut = P.urut.map(x => w[x]), { lubang } = P, unit = P.bentuk.length;
    const pilih = acak([urut[lubang], ...acak(w.filter(x => x !== urut[lubang])).slice(0, t ? 2 : 1)]), lihat = urut.map((x, i) => i === lubang ? null : x);
    return {
      urut, lubang, unit, warna: urut.map(k.papan), warnaPilihan: pilih.map(k.papan), nada: urut.map(i => BATU[i][3]), aturan: LP.aturan(P.bentuk, x => k.nama(w[x]), x => k.en(w[x])),
      gambar: (g, W, H, o = {}) => barisPola(g, W, H, o.terisi ? urut : lihat, k, { ...o, unit }),
      tanya: P.tengah ? ['Mana yang hilang?', 'What is missing?'] : ['Apa berikutnya?', 'What comes next?'], bacaan: lihat.map(x => x === null ? null : k.nama(x)),
      pilihan: pilih.map(i => [k.tombol(i), k.nama(i)]), benar: pilih.indexOf(urut[lubang]), jawab: [k.nama(urut[lubang]), k.en(urut[lubang])]
    };
  },
  // Montir: satu papan tidak cocok dengan polanya. Anak menunjuk nomornya.
  montir(t, tema) {
    const P = LP.keliru(t, true), k = perangkat(tema), w = acak([0, 1, 2, 3]), urut = P.urut.map(x => w[x]), betul = P.benar.map(x => w[x]), salah = P.keliru[0], n = urut.length, unit = P.bentuk.length;
    const pilih = acak([salah, ...acak(urut.map((_, i) => i).filter(i => abs(i - salah) > (t > 1 ? 0 : 1))).slice(0, t ? 2 : 1)]).sort((a, b) => a - b);
    return {
      urut, montir: true, lubang: salah, unit, warna: urut.map(k.papan), warnaBenar: betul.map(k.papan), nomor: pilih, nada: urut.map(i => BATU[i][3]), aturan: LP.aturan(P.bentuk, x => k.nama(w[x]), x => k.en(w[x])),
      gambar: (g, W, H, o = {}) => barisPola(g, W, H, o.terisi ? betul : urut, k, { ...o, unit, nomor: true }),
      tanya: ['Mana yang tidak cocok?', 'Which one does not fit?'], ucap: ['Ada satu yang tidak cocok dengan polanya. Nomor berapa?', 'One does not fit the pattern. Which number?'], bacaan: urut.map(k.nama),
      pilihan: pilih.map(i => angkaTombol(i + 1)), benar: pilih.indexOf(salah), jawab: [`nomor ${KATA[salah + 1]}`, `number ${WORD[salah + 1]}`]
    };
  },
  // Konvoi: dua truk berikutnya sekaligus.
  konvoi(t) {
    const P = LP.iringan(t), k = perangkat({ simbol: acak(TRUK_SOAL).slice(0, 4) }), u = P.urut, m = P.terlihat, pas = [u[m], u[m + 1]], semua = [];
    for (const a of new Set(u)) for (const b of new Set(u)) if (a !== pas[0] || b !== pas[1]) semua.push([a, b]);
    const pilih = acak([pas, ...acak(semua).slice(0, t ? 2 : 1)]), sebut = (p, f, dan) => `${f(p[0])} ${dan} ${f(p[1])}`;
    return {
      urut: u, unit: P.bentuk.length, nada: u.map(i => BATU[i][3]), papan: 4, aturan: LP.aturan(P.bentuk, k.nama, k.en),
      gambar: (g, W, H, o = {}) => barisPola(g, W, H, u.map((x, i) => i < m || o.terisi ? x : null), k, { ...o, unit: P.bentuk.length }),
      tanya: ['Dua truk berikutnya?', 'Which two trucks come next?'], bacaan: u.map((x, i) => i < m ? k.nama(x) : null),
      pilihan: pilih.map(p => [`<b class="besar">${p.map(i => k.isi[i][0]).join('')}</b>`, sebut(p, k.nama, 'lalu')]), benar: pilih.indexOf(pas), jawab: [sebut(pas, k.nama, 'lalu'), sebut(pas, k.en, 'then')]
    };
  },
  // Pola tumbuh: tumpukan mobil bertambah atau berkurang dengan langkah yang sama.
  tumbuh(t) {
    const P = LP.tumbuh(t), jawab = P.urut[P.lubang], p = pilihAngka(jawab, 3, 10), naik = P.beda > 0, b = KATA[abs(P.beda)], be = WORD[abs(P.beda)];
    return {
      deret: P.urut, lubang: P.lubang, beda: P.beda, aturan: [`Setiap kali ${naik ? 'bertambah' : 'berkurang'} ${b}`, `Each time ${be} ${naik ? 'more' : 'fewer'}`],
      gambar(g, W, H, { nyala = -1, terisi, bantu } = {}) {
        const n = P.urut.length, l = W / n, maks = Math.max(...P.urut), h = Math.min(66, H * .74 / maks), dasar = H * .84;
        g.fillStyle = '#d9b27c'; g.fillRect(0, dasar, W, H);
        P.urut.forEach((k, i) => { const x = l * (i + .5); if (i === P.lubang && !terisi) kotakTanya(g, x, dasar - 80, Math.min(140, l * .7)); else for (let j = 0; j < k; j++) { const baruIsi = bantu && i && (naik ? j >= k - P.beda : false); mobilTumpuk(g, x, dasar - h * (j + .5), l * .72 * (i === nyala ? 1.08 : 1), h, baruIsi ? '#ffd23f' : BATU[i % 4][1]); } teks(g, i === P.lubang && !terisi ? '?' : k, x, H * .925, 60); });
      },
      tanya: P.lubang === P.urut.length - 1 ? ['Berapa mobil berikutnya?', 'How many cars come next?'] : ['Berapa mobil yang hilang?', 'How many cars are missing?'], bacaan: P.urut.map((k, i) => i === P.lubang ? null : KATA[k]), nada: P.urut.map(k => 300 + k * 45),
      pilihan: p.map(angkaTombol), benar: p.indexOf(jawab), papan: jawab, jawab: [`${KATA[jawab]} mobil`, `${WORD[jawab]} ${jawab === 1 ? 'car' : 'cars'}`]
    };
  },
  // Aturan kembar: aturan sama, bendanya lain.
  kembar(t, tema) {
    const P = LP.kembar(t), k = perangkat({ simbol: tema.simbol || acak(BUAH).slice(0, 4), polos: true }), w = acak([0, 1, 2, 3]), n = P.bentuk.length === 2 ? 8 : 9, urut = LP.deret(P.bentuk, n).map(x => w[x]), batuW = P.pilihan.map(() => acak([0, 1, 2, 3])), isi = P.pilihan.map((b, i) => LP.deret(b, 6).map(x => batuW[i][x]));
    return {
      urut, isi, unit: P.bentuk.length, nada: urut.map(i => BATU[i][3]), aturan: LP.aturan(P.bentuk, x => k.nama(w[x]), x => k.en(w[x])),
      gambar: (g, W, H, o = {}) => barisPola(g, W, H, urut, k, { ...o, unit: P.bentuk.length }),
      tanya: ['Mana yang aturannya sama?', 'Which one has the same rule?'], ucap: ['Gambarnya lain, tetapi aturannya sama. Yang mana?', 'Different pictures, same rule. Which one?'], bacaan: urut.map(k.nama),
      pilihan: isi.map(u => [`<span class="deret">${u.map(i => gambarBatu(BATU[i], 26)).join('')}</span>`, u.map(i => BATU[i][0]).join(' ')]), benar: P.benar, jawab: [isi[P.benar].slice(0, P.bentuk.length).map(i => BATU[i][0]).join(', '), isi[P.benar].slice(0, P.bentuk.length).map(i => BATU[i][4]).join(', ')]
    };
  },
  jumlah(t, tema) {
    const [e, id, en, idp = id] = tema.benda;
    if (!t) { const n = antara(1, 5), p = pilihAngka(n, 3, 6); return { hitung: n, papan: n, gambar: (g, W, H, { nyala = -1 } = {}) => kelompok(g, e, n, W / 2, H / 2, W * .8, 210, 0, nyala), tanya: [`Ada berapa ${idp}?`, `How many ${en}?`], pilihan: p.map(angkaTombol), benar: p.indexOf(n), jawab: [KATA[n], WORD[n]] }; }
    const maks = t === 1 ? 5 : 10, c = antara(t === 1 ? 2 : 4, maks), a = antara(1, c - 1), b = c - a, hilang = t === 3 && Math.random() < .5, jawab = hilang ? b : c, p = pilihAngka(jawab, 3, 10);
    return {
      hitung: t < 3 ? c : 0, papan: jawab,
      gambar(g, W, H, { nyala = -1, terisi } = {}) {
        const kotakTanya = terisi ? (g, x, y, u) => teks(g, jawab, x, y, u, '#0d8a7b') : tanya;
        if (t < 3) { kelompok(g, e, a, W * .25, H * .38, W * .4, 170, 0, nyala, 340); kelompok(g, e, b, W * .75, H * .38, W * .4, 170, a, nyala, 340); teks(g, '+', W / 2, H * .42, 130); teks(g, a, W * .25, H * .87, 92); teks(g, b, W * .75, H * .87, 92); if (terisi) teks(g, `= ${c}`, W / 2, H * .87, 110, '#0d8a7b'); }
        else { teks(g, `${a} +`, W * .23, H / 2, 210); if (hilang) { kotakTanya(g, W * .5, H / 2, 200); teks(g, `= ${c}`, W * .79, H / 2, 210); } else { teks(g, `${b} =`, W * .52, H / 2, 210); kotakTanya(g, W * .83, H / 2, 200); } }
      },
      tanya: hilang ? [`${a} ditambah berapa jadi ${c}?`, `${a} plus what makes ${c}?`] : [`${a} ditambah ${b}, berapa?`, `${a} plus ${b}?`],
      ucap: hilang ? undefined : [`${KATA[a]} ditambah ${KATA[b]}. Berapa semuanya?`, `${WORD[a]} plus ${WORD[b]}. How many?`], pilihan: p.map(angkaTombol), benar: p.indexOf(jawab), jawab: [KATA[jawab], WORD[jawab]]
    };
  },
  kata(t, tema) {
    const daftar = tema.kata || KATA_UMUM, [e, potong, en] = tema.sudah(daftar), suku = potong.split(' '), utuh = suku.join(''), akhir = suku.at(-1), awal = suku.slice(0, -1).join('');
    const lain = (f, n) => { const s = new Set(); for (const k of acak([...daftar, ...KATA_UMUM])) { const v = f(k); if (v && v !== f([e, potong, en])) s.add(v); if (s.size === n) break; } return [...s]; };
    const beda = k => { const v = k[1].split(' ').at(-1); return awal + v === utuh || daftar.concat(KATA_UMUM).some(d => d[1].replaceAll(' ', '') === awal + v) ? '' : v; };
    const besar = (g, W, H, atas) => { emoji(g, e, W * .22, H * .5, 260); let u = 200; g.font = `800 ${u}px ${HURUF}`; const l = g.measureText(atas + '__').width; if (l > W * .56) u *= W * .56 / l; return u; };
    if (t < 2) { // huruf atau suku kata terakhir yang hilang
      const huruf = !t, isi = huruf ? utuh.replace(/[aiueo]/, '_') : awal, jawab = huruf ? utuh.match(/[aiueo]/)[0] : akhir, p = acak([jawab, ...(huruf ? acak(['a', 'i', 'u', 'e', 'o'].filter(v => v !== jawab)).slice(0, 2) : lain(beda, 2))]);
      return { gambar(g, W, H, { terisi } = {}) { const u = besar(g, W, H, isi), x = W * .69; if (terisi) teks(g, utuh, x, H * .5, u, '#0d8a7b'); else if (huruf) teks(g, isi, x, H * .5, u); else { g.font = `800 ${u}px ${HURUF}`; const a = g.measureText(isi).width, k = u * .95, m = x - (a + k + 16) / 2; teks(g, isi, m + a / 2, H * .5, u); kotakTanya(g, m + a + 16 + k / 2, H * .5, k); } }, tanya: ['Lengkapi katanya!', 'Complete the word!'], ucap: [`${utuh}. ${huruf ? 'Huruf apa yang hilang?' : `${awal}, lalu apa?`}`, en], selaluId: true, pilihan: p.map(v => [`<b class="besar">${v}</b>`, v]), benar: p.indexOf(jawab), jawab: [utuh, en], lengkap: utuh, emoji: e };
    }
    if (t === 2) { const p = acak([utuh, ...lain(k => k[1].replaceAll(' ', ''), 2)]); return { gambar: (g, W, H, { terisi } = {}) => { emoji(g, e, W * (terisi ? .2 : .36), H * .5, terisi ? 250 : 330); if (terisi) teks(g, utuh, W * .66, H / 2, Math.min(200, 900 / utuh.length), '#0d8a7b'); else kotakTanya(g, W * .68, H * .5, 210); }, tanya: ['Mana tulisannya?', 'Find the word!'], ucap: [`Ini gambar apa? Cari tulisan ${utuh}.`, en], selaluId: true, pilihan: p.map(v => [`<b class="besar">${v}</b>`, v]), benar: p.indexOf(utuh), jawab: [utuh, en], lengkap: utuh, emoji: e }; }
    const p = acak([e, ...lain(k => k[0], 2)]);
    return { gambar(g, W, H, { terisi } = {}) { if (terisi) emoji(g, e, W * .5, H * .22, 150); let u = 230; g.font = `800 ${u}px ${HURUF}`; u = Math.min(u, u * W * .9 / g.measureText(utuh).width); teks(g, utuh, W / 2, H * (terisi ? .66 : .5), u); }, tanya: ['Baca, lalu cari gambarnya!', 'Read it, find the picture!'], ucap: ['Coba baca katanya, lalu cari gambarnya!', 'Read it and find the picture!'], selaluId: true, pilihan: p.map(v => [`<b class="besar">${v}</b>`, 'Gambar']), benar: p.indexOf(e), jawab: [utuh, en] };
  },
  inggris(t, tema) {
    const daftar = tema.kata || KATA_UMUM, k = tema.sudah(daftar), id = k[1].replaceAll(' ', ''), p = acak([k, ...acak([...daftar, ...KATA_UMUM].filter(x => x[2] !== k[2])).filter((x, i, s) => s.findIndex(y => y[0] === x[0]) === i && x[0] !== k[0]).slice(0, t ? 2 : 1)]);
    return { gambar(g, W, H, { terisi } = {}) { emoji(g, terisi ? k[0] : '👂', W * .5, H * .27, 170); let u = 170; g.font = `800 ${u}px ${HURUF}`; u = Math.min(u, u * W * .92 / g.measureText(k[2]).width); teks(g, t > 2 && !terisi ? '? ? ?' : k[2], W / 2, H * .72, u); }, tanya: [`Cari "${k[2]}"!`, `Find the ${k[2]}!`], ucap: ['', `${k[2]}. Find the ${k[2]}!`], selaluEn: true, pilihan: p.map(x => [`<b class="besar">${x[0]}</b>`, x[2]]), benar: p.indexOf(k), jawab: [id, k[2]] };
  },
  banding(t, tema) {
    const [A, B] = tema.lawan, sedikit = t > 1 && Math.random() < .5, beda = t ? antara(1, 2) : antara(2, 3), x = antara(1, t < 2 ? 4 : 6), balik = Math.random() < .5, a = balik ? x + beda : x, b = balik ? x : x + beda, benar = (a > b) !== sedikit ? 0 : 1;
    return { gambar(g, W, H) { g.fillStyle = '#d8f3ee'; g.fillRect(0, 0, W / 2, H); g.fillStyle = '#ffe7bd'; g.fillRect(W / 2, 0, W / 2, H); if (t === 3) { emoji(g, A[0], W * .25, H * .28, 150); emoji(g, B[0], W * .75, H * .28, 150); teks(g, a, W * .25, H * .72, 200); teks(g, b, W * .75, H * .72, 200); } else { kelompok(g, A[0], a, W * .25, H / 2, W * .42, 170); kelompok(g, B[0], b, W * .75, H / 2, W * .42, 170); } }, tanya: sedikit ? ['Mana yang lebih sedikit?', 'Which has fewer?'] : ['Mana yang lebih banyak?', 'Which has more?'], pilihan: [A, B].map(k => [`<b class="besar">${k[0]}</b>`, k[1]]), benar, jawab: [`${[A, B][benar][1]}, ada ${KATA[[a, b][benar]]}`, `${WORD[[a, b][benar]]} ${[A, B][benar][2]}`] };
  },
  ukuran(t, tema) {
    const [e, id, en] = tema.benda, n = t ? 3 : 2, s = acak(t > 2 ? [.62, .78, .94] : t > 1 ? [.5, .74, .96] : n === 2 ? [.45, .95] : [.38, .66, .96]), kecil = Math.random() < .5, benar = s.indexOf(kecil ? Math.min(...s) : Math.max(...s)), W3 = ['merah', 'biru', 'kuning'];
    return { gambar(g, W, H) { s.forEach((k, i) => { const x = W * (i + .5) / n, u = Math.min(W / n * .86, 330) * k; g.fillStyle = BATU[i][1]; g.beginPath(); g.roundRect(x - W / n * .42, H * .83, W / n * .84, H * .14, 24); g.fill(); emoji(g, e, x, H * .82 - u * .52, u); }); }, tanya: [`Mana ${id} paling ${kecil ? 'kecil' : 'besar'}?`, `Which ${en} is the ${n === 2 ? kecil ? 'smaller' : 'bigger' : kecil ? 'smallest' : 'biggest'}${n === 2 ? ' one' : ''}?`], pilihan: s.map((_, i) => [gambarBatu([, BATU[i][1], 'M0 0']), W3[i]]), benar, jawab: [`yang ${kecil ? 'kecil' : 'besar'}, warna ${W3[benar]}`, `the ${kecil ? 'small' : 'big'} one, ${BATU[benar][4]}`] };
  }
};
const tingkat = {}, sisa = new Map();
const sudah = daftar => { let s = sisa.get(daftar); if (!s?.length) sisa.set(daftar, s = acak(daftar)); return s.pop(); };
export const tingkatSoal = jenis => tingkat[jenis] ||= buatTingkat('reli-' + jenis, 3);
export function buatSoal(jenis, tema = {}, tingkat = tingkatSoal(jenis).nilai()) {
  const s = RESEP[jenis](tingkat, { benda: ['🪵', 'kayu', 'logs'], lawan: [['🦈', 'hiu', 'sharks'], ['🐊', 'buaya', 'crocodiles']], ...tema, sudah });
  return Object.assign(s, { jenis, catat: mandiri => tingkatSoal(jenis).catat(mandiri) });
}

// Sirkuit Buatanku: anak memilih kepingan, belokannya dan sambungan ujungnya dibuat otomatis.
import { tutup } from './jalur3d.js';

const { hypot, max, ceil } = Math, lurus = (L, ...isi) => ({ j: 'lurus', L, isi });
export const MAKS = 8, WARNA = [0x17a5a5, 0x2f7fe0, 0xe8505b, 0x8a5bd6, 0x25a87a, 0xff7fb0];
// [gambar, nama, name, kepingan]
export const KEPING = {
  loop: ['➰', 'loop', 'loop', () => [lurus(1), { j: 'dorong', L: 2 }, lurus(1.5), { j: 'loop', R: 3.1, w: 2.9 }, lurus(3)]],
  bukit: ['⛰️', 'bukit', 'hill', () => [{ j: 'bukit', L: 10, h: 2.4 }]],
  menara: ['🌀', 'spiral', 'spiral', () => [lurus(1.5), { j: 'belok', R: 4.2, a: -360, miring: .3, h: 3.6 }, { j: 'lurus', L: 13, h: -3.6 }]],
  dorong: ['⏩', 'pendorong', 'booster', () => [{ j: 'dorong', L: 2.4 }, lurus(2)]],
  lumpur: ['🟤', 'lumpur', 'mud', () => [lurus(6, ['lumpur', .5])]],
  api: ['🔥', 'lingkaran api', 'fire ring', () => [lurus(13, ['api', .36])]],
  naga: ['🐲', 'naga', 'dragon', () => [lurus(11, ['naga', .6])]],
  hiu: ['🦈', 'hiu', 'shark', () => [lurus(12, ['hiu', .6])]],
  palu: ['🔨', 'palu', 'hammer', () => [lurus(8.5, ['palu', .65])]],
  air: ['💦', 'air terjun', 'waterfall', () => [lurus(4.5, ['air', .5])]],
  mobil: ['🚗', 'mobil tua', 'old car', () => [lurus(5.5, ['mobil', .5])]]
};
// Separuh pertama di sisi depan, sisanya di sisi belakang. Sisi yang lebih pendek dipanjangkan supaya treknya menutup.
export function rakit(daftar) {
  const k = ceil(daftar.length / 2), depan = daftar.slice(0, k), belakang = daftar.slice(k), n = a => a.filter(x => x === 'loop').length, R1 = 4.6 + 1.3 * max(0, n(depan) - n(belakang)), isi = a => a.flatMap(x => KEPING[x][3]());
  const susun = pasDepan => [lurus(6), ...isi(depan), { ...lurus(5), pas: pasDepan }, { j: 'belok', R: R1, a: 180, miring: .5 }, lurus(3), ...isi(belakang), { ...lurus(5), pas: !pasDepan }, { j: 'belok', R: 4.6, a: 180, miring: .5, pas: true }];
  return [true, false].map(p => { const r = susun(p); return [hypot(...tutup(r).ujung), r]; }).sort((a, b) => a[0] - b[0])[0][1];
}
const acak = a => a[Math.floor(Math.random() * a.length)], berapa = (d, x) => d.filter(y => y === x).length;
const KATA = ['', 'satu', 'dua', 'tiga'], WORD = ['', 'one', 'two', 'three'], jamak = (k, n) => KEPING[k][2] + (n > 1 ? k === 'lumpur' ? ' pits' : 's' : '');
// Permintaan teman: membilang lebih dulu, lalu dua jenis, lalu urutan. Boleh diabaikan.
export function permintaan(tingkat) {
  const jenis = Object.keys(KEPING), a = acak(jenis), b = acak(jenis.filter(x => x !== a));
  if (tingkat > 1) return { cek: d => d.some((x, i) => x === a && d[i + 1] === b), id: `Bisa pasang ${KEPING[a][1]}, lalu ${KEPING[b][1]}?`, en: `Can you put a ${KEPING[a][2]}, then a ${KEPING[b][2]}?`, gambar: [a, b] };
  const n = 1 + Math.floor(Math.random() * 3), m = 1 + Math.floor(Math.random() * 2);
  if (!tingkat) return { cek: d => berapa(d, a) === n, id: `Bisa pasang ${KATA[n]} ${KEPING[a][1]}?`, en: `Can you add ${WORD[n]} ${jamak(a, n)}?`, gambar: Array(n).fill(a) };
  return { cek: d => berapa(d, a) === n && berapa(d, b) === m, id: `Bisa pasang ${KATA[n]} ${KEPING[a][1]} dan ${KATA[m]} ${KEPING[b][1]}?`, en: `Can you add ${WORD[n]} ${jamak(a, n)} and ${WORD[m]} ${jamak(b, m)}?`, gambar: [...Array(n).fill(a), ...Array(m).fill(b)] };
}

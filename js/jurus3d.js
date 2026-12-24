// Empat jurus. Aturan polanya tetap, isinya berganti: anak mengenali "sama, sama, beda" sebagai Putaran Topan apa pun gambarnya.
import { acak } from './arena3d.js';
import { bendaPola, tingkatMisi } from './misi3d.js';
import { kuasa } from './kuasa3d.js';
import * as LP from './logika-pola3d.js';

const satu = a => a[Math.floor(Math.random() * a.length)];
export const JURUS = [
  { id: 'gempa', nama: ['Hentak Gempa', 'Quake Stomp'], ikon: '💥', bentuk: ['AB'], ciri: ['selang-seling', 'one, then the other'] },
  { id: 'topan', nama: ['Putaran Topan', 'Tornado Spin'], ikon: '🌪️', bentuk: ['AAB'], ciri: ['sama, sama, beda', 'same, same, different'] },
  { id: 'roket', nama: ['Lompat Roket', 'Rocket Jump'], ikon: '🚀', bentuk: ['ABB'], ciri: ['satu, lalu dua kembar', 'one, then two the same'] },
  { id: 'khas', nama: null, ikon: null, bentuk: ['ABC', 'AABB'], ciri: ['semua beda, atau dua-dua', 'all different, or two by two'] }
];
export const namaJurus = (j, truk) => j.nama || kuasa(truk).nama, ikonJurus = (j, truk) => j.ikon || kuasa(truk).ikon;
// Lambang aturan tanpa gambar tertentu: bulat, kotak, segitiga.
const TANDA = [c => `<circle cx="10" cy="10" r="7.5" fill="${c}"/>`, c => `<rect x="3" y="3" width="14" height="14" rx="2.5" fill="${c}"/>`, c => `<path d="M10 2 18.500 17.500H1.500Z" fill="${c}"/>`];
export const lambang = (bentuk, u = 18) => `<span class="aturan">${LP.unit(bentuk).map(i => `<svg width="${u}" height="${u}" viewBox="0 0 20 20" aria-hidden="true">${TANDA[i](['#e0454f', '#2f86d8', '#e0a010'][i])}</svg>`).join('')}</span>`;

const BUNYI = [['🥁', 'dung', 'boom', 131], ['📯', 'tin', 'honk', 440], ['🔔', 'ning', 'ding', 784]].map(([e, nama, en, nada]) => ({ ubin: `<b>${e}</b>`, nama, en, nada }));
const HEWAN = [['🐸', 'kodok', 'frog'], ['🐱', 'kucing', 'cat'], ['🐼', 'panda', 'panda'], ['🐥', 'anak ayam', 'chick']].map(([e, nama, en], i) => ({ ubin: `<b>${e}</b>`, nama, en, nada: [330, 392, 494, 587][i] }));
const tingkat = () => tingkatMisi('jurus', 2);
const isian = t => satu([() => bendaPola('batu'), ...(t ? [() => bendaPola('buah'), () => acak(BUNYI), () => acak(HEWAN)] : [])])();
// Kode untuk satu jurus: dua putaran terlihat, putaran ketiga dilengkapi anak.
export function buatKode(j) {
  const t = tingkat().nilai(), bentuk = satu(j.bentuk), p = bentuk.length, benda = isian(t).slice(0, new Set(bentuk).size), awal = p * 2, kosong = p === 4 ? 2 : p;
  return { jenis: 'isi', bentuk, benda, urut: LP.deret(bentuk, awal + kosong), awal, satuan: p, pilihan: acak(benda.map((_, i) => i)) };
}
// Tebak jurus: polanya diberikan, anak mencari jurus yang aturannya sama.
export function buatTebakan(terbuka) {
  const pilihan = acak(JURUS.slice(0, terbuka)).slice(0, 3).map(j => ({ j, bentuk: satu(j.bentuk) })), k = Math.floor(Math.random() * pilihan.length), bentuk = pilihan[k].bentuk, benda = isian(2);
  return { jenis: 'tebak', bentuk, benda, urut: LP.deret(bentuk, bentuk.length === 2 ? 6 : bentuk.length * 2 + (bentuk.length === 3 ? 3 : 0)), satuan: bentuk.length, pilihan, benar: k };
}
export const maunyaTebak = terbuka => terbuka > 2 && tingkat().nilai() > 0 && Math.random() < .35;
export const catatJurus = mandiri => tingkat().catat(mandiri);

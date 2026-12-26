// Soal tiga gerbang di "Turun ke Pantai". Tingkatnya naik dan turun sendiri mengikuti jawaban anak.
// Setiap soal: { kata: [id, en, opsi], gambar: html, pilihan: [{ warna, gambar(k) }], benar: urutan, jawab: [id, en], catat(mandiri) }. gambar(k) melukis papan 256 x 256.
import { buatTingkat, acak } from './arena3d.js';
import { KATA, WORD } from './bahasa3d.js';
import { BATU, BUAH, KATA_UMUM, gambarBatu } from './soal3d.js';
import * as LP from './logika-pola3d.js';

const TINTA = '#2b2350', satu = a => a[Math.floor(Math.random() * a.length)], antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), CERAH = ['#2fa89a', '#ff8a2a', '#8b5bd6'];
const jamak = en => en.endsWith('s') ? en : en.endsWith('y') ? en.slice(0, -1) + 'ies' : en + 's';
const tingkat = {}, T = id => tingkat[id] ||= buatTingkat('jalan-' + id, 3);
const teks = s => k => { let u = 168; k.fillStyle = TINTA; k.textAlign = 'center'; k.textBaseline = 'middle'; do { k.font = `800 ${u}px ui-rounded,Nunito,"Trebuchet MS",sans-serif`; u -= 8; } while (k.measureText(s).width > 196 && u > 40); k.fillText(s, 128, 138); };
const emoji = e => k => { k.font = '132px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; k.fillStyle = '#000'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(e, 128, 138); };
const batu = b => k => { k.save(); k.translate(50, 50); k.scale(3.25, 3.25); const p = new Path2D(b[2]); k.fillStyle = b[1]; k.strokeStyle = TINTA; k.lineWidth = 2.6; k.lineJoin = 'round'; k.fill(p); k.stroke(p); k.restore(); };
const titik = n => k => { const kol = n < 4 ? n : n === 4 ? 2 : 3, bar = Math.ceil(n / kol), u = Math.min(62, 176 / bar, 176 / kol); k.fillStyle = '#e0454f'; k.strokeStyle = TINTA; k.lineWidth = 5; for (let i = 0; i < n; i++) { const r = Math.floor(i / kol), isi = Math.min(kol, n - r * kol); k.beginPath(); k.arc(128 + (i % kol - (isi - 1) / 2) * u, 128 + (r - (bar - 1) / 2) * u, u * .38, 0, 7); k.fill(); k.stroke(); } };
const LAUT = [['🐟', 'ikan', 'fish'], ['🐢', 'penyu', 'turtle'], ['🐙', 'gurita', 'octopus'], ['🦀', 'kepiting', 'crab'], ['🐬', 'lumba-lumba', 'dolphin'], ['🐚', 'kerang', 'shell'], ['🦐', 'udang', 'shrimp'], ['🐳', 'paus', 'whale']];
// Tiga pilihan dengan letak yang diundi.
const susun = (benar, lain, bentuk) => { const isi = acak([benar, ...lain.slice(0, 2)]); return { pilihan: isi.map((x, i) => ({ warna: CERAH[i], ...bentuk(x) })), benar: isi.indexOf(benar) }; };

const RESEP = {
  pola(t) {
    const q = LP.lanjut(t), b = acak(BATU), j = q.urut[q.lubang], n = Math.max(...q.urut) + 1, lain = acak([...new Set(q.urut)].filter(x => x !== j)); for (let i = n; lain.length < 2; i++) lain.push(i);
    return { kata: q.tengah ? ['Apa yang hilang?', 'What is missing?'] : ['Apa berikutnya?', 'What comes next?'], gambar: q.urut.map((x, i) => i === q.lubang ? '<b>?</b>' : gambarBatu(b[x], 34)).join(''), ...susun(j, lain, x => ({ warna: b[x][1], gambar: batu(b[x]) })), jawab: [b[j][0], b[j][4]] };
  },
  hitung(t) {
    const [e, nama, en] = satu(BUAH), jumlah = t === 3, a = jumlah ? antara(2, 5) : antara(...[[2, 5], [4, 7], [6, 9]][t]), b = jumlah ? antara(1, 4) : 0, n = a + b, lain = acak([n - 2, n - 1, n + 1, n + 2].filter(x => x > 0 && x <= 10)), deret = k => `<span>${`<i>${e}</i>`.repeat(k)}</span>`;
    return { kata: jumlah ? [`${KATA[a]} ditambah ${KATA[b]}, berapa?`, `${WORD[a]} plus ${WORD[b]}?`] : [`Ada berapa ${nama}?`, `How many ${jamak(en)}?`], gambar: jumlah ? deret(a) + '<em>+</em>' + deret(b) : deret(a), ...susun(n, lain, x => ({ gambar: teks(String(x)) })), jawab: [KATA[n], WORD[n]] };
  },
  huruf(t) {
    const [e, suku, en] = satu(KATA_UMUM), s = suku.split(' '), kata = s.join(''), ke = t === 3 ? 1 : 0, ambil = k => t === 0 ? k[1][0] : k[1].split(' ')[ke], j = t === 0 ? kata[0] : s[ke], lain = acak([...new Set(KATA_UMUM.map(ambil))].filter(x => x !== j && x[0] !== j[0]));
    return { kata: [t === 0 ? `Huruf depan ${kata}?` : t === 3 ? `Suku kata akhir ${kata}?` : `Suku kata awal ${kata}?`, t === 0 ? 'First letter?' : t === 3 ? 'Last part?' : 'First part?', { dua: true, sEn: '' }], gambar: `<i class="satu">${e}</i>${t === 0 ? `<b>?</b><strong>${kata.slice(1)}</strong>` : s.map((x, i) => i === ke ? '<b>?</b>' : `<strong>${x}</strong>`).join('')}`, ...susun(j, lain, x => ({ gambar: teks(x) })), jawab: [`${j}, ${kata}`, en] };
  },
  // Kosakata Inggris: dengar dan cari gambarnya. Tingkat atas: lihat gambarnya dan baca katanya.
  inggris(t) {
    const [j, ...lain] = acak(t < 2 ? LAUT.slice(0, t ? 8 : 5) : LAUT), baca = t > 1;
    return { kata: baca ? [`Bahasa Inggrisnya ${j[1]}?`, 'What is this in English?'] : [`Find the ${j[2]}!`, `Cari ${j[1]}!`, { sId: `Cari ${j[1]}. Bahasa Inggrisnya:`, sEn: `${j[2]}. Find the ${j[2]}!` }], gambar: baca ? `<i class="satu">${j[0]}</i>` : `<strong>${j[2]}</strong>`, ...susun(j, lain, x => ({ gambar: baca ? teks(x[2]) : emoji(x[0]) })), jawab: [j[1], j[2]] };
  },
  banding(t) {
    const banyak = t < 2 || Math.random() < .5, isi = t === 0 ? [1, 4, 8] : t === 1 ? [2, 5, 8] : t === 2 ? [3, 5, 7] : [5, 6, 7].map(x => x + antara(0, 2) * 0 + antara(0, 1)).sort((a, b) => a - b), beda = [...new Set(isi)].length < 3 ? [5, 6, 8] : isi, j = banyak ? beda[2] : beda[0];
    return { kata: banyak ? ['Mana yang paling banyak?', 'Which one has the most?'] : ['Mana yang paling sedikit?', 'Which one has the fewest?'], gambar: '', ...susun(j, beda.filter(x => x !== j), x => ({ gambar: titik(x) })), jawab: [KATA[j], WORD[j]] };
  }
};
export const JENIS = Object.keys(RESEP);
export const buatSoalJalan = (jenis, t = T(jenis).nilai()) => ({ jenis, tingkat: t, ...RESEP[jenis](t), catat: m => T(jenis).catat(m) });

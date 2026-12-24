// Logika pola tanpa gambar: dipakai soal reli dan Taman Pola. Huruf A, B, C menjadi angka 0, 1, 2.
// Urutan tingkat: AB, lalu AAB dan ABB, lalu ABC dan AABB, lalu campuran.
export const BENTUK = [['AB'], ['AAB', 'ABB'], ['ABC', 'AABB'], ['AAB', 'ABB', 'ABC', 'AABB']];
const satu = a => a[Math.floor(Math.random() * a.length)], antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const acakUrut = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const unit = bentuk => [...bentuk].map(h => 'ABC'.indexOf(h));
export const deret = (bentuk, n) => Array.from({ length: n }, (_, i) => 'ABC'.indexOf(bentuk[i % bentuk.length]));
// Dua ban yang satu putarannya hanya bergeser akan mencetak jejak yang sama, jadi tidak boleh menjadi pilihan bersama.
export const bergeser = (a, b) => { const kecil = u => { for (let p = 1; p < u.length; p++) if (u.length % p === 0 && u.every((x, i) => x === u[i % p])) return u.slice(0, p); return u; }, x = kecil(a), y = kecil(b); return x.length === y.length && x.some((_, k) => x.every((v, i) => v === y[(i + k) % y.length])); };
// Banyaknya anggota yang harus diganti supaya urutan berulang tiap p langkah. `seri`: aturannya belum pasti.
export function jarakPola(urut, p) { let ganti = 0, seri = false; for (let r = 0; r < p; r++) { const n = {}; for (let i = r; i < urut.length; i += p) n[urut[i]] = (n[urut[i]] || 0) + 1; const s = Object.values(n).sort((a, b) => b - a); ganti += s.slice(1).reduce((a, b) => a + b, 0); if (s[1] === s[0]) seri = true; } return { ganti, seri }; }
export const hanyaSatuAturan = (urut, p, beda) => { const j = jarakPola(urut, p); return j.ganti === beda && !j.seri && [2, 3, 4].every(q => q === p || q % p === 0 || jarakPola(urut, q).ganti > beda); };

// Melanjutkan atau mengisi yang hilang. Selalu ada paling sedikit dua putaran utuh sebagai contoh.
export function lanjut(t) {
  const bentuk = satu(BENTUK[t]), p = bentuk.length, tengah = t === 3, n = tengah ? (p === 3 ? 9 : 8) : p === 2 ? antara(7, 8) : p === 3 ? antara(7, 9) : 9;
  return { bentuk, urut: deret(bentuk, n), lubang: tengah ? antara(p, n - 2) : n - 1, tengah };
}
// Satu anggota keliru. jenis: 'lebih' (berlebih), 'ganti' (tertukar gambar lain), 'tukar' (dua tetangga bertukar tempat).
export function keliru(t, hanyaGanti = false) {
  for (;;) {
    const jenis = hanyaGanti ? 'ganti' : ['lebih', 'ganti', 'ganti', satu(['tukar', 'tukar', 'ganti'])][t], asing = t < 2, bentuk = satu(hanyaGanti && !t || jenis === 'lebih' ? ['AB'] : [['AB'], ['AAB', 'ABB', 'AB'], ['AAB', 'ABB', 'ABC'], ['AAB', 'ABB', 'ABC']][t]), p = bentuk.length, n = p === 3 ? 9 : jenis === 'lebih' ? 6 : 8, benar = deret(bentuk, n), urut = [...benar];
    if (jenis === 'lebih') { const i = antara(1, n - 2); urut.splice(i, 0, urut[i]); return { jenis, bentuk, urut, benar, keliru: [i, i + 1] }; }
    if (jenis === 'tukar') { const i = antara(1, n - 3); if (urut[i] === urut[i + 1]) continue; [urut[i], urut[i + 1]] = [urut[i + 1], urut[i]]; if (hanyaSatuAturan(urut, p, 2)) return { jenis, bentuk, urut, benar, keliru: [i, i + 1] }; continue; }
    const i = antara(1, n - 2), isi = new Set(unit(bentuk)), lain = asing ? [isi.size] : [...isi].filter(x => x !== urut[i]); urut[i] = satu(lain); if (hanyaSatuAturan(urut, p, 1)) return { jenis, bentuk, urut, benar, keliru: [i] };
  }
}
// Iring-iringan: enam atau tujuh terlihat, dua berikutnya dicari. Tingkat akhir berhenti di tengah putaran.
export function iringan(t) { const bentuk = satu([['AB'], ['AAB', 'ABB'], ['ABC'], ['AAB', 'ABB', 'ABC']][t]), n = t === 3 ? 7 : 6; return { bentuk, urut: deret(bentuk, n + 2), terlihat: n }; }
// Pola tumbuh: tambah satu, kurang satu, tambah dua, lalu campuran dengan yang hilang di tengah.
export function tumbuh(t) {
  const beda = [1, -1, 2, satu([1, -1, 2, -2])][t], n = t === 3 ? 5 : Math.abs(beda) === 2 ? 4 : 5, panjang = (n - 1) * Math.abs(beda), maks = Math.abs(beda) === 2 && t === 3 ? 9 : 8, bawah = antara(1, Math.min(2, Math.max(1, maks - panjang))), urut = Array.from({ length: n }, (_, i) => beda > 0 ? bawah + i * beda : bawah + panjang + i * beda);
  return { beda, urut, lubang: t === 3 ? antara(2, n - 2) : n - 1 };
}
// Aturan kembar: contoh memakai satu jenis benda, pilihan memakai benda lain.
export function kembar(t) {
  const isi = [['AB', 'AAB'], ['AAB', 'ABB'], ['AB', 'AAB', 'ABB'], ['AAB', 'ABB', 'ABC', 'ABA']][t], bentuk = satu(t === 0 ? ['AB'] : t === 3 ? ['AAB', 'ABB', 'ABC'] : isi), pilihan = acakUrut([bentuk, ...acakUrut(isi.filter(b => b !== bentuk)).slice(0, t > 1 ? 2 : 1)]);
  return { bentuk, pilihan, benar: pilihan.indexOf(bentuk) };
}
// Dua urutan punya aturan yang sama bila tempat gambar kembar dan gambar bedanya sama.
export const seaturan = (a, b) => a.length === b.length && a.every((x, i) => a.every((y, j) => (x === y) === (b[i] === b[j])));
// Jejak ban: satu putaran ban = satu bagian yang berulang.
export function jejak(t) {
  const bentuk = satu(BENTUK[t]), u = unit(bentuk), kandidat = { AB: ['AAB', 'ABB', 'AC'], AAB: ['ABB', 'AB', 'AAC'], ABB: ['AAB', 'AB', 'ACC'], ABC: ['ACB', 'AB', 'ABB'], AABB: ['AAB', 'ABB', 'AB'] }[bentuk].map(unit).filter(k => !bergeser(k, u)), lain = t < 2 ? kandidat.slice(0, 2) : kandidat;
  const pilihan = acakUrut([u, ...acakUrut(lain).slice(0, t ? 2 : 1)]); return { bentuk, unit: u, pilihan, benar: pilihan.indexOf(u) };
}
export const bunyi = t => { const bentuk = satu(BENTUK[t]); return { bentuk, unit: unit(bentuk), putaran: bentuk.length === 4 ? 2 : 3 }; };
// "merah, merah, biru, lalu berulang"
export const aturan = (bentuk, nama, en) => [`Polanya ${unit(bentuk).map(nama).join(', ')}, lalu berulang`, `The pattern is ${unit(bentuk).map(en).join(', ')}, again and again`];

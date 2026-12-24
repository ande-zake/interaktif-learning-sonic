// Teks dan suara dwibahasa. Modus: 'dua' (Indonesia lalu Inggris), 'en' (Inggris), 'id' (Indonesia).
import { ucap } from './suara3d.js';

const KUNCI = 'garasi-kilat-bahasa', URUT = ['dua', 'en', 'id'];
export const LABEL = { dua: 'ID + EN', en: 'English', id: 'Indonesia' };
export const KATA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
export const WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
let kini = 'dua', terakhir = [];
try { const s = localStorage.getItem(KUNCI); if (URUT.includes(s)) kini = s; } catch { /* pakai bawaan */ }

export const modus = () => kini;
export function gantiModus() { kini = URUT[(URUT.indexOf(kini) + 1) % 3]; try { localStorage.setItem(KUNCI, kini); } catch { /* abaikan */ } }

// Baris utama, baris kecil, lalu ucapan berupa [[teks, 'id' atau 'en'], ...].
export function tampil(atas, bawah, ucapan = []) {
  const s = document.createElement('span'); s.append(atas);
  if (bawah) { const k = document.createElement('small'); k.textContent = bawah; s.append(k); }
  document.getElementById('pesan').replaceChildren(s);
  if (ucapan.length) { terakhir = ucapan; ucap(ucapan); }
}
export const ulangi = () => ucap(terakhir);
// Kalimat dalam dua bahasa. `dua: true` menjaga bahasa Indonesia tetap ada, misalnya saat belajar membaca.
export function pesan(id, en, { sId = id, sEn = en, dua = false } = {}) {
  const m = dua && kini === 'en' ? 'dua' : kini;
  if (m === 'en') tampil(en, id, sEn ? [[sEn, 'en']] : []);
  else tampil(id, m === 'dua' ? en : '', [[sId, 'id'], ...(m === 'dua' ? [[sEn, 'en']] : [])].filter(u => u[0]));
}
export const sebut = (id, en) => ucap([...(kini === 'en' ? [] : [[id, 'id']]), ...(kini === 'id' ? [] : [[en, 'en']])]);
// Label tombol dengan terjemahan kecil di bawahnya.
export const label = (id, en) => kini === 'id' ? id : kini === 'en' ? en : `<span>${id}<small>${en}</small></span>`;

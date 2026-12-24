// Alur satu soal di papan: bacakan, jawab, beri petunjuk bila meleset, lalu lanjut. Tanpa kata "salah" dan tanpa batas waktu.
import { nada } from './suara3d.js';
import { modus } from './bahasa3d.js';

// saat: { benar(soal), lanjut(soal), meleset(soal, i) }
export function buatTanya({ arena, papan, saat }) {
  const { pesan } = arena; let soal = null, keadaan = 'diam', meleset = 0, bantu = false, aktif = [], hitungan = null, jeda = 0, nanti = null;
  const urut = () => { hitungan = soal.bacaan ? { i: 0, t: -.35, n: soal.bacaan.length, pola: true } : soal.hitung && bantu ? { i: 0, t: -.5, n: soal.hitung } : null; };
  function bacakan(awal = '', awalEn = '') {
    const s = soal, [u, e] = s.ucap || s.tanya, lihat = s.bacaan?.map(b => b || '...').join(', ');
    pesan(s.tanya[0], s.tanya[1], { sId: s.selaluEn ? (modus() === 'id' ? `${awal}Cari ${s.jawab[0]}. Bahasa Inggrisnya ${s.jawab[1]}.` : '') : awal + (lihat ? `${lihat}. ` : '') + u, sEn: awalEn + e, dua: s.selaluId }); urut();
  }
  const tampil = () => arena.tombol(aktif.map(i => [soal.pilihan[i][0], soal.pilihan[i][1], () => jawab(i), 'jawaban' + (meleset > 2 && i === soal.benar ? ' petunjuk' : '')]));
  function jawab(i) {
    if (keadaan !== 'tanya') return; arena.kunciTombol(true); hitungan = null;
    if (i === soal.benar) {
      keadaan = 'benar'; soal.catat(!bantu); papan().lengkap(); papan().denyut(); [523, 659, 784].forEach((f, k) => nada(f, .25, k * .1)); const [id, en] = soal.jawab, [a, ae] = soal.aturan || [];
      pesan(`Benar, ${id}!${a ? ` ${a}!` : ''}`, `Yes, ${en}!`, { dua: soal.selaluId, sEn: a && modus() === 'en' ? `Yes, ${en}! ${ae}!` : `Yes, ${en}!` }); saat.benar(soal); jeda = a ? 2.4 : 1.7; nanti = () => { keadaan = 'diam'; saat.lanjut(soal); };
    } else {
      keadaan = 'meleset'; meleset++; bantu = true; nada(196, .25); pesan('Boing! Ayo, coba lagi!', 'Boing! You can do it!'); saat.meleset?.(soal, i); jeda = 1.7;
      nanti = () => { keadaan = 'tanya'; if (soal.aturan) papan().bantu(); if (meleset === 1) aktif = aktif.filter(k => k !== i); if (meleset === 2 && aktif.length > 2) aktif = [soal.benar, aktif.find(k => k !== soal.benar)].sort(); if (!aktif.includes(soal.benar)) aktif.push(soal.benar); tampil(); if (meleset > 2) bacakan(`Aku bantu: ${soal.jawab[0]}. `, `It is ${soal.jawab[1]}. `); else bacakan(); };
    }
  }
  return {
    jawab, bacakan: () => bacakan(), keadaan: () => keadaan, info: () => ({ jenis: soal?.jenis, benar: soal?.benar, meleset, aktif: aktif.join(''), tahap: keadaan }),
    mulai(s) { soal = s; keadaan = 'tanya'; meleset = 0; bantu = false; nanti = null; aktif = s.pilihan.map((_, i) => i); papan().isi(s.gambar); papan().denyut(); tampil(); bacakan(); },
    batal() { keadaan = 'diam'; nanti = hitungan = null; },
    maju(dt) {
      if (nanti && (jeda -= dt) <= 0) { const f = nanti; nanti = null; f(); }
      if (!hitungan || (hitungan.t += dt) <= (hitungan.pola ? .55 : .7)) return; const h = hitungan; h.t = 0;
      if (h.i < h.n) { papan().nyala(h.i); if (h.pola) { if (soal.bacaan[h.i]) nada(soal.nada[h.i], .2); } else { arena.angka(h.i + 1); nada(392 + h.i * 40, .15); } h.i++; } else { papan().nyala(-1); hitungan = null; }
    }
  };
}

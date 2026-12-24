// Uji di konsol: `await ujiSoal([['kata', tema], ...])` memeriksa banyak soal di empat tingkat, lalu menampilkan contohnya di layar.
window.ujiSoal = async (jenis, n = 120) => {
  const { buatSoal } = await import(new URL('js/soal3d.js', location.href)), K = 'garasi-kilat-ajar', asli = localStorage.getItem(K), hasil = [], wadah = document.createElement('div'); wadah.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;overflow:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font:12px sans-serif;color:#222'; wadah.onclick = () => wadah.remove(); document.body.append(wadah);
  for (const [j, tema] of jenis) { let buruk = 0; const sebar = {};
    for (let t = 0; t < 4; t++) for (let i = 0; i < n; i++) {
      const s = buatSoal(j, tema, t), c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1024, 512); g.save(); s.gambar(g, 1024, 512, i === 1 ? { terisi: true } : {}); g.restore();
      const teks = JSON.stringify([s.tanya, s.ucap, s.jawab]), p = s.pilihan.map(x => x[0]); if (!(s.benar >= 0 && s.benar < p.length) || new Set(p).size !== p.length || p.length < 2 || /undefined|null|NaN/.test(teks.replace('null', '')) || !s.jawab[1]) { buruk++; hasil.push(teks); } sebar[s.benar] = (sebar[s.benar] || 0) + 1;
      if (i < 2) { const d = document.createElement('div'); c.style.width = '100%'; d.append(c); const b = document.createElement('div'); b.innerHTML = `T${t} ${s.tanya[0]} → ${s.jawab[0]}<br>${p.map((x, k) => (k === s.benar ? '✅' : '') + x).join(' ')}`; d.append(b); wadah.append(d); }
    }
    hasil.push(`${j}: ${buruk} buruk dari ${n * 4}, letak jawaban ${JSON.stringify(sebar)}`);
  }
  return hasil;
};

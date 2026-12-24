// Uji otomatis di konsol: memainkan satu reli dari awal sampai akhir. `salah` = berapa kali menjawab meleset di tiap soal.
window.ujiReli = (salah = 0) => {
  const a = arena3d, L = s => { for (let i = 0; i < s * 60; i++) a.langkah(1 / 60); }, catat = []; a.renderer.setAnimationLoop(null);
  if (!document.getElementById('main').hidden) document.getElementById('main').click(); L(.2); if (a.info().keadaan === 'pilih') a.pilih(null);
  let ke = -1, n = 0, lama = 0;
  while (a.info().keadaan !== 'selesai' && lama < 150) {
    const i = a.info(); if (i.keadaan === 'tanya') { if (i.ke !== ke) { ke = i.ke; n = 0; catat.push(`${i.jenis}@${i.x}`); } if (n < salah && i.aktif.length > 1) { n++; a.jawab(+[...i.aktif].find(k => +k !== i.benar)); } else a.jawab(i.benar); } else a.gas(true);
    L(.25); lama += .25; if (a.T.some(q => !isFinite(q.x + q.y))) return 'NaN';
  }
  a.gas(false); return `${a.info().keadaan} ${lama}s ${catat.join(' ')} teman ${a.info().teman.map(t => t.join(' ')).join(', ')} | ${document.getElementById('pesan').innerText.replace(/\n/g, ' / ')}`;
};

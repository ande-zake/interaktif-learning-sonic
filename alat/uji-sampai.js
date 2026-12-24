// Uji di konsol: mainkan reli sampai truk pemain mencapai x tertentu, atau sampai keadaan tertentu, lalu gambar satu bingkai.
window.sampai = (x, keadaan) => {
  const a = arena3d; a.renderer.setAnimationLoop(null); const L = () => a.langkah(1 / 60); if (!document.getElementById('main').hidden) document.getElementById('main').click(); L(); if (a.info().keadaan === 'pilih') a.pilih(null);
  for (let n = 0; n < 9000; n++) { const i = a.info(); if (keadaan ? i.keadaan === keadaan && a.T[0].x >= x : a.T[0].x >= x) break; if (i.keadaan === 'tanya') { if (n % 20 === 0) a.jawab(i.benar); } else a.gas(true); L(); }
  a.renderer.render(a.scene, a.kamera); const i = a.info(); return [i.keadaan, +a.T[0].x.toFixed(1), +a.T[0].y.toFixed(2), a.renderer.info.render.triangles, a.renderer.info.render.calls];
};
// Sama, tetapi menunggu tata letak halaman selesai supaya tangkapan layarnya tidak kosong.
window.foto = async (x, keadaan) => { const h = sampai(x, keadaan); await new Promise(s => setTimeout(s, 500)); arena3d.langkah(1 / 60); arena3d.renderer.render(arena3d.scene, arena3d.kamera); await new Promise(s => setTimeout(s, 120)); arena3d.renderer.render(arena3d.scene, arena3d.kamera); return h; };

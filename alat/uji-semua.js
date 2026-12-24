// Uji di konsol: mainkan reli di bingkai tersembunyi untuk banyak kota dan truk. daftar: [[main, kota, truk, salah], ...].
window.ujiSemua = async (daftar, w = 480, h = 420) => {
  const kode = await fetch('alat/uji-reli.js?' + Date.now()).then(r => r.text()), hasil = [];
  for (const [main, kota, truk, salah = 0] of daftar) {
    const asli = localStorage.getItem('garasi-kilat-3d'); localStorage.setItem('garasi-kilat-3d', JSON.stringify({ ...JSON.parse(asli || '{}'), mobil: truk }));
    const f = document.createElement('iframe'); Object.assign(f.style, { position: 'fixed', left: 0, top: 0, width: w + 'px', height: h + 'px', opacity: .01 }); f.src = `main3d.html?main=${main}&kota=${kota}`; document.body.append(f); const g = f.contentWindow, eror = [];
    for (let i = 0; i < 100 && !g.arena3d; i++) await new Promise(s => setTimeout(s, 100)); if (asli) localStorage.setItem('garasi-kilat-3d', asli); g.addEventListener('error', e => eror.push(e.message));
    try { const a = g.arena3d, L = a.langkah; let terbang = null, mendarat = null, maks = 0, tri = 0, n = 0, ty = 0; a.langkah = d => { L(d); const P = a.T[0]; if (a.info().keadaan === 'lompat') { if (P.udara > .1) terbang ??= P.x; else if (terbang && !mendarat && !P.udara) mendarat = P.x; ty = Math.max(ty, P.y); } if (n++ % 90 === 0) { a.renderer.render(a.scene, a.kamera); tri = Math.max(tri, a.renderer.info.render.triangles); maks = Math.max(maks, a.renderer.info.render.calls); } };
      g.eval(kode); const r = g.ujiReli(salah); hasil.push([kota, truk, r.split(' teman')[0], terbang && `${terbang.toFixed(1)}→${mendarat?.toFixed(1)} tinggi ${ty.toFixed(1)}`, a.bintang().join('/'), Math.round(tri / 1000) + 'k', maks, ...eror].join(' | ')); a.renderer.forceContextLoss(); } catch (e) { hasil.push([kota, truk, 'EROR ' + e.message, ...eror].join(' | ')); }
    f.remove();
  }
  return hasil;
};

// Uji di konsol: `await tegak('kota', [[x, keadaan], ...])` menampilkan satu baris gambar layar HP tegak. Baris berikutnya ditambahkan di bawahnya.
window.tegak = async (kota, daftar, w = 390, h = 760) => {
  const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:.01`; f.src = 'main3d.html?main=kota&kota=' + kota; document.body.append(f); const g = f.contentWindow;
  for (let i = 0; i < 100 && !g.arena3d; i++) await new Promise(s => setTimeout(s, 100)); for (const n of ['uji-sampai', 'uji-lembar']) g.eval(await fetch('alat/' + n + '.js?' + Date.now()).then(r => r.text()));
  await g.lembar(daftar); let d = document.getElementById('tegak'); if (!d) { d = document.createElement('div'); d.id = 'tegak'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(8,1fr);gap:3px;align-content:start;overflow:hidden'; document.body.append(d); }
  for (const c of g.document.querySelectorAll('#lembar canvas')) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); n.style.width = '100%'; d.append(n); } g.arena3d.renderer.forceContextLoss(); f.remove(); return d.children.length;
};

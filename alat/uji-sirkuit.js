// Uji di konsol main3d.html?main=sirkuit: ujiSirkuit('loop', { salah: 1, gas: t => t % 2 < 1 }) memainkan satu trek sampai selesai.
window.potretSirkuit = (lebar = 640) => { const a = arena3d, K = a.renderer.domElement, c = document.createElement('canvas'); a.renderer.render(a.scene, a.kamera); c.width = lebar; c.height = lebar * K.height / K.width; const g = c.getContext('2d'); g.fillStyle = '#bfe6f8'; g.fillRect(0, 0, c.width, c.height); g.drawImage(K, 0, 0, c.width, c.height); g.fillStyle = '#000'; g.font = '15px sans-serif'; const i = a.info(); g.fillText(`${Math.round(a.renderer.info.render.triangles / 1000)}k ${a.renderer.info.render.calls} ${i.trek} ${i.keadaan} d${i.d} v${i.v}`, 5, 17); return c; };
window.lembarSirkuit = (gambar, kolom = 3) => { document.getElementById('lembar')?.remove(); const d = document.createElement('div'); d.id = 'lembar'; d.style.cssText = `position:fixed;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(${kolom},1fr);gap:3px;align-content:start;overflow:auto`; gambar.forEach(c => { c.style.width = '100%'; d.append(c); }); document.body.append(d); };
window.ujiSirkuit = (trek, { salah = 0, gas = () => true, batas = 400, tiap } = {}) => {
  const a = arena3d; a.renderer.setAnimationLoop(null); if (!document.getElementById('main').hidden) document.getElementById('main').click(); a.gas(false); if (trek) a.mainkan(trek);
  let t = 0, n = 0, ke = -1, jeda = 0, maks = 0; const jenis = [];
  while (a.info().keadaan !== 'selesai' && t < batas) {
    const i = a.info(); if (!isFinite(i.d + i.h)) return 'NaN'; maks = Math.max(maks, i.h);
    if (i.keadaan === 'tanya') { const q = a.tanya(); if (i.putaran !== ke) { ke = i.putaran; n = 0; jeda = 0; jenis.push(q.jenis); } if (q.tahap === 'tanya' && (jeda += 1 / 60) > .5) { jeda = 0; if (n < salah && q.aktif.length > 1) { n++; a.jawab(+[...q.aktif].find(k => +k !== q.benar)); } else a.jawab(q.benar); } } else if (i.keadaan === 'jalan') a.gas(gas(t));
    a.langkah(1 / 60); t += 1 / 60; tiap?.(a.info(), t);
  }
  a.gas(false); const i = a.info(); return `${trek} ${i.keadaan} ${t.toFixed(0)}s bintang ${i.dapat} [${jenis}] lompat ${maks.toFixed(1)}`;
};

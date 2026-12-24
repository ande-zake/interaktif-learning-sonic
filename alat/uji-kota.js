// Uji di konsol: `await fotoKota([[x, keadaan], ...], kolom)` menyiapkan ukuran, memuat uji-sampai dan uji-lembar, lalu membuat lembar gambar kota yang sedang dibuka.
window.fotoKota = async (daftar, kolom = 2, w = 900, h = 560) => {
  for (let i = 0; i < 100 && !window.arena3d; i++) await new Promise(s => setTimeout(s, 100)); document.getElementById('kanvas').parentNode.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`;
  for (const n of ['uji-sampai', 'uji-lembar']) if (!window[n === 'uji-sampai' ? 'sampai' : 'lembar']) (0, eval)(await fetch('alat/' + n + '.js?' + Date.now()).then(r => r.text())); return lembar(daftar, kolom);
};
// Uji di konsol: `await film(x, keadaan, n, langkah, kolom)` memotret n bingkai berurutan mulai dari x. Pada keadaan 'tanya', soalnya dijawab benar dulu.
window.film = async (x0, keadaan, n, langkah = 20, kolom = 3) => {
  document.getElementById('lembar')?.remove(); const a = arena3d, out = []; sampai(x0, keadaan); if (keadaan === 'tanya') a.jawab(a.info().benar);
  for (let i = 0; i < n; i++) { for (let j = 0; j < langkah; j++) { a.gas(true); a.langkah(1 / 60); } a.renderer.render(a.scene, a.kamera); const k = a.renderer.domElement, c = document.createElement('canvas'); c.width = 700; c.height = Math.round(700 * k.height / k.width); const g = c.getContext('2d'); g.fillStyle = '#bfe6f8'; g.fillRect(0, 0, c.width, c.height); g.drawImage(k, 0, 0, c.width, c.height); g.fillStyle = '#000'; g.font = '16px sans-serif'; g.fillText(a.info().keadaan + ' ' + a.info().x, 8, 20); c.style.width = '100%'; out.push(c); }
  const d = document.createElement('div'); d.id = 'lembar'; d.style.cssText = `position:fixed;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(${kolom},1fr);gap:3px;align-content:start`; d.append(...out); document.body.append(d); return n;
};

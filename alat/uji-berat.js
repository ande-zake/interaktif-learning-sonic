// Uji di konsol: lama menggambar satu bingkai (milidetik, sampai kartu grafis selesai) di beberapa titik reli. Perlu uji-sampai.js.
window.ujiBerat = (titik = [5, 40, 60, 90, 110, 130, 150]) => {
  const a = arena3d, gl = a.renderer.getContext(), px = new Uint8Array(4); a.renderer.setPixelRatio(1);
  return titik.map(x => { const h = sampai(x), t = []; for (let i = 0; i < 9; i++) { a.langkah(1 / 60); const s = performance.now(); a.renderer.render(a.scene, a.kamera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - s); } t.sort((p, q) => p - q); return `${x}: ${t[4].toFixed(0)}ms ${h[3] / 1000 | 0}k ${h[4]}`; });
};

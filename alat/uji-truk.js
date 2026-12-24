// Uji di konsol: `await ujiTruk()` memainkan satu trek dengan setiap truk lewat bingkai tersembunyi, lalu mengembalikan pilihan truk semula.
window.ujiTruk = async (daftar, trek = 'gelombang') => {
  const K = 'garasi-kilat-3d', lama = localStorage.getItem(K), hasil = [];
  try {
    for (const m of daftar) {
      localStorage.setItem(K, JSON.stringify({ mobil: m, cat: {} })); const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:480px;height:640px;z-index:99'; f.src = 'main3d.html?main=sirkuit&t=' + Math.random(); document.body.append(f);
      const salah = []; f.contentWindow.addEventListener('error', e => salah.push(e.message)); for (let i = 0; i < 100 && !f.contentWindow.arena3d; i++) await new Promise(s => setTimeout(s, 100));
      f.contentWindow.eval(await fetch('alat/uji-sirkuit.js?' + Date.now()).then(r => r.text())); hasil.push(m + ': ' + f.contentWindow.ujiSirkuit(trek).slice(0, 70) + ' ' + salah.join()); f.remove();
    }
  } finally { if (lama) localStorage.setItem(K, lama); else localStorage.removeItem(K); }
  return hasil;
};

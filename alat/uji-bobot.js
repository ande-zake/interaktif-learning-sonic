// Uji bobot truk stadion di konsol main3d.html?main=stadion, setelah memuat alat/uji-sirkuit.js.
// adeganBerat(susun, opsi): kosongkan arena, susun benda, lalu truk melaju dari kiri ke kanan. Mengembalikan catatan gerak dan gambar dari samping.
window.adeganBerat = (susun, { x = -6, z = 0, tuju = [8, 0], lama = 4, gambar = 9, mulai = .8, sampai = lama, L = 6.5, H = 4, atas = .32, lebar = 340 } = {}) => {
  const a = arena3d, Q = a.Q, R = a.R, V = a.THREE.Vector3; a.renderer.setAnimationLoop(null); if (!document.getElementById('main').hidden) document.getElementById('main').click();
  a.mulaiRonde('tanah'); a.lanjut(); for (let i = 0; i < 20; i++) a.langkah(1 / 60); R.kosongkan(); Q.taruh(x, z, 0); susun(R, a); const G = [], C = []; let puncak = 0, maks = 0, lalu = null, sentak = 0, lama2 = 0;
  for (let i = 0; i < lama * 60; i++) {
    Q.tuju = new V(...[tuju[0], 0, tuju[1]]); const T = performance.now(); a.langkah(1 / 60); lama2 = Math.max(lama2, performance.now() - T); const t = (i + 1) / 60; puncak = Math.max(puncak, Q.y); maks = Math.max(maks, Q.v);
    if (lalu) { const g = [Q.x - lalu[0], Q.y - lalu[1], Q.miring - lalu[2], Q.guling - lalu[3]]; if (lalu.g) sentak = Math.max(sentak, ...g.map((v, k) => Math.abs(v - lalu.g[k]))); lalu = [Q.x, Q.y, Q.miring, Q.guling]; lalu.g = g; } else lalu = [Q.x, Q.y, Q.miring, Q.guling];
    if (i % 20 === 0) C.push([t.toFixed(1), Q.x.toFixed(1), Q.y.toFixed(2), Q.v.toFixed(1), Q.miring.toFixed(2), Q.guling.toFixed(2)].join('/'));
    if (G.length < gambar && t >= mulai + G.length * (sampai - mulai) / (gambar - 1)) { const K = a.kamera, p = K.position.clone(), q = K.quaternion.clone(), pusat = new V(Q.x, .7, Q.z), f = Math.tan(K.fov * Math.PI / 360), d = Math.max(L / 2 / f / K.aspect, H / 2 / f); K.position.set(Q.x, .7 + d * atas, Q.z + d); K.lookAt(pusat); a.renderer.render(a.scene, K); const c = document.createElement('canvas'), s = a.renderer.domElement, w = lebar, h = Math.round(lebar * .62), k = s.width / w; c.width = w; c.height = h; c.getContext('2d').drawImage(s, 0, (s.height - h * k) / 2, s.width, h * k, 0, 0, w, h); G.push(c); K.position.copy(p); K.quaternion.copy(q); }
  }
  return [`puncak ${puncak.toFixed(2)} maks ${maks.toFixed(1)} sentak ${sentak.toFixed(3)} terlama ${lama2.toFixed(1)}ms | t/x/y/v/miring/guling ` + C.join(' '), G];
};
window.barisMobil = (n = 3, x = 0, z = 0) => R => { for (let i = 0; i < n; i++) R.tambah('mobil', x + (i - (n - 1) / 2) * 1.04, z, { s: .95, putar: Math.PI / 2, w: ['#e0454f', '#f3b71d', '#3a86d8', '#2f9e8f'][i % 4] }); };
// Gambar permainan apa adanya (kamera asli) setiap `tiap` detik sejak `mulai`, untuk `siap(a)` apa pun.
window.filmStadion = (siap, { mulai = 0, tiap = .3, gambar = 8, lebar = 195 } = {}) => {
  const a = arena3d, G = []; a.renderer.setAnimationLoop(null); if (!document.getElementById('main').hidden) document.getElementById('main').click(); a.mulaiRonde('tanah'); a.lanjut(); for (let i = 0; i < 90; i++) a.langkah(1 / 60); siap(a); let t = 0;
  while (G.length < gambar) { a.langkah(1 / 60); t += 1 / 60; if (t >= mulai + G.length * tiap) { a.renderer.render(a.scene, a.kamera); const s = a.renderer.domElement, c = document.createElement('canvas'); c.width = lebar; c.height = Math.round(lebar * s.height / s.width); c.getContext('2d').drawImage(s, 0, 0, c.width, c.height); G.push(c); } } return G;
};
// Percepatan kamera terbesar (satuan per bingkai) saat menyetir bebas di arena yang penuh benda.
window.kameraStadion = (detik = 20) => { const a = arena3d, V = a.THREE.Vector3, p = new V(), v = new V(), w = new V(), J = []; filmStadion(() => {}, { gambar: 1 }); for (let i = 0; i < detik * 60; i++) { if (i % 70 === 0) a.Q.tuju = new V((Math.random() - .5) * 22, 0, (Math.random() - .5) * 14); a.langkah(1 / 60); w.copy(a.kamera.position).sub(p); if (i > 2) J.push(w.distanceTo(v)); v.copy(w); p.copy(a.kamera.position); } J.sort((x, y) => x - y); return ['tengah ' + J[J.length >> 1].toFixed(4), '95% ' + J[Math.floor(J.length * .95)].toFixed(4), 'puncak ' + J.at(-1).toFixed(3)].join(' '); };

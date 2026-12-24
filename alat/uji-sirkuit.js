// Uji di konsol main3d.html?main=sirkuit: ujiSirkuit('loop', { salah: 1, gas: t => t % 2 < 1 }) memainkan satu trek sampai selesai.
window.potretSirkuit = (lebar = 640) => { const a = arena3d, K = a.renderer.domElement, c = document.createElement('canvas'); a.renderer.render(a.scene, a.kamera); c.width = lebar; c.height = lebar * K.height / K.width; const g = c.getContext('2d'); g.fillStyle = '#bfe6f8'; g.fillRect(0, 0, c.width, c.height); g.drawImage(K, 0, 0, c.width, c.height); g.fillStyle = '#000'; g.font = '15px sans-serif'; const i = a.info(); g.fillText(`${Math.round(a.renderer.info.render.triangles / 1000)}k ${a.renderer.info.render.calls} ${i.trek} ${i.keadaan} d${i.d} v${i.v}`, 5, 17); return c; };
window.lembarSirkuit = (gambar, kolom = 3) => { document.getElementById('lembar')?.remove(); const d = document.createElement('div'); d.id = 'lembar'; d.style.cssText = `position:fixed;inset:0;z-index:99;background:#fff;display:grid;grid-template-columns:repeat(${kolom},1fr);gap:3px;align-content:start;overflow:auto`; gambar.forEach(c => { c.style.width = '100%'; d.append(c); }); document.body.append(d); };
// cara: 'pintar' menjawab tantangan dengan benar, 'asal' mengetuk terus tanpa melihat, 'diam' hanya mengetuk setiap 5 detik.
window.ujiSirkuit = (trek, { salah = 0, cara = 'pintar', batas = 600, tiap } = {}) => {
  const a = arena3d; a.renderer.setAnimationLoop(null); if (!document.getElementById('main').hidden) document.getElementById('main').click(); a.lepas(); if (trek) a.mainkan(trek);
  let t = 0, n = 0, ke = -1, jeda = 0, tahan = 0, sebelum = 0, vMaks = 0, sentak = 0; const jenis = [], lama = {}, kamera = a.kamera.position.clone();
  while (a.info().keadaan !== 'selesai' && t < batas) {
    const i = a.info(), T = i.tugas; if (!isFinite(i.d + i.h)) return 'NaN'; vMaks = Math.max(vMaks, i.v);
    if (i.keadaan === 'tanya') { a.lepas(); const q = a.tanya(); if (i.putaran !== ke) { ke = i.putaran; n = 0; jeda = 0; jenis.push(q.jenis); } if (q.tahap === 'tanya' && (jeda += 1 / 60) > .5) { jeda = 0; if (n < salah && q.aktif.length > 1) { n++; a.jawab(+[...q.aktif].find(k => +k !== q.benar)); } else a.jawab(q.benar); } }
    else if (i.keadaan === 'jalan') {
      if (T) lama[T.jenis] = (lama[T.jenis] || 0) + 1 / 60; jeda += 1 / 60;
      if (cara === 'asal') { if (jeda > .12) { jeda = 0; tahan ? a.lepas() : a.tekan(); tahan = !tahan; } }
      else if (cara === 'diam') { if (jeda > 5) { a.tekan(); jeda = 0; } else if (jeda > .1) a.lepas(); }
      else if (T?.jenis === 'loop') { if (T.tahap === 'tunggu') T.isi < .85 ? a.tekan() : a.lepas(); }
      else if (jeda > .28) { a.lepas(); const s = i.d % a.jalur().panjang, mau = T ? T.jenis !== 'palu' && T.jenis !== 'hiu' || T.aman : i.aksi === 'api' || a.bintang().some(b => b - s > 1.4 && b - s < 2.6) || a.rintang().some(r => r.jenis === 'mobil' && r.s - s > 2.2 && r.s - s < 3.6); if (mau) { a.tekan(); jeda = 0; } }
    }
    a.langkah(1 / 60); t += 1 / 60; const g = a.kamera.position.distanceTo(kamera); kamera.copy(a.kamera.position); if (t > 1) sentak = Math.max(sentak, Math.abs(g - sebelum)); sebelum = g; tiap?.(a.info(), t);
  }
  a.lepas(); const i = a.info(); return `${trek} ${cara} ${i.keadaan} ${t.toFixed(0)}s bintang ${i.dapat} [${jenis}] vMaks ${vMaks.toFixed(1)} sentakKamera ${sentak.toFixed(3)} | ${Object.entries(lama).map(([k, x]) => k + ' ' + x.toFixed(1)).join(', ')}${i.keadaan === 'selesai' ? '' : ' MACET ' + JSON.stringify(i)}`;
};

// Berapa persen waktu jalan truk tertutup benda trek dari kamera, dan di jarak mana saja.
window.tertutup = (trek, opsi = {}) => {
  const a = arena3d, T = a.THREE, R = new T.Raycaster(), A = new T.Vector3(); let n = 0, kena = 0, b = 0; const di = new Set();
  const h = ujiSirkuit(trek, { ...opsi, tiap: i => { if (i.keadaan !== 'jalan' || b++ % 12) return; n++; a.scene.updateMatrixWorld(); A.set(0, .8, 0).applyMatrix4(a.mobil.matrixWorld); const L = A.sub(a.kamera.position).length(); R.set(a.kamera.position, A.divideScalar(L)); R.far = L - 1.4; const x = R.intersectObjects(a.benda().children.filter(o => o.isMesh && !o.isInstancedMesh), false); if (x.length) { kena++; di.add(Math.round(i.d)); } } });
  return [h, `tertutup ${(kena / n * 100).toFixed(1)}%`, [...di].join(' ')];
};

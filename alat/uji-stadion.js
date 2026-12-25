// Uji di konsol main3d.html?main=stadion, setelah memuat alat/uji-sirkuit.js untuk potret dan lembar gambarnya. Muat juga alat/uji-arena.js, yang menjawab tantangan aksinya.
// ujiStadion('tanah', { cara: 'pintar' }): 'pintar' menuju jawaban, 'asal' menyetir acak dan menekan tombol sembarang, 'salah' memilih dua yang keliru dulu.
window.ujiStadion = (nama = 'tanah', { cara = 'pintar', batas = 420, tiap, wilayah, aksi } = {}) => {
  const a = arena3d, Q = a.Q; a.renderer.setAnimationLoop(null); if (!document.getElementById('main').hidden) document.getElementById('main').click(); a.mulaiRonde(nama, wilayah, aksi); const macet = a.tempat.st.macet, ingat = { n: 0 };
  let t = 0, jeda = 0, n = 0, lama = '', sejak = 0, sentak = 0, lalu = 0; const alur = [], jejak = [], kam = a.kamera.position.clone();
  while (a.info().keadaan !== 'selesai' && t < batas) {
    const i = a.info(); if (![i.x, i.y, i.z, i.v, a.kamera.position.x].every(isFinite)) return 'NaN ' + jejak.join(' '); const tanda = i.keadaan + (i.misi && i.keadaan === 'misi' ? ':' + i.misi + '/' + i.ke : '') + (i.aksi ? ':' + i.aksi : '') + (i.tempat ? ':' + i.tempat : ''); if (tanda !== lama) { if (lama) alur.push(`${lama} ${(t - sejak).toFixed(1)}`); lama = tanda; sejak = t; if (i.keadaan === 'misi') n = 0; ingat.n = 0; }
    jeda += 1 / 60; if (jeda > .45) {
      jeda = 0; const acak = r => (Math.random() - .5) * r;
      if (i.keadaan === 'bebas') Q.tuju = new a.THREE.Vector3(acak(24), 0, 4.2 + acak(15));
      else if (i.keadaan === 'misi') { if (cara === 'asal') { if (Math.random() < .3) Q.tuju = new a.THREE.Vector3(acak(24), 0, 4.2 + acak(15)); } else if (!Q.kunci) { const mau = a.item().filter(o => o.hidup && (cara === 'salah' && n < 2 ? !a.benarkah(o) : a.benarkah(o)))[0] || a.item().find(o => o.hidup && a.benarkah(o)); if (mau) { n++; Q.kunci = mau; Q.tuju = new a.THREE.Vector3(mau.x, 0, mau.z); } } }
      else if (i.keadaan === 'aksi') jawabAksi(cara, ingat);
      else if (i.keadaan === 'siapjurus') document.querySelector('#jawab .jurus').click();
      else if (i.keadaan === 'kode') { const k = a.kode(), B = [...document.querySelectorAll('#jawab button')]; if (!k) B[Math.floor(Math.random() * B.length)]?.click(); else if (!k.selesai) { const b = k.jenis === 'tebak' ? k.benar : k.pilihan.indexOf(k.urut[k.isi]); (cara === 'pintar' || cara === 'salah' && n++ > 1 ? B[b] : B[Math.floor(Math.random() * B.length)])?.click(); } }
    }
    a.langkah(1 / 60); t += 1 / 60; const g = a.kamera.position.distanceTo(kam); kam.copy(a.kamera.position); if (t > 1) sentak = Math.max(sentak, Math.abs(g - lalu)); lalu = g; tiap?.(a.info(), t);
  }
  return `${nama} ${cara} ${a.info().keadaan} ${t.toFixed(0)}s sentak ${sentak.toFixed(3)} terjepit ${a.tempat.st.macet - macet} | ${alur.join(', ')}${a.info().keadaan === 'selesai' ? '' : ' | akhir ' + lama + ' ' + JSON.stringify(a.info())}`;
};
// Biaya menggambar per bingkai saat ratusan benda dan serpihan bergerak sekaligus.
window.bebanStadion = (n = 60) => {
  const a = arena3d, gl = a.renderer.getContext(), p = new Uint8Array(4), selesai = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p), ukur = () => { selesai(); const T = performance.now(); let l = 0; for (let i = 0; i < n; i++) { const s = performance.now(); a.langkah(1 / 60); l += performance.now() - s; } selesai(); return [((performance.now() - T) / n).toFixed(1), (l / n).toFixed(1)]; };
  a.renderer.setAnimationLoop(null); const sepi = ukur(), benda = a.R.semua.length; for (const o of [...a.R.semua]) if (o.jenis.startsWith('kotak') && Math.random() < .3) a.R.pecah(o); for (const o of [...a.R.semua]) a.R.bangun(o, new a.THREE.Vector3((Math.random() - .5) * 8, 6, (Math.random() - .5) * 8)); const ramai = ukur(); return { benda, sepi, ramai, gambar: a.renderer.info.render.calls, segitiga: a.renderer.info.render.triangles, rasio: a.renderer.getPixelRatio() };
};
// Main sampai syarat(info, t) terpenuhi, lalu bekukan gambarnya di bawah tombol supaya tangkapan layar menunjukkan keduanya.
window.bekuStadion = (nama, syarat, opsi = {}) => {
  document.getElementById('beku')?.remove(); let t0 = -1; const S = Symbol(); let h; try { h = ujiStadion(nama, { ...opsi, tiap: (i, t) => { if (syarat(i, t)) { if (t0 < 0) t0 = t; if (t - t0 >= (opsi.tunggu || 0)) throw S; } } }); } catch (e) { if (e !== S) throw e; h = JSON.stringify(arena3d.info()); }
  const a = arena3d, K = a.renderer.domElement, c = document.createElement('canvas'); a.renderer.render(a.scene, a.kamera); c.width = K.width; c.height = K.height; c.getContext('2d').drawImage(K, 0, 0); c.id = 'beku'; c.style.cssText = `position:absolute;left:0;top:0;width:${K.clientWidth}px;height:${K.clientHeight}px;pointer-events:none`; K.after(c); return h;
};
// Mainkan satu jenis misi berkali-kali dari tempat acak. Mengembalikan ronde yang tidak selesai beserta keadaannya.
window.ujiMisi = (jenis, kali = 40, tingkat) => {
  const a = arena3d, Q = a.Q, macet = []; let lama = 0; a.renderer.setAnimationLoop(null); if (!document.getElementById('main').hidden) document.getElementById('main').click();
  for (let n = 0; n < kali; n++) {
    a.mulaiRonde(['tanah', 'salju', 'pantai', 'malam'][n >> 3 & 3]); for (let i = 0; i < 330; i++) a.langkah(1 / 60); Q.x = (Math.random() - .5) * 22; Q.z = 4.2 + (Math.random() - .5) * 14; Q.a = Math.random() * 6; jenis === 'tembok' ? a.mulaiTembok(tingkat) : a.mulaiMisi(jenis, tingkat); let t = 0;
    while (a.info().keadaan === 'misi' && t < 45) { if (!Q.kunci && Math.random() < .05) { const o = a.item().find(o => o.hidup && a.benarkah(o)); if (o) { Q.kunci = o; Q.tuju = new a.THREE.Vector3(o.x, 0, o.z); } } a.langkah(1 / 60); t += 1 / 60; }
    lama = Math.max(lama, t < 45 ? t : 0); if (t >= 45) macet.push(JSON.stringify({ ...a.info(), kunci: Q.kunci && [Q.kunci.m, Q.kunci.x, Q.kunci.z, Q.kunci.isi.map(b => [b.st, +b.p.x.toFixed(1), +b.p.y.toFixed(1), +b.p.z.toFixed(1)])], tuju: Q.tuju, item: a.item().map(o => [o.m, o.hidup, a.benarkah(o), o.isi.length]) }));
  }
  return `${jenis} macet ${macet.length}/${kali} terlama ${lama.toFixed(1)}s ${macet.slice(0, 2).join(' ')}`;
};
// Satu ronde untuk tiap truk lewat iframe, ditambah gambar jurus khasnya. Pilihan truk dan mur dikembalikan seperti semula.
window.ujiTrukStadion = async (daftar, lebar = 390, tinggi = 500, opsi = daftar.map(() => ({}))) => {
  const K = ['garasi-kilat-3d', 'garasi-kilat-hadiah'], asal = K.map(k => localStorage.getItem(k)), H = [], G = [], teks = await (await fetch('alat/uji-stadion.js?' + Date.now())).text(), teks2 = await (await fetch('alat/uji-sirkuit.js?' + Date.now())).text() + '\n' + await (await fetch('alat/uji-arena.js?' + Date.now())).text();
  try { for (const id of daftar) {
    localStorage.setItem(K[0], JSON.stringify({ mobil: id, cat: {} })); localStorage.setItem(K[1], JSON.stringify({ mur: 0, ronde: 3, punya: [] })); const f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:0;top:0;width:${lebar}px;height:${tinggi}px;z-index:98`; f.src = 'main3d.html?main=stadion'; document.body.append(f);
    const w = f.contentWindow; for (let i = 0; i < 200 && !f.contentWindow.arena3d; i++) await new Promise(r => setTimeout(r, 50)); let salah = ''; w.addEventListener('error', e => { salah += e.message; }); w.eval(teks2); w.eval(teks); H.push(id + ' ' + w.ujiStadion('tanah', opsi[daftar.indexOf(id)]).split('|')[0] + salah);
    const a = w.arena3d; a.mulaiRonde('tanah'); for (let k = 0; k < 200; k++) a.langkah(1 / 60); const awal = a.R.semua.length; a.keluarkan(3); for (let k = 0; k < 85; k++) a.langkah(1 / 60); { const g = w.potretSirkuit(390), c = document.createElement('canvas'); c.width = g.width; c.height = g.height; c.getContext('2d').drawImage(g, 0, 0); G.push(c); } for (let k = 0; k < 300 && a.info().keadaan === 'jurus'; k++) a.langkah(1 / 60); H.push(`  khas: ${awal - a.R.semua.length} hancur dari ${awal}`); f.remove();
  } } finally { K.forEach((k, i) => asal[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, asal[i])); }
  return [H.join('\n'), G];
};

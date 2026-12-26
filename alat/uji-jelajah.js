// Uji cepat "Turun ke Pantai" (main3d.html?main=jelajah), dijalankan dari konsol.
// cara: pintar (memakai semua tombol dan menjawab tepat) | salah | goyang (arah acak, tombol ditekan asal) | diam (tidak menyentuh apa pun).
window.ujiJelajah = (cara = 'pintar', sampai = 1e9, dt = 1 / 60) => {
  const J = jelajah, { Q, P, LAJUR, kamera, renderer, AKSI } = J, V = kamera.position.constructor; renderer.setAnimationLoop(null); J.setir(null); J.ulang(); J.langkah(dt); J.berangkat();
  const D = { laju: [], geser: [], pandang: [], layar: [] }, p = new V(), g = new V(), h = new V(), v = new V(), gl = new V(), q = new V(); let t = 0, lv = 0, diam = 0, maks = 0, udara = 0, ganti = 0, w = 0, n = 0, tekan = 0, basah = 0, dekat = 99, pakai = 0; const lama = [];
  while (t < 260 && P.s < sampai && !(J.info().tamat > .5)) {
    const o = J.soal().find(o => !o.selesai && P.s > o.s - 46 && P.s < o.s); if ((ganti -= dt) < 0) { ganti = .5 + Math.random() * 1.2; w = Math.random() * 2 - 1; }
    J.setir(cara === 'goyang' ? w : cara === 'diam' ? null : o ? LAJUR[cara === 'salah' ? (o.benar + 1) % 3 : o.benar] / 2.75 : Math.sin(P.s * .09) * .5);
    if (cara !== 'diam' && (tekan -= dt) < 0) { tekan = cara === 'goyang' ? .15 + Math.random() * .5 : 1.4; const a = cara === 'goyang' ? Object.keys(AKSI)[Math.random() * 4 | 0] : P.s > 186 && P.s < 192 ? 'klakson' : o ? '' : ['lompat', 'putar', 'nos'][n % 3]; if (a) AKSI[a](); }
    const sl = P.s; J.langkah(dt); t += dt; n++; kamera.updateMatrixWorld(); g.copy(kamera.position).sub(p); kamera.getWorldDirection(h); const l = Math.hypot(Q.vx, Q.vz), i = J.info();
    if (n > 90) { D.laju.push(Math.abs(l - lv)); D.geser.push(g.distanceTo(gl)); D.pandang.push(h.angleTo(v)); q.set(Q.x, Q.y + .7, Q.z).project(kamera); D.layar.push(Math.max(Math.abs(q.x), Math.abs(q.y))); if (q.z > 1) lama.push('truk di belakang kamera s=' + i.s); }
    gl.copy(g); p.copy(kamera.position); v.copy(h); lv = l; if (Q.terbang) udara += dt; if (i.basah) basah += dt; if (l < .4 && t > 2) { diam += dt; if (diam > maks) { maks = diam; pakai = i.s; } } else diam = 0; if (sl - P.s > 3) lama.push(`mundur ${sl.toFixed(0)}->${P.s.toFixed(0)}`); if (!isFinite(Q.x + Q.y + kamera.position.y)) return 'NaN di ' + t.toFixed(1);
  }
  const r = a => { a.sort((x, y) => x - y); return `95% ${a[Math.floor(a.length * .95)].toFixed(4)} puncak ${a.at(-1).toFixed(4)}`; }, i = J.info(); J.setir(null);
  return { cara, waktu: t.toFixed(1), sampai: i.tamat > 0, s: i.s, skor: i.skor, tepat: i.tepat, udara: udara.toFixed(1), diAir: basah.toFixed(1), diam: `${maks.toFixed(1)} di ${pakai}`, ...Object.fromEntries(Object.entries(D).map(([k, a]) => [k, r(a)])), aneh: lama.slice(0, 4).join(', ') };
};
// Berhenti di satu tempat dan menggambarnya terus, untuk tangkapan layar.
window.potoJelajah = (sampai, lanjut = 0, cara = 'pintar') => { const J = jelajah; ujiJelajah(cara, sampai, 1 / 40); for (let i = 0; i < lanjut; i++) J.langkah(1 / 60); J.renderer.setAnimationLoop(() => J.renderer.render(J.scene, J.kamera)); J.renderer.render(J.scene, J.kamera); const r = J.renderer.info.render; return JSON.stringify([J.info(), r.calls, Math.round(r.triangles / 1000) + 'k']); };

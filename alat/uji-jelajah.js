// Uji cepat contoh jelajah jalan (docs/konsep-jelajah.html), dijalankan dari konsol. `cara`: pintar | salah | goyang (jari digeser kiri-kanan terus) | diam (jari tidak dipakai).
window.ujiJelajahJalan = (cara = 'pintar', sampai = 1e9, dt = 1 / 60) => {
  const J = jelajah, { Q, P, SOAL, LAJUR, kamera, renderer } = J, V = kamera.position.constructor; renderer.setAnimationLoop(null); J.ulang(); J.langkah(dt); J.mulai();
  const D = { laju: [], putar: [], geser: [], pandang: [], layar: [] }, p = new V(), g = new V(), h = new V(), v = new V(), gl = new V(); let t = 0, lv = 0, la = 0, diam = 0, maksDiam = 0, udara = 0, ganti = 0, w = 0, n = 0; const benar = [];
  while (t < 150 && P.s < sampai && !(J.info().tamat > .5)) {
    const o = SOAL.find(o => !o.selesai && P.s > o.s - 46 && P.s < o.s); if ((ganti -= dt) < 0) { ganti = .5 + Math.random() * 1.2; w = Math.random() * 2 - 1; }
    J.setir(cara === 'goyang' ? w : cara === 'diam' ? 0 : o ? LAJUR[cara === 'salah' ? (o.pilih.indexOf(o.benar) + 1) % 3 : o.pilih.indexOf(o.benar)] / 2.75 : Math.sin(P.s * .09) * .5);
    J.langkah(dt); t += dt; n++; kamera.updateMatrixWorld(); g.copy(kamera.position).sub(p); kamera.getWorldDirection(h); const l = Math.hypot(Q.vx, Q.vz);
    if (n > 40) { D.laju.push(Math.abs(l - lv)); D.putar.push(Math.abs(Q.va - la)); D.geser.push(g.distanceTo(gl)); D.pandang.push(h.angleTo(v)); const q = new V(Q.x, Q.y + .7, Q.z).project(kamera); D.layar.push(Math.max(Math.abs(q.x), Math.abs(q.y))); } gl.copy(g); p.copy(kamera.position); v.copy(h); lv = l; la = Q.va; if (Q.terbang) udara += dt; if (l < .5 && t > 2) { diam += dt; maksDiam = Math.max(maksDiam, diam); } else diam = 0; if (!isFinite(Q.x + Q.y + kamera.position.y)) return 'NaN di ' + t.toFixed(1);
  }
  const r = (a, k = 4) => { a.sort((x, y) => x - y); return `95% ${a[Math.floor(a.length * .95)].toFixed(k)} puncak ${a.at(-1).toFixed(k)}`; };
  return { cara, waktu: t.toFixed(1), ...J.info(), udara: udara.toFixed(1), diam: maksDiam.toFixed(1), ...Object.fromEntries(Object.entries(D).map(([k, a]) => [k, r(a)])) };
};

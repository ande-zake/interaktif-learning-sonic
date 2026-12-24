// Rintangan khas kota: Jembatan Ampera, susunan batu Nias, ondel-ondel, palang jalan, pintu feri, keluarga gajah, penyu, perahu jalur, pintu Lawang Sewu, dan titian apung.
// Setiap rintangan mengembalikan tempat berhenti (henti), tempat lewat, dan gerak saat jawaban meleset atau pas.
import * as THREE from 'three';
import { V, S, tenang } from './arena3d.js';
import { nada, hembus } from './suara3d.js';
import { kawanan, lembarDek, tali, KOTAK, TALI, ombak, buatTitian } from './khas3d.js';
import { buatGajah, buatPenyu, buatJalur, gabung } from './makhluk3d.js';

const { sin, cos, abs, min, max, PI, exp } = Math;

// Tanjakan batu: naik perlahan lalu berakhir tegak, jadi truk melompat di ujungnya.
export const TANJAK = 1.55, tanjakBatu = (x, c) => { const t = (x - c + 2.6) / 4; return t <= 0 || t >= 1.09 ? 0 : t > 1 ? TANJAK * (1 - (t - 1) / .09) : TANJAK * t * t * (1.5 - .5 * t); };

// Ondel-ondel setinggi kira-kira 3 satuan.
export function buatOndel(scene, warna, putih) {
  const g = new THREE.Group(), T = (geo, w, p, s = [1, 1, 1], r = .6) => { const m = new THREE.Mesh(geo, S(w, r)); m.position.set(...p); m.scale.set(...s); m.castShadow = m.receiveShadow = true; g.add(m); return m; }, bola = new THREE.SphereGeometry(1, 22, 16);
  T(new THREE.LatheGeometry([[0, 0], [.82, 0], [.86, .1], [.74, .9], [.62, 1.5], [.4, 1.86], [0, 1.95]].map(([r, y]) => new THREE.Vector2(r, y)), 32), warna, [0, 0, 0]);
  for (const y of [.32, .72, 1.12]) T(new THREE.TorusGeometry(.8 - y * .13, .045, 8, 36).rotateX(PI / 2), 0xfffaf0, [0, y, 0]); T(new THREE.BoxGeometry(.05, 1.2, .5), 0xffd23f, [-.68, .95, 0]).rotation.z = -.14;
  T(bola, putih ? 0xfff1e0 : 0xdc4a3c, [0, 2.35, 0], [.5, .56, .5]); for (const z of [-.2, .2]) { T(bola, 0xffffff, [-.4, 2.45, z], [.12, .15, .13]); T(bola, 0x2b2350, [-.5, 2.44, z], [.05, .08, .07]); T(bola, 0xd9a066, [0, 2.35, z * 2.5], [.1, .16, .08]); }
  const mulut = T(new THREE.TorusGeometry(.17, .045, 8, 20, PI), putih ? 0xd8283c : 0x2b2350, [-.45, 2.24, 0]); mulut.rotation.set(0, PI / 2, PI); if (!putih) for (const s of [-1, 1]) T(bola, 0x2b2350, [-.47, 2.3, s * .12], [.05, .045, .15]);
  T(new THREE.CylinderGeometry(.42, .5, .3, 24), 0xf3b71d, [0, 2.82, 0], [1, 1, 1], .35); T(bola, 0xf3b71d, [0, 2.96, 0], [.4, .3, .4], .35);
  // Kembang kelapa: lidi berwarna yang mekar ke segala arah.
  const lidi = [], W = [0xe83e52, 0xffd23f, 0x46a552, 0x2f86d8, 0xff8ab8]; for (let i = 0; i < 34; i++) { const a = i * 2.4, m = .25 + (i % 5) * .22, d = V(sin(m) * cos(a), cos(m), sin(m) * sin(a)), a0 = V(0, 2.95, 0).addScaledVector(d, .25), b = V(0, 2.95, 0).addScaledVector(d, 1.05); lidi.push({ ...tali(a0, b, .035), w: W[i % 5] }); }
  kawanan(g, TALI, S(0xffffff, .6), lidi, false); scene.add(g); return g;
}

export function buatRintanganKhas({ scene, taruh, arena, dasar, JB, MUKA, nanti, LAJUR, efek, bulatKotak, apungY }) {
  const lembut = k => k * k * (3 - 2 * k);
  return {
    // Bagian tengah Ampera terangkat tinggi. Perahu bidar lewat di bawahnya sampai pendayungnya lengkap.
    ampera(x) {
      const [a, b] = JB.celah, xt = (a + b) / 2, merah = 0xd3242c, g = new THREE.Group(), batang = [], depan = [], kabel = [], kabelDepan = [], T = 10.5, bening = [S(0xffffff, .5), S(0xf3b71d, .4)]; let pudar = 1; scene.add(g); g.position.x = xt; g.add(lembarDek(dasar, a + .06, b - .06, xt));
      for (const m of [a - .55, b + .55]) { const d = dasar(m); for (const z of [-4.9, 4.9]) (z > 0 ? depan : batang).push({ p: [m, d + T / 2 - 1.6, z], s: [1, T + 3.2, .8], w: merah }, { p: [m, MUKA - .2, z], s: [1.7, 1.4, 1.5], w: 0xe0dccf }); for (const y of [5.2, 7.2, 9.2]) batang.push({ p: [m, d + y, 0], s: [.7, .5, 9.8], w: merah }); batang.push({ p: [m, d + T + .1, 0], s: [1.3, .5, 11], w: 0xf3b71d }); }
      for (const z of [-4.9, 4.9]) { for (const [m, s] of [[a - .55, -1], [b + .55, 1]]) for (let i = 1; i < 4; i++) (z > 0 || s < 0 ? kabelDepan : kabel).push(tali(V(m, dasar(m) + T - .6, z), V(m + s * i * 3.4, dasar(m + s * i * 3.4) + .3, z), .05)); }
      kawanan(scene, KOTAK, S(0xffffff, .5), batang); kawanan(scene, TALI, S(0xf3b71d, .4), kabel, false); kawanan(scene, KOTAK, bening[0], depan); kawanan(scene, TALI, bening[1], kabelDepan, false);
      const pagar = []; for (const z of [-4.2, 4.2]) pagar.push({ p: [0, dasar(xt) + .55, z], s: [b - a - .2, .1, .1] }, { p: [0, dasar(xt) + .3, z], s: [b - a - .2, .1, .1] }); kawanan(g, KOTAK, S(merah, .5), pagar, false);
      const gantung = [-4.6, 4.6].flatMap(z => [a - .1, b + .1].map(q => { const m = new THREE.Mesh(TALI, S(0x3a3a44, .5)); scene.add(m); m.userData = { z, q }; return m; }));
      let y = 3.6, mau = 3.6, goyang = 0, sudah = false;
      return { henti: a - 1.7, lewat: b + 1.4, geser: 3.2, tegak: [.5, 8.6], lebar: 14.5, tinggi: 8.6, naik: () => y, pasang() { y = mau = 3.6; goyang = 0; sudah = false; }, salah() { goyang = 1; hembus(300, .5, .16, 120); }, benar() { mau = 0; hembus(260, 1.6, .14, 620, 'bandpass'); [330, 392, 494, 587].forEach((f, i) => nada(f, .25, i * .16)); }, selalu: true,
        maju(dt, t) { // Tiang depan menjadi bening selama soal supaya truk dan papan terlihat.
          pudar += ((mau && abs(arena.lihat.incar.x - a) < 7 ? .16 : 1) - pudar) * min(1, dt * 5); for (const q of bening) { q.transparent = pudar < .98; q.opacity = pudar; q.depthWrite = pudar > .5; }
          goyang = max(0, goyang - dt * 1.4); y += THREE.MathUtils.clamp((mau - y) * 5, -2.9, 2.9) * dt; if (mau === 0 && y < .03) { y = 0; if (!sudah) { sudah = true; arena.goncang(.45); nada(130, .3); } } g.position.y = y + (tenang ? 0 : (mau ? .06 * sin(t * 1.1) : 0) + sin(goyang * 24) * goyang * .12); gantung.forEach(m => { const { z, q } = m.userData, bawah = dasar(xt) + g.position.y, atas = dasar(q) + T - .3; m.position.set(q, (bawah + atas) / 2, z); m.scale.set(.05, max(.1, atas - bawah), .05); }); } };
    },
    // Susunan batu seperti di Nias. Lempeng yang kurang jatuh dari atas, lalu truk naik dan melompat.
    batu(x) {
      let daftar = [], kosong = 0; const bahan = [0x9a978f, 0xb1ada3, 0x8b8880].map(c => S(c, .92));
      return { henti: x - 4.9, lewat: x + 4.4, lebar: 12.8, tinggi: 7,
        pasang(s) { daftar.forEach(d => { scene.remove(d.m); d.m.geometry.dispose(); }); const n = s.total || 5, isi = s.total ? s.terpasang : 3; kosong = n - isi; let u = 0; daftar = Array.from({ length: n }, (_, i) => { const h = TANJAK / n, tengah = (i + .5) * h; while (u < 1 && TANJAK * u * u * (1.5 - .5 * u) < tengah) u += .004; const a = x - 2.6 + u * 4, b = x + 1.45, m = taruh(bulatKotak(b - a, h * .97, 7.2 - i * .06, min(.12, h * .4)), bahan[i % 3]); m.position.set((a + b) / 2, .04 + tengah, 0); return { m, y: .04 + tengah, dy: i < isi ? 0 : 99, v: 0, tunda: 0 }; }); },
        salah() { nada(120, .25); hembus(300, .3, .2, 100); arena.goncang(.2); }, benar() { daftar.filter(d => d.dy > 50).forEach((d, i) => { d.dy = 5 + i * 1.6; d.v = 0; }); },
        maju(dt) { for (const d of daftar) { if (d.dy > 0 && d.dy < 50) { d.v -= 17 * dt; d.dy += d.v * dt; if (d.dy <= 0) { d.dy = 0; arena.goncang(.3); nada(105 + 12 * daftar.indexOf(d), .2); hembus(420, .16, .24, 130); for (let i = 0; i < 5; i++) efek.asap(V(d.m.position.x - 1.4 + i * .7, d.y, 3.4), V(0, .4, .6), .4, 0xd6cbb4, .6, .3); } } d.m.position.y = d.y + d.dy; d.m.visible = d.dy < 50; } } };
    },
    // Dua ondel-ondel berdiri di tengah jalan. Setelah menemukan pasangannya, mereka menari ke pinggir.
    ondel(x) {
      const o = [[1.5, 0xe0454f, false], [-1.5, 0x2f9e6a, true]].map(([z, w, putih]) => ({ g: buatOndel(scene, w, putih), z })); let pergi = 0, goyang = 0;
      return { henti: x - 4.4, lewat: x + 3.2, geser: .6, lebar: 13.4, tinggi: 7, pasang() { pergi = goyang = 0; }, salah() { goyang = 1; nada(262, .15); nada(233, .2, .15); }, benar() { pergi = .01; [523, 587, 659, 587, 784].forEach((f, i) => nada(f, .18, i * .14)); }, selalu: true,
        maju(dt, t) { if (pergi) pergi = min(1, pergi + dt * .75); goyang = max(0, goyang - dt * 1.2); const k = pergi * pergi * (3 - 2 * pergi); o.forEach(({ g, z }, i) => { const tari = tenang ? 0 : 1; g.position.set(x + 1.2 + k * (i ? 2.6 : .4), .04 + tari * abs(sin(t * (pergi ? 5 : 2.2) + i)) * (pergi && pergi < 1 ? .3 : .06), z + (-5.7 - (i ? .6 : 0) - z) * k); g.rotation.set(tari * .07 * sin(t * 2.2 + i * 2), .55 + (pergi && pergi < 1 ? k * PI * 2 * tari : 0) + sin(goyang * 20) * goyang * .3, tari * .05 * sin(t * 1.7 + i)); }); } };
    },
    // Palang merah putih yang terangkat.
    palang(x) {
      const y0 = dasar(x), g = new THREE.Group(), w = [0xd8283c, 0xfffaf0]; scene.add(g); g.position.set(x, y0 + 1.15, -4.5); kawanan(g, KOTAK, S(0xffffff, .45), Array.from({ length: 9 }, (_, i) => ({ p: [0, 0, .5 + i], s: [.2, .3, 1], w: w[i % 2] }))); kawanan(g, TALI, S(0xfffaf0, .5), Array.from({ length: 8 }, (_, i) => ({ p: [0, -.42, 1 + i], s: [.03, .6, .03] })), false);
      kawanan(scene, KOTAK, S(0xffffff, .5), [{ p: [x, y0 + .7, -4.75], s: [.55, 1.7, .55], w: 0xf3b71d }, { p: [x, y0 + 1.62, -4.75], s: [.7, .16, .7], w: 0x2b2350 }, { p: [x, y0 + .5, 4.75], s: [.3, 1.2, .3], w: 0xf3b71d }]);
      let s = 0, mau = 0, goyang = 0;
      return { henti: x - 2.9, lewat: x + 2.6, geser: .4, lebar: 12.6, pasang() { s = mau = goyang = 0; }, salah() { goyang = 1; hembus(500, .25, .15, 200); }, benar() { mau = 1; hembus(500, .7, .1, 1100, 'bandpass'); }, maju(dt) { goyang = max(0, goyang - dt * 1.6); s += (mau - s) * (1 - exp(-dt * 3.4)); g.rotation.x = -s * 1.42 + sin(goyang * 26) * goyang * .06; } };
    },
    // Pintu haluan feri: tegak selama berlayar, lalu rebah menjadi jalan ke dermaga.
    feri(x) {
      const g = new THREE.Group(), d = [{ p: [2.2, 0, 0], s: [4.4, .1, 7.2], w: 0x2f7fb8 }], y0 = dasar(x); scene.add(g); g.position.set(x + .9, y0 + .06, 0); for (let i = 0; i < 7; i++) d.push({ p: [.4 + i * .6, .065, 0], s: [.08, .04, 6.8], w: 0xe9eef2 }); for (const z of [-3.45, 3.45]) for (let i = 0; i < 9; i++) d.push({ p: [.25 + i * .49, .07, z], s: [.49, .05, .28], w: i % 2 ? 0x2b2350 : 0xf3b71d }); kawanan(g, KOTAK, S(0xffffff, .5), d);
      let s = 1, mau = 1, goyang = 0, buk = false;
      return { henti: x - 3.4, lewat: x + 6, lebar: 13.2, tinggi: 7.2, pasang() { s = mau = 1; goyang = 0; buk = false; }, salah() { goyang = 1; nada(131, .4); }, benar() { mau = 0; nada(147, .9); nada(185, .9); hembus(240, 1.5, .16, 520, 'bandpass'); }, selalu: true,
        maju(dt) { goyang = max(0, goyang - dt * 1.4); s += THREE.MathUtils.clamp((mau - s) * 4, -.85, .85) * dt; if (!mau && s < .02 && !buk) { s = 0; buk = true; arena.goncang(.45); nada(98, .3); for (let i = 0; i < 6; i++) efek.asap(V(x + 5.2, y0 + .1, i - 2.5), V(.8, .5, 0), .5, 0xf2fbff, .8, .4); } g.rotation.z = s * 1.32 + (tenang ? 0 : sin(goyang * 24) * goyang * .05); } };
    },
    // Induk gajah dan dua anaknya menutup jalan. Setelah dibantu, mereka memberi jalan dan menyemburkan air.
    gajah(x) {
      const K = [[2.6, -.25, 1.42, 0x8d8f9c], [3, 2.35, .74, 0x9c9caa], [2.5, -3.1, .86, 0x969aa6]].map(([a, z, s, w], i) => ({ g: buatGajah(scene, s, w), a: x + a, z, s, i })); let pergi = 0, goyang = 0, semprot = 0;
      return { henti: x - 3.4, lewat: x + 5, geser: 1.5, lebar: 13.6, tinggi: 7.2, pasang() { pergi = goyang = 0; }, salah() { goyang = 1; nada(233, .2); nada(196, .3, .2); }, benar() { pergi = .01; [392, 523, 659, 784].forEach((f, i) => nada(f, .16 + i * .05, i * .07)); hembus(900, .7, .2, 2600, 'bandpass'); }, selalu: true,
        maju(dt, t) { goyang = max(0, goyang - dt); if (pergi) pergi += dt; K.forEach(k => { const u = lembut(min(1, max(0, (pergi - k.i * .12) / 1.75))), jalan = u > 0 && u < 1, putar = PI + (jalan || u === 1 ? .9 * min(1, u * 4) : 0) * (k.i === 1 ? -1.35 : -1); k.g.g.userData.y = .03; k.g.g.position.x = k.a + u * (k.i - 1) * 1.7 + (k.i === 1 ? u * 1.6 : 0); k.g.g.position.z = k.z + ((k.i === 1 ? -6.4 : k.i ? -8 : -7.6) - k.z) * u; k.g.g.rotation.y = u >= 1 ? PI + .75 : putar; k.g.g.rotation.z = tenang ? 0 : sin(goyang * 18) * goyang * .04; k.g.maju(dt, t + k.i, jalan ? 1.6 / k.s ** .5 : 0, u >= 1 || goyang > .3 ? 1 : 0); });
          if (pergi > 1.9 && pergi < 6 && (semprot += dt * 26) > 1) { semprot = 0; const p = K[0].g.ujung(); for (let i = 0; i < 2; i++) efek.gumpal(p, V(-1.4 + Math.random() * 1.6, 4.4 + Math.random() * 1.6, 3.2 + Math.random() * 1.8), ['#ffffff', '#bdeaff', '#7fd0f2'][i], .05 + Math.random() * .05); } } };
    },
    // Penyu besar tertidur di jalan, lalu berenang pergi.
    penyu(x) {
      const k = buatPenyu(scene, 2.15), y0 = dasar(x) + .72; let pergi = 0, goyang = 0;
      return { henti: x - 3.6, lewat: x + 4.4, geser: 1.2, lebar: 13.4, tinggi: 7, pasang() { pergi = goyang = 0; }, salah() { goyang = 1; nada(220, .3); }, benar() { pergi = .01; [523, 659, 784, 1047].forEach((f, i) => nada(f, .3, i * .1)); }, selalu: true,
        maju(dt, t) { if (pergi) pergi += dt; goyang = max(0, goyang - dt); const u = lembut(min(1, pergi / 2.2)), r = min(1, max(0, (pergi - 1.6) / 9)); k.g.visible = r < 1; k.g.position.set(x + 2.5 + u * 1.6 + r * 34, y0 + u * 3.9 + r * 1.5 + (tenang ? 0 : .05 * sin(t * 1.5)), -.25 - u * 3.9 - r * 3); k.g.rotation.set(tenang ? 0 : .06 * sin(t * 1.3) + sin(goyang * 20) * goyang * .07, PI * .82 * (1 - lembut(min(1, pergi / 1.5))) + .12, pergi ? .35 * sin(u * PI) : 0); k.maju(t, pergi ? 1.2 : .25, pergi ? 1.6 : .6);
          if (pergi && pergi < 2 && Math.random() < dt * 24) efek.asap(V(k.g.position.x + (Math.random() - .5) * 3, k.g.position.y, k.g.position.z + (Math.random() - .5) * 3), V(0, 1.6, 0), .2, 0xe6fbff, 1.2, .6); } };
    },
    // Perahu jalur melintang di sungai karena pendayungnya kurang. Setelah lengkap, perahunya ikut berlomba.
    jalur(x) {
      const k = buatJalur(scene, 8, 0xd8283c, 1); let pergi = 0, goyang = 0, laju = 0, px = x + 3.7, sampai = 999;
      return { henti: x - 3.6, lewat: x + 6, geser: 2, lebar: 14.6, tinggi: 7.4, batasi(b) { sampai = b; }, pasang(s) { k.set(Math.round((s.terpasang ?? 5) * 8 / (s.total || 8))); pergi = goyang = laju = 0; px = x + 3.7; }, salah() { goyang = 1; hembus(300, .4, .15, 120); }, benar() { const n = k.isi(); for (let i = 0; i < n; i++) nanti(.2 + i * .22, () => nada(392 + i * 55, .2)); pergi = .01; }, selalu: true,
        maju(dt, t, T) { if (pergi) pergi += dt; goyang = max(0, goyang - dt); const u = lembut(min(1, max(0, (pergi - .9) / 1.8))); if (pergi > 2.4) { const tuju = min(sampai, T[0].x + 4.6 + 1.6 * sin(t * .5)); laju += (THREE.MathUtils.clamp((tuju - px) * 1.3, 0, 13) - laju) * (1 - exp(-dt * 2.2)); px += laju * dt; }
          const z = -.1 - 6.9 * u; k.g.position.set(px, MUKA + .3 + ombak(px, z, t), z); k.g.rotation.set(tenang ? 0 : .03 * sin(t * 1.7) + sin(goyang * 18) * goyang * .1, -.72 * (1 - u), .02 * sin(t * 1.3)); k.maju(dt, t, pergi > .9 ? 1 : .15, pergi ? 1.35 : .8);
          if (laju > 3 && Math.random() < dt * 20) efek.asap(V(px - 3.4, MUKA + .1, z + (Math.random() - .5)), V(-.8, .3, 0), .4, 0xf2fdff, .8, .4); } };
    },
    // Lorong pintu besar. Setelah pintu pertama terbuka, pintu berikutnya membuka satu per satu di depan truk.
    lawang(x) {
      const N = 6, J = 4.6, b = new THREE.Shape(); b.moveTo(-3.95, 0); b.lineTo(-3.5, 0); b.lineTo(-3.5, 3); b.absellipse(0, 3, 3.5, 1.6, PI, 0, true); b.lineTo(3.5, 0); b.lineTo(5.1, 0); b.lineTo(5.1, 5.3); b.lineTo(-3.95, 5.3); b.closePath();
      const kusen = new THREE.ExtrudeGeometry(b, { depth: .5, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -.25).rotateY(PI / 2), gx = Array.from({ length: N }, (_, i) => x + i * J), d = []; kawanan(scene, kusen, S(0xf6efdf, .7), gx.map(p => ({ p: [p, dasar(p) - .05, 0] })));
      for (const p of gx) d.push({ p: [p, dasar(p) + 5.4, -.58], s: [.9, .22, 9.6], w: 0xc8654a }, { p: [p, dasar(p) + 5.68, -.58], s: [.6, .34, 9.2], w: 0xb5523c }, { p: [p, dasar(p) + 3.02, 0], s: [.34, .16, 7], w: 0x8a5230 }); kawanan(scene, KOTAK, S(0xffffff, .65), d);
      // Kaca warna-warni berbentuk kipas di atas pintu.
      const warnaKaca = [0xe83e52, 0xf3b71d, 0x2f9e6a, 0x1f7fd0];
      for (let k = 0; k < 7; k++) { const a = PI / 7 * k + .02, s = new THREE.CircleGeometry(1, 5, a, PI / 7 * .88).scale(3.4, 1.5, 1).rotateY(PI / 2); kawanan(scene, s, S(warnaKaca[k % 4], .2, { side: THREE.DoubleSide, emissive: warnaKaca[k % 4], emissiveIntensity: .25 }), gx.map(p => ({ p: [p, dasar(p) + 3.1, 0] })), false); }
      // Daun pintu: papan cokelat dengan panel, engselnya di tepi.
      const papan = []; const G = (w, h, dp, y, z, c) => papan.push([new THREE.BoxGeometry(dp, h, w).translate(0, y, z), c]); G(3.42, 2.94, .14, 1.5, 1.71, 0x7d4a26); for (const y of [.62, 1.55, 2.42]) for (const z of [.95, 2.45]) G(1.2, .7, .2, y, z, 0x9a6236); G(.12, .4, .3, 1.45, 3.2, 0xf3b71d);
      const daun = new THREE.InstancedMesh(gabung(papan), S(0xffffff, .6, { vertexColors: true, side: THREE.DoubleSide }), N * 2), o = new THREE.Object3D(), buka = Array(N).fill(0); daun.castShadow = daun.receiveShadow = true; daun.frustumCulled = false; scene.add(daun); let boleh = false, goyang = 0;
      return { henti: x - 3.4, lewat: x + J * (N - 1) + 2.5, geser: 2.8, tegak: [.4, 8], lebar: 14.4, tinggi: 7.6, pasang() { boleh = false; buka.fill(0); goyang = 0; }, salah() { goyang = 1; nada(147, .15); nada(147, .15, .2); }, benar() { boleh = true; hembus(300, .8, .16, 700, 'bandpass'); }, selalu: true,
        maju(dt, t, T) { goyang = max(0, goyang - dt * 1.5); gx.forEach((p, i) => { const mau = boleh && (i === 0 || T[0].x > p - 7.4); if (mau && !buka[i]) { nada([392, 440, 523, 587, 659, 784][i], .28); if (i) hembus(420, .25, .12, 160); } buka[i] = mau ? min(1, buka[i] + dt * (i ? 3.4 : 1.3)) : 0; const a = lembut(buka[i]) * 1.5 + (i ? 0 : sin(goyang * 30) * goyang * .03); for (const s of [0, 1]) { o.position.set(p, dasar(p), s ? 3.44 : -3.44); o.rotation.set(0, s ? PI - a : a, 0); o.scale.set(1, 1, 1); o.updateMatrix(); daun.setMatrixAt(i * 2 + s, o.matrix); } }); daun.instanceMatrix.needsUpdate = true; } };
    },
    // Titian apung terputus supaya perahu bisa lewat. Papannya kembali satu per satu.
    titian(x) {
      const L = 2.4, u = [1, 1, 1, 1]; let mau = 1, goyang = 0, lewat = 0; const bag = q => min(3, max(0, Math.floor((q - x + L) / (L / 2)))), t0 = buatTitian(scene, [[x - L, x + L]], apungY, [], q => { const k = lembut(u[bag(q)]); return k < .001 ? null : [0, 2.2 * sin(k * PI) - .28 * k, (bag(q) % 2 ? 1 : -1) * 9.4 * k]; });
      return { henti: x - 4.6, lewat: x + 4.4, lebar: 13.4, tinggi: 7.2, pasang() { mau = 1; u.fill(1); goyang = 0; lewat = 0; }, salah() { goyang = 1; hembus(300, .4, .16, 120); }, benar() { mau = 0; lewat = .01; }, buka: () => u[3], selalu: true,
        maju(dt) { goyang = max(0, goyang - dt); if (lewat) lewat += dt; u.forEach((k, i) => { if (!mau && lewat > .25 + i * .22) { const b = max(0, k - dt * 2.1); if (k > 0 && !b) { nada(262 + i * 65, .2); arena.goncang(.14); for (const z of [-3.6, 3.6]) efek.asap(V(x - L + (i + .5) * L / 2, MUKA + .2, z), V(0, .9, z * .2), .5, 0xf2fdff, .7, .45); } u[i] = b; } }); t0.maju(); } };
    }
  };
}

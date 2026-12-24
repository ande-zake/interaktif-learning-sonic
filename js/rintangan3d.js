// Rintangan khas kota: Jembatan Ampera, susunan batu Nias, ondel-ondel, dan palang jalan.
// Setiap rintangan mengembalikan tempat berhenti (henti), tempat lewat, dan gerak saat jawaban meleset atau pas.
import * as THREE from 'three';
import { V, S, tenang } from './arena3d.js';
import { nada, hembus } from './suara3d.js';
import { kawanan, lembarDek, tali, KOTAK, TALI, ombak } from './khas3d.js';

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

export function buatRintanganKhas({ scene, taruh, arena, dasar, JB, MUKA, nanti, LAJUR, efek, bulatKotak }) {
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
    }
  };
}

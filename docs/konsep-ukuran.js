// Ukuran Arena Raksasa: satu sumber untuk gambar 3D, fisika, dan denah di halaman rancangan.
const { PI, cos, abs, min, max, hypot } = Math;
export const A = {
  tengah: -9, batas: [32, 25], lama: [13.3, 8.8], halaman: [0, 4], setengah: 1.35, belakang: -21.6,
  naga: { x: -9.5, z: -12, s: 1.7, mulut: -6.9, leher: -17.4, lebar: 3.5, lorong: 2.2 },
  cincin: { x: [-.5, 3.7, 7.9], z: -11.5, y: 3.15, r: 1.62, bibir: [-8.5, -14.5], kaki: [-4, -19], tinggi: 1.6 },
  mobil: { x: 14.2, kaki: 3, bibir: -1, tinggi: 1.25, jarak: 1.12, n: 4 },
  cuci: { z: 9, lumpur: -16.6, sabun: -21.8, air: -27 },
  hiu: { x: -23, z: -5, s: 1.6 },
  lava: { z: -20, x: -21.9, kaki: [-28.4, -15.4], bibir: [-24.4, -19.4], tinggi: 1.35, gunung: [-22, -29.2] },
  jungkat: { x: 2, z: -28.2, L: 5.6, tinggi: 1.15 },
  boling: { x: 24, bola: -20.5, r: 1.05, pin: -26.6 },
  piano: { x: 24, awal: 1.6, baris: 6, jarak: 2.6, kolom: 2.4 },
  huruf: { x: 24, z: 10, l: 12.4, t: 10.6 }
};
export const landai = u => u <= 0 || u > 1 ? 0 : u ** 1.6;
export const zMobil = i => A.mobil.bibir - .95 - i * A.mobil.jarak;
export const GUNDUK = [[-10.6, 2.4, 2.2, 2.4, .9], [8.6, 8.6, 3, 2.2, .8]];
export const gundukan = (x, z) => { let h = 0; for (const [a, b, p, q, t] of GUNDUK) { const d = hypot((x - a) / p, (z - b) / q); if (d < 1) h += t * .5 * (1 + cos(PI * d)); } return h; };
// Landaian: s sumbu jalannya, c garis tengah, dari kaki sampai bibir.
const C = A.cincin, M = A.mobil, L = A.lava;
export const RAMPA = [...C.x.flatMap(x => [0, 1].map(i => ({ s: 'z', c: x, kaki: C.kaki[i], bibir: C.bibir[i], t: C.tinggi }))), { s: 'z', c: M.x, kaki: M.kaki, bibir: M.bibir, t: M.tinggi }, ...[0, 1].map(i => ({ s: 'x', c: L.z, kaki: L.kaki[i], bibir: L.bibir[i], t: L.tinggi }))];
export function tanah(x, z) { let h = gundukan(x, z); for (const r of RAMPA) { const [p, q] = r.s === 'z' ? [z, x] : [x, z]; if (abs(q - r.c) < A.setengah) { const u = (p - r.kaki) / (r.bibir - r.kaki); if (u >= 0 && u <= 1) h = max(h, r.t * landai(u)); } } return h; }
// Tempat truk melompat: di bibir landaian, menghadap `arah`, mendarat di `tuju`.
export const LOMPAT = [
  ...C.x.flatMap(x => [{ s: 'z', c: x, bibir: C.bibir[0], arah: -1, tuju: C.bibir[1] - .85, a: 1.02 }, { s: 'z', c: x, bibir: C.bibir[1], arah: 1, tuju: C.bibir[0] + .85, a: 1.02 }]),
  { s: 'x', c: L.z, bibir: L.bibir[0], arah: 1, tuju: L.bibir[1] + .8, a: 1.15 }, { s: 'x', c: L.z, bibir: L.bibir[1], arah: -1, tuju: L.bibir[0] - .8, a: 1.15 }, { s: 'z', c: M.x, bibir: M.bibir, arah: -1, mobil: 1 }];
export const JALAN = [
  [A.naga.x, 0, A.naga.x, A.belakang], [A.naga.x, A.belakang, M.x, A.belakang], [M.x, 8, M.x, A.jungkat.z], ...C.x.map(x => [x, 0, x, A.belakang]),
  [-11, A.cuci.z, -30, A.cuci.z], [-30, A.cuci.z, -30, 4], [-30, 4, A.hiu.x, 4], [A.hiu.x, 4, A.hiu.x, -14], [A.hiu.x, -14, -30, -14], [-30, -14, -30, L.z], [-30, L.z, A.naga.x, L.z], [-12.5, L.z, -12.5, A.jungkat.z], [-12.5, A.jungkat.z, M.x, A.jungkat.z],
  [M.x, 4.4, 24, 4.4], [24, 4.4, 24, -32], [M.x, -14.6, 24, -14.6]];
export const keJalan = (x, z) => { let d = 99; for (const [a, b, c, e] of JALAN) { const u = c - a, w = e - b, t = max(0, min(1, ((x - a) * u + (z - b) * w) / (u * u + w * w || 1))); d = min(d, hypot(x - a - u * t, z - b - w * t)); } return d; };

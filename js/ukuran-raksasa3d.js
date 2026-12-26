// Ukuran Arena Raksasa: satu sumber untuk gambar 3D, fisika, dinding, dan pencari jalan.
const { PI, cos, sin, abs, min, max, hypot, sign } = Math;
export const A = {
  tengah: -9, batas: [32, 25], halaman: [0, 4.2], yard: [13.3, 8.6], setengah: 1.35, belakang: -21.6,
  naga: { x: -9.5, z: -12, s: 1.7, mulut: -6.9, leher: -17.4, lebar: 3.5, lorong: 2.2 },
  cincin: { x: [-.5, 3.7, 7.9], z: -11.5, y: 3.15, r: 1.62, bibir: [-8.5, -14.5], kaki: [-4, -19], tinggi: 1.6 },
  mobil: { x: 14.2, kaki: 3, bibir: -1, tinggi: 1.25, jarak: 1.12 },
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
export function gundukan(x, z) { let h = 0; for (const [a, b, p, q, t] of GUNDUK) { const d = hypot((x - a) / p, (z - b) / q); if (d < 1) h += t * .5 * (1 + cos(PI * d)); } return h; }
// Landaian: s sumbu jalannya, c garis tengah, dari kaki sampai bibir.
const C = A.cincin, M = A.mobil, L = A.lava, W = A.setengah;
export const RAMPA = [...C.x.flatMap(x => [0, 1].map(i => ({ n: 'cincin', s: 'z', c: x, kaki: C.kaki[i], bibir: C.bibir[i], t: C.tinggi }))), { n: 'mobil', s: 'z', c: M.x, kaki: M.kaki, bibir: M.bibir, t: M.tinggi }, ...[0, 1].map(i => ({ n: 'lava', s: 'x', c: L.z, kaki: L.kaki[i], bibir: L.bibir[i], t: L.tinggi }))];
export function tanah(x, z) { let h = gundukan(x, z); if (z < 3.1) for (const r of RAMPA) { const lurus = r.s === 'z', q = lurus ? x : z; if (abs(q - r.c) < W) { const u = ((lurus ? z : x) - r.kaki) / (r.bibir - r.kaki); if (u >= 0 && u <= 1) h = max(h, r.t * landai(u)); } } return h; }
// Tempat truk melompat: di bibir landaian, menghadap `arah`, mendarat di `tuju`.
export const LOMPAT = [
  ...C.x.flatMap((x, i) => [{ n: 'cincin', i, s: 'z', c: x, bibir: C.bibir[0], arah: -1, tuju: C.bibir[1] - .85, a: 1.02 }, { n: 'cincin', i, s: 'z', c: x, bibir: C.bibir[1], arah: 1, tuju: C.bibir[0] + .85, a: 1.02 }]),
  { n: 'lava', s: 'x', c: L.z, bibir: L.bibir[0], arah: 1, tuju: L.bibir[1] + .8, a: 1.15 }, { n: 'lava', s: 'x', c: L.z, bibir: L.bibir[1], arah: -1, tuju: L.bibir[0] - .8, a: 1.15 }, { n: 'mobil', s: 'z', c: M.x, bibir: M.bibir, arah: -1 }];
export const JALAN = [
  [A.naga.x, 0, A.naga.x, A.belakang], [A.naga.x, A.belakang, M.x, A.belakang], [M.x, 8, M.x, A.jungkat.z], ...C.x.map(x => [x, 0, x, A.belakang]),
  [-11, A.cuci.z, -30, A.cuci.z], [-30, A.cuci.z, -30, 4], [-30, 4, A.hiu.x, 4], [A.hiu.x, 4, A.hiu.x, -14], [A.hiu.x, -14, -30, -14], [-30, -14, -30, L.z], [-30, L.z, A.naga.x, L.z], [-12.5, L.z, -12.5, A.jungkat.z], [-12.5, A.jungkat.z, M.x, A.jungkat.z],
  [M.x, 4.4, 24, 4.4], [24, 4.4, 24, -32], [M.x, -14.6, 24, -14.6]];
export function keJalan(x, z) { let d = 99; for (const [a, b, c, e] of JALAN) { const u = c - a, w = e - b, t = max(0, min(1, ((x - a) * u + (z - b) * w) / (u * u + w * w || 1))); d = min(d, hypot(x - a - u * t, z - b - w * t)); } return d; }

/* ---------- dinding ---------- */
// Lorong: bangunan yang bisa dilewati lurus di sepanjang sumbu s, dari a sampai b, tetapi tidak dari samping. dalam: ruang gerak tengah truk, luar: setengah lebar bangunan.
const N = A.naga, H = A.hiu, K = A.cuci, J = A.jungkat, B = A.boling, tinggiDi = (r, h) => r.kaki + (r.bibir - r.kaki) * (h / r.t) ** (1 / 1.6);
export const LORONG = [
  { s: 'z', c: N.x, a: N.leher, b: N.mulut, dalam: N.lorong - .7, luar: N.lebar }, { s: 'z', c: H.x, a: H.z - 4.6, b: H.z + 4.6, dalam: 1.5, luar: 3.6 },
  { s: 'x', c: K.z, a: K.sabun - 1.8, b: K.sabun + 1.8, dalam: .8, luar: 2.4 }, { s: 'x', c: K.z, a: K.air - .9, b: K.air + .9, dalam: .8, luar: 2.6 },
  { s: 'x', c: J.z, a: J.x - J.L, b: J.x + J.L, dalam: .6, luar: 1.5 }, { s: 'z', c: B.x, a: -33.4, b: -16.6, dalam: 2.4, luar: 3.6 },
  ...RAMPA.map(r => { const m = tinggiDi(r, .3); return { s: r.s, c: r.c, a: min(m, r.bibir), b: max(m, r.bibir), dalam: .75, luar: W, bibir: r.bibir, arah: sign(r.bibir - r.kaki) }; })
];
// Cakar naga di kiri dan kanan mulutnya: [x, z, jari-jari].
const CAKAR = [-1, 1].flatMap(a => [-7.1, -8.9].map(z => [N.x + a * 4.5, z, 1]));
export const GUNUNG = [L.gunung[0], L.gunung[1], 6.4], KALI = [L.x - 2.1, L.x + 2.1, L.gunung[1] + 3, -14.2];
// Dorong truk keluar dari dinding. Mengembalikan true bila tersentuh.
export function tahanDinding(Q) {
  let kena = false; const [bx, bz] = A.batas, geser = (k, v, nilai) => { const d = nilai - Q[k]; if (abs(d) < 1e-4) return; Q[k] = nilai; if (Q[v] * d < 0) { Q[v] *= -.08; kena = true; } };
  if (abs(Q.x) > bx) geser('x', 'vx', bx * sign(Q.x)); if (abs(Q.z - A.tengah) > bz) geser('z', 'vz', A.tengah + bz * sign(Q.z - A.tengah));
  { const sx = abs(Q.x) - (bx - 3.65), dz = Q.z - A.tengah, sz = abs(dz) - (bz - 3.65), d = hypot(sx, sz); if (sx > 0 && sz > 0 && d > 3.65) { Q.x -= sign(Q.x) * sx * (1 - 3.65 / d); Q.z -= sign(dz) * sz * (1 - 3.65 / d); kena = true; } }
  if (Q.terbang) return kena;
  for (const r of LORONG) {
    const lurus = r.s === 'z', [k, v, q, w] = lurus ? ['z', 'vz', 'x', 'vx'] : ['x', 'vx', 'z', 'vz'], p = Q[k], d = Q[q] - r.c, e = abs(d);
    if (p > r.a - .6 && p < r.b + .6 && e < r.luar + .8 && e > r.dalam) { if (e < r.dalam + .8 && p > r.a && p < r.b) geser(q, w, r.c + sign(d) * r.dalam); else if (p < r.a || p > r.b) { if (e > r.dalam + .5) geser(k, v, p < r.a ? r.a - .6 : r.b + .6); } else geser(q, w, r.c + sign(d) * (r.luar + .8)); }
    // Ujung landaian yang tinggi tidak bisa dipanjat dari depannya.
    if (r.arah && e < r.luar + .4) { const m = (p - r.bibir) * r.arah; if (m > .45 && m < 1.25) geser(k, v, r.bibir + 1.25 * r.arah); }
  }
  for (const [gx, gz, r] of [GUNUNG, ...CAKAR.map(([x, z, r]) => [x, z, r + .55])]) { const dx = Q.x - gx, dz = Q.z - gz, d = hypot(dx, dz) || 1; if (d < r) { Q.x = gx + dx / d * r; Q.z = gz + dz / d * r; kena = true; } }
  { const [a, b, c, e] = KALI; if (Q.x > a && Q.x < b && Q.z > c && Q.z < e) { const pilih = [[Q.x - a, 'x', 'vx', a], [b - Q.x, 'x', 'vx', b], [e - Q.z, 'z', 'vz', e]].sort((p, q) => p[0] - q[0])[0]; geser(pilih[1], pilih[2], pilih[3]); } }
  return kena;
}

/* ---------- pencari jalan ---------- */
// Petak satu satuan. Semua bangunan dianggap tertutup: melewatinya adalah atraksi, bukan jalan pintas.
const X0 = -31, Z0 = -33, NX = 63, NZ = 49, RUANG = .95;
export function tertutup(x, z, r = RUANG, jari = false) {
  if (abs(x) > A.batas[0] - .4 || abs(z - A.tengah) > A.batas[1] - .4) return true; if (hypot(x - GUNUNG[0], z - GUNUNG[1]) < GUNUNG[2] + .3 || [...CAKAR, [K.air, K.z - 3.9, .1], [K.air, K.z + 3.9, .1]].some(([a, b, c]) => hypot(x - a, z - b) < c + r)) return true; if (x > KALI[0] - .3 && x < KALI[1] + .3 && z > KALI[2] && z < KALI[3] + .3) return true;
  for (const l of LORONG) { const [p, q] = l.s === 'z' ? [z, x] : [x, z]; if (p > l.a - r - (jari && l.arah < 0 ? .4 : 0) && p < l.b + r + (!l.arah ? 0 : jari && l.arah > 0 ? .4 : .5) && abs(q - l.c) < l.luar + r) return true; } return !jari && (x > C.x[0] - 1.8 && x < C.x[2] + 1.8 && z > -15 && z < -8 || x > M.x - 1.5 && x < M.x + 1.5 && z < 0 && z > -12 || abs(x - A.piano.x) < 4 && z < 3 && z > -13.2 || abs(x - A.huruf.x) < 6 && abs(z - A.huruf.z) < 5);
}
// Celah di bawah lingkaran api, diapit punggung landaian di depan dan belakang: jalan keluarnya hanya lewat samping.
export const diCelah = (x, z, l = 0) => x > C.x[0] - 2.2 - l && x < C.x[2] + 2.2 + l && z > C.bibir[1] - .3 && z < C.bibir[0] + .3;
const PETAK = new Uint8Array(NX * NZ), BIAYA = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i, z = Z0 + j; PETAK[j * NX + i] = tertutup(x, z) ? 1 : 0; BIAYA[j * NX + i] = keJalan(x, z) < 1.6 ? 1 : 1.35; }
const bebasDi = (x, z) => { let b = null, s = 1e9; const i0 = Math.round(x - X0), j0 = Math.round(z - Z0); for (let r = 0; r < 9 && !b; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= NX || j >= NZ || PETAK[j * NX + i]) continue; const d = hypot(X0 + i - x, Z0 + j - z); if (d < s) { s = d; b = [i, j]; } } return b; };
// Lapangan huruf dan jalan piano tidak dilintasi sebagai jalan pintas, tetapi di dalamnya truk bebas bergerak.
const LAPANG = [[A.huruf.x, A.huruf.z, A.huruf.l / 2 + .6, A.huruf.t / 2 + .8], [A.piano.x, -5, 4.2, 8.4]], serumah = (x0, z0, x1, z1) => LAPANG.some(([x, z, l, t]) => [[x0, z0], [x1, z1]].every(([a, b]) => abs(a - x) < l && abs(b - z) < t));
// Titik lapang terdekat, supaya ketukan di atas bangunan tidak membuat truk mendorong dinding.
export const lapangTerdekat = (x, z) => { if (LAPANG.some(([a, b, l, t]) => abs(x - a) < l && abs(z - b) < t) || !tertutup(x, z, .8)) return [x, z]; const b = bebasDi(x, z); return b ? [X0 + b[0], Z0 + b[1]] : [x, z]; };
export const lapang = (x0, z0, x1, z1) => { const n = Math.ceil(hypot(x1 - x0, z1 - z0) / .5); for (let i = 1; i < n; i++) if (tertutup(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, .8)) return false; return true; };
// Untuk jari: seberapa jauh truk bisa lurus ke titik itu. Mengembalikan [sampai?, x, z] dengan titik lapang terakhir di garisnya. Boleh melintasi lapangan huruf, jalan piano, deretan mobil, dan bawah lingkaran api.
export function garisJari(x0, z0, x1, z1) {
  const d = hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .4); let keluar = !tertutup(x0, z0, .8, true), x = x0, z = z0;
  for (let i = 1; i <= n; i++) { const a = x0 + (x1 - x0) * i / n, b = z0 + (z1 - z0) * i / n; if (tertutup(a, b, .8, true)) { if (keluar || d * i / n > 1.8) return [false, x, z]; } else { keluar = true; x = a; z = b; } } return [true, x1, z1];
}
// Mulut tiap jalur atraksi: [tempat, nomor, x, z, arah x, arah z, panjang ancang-ancang, setengah lebar]. Jari yang menunjuk ke dalam jalur membuat truk meluncur sampai ujung.
export const MULUT = [...C.x.flatMap((x, i) => [['cincin', i, x, 1.4, 0, -1, 4.4, 1.5], ['cincin', i, x, -21.9, 0, 1, 2.6, 1.3]]), ['naga', 0, A.naga.x, 1, 0, -1, 5.6, 1.5], ['mobil', 0, M.x, 6.6, 0, -1, 3, 1.1], ['hiu', 0, A.hiu.x, 3.4, 0, -1, 2.6, 1.5], ['cuci', 0, -12.6, A.cuci.z, -1, 0, 2, 1.5], ['lava', 0, -12.4, L.z, -1, 0, 2, 1.4], ['lava', 0, -30.4, L.z, 1, 0, 1.6, 1.2], ['jungkat', 0, A.jungkat.x + A.jungkat.L + 3.4, A.jungkat.z, -1, 0, 2, 1.3], ['boling', 0, A.boling.x, -13.6, 0, -1, 1.6, 1.8]];
// Jalur yang ditunjuk jari, bila truk ada di depannya. Truk yang sudah telanjur di kaki landaian juga siap: atraksinya mengambil ancang-ancang sendiri. Mengembalikan { m: mulut, siap: truk sudah lurus di jalurnya, x, z: titik berikutnya untuk masuk ke jalur }.
export function jalurDi(x, z, jx, jz, a) {
  let b = null, dekat = 1.5; for (const m of MULUT) { const [, , mx, mz, ux, uz, p, l] = m, s = (x - mx) * ux + (z - mz) * uz, w = abs((x - mx) * uz - (z - mz) * ux), t = (jx - mx) * ux + (jz - mz) * uz, k = abs((jx - mx) * uz - (jz - mz) * ux); if (k > dekat || t < p + .4 || t > p + 20 || s < -7 || s > p + 2 || w > (s > p && m[0] !== 'cincin' ? l : 6)) continue; dekat = k; const n = max(-1, min(p, s + 2)); b = { m, siap: s > p || s > -1.6 && w < l && cos(a) * ux - sin(a) * uz > .6, x: mx + ux * n, z: mz + uz * n }; }
  return b;
}
// Truk di dalam lorong atau di atas landaian keluar lewat ujungnya dulu, sebab sisinya berdinding.
export function keluarLorong(x, z, tx, tz) {
  for (const r of LORONG) { const lurus = r.s === 'z', p = lurus ? z : x, q = lurus ? x : z, t = lurus ? tz : tx; if (p < r.a - .5 || p > r.b + .5 || abs(q - r.c) > r.dalam + .3 || r.arah && (p - r.bibir) * r.arah > .4) continue; if (abs((lurus ? tx : tz) - r.c) < r.dalam && t > r.a && t < r.b) return null;
    const ujung = r.arah ? (r.arah > 0 ? r.a : r.b) : r.c === B.x ? r.b : t < (r.a + r.b) / 2 ? r.a : r.b, k = ujung + (ujung === r.a ? -1.9 : 1.9); return lurus ? [r.c, k] : [k, r.c]; }
  return null;
}
// A* lalu diluruskan. Mengembalikan daftar titik [x, z], titik terakhir adalah tujuan.
export function cariJalan(x0, z0, x1, z1) {
  const pintu = keluarLorong(x0, z0, x1, z1); if (pintu) return [pintu, ...cariJalan(...pintu, x1, z1)];
  if (serumah(x0, z0, x1, z1) || lapang(x0, z0, x1, z1)) return [[x1, z1]]; const a = bebasDi(x0, z0), b = bebasDi(x1, z1); if (!a || !b) return [[x1, z1]];
  const S = a[1] * NX + a[0], T = b[1] * NX + b[0], g = new Float32Array(NX * NZ).fill(1e9), dari = new Int32Array(NX * NZ).fill(-1), buka = [[0, S]], tutup = new Uint8Array(NX * NZ); g[S] = 0;
  while (buka.length) {
    let k = 0; for (let i = 1; i < buka.length; i++) if (buka[i][0] < buka[k][0]) k = i; const n = buka.splice(k, 1)[0][1]; if (n === T) break; if (tutup[n]) continue; tutup[n] = 1; const i = n % NX, j = (n - i) / NX;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const u = i + di, w = j + dj; if (!di && !dj || u < 0 || w < 0 || u >= NX || w >= NZ) continue; const m = w * NX + u; if (PETAK[m] || tutup[m] || di && dj && (PETAK[j * NX + u] || PETAK[w * NX + i])) continue; const c = g[n] + hypot(di, dj) * BIAYA[m]; if (c < g[m]) { g[m] = c; dari[m] = n; buka.push([c + hypot(u - b[0], w - b[1]), m]); } }
  }
  if (dari[T] < 0 && T !== S) return [[x1, z1]]; const P = []; for (let n = T; n >= 0; n = dari[n]) P.push([X0 + n % NX, Z0 + (n - n % NX) / NX]); P.reverse(); P.push([x1, z1]);
  const H2 = []; let k = -1, x = x0, z = z0; while (k < P.length - 1) { let j = min(P.length - 1, k + 14); while (j > k + 1 && !lapang(x, z, ...P[j])) j--; H2.push(P[j]); [x, z] = P[j]; k = j; } return H2;
}

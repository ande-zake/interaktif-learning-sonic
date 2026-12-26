// Bentuk jalan "Turun ke Pantai": garis tengah, tinggi, dan permukaan di setiap titik.
// Urutannya: garasi di bukit, kampung, pantai, dasar laut, pulau, lalu garasi lagi.
import * as THREE from 'three';
import { derau2 } from './medan3d.js';
const { PI, sin, cos, abs, min, max, hypot, atan2, floor } = Math, mulus = THREE.MathUtils.smoothstep;

const T = [[0, 14], [0, 0], [0, -30], [10, -62], [34, -86], [44, -118], [30, -150], [6, -172], [-6, -204], [6, -238], [34, -262], [48, -296], [40, -332], [30, -366], [30, -400], [30, -440], [34, -480], [20, -516], [2, -548], [6, -586], [28, -616], [40, -650], [34, -688], [26, -724], [26, -752]].map(([x, z]) => new THREE.Vector3(x, 0, z));
const kurva = new THREE.CatmullRomCurve3(T, false, 'centripetal'), titik = kurva.getSpacedPoints(Math.round(kurva.getLength()));
export const L = titik.length - 1, LEBAR = 3.5, AWAL = 8.6, AKHIR = L - 6.5, GARASI = 13; // GARASI: panjang bangunan garasi di kedua ujung
export const X = titik.map(p => p.x), Z = titik.map(p => p.z);
// PANTAI: tempat jalan bertemu air. NAGA: gua naga laut. Permukaan laut di y = MUKA.
export const PANTAI = Z.findIndex(z => z <= -440), NAGA = PANTAI + 170, ASPAL = PANTAI + 252, MUKA = -.35;
// Seperti jalan kota di bukit: turunan panjang, diselingi bagian yang mendatar.
const tinggiS = s => { const u = min(1, max(0, (s - 20) / (PANTAI - 90))), turun = 34 * (1 - u) + 1.1, lembut = mulus(s, 16, 50) * (1 - mulus(s, PANTAI - 120, PANTAI - 60)), laut = mulus(s, PANTAI - 8, PANTAI + 52), naik = mulus(s, PANTAI + 172, PANTAI + 246); return turun + 1.25 * sin(s * 2 * PI / 58) * lembut - 7.7 * laut + .35 * sin(s * 2 * PI / 41) * laut * (1 - naik) + 8.8 * naik + 1.8 * mulus(s, PANTAI + 250, L - 24); };
export const Y = titik.map((_, i) => tinggiS(i));
for (let k = 0; k < 6; k++) for (let i = 1; i < L; i++) Y[i] = (Y[i - 1] + 2 * Y[i] + Y[i + 1]) / 4;
const lipat = (A, s) => { s = max(0, min(L - .001, s)); const i = floor(s), f = s - i; return A[i] + (A[i + 1] - A[i]) * f; };
export const TX = X.map((_, i) => { const a = max(0, i - 1), b = min(L, i + 1); return (X[b] - X[a]) / hypot(X[b] - X[a], Z[b] - Z[a]); }), TZ = X.map((_, i) => { const a = max(0, i - 1), b = min(L, i + 1); return (Z[b] - Z[a]) / hypot(X[b] - X[a], Z[b] - Z[a]); });
// Titik di jalan: s jarak tempuh, d ke kanan (+) atau kiri (-) dari garis tengah.
export const di = (s, d = 0) => { const tx = lipat(TX, s), tz = lipat(TZ, s); return { x: lipat(X, s) - tz * d, z: lipat(Z, s) + tx * d, y: lipat(Y, s), a: atan2(-tz, tx), tx, tz }; };

// Petak pencari: titik jalan terdekat untuk setiap petak, supaya tinggi tanah bisa dihitung ribuan kali tiap bingkai.
const U = 2, X0 = -70, Z0 = -800, NX = 100, NZ = 430, DEKAT = new Int16Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * U, z = Z0 + j * U; let b = 0, q = 1e9; for (let k = 0; k <= L; k += 2) { const e = (X[k] - x) ** 2 + (Z[k] - z) ** 2; if (e < q) { q = e; b = k; } } DEKAT[j * NX + i] = b; }
const hasil = { s: 0, d: 0 };
export function proyeksi(x, z) {
  const i = max(0, min(NX - 1, Math.round((x - X0) / U))), j = max(0, min(NZ - 1, Math.round((z - Z0) / U))), k0 = DEKAT[j * NX + i]; let q = 1e9;
  for (let k = max(0, k0 - 4); k < min(L, k0 + 4); k++) { const ax = X[k], az = Z[k], bx = X[k + 1] - ax, bz = Z[k + 1] - az, u = max(0, min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))), dx = x - ax - bx * u, dz = z - az - bz * u, e = dx * dx + dz * dz; if (e < q) { q = e; hasil.s = k + u; hasil.d = Math.sqrt(e) * (bx * dz - bz * dx > 0 ? 1 : -1); } }
  return hasil;
}
// Landaian lompat: [s bibir, d, setengah lebar, panjang, tinggi].
export const LANDAI = [[78, 0, 1.7, 5.5, .95], [214, 0, 1.7, 5.5, .95], [330, 0, 1.7, 5.5, .95]];
export function landaian(s, d) { for (const [b, c, w, p, t] of LANDAI) { const u = (s - b + p) / p; if (u > 0 && u <= 1 && abs(d - c) < w) return t * u ** 1.5; } return 0; }
// Di darat, sisi kiri menanjak ke bukit dan sisi kanan turun ke lembah, sehingga laut terlihat dari jauh. Di laut, kedua sisinya menjadi terumbu.
export function tanahSD(s, d, x, z) {
  const jalan = lipat(Y, s), a = abs(d), pantai = mulus(s, PANTAI - 78, PANTAI - 40); if (a < LEBAR) return jalan + landaian(s, d);
  const trotoar = .13 * (1 - pantai) * mulus(a, LEBAR, LEBAR + .16), jauh = mulus(a, 9.5, 30), derau = (derau2(x * .07 + 40, z * .07 + 90) - .5) * 5 * jauh + (derau2(x * .3 + 9, z * .3 + 70) - .5) * .5 * mulus(a, 6, 12), dekat = jalan + trotoar;
  let y; if (pantai >= 1) {
    const laut = mulus(s, PANTAI - 6, PANTAI + 30) * (1 - mulus(s, PANTAI + 205, PANTAI + 235)), pulau = mulus(s, PANTAI + 222, PANTAI + 262); y = dekat + derau * .15 - .02 * max(0, a - 8);
    if (laut > 0) y = min(y + laut * (4.5 * mulus(a, 9, 32) + (derau2(x * .13 + 5, z * .13 + 31) - .4) * 2.4 * mulus(a, 5.5, 13)), max(dekat, MUKA - .9)); if (pulau > 0) y += pulau * (d < 0 ? 9 * mulus(a, 13, 42) + derau * .5 : -8 * mulus(a, 15, 40));
  } else { const darat = dekat + derau + (d < 0 ? 11 * jauh * jauh : -min(jalan + 4, 15) * mulus(a, 12, 44)); y = darat * (1 - pantai) + pantai * (dekat + derau * .15 - .02 * max(0, a - 8)); }
  return a < 6 ? dekat + (y - dekat) * mulus(a, 5, 6) : y;
}
export const tanah = (x, z) => { const p = proyeksi(x, z); return tanahSD(p.s, p.d, x, z); };
export { lipat, mulus };

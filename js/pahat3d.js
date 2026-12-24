// Memahat bentuk hidup: beberapa bentuk dasar dilebur menjadi satu kulit tanpa garis sambungan.
// Setiap bentuk adalah fungsi jarak f(x, y, z): negatif di dalam, positif di luar. Bentuk selalu simetris kiri-kanan.
import * as THREE from 'three';

const { abs, min, max, sqrt, hypot, ceil } = Math;
export const lebur = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
export const kikis = (a, b, k) => -lebur(-a, b, k); // a dikurangi b, tepinya membulat
export const telur = (cx, cy, cz, a, b, c) => (x, y, z) => {
  const X = (x - cx) / a, Y = (y - cy) / b, Z = (z - cz) / c, p = hypot(X, Y, Z);
  return p < 1e-6 ? -min(a, b, c) : p * (p - 1) / hypot(X / a, Y / b, Z / c);
};
export const balok = (cx, cy, cz, a, b, c, r) => (x, y, z) => {
  const X = abs(x - cx) - a + r, Y = abs(y - cy) - b + r, Z = abs(z - cz) - c + r;
  return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r;
};
// Batang dari p ke q dengan jari-jari yang berubah dari r ke s.
export const batang = (p, q, r, s = r) => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return (x, y, z) => { const X = x - p[0], Y = y - p[1], Z = z - p[2], t = min(1, max(0, (X * d[0] + Y * d[1] + Z * d[2]) / L)); return hypot(X - d[0] * t, Y - d[1] * t, Z - d[2] * t) - r - (s - r) * t; };
};
// daftar: [bentuk, kelembutan sambungan, 1 bila mengikis]
export const adonan = daftar => (x, y, z) => { const w = abs(z); let d = daftar[0][0](x, y, w); for (let i = 1; i < daftar.length; i++) { const [f, k, kurang] = daftar[i]; d = kurang ? kikis(d, f(x, y, w), k) : lebur(d, f(x, y, w), k); } return d; };

const E = .008;
export function arahKulit(f, x, y, z, o = new THREE.Vector3()) { return o.set(f(x + E, y, z) - f(x - E, y, z), f(x, y + E, z) - f(x, y - E, z), f(x, y, z + E) - f(x, y, z - E)); }
// Titik di kulit, dicari dari luar ke dalam sepanjang satu arah.
export function tempel(f, dari, arah) {
  const p = dari.clone(), d = arah.clone().normalize();
  for (let i = 0; i < 90; i++) { const j = f(p.x, p.y, p.z); if (j < .0008) break; p.addScaledVector(d, max(j * .7, .0006)); }
  return p;
}

// Jaring permukaan (surface nets). Setiap titik digeser tepat ke kulit dan cahayanya dihitung dari bentuk aslinya.
export function pahat(f, a, b, h) {
  const nx = ceil((b[0] - a[0]) / h) + 1, ny = ceil((b[1] - a[1]) / h) + 1, m = ceil(b[2] / h), nz = 2 * m + 1, sx = 1, sy = nx, sz = nx * ny;
  const F = new Float32Array(sz * nz), sel = new Int32Array(sz * nz).fill(-1), pos = [], nor = [], idx = [], g = new THREE.Vector3();
  for (let k = m; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[(2 * m - k) * sz + j * sy + i] = F[k * sz + j * sy + i] = f(a[0] + i * h, a[1] + j * h, (k - m) * h);
  const pojok = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], sisi = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const n = k * sz + j * sy + i; let isi = 0; for (let c = 0; c < 8; c++) if (F[n + pojok[c]] < 0) isi++;
    if (!isi || isi === 8) continue;
    let x = 0, y = 0, z = 0, s = 0;
    for (const [p, q] of sisi) { const u = F[n + pojok[p]], v = F[n + pojok[q]]; if (u < 0 === v < 0) continue; const t = u / (u - v), w = q - p; x += (p & 1) + (w === 1 ? t : 0); y += (p >> 1 & 1) + (w === 2 ? t : 0); z += (p >> 2) + (w === 4 ? t : 0); s++; }
    x = a[0] + (i + x / s) * h; y = a[1] + (j + y / s) * h; z = (k - m + z / s) * h;
    for (let l = 0; l < 2; l++) { arahKulit(f, x, y, z, g); const e = f(x, y, z) * 2 * E / max(g.lengthSq(), 1e-9); x -= g.x * e; y -= g.y * e; z -= g.z * e; }
    arahKulit(f, x, y, z, g).normalize(); sel[n] = pos.length / 3; pos.push(x, y, z); nor.push(g.x, g.y, g.z);
  }
  const muka = (balik, p, q, r, t) => { if (p < 0 || q < 0 || r < 0 || t < 0) return; if (balik) idx.push(p, r, q, q, r, t); else idx.push(p, q, r, q, t, r); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const n = k * sz + j * sy + i, u = F[n] < 0;
    if (u !== F[n + sx] < 0) muka(!u, sel[n - sy - sz], sel[n - sz], sel[n - sy], sel[n]);
    if (u !== F[n + sy] < 0) muka(u, sel[n - sx - sz], sel[n - sz], sel[n - sx], sel[n]);
    if (u !== F[n + sz] < 0) muka(!u, sel[n - sx - sy], sel[n - sy], sel[n - sx], sel[n]);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx);
  return o;
}

// Satukan benda diam yang bahannya sama supaya kartu grafis bekerja lebih ringan.
export function ringkas(grup) {
  for (const anak of [...grup.children]) if (anak.isGroup) ringkas(anak);
  const kelompok = new Map();
  for (const o of grup.children) {
    if (!o.isMesh || o.isInstancedMesh || o.children.length || o.userData.sendiri || !o.geometry.index) continue;
    const k = [o.material.uuid, o.castShadow, o.renderOrder, 'color' in o.geometry.attributes].join(); kelompok.has(k) ? kelompok.get(k).push(o) : kelompok.set(k, [o]);
  }
  for (const d of kelompok.values()) {
    if (d.length < 2) continue;
    const g = new THREE.BufferGeometry(), idx = []; let mulai = 0;
    const nama = ['position', 'normal', ...('color' in d[0].geometry.attributes ? ['color'] : [])], isi = nama.map(() => []);
    for (const o of d) {
      o.updateMatrix(); const s = o.geometry.clone().applyMatrix4(o.matrix);
      nama.forEach((n, i) => { for (const v of s.attributes[n].array) isi[i].push(v); });
      for (const v of s.index.array) idx.push(v + mulai); mulai += s.attributes.position.count; grup.remove(o);
    }
    nama.forEach((n, i) => g.setAttribute(n, new THREE.Float32BufferAttribute(isi[i], 3))); g.setIndex(idx);
    const m = new THREE.Mesh(g, d[0].material); m.castShadow = d[0].castShadow; m.receiveShadow = true; m.renderOrder = d[0].renderOrder; grup.add(m);
  }
}

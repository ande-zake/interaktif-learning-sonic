// Jalur melengkung untuk trek mainan: rangkaian kepingan menjadi satu putaran tertutup, lengkap dengan arah atas di setiap titik.
// Truk mengikuti jarak tempuh di sepanjang jalur, jadi boleh menanjak tegak dan terbalik di dalam loop.
import * as THREE from 'three';

const { PI, sin, cos, min, max, abs, floor, hypot } = Math, halus = THREE.MathUtils.smoothstep, V = (x, y, z) => new THREE.Vector3(x, y, z), DS = .1;
// Kepingan. L panjang, R jari-jari, a sudut (derajat, positif ke kiri), h naik, miring kemiringan belokan (radian), w geser samping supaya loop tidak bertabrakan.
// { j: 'lurus', L, h } { j: 'dorong', L } { j: 'belok', R, a, miring, h } { j: 'loop', R, w } { j: 'bukit', L, h }
function rangkai(keping) {
  const titik = [], dorong = [], loop = [], isi = []; let x = 0, z = 0, dasar = 0, yaw = 0; const catat = (px, py, pz, atas) => titik.push({ p: V(px, py, pz), atas });
  for (const k of keping) {
    const s0 = titik.length;
    if (k.j === 'loop') {
      // Kelengkungan kecil di kaki dan besar di puncak, jadi bentuknya seperti tetes air dan masuknya tidak menyentak.
      const n = floor(2 * PI * k.R * 1.16 / DS), l = 2 * PI * k.R * 1.16 / n; let maju = 0, y = 0;
      for (let i = 0; i < n; i++) { const u = (i + .5) / n, sudut = 2 * PI * u - .5 * sin(2 * PI * u); maju += cos(sudut) * l; y += sin(sudut) * l; const g = k.w * halus(u, .12, .88); catat(x + cos(yaw) * maju + sin(yaw) * g, dasar + y, z - sin(yaw) * maju + cos(yaw) * g, V(-cos(yaw) * sin(sudut), cos(sudut), sin(yaw) * sin(sudut))); }
      x += cos(yaw) * maju + sin(yaw) * k.w; z += -sin(yaw) * maju + cos(yaw) * k.w; loop.push([s0, titik.length]);
    } else {
      const a = (k.a || 0) * PI / 180, L = k.j === 'belok' ? abs(a) * k.R / .8 * 1.0 : k.L, n = max(2, floor(L / DS)), l = L / n, tepi = min(.45, abs(a) > 4 ? .06 : .2), bobot = u => k.j === 'belok' ? halus(u, 0, tepi) * (1 - halus(u, 1 - tepi, 1)) : 0; let jumlah = 0; for (let i = 0; i < n; i++) jumlah += bobot((i + .5) / n);
      for (let i = 0; i < n; i++) { const u = (i + 1) / n, b = bobot((i + .5) / n); if (jumlah) yaw += a * b / jumlah; x += cos(yaw) * l; z -= sin(yaw) * l; const m = (k.miring || 0) * b * Math.sign(a || 1), y = dasar + (k.h || 0) * (k.j === 'bukit' ? .5 * (1 - cos(2 * PI * u)) : halus(u, 0, 1)); catat(x, y, z, V(-sin(yaw) * sin(m), cos(m), -cos(yaw) * sin(m))); }
      if (k.j !== 'bukit') dasar += k.h || 0; if (k.j === 'dorong') dorong.push([s0, titik.length]);
    }
    for (const [nama, u] of k.isi || []) isi.push([nama, Math.round(s0 + (titik.length - s0) * u)]);
  }
  return { titik, dorong, loop, isi, ujung: [x, z] };
}
// Kepingan bertanda `pas` (satu lurus dan satu belok) dicari ukurannya sendiri supaya ujung trek bertemu pangkalnya.
export function tutup(keping) {
  const a = keping.find(k => k.pas && k.j === 'lurus'), b = keping.find(k => k.pas && k.j === 'belok'); if (!a || !b) return rangkai(keping);
  const e = .4, coba = (l, r) => { a.L = l; b.R = r; return rangkai(keping).ujung; };
  for (let i = 0; i < 8; i++) { const L = a.L, R = b.R, [x, z] = coba(L, R); if (hypot(x, z) < .15) break; const [x1, z1] = coba(L + e, R), [x2, z2] = coba(L, R + e), p = (x1 - x) / e, q = (x2 - x) / e, r = (z1 - z) / e, s = (z2 - z) / e, D = p * s - q * r; a.L = max(4, L - (x * s - q * z) / D); b.R = max(2.8, R - (p * z - r * x) / D); }
  return rangkai(keping);
}
// Jalur dari rumus: f(u) mengembalikan [x, y, z] untuk u dari 0 sampai 1. Kemiringan dihitung dari tajamnya belokan.
function dariRumus({ f, miring = 1.6, dorong = [], isi = [] }) {
  const n = 900, P = Array.from({ length: n }, (_, i) => V(...f(i / n))), titik = P.map((p, i) => { const a = P[(i + n - 6) % n], b = P[(i + 6) % n], s = b.clone().sub(p).normalize(), r = p.clone().sub(a).normalize(), d = b.distanceTo(p), lengkung = (r.x * -s.z + r.z * s.x) / d, m = THREE.MathUtils.clamp(lengkung * miring, -.5, .5); return { p, atas: V(s.z * sin(m), cos(m), -s.x * sin(m)) }; });
  return { titik, dorong: dorong.map(([a, b]) => [floor(a * n), floor(b * n)]), loop: [], isi: isi.map(([k, u]) => [k, floor(u * n)]) };
}

export function buatJalur(resep) {
  const { titik, dorong, loop, isi } = resep.keping ? tutup(resep.keping) : dariRumus(resep), n = titik.length;
  // Sisa selisih ujung dan pangkal dibagi rata, lalu seluruh trek digeser ke tengah.
  const awal = titik[0].p.clone(), beda = titik[n - 1].p.clone().sub(awal), sisa = resep.keping ? beda.length() : 0; if (resep.keping) titik.forEach((t, i) => t.p.addScaledVector(beda, -i / n));
  const kotak = new THREE.Box3().setFromPoints(titik.map(t => t.p)), c = kotak.getCenter(V(0, 0, 0)); c.y = 0; titik.forEach(t => t.p.sub(c)); kotak.translate(c.negate());
  titik.forEach((t, i) => { t.maju = titik[(i + 1) % n].p.clone().sub(titik[(i + n - 1) % n].p).normalize(); t.atas.addScaledVector(t.maju, -t.atas.dot(t.maju)).normalize(); t.sisi = t.maju.clone().cross(t.atas); });
  titik.forEach(t => { t.p.y += .26 + abs(t.sisi.y) * 1.15; }); // sisi rendah belokan miring tidak masuk ke tanah
  let s = 0; const jarak = titik.map((t, i) => { const d = s; s += t.p.distanceTo(titik[(i + 1) % n].p); return d; }), panjang = s;
  const cari = d => { d = ((d % panjang) + panjang) % panjang; let a = 0, b = n - 1; while (a < b) { const m = (a + b + 1) >> 1; jarak[m] <= d ? a = m : b = m - 1; } return [a, (d - jarak[a]) / ((jarak[a + 1] ?? panjang) - jarak[a])]; };
  // Letak, arah maju, dan arah atas pada jarak d.
  function di(d, o) { const [i, k] = cari(d), a = titik[i], b = titik[(i + 1) % n]; o.p.lerpVectors(a.p, b.p, k); o.maju.lerpVectors(a.maju, b.maju, k).normalize(); o.atas.lerpVectors(a.atas, b.atas, k).normalize(); return o; }
  return { titik, panjang, kotak, sisa, di, isi: isi.map(([k, i]) => [k, jarak[i]]), dorong: dorong.map(([a, b]) => [jarak[a], jarak[min(b, n - 1)]]), loop: loop.map(([a, b]) => [jarak[a], jarak[min(b, n - 1)]]) };
}

// Sapukan penampang [samping, atas] di sepanjang jalur. Sisi penampang dibuat terpisah supaya sudutnya tegas.
export function sapu(jalur, penampang, { langkah = 3, dari = 0, sampai = jalur.titik.length, lembut = false } = {}) {
  const pos = [], idx = [], T = jalur.titik, n = T.length, baris = []; for (let i = dari; i < sampai; i += langkah) baris.push(i); baris.push(sampai);
  const m = penampang.length; for (let e = 0; e < m; e++) { const o = pos.length / 3; for (const i of baris) { const t = T[i % n]; for (const [u, v] of [penampang[e], penampang[(e + 1) % m]]) pos.push(t.p.x + t.sisi.x * u + t.atas.x * v, t.p.y + t.sisi.y * u + t.atas.y * v, t.p.z + t.sisi.z * u + t.atas.z * v); } for (let k = 0; k < baris.length - 1; k++) { const a = o + k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (lembut) { const N = g.attributes.normal, j = baris.length * 2; for (let e = 0; e < m; e++) for (let k = 0; k < baris.length; k++) { const a = e * j + k * 2 + 1, b = ((e + 1) % m) * j + k * 2, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}

// Tiang penyangga: hanya di tempat yang tidak ada jalan di bawahnya.
export function letakTiang(jalur, tiap = 26) {
  const T = jalur.titik, h = []; for (let i = 0; i < T.length; i += tiap) { const t = T[i]; if (t.p.y < .7 || t.atas.y < .6) continue; if (T.some(q => q.p.y < t.p.y - .6 && hypot(q.p.x - t.p.x, q.p.z - t.p.z) < 1.7)) continue; h.push(t.p); } return h;
}

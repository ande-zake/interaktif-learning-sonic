// Gelanggang Stadion Remuk: tanah bergunduk, tembok empuk, tribun, layar besar, dan lampu. Empat suasana memakai bentuk yang sama.
import * as THREE from 'three';
import { S, V, tenang } from './arena3d.js';
import { tekstur } from './panggung3d.js';
import { teksturButir } from './medan3d.js';
import { buatPenonton } from './penonton3d.js';

const { PI, sin, cos, min, max, hypot, abs } = Math;
export const BATAS = [13.3, 8.8]; // setengah lebar dan setengah panjang tempat truk boleh berjalan
export const SUASANA = {
  tanah: { nama: ['Stadion Tanah', 'Dirt Stadium'], ikon: '🏟️', tanah: 0xa8703f, tembok: 0x0d8f80, bibir: 0xffc93c, tribun: [0xfff3da, 0x2f9e8f], luar: 0x74ad58, kabut: 0xcdeefb, licin: 6, debu: '#e0c29a', kayu: null },
  salju: { nama: ['Stadion Salju', 'Snow Stadium'], ikon: '❄️', tanah: 0xe6f1fa, tembok: 0x2f7fe0, bibir: 0xffffff, tribun: [0xffffff, 0x7db7ea], luar: 0xdcebf5, kabut: 0xe6f4ff, licin: 1.7, debu: '#ffffff', kayu: ['#a9def5', '#6fb4dc'], serpih: ['#a9def5', '#d6f2ff', '#6fb4dc', '#ffffff'], salju: true },
  pantai: { nama: ['Stadion Pantai', 'Beach Stadium'], ikon: '🏖️', tanah: 0xecca8c, tembok: 0xff7f50, bibir: 0xfff3da, tribun: [0xfff3da, 0x3fb6c8], luar: 0x35b4cf, kabut: 0xd4f3fb, licin: 4.2, debu: '#fbe6b8', kayu: null },
  malam: { nama: ['Stadion Malam', 'Night Stadium'], ikon: '🌙', tanah: 0x6b4a80, tembok: 0x3a2a78, bibir: 0x3ff0e0, tribun: [0x54408f, 0x3a2f70], luar: 0x2b2350, kabut: 0x3a2f63, licin: 6, debu: '#b9a4d8', kayu: ['#ff9e4a', '#7b3fd0'], serpih: ['#ff9e4a', '#ffd23f', '#7b3fd0', '#ff7fb0'], malam: true }
};
// Gundukan tanah: [x, z, jari-jari x, jari-jari z, tinggi].
const GUNDUK = [[-9.6, .4, 2.5, 3.4, 1.15], [9.6, .4, 2.5, 3.4, 1.15]];
export const tanah = (x, z) => { let h = 0; for (const [a, b, p, q, t] of GUNDUK) { const d = hypot((x - a) / p, (z - b) / q); if (d < 1) h += t * .5 * (1 + cos(PI * d)); } return h; };

// Titik di sepanjang persegi bersudut bulat, mulai dari depan kiri lalu memutari belakang.
function keliling(a, b, r, n = 14) {
  const T = [], sudut = (x, z, d) => { for (let i = 0; i <= n; i++) { const w = d + i / n * PI / 2; T.push([x + r * cos(w), z + r * sin(w), cos(w), sin(w)]); } };
  sudut(a - r, b - r, 0); sudut(-a + r, b - r, PI / 2); sudut(-a + r, -b + r, PI); sudut(a - r, -b + r, PI * 1.5); T.push(T[0]); return T;
}
// Tarik penampang [jarak ke luar, tinggi] di sepanjang keliling. warna(i) memberi warna tiap ruas penampang.
function tarik(T, penampang, warna) {
  const pos = [], col = [], idx = [], c = new THREE.Color(); for (let j = 1; j < penampang.length; j++) { c.set(warna(j - 1)); const o = pos.length / 3; T.forEach(([x, z, u, w]) => { for (const [d, y] of [penampang[j - 1], penampang[j]]) { pos.push(x + u * d, y, z + w * d); col.push(c.r, c.g, c.b); } }); for (let i = 0; i < T.length - 1; i++) { const k = o + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function buatGelanggang(arena, id) {
  const W = SUASANA[id], { scene } = arena, g = new THREE.Group(), pasang = (geo, mat, bayang = false) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; g.add(m); return m; }; scene.add(g); scene.fog.color.set(W.kabut);
  // Lantai arena ikut bergunduk; di gundukan warnanya sedikit lebih terang supaya terlihat dari atas.
  const lantai = new THREE.PlaneGeometry(32, 23, 128, 92).rotateX(-PI / 2), p = lantai.attributes.position, warna = [], c = new THREE.Color(), dasar = new THREE.Color(W.tanah), muda = dasar.clone().lerp(new THREE.Color(0xffffff), .28); for (let i = 0; i < p.count; i++) { const h = tanah(p.getX(i), p.getZ(i)); p.setY(i, h); c.copy(dasar).lerp(muda, min(1, h * .9)); warna.push(c.r, c.g, c.b); } lantai.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3)); lantai.computeVertexNormals();
  const butir = teksturButir().clone(); butir.repeat.set(7, 5); butir.needsUpdate = true; pasang(lantai, S(0xffffff, .95, { map: butir, vertexColors: true }));
  pasang(new THREE.CircleGeometry(90, 48).rotateX(-PI / 2).translate(0, -.3, 0), S(W.luar, .95));
  // Garis lingkaran di tengah arena.
  pasang(new THREE.RingGeometry(1.75, 1.95, 64).rotateX(-PI / 2).translate(0, .02, 0), S(W.malam ? 0x3ff0e0 : 0xfffaf0, .8, W.malam ? { emissive: 0x3ff0e0, emissiveIntensity: .6 } : {}));
  // Tembok empuk mengelilingi arena, tribun di belakang dan samping.
  const T = keliling(BATAS[0] + 1.35, BATAS[1] + 1.35, 4.2), bahan = o => S(0xffffff, .7, { vertexColors: true, side: THREE.DoubleSide, ...o });
  pasang(tarik(T, [[0, -.1], [0, .8]], () => W.tembok), bahan(), true); pasang(tarik(T, [[0, .8], [-.12, .9], [-.05, 1.06], [.15, 1.12], [.4, 1.06], [.46, .9], [.4, -.1]], () => W.bibir), bahan(W.malam ? { emissive: 0x3ff0e0, emissiveIntensity: .35 } : { roughness: .4 }));
  const undak = [[.9, 0]]; for (let i = 0; i < 5; i++) undak.push([.9 + i * 1.02, .5 + i * .62], [1.92 + i * 1.02, .5 + i * .62]); undak.push([6, 4.9]);
  // Urutkan tribun dari ujung kanan depan, memutari belakang, sampai ujung kiri depan.
  const belakang = T.slice(0, -1).filter(([, z]) => z < 4.4).sort((q, r) => { const s = ([x, z]) => Math.atan2(x, -z); return s(q) - s(r); }); belakang.unshift([-BATAS[0] - 1.35, 4.5, -1, 0]); belakang.push([BATAS[0] + 1.35, 4.5, 1, 0]);
  pasang(tarik(belakang, undak, i => W.tribun[(i >> 1) % 2]), bahan(), true);
  // Penonton duduk mengikuti lengkung tribun.
  const orang = []; for (let b = 0; b < 5; b++) { let sisa = b * .37; for (let i = 1; i < belakang.length; i++) { const A = belakang[i - 1], B = belakang[i], d = .9 + b * 1.02 + .5, x0 = A[0] + A[2] * d, z0 = A[1] + A[3] * d, x1 = B[0] + B[2] * d, z1 = B[1] + B[3] * d, L = hypot(x1 - x0, z1 - z0); while (sisa < L) { const f = sisa / L, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if ((orang.length * 7 + b) % 9 && !(abs(x) < 5.4 && b > 2)) orang.push({ x, y: .5 + b * .62, z, putar: Math.atan2(-x * .8, -z + 2) }); else orang.push(null); sisa += 1.02; } sisa -= L; } }
  const penonton = buatPenonton(g, orang.filter(Boolean), tenang);
  // Layar besar di atas tribun belakang.
  let isi = null; const layar = tekstur(1024, 384, (k, w, h) => { const a = k.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#2b2350'); a.addColorStop(1, '#4a3b8f'); k.fillStyle = a; k.fillRect(0, 0, w, h); isi?.(k, w, h); });
  const zl = -BATAS[1] - 6.4; pasang(new THREE.BoxGeometry(10.8, 4.4, .4).translate(0, 5.3, zl - .25), S(0x2b2350, .5), true); const muka = pasang(new THREE.PlaneGeometry(10.2, 3.825), new THREE.MeshBasicMaterial({ map: layar.t, fog: false })); muka.position.set(0, 5.3, zl); for (const s of [-4, 4]) pasang(new THREE.CylinderGeometry(.18, .24, 5, 12).translate(s, 1.6, zl - .4), S(0x2b2350, .5), true);
  // Menara lampu di empat sudut.
  const pijar = S(0xfff6d8, .3, { emissive: 0xffe9a8, emissiveIntensity: W.malam ? 1.6 : .5 }); for (const x of [-1, 1]) for (const z of [-1]) { const px = x * (BATAS[0] + 5.6), pz = z * (BATAS[1] + 5.2); pasang(new THREE.CylinderGeometry(.16, .28, 9, 12).translate(px, 4.2, pz), S(0xfff3da, .6), true); const k = pasang(new THREE.BoxGeometry(2.2, 1.3, .3), S(0x2b2350, .5), true); k.position.set(px, 8.8, pz); k.lookAt(0, 2, 0); for (const i of [-1, 0, 1]) for (const j of [-.5, .5]) { const l = pasang(new THREE.SphereGeometry(.22, 12, 8), pijar); l.position.set(i * .68, j * .56, .2).applyQuaternion(k.quaternion).add(k.position); } }
  // Salju turun pelan.
  let salju = null; if (W.salju && !tenang) { const n = 160, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([(i * 7.3) % 32 - 16, (i * 3.1) % 11, (i * 5.7) % 22 - 11], i * 3); const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(q, 3)); salju = new THREE.Points(h, new THREE.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: .9 })); salju.frustumCulled = false; g.add(salju); }
  return {
    g, W, id, penonton, jumlah: orang.length, layar(f) { isi = f; layar.ulang({}); },
    maju(dt, t) { if (salju) { const a = salju.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1 + i % 3 * .3); if (y < 0) y += 11; a.setY(i, y); a.setX(i, a.getX(i) + sin(t + i) * dt * .3); } a.needsUpdate = true; } },
    lepas() { g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.removeFromParent(); }
  };
}

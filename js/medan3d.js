// Medan trek: tanah berbutir, bekas roda, tepi berumput, dan lumpur basah yang bentuk tepinya mengikuti cekungan.
import * as THREE from 'three';

const { abs, min, max, sin, cos, floor, PI, exp } = Math;
const halus = THREE.MathUtils.smoothstep;
const acak2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export const derau2 = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (acak2(i, j) * (1 - u) + acak2(i + 1, j) * u) * (1 - v) + (acak2(i, j + 1) * (1 - u) + acak2(i + 1, j + 1) * u) * v; };

// Tekstur butiran yang menyambung di keempat sisinya.
let butiran;
export function teksturButir() {
  if (butiran) return butiran;
  const U = 256, c = document.createElement('canvas'); c.width = c.height = U; const g = c.getContext('2d'), d = g.createImageData(U, U);
  const ulang = (x, y, f) => { const X = x / U * f, Y = y / U * f, i = floor(X), j = floor(Y), a = X - i, b = Y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (p, q) => acak2((p % f) + f * 3, (q % f) + 7); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  for (let y = 0; y < U; y++) for (let x = 0; x < U; x++) { const n = .34 * ulang(x, y, 6) + .28 * ulang(x, y, 17) + .22 * ulang(x, y, 46) + .16 * ulang(x, y, 110), w = 150 + 105 * n, k = (y * U + x) * 4; d.data[k] = d.data[k + 1] = d.data[k + 2] = w; d.data[k + 3] = 255; }
  g.putImageData(d, 0, 0);
  for (let i = 0; i < 150; i++) { const x = acak2(i, 1) * U, y = acak2(i, 2) * U, r = .8 + acak2(i, 3) * 2.2; for (const ox of [-U, 0, U]) for (const oy of [-U, 0, U]) { g.fillStyle = 'rgba(60,60,60,.35)'; g.beginPath(); g.ellipse(x + ox + .8, y + oy + 1, r, r * .8, i, 0, 7); g.fill(); g.fillStyle = `rgb(${205 + i % 50},${205 + i % 50},${205 + i % 50})`; g.beginPath(); g.ellipse(x + ox, y + oy, r, r * .8, i, 0, 7); g.fill(); } }
  butiran = new THREE.CanvasTexture(c); butiran.wrapS = butiran.wrapT = THREE.RepeatWrapping; butiran.anisotropy = 8; butiran.colorSpace = THREE.SRGBColorSpace;
  return butiran;
}

// tanah(x): tinggi dasar. kubang: [awal, akhir]. jurang: [awal, akhir, dalam]. lajur: posisi z tiap truk.
export function buatMedan(scene, { tanah, mulai = -16, akhir = 160, setengah = 3.7, kubang = [], jurang = [], lajur = [0], roda = .49, warna = {}, pasir = null, luar = () => 0 }) {
  const w = { tanah: 0xb98354, gelap: 0x6b4024, tepi: 0x5f8f42, lumpur: 0x3b2110, ...warna };
  const LUAR = setengah + 1.5, NX = Math.ceil((akhir - mulai) / .24), NZ = 40, geo = new THREE.PlaneGeometry(akhir - mulai, LUAR * 2, NX, NZ).rotateX(-PI / 2).translate((akhir + mulai) / 2, 0, 0), p = geo.attributes.position, uv = geo.attributes.uv, warnaTitik = new Float32Array(p.count * 3);
  const a = new THREE.Color(w.tanah), b = new THREE.Color(w.gelap), t = new THREE.Color(w.tepi), l = new THREE.Color(w.lumpur), warnaPasir = new THREE.Color(w.pasir || 0xecd3a0), c = new THREE.Color();
  const didalam = (x, [u, v], r = .8) => halus(x, u - r * .4, u + r) * (1 - halus(x, v - r, v + r * .4));
  // Tinggi yang terlihat: bekas roda, tanggul, cekungan lumpur, dan kasar kecil.
  const tinggi = (x, z) => {
    const az = abs(z), dekat = 1 - halus(az, setengah - .5, setengah + .2), n = derau2(x * .9 + 50, z * .9 + 50) - .5; let y = tanah(x) + n * .07 * dekat;
    for (const q of lajur) for (const s of [1, -1]) y -= .045 * exp(-(((z - q - s * roda) / .2) ** 2)) * (.7 + .3 * sin(x * 9));
    y += .24 * exp(-(((az - setengah) / .5) ** 2)) * (1 + n);
    for (const k of kubang) y -= didalam(x, k) * (.2 + n * .22) * (1 - halus(az + n * .9, setengah - 1.1, setengah - .1));
    for (const k of jurang) y -= didalam(x, k, .45) * k[2];
    const turun = halus(az, setengah + .35, LUAR); return y * (1 - turun) + (luar(x) - .08) * turun;
  };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = tinggi(x, z), n = derau2(x * .5, z * .5 + 9), az = abs(z); p.setY(i, y); uv.setXY(i, x / 3.2, z / 3.2);
    let basah = 0; for (const k of [...kubang, ...jurang]) basah = max(basah, didalam(x, [k[0] - 1, k[1] + 1], 1.6)); let bekas = 0; for (const q of lajur) for (const s of [1, -1]) bekas = max(bekas, exp(-(((z - q - s * roda) / .26) ** 2)));
    c.copy(a).lerp(b, min(1, n * .55 + bekas * .4)).lerp(l, basah * .75).lerp(t, halus(az + (n - .5) * 1.1, setengah + .1, setengah + .75)); if (pasir) { const k = pasir(x + (n - .5) * 3); if (k > 0) c.lerp(warnaPasir, k * (.86 + n * .14) * (1 - bekas * .25)); } warnaTitik.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(warnaTitik, 3)); geo.computeVertexNormals();
  const butir = teksturButir(), bahanTanah = new THREE.MeshStandardMaterial({ vertexColors: true, map: butir, bumpMap: butir, bumpScale: 2.2, roughness: .93 });
  // Potong per ruas dengan titik yang sama: tidak ada sambungan, dan ruas di luar layar tidak digambar.
  const asli = geo.index.array, RUAS = Math.ceil((akhir - mulai) / 22), kolom = Math.ceil(NX / RUAS);
  for (let r = 0; r < RUAS; r++) {
    const i0 = r * kolom, i1 = min(NX, i0 + kolom); if (i0 >= i1) break; const idx = []; for (let j = 0; j < NZ; j++) for (let k = (j * NX + i0) * 6; k < (j * NX + i1) * 6; k++) idx.push(asli[k]);
    const g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(idx); const lebar = (akhir - mulai) / NX; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(mulai + (i0 + i1) / 2 * lebar, 0, 0), Math.hypot((i1 - i0) / 2 * lebar, LUAR, 4)); g.boundingBox = new THREE.Box3(new THREE.Vector3(mulai + i0 * lebar, -5, -LUAR), new THREE.Vector3(mulai + i1 * lebar, 5, LUAR));
    const m = new THREE.Mesh(g, bahanTanah); m.receiveShadow = true; scene.add(m);
  }

  // Permukaan lumpur: gelap, basah, beriak pelan.
  const bahan = new THREE.MeshPhysicalMaterial({ color: w.lumpur, roughness: .3, envMapIntensity: .55, specularIntensity: .7, clearcoat: .55, clearcoatRoughness: .16, bumpMap: butir, bumpScale: .9 }), waktu = { value: 0 };
  bahan.onBeforeCompile = s => { s.uniforms.waktu = waktu; s.vertexShader = 'uniform float waktu;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=.012*sin(position.x*3.+waktu*1.6)+.01*sin(position.z*4.-waktu*1.3+position.x);'); };
  for (const [u, v, dalam] of [...kubang, ...jurang]) { const g = new THREE.PlaneGeometry(v - u + 1.2, setengah * 2 - .2, 36, 24).rotateX(-PI / 2), q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, q.getX(i) * (v - u) / 4, q.getY(i) * 1.8); const o = new THREE.Mesh(g, bahan); o.position.set((u + v) / 2, tanah((u + v) / 2) - (dalam ? dalam * .55 : .085), 0); o.receiveShadow = true; scene.add(o); }
  return { tinggi, maju: d => { waktu.value += d; }, bahanLumpur: bahan };
}

// Rumput dan alang-alang di tepi trek.
export function buatRumput(scene, { mulai = -12, akhir = 155, tepi = 4.6, n = 420, warna = [0x5f9d3c, 0x7bb04a, 0x4a8434], tinggi = 1, dasar = () => 0 } = {}) {
  const pos = [], nor = [], idx = [];
  for (let k = 0; k < 6; k++) { const a = k * 1.05, r = .05 + k % 2 * .05, dx = cos(a), dz = sin(a), h = .26 + k % 3 * .09, o = pos.length / 3; pos.push(dx * r - dz * .028, 0, dz * r + dx * .028, dx * r + dz * .028, 0, dz * r - dx * .028, dx * (r + .05) - dz * .018, h * .6, dz * (r + .05) + dx * .018, dx * (r + .05) + dz * .018, h * .6, dz * (r + .05) - dx * .018, dx * (r + .15), h, dz * (r + .15)); for (let j = 0; j < 5; j++) nor.push(dx * .3, 1, dz * .3); idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const depan = i % 3 === 0, s = (.8 + acak2(i, 4) * 1.1) * tinggi; o.position.set(mulai + acak2(i, 1) * (akhir - mulai), -.05, (depan ? 1 : -1) * (tepi + acak2(i, 2) ** 2 * (depan ? 2.4 : 6))); o.position.y += dasar(o.position.x, o.position.z); o.rotation.y = i; o.scale.set(s, s * (.8 + acak2(i, 5) * .8), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(warna[i % warna.length])); }
  m.receiveShadow = true; scene.add(m); return m;
}

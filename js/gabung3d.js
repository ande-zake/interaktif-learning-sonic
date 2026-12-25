// Menggabungkan bentuk-bentuk diam menjadi sesedikit mungkin gambar. Warna bahan dipindah ke titiknya, jadi satu bahan cukup untuk banyak warna.
import * as THREE from 'three';
const polos = m => m.type === 'MeshStandardMaterial' && !m.map && !m.transparent && !m.alphaTest && !m.bumpMap && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile;

// Semua Mesh di dalam `g` digabung, kecuali yang ada di bawah salah satu `kecuali` (bagian yang bergerak) dan InstancedMesh.
export function gabung(g, kecuali = []) {
  g.updateMatrixWorld(true); const balik = new THREE.Matrix4().copy(g.matrixWorld).invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3(), kumpulan = new Map(), dibuang = [];
  (function telusur(o) {
    if (kecuali.includes(o) || !o.visible) return; for (const c of [...o.children]) telusur(c); if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.children.length || o.userData.hidup) return;
    const m = o.material, sederhana = polos(m), kunci = (sederhana ? ['std', m.roughness.toFixed(1), m.metalness.toFixed(1), m.emissive.getHexString(), m.emissiveIntensity, m.side, m.flatShading].join() : m.uuid) + o.castShadow + o.renderOrder; if (!kumpulan.has(kunci)) kumpulan.set(kunci, { m, sederhana, bayang: o.castShadow, urutan: o.renderOrder, P: [], N: [], C: [], U: [], I: [] });
    const K = kumpulan.get(kunci), p = o.geometry.attributes.position, n = o.geometry.attributes.normal, c = m.vertexColors && o.geometry.attributes.color, u = o.geometry.attributes.uv, idx = o.geometry.index, awal = K.P.length / 3; M.multiplyMatrices(balik, o.matrixWorld); N.getNormalMatrix(M); const cermin = M.determinant() < 0, w = m.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); K.P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); K.N.push(v.x, v.y, v.z); if (K.sederhana) K.C.push(w.r * (c ? c.getX(i) : 1), w.g * (c ? c.getY(i) : 1), w.b * (c ? c.getZ(i) : 1)); else { if (c) K.C.push(c.getX(i), c.getY(i), c.getZ(i)); K.U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } }
    const jumlah = idx ? idx.count : p.count; for (let i = 0; i < jumlah; i += 3) { const [a, b, d] = [0, 1, 2].map(s => awal + (idx ? idx.getX(i + s) : i + s)); cermin ? K.I.push(a, d, b) : K.I.push(a, b, d); } dibuang.push(o);
  })(g);
  for (const o of dibuang) o.removeFromParent();
  for (const K of kumpulan.values()) {
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(K.P, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(K.N, 3)); if (K.C.length) e.setAttribute('color', new THREE.Float32BufferAttribute(K.C, 3)); if (K.U.length) e.setAttribute('uv', new THREE.Float32BufferAttribute(K.U, 2)); e.setIndex(K.I);
    const m = K.sederhana ? new THREE.MeshStandardMaterial({ roughness: K.m.roughness, metalness: K.m.metalness, emissive: K.m.emissive, emissiveIntensity: K.m.emissiveIntensity, side: K.m.side, flatShading: K.m.flatShading, vertexColors: true }) : K.m, o = new THREE.Mesh(e, m); o.castShadow = K.bayang; o.receiveShadow = true; o.renderOrder = K.urutan; g.add(o);
  }
  return g;
}

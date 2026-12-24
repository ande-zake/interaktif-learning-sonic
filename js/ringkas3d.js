// Versi ringan sebuah truk untuk iring-iringan: titik yang berdekatan dilebur, lalu semua bagian berbahan sama digabung menjadi satu.
import * as THREE from 'three';

// m: hasil buatMobil. sel: jarak lebur. Mengembalikan pembuat salinan: () => { g, roda }.
export function ringkasMobil(m, sel = .13) {
  m.mobil.updateMatrixWorld(true); const kumpulan = new Map(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), N = new THREE.Matrix3(), p = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Color(), w = new THREE.Color();
  m.mobil.traverse(o => {
    if (!o.isMesh || !o.material || Array.isArray(o.material)) return; let roda = -1; for (let r = o; r && r !== m.mobil; r = r.parent) { if (!r.visible) return; const i = m.roda.indexOf(r); if (i >= 0) roda = i; }
    const induk = roda < 0 ? m.mobil : m.roda[roda], g = o.geometry, P = g.attributes.position, Q = g.attributes.normal, C = o.material.vertexColors && g.attributes.color, U = g.attributes.uv, idx = g.index, berwarna = !!C || !!o.instanceColor, kunci = o.material.uuid + roda + berwarna;
    if (!kumpulan.has(kunci)) kumpulan.set(kunci, { mat: o.material, roda, berwarna, bayang: false, pos: [], nor: [], col: [], uv: [], idx: [] }); const K = kumpulan.get(kunci); g.computeBoundingSphere(); K.bayang ||= o.castShadow && g.boundingSphere.radius > .55;
    const dasar = new THREE.Matrix4().copy(induk.matrixWorld).invert().multiply(o.matrixWorld);
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      M.copy(dasar); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); } if (o.instanceColor) o.getColorAt(k, w); else w.set(0xffffff); N.getNormalMatrix(M); const balik = M.determinant() < 0, sels = new Map(), ke = new Int32Array(P.count), jum = [], awal = K.pos.length / 3;
      for (let i = 0; i < P.count; i++) {
        p.fromBufferAttribute(P, i).applyMatrix4(M); n.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); const q = `${Math.round(p.x / sel)},${Math.round(p.y / sel)},${Math.round(p.z / sel)},${Math.round(n.x)}${Math.round(n.y)}${Math.round(n.z)}`; let j = sels.get(q);
        if (j === undefined) { j = jum.length; sels.set(q, j); jum.push(0); K.pos.push(0, 0, 0); K.nor.push(0, 0, 0); if (berwarna) K.col.push(0, 0, 0); K.uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
        const a = (awal + j) * 3; jum[j]++; K.pos[a] += p.x; K.pos[a + 1] += p.y; K.pos[a + 2] += p.z; K.nor[a] += n.x; K.nor[a + 1] += n.y; K.nor[a + 2] += n.z; if (berwarna) { if (C) c.fromBufferAttribute(C, i); else c.set(0xffffff); K.col[a] += c.r * w.r; K.col[a + 1] += c.g * w.g; K.col[a + 2] += c.b * w.b; } ke[i] = awal + j;
      }
      jum.forEach((b, j) => { for (let d = 0; d < 3; d++) { const a = (awal + j) * 3 + d; K.pos[a] /= b; if (berwarna) K.col[a] /= b; } const a = (awal + j) * 3, l = Math.hypot(K.nor[a], K.nor[a + 1], K.nor[a + 2]) || 1; for (let d = 0; d < 3; d++) K.nor[a + d] /= l; });
      const T = idx ? idx.count : P.count; for (let i = 0; i < T; i += 3) { const [a, b, d] = [0, 1, 2].map(s => ke[idx ? idx.getX(i + s) : i + s]); if (a !== b && b !== d && a !== d) balik ? K.idx.push(a, d, b) : K.idx.push(a, b, d); }
    }
  });
  const bagian = [...kumpulan.values()].filter(K => K.idx.length).map(K => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(K.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(K.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(K.uv, 2)); if (K.berwarna) g.setAttribute('color', new THREE.Float32BufferAttribute(K.col, 3)); g.setIndex(K.idx); let mat = K.mat; if (K.berwarna && !mat.vertexColors) { mat = mat.clone(); mat.vertexColors = true; } return { g, mat, roda: K.roda, bayang: K.bayang }; });
  const tempat = m.roda.map(r => new THREE.Matrix4().copy(m.mobil.matrixWorld).invert().multiply(r.matrixWorld));
  return () => {
    const g = new THREE.Group(), roda = tempat.map((t, i) => { const q = new THREE.Group(); t.decompose(q.position, q.quaternion, q.scale); q.userData.arah = m.roda[i].userData.arah; g.add(q); return q; });
    for (const b of bagian) { const o = new THREE.Mesh(b.g, b.mat); o.castShadow = b.bayang; o.receiveShadow = true; (b.roda < 0 ? g : roda[b.roda]).add(o); } return { g, roda };
  };
}

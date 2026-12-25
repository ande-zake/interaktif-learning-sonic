// Gelanggang Arena Raksasa: tanah bergunduk dengan jalan, tembok empuk, tribun, layar besar, dan lampu. Empat suasana memakai bentuk yang sama.
import * as THREE from 'three';
import { S, V, tenang } from './arena3d.js';
import { tekstur } from './panggung3d.js';
import { teksturButir } from './medan3d.js';
import { buatPenonton } from './penonton3d.js';
import { A, GUNDUK, JALAN, gundukan } from './ukuran-raksasa3d.js';

const { PI, sin, cos, min, max, hypot, abs } = Math, HX = 34.5, Z0 = -36.5, ZP = 55;
export const SUASANA = {
  tanah: { nama: ['Stadion Tanah', 'Dirt Stadium'], ikon: '🏟️', tanah: 0xa8703f, jalan: 0xe7bd84, tepi: 0x7d4c27, tembok: 0x0d8f80, bibir: 0xffc93c, tribun: [0xfff3da, 0x2f9e8f], luar: 0x74ad58, kabut: 0xcdeefb, licin: 6, debu: '#e0c29a', kayu: null },
  salju: { nama: ['Stadion Salju', 'Snow Stadium'], ikon: '❄️', tanah: 0xe6f1fa, jalan: 0xbdd6ea, tepi: 0x8fb4d2, tembok: 0x2f7fe0, bibir: 0xffffff, tribun: [0xffffff, 0x7db7ea], luar: 0xdcebf5, kabut: 0xe6f4ff, licin: 1.7, debu: '#ffffff', kayu: ['#a9def5', '#6fb4dc'], serpih: ['#a9def5', '#d6f2ff', '#6fb4dc', '#ffffff'], salju: true },
  pantai: { nama: ['Stadion Pantai', 'Beach Stadium'], ikon: '🏖️', tanah: 0xecca8c, jalan: 0xfbeccb, tepi: 0xc99a5a, tembok: 0xff7f50, bibir: 0xfff3da, tribun: [0xfff3da, 0x3fb6c8], luar: 0x35b4cf, kabut: 0xd4f3fb, licin: 4.2, debu: '#fbe6b8', kayu: null },
  malam: { nama: ['Stadion Malam', 'Night Stadium'], ikon: '🌙', tanah: 0x6b4a80, jalan: 0x9a78b4, tepi: 0x452c5c, tembok: 0x3a2a78, bibir: 0x3ff0e0, tribun: [0x54408f, 0x3a2f70], luar: 0x2b2350, kabut: 0x3a2f63, licin: 6, debu: '#b9a4d8', kayu: ['#ff9e4a', '#7b3fd0'], serpih: ['#ff9e4a', '#ffd23f', '#7b3fd0', '#ff7fb0'], malam: true }
};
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


// Lantai: jalan dan warnanya dilukis pada satu gambar, jadi bidangnya cukup sedikit segitiga. Butir tanah ditumpuk di atasnya.
function lukisLantai(W) {
  const U = min(innerWidth, innerHeight) < 600 ? 20 : 26, hex = w => '#' + new THREE.Color(w).getHexString();
  return tekstur(Math.round(HX * 2 * U), Math.round(ZP * U), (k, w, h) => {
    k.fillStyle = hex(W.tanah); k.fillRect(0, 0, w, h); k.setTransform(U, 0, 0, U, HX * U, -Z0 * U); k.lineCap = k.lineJoin = 'round';
    const garis = (lebar, warna, a) => { k.strokeStyle = warna; k.globalAlpha = a; k.lineWidth = lebar; k.beginPath(); for (const [a, b, c, d] of JALAN) { k.moveTo(a, b); k.lineTo(c, d); } k.stroke(); k.globalAlpha = 1; };
    // Tepi gelap yang lembut, badan jalan, lalu bekas roda.
    for (const [l, a] of [[4.3, .12], [4.05, .18], [3.8, .3]]) garis(l, hex(W.tepi), a); garis(3.5, hex(W.jalan), .55); garis(3.2, hex(W.jalan), .5); for (const s of [-.5, .5]) { k.strokeStyle = hex(W.tepi); k.globalAlpha = .16; k.lineWidth = .34; k.beginPath(); for (const [a, b, c, d] of JALAN) { const L = hypot(c - a, d - b), u = (d - b) / L * s, v = -(c - a) / L * s; k.moveTo(a + u, b + v); k.lineTo(c + u, d + v); } k.stroke(); k.globalAlpha = 1; }
    for (const [x, z, p, q] of GUNDUK) { k.save(); k.translate(x, z); k.scale(p, q); const g = k.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(-1, -1, 2, 2); k.restore(); }
    // Lingkaran tengah halaman.
    k.strokeStyle = W.malam ? '#3ff0e0' : '#fffaf0'; k.lineWidth = .2; k.globalAlpha = .85; k.beginPath(); k.arc(...A.halaman, 1.85, 0, 7); k.stroke(); k.globalAlpha = 1; k.setTransform(1, 0, 0, 1, 0, 0);
  }).t;
}

export function buatGelanggang(arena, id) {
  const W = SUASANA[id], { scene } = arena, g = new THREE.Group(), [bx, bz] = A.batas, pasang = (geo, mat, bayang = false, induk = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; }; scene.add(g); scene.fog.color.set(W.kabut);
  const lantai = new THREE.PlaneGeometry(HX * 2, ZP, 112, 90).rotateX(-PI / 2).translate(0, 0, Z0 + ZP / 2), p = lantai.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ux = abs(x) - bx + 3.65, uz = abs(z - A.tengah) - bz + 3.65; p.setY(i, (ux > 0 && uz > 0 ? hypot(ux, uz) : max(ux, uz)) > 5.4 ? -.5 : gundukan(x, z)); } lantai.computeVertexNormals();
  const tanahMat = S(0xffffff, .95, { map: lukisLantai(W) }), butir = { value: teksturButir() }; tanahMat.onBeforeCompile = s => { s.uniforms.butir = butir; s.fragmentShader = 'uniform sampler2D butir;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=texture2D(butir,vMapUv*vec2(16.,13.)).rgb;'); }; pasang(lantai, tanahMat);
  pasang(new THREE.CircleGeometry(190, 48).rotateX(-PI / 2).translate(0, -.3, 0), S(W.luar, .95));
  // Tembok empuk mengelilingi arena, tribun di belakang dan samping.
  const h = new THREE.Group(); h.position.z = A.tengah; g.add(h); const T = keliling(bx + 1.35, bz + 1.35, 5), bahan = o => S(0xffffff, .7, { vertexColors: true, side: THREE.DoubleSide, ...o });
  pasang(tarik(T, [[0, -.1], [0, .8]], () => W.tembok), bahan(), true, h); pasang(tarik(T, [[0, .8], [-.12, .9], [-.05, 1.06], [.15, 1.12], [.4, 1.06], [.46, .9], [.4, -.1]], () => W.bibir), bahan(W.malam ? { emissive: 0x3ff0e0, emissiveIntensity: .35 } : { roughness: .4 }), false, h);
  const undak = [[.9, 0]]; for (let i = 0; i < 4; i++) undak.push([.9 + i * 1.02, .5 + i * .62], [1.92 + i * 1.02, .5 + i * .62]); undak.push([4.98, 4.2]);
  // Urutkan tribun dari ujung kiri depan, memutari belakang, sampai ujung kanan depan.
  const belakang = T.slice(0, -1).filter(([, z]) => z < 0).sort((q, r) => { const s = ([x, z]) => Math.atan2(x, -z); return s(q) - s(r); }); belakang.unshift([-bx - 1.35, 17, -1, 0]); belakang.push([bx + 1.35, 17, 1, 0]); pasang(tarik(belakang, undak, i => W.tribun[(i >> 1) % 2]), bahan(), true, h);
  // Penonton duduk mengikuti lengkung tribun, dibagi per petak supaya hanya yang terlihat yang digambar.
  const petak = new Map(); let ke = 0; for (let b = 0; b < 4; b++) { let sisa = b * .37; for (let i = 1; i < belakang.length; i++) { const P = belakang[i - 1], Q = belakang[i], d = 1.4 + b * 1.02, x0 = P[0] + P[2] * d, z0 = P[1] + P[3] * d, x1 = Q[0] + Q[2] * d, z1 = Q[1] + Q[3] * d, L = hypot(x1 - x0, z1 - z0); while (sisa < L) { const f = sisa / L, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if ((ke++ * 7 + b) % 9 && !(abs(x - 6) < 7.4 && z < 0 && b > 1)) { const n = `${Math.round(x / 15)},${Math.round(z / 13)}`; petak.has(n) || petak.set(n, []); petak.get(n).push({ x, y: .5 + b * .62, z, putar: Math.atan2(-x * .8, -z + 2) }); } sisa += 1.32; } sisa -= L; } }
  const kelompok = [...petak.values()].map(d => { const e = new THREE.Group(), c = new THREE.Sphere(); e.position.z = A.tengah; g.add(e); c.setFromPoints(d.map(o => V(o.x, o.y + 1, o.z + A.tengah))); c.radius += .8; return { e, c, p: buatPenonton(e, d, tenang) }; }), pandang = new THREE.Frustum(), MP = new THREE.Matrix4();
  const penonton = { jumlah: ke, maju(dt, t, semangat, duduk) { const k = arena.kamera; pandang.setFromProjectionMatrix(MP.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse)); for (const o of kelompok) { o.e.visible = pandang.intersectsSphere(o.c); if (o.e.visible) o.p.maju(dt, t, semangat, duduk, o.c.center.x); } } };
  // Layar besar di atas tribun belakang.
  let isi = null; const layar = tekstur(1024, 384, (k, w, t) => { const a = k.createLinearGradient(0, 0, 0, t); a.addColorStop(0, '#2b2350'); a.addColorStop(1, '#4a3b8f'); k.fillStyle = a; k.fillRect(0, 0, w, t); isi?.(k, w, t); }), zl = -bz - 6.4;
  pasang(new THREE.BoxGeometry(14.6, 5.9, .4).translate(6, 6.6, zl - .25), S(0x2b2350, .5), true, h); pasang(new THREE.PlaneGeometry(13.9, 5.21).translate(6, 6.6, zl), new THREE.MeshBasicMaterial({ map: layar.t, fog: false }), false, h); for (const s of [-5.4, 5.4]) pasang(new THREE.CylinderGeometry(.2, .28, 6, 12).translate(6 + s, 1.6, zl - .4), S(0x2b2350, .5), true, h);
  // Menara lampu di empat titik.
  const pijar = S(0xfff6d8, .3, { emissive: 0xffe9a8, emissiveIntensity: W.malam ? 1.6 : .5 }), bola = new THREE.SphereGeometry(.24, 10, 8), kap = new THREE.InstancedMesh(bola, pijar, 24), o = new THREE.Object3D(); let n = 0; for (const [px, pz] of [[-bx - 5, -bz - 3.4], [bx + 5, -bz - 3.4], [-bx - 6.2, 4], [bx + 6.2, 4]]) { pasang(new THREE.CylinderGeometry(.18, .32, 10, 12).translate(px, 4.7, pz), S(0xfff3da, .6), true, h); const k = pasang(new THREE.BoxGeometry(2.5, 1.5, .3), S(0x2b2350, .5), true, h); k.position.set(px, 9.8, pz); k.lookAt(0, 0, A.tengah); for (const i of [-1, 0, 1]) for (const j of [-.5, .5]) { o.position.set(i * .76, j * .62, .2).applyQuaternion(k.quaternion).add(k.position); o.updateMatrix(); kap.setMatrixAt(n++, o.matrix); } } h.add(kap); kap.computeBoundingSphere();
  // Salju turun pelan di sekitar kamera.
  let salju = null; if (W.salju && !tenang) { const n = 190, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([(i * 7.3) % 34 - 17, (i * 3.1) % 11, (i * 5.7) % 24 - 12], i * 3); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(q, 3)); salju = new THREE.Points(e, new THREE.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: .9 })); salju.frustumCulled = false; g.add(salju); }
  return {
    g, W, id, penonton, layar(f) { isi = f; layar.ulang({}); },
    maju(dt, t, x = 0, z = 0) { if (salju) { const a = salju.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1 + i % 3 * .3), u = a.getX(i) + sin(t + i) * dt * .3, w = a.getZ(i); if (y < 0) y += 11; u += Math.round((x - u) / 34) * 34; w += Math.round((z - w) / 24) * 24; a.setXYZ(i, u, y, w); } a.needsUpdate = true; } },
    lepas() { g.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); g.removeFromParent(); }
  };
}

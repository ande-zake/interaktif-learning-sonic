// Rintangan monster truck di atas jalur melengkung: kubangan lumpur, lompatan lingkaran api, terowongan kepala naga, dan mobil tua yang diremukkan.
// Tidak ada yang melukai atau menghentikan truk; setiap rintangan hanya mengubah rasa jalannya.
import * as THREE from 'three';
import { telur, balok, adonan, pahat } from './pahat3d.js';

const { PI, sin, cos, min, max, abs, exp } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), S = (color, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), halus = THREE.MathUtils.smoothstep;
const mewarnai = (g, f) => { const p = g.attributes.position, c = [], w = new THREE.Color(); for (let i = 0; i < p.count; i++) { w.set(f(p.getX(i), p.getY(i), p.getZ(i))); c.push(w.r, w.g, w.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
export const NAMA = { lumpur: ['Lumpur! Ayo terobos!', 'Mud! Push through!'], api: ['Lompat lewat lingkaran api!', 'Jump through the fire ring!'], naga: ['Masuk ke mulut naga!', 'Into the dragon’s mouth!'], mobil: ['Remukkan mobil tua!', 'Crush the old cars!'] };
export const SETENGAH = { lumpur: 2, api: 4.2, naga: 2.9, mobil: 1.9 };

let gNaga, gMobil;
// Kepala naga: mulutnya menganga ke arah datangnya truk, dan jalan menembus sampai ke leher.
function kepalaNaga(warna) {
  const g = new THREE.Group(), pasang = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  gNaga ||= pahat(adonan([[telur(.5, 1.7, 0, 1.75, 1.75, 1.85), 0], [telur(-1.15, 2.62, 0, 1.45, .62, 1.5), .5], [telur(-2.1, 2.72, 0, .7, .55, 1.1), .35], [telur(-.95, .1, 0, 1.95, .72, 2.05), .5], [telur(2.1, 1.35, 0, 1.1, 1.55, 1.7), .5], [telur(-.75, 3.25, .95, .62, .55, .5), .25], [telur(-2.45, 3.1, .5, .3, .24, .26), .18], [balok(0, .85, 0, 6, 1.42, 1.34, .55), .16, 1], [telur(-2.7, 3.16, .52, .16, .1, .11), .06, 1]]), [-3.2, -.8, 0], [3.4, 4, 2.3], .085);
  const kulit = new THREE.Color(warna), gelap = kulit.clone().multiplyScalar(.62), terang = kulit.clone().lerp(new THREE.Color(0xfff0b0), .55), mulut = new THREE.Color(0x8c1f3a), campur = new THREE.Color();
  pasang(mewarnai(gNaga.clone(), (x, y, z) => { const dalam = halus(1.43, 1.36, abs(z)) * halus(2.42, 2.26, y) * halus(1.1, .5, x); campur.copy(kulit).lerp(gelap, .5 * halus(sin(x * 7) * sin(z * 7 + y * 6), .1, .7) * halus(y, 1.2, 2)); campur.lerp(terang, halus(.95, .5, y)); return campur.lerp(mulut, max(0, min(1, dalam))); }), S(0xffffff, .42, { vertexColors: true }));
  const gading = S(0xfff6dd, .35), putih = S(0xffffff, .18), iris = S(0xffb41f, .25, { emissive: 0xff8a00, emissiveIntensity: .35 }), hitam = S(0x15101f, .2), jambul = S(0xffc93c, .45);
  // Gigi tumpul di tepi mulut supaya tetap ramah.
  const gigi = new THREE.LatheGeometry([[0, -.5], [.05, -.47], [.12, -.3], [.17, -.1], [.17, .08], [0, .1]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
  for (const [x, z, s] of [[-2.5, .3, .9], [-2.36, .82, 1.25], [-1.85, 1.3, .9], [-1.3, 1.42, .8], [-.75, 1.46, .7]]) for (const a of [1, -1]) { const o = pasang(gigi, gading); o.position.set(x, 2.28, a * z); o.scale.setScalar(s); }
  for (const a of [1, -1]) {
    const mata = new THREE.Group(); mata.position.set(-1.08, 3.36, a * 1.08); mata.rotation.y = a * .5; g.add(mata); for (const [r, m, x] of [[.36, putih, 0], [.24, iris, -.17], [.13, hitam, -.3]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.x = x; mata.add(o); } const kilau = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), putih); kilau.position.set(-.41, .08, a * .05); mata.add(kilau);
    // Tanduk melengkung ke belakang.
    const k = new THREE.CatmullRomCurve3([V(.35, 3.1, a * .9), V(.95, 3.85, a * 1.15), V(1.75, 4.25, a * 1.2), V(2.5, 4.2, a * 1.05)]), t = new THREE.TubeGeometry(k, 26, 1, 14), p = t.attributes.position, c = V(0, 0, 0); for (let i = 0; i <= 26; i++) { k.getPointAt(i / 26, c); const r = .3 * (1 - i / 26) ** .8 + .015; for (let j = 0; j <= 14; j++) { const n = i * 15 + j; p.setXYZ(n, c.x + (p.getX(n) - c.x) * r, c.y + (p.getY(n) - c.y) * r, c.z + (p.getZ(n) - c.z) * r); } } t.computeVertexNormals(); pasang(t, gading);
  }
  for (let i = 0; i < 5; i++) { const o = pasang(new THREE.ConeGeometry(.3, .75, 4).scale(1, 1, .35), jambul); o.position.set(-.35 + i * .68, 3.55 - max(0, i - 1) ** 1.5 * .12, 0); o.rotation.z = -.35 - i * .08; o.scale.setScalar(1 - abs(i - 1.5) * .12); }
  return g;
}
function mobilTua(warna) {
  const g = new THREE.Group(), pasang = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  gMobil ||= pahat(adonan([[balok(0, .36, 0, 1, .2, .44, .14), 0], [balok(-.08, .62, 0, .52, .2, .38, .16), .12]]), [-1.12, .08, 0], [1.12, .92, .56], .05);
  pasang(gMobil, S(warna, .4)); const kaca = S(0x24364a, .15), ban = S(0x1d1a22, .8), lampu = S(0xfff2b8, .3);
  for (const a of [1, -1]) { pasang(new THREE.BoxGeometry(.72, .17, .02), kaca).position.set(-.08, .66, a * .375); for (const x of [-.58, .58]) pasang(new THREE.CylinderGeometry(.19, .19, .16, 18).rotateX(PI / 2), ban).position.set(x, .19, a * .38); pasang(new THREE.SphereGeometry(.07, 12, 8), lampu).position.set(.98, .4, a * .27); }
  return g;
}

export function buatRintang(induk, jalur, { tenang = false, naga = 0x39a845 } = {}) {
  const M = new THREE.Matrix4(), O = { p: V(0, 0, 0), maju: V(1, 0, 0), atas: V(0, 1, 0) }, z = V(0, 0, 0), daftar = jalur.isi.map(([jenis, s]) => {
    const g = new THREE.Group(); jalur.di(s, O); z.crossVectors(O.maju, O.atas); g.applyMatrix4(M.makeBasis(O.maju, O.atas, z).setPosition(O.p)); induk.add(g);
    const r = { jenis, s, g, dekat: false, u: 0 }, pasang = (geo, m, bayang = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = bayang; o.receiveShadow = true; g.add(o); return o; };
    if (jenis === 'lumpur') {
      const lumpur = S(0x4a2a14, .16), geo = new THREE.SphereGeometry(1, 48, 10, 0, PI * 2, 0, PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = p.getZ(i), a = Math.atan2(k, x), w = 1 + .09 * sin(a * 5 + s) + .05 * sin(a * 9); p.setXYZ(i, x * 2 * w, .015 + p.getY(i) * (.06 + .025 * sin(x * 9) * cos(k * 7)), max(-1.06, min(1.06, k * 1.02 * w))); } geo.computeVertexNormals(); pasang(geo, lumpur, false);
      for (let i = 0; i < 11; i++) { const o = pasang(new THREE.SphereGeometry(.09 + i % 3 * .05, 12, 8).scale(1.3, .5, 1), lumpur); o.position.set((i % 2 ? 1 : -1) * (.6 + i * .17), .06, (i * 7 % 10 / 5 - 1) * .95); }
    } else if (jenis === 'api') {
      // Landaian melengkung, lalu lingkaran yang menyala.
      const b = new THREE.Shape(); b.moveTo(-4.2, 0); for (let i = 1; i <= 16; i++) b.lineTo(-4.2 + 2.8 * i / 16, .85 * (i / 16) ** 1.6); b.lineTo(-1.4, 0); pasang(new THREE.ExtrudeGeometry(b, { depth: 2, bevelEnabled: false }).translate(0, 0, -1), S(0xffc93c, .5)); for (let i = 0; i < 3; i++) { const u = .35 + i * .22, o = pasang(new THREE.BoxGeometry(.2, .02, 1.96), S(0x2b2350, .6)); o.position.set(-4.2 + 2.8 * u, .85 * u ** 1.6 + .008, 0); o.rotation.z = Math.atan(.85 * 1.6 * u ** .6 / 2.8); }
      pasang(new THREE.TorusGeometry(1.78, .1, 14, 56).rotateY(PI / 2).translate(0, 1.72, 0), S(0x5a4650, .45, { metalness: .5, emissive: 0xff4a00, emissiveIntensity: .35 }));
      for (const a of [1, -1]) pasang(new THREE.CylinderGeometry(.09, .14, 1.9, 12), S(0xf4efe2, .7)).position.set(0, .8, a * 1.88);
      const lidah = new THREE.LatheGeometry([[0, -.12], [.13, -.06], [.17, .08], [.13, .28], [.06, .5], [0, .68]].map(([q, y]) => new THREE.Vector2(q, y)), 12), N = 26; r.api = [[0xff5a12, 1, .8], [0xffd23c, .62, 1]].map(([w, k, o]) => { const m = new THREE.InstancedMesh(lidah, new THREE.MeshBasicMaterial({ color: w, transparent: true, depthWrite: false, opacity: o, fog: false }), N); m.renderOrder = k < 1 ? 3 : 2; m.userData.k = k; m.frustumCulled = false; g.add(m); return m; });
    } else if (jenis === 'naga') { r.kepala = kepalaNaga(naga); g.add(r.kepala); }
    else { r.mobil = [[-.62, 0x5aa9e6], [.62, 0xf28c38]].map(([x, w], i) => { const o = mobilTua(w); o.rotation.y = PI / 2 * (i ? 1 : -1); o.position.x = x; o.scale.setScalar(.98); g.add(o); return o; }); }
    return r;
  });
  const uk = V(1, 1, 1), q = new THREE.Quaternion(), P = V(0, 0, 0), X = V(1, 0, 0), beda = (a, b) => { const p = jalur.panjang; return ((a - b + p * 1.5) % p) - p / 2; };
  return {
    daftar,
    // Tinggi pijakan di atas jalan: landaian lompat dan atap mobil.
    tinggi(s) { let h = 0; for (const r of daftar) { const x = beda(s, r.s); if (r.jenis === 'api' && x > -4.2 && x < -1.4) h = .85 * ((x + 4.2) / 2.8) ** 1.6; else if (r.jenis === 'mobil' && abs(x) < 1.7) h = (.62 - .3 * r.u) * halus(1.7 - abs(x), 0, .85); } return h; },
    lumpur: s => daftar.some(r => r.jenis === 'lumpur' && abs(beda(s, r.s)) < 1.9),
    maju(dt, t, s, tiba) {
      for (const r of daftar) {
        const x = beda(s, r.s), dekat = x > -SETENGAH[r.jenis] - 1.5 && x < SETENGAH[r.jenis]; if (dekat && !r.dekat) tiba?.(r, 'dekat'); r.dekat = dekat;
        const kena = abs(x) < (r.jenis === 'mobil' ? 1.25 : .5); if (kena && !r.kena) tiba?.(r, 'kena'); r.kena = kena;
        if (r.mobil) { r.u += ((abs(x) < 1.3 || x > 0 && x < 9 ? 1 : 0) - r.u) * (1 - exp(-dt * (abs(x) < 1.3 ? 16 : 5))); r.mobil.forEach(m => m.scale.set(.98 + .1 * r.u, .98 - .5 * r.u, .98 + .12 * r.u)); }
        if (r.kepala) { r.u = max(0, r.u - dt * 1.6); if (kena && !tenang) r.u = 1; const k = .05 * sin(r.u * PI * 2) * r.u; r.kepala.scale.set(1 - k, 1 + k, 1 + k); r.kepala.position.y = tenang ? 0 : .03 * sin(t * 1.6); }
        if (r.api) for (const m of r.api) { for (let i = 0; i < m.count; i++) { const a = i / m.count * PI * 2, f = tenang ? 1 : .85 + .3 * sin(t * 11 + i * 2.7) + .16 * sin(t * 17 + i * 5.1), c = cos(a), d = sin(a); q.setFromAxisAngle(X, Math.atan2(c, d * .75 + .55)); m.setMatrixAt(i, M.compose(P.set(m.userData.k < 1 ? .05 : 0, 1.72 + d * 1.8, c * 1.8), q, uk.set(m.userData.k * 1.2, m.userData.k * f, m.userData.k * 1.2))); } m.instanceMatrix.needsUpdate = true; }
      }
    }
  };
}

// Rintangan monster truck di atas jalur melengkung: kubangan lumpur, lompatan lingkaran api, terowongan kepala naga, mobil tua yang diremukkan, mulut hiu, palu busa, dan air terjun.
// Tidak ada yang melukai truk. Naga, hiu, dan palu menutup jalan sampai tantangannya dijawab; yang lain mengubah rasa jalannya.
import * as THREE from 'three';
import { telur, balok, adonan, pahat } from './pahat3d.js';

const { PI, sin, cos, min, max, abs, exp } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), S = (color, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o }), halus = THREE.MathUtils.smoothstep;
const mewarnai = (g, f) => { const p = g.attributes.position, c = [], w = new THREE.Color(); for (let i = 0; i < p.count; i++) { w.set(f(p.getX(i), p.getY(i), p.getZ(i))); c.push(w.r, w.g, w.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
export const NAMA = { mobil: ['Lompat ke mobil tua, remukkan!', 'Jump on the old cars! Crush them!'], air: ['Mandi di air terjun!', 'Shower in the waterfall!'] };
export const SETENGAH = { lumpur: 2, api: 4.2, naga: 2.9, mobil: 1.9, hiu: 3, palu: 1.2, air: 1 };

let gNaga, gMobil, gHiu, gRahang;
// Kepala naga: mulutnya menganga ke arah datangnya truk, dan jalan menembus sampai ke leher.
function kepalaNaga(warna) {
  const g = new THREE.Group(), pasang = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  gNaga ||= pahat(adonan([[telur(.5, 1.7, 0, 1.75, 1.75, 1.85), 0], [telur(-1.15, 2.62, 0, 1.45, .62, 1.5), .5], [telur(-2.1, 2.72, 0, .7, .55, 1.1), .35], [telur(-.95, .1, 0, 1.95, .72, 2.05), .5], [telur(2.1, 1.35, 0, 1.1, 1.55, 1.7), .5], [telur(-.75, 3.25, .95, .62, .55, .5), .25], [telur(-2.45, 3.1, .5, .3, .24, .26), .18], [balok(0, .85, 0, 6, 1.42, 1.34, .55), .16, 1], [telur(-2.7, 3.16, .52, .16, .1, .11), .06, 1]]), [-3.2, -.8, 0], [3.4, 4, 2.3], .11);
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

// Hiu: rahang atas berengsel di belakang, rahang bawah diam. Mulutnya mengatup berirama dan selalu terbuka saat truk datang.
function kepalaHiu() {
  const g = new THREE.Group(), atas = new THREE.Group(), pasang = (geo, m, induk = atas) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; induk.add(o); return o; }; atas.position.set(2, .9, 0); g.add(atas);
  gHiu ||= pahat(adonan([[telur(.55, 1.75, 0, 2.2, 1.5, 1.85), 0], [telur(-1.55, 2.6, 0, 1.75, .62, 1.35), .55], [telur(2.4, 1.3, 0, 1.15, 1.25, 1.62), .5], [telur(.75, 3.25, 0, .8, .5, .2), .3], [telur(1.12, 3.75, 0, .42, .62, .13), .2], [balok(0, .72, 0, 6, 1.52, 1.36, .5), .14, 1]]), [-3.4, -.6, 0], [3.6, 4.5, 2.1], .11);
  gRahang ||= pahat(adonan([[telur(-.5, -.1, 0, 2.5, .62, 2.05), 0], [balok(0, .9, 0, 6, 1.4, 1.36, .4), .12, 1]]), [-3.2, -.85, 0], [2.3, .75, 2.2], .11);
  const punggung = new THREE.Color(0x3f7fb0), perut = new THREE.Color(0xf2f7fa), mulut = new THREE.Color(0xb8324a), c = new THREE.Color(), kulit = S(0xffffff, .35, { vertexColors: true });
  const warnai = (x, y, z) => c.copy(perut).lerp(punggung, halus(y + .16 * x, 1.75, 2.3)).lerp(mulut, halus(1.46, 1.38, abs(z)) * halus(2.4, 2.24, y) * halus(1.1, .5, x));
  pasang(mewarnai(gHiu.clone(), warnai), kulit).position.set(-2, -.9, 0); pasang(mewarnai(gRahang.clone(), (x, y, z) => c.copy(perut).lerp(mulut, halus(1.46, 1.38, abs(z)))), kulit, g);
  const gigi = new THREE.ConeGeometry(.17, .46, 4).rotateX(PI), bawah = new THREE.ConeGeometry(.15, .38, 4), gading = S(0xffffff, .3), putih = S(0xffffff, .18), hitam = S(0x15101f, .2), insang = S(0x24507a, .5);
  for (const a of [1, -1]) {
    for (const [x, z, s] of [[-2.75, .22, 1], [-2.6, .62, 1.15], [-2.25, .98, 1.1], [-1.75, 1.22, 1], [-1.25, 1.38, .95], [-.75, 1.45, .85]]) { const o = pasang(gigi, gading); o.position.set(x - 2, 2.2 - .9, a * z); o.scale.setScalar(s); }
    for (let i = 0; i < 5; i++) { const o = pasang(bawah, gading, g); o.position.set(-2.3 + i * .5, .36 + .05 * i, a * (1.38 + .28 * sin(PI * (i + .8) / 5.6))); }
    const mata = new THREE.Group(); mata.position.set(-3.05, 2.25, a * 1.16); mata.rotation.y = a * .75; atas.add(mata); for (const [r, m, x] of [[.27, putih, 0], [.17, hitam, -.15]]) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); o.position.x = x; mata.add(o); } const kilau = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), putih); kilau.position.set(-.3, .08, 0); mata.add(kilau);
    for (let i = 0; i < 3; i++) { const o = pasang(new THREE.CapsuleGeometry(.045, .62, 4, 8), insang); o.position.set(-.95 + i * .34, .95, a * (1.83 - i * .07)); o.rotation.z = .2; }
  }
  // Kolam di tanah dengan buih di tepinya.
  const air = pasang(new THREE.CircleGeometry(3.6, 40).rotateX(-PI / 2).scale(1, 1, .92), S(0x2fa7d8, .12), g); air.position.y = -.235; air.castShadow = false; const buih = pasang(new THREE.TorusGeometry(3.55, .09, 8, 48).rotateX(PI / 2).scale(1, .6, .92), S(0xf4fcff, .6), g); buih.position.y = -.22;
  g.userData.atas = atas; return g;
}
const matAir = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float t; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ float a=n(vec2(u.x*16.,u.y*2.4+t*3.2))*.6+n(vec2(u.x*34.,u.y*4.+t*4.6))*.4, buih=smoothstep(.55,.8,a)+smoothstep(.22,0.,u.y)*.7; gl_FragColor=vec4(mix(vec3(.25,.68,.9),vec3(1.),clamp(buih,0.,1.)),(.5+.4*buih)*smoothstep(0.,.05,min(u.x,1.-u.x)));\n#include <colorspace_fragment>\n }` });

// Lidah api berjajar. letak(i, P) mengisi titik dan mengembalikan sudut miringnya.
export function buatApi(g, N, letak, besar = 1) {
  const lidah = new THREE.LatheGeometry([[0, -.12], [.13, -.06], [.17, .08], [.13, .28], [.06, .5], [0, .68]].map(([q, y]) => new THREE.Vector2(q, y)), 10), M = new THREE.Matrix4(), q = new THREE.Quaternion(), P = V(0, 0, 0), uk = V(1, 1, 1), X = V(1, 0, 0);
  const lapis = [[0xff5a12, 1, .8], [0xffd23c, .62, 1]].map(([w, k, o]) => { const m = new THREE.InstancedMesh(lidah, new THREE.MeshBasicMaterial({ color: w, transparent: true, depthWrite: false, opacity: o, fog: false }), N); m.renderOrder = k < 1 ? 3 : 2; m.userData.k = k; m.frustumCulled = false; g.add(m); return m; });
  return (t, nyala, tenang) => { for (const m of lapis) { m.visible = nyala > .02; if (!m.visible) continue; for (let i = 0; i < N; i++) { const k = m.userData.k * besar, f = tenang ? 1 : .85 + .3 * sin(t * 9 + i * 2.7) + .16 * sin(t * 14 + i * 5.1); q.setFromAxisAngle(X, letak(i, P)); if (m.userData.k < 1) P.x += .05; m.setMatrixAt(i, M.compose(P, q, uk.set(k * 1.2 * nyala, k * f * nyala, k * 1.2 * nyala))); } m.instanceMatrix.needsUpdate = true; } };
}
// Lampu jalan: segi delapan merah berarti tunggu, segitiga hijau berarti jalan.
function buatLampu(g, x, sisi) {
  const tiang = new THREE.Group(); tiang.position.set(x, 0, -1.9 * sisi); tiang.rotation.y = sisi < 0 ? PI : 0; g.add(tiang); const isi = (geo, m, y, z = 0) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.position.set(0, y, z); tiang.add(o); return o; };
  isi(new THREE.CylinderGeometry(.07, .09, 2.2, 10), S(0x2b2350, .5), .85); isi(new THREE.BoxGeometry(.72, 1.4, .22), S(0x2b2350, .5), 2.5); const merah = S(0x5a1a22, .4, { emissive: 0xff2030, emissiveIntensity: 0 }), hijau = S(0x14401f, .4, { emissive: 0x25ff5a, emissiveIntensity: 0 });
  isi(new THREE.CylinderGeometry(.25, .25, .1, 8).rotateY(PI / 8).rotateX(PI / 2), merah, 2.83, .12); isi(new THREE.CylinderGeometry(.27, .27, .1, 3).rotateY(PI / 2).rotateX(PI / 2), hijau, 2.17, .12);
  return aman => { merah.emissiveIntensity = aman ? 0 : 1.3; hijau.emissiveIntensity = aman ? 1.3 : 0; };
}

export function buatRintang(induk, jalur, { tenang = false, naga = 0x39a845 } = {}) {
  const M = new THREE.Matrix4(), O = { p: V(0, 0, 0), maju: V(1, 0, 0), atas: V(0, 1, 0) }, z = V(0, 0, 0), daftar = jalur.isi.map(([jenis, s]) => {
    const g = new THREE.Group(); jalur.di(s, O); z.crossVectors(O.maju, O.atas); g.applyMatrix4(M.makeBasis(O.maju, O.atas, z).setPosition(O.p)); induk.add(g);
    const r = { jenis, s, g, dekat: false, u: 0, lewat: false, laju: 1, fase: s }, pasang = (geo, m, bayang = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = bayang; o.receiveShadow = true; g.add(o); return o; };
    if (jenis === 'lumpur') {
      const lumpur = S(0x4a2a14, .16), geo = new THREE.SphereGeometry(1, 48, 10, 0, PI * 2, 0, PI / 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = p.getZ(i), a = Math.atan2(k, x), w = 1 + .09 * sin(a * 5 + s) + .05 * sin(a * 9); p.setXYZ(i, x * 2 * w, .015 + p.getY(i) * (.06 + .025 * sin(x * 9) * cos(k * 7)), max(-1.06, min(1.06, k * 1.02 * w))); } geo.computeVertexNormals(); pasang(geo, lumpur, false);
      for (let i = 0; i < 11; i++) { const o = pasang(new THREE.SphereGeometry(.09 + i % 3 * .05, 12, 8).scale(1.3, .5, 1), lumpur); o.position.set((i % 2 ? 1 : -1) * (.6 + i * .17), .06, (i * 7 % 10 / 5 - 1) * .95); }
    } else if (jenis === 'api') {
      // Landaian melengkung, lalu lingkaran yang menyala.
      const b = new THREE.Shape(); b.moveTo(-4.2, 0); for (let i = 1; i <= 16; i++) b.lineTo(-4.2 + 2.8 * i / 16, .85 * (i / 16) ** 1.6); b.lineTo(-1.4, 0); pasang(new THREE.ExtrudeGeometry(b, { depth: 2, bevelEnabled: false }).translate(0, 0, -1), S(0xffc93c, .5)); for (let i = 0; i < 3; i++) { const u = .35 + i * .22, o = pasang(new THREE.BoxGeometry(.2, .02, 1.96), S(0x2b2350, .6)); o.position.set(-4.2 + 2.8 * u, .85 * u ** 1.6 + .008, 0); o.rotation.z = Math.atan(.85 * 1.6 * u ** .6 / 2.8); }
      pasang(new THREE.TorusGeometry(1.78, .1, 14, 56).rotateY(PI / 2).translate(0, 2.35, 0), S(0x5a4650, .45, { metalness: .5, emissive: 0xff4a00, emissiveIntensity: .35 }));
      for (const a of [1, -1]) pasang(new THREE.CylinderGeometry(.09, .14, 2.6, 12), S(0xf4efe2, .7)).position.set(0, 1.1, a * 1.88);
      r.apiMaju = buatApi(g, 26, (i, P) => { const a = i / 26 * PI * 2; P.set(0, 2.35 + sin(a) * 1.8, cos(a) * 1.8); return Math.atan2(cos(a), sin(a) * .75 + .55); });
    } else if (jenis === 'naga') { r.kepala = kepalaNaga(naga); g.add(r.kepala); r.nyala = 1; r.sisa = 1; r.pagar = buatApi(g, 9, (i, P) => { P.set(-3.35, .1, (i - 4) * .27); return 0; }, 2.1); }
    else if (jenis === 'hiu') { r.kepalaHiu = kepalaHiu(); g.add(r.kepalaHiu); r.lampu = buatLampu(g, -4.4, z.z < 0 ? -1 : 1); r.u = 1; }
    else if (jenis === 'palu') {
      const besi = S(0x2b2350, .5), kuning = S(0xffc93c, .4), merah = S(0xe8404f, .55); r.lampu = buatLampu(g, -2.3, z.z < 0 ? -1 : 1); r.palu = new THREE.Group(); r.palu.position.y = 4.35; g.add(r.palu);
      for (const x of [-.95, .95]) { for (const a of [1, -1]) pasang(new THREE.CylinderGeometry(.09, .12, 4.4, 12).translate(0, 2.15, 0), kuning).position.set(x, 0, a * 1.36); pasang(new THREE.CylinderGeometry(.1, .1, 2.9, 12).rotateX(PI / 2), kuning).position.set(x, 4.35, 0); } pasang(new THREE.CylinderGeometry(.1, .1, 2.1, 12).rotateZ(PI / 2), besi).position.y = 4.35;
      const isi = (geo, m, y, z = 0) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; o.position.set(0, y, z); r.palu.add(o); }; isi(new THREE.CylinderGeometry(.075, .075, 2.7, 12), besi, -1.35); isi(new THREE.CylinderGeometry(.52, .52, 1.05, 28).rotateX(PI / 2), merah, -2.95); for (const a of [1, -1]) isi(new THREE.SphereGeometry(.56, 26, 14).scale(1, 1, .5), kuning, -2.95, a * .56);
    } else if (jenis === 'air') {
      const batu = S(0x8d8a86, .95, { flatShading: true }), lumut = S(0x5f9d3c, .9, { flatShading: true }), geo = new THREE.IcosahedronGeometry(.62, 1); for (const a of [1, -1]) for (let i = 0; i < 6; i++) { const o = pasang(geo, i > 3 ? lumut : batu); o.position.set(.12 * sin(i * 3), .1 + i * .52, a * (1.85 - i * .035)); o.scale.set(1.05 - i * .04, .8, 1 - i * .05); o.rotation.set(i, i * 2, i * .7); }
      for (let i = 0; i < 6; i++) { const o = pasang(geo, i % 2 ? lumut : batu); o.position.set(0, 3.25 + .12 * sin(i * 2), -1.7 + i * .68); o.scale.set(1.1, .62, .85); o.rotation.set(i * 1.3, i, i); }
      const tirai = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.1).rotateY(PI / 2), matAir); tirai.position.set(0, 1.55, 0); tirai.renderOrder = 3; g.add(tirai); const genang = pasang(new THREE.CircleGeometry(1, 32).rotateX(-PI / 2).scale(1.2, 1, 1.1), S(0x6cc7ea, .1, { transparent: true, opacity: .7 }), false); genang.position.y = .014;
    } else { r.mobil = [[-.62, 0x5aa9e6], [.62, 0xf28c38]].map(([x, w], i) => { const o = mobilTua(w); o.rotation.y = PI / 2 * (i ? 1 : -1); o.position.x = x; o.scale.setScalar(.98); g.add(o); return o; }); }
    return r;
  });
  const beda = (a, b) => { const p = jalur.panjang; return ((a - b + p * 1.5) % p) - p / 2; };
  return {
    daftar,
    // Tinggi pijakan di atas jalan: landaian lompat dan atap mobil.
    tinggi(s) { let h = 0; for (const r of daftar) { const x = beda(s, r.s); if (r.jenis === 'api' && x > -4.2 && x < -1.4) h = .85 * ((x + 4.2) / 2.8) ** 1.6; else if (r.jenis === 'mobil' && abs(x) < 1.7) h = (.62 - .3 * r.u) * halus(1.7 - abs(x), 0, .85); } return h; },
    // Setiap putaran semua rintangan disiapkan lagi; putaran kedua iramanya sedikit lebih cepat.
    ulang(putaran) { for (const r of daftar) { r.lewat = r.dibuka = false; r.gigit = 0; r.sisa = 1; r.laju = 1 + putaran * .3; } },
    lumpur: s => daftar.some(r => r.jenis === 'lumpur' && abs(beda(s, r.s)) < 1.9),
    maju(dt, t, s, tiba) {
      for (const r of daftar) {
        const x = beda(s, r.s), dekat = x > (r.jenis === 'mobil' ? -8 : -SETENGAH[r.jenis] - 1.5) && x < SETENGAH[r.jenis]; if (dekat && !r.dekat) tiba?.(r, 'dekat'); r.dekat = dekat;
        const kena = abs(x) < (r.jenis === 'mobil' ? 1.25 : .5); if (kena && !r.kena) tiba?.(r, 'kena'); r.kena = kena;
        if (r.mobil) { r.u += ((abs(x) < 1.3 || x > 0 && x < 9 ? 1 : 0) - r.u) * (1 - exp(-dt * (abs(x) < 1.3 ? 16 : 5))); r.mobil.forEach(m => m.scale.set(.98 + .1 * r.u, .98 - .5 * r.u, .98 + .12 * r.u)); }
        if (r.kepala) { r.u = max(0, r.u - dt * 1.6); if (kena && !tenang) r.u = 1; const k = .05 * sin(r.u * PI * 2) * r.u; r.kepala.scale.set(1 - k, 1 + k, 1 + k); r.kepala.position.y = tenang ? 0 : .03 * sin(t * 1.6); r.nyala += (r.sisa - r.nyala) * (1 - exp(-dt * 6)); r.pagar(t, r.nyala, tenang); }
        if (r.kepalaHiu) {
          // Membuka dan mengatup berirama. Saat truk dipersilakan lewat, mulutnya terbuka terus sampai truk keluar.
          r.fase += dt * r.laju / 3.4; if (r.lewat && x > 3.4) r.lewat = false; const w = r.fase % 1, buka = r.lewat || r.dibuka ? 1 : r.gigit > 0 ? 0 : w < .58 ? 1 : 0; r.gigit = max(0, (r.gigit || 0) - dt);
          r.u += (buka - r.u) * (1 - exp(-dt * (buka ? 7 : 11))); r.kepalaHiu.userData.atas.rotation.z = (1 - r.u) * .3 - .02; r.aman = r.dibuka || w > .03 && w < .46; r.lampu(r.aman || r.lewat);
        }
        if (r.palu) {
          r.fase += dt * r.laju * 1.25; if (r.lewat && x > 2) r.lewat = false; const ayun = 1.08 * sin(r.fase), tuju = r.lewat || r.dibuka ? (r.arah ||= Math.sign(ayun) || 1) * 1.08 : r.gigit > 0 ? 0 : ayun; if (!r.lewat && !r.dibuka) r.arah = 0; r.gigit = max(0, (r.gigit || 0) - dt);
          r.ayun = (r.ayun ?? ayun) + (tuju - (r.ayun ?? ayun)) * (1 - exp(-dt * 12)); r.palu.rotation.x = r.ayun; r.aman = r.dibuka || abs(ayun) > .55 && abs(sin(r.fase + .5 * r.laju)) > .5; r.lampu(r.aman || r.lewat);
        }
        if (r.jenis === 'air') matAir.uniforms.t.value = tenang ? 0 : t;
        r.apiMaju?.(t, 1, tenang);
      }
    }
  };
}

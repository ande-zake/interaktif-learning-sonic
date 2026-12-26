// Makhluk dan perahu yang bergerak: gajah, penyu, lumba-lumba, ikan karang, bekantan, angsa, warak ngendog, dan perahu jalur.
// Semua menghadap ke x positif. Bentuknya disederhanakan dan dibuat sendiri.
import * as THREE from 'three';
import { V, S, tenang } from './arena3d.js';
import { kawanan, tali, KOTAK } from './khas3d.js';
import { pahat, adonan, telur, batang } from './pahat3d.js';

const { sin, cos, abs, min, max, PI, floor } = Math, halus = THREE.MathUtils.smoothstep, W4 = [0xe83e52, 0x1f7fd0, 0xf3b71d, 0x0d8f80];
const BULAT = new THREE.SphereGeometry(1, 16, 11), simpan = new Map(), sekali = (k, f) => { if (!simpan.has(k)) simpan.set(k, f()); return simpan.get(k); };
const bagian = (induk, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; induk.add(m); return m; };
// Lebur beberapa bentuk berwarna menjadi satu. daftar: [[geometri, warna atau fungsi(x, y, z)]].
export function gabung(daftar) {
  const pos = [], nor = [], col = [], idx = [], c = new THREE.Color();
  for (const [g, w] of daftar) { const o = pos.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); c.set(typeof w === 'function' ? w(p.getX(i), p.getY(i), p.getZ(i)) : w); col.push(c.r, c.g, c.b); } if (g.index) for (const i of g.index.array) idx.push(i + o); else for (let i = 0; i < p.count; i++) idx.push(i + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
const B = (r, x, y, z, a = 1, b = 1, c = 1) => new THREE.SphereGeometry(r, 14, 10).scale(a, b, c).translate(x, y, z);
const pipa = (titik, r, n = 14, k = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map(p => V(...p))), n, r, k);
const warnai = (g, f) => { const p = g.attributes.position, n = g.attributes.normal, d = [], c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.set(f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i))); d.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(d, 3)); return g; };

/* ---------- gajah ---------- */
// Tinggi kira-kira 2 satuan. belalai: 0 menggantung, 1 terangkat.
export function buatGajah(scene, s = 1, warna = 0x8d8f9c) {
  const g = new THREE.Group(), kulit = S(warna, .85), gelap = S(0x241f2b, .4), putih = S(0xfff6e2, .5); scene.add(g); g.scale.setScalar(s); const T = (...a) => bagian(g, ...a);
  T(sekali('gajah', () => pahat(adonan([[telur(0, 1.24, 0, .95, .6, .55), 0], [telur(.4, 1.36, 0, .58, .55, .48), .2], [telur(1.04, 1.6, 0, .42, .45, .37), .24], [telur(1.02, 1.92, .15, .22, .18, .17), .14], [telur(1.34, 1.4, 0, .22, .28, .2), .16], [batang([-.88, 1.45, 0], [-1.08, .72, 0], .05, .03), .06]]), [-1.25, .5, 0], [1.7, 2.2, .75], .07)), kulit);
  const geoBelalai = sekali('belalai', () => pahat(adonan([[batang([-.12, .06, 0], [.2, -.3, 0], .2, .16), 0], [batang([.2, -.3, 0], [.3, -.75, 0], .16, .12), .08], [batang([.3, -.75, 0], [.24, -1.08, 0], .12, .09), .06], [batang([.24, -1.08, 0], [.42, -1.22, 0], .09, .075), .05]]), [-.4, -1.4, 0], [.6, .34, .3], .05)), geoTelinga = sekali('telinga', () => new THREE.SphereGeometry(1, 18, 12).scale(.44, .52, .05).translate(-.3, -.12, 0)), geoKaki = sekali('kaki', () => gabung([[new THREE.CylinderGeometry(.2, .19, .8, 12).translate(0, -.42, 0), '#fff'], [B(.21, 0, -.02, 0), '#fff']]));
  const belalai = T(geoBelalai, kulit, [1.36, 1.5, 0]), telinga = [-1, 1].map(z => T(geoTelinga, S(new THREE.Color(warna).multiplyScalar(.9).getHex(), .85), [.96, 1.74, z * .36])), kaki = [[.5, .3], [.5, -.3], [-.56, .3], [-.56, -.3]].map(([x, z]) => T(geoKaki, kulit, [x, .84, z]));
  for (const z of [-1, 1]) { T(BULAT, gelap, [1.3, 1.72, z * .29], [.045, .055, .035]); if (s > .8) T(sekali('gading', () => pipa([[0, 0, 0], [.2, -.16, 0], [.42, -.1, 0]], .045)), putih, [1.36, 1.3, z * .2]); }
  let naik = 0, fase = 0;
  return { g, ujung: () => belalai.localToWorld(V(.44, -1.22, 0)), maju(dt, t, jalan = 0, mau = 0) { naik += (mau - naik) * min(1, dt * 5); fase += dt * jalan; const a = tenang ? 0 : 1; belalai.rotation.z = naik * 2.35 + a * .1 * sin(t * 1.3 + s * 9) * (1 - naik); telinga.forEach((m, i) => { m.rotation.y = (i ? -1 : 1) * (.5 + a * .22 * sin(t * 2.1 + s * 5)); }); kaki.forEach((m, i) => { m.rotation.z = jalan ? .42 * sin(fase * 5 + [0, PI, PI, 0][i]) : m.rotation.z * .85; }); g.position.y = (g.userData.y || 0) + (jalan ? .05 * s * abs(sin(fase * 5)) : 0); } };
}

/* ---------- penyu ---------- */
export function buatPenyu(scene, s = 1) {
  const g = new THREE.Group(); scene.add(g); g.scale.setScalar(s); const kulit = S(0x6fa06a, .6), T = (...a) => bagian(g, ...a), cangkang = [];
  T(sekali('penyu', () => warnai(pahat(telur(0, .06, 0, 1, .4, .82), [-1.15, -.5, 0], [1.15, .6, .95], .06), (x, y, z, n) => y < -.05 ? 0xf1dfae : 0x7a5a30)), S(0xffffff, .5, { vertexColors: true }));
  for (const [x, z, k] of [[.05, 0, .3], [.56, 0, .23], [-.48, 0, .25], [.32, .42, .22], [-.2, .46, .24], [-.62, .36, .16], [.32, -.42, .22], [-.2, -.46, .24], [-.62, -.36, .16]]) cangkang.push({ p: [x, .06 + .4 * Math.sqrt(max(0, 1 - x * x - (z / .82) ** 2)), z], s: [k, .06, k], r: [z * .75, 0, -x * .5], w: [0xb98a45, 0xa87a3a, 0xc79a52][cangkang.length % 3] }); kawanan(g, new THREE.SphereGeometry(1, 6, 6), S(0xffffff, .5), cangkang, false);
  T(BULAT, kulit, [1.16, .14, 0], [.32, .23, .22]); T(BULAT, kulit, [.95, .06, 0], [.24, .16, .17]); for (const z of [-1, 1]) T(BULAT, S(0x1c1722, .3), [1.3, .22, z * .155], [.05, .06, .04]);
  const sirip = (x, z, p, l) => { const i = new THREE.Group(); i.position.set(x, 0, z); g.add(i); bagian(i, new THREE.SphereGeometry(1, 16, 8).scale(l * .42, .07, p / 2).translate(-p * .22, 0, Math.sign(z) * p / 2), kulit); return i; }, d = [-1, 1].map(z => sirip(.55, z * .55, 1.25, .8)), b = [-1, 1].map(z => sirip(-.75, z * .4, .6, .6));
  return { g, maju(t, kuat = 1, laju = 1) { const a = tenang ? .1 : .5 * kuat * sin(t * 2.6 * laju); d.forEach((m, i) => { m.rotation.x = (i ? 1 : -1) * a; }); b.forEach((m, i) => { m.rotation.x = (i ? -1 : 1) * a * .5; }); } };
}

/* ---------- lumba-lumba ---------- */
export function buatLumba(scene, n) {
  const g = sekali('lumba', () => warnai(pahat(adonan([[batang([-.55, 0, 0], [.35, .06, 0], .15, .27), 0], [telur(.45, .05, 0, .42, .25, .24), .14], [batang([.8, -.02, 0], [1.06, -.04, 0], .075, .05), .07], [batang([-.55, 0, 0], [-1.05, .02, 0], .14, .05), .1], [telur(-1.18, .03, .2, .13, .035, .24), .06], [telur(-.02, .38, 0, .13, .2, .03), .06], [telur(.28, -.18, .3, .12, .035, .2), .06]]), [-1.4, -.45, 0], [1.2, .65, .55], .045), (x, y, z, k) => y < -.03 && k < .25 ? 0xe9f1f4 : 0x5f86a6)), m = new THREE.InstancedMesh(g, S(0xffffff, .28, { vertexColors: true }), n); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m;
}

/* ---------- ikan karang ---------- */
// Tiga corak: badut jingga, biru berekor kuning, dan kuning bergaris.
const CORAK = [x => abs(x - .1) < .035 || abs(x + .1) < .03 ? 0xffffff : abs(x - .1) < .06 || abs(x + .1) < .05 ? 0x2a1c22 : 0xff7a1a, (x, y) => x < -.2 ? 0xffd23f : y > .1 ? 0x17348f : 0x2f7cf0, x => abs(x - .16) < .035 ? 0x2a2230 : abs(x + .05) < .03 ? 0xffffff : 0xffcf2e];
const bentukIkan = k => sekali('ikan' + k, () => gabung([[new THREE.SphereGeometry(1, 22, 12).rotateZ(PI / 2).scale(.3, k === 2 ? .24 : .17, .085), CORAK[k]], [new THREE.SphereGeometry(1, 8, 8).scale(.11, .14, .018).translate(-.35, 0, 0), x => CORAK[k](x, 0)], [new THREE.SphereGeometry(1, 8, 6).scale(.14, .07, .015).translate(-.02, k === 2 ? .24 : .17, 0), x => CORAK[k](x, .2)], [B(.025, .19, .04, .066), 0x17131f], [B(.025, .19, .04, -.066), 0x17131f]]));
// tempat: [[x, y, z, banyak, corak, sebar, laju]]. Tiap kawanan berenang memutar.
export function buatIkan(scene, tempat, bahan = {}) {
  const semua = tempat.map(([x, y, z, n, k, r = 1.2, v = .5], j) => { const m = new THREE.InstancedMesh(bentukIkan(k), S(0xffffff, .45, { vertexColors: true, ...bahan }), n); m.frustumCulled = false; scene.add(m); return { m, x, y, z, n, r, v, j }; }), o = new THREE.Object3D();
  return { maju(t, px, pz) { for (const k of semua) { k.m.visible = pz === undefined ? abs(k.x - px) < 26 : abs(k.x - px) + abs(k.z - pz) < 48; if (!k.m.visible) continue; for (let i = 0; i < k.n; i++) { const a = (tenang ? 0 : t * k.v) + i * 2.4 + k.j, r = k.r * (.55 + (i * 37 % 10) / 14), arah = -a - PI / 2; o.position.set(k.x + r * 1.7 * cos(a), k.y + ((i * 29 % 10) / 10 - .5) * k.r * .9 + (tenang ? 0 : .1 * sin(t * 1.4 + i)), k.z + r * .7 * sin(a)); o.rotation.set(0, arah + (tenang ? 0 : .18 * sin(t * 8 + i)), 0); o.scale.setScalar(1.1 + (i * 13 % 7) * .09); o.updateMatrix(); k.m.setMatrixAt(i, o.matrix); } k.m.instanceMatrix.needsUpdate = true; } } };
}

/* ---------- bekantan dan angsa ---------- */
// Bekantan duduk: bulunya jingga, hidungnya panjang.
export const bentukBekantan = () => sekali('bekantan', () => gabung([[B(.34, 0, .36, 0, .95, 1.1, .95), (x, y, z) => x > .12 ? 0xf0d9ae : 0xc96f34], [B(.25, .06, .86, 0), 0xc4632c], [B(.2, .15, .83, 0, .8, .95, .95), 0xeab98c], [B(.075, .36, .76, 0, .9, 1.7, .8), 0xe09a72], [B(.032, .29, .93, .085), 0x1c1420], [B(.032, .29, .93, -.085), 0x1c1420], [B(.06, .02, .9, .25, .6, 1, .6), 0xeab98c], [B(.06, .02, .9, -.25, .6, 1, .6), 0xeab98c], [pipa([[.1, .55, .26], [.32, .36, .34], [.38, .2, .2]], .065), 0xb9602f], [pipa([[.1, .55, -.26], [.32, .36, -.34], [.38, .2, -.2]], .065), 0xb9602f], [pipa([[0, .12, .26], [.34, .24, .32], [.46, .02, .28]], .08), 0xa9a39a], [pipa([[0, .12, -.26], [.34, .24, -.32], [.46, .02, -.28]], .08), 0xa9a39a], [pipa([[-.28, .16, 0], [-.55, -.05, 0], [-.62, -.5, 0], [-.52, -.95, 0]], .045), 0xf3ead8]]));
export const bentukAngsa = () => sekali('angsa', () => gabung([[B(.5, 0, .2, 0, 1.05, .52, .6), 0xfffdf6], [B(.3, -.42, .34, 0, 1.1, .5, .5), 0xf4f1e6], [B(.38, -.05, .32, .2, 1, .5, .36), 0xf7f4ea], [B(.38, -.05, .32, -.2, 1, .5, .36), 0xf7f4ea], [pipa([[.36, .24, 0], [.62, .5, 0], [.52, .9, 0], [.62, 1.16, 0], [.78, 1.12, 0]], .085, 18), 0xfffdf6], [B(.13, .74, 1.13, 0, 1.15, .95, .9), 0xfffdf6], [new THREE.ConeGeometry(.06, .22, 8).rotateZ(-PI / 2).translate(.96, 1.1, 0), 0xf0861f], [B(.05, .87, 1.17, 0), 0x2a2230], [B(.022, .8, 1.18, .1), 0x17131f], [B(.022, .8, 1.18, -.1), 0x17131f]]));

/* ---------- warak ngendog ---------- */
// Hewan khayal dari Semarang: bulunya warna-warni dan bertelur.
export function buatWarak(scene, s = 1) {
  const g = new THREE.Group(); scene.add(g); g.scale.setScalar(s); const T = (...a) => bagian(g, ...a), bulu = [], W = [0xe83e52, 0xffd23f, 0x2f9e55, 0xfffaf0, 0x2f7cf0];
  T(sekali('warak', () => pahat(adonan([[telur(-.1, .82, 0, .88, .4, .38), 0], [batang([.55, .95, 0], [.95, 1.42, 0], .25, .2), .2], [telur(1.16, 1.52, 0, .34, .2, .22), .12], [batang([-.85, .95, 0], [-1.25, 1.5, 0], .13, .06), .14], ...[.45, -.62].map(x => [batang([x, .7, .22], [x, .08, .26], .13, .11), .1])]), [-1.5, -.1, 0], [1.6, 1.9, .6], .06)), S(0xe83e52, .7));
  for (let r = 0; r < 11; r++) for (let k = 0; k < 9; k++) { const u = -.8 + r * .145, a = (k - 4) * .36, l = 1 - ((u + .1) / 1) ** 2; bulu.push({ p: [u, .8 + .42 * cos(a) * Math.sqrt(max(.1, l)), .41 * sin(a) * Math.sqrt(max(.1, l))], s: [.085, .3, .085], r: [a, 0, .95], w: W[(r + 5) % 5] }); } for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { const a = k * PI / 3 + r * .5; bulu.push({ p: [.55 + r * .1 + .12 * cos(a) * -.6, 1 + r * .115 + .12 * cos(a) * .6, .24 * sin(a)], s: [.07, .24, .07], r: [sin(a), 0, .9], w: W[r % 5] }); }
  kawanan(g, new THREE.ConeGeometry(1, 1, 6), S(0xffffff, .8), bulu, false);
  for (const z of [-1, 1]) { T(BULAT, S(0xffffff, .3), [1.22, 1.68, z * .15], [.1, .11, .07]); T(BULAT, S(0x1c1420, .3), [1.29, 1.69, z * .185], [.045, .055, .04]); T(new THREE.ConeGeometry(.055, .32, 8), S(0xf3b71d, .4), [1, 1.84, z * .13], [1, 1, 1], [0, 0, .4]); } T(new THREE.BoxGeometry(.36, .05, .3), S(0xfffaf0, .5), [1.32, 1.42, 0]); T(BULAT, S(0xf3b71d, .4), [-1.28, 1.6, 0], [.13, .17, .13]);
  return { g };
}

/* ---------- perahu jalur ---------- */
// Perahu panjang dengan penari cilik di haluan. isi(n) mengatur banyaknya pendayung.
export function buatJalur(scene, n, warna, s = 1, kedua = 0xf3b71d) {
  const g = new THREE.Group(), P = n * .56 + 2.2, geo = new THREE.SphereGeometry(1, 34, 12, 0, PI * 2, PI * .5, PI * .5), p = geo.attributes.position, c = [], w = new THREE.Color(); scene.add(g); g.scale.setScalar(s);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * P / 2, y * .42 + .75 * abs(x) ** 6, p.getZ(i) * .46 * (1 - .3 * x ** 6)); w.set(y > -.22 ? kedua : abs(sin(x * 17)) > .86 && y > -.6 ? 0xfffaf0 : warna); c.push(w.r, w.g, w.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals(); const l = bagian(g, geo, S(0xffffff, .42, { side: THREE.DoubleSide, vertexColors: true })); l.receiveShadow = false;
  const x = i => (i - (n - 1) / 2) * .56 - .35, orang = gabung([[new THREE.CapsuleGeometry(.16, .28, 4, 9).translate(0, .22, 0), '#fff'], [B(.155, 0, .64, 0), 0xb57a4c], [B(.17, 0, .72, 0, 1, .55, 1), 0x2b2350]]), badan = new THREE.InstancedMesh(orang, S(0xffffff, .65, { vertexColors: true }), n), pd = tali(V(.12, .52, .12), V(-.05, -.28, .82), .028), dayung = new THREE.InstancedMesh(gabung([[new THREE.CylinderGeometry(1, 1, 1, 5).scale(...pd.s).applyQuaternion(pd.q).translate(...pd.p), 0x8a5a34], [KOTAK.clone().scale(.04, .34, .15).translate(-.06, -.34, .86), 0xffe07a]]), S(0xffffff, .6, { vertexColors: true, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), u = Array(n).fill(1), mau = Array(n).fill(1); badan.frustumCulled = dayung.frustumCulled = false; badan.castShadow = true; g.add(badan, dayung); for (let i = 0; i < n; i++) badan.setColorAt(i, w.set(i % 2 ? warna : 0xfffaf0));
  // Penari cilik di haluan.
  const cilik = new THREE.Group(), T = (...a) => bagian(cilik, ...a); cilik.position.set(P / 2 - .62, .3, 0); g.add(cilik); T(new THREE.CapsuleGeometry(.12, .24, 4, 10), S(0x1c1c26, .6), [0, .38, 0]); T(BULAT, S(0xb57a4c, .7), [0, .74, 0], [.14, .15, .14]); T(new THREE.CylinderGeometry(.13, .155, .1, 12), S(kedua, .4), [0, .86, 0]); T(new THREE.ConeGeometry(.07, .16, 8), S(kedua, .4), [.03, .96, 0]); T(new THREE.CylinderGeometry(.145, .15, .12, 12), S(kedua, .4), [0, .3, 0]); for (const z of [-.06, .06]) T(new THREE.CylinderGeometry(.045, .045, .3, 8), S(0x1c1c26, .6), [0, .12, z]);
  for (const z of [-.05, .05]) T(BULAT, S(0x1c1420, .3), [.13, .76, z], [.02, .024, .02]); const lengan = [-1, 1].map(z => { const a = new THREE.Group(); a.position.set(0, .54, z * .12); cilik.add(a); bagian(a, new THREE.CapsuleGeometry(.035, .26, 3, 7).translate(0, -.16, 0), S(0xb57a4c, .7)); return a; });
  return { g, n, P, set(k) { for (let i = 0; i < n; i++) u[i] = mau[i] = i < k ? 1 : 0; }, isi() { let j = 0; for (let i = 0; i < n; i++) if (!mau[i]) { mau[i] = 1; u[i] = -.22 * j++; } return j; },
    maju(dt, t, laju = 1, senang = 1) {
      const f = tenang ? 0 : t * 4.6; for (let i = 0; i < n; i++) { if (u[i] !== mau[i]) u[i] = mau[i] ? min(1, u[i] + dt * 2.6) : 0; const k = max(.0001, u[i]), b = k < 1 ? k * (1 + .5 * sin(k * PI)) : 1; o.position.set(x(i) + .06 * laju * sin(f), .02, 0); o.rotation.set(0, 0, -.16 * laju * (1 + sin(f)) / 2); o.scale.set(b, b, b); o.updateMatrix(); badan.setMatrixAt(i, o.matrix); o.position.x = x(i) + .2 * laju * cos(f); o.position.y = .1 * laju * sin(f); o.rotation.set(0, 0, 0); o.scale.set(b, b, i % 2 ? -b : b); o.updateMatrix(); dayung.setMatrixAt(i, o.matrix); }
      badan.instanceMatrix.needsUpdate = dayung.instanceMatrix.needsUpdate = true; const a = tenang ? .3 : 1; lengan.forEach((m, i) => { const q = i ? 1 : -1; m.rotation.x = -q * (1.25 + .75 * a * sin(t * 3.4 * senang + i * PI)); m.rotation.z = .5 * a * sin(t * 3.4 * senang + i * PI + .8); }); cilik.rotation.z = .12 * a * sin(t * 3.4 * senang); cilik.rotation.x = .1 * a * sin(t * 1.7 * senang); cilik.position.y = .3 + .05 * a * abs(sin(t * 3.4 * senang));
    } };
}
export { BULAT, pipa, B as bola3, halus, floor, W4 as WARNA4 };

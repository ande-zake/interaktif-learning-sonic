// Tiga monster truck orisinal: Landak Lumpur, Paus Gempa, Komodo Karang.
// Depan ke arah +x, tanah di y = 0. Bodi duduk di atas pegas yang benar-benar bergerak.
import * as THREE from 'three';
import { V, mulus, permukaan, berlubang, cat, kotak, geometriDuri } from './durian3d.js';
import { ringkas, adonan, pahat } from './pahat3d.js';
import { aturVelg } from './skin3d.js';

const { PI, sin, cos, abs, max, min } = Math;
const SUMBU = 1.25, JARI = .78, LEBAR = .98;
export const S = (color, roughness = .5, lain) => new THREE.MeshStandardMaterial({ color, roughness, ...lain });

// Tabung yang bisa meruncing: r(t) memberi jari-jari di sepanjang kurva.
export function runcing(titik, r, ruas = 48, sisi = 20) {
  const k = new THREE.CatmullRomCurve3(titik), g = new THREE.TubeGeometry(k, ruas, 1, sisi), p = g.attributes.position, c = V(0, 0, 0), v = V(0, 0, 0);
  for (let i = 0; i <= ruas; i++) {
    k.getPointAt(i / ruas, c);
    for (let j = 0; j <= sisi; j++) { const n = i * (sisi + 1) + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(r(i / ruas)).add(c); p.setXYZ(n, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return g;
}
class Ulir extends THREE.Curve {
  constructor(tinggi) { super(); this.tinggi = tinggi; }
  getPoint(t, o = V(0, 0, 0)) { const a = t * PI * 11; return o.set(cos(a) * .115, t * this.tinggi, sin(a) * .115); }
}
export const lonjong = (x, y, z, a, b, c) => new THREE.SphereGeometry(1, 24, 16).scale(a, b, c).translate(x, y, z);

// Cerminkan ke sisi lain (z negatif) dan balik urutan segitiganya, supaya cahayanya tetap benar.
export function sisi(g, z) {
  if (z > 0) return g;
  g.scale(1, 1, -1);
  const a = g.index.array;
  for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]];
  return g;
}

/* ---------- rangka bersama ---------- */
export function rangka({ velg, hias, kelopak, pegas }) {
  const mobil = new THREE.Group(), badan = new THREE.Group(), roda = [], ulir = [], knalpot = [];
  mobil.add(badan);
  const m = {
    ban: S(0x17161c, .85), gelap: S(0x15141c, .75), besi: S(0x3a3650, .45, { metalness: .6 }), krom: S(0xe9edf2, .13, { metalness: 1 }), panas: S(0x7d8fd0, .2, { metalness: 1 }),
    velg: S(velg, .3, { metalness: .45 }), hias: S(hias, .35), pegas: S(pegas, .35, { metalness: .2 }),
    hitam: new THREE.MeshPhysicalMaterial({ color: 0x08070c, roughness: .08, clearcoat: 1 }), putih: S(0xffffff, .3), pipi: S(0xff9d94, .6), jok: S(0xf3dfae, .75),
    lampu: S(0xfff6d8, .08, { emissive: 0xffe39a, emissiveIntensity: .25 }),
    kaca: new THREE.MeshPhysicalMaterial({ color: 0x12333d, roughness: .03, transparent: true, opacity: .5, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false })
  };
  const taruh = (geo, mat, induk = badan, bayang = true) => { const x = new THREE.Mesh(geo, mat); x.castShadow = bayang; x.receiveShadow = true; induk.add(x); return x; };
  const batang = (a, b, r, mat, induk) => taruh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, 14), mat, induk);

  // Roda besar bergerigi. Bentuknya dibuat sekali lalu dipakai empat kali.
  const putar = (t, n) => new THREE.LatheGeometry((n ? new THREE.SplineCurve(t.map(([r, z]) => new THREE.Vector2(r, z))).getPoints(n) : t.map(([r, z]) => new THREE.Vector2(r, z))), 40).rotateX(PI / 2);
  const gBan = putar([[.43, -.22], [.5, -.3], [.62, -.32], [.71, -.27], [.745, -.15], [.75, 0], [.745, .15], [.71, .27], [.62, .32], [.5, .3], [.43, .22]], 18);
  const gVelg = putar([[.45, .17], [.47, .24], [.45, .28], [.42, .27], [.39, .18], [.3, .1], [.12, .08], [0, .08]]), gBelakang = putar([[0, -.2], [.46, -.2]]);
  const gGerigi = new THREE.CapsuleGeometry(.068, .2, 2, 6).rotateX(PI / 2).scale(1, .75, 1), gKelopak = new THREE.SphereGeometry(1, 14, 8).scale(...kelopak.bentuk).translate(0, .255, .13);
  const mat4 = new THREE.Matrix4(), bantu = new THREE.Matrix4();
  for (const x of [SUMBU, -SUMBU]) for (const z of [1, -1]) {
    const w = new THREE.Group();
    taruh(gBan, m.ban, w); taruh(gVelg, m.velg, w); taruh(gBelakang, m.gelap, w, false);
    const gerigi = new THREE.InstancedMesh(gGerigi, m.ban, 44);
    for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1;
      gerigi.setMatrixAt(i, mat4.makeRotationZ(i * PI / 22).multiply(bantu.makeTranslation(0, .745, s * .15)).multiply(bantu.makeRotationY(s * .45)));
    }
    gerigi.castShadow = true; w.add(gerigi);
    const daun = new THREE.InstancedMesh(gKelopak, m.hias, kelopak.n);
    for (let i = 0; i < kelopak.n; i++) daun.setMatrixAt(i, mat4.makeRotationZ(i * 2 * PI / kelopak.n));
    w.add(daun); taruh(lonjong(0, 0, .13, .1, .1, .08), m.krom, w);
    w.position.set(x, JARI, z * LEBAR); if (z < 0) w.rotation.y = PI;
    w.userData.arah = z; mobil.add(w); roda.push(w);
  }
  // Gardan, lengan, dan pegas ulir. Gardan berayun sendiri mengikuti kedua rodanya.
  const gardan = [];
  for (const s of [1, -1]) {
    const as = new THREE.Group(); as.position.set(s * SUMBU, JARI, 0); mobil.add(as); gardan.push(as);
    batang(V(0, 0, -LEBAR), V(0, 0, LEBAR), .075, m.besi, as);
    taruh(lonjong(0, 0, 0, .2, .18, .2), m.besi, as);
    for (const z of [.46, -.46]) {
      batang(V(0, 0, z), V(s * (.15 - SUMBU), 1.38 - JARI, z * .8), .05, m.velg, as);
      const bawah = V(s * 1.08, .86, z * 1.2), arah = V(s * .52, 1.5, z * 1.12).sub(bawah), g = new THREE.Group(), L = arah.length();
      taruh(new THREE.TubeGeometry(new Ulir(L), 66, .03, 5), m.pegas, g);
      taruh(new THREE.CylinderGeometry(.045, .045, L, 14).translate(0, L / 2, 0), m.krom, g);
      g.position.copy(bawah); g.quaternion.setFromUnitVectors(V(0, 1, 0), arah.normalize()); mobil.add(g); ulir.push([g, L]);
    }
  }
  for (const z of [.48, -.48]) taruh(new THREE.CapsuleGeometry(.085, 2.9, 8, 16).rotateZ(PI / 2).translate(0, 1.42, z), m.besi);
  for (const x of [-1.2, 0, 1.2]) batang(V(x, 1.42, -.48), V(x, 1.42, .48), .06, m.besi);
  // Bumper dan lampu depan.
  taruh(runcing([V(1.45, 1.42, -.6), V(1.85, 1.3, -.58), V(2, 1.24, 0), V(1.85, 1.3, .58), V(1.45, 1.42, .6)], () => .065, 60, 16), m.krom);
  for (const z of [.34, -.34]) {
    taruh(new THREE.TorusGeometry(.12, .025, 14, 40).rotateY(PI / 2).translate(2.03, 1.32, z), m.krom);
    taruh(lonjong(2.02, 1.32, z, .07, .115, .115), m.lampu, badan, false);
  }

  // Pegas: bodi naik turun lalu tenang sendiri.
  let y = 0, v = 0;
  const DASAR = .08;
  badan.position.y = DASAR;
  return {
    mobil, badan, roda, gardan, m, taruh, knalpot, sumbu: SUMBU, jari: JARI,
    hentak: k => { v += k; },
    ayun(dt, laju, t) {
      v += (-150 * y - 7 * v + sin(t * 23) * laju * .22) * dt; y = max(-.16, min(.2, y + v * dt));
      badan.position.y = DASAR + y; ulir.forEach(([g, L]) => { g.scale.y = 1 + (DASAR + y) / L; });
    },
    // Badan diatur dari luar oleh fisika truk berat (berat3d.js).
    sandar(k) { badan.position.y = DASAR + y + k; ulir.forEach(([g, L]) => { g.scale.y = 1 + (DASAR + y + k) / L; }); }
  };
}
// Knalpot belakang bawaan: dua pipa besar dengan ujung kebiruan karena panas.
export function pipaBelakang(r, { x = -2.1, y = 1.4, z = .42, jari = .1 } = {}) {
  for (const s of [1, -1]) r.knalpot.push(pipa(r, [V(-1.1, 1.36, s * .3), V(-1.55, y - .06, s * z), V(x, y, s * z)], jari));
}
export function pipa(r, titik, jari = .1) {
  const n = titik.length, ujung = titik[n - 1], arah = ujung.clone().sub(titik[n - 2]).normalize(), kurva = new THREE.CatmullRomCurve3(titik);
  r.taruh(new THREE.TubeGeometry(kurva, 28, jari * .82, 18), r.m.krom);
  const corong = new THREE.LatheGeometry([[.6, -.34], [.86, -.3], [.98, -.16], [1.06, 0], [1.14, .1], [1.1, .13], [1, .1], [.92, 0], [.86, -.2]].map(([a, b]) => new THREE.Vector2(a * jari, b)), 32);
  const c = r.taruh(corong, r.m.panas), t = r.taruh(new THREE.CircleGeometry(jari * .88, 24).rotateX(-PI / 2).translate(0, -.12, 0), r.m.gelap, r.badan, false);
  for (const o of [c, t]) { o.position.copy(ujung); o.quaternion.setFromUnitVectors(V(0, 1, 0), arah); }
  return { p: ujung.clone().addScaledVector(arah, .1), arah, jari };
}
export const matang = (r, daftar, gerak = () => {}, lain = {}) => {
  if (!r.knalpot.length) pipaBelakang(r);
  ringkas(r.mobil);
  const berlumpur = [], cokelat = new THREE.Color(0x4a2a16), asli = [r.m.ban, r.m.velg, r.m.hias, r.m.besi].map(m => [m, m.color.clone(), m.roughness]);
  r.mobil.traverse(o => { const k = o.material?.userData?.kotor; if (k && !berlumpur.includes(k)) berlumpur.push(k); });
  const velg = aturVelg(r.m.velg);
  return ({ knalpot: r.knalpot, velg(o) { asli[1][1].copy(velg(o)); }, api: ['#1d4dff', '#7fe6ff'], ...lain,
  kotor(v) { berlumpur.forEach(k => { k.value = v; }); asli.forEach(([m, c, g], i) => { const a = min(1, v * 1.3) * (i ? .55 : .85); m.color.copy(c).lerp(cokelat, a); m.roughness = g + (.6 - g) * a; }); },
  mobil: r.mobil, badan: r.badan, roda: r.roda, sumbu: r.sumbu, jari: r.jari, hentak: r.hentak, gardan: r.gardan, sandar: r.sandar,
  ubahWarna: w => daftar.forEach(c => c.color.set(w)),
  gerak(dt, laju, t, nos = 0) { r.ayun(dt, laju, t); gerak(dt, laju, t, nos); }
});
};
export const mataBulat = (r, k, x, y, s = .12) => { for (const z of [1, -1]) {
  const kz = k.zDi(x, y) * z;
  r.taruh(lonjong(x, y, kz, s, s * 1.15, s * .6), r.m.hitam); r.taruh(lonjong(x + s * .35, y + s * .45, kz + z * s * .5, s * .27, s * .27, s * .16), r.m.putih, r.badan, false);
} };
export const garisMulut = (r, k, titik) => { for (const z of [1, -1])
  r.taruh(runcing(titik.map(([x, y]) => V(x, y, z * (k.zDi(x, y) + .004))), t => .022 * (.35 + .65 * sin(PI * t)), 40, 10), r.m.hitam, r.badan, false); };
export const kursi = (r, x, y) => { for (const z of [.34, -.34]) { r.taruh(lonjong(x, y, z, .13, .3, .22), r.m.jok); r.taruh(lonjong(x - .02, y + .36, z, .08, .11, .13), r.m.jok); } };
export const pasangDuri = (r, mat, geo, letak) => {
  const d = new THREE.InstancedMesh(geo, mat, letak.length), q = new THREE.Quaternion();
  letak.forEach(([p, n, s, w = 1.25], i) => d.setMatrixAt(i, new THREE.Matrix4().compose(p, q.setFromUnitVectors(V(0, 1, 0), n.normalize()), V(s * w, s, s * w))));
  d.castShadow = true; r.badan.add(d); return d;
};
const glas = (k, s) => ({ ...k, panjang: k.panjang - s, atas: x => k.atas(x) - s, lebar: x => k.lebar(x) - s });

/* ---------- Landak Lumpur ---------- */
export function buatLandak(warna) {
  const r = rangka({ velg: 0xf07a22, hias: 0xfff0cf, pegas: 0xff8a3d, kelopak: { n: 5, bentuk: [.075, .13, .045] } });
  const WAJAH = permukaan({ x0: .2, panjang: 2.15, bawah: 1.5, p: 3, n: 2.4, atas: x => 2.42 - .6 * mulus(.5, 2.2, x), lebar: x => .93 - .62 * mulus(.4, 2.3, x) });
  const k = { x0: -.62, panjang: 1.6, bawah: 1.46, p: 2.5, n: 2.3, atas: () => 3.12, lebar: () => 1.06 }, PUNGGUNG = permukaan(k);
  const krem = S(0xf0d3a2, .5), wajah = berlubang(krem, 'wajah-landak', `
    float pp=length((q.xy-vec2(1.12,1.86))*vec2(1.,1.35)); diffuseColor.rgb=mix(vec3(1.,.42,.33),diffuseColor.rgb,smoothstep(.09,.17,pp));`);
  r.taruh(WAJAH.geometri(110, 64), wajah);
  const punggung = berlubang(cat(warna), 'punggung-landak', `
    float a=max(kotak(vec2(q.x+.08,q.y-2.45),vec2(.4,.24),.13),.3-abs(q.z));
    float b=max(kotak(vec2(q.z,q.y-2.67),vec2(.55,.19),.12),.45-q.x);
    lubang=min(a,b); diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.026,.034,lubang));`);
  Object.assign(punggung, { metalness: .1, roughness: .45 });
  const jendela = (x, y, z) => min(max(kotak(x + .08, y - 2.45, .4, .24, .13), .3 - abs(z)), max(kotak(z, y - 2.67, .55, .19, .12), .45 - x));
  r.taruh(PUNGGUNG.geometri(110, 80), punggung);
  r.taruh(permukaan(glas(k, .025)).geometri(80, 60), r.m.kaca, r.badan, false).renderOrder = 2;
  kursi(r, -.35, 2.45);

  const catDuri = cat(warna), letak = []; catDuri.vertexColors = catDuri.userData.duri = true; Object.assign(catDuri, { metalness: .05, roughness: .5 });
  for (let i = 0; i < 15; i++) {
    const a = -1.42 + i * .165, n = Math.round(3 + 10 * cos(a));
    for (let j = 0; j <= n; j++) {
      const p = PUNGGUNG.titik(a, .12 + (PI - .24) * (j + (i % 2 ? .5 : 0)) / (n + .5));
      if (p.y < 1.85 || p.x > .72 || jendela(p.x, p.y, p.z) < .13) continue;
      const g = PUNGGUNG.normal(p); g.x -= .55; g.y += .1;
      letak.push([p, g, 1.75 - .25 * abs(p.z), 1.05]);
    }
  }
  pasangDuri(r, catDuri, geometriDuri([4, 7, 9], 8, 9), letak);

  const telinga = cat(warna);
  for (const z of [1, -1]) {
    r.taruh(lonjong(.86, 2.42, z * .72, .1, .2, .19), telinga);
    r.taruh(lonjong(.94, 2.42, z * .73, .05, .13, .12), r.m.pipi);
  }
  mataBulat(r, WAJAH, 1.36, 2.02, .115);
  r.taruh(lonjong(2.36, 1.68, 0, .15, .14, .16), r.m.hitam);
  garisMulut(r, WAJAH, [[1.5, 1.72], [1.66, 1.64], [1.86, 1.61], [2.08, 1.62]]);
  return Object.assign(matang(r, [punggung, catDuri, telinga], undefined, { api: ['#ff5a14', '#ffd75a'], percik: ['#d98324', '#7cab3a', '#e8b04a'] }), { pucuk: letak.map(([p, n, s]) => p.clone().addScaledVector(n, .2 * s)) });
}

/* ---------- Paus Gempa ---------- */
export function buatPaus(warna) {
  const r = rangka({ velg: 0xf7bd1f, hias: 0x2f86d8, pegas: 0xffd23f, kelopak: { n: 6, bentuk: [.06, .125, .045] } });
  const k = { x0: .12, panjang: 2.4, bawah: 1.46, p: 2.7, n: 2.35, atas: x => 3 - .42 * mulus(.7, 2.5, x) - .55 * mulus(-.5, -2.3, x), lebar: x => 1.06 - .16 * mulus(1, 2.5, x) - .55 * mulus(-.3, -2.3, x) };
  const BADAN = permukaan(k);
  const kulit = berlubang(cat(warna), 'badan-paus', `
    float bibir=1.74+.34*smoothstep(.2,2.4,q.x)-.12*smoothstep(-.6,-2.2,q.x), aa=fwidth(q.y)+.002;
    float alur=smoothstep(.03,.07,abs(fract((q.y-.12*q.x)*9.)-.5))*1.;
    vec3 perut=mix(vec3(.55,.42,.3),vec3(.95,.87,.72),mix(1.,alur,smoothstep(.1,.5,q.x)));
    diffuseColor.rgb=mix(perut,diffuseColor.rgb,smoothstep(bibir-aa,bibir+aa,q.y));
    diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.008,.016,abs(q.y-bibir)+.02*smoothstep(1.,.6,q.x)));
    float pp=length((q.xy-vec2(1.36,2.18))*vec2(1.,1.4)); diffuseColor.rgb=mix(vec3(1.,.4,.45),diffuseColor.rgb,smoothstep(.08,.16,pp));
    float a=max(kotak(vec2(q.x-.2,q.y-2.48),vec2(.36,.2),.12),.3-abs(q.z)), b=max(kotak(vec2(q.x+.62,q.y-2.48),vec2(.36,.2),.12),.3-abs(q.z));
    float c=max(kotak(vec2(q.x-1.12,q.z),vec2(.26,.52),.14),2.4-q.y);
    lubang=min(min(a,b),c); diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.026,.034,lubang));`);
  r.taruh(BADAN.geometri(140, 84), kulit);
  r.taruh(permukaan(glas(k, .025)).geometri(90, 60), r.m.kaca, r.badan, false).renderOrder = 2;
  r.taruh(lonjong(.1, 2.0, 0, 1.3, .1, .8), r.m.gelap); kursi(r, -.1, 2.38);

  // Ekor, sirip, dan lubang napas.
  const polos = cat(warna), ekor = new THREE.Group(); ekor.position.set(-1.85, 2.15, 0); r.badan.add(ekor);
  r.taruh(runcing([V(.35, -.05, 0), V(-.2, .06, 0), V(-.62, .4, 0), V(-.82, .95, 0)], t => .44 - .32 * t, 50, 24), polos, ekor);
  for (const z of [1, -1]) r.taruh(sisi(new THREE.SphereGeometry(1, 40, 24).scale(.32, .065, .6).translate(0, 0, .46).rotateX(-.35).rotateY(-.45), z).rotateZ(-.5).translate(-.9, .98, 0), polos, ekor);
  for (const z of [1, -1]) r.taruh(sisi(new THREE.SphereGeometry(1, 36, 20).scale(.24, .06, .46).rotateY(-.6).rotateX(.5), z).translate(.3, 1.85, z * 1.22), polos);
  mataBulat(r, BADAN, 1.62, 2.3, .115);
  const yLubang = BADAN.yDi(-.25, 0);
  r.taruh(new THREE.TorusGeometry(.12, .035, 14, 40).rotateX(PI / 2).translate(-.25, yLubang + .01, 0), r.m.krom);
  r.taruh(lonjong(-.25, yLubang, 0, .11, .02, .11), r.m.hitam);
  const N = 60, air = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0x9fe0ff, roughness: .05, transparent: true, opacity: .8, clearcoat: 1 }), N);
  air.frustumCulled = false; air.visible = false; r.badan.add(air);
  const m4 = new THREE.Matrix4(); let kuat = 0;
  return matang(r, [kulit, polos], (dt, laju, t) => {
    kuat += ((laju > 2 ? 1 : 0) - kuat) * (1 - Math.exp(-dt * 4)); air.visible = kuat > .03;
    if (air.visible) {
      for (let i = 0; i < N; i++) {
        const f = (t * 1.15 + i / N) % 1, a = i * 2.4, s = max(.001, kuat * (1 - f * f) * (.6 + i % 3 * .25)), j = f * (.25 + i % 4 * .1);
        air.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(-.25 + cos(a) * j - f * .25, yLubang + (3.3 * f - 3 * f * f) * kuat, sin(a) * j));
      }
      air.instanceMatrix.needsUpdate = true;
    }
    ekor.rotation.z = sin(t * (2 + laju * .3)) * (.05 + min(.1, laju * .01));
  }, { api: ['#1489e8', '#c9f6ff'], percik: ['#9fe0ff', '#ffffff', '#5cbdf0'] });
}

/* ---------- Komodo Karang ---------- */
export function buatKomodo(warna) {
  const r = rangka({ velg: 0xe83e52, hias: 0xfff0cf, pegas: 0xff5d6c, kelopak: { n: 3, bentuk: [.085, .14, .045] } });
  const BADAN = permukaan({ x0: -.2, panjang: 2.05, bawah: 1.48, p: 3, n: 2.5, atas: x => 2.34 - .2 * mulus(-1, -2.2, x) - .1 * mulus(.9, 1.8, x), lebar: x => 1 - .28 * mulus(.7, 1.8, x) - .3 * mulus(-1, -2.2, x) });
  const KEPALA = permukaan({ x0: 1.72, panjang: 1.0, bawah: 1.6, p: 2.8, n: 2.5, atas: x => 2.42 - .36 * mulus(1.6, 2.6, x), lebar: x => .66 - .2 * mulus(1.5, 2.7, x) });
  const k = { x0: -.38, panjang: 1.22, bawah: 1.9, p: 2.4, n: 2.6, atas: () => 3.08, lebar: () => .84 }, KABIN = permukaan(k);
  const sisik = `vec2 u=vec2(q.x*4.2,(q.y+abs(q.z)*.55)*5.2); u.x+=.5*mod(floor(u.y),2.); vec2 f=fract(u)-.5;
    diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.9+.05,vec3(1.)),.75*smoothstep(.36,.28,length(f*vec2(.85,1.1))));`;
  const polos = cat(warna), kulit = berlubang(cat(warna), 'badan-komodo', `{ vec3 asli=diffuseColor.rgb; ${sisik} diffuseColor.rgb=mix(diffuseColor.rgb,asli,max(smoothstep(1.05,1.35,q.x),smoothstep(2.25,2.4,q.y))); }
    float bb=1.66+.2*smoothstep(1.2,2.3,q.x), aa=fwidth(q.y)+.002; diffuseColor.rgb=mix(vec3(.9,.72,.36),diffuseColor.rgb,smoothstep(bb-aa,bb+aa,q.y)); diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.008,.016,abs(q.y-bb)+.03*smoothstep(1.62,1.38,q.x)));
    float a=kotak(vec2(q.x-.02,q.y-2.64),vec2(.32,.19),.1), b=kotak(vec2(q.x+.78,q.y-2.64),vec2(.32,.19),.1);
    float c=max(kotak(vec2(q.z,q.y-2.66),vec2(.54,.19),.12),.35-q.x);
    lubang=min(min(max(a,.3-abs(q.z)),max(b,.3-abs(q.z))),c)+step(1.1,q.x); diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.026,.034,lubang));`);
  // Badan, leher, kepala, dan kabin dilebur menjadi satu kulit.
  r.taruh(pahat(adonan([[BADAN.jarak, 0], [KEPALA.jarak, .34], [KABIN.jarak, .3]]), [-2.4, 1.35, 0], [2.85, 3.2, 1.15], .05), kulit);
  r.taruh(lonjong(-.4, 2.02, 0, 1, .1, .76), r.m.gelap);
  r.taruh(permukaan(glas(k, .025)).geometri(80, 56), r.m.kaca, r.badan, false).renderOrder = 2;
  kursi(r, -.3, 2.46);

  const ekor = new THREE.Group(); ekor.position.set(-1.8, 1.92, 0); r.badan.add(ekor);
  r.taruh(runcing([V(.35, 0, 0), V(-.3, -.02, 0), V(-.82, .3, 0), V(-1.02, .85, 0), V(-.86, 1.4, 0)], t => .44 * (1 - t) ** .8 + .02, 70, 24), polos, ekor);
  // Jengger jingga dari kap sampai punggung.
  const jengger = S(0xff9f2e, .4), letak = []; jengger.vertexColors = true;
  for (let i = 0; i < 9; i++) { const x = .42 - i * .17, p = V(x, KABIN.yDi(x, 0), 0), n = KABIN.normal(p); n.x -= .45; letak.push([p, n, 1.9 - .06 * abs(i - 3), 1]); }
  for (let i = 0; i < 3; i++) { const x = -1.62 - i * .16, p = V(x, BADAN.yDi(x, 0), 0), n = BADAN.normal(p); n.x -= .4; letak.push([p, n, 1.3 - i * .12, 1]); }
  pasangDuri(r, jengger, geometriDuri([1, 1.7, 2.5], 12, 16), letak);
  for (const z of [1, -1]) r.knalpot.push(pipa(r, [V(-1.35, 1.9, z * .78), V(-1.38, 2.5, z * .84), V(-1.42, 2.95, z * .84), V(-1.68, 3.16, z * .84)], .09));

  // Mata, hidung, mulut, dan lidah bercabang.
  const kuning = S(0xffcf3a, .25);
  for (const z of [1, -1]) {
    const zz = z * (KEPALA.zDi(1.72, 2.2) - .02);
    r.taruh(lonjong(1.7, 2.3, zz, .2, .17, .14), polos);
    r.taruh(lonjong(1.74, 2.27, zz + z * .06, .135, .125, .1), kuning);
    r.taruh(lonjong(1.77, 2.27, zz + z * .115, .062, .1, .055), r.m.hitam); r.taruh(lonjong(1.8, 2.32, zz + z * .16, .024, .024, .014), r.m.putih, r.badan, false);
    r.taruh(lonjong(KEPALA.xDi(2.0, z * .17, 1), 2.0, z * .17, .025, .03, .035), r.m.hitam, r.badan, false);
  }
  const lidah = new THREE.Group(), merah = S(0xf0364f, .3); lidah.position.set(2.62, 1.86, 0); r.badan.add(lidah);
  r.taruh(runcing([V(-.15, 0, 0), V(.12, .01, 0), V(.34, -.02, 0)], () => .035, 20, 12), merah, lidah);
  for (const z of [1, -1]) r.taruh(runcing([V(.32, -.02, 0), V(.44, .0, z * .05), V(.56, .05, z * .11)], t => .032 * (1 - t) + .006, 16, 10), merah, lidah);
  let julur = .5;
  return matang(r, [kulit, polos], (dt, laju, t) => {
    const mau = laju > 2 ? 1.15 + sin(t * 18) * .15 : (sin(t * 1.3) > .55 ? .9 + sin(t * 22) * .1 : .12);
    julur += (mau - julur) * (1 - Math.exp(-dt * 12)); lidah.scale.x = julur;
    ekor.rotation.y = sin(t * (1.6 + laju * .25)) * .14;
  }, { api: ['#0fae4e', '#d9ff7a'] });
}

// Model 3D Si Durian, dibentuk seluruhnya lewat kode. Depan mobil ke arah +x, tanah di y = 0.
import * as THREE from 'three';
import { aturVelg } from './skin3d.js';

const { sign, abs, pow, sin, cos, PI, min, max } = Math;
export const mulus = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

const RODA = { x: 1.3, y: .4, z: .8, r: .4, ruang: .475 };

/* ---------- permukaan lengkung ----------
   Bentuk membulat (superelips) di sepanjang x dan di setiap potongannya. */
export function permukaan({ x0, panjang, bawah, atas, lebar, p, n }) {
  const tengah = x => (atas(x) + bawah) / 2, H = x => (atas(x) - bawah) / 2;
  const titik = (a, b) => {
    const s = sin(a), f = pow(max(0, cos(a)), 2 / p), x = x0 + panjang * sign(s) * pow(abs(s), 2 / p);
    const c = cos(b), d = sin(b);
    return V(x, tengah(x) + H(x) * f * sign(d) * pow(abs(d), 2 / n), lebar(x) * f * sign(c) * pow(abs(c), 2 / n));
  };
  // Negatif di dalam bodi, positif di luar.
  const isi = (x, y, z) => pow(abs((x - x0) / panjang), p)
    + pow(pow(abs(z / lebar(x)), n) + pow(abs((y - tengah(x)) / H(x)), n), p / n) - 1;
  const cari = (g, a, b) => { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; g(m) < 0 ? a = m : b = m; } return a; };
  const e = .004;
  return {
    titik,
    jarak: (x, y, z) => { const w = max(-.99, min(.99, (x - x0) / panjang)) * panjang + x0; return (pow(isi(w, y, z) + 1 + pow(max(0, abs(x - w)) / .3, 2), 1 / p) - 1) * min(H(w), lebar(w)); }, // kira-kira, untuk dilebur

    normal: q => V(isi(q.x + e, q.y, q.z) - isi(q.x - e, q.y, q.z), isi(q.x, q.y + e, q.z) - isi(q.x, q.y - e, q.z), isi(q.x, q.y, q.z + e) - isi(q.x, q.y, q.z - e)).normalize(),
    zDi: (x, y) => cari(z => isi(x, y, z), 0, 1.5),
    dalam: (x, z) => isi(x, tengah(x), z) < -.12,
    yDi: (x, z) => cari(y => isi(x, y, z), tengah(x), 3),
    xDi: (y, z, arah) => x0 + arah * cari(d => isi(x0 + arah * d, y, z), 0, panjang * 1.01),
    geometri(A = 140, B = 80) {
      const pos = [], idx = [];
      for (let i = 0; i <= A; i++) for (let j = 0; j < B; j++) pos.push(...titik(-PI / 2 + PI * i / A, 2 * PI * j / B).toArray());
      for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) {
        const a = i * B + j, b = i * B + (j + 1) % B, c = a + B, d = b + B;
        idx.push(a, c, b, b, c, d);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
  };
}
const BODI = permukaan({
  x0: 0, panjang: 2.2, bawah: .25, p: 4.2, n: 3.5,
  atas: x => 1.04 - .13 * mulus(.6, 2.1, x) - .06 * mulus(-1.3, -2.1, x),
  lebar: x => .92 + .035 * (Math.exp(-pow((x - 1.3) / .55, 2)) + Math.exp(-pow((x + 1.3) / .55, 2)))
});
const KABIN = { x0: -.38, panjang: 1.52, bawah: .6, atas: () => 1.78, lebar: () => .79, p: 2.4, n: 2.7 };
const ATAP = permukaan(KABIN);
const KACA = permukaan({ ...KABIN, panjang: 1.5, atas: () => 1.755, lebar: () => .77 });

/* ---------- cat, dengan lubang roda dan jendela dipotong di shader ---------- */
export const kotak = (x, y, a, b, r) => { const p = abs(x) - a + r, q = abs(y) - b + r; return Math.hypot(max(p, 0), max(q, 0)) + min(max(p, q), 0) - r; };
const jendela = (x, y, z) => min(
  max(kotak(x - .17, y - 1.33, .45, .185, .09), (x + .8 * (y - 1.33) - .42) / 1.28), max(kotak(x + .83, y - 1.33, .45, .185, .09), (.6 * (y - 1.33) - x - 1.1) / 1.17),
  max(kotak(z, y - 1.33, .52, .2, .1), .38 - x), max(kotak(z, y - 1.36, .4, .15, .09), x + 1.35));

const KOTAK = 'float kotak(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}\n'
  + 'float gabung(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}\n';
// Lumpur menempel dari bawah ke atas sesuai nilai `kotor` (0 bersih, 1 penuh lumpur).
const LUMPUR = `uniform float uKotor;
  float acak3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float awan(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(acak3(i),acak3(i+vec3(1,0,0)),f.x),mix(acak3(i+vec3(0,1,0)),acak3(i+vec3(1,1,0)),f.x),f.y),mix(mix(acak3(i+vec3(0,0,1)),acak3(i+vec3(1,0,1)),f.x),mix(acak3(i+vec3(0,1,1)),acak3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// Motif skin ditempel dari samping, atas, dan depan menurut arah permukaannya. Sisi kiri dibalik supaya polanya terbaca searah.
const MOTIF = `if(uPakai.x>0.){ vec3 nM=normalize(vArah), wM=pow(abs(nM),vec3(5.)); wM/=wM.x+wM.y+wM.z; vec4 gM=texture2D(uGambar,vec2(q.x*(nM.z<0.?-1.:1.),q.y)/uPakai.yz)*wM.z+texture2D(uGambar,vec2(q.x,-q.z)/uPakai.yz)*wM.y+texture2D(uGambar,vec2(q.z,q.y)/uPakai.yz)*wM.x; diffuseColor.rgb=diffuseColor.rgb*(1.-gM.a)+gM.rgb; }`;
export function berlubang(mat, nama, kode) {
  const kotor = mat.userData.kotor = { value: 0 }, motif = !nama.startsWith('wajah');
  if (motif) { mat.userData.gambar = { value: null }; mat.userData.pakai = { value: new THREE.Vector3(0, 1, 1) }; }
  mat.alphaToCoverage = true; // tepi potongan tetap halus
  mat.customProgramCacheKey = () => nama;
  mat.onBeforeCompile = s => {
    s.uniforms.uKotor = kotor; if (motif) { s.uniforms.uGambar = mat.userData.gambar; s.uniforms.uPakai = mat.userData.pakai; }
    s.vertexShader = 'varying vec3 vMobil, vArah;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMobil=position; vArah=normal;');
    s.fragmentShader = 'varying vec3 vMobil, vArah;\n' + (motif ? 'uniform sampler2D uGambar; uniform vec3 uPakai;\n' : '') + KOTAK + LUMPUR + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vMobil; float lubang=1.; vec3 karet=vec3(.008,.008,.012); ${motif ? MOTIF : ''} ${kode}
      float lumpur=0.; if(uKotor>.01){float w=awan(q*3.1)*.65+awan(q*11.)*.35; lumpur=smoothstep(.0,.07,uKotor*1.25-(q.y-1.35)*.55-w*.9+.12); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.062,.028)*(.75+.5*w),lumpur);}
      float tepi=max(fwidth(lubang),1e-4);
      diffuseColor.a=smoothstep(-tepi,tepi,lubang);
      if(diffuseColor.a<.02) discard;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,lumpur);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-.8*lumpur;\n#endif');
  };
  return mat;
}
const POTONG_BODI = `
  float ban=min(length(q.xy-vec2(${RODA.x},${RODA.y})),length(q.xy-vec2(-${RODA.x},${RODA.y})))-${RODA.ruang};
  lubang=max(ban,.5-abs(q.z));
  float aa=fwidth(q.y);
  diffuseColor.rgb=mix(vec3(.93,.72,.2),diffuseColor.rgb,smoothstep(.395-aa,.395+aa,q.y));
  if(q.x>1.5){float g=kotak(vec2(q.z,q.y-.55-.16*q.z*q.z),vec2(.36,.065),.06);diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(0.,.012,g));}
  if(abs(q.z)>.5){float p=abs(kotak(vec2(q.x+.1,q.y-.86),vec2(.56,.4),.1));diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.004,.012,p));}`;
const POTONG_KABIN = `
  float a=gabung(kotak(vec2(q.x-.17,q.y-1.33),vec2(.45,.185),.09),(q.x+.8*(q.y-1.33)-.42)/1.28,.09);
  float b=gabung(kotak(vec2(q.x+.83,q.y-1.33),vec2(.45,.185),.09),(.6*(q.y-1.33)-q.x-1.1)/1.17,.09);
  float c=max(kotak(vec2(q.z,q.y-1.33),vec2(.52,.2),.1),.38-q.x);
  float d=max(kotak(vec2(q.z,q.y-1.36),vec2(.4,.15),.09),q.x+1.35);
  lubang=min(min(a,b),min(c,d));
  diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.022,.03,lubang));`;

export const cat = w => new THREE.MeshPhysicalMaterial({ color: w, metalness: .3, roughness: .36, clearcoat: 1, clearcoatRoughness: .04, side: THREE.DoubleSide });

function buatRoda(m) {
  const g = new THREE.Group(), tambah = (geo, mat) => { const x = new THREE.Mesh(geo, mat); x.castShadow = true; g.add(x); return x; };
  const putar = titik => new THREE.LatheGeometry(titik.map(([r, z]) => new THREE.Vector2(r, z)), 72).rotateX(PI / 2);
  // Ban membulat dengan dua alur di telapaknya.
  tambah(putar([[.25, -.13], [.31, -.155], [.365, -.145], [.393, -.11], [.4, -.065], [.382, -.058], [.382, -.042], [.4, -.035], [.4, .035], [.382, .042], [.382, .058], [.4, .065], [.393, .11], [.365, .145], [.31, .155], [.25, .13]]), m.ban);
  tambah(putar([[.262, .1], [.268, .135], [.255, .148], [.238, .135], [.225, .07], [.0, .045]]), m.krom);
  tambah(putar([[.0, -.1], [.26, -.1]]), m.gelap);
  // Bintang lima sebagai jari-jari velg.
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? .1 : .215, a = PI / 2 + i * PI / 5; s[i ? 'lineTo' : 'moveTo'](r * cos(a), r * sin(a)); }
  s.closePath();
  tambah(new THREE.ExtrudeGeometry(s, { depth: .03, bevelThickness: .018, bevelSize: .014, bevelSegments: 5 }).translate(0, 0, .075), m.emas);
  tambah(new THREE.SphereGeometry(.05, 24, 16).scale(1, 1, .6).translate(0, 0, .125), m.krom);
  return g;
}

// Duri dengan ujung berwarna: warna cat dikalikan `ujung` di pucuknya.
export function geometriDuri(ujung, ruas = 14, sisi = 16) {
  const profil = [[.0, -.05], [.125, -.05], [.1, .0], [.066, .05], [.04, .11], [.024, .165], [.012, .188], [.0, .194]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(new THREE.SplineCurve(profil).getPoints(ruas), sisi), warna = [];
  for (let i = 0, a = g.attributes.position; i < a.count; i++) { const k = mulus(.03, .19, a.getY(i)); warna.push(...ujung.map(u => 1 + (u - 1) * k)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3));
  return g;
}

export function buatDurian(warna) {
  const mobil = new THREE.Group(), badan = new THREE.Group(), roda = [];
  mobil.add(badan);
  const S = (o, k) => new THREE.MeshStandardMaterial({ roughness: .5, ...o, ...k });
  const m = {
    ban: S({ color: 0x17161c, roughness: .82 }), gelap: S({ color: 0x0b0b10, roughness: .9 }),
    krom: S({ color: 0xe9edf2, metalness: 1, roughness: .13 }), emas: S({ color: 0xffbe2e, metalness: .85, roughness: .25 }),
    jok: S({ color: 0xf3dfae, roughness: .75 }), daun: S({ color: 0x3f8f35, roughness: .55, side: THREE.DoubleSide }), tangkai: S({ color: 0x7a5230, roughness: .8 }),
    lampu: S({ color: 0xfff6d8, emissive: 0xffe39a, emissiveIntensity: .2, roughness: .08 }),
    rem: S({ color: 0xd3122a, emissive: 0xa00010, emissiveIntensity: .35, roughness: .12 }),
    kaca: new THREE.MeshPhysicalMaterial({ color: 0x12333d, metalness: 0, roughness: .03, transparent: true, opacity: .5, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false })
  };
  const taruh = (geo, mat, bayang = true, induk = badan) => { const x = new THREE.Mesh(geo, mat); x.castShadow = bayang; x.receiveShadow = true; induk.add(x); return x; };

  const catBodi = berlubang(cat(warna), 'bodi', POTONG_BODI), catAtap = berlubang(cat(warna), 'kabin', POTONG_KABIN), catDuri = cat(warna);
  catDuri.vertexColors = catDuri.userData.duri = true;
  taruh(BODI.geometri(), catBodi);
  taruh(ATAP.geometri(110, 80), catAtap);
  taruh(KACA.geometri(90, 72), m.kaca, false).renderOrder = 2;

  // Ruang roda, bibir spatbor, dan roda.
  for (const x of [RODA.x, -RODA.x]) for (const z of [1, -1]) {
    const ruang = new THREE.CylinderGeometry(RODA.ruang, RODA.ruang, .38, 48, 1, true, PI / 2 - .3, PI + .6).rotateX(PI / 2).translate(x, RODA.y, z * .69);
    taruh(ruang, Object.assign(m.gelap.clone(), { side: THREE.DoubleSide }), false);
    taruh(new THREE.CircleGeometry(RODA.ruang, 48).translate(x, RODA.y, z * .5), Object.assign(m.gelap.clone(), { side: THREE.DoubleSide }), false);
    const bibir = [];
    for (let i = 0; i <= 40; i++) {
      const a = -.24 + (PI + .48) * i / 40, px = x + (RODA.ruang + .008) * cos(a), py = RODA.y + (RODA.ruang + .008) * sin(a);
      bibir.push(V(px, py, z * (BODI.zDi(px, py) + .004)));
    }
    taruh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bibir), 80, .026, 12), catBodiPolos());
    const w = buatRoda(m);
    w.position.set(x, RODA.y, z * RODA.z); if (z < 0) w.rotation.y = PI;
    w.userData.arah = z; mobil.add(w); roda.push(w);
  }
  function catBodiPolos() { return m.bibir ||= cat(warna); }

  // Bumper mengikuti lengkung bodi.
  for (const arah of [1, -1]) {
    const t = [];
    for (let i = 0; i <= 40; i++) { const z = -.76 + 1.52 * i / 40; t.push(V(BODI.xDi(.4, z, arah) + arah * .035, .4, z)); }
    taruh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t), 90, .05, 16), m.krom);
    for (const u of [t[0], t[40]]) taruh(new THREE.SphereGeometry(.05, 16, 12).translate(u.x, u.y, u.z), m.krom);
  }
  // Lampu depan dan belakang.
  const hadap = (o, x, y, z, arah) => { o.position.set(x, y, z); o.quaternion.setFromUnitVectors(V(0, 0, 1), V(arah, .08, z * .45).normalize()); badan.add(o); };
  for (const z of [.56, -.56]) {
    const d = new THREE.Group(), b = new THREE.Group();
    taruh(new THREE.TorusGeometry(.15, .026, 16, 48), m.krom, true, d);
    taruh(new THREE.SphereGeometry(.148, 32, 20).scale(1, 1, .5), m.lampu, false, d);
    hadap(d, BODI.xDi(.74, z, 1) + .015, .74, z, 1);
    taruh(new THREE.TorusGeometry(.095, .018, 12, 40), m.krom, true, b);
    taruh(new THREE.SphereGeometry(.093, 28, 16).scale(1, 1, .5), m.rem, false, b);
    hadap(b, BODI.xDi(.74, z, -1) - .01, .74, z, -1);
  }
  // Gagang pintu, spion, jok, setir.
  for (const z of [1, -1]) {
    taruh(new THREE.CapsuleGeometry(.02, .13, 6, 12).rotateZ(PI / 2).translate(-.47, .9, z * (BODI.zDi(-.47, .9) + .02)), m.krom);
    taruh(new THREE.SphereGeometry(.1, 24, 16).scale(.6, .75, 1).translate(.62, 1.13, z * .88), catBodiPolos());
    taruh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.58, .93, z * .74), V(.6, 1.04, z * .8), V(.62, 1.13, z * .88)]), 12, .024, 10), m.krom);
    taruh(new THREE.CapsuleGeometry(.15, .2, 8, 16).scale(.6, 1, 1.1).translate(-.3, 1.2, z * .32), m.jok);
    taruh(new THREE.SphereGeometry(.12, 20, 14).scale(.6, .8, 1).translate(-.32, 1.46, z * .32), m.jok);
  }
  taruh(new THREE.TorusGeometry(.13, .02, 10, 32).rotateY(PI / 2).rotateZ(-.4).translate(.3, 1.2, .32), m.gelap);

  // Duri: melebar di pangkal, membulat di ujung, lebih kuning di ujungnya.
  const bentuk = geometriDuri([1 + 5, 1 + .9, 1 + .2]);
  const letak = [], pasang = (q, n, s) => letak.push(new THREE.Matrix4().compose(q, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n), V(s * 1.3, s, s * 1.3)));
  for (let i = 0; i < 12; i++) {
    const x = -1.74 + i * .2, geser = i % 2 ? .115 : 0;
    for (let z = -.69 + geser; z < .7; z += .23) {
      if (!ATAP.dalam(x, z)) continue;
      const y = ATAP.yDi(x, z);
      if (y < 1.3 || jendela(x, y, z) < .11) continue;
      const q = V(x, y, z); pasang(q, ATAP.normal(q), .98 - .35 * abs(z));
    }
  }
  for (const [x, w] of [[-2.0, 4], [-1.86, 5]]) for (let i = 0; i < w; i++) {
    const z = (i - (w - 1) / 2) * .24, q = V(x, BODI.yDi(x, z), z); pasang(q, BODI.normal(q), .72);
  }
  const duri = new THREE.InstancedMesh(bentuk, catDuri, letak.length);
  letak.forEach((k, i) => duri.setMatrixAt(i, k)); duri.castShadow = true; badan.add(duri);

  // Tangkai dan daun durian di puncak atap.
  const batang = new THREE.CatmullRomCurve3([V(-.38, 1.74, 0), V(-.4, 1.92, .01), V(-.47, 2.06, .02)]);
  taruh(new THREE.TubeGeometry(batang, 20, .035, 12), m.tangkai);
  taruh(new THREE.SphereGeometry(.046, 16, 12).translate(-.47, 2.06, .02), m.tangkai);
  const daun = new THREE.SphereGeometry(.2, 32, 16).scale(1, .09, .42);
  for (let i = 0, a = daun.attributes.position; i < a.count; i++) a.setY(i, a.getY(i) - 1.3 * a.getX(i) ** 2);
  daun.computeVertexNormals();
  taruh(daun.rotateZ(.25).translate(-.22, 2.02, .03), m.daun);

  // Sepasang knalpot krom di belakang.
  const knalpot = [.34, -.34].map(z => { taruh(new THREE.CylinderGeometry(.06, .05, .3, 20, 1, true).rotateZ(PI / 2).translate(-2.2, .3, z), Object.assign(m.krom.clone(), { side: THREE.DoubleSide })); return { p: V(-2.33, .3, z), arah: V(-1, .04, 0).normalize(), jari: .062 }; });
  return { mobil, badan, roda, knalpot, velg: aturVelg(m.emas), api: ['#5bbf2a', '#f6ff9a'], sumbu: RODA.x, jari: RODA.r, ubahWarna: w => [catBodi, catAtap, catDuri, m.bibir].forEach(c => c.color.set(w)) };
}

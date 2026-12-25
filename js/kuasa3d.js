// Kekuatan NOS khas setiap truk. Semua sama kuat, hanya bentuk, warna, dan suaranya yang berbeda.
// Efek yang menempel di truk memakai satuan truk (tanah di y = 0). Batu dan kristal tumbuh di dunia.
import * as THREE from 'three';
import { buatSuaraKuasa } from './suara3d.js';
import { HEKS } from './kebun3d.js';

const { PI, sin, cos, min, max, abs, exp, random } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = PI * 2;
const acakTetap = (i, n) => { const s = sin(i * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); };

/* ---------- alat gambar ---------- */
const BAWA = 'varying vec2 vU; varying float hadap, vF; varying vec3 vP;\n';
// `kode` mengisi warna c dan kepekatan a. `gerak` boleh mengubah titik p dan arah n.
function bahan(c1, c2, kode, gerak = '', padat = .7) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, k: { value: 0 }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) } },
    vertexShader: `uniform float t,k; attribute float fase; ${BAWA} void main(){ vU=uv; vF=fase; vec3 p=position,n=normal; ${gerak} vP=p; vec4 m=modelViewMatrix*vec4(p,1.); hadap=abs(dot(normalize(normalMatrix*n),normalize(-m.xyz))); gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float t,k; uniform vec3 c1,c2; ${BAWA} void main(){ vec3 c=c1; float a=0.; ${kode} a=clamp(a,0.,1.)*k; if(a<.004) discard; gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a*${padat.toFixed(2)}); }` });
}
// Satukan beberapa bentuk; tiap bentuk membawa `fase` sendiri supaya cukup satu kali gambar.
function gabung(daftar) {
  const P = [], N = [], U = [], F = [], I = [];
  for (const [g, f] of daftar) { const o = P.length / 3, n = g.attributes.position.count; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (let i = 0; i < n; i++) F.push(f); for (const i of g.index.array) I.push(i + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('fase', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I); return g;
}
// Lembaran dari rumus titik(u, v).
function lembar(nu, nv, titik) { const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const q = titik(uv.getX(i), uv.getY(i)); p.setXYZ(i, ...q); } g.computeVertexNormals(); return g; }

const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), po = V(0, 0, 0), uk = V(1, 1, 1), ATAS = V(0, 1, 0);
const susun = (m, i, x, y, z, a, b, c, s, sy = s) => m.setMatrixAt(i, m4.compose(po.set(x, y, z), qt.setFromEuler(eu.set(a, b, c)), uk.set(s, sy, s)));

/* ---------- bagian efek: masing-masing mengembalikan { benda, maju(dt, t, k) } ---------- */
const kulit = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 6; return { benda: m, maju(dt, t, k) { mat.uniforms.t.value = t; mat.uniforms.k.value = k; } }; };
const TABUNG = new THREE.CylinderGeometry(1, 1, 1, 40, 34, true).translate(0, .5, 0);
// Angin puting beliung rebah di belakang truk.
const pusaran = (c1, c2, { dari = -1.2, panjang = 5.4, kecil = .3, besar = 1.35, y = 1.75, arah = 1, pekat = 1 } = {}) => kulit(TABUNG, bahan(c1, c2, `
  float s=vU.y, e=fract(vU.x*3.*${arah.toFixed(1)}+s*3.4-t*2.3), g=smoothstep(.1,.42,e)*smoothstep(.8,.5,e), b=fract(vU.x*5.*${arah.toFixed(1)}+s*6.-t*3.6), h=smoothstep(.38,.5,b)*smoothstep(.62,.5,b); float inti=max(g*g,h);
  c=mix(c1,c2,smoothstep(.35,1.,inti)*(1.-.6*s)); a=${pekat.toFixed(2)}*max(g*.8,h*.7)*smoothstep(0.,.07,s)*pow(1.-s,.6)*(.45+.7*(1.-hadap));`, `
  float s=position.y, w=atan(position.z,position.x), r=mix(${kecil.toFixed(2)},${besar.toFixed(2)},pow(s,.8))*(1.+.1*sin(w*3.+s*9.-t*8.))*(.55+.45*k);
  p=vec3(${dari.toFixed(2)}-s*${panjang.toFixed(2)}*k,${y.toFixed(2)}+cos(w)*r+sin(t*5.+s*5.)*.16*s,sin(w)*r+cos(t*4.3+s*4.)*.16*s); n=vec3(.2,cos(w),sin(w));`, .86));
// Benda kecil berputar mengitari truk lalu tertiup ke belakang.
function berputar(geo, mat, n, warna, { besar = 1, r = 1.7, putar = 5, y = 1.75, dari = 2.2, panjang = 7 } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, n), c = new THREE.Color(); m.frustumCulled = false; for (let i = 0; i < n; i++) m.setColorAt(i, c.set(warna[i % warna.length]));
  return { benda: m, maju(dt, t, k) { for (let i = 0; i < n; i++) { const f = (t * (.75 + acakTetap(i, 1) * .5) + acakTetap(i, 2)) % 1, a = i * 2.4 + t * putar, j = r * (.75 + acakTetap(i, 3) * .5) * (.8 + f * .55), s = max(.0001, k * besar * (.6 + acakTetap(i, 4) * .7) * min(1, f * 6) * min(1, (1 - f) * 3)); susun(m, i, dari - f * panjang, y + cos(a) * j, sin(a) * j, a, t * 7 + i, i + t * 5, s); } m.instanceMatrix.needsUpdate = true; } };
}
// Kilat: ruas pendek berliku. Bentuknya berganti, terangnya tetap supaya nyaman di mata.
function petir(jalur, warna, { ruas = 11, tebal = .026, liuk = .42 } = {}) {
  const n = jalur.length * ruas, kotak = new THREE.CylinderGeometry(1, 1, 1, 6), inti = new THREE.InstancedMesh(kotak, new THREE.MeshBasicMaterial({ color: 0xffffff }), n), cahaya = new THREE.InstancedMesh(kotak, new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: .55, depthWrite: false, side: THREE.BackSide }), n), g = new THREE.Group(); g.add(inti, cahaya); inti.frustumCulled = cahaya.frustumCulled = false; cahaya.renderOrder = 6;
  let sisa = 0, a = V(0, 0, 0), b = V(0, 0, 0), d = V(0, 0, 0);
  return { benda: g, maju(dt, t, k) { if ((sisa -= dt) > 0) return; sisa = .11; let i = 0; for (const [p, q] of jalur) { a.set(...p); for (let j = 1; j <= ruas; j++, i++) { const f = j / ruas, l = j < ruas ? liuk : 0; b.set(p[0] + (q[0] - p[0]) * f + (random() - .5) * l, p[1] + (q[1] - p[1]) * f + (random() - .5) * l + sin(f * PI) * .25, p[2] + (q[2] - p[2]) * f + (random() - .5) * l); d.subVectors(b, a); const L = d.length(); po.copy(a).add(b).multiplyScalar(.5); qt.setFromUnitVectors(ATAS, d.divideScalar(L)); inti.setMatrixAt(i, m4.compose(po, qt, uk.set(tebal * k, L, tebal * k))); cahaya.setMatrixAt(i, m4.compose(po, qt, uk.set(tebal * 3.4 * k, L * 1.1, tebal * 3.4 * k))); a.copy(b); } } inti.instanceMatrix.needsUpdate = cahaya.instanceMatrix.needsUpdate = true; } };
}
// Batu atau kristal yang mencuat dari tanah di kiri dan kanan jejak truk.
function tumbuh(geo, mat, n, warna, { tinggi = 1, jarak = .55 } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, n), c = new THREE.Color(), isi = Array.from({ length: n }, () => ({ u: 9, x: 0, y: -9, z: 0, s: 1, m: 0, p: 0 })); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(warna[i % warna.length])); m.frustumCulled = false; m.castShadow = true; let ke = 0, antre = 0;
  return { dunia: m, maju(dt, t, k, d) { const S = d.skala; if (k > .5) { antre += dt * max(d.v / (jarak * S), d.v < .5 ? 15 : 0); while (antre > 1) { antre--; const b = isi[ke++ % n], s = ke % 2 ? 1 : -1, a = ke * 2.4; Object.assign(b, d.v < .5 ? { x: d.x + cos(a) * 2.9 * S, z: d.z + sin(a) * 1.9 * S } : { x: d.x - (.2 + random() * .9) * S, z: d.z + s * (1.45 + random() * .75) * S }, { u: 0, s: S * tinggi * (.6 + random() * .75), m: s * (.15 + random() * .4), p: random() * 6 }); b.y = d.tanah(b.x, b.z); } }
    isi.forEach((b, i) => { b.u += dt; const h = b.u < .16 ? b.u / .16 * 1.12 : b.u < .6 ? 1 + max(0, .12 - (b.u - .16)) : max(0, 1 - (b.u - .6) / .4), s = h > 0 ? b.s : .0001; susun(m, i, b.x, b.y - (1 - h) * b.s * 1.2, b.z, b.m, b.p, 0, s); }); m.instanceMatrix.needsUpdate = true; } };
}

/* ---------- bentuk bersama ---------- */
const daunG = () => { const g = new THREE.PlaneGeometry(.2, .42, 4, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / .42 + .5; p.setX(i, p.getX(i) * sin(PI * min(1, v * .95 + .03)) * 1.4); p.setZ(i, -1.6 * p.getX(i) ** 2 + .06 * sin(v * 3)); } g.computeVertexNormals(); return g; };
const batuG = () => { const g = new THREE.ConeGeometry(.3, 1.25, 6, 3).translate(0, .55, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 1.1) p.setXYZ(i, p.getX(i) * (.85 + .3 * acakTetap(i % 7, 5)), p.getY(i), p.getZ(i) * (.85 + .3 * acakTetap(i % 7, 6))); const h = g.toNonIndexed(); h.computeVertexNormals(); return h; };
const KACA = (warna, pijar = 0) => new THREE.MeshPhysicalMaterial({ color: warna, roughness: .08, transparent: true, opacity: .82, clearcoat: 1, emissive: warna, emissiveIntensity: pijar, flatShading: true });
const CINCIN = () => gabung(Array.from({ length: 5 }, (_, i) => [new THREE.TorusGeometry(1, .075, 8, 44).rotateY(PI / 2), i / 5]));
// Ombak bergulung di kiri dan kanan truk.
const OMBAK = () => gabung([1, -1].map(s => [lembar(40, 18, (u, v) => { const h = THREE.MathUtils.smoothstep(u, 0, .42) * (1 - .3 * u), R = .12 + 1.05 * h, w = PI * 1.5 - v * PI * 1.22; return [2.3 - 6.2 * u, R + R * sin(w), s * (1.2 + .35 * u + R + R * cos(w))]; }), 0]));
const CAKAR = () => gabung([1, -1].flatMap(s => [0, 1, 2].map(j => [lembar(34, 4, (u, v) => { const w = PI * (.9 - 1.12 * u), r = 1.5 + j * .42 + (v - .5) * .3 * sin(PI * u); return [.1 + cos(w) * r * 1.35, 1.75 + sin(w) * r * .8, s * (1.5 + .3 * sin(PI * u))]; }), j * .09 + (s > 0 ? 0 : .5)])));

// Kupu-kupu kecil dari empat helai sayap.
const kupuG = () => new THREE.ShapeGeometry([1, -1].flatMap(s => { const a = new THREE.Shape(), b = new THREE.Shape(); a.moveTo(0, 0); a.bezierCurveTo(s * .04, .22, s * .3, .34, s * .33, .16); a.bezierCurveTo(s * .34, .04, s * .16, 0, 0, 0); b.moveTo(0, .01); b.bezierCurveTo(s * .14, .02, s * .27, -.06, s * .22, -.18); b.bezierCurveTo(s * .15, -.28, s * .05, -.16, 0, .01); return [a, b]; }), 8);

/* ---------- dua belas kekuatan ---------- */
const api = (e, p, warna, n = 1) => { for (let i = 0; i < n; i++) e.gumpal(p, V((random() - .5) * 5 - 2, 1.5 + random() * 3, (random() - .5) * 5), warna[Math.floor(random() * warna.length)], .03 + random() * .05); };
export const KUASA = {
  durian: { nama: ['Hujan Duri', 'Spike Storm'], ikon: '🌵', 
    buat: () => [berputar(new THREE.ConeGeometry(.12, .46, 8), new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: 1 }), 54, ['#8fd14a', '#d6e85a', '#5aa33a'], { r: 1.5, y: .95, putar: 6 }), pusaran('#8bd43a', '#fbffb0', { dari: -1.9, y: .75, besar: 1.05, kecil: .25, panjang: 4.2 })] },
  landak: { nama: ['Badai Daun', 'Leaf Storm'], ikon: '🍃', 
    buat: () => [berputar(daunG(), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .6 }), 90, ['#7cc043', '#e8a52c', '#d9622b', '#a7d65a'], { besar: 1.25 }), pusaran('#b9e88a', '#ffffff', { besar: 1.7, kecil: .8, dari: .6, panjang: 6, arah: -1 })] },
  paus: { nama: ['Ombak Raksasa', 'Giant Wave'], ikon: '🌊', percik: ['#9fe0ff', '#ffffff', '#5cbdf0'],
    buat: () => [kulit(OMBAK(), bahan('#0f7fd0', '#6fd6ff', `float alur=sin(vU.x*46.-t*17.+vU.y*6.)*.5+.5, busa=smoothstep(.74,.92,vU.y+.07*sin(vU.x*52.-t*12.)+.05*sin(vU.x*23.-t*7.)); c=mix(c1,c2,alur*.4+.45*(1.-hadap)); c=mix(c,vec3(1.),max(busa,.6*smoothstep(.975,1.,alur))); a=(.82+.18*busa)*smoothstep(0.,.1,vU.x)*smoothstep(1.,.62,vU.x);`, 'p.y*=k*(1.+.06*sin(uv.x*14.-t*9.));', .93))] },
  komodo: { nama: ['Duri Batu', 'Rock Spikes'], ikon: '🪨', guncang: .35, percik: ['#8d7a5c', '#b59a6d', '#5f8a45'],
    buat: () => [tumbuh(batuG(), new THREE.MeshStandardMaterial({ roughness: .85, flatShading: true }), 34, ['#a48a62', '#8b7553', '#b99e74', '#6f8f4f'], { tinggi: 1.05 }), kulit(CINCIN(), bahan('#1fc45e', '#e6ff8a', 'a=sin(3.14159*vU.x)*.8; c=mix(c2,c1,vU.x);', 'float f=fract(t*1.1+fase); p=vec3(p.z*(1.+f*2.4)*1.2,.12,p.y*(1.+f*2.4)); vU.x=f;', .75))] },
  macan: { nama: ['Cakar Api Biru', 'Blue Fire Claw'], ikon: '🐾', 
    buat: () => [kulit(CAKAR(), bahan('#1444ff', '#8ff0ff', 'float f=fract(t*1.25-vF)*1.85, e=smoothstep(f,f-.05,vU.x)*smoothstep(f-.8,f-.1,vU.x), tepi=1.-abs(vU.y*2.-1.); c=mix(c1,c2,smoothstep(.2,.7,tepi)); c=mix(c,vec3(1.),smoothstep(.6,1.,tepi)*e); a=e*smoothstep(0.,.35,tepi);', '', .8)), pusaran('#1a46ff', '#9af2ff', { besar: .95, panjang: 5 })] },
  badak: { nama: ['Meteor Baja', 'Steel Meteor'], ikon: '☄️', guncang: .3, percik: ['#ff8a1f', '#ffd75a', '#ff4a1a'],
    buat: () => [kulit(new THREE.SphereGeometry(1, 48, 32), bahan('#ff3a0a', '#ffd23a', 'float d=smoothstep(-.6,2.9,vP.x), alir=sin(atan(vP.y-1.8,vP.z)*9.+vP.x*4.+t*15.)*.5+.5; c=mix(c1,c2,pow(d,2.)+.3*alir*d); c=mix(c,vec3(1.,.97,.85),pow(d,9.)); a=(pow(1.-hadap,2.)*1.25+.42*smoothstep(.72,1.,alir)+.16*pow(d,7.))*d;', 'p=vec3(.2+p.x*(p.x>0.?2.95:3.6),1.8+p.y*1.85,p.z*1.7);', .7)), pusaran('#ff4a12', '#ffe07a', { besar: 1.2, kecil: .8, dari: -.8, panjang: 6 })] },
  gajah: { nama: ['Raungan Gempa', 'Thunder Trumpet'], ikon: '🎺', guncang: .3, 
    buat: () => [kulit(CINCIN(), bahan('#8a2cff', '#ffb8f4', 'a=pow(sin(3.14159*vU.x),.7); c=mix(c2,c1,vU.x*.9);', 'float f=fract(t*.95+fase), r=.3+f*1.75; p=vec3(3.+f*4.4,2.75-f*.7+p.y*r,p.z*r); vU.x=f;', .8)), pusaran('#a04cff', '#ffd2fa', { besar: 1.15 })] },
  capung: { nama: ['Topan Api', 'Fire Tornado'], ikon: '🔥', angkat: .75, percik: ['#ff7a1a', '#ffd23f', '#ff3d12'],
    buat: () => [pusaran('#ff3d0a', '#ffe14d', { dari: -2.4, panjang: 6.4, kecil: .25, besar: 1.5, y: 2, pekat: 1.7 }), pusaran('#ff7a12', '#ffd23a', { dari: -2.2, panjang: 5, kecil: .12, besar: .8, y: 2, pekat: 1.8 }), pusaran('#d6f7ff', '#ffffff', { dari: -1.4, panjang: 7.6, kecil: .9, besar: 2.1, y: 2, arah: -1, pekat: .45 }), berputar(new THREE.IcosahedronGeometry(.09, 0), new THREE.MeshBasicMaterial(), 40, ['#ff8a1a', '#ffd23f', '#ff4d14'], { r: 1.35, dari: -1.6, y: 2, putar: 8 })] },
  naga: { nama: ['Badai Salju', 'Ice Blizzard'], ikon: '❄️', angkat: .4, percik: ['#ffffff', '#c9f3ff', '#8fdcff'],
    buat: () => [tumbuh(new THREE.ConeGeometry(.2, 1.15, 5, 1).translate(0, .5, 0), KACA(0x8fe2ff, .18), 34, ['#ffffff', '#c8f4ff', '#8fdcff'], { tinggi: 1.05 }), berputar(new THREE.OctahedronGeometry(.12, 0).scale(.6, 1.3, .6), KACA(0xdff8ff, .35), 60, ['#ffffff', '#bdeeff'], { r: 1.75 }), pusaran('#6fd0ff', '#ffffff', { besar: 1.6, kecil: .5 })] },
  kalajengking: { nama: ['Sengat Petir', 'Lightning Sting'], ikon: '⚡', percik: ['#e6c8ff', '#8ff6ff', '#ffffff'],
    buat: () => [petir([[[-.35, 4, 0], [2.5, 2.1, 1.05]], [[-.35, 4, 0], [2.5, 2.1, -1.05]], [[-.35, 4, 0], [-1.9, 1.6, 1.2]], [[-.35, 4, 0], [-1.9, 1.6, -1.2]], [[2.6, 2, 1], [2.6, 2, -1]], [[-2.1, 1.5, .5], [-5, .4, .9]], [[-2.1, 1.5, -.5], [-5, .4, -.9]]], '#a64bff'), pusaran('#8a3cff', '#7ff4ff', { besar: 1.1 })] },
  ulat: { nama: ['Sayap Kupu', 'Butterfly Wings'], ikon: '🦋', angkat: .6, percik: ['#ff7fb8', '#ffd12e', '#7fd8ff'],
    buat: () => [berputar(kupuG(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 34, ['#ff7fb8', '#ffd12e', '#6fd0ff', '#b98bff', '#ff9a3c'], { besar: 1.5, r: 1.9, putar: 3.2, y: 2 }),
      kulit(lembar(48, 12, (u, v) => [-1.9 - u * 6.6, v, (v - .5) * 1.9]), bahan('#ff7fb8', '#ffe27a', `c=.55+.45*cos(6.2832*(floor(vU.y*6.)/6.+vec3(0.,.67,.33))); c*=c; a=.92*smoothstep(0.,.05,vU.x)*pow(1.-vU.x,.7);`, 'float s=uv.x; p=vec3(-1.9-s*6.6*k,1.5+.55*sin(s*7.-t*6.)*s+s*.8,(uv.y-.5)*(1.9+s*1.1)); n=vec3(0.,1.,0.);', .92)), pusaran('#ff8fd0', '#fff2a8', { besar: 1.6, kecil: .7, dari: .2, panjang: 6, pekat: .55 })] },
  kura: { nama: ['Perisai Putar', 'Spinning Shield'], ikon: '🛡️', guncang: .28, percik: ['#8ff0b0', '#ffd23f', '#3ad6a0'],
    buat: () => [kulit(new THREE.SphereGeometry(1, 56, 36), bahan('#0fb98a', '#e2ff9a', `vec3 u=normalize((vP-vec3(.1,1.6,0.))/vec3(3.3,2.25,2.3)); ${HEKS('vec2(atan(u.z,u.x)/6.2831853*16.+t*1.9,asin(clamp(u.y,-1.,1.))*2.55)')} float tepi=smoothstep(.38,.47,hd), kilau=.5+.5*sin(t*5.+vP.x*2.6); c=mix(c1,c2,tepi*(.55+.45*kilau)); a=(tepi*.85+pow(1.-hadap,2.2)*.75+.1)*smoothstep(-.05,.3,vP.y);`, 'p=vec3(.1+p.x*3.3,1.6+p.y*2.25,p.z*2.3)*mix(.6,1.,k);', .6)),
      berputar(new THREE.CylinderGeometry(.18, .18, .05, 6), new THREE.MeshPhysicalMaterial({ roughness: .2, metalness: .3, clearcoat: 1 }), 34, ['#3ad6a0', '#ffd23f', '#8ff0b0'], { r: 2, y: 1.6, putar: 7 }), kulit(CINCIN(), bahan('#12b886', '#fff2a0', 'a=sin(3.14159*vU.x)*.75; c=mix(c2,c1,vU.x);', 'float f=fract(t*1.2+fase); p=vec3(p.z*(1.+f*2.3)*1.2,.1,p.y*(1.+f*2.3)); vU.x=f;', .75))] }
};
export const kuasa = id => KUASA[id] || KUASA.macan;

// Pasang kekuatan pada truk. `d` di maju: { x, z, v, skala, tanah(x, z) }.
export function pasangKuasa(id, truk, scene, { tenang = false, bersuara = true } = {}) {
  const K = kuasa(id), g = new THREE.Group(), bagian = K.buat(); bagian.forEach(b => { if (b.benda) g.add(b.benda); if (b.dunia) scene.add(b.dunia); }); truk.mobil.add(g); const bunyi = bersuara ? buatSuaraKuasa(id) : null;
  let hidup = 0, bingkai = 0, antre = 0, naik = 0, sesudah = 0;
  return {
    info: K,
    maju(dt, t, nos, d, efek, goncang) {
      const mau = nos > .55 ? 1 : 0; if (mau && hidup < .05 && bersuara && K.guncang) goncang?.(K.guncang); bunyi?.maju(nos);
      hidup += (mau - hidup) * (1 - exp(-dt * (mau ? 9 : 5))); sesudah = mau ? 1.4 : max(0, sesudah - dt); bingkai++;
      naik += ((K.angkat && !tenang ? K.angkat * mau : 0) - naik) * (1 - exp(-dt * 4)); if (K.angkat) truk.mobil.position.y = naik * d.skala;
      // Dua bingkai pertama digambar tanpa terlihat supaya kartu grafis menyiapkan bahannya lebih awal.
      const tampak = !tenang && (hidup > .02 || bingkai < 3); g.visible = tampak; for (const b of bagian) { if (b.dunia) b.dunia.visible = !tenang && (sesudah > 0 || bingkai < 3); if (b.dunia ? b.dunia.visible : tampak) b.maju(dt, t, hidup, d); }
      if (mau && K.percik && !tenang && efek) { antre += dt * 26; while (antre > 1) { antre--; const a = random() * TAU; api(efek, V(d.x - 1.4 * d.skala + cos(a) * d.skala, d.tanah(d.x, d.z) + (.3 + random() * 1.6) * d.skala, d.z + sin(a) * 1.4 * d.skala), K.percik); } }
    },
    lepas() { bunyi?.tutup(); g.removeFromParent(); for (const b of bagian) { const o = b.benda || b.dunia; o.removeFromParent(); o.traverse(x => { if (x.isMesh) { if (x.geometry !== TABUNG) x.geometry.dispose(); x.material.dispose(); if (x.isInstancedMesh) x.dispose(); } }); } }
  };
}

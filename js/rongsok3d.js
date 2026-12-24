// Mobil tua yang penyok tepat di bagian yang dilindas. Setiap mobil punya empat bagian dari belakang ke depan dengan tingkat remuk sendiri.
import * as THREE from 'three';
const { PI, sin, cos, abs, min, max, sign, pow } = Math;
export const DASAR = -.42, BAGIAN = [-.8, -.27, .27, .8], RATA = .27; // tinggi sisa saat remuk penuh
const mulus = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kap = x => .02 + .05 * mulus(-1, -.7, x) * mulus(1.02, .45, x) + .02 * mulus(.1, -.3, x) - .1 * mulus(.86, 1, x) - .07 * mulus(-.9, -1, x), rumah = x => mulus(.56, .16, x) * mulus(-.74, -.42, x);
// Tinggi atap dan kap mobil utuh dari tanah, untuk roda yang memanjat.
export const tinggiMobil = x => max(kap(x), .03 + .33 * rumah(x)) - DASAR;
export const remukDi = (c, x) => { const u = max(0, min(2.999, (x - BAGIAN[0]) / .5333)), i = Math.floor(u); return c[i] + (c[i + 1] - c[i]) * (u - i); };
const pucuk = c => (.82 * (1 - c) + RATA * c);
export const tinggiRemuk = (c, x) => min(tinggiMobil(x), pucuk(remukDi(c, x)));

export function geoRongsok(satukan) {
  const kisi = (n, m, f) => { const p = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) p.push(...f(i / n, j / m * 2 * PI)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, b, a + m, b, b + m, a + m); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const lengkung = (v, k) => sign(v) * pow(abs(v), k);
  const bodi = kisi(30, 20, (u, a) => { const x0 = -1 + 2 * u, ujung = 1 - pow(abs(x0), 14) * .55, x = x0, atas = kap(x), bawah = -.27 + .05 * pow(abs(x0), 8), w = .43 * (1 - .1 * pow(abs(x), 3)) * ujung, m = (atas + bawah) / 2; return [x, m + (atas - bawah) / 2 * lengkung(sin(a), .42) * (.35 + .65 * ujung), w * lengkung(cos(a), .38)]; });
  const atap = kisi(30, 20, (u, a) => { const x = -.76 + 1.34 * u, k = rumah(x), t = (sin(a) + 1) / 2, y = .0 + (.36 * k) * pow(t, .8), w = (.385 - .09 * t * t) * (.25 + .75 * min(1, k * 3)); return [x, y, w * lengkung(cos(a), .45)]; });
  // Atap berwarna cat, sisanya kaca gelap dengan tiang di antaranya.
  const cat = (g, f) => { const p = g.attributes.position, w = [], c = new THREE.Color(); for (let i = 0; i < p.count; i++) { c.set(f(p.getX(i), p.getY(i), abs(p.getZ(i)))); w.push(c.r, c.g, c.b); } g.setAttribute('warna', new THREE.Float32BufferAttribute(w, 3)); return g; };
  cat(atap, (x, y) => y > .3 || abs(x + .16) < .035 || y < .055 ? '#ffffff' : '#1b2a3d'); cat(bodi, (x, y) => y < -.2 ? '#26242e' : '#ffffff');
  const roda = [-.6, .6].flatMap(x => [-1, 1].flatMap(z => [[new THREE.CylinderGeometry(.2, .2, .15, 18).rotateX(PI / 2).translate(x, -.22, z * .37), '#17161c'], [new THREE.CylinderGeometry(.115, .1, .03, 14).rotateX(PI / 2).translate(x, -.22, z * .452), '#c9ced8'], [new THREE.CircleGeometry(.245, 20).rotateY(z < 0 ? PI : 0).translate(x, -.2, z * .4335), '#100f15']]));
  const kotak = (l, t, d, x, y, z) => new THREE.BoxGeometry(l, t, d).translate(x, y, z);
  return satukan([[bodi, null], [atap, null], ...roda, [kotak(.07, .09, .78, .985, -.18, 0), '#b9bfca'], [kotak(.07, .09, .78, -.985, -.18, 0), '#b9bfca'], ...[-.28, .28].flatMap(z => [[new THREE.SphereGeometry(.065, 10, 8).scale(.5, 1, 1.3).translate(.965, -.055, z), '#fff1bf'], [kotak(.03, .07, .15, -.975, -.04, z), '#c3202c']]), [kotak(.02, .07, .3, .985, -.07, 0), '#3a3844'], ...[-1, 1].map(z => [kotak(.09, .018, .02, -.24, -.02, z * .425), '#3a3844'])]);
}

const TEKUK = `
  float uB=clamp((position.x+.8)/.5333,0.,2.999), fB=fract(uB); float cB=uB<1.?mix(remuk.x,remuk.y,fB):uB<2.?mix(remuk.y,remuk.z,fB):mix(remuk.z,remuk.w,fB); vRemuk=cB;
  float lipat=sin(position.x*19.+remuk.x*5.)*sin(position.z*13.+position.x*7.)*.05*cB; float batas=${DASAR.toFixed(2)}+mix(.82,${RATA.toFixed(2)},cB)+lipat;
  if(transformed.y>batas) transformed.y=batas+(transformed.y-batas)*.1; transformed.z*=1.+.2*cB*smoothstep(-.42,-.1,position.y); transformed.x+=.045*cB*sin(position.y*17.+position.z*9.); transformed.y-=.03*cB*step(position.y,-.1)*(1.-step(position.y,-.3));`;
// Pasang penyok pada bahan gambar dan bahan bayangannya.
export function bahanRongsok(mesh, isi) {
  const nilai = new THREE.InstancedBufferAttribute(new Float32Array(isi * 4), 4); nilai.setUsage(THREE.DynamicDrawUsage); mesh.geometry.setAttribute('remuk', nilai);
  const sisip = s => { s.vertexShader = 'attribute vec4 remuk; varying float vRemuk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + TEKUK); };
  mesh.material.customProgramCacheKey = () => 'rongsok'; mesh.material.onBeforeCompile = s => { sisip(s); s.fragmentShader = 'varying float vRemuk;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(vRemuk>.02){ vec3 datar=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); normal=normalize(mix(normal,datar,min(.85,vRemuk*1.3))); }').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=1.-.22*vRemuk;'); };
  const d = new THREE.MeshDepthMaterial(); d.customProgramCacheKey = () => 'rongsok-bayang'; d.onBeforeCompile = sisip; mesh.customDepthMaterial = d; return nilai;
}

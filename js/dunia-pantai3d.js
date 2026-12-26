// Pemandangan "Turun ke Pantai": langit, laut, jalan, rumah, pohon, dan umbul-umbul. Semua bentuk buatan sendiri dari kode.
// Isi laut, garasi, dan hewan ada di isi-pantai3d.js.
import * as THREE from 'three';
import { S, V } from './arena3d.js';
import { teksturButir, derau2 } from './medan3d.js';
import { tekstur } from './panggung3d.js';
import { L, LEBAR, PANTAI, ASPAL, GARASI, MUKA, Y, di, tanah, tanahSD, proyeksi, mulus, LANDAI } from './jalan-pantai3d.js';
const { PI, sin, cos, abs, min, max, floor, hypot } = Math;
const acak = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
export const KABUT = 0xf3dcc0, AIR = 0x2b9fb6, SURYA = V(-.52, .42, -.74).normalize();

export function satukan(daftar) {
  const P = [], N = [], C = [], I = [], c = new THREE.Color();
  for (const [g, w, bawah = 1] of daftar) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y; c.set(w); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const k = bawah + (1 - bawah) * (p.getY(i) - y0) / (y1 - y0 || 1); C.push(c.r * k, c.g * k, c.b * k); } if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
export const kotak = (l, t, d, x, y, z) => new THREE.BoxGeometry(l, t, d).translate(x, y, z);
export const bola = (r, x, y, z, a = 1, b = 1, c = 1, n = 10) => new THREE.SphereGeometry(r, n, max(4, n * .7 | 0)).scale(a, b, c).translate(x, y, z);
export const atap = (l, d, t, x, y, z) => { const s = new THREE.Shape([[-d / 2, 0], [d / 2, 0], [0, t]].map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }).translate(0, 0, -l / 2).rotateY(PI / 2).translate(x, y, z); };
// Rumah menghadap +z. Dinding dibiarkan putih supaya diwarnai per rumah lewat instanceColor.
const jendela = (x, y, z) => [[kotak(.86, .96, .1, x, y, z), '#fff8ea'], [kotak(.66, .76, .06, x, y, z + .05), '#3d6f86'], [kotak(.05, .76, .08, x, y, z + .05), '#fff8ea'], [kotak(1.1, .12, .3, x, y - .56, z + .1), '#a8633a'], [bola(.17, x - .25, y - .42, z + .17), '#f2607a'], [bola(.17, x + .05, y - .4, z + .17), '#ffd23f'], [bola(.17, x + .3, y - .42, z + .17), '#f2607a']];
const RUMAH = [
  () => [[kotak(4.4, 2.6, 3.4, 0, 1.3, 0), '#ffffff', .72], [atap(4.7, 4.3, 1.5, 0, 2.6, 0), '#c8553a', .8], [kotak(4.7, .22, 3.7, 0, .1, 0), '#b9a58f'], [kotak(.95, 1.75, .12, -1.1, .98, 1.72), '#7b4a2c'], ...jendela(.95, 1.5, 1.72), [atap(2, 1.5, .5, -1.1, 2.05, 2.1).scale(1, 1, 1), '#d9694a'], [kotak(.12, 2, .12, -1.95, 1, 2.6), '#fff8ea'], [kotak(.12, 2, .12, -.25, 1, 2.6), '#fff8ea']],
  () => [[kotak(3.8, 4.6, 3.2, 0, 2.3, 0), '#ffffff', .72], [atap(4.1, 4.1, 1.3, 0, 4.6, 0), '#8c4a3a', .8], [kotak(4.1, .22, 3.5, 0, .1, 0), '#b9a58f'], [kotak(1, 1.8, .12, 0, 1, 1.62), '#2c7a6d'], ...jendela(-1.15, 1.5, 1.62), ...jendela(1.15, 1.5, 1.62), ...jendela(-1, 3.5, 1.62), ...jendela(1, 3.5, 1.62), [kotak(3.9, .14, .8, 0, 2.55, 1.95), '#fff8ea'], ...[-1.8, -1.2, -.6, 0, .6, 1.2, 1.8].map(x => [kotak(.07, .5, .07, x, 2.85, 2.3), '#fff8ea']), [kotak(3.8, .08, .1, 0, 3.12, 2.3), '#fff8ea']],
  () => [[kotak(4.8, 2.5, 3, 0, 1.25, 0), '#ffffff', .72], [kotak(5, .3, 3.3, 0, 2.65, 0), '#fff8ea'], [kotak(2.6, 1.5, .1, -.8, 1.25, 1.52), '#5b3a26'], ...[-1.6, -.8, 0].map((x, i) => [kotak(.7, .5, .5, x, .7, 1.6), ['#f28c28', '#5fae4c', '#e0454f'][i]]), ...[-2, -1.2, -.4, .4].map((x, i) => [kotak(.82, .1, 1.3, x, 2.28, 2.1).rotateX(0), i % 2 ? '#fff8ea' : '#e0454f']), ...jendela(1.55, 1.4, 1.52)]
];
const DINDING = ['#ffd9a0', '#f7b79b', '#a9dcd3', '#ffe9b8', '#c9d8f5', '#f5c4cf', '#d5e8b4', '#fff3e0'];

// Yang jauh digambar dengan bentuk sederhana, jadi beban gambar di HP jauh lebih kecil.
const pohonJauh = () => satukan([[new THREE.CylinderGeometry(.16, .28, 2.2, 4, 1, true).translate(0, 1.1, 0), '#7d5230'], [bola(1.45, 0, 3.05, 0, 1.25, .95, 1.1, 6), '#639f40', .55], [bola(.8, .1, 4, .1, 1, 1, 1, 5), '#8cc255', .75]]);
const rumahJauh = i => satukan([[[kotak(4.4, 2.6, 3.4, 0, 1.3, 0), '#ffffff', .72], [atap(4.7, 4.3, 1.5, 0, 2.6, 0), '#c8553a', .8], [kotak(.95, 1.75, .12, -1.1, .98, 1.72), '#7b4a2c'], [kotak(.8, .9, .12, .95, 1.5, 1.72), '#3d6f86']], [[kotak(3.8, 4.6, 3.2, 0, 2.3, 0), '#ffffff', .72], [atap(4.1, 4.1, 1.3, 0, 4.6, 0), '#8c4a3a', .8], [kotak(3.9, .14, .8, 0, 2.55, 1.95), '#fff8ea'], ...[[-1.15, 1.5], [1.15, 1.5], [-1, 3.5], [1, 3.5]].map(([x, y]) => [kotak(.7, .8, .12, x, y, 1.62), '#3d6f86'])], [[kotak(4.8, 2.5, 3, 0, 1.25, 0), '#ffffff', .72], [kotak(5, .3, 3.3, 0, 2.65, 0), '#fff8ea'], [kotak(2.6, 1.5, .1, -.8, 1.25, 1.52), '#5b3a26'], [kotak(3.2, .1, 1.3, -.8, 2.28, 2.1), '#e0454f']]][i]);
const pohon = () => satukan([[new THREE.CylinderGeometry(.16, .28, 2.2, 7).translate(0, 1.1, 0), '#7d5230'], [bola(1.35, 0, 3.1, 0, 1, .85, 1), '#5d9a3c', .55], [bola(.95, .95, 2.7, .3), '#6fae45', .6], [bola(.9, -.9, 2.85, -.2), '#548f38', .6], [bola(.8, .1, 4, .1), '#8cc255', .75]]);
const kelapa = (daun = 9, ruas = 7) => {
  const D = [], b = new THREE.CylinderGeometry(.12, .24, 5, ruas, ruas + 1).translate(0, 2.5, 0), p = b.attributes.position, l = t => .9 * t * t; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + l(p.getY(i) / 5)); b.computeVertexNormals(); D.push([b, '#a98a62', .75]);
  for (let k = 0; k < daun; k++) { const a = k * PI * 2 / daun + (k % 2) * .2, g = new THREE.PlaneGeometry(2.6, daun < 9 ? .8 : .62, ruas, 2).rotateX(-PI / 2).translate(1.3, 0, 0), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getX(i) / 2.6, z = q.getZ(i); q.setXYZ(i, 2.6 * t * (.95), (.75 + k % 2 * .4) * t - 1.9 * t * t - abs(z) * .5, z * sin(PI * min(1, t * .85 + .15)) * 1.1); } g.rotateY(a).translate(.9, 5, 0); g.computeVertexNormals(); D.push([g, k % 2 ? '#6fae3f' : '#8cc24a']); }
  if (daun > 8) for (const a of [0, 2, 4]) D.push([bola(.17, .9 + .2 * cos(a), 4.85, .2 * sin(a)), '#8a5a2c']); return satukan(D);
};
const semak = () => satukan([[bola(.6, 0, .35, 0, 1, .8, 1), '#5a9440', .5], [bola(.42, .5, .3, .1), '#70ac48', .6], [bola(.4, -.48, .28, .1), '#629f42', .6], ...[[.1, .82, .1], [.55, .66, .2], [-.4, .62, .25], [-.1, .55, .55], [.3, .5, .5]].map(([x, y, z], i) => [new THREE.IcosahedronGeometry(.11, 0).translate(x, y, z), i % 2 ? '#ffd23f' : '#ff7a9a'])]);
const lampu = () => satukan([[new THREE.CylinderGeometry(.05, .08, 3.4, 8).translate(0, 1.7, 0), '#2f4a52'], [kotak(.9, .06, .06, .4, 3.35, 0), '#2f4a52'], [bola(.17, .8, 3.2, 0), '#fff1bf']]);

export function buatDunia({ scene, matahari, renderer }) {
  scene.fog = new THREE.Fog(KABUT, 60, 260); scene.environmentIntensity = .42; matahari.color.set(0xffdcae); matahari.intensity = 3.7; scene.traverse(o => { if (o.isHemisphereLight) { o.color.set(0xbfe0f5); o.groundColor.set(0xd9a878); o.intensity = 1; } });
  const saat = { t: { value: 0 }, air: { value: 0 } }; // air: 1 saat kamera di bawah permukaan laut
  // Langit: biru hangat dengan cahaya matahari dan awan tipis yang bergeser.
  const langit = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: saat.t, air: saat.air, biru: { value: new THREE.Color(AIR) }, surya: { value: SURYA }, kabut: { value: new THREE.Color(KABUT) } }, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t,air; uniform vec3 surya,kabut,biru; varying vec3 p; float h(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); } float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec3 d=normalize(p); float y=max(d.y,0.); vec3 c=mix(kabut,vec3(.42,.72,.9),smoothstep(-.02,.19,y)); c=mix(c,vec3(.12,.42,.76),smoothstep(.16,.8,y)); float s=max(dot(d,surya),0.); c+=vec3(1.,.72,.38)*(pow(s,6.)*.2+pow(s,48.)*.4); c=mix(c,vec3(1.,.97,.86),smoothstep(.9992,.9996,s));
    vec2 q=d.xz/(y+.16)*1.5+vec2(t*.006,0.); float a=n(q)*.55+n(q*2.3)*.28+n(q*5.1)*.17; c=mix(c,vec3(1.,.96,.9),smoothstep(.54,.8,a)*smoothstep(.03,.22,y)*.8); c=mix(c,mix(biru,biru*vec3(.45,.6,.75),smoothstep(.05,-.6,d.y)),air); gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); langit.renderOrder = 3; /* digambar terakhir supaya bagian yang tertutup rumah dan bukit tidak dihitung */ langit.frustumCulled = false; scene.add(langit);
  // Laut: riak dari dua arah dan kilau matahari. Dekat kamera airnya bening; dari bawah tampak sebagai langit-langit yang berkilau.
  const tepiAir = arah => { let s = PANTAI + (arah > 0 ? -8 : 246); while (arah > 0 ? Y[s] > MUKA : Y[s] > MUKA) s += arah; return di(s).z; };
  const laut = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500).rotateX(-PI / 2).translate(0, MUKA, -520), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: saat.t, air: saat.air, tepi: { value: new THREE.Vector2(tepiAir(1), tepiAir(-1)) }, biru: { value: new THREE.Color(AIR) }, surya: { value: SURYA }, kabut: { value: new THREE.Color(KABUT) } }, vertexShader: 'varying vec3 w; void main(){ vec4 a=modelMatrix*vec4(position,1.); w=a.xyz; gl_Position=projectionMatrix*viewMatrix*a; }',
    fragmentShader: `uniform float t,air; uniform vec2 tepi; uniform vec3 surya,kabut,biru; varying vec3 w; void main(){ vec3 e=cameraPosition-w; float j=length(e); e/=j; float r=1./(1.+j*.02); vec2 q=w.xz;
    if(air>.5){ float a=sin(q.x*1.1+t*1.2+sin(q.y*.9+t*.7)*1.3)*sin(q.y*1.2-t*.9+sin(q.x*.8)*1.2), b=sin(q.x*2.3-t*1.6+q.y)*sin(q.y*2.1+t*1.3); float k=pow(clamp(1.-abs(a*.7+b*.3),0.,1.),5.); vec3 c=mix(biru*1.15,vec3(.72,.97,1.),k*.75*r+.25*smoothstep(.35,1.,-e.y)); gl_FragColor=vec4(mix(c,biru,smoothstep(8.,62.,j)),1.); }
    else { vec2 g=vec2(cos(q.x*.9+t*1.3+sin(q.y*.5))*.10+cos(q.x*2.3-q.y*1.7+t*2.1)*.07,cos(q.y*1.1-t*1.1+sin(q.x*.4))*.10+cos(q.y*2.7+q.x*1.3-t*1.9)*.07)*r; vec3 n=normalize(vec3(-g.x,1.,-g.y)); float f=pow(1.-max(dot(n,e),0.),3.);
    float dekat=min(tepi.x-w.z,w.z-tepi.y); dekat=w.z<tepi.y-60.?60.:dekat; vec3 c=mix(vec3(.05,.44,.5),vec3(.5,.74,.8),f); float dangkal=smoothstep(12.,0.,dekat+sin(q.x*.3+t*.5)*1.2); c=mix(c,vec3(.45,.82,.76),dangkal*.7); float busa=smoothstep(.72,1.,sin(dekat*.9+t*1.2+sin(q.x*.35)*1.4))*dangkal; c+=vec3(1.,.95,.85)*busa*.35; vec3 k=reflect(-e,n); float kilau=pow(max(dot(k,surya),0.),70.)*.9; c+=vec3(1.,.82,.55)*kilau; c=mix(c,kabut,smoothstep(70.,330.,j)); gl_FragColor=vec4(c,clamp(mix(.5,1.,smoothstep(5.,24.,j))+busa*.4+kilau+f*.3,0.,1.)); }
    #include <colorspace_fragment>
    }` })); laut.renderOrder = -1; laut.frustumCulled = false; scene.add(laut);

  // Tanah: pita di sepanjang jalan, dibagi per ruas supaya yang di belakang tidak digambar.
  const butir = teksturButir().clone(); butir.wrapS = butir.wrapT = THREE.RepeatWrapping; butir.needsUpdate = true;
  const matTanah = S(0xffffff, .96, { map: butir, vertexColors: true });
  // Di dasar laut, cahaya matahari menari di pasir.
  matTanah.onBeforeCompile = o => { o.uniforms.t = saat.t; o.vertexShader = 'varying vec3 dw;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ndw=position;'); o.fragmentShader = 'uniform float t; varying vec3 dw;\n' + o.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
    if(dw.y<${MUKA.toFixed(2)}){ vec2 p=dw.xz*.9; float c=0.; for(int i=0;i<3;i++){ float n=float(i)*2.1+t*.55; p+=vec2(sin(p.y*1.3+n),cos(p.x*1.2-n))*.55; c+=pow(abs(sin(p.x*1.2)*sin(p.y*1.1)),.35);} gl_FragColor.rgb+=vec3(.6,.95,1.)*pow(clamp(1.16-c/3.,0.,1.),2.6)*.7*smoothstep(0.,1.2,${MUKA.toFixed(2)}-dw.y); }`); };
  const D = [-64, -46, -34, -26, -20, -15, -11.5, -9, -7.2, -6, -5.2, -4.6, -3.68, -3.5, 3.5, 3.68, 4.6, 5.2, 6, 7.2, 9, 11.5, 15, 20, 26, 34, 46, 64], RUAS = 32;
  const rumput = new THREE.Color('#86b04a'), rumput2 = new THREE.Color('#b9b851'), trotoar = new THREE.Color('#d8c3a5'), tepi = new THREE.Color('#efe3cd'), pasir = new THREE.Color('#f0d6a2'), c = new THREE.Color();
  const jalur = (a, b, langkah, daftar, warna, uv, mat, angkat = 0) => {
    const pos = [], col = [], tex = [], idx = [], n = daftar.length; let i = 0; for (let s = a; s <= b + .01; s += langkah, i++) { daftar.forEach((d, j) => { const p = di(min(s, L - .01), d), y = tanah(p.x, p.z); pos.push(p.x, (abs(d) <= LEBAR ? min(y, tanahSD(min(s, L - .01), 0, p.x, p.z) + 2) : y) + angkat, p.z); if (warna) { warna(s, d, p.x, p.z); col.push(c.r, c.g, c.b); } tex.push(...uv(s, d, p.x, p.z)); if (i && j) { const k = i * n + j; idx.push(k - n - 1, k - n, k - 1, k - n, k, k - 1); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (warna) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
  };
  const warnaTanah = (s, d, x, z) => { const a = abs(d), pantai = mulus(s, PANTAI - 84, PANTAI - 52) * (1 - mulus(s, ASPAL - 6, ASPAL + 12)); if (a < 4.7 && a > 3.6) c.copy(trotoar); else if (a <= 3.6) c.copy(tepi); else c.copy(rumput).lerp(rumput2, derau2(x * .09, z * .09)); c.lerp(pasir, pantai); c.multiplyScalar(.94 + .16 * derau2(x * .5, z * .5)); };
  const warnaPasir = (s, d, x, z) => { c.copy(pasir).multiplyScalar(.94 + .16 * derau2(x * .5, z * .5)); };
  for (let a = 0; a < L; a += RUAS) for (const sisi of [D.slice(0, 14), D.slice(14)]) jalur(a, min(L, a + RUAS), 2, sisi, warnaTanah, (s, d, x, z) => [x / 5, z / 5], matTanah);
  for (let a = PANTAI - 47; a < ASPAL + 3; a += RUAS) jalur(a, min(ASPAL + 3, a + RUAS), 1, [-3.5, -1.75, 0, 1.75, 3.5], warnaPasir, (s, d, x, z) => [x / 5, z / 5], matTanah);
  // Aspal hangat dengan garis putus-putus, bekas ban, dan tambalan.
  const aspal = tekstur(512, 1024, (g, w, h) => {
    g.fillStyle = '#75706f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 90 + acak() * 65; g.fillStyle = `rgba(${v + 8},${v + 2},${v},.35)`; g.fillRect(acak() * w, acak() * h, 2 + acak() * 2, 2 + acak() * 2); }
    for (const x of [.27, .4, .6, .73]) { const k = g.createLinearGradient(x * w - 34, 0, x * w + 34, 0); k.addColorStop(0, 'rgba(48,42,46,0)'); k.addColorStop(.5, 'rgba(48,42,46,.3)'); k.addColorStop(1, 'rgba(48,42,46,0)'); g.fillStyle = k; g.fillRect(x * w - 34, 0, 68, h); }
    g.fillStyle = 'rgba(58,52,56,.55)'; for (const [x, y, a, b] of [[60, 150, 90, 60], [350, 640, 70, 110]]) { g.beginPath(); g.roundRect(x, y, a, b, 8); g.fill(); }
    g.fillStyle = '#fff3d6'; for (const y of [60, 572]) { g.beginPath(); g.roundRect(w / 2 - 8, y, 16, 250, 8); g.fill(); } g.fillStyle = '#ffd884'; g.fillRect(18, 0, 10, h); g.fillRect(w - 28, 0, 10, h);
  }).t; aspal.wrapT = THREE.RepeatWrapping; aspal.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const matAspal = S(0xffffff, .88, { map: aspal }), dJalan = [-3.5, -2.4, -1.72, -1.68, -.8, 0, .8, 1.68, 1.72, 2.4, 3.5];
  const datarkan = (a, b) => { const pos = [], tex = [], idx = [], n = dJalan.length; let i = 0; for (let s = a; s <= b + .01; s += 1, i++) dJalan.forEach((d, j) => { const p = di(min(s, L - .01), d), h = tanah(p.x, p.z), g = LANDAI.some(([q, , , l]) => s > q - l && s <= q + .5) ? p.y : h; pos.push(p.x, g + .015, p.z); tex.push((d + 3.5) / 7, s / 16); if (i && j) { const k = i * n + j; idx.push(k - n - 1, k - n, k - 1, k - n, k, k - 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, matAspal); m.receiveShadow = true; scene.add(m); };
  for (let a = 0; a < PANTAI - 44; a += RUAS) datarkan(a, min(PANTAI - 44, a + RUAS)); for (let a = ASPAL; a < L; a += RUAS) datarkan(a, min(L, a + RUAS));
  // Landaian lompat dari papan.
  const papan = tekstur(256, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e9b04a' : '#f3c25e'; g.fillRect(0, i * h / 8, w, h / 8); g.fillStyle = 'rgba(80,40,10,.35)'; g.fillRect(0, i * h / 8, w, 4); } g.fillStyle = '#2b2350'; for (const y of [.2, .5, .8]) { g.beginPath(); g.moveTo(w * .2, h * (1 - y) + 40); g.lineTo(w * .5, h * (1 - y) - 20); g.lineTo(w * .8, h * (1 - y) + 40); g.lineTo(w * .8, h * (1 - y) + 72); g.lineTo(w * .5, h * (1 - y) + 12); g.lineTo(w * .2, h * (1 - y) + 72); g.fill(); } }).t, matPapan = S(0xffffff, .7, { map: papan, side: THREE.DoubleSide }), matSisi = S(0x8f5426, .8, { side: THREE.DoubleSide });
  for (const [b, , w, l, t] of LANDAI) {
    const pos = [], tex = [], idx = [], n = 12, sp = [], si = []; for (let i = 0; i <= n; i++) { const u = i / n, s = b - l + l * u, y = t * u ** 1.5; for (const d of [-w, w]) { const p = di(s, d); pos.push(p.x, p.y + y + .03, p.z); tex.push(d > 0 ? 1 : 0, u); sp.push(p.x, p.y - .05, p.z, p.x, p.y + y + .02, p.z); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); for (const q of [0, 2]) { const m = i * 4 + q; si.push(m - 4, m - 3, m, m - 3, m + 1, m); } } } { const m = n * 4; si.push(m, m + 1, m + 2, m + 1, m + 3, m + 2); }
    for (const [P, I, mat, T] of [[pos, idx, matPapan, tex], [sp, si, matSisi]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (T) g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; scene.add(m); }
  }

  // Benda di tepi jalan, dikelompokkan per ruas supaya yang di luar pandangan tidak digambar.
  const matWarna = S(0xffffff, .82, { vertexColors: true, side: THREE.DoubleSide }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  // Setiap kelompok punya bentuk dekat dan jauh. jauh = null: kelompok disembunyikan bila jauh.
  const KELOMPOK = [], sebar = (geo, letak, { bayang = true, mat = matWarna, jauh, batas = 62, induk = scene } = {}) => { const R = new Map(); for (const o of letak) { const k = floor(o.s / 40); if (!R.has(k)) R.set(k, []); R.get(k).push(o); } for (const daftar of R.values()) { const isi = [geo, jauh].filter(Boolean).map((g, n) => { const m = new THREE.InstancedMesh(g, mat, daftar.length); daftar.forEach((o, i) => { m.setMatrixAt(i, M.compose(V(o.x, o.y, o.z), Q.setFromEuler(E.set(0, o.a, 0)), V(o.k, o.k * (o.t || 1), o.k))); if (o.w) m.setColorAt(i, c.set(o.w)); }); m.castShadow = bayang && !n; m.receiveShadow = !n; m.computeBoundingSphere(); induk.add(m); return m; }); KELOMPOK.push({ dekat: isi[0], jauh: isi[1], p: isi[0].boundingSphere.center, r: isi[0].boundingSphere.radius, batas, ada: jauh !== undefined }); } };
  const letak = (s, d, k = 1, putar = 0, w, t) => { const p = di(s, d); return { s, x: p.x, y: tanah(p.x, p.z) - .05, z: p.z, a: p.a + putar, k, w, t }; }, jauhJalan = (o, r) => { const p = proyeksi(o.x, o.z); return abs(p.d) > r; };
  const rumah = [[], [], []], hijau = [], palem = [], bunga = [], tiang = []; let ke = 0;
  for (let s = GARASI + 4; s < L - GARASI - 6; s += 6.4) for (const sisi of [-1, 1]) { if (s > PANTAI - 96 && s < ASPAL + 14) continue; if (acak() < (sisi > 0 ? .5 : .24)) continue; const o = letak(s + acak() * 1.6, sisi * (7.9 + acak() * .7), .95 + acak() * .12, sisi > 0 ? PI : 0, DINDING[ke++ % DINDING.length]); o.y -= .1; rumah[ke % 3].push(o); }
  for (let i = 0; i < 330; i++) { const s = i < 270 ? acak() * (PANTAI - 70) : ASPAL + 8 + acak() * (L - ASPAL - 8), sisi = acak() < .6 ? -1 : 1, o = letak(s, sisi * (11.5 + acak() ** 1.4 * 42), .8 + acak() * .8, acak() * 6, ['#ffffff', '#f3ffe0', '#ffeec9'][i % 3], .9 + acak() * .3); if (o.y > .6 && jauhJalan(o, 11)) hijau.push(o); }
  for (let s = PANTAI - 110; s < ASPAL + 26; s += 5.5) for (const sisi of [-1, 1]) if (s < PANTAI - 6 || s > PANTAI + 228) palem.push(letak(s + acak() * 3, sisi * (5.4 + acak() * 2.6), .8 + acak() * .35, acak() * 6)); for (let i = 0; i < 34; i++) { const o = letak(i < 22 ? PANTAI - 100 + acak() * 92 : PANTAI + 230 + acak() * 40, (acak() < .5 ? -1 : 1) * (9 + acak() * 30), .8 + acak() * .5, acak() * 6); if (jauhJalan(o, 8)) palem.push(o); } for (let s = 40; s < PANTAI - 120; s += 37) palem.push(letak(s, 5.7, .8, acak() * 6));
  for (let s = GARASI + 4; s < L - GARASI - 3; s += 2.3) for (const sisi of [-1, 1]) if ((s < PANTAI - 80 || s > ASPAL + 10) && acak() < .55) bunga.push(letak(s + acak(), sisi * (5.25 + acak() * .5), .55 + acak() * .4, acak() * 6)); for (let s = GARASI + 6; s < L - GARASI - 12; s += 17) for (const sisi of [-1, 1]) if (s < PANTAI - 90 || s > ASPAL + 6) tiang.push(letak(s + (sisi > 0 ? 8 : 0), sisi * 4.3, 1, sisi > 0 ? PI / 2 : -PI / 2));
  RUMAH.forEach((f, i) => sebar(satukan(f()), rumah[i], { jauh: rumahJauh(i) })); sebar(pohon(), hijau, { jauh: pohonJauh(), batas: 46 }); sebar(kelapa(), palem, { jauh: kelapa(6, 3), batas: 46 }); sebar(semak(), bunga, { bayang: false, jauh: null, batas: 70 }); sebar(lampu(), tiang, { jauh: null, batas: 90 });
  // Umbul-umbul yang melambai ditiup angin.
  const kain = new THREE.PlaneGeometry(.62, 2.7, 3, 14).translate(.33, 2.9, 0), matKain = S(0xffffff, .8, { side: THREE.DoubleSide }); matKain.onBeforeCompile = s => { s.uniforms.t = saat.t; s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ub=(4.25-position.y)/2.7; transformed.x*=1.-.55*ub*ub; transformed.x+=.5*ub*ub; vec3 dp=vec3(instanceMatrix[3]); transformed.z+=sin(position.y*2.6+t*3.4+dp.x+dp.z)*.2*ub*position.x*2.2;'); };
  const umbul = []; for (let s = GARASI + 9; s < L - GARASI - 4; s += 7.5) for (const sisi of [-1, 1]) if (s < PANTAI - 8 || s > PANTAI + 232) umbul.push(letak(s + (sisi > 0 ? 3.7 : 0), sisi * 4.75, 1, sisi > 0 ? PI : 0, ['#e0454f', '#ffd23f', '#2fa89a', '#ff8a2a', '#3a86d8'][floor(s / 7.5) % 5]));
  sebar(kain, umbul, { bayang: false, mat: matKain, jauh: null, batas: 120 }); sebar(satukan([[new THREE.CylinderGeometry(.03, .045, 4.4, 5, 1, true).translate(0, 2.2, 0), '#c9a46a']]), umbul, { bayang: false, jauh: null, batas: 120 });
  // Bukit jauh dan pulau di laut.
  const jauh = (x, y, z, r, a, b, w) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 14).scale(a, b, 1), S(w, 1)); m.position.set(x, y, z); scene.add(m); };
  jauh(-120, -6, -120, 60, 1, .8, 0x7fa862); jauh(-135, -8, -260, 70, 1, .8, 0x8aae6d); jauh(-110, -6, -390, 46, 1, .7, 0x94b679); jauh(-60, -5, 90, 60, 1.4, .95, 0x86ab62); jauh(250, -9, -640, 40, 1.6, .55, 0x8fb2a4); jauh(-190, -9, -600, 34, 1.5, .5, 0x9ab9ad); jauh(230, -9, -420, 36, 1.4, .6, 0x92b3a0); jauh(-10, -8, -835, 62, 1.3, .62, 0x7fa862); jauh(70, -8, -850, 46, 1.4, .55, 0x94b679);
  const kabutDarat = new THREE.Color(KABUT), kabutAir = new THREE.Color(AIR), cahaya = matahari.color.clone(); let dulu = -1;
  return {
    saat, sebar, letak, acak, matWarna,
    maju(dt, kamera) {
      saat.t.value += dt; langit.position.copy(kamera.position); const bawah = kamera.position.y < MUKA ? 1 : 0;
      if (bawah !== dulu) { dulu = saat.air.value = bawah; scene.fog.color.copy(bawah ? kabutAir : kabutDarat); scene.fog.near = bawah ? 9 : 60; scene.fog.far = bawah ? 74 : 260; matahari.color.copy(cahaya); if (bawah) matahari.color.lerp(kabutAir, .45); matahari.intensity = bawah ? 2.9 : 3.7; }
      const j = bawah ? 80 : 250; for (const k of KELOMPOK) { const d = kamera.position.distanceTo(k.p) - k.r, dekat = d < k.batas; k.dekat.visible = d < j && (dekat || !k.ada); if (k.jauh) k.jauh.visible = !dekat && d < j; }
    }
  };
}

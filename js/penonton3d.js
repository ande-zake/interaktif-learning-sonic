// Penonton: semua orang digambar dalam satu InstancedMesh. Melompat, melambai, dan duduk dihitung di shader supaya ringan.
import * as THREE from 'three';
const { sin, cos, floor, PI, exp } = Math;
const KULIT = ['#f0c39a', '#d99e6e', '#b97a4c', '#96603a', '#7a4a2c'], BAJU = ['#e83e52', '#f7bd1f', '#2f86d8', '#46a552', '#ff8a2a', '#8b5bd6', '#fffaf0', '#ff7fb0', '#0d8f80'];
let orang;
// Satu orang bergaya boneka. `peran`: x = memakai warna baju, y = memakai warna kulit, z = lengan (1 kiri, 2 kanan).
function bentukOrang() {
  if (orang) return orang; const pos = [], nor = [], col = [], per = [], idx = [], c = new THREE.Color();
  const isi = (g, warna, baju, kulit, lengan) => { g = g.index ? g : g; const o = pos.length / 3, p = g.attributes.position, n = g.attributes.normal; c.set(warna); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); per.push(baju, kulit, lengan); } const x = g.index; for (let i = 0; i < x.count; i++) idx.push(x.getX(i) + o); g.dispose(); };
  isi(new THREE.CylinderGeometry(.13, .19, .5, 8, 1, true).translate(0, .52, 0), '#fff', 1, 0, 0); isi(new THREE.CylinderGeometry(.16, .13, .3, 7, 1, true).translate(0, .15, 0), '#33406b', 0, 0, 0);
  isi(new THREE.SphereGeometry(.17, 9, 7).translate(0, .95, 0), '#fff', 0, 1, 0); isi(new THREE.SphereGeometry(.185, 9, 4, 0, PI * 2, 0, PI * .52).rotateX(-.35).translate(0, .975, -.012), '#2a1c18', 0, 0, 0);
  for (const s of [-1, 1]) isi(new THREE.SphereGeometry(.026, 4, 3).translate(s * .062, .96, .158), '#1c1424', 0, 0, 0);
  isi(new THREE.SphereGeometry(.05, 6, 3).scale(1, .55, .5).translate(0, .885, .15), '#a3323c', 0, 0, 0);
  for (const s of [-1, 1]) { const L = s < 0 ? 1 : 2; isi(new THREE.CylinderGeometry(.04, .052, .4, 6, 1, true).translate(0, .2, 0).rotateZ(-s * .35).translate(s * .15, .7, 0), '#fff', 1, 0, L); isi(new THREE.SphereGeometry(.055, 5, 4).translate(0, .43, 0).rotateZ(-s * .35).translate(s * .15, .7, 0), '#fff', 0, 1, L); }
  // Bendera kecil di tangan kanan, hanya terlihat pada sebagian orang.
  isi(new THREE.CylinderGeometry(.012, .012, .5, 4).translate(.3, 1.32, 0), '#8a5a34', 0, 0, 3); isi(new THREE.BoxGeometry(.3, .1, .012).translate(.45, 1.5, 0), '#e0263a', 0, 0, 3); isi(new THREE.BoxGeometry(.3, .1, .012).translate(.45, 1.4, 0), '#ffffff', 0, 0, 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('peran', new THREE.Float32BufferAttribute(per, 3)); g.setIndex(idx); return orang = g;
}

// daftar: [{ x, y, z, putar, apung }]. `apung` membuat orang ikut naik turun bersama perahunya.
// Penonton dibagi per ruas jalan supaya yang jauh tidak ikut digambar.
export function buatPenonton(scene, semua, tenang = false) {
  const ruas = new Map(); for (const d of semua) { const k = floor(d.x / 30); ruas.has(k) ? ruas.get(k).push(d) : ruas.set(k, [d]); }
  const kelompok = [...ruas].map(([k, d]) => ({ x: k * 30 + 15, p: satuKelompok(scene, d, tenang) }));
  return { jumlah: semua.length, maju(dt, t, semangat, duduk, x) { for (const k of kelompok) { k.p.m.visible = Math.abs(k.x - x) < 46; if (k.p.m.visible) k.p.maju(dt, t, semangat, duduk); } } };
}
function satuKelompok(scene, daftar, tenang) {
  const N = daftar.length, g = new THREE.InstancedBufferGeometry(), asal = bentukOrang(); for (const k in asal.attributes) g.setAttribute(k, asal.attributes[k]); g.setIndex(asal.index);
  const baju = new Float32Array(N * 3), kulit = new Float32Array(N * 3), sifat = new Float32Array(N * 3), c = new THREE.Color();
  const u = { waktu: { value: 0 }, semangat: { value: .3 }, duduk: { value: 0 } }, bahan = new THREE.MeshLambertMaterial({ vertexColors: true });
  bahan.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `uniform float waktu,semangat,duduk; attribute vec3 peran,iBaju,iKulit,iSifat;
      vec3 gerak(vec3 p){ float f=iSifat.x, w=waktu*(5.+2.*fract(f*7.3)), lompat=abs(sin(w+f*6.28)); float s=semangat*(.6+.4*fract(f*3.7));
        if(peran.z>.5){ float kn=peran.z>1.5?1.:-1.; vec2 bahu=vec2(kn*.15,.7); float a=mix(-kn*2.35,kn*.25*sin(w*1.3+f*9.),smoothstep(.12,.55,s)); if(peran.z>2.5&&iSifat.y<.5) return vec3(0.,.5,0.); vec2 q=p.xy-bahu; p.xy=bahu+vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a)); }
        p.y*=1.-.2*duduk; p.y+=lompat*.34*s*s*(1.-duduk); p.x+=.05*sin(w*.5+f*20.)*s*p.y; return p; }\n` + s.vertexShader
      .replace('#include <begin_vertex>', 'vec3 transformed=gerak(position)*iSifat.z;')
      .replace('#include <color_vertex>', 'vColor=vec4(mix(mix(color,iBaju,peran.x),iKulit,peran.y),1.);');
  };
  const m = new THREE.InstancedMesh(g, bahan, N), o = new THREE.Object3D();
  const taruh = i => { const d = daftar[i]; o.position.set(d.x, d.y, d.z); o.rotation.y = d.putar || 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
  daftar.forEach((d, i) => { const r = (i * .61803) % 1; c.set(BAJU[(i * 5 + floor(i / 9)) % BAJU.length]); baju.set([c.r, c.g, c.b], i * 3); c.set(KULIT[(i * 7) % 4 + (i % 11 === 0 ? 1 : 0)]); kulit.set([c.r, c.g, c.b], i * 3); sifat.set([r, i % 3 === 0 ? 1 : 0, .82 + (i * 13 % 7) * .055], i * 3); taruh(i); });
  g.setAttribute('iBaju', new THREE.InstancedBufferAttribute(baju, 3)); g.setAttribute('iKulit', new THREE.InstancedBufferAttribute(kulit, 3)); g.setAttribute('iSifat', new THREE.InstancedBufferAttribute(sifat, 3));
  m.frustumCulled = false; scene.add(m); const naik = daftar.map((d, i) => d.perahu ? i : -1).filter(i => i >= 0);
  let kini = .3, dudukKini = 0;
  return {
    m, jumlah: N,
    maju(dt, t, semangat, duduk) { kini += (semangat - kini) * (1 - exp(-dt * 4)); dudukKini += ((duduk ? 1 : 0) - dudukKini) * (1 - exp(-dt * 5)); u.waktu.value = tenang ? 0 : t; u.semangat.value = tenang ? Math.min(.35, kini) : kini; u.duduk.value = dudukKini;
      if (naik.length) { for (const i of naik) { daftar[i].y = daftar[i].perahu.y - .1; taruh(i); } m.instanceMatrix.needsUpdate = true; } }
  };
}
// Tribun bertingkat di belakang trek. Mengembalikan tempat berdiri penontonnya.
export function buatTribun(scene, x, z = -7, lebar = 8, baris = 3, y = 0) {
  const d = [], geo = new THREE.BoxGeometry(1, 1, 1), m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .7 }), baris + 6), o = new THREE.Object3D(), c = new THREE.Color(); let n = 0;
  const kotak = (px, py, pz, sx, sy, sz, w) => { o.position.set(px, py, pz); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n++, c.set(w)); };
  for (let b = 0; b < baris; b++) { const h = .35 + b * .42; kotak(x, y + h / 2, z - b * .85, lebar, h, .85, b % 2 ? '#0d8f80' : '#fff3da'); const k = floor(lebar / .72); for (let i = 0; i < k; i++) if ((i * 7 + b * 3) % 9) d.push({ x: x + (i - (k - 1) / 2) * .72 + (b % 2) * .2, y: y + h, z: z - b * .85 + ((i * 13) % 5 - 2) * .04, putar: ((i * 11) % 7 - 3) * .08 }); }
  const zb = z - baris * .85, H = 3.5; for (const s of [-1, 1]) { kotak(x + s * (lebar / 2 - .1), y + H / 2, zb, .14, H, .14, '#fffaf0'); kotak(x + s * (lebar / 2 - .1), y + H / 2 - .2, z + .3, .1, H - .4, .1, '#fffaf0'); }
  kotak(x, y + H, zb + baris * .42 + .1, lebar + .5, .12, baris * .85 + .9, '#e83e52'); kotak(x, y + H - .16, z + .62, lebar + .5, .3, .06, '#ffd23f');
  m.castShadow = m.receiveShadow = true; scene.add(m); return d;
}
export function kerumunan(x, z, n, lebar, y = 0) { return Array.from({ length: n }, (_, i) => ({ x: x + ((i + .5) / n - .5) * lebar, y: typeof y === 'function' ? y(x + ((i + .5) / n - .5) * lebar) : y, z: z - (i * 7 % 3) * .42, putar: ((i * 5) % 7 - 3) * .09 })); }

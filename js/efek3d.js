// Api NOS, asap lembut, gumpalan lumpur, dan garis kecepatan. Semuanya memakai kolam tetap supaya ringan.
import * as THREE from 'three';

const { PI, sin, cos, min, max, random } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
const NAIK = V(0, 1, 0);

// Lidah api: inti putih, berlian kejut, lalu warna truk yang memudar di ujung.
const bentukApi = new THREE.CylinderGeometry(1, 1, 1, 28, 26, true).translate(0, .5, 0);
const bahanApi = (luar, tengah) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide,
  uniforms: { t: { value: 0 }, kuat: { value: 0 }, luar: { value: new THREE.Color(luar) }, tengah: { value: new THREE.Color(tengah) } },
  vertexShader: `uniform float t,kuat; varying float s,hadap; varying float gel;
    void main(){ s=position.y; float a=atan(position.z,position.x);
      gel=sin(s*9.-t*34.+a*2.)*.5+sin(s*17.-t*51.-a*3.)*.3;
      float r=mix(.75,1.25,smoothstep(0.,.18,s))*pow(1.-s,.62)*(1.+gel*.22*s*2.);
      vec3 p=vec3(position.x*r,s,position.z*r); p.x+=sin(t*23.+s*5.)*.18*s; p.z+=cos(t*19.+s*6.)*.18*s;
      vec4 m=modelViewMatrix*vec4(p,1.); vec3 n=normalize(normalMatrix*vec3(position.x,.25,position.z)); hadap=abs(dot(n,normalize(-m.xyz))); gl_Position=projectionMatrix*m; }`,
  fragmentShader: `uniform float t,kuat; uniform vec3 luar,tengah; varying float s,hadap; varying float gel;
    void main(){ float inti=pow(hadap,2.2), pudar=1.-smoothstep(.45,1.,s+gel*.1);
      float berlian=pow(.5+.5*cos(s*30.-1.2),5.)*(1.-smoothstep(.1,.72,s))*smoothstep(.35,.95,hadap)*kuat;
      vec3 c=mix(luar,tengah,smoothstep(.4,.95,inti)*(1.-s*.5)); c=mix(c,vec3(1.),clamp(berlian+smoothstep(.62,1.,inti)*(1.-smoothstep(.0,.4,s)),0.,1.));
      float a=clamp((inti*1.15+.06)*pudar,0.,1.)*smoothstep(0.,.08,kuat);
      gl_FragColor=vec4(c*a*1.1,a*.86);
      #include <colorspace_fragment>
    }`
});

// Pasang api di setiap knalpot truk. `kuat`: 0 mati, .3 gas biasa, 1 NOS penuh.
export function pasangNos(truk) {
  const bahan = bahanApi(...(truk.api || ['#1d4dff', '#7fe6ff'])), warnaAsap = new THREE.Color(0xf3f6fa);
  const api = (truk.knalpot || []).map(k => { const m = new THREE.Mesh(bentukApi, bahan); m.position.copy(k.p).addScaledVector(k.arah, -.12); m.quaternion.setFromUnitVectors(NAIK, k.arah); m.visible = false; m.renderOrder = 5; m.frustumCulled = false; m.userData.jari = k.jari; truk.badan.add(m); return m; });
  let kini = 0, letup = 0, antre = 0, putaran = 0, tempuh = 0, ke = 0; const r0 = truk.roda[0], belakang = truk.roda.filter(r => r.position.x < 0);
  const p = V(0, 0, 0), a = V(0, 0, 0), q = new THREE.Quaternion();
  return {
    nilai: () => kini,
    letup() { letup = 1; },
    // Titik dan arah knalpot di dunia, untuk asap dan percikan.
    ujung(i) { const k = truk.knalpot[i % truk.knalpot.length]; truk.badan.localToWorld(p.copy(k.p)); a.copy(k.arah).applyQuaternion(truk.badan.getWorldQuaternion(q)); return { p, a }; },
    maju(dt, t, kuat, efek, skala = 1, tenang = false) {
      kini += (kuat - kini) * (1 - Math.exp(-dt * (kuat > kini ? 14 : 7))); letup = max(0, letup - dt * 7);
      const k = max(kini, letup * .42); bahan.uniforms.t.value = tenang ? 0 : t; bahan.uniforms.kuat.value = k;
      for (const m of api) { m.visible = k > .02; const j = m.userData.jari; m.scale.set(j * (1.05 + k * .75), .12 + k * 2.7, j * (1.05 + k * .75)); }
      // Jejak ban dari skin: satu butir setiap roda menempuh jarak tertentu, warnanya bergiliran seperti pola.
      const maju = min(1.2, Math.abs(r0.rotation.z - putaran) * truk.jari); putaran = r0.rotation.z;
      if (!efek || tenang) return;
      if (truk.jejak && dt > 0) { const J = truk.jejak; tempuh += maju; for (let n = 0; tempuh > .42 && n < 3; n++) { tempuh -= .42; const r = belakang[ke % belakang.length], w = J.warna[(ke >> 1) % J.warna.length]; ke++; r.getWorldPosition(p); p.y -= truk.jari * skala * .8; if (J.jenis === 'asap') efek.asap(p, V((random() - .5) * .5, .5 + random() * .4, (random() - .5) * .5), .6 * skala, w, 1.15, .75); else efek.gumpal(p, V((random() - .5) * 2.6, 1.6 + random() * 2, (random() - .5) * 2.6), w, .11 * skala); } if (tempuh > 1) tempuh = 0; }
      antre += dt * (kini > .6 ? 46 : kini > .08 ? 14 : 0);
      while (antre > 1) {
        antre--; const i = Math.floor(random() * 2), { p, a } = this.ujung(i), nos = kini > .6;
        efek.asap(V(p.x + a.x * (nos ? 2.4 : .3) * skala, p.y + a.y * (nos ? 2.4 : .3) * skala, p.z), V(a.x * (nos ? 5 : 1.5) + (random() - .5), a.y * 3 + .5 + random() * .6, (random() - .5) * 1.1), (nos ? .42 : .24) * skala * 1.6, nos ? warnaAsap : 0xc9c6cf, nos ? .8 : .7, nos ? .34 : .26);
        if (nos && truk.percik && random() < .5) efek.gumpal(p, V(a.x * 5 + random() - .5, 1.5 + random() * 2, (random() - .5) * 2.4), truk.percik[Math.floor(random() * truk.percik.length)], .05 + random() * .05);
      }
    }
  };
}

export function buatEfek(scene, kamera, renderer, tenang = false) {
  // Asap: bulatan lembut yang membesar lalu memudar.
  const N = 170, pos = new Float32Array(N * 3), sif = new Float32Array(N * 2), wrn = new Float32Array(N * 3), asap = Array.from({ length: N }, () => ({ v: V(0, 0, 0), u: 0, lama: 1, s: 0, a: 0 }));
  const g = new THREE.BufferGeometry(), at = (n, d, k) => { const b = new THREE.BufferAttribute(d, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
  const aPos = at('position', pos, 3), aSif = at('sif', sif, 2), aWrn = at('wrn', wrn, 3);
  const bahan = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { skala: { value: 600 } },
    vertexShader: 'attribute vec2 sif; attribute vec3 wrn; uniform float skala; varying float a; varying vec3 w; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); a=sif.y; w=wrn; gl_PointSize=min(sif.x*skala/-m.z,240.); gl_Position=sif.y>0.?projectionMatrix*m:vec4(2.,2.,2.,1.); }',
    fragmentShader: 'varying float a; varying vec3 w; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); float k=smoothstep(1.,.15,r+.12*sin(atan(p.y,p.x)*5.)*r); if(k<.01) discard; gl_FragColor=vec4(w*(1.-.16*p.y*r-.08),a*k);\n#include <colorspace_fragment>\n}'
  });
  const titik = new THREE.Points(g, bahan); titik.frustumCulled = false; titik.renderOrder = 4; scene.add(titik);

  // Gumpalan lumpur: bulatan basah yang memanjang searah gerak, lalu pecah di tanah.
  const M = 150, gum = Array.from({ length: M }, () => ({ p: V(0, -9, 0), v: V(0, 0, 0), u: 0, s: 0 })), wadah = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: .22 }), M), c = new THREE.Color();
  for (let i = 0; i < M; i++) wadah.setColorAt(i, c.set('#3a2010')); wadah.frustumCulled = false; wadah.castShadow = true; scene.add(wadah);
  // Garis kecepatan.
  const L = 26, garis = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .012, .012), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), L), gp = Array.from({ length: L }, (_, i) => ({ x: (i * 1.7) % 16 - 8, y: .5 + (i * 7 % 13) * .28, z: (i * 5 % 11) * .7 - 5, l: .8 + i % 4 * .5 })); garis.frustumCulled = false; scene.add(garis);
  let ia = 0, ig = 0; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), arah = V(0, 0, 0), uk = V(1, 1, 1);
  return {
    asap(p, v, s, warna, lama = .8, a = .4) { if (tenang) return; const i = ia++ % N, b = asap[i]; pos.set([p.x, p.y, p.z], i * 3); b.v.copy(v); b.u = b.lama = lama * (.8 + random() * .4); b.s = s * (.8 + random() * .5); b.a = a; c.set(warna); wrn.set([c.r, c.g, c.b], i * 3); aWrn.needsUpdate = true; },
    gumpal(p, v, warna, s) { if (tenang) return; const i = ig++ % M, b = gum[i]; b.p.copy(p); b.v.copy(v); b.s = s; b.u = 2.2; wadah.setColorAt(i, c.set(warna)); wadah.instanceColor.needsUpdate = true; },
    // Cipratan lumpur melebar, mis. saat ban masuk kubangan.
    cebur(p, n, kuat = 1, warna = ['#3a2010', '#54301a', '#2c180c']) { for (let i = 0; i < n; i++) { const a = random() * PI * 2, r = kuat * (.8 + random() * 1.9); this.gumpal(V(p.x + cos(a) * .2, p.y, p.z + sin(a) * .2), V(cos(a) * r, kuat * (2 + random() * 3.4), sin(a) * r), warna[i % warna.length], .02 + random() ** 2 * .06 * min(1.4, kuat)); } },
    maju(dt, tanah = () => 0, laju = 0, xKamera = 0) {
      bahan.uniforms.skala.value = renderer.domElement.height / (2 * Math.tan(kamera.fov * PI / 360));
      asap.forEach((b, i) => { if (b.u <= 0) { sif[i * 2 + 1] = 0; return; } b.u -= dt; const k = 1 - b.u / b.lama; b.v.multiplyScalar(1 - min(.9, 2.6 * dt)); b.v.y += .7 * dt; pos[i * 3] += b.v.x * dt; pos[i * 3 + 1] += b.v.y * dt; pos[i * 3 + 2] += b.v.z * dt; sif[i * 2] = b.s * (1 + k * 2.6); sif[i * 2 + 1] = max(0, b.a * (1 - k) * min(1, k * 9)); });
      aPos.needsUpdate = aSif.needsUpdate = true;
      gum.forEach((b, i) => {
        if (b.u > 0) { b.u -= dt; b.v.y -= 11 * dt; b.p.addScaledVector(b.v, dt); const y = tanah(b.p.x, b.p.z) + .02; if (b.p.y < y && b.v.y < 0) { b.p.y = y; b.v.set(0, 0, 0); b.u = min(b.u, .5); } }
        const l = b.v.length(), s = b.u > 0 ? b.s * min(1, b.u * 3) : .0001; if (l > .1) q.setFromUnitVectors(NAIK, arah.copy(b.v).divideScalar(l)); else q.identity();
        wadah.setMatrixAt(i, m4.compose(b.p, q, l > .1 ? uk.set(s * .8, s * (1 + min(.9, l * .1)), s * .8) : uk.set(s * 1.7, s * .3, s * 1.7)));
      });
      wadah.instanceMatrix.needsUpdate = true;
      garis.material.opacity += ((tenang ? 0 : laju) * .5 - garis.material.opacity) * (1 - Math.exp(-dt * 6)); garis.visible = garis.material.opacity > .02;
      if (garis.visible) { q.identity(); gp.forEach((b, i) => { b.x -= dt * 30; if (b.x < -9) b.x += 18; garis.setMatrixAt(i, m4.compose(arah.set(xKamera + b.x, b.y, b.z), q, uk.set(b.l * (1 + laju), 1, 1))); }); garis.instanceMatrix.needsUpdate = true; }
    }
  };
}

// Isi perjalanan "Turun ke Pantai": garasi di kedua ujung, kambing yang menyeberang, lingkaran api, terumbu karang, gelembung angkat, dan gua naga laut.
import * as THREE from 'three';
import { S, V, tenang } from './arena3d.js';
import { tekstur } from './panggung3d.js';
import { buatRintang, buatApi } from './rintang3d.js';
import { buatPenyu, buatIkan, buatLumba, pipa } from './makhluk3d.js';
import { L, PANTAI, NAGA, GARASI, MUKA, LANDAI, Y, di, tanah, lipat, mulus } from './jalan-pantai3d.js';
import { satukan, kotak, bola, atap } from './dunia-pantai3d.js';
const { PI, sin, cos, abs, min, max, exp, random } = Math;

export const KAMBING = 192, CINCIN = LANDAI.slice(1).map(l => l[0] + 4.2), GELEMBUNG = [[PANTAI + 74, -1.5], [PANTAI + 104, 1.5], [PANTAI + 138, 0]];

/* ---------- garasi ---------- */
// Bangunan memanjang di sepanjang jalan. Pintunya menghadap ke x positif di bentuk aslinya.
function buatGarasi(scene, s0, arah) {
  const g = new THREE.Group(), p = di(s0), P = GARASI, T = 5.6, W = 4.7, mat = S(0xffffff, .8, { vertexColors: true }); g.position.set(p.x, p.y, p.z); g.rotation.y = p.a + (arah < 0 ? PI : 0); scene.add(g);
  const taruh = (geo, m = mat, bayang = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = bayang; o.receiveShadow = true; g.add(o); return o; };
  const ban = (x, y, z) => [new THREE.TorusGeometry(.42, .19, 8, 18).rotateX(PI / 2).translate(x, y, z), '#2a2833'], rak = z => [[kotak(3.2, .1, .6, -P * .55, 1.7, z), '#a8633a'], [kotak(3.2, .1, .6, -P * .55, 2.8, z), '#a8633a'], ...[-1.2, -.5, .3, 1].map((x, i) => [new THREE.CylinderGeometry(.2, .2, .5, 12).translate(-P * .55 + x, 2 + (i % 2) * 1.1, z), ['#e0454f', '#ffd23f', '#2fa89a', '#3a86d8'][i]])];
  const isi = [
    ...[-1, 1].flatMap(z => [[kotak(P, T, .3, -P / 2, T / 2, z * W), '#ffe1a8', .86], [kotak(P, .9, .34, -P / 2, .45, z * W), '#0d8a7b'], [kotak(.5, T, .5, -.2, T / 2, z * (W - .1)), '#2b2350']]), [kotak(.3, T, W * 2, -P, T / 2, 0), '#ffe1a8', .86], [kotak(.32, .9, W * 2, -P, .45, 0), '#0d8a7b'],
    [kotak(.5, .95, W * 2 + .3, -.2, T - .3, 0), '#2b2350'], [kotak(P + .9, .25, W * 2 + 1, -P / 2, T + .1, 0), '#fff8ea'], [atap(W * 2 + 1.1, P + 1, 1.7, 0, T + .2, 0).rotateY(PI / 2).translate(-P / 2, 0, 0), '#c8553a', .8],
    ban(-1.7, .2, W - .8), ban(-1.7, .58, W - .8), ban(-1.7, .96, W - .8), ban(-2.9, .2, W - .8), ...rak(W - .5), ...rak(.5 - W), [kotak(1.5, 1.1, .8, -2.2, .55, .7 - W), '#e0454f'], [kotak(1.5, .1, .84, -2.2, .75, .7 - W), '#fff8ea']
  ]; taruh(satukan(isi)); taruh(satukan([-3, -7, -11].map(x => [kotak(.3, .1, 3.4, x, T - .06, 0), '#fff4cf'])), new THREE.MeshBasicMaterial({ vertexColors: true }), false);
  const alas = tekstur(256, 256, (k, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { k.fillStyle = (i + j) % 2 ? '#efe6d6' : '#8a90a6'; k.fillRect(i * w / 4, j * w / 4, w / 4, w / 4); } }).t; alas.wrapS = alas.wrapT = THREE.RepeatWrapping; alas.repeat.set(2, 1.4); taruh(new THREE.PlaneGeometry(P - .4, W * 2 - .3).rotateX(-PI / 2).translate(-P / 2, .045, 0), S(0xffffff, .5, { map: alas }), false);
  const nama = tekstur(1024, 192, (k, w, h) => { k.fillStyle = '#ffd23f'; k.strokeStyle = '#2b2350'; k.lineWidth = 16; k.beginPath(); k.roundRect(10, 10, w - 20, h - 20, 46); k.fill(); k.stroke(); k.fillStyle = '#2b2350'; k.font = '900 116px ui-rounded,Nunito,"Trebuchet MS",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('GARASI KILAT', w / 2, h / 2 + 8, w - 90); }).t;
  taruh(new THREE.PlaneGeometry(6.4, 1.2).rotateY(PI / 2).translate(.56, T + .5, 0), new THREE.MeshStandardMaterial({ map: nama, transparent: true, roughness: .6 }), false);
  // Pintu gulung: bilah mendatar yang terangkat ke atas.
  const H = T - .78, bilah = tekstur(64, 512, (k, w, h) => { for (let i = 0; i < 12; i++) { const y = i * h / 12, q = k.createLinearGradient(0, y, 0, y + h / 12); q.addColorStop(0, '#22b3a0'); q.addColorStop(.8, '#0d8a7b'); q.addColorStop(1, '#07564d'); k.fillStyle = q; k.fillRect(0, y, w, h / 12); } }).t; bilah.wrapT = THREE.RepeatWrapping;
  const pintu = taruh(new THREE.BoxGeometry(.12, H, W * 2 - .8).translate(0, -H / 2, 0), S(0xffffff, .5, { map: bilah })); pintu.position.set(-.22, H, 0); let buka = 0;
  return { g, get buka() { return buka; }, atur(k) { buka = k; pintu.scale.y = max(.02, 1 - k * .97); bilah.repeat.y = max(.02, 1 - k * .97); } };
}

/* ---------- kambing ---------- */
const bentukKambing = w => satukan([[bola(.42, 0, .72, 0, 1.25, .85, .8), w, .8], [bola(.24, .62, 1.06, 0, 1.15, .95, .85), w], [bola(.12, .86, .98, 0, 1, .8, .9), '#f3c9a8'], ...[-1, 1].flatMap(z => [[bola(.045, .74, 1.15, z * .17), '#1c1420'], [new THREE.ConeGeometry(.06, .34, 6).rotateZ(.7).translate(.46, 1.38, z * .1), '#8a7258'], [bola(.13, .5, 1.08, z * .27, .5, .5, 1.2), w], ...[-.3, .32].map(x => [new THREE.CylinderGeometry(.07, .06, .5, 6).translate(x, .25, z * .19), '#5b4636'])]), [bola(.11, -.56, .92, 0), w], [new THREE.ConeGeometry(.06, .22, 5).rotateX(PI).translate(.84, .8, 0), '#fff8ea']]);

/* ---------- karang ---------- */
const urut = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const KARANG = [
  () => satukan(urut(7, i => { const u = i * .9, r = .35 + i % 3 * .16; return [pipa([[0, 0, 0], [cos(u) * r * .5, .55, sin(u) * r * .5], [cos(u) * r * 1.3, 1 + i % 4 * .18, sin(u) * r * 1.3]], .1, 5, 5), '#ffffff', .6]; })),
  () => { const g = new THREE.SphereGeometry(1, 16, 9, 0, PI * 2, 0, PI * .56), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .05 * sin(8 * x + 3 * sin(5 * z)) * sin(8 * z); p.setXYZ(i, x * k, y * k * .75, z * k); } g.computeVertexNormals(); return satukan([[g, '#ffffff', .5]]); },
  () => satukan(urut(6, i => [new THREE.CylinderGeometry(.2, .13, .7 + i % 3 * .4, 9, 1, true).translate(.34 * cos(i * 1.1) * (i ? 1 : 0), .35 + i % 3 * .2, .34 * sin(i * 1.1) * (i ? 1 : 0)), '#ffffff', .5])),
  () => satukan([[new THREE.CylinderGeometry(.12, .22, .6, 8).translate(0, .3, 0), '#cfcfcf'], [bola(1, 0, .62, 0, 1, .13, .85), '#ffffff'], [bola(1, .15, .95, .05, .62, .1, .55), '#f0f0f0']]),
  () => satukan([[bola(.9, 0, .2, 0, 1.2, .7, 1, 8), '#8d8a99', .6], [bola(.5, .8, .1, .3, 1, .8, 1, 7), '#7b788a', .6]])
];
const WARNA_KARANG = ['#ff6f91', '#ff9a3d', '#b06bf0', '#ffd23f', '#3fd0c0', '#f0486a', '#6fc8ff'];

export function buatIsi({ scene, dunia, efek }) {
  const { acak, letak, sebar, saat } = dunia, awal = buatGarasi(scene, GARASI, 1), akhir = buatGarasi(scene, L - GARASI, -1); awal.atur(0); akhir.atur(1);

  // Kambing berdiri di jalan sampai mendengar klakson, lalu melompat-lompat ke tepi.
  const kawan = [[-.4, -2.1, '#fffaf0'], [.7, -.8, '#c99a6a'], [-.6, .5, '#fffaf0'], [.5, 1.7, '#8a6a52']].map(([a, d, w], i) => { const m = new THREE.Mesh(bentukKambing(w), S(0xffffff, .85, { vertexColors: true })); m.castShadow = m.receiveShadow = true; m.scale.setScalar(i === 3 ? .72 : .95); scene.add(m); return { m, s: KAMBING + a, d, u: 0, i, sisi: d < 0 ? -1 : 1 }; }), kambing = { pergi: false, ulang() { kambing.pergi = false; for (const k of kawan) k.u = 0; }, minggir() { kambing.pergi = true; } };

  // Lingkaran api berdiri di atas titik tertinggi lompatan.
  const besi = S(0x5a4650, .45, { metalness: .5, emissive: 0xff4a00, emissiveIntensity: .35 }), tiang = S(0xf4efe2, .7), JARI = 2.5;
  const cincin = CINCIN.map(s => { const g = new THREE.Group(), p = di(s); g.position.set(p.x, p.y + 2.5, p.z); g.rotation.y = p.a; scene.add(g); const t = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; g.add(o); }; t(new THREE.TorusGeometry(JARI, .12, 10, 44).rotateY(PI / 2), besi); for (const a of [1, -1]) t(new THREE.CylinderGeometry(.1, .16, 2.6, 8).translate(0, -1.3, a * (JARI + .08)), tiang); return { s, g, letup: 0, api: buatApi(g, 26, (i, P) => { const a = i / 26 * PI * 2; P.set(0, sin(a) * JARI, cos(a) * JARI); return Math.atan2(cos(a), sin(a) * .75 + .55); }) }; });

  /* ---------- dasar laut ---------- */
  const laut = new THREE.Group(); scene.add(laut); const D = KARANG.map(() => []);
  for (let i = 0; i < 230; i++) { const dekat = i % 3 === 0, s = PANTAI + 26 + acak() * 176, sisi = acak() < .5 ? -1 : 1, o = letak(s, sisi * (dekat ? 4.3 + acak() * 1.4 : 6.2 + acak() ** 1.5 * 20), dekat ? .4 + acak() * .35 : .8 + acak() * 1.3, acak() * 6, WARNA_KARANG[i % 7], .85 + acak() * .4); if (o.y < MUKA - 2.6 && abs(s - NAGA) > (sisi && dekat ? 10 : 9)) D[i % 5].push(o); } D[4].forEach(o => { delete o.w; });
  const matKarang = S(0xffffff, .7, { vertexColors: true, side: THREE.DoubleSide }); KARANG.forEach((f, i) => sebar(f(), D[i], { mat: matKarang, induk: laut, jauh: null, batas: 58 }));
  // Rumput laut meliuk mengikuti arus.
  const helai = satukan(urut(5, i => [new THREE.PlaneGeometry(.2, 2.2 + i % 3 * .5, 1, 7).translate(0, 1.1 + i % 3 * .25, 0).rotateY(i * 1.3).translate(.28 * cos(i * 2.2), 0, .28 * sin(i * 2.2)), i % 2 ? '#4fb86a' : '#2f9a62', .5])), matRumput = S(0xffffff, .8, { vertexColors: true, side: THREE.DoubleSide });
  matRumput.onBeforeCompile = o => { o.uniforms.t = saat.t; o.vertexShader = 'uniform float t;\n' + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 dp=vec3(instanceMatrix[3]); float k=position.y*position.y*.075; transformed.x+=sin(t*1.5+position.y*1.3+dp.x)*k; transformed.z+=cos(t*1.2+position.y*1.1+dp.z)*k;'); };
  const R = []; for (let i = 0; i < 90; i++) { const o = letak(PANTAI + 28 + acak() * 170, (acak() < .5 ? -1 : 1) * (4.6 + acak() ** 1.6 * 16), .6 + acak() * .6, acak() * 6); if (o.y < MUKA - 3 && abs(o.s - NAGA) > 9) R.push(o); } sebar(helai, R, { bayang: false, mat: matRumput, induk: laut, jauh: null, batas: 50 });
  const T = (s, d, y, ...lain) => { const p = di(PANTAI + s, d); return [p.x, p.y + y, p.z, ...lain]; };
  const ikan = buatIkan(laut, [T(46, -5, 2.4, 12, 1, 1.5, .5), T(62, 5, 1.6, 9, 0, 1, .7), T(80, -6, 3, 14, 2, 1.8, .45), T(98, 5.5, 2.6, 12, 1, 1.6, .5), T(116, -5, 1.7, 10, 0, 1.1, .65), T(134, 5.5, 3, 14, 2, 1.7, .5), T(152, -5.5, 2.2, 11, 0, 1.3, .6)], { emissive: 0x223344, emissiveIntensity: .5 }), penyu = [[58, .8, -4.6], [112, .62, 4.4]].map(([s, u, d]) => ({ p: buatPenyu(laut, u), s, d }));
  const naga = buatRintang(laut, { isi: [['naga', NAGA]], panjang: 1e6, di(s, O) { const p = di(s), q = di(s + 3); O.p.set(p.x, p.y - .35, p.z); O.maju.set(q.x - p.x, 0, q.z - p.z).normalize(); O.atas.set(0, 1, 0); return O; } }, { tenang, naga: 0x1f9ea8 }); naga.daftar[0].g.scale.setScalar(1.55); naga.daftar[0].sisa = naga.daftar[0].nyala = 0;
  // Kolom gelembung mengangkat truk ke bintang di atasnya.
  const NG = 26, gel = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 9, 7), new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, roughness: .05, transparent: true, opacity: .55, depthWrite: false }), NG * GELEMBUNG.length), kolom = GELEMBUNG.map(([s, d]) => { const p = di(s, d), o = new THREE.Mesh(new THREE.TorusGeometry(.95, .2, 8, 24).rotateX(PI / 2), S(0xffc6d6, .7)); o.position.set(p.x, p.y + .02, p.z); o.scale.y = .5; o.receiveShadow = true; laut.add(o); return p; }); gel.frustumCulled = false; laut.add(gel);
  // Berkas cahaya dari permukaan.
  const sinar = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: saat.t }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t; varying vec2 u; void main(){ float k=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x)*smoothstep(0.,.35,u.y); gl_FragColor=vec4(vec3(.65,.95,1.)*k*.16*(.7+.3*sin(t*.8+u.y*3.)),1.); }' }), berkas = urut(9, i => { const p = di(PANTAI + 38 + i * 15, (i % 2 ? 1 : -1) * (4 + i % 3 * 2.4)), m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 11), sinar); m.position.set(p.x, p.y + 3.4, p.z); m.rotation.set(0, p.a + PI / 2, .32); laut.add(m); return m; });

  // Lumba-lumba melompat di dekat pantai.
  const lumba = buatLumba(scene, 3), o3 = new THREE.Object3D(), lompat = [0, 1, 2].map(i => di(PANTAI + 30 + i * 5, 13 + i * 3)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), uk = V(1, 1, 1), v = V(0, 0, 0);

  return {
    awal, akhir, kambing, cincin, kolom,
    maju(dt, t, s, bawah) {
      const j = tenang ? 0 : 1;
      for (const k of kawan) { k.m.visible = abs(s - KAMBING) < 90; if (!k.m.visible) continue; if (kambing.pergi) k.u = min(1, k.u + dt * (.85 - k.i * .07)); const e = mulus(k.u, 0, 1), d = k.d + (k.sisi * 5.1 - k.d) * e, p = di(k.s, d), jalan = k.u > 0 && k.u < 1, naik = jalan ? abs(sin(k.u * PI * 4)) * .42 : j * .02 * abs(sin(t * 2 + k.i)); k.m.position.set(p.x, tanah(p.x, p.z) + naik, p.z); k.m.rotation.set(0, p.a + PI + (jalan ? -k.sisi * PI / 2 : k.u >= 1 ? -k.sisi * .9 : (k.i % 2 ? .5 : -.4)) + j * .12 * sin(t * 1.1 + k.i * 2), 0); }
      for (const c of cincin) { c.letup = max(0, c.letup - dt * 1.3); c.g.visible = abs(s - c.s) < 95; if (c.g.visible) c.api(t + c.s, 1 + c.letup * .9, tenang); }
      laut.visible = bawah || s > PANTAI - 26 && s < PANTAI + 232; awal.g.visible = s < 120; akhir.g.visible = s > L - 130;
      if (laut.visible) {
        { const p = di(s + 14); ikan.maju(t, p.x, p.z); } for (const { p, s: a, d } of penyu) { const u = t * .16 + a, r = di(PANTAI + a + 9 * sin(u) * j, d); p.g.position.set(r.x, r.y + 2.7 + .3 * sin(t * .7 + a), r.z); p.g.rotation.y = r.a + (cos(u) > 0 ? 0 : PI); p.maju(t, .8, .8); }
        naga.daftar[0].g.visible = s > NAGA - 70; naga.maju(dt, t, s); kolom.forEach((p, n) => { for (let i = 0; i < NG; i++) { const u = ((i / NG + t * .16 * (1 + i % 3 * .12)) % 1), r = .25 + .75 * ((i * 37 % 10) / 10), a = i * 2.4 + t * .8, k = (.07 + (i * 13 % 7) * .022) * min(1, u * 8) * min(1, (1 - u) * 6); gel.setMatrixAt(n * NG + i, M.compose(v.set(p.x + cos(a) * r, p.y + .1 + u * 5.4, p.z + sin(a) * r), q, uk.setScalar(max(.0001, k)))); } }); gel.instanceMatrix.needsUpdate = true;
        berkas.forEach((m, i) => { m.visible = bawah; m.rotation.z = .32 + j * .05 * sin(t * .5 + i); });
      }
      lumba.visible = !bawah && s > PANTAI - 90 && s < PANTAI + 20; if (lumba.visible) { lompat.forEach((p, i) => { const u = (t * .42 + i * .27) % 1, y = u < .6 ? 1.9 * sin(u / .6 * PI) - .9 : -2.5, a = p.a; o3.position.set(p.x + cos(a) * (u * 7 - 3), MUKA + y, p.z - sin(a) * (u * 7 - 3)); o3.rotation.set(0, a, .9 * cos(min(1, u / .6) * PI)); o3.updateMatrix(); lumba.setMatrixAt(i, o3.matrix); }); lumba.instanceMatrix.needsUpdate = true; }
    }
  };
}

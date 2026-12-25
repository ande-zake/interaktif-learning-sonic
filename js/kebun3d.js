// Dua truk kebun: Ulat Pelangi yang bersayap kupu-kupu saat NOS, dan Kura-kura Roket. Semua karakter asli.
import * as THREE from 'three';
import { V, berlubang, cat } from './durian3d.js';
import { S, runcing, sisi, rangka, matang, lonjong, kursi, pipa, pipaBelakang } from './monster3d.js';
import { telur, balok, batang, adonan, pahat, tempel } from './pahat3d.js';
import { JENDELA, DEPAN, BINGKAI, KACA, mata, lekuk } from './rimba3d.js';

const { PI, sin, cos, max } = Math;
// Benda dipasang ke kelompok kepala, supaya mata dan mulut ikut menoleh.
const untuk = (r, induk) => ({ ...r, badan: induk });
// Petak segi enam: hd bernilai 0 di tengah petak dan .5 di tepinya.
export const HEKS = p => `vec2 hp=${p}, hr=vec2(1.,1.7320508), hh=hr*.5, ha=mod(hp,hr)-hh, hb=mod(hp-hh,hr)-hh, hg=dot(ha,ha)<dot(hb,hb)?ha:hb; float hd=max(abs(hg.x),dot(abs(hg),vec2(.5,.8660254)));`;

/* ---------- Ulat Pelangi ---------- */
const PELANGI = [0xe83e4a, 0xff8f1f, 0xffd12e, 0x4fbf4a, 0x2f8fe8, 0x9a55dd];
function gambarSayap() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const depan = () => { g.beginPath(); g.moveTo(6, 262); g.bezierCurveTo(60, 120, 210, 8, 400, 14); g.bezierCurveTo(520, 26, 512, 150, 430, 220); g.bezierCurveTo(340, 286, 140, 290, 6, 262); }, belakang = () => { g.beginPath(); g.moveTo(6, 262); g.bezierCurveTo(120, 262, 300, 262, 360, 330); g.bezierCurveTo(410, 410, 330, 506, 232, 492); g.bezierCurveTo(120, 470, 40, 370, 6, 262); };
  for (const [f, w, x, y] of [[belakang, ['#ffe26a', '#ff8fc4', '#8a5cf0'], 380, 520], [depan, ['#fff0a0', '#ff9a3c', '#f0428f'], 470, 60]]) {
    f(); const a = g.createRadialGradient(6, 262, 20, 6, 262, 480); w.forEach((k, i) => a.addColorStop([.1, .55, 1][i], k)); g.fillStyle = a; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(60,20,70,.55)'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(6, 262); g.quadraticCurveTo((x + 6) / 2 + (i - 2) * 26, (y + 262) / 2 + (i - 2) * 34, x + (i - 2) * 60, y + (i - 2) * 74 * (f === depan ? 1 : -.2)); g.stroke(); } g.restore();
    f(); g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = '#3a1a50'; g.stroke();
  }
  for (const [x, y, r, w] of [[372, 104, 40, '#5fd8ff'], [292, 190, 25, '#ffffff'], [262, 398, 34, '#5fd8ff']]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#3a1a50'; g.fill(); g.beginPath(); g.arc(x, y, r * .68, 0, 7); g.fillStyle = w; g.fill(); }
  for (const [x, y] of [[446, 56], [466, 104], [458, 152], [340, 442], [300, 474]]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = '#fff'; g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function buatUlat(warna) {
  const r = rangka({ velg: 0x9a55dd, hias: 0xffe27a, pegas: 0xff7fb8, kelopak: { n: 6, bentuk: [.07, .13, .045] } }), W = PELANGI.map(w => S(w, .3)), TINTA = S(0x3a1a50, .4);
  const KABIN = telur(-.25, 2.46, 0, .99, .74, .92);
  const kulit = adonan([[balok(-.3, 1.94, 0, 1.4, .4, .8, .36), 0], [KABIN, .1], [telur(.82, 2.2, 0, .6, .64, .82), .1], [telur(-1.28, 2.2, 0, .6, .64, .82), .1]]);
  const bodi = berlubang(cat(warna), 'badan-ulat', `
    float g=awan(q*2.4)-.5; diffuseColor.rgb*=1.+.1*g; float atas=smoothstep(1.66,1.74,q.y+.04*g);
    float s1=smoothstep(.065,.085,abs(q.x-.5+.1*(q.y-2.))), s2=smoothstep(.065,.085,abs(q.x+.98-.1*(q.y-2.))); diffuseColor.rgb=mix(vec3(.81,.05,.07),diffuseColor.rgb,max(s1,1.-atas)); diffuseColor.rgb=mix(vec3(1.,.27,.015),diffuseColor.rgb,max(s2,1.-atas));
    diffuseColor.rgb=mix(vec3(1.,.9,.62)*mix(.78,1.,smoothstep(.06,.12,abs(fract(q.x*3.2)-.5))),diffuseColor.rgb,atas);
    lubang=min(min(${JENDELA(.0, 2.62, .3, .2)},${JENDELA(-.66, 2.6, .27, .18)}),${DEPAN(.2, 2.74, .46, .16)}+step(.66,q.x)); ${BINGKAI}`);
  bodi.metalness = .12; r.taruh(pahat(kulit, [-2.1, 1.35, 0], [1.6, 3.35, 1.1], .052), bodi); KACA(r, KABIN); r.taruh(lonjong(-.3, 2.02, 0, .95, .1, .74), r.m.gelap); kursi(r, -.2, 2.44);
  // Kancing warna-warni di setiap ruas, urut seperti pelangi dari depan ke belakang. Tepinya putih supaya tetap terlihat di cat apa pun.
  const kancing = (p, s, w, induk) => { r.taruh(lonjong(p.x, p.y, p.z, s * 1.25, s * 1.25, .045), r.m.putih, induk); r.taruh(lonjong(p.x, p.y, p.z, s, s, .075), W[w], induk); };
  for (const z of [1, -1]) [[.86, 2.2, .16, 0], [-.3, 2.12, .12, 1], [-1.34, 2.2, .16, 2]].forEach(([x, y, s, i]) => kancing(tempel(kulit, V(x, y, z * 2), V(0, 0, -z)), s, i, r.badan));

  // Kepala bulat yang menoleh, dengan pipi merona dan sepasang antena.
  const kepala = new THREE.Group(), k = untuk(r, kepala); kepala.position.set(1.62, 2.36, 0); r.badan.add(kepala);
  const muka = adonan([[telur(0, 0, 0, .62, .6, .68), 0], [telur(.36, -.2, 0, .32, .27, .48), .24]]), wajah = berlubang(cat(warna), 'kepala-ulat', `
    float w=length(vec3((q.x-.62)*.7,(q.y+.12)*1.05,q.z*.86)); diffuseColor.rgb=mix(vec3(1.,.9,.62),diffuseColor.rgb,smoothstep(.5,.53,w)); float pp=length(vec3((q.x-.5)*.6,(q.y+.17)*1.25,abs(q.z)-.4)); diffuseColor.rgb=mix(vec3(1.,.36,.36),diffuseColor.rgb,smoothstep(.07,.15,pp));`); wajah.metalness = .12;
  r.taruh(pahat(muka, [-.8, -.75, 0], [.85, .75, .8], .05), wajah, kepala); mata(k, muka, V(2, .15, .25), V(-1, 0, 0), { s: .19, iris: S(0x7a3fd0, .2) }); lekuk(k, muka, [[.8, -.24, .01], [.78, -.25, .12], [.7, -.2, .24], [.6, -.12, .34]], .024);
  r.taruh(lonjong(.71, -.07, 0, .06, .05, .07), W[1], kepala);
  const antena = [1, -1].map(z => { const a = new THREE.Group(); a.position.set(.02, .5, z * .22); kepala.add(a); r.taruh(runcing([V(0, 0, 0), V(.02, .26, z * .06), V(.16, .46, z * .16), V(.3, .5, z * .24)], () => .034, 26, 10), TINTA, a); r.taruh(lonjong(.32, .51, z * .25, .1, .1, .1), W[z > 0 ? 0 : 4], a); return a; });

  // Tiga ruas ekor yang berayun beriringan, masing-masing menempel pada ruas sebelumnya.
  const polos = cat(warna), ekor = berlubang(cat(warna), 'ekor-ulat', ''), ruas = []; polos.metalness = ekor.metalness = .12; let induk = r.badan;
  [[-1.82, 2.2, .52, 3], [-.62, .04, .44, 4], [-.54, .08, .34, 5]].forEach(([x, y, s, w]) => { const e = new THREE.Group(); e.position.set(x, y, 0); induk.add(e); r.taruh(new THREE.SphereGeometry(1, 40, 28).scale(s * .86, s, s * 1.18), ekor, e); for (const z of [1, -1]) kancing(V(-.03, 0, z * s * 1.16), s * .27, w, e); ruas.push(e); induk = e; });
  r.taruh(runcing([V(-.2, .1, 0), V(-.42, .3, 0), V(-.44, .56, 0)], t => .085 * (1 - t) + .02, 20, 12), W[1], induk);
  // Kaki mungil bersepatu, di sela roda dan di bawah kepala.
  for (const z of [1, -1]) [[.24, 0], [-.24, 4], [1.02, 2]].forEach(([x, w], i) => { const y = i > 1 ? 1.86 : 1.62; r.taruh(runcing([V(x, y + .1, z * .66), V(x, y, z * .92), V(x, y - .18, z * .98)], () => .07, 16, 10), polos); r.taruh(lonjong(x + .05, y - .24, z * 1, .15, .09, .1), W[w]); });
  // Sayap kupu-kupu: kuncup kecil di punggung, mekar penuh saat NOS.
  const peta = gambarSayap(), selaput = new THREE.MeshPhysicalMaterial({ map: peta, transparent: true, side: THREE.DoubleSide, roughness: .3, clearcoat: .7, depthWrite: false, emissive: 0xffffff, emissiveMap: peta, emissiveIntensity: .22 });
  const sayap = [1, -1].map(z => { const s = new THREE.Group(); s.position.set(-.32, 3.14, z * .1); r.badan.add(s); const g = new THREE.PlaneGeometry(2.3, 2.6, 12, 8).translate(1.15, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .12 * sin(p.getX(i) * 1.4)); g.rotateX(-PI / 2).rotateY(-PI / 2); g.computeVertexNormals(); const m = r.taruh(sisi(g, z), selaput, s); m.renderOrder = 3; m.userData.sendiri = true; return [s, z]; });
  r.taruh(new THREE.CapsuleGeometry(.075, .5, 8, 14).rotateZ(PI / 2).translate(-.32, 3.17, 0), TINTA);
  pipaBelakang(r, { x: -2.1, y: 1.44, z: .46, jari: .12 });
  let mekar = 0;
  return matang(r, [bodi, wajah, polos, ekor], (dt, laju, t, nos) => {
    mekar += (nos - mekar) * (1 - Math.exp(-dt * 7)); r.kepak = (r.kepak || 0) + dt * (2.4 + mekar * 13);
    sayap.forEach(([s, z]) => { s.scale.setScalar(.2 + mekar * .95); s.rotation.x = -z * (.95 - mekar * .2 + sin(r.kepak) * (.1 + mekar * .36)); });
    const c = t * (2.2 + laju * .35), a = .07 + Math.min(.08, laju * .008); ruas.forEach((e, i) => { e.rotation.z = -sin(c - i * 1.1) * a - .06; e.rotation.y = sin(c * .5 - i * .9) * .1; });
    kepala.rotation.z = sin(c + .8) * a * .7 + mekar * .1; kepala.rotation.y = sin(t * .9) * .1; antena.forEach((e, i) => { e.rotation.z = -.1 + sin(t * 3 + i) * .1 - Math.min(.5, laju * .03); });
  }, { api: ['#ff4fb0', '#ffe27a'], percik: ['#ff7fb8', '#ffd12e', '#7fd8ff'] });
}

/* ---------- Kura-kura Roket ---------- */
export function buatKura(warna) {
  const r = rangka({ velg: 0x2bb9a4, hias: 0xffd23f, pegas: 0xffb02e, kelopak: { n: 6, bentuk: [.1, .085, .045] } });
  // Badan dan kaki hijau di bawah tempurung. Nama bahannya diawali 'wajah' supaya motif skin hanya menghias tempurung.
  const kulit = adonan([[balok(-.36, 1.8, 0, 1.62, .3, .9, .28), 0], [telur(1, 1.86, .82, .44, .28, .34), .2], [telur(-1.6, 1.86, .82, .42, .28, .34), .2]]), hijau = berlubang(cat(0x6fbf45), 'wajah-kura-badan', `
    float g=awan(q*vec3(5.,6.,5.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.3,.08),.75*smoothstep(.6,.7,g)); diffuseColor.rgb=mix(vec3(1.,.86,.5)*mix(.75,1.,smoothstep(.05,.1,abs(fract(q.x*2.6)-.5))),diffuseColor.rgb,smoothstep(1.62,1.68,q.y));`); hijau.metalness = .1;
  r.taruh(pahat(kulit, [-2.3, 1.35, 0], [1.7, 2.35, 1.35], .055), hijau); const kuku = S(0xfff2d0, .3);
  for (const z of [1, -1]) for (const x of [1, -1.6]) for (const i of [-1, 0, 1]) r.taruh(lonjong(x + i * .16 + .06, 1.72, z * (1.12 - .03 * i * i), .07, .06, .07), kuku);
  // Tempurung kubah berpetak segi enam, sekaligus kabin.
  const KUBAH = telur(-.42, 1.95, 0, 1.74, 1.24, 1.22), kubah = (x, y, z) => max(KUBAH(x, y, z), 1.96 - y), cangkang = berlubang(cat(warna), 'tempurung-kura', `
    ${HEKS('vec2(atan(q.z,q.y-1.6)*1.95+.5,(q.x+.42)*1.72+.8660254)')} float alur=smoothstep(.5,.44,hd); diffuseColor.rgb=mix(diffuseColor.rgb*.16,diffuseColor.rgb,alur); diffuseColor.rgb*=1.+.5*smoothstep(.36,.3,hd)-.42*smoothstep(.22,.16,hd); 
    lubang=min(min(${JENDELA(.0, 2.58, .33, .19)},${JENDELA(-.82, 2.58, .33, .19)}),${DEPAN(.5, 2.62, .48, .17)}); ${BINGKAI}`);
  cangkang.metalness = .25; r.taruh(pahat(kubah, [-2.35, 1.85, 0], [1.5, 3.35, 1.35], .055), cangkang); r.taruh(pahat((x, y, z) => kubah(x, y, z) + .035, [-2.3, 1.9, 0], [1.4, 3.3, 1.3], .08), r.m.kaca, r.badan, false).renderOrder = 2; r.taruh(lonjong(-.4, 2.04, 0, 1.25, .08, .9), r.m.gelap); kursi(r, -.25, 2.44);
  // Pelindung baja mengelilingi tempurung, dengan baut.
  r.taruh(new THREE.TorusGeometry(1, .085, 18, 96).rotateX(PI / 2).scale(1.76, 1.25, 1.25).translate(-.42, 1.98, 0), r.m.besi);
  const baut = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 12, 8), r.m.krom, 18), m4 = new THREE.Matrix4(); for (let i = 0; i < 18; i++) { const a = (i + .5) * PI / 9; baut.setMatrixAt(i, m4.makeTranslation(-.42 + cos(a) * 1.87, 2, sin(a) * 1.35)); } r.badan.add(baut);

  // Kepala yang masuk ke tempurung saat ngebut, dengan kacamata pembalap.
  const kepala = new THREE.Group(), k = untuk(r, kepala); kepala.position.set(1.12, 2.02, 0); r.badan.add(kepala);
  const muka = adonan([[batang([-.4, -.05, 0], [.5, .4, 0], .33, .3), 0], [telur(.8, .52, 0, .5, .42, .48), .2], [telur(1.16, .4, 0, .28, .24, .35), .14]]), wajah = berlubang(cat(0x7ccb4e), 'wajah-kura', `
    float g=awan(q*vec3(6.,7.,6.)+3.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06,.3,.08),.75*smoothstep(.62,.72,g)*smoothstep(.75,.5,q.x)); diffuseColor.rgb=mix(vec3(1.,.86,.5),diffuseColor.rgb,smoothstep(.2,.26,q.y-.18*q.x+.06*smoothstep(1.2,.9,q.x)));
    float pp=length(vec3((q.x-1.05)*.7,(q.y-.4)*1.3,abs(q.z)-.42)); diffuseColor.rgb=mix(vec3(1.,.42,.36),diffuseColor.rgb,smoothstep(.06,.14,pp));`); wajah.metalness = .1;
  r.taruh(pahat(muka, [-.85, -.5, 0], [1.6, 1.1, .7], .05), wajah, kepala); mata(k, muka, V(2.6, .6, .25), V(-1, 0, 0), { s: .165, iris: S(0xd97a12, .2) }); lekuk(k, muka, [[1.42, .32, .02], [1.38, .3, .15], [1.24, .34, .27], [1.04, .42, .38]], .022);
  for (const z of [1, -1]) { const p = tempel(muka, V(2.4, .5, z * .08), V(-1, 0, 0)); r.taruh(lonjong(p.x, p.y, p.z, .018, .028, .022), r.m.hitam, kepala, false); }
  const kacamata = new THREE.MeshPhysicalMaterial({ color: 0xff8a1f, roughness: .05, metalness: .5, clearcoat: 1, iridescence: .8 }), tali = S(0x2b2350, .6);
  for (const z of [1, -1]) { r.taruh(new THREE.TorusGeometry(.145, .036, 14, 36).rotateY(PI / 2).rotateZ(.75).translate(.9, .94, z * .17), r.m.krom, kepala); r.taruh(lonjong(0, 0, 0, .04, .13, .13).rotateZ(.75).translate(.9, .94, z * .17), kacamata, kepala); r.taruh(runcing([[.82, .86], [.66, .78], [.48, .66], [.34, .52]].map(([x, y]) => tempel(muka, V(x, y, z * 2), V(0, 0, -z))), () => .035, 24, 8), tali, kepala); }
  r.taruh(runcing([V(.5, .45, 0), V(-.1, .32, 0)].map((p, i) => V(-1.98 - i * .55, 1.86 - i * .1, 0)).concat(V(-2.72, 1.92, 0)), t => .2 * (1 - t) + .03, 26, 16), hijau);

  // Dua roket di punggung. Apinya keluar dari sini saat NOS.
  const merah = new THREE.MeshPhysicalMaterial({ color: 0xe5383b, roughness: .25, clearcoat: 1 }), putih = S(0xfffaf0, .3);
  for (const z of [.6, -.6]) {
    const R = new THREE.Group(); R.position.set(-1.1, 3.14, z); r.badan.add(R); r.taruh(new THREE.CapsuleGeometry(.2, .85, 14, 28).rotateZ(PI / 2), putih, R); r.taruh(new THREE.ConeGeometry(.205, .42, 28).rotateZ(-PI / 2).translate(.72, 0, 0), merah, R); r.taruh(lonjong(.92, 0, 0, .05, .05, .05), r.m.krom, R);
    for (const x of [.32, -.28]) r.taruh(new THREE.CylinderGeometry(.206, .206, .1, 28).rotateZ(PI / 2).translate(x, 0, 0), merah, R); r.taruh(lonjong(.05, .02, Math.sign(z) * .195, .1, .1, .03), kacamata, R);
    for (let i = 0; i < 3; i++) { const b = new THREE.Shape(); b.moveTo(.1, .16); b.lineTo(-.22, .44); b.lineTo(-.4, .44); b.lineTo(-.3, .16); r.taruh(new THREE.ExtrudeGeometry(b, { depth: .035, bevelEnabled: false }).translate(-.12, 0, -.018).rotateX(i * PI * 2 / 3 + (z > 0 ? .5 : -.5)), merah, R); }
    r.taruh(new THREE.CylinderGeometry(.05, .07, .36, 12).translate(.05, -.26, 0), r.m.besi, R); r.knalpot.push(pipa(r, [V(-1.5, 3.14, z), V(-1.65, 3.14, z), V(-1.82, 3.15, z)], .16));
  }
  return matang(r, [cangkang], (dt, laju, t, nos) => { kepala.position.x = 1.12 - nos * .42; kepala.rotation.z = sin(t * 1.5) * .04 - nos * .16; kepala.rotation.y = sin(t * .8) * .12 * (1 - nos); }, { api: ['#ff5a14', '#fff0a0'], percik: ['#8ff0b0', '#ffd23f'] });
}

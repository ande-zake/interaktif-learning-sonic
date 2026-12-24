// Tiga truk hutan yang bodinya dipahat sebagai satu kulit mulus: Macan Turbo, Badak Baja, Gajah Gas.
import * as THREE from 'three';
import { V, berlubang, cat } from './durian3d.js';
import { S, runcing, sisi, rangka, matang, lonjong, kursi, pipa, pipaBelakang } from './monster3d.js';
import { telur, balok, batang, adonan, pahat, tempel, arahKulit } from './pahat3d.js';

const { PI, sin, cos, abs, max } = Math;
export const JENDELA = (x, y, a, b) => `max(kotak(vec2(q.x-(${x.toFixed(3)}),q.y-${y.toFixed(3)}),vec2(${a.toFixed(3)},${b.toFixed(3)}),.12),.3-abs(q.z))`;
export const DEPAN = (x, y, a, b) => `max(kotak(vec2(q.z,q.y-${y.toFixed(3)}),vec2(${a.toFixed(3)},${b.toFixed(3)}),.12),${x.toFixed(3)}-q.x)`;
export const BINGKAI = 'diffuseColor.rgb=mix(karet,diffuseColor.rgb,smoothstep(.026,.034,lubang));';
export const KACA = (r, kabin) => { const k = r.taruh(pahat((x, y, z) => kabin(x, y, z) + .035, [-1.6, 2, 0], [.9, 3.4, 1.2], .07), r.m.kaca, r.badan, false); k.renderOrder = 2; return k; };
// Tempatkan benda di kulit dan hadapkan keluar.
function diKulit(f, dari, arah, geser = 0) { const p = tempel(f, dari, arah), n = arahKulit(f, p.x, p.y, p.z).normalize(); return { p: p.addScaledVector(n, geser), n }; }
export function mata(r, f, dari, arah, { s = .15, iris, tutup }) {
  for (const z of [1, -1]) {
    const { p, n } = diKulit(f, V(dari.x, dari.y, dari.z * z), V(arah.x, arah.y, arah.z * z), -s * .3), g = new THREE.Group(), pandang = n.clone().add(V(.75, .05, 0)).normalize();
    g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 0, 1), pandang); r.badan.add(g);
    r.taruh(lonjong(0, 0, 0, s, s * 1.06, s * .8), r.m.putih, g, false);
    r.taruh(lonjong(0, 0, s * .36, s * .72, s * .8, s * .5), iris, g, false);
    r.taruh(lonjong(0, 0, s * .6, s * .44, s * .56, s * .34), r.m.hitam, g, false);
    r.taruh(lonjong(s * .2 * z, s * .3, s * .88, s * .17, s * .17, s * .09), r.m.putih, g, false);
    if (tutup) r.taruh(new THREE.SphereGeometry(s * 1.13, 28, 14, 0, PI * 2, 0, PI * .3).rotateX(.12).rotateZ(-.34 * z), tutup, g, false);
  }
}
export const lekuk = (r, f, titik, tebal, mat = r.m.hitam) => { for (const z of [1, -1]) r.taruh(runcing(titik.map(([x, y, w]) => diKulit(f, V(x + 1, y, z * w), V(-1, 0, 0), .002).p), t => tebal * (.3 + .7 * sin(PI * t)), 30, 8), mat, r.badan, false); };

/* ---------- Macan Turbo ---------- */
export function buatMacan(warna) {
  const r = rangka({ velg: 0x1fb6dc, hias: 0xffffff, pegas: 0x2ec4e6, kelopak: { n: 5, bentuk: [.05, .14, .045] } });
  const KABIN = telur(-.42, 2.42, 0, 1.12, .72, .84);
  const kulit = adonan([
    [balok(-.5, 2, 0, 1.5, .46, .86, .4), 0], [KABIN, .3],
    [telur(-1.4, 2.14, .74, .62, .52, .34), .3], [telur(.62, 2.06, .74, .56, .48, .34), .3], // pinggul dan bahu berotot
    [telur(1.42, 2.3, 0, .74, .62, .76), .42], [telur(1.6, 2.02, .42, .34, .3, .3), .22], // kepala dan pipi
    [batang([1.6, 2.62, 0], [2.12, 2.2, 0], .2, .15), .2], [telur(2.1, 2, .17, .27, .2, .2), .1], [telur(2.02, 1.79, 0, .24, .12, .22), .1], // hidung, moncong, dagu
    [telur(1.98, 2.5, .3, .2, .1, .2), .16], [telur(2.12, 2.36, .4, .16, .15, .17), .12, 1], // alis dan lekuk mata
    [telur(1.16, 2.92, .5, .13, .27, .24), .12], [telur(1.3, 2.93, .52, .1, .18, .15), .05, 1]]); // telinga
  const bodi = berlubang(cat(warna), 'badan-macan', `
    float g=awan(q*vec3(2.2,1.4,2.))-.5, tinggi=smoothstep(1.55,2.75,q.y);
    float s=abs(fract(q.x*1.72+g*.42+.16*sin(q.y*4.))-.5), tebal=.05+.2*tinggi;
    float loreng=(1.-smoothstep(tebal-.03,tebal+.03,s))*smoothstep(1.52,1.72,q.y)*(1.-smoothstep(.72,.98,q.x));
    vec2 k=vec2(abs(q.z),q.y); float dahi=abs(fract((q.y+.55*k.x*k.x+q.x*.35)*5.2+.1)-.5);
    loreng=max(loreng,(1.-smoothstep(.13,.19,dahi))*smoothstep(2.55,2.65,q.y)*smoothstep(1.05,1.2,q.x)*(1.-smoothstep(.2,.3,k.x))*smoothstep(1.95,1.8,q.x));
    float pipi=abs(fract((q.y-.35*q.x+.012*sin(q.x*9.))*4.6+.2)-.5);
    loreng=max(loreng,(1.-smoothstep(.12,.18,pipi))*smoothstep(.5,.6,k.x)*smoothstep(.98,1.1,q.x)*smoothstep(1.78,1.6,q.x)*smoothstep(1.72,1.84,q.y)*smoothstep(2.72,2.6,q.y));
    vec3 krem=vec3(1.,.83,.6);
    float putih=smoothstep(1.7,1.6,q.y+.05*g); putih=max(putih,smoothstep(1.9,1.98,q.x+.1*g)*smoothstep(2.3,2.2,q.y)); putih=max(putih,1.-smoothstep(.17,.21,length(vec3(q.x-2.,q.y-2.56,(k.x-.36)*.9))));
    diffuseColor.rgb=mix(diffuseColor.rgb,krem,putih);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.013,.02),loreng*(1.-putih));
    float kuping=1.-smoothstep(.8,1.05,length(vec3((q.x-1.34)/.12,(q.y-2.93)/.19,(k.x-.52)/.16))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.5,.42),kuping);
    vec2 m=vec2(q.x-2.18,q.y-2.); float bintik=min(min(length(vec2(k.x-.2,m.y-.03)),length(vec2(k.x-.27,m.y+.02))),length(vec2(k.x-.21,m.y+.05))); diffuseColor.rgb=mix(vec3(.05,.03,.03),diffuseColor.rgb,max(smoothstep(.012,.02,bintik),step(q.x,2.1)));
    lubang=min(min(${JENDELA(-.08, 2.6, .36, .21)},${JENDELA(-.92, 2.58, .34, .19)}),${DEPAN(.1, 2.7, .5, .19)}+step(.74,q.x)); ${BINGKAI}`);
  r.taruh(pahat(kulit, [-2.2, 1.4, 0], [2.6, 3.35, 1.3], .05), bodi); KACA(r, KABIN);
  r.taruh(lonjong(-.4, 2.02, 0, 1.1, .1, .74), r.m.gelap); kursi(r, -.3, 2.44);

  mata(r, kulit, V(3, 2.37, .4), V(-1, 0, 0), { s: .175, iris: S(0xffc21a, .2), tutup: r.m.hitam });
  const jambu = S(0xf0607f, .35); r.taruh(lonjong(2.33, 2.13, 0, .1, .075, .12), jambu);
  lekuk(r, kulit, [[2.3, 1.96, .01], [2.3, 1.885, .08], [2.2, 1.87, .19], [2.1, 1.92, .3]], .02);
  for (const z of [1, -1]) {
    r.taruh(new THREE.ConeGeometry(.036, .12, 14).rotateX(PI).translate(2.2, 1.83, z * .15), r.m.putih);
    for (const [a, b] of [[.1, .28], [0, .3], [-.1, .26]]) r.taruh(runcing([V(2.14, 2.02 + a * .5, z * .3), V(2.2, 2.03 + a, z * .52), V(2.12, 2 + a * 1.5, z * (.52 + b))], t => .012 * (1 - t) + .003, 14, 6), r.m.putih, r.badan, false);
  }
  // Ekor belang yang mengibas.
  const ekor = new THREE.Group(); ekor.position.set(-1.88, 2.2, 0); r.badan.add(ekor);
  const g = runcing([V(.25, -.05, 0), V(-.25, 0, 0), V(-.6, .28, 0), V(-.62, .75, 0), V(-.34, 1.08, 0), V(-.12, .98, 0)], t => .15 - .035 * t + .02 * sin(PI * t), 84, 20), wr = [];
  for (let i = 0; i <= 84; i++) for (let j = 0; j <= 20; j++) { const t = i / 84, h = t > .9 || (t > .2 && (t * 9.5) % 1 < .42) ? .03 : 1; wr.push(h, h, h); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(wr, 3)); const loreng = cat(warna); loreng.vertexColors = true; r.taruh(g, loreng, ekor); r.taruh(lonjong(-.12, .98, 0, .115, .115, .115), r.m.hitam, ekor);

  // Dua tabung NOS, pipa saluran, dan sayap belakang kecil.
  const biru = new THREE.MeshPhysicalMaterial({ color: 0x1450ff, roughness: .25, metalness: .3, clearcoat: 1 }), kuning = S(0xffd23f, .35);
  for (const z of [.3, -.3]) {
    const t = new THREE.Group(); t.position.set(-1.6, 2.72, z); t.rotation.z = PI / 2 - .22; r.badan.add(t);
    r.taruh(new THREE.CapsuleGeometry(.19, .5, 12, 28), biru, t); r.taruh(new THREE.CylinderGeometry(.193, .193, .13, 28), kuning, t);
    r.taruh(new THREE.CylinderGeometry(.06, .08, .14, 18).translate(0, -.47, 0), r.m.krom, t); r.taruh(new THREE.TorusGeometry(.07, .018, 8, 20).translate(0, -.58, 0), kuning, t);
    for (const y of [.18, -.18]) r.taruh(new THREE.TorusGeometry(.2, .018, 8, 32).rotateX(PI / 2).translate(0, y, 0), r.m.krom, t);
    r.taruh(runcing([V(-1.14, 2.82, z), V(-1, 2.98, z * 1.05), V(-.86, 2.92, z * 1.2)], () => .03, 24, 10), r.m.krom);
  }
  pipaBelakang(r, { x: -2.2, y: 1.5, z: .46, jari: .13 });
  return matang(r, [bodi, loreng], (dt, laju, t, nos) => {
    ekor.rotation.y = sin(t * (2 + laju * .25)) * .22; ekor.rotation.z = -nos * .5 + sin(t * 1.7) * .05;
  }, { api: ['#1d4dff', '#7fe6ff'] });
}

/* ---------- Badak Baja ---------- */
export function buatBadak(warna) {
  const r = rangka({ velg: 0xf5a623, hias: 0x3a3650, pegas: 0xffb52e, kelopak: { n: 6, bentuk: [.06, .06, .045] } });
  const KABIN = telur(-.2, 2.44, 0, 1.02, .74, .86);
  const kulit = adonan([
    [balok(-.55, 2.02, 0, 1.55, .52, .98, .42), 0], [KABIN, .26],
    [telur(-1.45, 2.3, 0, .72, .56, .98), .22], [telur(.72, 2.2, 0, .5, .62, 1), .22],
    [telur(1.42, 2.08, 0, .7, .54, .7), .3], [batang([1.5, 2.1, 0], [2.24, 1.86, 0], .42, .34), .25], [telur(2.3, 1.84, 0, .3, .3, .42), .14],
    [telur(1.62, 2.44, .36, .24, .12, .2), .14],
    [telur(1.1, 2.86, .5, .12, .3, .17), .1], [telur(1.23, 2.9, .52, .09, .2, .1), .05, 1]]);
  const bodi = berlubang(cat(warna), 'badan-badak', `
    float g=awan(q*2.4)-.5, l1=abs(q.x+.95+.16*sin(q.y*3.)), l2=abs(q.x-.42-.2*sin(q.y*2.6+.6)), l3=abs(q.x-1.12+.12*q.y-.22);
    float lipat=min(max(l1,1.58-q.y),max(min(l2,l3),1.58-q.y)); diffuseColor.rgb*=mix(.28,1.,smoothstep(.0,.055,lipat));
    diffuseColor.rgb*=.92+.16*awan(q*13.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.72,.6),.4*smoothstep(1.68,1.5,q.y));
    diffuseColor.rgb=mix(vec3(.9,.45,.45),diffuseColor.rgb,smoothstep(.75,1.05,length(vec3((q.x-1.25)/.11,(q.y-2.9)/.2,(abs(q.z)-.52)/.11))));
    lubang=min(min(${JENDELA(.1, 2.62, .33, .2)},${JENDELA(-.7, 2.62, .33, .2)}),${DEPAN(.3, 2.72, .5, .17)}+step(.86,q.x)); ${BINGKAI}`);
  bodi.clearcoat = .55; bodi.clearcoatRoughness = .25; bodi.metalness = .45;
  r.taruh(pahat(kulit, [-2.4, 1.35, 0], [2.8, 3.4, 1.35], .055), bodi); KACA(r, KABIN);
  r.taruh(lonjong(-.3, 2.05, 0, 1.1, .1, .8), r.m.gelap); kursi(r, -.1, 2.46);
  mata(r, kulit, V(1.86, 2.3, 1.6), V(-.1, 0, -1), { s: .15, iris: S(0x7a4a22, .25), tutup: S(0x4a4f5e, .5) });
  for (const z of [1, -1]) { const { p, n } = diKulit(kulit, V(3.2, 1.98, .2 * z), V(-1, 0, 0), -.012), h = r.taruh(lonjong(0, 0, 0, .05, .062, .03), r.m.hitam, r.badan, false); h.position.copy(p); h.quaternion.setFromUnitVectors(V(0, 0, 1), n); }
  // Cula satu, seperti badak Jawa.
  r.taruh(runcing([V(2.14, 2.02, 0), V(2.34, 2.3, 0), V(2.4, 2.62, 0), V(2.3, 2.98, 0)], t => .2 * (1 - t) ** .8 + .018, 40, 24), S(0xf0dcb4, .35));
  r.taruh(new THREE.TorusGeometry(.2, .035, 10, 32).rotateX(PI / 2).rotateZ(-.62).translate(2.18, 2.08, 0), r.m.krom);
  lekuk(r, kulit, [[2.5, 1.7, .1], [2.4, 1.68, .28], [2.2, 1.7, .4], [2, 1.76, .46]], .02);
  // Paku keling di lempeng baja.
  const letak = []; for (const [x, n] of [[-1.72, 5], [-1.18, 5], [.68, 4]]) for (let i = 0; i < n; i++) for (const z of [1, -1]) letak.push(diKulit(kulit, V(x, 1.75 + i * .19, z * 2), V(0, 0, -z)));
  const keling = new THREE.InstancedMesh(new THREE.SphereGeometry(.042, 12, 8).scale(1, .6, 1), r.m.krom, letak.length), q = new THREE.Quaternion();
  letak.forEach(({ p, n }, i) => keling.setMatrixAt(i, new THREE.Matrix4().compose(p, q.setFromUnitVectors(V(0, 1, 0), n), V(1, 1, 1)))); r.badan.add(keling);
  for (const z of [.56, -.56]) r.knalpot.push(pipa(r, [V(-1.42, 2.4, z), V(-1.44, 2.9, z), V(-1.48, 3.25, z), V(-1.72, 3.5, z)], .12));
  return matang(r, [bodi], undefined, { api: ['#ff5a1f', '#ffe07a'] });
}

/* ---------- Gajah Gas ---------- */
export function buatGajah(warna) {
  const r = rangka({ velg: 0xff6fa3, hias: 0xffffff, pegas: 0xff6fa3, kelopak: { n: 5, bentuk: [.085, .12, .045] } });
  const KABIN = telur(-.55, 2.5, 0, 1.12, .8, .88);
  const kulit = adonan([
    [balok(-.55, 2.04, 0, 1.55, .54, .98, .46), 0], [KABIN, .34], [telur(-1.3, 2.3, 0, .84, .66, 1), .25],
    [telur(1.12, 2.4, 0, .78, .74, .78), .36], [telur(1.3, 2.86, .22, .4, .3, .3), .2], [telur(1.5, 2.02, .36, .36, .3, .28), .2], [telur(1.86, 2.2, 0, .34, .4, .32), .2]]);
  const bodi = berlubang(cat(warna), 'badan-gajah', `
    diffuseColor.rgb*=.9+.25*awan(q*vec3(6.,14.,6.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.8,.78),.6*smoothstep(1.7,1.5,q.y));
    float pp=length(vec2(q.x-1.55,(q.y-2.16)*1.3)); diffuseColor.rgb=mix(vec3(1.,.42,.5),diffuseColor.rgb,max(smoothstep(.07,.17,pp),step(abs(q.z),.3)));
    lubang=min(min(${JENDELA(-.24, 2.66, .33, .21)},${JENDELA(-1.02, 2.62, .31, .19)}),${DEPAN(.05, 2.78, .5, .17)}+step(.62,q.x)); ${BINGKAI}`);
  bodi.metalness = .12;
  r.taruh(pahat(kulit, [-2.4, 1.35, 0], [2.4, 3.5, 1.35], .055), bodi); KACA(r, KABIN);
  r.taruh(lonjong(-.5, 2.05, 0, 1.1, .1, .8), r.m.gelap); kursi(r, -.45, 2.5);
  mata(r, kulit, V(3, 2.52, .44), V(-1, 0, 0), { s: .15, iris: S(0x5a3a86, .2) });
  const polos = cat(warna), jambu = S(0xffa3bd, .55); polos.metalness = .12;
  // Belalai, gading, dan telinga lebar yang mengepak.
  const belalai = new THREE.Group(); belalai.position.set(1.98, 2.18, 0); r.badan.add(belalai);
  const L = runcing([V(-.3, .05, 0), V(.12, -.06, 0), V(.42, -.3, 0), V(.72, -.24, 0), V(.84, .1, 0), V(.8, .44, 0), V(.98, .66, 0)], t => .33 - .19 * t ** .8 + .012 * sin(t * 80), 110, 26); r.taruh(L, polos, belalai);
  r.taruh(lonjong(.99, .67, 0, .15, .13, .15), polos, belalai); r.taruh(lonjong(1.07, .74, 0, .08, .08, .09), jambu, belalai);
  for (const z of [1, -1]) r.taruh(runcing([V(1.72, 1.96, z * .34), V(2.02, 1.78, z * .42), V(2.32, 1.82, z * .44), V(2.5, 2.02, z * .42)], t => .085 * (1 - t) ** .6 + .012, 36, 18), S(0xfff6e0, .28));
  const kuping = [1, -1].map(z => {
    const k = new THREE.Group(); k.position.set(.98, 2.5, z * .66); r.badan.add(k);
    const lebar = (a, b, c, d) => { const g = new THREE.SphereGeometry(1, 40, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = p.getZ(i); p.setXYZ(i, -.5 * a + x * a, -.08 + y * b * (1 - .18 * x), w * c + d + .34 * (.5 - .5 * x) ** 1.5 * .4); } g.computeVertexNormals(); return sisi(g, z); };
    r.taruh(lebar(.56, .72, .07, .06), polos, k); r.taruh(lebar(.43, .57, .05, .115), jambu, k); return k;
  });
  pipaBelakang(r, { x: -2.25, y: 1.48, z: .44, jari: .15 });
  return matang(r, [bodi, polos], (dt, laju, t, nos) => {
    const k = .1 + sin(t * (1.6 + laju * .22)) * (.1 + nos * .12); kuping[0].rotation.y = k + .62; kuping[1].rotation.y = -k - .62;
    belalai.rotation.z = sin(t * 1.4) * .06 + nos * .28; belalai.rotation.y = sin(t * .9) * .08;
  }, { api: ['#9a3cff', '#ffb3f2'] });
}

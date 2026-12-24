// Tiga truk istimewa: Capung Topan, Naga Es, Kalajengking Kilat. Semua karakter asli.
import * as THREE from 'three';
import { V, berlubang, cat } from './durian3d.js';
import { S, runcing, sisi, rangka, matang, lonjong, kursi, pipa, pipaBelakang, pasangDuri } from './monster3d.js';
import { telur, balok, batang, adonan, pahat } from './pahat3d.js';
import { JENDELA, DEPAN, BINGKAI, KACA, mata, lekuk } from './rimba3d.js';

const { PI, sin, cos, abs, max, min } = Math;
const bercak = (g, f) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) c.push(...f(p.getX(i), p.getY(i), p.getZ(i), i)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
const berwarna = w => { const m = cat(w); m.vertexColors = true; return m; };

/* ---------- Capung Topan ---------- */
export function buatCapung(warna) {
  const r = rangka({ velg: 0xff8a1f, hias: 0x20c9c0, pegas: 0xffb03a, kelopak: { n: 4, bentuk: [.045, .16, .045] } });
  const KABIN = telur(-.28, 2.46, 0, 1.02, .68, .8);
  const kulit = adonan([[balok(-.25, 2.02, 0, 1.3, .44, .78, .4), 0], [KABIN, .32], [telur(-.95, 2.34, 0, .62, .58, .72), .26], [telur(1.38, 2.16, 0, .56, .5, .6), .3], [telur(1.74, 1.98, 0, .3, .26, .4), .2], [batang([-1.2, 2.2, 0], [-1.75, 2.26, 0], .42, .3), .3]]);
  const bodi = berlubang(cat(warna), 'badan-capung', `
    float g=awan(q*2.6)-.5; float s=abs(fract(q.x*1.25+.22*sin(q.y*3.2)+.1)-.5); float garis=(1.-smoothstep(.05,.075,s))*smoothstep(1.7,1.9,q.y)*step(q.x,.95);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.05,.07),garis); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.9,.55),smoothstep(1.78,1.7,q.y+.05*g));
    lubang=min(min(${JENDELA(.02, 2.62, .33, .2)},${JENDELA(-.72, 2.6, .3, .18)}),${DEPAN(.2, 2.7, .46, .17)}+step(.76,q.x)); ${BINGKAI}`);
  bodi.metalness = .5; bodi.iridescence = .8; bodi.iridescenceIOR = 1.7;
  r.taruh(pahat(kulit, [-2.2, 1.35, 0], [2.3, 3.3, 1.15], .055), bodi); KACA(r, KABIN); r.taruh(lonjong(-.35, 2.05, 0, 1, .1, .7), r.m.gelap); kursi(r, -.2, 2.46);
  // Mata majemuk besar yang berkilau warna-warni.
  const faset = new THREE.MeshPhysicalMaterial({ color: 0xd22a2a, roughness: .12, metalness: .35, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.9, flatShading: true });
  for (const z of [1, -1]) { r.taruh(new THREE.IcosahedronGeometry(.44, 7).scale(1, 1.05, .82).translate(1.56, 2.42, z * .43), faset); r.taruh(lonjong(1.9, 2.5, z * .5, .11, .13, .1), r.m.hitam, r.badan, false); r.taruh(lonjong(1.96, 2.56, z * .56, .042, .042, .04), r.m.putih, r.badan, false); r.taruh(runcing([V(1.6, 2.7, z * .1), V(1.8, 3, z * .16), V(2.06, 3.1, z * .24)], t => .026 * (1 - t) + .008, 16, 8), r.m.hitam); }
  lekuk(r, kulit, [[2.05, 1.95, .01], [2.05, 1.9, .16], [1.95, 1.96, .3]], .022);
  // Perut panjang beruas, dengan turbin di ujungnya.
  const ekor = new THREE.Group(); ekor.position.set(-1.55, 2.25, 0); r.badan.add(ekor); const loreng = berwarna(warna); loreng.metalness = .5; loreng.iridescence = .8;
  r.taruh(bercak(runcing([V(.2, 0, 0), V(-.5, .12, 0), V(-1.1, .34, 0), V(-1.7, .66, 0)], t => .3 - .08 * t + .035 * abs(sin(t * PI * 6)), 96, 24), (x, y, z, i) => { const t = Math.floor(i / 25) / 96, h = (t * 6) % 1 < .24 ? .06 : 1; return [h, h, h]; }), loreng, ekor);
  r.taruh(new THREE.TorusGeometry(.24, .05, 12, 36).rotateY(PI / 2).rotateZ(-.48).translate(-1.7, .66, 0), r.m.krom, ekor);
  // Empat sayap tembus pandang dengan urat halus.
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'), bentuk = () => { g.beginPath(); g.moveTo(4, 92); g.bezierCurveTo(90, 30, 330, 6, 470, 34); g.bezierCurveTo(520, 56, 506, 116, 440, 132); g.bezierCurveTo(300, 158, 110, 140, 4, 92); };
  bentuk(); const w = g.createLinearGradient(0, 0, 512, 0); w.addColorStop(0, 'rgba(255,178,64,.85)'); w.addColorStop(.35, 'rgba(190,245,255,.5)'); w.addColorStop(1, 'rgba(120,226,255,.62)'); g.fillStyle = w; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(20,50,70,.6)'; g.lineWidth = 2.2;
  for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, 92); g.quadraticCurveTo(220, 20 + i * 24, 512, 8 + i * 24); g.stroke(); } for (let i = 1; i < 22; i++) { g.beginPath(); g.moveTo(i * 23, 0); g.lineTo(i * 23 + 14, 160); g.stroke(); } g.restore(); bentuk(); g.lineWidth = 6; g.strokeStyle = 'rgba(20,40,60,.9)'; g.stroke(); g.fillStyle = '#d8442a'; g.fillRect(400, 26, 46, 13);
  const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 8; const mSayap = new THREE.MeshPhysicalMaterial({ map: T, transparent: true, side: THREE.DoubleSide, roughness: .15, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.5, depthWrite: false });
  const sayap = []; for (const [x, a, p] of [[.1, -.12, 2.5], [-.62, .42, 2.2]]) for (const z of [1, -1]) {
    const k = new THREE.Group(); k.position.set(x, 2.98, z * .3); const s = new THREE.PlaneGeometry(p, p * .33, 12, 3).translate(p / 2, 0, 0), q = s.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, .05 * sin(q.getX(i) * 2.4)); s.rotateX(-PI / 2).rotateY(-z * (PI / 2 + a * 1)); if (z < 0) s.computeVertexNormals(); const m = r.taruh(s, mSayap, k); m.renderOrder = 3; m.userData.sendiri = true; r.badan.add(k); sayap.push([k, z]);
  }
  pipaBelakang(r, { x: -2.05, y: 1.46, z: .46, jari: .13 }); r.knalpot.push({ p: V(-3.28, 2.92, 0), arah: V(-.88, .47, 0).normalize(), jari: .2 });
  return matang(r, [bodi, loreng], (dt, laju, t, nos) => { const f = 7 + laju * 1.1 + nos * 26, u = .1 + min(.3, laju * .012) + nos * .16; r.kepak = (r.kepak || 0) + dt * f; sayap.forEach(([k, z], i) => { k.rotation.x = -z * ((i > 1 ? .24 : .4) + sin(r.kepak + (i > 1 ? 1.3 : 0)) * u); }); ekor.rotation.z = sin(t * 1.6) * .04 - nos * .12; ekor.rotation.y = sin(t * 1.9) * .06; }, { api: ['#ff4a10', '#ffe45a'], percik: ['#ff7a1a', '#ffd23f'] });
}

/* ---------- Naga Es ---------- */
export function buatNaga(warna) {
  const r = rangka({ velg: 0x9fe6ff, hias: 0xffffff, pegas: 0x5cc8ff, kelopak: { n: 6, bentuk: [.04, .15, .04] } });
  const KABIN = telur(-.55, 2.44, 0, 1.02, .7, .82);
  const kulit = adonan([[balok(-.5, 2, 0, 1.5, .48, .9, .42), 0], [KABIN, .3], [telur(-1.4, 2.14, .6, .6, .5, .38), .28], [telur(.72, 2.1, .52, .56, .5, .42), .3],
    [batang([.9, 2.2, 0], [1.52, 2.78, 0], .5, .34), .34], [telur(1.78, 2.98, 0, .5, .38, .42), .2], [telur(2.26, 2.84, 0, .42, .21, .29), .16], [telur(2.2, 2.66, 0, .34, .1, .23), .08], [telur(1.86, 3.2, .26, .24, .1, .13), .12], [telur(2.5, 2.98, .13, .1, .075, .08), .08]]);
  const bodi = berlubang(cat(warna), 'badan-naga', `
    vec2 u=vec2(q.x*4.6,(q.y+abs(q.z)*.5)*5.4); u.x+=.5*mod(floor(u.y),2.); vec2 f=fract(u)-.5; float sisik=smoothstep(.5,.36,length(f*vec2(.9,1.15))); diffuseColor.rgb*=mix(.72,1.12,sisik);
    float perut=max(smoothstep(1.76,1.7,q.y),smoothstep(.16,.24,q.x-.95-(q.y-2.1)*.95)*smoothstep(2.62,2.5,q.y)); float ruas=smoothstep(.06,.12,abs(fract(q.y*6.+q.x*2.)-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.98,1.)*mix(.8,1.,ruas),perut);
    float pp=length(vec3(q.x-1.98,(q.y-2.82)*1.3,(abs(q.z)-.37)*.6)); diffuseColor.rgb=mix(vec3(1.,.55,.68),diffuseColor.rgb,smoothstep(.06,.13,pp));
    lubang=min(min(${JENDELA(-.24, 2.6, .34, .2)},${JENDELA(-1.02, 2.58, .31, .18)}),${DEPAN(.02, 2.7, .48, .18)}+step(.56,q.x)); ${BINGKAI}`);
  bodi.metalness = .25; bodi.iridescence = .5; r.taruh(pahat(kulit, [-2.25, 1.35, 0], [2.85, 3.55, 1.2], .052), bodi); KACA(r, KABIN); r.taruh(lonjong(-.5, 2.03, 0, 1.05, .1, .74), r.m.gelap); kursi(r, -.42, 2.44);
  mata(r, kulit, V(3.2, 3.04, .27), V(-1, 0, 0), { s: .13, iris: S(0xffc83a, .2) });
  for (const z of [1, -1]) r.taruh(lonjong(2.6, 2.97, z * .13, .02, .028, .028), r.m.hitam, r.badan, false); lekuk(r, kulit, [[2.62, 2.74, .02], [2.5, 2.72, .17], [2.2, 2.74, .28], [1.98, 2.82, .34]], .018);
  const es = new THREE.MeshPhysicalMaterial({ color: 0xaeeaff, roughness: .06, transparent: true, opacity: .86, clearcoat: 1, emissive: 0x2a9fe0, emissiveIntensity: .22, flatShading: true }), polos = cat(warna); polos.metalness = .25;
  for (const z of [1, -1]) { r.taruh(new THREE.ConeGeometry(.028, .1, 12).rotateX(PI).translate(2.44, 2.69, z * .17), r.m.putih); r.taruh(runcing([V(1.62, 3.18, z * .24), V(1.4, 3.5, z * .34), V(1.06, 3.66, z * .42), V(.82, 3.92, z * .4)], t => .1 * (1 - t) ** .8 + .012, 32, 7), es); r.taruh(runcing([V(1.5, 2.9, z * .36), V(1.28, 2.96, z * .56), V(1.1, 3.08, z * .66)], t => .08 * (1 - t) + .01, 14, 8), polos); }
  // Kristal es berbaris di punggung.
  const letak = []; for (let i = 0; i < 6; i++) letak.push([V(1.28 - i * .13, 2.98 - i * .13 + (i > 3 ? .05 : 0), 0), V(-.6, 1, 0), .9 + .2 * sin(i), 1]); for (let i = 0; i < 7; i++) { const x = .1 - i * .28; letak.push([V(x, 2.44 + .69 * Math.sqrt(max(.05, 1 - ((x + .55) / 1.2) ** 2)), 0), V(-.35, 1, 0), 1.35 - .12 * abs(i - 2), 1]); }
  pasangDuri(r, es, new THREE.ConeGeometry(.1, .42, 5, 1).translate(0, .17, 0), letak);
  const ekor = new THREE.Group(); ekor.position.set(-1.85, 2.08, 0); r.badan.add(ekor); r.taruh(runcing([V(.35, 0, 0), V(-.35, .02, 0), V(-.85, .32, 0), V(-1.05, .82, 0), V(-.88, 1.3, 0)], t => .42 * (1 - t) ** .75 + .035, 70, 22), polos, ekor);
  for (const [a, b, s] of [[.1, 1.45, 1], [-.5, 1.3, .75], [.75, 1.32, .75]]) r.taruh(new THREE.ConeGeometry(.13 * s, .52 * s, 5).translate(0, .2 * s, 0).rotateZ(-a).translate(-.86, b - .02, 0), es, ekor);
  // Sayap selaput dengan tiga jari.
  const selaput = new THREE.MeshPhysicalMaterial({ color: 0x9fe3ff, roughness: .3, transparent: true, opacity: .84, side: THREE.DoubleSide, clearcoat: .6, depthWrite: false }), JARI = [[-.15, 1.45], [-.95, 1.22], [-1.45, .62]], sayap = [];
  for (const z of [1, -1]) {
    const k = new THREE.Group(); k.position.set(-.35, 2.72, z * .74); r.badan.add(k); const b = new THREE.Shape(); b.moveTo(.18, 0); b.quadraticCurveTo(.25, .8, ...JARI[0]); b.quadraticCurveTo(-.5, 1.02, ...JARI[1]); b.quadraticCurveTo(-1, .74, ...JARI[2]); b.quadraticCurveTo(-.75, .3, -.3, 0); b.closePath(); const m = r.taruh(new THREE.ShapeGeometry(b, 14), selaput, k); m.renderOrder = 3; m.userData.sendiri = true;
    for (const [x, y] of JARI) r.taruh(runcing([V(.12, 0, 0), V(x * .4 + .12, y * .62, 0), V(x, y, 0)], t => .05 * (1 - t) + .014, 20, 10), polos, k); r.taruh(new THREE.ConeGeometry(.045, .2, 8).translate(-.15, 1.52, 0), es, k); sayap.push([k, z]);
  }
  pipaBelakang(r, { x: -2.2, y: 1.46, z: .46, jari: .13 });
  return matang(r, [bodi, polos], (dt, laju, t, nos) => { r.kepak = (r.kepak || 0) + dt * (1.8 + laju * .25 + nos * 9); sayap.forEach(([k, z]) => { k.rotation.x = z * (.62 + sin(r.kepak) * (.12 + nos * .3)); k.rotation.y = -z * .18; }); ekor.rotation.y = sin(t * (1.4 + laju * .2)) * .16; }, { api: ['#28a8ff', '#e8fdff'], percik: ['#ffffff', '#bff0ff'] });
}

/* ---------- Kalajengking Kilat ---------- */
export function buatKalajengking(warna) {
  const r = rangka({ velg: 0x9b5cff, hias: 0x5ff2ff, pegas: 0x5ff2ff, kelopak: { n: 3, bentuk: [.05, .16, .045] } });
  const KABIN = telur(-.2, 2.36, 0, 1.05, .64, .86);
  const kulit = adonan([[balok(-.4, 1.96, 0, 1.55, .42, .98, .38), 0], [KABIN, .28], [telur(-1.35, 2.1, 0, .74, .5, .98), .2], [telur(1.15, 2.06, 0, .72, .44, .9), .26], [telur(1.6, 2.3, .3, .24, .2, .22), .16]]);
  const bodi = berlubang(cat(warna), 'badan-kalajengking', `
    float l=min(abs(q.x+.95),min(abs(q.x+1.42),abs(q.x+1.86))); l=max(l-.0,1.62-q.y); diffuseColor.rgb*=mix(.2,1.,smoothstep(0.,.06,l+.02*sin(q.z*6.)));
    float cahaya=(1.-smoothstep(.016,.04,abs(abs(q.z)-.55-.12*sin(q.x*3.))))*smoothstep(2.02,2.2,q.y)*step(q.x,-.62); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.95,1.),cahaya);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.8,.5),smoothstep(1.7,1.62,q.y)); float pp=length(vec2(q.x-1.42,(q.y-2.02)*1.3)); diffuseColor.rgb=mix(vec3(1.,.45,.6),diffuseColor.rgb,max(smoothstep(.07,.15,pp),step(abs(q.z),.4)));
    lubang=min(min(${JENDELA(.1, 2.52, .34, .18)},${JENDELA(-.66, 2.52, .3, .17)}),${DEPAN(.3, 2.58, .5, .16)}+step(.86,q.x)); ${BINGKAI}`);
  r.taruh(pahat(kulit, [-2.3, 1.35, 0], [2.1, 3.15, 1.3], .055), bodi); KACA(r, KABIN); r.taruh(lonjong(-.3, 2, 0, 1.05, .1, .78), r.m.gelap); kursi(r, -.1, 2.38);
  mata(r, kulit, V(3, 2.33, .3), V(-1, 0, 0), { s: .165, iris: S(0x3ee6ff, .15, { emissive: 0x1aa8d0, emissiveIntensity: .4 }) }); lekuk(r, kulit, [[2, 2.02, .01], [1.95, 1.95, .16], [1.8, 1.96, .34], [1.6, 2.03, .5]], .022);
  const polos = cat(warna), pijar = S(0x7ff6ff, .15, { emissive: 0x35dcff, emissiveIntensity: .9 });
  // Ekor beruas melengkung ke depan dengan sengat bercahaya.
  const ekor = new THREE.Group(), jalur = [V(-1.75, 2.15, 0), V(-2.5, 2.6, 0), V(-2.65, 3.4, 0), V(-2.05, 4.05, 0), V(-1.2, 4.28, 0), V(-.62, 4.18, 0)]; r.badan.add(ekor); r.taruh(runcing(jalur, t => .3 - .1 * t - .075 * abs(cos(t * PI * 6)) ** 6, 130, 24), polos, ekor);
  const k = new THREE.CatmullRomCurve3(jalur), p = V(0, 0, 0), q = V(0, 0, 0); for (let i = 1; i < 6; i++) { k.getPointAt(i / 6 - .083, p); k.getTangentAt(i / 6 - .083, q); const o = r.taruh(new THREE.TorusGeometry(.29 - .1 * i / 6, .02, 8, 32), pijar, ekor, false); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 0, 1), q); }
  r.taruh(lonjong(-.5, 4.14, 0, .28, .24, .24), polos, ekor); r.taruh(runcing([V(-.34, 4.16, 0), V(-.1, 4.06, 0), V(-.02, 3.8, 0), V(-.12, 3.58, 0)], t => .13 * (1 - t) ** .8 + .012, 28, 16), pijar, ekor);
  // Sepasang capit yang membuka dan menutup.
  const capit = []; for (const z of [1, -1]) {
    r.taruh(runcing([V(1.1, 1.95, z * .8), V(1.6, 1.86, z * 1.22), V(2.1, 1.92, z * 1.14)], t => .15 - .02 * t + .025 * sin(t * PI * 3), 34, 16), polos); r.taruh(lonjong(1.62, 1.87, z * 1.22, .18, .18, .18), r.m.besi);
    const t = new THREE.Group(); t.position.set(2.1, 1.94, z * 1.12); r.badan.add(t); r.taruh(lonjong(.24, 0, 0, .36, .24, .23), polos, t);
    r.taruh(sisi(runcing([V(.35, .02, .12), V(.68, .03, .2), V(.98, .02, .02)], t => .14 * (1 - t) ** .7 + .015, 26, 14), z), polos, t);
    const jari = new THREE.Group(); jari.position.set(.35, 0, -z * .1); t.add(jari); r.taruh(sisi(runcing([V(0, .02, 0), V(.3, .03, -.12), V(.6, .02, .04)], t => .11 * (1 - t) ** .7 + .014, 26, 14), z), polos, jari); capit.push([t, jari, z]);
    // Enam kaki kecil sebagai hiasan di atas roda.
    for (const x of [.35, 0, -.35]) r.taruh(runcing([V(x, 1.85, z * .92), V(x * 1.2, 2.06, z * 1.2), V(x * 1.5, 1.62, z * 1.38)], t => .055 * (1 - t) + .018, 18, 9), polos);
  }
  pipaBelakang(r, { x: -2.25, y: 1.46, z: .48, jari: .13 });
  return matang(r, [bodi, polos], (dt, laju, t, nos) => { ekor.rotation.z = sin(t * 1.5) * .025; ekor.rotation.x = sin(t * 1.1) * .03; pijar.emissiveIntensity = .7 + .25 * sin(t * 2.2) + nos * 1.2; capit.forEach(([c, j, z], i) => { const b = max(0, sin(t * (1.6 + laju * .2) + i * 1.4)); j.rotation.y = z * (.05 + b * .42 + nos * .2); c.rotation.y = z * sin(t * 1.2 + i) * .06; }); }, { api: ['#7a2cff', '#9ff8ff'], percik: ['#e6c8ff', '#8ff6ff'] });
}

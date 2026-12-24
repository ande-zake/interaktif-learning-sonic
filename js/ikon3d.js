// Ikon kota: miniatur setinggi kira-kira 1,5 satuan, dipakai di peta dan di tepi trek (diperbesar).
import * as THREE from 'three';
import { pahat, adonan, telur, batang, ringkas } from './pahat3d.js';

const { PI, sin, cos } = Math, bahan = new Map();
const S = (c, r = .6, m = 0) => { const k = [c, r, m].join(); if (!bahan.has(k)) bahan.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide })); return bahan.get(k); };
const PUTIH = S(0xf6f1e6, .55), EMAS = S(0xf2b632, .28, .55), BATA = S(0xb8603f, .85), MERAH = S(0xd8362f, .45), KAYU = S(0x6d4425, .75), GELAP = S(0x34303c, .7), BATUAN = S(0x8e8a86, .9), KACA = S(0x3a5a78, .2, .2);
const B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), C = (a, b, h, x = 0, y = 0, z = 0, n = 20) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z), L = (r, x = 0, y = 0, z = 0, a = 1, b = 1, c = 1) => new THREE.SphereGeometry(r, 18, 12).scale(a, b, c).translate(x, y, z);
const limas = (r, h, x, y, z, sx = 1, sz = 1) => new THREE.ConeGeometry(r, h, 4, 1).rotateY(PI / 4).scale(sx, 1, sz).translate(x, y, z);
const pipa = (titik, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik.map(p => new THREE.Vector3(...p))), n, r, 10, false);
// Lembaran layar yang menggembung: tiga atau empat sudut.
function layar(a, b, c, d = c, gembung = .12) { const N = 8, g = new THREE.PlaneGeometry(1, 1, N, N), p = g.attributes.position, v = new THREE.Vector3(), w = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { const s = p.getX(i) + .5, t = p.getY(i) + .5; v.set(...a).lerp(w.set(...b), s); w.set(...d).lerp(new THREE.Vector3(...c), s); v.lerp(w, t); p.setXYZ(i, v.x, v.y, v.z + gembung * sin(s * PI) * sin(t * PI)); } g.computeVertexNormals(); return g; }

const BUAT = {
  medan(t) { // Istana Maimun
    t(B(2.2, .1, .95, 0, .05), PUTIH); t(B(2, .5, .6, 0, .38), S(0xf6c945, .55)); t(B(.7, .85, .78, 0, .52), S(0xf6c945, .55));
    for (let i = 0; i < 8; i++) { const x = -.92 + i * .263 ; if (Math.abs(x) < .36) continue; t(C(.028, .028, .46, x, .34, .4), PUTIH); t(L(.1, x + .13, .36, .3, 1, 1.5, .2), KACA); }
    for (const x of [-.68, .68]) { t(limas(.6, .32, x, .8, 0, .95, .75), GELAP); t(L(.05, x, .98), EMAS); }
    t(B(.78, .07, .86, 0, .97), PUTIH); t(limas(.62, .42, 0, 1.2, 0, .95, 1), GELAP); t(L(.06, 0, 1.44), EMAS); t(C(.008, .02, .2, 0, 1.55), EMAS); t(L(.17, 0, .42, .36, 1, 1.5, .25), KACA); for (const x of [-.27, .27]) t(C(.035, .035, .8, x, .5, .42), PUTIH);
  },
  palembang(t) { // Jembatan Ampera
    t(B(2.8, .03, 1.1, 0, .015), S(0x3c9fc9, .25)); t(B(2.9, .08, .34, 0, .52), S(0x9a9aa2, .6)); for (const z of [-.17, .17]) t(B(2.9, .06, .02, 0, .6, z), MERAH);
    for (const x of [-.55, .55]) { for (const z of [-.2, .2]) t(B(.13, 1.45, .1, x, .72, z), MERAH); for (const y of [.85, 1.12, 1.4]) t(B(.15, .09, .5, x, y), MERAH); t(B(.2, .12, .54, x, 1.5), EMAS); for (const z of [-.18, .18]) { t(pipa([[x, 1.36, z], [x + Math.sign(x) * .45, .92, z], [x + Math.sign(x) * .9, .6, z]], .014, 12), EMAS); } }
    for (const x of [-1.15, 1.15]) t(B(.16, .5, .3, x, .25), BATUAN); for (const z of [-.18, .18]) t(pipa([[-.55, 1.36, z], [0, .98, z], [.55, 1.36, z]], .014, 16), EMAS);
  },
  jakarta(t) { // Monas
    t(B(1.5, .08, 1.5, 0, .04), PUTIH); t(C(.42, .3, .16, 0, .2, 0, 4).rotateY(PI / 4), PUTIH); t(C(.62, .3, .2, 0, .38, 0, 4).rotateY(PI / 4), PUTIH); t(C(.64, .62, .05, 0, .5, 0, 4).rotateY(PI / 4), PUTIH);
    t(C(.055, .17, 1.05, 0, 1.03, 0, 4).rotateY(PI / 4), PUTIH); t(C(.15, .06, .07, 0, 1.58, 0, 16), PUTIH); t(new THREE.LatheGeometry([[0, 0], [.1, .03], [.125, .09], [.09, .17], [.04, .25], [0, .32]].map(p => new THREE.Vector2(...p)), 20).translate(0, 1.61, 0), EMAS); for (const [x, z] of [[.6, .6], [-.6, .6], [.6, -.6], [-.6, -.6]]) t(L(.1, x, .14, z), S(0x4fa04a, .8));
  },
  bandung(t) { // Gedung Sate
    t(B(2.5, .08, .9, 0, .04), S(0xcfc6b2, .8)); t(B(2.3, .36, .5, 0, .26), PUTIH); t(B(.8, .5, .66, 0, .33), PUTIH); for (let i = 0; i < 11; i++) if (i < 4 || i > 6) t(B(.1, .2, .02, -1.05 + i * .21, .27, .255), KACA); for (const x of [-.22, 0, .22]) t(L(.08, x, .3, .32, 1, 1.9, .3), KACA);
    for (const x of [-.78, .78]) t(limas(.62, .2, x, .54, 0, .88, .66), S(0x5a4a44, .8)); t(limas(.66, .3, 0, .72, 0, .95, .85), S(0x5a4a44, .8)); t(B(.36, .3, .36, 0, .94), PUTIH); t(limas(.36, .1, 0, 1.13, 0), S(0x5a4a44, .8)); t(B(.24, .14, .24, 0, 1.2), PUTIH); t(limas(.28, .22, 0, 1.37, 0), S(0x5a4a44, .8));
    t(C(.01, .01, .34, 0, 1.6), GELAP); for (let i = 0; i < 6; i++) t(L(.03, 0, 1.5 + i * .048), EMAS);
  },
  yogyakarta(t) { // candi batu bertingkat
    t(B(2.2, .12, 1, 0, .06), BATUAN); for (const [x, s] of [[0, 1], [-.75, .66], [.75, .66]]) {
      const a = (w, h, y) => t(B(w * s, h * s, w * s, x, .12 + y * s), BATUAN); a(.72, .12, .06); a(.6, .34, .28); a(.7, .06, .47); t(B(.18 * s, .24 * s, .02, x, .12 + .26 * s, .305 * s), GELAP);
      [.56, .46, .36, .26].forEach((w, i) => { const y = .58 + i * .2; a(w, .16, y); a(w + .08, .035, y + .09); for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) t(L(.05 * s, x + p * w * s * .5, .12 + (y + .14) * s, q * w * s * .5, 1, 1.7, 1), S(0xa5a09a, .9)); });
      t(new THREE.LatheGeometry([[0, .26], [.03, .16], [.1, .08], [.1, 0], [0, 0]].map(([r, y]) => new THREE.Vector2(r * s, y * s)), 16).translate(x, .12 + 1.27 * s, 0), S(0xa5a09a, .9)); }
  },
  surabaya(t) { // hiu dan buaya bertemu
    t(C(.75, .85, .16, 0, .08, 0, 32), S(0xd9d2c4, .7)); t(C(.55, .6, .12, 0, .22, 0, 32), S(0x3c9fc9, .3));
    const hiu = pahat(adonan([[batang([.3, .3, 0], [.42, .95, 0], .1, .2), 0], [batang([.42, .95, 0], [.16, 1.38, 0], .2, .06), .12], [telur(.6, .85, 0, .2, .1, .035), .06], [telur(.36, .8, .22, .06, .1, .14), .05]]), [0, .15, 0], [.95, 1.6, .5], .035); t(hiu, S(0x4f86b8, .35)); t(pahat(adonan([[telur(.3, .92, 0, .15, .36, .13), 0]]), [.1, .5, 0], [.5, 1.35, .2], .035), S(0xf2f4f4, .45)); for (const z of [-.13, .13]) { t(L(.035, .32, 1.24, z), GELAP); }
    const buaya = pahat(adonan([[batang([-.2, .3, 0], [-.42, .85, 0], .15, .2), 0], [batang([-.42, .9, 0], [-.2, 1.2, 0], .18, .12), .1], [batang([-.2, 1.2, 0], [.1, 1.12, 0], .1, .05), .08], [batang([-.3, .7, .16], [-.05, .72, .24], .06, .045), .05], [batang([-.3, .3, 0], [-.68, .34, 0], .13, .03), .12]]), [-.85, .12, 0], [.25, 1.42, .4], .035); t(buaya, S(0x4c9648, .45)); for (const z of [-.1, .1]) { t(L(.055, -.22, 1.32, z), S(0xf7e27a, .3)); t(L(.028, -.19, 1.33, z * 1.25), GELAP); } for (let i = 0; i < 5; i++) t(new THREE.ConeGeometry(.045, .1, 8).rotateZ(1.2).translate(-.5 - sin(i * .7) * .1, .5 + i * .14, 0), S(0xf0b429, .5));
  },
  denpasar(t) { // gapura Bali terbelah dua
    t(B(2, .1, .8, 0, .05), BATUAN); for (const s of [-1, 1]) { [[.66, .34, .56], [.54, .24, .48], [.42, .22, .4], [.3, .2, .32], [.19, .18, .24], [.1, .16, .16]].reduce((y, [w, h, d]) => { t(B(w, h, d, s * (.16 + w / 2), y + h / 2), BATA); t(B(w + .06, .045, d + .07, s * (.19 + w / 2), y + h), BATUAN); t(L(.045, s * (.16 + w), y + h + .05, d / 2, 1, 1.6, 1), EMAS); return y + h; }, .1); t(L(.05, s * .21, 1.47, 0, 1, 1.8, 1), EMAS); t(L(.09, s * .95, .2, .3), S(0xe85a8a, .6)); }
  },
  labuanbajo(t) { // komodo di atas bukit sabana
    t(L(.85, 0, 0, 0, 1.3, .42, .8), S(0xc9b355, .9)); t(L(.5, -.8, 0, -.3, 1, 1.1, 1), S(0x9fae4c, .9)); t(L(.42, .75, 0, -.4, 1, .9, 1), S(0xb0b04f, .9));
    t(pahat(adonan([[telur(0, .56, 0, .42, .16, .19), 0], [batang([.35, .6, 0], [.68, .78, 0], .12, .1), .14], [telur(.84, .8, 0, .2, .085, .1), .08], [batang([-.35, .54, 0], [-.85, .42, 0], .13, .06), .14], [batang([-.85, .42, 0], [-1.2, .5, 0], .06, .02), .06], [batang([.25, .52, .14], [.36, .3, .26], .07, .06), .06], [batang([-.25, .52, .14], [-.36, .3, .26], .08, .06), .06]]), [-1.3, .2, 0], [1.12, .98, .4], .035), S(0x6f7a4a, .7)); for (const z of [-.085, .085]) t(L(.024, .84, .86, z), GELAP); t(pipa([[1.02, .77, 0], [1.13, .75, 0], [1.2, .78, .04]], .01, 8), MERAH);
  },
  pontianak(t) { // Tugu Khatulistiwa
    t(C(.62, .7, .12, 0, .06, 0, 32), PUTIH); for (const [x, z, h] of [[-.13, .1, 1.02], [.13, .1, 1.02], [-.13, -.1, 1.5], [.13, -.1, 1.5]]) t(C(.05, .055, h, x, .1 + h / 2, z), KAYU);
    t(B(.36, .05, .05, 0, 1.12, 0), KAYU); t(new THREE.TorusGeometry(.27, .024, 10, 48).translate(0, 1.22, .02), GELAP); t(new THREE.TorusGeometry(.27, .024, 10, 48).rotateY(PI / 2).translate(0, 1.22, .02), GELAP); t(B(1.15, .05, .05, 0, 1.22, .02), GELAP); t(new THREE.ConeGeometry(.09, .2, 14).rotateZ(-PI / 2).translate(.66, 1.22, .02), GELAP); for (const y of [-.05, .05]) t(B(.16, .035, .04, -.6, 1.22 + y, .02).rotateZ(0), GELAP);
  },
  makassar(t) { // pinisi: dua tiang dan tujuh layar
    t(C(.95, .95, .04, 0, .02, 0, 40), S(0x3c9fc9, .25)); t(pahat(adonan([[telur(0, .3, 0, .85, .22, .22), 0], [batang([.6, .36, 0], [.95, .5, 0], .08, .03), .16], [batang([-.6, .38, 0], [-.78, .5, 0], .12, .08), .12], [telur(0, .72, 0, 1.2, .3, .4), .03, 1]]), [-1, .05, 0], [1.1, .62, .3], .035), KAYU); t(B(1.15, .03, .3, -.02, .43), S(0xd9a866, .7)); t(B(.32, .14, .22, -.42, .5), PUTIH);
    for (const [x, h] of [[.2, 1.75], [-.32, 1.55]]) t(C(.012, .024, h - .4, x, .4 + (h - .4) / 2), KAYU); t(pipa([[.6, .42, 0], [1, .56, 0], [1.28, .66, 0]], .018, 10), KAYU); const p = S(0xfffaf0, .7);
    t(layar([.17, .55, 0], [-.24, .58, .05], [-.2, 1.12, .05], [.17, 1.3, 0]), p); t(layar([.17, 1.34, 0], [-.18, 1.17, .04], [.18, 1.7, 0]), p); t(layar([-.35, .62, 0], [-.85, .64, .05], [-.78, 1.04, .05], [-.35, 1.18, 0]), p); t(layar([-.35, 1.22, 0], [-.74, 1.08, .04], [-.33, 1.5, 0]), p);
    t(layar([.28, .58, .02], [.66, .5, .02], [.22, 1.36, 0]), p); t(layar([.52, .72, .02], [.94, .58, .02], [.22, 1.5, 0]), p); t(layar([.82, .76, .02], [1.24, .67, .02], [.22, 1.66, 0]), p); t(B(.14, .045, .01, .28, 1.79), MERAH); t(B(.14, .045, .01, .28, 1.745), PUTIH);
  },
  ambon(t) { // gong perdamaian
    t(C(.85, .95, .1, 0, .05, 0, 36), PUTIH); t(C(.68, .76, .1, 0, .15, 0, 36), S(0x3c8f8a, .6)); for (const x of [-.74, .74]) { t(B(.12, 1.42, .14, x, .85), MERAH); t(L(.09, x, 1.62), EMAS); } t(B(1.75, .12, .16, 0, 1.5), MERAH);
    t(C(.52, .52, .07, 0, 0, 0, 48).rotateX(PI / 2).translate(0, .88, 0), EMAS); t(L(.15, 0, .88, .05, 1, 1, .5), EMAS); t(new THREE.TorusGeometry(.4, .02, 8, 48).translate(0, .88, .04), S(0x1d6f52, .5)); for (let i = 0; i < 16; i++) t(L(.032, cos(i * PI / 8) * .31, .88 + sin(i * PI / 8) * .31, .04), [MERAH, PUTIH, S(0x2f7fd1, .5), S(0x46a552, .5)][i % 4]); for (const x of [-.2, .2]) t(C(.01, .01, .16, x, 1.4), GELAP);
  },
  jayapura(t) { // jembatan lengkung merah
    t(B(2.8, .03, 1.1, 0, .015), S(0x3c9fc9, .25)); t(B(2.8, .07, .42, 0, .38), S(0xb9b9c0, .6)); for (const x of [-1.3, 0, 1.3]) t(B(.12, .38, .36, x, .19), BATUAN);
    for (const c of [-.65, .65]) for (const z of [-.21, .21]) { const y = u => .42 + .82 * (1 - u * u); t(pipa(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1; return [c + u * .63, y(u), z]; }), .038, 40), MERAH); for (let i = -4; i <= 4; i++) t(C(.009, .009, y(i / 5) - .4, c + i * .126, .4 + (y(i / 5) - .4) / 2, z, 6), PUTIH); }
    for (const c of [-.65, .65]) for (const u of [-.4, 0, .4]) t(B(.04, .04, .42, c + u * .63, .42 + .82 * (1 - u * u)), MERAH);
  }
};
export function buatIkon(id) {
  const g = new THREE.Group(); BUAT[id]((geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); }); ringkas(g); return g;
}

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
  },
  aceh(t) { // Masjid Raya Baiturrahman: kubah gelap dan menara putih
    const kubah = (x, y, z, r) => { t(C(r * .82, r * .82, r * .4, x, y + r * .2, z, 24), PUTIH); t(new THREE.LatheGeometry([[0, 1.5], [.04, 1.3], [.22, 1.12], [.62, .86], [.95, .5], [1, .28], [.86, 0]].map(([a, b]) => new THREE.Vector2(a * r, b * r)), 26).translate(x, y + r * .36, z), GELAP); t(C(.007, .012, r * .5, x, y + r * 2, z, 8), EMAS); };
    t(B(2.3, .08, 1.15, 0, .04), S(0xdcd5c2, .8)); t(B(1.7, .5, .72, 0, .33), PUTIH); t(B(.62, .66, .86, 0, .41), PUTIH); t(B(1.76, .04, .78, 0, .59), S(0xd9cfb4, .7)); for (const x of [-.7, -.47, .47, .7]) { t(B(.13, .24, .02, x, .27, .365), KACA); t(C(.065, .065, .02, 0, 0, 0).rotateX(PI / 2).translate(x, .39, .365), KACA); } t(B(.26, .34, .02, 0, .27, .435), KAYU); t(C(.13, .13, .02).rotateX(PI / 2).translate(0, .44, .435), KAYU);
    kubah(0, .74, 0, .3); kubah(-.56, .6, 0, .2); kubah(.56, .6, 0, .2); for (const x of [-1, 1]) { t(C(.055, .08, 1.1, x, .6, .28, 14), PUTIH); for (const y of [.62, 1.02]) t(C(.1, .08, .05, x, y, .28, 14), S(0xd9cfb4, .7)); kubah(x, 1.14, .28, .085); }
  },
  padang(t) { // rumah gadang: atap gonjong yang runcing
    const atap = (w, d, y, h) => { const N = 18, pos = [], idx = []; for (const s of [1, -1]) { const o = pos.length / 3; for (let i = 0; i <= N; i++) { const a = i / N * 2 - 1, k = Math.abs(a), n = h * (.42 + .75 * k ** 2.6), l = 1 - .96 * THREE.MathUtils.smoothstep(k, .6, 1); for (let j = 0; j <= 4; j++) { const u = j / 4; pos.push(a * w * (1 - .3 * u), y + n * (1 - u) ** 1.3, s * d * l * u ** .85); if (i && j) { const q = o + i * 5 + j; s > 0 ? idx.push(q - 6, q - 5, q - 1, q - 1, q - 5, q) : idx.push(q - 6, q - 1, q - 5, q - 5, q - 1, q); } } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }, IJUK = S(0x54423a, .85);
    for (const x of [-.72, -.24, .24, .72]) for (const z of [-.24, .24]) t(B(.06, .3, .06, x, .15, z), KAYU); t(B(1.8, .06, .66, 0, .32), KAYU); t(B(1.66, .4, .56, 0, .55), S(0x9a3f24, .7)); t(B(1.74, .05, .62, 0, .76), EMAS); for (let i = 0; i < 6; i++) { t(B(.17, .2, .02, -.68 + i * .272, .58, .285), GELAP); t(B(.22, .05, .02, -.68 + i * .272, .42, .287), i % 2 ? EMAS : S(0x2f8f5a, .6)); }
    t(atap(1.02, .42, .76, .72), IJUK); t(atap(.62, .3, 1, .62), IJUK); for (const [x, y] of [[-1.02, 1.6], [1.02, 1.6], [-.62, 1.72], [.62, 1.72]]) t(C(.006, .014, .12, x, y + .05, 0, 6), EMAS); t(B(.24, .34, .04, 0, .5, .29), KAYU); t(B(.24, .04, .4, 0, .17, .5).rotateX(.0), KAYU);
  },
  pekanbaru(t) { // perahu jalur dengan penari cilik di haluan
    t(C(1.05, 1.05, .05, 0, .025, 0, 40), S(0x3c9fc9, .25)); const l = new THREE.SphereGeometry(1, 30, 12, 0, PI * 2, PI * .5, PI * .5), p = l.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * 1.3, .3 + p.getY(i) * .22 + .34 * Math.abs(x) ** 6, p.getZ(i) * .24 * (1 - .3 * x ** 4)); } l.computeVertexNormals(); t(l, MERAH); t(C(1, 1, .03, 0, 0, 0, 30).scale(1.1, 1, .2).translate(0, .25, 0), EMAS);
    for (let i = 0; i < 5; i++) { const x = -.78 + i * .29; t(new THREE.CapsuleGeometry(.075, .13, 4, 10).translate(x, .42, 0), i % 2 ? S(0x2f7fd1, .6) : PUTIH); t(L(.075, x, .62, 0), S(0xb57a4c, .7)); t(L(.08, x, .66, 0, 1, .55, 1), EMAS); for (const z of [-1, 1]) if ((i + (z > 0)) % 2) { t(pipa([[x + .05, .52, z * .06], [x, .3, z * .28], [x - .03, .12, z * .4]], .014, 8), KAYU); t(B(.02, .14, .07, x - .03, .11, z * .41), EMAS); } }
    t(new THREE.CapsuleGeometry(.085, .2, 4, 12).translate(.86, .66, 0), GELAP); t(L(.1, .86, .96, 0), S(0xb57a4c, .7)); t(C(.095, .11, .07, .86, 1.05, 0), EMAS); t(new THREE.ConeGeometry(.05, .12, 8).translate(.88, 1.13, 0), EMAS); for (const z of [-1, 1]) t(pipa([[.86, .8, z * .08], [.92, .86, z * .24], [.9, 1.04, z * .32]], .026, 8), S(0xb57a4c, .7));
  },
  jambi(t) { // menara dan jembatan berkelok Gentala Arasy
    t(C(1.1, 1.1, .05, 0, .025, 0, 40), S(0x3c9fc9, .25)); const k = new THREE.CatmullRomCurve3([[-1.05, .2, .35], [-.6, .36, .42], [-.2, .44, .05], [.15, .44, -.25], [.5, .38, -.05], [.62, .3, .1]].map(p => new THREE.Vector3(...p))), pos = [], idx = [], N = 36; for (let i = 0; i <= N; i++) { const p = k.getPointAt(i / N), g = k.getTangentAt(i / N), n = Math.hypot(g.x, g.z); for (const [q, y] of [[-.12, 0], [.12, 0], [.12, -.06], [-.12, -.06], [-.12, 0]]) { pos.push(p.x - g.z / n * q, p.y + y, p.z + g.x / n * q); } if (i) for (let j = 1; j < 5; j++) { const q = i * 5 + j; idx.push(q - 6, q - 1, q - 5, q - 5, q - 1, q); } if (i % 6 === 3) t(B(.05, p.y, .05, p.x, p.y / 2, p.z), PUTIH); if (i % 4 === 2) for (const s of [-1, 1]) t(L(.03, p.x - g.z / n * .13 * s, p.y + .1, p.z + g.x / n * .13 * s), EMAS); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); t(g, S(0xc79257, .7)); const T = S(0x2f9e8a, .5); t(C(.36, .42, .16, .66, .1, .02, 24), PUTIH); t(C(.13, .19, .95, .66, .62, .02, 24), PUTIH); for (const y of [.38, .72]) t(C(.19, .19, .035, .66, y, .02, 24), T); t(C(.26, .17, .08, .66, 1.1, .02, 24), EMAS); t(C(.15, .15, .16, .66, 1.2, .02, 24), PUTIH); t(L(.17, .66, 1.28, .02, 1, 1.15, 1), T); t(C(.006, .016, .2, .66, 1.54, .02, 8), EMAS); t(L(.17, -.66, 1.25, -.1), S(0xfff0b8, .4)); t(L(.045, -.2, 1.4, -.1), EMAS); t(L(.035, -.95, 1, -.1), EMAS);
  },
  lampung(t) { // Menara Siger: mahkota emas di atas bangunan putih
    t(B(2.2, .08, 1, 0, .04), S(0xdcd5c2, .8)); t(B(1.7, .22, .7, 0, .19), PUTIH); t(B(1.45, .18, .58, 0, .39), PUTIH); for (let i = 0; i < 7; i++) t(B(.12, .12, .02, -.6 + i * .2, .2, .355), KACA); t(B(1.5, .05, .62, 0, .5), MERAH);
    const b = new THREE.Shape(), n = 9; b.moveTo(-.72, .52); for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, a = u * 1.02, r = 1.02 - .3 * Math.abs(u) ** 1.4, x = sin(a) * r, y = .42 + cos(a) * r * 1.02, a2 = (u + 1 / (n - 1)) * 1.02, r2 = r * .76; b.lineTo(x, y); if (i < n - 1) b.lineTo(sin(a2) * r2, .42 + cos(a2) * r2); } b.lineTo(.72, .52); b.closePath(); const g = new THREE.ExtrudeGeometry(b, { depth: .16, bevelEnabled: true, bevelSize: .02, bevelThickness: .03, bevelSegments: 2 }).translate(0, 0, -.08); t(g, EMAS);
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, a = u * 1.02, r = 1.04 - .3 * Math.abs(u) ** 1.4; t(L(.042, sin(a) * r, .43 + cos(a) * r * 1.02, 0), MERAH); } for (let i = -3; i < 4; i++) t(L(.055, sin(i * .27) * .52, .5 + cos(i * .27) * .42, .1, 1, 1.4, .5), i % 2 ? MERAH : S(0xd99a1c, .3, .5)); t(B(1.3, .09, .24, 0, .57), S(0xd99a1c, .3, .5));
  },
  semarang(t) { // Lawang Sewu: dua menara dan deretan pintu
    const PINTU = S(0x7d4a26, .6), GENTING = S(0xb5523c, .7), KREM = S(0xf6ecd4, .6); t(B(2.5, .07, .95, 0, .035), S(0xcfc6b2, .8)); t(B(2.3, .62, .5, 0, .38), KREM); t(B(.72, .74, .66, 0, .44), KREM); t(B(2.36, .035, .56, 0, .39), PUTIH);
    for (let i = 0; i < 12; i++) { const x = -1.05 + i * .191; if (Math.abs(x) < .4) continue; for (const y of [.2, .53]) { t(B(.11, .2, .02, x, y, .255), PINTU); t(C(.055, .055, .02).rotateX(PI / 2).translate(x, y + .1, .255), PINTU); } } t(B(.2, .3, .02, 0, .22, .335), PINTU); t(C(.1, .1, .02).rotateX(PI / 2).translate(0, .37, .335), KACA); for (const x of [-.24, 0, .24]) t(B(.1, .2, .02, x, .64, .335), KACA);
    for (const x of [-.8, .8]) t(limas(.72, .26, x, .82, 0, .78, .52), GENTING); t(limas(.6, .24, 0, .93, -.02, .9, .8), GENTING); for (const x of [-.42, .42]) { t(B(.26, 1.02, .26, x, .58, .3), KREM); t(B(.32, .05, .32, x, 1.1, .3), PUTIH); t(B(.12, .2, .02, x, .93, .435), KACA); t(B(.2, .12, .2, x, 1.17, .3), KREM); t(L(.15, x, 1.22, .3, 1, 1.25, 1), S(0x8a5a48, .6)); t(C(.008, .014, .18, x, 1.48, .3, 8), EMAS); }
  },
  banjarmasin(t) { // jukung penuh buah di pasar terapung
    t(C(1.05, 1.05, .05, 0, .025, 0, 40), S(0x4d9aa0, .3)); const l = new THREE.SphereGeometry(1, 30, 12, 0, PI * 2, PI * .5, PI * .5), p = l.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * 1.3, .36 + p.getY(i) * .3 + .26 * Math.abs(x) ** 5, p.getZ(i) * .38 * (1 - .3 * x ** 4)); } l.computeVertexNormals(); t(l, KAYU); t(C(1, 1, .03, 0, 0, 0, 30).scale(1.08, 1, .3).translate(0, .29, 0), S(0xb98550, .8));
    const W = [S(0xf0892a, .5), S(0xf3d02f, .5), S(0xe0454f, .5), S(0x6fae3a, .6)]; for (let i = 0; i < 18; i++) { const k = i > 11 ? 1 : 0; t(L(.1, -.8 + (i % 6) * .185 + k * .06, .38 + k * .14, ((Math.floor(i / 6) % 2) - .5) * .2 * (k ? .1 : 1)), W[Math.floor((i % 6) / 1.5)]); }
    t(new THREE.CapsuleGeometry(.13, .22, 4, 12).translate(.6, .56, 0), S(0xe85a8a, .6)); t(L(.115, .6, .9, 0), S(0xb57a4c, .7)); t(new THREE.ConeGeometry(.36, .2, 24).translate(.6, 1.04, 0), S(0xe6cd8c, .8)); t(pipa([[.5, .7, .12], [.66, .56, .3], [.86, .62, .34]], .035, 8), S(0xe85a8a, .6)); t(C(.016, .016, 1.1, 0, 0, 0, 8).rotateZ(-.35).translate(.95, .5, .34), KAYU); t(B(.13, .24, .02, 1.14, -.02 + .1, .34), KAYU);
    t(C(.02, .02, .8, -.72, .72, 0, 8), KAYU); t(limas(.42, .18, -.5, 1.18, 0, 1.2, .7), MERAH); t(C(.02, .02, .8, -.26, .72, 0, 8), KAYU);
  },
  manado(t) { // ikan dan terumbu karang Bunaken
    t(C(1, 1.05, .08, 0, .04, 0, 40), S(0xe9d6a6, .9)); const j = S(0xff6f91, .6), u = S(0xa566e8, .6), h = S(0x3fc4b4, .6), o = S(0xff9a3d, .6); t(L(.36, -.62, .1, .05, 1, .85, 1), h); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = .16 + i % 2 * .08; t(pipa([[.66, .06, -.12], [.66 + cos(a) * r, .38, -.12 + sin(a) * r], [.66 + cos(a) * r * 1.5, .66 + i % 3 * .12, -.12 + sin(a) * r * 1.5]], .05, 10), j); t(L(.062, .66 + cos(a) * r * 1.5, .66 + i % 3 * .12, -.12 + sin(a) * r * 1.5), PUTIH); }
    for (let i = 0; i < 4; i++) t(C(.07, .05, .3 + i % 2 * .16, -.12 + i * .14, .2 + i % 2 * .08, -.42), u); t(L(.16, .2, .1, .5, 1, .7, 1), o); t(L(.13, -.2, .1, .56, 1, .7, 1), j);
    const ikan = (x, y, z, s, a, b, r) => { const g = pahat(adonan([[telur(0, 0, 0, .42, .27, .13), 0], [telur(-.5, 0, 0, .13, .22, .035), .1], [telur(-.02, .28, 0, .2, .1, .03), .06], [telur(.02, -.26, 0, .12, .08, .03), .06]]), [-.7, -.45, 0], [.5, .45, .2], .035), taruh = q => q.scale(s, s, s).rotateY(r).translate(x, y, z); t(taruh(g), a); for (const p of [-.14, .16]) t(taruh(C(1, 1, .055, 0, 0, 0, 24).rotateZ(PI / 2).scale(1, Math.sqrt(1 - (p / .42) ** 2) * .275, Math.sqrt(1 - (p / .42) ** 2) * .137).translate(p, 0, 0)), b); for (const q of [-.105, .105]) { t(taruh(L(.045, .28, .06, q)), PUTIH); t(taruh(L(.026, .3, .065, q * 1.22)), GELAP); } };
    ikan(-.1, 1.08, .1, 1.15, S(0xff7a1a, .4), PUTIH, .15); ikan(.62, 1.42, -.2, .55, S(0x2f7cf0, .4), EMAS, .3); ikan(-.7, .72, .3, .5, EMAS, GELAP, -.2);
  }
};
export function buatIkon(id) {
  const g = new THREE.Group(); BUAT[id]((geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m); }); ringkas(g); return g;
}

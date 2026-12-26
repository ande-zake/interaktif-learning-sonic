// Musik khas daerah. Melodi dikarang sendiri; yang diambil hanya warna bunyi alat musik dan tangga nada daerahnya.
// Setiap nada dihitung sekali menjadi potongan suara, lalu dipakai berulang supaya ringan di HP.
import { jalurMusik } from './suara3d.js';
const { sin, exp, PI, min, max, random, floor } = Math, R = 22050, D2 = 2 * PI;

/* ---------- alat musik ---------- */
// Jumlah nada murni: [kelipatan, keras, laju redup].
const pukul = (lama, sebagian, gesek = 0) => f => [lama, (t, i, n) => { let y = 0; for (const [m, k, r] of sebagian) if (f * m < 10000) y += k * sin(D2 * f * m * t) * exp(-t * r); return (y + n() * gesek * exp(-t * 90)) * min(1, t * 700); }];
// Tiup: dimainkan selama `d` detik, dengan getar pelan.
const tiup = (harmoni, napas, getar, naik) => (f, d) => { let fase = 0; return [d + .12, (t, i, n) => { fase += D2 * f * (1 + getar * sin(D2 * 5.4 * t) * min(1, t * 3) - .03 * exp(-t * 40)) / R; let y = 0; for (let h = 0; h < harmoni.length; h++) if (f * (h + 1) < 9500) y += harmoni[h] * sin(fase * (h + 1)); return (y + n() * napas) * min(1, t / naik) * (t > d ? max(0, 1 - (t - d) / .12) : 1); }]; };
// Senar dipetik (Karplus-Strong). Angka ketiga membetulkan nada lewat kecepatan putar.
const petik = (lama, redup, terang) => f => { const L = max(4, Math.round(R / f + .5)), b = new Float32Array(L); let s = 7, p = 0; for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; b[i] = (s / 1073741823 - 1); } for (let k = 0; k < terang; k++) for (let i = 0; i < L; i++) b[i] = (b[i] + b[(i + 1) % L]) / 2; return [lama, t => { const y = b[p], q = (p + 1) % L; b[p] = redup * (y + b[q]) / 2; p = q; return y * 1.6; }, f * (L - .5) / R]; };
const kulit = (f, turun, r, gesek, keras = 1) => () => { let fase = 0; return [min(1.1, 5 / r), (t, i, n) => { fase += D2 * f * (1 + turun * exp(-t * 32)) / R; return keras * (sin(fase) * exp(-t * r) + .35 * sin(fase * 1.59) * exp(-t * r * 1.8) + n() * gesek * exp(-t * 120)); }]; };
const gemerincing = (r, keras, tinggi) => () => { let a = 0; return [6 / r, (t, i, n) => { const y = n(), h = y - a; a = y; return keras * (h * .6 + .4 * sin(D2 * tinggi * t) * sin(D2 * tinggi * 1.47 * t)) * exp(-t * r); }]; };
export const ALAT = {
  saron: pukul(1.5, [[1, .6, 3], [2.76, .22, 7], [5.4, .09, 14]], .1), bonang: pukul(1.1, [[1, .6, 4.5], [1.52, .13, 8], [2.6, .16, 10], [4.1, .06, 16]], .05),
  gong: pukul(3.4, [[1, .55, 1.1], [1.006, .4, 1.1], [2.02, .4, 1.7], [2.94, .24, 2.4], [4.3, .1, 5]], .03), kenong: pukul(1.7, [[1, .6, 2.6], [2.03, .2, 5], [3.2, .1, 9]], .06),
  gambang: pukul(.5, [[1, .7, 11], [3.95, .2, 26], [9.2, .06, 50]], .16), totobuang: pukul(1, [[1, .6, 5], [2.4, .24, 9], [3.7, .12, 14]], .08),
  gangsa: f => { const a = pukul(1.3, [[1, .4, 3.4], [2.76, .15, 8], [5.4, .07, 15]], .12)(f)[1], b = pukul(1.3, [[1, .4, 3.4], [2.76, .15, 8]])(f + 7)[1]; return [1.3, (t, i, n) => a(t, i, n) + b(t, i, n)]; },
  angklung: f => [.75, (t, i, n) => { const g = .35 + .65 * max(0, sin(D2 * 10.5 * t + .6 * sin(D2 * 3 * t))); return (.42 * sin(D2 * f * t) + .34 * sin(D2 * f * 2.003 * t) + .08 * sin(D2 * f * 4.1 * t) + n() * .05) * g * min(1, t * 60) * exp(-max(0, t - .42) * 13); }],
  suling: tiup([.4, .1, .03], .022, .007, .045), puik: tiup([.2, .26, .24, .18, .12, .08, .05], .01, .011, .02), akordeon: (f, d) => { const a = tiup([.24, .16, .13, .07, .05], .004, .002, .05)(f, d)[1], b = tiup([.2, .13, .1, .05], 0, .002, .05)(f * 1.006, d)[1]; return [d + .12, (t, i, n) => a(t, i, n) + b(t, i, n)]; }, gesek: tiup([.34, .22, .17, .1, .09, .05], .02, .013, .07),
  kecapi: petik(1.3, .996, 1), sape: petik(1.9, .9985, 3), ukulele: petik(.7, .99, 2), gambus: petik(1, .994, 2)
};
// Gendang: D besar, T tepak, K kecil, t tepak pelan, C kecrek atau ceng-ceng.
const GENDANG = {
  jawa: { D: kulit(92, .5, 9, .1), K: kulit(180, .35, 13, .1, .8), T: kulit(330, .25, 32, .5, .7), t: kulit(330, .2, 40, .3, .35), C: gemerincing(40, 0.72, 5200) },
  gandrang: { D: kulit(82, .6, 8, .15, 1.1), K: kulit(150, .4, 12, .15), T: kulit(290, .2, 28, .6, .8), t: kulit(290, .2, 36, .4, .4), C: gemerincing(30, 0.72, 4300) },
  tifa: { D: kulit(112, .7, 12, .12, 1.1), K: kulit(172, .5, 15, .12), T: kulit(260, .3, 26, .4, .8), t: kulit(230, .3, 32, .25, .4), C: gemerincing(35, 0.53, 6100) },
  rebana: { D: kulit(135, .4, 13, .12), K: kulit(210, .3, 18, .15, .8), T: kulit(400, .2, 36, .5, .6), t: kulit(380, .2, 40, .3, .3), C: gemerincing(24, 0.67, 7200) },
  bali: { D: kulit(118, .5, 12, .12), K: kulit(205, .4, 16, .12, .8), T: kulit(380, .2, 34, .6, .7), t: kulit(380, .2, 40, .3, .35), C: gemerincing(26, 0.96, 6700) }
};

/* ---------- lagu ---------- */
// kuat: penyama keras antar lagu. nada: tangga nada dalam sen. dasar: nada pertama (Hz). Huruf lagu: 1-7 tengah, a-g oktaf atas, A-G oktaf bawah, - ditahan, . diam.
// bagian: [alat, keras, ketukan kecil per ketuk, lagu, lapis, giliran]. lapis 0 selalu bunyi, 1 saat melaju, 2 saat ramai. giliran '10' = hanya putaran ganjil.
const SLENDRO = [0, 240, 480, 720, 960], PELOG = [0, 120, 270, 670, 785], SELISIR = [0, 136, 291, 670, 804], DEGUNG = [0, 400, 500, 700, 1100], LIMA = [0, 200, 400, 700, 900], MAYOR = [0, 200, 400, 500, 700, 900, 1100], MELAYU = [0, 200, 300, 500, 700, 800, 1100];
export const LAGU = {
  stadion: { kuat: 0.16, tempo: 124, dasar: 247, nada: LIMA, kit: 'gandrang', bagian: [
    ['sape', .5, 2, '1.1. 3.4. 1.1. 5.4. 1.1. 3.4. 5.43 1...', 0], ['akordeon', .3, 2, 'a--- 5.a. b--- a--- 5--- 4.5. a--- ---- c--- b.a. 5--- 4--- 3-4- 5-3- 1--- ----', 1, '10'], ['gambang', .55, 4, 'a.a. 5.a. b.a. 5... 4.4. 3.4. 5.4. 3... c.b. a.5. b.a. 5.4. 3.4. 5.3. 1.1. 1...', 1, '01'], ['gong', .5, 1, 'A... D.A.', 0], ['kit', .62, 4, 'D.D. T..D D.D. T.TT', 1], ['kit', .38, 4, 'C.C. C.CC', 2]] },
  jelajah: { kuat: 0.16, tempo: 116, dasar: 262, nada: MAYOR, kit: 'tifa', bagian: [
    ['ukulele', .5, 2, '1353 5.31 6.46 a.64 4.64 6.a4 5.75 b.75', 0], ['akordeon', .3, 2, '5-3- 5-a- b-a- 6--- 6-4- 6-a- 5--- ---- 3-5- a-c- b-a- 6--- 5-7- b-7- a--- ----', 1, '10'], ['gambang', .55, 4, '5.6. 5.3. 5.a. 5... 6.a. 6.4. 6.b. a... c.b. a.6. 5.6. 4.6. 5.7. 2.5. 1.3. 1...', 1, '01'], ['gong', .45, 1, 'A.E. D.A. D.F. E.B.', 0], ['kit', .55, 4, 'D.t. T.D. D.tt T.K.', 1], ['kit', .35, 4, '..C. C.C.', 2]] },
  laut: { kuat: 0.2, tempo: 84, dasar: 220, nada: LIMA, kit: 'jawa', bagian: [
    ['kecapi', .5, 4, '1.3. 5.a. b.a. 5.3. 2.4. 5.b. a.5. 4.2.', 0], ['gangsa', .26, 2, 'a.c. ..b. a... 5... b.a. ..5. 4... ....', 0], ['suling', .4, 2, 'a---b-c- b---a--- 5---4-5- a------- c---b-a- 5---4--- 3-4-5-2- 1-------', 1, '011'], ['gong', .4, 1, 'A... .... D... ....', 0], ['kit', .35, 4, 'D... ..K. ..t. K...', 1]] },
  sirkuit: { kuat: 0.16, tempo: 138, dasar: 262, nada: MAYOR, kit: 'gandrang', bagian: [
    ['ukulele', .5, 2, '1.35 .531 4.6a .a64 5.72 .275 1.35 a...', 0], ['akordeon', .3, 2, '3-5- a--- 6-5- 4--- 4-6- a--- 7-6- 5--- 3-5- a-b- c-b- a--- 6-a- 7-5- a--- ----', 1, '10'], ['gambang', .55, 4, 'a.5. 3.5. a.b. a.5. 6.4. 2.4. 6.a. 6.4. 5.7. b.7. 5.4. 3.2. 1.3. 5.a. 5.3. 1...', 1, '01'], ['gong', .45, 1, 'A.E. D.A. E.E. A.E.', 0], ['kit', .6, 4, 'D.t. T.t. D.D. T.tt', 1], ['kit', .35, 4, 'C.CC C.CC', 2]] },
  rawa: { kuat: 0.23, tempo: 116, dasar: 262, nada: LIMA, kit: 'jawa', bagian: [
    ['ukulele', .5, 2, '1.3. 4.3. 2.4. 5.4. 1.3. 4.3. 5.4. 3.2.', 0], ['gambang', .6, 2, '1.23 4... 5.43 2... 3.45 a... 5.43 1... 1.23 4.5. a.54 3... 4.32 3.2. 1... ....', 1, '10'], ['suling', .42, 2, 'a---5-4- 5---3--- 4---3-2- 3------- a---b-a- 5---4--- 3-4-3-2- 1-------', 1, '01'], ['gong', .4, 1, 'A... D... ', 0], ['kit', .5, 2, 'D.T. DKT.', 1], ['kit', .35, 4, '..C. ..C. ..C. ..CC', 2]] },
  surabaya: { kuat: 0.15, tempo: 118, dasar: 277, nada: SLENDRO, kit: 'jawa', bagian: [
    ['saron', .5, 2, '1.2. 3.5. 4.3. 2.3. 5.4. 3.2. 3.2. 1.2. 1.3. 2.4. 3.5. 4.a. 5.4. 3.2. 3.2. 1...', 1, '110'], ['bonang', .3, 4, '1313 2424 1313 2525 3535 2424 1313 2424', 0], ['suling', .4, 2, 'a---5-4- 5---3--- 4-3-2-3- 5------- a-b-a-5- 4---5--- 3-4-3-2- 1-------', 1, '011'], ['kenong', .4, 1, '..3. ..5. ..2. ..1.', 0], ['gong', .55, 1, 'A... .... D... ....', 0], ['kit', .55, 4, 'D..K ..T. D.KK T.t.', 1], ['kit', .3, 2, '.C.C .C.C', 2]] },
  madura: { kuat: 0.11, tempo: 144, dasar: 294, nada: PELOG, kit: 'jawa', bagian: [
    ['puik', .34, 2, '1-23 4--- 5454 3--- 4-54 3-2- 3-21 2--- 1-23 4-5- a--- 5-4- 5-43 2-3- 1--- --..', 1, '110'], ['puik', .34, 2, 'a-a5 4--- 5-a- b--- a-54 3--- 4345 4--- a-b- a-5- 4-5- 3--- 2-34 3-2- 1--- --..', 1, '001'], ['kenong', .42, 2, '1.4. 5.4. 1.4. 5.4.', 0], ['bonang', .3, 4, '4.5. 4545 4.5. 4545', 1], ['gong', .55, 1, 'A.D. A.D.', 0], ['kit', .6, 4, 'D.KT D.KT DKKT K.T.', 1], ['kit', .35, 4, 'C.CC C.CC', 2]] },
  makassar: { kuat: 0.16, tempo: 112, dasar: 294, nada: LIMA, kit: 'gandrang', bagian: [
    ['kecapi', .62, 4, '1.31 4.34 1.31 5.45 2.42 5.45 1.31 4.32', 0], ['kecapi', .6, 2, 'a.54 3.4. 5.43 2... 3.45 a.b. a.54 5... a.ba 5.4. 3.45 4... 3.43 2.3. 1... ....', 1, '10'], ['puik', .3, 2, '4---5-4- 3---2--- 3-4-5-a- 5------- a---b-a- 5-4-5--- 4-3-2-3- 1-------', 1, '01'], ['gong', .5, 1, 'A... .... D... ....', 0], ['kit', .62, 4, 'D..D ..T. D.D. K.T.', 1], ['kit', .45, 4, 't.tt T.tt t.tt TTtt', 2]] },
  palembang: { kuat: 0.23, tempo: 104, dasar: 220, nada: MELAYU, kit: 'rebana', bagian: [
    ['gambus', .55, 2, '1.5. 3.5. 4.a. 6.a. 5.b. 7.b. 1.5. 3.5.', 0], ['akordeon', .34, 2, '5---6-5- 4---3--- 4-5-6-5- 5------- a---7-6- 5---4--- 3-4-3-2- 1-------', 1, '10'], ['suling', .4, 2, 'a---b-c- b---a--- 7-a-7-6- 5------- 6-7-a--- 5---4--- 5-4-3-2- 1-------', 1, '01'], ['gong', .42, 1, 'A... D... E... A...', 0], ['kit', .55, 4, 'D..T ..K. D.D. T.K.', 1], ['kit', .32, 4, '..C. ..C. ..C. C.C.', 2]] },
  medan: { kuat: 0.15, tempo: 126, dasar: 262, nada: MAYOR, kit: 'gandrang', bagian: [
    ['gambang', .55, 4, '1.35 3.1. 2.42 1.3. 1.35 5.3. 4.24 3.2.', 0], ['puik', .3, 2, '5-5- 6-5- 4-3- 5--- 4-4- 5-4- 3-2- 3--- 5-6- a--- 6-5- 4--- 3-4- 3-2- 1--- ----', 1, '10'], ['suling', .42, 2, 'a---6-5- 6---a--- 5-6-5-3- 4------- 5---6-5- 4---3--- 2-3-4-2- 1-------', 1, '01'], ['kenong', .4, 1, '1.5. 1.5.', 0], ['gong', .5, 1, 'A.E. A.E.', 0], ['kit', .62, 4, 'D.KK T.K. DDK. T.KT', 1], ['kit', .35, 2, 'C.CC', 2]] },
  jakarta: { kuat: 0.18, tempo: 124, dasar: 262, nada: LIMA, kit: 'rebana', bagian: [
    ['gambang', .55, 4, '1.3. 4.3. 5.4. 3.4. 2.4. 5.4. 3.2. 1.2.', 0], ['gesek', .32, 2, '4-5- a--- 5-4- 3--- 4-3- 2-3- 4--- ---- a-b- a-5- 4-5- 4--- 3-2- 3-2- 1--- ----', 1, '10'], ['suling', .4, 2, 'a-.a b-a- 5-4- 5--- 4-.4 5-4- 3-2- 3--- a-c- b-a- 5-a- 5--- 4-3- 2-3- 1--- ----', 1, '01'], ['bonang', .32, 2, '..4. ..5. ..4. ..3.', 0], ['gong', .45, 1, 'A... D... ', 0], ['kit', .55, 4, 'D.t. T.D. .DD. T.t.', 1], ['kit', .4, 2, '.C.C .CCC', 2]] },
  bandung: { kuat: 0.16, tempo: 106, dasar: 262, nada: DEGUNG, kit: 'jawa', bagian: [
    ['angklung', .5, 2, '1.4. 2.4. 1.4. 3.4. 5.4. 2.4. 3.4. 1...', 0], ['angklung', .55, 1, 'a5 43 4. .. 34 5a 5. .. a5 a4 32 3. 42 32 1. ..', 1, '10'], ['suling', .44, 2, 'a---5-4- 5-4-3--- 2---3-4- 4------- a---b-a- 5---4--- 3-4-3-2- 1-------', 1, '01'], ['kecapi', .42, 4, '1.4. a.4. 2.4. a.4. 3.4. a.4. 1.4. 5.4.', 1], ['gong', .45, 1, 'A... .... D... ....', 0], ['kit', .5, 4, 'D... K.T. .KD. K.T.', 1], ['kit', .25, 2, '.C.C', 2]] },
  yogyakarta: { kuat: 0.20, tempo: 96, dasar: 262, nada: PELOG, kit: 'jawa', bagian: [
    ['saron', .5, 1, '1235 4321 2345 a543 5432 3212 3543 2.1.', 1], ['bonang', .3, 4, '1.1. 2.2. 3.3. 2.2. 4.4. 5.5. 3.3. 1.1.', 0], ['suling', .4, 2, 'a---5--- 4-5-4-3- 2---3--- 4------- 5---a-b- a---5--- 4-3-2-3- 1-------', 1, '01'], ['kenong', .42, 1, '...4 ...1 ...4 ...1', 0], ['gong', .55, 1, 'A... .... .... .... D... .... .... ....', 0], ['kit', .5, 4, 'D... ..K. D.K. T...', 1], ['kit', .3, 4, '..t. .tK. ..t. D.Kt', 2]] },
  denpasar: { kuat: 0.17, tempo: 132, dasar: 277, nada: SELISIR, kit: 'bali', bagian: [
    ['gangsa', .34, 4, '1.21 .212 .121 2.12 3.43 .434 .343 4.34', 0], ['gangsa', .4, 2, 'a.5. 4.5. a.b. a.5. 4.3. 4.5. 4... .... 3.4. 5.a. 5.4. 3.2. 3.4. 3.2. 1... ....', 1, '10'], ['suling', .4, 2, 'a---b-a- 5---4--- 5-a-5-4- 3------- 4---5-a- b---a--- 5-4-3-2- 1-------', 1, '01'], ['kenong', .35, 1, '1... 4... 3... 1...', 0], ['gong', .55, 1, 'A... .... D... ....', 0], ['kit', .55, 4, 'D.KT .KD. K.TK .DKT', 1], ['kit', .38, 4, 'C.CC .CC. C.CC .CCC', 2]] },
  labuanbajo: { kuat: 0.15, tempo: 116, dasar: 247, nada: [0, 200, 500, 700, 900], kit: 'gandrang', bagian: [
    ['bonang', .5, 4, '1..4 ..3. 1..4 ..5. 1..4 ..3. 2..4 ..1.', 0], ['suling', .44, 2, '4---5-a- 5---4--- 3-4-5-4- 4------- a---b-a- 5---a--- 5-4-3-4- 1-------', 1, '10'], ['kecapi', .55, 2, '1.34 5... 4.31 3... 3.45 a.5. 4.34 5... a.54 3.4. 5.43 1... 3.43 1.2. 1... ....', 1, '01'], ['gong', .55, 1, 'A.D. A.D.', 0], ['kit', .6, 4, 'D.K. D.KT D.K. DKKT', 1], ['kit', .4, 4, 't.t. T.t. t.tt T.tT', 2]] },
  pontianak: { kuat: 0.15, tempo: 108, dasar: 220, nada: LIMA, kit: 'rebana', bagian: [
    ['sape', .62, 4, '1..3 4.3. 1..4 5.4. 1..3 4.a. 5.4. 3.2.', 0], ['sape', .62, 2, 'a.b. a.54 5... 4... 3.45 4.3. 2... .... 3.45 a.b. c.ba 5... 4.54 3.2. 1... ....', 1, '10'], ['suling', .4, 2, 'a---c-b- a---5--- 4-5-a-5- 4------- 3-4-5-a- b---a--- 5-4-3-2- 1-------', 1, '01'], ['gong', .42, 1, 'A... D... ', 0], ['kit', .5, 4, 'D..K ..K. D..K T...', 1], ['kit', .3, 4, 'C..C ..C.', 2]] },
  ambon: { kuat: 0.19, tempo: 128, dasar: 262, nada: MAYOR, kit: 'tifa', bagian: [
    ['ukulele', .5, 2, '1.35 .531 4.6a .a64 5.7b .b75 1.35 .531', 0], ['totobuang', .5, 2, '5.55 6.5. a... 5... 4.44 5.4. 6... 5... 5.67 a.b. a.76 5... 5.42 3.2. 1... ....', 1, '10'], ['suling', .42, 2, 'a---b-c- b---a--- a-b-a-6- 5------- 7---a-b- a---6--- 5-4-3-2- 1-------', 1, '01'], ['gong', .4, 1, 'A... D... E... A...', 0], ['kit', .65, 4, 'D.KD .KT. D.KD .KTT', 1], ['kit', .35, 4, '..C. ..C. ..C. C.CC', 2]] },
  jayapura: { kuat: 0.17, tempo: 130, dasar: 247, nada: [0, 400, 500, 700, 900], kit: 'tifa', bagian: [
    ['totobuang', .38, 2, '1... 4... 1... 5.4.', 0], ['suling', .44, 2, '1-2- 4-4- 5-4- 2--- 4-5- a--- 5-4- 4--- a-a- 5-4- 5-4- 2--- 1-2- 4-2- 1--- ----', 1, '110'], ['suling', .34, 2, '4-4- a-a- a-a- 5--- a-b- d--- b-a- a--- d-d- b-a- b-a- 5--- 4-5- a-5- 4--- ----', 1, '011'], ['gong', .35, 1, 'A... A... ', 0], ['kit', .72, 4, 'D..D D.K. D..D D.KK', 1], ['kit', .5, 4, 'T.tt T.tt T.tt TtTt', 2]] },
  aceh: { kuat: 0.18, tempo: 122, dasar: 247, nada: MELAYU, kit: 'rebana', bagian: [
    ['gambus', .55, 4, '1.13 .13. 1.15 .43. 2.24 .24. 1.13 .21.', 0], ['puik', .3, 2, '5-5- 6-5- 4-3- 4--- 3-4- 5-4- 3-2- 3--- 5-6- 7-a- 6-5- 4--- 3-4- 3-2- 1--- ----', 1, '10'], ['suling', .42, 2, 'a---7-6- 5---6--- 4-5-6-5- 5------- 6---7-a- 5---4--- 3-2-3-2- 1-------', 1, '01'], ['gong', .42, 1, 'A... E...', 0], ['kit', .66, 4, 'DTDT K.T. DTDT KKT.', 1], ['kit', .42, 4, 'tttt TtTt tttt TTTT', 2]] },
  padang: { kuat: 0.17, tempo: 120, dasar: 262, nada: LIMA, kit: 'rebana', bagian: [
    ['bonang', .5, 4, '1.32 1.32 3.54 3.54 2.43 2.43 1.32 1.21', 0], ['totobuang', .5, 2, '3.35 4.3. 5.a5 4... 3.34 5.4. 3.2. 3... 5.5a b.a. 5.45 3... 4.32 1.2. 1... ....', 1, '10'], ['suling', .44, 2, 'a---5-a- b---a--- 5-4-3-4- 5------- a-b-c-b- a---5--- 4-3-2-3- 1-------', 1, '01'], ['gong', .45, 1, 'A.D. A.D.', 0], ['kit', .6, 4, 'D.KT D.T. D.KT DKT.', 1], ['kit', .35, 4, 'C.C. C.CC C.C. CCC.', 2]] },
  pekanbaru: { kuat: 0.165, tempo: 134, dasar: 220, nada: MELAYU, kit: 'rebana', bagian: [
    ['gambus', .55, 4, '1.1. 5.5. 1.1. 6.5. 4.4. a.6. 5.5. 3.1.', 0], ['akordeon', .34, 2, 'a-7- 6-5- 4-5- 6--- 5-4- 3-4- 5--- ---- a-b- a-7- 6-5- 4--- 3-4- 3-2- 1--- ----', 1, '10'], ['suling', .4, 2, '5-6- a--- 7-6- 5--- 4-5- 6-4- 5--- ---- c-b- a--- b-a- 6--- 5-4- 2-3- 1--- ----', 1, '01'], ['gong', .45, 1, 'A.A. E.A.', 0], ['kit', .66, 4, 'D.D. T.DT D.D. TTDT', 1], ['kit', .42, 4, 'C.tt C.tt C.tt CtCt', 2]] },
  jambi: { kuat: 0.2, tempo: 98, dasar: 247, nada: PELOG, kit: 'gandrang', bagian: [
    ['bonang', .46, 2, '1.3. 5.3. 2.4. 5.4. 1.3. 5.a. 4.3. 2.1.', 0], ['suling', .44, 2, '5---a-5- 4---3--- 2-3-4-3- 3------- 5---a-b- a---5--- 4-3-2-3- 1-------', 1, '10'], ['gambus', .55, 2, 'a.5a b... 5.45 3... 4.54 3.2. 3... .... 5.a5 4.3. 4.32 3... 2.32 1.2. 1... ....', 1, '01'], ['kenong', .4, 1, '1... 4... 5... 1...', 0], ['gong', .5, 1, 'A... .... D... ....', 0], ['kit', .5, 4, 'D... K.T. D.D. K...', 1], ['kit', .3, 4, 't.t. t.tt t.t. T.tt', 2]] },
  lampung: { kuat: 0.17, tempo: 124, dasar: 262, nada: [0, 200, 400, 500, 700, 1100], kit: 'gandrang', bagian: [
    ['gambang', .58, 4, '1.35 .3.5 1.35 .4.3 2.35 .3.5 1.32 .1..', 0], ['gambang', .6, 2, '5.35 6.5. 3.23 5... 5.6a 6.5. 3.5. 3... a.6a b.a. 6.56 5... 3.53 2.3. 1... ....', 1, '10'], ['suling', .42, 2, '5---6-a- 6---5--- 3-5-3-2- 3------- a---b-a- 6---5--- 3-2-3-2- 1-------', 1, '01'], ['kenong', .4, 1, '1.5. 1.5.', 0], ['gong', .5, 1, 'A... E... ', 0], ['kit', .6, 4, 'D..K D.T. D..K DKT.', 1], ['kit', .4, 4, 'C.tt C.tt C.tt CCtt', 2]] },
  semarang: { kuat: 0.18, tempo: 116, dasar: 294, nada: LIMA, kit: 'jawa', bagian: [
    ['gambang', .56, 4, '1.a. 5.a. 4.5. 3.5. 2.4. 3.4. 5.3. 1.2.', 0], ['gesek', .32, 2, '5-a- b-a- 5-4- 5--- 3-4- 5-3- 2--- ---- 3-5- 4-3- 2-3- 5--- 4-3- 2-3- 1--- ----', 1, '10'], ['suling', .42, 2, 'a-b- a-5- 4--- 5--- a-5- 4-3- 4--- ---- c-b- a-b- 5-a- 4--- 5-3- 2-4- 1--- ----', 1, '01'], ['kenong', .4, 1, '..4. ..1.', 0], ['gong', .48, 1, 'A... D... ', 0], ['kit', .58, 4, 'D.KT .KD. D.KT K.TT', 1], ['kit', .34, 2, '.C.C .CCC', 2]] },
  banjarmasin: { kuat: 0.17, tempo: 114, dasar: 220, nada: [0, 200, 400, 500, 700, 900], kit: 'rebana', bagian: [
    ['kecapi', .6, 4, '1.53 5.31 1.53 6.53 2.64 6.42 1.53 5.31', 0], ['gambus', .55, 2, '5.65 3.5. a.6a 5... 4.54 3.2. 3... .... 5.6a b.a. 6.56 5... 4.34 2.3. 1... ....', 1, '10'], ['suling', .42, 2, 'a---b-a- 6---5--- 6-a-6-5- 5------- c---b-a- 6---a--- 5-4-3-2- 1-------', 1, '01'], ['gong', .45, 1, 'A... D... E... A...', 0], ['kit', .55, 4, 'D.t. TK.t D.D. TKT.', 1], ['kit', .35, 4, 'C..C .C.. C..C .CC.', 2]] },
  manado: { kuat: 0.17, tempo: 130, dasar: 262, nada: MAYOR, kit: 'tifa', bagian: [
    ['gambang', .55, 4, '1.35 a.53 1.35 a.53 4.6a c.a6 5.7b d.b7', 0], ['gambang', .62, 2, '3.35 6.5. 3... 1... 2.24 5.4. 2... .... 3.35 a.6. 5.65 3... 4.32 2.7. 1... ....', 1, '10'], ['suling', .42, 2, 'a---6-a- 5---3--- 4-5-6-4- 5------- c---b-a- 6---a--- 5-4-3-2- 1-------', 1, '01'], ['ukulele', .4, 2, '1.35 .5.3 4.6a .a.6', 0], ['gong', .4, 1, 'A... D... E... A...', 0], ['kit', .6, 4, 'D.K. D.KT D.K. DKTT', 1], ['kit', .35, 4, '..C. ..C. ..C. C.CC', 2]] }
};
for (const l of Object.values(LAGU)) l.bagian = l.bagian.map(([alat, keras, bagi, isi, lapis, giliran = '1']) => ({ alat, keras: keras * (lapis === 0 && !['gong', 'kenong'].includes(alat) ? .72 : 1), bagi, isi: isi.replace(/[\s|]/g, ''), lapis, giliran }));

const simpanan = new Map();
function potongan(audio, kunci, buat) {
  let b = simpanan.get(kunci); if (b) return b;
  const [lama, fungsi, laju = 1] = buat(), n = Math.ceil(lama * R); b = audio.createBuffer(1, n, R); const d = b.getChannelData(0); let s = 1; const acak = () => { s = (s * 16807) % 2147483647; return s / 1073741823 - 1; };
  for (let i = 0; i < n; i++) d[i] = fungsi(i / R, i, acak) * min(1, (n - i) / 200); b.laju = laju; simpanan.set(kunci, b); return b;
}
const HURUF = { A: -1, B: -1, C: -1, D: -1, E: -1, F: -1, G: -1 };
export function frekuensi(l, huruf) { const okt = huruf in HURUF ? -1 : huruf >= 'a' ? 1 : 0, n = okt < 0 ? huruf.charCodeAt(0) - 65 : okt ? huruf.charCodeAt(0) - 97 : +huruf - 1, s = l.nada[n % l.nada.length] + 1200 * (okt + floor(n / l.nada.length)); return l.dasar * 2 ** (s / 1200); }

// Pemain musik. bunyikan() dipanggil tiap bingkai dan menjadwalkan nada sedikit lebih awal.
export function pemutar(audio, ke) {
  let l = null, nama = '', mulai = 0, posisi = [], keras = [], kosong = true, siapkan = [];
  // Potongan suara untuk nada ke-p pada satu bagian lagu.
  const ambil = (b, p) => {
    const h = b.isi[p % b.isi.length]; if (b.alat === 'kit') return potongan(audio, l.kit + h, GENDANG[l.kit][h]);
    let n = 1; while (n < 16 && b.isi[(p + n) % b.isi.length] === '-') n++; const f = frekuensi(l, h), d = +(n * 60 / l.tempo / b.bagi * .94).toFixed(3); return potongan(audio, `${b.alat}${f.toFixed(1)}_${ALAT[b.alat].length > 1 ? d : ''}`, () => ALAT[b.alat](f, d));
  };
  return {
    get nama() { return nama; },
    ganti(id, waktu = audio.currentTime + .08) { if (id === nama || !LAGU[id]) return; keras.forEach(g => { g.gain.setTargetAtTime(0, audio.currentTime, .15); setTimeout(() => g.disconnect(), 1500); }); l = LAGU[id]; nama = id; mulai = waktu; posisi = l.bagian.map(() => 0); keras = [0, 1, 2].map(i => { const g = audio.createGain(); g.gain.value = i ? 0 : 1; g.connect(ke); return g; }); kosong = false; siapkan = l.bagian.flatMap(b => [...b.isi].map((h, p) => h === '.' || h === '-' ? null : [b, p]).filter(Boolean)); },
    // ramai: 0 tenang (hanya lapis dasar), 1 melaju, 2 ramai.
    lapis(ramai) { if (!kosong) keras.forEach((g, i) => g.gain.setTargetAtTime(i === 0 ? 1 : ramai >= i ? 1 : 0, audio.currentTime, .25)); },
    bunyikan(sampai) {
      if (!l) return; for (let n = simpanan.size; siapkan.length && simpanan.size === n;) ambil(...siapkan.shift()); // satu potongan baru per bingkai
      const ketuk = 60 / l.tempo, putaran = max(...l.bagian.map(b => b.isi.length / b.bagi));
      if (audio.currentTime - mulai > 0 && posisi.some((p, i) => mulai + p * ketuk / l.bagian[i].bagi < audio.currentTime - .5)) { const lewat = Math.ceil((audio.currentTime - mulai) / ketuk / 4) * 4; posisi = l.bagian.map(b => max(0, lewat * b.bagi)); }
      l.bagian.forEach((b, i) => {
        const langkah = ketuk / b.bagi;
        for (let w; (w = mulai + posisi[i] * langkah) < sampai; posisi[i]++) {
          const p = posisi[i], h = b.isi[p % b.isi.length], ulang = floor(p / b.bagi / putaran); if (h === '.' || h === '-' || b.giliran[ulang % b.giliran.length] !== '1') continue;
          const buf = ambil(b, p), tekan = p % b.bagi ? .82 : 1;
          const s = audio.createBufferSource(), g = audio.createGain(); s.buffer = buf; s.playbackRate.value = buf.laju; g.gain.value = b.keras * tekan * (l.kuat || .17) * (.9 + random() * .2); s.connect(g).connect(keras[b.lapis]); s.start(max(w, audio.currentTime)); s.onended = () => g.disconnect();
        }
      });
    }
  };
}
// Musik untuk satu halaman. maju(keadaan) dipanggil tiap bingkai.
export function buatMusik(id, keras = 1) {
  let p, j, mau = id;
  return { ganti(k) { mau = k; }, maju(ramai, volume = 1) { j = jalurMusik(volume * keras); if (!j) return; p ||= pemutar(j.audio, j.ke); if (p.nama !== mau) p.ganti(mau); p.lapis(ramai); p.bunyikan(j.audio.currentTime + 1.2); // cukup jauh supaya tetap mulus saat HP tersendat
 } };
}

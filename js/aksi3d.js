// Sebelas tempat aksi Arena Raksasa dan tantangannya. Yang dilompati, dilindas, atau dimasuki truk adalah jawabannya.
// Setiap tantangan ditulis sebagai naskah (generator) yang maju satu langkah tiap bingkai: pergi, menunggu pilihan anak, lalu beraksi.
// Yang meleset tetap berakhir dengan kejadian lucu, lalu dicoba lagi. Sesudah dua kali meleset, panah menunjuk jawabannya.
import * as THREE from 'three';
import { V, S, KATA, WORD, tenang, acak } from './arena3d.js';
import { nada, hembus, brak } from './suara3d.js';
import { GRAV } from './berat3d.js';
import { tekstur } from './panggung3d.js';
import { A, LOMPAT, keJalan, cariJalan, tanah, zMobil } from './ukuran-raksasa3d.js';
import { BATU, BUAH, KATA_UMUM } from './soal3d.js';
import { bendaPola, tingkatMisi, mukaTeks, mukaEmoji, CERAH } from './misi3d.js';
import { NADA } from './dunia-kanan3d.js';
import { HURUF_KATA, MUDAH } from './huruf-ban3d.js';
import { WARNA_MOBIL } from './remuk3d.js';
import * as LP from './logika-pola3d.js';

const { PI, sin, cos, abs, min, max, hypot, exp, sqrt, random, sign, atan2 } = Math, satu = a => a[Math.floor(random() * a.length)], antara = (a, b) => a + Math.floor(random() * (b - a + 1)), besar = s => s[0].toUpperCase() + s.slice(1);
const C = A.cincin, N = A.naga, M = A.mobil, H = A.hiu, K = A.cuci, L = A.lava, J = A.jungkat, B = A.boling, P = A.piano, F = A.huruf, tebal = e => `<b>${e}</b>`;
export const TEMPAT = {
  cincin: { ikon: '🔥', nama: ['lingkaran api', 'the fire rings'], judul: 'Lingkaran Pola' }, naga: { ikon: '🐉', nama: ['naga', 'the dragon'], judul: 'Naga Lapar' }, mobil: { ikon: '🚗', nama: ['deretan mobil', 'the row of cars'], judul: 'Lompat Mobil' },
  cuci: { ikon: '🧼', nama: ['cuci truk', 'the truck wash'], judul: 'Cuci Truk' }, hiu: { ikon: '🦈', nama: ['mulut hiu', 'the shark'], judul: 'Mulut Hiu' }, lava: { ikon: '🌋', nama: ['sungai lava', 'the lava river'], judul: 'Sungai Lava' },
  jungkat: { ikon: '⚖️', nama: ['jungkat-jungkit', 'the seesaw'], judul: 'Jungkat-jungkit' }, boling: { ikon: '🎳', nama: ['boling', 'the bowling lane'], judul: 'Boling Raksasa' }, piano: { ikon: '🎹', nama: ['jalan piano', 'the piano road'], judul: 'Jalan Piano' }, huruf: { ikon: '✏️', nama: ['lapangan huruf', 'the letter field'], judul: 'Tulis Huruf' },
  rute: { ikon: '🗺️', nama: ['Rute Pola', 'the Pattern Route'], judul: 'Rute Pola' }
};
export const WILAYAH = { tengah: { ikon: '🐉', nama: ['Wilayah Naga', 'Dragon Zone'], isi: ['cincin', 'naga', 'mobil'] }, kiri: { ikon: '🌋', nama: ['Wilayah Lava', 'Lava Zone'], isi: ['cuci', 'hiu', 'lava'] }, kanan: { ikon: '🎳', nama: ['Wilayah Boling', 'Bowling Zone'], isi: ['jungkat', 'boling', 'piano', 'huruf'] } };
// Bola yang bisa diketuk untuk tiap tempat: [tempat, nomor, x, y, z, jari-jari].
const KETUK = [...C.x.flatMap((x, i) => [['cincin', i, x, C.y, C.z, 1.9], ['cincin', i, x, C.y + 2.9, C.z, 1.2]]), ['naga', 0, N.x, 3.4, -9.5, 3.7], ['naga', 0, N.x, 9.1, -10, 2], ['mobil', 0, M.x, .8, -2.6, 2.3], ['mobil', 0, M.x, .8, -5.4, 2.2], ['cuci', 0, K.lumpur, 0, K.z, 2.2], ['cuci', 0, K.sabun, 1.8, K.z, 2.7], ['cuci', 0, K.air, 2, K.z, 2.4], ['hiu', 0, H.x, 3, -3.4, 3.4], ['lava', 0, L.x, .6, L.z, 2.6], ['lava', 0, -22, 4, -29, 4.6], ['jungkat', 0, J.x - 3, 1, J.z, 2.4], ['jungkat', 0, J.x + 3, 1, J.z, 2.4], ['boling', 0, B.x, 1, B.bola, 2], ['boling', 0, B.x, 1, -27.6, 2.8]];

// X: alat dari stadion. { D, Q, R, arena, efek, nos, mobil, layar, isi, putaran, kata, sebut, tombol, panah, api, beres, senang }
export function buatAksi(X) {
  const { D, Q, R, arena, efek } = X; let naskah = null, jawaban, T = null, gas = 3, isiLajur = 0, siapLompat = true, kotor = 0, sabun = 0, cincinLalu = null, saatCincin = null, sentuhan = null, buah = [];
  const st = { perintah: null, tahan: null, mundur: 0, pandang: null, macet: 0, catatan: { cincin: [], macet: [] } }, U = -PI / 2, NAIK = PI / 2; // NAIK menjauhi layar, U mendekati layar
  const lajuJalan = () => keJalan(Q.x, Q.z) < 1.8 ? 7.2 : 5.4;

  /* ---------- gerak dasar naskah ---------- */
  function* diam(s) { while (s > 0) s -= yield; }
  function* tunggu(f, maks = 8) { while (!f() && maks > 0) maks -= yield; }
  // Pergi ke satu titik lewat jalan yang lapang. Bila benar-benar terjepit, truk dijemput angin ke tujuannya.
  function* ke(x, z, v = 0, r = .9) {
    let jalan = cariJalan(Q.x, Q.z, x, z), i = 0, lama = 0, total = 0; for (;;) {
      const [px, pz] = jalan[i], akhir = i === jalan.length - 1, d = hypot(px - Q.x, pz - Q.z); if (d < (akhir ? r : 1.7)) { if (akhir) break; i++; lama = 0; continue; }
      st.perintah = [px - Q.x, pz - Q.z, v || lajuJalan(), false]; const dt = yield; lama += dt; total += dt; if (lama > 9) { jalan = cariJalan(Q.x, Q.z, x, z); i = 0; lama = 0; } if (total > 26) { st.macet++; st.catatan.macet.push([T?.jenis, +Q.x.toFixed(1), +Q.z.toFixed(1), x, z]); Q.taruh(x, z, Q.a); arena.sembur(V(x, 1, z), 20, ['#ffffff', '#bfe9ff'], .8); break; }
    } st.perintah = null;
  }
  // Lurus di sepanjang satu lajur sampai titik tertentu.
  function* lurus(s, c, tuju, v = 5) { const z = s === 'z', p = () => z ? Q.z : Q.x, d = sign(tuju - p()); let lama = 0; while ((tuju - p()) * d > .15 && lama < 12) { const w = c - (z ? Q.x : Q.z), u = d * 2.6; st.perintah = z ? [w, u, v, false] : [u, w, v, false]; lama += yield; } if (lama >= 12) { st.macet++; st.catatan.macet.push(['lurus', s, c, tuju, +Q.x.toFixed(1), +Q.z.toFixed(1)]); } st.perintah = null; }
  const bedaSudut = a => atan2(sin(a - Q.a), cos(a - Q.a));
  // Menghadap satu arah sambil bergeser pelan ke titik (x, z).
  function* hadap(a, x = Q.x, z = Q.z) { if (abs(bedaSudut(a)) > .8 && hypot(x - Q.x, z - Q.z) < 4) return yield* lompatPutar(x, z, a); let lama = 0; while (abs(bedaSudut(a)) > .07 && lama < 4) { st.perintah = [cos(a) * 2.6 + (x - Q.x), -sin(a) * 2.6 + (z - Q.z), 1.3, false]; lama += yield; } st.perintah = null; }
  function* mundur(f, v = 3.2, maks = 4) { st.mundur = v; while (!f() && maks > 0) maks -= yield; st.mundur = 0; }
  const deru = (k = .5) => { X.api(k); X.nos.letup(); Q.badan.vp += .6; hembus(300, .3, .3, 900); };

  /* ---------- menunggu jawaban ---------- */
  // o: { pilihan: [{ v, html, nama, kelas, di: [x, y, z, r] }], benar: nilai atau fungsi, pandang }
  const nilaiBenar = o => typeof o.benar === 'function' ? o.benar() : o.benar;
  function tandai() { const o = T?.tunggu; if (!o) return; const i = o.pilihan.findIndex(p => p.v === nilaiBenar(o)), p = o.pilihan[i]; document.querySelectorAll('#jawab .petunjuk').forEach(e => e.classList.remove('petunjuk')); document.getElementById('jawab').children[i]?.classList.add('petunjuk'); X.panah(p?.di || o.tunjuk || null); X.putaran(); }
  function* pilih(o) {
    // Tiga kali meleset berturut-turut: pilihan yang keliru meredup dan tidak bisa ditekan lagi.
    T.tunggu = o; T.diam = 0; jawaban = undefined; st.pandang = o.pandang || st.pandang; T.bantu = !o.tetap && T.lalai > 2 && o.pilihan.every(p => !p.kelas); if (!o.tetap) X.tombol(o.pilihan.map(p => [p.html, p.nama, () => jawab(p.v), p.kelas ?? 'jawaban' + (T.bantu && p.v !== nilaiBenar(o) ? ' redup' : '')])); arena.kunciTombol(false); if (T.lalai > 1) tandai();
    while (jawaban === undefined) yield; T.tunggu = null; X.panah(null); if (!o.tetap) arena.kunciTombol(true); return jawaban;
  }
  function jawab(v) { if (!T?.tunggu || jawaban !== undefined || !T.tunggu.pilihan.some(p => p.v === v)) return false; if (T.bantu && v !== nilaiBenar(T.tunggu)) { nada(220, .06); return false; } jawaban = v; nada(440, .08); return true; }
  const bagus = (i = -1) => { T.lalai = 0; if (i >= 0) X.isi(i); nada([523, 587, 659, 784, 880][min(4, T.naik++)], .3); X.senang(.25); }, gagal = kata => { T.meleset++; T.lalai++; nada(170, .13); nada(118, .24, .09); if (kata) X.kata(kata); };

  /* ---------- lompatan ---------- */
  // Dibantu supaya selalu lewat tengah dan tidak pernah terbalik. Mendaratnya tetap dihitung pegas.
  function lompatKe(x, z, a) { const y1 = tanah(x, z), vy = sqrt(2 * GRAV * a), t = (vy + sqrt(max(0, vy * vy + 2 * GRAV * (Q.y - y1)))) / GRAV; Q.vx = (x - Q.x) / t; Q.vz = (z - Q.z) / t; Q.lompat(vy, Q.a); const c = cos(Q.a) * .5, s = -sin(Q.a) * .5; Q.vMiring = ((tanah(x + c, z + s) - tanah(x - c, z - s)) * .8 - Q.miring) / t; X.api(1); X.nos.letup(); hembus(700, .5, .25, 2200); nada(200, .14); nada(320, .2, .08); }
  function cekLompat() {
    if (Q.terbang) return; const hx = cos(Q.a), hz = -sin(Q.a); for (const o of LOMPAT) {
      const z = o.s === 'z', p = z ? Q.z : Q.x, q = z ? Q.x : Q.z, s = (p - o.bibir) * o.arah; if (abs(q - o.c) > 1 || s < -.5 || s > .4 || (z ? hz : hx) * o.arah < .8 || Q.v < .8) continue; if (!siapLompat) return; siapLompat = false;
      if (o.n === 'mobil') lompatKe(o.c, gas < isiLajur ? zMobil(gas) - .9 : zMobil(max(1, gas) - 1) - 2.3, 1 + gas * .13); else lompatKe(z ? o.c : o.tuju, z ? o.tuju : o.c, o.a); if (o.n === 'lava') D.lava.letus(); if (o.n === 'cincin') saatCincin?.(o.i); return;
    } siapLompat = true;
  }
  const isiMobil = (n, dari = 6) => { R.kosongkan(o => o.lajur); isiLajur = n; for (let i = 0; i < n; i++) { const o = R.tambah('mobil', M.x, zMobil(i), { s: 1, w: WARNA_MOBIL[i % 6], putar: i % 2 ? PI : 0, dari, tunda: i * .1 }); if (o) o.lajur = 1; } };

  /* ---------- melewati tiap tempat, dipakai Main Bebas, Rute Pola, dan akhir tantangan ---------- */
  // Truk yang datang karena dikemudikan jari sudah lurus di jalurnya, jadi ia langsung meluncur tanpa kembali ke titik awal.
  const sudahLurus = (s, c, dari, sampai, a, l = 1.6) => { const p = s === 'z' ? Q.z : Q.x, q = s === 'z' ? Q.x : Q.z; return abs(q - c) < l && p > min(dari, sampai) && p < max(dari, sampai) && abs(bedaSudut(a)) < .95; };
  const LEWAT = {
    *cincin(i = 1) { const x = C.x[i], depan = Q.z > C.z; if (sudahLurus('z', x, depan ? 3 : -23.6, depan ? -3.6 : -19.2, depan ? NAIK : U)) ; else if (depan) yield* ke(x, 2, 0, 1.2); else { yield* ke(x, -22.7, 4.4, .9); yield* hadap(U, x, -22); } yield* lurus('z', x, depan ? -19.9 : -2.6, 5); },
    *naga() { if (!sudahLurus('z', N.x, 2.8, -5.4, NAIK)) yield* ke(N.x, 1.6, 0, 1.2); yield* lurus('z', N.x, -20, 3.8); },
    *mobil(n) { if (!isiLajur || R.semua.some(o => o.lajur && o.gepeng > .2)) isiMobil(4); if (n >= 0) gas = n; else gas = isiLajur; if (!sudahLurus('z', M.x, 8.4, 3.4, NAIK)) { yield* ke(M.x, 8, 0, 1.1); yield* hadap(NAIK, M.x, 7); } deru(.8); yield* lurus('z', M.x, -12.8, 5.6); },
    *stasiun(n) { const x = K[n], timur = Q.x > x, d = { lumpur: 3, sabun: 2.9, air: 2.3 }[n], z = K.z; yield* ke(x + (timur ? d : -d), z, n === 'lumpur' ? 0 : 4, .8); yield* hadap(timur ? PI : 0, Q.x, z); yield* lurus('x', z, x + (timur ? -d : d) * .92, n === 'sabun' ? 2.2 : 2.8); },
    *cuci() { for (const n of ['lumpur', 'sabun', 'air']) yield* LEWAT.stasiun(n); },
    *hiu() { if (!sudahLurus('z', H.x, 5.2, .6, NAIK)) { yield* ke(H.x, 4.2, 0, 1); yield* hadap(NAIK, H.x, 3.4); } D.hiu.buka = 1; yield* lurus('z', H.x, -13, 4.8); D.hiu.buka = 0; D.hiu.gigit(); yield* diam(.8); D.hiu.buka = 1; },
    *lava() { const timur = Q.x > L.x; if (!sudahLurus('x', L.z, timur ? -10.6 : -32, timur ? -14.6 : -28.8, timur ? PI : 0)) { yield* ke(timur ? -11.8 : -31, L.z, 0, .9); yield* hadap(timur ? PI : 0, Q.x, L.z); } D.lava.panas(.8); deru(.8); yield* diam(.5); yield* lurus('x', L.z, timur ? -28.8 : -15, 5); D.lava.panas(0); },
    *naikJungkat() { const j = D.jungkat; j.kotak(0); yield* ke(J.x + J.L + 4, J.z, 0, .9); yield* hadap(PI, J.x + J.L + 3, J.z); yield* lurus('x', J.z, j.ujung + .35, 2.2); st.tahan = [j.ujung, J.z]; },
    *turunJungkat() { D.jungkat.kotak(0); yield* diam(.7); st.tahan = null; yield* lurus('x', J.z, J.x - J.L - 2.2, 3); },
    *jungkat() { D.jungkat.timbang(3); yield* LEWAT.naikJungkat(); for (const n of [1, 2, 3]) { yield* diam(.7); D.jungkat.kotak(n); } yield* diam(1.6); yield* LEWAT.turunJungkat(); },
    *siapBoling() { if (sudahLurus('z', B.x, -12, -16.4, NAIK, .5)) return; yield* ke(B.x, -13.4, 0, 1); yield* hadap(NAIK, B.x, -14.2); },
    *gelinding(geser) { yield* lurus('z', B.x + geser, -19.2, 7); yield* tunggu(() => D.boling.tenang() && D.boling.digulirkan(), 6); },
    *keluarBoling() { yield* mundur(() => Q.z > -14.6); },
    *boling() { if (D.boling.jatuh()) D.boling.siap(); yield* LEWAT.siapBoling(); yield* LEWAT.gelinding(satu([0, 0, .4, -.4])); yield* LEWAT.keluarBoling(); },
    *piano() { if (!sudahLurus('z', P.x, 6.8, 3, NAIK)) { yield* ke(P.x, 5.4, 0, 1); yield* hadap(NAIK, P.x, 4.8); } const k = [1, 0, 1, 2, 1, 1]; for (let i = 0; i < P.baris; i++) yield* keTuts(P.x + (k[i] - 1) * P.kolom, D.piano.z(i)); yield* lurus('z', Q.x, -13.8, 3.6); },
    *huruf() { D.huruf.siap(); yield* ke(F.x - 4.4, F.z - 3, 0, .8); D.huruf.tulis = true; for (const [x, z] of [[3, -3], [3.6, 0], [-3, .4], [-3.4, 3.2], [4, 3.4]]) yield* melaju(F.x + x, F.z + z, 3.4, .8); }
  };
  function* melaju(x, z, v, r = .6) { let lama = 0; while (hypot(x - Q.x, z - Q.z) > r && lama < 5) { st.perintah = [x - Q.x, z - Q.z, v, false]; lama += yield; } st.perintah = null; }
  // Lompatan kecil di tempat untuk menghadap arah baru, sesudah mengerem.
  function* lompatPutar(x, z, a) { st.perintah = null; for (let rem = 0; abs(Q.v) > .9 && rem < .7;) rem += yield; Q.v = Q.gas = Q.belok = 0; const lama = Q.lompat(2.5 + min(2, hypot(x - Q.x, z - Q.z) * .5), a); Q.vx = (x - Q.x) / lama; Q.vz = (z - Q.z) / lama; nada(392, .2); yield* tunggu(() => !Q.terbang, lama + .5); Q.a = a; Q.va = Q.v = Q.vx = Q.vz = 0; }
  const keTuts = (x, z) => melaju(x, z, 2.7, .62);

  /* ---------- pandangan saat menunggu: [x, y, z, arah x, arah y, lebar, lebar tegak, tinggi] ---------- */
  const VP = { cincin: [3.7, 2.4, -6.7, -.12, .58, 17.6, 13.4, 17.8], naga: [-7.4, 2, .4, .04, .74, 18, 13, 17.5], mobil: [M.x - .6, .6, .5, -1.16, .74, 13, 12, 13.4], cuci: [-20.6, 1.4, K.z - .4, .1, .5, 20, 15.4, 9.4], hiu: [H.x + .4, 2.6, -1, .3, .5, 14, 10, 12], lava: [L.x + 1.4, 3.2, L.z - 2.4, .1, .4, 24, 19, 14], jungkat: [J.x + .6, 1.6, J.z, .12, .44, 15, 13, 9], boling: [B.x, .8, -21, .24, .66, 13, 10, 12.5], pin: [B.x, .6, -26.2, .18, .74, 9, 8, 9], piano: [P.x, .2, -2, .08, .85, 12, 9.4, 12], huruf: [F.x, .2, F.z - .2, 0, 1.25, 15.4, 13.4, 13] };

  /* ---------- tantangan ---------- */
  const TANTANGAN = {
    // Lanjutkan pola dengan melompati lingkaran bergambar. Papannya juga bisa berisi suku kata atau perintah bahasa Inggris.
    *cincin(t) {
      R.kosongkan(o => !o.lajur && !o.item && o.p.x > -2.4 && o.p.x < 9.8 && o.p.z > -4.4 && o.p.z < 4.6);
      const r = random(), n = t > 1 ? 3 : 2; let muka, perlu, awal, ubin, satuan, kata, lagi, akhir, bilang;
      if (t && r < .3) {
        const [e, suku, en] = satu(KATA_UMUM), s = suku.split(' '), lain = satu([...new Set(KATA_UMUM.flatMap(k => k[1].split(' ')))].filter(x => !s.includes(x))), isi = acak([...new Set([...s, lain, 'ka', 'mi'])].slice(0, 3)); muka = isi.map((x, i) => ({ gambar: mukaTeks(x, CERAH[i]), ubin: tebal(x), nama: x })); perlu = s.map(x => isi.indexOf(x)); awal = 1; ubin = [{ html: tebal(e), tanda: 1 }, ...s.map(x => ({ html: tebal(x), kosong: true, bayang: t < 2 }))]; kata = [`Susun kata ${s.join('')}! Lompati suku katanya berurutan.`, `Build the word for ${en}!`, { dua: true }]; bilang = i => [s[i], '']; akhir = [`${s.join('-')}. ${s.join('')}!`, `${en}!`];
      } else if (r > .7) {
        const b = acak(BATU).slice(0, 3), p = bendaPola('batu'); muka = b.map(x => p.find(q => q.en === x[4])); perlu = acak([0, 1, 2]).slice(0, 2); awal = 0; ubin = perlu.flatMap(i => [{ html: `<b class="kata">${b[i][4]}</b>`, tanda: 1 }, { html: muka[i].ubin, kosong: true }]); kata = [`Jump through the ${b[perlu[0]][4]} ring!`, `Lompati lingkaran ${b[perlu[0]][0]}!`, { inggris: 1 }]; lagi = i => [`Now jump through the ${b[perlu[i]][4]} ring!`, `Sekarang lingkaran ${b[perlu[i]][0]}!`, { inggris: 1 }]; bilang = i => ['', b[perlu[i]][4]]; akhir = ['Bagus!', 'Well done!'];
      } else {
        const bentuk = satu(LP.BENTUK[t]), p = bentuk.length; awal = p === 2 ? 4 : 6; satuan = p; muka = bendaPola(t > 1 && random() < .5 ? 'buah' : 'batu').slice(0, 3); const urut = LP.deret(bentuk, awal + n); perlu = urut.slice(awal); ubin = urut.map((x, i) => ({ html: muka[x].ubin, kosong: i >= awal })); kata = ['Lanjutkan polanya! Lompati lingkaran berikutnya!', 'Continue the pattern! Jump the next ring!']; bilang = i => [muka[perlu[i]].nama, muka[perlu[i]].en]; akhir = LP.aturan(bentuk, i => muka[i].nama, i => muka[i].en);
      }
      const letak = acak([0, 1, 2]), lubang = i => r > .7 && !satuan && awal === 0 ? i * 2 + 1 : awal + i; D.cincin.forEach((c, i) => { c.sabun = 0; c.gambar(muka[letak[i]].gambar); }); X.layar(ubin, satuan); yield* ke(C.x[1], 3, 0, 1.5); yield* hadap(NAIK, C.x[1], 2.4); X.kata(kata);
      for (let i = 0; i < perlu.length;) {
        const v = yield* pilih({ pilihan: [0, 1, 2].map(k => ({ v: k, html: muka[letak[k]].ubin, nama: muka[letak[k]].nama, di: [C.x[k], C.y + 2.9, C.z, 1.3] })), benar: () => letak.indexOf(perlu[i]), pandang: VP.cincin }), tepat = letak[v] === perlu[i]; saatCincin = k => { if (!tepat && k === v) { D.cincin[k].sabun = 1; nada(700, .3); nada(900, .3, .1); } }; if (tepat && r <= .7) { const [a, b] = bilang(i); X.sebut(a || b, b || a); }
        yield* LEWAT.cincin(v); saatCincin = null; if (tepat) { bagus(lubang(i)); i++; if (i < perlu.length && lagi) X.kata(lagi(i)); } else { gagal(['Blup! Apinya jadi gelembung! Coba lingkaran lain!', 'Blub! Bubbles! Try another ring!']); yield* diam(.9); D.cincin[v].sabun = 0; }
      } return akhir;
    },
    // Naga minta makan: ambil buah yang melanjutkan polanya, antar ke mulutnya.
    *naga(t) {
      const inggris = random() < .35, bentuk = satu(LP.BENTUK[t]), p = bentuk.length, awal = inggris ? 0 : p === 2 ? 4 : 6, B3 = acak(BUAH).slice(0, 3).map(([e, nama, en], i) => ({ e, nama, en, gambar: mukaEmoji(e, CERAH[i]), serpih: [CERAH[i], '#fffaf0'] })), urut = inggris ? acak([0, 1, 2]).slice(0, 2) : LP.deret(bentuk, awal + 2), perlu = urut.slice(awal), artikel = b => b.en === 'grapes' ? 'some grapes' : /^[aeiou]/.test(b.en) ? 'an ' + b.en : 'a ' + b.en;
      const minta = i => { D.naga.bicara(inggris ? `I want ${artikel(B3[perlu[i]])}!` : [...urut.slice(max(0, awal + i - 4), awal + i).map(x => B3[x].e), '❓'].join('')); return inggris ? [`I want ${artikel(B3[perlu[i]])}!`, `Naga mau ${B3[perlu[i]].nama}!`, { inggris: 1 }] : i ? ['Naga masih lapar! Buah berikutnya apa?', 'Still hungry! Which fruit is next?'] : [`Naga lapar! Setelah ${B3[urut[awal - 1]].nama}, buah apa?`, `The dragon is hungry! What comes after ${B3[urut[awal - 1]].en}?`]; };
      R.kosongkan(o => o.p.x < -1.5 && o.p.z < 12); const tempat = acak([[-4.4, 2.4], [-4.8, 7.4], [-10.4, 8]]); B3.forEach((b, i) => R.muka(i + 1, b.gambar)); buah = B3.map((b, i) => ({ i, x: tempat[i][0], z: tempat[i][1], kotak: null })); const taruh = (o, dari) => { o.kotak = R.menara(o.x, o.z, 1, { slot: o.i + 1, s: 1.3, item: o, dari, tunda: o.i * .1, lurus: 1, warna: B3[o.i].serpih })[0]; }; buah.forEach(o => taruh(o, 9));
      X.layar(inggris ? perlu.flatMap(x => [{ html: `<b class="kata">${B3[x].en}</b>`, tanda: 1 }, { html: tebal(B3[x].e), kosong: true }]) : urut.map((x, i) => ({ html: tebal(B3[x].e), kosong: i >= awal })), inggris ? 0 : p); yield* ke(-7.4, 4.6, 0, 1.2); X.kata(minta(0));
      for (let i = 0; i < perlu.length;) {
        const v = yield* pilih({ pilihan: buah.map(o => ({ v: o.i, html: tebal(B3[o.i].e), nama: B3[o.i].nama, di: [o.x, 1.5, o.z, 1.4] })), benar: () => perlu[i], pandang: VP.naga }), o = buah[v], tepat = v === perlu[i], b = B3[v]; if (!inggris || tepat) X.sebut(b.nama, b.en);
        yield* ke(o.x, o.z, 4.6, 1.5); if (o.kotak) R.buang(o.kotak); o.kotak = null; muatan.angkut(b.gambar, o); nada(587, .2); nada(784, .3, .1); yield* ke(N.x, 1.4, 0, 1.2); yield* lurus('z', N.x, -8.8, 3.4);
        if (tepat) { muatan.telan(); D.naga.nyam(); D.naga.bicara('😋'); bagus(inggris ? i * 2 + 1 : awal + i); i++; yield* diam(.5); if (i < perlu.length) { yield* mundur(() => Q.z > 1); X.kata(minta(i)); } }
        else { D.naga.geleng(); Q.v = -3; gagal(['Fuuuh! Naga mau buah lain!', 'Pfff! The dragon wants another fruit!']); muatan.lempar(o.x, o.z); yield* mundur(() => Q.z > .6, 4.6); yield* tunggu(() => !muatan.terbang, 3); taruh(o, 0); minta(i); }
      } buah.forEach(o => { if (o.kotak) { o.kotak.item = null; o.kotak = null; } }); yield* lurus('z', N.x, -20, 3.6); D.naga.bicara(null); return inggris ? ['Naganya kenyang!', 'The dragon is full! Yummy!'] : LP.aturan(bentuk, x => B3[x].nama, x => B3[x].en);
    },
    // Satu gas untuk satu mobil. Kurang satu, truk mendarat di mobil terakhir. Lalu mobilnya bertambah atau berkurang.
    *mobil(t) {
      let n = [antara(2, 3), antara(3, 4), antara(2, 4), antara(4, 5)][t]; const ubah = [1, 1, 2, -1][t], jejer = (k, coret = 0) => `<b class="kawanan">${Array.from({ length: k }, (_, i) => `<i${i >= k - coret ? ' class="coret"' : ''}>🚗</i>`).join('')}</b>`; let kata, akhir;
      for (let r = 0; r < 2; r++) {
        const lama = n; if (!r) R.kosongkan(o => !o.lajur && !o.item && o.p.x > 9.4 && o.p.x < 19 && o.p.z < 8 && o.p.z > -14); if (r) { n += ubah; kata = ubah > 0 ? [`Tambah ${KATA[ubah]} mobil! Sekarang berapa gas?`, `${besar(WORD[ubah])} more ${ubah > 1 ? 'cars' : 'car'}! How many now?`] : ['Satu mobil diambil! Sekarang berapa gas?', 'One car is gone! How many now?']; akhir = ubah > 0 ? [`${besar(KATA[lama])} tambah ${KATA[ubah]} sama dengan ${KATA[n]}!`, `${besar(WORD[lama])} plus ${WORD[ubah]} is ${WORD[n]}!`] : [`${besar(KATA[lama])} dikurangi satu, sisa ${KATA[n]}!`, `${besar(WORD[lama])} minus one is ${WORD[n]}!`]; } else kata = ['Berapa mobilnya? Tekan gas satu kali untuk setiap mobil!', 'How many cars? One gas for each car!'];
        const hitungan = r && t > 0; for (let lompat = false; !lompat;) {
          isiMobil(n); X.layar(hitungan ? [...(ubah > 0 ? [{ html: jejer(lama) }, { html: '<b>+</b>', tanda: 1 }, { html: jejer(ubah) }] : [{ html: jejer(lama, 1) }]), { html: '<b>=</b>', tanda: 1 }, { html: tebal(n), kosong: true }] : Array.from({ length: n }, () => ({ html: tebal('⛽'), kosong: true, bayang: true }))); if (hypot(Q.x - M.x, Q.z - 6) > 1.4 || abs(bedaSudut(NAIK)) > .2) { yield* ke(M.x, 6.8, 0, 1); yield* hadap(NAIK, M.x, 5.8); } X.kata(kata); gas = 0;
          for (;;) { const v = yield* pilih({ pilihan: [{ v: 'gas', html: `⛽ Gas!${gas ? ` <b>${gas}</b>` : ''}`, nama: 'Gas', kelas: 'gas pendek' }, { v: 'jalan', html: '🏁 Lompat!', nama: 'Lompat', kelas: 'utama' + (gas ? '' : ' redup') }], benar: () => gas < n ? 'gas' : 'jalan', pandang: VP.mobil }); if (v === 'gas') { if (gas < 9) gas++; deru(.5); arena.goncang(.08); nada(262 * 2 ** (gas / 7), .25); arena.angka(gas); X.sebut(KATA[gas], WORD[gas]); if (!hitungan && gas <= n) X.isi(gas - 1); yield* diam(.18); if (gas === n && T.meleset > 2) { yield* diam(.6); break; } } else if (T.meleset > 2) { arena.kunciTombol(true); X.kata(['Kita hitung bersama!', 'Let us count together!']); yield* diam(1.5); for (gas = 0; gas < n;) { gas++; deru(.5); nada(262 * 2 ** (gas / 7), .25); arena.angka(gas); X.sebut(KATA[gas], WORD[gas]); if (!hitungan) X.isi(gas - 1); yield* diam(.7); } break; } else if (gas) break; else X.kata(['Isi gas dulu!', 'Add some gas first!']); }
          deru(1); yield* lurus('z', M.x, -12.9, 5.6); if (gas === n) { lompat = true; bagus(hitungan ? (ubah > 0 ? 4 : 2) : -1); X.kata([`${besar(KATA[n])} mobil terlewati!`, `${besar(WORD[n])} cars! You did it!`]); yield* diam(.6); } else gagal(gas < n ? [`Kurang! Mobil nomor ${KATA[gas + 1]} remuk! Hitung lagi!`, 'Not enough! Crunch! Count again!'] : ['Wah, kejauhan! Hitung mobilnya lagi!', 'Too far! Count the cars again!']);
        }
      } return akhir;
    },
    // Lumpur, sabun, air: susun urutannya, lalu truk menjalaninya. Tingkat akhir: ikuti urutan yang diucapkan.
    *cuci(t) {
      const D3 = { lumpur: ['🟤', 'lumpur', 'mud'], sabun: ['🧼', 'sabun', 'soap'], air: ['💦', 'air', 'water'] }, dengar = t > 1, benar = dengar ? satu([['air', 'lumpur', 'sabun'], ['sabun', 'air', 'lumpur'], ['lumpur', 'air', 'sabun'], ['lumpur', 'sabun', 'air']]) : ['lumpur', 'sabun', 'air'], nm = i => D3[benar[i]], lay = () => X.layar([...benar.map(n => ({ html: tebal(D3[n][0]), kosong: true })), ...(dengar ? [] : [{ html: tebal('✨'), tanda: 1 }])]); let urutan = [];
      const kata = dengar ? [`Dengarkan! Pertama ${nm(0)[1]}, lalu ${nm(1)[1]}, terakhir ${nm(2)[1]}!`, `Listen! First ${nm(0)[2]}, then ${nm(1)[2]}, last ${nm(2)[2]}!`] : ['Truk mau main lumpur, lalu mandi sampai bersih. Apa dulu?', 'Play in the mud, then get clean. What comes first?']; kotor = sabun = 0; yield* ke(-12.4, K.z, 0, 1); lay(); X.kata(kata);
      for (;;) {
        urutan = []; while (urutan.length < 3) { const v = yield* pilih({ pilihan: acak(Object.keys(D3)).filter(n => !urutan.includes(n)).map(n => ({ v: n, html: `<b class="besar">${D3[n][0]}</b>`, nama: D3[n][1], di: [K[n], 2, K.z, 2.2] })), benar: () => benar.find(n => !urutan.includes(n)), pandang: VP.cuci }); urutan.push(v); X.sebut(...D3[v].slice(1)); X.isi(urutan.length - 1, tebal(D3[v][0])); nada(392 + urutan.length * 90, .25); yield* diam(.15); }
        const tepat = urutan.every((n, i) => n === benar[i]); kotor = sabun = 0; for (const n of urutan) { X.kata([besar(D3[n][1]) + '!', besar(D3[n][2]) + '!']); yield* LEWAT.stasiun(n); } yield* ke(-29.4, K.z - 3.4, 3.4, 1.4);
        if (tepat) { bagus(); break; } gagal(dengar ? ['Hihi, truknya jadi lucu! Dengarkan lagi urutannya!', 'Haha! Listen to the order again!'] : sabun > .3 ? ['Hihi, truknya masih berbusa! Apa yang terakhir?', 'Still bubbly! What should be last?'] : kotor > .3 ? ['Hihi, truknya masih berlumpur! Apa dulu, ya?', 'Still muddy! What comes first?'] : ['Hihi, urutannya tertukar! Coba lagi!', 'Mixed up! Try again!']); T.lalai++; yield* diam(1.6); yield* ke(-12.4, K.z, 0, 1.2); lay(); X.kata(kata);
      } return dengar ? [`Pertama ${nm(0)[1]}, lalu ${nm(1)[1]}, terakhir ${nm(2)[1]}!`, `First ${nm(0)[2]}, then ${nm(1)[2]}, last ${nm(2)[2]}!`] : ['Lumpur, sabun, lalu air. Truknya bersih!', 'Mud, soap, then water. All clean!'];
    },
    // Irama mulut hiu: tebak lanjutannya, lalu tekan gas supaya truk sampai saat mulutnya membuka.
    *hiu(t) {
      const bentuk = t ? satu(['AAB', 'ABB']) : 'AB', p = bentuk.length, awal = p * 2, lubang = t > 1 ? 3 : 2, urut = LP.deret(bentuk, awal + lubang), GB = [tebal('😮'), tebal('😬')], NM = [['Buka', 'Open'], ['Tutup', 'Closed']], gerak = m => { D.hiu.buka = m ? 0 : 1; if (m) D.hiu.gigit(); else nada(440, .15); }, ketukan = t > 1 ? .95 : 1.15; X.layar(urut.map((x, i) => ({ html: GB[x], kosong: i >= awal })), p); D.hiu.buka = 1; yield* ke(H.x, 4.4, 0, 1); yield* hadap(NAIK, H.x, 3.6); st.pandang = VP.hiu; X.kata(['Lihat iramanya! Berikutnya apa?', 'Watch the rhythm! What is next?']);
      const contoh = function* () { for (let i = 0; i < awal; i++) { gerak(urut[i]); X.nyala(i); if (urut[i] === 0 && urut[i + 1] === 0) { yield* diam(.6); D.hiu.buka = .5; yield* diam(.16); } else yield* diam(.76); } X.nyala(-1); }; yield* contoh();
      for (let i = 0; i < lubang;) { const v = yield* pilih({ pilihan: [0, 1].map(k => ({ v: k, html: `<b class="besar">${k ? '😬' : '😮'}</b><span>${NM[k][0]}<small>${NM[k][1]}</small></span>`, nama: NM[k][0] })), benar: () => urut[awal + i], pandang: VP.hiu }); gerak(v); X.sebut(...NM[v]); if (v === urut[awal + i]) { bagus(awal + i); i++; yield* diam(.5); } else { yield* diam(.3); D.hiu.semprot(); Q.v = -2.2; gagal(['Byur! Coba lihat iramanya lagi!', 'Splash! Look at the rhythm again!']); yield* mundur(() => false, 1.4, .5); yield* diam(.8); yield* ke(H.x, 3.6, 2, .5); yield* contoh(); } }
      // Sekarang gas: mulut terus berirama, truk perlu satu ketukan untuk sampai.
      X.kata(['Sekarang gas! Masuk saat mulutnya buka!', 'Now go! Drive in when the mouth is open!']); let ke2 = 0, jam = 0; const buka = () => urut[ke2 % p] === 0, nanti = () => urut[(ke2 + (jam > ketukan * .45 ? 1 : 0)) % p] === 0, o = { pilihan: [{ v: 'gas', html: '🏎️ Gas!', nama: 'Gas', kelas: 'gas' }], benar: 'gas', pandang: VP.hiu, kini: nanti }; gerak(urut[0]);
      for (;;) {
        T.tunggu = o; T.diam = 0; jawaban = undefined; X.tombol(o.pilihan.map(q => [q.html, q.nama, () => jawab(q.v), q.kelas])); while (jawaban === undefined) { jam += yield; if (jam > ketukan * (urut[ke2 % p] ? .85 : 1.25)) { jam = 0; ke2++; gerak(urut[ke2 % p]); } X.nyala(ke2 % p); if (T.lalai > 1) document.querySelector('#jawab .gas')?.classList.toggle('petunjuk', nanti()); } T.tunggu = null; X.nyala(-1); arena.kunciTombol(true); deru(.7);
        if (nanti()) { if (!buka()) yield* diam(.25); D.hiu.buka = 1; yield* lurus('z', H.x, -13, 5); D.hiu.buka = 0; D.hiu.gigit(); bagus(); yield* diam(.7); D.hiu.buka = 1; break; }
        yield* lurus('z', H.x, 1.9, 4); D.hiu.buka = 0; D.hiu.gigit(); yield* diam(.2); D.hiu.semprot(); Q.v = -3; gagal(['Byur! Mulutnya keburu tutup. Coba lagi!', 'Splash! The mouth closed. Try again!']); yield* mundur(() => Q.z > 3.4, 2.6); yield* diam(.6); ke2 = 0; jam = 0; gerak(urut[0]);
      } return LP.aturan(bentuk, x => NM[x][0].toLowerCase(), x => NM[x][1].toLowerCase());
    },
    // Hitung mundur sampai gunungnya meletus, lalu lompat.
    *lava(t) {
      const urut = [[5, 4, 3, 2, 1], [10, 9, 8, 7, 6], [10, 8, 6, 4, 2], [50, 40, 30, 20, 10]][t], id = n => n > 10 ? KATA[n / 10] + ' puluh' : KATA[n], en = n => ({ 50: 'fifty', 40: 'forty', 30: 'thirty', 20: 'twenty' })[n] || WORD[n], timur = Q.x > L.x, kata = t < 1 ? ['Gunung mau meletus! Hitung mundur dari lima!', 'The volcano is waking up! Count down from five!'] : t < 2 ? ['Hitung mundur dari sepuluh!', 'Count down from ten!'] : t < 3 ? ['Hitung mundur, lompat dua-dua! Mulai sepuluh!', 'Count down by twos! Start at ten!'] : ['Hitung mundur, lompat sepuluh! Mulai lima puluh!', 'Count down by tens! Start at fifty!'];
      X.layar(urut.map(n => ({ html: tebal(n), kosong: true }))); yield* ke(timur ? -11.8 : -31, L.z, 0, .9); yield* hadap(timur ? PI : 0, Q.x, L.z); X.kata(kata); const papan = acak(urut), o = { pilihan: papan.map(n => ({ v: n, html: `<b class="besar">${n}</b>`, nama: id(n) })), pandang: VP.lava };
      for (let i = 0; i < urut.length;) { const v = yield* pilih({ ...o, benar: urut[i], tetap: i || T.meleset }), e = document.getElementById('jawab').children[papan.indexOf(v)]; if (v === urut[i]) { document.querySelectorAll('#jawab .petunjuk').forEach(x => x.classList.remove('petunjuk')); e.disabled = true; e.classList.add('redup'); bagus(i); i++; X.sebut(id(v), en(v)); arena.angka(v); deru(.35); D.lava.panas(i / urut.length); arena.goncang(.12 + i * .07); hembus(90 + i * 20, .4, .1 + i * .03, 50); } else { hembus(300, .5, .3, 80); if (!tenang) for (let k = 0; k < 6; k++) efek.asap(V(-22 + random() * 2 - 1, 8, -29), V(random() - .5, 2, random() - .5), 1, '#8a7f86', 2.4, .5); gagal(i ? [`Puf! Setelah ${id(urut[i - 1])}, mundur jadi berapa?`, `Puff! What comes after ${en(urut[i - 1])}, counting down?`] : [`Puf! Mulai dari ${id(urut[0])}!`, `Puff! Start from ${en(urut[0])}!`]); if (T.lalai > 1) { T.tunggu = { ...o, benar: urut[i] }; tandai(); T.tunggu = null; } } }
      yield* diam(.5); X.kata(['Lompat!', 'Jump!']); deru(1); yield* lurus('x', L.z, timur ? -28.8 : -15, 5); D.lava.panas(0); return ['Sungai lava terlewati!', 'You jumped over the lava!'];
    },
    // Berapa kotak yang seberat truk? Papannya benar-benar miring.
    *jungkat(t) {
      const j = D.jungkat, berat = [antara(2, 3), antara(3, 5), antara(4, 6), antara(5, 8)][t], hitung = t > 1, ada = hitung ? antara(1, berat - 2) : 0; j.timbang(berat); X.layar(Array.from({ length: hitung ? berat : 1 }, (_, i) => ({ html: tebal(hitung ? '📦' : '⚖️'), kosong: hitung && i >= ada, tanda: !hitung }))); yield* LEWAT.naikJungkat(); st.pandang = VP.jungkat; yield* diam(.9);
      if (!hitung) {
        X.kata(['Truknya berat! Berapa kotak supaya sama berat?', 'The truck is heavy! How many boxes to balance it?']); let lebih = false;
        for (let tenangnya = 0; tenangnya < 1;) { const o = { pilihan: [{ v: 1, html: '📦 <b>+1</b>', nama: 'Tambah kotak', kelas: 'gas pendek' }, { v: -1, html: '📦 <b>−1</b>', nama: 'Ambil kotak', kelas: 'jawaban' + (j.jumlah() ? '' : ' redup') }], benar: () => j.jumlah() < berat ? 1 : j.jumlah() > berat ? -1 : null, pandang: VP.jungkat };
          T.tunggu = o; jawaban = undefined; X.tombol(o.pilihan.map(p => [p.html, p.nama, () => jawab(p.v), p.kelas])); if (T.lalai > 1) tandai(); while (jawaban === undefined && tenangnya < 1) { const dt = yield; tenangnya = j.jumlah() === berat && j.rata() ? tenangnya + dt : 0; } T.tunggu = null; if (jawaban === undefined) break;
          const n = max(0, min(8, j.jumlah() + jawaban)); if (n === j.jumlah()) continue; j.kotak(n); arena.angka(n); X.sebut(`${KATA[n]} kotak`, `${WORD[n]} ${n === 1 ? 'box' : 'boxes'}`); T.lalai = 0; if (n > berat && !lebih) { lebih = true; yield* diam(.8); gagal(['Kebanyakan! Kotaknya lebih berat. Ambil satu!', 'Too many! Take one away!']); } else if (n <= berat) lebih = false; yield* diam(.45); if (n === berat && T.meleset > 1) { arena.kunciTombol(true); yield* diam(1.6); break; } }
        bagus(); X.panah(null); arena.kunciTombol(true);
      } else {
        for (let k = 1; k <= ada; k++) { j.kotak(k); yield* diam(.35); } const perlu = berat - ada, pil = acak([perlu, ...acak([perlu - 1, perlu + 1, perlu + 2].filter(x => x > 0 && x + ada < 9)).slice(0, 2)]), kata = [`Truk seberat ${KATA[berat]} kotak. Sudah ada ${KATA[ada]}. Tambah berapa?`, `The truck weighs ${WORD[berat]} boxes. We have ${WORD[ada]}. How many more?`]; X.kata(kata);
        for (;;) { const v = yield* pilih({ pilihan: pil.map(x => ({ v: x, html: `<b class="besar">+${x}</b>`, nama: 'Tambah ' + KATA[x] })), benar: perlu, pandang: VP.jungkat }); for (let k = 1; k <= v; k++) { j.kotak(ada + k); X.sebut(KATA[k], WORD[k]); if (v === perlu) X.isi(ada + k - 1); yield* diam(.55); } yield* diam(1.5); if (v === perlu) { bagus(); break; } gagal(v < perlu ? ['Truknya masih lebih berat! Tambah lebih banyak!', 'The truck is still heavier! We need more!'] : ['Kotaknya terlalu berat! Kurangi!', 'Too many boxes! Try fewer!']); yield* diam(1.3); j.kotak(ada); }
      }
      X.kata([`Sama berat! Truknya seberat ${KATA[berat]} kotak!`, `Balanced! The truck weighs ${WORD[berat]} boxes!`]); yield* diam(2.4); yield* LEWAT.turunJungkat(); return hitung ? [`${besar(KATA[ada])} tambah ${KATA[berat - ada]} sama dengan ${KATA[berat]}!`, `${besar(WORD[ada])} plus ${WORD[berat - ada]} is ${WORD[berat]}!`] : [`${besar(KATA[berat])} kotak seberat satu truk!`, `${besar(WORD[berat])} boxes weigh as much as one truck!`];
    },
    // Pinnya benar-benar jatuh, lalu hitung yang jatuh atau sisanya.
    *boling(t) {
      const n = t ? 10 : 6, pin = k => Array.from({ length: n }, (_, i) => ({ html: tebal(i < k ? '❌' : '🎳') })); D.boling.siap(n); X.layar(pin(0)); yield* LEWAT.siapBoling(); X.kata([`Ada ${KATA[n]} pin. Dorong bolanya ke mana?`, `${besar(WORD[n])} pins! Which way?`]);
      const arah = yield* pilih({ pilihan: [[-1, '↖️', 'Kiri'], [0, '⬆️', 'Tengah'], [1, '↗️', 'Kanan']].map(([v, e, nama]) => ({ v, html: `<b class="besar">${e}</b>`, nama })), benar: 0, pandang: VP.boling }); deru(1); yield* LEWAT.gelinding(arah * .5 + (random() - .5) * .3 + (t && !arah ? satu([-.34, .34, 0]) : 0));
      const jatuh = D.boling.jatuh(), sisa = n - jatuh, tanya = t ? sisa : jatuh, ada = i => i >= 0 && i <= n; st.pandang = VP.pin; if (jatuh === n) X.senang(1); X.kata(t ? [`Jatuh ${KATA[jatuh]}! ${besar(KATA[n])} dikurangi ${KATA[jatuh]}, sisa berapa?`, `${besar(WORD[jatuh])} fell! ${besar(WORD[n])} minus ${WORD[jatuh]} is?`] : ['Bruk! Berapa pin yang jatuh?', 'Crash! How many pins fell down?']); yield* diam(.7);
      const pil = acak([tanya, ...acak([tanya - 1, tanya + 1, tanya + 2, tanya - 2].filter(ada)).slice(0, 2)]); X.layar([{ html: `<b class="kawanan">${pin(0).map((_, i) => `<i${i < jatuh ? ' class="coret"' : ''}>🎳</i>`).join('')}</b>` }, { html: '<b>=</b>', tanda: 1 }, { html: tebal(tanya), kosong: true }]);
      for (;;) { const v = yield* pilih({ pilihan: pil.map(x => ({ v: x, html: `<b class="besar">${x}</b>`, nama: KATA[x] })), benar: tanya, pandang: VP.pin }); X.sebut(KATA[v], WORD[v]); if (v === tanya) { bagus(2); break; } gagal(t ? ['Hitung pin yang masih berdiri!', 'Count the pins still standing!'] : ['Hitung pin yang tidur!', 'Count the pins lying down!']); }
      yield* diam(.5); X.kata(t ? [`${besar(KATA[n])} dikurangi ${KATA[jatuh]}, sisa ${KATA[sisa]}!`, `${besar(WORD[n])} minus ${WORD[jatuh]} is ${WORD[sisa]}!`] : [`${besar(KATA[jatuh])} pin jatuh!`, `${besar(WORD[jatuh])} pins fell down!`]); yield* LEWAT.keluarBoling(); return null;
    },
    // Pola bunyi: lanjutkan lagunya dengan melindas tuts berikutnya.
    *piano(t) {
      const bentuk = satu(LP.BENTUK[t]), p = bentuk.length, awal = p === 2 ? 4 : 6, n = t ? 4 : 3, urut = LP.deret(bentuk, awal + n), pakai = acak([0, 1, 2]), u = urut.map(x => pakai[x]), batu = m => `<b class="nada" style="background:${NADA[m][1]}">${NADA[m][0]}</b>`, piano = D.piano;
      // Tuts yang tepat selalu paling jauh satu kolom dari tuts sebelumnya, supaya truk berat sempat berbelok.
      let k = 1; piano.atur(Array.from({ length: P.baris }, (_, i) => { const mau = i < n ? u[awal + i] : -1, b = [null, null, null]; if (mau >= 0) { k = satu([k - 1, k, k + 1].filter(q => q >= 0 && q < 3)); b[k] = mau; } const lain = acak([0, 1, 2].filter(m => m !== mau)); return b.map(m => m ?? lain.pop()); }));
      X.layar(u.map((m, i) => ({ html: batu(m), kosong: i >= awal })), p); yield* ke(P.x, 5.6, 0, 1); yield* hadap(NAIK, P.x, 4.9); st.pandang = VP.piano; X.kata(['Dengar lagunya! Lalu lanjutkan!', 'Listen to the song! Then continue!']); const lagu = function* (dari = 0) { yield* diam(1.6); for (let i = dari; i < awal; i++) { const q = piano.cari(0, u[i]); piano.bunyi(q); X.nyala(i); yield* diam(.55); } X.nyala(-1); }; yield* lagu();
      for (let i = 0; i < n;) {
        const v = yield* pilih({ pilihan: [0, 1, 2].map(c => piano.tuts.find(q => q.i === i && q.k === c)).map(q => ({ v: q.m, html: batu(q.m), nama: NADA[q.m][0], di: [q.x, .2, q.z, 1.3] })), benar: () => u[awal + i], pandang: [P.x, .2, D.piano.z(i) - 2, ...VP.piano.slice(3)] }), q = piano.cari(i, v); yield* keTuts(q.x, q.z);
        if (v === u[awal + i]) { bagus(awal + i); i++; } else { gagal([`${besar(NADA[v][0])}! Bunyinya beda. Ikuti polanya!`, `${besar(NADA[v][0])}! That sounds different. Follow the pattern!`]); yield* mundur(() => Q.z > q.z + 1.9, 2.2, 2.4); }
      } yield* keTuts(P.x, piano.z(P.baris - 1)); yield* lurus('z', P.x, -13.6, 3.6); for (let i = 0; i < u.length; i++) { nada(NADA[u[i]][2], .35, i * .2); } return LP.aturan(bentuk, x => NADA[pakai[x]][0], x => NADA[pakai[x]][0]);
    },
    // Ikuti titik bernomor. Jejak bannya menulis huruf atau angka.
    *huruf(t) {
      const semua = HURUF_KATA.filter(([h]) => t > 1 || MUDAH.includes(h) && (t || h !== 'S')), angka = t < 3 && random() < .35, a = satu(t ? ['2', '3', '6', '7', '8', '9'] : ['1', '7', '2']), [h, e, id, en, e2] = angka ? [a] : satu(semua); D.huruf.tulis = false; D.huruf.siap(); yield* ke(F.x - 6.6, F.z - 3, 0, 1.4);
      if (!angka && t > 1) { X.layar([{ html: tebal(e), tanda: 1 }, { html: tebal(h), kosong: true }, ...[...id.slice(1)].map(c => ({ html: tebal(c.toUpperCase()) }))]); X.kata([`Ini ${id}. Huruf depannya apa?`, `This is ${id}. What is the first letter?`, { dua: true }]); const pil = acak([h, ...acak(semua.map(q => q[0]).filter(q => q !== h)).slice(0, 2)]); for (;;) { const v = yield* pilih({ pilihan: pil.map(x => ({ v: x, html: tebal(x), nama: 'Huruf ' + x, kelas: 'huruf' })), benar: h, pandang: VP.huruf }); X.sebut(v, v); if (v === h) { bagus(1); break; } gagal([`${v} seperti ${HURUF_KATA.find(q => q[0] === v)[2]}. Kalau ${id}?`, `${v} is for ${HURUF_KATA.find(q => q[0] === v)[3]}. Try again!`]); } yield* diam(.6); }
      else X.layar(angka ? [{ html: tebal(h), tanda: 1 }, { html: `<b class="kawanan">${'<i>🍎</i>'.repeat(+h)}</b>` }] : [{ html: tebal(e), tanda: 1 }, { html: tebal(h) }]);
      const G = D.huruf.siap(h), Tt = G.titik, akhir = Tt.length - 1; const [x0, z0] = Tt[0]; yield* ke(x0, z0, 3.4, .9); yield* melaju(x0, z0, 1.6, .4); yield* lompatPutar(x0, z0, atan2(-(Tt[3][1] - Tt[0][1]), Tt[3][0] - Tt[0][0]));
      X.kata(angka ? [`Tulis angka ${KATA[h]}! Ikuti titiknya dari nomor satu!`, `Write the number ${WORD[h]}! Follow the dots!`] : [`Tulis huruf ${h}! Ikuti titiknya dari nomor satu!`, `Write the letter ${h}! Follow the dots!`]); D.huruf.tulis = true; let i = 1, goal = 1; sentuhan = null; const berikut = () => G.sudut.find(s => s > max(i, goal)) ?? akhir, sudutDi = q => { const [xa, za] = Tt[q - 1], [xb, zb] = Tt[q], [xc, zc] = Tt[q + 1], a = atan2(-(zb - za), xb - xa), b = atan2(-(zc - zb), xc - xb); return [b, atan2(sin(b - a), cos(b - a))]; }, tajam = Tt.map((_, q) => q).filter(q => q > 1 && q < akhir && abs(sudutDi(q)[1]) > .9);
      const o = { pilihan: [{ v: 'tulis', html: '✏️ Tulis!', nama: 'Tulis sampai nomor berikutnya', kelas: 'gas pendek' }], benar: 'tulis', pandang: VP.huruf, get tunjuk() { const q = Tt[berikut()]; return [q[0], .4, q[1], 1]; } }; X.tombol(o.pilihan.map(p => [p.html, p.nama, () => jawab(p.v), p.kelas])); T.tunggu = o; jawaban = undefined;
      for (;;) {
        // Tombol maju satu nomor. Jari menuntun sampai sedikit melewati nomor berikutnya, dan boleh meleset agak jauh dari garisnya.
        if (jawaban) { goal = berikut(); jawaban = undefined; X.panah(null); T.diam = 0; }
        if (sentuhan) { const [x, z] = sentuhan, batas = min(akhir, (G.sudut.find(s => s > i) ?? akhir) + 5); let b = 2.6, g = -1; for (let q = i; q <= batas; q++) { const d = hypot(Tt[q][0] - x, Tt[q][1] - z); if (d < b) { b = d; g = q; } } if (g >= i) { goal = g; T.diam = 0; X.panah(null); } sentuhan = null; }
        const belok = tajam.find(q => q >= i && q < goal), henti = belok ?? goal, dx = Tt[i][0] - Q.x, dz = Tt[i][1] - Q.z, d = hypot(dx, dz), lewat = d < .42 || d < 1.4 && dx * cos(Q.a) - dz * sin(Q.a) < 0;
        if (lewat && i < henti) { i++; const n = G.sudut.indexOf(i); if (n > 0) { nada(523 + 60 * n, .25); X.sebut(KATA[n + 1], WORD[n + 1]); } continue; }
        if (lewat && i === belok) { // Belokan tajam: truk melompat kecil sambil berputar, lalu meneruskan tulisannya.
          yield* lompatPutar(Tt[i][0], Tt[i][1], sudutDi(i)[0]); i++; continue; }
        if (lewat && i >= akhir) break; if (lewat) { st.perintah = null; yield; continue; }
        const [x, z] = Tt[min(henti, i + 2)], sisa = d + (henti - i) * .3; st.perintah = [x - Q.x, z - Q.z, min(2.9, .35 + sqrt(4.4 * max(0, sisa - .3))), false]; yield;
      } st.perintah = null; T.tunggu = null; X.panah(null); D.huruf.tulis = false; bagus(); arena.kunciTombol(true); yield* diam(.4); return angka ? [`Angka ${KATA[h]}! Bagus sekali!`, `Number ${WORD[h]}! Beautiful!`] : [`${h}! ${h}, ${id}! ${e2 ? `${h}, ${en}!` : ''}`, `${h} is for ${en}!`, { sId: `${h}! ${id}!`, sEn: `${h} is for ${en}!` }];
    },
    // Polanya adalah perjalanan truk: naga, api, api, naga, api, lalu ke mana?
    *rute(t, daftar) {
      const bentuk = satu(LP.BENTUK[min(t, 2)].filter(b => b !== 'AABB')), p = bentuk.length, awal = p === 2 ? 4 : 5, tp = acak(daftar), urut = LP.deret(bentuk, awal + 2), GB = n => tebal(TEMPAT[n].ikon), perlu = urut.slice(awal), pil = daftar.map(n => ({ v: n, html: `<b class="besar">${TEMPAT[n].ikon}</b>`, nama: TEMPAT[n].nama[0], di: KETUK.find(k => k[0] === n).slice(2) })); X.layar(urut.map((x, i) => ({ html: GB(tp[x]), kosong: i >= awal })), p); X.kata([`Rutenya ${urut.slice(0, awal).map(x => TEMPAT[tp[x]].nama[0].split(' ')[0]).join(', ')}. Lalu ke mana?`, 'Follow the route! Where do we go next?']);
      for (let i = 0; i < 2;) { const v = yield* pilih({ pilihan: pil, benar: () => tp[perlu[i]], pandang: PETA[daftar[0]] }), e = TEMPAT[v]; st.pandang = null; X.kata([`Ke ${e.nama[0]}!`, `To ${e.nama[1]}!`]); yield* LEWAT[v](v === 'cincin' ? antara(0, 2) : undefined); if (v === tp[perlu[i]]) { bagus(awal + i); i++; if (i < 2) X.kata(['Betul! Berikutnya ke mana?', 'Yes! Where next?']); } else gagal(['Seru! Tapi polanya menunjuk tempat lain!', 'Fun! But the pattern goes somewhere else!']); }
      return [`Rutenya ${LP.unit(bentuk).map(x => TEMPAT[tp[x]].nama[0]).join(', ')}, lalu berulang!`, `The route is ${LP.unit(bentuk).map(x => TEMPAT[tp[x]].nama[1]).join(', ')}, again and again!`];
    }
  };
  const PETA = { cincin: [2, 2, -8, -.1, .8, 34, 22, 24], cuci: [-22, 1, -5, .1, .95, 32, 20, 34], jungkat: [14, 1, -14, .1, .95, 42, 26, 34] };

  /* ---------- buah yang dibawa truk ---------- */
  const muatan = (() => { const c = tekstur(128, 128, () => {}), m = new THREE.Mesh(new THREE.BoxGeometry(.95, .95, .95), S(0xffffff, .7, { map: c.t })); m.castShadow = true; m.visible = false; X.scene.add(m); const o = { terbang: null, angkut(gambar, dari) { const g = c.t.image.getContext('2d'); g.save(); g.clearRect(0, 0, 128, 128); gambar(g, 128); g.restore(); c.t.needsUpdate = true; m.visible = true; o.terbang = { u: 0, a: V(dari.x, .7, dari.z), ikut: true }; }, telan() { m.visible = false; o.terbang = null; }, lempar(x, z) { o.terbang = { u: 0, a: m.position.clone(), b: V(x, .65, z) }; }, maju(dt) { if (!m.visible) return; const f = o.terbang, atas = V(Q.x, Q.y + 1.95, Q.z); if (!f) { m.position.copy(atas); m.rotation.y = Q.a; return; } f.u = min(1, f.u + dt * (f.ikut ? 2.4 : 1.2)); m.position.lerpVectors(f.a, f.b || atas, f.u); m.position.y += sin(f.u * PI) * (f.ikut ? 1.4 : 4); m.rotation.y += dt * 5; if (f.u >= 1) { o.terbang = null; if (!f.ikut) m.visible = false; } }, sembunyi() { m.visible = false; o.terbang = null; } }; return o; })();
  // Gumpalan lumpur dan busa yang menempel di truk.
  const noda = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 8, 6), S(0xffffff, .5), 54), oN = new THREE.Object3D(), wN = new THREE.Color(), putihN = new THREE.Color(0xffffff); noda.frustumCulled = false; noda.visible = false; X.mobil.add(noda);
  function cuciTruk(dt) {
    const dz = abs(Q.z - K.z) < 2, di = (n, r) => dz && abs(Q.x - K[n]) < r; if (di('lumpur', 2.6)) { kotor = min(1, kotor + dt * 1.3); sabun = max(0, sabun - dt * 2); if (!tenang && abs(Q.v) > .5 && random() < dt * 22) efek.gumpal(V(Q.x + random() - .5, .3, Q.z + (random() - .5) * 1.4), V((random() - .5) * 2, 1.6 + random() * 1.6, (random() - .5) * 3), '#4a2a14', .09); }
    if (di('sabun', 1.9)) { sabun = min(1, sabun + dt * 1.3); kotor = max(kotor, min(.8, kotor + dt)); D.cuci.cepat = .3; } if (di('air', 1.1)) { if (random() < dt * 20) efek.cebur(V(Q.x, 1, Q.z), 5, .8, ['#9fe0ff', '#ffffff']); kotor = max(0, kotor - dt * (sabun > .3 || kotor < .02 ? 1.9 : .45)); if (!kotor) sabun = 0; }
    noda.visible = kotor > .02; if (!noda.visible) return; for (let i = 0; i < 54; i++) { const a = i * 2.4, u = (i % 9) / 8, r = .5 + .12 * sin(i * 7); oN.position.set(-.85 + 1.7 * u, .32 + abs(sin(a)) * .72, cos(a) * r * 1.05); oN.scale.setScalar(kotor * (.7 + i % 4 * .3) * (1 + sabun * .5)); oN.updateMatrix(); noda.setMatrixAt(i, oN.matrix); noda.setColorAt(i, wN.set(0x4a2a14).lerp(putihN, sabun)); } noda.instanceMatrix.needsUpdate = noda.instanceColor.needsUpdate = true;
  }

  /* ---------- kamera: hanya mendekat dan merendah di tempat aksi, tidak pernah berbalik arah ---------- */
  function kamera(tg) {
    const { x, z } = Q, dkt = (a, r) => abs(x - a) < r, k = (a, b, c, d, e, l, lt, h) => ({ incar: [a, b, c], arah: [d, e], L: tg ? lt : l, H: h });
    if (T?.tunggu && st.pandang) return k(...st.pandang); if (T && st.pandang === VP.pin) return k(...VP.pin);
    if (dkt(N.x, 2.4) && z < .8 && z > -20.5) { const u = max(0, min(1, (-z - 13) / 5)); return k(N.x + u * 1.5, 4.6 - u * 3.4, min(z - 2.5, -3) + u * 2, .3 + u * .7, .42 + u * .7, 16, 11, 13.6); }
    if (z < -2 && z > -20 && C.x.some(c => dkt(c, 1.6))) return k(tg ? x : x * .7 + 1.1, 4, -9.6 + (z + 11.5) * .32, -.34, .4, 16, 9.4, 11.8);
    if (dkt(M.x, 1.7) && z > -20 && z < 10) return k(M.x - .5, 1.1, max(-13, min(4, z - 1.8)), -.85, .56, 13, 9.4, 8.6);
    if (x < -10.5 && z > 5.5) return k(x - .9, 1.9, K.z - .4, .12, .42, 13, 8.6, 8.4);
    if (dkt(H.x, 2.4) && z > -13.5 && z < 5.5) { const u = max(0, min(1, (-z - 5) / 5)); return k(H.x + .4, 3 - u * 1.4, min(z - 2.4, -.6) + u * 1.2, .36 + u * .4, .46 + u * .5, 17, 11.4, 13); }
    if (x < -11 && abs(z - L.z) < 2.4) return k(tg ? x * .8 - 4.4 : x * .45 - 12.4, 4.1, L.z - 1, .06, .36, 18, 10.4, 12.4);
    if (abs(z - J.z) < 2.2 && x > -7 && x < 12) return k(J.x * .62 + x * .38, 1.7, J.z, .16, .36, 15, 9.6, 8.4);
    if (dkt(B.x, 5) && z < -13) { const b = D.boling.bola(); return k(B.x, .7, max(-27.4, min(z - 3.4, b.z - 1.6)), .3, .62, 12, 9, 10.4); }
    if (dkt(P.x, 4.6) && z < 4.6 && z > -14) return k(P.x, .3, z - 2.2, .1, .8, 12.5, 9, 10);
    if (x > 17 && z > 4.6) return k(F.x, .2, F.z - .5, 0, 1.25, 15, 13.6, 13);
    return null;
  }

  // Sesudah sebuah naskah selesai, X.beres menerima tantangannya. Lintasan bebas hanya selesai tanpa kabar.
  function* bungkus(jenis, t, daftar) { X.kata(jenis === 'rute' ? ['Rute Pola!', 'Pattern Route!'] : [`Ayo ke ${TEMPAT[jenis].nama[0]}!`, `Let's go to ${TEMPAT[jenis].nama[1]}!`]); const akhir = yield* TANTANGAN[jenis](t, daftar); T.akhir = akhir; tingkatMisi(jenis).catat(!T.meleset); const s = T; bersih(); X.beres(s); }
  function bersih() { T = null; naskah = null; st.perintah = st.tahan = st.pandang = null; st.mundur = 0; saatCincin = null; jawaban = undefined; muatan.sembunyi(); X.panah(null); }
  function batal() { if (naskah || T) { bersih(); buah.forEach(o => { if (o.kotak) R.buang(o.kotak); }); buah = []; } D.huruf.tulis = false; D.hiu.buka = 1; D.lava.panas(0); D.jungkat.kotak(0); D.naga.bicara(null); D.piano.ajak(-1); D.cincin.forEach(c => { c.sabun = 0; }); }
  return {
    st, jawab, batal, isiMobil, tantangan: () => T, sibuk: () => !!naskah,
    mulai(jenis, { t, daftar } = {}) { batal(); t ??= tingkatMisi(jenis).nilai(); T = { jenis, tingkat: t, meleset: 0, lalai: 0, naik: 0, diam: 0, tunggu: null }; naskah = bungkus(jenis, t, daftar); },
    // Lintasan tanpa pertanyaan.
    lewat(n, i, usai) { batal(); naskah = (function* () { yield* LEWAT[n](i); naskah = null; bersih(); usai?.(); })(); },
    pergi(x, z, usai) { batal(); naskah = (function* () { yield* ke(x, z, 0, 1.3); naskah = null; bersih(); usai?.(); })(); },
    // Jari di gambar: menjawab bila mengenai pilihan, atau menuntun tulisan. Mengembalikan true bila sudah dipakai.
    sentuh(sinar, x, z, awal) { if (T?.jenis === 'huruf' && D.huruf.tulis) { sentuhan = [x, z]; return true; } const o = T?.tunggu; if (!o || !awal) return false; let b = null, s = 1; for (const p of o.pilihan) if (p.di) { const d = sinar.distanceToPoint(V(...p.di)) / (p.di[3] || 1.2); if (d < s) { s = d; b = p; } } if (!b) for (const [n, i, a, c, e, r] of KETUK) { const d = sinar.distanceToPoint(V(a, c, e)) / r, p = o.pilihan.find(q => q.v === (T.jenis === 'cincin' ? n === 'cincin' && i : n)); if (p && d < s) { s = d; b = p; } } if (b) jawab(b.v); return !!b; },
    // Tempat yang diketuk saat main bebas: [nama, nomor] atau null.
    tempatDi(sinar, x, z) { let b = null, s = 1; for (const [n, i, a, c, e, r] of KETUK) { const d = sinar.distanceToPoint(V(a, c, e)) / r; if (d < s) { s = d; b = [n, i]; } } if (!b && abs(x - P.x) < 3.8 && z < 2.6 && z > -12.6) b = ['piano', 0]; return b; },
    dalamAksi: () => Q.terbang || !!st.tahan || abs(Q.x - N.x) < 3 && Q.z < N.mulut + 1 && Q.z > N.leher || abs(Q.x - H.x) < 3 && abs(Q.z - H.z) < 5 || C.x.some(c => abs(Q.x - c) < 1.2) && Q.z < C.kaki[0] && Q.z > C.kaki[1] || abs(Q.z - L.z) < 1.4 && Q.x < L.kaki[1] && Q.x > L.kaki[0] || abs(Q.x - M.x) < 1.3 && Q.z < M.kaki && Q.z > -8 || abs(Q.z - J.z) < 1.5 && abs(Q.x - J.x) < J.L || abs(Q.x - B.x) < 3 && Q.z < -16 || abs(Q.z - K.z) < 1.6 && Q.x < -19 && Q.x > -29,
    kemudi(dt, licin) { if (st.tahan) { const k = 1 - exp(-dt * 3); Q.x += (st.tahan[0] - Q.x) * k; Q.z += (st.tahan[1] - Q.z) * k; Q.v = Q.vx = Q.vz = Q.gas = Q.belok = 0; } else if (Q.terbang) return; else if (st.mundur) { Q.belok *= exp(-dt * 6); Q.tarik(dt, -st.mundur, licin); } else if (st.perintah) Q.kemudi(dt, ...st.perintah, licin); else { Q.genggam = licin; Q.lepas(dt); } },
    // Sebelum fisika: satu langkah naskah. dtAsli dipakai untuk pengingat supaya tidak ikut melambat.
    langkah(dt, dtAsli) { if (dt > 0) naskah?.next(dt); if (T?.tunggu) { const lalu = T.diam; T.diam += dtAsli; if (lalu < 12 && T.diam >= 12) X.ulang(); if (lalu < 20 && T.diam >= 20) { T.lalai = max(2, T.lalai); T.meleset = max(1, T.meleset); tandai(); } if (T.diam > 34) T.diam = 6; } },
    sesudah(dt) { cekLompat(); cuciTruk(dt); muatan.maju(dt); const c = D.cincin.find(o => abs(Q.x - o.x) < 1.2); if (Q.terbang && c && abs(Q.z - C.z) < .3) { if (cincinLalu !== c) { cincinLalu = c; st.catatan.cincin.push([+(Q.x - c.x).toFixed(2), +(Q.y + .55 - C.y).toFixed(2)]); if (!c.sabun) { c.letup = 1; nada(523, .2); nada(784, .2, .1); efek.cebur(V(c.x, C.y, C.z), 20, 1, ['#ff7a1a', '#ffd23c']); } else efek.cebur(V(c.x, C.y, C.z), 18, 1, ['#cfeaff', '#ffffff', '#ffd9ef']); } } else if (abs(Q.z - C.z) > 2) cincinLalu = null; },
    // Gerak lambat sekejap di dalam api dan di atas lava.
    lambat: () => !tenang && Q.terbang && (C.x.some(x => abs(Q.x - x) < 1.2) && abs(Q.z - C.z) < 1.5 || abs(Q.z - L.z) < 1.2 && abs(Q.x - L.x) < 1.6) ? .38 : 1,
    kamera, tandai, tutup: () => abs(Q.x - H.x) < 2.4 && Q.z < 5.5 && Q.z > -13.5 ? 'cuci' : Q.x < -11 && abs(Q.z - L.z) < 2.4 ? 'hiu cuci' : abs(Q.z - J.z) < 2.2 && Q.x > -8 && Q.x < 11 ? 'cincin' : ''
  };
}

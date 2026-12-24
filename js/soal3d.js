// Bank soal untuk reli dan peta: pola, jumlah, kata, inggris, banding, ukuran. Setiap soal menggambar sendiri papannya.
import { buatTingkat, acak } from './arena3d.js';
import { KATA, WORD } from './bahasa3d.js';

export const BATU = [['merah', '#e0454f', 'M24 9a15 15 0 1 0 .01 0Z', 392, 'red'], ['biru', '#3a86d8', 'M24 8 41 39H7Z', 494, 'blue'], ['kuning', '#f3b71d', 'M24 6l5.5 11.6 12.7 1.7-9.3 8.8 2.3 12.6L24 34.6l-11.2 6.1 2.3-12.6-9.3-8.8 12.7-1.7Z', 587, 'yellow'], ['hijau', '#46a552', 'M10 10H38V38H10Z', 330, 'green']];
export const KATA_UMUM = [['⚽', 'bo la', 'ball'], ['📖', 'bu ku', 'book'], ['👕', 'ba ju', 'shirt'], ['👀', 'ma ta', 'eyes'], ['🎩', 'to pi', 'hat'], ['🐄', 'sa pi', 'cow'], ['🐴', 'ku da', 'horse'], ['🍞', 'ro ti', 'bread'], ['🎲', 'da du', 'dice'], ['🔨', 'pa lu', 'hammer'], ['🐟', 'i kan', 'fish'], ['🍎', 'a pel', 'apple'], ['🐔', 'a yam', 'chicken'], ['🐍', 'u lar', 'snake'], ['🥚', 'te lur', 'egg'], ['🚗', 'mo bil', 'car']];
const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif', HURUF = 'ui-rounded,"Nunito","Trebuchet MS",sans-serif', TINTA = '#2b2350';
const satu = a => a[Math.floor(Math.random() * a.length)], antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const teks = (g, s, x, y, u, c = TINTA) => { g.font = `800 ${u}px ${HURUF}`; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const emoji = (g, s, x, y, u) => { g.font = `${u}px ${EMOJI}`; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
export const gambarBatu = ([, warna, jalur], u = 52) => `<svg width="${u}" height="${u}" viewBox="0 0 48 48" aria-hidden="true"><rect x="1.5" y="1.5" width="45" height="45" rx="11" fill="${warna}" stroke="#2b2350" stroke-width="3"/><path d="${jalur}" fill="#fffaf0" stroke="#2b2350" stroke-width="2.5" stroke-linejoin="round" transform="translate(4.8 4.8) scale(.8)"/></svg>`;
const tanya = (...a) => kotakTanya(...a);
function kotakTanya(g, x, y, u) { g.lineWidth = u * .07; g.strokeStyle = TINTA; g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(x - u / 2, y - u / 2, u, u, u * .2); g.fill(); g.setLineDash([u * .16, u * .1]); g.stroke(); g.setLineDash([]); teks(g, '?', x, y + u * .03, u * .72); }
function batu(g, b, x, y, u) { g.save(); g.translate(x - u / 2, y - u / 2); g.scale(u / 48, u / 48); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.fillStyle = b[1]; g.beginPath(); g.roundRect(1.5, 1.5, 45, 45, 11); g.fill(); g.stroke(); g.translate(4.8, 4.8); g.scale(.8, .8); const p = new Path2D(b[2]); g.fillStyle = '#fffaf0'; g.fill(p); g.stroke(p); g.restore(); }
// Sekelompok benda tersusun rapi supaya mudah dihitung. `nyala` membesarkan benda yang sedang dihitung.
function kelompok(g, e, n, cx, cy, lebar, u, mulai = 0, nyala = -1, tinggi = 430) {
  const kol = n <= 3 ? n : n === 4 ? 2 : Math.min(3, Math.ceil(n / 2)), bar = Math.ceil(n / kol), s = Math.min(u, lebar / kol, tinggi / bar);
  for (let i = 0; i < n; i++) { const r = Math.floor(i / kol), isi = Math.min(kol, n - r * kol), besar = mulai + i === nyala ? 1.25 : 1; emoji(g, e, cx + (i % kol - (isi - 1) / 2) * s, cy + (r - (bar - 1) / 2) * s, s * .78 * besar); }
}
const pilihAngka = (n, banyak, maks) => { const s = new Set([n]); while (s.size < banyak) { const v = n + satu([-2, -1, 1, 2]); if (v > 0 && v <= maks) s.add(v); } return [...s].sort((a, b) => a - b); };
const angkaTombol = n => [`<b class="besar">${n}</b>`, String(n)];

// Layar kapal pinisi: tiga layar depan, dua layar besar, dua layar puncak.
const LAYAR = [[[650, 372], [452, 118], [572, 368]], [[716, 352], [456, 84], [636, 354]], [[778, 332], [460, 52], [702, 340]], [[422, 366], [426, 150], [274, 112], [252, 360]], [[214, 366], [216, 176], [84, 138], [62, 354]], [[422, 138], [426, 30], [284, 98]], [[214, 164], [216, 56], [94, 122]]];
function gambarPinisi(g, W, H, ada, nyala, tandai) {
  g.save(); g.translate(W * .09, 0); g.fillStyle = '#bfe9f7'; g.fillRect(-W, H * .84, W * 3, H); g.lineJoin = 'round'; g.strokeStyle = TINTA; g.lineWidth = 9; g.beginPath(); g.moveTo(432, 390); g.lineTo(432, 22); g.moveTo(222, 390); g.lineTo(222, 48); g.moveTo(640, 388); g.lineTo(800, 326); g.stroke();
  LAYAR.forEach((t, i) => { const isi = i < ada; if (!isi && !tandai) return; g.beginPath(); t.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.lineWidth = i === nyala ? 11 : 6; if (isi) { g.fillStyle = i === nyala ? '#ffd23f' : ['#e83e52', '#f7bd1f', '#2f86d8', '#ff8a2a', '#46a552', '#8b5bd6', '#0d8f80'][i]; g.fill(); g.stroke(); } else { g.setLineDash([16, 12]); g.fillStyle = i === nyala ? '#ffe89a' : 'rgba(255,255,255,.8)'; g.fill(); g.stroke(); g.setLineDash([]); } });
  g.fillStyle = '#8a5230'; g.beginPath(); g.moveTo(18, 372); g.quadraticCurveTo(340, 416, 690, 366); g.quadraticCurveTo(620, 476, 520, 480); g.lineTo(130, 480); g.quadraticCurveTo(44, 466, 18, 372); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); g.restore();
}
const RESEP = {
  // Kapal pinisi punya tujuh layar. Hitung layarnya, lalu cari berapa yang belum terpasang.
  layar(t) {
    const ada = t ? antara(t === 1 ? 4 : 2, 6) : antara(2, 5), jawab = t ? 7 - ada : ada, p = pilihAngka(jawab, 3, 7);
    return { terpasang: ada, hitung: t < 2 ? jawab : 0, papan: jawab, gambar(g, W, H, { nyala = -1, terisi } = {}) { gambarPinisi(g, W, H, terisi && t ? 7 : ada, nyala < 0 ? -1 : t ? ada + nyala : nyala, t > 0 && t < 3); },
      tanya: t ? ['Pinisi punya 7 layar. Kurang berapa?', 'It needs 7 sails. How many more?'] : ['Ada berapa layar?', 'How many sails?'], ucap: t ? [`Kapal pinisi punya tujuh layar. Baru ada ${KATA[ada]}. Kurang berapa?`, `It needs seven sails. It has ${WORD[ada]}. How many more?`] : undefined, pilihan: p.map(angkaTombol), benar: p.indexOf(jawab), jawab: [`${KATA[jawab]} layar`, `${WORD[jawab]} ${jawab === 1 ? 'sail' : 'sails'}`] };
  },
  // Kabel jembatan: bandingkan panjangnya.
  kabel(t) {
    const n = t > 2 ? 4 : t ? 3 : 2, pj = n === 2 ? [.42, 1] : n === 3 ? t > 1 ? [.55, .76, 1] : [.38, .68, 1] : [.4, .6, .8, 1], w = acak([0, 1, 2, 3]).slice(0, n), pendek = Math.random() < .5, pas = pendek ? 0 : n - 1, urut = acak(w.map((c, i) => i));
    return { pas: BATU[w[pas]][1], gambar(g, W, H) { g.fillStyle = '#bfe9f7'; g.fillRect(0, H * .86, W, H); g.fillStyle = '#e3e0d6'; g.strokeStyle = TINTA; g.lineWidth = 7; g.fillRect(70, 24, 56, H * .82); g.strokeRect(70, 24, 56, H * .82); g.fillStyle = '#6b6f7a'; g.fillRect(0, H * .8, W, 34); g.strokeRect(-9, H * .8, W + 18, 34); pj.forEach((p, i) => { const x = 130 + p * 800, y = H * .72 - p * H * .6; g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(126, y); g.lineTo(x, H * .79); g.stroke(); g.lineWidth = 22; g.strokeStyle = BATU[w[i]][1]; g.stroke(); }); },
      tanya: pendek ? ['Mana kabel paling pendek?', 'Which cable is the shortest?'] : ['Mana kabel paling panjang?', 'Which cable is the longest?'], pilihan: urut.map(i => [gambarBatu([, BATU[w[i]][1], 'M0 0']), BATU[w[i]][0]]), benar: urut.indexOf(pas), jawab: [`kabel ${BATU[w[pas]][0]}`, `the ${BATU[w[pas]][4]} cable`] };
  },
  pola(t, tema) {
    const bentuk = satu([['AB'], ['AAB', 'ABB'], ['ABC'], ['AAB', 'ABC', 'AB']][t]), n = 6, w = acak([0, 1, 2, 3]), isi = tema.simbol, urut = Array.from({ length: n }, (_, i) => w['ABC'.indexOf(bentuk[i % bentuk.length])]), lubang = t === 3 ? antara(2, 4) : n - 1;
    const pilih = acak([urut[lubang], ...acak(w.filter(x => x !== urut[lubang])).slice(0, t ? 2 : 1)]), nama = i => isi ? isi[i][1] : BATU[i][0], en = i => isi ? isi[i][2] : BATU[i][4];
    const lihat = urut.map((x, i) => i === lubang ? null : x);
    return {
      urut, lubang, warna: urut.map(i => BATU[i][1]), nada: urut.map(i => BATU[i][3]),
      gambar(g, W, H, { nyala = -1, terisi } = {}) { const u = W / n * .88; (terisi ? urut : lihat).forEach((x, i) => { const cx = W * (i + .5) / n, cy = H / 2, k = i === nyala ? 1.12 : 1; if (x === null) kotakTanya(g, cx, cy, u); else if (isi) { g.fillStyle = BATU[x][1]; g.beginPath(); g.roundRect(cx - u * k / 2, cy - u * k / 2, u * k, u * k, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = TINTA; g.stroke(); emoji(g, isi[x][0], cx, cy + 4, u * .66 * k); } else batu(g, BATU[x], cx, cy, u * k); }); },
      tanya: t === 3 ? ['Mana yang hilang?', 'What is missing?'] : ['Apa berikutnya?', 'What comes next?'], bacaan: lihat.map(x => x === null ? null : nama(x)),
      pilihan: pilih.map(i => [isi ? `<b class="besar">${isi[i][0]}</b>` : gambarBatu(BATU[i]), nama(i)]), benar: pilih.indexOf(urut[lubang]), jawab: [nama(urut[lubang]), en(urut[lubang])]
    };
  },
  jumlah(t, tema) {
    const [e, id, en, idp = id] = tema.benda;
    if (!t) { const n = antara(1, 5), p = pilihAngka(n, 3, 6); return { hitung: n, papan: n, gambar: (g, W, H, { nyala = -1 } = {}) => kelompok(g, e, n, W / 2, H / 2, W * .8, 210, 0, nyala), tanya: [`Ada berapa ${idp}?`, `How many ${en}?`], pilihan: p.map(angkaTombol), benar: p.indexOf(n), jawab: [KATA[n], WORD[n]] }; }
    const maks = t === 1 ? 5 : 10, c = antara(t === 1 ? 2 : 4, maks), a = antara(1, c - 1), b = c - a, hilang = t === 3 && Math.random() < .5, jawab = hilang ? b : c, p = pilihAngka(jawab, 3, 10);
    return {
      hitung: t < 3 ? c : 0, papan: jawab,
      gambar(g, W, H, { nyala = -1, terisi } = {}) {
        const kotakTanya = terisi ? (g, x, y, u) => teks(g, jawab, x, y, u, '#0d8a7b') : tanya;
        if (t < 3) { kelompok(g, e, a, W * .25, H * .38, W * .4, 170, 0, nyala, 340); kelompok(g, e, b, W * .75, H * .38, W * .4, 170, a, nyala, 340); teks(g, '+', W / 2, H * .42, 130); teks(g, a, W * .25, H * .87, 92); teks(g, b, W * .75, H * .87, 92); if (terisi) teks(g, `= ${c}`, W / 2, H * .87, 110, '#0d8a7b'); }
        else { teks(g, `${a} +`, W * .23, H / 2, 210); if (hilang) { kotakTanya(g, W * .5, H / 2, 200); teks(g, `= ${c}`, W * .79, H / 2, 210); } else { teks(g, `${b} =`, W * .52, H / 2, 210); kotakTanya(g, W * .83, H / 2, 200); } }
      },
      tanya: hilang ? [`${a} ditambah berapa jadi ${c}?`, `${a} plus what makes ${c}?`] : [`${a} ditambah ${b}, berapa?`, `${a} plus ${b}?`],
      ucap: hilang ? undefined : [`${KATA[a]} ditambah ${KATA[b]}. Berapa semuanya?`, `${WORD[a]} plus ${WORD[b]}. How many?`], pilihan: p.map(angkaTombol), benar: p.indexOf(jawab), jawab: [KATA[jawab], WORD[jawab]]
    };
  },
  kata(t, tema) {
    const daftar = tema.kata || KATA_UMUM, [e, potong, en] = tema.sudah(daftar), suku = potong.split(' '), utuh = suku.join(''), akhir = suku.at(-1), awal = suku.slice(0, -1).join('');
    const lain = (f, n) => { const s = new Set(); for (const k of acak([...daftar, ...KATA_UMUM])) { const v = f(k); if (v && v !== f([e, potong, en])) s.add(v); if (s.size === n) break; } return [...s]; };
    const beda = k => { const v = k[1].split(' ').at(-1); return awal + v === utuh || daftar.concat(KATA_UMUM).some(d => d[1].replaceAll(' ', '') === awal + v) ? '' : v; };
    const besar = (g, W, H, atas) => { emoji(g, e, W * .22, H * .5, 260); let u = 200; g.font = `800 ${u}px ${HURUF}`; const l = g.measureText(atas + '__').width; if (l > W * .56) u *= W * .56 / l; return u; };
    if (t < 2) { // huruf atau suku kata terakhir yang hilang
      const huruf = !t, isi = huruf ? utuh.replace(/[aiueo]/, '_') : awal, jawab = huruf ? utuh.match(/[aiueo]/)[0] : akhir, p = acak([jawab, ...(huruf ? acak(['a', 'i', 'u', 'e', 'o'].filter(v => v !== jawab)).slice(0, 2) : lain(beda, 2))]);
      return { gambar(g, W, H, { terisi } = {}) { const u = besar(g, W, H, isi), x = W * .69; if (terisi) teks(g, utuh, x, H * .5, u, '#0d8a7b'); else if (huruf) teks(g, isi, x, H * .5, u); else { g.font = `800 ${u}px ${HURUF}`; const a = g.measureText(isi).width, k = u * .95, m = x - (a + k + 16) / 2; teks(g, isi, m + a / 2, H * .5, u); kotakTanya(g, m + a + 16 + k / 2, H * .5, k); } }, tanya: ['Lengkapi katanya!', 'Complete the word!'], ucap: [`${utuh}. ${huruf ? 'Huruf apa yang hilang?' : `${awal}, lalu apa?`}`, en], selaluId: true, pilihan: p.map(v => [`<b class="besar">${v}</b>`, v]), benar: p.indexOf(jawab), jawab: [utuh, en], lengkap: utuh, emoji: e };
    }
    if (t === 2) { const p = acak([utuh, ...lain(k => k[1].replaceAll(' ', ''), 2)]); return { gambar: (g, W, H, { terisi } = {}) => { emoji(g, e, W * (terisi ? .2 : .36), H * .5, terisi ? 250 : 330); if (terisi) teks(g, utuh, W * .66, H / 2, Math.min(200, 900 / utuh.length), '#0d8a7b'); else kotakTanya(g, W * .68, H * .5, 210); }, tanya: ['Mana tulisannya?', 'Find the word!'], ucap: [`Ini gambar apa? Cari tulisan ${utuh}.`, en], selaluId: true, pilihan: p.map(v => [`<b class="besar">${v}</b>`, v]), benar: p.indexOf(utuh), jawab: [utuh, en], lengkap: utuh, emoji: e }; }
    const p = acak([e, ...lain(k => k[0], 2)]);
    return { gambar(g, W, H, { terisi } = {}) { if (terisi) emoji(g, e, W * .5, H * .22, 150); let u = 230; g.font = `800 ${u}px ${HURUF}`; u = Math.min(u, u * W * .9 / g.measureText(utuh).width); teks(g, utuh, W / 2, H * (terisi ? .66 : .5), u); }, tanya: ['Baca, lalu cari gambarnya!', 'Read it, find the picture!'], ucap: ['Coba baca katanya, lalu cari gambarnya!', 'Read it and find the picture!'], selaluId: true, pilihan: p.map(v => [`<b class="besar">${v}</b>`, 'Gambar']), benar: p.indexOf(e), jawab: [utuh, en] };
  },
  inggris(t, tema) {
    const daftar = tema.kata || KATA_UMUM, k = tema.sudah(daftar), id = k[1].replaceAll(' ', ''), p = acak([k, ...acak([...daftar, ...KATA_UMUM].filter(x => x[2] !== k[2])).filter((x, i, s) => s.findIndex(y => y[0] === x[0]) === i && x[0] !== k[0]).slice(0, t ? 2 : 1)]);
    return { gambar(g, W, H, { terisi } = {}) { emoji(g, terisi ? k[0] : '👂', W * .5, H * .27, 170); let u = 170; g.font = `800 ${u}px ${HURUF}`; u = Math.min(u, u * W * .92 / g.measureText(k[2]).width); teks(g, t > 2 && !terisi ? '? ? ?' : k[2], W / 2, H * .72, u); }, tanya: [`Cari "${k[2]}"!`, `Find the ${k[2]}!`], ucap: ['', `${k[2]}. Find the ${k[2]}!`], selaluEn: true, pilihan: p.map(x => [`<b class="besar">${x[0]}</b>`, x[2]]), benar: p.indexOf(k), jawab: [id, k[2]] };
  },
  banding(t, tema) {
    const [A, B] = tema.lawan, sedikit = t > 1 && Math.random() < .5, beda = t ? antara(1, 2) : antara(2, 3), x = antara(1, t < 2 ? 4 : 6), balik = Math.random() < .5, a = balik ? x + beda : x, b = balik ? x : x + beda, benar = (a > b) !== sedikit ? 0 : 1;
    return { gambar(g, W, H) { g.fillStyle = '#d8f3ee'; g.fillRect(0, 0, W / 2, H); g.fillStyle = '#ffe7bd'; g.fillRect(W / 2, 0, W / 2, H); if (t === 3) { emoji(g, A[0], W * .25, H * .28, 150); emoji(g, B[0], W * .75, H * .28, 150); teks(g, a, W * .25, H * .72, 200); teks(g, b, W * .75, H * .72, 200); } else { kelompok(g, A[0], a, W * .25, H / 2, W * .42, 170); kelompok(g, B[0], b, W * .75, H / 2, W * .42, 170); } }, tanya: sedikit ? ['Mana yang lebih sedikit?', 'Which has fewer?'] : ['Mana yang lebih banyak?', 'Which has more?'], pilihan: [A, B].map(k => [`<b class="besar">${k[0]}</b>`, k[1]]), benar, jawab: [`${[A, B][benar][1]}, ada ${KATA[[a, b][benar]]}`, `${WORD[[a, b][benar]]} ${[A, B][benar][2]}`] };
  },
  ukuran(t, tema) {
    const [e, id, en] = tema.benda, n = t ? 3 : 2, s = acak(t > 2 ? [.62, .78, .94] : t > 1 ? [.5, .74, .96] : n === 2 ? [.45, .95] : [.38, .66, .96]), kecil = Math.random() < .5, benar = s.indexOf(kecil ? Math.min(...s) : Math.max(...s)), W3 = ['merah', 'biru', 'kuning'];
    return { gambar(g, W, H) { s.forEach((k, i) => { const x = W * (i + .5) / n, u = Math.min(W / n * .86, 330) * k; g.fillStyle = BATU[i][1]; g.beginPath(); g.roundRect(x - W / n * .42, H * .83, W / n * .84, H * .14, 24); g.fill(); emoji(g, e, x, H * .82 - u * .52, u); }); }, tanya: [`Mana ${id} paling ${kecil ? 'kecil' : 'besar'}?`, `Which ${en} is the ${n === 2 ? kecil ? 'smaller' : 'bigger' : kecil ? 'smallest' : 'biggest'}${n === 2 ? ' one' : ''}?`], pilihan: s.map((_, i) => [gambarBatu([, BATU[i][1], 'M0 0']), W3[i]]), benar, jawab: [`yang ${kecil ? 'kecil' : 'besar'}, warna ${W3[benar]}`, `the ${kecil ? 'small' : 'big'} one, ${BATU[benar][4]}`] };
  }
};
const tingkat = {}, sisa = new Map();
const sudah = daftar => { let s = sisa.get(daftar); if (!s?.length) sisa.set(daftar, s = acak(daftar)); return s.pop(); };
export const tingkatSoal = jenis => tingkat[jenis] ||= buatTingkat('reli-' + jenis, 3);
export function buatSoal(jenis, tema = {}) {
  const s = RESEP[jenis](tingkatSoal(jenis).nilai(), { benda: ['🪵', 'kayu', 'logs'], lawan: [['🦈', 'hiu', 'sharks'], ['🐊', 'buaya', 'crocodiles']], ...tema, sudah });
  return Object.assign(s, { jenis, catat: mandiri => tingkatSoal(jenis).catat(mandiri) });
}

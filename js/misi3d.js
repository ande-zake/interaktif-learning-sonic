// Misi Stadion Remuk. Kotak yang harus ditabrak adalah jawabannya, jadi pelajarannya menyatu dengan cara main.
// Setiap misi: { jenis, tingkat, kata: [id, en, opsi], ubin: [{ html, kosong }], macam: [{ gambar(g, u), serpih }], item: [{ m, tumpuk, besar }], cek(item, ke), langkah, ucap(ke), isi(ke), akhir }
import { buatTingkat, acak } from './arena3d.js';
import { KATA, WORD } from './bahasa3d.js';
import { BATU, BUAH, KATA_UMUM, gambarBatu } from './soal3d.js';
import * as LP from './logika-pola3d.js';

const TINTA = '#2b2350', HURUF = 'ui-rounded,"Nunito","Trebuchet MS",sans-serif', EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif', satu = a => a[Math.floor(Math.random() * a.length)], antara = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const tingkat = {}, T = (id, maks = 3) => tingkat[id] ||= buatTingkat('remuk-' + id, maks);
export const tingkatMisi = T;

/* ---------- muka kotak ---------- */
const papan = (g, u, w) => { g.fillStyle = w; g.fillRect(0, 0, u, u); g.strokeStyle = TINTA; g.lineWidth = u * .07; g.strokeRect(0, 0, u, u); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = u * .05; g.strokeRect(u * .08, u * .08, u * .84, u * .84); };
const mukaBatu = b => (g, u) => { papan(g, u, b[1]); g.translate(u * .14, u * .14); g.scale(u * .72 / 48, u * .72 / 48); const p = new Path2D(b[2]); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.fillStyle = '#fffaf0'; g.fill(p); g.stroke(p); };
export const mukaEmoji = (e, w = '#fff3cf') => (g, u) => { papan(g, u, w); g.font = `${u * .6}px ${EMOJI}`; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, u / 2, u * .54); };
export const mukaTeks = (s, w = '#fff3cf') => (g, u) => { papan(g, u, w); g.font = `800 ${u * (s.length > 2 ? .4 : s.length > 1 ? .52 : .66)}px ${HURUF}`; g.fillStyle = TINTA; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, u / 2, u * .54); };
export const CERAH = ['#ffd23f', '#8fd8ff', '#ffb3c7', '#b7e58a', '#ffc08a', '#d3bcff'];
// Benda pola: batu berbentuk atau buah. Memberi muka kotak, gambar ubin, dan namanya.
export const bendaPola = (jenis = 'batu') => jenis === 'batu' ? acak(BATU).map(b => ({ gambar: mukaBatu(b), ubin: gambarBatu(b, 40), nama: b[0], en: b[4], nada: b[3], serpih: [b[1], '#fffaf0'] })) : acak(BUAH).slice(0, 4).map(([e, n, en], i) => ({ gambar: mukaEmoji(e, CERAH[i]), ubin: `<b>${e}</b>`, nama: n, en, nada: [392, 494, 587, 330][i], serpih: [CERAH[i], '#fffaf0'] }));

/* ---------- misi ---------- */
const MISI = {
  pola(t) {
    const bentuk = satu(LP.BENTUK[t]), p = bentuk.length, lubang = t ? 3 : 2, awal = p === 2 ? (t ? 5 : 6) : p === 3 ? (t > 2 ? 7 : 6) : 8, urut = LP.deret(bentuk, awal + lubang), macam = bendaPola(t > 1 && Math.random() < .5 ? 'buah' : 'batu').slice(0, new Set(urut).size + (t > 1 && p === 2 ? 1 : 0)), perlu = urut.slice(awal), item = [];
    macam.forEach((_, m) => { const n = Math.max(1, perlu.filter(x => x === m).length) + (macam.length < 3 ? 1 : 0); for (let i = 0; i < n; i++) item.push({ m }); });
    return { kata: ['Lanjutkan polanya! Tabrak kotak berikutnya!', 'Continue the pattern! Smash the next box!'], ubin: urut.map((x, i) => ({ html: macam[x].ubin, kosong: i >= awal })), satuan: p, macam, item, langkah: lubang, cek: (o, ke) => o.m === perlu[ke], ucap: ke => [macam[perlu[ke]].nama, macam[perlu[ke]].en], isi: ke => awal + ke, akhir: LP.aturan(bentuk, i => macam[i].nama, i => macam[i].en) };
  },
  // Menghitung bersama: setiap mobil yang remuk disebut angkanya.
  hitung(t) {
    if (!t) { const n = antara(3, 5); return { kata: [`Remukkan ${KATA[n]} mobil! Ayo hitung!`, `Crush ${WORD[n]} cars! Let’s count!`], ubin: Array.from({ length: n }, () => ({ html: '<b>🚗</b>', kosong: true })), macam: [], item: Array.from({ length: n + 1 }, () => ({ mobil: true })), langkah: n, cek: () => true, ucap: ke => [KATA[ke + 1], WORD[ke + 1]], angka: ke => ke + 1, isi: ke => ke, akhir: [`${KATA[n]} mobil remuk!`, `${WORD[n]} cars crushed!`] }; }
    const [e, nm, en] = satu(BUAH), kurang = t === 3 && Math.random() < .5, a = kurang ? antara(4, 8) : antara(1, t === 1 ? 4 : 5), b = kurang ? antara(1, a - 2) : antara(1, t === 1 ? 6 - a : 9 - a), n = kurang ? a - b : a + b, pilih = acak([n, ...acak([n - 2, n - 1, n + 1, n + 2].filter(x => x > 0 && x < 11)).slice(0, t > 1 ? 3 : 2)]);
    const jejer = (k, coret = 0) => `<b class="kawanan">${Array.from({ length: k }, (_, i) => `<i${i >= k - coret ? ' class="coret"' : ''}>${e}</i>`).join('')}</b>`;
    return { kata: kurang ? [`${KATA[a]} ${nm}, dimakan ${KATA[b]}. Sisanya berapa?`, `${WORD[a]} minus ${WORD[b]}. How many are left?`] : [`${KATA[a]} ${nm} ditambah ${KATA[b]}. Tabrak jawabannya!`, `${WORD[a]} plus ${WORD[b]}. Smash the answer!`], ubin: [...(kurang ? [{ html: jejer(a, b) }] : [{ html: jejer(a) }, { html: '<b>+</b>', tanda: 1 }, { html: jejer(b) }]), { html: '<b>=</b>', tanda: 1 }, { html: `<b>${n}</b>`, kosong: true }], macam: pilih.map((x, i) => ({ gambar: mukaTeks(String(x), CERAH[i]), serpih: [CERAH[i], '#fff'], x })), item: pilih.map((_, m) => ({ m })), langkah: 1, cek: o => pilih[o.m] === n, ucap: () => [KATA[n], WORD[n]], isi: () => kurang ? 2 : 4, akhir: kurang ? [`Sisanya ${KATA[n]}!`, `${WORD[n]} are left!`] : [`${KATA[a]} tambah ${KATA[b]} sama dengan ${KATA[n]}!`, `${WORD[a]} plus ${WORD[b]} is ${WORD[n]}!`] };
  },
  kata(t) {
    const [e, suku, en] = satu(KATA_UMUM), s = suku.split(' '), lain = acak([...new Set(KATA_UMUM.flatMap(k => k[1].split(' ')))].filter(x => !s.includes(x))).slice(0, t + 1), semua = acak([...new Set([...s, ...lain])]);
    return { kata: [`Susun kata ${s.join('')}! Tabrak suku katanya berurutan.`, `Build the word for ${en}!`, { dua: true }], ubin: [{ html: `<b>${e}</b>`, tanda: 1 }, ...s.map(x => ({ html: `<b>${x}</b>`, kosong: true, bayang: t < 1 }))], macam: semua.map((x, i) => ({ gambar: mukaTeks(x, CERAH[i]), serpih: [CERAH[i], '#fff'], x })), item: semua.map((_, m) => ({ m })), langkah: s.length, cek: (o, ke) => semua[o.m] === s[ke], ucap: ke => [s[ke], ''], isi: ke => ke + 1, akhir: [`${s.join('-')}. ${s.join('')}!`, `${en}!`] };
  },
  inggris(t) {
    const hewan = [['🐘', 'gajah', 'elephant'], ['🐟', 'ikan', 'fish'], ['🐢', 'kura-kura', 'turtle'], ['🐔', 'ayam', 'chicken'], ['🐄', 'sapi', 'cow'], ['🦆', 'bebek', 'duck'], ['🐎', 'kuda', 'horse']], daftar = t === 0 ? acak(BATU).map(b => ({ gambar: mukaBatu(b), serpih: [b[1], '#fff'], id: b[0], en: b[4], ubin: gambarBatu(b, 40) })) : acak(t === 1 ? BUAH : hewan).slice(0, 4).map(([e, id, en], i) => ({ gambar: mukaEmoji(e, CERAH[i]), serpih: [CERAH[i], '#fff'], id, en, ubin: `<b>${e}</b>` }));
    if (t === 3) { const d = daftar.slice(0, 2), item = d.flatMap((_, m) => [{ m, besar: 1.35, u: 'big' }, { m, besar: .78, u: 'small' }]), j = satu(item); return { kata: [`Smash the ${j.u} ${d[j.m].en}!`, `Tabrak ${d[j.m].id} yang ${j.u === 'big' ? 'besar' : 'kecil'}!`, { inggris: 1 }], ubin: [{ html: `<b class="kata">${j.u} ${d[j.m].en}</b>`, tanda: 1 }, { html: d[j.m].ubin, kosong: true }], macam: d, item, langkah: 1, cek: o => o.m === j.m && o.u === j.u, ucap: () => ['', `${j.u} ${d[j.m].en}`], isi: () => 1, akhir: [`${j.u === 'big' ? 'Besar' : 'Kecil'}!`, `Yes! The ${j.u} ${d[j.m].en}!`] }; }
    const urut = acak(daftar.map((_, i) => i)).slice(0, 2); return { kata: [`Smash the ${daftar[urut[0]].en} box!`, `Tabrak kotak ${daftar[urut[0]].id}!`, { inggris: 1 }], lanjut: ke => [`Now smash the ${daftar[urut[ke]].en} box!`, `Sekarang kotak ${daftar[urut[ke]].id}!`, { inggris: 1 }], ubin: urut.flatMap(i => [{ html: `<b class="kata">${daftar[i].en}</b>`, tanda: 1 }, { html: daftar[i].ubin, kosong: true }]), macam: daftar, item: daftar.map((_, m) => ({ m })), langkah: 2, cek: (o, ke) => o.m === urut[ke], ucap: ke => ['', daftar[urut[ke]].en], isi: ke => ke * 2 + 1, akhir: ['Bagus!', 'Well done!'] };
  },
  menara(t) {
    const n = t > 1 ? 4 : 3, tinggi = [1, 2, 3, 4, 5].slice(0, n), turun = t % 2 === 1, urut = turun ? [...tinggi].reverse() : tinggi, batang = k => `<b class="menara">${'<i></i>'.repeat(k)}</b>`;
    return { kata: turun ? ['Tabrak menara dari yang paling tinggi!', 'Smash the towers, tallest first!'] : ['Tabrak menara dari yang paling pendek!', 'Smash the towers, shortest first!'], ubin: urut.map(k => ({ html: batang(k), kosong: true })), macam: [{ gambar: mukaTeks('★', '#ffd23f'), serpih: ['#ffd23f', '#fff'] }], item: acak(tinggi).map(k => ({ m: 0, tumpuk: k })), langkah: n, cek: (o, ke) => o.tumpuk === urut[ke], ucap: ke => ke === 0 ? turun ? ['paling tinggi', 'the tallest'] : ['paling pendek', 'the shortest'] : ke === n - 1 ? turun ? ['paling pendek', 'the shortest'] : ['paling tinggi', 'the tallest'] : [turun ? 'lebih pendek' : 'lebih tinggi', turun ? 'shorter' : 'taller'], isi: ke => ke, akhir: turun ? ['Dari tinggi ke pendek!', 'From tall to short!'] : ['Dari pendek ke tinggi!', 'From short to tall!'] };
  }
};
export const JENIS_MISI = Object.keys(MISI);
export function buatMisi(jenis, t = T(jenis).nilai()) { return { jenis, tingkat: t, ...MISI[jenis](t) }; }

// Tembok Raksasa: satu kotak tidak cocok dengan polanya. Tabrak kotak itu, seluruh temboknya runtuh.
export function buatTembok(t = T('tembok').nilai()) {
  const q = LP.keliru(t, true), macam = bendaPola(t > 1 && Math.random() < .5 ? 'buah' : 'batu').slice(0, Math.max(...q.urut) + 1), i = q.keliru[0];
  return { jenis: 'tembok', tingkat: t, kata: ['Tembok Raksasa! Cari kotak yang tidak cocok dengan polanya!', 'Giant wall! Find the box that breaks the pattern!'], macam, urut: q.urut, keliru: i, satuan: q.bentuk.length, benar: macam[q.benar[i]], akhir: [`Betul! Harusnya ${macam[q.benar[i]].nama}. ${LP.aturan(q.bentuk, x => macam[x].nama, x => macam[x].en)[0]}!`, `Yes! It should be ${macam[q.benar[i]].en}!`] };
}

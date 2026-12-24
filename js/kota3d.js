// Kota di peta Indonesia. Setiap kota punya rintangan, soal, benda, warna, dan ikon sendiri.
// Menambah kota: tambah satu baris di KOTA dan satu gambar di ikon3d.js.
// rintangan: jembatan | angkat | tembok | gapura | teman | kabel | pinisi. soal: pola | jumlah | kata | inggris | banding | ukuran | kabel | layar.
// jalur, laut, jembatan, rakit, hias, kerumunan, dan cerita: susunan jalan khas kota (lihat Surabaya dan Makassar).
import { mulai as mulaiReli } from './reli3d.js';

const PANTAI = { kelapa: true, warna: { tanah: 0xd4ab72, gelap: 0x8f6238, rumput: 0x7fb95a, kabut: 0xd2f3fb } };
export const KOTA = {
  medan: { nama: 'Medan', pulau: ['Sumatra', 'Sumatra'], letak: [98.67, 3.58], ikon: '🐅', sapa: ['Ini Istana Maimun yang kuning.', 'This is the yellow Maimun Palace.'],
    rintangan: [['tembok', 'kata'], ['teman', 'jumlah'], ['jembatan', 'pola']], tema: { benda: ['☕', 'kopi', 'cups of coffee', 'gelas kopi'], simbol: [['🐅', 'harimau', 'tiger'], ['🐘', 'gajah', 'elephant'], ['🌴', 'palem', 'palm tree'], ['🍌', 'pisang', 'banana']], kata: [['☕', 'ko pi', 'coffee'], ['🐅', 'ha ri mau', 'tiger'], ['🍌', 'pi sang', 'banana'], ['🥥', 'ke la pa', 'coconut'], ['🐘', 'ga jah', 'elephant']] } },
  palembang: { nama: 'Palembang', pulau: ['Sumatra', 'Sumatra'], letak: [104.75, -2.98], ikon: '🌉', sapa: ['Jembatan Ampera ada di atas Sungai Musi.', 'Ampera Bridge goes over the Musi River.'],
    rintangan: [['angkat', 'pola'], ['teman', 'jumlah'], ['tembok', 'kata']], bata: ['#b01e3c', '#f0b429', '#7a1530', '#e8c25a'], tema: { benda: ['🐟', 'ikan', 'fish'], kata: [['🐟', 'i kan', 'fish'], ['⛵', 'pe ra hu', 'boat'], ['🌉', 'jem ba tan', 'bridge'], ['👑', 'mah ko ta', 'crown'], ['🍜', 'mi', 'noodles']].filter(k => k[1].includes(' ')) } },
  jakarta: { nama: 'Jakarta', pulau: ['Jawa', 'Java'], letak: [106.6, -6.2], ikon: '🚌', sapa: ['Ini Monas. Puncaknya berlapis emas.', 'This is Monas. The top is covered in gold.'],
    rintangan: [['tembok', 'kata'], ['angkat', 'inggris'], ['teman', 'jumlah']], bata: ['#e83e52', '#fffaf0'], tema: { benda: ['🚌', 'bus', 'buses'], kata: [['🚗', 'mo bil', 'car'], ['🛵', 'mo tor', 'scooter'], ['🚆', 'ke re ta', 'train'], ['🚲', 'se pe da', 'bicycle'], ['🚕', 'tak si', 'taxi'], ['🚓', 'po li si', 'police']] } },
  bandung: { nama: 'Bandung', pulau: ['Jawa', 'Java'], letak: [107.75, -7.05], ikon: '🍓', sapa: ['Ini Gedung Sate. Bandung dikelilingi gunung.', 'This is Gedung Sate. There are mountains all around.'], warna: { rumput: 0x5aa35c, bukit: [0x3f8a5a, 0x367c50, 0x4b9562, 0x418657], kabut: 0xdcEFf2, tajuk: 0x3b8f4c, tepi: 0x4f8f4c },
    rintangan: [['jembatan', 'pola'], ['gapura', 'ukuran'], ['teman', 'jumlah']], tema: { benda: ['🍓', 'stroberi', 'strawberries'], kata: [['🍓', 'stro be ri', 'strawberry'], ['🥛', 'su su', 'milk'], ['👟', 'se pa tu', 'shoes'], ['🌼', 'bu nga', 'flower']] }, khas: { ukuran: { benda: ['⛰️', 'gunung', 'mountain'] } } },
  yogyakarta: { nama: 'Yogyakarta', pulau: ['Jawa', 'Java'], letak: [110.37, -7.8], ikon: '🥁', sapa: ['Di dekat sini ada candi batu. Kain batik punya pola.', 'There are stone temples nearby. Batik cloth has patterns.'], warna: { tanah: 0xa08a72, gelap: 0x5b4a3c, lumpur: 0x332a24 }, warnaGapura: 0x8e8a86,
    rintangan: [['gapura', 'pola'], ['jembatan', 'kata'], ['teman', 'jumlah']], tema: { benda: ['🥁', 'gendang', 'drums'], simbol: [['🌸', 'bunga', 'flower'], ['🍃', 'daun', 'leaf'], ['🦋', 'kupu-kupu', 'butterfly'], ['☁️', 'awan', 'cloud']], kata: [['🥁', 'gen dang', 'drum'], ['🐎', 'ku da', 'horse'], ['🍛', 'na si', 'rice'], ['🤴', 'ra ja', 'king'], ['🎩', 'to pi', 'hat']] } },
  surabaya: { nama: 'Surabaya', pulau: ['Jawa', 'Java'], letak: [112.75, -7.27], ikon: '🦈', sapa: ['Kita akan menyeberang Jembatan Suramadu!', 'We will cross the Suramadu Bridge!'],
    rintangan: [['tembok', 'kata'], ['teman', 'banding'], ['kabel', 'kabel']], tema: { lawan: [['🦈', 'hiu', 'sharks'], ['🐊', 'buaya', 'crocodiles']], kata: [['🦈', 'hi u', 'shark'], ['🐊', 'bu a ya', 'crocodile'], ['🚢', 'ka pal', 'ship'], ['🦐', 'u dang', 'shrimp'], ['🦸', 'pah la wan', 'hero'], ['🐄', 'sa pi', 'cow']] },
    musikLanjut: [137, 'madura'], peti: 'kontainer', namaTembok: ['peti kemasnya', 'containers'], bata: ['#d8283c', '#1f7fd0', '#f0a51e', '#2f9e6a'], tempatIkon: [10], warna: { bukit: [0x6f9a4e, 0x7ba558, 0x688f48, 0x86ad60] },
    jalur: { X: [30, 57, 99], TURBO: 114, LOMPAT: [119.5, 123.5], TUMPUK: null, AKHIR: 184, UJUNG: 206, GUNDUK: [[9, 2.8, .6], [17, 2.4, .8], [42, 2.8, .95], [48.5, 2.2, .55], [147, 2, .3], [168, 2.2, .35]], KUBANG: [[20.5, 24.5]] },
    laut: { muka: -1.7, daftar: [[75, 137]], warna: [0x1c7fa8, 0x6fcfd0] }, jembatan: { awal: 70, akhir: 123.5, tinggi: 1.5, celah: [96.3, 101.7], menara: [87, 111] }, pandang: [[70, 112, 1.42], [146, 178, 1.2]],
    hias: { gedung: Array.from({ length: 17 }, (_, i) => [-14 + i * 4.7, -21 - (i * 5 % 4) * 2.4, 3 + i % 3 * .7, 6 + (i * 7 % 5) * 2.3]), derek: [[24, -12, 0xd8283c], [37, -13.5, 0xf0a51e], [47, -12.5, 0x1f7fd0]], feri: [[90, -24, .8, 0x1f7fd0], [118, -38, -.7, 0xd8283c]], perahu: [[80, -10, .1, 1.2], [91, -17, -.15, 1.5], [103, -16, .2, 1.5], [116, -10, 0, 1.2], [128, -7, .1, 1.1], [131.5, -10, -.2, 1.2]], karapan: 146 },
    kerumunan: [[17, 8, 6], [38, 8, 6], [66, 7, 5], [146, 8, 7, -10.6], [158, 9, 8, -10.8], [170, 9, 8, -10.6]],
    ajak: [['Tahan Gas! Kita ke pelabuhan!', 'Hold Go! To the harbor!'], ['Tahan Gas, terobos lumpurnya!', 'Hold Go, drive through the mud!'], ['Tahan Gas! Naik ke Jembatan Suramadu!', 'Hold Go! Up to the Suramadu Bridge!']],
    cerita: [[78, ['Lihat, laut! Suramadu menghubungkan Surabaya dan Madura.', 'Look, the sea! This bridge links Surabaya and Madura.']], [144, ['Kita sampai di Madura! Balapan dengan karapan sapi!', 'We are on Madura! Race the bulls!']]] },
  denpasar: { nama: 'Denpasar', pulau: ['Bali', 'Bali'], letak: [115.2, -8.62], ikon: '🌺', sapa: ['Gapura Bali terbelah dua. Banyak turis datang ke sini.', 'Bali gates are split in two. Many visitors come here.'], ...PANTAI, warnaGapura: 0xb8603f,
    rintangan: [['gapura', 'inggris'], ['teman', 'banding'], ['tembok', 'inggris']], tema: { lawan: [['🐢', 'penyu', 'turtles'], ['🐒', 'monyet', 'monkeys']], kata: [['🌺', 'bu nga', 'flower'], ['🏖️', 'pan tai', 'beach'], ['🐢', 'pe nyu', 'turtle'], ['🐒', 'mo nyet', 'monkey'], ['🌊', 'om bak', 'wave'], ['☀️', 'ma ta ha ri', 'sun']] } },
  labuanbajo: { nama: 'Labuan Bajo', pulau: ['Flores', 'Flores'], letak: [119.95, -8.55], ikon: '🦎', sapa: ['Dari sini kita naik kapal melihat komodo.', 'From here we take a boat to see Komodo dragons.'], kelapa: true, warna: { rumput: 0xc6b65c, bukit: [0xb8a54e, 0xa99845, 0xc4b058, 0xb09e4a], tajuk: 0x86a344, tepi: 0xb9a850, tanah: 0xcda068, gelap: 0x85582f, kabut: 0xe6f4f4, semak: [0xc9b14e, 0xb49a3e, 0xd8c468] },
    rintangan: [['jembatan', 'ukuran'], ['angkat', 'kata'], ['teman', 'banding']], tema: { benda: ['🦎', 'komodo', 'Komodo dragon'], lawan: [['🐃', 'kerbau', 'buffaloes'], ['🦌', 'rusa', 'deer']], kata: [['🦎', 'ko mo do', 'Komodo dragon'], ['🏝️', 'pu lau', 'island'], ['🐟', 'i kan', 'fish'], ['🦌', 'ru sa', 'deer'], ['🐃', 'ker bau', 'buffalo']] } },
  pontianak: { nama: 'Pontianak', pulau: ['Kalimantan', 'Borneo'], letak: [109.34, 0], ikon: '🍊', sapa: ['Garis khatulistiwa lewat di kota ini.', 'The equator runs through this city.'], warna: { tanah: 0xa8683f, gelap: 0x633519 },
    rintangan: [['angkat', 'banding'], ['teman', 'jumlah'], ['jembatan', 'kata']], tema: { benda: ['🍊', 'jeruk', 'oranges'], lawan: [['🍊', 'jeruk', 'oranges'], ['🍌', 'pisang', 'bananas']], kata: [['🍊', 'je ruk', 'orange'], ['🌧️', 'hu jan', 'rain'], ['🌳', 'po hon', 'tree'], ['🛶', 'sam pan', 'canoe'], ['🐒', 'mo nyet', 'monkey']] } },
  makassar: { nama: 'Makassar', pulau: ['Sulawesi', 'Sulawesi'], letak: [119.5, -5.13], ikon: '⛵', sapa: ['Siap-siap berlumpur, lalu terjun ke laut!', 'Get muddy, then jump into the sea!'], ...PANTAI, warna: { ...PANTAI.warna, lumpur: 0x3b2110, gelap: 0x7a4c2a },
    rintangan: [['teman', 'jumlah'], ['pinisi', 'layar'], ['tembok', 'kata']], tema: { benda: ['🐟', 'ikan', 'fish'], kata: [['🐙', 'gu ri ta', 'octopus'], ['🦐', 'u dang', 'shrimp'], ['🦀', 'ke pi ting', 'crab'], ['🐚', 'ke rang', 'shell'], ['⛵', 'pe ra hu', 'boat']] },
    peti: 'kayu', namaTembok: ['peti ikannya', 'fish crates'], bata: ['#d9a25e', '#c98d4a', '#e3b574', '#b97c3e'], tempatIkon: [],
    jalur: { X: [27, 74, 115], TURBO: 129, LOMPAT: [134, 138], TUMPUK: null, AKHIR: 190, UJUNG: 212, GUNDUK: [[8.5, 2.6, .7], [23, 2, .4], [47.5, 3, 1.25], [107, 2, .5], [161, 2.2, .3], [177, 2.4, .45]], KUBANG: [[13, 19], [37.5, 42.5], [165, 170]] },
    laut: { muka: -1.05, daftar: [[50, 100], [139.8, 151]], warna: [0x1489bd, 0x63dccf] }, rakit: [[88, 92.5, .75]], pandang: [[52, 66, 1.18], [84, 97, 1.16]],
    hias: { karst: [[46, -21, 4, 9], [55, -24, 5.5, 13], [62, -19, 3, 7.5], [69, -26, 6, 15], [78, -22, 4, 10], [86, -27, 6.5, 14], [94, -21, 3.6, 8.5], [101, -26, 5, 12], [64, -34, 7, 17], [82, -36, 8, 18]], pinisi: [[60, -13, 1.05, .25], [93, -14.5, 1.15, -.2]], perahu: [[56, -7.4, .1, 1.1], [66, -8.6, -.1, 1.2], [96, -7, .15, 1.1], [143, -6.8, 0, 1.1], [146.5, -8.6, .2, 1.1]], pelampung: [[53, 66], [84, 98]] },
    kerumunan: [[14, 8, 6], [39, 8, 6], [106, 7, 5], [122, 8, 6], [157, 9, 7]],
    ajak: [['Tahan Gas, terobos lumpurnya!', 'Hold Go, drive through the mud!'], ['Tahan Gas! Kita terjun ke laut!', 'Hold Go! Into the sea!'], ['Tahan Gas! Berenang ke pantai!', 'Hold Go! Swim to the beach!']],
    cerita: [[152, ['Hebat, laut kecilnya terlewati!', 'Great, you jumped over the water!']]] },
  ambon: { nama: 'Ambon', pulau: ['Maluku', 'Maluku'], letak: [128.2, -3.75], ikon: '🎸', sapa: ['Ambon kota musik. Ini Gong Perdamaian.', 'Ambon is a city of music. This is the Peace Gong.'], ...PANTAI,
    rintangan: [['jembatan', 'pola'], ['gapura', 'inggris'], ['tembok', 'jumlah']], tema: { benda: ['🎺', 'terompet', 'trumpets'], simbol: [['🎸', 'gitar', 'guitar'], ['🥁', 'gendang', 'drum'], ['🎺', 'terompet', 'trumpet'], ['🎻', 'biola', 'violin']], kata: [['🎸', 'gi tar', 'guitar'], ['🥁', 'gen dang', 'drum'], ['🎺', 'te rom pet', 'trumpet'], ['🎻', 'bi o la', 'violin'], ['🎹', 'pi a no', 'piano']] } },
  jayapura: { nama: 'Jayapura', pulau: ['Papua', 'Papua'], letak: [140.3, -2.85], ikon: '🦜', sapa: ['Ini Jembatan Youtefa yang merah. Papua rumah burung cenderawasih.', 'This is the red Youtefa Bridge. Papua is home to birds of paradise.'], warna: { rumput: 0x4f9a48, bukit: [0x2f7a45, 0x2a6d3e, 0x38864d, 0x317947], tajuk: 0x2f8a3f, tanah: 0xb0693c, gelap: 0x6b3518, tepi: 0x458a3f },
    rintangan: [['gapura', 'inggris'], ['teman', 'pola'], ['angkat', 'ukuran']], tema: { benda: ['🦜', 'burung', 'bird'], simbol: [['🦜', 'burung', 'bird'], ['🌳', 'pohon', 'tree'], ['🐸', 'katak', 'frog'], ['🌈', 'pelangi', 'rainbow']], kata: [['🦜', 'bu rung', 'bird'], ['🐸', 'ka tak', 'frog'], ['🌈', 'pe la ngi', 'rainbow'], ['🍠', 'u bi', 'sweet potato'], ['🌳', 'po hon', 'tree']] } }
};
for (const id in KOTA) KOTA[id].id = id;

const KUNCI = 'garasi-kilat-peta';
export function catatan() { try { const s = JSON.parse(localStorage.getItem(KUNCI)); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; } catch { return {}; } }
export const punyaStempel = id => catatan()[id] > 0, banyakStempel = () => Object.keys(KOTA).filter(punyaStempel).length;
export function simpanCatatan(isi) { try { localStorage.setItem(KUNCI, JSON.stringify({ ...catatan(), ...isi })); } catch { /* tetap bisa main */ } }
export const kotaDipilih = () => { const q = new URLSearchParams(location.search).get('kota'), s = catatan().akhir; return Object.hasOwn(KOTA, q) ? q : Object.hasOwn(KOTA, s) ? s : 'jakarta'; };

export function mulai() {
  const id = kotaDipilih(), k = KOTA[id]; simpanCatatan({ akhir: id });
  mulaiReli({ ...k, nama: [k.nama, k.nama], ikonKota: id, rintangan: k.rintangan.map(([r, j]) => [r, j, k.khas?.[j]]),
    salam: [`Selamat datang di ${k.nama}! ${k.sapa[0]}`, `Welcome to ${k.nama}! ${k.sapa[1]}`],
    tuntas() { const baru = !punyaStempel(id); simpanCatatan({ [id]: (catatan()[id] || 0) + 1 }); return baru ? [`Kamu dapat stempel ${k.nama}!`, `You got the ${k.nama} stamp!`] : null; } });
}

// Kota di peta Indonesia. Setiap kota punya rintangan, soal, benda, warna, dan ikon sendiri.
// Menambah kota: tambah satu baris di KOTA dan satu gambar di ikon3d.js.
// rintangan: jembatan | angkat | tembok | gapura | teman. soal: pola | jumlah | kata | inggris | banding | ukuran.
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
  surabaya: { nama: 'Surabaya', pulau: ['Jawa', 'Java'], letak: [112.75, -7.27], ikon: '🦈', sapa: ['Lambangnya ikan hiu dan buaya. Surabaya Kota Pahlawan.', 'Its symbol is a shark and a crocodile. It is the City of Heroes.'],
    rintangan: [['jembatan', 'banding'], ['tembok', 'kata'], ['angkat', 'ukuran']], tema: { benda: ['🚢', 'kapal', 'ship'], lawan: [['🦈', 'hiu', 'sharks'], ['🐊', 'buaya', 'crocodiles']], kata: [['🦈', 'hi u', 'shark'], ['🐊', 'bu a ya', 'crocodile'], ['🚢', 'ka pal', 'ship'], ['🦐', 'u dang', 'shrimp'], ['🦸', 'pah la wan', 'hero']] } },
  denpasar: { nama: 'Denpasar', pulau: ['Bali', 'Bali'], letak: [115.2, -8.62], ikon: '🌺', sapa: ['Gapura Bali terbelah dua. Banyak turis datang ke sini.', 'Bali gates are split in two. Many visitors come here.'], ...PANTAI, warnaGapura: 0xb8603f,
    rintangan: [['gapura', 'inggris'], ['teman', 'banding'], ['tembok', 'inggris']], tema: { lawan: [['🐢', 'penyu', 'turtles'], ['🐒', 'monyet', 'monkeys']], kata: [['🌺', 'bu nga', 'flower'], ['🏖️', 'pan tai', 'beach'], ['🐢', 'pe nyu', 'turtle'], ['🐒', 'mo nyet', 'monkey'], ['🌊', 'om bak', 'wave'], ['☀️', 'ma ta ha ri', 'sun']] } },
  labuanbajo: { nama: 'Labuan Bajo', pulau: ['Flores', 'Flores'], letak: [119.95, -8.55], ikon: '🦎', sapa: ['Dari sini kita naik kapal melihat komodo.', 'From here we take a boat to see Komodo dragons.'], kelapa: true, warna: { rumput: 0xc6b65c, bukit: [0xb8a54e, 0xa99845, 0xc4b058, 0xb09e4a], tajuk: 0x86a344, tepi: 0xb9a850, tanah: 0xcda068, gelap: 0x85582f, kabut: 0xe6f4f4, semak: [0xc9b14e, 0xb49a3e, 0xd8c468] },
    rintangan: [['jembatan', 'ukuran'], ['angkat', 'kata'], ['teman', 'banding']], tema: { benda: ['🦎', 'komodo', 'Komodo dragon'], lawan: [['🐃', 'kerbau', 'buffaloes'], ['🦌', 'rusa', 'deer']], kata: [['🦎', 'ko mo do', 'Komodo dragon'], ['🏝️', 'pu lau', 'island'], ['🐟', 'i kan', 'fish'], ['🦌', 'ru sa', 'deer'], ['🐃', 'ker bau', 'buffalo']] } },
  pontianak: { nama: 'Pontianak', pulau: ['Kalimantan', 'Borneo'], letak: [109.34, 0], ikon: '🍊', sapa: ['Garis khatulistiwa lewat di kota ini.', 'The equator runs through this city.'], warna: { tanah: 0xa8683f, gelap: 0x633519 },
    rintangan: [['angkat', 'banding'], ['teman', 'jumlah'], ['jembatan', 'kata']], tema: { benda: ['🍊', 'jeruk', 'oranges'], lawan: [['🍊', 'jeruk', 'oranges'], ['🍌', 'pisang', 'bananas']], kata: [['🍊', 'je ruk', 'orange'], ['🌧️', 'hu jan', 'rain'], ['🌳', 'po hon', 'tree'], ['🛶', 'sam pan', 'canoe'], ['🐒', 'mo nyet', 'monkey']] } },
  makassar: { nama: 'Makassar', pulau: ['Sulawesi', 'Sulawesi'], letak: [119.5, -5.13], ikon: '⛵', sapa: ['Kapal pinisi punya tujuh layar.', 'A pinisi ship has seven sails.'], ...PANTAI, air: true, warna: { ...PANTAI.warna, lumpur: 0x1f6f96 },
    rintangan: [['angkat', 'jumlah'], ['jembatan', 'kata'], ['teman', 'ukuran']], tema: { benda: ['🐟', 'ikan', 'fish'], kata: [['🐙', 'gu ri ta', 'octopus'], ['🦐', 'u dang', 'shrimp'], ['🦀', 'ke pi ting', 'crab'], ['🐚', 'ke rang', 'shell'], ['⛵', 'pe ra hu', 'boat']] }, khas: { ukuran: { benda: ['⛵', 'kapal', 'boat'] } } },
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

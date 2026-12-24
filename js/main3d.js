// Pintu masuk permainan khusus: main3d.html?main=durian | inggris | landak | paus | komodo | trek
const DAFTAR = { durian: ['Gerbang Kata', './ajar-baca.js'], inggris: ['Balon Inggris', './ajar-inggris.js'], landak: ['Hitung Daun', './ajar-landak.js'], paus: ['Terapung?', './ajar-paus.js'], komodo: ['Jembatan Pola', './ajar-komodo.js'], trek: ['Trek Lumpur', './trek3d.js'] };
const id = new URLSearchParams(location.search).get('main'), [judul, berkas] = DAFTAR[Object.hasOwn(DAFTAR, id) ? id : 'landak'];
document.getElementById('judul').textContent = judul; document.title = judul + ' - Garasi Kilat';
try { (await import(berkas)).mulai(); } catch (e) {
  console.error(e);
  document.getElementById('kabar3d').innerHTML = 'Perangkat ini belum bisa menampilkan 3D.<br>Coba perangkat atau browser lain, ya!';
}

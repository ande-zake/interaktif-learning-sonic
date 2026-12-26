// Pintu masuk permainan khusus: main3d.html?main=durian | inggris | landak | paus | komodo | trek | sirkuit | stadion | jelajah | bengkel | pola | reli | peta | kota&kota=jakarta
const DAFTAR = { durian: ['Gerbang Kata', './ajar-baca.js'], inggris: ['Balon Inggris', './ajar-inggris.js'], landak: ['Hitung Daun', './ajar-landak.js'], paus: ['Terapung?', './ajar-paus.js'], komodo: ['Jembatan Pola', './ajar-komodo.js'], trek: ['Trek Lumpur', './trek3d.js'], sirkuit: ['Sirkuit Mainan', './sirkuit3d.js'], stadion: ['Stadion Remuk', './stadion3d.js'], jelajah: ['Turun ke Pantai', './jelajah3d.js'], bengkel: ['Bengkel Hias', './bengkel3d.js'], pola: ['Bengkel Pola', './pola3d.js'], reli: ['Reli Rawa', './reli3d.js'], peta: ['Peta Indonesia', './peta3d.js'], kota: ['Reli Kota', './kota3d.js'] };
const id = new URLSearchParams(location.search).get('main'), [judul, berkas] = DAFTAR[Object.hasOwn(DAFTAR, id) ? id : 'landak'];
document.getElementById('judul').textContent = judul; document.title = judul + ' - Garasi Kilat';
if (id === 'kota') { const a = document.querySelector('header a'); a.href = 'main3d.html?main=peta'; a.textContent = '🗺️ Peta'; }
try {
  const m = await import(berkas); m.mulai();
  if (id === 'kota') { const n = m.KOTA[m.kotaDipilih()].nama; document.getElementById('judul').textContent = n; document.title = n + ' - Garasi Kilat'; }
} catch (e) {
  console.error(e);
  document.getElementById('kabar3d').innerHTML = 'Perangkat ini belum bisa menampilkan 3D.<br>Coba perangkat atau browser lain, ya!';
}

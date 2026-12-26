# Garasi Kilat

Game belajar berbasis web untuk anak 3–6 tahun: merakit mobil, menebak jarak luncur, dan mengenal angka.

- `index.html`: garasi 3D berisi dua belas truk, masing-masing dengan kekuatan NOS sendiri
- `luncur3d.html`: lintasan luncur 3D dengan tebakan bendera 1–10
- `main3d.html?main=durian`: membaca huruf dan suku kata bersama Si Durian
- `main3d.html?main=inggris`: kosakata bahasa Inggris dengan balon (warna, hewan, angka, makanan, kendaraan, frasa)
- `main3d.html?main=landak`: berhitung daun 1–10 bersama Landak
- `main3d.html?main=paus`: menebak benda terapung atau tenggelam bersama Paus
- `main3d.html?main=komodo`: melengkapi pola batu bersama Komodo
- `main3d.html?main=sirkuit`: pilih trek berputar (loop, angka delapan, menara spiral, bukit), dua putaran bersoal. Truk melaju sendiri dan anak menjawab tantangan rintangan dengan satu tombol: ketuk di lumpur, klakson untuk naga, tunggu lampu hijau di palu dan hiu, tahan untuk loop, lompat untuk api dan bintang. Ada juga Trek Buatanku: anak merangkai sampai delapan kepingan sendiri. `&trek=loop` langsung ke satu trek
- `main3d.html?main=stadion`: Stadion Remuk. Truk mengikuti jari dan menghancurkan kotak, mobil tua, ban, dan kerucut. Kotak yang ditabrak adalah jawabannya: lanjutkan pola, hitung mobil, susun suku kata, perintah bahasa Inggris, urutkan menara, dan Tembok Raksasa. Penonton yang ramai membuka tombol jurus, yang keluar setelah kode polanya dilanjutkan. Empat stadion: tanah, salju, pantai, malam (`&stadion=salju`). Arenanya luas, dengan 11 tempat tantangan: Lingkaran Pola, Naga Lapar, Lompat Mobil, Cuci Truk, Mulut Hiu, Sungai Lava, Jungkat-jungkit, Boling, Jalan Piano, Tulis Huruf, dan Rute Pola. Setiap ronde mengunjungi satu wilayah dan dua tempatnya. Main Bebas membuka semua tempat tanpa pertanyaan. Setiap ronde memberi satu mur emas
- `main3d.html?main=jelajah`: Turun ke Pantai. Truk keluar dari garasi, menuruni kampung, menyelam di laut, lewat gua naga, lalu pulang. Tuas dan tombol transparan (Lompat, NOS, Klakson, Putar), bisa juga dengan jari, papan ketik, atau gamepad. Lima gerbang soal yang tingkatnya menyesuaikan
- `main3d.html?main=bengkel`: Bengkel Hias. Mur emas membuka motif badan, velg, dan jejak ban. Motif kain daerah terbuka dari kota yang sudah selesai di peta. Di Bengkel Cat anak menyusun polanya sendiri dari 2 sampai 4 stempel, gratis
- `main3d.html?main=trek`: trek lumpur dan gundukan untuk monster truck
- `main3d.html?main=pola`: Bengkel Pola, tujuh permainan pola. Langsung ke satu permainan: `&pola=buatan`, `jejak`, `montir`, `konvoi`, `klakson`, `tumpukan`, atau `kembar`
- `main3d.html?main=reli`: Reli Rawa, tiga rintangan lumpur dengan soal pola, penjumlahan, dan membaca
- `main3d.html?main=peta`: peta Indonesia 3D dengan 20 kota. Geser untuk menjelajah, cubit untuk mendekat, ketuk kota untuk memilih
- `main3d.html?main=kota&kota=jakarta`: tantangan satu kota
- `docs/RANCANGAN.md`: riset dan rancangan
- `docs/RISET-KOTA.md`: riset ciri khas 20 kota, suara NOS, lompatan terbang, dan penonton
- `docs/konsep-reli-lumpur.html`: konsep awal Reli Rawa dan NOS
- `docs/konsep-arena-luas.html`: konsep awal Arena Raksasa di Stadion Remuk

Semua tokoh, mobil, dan lintasan adalah karya orisinal. Tanpa iklan, akun, atau pelacak.

## Menjalankan di komputer

```
python -m http.server 8123 --bind 127.0.0.1
```

Lalu buka `http://localhost:8123`.

Sebelum commit, jalankan `sh alat/cek.sh` (periksa penulisan kode), lalu `python alat/versi.py` supaya browser mengambil file terbaru. Alat uji di konsol browser: `ujiReli()` (`alat/uji-reli.js`) memainkan satu reli, `ujiSemua([['kota','surabaya','naga',1]])` memainkan banyak kota dan truk, `foto(x)` (`alat/uji-sampai.js`) berhenti di satu titik, `tegak('medan', [[62, 'tanya']])` (`alat/uji-tegak.js`) menampilkan layar HP tegak, `ujiSoal()` (`alat/uji-soal.js`) memeriksa ratusan soal, `fotoKota()` dan `film()` (`alat/uji-kota.js`) menyusun gambar adegan satu kota, `ujiPola('jejak', 5, 1)` (`alat/uji-pola.js`) memainkan satu permainan Bengkel Pola, `ujiTingkat('jejak')` memainkannya di semua tingkat, dan `ujiBerat()` mengukur lama menggambar satu bingkai.

Menambah kota: tambah satu baris di `js/kota3d.js`, satu gambar di `js/ikon3d.js`, dan satu lagu di `js/musik3d.js`. Susunan jalan sendiri memakai `jalur`, `laut`, `jembatan`, `rakit`, dan `hias` ditambah `naik` (lereng), `perahuPijak`, `pantul`, `gua`, `surya`, `malam` (langit malam), `selam` (bawah laut), `apung` (jalan terapung), dan `belakang` (kamera di belakang truk). Pemandangan tiap kota ada di `js/dunia3d.js` dan `js/dunia-lanjut3d.js`, rintangan khas di `js/rintangan3d.js`, benda besar di `js/khas3d.js`, dan hewan serta perahu di `js/makhluk3d.js`. Menambah kekuatan: tambah satu isi di `KUASA`, `js/kuasa3d.js`, dan suaranya di `js/suara-kuasa3d.js`.

Sirkuit: mesin jalan melengkung di `js/jalur3d.js`, rintangan di `js/rintang3d.js`, daftar trek di `js/sirkuit3d.js`, kepingan untuk Trek Buatanku di `js/rakit3d.js`, alur soal di `js/tanya3d.js`. Uji dengan `ujiSirkuit('loop', { salah: 1, cara: 'asal' })` atau `tertutup('menara')` dari `alat/uji-sirkuit.js`.

Stadion: alur dan kemudi di `js/stadion3d.js`, isi misi di `js/misi3d.js`, aturan jurus di `js/jurus3d.js`, fisika truk berat (pegas, roda memanjat, kemudi) di `js/berat3d.js`, mobil penyok di `js/rongsok3d.js`, benda kaku dan pecah di `js/remuk3d.js`, arena di `js/gelanggang3d.js`. Arena Raksasa: ukuran, dinding, landaian, dan pencari jalan di `js/ukuran-raksasa3d.js`, bangunannya di `js/dunia-raksasa3d.js` dan `js/dunia-kanan3d.js`, tantangannya di `js/aksi3d.js` (satu naskah per tempat, maju satu bingkai setiap `yield`), garis huruf di `js/huruf-ban3d.js`, penggabung benda diam di `js/gabung3d.js`. Skin di `js/skin3d.js` (ditempel lewat `berlubang` di `js/durian3d.js`, jadi berlaku untuk semua truk), mur dan pilihan skin di `js/hadiah3d.js` (localStorage `garasi-kilat-hadiah`), lemarinya di `js/bengkel3d.js`. Uji dengan `ujiStadion('tanah', { cara: 'salah' })`, `ujiMisi('pola', 40, 2)`, `bebanStadion()`, dan `await ujiTrukStadion(['naga'])` dari `alat/uji-stadion.js` (muat `alat/uji-sirkuit.js` lebih dulu dan `alat/uji-arena.js` sesudahnya). Tantangan: `ujiAksi('cincin', { t: 1, cara: 'salah' })` dan `lembarAksi(['naga', 'hiu'])`; angka terjepit harus 0. Kemudi jari: muat `alat/uji-kemudi.js`, lalu `ujiKemudi()`, `ujiJalur()`, `ujiHalus()`, `ujiRuang()`, `ujiDiam()`, dan `ujiJelajah(6)`; tersangkut harus "tidak ada". Bobot truk dan kamera: `adeganBerat(barisMobil(3))`, `filmStadion(...)`, `kameraStadion()` dari `alat/uji-bobot.js`.

Aturan pola (tanpa gambar) ada di `js/logika-pola3d.js`, ruang Bengkel Pola di `js/pola3d.js`, ketujuh permainannya di `js/pola-main3d.js`, dan salinan truk ringan untuk konvoi di `js/ringkas3d.js`.

Musik tiap kota ada di `js/musik3d.js`. Melodinya dikarang sendiri; yang meniru daerah hanya warna bunyi dan tangga nadanya. Tombol suara berputar: 🎵 musik dan suara, 🔊 suara saja, 🔇 diam.

Garis pantai di peta digambar sendiri dan disederhanakan, jadi bukan acuan geografi.

Permainan 3D berbicara dalam bahasa Indonesia dan Inggris. Tombol 🗣️ di garasi 3D mengganti pilihannya.

Pustaka: [three.js](https://threejs.org) 0.187, lisensi MIT (`vendor/three/LICENSE`).

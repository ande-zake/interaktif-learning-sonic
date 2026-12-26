# Rancangan: Kancil Kilat

Game belajar berbasis web untuk anak 3–6 tahun. Status: rancangan, dengan contoh awal Garasi Kilat di `index.html`. Tanggal: 24 Desember 2026.

## 1. Ringkasan

| Hal | Keputusan |
|---|---|
| Ide inti | Lari kencang dan balap mobil. Belajar adalah cara bermainnya, bukan kuis di sela permainan |
| Usia | 3–6 tahun, dibagi 3 tingkat. Di bawah 2 tahun tidak disarankan |
| Pelajaran | Membaca, menulis, matematika, Inggris, sains, pengetahuan umum, karakter dan kebiasaan baik |
| Durasi | Satu sesi sekitar 10 menit, batas harian diatur orang tua |
| Perangkat | Tablet dan HP (utama), laptop (pendukung) |
| Teknologi | HTML, CSS, JavaScript murni, Canvas 2D. Tanpa server dan tanpa proses build |
| Hosting | GitHub Pages |
| Data | Hanya di perangkat. Tanpa akun, iklan, pelacak, atau pembelian |

### Mengapa bukan Sonic atau Hot Wheels langsung

Keduanya karakter dan merek milik pihak lain, dan situs di GitHub Pages terbuka untuk umum. Game ini memakai tokoh, nama, dunia, level, dan musik sendiri. Yang diambil hanya jenis keseruannya:

| Yang disukai anak | Wujudnya di game ini |
|---|---|
| Lari sangat kencang | Kiko si kancil, dengan jejak cahaya saat melesat |
| Lintasan meliuk dan loncatan | Jalur bambu, akar pohon, dan pelangi |
| Mengumpulkan benda | Biji cahaya, yang sekaligus menjadi bahan berhitung |
| Koleksi mobil | Garasi berisi mobil rancangan sendiri yang bisa dirakit dan diwarnai |
| Mengalahkan rintangan | Kabut Lupa yang mencuri huruf dan warna. Tidak ada kekerasan |

## 2. Temuan riset dan dampaknya

| Temuan | Dampak pada rancangan |
|---|---|
| Aplikasi mendidik bila anak aktif berpikir, tetap fokus, materinya bermakna, dan ada interaksi sosial [1] | Setiap game diuji dengan empat syarat ini |
| Audit 124 aplikasi anak: skor umumnya rendah, dan aplikasi gratis lebih banyak gangguan [2] | Tidak ada iklan, pop-up, atau animasi hadiah yang memotong pelajaran |
| Materi yang menyatu dengan mekanik game diteliti pada 58 anak dan mendukung hasil belajar [3]. Studi lanjutan mempertanyakan apakah penyebabnya motivasi [4] | Jawaban adalah aksi di game: memilih jalur, mengisi bahan bakar, menyusun jembatan |
| Dalam bahasa Indonesia, fonem adalah unit utama membaca awal, dan suku kata juga penting [5] | Urutan: bunyi huruf, lalu suku kata, lalu kata |
| Pada GraphoGame Indonesia, kemajuan terkait kelancaran membaca hanya pada anak yang pengetahuan hurufnya sudah cukup [6] | Suku kata baru terbuka setelah huruf dasarnya dikuasai |
| Papan angka lurus membantu pemahaman angka anak prasekolah. Versi melingkar tidak [7] | Lintasan angka selalu lurus, kiri ke kanan |
| Latihan menulis tangan cenderung lebih baik daripada mengetik untuk mengenal huruf. Belum ditemukan studi khusus tentang menjiplak dengan jari [8] | Menulis berarti menjiplak, bukan mengetik. Ada lembar cetak untuk latihan pensil |
| Target sentuh anak minimal 2 × 2 cm [9] | Tombol besar, cukup ketuk dan geser |
| Usia 2–6 tahun: layar maksimal sekitar 1 jam per hari dan didampingi [10] | Sesi pendek dengan akhir yang jelas, ditambah misi tanpa layar |
| Kurikulum PAUD Fase Fondasi memadukan nilai agama dan budi pekerti, jati diri, serta dasar literasi dan STEAM [11] | Peta kompetensi di bagian 4. Bukan latihan akademik yang dipaksakan |

Batas riset: sebagian besar dibaca dari ringkasan pencarian, bukan naskah penuh. Angka 1 jam berasal dari pemberitaan yang mengutip dokter anak, bukan dokumen IDAI langsung.

## 3. Dunia dan alur

**Cerita.** Kabut Lupa menyelimuti Pulau Kilat, sehingga huruf, angka, dan warna hilang. Kiko si kancil dan teman-temannya memulihkan pulau itu.

**Tokoh**

- **Kiko**, kancil oranye dengan syal hijau toska. Cepat dan penasaran.
- **Momo**, burung hantu yang memberi petunjuk suara.
- **Beni**, badak yang merawat Garasi Kilat.
- **Lulu**, penyu yang berbicara bahasa Inggris.

**Enam wilayah**

| Wilayah | Pelajaran | Suasana |
|---|---|---|
| Hutan Huruf | Membaca | Pepohonan bercahaya |
| Pantai Pasir | Menulis | Pasir yang bisa digores |
| Sirkuit Angka | Matematika | Lintasan balap |
| Pelabuhan Hello | Inggris | Kapal dan pasar |
| Bukit Coba-Coba | Sains | Laboratorium terbuka |
| Kota Nusantara | Pengetahuan umum dan kebiasaan baik | Kota warna-warni |

**Satu sesi, sekitar 10 menit**

1. Sapaan dan pilih teman bermain (30 detik).
2. Pemanasan dengan materi yang sudah dikuasai (1 menit).
3. Dua permainan utama. Satu dipilih sistem, satu dipilih anak (6 menit).
4. Lari bebas tanpa soal sebagai perayaan (1 menit).
5. Garasi: pasang atau warnai bagian mobil (1 menit).
6. Kiko mengantuk, lalu memberi misi tanpa layar, misalnya "cari 3 benda bulat di rumah".

## 4. Kurikulum

Usia hanya patokan awal. Tingkat ditentukan oleh kemampuan anak pada setiap pelajaran.

| Pelajaran | Tunas (3–4) | Lari (4–5) | Kilat (5–6) |
|---|---|---|---|
| Membaca | Bunyi awal, rima, huruf vokal, huruf nama sendiri | Bunyi konsonan, suku kata terbuka (ba, mi) | Kata dua suku (bola), suku tertutup, ng dan ny, kalimat pendek |
| Menulis | Garis lurus, lengkung, zigzag | Huruf besar, angka 0–9 | Huruf kecil, suku kata, nama sendiri |
| Matematika | Hitung 1–5, bentuk, besar dan kecil, warna | Hitung 1–10, banding jumlah, pola | Hitung sampai 20, tambah dan kurang sampai 10, waktu harian |
| Inggris | Warna, hewan, sapaan | Angka 1–10, tubuh, keluarga, makanan | Frasa pendek: "I see a red car" |
| Sains | Panca indra, siang dan malam | Hewan dan habitat, terapung dan tenggelam | Tumbuhan, cuaca, magnet, gaya dorong |
| Pengetahuan umum | Anggota keluarga, profesi | Rambu, kendaraan, hari | Pulau, budaya, dan makanan Indonesia, planet |
| Kebiasaan baik | Cuci tangan, mengenal emosi | Antre, berbagi | Keselamatan di jalan, jujur, merawat alam |

**Urutan huruf:** a i u e o, lalu m b n p t, lalu s l k d r, lalu g h j c y w, terakhir f v z q x. Huruf mirip seperti b dan d dipisahkan. Huruf dikenalkan lewat bunyinya dulu, baru namanya. Dua bunyi huruf e (emas, ekor) dikenalkan lewat contoh kata. Urutan ini usulan rancangan dan perlu ditinjau guru PAUD.

## 5. Permainan

| # | Permainan | Pelajaran | Cara main |
|---|---|---|---|
| 1 | **Lari Bunyi** | Membaca | Momo mengucap bunyi. Anak mengetuk jalur dengan huruf yang tepat, lalu Kiko melesat |
| 2 | **Jembatan Suku Kata** | Membaca | Susun bo + la menjadi jembatan. Setiap papan berbunyi saat disentuh |
| 3 | **Jejak Pasir** | Menulis | Jiplak huruf. Goresan menjadi lintasan mobil, lalu mobil melaju di atasnya |
| 4 | **Isi Tangki** | Matematika | Mobil butuh 5 biji. Anak memasukkan tepat 5. Terlalu banyak? Keluarkan lagi |
| 5 | **Lompat Angka** | Matematika | Lintasan lurus 1–10. Dari 4 maju 2, mendarat di mana? |
| 6 | **Bengkel Pola** | Matematika | Tujuh permainan pola dengan monster truck. Rinciannya di `RISET-POLA.md` |
| 7 | **Hello Harbor** | Inggris | Lulu meminta "a red fish". Anak memuat barang yang diminta |
| 8 | **Coba Dulu!** | Sains | Tebak terapung atau tenggelam, coba, lalu lihat hasilnya |
| 9 | **Keliling Nusantara** | Pengetahuan umum | Antar barang ke pasar, dokter, atau pulau yang cocok |
| 10 | **Kota Tertib** | Kebiasaan baik | Berhenti saat merah, beri jalan, bantu teman |

### Aturan untuk semua permainan

- Instruksi berupa suara dan contoh gerak. Anak tidak perlu bisa membaca.
- Tidak ada batas waktu, nyawa, atau tulisan "salah".
- Kecepatan adalah hadiah setelah menjawab, tidak pernah menjadi tekanan saat berpikir.
- **Bantuan bertahap:** salah pertama, bunyi diulang. Salah kedua, pilihan dikurangi. Salah ketiga, Momo memberi contoh dan anak mencoba lagi.
- Pujian menyebut usahanya: "Kamu mendengarkan sampai ketemu!"
- Semua hadiah pasti dan terlihat. Tidak ada kotak acak, hitungan hari berturut-turut, atau bujukan untuk kembali.

## 6. Penyesuaian kesulitan

Setiap kompetensi, misalnya "bunyi m", menyimpan lima hasil terakhir.

| Keadaan | Aturan awal |
|---|---|
| Baru | Dikenalkan dengan contoh, 2 pilihan |
| Berlatih | Minimal 3 dari 5 benar tanpa bantuan: naik ke 3 pilihan |
| Dikuasai | Minimal 4 dari 5 benar, pada dua hari berbeda |
| Diulang | Muncul lagi setelah 1, 3, 7, dan 14 hari |

Isi sesi sekitar 70% materi yang sudah dikenal dan 30% materi baru. Dua kesulitan berturut-turut membuat soal berikutnya lebih mudah. Semua angka ini titik awal untuk disetel lewat uji coba.

## 7. Tampilan dan suara

**Gaya.** Bentuk bulat tebal seperti mainan kayu, latar berlapis yang bergerak halus, semuanya digambar sebagai SVG atau Canvas orisinal.

| Peran | Warna |
|---|---|
| Kiko | Oranye `#FF8A3D` |
| Lintasan dan syal | Toska `#16B8A6` |
| Biji cahaya | Kuning `#FFD23F` |
| Langit | Krem ke biru muda `#FFF6E5` → `#BFE9FF` |
| Teks | Ungu tua `#2B2350` |

- **Huruf:** Andika atau font sejenis dengan bentuk a dan g sederhana. Disimpan di proyek, lisensinya diperiksa dulu.
- **Tombol:** minimal 96 px CSS dengan jarak 16 px, diperiksa pada perangkat nyata agar mencapai 2 cm.
- **Gerak:** target 60 fps, minimal 30 fps di HP murah. Animasi memakai `transform` dan `opacity`. `prefers-reduced-motion` dihormati.
- **Aksesibilitas:** warna selalu ditemani bentuk atau pola. Tidak ada kilatan cepat. Geser selalu punya alternatif ketuk.
- **Suara:** rekaman manusia untuk bunyi huruf, karena suara sintetis browser kurang bisa diandalkan untuk fonem dan ketersediaannya berbeda di setiap perangkat [12]. Suara sintetis hanya cadangan untuk kalimat. Volume musik turun saat ada instruksi.

## 8. Area orang tua

Dibuka dengan menekan tombol 3 detik, lalu menjawab soal perkalian. Ini pencegah anak masuk, bukan pengaman data.

- Kemajuan dalam bahasa sederhana: "Sudah kenal 8 bunyi huruf. Sedang belajar: b."
- Batas waktu: 10, 20, atau 30 menit. Saat habis, permainan diselesaikan dulu.
- Ide bermain bersama sesuai materi hari itu.
- Lembar menulis untuk dicetak.
- Hingga 3 profil dengan nama panggilan dan avatar, tanpa foto atau tanggal lahir.
- Ekspor, impor, dan hapus data.

## 9. Rancangan teknis

```text
/
├─ index.html
├─ manifest.webmanifest
├─ sw.js                  # main tanpa internet
├─ css/                   # token warna, layar
├─ js/
│  ├─ main.js             # awal aplikasi, perpindahan layar
│  ├─ engine/             # loop, input, audio, partikel, kamera
│  ├─ learning/           # penguasaan, pemilih soal, pengulangan
│  ├─ games/              # satu berkas per permainan
│  ├─ parent/             # area orang tua
│  └─ storage.js          # simpan, ekspor, impor
├─ content/               # materi JSON: membaca, angka, inggris, dst.
├─ assets/                # svg, audio, font
└─ tests/                 # uji logika belajar dan isi materi
```

**Keputusan utama**

- **Canvas 2D** untuk lari dan balap, **HTML** untuk menu dan area orang tua.
- **Materi terpisah dari kode**, sehingga menambah kata cukup mengubah JSON.
- **Kontrak permainan seragam:** `mulai(soal)`, `jeda()`, `selesai(hasil)`. Permainan baru tidak mengubah mesin.
- **Semua alamat berkas relatif**, karena GitHub Pages proyek berada di subfolder.

Contoh materi:

```json
{
  "id": "baca.suku.bo",
  "pelajaran": "membaca",
  "tingkat": "lari",
  "syarat": ["baca.bunyi.b", "baca.bunyi.o"],
  "jawaban": "bo",
  "pengecoh": ["mo", "ba"],
  "audio": "assets/audio/suku/bo.mp3"
}
```

**Menilai jiplakan.** Titik goresan dibandingkan dengan jalur huruf: kedekatan, arah, dan kelengkapan. Toleransi longgar di Tunas, lebih ketat di Kilat.

**Penyimpanan.** `localStorage` dengan nomor versi. Safari dapat menghapus data situs setelah 7 hari pemakaian Safari tanpa interaksi dengan situs itu. Aplikasi yang dipasang di layar utama dikecualikan [13]. Karena itu orang tua diajak memasang aplikasi dan tersedia ekspor data.

**Batas kinerja:** unduhan awal di bawah 2 MB, total di bawah 30 MB, siap dimainkan di bawah 3 detik pada 4G. GitHub Pages membatasi situs 1 GB dan sekitar 100 GB trafik per bulan [14].

## 10. Privasi dan aturan

- Tidak ada data anak yang dikirim oleh game. GitHub sebagai penyedia hosting tetap dapat mencatat alamat IP pengunjung.
- Font dan pustaka disimpan sendiri, tanpa layanan pihak ketiga.
- Tautan keluar hanya ada di area orang tua.
- PP 17/2025 (PP Tunas) mengatur perlindungan anak dalam sistem elektronik [15]. Rancangan minim data ini searah dengan tujuannya, tetapi kewajiban pastinya perlu diperiksa sebelum dirilis luas.

## 11. Tahapan

| Tahap | Isi | Selesai bila |
|---|---|---|
| 1. Contoh main | Mesin, Kiko, Lari Bunyi (a i u e o m b), Isi Tangki (1–5), garasi sederhana | Anak bisa main 5 menit tanpa penjelasan orang dewasa |
| 2. Versi dasar | Jejak Pasir, Jembatan Suku Kata, Lompat Angka, penyesuaian kesulitan, area orang tua | Kemajuan tersimpan dan bisa diekspor, logika belajar lulus uji |
| 3. Pelajaran lengkap | Lima permainan lain dan seluruh materi | Setiap pelajaran punya materi di tiga tingkat |
| 4. Poles dan rilis | Rekaman suara, mode luring, aksesibilitas, uji perangkat | Lolos bagian 12 dan tayang di GitHub Pages |

Tahap 1 sebaiknya diuji pada anak sebelum tahap 2 dimulai, sebab perbaikan paling murah dilakukan di sini.

## 12. Cara menguji

- **Dengan anak:** 3–5 anak, ditemani orang tua. Amati apakah mereka paham tanpa dijelaskan, di mana berhenti, dan apakah meminta main lagi.
- **Hasil belajar:** tanyakan 5 huruf atau angka lewat kartu, tanpa layar, sebelum dan dua minggu sesudah bermain. Ini cek praktis, bukan bukti ilmiah.
- **Perangkat:** HP Android murah, tablet Android, iPad Safari, Chrome dan Edge di laptop.
- **Isi:** materi dan pelafalan ditinjau guru PAUD atau penutur yang fasih.

## 13. Risiko

| Risiko | Penanganan |
|---|---|
| Anak menebak asal | Posisi jawaban diacak, ketukan beruntun diabaikan, jawaban dengan bantuan tidak dihitung dikuasai |
| Balapan lebih menarik daripada belajar | Jawaban menjadi penggerak balapan |
| Suara tidak keluar di iPhone atau iPad | Audio dimulai dari ketukan tombol "Main" |
| Cakupan terlalu besar | Rilis per tahap, setiap tahap sudah bisa dimainkan |
| Anak sulit berhenti | Akhir sesi menjadi bagian cerita |

## 14. Yang perlu diputuskan

1. Usia anak yang akan pertama mencoba, dan apakah sudah mengenal huruf.
2. Perangkat yang paling sering dipakai.
3. Siapa yang merekam suara. Suara orang tua sendiri bisa dipakai.
4. Nama game dan repositori. Usulan: `kancil-kilat`, tanpa nama merek lain. Ketersediaan nama belum diperiksa.

Bila belum dijawab, tahap 1 memakai asumsi: usia 4–5 tahun, baru mengenal sedikit huruf, bermain di tablet atau HP posisi mendatar.

## 15. Garasi Kilat (contoh awal)

> **Pembaruan 24 Desember 2026:** garasi 2D dan Garasi Mainanku dihapus. Garasi 3D menjadi halaman utama. Kode lama tersimpan di riwayat Git.

Mobil dibuat dulu karena sedang disukai anak. Enam mobil digambar dari nol: Si Durian, Becak Turbo, Kapal Roda, Kumbang Lampu, Bambu Balap, dan Gajah Gas.

| Temuan | Dampak |
|---|---|
| Hampir sepertiga anak kecil punya minat yang sangat kuat, dan kendaraan termasuk yang sering [16] | Mobil menjadi pintu masuk ke pelajaran |
| Perancang mobil mainan mengutamakan kepribadian mobil dan menonjolkan ciri utamanya [17] | Setiap mobil punya satu ciri yang langsung dikenali |
| Bermain papan luncur mengenalkan fisika dan matematika awal. Jarak lebih mudah diukur anak daripada kecepatan [18] | Anak menebak bendera tempat mobil berhenti |

Bukti papan luncur berasal dari praktik kelas dan materi ajar, bukan uji terkontrol.

**Aturan luncur:** jarak = tinggi papan × 3 di jalan halus, atau × 2 di rumput. Hasilnya selalu sama agar anak bisa menemukan polanya.

## 16. Reli, peta, dan kekuatan NOS

**Reli:** dua teman ikut melaju. Ada tiga rintangan, dan setiap rintangan terbuka setelah satu soal dijawab. Jawaban pas mengisi tangki NOS, lalu anak menahan tombol untuk memakai kekuatan truknya. Tidak ada kata "salah", nyawa, atau batas waktu. Petunjuk bertambah setiap kali jawaban meleset.

**Peta Indonesia:** 20 kota, masing-masing dengan rintangan, soal, dan ikon sendiri: Banda Aceh, Medan, Padang, Pekanbaru, Jambi, Palembang, Bandar Lampung, Jakarta, Bandung, Semarang, Yogyakarta, Surabaya, Denpasar, Labuan Bajo, Pontianak, Banjarmasin, Makassar, Manado, Ambon, dan Jayapura. Kota yang selesai mendapat stempel. Garis pantai disederhanakan.

**Jalan khas:** kedua puluh kota punya susunan jalan, momen khas, dan lompatan akhir sendiri. Alasan dan catatan ketepatannya ada di `RISET-KOTA.md`.

| Kota | Yang dilewati | Lompatan akhir |
|---|---|---|
| Medan | Lumpur, menyusun lompat batu Nias, rumah adat Batak | Dari susunan batu tinggi |
| Palembang | Jembatan Ampera yang turun setelah pendayung bidar lengkap | Melompati perahu bidar |
| Jakarta | Aspal, jalan layang bersama kereta MRT, pasangan ondel-ondel, palang | Di depan Monas |
| Bandung | Hutan pinus, tanjakan kebun teh, turunan berlumpur | Dari bukit teh |
| Yogyakarta | Batu Merapi, menerobos Kali Kuning, gapura berpola batik | Di depan candi |
| Surabaya | Peti kemas, menyambung kabel Suramadu | Ke Madura, lalu karapan sapi |
| Denpasar | Gapura, tangga sawah, istana pasir | Melompati ombak |
| Labuan Bajo | Bukit savana, Gua Batu Cermin | Ke pantai merah muda |
| Pontianak | Jalan papan di Kapuas, garis khatulistiwa | Diiringi meriam karbit |
| Makassar | Lumpur, mengapung di laut, layar pinisi, tebing karst | Melompati perahu |
| Ambon | Tifa yang berbunyi dan memantulkan truk | Dari tifa raksasa |
| Jayapura | Perahu ke perahu di Danau Sentani, Jembatan Youtefa | Bersama cenderawasih |
| Banda Aceh | Peti kopi, naik kapal feri ke Pulau Weh, menurunkan pintu feri | Ke Tugu Kilometer Nol |
| Padang | Air terjun Lembah Anai, jembatan Kelok Sembilan | Ke batu Malin Kundang |
| Pekanbaru | Mengapung sambil berlomba dengan perahu jalur | Melompati ombak Bono |
| Jambi | Gapura bata, malam di Sungai Batanghari, menyalakan lampu Gentala Arasy | Melompati dua angsa |
| Bandar Lampung | Mandi bersama gajah, memberi jalan untuk keluarga gajah | Bersama lumba-lumba, dengan Menara Siger |
| Semarang | Menembus deretan pintu Lawang Sewu dengan kamera di belakang truk, tanjakan ke Sam Poo Kong | Melompati Warak Ngendog dan telurnya |
| Banjarmasin | Titian apung yang bergoyang di tengah pasar terapung, bekantan | Melompati jukung |
| Manado | Menyelam di Bunaken, membangunkan penyu besar | Ke jalan kolintang yang berbunyi |

**Musik:** setiap kota punya lagu karangan sendiri dengan warna alat musik daerahnya, misalnya saron dan bonang di Surabaya, saronen setelah tiba di Madura, serta kecapi, gandrang, dan puik-puik di Makassar. Musik mengecil dan tanpa gendang saat soal muncul, mengecil saat permainan berbicara, dan ramai saat NOS. Tiruan alat musiknya dibuat dengan sintesis, jadi belum tentu persis seperti aslinya.

**Penonton:** bersorak saat NOS, lompatan, dan garis akhir. Mereka duduk dan diam saat soal muncul.

**Kekuatan:** tampilan dan suaranya berbeda, tenaganya sama. Ulat (yang menjadi kupu-kupu), Capung, dan Naga bersayap, jadi lompatannya lebih jauh selama tombol ditahan; Naga paling jauh. Paus paling cepat di air. Semua truk tetap bisa menyelesaikan semua kota.

| Truk | Kekuatan | Nama Inggris |
|---|---|---|
| Si Durian | 🌵 Hujan Duri | Spike Storm |
| Landak Lumpur | 🍃 Badai Daun | Leaf Storm |
| Paus Gempa | 🌊 Ombak Raksasa | Giant Wave |
| Komodo Karang | 🪨 Duri Batu | Rock Spikes |
| Macan Turbo | 🐾 Cakar Api Biru | Blue Fire Claw |
| Badak Baja | ☄️ Meteor Baja | Steel Meteor |
| Gajah Gas | 🎺 Raungan Gempa | Thunder Trumpet |
| Capung Topan | 🔥 Topan Api | Fire Tornado |
| Naga Es | ❄️ Badai Salju | Ice Blizzard |
| Kalajengking Kilat | ⚡ Sengat Petir | Lightning Sting |
| Ulat Pelangi | 🦋 Sayap Kupu | Butterfly Wings |
| Kura-kura Roket | 🛡️ Perisai Putar | Spinning Shield |

Petir berubah bentuk perlahan dan tidak berkedip terang. Bila perangkat diatur untuk mengurangi gerakan, animasi kekuatan dan gerak hiasan dimatikan.

## 17. Arena Raksasa di Stadion Remuk

Arena sekitar 6,8 kali stadion pertama, dengan halaman di tengah dan 11 tempat tantangan. Yang dilompati, dilindas, atau dimasuki adalah jawabannya.

| Wilayah | Tempat | Yang dilatih |
|---|---|---|
| Naga (tengah) | Lingkaran Pola | Melanjutkan pola, suku kata, warna dan bentuk dalam bahasa Inggris |
| | Naga Lapar | Pola buah, mendengar nama buah dalam bahasa Inggris |
| | Lompat Mobil | Menghitung, tambah, dan kurang satu |
| Lava (kiri) | Cuci Truk | Urutan kejadian, mendengar tiga perintah |
| | Mulut Hiu | Pola irama buka dan tutup |
| | Sungai Lava | Hitung mundur dan bilangan loncat |
| Boling (kanan) | Jungkat-jungkit | Berat dan sama banyak |
| | Boling | Menghitung pin yang jatuh, lalu sisanya |
| | Jalan Piano | Pola nada |
| | Tulis Huruf | Arah menulis huruf dan angka |
| Semua | Rute Pola | Pola tempat; ikut sesudah beberapa ronde |

- **Ronde:** kamera terbang ke wilayah hari ini, bebas menabrak di halaman, satu misi dan jurus, dua tantangan wilayah itu, Tembok Raksasa dan jurus penutup, lalu mur emas. Lamanya 2 sampai 3 menit bila lancar. Tempat yang paling lama tidak dimainkan didahulukan.
- **Bila meleset:** selalu ada kejadian lucu, lalu coba lagi. Sesudah dua kali, panah menunjuk yang tepat. Sesudah tiga kali berturut-turut, pilihan yang keliru meredup. Di Lompat Mobil, permainan ikut menghitung.
- **Main Bebas:** semua tempat terbuka tanpa pertanyaan. Ketuk tempatnya atau tombol gambarnya, dan truk mencari jalan sendiri.
- **Kemudi:** truk terus menuju jari selama jari menempel, dan tanda panah di tanah menunjukkan arahnya. Jari diangkat berarti mengerem, ketukan singkat berarti "pergi ke sana". Jari yang menunjuk ke dalam satu jalur, misalnya lingkaran api, membawa truk masuk sampai ujungnya; bila jari pindah sebelum masuk, jari yang menang. Bangunan hanya diputari bila dekat. Saat anak menyetir, kamera tidak memutar dan truk selalu punya ruang di layar ke segala arah.
- **Gerak:** lompatan selalu lurus ke tengah dan tidak terbalik. Gerak lambat sebentar saat menembus api dan melewati lava, dan mati bila perangkat mengurangi gerakan.
- **Beban gambar:** sekitar 140 sampai 185 perintah gambar dan 440 sampai 530 ribu segitiga di layar HP, dibanding 121 dan 430 ribu pada stadion pertama. Tempat dan penonton di luar pandangan tidak digambar.

## 18. Turun ke Pantai: jelajah jalanan

Permintaan orang tua: game monster truck yang menelusuri jalanan dengan tampilan dan gerak semulus video papan luncur dari Higgsfield, lalu tombol transparan seperti konsol dan rute penuh sampai kembali ke garasi. Permainannya di `main3d.html?main=jelajah`, rancangan awalnya di `docs/konsep-jelajah.html`.

- **Rute (sekitar 840 langkah, 3 menit):** garasi, kampung, kambing menyeberang, dua lompatan lingkaran api, pantai, masuk laut, terumbu karang, kolom gelembung, gua naga laut, naik ke pulau, garasi.
- **Kemudi:** truk berjalan dan menikung sendiri. Tuas kiri menggeser truk selama ditahan, dan jari di jalan menunjuk langsung tempat yang dituju. Papan ketik dan gamepad juga bisa.
- **Tombol:** Lompat, NOS, Klakson, Putar. Lambangnya buatan sendiri, bukan lambang merek konsol. Di dalam air, Lompat yang ditekan berulang membuat truk berenang naik dan tuas tetap berlaku selama melayang. NOS punya tiga isian: bintang dan jawaban tepat mengisinya.
- **Tidak bisa macet:** kambing menyingkir sendiri bila klakson tidak ditekan, dan jalur menyempit sendiri di lingkaran api, gua naga, dan garasi. Tanpa menyentuh apa pun truk tetap pulang.
- **Belajar:** lima gerbang di jalan, soalnya baru setiap perjalanan dan tingkatnya menyesuaikan: pola, jumlah, suku kata awal, hewan laut dalam bahasa Inggris, banyak dan sedikit. Tepat berarti NOS, meleset berarti gerbang bergoyang dan jawabannya disebut. Setiap perjalanan memberi satu mur.
- **Teknik:** garis jalan di `js/jalan-pantai3d.js`, pemandangan `js/dunia-pantai3d.js`, isi jalan dan laut `js/isi-pantai3d.js`, soal `js/soal-jalan3d.js`, tombol `js/tombol3d.js`, alur `js/jelajah3d.js`. Pohon dan rumah yang jauh memakai bentuk sederhana.
- **Beban gambar di ukuran HP:** sekitar 160 sampai 280 perintah gambar dan 400 sampai 580 ribu segitiga.
- **Uji:** muat `alat/uji-jelajah.js`, lalu `ujiJelajah('pintar')`, `'salah'`, `'goyang'`, atau `'diam'`. `potoJelajah(560)` berhenti di satu tempat.
- **Berikutnya:** jalan bercabang dan mengantar barang, lalu Bukit Teh, Kota Malam, dan Lembah Naga.

## Sumber

- Slow Roads, jalan tanpa akhir di peramban: pemandangan dibuat sedikit demi sedikit di depan pemain, tanah di dekat jalan rapat dan yang jauh kasar. https://web.dev/case-studies/slow-roads

1. [Hirsh-Pasek dkk., Putting Education in "Educational" Apps](https://www.psychologicalscience.org/publications/educational-apps.html)
2. [Audit aplikasi anak berdasarkan empat pilar, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916741)
3. [Habgood & Ainsworth, 2011](https://nottingham-repository.worktribe.com/output/23577510/motivating-children-to-learn-effectively-exploring-the-value-of-intrinsic-integration-in-educational-games)
4. [Cutting & Iacovides, 2022](https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf)
5. [Winskel & Widjaja, 2007](https://www.cambridge.org/core/journals/applied-psycholinguistics/article/phonological-awareness-letter-knowledge-and-literacy-development-in-indonesian-beginner-readers-and-spellers/2BE96D055C8522963D3EC5AAE8A7DAAA)
6. [Studi GraphoGame bahasa Indonesia, Borleffs dkk.](https://link.springer.com/article/10.1007/s10212-017-0354-9)
7. [Tinjauan WWC atas studi papan angka](https://ies.ed.gov/ncee/WWC/Study/78079) dan [Ramani & Siegler, 2008](https://pubmed.ncbi.nlm.nih.gov/18801120/)
8. [Pensil, stylus, dan papan ketik pada 147 anak TK](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987467) dan [tulis tangan dibanding mengetik](https://pubmed.ncbi.nlm.nih.gov/15823243)
9. [Nielsen Norman Group, desain untuk anak](https://www.nngroup.com/articles/children-ux-physical-development/)
10. [Metro TV, batas waktu layar anak](https://www.metrotvnews.com/read/bJECjn44-bahaya-screen-time-berlebih-pada-anak-idai-ingatkan-dampaknya)
11. [Capaian Pembelajaran PAUD, BSKAP 032/2024](https://kurikulummerdeka.com/cp-paud-fondasi-2024-kurikulum-merdeka-di-bskap-032/). Ada [laporan pembaruan 2025](https://www.pojoksatu.id/edugov/1086316531/resmi-berlaku-cp-terbaru-2025-ini-struktur-pembelajaran-paud-hingga-sma-smk-sesuai-kurikulum-nasional) yang belum dicocokkan dengan dokumen resminya
12. [MDN, daftar suara di perangkat](https://developer.mozilla.org/en-US/docs/web/api/speechsynthesis/getvoices)
13. [WebKit, batas 7 hari](https://webkit.org/?p=10218) dan [pengecualian layar utama](https://webkit.org/blog/11338/cname-cloaking-and-web-privacy/)
14. [GitHub Docs, batas GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
15. [PP Nomor 17 Tahun 2025](https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025)
16. [Studi minat sangat kuat pada anak kecil, 2007](https://pubmed.ncbi.nlm.nih.gov/18020834/)
17. [Popular Science, cara mobil mainan dirancang](https://www.popsci.com/technology/how-hot-wheels-makes-its-cars/)
18. [Stanford DREME, matematika lewat papan luncur](https://dreme.stanford.edu/news/exploring-math-through-ramp-play)

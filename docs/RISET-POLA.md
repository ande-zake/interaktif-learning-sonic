# Riset dan rancangan: melatih logika pola dengan monster truck

24 Desember 2026. Status: ketujuh ide sudah dibuat, lihat bagian 5. Belum diuji pada anak.

## 1. Yang sudah ada

Soal pola muncul di sembilan kota, Reli Rawa, dan Jembatan Pola milik Komodo. Semuanya meminta hal yang sama: isi kotak yang kosong.

| Kemampuan pola | Sudah dilatih? |
|---|---|
| Mengisi yang hilang | Ya |
| Melanjutkan | Sebagian, hanya satu kotak |
| Menemukan yang salah | Belum |
| Menemukan bagian yang berulang (aturannya) | Belum |
| Mengenali aturan yang sama pada benda lain | Belum |
| Membuat pola sendiri | Belum |
| Pola yang tumbuh (1, 2, 3, ...) | Belum |

**Kekurangan di soal sekarang:** papan selalu berisi enam gambar dan satu di antaranya kosong. Untuk pola tiga gambar, misalnya merah-merah-biru, anak hanya melihat satu putaran utuh. Aturannya belum benar-benar terlihat, jadi anak bisa menebak.

## 2. Kata sumber

- **Urutan jenis pola:** mulai dari AB (merah-biru), lalu AAB, ABB, AABB, dan ABC. [Vanderbilt]
- **Urutan kegiatan:** meniru, membuat, dan melengkapi lebih dulu. Lalu melanjutkan. Terakhir, menemukan aturan dan memindahkannya ke benda lain. [Vanderbilt]
- **Tampilkan paling sedikit tiga putaran** supaya aturannya jelas. [NCETM]
- **Sebut bagian yang berulang**, bukan membaca semua gambar satu per satu. Contohnya "pola merah-biru". [NCETM]
- **Mencari kesalahan** paling mudah saat ada gambar berlebih, lalu gambar hilang, lalu gambar tertukar. [NCETM]
- **Pola gerak dan bunyi** dianjurkan, misalnya tepuk-tepuk-hentak. [Vanderbilt] [NCETM]
- **Pola tumbuh** lebih sulit daripada pola berulang untuk anak 4–6 tahun, dan "tambah dua" lebih sulit daripada "tambah satu". [Poster Vanderbilt, 96 anak]
- Anak yang hanya mengenal pola selang-seling bisa mengira pola dengan dua gambar sama berdampingan "bukan pola". [NCETM]

**Seberapa kuat buktinya:** campuran. Satu uji kecil pada anak kelas 1 melihat kenaikan di membaca dan matematika. Uji bimbingan pola pada anak prasekolah tidak menemukan pengaruh yang berarti. Jadi latihan ini wajar untuk melatih pola, tetapi tidak bisa dijanjikan menaikkan nilai matematika.

## 3. Ide permainan

Semua ide memakai aturan yang sudah berlaku: tanpa kata "salah", tanpa nyawa, tanpa batas waktu, dan petunjuk bertambah saat jawaban meleset.

### A. Jejak Ban Raksasa (menemukan aturan)
Ban raksasa mencetak gambar di jalan. Satu putaran ban sama dengan satu bagian yang berulang. Anak melihat jejaknya, lalu memilih ban mana yang mencetaknya. Ban terpilih menggelinding dan melanjutkan jejak sampai ke garis akhir. Kalau meleset, jejaknya terlihat tidak cocok dan ban kembali.
- Mudah: AB dengan dua pilihan ban. Sulit: AABB dan ABC dengan tiga pilihan yang mirip.

### B. Trek Buatanku (membuat pola)
Anak menyusun dua sampai empat bagian jalan: gundukan, lumpur, air, dan papan pantul. Permainan mengulangnya tiga kali menjadi trek, lalu anak mengendarainya. Polanya terasa saat truk melompat-lompat-ciprat, lompat-lompat-ciprat. Tidak ada jawaban yang meleset.

### C. Montir Jalan (menemukan yang keliru)
Satu papan jembatan tidak sesuai pola dan bergoyang. Anak mengetuk papan itu, lalu memilih gantinya. Urutannya: gambar asing, gambar dari pola itu sendiri, lalu dua papan bersebelahan yang tertukar.

### D. Konvoi Truk (melanjutkan)
Truk teman lewat berurutan: Badak, Gajah, Badak, Gajah. Anak memanggil dua truk berikutnya dari garasi. Pola bisa berupa warna, jenis, atau ukuran truk.

### E. Kode Klakson (pola bunyi)
Gerbang berbunyi tin-tin-dung, tin-tin-dung. Anak melanjutkan dengan menekan klakson atau gendang. Setiap bunyi ditemani cahaya, jadi tetap bisa dimainkan tanpa suara.

### F. Tumpukan Mobil (pola tumbuh)
Truk melompati tumpukan 1, 2, 3 mobil. Berapa mobil di tumpukan berikutnya? Lanjutannya: berkurang satu, lalu tambah dua.

### G. Aturan Kembar (memindahkan aturan)
Gerbang menunjukkan durian-durian-pisang. Anak memilih jalan dengan aturan yang sama walau gambarnya lain: merah-merah-biru, bukan merah-biru-biru. Ini yang paling sulit.

## 4. Urutan yang disarankan

1. **Perbaiki soal yang ada:** tampilkan sampai sembilan gambar, sorot satu putaran sebagai petunjuk, dan sebut aturannya setelah terjawab. Contohnya: "Merah, merah, biru. Lalu berulang!" Tambah AABB.
2. **Jejak Ban Raksasa dan Trek Buatanku.** Dua kemampuan yang belum ada sama sekali, dan temanya paling menyatu dengan truk.
3. **Montir Jalan dan Konvoi Truk**, sebagai rintangan baru di reli dan kota.
4. **Kode Klakson, Tumpukan Mobil, dan Aturan Kembar**, setelah anak lancar dengan AAB dan ABB.

Urutan ini penilaian perancang dari sumber di bawah, bukan hasil uji pada anak.

## 5. Yang sudah dibuat

- **Bengkel Pola** (`main3d.html?main=pola`) berisi ketujuh permainan. Anak memilih sendiri, dan semuanya punya empat tingkat yang naik turun sendiri. Bintang di menu menunjukkan tingkatnya.
- **Trek Buatanku:** mulai tingkat 1, anak meneruskan putaran kedua sendiri. Trek terakhir disimpan di perangkat.
- **Jejak Ban:** di tingkat akhir, gambar ban mulai dari tempat lain, jadi gambar pertama saja tidak cukup untuk menebak.
- **Konvoi Truk:** polanya bisa berupa jenis, ukuran, atau warna truk. Truk berwarna membawa bendera bergambar.
- **Montir Jalan:** kalau dua papan tertukar, anak mencari pasangannya.
- **Kode Klakson dan Tumpukan Mobil:** alat bunyi dan tumpukan bisa disentuh langsung. Tumpukan yang diketuk dihitung satu per satu.
- **Aturan Kembar:** setelah cocok, kedua papan menyala bersama (apel jadi merah, pisang jadi biru). Di tingkat akhir, anak kadang membuat kembarannya sendiri.
- **Soal pola lama** kini menampilkan 7 sampai 9 gambar. Setelah meleset, satu putaran disorot dengan kotak warna. Setelah terjawab, aturannya disebut. AABB muncul di tingkat tertinggi.
- **Reli dan kota:** Montir Jalan menjadi jembatan di Reli Rawa, Lampung, dan Manado. Konvoi Truk muncul di Reli Rawa dan Banda Aceh. Tumpukan Mobil dan Aturan Kembar muncul di Reli Rawa setelah anak lancar.
- **Letak jawaban angka** dulu lebih sering di tengah. Sekarang tersebar.

Yang perlu dilihat saat anak bermain: apakah ia menyebut aturannya sendiri, dan di permainan mana ia menebak-nebak.

## Sumber

- [Vanderbilt, Patterning Tips for Teachers & Parents](https://cdn.vanderbilt.edu/t2-main/lab-prd/wp-content/uploads/sites/267/2026/10/PatterningEdPracticeGuide_Final.pdf), dibaca lengkap
- [NCETM, Pattern](https://ncetm.org.uk/classroom-resources/ey-pattern), dibaca lengkap
- [Poster Vanderbilt, pola berulang dan pola tumbuh](https://cdn.vanderbilt.edu/vu-sub/wp-content/uploads/sites/280/2023/07/19032010/SREE_ePoster.pdf), lewat ringkasan pencarian
- [Uji pola di kelas 1](https://nssa.stanford.edu/studies/instructing-first-grade-children-patterning-improves-reading-and-mathematics), lewat ringkasan pencarian
- [Tinjauan What Works Clearinghouse untuk prasekolah](https://ies.ed.gov/ncee/WWC/Study/90346), lewat ringkasan pencarian

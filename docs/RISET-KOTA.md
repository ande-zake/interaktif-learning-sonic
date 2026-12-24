# Riset dan rancangan: tantangan khas 12 kota

24 Desember 2026. Status: dasar, Surabaya, dan Makassar sudah dibuat. Sepuluh kota lain masih rancangan.

## 1. Mengapa kota sekarang terasa sama

| Yang diperiksa di kode | Akibatnya |
|---|---|
| Letak gundukan, kubangan, dan lompatan akhir hanya satu set untuk semua kota (`js/reli3d.js`) | Rasa menyetirnya sama di mana pun |
| Hanya ada lima jenis rintangan untuk 36 tempat | Rintangan yang sama muncul berkali-kali |
| "Air" di Makassar hanya kubangan yang diberi warna biru | Truk tidak benar-benar masuk air |
| Ikon kota hanya hiasan di pinggir jalan | Suramadu dan Ampera tidak pernah dilewati |
| Suara kekuatan hanya bunyi pendek saat mulai, dari satu bahan yang sama | Kesepuluhnya terdengar mirip |
| Capung dan Naga hanya terangkat di gambar, lompatannya sama dengan truk lain | Sayapnya tidak ada gunanya |

## 2. Rancangan tiap kota

Setiap kota mendapat susunan jalan sendiri, satu **momen khas** yang hanya ada di sana, dan lompatan akhir yang berbeda.

| Kota | Jalan | Momen khas | Lompatan akhir | Soal yang menyatu |
|---|---|---|---|---|
| **Surabaya** | Jalan kota lalu naik ke laut | Melintasi **Jembatan Suramadu**: dua menara tinggi, kabel miring, kapal lewat di bawah | Mendarat di Madura, lalu adu cepat dengan **karapan sapi** | Urutkan kabel dari pendek ke panjang |
| **Makassar** | Lumpur, lalu pantai | Truk **terjun ke laut dan mengapung**, melewati kapal pinisi dan tebing karst, lalu naik lagi ke pasir | Melompati perahu kecil | Hitung layar pinisi yang belum terpasang |
| **Palembang** | Tepi Sungai Musi | **Jembatan Ampera**: bagian tengahnya terangkat, perahu bidar lewat di bawah | Melompati celah saat jembatan turun | Hitung pendayung bidar |
| **Medan** | Jalan tanah Sumatera Utara | **Lompat batu Nias**: susunan batu makin tinggi | Melompati susunan batu | Hitung batu: berapa lagi supaya pas |
| **Jakarta** | Aspal, jalan layang, tanpa lumpur | Naik jalan layang dan **berpacu dengan kereta MRT** | Melompat di depan Monas dan air mancur | Cari pasangan ondel-ondel |
| **Bandung** | Hutan pinus Cikole, kebun teh, kabut | Tanjakan dan **turunan curam berlumpur** | Lompatan dari bukit teh | Melengkapi pola barisan teh |
| **Yogyakarta** | Pasir abu-abu dan batu besar Merapi | **Menerobos Kali Kuning** sampai air menyembur tinggi | Lompatan dengan latar Merapi dan candi | Pola batik |
| **Denpasar** | Sawah bertingkat | Naik **teras sawah seperti tangga**, lewat gapura candi bentar dan penjor | Melompati ombak pantai | Kata bahasa Inggris untuk benda di pantai |
| **Labuan Bajo** | Bukit savana naik turun | Masuk **Gua Batu Cermin** yang gelap, cahaya memantul | Mendarat di pantai pasir merah muda | Bentuk bayangan cermin |
| **Pontianak** | Jalan papan di atas Sungai Kapuas | Melintasi **garis khatulistiwa**: bayangan truk menghilang | **Meriam karbit** berdentum, truk melesat | Sains: ke mana bayangannya? |
| **Ambon** | Pantai dan teluk | **Jalan musik**: setiap tifa yang dilindas berbunyi dan memantulkan truk | Melompat dari tifa raksasa | Ikuti pola bunyi |
| **Jayapura** | Danau Sentani dan hutan | Melompat dari **perahu ke perahu**, lalu lewat Jembatan Youtefa yang merah | Terbang bersama cenderawasih | Kata dan pola warna bulu |

Catatan ketepatan:
- Suramadu berada di Selat Madura, sedangkan karapan sapi adalah tradisi Madura. Permainan akan menyebut Madura, bukan Surabaya.
- Lompat batu berasal dari Nias dan tidak ada di kota Medan. Permainan menyebut "dari Pulau Nias, Sumatera Utara".
- Karst Rammang-Rammang ada di Maros, sekitar 40 km dari Makassar.
- Bagian tengah Ampera dulu bisa diangkat dan berhenti dipakai sekitar 1970. Permainan akan bilang "dulu jembatan ini bisa naik".
- Bayangan hilang hanya sekitar 21–23 Maret dan 21–23 September, menjelang tengah hari.
- Bambu gila di Maluku mengandung ritual dan mantra, jadi tidak dipakai. Musik tifa lebih aman.
- Ogoh-ogoh juga terkait upacara dan umumnya berwujud menyeramkan, jadi tidak dipakai.

## 3. Suara NOS yang benar-benar berbeda

Setiap kekuatan punya tiga bagian: bunyi mulai, bunyi **selama tombol ditahan**, dan bunyi lepas. Bagian tengah belum ada sekarang. Semua dibuat di browser, tanpa berkas suara.

| Truk | Selama ditahan | Cara membuatnya |
|---|---|---|
| Si Durian | Tak-tak-tak duri beruntun | Ketukan kayu pendek berulang |
| Landak | Gemerisik daun berputar | Desis tinggi yang naik turun |
| Paus | Gemuruh ombak dan nyanyian paus | Derau rendah dan nada meluncur pelan |
| Komodo | Batu bergemeretak | Derau berat terputus-putus |
| Macan | Geraman turbo | Nada rendah bergetar cepat |
| Badak | Meteor menderu | Deru turun dan dentang logam |
| Gajah | Terompet belalai | Nada tiup meluncur |
| **Capung** | **Kepak sayap cepat dan api** | Dengung bergetar dan letupan api |
| **Naga** | **Raungan lalu angin salju berdenting** | Raungan turun, desis tinggi, dan nada kaca |
| Kalajengking | Listrik berderik | Letupan tajam acak dan dengung |

Suara mesin dan kekuatan mengecil saat soal dibacakan, seperti sekarang.

## 4. Truk terbang melompat lebih jauh

| | Truk biasa | Capung | Naga |
|---|---|---|---|
| Jarak lompatan | 1× | sekitar 1,6× | sekitar 1,8× |
| Caranya | Jatuh biasa | Melayang selama tombol ditahan, sayap mengepak cepat | Membentang sayap, meluncur panjang |
| Di udara | – | Mengambil bintang di jalur atas | Mengambil bintang di jalur atas |

Contohnya dari permainan balap yang karakternya bisa meluncur setelah tanjakan. Angka di atas adalah titik awal saya, bukan hasil riset, dan akan disetel saat dicoba.

Supaya truk lain tetap menarik, usul saya setiap truk unggul di satu tempat: Paus paling cepat di air, Badak dan Gajah paling hebat menabrak tembok, Macan paling cepat di jalan rata, Komodo di batu, Landak di lumpur, Kalajengking di tanjakan, dan Si Durian paling tinggi memantul. Semua truk tetap bisa menyelesaikan semua kota.

## 5. Penonton

- Tribun di garis mulai dan akhir, serta kerumunan di pinggir momen khas. Di Suramadu dan Makassar mereka menonton dari perahu.
- Mereka melambai, melompat, dan mengangkat bendera kecil. Sorakan makin ramai saat NOS menyala, melompat, dan sampai garis akhir.
- **Saat soal muncul, penonton duduk dan diam.** Kajian aplikasi anak menyarankan suara dan animasi yang tidak terkait pelajaran dikurangi supaya anak tidak teralihkan.
- Saat jawaban meleset, penonton tidak bersuara kecewa. Mereka memberi semangat: "Ayo, coba lagi!"
- Semua penonton digambar sebagai satu kelompok yang bergerak lewat shader, supaya HP tetap ringan. Batasnya sekitar 120 penonton dan 20 ribu segitiga. Beban seluruh reli tidak boleh melebihi yang sekarang, sekitar 650 ribu.

## 6. Urutan pengerjaan

1. **Dasar:** susunan jalan per kota, air yang bisa diarungi, jembatan panjang, lompatan terbang, suara berlapis, dan penonton.
2. **Surabaya dan Makassar** sebagai contoh lengkap. Dicoba anak dulu.
3. Palembang, Medan, Jakarta, Yogyakarta, dan Bandung.
4. Denpasar, Labuan Bajo, Pontianak, Ambon, dan Jayapura.

## Sumber

Kota:
- Suramadu: [Antara](https://www.antaranews.com/berita/4761993/menelusuri-sejarah-jembatan-suramadu), [detikJatim](https://www.detik.com/jatim/berita/d-7594806/menelusuri-sejarah-jembatan-suramadu-dan-fakta-uniknya), [Wikipedia](https://en.wikipedia.org/wiki/Suramadu_Bridge)
- Karapan sapi: [Good News From Indonesia](https://www.goodnewsfromindonesia.id/2024/02/12/kenali-tradisi-karapan-sapi-dari-madura), [RRI](https://rri.co.id/en/art-and-culture/2906093/maduras-karapan-sapi-tradition-highlights-history-and-animal-welfare)
- Makassar: [Indonesia.travel](https://www.indonesia.travel/id-id/destination/sulawesi/south-sulawesi/makassar/), [Rammang-Rammang, Merdeka](https://www.merdeka.com/travel/read/7622615/menyusuri-karst-rammang-rammang-maros-yang-menakjubkan), [Mongabay](https://mongabay.co.id/2022/07/21/mengenal-jejak-purba-rammang-rammang-dalam-bentang-karst-maros-pangkep/)
- Ampera: [Good News From Indonesia](https://www.goodnewsfromindonesia.id/2026/08/28/sejarah-nusantara-fakta-menarik-jembatan-ampera-yang-jadi-ikon-kota-palembang), [Bina Marga](https://binamarga.pu.go.id/index.php/berita/kementerian-pupr-rehabilitasi-jembatan-ampera-palembang)
- Perahu bidar: [detikSumbagsel](https://www.detik.com/sumbagsel/berita/d-7468388/lomba-perahu-bidar-festival-17-agustus-di-palembang), [Mongabay](https://mongabay.co.id/2020/08/16/perahu-bidar-dan-tradisi-masyarakat-di-sepanjang-sungai-musi/)
- Lompat batu Nias: [detikSumut](https://www.detik.com/sumut/budaya/d-6302259/mengenal-fahombo-batu-tradisi-lompat-batu-asal-pulau-nias), [Good News From Indonesia](https://www.goodnewsfromindonesia.id/2023/10/24/tradisi-fahombo-masyarakat-nias)
- Jakarta: [The Jakarta Post](https://www.thejakartapost.com/news/2015/06/26/weekly-5-icons-a-city.html), [Indonesia.travel](https://www.indonesia.travel/id-id/destination/java/jakarta/dki-jakarta/)
- Bandung: [Indonesia.travel](https://www.indonesia.travel/id-id/travel-ideas/adventure/offroad-lembang/), [Antara](https://www.antaranews.com/berita/378937/tapak-roda-roda-off-road-cikole)
- Merapi: [Headout](https://www.headout.com/day-trips/mount-merapi-jeep-tour-of-volcanic-landscape-and-eruption-sites-e-54939/), [Klook](https://www.klook.com/activity/15964-merapi-kaliadem-private-jeep-yogyakarta/)
- Bali: [Candi bentar](https://en.wikipedia.org/wiki/Candi_bentar), [Subak](https://en.wikipedia.org/wiki/Subak_(irrigation)), [Penjor](https://www.yogitimes.com/review/penjor-balinese-bamboo-symbol-galungan-kuningan-decoration)
- Labuan Bajo: [Tatler Asia](https://www.tatlerasia.com/lifestyle/travel/5-spot-pariwisata-terindah-di-labuan-bajo-yang-wajib-kamu-kunjungi), [AirAsia](https://www.airasia.com/blog/id/id/indonesia/labuan-bajo/tempat-wisata-di-labuan-bajo/)
- Pontianak: [Antara](https://www.antaranews.com/berita/179177/saat-bayangan-sirna-pukul-1151-wib), [detikKalimantan](https://www.detik.com/kalimantan/wisata/d-7925401/mengenal-tugu-khatulistiwa-dan-sederet-daya-tariknya), [meriam karbit, Mojok](https://mojok.co/terminal/5-keunikan-kota-pontianak/)
- Ambon: [Tempo](https://en.tempo.co/amp/1535378/why-ambon-is-unescos-creative-city-of-music), [bambu gila](https://www.goodnewsfromindonesia.id/2025/08/11/bambu-gila-kesenian-bernuansa-mistis-dari-maluku)
- Jayapura: [Setkab, Youtefa](https://setkab.go.id/jembatan-pelengkung-terpanjang-di-papua-presiden-jokowi-resmikan-jembatan-youtefa/), [Antara, tari di atas perahu](https://papua.antaranews.com/berita/705513/menparekraf-sandiaga-festival-danau-sentani-angkat-potensi-wisata-jayapura)

Teknik:
- Suara dari derau dan filter: [DEV Community](https://dev.to/hexshift/how-to-create-procedural-audio-effects-in-javascript-with-web-audio-api-199e), [web.dev](https://web.dev/articles/webaudio-games)
- Penonton dalam satu gambar: [forum three.js](https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928)
- Meluncur setelah tanjakan: [Mario Wiki](https://www.mariowiki.com/Gliding)
- Gangguan di aplikasi anak: [Audit aplikasi anak](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916741), [The Conversation](https://theconversation.edu.au/3-ways-app-developers-keep-kids-glued-to-the-screen-and-what-to-do-about-it-191672)

Sebagian besar dibaca lewat ringkasan hasil pencarian, bukan halaman lengkapnya. Panjang dan ukuran yang berbeda antarsumber tidak dipakai di permainan.

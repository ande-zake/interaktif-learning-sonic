# Riset dan rancangan: tantangan khas 20 kota

24 Desember 2026. Status: kedua puluh kota sudah dibuat. Bagian 1 sampai 6 ditulis untuk 12 kota pertama, bagian 7 untuk delapan kota tambahan. Belum dicoba di HP sungguhan.

## 1. Mengapa kota dulu terasa sama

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
| **Palembang** | Tepi Sungai Musi | **Jembatan Ampera**: bagian tengahnya terangkat, perahu bidar lewat di bawah | Melompati perahu bidar | Hitung pendayung bidar yang kurang |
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

## 7. Delapan kota tambahan

| Kota | Momen khas | Lompatan akhir | Soal yang menyatu |
|---|---|---|---|
| **Banda Aceh** | Truk naik **kapal feri** ke Pulau Weh. Pulau di kejauhan bergeser selama kapal berlayar | Mendarat di dekat Tugu Kilometer Nol | Hitung lumba-lumba supaya pintu feri turun |
| **Padang** | Lewat di bawah **air terjun Lembah Anai**, lalu **Kelok Sembilan** | Mendarat di dekat batu Malin Kundang | Membaca "cabai", "nasi", "rumah" |
| **Pekanbaru** | Berlomba dengan **perahu jalur** dan penari cilik di haluannya | Melompati ombak Bono | Hitung pendayung yang kurang |
| **Jambi** | Hari menjadi **malam**: kunang-kunang, bulan, lalu semua lampu jembatan menyala | Melompati dua angsa | Hitung lampu |
| **Bandar Lampung** | **Gajah** menyemburkan air dan memberi jalan | Lumba-lumba ikut melompat | Urutkan gajah dari kecil ke besar atau sebaliknya |
| **Semarang** | **Enam pintu Lawang Sewu** terbuka satu per satu, dilihat dari belakang truk | Melompati Warak Ngendog dan telurnya | Hitung pintu, pola batik |
| **Banjarmasin** | **Titian apung** bergoyang di tengah pasar terapung | Melompati jukung | Bandingkan jeruk dan pisang |
| **Manado** | **Menyelam** di antara karang dan ikan, lalu bertemu penyu besar | Jalan **kolintang** yang berbunyi saat dilindas | Kata Inggris untuk hewan laut |

Catatan ketepatan:
- Tugu Kilometer Nol berada di Pulau Weh (Sabang), bukan di kota Banda Aceh. Permainan menyebut Pulau Weh. Tema tsunami sengaja tidak dipakai.
- Kelok Sembilan dan Lembah Anai berada di Sumatera Barat, di luar kota Padang. Malin Kundang disebut sebagai cerita rakyat.
- Pacu jalur berasal dari Kuantan Singingi, dan Bono dari Sungai Kampar. Keduanya di Riau, bukan di kota Pekanbaru.
- Candi Muaro Jambi berada di luar kota Jambi. Bentuk candinya disederhanakan.
- Way Kambas dan Anak Krakatau berada di wilayah Lampung, bukan di kota Bandar Lampung.
- Lawang Sewu berarti "seribu pintu", hanya nama. Jumlah pintunya tidak benar-benar seribu.
- Warak Ngendog disebut sebagai hewan khayalan.
- Dari pengetahuan umum, belum dipastikan lewat pencarian: Malin Kundang di Pantai Air Manis, sepasang angsa sebagai lambang Jambi, tanjakan Gombel, lampu malam Gentala Arasy, dan kolintang dari Minahasa.
- Alat musik daerah seperti rapai, talempong, dan panting tidak ditiru persis. Lagunya karangan sendiri dengan alat yang mirip warnanya.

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
- Banda Aceh: [Masjid Raya Baiturrahman](https://www.indonesia.travel/id-id/travel-ideas/pilgrimage/masjid-raya-baiturrahman/), [Tirto, Kilometer Nol](https://tirto.id/monumen-kilometer-nol-ikon-sabang-yang-berdiri-di-ujung-tebing-gZ2d), [Wikivoyage, Pulau Weh](https://en.wikivoyage.org/wiki/Pulau_Weh)
- Padang: [Kelok 9](https://wikiwand.com/EN/Kelok_9), [Dangerous Roads](https://www.dangerousroads.org/asia/indonesia/kelok-sembilan)
- Pekanbaru: [Pacu Jalur](https://en.wikipedia.org/wiki/Pacu_Jalur), [detikSumut, penari cilik](https://www.detik.com/sumut/berita/d-7991899/mengenal-penari-cilik-onjai-di-pacu-jalur-kuansing-yang-viral-ini-perannya), [Mongabay, Bono](https://mongabay.co.id/2013/02/11/mongabay-travel-gelombang-bono-idaman-peselancar-di-teras-hutan-incaran-pebisnis-kayu/)
- Jambi: [Wikivoyage](https://en.wikivoyage.org/wiki/Jambi), [Gentala Arasy](https://wanderlog.com/place/details/5209630/gentala-arasy-tower)
- Bandar Lampung: [detikSumbagsel, siger](https://www.detik.com/sumbagsel/budaya/d-7924832/mengenal-siger-lampung-mahkota-kepala-yang-jadi-ikon-lampung), [Liputan6](https://www.liputan6.com/hot/read/6199760/tempat-wisata-di-lampung)
- Semarang: [Indonesia.travel](https://www.indonesia.travel/id-id/travel-ideas/culture/semarang-attractions-not-to-be-missed/), [CNN Indonesia](https://www.cnnindonesia.com/gaya-hidup/20201003124820-275-553964/menapak-jejak-sejarah-kota-semarang), [Warak Ngendog](https://en.wikipedia.org/wiki/Warak_ngendog)
- Banjarmasin: [detikKalimantan, Lok Baintan](https://www.detik.com/kalimantan/wisata/d-8063763/pasar-terapung-lok-baintan-sejarah-daya-tarik-wisata-lokasi/amp), [Wikivoyage](https://en.wikivoyage.org/wiki/Banjarmasin)
- Manado: [Indonesia.travel](https://www.indonesia.travel/id-id/travel-ideas/adventure/exciting-experiences-in-and-around-manado/), [Liputan6](https://www.liputan6.com/hot/read/6193592/tempat-wisata-di-manado)

Teknik:
- Suara dari derau dan filter: [DEV Community](https://dev.to/hexshift/how-to-create-procedural-audio-effects-in-javascript-with-web-audio-api-199e), [web.dev](https://web.dev/articles/webaudio-games)
- Penonton dalam satu gambar: [forum three.js](https://discourse.threejs.org/t/one-draw-call-massive-crowd-performance-engineering-in-three-js/89928)
- Meluncur setelah tanjakan: [Mario Wiki](https://www.mariowiki.com/Gliding)
- Gangguan di aplikasi anak: [Audit aplikasi anak](https://pmc.ncbi.nlm.nih.gov/articles/PMC8916741), [The Conversation](https://theconversation.edu.au/3-ways-app-developers-keep-kids-glued-to-the-screen-and-what-to-do-about-it-191672)

Sebagian besar dibaca lewat ringkasan hasil pencarian, bukan halaman lengkapnya. Panjang dan ukuran yang berbeda antarsumber tidak dipakai di permainan.

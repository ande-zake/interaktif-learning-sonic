# Garasi Kilat

Game belajar berbasis web untuk anak 3–6 tahun: merakit mobil, menebak jarak luncur, dan mengenal angka.

- `index.html`: garasi dan lintasan 2D, termasuk Garasi Mainanku (foto hanya disimpan di perangkat)
- `3d.html`: garasi 3D berisi Si Durian, Landak Lumpur, Paus Gempa, dan Komodo Karang
- `luncur3d.html`: lintasan luncur 3D dengan tebakan bendera 1–10
- `main3d.html?main=landak`: berhitung daun 1–10 bersama Landak
- `main3d.html?main=paus`: menebak benda terapung atau tenggelam bersama Paus
- `main3d.html?main=komodo`: melengkapi pola batu bersama Komodo
- `main3d.html?main=trek`: trek lumpur dan gundukan untuk monster truck
- `docs/RANCANGAN.md`: riset dan rancangan

Semua tokoh, mobil, dan lintasan adalah karya orisinal. Tanpa iklan, akun, atau pelacak.

## Menjalankan di komputer

```
python -m http.server 8123 --bind 127.0.0.1
```

Lalu buka `http://localhost:8123`.

Pustaka: [three.js](https://threejs.org) 0.187, lisensi MIT (`vendor/three/LICENSE`).

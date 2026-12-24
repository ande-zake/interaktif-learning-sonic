// Bengkel Hias: lemari skin yang dibuka dengan mur emas, dan Bengkel Cat tempat anak menyusun polanya sendiri.
import * as THREE from 'three';
import { buatArena, $, S, V, KATA, WORD, tenang } from './arena3d.js';
import { MOBIL3D, mobilDipilih, pilihMobil, buatMobil, buang } from './mobil3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { nada, hembus } from './suara3d.js';
import { label, sebut } from './bahasa3d.js';
import { MOTIF, VELG, JEJAK, STEMPEL, gambarMotif, gambarStempel } from './skin3d.js';
import { MUR, mur, punya, buka, kotaSelesai, skinTruk, pakaiSkin } from './hadiah3d.js';

const { sin, cos, PI, exp, max } = Math, KOTA = { yogyakarta: 'Yogyakarta', bandung: 'Bandung', medan: 'Medan', palembang: 'Palembang', denpasar: 'Denpasar', banjarmasin: 'Banjarmasin', makassar: 'Makassar', jayapura: 'Jayapura' };
const RAK = { motif: ['🎨', 'Motif', 'Pattern', MOTIF, 'polos'], velg: ['🛞', 'Velg', 'Wheels', VELG, 'asli'], jejak: ['🌈', 'Jejak', 'Trail', JEJAK, 'debu'] };

export function mulai() {
  const arena = buatArena({ polos: true, luas: 5, kabut: [30, 80] }), { scene, lihat, taruh, pesan } = arena, efek = buatEfek(scene, arena.kamera, arena.renderer, tenang);
  // Panggung putar kecil di bengkel.
  taruh(new THREE.CircleGeometry(40, 48).rotateX(-PI / 2).translate(0, -.42, 0), S(0xf0dcb4, .95), false); taruh(new THREE.CylinderGeometry(3.1, 3.3, .4, 72).translate(0, -.21, 0), S(0x0d8f80, .5)); taruh(new THREE.TorusGeometry(3.05, .07, 10, 90).rotateX(PI / 2), S(0xffc93c, .35), false); taruh(new THREE.BoxGeometry(40, 9, .3).translate(0, 3.6, -7), S(0xfff3da, .9), false);
  for (let i = -4; i < 5; i++) taruh(new THREE.BoxGeometry(1.1, 9, .1).translate(i * 2.4, 3.6, -6.8), S(i % 2 ? 0xffd98a : 0xbfe6df, .9), false);
  let id, truk, nos, laju = 0, putar = .6, seret = 0, rak = 'motif', coba = null, cap = [], kantong; const wadah = new THREE.Group(); scene.add(wadah);
  kantong = document.createElement('div'); kantong.id = 'tangki'; $('kanvas').parentElement.append(kantong); const isiKantong = () => { kantong.innerHTML = `${MUR} ${mur()}`; };
  function ganti(baru) { if (truk) { wadah.remove(truk.mobil); buang(truk.mobil); } id = baru; pilihMobil(id); truk = buatMobil(id); nos = pasangNos(truk); wadah.add(truk.mobil); cap = [...skinTruk(id).cap]; coba = null; $('judul').textContent = MOBIL3D[id].nama; truk.hentak?.(-2); }
  const pakai = ubah => { truk.skin({ ...skinTruk(id), ...ubah }); truk.hentak?.(1.2); if ('jejak' in ubah || 'velg' in ubah) laju = 9; };

  /* ---------- rak ---------- */
  const terbuka = (r, k) => { const [, , harga, , , kota] = r === 'motif' ? MOTIF[k] : RAK[r][3][k]; return r === 'motif' && kota ? kotaSelesai(kota) : !harga || punya(r + ':' + k); };
  const contoh = (r, k) => { if (r === 'motif') return `<img src="${gambarMotif(k, cap)}" width="52" height="52" alt="">`; if (r === 'jejak') return `<b class="lambang">${JEJAK[k][3]}</b>`; const v = VELG[k]; return `<i class="velg" style="background:${!v[3] ? 'radial-gradient(#fff 18%,#8f8aa8 20%)' : v[3] === 'pelangi' ? 'conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)' : `repeating-conic-gradient(${v[3]} 0 ${180 / v[5]}deg,${v[4]} 0 ${360 / v[5]}deg)`}"></i>`; };
  const tombol = (isi, nama, kelas, aksi) => { const b = document.createElement('button'); b.innerHTML = isi; b.className = kelas; b.setAttribute('aria-label', nama); b.onclick = aksi; return b; }, baris = (kelas, ...isi) => { const d = document.createElement('div'); d.className = kelas; d.append(...isi); return d; };
  function gambarRak(gulir) {
    const kini = skinTruk(id)[rak] || RAK[rak][4], daftar = RAK[rak][3], tab = Object.entries(RAK).map(([k, [ik, a, b]]) => tombol(`${ik} ${label(a, b)}`, a, 'tab' + (k === rak ? ' aktif' : ''), () => { rak = k; batal(); gambarRak(); sebut(a, b); })); tab.push(tombol('🚚', 'Ganti truk', 'tab gantitruk', () => { const L = Object.keys(MOBIL3D); ganti(L[(L.indexOf(id) + 1) % L.length]); gambarRak(); sebut(...MOBIL3D[id].sebut); }));
    const isi = Object.entries(daftar).map(([k, d]) => { const ada = terbuka(rak, k), kota = rak === 'motif' && d[5]; return tombol(`${contoh(rak, k)}<span>${d[0]}</span>${ada ? '' : `<em>${kota ? '🗺️' : MUR + d[2]}</em>`}`, d[0] + (ada ? '' : kota ? `, terbuka dari kota ${KOTA[kota]}` : `, ${d[2]} mur`), 'skin' + (ada ? '' : ' kunci') + (k === kini ? ' dipakai' : '') + (coba === k ? ' dicoba' : ''), () => pilih(k)); });
    const rel = baris('rel', ...isi), lama = $('jawab').querySelector('.rel')?.scrollLeft; $('jawab').replaceChildren(baris('tabrak', ...tab), rel, ...tawaran()); if (gulir) rel.scrollLeft = lama || 0; else rel.querySelector('.dipakai')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  const batal = () => { if (coba) { coba = null; pakai({}); } };
  function pilih(k) {
    const d = RAK[rak][3][k]; if (rak === 'motif' && k === 'buatanku') return bengkelCat();
    if (terbuka(rak, k)) { coba = null; pakaiSkin(id, { [rak]: k }); pakai({ [rak]: k }); nada(659, .2); nada(880, .3, .1); sebut(d[0], d[1]); return gambarRak(true); }
    // Yang masih terkunci boleh dicoba dulu di truk.
    coba = k; pakai({ [rak]: k }); nada(440, .15); const kota = rak === 'motif' && d[5]; if (kota) pesan(`${d[0]} terbuka kalau kamu menyelesaikan kota ${KOTA[kota]}!`, `Finish ${KOTA[kota]} on the map to open ${d[1]}!`); else { const kurang = d[2] - mur(); if (kurang <= 0) pesan(`${d[0]} harganya ${KATA[d[2]]} mur. Mau dibuka?`, `${d[1]} costs ${WORD[d[2]]} nuts. Open it?`); else pesan(`Butuh ${KATA[d[2]]} mur. Kamu punya ${KATA[mur()] ?? mur()}. Kurang ${KATA[kurang]} lagi!`, `You need ${WORD[d[2]]} nuts. ${WORD[kurang]} more to go!`); } gambarRak(true);
  }
  function tawaran() {
    if (!coba) return []; const d = RAK[rak][3][coba], kota = rak === 'motif' && d[5]; if (kota) return [baris('tawar', tombol(`🗺️ ${label('Ke ' + KOTA[kota], 'Go to the map')}`, 'Ke peta', 'utama', () => { location.href = 'main3d.html?main=peta'; }))];
    const n = mur(), cukup = n >= d[2], kotak = document.createElement('p'); kotak.className = 'hitungmur'; kotak.innerHTML = Array.from({ length: d[2] }, (_, i) => `<i class="${i < n ? 'ada' : ''}">${MUR}</i>`).join('');
    return [baris('tawar', kotak, cukup ? tombol(label('Buka! 🔓', 'Open it!'), 'Buka', 'utama', () => { if (buka(rak + ':' + coba, d[2])) return; const k = coba; coba = null; pakaiSkin(id, { [rak]: k }); pakai({ [rak]: k }); isiKantong(); arena.rayakan(V(0, 2.4, 0)); pesan(`${d[0]} jadi milikmu!`, `${d[1]} is yours!`); gambarRak(true); }) : tombol(label('🏟️ Cari mur', 'Get nuts'), 'Cari mur di stadion', 'utama', () => { location.href = 'main3d.html?main=stadion'; }))];
  }

  /* ---------- Bengkel Cat: 2 sampai 4 stempel yang berulang ---------- */
  const nama = i => STEMPEL[i][0], en = i => STEMPEL[i][1];
  function bengkelCat() { coba = null; if (cap.length < 2) cap = []; pesan('Buat polamu sendiri! Pilih dua sampai empat gambar.', 'Make your own pattern! Pick two to four stamps.'); gambarCat(); }
  function gambarCat() {
    const n = cap.length, slot = Array.from({ length: 4 }, (_, i) => { const b = tombol(i < n ? gambarStempel(cap[i], 34) : '', i < n ? `Hapus ${nama(cap[i])}` : 'Kosong', 'slot' + (i < n ? '' : ' kosong'), () => { cap.splice(i, 1); nada(240, .12); ubahCap(); }); b.disabled = i >= n; return b; });
    const ulang = document.createElement('p'); ulang.className = 'ulangan'; ulang.innerHTML = n > 1 ? '=&nbsp;' + Array.from({ length: Math.max(6, n * 2) }, (_, i) => gambarStempel(cap[i % n], 22)).join('') + '…' : '';
    $('jawab').replaceChildren(baris('slotcap', ...slot, ulang), baris('stempel', ...STEMPEL.map((s, i) => { const b = tombol(gambarStempel(i, 40), s[0], '', () => { cap.push(i); nada(s[4], .25); sebut(s[0], s[1]); ubahCap(); }); b.disabled = n >= 4; return b; })), baris('tawar', tombol('⬅️', 'Kembali', 'kecil', () => { cap = [...skinTruk(id).cap]; pakai({}); gambarRak(); }), Object.assign(tombol(label('🖌️ Cat!', 'Paint!'), 'Cat truk', 'utama', jadi), { disabled: n < 2 })));
  }
  function ubahCap() { pakai(cap.length > 1 ? { motif: 'buatanku', cap } : { motif: 'polos' }); gambarCat(); }
  function jadi() { pakaiSkin(id, { motif: 'buatanku', cap: [...cap] }); pakai({}); arena.rayakan(V(0, 2.4, 0)); hembus(1400, .5, .2, 300); cap.forEach((c, i) => nada(STEMPEL[c][4], .3, .4 + i * .28)); const sama = cap.every(c => c === cap[0]); pesan(sama ? `Semuanya ${nama(cap[0])}!` : `Polamu ${cap.map(nama).join(', ')}, lalu berulang!`, sama ? `All ${en(cap[0])}!` : `Your pattern: ${cap.map(en).join(', ')}, again and again!`); rak = 'motif'; gambarRak(); }

  const K = $('kanvas'); let tekan = null; K.style.touchAction = 'none'; K.addEventListener('pointerdown', e => { tekan = e.clientX; laju = max(laju, 5); }); K.addEventListener('pointermove', e => { if (tekan !== null) { seret = (e.clientX - tekan) * .012; putar += seret; tekan = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) K.addEventListener(n, () => { tekan = null; });
  ganti(mobilDipilih());
  const langkah = arena.jalankan((dt, t) => {
    laju *= exp(-dt * .7); if (laju < .3) laju = 0; if (tekan === null) { seret *= exp(-dt * 3); putar += seret + (tenang ? 0 : dt * .28); } wadah.rotation.y = putar; truk.roda.forEach(r => { r.rotation.z -= r.userData.arah * laju * dt / truk.jari; }); wadah.updateMatrixWorld(); nos.maju(dt, t, 0, efek, 1, tenang); truk.gerak?.(dt, tenang ? 0 : laju, t, 0); efek.maju(dt, () => .02);
    lihat.incar.set(0, 1.15, 0); lihat.arah.set(0, .3, 1); lihat.lebar = arena.kamera.aspect < 1 ? 5.9 : 8; lihat.tinggi = 4.4;
  }, () => { pesan('Hias trukmu!', 'Decorate your truck!'); isiKantong(); gambarRak(); });
  window.arena3d = { langkah, ...arena, THREE, ganti, pakai, truk: () => truk, putar: a => { putar = a; }, rak: r => { batal(); rak = r; gambarRak(); }, pilih, bengkelCat };
}

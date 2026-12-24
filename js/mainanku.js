// Garasi Mainanku: foto mainan atau gambar anak menjadi mobil.
// Gambar diolah dan disimpan (IndexedDB) di perangkat ini. Tidak ada yang dikirim ke internet.
const MAKS = 12, SISI = 600;

/* ---------- penyimpanan ---------- */
const bukaDB = () => new Promise((ok, gagal) => {
  const r = indexedDB.open('garasi-mainanku', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('mobil', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error);
});
async function db(mode, kerja) {
  const d = await bukaDB();
  try {
    return await new Promise((ok, gagal) => {
      const t = d.transaction('mobil', mode), r = kerja(t.objectStore('mobil'));
      t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => gagal(t.error);
    });
  } finally { d.close(); }
}

/* ---------- foto menjadi mobil ---------- */
function bentukMobil(url, w, h, pakaiRoda) {
  const s = Math.min(290 / w, (pakaiRoda ? 126 : 150) / h), W = w * s, H = h * s;
  const alas = pakaiRoda ? 142 : 165, r = 26, jarak = Math.max(W * .3, r + 4);
  return {
    badan: () => `<image href="${url}" x="${160 - W / 2}" y="${alas - H}" width="${W}" height="${H}"/>`,
    roda: pakaiRoda ? [[160 - jarak, 165 - r, r], [160 + jarak, 165 - r, r]] : []
  };
}
function daftarkan(m) {
  const url = URL.createObjectURL(m.blob);
  MOBIL[m.id] = { nama: m.nama, warna: '', foto: url, ...bentukMobil(url, m.w, m.h, m.roda) };
}
const jumlahFoto = () => Object.values(MOBIL).filter(m => m.foto).length;

/* ---------- olah gambar ---------- */
let sumber = null, hasil = null, balik = false, roda = false, urutan = 0;

async function bacaGambar(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const s = Math.min(1, SISI / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}

// Hapus latar polos: mulai dari tepi foto, menjalar ke warna yang mirip warna tepi.
function hapusLatar(d, w, h, batas) {
  const tepi = [];
  for (let x = 0; x < w; x++) tepi.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) tepi.push(y * w, y * w + w - 1);
  const [R, G_, B] = [0, 1, 2].map(k => tepi.map(p => d[p * 4 + k]).sort((a, b) => a - b)[tepi.length >> 1]);
  const mirip = p => Math.hypot(d[p * 4] - R, d[p * 4 + 1] - G_, d[p * 4 + 2] - B) < batas;
  const lihat = new Uint8Array(w * h), antre = [];
  const cek = p => { if (!lihat[p]) { lihat[p] = 1; if (mirip(p)) antre.push(p); } };
  tepi.forEach(cek);
  while (antre.length) {
    const p = antre.pop(), x = p % w;
    d[p * 4 + 3] = 0;
    if (x) cek(p - 1);
    if (x < w - 1) cek(p + 1);
    if (p >= w) cek(p - w);
    if (p < w * (h - 1)) cek(p + w);
  }
}
// Haluskan tepi potongan supaya tidak bergerigi.
function haluskanTepi(d, w, h) {
  const penuh = new Uint8Array(w * h);
  for (let p = 0; p < penuh.length; p++) penuh[p] = d[p * 4 + 3] ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!penuh[y * w + x]) continue;
    let isi = 0, semua = 0;
    for (let j = Math.max(0, y - 2); j <= Math.min(h - 1, y + 2); j++)
      for (let i = Math.max(0, x - 2); i <= Math.min(w - 1, x + 2); i++) { semua++; isi += penuh[j * w + i]; }
    if (isi < semua) d[(y * w + x) * 4 + 3] = 255 * Math.max(0, Math.min(1, (isi / semua - .4) * 1.9));
  }
}
// Kotak yang memuat mainan. Bintik kecil diabaikan.
function kotakIsi(d, w, h) {
  const kol = new Uint32Array(w), bar = new Uint32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { kol[x]++; bar[y]++; }
  const ujung = (a, min) => [a.findIndex(n => n > min), a.length - 1 - [...a].reverse().findIndex(n => n > min)];
  const [x1, x2] = ujung(kol, h * .015), [y1, y2] = ujung(bar, w * .015);
  return x1 < 0 || y1 < 0 || x2 - x1 < w * .08 || y2 - y1 < h * .05 ? null : [x1, y1, x2 - x1 + 1, y2 - y1 + 1];
}

async function olah() {
  const giliran = ++urutan, { width: w, height: h } = sumber, batas = +$('latar').value;
  $('simpanFoto').disabled = true;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(sumber, 0, 0);
  let kotak = [0, 0, w, h], pesan = '';
  if (batas) {
    const data = g.getImageData(0, 0, w, h);
    hapusLatar(data.data, w, h, batas);
    haluskanTepi(data.data, w, h);
    const isi = kotakIsi(data.data, w, h);
    if (isi) { g.putImageData(data, 0, 0); kotak = isi; } else pesan = 'Mainannya ikut terhapus. Geser ke kiri, ya.';
  }
  const [x, y, W, H] = kotak, akhir = document.createElement('canvas');
  akhir.width = W; akhir.height = H;
  const a = akhir.getContext('2d');
  if (balik) { a.translate(W, 0); a.scale(-1, 1); }
  a.drawImage(c, x, y, W, H, 0, 0, W, H);
  const blob = await new Promise(ok => akhir.toBlob(ok, 'image/png'));
  if (giliran !== urutan) return;
  if (!blob) { $('pesanFoto').textContent = 'Gambar ini tidak bisa diolah. Coba yang lain, ya.'; return; }
  if (hasil) URL.revokeObjectURL(hasil.url);
  hasil = { blob, w: W, h: H, url: URL.createObjectURL(blob) };
  $('pesanFoto').textContent = pesan;
  $('simpanFoto').disabled = false;
  pratinjau();
}
function pratinjau() {
  const m = bentukMobil(hasil.url, hasil.w, hasil.h, roda);
  $('lihatFoto').innerHTML = m.badan() + m.roda.map(([x, y, r]) => gambarRoda(st.roda, x, y, r)).join('');
  $('balikFoto').setAttribute('aria-pressed', balik); $('rodaFoto').setAttribute('aria-pressed', roda);
}

/* ---------- jendela ---------- */
function bersihkan() {
  urutan++;
  if (hasil) URL.revokeObjectURL(hasil.url);
  sumber = hasil = null; balik = roda = false;
  $('latar').value = 45; $('namaFoto').value = ''; $('pesanFoto').textContent = ''; $('lihatFoto').innerHTML = '';
  $('pilihFoto').hidden = false; $('aturFoto').hidden = true;
}
bukaMainanku = () => {
  bersihkan();
  if (jumlahFoto() >= MAKS) { $('pesanFoto').textContent = `Garasi sudah penuh (${MAKS} mobil). Hapus satu dulu, ya.`; $('pilihFoto').hidden = true; }
  $('jendelaFoto').showModal();
  if (jumlahFoto() < MAKS) ucap('Yuk, masukkan mobil mainanmu!');
};
$('jendelaFoto').addEventListener('close', bersihkan);
$('batalFoto').onclick = () => $('jendelaFoto').close();
$('kamera').onclick = () => $('berkasKamera').click();
$('galeri').onclick = () => $('berkasGaleri').click();
$('berkasKamera').onchange = $('berkasGaleri').onchange = async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  const giliran = ++urutan;
  $('pesanFoto').textContent = 'Sebentar, ya...';
  try {
    const c = await bacaGambar(file);
    if (giliran !== urutan) return;
    sumber = c;
    $('pilihFoto').hidden = true; $('aturFoto').hidden = false;
    await olah();
  } catch {
    if (giliran === urutan) $('pesanFoto').textContent = 'Gambar ini tidak bisa dibuka. Coba foto JPG atau PNG, ya.';
  }
};
let tunda;
$('latar').oninput = () => { $('simpanFoto').disabled = true; clearTimeout(tunda); tunda = setTimeout(() => sumber && olah(), 120); };
$('balikFoto').onclick = () => { balik = !balik; olah(); };
$('rodaFoto').onclick = () => { roda = !roda; if (hasil) pratinjau(); };

$('simpanFoto').onclick = async () => {
  if (!hasil) return;
  $('simpanFoto').disabled = true;
  let n = 1;
  while (Object.values(MOBIL).some(m => m.nama === `Mobilku ${n}`)) n++;
  const m = { id: 'foto-' + Date.now(), nama: $('namaFoto').value.trim() || `Mobilku ${n}`, blob: hasil.blob, w: hasil.w, h: hasil.h, roda };
  let tersimpan = true;
  try { await db('readwrite', s => s.put(m)); navigator.storage?.persist?.().catch(() => {}); } catch { tersimpan = false; }
  daftarkan(m);
  st.mobil = m.id;
  gambarPilihan(); segarkan();
  $('jendelaFoto').close();
  $('kabar').textContent = tersimpan ? '' : 'Mobil ini belum bisa disimpan. Ia hilang saat halaman ditutup.';
  nada(660, .3); ucap(`${m.nama} siap meluncur!`);
};

/* ---------- hapus ---------- */
$('hapusFoto').onclick = () => { $('tanyaHapus').textContent = `Hapus ${MOBIL[st.mobil].nama} dari garasi?`; $('jendelaHapus').showModal(); };
$('tidakHapus').onclick = () => $('jendelaHapus').close();
$('yaHapus').onclick = async () => {
  const id = st.mobil, m = MOBIL[id];
  $('jendelaHapus').close();
  if (!m?.foto) return;
  try { await db('readwrite', s => s.delete(id)); } catch { $('kabar').textContent = 'Mobil belum bisa dihapus. Coba lagi, ya.'; return; }
  delete MOBIL[id];
  st.mobil = 'durian';
  gambarPilihan(); segarkan();
  URL.revokeObjectURL(m.foto);
};

/* ---------- muat koleksi ---------- */
(async () => {
  let semua;
  try { semua = await db('readonly', s => s.getAll()); } catch { return; }
  if (!semua.length) return;
  semua.forEach(daftarkan);
  if (st.mobil === 'durian' && MOBIL[mobilTersimpan]) st.mobil = mobilTersimpan;
  gambarPilihan(); segarkan();
})();

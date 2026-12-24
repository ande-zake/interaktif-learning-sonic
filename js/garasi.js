const $ = id => document.getElementById(id);
const CAT = [['merah', '#ff5252'], ['jingga', '#ff8a3d'], ['kuning', '#ffd23f'], ['hijau', '#5bbf4a'], ['biru', '#3fa7ff'], ['ungu', '#9b7bff']];
const KATA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
const KUNCI = 'garasi-kilat-v1';

/* ---------- simpanan ---------- */
let mobilTersimpan = '', bukaMainanku = () => {}; // diisi mainanku.js
const st = { mobil: 'durian', roda: 'bintang', cat: {}, suara: true };
try {
  const s = JSON.parse(localStorage.getItem(KUNCI)) || {};
  mobilTersimpan = s.mobil;
  if (MOBIL[s.mobil]) st.mobil = s.mobil;
  if (RODA[s.roda]) st.roda = s.roda;
  for (const id in MOBIL) if (CAT.some(c => c[1] === s.cat?.[id])) st.cat[id] = s.cat[id];
  if (s.suara === false) st.suara = false;
} catch { /* penyimpanan tidak tersedia: tetap bisa main */ }
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch { /* abaikan */ } };

/* ---------- suara ---------- */
let audio;
function nada(f, lama = .15) {
  if (!st.suara) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  audio ||= new AC();
  if (audio.state === 'suspended') audio.resume();
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + lama);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + lama);
}
function ucap(teks) {
  if (!st.suara || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = 'id-ID'; u.rate = .9;
  const v = speechSynthesis.getVoices().find(v => /^(id|in)\b/i.test(v.lang));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/* ---------- garasi ---------- */
const aman = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function kelompok(wadah, isi, saatPilih) {
  $(wadah).innerHTML = isi.map(([nilai, label, dalam, gaya = '']) =>
    `<button data-v="${nilai}" aria-label="${aman(label)}" style="${gaya}">${dalam}</button>`).join('');
  $(wadah).onclick = e => { const b = e.target.closest('button'); if (b) saatPilih(b.dataset.v); };
}
const tandai = (wadah, nilai) => $(wadah).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(nilai)));

function gambarPilihan() {
  const isi = Object.entries(MOBIL).map(([id, m]) => [id, m.nama, `<svg viewBox="0 0 320 180"></svg>`]);
  isi.push(['tambah', 'Tambah mainanku', '<span>📷</span>Mainanku']);
  kelompok('pilihan', isi, id => {
    if (id === 'tambah') return bukaMainanku();
    st.mobil = id; nada(440); segarkan(); ucap(MOBIL[id].nama);
  });
}
gambarPilihan();
kelompok('warna', CAT.map(([n, c]) => [c, 'Cat ' + n, '', `background:${c}`]),
  c => { st.cat[st.mobil] = c; nada(560); segarkan(); ucap(CAT.find(x => x[1] === c)[0]); });
kelompok('roda', Object.entries(RODA).map(([id, r]) => [id, r[0], `<svg viewBox="-1.1 -1.1 2.2 2.2">${gambarRoda(id, 0, 0, 1)}</svg>`]),
  id => { st.roda = id; nada(660); segarkan(); ucap(RODA[id][0]); });

function segarkan() {
  const warna = st.cat[st.mobil] || MOBIL[st.mobil].warna;
  $('mobilBesar').innerHTML = `<g class="melayang">${gambarMobil(st.mobil, warna, st.roda)}</g>`;
  $('mobilBesar').setAttribute('aria-label', MOBIL[st.mobil].nama);
  $('namaMobil').textContent = MOBIL[st.mobil].nama;
  $('pilihan').querySelectorAll('button:not([data-v=tambah])').forEach(b => { b.firstChild.innerHTML = gambarMobil(b.dataset.v, st.cat[b.dataset.v], st.roda); });
  const foto = !!MOBIL[st.mobil].foto;
  $('warna').hidden = foto; $('hapusFoto').hidden = !foto; $('ke3d').hidden = st.mobil !== 'durian'; $('roda').hidden = !MOBIL[st.mobil].roda.length;
  tandai('pilihan', st.mobil); tandai('warna', warna); tandai('roda', st.roda);
  $('warna').querySelectorAll('button').forEach(b => { b.textContent = b.dataset.v === warna ? '✓' : ''; });
  simpan();
}

/* ---------- lintasan luncur ----------
   Jarak = kecepatan² / (2 x hambatan). Kuadrat kecepatan sebanding dengan tinggi papan,
   jadi papan dua kali lebih tinggi membuat mobil dua kali lebih jauh. */
const TANAH = 380, UJUNG = 330, LANGKAH = 62, AWAL = 90, SKALA = .42;
const JALAN = { aspal: ['Jalan halus', 3, '#7d7a92'], rumput: ['Rumput', 2, '#69b84f'] };
let tinggi = 1, alas = 'aspal', tebakan = 0, melaju = false, x = AWAL, putaran = 0, bingkai = 0;

const yJalan = px => px >= UJUNG ? TANAH : TANAH - tinggi * 85 * ((UJUNG - px) / (UJUNG - 30)) ** 2;
const berhentiDi = () => tinggi * JALAN[alas][1];

function taruhMobil() {
  const y1 = yJalan(x - 32), y2 = yJalan(x + 32);
  const sudut = Math.atan2(y2 - y1, 64) * 180 / Math.PI;
  $('mobilJalan').setAttribute('transform', `translate(${x} ${(y1 + y2) / 2}) rotate(${sudut}) scale(${SKALA}) translate(-160 -165)`);
  $('mobilJalan').querySelectorAll('.putar').forEach(r => r.setAttribute('transform', `rotate(${putaran})`));
}
function gambarArena() {
  // Kurva ini sama persis dengan yJalan(), jadi roda menempel di papan.
  const papan = `M30 ${TANAH}V${yJalan(30)}Q${(30 + UJUNG) / 2} ${TANAH} ${UJUNG} ${TANAH}`;
  const bendera = KATA.slice(1).map((k, i) => {
    const n = i + 1, bx = UJUNG + n * LANGKAH, pilih = n === tebakan;
    return `<g class="bendera" data-n="${n}" tabindex="0" role="button" aria-label="Tebak ${k}" aria-pressed="${pilih}">
      <rect x="${bx - 31}" y="205" width="62" height="255" fill="transparent"/>
      <path d="M${bx} ${TANAH}V230" stroke="${G}" stroke-width="5"/>
      <rect x="${bx - 27}" y="${pilih ? 208 : 222}" width="54" height="54" rx="14" fill="${pilih ? '#ffd23f' : '#fffaf0'}" stroke="${G}" stroke-width="${pilih ? 6 : 4}"/>
      <text x="${bx}" y="${pilih ? 246 : 260}" text-anchor="middle" font-size="32" font-weight="800" fill="${G}">${n}</text></g>`;
  }).join('');
  $('arena').innerHTML = `
    <circle cx="880" cy="80" r="44" fill="#ffd23f"/>
    <path d="M0 330Q160 190 340 320T700 300T1000 320V470H0Z" fill="#a9dfa0"/>
    <g fill="#fff" opacity=".9"><ellipse cx="480" cy="80" rx="66" ry="24"/><ellipse cx="525" cy="62" rx="42" ry="26"/></g>
    <rect y="${TANAH}" width="1000" height="90" fill="${JALAN[alas][2]}"/>
    <path d="M0 ${TANAH}H1000" stroke="${G}" stroke-width="5"/>
    <path d="${papan}Z" fill="#16b8a6"/><path d="${papan}Z" fill="url(#volume)" stroke="${G}" stroke-width="4" stroke-linejoin="round"/>
    ${bendera}
    <g id="mobilJalan" pointer-events="none"><ellipse cx="160" cy="166" rx="135" ry="7" fill="#1b1140" opacity=".22"/>${gambarMobil(st.mobil, st.cat[st.mobil], st.roda)}</g><g id="pesta" pointer-events="none"></g>`;
  taruhMobil();
  tandai('tinggi', tinggi); tandai('alas', alas); tandai('angka', tebakan);
  $('jalan').disabled = melaju || !tebakan;
}
function siapkan(pesan) {
  cancelAnimationFrame(bingkai);
  melaju = false; tebakan = 0; x = AWAL; putaran = 0;
  gambarArena();
  if (pesan) { $('pesan').textContent = pesan; ucap(pesan); }
}
const AJAK = 'Mobilnya sampai bendera berapa? Tebak, yuk!';

kelompok('tinggi', [1, 2, 3].map(h => [h, `Papan tinggi ${KATA[h]}`,
  `<svg width="48" height="48" viewBox="0 0 48 48"><path d="M4 44V${44 - h * 13}Q18 42 44 44Z" fill="#16b8a6" stroke="${G}" stroke-width="3"/></svg>`]),
  h => { if (!melaju) { tinggi = +h; nada(300 + h * 100); siapkan(AJAK); } });
kelompok('alas', Object.entries(JALAN).map(([id, j]) => [id, j[0], id === 'aspal' ? '🛣️ Halus' : '🌿 Rumput']),
  id => { if (!melaju) { alas = id; nada(400); siapkan(AJAK); } });

function pilihTebakan(n) {
  if (melaju) return;
  if (x !== AWAL) { x = AWAL; putaran = 0; }
  tebakan = n;
  gambarArena();
  $('pesan').textContent = `Tebakanmu: ${tebakan}`;
  nada(500); ucap(KATA[tebakan]);
}
function tebak(e) {
  const b = e.target.closest('.bendera');
  if (!b || melaju) return;
  const n = +b.dataset.n;
  pilihTebakan(n);
  $('arena').querySelector(`[data-n="${n}"]`).focus({ preventScroll: true });
}
kelompok('angka', KATA.slice(1).map((k, i) => [i + 1, 'Tebak ' + k, i + 1]), n => pilihTebakan(+n));
$('arena').onclick = tebak;
$('arena').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tebak(e); } };

$('jalan').onclick = () => {
  if (melaju || !tebakan) return;
  x = AWAL; putaran = 0; melaju = true; gambarArena();
  $('pesan').textContent = 'Wuuusss!';
  const akhir = UJUNG + berhentiDi() * LANGKAH, rem = 330 / JALAN[alas][1];
  const puncak = Math.sqrt(2 * rem * (akhir - UJUNG)), yAwal = yJalan(AWAL);
  let lalu = performance.now(), lewat = 0;
  const gerak = kini => {
    const dt = Math.min((kini - lalu) / 1000, .05); lalu = kini;
    const v = x < UJUNG ? puncak * Math.sqrt((yJalan(x) - yAwal) / (TANAH - yAwal)) : Math.sqrt(2 * rem * Math.max(0, akhir - x));
    const maju = Math.min(Math.max(v, 45) * dt, akhir - x);
    x += maju; putaran += maju * 4.5;
    taruhMobil();
    const n = Math.floor((x - UJUNG) / LANGKAH + .001);
    if (n > lewat) { lewat = n; nada(330 + n * 55); $('pesan').textContent = `${n}`; }
    if (x < akhir - .01) bingkai = requestAnimationFrame(gerak); else selesai();
  };
  bingkai = requestAnimationFrame(gerak);
};
function selesai() {
  melaju = false; $('jalan').disabled = false;
  const n = berhentiDi(), beda = Math.abs(n - tebakan);
  const pesan = beda === 0 ? `Tepat! Mobil sampai di ${KATA[n]}!`
    : `Mobil sampai di ${KATA[n]}. Tebakanmu ${KATA[tebakan]}, selisihnya ${KATA[beda]}. Coba papan lain, yuk!`;
  $('pesan').textContent = pesan; ucap(pesan);
  if (beda === 0) {
    [523, 659, 784].forEach((f, i) => setTimeout(nada, i * 130, f, .3));
    $('pesta').innerHTML = Array.from({ length: 24 }, (_, i) =>
      `<circle cx="${x + Math.cos(i) * (50 + i * 4)}" cy="${270 + Math.sin(i) * (40 + i * 3)}" r="8" fill="${CAT[i % 6][1]}" stroke="${G}" stroke-width="2"/>`).join('');
  }
}

/* ---------- perpindahan halaman ---------- */
function buka(luncur) {
  $('garasi').hidden = luncur; $('luncur').hidden = !luncur;
  $('tabGarasi').setAttribute('aria-pressed', !luncur); $('tabLuncur').setAttribute('aria-pressed', luncur);
  if (luncur) siapkan(AJAK); else { cancelAnimationFrame(bingkai); melaju = false; window.speechSynthesis?.cancel(); }
}
$('tabGarasi').onclick = () => buka(false);
$('tabLuncur').onclick = $('keLuncur').onclick = () => buka(true);
function tandaSuara() { $('suara').textContent = st.suara ? '🔊' : '🔇'; $('suara').setAttribute('aria-pressed', st.suara); }
$('suara').onclick = () => { st.suara = !st.suara; if (!st.suara) window.speechSynthesis?.cancel(); tandaSuara(); simpan(); };

tandaSuara();
segarkan();

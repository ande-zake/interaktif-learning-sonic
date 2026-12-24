// Contoh 2D untuk halaman konsep: jawab soal, isi NOS, lalu pecahkan tembok busa.
{
const $ = id => document.getElementById(id), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MERAH = '#e8364f', BIRU = '#2f86d8', KUNING = '#ffc91f', HIJAU = '#3fae55';
const bola = c => `<i style="background:${c}"></i>`, NAMA = { [MERAH]: 'Merah', [BIRU]: 'Biru', [KUNING]: 'Kuning', [HIJAU]: 'Hijau' };
const teks = (s, x, y, u, c = '#2b2350') => `<text x="${x}" y="${y}" font-size="${u}" font-weight="800" text-anchor="middle" fill="${c}">${s}</text>`;
const butir = (d, y = 0) => d.map((c, i) => c ? `<circle cx="${(i - (d.length - 1) / 2) * 44}" cy="${y}" r="18" fill="${c}" stroke="#2b2350" stroke-width="3"/>` : teks('?', (i - (d.length - 1) / 2) * 44, y + 13, 38)).join('');
const papan = (n, x) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${20 - i * 15}" width="62" height="11" rx="3" fill="#c98b50" stroke="#2b2350" stroke-width="2.500"/>`).join('');
// [kalimat, gambar di papan, pilihan, jawaban]
const SOAL = {
  Pola: [['Warna apa berikutnya?', butir([MERAH, BIRU, MERAH, 0]), [KUNING, BIRU, HIJAU], BIRU], ['Warna apa berikutnya?', butir([KUNING, KUNING, HIJAU, KUNING, 0]), [KUNING, MERAH, HIJAU], KUNING], ['Warna apa berikutnya?', butir([MERAH, KUNING, BIRU, MERAH, 0]), [BIRU, KUNING, MERAH], KUNING]],
  Jumlah: [[2, 3, [4, 5, 6]], [1, 2, [3, 2, 4]], [4, 2, [5, 7, 6]]].map(([a, b, p]) => [`${a} papan ditambah ${b} papan. Berapa semuanya?`, papan(a, -96) + teks('+', 0, 18, 44) + papan(b, 34), p, a + b]),
  Kata: [['⚽', 'bo', 'la', ['ku', 'la', 'ju']], ['📖', 'bu', 'ku', ['ku', 'ti', 'pi']], ['🍞', 'ro', 'ti', ['la', 'da', 'ti']]].map(([g, a, b, p]) => ['Lengkapi katanya!', teks(g, -62, 20, 54) + teks(a + '_', 46, 16, 48), p, b])
};
let jenis = 'Kata', ke = 0, truk = TRUK[3], pilihan = [], keadaan = 'datang';
let W = 900, x = 0, v = 0, temboX = 0, api = 0, tekan = false, tank = 0, goyang = 0, putaran = 0, pental = 0, pecah = 0, bubar = [];
const T = 345, svg = $('panggung'), BATA = [];
for (let b = 0; b < 4; b++) for (let k = 0; k < 4; k++) BATA.push([k * 62 - 124 + (b % 2 ? 12 : 0), -44 - b * 40, [MERAH, KUNING, BIRU, HIJAU][(b + k) % 4]]);

svg.innerHTML = `<defs><linearGradient id="langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd6f7"/><stop offset="1" stop-color="#fff0c9"/></linearGradient>
  <linearGradient id="lumpur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5426"/><stop offset="1" stop-color="#5a3519"/></linearGradient></defs>
  <rect width="3000" height="420" fill="url(#langit)"/><g id="bukit"></g><g id="pohon"></g>
  <rect y="${T - 34}" width="3000" height="130" fill="url(#lumpur)"/><g id="kubang"></g><g id="teman"></g><g id="tembok"></g><g id="serpih"></g><g id="api"></g><g id="truk1"></g><g id="cip"></g><g id="meter"></g>`;
const ulang = (n, jarak, f) => Array.from({ length: n }, (_, i) => `<g transform="translate(${i * jarak} 0)">${f(i)}</g>`).join('');
$('bukit').innerHTML = ulang(12, 420, () => '<path d="M-60 320C40 150 150 150 230 250C280 190 340 190 420 320Z" fill="#a9d6a0"/>');
$('pohon').innerHTML = ulang(28, 190, i => `<path d="M60 ${T - 28}V230" stroke="#6b4021" stroke-width="13"/><circle cx="60" cy="${208 + i % 3 * 10}" r="46" fill="#4f9a45"/><circle cx="46" cy="${194 + i % 3 * 10}" r="24" fill="#7cbf5b"/><path d="M130 ${T - 30}q8-34 4-52m4 52q4-24 18-40" fill="none" stroke="#3f7f38" stroke-width="6" stroke-linecap="round"/>`);
$('kubang').innerHTML = ulang(24, 310, i => `<ellipse cx="120" cy="${T + 22 + i % 2 * 24}" rx="110" ry="11" fill="#3d210f"/><path d="M50 ${T + 18 + i % 2 * 24}q50-8 100-2" fill="none" stroke="#c98b50" stroke-width="4" stroke-linecap="round" opacity=".7"/>`);

function ukur() { W = 420 * svg.clientWidth / svg.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} 420`); }
const K = () => W < 800 ? .68 : .88, TX = () => W < 800 ? W * .17 : W * .24, ujung = () => TX() + 325 * K(), henti = () => Math.max(ujung() + 145, Math.min(W - 136, ujung() + 230));

function pasangTruk() {
  $('truk1').innerHTML = gambarTruk(truk, truk.cat[0]);
  const lain = TRUK[(TRUK.indexOf(truk) + 2) % TRUK.length]; $('teman').innerHTML = gambarTruk(lain, lain.cat[0]);
  roda = [...document.querySelectorAll('#truk1 .putar,#teman .putar')];
  $('pilih').innerHTML = TRUK.map((t, i) => `<button data-i="${i}" aria-pressed="${t === truk}">${t.nama.split(' ')[0]}</button>`).join('');
}
let roda = [];
function pasangSoal() {
  const [q, g, p] = SOAL[jenis][ke % 3]; pilihan = p; keadaan = 'datang'; pecah = 0; temboX = x + W + 180; tekan = false;
  $('jenis').innerHTML = Object.keys(SOAL).map(k => `<button data-k="${k}" aria-pressed="${k === jenis}">${k}</button>`).join('');
  $('tanya').textContent = q;
  $('jawab').innerHTML = p.map((a, i) => `<button data-j="${i}" ${NAMA[a] ? `aria-label="${NAMA[a]}"` : ''}>${NAMA[a] ? bola(a) : a}</button>`).join('');
  $('nos').classList.remove('siap');
  $('tembok').innerHTML = BATA.map(([a, b, c]) => `<rect x="${a}" y="${b}" width="58" height="37" rx="8" fill="${c}" stroke="#2b2350" stroke-width="3"/>`).join('') + `<g class="soal"><rect x="-124" y="-172" width="248" height="92" rx="16" fill="#fffaf0" stroke="#2b2350" stroke-width="4"/><g transform="translate(0 -126)">${g}</g></g>`;
}
const cipratan = (px, py, n, warna, kuat = 1) => { for (let i = 0; i < n && bubar.length < 90; i++) bubar.push({ x: px, y: py, vx: (-160 - Math.random() * 260) * kuat, vy: (-90 - Math.random() * 240) * kuat, r: 3 + Math.random() * 7, c: warna[i % warna.length], u: 1 }); };

let audio, derau;
function desis() {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); diam();
    const b = audio.createBuffer(1, audio.sampleRate, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime;
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(420, t + .35); f.frequency.exponentialRampToValueAtTime(1300, t + 2.4);
    g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.16, t + .12); s.connect(f).connect(g).connect(audio.destination); s.start(); derau = { s, g };
  } catch { /* tetap jalan tanpa suara */ }
}
function diam() { if (!derau) return; const t = audio.currentTime; derau.g.gain.setTargetAtTime(.0001, t, .12); derau.s.stop(t + .7); derau = null; }

$('jawab').onclick = e => {
  const b = e.target.closest('button'); if (!b || !['tanya', 'datang'].includes(keadaan)) return;
  if (pilihan[b.dataset.j] === SOAL[jenis][ke % 3][3]) {
    keadaan = 'siap'; tank = Math.min(3, tank + 1); $('tanya').textContent = 'Benar! Sekarang tahan NOS!'; $('nos').classList.add('siap');
    [...$('jawab').children].forEach(t => { t.disabled = t !== b; }); b.style.background = '#ffd23f';
  } else { b.disabled = true; pental = 1; $('tanya').textContent = 'Boing! Yuk, coba yang lain.'; cipratan(TX() + 250 * K(), T, 22, ['#5a3519', '#8a5426']); }
};
$('jenis').onclick = e => { const b = e.target.closest('button'); if (b) { jenis = b.dataset.k; ke = 0; pasangSoal(); } };
$('pilih').onclick = e => { const b = e.target.closest('button'); if (b) { truk = TRUK[b.dataset.i]; pasangTruk(); } };
const nyala = e => { if (e.type === 'keydown' && e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (tekan) return; tekan = true; desis(); };
const lepas = () => { if (tekan) { tekan = false; diam(); } };
const n = $('nos'); n.onpointerdown = e => { nyala(e); try { n.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } }; n.onpointerup = n.onpointercancel = n.onblur = n.onkeyup = lepas; n.onkeydown = nyala; n.oncontextmenu = e => e.preventDefault();

function lidah([px, py], p, [luar, tengah]) {
  const kedip = tenang ? 1 : .92 + .08 * Math.sin(putaran * 1.7) + .05 * Math.sin(putaran * 3.1), L = 165 * p * kedip;
  const k = (l, h, c, o) => `<path d="M0 ${-h}C${-l * .25} ${-h * 1.5} ${-l * .6} ${-h * .7} ${-l} 0C${-l * .6} ${h * .7} ${-l * .25} ${h * 1.5} 0 ${h}Z" fill="${c}" opacity="${o}"/>`;
  return `<g transform="translate(${px} ${py})${truk.tegak ? ' rotate(68)' : ''}">${k(L, 11, luar, .85)}${k(L * .72, 8, tengah, .95)}${k(L * .4, 5, '#fff', 1)}${[.3, .46, .6].map((a, i) => `<ellipse cx="${-L * a}" rx="${6 - i}" ry="${4.5 - i}" fill="#fff" opacity=".9"/>`).join('')}</g>`;
}
function langkah(dt) {
  const maju = tekan || keadaan === 'datang' || keadaan === 'lewat', gas = tekan && ['siap', 'lewat', 'pecah'].includes(keadaan);
  api += ((tekan ? 1 : 0) - api) * (1 - Math.exp(-dt * (tekan ? 9 : 6)));
  const jarak = temboX - x - henti();
  let target = gas ? 760 : maju ? 330 : 0; if (['datang', 'tanya'].includes(keadaan)) target = Math.max(0, Math.min(330, jarak * 2.4));
  if (keadaan === 'pecah' || keadaan === 'lewat') target = Math.max(target, 330);
  v += (target - v) * (1 - Math.exp(-dt * (gas ? 5 : 4))); x += v * dt; putaran += (v + (tekan ? 300 : 0)) * dt / 40;
  if (keadaan === 'datang' && jarak < 6) keadaan = 'tanya';
  if (keadaan === 'siap' && !tekan && jarak > 6) x += Math.min(jarak, 300 * dt);
  if (keadaan === 'siap' && temboX - x - 126 < ujung()) {
    keadaan = 'pecah'; pecah = .001; goyang = 1; $('tanya').textContent = 'BRAAAK! Temboknya pecah!'; $('nos').classList.remove('siap');
    document.querySelector('#tembok .soal').remove();
  }
  if (pecah) {
    pecah += dt; [...$('tembok').children].forEach((r, i) => { const s = 1 + i % 5 * .22; r.setAttribute('transform', `translate(${(260 + i % 4 * 170) * pecah * s} ${(-300 - (i >> 2) * 90) * pecah + 620 * pecah * pecah}) rotate(${(i % 2 ? 1 : -1) * 170 * pecah} ${BATA[i][0] + 29} ${BATA[i][1] + 18})`); });
    if (pecah > 2) { ke++; if (tank === 3) tank = 0; const t = tekan; pasangSoal(); if (t) tekan = true; }
  }
  if (v > 60 && Math.random() < dt * 26 || tekan && Math.random() < dt * 30) cipratan(TX() + 70 * K(), T - 6, 1, ['#5a3519', '#8a5426', '#a86a35'], tekan ? 1.25 : .7);
  if (tekan && truk.nama === 'Paus Gempa' && Math.random() < dt * 40) cipratan(TX() + 20, T - 105 * K(), 1, ['#9fe3ff', '#fff']);
  if (tekan && truk.nama === 'Landak Lumpur' && Math.random() < dt * 18) cipratan(TX() + 20, T - 105 * K(), 1, ['#d98324', '#7cab3a']);
  bubar = bubar.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; b.u -= dt * .9; return b.u > 0 && b.y < 440; });
  pental = Math.max(0, pental - dt * 1.6); goyang = Math.max(0, goyang - dt * 2.2);
}
function lukis(t) {
  const geser = (id, k, p) => $(id).setAttribute('transform', `translate(${-(x * k % p) - (p > 200 ? 60 : 0)} 0)`);
  geser('bukit', .12, 420); geser('pohon', .45, 570); geser('kubang', 1, 620);
  const g = tenang ? 0 : 1, naik = api * -4.5 + pental * 5 * g, lompat = g * (Math.sin(putaran * .9) * Math.min(2, v / 160) + Math.sin(t * 31) * api * .8);
  const mundur = pental ? Math.sin(pental * Math.PI) * 46 : 0, m = `translate(${TX() - mundur} ${T - 226 * K() + 18 + lompat}) scale(${K()}) rotate(${naik} 80 226)`;
  $('truk1').setAttribute('transform', m); $('api').setAttribute('transform', m);
  $('api').innerHTML = api > .03 ? truk.knal.map(([a, b]) => lidah([a, b], api, truk.api)).join('') : '';
  $('teman').setAttribute('transform', `translate(${TX() - W * .21 + Math.sin(t * .5) * 16 * g - api * 40} ${T - 226 * K() * .68 - 16 + lompat * .5}) scale(${K() * .68})`);
  $('tembok').setAttribute('transform', `translate(${temboX - x} ${T + 14})`);
  roda.forEach(r => { r.style.transform = `rotate(${putaran}rad)`; });
  $('cip').innerHTML = bubar.map(b => `<circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="${b.r.toFixed(1)}" fill="${b.c}" opacity="${Math.min(1, b.u * 2).toFixed(2)}"/>`).join('');
  $('meter').innerHTML = `<g transform="translate(16 16)"><rect width="136" height="40" rx="20" fill="#2b2350"/>${teks('NOS', 34, 26, 17, '#fff')}${[0, 1, 2].map(i => `<circle cx="${72 + i * 24}" cy="20" r="9" fill="${i < tank ? '#7fe6ff' : '#5a5288'}"/>`).join('')}</g>`;
  svg.style.transform = goyang && g ? `translate(${Math.sin(t * 60) * 5 * goyang}px,${Math.cos(t * 47) * 4 * goyang}px)` : '';
}
new ResizeObserver(() => { ukur(); if (['datang', 'tanya'].includes(keadaan)) keadaan = 'datang'; }).observe(svg); ukur();
$('truk').innerHTML = TRUK.slice(3).map(t => `<article><svg viewBox="-6 -28 346 268" role="img" aria-label="${t.nama}">${gambarTruk(t, t.cat[0])}</svg><h3>${t.nama}</h3><p>${t.teks}</p><p><b>${t.main}</b></p></article>`).join('');
pasangTruk(); pasangSoal(); temboX = x + henti() + 120;
let lalu = 0; const bingkai = ms => { const t = ms / 1000; langkah(Math.min(.04, t - lalu)); lalu = t; lukis(t); requestAnimationFrame(bingkai); }; requestAnimationFrame(bingkai);
window.konsep = { langkah: (s, t = 0) => { for (let i = 0; i < s * 60; i++) langkah(1 / 60); lukis(t); }, info: () => ({ keadaan, tank, jenis, ke, v, jarak: temboX - x }) };
}

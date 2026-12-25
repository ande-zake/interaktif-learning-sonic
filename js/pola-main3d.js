// Tujuh permainan Bengkel Pola. Setiap `buat(A)` mengembalikan { mulai(tingkat), maju(dt, t), info() }. Alat A dijelaskan di pola3d.js.
import * as THREE from 'three';
import { $, acak, tenang } from './arena3d.js';
import { nada, hembus, cebur, letupan } from './suara3d.js';
import { label, sebut, KATA, WORD } from './bahasa3d.js';
import { MOBIL3D, buatMobil, mobilDipilih } from './mobil3d.js';
import { BATU, BUAH, perangkat, barisPola, gbrTombol, gambarBatu } from './soal3d.js';
import { buatMedan, teksturButir } from './medan3d.js';
import { ringkasMobil } from './ringkas3d.js';
import * as LP from './logika-pola3d.js';

const { PI, sin, cos, min, max, abs, exp, round, floor } = Math, halus = THREE.MathUtils.smoothstep, dekati = (a, b, k) => a + (b - a) * (1 - exp(-k)), TINTA = '#2b2350';
const nama = i => BATU[i][0], en = i => BATU[i][4], besarAwal = s => s[0].toUpperCase() + s.slice(1);

/* ---------- 1. Jejak Ban Raksasa: satu putaran ban = satu bagian yang berulang ---------- */
function jejak(A) {
  const { letak, S, V, P, g } = A, R = .62, KEL = 2 * PI * R, X0 = -KEL * 1.5, ZA = -.74, ZB = .84, DALAM = 1.12;
  letak(A.kotakBulat(KEL * 3 + .8, 3.5, .14, .3).rotateX(-PI / 2).translate(0, .06, .05), S(0xefe0c0, .9), false);
  const datar = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), ubin = [ZA, ZB].map(z => Array.from({ length: 12 }, () => { const m = letak(datar, S(0xffffff), false); m.position.set(0, .15, z); return m; }));
  const bahanAlas = [0xffc84a, 0x4fc3b5].map(c => S(c, .7)), alas = [ZA, ZB].flatMap(z => [0, 1, 2].map(i => { const m = letak(A.kotakBulat(KEL - .1, DALAM + .26, .02, .16).rotateX(-PI / 2), bahanAlas[i % 2], false); m.position.set(X0 + KEL * (i + .5), .133, z); return m; }));
  // Ban raksasa dengan gambar di tapaknya.
  const kanvas = document.createElement('canvas'); kanvas.width = 1024; kanvas.height = 270; const tapak = new THREE.CanvasTexture(kanvas); tapak.colorSpace = THREE.SRGBColorSpace; tapak.anisotropy = 8;
  const ban = new THREE.Group(), karet = S(0x26252c, .8); ban.visible = false; g.add(ban);
  const pasangBan = (geo, mat) => { const m = letak(geo, mat, true, ban); m.userData.ban = 1; return m; };
  pasangBan(new THREE.CylinderGeometry(R, R, 1.02, 56, 1, true).rotateX(PI / 2), new THREE.MeshStandardMaterial({ map: tapak, roughness: .7 }));
  for (const s of [1, -1]) { pasangBan(new THREE.LatheGeometry([[.33, .44], [.5, .6], [.58, .59], [R + .015, .5], [R + .015, .48]].map(([r, y]) => new THREE.Vector2(r, y * s)), 40).rotateX(PI / 2), S(0x26252c, .8, { side: THREE.DoubleSide })); pasangBan(new THREE.CylinderGeometry(.35, .3, .1, 32).rotateX(PI / 2 * s).translate(0, 0, s * .45), S(0xf0b429, .35, { metalness: .5 })); for (let i = 0; i < 5; i++) { const a = i * PI * .4; pasangBan(new THREE.SphereGeometry(.045, 10, 8).translate(cos(a) * .2, sin(a) * .2, s * .51), S(0xffffff, .3, { metalness: .6 })); } }
  const gerigi = new THREE.InstancedMesh(A.kotakBulat(.13, .1, .15, .03), karet, 44), o = new THREE.Object3D(); for (let i = 0; i < 44; i++) { const a = (i >> 1) / 22 * PI * 2; o.position.set(cos(a) * (R + .02), sin(a) * (R + .02), i % 2 ? .53 : -.53); o.rotation.set(0, 0, a); o.updateMatrix(); gerigi.setMatrixAt(i, o.matrix); } gerigi.castShadow = true; ban.add(gerigi);
  function lukisTapak(u) { const c = kanvas.getContext('2d'), l = 1024 / u.length; c.fillStyle = '#34333c'; c.fillRect(0, 0, 1024, 270); u.forEach((v, i) => { c.save(); c.translate(l * i, 270); c.scale(1, -1); c.drawImage(A.ubin(v, KEL / u.length, DALAM).map.image, 8, 10, l - 16, 250); c.restore(); }); tapak.needsUpdate = true; }
  const ikonBan = u => gbrTombol((c, l, h) => { c.fillStyle = '#34333c'; for (let x = 6; x < l - 8; x += 11) { c.fillRect(x, 0, 6, 6); c.fillRect(x, h - 6, 6, 6); } c.beginPath(); c.roundRect(0, 3, l, h - 6, 14); c.fill(); u.forEach((v, i) => perangkat().gambar(c, v, l / u.length * (i + .5), h / 2, min(40, l / u.length - 3))); }, u.length * 42 + 10, 60);
  let q, urut = [], L = 1, gulir = null, denyut = [], bantu = false, w = [];
  const xUbin = i => X0 + L * (i + .5);
  function tulis(baris, isi) { ubin[baris].forEach((m, i) => { m.visible = isi[i] !== undefined; if (m.visible) { m.material = A.ubin(isi[i], L, DALAM); m.position.x = X0 + (KEL / isi.p) * (i + .5); m.userData.l = KEL / isi.p; } }); }
  const tigaPutaran = u => Object.assign(Array.from({ length: u.length * 3 }, (_, i) => u[i % u.length]), { p: u.length });
  function putar(u, beres) {
    const b = tigaPutaran(u); L = KEL / b.p; ubin[1].forEach((m, i) => { m.visible = false; if (b[i] !== undefined) { m.material = A.ubin(b[i], L, DALAM); m.position.x = X0 + L * (i + .5); m.userData.l = L; } });
    lukisTapak(u); ban.visible = true; gulir = { b, l: L, x: X0, u: 0, arah: 1, i: 0, beres };
    // Tempat pertama yang gambarnya berbeda dengan jejak di atasnya.
    const la = KEL / urut.p; gulir.beda = Infinity; for (let k = 0; k < b.length; k++) { const j = floor((k + .5) * L / la + 1e-6); if (urut[j] !== b[k] || b.p !== urut.p && abs(L - la) > .01 && k > 0) { gulir.beda = k; break; } }
  }
  return {
    mulai(t) {
      q = LP.jejak(t); w = acak([0, 1, 2, 3]); const pas = q.unit.map(x => w[x]); urut = tigaPutaran(pas); L = KEL / urut.p; tulis(0, urut); tulis(1, []); ban.visible = false; gulir = null; bantu = false; denyut = []; P.taruh({ x: X0 - 1.75 });
      // Tingkat akhir: gambar ban dimulai dari tempat lain, jadi gambar pertama saja tidak cukup untuk menebak.
      const pilihan = q.pilihan.map(u => u.map(x => w[x])), tampak = pilihan.map(u => { const r = t > 2 ? 1 + floor(Math.random() * (u.length - 1)) : 0; return [...u.slice(r), ...u.slice(0, r)]; }), ya = tampak[q.benar];
      A.ajukan({ pilihan: tampak.map(u => [ikonBan(u), 'ban ' + u.map(nama).join(', ')]), benar: q.benar, tanya: ['Ban mana yang membuat jejak ini?', 'Which tire made this track?'], jawab: [`ban ${ya.map(nama).join(', ')}`, ya.map(en).join(', ')], sebut: urut.slice(0, 9).map(nama).join(', '), n: urut.length, sorot(i) { if (i >= 0) { denyut[i] = 1; nada(BATU[urut[i]][3], .2); } },
        saatBenar(i) { if (t > 2) A.pesan('Cocok! Ban berputar, jadi boleh mulai dari mana saja!', 'Yes! A tire rolls, so it can start anywhere!'); else A.pesan('Cocok! Lihat bannya berputar!', 'Yes! Watch it roll!'); putar(pilihan[i], () => { bantu = true; A.catat(); A.nanti(.7, () => P.ke(-X0 + 2.2, 6.5, () => A.tuntas(LP.aturan(q.bentuk, x => nama(w[x]), x => en(w[x]))), .3)); }); },
        saatSalah(i, lanjut) { putar(pilihan[i], () => { bantu = true; lanjut(); }); } });
    },
    maju(dt) {
      if (gulir) {
        const G = gulir; if (G.tunggu > 0) { if ((G.tunggu -= dt) <= 0) { G.arah = -1; } }
        else { const v = G.arah > 0 ? 4.4 : -8; G.x += v * dt; G.u += v * dt; }
        while (G.arah > 0 && G.i < G.b.length && G.x > X0 + G.l * (G.i + .5)) { ubin[1][G.i].visible = true; ubin[1][G.i].userData.muncul = 1; nada(BATU[G.b[G.i]][3], .2); hembus(300, .06, .12, 120); if (G.i === G.beda) { G.tunggu = 1.7; for (const [b, k] of [[1, G.i], [0, min(urut.length - 1, floor((G.i + .5) * G.l / (KEL / urut.p)))]]) ubin[b][k].userData.beda = 1.7; hembus(260, .3, .2, 110); A.pesan('Lihat, jejaknya beda!', 'Look, the tracks are different!'); } G.i++; }
        if (G.arah < 0) while (G.i > 0 && G.x < X0 + G.l * (G.i - .5)) ubin[1][--G.i].visible = false;
        ban.position.set(G.x, .15 + R, ZB); ban.rotation.z = -G.u / R;
        if (G.arah < 0 && G.x < X0 - .2) { ban.visible = false; gulir = null; G.beres(); } else if (G.x > -X0 + .1 && !G.sudah) { G.sudah = true; G.beres(); } else if (G.x > 13) { ban.visible = false; gulir = null; }
      }
      for (const [b, baris] of ubin.entries()) baris.forEach((m, i) => { const d = m.userData; if (!m.visible) return; let k = 1; if (!b && denyut[i] > 0) { denyut[i] -= dt * 2; k += sin(max(0, denyut[i]) * PI) * .16; } if (d.beda > 0) { d.beda -= dt; k += abs(sin(d.beda * 7)) * .16; } if (d.muncul > 0) { d.muncul -= dt * 4; k *= 1 + .25 * max(0, d.muncul); } if (tenang) k = 1; m.scale.set((d.l - .07) * k, 1, DALAM * k); m.position.y = .15 + (k > 1.01 ? .02 : 0); });
      alas.forEach((m, i) => { m.visible = bantu && (i < 3 || !!gulir?.sudah || ubin[1][0].visible && !gulir); });
      const tegak = A.tegak(), ke = A.bacaKe(), ikut = tegak && (ke >= 0 || gulir && gulir.x < 6), l = A.lihat; l.incar.set(ikut ? THREE.MathUtils.clamp(gulir ? gulir.x : xUbin(ke), -3, 3) : tegak ? 0 : -.75, .35, tegak ? 0 : -.2); l.arah.set(0, .82, 1); l.lebar = ikut ? 7.4 : tegak ? 12.3 : 15; l.tinggi = 5.4; l.cepat = ikut ? 4 : 3;
    },
    info: () => ({ jenis: 'jejak' })
  };
}

/* ---------- 2. Trek Buatanku: anak menyusun satu bagian, lalu bagian itu diulang tiga kali ----------
   Mulai tingkat 1, putaran kedua diteruskan sendiri oleh anak. Trek terakhir disimpan di perangkat. */
const SIMPAN_TREK = 'garasi-kilat-trek';
const JARAK = 5.4, G = 13;
const gambarKeping = {
  gunduk(c) { c.beginPath(); c.moveTo(4, 38); c.bezierCurveTo(16, 38, 15, 10, 24, 10); c.bezierCurveTo(33, 10, 32, 38, 44, 38); c.closePath(); c.fillStyle = '#b57a45'; c.fill(); },
  lumpur(c) { c.beginPath(); c.moveTo(6, 29); c.bezierCurveTo(4, 16, 18, 21, 22, 15); c.bezierCurveTo(29, 8, 34, 19, 41, 20); c.bezierCurveTo(49, 28, 38, 36, 30, 35); c.bezierCurveTo(21, 41, 8, 39, 6, 29); c.closePath(); c.fillStyle = '#54301a'; c.fill(); },
  air(c) { c.beginPath(); c.roundRect(4, 15, 40, 22, 10); c.fillStyle = '#3fa9e6'; c.fill(); },
  pantul(c) { c.beginPath(); c.moveTo(9, 24); c.lineTo(9, 38); c.moveTo(39, 24); c.lineTo(39, 38); c.lineWidth = 4; c.strokeStyle = TINTA; c.stroke(); c.beginPath(); c.ellipse(24, 23, 20, 7, 0, 0, 7); c.fillStyle = '#e83e52'; c.fill(); }
};
const ikonKeping = (id, u = 48) => gbrTombol((c, l) => { c.scale(l / 48, l / 48); c.lineJoin = c.lineCap = 'round'; gambarKeping[id](c); c.lineWidth = 3; c.strokeStyle = TINTA; c.stroke(); if (id === 'air') { c.beginPath(); c.moveTo(11, 26); c.quadraticCurveTo(16, 21, 21, 26); c.quadraticCurveTo(26, 31, 31, 26); c.quadraticCurveTo(34, 23, 37, 25); c.strokeStyle = '#fff'; c.stroke(); } if (id === 'pantul') { c.beginPath(); c.moveTo(24, 17); c.lineTo(24, 5); c.moveTo(18, 10); c.lineTo(24, 4); c.lineTo(30, 10); c.stroke(); } }, u, u);
function buatan(A) {
  const { letak, S, V, P, g } = A, lonjong = (r, rz, d, geser = 0) => { const s = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * PI * 2, k = 1 + .07 * sin(a * 3 + geser) + .05 * sin(a * 5 + 1 + geser); s[i ? 'lineTo' : 'moveTo'](cos(a) * r * k, sin(a) * rz * k); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .06, bevelThickness: .04, bevelSegments: 3 }).rotateX(-PI / 2); };
  const gGunduk = new THREE.PlaneGeometry(4, 3.9, 40, 30).rotateX(-PI / 2); { const p = gGunduk.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = max(0, 1 - max(0, abs(z) - 1.05) / .9); p.setY(i, .95 * .5 * (1 + cos(PI * min(1, abs(x) / 1.95))) * q * q * (3 - 2 * q) - .03); } gGunduk.computeVertexNormals(); }
  const bGunduk = S(0xb98050, .95, { map: teksturButir(), bumpMap: teksturButir(), bumpScale: 2 }), bLumpur = new THREE.MeshPhysicalMaterial({ color: 0x3b2110, roughness: .28, clearcoat: .6, clearcoatRoughness: .15 }), bAir = new THREE.MeshPhysicalMaterial({ color: 0x2f9fe0, roughness: .16, clearcoat: .7 }), bBatu = S(0xb9b3a8, .8), bMerah = S(0xe83e52, .4), bKuning = S(0xffd23f, .4), bBiru = S(0x2f6bd8, .5);
  const gLumpur = lonjong(1.75, 1.5, .02), gTepi = lonjong(1.95, 1.68, .05, 2), gAir = lonjong(1.7, 1.45, .02, 2), cincin = new THREE.TorusGeometry(1.18, .12, 14, 44).rotateX(PI / 2).translate(0, .3, 0), kain = new THREE.CylinderGeometry(1.14, 1.14, .05, 40).translate(0, .3, 0), kaki = new THREE.CylinderGeometry(.06, .06, .32, 10);
  const KEPING = {
    gunduk: { sebut: ['gundukan', 'bump'], nada: 392, tinggi: u => abs(u) < 1.95 ? .475 * (1 + cos(PI * u / 1.95)) : 0, buat: q => letak(gGunduk, bGunduk, true, q) },
    lumpur: { sebut: ['lumpur', 'mud'], nada: 247, tinggi: u => -.05 * (1 - halus(abs(u), 1.2, 1.7)), buat: q => letak(gLumpur, bLumpur, false, q).position.set(0, .05, 0) },
    air: { sebut: ['air', 'water'], nada: 330, tinggi: u => .02 * (1 - halus(abs(u), 1.5, 1.9)), buat(q) { letak(gTepi, bBatu, false, q).position.set(0, .02, 0); letak(gAir, bAir, false, q).position.set(0, .085, 0); } },
    pantul: { sebut: ['pantulan', 'bouncer'], nada: 523, tinggi: u => .3 * (1 - halus(abs(u), 1.05, 1.5)), buat(q) { letak(cincin, bMerah, true, q); letak(kain, bBiru, true, q); { const m = letak(gBintang, bKuning, false, q); m.rotation.x = -PI / 2; m.scale.set(1.7, 1.7, .3); m.position.y = .34; } for (let i = 0; i < 8; i++) letak(kaki, bMerah, false, q).position.set(cos(i * PI / 4) * 1.18, .14, sin(i * PI / 4) * 1.18); } }
  };
  const petak = Array.from({ length: 4 }, (_, i) => { const m = letak(A.kotakBulat(4.3, 3.7, .03, .4).rotateX(-PI / 2), S(0xfff3cf, .8, { transparent: true, opacity: .55 }), false); m.position.set(4 + i * JARAK, .12, 0); return m; });
  const gerbang = new THREE.Group(); g.add(gerbang); for (const z of [-2.5, 2.5]) letak(new THREE.CylinderGeometry(.12, .15, 3.6, 18).translate(0, 1.8, z), S(0x0d8f80, .4), true, gerbang); for (let i = 0; i < 20; i++) letak(new THREE.BoxGeometry(.12, .3, .52).translate(0, 3.2 + floor(i / 10) * .3, -2.34 + (i % 10) * .52), S((i + floor(i / 10)) % 2 ? 0x2b2350 : 0xfffaf0, .5), false, gerbang);
  const gb = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .36, a = PI / 2 + i * PI / 5; gb[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } gb.closePath(); const gBintang = new THREE.ExtrudeGeometry(gb, { depth: .08, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }).translate(0, 0, -.04), bBintang = S(0xffc21a, .25, { emissive: 0xff9d00, emissiveIntensity: .25 });
  const bintang = [0, 1, 2].map(() => letak(gBintang, bBintang));
  let susun = [], keping = [], keadaan = 'susun', gas = false, vy = 0, ke = -1, akhir = 30, dapat = 0, cip = 0, tingkat = 0, isi = 0, dicatat = false;
  const trekLama = () => { try { const t = JSON.parse(localStorage.getItem(SIMPAN_TREK)); return Array.isArray(t) && t.length > 1 && t.length < 5 && t.every(id => Object.hasOwn(KEPING, id)) ? t : null; } catch { return null; } };
  const tanah = x => keping.reduce((y, k) => y + (abs(x - k.x) < 2.6 && !(k.jatuh > 0) ? KEPING[k.id].tinggi(x - k.x) : 0), .04), xKe = i => 4 + i * JARAK, apa = f => susun.map(f);
  const buangSemua = () => { keping.forEach(k => g.remove(k.g)); keping = []; };
  function taruhKeping(id, i, tinggi = 4) { const q = new THREE.Group(); KEPING[id].buat(q); q.position.set(xKe(i), tinggi, 0); g.add(q); keping.push({ id, g: q, x: xKe(i), jatuh: tinggi, v: 0, loncat: 0, naik: 0 }); }
  const jalurIkon = (putaran = 3, ada = Infinity) => { const s = $('soal'); s.hidden = false; s.innerHTML = Array.from({ length: putaran }, (_, r) => `<em class="ulang">${susun.map((id, i) => { const k = r * susun.length + i; return `<u data-i="${k}"${k === ada ? ' class="kini"' : ''}>${k < ada ? ikonKeping(id, 30) : '<b>?</b>'}</u>`; }).join('')}</em>`).join(''); };
  function tampil() {
    const penuh = susun.length > 3, lama = !susun.length && trekLama(); A.arena.tombol([...Object.entries(KEPING).map(([id, k]) => [ikonKeping(id, 50) + `<span class="nama">${label(k.sebut[0], k.sebut[1])}</span>`, k.sebut[0], () => tambah(id), 'keping']), lama ? [`<b class="ikon">📂</b><span class="nama">${label('trek tadi', 'last track')}</span>`, 'Pakai trek terakhir', () => pakaiLama(lama), 'keping'] : ['↩️', 'Lepas satu', hapus, 'keping kecil'], [label('Jadi! ✅', 'Ready!'), 'Trek selesai', jadi, 'utama']]);
    const b = [...$('jawab').children]; b.slice(0, 4).forEach(x => { x.disabled = penuh; }); b[4].disabled = !susun.length && !lama; b[5].disabled = susun.length < 2;
  }
  function tambah(id) { if (keadaan !== 'susun' || susun.length > 3) return; susun.push(id); taruhKeping(id, susun.length - 1); nada(KEPING[id].nada, .3); A.pesan(susun.length < 2 ? `${besarAwal(KEPING[id].sebut[0])}. Tambah lagi!` : `${besarAwal(apa(i => KEPING[i].sebut[0]).join(', '))}.`, susun.length < 2 ? `${besarAwal(KEPING[id].sebut[1])}. Add more!` : `${besarAwal(apa(i => KEPING[i].sebut[1]).join(', '))}.`); tampil(); }
  function hapus() { if (keadaan !== 'susun' || !susun.length) return; susun.pop(); g.remove(keping.pop().g); hembus(700, .2, .16, 1500, 'bandpass'); tampil(); }
  function jadi() {
    if (keadaan !== 'susun' || susun.length < 2) return; if (tingkat) { A.arena.tombol([]); teruskan(susun.length); } else ulangi(susun.length);
  }
  // Sisa putaran jatuh sendiri mulai keping ke-`dari`.
  function ulangi(dari) {
    keadaan = 'ulang'; A.arena.tombol([]); jalurIkon(); const n = susun.length; akhir = xKe(3 * n - 1) + 3.4; gerbang.position.x = akhir; gerbang.visible = true;
    A.pesan('Susunanmu diulang tiga kali!', 'Your pattern repeats three times!'); for (let i = dari; i < n * 3; i++) A.nanti(.9 + (i - dari) * .34, () => { taruhKeping(susun[i % n], i); nada(KEPING[susun[i % n]].nada, .25); ke = i; });
    A.nanti(1.5 + (n * 3 - dari) * .34, () => { ke = -1; siapJalan(); });
  }
  // Anak meneruskan polanya sendiri untuk satu putaran.
  function teruskan(i) {
    const n = susun.length; keadaan = 'terus'; isi = i; if (i === n * 2) return ulangi(i); jalurIkon(2, i);
    const v = susun[i % n], ada = new Set(susun); if (ada.size < 2) ada.add(Object.keys(KEPING).find(id => id !== v)); const pilih = Object.keys(KEPING).filter(id => ada.has(id)), awal = i === n;
    A.ajukan({ tetap: true, diam: !awal, kelas: 'keping', pilihan: pilih.map(id => [ikonKeping(id, 50) + `<span class="nama">${label(...KEPING[id].sebut)}</span>`, KEPING[id].sebut[0]]), benar: pilih.indexOf(v), tanya: awal ? ['Teruskan polamu! Apa berikutnya?', 'Keep your pattern going! What comes next?'] : ['Lalu apa lagi?', 'And then?'], jawab: KEPING[v].sebut, sebut: awal ? apa(id => KEPING[id].sebut[0]).join(', ') : '', n: awal ? n : 0, sorot(k) { if (k >= 0 && keping[k]) { keping[k].loncat = 1; nada(KEPING[keping[k].id].nada, .25); } },
      saatBenar() { taruhKeping(v, i); nada(KEPING[v].nada, .3); A.nanti(.6, () => teruskan(i + 1)); },
      saatSalah(k, lanjut) { taruhKeping(pilih[k], i); const s = keping[keping.length - 1], contoh = keping[i - n]; A.nanti(1.1, () => { s.naik = 1; s.v = 0; contoh.loncat = 1; nada(KEPING[v].nada, .3); hembus(500, .4, .2, 1500, 'bandpass'); }); A.nanti(1.9, () => { g.remove(s.g); keping.splice(keping.indexOf(s), 1); lanjut(); }); } });
  }
  function pakaiLama(t) { if (keadaan !== 'susun') return; susun = [...t]; susun.forEach((id, i) => taruhKeping(id, i, 4 + i * 1.4)); dicatat = true; ulangi(susun.length); }
  function siapJalan() { keadaan = 'jalan'; P.taruh({ x: -1.4 }); vy = 0; ke = -1; dapat = 0; gas = false; bintang.forEach((m, i) => { m.visible = true; m.scale.setScalar(1); m.userData.u = 0; m.position.set(xKe((i + 1) * susun.length - 1) + 2.7, 1.5, 0); }); A.pesan('Tahan Gas, coba trekmu!', 'Hold Go and drive your track!'); A.tombolGas(v => { gas = v; if (v) nada(180, .25); }); }
  function sampai() { keadaan = 'beres'; gas = false; if (!dicatat) { dicatat = true; A.catat(); } try { localStorage.setItem(SIMPAN_TREK, JSON.stringify(susun)); } catch { /* tetap bisa main */ } const satuJenis = new Set(susun).size < 2; P.ke(akhir + 3, 4); A.tuntas(satuJenis ? [`Semuanya ${KEPING[susun[0]].sebut[0]}`, `All ${KEPING[susun[0]].sebut[1]}`] : [`Polamu ${apa(i => KEPING[i].sebut[0]).join(', ')}, lalu berulang`, `Your pattern is ${apa(i => KEPING[i].sebut[1]).join(', ')}, again and again`], [[label('Jalan lagi 🔁', 'Drive again'), '', () => { siapJalan(); }]]); }
  return {
    mulai(t) { tingkat = t; dicatat = false; buangSemua(); susun = []; keadaan = 'susun'; ke = -1; gerbang.visible = false; bintang.forEach(m => { m.visible = false; }); P.taruh({ x: -1.4 }); A.pesan('Susun trekmu! Pilih dua sampai empat.', 'Build your track! Pick two to four.'); tampil(); },
    maju(dt, t) {
      keping.forEach(k => { if (k.jatuh > 0) { k.v += 26 * dt; k.jatuh -= k.v * dt; if (k.jatuh <= 0) { k.jatuh = 0; hembus(300, .16, .22, 110); for (let i = 0; i < 6; i++) A.efek.asap(V(k.x + cos(i) * 1.6, .2, sin(i) * 1.4), V(cos(i) * 1.2, .5, sin(i) * 1.2), .5, 0xd8c3a0, .7, .35); } k.g.position.y = k.jatuh; } else if (k.naik) { k.v += 22 * dt; k.g.position.y += k.v * dt; } else if (k.loncat > 0) { k.loncat = max(0, k.loncat - dt * 2.2); k.g.position.y = tenang ? 0 : sin(k.loncat * PI) * .5; } });
      petak.forEach((m, i) => { const terus = keadaan === 'terus'; m.visible = terus ? !i : keadaan === 'susun' && i >= susun.length; m.position.x = terus ? xKe(isi) : 4 + i * JARAK; m.material.opacity = terus || i === susun.length ? .75 + (tenang ? 0 : .2 * sin(t * 4)) : .35; });
      if (keadaan === 'jalan') {
        const s = P.sumbu, y = x => (tanah(x - s) + tanah(x + s)) / 2, miring = x => (tanah(x + s) - tanah(x - s)) / (2 * s), napak = P.y <= y(P.x) + .03, k = keping.findIndex(k => abs(P.x - k.x) < 1.9), id = k >= 0 ? keping[k].id : null, lambat = napak && (id === 'lumpur' ? 3 : id === 'air' ? 4 : 0);
        if (k !== ke && k >= 0) { ke = k; nada(KEPING[id].nada, .3); $('soal').querySelectorAll('u').forEach(e => e.classList.toggle('kini', +e.dataset.i === ke)); if (id === 'air' || id === 'lumpur') cebur(1.2); }
        const maks = lambat || 6.4; if (napak) { P.v += ((gas ? 7 : 0) - 1.4 * miring(P.x)) * dt; P.v -= P.v * (gas ? .3 : 1.3) * dt; if (P.v > maks) P.v = dekati(P.v, maks, dt * 5); if (gas) P.v = max(P.v, 1.6); else if (P.v < .05) P.v = 0; if (P.v < 0) P.v = 0; }
        const dulu = P.x; P.x += P.v * dt; vy -= G * dt; P.y += vy * dt; const alas = y(P.x);
        if (id === 'pantul' && dulu < keping[k].x && P.x >= keping[k].x && P.y < alas + .3) { vy = 4.3; P.y = alas + .05; P.truk.hentak(2); hembus(420, .25, .3, 1300, 'bandpass'); }
        else if (P.y <= alas) { if (vy < -3 && !napak) { P.truk.hentak(-2.2); A.arena.goncang(.25); nada(110, .16); } P.y = alas; vy = miring(P.x) * P.v; }
        P.miring = dekati(P.miring, P.y > alas + .06 ? Math.atan2(vy, max(P.v, 3)) * .35 : Math.atan(miring(P.x)), dt * 14); P.api = gas ? .3 : 0; A.mesin.atur(min(1, P.v / 9 + (gas ? .15 : .04)));
        if (lambat && P.v > .6 && (cip += dt) > .05) { cip = 0; A.efek.cebur(V(P.x - s + (cip ? 0 : Math.random() * s * 2), .16, (Math.random() - .5) * 1.3), 4, id === 'air' ? 1 : .8, id === 'air' ? ['#ffffff', '#9fe0ff', '#5cbdf0'] : undefined); }
        bintang.forEach((m, i) => { if (!m.userData.u && P.x > m.position.x - .7) { m.userData.u = .01; dapat++; nada(500 + dapat * 90, .3); A.arena.angka(dapat); } if (m.userData.u) { m.userData.u += dt * 2.6; m.position.lerp(V(P.x, P.y + 1.5, 0), 1 - exp(-dt * 12)); m.scale.setScalar(max(.01, 1.5 - m.userData.u)); m.visible = m.userData.u < 1.5; } else if (!tenang) m.rotation.y = t * 1.8 + i; });
        if (P.x > akhir) { P.y = .04; P.miring = 0; sampai(); }
      }
      const l = A.lihat, tegak = A.tegak(), n = susun.length;
      if (keadaan === 'susun') { const banyak = min(4, max(tegak ? 1.6 : 2.6, n + 1)); l.incar.set(4 + (banyak - 1) * JARAK / 2 - .9, .4, 0); l.arah.set(-.12, .7, 1); l.lebar = banyak * JARAK + (tegak ? 1.4 : 4); l.tinggi = 6.4; l.cepat = 3.4; }
      else if (keadaan === 'terus') { const lebar = tegak ? min(14, (n + 1.4) * JARAK) : min(26, (n + 2) * JARAK); l.incar.set(xKe(isi) + JARAK * .8 - lebar / 2, .4, 0); l.arah.set(-.12, .7, 1); l.lebar = lebar; l.tinggi = 6.4; l.cepat = 3; }
      else if (keadaan === 'ulang') { l.incar.set(ke < 0 ? 4 : xKe(max(0, ke - .6)), .6, 0); l.arah.set(-.3, .6, 1); l.lebar = tegak ? 11 : 19; l.tinggi = 7; l.cepat = 3; }
      else { l.incar.set(P.x + (tegak ? .8 : 1.8), 1 + P.y * .5, 0); l.arah.set(-.34, .4, 1); l.lebar = tegak ? 6.4 : 10.5; l.tinggi = 5.6; l.cepat = 6; }
    },
    ramai: () => keadaan === 'jalan', tambah, hapus, jadi, gas: v => { gas = v; }, ulangi() { if (keadaan === 'susun') A.pesan('Susun trekmu! Pilih dua sampai empat.', 'Build your track! Pick two to four.'); else A.arena.ucapLagi(); }, info: () => ({ keadaan, terpasang: keping.length, susun: susun.join(), dapat })
  };
}

/* ---------- 3. Montir Jalan: satu papan jembatan tidak cocok ---------- */
function montir(A) {
  const { letak, S, V, P, g } = A, LEBAR = 8.8, medan = buatMedan(g, { tanah: () => .04, mulai: -24, akhir: 30, setengah: 2.1, jurang: [[-LEBAR / 2 - .1, LEBAR / 2 + .1, 1.5]] });
  for (const z of [-1.5, 1.5]) letak(new THREE.CylinderGeometry(.1, .1, LEBAR + .9, 14).rotateZ(PI / 2).translate(0, -.1, z), S(0x7a4a28, .85));
  for (const x of [-LEBAR / 2 - .35, LEBAR / 2 + .35]) for (const z of [-1.95, 1.95]) { letak(new THREE.CylinderGeometry(.13, .16, 1.3, 16).translate(x, .5, z), S(0x8a5a34, .85)); letak(new THREE.SphereGeometry(.17, 18, 12).translate(x, 1.2, z), S(0xf0b429, .4)); }
  const slab = A.kotakBulat(1, 3.5, .18, .07).rotateX(-PI / 2), datar = new THREE.PlaneGeometry(.88, .88).rotateX(-PI / 2), warnaPapan = BATU.map(b => S(b[1], .55)), MAKS = 9, bahanAlas = [0xffc84a, 0x4fc3b5].map(c => S(c, .6));
  const papan = Array.from({ length: MAKS }, (_, i) => { const q = new THREE.Group(), badan = letak(slab, warnaPapan[0], true, q), muka = letak(datar, S(0xffffff), false, q); muka.position.y = .105; g.add(q); badan.userData.i = muka.userData.i = i; return { q, badan, muka, x: 0, mau: 0, y: 0, mauY: 0, loncat: 0, goyang: 0, ada: true, v: 0 }; });
  const alas = [0, 1, 2, 3].map(i => { const m = letak(new THREE.BoxGeometry(1, .12, .34).translate(0, 0, 2), bahanAlas[i % 2], false); return m; });
  let q, w = [], isi = [], L = 1, langkah = 'cari', meleset = 0, bantu = false, rapi = false, naik = -1, dipilih = -1;
  const xKe = (i, n) => (i - (n - 1) / 2) * L, aktif = () => papan.filter(p => p.ada);
  const cat = (p, v) => { p.isi = v; p.badan.material = warnaPapan[v]; p.muka.material = A.ubin(v, 1, 1); };
  function tombolPapan() { A.arena.tombol(isi.map((v, i) => [gambarBatu(BATU[v], 40), `papan ${i + 1}, ${nama(v)}`, () => ketuk(i), 'papanan' + (i === dipilih ? ' terpilih' : meleset > 2 && q.keliru.includes(i) ? ' petunjuk' : '')])); }
  const bunyikan = i => { if (i < 0) return; const p = aktif()[i]; if (p) { p.loncat = 1; nada(BATU[p.isi][3], .2); } };
  function bacakan(awal = '', awalEn = '') { A.pesan('Satu papan tidak cocok. Ketuk papannya!', 'One plank does not fit. Tap it!', { sId: `${awal}${isi.map(nama).join(', ')}. Satu papan tidak cocok. Ketuk papannya!`, sEn: `${awalEn}One plank does not fit. Tap it!` }); A.baca(isi.length, bunyikan); }
  // Dua papan tertukar: anak menunjuk papan pertama, lalu pasangannya.
  const tanyaPasangan = () => A.pesan('Ya! Papan ini tertukar dengan yang mana?', 'Yes! Which plank did it swap with?');
  function ketuk(i) {
    if (langkah !== 'cari' && langkah !== 'tukar') return; const p = papan[i]; if (!p?.ada) return; A.berhentiBaca();
    if (i === dipilih) return tanyaPasangan();
    if (!q.keliru.includes(i)) { p.loncat = 1; nada(BATU[isi[i]][3], .25); meleset++; A.bantu(); bantu = true; if (meleset > 1) q.keliru.forEach(k => { if (k !== dipilih) papan[k].goyang = 1.6; }); A.pesan(meleset > 2 ? 'Aku bantu! Lihat papan yang bergoyang.' : 'Papan itu sudah cocok. Cari yang lain!', meleset > 2 ? 'Look at the plank that wiggles!' : 'That one fits. Find another!'); return tombolPapan(); }
    [523, 659].forEach((f, k) => nada(f, .2, k * .1));
    if (q.jenis === 'lebih') { langkah = 'beres'; p.ada = false; p.mauY = -9; p.lempar = 1; isi = q.benar.map(x => w[x]); hembus(500, .4, .2, 1400, 'bandpass'); A.pesan('Ya, papan ini berlebih!', 'Yes, this one is extra!'); A.arena.tombol([]); aktif().forEach((r, k) => { r.mau = xKe(k, isi.length); }); A.nanti(1.5, seberang); }
    else if (q.jenis === 'tukar' && langkah === 'cari') { langkah = 'tukar'; dipilih = i; p.mauY = .5; hembus(420, .3, .2, 1200, 'bandpass'); tombolPapan(); tanyaPasangan(); }
    else if (q.jenis === 'tukar') { langkah = 'beres'; dipilih = -1; isi = q.benar.map(x => w[x]); papan.forEach(r => { r.mauY = 0; }); const [a, b] = q.keliru.map(k => papan[k]); a.mau = xKe(q.keliru[1], isi.length); b.mau = xKe(q.keliru[0], isi.length); a.busur = b.busur = 1; b.tinggi = .8; a.tinggi = 1.7; A.pesan('Ya! Dua papan ini tertukar.', 'Yes! These two are swapped.'); A.arena.tombol([]); hembus(500, .4, .2, 1400, 'bandpass'); A.nanti(1.6, seberang); }
    else { langkah = 'ganti'; p.mauY = -1.9; hembus(420, .4, .2, 130); cebur(1); const benar = w[q.benar[i]], pilih = acak([benar, ...acak([...new Set([...q.benar.map(x => w[x]), isi[i]])].filter(x => x !== benar)).slice(0, 2)]);
      A.nanti(.5, () => A.ajukan({ pilihan: pilih.map(v => [gambarBatu(BATU[v]), nama(v)]), benar: pilih.indexOf(benar), tanya: ['Ya, itu! Ganti dengan papan apa?', 'Yes! Which plank goes here?'], jawab: [nama(benar), en(benar)], saatBenar() { langkah = 'beres'; cat(p, benar); isi[i] = benar; p.y = 3.4; p.mauY = 0; p.jatuh = 1; A.pesan(`Cocok, ${nama(benar)}!`, `Yes, ${en(benar)}!`); A.nanti(1.1, seberang); }, saatSalah(k, lanjut) { bantu = true; cat(p, pilih[k]); p.y = 3.4; p.mauY = 0; p.jatuh = 1; A.nanti(.9, () => { p.goyang = .7; }); A.nanti(1.6, () => { p.mauY = -1.9; cebur(1); lanjut(); }); } })); }
  }
  function seberang() { rapi = true; bantu = true; A.catat(); naik = -1; P.ke(LEBAR / 2 + 2.6, 3.6, () => A.tuntas(LP.aturan(q.bentuk, x => nama(w[x]), x => en(w[x]))), .3); }
  return {
    mulai(t) {
      A.pakaiMedan(medan); q = LP.keliru(t); w = acak([0, 1, 2, 3]); isi = q.urut.map(x => w[x]); L = LEBAR / isi.length; langkah = 'cari'; dipilih = -1; meleset = 0; bantu = rapi = false; P.taruh({ x: -LEBAR / 2 - 1.9 });
      papan.forEach((p, i) => { p.ada = i < isi.length; p.q.visible = p.ada; Object.assign(p, { y: 0, mauY: 0, loncat: 0, goyang: 0, busur: 0, lempar: 0, jatuh: 0, x: xKe(i, isi.length), mau: xKe(i, isi.length) }); if (p.ada) cat(p, isi[i]); }); tombolPapan(); bacakan(); A.arena.ketuk(papan.flatMap(p => [p.badan, p.muka]), o => ketuk(o.userData.i));
    },
    maju(dt, t) {
      medan.maju(dt); papan.forEach(p => {
        if (!p.q.visible) return; p.loncat = max(0, p.loncat - dt * 2.2); p.goyang = max(0, p.goyang - dt); p.x = dekati(p.x, p.mau, dt * 5);
        if (p.lempar) { p.lempar += dt; p.y += (7 - p.lempar * 9) * dt; p.q.rotation.x -= dt * 5; p.q.position.z += dt * 3; if (p.lempar > 2.4) p.q.visible = false; } else { p.q.rotation.x = 0; p.q.position.z = 0; if (p.jatuh) { p.jatuh += dt; p.y -= p.jatuh ** 2 * 5 * dt * 2.4; if (p.y <= p.mauY) { p.y = p.mauY; p.jatuh = 0; if (!p.mauY) { A.arena.goncang(.25); nada(150, .2); } } } else p.y = dekati(p.y, p.mauY, dt * 5); }
        if (p.busur) p.busur = max(0, p.busur - dt * 1.1); const beban = max(0, 1 - abs(P.x - p.x) / 1.1); p.q.scale.x = L * .9; p.muka.scale.set(1 / L * 1, 1, 1).multiplyScalar(min(1, L * .98)); p.muka.scale.y = 1; p.muka.scale.x = min(1, L * .98) / (L * .9);
        p.q.position.x = p.x; p.q.position.y = p.y - beban * .05 + (tenang ? 0 : sin(p.loncat * PI) * .32) + (p.busur ? sin(p.busur * PI) * p.tinggi : 0); p.q.rotation.z = tenang ? 0 : sin(t * 22) * .07 * min(1, p.goyang);
      });
      if (rapi) { const k = floor((P.x + LEBAR / 2) / (LEBAR / isi.length)); if (k !== naik && k >= 0 && k < isi.length) { naik = k; nada(BATU[isi[k]][3], .22); } }
      const u = q.bentuk.length, n = isi.length, tampak = bantu && (q.jenis !== 'lebih' || rapi); alas.forEach((m, i) => { const a = i * u, b = min(n, a + u); m.visible = tampak && a < n; if (m.visible) { m.scale.x = (b - a) * L - .1; m.position.set(((a + b) / 2 - n / 2) * L, .06, 0); } });
      const l = A.lihat, tegak = A.tegak(), ke = A.bacaKe(), ikut = tegak && ke >= 0; l.incar.set(ikut ? THREE.MathUtils.clamp(xKe(ke, n), -2.4, 2.4) : tegak ? 0 : -.9, 0, .2); l.arah.set(0, 1.05, 1); l.lebar = ikut ? 6.6 : tegak ? 9.8 : 14; l.tinggi = 5.8; l.cepat = 3.4;
    },
    ulangi() { if (langkah === 'cari') bacakan(); else if (langkah === 'tukar') tanyaPasangan(); else A.arena.ucapLagi(); }, ketuk, info: () => ({ langkah, jenis: q?.jenis, keliru: q?.keliru.join(), dipilih })
  };
}

/* ---------- 4. Konvoi Truk: panggil dua truk berikutnya ---------- */
const MIRIP = [['paus', 'naga', 'capung'], ['badak', 'gajah'], ['komodo', 'kura'], ['macan', 'kura']]; // warnanya berdekatan, jadi tidak dipakai bersama
function konvoi(A) {
  const { letak, S, V, P, g } = A, TIPE = Object.keys(MOBIL3D).filter(k => !['durian', mobilDipilih()].includes(k)), asli = {}, SK = .33, KECIL = .19, POLOS = ['macan', 'komodo', 'gajah']; // badannya mudah dicat ulang untuk pola warna
  const tanda = [0, 1].map(() => { const p = A.papan(.9, .9); p.isi((c, W, H) => { c.fillStyle = '#ffd23f'; c.fillRect(0, 0, W, H); c.fillStyle = TINTA; c.font = `900 ${H * .8}px ui-rounded,"Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', W / 2, H * .54); }); g.add(p.g); return p.g; });
  const garis = [0, 1, 2, 3, 4].map(i => letak(A.kotakBulat(1, 1.9, .03, .2).rotateX(-PI / 2), S(i % 2 ? 0x4fc3b5 : 0xffc84a, .7), false));
  // Bendera bergambar, supaya pola warna tetap terbaca dari bentuknya.
  const tiangBendera = new THREE.CylinderGeometry(.022, .022, 1.1, 10).translate(-.08, 1.25, 0), bendera = new THREE.PlaneGeometry(.52, .52);
  let q, jenis = [], w = [], ragam = 'truk', truk = [], jarak = 1.5, X0 = 0, isi = 0, bantu = false, pergi = false;
  const xKe = i => X0 + i * jarak, sebutan = i => ragam === 'warna' ? [nama(w[i]), en(w[i])] : ragam === 'ukuran' ? [['besar', 'kecil'][i], ['big', 'small'][i]] : [MOBIL3D[jenis[i]].sebut[0].toLowerCase(), MOBIL3D[jenis[i]].sebut[1].toLowerCase()];
  const ikon = i => ragam === 'warna' ? gambarBatu(BATU[w[i]]) : ragam === 'ukuran' ? `<span style="font-size:${i ? 1.5 : 2.7}rem;line-height:1">${MOBIL3D[jenis[0]].ikon}</span>` : `<span style="font-size:2.3rem;line-height:1">${MOBIL3D[jenis[i]].ikon}</span>`;
  function datang(v, i, dari) { const cat = ragam === 'warna' ? w[v] : -1, id = jenis[ragam === 'truk' ? v : 0], a = asli[id + cat] ||= (() => { const m = buatMobil(id); if (cat >= 0) m.ubahWarna(BATU[cat][1]); return { jari: m.jari, salin: ringkasMobil(m) }; })(), c = a.salin(), s = ragam === 'ukuran' && v ? KECIL : SK; c.g.scale.setScalar(s); const h = new THREE.Group(); h.add(c.g); h.rotation.y = PI; h.position.set(dari, .05, 0); g.add(h); if (cat >= 0) { letak(tiangBendera, S(0x8a5a34, .8), true, h); const b = letak(bendera, A.ubin(cat, 1, 1), false, h); b.position.set(-.32, 1.55, -.02); b.rotation.y = PI; } const k = { v, h, c, s, jari: a.jari, x: dari, mau: xKe(i), kec: 0, loncat: 0 }; truk.push(k); return k; }
  const klakson = i => { const v = ragam === 'warna' ? w[i] : i; nada(BATU[v][3], .16); nada(BATU[v][3] * 1.26, .2, .03); };
  function tanya() {
    const i = isi, v = q.urut[i], lain = [...new Set(q.urut)], pilih = [...lain].sort(); A.ajukan({ tetap: true, pilihan: pilih.map(k => [ikon(k), sebutan(k)[0]]), benar: pilih.indexOf(v), tanya: i === q.terlihat ? ragam === 'warna' ? ['Truk warna apa berikutnya?', 'What color comes next?'] : ragam === 'ukuran' ? ['Truk besar atau kecil berikutnya?', 'Big or small next?'] : ['Truk apa berikutnya?', 'Which truck comes next?'] : ['Lalu truk apa lagi?', 'And then?'], jawab: sebutan(v), sebut: i === q.terlihat ? q.urut.slice(0, i).map(k => sebutan(k)[0]).join(', ') : '', n: i === q.terlihat ? i : 0, sorot(k) { if (k >= 0 && truk[k]) { truk[k].loncat = 1; klakson(truk[k].v); } },
      saatBenar() { datang(v, i, xKe(i) + 7); klakson(v); isi++; A.pesan(`Ya, ${sebutan(v)[0]}!`, `Yes, ${sebutan(v)[1]}!`); A.sesudahBicara(1.6, () => { if (isi < q.urut.length) return tanya(); A.catat(); bantu = true; truk.forEach((k, n) => A.nanti(n * .12, () => { k.loncat = 1; klakson(k.v); })); A.nanti(1.6, () => { bantu = false; pergi = true; A.tuntas(LP.aturan(q.bentuk, x => sebutan(x)[0], x => sebutan(x)[1])); }); }, 3); },
      saatSalah(k, lanjut) { const s = datang(pilih[k], i, xKe(i) + 7); s.mau = xKe(i) + 1.1; bantu = true; A.nanti(1.3, () => { klakson(s.v); s.mau = xKe(i) + 12; s.pulang = true; }); A.nanti(1.9, lanjut); } });
  }
  return {
    mulai(t) {
      truk.forEach(k => g.remove(k.h)); truk = []; q = LP.iringan(t); isi = q.terlihat; bantu = pergi = false; const macam = new Set(q.urut).size; const r = Math.random(); ragam = r < .34 ? 'warna' : r < .6 && macam === 2 && t ? 'ukuran' : 'truk'; w = acak([0, 1, 2, 3]); jenis = []; for (const k of acak(TIPE)) if (jenis.length < 3 && !MIRIP.some(m => m.includes(k) && m.some(x => jenis.includes(x)))) jenis.push(k); if (ragam === 'warna') jenis = [acak(POLOS.filter(k => TIPE.includes(k)))[0]]; jarak = 1.72; X0 = -(q.urut.length - 1) * jarak / 2; P.taruh({ tampak: false });
      A.arena.tombol([]); A.pesan('Konvoi datang! Perhatikan urutannya.', 'Here comes the convoy! Watch the order.'); for (let i = 0; i < isi; i++) A.nanti(.25 + i * .3, () => { datang(q.urut[i], i, xKe(i) + 9); }); A.sesudahBicara(1.9 + isi * .3, tanya, 4);
    },
    maju(dt) {
      truk.forEach((k, i) => { const mau = pergi ? -30 : k.mau, v = THREE.MathUtils.clamp((mau - k.x) * 2.6, pergi ? -4 - i * .12 : -8, 8); k.kec += (v - k.kec) * (1 - exp(-dt * 7)); k.x += k.kec * dt; k.loncat = max(0, k.loncat - dt * 2.4); k.h.position.set(k.x, .05 + (tenang ? 0 : sin(k.loncat * PI) * .28), 0); k.c.roda.forEach(r => { r.rotation.z += r.userData.arah * k.kec / k.s / k.jari * dt; }); k.h.visible = abs(k.x) < 17; });
      for (const k of truk.filter(k => k.pulang && k.x > k.mau - .6)) { g.remove(k.h); truk.splice(truk.indexOf(k), 1); }
      tanda.forEach((m, i) => { const n = q.terlihat + i; m.visible = n >= isi && !pergi; m.position.set(xKe(n), .75, -.1); }); const u = q.bentuk.length, n = q.urut.length; garis.forEach((m, i) => { const a = i * u, b = min(n, a + u); m.visible = bantu && a < n; if (m.visible) { m.scale.x = (b - a) * jarak - .14; m.position.set(xKe((a + b - 1) / 2), .1, 0); } });
      const l = A.lihat, tegak = A.tegak(), ke = A.bacaKe(), ikut = tegak && ke >= 0; l.incar.set(ikut ? THREE.MathUtils.clamp(xKe(ke), -4, 4) : tegak && soalAda() ? xKe(n - 1) + 1 - 5.9 : 0, .55, 0); l.arah.set(0, .36, 1); l.lebar = tegak ? ikut ? 8 : soalAda() ? 11.8 : n * jarak + .4 : n * jarak + .7; l.tinggi = 4.4; l.cepat = 3.4;
    },
    info: () => ({ ragam, bentuk: q?.bentuk, truk: truk.length })
  };
  function soalAda() { return isi < q.urut.length && truk.length >= q.terlihat; }
}

/* ---------- 5. Kode Klakson: pola bunyi yang juga terlihat ---------- */
const ALAT = [['📯', 'tin', 'beep'], ['🥁', 'dung', 'boom'], ['🔔', 'ting', 'ding'], ['🎺', 'tet', 'toot']];
const BUNYI = [() => { nada(622, .2); nada(784, .2); }, () => { nada(98, .4); hembus(240, .22, .4, 70); }, () => { nada(1319, .7); nada(1976, .45); }];
function klakson(A) {
  const { letak, S, V, P, g } = A, k = perangkat({ simbol: ALAT }), papan = A.papan(9.6, 1.6, 3.2), GX = 1.6; papan.g.position.set(0, 4.15, -3); g.add(papan.g);
  // Gerbang dengan tiga alat bunyi di atasnya.
  const tiang = S(0x0d8f80, .45), emas = S(0xf0b429, .3, { metalness: .5 }), merah = S(0xe0454f, .45), putih = S(0xfffaf0, .6), daun = [-1, 1].map(s => { const d = new THREE.Group(); d.position.set(GX, 0, s * 2.35); g.add(d); for (let i = 0; i < 4; i++) letak(A.kotakBulat(.44, 1.5, .12, .08).rotateY(PI / 2).translate(0, .95, -s * (.32 + i * .55)), i % 2 ? putih : merah, true, d); letak(new THREE.BoxGeometry(.1, .14, 2.2).translate(-.08, 1.2, -s * 1.15), emas, true, d); return d; });
  for (const z of [-2.5, 2.5]) { letak(new THREE.CylinderGeometry(.14, .18, 2.5, 18).translate(GX, 1.25, z), tiang); letak(new THREE.SphereGeometry(.2, 20, 14).translate(GX, 2.6, z), emas); }
  const alat = [0, 1, 2].map(i => { const q = new THREE.Group(); q.position.set(-3.1 + i * 1.5, .1, 1.55); g.add(q); letak(new THREE.CylinderGeometry(.34, .42, .3, 28).translate(0, .15, 0), S(BATU[i][1], .5), true, q); return q; });
  letak(new THREE.LatheGeometry([[.05, -.4], [.07, 0], [.12, .25], [.3, .5], [.33, .52]].map(([r, y]) => new THREE.Vector2(r, y)), 30).rotateZ(-1.1).translate(0, .72, 0), S(0xf0b429, .3, { metalness: .5, side: THREE.DoubleSide }), true, alat[0]); letak(new THREE.SphereGeometry(.16, 18, 14).translate(-.4, .55, 0), S(0x26252c, .6), true, alat[0]);
  letak(new THREE.CylinderGeometry(.36, .36, .5, 32).translate(0, .6, 0), S(0x3a86d8, .4), true, alat[1]); for (const y of [.36, .85]) letak(new THREE.TorusGeometry(.365, .04, 10, 36).rotateX(PI / 2).translate(0, y, 0), emas, true, alat[1]); letak(new THREE.CylinderGeometry(.34, .34, .03, 32).translate(0, .87, 0), putih, true, alat[1]);
  letak(new THREE.LatheGeometry([[0, .62], [.1, .6], [.18, .45], [.22, .2], [.34, .02], [.36, 0]].map(([r, y]) => new THREE.Vector2(r, y + .42)), 32), S(0xf0b429, .25, { metalness: .6, side: THREE.DoubleSide }), true, alat[2]); letak(new THREE.SphereGeometry(.08, 14, 10).translate(0, .4, 0), S(0x8a5a34, .5), true, alat[2]);
  const sentuh = alat.map((a, i) => { const m = letak(new THREE.BoxGeometry(1.4, 1.5, 1.3).translate(0, .65, 0), new THREE.MeshBasicMaterial({ visible: false }), false, a); m.receiveShadow = false; m.userData.i = i; return m; });
  let q, contoh = [], jawaban = [], loncat = [0, 0, 0], buka = 0, mau = 0, bantu = false, keadaan = 'dengar', kini = -1, salahDi = -1;
  const gambar = () => papan.isi((c, W, H) => { const urut = [...contoh, ...q.unit.map((v, i) => i < jawaban.length ? jawaban[i] : null)]; barisPola(c, W, H, urut, k, { nyala: kini, bantu, terisi: jawaban.length === q.unit.length && salahDi < 0, unit: q.unit.length }); });
  const bunyikan = v => { BUNYI[v](); loncat[v] = 1; };
  const putarContoh = lalu => { keadaan = 'dengar'; A.arena.kunciTombol(true); A.baca(contoh.length, i => { kini = i; gambar(); if (i >= 0) bunyikan(contoh[i]); else lalu(); }); };
  function giliran() {
    keadaan = 'giliran'; const i = jawaban.length, v = q.unit[i], macam = [...new Set(q.unit)].sort();
    A.ajukan({ tetap: true, diam: i > 0, kelas: 'alatbunyi', pilihan: macam.map(m => [`<b class="besar">${ALAT[m][0]}</b><span class="nama">${ALAT[m][1]}</span>`, ALAT[m][1]]), benar: macam.indexOf(v), tanya: ['Lanjutkan bunyinya!', 'Keep the sound going!'], jawab: [ALAT[v][1], ALAT[v][2]],
      saatBenar() { bunyikan(v); jawaban.push(v); kini = contoh.length + i; if (jawaban.length === q.unit.length) { keadaan = 'beres'; A.catat(); A.nanti(.6, () => { kini = -1; gambar(); mau = 1; hembus(240, 1, .2, 120); A.nanti(.5, () => P.ke(6.4, 6, () => A.tuntas(LP.aturan(q.bentuk, x => ALAT[x][1], x => ALAT[x][2])), .3)); }); } else A.nanti(.12, giliran); gambar(); },
      saatSalah(m, lanjut) { bunyikan(macam[m]); jawaban.push(macam[m]); salahDi = i; kini = contoh.length + i; bantu = true; gambar(); A.pesan('Hampir! Dengarkan lagi, ya.', 'Almost! Listen again.'); A.sesudahBicara(1.3, () => { jawaban.pop(); salahDi = kini = -1; gambar(); putarContoh(lanjut); }, 4); } });
  }
  return {
    sunyi: true,
    mulai(t) { q = LP.bunyi(t); contoh = Array.from({ length: q.putaran * q.unit.length }, (_, i) => q.unit[i % q.unit.length]); jawaban = []; loncat = [0, 0, 0]; buka = mau = 0; bantu = false; kini = salahDi = -1; P.taruh({ x: GX - 7.4 }); alat.forEach((a, i) => { a.visible = q.unit.includes(i); }); gambar(); A.arena.tombol([]); A.pesan('Gerbang ini punya kode bunyi. Dengarkan!', 'This gate has a sound code. Listen!'); A.sesudahBicara(1.4, () => putarContoh(giliran));
      // Alat di samping gerbang bisa disentuh langsung.
      A.arena.ketuk(sentuh.filter((_, i) => alat[i].visible), o => { const v = o.userData.i; if (keadaan === 'giliran') A.jawab([...new Set(q.unit)].sort().indexOf(v)); else if (keadaan === 'beres') bunyikan(v); }); },
    maju(dt) {
      buka += (mau - buka) * (1 - exp(-dt * 3)); daun.forEach((d, i) => { d.rotation.y = (i ? -1 : 1) * buka * 1.5; }); alat.forEach((a, i) => { loncat[i] = max(0, loncat[i] - dt * 2.8); const s = tenang ? 0 : sin(loncat[i] * PI); a.position.y = .1 + s * .22; a.scale.set(1 + s * .12, 1 - s * .06 + s * .1, 1 + s * .12); });
      const l = A.lihat, tegak = A.tegak(), jalan = keadaan === 'beres'; l.incar.set(jalan && tegak ? P.x * .6 : 0, 2.35, -.6); l.arah.set(0, .2, 1); l.lebar = tegak ? 10.6 : 12.6; l.tinggi = 6.1; l.cepat = 3;
    },
    ulangi() { if (keadaan !== 'giliran') return; const j = $('jawab').querySelectorAll('button'); putarContoh(() => { keadaan = 'giliran'; j.forEach(b => { b.disabled = false; }); }); }, info: () => ({ keadaan, bentuk: q?.bentuk, isi: jawaban.length })
  };
}

/* ---------- 6. Tumpukan Mobil: pola yang bertambah atau berkurang ---------- */
function tumpukan(A) {
  const { letak, S, V, P, g } = A, N = 34, T = .46, LB = 1.55;
  const badan = new THREE.Shape(); badan.moveTo(-.72, .1); badan.lineTo(-.74, .24); badan.quadraticCurveTo(-.7, .31, -.5, .32); badan.lineTo(.42, .32); badan.quadraticCurveTo(.72, .3, .75, .2); badan.lineTo(.74, .1); badan.closePath(); const atap = new THREE.Shape(); atap.moveTo(-.46, .3); atap.quadraticCurveTo(-.36, .455, -.24, .46); atap.lineTo(.12, .46); atap.quadraticCurveTo(.24, .45, .4, .3); atap.closePath();
  const tebal = (s, d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, -d / 2), roda = new THREE.CylinderGeometry(.13, .13, .12, 18).rotateX(PI / 2);
  const kumpul = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; }, mBadan = kumpul(tebal(badan, .72, .04), S(0xffffff, .35, { metalness: .15 }), N), mAtap = kumpul(tebal(atap, .6, .03), S(0xbfe6f5, .2, { metalness: .2 }), N), mRoda = kumpul(roda, S(0x26252c, .8), N * 4);
  const kartu = Array.from({ length: 5 }, () => { const p = A.papan(.95, .75, .3, 0x8a5a34); g.add(p.g); return p; }), beda = Array.from({ length: 4 }, () => { const p = A.papan(.62, .42, 0, 0xe09a10); g.add(p.g); return p; });
  const tulis = (p, s, w = '#fffaf0') => p.isi((c, W, H) => { c.fillStyle = w; c.fillRect(0, 0, W, H); c.fillStyle = TINTA; c.font = `900 ${H * .82}px ui-rounded,"Trebuchet MS",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, W / 2, H * .54); });
  // Kotak sentuh yang tidak terlihat, satu untuk setiap tumpukan.
  const sentuh = Array.from({ length: 5 }, (_, i) => { const m = letak(new THREE.BoxGeometry(1.7, 1, 1.2).translate(0, .5, 0), new THREE.MeshBasicMaterial({ visible: false }), false); m.receiveShadow = false; m.userData.i = i; return m; });
  let hitung = 0, q, mobil = [], jarak = 2, bantu = false, lompat = null, tinggi = [];
  const xKe = i => (i - (q.urut.length - 1) / 2) * jarak, o = new THREE.Object3D(), c = new THREE.Color();
  function tumpuk(i, n, jatuh) { for (let k = 0; k < n; k++) mobil.push({ i, k, x: xKe(i), y: jatuh ? 6 + k * 1.5 : .05 + k * T, mau: .05 + k * T, v: 0, w: i % 4, jatuh, goyang: 0 }); }
  const bunyi = i => { if (i < 0 || i === q.lubang) return; mobil.filter(m => m.i === i).forEach(m => { m.goyang = 1; }); nada(300 + q.urut[i] * 45, .22); };
  // Ketuk satu tumpukan untuk menghitung mobilnya satu per satu.
  function hitungkan(i) {
    const t = mobil.filter(m => m.i === i && !m.pergi).sort((a, b) => a.k - b.k); if (hitung || lompat || !t.length || t.some(m => m.y > m.mau)) return; hitung = 1; A.berhentiBaca();
    t.forEach((m, k) => A.nanti(k * .38, () => { m.goyang = 1; nada(300 + (k + 1) * 45, .22); A.arena.angka(k + 1); })); A.nanti(t.length * .38, () => { hitung = 0; sebut(KATA[t.length], WORD[t.length]); });
  }
  function meloncat() {
    const a = xKe(0) - 2.6, b = xKe(q.urut.length - 1) + 2.7, puncak = max(...q.urut) * T + 1.7; P.ke(a, 6, () => { hembus(300, 1.2, .3, 1800, 'bandpass'); letupan(); lompat = { a, b, puncak, u: 0, sudah: -1 }; A.pesan(`${A.P.sakti.ikon} ${A.P.sakti.nama[0]}!`, `${A.P.sakti.nama[1]}!`); }, 1);
  }
  return {
    mulai(t) {
      q = LP.tumbuh(t); mobil = []; hitung = 0; bantu = false; lompat = null; jarak = q.urut.length > 4 ? 2 : 2.2; q.urut.forEach((n, i) => { if (i !== q.lubang) tumpuk(i, n); }); P.taruh({ x: xKe(0) - 5.6 }); sentuh.forEach((m, i) => { m.position.set(xKe(min(i, q.urut.length - 1)), 0, -.1); m.scale.y = max(1, (q.urut[i] || 1) * T + .3); }); A.arena.ketuk(sentuh.slice(0, q.urut.length), o => hitungkan(o.userData.i));
      kartu.forEach((p, i) => { p.g.visible = i < q.urut.length; if (p.g.visible) { p.g.position.set(xKe(i), .5, 2.75); tulis(p, i === q.lubang ? '?' : q.urut[i], i === q.lubang ? '#ffd23f' : undefined); } }); beda.forEach((p, i) => { p.g.position.set(xKe(i + .5), 1.2, 2.6); if (i < q.urut.length - 1) tulis(p, `${q.beda > 0 ? '+' : '−'}${abs(q.beda)}`, '#ffd23f'); });
      const n = q.urut[q.lubang], pilih = angkaDekat(n), akhir = q.lubang === q.urut.length - 1;
      A.ajukan({ pilihan: pilih.map(k => [`<b class="besar">${k}</b>`, String(k)]), benar: pilih.indexOf(n), tanya: akhir ? ['Berapa mobil berikutnya?', 'How many cars come next?'] : ['Berapa mobil yang hilang?', 'How many cars are missing?'], jawab: [KATA[n], WORD[n]], sebut: q.urut.map((k, i) => i === q.lubang ? '' : KATA[k]).filter(Boolean).join(', '), n: q.urut.length, sorot: bunyi,
        saatBenar() { tumpuk(q.lubang, n, true); tulis(kartu[q.lubang], n); A.pesan(`Ya, ${KATA[n]} mobil!`, `Yes, ${WORD[n]} ${n > 1 ? 'cars' : 'car'}!`); bantu = true; A.catat(); A.sesudahBicara(1.7, meloncat, 4); },
        saatSalah(i, lanjut) { tumpuk(q.lubang, pilih[i], true); A.nanti(1.6, () => { bantu = true; mobil.forEach(m => { if (m.jatuh !== undefined && m.i === q.lubang) { m.pergi = true; m.v = 0; } }); hembus(500, .4, .2, 1500, 'bandpass'); const naik = q.beda > 0; A.pesan(`Lihat, setiap kali ${naik ? 'bertambah' : 'berkurang'} ${KATA[abs(q.beda)]}. Ketuk tumpukan untuk menghitung.`, `Look, each time ${WORD[abs(q.beda)]} ${naik ? 'more' : 'fewer'}. Tap a stack to count.`); A.sesudahBicara(1.4, () => { mobil = mobil.filter(m => !m.pergi); lanjut(); }, 5); }); } });
    },
    maju(dt, t) {
      for (const m of mobil) { m.goyang = max(0, m.goyang - dt * 2); if (m.pergi) { m.v += 20 * dt; m.y += m.v * dt; } else if (m.y > m.mau) { m.v += 24 * dt; m.y -= m.v * dt; if (m.y <= m.mau) { m.y = m.mau; m.v = 0; nada(260 + m.k * 40, .14); hembus(400, .08, .15, 150); } } }
      mobil.slice(0, N).forEach((m, j) => { const s = tenang ? 0 : sin(m.goyang * PI) * .1; o.position.set(m.x, m.y + s * (m.k + 1) * .5, -.1); o.rotation.set(0, (m.k % 2 ? .05 : -.04), 0); o.scale.setScalar(1); o.updateMatrix(); mBadan.setMatrixAt(j, o.matrix); mAtap.setMatrixAt(j, o.matrix); mBadan.setColorAt(j, c.set(BATU[m.w][1])); for (let r = 0; r < 4; r++) { o.position.set(m.x + (r % 2 ? .45 : -.45), o.position.y, -.1 + (r > 1 ? .36 : -.36)); const y = o.position.y; o.position.y += .1; o.updateMatrix(); mRoda.setMatrixAt(j * 4 + r, o.matrix); o.position.y = y; } });
      mBadan.count = mAtap.count = min(N, mobil.length); mRoda.count = mBadan.count * 4; for (const m of [mBadan, mAtap, mRoda]) m.instanceMatrix.needsUpdate = true; if (mBadan.instanceColor) mBadan.instanceColor.needsUpdate = true;
      beda.forEach((p, i) => { p.g.visible = bantu && i < q.urut.length - 1 && !lompat; });
      if (lompat) { const L = lompat; L.u = min(1, L.u + dt / 2.3); const dulu = P.y; P.x = L.a + (L.b - L.a) * L.u; P.y = .04 + 4 * L.puncak * L.u * (1 - L.u); P.v = (L.b - L.a) / 2.3; P.api = L.u < .75 ? 1 : 0; P.miring = Math.atan2(P.y - dulu, max(.01, P.v * dt)) * .45; const k = floor((P.x - xKe(0)) / jarak + .5); if (k !== L.sudah && k >= 0 && k < q.urut.length) { L.sudah = k; nada(300 + q.urut[k] * 45, .25); mobil.forEach(m => { if (m.i === k) m.goyang = 1; }); }
        if (L.u >= 1) { lompat = null; P.y = .04; P.miring = 0; P.api = 0; P.truk.hentak(-3.4); A.arena.goncang(.6); for (let i = 0; i < 8; i++) A.efek.asap(V(P.x + (i % 2 ? .6 : -.6), .15, (i % 3 - 1) * .5), V(i % 2 ? 1.4 : -1.4, .5, i % 3 - 1), .55, 0xcfae83, .8, .35); P.ke(P.x + 1.4, 3, () => { const naik = q.beda > 0, b = abs(q.beda); A.tuntas([`Setiap kali ${naik ? 'bertambah' : 'berkurang'} ${KATA[b]}`, `Each time ${WORD[b]} ${naik ? 'more' : 'fewer'}`]); }); } }
      const l = A.lihat, tegak = A.tegak(), ke = A.bacaKe(), ikut = tegak && ke >= 0, atas = max(...q.urut) * T; l.incar.set(lompat && tegak ? P.x : ikut ? THREE.MathUtils.clamp(xKe(ke), -2, 2) : tegak ? 0 : -.7, 1.2 + (atas - 1.4) * .32 + (lompat ? 1.3 : 0), 0); l.arah.set(0, .26, 1); l.lebar = tegak ? ikut ? 7.4 : 10.6 : 15.5; l.tinggi = max(5.2, atas + (lompat ? 5 : 2.9)); l.cepat = 3;
    },
    info: () => ({ urut: q?.urut.join(), lubang: q?.lubang, mobil: mobil.length })
  };
}
// Tiga angka berdekatan; letak jawabannya diundi.
const angkaDekat = n => { const k = acak([0, 1, 2]).find(k => n - k > 0 && n + 2 - k < 11); return [n - k, n - k + 1, n - k + 2]; };

/* ---------- 7. Aturan Kembar: aturannya sama, gambarnya lain ---------- */
function kembar(A) {
  const { letak, S, V, P, g } = A, ZP = -4.3, contohPapan = A.papan(8.6, 1.45, 0), RUMAH = 3; contohPapan.g.position.set(0, 4.55, ZP + .1); g.add(contohPapan.g); for (const s of [-1, 1]) letak(new THREE.CylinderGeometry(.1, .13, 4.4, 14).translate(s * 5.65, 2.2, ZP - .3), S(0x8a5a34, .8)); letak(new THREE.CylinderGeometry(.08, .08, 11.4, 12).rotateZ(PI / 2).translate(0, 4.4, ZP - .3), S(0x8a5a34, .8));
  // Halaman di depan garasi.
  letak(A.kotakBulat(12.4, 3.4, .1, .4).rotateX(-PI / 2).translate(0, .06, ZP + 2.1), S(0xcdbb9a, .95), false);
  const garasi = Array.from({ length: RUMAH }, (_, i) => {
    const q = new THREE.Group(); g.add(q); const w = BATU[[1, 0, 3][i]][1], dinding = S(w, .55), gelap = S(0x2a2733, .95); for (const s of [-1, 1]) letak(new THREE.BoxGeometry(.36, 2.5, 1.9).translate(s * 1.42, 1.25, -.7), dinding, true, q); letak(new THREE.BoxGeometry(3.2, .3, 1.9).translate(0, 2.55, -.7), dinding, true, q); letak(new THREE.BoxGeometry(3.2, 2.5, .1).translate(0, 1.25, -1.65), gelap, false, q);
    const pintu = new THREE.Group(); q.add(pintu); for (let k = 0; k < 5; k++) letak(A.kotakBulat(2.46, .42, .08, .06).translate(0, .24 + k * .44, .12), S(k % 2 ? 0xf6efe0 : 0xe4dac4, .6), true, pintu);
    const p = A.papan(3.1, .78, 0, 0xfffaf0); p.g.position.set(0, 3.0, .3); q.add(p.g); return { q, pintu, p, buka: 0, mau: 0, goyang: 0 };
  });
  let q, w = [], kBuah, contoh = [], isi = [], bantu = false, kini = -1, jalan = null, macam = 2, buat = null;
  const sentuh = garasi.map((h, i) => { const m = letak(new THREE.BoxGeometry(3.4, 3.6, 1).translate(0, 1.8, 0), new THREE.MeshBasicMaterial({ visible: false }), false, h.q); m.receiveShadow = false; m.userData.i = i; return m; });
  const xKe = i => (i - (macam - 1) / 2) * 3.9, gambar = () => contohPapan.isi((c, W, H) => barisPola(c, W, H, contoh, kBuah, { nyala: kini, bantu, unit: q.bentuk.length })), gambarPintu = (i, b, nyala = -1) => garasi[i].p.isi((c, W, H) => barisPola(c, W, H, isi[i], perangkat(), { bantu: b, nyala, unit: q.pilihan[i].length }));
  // Truk berbelok ke pintu, lalu masuk atau kembali.
  function menuju(i, lalu) { jalan = { a: [P.x, P.z, P.sudut], b: [xKe(i), ZP + 2.3, PI / 2], u: 0, lama: 1.2, lalu }; }
  // Setelah cocok, kedua papan menyala bersama supaya hubungannya terlihat: apel jadi merah, pisang jadi biru.
  function masuk(i) {
    const u = LP.unit(q.bentuk), ke = [...new Set(u)].map(x => u.indexOf(x)), pas = f => besarAwal(ke.map(k => f(contoh[k], isi[i][k])).join(', '));
    bantu = true; gambar(); gambarPintu(i, true); A.catat(); A.pesan(`Aturannya sama! ${pas((a, b) => `${kBuah.nama(a)} jadi ${nama(b)}`)}.`, `Same rule! ${pas((a, b) => `${en(b)} for ${kBuah.en(a)}`)}.`);
    menuju(i, () => A.baca(u.length * 2, k => {
      kini = k; gambar(); gambarPintu(i, true, k); if (k >= 0) return nada(BATU[isi[i][k]][3], .25);
      A.sesudahBicara(.2, () => { garasi[i].mau = 1; hembus(300, .8, .16, 900, 'bandpass'); A.nanti(.7, () => { jalan = { a: [P.x, P.z, P.sudut], b: [P.x, ZP - .55, PI / 2], u: 0, lama: 1.1, lalu: () => A.tuntas([`Aturannya sama: ${u.map(x => kBuah.nama(w[x])).join(', ')}, dan ${isi[i].slice(0, u.length).map(nama).join(', ')}`, `Same rule: ${u.map(x => kBuah.en(w[x])).join(', ')}, and ${isi[i].slice(0, u.length).map(en).join(', ')}`]) }; }); }, 4);
    }));
  }
  /* Tingkat akhir: papan garasi kosong, dan anak membuat kembarannya sendiri. Pasangan warna apa pun boleh, asal aturannya sama. */
  const boleh = v => LP.seaturan([...buat.isi, v], LP.unit(q.bentuk).slice(0, buat.isi.length + 1));
  const tombolBuat = () => A.arena.tombol(buat.warna.map(v => [gambarBatu(BATU[v]), nama(v), () => pilih(v), buat.meleset > 2 && boleh(v) ? 'petunjuk' : '']));
  function tanyaBuat() { A.pesan('Buat aturan yang sama dengan warna!', 'Make the same rule with colors!', { sId: `${LP.unit(q.bentuk).map(x => kBuah.nama(w[x])).join(', ')}. Buat aturan yang sama dengan warna!` }); A.baca(contoh.length, i => { kini = i; gambar(); if (i >= 0) nada(BATU[contoh[i]][3], .2); }); }
  function isiPapan() { const n = q.bentuk.length; isi = [Array.from({ length: n * 2 }, (_, i) => buat.isi.length === n ? buat.isi[i % n] : buat.isi[i] ?? null)]; gambarPintu(0, bantu); }
  function pilih(v) {
    if (!buat || buat.beres) return; A.berhentiBaca(); const u = LP.unit(q.bentuk), i = buat.isi.length;
    if (!boleh(v)) { const kembar = u.indexOf(u[i]) < i; buat.meleset++; A.bantu(); bantu = true; garasi[0].goyang = 1; nada(196, .25); gambar(); isiPapan(); A.pesan(kembar ? 'Hampir! Di contoh, gambarnya sama lagi.' : 'Hampir! Di contoh, gambarnya ganti.', kembar ? 'Almost! In the example, the picture repeats.' : 'Almost! In the example, the picture changes.'); return tombolBuat(); }
    buat.isi.push(v); nada(BATU[v][3], .3); isiPapan(); if (buat.isi.length < u.length) { A.pesan(`${besarAwal(nama(v))}. Lalu?`, `${besarAwal(en(v))}. And then?`); return tombolBuat(); }
    buat.beres = true; A.arena.tombol([]); [523, 659, 784].forEach((f, k) => nada(f, .22, .15 + k * .09)); A.nanti(.6, () => masuk(0));
  }
  return {
    mulai(t) {
      q = LP.kembar(t); buat = t > 2 && Math.random() < .5 ? { isi: [], meleset: 0, warna: acak([0, 1, 2, 3]).slice(0, 3) } : null; if (buat) Object.assign(q, { pilihan: [q.bentuk], benar: 0 }); macam = q.pilihan.length; w = acak([0, 1, 2, 3]); kBuah = perangkat({ simbol: acak(BUAH).slice(0, 4), polos: true }); contoh = LP.deret(q.bentuk, q.bentuk.length === 2 ? 8 : 9).map(x => w[x]); isi = q.pilihan.map(b => { const z = acak([0, 1, 2, 3]); return LP.deret(b, 6).map(x => z[x]); }); bantu = false; kini = -1; jalan = null; P.taruh({ x: 0, z: .4, sudut: PI / 2 });
      if (buat) isi = [[]];
      garasi.forEach((h, i) => { h.q.visible = i < macam; h.buka = h.mau = h.goyang = 0; if (i < macam) { h.q.position.set(xKe(i), 0, ZP); if (!buat) gambarPintu(i); } }); gambar(); if (buat) { isiPapan(); tombolBuat(); tanyaBuat(); return; }
      A.arena.ketuk(sentuh.slice(0, macam), o => A.jawab(o.userData.i));
      A.ajukan({ pilihan: isi.map(u => [`<span class="deret">${u.map(v => gambarBatu(BATU[v], 26)).join('')}</span>`, u.map(nama).join(' ')]), benar: q.benar, tanya: ['Garasi mana yang aturannya sama?', 'Which garage has the same rule?'], jawab: [isi[q.benar].slice(0, q.bentuk.length).map(nama).join(', '), isi[q.benar].slice(0, q.bentuk.length).map(en).join(', ')], sebut: contoh.map(kBuah.nama).join(', '), n: contoh.length, sorot(i) { kini = i; gambar(); if (i >= 0) nada(BATU[contoh[i]][3], .2); },
        saatBenar: masuk,
        saatSalah(i, lanjut) { menuju(i, () => { garasi[i].goyang = 1; hembus(200, .3, .3, 90); P.truk.hentak(-1.4); bantu = true; gambar(); gambarPintu(i, true); A.pesan('Aturannya beda. Lihat kotak warnanya!', 'A different rule. Look at the groups!'); A.sesudahBicara(1.4, () => { jalan = { a: [P.x, P.z, P.sudut], b: [0, .4, PI / 2], u: 0, lama: .9, mundur: true, lalu: lanjut }; }, 5); }); } });
    },
    maju(dt, t) {
      if (jalan) { const j = jalan; j.u = min(1, j.u + dt / j.lama); const u = j.u * j.u * (3 - 2 * j.u), dx = j.b[0] - j.a[0]; P.x = j.a[0] + dx * u; P.z = j.a[1] + (j.b[1] - j.a[1]) * u; P.sudut = PI / 2 - (j.mundur ? -1 : 1) * Math.sign(dx) * min(.7, abs(dx) * .25) * sin(u * PI); P.v = (j.mundur ? -1 : 1) * 3 * sin(u * PI); if (j.u >= 1) { jalan = null; P.v = 0; j.lalu?.(); } }
      garasi.forEach(h => { h.buka = dekati(h.buka, h.mau, dt * 3.4); h.goyang = max(0, h.goyang - dt * 1.5); h.pintu.position.y = h.buka * 2.1; h.pintu.scale.y = max(.05, 1 - h.buka * .95); h.pintu.position.x = tenang ? 0 : sin(t * 40) * h.goyang * .04; });
      const l = A.lihat, tegak = A.tegak(); l.incar.set(0, 2.35, -3); l.arah.set(0, .24, 1); l.lebar = tegak ? max(9.6, macam * 3.9 + .4) : 14; l.tinggi = 7.2; l.cepat = 3;
    },
    ulangi() { if (!buat) return false; if (!buat.beres) tanyaBuat(); }, pilih,
    info: () => ({ bentuk: q?.bentuk, pilihan: q?.pilihan.join(), ...(buat && { buat: !buat.beres, cocok: buat.beres ? [] : buat.warna.filter(boleh), lain: buat.beres ? [] : buat.warna.filter(v => !boleh(v)) }) })
  };
}

// Urutannya dari yang paling ringan ke yang paling sulit.
export const PERMAINAN = {
  buatan: { nama: ['Trek Buatanku', 'My Track'], ikon: '🛠️', buat: buatan },
  jejak: { nama: ['Jejak Ban', 'Tire Tracks'], ikon: '🐾', buat: jejak },
  konvoi: { nama: ['Konvoi Truk', 'Truck Convoy'], ikon: '🚚', buat: konvoi },
  montir: { nama: ['Montir Jalan', 'Bridge Fixer'], ikon: '🔧', buat: montir },
  klakson: { nama: ['Kode Klakson', 'Horn Code'], ikon: '📯', buat: klakson },
  tumpukan: { nama: ['Tumpukan Mobil', 'Car Stacks'], ikon: '🚗', buat: tumpukan },
  kembar: { nama: ['Aturan Kembar', 'Twin Rules'], ikon: '👯', buat: kembar }
};

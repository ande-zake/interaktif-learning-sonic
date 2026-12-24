// Terapung atau tenggelam: tebak dulu, jatuhkan bendanya, lalu lihat sendiri.
import * as THREE from 'three';
import { V, S, tenang, acak, buatArena } from './arena3d.js';
import { buatMobil } from './mobil3d.js';
import { nada } from './suara3d.js';
import { label } from './bahasa3d.js';

const bola = (r, a = 1, b = 1, c = 1) => new THREE.SphereGeometry(r, 32, 22).scale(a, b, c), tabung = (a, b, t, n = 28) => new THREE.CylinderGeometry(a, b, t, n);
const LOGAM = { metalness: 1 };
// Terapung 1 atau 0, setengah tinggi benda, alasan singkat, lalu bagian-bagiannya.
const BENDA = [
  ['Bola pantai', 'beach ball', '🏖️', 1, .36, 'Di dalam bola ada banyak udara.', () => { // juring berwarna
    const g = bola(.36), w = [], c = new THREE.Color(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { c.set([0xe83e52, 0xfffaf0, 0x2f86d8, 0xfffaf0, 0xf7bd1f, 0xfffaf0][Math.floor((i % 33) / 32 * 5.999)]); w.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(w, 3)); return [[g.rotateX(.9), S(0xffffff, .3, { vertexColors: true })]]; }],
  ['Batang kayu', 'log', '🪵', 1, .2, 'Kayunya besar, tapi tetap terapung.', () => [[tabung(.2, .2, .82).rotateZ(Math.PI / 2), S(0x7d4e2b, .9)], ...[-1, 1].map(s => [tabung(.17, .17, .02).rotateZ(Math.PI / 2).translate(s * .41, 0, 0), S(0xe2b985, .8)])]],
  ['Apel', 'apple', '🍎', 1, .3, 'Di dalam apel ada rongga udara kecil.', () => [[bola(.31, 1, .92, 1), S(0xd02a30, .3)], [tabung(.02, .03, .18).translate(.02, .34, 0), S(0x6b4021, .9)], [bola(.1, 1, .2, .55).rotateZ(.4).translate(.12, .38, 0), S(0x3f9b3a, .5)]]],
  ['Daun', 'leaf', '🍃', 1, .05, 'Daun ringan untuk ukurannya.', () => [[bola(.4, 1, .07, .55), S(0x3f9b3a, .5)], [tabung(.015, .025, .95).rotateZ(Math.PI / 2).translate(.08, .025, 0), S(0xd6eab0, .6)]]],
  ['Botol bertutup', 'bottle', '🧴', 1, .17, 'Botolnya kosong, jadi penuh udara.', () => [[new THREE.LatheGeometry([[0, -.4], [.15, -.4], [.18, -.34], [.18, .1], [.15, .2], [.07, .3], [.07, .36], [0, .36]].map(([x, y]) => new THREE.Vector2(x, y)), 32).rotateZ(-Math.PI / 2), S(0x7fd0c4, .1, { transparent: true, opacity: .75 })], [tabung(.09, .09, .1).rotateZ(Math.PI / 2).translate(.4, 0, 0), S(0xf07a22, .4)]]],
  ['Batu', 'rock', '🪨', 0, .24, 'Batu padat dan berat untuk ukurannya.', () => { const g = new THREE.IcosahedronGeometry(.34, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + .09 * Math.sin(v.x * 11 + 1) * Math.cos(v.z * 9) + .06 * Math.sin(v.y * 13); p.setXYZ(i, v.x * k * 1.1, v.y * k * .72, v.z * k); } g.computeVertexNormals(); return [[g, S(0x85828c, .95)]]; }],
  ['Uang logam', 'coin', '🪙', 0, .05, 'Kecil, tapi logamnya padat.', () => [[tabung(.27, .27, .05, 48), S(0xf0b93a, .25, LOGAM)], [new THREE.TorusGeometry(.22, .022, 10, 48).rotateX(Math.PI / 2).translate(0, .028, 0), S(0xffdc7a, .2, LOGAM)]]],
  ['Kelereng', 'marble', '🔮', 0, .2, 'Kecil, tapi kacanya padat.', () => [[bola(.2), new THREE.MeshPhysicalMaterial({ color: 0x4aa3e8, roughness: .04, clearcoat: 1 })], [bola(.203, 1, .22, 1).rotateZ(.6), S(0xffd23f, .2)]]],
  ['Sendok logam', 'spoon', '🥄', 0, .05, 'Sendok ini dari logam padat.', () => [[bola(.17, 1.35, .28, 1).translate(-.3, 0, 0), S(0xe9edf2, .15, LOGAM)], [new THREE.CapsuleGeometry(.035, .55, 6, 14).rotateZ(Math.PI / 2).translate(.18, .02, 0), S(0xe9edf2, .15, LOGAM)]]],
  ['Batu bata', 'brick', '🧱', 0, .15, 'Bata padat dan berat untuk ukurannya.', () => [[new THREE.BoxGeometry(.74, .3, .36), S(0xb8502f, .95)]]]
];
const MUKA = 1.6, DASAR = .14, Z = 1.75, N = 6;

export function mulai() {
  const arena = buatArena(), { scene, taruh, pesan } = arena;
  Object.assign(arena.lihat, { incar: V(0, 1.55, .6), arah: V(0, .36, 1), lebar: 7.8, tinggi: 5.6 });
  const truk = buatMobil('paus'); truk.mobil.scale.setScalar(.85); truk.mobil.position.set(.1, .0, -1.5); scene.add(truk.mobil);

  // Kolam kaca dengan air di dalamnya.
  taruh(new THREE.BoxGeometry(6.6, DASAR, 1.9).translate(0, DASAR / 2, Z), S(0xe8c98d, .95), false);
  const kaca = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .16, roughness: .05, depthWrite: false });
  for (const s of [-1, 1]) { taruh(new THREE.BoxGeometry(.05, 1.85, 1.9).translate(s * 3.3, .92, Z), kaca, false).renderOrder = 3; taruh(new THREE.BoxGeometry(6.6, 1.85, .05).translate(0, .92, Z + s * .95), kaca, false).renderOrder = s + 3; }
  for (const s of [-1, 1]) { taruh(new THREE.CapsuleGeometry(.06, 6.6, 6, 14).rotateZ(Math.PI / 2).translate(0, 1.86, Z + s * .95), S(0xffc93c, .4)); taruh(new THREE.CapsuleGeometry(.06, 1.9, 6, 14).rotateX(Math.PI / 2).translate(s * 3.3, 1.86, Z), S(0xffc93c, .4)); }
  const air = taruh(new THREE.BoxGeometry(6.54, MUKA - DASAR, 1.84).translate(0, (MUKA + DASAR) / 2, Z), new THREE.MeshPhysicalMaterial({ color: 0x2ea2dd, transparent: true, opacity: .38, roughness: .06, depthWrite: false }), false);
  air.receiveShadow = false; air.renderOrder = 2;

  let daftar = [], ke = -1, keadaan = 'siap', tebakan = 0, senang = 0;
  const isi = [];
  function buatBenda([nama, en, ikon, apung, h, alasan, rakit]) {
    const g = new THREE.Group(); rakit().forEach(([geo, mat]) => taruh(geo, mat, true, g)); scene.add(g);
    return { g, nama, en, ikon, apung, h, alasan, tahap: 'pegang', v: 0, x: 0 };
  }
  const kini = () => isi[ke];
  function berikut() {
    ke++;
    const b = buatBenda(daftar[ke]); b.x = (ke - (N - 1) / 2) * 1.04; b.g.position.set(b.x, 4.4, Z); isi.push(b); keadaan = 'tebak';
    pesan(`${b.ikon} ${b.nama}: terapung atau tenggelam?`, `The ${b.en}: float or sink?`, { sId: `${b.nama}. Terapung, atau tenggelam?`, sEn: `The ${b.en}. Float, or sink?` });
    arena.tombol([[ikonAir(1) + label('Terapung', 'Float'), '', () => tebak(1)], [ikonAir(0) + label('Tenggelam', 'Sink'), '', () => tebak(0)]]);
  }
  const ikonAir = a => `<svg width="46" height="46" viewBox="0 0 48 48" aria-hidden="true"><path d="M3 20q7-6 14 0t14 0 14 0V45H3Z" fill="#6cc4ee" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="${a ? 16 : 36}" r="8" fill="#ffd23f" stroke="#2b2350" stroke-width="3"/></svg>`;
  function tebak(t) { if (keadaan !== 'tebak') return; keadaan = 'jatuh'; tebakan = t; kini().tahap = 'jatuh'; arena.kunciTombol(true); nada(420); pesan('Ayo kita lihat...', "Let's see...", { sId: '', sEn: '' }); }
  function hasil() {
    const b = kini(), kata = b.apung ? 'terapung' : 'tenggelam', en = `The ${b.en} ${b.apung ? 'floats' : 'sinks'}.`; keadaan = 'hasil';
    if (b.apung === tebakan) { nada(523, .3); nada(659, .3, .12); senang = 1.8; pesan(`Tebakanmu pas! ${b.nama} ${kata}. ${b.alasan}`, `You are right! ${en}`); }
    else pesan(`Ternyata ${b.nama.toLowerCase()} ${kata}. ${b.alasan}`, `Look! ${en}`);
    arena.tombol([ke < N - 1 ? [label('Benda lain ➡️', 'Next'), '', berikut, 'utama'] : [label('Lihat semua 👀', 'Look at all'), '', tutup, 'utama']]);
  }
  function tutup() {
    keadaan = 'selesai'; senang = 3; arena.rayakan(V(0, 3.4, Z)); pesan('Tiga benda terapung, tiga benda tenggelam. Kamu sudah mencoba semuanya!', 'Three float, three sink. Great job!');
    arena.tombol([[label('Lagi! 🔁', 'Again!'), '', ronde, 'utama']]);
  }
  function ronde() {
    isi.splice(0).forEach(b => { scene.remove(b.g); b.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); });
    ke = -1; daftar = acak([...acak(BENDA.filter(b => b[3])).slice(0, 3), ...acak(BENDA.filter(b => !b[3])).slice(0, 3)]); berikut();
  }
  const langkah = arena.jalankan((dt, t) => {
    senang = Math.max(0, senang - dt); truk.gerak(dt, senang && !tenang ? 8 : 0, t);
    for (const b of isi) {
      const p = b.g.position, apung = MUKA - b.h * .1;
      if (b.tahap === 'pegang') { p.y += (2.75 + (tenang ? 0 : Math.sin(t * 2) * .06) - p.y) * (1 - Math.exp(-dt * 6)); b.g.rotation.y = tenang ? .4 : t * .8; continue; }
      if (b.tahap === 'diam') { if (b.apung && !tenang) { p.y = apung + Math.sin(t * 1.9 + b.x) * .03; b.g.rotation.z = Math.sin(t * 1.4 + b.x) * .06; } continue; }
      const dalam = p.y < MUKA;
      if (!dalam) b.v -= 9 * dt;
      else if (b.apung) { b.v += (apung - p.y) * 34 * dt; b.v *= 1 - Math.min(1, 3.4 * dt); }
      else b.v += (-1.1 - b.v) * (1 - Math.exp(-dt * 5));
      const dulu = p.y; p.y += b.v * dt; b.lama = (b.lama || 0) + dt;
      if (dulu >= MUKA && p.y < MUKA) { arena.sembur(V(b.x, MUKA + .1, Z), 22, ['#9fe0ff', '#ffffff', '#5cbdf0'], .55); nada(150, .25); }
      if (!b.apung && p.y <= DASAR + b.h) { p.y = DASAR + b.h; b.tahap = 'diam'; nada(95, .2); hasil(); }
      else if (b.apung && b.lama > 2.6) { b.tahap = 'diam'; hasil(); }
    }
  }, ronde);
  window.arena3d = { langkah, ...arena, info: () => ({ ke, keadaan, benda: kini()?.nama, apung: kini()?.apung, y: kini()?.g.position.y }) };
}

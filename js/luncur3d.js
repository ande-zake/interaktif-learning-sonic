import * as THREE from 'three';
import { buatStudio, CAT } from './studio3d.js';
import { buatMobil } from './mobil3d.js';
import { nada, ubahSuara, suaraNyala } from './suara3d.js';
import { KATA, WORD, label, pesan, tampil, modus } from './bahasa3d.js';

const $ = id => document.getElementById(id);
const JALAN = { aspal: ['🛣️ Halus', 3, 0x6d6a80], rumput: ['🌿 Rumput', 2, 0x3d7a30] };
const AJAK = ['Mobilnya sampai bendera berapa? Tebak, yuk!', 'How far will it go? Guess!'];
const PANJANG = 6, LANGKAH = 1.5, AWAL = -4.9, SKALA = .5, NAIK = 1.2;
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function mulai() {
  const kanvas = $('kanvas');
  const { renderer, scene, matahari, jagaKualitas } = buatStudio(kanvas, { luas: 5.5, bayangan: 1024 });
  scene.fog = new THREE.Fog(0xcdeefb, 24, 62);
  const S = (color, roughness = .7, lain) => new THREE.MeshStandardMaterial({ color, roughness, ...lain });
  const taruh = (geo, mat, bayang = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; scene.add(m); return m; };

  /* ---------- pemandangan ---------- */
  taruh(new THREE.CircleGeometry(80, 64).rotateX(-Math.PI / 2).translate(6, -.02, 0), S(0x5f9d49, .95), false);
  for (const [x, z, r, c] of [[-10, -26, 11, 0x58924a], [8, -32, 15, 0x4c8743], [27, -27, 12, 0x5f9a4e], [44, -12, 13, 0x538d47], [40, 16, 12, 0x5f9a4e]])
    taruh(new THREE.SphereGeometry(r, 40, 24).scale(1.3, .5, 1).translate(x, -1.5, z), S(c, 1), false);
  const batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .19, 1.4, 10).translate(0, .7, 0), S(0x8a5a34, .9), 14);
  const tajuk = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3).scale(1, 1.1, 1).translate(0, 2.1, 0), S(0x3f9440, .85), 14);
  for (let i = 0; i < 14; i++) {
    const s = .8 + (i * 37 % 10) / 14, m = new THREE.Matrix4().makeScale(s, s, s).setPosition(-7 + i * 2.3, 0, i % 3 ? -6 - (i * 53 % 7) : -9.5);
    batang.setMatrixAt(i, m); tajuk.setMatrixAt(i, m);
  }
  batang.castShadow = tajuk.castShadow = true; scene.add(batang, tajuk);

  /* ---------- lintasan ---------- */
  const matJalan = S(JALAN.aspal[2], .85), jalur = taruh(new THREE.BoxGeometry(17.4, .06, 2.1).translate(8.4, -.015, 0), matJalan, false);
  for (const z of [-1.1, 1.1]) taruh(new THREE.CapsuleGeometry(.07, 17.2, 6, 14).rotateZ(Math.PI / 2).translate(8.4, .06, z), S(0xffc93c, .45));
  const helai = new THREE.InstancedMesh(new THREE.ConeGeometry(.03, .16, 5).translate(0, .08, 0), S(0x6fc04e, .9), 420);
  for (let i = 0; i < 420; i++) helai.setMatrixAt(i, new THREE.Matrix4().makeRotationZ((i * 31 % 9 - 4) * .07).setPosition((i * 7.31) % 16.8 + .1, .01, ((i * 0.617) % 1 - .5) * 2));
  helai.visible = false; scene.add(helai);

  const matPapan = S(0x0d8f80, .42), matRel = S(0xffc93c, .4), papan = taruh(new THREE.BufferGeometry(), matPapan), rel = [-1.02, 1.02].map(() => taruh(new THREE.BufferGeometry(), matRel));
  let tinggi = 1, H = NAIK;
  const yJalan = x => x >= 0 ? .015 : .015 + H * (x / PANJANG) ** 2;
  function bentukPapan() {
    const s = new THREE.Shape();
    s.moveTo(-PANJANG, 0); s.lineTo(-PANJANG, H); s.quadraticCurveTo(-PANJANG / 2, 0, 0, 0); s.closePath();
    papan.geometry.dispose();
    papan.geometry = new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false, curveSegments: 48 }).translate(0, .012, -1);
    rel.forEach((r, i) => {
      const t = Array.from({ length: 25 }, (_, k) => { const x = -PANJANG + PANJANG * k / 24; return V(x, yJalan(x) + .05, i ? 1.02 : -1.02); });
      r.geometry.dispose(); r.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(t), 48, .07, 12);
    });
  }
  bentukPapan();

  /* ---------- bendera angka ---------- */
  const matTiang = S(0x8a5a34, .8), gambarAngka = (n, pilih) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = pilih ? '#ffd23f' : '#fffaf0'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#2b2350'; g.font = '800 84px ui-rounded, "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(n, 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const bendera = KATA.slice(1).map((_, i) => {
    const n = i + 1, g = new THREE.Group(), biasa = gambarAngka(n, false), terang = gambarAngka(n, true);
    const muka = new THREE.MeshStandardMaterial({ map: biasa, roughness: .6 }), sisi = S(0x2b2350, .6);
    const kotak = new THREE.Mesh(new THREE.BoxGeometry(.9, .9, .1).translate(0, 1.55, 0), [sisi, sisi, sisi, sisi, muka, sisi]);
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.2, 10).translate(0, .6, 0), matTiang);
    kotak.castShadow = tiang.castShadow = true; kotak.userData.n = tiang.userData.n = n;
    g.add(kotak, tiang); g.position.set(n * LANGKAH, 0, -1.75); g.rotation.y = -.5; scene.add(g);
    return { g, loncat: 0, tandai: p => { muka.map = p ? terang : biasa; g.scale.setScalar(p ? 1.22 : 1); } };
  });

  /* ---------- mobil dan konfeti ---------- */
  const model = buatMobil(), SUMBU = model.sumbu * SKALA, besar = model.gerak ? 1 : 0, mobil = new THREE.Group();
  model.mobil.scale.setScalar(SKALA); mobil.add(model.mobil); scene.add(mobil);
  const konfeti = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .12, .02), new THREE.MeshStandardMaterial({ roughness: .5 }), 90), butir = [];
  for (let i = 0; i < 90; i++) konfeti.setColorAt(i, new THREE.Color(CAT[i % 6][1]));
  konfeti.visible = false; konfeti.frustumCulled = false; scene.add(konfeti);

  let alas = 'aspal', tebakan = 0, x = AWAL, keadaan = 'pilih', lewat = 0, waktu = 0, laju = 0;
  const berhenti = () => tinggi * JALAN[alas][1];
  function taruhMobil() {
    const a = yJalan(x - SUMBU), b = yJalan(x + SUMBU);
    mobil.position.set(x, (a + b) / 2, 0); mobil.rotation.z = Math.atan2(b - a, 2 * SUMBU);
  }

  /* ---------- kamera ---------- */
  const kamera = new THREE.PerspectiveCamera(42, 1, .1, 120), incar = V(0, 0, 0), kPos = V(0, 0, 0), kIncar = V(0, 0, 0);
  function tujuanKamera() {
    const tegak = kamera.aspect < 1;
    if (keadaan === 'pilih') { const sempit = kamera.aspect < 1.6; kPos.set(sempit ? -14 : -9.5, (sempit ? 7.4 : 5.2) + H * .5, sempit ? 6.4 : 7.6); kIncar.set(sempit ? -.9 : 2.2, .5, sempit ? .2 : -.6); }
    else if (keadaan === 'melaju') { const j = tegak ? 1.35 : 1; kPos.set(x - 4.4 * j, mobil.position.y + (2.3 + besar * .8) * j, 4.6 * j); kIncar.set(x + 1.4, mobil.position.y + .5, -.4); }
    else { const j = tegak ? 1.5 : 1; kPos.set(x + 1.6 * j, (1.9 + besar * .9) * j, (5.4 + besar * .5) * j); kIncar.set(x, .9, -.8); }
  }
  function ukuran() {
    const w = kanvas.clientWidth, h = kanvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix();
  }
  new ResizeObserver(ukuran).observe(kanvas); kanvas.addEventListener('ketajaman', ukuran); ukuran();
  taruhMobil(); tujuanKamera(); kamera.position.copy(kPos); incar.copy(kIncar);

  /* ---------- satu langkah permainan ---------- */
  function langkah(dt) {
    waktu += dt;
    const targetH = tinggi * NAIK;
    if (Math.abs(targetH - H) > .002) { H = Math.abs(targetH - H) < .01 ? targetH : H + (targetH - H) * (1 - Math.exp(-dt * 10)); bentukPapan(); taruhMobil(); }
    if (keadaan === 'melaju') {
      // Kecepatan² sebanding dengan tinggi, jadi jarak = tinggi x angka permukaan.
      const akhir = berhenti() * LANGKAH, rem = 12 / JALAN[alas][1], puncak = Math.sqrt(2 * rem * akhir), y0 = yJalan(AWAL);
      const v = x < 0 ? puncak * Math.sqrt(Math.max(0, y0 - yJalan(x)) / (y0 - .015)) : Math.sqrt(2 * rem * Math.max(0, akhir - x));
      const maju = Math.min(Math.max(v, .7) * dt, akhir - x);
      if (x < 0 && x + maju >= 0) model.hentak?.(-2.6);
      laju = maju / Math.max(dt, .001) / SKALA; x += maju; taruhMobil();
      model.roda.forEach(r => { r.rotation.z -= r.userData.arah * maju / (model.jari * SKALA); });
      const n = Math.floor(x / LANGKAH + .001);
      if (n > lewat) { lewat = n; bendera[n - 1].loncat = 1; $('hitung').textContent = n; nada(330 + n * 55); }
      if (akhir - x < 1e-4) selesai();
    }
    if (keadaan !== 'melaju') laju = 0;
    model.gerak?.(dt, tenang ? 0 : laju, waktu);
    bendera.forEach(b => { b.loncat = Math.max(0, b.loncat - dt * 2.2); b.g.position.y = tenang ? 0 : Math.sin(b.loncat * Math.PI) * .45; });
    if (konfeti.visible) {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), satu = V(1, 1, 1);
      butir.forEach((b, i) => {
        b.v.y -= 6 * dt; b.v.multiplyScalar(1 - .6 * dt); b.p.addScaledVector(b.v, dt);
        if (b.p.y < .03) { b.p.y = .03; b.v.set(0, 0, 0); b.s = 0; }
        b.a += b.s * dt; konfeti.setMatrixAt(i, m.compose(b.p, q.setFromEuler(e.set(b.a, b.a * .7, i)), satu));
      });
      konfeti.instanceMatrix.needsUpdate = true;
    }
    tujuanKamera();
    const k = tenang && keadaan !== 'melaju' ? 1 : 1 - Math.exp(-dt * (keadaan === 'melaju' ? 5 : 2.6));
    kamera.position.lerp(kPos, k); incar.lerp(kIncar, k); kamera.lookAt(incar);
    matahari.target.position.set(x + .5, 0, 0); matahari.position.set(x + 4.5, 9, 5.5);
  }

  /* ---------- alur ---------- */
  const tandai = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(v)));
  function segarkan() {
    tandai('angka', tebakan); tandai('tinggi', tinggi); tandai('alas', alas);
    bendera.forEach((b, i) => b.tandai(i + 1 === tebakan));
    matJalan.color.set(JALAN[alas][2]); helai.visible = alas === 'rumput';
    document.querySelectorAll('.kendali3d button').forEach(b => { b.disabled = keadaan === 'melaju'; });
    $('jalan').disabled = keadaan === 'melaju' || !tebakan;
    $('jalan').innerHTML = keadaan === 'selesai' ? label('Lagi! 🔁', 'Again!') : label('Luncurkan!', 'Go!');
  }
  function keAwal() { keadaan = 'pilih'; x = AWAL; lewat = 0; konfeti.visible = false; $('hitung').textContent = ''; taruhMobil(); }
  function tebak(n) { if (keadaan === 'melaju') return; keAwal(); tebakan = n; segarkan(); nada(500); pesan(`Tebakanmu: ${n}`, `Your guess: ${n}`, { sId: KATA[n], sEn: WORD[n] }); }
  function luncurkan() { if (keadaan === 'melaju' || !tebakan) return; keAwal(); keadaan = 'melaju'; segarkan(); pesan('Wuuusss!', 'Whoosh!', { sId: '', sEn: '' }); nada(220, .4); }
  function selesai() {
    keadaan = 'selesai'; model.hentak?.(-1.6);
    const n = berhenti(), beda = Math.abs(n - tebakan);
    segarkan();
    if (beda) return pesan(`Mobil sampai di ${KATA[n]}. Tebakanmu ${KATA[tebakan]}, selisihnya ${KATA[beda]}. Coba lagi, yuk!`, `It went to ${WORD[n]}. Try again!`);
    pesan(`Tepat! Mobil sampai di ${KATA[n]}!`, `Yes! Number ${WORD[n]}!`);
    [523, 659, 784].forEach((f, i) => nada(f, .3, i * .13));
    butir.length = 0;
    for (let i = 0; i < 90; i++) butir.push({ p: V(x, 1.2, 0), v: V(Math.cos(i * 2.4) * (1 + i % 5 * .5), 3.5 + i % 7 * .5, Math.sin(i * 2.4) * (1 + i % 5 * .5)), a: i, s: 4 + i % 5 });
    konfeti.visible = !tenang;
  }

  const isi = (id, daftar, aksi) => {
    $(id).innerHTML = daftar.map(([v, label, dalam]) => `<button data-v="${v}" aria-label="${label}">${dalam}</button>`).join('');
    $(id).onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) aksi(b.dataset.v); };
  };
  isi('angka', KATA.slice(1).map((k, i) => [i + 1, 'Tebak ' + k, i + 1]), v => tebak(+v));
  isi('tinggi', [1, 2, 3].map(h => [h, 'Papan tinggi ' + KATA[h], `<svg width="44" height="44" viewBox="0 0 48 48"><path d="M4 44V${44 - h * 13}Q18 44 44 44Z" fill="#16b8a6" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></svg>`]),
    v => { keAwal(); tinggi = +v; tebakan = 0; segarkan(); nada(300 + v * 100); pesan(...AJAK); });
  isi('alas', Object.entries(JALAN).map(([id, j]) => [id, j[0].slice(j[0].indexOf(' ') + 1), j[0]]), v => { keAwal(); alas = v; tebakan = 0; segarkan(); nada(400); pesan(...AJAK); });
  $('jalan').onclick = luncurkan;
  const tandaSuara = () => { $('suara').textContent = suaraNyala() ? '🔊' : '🔇'; $('suara').setAttribute('aria-pressed', suaraNyala()); };
  $('suara').onclick = () => { ubahSuara(); tandaSuara(); }; tandaSuara();
  // Bendera di lintasan juga bisa diketuk.
  const sinar = new THREE.Raycaster();
  kanvas.onclick = e => {
    const r = kanvas.getBoundingClientRect();
    sinar.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kamera);
    const kena = sinar.intersectObjects(bendera.map(b => b.g))[0];
    if (kena) tebak(kena.object.userData.n);
  };

  segarkan(); tampil(AJAK[modus() === 'en' ? 1 : 0], modus() === 'dua' ? AJAK[1] : '');
  $('kabar3d').hidden = true; $('alat3d').hidden = false;
  const timer = new THREE.Timer(); timer.connect(document);
  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.max(timer.getDelta(), 0);
    jagaKualitas(dt); langkah(Math.min(dt, .05)); renderer.render(scene, kamera);
  });
  window.luncur3d = { langkah, renderer, scene, kamera, keadaan: () => [keadaan, x, tinggi, alas] }; // untuk pemeriksaan di konsol
}

try { mulai(); } catch (e) {
  console.error(e);
  $('kabar3d').innerHTML = 'Perangkat ini belum bisa menampilkan 3D.<br>Coba perangkat atau browser lain, ya!';
}

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buatStudio } from './studio3d.js';
import { MOBIL3D, mobilDipilih, catDipilih, pilihMobil, pilihCat, buatMobil, buang } from './mobil3d.js';
import { ubahSuara, suaraNyala, buatMesin, letupan, hembus } from './suara3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { pasangKuasa } from './kuasa3d.js';
import { modus, gantiModus, sebut, label, LABEL } from './bahasa3d.js';

const EN = { hijau: 'green', merah: 'red', jingga: 'orange', kuning: 'yellow', biru: 'blue', ungu: 'purple', cokelat: 'brown', bata: 'brick red', lumut: 'moss green', madu: 'honey yellow', abu: 'gray', anggur: 'wine red', toska: 'teal', nila: 'indigo', 'merah muda': 'pink', pasir: 'sand', putih: 'white' };

const $ = id => document.getElementById(id);
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mulai() {
  const kanvas = $('kanvas');
  const { renderer, scene, jagaKualitas } = buatStudio(kanvas, { luas: 4.4 });

  // Panggung putar dan lantai.
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .22 }));
  lantai.position.y = -.2; lantai.receiveShadow = true; scene.add(lantai);
  const tepi = [[0, -.2], [2.72, -.2], [2.78, -.18], [2.8, -.14], [2.8, -.06], [2.78, -.02], [2.72, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  const panggung = new THREE.Mesh(new THREE.LatheGeometry(tepi, 128), new THREE.MeshStandardMaterial({ color: 0xc99a62, roughness: .6 }));
  panggung.receiveShadow = panggung.castShadow = true; scene.add(panggung);
  const garis = new THREE.Mesh(new THREE.RingGeometry(2.5, 2.58, 128).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0d8a7b, roughness: .5 }));
  garis.position.y = .002; garis.receiveShadow = true; scene.add(garis);

  // Bayangan lembut tepat di bawah mobil, supaya mobil terasa menapak.
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d'); g.scale(1, .5);
  const r = g.createRadialGradient(128, 128, 40, 128, 128, 128);
  r.addColorStop(0, 'rgba(30,14,0,.62)'); r.addColorStop(.6, 'rgba(30,14,0,.36)'); r.addColorStop(1, 'rgba(30,14,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const teduh = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  teduh.position.y = .006; scene.add(teduh);

  let kini = buatMobil(), info = MOBIL3D[mobilDipilih()], nos = pasangNos(kini), sakti = pasangKuasa(mobilDipilih(), kini, scene, { tenang }), sisaLetup = 0, bunyi = 0;
  const mesin = buatMesin();
  scene.add(kini.mobil);

  const kamera = new THREE.PerspectiveCamera(32, 1, .1, 60);
  const efek = buatEfek(scene, kamera, renderer, tenang), kendali = new OrbitControls(kamera, kanvas);
  kendali.target.set(0, info.target, 0); kendali.enableDamping = true; kendali.enablePan = false;
  kendali.minPolarAngle = .5; kendali.maxPolarAngle = 1.52; kendali.autoRotate = !tenang; kendali.autoRotateSpeed = 1.3;
  kamera.position.set(4.6, 2.5, 6.2);
  let jeda;
  kendali.addEventListener('start', () => { kendali.autoRotate = false; clearTimeout(jeda); });
  kendali.addEventListener('end', () => { if (!tenang) jeda = setTimeout(() => { kendali.autoRotate = true; }, 5000); });

  function ukuran() {
    const w = kanvas.clientWidth, h = kanvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h; kamera.updateProjectionMatrix();
    // Mundurkan kamera di layar sempit supaya mobil tetap utuh.
    const jarak = Math.max(info.jarak, info.jarak * 1.32 / kamera.aspect);
    kendali.minDistance = jarak * .6; kendali.maxDistance = jarak * 1.25;
    kamera.position.sub(kendali.target).setLength(jarak).add(kendali.target);
  }
  new ResizeObserver(ukuran).observe(kanvas); kanvas.addEventListener('kualitas', ukuran); ukuran();

  // Ngebut: roda berputar kencang lalu melambat, bodi bergetar halus.
  let laju = 0, gas = 0, waktu = 0;
  const timer = new THREE.Timer(); timer.connect(document);
  renderer.setAnimationLoop(() => {
    timer.update(); jagaKualitas(timer.getDelta()); langkah(Math.min(Math.max(timer.getDelta(), 0), .05));
  });
  const TEMPAT = { x: 0, z: 0, v: 0, skala: 1, tanah: () => 0 };
  function langkah(dt) {
    waktu += dt; const tadi = gas; gas = Math.max(0, gas - dt);
    if (tadi && !gas) sisaLetup = .5;
    if (sisaLetup > 0) { const s = sisaLetup; sisaLetup -= dt; for (const w of [.42, .2]) if (s > w && sisaLetup <= w) { nos.letup(); letupan(); } }
    if (gas > 0 || laju > .5) { mesin.atur(laju / 26, gas > 0 && gas < 2.2 ? 1 : 0); bunyi = 1; } else if (bunyi) { mesin.diam(); bunyi = 0; }
    const dulu = laju;
    laju += ((gas > 0 ? 26 : 0) - laju) * (1 - Math.exp(-dt * (gas > 0 ? 2.2 : 1.3)));
    if (laju < .02) laju = 0;
    kini.roda.forEach(r => { r.rotation.z -= r.userData.arah * laju * dt; });
    nos.maju(dt, waktu, gas > 0 && gas < 2.2 ? 1 : 0, efek, 1, tenang); sakti.maju(dt, waktu, nos.nilai(), TEMPAT, efek); efek.maju(dt, () => .02);
    kini.gerak?.(dt, tenang ? 0 : laju, waktu, nos.nilai());
    if (!tenang) {
      const tarikan = dt ? (laju - dulu) / dt : 0, k = 1 - Math.exp(-dt * 8);
      kini.badan.rotation.z += (THREE.MathUtils.clamp(tarikan * .0011, -.03, kini.sumbu > 1.2 && gas > 0 ? .075 : .045) - kini.badan.rotation.z) * k;
      if (!kini.gerak) kini.badan.position.y = Math.sin(waktu * 34) * .0035 * laju / 26;
    }
    kendali.update(dt);
    renderer.render(scene, kamera);
  }

  function tampilkan() {
    $('judul').textContent = info.nama; $('ngebut').innerHTML = `${sakti.info.ikon} ${label(...sakti.info.nama)}`;
    $('trek').hidden = mobilDipilih() === 'durian'; $('ajar').hidden = !info.ajar; $('ajar').textContent = (info.ajar || '').replace(' ', '\n'); $('ajar').href = 'main3d.html?main=' + mobilDipilih();
    $('pilihan3d').innerHTML = Object.entries(MOBIL3D).map(([id, m]) => `<button data-id="${id}" aria-label="${m.nama}" aria-pressed="${id === mobilDipilih()}">${m.ikon}</button>`).join('');
    $('warna').innerHTML = info.cat.map(([n, c], i) => `<button data-i="${i}" aria-label="Cat ${n}" aria-pressed="${i === catDipilih()}" style="background:${c}">${i === catDipilih() ? '✓' : ''}</button>`).join('');
  }
  $('pilihan3d').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.dataset.id === mobilDipilih()) return;
    pilihMobil(b.dataset.id); sakti.lepas(); buang(kini.mobil);
    kini = buatMobil(); info = MOBIL3D[mobilDipilih()]; laju = gas = 0;
    scene.add(kini.mobil); nos = pasangNos(kini); sakti = pasangKuasa(mobilDipilih(), kini, scene, { tenang }); kendali.target.y = info.target; ukuran(); tampilkan();
    kini.hentak?.(-2.4); sebut(...info.sebut);
  };
  $('warna').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    pilihCat(b.dataset.i); kini.ubahWarna(info.cat[b.dataset.i][1]); tampilkan();
    const n = info.cat[b.dataset.i][0]; sebut(n, EN[n]);
  };
  $('ngebut').onclick = () => { if (gas < 1) sebut(...sakti.info.nama); gas = 2.6; sisaLetup = 0; hembus(5200, .4, .08, 2400, 'highpass'); if (!tenang) for (let i = 0; i < 14; i++) { const { p, a } = nos.ujung(i); efek.asap(p, a.clone().multiplyScalar(3 + i % 3).add(new THREE.Vector3(0, .6, (i % 5 - 2) * .4)), .5, 0xffffff, .7, .5); } kini.hentak?.(1.6); };
  const tandaSuara = () => { $('suara').textContent = suaraNyala() ? '🔊' : '🔇'; $('suara').setAttribute('aria-pressed', suaraNyala()); };
  $('suara').onclick = () => { ubahSuara(); tandaSuara(); }; tandaSuara();
  const tandaBahasa = () => { $('bahasa').textContent = '🗣️ ' + LABEL[modus()]; $('bahasa').setAttribute('aria-label', 'Bahasa: ' + LABEL[modus()]); };
  $('bahasa').onclick = () => { gantiModus(); tandaBahasa(); tampilkan(); sebut('Halo!', 'Hello!'); }; tandaBahasa();
  tampilkan();
  window.garasi3d = { scene, kamera, kendali, renderer, langkah, mobil: () => kini }; // untuk pemeriksaan di konsol
  $('kabar3d').hidden = true; $('alat3d').hidden = false;
}

try { mulai(); } catch (e) {
  console.error(e);
  $('kabar3d').textContent = 'Perangkat ini belum bisa menampilkan 3D. Coba perangkat atau browser lain, ya!';
}

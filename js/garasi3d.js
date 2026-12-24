import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buatDurian } from './durian3d.js';

const $ = id => document.getElementById(id);
const CAT = [['hijau', '#3fa535'], ['merah', '#d9202e'], ['jingga', '#f26a12'], ['kuning', '#f2b50c'], ['biru', '#1a78d6'], ['ungu', '#7446d8']];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mulai() {
  const kanvas = $('kanvas');
  const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const studio = new RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio, .03).texture;
  scene.environmentIntensity = .55;
  studio.dispose(); pmrem.dispose();

  const matahari = new THREE.DirectionalLight(0xfff3df, 3.4);
  matahari.position.set(4, 7, 4.5); matahari.castShadow = true;
  matahari.shadow.mapSize.set(2048, 2048); matahari.shadow.bias = -.0004; matahari.shadow.normalBias = .02; matahari.shadow.radius = 5;
  Object.assign(matahari.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 18 });
  scene.add(matahari, new THREE.HemisphereLight(0xdff2ff, 0xe0b98a, .25));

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

  const durian = buatDurian(CAT[0][1]);
  scene.add(durian.mobil);

  const kamera = new THREE.PerspectiveCamera(32, 1, .1, 60);
  const kendali = new OrbitControls(kamera, kanvas);
  kendali.target.set(0, .72, 0); kendali.enableDamping = true; kendali.enablePan = false;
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
    const jarak = Math.max(8.2, 10.8 / kamera.aspect);
    kendali.minDistance = jarak * .6; kendali.maxDistance = jarak * 1.25;
    kamera.position.sub(kendali.target).setLength(jarak).add(kendali.target);
  }
  new ResizeObserver(ukuran).observe(kanvas); ukuran();

  // Ngebut: roda berputar kencang lalu melambat, bodi bergetar halus.
  let laju = 0, gas = 0, waktu = 0;
  const timer = new THREE.Timer(); timer.connect(document);
  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(Math.max(timer.getDelta(), 0), .05);
    waktu += dt; gas = Math.max(0, gas - dt);
    const dulu = laju;
    laju += ((gas > 0 ? 26 : 0) - laju) * (1 - Math.exp(-dt * (gas > 0 ? 2.2 : 1.3)));
    if (laju < .02) laju = 0;
    durian.roda.forEach(r => { r.rotation.z -= r.userData.arah * laju * dt; });
    if (!tenang) {
      const tarikan = dt ? (laju - dulu) / dt : 0, k = 1 - Math.exp(-dt * 8);
      durian.badan.rotation.z += (THREE.MathUtils.clamp(tarikan * .0011, -.03, .045) - durian.badan.rotation.z) * k;
      durian.badan.position.y = Math.sin(waktu * 34) * .0035 * laju / 26;
    }
    kendali.update(dt);
    renderer.render(scene, kamera);
  });

  $('warna').innerHTML = CAT.map(([n, c], i) => `<button data-i="${i}" aria-label="Cat ${n}" aria-pressed="${!i}" style="background:${c}">${i ? '' : '✓'}</button>`).join('');
  $('warna').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    durian.ubahWarna(CAT[b.dataset.i][1]);
    $('warna').querySelectorAll('button').forEach(x => { x.setAttribute('aria-pressed', x === b); x.textContent = x === b ? '✓' : ''; });
  };
  $('ngebut').onclick = () => { gas = 2.5; };
  window.garasi3d = { scene, kamera, kendali, renderer, durian }; // untuk pemeriksaan di konsol
  $('kabar3d').hidden = true; $('alat3d').hidden = false;
}

try { mulai(); } catch (e) {
  console.error(e);
  $('kabar3d').textContent = 'Perangkat ini belum bisa menampilkan 3D. Mainkan versi biasa, ya!';
}

// Bagian bersama halaman 3D: renderer, cahaya, pilihan cat, dan kualitas otomatis.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const CAT = [['hijau', '#3fa535'], ['merah', '#d9202e'], ['jingga', '#f26a12'], ['kuning', '#f2b50c'], ['biru', '#1a78d6'], ['ungu', '#7446d8']];
export function buatStudio(kanvas, { luas = 3.6, bayangan = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene(), ruang = new RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(ruang, .03).texture;
  scene.environmentIntensity = .55;
  ruang.dispose(); pmrem.dispose();

  const matahari = new THREE.DirectionalLight(0xfff3df, 3.4);
  matahari.position.set(4, 7, 4.5); matahari.castShadow = true;
  matahari.shadow.mapSize.set(bayangan, bayangan);
  matahari.shadow.bias = -.0004; matahari.shadow.normalBias = .02; matahari.shadow.radius = 5;
  Object.assign(matahari.shadow.camera, { left: -luas, right: luas, top: luas, bottom: -luas, near: 1, far: 24 });
  scene.add(matahari, matahari.target, new THREE.HemisphereLight(0xdff2ff, 0xe0b98a, .25));

  // Bila perangkat terasa berat: turunkan ketajaman sedikit, lalu lebih banyak, dan terakhir matikan bayangan.
  let lama = 0, hitung = 0, tahap = 0;
  function jagaKualitas(dt) {
    if (tahap > 2 || dt <= 0 || dt > .25) return;
    lama += dt; hitung++;
    if (lama < 2) return;
    const fps = hitung / lama; lama = hitung = 0;
    if (tahap === 0 && fps < 46) { tahap = 1; if (renderer.getPixelRatio() > 1.3) { renderer.setPixelRatio(1.3); kanvas.dispatchEvent(new Event('ketajaman')); } }
    else if (tahap === 1 && fps < 28) { tahap = 2; renderer.setPixelRatio(Math.min(1, renderer.getPixelRatio())); kanvas.dispatchEvent(new Event('ketajaman')); }
    else if (tahap === 2 && fps < 26) { tahap = 3; matahari.castShadow = false; kanvas.dispatchEvent(new Event('kualitas')); }
  }
  return { renderer, scene, matahari, jagaKualitas };
}

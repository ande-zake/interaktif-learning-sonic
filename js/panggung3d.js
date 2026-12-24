// Perlengkapan panggung bersama untuk reli dan sirkuit: gambar di kanvas, papan soal, dan bintang.
import * as THREE from 'three';
import { S, tenang } from './arena3d.js';

const { PI, sin, cos, max } = Math;
export const tekstur = (w, h, isi) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const ulang = o => { g.clearRect(0, 0, w, h); isi(g, w, h, o); t.needsUpdate = true; }; ulang({}); return { t, ulang }; };
export function bentukBintang() {
  const gb = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .17 : .36, a = PI / 2 + i * PI / 5; gb[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } gb.closePath();
  return new THREE.ExtrudeGeometry(gb, { depth: .08, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 }).translate(0, 0, -.04);
}
// Papan soal di dalam kelompok `g`. isi(f) menerima fungsi gambar dari bank soal.
export function buatPapan(taruh, g, kayu = S(0x8a5a34, .8), bingkaiMat = S(0x0d8f80, .4)) {
  let isi = null;
  const c = tekstur(1024, 512, (k, W, H, o) => { k.fillStyle = '#fffaf0'; k.fillRect(0, 0, W, H); if (isi) { k.save(); isi(k, W, H, o); k.restore(); } });
  const bentuk = new THREE.Shape(), a = 2.9, b = 1.52, r = .25; bentuk.moveTo(-a + r, -b); bentuk.lineTo(a - r, -b); bentuk.quadraticCurveTo(a, -b, a, -b + r); bentuk.lineTo(a, b - r); bentuk.quadraticCurveTo(a, b, a - r, b); bentuk.lineTo(-a + r, b); bentuk.quadraticCurveTo(-a, b, -a, b - r); bentuk.lineTo(-a, -b + r); bentuk.quadraticCurveTo(-a, -b, -a + r, -b);
  const papan = new THREE.Group(); papan.position.y = 3.25; g.add(papan);
  taruh(new THREE.ExtrudeGeometry(bentuk, { depth: .1, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4 }).translate(0, 0, -.14), bingkaiMat, true, papan);
  const muka = taruh(new THREE.PlaneGeometry(5.5, 2.75), new THREE.MeshStandardMaterial({ map: c.t, roughness: .7 }), false, papan); muka.position.z = .035; muka.receiveShadow = false;
  for (const s of [-2.1, 2.1]) taruh(new THREE.CylinderGeometry(.1, .13, 2.6, 16).translate(s, 1, -.15), kayu, true, g);
  let denyut = 0, bantu = false;
  return { g, isi(f) { isi = f; bantu = false; c.ulang({}); }, bantu() { bantu = true; c.ulang({ bantu }); }, nyala(i) { c.ulang({ nyala: i, bantu }); }, lengkap() { c.ulang({ terisi: true }); }, denyut() { denyut = 1; }, maju(dt) { denyut = max(0, denyut - dt * 2.2); const k = 1 + (tenang ? 0 : sin(denyut * PI) * .06); papan.scale.set(k, k, k); } };
}

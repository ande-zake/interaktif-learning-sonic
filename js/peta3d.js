// Peta Indonesia: pilih kota, truk melompat ke sana, lalu main. Garis pantai disederhanakan untuk anak.
import * as THREE from 'three';
import { $, V, S, tenang, buatArena } from './arena3d.js';
import { KOTA, punyaStempel, banyakStempel, kotaDipilih, simpanCatatan } from './kota3d.js';
import { buatIkon } from './ikon3d.js';
import { buatMobil } from './mobil3d.js';
import { buatEfek, pasangNos } from './efek3d.js';
import { teksturButir } from './medan3d.js';
import { nada, hembus, letupan } from './suara3d.js';
import { label } from './bahasa3d.js';
import { buatMusik } from './musik3d.js';

const K = 1.6, { sin, cos, max, min, exp, PI, hypot } = Math, tempat = (b, l) => [(b - 118) * K, -(l + 2.5) * K], DARAT = .42;
// Garis pantai: bujur, lintang.
const PULAU = {
  sumatra: [95.3, 5.6, 96.3, 5.25, 97.5, 5.2, 98.3, 4.2, 98.75, 3.8, 99.9, 3, 100.4, 2.3, 101.3, 1.9, 102.2, 1.2, 103, .6, 103.7, -.2, 103.5, -1, 104.4, -1.05, 104.6, -1.9, 104.95, -2.35, 105.6, -2.5, 106.05, -3, 105.85, -4, 105.85, -5.6, 105.3, -5.5, 104.6, -5.85, 103.7, -4.9, 102.3, -3.9, 101.5, -3, 100.9, -2, 100.4, -1, 99.8, 0, 99.1, .3, 98.8, 1.6, 97.9, 2.2, 97.3, 3.1, 96.4, 3.8, 95.5, 4.7],
  jawa: [105.2, -6.8, 105.9, -5.95, 106.8, -6.05, 107.4, -5.95, 108.3, -6.3, 108.7, -6.85, 109.5, -6.85, 110.4, -6.9, 110.9, -6.4, 111.5, -6.65, 112.6, -6.9, 112.8, -7.5, 113.5, -7.7, 114.4, -7.75, 114.4, -8.7, 113.3, -8.35, 112, -8.35, 110.9, -8.2, 110, -7.95, 108.8, -7.75, 107.8, -7.75, 106.5, -7.4],
  madura: [112.75, -7.1, 113.2, -6.88, 114.1, -6.95, 113.6, -7.22],
  kalimantan: [109.6, 2, 109.7, 1.5, 110.5, .9, 111.8, 1.05, 112.5, 1.55, 113.7, 1.3, 114.6, 1.5, 115, 2.5, 115.6, 3.3, 115.8, 4.2, 117.6, 4.15, 117.6, 3.4, 118.1, 2.2, 118.95, 1, 118, .8, 117.5, .1, 117.5, -.8, 116.6, -1.5, 116.3, -2.4, 116.3, -3.4, 115.2, -4, 114.6, -4.15, 114.5, -3.5, 113.6, -3.4, 113, -3.1, 112, -3.4, 111.7, -3.2, 110.2, -2.9, 110, -1.5, 109.3, -.6, 109, .4, 109.05, 1.4],
  sulawesi: [125.2, 1.55, 124.3, .4, 123, .45, 121.5, .45, 120.4, .4, 120.15, -.1, 120.15, -.9, 120.8, -1.35, 121.6, -.85, 123.3, -.8, 123.2, -1.15, 122, -1.75, 121.5, -2.05, 122.3, -3.2, 122.6, -4, 122.75, -4.5, 121.9, -4.85, 121.5, -4.5, 121.6, -4.05, 120.9, -3.5, 121, -2.7, 120.35, -2.95, 120.4, -3.8, 120.45, -5.6, 119.5, -5.6, 119.4, -4.5, 119.6, -3.5, 118.9, -3.5, 118.8, -2.7, 119.3, -1.9, 119.65, -.7, 119.75, .2, 120.1, .9, 120.9, 1.35, 122.5, 1.1, 123.9, 1, 124.6, 1.3],
  papua: [131, -.85, 132.4, -.35, 133.9, -.75, 134.2, -2, 134.5, -2.9, 135.1, -3.35, 136.4, -2.3, 137.8, -1.5, 139.5, -2.2, 141, -2.6, 141, -9.1, 139.9, -8.1, 138.9, -8.35, 137.7, -8.4, 138.6, -7.2, 138.1, -5.6, 136, -4.5, 134.6, -4, 133, -4.1, 132.8, -3.3, 132.1, -2.95, 133.2, -2.55, 133.8, -2.35, 132.4, -2.2, 131.9, -1.6, 131.1, -1.3],
  bali: [114.45, -8.15, 115.2, -8.05, 115.7, -8.4, 115.2, -8.85, 114.6, -8.42], lombok: [115.85, -8.75, 116.1, -8.35, 116.5, -8.25, 116.7, -8.6, 116.4, -8.9], sumbawa: [116.85, -8.5, 117.4, -8.4, 118, -8.2, 118.7, -8.25, 119.1, -8.6, 118.4, -8.85, 117.5, -9, 116.85, -9],
  flores: [119.8, -8.45, 120.6, -8.2, 122, -8.5, 122.9, -8.1, 122.9, -8.5, 121.7, -8.9, 120.6, -8.9, 119.85, -8.85], sumba: [119, -9.5, 119.9, -9.3, 120.8, -10, 120.4, -10.3, 119.7, -9.8], timor: [123.5, -10.35, 123.7, -9.6, 124.9, -8.95, 125.1, -9.4, 124.4, -10.15],
  halmahera: [127.9, 2.1, 128.05, 1.2, 128.7, 1.5, 128.7, 1, 128.2, .7, 128.7, .3, 128.25, 0, 128.3, -.8, 127.7, -.2, 127.6, .9, 127.5, 1.6], seram: [127.95, -3.15, 129, -2.85, 130.4, -3, 130.8, -3.7, 129.5, -3.45, 128.6, -3.4], buru: [126.1, -3.3, 126.9, -3.1, 127.2, -3.5, 126.6, -3.8], bangka: [105.2, -1.9, 105.8, -1.55, 106.2, -2.4, 106.8, -3, 106.1, -2.9]
};
const KECIL = [[128.2, -3.78, .36, .2], [107.9, -2.85, .4, .35], [97.6, 1.1, .3, .5], [98.95, -1.5, .3, .5], [100.2, -2.9, .22, .35], [122.95, -5.1, .3, .55], [134.5, -6.2, .4, .75], [131.4, -7.5, .35, .55], [136, -.95, .45, .25], [136.4, -1.8, .7, .16], [130.9, -.35, .4, .25], [127.7, -1.7, .4, .22], [126, -1.85, .7, .2], [123.2, -1.6, .35, .2], [104.5, 1, .3, .25], [108.2, 3.9, .3, .35], [124.7, -8.25, .5, .15], [126.5, -7.75, .5, .12]];
// Negara tetangga digambar pucat supaya anak tahu tempat itu bukan Indonesia.
const TETANGGA = [[109.6, 2, 111.3, 2.35, 111.4, 2.9, 113, 3.2, 114, 4.6, 115.1, 5, 116.1, 6.2, 116.8, 7, 117.7, 6.4, 118.1, 5.8, 119.2, 5.2, 118.3, 4.5, 117.6, 4.15, 115.8, 4.2, 115.6, 3.3, 115, 2.5, 114.6, 1.5, 113.7, 1.3, 112.5, 1.55, 111.8, 1.05, 110.5, .9, 109.7, 1.5], [141, -2.6, 142.5, -3.2, 144.5, -3.85, 145.8, -5.2, 147.8, -6.1, 147, -6.8, 148.5, -8.6, 150.5, -10.5, 147.2, -9.5, 145, -7.7, 143.5, -8.5, 142.5, -9.3, 141, -9.1], [100.1, 6.5, 102.1, 6.2, 103.4, 4.8, 103.5, 2.7, 104.2, 1.4, 103.4, 1.4, 101.3, 2.9, 100.6, 4.2], [124.9, -8.95, 126.6, -8.5, 127.3, -8.4, 126.5, -8.95, 125.1, -9.4]];

export function mulai() {
  const arena = buatArena({ polos: true, musik: true, luas: 11, warna: { kabut: 0xbfe9f7 } }), { scene, taruh, lihat, pesan } = arena, efek = buatEfek(scene, arena.kamera, arena.renderer, tenang); arena.kamera.far = 420; arena.kamera.updateProjectionMatrix();
  const titik = d => { const a = []; for (let i = 0; i < d.length; i += 2) { const [x, z] = tempat(d[i], d[i + 1]); a.push(new THREE.Vector2(x, -z)); } return a; };
  // Laut dengan alur ombak lembut, dangkal di dekat pantai.
  const waktu = { value: 0 }, laut = new THREE.MeshStandardMaterial({ color: 0x2f9fd0, roughness: .5 }); laut.onBeforeCompile = s => { s.uniforms.waktu = waktu; s.vertexShader = 'varying vec2 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position.xz;'); s.fragmentShader = 'uniform float waktu;varying vec2 vL;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 q=vL+vec2(sin(vL.y*.7+waktu*.3),cos(vL.x*.6-waktu*.25))*.6;float o=sin(q.x*1.7+sin(q.y*2.1+waktu*.5))*sin(q.y*2.3+sin(q.x*1.3-waktu*.4));float w=fwidth(o)*1.5;diffuseColor.rgb*=.94+.07*sin(vL.x*.21)*cos(vL.y*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.88,.96),smoothstep(.975-w,.985+w,o)*.4*smoothstep(.25,.6,sin(vL.x*.33+1.)*sin(vL.y*.41)+.35));'); };
  taruh(new THREE.PlaneGeometry(260, 160).rotateX(-PI / 2), laut, false);
  const dangkal = new THREE.MeshStandardMaterial({ color: 0x7fd9df, roughness: .5 }), pasir = S(0xecd6a0, .9), petak = teksturButir().clone(); petak.repeat.set(.4, .4); petak.needsUpdate = true; const hijau = new THREE.MeshStandardMaterial({ color: 0x74bf57, roughness: .9, map: petak }), pucat = new THREE.MeshStandardMaterial({ color: 0xd9d6c4, roughness: .95 });
  function pulau(p, atas, sisi, tepi = .09) {
    const garis = new THREE.SplineCurve([...p, p[0]]).getPoints(p.length * 6).slice(0, -1), b = new THREE.Shape(garis);
    const ex = (depth, bevelSize, bevelThickness) => new THREE.ExtrudeGeometry(b, { depth, bevelEnabled: true, bevelSize, bevelThickness, bevelSegments: 4, curveSegments: 1 }).rotateX(-PI / 2);
    taruh(ex(.02, .34, .015).translate(0, .012, 0), dangkal, false); const m = taruh(ex(DARAT - .2, tepi, .1).translate(0, .1, 0), [atas, sisi]); m.receiveShadow = true;
  }
  for (const d of TETANGGA) pulau(titik(d), pucat, pucat, .04); for (const d of Object.values(PULAU)) pulau(titik(d), hijau, pasir);
  for (const [b, l, u, w] of KECIL) pulau(Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4, [x, z] = tempat(b + cos(a) * u * (1 + i % 2 * .12), l + sin(a) * w); return new THREE.Vector2(x, -z); }), hijau, pasir);
  // Garis khatulistiwa putus-putus.
  const zK = tempat(0, 0)[1], garisK = new THREE.InstancedMesh(new THREE.BoxGeometry(.55, .02, .07), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }), 100), alat = new THREE.Object3D(); for (let i = 0; i < 100; i++) { alat.position.set(-48 + i * .98, .045, zK); alat.updateMatrix(); garisK.setMatrixAt(i, alat.matrix); } scene.add(garisK);
  // Pohon kecil di pulau, menjauh dari kota.
  const didalam = (x, y, g) => { let d = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i].y > y !== g[j].y > y && x < (g[j].x - g[i].x) * (y - g[i].y) / (g[j].y - g[i].y) + g[i].x) d = !d; return d; };
  const kota = Object.values(KOTA).map(k => { const [x, z] = tempat(...k.letak); return { ...k, x, z }; }), letak = [], darat = Object.values(PULAU).map(titik);
  for (let i = 0; i < 6000 && letak.length < 330; i++) { const h = n => { const s = sin(i * 12.99 + n * 78.23) * 43758.55; return s - Math.floor(s); }, x = -37 + h(1) * 75, z = -14 + h(2) * 27; if (kota.some(k => hypot(k.x - x, k.z - z) < 1.75)) continue; const y = -z, g = darat.find(g => didalam(x, y, g)); if (g && [[.35, 0], [-.35, 0], [0, .35], [0, -.35]].every(([a, b]) => didalam(x + a, y + b, g))) letak.push([x, z, .7 + h(3) * .6]); }
  const daun = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.2, 1).scale(1, 1.15, 1).translate(0, .34, 0), new THREE.MeshStandardMaterial({ color: 0x3f9a45, roughness: .8 }), letak.length), warna = new THREE.Color(); letak.forEach(([x, z, s], i) => { alat.position.set(x, DARAT - .04, z); alat.scale.setScalar(s); alat.updateMatrix(); daun.setMatrixAt(i, alat.matrix); daun.setColorAt(i, warna.setHSL(0, 0, .8 + s * .25)); }); daun.castShadow = daun.receiveShadow = true; scene.add(daun); alat.scale.setScalar(1);

  /* kota */
  function papanNama(k) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), F = '800 60px ui-rounded,"Nunito","Trebuchet MS",sans-serif', cap = punyaStempel(k.id); g.font = F; const l = Math.ceil(g.measureText(k.nama).width) + 60 + (cap ? 66 : 0); c.width = l; c.height = 100; g.font = F; g.fillStyle = cap ? '#d8f5e6' : '#fffaf0'; g.strokeStyle = '#2b2350'; g.lineWidth = 8; g.beginPath(); g.roundRect(5, 5, l - 10, 90, 42); g.fill(); g.stroke(); g.fillStyle = '#2b2350'; g.textBaseline = 'middle'; g.fillText(k.nama, 30, 53); if (cap) g.fillText('⭐', l - 90, 53);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, fog: false, toneMapped: false })); s.userData.l = l / 100; s.renderOrder = 5; return s;
  }
  const sentuh = [], alas = new THREE.CylinderGeometry(.98, 1.04, .46, 40).translate(0, -.19, 0), kaca = new THREE.MeshBasicMaterial({ visible: false });
  kota.forEach((k, i) => {
    k.g = new THREE.Group(); k.g.position.set(k.x, DARAT, k.z); scene.add(k.g); k.i = i; k.alas = taruh(alas, S(punyaStempel(k.id) ? 0xf7c62f : 0xf4efe4, .6), true, k.g); k.alas.position.y = .02; k.ikon3 = buatIkon(k.id); k.ikon3.position.set(0, .05, -.12); k.g.add(k.ikon3);
    k.nama3 = papanNama(k); k.g.add(k.nama3); const s = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 6), kaca); s.position.y = .7; s.userData.k = k; k.g.add(s); sentuh.push(s); k.besar = .8;
  });
  const urut = [...kota].sort((a, b) => a.x - b.x);

  /* truk */
  const SK = .2, m = buatMobil(), truk = new THREE.Group(), nos = pasangNos(m); m.mobil.scale.setScalar(SK); truk.add(m.mobil); scene.add(truk);
  const musik = buatMusik(kotaDipilih(), .7); let bunyiMulai = false;
  // Peta bisa digeser dengan jari atau tetikus, dan didekatkan dengan cubitan atau roda. bebas: titik pandang selama digeser.
  let bebas = null;
  let kini = kota.find(k => k.id === kotaDipilih()), jalan = null, semua = false, arah = 0, jam = 0; const parkir = k => V(k.x + .1, DARAT + .06, k.z + .78); truk.position.copy(parkir(kini));
  const tombol = () => arena.tombol([['<b class="besar">◀</b>', 'Kota sebelumnya', () => geser(-1), 'panah'], [label(`▶ Main di ${kini.nama}!`, `Play in ${kini.nama}!`), '', main, 'utama kota'], ['<b class="besar">▶</b>', 'Kota berikutnya', () => geser(1), 'panah'], [semua || bebas ? '🔍' : '🗺️', semua || bebas ? 'Kembali ke truk' : 'Lihat semua kota', () => { semua = !semua && !bebas; bebas = null; tombol(); }, 'panah']]);
  const main = () => { simpanCatatan({ akhir: kini.id }); location.href = 'main3d.html?main=kota&kota=' + kini.id; };
  const geser = d => pergi(urut[(urut.indexOf(kini) + d + urut.length) % urut.length]);
  const cerita = () => pesan(`${kini.nama}, ${kini.id === 'labuanbajo' ? 'di Pulau Flores' : kini.id === 'denpasar' ? 'di Pulau Bali' : kini.id === 'ambon' ? 'di Kepulauan Maluku' : 'di Pulau ' + kini.pulau[0]}. ${kini.sapa[0]}`, `${kini.nama}, ${kini.pulau[1]}. ${kini.sapa[1]}`);
  function pergi(k) {
    const jauh = semua || bebas; bebas = null; if (k === kini && !jauh) return main(); if (k === kini) { semua = false; tombol(); return cerita(); }
    const a = truk.position.clone(), b = parkir(k), d = a.distanceTo(b); jalan = { a, b, t: 0, lama: tenang ? .01 : min(1.9, .7 + d * .05), tinggi: 1.2 + d * .13 }; kini = k; semua = false; musik.ganti(k.id); simpanCatatan({ akhir: k.id }); hembus(5200, .5, .08, 2400, 'highpass'); tombol(); cerita();
  }
  arena.ketuk(sentuh, o => pergi(o.userData.k));
  const kanvas = arena.renderer.domElement, jari = new Map(), sinar = new THREE.Raycaster(), bidang = new THREE.Plane(V(0, 1, 0), -DARAT), batas = THREE.MathUtils.clamp; let digeser = false, cubit = 0, luncur = { x: 0, z: 0 }; kanvas.style.touchAction = 'none'; kanvas.style.cursor = 'grab';
  // Mulai bebas dari yang sedang terlihat. Dari tampilan semua kota, peta mendekat ke tempat yang disentuh.
  const lepaskan = e => { if (bebas) return; if (semua) { const r = kanvas.getBoundingClientRect(), p = V(0, 0, 0); sinar.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), arena.kamera); sinar.ray.intersectPlane(bidang, p); bebas = { x: batas(p.x, -36, 37), z: batas(p.z, -12, 11), zum: 2 }; semua = false; } else bebas = { x: lihat.incar.x, z: lihat.incar.z, zum: 1 }; tombol(); };
  const zum = (k, e) => { lepaskan(e); bebas.zum = batas(bebas.zum * k, .75, 3.6); };
  kanvas.addEventListener('pointerdown', e => { if (e.button) return; jari.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); if (jari.size === 1) digeser = false; cubit = 0; luncur = { x: 0, z: 0 }; try { kanvas.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } });
  kanvas.addEventListener('pointermove', e => {
    const j = jari.get(e.pointerId); if (!j) return; const dx = e.clientX - j.x, dy = e.clientY - j.y; if (!digeser && jari.size === 1 && hypot(e.clientX - j.x0, e.clientY - j.y0) < 9) return;
    j.x = e.clientX; j.y = e.clientY; digeser = true; kanvas.style.cursor = 'grabbing'; lepaskan(e);
    if (jari.size > 1) { const [a, b] = [...jari.values()], l = hypot(a.x - b.x, a.y - b.y); if (cubit) zum(cubit / max(l, 1), e); cubit = l; }
    const satuan = 2 * arena.kamera.position.distanceTo(lihat.incar) * Math.tan(arena.kamera.fov * PI / 360) / kanvas.clientHeight / jari.size, miring = lihat.arah.y / lihat.arah.length(); geserPandang(-dx * satuan, -dy * satuan / miring); const kini = performance.now(), lama = max(8, kini - (luncur.t || kini - 16)) / 1000; luncur = { x: batas(-dx * satuan / lama, -26, 26) * .4 + luncur.x * .6, z: batas(-dy * satuan / miring / lama, -26, 26) * .4 + luncur.z * .6, t: kini };
  });
  function geserPandang(x, z) { bebas.x = batas(bebas.x + x, -36, 37); bebas.z = batas(bebas.z + z, -12, 11); }
  const angkat = e => { if (!jari.delete(e.pointerId)) return; cubit = 0; kanvas.style.cursor = 'grab'; if (performance.now() - (luncur.t || 0) > 90 || tenang) luncur = { x: 0, z: 0 }; }; kanvas.addEventListener('pointerup', angkat); kanvas.addEventListener('pointercancel', angkat);
  kanvas.addEventListener('click', e => { if (digeser) { e.stopImmediatePropagation(); digeser = false; } }, true);
  kanvas.addEventListener('wheel', e => { e.preventDefault(); zum(exp(batas(e.deltaY, -120, 120) * .0016), e); }, { passive: false });

  const langkah = arena.jalankan((dt, t) => {
    jam += dt; waktu.value = t; let laju = 0, api = 0;
    if (jalan) {
      const j = jalan; j.t = min(1, j.t + dt / j.lama); const u = j.t * j.t * (3 - 2 * j.t), dulu = truk.position.clone(); truk.position.lerpVectors(j.a, j.b, u); truk.position.y += sin(u * PI) * j.tinggi; const g = truk.position.clone().sub(dulu); laju = 20; api = j.t < .85 ? 1 : 0;
      arah = Math.atan2(-(j.b.z - j.a.z), j.b.x - j.a.x); truk.rotation.set(0, arah, 0); truk.rotateZ(Math.atan2(g.y, hypot(g.x, g.z)) * .7);
      if (j.t >= 1) { jalan = null; m.hentak(-3); arena.goncang(.35); letupan(); nada(523, .2); nada(784, .3, .12); for (let i = 0; i < 8; i++) efek.asap(truk.position.clone(), V(cos(i * .8) * 1.6, .5, sin(i * .8) * 1.6), .22, 0xf0e2c2, .7, .4); kini.loncat = 1; }
    } else { const s = Math.atan2(sin(-arah), cos(-arah)); arah += s * (1 - exp(-dt * 4)); truk.rotation.set(0, arah, 0); }
    m.roda.forEach(r => { r.rotation.z -= r.userData.arah * laju * dt; }); m.gerak?.(dt, laju, t, nos.nilai()); nos.maju(dt, t, api, efek, SK, tenang); efek.maju(dt, () => 0);
    const tegak = arena.kamera.aspect < 1;
    kota.forEach(k => { const p = k === kini; k.besar += ((p ? 1.12 : .8) - k.besar) * (1 - exp(-dt * 6)); k.loncat = max(0, (k.loncat || 0) - dt * 1.6); const l = 1 + (tenang ? 0 : sin(k.loncat * PI * 2) * k.loncat * .16); k.ikon3.scale.set(k.besar / l ** .5, k.besar * l, k.besar / l ** .5); const u = semua ? (tegak ? 1.5 : 1.15) : (p ? .62 : .42) * (bebas ? max(1, bebas.zum * .75) : 1); k.nama3.scale.set(k.nama3.userData.l * u, u, 1); k.nama3.position.set(0, k.besar * 1.8 + .35 + u * .3 + (p && !tenang ? sin(t * 2.4) * .05 : 0), 0); k.nama3.visible = !semua || !tegak || p; });
    { const d = arena.kamera.position.distanceTo(lihat.incar); scene.fog.near = max(60, d * 1.15); scene.fog.far = max(130, d * 1.9); }
    if (bunyiMulai) musik.maju(1); if (bebas && !jari.size && hypot(luncur.x, luncur.z) > .05) { const k = exp(-dt * 6); geserPandang(luncur.x * dt, luncur.z * dt); luncur.x *= k; luncur.z *= k; }
    if (bebas) { const b = bebas.zum; lihat.incar.set(bebas.x, .5, bebas.z); lihat.arah.set(0, .72 + min(.5, (b - 1) * .16), 1); lihat.lebar = (tegak ? 6.6 : 14) * b; lihat.tinggi = (tegak ? 8 : 7.6) * b; lihat.cepat = jari.size ? 18 : 6; } else if (semua) { lihat.incar.set(.6, 0, .3); lihat.arah.set(0, 1.25, .75); lihat.lebar = 85; lihat.tinggi = 30; lihat.cepat = 2.4; } else { lihat.incar.set(truk.position.x, .75 + max(0, truk.position.y - .5) * .5, truk.position.z - .7); lihat.arah.set(0, .72, 1); lihat.lebar = tegak ? 6.6 : 14; lihat.tinggi = tegak ? 8 : 7.6; lihat.cepat = 3.4; }
  }, () => { bunyiMulai = true; tombol(); const n = banyakStempel(); pesan(`Geser petanya, lalu pilih kota! ${n ? `Stempelmu ${n} dari ${kota.length}.` : ''}`.trim(), `Drag the map and pick a city! ${n ? `${n} of ${kota.length} stamps.` : ''}`.trim()); }, cerita);
  arena.loncatKamera(); window.arena3d = { langkah, ...arena, kota, pergi, geser, lihatSemua: v => { semua = v; tombol(); }, info: () => ({ kini: kini.id, jalan: !!jalan, semua, bebas: bebas && { ...bebas } }) };
}

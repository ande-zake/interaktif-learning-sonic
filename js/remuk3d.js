// Benda yang bisa dihancurkan di stadion: kotak, mobil tua, kerucut, ban, dan tong. Kotak, ban, tong, dan kerucut adalah benda kaku
// yang terguling, bertumpuk, dan terdorong truk. Mobil tua penyok di bawah roda (rongsok3d.js).
// Semua memakai kolam InstancedMesh tetap, jadi jumlah gambar per bingkai tidak bertambah saat banyak yang pecah.
import * as THREE from 'three';
import { S, V } from './arena3d.js';
import { GRAV } from './berat3d.js';
import { geoRongsok, bahanRongsok, tinggiRemuk, BAGIAN } from './rongsok3d.js';

const { PI, sin, cos, abs, min, max, random, hypot, exp, sqrt } = Math;
const DIAM = 0, GERAK = 1, HILANG = 2, TURUN = 3, SERPIH = 380;
export const SLOT = 9; // slot 0 = kayu, 1-8 = kotak bergambar untuk misi

// Satukan beberapa bentuk menjadi satu, masing-masing dengan warna sendiri.
function satukan(daftar) {
  const P = [], N = [], C = [], I = [], c = new THREE.Color();
  for (const [g, w] of daftar) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal, k = g.attributes.warna; c.set(w || '#fff'); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (k) C.push(k.getX(i), k.getY(i), k.getZ(i)); else C.push(c.r, c.g, c.b); } if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const putar = (t, n = 18) => new THREE.LatheGeometry(t.map(([r, y]) => new THREE.Vector2(r, y)), n);
// Semua bentuk berpusat di tengahnya. h: setengah tinggi, r: jari-jari datar.
const BENTUK = {
  mobil: { h: .42, r: .8, isi: 22, geo: () => geoRongsok(satukan) },
  kerucut: { h: .36, r: .26, isi: 40, geo: () => satukan([[new THREE.BoxGeometry(.52, .06, .52).translate(0, -.33, 0), '#e8611a'], [putar([[.21, -.3], [.16, -.12]]), '#ff7a22'], [putar([[.16, -.12], [.115, .06]]), '#fff7ea'], [putar([[.115, .06], [.03, .35], [0, .36]]), '#ff7a22']]) },
  ban: { h: .17, r: .42, isi: 48, geo: () => satukan([[new THREE.TorusGeometry(.29, .15, 10, 22).rotateX(PI / 2), '#24232b']]) },
  tong: { h: .46, r: .32, isi: 24, geo: () => satukan([[putar([[0, -.46], [.29, -.46], [.31, -.42], [.31, -.18], [.335, -.15], [.31, -.12], [.31, .12], [.335, .15], [.31, .18], [.31, .42], [.29, .46], [0, .46]], 20), '#ffffff'], [new THREE.CylinderGeometry(.318, .318, .16, 20, 1, true), '#fff3d0']]) }
};
export const WARNA_MOBIL = ['#e0454f', '#3a86d8', '#f3b71d', '#46a552', '#ff8a2a', '#8b5bd6'];
// Muka kotak: bingkai papan dan isi di tengah.
function mukaKotak(isi) {
  const c = document.createElement('canvas'); c.width = c.height = 192; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { t, gambar(f) { g.save(); g.clearRect(0, 0, 192, 192); f(g, 192); g.restore(); t.needsUpdate = true; } };
}
export function kayu(g, u, dasar = '#c8803f', tepi = '#8f5426') {
  g.fillStyle = dasar; g.fillRect(0, 0, u, u); g.fillStyle = 'rgba(70,34,8,.16)'; for (let i = 1; i < 4; i++) g.fillRect(0, i * u / 4 - 2, u, 4); g.strokeStyle = tepi; g.lineWidth = u * .13; g.beginPath(); g.moveTo(0, 0); g.lineTo(u, u); g.stroke(); g.lineWidth = u * .24; g.strokeRect(0, 0, u, u);
  g.fillStyle = '#f0c48c'; for (const x of [.06, .94]) for (const y of [.06, .94]) { g.beginPath(); g.arc(x * u, y * u, u * .022, 0, 7); g.fill(); }
}

// Titik sentuh tiap bentuk (bola kecil di sudutnya), setengah ukuran, dan kemudahan berputar. Semua untuk ukuran 1.
const BADAN = {
  kotak: { t: [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x * .46, y * .46, z * .46]))), b: .04, h: [.5, .5, .5], i: 6 },
  tong: { t: [-.41, .41].flatMap(y => Array.from({ length: 6 }, (_, i) => [.28 * cos(i * PI / 3), y, .28 * sin(i * PI / 3)])), b: .05, h: [.3, .46, .3], i: 10 },
  ban: { t: Array.from({ length: 8 }, (_, i) => [.29 * cos(i * PI / 4), 0, .29 * sin(i * PI / 4)]), b: .15, h: [.4, .16, .4], i: 11 },
  kerucut: { t: [[-.22, -.32, -.22], [.22, -.32, -.22], [-.22, -.32, .22], [.22, -.32, .22], [0, .28, 0]], b: .04, h: [.2, .34, .2], i: 18 }
};
// Papan kotak: dua di tiap sisi dan dua di atas. [arah sisi, geser, putar]
const PAPAN = []; { const e = new THREE.Euler(), q = (x, y, z) => new THREE.Quaternion().setFromEuler(e.set(x, y, z)); for (const k of [-.24, .24]) PAPAN.push([[0, .45, 0], [0, 0, k], q(0, 0, 0)], [[0, 0, .45], [0, k, 0], q(PI / 2, 0, 0)], [[0, 0, -.45], [0, k, 0], q(PI / 2, 0, 0)], [[.45, 0, 0], [0, k, 0], q(PI / 2, 0, PI / 2)], [[-.45, 0, 0], [0, k, 0], q(PI / 2, 0, PI / 2)]); }

export function buatRemuk(scene, tanah, { efek, tenang = false, batas = [14, 9.5] } = {}) {
  const TZ = batas[2] || 0, semua = [], rongsok = [], kolam = {}, c = new THREE.Color(), M = new THREE.Matrix4(), uk = V(1, 1, 1), qb = new THREE.Quaternion(), a1 = V(0, 0, 0), a2 = V(0, 0, 0), ATAS = V(0, 1, 0), NOL = V(0, 0, 0); let pecahKe = 0;
  const wadah = (nama, geo, mat, isi, h, r) => { const m = new THREE.InstancedMesh(geo, mat, isi); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; M.makeScale(0, 0, 0); for (let i = 0; i < isi; i++) { m.setMatrixAt(i, M); m.setColorAt(i, c.set('#fff')); } m.count = 0; scene.add(m); kolam[nama] = { m, h, r, badan: BADAN[nama.startsWith('kotak') ? 'kotak' : nama], kosong: Array.from({ length: isi }, (_, i) => isi - 1 - i), kotor: false }; return kolam[nama]; };
  for (let i = 0; i < SLOT; i++) { const muka = mukaKotak(), w = wadah('kotak' + i, new THREE.BoxGeometry(1, 1, 1), S(0xffffff, .72, { map: muka.t }), i ? 16 : 170, .5, .62); w.muka = muka; } kolam.kotak0.muka.gambar(kayu);
  for (const k in BENTUK) { const b = BENTUK[k]; wadah(k, b.geo(), S(0xffffff, k === 'mobil' ? .32 : .7, { vertexColors: true, ...(k === 'mobil' ? { metalness: .25 } : {}) }), b.isi, b.h, b.r); }
  const penyok = bahanRongsok(kolam.mobil.m, BENTUK.mobil.isi);
  // Papan pecahan. Papan yang sudah diam di tanah tidak dihitung lagi sampai waktunya menghilang.
  const serpih = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), S(0xffffff, .8), SERPIH), sp = Array.from({ length: SERPIH }, () => ({ p: V(0, -9, 0), v: V(0, 0, 0), q: new THREE.Quaternion(), w: V(0, 0, 0), u: 0, s: V(0, 0, 0), diam: true })); serpih.frustumCulled = false; serpih.castShadow = serpih.receiveShadow = true; M.makeScale(0, 0, 0); for (let i = 0; i < SERPIH; i++) { serpih.setMatrixAt(i, M); serpih.setColorAt(i, c.set('#fff')); } scene.add(serpih);
  const KAYU = ['#c8803f', '#a9672f', '#e0a05c', '#8f5426'];

  const tulis = o => { const K = o.K; if (o.st === HILANG) M.makeScale(0, 0, 0); else { const g = o.goyang > 0 ? sin(o.goyang * 26) * o.goyang * .22 : 0; M.compose(o.p, o.q, uk.set(o.s * (1 + g), o.s * (1 - g), o.s * (1 + g))); } K.m.setMatrixAt(o.i, M); K.kotor = true; };
  const tulisPenyok = o => { penyok.setXYZW(o.i, ...o.c); penyok.needsUpdate = true; };
  // opsi: s ukuran, putar arah, tumpu benda di bawahnya, item milik misi, dari ketinggian jatuh, tunda detik.
  function tambah(jenis, x, z, { s = 1, putar = 0, tumpu = null, item = null, dari = 0, tunda = 0, warna, w } = {}) {
    const K = kolam[jenis]; if (!K.kosong.length) return null; const i = K.kosong.pop(), dasar = tumpu ? tumpu.tujuY + tumpu.K.h * tumpu.s : tanah(x, z), y = dasar + K.h * s, D = K.badan;
    const o = { jenis, K, i, s, item, tumpu, tujuY: y, tunda, p: V(x, y + dari, z), v: V(0, 0, 0), w: V(0, 0, 0), q: new THREE.Quaternion().setFromAxisAngle(ATAS, putar), st: dari ? TURUN : DIAM, goyang: 0, gepeng: 0, paksa: 0, senyap: 0, umur: 0, kena: 0, yaw: putar, warna: warna || KAYU, m: new Float32Array(9) };
    if (D) { o.t = D.t.map(([a, b, d]) => [a * s, b * s, d * s]); o.b = D.b * s; o.h = D.h.map(a => a * s); o.iM = 1 / (s * s * s); o.iI = o.iM * D.i / (s * s); } else { o.c = [0, 0, 0, 0]; o.h = [s, .36 * s, .44 * s]; rongsok.push(o); tulisPenyok(o); }
    matriks(o); K.m.count = max(K.m.count, i + 1); K.m.setColorAt(i, c.set(w || '#fff')); K.m.instanceColor.needsUpdate = true; semua.push(o); tulis(o); return o;
  }
  const buangO = o => { if (o.st === HILANG) return; o.st = HILANG; tulis(o); o.K.kosong.push(o.i); semua.splice(semua.indexOf(o), 1); if (o.c) rongsok.splice(rongsok.indexOf(o), 1); lepas(o); };
  // Benda yang tertumpu di atasnya ikut jatuh.
  const lepas = o => { for (const b of [...semua]) if (b !== o && b.st === DIAM && !b.item && !b.c && b.p.y > o.p.y + .15 && abs(b.p.x - o.p.x) < b.h[0] + o.h[0] + .1 && abs(b.p.z - o.p.z) < b.h[2] + o.h[2] + .1 && b.p.y - o.p.y < b.h[1] + o.h[1] + .25) bangun(b); };
  function bangun(o, v) { if (o.st === HILANG || o.c) return; if (o.st !== GERAK) { o.st = GERAK; o.senyap = o.umur = 0; o.w.set(random() - .5, random() - .5, random() - .5).multiplyScalar(.5); lepas(o); } if (v) { o.v.add(v); o.w.x += v.z * .9; o.w.z -= v.x * .9; } o.senyap = 0; }
  function pecah(o, arah = NOL, kuat = 1) {
    if (o.st === HILANG) return; const n = tenang ? 4 : 10, s = o.s; for (let i = 0; i < n; i++) {
      const k = pecahKe++ % SERPIH, b = sp[k], [sisi, geser, putar] = PAPAN[i]; a1.set(...sisi).applyQuaternion(o.q); a2.set(...geser).applyQuaternion(o.q); b.p.copy(o.p).addScaledVector(a1, s).addScaledVector(a2, s); const m = .3 + random() * .55, l = (.5 + random() * 1.2) * kuat;
      b.v.copy(o.v).multiplyScalar(.5).addScaledVector(arah, m).addScaledVector(a1, l * 2); b.v.y += .2 + random() * 1.3 * kuat; b.w.set(random() - .5, random() - .5, random() - .5).multiplyScalar(9 * kuat); b.w.x += arah.z * m; b.w.z -= arah.x * m; b.q.copy(o.q).multiply(putar); b.u = 4 + random() * 2.5; b.s.set(.95 * s * (random() < .4 ? .55 : 1), .075 * s, .4 * s); b.diam = false; serpih.setColorAt(k, c.set(o.warna[i % o.warna.length]));
    } serpih.instanceColor.needsUpdate = true; if (!tenang) for (let i = 0; i < 2; i++) efek?.asap(o.p, V((random() - .5) * 1.4 + arah.x * .25, .4 + random() * .6, (random() - .5) * 1.4 + arah.z * .25), .75 * s, '#e6cfae', .9, .4); buangO(o);
  }
  const gepengkan = (o, sampai = .85) => { if (!o.c || o.paksa >= sampai) return false; o.paksa = sampai; lepas(o); return true; };

  /* ---------- mobil di bawah roda ---------- */
  const setempat = (o, x, z) => { const dx = x - o.p.x, dz = z - o.p.z, a = cos(o.yaw), b = sin(o.yaw); return [(dx * a - dz * b) / o.s, (dx * b + dz * a) / o.s]; };
  function permukaan(x, z) { let h = tanah(x, z); for (const o of rongsok) { if (o.item || o.st === TURUN || abs(x - o.p.x) + abs(z - o.p.z) > 1.8) continue; const [u, w] = setempat(o, x, z); if (abs(u) < 1.02 && abs(w) < .45) h = max(h, o.p.y - .42 * o.s + o.s * tinggiRemuk(o.c, u)); } return h; }
  function injak(x, z, f, dt) {
    for (const o of rongsok) { if (o.item || o.st === TURUN || abs(x - o.p.x) + abs(z - o.p.z) > 2) continue; const [u, w] = setempat(o, x, z); if (abs(u) > 1.3 || abs(w) > .75) continue; let naik = 0; for (let i = 0; i < 4; i++) { const k = max(0, 1 - abs(u - BAGIAN[i]) / .58) * (abs(w) > .46 ? .55 : 1), d = min(.95 - o.c[i], f * dt * 3.6 * k); if (d > 0) { o.c[i] += d; naik += d; } }
      if (naik > 0) { const m = max(...o.c) * .62; for (let i = 0; i < 4; i++) o.c[i] = max(o.c[i], m); tulisPenyok(o); const g = (o.c[0] + o.c[1] + o.c[2] + o.c[3]) / 4; if (!o.injak && g > .06) { o.injak = 1; alat.saatInjak?.(o); lepas(o); } if (g > .3) o.gepeng = g; } }
  }

  /* ---------- benda kaku ---------- */
  function matriks(o) { const { x, y, z, w } = o.q, m = o.m; m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - w * z); m[2] = 2 * (x * z + w * y); m[3] = 2 * (x * y + w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - w * x); m[6] = 2 * (x * z - w * y); m[7] = 2 * (y * z + w * x); m[8] = 1 - 2 * (x * x + y * y); }
  // Satu tumbukan di titik (rx, ry, rz) dari pusat A, arah n menjauhi lawannya. B boleh kosong: permukaan yang bergerak dengan kecepatan u.
  function tumbuk(A, rx, ry, rz, nx, ny, nz, B, sx, sy, sz, ux, uy, uz, gesek, pantul) {
    const v = A.v, w = A.w; let x = v.x + w.y * rz - w.z * ry - ux, y = v.y + w.z * rx - w.x * rz - uy, z = v.z + w.x * ry - w.y * rx - uz; if (B) { const a = B.v, b = B.w; x -= a.x + b.y * sz - b.z * sy; y -= a.y + b.z * sx - b.x * sz; z -= a.z + b.x * sy - b.y * sx; }
    const un = x * nx + y * ny + z * nz; if (un >= 0) return 0; let ax = ry * nz - rz * ny, ay = rz * nx - rx * nz, az = rx * ny - ry * nx, k = A.iM + A.iI * (ax * ax + ay * ay + az * az); if (B) { const bx = sy * nz - sz * ny, by = sz * nx - sx * nz, bz = sx * ny - sy * nx; k += B.iM + B.iI * (bx * bx + by * by + bz * bz); }
    const j = -(1 + (un < -1.2 ? pantul : 0)) * un / k; let tx = x - un * nx, ty = y - un * ny, tz = z - un * nz; const tl = sqrt(tx * tx + ty * ty + tz * tz), t = tl > 1e-5 ? -min(gesek * j, tl / (k * 1.6)) / tl : 0, jx = nx * j + tx * t, jy = ny * j + ty * t, jz = nz * j + tz * t;
    v.x += jx * A.iM; v.y += jy * A.iM; v.z += jz * A.iM; w.x += A.iI * (ry * jz - rz * jy); w.y += A.iI * (rz * jx - rx * jz); w.z += A.iI * (rx * jy - ry * jx); if (B) { B.v.x -= jx * B.iM; B.v.y -= jy * B.iM; B.v.z -= jz * B.iM; B.w.x -= B.iI * (sy * jz - sz * jy); B.w.y -= B.iI * (sz * jx - sx * jz); B.w.z -= B.iI * (sx * jy - sy * jx); } return j;
  }
  // Sudut-sudut A yang masuk ke dalam B. B yang diam dianggap tak bergerak kecuali tersenggol keras.
  function sudutDalam(A, B, dorong) {
    const m = A.m, n = B.m, hidup = B.st === GERAK; for (const [a, b, d] of A.t) {
      const rx = m[0] * a + m[1] * b + m[2] * d, ry = m[3] * a + m[4] * b + m[5] * d, rz = m[6] * a + m[7] * b + m[8] * d, sx = A.p.x + rx - B.p.x, sy = A.p.y + ry - B.p.y, sz = A.p.z + rz - B.p.z, lx = n[0] * sx + n[3] * sy + n[6] * sz, ly = n[1] * sx + n[4] * sy + n[7] * sz, lz = n[2] * sx + n[5] * sy + n[8] * sz, dx = B.h[0] + A.b - abs(lx), dy = B.h[1] * (B.c ? 1 - .5 * B.gepeng : 1) + A.b - abs(ly), dz = B.h[2] + A.b - abs(lz); if (dx <= 0 || dy <= 0 || dz <= 0) continue;
      const i = dy <= dx && dy <= dz ? 1 : dx <= dz ? 0 : 2, t = (i === 0 ? lx : i === 1 ? ly : lz) < 0 ? -1 : 1, dalam = i === 0 ? dx : i === 1 ? dy : dz, nx = n[i] * t, ny = n[3 + i] * t, nz = n[6 + i] * t, j = tumbuk(A, rx, ry, rz, nx, ny, nz, hidup ? B : null, sx, sy, sz, 0, 0, 0, .5, .1);
      if (dorong && dalam > .012) { const k = min(.03, (dalam - .012) * .22) * (hidup ? .5 : 1); A.p.x += nx * k; A.p.y += ny * k; A.p.z += nz * k; if (hidup) { B.p.x -= nx * k; B.p.y -= ny * k; B.p.z -= nz * k; } } if (!hidup && !B.item && !B.c && B.st === DIAM && j * A.iM > 1.1) bangun(B, a1.set(-nx, 0, -nz).multiplyScalar(j * .35));
    }
  }
  // Kotak badan truk mendorong benda kaku. Mengembalikan benda yang disentuh lewat alat.saatTruk(o, kecepatan tumbukan).
  function dorongTruk(o, T) {
    const dx = o.p.x - T.x, dz = o.p.z - T.z; if (dx * dx + dz * dz > 4.2 || o.p.y - o.h[1] > T.y + 1.25 || o.p.y + o.h[1] < T.y) return; const ca = T.c, sa = T.s, m = o.m, L = 1.02, W = .69, y0 = T.y + .03, y1 = T.y + 1.12; let keras = 0, n = 0;
    const kenai = (rx, ry, rz, u, w) => { const du = L - abs(u), dw = W - abs(w); if (du <= 0 || dw <= 0) return; const py = o.p.y + ry; if (py < y0 || py > y1) return; let nu = 0, nw = 0, ny = 0, d; const dy = y1 - py; if (dy < du && dy < dw && T.vy > -1) { ny = 1; d = dy; } else if (du < dw * 1.4) { nu = u < 0 ? -1 : 1; d = du; } else { nw = w < 0 ? -1 : 1; d = dw; } const nx = nu * ca + nw * sa, nz = -nu * sa + nw * ca, px = o.p.x + rx - T.x, pz = o.p.z + rz - T.z, ux = T.vx + T.va * pz, uz = T.vz - T.va * px, un = (o.v.x - ux) * nx + (o.v.z - uz) * nz + (ny ? o.v.y - T.vy : 0); keras = max(keras, -un); n++; if (o.st !== GERAK) { if (-un < .25 && d < .06) return; bangun(o); } tumbuk(o, rx, ry, rz, nx, ny, nz, null, 0, 0, 0, ux, ny ? T.vy : 0, uz, .35, .05); const k = min(.05, d * .3); o.p.x += nx * k; o.p.z += nz * k; o.p.y += ny * k; };
    for (const [a, b, d] of o.t) { const rx = m[0] * a + m[1] * b + m[2] * d, ry = m[3] * a + m[4] * b + m[5] * d, rz = m[6] * a + m[7] * b + m[8] * d, x = dx + rx, z = dz + rz; kenai(rx, ry, rz, x * ca - z * sa, x * sa + z * ca); }
    if (!n) { const u = dx * ca - dz * sa, w = dx * sa + dz * ca; if (abs(u) < L + o.h[0] * .8 && abs(w) < W + o.h[2] * .8) { const qu = max(-L + .01, min(L - .01, u)), qw = max(-W + .01, min(W - .01, w)), fu = qu - u, fw = qw - w; if (hypot(fu, fw) < o.h[0]) kenai(fu * ca + fw * sa, 0, -fu * sa + fw * ca, qu, qw); } } if (n) alat.saatTruk?.(o, keras);
  }
  function kaku(dt) {
    const T = alat.truk, hidup = semua.filter(o => o.st === GERAK); if (T) for (const o of [...semua]) if (!o.item && !o.c && (o.st === GERAK || o.st === DIAM)) dorongTruk(o, T);
    for (const o of hidup) { if (o.st !== GERAK) continue; o.v.y -= GRAV * 1.15 * dt; const redam = exp(-dt * .25); o.w.multiplyScalar(exp(-dt * .7)); o.v.x *= redam; o.v.z *= redam; const L = o.w.length(); if (L > 14) o.w.multiplyScalar(14 / L); }
    for (let ulang = 0; ulang < 3; ulang++) {
      for (let i = 0; i < hidup.length; i++) { const A = hidup[i]; if (A.st !== GERAK) continue; for (const B of semua) { if (B === A || B.st === TURUN || B.st === HILANG || B.st === GERAK && hidup.indexOf(B) < i && hidup.includes(B)) continue; const x = A.p.x - B.p.x, y = A.p.y - B.p.y, z = A.p.z - B.p.z, r = (A.h[0] + A.h[1] + B.h[0] + B.h[1]) * .9; if (x * x + y * y + z * z > r * r) continue; sudutDalam(A, B, !ulang); if (B.t && B.st === GERAK) sudutDalam(B, A, !ulang); else if (B.t) sudutBalik(A, B); } }
      for (const o of hidup) { if (o.st !== GERAK) continue; const m = o.m; for (const [a, b, d] of o.t) { const ry = m[3] * a + m[4] * b + m[5] * d, py = o.p.y + ry - o.b; if (py > 1.4) continue; const rx = m[0] * a + m[1] * b + m[2] * d, rz = m[6] * a + m[7] * b + m[8] * d, g = tanah(o.p.x + rx, o.p.z + rz); if (py < g) { let nx = 0, ny = 1, nz = 0; if (g > .02) { nx = g - tanah(o.p.x + rx + .1, o.p.z + rz); nz = g - tanah(o.p.x + rx, o.p.z + rz + .1); const l = hypot(nx, .1, nz); nx /= l; ny = .1 / l; nz /= l; } tumbuk(o, rx, ry, rz, nx, ny, nz, null, 0, 0, 0, 0, 0, 0, .62, .18); if (!ulang) o.p.y += min(.05, (g - py) * .35); } } }
    }
    for (const o of hidup) {
      if (o.st !== GERAK) continue; o.umur += dt; o.p.addScaledVector(o.v, dt); const L = o.w.length(); if (L > 1e-4) o.q.premultiply(qb.setFromAxisAngle(a1.copy(o.w).divideScalar(L), L * dt)).normalize(); matriks(o); if (abs(o.p.x) > batas[0]) { o.p.x = batas[0] * Math.sign(o.p.x); o.v.x *= -.3; } if (abs(o.p.z - TZ) > batas[1]) { o.p.z = TZ + batas[1] * Math.sign(o.p.z - TZ); o.v.z *= -.3; }
      if (o.v.lengthSq() + o.w.lengthSq() * .06 < .035) { o.senyap += dt; if (o.senyap > .4) { o.st = DIAM; o.v.set(0, 0, 0); o.w.set(0, 0, 0); o.tujuY = o.p.y; } } else o.senyap = max(0, o.senyap - dt * 2); tulis(o);
    } return hidup.length;
  }
  // Sudut benda diam yang menusuk benda bergerak: hanya yang bergerak yang terdorong.
  function sudutBalik(A, B) { const m = B.m, n = A.m; for (const [a, b, d] of B.t) { const wx = B.p.x + m[0] * a + m[1] * b + m[2] * d - A.p.x, wy = B.p.y + m[3] * a + m[4] * b + m[5] * d - A.p.y, wz = B.p.z + m[6] * a + m[7] * b + m[8] * d - A.p.z, lx = n[0] * wx + n[3] * wy + n[6] * wz, ly = n[1] * wx + n[4] * wy + n[7] * wz, lz = n[2] * wx + n[5] * wy + n[8] * wz, dx = A.h[0] + B.b - abs(lx), dy = A.h[1] + B.b - abs(ly), dz = A.h[2] + B.b - abs(lz); if (dx <= 0 || dy <= 0 || dz <= 0) continue; const i = dy <= dx && dy <= dz ? 1 : dx <= dz ? 0 : 2, t = (i === 0 ? lx : i === 1 ? ly : lz) < 0 ? 1 : -1; tumbuk(A, wx, wy, wz, n[i] * t, n[3 + i] * t, n[6 + i] * t, null, 0, 0, 0, 0, 0, 0, .5, .1); } }

  function maju(dt) {
    if (dt <= 0) return 0; const langkah = max(1, Math.ceil(dt / .0175)); let gerak = 0; for (let i = 0; i < langkah; i++) gerak = kaku(dt / langkah);
    for (const o of [...semua]) {
      let ubah = false; if (o.goyang > 0) { o.goyang = max(0, o.goyang - dt * 1.5); ubah = true; } o.kena = max(0, o.kena - dt);
      if (o.c) { if (o.paksa) { let g = 0; for (let i = 0; i < 4; i++) { if (o.c[i] < o.paksa) o.c[i] = min(o.paksa, o.c[i] + dt * 7); g += o.c[i] / 4; } if (g > o.gepeng + .001) { o.gepeng = g; tulisPenyok(o); } } if (o.v.x || o.v.z) { o.p.x = max(-batas[0], min(batas[0], o.p.x + o.v.x * dt)); o.p.z = max(TZ - batas[1], min(TZ + batas[1], o.p.z + o.v.z * dt)); o.yaw += o.w.y * dt; o.q.setFromAxisAngle(ATAS, o.yaw); matriks(o); o.v.multiplyScalar(exp(-dt * 5)); o.w.y *= exp(-dt * 5); if (hypot(o.v.x, o.v.z) < .02) o.v.set(0, 0, 0); ubah = true; } }
      if (o.st === TURUN) { if (o.tunda > 0) o.tunda -= dt; else { o.v.y -= 15 * dt; o.p.y += o.v.y * dt; if (o.p.y <= o.tujuY) { o.p.y = o.tujuY; o.v.y = 0; o.st = DIAM; o.goyang = .22; if (!tenang && !o.tumpu) for (let i = 0; i < 4; i++) efek?.asap(V(o.p.x, tanah(o.p.x, o.p.z) + .1, o.p.z), V(cos(i * 1.6) * 1.5, .25, sin(i * 1.6) * 1.5), .55, '#e6cfae', .8, .38); } } ubah = true; }
      if (ubah && o.st !== HILANG) tulis(o);
    }
    for (const k in kolam) { const K = kolam[k]; if (K.kotor) { K.m.instanceMatrix.needsUpdate = true; K.kotor = false; } }
    let kotor = false; for (let i = 0; i < SERPIH; i++) {
      const b = sp[i]; if (b.u <= 0) continue; b.u -= dt; if (b.diam && b.u > .5) continue; kotor = true;
      if (!b.diam) { b.v.y -= GRAV * 1.15 * dt; b.p.addScaledVector(b.v, dt); const L = b.w.length(); if (L > .02) b.q.premultiply(qb.setFromAxisAngle(a1.copy(b.w).divideScalar(L), L * dt)); a1.set(0, 1, 0).applyQuaternion(b.q); const tegak = sqrt(max(0, 1 - a1.y * a1.y)), y = tanah(b.p.x, b.p.z) + b.s.y * .5 + tegak * b.s.z * .4;
        if (b.p.y < y) { b.p.y += (y - b.p.y) * min(1, dt * 30); if (b.v.y < -1.2) { b.v.y *= -.25; b.w.multiplyScalar(.6); } else b.v.y = max(0, b.v.y); const k = exp(-dt * 6); b.v.x *= k; b.v.z *= k; b.w.multiplyScalar(exp(-dt * 8)); if (a1.y < 0) a1.negate(); qb.setFromUnitVectors(a1, ATAS); b.q.slerp(a4.copy(qb).multiply(b.q), 1 - exp(-dt * 9)); if (tegak < .04 && b.v.lengthSq() < .01) b.diam = true; } }
      const h = min(1, max(0, b.u * 2)); serpih.setMatrixAt(i, M.compose(b.p, b.q, uk.copy(b.s).multiplyScalar(h)));
    } if (kotor) serpih.instanceMatrix.needsUpdate = true; return gerak;
  }
  const a4 = new THREE.Quaternion();
  // T: { x, y, z, a (arah), p (setengah panjang), l (setengah lebar), t (tinggi) }. saat(o) dipanggil untuk benda misi yang tersentuh.
  function tabrak(T, saat) {
    const ca = cos(T.a), sa = sin(T.a); for (const o of [...semua]) {
      if (o.st === HILANG || !o.item || o.kena > 0) continue; const dx = o.p.x - T.x, dz = o.p.z - T.z; if (abs(dx) + abs(dz) > 4) continue; const u = dx * ca - dz * sa, w = dx * sa + dz * ca, h = o.K.h * o.s; let r = o.K.r * o.s * .82, l = r; if (o.c) { const k = abs(cos(o.yaw - T.a)), j = abs(sin(o.yaw - T.a)); r = o.s * (k + .44 * j); l = o.s * (j + .44 * k); } if (abs(u) > T.p + r || abs(w) > T.l + l || o.p.y - h > T.y + T.t || o.p.y + h < T.y + .04) continue; saat(o, u, w);
    }
  }
  const alat = {
    semua, tambah, pecah, bangun, gepengkan, buang: buangO, maju, tabrak, permukaan, injak, KAYU, truk: null, saatTruk: null, saatInjak: null,
    muka: (slot, f) => kolam['kotak' + slot].muka.gambar(f),
    menara(x, z, n, o = {}) { let b = null; const isi = []; for (let i = 0; i < n; i++) { b = tambah('kotak' + (o.slot || 0), x, z, { ...o, tumpu: b, dari: o.dari ? o.dari + i * 1.6 : 0, putar: (o.putar || 0) + (o.lurus ? 0 : (random() - .5) * .3) }); if (!b) break; isi.push(b); } return isi; },
    kosongkan(saring = () => true) { for (const o of [...semua]) if (saring(o)) { o.tumpu = null; buangO(o); } for (const b of sp) if (!b.diam) b.u = min(b.u, 1); },
    goyang: (o, k = 1) => { o.goyang = k; }
  }; return alat;
}

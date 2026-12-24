// Benda yang bisa dihancurkan di stadion: kotak, mobil tua, kerucut, ban, dan tong, dengan gerak jatuh yang sederhana.
// Semua memakai kolam InstancedMesh tetap, jadi jumlah gambar per bingkai tidak bertambah saat banyak yang pecah.
import * as THREE from 'three';
import { S, V } from './arena3d.js';

const { PI, sin, cos, abs, min, max, random, hypot, exp } = Math;
const DIAM = 0, GERAK = 1, HILANG = 2, TURUN = 3, SERPIH = 280;
export const SLOT = 9; // slot 0 = kayu, 1-8 = kotak bergambar untuk misi

// Satukan beberapa bentuk menjadi satu, masing-masing dengan warna sendiri.
function satukan(daftar) {
  const P = [], N = [], C = [], I = [], c = new THREE.Color();
  for (const [g, w] of daftar) { const o = P.length / 3, p = g.attributes.position, n = g.attributes.normal; c.set(w); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); } if (g.index) for (const i of g.index.array) I.push(i + o); else for (let i = 0; i < p.count; i++) I.push(i + o); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
const putar = (t, n = 18) => new THREE.LatheGeometry(t.map(([r, y]) => new THREE.Vector2(r, y)), n);
// Semua bentuk berpusat di tengahnya. h: setengah tinggi, r: jari-jari datar.
const BENTUK = {
  mobil: { h: .42, r: .8, isi: 22, geo() {
    const s = new THREE.Shape(); [[-1, -.2], [-1, .06], [-.86, .13], [-.52, .15], [-.3, .4], [.28, .4], [.5, .14], [.88, .08], [1, 0], [1, -.2]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath();
    const k = new THREE.Shape(); [[-.42, .17], [-.25, .35], [.24, .35], [.4, .17]].forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo'](x, y)); k.closePath(); const roda = [-.6, .6].flatMap(x => [-1, 1].map(z => [new THREE.CylinderGeometry(.21, .21, .16, 14).rotateX(PI / 2).translate(x, -.21, z * .43), '#1b1a22']));
    return satukan([[new THREE.ExtrudeGeometry(s, { depth: .74, bevelEnabled: true, bevelSize: .06, bevelThickness: .07, bevelSegments: 3 }).translate(0, 0, -.37), '#ffffff'], [new THREE.ExtrudeGeometry(k, { depth: .91, bevelEnabled: false }).translate(0, 0, -.455), '#20304a'], [new THREE.BoxGeometry(.06, .1, .5).translate(1.06, -.03, 0), '#ffe9a8'], [new THREE.BoxGeometry(.06, .08, .6).translate(-1.06, 0, 0), '#b01f2a'], ...roda]);
  } },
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

export function buatRemuk(scene, tanah, { efek, tenang = false, batas = [14, 9.5] } = {}) {
  const semua = [], kolam = {}, c = new THREE.Color(), M = new THREE.Matrix4(), uk = V(1, 1, 1), qb = new THREE.Quaternion(), a1 = V(0, 0, 0), ATAS = V(0, 1, 0); let pecahKe = 0, dingin = 0;
  const wadah = (nama, geo, mat, isi, h, r) => { const m = new THREE.InstancedMesh(geo, mat, isi); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; M.makeScale(0, 0, 0); for (let i = 0; i < isi; i++) { m.setMatrixAt(i, M); m.setColorAt(i, c.set('#fff')); } m.count = 0; scene.add(m); kolam[nama] = { m, h, r, kosong: Array.from({ length: isi }, (_, i) => isi - 1 - i), kotor: false }; return kolam[nama]; };
  for (let i = 0; i < SLOT; i++) { const muka = mukaKotak(), w = wadah('kotak' + i, new THREE.BoxGeometry(1, 1, 1), S(0xffffff, .72, { map: muka.t }), i ? 16 : 170, .5, .62); w.muka = muka; } kolam.kotak0.muka.gambar(kayu);
  for (const k in BENTUK) { const b = BENTUK[k]; wadah(k, b.geo(), S(0xffffff, k === 'mobil' ? .34 : .7, { vertexColors: true }), b.isi, b.h, b.r); }
  // Serpihan papan.
  const serpih = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .16, .42), S(0xffffff, .8), SERPIH), sp = Array.from({ length: SERPIH }, () => ({ p: V(0, -9, 0), v: V(0, 0, 0), q: new THREE.Quaternion(), w: V(0, 0, 0), u: 0, s: 1 })); serpih.frustumCulled = false; for (let i = 0; i < SERPIH; i++) serpih.setColorAt(i, c.set('#fff')); scene.add(serpih);
  const KAYU = ['#c8803f', '#a9672f', '#e0a05c', '#8f5426'];
  function hambur(p, n, warna, kuat, arah, s = 1) { for (let i = 0; i < (tenang ? min(4, n) : n); i++) { const k = pecahKe++ % SERPIH, b = sp[k], a = random() * PI * 2, r = kuat * (.4 + random()); b.p.set(p.x + (random() - .5) * .7 * s, p.y + (random() - .5) * .7 * s, p.z + (random() - .5) * .7 * s); b.v.set(cos(a) * r + arah.x * .75, 2 + random() * 3.4 * kuat * .5, sin(a) * r + arah.z * .75); b.w.set(random() - .5, random() - .5, random() - .5).multiplyScalar(22); b.u = 1.7 + random() * .9; b.s = s * (.3 + random() * .35); serpih.setColorAt(k, c.set(warna[i % warna.length])); } serpih.instanceColor.needsUpdate = true; }

  const tulis = o => { const K = kolam[o.jenis]; if (o.st === HILANG) M.makeScale(0, 0, 0); else { const g = o.goyang > 0 ? sin(o.goyang * 26) * o.goyang * .22 : 0, y = o.gepeng ? 1 - .58 * o.gepeng : 1; a1.copy(o.p); if (o.gepeng) a1.y -= K.h * o.s * (1 - y); M.compose(a1, o.q, uk.set(o.s * (1 + g + (o.gepeng || 0) * .14), o.s * (y - g), o.s * (1 + g + (o.gepeng || 0) * .2))); } K.m.setMatrixAt(o.i, M); K.kotor = true; };
  // opsi: s ukuran, putar arah, tumpu benda di bawahnya, item milik misi, dari ketinggian jatuh, tunda detik.
  function tambah(jenis, x, z, { s = 1, putar = 0, tumpu = null, item = null, dari = 0, tunda = 0, warna, w } = {}) {
    const K = kolam[jenis]; if (!K.kosong.length) return null; const i = K.kosong.pop(), dasar = tumpu ? tumpu.tujuY + tumpu.K.h * tumpu.s : tanah(x, z), y = dasar + K.h * s;
    const o = { jenis, K, i, s, item, tumpu, tujuY: y, tunda, p: V(x, y + dari, z), v: V(0, 0, 0), w: V(0, 0, 0), q: new THREE.Quaternion().setFromAxisAngle(ATAS, putar), st: dari ? TURUN : DIAM, goyang: 0, gepeng: 0, tuju: 0, senyap: 0, kena: 0, warna: warna || KAYU };
    K.m.count = max(K.m.count, i + 1); K.m.setColorAt(i, c.set(w || '#fff')); K.m.instanceColor.needsUpdate = true; semua.push(o); if (dari && tunda) { o.st = TURUN; } tulis(o); return o;
  }
  const buangO = o => { if (o.st === HILANG) return; o.st = HILANG; tulis(o); o.K.kosong.push(o.i); semua.splice(semua.indexOf(o), 1); lepas(o); };
  const lepas = o => { for (const b of semua) if (b.tumpu === o) { b.tumpu = null; bangun(b); } };
  function bangun(o, v) { if (o.st === HILANG) return; if (o.st !== GERAK) { o.st = GERAK; o.senyap = 0; o.w.set(random() - .5, random() - .5, random() - .5).multiplyScalar(3); lepas(o); } if (v) { o.v.add(v); o.w.set(v.z, (random() - .5) * 6, -v.x).multiplyScalar(1.1); } }
  function pecah(o, arah = a1.set(0, 0, 0), kuat = 2.4) {
    if (o.st === HILANG) return; const a = arah.clone(); hambur(o.p, 8, o.warna, kuat, a, o.s); if (!tenang) for (let i = 0; i < 2; i++) efek?.asap(o.p, V((random() - .5) * 2 + a.x * .2, .8 + random(), (random() - .5) * 2 + a.z * .2), .8 * o.s, '#e6cfae', .7, .5); buangO(o);
  }
  const gepengkan = o => { if (o.tuju) return false; o.tuju = 1; o.goyang = .4; lepas(o); return true; };

  const arahLokal = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
  function maju(dt) {
    dingin = max(0, dingin - dt); let gerak = 0;
    for (let n = semua.length - 1; n >= 0; n--) {
      const o = semua[n]; if (!o) continue; let ubah = false;
      if (o.goyang > 0) { o.goyang = max(0, o.goyang - dt * 1.5); ubah = true; } if (o.gepeng !== o.tuju) { o.gepeng += (o.tuju - o.gepeng) * (1 - exp(-dt * 16)); if (abs(o.tuju - o.gepeng) < .01) o.gepeng = o.tuju; ubah = true; } o.kena = max(0, o.kena - dt);
      if (o.st === TURUN) { if (o.tunda > 0) o.tunda -= dt; else { o.v.y -= 26 * dt; o.p.y += o.v.y * dt; if (o.p.y <= o.tujuY) { o.p.y = o.tujuY; o.v.y = 0; o.st = DIAM; o.goyang = .35; if (!tenang && !o.tumpu) for (let i = 0; i < 3; i++) efek?.asap(V(o.p.x, tanah(o.p.x, o.p.z) + .1, o.p.z), V(cos(i * 2.1) * 1.6, .3, sin(i * 2.1) * 1.6), .5, '#e6cfae', .6, .4); } } ubah = true; }
      else if (o.st === GERAK) {
        gerak++; o.v.y -= 14 * dt; o.p.addScaledVector(o.v, dt); const L = o.w.length(); if (L > .01) o.q.premultiply(qb.setFromAxisAngle(a1.copy(o.w).divideScalar(L), L * dt));
        const lantai = tanah(o.p.x, o.p.z) + o.K.h * o.s; if (o.p.y < lantai) { o.p.y = lantai; if (o.v.y < -1.6) { o.v.y *= -.34; o.w.multiplyScalar(.6); } else { o.v.y = 0; const k = exp(-dt * 5); o.v.x *= k; o.v.z *= k; o.w.multiplyScalar(exp(-dt * 7)); // tegakkan ke sisi terdekat supaya tidak tenggelam miring
          let t = null, b = 0; for (const s of o.jenis.startsWith('kotak') ? arahLokal : [arahLokal[1]]) { const d = a1.copy(s).applyQuaternion(o.q).y; if (abs(d) > abs(b) || !t) { b = d; t = s; } } a1.copy(t).applyQuaternion(o.q).multiplyScalar(b < 0 ? -1 : 1); qb.setFromUnitVectors(a1, ATAS); o.q.slerp(qb.multiply(o.q), 1 - exp(-dt * 12)); if (hypot(o.v.x, o.v.z) < .12) { o.senyap += dt; if (o.senyap > .35) { o.st = DIAM; o.v.set(0, 0, 0); o.tujuY = o.p.y; } } } }
        for (const [k, b] of [['x', batas[0]], ['z', batas[1]]]) if (abs(o.p[k]) > b) { o.p[k] = b * Math.sign(o.p[k]); o.v[k] *= -.4; }
        // Benda yang terlempar kencang menyenggol tumpukan lain.
        if (o.v.x ** 2 + o.v.z ** 2 > 7) for (const b of semua) if (b !== o && b.st === DIAM && !b.item && abs(b.p.x - o.p.x) + abs(b.p.z - o.p.z) < (b.K.r + o.K.r) * 1.1 && abs(b.p.y - o.p.y) < .8) { bangun(b, a1.copy(o.v).multiplyScalar(.45).clone()); o.v.multiplyScalar(.6); }
        ubah = true;
      }
      if (ubah && o.st !== HILANG) tulis(o);
    }
    for (const k in kolam) { const K = kolam[k]; if (K.kotor) { K.m.instanceMatrix.needsUpdate = true; K.kotor = false; } }
    let hidup = false; for (let i = 0; i < SERPIH; i++) { const b = sp[i]; if (b.u <= 0 && !b.s) continue; hidup = true; b.u -= dt; b.v.y -= 13 * dt; b.p.addScaledVector(b.v, dt); const y = tanah(b.p.x, b.p.z) + .05; if (b.p.y < y) { b.p.y = y; b.v.y = b.v.y < -1.5 ? -b.v.y * .3 : 0; b.v.x *= .7; b.v.z *= .7; b.w.multiplyScalar(.5); } const L = b.w.length(); if (L > .05) b.q.premultiply(qb.setFromAxisAngle(a1.copy(b.w).divideScalar(L), L * dt)); const s = b.u > 0 ? b.s * min(1, b.u * 2.4) : 0; if (!s) b.s = 0; serpih.setMatrixAt(i, M.compose(b.p, b.q, uk.set(s, s, s))); } if (hidup) serpih.instanceMatrix.needsUpdate = true; serpih.visible = hidup; return gerak;
  }
  // T: { x, y, z, a (arah), vx, vz, p (setengah panjang), l (setengah lebar), t (tinggi) }. saat(o) dipanggil sekali untuk setiap benda yang tersentuh.
  function tabrak(T, saat) {
    const ca = cos(T.a), sa = sin(T.a); for (const o of [...semua]) {
      if (o.st === HILANG || o.kena > 0) continue; const dx = o.p.x - T.x, dz = o.p.z - T.z; if (abs(dx) + abs(dz) > 4) continue; const u = dx * ca - dz * sa, w = dx * sa + dz * ca, r = o.K.r * o.s * .82, h = o.K.h * o.s * (1 - .58 * o.gepeng); if (abs(u) > T.p + r || abs(w) > T.l + r || o.p.y - h > T.y + T.t || o.p.y + h < T.y + .04) continue; saat(o, u, w);
    }
  }
  return {
    semua, tambah, pecah, bangun, gepengkan, buang: buangO, maju, tabrak, hambur, KAYU,
    muka: (slot, f) => kolam['kotak' + slot].muka.gambar(f),
    menara(x, z, n, o = {}) { let b = null; const isi = []; for (let i = 0; i < n; i++) { b = tambah('kotak' + (o.slot || 0), x, z, { ...o, tumpu: b, dari: o.dari ? o.dari + i * 1.6 : 0, putar: (o.putar || 0) + (o.lurus ? 0 : (random() - .5) * .3) }); if (!b) break; isi.push(b); } return isi; },
    kosongkan(saring = () => true) { for (const o of [...semua]) if (saring(o)) { o.tumpu = null; buangO(o); } },
    goyang: (o, k = 1) => { o.goyang = k; }
  };
}

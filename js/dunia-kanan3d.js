// Tempat aksi bagian belakang dan kanan Arena Raksasa: jungkat-jungkit, boling raksasa, jalan piano, dan lapangan huruf.
import * as THREE from 'three';
import { V, S } from './arena3d.js';
import { tekstur } from './panggung3d.js';
import { nada, hembus, brak } from './suara3d.js';
import { gabung } from './gabung3d.js';
import { A } from './ukuran-raksasa3d.js';
import { tarikan } from './huruf-ban3d.js';

const { PI, sin, cos, abs, min, max, hypot, exp, sign, random, atan } = Math, TINTA = 0x2b2350, HURUF = 'ui-rounded,"Nunito","Trebuchet MS",sans-serif';
export const NADA = [['do', '#e0454f', 262], ['mi', '#3a86d8', 330], ['sol', '#f3b71d', 392]];
const pemasang = g => (geo, mat, bayang = true, induk = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; };

export function buatDuniaKanan(ruang, arena) {
  const wadah = nama => { const g = new THREE.Group(); ruang(nama).add(g); return g; };

  /* ---------- jungkat-jungkit: menimbang truk ---------- */
  const jungkat = (() => {
    const J = A.jungkat, g = wadah('jungkat'), pasang = pemasang(g), papan = new THREE.Group(); papan.position.set(J.x, J.tinggi, J.z); g.add(papan); const warna = tekstur(512, 64, (k, w, h) => { for (let i = 0; i < 14; i++) { k.fillStyle = i % 2 ? '#fffaf0' : '#ff7a4d'; k.fillRect(i * w / 14, 0, w / 14, h); } });
    pasang(new THREE.BoxGeometry(J.L * 2, .18, 2.7).translate(0, -.1, 0), S(0xffffff, .6, { map: warna.t }), true, papan); pasang(new THREE.CylinderGeometry(.42, .42, 3.1, 24).rotateX(PI / 2), S(TINTA, .45)).position.set(J.x, J.tinggi - .55, J.z); for (const a of [1, -1]) pasang(new THREE.ConeGeometry(1.15, 1.25, 4).rotateY(PI / 4), S(0x2f9e8f, .5)).position.set(J.x, .5, J.z + a * 1.75); gabung(g, [papan]);
    // Kotak ditumpuk rapi: empat di bawah, tiga di atasnya. Berat setiap kotak sama.
    const U = 1.02, muka = tekstur(128, 128, (k, u) => { k.fillStyle = '#c8803f'; k.fillRect(0, 0, u, u); k.strokeStyle = '#8f5426'; k.lineWidth = 16; k.strokeRect(0, 0, u, u); k.lineWidth = 11; k.beginPath(); k.moveTo(0, 0); k.lineTo(u, u); k.stroke(); }), kotak = new THREE.InstancedMesh(new THREE.BoxGeometry(U, U, U), S(0xffffff, .75, { map: muka.t }), 8), o = new THREE.Object3D(), isi = Array.from({ length: 8 }, (_, i) => ({ t: 0, x: i < 4 ? -J.L + .58 + i * U * 1.03 : -J.L + .58 + (i - 3.5) * U * 1.03, y: i < 4 ? U / 2 : U * 1.5 })); isi[7].x = isi[4].x + .5; isi[7].y = U * 2.5; kotak.castShadow = true; kotak.frustumCulled = false; papan.add(kotak);
    let sl = -.2, v = 0, n = 0, berat = 3; const miring = J.tinggi / J.L, X = 4.1;
    return {
      // berat: berapa kotak yang seimbang dengan truk di ujung kanan.
      timbang(b) { berat = b; }, jumlah: () => n, lereng: () => sl, rata: () => abs(sl) < .025 && abs(v) < .06, ujung: J.x + X,
      kotak(k) { if (k > n) { nada(300 + k * 50, .2); brak(); arena.goncang(.15); } else if (k < n) nada(240, .15); n = k; }, tinggi(x, z) { return abs(z - J.z) < 1.35 && abs(x - J.x) < J.L ? max(0, J.tinggi + (x - J.x) * sl) : -9; },
      maju(dt, Q) { const naik = abs(Q.z - J.z) < 1.3 && abs(Q.x - J.x) < J.L && Q.y > .02, m = (naik ? berat * (Q.x - J.x) / X : n ? 0 : -sl * 8) - n, tuju = -miring * max(-1, min(1, m * 1.6)); v += ((tuju - sl) * 26 - v * 5.5) * dt; sl = max(-miring, min(miring, sl + v * dt)); if (abs(sl) >= miring && abs(v) > .12) { nada(70, .18); v = 0; } papan.rotation.z = atan(sl);
        isi.forEach((k, i) => { k.t = max(0, min(1, k.t + (i < n ? dt * 2.4 : -dt * 4))); o.position.set(k.x, k.y + (1 - k.t * k.t) * 4, 0); o.scale.setScalar(k.t > .01 ? 1 : 0); o.updateMatrix(); kotak.setMatrixAt(i, o.matrix); }); kotak.instanceMatrix.needsUpdate = true; }
    };
  })();

  /* ---------- boling raksasa ---------- */
  const boling = (() => {
    const B = A.boling, g = wadah('boling'), pasang = pemasang(g), kayu = tekstur(256, 256, (k, w, h) => { for (let i = 0; i < 8; i++) { k.fillStyle = ['#e9b877', '#dda763', '#f0c48c'][i % 3]; k.fillRect(i * 32, 0, 32, h); k.fillStyle = 'rgba(90,50,20,.35)'; k.fillRect(i * 32, 0, 2, h); } }); pasang(new THREE.PlaneGeometry(6.4, 16.4).rotateX(-PI / 2), S(0xffffff, .28, { map: kayu.t }), false).position.set(B.x, .03, -24.6); for (const a of [1, -1]) pasang(new THREE.CapsuleGeometry(.24, 15.8, 6, 12).rotateX(PI / 2), S(a > 0 ? 0xff7fb0 : 0x3a86d8, .4)).position.set(B.x + a * 3.35, .24, -24.6);
    const bola = pasang(new THREE.SphereGeometry(B.r, 32, 22), S(0x5b3fc4, .12, { metalness: .15 })); for (const [a, b] of [[0, .25], [-.3, -.1], [.3, -.1]]) { const o = pasang(new THREE.SphereGeometry(.13, 12, 8), S(0x140f24, .4), false, bola); o.position.set(a, .9, b).setLength(B.r - .04); }
    const putar = t => new THREE.LatheGeometry(t.map(([r, y]) => new THREE.Vector2(r, y)), 18), badan = new THREE.InstancedMesh(putar([[0, 0], [.2, 0], [.33, .4], [.34, .62], [.22, 1.05], [.15, 1.25], [.2, 1.48], [.17, 1.66], [0, 1.74]]), S(0xfffaf0, .2), 10), pita = new THREE.InstancedMesh(putar([[.232, 1.02], [.2, 1.12]]), S(0xe0454f, .35, { side: THREE.DoubleSide }), 10); badan.castShadow = true; badan.frustumCulled = pita.frustumCulled = false; g.add(badan, pita);
    let pin = [], b, isi = 10, diam = 9; const o = new THREE.Object3D(), q = new THREE.Quaternion(), s = V(0, 0, 0);
    // n: 6 atau 10 pin, disusun segitiga.
    const siap = (n = 10) => { isi = n; pin = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) if (pin.length < n) pin.push({ x: B.x + (i - r / 2) * 1.12, z: B.pin - r * 1, u: 0, a: 0, vx: 0, vz: 0 }); b = { x: B.x, z: B.bola, vx: 0, vz: 0 }; bola.quaternion.identity(); diam = 9; }; siap();
    const jatuhkan = (p, vx, vz) => { if (p.u) return; p.u = .001; p.vx = vx; p.vz = vz; p.a = Math.atan2(-vz, vx); nada(900 + random() * 500, .06); hembus(2400, .1, .16, 900); };
    return { siap, isi: () => isi, jatuh: () => pin.filter(p => p.u).length, bola: () => b, digulirkan: () => b.z < B.bola - .4, tenang: () => diam > .5, maju(dt, Q) {
      if (dt <= 0) return; const dekat = abs(Q.x - B.x) < 4 && Q.z < -14, dx = b.x - Q.x - cos(Q.a) * .5, dz = b.z - Q.z + sin(Q.a) * .5, d = hypot(dx, dz) || 1; if (dekat && d < B.r + .85) { const f = Q.vx * dx / d + Q.vz * dz / d, sb = b.vx * dx / d + b.vz * dz / d; if (f > sb) { b.vx += dx / d * (f - sb) * 1.35; b.vz += dz / d * (f - sb) * 1.35; for (const k of ['v', 'vx', 'vz']) Q[k] *= .8; nada(120, .2); hembus(300, .2, .3, 90); arena.goncang(.25); } b.x = Q.x + cos(Q.a) * .5 + dx / d * (B.r + .85); b.z = Q.z - sin(Q.a) * .5 + dz / d * (B.r + .85); }
      const v = hypot(b.vx, b.vz); if (v > .02) { b.x += b.vx * dt; b.z += b.vz * dt; const k = exp(-dt * .22); b.vx *= k; b.vz *= k; s.set(b.vz, 0, -b.vx).normalize(); bola.quaternion.premultiply(q.setFromAxisAngle(s, v * dt / B.r)); if (abs(b.x - B.x) > 2.05) { b.x = B.x + sign(b.x - B.x) * 2.05; b.vx *= -.5; } if (b.z < -32.6) { b.z = -32.6; b.vz *= -.2; } if (b.z > -17.6) { b.z = -17.6; b.vz *= -.3; } } bola.position.set(b.x, B.r, b.z); diam = v > .45 && b.z > -32.4 || pin.some(p => p.u && p.u < 1) ? 0 : diam + dt;
      for (let i = 0; i < 10; i++) { const p = pin[i]; if (!p) { o.scale.setScalar(0); o.updateMatrix(); badan.setMatrixAt(i, o.matrix); pita.setMatrixAt(i, o.matrix); continue; } if (!p.u) { const ex = p.x - b.x, ez = p.z - b.z, e = hypot(ex, ez); if (e < B.r + .3 && v > .5) jatuhkan(p, ex / e * v * .5 + b.vx * .35, ez / e * v * .5 + b.vz * .35); else if (hypot(p.x - Q.x, p.z - Q.z) < 1.05) jatuhkan(p, Q.vx * .8, Q.vz * .8); else for (const r of pin) if (r.u > .25 && r.u < 1 && hypot(r.vx, r.vz) > .8) { const fx = p.x - r.x, fz = p.z - r.z, f = hypot(fx, fz); if (f < .62 || f < 1.5 && (fx * r.vx + fz * r.vz) / f / hypot(r.vx, r.vz) > .86) jatuhkan(p, r.vx * .7, r.vz * .7); } } else { p.u = min(1, p.u + dt * 2.6); p.x += p.vx * dt; p.z = max(-33.4, p.z + p.vz * dt); const k = exp(-dt * 2.2); p.vx *= k; p.vz *= k; }
        o.scale.setScalar(1); o.position.set(p.x, .03 + .3 * sin(p.u * PI / 2), p.z); o.quaternion.setFromAxisAngle(s.set(-sin(p.a), 0, -cos(p.a)), p.u ** 1.6 * PI / 2 * .98); o.updateMatrix(); badan.setMatrixAt(i, o.matrix); pita.setMatrixAt(i, o.matrix); } badan.instanceMatrix.needsUpdate = pita.instanceMatrix.needsUpdate = true;
    } };
  })();

  /* ---------- jalan piano ---------- */
  const piano = (() => {
    const N = A.piano, g = wadah('piano'), pasang = pemasang(g), tuts = []; pasang(new THREE.BoxGeometry(N.kolom * 3 + .5, .1, N.jarak * N.baris + .4), S(TINTA, .5), false).position.set(N.x, .0, N.awal - N.jarak * (N.baris - 1) / 2);
    const geo = new THREE.BoxGeometry(N.kolom - .16, .18, N.jarak - .18), rumah = new THREE.InstancedMesh(geo, S(0xffffff, .35), N.baris * 3), o = new THREE.Object3D(), c = new THREE.Color(), putih = new THREE.Color(0xffffff); rumah.receiveShadow = true; rumah.frustumCulled = false; g.add(rumah); for (let i = 0; i < N.baris; i++) for (let k = 0; k < 3; k++) tuts.push({ i, k, m: 0, u: 0, ajak: 0, x: N.x + (k - 1) * N.kolom, z: N.awal - i * N.jarak, tekan: false });
    const alat = { tuts, saat: null, z: i => N.awal - i * N.jarak,
      // susunan[baris][kolom] = nomor nada
      atur(susunan) { tuts.forEach(t => { t.m = susunan[t.i][t.k]; t.ajak = 0; }); }, cari: (i, m) => tuts.find(t => t.i === i && t.m === m), ajak(i, m = -1) { tuts.forEach(t => { t.ajak = t.i === i && (m < 0 || t.m === m) ? 1 : 0; }); },
      bunyi(k) { k.u = 1; nada(NADA[k.m][2], .45); nada(NADA[k.m][2] * 2, .3); }, jam: 0,
      maju(dt, Q) { alat.jam += dt; const dekat = abs(Q.x - N.x) < 5; tuts.forEach((k, n) => { const diatas = dekat && abs(Q.x - k.x) < N.kolom / 2 && abs(Q.z - k.z) < N.jarak / 2 && Q.y < .3; if (diatas && !k.tekan) { alat.bunyi(k); alat.saat?.(k); } k.tekan = diatas; k.u = max(diatas ? .55 : 0, k.u - dt * 1.5); const e = max(k.u, k.ajak * (.28 + .22 * sin(alat.jam * 6))); o.position.set(k.x, .06 - .05 * k.u, k.z); o.updateMatrix(); rumah.setMatrixAt(n, o.matrix); rumah.setColorAt(n, c.set(NADA[k.m][1]).lerp(putih, e * .62)); }); rumah.instanceMatrix.needsUpdate = rumah.instanceColor.needsUpdate = true; } };
    alat.atur([[0, 1, 2], [2, 1, 0], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0]]); return alat;
  })();

  /* ---------- lapangan huruf: jejak ban menulis ---------- */
  const huruf = (() => {
    const H = A.huruf, g = wadah('huruf'), pasang = pemasang(g), U = 50, c = tekstur(H.l * U, H.t * U, () => {}), k = c.t.image.getContext('2d'), P2 = (x, z) => [(x + H.l / 2) * U, (z + H.t / 2) * U]; let lalu = null, tempuh = 0;
    pasang(new THREE.PlaneGeometry(H.l, H.t).rotateX(-PI / 2), S(0xffffff, .95, { map: c.t }), false).position.set(H.x, .028, H.z); for (const [x, z, l, t] of [[0, H.t / 2, H.l, .2], [0, -H.t / 2, H.l, .2], [H.l / 2, 0, .2, H.t], [-H.l / 2, 0, .2, H.t]]) pasang(new THREE.BoxGeometry(l + .2, .14, t + .2), S(0xff7a4d, .6), false).position.set(H.x + x, .04, H.z + z); gabung(g);
    const alat = { tulis: false, garis: null, titik: null,
      // h: huruf yang dituntun titik-titik, atau null untuk lapangan kosong.
      siap(h = null) {
        k.setLineDash([]); k.fillStyle = '#f3dba6'; k.fillRect(0, 0, H.l * U, H.t * U); k.strokeStyle = 'rgba(160,110,50,.18)'; k.lineWidth = 4; for (let i = 0; i < 22; i++) { k.beginPath(); for (let x = 0; x <= H.l * U; x += 20) k.lineTo(x, i * 25 + 5 * sin(x / 50 + i)); k.stroke(); } lalu = null; alat.garis = null; c.t.needsUpdate = true; if (!h) return null;
        const T = alat.garis = tarikan(h); T.titik = T.titik.map(([x, z, s]) => [x + H.x, z + H.z, s]); k.lineCap = k.lineJoin = 'round'; k.strokeStyle = '#fffdf5'; k.lineWidth = 86; k.beginPath(); for (const [x, z] of T.titik) k.lineTo(...P2(x - H.x, z - H.z)); k.stroke(); k.setLineDash([3, 27]); k.strokeStyle = '#b98a4a'; k.lineWidth = 10; k.stroke(); k.setLineDash([]);
        // Nomor di awal dan di setiap belokan, ditulis dari belakang supaya nomor 1 selalu terlihat.
        k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `800 34px ${HURUF}`; T.sudut.map((i, n) => [i, n]).reverse().forEach(([i, n]) => { const [x, z] = P2(T.titik[i][0] - H.x, T.titik[i][1] - H.z); k.fillStyle = n ? '#ff9a3c' : '#46a552'; k.beginPath(); k.arc(x, z, n ? 21 : 27, 0, 7); k.fill(); k.fillStyle = '#fff'; k.fillText(n + 1, x, z + 2); }); c.t.needsUpdate = true; return T;
      },
      maju(_, Q) { if (!alat.tulis || Q.terbang || abs(Q.x - H.x) > H.l / 2 || abs(Q.z - H.z) > H.t / 2) { lalu = null; return; } const p = P2(Q.x - H.x, Q.z - H.z); if (lalu && hypot(p[0] - lalu[0], p[1] - lalu[1]) < 5) return; if (lalu) { const G = (w, l, d) => { k.strokeStyle = w; k.lineWidth = l; k.lineCap = d ? 'butt' : 'round'; k.setLineDash(d ? [4, 9] : []); k.lineDashOffset = -tempuh; k.beginPath(); k.moveTo(...lalu); k.lineTo(...p); k.stroke(); }; G('#2f7fe0', 52); G('rgba(20,40,110,.5)', 52, 1); k.setLineDash([]); tempuh += hypot(p[0] - lalu[0], p[1] - lalu[1]); } lalu = p; c.t.needsUpdate = true; }
    }; alat.siap(); return alat;
  })();
  return { jungkat, boling, piano, huruf };
}

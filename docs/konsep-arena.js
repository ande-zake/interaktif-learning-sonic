// Contoh 3D untuk rancangan Arena Raksasa (docs/konsep-arena-luas.html). Hanya contoh: permainan yang sudah tayang tidak memakai berkas ini.
// Truk, pegas, mobil penyok, dan kepala naga memakai modul permainan yang asli, jadi ukuran dan lompatannya bisa dipercaya.
import * as THREE from 'three';
import { buatArena, V, S, tenang } from '../js/arena3d.js';
import { mobilDipilih, buatMobil } from '../js/mobil3d.js';
import { buatEfek, pasangNos } from '../js/efek3d.js';
import { buatBerat, GRAV } from '../js/berat3d.js';
import { buatRemuk, WARNA_MOBIL } from '../js/remuk3d.js';
import { buatRintang } from '../js/rintang3d.js';
import { buatPenonton } from '../js/penonton3d.js';
import { tekstur } from '../js/panggung3d.js';
import { teksturButir } from '../js/medan3d.js';
import { bendaPola } from '../js/misi3d.js';
import { nada, hembus, brak } from '../js/suara3d.js';
import { A, tanah, gundukan, zMobil, landai, LOMPAT, RAMPA, JALAN, keJalan } from './konsep-ukuran.js';
import { buatTempatBaru, NADA } from './konsep-tempat.js';

const { PI, sin, cos, abs, min, max, hypot, exp, sqrt, sign, random } = Math, $ = id => document.getElementById(id), SK = .5;

/* ---------- arena ---------- */
function keliling(a, b, r, n = 14) { const T = [], sudut = (x, z, d) => { for (let i = 0; i <= n; i++) { const w = d + i / n * PI / 2; T.push([x + r * cos(w), z + r * sin(w), cos(w), sin(w)]); } }; sudut(a - r, b - r, 0); sudut(-a + r, b - r, PI / 2); sudut(-a + r, -b + r, PI); sudut(a - r, -b + r, PI * 1.5); T.push(T[0]); return T; }
function tarik(T, penampang, warna) {
  const pos = [], col = [], idx = [], c = new THREE.Color(); for (let j = 1; j < penampang.length; j++) { c.set(warna(j - 1)); const o = pos.length / 3; T.forEach(([x, z, u, w]) => { for (const [d, y] of [penampang[j - 1], penampang[j]]) { pos.push(x + u * d, y, z + w * d); col.push(c.r, c.g, c.b); } }); for (let i = 0; i < T.length - 1; i++) { const k = o + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buatApi(g, N, letak, besar = 1) {
  const lidah = new THREE.LatheGeometry([[0, -.12], [.13, -.06], [.17, .08], [.13, .28], [.06, .5], [0, .68]].map(([q, y]) => new THREE.Vector2(q, y)), 10), M = new THREE.Matrix4(), q = new THREE.Quaternion(), P = V(0, 0, 0), uk = V(1, 1, 1), Z = V(0, 0, 1);
  const lapis = [[0xff5a12, 1, .8], [0xffd23c, .62, 1]].map(([w, k, o]) => { const m = new THREE.InstancedMesh(lidah, new THREE.MeshBasicMaterial({ color: w, transparent: true, depthWrite: false, opacity: o, fog: false }), N); m.renderOrder = k < 1 ? 3 : 2; m.userData.k = k; m.frustumCulled = false; g.add(m); return m; });
  return (t, nyala) => { for (const m of lapis) { m.visible = nyala > .02; if (m.visible) { for (let i = 0; i < N; i++) { const k = m.userData.k * besar, f = tenang ? 1 : .85 + .3 * sin(t * 9 + i * 2.7) + .16 * sin(t * 14 + i * 5.1); q.setFromAxisAngle(Z, letak(i, P)); m.setMatrixAt(i, M.compose(P, q, uk.set(k * 1.2 * min(1, nyala), k * f * nyala, k * 1.2 * min(1, nyala)))); } m.instanceMatrix.needsUpdate = true; } } };
}
function buatTempat(arena) {
  const { scene } = arena, g = new THREE.Group(), RUANG = {}; scene.add(g);
  // Setiap tempat punya kelompoknya sendiri, jadi yang jauh dari kamera tidak ikut digambar.
  const LETAK = { naga: [A.naga.x, A.naga.z, 8], cincin: [3.7, -11.5, 9], mobil: [A.mobil.x, -2, 7], cuci: [A.cuci.sabun, A.cuci.z, 9], hiu: [A.hiu.x, A.hiu.z, 8], lava: [-22, -23, 11], jungkat: [2, -28, 7], boling: [24, -24, 10], piano: [24, -5, 9], huruf: [24, 10, 8], kiri: [-37, -9, 16], kanan: [37, -9, 16] }, ruang = n => RUANG[n] ||= g.add(new THREE.Group()) && g.children.at(-1); const pasang = (geo, mat, bayang = false, induk = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.receiveShadow = true; induk.add(m); return m; };
  const [bx, bz] = A.batas, lantai = new THREE.PlaneGeometry(69, 55, 276, 220).rotateX(-PI / 2).translate(0, 0, A.tengah), p = lantai.attributes.position, warna = [], c = new THREE.Color(), dasar = new THREE.Color(0xa8703f), muda = new THREE.Color(0xe7bd84), tepi = new THREE.Color(0x7d4c27);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let h = gundukan(x, z); const ux = abs(x) - bx + 3.65, uz = abs(z - A.tengah) - bz + 3.65; if ((ux > 0 && uz > 0 ? hypot(ux, uz) : max(ux, uz)) > 5.3) h = -.5; p.setY(i, h); const d = keJalan(x, z), j = THREE.MathUtils.smoothstep(1.75 - d, 0, .3), k = exp(-(((d - 1.85) / .16) ** 2)); c.copy(dasar).lerp(muda, max(j * .7, min(.3, h * .3))).lerp(tepi, k * .5 + .3 * j * exp(-(((d - .5) / .2) ** 2))); warna.push(c.r, c.g, c.b); }
  lantai.setAttribute('color', new THREE.Float32BufferAttribute(warna, 3)); lantai.computeVertexNormals(); const butir = teksturButir().clone(); butir.repeat.set(16, 13); butir.needsUpdate = true; pasang(lantai, S(0xffffff, .95, { map: butir, vertexColors: true })); pasang(new THREE.CircleGeometry(170, 48).rotateX(-PI / 2).translate(0, -.3, 0), S(0x74ad58, .95));
  const h = new THREE.Group(); h.position.z = A.tengah; g.add(h); const T = keliling(bx + 1.35, bz + 1.35, 5), bahan = o => S(0xffffff, .7, { vertexColors: true, side: THREE.DoubleSide, ...o });
  pasang(tarik(T, [[0, -.1], [0, .8]], () => 0x0d8f80), bahan(), true, h); pasang(tarik(T, [[0, .8], [-.12, .9], [-.05, 1.06], [.15, 1.12], [.4, 1.06], [.46, .9], [.4, -.1]], () => 0xffc93c), bahan({ roughness: .4 }), false, h);
  const undak = [[.9, 0]]; for (let i = 0; i < 4; i++) undak.push([.9 + i * 1.02, .5 + i * .62], [1.92 + i * 1.02, .5 + i * .62]); undak.push([4.98, 4.2]);
  const belakang = T.slice(0, -1).filter(([, z]) => z < 0).sort((q, r) => { const s = ([x, z]) => Math.atan2(x, -z); return s(q) - s(r); }); belakang.unshift([-bx - 1.35, 17, -1, 0]); belakang.push([bx + 1.35, 17, 1, 0]); pasang(tarik(belakang, undak, i => [0xfff3da, 0x2f9e8f][(i >> 1) % 2]), bahan(), true, h);
  const orang = []; for (let b = 0; b < 4; b++) { let sisa = b * .37; for (let i = 1; i < belakang.length; i++) { const P = belakang[i - 1], Q = belakang[i], d = 1.4 + b * 1.02, x0 = P[0] + P[2] * d, z0 = P[1] + P[3] * d, x1 = Q[0] + Q[2] * d, z1 = Q[1] + Q[3] * d, L = hypot(x1 - x0, z1 - z0); while (sisa < L) { const f = sisa / L, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if ((orang.length * 7 + b) % 9 && !(abs(x - 6) < 7.4 && z < 0 && b > 1)) orang.push({ x, y: .5 + b * .62, z, putar: Math.atan2(-x * .8, -z + 2) }); else orang.push(null); sisa += 1.2; } sisa -= L; } }
  const duduk = orang.filter(Boolean), bagian = [['kiri', o => o.x < -bx && o.z > -bz], ['kanan', o => o.x > bx && o.z > -bz], ['', o => o.z <= -bz]].map(([n, f]) => { const e = new THREE.Group(); e.position.z = A.tengah; (n ? ruang(n) : g).add(e); return buatPenonton(e, duduk.filter(f), tenang); }), penonton = { jumlah: duduk.length, maju: (...a) => bagian.forEach(b => b.maju(...a)) };
  const layar = tekstur(1024, 384, (k, w, t) => { const a = k.createLinearGradient(0, 0, 0, t); a.addColorStop(0, '#2b2350'); a.addColorStop(1, '#4a3b8f'); k.fillStyle = a; k.fillRect(0, 0, w, t); k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '140px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; k.fillText('🔥🐉🚗', w / 2, t * .36); k.font = '800 78px ui-rounded,"Nunito","Trebuchet MS",sans-serif'; k.fillStyle = '#ffd23f'; k.fillText('ARENA RAKSASA', w / 2, t * .78); }), zl = -bz - 6.4;
  pasang(new THREE.BoxGeometry(14.6, 5.9, .4).translate(6, 6.6, zl - .25), S(0x2b2350, .5), true, h); pasang(new THREE.PlaneGeometry(13.9, 5.21).translate(6, 6.6, zl), new THREE.MeshBasicMaterial({ map: layar.t, fog: false }), false, h);

  /* landaian dan lingkaran api */
  const C = A.cincin, M = A.mobil, kuning = S(0xffc93c, .5), garis = S(0x2b2350, .6), besi = S(0x5a4650, .45, { metalness: .5, emissive: 0xff4a00, emissiveIntensity: .35 }), putih = S(0xf4efe2, .7), W = A.setengah * 2;
  const buatLandai = (n, r) => { const L = abs(r.bibir - r.kaki), b = new THREE.Shape(), mundur = r.bibir < r.kaki; b.moveTo(0, 0); for (let i = 1; i <= 18; i++) b.lineTo(L * i / 18, r.t * landai(i / 18)); b.lineTo(L, 0); const e = new THREE.Group(); if (r.s === 'z') { e.position.set(r.c, 0, r.kaki); e.rotation.y = mundur ? PI / 2 : -PI / 2; } else { e.position.set(r.kaki, 0, r.c); e.rotation.y = mundur ? PI : 0; } ruang(n).add(e); pasang(new THREE.ExtrudeGeometry(b, { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2), kuning, true, e); for (let i = 0; i < 4; i++) { const u = .3 + i * .19, o = pasang(new THREE.BoxGeometry(.24, .02, W - .06), garis, false, e); o.position.set(L * u, r.t * landai(u) + .008, 0); o.rotation.z = Math.atan(r.t * 1.6 * u ** .6 / L); } };
  for (const r of RAMPA) buatLandai(r.s === 'x' ? 'lava' : r.c === M.x ? 'mobil' : 'cincin', r);
  const cincin = C.x.map(x => {
    const e = new THREE.Group(); e.position.set(x, 0, C.z); ruang('cincin').add(e);
    pasang(new THREE.TorusGeometry(C.r, .11, 14, 56).translate(0, C.y, 0), besi, true, e); for (const a of [1, -1]) pasang(new THREE.CylinderGeometry(.1, .16, C.y, 12).translate(a * (C.r + .06), C.y / 2, 0), putih, true, e);
    const maju = buatApi(e, 28, (i, P) => { const a = i / 28 * PI * 2; P.set(cos(a) * (C.r + .02), C.y + sin(a) * (C.r + .02), 0); return Math.atan2(-cos(a), sin(a) * .75 + .55); });
    const muka = tekstur(192, 192, () => {}), papan = new THREE.Group(); papan.position.set(0, C.y + C.r + 1.25, 0); e.add(papan); pasang(new THREE.BoxGeometry(1.42, 1.42, .16), S(0x2b2350, .5), true, papan); for (const a of [1, -1]) { const m = pasang(new THREE.PlaneGeometry(1.32, 1.32), new THREE.MeshStandardMaterial({ map: muka.t, roughness: .6 }), false, papan); m.position.z = a * .09; m.rotation.y = a < 0 ? PI : 0; }
    return { x, e, maju, muka, papan, nyala: 1, letup: 0 };
  });

  /* naga raksasa: kepala dari Sirkuit, diperbesar, dengan sayap dan cakar */
  const rintang = (n, jenis, x, z, mx, mz, s) => { const r = buatRintang(ruang(n), { isi: [[jenis, 0]], panjang: 1, di: (_, O) => { O.p.set(x, 0, z); O.maju.set(mx, 0, mz); O.atas.set(0, 1, 0); return O; } }, { tenang, naga: 0x39a845 }).daftar[0]; r.g.scale.setScalar(s); return r; }, N = A.naga, r = rintang('naga', 'naga', N.x, N.z, 0, -1, N.s);
  const H = A.hiu, rh = rintang('hiu', 'hiu', H.x, H.z, 0, -1, H.s), ra = rintang('cuci', 'air', A.cuci.air, A.cuci.z, 1, 0, 1.55), airMat = []; rh.kepalaHiu.position.y = .25; ra.g.traverse(o => { if (o.material?.uniforms?.t) airMat.push(o.material); });
  const hiu = { buka: 1, u: 1, gigit() { hembus(500, .2, .3, 120); nada(90, .15); }, maju(dt) { hiu.u += (hiu.buka - hiu.u) * (1 - exp(-dt * (hiu.buka ? 8 : 13))); rh.kepalaHiu.userData.atas.rotation.z = (1 - hiu.u) * .3 - .02; rh.lampu(hiu.buka > .5); } };
  const kulit = S(0x2f9340, .45), selaput = S(0xffb53d, .55, { side: THREE.DoubleSide }), gading = S(0xfff6dd, .35), sayap = [1, -1].map(a => {
    const w = new THREE.Group(); w.position.set(1.5, 2.6, a * 1.45); r.kepala.add(w); const jari = [[-.9, 2.9, 1.3], [-.2, 2.5, 2.5], [.9, 1.5, 3.1], [1.7, .3, 2.6]], b = new THREE.BufferGeometry(), pos = [0, 0, 0, ...jari.flatMap(([x, y, z], i) => { const n = jari[i + 1]; return n ? [x, y, z * a, (x + n[0]) * .4, (y + n[1]) * .4, (z + n[2]) * .4 * a] : [x, y, z * a]; })]; b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); b.setIndex(Array.from({ length: jari.length * 2 - 2 }, (_, i) => [0, i + 1, i + 2]).flat()); b.computeVertexNormals(); pasang(b, selaput, true, w);
    for (const [x, y, z] of jari) { const d = V(x, y, z * a), L = d.length(), o = pasang(new THREE.CylinderGeometry(.03, .11, L, 10).translate(0, L / 2, 0), kulit, true, w); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } return w;
  });
  for (const a of [1, -1]) { const o = pasang(new THREE.SphereGeometry(1, 28, 18).scale(1.05, .5, .62), kulit, true, r.kepala); o.position.set(-2.3, .32, a * 2.5); for (const k of [-1, 0, 1]) { const q = pasang(new THREE.ConeGeometry(.15, .6, 14).rotateZ(PI / 2), gading, true, r.kepala); q.position.set(-3.4, .22, a * 2.5 + k * .36); } }
  const bahanNaga = new Set(); r.kepala.traverse(o => { if (o.isMesh) { o.material.transparent = true; bahanNaga.add(o.material); } });
  const kata = tekstur(640, 256, () => {}), gelembung = pasang(new THREE.PlaneGeometry(5.4, 2.16), new THREE.MeshBasicMaterial({ map: kata.t, transparent: true, fog: false, depthWrite: false }), false, ruang('naga')); gelembung.position.set(N.x, 9.1, N.z + 2); gelembung.receiveShadow = false; gelembung.renderOrder = 4;
  const naga = { nyala: 1, tembus: 0, kunyah: 0, maju(dt, t, Q) {
    const dalam = abs(Q.x - N.x) < 2 && Q.z < N.mulut + 1.2 && Q.z > N.leher - .8, dekat = abs(Q.x - N.x) < 2 && Q.z < N.mulut + 6 && Q.z > N.leher; naga.nyala += ((dekat ? 0 : 1) - naga.nyala) * (1 - exp(-dt * 5)); const tertutup = dalam && Q.z < N.mulut - 3 || Q.z < N.leher + 3 && abs(Q.x - N.x) < 7; naga.tembus += ((tertutup ? 1 : 0) - naga.tembus) * (1 - exp(-dt * 5)); naga.kunyah += ((dalam ? 1 : 0) - naga.kunyah) * (1 - exp(-dt * 7)); r.pagar(t, naga.nyala, tenang);
    for (const m of bahanNaga) m.opacity = 1 - .55 * naga.tembus; const k = tenang ? 0 : 1; r.kepala.scale.set(1, 1 + k * (.012 * sin(t * 1.7) + .03 * naga.kunyah * sin(t * 15)), 1 + k * .03 * naga.kunyah * sin(t * 15 + 2)); sayap.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * k * (.1 * sin(t * 1.5) + .16 * naga.kunyah * sin(t * 9)); }); return dalam;
  } };
  const baru = buatTempatBaru(ruang, arena.efek, arena);
  const saring = (x, z, semua, tutup) => { for (const n in RUANG) { const [a, b, q] = LETAK[n]; RUANG[n].visible = semua || abs(a - x) < q + 17 && b - z < q + 9 && z - b < 34 + q; } if (tutup) RUANG[tutup].visible = false; };
  return { ...baru, hiu, saring, RUANG, airMaju: t => { for (const m of airMat) m.uniforms.t.value = tenang ? 0 : t; }, penonton, cincin, naga, gelembung, kata, lampu: scene.children.find(o => o.isDirectionalLight) };
}

/* ---------- denah dari ukuran yang sama ---------- */
function gambarDenah() {
  const [bx, bz] = A.batas, C = A.cincin, M = A.mobil, N = A.naga, H = A.hiu, L = A.lava, J = A.jungkat, B = A.boling, P = A.piano, F = A.huruf, K = A.cuci, z0 = A.tengah - bz - 1.4;
  const no = (x, z, n) => `<circle cx="${x}" cy="${z}" r="1.7" fill="#2b2350" stroke="#fffaf0" stroke-width=".25"/><text x="${x}" y="${z + .72}" class="no">${n}</text>`, kotak = (x, z, l, t, w, r = 0, o = '') => `<rect x="${x - l / 2}" y="${z - t / 2}" width="${l}" height="${t}" rx="${r}" fill="${w}" ${o}/>`, garis = 'stroke="#2b2350" stroke-width=".18"';
  const landaian = RAMPA.map(r => { const l = abs(r.bibir - r.kaki), m = (r.bibir + r.kaki) / 2; return r.s === 'z' ? kotak(r.c, m, 2.7, l, '#ffc93c', 0, garis) : kotak(m, r.c, l, 2.7, '#ffc93c', 0, garis); }).join('');
  $('denah').innerHTML = `<svg viewBox="${-bx - 1.8} ${z0 - .4} ${bx * 2 + 3.6} ${bz * 2 + 3.6}" role="img" aria-label="Denah arena dari atas dengan sebelas tempat bernomor"><rect x="${-bx - 1.35}" y="${z0}" width="${bx * 2 + 2.7}" height="${bz * 2 + 2.8}" rx="5" fill="#a8703f" stroke="#0d8f80" stroke-width=".9"/><path d="${JALAN.map(([a, b, c, d]) => `M${a} ${b}L${c} ${d}`).join('')}" stroke="#e7bd84" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    <rect x="${-A.lama[0]}" y="${A.halaman[1] - A.lama[1] + .4}" width="${A.lama[0] * 2}" height="${A.lama[1] * 2 - .4}" rx="3" fill="none" stroke="#fffaf0" stroke-width=".28" stroke-dasharray="1 .8"/>
    <ellipse cx="0" cy="${A.halaman[1] + 2.4}" rx="8" ry="4.6" fill="#8f5426" opacity=".55"/>${[[-4.6, 4.6], [-2, 8.6], [2.4, 4.4], [5, 7.6], [-5.4, 8]].map(([x, z]) => kotak(x, z, 1.4, 1.4, '#e0a05c', 0, 'stroke="#5c3413" stroke-width=".16"')).join('')}
    <path d="M${L.x} ${L.gunung[1]}V-15.6" stroke="#ff5a12" stroke-width="3.4" stroke-linecap="round"/><path d="M${L.x} ${L.gunung[1]}V-15.8" stroke="#ffb02c" stroke-width="1.2" stroke-linecap="round"/><circle cx="${L.gunung[0]}" cy="${L.gunung[1]}" r="5.4" fill="#4b3a44" ${garis}/><circle cx="${L.gunung[0]}" cy="${L.gunung[1]}" r="1.7" fill="#ff5a12"/>
    ${landaian}${C.x.map(x => `<path d="M${x - 1.7} ${C.z}H${x + 1.7}" stroke="#ff5a12" stroke-width=".9" stroke-linecap="round"/><path d="M${x - 1.5} ${C.z}H${x + 1.5}" stroke="#ffd23c" stroke-width=".35" stroke-linecap="round"/>`).join('')}${[0, 1, 2, 3].map(i => kotak(M.x, zMobil(i), 2, .88, WARNA_MOBIL[i], .3, garis)).join('')}
    <path d="M${N.x - 2.6} ${N.mulut}Q${N.x - 4} ${N.z} ${N.x - 2.4} ${N.leher}H${N.x + 2.4}Q${N.x + 4} ${N.z} ${N.x + 2.6} ${N.mulut}Z" fill="#39a845" ${garis}/>${[-1.9, 1.9].map(a => `<circle cx="${N.x + a}" cy="-9.4" r=".62" fill="#fff"/><circle cx="${N.x + a}" cy="-9.1" r=".3" fill="#15101f"/>`).join('')}
    <ellipse cx="${H.x}" cy="${H.z}" rx="5.3" ry="5" fill="#2fa7d8" ${garis}/><path d="M${H.x - 2.4} ${H.z + 3.6}Q${H.x - 3.4} ${H.z - 2} ${H.x} ${H.z - 4.6}Q${H.x + 3.4} ${H.z - 2} ${H.x + 2.4} ${H.z + 3.6}Z" fill="#3f7fb0" ${garis}/>
    <ellipse cx="${K.lumpur}" cy="${K.z}" rx="2.6" ry="2" fill="#4a2a14"/>${kotak(K.sabun, K.z, 3.2, 4.6, '#ff9fc4', .5, garis)}${kotak(K.air, K.z, 1.6, 4.8, '#6cc7ea', .5, garis)}
    ${kotak(J.x, J.z, J.L * 2, 2.6, '#ff7a4d', .2, garis)}${kotak(J.x, J.z, .7, 3.4, '#2b2350')}${kotak(B.x, -24.6, 6.4, 16.4, '#e9b877', .3, garis)}<circle cx="${B.x}" cy="${B.bola}" r="1.05" fill="#5b3fc4" ${garis}/>${[0, 1, 2, 3].flatMap(r => Array.from({ length: r + 1 }, (_, i) => `<circle cx="${B.x + (i - r / 2) * 1.12}" cy="${B.pin - r}" r=".36" fill="#fffaf0" stroke="#e0454f" stroke-width=".18"/>`)).join('')}
    ${Array.from({ length: P.baris }, (_, i) => [0, 1, 2].map(k => kotak(P.x + (k - 1) * P.kolom, P.awal - i * P.jarak, 2.2, 2.4, NADA[(i * 2 + k) % 3][1], .3)).join('')).join('')}${kotak(F.x, F.z, F.l, F.t, '#f3dba6', .3, 'stroke="#ff7a4d" stroke-width=".3"')}<text x="${F.x}" y="${F.z + 3.1}" class="hurufdenah">S</text>
    ${no(-9.8, 7, 1)}${no(C.x[0] - 3, C.z, 2)}${no(N.x, -14, 3)}${no(M.x, -8.6, 4)}${no(K.sabun, K.z, 5)}${no(H.x, H.z, 6)}${no(-26.6, -23, 7)}${no(J.x, J.z - 3.4, 8)}${no(B.x - 5, -24, 9)}${no(P.x - 5.4, -5, 10)}${no(F.x - 7.4, 12.4, 11)}</svg>`;
}

/* ---------- main ---------- */
export function mulai() {
  gambarDenah(); const arena = buatArena({ luas: 16, polos: true, kabut: [90, 210] }), { scene, kamera, lihat } = arena, id = mobilDipilih(), truk = buatMobil(id), mobil = new THREE.Group(); truk.mobil.scale.setScalar(SK); mobil.add(truk.mobil); scene.add(mobil);
  const efek = arena.efek = buatEfek(scene, kamera, arena.renderer, tenang), T = buatTempat(arena), nos = pasangNos(truk), R = buatRemuk(scene, tanah, { efek, tenang, batas: [A.batas[0] + .7, A.batas[1] + 9.7] }), Q = buatBerat({ permukaan: (x, z) => max(R.permukaan(x, z), T.jungkat.tinggi(x, z)), injak: R.injak }), yBadan = truk.badan.position.y;
  { const c = T.lampu.shadow.camera; Object.assign(c, { near: -40, far: 80 }); c.updateProjectionMatrix(); T.lampu.shadow.mapSize.set(2048, 2048); }
  const batu = bendaPola('batu'); let rute = [], ke = 0, mode = '', tunggu = 0, lambat = 1, api = 0, tuju = null, gas = 4, jam = 0, tembusCincin = null, kotor = 0, sabun = 0, rem = null; const catatan = { lompatan: [], puncak: 0, cincin: [], waktu: 0 };
  const mukaCincin = isi => T.cincin.forEach((c, i) => { const g = c.muka.t.image.getContext('2d'); g.save(); isi[i].gambar(g, 192); g.restore(); c.muka.t.needsUpdate = true; });
  const bicaraNaga = isi => { const c = T.kata.t.image, g = c.getContext('2d'); g.clearRect(0, 0, 640, 256); g.fillStyle = '#fffaf0'; g.strokeStyle = '#2b2350'; g.lineWidth = 10; g.beginPath(); g.roundRect(12, 12, 616, 188, 60); g.fill(); g.stroke(); g.beginPath(); g.moveTo(270, 196); g.lineTo(320, 246); g.lineTo(366, 196); g.fill(); g.beginPath(); g.moveTo(270, 200); g.lineTo(320, 246); g.lineTo(366, 200); g.stroke(); g.font = '112px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b2350'; g.fillText(isi, 320, 114); T.kata.t.needsUpdate = true; };

  function isiMobil() { R.kosongkan(o => o.lajur); for (let i = 0; i < A.mobil.n; i++) { const o = R.tambah('mobil', A.mobil.x, zMobil(i), { s: 1, w: WARNA_MOBIL[i % 6], putar: i % 2 ? PI : 0 }); if (o) o.lajur = 1; } }
  function isiHalaman() {
    R.kosongkan(); for (const [x, z, n] of [[-4.6, 4, 3], [-3.6, 4.2, 2], [2, 4.4, 4], [3, 4.5, 3], [4.6, 7.6, 3], [-5, 7.8, 2], [0, 6.6, 2], [-8.4, 11.6, 3], [-7.4, 11.8, 2], [6.4, 12.6, 3], [-1, 12.8, 4], [0, 12.9, 2]]) R.menara(x, z, n, { s: .86 }); for (const [x, z] of [[-1.6, 9], [-.5, 9.1], [.6, 9]]) R.tambah('mobil', x, z, { s: .95, putar: PI / 2, w: WARNA_MOBIL[Math.floor(random() * 6)] });
    for (const [x, z] of [[6.4, 5], [7, 5.5], [-7.4, 6], [10.6, 12], [-4.6, 13.4]]) R.tambah('tong', x, z, { w: '#2f9e8f' }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) R.tambah('kerucut', A.naga.x + s * 2.6, -1 - i * 1.5); isiMobil();
  }

  /* lompatan: dibantu supaya selalu lewat tengah, tetapi mendaratnya tetap dihitung pegas */
  function lompatKe(x, z, a) {
    const y0 = Q.y, y1 = tanah(x, z), vy = sqrt(2 * GRAV * a), t = (vy + sqrt(max(0, vy * vy + 2 * GRAV * (y0 - y1)))) / GRAV; Q.vx = (x - Q.x) / t; Q.vz = (z - Q.z) / t; Q.lompat(vy, Q.a); const c = cos(Q.a) * .5, s = -sin(Q.a) * .5; Q.vMiring = ((tanah(x + c, z + s) - tanah(x - c, z - s)) * .8 - Q.miring) / t; api = 1; nos.letup(); hembus(700, .5, .25, 2200); nada(200, .14); nada(320, .2, .08); catatan.lompatan.push({ jauh: +hypot(z - Q.z, x - Q.x).toFixed(1), waktu: +t.toFixed(2), laju: +hypot(Q.vx, Q.vz).toFixed(1) });
  }
  let siap = true;
  function cekLompat() {
    if (Q.terbang) return; const hx = cos(Q.a), hz = -sin(Q.a); for (const L of LOMPAT) {
      const z = L.s === 'z', p = z ? Q.z : Q.x, q = z ? Q.x : Q.z, s = (p - L.bibir) * L.arah; if (abs(q - L.c) > 1 || s < -.5 || s > .4 || (z ? hz : hx) * L.arah < .8 || Q.v < .8) continue; if (!siap) return; siap = false;
      if (L.mobil) lompatKe(L.c, gas < A.mobil.n ? zMobil(gas) - .9 : zMobil(gas - 1) - 2.3, 1 + gas * .13); else lompatKe(z ? L.c : L.tuju, z ? L.tuju : L.c, L.a); if (!z) T.lava.letus(); return;
    } siap = true;
  }
  function terowongan(x, depan, belakang, lorong, lebar) { const d = Q.x - x; if (Q.z > depan + .6 || Q.z < belakang - .6 || abs(d) < lorong - .7) return; if (abs(d) < lorong + .1) Q.x = x + sign(d) * (lorong - .7); else if (abs(d) < lebar + .8) { if (Q.z > depan - .4) { Q.z = depan + .6; Q.vz = max(0, Q.vz); } else Q.x = x + sign(d) * (lebar + .8); } }
  function dinding() {
    const [bx, bz] = A.batas, N = A.naga, H = A.hiu, [gx, gz] = A.lava.gunung; Q.x = max(-bx, min(bx, Q.x)); if (abs(Q.z - A.tengah) > bz) { Q.z = A.tengah + bz * sign(Q.z - A.tengah); Q.vz *= -.1; } terowongan(N.x, N.mulut, N.leher, N.lorong, N.lebar); terowongan(H.x, H.z + 4.6, H.z - 4.6, 2.2, 3.6);
    const d = hypot(Q.x - gx, Q.z - gz); if (d < 6.4) { Q.x = gx + (Q.x - gx) / d * 6.4; Q.z = gz + (Q.z - gz) / d * 6.4; }
  }
  R.saatTruk = (o, keras) => { if (o.jenis.startsWith('kotak') && keras > 2) { R.pecah(o, V(Q.vx * .85, 0, Q.vz * .85), .8 + keras * .08); for (const k of ['v', 'vx', 'vz']) Q[k] *= .955; hembus(1700, .26, .2, 220); arena.goncang(.13); } };
  R.saatInjak = () => { brak(); arena.goncang(.22); for (const k of ['v', 'vx', 'vz']) Q[k] *= .86; };
  // Gumpalan lumpur dan busa yang menempel di truk.
  const noda = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 10, 8), S(0xffffff, .5), 54), oN = new THREE.Object3D(), wN = new THREE.Color(); noda.frustumCulled = false; mobil.add(noda);
  const gambarNoda = () => { noda.visible = kotor > .02; if (!noda.visible) return; for (let i = 0; i < 54; i++) { const a = i * 2.4, u = (i % 9) / 8, r = .5 + .12 * sin(i * 7); oN.position.set(-.85 + 1.7 * u, .32 + abs(sin(a)) * .72, cos(a) * r * 1.05); oN.scale.setScalar(kotor * (.7 + i % 4 * .3) * (1 + sabun * .5)); oN.updateMatrix(); noda.setMatrixAt(i, oN.matrix); noda.setColorAt(i, wN.set(0x4a2a14).lerp(putihN, sabun)); } noda.instanceMatrix.needsUpdate = noda.instanceColor.needsUpdate = true; }, putihN = new THREE.Color(0xffffff);

  /* ---------- rute contoh ---------- */
  const jalan = (x, z, v = 4.7, r = 1.1) => ({ x, z, v, r }), lajur = (x, z, v = 5) => ({ s: 'z', lajur: x, sampai: z, v }), lintas = (z, x, v = 5) => ({ s: 'x', lajur: z, sampai: x, v }), jeda = s => ({ jeda: s }), lalu = f => ({ f }), kata = (teks, ubin, i) => lalu(() => tulis(teks, ubin, i)), B1 = e => `<b>${e}</b>`;
  function tulis(teks, ubin = null, nyala = -1) { $('teks').textContent = teks; $('ubin').hidden = !ubin; if (ubin) $('ubin').replaceChildren(...ubin.map((u, i) => { const e = document.createElement('span'); e.innerHTML = u || '?'; e.className = (u ? '' : 'kosong') + (i === nyala ? ' nyala' : ''); return e; })); }
  const mulaiDi = (x, z, a, r) => { Q.taruh(x, z, a); siap = true; tuju = null; rute = r; ke = 0; tunggu = 0; kotor = sabun = 0; rem = null; T.huruf.tulis = false; T.hiu.buka = 1; T.jungkat.kotak(0); }, C = A.cincin.x, B = A.belakang, ANGKA = ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima'];
  let GESER = .45; const MODE = {
    keliling() { tulis('Sebelas tempat aksi dalam satu arena'); bicaraNaga('🍎🍌🍎❓'); T.boling.siap(); T.huruf.siap(); isiMobil(); mulaiDi(-3.9, 1.5, 0, []); },
    cincin() {
      const [a, b, c] = batu, u = [a.ubin, b.ubin, a.ubin, b.ubin]; mukaCincin([b, a, c]);
      mulaiDi(C[1], 1.5, PI / 2, [kata('Lanjutkan polanya! Lompati lingkaran berikutnya!', [...u, '', ''], 4), jeda(1.8), lajur(C[1], -19.5), lalu(() => { tulis(`${a.nama[0].toUpperCase() + a.nama.slice(1)}! Berikutnya apa?`, [...u, a.ubin, ''], 5); nada(659, .3); }), jalan((C[0] + C[1]) / 2, B - .9, 3.4), lajur(C[0], 0), lalu(() => { tulis('Polanya lengkap!', [...u, a.ubin, b.ubin]); nada(784, .4); arena.rayakan(V(Q.x, 2, Q.z)); }), jeda(2.4), ulang('cincin')]);
    },
    naga() {
      const u = ['🍎', '🍌', '🍎'].map(B1); bicaraNaga('🍎🍌🍎❓'); mulaiDi(-4.5, 2.4, PI, [kata('Naga lapar! Setelah apel, buah apa?', [...u, ''], 3), jeda(1.6), lalu(() => { muatan.visible = true; nada(587, .3); tulis('Pisang! Antar ke mulutnya!', [...u, B1('🍌')], 3); }), jalan(-8.6, 1, 3.4), lajur(A.naga.x, -10, 4.2), lalu(() => { muatan.visible = false; bicaraNaga('😋 Nyam!'); hembus(180, .5, .3, 90); nada(110, .5); }), lajur(A.naga.x, -19.6, 3), lalu(() => { tulis('Nyam! Truk keluar dari leher naga.', [...u, B1('🍌')]); nada(784, .4); arena.sembur(V(Q.x, 2, Q.z), 40, ['#ffd23f', '#46a552', '#fffaf0'], 1); }), jalan(-7, B, 3.6), jalan(-3.9, -18, 4), jalan(-3.9, 0, 4.7), jeda(.8), ulang('naga')]);
    },
    mobil() {
      isiMobil(); const M = A.mobil, m = n => Array.from({ length: 4 }, (_, i) => i < n ? B1('🚗') : ''), hitung = n => [...Array.from({ length: n }, (_, i) => [lalu(() => { tulis(`Gas! ${ANGKA[i]}!`, m(4).map((x, k) => k <= i ? B1('⛽') : x), i); nada([392, 440, 494, 587][i], .25); api = .5; nos.letup(); Q.badan.vp += .7; }), jeda(.75)]).flat(), lalu(() => { gas = n; })], putar = [jalan(M.x, -19, 4.7), jalan(11.3, B + .6, 3.6), jalan(11.2, 4, 5), jalan(12.4, 9.4, 3.6), jalan(14.2, 8.4, 2.4, .8)];
      mulaiDi(M.x, 8.4, PI / 2, [kata('Ada empat mobil. Berapa kali gas?', m(4)), jeda(1.6), ...hitung(3), lajur(M.x, -9), kata('Kurang satu! Mobil keempat remuk. Coba lagi!', m(4), 3), ...putar, lalu(isiMobil), { hadap: PI / 2 }, ...hitung(4), lajur(M.x, -10), lalu(() => { tulis('Empat mobil terlewati!', m(4)); arena.rayakan(V(Q.x, 2, Q.z)); }), lajur(M.x, -19), jeda(1), ulang('mobil')]);
    },
    cuci() {
      const K = A.cuci, u = ['🟤', '🧼', '💦', '✨'].map(B1); mulaiDi(-11.6, K.z, PI, [kata('Truk mau mandi! Urutannya apa dulu?', ['', '', '', '']), jeda(1.6), kata('Pertama, truknya kotor!', [u[0], '', '', ''], 0), lintas(K.z, K.lumpur - 2.4, 2.6), kata('Lalu disabun!', [u[0], u[1], '', ''], 1), lintas(K.z, K.sabun - 2.2, 2.4), kata('Lalu dibilas!', [...u.slice(0, 3), ''], 2), lintas(K.z, K.air - 1.8, 2.6), lalu(() => { tulis('Terakhir, truknya bersih!', u, 3); nada(784, .4); arena.rayakan(V(Q.x, 2, Q.z)); }), jeda(2.4), ulang('cuci')]);
    },
    hiu() {
      const b = B1('😮'), t = B1('😬'), pola = [b, b, t, b, b, t], irama = pola.map((p, i) => [lalu(() => { T.hiu.buka = p === b ? 1 : 0; if (p === t) T.hiu.gigit(); else nada(440, .15); tulis(['Buka!', 'Buka!', 'Tutup!'][i % 3], pola.map((x, k) => k <= i ? x : ''), i); }), jeda(.85), lalu(() => { if (p === b && pola[i + 1] === b) T.hiu.buka = .55; }), jeda(.12)]).flat();
      mulaiDi(A.hiu.x, 3.2, PI / 2, [kata('Buka, buka, tutup. Kapan truk boleh lewat?', ['', '', '', '', '', '']), jeda(1.4), ...irama, kata('Habis tutup, mulutnya buka. Jalan!', [b, b, t, b, b, t, b], 6), lalu(() => { T.hiu.buka = 1; nada(659, .3); }), lajur(A.hiu.x, -13.4, 4.8), lalu(() => { T.hiu.buka = 0; T.hiu.gigit(); tulis('Lolos dari mulut hiu!'); }), jalan(-26, -14.6, 3.4), jeda(1.8), ulang('hiu')]);
    },
    lava() {
      const u = [5, 4, 3, 2, 1].map(n => B1(n)); mulaiDi(-31, A.lava.z, 0, [kata('Gunung mau meletus! Hitung mundur!', ['', '', '', '', '']), jeda(1.4), ...u.map((_, i) => [lalu(() => { tulis(`${ANGKA[4 - i]}!`, u.map((x, k) => k <= i ? x : ''), i); nada(262 + i * 60, .25); api = .3; nos.letup(); arena.goncang(.1 + i * .05); }), jeda(.7)]).flat(), kata('Lompat!', u), lintas(A.lava.z, -17.6, 5), kata('Sungai lava terlewati!', u), jeda(2), ulang('lava')]);
    },
    jungkat() {
      const J = A.jungkat, m = n => Array.from({ length: 3 }, (_, i) => i < n ? B1('📦') : ''); mulaiDi(11.4, J.z, PI, [kata('Berapa kotak yang seberat truk?', m(0)), jeda(1.2), lintas(J.z, J.x + 4.9, 2.2), lalu(() => { rem = [J.x + 4.1, J.z]; }), jeda(1.6), ...[1, 2, 3].map(n => [lalu(() => { T.jungkat.kotak(n); tulis(['Satu kotak. Truknya masih lebih berat.', 'Dua kotak. Masih lebih berat.', 'Tiga kotak. Sama berat!'][n - 1], m(n), n - 1); }), jeda(n > 2 ? 3 : 1.7)]).flat(), lalu(() => { T.jungkat.kotak(0); tulis('Kotaknya diambil. Sekarang truk menyeberang!'); }), jeda(.8), lalu(() => { rem = null; }), lintas(J.z, J.x - J.L - 2.4, 3), jeda(1.4), ulang('jungkat')]);
    },
    boling() {
      const G = A.boling, p = n => Array.from({ length: 10 }, (_, i) => i < n ? '' : B1('🎳')); T.boling.siap(); mulaiDi(G.x, -13.6, PI / 2, [kata('Ada sepuluh pin. Dorong bolanya!', p(0)), jeda(1.6), lajur(G.x + GESER, -19.2, 7), jeda(3.6), lalu(() => { const n = T.boling.jatuh(); tulis(n > 9 ? 'Sepuluh jatuh. Habis!' : `Jatuh ${n}. Sepuluh dikurangi ${n}, sisa berapa?`, p(n)); }), jeda(3.4), ulang('boling')]);
    },
    piano() {
      const P = T.piano, pola = [0, 1, 0, 1, 0, 1], u = pola.map(m => `<i style="background:${NADA[m][1]}"></i>`), lengkung = new THREE.CatmullRomCurve3([V(P.kolomDari(0, 0), 0, 4.2), ...pola.map((m, i) => V(P.kolomDari(i, m), 0, P.z(i))), V(24, 0, P.z(5) - 1.7)], false, 'centripetal').getPoints(35).slice(1); mulaiDi(P.kolomDari(0, 0), 4.2, PI / 2, [kata('Do, mi, do, mi. Ikuti lagunya!', [...u.slice(0, 4), '', ''], 0), jeda(1.6), ...lengkung.map((p, k) => [jalan(p.x, p.z, 2.7, .75), ...(k % 5 === 4 && k < 30 ? [lalu(() => { const i = (k - 4) / 5; tulis(`${NADA[pola[i]][0]}!`, u.map((x, n) => n < 4 || n <= i ? x : ''), i); })] : [])]).flat(), kata('Lagunya lengkap!', u), jeda(2), ulang('piano')]);
    },
    huruf() {
      const t = T.huruf.titik; T.huruf.siap(); mulaiDi(t[0][0] + .15, t[0][1] + .1, Math.atan2(-(t[1][1] - t[0][1]), t[1][0] - t[0][0]), [kata('Tulis huruf S dengan jejak ban!'), jeda(1.4), lalu(() => { T.huruf.tulis = true; }), ...t.filter((_, i) => i % 2 && i > 1).map(([x, z]) => jalan(x, z, 2.7, .72)), lalu(() => { T.huruf.tulis = false; tulis('S! Seperti sapi dan sun!'); nada(784, .4); arena.rayakan(V(Q.x, 2, Q.z)); }), jeda(3), ulang('huruf')]);
    },
    rute() {
      const n = B1('🐉'), c = B1('🔥'), u = [n, c, c, n, c, '']; mukaCincin([batu[1], batu[0], batu[2]]); bicaraNaga('Grrr!'); const mulus = i => kata('Naga, api, api. Ikuti rutenya!', u, i);
      mulaiDi(A.naga.x, 1.6, PI / 2, [mulus(0), jeda(1.4), lajur(A.naga.x, -19.6, 4.4), mulus(1), jalan(-6.6, B, 4), jalan(-2.2, B - .3, 3.6), lajur(C[0], -2.4), mulus(2), jalan(1.6, 1, 3.2), lajur(C[1], -19.5), mulus(3), jalan(1.6, B - .4, 3.4), jalan(-2.6, B, 4), jalan(-3.9, -18, 4), jalan(-4, -4, 4.7), jalan(-6.6, .6, 3.6), lajur(A.naga.x, -19.6, 4.4), mulus(4), jeda(.8), kata('Naga, api, lalu apa?', u, 5), jeda(3), ulang('rute')]);
    },
    setir() { tulis('Geser jarimu di gambar. Truk mengikuti dan melompat sendiri di ujung landaian.'); bicaraNaga('Halo!'); T.boling.siap(); T.huruf.siap(); isiMobil(); mulaiDi(-3.9, 1.5, PI / 2, []); T.huruf.tulis = true; }
  }, ulang = m => lalu(() => mainkan(m));
  const muatan = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '104px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🍌', 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.setScalar(1.3); s.visible = false; scene.add(s); return s; })();
  function mainkan(m) { mode = m; muatan.visible = false; lambat = 1; gas = A.mobil.n; $('kanvas').style.touchAction = m === 'setir' ? 'none' : 'pan-y'; document.querySelectorAll('#contoh button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); MODE[m](); }

  // Pemandu: bila tujuan ada di seberang landaian, naga, atau hiu, truk menuju pangkal jalurnya dulu, lalu lurus.
  const LAJUR = [...C.map(x => ({ s: 'z', c: x, a: -1.6, b: -20.8 })), { s: 'z', c: A.naga.x, a: -3.4, b: -20 }, { s: 'z', c: A.mobil.x, a: 6, b: -8.5, searah: 1 }, { s: 'z', c: A.hiu.x, a: 2.4, b: -12 }, { s: 'x', c: A.lava.z, a: -13, b: -30.4 }];
  function pandu(p) {
    for (const j of LAJUR) { const z = j.s === 'z', [pp, pq, qp, qq] = z ? [p.z, p.x, Q.z, Q.x] : [p.x, p.z, Q.x, Q.z], balik = (u, w) => z ? [w, u] : [u, w]; if (abs(pq - j.c) > 2.1) continue; const d = sign(pp - qp), awal = d < 0 ? j.a : j.b, akhir = d < 0 ? j.b : j.a, dalam = (qp - awal) * d; if (j.searah && d > 0 || (pp - awal) * d < 2 || (qp - akhir) * d > 0) continue; if (abs(qq - j.c) < (dalam > 0 ? 1.3 : .4)) return balik(d * 2.6, j.c - qq); if (dalam < 1) return balik(awal - d * .4 - qp, j.c - qq); }
    return [p.x - Q.x, p.z - Q.z];
  }
  // Di jalan tanah truk boleh lebih kencang, supaya tempat yang jauh cepat dicapai.
  const lajuBebas = () => keJalan(Q.x, Q.z) < 1.8 ? 7 : 5.2;
  function ikuti(dt) {
    if (tunggu > 0) { tunggu -= dt; if (rem) { const k = 1 - exp(-dt * 3); Q.x += (rem[0] - Q.x) * k; Q.z += (rem[1] - Q.z) * k; Q.v = Q.vx = Q.vz = 0; } else Q.lepas(dt); return; } if (Q.terbang) return;
    if (mode === 'setir') { const d = tuju && hypot(tuju.x - Q.x, tuju.z - Q.z); if (tuju && d > .5) { const [dx, dz] = pandu(tuju); Q.kemudi(dt, dx, dz, lajuBebas(), d < 3, 6); return; } if (!tekan) tuju = null; Q.lepas(dt); return; }
    for (let n = 0; n < 8; n++) {
      const s = rute[ke]; if (!s) { Q.lepas(dt); return; }
      if (s.f) { ke++; s.f(); continue; } if (s.jeda) { ke++; tunggu = s.jeda; return; }
      if (s.hadap !== undefined) { const d = Math.atan2(sin(s.hadap - Q.a), cos(s.hadap - Q.a)); if (abs(d) < .06) { Q.a = s.hadap; Q.x += (A.mobil.x - Q.x) * .5; ke++; continue; } Q.kemudi(dt, cos(s.hadap) * 3 + (A.mobil.x - Q.x), -sin(s.hadap) * 3, 1.1, false, 6); return; }
      if (s.lajur !== undefined) { const p = s.s === 'z' ? Q.z : Q.x, q = s.s === 'z' ? Q.x : Q.z, d = sign(s.sampai - p), awal = s.d ||= d; if (d !== awal || abs(s.sampai - p) < .2) { ke++; continue; } const u = awal * 2.6, w = s.lajur - q; Q.kemudi(dt, s.s === 'z' ? w : u, s.s === 'z' ? u : w, s.v, false, 6); return; }
      if (hypot(s.x - Q.x, s.z - Q.z) < s.r) { ke++; continue; } Q.kemudi(dt, s.x - Q.x, s.z - Q.z, s.v, false, 6); return;
    }
  }
  /* ---------- kemudi jari ---------- */
  const sinar = new THREE.Raycaster(), jari = new THREE.Vector2(), bidang = new THREE.Plane(V(0, 1, 0), 0), kena = V(0, 0, 0), kv = $('kanvas'); let tekan = false;
  const arahkan = e => { if (mode !== 'setir') return; const r = kv.getBoundingClientRect(); sinar.setFromCamera(jari.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kamera); if (sinar.ray.intersectPlane(bidang, kena)) tuju = V(max(-A.batas[0], min(A.batas[0], kena.x)), 0, max(A.tengah - A.batas[1], min(A.tengah + A.batas[1], kena.z))); };
  kv.addEventListener('pointerdown', e => { tekan = true; if (mode === 'setir') try { kv.setPointerCapture(e.pointerId); } catch { /* tidak wajib */ } arahkan(e); }); kv.addEventListener('pointermove', e => { if (tekan) arahkan(e); }); for (const n of ['pointerup', 'pointercancel']) kv.addEventListener(n, () => { tekan = false; });

  /* ---------- kamera: tidak pernah berbalik arah, hanya mendekat dan merendah di tempat aksi ---------- */
  const K = (x, y, z, a, b, L, Lt, H) => { lihat.incar.set(x, y, z); lihat.arah.set(a, b, 1); return [kamera.aspect < 1 ? Lt : L, H]; }, tg = () => kamera.aspect < 1;
  function kameraDi(t) {
    const { x, z } = Q, dkt = (a, r) => abs(x - a) < r;
    if (mode === 'keliling') return K((tg() ? 17 : 2) * sin(t * (tg() ? .4 : .15)), 1, A.tengah + 1, .5 * sin(t * .15), .95, 76, 50, 52);
    if (dkt(A.naga.x, 2.4) && z < .8 && z > -20.5 && mode !== 'cincin') { const u = max(0, min(1, (-z - 13) / 5)); return K(A.naga.x + u * 1.5, 4.6 - u * 3.4, min(z - 2.5, -3) + u * 2, .3 + u * .7, .42 + u * .7, 16, 11, 13.6); }
    if (z < -2.5 && z > -20 && C.some(c => dkt(c, 1.6))) return K(tg() ? x : x * .7 + 1.1, 4, -9.6 + (z + 11.5) * .32, -.34, .4, 16, 9.4, 11.8);
    if (dkt(A.mobil.x, 1.7) && z > -20 && z < 12) return K(A.mobil.x - .5, 1.1, max(-13, min(4, z - 1.8)), -.85, .56, 13, 9.4, 8.6);
    if (x < -10.5 && z > 5.5) return K(x - .9, 1.9, A.cuci.z - .4, .12, .42, 13, 8.6, 8.4);
    if (dkt(A.hiu.x, 2.4) && z > -13.5 && z < 5.5) { const u = max(0, min(1, (-z - 5) / 5)); return K(A.hiu.x + .4, 3 - u * 1.4, min(z - 2.4, -.6) + u * 1.2, .36 + u * .4, .46 + u * .5, 17, 11.4, 13); }
    if (x < -11 && abs(z - A.lava.z) < 2.4) return K(tg() ? x * .8 - 4.4 : x * .45 - 12.4, 4.1, A.lava.z - 1, .06, .36, 18, 10.4, 12.4);
    if (abs(z - A.jungkat.z) < 2.2 && x > -7 && x < 12) return K(A.jungkat.x * .62 + x * .38, 1.7, A.jungkat.z, .16, .36, 15, 9.6, 8.4);
    if (dkt(A.boling.x, 5) && z < -13) { const b = T.boling.bola(); return K(A.boling.x, .7, max(-27.4, min(z - 3.4, b.z - 1.6)), .3, .62, 12, 9, 10.4); }
    if (dkt(A.piano.x, 4.6) && z < 4.6) return K(A.piano.x, .3, z - 2.2, .1, .8, 12.5, 9, 10);
    if (x > 17 && z > 4.6) return K(A.huruf.x, .2, A.huruf.z - .5, 0, 1.25, 15, 13.6, 13);
    return K(max(-27, min(27, x + Q.vx * .3)), Q.y * .5 + 1.2, max(-30, min(12, z - 1.5)), 0, .74, 17, 11, 12);
  }

  /* ---------- setiap bingkai ---------- */
  const M4 = new THREE.Matrix4(), naik = V(0, 1, 0), maju3 = V(1, 0, 0), kanan = V(0, 0, 1), halusIncar = V(0, 1, -8), halusArah = V(0, .95, 1);
  const langkah = arena.jalankan((dtAsli, t) => {
    const Cc = A.cincin, aksi = Q.terbang && (C.some(x => abs(Q.x - x) < 1.2) && abs(Q.z - Cc.z) < 1.5 || abs(Q.z - A.lava.z) < 1.2 && abs(Q.x - A.lava.x) < 1.6); lambat += ((aksi && !tenang ? .38 : 1) - lambat) * (1 - exp(-dtAsli * 9)); const dt = dtAsli * lambat; jam += dt; api = max(0, api - dt);
    ikuti(dt); cekLompat(); Q.maju(dt); dinding(); R.truk = { x: Q.x, y: Q.y, z: Q.z, c: cos(Q.a), s: sin(Q.a), vx: Q.vx, vy: Q.vy, vz: Q.vz, va: Q.va }; if (Q.terbang) catatan.puncak = max(catatan.puncak, Q.y);
    if (Q.jatuh) { const k = Q.jatuh; Q.jatuh = 0; if (k > .9) { arena.goncang(min(.6, k * .12)); nada(46, .3); hembus(180, .3, .2, 60); if (!tenang) for (const r of Q.roda) for (let i = 0; i < 4; i++) efek.asap(V(r.x, r.g + .1, r.z), V((random() - .5) * 2.4, .3, (random() - .5) * 2.4), .5, '#e0c29a', .8, .4); } }
    // Truk menembus lingkaran: api meletup.
    const cc = T.cincin.find(c => abs(Q.x - c.x) < 1.2); if (Q.terbang && cc && abs(Q.z - Cc.z) < .3) { if (tembusCincin !== cc) { tembusCincin = cc; cc.letup = 1; catatan.cincin.push([+(Q.x - cc.x).toFixed(2), +(Q.y + .55 - Cc.y).toFixed(2)]); [523, 784].forEach((f, i) => nada(f, .2, i * .1)); efek.cebur(V(cc.x, Cc.y, Cc.z), 20, 1, ['#ff7a1a', '#ffd23c']); } } else if (abs(Q.z - Cc.z) > 2) tembusCincin = null;
    R.maju(dt); T.cincin.forEach((c, i) => { c.letup = max(0, c.letup - dt * 1.3); c.maju(t + i, 1 + c.letup * .9); c.papan.rotation.y = tenang ? 0 : .12 * sin(t * 1.3 + i); }); const dalam = T.naga.maju(dt, t, Q); if (!tenang && !dalam && random() < dt * 3) for (const a of [-.9, .9]) efek.asap(V(A.naga.x + a, 5.6, A.naga.mulut + .2), V(a * .3, .5, 1), .5, '#ffffff', 1.2, .3);
    T.hiu.maju(dt); T.airMaju(t); T.cuci.maju(tenang ? 0 : dt, t); T.lava.maju(dt, t); T.jungkat.maju(dt, Q); T.boling.maju(dt, Q); T.piano.maju(dt, Q); T.huruf.maju(dt, Q);
    // Truk jadi kotor, berbusa, lalu bersih di jalur cuci.
    { const X = A.cuci, dz = abs(Q.z - X.z) < 2; if (dz && abs(Q.x - X.lumpur) < 2.6) { kotor = min(1, kotor + dt * 1.1); sabun = 0; if (!tenang && abs(Q.v) > .5 && random() < dt * 22) efek.gumpal(V(Q.x + random() - .5, .3, Q.z + (random() - .5) * 1.4), V((random() - .5) * 2, 1.6 + random() * 1.6, (random() - .5) * 3), '#4a2a14', .09); } if (dz && abs(Q.x - X.sabun) < 1.9) { sabun = min(1, sabun + dt * 1.3); kotor = max(kotor, min(.8, kotor + dt)); } if (dz && abs(Q.x - X.air) < 1.1) { if (kotor > .1 && random() < dt * 20) efek.cebur(V(Q.x, 1, Q.z), 5, .8, ['#9fe0ff', '#ffffff']); kotor = max(0, kotor - dt * 1.5); } gambarNoda(); }
    const c = cos(Q.a), s = sin(Q.a); maju3.set(c, Q.miring, -s).normalize(); kanan.set(s, Q.guling, c); naik.crossVectors(kanan, maju3).normalize(); kanan.crossVectors(maju3, naik); mobil.quaternion.setFromRotationMatrix(M4.makeBasis(maju3, naik, kanan)); mobil.position.set(Q.x, Q.y, Q.z); mobil.updateMatrixWorld();
    { const setir = Math.atan(Q.belok * .625) * .8, k = truk.gardan ? 1 : .45; truk.roda.forEach((r, i) => { const w = Q.roda[i]; r.position.y = truk.jari + w.y / SK * k; r.rotation.y = (r.userData.arah < 0 ? PI : 0) + (w.lx > 0 ? setir : -setir) * k; r.rotation.z -= r.userData.arah * Q.v / SK / truk.jari * dt; }); truk.gardan?.forEach((g, i) => { const a = Q.roda[i * 2].y / SK, b = Q.roda[i * 2 + 1].y / SK; g.position.y = truk.jari + (a + b) / 2; g.rotation.x = -Math.atan((a - b) / 1.96); }); }
    nos.maju(dt, t, api > 0 || Q.terbang ? 1 : Q.v > 1 ? .2 : 0, efek, SK, tenang); truk.gerak?.(dt, tenang ? 0 : Q.v / SK, t, nos.nilai()); { const b = Q.badan, k = tenang ? .3 : 1; if (truk.sandar) truk.sandar(b.y / SK * k); else truk.badan.position.y = yBadan + b.y / SK * k * .4; truk.badan.rotation.z = b.p * k; truk.badan.rotation.x = b.r * k; } efek.maju(dt, tanah); if (muatan.visible) muatan.position.set(Q.x, Q.y + 2.05, Q.z);
    const [L, H] = kameraDi(t), k = 1 - exp(-dtAsli * 2.4); lihat.lebar += (L - lihat.lebar) * k; lihat.tinggi += (H - lihat.tinggi) * k; lihat.cepat = 3; halusIncar.lerp(lihat.incar, 1 - exp(-dtAsli * 4)); halusArah.lerp(lihat.arah, 1 - exp(-dtAsli * 2.6)); lihat.incar.copy(halusIncar); lihat.arah.copy(halusArah); arena.suasana.z = lihat.incar.z; const semua = mode === 'keliling' || lihat.lebar > 34, lb = semua ? 42 : 14; if (T.lampu.shadow.camera.right !== lb) { Object.assign(T.lampu.shadow.camera, { left: -lb, right: lb, top: lb, bottom: -lb }); T.lampu.shadow.camera.updateProjectionMatrix(); }
    T.saring(halusIncar.x, halusIncar.z, semua, !semua && abs(Q.x - A.hiu.x) < 2.4 && Q.z < 5.5 && Q.z > -13.5 ? 'cuci' : ''); T.penonton.maju(dtAsli, t, Q.terbang ? 1 : .35, false, semua ? 0 : halusIncar.x);
  }, () => {});
  isiHalaman(); mukaCincin([batu[1], batu[0], batu[2]]); mainkan('keliling'); lihat.lebar = 76; lihat.tinggi = 52;
  document.querySelectorAll('#contoh button').forEach(b => { b.onclick = () => { nada(440, .1); mainkan(b.dataset.m); }; });
  window.konsep = { geser: g => { GESER = g; }, langkah, arena, Q, R, A, T, mainkan, catatan, THREE, taruh: (x, z, a) => Q.taruh(x, z, a), setir: (x, z) => { tuju = V(x, 0, z); }, info: () => ({ mode, ke, dari: rute.length, x: +Q.x.toFixed(1), y: +Q.y.toFixed(2), z: +Q.z.toFixed(1), v: +Q.v.toFixed(1), terbang: Q.terbang, kotor: +kotor.toFixed(1) }) };
}

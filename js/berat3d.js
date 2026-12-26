// Fisika truk berat: massa di atas empat pegas, roda yang memanjat benda, kemudi roda depan dan belakang, serta badan yang mengayun di atas gardan.
// Gravitasinya sengaja lebih pelan dari benda kecil: benda besar terlihat besar karena jatuh dan mengayun perlahan.
const { sin, cos, abs, min, max, sqrt, exp, PI, sign, atan2, hypot } = Math;
export const GRAV = 7.2;
const POROSLAJU = .95, POROS = .625, LEBAR = .49, JARI = .39, KAKU = 42, REDAM = 3.7, TURUN = GRAV / (4 * KAKU), GANTUNG = .13, JAUH = [-.92, -.7, -.42, 0, .42, .7, .92].map(k => [k * JARI, JARI * (1 - sqrt(1 - k * k))]);
const dekatSudut = d => { d %= 2 * PI; return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };

// permukaan(x, z): tinggi tanah dan benda di satu titik. injak(x, z, tekanan, dt): dipanggil di bawah roda yang menapak.
export function buatBerat({ permukaan, injak }) {
  const B = { x: 0, z: 2, y: 0, vy: 0, a: 0, va: 0, vx: 0, vz: 0, v: 0, gas: 0, belok: 0, miring: 0, vMiring: 0, guling: 0, vGuling: 0, terbang: false, udara: 0, jatuh: 0, roda: [], badan: { y: 0, vy: 0, p: 0, vp: 0, r: 0, vr: 0 } };
  const R = B.roda = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => ({ lx: i * POROS, lz: j * LEBAR, g: 0, naik: 0, y: 0, napak: true, x: 0, z: 0 }));
  // Roda bulat menyentuh tepi benda sebelum titik tengahnya sampai, jadi truk memanjat, bukan meloncat.
  const bawahRoda = (x, z, c, s) => { let h = -9; for (const [d, turun] of JAUH) h = max(h, permukaan(x + c * d, z - s * d) - turun); return h; };
  B.taruh = (x, z, a = 0) => { Object.assign(B, { x, z, a, va: 0, vx: 0, vz: 0, v: 0, gas: 0, belok: 0, poros: false, miring: 0, vMiring: 0, guling: 0, vGuling: 0, vy: 0, terbang: false, udara: 0, jatuh: 0 }); B.y = permukaan(x, z); for (const r of R) r.g = B.y; Object.assign(B.badan, { y: 0, vy: 0, p: 0, vp: 0, r: 0, vr: 0 }); };
  B.lompat = (vy, arah = B.a) => { const T = 2 * vy / GRAV; B.vy = vy; B.y += .03; B.terbang = true; B.udara = .1; B.vMiring += .25; B.va = dekatSudut(arah - B.a) * .8 / (1 - exp(-.8 * T)); return T; };
  // Mengemudi menuju titik (dx, dz) dari truk. laju: kecepatan tertinggi, berhenti: melambat di tujuan. Mengembalikan jarak.
  // lincah: dipakai saat jari yang mengemudi. Roda membelok lebih sigap dan truk bisa memutar nyaris di tempat, tetapi laju tertingginya tetap.
  B.kemudi = (dt, dx, dz, laju, berhenti, licin, lincah) => {
    if (lincah) {
      const d = hypot(dx, dz), beda = d > .02 ? dekatSudut(atan2(-dz, dx) - B.a) : 0, v = abs(B.v), tikung = abs(beda), ketat = 1.15 + 1.5 * (1 - min(1, v / 3)), mau = min(ketat, max(min(2.4, 4.6 * tikung) / max(v, POROSLAJU), 2 * sin(min(PI / 2, tikung)) / max(.8, d)));
      B.belok += max(-7 * dt, min(7 * dt, (mau * sign(beda) - B.belok) * (1 - exp(-dt * 13)))); B.poros = laju > .05; let ingin = laju * (1 - .62 * min(1, tikung / 1.25)); if (berhenti) ingin = min(ingin, sqrt(2 * 2.6 * max(0, d - .12))); B.tarik(dt, min(ingin, sqrt(6.4 / max(.2, abs(B.belok)))), licin, 1); return d;
    }
    B.poros = false; const d = hypot(dx, dz), beda = d > .02 ? dekatSudut(atan2(-dz, dx) - B.a) : 0, v = abs(B.v), ketat = 1.05 + 1.5 * (1 - min(1, v / 2.6)), mau = max(-ketat, min(ketat, 2.2 * sin(max(-PI / 2, min(PI / 2, beda))) / max(.7, min(d, 2.2))));
    B.belok += max(-3.4 * dt, min(3.4 * dt, mau - B.belok)); const tikung = abs(beda); let ingin = laju * (tikung > 1.1 ? .36 : 1 - .42 * tikung); if (tikung > .9 && d < 1.7) ingin = min(ingin, 1); if (berhenti) ingin = min(ingin, sqrt(2 * 2.6 * max(0, d - .12))); ingin = min(ingin, sqrt(5.2 / max(.2, abs(B.belok)))); B.tarik(dt, ingin, licin); return d;
  };
  // Mesin besar butuh waktu untuk mendorong, rem pun tidak seketika.
  B.tarik = (dt, ingin, licin = 6, sigap = 0) => { const mau = ingin > B.v ? min(3.6 + sigap, (ingin - B.v) * 3) : max(-5.4 - sigap, (ingin - B.v) * 4); B.gas += (mau - B.gas) * (1 - exp(-dt * (6 + sigap * 4))); B.genggam = licin; };
  B.lepas = dt => { B.poros = false; B.belok *= exp(-dt * 3); B.tarik(dt, 0, B.genggam); };
  const lama = { vx: 0, vz: 0, vy: 0 };
  function maju(dt) {
    const c = cos(B.a), s = sin(B.a); let napak = 0, F = 0, Mp = 0, Mr = 0;
    for (const r of R) {
      r.x = B.x + c * r.lx + s * r.lz; r.z = B.z - s * r.lx + c * r.lz; const g = bawahRoda(r.x, r.z, c, s), dulu = r.g; r.g = g > r.g ? min(g, r.g + 5 * dt) : max(g, r.g - 9 * dt); r.naik += ((r.g - dulu) / dt - r.naik) * (1 - exp(-dt * 60));
      const A = B.y + B.miring * r.lx + B.guling * r.lz, vA = B.vy + B.vMiring * r.lx + B.vGuling * r.lz, tekan = r.g - A + TURUN; r.napak = tekan > -.02; let f = 0; if (tekan > 0) { f = max(0, min(26, KAKU * tekan + REDAM * (max(-2.5, min(2.5, r.naik)) - vA) * min(1, tekan / TURUN))); napak++; injak(r.x, r.z, f, dt, r); }
      F += f; Mp += f * r.lx; Mr += f * r.lz; const y = max(r.g, A - GANTUNG) - A; r.y += (max(-GANTUNG, min(.15, y)) - r.y) * (1 - exp(-dt * 40));
    }
    B.vy += (F - GRAV) * dt; B.vMiring += (Mp / (POROS * POROS * .95) - (napak ? 0 : B.miring * 1.2)) * dt; B.vGuling += (Mr / (LEBAR * LEBAR * 1.15)) * dt; B.vMiring *= exp(-dt * .9); B.vGuling *= exp(-dt * 1.2);
    B.y += B.vy * dt; B.miring = max(-.6, min(.6, B.miring + B.vMiring * dt)); B.guling = max(-.55, min(.55, B.guling + B.vGuling * dt));
    const dasar = max(...R.map(r => r.g - B.miring * r.lx - B.guling * r.lz)) - .16; if (B.y < dasar) { B.y = dasar; if (B.vy < 0) B.vy *= .2; }
    if (napak) { if (B.terbang && B.vy < .6) { B.terbang = false; B.jatuh = max(.01, -lama.vy); B.v = B.vx * c - B.vz * s; } B.udara = 0; } else { B.udara += dt; if (B.udara > .09) B.terbang = true; }
    // Di tanah, truk mengikuti arah rodanya. Di udara, arahnya tidak bisa diubah.
    if (B.bebas) B.va *= exp(-dt * (B.terbang ? .8 : 6)); else if (!B.terbang) { const kuasa = napak / 4; B.v += (B.gas * kuasa - GRAV * .55 * max(-.6, min(.6, B.miring)) * sign(abs(B.v) < .15 && !B.gas ? 0 : 1)) * dt; if (abs(B.v) < .04 && abs(B.gas) < .15) B.v = 0; const mau = max(-2.3, min(2.3, (B.poros && B.v > -.3 ? max(POROSLAJU, B.v) : B.v) * B.belok)); B.va += (mau - B.va) * (1 - exp(-dt * 7)); const k = 1 - exp(-dt * (B.genggam || 6)); B.vx += (c * B.v - B.vx) * k; B.vz += (-s * B.v - B.vz) * k; } else B.va *= exp(-dt * .8);
    B.a += B.va * dt; B.x += B.vx * dt; B.z += B.vz * dt;
    // Badan yang berat tertinggal dari gardannya: menukik saat mengerem, mendongak saat gas, miring saat menikung.
    const ax = (B.vx - lama.vx) / dt, az = (B.vz - lama.vz) / dt, ay = max(-30, min(30, (B.vy - lama.vy) / dt)), depan = max(-9, min(9, ax * c - az * s)), samping = max(-9, min(9, ax * s + az * c)), b = B.badan; lama.vx = B.vx; lama.vz = B.vz; lama.vy = B.vy;
    b.vy += (-85 * b.y - 5.4 * b.vy - ay * .75) * dt; b.y = max(-.075, min(.085, b.y + b.vy * dt)); b.vp += (-62 * b.p - 5 * b.vp + depan * 1.25 - B.vMiring * 2.2) * dt; b.p = max(-.13, min(.13, b.p + b.vp * dt)); b.vr += (-58 * b.r - 4.6 * b.vr - samping * 1.6 + B.vGuling * 2.2) * dt; b.r = max(-.13, min(.13, b.r + b.vr * dt));
  }
  // bebas: gerak mendatar diatur dari luar (jurus), pegas tetap bekerja.
  B.bebas = false; B.maju = dt => { if (dt <= 0) return; const n = max(1, Math.ceil(dt / .0085)); for (let i = 0; i < n; i++) maju(dt / n); };
  return B;
}

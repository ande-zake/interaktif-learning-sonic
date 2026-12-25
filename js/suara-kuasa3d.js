// Suara kekuatan NOS. Tiap truk punya tiga bagian: bunyi mulai, bunyi selama tombol ditahan, dan bunyi lepas.
// Semua dibuat dari nada dan derau di browser, tanpa berkas suara.
const { random, PI } = Math;
let bufDerau;
function sumberDerau(a) { if (!bufDerau || bufDerau.sampleRate !== a.sampleRate) { bufDerau = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = bufDerau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; } const s = a.createBufferSource(); s.buffer = bufDerau; s.loop = true; return s; }

/* ---------- alat bunyi: a = konteks suara, ke = tujuan, t = waktu mulai ---------- */
// Derau tersaring sekali bunyi.
function des(a, ke, t, { f = 1000, sampai = f, lama = .2, keras = .2, jenis = 'bandpass', q = 1, naik = .005 }) {
  const s = sumberDerau(a), k = a.createBiquadFilter(), g = a.createGain(); k.type = jenis; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(Math.max(30, sampai), t + lama);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(keras, t + naik); g.gain.exponentialRampToValueAtTime(.0005, t + lama); s.connect(k).connect(g).connect(ke); s.start(t, random() * 1.5); s.stop(t + lama + .02);
}
// Nada sekali bunyi, bisa meluncur dan bergetar.
function nad(a, ke, t, { f = 440, sampai = f, lama = .2, keras = .12, bentuk = 'sine', naik = .008, getar = 0, dalam = 0 }) {
  const o = a.createOscillator(), g = a.createGain(); o.type = bentuk; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, sampai), t + lama);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(keras, t + naik); g.gain.exponentialRampToValueAtTime(.0005, t + lama); o.connect(g).connect(ke);
  if (getar) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = getar; lg.gain.value = dalam; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + lama + .02); }
  o.start(t); o.stop(t + lama + .02);
}

/* ---------- resep ---------- */
// kuat: penyama keras supaya semua truk terdengar setara di speaker HP.
// tahan.derau: { f, q, jenis, keras, ayun: [kecepatan, lebar Hz], denyut: [kecepatan, dalam 0-1, bentuk] }
// tahan.nada: { f, bentuk, keras, ayun, denyut, saring }. tahan.butir: [jumlah per detik, fungsi(a, ke, t)].
const acak = (a, b) => a + random() * (b - a), pilih = d => d[Math.floor(random() * d.length)];
export const SUARA_KUASA = {
  durian: { // duri beruntun: tak-tak-tak
    kuat: 1.8,
    mulai(a, k, t) { [392, 494, 587, 784].forEach((f, i) => nad(a, k, t + i * .05, { f, lama: .13, keras: .13, bentuk: 'triangle' })); des(a, k, t, { f: 2600, sampai: 700, lama: .35, keras: .16 }); },
    tahan: { derau: [], nada: [], butir: [15, (a, k, t) => { const f = acak(620, 1500); nad(a, k, t, { f, sampai: f * .55, lama: .055, keras: .16, bentuk: 'triangle', naik: .001 }); des(a, k, t, { f: f * 2.2, lama: .025, keras: .16, q: 4, naik: .001 }); }] },
    lepas(a, k, t) { [900, 700, 520].forEach((f, i) => nad(a, k, t + i * .07, { f, sampai: f * .6, lama: .07, keras: .13, bentuk: 'triangle' })); }
  },
  landak: { // daun berputar: sraaak sraaak
    kuat: 1.35,
    mulai(a, k, t) { des(a, k, t, { f: 1200, sampai: 6500, lama: .5, keras: .2, q: 1.4, naik: .2 }); },
    tahan: { derau: [{ f: 4200, q: 1.1, jenis: 'bandpass', keras: .2, ayun: [2.6, 1900], denyut: [5.2, .75] }, { f: 7500, q: .7, jenis: 'highpass', keras: .05, denyut: [13, .8] }], nada: [], butir: [7, (a, k, t) => des(a, k, t, { f: acak(2500, 6000), lama: .06, keras: .12, q: 5 })] },
    lepas(a, k, t) { des(a, k, t, { f: 5500, sampai: 900, lama: .8, keras: .14, q: 1.6 }); }
  },
  paus: { // ombak dan nyanyian paus
    kuat: 1.2,
    mulai(a, k, t) { des(a, k, t, { f: 300, sampai: 1500, lama: .9, keras: .34, jenis: 'lowpass', naik: .25 }); nad(a, k, t, { f: 150, sampai: 330, lama: 1.1, keras: .16, naik: .3, getar: 5, dalam: 6 }); },
    tahan: { derau: [{ f: 480, q: .6, jenis: 'lowpass', keras: .36, ayun: [.8, 260], denyut: [.8, .5] }], nada: [{ f: 235, bentuk: 'sine', keras: .11, ayun: [.42, 95], denyut: [.42, .5] }, { f: 472, bentuk: 'sine', keras: .035, ayun: [.42, 190], denyut: [.42, .6] }], butir: [6, (a, k, t) => { const f = acak(380, 900); nad(a, k, t, { f, sampai: f * 1.8, lama: .09, keras: .06 }); }] },
    lepas(a, k, t) { nad(a, k, t, { f: 360, sampai: 140, lama: 1, keras: .13, naik: .1, getar: 5, dalam: 7 }); des(a, k, t, { f: 900, sampai: 180, lama: .9, keras: .2, jenis: 'lowpass' }); }
  },
  komodo: { // batu bergemeretak
    kuat: 1.85,
    mulai(a, k, t) { nad(a, k, t, { f: 95, sampai: 38, lama: .5, keras: .4 }); des(a, k, t, { f: 420, sampai: 90, lama: .6, keras: .4, jenis: 'lowpass' }); },
    tahan: { derau: [{ f: 620, q: 1.8, jenis: 'bandpass', keras: .42, denyut: [9.5, .85, 'square'] }], nada: [{ f: 55, bentuk: 'triangle', keras: .1, denyut: [9.5, .6] }], butir: [10, (a, k, t) => { des(a, k, t, { f: acak(480, 1500), lama: .07, keras: .8, q: 6, naik: .002 }); if (random() < .35) nad(a, k, t, { f: acak(70, 110), sampai: 45, lama: .14, keras: .24 }); }] },
    lepas(a, k, t) { [0, .12, .2, .34].forEach((j, i) => des(a, k, t + j, { f: 520 - i * 90, lama: .09, keras: .3, q: 4 })); nad(a, k, t + .34, { f: 80, sampai: 36, lama: .35, keras: .3 }); }
  },
  macan: { // geraman turbo
    kuat: 1.4,
    mulai(a, k, t) { nad(a, k, t, { f: 150, sampai: 68, lama: .7, keras: .2, bentuk: 'sawtooth', getar: 27, dalam: 40 }); [0, .1, .2].forEach(j => des(a, k, t + j, { f: 5200, sampai: 1100, lama: .13, keras: .17, q: 1.5 })); },
    tahan: { derau: [{ f: 1150, q: 3, jenis: 'bandpass', keras: .2, denyut: [27, .9] }], nada: [{ f: 88, bentuk: 'sawtooth', keras: .15, saring: 1700, ayun: [3.1, 7], denyut: [27, .75] }, { f: 133, bentuk: 'sawtooth', keras: .12, saring: 2100, denyut: [27, .85] }], butir: [3, (a, k, t) => des(a, k, t, { f: 4600, sampai: 900, lama: .14, keras: .14, q: 1.6 })] },
    lepas(a, k, t) { nad(a, k, t, { f: 90, sampai: 45, lama: .6, keras: .18, bentuk: 'sawtooth', getar: 22, dalam: 20 }); }
  },
  badak: { // meteor: deru berat dan dentang logam
    kuat: 0.42,
    mulai(a, k, t) { des(a, k, t, { f: 3800, sampai: 160, lama: .9, keras: .36, jenis: 'lowpass' }); nad(a, k, t, { f: 520, sampai: 60, lama: .8, keras: .18, bentuk: 'triangle' }); },
    tahan: { derau: [{ f: 900, q: .8, jenis: 'bandpass', keras: .22, ayun: [1.6, 240], denyut: [17, .3] }], nada: [{ f: 62, bentuk: 'sine', keras: .07 }], butir: [3.4, (a, k, t) => { const f = pilih([392, 466, 523]); for (const [m, v, l] of [[1, .3, .6], [2.76, .2, .42], [5.4, .11, .22]]) nad(a, k, t, { f: f * m, lama: l, keras: v, naik: .001 }); }] },
    lepas(a, k, t) { for (const [m, v] of [[1, .2], [2.76, .1], [5.4, .05]]) nad(a, k, t, { f: 262 * m, lama: 1.1 / Math.sqrt(m), keras: v, naik: .001 }); nad(a, k, t, { f: 110, sampai: 40, lama: .4, keras: .3 }); }
  },
  gajah: { // terompet belalai: tettt-tereeet
    kuat: 1.3,
    mulai(a, k, t) { for (const m of [1, 1.5, 2.01]) nad(a, k, t, { f: 210 * m, sampai: 420 * m, lama: .75, keras: .1 / m, bentuk: 'sawtooth', naik: .08, getar: 19, dalam: 16 * m }); },
    tahan: { derau: [{ f: 130, q: 1, jenis: 'lowpass', keras: .3, denyut: [6, .6] }], nada: [{ f: 311, bentuk: 'sawtooth', keras: .09, saring: 2800, ayun: [1.35, 85], denyut: [2.7, .85] }, { f: 467, bentuk: 'square', keras: .05, saring: 3600, ayun: [1.35, 128], denyut: [2.7, .85] }], butir: [0, null] },
    lepas(a, k, t) { for (const m of [1, 1.5]) nad(a, k, t, { f: 440 * m, sampai: 220 * m, lama: .6, keras: .1 / m, bentuk: 'sawtooth', getar: 17, dalam: 14 }); }
  },
  capung: { // dengung sayap dan kobaran api
    kuat: 0.95,
    mulai(a, k, t) { des(a, k, t, { f: 260, sampai: 2600, lama: .7, keras: .34, q: .7, naik: .12 }); nad(a, k, t, { f: 60, sampai: 118, lama: .6, keras: .16, bentuk: 'sawtooth', getar: 33, dalam: 20 }); },
    tahan: { derau: [{ f: 560, q: .7, jenis: 'bandpass', keras: .26, ayun: [1.1, 230], denyut: [3.7, .35] }], nada: [{ f: 172, bentuk: 'sawtooth', keras: .15, saring: 2600, ayun: [2.2, 9], denyut: [38, .9] }, { f: 347, bentuk: 'square', keras: .05, saring: 3000, ayun: [2.2, 24], denyut: [38, .9] }], butir: [18, (a, k, t) => des(a, k, t, { f: acak(1200, 5200), lama: acak(.012, .04), keras: acak(.1, .6), q: 2.5, naik: .001 })] },
    lepas(a, k, t) { nad(a, k, t, { f: 118, sampai: 52, lama: .7, keras: .14, bentuk: 'sawtooth', getar: 26, dalam: 22 }); des(a, k, t, { f: 1500, sampai: 200, lama: .7, keras: .2, q: .7 }); }
  },
  naga: { // raungan, angin salju, dan denting es
    kuat: 0.85,
    mulai(a, k, t) { nad(a, k, t, { f: 185, sampai: 62, lama: 1.15, keras: .26, bentuk: 'sawtooth', naik: .09, getar: 21, dalam: 26 }); des(a, k, t, { f: 1500, sampai: 260, lama: 1.1, keras: .3, q: .8, naik: .08 }); [1568, 2093, 2637].forEach((f, i) => nad(a, k, t + .5 + i * .09, { f, lama: .7, keras: .06 })); },
    tahan: { derau: [{ f: 2300, q: 4.5, jenis: 'bandpass', keras: .7, ayun: [.55, 1300], denyut: [.55, .45] }, { f: 6500, q: .7, jenis: 'highpass', keras: .035 }], nada: [{ f: 73, bentuk: 'triangle', keras: .04, ayun: [.9, 6], denyut: [11, .4] }], butir: [6.5, (a, k, t) => { const f = pilih([1568, 1760, 2093, 2349, 2637, 3136]); nad(a, k, t, { f, lama: .55, keras: .12, naik: .002 }); nad(a, k, t, { f: f * 2.01, lama: .25, keras: .02, naik: .002 }); }] },
    lepas(a, k, t) { [3136, 2637, 2093, 1568].forEach((f, i) => nad(a, k, t + i * .08, { f, lama: .7, keras: .07 })); des(a, k, t, { f: 3200, sampai: 700, lama: 1, keras: .14, q: 3 }); }
  },
  kalajengking: { // listrik berderik
    kuat: 1.25,
    mulai(a, k, t) { [0, .05, .13, .2].forEach(j => des(a, k, t + j, { f: 7000, sampai: 2200, lama: .06, keras: .3, jenis: 'highpass', naik: .001 })); nad(a, k, t, { f: 1700, sampai: 120, lama: .3, keras: .12, bentuk: 'square' }); },
    tahan: { derau: [{ f: 6800, q: .8, jenis: 'highpass', keras: .05, denyut: [50, .9, 'square'] }], nada: [{ f: 100, bentuk: 'square', keras: .035, saring: 3600, denyut: [50, .7, 'square'] }, { f: 201, bentuk: 'sawtooth', keras: .04, saring: 3200, ayun: [7, 4] }], butir: [14, (a, k, t) => { if (random() < .55) des(a, k, t, { f: acak(4200, 9000), lama: acak(.008, .05), keras: acak(.2, .7), jenis: 'highpass', naik: .001 }); else nad(a, k, t, { f: acak(900, 2600), sampai: 200, lama: .04, keras: .07, bentuk: 'square', naik: .001 }); }] },
    lepas(a, k, t) { nad(a, k, t, { f: 900, sampai: 60, lama: .35, keras: .1, bentuk: 'square' }); des(a, k, t + .1, { f: 8000, sampai: 3000, lama: .12, keras: .2, jenis: 'highpass' }); }
  },
  ulat: { // pegas melenting lalu kepak sayap kupu-kupu
    kuat: 1.25,
    mulai(a, k, t) { [0, .13, .26].forEach((j, i) => nad(a, k, t + j, { f: 190 + i * 70, sampai: 520 + i * 160, lama: .2, keras: .16, getar: 26, dalam: 50 })); des(a, k, t + .2, { f: 900, sampai: 4200, lama: .5, keras: .12, q: 1, naik: .2 }); },
    tahan: { derau: [{ f: 1700, q: .9, jenis: 'bandpass', keras: .2, ayun: [1.3, 500], denyut: [12, .9] }], nada: [{ f: 294, bentuk: 'triangle', keras: .07, ayun: [6, 22], denyut: [6, .7] }], butir: [6, (a, k, t) => { const f = pilih([294, 370, 440, 494, 587]); nad(a, k, t, { f, sampai: f * 1.9, lama: .16, keras: .13, getar: 30, dalam: f * .09, naik: .004 }); }] },
    lepas(a, k, t) { [587, 440, 294].forEach((f, i) => nad(a, k, t + i * .13, { f: f * 1.5, sampai: f * .6, lama: .22, keras: .14, getar: 22, dalam: 40 })); }
  },
  kura: { // roket menyala, tempurung berputar: wung-wung, dan ketukan kayu tok-tok
    kuat: 1,
    mulai(a, k, t) { des(a, k, t, { f: 200, sampai: 1600, lama: .7, keras: .3, q: .7, naik: .1 }); nad(a, k, t, { f: 98, sampai: 196, lama: .6, keras: .18, bentuk: 'triangle' }); [0, .1].forEach((j, i) => nad(a, k, t + j, { f: 520 - i * 130, sampai: 260, lama: .08, keras: .2, bentuk: 'triangle', naik: .001 })); },
    tahan: { derau: [{ f: 420, q: .8, jenis: 'bandpass', keras: .24, ayun: [4.4, 210], denyut: [4.4, .7] }], nada: [{ f: 131, bentuk: 'sawtooth', keras: .13, saring: 900, ayun: [4.4, 16], denyut: [4.4, .85] }, { f: 197, bentuk: 'triangle', keras: .1, ayun: [4.4, 24], denyut: [4.4, .85] }], butir: [8.8, (a, k, t) => { const f = pilih([349, 466, 523]); nad(a, k, t, { f, sampai: f * .72, lama: .07, keras: .2, bentuk: 'triangle', naik: .001 }); des(a, k, t, { f: f * 3, lama: .02, keras: .12, q: 3, naik: .001 }); }] },
    lepas(a, k, t) { nad(a, k, t, { f: 196, sampai: 62, lama: .9, keras: .18, bentuk: 'triangle', getar: 6, dalam: 14 }); [.25, .42, .66].forEach((j, i) => nad(a, k, t + j, { f: 466 - i * 70, sampai: 260, lama: .08, keras: .18, bentuk: 'triangle', naik: .001 })); }
  }
};

// Bagian `tahan`: nyalakan lapisannya, atur kerasnya, dan taburkan butir bunyinya.
export function lapisan(a, ke, resep) {
  const g = a.createGain(), sumber = []; g.gain.value = .0001; g.connect(ke);
  const lfo = (cepat, besar, tujuan, bentuk = 'sine') => { const l = a.createOscillator(), k = a.createGain(); l.type = bentuk; l.frequency.value = cepat; k.gain.value = besar; l.connect(k).connect(tujuan); l.start(); sumber.push(l); };
  const pasang = (s, d, frek) => { const v = a.createGain(), [c, k = 0, b] = d.denyut || []; v.gain.value = d.keras * (1 - k / 2); if (c) lfo(c, d.keras * k / 2, v.gain, b); if (d.ayun) lfo(d.ayun[0], d.ayun[1], frek); s.connect(v).connect(g); };
  for (const d of resep.tahan.derau) { const s = sumberDerau(a), f = a.createBiquadFilter(); f.type = d.jenis; f.frequency.value = d.f; f.Q.value = d.q; s.connect(f); s.start(); sumber.push(s); pasang(f, d, f.frequency); }
  for (const d of resep.tahan.nada) { const o = a.createOscillator(); o.type = d.bentuk; o.frequency.value = d.f; o.start(); sumber.push(o); let s = o; if (d.saring) { s = a.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = d.saring; o.connect(s); } pasang(s, d, o.frequency); }
  const [laju, butir] = resep.tahan.butir; let berikut = a.currentTime;
  return {
    g, atur(v) { g.gain.setTargetAtTime(Math.max(.0001, v), a.currentTime, v > .1 ? .06 : .12); },
    tabur(sampai) { if (!laju) return; berikut = Math.max(berikut, a.currentTime); while (berikut < sampai) { butir(a, g, berikut); berikut += (.45 + random() * 1.1) / laju; } },
    mati() { const t = a.currentTime + .6; g.gain.setTargetAtTime(.0001, a.currentTime, .1); sumber.forEach(s => s.stop(t)); }
  };
}

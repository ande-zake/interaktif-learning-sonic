// Nada dan ucapan.
const KUNCI = 'garasi-kilat-v1';
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
let nyala = baca().suara !== false, audio;

export const suaraNyala = () => nyala;
export function ubahSuara() {
  nyala = !nyala;
  if (!nyala) window.speechSynthesis?.cancel();
  try { localStorage.setItem(KUNCI, JSON.stringify({ ...baca(), suara: nyala })); } catch { /* abaikan */ }
}
function siap() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!nyala || !AC) return false;
  audio ||= new AC();
  if (audio.state === 'suspended') audio.resume();
  return true;
}
// Desau: dasar suara NOS, letupan, cipratan, dan tembok pecah.
let desau;
function derau() {
  if (!desau) { desau = audio.createBuffer(1, audio.sampleRate, audio.sampleRate); const d = desau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = audio.createBufferSource(); s.buffer = desau; s.loop = true; return s;
}
export function hembus(f, lama = .2, keras = .2, sampai = f, jenis = 'lowpass') {
  if (!siap()) return;
  const s = derau(), k = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime;
  k.type = jenis; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(sampai, t + lama);
  g.gain.setValueAtTime(keras, t); g.gain.exponentialRampToValueAtTime(.001, t + lama);
  s.connect(k).connect(g).connect(audio.destination); s.start(t, Math.random()); s.stop(t + lama);
}
export const letupan = () => { hembus(900, .09, .3, 200); nada(70, .1); };
export const cebur = (k = 1) => hembus(700, .28 * k, .14 * k, 180);
export const brak = () => { hembus(2600, .5, .3, 160); nada(90, .3); };
// Mesin: dengung mengikuti putaran, siulan turbo, dan semburan NOS. Mengecil saat permainan sedang berbicara.
export function buatMesin() {
  let m;
  return {
    atur(putaran, nos = 0) {
      const mati = !nyala || document.hidden;
      if (!m) {
        if (mati || !siap()) return;
        const a = audio.createOscillator(), b = audio.createOscillator(), k = audio.createBiquadFilter(), g = audio.createGain(), w = audio.createOscillator(), gw = audio.createGain(), s = derau(), ks = audio.createBiquadFilter(), gs = audio.createGain(), u = audio.createGain();
        a.type = 'sawtooth'; b.type = 'square'; w.type = 'sine'; k.type = 'lowpass'; k.Q.value = 2; ks.type = 'bandpass'; ks.Q.value = .7; g.gain.value = gw.gain.value = gs.gain.value = u.gain.value = 0;
        a.connect(k); b.connect(k); k.connect(g).connect(u); w.connect(gw).connect(u); s.connect(ks).connect(gs).connect(u); u.connect(audio.destination); a.start(); b.start(); w.start(); s.start();
        m = { a, b, k, g, w, gw, ks, gs, u };
      }
      const t = audio.currentTime, f = 38 + putaran * 74 + nos * 26, set = (p, v, c = .07) => p.setTargetAtTime(v, t, c);
      set(m.u.gain, mati ? 0 : window.speechSynthesis?.speaking ? .35 : 1, .1);
      set(m.a.frequency, f); set(m.b.frequency, f * .502); set(m.k.frequency, 180 + putaran * 620 + nos * 500); set(m.g.gain, .035 + putaran * .035);
      set(m.w.frequency, 900 + putaran * 1500 + nos * 1500, .25); set(m.gw.gain, putaran > .15 ? .0025 + nos * .007 : 0, .2);
      set(m.ks.frequency, 700 + nos * 900, .2); set(m.gs.gain, nos * .15, nos ? .05 : .12);
    },
    diam() { if (m) m.u.gain.setTargetAtTime(0, audio.currentTime, .2); }
  };
}
export function nada(f, lama = .15, jeda = 0) {
  if (!siap()) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + jeda;
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + lama);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + lama);
}
// Terima satu teks Indonesia, atau urutan [[teks, 'id' atau 'en'], ...].
const SUARA = { id: [/^(id|in)\b/i], en: [/^en[-_]US/i, /^en\b/i] };
export function ucap(ucapan) {
  if (!nyala || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const suara = speechSynthesis.getVoices();
  for (const [teks, bhs] of typeof ucapan === 'string' ? [[ucapan, 'id']] : ucapan) {
    const u = new SpeechSynthesisUtterance(teks), v = SUARA[bhs].map(p => suara.find(s => p.test(s.lang))).find(Boolean);
    u.lang = bhs === 'en' ? 'en-US' : 'id-ID'; u.rate = bhs === 'en' ? .8 : .9; if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
}

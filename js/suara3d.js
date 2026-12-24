// Nada dan ucapan.
import { SUARA_KUASA, lapisan } from './suara-kuasa3d.js';
const KUNCI = 'garasi-kilat-v1';
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
let nyala = baca().suara !== false, musikNyala = baca().musik !== false, audio;

export const suaraNyala = () => nyala, adaMusik = () => musikNyala;
export function ubahMusik(v) { musikNyala = v; try { localStorage.setItem(KUNCI, JSON.stringify({ ...baca(), musik: v })); } catch { /* abaikan */ } }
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
// Semua bunyi yang bertahan lama lewat satu jalur dengan pembatas, supaya tidak pecah dan mengecil saat permainan berbicara.
let jalur;
function keluar() { if (!jalur) { const g = audio.createGain(), k = audio.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 6; g.connect(k).connect(audio.destination); jalur = g; } jalur.gain.setTargetAtTime(document.hidden || !nyala ? 0 : window.speechSynthesis?.speaking ? .4 : 1, audio.currentTime, .08); return jalur; }
// Jalur musik: mengecil saat permainan berbicara. Kosong bila suara atau musik dimatikan, atau halaman tersembunyi.
let musikKe;
addEventListener('visibilitychange', () => { if (document.hidden) for (const g of [musikKe, jalur]) g?.gain.setTargetAtTime(0, audio.currentTime, .05); });
export function jalurMusik(volume) {
  const mau = nyala && musikNyala && !document.hidden; if (!mau) { musikKe?.gain.setTargetAtTime(0, audio.currentTime, .1); return null; }
  if (!siap() || audio.state !== 'running') return null; if (!musikKe) { musikKe = audio.createGain(); musikKe.gain.value = 0; const k = audio.createDynamicsCompressor(); k.threshold.value = -20; k.ratio.value = 4; musikKe.connect(k).connect(audio.destination); }
  const bicara = window.speechSynthesis?.speaking; musikKe.gain.setTargetAtTime(volume * (bicara ? .3 : 1), audio.currentTime, bicara ? .08 : .4); return { audio, ke: musikKe };
}
// Suara kekuatan satu truk: mulai, selama ditahan, lalu lepas.
export function buatSuaraKuasa(id) {
  const R = SUARA_KUASA[id] || SUARA_KUASA.macan; let L = null, ke = null;
  const tutup = () => { if (L) { L.mati(); L = null; } };
  return {
    maju(nos) { // 0-1
      const mau = nos > .55 && nyala && !document.hidden;
      if (mau && !L && siap()) { const j = keluar(); if (!ke) { ke = audio.createGain(); ke.gain.value = R.kuat || 1; ke.connect(j); } const k = ke; R.mulai(audio, k, audio.currentTime + .01); L = lapisan(audio, k, R); L.atur(1); }
      if (!L) return; if (!nyala || document.hidden) return tutup();
      keluar(); if (mau) L.tabur(audio.currentTime + .12); else { R.lepas(audio, ke, audio.currentTime + .01); tutup(); }
    }, tutup
  };
}
// Penonton: gemuruh sorak dan tepuk tangan. atur(0) berarti diam.
export function buatSorak() {
  let m, tepuk = 0;
  return {
    atur(k, dt = .016) {
      if (!m) { if (k < .05 || !siap()) return; const g = audio.createGain(); g.gain.value = 0; g.connect(keluar()); for (const [f, q, v, c] of [[620, 1.6, .5, 3.1], [1150, 2.2, .34, 4.3], [2300, 2.6, .12, 5.7]]) { const s = derau(), b = audio.createBiquadFilter(), a = audio.createGain(), l = audio.createOscillator(), lg = audio.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.value = v; l.frequency.value = c; lg.gain.value = v * .35; l.connect(lg).connect(a.gain); l.start(); const w = audio.createOscillator(), wg = audio.createGain(); w.frequency.value = c * .23; wg.gain.value = f * .2; w.connect(wg).connect(b.frequency); w.start(); s.connect(b).connect(a).connect(g); s.start(0, Math.random()); } m = g; }
      keluar(); m.gain.setTargetAtTime(nyala ? .3 * k * k : 0, audio.currentTime, k > .5 ? .15 : .3);
      if (nyala && k > .35 && !document.hidden && (tepuk += dt * 22 * k) > 1) { tepuk = 0; hembus(1100 + Math.random() * 1500, .035, .05 * k, 900, 'bandpass'); }
    }
  };
}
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
      set(m.ks.frequency, 700 + nos * 900, .2); set(m.gs.gain, nos * .045, nos ? .05 : .12);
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

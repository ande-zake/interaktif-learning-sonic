// Nada dan ucapan. Pilihan bisu dipakai bersama garasi 2D.
const KUNCI = 'garasi-kilat-v1';
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
let nyala = baca().suara !== false, audio;

export const suaraNyala = () => nyala;
export function ubahSuara() {
  nyala = !nyala;
  if (!nyala) window.speechSynthesis?.cancel();
  try { localStorage.setItem(KUNCI, JSON.stringify({ ...baca(), suara: nyala })); } catch { /* abaikan */ }
}
export function nada(f, lama = .15, jeda = 0) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!nyala || !AC) return;
  audio ||= new AC();
  if (audio.state === 'suspended') audio.resume();
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + jeda;
  o.type = 'triangle'; o.frequency.value = f;
  g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + lama);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + lama);
}
export function ucap(teks) {
  if (!nyala || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks), v = speechSynthesis.getVoices().find(v => /^(id|in)\b/i.test(v.lang));
  u.lang = 'id-ID'; u.rate = .9; if (v) u.voice = v;
  speechSynthesis.speak(u);
}

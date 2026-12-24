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

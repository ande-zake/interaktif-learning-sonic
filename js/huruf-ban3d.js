// Huruf dan angka yang ditulis dengan jejak ban. Semuanya satu tarikan, arahnya seperti yang diajarkan di sekolah.
// Titik (0, 0) di tengah lapangan, x ke kanan, z ke bawah (mendekati layar). Tinggi huruf sekitar 8 satuan.
const { PI, cos, sin, hypot, max, ceil } = Math;
const busur = (x, z, r, q, dari, sampai) => Array.from({ length: 25 }, (_, i) => { const a = (dari + (sampai - dari) * i / 24) * PI / 180; return [x + r * cos(a), z + q * sin(a)]; });
const BENTUK = {
  L: [[-2.2, -4], [-2.2, 4], [2.6, 4]], C: busur(.4, 0, 3, 4, -48, -312), O: busur(0, 0, 3.1, 4, -90, -450), U: [[-2.4, -4], ...busur(0, 1.6, 2.4, 2.4, 180, 0), [2.4, -4]], J: [[1.6, -4], ...busur(-.6, 1.8, 2.2, 2.2, 0, 165)],
  S: [...busur(0, -2.1, 2.35, 2.1, -35, -270), ...busur(0, 2.1, 2.35, 2.1, -90, 145)], V: [[-2.9, -4], [0, 4], [2.9, -4]], W: [[-3.7, -4], [-1.9, 4], [0, -2], [1.9, 4], [3.7, -4]], Z: [[-2.6, -4], [2.6, -4], [-2.6, 4], [2.6, 4]], N: [[-2.5, 4], [-2.5, -4], [2.5, 4], [2.5, -4]], M: [[-3.4, 4], [-3.4, -4], [0, 1.4], [3.4, -4], [3.4, 4]],
  1: [[-1.5, -2.3], [.4, -4], [.4, 4]], 2: [...busur(0, -1.9, 2.3, 2.1, -165, 35), [-2.5, 4], [2.7, 4]], 3: [...busur(-.2, -2, 2.3, 2, -150, 90), ...busur(-.2, 2, 2.6, 2, -90, 150)], 6: [[1.9, -3.9], ...busur(0, 1.6, 2.5, 2.4, -165, -500)], 7: [[-2.5, -4], [2.5, -4], [-.7, 4]], 8: [...busur(0, -2.05, 2, 1.95, -35, -270), ...busur(0, 2.05, 2.5, 2.05, -90, 270), ...busur(0, -2.05, 2, 1.95, 90, -35)], 9: [...busur(0, -1.7, 2.4, 2.3, -10, -370), [2.1, 4]], 0: busur(0, 0, 2.7, 4, -90, -450)
};
// [huruf, gambar, kata Indonesia, kata Inggris yang berawalan sama]
export const HURUF_KATA = [['S', '🐄', 'sapi', 'sun', '☀️'], ['U', '🐍', 'ular', 'umbrella', '☂️'], ['C', '🦎', 'cicak', 'cat', '🐱'], ['L', '🐝', 'lebah', 'lion', '🦁'], ['O', '💊', 'obat', 'orange', '🍊'], ['J', '🦒', 'jerapah', 'juice', '🧃'], ['Z', '🦓', 'zebra', 'zebra', '🦓'], ['N', '🍍', 'nanas', 'nose', '👃'], ['M', '🚗', 'mobil', 'moon', '🌙'], ['W', '🥕', 'wortel', 'watermelon', '🍉'], ['V', '🏺', 'vas', 'violin', '🎻']];
export const MUDAH = ['L', 'O', 'C', 'U', 'J', 'S'], ANGKA_BAN = ['1', '2', '3', '6', '7', '8', '9'];

// Titik berjarak sama di sepanjang tarikan, ditambah letak titik bernomor di setiap belokan.
export function tarikan(h, jarak = .3) {
  const P = BENTUK[h], T = [[...P[0], 0]]; let s = 0; for (let i = 1; i < P.length; i++) { const [x0, z0] = P[i - 1], [x1, z1] = P[i], L = hypot(x1 - x0, z1 - z0), n = max(1, ceil(L / jarak)); for (let k = 1; k <= n; k++) T.push([x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n, s + L * k / n]); s += L; }
  // Belokan tajam mendapat nomor; huruf yang melengkung mendapat nomor setiap sepertiga jalan.
  const sudut = [0]; for (let i = 3; i < T.length - 3; i++) { const a = Math.atan2(T[i][1] - T[i - 1][1], T[i][0] - T[i - 1][0]), b = Math.atan2(T[i + 1][1] - T[i][1], T[i + 1][0] - T[i][0]); let d = Math.abs(b - a); if (d > PI) d = 2 * PI - d; if (d > .7 && T[i][2] - T[sudut.at(-1)][2] > 1.5) sudut.push(i); }
  if (sudut.length < 2 && s > 9) for (const f of [1 / 3, 2 / 3]) sudut.push(T.findIndex(t => t[2] >= s * f)); sudut.push(T.length - 1); return { titik: T, panjang: s, sudut };
}

// Mur emas dan isi lemari. Setiap ronde stadion yang selesai memberi satu mur, berapa pun jawaban yang meleset.
const KUNCI = 'garasi-kilat-hadiah';
export const MUR = '<svg class="mur" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2.500h10L22.500 12 17 21.500H7L1.500 12Z" fill="#ffc021" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="4.200" fill="#fffaf0" stroke="#2b2350" stroke-width="2"/></svg>';
const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch { return {}; } };
const bulat = x => Number.isInteger(x) && x > 0 ? x : 0;
const st = (() => { const d = baca(); return { mur: bulat(d.mur), ronde: bulat(d.ronde), punya: Array.isArray(d.punya) ? d.punya.filter(x => typeof x === 'string') : [], skin: d.skin && typeof d.skin === 'object' && !Array.isArray(d.skin) ? d.skin : {} }; })();
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch { /* tetap bisa main */ } };
export const mur = () => st.mur, ronde = () => st.ronde, punya = id => st.punya.includes(id);
export function tambahMur() { st.mur++; simpan(); return st.mur; }
export function selesaiRonde() { st.mur++; st.ronde++; simpan(); return st.mur; }
// Membuka satu barang. Mengembalikan 0 bila berhasil, atau berapa mur lagi yang kurang.
export function buka(id, harga) { if (punya(id)) return 0; if (st.mur < harga) return harga - st.mur; st.mur -= harga; st.punya.push(id); simpan(); return 0; }
// Jurus terbuka satu per satu di tiga ronde pertama.
export const jurusTerbuka = () => Math.min(4, 1 + st.ronde);
// Kota yang sudah pernah diselesaikan membuka motif kain daerahnya.
export const kotaSelesai = id => { try { return +(JSON.parse(localStorage.getItem('garasi-kilat-peta')) || {})[id] > 0; } catch { return false; } };
// Pilihan skin tiap truk: { motif, velg, jejak, cap }.
const kata = x => typeof x === 'string' ? x : undefined;
export const skinTruk = id => { const s = st.skin[id] || {}; return { motif: kata(s.motif), velg: kata(s.velg), jejak: kata(s.jejak), cap: Array.isArray(s.cap) ? s.cap.filter(i => Number.isInteger(i) && i >= 0 && i < 8).slice(0, 4) : [] }; };
export function pakaiSkin(id, ubah) { st.skin[id] = { ...st.skin[id], ...ubah }; simpan(); return skinTruk(id); }

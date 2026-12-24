// Daftar mobil 3D, catnya, dan pilihan terakhir pemain.
import { CAT } from './studio3d.js';
import { buatDurian } from './durian3d.js';
import { buatLandak, buatPaus, buatKomodo } from './monster3d.js';

const TINGGI = { target: 1.5, jarak: 11 };
export const MOBIL3D = {
  durian: { nama: 'Si Durian', ikon: '🍈', buat: buatDurian, sebut: ['Durian', 'Durian'], ajar: '🔤 Gerbang Kata', cat: CAT, target: .72, jarak: 8.2 },
  landak: { nama: 'Landak Lumpur', ikon: '🦔', buat: buatLandak, sebut: ['Landak', 'Hedgehog'], ajar: '🍃 Hitung Daun', ...TINGGI, cat: [['cokelat', '#8a5a3c'], ['bata', '#c2562f'], ['lumut', '#5f7a3a'], ['madu', '#c98a1e'], ['abu', '#6d6a75'], ['anggur', '#7d3b5c']] },
  paus: { nama: 'Paus Gempa', ikon: '🐋', buat: buatPaus, sebut: ['Paus', 'Whale'], ajar: '💧 Terapung?', ...TINGGI, cat: [['biru', '#2277cc'], ['toska', '#149088'], ['nila', '#5a52c8'], ['abu', '#5b6b7d'], ['merah muda', '#e0618f'], ['jingga', '#ee7a22']] },
  komodo: { nama: 'Komodo Karang', ikon: '🦎', buat: buatKomodo, sebut: ['Komodo', 'Komodo dragon'], ajar: '🧩 Jembatan Pola', ...TINGGI, cat: [['hijau', '#2f8a58'], ['jingga', '#d9762b'], ['ungu', '#6f5fb0'], ['toska', '#128a86'], ['merah', '#c22f33'], ['pasir', '#b8934e']] }
};
const KUNCI = 'garasi-kilat-3d';
const st = { mobil: 'durian', cat: {} };
try {
  const s = JSON.parse(localStorage.getItem(KUNCI)) || {};
  if (Object.hasOwn(MOBIL3D, s.mobil)) st.mobil = s.mobil;
  for (const id in MOBIL3D) if (MOBIL3D[id].cat[s.cat?.[id]]) st.cat[id] = +s.cat[id];
} catch { /* tetap bisa main */ }
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(st)); } catch { /* abaikan */ } };

export const mobilDipilih = () => st.mobil;
export const catDipilih = () => st.cat[st.mobil] || 0;
export function pilihMobil(id) { st.mobil = id; simpan(); }
export function pilihCat(i) { st.cat[st.mobil] = +i; simpan(); }
export const buatMobil = (id = st.mobil) => { const d = MOBIL3D[id]; return d.buat(d.cat[st.cat[id] || 0][1]); };
export function buang(mobil) {
  mobil.parent?.remove(mobil);
  mobil.traverse(o => { o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); if (o.isInstancedMesh) o.dispose(); });
}

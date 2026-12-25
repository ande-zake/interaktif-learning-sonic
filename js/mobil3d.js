// Daftar mobil 3D, catnya, dan pilihan terakhir pemain.
import { CAT } from './studio3d.js';
import { pakaikan } from './skin3d.js';
import { buatDurian } from './durian3d.js';
import { buatLandak, buatPaus, buatKomodo } from './monster3d.js';
import { buatMacan, buatBadak, buatGajah } from './rimba3d.js';
import { buatCapung, buatNaga, buatKalajengking } from './hebat3d.js';
import { buatUlat, buatKura } from './kebun3d.js';

const TINGGI = { target: 1.5, jarak: 11 };
export const MOBIL3D = {
  durian: { nama: 'Si Durian', ikon: '🍈', buat: buatDurian, sebut: ['Durian', 'Durian'], ajar: '🔤 Gerbang Kata', cat: CAT, target: .72, jarak: 8.2 },
  landak: { nama: 'Landak Lumpur', ikon: '🦔', buat: buatLandak, sebut: ['Landak', 'Hedgehog'], ajar: '🍃 Hitung Daun', ...TINGGI, cat: [['cokelat', '#8a5a3c'], ['bata', '#c2562f'], ['lumut', '#5f7a3a'], ['madu', '#c98a1e'], ['abu', '#6d6a75'], ['anggur', '#7d3b5c']] },
  paus: { nama: 'Paus Gempa', ikon: '🐋', buat: buatPaus, sebut: ['Paus', 'Whale'], ajar: '💧 Terapung?', ...TINGGI, cat: [['biru', '#2277cc'], ['toska', '#149088'], ['nila', '#5a52c8'], ['abu', '#5b6b7d'], ['merah muda', '#e0618f'], ['jingga', '#ee7a22']] },
  komodo: { nama: 'Komodo Karang', ikon: '🦎', buat: buatKomodo, sebut: ['Komodo', 'Komodo dragon'], ajar: '🧩 Jembatan Pola', ...TINGGI, cat: [['hijau', '#2f8a58'], ['jingga', '#d9762b'], ['ungu', '#6f5fb0'], ['toska', '#128a86'], ['merah', '#c22f33'], ['pasir', '#b8934e']] },
  macan: { nama: 'Macan Turbo', ikon: '🐯', buat: buatMacan, sebut: ['Macan', 'Tiger'], ...TINGGI, cat: [['jingga', '#f07a14'], ['putih', '#e8e4dc'], ['kuning', '#eeae1a'], ['merah', '#d23a26'], ['biru', '#2a86d6'], ['ungu', '#7d55c7']] },
  badak: { nama: 'Badak Baja', ikon: '🦏', buat: buatBadak, sebut: ['Badak', 'Rhino'], ...TINGGI, cat: [['abu', '#7e889b'], ['cokelat', '#8c6a50'], ['toska', '#3f8a86'], ['merah', '#b0413a'], ['biru', '#4570ad'], ['hijau', '#5f8a4a']] },
  gajah: { nama: 'Gajah Gas', ikon: '🐘', buat: buatGajah, sebut: ['Gajah', 'Elephant'], ...TINGGI, cat: [['nila', '#7f93d2'], ['merah muda', '#dd86a8'], ['toska', '#5aa79c'], ['abu', '#8b93a3'], ['jingga', '#e59a5a'], ['ungu', '#a183cf']] },
  capung: { nama: 'Capung Topan', ikon: '<svg width="46" height="46" viewBox="0 0 48 48" aria-hidden="true"><g fill="#9fe9f5" stroke="#1d5f73" stroke-width="1.6"><ellipse cx="12" cy="17" rx="11" ry="4" transform="rotate(14 12 17)"/><ellipse cx="36" cy="17" rx="11" ry="4" transform="rotate(-14 36 17)"/><ellipse cx="13" cy="25" rx="10" ry="3.7" transform="rotate(-14 13 25)"/><ellipse cx="35" cy="25" rx="10" ry="3.7" transform="rotate(14 35 25)"/></g><path d="M24 20v24" stroke="#0f9fa8" stroke-width="5" stroke-linecap="round"/><path d="M21.500 29h5M21.500 34h5M21.500 39h5" stroke="#0b3d46" stroke-width="1.8"/><ellipse cx="24" cy="18" rx="5" ry="7" fill="#0f9fa8"/><circle cx="20" cy="9" r="4.6" fill="#d9302c"/><circle cx="28" cy="9" r="4.6" fill="#d9302c"/><circle cx="19" cy="7.600" r="1.300" fill="#fff"/><circle cx="27" cy="7.600" r="1.300" fill="#fff"/></svg>', buat: buatCapung, sebut: ['Capung', 'Dragonfly'], ...TINGGI, jarak: 12, cat: [['toska', '#0f9fa8'], ['merah', '#d92f2f'], ['biru', '#2368d8'], ['hijau', '#3fa03a'], ['ungu', '#7a45d0'], ['jingga', '#ee7a1c']] },
  naga: { nama: 'Naga Es', ikon: '🐉', buat: buatNaga, sebut: ['Naga', 'Dragon'], ...TINGGI, target: 1.75, jarak: 12, cat: [['biru', '#3aa0e8'], ['ungu', '#7f62e0'], ['toska', '#1fae9f'], ['putih', '#dfeaf2'], ['merah muda', '#e87aa8'], ['nila', '#3f4fc0']] },
  kalajengking: { nama: 'Kalajengking Kilat', ikon: '🦂', buat: buatKalajengking, sebut: ['Kalajengking', 'Scorpion'], ...TINGGI, target: 1.95, jarak: 12.5, cat: [['ungu', '#5b2fa8'], ['merah', '#b8262f'], ['abu', '#3d4152'], ['jingga', '#e06a1a'], ['hijau', '#2f8a4a'], ['biru', '#2454c0']] },
  ulat: { nama: 'Ulat Pelangi', ikon: '🐛', buat: buatUlat, sebut: ['Ulat', 'Caterpillar'], ...TINGGI, target: 1.95, jarak: 13, cat: [['kuning', '#f6c21a'], ['hijau', '#7cc33a'], ['merah muda', '#f07fae'], ['biru', '#49a8ea'], ['jingga', '#f58a2a'], ['ungu', '#9a6be0']] },
  kura: { nama: 'Kura-kura Roket', ikon: '🐢', buat: buatKura, sebut: ['Kura-kura', 'Turtle'], ...TINGGI, target: 1.7, jarak: 12, cat: [['madu', '#d08a1c'], ['hijau', '#2f9e6a'], ['biru', '#3a7fd0'], ['ungu', '#7d55c7'], ['merah', '#c93a3a'], ['toska', '#179a9a']] }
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
export const buatMobil = (id = st.mobil) => { const d = MOBIL3D[id]; return pakaikan(d.buat(d.cat[st.cat[id] || 0][1]), id); };
export function buang(mobil) {
  mobil.parent?.remove(mobil);
  mobil.traverse(o => { o.material?.userData?.gambar?.value?.dispose(); o.geometry?.dispose(); [].concat(o.material || []).forEach(m => m.dispose()); if (o.isInstancedMesh) o.dispose(); });
}

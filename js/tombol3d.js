// Tombol transparan di atas permainan: tuas kiri untuk mengarahkan dan empat tombol bulat di kanan. Lambangnya buatan sendiri.
// Juga membaca papan ketik dan gamepad yang tersambung ke perangkat.
const { max, min, abs, hypot } = Math;
export const LAMBANG = {
  lompat: '<path d="M16 25V9M8.500 16 16 8l7.500 8"/><path d="M8 28.500h16"/>',
  nos: '<path d="M17.500 3.500 8 18h7l-1.500 10.500L24 13.500h-7.500Z" fill="currentColor" stroke-linejoin="round"/>',
  klakson: '<path d="M5 13v6h5l9 5.500v-17L10 13Z" fill="currentColor" stroke-linejoin="round"/><path d="M23 12.500q2.500 3.500 0 7M26.500 9.500q5 6.500 0 13"/>',
  putar: '<path d="M25.500 17a9.500 9.500 0 1 1-3-7.500"/><path d="M23.500 3.500v6.500H17"/>'
};
// daftar: [{ id, nama: [id, en], warna, tuts: [], pad }]. tekan(id) dipanggil sekali setiap tombol ditekan.
export function buatTombol(induk, daftar, tekan, tulis) {
  const akar = document.createElement('div'); akar.id = 'kendali'; akar.hidden = true;
  akar.innerHTML = `<div id="tuas" role="img" aria-label="Tuas arah kiri dan kanan"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M20 48 8 60l12 12M100 48l12 12-12 12"/></svg><i></i></div><div id="aksi">${daftar.map(d => `<button type="button" data-id="${d.id}" style="--w:${d.warna}"><svg viewBox="0 0 32 32" aria-hidden="true">${LAMBANG[d.id]}</svg><small></small></button>`).join('')}</div>`;
  induk.append(akar); const tuas = akar.querySelector('#tuas'), kenop = tuas.querySelector('i'), tombol = Object.fromEntries([...akar.querySelectorAll('button')].map(b => [b.dataset.id, b])); let arahTuas = 0, jari = null, pusat = 0, arahPad = 0; const tahan = new Set(), padLama = {};
  for (const d of daftar) { const b = tombol[d.id]; b.setAttribute('aria-label', d.nama.join(' / ')); b.querySelector('small').textContent = tulis(...d.nama); }
  const picu = id => { if (akar.hidden || document.hidden) return; const b = tombol[id]; b.classList.remove('kena'); void b.offsetWidth; b.classList.add('kena'); tekan(id); };
  // Ditekan saat jari menyentuh, tidak menunggu jari diangkat.
  for (const id in tombol) { tombol[id].addEventListener('pointerdown', e => { e.preventDefault(); picu(id); }); tombol[id].addEventListener('click', e => { if (!e.detail) picu(id); }); } akar.addEventListener('contextmenu', e => e.preventDefault());
  const geser = e => { const u = max(-1, min(1, (e.clientX - pusat) / 42)); arahTuas = abs(u) < .12 ? 0 : u; kenop.style.transform = `translate(${u * 30}px)`; };
  tuas.addEventListener('pointerdown', e => { if (jari !== null) return; e.preventDefault(); jari = e.pointerId; const r = tuas.getBoundingClientRect(); pusat = r.left + r.width / 2; try { tuas.setPointerCapture(jari); } catch { /* tidak wajib */ } tuas.classList.add('pegang'); geser(e); });
  tuas.addEventListener('pointermove', e => { if (e.pointerId === jari) geser(e); });
  const lepas = e => { if (e && e.pointerId !== jari) return; jari = null; arahTuas = 0; kenop.style.transform = ''; tuas.classList.remove('pegang'); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) tuas.addEventListener(n, lepas);
  const TUTS = Object.fromEntries(daftar.flatMap(d => d.tuts.map(k => [k, d.id]))), KIRI = ['ArrowLeft', 'KeyA'], KANAN = ['ArrowRight', 'KeyD'];
  addEventListener('keydown', e => { if (akar.hidden || e.ctrlKey || e.metaKey || e.altKey) return; if (KIRI.includes(e.code) || KANAN.includes(e.code)) { tahan.add(e.code); e.preventDefault(); } else if (TUTS[e.code] && !(e.target.closest?.('button,a') && e.code === 'Space')) { e.preventDefault(); if (!e.repeat) picu(TUTS[e.code]); } });
  addEventListener('keyup', e => tahan.delete(e.code)); addEventListener('blur', () => { tahan.clear(); lepas(); });
  function gamepad() {
    arahPad = 0; const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p) return; const x = p.axes[0] || 0; arahPad = p.buttons[14]?.pressed ? -1 : p.buttons[15]?.pressed ? 1 : abs(x) > .18 ? x : 0;
    for (const d of daftar) { const kini = !!p.buttons[d.pad]?.pressed; if (kini && !padLama[d.id]) picu(d.id); padLama[d.id] = kini; }
  }
  return {
    akar, tombol, baca() { gamepad(); const k = KANAN.some(c => tahan.has(c)) - KIRI.some(c => tahan.has(c)); return max(-1, min(1, arahTuas + arahPad + k)); },
    tampil: v => { akar.hidden = !v; if (!v) { lepas(); tahan.clear(); } }, isi(id, k) { tombol[id].style.setProperty('--isi', k.toFixed(3)); tombol[id].classList.toggle('kosong', k < .999 / 3); }, ajak(id, v) { tombol[id].classList.toggle('ajak', v); }
  };
}

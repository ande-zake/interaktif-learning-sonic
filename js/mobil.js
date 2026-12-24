// Semua mobil digambar dari nol. Menghadap ke kanan, kotak gambar 320 x 180, tanah di y = 165.
const G = '#2b2350'; // garis tepi
const garis = `stroke="${G}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

// Gradasi bersama: memberi kesan bulat dan mengilap pada warna apa pun.
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="volume" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".38" stop-color="#fff" stop-opacity=".06"/>
    <stop offset=".6" stop-color="#1b1140" stop-opacity="0"/><stop offset="1" stop-color="#1b1140" stop-opacity=".38"/></linearGradient>
  <linearGradient id="kaca" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#f4fdff"/><stop offset=".5" stop-color="#a9e4fb"/><stop offset="1" stop-color="#5fb4dd"/></linearGradient>
  <linearGradient id="kilap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="lampu" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffc83d"/></radialGradient>
  <radialGradient id="ban" r=".5"><stop offset=".7" stop-color="#2a2540"/><stop offset=".88" stop-color="#4c4668"/><stop offset="1" stop-color="#211c36"/></radialGradient>
  <linearGradient id="velg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfcbe0"/></linearGradient>
</defs></svg>`);

const lapis = (d, c) => `<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#volume)" ${garis}/>`;
const kaca = d => `<path d="${d}" fill="url(#kaca)" ${garis}/>`;
const kilap = d => `<path d="${d}" fill="url(#kilap)"/>`;
const bulat = (x, y, r, isi) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${isi}" ${garis}/>`;
const duri = (x, y, a, c, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${lapis('M-17 12C-9 6-6-12-2-18Q0-21 2-18C6-12 9 6 17 12Z', c)}</g>`;

const MOBIL = {
  durian: {
    nama: 'Si Durian', warna: '#5bbf4a', roda: [[84, 134, 31], [240, 134, 31]],
    badan: c => [[50, 88, -56], [70, 69, -44], [94, 54, -30], [121, 45, -16], [150, 41, -4], [179, 43, 9], [206, 52, 24]].map(([x, y, a]) => duri(x, y, a, c)).join('')
      + lapis('M24 120C22 100 38 92 54 86C82 54 116 44 154 44C196 44 222 62 244 86C278 88 300 100 300 122Q300 138 284 138H40Q25 138 24 120Z', c)
      + kilap('M66 86C92 60 120 52 150 52C130 60 104 70 84 90Q72 94 66 86Z')
      + kaca('M140 88C144 66 160 57 182 57C206 57 222 70 233 87Q237 95 228 95H147Q139 95 140 88Z')
      + `<path d="M184 58V95" ${garis}/><path d="M152 84C156 72 164 66 175 65" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`
      + [[62, 104], [112, 80], [124, 108], [160, 112], [196, 110]].map(([x, y]) => `<path d="M${x - 7} ${y + 4}Q${x - 2} ${y + 1} ${x} ${y - 6}Q${x + 2} ${y + 1} ${x + 7} ${y + 4}" fill="none" ${garis} opacity=".55"/>`).join('')
      + `<ellipse cx="285" cy="110" rx="8" ry="10" fill="url(#lampu)" ${garis}/>`
  },
  becak: {
    nama: 'Becak Turbo', warna: '#ff5252', roda: [[82, 138, 27], [246, 131, 34]],
    badan: c => `<path d="M34 96H58" ${garis} stroke-width="8"/>
      <ellipse cx="30" cy="72" rx="9" ry="23" fill="#ffd23f" ${garis}/><ellipse cx="30" cy="120" rx="9" ry="23" fill="#ffd23f" ${garis}/>${bulat(31, 96, 8, 'url(#velg)')}
      <path d="M174 76C172 92 172 102 173 116M264 74C266 90 266 104 265 118" fill="none" ${garis} stroke-width="5"/>`
      + lapis('M184 118V96Q184 80 200 80H206Q216 80 217 92L219 104H240Q250 104 250 118Z', '#7a5cff')
      + lapis('M48 106C48 90 62 86 82 86H128C152 86 150 112 174 114H270C292 114 302 122 300 134Q298 146 282 146H68C50 146 48 126 48 106Z', c)
      + kilap('M58 102C60 93 70 91 84 91H126C136 91 140 97 143 103C120 98 86 98 60 108Z')
      + lapis('M146 82C144 38 174 18 212 18C254 18 282 42 288 78Q276 64 264 77Q252 63 240 76Q228 62 216 76Q204 62 193 77Q181 64 170 80Q158 68 146 82Z', '#ffd23f')
      + kilap('M160 58C166 36 188 25 212 25C194 32 178 44 172 62Q164 66 160 58Z')
      + `<path d="M193 76C192 52 200 32 212 19M240 75C240 50 228 30 212 19" fill="none" ${garis} opacity=".4"/>`
      + `<ellipse cx="292" cy="126" rx="6" ry="8" fill="url(#lampu)" ${garis}/>`
  },
  kapal: {
    nama: 'Kapal Roda', warna: '#3fa7ff', roda: [[100, 139, 26], [222, 139, 26]],
    badan: c => `<path d="M146 60V14" ${garis} stroke-width="5"/>`
      + lapis('M148 16C166 8 178 26 200 16C196 26 196 34 201 42C180 52 168 34 148 44Z', '#ff8a3d')
      + lapis('M86 96V70Q86 54 102 54H180C200 54 210 74 218 96Z', '#fffaf0')
      + [110, 140, 170].map(x => bulat(x, 73, 8.5, 'url(#kaca)')).join('')
      + lapis('M20 86C70 98 246 98 306 76C306 114 280 144 236 144H86C46 144 22 122 20 86Z', c)
      + '<path d="M36 114C46 104 56 104 66 113S86 122 96 113 116 104 126 113 146 122 156 113 176 104 186 113 206 122 216 113 236 104 246 113 266 120 284 107" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>'
      + kilap('M34 96C90 104 240 104 292 87C288 94 284 98 280 101C220 108 90 108 38 104Z')
  },
  kumbang: {
    nama: 'Kumbang Lampu', warna: '#ff8a3d', roda: [[92, 137, 28], [226, 137, 28]],
    badan: c => `<path d="M240 66C240 44 248 32 266 30M222 60C218 38 224 22 238 16" fill="none" ${garis} stroke-width="4"/>${bulat(269, 29, 7, 'url(#lampu)')}${bulat(241, 15, 7, 'url(#lampu)')}`
      + lapis('M190 72C240 48 298 74 300 116Q300 143 274 143H190Z', '#5a4b9c')
      + lapis('M30 128C24 66 70 30 130 30C192 30 226 70 222 130Q221 143 208 143H44Q32 143 30 128Z', c)
      + `<path d="M130 31C139 66 139 106 134 143" fill="none" ${garis}/>`
      + [[78, 88, 13], [106, 58, 9], [112, 114, 10], [170, 62, 10], [180, 98, 13]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.1}" fill="${G}" opacity=".88"/>`).join('')
      + kilap('M50 88C56 56 86 40 118 39C94 50 74 68 66 94Q54 100 50 88Z')
      + bulat(266, 97, 18, 'url(#lampu)') + '<ellipse cx="260" cy="90" rx="5" ry="4" fill="#fff"/>'
      + '<path d="M274 126Q284 129 291 121" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
  },
  bambu: {
    nama: 'Bambu Balap', warna: '#ffd23f', roda: [[78, 126, 39], [266, 144, 21]],
    badan: c => ['M104 88C100 62 84 50 58 42', 'M128 88C126 56 110 40 86 30', 'M152 88C152 56 138 36 116 24'].map(d =>
        `<path d="${d}" fill="none" stroke="${G}" stroke-width="19" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8fc94a" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d3f09a" stroke-width="4" stroke-linecap="round"/>`).join('')
      + kaca('M160 94C162 64 178 54 198 55C222 56 234 74 240 94Z')
      + '<path d="M172 84C175 72 182 65 192 64" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
      + lapis('M52 84H236C262 84 278 92 286 104Q290 112 280 112H52Q38 112 38 98T52 84Z', c)
      + lapis('M64 110H270C294 110 308 116 313 126Q316 138 300 138H64Q50 138 50 124T64 110Z', c)
      + `<path d="M132 85Q138 98 132 111M206 85Q212 98 206 111M150 111Q156 124 150 137M222 111Q228 124 222 137" fill="none" ${garis} opacity=".6"/>`
      + kilap('M58 88H232C250 88 262 91 270 97H58Q50 92 58 88Z')
  },
  gajah: {
    nama: 'Gajah Gas', warna: '#9b7bff', roda: [[84, 135, 30], [196, 135, 30]],
    badan: c => `<path d="M34 82C16 80 14 96 20 108" fill="none" ${garis} stroke-width="5"/>`
      + lapis('M62 64V44Q62 32 74 32H108Q120 32 120 44V64Z', '#ffd23f') + `<path d="M80 32Q80 22 91 22T102 32" fill="none" ${garis} stroke-width="5"/>`
      + lapis('M28 126C20 82 52 54 98 54C130 54 148 56 162 46C180 26 214 24 234 38C258 54 254 78 261 96C266 110 284 110 287 96C289 86 298 82 305 87C314 94 311 108 306 118C297 137 276 141 254 141H42Q30 141 28 126Z', c)
      + kilap('M42 96C46 72 70 62 98 62C120 62 134 62 146 60C120 70 82 74 58 100Q44 108 42 96Z')
      + lapis('M176 58C150 50 134 66 138 90C142 114 164 122 180 110C196 98 196 66 176 58Z', '#ffb3d4')
      + `<ellipse cx="222" cy="70" rx="7" ry="8.5" fill="${G}"/><circle cx="224.500" cy="66.500" r="2.800" fill="#fff"/>
      <ellipse cx="214" cy="92" rx="8" ry="5" fill="#ff8fbf" opacity=".6"/>
      <path d="M236 98C238 114 250 120 262 114C254 112 248 106 247 97Z" fill="#fffaf0" ${garis}/>`
  }
};

// Pola di dalam roda berjari-jari 1, lalu diperbesar sesuai mobil.
const RODA = {
  bintang: ['Roda bintang', '<path d="M0-.5.15-.2.48-.155.24.08.29.4 0 .25-.29.4-.24.08-.48-.155-.15-.2Z" fill="#ffc928" stroke="#ffc928" stroke-width=".12" stroke-linejoin="round"/>'],
  bunga: ['Roda bunga', [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-.32" r=".2" fill="#ff8fc4" transform="rotate(${a})"/>`).join('') + '<circle r=".17" fill="#ffd23f"/>'],
  semangka: ['Roda semangka', '<circle r=".6" fill="#4fae52"/><circle r=".53" fill="#fff"/><circle r=".48" fill="#ff5d6c"/>' + [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-.3" rx=".045" ry=".085" fill="#2b2350" transform="rotate(${a})"/>`).join('')]
};

const gambarRoda = (jenis, x, y, r) => `<g transform="translate(${x} ${y}) scale(${r})">
  <circle r="1" fill="url(#ban)"/><g class="putar"><circle r=".68" fill="url(#velg)"/>${RODA[jenis][1]}</g>
  <path d="M-.72-.42A.83.83 0 0 1-.2-.81" fill="none" stroke="#fff" stroke-width=".08" stroke-linecap="round" opacity=".55"/></g>`;
const ruangRoda = (x, y, r) => `<path d="M${x - r - 4} ${y}A${r + 4} ${r + 4} 0 0 1 ${x + r + 4} ${y}Z" fill="#1d1738"/>`;

function gambarMobil(id, warna, roda) {
  const m = MOBIL[id];
  return m.badan(warna || m.warna) + (m.foto ? '' : m.roda.map(r => ruangRoda(...r)).join(''))
    + m.roda.map(([x, y, r]) => gambarRoda(roda, x, y, r)).join('');
}

// Truk monster 2D untuk halaman desain. Butuh mobil.js.
// Kotak gambar 320 x 240, tanah di y = 226. Memakai alat gambar yang sama dengan garasi 2D.
const titikRoda = [[80, 180, 46], [244, 180, 46]];
const tonjol = Array.from({ length: 18 }, (_, i) => `<rect x="-.12" y="-1.06" width=".24" height=".2" rx=".05" fill="#1b1730" transform="rotate(${i * 20})"/>`).join('');
const rodaBesar = (x, y, r, velg, hias) => `<g transform="translate(${x} ${y}) scale(${r})"><g class="putar">${tonjol}</g><circle r=".95" fill="url(#ban)"/>
  <circle r=".6" fill="${velg}"/><circle r=".6" fill="url(#volume)" stroke="#2b2350" stroke-width=".05"/><g class="putar">${hias}</g>
  <circle r=".14" fill="url(#velg)" stroke="#2b2350" stroke-width=".04"/>
  <path d="M-.68-.4A.79.79 0 0 1-.2-.76" fill="none" stroke="#fff" stroke-width=".07" stroke-linecap="round" opacity=".5"/></g>`;
const putar = (n, isi) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n})">${isi}</g>`).join('');
const pegas = (x1, y1, x2, y2, c) => {
  let d = `M${x1} ${y1}`;
  for (let i = 1; i < 9; i++) { const t = i / 9; d += `L${x1 + (x2 - x1) * t + (i % 2 ? 8 : -8)} ${y1 + (y2 - y1) * t}`; }
  d += `L${x2} ${y2}`;
  return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#d9d6e6" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2b2350" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
};
const kaki = c => `<rect x="62" y="140" width="200" height="13" rx="6.500" fill="#4a4468" ${garis}/>
  <path d="M84 200H240" stroke="#2b2350" stroke-width="10" stroke-linecap="round"/>${pegas(136, 150, 112, 198, c)}${pegas(188, 150, 212, 198, c)}`;
const mata = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6.500" ry="8" fill="#2b2350"/><circle cx="${x + 2.2}" cy="${y - 3}" r="2.500" fill="#fff"/>`;
const pipa = (x, y) => `<path d="M${x} ${y}V${y - 34}Q${x} ${y - 44} ${x - 11} ${y - 45}" fill="none" stroke="#2b2350" stroke-width="13" stroke-linecap="round"/><path d="M${x} ${y}V${y - 34}Q${x} ${y - 44} ${x - 11} ${y - 45}" fill="none" stroke="#d5d8e4" stroke-width="8" stroke-linecap="round"/>`;

const loreng = d => d.map(x => `<path d="${x}" fill="#2b2350" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/>`).join('');
const ekor = (d, c) => `<path d="${d}" fill="none" stroke="#2b2350" stroke-width="18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2b2350" stroke-width="12" stroke-dasharray="6 13" stroke-dashoffset="-14"/>`;
const tabung = (x, y) => `<g transform="translate(${x} ${y}) rotate(-24)"><rect x="-26" y="-11" width="48" height="22" rx="10" fill="#2458ff"/><rect x="-26" y="-11" width="48" height="22" rx="10" fill="url(#volume)" ${garis}/><rect x="20" y="-5" width="9" height="10" rx="2" fill="url(#velg)" ${garis}/><path d="M-4-7L-11 2H-4L-7 8L4-2H-3L1-7Z" fill="#ffd23f"/></g>`;

const TRUK = [
  {
    nama: 'Landak Lumpur', knal: [[30, 116]], api: ['#ff6a1f', '#ffd23f'], cat: ['#8a5a3c', '#c2562f', '#5f7a3a'],
    teks: 'Landak hutan yang suka kubangan. Duri di punggungnya bergoyang saat mendarat.',
    main: 'Belajar berhitung: kumpulkan daun di setiap duri.',
    gambar: c => kaki('#ff8a3d')
      + [[31, 122, -98], [31, 101, -82], [39, 80, -64], [55, 61, -48], [77, 47, -33], [102, 38, -18], [129, 35, -4], [156, 38, 10], [181, 48, 24], [203, 63, 38]].map(([x, y, a]) => duri(x, y, a, c, 1.15)).join('')
      + lapis('M60 142C70 90 130 62 190 66C222 70 236 88 250 98C272 102 292 108 301 117Q306 126 297 133Q286 143 268 143H70Q58 143 60 142Z', '#f3dcb4')
      + lapis('M30 132C20 82 66 36 130 35C180 35 210 54 220 78C200 80 190 94 187 112C184 130 180 143 166 143H42Q31 143 30 132Z', c)
      + kilap('M48 92C60 60 94 44 128 42C102 52 80 68 64 98Q52 104 48 92Z')
      + kaca('M112 96C114 72 128 62 148 62C164 62 174 68 178 78C172 84 168 92 167 102H118Q112 102 112 96Z')
      + '<path d="M124 90C126 78 132 72 142 70" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
      + [[62, 118], [84, 100], [88, 126], [112, 120], [138, 124], [160, 118]].map(([x, y]) => `<path d="M${x - 6} ${y + 5}L${x} ${y - 6}L${x + 6} ${y + 5}" fill="none" stroke="#f3dcb4" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`).join('')
      + `<circle cx="210" cy="86" r="12" fill="${c}" ${garis}/><circle cx="211" cy="87" r="6" fill="#ffc0b0"/>`
      + mata(242, 109) + '<ellipse cx="232" cy="123" rx="8" ry="5" fill="#ff9d8a" opacity=".6"/>'
      + `<ellipse cx="301" cy="117" rx="8" ry="7" fill="#2b2350"/><circle cx="299" cy="114.500" r="2" fill="#fff"/><path d="M268 129Q279 134 288 127" fill="none" ${garis}/>`,
    velg: '#ff8a3d', hias: putar(5, '<path d="M0-.54C.17-.44.17-.26 0-.16C-.17-.26-.17-.44 0-.54Z" fill="#fff3d6" stroke="#2b2350" stroke-width=".03"/>')
  },
  {
    nama: 'Paus Gempa', knal: [[36, 118]], api: ['#2f9be8', '#c9f3ff'], cat: ['#2f86d8', '#1fa7a0', '#6a62d6'],
    teks: 'Paus biru raksasa beroda besar. Lubang napasnya menyemburkan air saat ngebut.',
    main: 'Belajar sains: mana yang terapung dan mana yang tenggelam?',
    gambar: c => kaki('#ffd23f')
      + '<path d="M166 58C166 38 156 28 142 28M172 58C172 34 172 26 172 16M178 58C178 38 188 28 202 28" fill="none" stroke="#2b2350" stroke-width="9" stroke-linecap="round"/><path d="M166 58C166 38 156 28 142 28M172 58C172 34 172 26 172 16M178 58C178 38 188 28 202 28" fill="none" stroke="#9fe3ff" stroke-width="5" stroke-linecap="round"/>'
      + lapis('M66 134C40 122 28 98 28 74C14 71 5 58 6 43C20 42 31 49 35 60C41 47 54 40 68 43C66 59 57 70 44 74C48 90 62 98 88 100Z', c)
      + lapis('M42 122C44 84 96 57 164 56C238 56 296 76 301 112Q302 143 268 143H66Q42 143 42 122Z', c)
      + lapis('M142 143C200 141 256 132 301 114Q301 143 268 143Z', '#fff6e2')
      + '<path d="M176 143C214 140 256 133 296 121M206 143C236 140 266 135 296 128" fill="none" stroke="#2b2350" stroke-width="2.500" opacity=".45"/>'
      + kilap('M66 100C86 76 124 65 164 64C134 72 108 84 88 104Q70 110 66 100Z')
      + kaca('M112 98C114 80 128 74 146 74H182C194 74 200 84 202 98Q202 103 196 103H118Q112 103 112 98Z') + `<path d="M156 74V103" ${garis}/>`
      + '<path d="M124 93C126 84 132 81 142 81" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
      + mata(250, 101) + '<ellipse cx="238" cy="115" rx="8" ry="5" fill="#ff9fb8" opacity=".6"/>',
    velg: '#ffd23f', hias: putar(6, '<path d="M-.13-.2C-.2-.4 0-.42.02-.54C.16-.42.18-.3.1-.18Z" fill="#2f86d8" stroke="#2b2350" stroke-width=".03"/>')
  },
  {
    nama: 'Komodo Karang', knal: [[34, 118]], api: ['#2fae5f', '#d9ff8a'], cat: ['#3f9c6b', '#d9822b', '#7a6fb0'],
    teks: 'Komodo pemanjat batu. Ekornya menjadi sayap belakang, lidahnya menjulur saat senang.',
    main: 'Belajar pola: susun urutan warna batu untuk dipanjat.',
    gambar: c => kaki('#ff5d6c')
      + pipa(100, 84)
      + '<path d="M296 118H311M311 118L319 112M311 118L319 124" fill="none" stroke="#ff4d6a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
      + lapis('M64 134C26 128 6 98 18 52C30 80 50 94 86 96Z', c)
      + [[128, 66, -30], [146, 55, -16], [166, 50, -2], [186, 53, 14], [204, 63, 30]].map(([x, y, a]) => duri(x, y, a, '#ffb03a', .8)).join('')
      + lapis('M36 124C38 98 72 86 108 82C122 60 146 50 170 51C200 53 214 68 228 84C262 84 298 94 304 110Q306 124 290 127L256 131Q250 143 234 143H58Q36 143 36 124Z', c)
      + kilap('M56 110C66 98 88 92 114 89C128 68 146 58 168 58C148 66 134 78 126 96C100 98 78 102 66 114Q54 118 56 110Z')
      + kaca('M130 92C136 72 150 64 168 64C186 64 198 74 208 88Q211 97 202 97H136Q129 97 130 92Z') + `<path d="M170 64V97" ${garis}/>`
      + '<path d="M144 86C148 77 153 73 161 72" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
      + [[58, 116], [88, 110], [118, 116], [148, 112], [178, 116], [208, 111]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#fff" opacity=".28"/><ellipse cx="${x + 13}" cy="${y + 13}" rx="6" ry="4" fill="#fff" opacity=".2"/>`).join('')
      + mata(246, 100) + '<circle cx="292" cy="104" r="2.500" fill="#2b2350"/><path d="M256 119C272 120 284 118 296 114" fill="none" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/>',
    velg: '#ff5d6c', hias: putar(3, '<path d="M-.1-.18L-.16-.5L0-.42L.16-.5L.1-.18Z" fill="#fff3d6" stroke="#2b2350" stroke-width=".03" stroke-linejoin="round"/>')
  },
  {
    nama: 'Macan Turbo', knal: [[28, 112], [28, 98]], api: ['#2458ff', '#7fe6ff'], cat: ['#f58a1f', '#e9e4da', '#d9a52e'],
    teks: 'Macan loreng tercepat di rawa. Tabung NOS di punggung, dua knalpot di belakang.',
    main: 'Semburan: api biru panjang.',
    gambar: c => kaki('#2ec4e6')
      + ekor('M52 112C24 108 8 88 12 62C14 46 26 40 34 48', c)
      + [[98], [112]].map(([y]) => `<path d="M66 ${y + 20}H34" stroke="#2b2350" stroke-width="14" stroke-linecap="round"/><path d="M66 ${y + 20}H34" stroke="#d5d8e4" stroke-width="8" stroke-linecap="round"/><ellipse cx="30" cy="${y + 20}" rx="3.500" ry="5.500" fill="#2b2350"/>`).join('')
      + lapis('M214 66C208 46 222 38 232 44C240 48 244 58 242 68Z', c) + '<path d="M221 60C218 50 226 47 231 52C235 56 236 62 235 66Z" fill="#2b2350"/>'
      + lapis('M46 126C44 104 60 92 90 88C108 62 138 50 168 50C186 50 200 55 211 64C224 56 254 56 270 72C280 82 284 90 290 98C308 100 312 118 304 128Q298 143 270 143H66Q48 143 46 126Z', c)
      + loreng(['M70 96L82 91L84 122Q76 108 70 96Z', 'M98 80L110 70L108 116Q98 98 98 80Z', 'M62 143L72 118L78 143Z', 'M92 143L100 122L108 143Z', 'M204 143L212 112L220 143Z', 'M212 66L224 62L220 96Q212 82 212 66Z', 'M236 60L247 61L242 82Q236 72 236 60Z', 'M257 64L266 70L256 84Z', 'M222 118L246 116L224 126Z', 'M224 134L246 124L230 140Z'])
      + lapis('M262 112C272 98 296 94 305 106C314 120 304 136 288 138C270 140 256 128 262 112Z', '#fff3dc')
      + kilap('M100 86C114 66 138 56 166 56C144 64 126 74 116 90Q104 96 100 86Z')
      + kaca('M124 94C128 72 144 62 164 62H176C192 62 200 76 202 92Q202 99 195 99H130Q123 99 124 94Z') + `<path d="M164 62V99" ${garis}/>`
      + '<path d="M136 90C139 78 145 71 154 69" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
      + tabung(80, 74) + mata(258, 94) + '<path d="M247 81Q256 76 266 82" fill="none" stroke="#2b2350" stroke-width="4.500" stroke-linecap="round"/>'
      + '<path d="M296 100Q308 98 310 105Q306 113 300 111Q294 106 296 100Z" fill="#e8577a" stroke="#2b2350" stroke-width="2.500"/><path d="M301 112Q300 124 284 124M274 114L252 110M274 119L252 121" fill="none" stroke="#2b2350" stroke-width="2.800" stroke-linecap="round"/><path d="M287 125L290 134L294 123Z" fill="#fff" stroke="#2b2350" stroke-width="2" stroke-linejoin="round"/>',
    velg: '#2ec4e6', hias: putar(4, '<path d="M-.15-.2Q0-.34 .15-.2Q.17-.08 0-.1Q-.17-.08-.15-.2Z" transform="translate(0 -.12)" fill="#fff"/><path d="M-.05-.5L.05-.5L.03-.38L-.03-.38Z" fill="#2b2350"/>')
  },
  {
    nama: 'Badak Baja', knal: [[88, 32], [106, 30]], tegak: true, api: ['#ff5a1f', '#ffe07a'], cat: ['#7d879c', '#8c6f5a', '#4f7d78'],
    teks: 'Badak bercula satu yang paling kuat. Kulitnya berlapis seperti baja, suka mendorong teman keluar dari lumpur.',
    main: 'Semburan: api jingga ke atas dan asap tebal.',
    gambar: c => kaki('#ffb52e') + pipa(100, 92) + pipa(118, 90)
      + lapis('M280 98C296 90 304 72 304 48C318 70 322 94 306 116Z', '#fff0d0')
      + lapis('M222 72C214 54 220 42 230 40C240 46 244 60 240 74Z', c)
      + lapis('M36 122C34 92 50 78 78 76H128C140 58 158 52 178 52C200 52 212 62 220 72C246 64 272 76 284 92C300 96 312 106 311 120Q310 143 284 143H60Q38 143 36 122Z', c)
      + '<path d="M76 77C86 98 86 120 78 142M118 78C124 90 124 98 120 106C112 120 114 132 118 142M222 74C212 92 212 122 224 142" fill="none" stroke="#2b2350" stroke-width="3.500" stroke-linecap="round" opacity=".6"/>'
      + [[52, 100], [52, 124], [98, 94], [98, 128], [200, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="url(#velg)" stroke="#2b2350" stroke-width="2"/>`).join('')
      + kilap('M48 100C54 86 66 82 84 82H112C96 88 74 92 60 106Q50 110 48 100Z')
      + kaca('M134 94C138 72 150 62 168 62C188 62 202 72 206 90Q207 99 199 99H140Q133 99 134 94Z') + `<path d="M170 62V99" ${garis}/>`
      + '<path d="M145 90C147 79 152 72 160 69" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
      + mata(256, 98) + '<path d="M244 84Q254 80 264 86" fill="none" stroke="#2b2350" stroke-width="4.500" stroke-linecap="round"/><ellipse cx="300" cy="114" rx="3.500" ry="4.500" fill="#2b2350"/><path d="M274 128Q288 132 300 126" fill="none" stroke="#2b2350" stroke-width="3" stroke-linecap="round"/>',
    velg: '#ffb52e', hias: putar(6, '<circle cy="-.38" r=".09" fill="#fff3d6" stroke="#2b2350" stroke-width=".03"/>')
  },
  {
    nama: 'Gajah Gas', knal: [[30, 116]], api: ['#a03cff', '#ffb3f2'], cat: ['#8d9fd6', '#d98cab', '#7fae9b'],
    teks: 'Gajah besar yang ramah. Belalainya menyemprot air untuk membersihkan truk yang kotor.',
    main: 'Semburan: api ungu dan bunyi terompet.',
    gambar: c => kaki('#ff6fa3')
      + '<path d="M66 134H34" stroke="#2b2350" stroke-width="16" stroke-linecap="round"/><path d="M66 134H34" stroke="#d5d8e4" stroke-width="10" stroke-linecap="round"/>'
      + `<path d="M282 112C308 122 322 102 312 82C306 70 310 58 322 56" fill="none" stroke="#2b2350" stroke-width="27" stroke-linecap="round"/><path d="M282 112C308 122 322 102 312 82C306 70 310 58 322 56" fill="none" stroke="${c}" stroke-width="21" stroke-linecap="round"/>`
      + '<path d="M300 104L308 111M305 92L317 91M303 78L314 73" stroke="#2b2350" stroke-width="2.500" stroke-linecap="round" opacity=".45"/>'
      + lapis('M36 122C32 80 74 50 128 48C168 46 196 50 214 58C246 44 286 60 294 92C298 112 292 126 284 134Q278 143 262 143H60Q38 143 36 122Z', c)
      + kilap('M52 98C62 70 96 56 130 55C104 64 82 76 68 100Q56 108 52 98Z')
      + kaca('M108 94C112 70 126 62 144 62H160C176 62 184 74 186 92Q186 99 179 99H114Q107 99 108 94Z') + `<path d="M146 62V99" ${garis}/>`
      + '<path d="M119 90C122 79 127 72 136 70" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>'
      + lapis('M232 66C206 54 186 74 190 102C194 128 220 134 234 114C244 100 246 78 232 66Z', c) + '<path d="M226 76C210 72 200 84 203 102C207 116 220 116 227 106C234 94 234 82 226 76Z" fill="#ffb9cc" opacity=".8"/>'
      + mata(264, 88) + '<ellipse cx="256" cy="104" rx="8" ry="5" fill="#ff8fae" opacity=".6"/>'
      + lapis('M268 120C282 128 296 126 304 118C304 134 284 142 266 132Z', '#fffaf0'),
    velg: '#ff6fa3', hias: putar(5, '<ellipse cy="-.36" rx=".11" ry=".15" fill="#fff" stroke="#2b2350" stroke-width=".03"/>')
  }
];
const gambarTruk = (t, c) => `<ellipse cx="162" cy="227" rx="140" ry="8" fill="#1b1140" opacity=".25"/><g transform="translate(0 -20)">${t.gambar(c)}</g>${titikRoda.map(r => rodaBesar(...r, t.velg, t.hias)).join('')}`;

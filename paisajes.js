/* Ascenso · fondos animados de los Senderos. Dibujos originales hechos con código, como los jefes (jefes.js).
 * pathScene(emblema, avance) devuelve la escena; con avance (0 a 1) la luz sube por el camino. */

const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const hill = (pts, c) => `<path d="${curve([[-10, 130], ...pts, [330, 130]], false)}L330 140H-10Z" fill="${c}"/>`;
/** Partículas: pétalos, luciérnagas, lluvia o vapor. */
const bits = (kind, n, c) => `<g class="ps-${kind}" fill="${c}">${row(n, i => {
  const x = (i * 97 + 23) % 330, y = (i * 41 + 9) % 112, d = `style="animation-delay:${-(i * 1.7 % 9).toFixed(1)}s"`;
  return kind === 'rain' ? `<path d="M${x} ${y}l-3 11" stroke="${c}" stroke-width="1" ${d}/>`
    : kind === 'petal' ? `<path d="M${x} ${y}q4 -4 7 0q-3 4 -7 0Z" ${d}/>` : `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * .5}" ${d}/>`;
})}</g>`;
/** Punto del camino según el avance. */
function along(pts, p) {
  const len = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let left = Math.max(0, Math.min(1, p)) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (left <= len[i]) return pts[i].map((v, k) => v + (pts[i + 1][k] - v) * left / len[i]);
    left -= len[i];
  }
  return pts.at(-1);
}
const STAIR = [[96, 118], [150, 98], [128, 82], [172, 66], [156, 52], [186, 36]];
const TRAIL = [[150, 118], [118, 104], [176, 90], [146, 78], [172, 69]];
const pine = (x, y, h, c) => `<path d="M${x} ${y - h}L${x + h * .28} ${y - h * .5}H${x + h * .14}L${x + h * .36} ${y}H${x - h * .36}L${x - h * .14} ${y - h * .5}H${x - h * .28}Z" fill="${c}"/>`;

const SCENES = {
  // montaña con escalera hasta el banderín
  shugyo: { sky: ['#2a1f38', '#8a4a50', '#eaa468'], sun: [246, 44, 20, '#ffe0a8'], way: STAIR, mist: '#f3c9a0', bits: ['petal', 14, '#f6c3b4'],
    draw: () => hill([[30, 74], [80, 88], [130, 70], [210, 86], [280, 62]], '#74404f')
      + `<path d="M40 130L118 70L186 30L232 74L292 130Z" fill="#33202f"/><path d="M186 30L232 74L292 130H214L200 84Z" fill="#241622"/><path d="M186 30L168 41L178 45L186 40L196 48L203 46Z" fill="#f7dcc0"/>
      <path d="M${STAIR.map(p => p.join(' ')).join('L')}" fill="none" stroke="#e8b98a" stroke-width="4" stroke-dasharray="2.500 2"/><path d="M186 36V16" stroke="#070605" stroke-width="2"/><path d="M186 16L204 21L186 27Z" fill="#d8693a" class="ps-flag"/>`
      + [[18, 122, 34], [44, 126, 26], [286, 124, 36], [308, 128, 28]].map(a => pine(...a, '#170e18')).join('') },
  // mesa baja, cuenco humeante y ventana redonda a la noche
  hara: { sky: ['#1d1712', '#3a2a1e', '#5a3d27'], mist: '#c98f52', bits: ['fly', 10, '#ffd998'],
    draw: () => `<g stroke="#2a1d14" stroke-width="4"><path d="M64 0V96M256 0V96M0 18H320"/></g><circle cx="160" cy="44" r="42" fill="#17303a" stroke="#120c08" stroke-width="5"/><circle cx="176" cy="32" r="12" fill="#f3e6b8"/><path d="M121 58Q140 46 160 58T199 56A42 42 0 0 1 121 58Z" fill="#0e2027"/>
      <g class="ps-lamp"><path d="M32 0V24" stroke="#120c08" stroke-width="2"/><rect x="18" y="24" width="28" height="34" rx="10" fill="#f0a64e" stroke="#120c08" stroke-width="2.5"/><path d="M18 36H46M18 46H46" stroke="#b86d2c" stroke-width="1.5"/></g>
      <path d="M52 94H268L284 104H36Z" fill="#7d4c2c" stroke="#120c08" stroke-width="2.5"/><path d="M36 104H284V112H36Z" fill="#54301b"/>
      <path d="M126 70H194C194 88 182 95 160 95S126 88 126 70Z" fill="#6e9e98" stroke="#120c08" stroke-width="2.5"/><path d="M126 70H194L192 76H128Z" fill="#efe2c4"/><path d="M148 95H172V98H148Z" fill="#3f625e"/><path d="M212 92L252 78M214 95L255 82" stroke="#d8b878" stroke-width="2.5"/>
      <g class="ps-steam" fill="none" stroke="#f3e6d0" stroke-width="2.5" stroke-linecap="round" opacity=".6"><path d="M148 64C142 56 154 52 148 42"/><path d="M162 62C156 54 168 48 162 38"/><path d="M176 64C170 56 182 52 176 42"/></g>` },
  // jardín de arena con piedras en equilibrio y luna
  seiza: { sky: ['#141a2c', '#33405f', '#7a7f9c'], sun: [84, 36, 20, '#f1ecd4'], mist: '#b9bfd6', bits: ['fly', 12, '#ffe9a8'],
    draw: () => hill([[40, 62], [110, 74], [190, 58], [270, 72]], '#2a3350') + `<path d="M0 78H320V130H0Z" fill="#b9ad96"/>
      <g fill="none" stroke="#8d826e" stroke-width="1.6">${row(5, i => `<ellipse cx="214" cy="100" rx="${50 + i * 15}" ry="${10 + i * 5}"/>`)}<path d="M0 90Q60 84 130 92M0 100Q50 94 120 103M0 110Q50 105 122 114"/></g>
      <g stroke="#0d0f18" stroke-width="2.2"><ellipse cx="214" cy="96" rx="36" ry="13" fill="#3b4152"/><ellipse cx="212" cy="76" rx="25" ry="10" fill="#525a70"/><ellipse cx="216" cy="61" rx="16" ry="7.5" fill="#6c7590"/><ellipse cx="213" cy="50" rx="9" ry="5" fill="#8f98b2"/></g>
      <path d="M26 104V78M18 82H34L30 72H22ZM20 104H32M22 82V92H30V82" stroke="#0d0f18" stroke-width="2.5" fill="#4b5166"/><rect x="23" y="83" width="6" height="8" fill="#ffd27a" class="ps-lamp"/>` },
  // taller de madera al atardecer
  shokunin: { sky: ['#2b1c12', '#5b3820', '#a8683a'], mist: '#f0b36c', bits: ['fly', 14, '#ffe0a0'],
    draw: () => `<path d="M104 12H216V70H104Z" fill="#f2b566" stroke="#140c07" stroke-width="4"/><path d="M104 54Q132 40 160 52T216 46V70H104Z" fill="#8d4a34"/><path d="M160 12V70M104 40H216" stroke="#140c07" stroke-width="3"/><path d="M104 70L62 130H238L216 70Z" fill="#ffd58a" opacity=".16"/>
      <g stroke="#140c07" stroke-width="2.2"><path d="M22 20H88V26H22Z" fill="#4a2c18"/><path d="M34 26V40M30 40H38V62H30Z" fill="#c9c0ae"/><path d="M54 26V36L48 58H60L54 36" fill="#c9c0ae"/><path d="M76 26V34M69 34H83V42H69ZM76 42V62" fill="#8b8172"/><path d="M234 40H304V46H234ZM234 66H304V72H234Z" fill="#4a2c18"/><path d="M242 24H254V40H242ZM260 28H276V40H260ZM284 20H294V40H284ZM246 54H266V66H246ZM276 48H288V66H276Z" fill="#6e9e98"/></g>
      <path d="M30 88H290V100H30Z" fill="#8a5530" stroke="#140c07" stroke-width="2.5"/><path d="M46 100H62V130H46ZM258 100H274V130H258Z" fill="#54321b"/>
      <path d="M118 74H190V88H118Z" fill="#d9a765" stroke="#140c07" stroke-width="2.2"/><path d="M122 79H186M128 84H176" stroke="#a87a42" stroke-width="1.5"/>
      <g class="ps-plane"><path d="M140 62H176L180 74H134Z" fill="#6b3d20" stroke="#140c07" stroke-width="2.2"/><path d="M154 62L160 50L166 62Z" fill="#c9c0ae" stroke="#140c07" stroke-width="2"/></g><path d="M196 88q6 -9 11 -2q-6 4 -4 2M212 88q5 -7 9 -1" fill="none" stroke="#f0cf96" stroke-width="2.2"/>` },
  // bosque de bambú bajo la lluvia
  gaman: { sky: ['#10201c', '#24463a', '#6f9a78'], mist: '#b9d8b8', bits: ['rain', 26, '#cfe8d8'],
    draw: () => {
      const cane = (x, w, c, l, k) => `<g class="ps-sway" style="animation-delay:${-k}s;transform-origin:${x}px 130px"><path d="M${x} 130Q${x + 2} 60 ${x + 7} -10" stroke="#07110d" stroke-width="${w + 3}" fill="none"/><path d="M${x} 130Q${x + 2} 60 ${x + 7} -10" stroke="${c}" stroke-width="${w}" fill="none"/>${[18, 46, 74, 102].map(y => `<path d="M${x - w / 2 + (130 - y) * .04} ${y + k % 3 * 5}h${w + 2}" stroke="#07110d" stroke-width="1.8"/>`).join('')}${l ? `<path d="M${x + 4} 40q14 -10 26 -2q-14 4 -26 2ZM${x + 3} 44q-13 -6 -24 3q13 2 24 -3ZM${x + 2} 74q14 -8 24 2q-13 2 -24 -2Z" fill="${c}" stroke="#07110d" stroke-width="1.2"/>` : ''}</g>`;
      return row(9, i => cane(12 + i * 37, 5, '#37614c', 0, i * 1.3)) + `<path d="M130 130L152 78H172L206 130Z" fill="#8fae86"/><path d="M130 130L152 78H156L142 130Z" fill="#6c8c68"/>`
        + [[14, 11], [58, 8], [96, 12], [226, 12], [266, 8], [302, 11]].map(([x, w], i) => cane(x, w, i % 2 ? '#7fae62' : '#5d8c50', 1, i * 1.9)).join('');
    } },
  // azotea al amanecer con una figura en pica
  pica: { sky: ['#16243a', '#6b4a63', '#f0a56b'], sun: [160, 74, 26, '#ffe2a6'], mist: '#f2bd8c', bits: ['fly', 12, '#ffe3b0'],
    draw: () => hill([[30, 78], [90, 66], [170, 82], [250, 64], [300, 76]], '#4a3550')
      + `<path d="M0 98V62H26V74H48V52H74V98ZM246 98V58H270V70H292V46H320V98Z" fill="#211a2c"/><g fill="#f7c777" class="ps-lamp"><path d="M8 70h5v6H8ZM56 60h5v6H56ZM64 74h5v6H64ZM254 66h5v6H254ZM300 56h5v6H300ZM308 72h5v6H308Z"/></g>
      <path d="M0 98H320V130H0Z" fill="#33283a"/><path d="M0 98H320" stroke="#070605" stroke-width="3"/><path d="M0 112H320M60 98L36 130M160 98V130M260 98L284 130" stroke="#251c2c" stroke-width="2"/>
      <g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M122 107L137 82L160 46L180 78L198 106" stroke="#070605" stroke-width="17"/><path d="M160 46L180 78L198 106" stroke="#3d5a5c" stroke-width="11"/><path d="M137 82L160 46" stroke="#d9793f" stroke-width="12"/><path d="M122 107L137 82" stroke="#e8b48c" stroke-width="7"/><path d="M196 107H205" stroke="#efe2c4" stroke-width="6"/></g>
      <circle cx="144" cy="96" r="8" fill="#e8c67a" stroke="#070605" stroke-width="2.5"/>` },
  // camino entre colinas hacia una estrella
  own: { sky: ['#171436', '#4a3a6c', '#d08a86'], sun: [172, 50, 9, '#fff0c0'], way: TRAIL, mist: '#e6b0a8', bits: ['fly', 14, '#ffe9b8'],
    draw: () => hill([[30, 70], [90, 60], [160, 72], [230, 58], [300, 70]], '#5a4470') + hill([[40, 92], [120, 74], [200, 78], [290, 88]], '#352a52')
      + `<path d="${curve([[168, 69], [140, 78], [170, 90], [104, 104], [134, 130], [204, 130], [136, 105], [186, 90], [152, 79], [176, 69]])}" fill="#e2b48c"/>`
      + [[52, 112, 34], [30, 122, 40], [252, 108, 32], [280, 122, 44], [230, 124, 26]].map(a => pine(...a, '#1a1530')).join('') },
  // arco de piedra sin terminar
  gambaru: { sky: ['#122034', '#2f5270', '#a4b8b4'], sun: [250, 40, 16, '#f3e8c4'], mist: '#cfdcd8', bits: ['petal', 12, '#dfe9e4'],
    draw: () => hill([[40, 84], [130, 74], [220, 86], [290, 72]], '#2a475f') + `<path d="M0 104H320V130H0Z" fill="#1c3040"/><g fill="#7b8f98" stroke="#0a131b" stroke-width="2.5" stroke-linejoin="round"><path d="M100 82H128V106H100ZM100 58H128V82H100ZM192 82H220V106H192ZM192 58H220V82H192ZM102 55L114 32L137 45L128 57ZM218 55L206 32L183 45L192 57ZM117 30L138 18L148 38L139 43ZM203 30L182 18L172 38L181 43Z"/><path d="M143 6H177L170 28H150Z" fill="#e2bb55" class="ps-key"/></g>` },
};
let sceneSeq = 0;
function pathScene(key, p = null) {
  const a = SCENES[key] || SCENES.own, u = 'ps' + (++sceneSeq);
  const dot = p !== null && a.way ? along(a.way, p) : null;
  return `<div class="path-scene"><svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1">${a.sky.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('')}</linearGradient>
    <radialGradient id="${u}m"><stop offset="0" stop-color="${a.mist}" stop-opacity=".5"/><stop offset="1" stop-color="${a.mist}" stop-opacity="0"/></radialGradient></defs>
    <rect width="320" height="120" fill="url(#${u}s)"/>${a.sun ? `<circle cx="${a.sun[0]}" cy="${a.sun[1]}" r="${a.sun[2] * 1.7}" fill="${a.sun[3]}" opacity=".18"/><circle cx="${a.sun[0]}" cy="${a.sun[1]}" r="${a.sun[2]}" fill="${a.sun[3]}"/>` : ''}
    ${a.draw()}<g class="ps-mist"><ellipse cx="70" cy="104" rx="120" ry="20" fill="url(#${u}m)"/><ellipse cx="260" cy="92" rx="110" ry="16" fill="url(#${u}m)"/></g>
    ${bits(...a.bits)}${dot ? `<g transform="translate(${n1(dot[0])} ${n1(dot[1])})"><circle r="9" fill="#ffe9a8" opacity=".35" class="ps-lamp"/><circle r="4" fill="#fff6d8" stroke="#070605" stroke-width="1.8"/></g>` : ''}</svg></div>`;
}

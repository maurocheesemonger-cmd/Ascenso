/* Ascenso · ilustraciones de los jefes
 * Dibujos originales hechos con código (SVG), sin imágenes externas: pesan poco y van sin conexión.
 * bossArt(b) devuelve la escena del jefe; las grietas aumentan según pierde vida.
 * Los colores van dentro del propio dibujo porque la animación de derrota lo convierte en imagen. */

const ART_W = 320, ART_H = 200;
let artSeq = 0;

/* ---------- Trazos ---------- */
const n1 = v => Math.round(v * 10) / 10;
const poly = pts => 'M' + pts.map(p => p.map(n1).join(' ')).join('L') + 'Z';
/** Contorno curvo que pasa por todos los puntos. */
function curve(pts, closed = true) {
  const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
/** Completa la mitad derecha a partir de la izquierda (eje x = 160). */
const mirror = half => [...half, ...[...half].reverse().map(([x, y]) => [320 - x, y])];
const both = svg => `${svg}<g transform="translate(320 0) scale(-1 1)">${svg}</g>`;
/** Pieza con volumen: base oscura, luz en el borde y sombreado de líneas. inner se recorta a la silueta. */
function piece(u, d, fill, rim, { dx = -3, dy = 3, inner = '', hatch = true } = {}) {
  const id = `${u}c${++artSeq}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${rim}" stroke="#070605" stroke-width="2.5" stroke-linejoin="round"/>
    <g clip-path="url(#${id})"><path d="${d}" fill="${fill}" transform="translate(${dx} ${dy})"/>${inner}${hatch ? `<rect width="320" height="200" fill="url(#${u}h)"/>` : ''}</g>`;
}
const glow = (u, x, y, r, k = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}g)" opacity="${k}"/>`;
/** Ojo afilado; dir -1 = izquierdo, 1 = derecho. */
const eye = (u, x, y, w, h, dir, c, core = '#fff3d6') => `${glow(u, x, y, w * 2)}<path d="M${x - dir * w} ${y + h * .5}L${x + dir * w} ${y - h}L${x + dir * w * .7} ${y + h * .75}Z" fill="${c}"/><path d="M${x - dir * w * .35} ${y + h * .35}L${x + dir * w * .7} ${y - h * .45}L${x + dir * w * .5} ${y + h * .4}Z" fill="${core}"/>`;
const eyes = (u, gap, y, w, h, c, core) => eye(u, 160 - gap, y, w, h, -1, c, core) + eye(u, 160 + gap, y, w, h, 1, c, core);
/** Cadena entre dos puntos. */
function chain(x1, y1, x2, y2, c, s = 1, sag = 0) {
  const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / (9 * s)));
  const p = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(Math.PI * t) * sag];
  let o = '';
  for (let i = 0; i < n; i++) {
    const [ax, ay] = p(i / n), [bx, by] = p((i + 1) / n), a = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
    const t = `transform="translate(${n1((ax + bx) / 2)} ${n1((ay + by) / 2)}) rotate(${n1(a)})"`;
    o += `<g ${t}><rect x="${-6.4 * s}" y="${(i % 2 ? -1.6 : -4) * s}" width="${12.8 * s}" height="${(i % 2 ? 3.2 : 8) * s}" rx="${(i % 2 ? 1.6 : 4) * s}" fill="${i % 2 ? c : 'none'}" stroke="#070605" stroke-width="${4 * s}"/><rect x="${-6.4 * s}" y="${(i % 2 ? -1.6 : -4) * s}" width="${12.8 * s}" height="${(i % 2 ? 3.2 : 8) * s}" rx="${(i % 2 ? 1.6 : 4) * s}" fill="${i % 2 ? c : 'none'}" stroke="${c}" stroke-width="${2 * s}"/></g>`;
  }
  return o;
}
const ridge = (pts, c, o = 1) => `<path d="${poly([[0, 200], ...pts, [320, 200]])}" fill="${c}" opacity="${o}"/>`;

/* ---------- Escenas ----------
 * sky: cielo de arriba abajo · sun: disco de luz · glow: color de los ojos y las grietas
 * at: centro de las grietas · back/body: funciones que reciben el prefijo de ids */
const BOSS_ART = {
  lastre: {
    sky: ['#0f2426', '#1f4445', '#3d6a63'], sun: [160, 62, 58, '#8fb8a6', .5], glow: '#f0a94e', at: [160, 118], drift: 'up',
    back: () => ridge([[0, 128], [40, 112], [78, 136], [120, 126], [200, 132], [250, 108], [320, 134]], '#17383a')
      + `<g stroke="#a9cbb9" stroke-width="1" opacity=".22"><path d="M40 0L10 200M96 0L78 200M226 0L244 200M282 0L314 200" stroke-width="9"/></g>`,
    body: u => `<g><circle cx="160" cy="21" r="11" fill="none" stroke="#070605" stroke-width="11"/><circle cx="160" cy="21" r="11" fill="none" stroke="#5d6f69" stroke-width="6"/>
        ${piece(u, 'M153 32H167V60H153Z', '#33433f', '#8ba59a')}${piece(u, 'M96 40H224V51H96Z', '#33433f', '#8ba59a')}</g>`
      + piece(u, curve(mirror([[150, 58], [122, 62], [84, 74], [52, 104], [38, 146], [30, 204]])), '#1d2b2a', '#89aa9b', {
        inner: both(`<path d="M34 170L70 150L92 168L84 204H20Z" fill="#141f1f"/><path d="M58 104L84 96L104 108L92 128L66 128Z" fill="#2a3c39"/><path d="M96 78L122 72L134 84L118 94Z" fill="#2a3c39"/><path d="M100 140L122 134L132 160L112 176Z" fill="#253634"/>`) })
      + piece(u, curve(mirror([[152, 62], [138, 68], [131, 84], [136, 102], [150, 112]])), '#121c1c', '#7c9b8e', { inner: '<path d="M130 80L160 90L190 80V70H130Z" fill="#0a1111"/>' })
      + eyes(u, 11, 88, 8, 4.5, '#f0a94e')
      + `<path d="M150 102L155 99L160 102L165 99L170 102" fill="none" stroke="#7c9b8e" stroke-width="1.6"/>`
      + chain(34, 112, 160, 128, '#93a79c', 1, 18) + chain(286, 112, 160, 128, '#93a79c', 1, 18)
      + piece(u, 'M150 134H170L186 190H134Z', '#2b3230', '#b9c7b4', { inner: '<path d="M141 168H179L183 184H137Z" fill="#1c2220"/>' })
      + `<path d="M154 134C154 122 166 122 166 134" fill="none" stroke="#b9c7b4" stroke-width="3.5"/>`
      + both(piece(u, curve([[18, 156], [30, 144], [50, 146], [60, 160], [58, 178], [44, 190], [22, 186]]), '#24322f', '#89aa9b')),
  },
  // Guardián con cabeza de manómetro: la aguja se queda en el 40 y su mano manda parar.
  cuarenta: {
    sky: ['#141013', '#4a1f1c', '#a5502f'], sun: [160, 78, 66, '#f0a45e', .6], glow: '#ff9a5a', at: [160, 160], drift: 'up',
    back: () => ridge([[0, 142], [34, 118], [58, 134], [96, 92], [124, 122], [160, 70], [200, 124], [232, 96], [264, 132], [292, 112], [320, 138]], '#331817')
      + '<path d="M0 156H320V204H0Z" fill="#1c1011"/><path d="M150 156H170L214 204H106Z" fill="#2c1a18"/>',
    body: u => {
      const dial = (deg, rad) => [160 + Math.cos(deg * Math.PI / 180) * rad, 74 + Math.sin(deg * Math.PI / 180) * rad];
      const arc = (a, b, rad) => { const [x1, y1] = dial(a, rad), [x2, y2] = dial(b, rad); return `M${n1(x1)} ${n1(y1)}A${rad} ${rad} 0 0 1 ${n1(x2)} ${n1(y2)}`; };
      const ticks = Array.from({ length: 11 }, (_, i) => { const a = 180 + i * 18, [x1, y1] = dial(a, 31), [x2, y2] = dial(a, i % 2 ? 27 : 24); return `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`; }).join('');
      const [nx, ny] = dial(252, 29);
      return piece(u, curve(mirror([[146, 104], [112, 108], [78, 118], [60, 146], [54, 206]])), '#241a1d', '#c98a68', {
          inner: both('<path d="M84 124L128 114L146 206H72Z" fill="#33262a"/><path d="M62 150L84 142L86 206H58Z" fill="#1a1215"/>') + '<path d="M160 108V206" stroke="#120c0e" stroke-width="4"/>' })
        + both(piece(u, 'M62 116L96 104L112 114L104 130L66 138Z', '#4a3a3c', '#e0a27c', { inner: '<path d="M70 122L100 111M72 131L104 120" stroke="#2c2023" stroke-width="3"/>' }))
        + piece(u, 'M142 100H178V118H142Z', '#33262a', '#c98a68', { hatch: false })
        + `<circle cx="160" cy="74" r="43" fill="#c98a68" stroke="#070605" stroke-width="2.5"/><circle cx="160" cy="74" r="39" fill="#3a2a2c" stroke="#070605" stroke-width="2"/><circle cx="160" cy="74" r="35" fill="#efe0c0" stroke="#070605" stroke-width="2"/>`
        + `<path d="${arc(180, 252, 29)}" fill="none" stroke="#5f8f84" stroke-width="7"/><path d="${arc(252, 360, 29)}" fill="none" stroke="#b8402f" stroke-width="7"/><path d="${ticks}" stroke="#070605" stroke-width="1.8"/>`
        + `<path d="M126 78H194A35 35 0 0 1 126 78Z" fill="#171012"/>` + eyes(u, 13, 87, 9, 5, '#ff9a5a')
        + `<path d="M160 74L${n1(nx)} ${n1(ny)}" stroke="#070605" stroke-width="5" stroke-linecap="round"/><path d="M160 74L${n1(nx)} ${n1(ny)}" stroke="#b8402f" stroke-width="2" stroke-linecap="round"/><circle cx="160" cy="74" r="5" fill="#c98a68" stroke="#070605" stroke-width="2"/>`
        + both('<path d="M124 48L130 42M118 74H112" stroke="#070605" stroke-width="4"/>')
        // barrera
        + `<path d="M176 140L318 118V132L178 154Z" fill="#efe0c0" stroke="#070605" stroke-width="2.5"/><path d="M196 137L214 134L222 147L204 150ZM236 131L254 128L262 141L244 144ZM276 125L294 122L302 135L284 138Z" fill="#b8402f"/>`
        + piece(u, curve([[214, 132], [230, 126], [246, 130], [250, 146], [240, 156], [222, 154], [212, 146]]), '#4a3a3c', '#e0a27c', { inner: '<path d="M222 126V146M232 126V146M242 128V146" stroke="#2c2023" stroke-width="2.4"/>', hatch: false })
        // mano que manda parar
        + piece(u, curve([[60, 200], [50, 172], [54, 150], [84, 150], [92, 172], [92, 200]]), '#33262a', '#c98a68')
        + piece(u, 'M42 154L36 118Q36 111 42 111Q47 111 48 118L52 134L50 104Q50 97 56 97Q62 97 63 104L65 132L67 100Q67 93 73 93Q79 93 79 100L78 132L83 106Q85 99 90 101Q96 103 94 110L89 140L98 130Q104 126 107 130Q110 134 106 139L92 158Q86 166 74 166H56Q46 166 42 154Z', '#4a3a3c', '#e0a27c', { dx: -2, dy: 2, inner: '<path d="M52 142Q66 136 84 142M54 152Q68 147 82 154" stroke="#2c2023" stroke-width="2.4" fill="none"/>', hatch: false });
    },
  },
  muscle: {
    sky: ['#2a1420', '#7c3327', '#dd8a45'], sun: [160, 96, 74, '#f7c877', .85], glow: '#ffd27a', at: [160, 128], drift: 'up',
    back: () => ridge([[0, 160], [30, 150], [44, 158], [70, 132], [92, 154], [130, 150], [190, 152], [228, 134], [252, 156], [286, 144], [320, 160]], '#5a2622'),
    body: u => both(`<path d="M20 30H30V204H20Z" fill="#1a1013" stroke="#070605" stroke-width="2.5"/><path d="M30 60L54 36" stroke="#1a1013" stroke-width="7"/>`)
      + piece(u, curve(mirror([[148, 84], [128, 86], [108, 94], [100, 112], [112, 142], [124, 172], [122, 206]])), '#2c1a1f', '#f09a52', {
        inner: both('<path d="M110 100L156 104L154 130L128 138L112 124Z" fill="#3d2528"/><path d="M130 146L156 142V158L134 160ZM132 166L156 163V180L134 182Z" fill="#3d2528"/>') })
      + both(piece(u, curve([[118, 90], [100, 78], [92, 56], [84, 34], [66, 32], [60, 50], [64, 78], [76, 104], [98, 116], [114, 112]]), '#331d22', '#f09a52', { inner: '<path d="M70 44L84 46L92 78L78 90L68 70Z" fill="#46292c"/><path d="M84 92L102 90L108 106L94 108Z" fill="#46292c"/>' }))
      + `<rect x="8" y="22" width="304" height="9" rx="2" fill="#d9c7a8" stroke="#070605" stroke-width="2.5"/><rect x="8" y="27" width="304" height="3" fill="#8a6f56"/>`
      + both([0, 1, 2, 3].map(i => piece(u, `M${58 + i * 9} 16H${66 + i * 9}V37L${62 + i * 9} 41L${58 + i * 9} 37Z`, '#3a2126', '#f09a52', { hatch: false })).join(''))
      + both(piece(u, curve([[138, 58], [122, 54], [112, 38], [116, 58], [130, 74]]), '#d9c7a8', '#fff0cf', { hatch: false }))
      + piece(u, poly(mirror([[150, 46], [137, 54], [134, 72], [142, 88], [152, 97]])), '#1f1216', '#f09a52', { inner: '<path d="M134 60L160 70L186 60V54H134Z" fill="#331d22"/>' })
      + eyes(u, 11, 72, 8, 5, '#ffb04a')
      + `<path d="M148 86H172L169 91L165 87L160 92L155 87L151 91Z" fill="#f3e2c0"/>`,
  },
  inacabado: {
    sky: ['#101a2c', '#1c3350', '#35597a'], sun: [214, 60, 38, '#9cc0d8', .45], glow: '#8fd0f0', at: [128, 112], drift: 'up',
    back: () => `<g stroke="#8fb9d8" stroke-width=".7" opacity=".22">${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 21} 0V200"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<path d="M0 ${i * 21}H320"/>`).join('')}</g>`,
    body: u => {
      const half = [[150, 34], [134, 42], [130, 66], [122, 76], [88, 82], [70, 108], [64, 150], [58, 204]];
      return `<g fill="none" stroke="#a9d6ef" stroke-width="1.8" stroke-dasharray="6 5"><path d="${curve(half.map(([x, y]) => [320 - x, y]), false)}"/><path d="M160 96H236M160 128H250M160 160H256M196 82V200M226 90V200"/><circle cx="173" cy="60" r="7"/></g>`
        + `<g stroke="#070605" stroke-width="6"><path d="M268 40V200M300 40V200M262 76H306M262 128H306M268 76L300 128M268 128L300 200"/></g><g stroke="#b98a55" stroke-width="3"><path d="M268 40V200M300 40V200M262 76H306M262 128H306M268 76L300 128M268 128L300 200"/></g>`
        + piece(u, poly([[161, 32], [148, 34], [134, 42], [130, 66], [122, 76], [88, 82], [70, 108], [64, 150], [58, 204], [170, 204], [166, 184], [178, 176], [168, 152], [182, 140], [166, 120], [174, 104], [160, 90], [168, 74], [158, 60], [166, 48]]), '#26364a', '#a9d6ef', {
          dx: 3, inner: '<path d="M88 84H122V108H78ZM126 84H160V112H126ZM72 114H108V140H66ZM112 116H150V142H112ZM64 146H100V174H60ZM104 148H142V176H104ZM56 180H92V206H54ZM96 182H134V206H96ZM138 182H166V206H138ZM146 148H166V174H146Z" fill="#324761" stroke="#172334" stroke-width="2"/><path d="M130 50H168V72H130Z" fill="#172334"/>' })
        + eye(u, 146, 62, 9, 5, -1, '#8fd0f0', '#ffffff')
        + `<path d="M138 80L158 78" stroke="#8fd0f0" stroke-width="2"/>`
        + [[206, 116, 12], [232, 146, -10], [190, 60, 24]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${piece(u, 'M-13 -9H13V9H-13Z', '#324761', '#a9d6ef', { hatch: false })}</g>`).join('');
    },
  },
  saboteador: {
    sky: ['#1b1326', '#43274a', '#8c4660'], sun: [232, 58, 34, '#e39aa0', .6], glow: '#f7788a', at: [160, 132], drift: 'up',
    back: () => ridge([[0, 120], [24, 120], [24, 92], [52, 92], [52, 130], [84, 130], [84, 104], [104, 104], [104, 140], [214, 140], [214, 100], [246, 100], [246, 126], [280, 126], [280, 84], [308, 84], [308, 120], [320, 120]], '#2c1a35')
      + '<g fill="none" stroke="#130c1a" stroke-width="3"><path d="M0 34C80 62 120 40 160 30S270 50 320 22M0 52C60 84 110 70 150 52"/><path d="M320 46C280 78 250 70 232 74"/></g>',
    body: u => piece(u, curve(mirror([[156, 26], [134, 40], [122, 72], [108, 96], [80, 116], [62, 160], [48, 206]])), '#22162d', '#d5788a', {
        inner: both('<path d="M120 100L148 124L140 206H112Z" fill="#170e20"/><path d="M84 122L104 116L96 206H70Z" fill="#33203f"/>') })
      + piece(u, curve(mirror([[157, 40], [142, 50], [134, 74], [140, 96], [156, 108]])), '#0c0710', '#5a3352', { hatch: false })
      + eyes(u, 11, 70, 8, 5, '#f7788a')
      + `<path d="M140 84C148 92 172 92 180 84C176 100 168 104 160 104S144 100 140 84Z" fill="#f4dcc8"/><path d="M141 87C150 96 170 96 179 87M147 88V98M153 91V102M160 92V104M167 91V102M173 88V98" stroke="#0c0710" stroke-width="1.5" fill="none"/>`
      + both(piece(u, curve([[92, 124], [74, 128], [60, 146], [66, 160], [86, 152], [104, 144]]), '#33203f', '#d5788a'))
      + `<g transform="translate(62 136) rotate(-34)"><path d="M-4 0L-9 34M4 0L9 34" stroke="#070605" stroke-width="10"/><path d="M-4 0L-9 34M4 0L9 34" stroke="#c94f5f" stroke-width="6"/><path d="M-6 2L-11 -20L-2 -28V-6ZM6 2L11 -20L2 -28V-6Z" fill="#c9c0c8" stroke="#070605" stroke-width="2"/><circle r="4" fill="#070605"/></g>`
      + `<path d="M232 74C226 92 262 104 256 134" fill="none" stroke="#070605" stroke-width="7"/><path d="M232 74C226 92 262 104 256 134" fill="none" stroke="#6e9e98" stroke-width="3.5"/>${glow(u, 256, 136, 20)}<path d="M256 134L250 144M256 134L258 148M256 134L265 142" stroke="#fff3d6" stroke-width="2"/>`,
  },
  duda: {
    sky: ['#120f20', '#2c2548', '#5f5388'], sun: [160, 72, 64, '#a99ad0', .45], glow: '#c3b2ff', at: [160, 120], drift: 'up',
    back: () => ridge([[0, 150], [50, 138], [90, 152], [150, 142], [220, 154], [270, 136], [320, 150]], '#1d1834')
      + '<g fill="none" stroke="#8c7db3" stroke-width="5" stroke-linecap="round" opacity=".35"><path d="M36 62C36 40 68 42 66 62C64 76 50 76 50 92M50 104V105"/><path d="M262 48C262 30 288 32 286 48C284 60 273 60 273 72M273 83V84"/></g>',
    body: u => piece(u, curve([[160, 18], [140, 26], [126, 46], [118, 72], [98, 66], [82, 78], [94, 92], [78, 112], [50, 112], [34, 130], [56, 138], [46, 164], [20, 178], [16, 206], [304, 206], [300, 176], [276, 164], [268, 140], [290, 128], [272, 110], [244, 112], [228, 92], [242, 78], [224, 66], [204, 74], [196, 46], [180, 26]]), '#151026', '#8c7db3', {
        inner: '<path d="M120 120C140 150 130 180 110 206H60C90 180 96 150 120 120ZM212 116C196 150 214 180 236 206H270C240 176 236 146 212 116Z" fill="#221a3c"/>' })
      + [[142, 60, 10, 0], [180, 56, 13, 0], [160, 86, 16, 0], [124, 104, 8, 0], [200, 98, 9, 0], [142, 122, 7, 0], [184, 126, 10, 0], [104, 140, 6, 0], [222, 142, 7, 0], [160, 152, 6, 0]].map(([x, y, r], i) =>
        `<g class="ba-blink" style="animation-delay:${-i * .9}s">${r > 9 ? glow(u, x, y, r * 1.7, .8) : ''}<path d="M${x - r} ${y}Q${x} ${y - r * 1.15} ${x + r} ${y}Q${x} ${y + r * 1.05} ${x - r} ${y}Z" fill="#e4dcff" stroke="#070605" stroke-width="1.5"/><circle cx="${x + (160 - x) * .06}" cy="${y}" r="${r * .42}" fill="#6a4fc0"/><path d="M${x + (160 - x) * .06} ${y - r * .4}V${y + r * .4}" stroke="#0c0818" stroke-width="${Math.max(1.4, r * .2)}"/></g>`).join(''),
  },
  miedo: {
    sky: ['#1c0f10', '#4d1c19', '#a5432f'], sun: [160, 88, 70, '#f0905a', .5], glow: '#ff7a4a', at: [160, 134], drift: 'up',
    back: () => `<path d="M66 204V74C66 14 254 14 254 74V204Z" fill="#241314" stroke="#070605" stroke-width="3"/><path d="M80 204V78C80 30 240 30 240 78V204Z" fill="#c25a35"/><path d="M158 40H162V204H158Z" fill="#ffd9a0"/>`,
    body: u => `<path d="M264 14L272 46H268V204H260V46H256Z" fill="#8c7a70" stroke="#070605" stroke-width="2.5"/><path d="M264 6L276 34L264 48L252 34Z" fill="#d8c8b4" stroke="#070605" stroke-width="2.5"/>`
      + piece(u, poly(mirror([[150, 80], [128, 86], [96, 82], [74, 104], [82, 128], [98, 132], [104, 170], [94, 206]])), '#2a1719', '#ee7a4b', {
        inner: both('<path d="M80 104L98 90L122 94L112 118L90 122Z" fill="#432426"/><path d="M124 104L156 98V146L132 142Z" fill="#3a1f21"/><path d="M108 152L156 154V206H104Z" fill="#1a0e10"/><path d="M124 156L134 206" stroke="#432426" stroke-width="4"/>') })
      + both(piece(u, curve([[136, 50], [112, 48], [96, 30], [98, 8], [108, 28], [124, 38], [140, 40]]), '#cbb79c', '#fff0d2', { hatch: false }))
      + piece(u, poly(mirror([[160, 26], [142, 34], [133, 54], [136, 84], [150, 100], [160, 104]])), '#33191b', '#ee7a4b', { inner: '<path d="M134 60L156 68V74L136 70ZM186 60L164 68V74L184 70ZM157 72H163V104H157Z" fill="#090405"/>' })
      + eyes(u, 13, 67, 8, 3.4, '#ff7a4a')
      + piece(u, 'M58 96L92 88L126 96V140C126 168 108 184 92 192C76 184 58 168 58 140Z', '#4a2526', '#f2a06a', { inner: '<path d="M92 88V196M58 128H126" stroke="#2a1416" stroke-width="7"/><path d="M92 108L106 128L92 156L78 128Z" fill="#ee7a4b"/><circle cx="92" cy="129" r="6" fill="#090405"/>' })
      + piece(u, curve([[232, 112], [252, 108], [276, 114], [276, 128], [252, 132], [232, 128]]), '#432426', '#ee7a4b'),
  },
  excusa: {
    sky: ['#211a10', '#54401f', '#a87f39'], sun: [160, 74, 62, '#f0cf7e', .5], glow: '#ffd766', at: [160, 138], drift: 'down',
    back: () => `<path d="M92 204V42L108 20L122 38H198L212 20L228 42V204Z" fill="#2e2213" stroke="#070605" stroke-width="3"/><path d="M108 204V62H212V204Z" fill="#6b2f2a"/><path d="M128 62V204M160 62V204M192 62V204" stroke="#51211e" stroke-width="3"/>`,
    body: u => piece(u, curve(mirror([[150, 90], [126, 96], [96, 104], [74, 130], [60, 168], [50, 206]])), '#3a2519', '#e2bb55', {
        inner: both('<path d="M138 100L152 104L148 206H118Z" fill="#efe0bd"/><path d="M128 116L132 124M124 142L130 150M122 170L128 178" stroke="#070605" stroke-width="4"/><path d="M92 122L108 116L98 206H70Z" fill="#53311e"/>') })
      + piece(u, curve(mirror([[156, 50], [138, 54], [130, 74], [136, 96], [150, 110]])), '#d9c49a', '#fff3cf', { inner: '<path d="M126 60L160 74L194 60V48H126Z" fill="#a68c5c" opacity=".7"/>', hatch: false })
      + `<path d="M139 78L156 74L153 84L142 84ZM181 78L164 74L167 84L178 84Z" fill="#1a1008"/>${glow(u, 149, 80, 10)}${glow(u, 171, 80, 10)}<circle cx="149" cy="80" r="2.4" fill="#ffd766"/><circle cx="171" cy="80" r="2.4" fill="#ffd766"/><path d="M144 98C152 92 162 101 176 93" fill="none" stroke="#1a1008" stroke-width="2.6"/>`
      + `<g transform="rotate(-9 160 50)">${piece(u, 'M126 56L118 18L138 36L146 8L160 32L174 8L182 36L202 18L194 56Z', '#c08d2c', '#ffe48f', { inner: '<path d="M122 46H198V58H122Z" fill="#8a611b"/>' })}<circle cx="146" cy="8" r="4" fill="#c56f7c" stroke="#070605" stroke-width="2"/><circle cx="174" cy="8" r="4" fill="#c56f7c" stroke="#070605" stroke-width="2"/><path d="M160 47L165 52L160 57L155 52Z" fill="#6e9e98"/></g>`
      + piece(u, curve([[86, 138], [104, 118], [126, 108], [134, 98], [142, 104], [134, 118], [116, 136], [98, 154]]), '#53311e', '#e2bb55')
      + [[42, 62, -18], [276, 78, 14], [34, 138, 22], [288, 146, -12], [256, 34, 30]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-12 -15H12V15H-12Z" fill="#efe0bd" stroke="#070605" stroke-width="2"/><path d="M-7 -8H7M-7 -2H7M-7 4H2" stroke="#a68c5c" stroke-width="2"/></g>`).join(''),
  },
  pasado: {
    sky: ['#0e1a20', '#1f3b42', '#4b7a78'], sun: [160, 70, 60, '#a8d3c8', .4], glow: '#b8ffe9', at: [160, 134], drift: 'up',
    back: () => ridge([[0, 156], [320, 148]], '#152a30') + [[22, 128, 26, 40], [66, 138, 20, 30], [246, 132, 24, 36], [290, 122, 24, 44]].map(([x, y, w, h]) => `<path d="M${x - w / 2} ${y + h}V${y}Q${x} ${y - 16} ${x + w / 2} ${y}V${y + h}Z" fill="#0f2127" stroke="#070605" stroke-width="2"/>`).join(''),
    body: u => `<g opacity=".95">${piece(u, curve([[160, 84], [128, 88], [104, 104], [88, 134], [58, 142], [44, 160], [76, 162], [94, 156], [100, 176], [84, 200], [116, 188], [136, 206], [156, 188], [178, 206], [200, 186], [234, 202], [220, 176], [226, 156], [244, 162], [276, 160], [262, 142], [232, 134], [216, 104], [192, 88]]), '#24444a', '#a8d3c8', {
        inner: '<path d="M126 110C120 140 128 170 118 200M160 118C156 150 164 176 160 204M194 110C200 140 192 170 202 200" stroke="#17323a" stroke-width="8" fill="none"/>' })}</g>`
      + `<circle cx="160" cy="58" r="42" fill="#070605"/><circle cx="160" cy="58" r="39" fill="#7f6a43"/><circle cx="160" cy="58" r="33" fill="#e6dcbd" stroke="#070605" stroke-width="2"/>`
      + Array.from({ length: 12 }, (_, i) => `<path d="M160 28V${i % 3 ? 32 : 35}" stroke="#3a2f1c" stroke-width="${i % 3 ? 1.6 : 3}" transform="rotate(${i * 30} 160 58)"/>`).join('')
      + `<path d="M143 50L157 54L154 63L145 61ZM177 50L163 54L166 63L175 61Z" fill="#0b1a1c"/>${glow(u, 150, 57, 11)}${glow(u, 170, 57, 11)}<circle cx="150" cy="57" r="2.6" fill="#b8ffe9"/><circle cx="170" cy="57" r="2.6" fill="#b8ffe9"/><path d="M148 76L153 72L158 76L163 72L168 76L173 72" fill="none" stroke="#0b1a1c" stroke-width="2.2"/>`
      + `<g class="ba-hand"><path d="M160 58L160 32" stroke="#a83a2c" stroke-width="3" stroke-linecap="round"/><path d="M160 58L143 44" stroke="#3a2f1c" stroke-width="4" stroke-linecap="round"/></g><circle cx="160" cy="58" r="3.5" fill="#3a2f1c"/>`
      + `<path d="M184 32L176 44L184 48L178 58L190 66" fill="none" stroke="#070605" stroke-width="1.8"/>`,
  },
  nopuedo: {
    sky: ['#200f18', '#5a2238', '#b8525c'], sun: [160, 100, 90, '#f2a29a', .35], glow: '#ff9aa6', at: [104, 60], drift: 'up',
    back: () => [118, 140, 164, 190].map((r, i) => `<circle cx="160" cy="112" r="${r}" fill="none" stroke="#f2a29a" stroke-width="${5 - i}" opacity="${.32 - i * .06}"/>`).join(''),
    body: u => piece(u, curve(mirror([[150, 22], [118, 26], [88, 46], [72, 82], [70, 124], [82, 162], [78, 206]])), '#34141f', '#ee8a8c', {
        inner: both('<path d="M84 60L110 44L126 52L96 74Z" fill="#4b1d2b"/><path d="M74 150L92 160L96 206H70Z" fill="#220c14"/>') })
      + eyes(u, 32, 58, 13, 6, '#ff9aa6')
      + `<path d="M98 76L132 68M222 76L188 68" stroke="#220c14" stroke-width="4"/>`
      + `<path d="${curve(mirror([[150, 84], [120, 88], [98, 108], [94, 136], [108, 164], [138, 178]]))}" fill="#0b0407" stroke="#ee8a8c" stroke-width="3"/>`
      + `<path d="M126 166C136 146 184 146 194 166C182 178 138 178 126 166Z" fill="#c3485a"/><path d="M160 152V172" stroke="#8c2c3e" stroke-width="3"/>`
      + both('<path d="M160 85L146 85L152 104ZM145 85L128 87L138 107ZM127 88L110 96L126 110ZM109 98L98 112L116 118ZM132 176L118 170L128 156ZM152 178L134 177L144 160ZM116 168L104 158L120 150Z" fill="#f6e6cf" stroke="#070605" stroke-width="1.5" stroke-linejoin="round"/>')
      + both('<path d="M58 94L34 80M54 114H26M58 134L34 148" stroke="#070605" stroke-width="9" stroke-linecap="round"/><path d="M58 94L34 80M54 114H26M58 134L34 148" stroke="#f6c9a8" stroke-width="4.5" stroke-linecap="round" class="ba-blink"/>'),
  },
  comodidad: {
    sky: ['#161a16', '#2f3a2c', '#6c7850'], sun: [54, 46, 26, '#e9dc9a', .75], glow: '#e9f09a', at: [160, 118], drift: 'up',
    back: () => `<path d="M0 0H18V204H0ZM92 0H100V96H0V88H92Z" fill="#1c2119" opacity=".8"/><path d="M0 164H320V204H0Z" fill="#1b2018"/>`,
    body: u => piece(u, curve(mirror([[150, 62], [90, 58], [52, 68], [44, 104], [46, 170], [70, 178]])), '#5a3430', '#b87862', { inner: both('<path d="M110 60V180" stroke="#43231f" stroke-width="4"/>') + '<path d="M160 60V180" stroke="#43231f" stroke-width="4"/>' })
      + piece(u, curve(mirror([[152, 34], [128, 38], [112, 58], [100, 84], [80, 108], [72, 146], [82, 180]])), '#4a5a3c', '#b7c98a', {
        inner: both('<path d="M112 72C124 92 148 96 160 96V108C136 108 112 98 104 84Z" fill="#3a482f"/>') + '<path d="M104 150C120 118 200 118 216 150L224 190H96Z" fill="#6f8258"/><path d="M160 128V134" stroke="#3a482f" stroke-width="3"/>' })
      + both('<path d="M130 62Q143 54 154 64Q143 72 130 62Z" fill="#e9f09a" stroke="#070605" stroke-width="1.8"/><path d="M127 60Q142 48 156 62L154 66Q143 60 129 64Z" fill="#3a482f" stroke="#070605" stroke-width="1.8"/>')
      + `<path d="M142 80C150 88 170 88 178 80" fill="none" stroke="#070605" stroke-width="2.6"/><path d="M168 85V95C168 98 174 98 174 94V83" fill="#a8d3c8" stroke="#070605" stroke-width="1.4"/>`
      + both(piece(u, curve([[38, 116], [58, 108], [78, 118], [84, 146], [82, 190], [36, 190], [32, 146]]), '#6b3f38', '#cf8c72'))
      + piece(u, curve([[74, 150], [110, 140], [160, 146], [214, 138], [248, 150], [256, 206], [66, 206]]), '#7d5a86', '#d3aede', { inner: '<path d="M96 140L88 206M130 140L126 206M196 140L202 206M230 140L240 206" stroke="#62456a" stroke-width="9"/><path d="M60 172C120 162 200 182 262 168" stroke="#c99bd6" stroke-width="5" fill="none"/>' })
      + `<g class="ba-z" fill="#e9f09a" stroke="#070605" stroke-width="3" paint-order="stroke" stroke-linejoin="round"><path d="M212 44H228V48L218 58H228V63H211V59L221 49H212Z"/><path d="M240 18H262V24L249 38H262V45H239V39L252 25H240Z"/></g>`,
  },
  juez: {
    sky: ['#10141f', '#27304a', '#5d6488'], sun: [160, 62, 56, '#d8d2b8', .5], glow: '#ffe9a8', at: [160, 146], drift: 'down',
    back: () => [22, 62, 238, 278].map(x => `<path d="M${x} 0H${x + 22}V204H${x}Z" fill="#1a2032" stroke="#070605" stroke-width="2"/><path d="M${x + 6} 0V204M${x + 15} 0V204" stroke="#2c3550" stroke-width="2"/>`).join(''),
    body: u => piece(u, curve(mirror([[150, 92], [122, 98], [96, 112], [80, 146], [70, 206]])), '#1a1722', '#a39ec4', {
        inner: both('<path d="M112 112L136 104L128 206H92Z" fill="#292438"/>') + '<path d="M146 100H174L180 138L160 150L140 138Z" fill="#e9e2cf"/><path d="M160 100V148" stroke="#b7ae98" stroke-width="2"/>' })
      + piece(u, curve(mirror([[158, 14], [134, 18], [120, 36], [116, 62], [108, 84], [112, 108], [128, 112], [136, 92]])), '#c9c1aa', '#fffbe8', { inner: both('<path d="M118 60C128 60 132 66 130 72M112 76C122 74 130 80 128 88M110 92C120 90 128 96 126 104M126 38C134 38 138 44 136 50M124 48C132 48 136 54 134 60" stroke="#8d8570" stroke-width="2.4" fill="none"/>'), hatch: false })
      + piece(u, curve(mirror([[157, 34], [142, 40], [136, 60], [142, 84], [157, 100]])), '#ded6c0', '#ffffff', { hatch: false, inner: '<path d="M160 34V100H190V34Z" fill="#a49b87" opacity=".55"/>' })
      + `<path d="M138 56L157 62V68L142 65ZM182 56L163 62V68L178 65Z" fill="#0c0a10"/>${glow(u, 150, 64, 9)}${glow(u, 170, 64, 9)}<circle cx="150" cy="63.5" r="1.8" fill="#ffe9a8"/><circle cx="170" cy="63.5" r="1.8" fill="#ffe9a8"/><path d="M151 86H169M160 68L157 78H162" stroke="#0c0a10" stroke-width="2" fill="none"/><path d="M137 52L156 58M183 52L164 58" stroke="#0c0a10" stroke-width="2.6"/>`
      + `<g class="ba-hand" style="transform-origin:62px 82px"><path d="M62 82V128M28 88L62 82L96 76" stroke="#070605" stroke-width="7"/><path d="M62 82V128M28 88L62 82L96 76" stroke="#d8b65a" stroke-width="3.5"/><path d="M28 88L16 118H40ZM96 76L84 106H108Z" fill="none" stroke="#d8b65a" stroke-width="1.5"/><path d="M12 118H44Q28 134 12 118ZM80 106H112Q96 122 80 106Z" fill="#d8b65a" stroke="#070605" stroke-width="2"/></g>`
      + piece(u, curve([[108, 124], [84, 122], [58, 124], [54, 136], [66, 142], [92, 146], [104, 148]]), '#292438', '#a39ec4')
      + piece(u, curve([[212, 124], [232, 116], [246, 104], [256, 110], [252, 124], [234, 142], [216, 150]]), '#292438', '#a39ec4')
      + `<g transform="translate(252 104) rotate(24)"><path d="M0 40V-34" stroke="#070605" stroke-width="10"/><path d="M0 40V-34" stroke="#8a5a34" stroke-width="5.5"/>${piece(u, 'M-26 -56H26V-30H-26Z', '#6b4025', '#dc9a5c', { inner: '<path d="M-18 -60V-20M18 -60V-20" stroke="#d8b65a" stroke-width="4"/>', hatch: false })}</g>`,
  },
};
const BELIEF_ARTS = ['saboteador', 'duda', 'miedo', 'excusa', 'pasado', 'nopuedo', 'comodidad', 'juez']; // mismo orden que BOSS_NAMES

const BOOK_ARTS = { 'dejar-ir': 'lastre', 'no-me-puedes-lastimar': 'cuarenta' }; // libros del mentor (app.js)

/** Qué dibujo le toca: el elegido, el de su tipo, el de su nombre o uno fijo según su id. */
function artKey(b) {
  if (b.art && BOSS_ART[b.art]) return b.art;
  if (b.kind === 'muscleup') return 'muscle';
  if (b.kind === 'gambaru') return 'inacabado';
  if (b.bookId) return BOOK_ARTS[b.bookId] || 'lastre';
  const i = BOSS_NAMES.indexOf(b.name);
  if (i >= 0) return BELIEF_ARTS[i];
  let h = 0;
  for (const c of String(b.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BELIEF_ARTS[h % BELIEF_ARTS.length];
}
/** Los jefes de creencias pueden cambiar de dibujo. */
const canChangeArt = b => !b.kind && !b.bookId;
function nextArt(b) { b.art = BELIEF_ARTS[(BELIEF_ARTS.indexOf(artKey(b)) + 1) % BELIEF_ARTS.length]; }

// Grietas alrededor del punto débil: aparecen al 75 %, 50 % y 25 % de vida.
const CRACKS = [
  'M0 0L-9 -12L-5 -20L-16 -34M0 0L12 -6L20 -16M-9 -12L-20 -14',
  'M0 0L-10 10L-22 12L-30 26M0 0L8 14L4 26L14 40M20 -16L34 -18L42 -30M-22 12L-34 6',
  'M-16 -34L-12 -46L-22 -58M14 40L8 52L18 64M34 -18L50 -10L62 -16M-30 26L-46 28L-54 40M4 26L-8 38L-6 52M20 -16L24 -34L18 -46',
];
const crackLevel = b => { const p = b.hp / b.maxHp; return p <= .25 ? 3 : p <= .5 ? 2 : p <= .75 ? 1 : 0; };

/** Escena completa en SVG. level: cuántas grietas (0 a 3). */
function artSVG(key, level = 0, label = '') {
  const a = BOSS_ART[key], u = 'ba' + (++artSeq);
  const [sx, sy, sr, sc, so] = a.sun;
  const cracks = CRACKS.slice(0, level).join('');
  const motes = Array.from({ length: 12 }, (_, i) => `<rect x="${(i * 83 + 17) % 312}" y="${(i * 47 + 20) % 180}" width="${i % 3 ? 2 : 3}" height="${i % 3 ? 2 : 3}" fill="${a.glow}" opacity="${.35 + (i % 4) * .15}" class="ba-mote ${a.drift}" style="animation-delay:${-(i * 1.3 % 7).toFixed(1)}s"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART_W} ${ART_H}" width="${ART_W}" height="${ART_H}" class="boss-svg" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><defs>
    <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1">${a.sky.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('')}</linearGradient>
    <radialGradient id="${u}l"><stop offset="0" stop-color="${sc}"/><stop offset=".55" stop-color="${sc}" stop-opacity=".9"/><stop offset=".56" stop-color="${sc}" stop-opacity=".35"/><stop offset="1" stop-color="${sc}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}g"><stop offset="0" stop-color="${a.glow}" stop-opacity=".75"/><stop offset="1" stop-color="${a.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a.sky[2]}" stop-opacity="0"/><stop offset="1" stop-color="${a.sky[2]}" stop-opacity=".65"/></linearGradient>
    <pattern id="${u}h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="5" height="1.2" fill="#000" opacity=".2"/></pattern></defs>
    <rect width="320" height="200" fill="url(#${u}s)"/><circle cx="${sx}" cy="${sy}" r="${sr * 1.6}" fill="url(#${u}l)" opacity="${so}"/>${a.back(u)}
    <g class="ba-body">${a.body(u)}${cracks ? `<g transform="translate(${a.at.join(' ')})" fill="none" stroke-linejoin="bevel"><path d="${cracks}" stroke="#070605" stroke-width="5"/><path d="${cracks}" stroke="${a.glow}" stroke-width="2.2" class="ba-crack"/></g>` : ''}</g>
    <rect y="140" width="320" height="60" fill="url(#${u}f)" class="ba-fog"/>${motes}</svg>`;
}
/** Marco con la escena. hit = { dmg, from } hace temblar al jefe y muestra el daño. */
function bossArt(b, hit = null) {
  return `<div class="boss-art ${hit ? 'hit' : ''}">${artSVG(artKey(b), b.defeatedAt ? 3 : crackLevel(b), `Ilustración de ${esc(b.name)}`)}${hit ? `<i class="ba-flash"></i><b class="ba-dmg">−${hit.dmg}</b>` : ''}</div>`;
}

/* Ascenso · arcos de estación: un estilo por estación, elegido en Sistema, y el aviso cuando cambia en España.
 * Los tonos de cada arco están en styles.css (html.winter, html.spring...). Aquí van los textos, la muestra de colores y las fechas. */

const ARCS = {
  '': { name: 'Clásico', tag: 'Tonos cálidos y apagados, el estilo de siempre.', bar: '#15120e', colors: ['#15120e', '#2b241c', '#e5a54b', '#d8693a', '#6e9e98', '#8c7db3'] },
  spring: { name: 'Spring Arc', season: 'la primavera', tag: 'Cerezos de madrugada: verde bosque, rosa y pétalos.', motto: 'Lo que plantaste en frío empieza a brotar.', bar: '#0f1a17', colors: ['#0f1a17', '#21352e', '#f9c9d6', '#ee87a7', '#94d9b0', '#a9d977'] },
  summer: { name: 'Summer Arc', season: 'el verano', tag: 'Última luz en la costa: violeta, sol, turquesa y luciérnagas.', motto: 'Días largos: más luz para hacer lo que dijiste.', bar: '#1b1128', colors: ['#1b1128', '#37254d', '#ffd166', '#ff8052', '#54d8cb', '#b99cf5'] },
  autumn: { name: 'Autumn Arc', season: 'el otoño', tag: 'Bosque de arces: granate, cobre y hojas cayendo.', motto: 'Suelta lo que pesa y quédate con la raíz.', bar: '#1d0f11', colors: ['#1d0f11', '#3d2424', '#f6b36a', '#e2582f', '#a9bd72', '#c79ad0'] },
  winter: { name: 'Winter Arc', season: 'el invierno', tag: 'Noche polar: azul hielo, aurora y nieve.', motto: 'Cuando todos se paran, tú construyes.', bar: '#0b1322', colors: ['#0b1322', '#1b2b45', '#cfe8fb', '#6fb4ec', '#7fe3c6', '#c7a6ee'] },
};
const arcNow = () => (S.settings?.theme && ARCS[S.settings.theme] ? S.settings.theme : '');

function applyTheme() {
  const c = document.documentElement.classList, on = arcNow();
  for (const k of Object.keys(ARCS)) if (k) c.toggle(k, k === on);
  c.toggle('arc', !!on);
  c.toggle('no-anim', !animOn());
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = ARCS[on].bar;
}

/* ---------- Cuándo empieza cada estación ----------
 * Equinoccios y solsticios con las fórmulas de Jean Meeus (Astronomical Algorithms, cap. 27), válidas del año 2000 al 3000.
 * Aciertan al minuto, más o menos, con las horas que publica el Instituto Geográfico Nacional. */
const SEASON_BASE = {
  spring: [2451623.80984, 365242.37404, .05169, -.00411, -.00057],
  summer: [2451716.56767, 365241.62603, .00325, .00888, -.00030],
  autumn: [2451810.21715, 365242.01767, -.11575, .00337, .00078],
  winter: [2451900.05952, 365242.74049, -.06223, -.00823, .00032],
};
const SEASON_TERMS = [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443],
  [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226],
  [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029],
  [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]];
function seasonInstant(key, year) {
  const y = (year - 2000) / 1000, cos = d => Math.cos(d * Math.PI / 180);
  const j0 = SEASON_BASE[key].reduce((a, k, i) => a + k * y ** i, 0);
  const t = (j0 - 2451545) / 36525, w = 35999.373 * t - 2.47;
  const sum = SEASON_TERMS.reduce((a, [A, B, C]) => a + A * cos(B + C * t), 0);
  const jd = j0 + .00001 * sum / (1 + .0334 * cos(w) + .0007 * cos(2 * w));
  return new Date((jd - 2440587.5) * 86400000 - 69000); // 69 s: diferencia entre la hora astronómica y la del reloj
}
const madridDay = d => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const seasonCache = {};
const seasonsOf = year => seasonCache[year] ||= Object.keys(SEASON_BASE).map(key => ({ key, date: madridDay(seasonInstant(key, year)), id: `${key}-${year}` }));
/** Estación en la que cae el día d y la que viene después. */
function seasonAt(d) {
  const y = +d.slice(0, 4), all = [...seasonsOf(y - 1), ...seasonsOf(y), ...seasonsOf(y + 1)];
  const i = all.findLastIndex(s => s.date <= d);
  return { now: all[i], next: all[i + 1] };
}
const longDate = s => parseDate(s).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

/* ---------- Aviso ---------- */
/** Sale una vez por estación, si no llevas ya su arco, y se queda hasta que respondes. */
function arcNotice() {
  const s = seasonAt(today()).now;
  if (S.settings.arcSeen === s.id || arcNow() === s.key) return '';
  const a = ARCS[s.key];
  return `<div class="notice"><button class="goal-banner" data-arc-act="open"><span>❖</span><span class="grow"><small>${s.date === today() ? 'Hoy empieza' : 'Ha empezado'} ${a.season}</small><b>Cambiar al ${a.name}</b></span><span>›</span></button><button class="notice-x" data-arc-act="later" aria-label="Ocultar aviso">✕</button></div>`;
}
const arcSwatch = a => `<div class="wa-preview" aria-hidden="true">${a.colors.map(c => `<i style="background:${c}"></i>`).join('')}</div>`;
function openArcNotice() {
  const s = seasonAt(today()).now, a = ARCS[s.key];
  openModal(`<div class="panel path-panel arc-modal">${pathScene('arc-' + s.key)}<p class="sys-title">Cambio de estación</p>
    <h2>${a.name}</h2><p style="margin:0">${a.motto}</p>${arcSwatch(a)}
    <p class="muted" style="margin:0 0 14px">${s.date === today() ? 'Hoy empieza' : `El ${longDate(s.date)} empezó`} ${a.season} en España. Solo cambia el aspecto: tus misiones y tu progreso siguen igual.</p>
    <button class="btn block" data-arc-act="use" data-arc="${s.key}">Activar ${a.name}</button>
    <button class="btn ghost block" style="margin-top:10px" data-arc-act="later">Seguir como estoy</button></div>`);
}
function setArc(key) {
  S.settings.theme = key;
  S.settings.arcSeen = seasonAt(today()).now.id; // ya ha elegido: no se vuelve a preguntar hasta la próxima estación
  addEvent(key ? `${ARCS[key].name} activado` : 'Estilo clásico activado');
  save(); render();
  toast(key ? `${ARCS[key].name} activado` : 'Estilo clásico activado');
}

/* ---------- Ajuste en Sistema ---------- */
function arcPanel() {
  const on = arcNow(), { now, next } = seasonAt(today());
  const rows = Object.entries(ARCS).map(([k, a]) => `<button class="arc-row ${k === on ? 'on' : ''}" data-arc-act="use" data-arc="${k}" aria-pressed="${k === on}">
      <span class="check">${k === on ? '✓' : ''}</span><span class="grow"><b>${a.name}</b><small>${a.tag}</small>${k === now.key ? '<span class="arc-tag">Estación actual</span>' : k === next.key ? `<span class="arc-tag">Empieza el ${longDate(next.date)}</span>` : ''}${arcSwatch(a)}</span></button>`).join('');
  return `<div class="panel ${on ? 'path-panel' : ''}">${on ? pathScene('arc-' + on) : ''}<p class="sys-title">Arcos</p>
    <p class="muted" style="margin:0 0 4px">Un estilo para cada estación. Cuando cambie en España, te saldrá un aviso en Misiones para pasar al siguiente.</p>${rows}</div>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-arc-act]');
  if (!el) return;
  switch (el.dataset.arcAct) {
    case 'open': openArcNotice(); break;
    case 'later': S.settings.arcSeen = seasonAt(today()).now.id; if (modalOpen) closeModal(); save(); render(); break;
    case 'use': if (modalOpen) closeModal(); if (el.dataset.arc !== arcNow()) setArc(el.dataset.arc); break;
  }
});

/* ---------- Paisajes de cada arco (mismas piezas que paisajes.js) ---------- */
const maple = (x, y, r, c, d) => `<path d="M${x} ${y + r * 2.2}V${y}" stroke="#12080a" stroke-width="${r * .22}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .7}" cy="${y + r * .35}" r="${r * .65}" fill="${d}"/><circle cx="${x + r * .7}" cy="${y + r * .3}" r="${r * .7}" fill="${c}"/>`;
Object.assign(SCENES, {
  // aurora sobre montañas nevadas
  'arc-winter': { sky: ['#0a1326', '#16325a', '#4f86ad'], mist: '#cfe8fb', bits: ['petal', 22, '#ffffff'],
    draw: () => `<g class="ps-lamp" fill="none" stroke-linecap="round"><path d="M-10 34Q60 6 130 30T330 14" stroke="#7fe3c6" stroke-width="13" opacity=".32"/><path d="M-10 48Q80 22 150 44T330 28" stroke="#c7a6ee" stroke-width="8" opacity=".3"/></g>`
      + `<path d="M-10 130L50 62L84 90L140 40L196 92L244 56L330 130Z" fill="#2a4a72"/><path d="M140 40L118 60L130 64L140 57L152 66L164 62ZM50 62L36 78L50 74L62 80L67 76ZM244 56L228 68L242 68L252 74L262 70Z" fill="#f1f6fc"/>`
      + hill([[40, 104], [150, 96], [270, 106]], '#dcebf8') + [[22, 118, 40], [46, 124, 28], [272, 120, 44], [300, 124, 32], [250, 126, 24]].map(a => pine(...a, '#0d1a2f')).join('') },
  // cerezo en flor en la ladera
  'arc-spring': { sky: ['#1b2c38', '#6b5a78', '#f0aebf'], sun: [70, 46, 17, '#fff0e2'], mist: '#fbd9e2', bits: ['petal', 20, '#ffdbe5'],
    draw: () => hill([[40, 84], [120, 72], [220, 86], [290, 74]], '#5a6d68') + hill([[60, 104], [160, 100], [250, 90], [300, 96]], '#24423a')
      + `<path d="M236 100Q242 76 230 60M239 82Q252 70 262 62M236 72Q222 66 212 58" fill="none" stroke="#1a0f12" stroke-width="6" stroke-linecap="round"/><g fill="#ee87a7"><circle cx="208" cy="52" r="15"/><circle cx="268" cy="54" r="16"/><circle cx="240" cy="44" r="22"/></g><g fill="#f9c9d6"><circle cx="202" cy="46" r="10"/><circle cx="228" cy="34" r="14"/><circle cx="252" cy="36" r="13"/><circle cx="272" cy="46" r="10"/></g>` },
  // sol tocando el mar
  'arc-summer': { sky: ['#2c1846', '#a8456a', '#ffb066'], sun: [160, 66, 26, '#ffe08a'], mist: '#ffc58f', bits: ['fly', 14, '#fff0b8'],
    draw: () => `<path d="M0 70H320V130H0Z" fill="#1c5a72"/><path d="M0 70H320V80H0Z" fill="#54a8a8" opacity=".5"/><g class="ps-lamp" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"><path d="M136 76H184M144 84H176M130 92H168M150 100H188M142 108H172"/></g>
      <path d="M-10 130V94Q40 84 84 104T150 130Z" fill="#1a0f26"/><path d="M44 98Q50 62 40 34" fill="none" stroke="#1a0f26" stroke-width="5"/><path d="M40 36Q20 22 4 40Q22 32 40 36Q28 44 22 60Q34 46 40 36Q58 18 78 34Q58 30 40 36Q58 42 62 58Q50 44 40 36Q38 18 52 10Q42 22 40 36Z" fill="#1a0f26"/>` },
  // sendero entre arces
  'arc-autumn': { sky: ['#2a1218', '#8a3428', '#f0a055'], sun: [160, 50, 18, '#ffdf9c'], mist: '#f3b27a', bits: ['petal', 18, '#ffb25e'],
    draw: () => hill([[40, 76], [130, 66], [220, 78], [290, 66]], '#6b2c28') + hill([[60, 100], [160, 92], [260, 100]], '#341517')
      + `<path d="${curve([[156, 93], [140, 104], [172, 114], [120, 132], [210, 132], [196, 112], [164, 103], [166, 93]])}" fill="#d99a5c"/>`
      + [[34, 62, 24, '#c43d28', '#e2703a'], [88, 74, 16, '#e2703a', '#f0a34a'], [286, 60, 26, '#d9502e', '#a82c26'], [234, 74, 17, '#e88a3c', '#c43d28']].map(a => maple(...a)).join('') },
});

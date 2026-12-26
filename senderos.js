/* Ascenso · Senderos: retos inspirados en palabras japonesas, y los que cree cada uno.
 * Largos (Shugyo, Hara Hachi Bu, propios), de un día (Seiza, Shokunin, Gaman, propios) y como jefe (Gambaru).
 * Todo se puede cambiar: lo que hay en PATHS son solo los valores de partida.
 * Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

/* ======================= Emblemas (dibujos propios) ======================= */
const pathSvg = body => `<svg class="path-svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
const PATH_ICONS = {
  // escalera que sube hasta un banderín
  shugyo: pathSvg('<path d="M3 28h6v-5h6v-5h6v-5h7v15z" fill="currentColor"/><path d="M24.5 13V3"/><path d="M24.5 3.5l-7 2.7 7 2.7z" fill="currentColor"/>'),
  // cuenco lleno hasta el 80 %
  hara: pathSvg('<path d="M4 14h24c0 7-4.5 12-12 12S4 21 4 14z"/><path d="M6.3 18h19.4c-1.6 4.8-5 7-9.7 7s-8.1-2.2-9.7-7z" fill="currentColor" stroke="none"/><path d="M12 28.5h8"/><path d="M12 9.5c-1.5-2 1.5-3 0-5.5M20 9.5c-1.5-2 1.5-3 0-5.5"/>'),
  // piedras en equilibrio
  seiza: pathSvg('<ellipse cx="16" cy="23.5" rx="10.5" ry="4" fill="currentColor"/><ellipse cx="16" cy="15" rx="7" ry="3" fill="currentColor"/><ellipse cx="16" cy="8.3" rx="4" ry="2.2" fill="currentColor"/>'),
  // compás trazando un arco
  shokunin: pathSvg('<circle cx="16" cy="6" r="2.6" fill="currentColor"/><path d="M14.8 8.5L8 24M17.2 8.5L24 24"/><path d="M11.5 16.5h9"/><path d="M4 23.5c6 6 18 6 24 0" stroke-dasharray="3 3.6"/>'),
  // bambú que se dobla y no se rompe
  gaman: pathSvg('<path d="M8 29C8 17 11 8 23 5.5" stroke-width="3.4"/><path d="M5.5 21.5h6M7.5 14l5.5 2"/><path d="M23 5.5c3 .5 5 2.5 5.5 6-3.5-.5-5.5-2.5-5.5-6zM16 8.5c4 1.5 5.5 4.5 5 8.5-3.7-1.5-5.4-4.5-5-8.5z" fill="currentColor" stroke-width="1.2"/>'),
  // camino que serpentea hasta una estrella
  own: pathSvg('<path d="M7 29c12-2 14-6 7-9s-5-7 4-9"/><path d="M22 3l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="currentColor"/>'),
  // cuerpo en pica: manos y pies en el suelo, cadera arriba
  pica: pathSvg('<path d="M6 27l5.5-10.5L18 6.5 26.5 27" stroke-width="3.6"/><circle cx="13.5" cy="23" r="2.7" fill="currentColor"/><path d="M3 29h26"/>'),
  // arco de piedra al que le falta la última pieza
  gambaru: pathSvg('<path d="M4 28V18h6v10zM22 28V18h6v10z" fill="currentColor"/><path d="M4.5 15l3-5.5 5 3.2-2 3.3zM27.5 15l-3-5.5-5 3.2 2 3.3z" fill="currentColor"/><path d="M12.5 3h7l-1.7 6h-3.6z"/>'),
};

/* ======================= Datos ======================= */
const ATTR_COLOR = { cuerpo: 'var(--moss)', mente: 'var(--teal)', disciplina: 'var(--orange)', espiritu: 'var(--violet)', oficio: 'var(--rose)' };
// fixedRule = la regla al fallar es parte del reto y no se cambia (Shugyo siempre vuelve a cero).
// Largos:  ask 'task' = se marca · 'night' = pregunta de sí o no. rule 'zero' = fallar vuelve a cero · 'keep' = no se pierde nada.
// Un día:  min = temporizador · tasks = tareas propuestas · allday = dura todo el día · ask = pregunta al cerrar.
const PATHS = {
  shugyo: {
    name: 'Shugyo', kind: 'long', stat: 'pathShugyo', days: 100, xpDay: 5, attr: 'disciplina', icon: 'shugyo',
    tag: '100 días, una sola tarea', ask: 'task', task: '', rule: 'zero', fixedRule: true, hint: 'Ej: 20 flexiones nada más levantarme',
    how: ['Elige una tarea y hazla cada día. Mejor algo que puedas hacer incluso en tu peor día.', 'Si ya llevas otro programa entre manos, quizá te convenga terminarlo antes. Tú decides.'],
  },
  hara: {
    name: 'Hara Hachi Bu', kind: 'long', stat: 'pathHara', days: 30, xpDay: 7, attr: 'cuerpo', icon: 'hara',
    tag: '30 noches parando al 80 %', ask: 'night', task: '¿Paraste al 80 %?', rule: 'keep',
    how: ['Come despacio y para cuando notes que ya tienes suficiente, no cuando estés lleno.', 'Aquí no se cuentan calorías. Si un día tu cuerpo pide más, come.'],
  },
  // climb = las repeticiones suben una cada día (pica.js)
  pica: {
    name: 'Cuesta arriba', kind: 'long', stat: 'pathPica', days: 365, xpDay: 5, attr: 'cuerpo', icon: 'pica', climb: true,
    tag: 'Flexiones pica: una más cada día del año', ask: 'task', task: 'flexiones pica', rule: 'keep', hint: 'Ej: flexiones pica',
    how: ['El 1 de enero haces 1, el 15 haces 15 y el 2 de febrero, 33. Así hasta donde llegues.', 'Puedes hacerlas de una vez o en series a lo largo del día.', 'Si un hombro o una muñeca duele, para y descansa. No pierdes lo hecho.'],
  },
  own: {
    name: '', kind: 'long', stat: 'pathOwn', days: 30, xpDay: 5, attr: 'disciplina', icon: 'own',
    tag: 'Ponle nombre y tus propias reglas', ask: 'task', task: '', rule: 'keep', hint: 'Ej: escribir 10 minutos', how: [],
  },
  seiza: {
    name: 'Seiza', kind: 'day', stat: 'pathSeiza', xp: 20, attr: 'espiritu', icon: 'seiza', cat: 'mente', tier: 1,
    tag: 'Siéntate quieto y en silencio', min: 5, strict: true,
    how: ['Siéntate con la espalda recta y deja el móvil delante, sin tocarlo.', 'No hay música ni guía: solo tú y el silencio.'],
  },
  shokunin: {
    name: 'Shokunin', kind: 'day', stat: 'pathShokunin', xp: 20, attr: 'oficio', icon: 'shokunin', cat: 'incomodidad', tier: 1,
    tag: 'Haz una tarea aburrida con la máxima precisión', ask: '¿Qué detalle has cuidado que nadie va a ver?', get tasks() { return SHOKUNIN_TASKS; },
    how: ['Sin prisa y sin el móvil en la mano.', 'Al acabar, míralo y corrige un último detalle.'],
  },
  gaman: {
    name: 'Gaman', kind: 'day', stat: 'pathGaman', xp: 40, attr: 'espiritu', icon: 'gaman', cat: 'incomodidad', tier: 2,
    tag: 'Pasa el día entero sin quejarte', allday: true, ask: '¿Qué te ha costado?', diary: true,
    how: ['Pasa el día sin convertir lo que te cuesta en el problema de los demás.', 'No es tragárselo ni fingir que es fácil. Si necesitas ayuda, pídela: eso no es quejarse.'],
  },
  gambaru: {
    name: 'Gambaru', kind: 'boss', stat: 'pathGambaru', attr: 'disciplina', icon: 'gambaru',
    tag: 'Termina lo que dejaste a medias',
    how: ['Elige algo que empezaste y abandonaste. Se convierte en jefe.', 'Cada avance le quita vida y cae cuando marcas que está terminado.'],
  },
};
const DAY_IDS = ['seiza', 'shokunin', 'gaman'];
const SHOKUNIN_TASKS = [
  'Dobla una camiseta como si fuera a un escaparate',
  'Friega los platos y deja el fregadero seco y brillante',
  'Haz la cama sin una sola arruga',
  'Ordena un cajón y dale un sitio a cada cosa',
  'Limpia tus zapatillas, cordones incluidos',
  'Limpia un espejo o una ventana sin dejar marcas',
  'Prepara un café o un té cuidando cada paso',
  'Ordena el escritorio y pasa un paño por todo',
  'Plancha una camisa, también por dentro del cuello',
  'Corta una fruta o una verdura en trozos iguales',
  'Escribe a mano una página con tu mejor letra',
  'Vacía la mochila, límpiala y vuelve a prepararla',
  'Limpia el teclado y la pantalla del ordenador',
  'Barre una habitación, incluidas las esquinas',
];
const GAMBARU_NAMES = ['El Inacabado', 'La Promesa Rota', 'El Eterno Mañana', 'Medio Camino', 'El Cajón Cerrado'];
const GAMBARU_FLOOR = 10; // vida que solo se quita terminando
const NIGHT_HOUR = 19;    // hora de partida para las preguntas de la noche
const LONG_DAY_XP = 10;

/* ======================= Estado ======================= */
/** active: largos en curso · best: mejor marca por sendero · log: completados · today: retos de un día empezados
 *  cfg: cambios sobre los retos de un día de serie · mine: retos de un día propios */
const newPaths = () => ({ v: 2, active: [], best: {}, log: [], today: {}, cfg: {}, mine: [] });
/** Pasa los datos de la primera versión de los senderos a la actual. */
function migratePaths(st) {
  const o = st.paths;
  if (o?.v === 2) { st.paths = { ...newPaths(), ...o }; seedClimb(st); return; }
  const p = st.paths = newPaths();
  if (!o) return;
  p.log = o.log || [];
  if (o.best) p.best.shugyo = o.best;
  const a = o.active;
  if (a?.id === 'shugyo') {
    const n = newLong('shugyo', { task: a.task, start: a.run ? addDays(a.last, 1 - a.run) : a.start });
    for (let i = 0; i < a.run; i++) n.marks[addDays(a.last, -i)] = true;
    n.prev = a.run; p.active.push(n);
  } else if (a?.id === 'hara') p.active.push(newLong('hara', { start: a.start, marks: { ...a.ans } }));
  if (o.gaman) p.today.gaman = { date: o.gaman.date };
  if (o.shoku) p.today.shokunin = { date: o.shoku.date, task: o.shoku.task };
  seedClimb(st);
}
const paths = () => S.paths;
const hourNow = () => new Date().getHours();
const graceOpen = () => hourNow() < CLOSE_HOUR; // ayer aún está pendiente, no fallado
// Las preguntas cambian con la hora: al pasar a otra hora se repinta.
let lastHour = hourNow();
const phaseChanged = () => { const h = hourNow(); if (h === lastHour) return false; lastHour = h; return true; };

/** Reto de un día con los cambios del usuario aplicados. undefined si se borró. */
function dayDef(id) {
  if (DAY_IDS.includes(id)) { const d = { ...PATHS[id], ...paths().cfg[id] }; return { hour: NIGHT_HOUR, ...d }; }
  const m = paths().mine.find(x => x.id === id);
  return m && { kind: 'day', stat: 'pathOwn', xp: 20, cat: 'incomodidad', tier: 1, how: [], hour: NIGHT_HOUR, ...m };
}
const dayIds = () => [...DAY_IDS, ...paths().mine.map(m => m.id)];
const dayTag = d => (d.min ? `${d.min} min · ` : '') + (d.tag || '');
const icon = k => PATH_ICONS[k] || PATH_ICONS.own;
/** Retos de un día que pueden salir como misión sorpresa. */
const pathChallenges = () => dayIds().map(id => ({ id, d: dayDef(id) })).filter(x => x.d.surprise !== false)
  .map(({ id, d }) => ({ t: `${d.name}${d.tag ? `: ${d.tag.charAt(0).toLowerCase()}${d.tag.slice(1)}` : ''}${d.min ? ` (${d.min} min)` : ''}`, a: d.attr, c: d.cat, tier: d.tier, path: id }));
const pathDone = (id, d) => paths().log.some(x => x.id === id && x.date === d);
const pathSurprise = (id, d) => Object.values(S.surprises).find(s => s.date === d && s.path === id && !s.done && !s.resolved);
const liveGambaru = () => S.bosses.filter(b => b.kind === 'gambaru' && !b.defeatedAt);

/** Apunta un sendero completado (los de un día, como mucho uno igual al día). Devuelve true si es nuevo. */
function recordPath(id, d, text, note = '', name = '') {
  const def = PATHS[id] || dayDef(id), day = def ? def.kind === 'day' : true;
  if (day && pathDone(id, d)) return false;
  name ||= def?.name || 'Reto propio';
  paths().log.unshift({ id, name, kind: day ? 'day' : def.kind, date: d, text, note });
  S.stats[def?.stat || 'pathOwn']++;
  addEvent(`Sendero completado: ${name}`, 'up');
  return true;
}
/** Senderos de un día d, para el detalle del calendario. */
function pathsOfDay(d, skipId) {
  const L = S.log[d] || {};
  return [...Object.values(L.paths || {}), ...(L.path ? [L.path] : []),
    ...paths().log.filter(x => x.date === d && (x.kind || PATHS[x.id]?.kind) === 'day' && x.id !== skipId).map(x => `${x.name || PATHS[x.id]?.name}: ${x.text}`)];
}

/* ======================= Senderos largos ======================= */
function newLong(id, over = {}) {
  const { name, task, days, rule, ask, attr, icon: ic } = PATHS[id];
  return { key: uid(), id, name, task, days, rule, ask, attr, icon: ic, hour: NIGHT_HOUR, wd: [], base: 0, start: today(), marks: {}, off: [], prev: 0, ...(PATHS[id].climb ? { reps: {} } : {}), ...over };
}
const findLong = key => paths().active.find(a => a.key === key);
const isPaused = a => a.off.some(([, to]) => !to);
/** Días que no tocan: fuera de los días elegidos, en pausa o en tregua (menos Shugyo, que no perdona). */
const dayOff = (a, d) => (!PATHS[a.id].fixedRule && inTruce(d)) || (a.wd.length > 0 && !a.wd.includes(parseDate(d).getDay())) || a.off.some(([from, to]) => d >= from && (!to || d < to));
/** Días conseguidos. Se calcula siempre desde lo marcado, así corregir un día recupera la cuenta. */
function longCount(a) {
  if (a.rule === 'keep') return a.base + Object.values(a.marks).filter(Boolean).length;
  const t = today(), y = addDays(t, -1);
  let n = 0;
  for (let d = t; d >= a.start; d = addDays(d, -1)) {
    const m = a.marks[d];
    if (m) n++;
    else if (dayOff(a, d) || (m === undefined && (d === t || (d === y && graceOpen())))) continue;
    else return n;
  }
  return n + a.base;
}
const yesterdayOpen = a => { const y = addDays(today(), -1); return graceOpen() && y >= a.start && a.marks[y] === undefined && !dayOff(a, y); };
/** Lo que tocaba un día: la tarea tal cual o, si sube, con su número. */
const taskOn = (a, d) => isClimb(a) ? climbText(a, climbTarget(a, d)) : a.task;
function setMark(a, d, v) {
  const was = a.marks[d];
  if (v === undefined) delete a.marks[d]; else a.marks[d] = v;
  const L = dayLog(d);
  L.paths ||= {};
  if (v === undefined) delete L.paths[a.key]; else L.paths[a.key] = `${a.name}: ${taskOn(a, d)}${a.ask === 'night' ? (v ? ' Sí' : ' No') : v ? '' : ' (no)'}`;
  // En las preguntas el XP es por responder con sinceridad; en las tareas, por hacerlas.
  const paid = x => a.ask === 'night' ? x !== undefined : x === true;
  const diff = paid(v) - paid(was);
  if (diff) gainXP(diff * LONG_DAY_XP, a.attr, diff);
  touchLong(a);
  if (v && a.prev >= a.days) { finishLong(a); return; }
  save(); render();
}
function touchLong(a) {
  a.prev = longCount(a);
  paths().best[a.id] = Math.max(paths().best[a.id] || 0, isClimb(a) ? climbRecord(a) : a.prev);
}
/** Al cerrar el día: avisa si una cuenta ha vuelto a cero y descarta retos de un día caducados. */
function closePaths() {
  const p = paths(), y = addDays(today(), -1);
  for (const [id, x] of Object.entries(p.today)) if (!dayDef(id) || x.date < y || (x.date === y && !(dayDef(id).allday && graceOpen()))) delete p.today[id];
  for (const a of p.active) {
    const n = longCount(a);
    if (a.rule === 'zero' && a.prev > 0 && n < a.prev) {
      addEvent(`${a.name} vuelve a cero (llegaste al día ${a.prev})`, 'down');
      systemModal('VUELTA A CERO', `<div class="big">Día ${a.prev} → ${n}</div><p>Faltó un día de <b>${esc(a.task)}</b>.</p><p class="muted">¿Lo hiciste y se te olvidó marcarlo? Corrígelo en Kit › Senderos y recuperas la cuenta.</p>`, 'danger');
    }
    a.prev = n;
  }
}
function finishLong(a) {
  const p = paths(), pts = 10, xp = Math.min(1000, a.days * PATHS[a.id].xpDay);
  p.active = p.active.filter(x => x !== a);
  const text = `${a.days} días: ${a.task}`;
  systemModal('SENDERO COMPLETADO', `${pathScene(a.icon, 1)}<div class="big">${esc(a.name)}</div><p>${esc(text)}</p><p class="xp-chip">+${xp} XP · ${ATTRS[a.attr].name} +${pts}</p>`, 'gold');
  recordPath(a.id, today(), text, '', a.name);
  gainXP(xp, a.attr, pts, true);
  save(); render();
}

/** Lo que toca hoy en un sendero largo. */
function longToday(a) {
  const t = today(), y = addDays(t, -1), k = `data-k="${a.key}"`;
  if (isPaused(a)) return `<div class="row between"><span class="muted">En pausa. No pierdes nada.</span><button class="btn" data-sd="pause" ${k}>Reanudar</button></div>`;
  const ask = (d, title) => `<p class="path-q">${title}</p><div class="row"><button class="btn grow ${a.marks[d] === true ? 'ghost' : a.marks[d] === false ? '' : 'ghost'}" aria-pressed="${a.marks[d] === false}" data-sd="mark" ${k} data-d="${d}" data-v="0">No</button><button class="btn grow ${a.marks[d] === false ? 'ghost' : ''}" aria-pressed="${a.marks[d] === true}" data-sd="mark" ${k} data-d="${d}" data-v="1">Sí</button></div>`;
  const late = yesterdayOpen(a) ? ask(y, a.ask === 'night' ? `Ayer: <b>${esc(a.task)}</b>` : `¿Hiciste ayer <b>${esc(taskOn(a, y))}</b>?`) : '';
  if (isClimb(a)) return late ? `${late}<div class="climb-gap"></div>${climbToday(a)}` : climbToday(a);
  if (late) return late;
  if (a.ask === 'task') {
    const done = a.marks[t] === true;
    return `<button class="mission path-mission ${done ? 'done' : ''}" aria-pressed="${done}" data-sd="mark" ${k} data-d="${t}" data-v="${done ? '' : '1'}"><span class="check">✓</span><span class="grow"><span class="m-name">${esc(a.task)}</span>
      <span class="m-meta">${done ? 'Hecho. Toca otra vez para desmarcar' : dayOff(a, t) ? 'Hoy descansas, pero puedes sumarlo' : 'Toca para marcarlo'}</span></span><span class="xp-chip">+${LONG_DAY_XP}</span></button>`;
  }
  if (t in a.marks) return ask(t, `Hoy has respondido <b>${a.marks[t] ? 'sí' : 'no'}</b>. Puedes cambiarlo.`);
  if (hourNow() >= a.hour || ui.askNow === a.key) return ask(t, `<b>${esc(a.task)}</b>`);
  return `<div class="row between"><span class="muted">Te lo pregunto a partir de las ${a.hour}:00.</span><button class="btn ghost" data-sd="ask-now" ${k}>Responder ya</button></div>`;
}
function longPanel(a) {
  const n = longCount(a), k = `data-k="${a.key}"`, pct = Math.min(100, n / a.days * 100);
  const cells = a.days <= 200 ? `<div class="path-cells" style="grid-template-columns:repeat(${a.days <= 40 ? 10 : 20},1fr)" aria-hidden="true">${Array.from({ length: a.days }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`
    : `<div class="mini-bar" style="margin-bottom:12px" aria-hidden="true"><i style="width:${pct}%"></i></div>`;
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i - 13)).filter(d => d >= a.start);
  const extra = `${!days.length ? '' : `<details class="path-more" ${ui.fixDays === a.key ? 'open' : ''}><summary data-sd="fix" ${k}>Corregir días</summary>
        <div class="fix-days">${days.map(d => { const m = a.marks[d]; return `<button class="${m ? 'on' : m === false ? 'no' : ''}" aria-pressed="${!!m}" aria-label="${fmtDate(d)}: ${m ? 'hecho' : 'sin hacer'}" data-sd="mark" ${k} data-d="${d}" data-v="${m ? (a.ask === 'night' ? '0' : '') : '1'}"><small>${WEEKDAYS[parseDate(d).getDay()]}</small>${parseDate(d).getDate()}</button>`; }).join('')}</div></details>`}
      <p class="muted small">${isClimb(a) ? 'Si fallas un día, el número sigue subiendo y conservas lo hecho' : a.rule === 'zero' ? 'Si fallas, vuelve a cero' : 'Si fallas, no pierdes nada'}${isClimb(a) ? '' : ` · Mejor marca: ${Math.max(paths().best[a.id] || 0, n)}`}</p>
      <div class="row"><button class="btn ghost grow" data-sd="edit-long" ${k}>Personalizar</button>${isPaused(a) || PATHS[a.id].fixedRule ? '' : `<button class="btn ghost grow" data-sd="pause" ${k}>Pausar</button>`}</div>`;
  return `<div class="panel path-panel" style="--pc:${ATTR_COLOR[a.attr]}">${pathScene(a.icon, n / a.days)}<div class="row between"><p class="sys-title">${esc(a.name)}</p>${isClimb(a) ? '' : `<b class="path-num" aria-label="${n} de ${a.days} días">${n}<small>/${a.days}</small></b>`}</div>
    ${isClimb(a) ? climbStats(a) : cells}${longToday(a)}${extra}</div>`;
}
function togglePause(a) {
  const open = a.off.find(x => !x[1]);
  if (open) { open[1] = today(); if (open[0] === open[1]) a.off = a.off.filter(x => x !== open); toast(`${a.name} sigue`); }
  else { a.off.push([today(), null]); toast(`${a.name} en pausa`); }
  touchLong(a); save(); render();
}

/* ======================= Formularios ======================= */
const fText = (id, label, val, ph = '') => `<label class="f" for="${id}">${label}</label><input class="input" id="${id}" value="${esc(val)}" placeholder="${esc(ph)}">`;
const fArea = (id, label, val, ph = '') => `<label class="f" for="${id}">${label}</label><textarea class="input" id="${id}" placeholder="${esc(ph)}">${esc(val)}</textarea>`;
const fNum = (id, label, val, min, max) => `<label class="f" for="${id}">${label}</label><div class="stepper"><button class="btn ghost" data-sd="step" data-n="-1" aria-label="Menos">−</button><input class="input" id="${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${val}"><button class="btn ghost" data-sd="step" data-n="1" aria-label="Más">+</button></div>`;
/** Botones de elección. Con multi se pueden marcar varios. */
const fChips = (id, label, opts, on, multi) => `<div class="f" id="${id}-l">${label}</div><div class="chips path-chips" id="${id}" role="group" aria-labelledby="${id}-l" ${multi ? 'data-multi="1"' : ''}>${opts.map(([v, t, aria]) => { const is = multi ? on.includes(v) : String(on) === String(v); return `<button class="chip ${is ? 'on' : ''}" aria-pressed="${is}" ${aria ? `aria-label="${aria}"` : ''} data-sd="chip" data-v="${v}">${t}</button>`; }).join('')}</div>`;
const fHour = (id, label, val) => `<label class="f" for="${id}">${label}</label><select class="input" id="${id}">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === +val ? 'selected' : ''}>${h}:00</option>`).join('')}</select>`;
const fLook = d => fChips('pf-attr', 'Suma a', Object.entries(ATTRS).map(([k, a]) => [k, a.name]), d.attr)
  + fChips('pf-icon', 'Emblema', Object.keys(PATH_ICONS).map(k => [k, PATH_ICONS[k], `Emblema ${PATHS[k].name || 'estrella'}`]), d.icon);
const vText = id => document.getElementById(id).value.trim();
const vNum = id => { const el = document.getElementById(id); return Math.min(+el.max, Math.max(+el.min, Math.round(+el.value || 0))); };
const vChip = id => document.querySelector(`#${id} .chip.on`)?.dataset.v;
const vChips = id => [...document.querySelectorAll(`#${id} .chip.on`)].map(c => c.dataset.v);
const howList = lines => lines?.length ? `<ul class="path-how">${lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
/** Marco común de fichas y formularios. keep evita que se cierre al tocar fuera y se pierda lo escrito. */
function pathModal(d, title, body, keep) {
  openModal(`<div class="panel path-panel ${keep ? 'keep-open' : ''}" style="--pc:${ATTR_COLOR[d.attr]}"><div class="row between"><p class="sys-title">${title}</p><button class="btn ghost path-x" data-act="close-modal" aria-label="Cerrar">✕</button></div>${body}</div>`);
}
const pathHead = d => `${pathScene(d.icon)}<div class="row path-head"><span class="path-ico">${icon(d.icon)}</span><div class="grow"><div class="book-title">${esc(d.name || 'Sendero propio')}</div><div class="muted">${esc(d.kind === 'day' ? dayTag(d) : d.tag || '')}</div></div></div>`;

/** Empezar un sendero largo (id) o cambiar uno en marcha (key). */
function longForm(id, key) {
  if (id === 'pica' || (key && isClimb(findLong(key)))) { climbForm(key); return; }
  const a = key ? findLong(key) : newLong(id), def = PATHS[a.id];
  const wd = a.wd.length ? a.wd : [0, 1, 2, 3, 4, 5, 6];
  pathModal(a, key ? 'Personalizar' : 'Empezar', `${key ? '' : `${pathHead({ ...def })}${howList(def.how)}`}
    ${a.id === 'own' || key ? fText('pf-name', 'Nombre', a.name, 'Ej: Escritura') : ''}
    ${fText('pf-task', a.ask === 'night' ? 'Tu pregunta' : 'Tu tarea', a.task, def.hint || '')}
    ${fNum('pf-days', 'Cuántos días', a.days, 1, 1000)}
    ${def.fixedRule ? '<p class="path-rule">Si fallas un día, vuelves a cero.</p>' : fChips('pf-rule', 'Si fallas un día', [['zero', 'Vuelvo a cero'], ['keep', 'No pierdo nada']], a.rule)}
    <details class="path-more"><summary>Más opciones</summary>
      ${a.id === 'own' || key ? '' : fText('pf-name', 'Nombre', a.name)}
      ${fChips('pf-ask', 'Cómo se marca', [['task', 'Lo marco yo'], ['night', 'Me pregunta: sí o no']], a.ask)}
      ${fHour('pf-hour', 'Hora de la pregunta', a.hour)}
      ${fChips('pf-wd', 'Qué días toca', [1, 2, 3, 4, 5, 6, 0].map(i => [i, WEEKDAYS[i], WEEKDAY_NAMES[i]]), wd, true)}
      ${fNum('pf-base', 'Días que ya llevabas hechos', a.base, 0, 999)}
      ${fLook(a)}</details>
    <button class="btn block" style="margin-top:16px" data-sd="save-long" data-id="${a.id}" data-k="${key || ''}">${key ? 'Guardar cambios' : 'Empezar hoy'}</button>
    ${key ? `<button class="btn ghost block" style="margin-top:10px" data-sd="quit" data-k="${key}">Abandonar sendero</button>` : ''}`, true);
}
function saveLong(id, key) {
  const task = vText('pf-task');
  if (!task) { toast('Escribe tu tarea o pregunta', true); document.getElementById('pf-task').focus(); return; }
  const wd = vChips('pf-wd').map(Number);
  const data = { name: vText('pf-name') || PATHS[id].name || task, task, days: vNum('pf-days'), rule: PATHS[id].fixedRule ? PATHS[id].rule : vChip('pf-rule'), ask: vChip('pf-ask'), hour: +document.getElementById('pf-hour').value,
    wd: wd.length === 7 ? [] : wd, base: vNum('pf-base'), attr: vChip('pf-attr'), icon: vChip('pf-icon') };
  let a = key && findLong(key);
  if (a) Object.assign(a, data);
  else { a = newLong(id, data); paths().active.push(a); addEvent(`Sendero empezado: ${a.name}`); }
  touchLong(a);
  closeModal();
  if (a.prev >= a.days) { finishLong(a); return; }
  save(); render(); if (!key) window.scrollTo(0, 0);
  toast(key ? 'Cambios guardados' : `${a.name} en marcha`);
}

/** Crear o cambiar un reto de un día. */
function dayForm(id) {
  const own = !DAY_IDS.includes(id), d = id ? dayDef(id) : { name: '', tag: '', attr: 'disciplina', icon: 'own', hour: NIGHT_HOUR, how: [] };
  pathModal(d, id ? 'Personalizar' : 'Nuevo reto', `${fText('pf-name', 'Nombre', d.name, 'Ej: Día sin pantallas')}
    ${fText('pf-tag', 'En qué consiste', d.tag || '', 'Ej: nada de móvil hasta la noche')}
    ${fNum('pf-min', 'Temporizador en minutos (0 = sin temporizador)', d.min || 0, 0, 240)}
    ${fChips('pf-strict', 'Si sales de la app con el temporizador', [['1', 'Empieza de nuevo'], ['', 'Sigue contando']], d.strict ? '1' : '')}
    ${fChips('pf-surprise', '¿Puede salir como misión sorpresa?', [['1', 'Sí'], ['', 'No']], d.surprise === false ? '' : '1')}
    <details class="path-more"><summary>Más opciones</summary>
      ${fChips('pf-allday', 'Duración', [['', 'Un momento'], ['1', 'Todo el día']], d.allday ? '1' : '')}
      ${fHour('pf-hour', 'Si dura todo el día, recordármelo a las', d.hour)}
      ${fArea('pf-tasks', 'Tareas que te propongo (una por línea)', (d.tasks || []).join('\n'), 'Déjalo vacío si no hace falta')}
      ${fText('pf-asktext', 'Pregunta al terminar (opcional)', d.ask || '', 'Ej: ¿qué has notado?')}
      ${fChips('pf-diary', 'Lo que escribas', [['1', 'Va a mi Diario'], ['', 'Se queda aquí']], d.diary ? '1' : '')}
      ${fArea('pf-how', 'Instrucciones (una por línea)', (d.how || []).join('\n'))}
      ${fLook(d)}</details>
    <button class="btn block" style="margin-top:16px" data-sd="save-day" data-id="${id || ''}">${id ? 'Guardar cambios' : 'Crear reto'}</button>
    ${!id ? '' : own ? `<button class="btn ghost block" style="margin-top:10px" data-sd="del-day" data-id="${id}">Eliminar reto</button>` : paths().cfg[id] ? `<button class="btn ghost block" style="margin-top:10px" data-sd="reset-day" data-id="${id}">Volver al original</button>` : ''}`, true);
}
function saveDay(id) {
  const name = vText('pf-name'), lines = x => vText(x).split('\n').map(s => s.trim()).filter(Boolean);
  if (!name) { toast('Ponle un nombre', true); document.getElementById('pf-name').focus(); return; }
  const data = { name, tag: vText('pf-tag'), min: vNum('pf-min'), strict: !!vChip('pf-strict'), surprise: !!vChip('pf-surprise'), allday: !!vChip('pf-allday'), hour: +document.getElementById('pf-hour').value,
    tasks: lines('pf-tasks'), ask: vText('pf-asktext'), diary: !!vChip('pf-diary'), how: lines('pf-how'), attr: vChip('pf-attr'), icon: vChip('pf-icon') };
  const p = paths();
  if (DAY_IDS.includes(id)) p.cfg[id] = data;
  else if (id) Object.assign(p.mine.find(m => m.id === id), data);
  else p.mine.push({ id: `m_${uid()}`, ...data });
  save(); closeModal(); render(); toast(id ? 'Cambios guardados' : 'Reto creado');
}

/* ======================= Retos de un día ======================= */
/** Día en que está en marcha un reto (hoy, o ayer si duraba todo el día). null si no se ha empezado. */
const dayRunning = id => paths().today[id]?.date || (dayDef(id)?.allday && pathSurprise(id, today()) ? today() : null);
const proposeTask = d => d.tasks?.length ? d.tasks[(dailyIndex(d.tasks.length) + (ui.taskShift || 0)) % d.tasks.length] : '';
function openDayPath(id, forDate) {
  const d = dayDef(id);
  if (!d) return;
  const run = forDate || dayRunning(id), past = run && run < today(), st = paths().today[id];
  const note = `${fArea('pd-note', esc(d.ask || 'Nota'), '', 'Opcional')}`;
  const finish = (label, cls = '') => `<button class="btn grow ${cls}" data-sd="day-ok" data-id="${id}" data-d="${run || today()}">${label}</button>`;
  let act;
  if (d.min && !past) act = `${d.strict ? '<p class="muted small">Si sales de la app, el contador empieza de nuevo.</p>' : ''}<button class="btn block" data-sd="timer" data-id="${id}">Empezar ${d.min} min</button>`;
  else if (d.allday) act = run
    ? `<p class="path-q">${past ? 'Ayer' : 'Hoy'}: en marcha. Ciérralo cuando quieras.</p>${note}<div class="row" style="margin-top:12px"><button class="btn ghost grow" data-sd="day-no" data-id="${id}" data-d="${run}">Hoy no pude</button>${finish('Conseguido')}</div>`
    : `<button class="btn block" data-sd="day-start" data-id="${id}">Empezar hoy</button>`;
  else {
    const task = st?.task ?? proposeTask(d);
    act = `${d.tasks?.length ? `<label class="f" for="pd-task">Tarea (puedes escribir la tuya)</label><textarea class="input path-task" id="pd-task">${esc(task)}</textarea>
        <button class="btn ghost block" style="margin:8px 0 0" data-sd="day-other" data-id="${id}">↻ Proponme otra</button>` : ''}${note}
      <div class="row" style="margin-top:12px">${st ? '' : `<button class="btn ghost grow" data-sd="day-start" data-id="${id}">Para luego</button>`}${finish('✓ Hecho')}</div>`;
  }
  pathModal(d, 'Reto de un día', `${pathHead(d)}${howList(d.how)}${pathDone(id, run || today()) ? '<p class="muted small">Ya lo has hecho hoy. Puedes repetirlo, sin XP.</p>' : ''}${act}
    <button class="link-btn" data-sd="edit-day" data-id="${id}">Personalizar este reto</button>`, !d.min);
}
function startDay(id) {
  const task = document.getElementById('pd-task')?.value.trim();
  paths().today[id] = { date: today(), ...(task ? { task } : {}) };
  save(); closeModal(); render(); toast('Lo tienes en Misiones');
}
/** Cierra un reto de un día: completa la misión sorpresa si era esa o da el XP propio una vez al día. */
function finishDayPath(id, { d = today(), text, note = '', ok = true } = {}) {
  const def = dayDef(id), p = paths(), sp = pathSurprise(id, d);
  if (note && def.diary) {
    (S.journal ||= []).unshift({ id: uid(), date: d, ts: Date.now(), text: note, mood: null, q: `${def.name}: ${def.ask || 'nota'}${ok ? '' : ' (hoy no pude)'}` });
    S.stats.journalEntries++;
  }
  if (p.today[id]?.date === d) delete p.today[id];
  closeModal();
  const release = id === 'gaman' ? '<button class="btn ghost block" data-sd="release">≈ Soltar lo que quede</button>' : '';
  if (!ok) {
    save(); render();
    systemModal(def.name, `<div class="big">Te diste cuenta</div><p class="muted">Eso ya cuenta. Puedes volver a intentarlo cuando quieras.</p>${release}`);
    return;
  }
  text ||= def.tag || def.name;
  const fresh = recordPath(id, d, text, def.diary ? '' : note);
  const xp = sp ? sp.xp : fresh ? def.xp : 0;
  systemModal('RETO COMPLETADO', `${pathScene(def.icon)}<div class="big">${esc(def.name)}</div><p>${esc(text)}</p>${xp ? `<p class="xp-chip">+${xp} XP · ${ATTRS[def.attr].name}</p>` : ''}${release}`, 'gold');
  if (sp) { completeSurprise(sp); return; }
  if (fresh) gainXP(def.xp, def.attr, 2, true);
  save(); render();
}

// --- Temporizador
let quiet = null; // { id, ms, strict, startAt, lastTick, iv, lock, tries, away }
async function quietLock() {
  let lock = null;
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* sin permiso o sin soporte */ }
  if (!quiet) { lock?.release().catch(() => {}); return; }
  quiet.lock = lock;
  document.getElementById('sz-lock')?.classList.toggle('hidden', !!lock || !quiet.strict);
}
function startQuiet(id) {
  const d = dayDef(id);
  unlockAudio(); beep(1);
  quiet = { id, ms: d.min * 60000, strict: d.strict, startAt: Date.now(), lastTick: Date.now(), tries: 1, away: false };
  openModal(`<div class="panel path-panel" style="--pc:${ATTR_COLOR[d.attr]}">${pathScene(d.icon)}<p class="sys-title">${esc(d.name)}</p><div class="sys-banner">
    <div class="ring-wrap"><svg viewBox="0 0 200 200" class="ring" aria-hidden="true"><circle cx="100" cy="100" r="88" class="ring-bg"/><circle cx="100" cy="100" r="88" class="ring-fg" style="stroke:var(--pc)" id="sz-ring" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg>
    <div class="ring-time" id="sz-time" role="timer">${mmss(quiet.ms)}</div></div>
    <p class="muted" id="sz-msg" role="status">Suena una campana al terminar.</p>
    <p class="muted small hidden" id="sz-lock">Tu iPhone puede apagar la pantalla solo y eso reinicia el contador. Evítalo en Ajustes › Pantalla y brillo › Bloqueo automático, o elige «Sigue contando» al personalizar el reto.</p></div>
    <button class="btn ghost block" data-sd="timer-stop">Dejarlo</button></div>`);
  quiet.iv = setInterval(tickQuiet, 250);
  quietLock();
}
function stopQuiet() {
  if (!quiet) return;
  clearInterval(quiet.iv);
  quiet.lock?.release().catch(() => {});
  quiet = null;
}
function tickQuiet() {
  const el = document.getElementById('sz-time');
  if (!el) { stopQuiet(); return; }
  if (document.hidden) { quiet.away = true; return; }
  const now = Date.now();
  // Un salto grande entre avisos significa que la app ha estado parada en segundo plano.
  if (quiet.away || now - quiet.lastTick > 5000) {
    quiet.away = false;
    if (quiet.strict) {
      quiet.startAt = now; quiet.tries++;
      document.getElementById('sz-msg').textContent = `Has salido de la app: vuelta a empezar. Intento ${quiet.tries}.`;
      beep(1);
    }
    quietLock();
  }
  quiet.lastTick = now;
  const gone = now - quiet.startAt;
  if (gone >= quiet.ms) {
    const { id, ms, tries } = quiet, min = Math.round(ms / 60000);
    stopQuiet(); beep(2);
    if (id === 'seiza') { const L = dayLog(today()); L.meditMin = (L.meditMin || 0) + min; }
    finishDayPath(id, { text: `${min} min · ${dayDef(id).tag || dayDef(id).name}`, note: tries > 1 ? `al intento ${tries}` : '' });
    return;
  }
  el.textContent = mmss(quiet.ms - gone);
  document.getElementById('sz-ring').setAttribute('stroke-dashoffset', RING_C * (1 - gone / quiet.ms));
}
document.addEventListener('visibilitychange', () => {
  if (!quiet) return;
  if (document.hidden) quiet.away = true; else tickQuiet();
});

/* ======================= Gambaru ======================= */
function gambaruForm(id) {
  const b = id ? S.bosses.find(x => x.id === id) : { name: pick(GAMBARU_NAMES), belief: '', truth: '', n: 5 };
  const n = b.n || Math.max(1, Math.round((100 - GAMBARU_FLOOR) / b.step));
  pathModal(PATHS.gambaru, id ? 'Personalizar' : 'Empezar', `${id ? '' : `${pathHead(PATHS.gambaru)}${howList(PATHS.gambaru.how)}`}
    ${fText('gb-what', '¿Qué dejaste a medias?', b.belief, 'Ej: el curso que compré en verano')}
    ${fText('gb-end', '¿Cuándo estará terminado? (opcional)', b.truth, 'Ej: cuando haga el examen final')}
    ${fNum('gb-n', '¿Cuántos avances calculas?', n, 1, 100)}
    ${fText('gb-name', 'Nombre del jefe', b.name)}
    <button class="btn block" style="margin-top:16px" data-sd="gambaru-save" data-id="${id || ''}">${id ? 'Guardar cambios' : 'Convertirlo en jefe'}</button>`, true);
}
function saveGambaru(id) {
  const what = vText('gb-what');
  if (!what) { toast('Escribe qué dejaste a medias', true); document.getElementById('gb-what').focus(); return; }
  const n = vNum('gb-n'), data = { name: vText('gb-name') || pick(GAMBARU_NAMES), belief: what, truth: vText('gb-end'), n, step: Math.max(1, Math.ceil((100 - GAMBARU_FLOOR) / n)) };
  if (id) Object.assign(S.bosses.find(b => b.id === id), data);
  else {
    S.bosses.push({ id: uid(), kind: 'gambaru', ...data, hp: 100, maxHp: 100, evidence: [], createdAt: today(), defeatedAt: null });
    addEvent(`Gambaru: «${what}» se convierte en jefe`);
  }
  save(); closeModal(); render();
  toast(id ? 'Cambios guardados' : `${data.name} te espera en Jefes`);
}
function hitGambaru(b, text) {
  const dmg = Math.max(0, Math.min(b.step, b.hp - GAMBARU_FLOOR));
  gainXP(XP.bossHit, 'disciplina', 1, true);
  toast(dmg ? `−${dmg} HP a ${b.name} · +${XP.bossHit} XP` : 'Solo queda terminarlo');
  damageBoss(b, dmg, text);
}
function finishGambaru(id) {
  const b = S.bosses.find(x => x.id === id && !x.defeatedAt);
  if (!b) return;
  damageBoss(b, b.hp, 'Golpe final: terminado');
  save(); render();
}

/* ======================= Pantalla ======================= */
function openPathById(id, d) {
  if (id === 'gambaru') gambaruForm();
  else if (PATHS[id]?.kind === 'long') longForm(id);
  else openDayPath(id, d);
}
const pathCard = (d, attrs, sub, status = '') => `<button class="path-card" style="--pc:${ATTR_COLOR[d.attr]}" ${attrs}><span class="path-ico">${icon(d.icon)}</span><span class="grow"><b>${esc(d.name)}</b><span class="muted">${esc(sub)}</span>${status ? `<span class="path-st">${status}</span>` : ''}</span><span class="muted" aria-hidden="true">›</span></button>`;
const addButton = (sd, text) => `<button class="btn ghost block" data-sd="${sd}" ${sd === 'open' ? 'data-id="own"' : ''}>＋ ${text}</button>`;
const gambaruCard = b => pathCard({ name: b.name, attr: 'disciplina', icon: 'gambaru' }, `data-act="open-boss" data-id="${b.id}"`, b.belief, `${b.hp}/${b.maxHp} HP`);
function pathsSection() {
  const p = paths(), t = today();
  const times = id => { const n = p.log.filter(x => x.id === id).length; return n ? `Hecho ${n === 1 ? '1 vez' : `${n} veces`}` : ''; };
  const long = ['pica', 'shugyo', 'hara'].filter(id => !PATHS[id].climb || !p.active.some(isClimb)).map(id => pathCard(PATHS[id], `data-sd="open" data-id="${id}"`, PATHS[id].tag, times(id))).join('');
  const day = dayIds().map(id => { const d = dayDef(id); return pathCard(d, `data-sd="open" data-id="${id}"`, dayTag(d), dayRunning(id) ? 'En marcha' : pathDone(id, t) ? 'Hecho hoy' : times(id)); }).join('');
  const boss = liveGambaru().map(gambaruCard).join('');
  const panel = (title, body) => `<div class="panel"><p class="sys-title">${title}</p>${body}</div>`;
  const log = p.log.slice(0, 15).map(x => `<div class="log-item">✓ ${esc(x.name || PATHS[x.id]?.name)}: ${esc(x.text)}${x.note ? ` · ${esc(x.note)}` : ''} <span class="muted">· ${fmtDate(x.date)}</span></div>`).join('');
  return `${p.active.map(longPanel).join('')}
    ${panel('Varios días', long + addButton('open', 'Crear el mío'))}
    ${panel('De un día', day + addButton('new-day', 'Crear el mío'))}
    ${panel('Jefe', boss + pathCard(PATHS.gambaru, 'data-sd="open" data-id="gambaru"', PATHS.gambaru.tag, times('gambaru')))}
    ${log ? `<div class="panel gold"><p class="sys-title">Completados</p>${log}</div>` : ''}`;
}

/* ======================= Eventos ======================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-sd]');
  if (!el || el.disabled) return;
  const { id, d, k, v } = el.dataset, a = k && findLong(k);
  switch (el.dataset.sd) {
    case 'open': openPathById(id); break;
    case 'mark': if (a) (isClimb(a) ? climbMark : setMark)(a, d, v === '' ? undefined : v === '1'); break;
    case 'ask-now': ui.askNow = k; render(); break;
    case 'fix': ui.fixDays = ui.fixDays === k ? null : k; break;
    case 'pause': if (a) togglePause(a); break;
    case 'edit-long': longForm(null, k); break;
    case 'save-long': saveLong(id, k); break;
    case 'quit': closeModal(); confirmModal('Abandonar sendero', 'Se quita de tus senderos en marcha y se pierde su cuenta. Tu mejor marca se conserva.', () => { addEvent(`Sendero abandonado: ${a.name}`); paths().active = paths().active.filter(x => x !== a); save(); render(); }, 'Abandonar'); break;
    case 'new-day': dayForm(); break;
    case 'edit-day': dayForm(id); break;
    case 'save-day': saveDay(id); break;
    case 'reset-day': closeModal(); confirmModal('Volver al original', 'Se pierden tus cambios en este reto.', () => { delete paths().cfg[id]; save(); render(); }, 'Volver'); break;
    case 'del-day': closeModal(); confirmModal('Eliminar reto', 'Se quita de tu lista. Las veces que lo completaste se conservan.', () => { const p = paths(); p.mine = p.mine.filter(m => m.id !== id); delete p.today[id]; save(); render(); }, 'Eliminar'); break;
    case 'day-start': startDay(id); break;
    case 'day-other': ui.taskShift = (ui.taskShift || 0) + 1; document.getElementById('pd-task').value = proposeTask(dayDef(id)); break;
    case 'day-ok': finishDayPath(id, { d, text: document.getElementById('pd-task')?.value.trim(), note: vText('pd-note') }); break;
    case 'day-no': finishDayPath(id, { d, note: vText('pd-note'), ok: false }); break;
    case 'timer': startQuiet(id); break;
    case 'timer-stop': stopQuiet(); closeModal(); break;
    case 'release': closeModal(); ui.tab = 'focus'; ui.tool = 'release'; render(); window.scrollTo(0, 0); break;
    case 'gambaru-save': saveGambaru(id); break;
    case 'gambaru-edit': gambaruForm(id); break;
    case 'gambaru-end': closeModal(); confirmModal('¿Terminado?', 'Este es el golpe final.', () => finishGambaru(id), 'Está terminado'); break;
    case 'step': { const i = el.parentElement.querySelector('input'); i.value = Math.min(+i.max, Math.max(+i.min, (+i.value || 0) + +el.dataset.n)); break; }
    case 'chip': {
      const box = el.parentElement, multi = box.dataset.multi;
      if (multi && el.classList.contains('on') && box.querySelectorAll('.on').length === 1) { toast('Deja al menos un día', true); break; }
      if (!multi) box.querySelectorAll('.chip').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      const on = multi ? el.classList.toggle('on') : (el.classList.add('on'), true);
      el.setAttribute('aria-pressed', on); break;
    }
  }
});

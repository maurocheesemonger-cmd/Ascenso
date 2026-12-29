/* Ascenso · Semana Infernal: del 1 al 7 de enero, un plan por horas y cinco retos diarios que ocupan el sitio de las misiones.
 * Cada tarea del plan suma a un reto; el reto es una misión más (h.cave), así que XP, racha y Modo Duro funcionan igual.
 * Está guardada en Kit y se activa a mano; terminada, se puede preparar otra. Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

const CAVE_START = '2027-01-01', CAVE_DAYS = 7, CAVE_DIFF = 3, CAVE_HIT = 40;
const CAVE_NAME = 'Semana Infernal';
const CAVE_RETOS = {
  palabra: { name: 'Disciplina', full: 'Disciplina: mi palabra es ley', attr: 'disciplina', rule: 'Arriba con la primera alarma, sin posponer (menos el día 1), y diario con espejo cada noche.' },
  cuerpo: { name: 'Cuerpo', full: 'Cuerpo: bici, fuerza y comida limpia', attr: 'cuerpo', rule: 'Bici y pesas o calistenia, proteína alta y 0 alcohol entre semana. Con frío, abrigo o indoor.' },
  oficio: { name: 'Oficio', full: 'Oficio: stock y High Ticket', attr: 'oficio', rule: 'Stock limpio los días 1 y 2. Del 3 al 7, 60 minutos diarios de Academia / High Ticket.' },
  mente: { name: 'Mente', full: 'Mente: cero ruido e inglés', attr: 'mente', rule: '0 segundos en las redes bloqueadas, ni juegos ni Sudoku, e inglés todos los días.' },
  claridad: { name: 'Claridad', full: 'Claridad: respirar y leer', attr: 'espiritu', rule: '10 minutos de meditación o respiración y lectura. «No me puedes lastimar» se cierra entre el 2 y el 4.' },
};

/** Plan de partida del día n (1 a 7). t = hora, r = reto al que suma (vacío = solo horario), go = herramienta del Kit. */
function cavePlan(n) {
  const x = (k, t, name, r = '', h = '', go = '') => ({ k, t, name, r, h, go });
  const cold = 'Con hielo, lluvia o mucho frío: indoor. Si sales, abrigo y luces';
  const noAlcohol = n >= 4 ? ', 0 alcohol' : ''; // el 4 es lunes
  const night = [
    x('cena', '20:30', `Cena limpia: día con proteína alta${noAlcohol}`, 'cuerpo'),
    x('ruido', '21:15', '0 segundos en redes bloqueadas, sin juegos ni Sudoku', 'mente', 'Repasa el día y márcalo solo si es verdad'),
    x('diario', '21:30', 'Diario y espejo', 'palabra', n === 7 ? 'Qué te llevas de estos siete días' : 'Una verdad sin excusas y el plan de mañana', 'journal'),
    x('dormir', '22:00', n < 7 ? 'A dormir, con la alarma puesta' : 'A dormir'),
  ];
  if (n === 1) return [
    x('arriba', '', 'Arriba sin alarma y sin quedarte en la cama', 'palabra', 'Hoy no hay 5:30: descansa de la cena'),
    x('meditar', '10:00', 'Meditación o respiración, 10 min', 'claridad', '', 'medit'),
    x('bici', '10:30', 'Bici suave', 'cuerpo', cold),
    x('cuentas', '12:00', 'Apunta Las cuentas', 'oficio'),
    x('stock', '12:30', 'Stock día 1', 'oficio'),
    x('comida', '14:30', 'Comida limpia'),
    x('fuerza', '17:30', 'Pesas o calistenia', 'cuerpo', '', 'workout'),
    x('ingles', '19:00', 'Inglés, 30 min', 'mente'),
    x('libro', '19:45', 'Lectura: «No me puedes lastimar»', 'claridad', '', 'read'),
    ...night,
  ];
  const book = n <= 3 ? 'Lectura: «No me puedes lastimar»' : n === 4 ? 'Cierra «No me puedes lastimar»' : 'Lectura, 30 min';
  return [
    x('alarma', '05:45', 'Primera alarma, sin posponer', 'palabra', 'Entre 5:30 y 6:00. Suena el iPhone, no la app'),
    x('meditar', '06:00', 'Meditación o respiración, 10 min', 'claridad', '', 'medit'),
    x('bici', '06:30', 'Bici', 'cuerpo', cold),
    x('ducha', '07:30', 'Ducha y desayuno con proteína'),
    ...(n === 2 ? [
      x('stock', '09:00', 'Stock día 2', 'oficio'),
      x('cierre', '13:00', 'Cierre operativo', 'oficio'),
      x('comida', '14:30', 'Comida limpia'),
    ] : [
      x('academia', '08:30', 'Academia / High Ticket, 60 min', 'oficio', 'Móvil fuera de la habitación', 'focus'),
      x('trabajo1', '09:45', 'Trabajo: bloque de mañana'),
      x('comida', '14:00', 'Comida limpia'),
      x('trabajo2', '15:15', 'Trabajo: bloque de tarde'),
    ]),
    x('fuerza', '17:30', 'Pesas o calistenia', 'cuerpo', '', 'workout'),
    x('ingles', '19:00', 'Inglés, 30 min', 'mente'),
    x('libro', '19:45', book, 'claridad', '', 'read'),
    ...night,
  ];
}

/* ======================= Estado ======================= */
// S.cave = { jan, on, start, end, plan: { día: [tareas] }, ticks: { día: { tarea: 1 } }, full, hits, closed, past: [{ start, end }] }
// Vive en Kit: preparada (on = false), en marcha (on) o terminada (closed). Nunca arranca sola.
const janEnd = () => addDays(CAVE_START, CAVE_DAYS - 1);
function newCave(jan, start, days, past = []) {
  const plan = {};
  days.forEach((list, i) => { plan[addDays(start, i)] = list; });
  return { jan, on: false, start, end: addDays(start, days.length - 1), plan, ticks: {}, full: {}, hits: {}, closed: false, past };
}
/** Otra semana: siete días corrientes, copiados de los de la anterior si los hay. */
function nextCave(old) {
  const ds = old ? caveDates(old) : [], copy = (i, n) => JSON.parse(JSON.stringify(old?.plan[ds[i]] || cavePlan(n)));
  const past = old ? [...old.past, ...(old.on ? [{ start: old.start, end: old.end }] : [])] : [];
  return newCave(false, addDays(today(), 1), Array.from({ length: CAVE_DAYS }, (_, i) => i < 6 ? copy(4, 5) : copy(6, 7)), past);
}
function moveCave(start) {
  const c = S.cave, lists = caveDates().map(d => c.plan[d]);
  Object.assign(c, newCave(c.jan, start, lists, c.past));
}
/** El kit siempre está disponible, también después de borrar todos los datos. */
function caveKit() {
  S.cave ||= today() > janEnd() ? nextCave() : newCave(true, CAVE_START, Array.from({ length: CAVE_DAYS }, (_, i) => cavePlan(i + 1)));
  const c = S.cave;
  if (!c.on && !c.closed) {
    if (c.jan && today() > c.end) S.cave = nextCave(c);
    else if (!c.jan && c.start < today()) moveCave(today());
  }
  return S.cave;
}
/** La de enero se activa desde el día 1 y acaba siempre el 7, aunque se active más tarde. */
const caveReady = () => { const c = caveKit(); return !c.on && !c.closed && (!c.jan || today() >= CAVE_START); };
function activateCave() {
  if (!caveReady()) return;
  const c = S.cave, t = today();
  for (const d of Object.keys(c.plan)) if (d < t) delete c.plan[d];
  if (c.start < t) c.start = t;
  c.on = true;
  addEvent(`${CAVE_NAME} activada`, 'up');
  processDays();
  ui.tab = 'missions'; ui.tool = null; render(); window.scrollTo(0, 0);
  toast(c.start > t ? `Empieza el ${dayMonth(c.start)}` : 'Entras en la cueva');
}
const caveRuns = d => !!S.cave?.on && d >= S.cave.start && d <= S.cave.end;
const inCave = d => caveRuns(d) || !!S.cave?.past.some(x => d >= x.start && d <= x.end);
/** Ese día la misión descansa: por tregua o porque la Semana Infernal ocupa su sitio. */
const restsOn = (h, d) => inTruce(d) || (!h.cave && inCave(d));
function restDays(a, b) { let n = 0; for (let d = a; d <= b; d = addDays(d, 1)) if (inTruce(d) || inCave(d)) n++; return n; }
const caveTasks = (d, r) => (S.cave?.plan[d] || []).filter(x => !r || x.r === r);
const caveTicked = (d, k) => !!S.cave.ticks[d]?.[k];
const caveFits = (h, d) => h.cave ? !caveRuns(d) || caveTasks(d, h.cave).length > 0 : !inCave(d);
/** Misión del reto r en la semana en curso (las de semanas anteriores se quedan archivadas). */
const caveHabit = r => S.habits.find(h => h.cave && (!r || h.cave === r) && h.archivedAt > S.cave.start);
const caveDayNo = d => diffDays(S.cave.start, d) + 1;
const caveDates = (c = S.cave) => Object.keys(c.plan).filter(d => d <= c.end).sort();
const caveDone = (d, r) => { const ts = caveTasks(d, r); return ts.length > 0 && ts.every(x => caveTicked(d, x.k)); };
const caveLive = d => Object.keys(CAVE_RETOS).filter(r => caveTasks(d, r).length);
const caveFull = d => caveLive(d).length > 0 && caveLive(d).every(r => caveDone(d, r));

/** Con la semana activada, crea los cinco retos como misiones al llegar su primer día (y otra vez si se empieza de cero durante la semana). */
function ensureCave() {
  const c = caveKit(), t = today();
  if (!c.on || c.closed || t < c.start || caveHabit()) return;
  const from = S.startDate > c.start ? S.startDate : c.start;
  if (from > c.end) return;
  for (const [r, x] of Object.entries(CAVE_RETOS)) S.habits.push({ id: `cave-${r}-${c.start}`, cave: r, name: x.full, attr: x.attr, diff: CAVE_DIFF, days: [], createdAt: from, archivedAt: addDays(c.end, 1) });
  delete c.full[t]; delete c.hits[t]; // contadores y jefes acaban de volver a cero
  if (inCave(t)) syncCave(t);
}
/** Pone cada reto como hecho o pendiente según sus tareas. */
function syncCave(d) {
  const c = S.cave;
  for (const r of Object.keys(CAVE_RETOS)) {
    const h = caveHabit(r), done = caveDone(d, r);
    if (h && d >= h.createdAt && !!dayLog(d).done[h.id] !== done) setHabitDone(h, done, d);
  }
  const full = caveFull(d);
  if (full && !c.full[d]) {
    c.full[d] = true; S.stats.caveDays++;
    const b = S.bosses.find(x => x.bookId === 'no-me-puedes-lastimar' && !x.defeatedAt);
    if (b && !c.hits[d]) { c.hits[d] = true; damageBoss(b, CAVE_HIT, `${CAVE_NAME}: día ${caveDayNo(d)} completo`); }
  } else if (!full && c.full[d]) { delete c.full[d]; S.stats.caveDays = Math.max(0, S.stats.caveDays - 1); }
}
function tickCave(k) {
  const d = today(), T = (S.cave.ticks[d] ||= {});
  if (T[k]) delete T[k]; else T[k] = 1;
  syncCave(d); save(); render();
}
/** Un reto marcado entero desde «¿Olvidaste algo ayer?»: sus tareas quedan marcadas también. */
function fillCave(id, d) {
  const h = S.habits.find(x => x.id === id);
  if (!h?.cave) return;
  const T = (S.cave.ticks[d] ||= {});
  for (const x of caveTasks(d, h.cave)) T[x.k] = 1;
  syncCave(d);
}
/** Cuando el último día ya está cerrado, resumen y vuelta a las misiones de siempre. */
function closeCave() {
  const c = S.cave;
  if (!c?.on || c.closed || today() <= c.end || !(S.lastProcessed >= c.end)) return;
  c.closed = true;
  const ds = caveDates(), full = ds.filter(caveFull).length;
  const retos = ds.reduce((n, d) => n + caveLive(d).filter(r => caveDone(d, r)).length, 0), total = ds.reduce((n, d) => n + caveLive(d).length, 0);
  if (!retos) return;
  addEvent(`${CAVE_NAME}: ${full} de ${ds.length} días completos`, 'up');
  systemModal('SALES DE LA CUEVA', `<div class="big">${full} / ${ds.length}</div><p>días completos, y ${retos} de ${total} retos.</p><p class="muted">${full === ds.length ? 'Ni un hueco. Ahora ya sabes de qué eres capaz.' : 'Lo que has aguantado ya es callo.'} Tus misiones de siempre están de vuelta.</p>`, 'gold');
}

/* ======================= Pantalla ======================= */
/** Lo que falta de libro, repartido entre los días que quedan hasta el 4. */
function caveHint(x, d) {
  if (x.k !== 'libro') return x.h;
  const n = diffDays(CAVE_START, d) + 1, bk = MENTOR_BOOKS.find(b => b.id === 'no-me-puedes-lastimar'), cur = currentBook();
  const closed = (S.books || []).some(b => b.finishedAt && isMentorBook(bk, b));
  if (n > 4 || closed) return x.h || (cur && !isMentorBook(bk, cur) ? `Sigues con «${cur.title}»` : closed ? 'Goggins cerrado. Sigue con el siguiente de tu lista' : '');
  if (!cur || !isMentorBook(bk, cur) || !cur.total) return x.h || 'Ciérralo entre el 2 y el 4';
  const left = Math.max(0, cur.total - cur.page), unit = v => isEbook(cur) ? `${v} %` : `${v} páginas`;
  return x.h || (n === 4 ? `Te queda un último tirón: ${unit(left)}` : d === today() ? `Te queda ${unit(left)}. Hoy, unas ${unit(Math.ceil(left / (5 - n)))} para cerrarlo el 4`.replace('unas', isEbook(cur) ? 'un' : 'unas') : 'Para cerrarlo entre el 2 y el 4');
}
const caveColor = r => r ? ATTR_COLOR[CAVE_RETOS[r].attr] : 'var(--line)';
const nowHM = () => new Date().toTimeString().slice(0, 5);
/** La tarea que toca a esta hora. */
const caveNow = d => caveTasks(d).filter(x => x.t <= nowHM()).at(-1)?.k;
const caveStrip = (sel, act) => `<div class="cave-strip">${caveDates().map((d, i) => `<button class="${d === sel ? 'on' : ''} ${caveFull(d) ? 'full' : d < today() ? 'miss' : ''}" data-cv="${act}" data-d="${d}" aria-label="Día ${i + 1}, ${fmtDate(d)}${caveFull(d) ? ', completo' : ''}"><small>${WEEKDAYS[parseDate(d).getDay()]}</small><b>${parseDate(d).getDate()}</b></button>`).join('')}</div>`;
const caveChips = d => `<div class="cave-retos">${caveLive(d).map(r => { const ts = caveTasks(d, r), n = ts.filter(x => caveTicked(d, x.k)).length; return `<span class="${n === ts.length ? 'full' : ''}" style="--pc:${caveColor(r)}"><b>${n === ts.length ? '✓' : `${n}/${ts.length}`}</b>${CAVE_RETOS[r].name}</span>`; }).join('')}</div>`;

/** Misiones, durante la semana: el plan de hoy en lugar de las misiones diarias. */
function cavePanel(d) {
  const now = caveNow(d);
  const rows = caveTasks(d).map(x => {
    const on = caveTicked(d, x.k), hint = caveHint(x, d);
    const body = `<span class="cave-t">${esc(x.t)}</span><span class="grow"><span class="m-name">${esc(x.name)}</span>${hint ? `<span class="m-meta">${esc(hint)}</span>` : ''}</span>`;
    const go = x.go && !on ? `<button class="cave-go" data-act="tool-go" data-t="${x.go}" aria-label="Abrir ${esc(TOOLS.find(t => t.k === x.go)?.name || '')}">›</button>` : '';
    return `<div class="cave-row ${on ? 'done' : ''} ${x.k === now ? 'now' : ''}" style="--pc:${caveColor(x.r)}">${x.r
      ? `<button class="cave-tick" data-cv="tick" data-k="${x.k}" aria-pressed="${on}"><span class="check">✓</span>${body}</button>`
      : `<div class="cave-tick still">${body}</div>`}${go}</div>`;
  }).join('');
  const done = caveLive(d).filter(r => caveDone(d, r)).length;
  return `<div class="panel cave"><div class="row between"><p class="sys-title">${CAVE_NAME}</p><span class="muted small">${inTruce(d) ? 'en tregua' : `día ${caveDayNo(d)} de ${caveDates().length}`}</span></div>
    ${caveStrip(d, 'plan')}
    <div class="row between cave-sum"><b>${done} de ${caveLive(d).length} retos hoy</b><span class="xp-chip">+${DIFFS[CAVE_DIFF].xp} cada uno</span></div>
    ${caveChips(d)}${rows}
    <p class="muted small" style="margin:10px 0 0">${S.settings.hardMode ? 'Modo Duro: cada reto sin cerrar te restará XP mañana. ' : ''}Tus misiones de siempre y las sorpresa descansan hasta el final de la semana.</p>
    <button class="btn ghost block" style="margin-top:12px" data-cv="plan" data-d="${d}">Ver y cambiar el plan</button></div>`;
}
/** Aviso en Misiones: activarla cuando ya se puede (solo la de enero) o cuenta atrás si está activada para más adelante. */
function caveBanner() {
  const c = caveKit();
  if (c.closed) return '';
  const left = diffDays(today(), c.start);
  const [small, text] = c.on ? [left === 1 ? 'Empieza mañana' : `Empieza en ${left} días`, CAVE_NAME] : c.jan && caveReady() ? ['Guardada en Kit', `Activa la ${CAVE_NAME}`] : [];
  return text ? `<button class="goal-banner cave-banner" data-act="tool-go" data-t="cave"><span>▲</span><span class="grow"><small>${small}</small><b>${text}</b></span><span>›</span></button>` : '';
}
/** Kit › Semana Infernal. */
function caveSection() {
  const c = caveKit(), ds = caveDates(), t = today(), live = c.on && !c.closed;
  const rules = Object.values(CAVE_RETOS).map(r => `<p class="cave-rule" style="--pc:${ATTR_COLOR[r.attr]}"><b>${r.name}</b>${r.rule}</p>`).join('');
  const see = '<button class="btn ghost block" style="margin-top:10px" data-cv="plan">Ver y cambiar el plan</button>';
  const body = c.closed ? `<p>Terminada: <b>${ds.filter(caveFull).length} de ${ds.length} días completos</b>.</p>${caveStrip('', 'plan')}<button class="btn block" data-cv="again">Preparar otra</button>`
    : live ? `<p>${t < c.start ? `Activada. Empieza el ${dayMonth(c.start)}.` : `En marcha hasta el ${dayMonth(c.end)}. La tienes en Misiones.`}</p>${caveStrip('', 'plan')}${see}<button class="btn ghost block" style="margin-top:10px" data-cv="off">Quitarla</button>`
    : `<p>${c.jan ? `Preparada del 1 al 7 de enero.${caveReady() ? '' : ' El 1 de enero, después de empezar de cero, el botón para activarla estará aquí y en Misiones.'}` : 'Elige qué día empieza y repasa el plan.'}</p>
      ${c.jan ? '' : `<label class="f" for="cv-start">Primer día</label><input class="input" id="cv-start" type="date" min="${t}" value="${c.start}" style="margin-bottom:12px">`}
      ${caveStrip('', 'plan')}${caveReady() ? '<button class="btn block" style="margin-top:12px" data-cv="activate">▲ Activar</button>' : ''}${see}`;
  return `<div class="panel cave"><p class="sys-title">Siete días a tope</p>
    <p class="muted" style="margin-top:0">Comer, dormir, entrenar, estudiar y trabajar. Mientras dura, un plan por horas ocupa el sitio de tus misiones y no salen misiones sorpresa.</p>${body}</div>
    <div class="panel"><p class="sys-title">Los cinco retos</p>${rules}</div>`;
}
/** El plan de un día, con las reglas de los retos. Los días pasados solo se consultan. */
function caveModal(d) {
  const c = caveKit();
  d ||= caveRuns(today()) ? today() : c.start;
  ui.caveDay = d;
  const edit = d >= today() && !c.closed;
  const rows = caveTasks(d).map(x => {
    const body = `<span class="cave-t">${esc(x.t)}</span><span class="grow"><b>${esc(x.name)}</b>${x.r ? `<small>${CAVE_RETOS[x.r].name}</small>` : ''}</span>`;
    return edit ? `<button class="cave-edit" style="--pc:${caveColor(x.r)}" data-cv="edit" data-k="${x.k}">${body}<span class="muted" aria-hidden="true">✎</span></button>`
      : `<div class="cave-edit" style="--pc:${caveColor(x.r)}">${body}<span>${x.r ? caveTicked(d, x.k) ? '✓' : '✗' : ''}</span></div>`;
  }).join('');
  openModal(`<div class="panel cave keep-open"><div class="row between"><p class="sys-title">${CAVE_NAME}</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    ${caveStrip(d, 'plan')}
    <div class="book-title" style="margin:12px 0 4px">Día ${caveDayNo(d)} · ${parseDate(d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
    ${edit ? '<p class="muted small" style="margin:0 0 6px">Toca una tarea para cambiarla.</p>' : ''}
    ${rows || '<p class="muted">Sin tareas.</p>'}
    ${edit ? '<button class="btn ghost block" style="margin-top:12px" data-cv="edit" data-k="">＋ Añadir tarea</button>' : ''}
    <details class="path-more"><summary>Los cinco retos</summary>${Object.values(CAVE_RETOS).map(r => `<p class="cave-rule" style="--pc:${ATTR_COLOR[r.attr]}"><b>${r.name}</b>${r.rule}</p>`).join('')}
      <p class="muted small">Un reto se completa al marcar todas sus tareas del día. Cada día completo quita ${CAVE_HIT} de vida a El Cuarenta. Las líneas sin casilla son solo horario.</p></details>
    ${c.on && !c.closed ? `<button class="link-btn" data-cv="off">Quitar la ${CAVE_NAME}</button>` : ''}</div>`);
}
function caveTaskModal(k) {
  const d = ui.caveDay, x = caveTasks(d).find(y => y.k === k) || { k: '', t: '', name: '', r: 'palabra' };
  const others = k && caveDates().filter(y => y !== d && y >= today() && caveTasks(y).some(z => z.k === k)).length;
  openModal(`<div class="panel cave keep-open"><p class="sys-title">${k ? 'Cambiar' : 'Nueva'} tarea</p>
    <label class="f" for="cv-name">Tarea</label><input class="input" id="cv-name" maxlength="90" value="${esc(x.name)}">
    <label class="f" for="cv-time">Hora (opcional)</label><input class="input" id="cv-time" type="time" value="${x.t}">
    <label class="f">Reto al que suma</label><div class="chips" id="cv-r">${[...Object.entries(CAVE_RETOS).map(([v, r]) => [v, r.name]), ['', 'Solo horario']].map(([v, n]) => `<button class="chip ${x.r === v ? 'on' : ''}" data-cv="reto" data-v="${v}">${n}</button>`).join('')}</div>
    ${others ? `<label class="row cave-all"><input type="checkbox" id="cv-all"><span>Cambiarla también en los otros ${others} días</span></label>` : ''}
    <div class="row modal-foot">${k ? `<button class="btn red" data-cv="del" data-k="${k}" aria-label="Quitar tarea">🗑\uFE0E</button>` : ''}<span class="grow"></span>
      <button class="btn ghost" data-cv="plan" data-d="${d}">Volver</button><button class="btn" data-cv="save" data-k="${k}">Guardar</button></div></div>`);
}
/** Días a los que se aplica un cambio: el abierto o, si se pide, todos los que quedan con esa tarea. */
const caveScope = k => document.getElementById('cv-all')?.checked ? caveDates().filter(d => d >= today() && caveTasks(d).some(x => x.k === k)) : [ui.caveDay];
function saveCaveTask(k) {
  const name = document.getElementById('cv-name').value.trim(), t = document.getElementById('cv-time').value, r = document.querySelector('#cv-r .chip.on')?.dataset.v || '';
  if (!name) { toast('Escribe la tarea', true); return; }
  for (const d of k ? caveScope(k) : [ui.caveDay]) {
    const list = S.cave.plan[d], old = list.find(x => x.k === k);
    // El texto solo se copia a otros días si se ha cambiado: el libro, por ejemplo, no dice lo mismo cada día.
    if (old) Object.assign(old, { t, r }, name !== ui.caveName ? { name } : {}); else list.push({ k: uid(), t, name, r, h: '', go: '' });
    list.sort((a, b) => a.t.localeCompare(b.t));
  }
  afterCaveEdit('Plan guardado');
}
function afterCaveEdit(msg) {
  if (caveRuns(today())) syncCave(today());
  save(); render(); caveModal(ui.caveDay); toast(msg);
}
/** Quitarla: el primer día vuelve al Kit como estaba; a mitad, los días hechos se quedan y hoy vuelven las misiones de siempre. */
function dropCave() {
  const c = S.cave, t = today();
  const mine = S.habits.filter(h => h.cave && h.archivedAt > c.start);
  for (const h of mine) if (S.log[t]?.done?.[h.id]) setHabitDone(h, false, t);
  if (c.full[t]) { delete c.full[t]; S.stats.caveDays = Math.max(0, S.stats.caveDays - 1); }
  if (t <= c.start) { c.on = false; c.ticks = {}; S.habits = S.habits.filter(h => !mine.includes(h)); }
  else { c.end = addDays(t, -1); c.closed = true; for (const h of mine) h.archivedAt = t; }
  processDays(); render(); toast('Quitada. Sigue guardada en Kit');
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-cv]');
  if (!el || el.disabled) return;
  const { k, d } = el.dataset;
  switch (el.dataset.cv) {
    case 'plan': caveModal(d); break;
    case 'tick': if (caveRuns(today())) tickCave(k); break;
    case 'edit': ui.caveName = caveTasks(ui.caveDay).find(x => x.k === k)?.name; caveTaskModal(k); break;
    case 'reto': el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); break;
    case 'save': saveCaveTask(k); break;
    case 'del': for (const y of caveScope(k)) S.cave.plan[y] = S.cave.plan[y].filter(x => x.k !== k); afterCaveEdit('Tarea quitada'); break;
    case 'activate': activateCave(); break;
    case 'again': S.cave = nextCave(S.cave); save(); render(); window.scrollTo(0, 0); break;
    case 'off': closeModal(); confirmModal(`Quitar la ${CAVE_NAME}`, 'Vuelven tus misiones de siempre. Lo que ya hayas completado en días anteriores se queda. Podrás volver a activarla desde Kit.', dropCave, 'Quitar'); break;
  }
});
document.addEventListener('change', e => {
  if (e.target.id !== 'cv-start' || !e.target.value) return;
  moveCave(e.target.value < today() ? today() : e.target.value); save(); render();
});

/* Ascenso · Días difíciles: tregua, versión mínima, momento del día y rescate de la racha.
 * Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

/* ======================= Tregua ======================= */
// S.truces: [{ id, from, to, why }]. to = null mientras dura «hasta que vuelva». Los días de tregua no exigen nada:
// no rompen ni suman racha, no hay castigos y no avanzan los 66 días.
const TRUCE_WHY = { sick: 'Enfermedad', travel: 'Viaje', other: 'Otro motivo' };
const TRUCE_DAYS = [[1, 'Un día'], [2, '2 días'], [3, '3 días'], [5, '5 días'], [7, 'Una semana'], [0, 'Hasta que vuelva']];
const AWAY_DAYS = 2; // días seguidos sin nada marcado para preguntar qué pasó antes de aplicar castigos

const truceOn = d => S.truces.find(x => d >= x.from && (!x.to || d <= x.to));
const inTruce = d => !!truceOn(d);
/** Días de tregua entre a y b, los dos incluidos. */
function truceDays(a, b) {
  if (!S.truces.length) return 0;
  let n = 0;
  for (let d = a; d <= b; d = addDays(d, 1)) if (inTruce(d)) n++;
  return n;
}
/** Día del programa que corresponde a una fecha, sin contar las treguas. */
const programDayOf = d => Math.max(1, diffDays(S.startDate, d) + 1 - truceDays(S.startDate, d));
/** Fechas de los 66 días del programa: las de tregua no ocupan casilla. */
function programDates() {
  const out = [];
  for (let d = S.startDate, i = 0; out.length < PROGRAM_DAYS && i < 2000; d = addDays(d, 1), i++) if (d > today() || !inTruce(d)) out.push(d);
  return out;
}
const truceEnd = x => x.to ? (x.to === today() ? 'hasta hoy, incluido' : `hasta el ${fmtDate(x.to)}`) : 'hasta que vuelvas';

/** Ha habido varios días sin abrir la app: antes de castigar, se pregunta. */
function awayPending() {
  if (!S.startDate || !S.lastProcessed || S.awayNo === today()) return null;
  const from = addDays(S.lastProcessed, 1), to = addDays(today(), -1);
  if (from < S.startDate || diffDays(from, to) + 1 < AWAY_DAYS) return null;
  let need = false;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (Object.keys(S.log[d]?.done || {}).length || inTruce(d)) return null;
    if (requiredHabits(d).length) need = true;
  }
  return need ? { from, to, n: diffDays(from, to) + 1 } : null;
}
function awayPanel() {
  const a = awayPending();
  if (!a) return '';
  return `<div class="panel truce"><p class="sys-title">Has estado ${a.n} días fuera</p>
    <p style="margin-top:0">¿Estabas enfermo o de viaje? Entonces fue una tregua y no pierdes nada.</p>
    <button class="btn block" data-dd="away-yes">Sí, fue una tregua</button>
    <button class="btn ghost block sm" style="margin-top:8px" data-dd="away-no">No, que cuenten como fallados</button></div>`;
}
function truceForm() {
  const f = ui.truce ||= { why: 'sick', days: 1, from: today() };
  const y = addDays(today(), -1), min = y >= S.startDate && S.lastProcessed < y ? y : today();
  const strict = S.paths.active.filter(a => PATHS[a.id].fixedRule);
  const next = S.truces.filter(x => x.from > today());
  openModal(`<div class="panel truce keep-open"><div class="row between"><p class="sys-title">Pedir tregua</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <p class="muted" style="margin-top:0">Para cuando de verdad no puedes. Se congelan la racha, los castigos, la misión sorpresa y los 66 días. Lo que hagas igualmente suma XP.</p>
    <label class="f">Motivo</label><div class="chips">${Object.entries(TRUCE_WHY).map(([k, n]) => `<button class="chip ${f.why === k ? 'on' : ''}" data-dd="tr-why" data-v="${k}">${n}</button>`).join('')}</div>
    <label class="f" for="tr-from">Empieza</label><input class="input" id="tr-from" type="date" min="${min}" value="${f.from < min ? min : f.from}">
    <label class="f">Dura</label><div class="chips">${TRUCE_DAYS.map(([k, n]) => `<button class="chip ${f.days === k ? 'on' : ''}" data-dd="tr-days" data-v="${k}">${n}</button>`).join('')}</div>
    ${strict.length ? `<p class="small" style="color:var(--bad)">${strict.map(a => esc(a.name)).join(', ')} no entra en la tregua: si faltas un día, vuelve a cero, como pediste.</p>` : ''}
    <button class="btn block" style="margin-top:14px" data-dd="tr-start">Empezar tregua</button>
    ${next.length ? `<label class="f">Previstas</label>${next.map(x => `<div class="h-item"><span class="grow">${TRUCE_WHY[x.why]} · desde el ${fmtDate(x.from)}, ${truceEnd(x)}</span><button class="btn sm ghost" data-dd="tr-cancel" data-id="${x.id}" aria-label="Quitar">✕</button></div>`).join('')}` : ''}</div>`);
}
function startTruce(from, days, why) {
  S.truces.push({ id: uid(), from, to: days ? addDays(from, days - 1) : null, why });
  if (inTruce(today())) { const L = S.log[today()]; if (L?.penalty && !L.penalty.done) delete L.penalty; }
  addEvent(from > today() ? `Tregua prevista para el ${fmtDate(from)}` : `Tregua: ${TRUCE_WHY[why].toLowerCase()}`);
}
/** Termina la tregua en curso. last = último día que cuenta como tregua. */
function endTruce(last) {
  for (const x of S.truces) if (today() >= x.from && (!x.to || x.to >= today())) x.to = last;
  S.truces = S.truces.filter(x => !x.to || x.to >= x.from);
  processDays(); render();
}
function trucePanel() {
  const x = truceOn(today());
  if (!x) return '';
  const n = diffDays(x.from, today()) + 1;
  return `<div class="panel truce"><div class="row between"><p class="sys-title">Tregua</p><span class="muted small">día ${n}</span></div>
    <div class="book-title">${x.why === 'sick' ? 'Recupérate' : x.why === 'travel' ? 'Buen viaje' : 'Tómate tu tiempo'}</div>
    <p class="muted" style="margin:4px 0 12px">En tregua ${truceEnd(x)}. Tu racha de ${S.streak} ${S.streak === 1 ? 'día' : 'días'} te espera.</p>
    <div class="row"><button class="btn grow" data-dd="tr-back">He vuelto</button>${x.to === today() ? `<button class="btn ghost grow" data-dd="tr-more">Un día más</button>` : `<button class="btn ghost grow" data-dd="tr-last">Vuelvo mañana</button>`}</div></div>`;
}

/* ======================= Versión mínima ======================= */
// h.min = qué vale como mínimo en un día malo. S.log[día].min[id] = true si se hizo así.
/** Lo que da una misión: entera, o la mitad en su versión mínima. */
function habitGain(h, mini) {
  const d = DIFFS[h.diff];
  return mini ? { xp: Math.ceil(d.xp / 2), pts: 1, coins: 1 } : { xp: d.xp, pts: d.pts, coins: +h.diff };
}
const isMin = (h, d = today()) => !!S.log[d]?.min?.[h.id];
function doMin(id, t = today()) {
  const h = S.habits.find(x => x.id === id);
  if (!h?.min || dayLog(t).done[id]) return;
  setHabitDone(h, true, t, true);
}
/** Ya estaba hecha en mínimo y al final se hizo entera. */
function upgradeMin(id) {
  const h = S.habits.find(x => x.id === id);
  if (!h || !isMin(h)) return;
  if (h.target) (dayLog(today()).prog ||= {})[id] = Math.max(h.target, dayLog(today()).prog[id] || 0);
  setHabitDone(h, true);
  save(); render();
}
const minHint = h => h.target ? `${Math.max(1, Math.round(h.target / 5))} ${h.unit}` : 'solo 5 minutos';

/* ======================= Cuándo y dónde ======================= */
const SLOTS = { am: { name: 'Mañana', icon: '☀\uFE0E' }, pm: { name: 'Tarde', icon: '◐' }, night: { name: 'Noche', icon: '☾' } };
const slotAt = h => h >= 4 && h < 13 ? 'am' : h >= 13 && h < 20 ? 'pm' : 'night';
const slotNow = () => slotAt(new Date().getHours());
/** Reparte las misiones por momento del día. Si ninguna lo tiene puesto, la lista sale como siempre. */
function bySlot(list, card) {
  if (!list.some(h => h.slot)) return list.map(card).join('');
  return [...Object.keys(SLOTS), ''].map(k => {
    const hs = list.filter(h => (h.slot || '') === k);
    if (!hs.length) return '';
    return `<div class="slot-h ${k === slotNow() ? 'now' : ''}"><span>${k ? `${SLOTS[k].icon} ${SLOTS[k].name}` : 'En cualquier momento'}</span>${k === slotNow() ? '<b>ahora</b>' : ''}</div>${hs.map(card).join('')}`;
  }).join('');
}
const slotChips = (sel, attrs) => ['', ...Object.keys(SLOTS)].map(k => `<button class="chip ${(sel || '') === k ? 'on' : ''}" data-v="${k}" ${attrs}>${k ? `${SLOTS[k].icon} ${SLOTS[k].name}` : 'Da igual'}</button>`).join('');

/** Una sola pantalla para dejar todas las misiones con plan B, momento y lugar. */
const liveHabits = () => S.habits.filter(h => !h.archivedAt);
const planReady = () => liveHabits().filter(h => h.min && h.slot).length;
function planModal() {
  const hs = liveHabits();
  openModal(`<div class="panel keep-open"><div class="row between"><p class="sys-title">Prepara tus misiones</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <p class="muted" style="margin-top:0">Decide ahora <b>cuándo</b> harás cada una y qué vale como <b>mínimo</b> en un día malo. El mínimo da la mitad de XP y salva la racha.</p>
    ${hs.map(h => `<div class="plan" data-id="${h.id}"><div class="m-name">${esc(h.name)}</div>
      <label class="f" for="pl-min-${h.id}">En un día malo, me vale con</label><input class="input" id="pl-min-${h.id}" maxlength="80" value="${esc(h.min || '')}" placeholder="Ej: ${esc(minHint(h))}">
      <label class="f">Momento</label><div class="chips">${slotChips(h.slot, 'data-dd="pl-slot"')}</div>
      <label class="f" for="pl-cue-${h.id}">Justo después de… y dónde</label><input class="input" id="pl-cue-${h.id}" maxlength="80" value="${esc(h.cue || '')}" placeholder="Ej: después del café, en el sofá"></div>`).join('') || '<p class="muted">Primero crea alguna misión.</p>'}
    <button class="btn block" style="margin-top:14px" data-dd="pl-save">Guardar</button></div>`);
}
function savePlan() {
  document.querySelectorAll('.plan').forEach(el => {
    const h = S.habits.find(x => x.id === el.dataset.id);
    if (!h) return;
    h.min = document.getElementById(`pl-min-${h.id}`).value.trim();
    h.cue = document.getElementById(`pl-cue-${h.id}`).value.trim();
    h.slot = el.querySelector('.chip.on')?.dataset.v || '';
  });
  save(); closeModal(); render(); toast('Misiones preparadas');
}

/* ======================= Rescate de la racha ======================= */
// S.rescue = { n, date, offered, k, doneOn }. Hay 3 días para rescatarla y solo una vez cada 30.
const RESCUE_MIN = 3, RESCUE_WINDOW = 3, RESCUE_EVERY = 30;
const RESCUE_TASKS = [
  'Camina 60 minutos sin música ni móvil',
  'Pasa el día entero sin redes sociales',
  'Termina hoy la tarea que más tiempo llevas aplazando',
  'Escribe dos páginas: qué rompió la racha y qué cambias desde hoy',
  'Ordena a fondo una habitación entera',
  'Date una ducha fría de 3 minutos',
];
function offerRescue(n, date) {
  if (n < RESCUE_MIN || (S.rescuedAt && diffDays(S.rescuedAt, today()) < RESCUE_EVERY)) return;
  S.rescue = { n, date, offered: today(), k: Math.floor(Math.random() * RESCUE_TASKS.length), doneOn: null };
}
/** Días que quedan para rescatarla, sin contar los de tregua. */
const rescueLeft = () => S.rescue ? RESCUE_WINDOW - (diffDays(S.rescue.offered, today()) - truceDays(S.rescue.offered, addDays(today(), -1))) : 0;
/** Día entero: todas las misiones sin mínimas y, si había castigo, cumplido. */
const fullDay = d => !(S.log[d]?.penalty && !S.log[d].penalty.done) && requiredHabits(d).every(h => S.log[d]?.done?.[h.id] && !isMin(h, d));
function rescuePanel() {
  const r = S.rescue, left = rescueLeft();
  if (!r || left <= 0 || inTruce(today())) return '';
  const task = r.doneOn === today(), all = fullDay(today());
  return `<div class="panel rescue"><div class="row between"><p class="sys-title">Rescatar la racha</p><span class="muted small">${left === 1 ? 'último día' : `quedan ${left} días`}</span></div>
    <div class="book-title">🔥 ${r.n} días en juego</div>
    <p class="muted" style="margin:4px 0 10px">Se rompió el ${fmtDate(r.date)}. Haz las dos cosas en un mismo día y vuelve entera.</p>
    <div class="mission ${task ? 'done' : ''}" data-dd="rs-task"><div class="check">✓</div><div class="grow"><div class="m-name">${esc(RESCUE_TASKS[r.k])}</div></div></div>
    <div class="mission still ${all ? 'done' : ''}"><div class="check">✓</div><div class="grow"><div class="m-name">Todas las misiones de hoy, enteras${S.log[today()]?.penalty ? ', y el castigo' : ''}</div><div class="m-meta">Las versiones mínimas aquí no valen</div></div></div>
    <div class="row between" style="margin-top:8px">${task ? '<span></span>' : '<button class="btn sm ghost" data-dd="rs-other">↻ Otra prueba</button>'}<button class="btn sm ghost" data-dd="rs-drop">Dejarla ir</button></div></div>`;
}
function tryRescue() {
  const r = S.rescue;
  if (!r || rescueLeft() <= 0 || r.doneOn !== today() || !fullDay(today())) return;
  S.streak += r.n;
  S.bestStreak = Math.max(S.bestStreak, S.streak);
  S.rescue = null; S.rescuedAt = today(); S.stats.rescues++;
  addEvent(`Racha de ${r.n} días rescatada`, 'up');
  systemModal('RACHA RESCATADA', `<div class="big">🔥 ${S.streak}</div><p>Caíste, y has vuelto el doble de fuerte.</p><p class="muted small">Podrás rescatar otra dentro de ${RESCUE_EVERY} días.</p>`, 'gold');
}

/* ======================= Accesos rápidos en Misiones ======================= */
function quickRow() {
  return `<div class="quick"><button data-dd="go" data-t="impulse"><span>◉</span>Impulso</button><button data-dd="go" data-t="loot"><span>⛁</span>Botín <b>${S.loot.coins}</b></button>${inTruce(today()) ? '' : '<button data-dd="truce"><span>⚑</span>Tregua</button>'}</div>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-dd]');
  if (!el || el.disabled) return;
  const id = el.dataset.id, v = el.dataset.v, t = today();
  const keepFrom = () => { ui.truce.from = document.getElementById('tr-from').value || t; };
  switch (el.dataset.dd) {
    case 'go': ui.tab = 'focus'; ui.tool = el.dataset.t; render(); window.scrollTo(0, 0); break;
    case 'truce': ui.truce = null; truceForm(); break;
    case 'tr-why': keepFrom(); ui.truce.why = v; truceForm(); break;
    case 'tr-days': keepFrom(); ui.truce.days = +v; truceForm(); break;
    case 'tr-start': {
      keepFrom();
      const inp = document.getElementById('tr-from'), from = ui.truce.from < inp.min ? inp.min : ui.truce.from;
      startTruce(from, ui.truce.days, ui.truce.why);
      ui.truce = null; closeModal(); processDays(); render(); window.scrollTo(0, 0);
      toast(from > t ? 'Tregua preparada' : 'Tregua en marcha');
      break;
    }
    case 'tr-cancel': S.truces = S.truces.filter(x => x.id !== id); save(); render(); truceForm(); break;
    case 'tr-back': endTruce(addDays(t, -1)); toast('Bienvenido de vuelta'); break;
    case 'tr-last': endTruce(t); break;
    case 'tr-more': { const x = truceOn(t); x.to = addDays(t, 1); save(); render(); break; }
    case 'away-yes': { const a = awayPending(); if (a) startTruce(a.from, a.n, 'other'); processDays(); render(); toast('Todo sigue donde lo dejaste'); break; }
    case 'away-no': S.awayNo = t; processDays(); render(); break;
    case 'min': markHabit(id, () => { doMin(id); save(); render(); }); break;
    case 'min-up': upgradeMin(id); break;
    case 'yd-min': { const p = yesterdayPending(); if (p) doMin(id, p.y); afterYesterdayMark(); break; }
    case 'plan': planModal(); break;
    case 'pl-slot': el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); break;
    case 'pl-save': savePlan(); break;
    case 'rs-task': S.rescue.doneOn = S.rescue.doneOn === t ? null : t; tryRescue(); save(); render(); break;
    case 'rs-other': S.rescue.k = (S.rescue.k + 1) % RESCUE_TASKS.length; save(); render(); break;
    case 'rs-drop': confirmModal('Dejar ir la racha', 'Empiezas a contar de nuevo. Tu mejor racha se conserva.', () => { S.rescue = null; save(); render(); }, 'Dejarla ir'); break;
  }
});

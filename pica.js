/* Ascenso · Flexiones pica: el sendero que sube una repetición cada día del año (1 de enero = 1, 2 de febrero = 33).
 * Es un sendero largo más (senderos.js); aquí va lo que tiene de distinto: el número del día, las series y el récord.
 * Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

const CLIMB_TASK = 'flexiones pica', CLIMB_ONE = 'flexión pica';
const isClimb = a => !!PATHS[a.id].climb;
/** Repeticiones que tocan un día. Depende solo de la fecha: fallar no lo cambia. */
const climbTarget = (a, d) => Math.max(0, diffDays(a.start, d) + 1);
const climbReps = (a, d) => (a.reps[d] || []).reduce((x, y) => x + y, 0);
const climbTotal = a => Object.keys(a.reps).reduce((x, d) => x + climbReps(a, d), 0);
/** Récord: el día más alto completado. */
const climbRecord = a => Object.keys(a.marks).filter(d => a.marks[d]).reduce((x, d) => Math.max(x, climbTarget(a, d)), 0);
const climbText = (a, n) => `${n} ${n === 1 && a.task === CLIMB_TASK ? CLIMB_ONE : a.task}`;
const dayMonth = d => parseDate(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
/** 1 de enero de este año; en diciembre, el del que viene. */
function climbStart() { const n = new Date(); return `${n.getFullYear() + (n.getMonth() === 11 ? 1 : 0)}-01-01`; }

/** Deja el reto programado para el día 1 previsto, una sola vez y solo a quien ya usaba la app antes de ese día. */
function seedClimb(st) {
  const p = st.paths;
  if (p.climbSet || !st.startDate || st.startDate >= START_PLAN) return;
  p.climbSet = true;
  if (!p.active.some(isClimb)) p.active.push(newLong('pica', { start: START_PLAN }));
}

/* ======================= Marcar ======================= */
/** Cambia las series de un día y lo da por hecho si llegan al número. */
function setReps(a, d, list) {
  if (d < a.start || d > today()) return;
  if (list.length) a.reps[d] = list; else delete a.reps[d];
  const done = climbReps(a, d) >= climbTarget(a, d) || undefined;
  if (done !== a.marks[d]) setMark(a, d, done); else { save(); render(); }
}
function climbMark(a, d, v) {
  if (v) { const left = climbTarget(a, d) - climbReps(a, d); setReps(a, d, [...(a.reps[d] || []), ...(left > 0 ? [left] : [])]); }
  else if (v === false) setMark(a, d, false);
  else setReps(a, d, []);
}
/** Tamaño propuesto de la serie: el último usado, sin pasarse de lo que queda. */
const serieSize = (a, left) => Math.min(left, Math.max(1, ui.serie || a.reps[today()]?.at(-1) || 10));

/* ======================= Pantalla ======================= */
function climbToday(a) {
  const t = today(), k = `data-k="${a.key}"`;
  if (t < a.start) {
    const n = diffDays(t, a.start);
    return `<p class="muted" style="margin:0">Empieza ${n === 1 ? 'mañana' : `en ${n} días`}, el ${dayMonth(a.start)}, con ${esc(climbText(a, 1))}.</p>`;
  }
  const goal = climbTarget(a, t), got = climbReps(a, t), left = goal - got, done = a.marks[t] === true, sets = a.reps[t] || [];
  const all = `<button class="mission path-mission ${done ? 'done' : ''}" aria-pressed="${done}" data-sd="mark" ${k} data-d="${t}" data-v="${done ? '' : '1'}"><span class="check">✓</span><span class="grow"><span class="m-name">${esc(climbText(a, goal))}</span>
      <span class="m-meta">${done ? 'Hecho. Toca otra vez para desmarcar' : got ? `Llevas ${got}. Toca si ya están las ${goal}` : goal === 1 ? 'Toca para marcarla' : 'Toca cuando estén todas, o suma series'}</span></span><span class="xp-chip">+${LONG_DAY_XP}</span></button>`;
  if (done || goal === 1) return all;
  const n = serieSize(a, left);
  return `${all}${got ? `<div class="mini-bar climb-bar" aria-hidden="true"><i style="width:${got / goal * 100}%"></i></div>` : ''}
    <div class="climb-set"><button class="btn ghost" data-pk="size" ${k} data-n="-1" aria-label="Una menos" ${n <= 1 ? 'disabled' : ''}>−</button><button class="btn" data-pk="add" ${k}>Sumar serie de ${n}</button><button class="btn ghost" data-pk="size" ${k} data-n="1" aria-label="Una más" ${n >= left ? 'disabled' : ''}>+</button></div>
    ${sets.length ? `<div class="row between climb-sets"><span class="muted small">Series: ${sets.join(' · ')}. Quedan ${left}</span><button class="link-btn" data-pk="undo" ${k}>Quitar última</button></div>` : ''}`;
}
const climbStats = a => `<div class="climb-stats"><span><b>${climbRecord(a)}</b>récord en un día</span><span><b>${climbTotal(a).toLocaleString('es-ES')}</b>en total</span><span><b>${longCount(a)}</b>${longCount(a) === 1 ? 'día hecho' : 'días hechos'}</span></div>`;

function climbForm(key) {
  const a = key ? findLong(key) : newLong('pica', { start: climbStart() }), def = PATHS.pica;
  const fresh = !Object.keys(a.marks).length && !Object.keys(a.reps).length; // con días marcados, cambiar el inicio los descuadraría
  pathModal(a, key ? 'Personalizar' : 'Empezar', `${key ? '' : `${pathHead(def)}${howList(def.how)}`}
    ${fText('pf-name', 'Nombre', a.name)}
    ${fText('pf-task', 'Ejercicio', a.task, def.hint)}
    ${fresh ? `<label class="f" for="pf-start">Día en que haces 1</label><input class="input" id="pf-start" type="date" value="${a.start}">` : ''}
    <p class="path-rule">Cada día, una más. Si fallas uno, el número sigue subiendo y conservas lo hecho.</p>
    <details class="path-more"><summary>Más opciones</summary>${fLook(a)}</details>
    <button class="btn block" style="margin-top:16px" data-pk="save" data-k="${key || ''}">${key ? 'Guardar cambios' : 'Dejarlo preparado'}</button>
    ${key ? `<button class="btn ghost block" style="margin-top:10px" data-pk="end" data-k="${key}">${climbRecord(a) ? 'Hasta aquí he llegado' : 'Quitar este reto'}</button>` : ''}`, true);
}
function saveClimb(key) {
  const task = vText('pf-task'), start = document.getElementById('pf-start');
  if (!task) { toast('Escribe el ejercicio', true); document.getElementById('pf-task').focus(); return; }
  if (start && !start.value) { toast('Elige el día en que empiezas', true); start.focus(); return; }
  const data = { name: vText('pf-name') || task, task, attr: vChip('pf-attr'), icon: vChip('pf-icon'), ...(start ? { start: start.value } : {}) };
  const a = key && findLong(key);
  if (a) Object.assign(a, data);
  else { paths().active.push(newLong('pica', data)); addEvent(`Sendero empezado: ${data.name}`); }
  closeModal(); save(); render(); if (!key) window.scrollTo(0, 0);
  toast(key ? 'Cambios guardados' : `${data.name}: preparado`);
}
/** Terminar cuando uno decide: queda apuntado hasta dónde llegó. */
function endClimb(a) {
  const top = climbRecord(a), text = `llegaste a ${climbText(a, top)} en un día, ${climbTotal(a).toLocaleString('es-ES')} en total`;
  closeModal();
  confirmModal(top ? 'Hasta aquí he llegado' : 'Quitar reto', top ? `Se cierra el reto y queda guardado en Completados: ${esc(text)}.` : 'Se quita de tus desafíos activos. Puedes volver a prepararlo en Kit › Senderos.', () => {
    paths().active = paths().active.filter(x => x !== a);
    if (top) recordPath(a.id, today(), text, '', a.name); else addEvent(`Sendero abandonado: ${a.name}`);
    save(); render();
  }, top ? 'Cerrar reto' : 'Quitar');
}

/* ======================= Desafíos activos, en Misiones ======================= */
/** Un sendero largo en una sola tarjeta corta: nombre, cuenta y lo que toca hoy. */
function longRow(a) {
  const n = longCount(a), wait = today() < a.start;
  const num = isClimb(a) ? (wait || isPaused(a) ? '' : `día ${climbTarget(a, today())}`) : `${n}/${a.days}`;
  return `<div class="ch-item path-panel" style="--pc:${ATTR_COLOR[a.attr]}"><button class="ch-head" data-pk="see"><span class="path-ico">${icon(a.icon)}</span><b class="grow">${esc(a.name)}</b><span class="muted small">${num}</span><span class="muted" aria-hidden="true">›</span></button>${longToday(a)}</div>`;
}
/** Todo lo que está en marcha: senderos largos, retos de un día empezados y jefes Gambaru. */
function activeChallenges() {
  const p = paths(), t = today();
  const day = Object.entries(p.today).map(([id, x]) => {
    const d = dayDef(id);
    return d ? pathCard(d, `data-sd="open" data-id="${id}"`, x.date < t ? 'Ayer: ¿cómo fue?' : d.allday ? (hourNow() >= d.hour ? '¿Cómo ha ido hoy?' : 'En marcha hoy') : x.task || dayTag(d)) : '';
  });
  const items = [...p.active.map(longRow), ...day, ...liveGambaru().map(gambaruCard)].filter(Boolean);
  if (!items.length) return '';
  return `<div class="panel challenges"><div class="row between"><p class="sys-title">Desafíos activos</p><span class="muted small">${items.length}</span></div>${items.join('')}</div>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-pk]');
  if (!el || el.disabled) return;
  const { k } = el.dataset, a = k && findLong(k), t = today();
  switch (el.dataset.pk) {
    case 'see': ui.tab = 'focus'; ui.tool = 'paths'; render(); window.scrollTo(0, 0); break;
    case 'save': saveClimb(k); break;
    case 'end': if (a) endClimb(a); break;
    case 'size': if (a) { ui.serie = serieSize(a, climbTarget(a, t) - climbReps(a, t)) + +el.dataset.n; render(); } break;
    case 'add': if (a) setReps(a, t, [...(a.reps[t] || []), serieSize(a, climbTarget(a, t) - climbReps(a, t))]); break;
    case 'undo': if (a) setReps(a, t, (a.reps[t] || []).slice(0, -1)); break;
  }
});

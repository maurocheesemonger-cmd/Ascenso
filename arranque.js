/* Ascenso · Arranque: cuenta atrás hasta el día 1, lista de lo que conviene dejar preparado y empezar de cero.
 * Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

// Día previsto para empezar de verdad. El aviso sale hasta que se empieza o se oculta.
const START_PLAN = '2027-01-01';
const startPlanned = () => !!S.startDate && S.startDate < START_PLAN;
const startIsToday = () => startPlanned() && today() === START_PLAN;
const planDay = () => parseDate(START_PLAN).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

/** Lo que conviene dejar listo antes del día 1. auto = la app lo comprueba; si no, se marca a mano. */
function prepItems() {
  const t = tr(), year = +START_PLAN.slice(0, 4);
  const hs = S.habits.filter(h => !h.archivedAt);
  const goal = S.goals.find(g => g.main && g.year === year && !g.doneAt);
  const own = S.bosses.filter(b => !b.kind && !b.bookId);
  const climb = S.paths.active.find(isClimb);
  const listed = (S.customChallenges || []).length;
  const age = backupAge();
  return [
    { id: 'habits', name: 'Misiones y Modo Duro', hint: `${hs.length} ${hs.length === 1 ? 'misión' : 'misiones'} · Modo Duro ${S.settings.hardMode ? 'activado' : 'desactivado'}` },
    { id: 'plan', name: 'Plan B y momento de cada misión', auto: true, ok: hs.length > 0 && planReady() === hs.length, hint: `${planReady()} de ${hs.length} preparadas` },
    { id: 'goal', name: `Propósito principal de ${year}`, auto: true, ok: !!goal, hint: goal ? goal.title : 'Todavía no lo has elegido' },
    { id: 'train', name: 'Tus números de entreno', auto: true, ok: !!t.reviewed, hint: t.reviewed ? `Banca ${t.bench.kg} kg · ${t.pull.max} dominadas · ${t.dips.max} fondos` : 'Comprueba tus cargas en Pilares y pulsa «Están al día» en Hoy' },
    { id: 'challenge', name: 'Reto mensual de Miguel', auto: true, ok: !!t.challenge && !t.challenge.sample, hint: t.challenge?.sample ? 'Sigue puesto el de septiembre' : t.challenge?.title || 'Sin reto' },
    ...(S.cave?.jan ? [{ id: 'cave', name: 'Semana Infernal', hint: 'Repasa horas y tareas. La activas tú el día 1' }] : []),
    { id: 'climb', name: 'Reto de flexiones pica', auto: true, ok: !!climb, hint: climb ? `Preparado: 1 el ${dayMonth(climb.start)} y una más cada día` : 'Sin preparar' },
    { id: 'boss', name: 'La creencia que quieres romper', auto: true, ok: own.length > 0, hint: own.length ? own.map(b => b.name).join(', ') : 'Aún no has creado un jefe tuyo' },
    { id: 'list', name: 'Lista de lo que te incomoda', auto: true, ok: listed >= 3, hint: listed ? `${listed} ${listed === 1 ? 'cosa escrita' : 'cosas escritas'}${listed < 3 ? ' · mejor 3 o más' : ''}` : 'Vacía. De aquí saldrán misiones sorpresa' },
    { id: 'backup', name: 'Copia de seguridad', auto: true, ok: age !== null && age <= 7, hint: age === null ? 'Todavía no has guardado ninguna' : age === 0 ? 'Guardada hoy' : `La última es de hace ${age} ${age === 1 ? 'día' : 'días'}` },
  ].map(x => x.auto ? x : { ...x, ok: !!S.settings.prep?.[x.id] });
}
function prepList() {
  return prepItems().map(x => `<div class="prep ${x.ok ? 'done' : ''}">
    ${x.auto ? `<span class="check" role="img" aria-label="${x.ok ? 'Listo' : 'Pendiente'}">${x.ok ? '✓' : ''}</span>` : `<button class="check" data-st="tick" data-id="${x.id}" aria-pressed="${x.ok}" aria-label="Marcar «${esc(x.name)}» como revisado">✓</button>`}
    <button class="prep-go" data-st="go" data-id="${x.id}"><span class="grow"><b>${esc(x.name)}</b><small>${esc(x.hint)}</small></span><span>›</span></button></div>`).join('');
}

/** Aviso en Misiones: cuenta atrás antes del día 1 y, desde ese día, el botón de empezar. */
function startBanner() {
  if (!startPlanned() || S.settings.planOff) return '';
  const left = diffDays(today(), START_PLAN);
  if (left > 0) {
    const items = prepItems(), ok = items.filter(x => x.ok).length;
    return `<div class="notice"><button class="goal-banner" data-st="prep"><span>▲</span><span class="grow"><small>${left === 1 ? 'Mañana empiezas' : `Faltan ${left} días`}</small><b>Preparar el día 1</b></span><span class="gb-pct">${ok}/${items.length}</span></button><button class="notice-x" data-st="off" aria-label="Ocultar aviso">✕</button></div>`;
  }
  return `<div class="panel gold start-day"><p class="sys-title">${left === 0 ? 'Hoy es el día' : 'Cuando quieras'}</p>
    <div class="dayhead">DÍA 1<small>/${PROGRAM_DAYS}</small></div>
    <p class="muted">Todo lo anterior era un ensayo. Nivel, XP y rachas vuelven a cero, y tus misiones se quedan.</p>
    <button class="btn block" data-rt="season">▲ Empezar de cero</button>
    <button class="btn ghost block sm" style="margin-top:10px" data-st="off">Ahora no, ocultar este aviso</button></div>`;
}
function prepModal() {
  const left = diffDays(today(), START_PLAN);
  openModal(`<div class="panel gold"><div class="row between"><p class="sys-title">Preparar el día 1</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <p style="margin-top:0">${left > 1 ? `Faltan <b>${left} días</b>. ` : left === 1 ? '<b>Empiezas mañana.</b> ' : ''}Deja esto listo y el ${planDay()} solo tendrás que pulsar <b>Empezar de cero</b> en Misiones.</p>
    ${prepList()}
    <p class="muted small" style="margin-bottom:0">Hasta entonces puedes seguir probando la app: nada de lo que hagas contará para el nivel del día 1.</p></div>`);
}
function goPrep(id) {
  closeModal();
  if (id === 'plan') { planModal(); return; }
  const to = { habits: ['system'], goal: ['goals'], train: ['focus', 'today'], challenge: ['focus', 'challenge'], climb: ['focus'], boss: ['bosses'], list: ['focus'], cave: ['focus'], backup: ['system'] }[id];
  ui.tab = to[0];
  ui.tool = ui.ptab = null; ui.sys = to[0] === 'system' ? id : null;
  if (id === 'climb') ui.tool = 'paths';
  else if (id === 'cave') ui.tool = 'cave';
  else if (id === 'list') ui.tool = 'face';
  else if (to[1]) { ui.tool = 'workout'; ui.trv = to[1]; }
  if (id === 'goal') ui.gyear = +START_PLAN.slice(0, 4);
  render();
  if (id === 'list') document.getElementById('dl-text').closest('.panel').scrollIntoView({ block: 'center' });
  else window.scrollTo(0, 0);
}

/* ======================= Qué más vuelve a cero ======================= */
/** Jefes vivos y con la vida entera. Sus golpes anteriores se conservan en el historial. Gambaru es avance real y no se toca. */
function resetBosses() {
  for (const b of S.bosses) {
    if (b.kind === 'gambaru') continue;
    b.past = [...b.evidence, ...(b.past || [])];
    b.evidence = []; b.hp = b.maxHp; b.defeatedAt = null;
  }
}
/** La próxima sesión vuelve a ser la S1. Marcas, cargas e historial se quedan. */
function resetTrainOrder() { tr().seqFrom = today(); ui.trPick = null; }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-st]');
  if (!el) return;
  switch (el.dataset.st) {
    case 'prep': prepModal(); break;
    case 'go': goPrep(el.dataset.id); break;
    case 'tick': { const p = (S.settings.prep ||= {}); p[el.dataset.id] = !p[el.dataset.id]; save(); render(); prepModal(); break; }
    case 'off': S.settings.planOff = true; save(); render(); toast('Puedes empezar cuando quieras desde Sistema'); break;
  }
});

/* Ascenso · Rutinas encadenadas: varios pasos seguidos, cada uno con su tiempo.
 * S.routines = [{ id, name, slot, steps: [{ id, name, min, habitId }] }]
 * S.routineRun = la que está en marcha; se guarda para poder cerrar la app a mitad.
 */
'use strict';
const ROUTINE_XP = 15, ROUTINE_COINS = 2;
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !document.hidden && !wakeLock) { wakeLock = await navigator.wakeLock?.request('screen') || null; wakeLock?.addEventListener('release', () => { wakeLock = null; }); }
    else if (!on) { await wakeLock?.release(); wakeLock = null; }
  } catch { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.routineRun && !S.routineRun.paused) keepAwake(true); });
function say(text) {
  if (!S.settings.routineVoice || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; speechSynthesis.speak(u);
}
const routineMin = r => r.steps.reduce((n, s) => n + s.min, 0);
const routineDone = r => !!S.log[today()]?.routines?.[r.id];
const stepsLabel = r => `${r.steps.length} ${r.steps.length === 1 ? 'paso' : 'pasos'} · ${routineMin(r)} min`;

function routineSection() {
  if (S.routineRun) return routineRunPanel();
  const list = S.routines.map(r => `<div class="routine"><div class="row between"><div class="grow"><div class="book-title">${esc(r.name)}</div>
      <div class="m-meta">${r.slot ? `${SLOTS[r.slot].icon} ${SLOTS[r.slot].name} · ` : ''}${stepsLabel(r)}${routineDone(r) ? ' · hecha hoy ✓' : ''}</div></div>
      <button class="btn sm ghost" data-ru="edit" data-id="${r.id}">Editar</button></div>
      <button class="btn block" style="margin-top:10px" data-ru="start" data-id="${r.id}">▶ Empezar</button></div>`).join('');
  return `<div class="panel" style="border-left:6px solid var(--amber)"><p class="sys-title">Rutinas</p>
      <p class="muted" style="margin-top:0">Pulsa una vez y la app te lleva paso a paso. Al terminar un paso con misión, se marca sola.</p>
      ${list || '<p class="muted small">Todavía no tienes ninguna.</p>'}
      <button class="btn ${list ? 'ghost' : ''} block" style="margin-top:12px" data-ru="new">＋ Crear rutina</button></div>
    <div class="panel"><div class="row between"><label class="grow" for="routinevoice"><b>Voz que dice cada paso</b><br><span class="muted small">Los avisos solo suenan con la app abierta. Mientras dura la rutina, la pantalla no se apaga.</span></label>
      <span class="switch"><input type="checkbox" id="routinevoice" ${S.settings.routineVoice ? 'checked' : ''}><span></span></span></div></div>`;
}
const runLeft = r => r.paused ?? r.endAt - Date.now();
const runOffset = r => RING_C * Math.min(1, Math.max(0, 1 - runLeft(r) / (r.steps[r.i].min * 60000 + (r.extra || 0))));
const runClock = r => runLeft(r) > 0 ? mmss(runLeft(r)) : `+${mmss(-runLeft(r))}`;
function routineRunPanel() {
  const r = S.routineRun, s = r.steps[r.i], next = r.steps[r.i + 1];
  return `<div class="panel" style="border-left:6px solid var(--amber)"><div class="row between"><p class="sys-title">${esc(r.name)}</p><span class="muted small">${r.i + 1} de ${r.steps.length}</span></div>
      <div class="run-dots">${r.steps.map((x, i) => `<i class="${r.res[i] === 'done' ? 'done' : r.res[i] ? 'skip' : i === r.i ? 'cur' : ''}"></i>`).join('')}</div>
      <div class="run-name">${esc(s.name)}</div>
      <div class="ring-wrap"><svg viewBox="0 0 200 200" class="ring"><circle cx="100" cy="100" r="88" class="ring-bg"/>
      <circle cx="100" cy="100" r="88" class="ring-fg" id="run-ring" stroke-dasharray="${RING_C}" stroke-dashoffset="${runOffset(r)}"/></svg>
      <div class="ring-time" id="run-time">${runClock(r)}</div></div>
      <p class="muted" style="text-align:center;margin-top:0">${next ? `Después: <b>${esc(next.name)}</b> · ${next.min} min` : 'Es el último paso'}</p>
      <button class="btn block" data-ru="done">✓ ${next ? 'Hecho, siguiente' : 'Hecho, terminar'}</button>
      <div class="row" style="margin-top:8px"><button class="btn ghost sm grow" data-ru="pause">${r.paused != null ? '▶ Seguir' : 'Pausa'}</button><button class="btn ghost sm grow" data-ru="plus">+1 min</button><button class="btn ghost sm grow" data-ru="skip">Saltar</button></div>
      <button class="btn ghost block sm" style="margin-top:8px" data-ru="stop">Dejar la rutina</button></div>`;
}
/** Aviso en Misiones: la rutina de este momento del día, o la que está a medias. */
function routineBanner() {
  const run = S.routineRun;
  if (run) return `<button class="goal-banner" data-ru="open"><span>▶</span><span class="grow"><small>Rutina en marcha · ${run.i + 1} de ${run.steps.length}</small><b>${esc(run.steps[run.i].name)}</b></span><span>›</span></button>`;
  const r = !inTruce(today()) && S.routines.find(x => x.slot === slotNow() && x.steps.length && !routineDone(x));
  return r ? `<button class="goal-banner" data-ru="start" data-id="${r.id}"><span>▶</span><span class="grow"><small>${stepsLabel(r)}</small><b>${esc(r.name)}</b></span><span>›</span></button>` : '';
}
function beginStep(i) {
  const r = S.routineRun, s = r.steps[i];
  Object.assign(r, { i, endAt: Date.now() + s.min * 60000, paused: null, extra: 0, beeped: false });
  say(`${s.name}. ${s.min} ${s.min === 1 ? 'minuto' : 'minutos'}`);
}
function startRoutine(id) {
  const r = S.routines.find(x => x.id === id);
  if (!r?.steps.length) return;
  if (!S.routineRun) {
    unlockAudio(); keepAwake(true);
    S.routineRun = { rid: r.id, name: r.name, steps: r.steps.map(s => ({ ...s })), i: 0, res: [], startAt: Date.now() };
    beginStep(0);
  }
  save(); ui.tab = 'focus'; ui.tool = 'routine'; render(); window.scrollTo(0, 0);
}
function closeStep(how) {
  const r = S.routineRun, s = r.steps[r.i];
  r.res[r.i] = how;
  if (r.i + 1 < r.steps.length) beginStep(r.i + 1);
  else finishRoutine();
  if (how === 'done' && s.habitId) creditHabit(s.habitId, s.min);
  save(); render(); window.scrollTo(0, 0);
}
function finishRoutine() {
  const r = S.routineRun, L = dayLog(today()), ok = r.res.filter(x => x === 'done').length, all = ok === r.steps.length;
  S.routineRun = null; keepAwake(false);
  let extra = '';
  if (all && !L.routines?.[r.rid]) {
    (L.routines ||= {})[r.rid] = true;
    S.stats.routines++;
    gainXP(ROUTINE_XP, 'disciplina', 1, true); addCoins(ROUTINE_COINS);
    addEvent(`Rutina completada: ${r.name}`, 'up');
    extra = `<p class="xp-chip">+${ROUTINE_XP} XP · Disciplina +1 · ⛁ +${ROUTINE_COINS}</p>`;
  }
  say(all ? 'Rutina completada' : 'Rutina terminada');
  systemModal(all ? 'RUTINA COMPLETADA' : 'RUTINA TERMINADA', `<div class="big">${ok} de ${r.steps.length}</div><p>${esc(r.name)} en ${Math.max(1, Math.round((Date.now() - r.startAt) / 60000))} min</p>${extra}`);
}
function tickRoutine() {
  const r = S.routineRun;
  if (!r || r.paused != null) return;
  if (r.endAt <= Date.now() && !r.beeped) { r.beeped = true; save(); beep(2); say('Tiempo'); }
  const el = document.getElementById('run-time');
  if (el) { el.textContent = runClock(r); document.getElementById('run-ring').setAttribute('stroke-dashoffset', runOffset(r)); }
}

/* ---- Editor ---- */
const habitStep = h => ({ id: uid(), name: h.name, min: h.unit === 'min' ? h.target : 5, habitId: h.id });
function routineForm() {
  const f = ui.routine, used = new Set(f.steps.map(s => s.habitId));
  const hs = liveHabits().filter(h => !used.has(h.id));
  openModal(`<div class="panel keep-open"><div class="row between"><p class="sys-title">${f.id ? 'Editar' : 'Nueva'} rutina</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <label class="f" for="ru-name" style="margin-top:0">Nombre</label><input class="input" id="ru-name" maxlength="40" value="${esc(f.name)}" placeholder="Ej: Rutina de mañana">
    <label class="f">Momento</label><div class="chips">${slotChips(f.slot, 'data-ru="slot"')}</div>
    <label class="f">Pasos y minutos</label>
    ${f.steps.map((s, i) => `<div class="ru-step"><button class="btn sm ghost" data-ru="up" data-i="${i}" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><div class="grow"><input class="input" id="ru-n-${i}" aria-label="Paso ${i + 1}" maxlength="60" value="${esc(s.name)}">${s.habitId ? '<small>◆ marca la misión</small>' : ''}</div><input class="input ru-min" id="ru-m-${i}" aria-label="Minutos" type="number" inputmode="numeric" min="1" max="180" value="${s.min}"><button class="btn sm ghost" data-ru="del-step" data-i="${i}" aria-label="Quitar">✕</button></div>`).join('') || '<p class="muted small" style="margin:0">Añade el primer paso.</p>'}
    <div class="chips" style="margin-top:10px"><button class="chip" data-ru="add">＋ Paso libre</button>${hs.map(h => `<button class="chip" data-ru="add" data-id="${h.id}">＋ ${esc(h.name)}</button>`).join('')}</div>
    <div class="row" style="margin-top:16px">${f.id ? '<button class="btn red sm" data-ru="remove">Eliminar</button>' : ''}<span class="grow"></span><button class="btn" data-ru="save">Guardar</button></div></div>`);
}
/** Lee lo escrito antes de repintar la ventana. */
function readRoutineForm() {
  const f = ui.routine;
  f.name = document.getElementById('ru-name').value;
  f.steps.forEach((s, i) => { s.name = document.getElementById(`ru-n-${i}`).value; s.min = Math.min(180, Math.max(1, Math.round(+document.getElementById(`ru-m-${i}`).value || 1))); });
}
function saveRoutine() {
  const f = ui.routine;
  f.steps = f.steps.filter(s => s.name.trim()).map(s => ({ ...s, name: s.name.trim() }));
  if (!f.steps.length) { toast('Añade al menos un paso', true); routineForm(); return; }
  const data = { name: f.name.trim() || `Rutina${f.slot ? ` de ${SLOTS[f.slot].name.toLowerCase()}` : ''}`, slot: f.slot, steps: f.steps };
  const old = f.id && S.routines.find(r => r.id === f.id);
  if (old) Object.assign(old, data); else S.routines.push({ id: uid(), ...data });
  ui.routine = null; save(); closeModal(); render();
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-ru]');
  if (!el || el.disabled) return;
  const id = el.dataset.id, i = +el.dataset.i, r = S.routineRun, f = ui.routine;
  switch (el.dataset.ru) {
    case 'open': ui.tab = 'focus'; ui.tool = 'routine'; render(); window.scrollTo(0, 0); break;
    case 'new': { const slot = slotNow(); ui.routine = { name: '', slot, steps: liveHabits().filter(h => h.slot === slot).map(habitStep) }; routineForm(); break; }
    case 'edit': { const x = S.routines.find(q => q.id === id); ui.routine = { ...x, steps: x.steps.map(s => ({ ...s })) }; routineForm(); break; }
    case 'slot': readRoutineForm(); f.slot = el.dataset.v; routineForm(); break;
    case 'add': { readRoutineForm(); const h = id && S.habits.find(x => x.id === id); f.steps.push(h ? habitStep(h) : { id: uid(), name: '', min: 5, habitId: null }); routineForm(); if (!h) document.getElementById(`ru-n-${f.steps.length - 1}`).focus(); break; }
    case 'up': readRoutineForm(); f.steps.splice(i - 1, 0, f.steps.splice(i, 1)[0]); routineForm(); break;
    case 'del-step': readRoutineForm(); f.steps.splice(i, 1); routineForm(); break;
    case 'save': readRoutineForm(); saveRoutine(); break;
    case 'remove': closeModal(); confirmModal('Eliminar rutina', 'Se borra la rutina. Tus misiones no cambian.', () => { S.routines = S.routines.filter(x => x.id !== f.id); save(); render(); }, 'Eliminar'); break;
    case 'start': startRoutine(id); break;
    case 'done': if (r) { unlockAudio(); closeStep('done'); } break;
    case 'skip': if (r) closeStep('skip'); break;
    case 'plus': if (r) { if (r.paused != null) r.paused = Math.max(0, r.paused) + 60000; else r.endAt = Math.max(r.endAt, Date.now()) + 60000; r.extra += 60000; r.beeped = false; save(); render(); } break;
    case 'pause': if (r) { if (r.paused != null) { r.endAt = Date.now() + r.paused; r.paused = null; keepAwake(true); } else { r.paused = r.endAt - Date.now(); keepAwake(false); } save(); render(); } break;
    case 'stop': confirmModal('Dejar la rutina', 'Lo que ya has marcado se queda marcado.', () => { S.routineRun = null; keepAwake(false); save(); render(); }, 'Dejarla'); break;
  }
});
document.addEventListener('change', e => { if (e.target.id === 'routinevoice') { S.settings.routineVoice = e.target.checked; save(); say('Voz activada'); } });

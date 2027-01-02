/* Ascenso · Entrenos propios
 * Entrenos montados desde cero: en blanco y sobre la marcha, o preparados y guardados para repetir.
 * Plantillas en S.train.mine, la que se está preparando en S.train.mineDraft y la sesión en curso en
 * S.train.active con `free: true`. Al terminar va a S.train.logs con session 'L': no mueve el orden S1-S5.
 */
'use strict';

const FREE_ID = 'L';
const FREE_XP_CAP = 120;
// Qué se apunta en cada serie: dos casillas; con rellenar una de las de `need` basta.
const FREE_KINDS = {
  reps: { name: 'Reps y peso', f: [['reps', 'reps'], ['kg', 'kg']], need: ['reps'], goal: '3 × 10' },
  time: { name: 'Tiempo', f: [['min', 'min'], ['sec', 'seg']], need: ['min', 'sec'], goal: '3 × 45 seg' },
  dist: { name: 'Distancia', f: [['km', 'km'], ['min', 'min']], need: ['km'], goal: '5 km' },
};
const FREE_IDEAS = [['Dominadas', 'reps'], ['Flexiones', 'reps'], ['Fondos', 'reps'], ['Press de banca', 'reps'], ['Remo', 'reps'], ['Zancadas', 'reps'], ['Plancha', 'time'], ['Correr', 'dist']];
const FREE_PULL_RE = /dominada|pull[\s-]?up|chin[\s-]?up|muscle[\s-]?up/i;

const mine = () => (tr().mine ||= []);
/** Lo que se está tocando: la sesión propia en curso o, si no hay, la plantilla abierta. */
const freeCur = () => tr().active ? (tr().active.free ? tr().active : null) : tr().mineDraft;
const freeKey = s => s.trim().toLowerCase();
const freeItem = (name, kind, goal = '') => ({ id: uid(), name, kind: FREE_KINDS[kind] ? kind : 'reps', goal });

/* Nombres para el historial y los resúmenes */
const logShort = l => l.session === FREE_ID ? 'Mío' : l.session === 'R' ? '↺' : l.session;
const logName = l => l.session === FREE_ID ? l.name : l.session;

function setText(s) {
  const n = x => String(x).replace('.', ',');
  if (s.km) return `${n(s.km)} km${s.min ? ` en ${n(s.min)} min` : ''}`;
  if (s.min || s.sec) return [s.min && `${n(s.min)} min`, s.sec && `${n(s.sec)} seg`].filter(Boolean).join(' ');
  return `${n(s.reps)} reps${s.kg ? ` × ${n(s.kg)} kg` : ''}`;
}
/** «3 × 10 reps × 40 kg» si todas las series son iguales; si no, una detrás de otra. */
function setsText(sets) {
  const t = (sets || []).map(setText);
  if (t.length > 1 && t.every(x => x === t[0])) return `${t.length} series de ${t[0]}`;
  return t.join(' · ');
}
/** Última vez que se hizo un ejercicio con ese nombre en un entreno propio. */
function lastTime(name) {
  for (const l of tr().logs) {
    if (l.session !== FREE_ID) continue;
    const r = Object.values(l.items).find(x => freeKey(x.name) === freeKey(name) && x.sets.length);
    if (r) return { date: l.date, sets: r.sets };
  }
  return null;
}
/** Ejercicios para añadir de un toque: primero los ya usados, luego algunas ideas. */
function freeSuggestions(list) {
  const seen = new Set(list.map(x => freeKey(x.name))), out = [];
  const add = (name, kind) => { const k = freeKey(name); if (out.length < 8 && !seen.has(k)) { seen.add(k); out.push([name, kind || 'reps']); } };
  for (const l of tr().logs) if (l.session === FREE_ID) Object.values(l.items).forEach(r => add(r.name, r.kind));
  mine().forEach(m => m.list.forEach(x => add(x.name, x.kind)));
  FREE_IDEAS.forEach(x => add(...x));
  return out;
}

/* ======================= Acciones ======================= */
function startFree(from) {
  if (tr().active) { toast('Ya tienes un entreno en curso', true); return; }
  unlockAudio();
  tr().active = { session: FREE_ID, free: true, mode: 'normal', name: from?.name || '', tplId: from?.id || null, startAt: Date.now(), items: {}, draft: {},
    list: (from?.list || []).map(x => freeItem(x.name, x.kind, x.goal)) };
  ui.tab = 'focus'; ui.tool = 'workout';
  save(); render(); window.scrollTo(0, 0);
}
function repeatLog(id) {
  const l = tr().logs.find(x => x.id === id); if (!l) return;
  const tpl = mine().find(m => m.id === l.tplId);
  startFree({ id: tpl?.id, name: l.name, list: Object.values(l.items).map(r => ({ name: r.name, kind: r.kind, goal: setsText(r.sets) })) });
}
function addFreeItem(name, kind) {
  const c = freeCur(); if (!c) return;
  name = name.trim();
  if (!name) { toast('Escribe el ejercicio', true); return; }
  c.list.push(freeItem(name, kind));
  c.draft.add = '';
  // Aquí manda Mauro: se avisa de lo que Miguel tiene prohibido, pero no se bloquea.
  if (TR_FORBIDDEN_RE.test(name)) toast('Ojo: Miguel te lo tiene prohibido', true);
  save(); render();
}
function removeFreeItem(id) {
  const c = freeCur(), it = c.list.find(x => x.id === id);
  const go = () => { c.list = c.list.filter(x => x.id !== id); if (c.items) delete c.items[id]; save(); render(); };
  const n = c.items?.[id]?.sets.length;
  if (n) confirmModal('Quitar ejercicio', `Se borran también ${n === 1 ? 'la serie apuntada' : `las ${n} series apuntadas`} de <b>${esc(it.name)}</b>.`, go, 'Quitar'); else go();
}
function freeRec(it) { return (tr().active.items[it.id] ||= { name: it.name, kind: it.kind, done: false, sets: [] }); }
function addFreeSet(id) {
  const a = tr().active, it = a.list.find(x => x.id === id), K = FREE_KINDS[it.kind], s = {};
  for (const [f] of K.f) {
    const v = parseFloat(document.getElementById(`fr-${f}-${id}`).value.replace(',', '.'));
    if (v > 0) s[f] = Math.round(v * 100) / 100;
  }
  if (!K.need.some(f => s[f])) { toast(`Pon ${{ reps: 'las repeticiones', time: 'el tiempo', dist: 'los kilómetros' }[it.kind]}`, true); return; }
  const r = freeRec(it); r.sets.push(s); r.done = true;
  for (const [f] of K.f) delete a.draft[`${f}-${id}`];
  save(); render();
}
function finishFree() {
  const t = tr(), a = t.active;
  const done = a.list.filter(it => a.items[it.id]?.done);
  if (!done.length) { toast('Apunta una serie o marca un ejercicio', true); return; }
  const minutes = Math.min(600, Math.max(1, Math.round(parseFloat(String(a.draft.minutes || '').replace(',', '.')) || (Date.now() - a.startAt) / 60000)));
  const name = a.name.trim() || 'Entreno propio';
  const habitId = document.getElementById('fr-habit')?.value || '';
  if (a.keep) {
    const list = a.list.map(x => ({ id: x.id, name: x.name, kind: x.kind, goal: x.goal || setsText(a.items[x.id]?.sets) }));
    const tpl = mine().find(m => m.id === a.tplId);
    if (tpl) Object.assign(tpl, { name, list });
    else { a.tplId = uid(); mine().unshift({ id: a.tplId, name, list }); }
  }
  const items = Object.fromEntries(done.map(it => [it.id, a.items[it.id]]));
  const xp = Math.min(FREE_XP_CAP, TR_XP.sessionBase + done.length * TR_XP.perItem);
  t.logs.unshift({ id: uid(), date: today(), session: FREE_ID, name, tplId: a.tplId, mode: 'normal', minutes, items, xp });
  t.logs = t.logs.slice(0, 400);
  t.active = null;
  S.stats.workouts++;
  const L = dayLog(today()); L.workoutMin = (L.workoutMin || 0) + minutes;
  gainXP(xp, 'cuerpo', 2, true);
  const pulls = done.filter(it => FREE_PULL_RE.test(it.name)).reduce((n, it) => n + items[it.id].sets.reduce((m, s) => m + (s.reps || 0), 0), 0);
  hitMuBoss(Math.round(pulls), `${name}: ${pulls} dominadas`);
  addEvent(`${name}: ${minutes} min`, 'up');
  const extra = creditHabit(habitId, minutes);
  systemModal('ENTRENO REGISTRADO', `<div class="big">${esc(name)}</div><p>${minutes} min · ${done.length} ${done.length === 1 ? 'ejercicio' : 'ejercicios'}</p>${extra}<p class="xp-chip">+${xp} XP · Cuerpo +2</p>`);
  save(); render(); window.scrollTo(0, 0);
}
function saveTemplate(start) {
  const t = tr(), d = t.mineDraft;
  if (!d.list.length) { toast('Añade al menos un ejercicio', true); return; }
  const tpl = { id: d.id || uid(), name: d.name.trim() || 'Mi entreno', list: d.list };
  const i = mine().findIndex(m => m.id === tpl.id);
  if (i < 0) mine().unshift(tpl); else mine()[i] = tpl;
  t.mineDraft = null;
  if (start) { startFree(tpl); return; }
  save(); render(); window.scrollTo(0, 0); toast('Entreno guardado');
}

/* ======================= Pantallas ======================= */
function freeAdder(c) {
  const kind = ui.frKind || 'reps';
  return `<div class="panel"><p class="sys-title">Añadir ejercicio</p>
    <label class="f" for="fr-add">Ejercicio</label><input class="input" id="fr-add" data-fr-in="add" enterkeyhint="done" autocomplete="off" placeholder="El que quieras" value="${esc(c.draft.add || '')}">
    <label class="f">Qué apuntas</label><div class="chips">${Object.entries(FREE_KINDS).map(([k, x]) => `<button class="chip ${k === kind ? 'on' : ''}" aria-pressed="${k === kind}" data-fr="kind" data-v="${k}">${x.name}</button>`).join('')}</div>
    <button class="btn block" style="margin-top:12px" data-fr="add">＋ Añadir</button>
    <label class="f">O de un toque</label><div class="chips">${freeSuggestions(c.list).map(([n, k]) => `<button class="chip" data-fr="quick" data-n="${esc(n)}" data-v="${k}">＋ ${esc(n)}</button>`).join('')}</div></div>`;
}
const freeTools = (it, i) => `${i ? `<button class="btn sm ghost fr-b" data-fr="up" data-id="${it.id}" aria-label="Subir ${esc(it.name)}">↑</button>` : ''}<button class="btn sm ghost fr-b" data-fr="del" data-id="${it.id}" aria-label="Quitar ${esc(it.name)}">✕</button>`;
function freeCard(it, i, a) {
  const r = a.items[it.id] || { sets: [] }, K = FREE_KINDS[it.kind], last = lastTime(it.name), prev = r.sets.at(-1);
  const val = f => a.draft[`${f}-${it.id}`] ?? prev?.[f] ?? '';
  return `<div class="tr-item ${r.done ? 'done' : ''}"><div class="row"><button class="check tr-chk" data-fr="tick" data-id="${it.id}" aria-pressed="${!!r.done}" aria-label="Marcar ${esc(it.name)} como hecho">✓</button>
      <div class="grow"><div class="m-name">${esc(it.name)}</div>${it.goal && it.goal !== setsText(last?.sets) ? `<div class="m-meta">Objetivo: ${esc(it.goal)}</div>` : ''}${last ? `<div class="m-meta">Última vez (${fmtDate(last.date)}): ${esc(setsText(last.sets))}</div>` : ''}</div>${freeTools(it, i)}</div>
    ${r.sets.map((s, j) => `<div class="set"><span>${j + 1}</span><span>${setText(s)}</span><button class="x-btn" data-fr="del-set" data-id="${it.id}" data-j="${j}" aria-label="Borrar serie ${j + 1}">✕</button></div>`).join('')}
    <div class="row" style="margin-top:8px">${K.f.map(([f, ph]) => `<label class="fr-in"><input class="input" id="fr-${f}-${it.id}" data-fr-in="${f}-${it.id}" inputmode="${f === 'reps' || f === 'sec' ? 'numeric' : 'decimal'}" autocomplete="off" value="${esc(String(val(f)).replace('.', ','))}" aria-label="${ph} de ${esc(it.name)}"><span>${ph}</span></label>`).join('')}
      <button class="btn sm fr-b" data-fr="add-set" data-id="${it.id}">＋ ${it.kind === 'dist' ? 'Tramo' : 'Serie'}</button></div></div>`;
}
function freeActiveView() {
  const a = tr().active, tpl = mine().find(m => m.id === a.tplId);
  return `<div class="panel tr-live"><div class="row between"><p class="sys-title">Entreno propio en curso</p><span class="timer" id="tr-time">${elapsed(Date.now() - a.startAt)}</span></div>
      <label class="f" for="fr-name">Nombre (opcional)</label><input class="input" id="fr-name" data-fr-in="name" autocomplete="off" placeholder="Entreno propio" value="${esc(a.name)}"></div>
    ${a.list.length ? a.list.map((it, i) => freeCard(it, i, a)).join('') : '<p class="muted">Está en blanco. Añade el primer ejercicio y ve apuntando las series.</p>'}
    ${freeAdder(a)}
    <div class="panel"><p class="sys-title">Terminar</p>
      <label class="f" for="fr-minutes">Minutos</label><input class="input" id="fr-minutes" data-fr-in="minutes" inputmode="numeric" autocomplete="off" placeholder="Vacío: lo que marque el reloj" value="${esc(a.draft.minutes || '')}">
      <label class="f" for="fr-habit">Sumar a la misión (opcional)</label>${habitSelect('fr-habit', h => h.attr === 'cuerpo' || h.unit === 'min')}
      <div class="row between" style="margin-top:14px"><label class="grow" for="fr-keep">${tpl ? `Guardar los cambios en «${esc(tpl.name)}»` : 'Guardarlo para repetirlo otro día'}</label><label class="switch"><input type="checkbox" id="fr-keep" ${a.keep ? 'checked' : ''}><span></span></label></div>
      <div class="row" style="margin-top:14px"><button class="btn ghost" data-fr="discard">Descartar</button><button class="btn grow" data-fr="finish">✓ Terminar</button></div></div>`;
}
function freeEditView() {
  const d = tr().mineDraft;
  return `<div class="panel"><p class="sys-title">${d.id ? 'Editar entreno' : 'Preparar entreno'}</p>
      <label class="f" for="fr-name">Nombre</label><input class="input" id="fr-name" data-fr-in="name" autocomplete="off" placeholder="Mi entreno" value="${esc(d.name)}"></div>
    ${d.list.map((it, i) => `<div class="tr-item"><div class="row"><div class="grow"><div class="m-name">${esc(it.name)}</div><div class="m-meta">${FREE_KINDS[it.kind].name}</div></div>${freeTools(it, i)}</div>
      <label class="f" for="fr-goal-${it.id}">Objetivo (opcional)</label><input class="input" id="fr-goal-${it.id}" data-fr-in="goal-${it.id}" autocomplete="off" placeholder="Por ejemplo: ${FREE_KINDS[it.kind].goal}" value="${esc(it.goal)}"></div>`).join('')}
    ${freeAdder(d)}
    <div class="panel"><button class="btn block" data-fr="tpl-save">Guardar</button><button class="btn ghost block" style="margin-top:10px" data-fr="tpl-start">Guardar y empezar ahora</button>
      <div class="row" style="margin-top:10px"><button class="btn ghost grow" data-fr="tpl-cancel">Cancelar</button>${d.id ? '<button class="btn red grow" data-fr="tpl-del">Borrar</button>' : ''}</div></div>`;
}
function freeView() {
  if (tr().mineDraft) return freeEditView();
  const rows = mine().map(m => `<div class="tr-item"><div class="m-name">${esc(m.name)}</div><div class="m-meta">${m.list.map(x => esc(x.name)).join(' · ')}</div>
    <div class="row" style="margin-top:10px"><button class="btn grow" data-fr="start" data-id="${m.id}">▶ Empezar</button><button class="btn ghost fr-b" data-fr="tpl-edit" data-id="${m.id}" aria-label="Editar ${esc(m.name)}">✎</button></div></div>`).join('');
  return `<div class="panel tr-next"><p class="sys-title">Entreno desde cero</p><p style="margin-top:0">Los ejercicios que te apetezcan, apuntados sobre la marcha. El plan de Miguel se queda donde estaba.</p>
      <button class="btn block" data-fr="blank">▶ Empezar en blanco</button><button class="btn ghost block" style="margin-top:10px" data-fr="tpl-new">＋ Preparar uno y guardarlo</button></div>
    <h2 class="group-h">Guardados</h2>${rows || '<p class="muted">Todavía no tienes ninguno. Puedes prepararlo aquí o guardar uno al terminarlo.</p>'}`;
}
/** Fila del historial: se abre para ver lo apuntado. */
function freeLogRow(l) {
  return `<details class="log-item fr-log"><summary><b>${esc(l.name)}</b> · ${fmtDate(l.date)} · ${l.minutes} min <span class="muted">+${l.xp} XP</span></summary>
    ${Object.values(l.items).map(r => `<div class="tr-li"><b>${esc(r.name)}</b><br><span class="muted">${esc(setsText(r.sets)) || 'Hecho'}</span></div>`).join('')}
    <button class="btn sm ghost block" style="margin:8px 0" data-fr="repeat" data-id="${l.id}">↻ Repetir este entreno</button></details>`;
}

/* ======================= Eventos ======================= */
let freeSaveT = 0;
// Lo escrito se guarda al momento: así no se pierde al repintar ni al cerrar la app.
document.addEventListener('input', e => {
  const k = e.target.dataset?.frIn, c = k && freeCur();
  if (!c) return;
  const v = e.target.value;
  if (k === 'name') c.name = v;
  else if (k.startsWith('goal-')) { const it = c.list.find(x => x.id === k.slice(5)); if (it) it.goal = v; }
  else c.draft[k] = v;
  clearTimeout(freeSaveT); freeSaveT = setTimeout(save, 400);
});
document.addEventListener('change', e => {
  if (e.target.id === 'fr-keep') tr().active.keep = e.target.checked;
  else if (!e.target.dataset?.frIn) return;
  save();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'fr-add') { e.preventDefault(); addFreeItem(e.target.value, ui.frKind); }
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-fr]');
  if (!el) return;
  const k = el.dataset.fr, id = el.dataset.id, v = el.dataset.v, t = tr(), c = freeCur();
  switch (k) {
    case 'open': ui.tab = 'focus'; ui.tool = 'workout'; ui.trv = 'mine'; render(); window.scrollTo(0, 0); break;
    case 'blank': startFree(); break;
    case 'start': startFree(mine().find(m => m.id === id)); break;
    case 'repeat': repeatLog(id); break;
    case 'kind': ui.frKind = v; render(); break;
    case 'add': addFreeItem(document.getElementById('fr-add').value, ui.frKind); break;
    case 'quick': addFreeItem(el.dataset.n, v); break;
    case 'del': removeFreeItem(id); break;
    case 'up': { const i = c.list.findIndex(x => x.id === id); if (i > 0) c.list.splice(i - 1, 0, ...c.list.splice(i, 1)); save(); render(); break; }
    case 'tick': { const r = freeRec(c.list.find(x => x.id === id)); r.done = !r.done; save(); render(); break; }
    case 'add-set': addFreeSet(id); break;
    case 'del-set': { const r = c.items[id]; r.sets.splice(+el.dataset.j, 1); if (!r.sets.length) r.done = false; save(); render(); break; }
    case 'finish': finishFree(); break;
    case 'discard': confirmModal('Descartar entreno', 'Se borra lo apuntado en este entreno y no da XP.', () => { t.active = null; save(); render(); }, 'Descartar'); break;
    case 'tpl-new': t.mineDraft = { id: null, name: '', list: [], draft: {} }; save(); render(); window.scrollTo(0, 0); break;
    case 'tpl-edit': { const m = mine().find(x => x.id === id); t.mineDraft = { id, name: m.name, list: clone(m.list), draft: {} }; save(); render(); window.scrollTo(0, 0); break; }
    case 'tpl-save': saveTemplate(false); break;
    case 'tpl-start': saveTemplate(true); break;
    case 'tpl-cancel': t.mineDraft = null; save(); render(); window.scrollTo(0, 0); break;
    case 'tpl-del': confirmModal('Borrar entreno', `Se borra <b>${esc(c.name)}</b> de tus guardados. Lo que ya has registrado sigue en el historial.`, () => { t.mine = mine().filter(m => m.id !== c.id); t.mineDraft = null; save(); render(); }, 'Borrar'); break;
  }
});

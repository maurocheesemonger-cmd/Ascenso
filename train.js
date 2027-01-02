/* Ascenso · Entreno a medida (protocolo de Miguel)
 * Movilidad diaria, sesiones S1-S5 en orden, EMOM con temporizador, pilares e hitos,
 * reto mensual editable, restricciones, cues y modos (viaje, vuelta de parón, poco tiempo).
 * Todo el estado vive en S.train. Usa utilidades globales de app.js.
 */
'use strict';

/** Tiempo transcurrido, con horas solo si las hay. */
const elapsed = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ':' : ''}${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`; };

/* ======================= Plan base (protocolo de Miguel, sep 2026) ======================= */
const TR_PLAN_VERSION = '2026-12-17';
const TR_MOBILITY = [
  { id: 'breath_lumbar', name: 'Respiración con expansión lumbar', rx: '10 respiraciones', setup: 'Objeto (balón, ladrillo) a la altura del abdomen-pelvis.', cues: ['Todo por la nariz', 'Costillas cerradas: el aire va a la lumbar, no al ombligo', 'Tiene que costar inhalar y exhalar'] },
  { id: 'breath_anterior', name: 'Respiración con expansión anterior', rx: '10 respiraciones', setup: 'Boca arriba, piernas flexionadas (o 90/90 contra la pared), kettlebell sobre el esternón.', cues: ['El aire empuja el peso hacia arriba, no hacia delante', 'Libera la parte delantera para ganar movilidad en la espalda alta'] },
  { id: 'foam_lateral', name: 'Foam roller lateral', rx: '2 min por lado', setup: 'De lado, foam entre costillas y cadera (cuadrado lumbar).', cues: ['Si pincha, es una zona comprimida'] },
  { id: 'foam_hinge', name: 'Foam roller en la charnela dorsal', rx: '2-4 min', setup: 'Foam en el punto donde el toe touch marca un pico en la columna.', cues: ['Aperturas y cierres; se pueden añadir giros', 'Inhala al ir atrás, exhala al volver', 'No compenses con costillas ni sacando el culo: se mueven las costillas de atrás'] },
  { id: 'pullover_foam', name: 'Pull-over con peso sobre el foam', rx: '3×8 controladas, pausa atrás', setup: 'Mismo punto del foam, brazos estirados con peso.', cues: ['Busca rotación externa del hombro', 'No dobles codos ni subas costillas', 'Siente el dorsal; al principio el rango será corto'] },
];
const TR_PRE = {
  legs: { id: 'pre_legs', name: 'Wall sit', rx: '45 s con brazos estirados arriba', cues: ['Rodillas detrás de los talones', 'Sin apoyar la lumbar en la pared', 'Intenta alcanzar hacia delante sin hundir los brazos'] },
  torso: { id: 'pre_torso', name: 'Banda en zancada', rx: '2×15-20: empuje brazo derecho / tracción brazo izquierdo', cues: ['Gira el tronco hacia el lado contrario al del empuje', 'En tracción manda el lado izquierdo'] },
};
const TR_SESSIONS = [
  { id: 'S1', name: 'Empuje + dominadas (más volumen)', required: true, pre: 'torso',
    main: [
      { id: 'pull_up_emom_volume', pillar: 'pull', name: 'Dominadas EMOM', emom: { dur: 10, int: 2, reps: 2 }, note: 'Más volumen, menos intensidad', cues: ['Activa las escápulas antes de tirar', 'En tracción, foco en el lado izquierdo'] },
      { id: 'bench_emom_a', pillar: 'bench', name: 'Press banca EMOM', emom: { dur: 10, int: 1, reps: 5 }, note: 'Carga de la semana', cues: ['Empuje escapular consciente', 'Técnica intacta, sin llegar al fallo'] },
    ],
    post: [
      { id: 'triceps_isolation', name: 'Tríceps aislado', rx: '15 repeticiones que cuesten', note: 'Patadas, anillas, flexiones de tríceps o unilateral con banda', cues: ['Hombro atrás y abierto, nunca adelantado'] },
      { id: 'handstand_wall', name: 'Pino contra pared', rx: '3×30 s', cues: ['Rotación externa para subir los brazos, sin compensar con la lumbar'] },
    ] },
  { id: 'S2', name: 'Tracción unilateral + fondos + pierna unilateral', required: true, pre: 'legs',
    main: [
      { id: 'ring_dip_row_superset', pillar: 'dips', name: 'Fondos en anillas + remo unilateral', rx: 'Superserie, 4 rondas', note: 'Remo: foco en el lado izquierdo', cues: ['Cuádriceps apretados, cuello firme', 'Empuje escapular consciente'] },
      { id: 'split_squat_pnm', name: 'Zancada o búlgara PNM', rx: '3×10-12 por lado', cues: ['Rodilla-costilla', 'Pies alineados, sin rotación externa', 'Vigila que la rodilla no se vaya hacia dentro'] },
      { id: 'single_leg_rdl', name: 'Peso muerto a una pierna', rx: '3×10-12 por lado', note: 'En zancada, con pie trasero elevado o con el pie en el aire', cues: ['Unilateral: nunca bilateral cargado'] },
      { id: 'explosive_jumps', name: 'Saltos explosivos', rx: '3×5', cues: [] },
    ],
    post: [] },
  { id: 'S3', name: 'Empuje + dominadas (más intensidad)', required: true, pre: 'torso',
    main: [
      { id: 'pull_up_emom_intensity', pillar: 'pull', name: 'Dominadas EMOM', emom: { dur: 10, int: 1, reps: 1 }, note: 'Mismo volumen total, se nota más intenso', cues: ['Activa las escápulas antes de tirar'] },
      { id: 'bench_emom_b', pillar: 'bench', name: 'Press banca EMOM', emom: { dur: 10, int: 1, reps: 5 }, note: 'Misma carga que S1, sin tocarla', cues: ['Empuje escapular consciente'] },
    ],
    post: [
      { id: 'triceps_isolation', name: 'Tríceps aislado', rx: '15 repeticiones que cuesten', cues: ['Hombro atrás y abierto, nunca adelantado'] },
      { id: 'handstand_wall', name: 'Pino contra pared', rx: '3×30 s', cues: [] },
    ] },
  { id: 'S4', name: 'Explosividad + rangos amplios', required: true, pre: 'legs',
    main: [
      { id: 'pull_up_emom_band', pillar: 'pull', name: 'Dominadas EMOM con banda', emom: { dur: 10, int: 2, reps: 4 }, note: 'Con banda elástica: sube el volumen, baja la intensidad', cues: ['Activa las escápulas antes de tirar'] },
      { id: 'hip_opening_hinge', name: 'Apertura de caderas y bisagra en rangos amplios', rx: 'Ambos lados (sin series fijadas)', cues: ['Pies al frente, piernas separadas', 'Foco en la cadera, sin compensar con la lumbar'] },
      { id: 'light_squat_jump', name: 'Sentadilla ligera con salto', rx: '3×10', cues: ['Que el tronco no se tumbe'] },
    ],
    post: [
      { id: 'endurance_closer', name: 'Cierre de resistencia', rx: '15-20 repeticiones de algo, o 40 s de trabajo', cues: [] },
    ] },
  { id: 'S5', name: 'Opcional: tercer día de banca + libre', required: false,
    main: [
      { id: 'bench_emom_c', pillar: 'bench', name: 'Press banca EMOM', emom: { dur: 10, int: 1, reps: 5 }, note: 'Misma carga que S1 y S3', cues: [] },
      { id: 'ring_dip_row_superset_light', pillar: 'dips', name: 'Fondos en anillas + remo unilateral', rx: 'Superserie, 3-4 rondas', note: 'Remo: foco en el lado izquierdo', cues: [] },
    ],
    post: [
      { id: 'free_block', name: 'Libre', rx: 'Mace, flow, kettlebell: lo que apetezca', cues: [] },
    ] },
];
const TR_RETURN = { id: 'R', name: 'Día de vuelta de parón', required: false,
  main: [
    { id: 'ret_breath', name: 'Respiración extra', rx: '5 min tranquilos', cues: ['Todo por la nariz'] },
    { id: 'ret_light', name: 'Movimiento ligero sin carga', rx: 'Molino sin peso, zancadas, kettlebell de hasta 6 kg', cues: ['Hoy no hay EMOM ni pino'] },
  ], post: [] };
const TR_ORDER = ['S1', 'S2', 'S3', 'S4', 'S5'];
const TR_DAYS = [['mon', 'L'], ['tue', 'M'], ['wed', 'X'], ['thu', 'J'], ['fri', 'V'], ['sat', 'S'], ['sun', 'D']];
const TR_CHALLENGE = { title: 'Reto de septiembre · semana 1', sample: true, days: {
  mon: { format: 'AMRAP 8 min', items: [{ name: '5 sentadillas', video: 'https://youtu.be/P8mRvcSOc-Q' }, { name: '5 flexiones', video: 'https://youtu.be/uMwIY4EQitM' }, { name: '20 escaladores', video: 'https://youtu.be/QSvEFsruUZo' }] },
  tue: { format: 'EMOM 8 min', items: [{ name: 'Minuto impar: 20 mountain climbers + 5 burpees', video: 'https://youtube.com/shorts/RY00MfjSP58' }, { name: 'Minuto par: 30 s wall sit', video: 'https://youtube.com/shorts/TXoGBuYIl58' }] },
  wed: { format: 'AMRAP 8 min', items: [{ name: '14 zancadas alternando lado', video: 'https://youtube.com/shorts/VjB8fH-NkRU' }, { name: '10 escaladores', video: 'https://youtu.be/QSvEFsruUZo' }, { name: '6 flexiones lagarto', video: 'https://youtube.com/shorts/OId0FG1bnew' }] },
  thu: { format: 'EMOM 10 min', items: [{ name: 'Minuto impar: 20 skipping', video: 'https://youtu.be/3Y0M2fDqkgA' }, { name: 'Minuto par: 20 sidekicks', video: 'https://youtu.be/e-9PP55zP-w' }] },
  fri: { format: 'Tabata alternando', items: [{ name: 'Kettlebell swing', video: 'https://youtu.be/T_-CLWtN74Y' }, { name: 'Front kick', video: 'https://youtu.be/FyH6fOntSO8' }] },
  sat: { format: 'AMRAP 10 min', items: [{ name: '10 flexiones lagarto', video: 'https://youtube.com/shorts/OId0FG1bnew' }, { name: '10 cambios en zancada', video: 'https://youtube.com/shorts/ksb1om3J3Vs' }, { name: '10 sentadillas con salto', video: 'https://youtu.be/cRzY3Sc_PbU' }] },
  sun: { format: 'Tabata alternando', items: [{ name: 'Remos en anillas', video: 'https://youtube.com/shorts/PxNQTgJNcpk' }, { name: 'Escaladores', video: 'https://youtu.be/QSvEFsruUZo' }] },
} };
const TR_GUIDE = {
  why: 'Sacro en plano y pelvis en retroversión: la bisagra de cadera no entra bien y la presión se va a la lumbar.',
  forbidden: ['Sentadilla trasera con barra (bilateral cargada)', 'Peso muerto con las dos piernas y carga'],
  allowed: ['Sentadilla goblet', 'Sentadilla sumo', 'Sentadilla zercher (carga siempre delante)'],
  rules: ['Unilateral primero.', 'En tracción, foco en el lado izquierdo: descomprime el derecho.', 'Adaptabilidad, no rectitud: trabaja en tu rango real controlado y amplíalo poco a poco, sin compensar.', 'La fuerza va siempre antes del reto: los EMOM piden técnica limpia y cuerpo fresco.'],
  focus: ['Rotación interna de cadera limitada en los dos lados', 'Pie derecho girado hacia fuera; compresión dorsal/lumbar derecha', 'Peso adelantado, espalda alta cargada, hombros hacia dentro', 'Sentadilla a una pierna: rodilla hacia dentro y poca estabilidad', 'Plancha y fondos: falta empuje escapular consciente'],
  cues: ['Dominadas: activa las escápulas antes de tirar.', 'Plancha, fondos y flexiones: cuádriceps apretados, cuello firme, empuje escapular consciente.', 'Sentadilla: que el tronco no se tumbe; pies alineados; la carga delante ayuda a ir vertical.', 'Zancada y búlgara: rodilla-costilla; vigila que la rodilla no se vaya hacia dentro.', 'Tríceps: hombro atrás y abierto, nunca adelantado.', 'Hombros: rotación externa para subir los brazos, sin compensar con la lumbar.'],
  pending: ['Test de dorsiflexión de tobillo con Miguel', 'Mandar vídeos a Miguel: zancada/búlgara PNM de frente, pull-over con foam, peso muerto a una pierna', 'Replanificar cuando cambie el reto mensual'],
};
// Palabras que avisan de un ejercicio prohibido por Miguel.
const TR_FORBIDDEN_RE = /(sentadilla\s+trasera|back\s*squat|sentadilla\s+con\s+barra\s+(a|en)\s+la\s+espalda|peso\s+muerto(?!.*(una\s+pierna|unilateral|a\s+una)))/i;

const TR_MILESTONES = [
  { id: 'pull10', pillar: 'pull', label: '10 dominadas', xp: 250, test: t => t.pull.max >= 10 },
  { id: 'dips20', pillar: 'dips', label: '20 fondos en anillas', xp: 250, test: t => t.dips.max >= 20 },
  { id: 'bench90', pillar: 'bench', label: 'Banca 90 kg (1 rep)', xp: 300, test: t => t.bench.rm >= 90 },
  { id: 'bench100', pillar: 'bench', label: 'Banca 100 kg (1 rep)', xp: 500, test: t => t.bench.rm >= 100 },
  { id: 'benchbw', pillar: 'bench', label: '1 rep con tu peso corporal', xp: 500, test: t => t.body && t.bench.rm >= t.body },
  { id: 'muscleup', pillar: 'pull', label: '1 muscle up', xp: 600, manual: true },
];
const TR_XP = { mobility: 20, walk: 10, sprints: 15, pill: 20, pr: 50, sessionBase: 40, perItem: 8, cleanEmom: 10, cap: 180 };
const TR_MODES = {
  normal: { name: 'Normal', icon: '◆' },
  short: { name: 'Poco tiempo', icon: '◷' },
  travel: { name: 'Viaje', icon: '✈' },
  return: { name: 'Vuelta de parón', icon: '↺' },
};

/* ======================= Estado ======================= */
const clone = o => JSON.parse(JSON.stringify(o));
function trDefault() {
  return {
    v: 1, planVersion: TR_PLAN_VERSION, reviewed: false,
    plan: clone(TR_SESSIONS),
    bench: { kg: 55, rm: 75, step: 2, hist: [{ date: '2026-08-24', kg: 50 }, { date: '2026-08-31', kg: 53 }, { date: '2026-09-07', kg: 55 }], rmHist: [{ date: '2026-08-17', kg: 75 }], decidedWeek: null, ctrl: false },
    pull: { max: 4, hist: [{ date: '2026-08-17', reps: 4 }] },
    dips: { max: 8, hist: [{ date: '2026-08-17', reps: 8 }] },
    body: null,
    mode: 'normal', skipS5: null,
    mob: {}, walk: {}, sprint: {}, pill: {},
    logs: [], active: null,
    challenge: clone(TR_CHALLENGE),
    pending: {}, ms: {},
  };
}
function T() {
  if (!S.train) { S.train = trDefault(); if (S.workout) S.workout = null; }
  return S.train;
}
const tr = () => T();
const tw = () => weekStart(today());
const dayKey = d => TR_DAYS[(parseDate(d).getDay() + 6) % 7][0];
const isWeekday = d => { const g = parseDate(d).getDay(); return g >= 1 && g <= 5; };
const sessionDef = id => id === 'R' ? TR_RETURN : tr().plan.find(s => s.id === id);
const mobDone = d => { const m = tr().mob[d] || {}; return TR_MOBILITY.filter(x => m[x.id]).length; };
const mobComplete = d => !!(tr().mob[d] || {}).done;

/* ======================= Secuencia de sesiones ======================= */
// seqFrom: al empezar una temporada, el orden arranca otra vez en la S1.
function lastSession() { const t = tr(); return t.logs.find(l => TR_ORDER.includes(l.session) && !(l.date < t.seqFrom)); }
function nextSessionId() {
  const t = tr();
  if (t.mode === 'return') return 'R';
  const last = lastSession();
  if (!last) return 'S1';
  if (last.session === 'S4') {
    const sameWeek = weekStart(last.date) === tw();
    if (sameWeek && isWeekday(today()) && t.skipS5 !== tw()) return 'S5';
    return 'S1';
  }
  if (last.session === 'S5') return 'S1';
  return TR_ORDER[TR_ORDER.indexOf(last.session) + 1];
}
const daysSinceTraining = () => { const l = tr().logs[0]; return l ? diffDays(l.date, today()) : null; };

/* ======================= Items de una sesión (según modo) ======================= */
function sessionItems(def, mode) {
  const out = { pre: def.pre ? [TR_PRE[def.pre]] : [], main: [], post: [] };
  for (const it of def.main) {
    let x = { ...it };
    if (mode === 'travel' && it.pillar === 'bench') x = { ...it, name: 'Flexiones EMOM (en vez de banca)', travel: true, note: 'Mantener el patrón de empuje, sin subir carga', pillar: 'push' };
    if (mode === 'travel' && it.pillar === 'dips') x.note = 'Solo si llevas anillas de viaje. ' + (it.note || '');
    if (mode === 'travel' && it.pillar === 'pull') x.note = 'Con lo que haya: barra, rama, anillas de viaje. ' + (it.note || '');
    if (mode === 'return' && it.emom) continue;
    out.main.push(x);
  }
  for (const it of def.post) {
    if (mode === 'return' && it.id === 'handstand_wall') continue;
    out.post.push({ ...it, optional: mode === 'short' });
  }
  return out;
}
const emomTotal = e => Math.floor(e.dur / e.int) * e.reps;
function rxText(it) {
  if (it.emom) return `${it.emom.dur} min · ${it.emom.reps} rep${it.emom.reps > 1 ? 's' : ''} cada ${it.emom.int === 1 ? 'minuto' : it.emom.int + ' min'} · ${emomTotal(it.emom)} en total`;
  return it.rx || '';
}
function benchLoadToday() {
  const b = tr().bench;
  if (b.ctrl) { const lo = Math.max(0, lastCleanBench() - 2); return { kg: lastCleanBench(), text: `Sesión de control: ${lo}-${lastCleanBench()} kg` }; }
  return { kg: b.kg, text: `${b.kg} kg (carga de la semana)` };
}
function lastCleanBench() {
  for (const l of tr().logs) for (const r of Object.values(l.items || {})) if (r.pillar === 'bench' && r.emom && r.emom.rate !== 'hard' && r.emom.kg) return r.emom.kg;
  return tr().bench.kg;
}

/* ======================= Movilidad, caminata, sprints, píldora ======================= */
function toggleMob(id) {
  const t = tr(), d = today(), m = (t.mob[d] ||= {});
  m[id] = !m[id];
  if (!m.done && TR_MOBILITY.every(x => m[x.id])) completeMob();
  save(); render();
}
function completeMob(all) {
  const t = tr(), d = today(), m = (t.mob[d] ||= {});
  if (all) TR_MOBILITY.forEach(x => { m[x.id] = true; });
  if (m.done) return;
  m.done = true;
  gainXP(TR_XP.mobility, 'cuerpo', 1, true);
  addEvent('Movilidad diaria completada', 'up');
  const h = S.habits.find(x => /movilidad/i.test(x.name) && activeHabits(d).some(a => a.id === x.id) && !dayLog(d).done[x.id]);
  const extra = h ? creditHabit(h.id, 12) : '';
  systemModal('MOVILIDAD COMPLETADA', `<div class="big">12 min</div><p class="muted">Racha de movilidad: ${mobStreak()} días</p>${extra}<p class="xp-chip">+${TR_XP.mobility} XP · Cuerpo +1</p>`);
}
function mobStreak() {
  let n = 0, d = today();
  if (!mobComplete(d)) d = addDays(d, -1);
  while (mobComplete(d) || inTruce(d)) { if (mobComplete(d)) n++; d = addDays(d, -1); }
  return n;
}
function toggleDaily(kind) {
  const t = tr(), d = today();
  const on = !t[kind][d];
  t[kind][d] = on;
  const xp = { walk: TR_XP.walk, sprint: TR_XP.sprints, pill: TR_XP.pill }[kind];
  const label = { walk: 'Caminata', sprint: 'Sprints', pill: 'Píldora del reto' }[kind];
  gainXP(on ? xp : -xp, 'cuerpo', kind === 'walk' ? 0 : (on ? 1 : -1));
  if (on) addEvent(`${label} hecha`, 'up');
  if (t.active && kind === 'pill') t.active.pill = on;
  save(); render();
}
const weekCountOf = kind => { const ws = tw(); return Object.entries(tr()[kind]).filter(([d, v]) => v && d >= ws).length; };

/* ======================= Sesión en curso ======================= */
function startSession(id) {
  const t = tr();
  unlockAudio();
  t.active = { session: id, mode: t.mode, startAt: Date.now(), items: {}, pre: false, pill: !!t.pill[today()] };
  save(); render(); window.scrollTo(0, 0);
}
function itemRec(it) { const a = tr().active; return (a.items[it.id] ||= { name: it.name, pillar: it.pillar || null, done: false, sets: [] }); }
function findItem(id) {
  const a = tr().active; if (!a) return null;
  const its = sessionItems(sessionDef(a.session), a.mode);
  return [...its.pre, ...its.main, ...its.post].find(x => x.id === id);
}
function toggleItem(id) { const it = findItem(id); if (!it) return; const r = itemRec(it); r.done = !r.done; save(); render(); }
function addTrSet(id) {
  const it = findItem(id); if (!it) return;
  const reps = Math.round(+document.getElementById(`tr-reps-${id}`).value || 0);
  const kg = +document.getElementById(`tr-kg-${id}`).value || 0;
  if (!reps) { toast('Pon las repeticiones', true); return; }
  const r = itemRec(it); r.sets.push({ reps, kg }); r.done = true;
  save(); render();
}
function finishSession() {
  const t = tr(), a = t.active, def = sessionDef(a.session);
  const recs = Object.values(a.items);
  const doneN = recs.filter(r => r.done).length + (a.pre ? 1 : 0) + (a.pill ? 1 : 0);
  if (!doneN) { toast('Marca al menos un ejercicio', true); return; }
  const minutes = Math.max(1, Math.round((Date.now() - a.startAt) / 60000));
  const clean = recs.filter(r => r.emom && r.emom.rate !== 'hard' && r.emom.rounds >= r.emom.of).length;
  const xp = Math.min(TR_XP.cap, TR_XP.sessionBase + (def.required ? 20 : 0) + doneN * TR_XP.perItem + clean * TR_XP.cleanEmom);
  const its = sessionItems(def, a.mode);
  const allDone = [...its.main].every(it => a.items[it.id]?.done);
  const habitId = document.getElementById('tr-habit')?.value || '';
  t.logs.unshift({ id: uid(), date: today(), session: a.session, mode: a.mode, minutes, items: a.items, pre: a.pre, pill: a.pill, xp });
  t.logs = t.logs.slice(0, 400);
  t.active = null;
  if (a.session === 'R') { t.mode = 'normal'; t.bench.ctrl = true; }
  else if (recs.some(r => r.pillar === 'bench' && r.emom)) t.bench.ctrl = false;
  S.stats.workouts++;
  const L = dayLog(today()); L.workoutMin = (L.workoutMin || 0) + minutes;
  gainXP(xp, 'cuerpo', 2, true);
  const pulls = recs.filter(r => r.pillar === 'pull' && r.emom).reduce((n, r) => n + (r.emom.total || 0), 0);
  hitMuBoss(pulls, `Entreno ${a.session}: ${pulls} dominadas`);
  if (allDone) gainXP(0, 'disciplina', 1, true);
  addEvent(`Entreno ${a.session}: ${minutes} min`, 'up');
  const extra = creditHabit(habitId, minutes);
  const tip = a.session === 'R' ? '<p class="muted">Próxima banca: sesión de control sobre tu última carga limpia. Luego vuelves a la progresión normal.</p>' : '';
  systemModal(`${a.session === 'R' ? 'VUELTA' : a.session} COMPLETADA`, `<div class="big">${esc(def.name)}</div><p>${minutes} min · ${doneN} bloques${clean ? ` · ${clean} EMOM limpio${clean > 1 ? 's' : ''}` : ''}</p>${tip}${extra}<p class="xp-chip">+${xp} XP · Cuerpo +2${allDone ? ' · Disciplina +1' : ''}</p>`);
  save(); render();
}

/* ======================= EMOM ======================= */
let emomWake = null;
function startEmom(id) {
  const it = findItem(id); if (!it?.emom) return;
  unlockAudio();
  const now = Date.now();
  tr().active.emom = { id, name: it.name, pillar: it.pillar, dur: it.emom.dur, int: it.emom.int, reps: it.emom.reps, startAt: now + 10000, lastRound: 0 };
  navigator.wakeLock?.request('screen').then(w => { emomWake = w; }).catch(() => {});
  save(); renderEmom();
}
function emomState(e, now = Date.now()) {
  const rounds = Math.floor(e.dur / e.int), intMs = e.int * 60000, el = now - e.startAt;
  if (el < 0) return { phase: 'prep', left: -el, rounds };
  if (el >= rounds * intMs) return { phase: 'end', rounds, round: rounds };
  const round = Math.floor(el / intMs) + 1;
  return { phase: 'run', round, rounds, left: intMs - (el % intMs), total: e.dur * 60000 - el };
}
function renderEmom() {
  const root = document.getElementById('emom-root');
  const e = tr().active?.emom;
  if (!e) { root.innerHTML = ''; return; }
  const st = emomState(e);
  if (st.phase === 'end' || e.stopped) {
    const done = e.stopped ? e.doneRounds : st.rounds;
    const kg = e.pillar === 'bench' ? benchLoadToday().kg : '';
    root.innerHTML = `<div class="emom"><div class="emom-box"><p class="sys-title">EMOM terminado</p>
      <div class="emom-big">${done}<small>/${st.rounds}</small></div><p class="muted" style="text-align:center">rondas</p>
      <label class="f">Repeticiones totales</label><input class="input" id="em-total" type="number" inputmode="numeric" value="${done * e.reps}">
      ${e.pillar === 'bench' ? `<label class="f">Carga usada (kg)</label><input class="input" id="em-kg" type="number" inputmode="decimal" step="0.5" value="${kg}">` : ''}
      <label class="f">¿Cómo salió?</label>
      <div class="emom-rate"><button class="btn ghost" data-tr="em-rate" data-v="easy">Fácil</button><button class="btn" data-tr="em-rate" data-v="clean">Limpio</button><button class="btn red" data-tr="em-rate" data-v="hard">Costó / técnica rota</button></div>
      <p class="muted small">${e.pillar === 'bench' ? 'Si las 10 rondas salen limpias (técnica intacta, sin fallo), la semana que viene toca subir.' : e.pillar === 'pull' ? 'Si 1 rep/min en S3 se vuelve fácil, toca pasar a 2 reps/min.' : ''}</p></div></div>`;
    return;
  }
  const cls = st.phase === 'prep' ? 'prep' : '';
  root.innerHTML = `<div class="emom ${cls}"><div class="emom-box">
    <div class="row between"><p class="sys-title">${esc(e.name)}</p><span class="muted small">${e.dur} min</span></div>
    <div class="emom-round" id="em-round">${st.phase === 'prep' ? 'PREPÁRATE' : `RONDA ${st.round}/${st.rounds}`}</div>
    <div class="emom-big" id="em-left">${mmss(st.left)}</div>
    <div class="emom-do" id="em-do">${st.phase === 'prep' ? 'Empieza en unos segundos' : `Haz <b>${e.reps}</b> rep${e.reps > 1 ? 's' : ''} y descansa lo que quede`}</div>
    <div class="emom-dots">${Array.from({ length: st.rounds }, (_, i) => `<i class="${st.phase === 'run' && i < st.round - 1 ? 'done' : st.phase === 'run' && i === st.round - 1 ? 'cur' : ''}"></i>`).join('')}</div>
    ${e.pillar === 'bench' ? `<p class="emom-load">${esc(benchLoadToday().text)}</p>` : ''}
    <button class="btn ghost block" data-tr="em-stop">Parar aquí</button></div></div>`;
}
function tickEmom() {
  const e = tr().active?.emom;
  if (!e || e.stopped) return;
  const st = emomState(e);
  if (st.phase === 'end') { if (!e.ended) { e.ended = true; beep(3); save(); } renderEmom(); return; }
  if (st.phase === 'run' && st.round !== e.lastRound) { e.lastRound = st.round; beep(st.round === 1 ? 2 : 1); save(); renderEmom(); return; }
  const l = document.getElementById('em-left'); if (l) l.textContent = mmss(st.left);
  if (!document.querySelector('.emom')) renderEmom();
}
function stopEmom() {
  const e = tr().active.emom, st = emomState(e);
  e.stopped = true; e.doneRounds = st.phase === 'prep' ? 0 : Math.max(0, st.round - 1);
  save(); renderEmom();
}
function rateEmom(rate) {
  const a = tr().active, e = a.emom;
  const it = findItem(e.id);
  const rounds = e.stopped ? e.doneRounds : Math.floor(e.dur / e.int);
  const total = Math.max(0, Math.round(+document.getElementById('em-total').value || 0));
  const kg = e.pillar === 'bench' ? (+document.getElementById('em-kg').value || 0) : 0;
  const r = itemRec(it);
  r.done = true;
  r.emom = { rounds, of: Math.floor(e.dur / e.int), reps: e.reps, total, rate, kg, int: e.int };
  a.emom = null;
  emomWake?.release?.(); emomWake = null;
  document.getElementById('emom-root').innerHTML = '';
  if (it.pillar === 'pull' && a.session === 'S3' && rate === 'easy' && it.emom.reps === 1) {
    systemModal('PROGRESIÓN', '<p>1 rep por minuto te ha salido fácil. Según el plan, toca pasar a <b>2 reps por minuto</b> en S3.</p><button class="btn block" data-tr="pull-up-s3">Subir S3 a 2 reps/min</button>');
  }
  save(); render();
}

/* ======================= Pilares ======================= */
function benchSuggestion() {
  const t = tr(), ws = tw(), prev = addDays(ws, -7);
  if (t.bench.decidedWeek === ws) return null;
  const recs = t.logs.filter(l => l.date >= prev && l.date < ws).flatMap(l => Object.values(l.items || {})).filter(r => r.pillar === 'bench' && r.emom);
  if (!recs.length) return null;
  const clean = recs.every(r => r.emom.rate !== 'hard' && r.emom.rounds >= r.emom.of);
  return { clean, n: recs.length };
}
function setBench(kg, why) {
  const t = tr();
  kg = Math.round(kg * 2) / 2;
  if (!(kg > 0)) { toast('Carga no válida', true); return; }
  t.bench.kg = kg; t.bench.decidedWeek = tw();
  const h = t.bench.hist, ws = tw();
  if (h.length && weekStart(h.at(-1).date) === ws) h.at(-1).kg = kg; else h.push({ date: today(), kg });
  toast(why || `Carga de banca: ${kg} kg`);
  save(); render();
}
function recordMax(kind) {
  const t = tr();
  const v = +document.getElementById(`tr-max-${kind}`).value || 0;
  if (!(v > 0)) { toast('Pon un número', true); return; }
  if (kind === 'rm') {
    const pr = v > t.bench.rm;
    t.bench.rm = v; t.bench.rmHist.push({ date: today(), kg: v });
    if (pr) { gainXP(TR_XP.pr, 'cuerpo', 1); addEvent(`Récord en banca: ${v} kg`, 'up'); } else toast('Guardado');
  } else if (kind === 'body') {
    t.body = v; toast('Peso corporal guardado');
  } else {
    const p = t[kind], pr = v > p.max;
    p.max = v; p.hist.push({ date: today(), reps: v });
    if (pr) { gainXP(TR_XP.pr, 'cuerpo', 1); addEvent(`Récord en ${kind === 'pull' ? 'dominadas' : 'fondos'}: ${v}`, 'up'); } else toast('Guardado');
    if (kind === 'pull') hitMuBoss(v, `Test de máximo: ${v} dominadas`);
    if (kind === 'pull' && v >= 8 && !t.ms.muNote) { t.ms.muNote = today(); systemModal('NUEVA FASE', '<p>Ya estás en 8 dominadas o más. Según Miguel, a partir de 8-10 limpias toca empezar con <b>transiciones de muscle up</b>.</p>'); }
  }
  checkTrMilestones(); save(); render();
}
function checkTrMilestones() {
  const t = tr();
  for (const m of TR_MILESTONES) {
    if (m.manual || t.ms[m.id] || !m.test(t)) continue;
    t.ms[m.id] = today();
    gainXP(m.xp, 'cuerpo', 3, true);
    addEvent(`Hito: ${m.label}`, 'up');
    systemModal('HITO CONSEGUIDO', `<div class="big">${esc(m.label)}</div><p class="xp-chip">+${m.xp} XP · Cuerpo +3</p>`, 'gold');
  }
}
function manualMilestone(id) {
  const t = tr(), m = TR_MILESTONES.find(x => x.id === id);
  if (t.ms[id]) return;
  t.ms[id] = today(); gainXP(m.xp, 'cuerpo', 3, true); addEvent(`Hito: ${m.label}`, 'up');
  systemModal('HITO CONSEGUIDO', `<div class="big">${esc(m.label)}</div><p class="xp-chip">+${m.xp} XP · Cuerpo +3</p>`, 'gold');
  save(); render();
}

/* ======================= Render ======================= */
const trCue = id => (ui.trCue ||= {})[id];
function cueBlock(it) {
  if (!it.cues?.length && !it.setup) return '';
  return trCue(it.id) ? `<div class="tr-cues">${it.setup ? `<p class="muted small" style="margin:0 0 4px">${esc(it.setup)}</p>` : ''}${(it.cues || []).map(c => `<div>› ${esc(c)}</div>`).join('')}</div>` : '';
}
function trainSection() {
  const t = tr(), v = ui.trv || 'today';
  const tabs = [['today', 'Hoy'], ['mine', 'Míos'], ['pillars', 'Pilares'], ['challenge', 'Reto'], ['guide', 'Guía'], ['hist', 'Historial']];
  const nav = `<div class="tabs range-tabs tr-tabs">${tabs.map(([k, n]) => `<button class="tab ${v === k ? 'on' : ''}" data-tr="view" data-v="${k}">${n}</button>`).join('')}</div>`;
  if (t.active) return t.active.free ? freeActiveView() : activeView();
  const body = { today: todayView, mine: freeView, pillars: pillarsView, challenge: challengeView, guide: guideView, hist: histView }[v]();
  return nav + body;
}
function staleBanner() {
  if (tr().reviewed) return '';
  return `<div class="panel danger"><p class="sys-title">Revisa tus números</p><p style="margin-top:0">Las cargas y repeticiones son de <b>septiembre</b> (banca 55 kg, 1RM 75 kg, 4 dominadas, 8 fondos). Cámbialas en <b>Pilares</b> si ya no están al día.</p>
    <div class="row"><button class="btn sm ghost grow" data-tr="view" data-v="pillars">Ir a Pilares</button><button class="btn sm grow" data-tr="reviewed">Están al día</button></div></div>`;
}
function weekStrip() {
  const ws = tw(), t = tr();
  return `<div class="tr-week">${TR_DAYS.map(([, l], i) => {
    const d = addDays(ws, i);
    const s = t.logs.filter(x => x.date === d).map(logShort).join(' ');
    return `<div class="${d === today() ? 'cur' : ''} ${d > today() ? 'fut' : ''}"><small>${l}</small><b>${s || (d > today() ? '·' : '–')}</b><i class="${mobComplete(d) ? 'on' : ''}" title="Movilidad"></i></div>`;
  }).join('')}</div>`;
}
function modeChips() {
  const t = tr();
  return `<div class="chips">${Object.entries(TR_MODES).map(([k, m]) => `<button class="chip ${t.mode === k ? 'on' : ''}" data-tr="mode" data-v="${k}">${m.icon} ${m.name}</button>`).join('')}</div>
    <p class="muted small" style="margin:8px 0 0">${{
      normal: 'Sesiones en orden, caigan el día que caigan. ¿Perdiste una? No se recupera: sigues con la siguiente.',
      short: 'Los pilares siempre entran. El reto y los accesorios se recortan o se mueven al hueco que quede.',
      travel: 'Banca → flexiones EMOM sin carga. Dominadas y fondos con lo que haya. Sprints en las caminatas. Movilidad innegociable (sin foam, adáptala).',
      return: 'Primer día: movilidad + respiración + movimiento ligero sin carga. Sin EMOM ni pino. La siguiente banca será de control.',
    }[t.mode]}</p>`;
}
function mobilityPanel(compact) {
  const d = today(), m = tr().mob[d] || {}, n = mobDone(d), done = m.done;
  const rows = TR_MOBILITY.map(x => `<div class="tr-row ${m[x.id] ? 'done' : ''}">
      <button class="check" data-tr="mob" data-id="${x.id}">✓</button>
      <div class="grow" data-tr="cue" data-id="${x.id}"><div class="m-name">${esc(x.name)}</div><div class="m-meta">${esc(x.rx)} · <u>cómo</u></div>${cueBlock(x)}</div></div>`).join('');
  return `<div class="panel tr-mob ${done ? 'ok' : ''}"><div class="row between"><p class="sys-title">Movilidad diaria · obligatoria</p><span class="xp-chip">${done ? '✓ hecha' : `${n}/5 · +${TR_XP.mobility}`}</span></div>
    <p class="muted small" style="margin-top:0">12 min, entrenes o no. En día de entreno, antes de todo. La parte de tronco puede ir antes de dormir.${tr().mode === 'travel' ? ' <b>Viaje:</b> sin foam, usa lo que tengas a mano.' : ''} Racha: <b>${mobStreak()}</b> días.</p>
    ${compact && done ? '' : rows}
    ${done ? '' : `<button class="btn sm ghost block" style="margin-top:8px" data-tr="mob-all">Marcar toda como hecha</button>`}</div>`;
}
function todayView() {
  const t = tr(), d = today(), next = nextSessionId(), def = sessionDef(next);
  const gap = daysSinceTraining();
  const sug = benchSuggestion();
  let html = staleBanner();
  if (gap !== null && gap >= 10 && t.mode !== 'return') html += `<div class="panel gold"><p class="sys-title">Vuelta de parón</p><p style="margin-top:0">Llevas ${gap} días sin sesión. Miguel pide volver suave: un día sin carga y la banca de control.</p><button class="btn sm block" data-tr="mode" data-v="return">Activar modo vuelta</button></div>`;
  if (sug && isWeekday(d)) html += sug.clean
    ? `<div class="panel gold"><p class="sys-title">Banca · toca subir</p><p style="margin-top:0">La semana pasada las ${sug.n > 1 ? `${sug.n} sesiones` : 'rondas'} de banca salieron limpias. Sube según los discos que tengas:</p>
       <div class="row"><button class="btn grow" data-tr="bench-up" data-v="2">+2 → ${t.bench.kg + 2} kg</button><button class="btn grow" data-tr="bench-up" data-v="3">+3 → ${t.bench.kg + 3} kg</button></div>
       <button class="btn sm ghost block" style="margin-top:8px" data-tr="bench-keep">Mantener ${t.bench.kg} kg</button></div>`
    : `<div class="panel"><p class="sys-title">Banca</p><p style="margin-top:0">La semana pasada no salió todo limpio: repite <b>${t.bench.kg} kg</b> esta semana.</p><button class="btn sm ghost block" data-tr="bench-keep">Entendido</button></div>`;
  html += `<div class="panel">${weekStrip()}<div style="margin-top:12px">${modeChips()}</div></div>`;
  html += mobilityPanel();
  const pick = ui.trPick || next;
  const pdef = sessionDef(pick);
  const doneToday = t.logs.filter(l => l.date === d);
  html += `<div class="panel tr-next"><div class="row between"><p class="sys-title">${pick === next ? 'Te toca' : 'Elegida'}</p>${doneToday.length ? `<span class="xp-chip">Hoy: ${doneToday.map(l => esc(logName(l))).join(', ')} ✓</span>` : ''}</div>
    <div class="tr-sid">${pick === 'R' ? '↺' : pick}</div><div class="goal-title" style="margin-top:0">${esc(pdef.name)}</div>
    ${!isWeekday(d) && pick !== 'R' ? '<p class="muted small">Fin de semana: normalmente movilidad + caminata (+ píldora del reto si hay hueco).</p>' : ''}
    ${pick === 'S5' ? '<p class="muted small">S5 es opcional. Si no te apetece, salta a S1 la semana que viene.</p>' : ''}
    <div class="tr-preview">${[...sessionItems(pdef, t.mode).main].map(it => `<div>› ${esc(it.name)}${it.emom ? ` <span class="muted">· ${it.emom.dur}′ EMOM</span>` : ''}</div>`).join('')}</div>
    <button class="btn block" style="margin-top:12px" data-tr="start" data-v="${pick}">▶ Empezar ${pick === 'R' ? 'día de vuelta' : pick}</button>
    <div class="chips" style="margin-top:10px">${(t.mode === 'return' ? ['R'] : TR_ORDER).map(s => `<button class="chip ${s === pick ? 'on' : ''}" data-tr="pick" data-v="${s}">${s === 'R' ? '↺' : s}</button>`).join('')}
    ${next === 'S5' ? '<button class="chip" data-tr="skip-s5">Saltar S5</button>' : ''}</div>
    <button class="btn ghost block" style="margin-top:12px" data-fr="open">＋ Hoy me apetece otro entreno</button></div>`;
  html += dailyExtras();
  return html;
}
function pillFor(d) { const c = tr().challenge; return c?.days?.[dayKey(d)]; }
function pillBlock(d, inSession) {
  const p = pillFor(d), t = tr();
  if (!p || !p.items?.length) return inSession ? '' : '<p class="muted small">Hoy no hay píldora en el reto.</p>';
  const on = inSession ? t.active.pill : t.pill[d];
  return `<div class="tr-row ${on ? 'done' : ''}"><button class="check" data-tr="${inSession ? 'pill-s' : 'pill'}">✓</button><div class="grow"><div class="m-name">${esc(p.format)}</div>
    ${p.items.map(i => `<div class="m-meta">› ${esc(i.name)}${i.video ? ` · <a href="${esc(i.video)}" target="_blank" rel="noopener">vídeo</a>` : ''}</div>`).join('')}
    ${inSession && t.active.mode === 'short' ? '<div class="m-meta"><b>Poco tiempo:</b> recórtala o muévela al hueco que quede.</div>' : ''}</div><span class="xp-chip">+${TR_XP.pill}</span></div>`;
}
function dailyExtras() {
  const t = tr(), d = today();
  return `<div class="panel"><p class="sys-title">Cada día</p>
    <div class="tr-row ${t.walk[d] ? 'done' : ''}"><button class="check" data-tr="walk">✓</button><div class="grow"><div class="m-name">Caminata (~1 h)</div><div class="m-meta">También en fin de semana</div></div><span class="xp-chip">+${TR_XP.walk}</span></div>
    <div class="tr-row ${t.sprint[d] ? 'done' : ''}"><button class="check" data-tr="sprint">✓</button><div class="grow"><div class="m-name">Sprints dentro de la caminata</div><div class="m-meta">2 al máximo · 2 medios · 2 suaves · esta semana ${weekCountOf('sprint')}/3 (objetivo 2-3)</div></div><span class="xp-chip">+${TR_XP.sprints}</span></div>
    <p class="sys-title" style="margin-top:12px">Píldora del reto · ${esc(t.challenge?.title || 'sin reto')}</p>${pillBlock(d, false)}</div>`;
}
function itemCard(it, a) {
  const r = a.items[it.id] || {};
  const isBench = it.pillar === 'bench';
  const load = isBench ? `<div class="tr-load">⚖ ${esc(benchLoadToday().text)}</div>` : '';
  const head = `<div class="row between"><div class="grow" data-tr="cue" data-id="${it.id}"><div class="m-name">${esc(it.name)}${it.optional ? ' <span class="small-pill pill">opcional hoy</span>' : ''}</div>
      <div class="m-meta">${esc(rxText(it))}</div>${it.note ? `<div class="m-meta">${esc(it.note)}</div>` : ''}${it.cues?.length ? '<div class="m-meta"><u>cues</u></div>' : ''}</div>
      ${it.id.startsWith('pre_') || it.id.startsWith('ret_') ? '' : `<button class="btn sm ghost" data-tr="edit" data-id="${it.id}" aria-label="Editar">✎</button>`}</div>`;
  if (it.emom) {
    const res = r.emom;
    return `<div class="tr-item ${r.done ? 'done' : ''}">${head}${cueBlock(it)}${load}
      ${res ? `<div class="tr-res">✓ ${res.rounds}/${res.of} rondas · ${res.total} reps${res.kg ? ` · ${res.kg} kg` : ''} · ${{ easy: 'Fácil', clean: 'Limpio', hard: 'Costó' }[res.rate]}</div>` : ''}
      <button class="btn ${res ? 'ghost' : ''} block" style="margin-top:8px" data-tr="emom" data-id="${it.id}">▶ ${res ? 'Repetir' : 'Empezar'} EMOM ${it.emom.dur} min</button></div>`;
  }
  const sets = (r.sets || []).map((s, j) => `<div class="set"><span>${j + 1}</span><span>${s.reps} reps${s.kg ? ` × ${s.kg} kg` : ''}</span><button class="x-btn" data-tr="del-set" data-id="${it.id}" data-j="${j}">✕</button></div>`).join('');
  return `<div class="tr-item ${r.done ? 'done' : ''}">${head}${cueBlock(it)}
    ${sets}
    <div class="row" style="margin-top:8px"><button class="check tr-chk" data-tr="item" data-id="${it.id}">✓</button>
      <input class="input" id="tr-reps-${it.id}" type="number" inputmode="numeric" placeholder="reps" value="${r.sets?.at(-1)?.reps || ''}">
      <input class="input" id="tr-kg-${it.id}" type="number" inputmode="decimal" placeholder="kg" value="${r.sets?.at(-1)?.kg || ''}">
      <button class="btn sm" data-tr="add-set" data-id="${it.id}">＋</button></div></div>`;
}
function activeView() {
  const t = tr(), a = t.active, def = sessionDef(a.session), its = sessionItems(def, a.mode), d = today();
  const sec = (n, title, inner) => inner ? `<div class="tr-sec"><span>${n}</span>${title}</div>${inner}` : '';
  const mobOk = mobComplete(d);
  let n = 1;
  let html = `<div class="panel tr-live"><div class="row between"><p class="sys-title">${a.session === 'R' ? 'Día de vuelta' : a.session} en curso</p><span class="timer" id="tr-time">${elapsed(Date.now() - a.startAt)}</span></div>
    <div class="goal-title" style="margin:0">${esc(def.name)}</div>${a.mode !== 'normal' ? `<span class="pill small-pill">${TR_MODES[a.mode].icon} ${TR_MODES[a.mode].name}</span>` : ''}</div>`;
  html += sec(n++, 'Movilidad', mobOk ? '<div class="tr-item done"><div class="m-name">Movilidad diaria ✓</div></div>' : mobilityPanel(true));
  if (its.pre.length) html += sec(n++, 'Activación', its.pre.map(p => `<div class="tr-item ${a.pre ? 'done' : ''}"><div class="row"><button class="check tr-chk" data-tr="pre">✓</button><div class="grow" data-tr="cue" data-id="${p.id}"><div class="m-name">${esc(p.name)}</div><div class="m-meta">${esc(p.rx)} · <u>cues</u></div>${cueBlock(p)}</div></div></div>`).join(''));
  html += sec(n++, a.session === 'R' ? 'Movimiento suave' : 'Pilares de fuerza', its.main.map(it => itemCard(it, a)).join(''));
  if (a.session !== 'R') html += sec(n++, 'Píldora del reto', pillBlock(d, true) ? `<div class="tr-item">${pillBlock(d, true)}</div>` : '');
  html += sec(n++, a.mode === 'short' ? 'Accesorios (si da tiempo)' : 'Accesorios', its.post.map(it => itemCard(it, a)).join(''));
  html += `<div class="panel"><label class="f" style="margin-top:0">Sumar a la misión (opcional)</label>${habitSelect('tr-habit', h => h.attr === 'cuerpo' || h.unit === 'min')}
    <div class="row" style="margin-top:14px"><button class="btn ghost" data-tr="discard">Descartar</button><button class="btn grow" data-tr="finish">✓ Terminar sesión</button></div></div>`;
  return html;
}
function pillarsView() {
  const t = tr();
  const bar = (v, max) => `<div class="bar"><i style="width:${Math.min(100, v / max * 100)}%"></i></div>`;
  const ms = p => TR_MILESTONES.filter(m => m.pillar === p).map(m => `<div class="step ${t.ms[m.id] ? 'done' : ''}"><span class="check ${m.manual && !t.ms[m.id] ? '' : 'off'}" ${m.manual && !t.ms[m.id] ? `data-tr="ms" data-id="${m.id}"` : ''}>${t.ms[m.id] ? '✓' : ''}</span><span class="grow">${esc(m.label)}</span><span class="xp-chip">+${m.xp}</span></div>`).join('');
  const hist = t.bench.hist.slice(-8);
  const hmax = Math.max(...hist.map(h => h.kg), 1), hmin = Math.min(...hist.map(h => h.kg)) - 5;
  return staleBanner() + `<div class="panel"><div class="row between"><p class="sys-title">Press banca</p><span class="muted small">S1 · S3 · S5</span></div>
      <div class="row"><div class="grow"><div class="tr-big">${t.bench.kg}<small> kg</small></div><div class="muted small">carga del EMOM esta semana (5 reps × 10 min)</div></div>
      <div style="text-align:right"><div class="tr-big">${t.bench.rm}<small> kg</small></div><div class="muted small">1RM</div></div></div>
      ${bar(t.bench.rm, 100)}<div class="muted small">Camino a 100 kg: faltan ${Math.max(0, 100 - t.bench.rm)} kg</div>
      <div class="tr-hist">${hist.map(h => `<div><i style="height:${Math.max(8, (h.kg - hmin) / (hmax - hmin) * 100)}%"></i><small>${h.kg}</small></div>`).join('')}</div>
      <label class="f">Cambiar carga de la semana</label><div class="row"><input class="input" id="tr-bench-kg" type="number" inputmode="decimal" step="0.5" value="${t.bench.kg}"><button class="btn" data-tr="bench-set">Guardar</button></div>
      <label class="f">Nuevo 1RM (test)</label><div class="row"><input class="input" id="tr-max-rm" type="number" inputmode="decimal" step="0.5" placeholder="${t.bench.rm}"><button class="btn" data-tr="max" data-v="rm">Registrar</button></div>
      <p class="muted small">Regla: misma carga toda la semana. Si las 10 rondas salen limpias, sube +2 o +3 kg la siguiente (discos de 1,5 y 2,5). Si no, repite.</p>
      <div style="margin-top:10px">${ms('bench')}</div>
      <label class="f">Tu peso corporal (para el hito)</label><div class="row"><input class="input" id="tr-max-body" type="number" inputmode="decimal" step="0.1" placeholder="${t.body || 'kg'}"><button class="btn ghost" data-tr="max" data-v="body">Guardar</button></div></div>
    <div class="panel"><div class="row between"><p class="sys-title">Dominadas</p><span class="muted small">S1 · S3 · S4</span></div>
      <div class="tr-big">${t.pull.max}<small> máx.</small></div>${bar(t.pull.max, 10)}
      <p class="muted small">El volumen baja durante la semana: S1 2 reps cada 2 min · S3 1 rep/min · S4 4 reps cada 2 min con banda. Cuando S3 sea fácil, pasa a 2 reps/min. Con 8-10 limpias, transiciones de muscle up.</p>
      <label class="f">Nuevo máximo</label><div class="row"><input class="input" id="tr-max-pull" type="number" inputmode="numeric" placeholder="${t.pull.max}"><button class="btn" data-tr="max" data-v="pull">Registrar</button></div>
      <div style="margin-top:10px">${ms('pull')}</div></div>
    <div class="panel"><div class="row between"><p class="sys-title">Fondos en anillas</p><span class="muted small">S2 · S5</span></div>
      <div class="tr-big">${t.dips.max}<small> máx.</small></div>${bar(t.dips.max, 20)}
      <p class="muted small">Superserie con remo a una mano (foco izquierdo). Sube repeticiones antes que dificultad.</p>
      <label class="f">Nuevo máximo</label><div class="row"><input class="input" id="tr-max-dips" type="number" inputmode="numeric" placeholder="${t.dips.max}"><button class="btn" data-tr="max" data-v="dips">Registrar</button></div>
      <div style="margin-top:10px">${ms('dips')}</div></div>
    <div class="panel"><p class="sys-title">Sprints</p><div class="tr-big">${weekCountOf('sprint')}<small>/3 esta semana</small></div>
      <p class="muted small">Dentro de la caminata: 2 al máximo, 2 medios, 2 suaves. Sin progresión: son medicinales. Objetivo: piernas rápidas.</p></div>`;
}
function challengeView() {
  const c = tr().challenge, td = dayKey(today());
  return `<div class="panel gold"><div class="row between"><p class="sys-title">Reto mensual de Miguel</p><button class="btn sm ghost" data-tr="ch-edit">✎ Editar</button></div>
    <div class="goal-title" style="margin-top:0">${esc(c?.title || 'Sin reto')}</div>
    ${c?.sample ? '<p class="muted small">Es el reto de septiembre como ejemplo. Cuando Miguel mande el nuevo, edítalo aquí.</p>' : ''}
    <p class="muted small">Va siempre después de los pilares. En un día sin sesión: movilidad + píldora.</p></div>
    ${TR_DAYS.map(([k, l]) => { const p = c?.days?.[k]; return `<div class="panel ${k === td ? 'tr-today' : ''}"><div class="row between"><p class="sys-title">${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][TR_DAYS.findIndex(x => x[0] === k)]}</p>${k === td ? '<span class="xp-chip">HOY</span>' : ''}</div>
      ${p?.items?.length ? `<b>${esc(p.format)}</b>${p.items.map(i => `<div class="m-meta">› ${esc(i.name)}${i.video ? ` · <a href="${esc(i.video)}" target="_blank" rel="noopener">vídeo</a>` : ''}</div>`).join('')}` : '<p class="muted small">Descanso del reto</p>'}</div>`; }).join('')}`;
}
function challengeModal() {
  const c = tr().challenge || { title: '', days: {} };
  openModal(`<div class="panel"><p class="sys-title">Editar reto mensual</p>
    <label class="f">Nombre</label><input class="input" id="ch-title" value="${esc(c.title)}">
    <p class="muted small">Una línea por ejercicio. Si tiene vídeo, ponlo detrás de una barra: <i>5 flexiones | https://...</i></p>
    ${TR_DAYS.map(([k, l]) => { const p = c.days?.[k] || { format: '', items: [] }; return `<label class="f">${l} · formato</label><input class="input" id="ch-f-${k}" placeholder="AMRAP 8 min, EMOM 10 min…" value="${esc(p.format)}">
      <textarea class="input" id="ch-i-${k}" rows="3" placeholder="Vacío = sin píldora">${esc(p.items.map(i => i.name + (i.video ? ' | ' + i.video : '')).join('\n'))}</textarea>`; }).join('')}
    <div class="row" style="margin-top:14px"><button class="btn ghost grow" data-act="close-modal">Cancelar</button><button class="btn grow" data-tr="ch-save">Guardar</button></div>
    <button class="btn sm ghost block" style="margin-top:8px" data-tr="ch-clear">Empezar reto nuevo en blanco</button></div>`);
}
function saveChallenge(blank) {
  const c = { title: blank ? 'Reto nuevo' : document.getElementById('ch-title').value.trim() || 'Reto del mes', sample: false, days: {} };
  let warn = false;
  for (const [k] of TR_DAYS) {
    if (blank) { c.days[k] = { format: '', items: [] }; continue; }
    const items = document.getElementById(`ch-i-${k}`).value.split('\n').map(s => s.trim()).filter(Boolean).map(line => {
      const [name, video] = line.split('|').map(s => s.trim());
      if (TR_FORBIDDEN_RE.test(name)) warn = true;
      return { name, video: /^https?:\/\//.test(video || '') ? video : '' };
    });
    c.days[k] = { format: document.getElementById(`ch-f-${k}`).value.trim() || (items.length ? 'Píldora' : ''), items };
  }
  tr().challenge = c; closeModal(); save(); render();
  toast(warn ? 'Ojo: hay un ejercicio que Miguel tiene prohibido' : 'Reto guardado', warn);
}
function guideView() {
  const t = tr(), g = TR_GUIDE;
  const list = arr => arr.map(x => `<div class="tr-li">› ${esc(x)}</div>`).join('');
  return `<div class="panel danger"><p class="sys-title">Prohibido</p>${g.forbidden.map(x => `<div class="tr-li tr-no">✕ ${esc(x)}</div>`).join('')}
      <p class="muted small">${esc(g.why)}</p>
      <p class="sys-title" style="margin-top:6px">Sí puedes</p>${g.allowed.map(x => `<div class="tr-li tr-yes">✓ ${esc(x)}</div>`).join('')}</div>
    <div class="panel"><p class="sys-title">Reglas</p>${list(g.rules)}</div>
    <div class="panel"><p class="sys-title">Cues técnicos</p>${list(g.cues)}</div>
    <div class="panel"><p class="sys-title">En qué fijarte</p>${list(g.focus)}</div>
    <div class="panel"><p class="sys-title">Modos</p>
      <div class="tr-li"><b>Viaje:</b> sin barra ni banco. Flexiones EMOM en vez de banca, dominadas y fondos con lo que haya, sprints en las caminatas.</div>
      <div class="tr-li"><b>Vuelta de parón:</b> primer día sin carga ni EMOM ni pino. Banca de control (tras 55 kg: 53-55) y luego progresión normal.</div>
      <div class="tr-li"><b>Sesión perdida:</b> no se recupera acumulando. Sigues por la siguiente. Si un bloque largo no cabe, repártelo en dos días.</div>
      <div class="tr-li"><b>Poco tiempo:</b> los pilares siempre entran; el reto se recorta o se mueve.</div></div>
    <div class="panel"><p class="sys-title">Pendiente con Miguel</p>${g.pending.map((p, i) => `<div class="step ${t.pending[i] ? 'done' : ''}"><button class="check" data-tr="pend" data-id="${i}">✓</button><span class="grow">${esc(p)}</span></div>`).join('')}</div>
    <div class="panel"><p class="sys-title">Plan</p><p class="muted small" style="margin-top:0">Puedes cambiar cualquier ejercicio con ✎ durante la sesión. Si quieres volver a lo que puso Miguel:</p>
      <button class="btn sm ghost block" data-tr="plan-reset">Restaurar sesiones originales</button></div>`;
}
function histView() {
  const t = tr();
  const rows = t.logs.slice(0, 40).map(l => {
    if (l.session === FREE_ID) return freeLogRow(l);
    const b = Object.values(l.items || {}).find(r => r.pillar === 'bench' && r.emom);
    const p = Object.values(l.items || {}).filter(r => r.pillar === 'pull' && r.emom).map(r => r.emom.total)[0];
    return `<div class="log-item"><b>${l.session === 'R' ? '↺' : l.session}</b> · ${fmtDate(l.date)} · ${l.minutes} min${b ? ` · banca ${b.emom.kg || '?'} kg ${b.emom.rate === 'hard' ? '✕' : '✓'}` : ''}${p != null ? ` · ${p} dominadas` : ''}${l.mode !== 'normal' ? ` · ${TR_MODES[l.mode].name}` : ''} <span class="muted">+${l.xp} XP</span></div>`;
  }).join('') || '<p class="muted small">Aún no hay sesiones.</p>';
  const old = (S.workouts || []).slice(0, 10).map(x => `<div class="log-item">⚔ ${fmtDate(x.date)} · ${x.minutes} min · ${x.exercises.length} ejercicios</div>`).join('');
  const mobDays = Object.values(t.mob).filter(m => m.done).length;
  return `<div class="panel"><div class="stats3"><div class="stat"><b>${t.logs.length}</b><span>sesiones</span></div><div class="stat"><b>${mobDays}</b><span>días movilidad</span></div><div class="stat"><b>${Object.values(t.sprint).filter(Boolean).length}</b><span>sprints</span></div></div></div>
    <div class="panel"><p class="sys-title">Sesiones</p>${rows}</div>${old ? `<div class="panel"><p class="sys-title">Registro anterior</p>${old}</div>` : ''}`;
}

/* ======================= Editar ejercicio ======================= */
function editModal(id) {
  const a = tr().active, def = sessionDef(a.session);
  const it = [...def.main, ...def.post].find(x => x.id === id);
  if (!it) return;
  openModal(`<div class="panel"><p class="sys-title">Editar · ${esc(a.session)}</p>
    <label class="f">Ejercicio</label><input class="input" id="ed-name" value="${esc(it.name)}">
    ${it.emom ? `<div class="row"><div class="grow"><label class="f">Minutos</label><input class="input" id="ed-dur" type="number" inputmode="numeric" value="${it.emom.dur}"></div>
      <div class="grow"><label class="f">Cada (min)</label><input class="input" id="ed-int" type="number" inputmode="numeric" value="${it.emom.int}"></div>
      <div class="grow"><label class="f">Reps</label><input class="input" id="ed-reps" type="number" inputmode="numeric" value="${it.emom.reps}"></div></div>`
      : `<label class="f">Series y repeticiones</label><input class="input" id="ed-rx" value="${esc(it.rx || '')}">`}
    <label class="f">Nota</label><input class="input" id="ed-note" value="${esc(it.note || '')}">
    <label class="f">Cues (uno por línea)</label><textarea class="input" id="ed-cues" rows="3">${esc((it.cues || []).join('\n'))}</textarea>
    <p class="muted small">El cambio se guarda en tu plan para las próximas ${esc(a.session)}.${it.pillar === 'bench' ? ' La carga de banca se cambia en Pilares.' : ''}</p>
    <div class="row" style="margin-top:14px"><button class="btn ghost grow" data-act="close-modal">Cancelar</button><button class="btn grow" data-tr="ed-save" data-id="${id}">Guardar</button></div></div>`);
}
function saveEdit(id) {
  const a = tr().active, def = sessionDef(a.session);
  const it = [...def.main, ...def.post].find(x => x.id === id);
  const name = document.getElementById('ed-name').value.trim();
  if (!name) { toast('Pon un nombre', true); return; }
  if (TR_FORBIDDEN_RE.test(name)) { toast('Miguel lo tiene prohibido: carga delante o a una pierna', true); return; }
  it.name = name;
  if (it.emom) {
    const dur = Math.max(1, +document.getElementById('ed-dur').value || it.emom.dur), int = Math.max(1, +document.getElementById('ed-int').value || it.emom.int);
    it.emom = { dur, int: Math.min(int, dur), reps: Math.max(1, +document.getElementById('ed-reps').value || it.emom.reps) };
  } else it.rx = document.getElementById('ed-rx').value.trim();
  it.note = document.getElementById('ed-note').value.trim();
  it.cues = document.getElementById('ed-cues').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (a.items[id]) a.items[id].name = name;
  closeModal(); save(); render(); toast('Ejercicio actualizado');
}

/* ======================= Panel en Misiones ======================= */
function trainTodayPanel() {
  if (!S.startDate) return '';
  const t = tr(), d = today(), n = mobDone(d), next = nextSessionId();
  const logs = t.logs.filter(l => l.date === d);
  const own = logs.filter(l => l.session === FREE_ID), doneToday = logs.filter(l => l.session !== FREE_ID).map(l => l.session);
  const pill = pillFor(d);
  const live = t.active;
  return `<div class="panel tr-mini"><div class="row between"><p class="sys-title">Entreno de hoy</p>${t.mode !== 'normal' ? `<span class="muted small">${TR_MODES[t.mode].icon} ${TR_MODES[t.mode].name}</span>` : ''}</div>
    <div class="tr-row ${mobComplete(d) ? 'done' : ''}" data-act="tool-go" data-t="workout"><span class="check">✓</span><div class="grow"><div class="m-name">Movilidad diaria</div><div class="m-meta">${mobComplete(d) ? 'Hecha' : `${n}/5 · obligatoria · 12 min`}</div></div><span class="xp-chip">+${TR_XP.mobility}</span></div>
    ${own.map(l => `<div class="tr-row done"><span class="check">✓</span><div class="grow"><div class="m-name">${esc(l.name)}</div><div class="m-meta">Entreno propio · ${l.minutes} min</div></div></div>`).join('')}
    ${live ? `<button class="btn block" data-act="tool-go" data-t="workout">● ${live.free ? esc(live.name.trim() || 'Entreno propio') : live.session} en curso · continuar</button>`
      : doneToday.length ? `<div class="tr-row done"><span class="check">✓</span><div class="grow"><div class="m-name">${doneToday.join(' + ')} hecha</div><div class="m-meta">Siguiente: ${next === 'R' ? 'día de vuelta' : next}</div></div></div>`
      : isWeekday(d) || next === 'R' ? `<button class="btn block" data-act="tool-go" data-t="workout">▶ Te toca ${next === 'R' ? 'día de vuelta' : `${next} · ${esc(sessionDef(next).name)}`}</button>`
      : `<p class="muted small" style="margin:6px 0 0">Fin de semana: movilidad + caminata${pill?.items?.length ? ' + píldora del reto si hay hueco' : ''}. La próxima sesión es ${next}.</p>`}
    ${live ? '' : '<button class="btn ghost block" data-fr="open">＋ Entreno propio</button>'}</div>`;
}

/* ======================= Eventos ======================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-tr]');
  if (!el || e.target.closest('a')) return;
  const k = el.dataset.tr, id = el.dataset.id, v = el.dataset.v, t = tr();
  switch (k) {
    case 'view': ui.trv = v; render(); window.scrollTo(0, 0); break;
    case 'mode':
      t.mode = v; ui.trPick = null;
      if (v === 'return') addEvent('Modo vuelta de parón activado');
      save(); render(); break;
    case 'pick': ui.trPick = v; render(); break;
    case 'skip-s5': t.skipS5 = tw(); ui.trPick = null; save(); render(); break;
    case 'reviewed': t.reviewed = true; save(); render(); break;
    case 'mob': toggleMob(id); break;
    case 'mob-all': completeMob(true); save(); render(); break;
    case 'cue': (ui.trCue ||= {})[id] = !ui.trCue[id]; render(); break;
    case 'walk': toggleDaily('walk'); break;
    case 'sprint': toggleDaily('sprint'); break;
    case 'pill': toggleDaily('pill'); break;
    case 'pill-s': toggleDaily('pill'); break;
    case 'start': ui.trPick = null; startSession(v); break;
    case 'pre': t.active.pre = !t.active.pre; save(); render(); break;
    case 'item': toggleItem(id); break;
    case 'add-set': addTrSet(id); break;
    case 'del-set': { const r = t.active.items[id]; r.sets.splice(+el.dataset.j, 1); save(); render(); break; }
    case 'emom': startEmom(id); break;
    case 'em-stop': stopEmom(); break;
    case 'em-rate': rateEmom(v); break;
    case 'edit': editModal(id); break;
    case 'ed-save': saveEdit(id); break;
    case 'finish': finishSession(); break;
    case 'discard': confirmModal('Descartar sesión', 'Se borra la sesión en curso sin dar XP. La secuencia no avanza.', () => { t.active = null; document.getElementById('emom-root').innerHTML = ''; save(); render(); }, 'Descartar'); break;
    case 'bench-up': setBench(t.bench.kg + +v, `Banca sube a ${t.bench.kg + +v} kg esta semana`); break;
    case 'bench-keep': t.bench.decidedWeek = tw(); save(); render(); break;
    case 'bench-set': setBench(+document.getElementById('tr-bench-kg').value); break;
    case 'max': recordMax(v); break;
    case 'ms': confirmModal('Hito', `¿Has conseguido: ${esc(TR_MILESTONES.find(m => m.id === id).label)}?`, () => manualMilestone(id), '¡Sí!'); break;
    case 'pend': t.pending[id] = !t.pending[id]; save(); render(); break;
    case 'ch-edit': challengeModal(); break;
    case 'ch-save': saveChallenge(false); break;
    case 'ch-clear': saveChallenge(true); break;
    case 'pull-up-s3': {
      const s3 = t.plan.find(s => s.id === 'S3'), it = s3.main.find(x => x.pillar === 'pull');
      if (it) it.emom.reps = 2;
      closeModal(); save(); toast('S3: ahora 2 reps por minuto'); render(); break;
    }
    case 'plan-reset': confirmModal('Restaurar plan', 'Las sesiones vuelven a como las puso Miguel. Tus registros, cargas y máximos no se tocan.', () => { t.plan = clone(TR_SESSIONS); save(); render(); toast('Plan restaurado'); }, 'Restaurar'); break;
  }
});

setInterval(() => {
  if (!S.train) return;
  if (S.train.active?.emom) tickEmom();
  const el = document.getElementById('tr-time');
  if (el && S.train.active) el.textContent = elapsed(Date.now() - S.train.active.startAt);
}, 500);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.train?.active?.emom) { renderEmom(); if (!emomWake) navigator.wakeLock?.request('screen').then(w => { emomWake = w; }).catch(() => {}); } });
// Se llama desde app.js al arrancar: si se cerró la app con un EMOM a medias, se vuelve a mostrar.
function initTrain() { if (S.startDate) { tr(); ensureMuBoss(); } if (S.train?.active?.emom) renderEmom(); }

/* ======================= Jefe Muscle up ======================= */
// Jefe físico: pierde 1 HP por cada dominada registrada en Entreno (EMOM de dominadas y tests de máximo).
const MU_HP = 400;
const muBoss = () => S.bosses.find(b => b.kind === 'muscleup' && !b.defeatedAt);
function ensureMuBoss() {
  const t = tr();
  // Si el jefe ya existía con menos vida, se le sube al nuevo máximo sin perder los golpes dados.
  const old = S.bosses.find(b => b.kind === 'muscleup' && !b.defeatedAt && b.maxHp < MU_HP);
  if (old) { old.hp += MU_HP - old.maxHp; old.maxHp = MU_HP; save(); }
  if (t.ms.muBoss) return;
  t.ms.muBoss = today();
  S.bosses.push({ id: uid(), kind: 'muscleup', name: 'Muscle up', belief: 'No soy capaz de subir por encima de la barra', truth: 'Cada dominada me acerca. La barra se queda abajo.', hp: MU_HP, maxHp: MU_HP, evidence: [], createdAt: today(), defeatedAt: null });
  addEvent('Jefe invocado: Muscle up');
  save();
  systemModal('NUEVO JEFE', `${bossArt(muBoss())}<div class="big">Muscle up</div><p>Se derrota a base de <b>dominadas</b>. Cada dominada que registres en Kit › Entreno le quita 1 HP.</p><p class="muted small">Tiene ${MU_HP} HP. Cuentan las de los EMOM de dominadas y las de tus tests de máximo en Pilares.</p>`, 'danger');
}
function hitMuBoss(reps, text) {
  const b = muBoss();
  if (!b || !(reps > 0)) return;
  damageBoss(b, reps, text);
  if (!b.defeatedAt) toast(`−${reps} HP a Muscle up`);
}

/* Ascenso · Senderos: seis retos inspirados en palabras japonesas.
 * Largos (uno a la vez): Shugyo y Hara Hachi Bu. De un día: Seiza, Shokunin y Gaman. Como jefe: Gambaru.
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
  // arco de piedra al que le falta la última pieza
  gambaru: pathSvg('<path d="M4 28V18h6v10zM22 28V18h6v10z" fill="currentColor"/><path d="M4.5 15l3-5.5 5 3.2-2 3.3zM27.5 15l-3-5.5-5 3.2 2 3.3z" fill="currentColor"/><path d="M12.5 3h7l-1.7 6h-3.6z"/>'),
};

/* ======================= Datos ======================= */
const NIGHT_HOUR = 19; // desde esta hora se responden las preguntas de la noche
const PATHS = {
  shugyo: {
    name: 'Shugyo', kind: 'long', stat: 'pathShugyo', days: 100, xp: 500, attr: 'disciplina', color: 'var(--orange)',
    tag: '100 días, una sola tarea', dayXp: 10,
    how: ['Elige una tarea y hazla cada día durante 100 días.', 'Si fallas un día, la cuenta vuelve a cero. Tu mejor marca se guarda.', 'Elige algo que puedas hacer incluso en tu peor día.'],
  },
  hara: {
    name: 'Hara Hachi Bu', kind: 'long', stat: 'pathHara', days: 30, xp: 200, attr: 'cuerpo', color: 'var(--moss)',
    tag: '30 noches parando al 80 %', dayXp: 10,
    how: ['Come despacio y para cuando notes que ya tienes suficiente, no cuando estés lleno.', `Cada noche, desde las ${NIGHT_HOUR}:00, una pregunta: «¿Paraste al 80 %?».`, 'Un «no» no te devuelve a cero: esa noche no suma y ya está. Necesitas 30 noches de «sí».', 'Aquí no se cuentan calorías. Si un día tu cuerpo pide más, come.'],
  },
  seiza: {
    name: 'Seiza', kind: 'day', stat: 'pathSeiza', xp: 20, attr: 'espiritu', color: 'var(--violet)',
    tag: '5 minutos quieto y en silencio',
    how: ['Siéntate con la espalda recta y deja el móvil delante, sin tocarlo.', 'No hay música ni guía: solo tú y el silencio.', 'Si sales de la app, el contador empieza de nuevo.'],
  },
  shokunin: {
    name: 'Shokunin', kind: 'day', stat: 'pathShokunin', xp: 20, attr: 'oficio', color: 'var(--rose)',
    tag: 'Algo aburrido, hecho perfecto',
    how: ['Sin prisa y sin el móvil en la mano.', 'Cuida también lo que nadie va a ver.', 'Al acabar, míralo y corrige un último detalle.'],
  },
  gaman: {
    name: 'Gaman', kind: 'day', stat: 'pathGaman', xp: 40, attr: 'espiritu', color: 'var(--teal)',
    tag: 'Un día entero sin quejarte',
    how: ['Pasa el día sin convertir lo que te cuesta en el problema de los demás.', 'No es tragárselo ni fingir que es fácil. Si necesitas ayuda, pídela: eso no es quejarse.', `Por la noche, desde las ${NIGHT_HOUR}:00, escribes qué te ha costado.`],
  },
  gambaru: {
    name: 'Gambaru', kind: 'boss', stat: 'pathGambaru', attr: 'disciplina', color: 'var(--bad)',
    tag: 'Termina lo que dejaste a medias',
    how: ['Elige algo que empezaste y abandonaste. Se convierte en jefe.', 'Cada avance le quita vida, pero el golpe final solo llega cuando lo terminas de verdad.', 'Solo uno a la vez: hasta que no caiga, no hay otro.'],
  },
};
// Entran en el sorteo de la misión sorpresa con cualquier rango.
const PATH_CHALLENGES = [
  { t: 'Seiza: siéntate 5 minutos quieto y en silencio', a: 'espiritu', c: 'mente', tier: 1, path: 'seiza' },
  { t: 'Shokunin: haz una tarea aburrida con la máxima precisión', a: 'oficio', c: 'incomodidad', tier: 1, path: 'shokunin' },
  { t: 'Gaman: pasa el día entero sin quejarte', a: 'espiritu', c: 'incomodidad', tier: 2, path: 'gaman' },
];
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
const GAMBARU_SIZES = [3, 5, 10, 20]; // avances que calculas necesitar
const GAMBARU_FLOOR = 10;             // vida que solo se quita terminando
const SEIZA_MS = 5 * 60000;

/** active: sendero largo en curso · log: completados · best: mejor marca de Shugyo · gaman/shoku: retos de un día empezados */
const paths = () => (S.paths ||= { active: null, best: 0, log: [], gaman: null, shoku: null });
const isNight = () => new Date().getHours() >= NIGHT_HOUR;
const graceOpen = () => new Date().getHours() < CLOSE_HOUR; // ayer aún se puede marcar
// Al pasar de mañana a tarde o a noche cambian las preguntas: hay que repintar.
const dayPhase = () => isNight() ? 'noche' : graceOpen() ? 'mañana' : 'tarde';
let lastPhase = dayPhase();
const phaseChanged = () => { const f = dayPhase(); if (f === lastPhase) return false; lastPhase = f; return true; };
const pathDone = (id, d) => paths().log.some(x => x.id === id && x.date === d);
const pathSurprise = (id, d) => Object.values(S.surprises).find(s => s.date === d && s.path === id && !s.done && !s.resolved);
const liveGambaru = () => S.bosses.find(b => b.kind === 'gambaru' && !b.defeatedAt);
const howList = p => `<ul class="path-how">${p.how.map(x => `<li>${x}</li>`).join('')}</ul>`;

/** Apunta un sendero completado (como mucho uno igual al día). Devuelve true si es nuevo. */
function recordPath(id, d, text, note = '') {
  if (PATHS[id].kind === 'day' && pathDone(id, d)) return false;
  paths().log.unshift({ id, date: d, text, note });
  S.stats[PATHS[id].stat]++;
  addEvent(`Sendero completado: ${PATHS[id].name}`, 'up');
  return true;
}

/* ======================= Senderos largos ======================= */
function startLong(id, task) {
  const p = paths();
  if (p.active) { toast('Ya tienes un sendero largo en marcha', true); return; }
  p.active = id === 'shugyo' ? { id, task, start: today(), run: 0, last: null, resets: 0 } : { id, start: today(), ans: {} };
  addEvent(`Sendero empezado: ${PATHS[id].name}`);
  save(); closeModal(); render();
  toast(`${PATHS[id].name} en marcha`);
}
/** Días desde el último marcado: 0 hecho hoy, 1 falta hoy, 2 falta también ayer. */
const shugyoGap = a => diffDays(a.last || addDays(a.start, -1), today());
const shugyoLate = a => { const g = shugyoGap(a); return g > 2 || (g === 2 && !graceOpen()); };
const pathsDue = () => { const a = S.paths?.active; return a?.id === 'shugyo' && shugyoLate(a); };
/** Si se ha saltado un día de Shugyo y ya no se puede marcar, la cuenta vuelve a cero. */
function closePaths() {
  const p = paths(), a = p.active;
  if (p.gaman && (p.gaman.date < addDays(today(), -1) || (p.gaman.date < today() && !graceOpen()))) p.gaman = null;
  if (p.shoku && p.shoku.date !== today()) p.shoku = null;
  if (a?.id === 'shugyo' && shugyoLate(a)) resetShugyo(a);
}
function resetShugyo(a) {
  const p = paths(), run = a.run;
  p.best = Math.max(p.best, run);
  Object.assign(a, { run: 0, last: null, start: today() });
  if (!run) return;
  a.resets++;
  addEvent(`Shugyo vuelve a cero (llegaste al día ${run})`, 'down');
  systemModal('SHUGYO · VUELTA A CERO', `<div class="big">Día ${run} → 0</div><p>Faltó un día de <b>${esc(a.task)}</b>.</p><p class="muted">Tu mejor marca es de ${p.best} ${p.best === 1 ? 'día' : 'días'}. Hoy puede ser otra vez el día 1.</p>`, 'danger');
}
function markShugyo(d) {
  const p = paths(), a = p.active, def = PATHS.shugyo;
  if (a?.id !== 'shugyo') return;
  const gap = shugyoGap(a);
  if (d === today() && gap <= 0) { // desmarcar hoy
    a.run--; a.last = a.run ? addDays(d, -1) : null;
    if (!a.run) a.start = d;
    delete dayLog(d).path;
    gainXP(-def.dayXp, def.attr, -1);
  } else {
    if (gap !== diffDays(d, today()) + 1) return; // solo el día que toca
    a.run++; a.last = d;
    dayLog(d).path = `Shugyo · día ${a.run}: ${a.task}`;
    gainXP(def.dayXp, def.attr, 1);
    if (a.run >= def.days) { p.best = Math.max(p.best, a.run); finishLong(`${def.days} días: ${a.task}`); return; }
  }
  save(); render();
}
const haraYes = a => Object.values(a.ans).filter(Boolean).length;
function answerHara(d, yes) {
  const a = paths().active, def = PATHS.hara;
  if (a?.id !== 'hara' || d < a.start) return;
  const first = !(d in a.ans);
  a.ans[d] = yes;
  dayLog(d).path = `Hara Hachi Bu: ${yes ? 'paré al 80 %' : 'no paré al 80 %'}`;
  // El XP es por responder con sinceridad; solo el «sí» acerca al final.
  if (first) gainXP(def.dayXp, def.attr, 1);
  if (haraYes(a) >= def.days) { finishLong(`${def.days} noches al 80 %`); return; }
  save(); render();
}
function finishLong(text) {
  const p = paths(), id = p.active.id, def = PATHS[id];
  p.active = null;
  systemModal('SENDERO COMPLETADO', `<div class="emblem big-emblem on">${PATH_ICONS[id]}</div><div class="big">${def.name}</div><p>${esc(text)}</p><p class="xp-chip">+${def.xp} XP · ${ATTRS[def.attr].name} +10</p>`, 'gold');
  recordPath(id, today(), text);
  gainXP(def.xp, def.attr, 10, true);
  save(); render();
}
function quitLong() {
  const p = paths(), a = p.active;
  if (!a) return;
  if (a.id === 'shugyo') p.best = Math.max(p.best, a.run);
  addEvent(`Sendero abandonado: ${PATHS[a.id].name}`);
  p.active = null;
  save(); render();
}

const pathCells = (n, on) => `<div class="path-cells n${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</div>`;
/** Lo que toca hoy en el sendero largo. Se usa en Misiones y en Kit › Senderos. */
function longToday() {
  const a = paths().active, t = today(), y = addDays(t, -1);
  if (a.id === 'shugyo') {
    const gap = shugyoGap(a), done = gap <= 0;
    if (gap === 2) return `<p style="margin:0 0 10px">Ayer quedó sin marcar: <b>${esc(a.task)}</b>. ¿Lo hiciste?</p>
      <div class="row"><button class="btn ghost grow" data-sd="shugyo-no">No · a cero</button><button class="btn grow" data-sd="shugyo" data-d="${y}">Sí, lo hice</button></div>
      <p class="muted small" style="margin:10px 0 0">Tienes hasta las ${CLOSE_HOUR}:00 para responder.</p>`;
    return `<button class="mission path-mission ${done ? 'done' : ''}" data-sd="shugyo" data-d="${t}"><span class="check">✓</span><span class="grow"><span class="m-name">${esc(a.task)}</span>
      <span class="m-meta">${done ? 'Hecho hoy. Mañana, otra vez.' : `Hoy toca el día ${a.run + 1}`}</span></span><span class="xp-chip">+${PATHS.shugyo.dayXp}</span></button>`;
  }
  const ask = (d, q) => `<p style="margin:0 0 10px">${q}</p><div class="row"><button class="btn grow ${a.ans[d] === false ? '' : 'ghost'}" data-sd="hara" data-d="${d}" data-v="0">No</button><button class="btn grow ${a.ans[d] ? '' : a.ans[d] === false ? 'ghost' : ''}" data-sd="hara" data-d="${d}" data-v="1">Sí</button></div>`;
  if (graceOpen() && y >= a.start && !(y in a.ans)) return ask(y, '<b>¿Paraste ayer al 80 %?</b>');
  if (t in a.ans) return ask(t, `Respondido: <b>${a.ans[t] ? 'hoy paraste al 80 %' : 'hoy no. Mañana será otra noche'}</b>.`);
  if (isNight()) return ask(t, '<b>¿Paraste hoy al 80 %?</b>');
  return `<p class="muted" style="margin:0">Come despacio y para antes de llenarte. Esta noche, desde las ${NIGHT_HOUR}:00, te lo pregunto.</p>`;
}
function longPanel(full) {
  const p = paths(), a = p.active;
  if (!a) return '';
  const def = PATHS[a.id], n = a.id === 'shugyo' ? a.run : haraYes(a);
  return `<div class="panel path-panel" style="--pc:${def.color}"><div class="row between"><p class="sys-title">Sendero · ${def.name}</p><b class="path-num">${n}<small>/${def.days}</small></b></div>
    ${full ? pathCells(def.days, n) : `<div class="mini-bar" style="margin-bottom:12px"><i style="width:${n / def.days * 100}%"></i></div>`}
    ${longToday()}
    ${full ? `<div class="row between" style="margin-top:12px"><span class="muted small">${a.id === 'shugyo' ? `Mejor marca: ${Math.max(p.best, a.run)} · Vueltas a cero: ${a.resets}` : `Noches respondidas: ${Object.keys(a.ans).length}`}</span><button class="link-btn" data-sd="quit">Abandonar</button></div>` : ''}</div>`;
}

/* ======================= Retos de un día ======================= */
/** Cierra un reto de un día: completa la misión sorpresa si era esa o da el XP propio una vez al día. */
function finishDayPath(id, text, note = '', d = today(), extra = '') {
  const def = PATHS[id], sp = pathSurprise(id, d);
  closeModal();
  const fresh = recordPath(id, d, text, note);
  const xp = sp ? sp.xp : fresh ? def.xp : 0;
  systemModal(`${def.name.toUpperCase()} COMPLETADO`, `<div class="emblem big-emblem on">${PATH_ICONS[id]}</div><p>${esc(text)}</p>${xp ? `<p class="xp-chip">+${xp} XP · ${ATTRS[def.attr].name}</p>` : '<p class="muted small">Hoy ya habías ganado el XP de este reto.</p>'}${extra}`, 'gold');
  if (sp) { completeSurprise(sp); return; }
  if (fresh) gainXP(def.xp, def.attr, 2, true);
  save(); render();
}

// --- Seiza
let seiza = null; // { startAt, lastTick, iv, lock, tries, away }
async function seizaLock() {
  let lock = null;
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* sin permiso o sin soporte */ }
  if (!seiza) { lock?.release().catch(() => {}); return; }
  seiza.lock = lock;
  document.getElementById('sz-lock')?.classList.toggle('hidden', !!lock);
}
function startSeiza() {
  unlockAudio(); beep(1);
  seiza = { startAt: Date.now(), lastTick: Date.now(), tries: 1, away: false };
  openModal(`<div class="panel purple"><p class="sys-title">Seiza</p><div class="sys-banner">
    <div class="ring-wrap"><svg viewBox="0 0 200 200" class="ring"><circle cx="100" cy="100" r="88" class="ring-bg"/><circle cx="100" cy="100" r="88" class="ring-fg break" id="sz-ring" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C}"/></svg>
    <div class="ring-time" id="sz-time">05:00</div></div>
    <p class="muted" id="sz-msg">Espalda recta. No toques nada hasta la campana.</p>
    <p class="muted small hidden" id="sz-lock">Tu iPhone puede apagar la pantalla solo y eso reinicia el contador. Evítalo en Ajustes › Pantalla y brillo › Bloqueo automático.</p></div>
    <button class="btn ghost block" data-sd="seiza-stop">Dejarlo</button></div>`);
  seiza.iv = setInterval(tickSeiza, 250);
  seizaLock();
}
function stopSeiza() {
  if (!seiza) return;
  clearInterval(seiza.iv);
  seiza.lock?.release().catch(() => {});
  seiza = null;
}
function restartSeiza() {
  Object.assign(seiza, { startAt: Date.now(), lastTick: Date.now(), away: false, tries: seiza.tries + 1 });
  const m = document.getElementById('sz-msg');
  if (m) m.textContent = `Has salido de la app: vuelta a empezar. Intento ${seiza.tries}.`;
  beep(1); seizaLock();
}
function tickSeiza() {
  const el = document.getElementById('sz-time');
  if (!el) { stopSeiza(); return; }
  if (document.hidden) { seiza.away = true; return; }
  const now = Date.now();
  // Un salto grande entre avisos significa que la app ha estado parada en segundo plano.
  if (seiza.away || now - seiza.lastTick > 5000) { restartSeiza(); return; }
  seiza.lastTick = now;
  const gone = now - seiza.startAt;
  if (gone >= SEIZA_MS) {
    const tries = seiza.tries;
    stopSeiza(); beep(2);
    const L = dayLog(today()); L.meditMin = (L.meditMin || 0) + 5;
    finishDayPath('seiza', '5 minutos a solas con el silencio', tries > 1 ? `Al intento ${tries}` : '');
    return;
  }
  el.textContent = mmss(SEIZA_MS - gone);
  document.getElementById('sz-ring').setAttribute('stroke-dashoffset', RING_C * (1 - gone / SEIZA_MS));
}
document.addEventListener('visibilitychange', () => {
  if (!seiza) return;
  if (document.hidden) seiza.away = true; else tickSeiza();
});

// --- Shokunin
const shokuninTask = () => paths().shoku?.task || SHOKUNIN_TASKS[(dailyIndex(SHOKUNIN_TASKS.length) + (ui.shoku || 0)) % SHOKUNIN_TASKS.length];
function openShokunin() {
  const p = paths(), on = p.shoku?.date === today();
  openPath('shokunin', `<div class="path-task"><small>${on ? 'En marcha' : 'Hoy te propongo'}</small>${esc(shokuninTask())}</div>
    ${on ? `<label class="f">¿Qué detalle has cuidado que nadie va a ver?</label><textarea class="input" id="sk-note" placeholder="En una frase..."></textarea>
      <button class="btn block" style="margin-top:10px" data-sd="shoku-done">✓ Terminada</button>`
    : `<div class="row" style="margin-top:12px"><button class="btn ghost" data-sd="shoku-other">↻ Otra</button><button class="btn grow" data-sd="shoku-start">Empezar</button></div>`}`);
}

// --- Gaman
/** Día de Gaman que se puede cerrar: el de hoy, o el de ayer hasta las 12:00. null si no hay ninguno. */
const gamanDay = () => paths().gaman?.date || (pathSurprise('gaman', today()) ? today() : null);
function openGaman(d = gamanDay()) {
  if (!d) { openPath('gaman', `<button class="btn block" style="margin-top:12px" data-sd="gaman-start" ${pathDone('gaman', today()) ? 'disabled' : ''}>${pathDone('gaman', today()) ? '✓ Hecho hoy' : 'Empezar hoy'}</button>`); return; }
  const past = d < today();
  if (!past && !isNight()) { openPath('gaman', `<div class="path-task"><small>En marcha</small>Vuelve esta noche, desde las ${NIGHT_HOUR}:00, para cerrarlo.</div>`); return; }
  openPath('gaman', `<label class="f">¿Qué te costó ${past ? 'ayer' : 'hoy'}?</label><textarea class="input" id="gm-note" style="min-height:110px" placeholder="Escríbelo tal cual. Aquí sí puedes soltarlo."></textarea>
    <p class="muted small">Se guarda en tu Diario.</p>
    <div class="row"><button class="btn ghost grow" data-sd="gaman-no" data-d="${d}">Me quejé</button><button class="btn grow" data-sd="gaman-yes" data-d="${d}">Sin quejas</button></div>`);
}
function closeGaman(d, ok) {
  const text = document.getElementById('gm-note').value.trim();
  if (!text) { toast('Escribe primero qué te costó', true); return; }
  const p = paths();
  (S.journal ||= []).unshift({ id: uid(), date: d, ts: Date.now(), text, mood: null, q: `Gaman: ¿qué te costó? ${ok ? '(sin quejas)' : '(me quejé)'}` });
  S.stats.journalEntries++;
  if (p.gaman?.date === d) p.gaman = null;
  const release = `<button class="btn ghost block sm" data-sd="release">≈ Soltar lo que quede</button>`;
  if (ok) { finishDayPath('gaman', 'Un día entero sin quejarte', '', d, release); return; }
  save(); closeModal(); render();
  systemModal('GAMAN', `<div class="big">Te diste cuenta</div><p class="muted">Eso ya es la mitad del reto. Puedes volver a intentarlo mañana.</p>${release}`);
}

/* ======================= Gambaru ======================= */
function openGambaru() {
  const b = liveGambaru();
  if (b) { openBoss(b.id); return; }
  openPath('gambaru', `<label class="f">¿Qué dejaste a medias?</label><input class="input" id="gb-what" placeholder="Ej: el curso que compré en verano">
    <label class="f">¿Cuándo estará terminado?</label><input class="input" id="gb-end" placeholder="Ej: cuando haga el examen final">
    <label class="f">¿Cuántos avances calculas?</label><div class="chips" id="gb-size">${GAMBARU_SIZES.map(n => `<button class="chip ${n === 5 ? 'on' : ''}" data-sd="gb-size" data-n="${n}">${n}</button>`).join('')}</div>
    <button class="btn red block" style="margin-top:14px" data-sd="gambaru-start">Convertirlo en jefe</button>`);
}
function startGambaru() {
  const what = document.getElementById('gb-what').value.trim(), end = document.getElementById('gb-end').value.trim();
  if (!what) { toast('Escribe qué dejaste a medias', true); return; }
  const n = +document.querySelector('#gb-size .chip.on').dataset.n;
  S.bosses.push({ id: uid(), kind: 'gambaru', name: pick(GAMBARU_NAMES), belief: what, truth: end, step: Math.ceil((100 - GAMBARU_FLOOR) / n), hp: 100, maxHp: 100, evidence: [], createdAt: today(), defeatedAt: null });
  addEvent(`Gambaru: «${what}» se convierte en jefe`);
  save(); closeModal(); ui.tab = 'bosses'; render(); window.scrollTo(0, 0);
}
function hitGambaru(b, text) {
  const dmg = Math.min(b.step, b.hp - GAMBARU_FLOOR);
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
const gambaruKillHtml = b => `<div class="emblem big-emblem on">${PATH_ICONS.gambaru}</div><div class="big">${esc(b.name)}</div><p>Has terminado <b>${esc(b.belief)}</b>.</p><p class="muted">Te lo prometiste y lo has cumplido.</p>`;

/* ======================= Pantalla ======================= */
/** Ficha de un sendero: emblema, reglas y lo que toque hacer. */
function openPath(id, action) {
  const def = PATHS[id];
  openModal(`<div class="panel path-panel" style="--pc:${def.color}"><div class="row between"><p class="sys-title">Sendero</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <div class="row path-head"><span class="path-ico">${PATH_ICONS[id]}</span><div class="grow"><div class="book-title">${def.name}</div><div class="muted">${def.tag}</div></div></div>
    ${howList(def)}${action}</div>`);
}
function openPathById(id) {
  const p = paths();
  if (id === 'gambaru') return openGambaru();
  if (id === 'shokunin') return openShokunin();
  if (id === 'gaman') return openGaman();
  if (id === 'seiza') return openPath('seiza', '<button class="btn block" style="margin-top:12px" data-sd="seiza-start">Empezar 5 minutos</button>');
  if (p.active) return openPath(id, `<p class="muted small">${p.active.id === id ? 'Lo tienes en marcha.' : `Solo puedes llevar un sendero largo a la vez. Ahora estás con ${PATHS[p.active.id].name}.`}</p>`);
  if (id === 'hara') return openPath('hara', '<button class="btn block" style="margin-top:12px" data-sd="hara-start">Empezar hoy</button>');
  openPath('shugyo', `<p class="mentor-practice">Si ya llevas otro programa entre manos, termínalo antes de empezar este. Aquí te espera.</p>
    <label class="f">Tu tarea</label><input class="input" id="sg-task" placeholder="Ej: 20 flexiones nada más levantarme">
    <button class="btn block" style="margin-top:12px" data-sd="shugyo-start">Empezar hoy</button>`);
}
function pathCard(id) {
  const def = PATHS[id], p = paths(), t = today();
  const times = p.log.filter(x => x.id === id).length;
  const status = p.active?.id === id || (id === 'gambaru' && liveGambaru()) || (id === 'shokunin' && p.shoku?.date === t) || (id === 'gaman' && gamanDay()) ? 'En marcha'
    : def.kind === 'day' && pathDone(id, t) ? 'Hecho hoy' : times ? `Hecho ${times === 1 ? '1 vez' : `${times} veces`}` : '';
  return `<button class="path-card" style="--pc:${def.color}" data-sd="open" data-id="${id}"><span class="path-ico">${PATH_ICONS[id]}</span><span class="grow"><b>${def.name}</b><span class="muted">${def.tag}</span></span>${status ? `<span class="path-st">${status}</span>` : '<span class="muted">›</span>'}</button>`;
}
function pathsSection() {
  const p = paths(), group = (kind, title, sub) => `<div class="panel"><p class="sys-title">${title}</p><p class="muted" style="margin:0 0 12px">${sub}</p>${Object.keys(PATHS).filter(k => PATHS[k].kind === kind).map(pathCard).join('')}</div>`;
  const log = p.log.slice(0, 15).map(x => `<div class="log-item">✓ ${PATHS[x.id].name}: ${esc(x.text)}${x.note ? ` · ${esc(x.note)}` : ''} <span class="muted">· ${fmtDate(x.date)}</span></div>`).join('');
  return `${longPanel(true)}
    ${group('long', 'Largos', 'Solo uno a la vez. No cuentan para el Modo Duro.')}
    ${group('day', 'De un día', 'Hazlos cuando quieras. También pueden salirte como misión sorpresa, con más XP.')}
    ${group('boss', 'Jefe', 'Aparece en Jefes, junto a tus creencias.')}
    ${log ? `<div class="panel gold"><p class="sys-title">Completados</p>${log}</div>` : ''}`;
}
/** En Misiones: el sendero largo de hoy y los retos de un día que hayas empezado. */
function pathsToday() {
  const p = paths(), t = today();
  const row = (id, text) => `<button class="path-card solo" style="--pc:${PATHS[id].color}" data-sd="open" data-id="${id}"><span class="path-ico">${PATH_ICONS[id]}</span><span class="grow"><b>${PATHS[id].name}</b><span class="muted">${text}</span></span><span class="muted">›</span></button>`;
  let html = longPanel(false);
  if (p.gaman) html += row('gaman', p.gaman.date < t ? 'Cuenta qué te costó ayer' : isNight() ? 'Cuenta qué te ha costado hoy' : 'Hoy, sin quejas. Se cierra esta noche');
  if (p.shoku?.date === t) html += row('shokunin', esc(p.shoku.task));
  return html;
}

/* ======================= Eventos ======================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-sd]');
  if (!el || el.disabled) return;
  const { id, d } = el.dataset, p = paths();
  switch (el.dataset.sd) {
    case 'open': openPathById(id); break;
    case 'shugyo-start': { const task = document.getElementById('sg-task').value.trim(); if (!task) { toast('Escribe tu tarea', true); break; } startLong('shugyo', task); break; }
    case 'hara-start': startLong('hara'); break;
    case 'shugyo': markShugyo(d); break;
    case 'shugyo-no': if (p.active?.id === 'shugyo' && shugyoGap(p.active) >= 2) { resetShugyo(p.active); save(); render(); } break;
    case 'hara': answerHara(d, el.dataset.v === '1'); break;
    case 'quit': confirmModal('Abandonar sendero', 'Se pierde la cuenta actual. Tu mejor marca de Shugyo se conserva.', quitLong, 'Abandonar'); break;
    case 'seiza-start': startSeiza(); break;
    case 'seiza-stop': stopSeiza(); closeModal(); break;
    case 'shoku-other': ui.shoku = (ui.shoku || 0) + 1; openShokunin(); break;
    case 'shoku-start': p.shoku = { date: today(), task: shokuninTask() }; save(); render(); openShokunin(); break;
    case 'shoku-done': {
      const note = document.getElementById('sk-note').value.trim();
      if (!note) { toast('Escribe qué detalle cuidaste', true); break; }
      const task = shokuninTask(); p.shoku = null; ui.shoku = (ui.shoku || 0) + 1;
      finishDayPath('shokunin', task, note); break;
    }
    case 'gaman-start': p.gaman = { date: today() }; save(); render(); openGaman(); break;
    case 'gaman-yes': closeGaman(d, true); break;
    case 'gaman-no': closeGaman(d, false); break;
    case 'release': closeModal(); ui.tab = 'focus'; ui.tool = 'release'; render(); window.scrollTo(0, 0); break;
    case 'gb-size': document.querySelectorAll('#gb-size .chip').forEach(x => x.classList.toggle('on', x === el)); break;
    case 'gambaru-start': startGambaru(); break;
    case 'gambaru-end': closeModal(); confirmModal('¿Terminado de verdad?', 'Este es el golpe final. Dalo solo si está acabado.', () => finishGambaru(id), 'Está terminado'); break;
  }
});

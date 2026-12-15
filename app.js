/* Ascenso · Sistema de Despertar (MVP)
 * App de hábitos gamificada. Datos guardados en el dispositivo (localStorage).
 */
'use strict';

/* ======================= Constantes ======================= */
const STORE_KEY = 'ascenso.v1';
const PROGRAM_DAYS = 66;

const ATTRS = {
  cuerpo: { name: 'Cuerpo', icon: '⚔' },
  mente: { name: 'Mente', icon: '◈' },
  disciplina: { name: 'Disciplina', icon: '⛨' },
  espiritu: { name: 'Espíritu', icon: '✧' },
  oficio: { name: 'Oficio', icon: '⚒' },
};
const DIFFS = {
  1: { name: 'Fácil', xp: 10, pts: 1 },
  2: { name: 'Normal', xp: 20, pts: 2 },
  3: { name: 'Difícil', xp: 35, pts: 3 },
};
const WEEKDAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S']; // getDay(): 0 = domingo

const RANKS = [
  { r: 'E', min: 1, title: 'Despertado' },
  { r: 'D', min: 5, title: 'Aprendiz' },
  { r: 'C', min: 10, title: 'Guerrero' },
  { r: 'B', min: 18, title: 'Élite' },
  { r: 'A', min: 27, title: 'Maestro' },
  { r: 'S', min: 40, title: 'Monarca de sí mismo' },
];

const PRESET_HABITS = [
  { name: 'Entrenar 30 min', attr: 'cuerpo', diff: 2 },
  { name: 'Leer 20 páginas', attr: 'mente', diff: 2 },
  { name: 'Levantarme antes de las 7:00', attr: 'disciplina', diff: 2 },
  { name: 'Meditar 10 min', attr: 'espiritu', diff: 1 },
  { name: '1 hora de trabajo profundo', attr: 'oficio', diff: 3 },
  { name: 'Beber 2 litros de agua', attr: 'cuerpo', diff: 1 },
  { name: 'Sin redes hasta las 12:00', attr: 'disciplina', diff: 2 },
  { name: 'Escribir en el diario', attr: 'espiritu', diff: 1 },
  { name: 'Crear contenido', attr: 'oficio', diff: 2 },
  { name: 'Ayuno 16/8', attr: 'cuerpo', diff: 2 },
];

const BOSS_NAMES = [
  'El Saboteador', 'La Sombra de la Duda', 'El Guardián del Miedo', 'El Rey de la Excusa',
  'El Espectro del Pasado', 'La Voz del "No Puedo"', 'El Señor de la Comodidad', 'El Juez Interior',
];
const BELIEF_EXAMPLES = [
  'No soy constante', 'No tengo tiempo', 'No soy lo bastante bueno', 'Es tarde para cambiar',
  'Necesito motivación para empezar', 'Lo que opinen los demás importa más',
];

const PENALTY_MISSIONS = [
  '50 flexiones + 50 sentadillas',
  'Camina 30 minutos sin el móvil',
  'Ducha fría de 2 minutos',
  'Escribe una página: por qué fallaste ayer y qué harás distinto',
  'Ordena tu espacio durante 20 minutos',
  '3 minutos de plancha (en las series que necesites)',
];

const SURPRISE_MISSIONS = [
  { t: 'Haz hoy algo que te dé miedo y anótalo', a: 'espiritu' },
  { t: 'Día completo sin redes sociales', a: 'disciplina' },
  { t: 'Lee 40 páginas hoy', a: 'mente' },
  { t: 'Entrena 60 minutos', a: 'cuerpo' },
  { t: 'Llama a alguien con quien llevas tiempo sin hablar', a: 'espiritu' },
  { t: 'Ayuno de 18 horas', a: 'cuerpo' },
  { t: 'Termina la tarea que llevas más de una semana aplazando', a: 'oficio' },
  { t: 'Cero azúcar y cero ultraprocesados hoy', a: 'disciplina' },
  { t: 'Medita 20 minutos seguidos', a: 'espiritu' },
  { t: 'Pide algo que normalmente no pedirías (ayuda, descuento, feedback)', a: 'espiritu' },
  { t: 'Crea y publica una pieza de contenido', a: 'oficio' },
  { t: 'Camina 12.000 pasos', a: 'cuerpo' },
  { t: 'Ducha fría de 3 minutos', a: 'disciplina' },
  { t: 'Aprende algo nuevo durante 1 hora y explícalo por escrito', a: 'mente' },
  { t: 'Escribe 10 cosas que has logrado este año', a: 'mente' },
];

const REFLECTION_PROMPTS = [
  '¿Qué creencia te frenó hoy y qué hiciste con ella?',
  '¿Qué prueba tienes hoy de que eres capaz de más de lo que crees?',
  '¿Qué excusa usaste hoy? ¿Era verdad?',
  '¿Qué harías mañana si no tuvieras miedo?',
  '¿Qué te dijo hoy tu voz interior? ¿A quién le hiciste caso?',
  '¿Qué hiciste hoy que tu yo de hace un año no habría hecho?',
  '¿Qué situación incómoda evitaste hoy?',
  '¿De qué estás orgulloso hoy, aunque sea pequeño?',
  '¿Qué historia te contaste hoy sobre ti que podrías reescribir?',
  '¿Qué aprendiste hoy de un error?',
];

const MILESTONES = [
  { day: 1, name: 'El Despertar', desc: 'Empieza el programa.' },
  { day: 7, name: 'Primera semana', desc: 'El cuerpo empieza a adaptarse.' },
  { day: 21, name: 'Hábito en formación', desc: 'La resistencia baja.' },
  { day: 33, name: 'Mitad del camino', desc: 'Ya no vuelves atrás.' },
  { day: 50, name: 'Recta final', desc: 'Lo difícil ya es normal.' },
  { day: 66, name: 'Despertar completado', desc: 'El hábito es tuyo.' },
];

const XP = {
  reflection: 15,
  bossHit: 10,
  bossKill: 300,
  surprise: 150,
  surpriseFail: 75,
  penaltyMissFail: 50,
  penaltyDone: 10,
};

/* ======================= Utilidades de fecha ======================= */
const pad = n => String(n).padStart(2, '0');
const dateStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return dateStr(d); };
const today = () => dateStr(new Date());
const diffDays = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 86400000);
const weekStart = s => { const d = parseDate(s); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return dateStr(d); };
const fmtDate = s => parseDate(s).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ======================= Estado ======================= */
let S = load();
let ui = { tab: 'missions', ob: null };

function defaultState() {
  return {
    version: 1,
    profile: { name: '', goal: '' },
    startDate: null,
    settings: { hardMode: true },
    xp: 0,
    attrs: { cuerpo: 0, mente: 0, disciplina: 0, espiritu: 0, oficio: 0 },
    streak: 0,
    bestStreak: 0,
    habits: [],
    log: {},        // fecha -> { done: {habitId: true}, penalty, reflection, summary }
    surprises: {},  // lunes de la semana -> { date, text, attr, done, resolved }
    bosses: [],
    lastProcessed: null,
    milestonesSeen: [],
    events: [],
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return Object.assign(defaultState(), JSON.parse(raw));
  } catch (e) { console.warn('No se pudo leer el estado', e); }
  return defaultState();
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }

/* ======================= Niveles y rangos ======================= */
const xpForNext = lvl => 100 + (lvl - 1) * 25;
function levelInfo(xp) {
  let lvl = 1, rest = Math.max(0, xp);
  while (rest >= xpForNext(lvl)) { rest -= xpForNext(lvl); lvl++; }
  return { lvl, cur: rest, need: xpForNext(lvl) };
}
const rankFor = lvl => [...RANKS].reverse().find(r => lvl >= r.min);

function addEvent(text, kind = 'info') {
  S.events.unshift({ date: today(), text, kind });
  S.events = S.events.slice(0, 60);
}

/** Suma (o resta) XP y anuncia subidas de nivel o de rango. */
function gainXP(amount, attr, pts = 0, silent = false) {
  const before = levelInfo(S.xp);
  const rankBefore = rankFor(before.lvl);
  S.xp = Math.max(0, S.xp + amount);
  if (attr && pts) S.attrs[attr] = Math.max(0, (S.attrs[attr] || 0) + pts);
  const after = levelInfo(S.xp);
  const rankAfter = rankFor(after.lvl);
  if (!silent) toast(`${amount >= 0 ? '+' : ''}${amount} XP${attr && pts ? ` · ${ATTRS[attr].name} ${pts > 0 ? '+' : ''}${pts}` : ''}`, amount < 0);
  if (after.lvl > before.lvl) {
    addEvent(`Subiste al nivel ${after.lvl}`, 'up');
    if (rankAfter.r !== rankBefore.r) {
      addEvent(`Nuevo rango: ${rankAfter.r}`, 'up');
      systemModal('NUEVO RANGO', `<div class="rank-badge r-${rankAfter.r}" style="margin:10px auto">${rankAfter.r}</div><div class="big">${esc(rankAfter.title)}</div><p class="muted">Has alcanzado el rango ${rankAfter.r}.</p>`);
    } else {
      systemModal('SUBIDA DE NIVEL', `<div class="big">Nivel ${after.lvl}</div><p class="muted">Sigue así, cazador.</p>`);
    }
  } else if (after.lvl < before.lvl) {
    addEvent(`Bajaste al nivel ${after.lvl}`, 'down');
  }
}

/* ======================= Lógica de días ======================= */
const dayMatches = (h, d) => !h.days || h.days.length === 0 || h.days.includes(parseDate(d).getDay());
const activeHabits = d => S.habits.filter(h => h.createdAt <= d && (!h.archivedAt || h.archivedAt > d) && dayMatches(h, d));
const dayLog = d => (S.log[d] ||= { done: {} });

/** Cierra los días pasados que aún no se han procesado: rachas, Modo Duro y misión sorpresa. */
function processDays() {
  if (!S.startDate) return;
  const t = today();
  const yesterday = addDays(t, -1);
  let d = S.lastProcessed ? addDays(S.lastProcessed, 1) : S.startDate;
  let missedRecently = false;
  while (d <= yesterday) {
    const hs = activeHabits(d);
    const L = dayLog(d);
    const doneCount = hs.filter(h => L.done[h.id]).length;
    const penaltyPending = L.penalty && !L.penalty.done;
    const allDone = hs.length > 0 && doneCount === hs.length && !penaltyPending;
    L.summary = { total: hs.length, done: doneCount };

    if (hs.length > 0) {
      if (allDone) {
        S.streak++;
        S.bestStreak = Math.max(S.bestStreak, S.streak);
      } else {
        if (S.streak > 0) addEvent(`Racha de ${S.streak} días perdida (${fmtDate(d)})`, 'down');
        S.streak = 0;
        if (S.settings.hardMode) {
          const lost = hs.filter(h => !L.done[h.id]).reduce((a, h) => a + DIFFS[h.diff].xp, 0)
            + (penaltyPending ? XP.penaltyMissFail : 0);
          if (lost > 0) {
            gainXP(-lost, null, 0, true);
            addEvent(`[MODO DURO] −${lost} XP por misiones incompletas (${fmtDate(d)})`, 'down');
          }
          if (diffDays(d, t) <= 2) missedRecently = true;
        }
      }
    }
    // Misión sorpresa no completada
    for (const s of Object.values(S.surprises)) {
      if (s.date === d && !s.done && !s.resolved) {
        s.resolved = true;
        gainXP(-XP.surpriseFail, null, 0, true);
        addEvent(`Misión sorpresa fallida: −${XP.surpriseFail} XP`, 'down');
      }
    }
    d = addDays(d, 1);
  }
  if (S.lastProcessed !== yesterday && yesterday >= addDays(S.startDate, -1)) {
    S.lastProcessed = yesterday;
  }
  // Misión de castigo para hoy
  if (missedRecently && S.settings.hardMode) {
    const L = dayLog(t);
    if (!L.penalty) {
      L.penalty = { text: pick(PENALTY_MISSIONS), done: false };
      setTimeout(() => systemModal('PENALIZACIÓN', `<p>No completaste tus misiones diarias.</p><div class="big" style="font-size:18px">${esc(L.penalty.text)}</div><p class="muted">Complétala hoy o perderás ${XP.penaltyMissFail} XP más.</p>`, 'danger'), 300);
    }
  }
  ensureSurprise(t);
  checkMilestones();
  save();
}

/** Elige un día al azar de la semana (desde hoy hasta el domingo) para la misión sorpresa. */
function ensureSurprise(t) {
  const wk = weekStart(t);
  if (S.surprises[wk]) return;
  const sunday = addDays(wk, 6);
  const remaining = diffDays(t, sunday) + 1;
  const date = addDays(t, Math.floor(Math.random() * remaining));
  const m = pick(SURPRISE_MISSIONS);
  S.surprises[wk] = { date, text: m.t, attr: m.a, done: false, resolved: false };
  // conservar solo las últimas 12 semanas
  const keys = Object.keys(S.surprises).sort();
  while (keys.length > 12) delete S.surprises[keys.shift()];
}
const todaysSurprise = () => Object.values(S.surprises).find(s => s.date === today());

function programDay() { return S.startDate ? diffDays(S.startDate, today()) + 1 : 0; }

function checkMilestones() {
  const pd = programDay();
  for (const m of MILESTONES) {
    if (pd >= m.day && !S.milestonesSeen.includes(m.day)) {
      S.milestonesSeen.push(m.day);
      if (m.day > 1) {
        addEvent(`Hito alcanzado: ${m.name}`, 'up');
        setTimeout(() => systemModal('HITO ALCANZADO', `<div class="big">Día ${m.day}</div><p><b>${esc(m.name)}</b></p><p class="muted">${esc(m.desc)}</p>`, 'gold'), 600);
      }
    }
  }
}

/* ======================= Acciones ======================= */
function toggleHabit(id) {
  const t = today();
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  const L = dayLog(t);
  const d = DIFFS[h.diff];
  if (L.done[id]) {
    delete L.done[id];
    gainXP(-d.xp, h.attr, -d.pts);
  } else {
    L.done[id] = true;
    gainXP(d.xp, h.attr, d.pts);
    const hs = activeHabits(t);
    if (hs.every(x => L.done[x.id]) && !L.allDoneAnnounced) {
      L.allDoneAnnounced = true;
      addEvent('Misiones diarias completadas', 'up');
      setTimeout(() => systemModal('MISIÓN DIARIA COMPLETADA', `<div class="big">✓</div><p>Has completado todas las misiones de hoy.</p><p class="muted">Racha actual: ${S.streak} días + hoy</p>`), 250);
    }
  }
  save(); render();
}
function completePenalty() {
  const L = dayLog(today());
  if (!L.penalty || L.penalty.done) return;
  L.penalty.done = true;
  gainXP(XP.penaltyDone, 'disciplina', 1);
  addEvent('Penalización cumplida', 'up');
  save(); render();
}
function completeSurprise() {
  const s = todaysSurprise();
  if (!s || s.done) return;
  s.done = true; s.resolved = true;
  gainXP(XP.surprise, s.attr, 5);
  addEvent(`Misión sorpresa completada: +${XP.surprise} XP`, 'up');
  save(); render();
}
function saveReflection(text) {
  text = text.trim();
  if (!text) return;
  const L = dayLog(today());
  const first = !L.reflection;
  L.reflection = text;
  if (first) gainXP(XP.reflection, 'espiritu', 1);
  else toast('Reflexión actualizada');
  save(); render();
}
function hitBoss(id, text) {
  const b = S.bosses.find(x => x.id === id);
  if (!b || b.defeatedAt || !text.trim()) return;
  const dmg = 15 + Math.floor(Math.random() * 11);
  b.hp = Math.max(0, b.hp - dmg);
  b.evidence.unshift({ date: today(), text: text.trim(), dmg });
  gainXP(XP.bossHit, 'espiritu', 1, true);
  toast(`−${dmg} HP a ${b.name} · +${XP.bossHit} XP`);
  if (b.hp === 0) {
    b.defeatedAt = today();
    addEvent(`Jefe derrotado: ${b.name}`, 'up');
    closeModal();
    gainXP(XP.bossKill, 'espiritu', 5, true);
    systemModal('JEFE DERROTADO', `<div class="big">${esc(b.name)}</div><p>La creencia <i>«${esc(b.belief)}»</i> ha caído.</p><p>Tu nueva verdad: <b>${esc(b.truth || '—')}</b></p><p class="xp-chip">+${XP.bossKill} XP · Espíritu +5</p>`, 'gold');
  }
  save(); render();
}

/* ======================= UI helpers ======================= */
function toast(text, bad = false) {
  const el = document.createElement('div');
  el.className = 'toast' + (bad ? ' bad' : '');
  el.textContent = '▸ ' + text;
  document.getElementById('toast-root').appendChild(el);
  setTimeout(() => el.remove(), 2200);
}
const modalQueue = [];
let modalOpen = false;
function systemModal(title, html, variant = '') {
  modalQueue.push(() => openModal(`<div class="panel ${variant}"><p class="sys-title">${esc(title)}</p><div class="sys-banner">${html}</div><button class="btn block" data-act="close-modal" style="margin-top:12px">Aceptar</button></div>`));
  if (!modalOpen) nextModal();
}
function nextModal() { if (modalOpen) return; const fn = modalQueue.shift(); if (fn) fn(); }
function openModal(html) {
  modalOpen = true;
  document.getElementById('modal-root').innerHTML = `<div class="modal-bg" data-act="bg-close"><div class="modal">${html}</div></div>`;
}
function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
  modalOpen = false;
  setTimeout(nextModal, 120);
}
function confirmModal(title, text, onYes, yesLabel = 'Confirmar') {
  modalQueue.unshift(() => {
    openModal(`<div class="panel danger"><p class="sys-title">${esc(title)}</p><p>${text}</p><div class="row" style="margin-top:14px"><button class="btn ghost grow" data-act="close-modal">Cancelar</button><button class="btn red grow" id="confirm-yes">${esc(yesLabel)}</button></div></div>`);
    document.getElementById('confirm-yes').onclick = () => { closeModal(); onYes(); };
  });
  if (!modalOpen) nextModal();
}

/* ======================= Render ======================= */
function render() {
  const app = document.getElementById('app');
  const bar = document.getElementById('tabbar');
  if (!S.startDate) { bar.classList.add('hidden'); app.innerHTML = renderOnboarding(); return; }
  bar.classList.remove('hidden');
  bar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
  app.innerHTML = { missions: renderMissions, bosses: renderBosses, progress: renderProgress, system: renderSystem }[ui.tab]();
}

function statusPanel() {
  const li = levelInfo(S.xp);
  const rk = rankFor(li.lvl);
  const pd = programDay();
  const segs = 12, filled = Math.floor(li.cur / li.need * segs);
  const bar = Array.from({ length: segs }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('');
  const mini = Object.entries(ATTRS).map(([k, a]) => `<div class="mini"><span>${a.name.slice(0, 3)}</span><b>${S.attrs[k] || 0}</b></div>`).join('');
  return `<div class="topline">
      <div class="pills"><span class="pill fire">🔥 ${S.streak}</span><span class="pill">✦ ${S.xp}</span>${S.settings.hardMode ? '<span class="pill hard">MODO DURO</span>' : ''}</div>
    </div>
    <div class="dayhead">${pd <= PROGRAM_DAYS ? `DÍA ${pd}<small>/${PROGRAM_DAYS}</small>` : 'DESPERTADO'}</div>
    <div class="panel hero">
      <div class="row between">
        <h1>${esc(S.profile.name || 'Cazador')}</h1>
        <div class="rank-badge r-${rk.r}">${rk.r}</div>
      </div>
      <div class="lv"><span>LV</span>${li.lvl}</div>
      <div class="muted small">${esc(rk.title)} · ${li.cur}/${li.need} XP</div>
      <div class="segbar">${bar}</div>
      <div class="minis">${mini}</div>
    </div>`;
}

function renderMissions() {
  const t = today();
  const L = S.log[t] || { done: {} };
  const hs = activeHabits(t);
  const done = hs.filter(h => L.done[h.id]).length;
  const sp = todaysSurprise();
  const prompt = REFLECTION_PROMPTS[diffDays('2026-01-01', t) % REFLECTION_PROMPTS.length];
  let html = statusPanel();

  if (L.penalty) {
    html += `<div class="panel danger"><p class="sys-title">Misión de castigo</p>
      <div class="mission ${L.penalty.done ? 'done' : ''}" data-act="penalty">
        <div class="check">✓</div><div class="grow"><div class="m-name">${esc(L.penalty.text)}</div>
        <div class="m-meta">Si no la cumples hoy: −${XP.penaltyMissFail} XP</div></div></div></div>`;
  }
  if (sp) {
    html += `<div class="panel gold"><p class="sys-title">⚡ Misión sorpresa</p>
      <div class="mission ${sp.done ? 'done' : ''}" data-act="surprise">
        <div class="check">✓</div><div class="grow"><div class="m-name">${esc(sp.text)}</div>
        <div class="m-meta">${ATTRS[sp.attr].icon} ${ATTRS[sp.attr].name} · ${sp.done ? 'Completada' : `Tiempo restante: <span class="timer" id="sp-timer">${timeLeft()}</span>`}</div></div>
        <div class="xp-chip">+${XP.surprise}</div></div>
      ${sp.done ? '' : `<p class="muted small" style="margin:6px 0 0">Si no la completas antes de medianoche: −${XP.surpriseFail} XP.</p>`}</div>`;
  }

  html += `<div class="panel"><div class="row between"><p class="sys-title">Misión diaria</p><span class="muted small">${done}/${hs.length}</span></div>`;
  if (!hs.length) html += `<p class="muted">Hoy no tienes misiones. Añade hábitos en <b>Sistema</b>.</p>`;
  for (const h of hs) {
    const d = DIFFS[h.diff];
    html += `<div class="mission ${L.done[h.id] ? 'done' : ''}" data-act="habit" data-id="${h.id}">
      <div class="check">✓</div>
      <div class="grow"><div class="m-name">${esc(h.name)}</div><div class="m-meta">${ATTRS[h.attr].icon} ${ATTRS[h.attr].name} · ${d.name}</div></div>
      <div class="xp-chip">+${d.xp}</div></div>`;
  }
  if (hs.length && S.settings.hardMode) html += `<p class="muted small" style="margin:8px 0 0">Modo Duro: lo que no completes hoy te restará XP mañana.</p>`;
  html += `</div>`;

  html += `<div class="panel purple"><p class="sys-title">Reflexión diaria</p>
    <p style="margin:0 0 8px">${esc(prompt)}</p>
    <textarea class="input" id="reflection" placeholder="Escribe con honestidad...">${esc(L.reflection || '')}</textarea>
    <div class="row between" style="margin-top:8px"><span class="muted small">${L.reflection ? 'Guardada ✓' : `+${XP.reflection} XP · Espíritu +1`}</span>
    <button class="btn sm" data-act="save-reflection">${L.reflection ? 'Actualizar' : 'Guardar'}</button></div></div>`;
  return html;
}

function timeLeft() {
  const now = new Date();
  const end = new Date(now); end.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
}

function renderBosses() {
  const alive = S.bosses.filter(b => !b.defeatedAt);
  const dead = S.bosses.filter(b => b.defeatedAt);
  let html = `<div class="panel"><p class="sys-title">Mazmorra de creencias</p>
    <p class="muted" style="margin:0">Cada creencia limitante es un jefe. Registra acciones y pruebas que la contradicen para quitarle vida. Derrotarlo da +${XP.bossKill} XP.</p>
    <button class="btn block" style="margin-top:12px" data-act="new-boss">＋ Invocar jefe</button></div>`;
  if (!S.bosses.length) html += `<p class="muted" style="text-align:center">Aún no hay jefes. ¿Qué creencia te frena?</p>`;
  for (const b of [...alive, ...dead]) html += bossCard(b);
  return html;
}
function bossCard(b) {
  return `<div class="panel ${b.defeatedAt ? '' : 'danger'} boss ${b.defeatedAt ? 'defeated' : ''}" data-act="open-boss" data-id="${b.id}">
    <div class="row between"><span class="b-name">${b.defeatedAt ? '☠ ' : ''}${esc(b.name)}</span><span class="muted small">${b.defeatedAt ? 'Derrotado' : `${b.hp}/${b.maxHp} HP`}</span></div>
    <div class="b-belief">«${esc(b.belief)}»</div>
    <div class="bar hp"><i style="width:${b.hp / b.maxHp * 100}%"></i></div>
    <div class="muted small" style="margin-top:6px">${b.evidence.length} golpes registrados</div></div>`;
}
function openBoss(id) {
  const b = S.bosses.find(x => x.id === id);
  if (!b) return;
  const ev = b.evidence.slice(0, 30).map(e => `<div class="evidence"><div>${esc(e.text)}</div><div class="muted">${fmtDate(e.date)} · −${e.dmg} HP</div></div>`).join('');
  openModal(`<div class="panel ${b.defeatedAt ? 'gold' : 'danger'}">
    <div class="row between"><p class="sys-title">${esc(b.name)}</p><button class="btn sm ghost" data-act="close-modal">✕</button></div>
    <p style="margin:0"><span class="muted small">CREENCIA</span><br><i>«${esc(b.belief)}»</i></p>
    <p><span class="muted small">NUEVA VERDAD</span><br><b>${esc(b.truth || '—')}</b></p>
    <div class="bar hp"><i style="width:${b.hp / b.maxHp * 100}%"></i></div>
    <div class="muted small" style="margin:4px 0 10px">${b.hp}/${b.maxHp} HP</div>
    ${b.defeatedAt ? `<p class="gold">Derrotado el ${fmtDate(b.defeatedAt)}.</p>` : `
      <label class="f">Registrar golpe</label>
      <textarea class="input" id="boss-ev" placeholder="Una acción o prueba de hoy que contradice esta creencia..."></textarea>
      <button class="btn red block" style="margin-top:8px" data-act="hit-boss" data-id="${b.id}">⚔ Atacar</button>`}
    ${ev ? `<label class="f">Historial</label>${ev}` : ''}
    <button class="btn ghost block sm" style="margin-top:14px" data-act="delete-boss" data-id="${b.id}">Eliminar jefe</button>
  </div>`);
}
function newBossModal() {
  openModal(`<div class="panel danger"><p class="sys-title">Invocar jefe</p>
    <label class="f">Creencia limitante</label>
    <input class="input" id="nb-belief" placeholder="Ej: ${esc(pick(BELIEF_EXAMPLES))}">
    <label class="f">Nueva verdad (lo que quieres creer)</label>
    <input class="input" id="nb-truth" placeholder="Ej: Soy alguien que cumple lo que se propone">
    <label class="f">Nombre del jefe (opcional)</label>
    <input class="input" id="nb-name" placeholder="${esc(pick(BOSS_NAMES))}">
    <div class="row" style="margin-top:14px"><button class="btn ghost grow" data-act="close-modal">Cancelar</button><button class="btn red grow" data-act="create-boss">Invocar</button></div>
  </div>`);
}
function createBoss(belief, truth, name) {
  if (!belief.trim()) return false;
  S.bosses.push({ id: uid(), name: name.trim() || pick(BOSS_NAMES), belief: belief.trim(), truth: truth.trim(), hp: 100, maxHp: 100, evidence: [], createdAt: today(), defeatedAt: null });
  addEvent(`Jefe invocado: «${belief.trim()}»`);
  return true;
}

function renderProgress() {
  const t = today();
  const pd = programDay();
  let cells = '';
  for (let i = 0; i < PROGRAM_DAYS; i++) {
    const d = addDays(S.startDate, i);
    let cls = '';
    if (d < t) {
      const sm = S.log[d]?.summary;
      if (sm && sm.total) { const r = sm.done / sm.total; cls = r === 1 ? 'c3' : r >= .5 ? 'c2' : r > 0 ? 'c1' : 'c0'; }
    } else if (d === t) {
      const hs = activeHabits(t); const L = S.log[t] || { done: {} };
      const n = hs.filter(h => L.done[h.id]).length;
      cls = 'today ' + (hs.length && n === hs.length ? 'c3' : n ? 'c1' : '');
    }
    if (MILESTONES.some(m => m.day === i + 1)) cls += ' ms';
    cells += `<div class="cell ${cls}">${i + 1}</div>`;
  }
  const maxA = Math.max(10, ...Object.values(S.attrs));
  const attrs = Object.entries(ATTRS).map(([k, a]) => `<div class="attr"><div class="row between"><span>${a.icon} ${a.name}</span><b>${S.attrs[k] || 0}</b></div><div class="bar"><i style="width:${(S.attrs[k] || 0) / maxA * 100}%"></i></div></div>`).join('');
  const ms = MILESTONES.map(m => `<div class="milestone ${pd >= m.day ? 'on' : ''}"><span class="dot"></span><span class="grow"><b>Día ${m.day}</b> · ${esc(m.name)}</span></div>`).join('');
  const ev = S.events.slice(0, 25).map(e => `<div class="log-item" style="color:${e.kind === 'down' ? 'var(--bad)' : e.kind === 'up' ? 'var(--good)' : 'inherit'}">${esc(e.text)} <span class="muted">· ${fmtDate(e.date)}</span></div>`).join('') || '<p class="muted">Sin eventos aún.</p>';
  const defeated = S.bosses.filter(b => b.defeatedAt).length;
  return `${statusPanel()}
    <div class="panel"><p class="sys-title">El Despertar · 66 días</p>
      <div class="grid66">${cells}</div>
      <p class="muted small" style="margin:10px 0 0">Empezaste el ${fmtDate(S.startDate)} · Mejor racha: ${S.bestStreak} días · Jefes derrotados: ${defeated}</p></div>
    <div class="panel"><p class="sys-title">Atributos</p>${attrs}</div>
    <div class="panel gold"><p class="sys-title">Hitos</p>${ms}</div>
    <div class="panel"><p class="sys-title">Registro del sistema</p>${ev}</div>`;
}

function renderSystem() {
  const hs = S.habits.filter(h => !h.archivedAt);
  const list = hs.map(h => `<div class="h-item"><div class="grow"><div>${esc(h.name)}</div>
    <div class="muted small">${ATTRS[h.attr].icon} ${ATTRS[h.attr].name} · ${DIFFS[h.diff].name} (+${DIFFS[h.diff].xp}) · ${h.days?.length && h.days.length < 7 ? h.days.map(i => WEEKDAYS[i]).join(' ') : 'Diario'}</div></div>
    <button class="btn sm ghost" data-act="edit-habit" data-id="${h.id}">Editar</button></div>`).join('') || '<p class="muted">No hay hábitos.</p>';
  return `<div class="panel"><p class="sys-title">Perfil</p>
      <label class="f">Nombre de cazador</label><input class="input" id="p-name" value="${esc(S.profile.name)}">
      <label class="f">Objetivo principal</label><input class="input" id="p-goal" value="${esc(S.profile.goal)}">
      <button class="btn sm" style="margin-top:10px" data-act="save-profile">Guardar perfil</button></div>
    <div class="panel"><div class="row between"><p class="sys-title">Misiones diarias</p><button class="btn sm" data-act="new-habit">＋ Añadir</button></div>${list}</div>
    <div class="panel danger"><p class="sys-title">Modo Duro</p>
      <div class="row between"><span class="grow muted">Si no completas tus misiones pierdes el XP que valían y recibes una misión de castigo.</span>
      <label class="switch"><input type="checkbox" id="hardmode" ${S.settings.hardMode ? 'checked' : ''}><span></span></label></div></div>
    <div class="panel"><p class="sys-title">Copia de seguridad</p>
      <p class="muted" style="margin-top:0">Tus datos solo están en este iPhone. Exporta una copia de vez en cuando.</p>
      <div class="row"><button class="btn grow" data-act="export">Exportar</button><button class="btn ghost grow" data-act="import">Importar</button></div>
      <input type="file" id="import-file" accept="application/json,.json" class="hidden"></div>
    <div class="panel"><p class="sys-title">Zona peligrosa</p>
      <button class="btn red block" data-act="reset">Borrar todo y empezar de cero</button>
      <p class="muted small" style="margin-bottom:0">Ascenso MVP v1 · Día ${programDay()} del programa</p></div>`;
}

function habitModal(id) {
  const h = id ? S.habits.find(x => x.id === id) : { name: '', attr: 'cuerpo', diff: 2, days: [] };
  const days = h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6];
  openModal(`<div class="panel"><p class="sys-title">${id ? 'Editar' : 'Nueva'} misión</p>
    <label class="f">Nombre</label><input class="input" id="h-name" value="${esc(h.name)}" placeholder="Ej: Entrenar 30 min">
    <label class="f">Atributo</label><div class="chips" id="h-attr">${Object.entries(ATTRS).map(([k, a]) => `<button class="chip ${h.attr === k ? 'on' : ''}" data-v="${k}">${a.icon} ${a.name}</button>`).join('')}</div>
    <label class="f">Dificultad</label><div class="chips" id="h-diff">${Object.entries(DIFFS).map(([k, d]) => `<button class="chip ${+h.diff === +k ? 'on' : ''}" data-v="${k}">${d.name} +${d.xp}</button>`).join('')}</div>
    <label class="f">Días</label><div class="chips" id="h-days">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="chip ${days.includes(i) ? 'on' : ''}" data-v="${i}">${WEEKDAYS[i]}</button>`).join('')}</div>
    <div class="row" style="margin-top:16px">${id ? `<button class="btn red sm" data-act="delete-habit" data-id="${id}">Eliminar</button>` : ''}<span class="grow"></span>
    <button class="btn ghost" data-act="close-modal">Cancelar</button><button class="btn" data-act="save-habit" data-id="${id || ''}">Guardar</button></div></div>`);
  // selección de chips
  const single = sel => document.querySelectorAll(`${sel} .chip`).forEach(c => c.onclick = () => { document.querySelectorAll(`${sel} .chip`).forEach(x => x.classList.remove('on')); c.classList.add('on'); });
  single('#h-attr'); single('#h-diff');
  document.querySelectorAll('#h-days .chip').forEach(c => c.onclick = () => c.classList.toggle('on'));
}
function saveHabit(id) {
  const name = document.getElementById('h-name').value.trim();
  if (!name) { toast('Pon un nombre a la misión', true); return; }
  const attr = document.querySelector('#h-attr .chip.on')?.dataset.v || 'cuerpo';
  const diff = +(document.querySelector('#h-diff .chip.on')?.dataset.v || 2);
  let days = [...document.querySelectorAll('#h-days .chip.on')].map(c => +c.dataset.v).sort();
  if (!days.length) { toast('Elige al menos un día', true); return; }
  if (days.length === 7) days = [];
  if (id) Object.assign(S.habits.find(x => x.id === id), { name, attr, diff, days });
  else S.habits.push({ id: uid(), name, attr, diff, days, createdAt: today(), archivedAt: null });
  save(); closeModal(); render();
}
function deleteHabit(id) {
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  // Se archiva (no se borra) para que el historial siga siendo correcto.
  if (h.createdAt === today()) S.habits = S.habits.filter(x => x.id !== id);
  else h.archivedAt = today();
  const L = S.log[today()];
  if (L?.done[id]) { delete L.done[id]; gainXP(-DIFFS[h.diff].xp, h.attr, -DIFFS[h.diff].pts, true); }
  save(); closeModal(); render();
}

/* ======================= Onboarding ======================= */
function renderOnboarding() {
  const o = ui.ob ||= { step: 0, name: '', goal: '', picked: [0, 1, 2, 3], belief: '', truth: '', hard: true };
  const steps = `<div class="steps">${[0, 1, 2, 3].map(i => `<i class="${i <= o.step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (o.step === 0) return `<div class="ob-hero"><div class="big">// SISTEMA ONLINE</div><h1>Has sido elegido.</h1>
    <p class="muted">Durante los próximos 66 días vas a convertir tus hábitos en misiones y tus miedos en jefes que derrotar.</p></div>${steps}
    <div class="panel"><p class="sys-title">Registro de cazador</p>
      <label class="f">¿Cómo te llamas?</label><input class="input" id="ob-name" value="${esc(o.name)}" placeholder="Tu nombre o alias">
      <label class="f">¿Qué quieres conseguir en 66 días?</label><input class="input" id="ob-goal" value="${esc(o.goal)}" placeholder="Ej: Estar en forma y lanzar mi proyecto">
      <button class="btn block" style="margin-top:16px" data-act="ob-next">Aceptar</button></div>`;
  if (o.step === 1) return `${steps}<div class="panel"><p class="sys-title">Elige tus misiones diarias</p>
      <p class="muted" style="margin-top:0">Empieza con 3 a 5. Podrás añadir, editar o quitar en cualquier momento.</p>
      ${PRESET_HABITS.map((h, i) => `<div class="pick ${o.picked.includes(i) ? 'on' : ''}" data-act="ob-pick" data-i="${i}"><div class="check">✓</div><div class="grow">${esc(h.name)}<div class="muted small">${ATTRS[h.attr].icon} ${ATTRS[h.attr].name} · ${DIFFS[h.diff].name}</div></div></div>`).join('')}
      <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="ob-back">Atrás</button><button class="btn grow" data-act="ob-next">Continuar (${o.picked.length})</button></div></div>`;
  if (o.step === 2) return `${steps}<div class="panel danger"><p class="sys-title">Tu primer jefe</p>
      <p class="muted" style="margin-top:0">¿Qué creencia sobre ti mismo te está frenando? Se convertirá en un jefe con barra de vida. Cada acción que la contradiga le hará daño.</p>
      <label class="f">Creencia limitante</label><input class="input" id="ob-belief" value="${esc(o.belief)}" placeholder="Ej: ${esc(BELIEF_EXAMPLES[0])}">
      <label class="f">Nueva verdad</label><input class="input" id="ob-truth" value="${esc(o.truth)}" placeholder="Ej: Soy alguien que cumple lo que se propone">
      <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="ob-back">Atrás</button><button class="btn grow" data-act="ob-next">${o.belief ? 'Continuar' : 'Continuar'}</button></div>
      <p class="muted small">Puedes dejarlo vacío y crearlo más tarde.</p></div>`;
  return `${steps}<div class="panel danger"><p class="sys-title">Modo Duro</p>
      <p style="margin-top:0">Si lo activas:</p>
      <p class="muted">· Las misiones que no completes te restan el XP que valían.<br>· Pierdes la racha.<br>· Al día siguiente aparece una misión de castigo.<br>· Además, un día al azar cada semana aparecerá una misión sorpresa.</p>
      <div class="row between"><b>Activar Modo Duro</b><label class="switch"><input type="checkbox" id="ob-hard" ${o.hard ? 'checked' : ''}><span></span></label></div>
      <div class="row" style="margin-top:16px"><button class="btn ghost" data-act="ob-back">Atrás</button><button class="btn grow" data-act="ob-finish">Despertar</button></div></div>`;
}
function obCapture() {
  const o = ui.ob;
  const v = id => document.getElementById(id)?.value;
  if (o.step === 0) { o.name = v('ob-name') ?? o.name; o.goal = v('ob-goal') ?? o.goal; }
  if (o.step === 2) { o.belief = v('ob-belief') ?? o.belief; o.truth = v('ob-truth') ?? o.truth; }
  if (o.step === 3) o.hard = document.getElementById('ob-hard')?.checked ?? o.hard;
}
function obFinish() {
  obCapture();
  const o = ui.ob;
  const t = today();
  S = defaultState();
  S.profile = { name: o.name.trim() || 'Cazador', goal: o.goal.trim() };
  S.startDate = t;
  S.lastProcessed = addDays(t, -1);
  S.settings.hardMode = o.hard;
  S.habits = o.picked.map(i => ({ id: uid(), ...PRESET_HABITS[i], days: [], createdAt: t, archivedAt: null }));
  if (o.belief.trim()) createBoss(o.belief, o.truth, '');
  addEvent('El Sistema se ha activado. Comienza el Despertar.', 'up');
  S.milestonesSeen = [1];
  ensureSurprise(t);
  save();
  ui.ob = null; ui.tab = 'missions';
  render();
  systemModal('EL DESPERTAR', `<div class="big">Día 1 / ${PROGRAM_DAYS}</div><p>Bienvenido, ${esc(S.profile.name)}.</p><p class="muted">Completa tus misiones diarias para subir de nivel. El Sistema te observa.</p>`);
}

/* ======================= Backup ======================= */
async function exportData() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const name = `ascenso-backup-${today()}.json`;
  const file = new File([blob], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Copia de Ascenso' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!data || !data.startDate || !Array.isArray(data.habits)) throw new Error('formato');
      confirmModal('Importar copia', 'Esto reemplazará todos tus datos actuales por los de la copia.', () => {
        S = Object.assign(defaultState(), data); save(); processDays(); render(); toast('Copia restaurada');
      }, 'Importar');
    } catch { toast('El archivo no es una copia válida', true); }
  };
  r.readAsText(file);
}

/* ======================= Eventos ======================= */
document.addEventListener('click', e => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) { ui.tab = tabBtn.dataset.tab; render(); window.scrollTo(0, 0); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  if (act === 'bg-close') { if (e.target === el && !el.querySelector('.sys-banner')) closeModal(); return; }
  switch (act) {
    case 'close-modal': closeModal(); break;
    case 'habit': toggleHabit(id); break;
    case 'penalty': completePenalty(); break;
    case 'surprise': completeSurprise(); break;
    case 'save-reflection': saveReflection(document.getElementById('reflection').value); break;
    case 'new-boss': newBossModal(); break;
    case 'create-boss':
      if (createBoss(document.getElementById('nb-belief').value, document.getElementById('nb-truth').value, document.getElementById('nb-name').value)) { save(); closeModal(); render(); }
      else toast('Escribe la creencia', true);
      break;
    case 'open-boss': openBoss(id); break;
    case 'hit-boss': { const txt = document.getElementById('boss-ev').value; if (!txt.trim()) { toast('Describe tu acción', true); break; } hitBoss(id, txt); if (S.bosses.find(b => b.id === id && !b.defeatedAt)) openBoss(id); break; }
    case 'delete-boss': closeModal(); confirmModal('Eliminar jefe', 'Se borrará el jefe y su historial.', () => { S.bosses = S.bosses.filter(b => b.id !== id); save(); render(); }, 'Eliminar'); break;
    case 'new-habit': habitModal(null); break;
    case 'edit-habit': habitModal(id); break;
    case 'save-habit': saveHabit(id || null); break;
    case 'delete-habit': deleteHabit(id); break;
    case 'save-profile':
      S.profile.name = document.getElementById('p-name').value.trim() || 'Cazador';
      S.profile.goal = document.getElementById('p-goal').value.trim();
      save(); toast('Perfil guardado'); render(); break;
    case 'export': exportData(); break;
    case 'import': document.getElementById('import-file').click(); break;
    case 'reset': confirmModal('Borrar todo', 'Se eliminarán todos tus datos, hábitos, jefes y progreso. No se puede deshacer.', () => { localStorage.removeItem(STORE_KEY); S = defaultState(); ui.ob = null; render(); }, 'Borrar'); break;
    case 'ob-next': {
      obCapture();
      const o = ui.ob;
      if (o.step === 1 && o.picked.length === 0) { toast('Elige al menos una misión', true); break; }
      o.step++; render(); window.scrollTo(0, 0); break;
    }
    case 'ob-back': obCapture(); ui.ob.step--; render(); break;
    case 'ob-pick': {
      const i = +el.dataset.i, p = ui.ob.picked;
      ui.ob.picked = p.includes(i) ? p.filter(x => x !== i) : [...p, i];
      render(); break;
    }
    case 'ob-finish': obFinish(); break;
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'hardmode') {
    S.settings.hardMode = e.target.checked;
    addEvent(`Modo Duro ${S.settings.hardMode ? 'activado' : 'desactivado'}`);
    save(); render();
  }
  if (e.target.id === 'import-file' && e.target.files[0]) importData(e.target.files[0]);
});

// Al volver a la app (o cambiar de día) se recalcula todo.
let lastDay = today();
function refreshIfNewDay() {
  if (today() !== lastDay) { lastDay = today(); processDays(); render(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshIfNewDay(); });
setInterval(() => {
  refreshIfNewDay();
  const el = document.getElementById('sp-timer');
  if (el) el.textContent = timeLeft();
}, 1000);

/* ======================= Inicio ======================= */
processDays();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});

// Para pruebas desde la consola
window.__ascenso = { get state() { return S; }, processDays, render, save };

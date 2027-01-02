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

// Nombres de rango: solo se cambian aquí. La letra (r) se usa por dentro para colores y dificultad.
const RANKS = [
  { r: 'E', min: 1, title: 'Academia' },
  { r: 'D', min: 5, title: 'Genin' },
  { r: 'C', min: 10, title: 'Chunin' },
  { r: 'B', min: 18, title: 'Jonin' },
  { r: 'A', min: 27, title: 'ANBU' },
  { r: 'S', min: 40, title: 'Kage' },
];

const PRESET_HABITS = [
  { name: 'Entrenar 30 min', attr: 'cuerpo', diff: 2, target: 30, unit: 'min' },
  { name: 'Leer 20 páginas', attr: 'mente', diff: 2, target: 20, unit: 'páginas' },
  { name: 'Levantarme antes de las 7:00', attr: 'disciplina', diff: 2 },
  { name: 'Meditar 10 min', attr: 'espiritu', diff: 1, target: 10, unit: 'min' },
  { name: '1 hora de trabajo profundo', attr: 'oficio', diff: 3 },
  { name: 'Beber 8 vasos de agua', attr: 'cuerpo', diff: 1, target: 8, unit: 'vasos' },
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

// Retos sorpresa: cosas que incomodan y convienen (idea del Reto 3 de «No me puedes lastimar»). Salen el mismo día, así que
// tienen que poder empezarse a cualquier hora. tier: 1 suave · 2 medio · 3 duro · 4 extremo
const CHALLENGE_CATS = {
  cuerpo: 'Cuerpo', mente: 'Mente', social: 'Social', negocio: 'Negocio', incomodidad: 'Incomodidad',
};
const CHALLENGES = [
  { t: 'Sal a caminar 45 minutos sin móvil ni música, aunque no apetezca', a: 'cuerpo', c: 'cuerpo', tier: 1 },
  { t: 'Estira 15 minutos esa parte del cuerpo que siempre te saltas', a: 'cuerpo', c: 'cuerpo', tier: 1 },
  { t: 'Haz 30 minutos del ejercicio que menos te gusta, a ritmo suave', a: 'cuerpo', c: 'cuerpo', tier: 2 },
  { t: 'Ayuno de 18 horas', a: 'cuerpo', c: 'cuerpo', tier: 2 },
  { t: '100 flexiones a lo largo del día', a: 'cuerpo', c: 'cuerpo', tier: 3 },
  { t: 'Corre o camina rápido 10 km', a: 'cuerpo', c: 'cuerpo', tier: 3 },
  { t: 'Ayuno de 24 horas (solo agua, café o té)', a: 'cuerpo', c: 'cuerpo', tier: 4 },
  { t: '300 sentadillas + 200 flexiones hoy', a: 'cuerpo', c: 'cuerpo', tier: 4 },
  { t: 'Lee 20 páginas de algo que te cuesta y llevas tiempo dejando', a: 'mente', c: 'mente', tier: 1 },
  { t: 'Escribe 5 verdades sobre ti que no te gusta admitir', a: 'mente', c: 'mente', tier: 1 },
  { t: 'Aprende algo nuevo 1 hora y explícalo por escrito', a: 'mente', c: 'mente', tier: 2 },
  { t: 'Siéntate 20 minutos en silencio, sin móvil y sin hacer nada', a: 'espiritu', c: 'mente', tier: 2 },
  { t: 'Termina un libro corto o 100 páginas', a: 'mente', c: 'mente', tier: 3 },
  { t: '3 horas de trabajo profundo sin móvil', a: 'mente', c: 'mente', tier: 3 },
  { t: 'Día completo sin pantallas de ocio', a: 'disciplina', c: 'mente', tier: 4 },
  { t: 'Escribe 2.000 palabras sobre tu plan de vida a 5 años', a: 'mente', c: 'mente', tier: 4 },
  { t: 'Escribe a alguien para darle las gracias', a: 'espiritu', c: 'social', tier: 1 },
  { t: 'Llama a alguien con quien llevas tiempo sin hablar', a: 'espiritu', c: 'social', tier: 1 },
  { t: 'Haz un cumplido sincero a 3 personas', a: 'espiritu', c: 'social', tier: 2 },
  { t: 'Invita a alguien a tomar algo o a entrenar', a: 'espiritu', c: 'social', tier: 2 },
  { t: 'Inicia una conversación con un desconocido', a: 'espiritu', c: 'social', tier: 3 },
  { t: 'Ten la conversación difícil que llevas tiempo evitando', a: 'espiritu', c: 'social', tier: 3 },
  { t: 'Habla en público o graba un vídeo de 3 min hablando a cámara y compártelo', a: 'espiritu', c: 'social', tier: 4 },
  { t: 'Organiza un plan con 3 personas para esta semana', a: 'espiritu', c: 'social', tier: 4 },
  { t: 'Termina la tarea que llevas más de una semana aplazando', a: 'oficio', c: 'negocio', tier: 1 },
  { t: 'Ordena tu bandeja de entrada a cero', a: 'oficio', c: 'negocio', tier: 1 },
  { t: 'Crea y publica una pieza de contenido', a: 'oficio', c: 'negocio', tier: 2 },
  { t: 'Contacta con 3 clientes o colaboradores potenciales', a: 'oficio', c: 'negocio', tier: 2 },
  { t: 'Lanza algo pequeño: una oferta, un post o una mejora', a: 'oficio', c: 'negocio', tier: 3 },
  { t: 'Pide feedback honesto a 3 clientes', a: 'oficio', c: 'negocio', tier: 3 },
  { t: 'Contacta con 10 clientes potenciales', a: 'oficio', c: 'negocio', tier: 4 },
  { t: 'Publica contenido 3 veces hoy en tus canales', a: 'oficio', c: 'negocio', tier: 4 },
  { t: 'Ducha fría de 1 minuto', a: 'disciplina', c: 'incomodidad', tier: 1 },
  { t: 'Cero azúcar hoy', a: 'disciplina', c: 'incomodidad', tier: 1 },
  { t: 'Haz entera la tarea de casa que más pereza te da', a: 'disciplina', c: 'incomodidad', tier: 1 },
  { t: 'Plancha, friega u ordena eso que llevas días mirando de reojo', a: 'disciplina', c: 'incomodidad', tier: 1 },
  { t: 'Haz ahora mismo lo que más pereza te dé de todo el día', a: 'disciplina', c: 'incomodidad', tier: 1 },
  { t: 'Haz una cosa que evitas y, al terminar, otra más', a: 'disciplina', c: 'incomodidad', tier: 2 },
  { t: 'Día completo sin redes sociales', a: 'disciplina', c: 'incomodidad', tier: 2 },
  { t: 'Pide algo que normalmente no pedirías (ayuda, descuento, feedback)', a: 'espiritu', c: 'incomodidad', tier: 2 },
  { t: 'Ducha fría de 3 minutos', a: 'disciplina', c: 'incomodidad', tier: 3 },
  { t: 'Tres cosas que evitas, una detrás de otra', a: 'disciplina', c: 'incomodidad', tier: 3 },
  { t: 'Haz hoy algo que te dé miedo y anótalo', a: 'espiritu', c: 'incomodidad', tier: 3 },
  { t: '2 horas seguidas con tu mayor debilidad, sin distracciones', a: 'disciplina', c: 'incomodidad', tier: 4 },
  { t: '24 horas sin móvil salvo llamadas', a: 'disciplina', c: 'incomodidad', tier: 4 },
];
const TIERS = {
  1: { name: 'Suave', xp: 100, fail: 50 },
  2: { name: 'Medio', xp: 150, fail: 75 },
  3: { name: 'Duro', xp: 220, fail: 110 },
  4: { name: 'Extremo', xp: 300, fail: 150 },
};
const RANK_TIER = { E: 1, D: 2, C: 2, B: 3, A: 3, S: 4 };
const REROLL_COST = 30;
const SURPRISES_PER_WEEK = 2, SURPRISE_FULL_WEEK = 4; // si quedan menos de 4 días de semana, solo sale una
const OWN_CHALLENGE_CHANCE = 0.5, SURPRISE_MEMORY = 8; // hasta la mitad de las veces sale de tu lista; no se repiten los 8 últimos
const BOSS_CHALLENGE_CHANCE = 0.35;
const BOSS_CRIT = 40;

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
    goals: [],
    log: {},        // fecha -> { done: {habitId: true}, penalty, reflection, summary }
    surprises: {},  // lunes de la semana (la segunda, con #2) -> { date, text, attr, done, resolved }
    bosses: [],
    lastProcessed: null,
    milestonesSeen: [],
    events: [],
    stats: { habitsDone: 0, perfectDays: 0, reflections: 0, bossHits: 0, bossKills: 0, surprisesDone: 0, penaltiesDone: 0, focusSessions: 0, focusMinutes: 0, breathSessions: 0, meditSessions: 0, meditMinutes: 0, workouts: 0, booksDone: 0, journalEntries: 0, goalSteps: 0, goalsDone: 0, releases: 0, faces: 0, rescues: 0, routines: 0, impulses: 0, rewards: 0, principlesApplied: 0, mentorAnswers: 0, pathShugyo: 0, pathHara: 0, pathPica: 0, pathSeiza: 0, pathShokunin: 0, pathGaman: 0, pathGambaru: 0, pathOwn: 0, caveDays: 0 },
    achievements: {}, // id -> fecha
    paths: newPaths(), // senderos (senderos.js)
    cave: null, // Semana Infernal (infernal.js)
    truces: [], awayNo: null, rescue: null, rescuedAt: null, // días difíciles (dias.js)
    routines: [], routineRun: null, // rutinas encadenadas (rutinas.js)
    impulse: null, impulses: [], loot: { coins: 0, rewards: [], log: [] }, // impulso.js
    focus: null,      // temporizador en curso { mode, minutes, startAt, endAt, attr, habitId }
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return fromData(JSON.parse(raw));
  } catch (e) {
    console.warn('No se pudo leer el estado', e);
    // Se aparta lo ilegible antes de que save() lo pise y se intenta la última copia automática.
    try {
      localStorage.setItem(BROKEN_KEY, localStorage.getItem(STORE_KEY));
      const a = readAuto();
      if (a) { const st = fromData(JSON.parse(a.raw)); setTimeout(() => toast('Datos dañados: he recuperado la última copia automática', true), 500); return st; }
    } catch (e2) { console.warn('Tampoco se pudo recuperar la copia', e2); }
  }
  return defaultState();
}
/** Completa campos nuevos en copias antiguas (contadores calculados desde el historial). */
function fromData(data) { return migrate(Object.assign(defaultState(), data), !data.stats); }
function migrate(st, backfill) {
  const base = defaultState().stats;
  if (backfill) {
    st.stats = { ...base };
    for (const L of Object.values(st.log || {})) {
      st.stats.habitsDone += Object.keys(L.done || {}).length;
      if (L.reflection) st.stats.reflections++;
      if (L.penalty?.done) st.stats.penaltiesDone++;
      if (L.allDoneAnnounced) st.stats.perfectDays++;
    }
    for (const b of st.bosses || []) { st.stats.bossHits += b.evidence.length; if (b.defeatedAt) st.stats.bossKills++; }
    st.stats.surprisesDone = Object.values(st.surprises || {}).filter(x => x.done).length;
  }
  st.stats = { ...base, ...st.stats };
  st.achievements ||= {};
  st.goals ||= [];
  migratePaths(st);
  return st;
}
function save() {
  if (S.startDate) checkAchievements();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { console.warn(e); toast('No se ha podido guardar: el iPhone no deja más espacio. Exporta una copia.', true); }
  updateBadge();
}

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
    const fB = formIndex(before.lvl), fA = formIndex(after.lvl);
    if (fA > fB) addEvent(`Evolución: ${FORMS[fA].name}`, 'up');
    if (rankAfter.r !== rankBefore.r) addEvent(`Nuevo rango: ${rankAfter.title}`, 'up');
    levelScene(before, after);
  } else if (after.lvl < before.lvl) {
    addEvent(`Bajaste al nivel ${after.lvl}`, 'down');
  } else if (amount > 0) flyXP(before, after);
}

/* ======================= Protagonista ======================= */
const FORMS = [
  { name: 'Despertado', desc: 'Acabas de abrir los ojos. Todavía sin color: solo la decisión de empezar.' },
  { name: 'Iniciado', desc: 'Chaqueta abierta y el color de vuelta. Ya no te rindes el primer día.' },
  { name: 'Rastreador', desc: 'Equipo de cazador y auricular conectado: empiezas a ver tus patrones.' },
  { name: 'Cazador', desc: 'Chaleco táctico y primeras chispas. Sales a cazar a diario.' },
  { name: 'Veterano', desc: 'Armadura táctica con circuitos encendidos. Las misiones ya no te asustan.' },
  { name: 'Élite', desc: 'Primera espada y armadura con circuitos. Tu energía recorre el equipo.' },
  { name: 'Campeón', desc: 'Espada a la espalda y un aura que sube desde el suelo. Los jefes empiezan a temerte.' },
  { name: 'Paladín', desc: 'Armadura dorada y espada de luz. La disciplina es tu arma.' },
  { name: 'Ascendido', desc: 'Armadura dorada y ojos que brillan. Lo que antes costaba ahora es quien eres.' },
  { name: 'Leyenda', desc: 'Pelo platino, alas de energía y halo. Ya no persigues el cambio: lo irradias.' },
];
const formIndex = lvl => Math.min(FORMS.length - 1, Math.floor(lvl / 5));
const formMinLvl = i => Math.max(1, i * 5);
const CLASS_HEX = { cuerpo: '#87a06a', mente: '#6e9e98', disciplina: '#e5a54b', espiritu: '#8c7db3', oficio: '#c56f7c', balanced: '#d8693a', none: '#b7aa92' };
let avatarSeq = 0;
// Retrato del protagonista (imagen de Mauro) con efectos que se suman en cada forma.
const protaImg = stage => `img/${['prota', 'prota-5', 'prota-10', 'prota-15', 'prota-20', 'prota-25', 'prota-30', 'prota-35', 'prota-40', 'prota-45'][stage]}.jpg`;
const EYES = [[57, 51.6], [76.5, 52.5]]; // posición de los ojos en el retrato (viewBox 120×142)
function avatarSVG(stage, accent = '#e5a54b', extra = '') {
  const id = 'av' + (++avatarSeq);
  const gold = '#e9c46a', trim = stage >= 9 ? gold : accent;
  const glow = `filter="url(#${id}g)"`;
  const imgFilter = stage === 0 ? 'saturate(.5) brightness(.78)' : stage === 1 ? 'saturate(.8) brightness(.9)' : 'none';
  let fx = '';
  // luz de energía desde abajo y bordes
  if (stage >= 4) fx += `<rect width="120" height="142" fill="url(#${id}rim)" style="mix-blend-mode:screen" class="${stage >= 6 ? 'av-aura' : ''}"/>`;
  if (stage >= 6) fx += `<rect width="120" height="142" fill="url(#${id}up)" style="mix-blend-mode:screen" opacity=".9"/>`;
  // HUD: esquinas de visor
  if (stage >= 2) fx += `<g stroke="${trim}" stroke-width="1.6" fill="none" opacity=".85"><path d="M6 16 L6 6 L16 6"/><path d="M104 6 L114 6 L114 16"/><path d="M6 126 L6 136 L16 136"/><path d="M114 126 L114 136 L104 136"/></g>`;
  if (stage >= 2) fx += `<g font-family="Space Mono, monospace" font-size="4.2" fill="${trim}" opacity=".85"><text x="9" y="13">LV ${formMinLvl(stage)}+</text><text x="111" y="133" text-anchor="end">${FORMS[stage].name.toUpperCase()}</text></g>`;
  // circuitos laterales
  if (stage >= 5) fx += `<g stroke="${trim}" stroke-width="1.2" fill="none" ${glow} opacity=".9"><path d="M2 70 L10 70 L14 76 L14 100 L8 106"/><circle cx="8" cy="106" r="1.6" fill="${trim}"/><path d="M118 60 L110 60 L106 66 L106 92 L112 98"/><circle cx="112" cy="98" r="1.6" fill="${trim}"/></g>`;
  // rayos de energía
  if (stage >= 7) fx += `<g stroke="${trim}" stroke-width="1.4" fill="none" stroke-linejoin="round" ${glow} class="av-bolt"><path d="M18 142 L24 120 L19 116 L28 92"/><path d="M104 142 L97 124 L103 119 L94 98"/></g>`;
  // ojos que brillan
  if (stage === 8) fx += EYES.map(([x, y], i) => `<g class="av-eyes" ${glow}><ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.6" fill="${trim}" opacity=".7" style="mix-blend-mode:screen"/><path d="M${x + 2} ${y} L${x + 12 + i * 3} ${y - 3}" stroke="${trim}" stroke-width="1" opacity=".75"/></g>`).join('');
  // chispas
  if (stage >= 3) {
    const n = Math.min(10, 2 + stage);
    for (let i = 0; i < n; i++) {
      const x = 8 + (i * 37 % 104), y = 90 + (i * 23 % 48), sz = i % 3 ? 2 : 3;
      fx += `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${i % 4 === 0 && stage >= 9 ? gold : accent}" class="av-p" style="animation-delay:${(i * .37).toFixed(2)}s"/>`;
    }
  }
  // halo
  if (stage >= 9) fx += `<ellipse cx="68" cy="9" rx="24" ry="4.5" fill="none" stroke="${gold}" stroke-width="2.5" ${glow}/><rect x="1.5" y="1.5" width="117" height="139" fill="none" stroke="${gold}" stroke-width="2"/>`;
  return `<svg viewBox="0 0 120 142" class="avatar-svg ${extra}" aria-label="Protagonista: ${FORMS[stage].name}"><defs>
    <filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${id}rim" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="${accent}" stop-opacity="0"/><stop offset="1" stop-color="${accent}" stop-opacity="${stage >= 8 ? .75 : .45}"/></radialGradient>
    <linearGradient id="${id}up" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${trim}" stop-opacity=".3"/><stop offset=".45" stop-color="${trim}" stop-opacity="0"/></linearGradient>
    <pattern id="${id}sl" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".07"/></pattern>
  </defs><g class="av-body"><image href="${protaImg(stage)}" width="120" height="142" preserveAspectRatio="xMidYMid slice" style="filter:${imgFilter}"/></g>${fx}<rect width="120" height="142" fill="url(#${id}sl)" pointer-events="none"/></svg>`;
}
function myAvatar(lvl = levelInfo(S.xp).lvl, extra = '') {
  return avatarSVG(formIndex(lvl), CLASS_HEX[hunterClass().key] || '#e5a54b', extra);
}
function evolutionModal() {
  const lvl = levelInfo(S.xp).lvl, cur = formIndex(lvl);
  const acc = CLASS_HEX[hunterClass().key] || '#e5a54b';
  const next = cur < FORMS.length - 1 ? formMinLvl(cur + 1) : null;
  openModal(`<div class="panel"><div class="row between"><p class="sys-title">Evolución</p><button class="btn sm ghost" data-act="close-modal">✕</button></div>
    <div class="evo-hero">${avatarSVG(cur, acc)}<div><div class="class-name" style="margin:0">${FORMS[cur].name}</div><p class="muted small" style="margin:4px 0">${esc(FORMS[cur].desc)}</p>
    <p class="small" style="margin:0">${next ? `Próxima forma en el <b>nivel ${next}</b> (te faltan ${next - lvl}).` : 'Forma final alcanzada.'}</p>
    <p class="muted small" style="margin:6px 0 0">El color de tu energía viene de tu clase: <b>${esc(hunterClass().name)}</b>.</p></div></div>
    <button class="btn ghost block sm" style="margin-bottom:12px" data-act="wallpaper">🖼 Crear fondo de pantalla</button>
    <div class="evo-grid">${FORMS.map((f, i) => `<div class="evo ${i > cur ? 'locked' : ''} ${i === cur ? 'cur' : ''}">${avatarSVG(i, acc)}<b>${i > cur ? '???' : f.name}</b><span>Nv ${formMinLvl(i)}</span></div>`).join('')}</div></div>`);
}

/* ======================= Lógica de días ======================= */
const dayMatches = (h, d) => !h.days || h.days.length === 0 || h.days.includes(parseDate(d).getDay());
const activeHabits = d => S.habits.filter(h => h.createdAt <= d && (!h.archivedAt || h.archivedAt > d) && dayMatches(h, d) && caveFits(h, d));
const dayLog = d => (S.log[d] ||= { done: {} });
/** Misiones que cuentan para el día: diarias/por días, no semanales y no omitidas. En tregua, ninguna. */
const requiredHabits = d => { if (inTruce(d)) return []; const L = S.log[d] || {}; return activeHabits(d).filter(h => !h.perWeek && !L.skipped?.[h.id]); };
const SKIPS_PER_WEEK = 1;
function skipsThisWeek(t = today()) {
  const ws = weekStart(t); let n = 0;
  for (let i = 0; i < 7; i++) n += Object.keys(S.log[addDays(ws, i)]?.skipped || {}).length;
  return n;
}
/** Veces completada una misión semanal en la semana de d (hasta d incluido). */
function weekCount(h, d) {
  const ws = weekStart(d); let n = 0;
  for (let x = ws; x <= d; x = addDays(x, 1)) if (S.log[x]?.done?.[h.id]) n++;
  return n;
}
/** Racha por misión: días seguidos cumplidos (diarias) o semanas seguidas con el objetivo (semanales). */
function habitStreak(h) {
  const t = today();
  if (h.perWeek) {
    // las semanas con tregua o Semana Infernal piden menos veces, en proporción a los días que quedan
    const need = ws => Math.ceil(h.perWeek * (7 - restDays(ws, addDays(ws, 6))) / 7);
    let n = weekCount(h, t) >= h.perWeek ? 1 : 0;
    for (let ws = addDays(weekStart(t), -7); ws >= weekStart(h.createdAt); ws = addDays(ws, -7)) {
      if (!need(ws)) continue;
      if (weekCount(h, addDays(ws, 6)) >= need(ws)) n++; else break;
    }
    return { n, unit: 'sem' };
  }
  let n = S.log[t]?.done?.[h.id] ? 1 : 0;
  for (let d = addDays(t, -1); d >= h.createdAt; d = addDays(d, -1)) {
    if (!dayMatches(h, d) || S.log[d]?.skipped?.[h.id]) continue;
    if (S.log[d]?.done?.[h.id]) n++; else if (restsOn(h, d)) continue; else break;
  }
  return { n, unit: 'd' };
}
const stepFor = h => h.target <= 20 ? 1 : h.target <= 60 ? 5 : h.target <= 500 ? 10 : 500;

/** Cierra los días pasados que aún no se han procesado: rachas, Modo Duro y misión sorpresa. */
function processDays() {
  if (!S.startDate) return;
  ensureCave();
  const t = today();
  const yesterday = addDays(t, -1);
  let d = S.lastProcessed ? addDays(S.lastProcessed, 1) : S.startDate;
  let missedRecently = false;
  // Si ayer quedó algo sin marcar, se deja abierto hasta las 12:00 para poder marcarlo.
  // Si has estado varios días fuera, no se cierra nada hasta que digas si fue una tregua.
  const limit = awayPending() ? S.lastProcessed : yesterdayPending() ? addDays(yesterday, -1) : yesterday;
  while (d <= limit) {
    const hs = requiredHabits(d);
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
        offerRescue(S.streak, d);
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
    // Misiones semanales: se evalúan al cerrar el domingo
    if (parseDate(d).getDay() === 0) {
      const ws = weekStart(d);
      for (const h of S.habits.filter(x => x.perWeek && x.createdAt <= d && (!x.archivedAt || x.archivedAt > ws))) {
        const from = h.createdAt > ws ? h.createdAt : ws;
        const daysActive = diffDays(from, d) + 1 - restDays(from, d);
        const need = Math.ceil(h.perWeek * Math.min(7, daysActive) / 7);
        const got = weekCount(h, d);
        if (got < need && S.settings.hardMode) {
          const lost = (need - got) * DIFFS[h.diff].xp;
          gainXP(-lost, null, 0, true);
          addEvent(`[MODO DURO] −${lost} XP: «${h.name}» ${got}/${need} esta semana`, 'down');
        }
      }
    }
    // Misión sorpresa no completada
    for (const s of Object.values(S.surprises)) {
      if (s.date === d && !s.done && !s.resolved) {
        s.resolved = true;
        if (inTruce(d) || inCave(d)) { s.truce = true; continue; } // no cuenta como fallo: volverá a salir si queda semana
        const fail = s.fail ?? TIERS[currentTier()].fail;
        gainXP(-fail, null, 0, true);
        addEvent(`Misión sorpresa fallida: −${fail} XP`, 'down');
      }
    }
    d = addDays(d, 1);
  }
  if (limit >= addDays(S.startDate, -1) && !(S.lastProcessed >= limit)) S.lastProcessed = limit;
  // Misión de castigo para hoy
  if (missedRecently && S.settings.hardMode && !startIsToday() && !inTruce(t)) { // el día de empezar de cero no se arrastran castigos
    const L = dayLog(t);
    if (!L.penalty) {
      L.penalty = { text: pick(PENALTY_MISSIONS), done: false };
      setTimeout(() => systemModal('PENALIZACIÓN', `<p>No completaste tus misiones diarias.</p><div class="big" style="font-size:18px">${esc(L.penalty.text)}</div><p class="muted">Complétala hoy o perderás ${XP.penaltyMissFail} XP más.</p>`, 'danger'), 300);
    }
  }
  closePaths();
  closeCave();
  ensureSurprise(t);
  checkMilestones();
  save();
}

/** Reparte las misiones sorpresa de la semana en días al azar y distintos, desde hoy hasta el domingo. */
function ensureSurprise(t) {
  if (inTruce(t) || inCave(t)) return;
  const wk = weekStart(t);
  const slots = Array.from({ length: SURPRISES_PER_WEEK }, (_, i) => i ? `${wk}#${i + 1}` : wk);
  const live = slots.filter(k => S.surprises[k] && !S.surprises[k].truce); // las que cayeron en tregua se vuelven a sortear
  const left = diffDays(t, addDays(wk, 6)) + 1;
  const want = left >= SURPRISE_FULL_WEEK ? SURPRISES_PER_WEEK : 1;
  const used = live.map(k => S.surprises[k].date);
  // Si la semana ya tenía alguna, la que falta sale a partir de mañana, no a mitad de hoy.
  const days = Array.from({ length: left }, (_, i) => addDays(t, i)).filter(d => !used.includes(d) && !(live.length && d === t) && !inCave(d));
  for (const k of slots.filter(x => !live.includes(x)).slice(0, Math.max(0, want - live.length))) {
    if (!days.length) break;
    const [date] = days.splice(Math.floor(Math.random() * days.length), 1);
    // El reto concreto se decide el mismo día (según tu rango y jefes de ese momento).
    S.surprises[k] = { date, done: false, resolved: false };
  }
  const keys = Object.keys(S.surprises).sort();
  while (keys.length > 52 * SURPRISES_PER_WEEK) delete S.surprises[keys.shift()];
}
const currentTier = () => RANK_TIER[rankFor(levelInfo(S.xp).lvl).r];
/** Elige el reto: tu lista de lo que incomoda o los de tu rango en las categorías activas y, a veces, ligado a un jefe. */
function rollChallenge(sp, exclude) {
  const tier = currentTier();
  const cats = S.settings.surpriseCats?.length ? S.settings.surpriseCats : Object.keys(CHALLENGE_CATS);
  const recent = Object.values(S.surprises).filter(s => s.text && s !== sp).sort((a, b) => b.date.localeCompare(a.date)).slice(0, SURPRISE_MEMORY).map(s => s.text);
  const fresh = list => list.filter(c => c.t !== exclude && !recent.includes(c.t));
  const own = fresh((S.customChallenges || []).map(c => ({ ...c, tier })));
  const base = [...CHALLENGES.filter(c => cats.includes(c.c) && c.tier === tier), ...pathChallenges().filter(c => cats.includes(c.c))];
  const pool = fresh(base);
  const others = base.filter(c => c.t !== exclude);
  const m = pick(own.length && (!pool.length || Math.random() < OWN_CHALLENGE_CHANCE) ? own
    : pool.length ? pool : others.length ? others : CHALLENGES.filter(c => c.tier === tier));
  const alive = S.bosses.filter(b => !b.defeatedAt && b.kind !== 'gambaru' && !bossPaused(b)); // Gambaru solo cae terminándolo
  const boss = alive.length && Math.random() < BOSS_CHALLENGE_CHANCE ? pick(alive) : null;
  Object.assign(sp, { text: m.t, attr: m.a, cat: m.c, path: m.path || null, tier: m.tier, xp: TIERS[m.tier].xp, fail: TIERS[m.tier].fail, bossId: boss ? boss.id : null, custom: !!m.id });
}
function todaysSurprise() {
  if (inTruce(today()) || inCave(today())) return undefined;
  const sp = Object.values(S.surprises).find(s => s.date === today());
  if (sp && !sp.text) { rollChallenge(sp); save(); }
  return sp;
}
function rerollSurprise() {
  const sp = todaysSurprise();
  if (!sp || sp.done || sp.rerolled) return;
  if (S.xp < REROLL_COST) { toast('No tienes XP suficiente', true); return; }
  const old = sp.text;
  gainXP(-REROLL_COST, null, 0);
  rollChallenge(sp, old);
  sp.rerolled = true;
  addEvent(`Reto sorpresa cambiado (−${REROLL_COST} XP)`);
  save(); render();
}

function programDay() { return S.startDate ? programDayOf(today()) : 0; }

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
/** Marca o desmarca una misión del día t (hoy, o ayer si sigue abierto): XP, atributos, monedas y aviso de día perfecto.
 *  mini = se hizo la versión mínima. Marcarla entera después suma la diferencia. */
function setHabitDone(h, done, t = today(), mini = false) {
  const L = dayLog(t);
  const wasMin = !!L.min?.[h.id];
  if (!done && L.done[h.id]) {
    const g = habitGain(h, wasMin);
    delete L.done[h.id];
    if (wasMin) delete L.min[h.id];
    S.stats.habitsDone = Math.max(0, S.stats.habitsDone - 1);
    gainXP(-g.xp, h.attr, -g.pts); addCoins(-g.coins, t);
  } else if (done && L.done[h.id] && wasMin && !mini) {
    const g = habitGain(h), m = habitGain(h, true);
    delete L.min[h.id];
    gainXP(g.xp - m.xp, h.attr, g.pts - m.pts); addCoins(g.coins - m.coins, t);
    if (t === today()) tryRescue();
  } else if (done && !L.done[h.id]) {
    const g = habitGain(h, mini);
    L.done[h.id] = true;
    if (mini) (L.min ||= {})[h.id] = true;
    if (L.skipped) delete L.skipped[h.id];
    S.stats.habitsDone++;
    gainXP(g.xp, h.attr, g.pts); addCoins(g.coins, t);
    if (t === today()) tryRescue();
    const hs = requiredHabits(t);
    if (hs.length && hs.every(x => L.done[x.id]) && !L.allDoneAnnounced) {
      L.allDoneAnnounced = true;
      S.stats.perfectDays++;
      addEvent('Misiones diarias completadas', 'up');
      if (t !== today()) return;
      setTimeout(() => systemModal('MISIÓN DIARIA COMPLETADA', `<div class="big">✓</div><p>Has completado todas las misiones de hoy.</p><p class="muted">Racha actual: ${S.streak} días + hoy</p>`), 250);
    }
  }
}
function toggleHabit(id, t = today()) {
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  const L = dayLog(t);
  if (h.target && !L.min?.[id]) {
    L.prog ||= {};
    L.prog[id] = L.done[id] ? 0 : h.target;
  }
  setHabitDone(h, !L.done[id], t);
  save(); render();
}
/** Suma progreso a una misión medible (páginas, minutos...). */
function addProgress(id, delta) {
  const h = S.habits.find(x => x.id === id);
  if (!h || !h.target) return;
  const L = dayLog(today());
  L.prog ||= {};
  L.prog[id] = Math.max(0, Math.min(h.target * 10, (L.prog[id] || 0) + delta));
  if (L.prog[id] >= h.target || !L.min?.[id]) setHabitDone(h, L.prog[id] >= h.target); // la mínima no se pierde por no llegar al objetivo
  save(); render();
}
function skipHabit(id) {
  const L = dayLog(today());
  if (skipsThisWeek() >= SKIPS_PER_WEEK) { toast(`Solo puedes omitir ${SKIPS_PER_WEEK} misión por semana`, true); return; }
  (L.skipped ||= {})[id] = true;
  addEvent(`Misión omitida: ${S.habits.find(x => x.id === id)?.name || ''}`);
  save(); render();
  return true;
}
function unskipHabit(id) {
  const L = dayLog(today());
  if (L.skipped) delete L.skipped[id];
  save(); render();
}
function completePenalty(t = today()) {
  const L = dayLog(t);
  if (!L.penalty || L.penalty.done) return;
  L.penalty.done = true;
  S.stats.penaltiesDone++;
  gainXP(XP.penaltyDone, 'disciplina', 1);
  addEvent('Penalización cumplida', 'up');
  if (t === today()) tryRescue();
  save(); render();
}
function completeSurprise(s = todaysSurprise()) {
  if (!s || s.done) return;
  s.done = true; s.resolved = true;
  if (s.path) recordPath(s.path, s.date, s.text);
  S.stats.surprisesDone++;
  const xp = s.xp ?? XP.surprise;
  gainXP(xp, s.attr, 5); addCoins(SURPRISE_COINS);
  addEvent(`Misión sorpresa completada: +${xp} XP`, 'up');
  const b = s.bossId && S.bosses.find(x => x.id === s.bossId && !x.defeatedAt);
  if (b) {
    noteHit(b, b.hp, BOSS_CRIT);
    b.hp = Math.max(0, b.hp - BOSS_CRIT);
    b.evidence.unshift({ date: today(), text: `⚡ Reto sorpresa: ${s.text}`, dmg: BOSS_CRIT });
    S.stats.bossHits++;
    toast(`¡Golpe crítico! −${BOSS_CRIT} HP a ${b.name}`);
    if (b.hp === 0) {
      b.defeatedAt = today(); S.stats.bossKills++; addCoins(BOSS_COINS);
      addEvent(`Jefe derrotado: ${b.name}`, 'up');
      bossDownScene(b, `+${XP.bossKill} XP · Espíritu +5`);
      gainXP(XP.bossKill, 'espiritu', 5, true);
    }
  }
  save(); render();
}
function saveReflection(text) {
  text = text.trim();
  if (!text) return;
  const L = dayLog(today());
  const first = !L.reflection;
  L.reflection = text;
  if (first) { S.stats.reflections++; gainXP(XP.reflection, 'espiritu', 1); }
  else toast('Reflexión actualizada');
  save(); render();
}
function hitBoss(id, text) {
  const b = S.bosses.find(x => x.id === id);
  if (!b || b.defeatedAt || !text.trim()) return;
  if (b.kind === 'gambaru') { hitGambaru(b, text.trim()); save(); render(); return; }
  const dmg = 15 + Math.floor(Math.random() * 11);
  gainXP(XP.bossHit, 'espiritu', 1, true);
  toast(`−${dmg} HP a ${b.name} · +${XP.bossHit} XP`);
  damageBoss(b, dmg, text.trim());
  save(); render();
}
/** Quita vida a un jefe, guarda el golpe en su historial y lo derrota si llega a 0. */
function damageBoss(b, dmg, text) {
  if (!b || b.defeatedAt) return;
  noteHit(b, b.hp, dmg);
  b.hp = Math.max(0, b.hp - dmg);
  b.evidence.unshift({ date: today(), text, dmg });
  S.stats.bossHits++;
  if (b.hp === 0) {
    b.defeatedAt = today();
    S.stats.bossKills++; addCoins(BOSS_COINS);
    addEvent(`Jefe derrotado: ${b.name}`, 'up');
    if (!sceneOpen()) closeModal(); // una subida de nivel en marcha no se corta
    const attr = b.kind === 'gambaru' ? 'disciplina' : 'espiritu';
    if (b.kind === 'gambaru') recordPath('gambaru', today(), b.belief);
    bossDownScene(b, `+${XP.bossKill} XP · ${ATTRS[attr].name} +5`);
    gainXP(XP.bossKill, attr, 5, true);
  }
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
  document.getElementById('modal-root').innerHTML = `<div class="modal-bg" data-act="bg-close"><div class="modal" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`;
  document.querySelector('#modal-root .modal').focus({ preventScroll: true }); // el lector de pantalla entra en la ventana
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
  applyTheme();
  bar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.tab === ui.tab));
  const drafts = takeDrafts();
  app.innerHTML = { missions: renderMissions, goals: renderGoals, bosses: renderBosses, focus: renderTools, progress: renderProgress, system: renderSystem }[ui.tab]();
  putDrafts(drafts);
}

/** Cabecera. En Misiones va en pequeño, para que las misiones se vean nada más abrir; entera está en Progreso. */
function statusPanel(small = false) {
  const li = levelInfo(S.xp);
  const rk = rankFor(li.lvl);
  const pd = programDay();
  const segs = 12, filled = Math.floor(li.cur / li.need * segs);
  const bar = Array.from({ length: segs }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('');
  const mini = Object.entries(ATTRS).map(([k, a]) => `<div class="mini"><span>${a.name.slice(0, 3)}</span><b>${S.attrs[k] || 0}</b></div>`).join('');
  const top = `<div class="topline">
      <div class="dayhead ${pd > PROGRAM_DAYS ? 'long' : ''}">${pd <= PROGRAM_DAYS ? `DÍA ${pd}<small>/${PROGRAM_DAYS}</small>` : 'DESPERTADO'}</div>
      <div class="pills"><span class="pill fire">🔥 ${S.streak}</span>${small ? '' : `<span class="pill">✦ ${S.xp}</span>`}${inTruce(today()) ? '<span class="pill rest-pill">TREGUA</span>' : S.settings.hardMode ? '<span class="pill hard">DURO</span>' : ''}</div>
    </div>`;
  if (small) return `${top}<div class="panel hero hero-sm r-${rk.r}">
      <button class="hero-avatar" data-act="evolution" aria-label="Ver evolución">${myAvatar(li.lvl)}</button>
      <button class="hero-go" data-tab="progress" aria-label="Ver tu progreso"><span class="hero-name">${esc(S.profile.name || 'Cazador')}</span><span class="row between"><b>LV ${li.lvl} <span class="rk-name">${esc(rk.title)}</span></b><span class="muted" aria-hidden="true">›</span></span>
        <span class="segbar">${bar}</span><span class="muted small">${li.cur}/${li.need} XP para el nivel ${li.lvl + 1}</span></button></div>`;
  return `${top}
    <div class="panel hero r-${rk.r}">
      <div class="hero-grid"><div class="hero-info">
        <h1>${esc(S.profile.name || 'Cazador')}</h1>
        <div class="lv"><span>LV</span>${li.lvl}</div>
        <div class="muted small">Rango <span class="rk-name">${esc(rk.title)}</span> · ${li.cur}/${li.need} XP</div>
        <div class="form-name">◇ ${FORMS[formIndex(li.lvl)].name}</div>
      </div>
      <button class="hero-avatar" data-act="evolution" aria-label="Ver evolución">${myAvatar(li.lvl)}<div class="rank-badge r-${rk.r}">${esc(rk.title)}</div></button></div>
      <div class="segbar">${bar}</div>
      <div class="minis">${mini}</div>
    </div>`;
}

function renderMissions() {
  const t = today();
  const L = S.log[t] || { done: {} };
  const sp = todaysSurprise();
  const prompt = REFLECTION_PROMPTS[diffDays('2026-01-01', t) % REFLECTION_PROMPTS.length];
  let html = statusPanel(true);
  html += startBanner();
  if (!startIsToday() || S.settings.planOff) html += awayPanel() || yesterdayPanel(); // el día 1 no hace falta cerrar ayer
  html += trucePanel() + rescuePanel();

  if (L.penalty) {
    html += `<div class="panel danger"><p class="sys-title">Misión de castigo</p>
      <div class="mission ${L.penalty.done ? 'done' : ''}" data-act="penalty">
        <div class="check">✓</div><div class="grow"><div class="m-name">${esc(L.penalty.text)}</div>
        <div class="m-meta">Si no la cumples hoy: −${XP.penaltyMissFail} XP</div></div></div></div>`;
  }
  if (sp) {
    const boss = sp.bossId && S.bosses.find(b => b.id === sp.bossId && !b.defeatedAt);
    const xp = sp.xp ?? XP.surprise, fail = sp.fail ?? XP.surpriseFail;
    html += `<div class="panel gold"><div class="row between"><p class="sys-title">⚡ Misión sorpresa</p>${sp.tier ? `<span class="tier t${sp.tier}">${TIERS[sp.tier].name}</span>` : ''}</div>
      ${boss ? `<div class="boss-link">☠ Reto de jefe: golpe crítico de −${BOSS_CRIT} HP a <b>${esc(boss.name)}</b></div>` : ''}
      <div class="mission ${sp.done ? 'done' : ''}" data-act="surprise">
        <div class="check">✓</div><div class="grow"><div class="m-name">${esc(sp.text)}</div>
        <div class="m-meta">${ATTRS[sp.attr].icon} ${ATTRS[sp.attr].name}${sp.custom ? ' · De tu lista' : sp.cat ? ` · ${CHALLENGE_CATS[sp.cat] || ''}` : ''} · ${sp.done ? 'Completada' : `Quedan <span class="timer" id="sp-timer">${timeLeft()}</span>`}</div></div>
        <div class="xp-chip">+${xp}</div></div>
      ${sp.done ? '' : `<div class="row between" style="margin-top:8px"><span class="muted small">Si no la completas hoy: −${fail} XP.</span>
        ${sp.rerolled ? '<span class="muted small">Ya cambiado</span>' : `<button class="btn sm ghost" data-act="reroll">↻ Cambiar (−${REROLL_COST} XP)</button>`}</div>`}</div>`;
  }

  html += caveRuns(t) ? cavePanel(t) : caveBanner() + routineBanner() + missionsPanel(t, L);
  html += activeChallenges();
  html += trainTodayPanel();
  html += quickRow();
  html += noticeBanner();
  html += mainGoalBanner();

  html += `<div class="panel purple"><p class="sys-title">Reflexión diaria</p>
    <p style="margin:0 0 8px">${esc(prompt)}</p>
    <textarea class="input" id="reflection" placeholder="Escribe con honestidad...">${esc(L.reflection || '')}</textarea>
    <div class="row between" style="margin-top:8px"><span class="muted small">${L.reflection ? 'Guardada ✓' : `+${XP.reflection} XP · Espíritu +1`}</span>
    <button class="btn" data-act="save-reflection">${L.reflection ? 'Actualizar' : 'Guardar'}</button></div></div>`;
  return html;
}

function timeLeft() {
  const now = new Date();
  const end = new Date(now); end.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
}

const pageHead = (title, text = '') => `<h1 class="page-h">${title}</h1>${text ? `<p class="muted page-p">${text}</p>` : ''}`;
function renderBosses() {
  const alive = S.bosses.filter(b => !b.defeatedAt).sort((a, b) => bossPaused(a) - bossPaused(b)); // en pausa, al final
  const dead = S.bosses.filter(b => b.defeatedAt);
  let html = pageHead('JEFES', `Cada creencia que te frena es un jefe. Anota lo que haces en su contra y pierde vida. Derrotarlo da +${XP.bossKill} XP.`);
  if (!S.mentor?.active) html += `<button class="goal-banner" data-act="tool-go" data-t="mentor"><span style="font-size:22px;color:var(--teal)">✧</span><span><b>Libro disponible</b><br><span class="muted small">Empieza «${esc(DEFAULT_BOOK.title)}» en Kit › Mentor y aparecerá su jefe.</span></span></button>`;
  if (!S.bosses.length) html += `<p class="muted" style="text-align:center">Aún no hay jefes. ¿Qué creencia te frena?</p>`;
  html += alive.map(bossCard).join('');
  html += '<button class="btn ghost block" style="margin-bottom:16px" data-act="new-boss">＋ Invocar jefe</button>';
  return html + dead.map(bossCard).join('');
}
function bossCard(b) {
  const hit = modalOpen ? null : takeHit(b); // con una ventana encima no se vería
  return `<div class="panel ${b.defeatedAt ? '' : 'danger'} boss ${b.defeatedAt ? 'defeated' : ''}" data-act="open-boss" data-id="${b.id}">
    ${bossArt(b, hit)}${b.kind === 'gambaru' ? '<div class="b-tag">GAMBARU · LO QUE DEJASTE A MEDIAS</div>' : ''}${b.kind === 'muscleup' ? '<div class="b-tag">JEFE FÍSICO · DOMINADAS</div>' : ''}${b.bookId ? `<div class="b-tag">LIBRO ${bossBook(b)?.n || ''} · ${esc(bossBook(b)?.title || '')}${bossPaused(b) ? ' · EN PAUSA' : ''}</div>` : ''}<div class="row between"><span class="b-name">${b.defeatedAt ? '☠ ' : ''}${esc(b.name)}</span><span class="muted small">${b.defeatedAt ? 'Derrotado' : `${b.hp}/${b.maxHp} HP`}</span></div>
    <div class="b-belief">«${esc(b.belief)}»</div>
    ${hpBar(b, hit)}
    <div class="muted small" style="margin-top:6px">${b.evidence.length} golpes registrados</div>
    ${b.defeatedAt || bossPaused(b) ? '' : `<button class="btn red block" style="margin-top:12px" data-act="open-boss" data-id="${b.id}">${b.kind === 'gambaru' ? '⚔ Registrar avance' : '⚔ Registrar golpe'}</button>`}</div>`;
}
function openBoss(id) {
  const b = S.bosses.find(x => x.id === id);
  if (!b) return;
  const hit = takeHit(b);
  const hits = list => (list || []).slice(0, 30).map(e => `<div class="evidence"><div>${esc(e.text)}</div><div class="muted">${fmtDate(e.date)}${e.dmg ? ` · −${e.dmg} HP` : ''}</div></div>`).join('');
  const ev = hits(b.evidence), past = hits(b.past);
  openModal(`<div class="panel ${b.defeatedAt ? 'gold' : 'danger'}">
    <div class="row between"><p class="sys-title">${esc(b.name)}</p><button class="btn sm ghost" data-act="close-modal">✕</button></div>
    ${bossArt(b, hit)}
    <p style="margin:0"><span class="muted small">${b.kind === 'gambaru' ? 'LO QUE DEJASTE A MEDIAS' : 'CREENCIA'}</span><br><i>«${esc(b.belief)}»</i></p>
    <p><span class="muted small">${b.kind === 'gambaru' ? 'ESTARÁ TERMINADO' : 'NUEVA VERDAD'}</span><br><b>${esc(b.truth || '—')}</b></p>
    ${b.kind === 'muscleup' && !b.defeatedAt ? '<p class="muted small">Jefe físico: pierde 1 HP por cada dominada que registras en Kit › Entreno (EMOM de dominadas y tests de máximo).</p>' : ''}
    ${b.bookId && !b.defeatedAt ? `<p class="muted small">${bossPaused(b) ? 'En pausa, con la vida que tenía. Vuelve a la pelea cuando retomes su libro en Kit › Mentor.' : `Jefe del libro: pierde vida cuando ${bossBook(b).tool.when} (Kit › ${bossBook(b).tool.name}), aplicas el principio del día o respondes la pregunta del Diario.`}</p>` : ''}
    ${hpBar(b, hit)}
    <div class="muted small" style="margin:4px 0 10px">${b.hp}/${b.maxHp} HP</div>
    ${b.defeatedAt ? `<p class="gold">Derrotado el ${fmtDate(b.defeatedAt)}.</p>` : `
      <label class="f">${b.kind === 'gambaru' ? 'Registrar avance' : 'Registrar golpe'}</label>
      <textarea class="input" id="boss-ev" placeholder="${b.kind === 'gambaru' ? 'Qué has avanzado hoy...' : 'Una acción o prueba de hoy que contradice esta creencia...'}"></textarea>
      <button class="btn red block" style="margin-top:8px" data-act="hit-boss" data-id="${b.id}">⚔ Atacar</button>
      ${b.kind === 'gambaru' ? `<button class="btn block" style="margin-top:10px" data-sd="gambaru-end" data-id="${b.id}">Lo he terminado</button><button class="btn ghost block" style="margin-top:10px" data-sd="gambaru-edit" data-id="${b.id}">Personalizar</button>` : ''}`}
    ${ev ? `<label class="f">Historial</label>${ev}` : ''}
    ${past ? `<label class="f">Antes de esta temporada</label>${past}` : ''}
    ${canChangeArt(b) ? `<button class="btn ghost block sm" style="margin-top:14px" data-act="boss-art" data-id="${b.id}">Cambiar dibujo</button>` : ''}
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
  const dates = programDates(), rested = truceDays(S.startDate, t);
  for (let i = 0; i < PROGRAM_DAYS; i++) {
    const d = dates[i];
    let cls = '';
    if (d < t) {
      const sm = S.log[d]?.summary;
      if (sm && sm.total) { const r = sm.done / sm.total; cls = r === 1 ? 'c3' : r >= .5 ? 'c2' : r > 0 ? 'c1' : 'c0'; }
    } else if (d === t) {
      const hs = requiredHabits(t); const L = S.log[t] || { done: {} };
      const n = hs.filter(h => L.done[h.id]).length;
      cls = 'today ' + (hs.length && n === hs.length ? 'c3' : n ? 'c1' : '');
    }
    if (MILESTONES.some(m => m.day === i + 1)) cls += ' ms';
    cells += `<button class="cell ${cls}" data-rt="day" data-d="${d}" ${d > t ? 'disabled' : ''}>${i + 1}</button>`;
  }
  const ms = MILESTONES.map(m => `<div class="milestone ${pd >= m.day ? 'on' : ''}"><span class="dot"></span><span class="grow"><b>Día ${m.day}</b> · ${esc(m.name)}</span></div>`).join('');
  const ev = S.events.slice(0, 25).map(e => `<div class="log-item" style="color:${e.kind === 'down' ? 'var(--bad)' : e.kind === 'up' ? 'var(--good)' : 'inherit'}">${esc(e.text)} <span class="muted">· ${fmtDate(e.date)}</span></div>`).join('') || '<p class="muted">Sin eventos aún.</p>';
  const defeated = S.bosses.filter(b => b.defeatedAt).length;
  const view = ui.ptab || 'now';
  const tabs = `<div class="tabs page-tabs">${[['now', 'Resumen'], ['stats', 'Análisis'], ['won', 'Logros']].map(([k, n]) => `<button class="tab ${view === k ? 'on' : ''}" data-act="ptab" data-t="${k}">${n}</button>`).join('')}</div>`;
  if (view === 'stats') return `${tabs}${analyticsPanels()}`;
  if (view === 'won') return `${tabs}
    ${emblemsPanel()}
    <div class="panel gold"><p class="sys-title">Hitos</p>${ms}</div>
    ${surpriseHistoryPanel()}
    ${seasonsPanel()}
    <div class="panel"><p class="sys-title">Registro del sistema</p>${ev}</div>`;
  return `${tabs}${statusPanel()}
    ${reportPanel()}
    <div class="panel"><p class="sys-title">El Despertar · 66 días</p>
      <div class="grid66">${cells}</div>
      <p class="muted small" style="margin:10px 0 0">Toca un día para ver qué hiciste. Empezaste el ${fmtDate(S.startDate)} · Mejor racha: ${S.bestStreak} días · Jefes derrotados: ${defeated}${rested ? ` · Días de tregua: ${rested}` : ''}</p></div>
    ${classPanel()}
    ${reflectionsPanel()}`;
}

function renderSystem() {
  const hs = S.habits.filter(h => !h.archivedAt);
  const list = hs.map(h => `<div class="h-item"><div class="grow"><div>${esc(h.name)}</div>
    <div class="muted small">${ATTRS[h.attr].icon} ${ATTRS[h.attr].name} · ${DIFFS[h.diff].name} (+${DIFFS[h.diff].xp}) · ${freqLabel(h)}${h.target ? ` · ${h.target} ${esc(h.unit)}` : ''}</div></div>
    <button class="btn sm ghost" data-act="edit-habit" data-id="${h.id}">Editar</button></div>`).join('') || '<p class="muted">No hay misiones.</p>';
  const age = backupAge(), arc = arcNow();
  // Cada apartado: nombre, lo que hay puesto ahora y su contenido.
  const pages = {
    habits: ['Mis misiones', `${hs.length} ${hs.length === 1 ? 'activa' : 'activas'}`, () => `<div class="panel">${list}
      <button class="btn block" style="margin-top:12px" data-act="new-habit">＋ Nueva misión</button>
      ${hs.length ? '<button class="btn ghost block" style="margin-top:10px" data-dd="plan">Plan B, momento y lugar de todas</button>' : ''}</div>`],
    surprise: ['Misiones sorpresa', 'Categorías y tu propia lista', surpriseSettingsPanel],
    look: ['Aspecto', `${arc ? ARCS[arc].name : 'Clásico'} · Animaciones ${animOn() ? 'sí' : 'no'}`, () => arcPanel() + animPanel()],
    outside: ['Icono y fondo de pantalla', 'Lo que se ve fuera de la app', outsidePanel],
    profile: ['Perfil', S.profile.name || 'Sin nombre', () => `<div class="panel">
      <label class="f">Nombre de cazador</label><input class="input" id="p-name" value="${esc(S.profile.name)}">
      <label class="f">Objetivo principal</label><input class="input" id="p-goal" value="${esc(S.profile.goal)}">
      <button class="btn block" style="margin-top:14px" data-act="save-profile">Guardar perfil</button></div>`],
    backup: ['Copia de seguridad', age === null ? 'Todavía ninguna' : age === 0 ? 'Guardada hoy' : `Hace ${age} ${age === 1 ? 'día' : 'días'}`, backupPanel],
    season: ['Empezar de cero', 'Vuelve al día 1 y conserva tus misiones', seasonPanel],
    wipe: ['Borrar todos los datos', 'No se puede deshacer', () => `<div class="panel danger">
      <p style="margin-top:0">Esto elimina también misiones, propósitos, entrenos, diario y copias automáticas. Para volver al día 1 usa «Empezar de cero».</p>
      <button class="btn red block" data-act="reset">Borrar todos los datos</button></div>`],
  };
  if (pages[ui.sys]) return `<button class="btn ghost back" data-act="sys">‹ Sistema</button>${pageHead(pages[ui.sys][0])}${pages[ui.sys][2]()}`;
  const rows = ks => ks.map(k => `<button class="nav-row" data-act="sys" data-t="${k}"><span class="grow"><b>${pages[k][0]}</b><small>${esc(pages[k][1])}</small></span><span aria-hidden="true">›</span></button>`).join('');
  return `${pageHead('SISTEMA')}
    <div class="panel"><p class="sys-title">Tu día a día</p>${rows(['habits', 'surprise'])}
      <label class="nav-row"><span class="grow"><b>Modo Duro</b><small>Lo que no completes resta XP y trae un castigo</small></span><span class="switch"><input type="checkbox" id="hardmode" ${S.settings.hardMode ? 'checked' : ''}><span></span></span></label>
      <button class="nav-row" data-dd="truce" ${inTruce(today()) ? 'disabled' : ''}><span class="grow"><b>${inTruce(today()) ? 'En tregua' : 'Pedir tregua'}</b><small>Enfermo o de viaje: congela racha y castigos</small></span><span aria-hidden="true">›</span></button></div>
    <div class="panel"><p class="sys-title">La app</p>${rows(['look', 'outside'])}</div>
    <div class="panel"><p class="sys-title">Tus datos</p>${rows(['profile', 'backup', 'season', 'wipe'])}</div>
    <p class="muted small" style="text-align:center">Ascenso v5 · Día ${programDay()} del programa</p>`;
}

const UNITS = ['páginas', 'min', 'km', 'pasos', 'vasos', 'reps', 'veces'];
function habitModal(id, goalId = '') {
  const g0 = goalId && S.goals.find(g => g.id === goalId);
  const h = id ? S.habits.find(x => x.id === id) : { name: '', attr: g0?.attr || 'cuerpo', diff: 2, days: [], goalId };
  const goalOpts = S.goals.filter(g => !g.doneAt || g.id === h.goalId);
  const days = h.days?.length ? h.days : [0, 1, 2, 3, 4, 5, 6];
  const weekly = !!h.perWeek;
  openModal(`<div class="panel"><p class="sys-title">${id ? 'Editar' : 'Nueva'} misión</p>
    <label class="f">Nombre</label><input class="input" id="h-name" value="${esc(h.name)}" placeholder="Ej: Leer 10 páginas">
    <label class="f">Atributo</label><div class="chips" id="h-attr">${Object.entries(ATTRS).map(([k, a]) => `<button class="chip ${h.attr === k ? 'on' : ''}" data-v="${k}">${a.icon} ${a.name}</button>`).join('')}</div>
    <label class="f">Dificultad</label><div class="chips" id="h-diff">${Object.entries(DIFFS).map(([k, d]) => `<button class="chip ${+h.diff === +k ? 'on' : ''}" data-v="${k}">${d.name} +${d.xp}</button>`).join('')}</div>
    <label class="f">Frecuencia</label>
    <div class="chips" id="h-freq"><button class="chip ${weekly ? '' : 'on'}" data-v="days">Días concretos</button><button class="chip ${weekly ? 'on' : ''}" data-v="week">Veces por semana</button></div>
    <div id="h-days-wrap" class="${weekly ? 'hidden' : ''}" style="margin-top:8px"><div class="chips" id="h-days">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="chip ${days.includes(i) ? 'on' : ''}" data-v="${i}">${WEEKDAYS[i]}</button>`).join('')}</div></div>
    <div id="h-week-wrap" class="${weekly ? '' : 'hidden'}" style="margin-top:8px"><div class="chips" id="h-per">${[1, 2, 3, 4, 5, 6].map(n => `<button class="chip ${(h.perWeek || 3) === n ? 'on' : ''}" data-v="${n}">${n}×</button>`).join('')}</div>
      <p class="muted small">Aparece todos los días. En Modo Duro, se evalúa el domingo.</p></div>
    <details class="path-more more" ${id && (h.target || h.min || h.slot || h.cue || h.goalId) ? 'open' : ''}><summary>Más opciones</summary>
    <label class="f">Objetivo medible (opcional)</label>
    <div class="row"><input class="input" id="h-target" type="number" inputmode="numeric" min="1" value="${h.target || ''}" placeholder="Ej: 10" style="width:40%">
      <input class="input grow" id="h-unit" list="units" value="${esc(h.unit || '')}" placeholder="páginas, min...">
      <datalist id="units">${UNITS.map(u => `<option value="${u}">`).join('')}</datalist></div>
    <label class="f" for="h-min">En un día malo, me vale con (opcional)</label><input class="input" id="h-min" maxlength="80" value="${esc(h.min || '')}" placeholder="Ej: 2 páginas">
    <p class="muted small" style="margin:6px 0 0">Da la mitad de XP y salva la racha.</p>
    <label class="f">Momento</label><div class="chips" id="h-slot">${slotChips(h.slot, '')}</div>
    <label class="f" for="h-cue">Justo después de… y dónde (opcional)</label><input class="input" id="h-cue" maxlength="80" value="${esc(h.cue || '')}" placeholder="Ej: después del café, en el sofá">
    ${goalOpts.length ? `<label class="f">Propósito al que suma (opcional)</label><select class="input" id="h-goal"><option value="">Ninguno</option>${goalOpts.map(g => `<option value="${g.id}" ${h.goalId === g.id ? 'selected' : ''}>${g.main ? '★ ' : ''}${esc(g.title)} (${g.year})</option>`).join('')}</select>` : ''}</details>
    <div class="row modal-foot">${id ? `<button class="btn red" data-act="delete-habit" data-id="${id}" aria-label="Eliminar misión">🗑\uFE0E</button>` : ''}<span class="grow"></span>
    <button class="btn ghost" data-act="close-modal">Cancelar</button><button class="btn" data-act="save-habit" data-id="${id || ''}">Guardar</button></div></div>`);
  const single = sel => document.querySelectorAll(`${sel} .chip`).forEach(c => c.onclick = () => { document.querySelectorAll(`${sel} .chip`).forEach(x => x.classList.remove('on')); c.classList.add('on'); });
  single('#h-attr'); single('#h-diff'); single('#h-per'); single('#h-freq'); single('#h-slot');
  document.querySelectorAll('#h-freq .chip').forEach(c => c.addEventListener('click', () => {
    document.getElementById('h-days-wrap').classList.toggle('hidden', c.dataset.v === 'week');
    document.getElementById('h-week-wrap').classList.toggle('hidden', c.dataset.v !== 'week');
  }));
  document.querySelectorAll('#h-days .chip').forEach(c => c.onclick = () => c.classList.toggle('on'));
}
function saveHabit(id) {
  const name = document.getElementById('h-name').value.trim();
  if (!name) { toast('Pon un nombre a la misión', true); return; }
  const attr = document.querySelector('#h-attr .chip.on')?.dataset.v || 'cuerpo';
  const diff = +(document.querySelector('#h-diff .chip.on')?.dataset.v || 2);
  const target = Math.max(0, Math.round(+document.getElementById('h-target').value || 0)) || null;
  const unit = target ? (document.getElementById('h-unit').value.trim() || 'veces') : null;
  const weekly = document.querySelector('#h-freq .chip.on')?.dataset.v === 'week';
  let days = [], perWeek = null;
  if (weekly) perWeek = +(document.querySelector('#h-per .chip.on')?.dataset.v || 3);
  else {
    days = [...document.querySelectorAll('#h-days .chip.on')].map(c => +c.dataset.v).sort();
    if (!days.length) { toast('Elige al menos un día', true); return; }
    if (days.length === 7) days = [];
  }
  const goalId = document.getElementById('h-goal')?.value || null;
  const min = document.getElementById('h-min').value.trim(), cue = document.getElementById('h-cue').value.trim();
  const slot = document.querySelector('#h-slot .chip.on')?.dataset.v || '';
  const data = { name, attr, diff, days, perWeek, target, unit, goalId, min, slot, cue };
  if (id) Object.assign(S.habits.find(x => x.id === id), data);
  else S.habits.push({ id: uid(), ...data, createdAt: today(), archivedAt: null });
  save(); closeModal(); render();
}
function deleteHabit(id) {
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  // Se archiva (no se borra) para que el historial siga siendo correcto.
  if (h.createdAt === today()) S.habits = S.habits.filter(x => x.id !== id);
  else h.archivedAt = today();
  const L = S.log[today()];
  if (L?.done[id]) { const g = habitGain(h, isMin(h)); delete L.done[id]; if (L.min) delete L.min[id]; S.stats.habitsDone = Math.max(0, S.stats.habitsDone - 1); gainXP(-g.xp, h.attr, -g.pts, true); addCoins(-g.coins); }
  save(); closeModal(); render();
}


/* ======================= Fuera de la app: globo del icono y fondo ======================= */
const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
function badgeValue() {
  const m = S.settings?.badge;
  if (!m || !S.startDate) return 0;
  if (m === 'level') return levelInfo(S.xp).lvl;
  const t = today(), L = S.log[t] || { done: {} };
  return requiredHabits(t).filter(h => !L.done[h.id] && !L.skipped?.[h.id]).length;
}
function updateBadge() {
  if (!('setAppBadge' in navigator)) return;
  const v = badgeValue();
  (v ? navigator.setAppBadge(v) : navigator.clearAppBadge()).catch(() => {});
}
async function setBadgeMode(m) {
  if (m && 'Notification' in window && Notification.permission === 'default') {
    try { await Notification.requestPermission(); } catch (e) { /* sin permiso */ }
  }
  S.settings.badge = m || null;
  save(); render();
  if (m && 'Notification' in window && Notification.permission === 'denied') toast('iOS bloqueó el permiso: actívalo en Ajustes › Notificaciones › Ascenso', true);
  else if (m) toast(m === 'level' ? 'El icono mostrará tu nivel' : 'El icono mostrará las misiones pendientes');
}
function outsidePanel() {
  const m = S.settings.badge || '';
  const supported = 'setAppBadge' in navigator;
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  let note;
  if (!supported) note = isStandalone() ? 'Este iPhone no permite globos en apps web (necesita iOS 16.4 o superior).' : 'Instala Ascenso en la pantalla de inicio (Compartir › Añadir a pantalla de inicio) y actívalo desde ahí.';
  else if (m && perm === 'denied') note = 'Permiso bloqueado: actívalo en Ajustes del iPhone › Notificaciones › Ascenso › Globos.';
  else note = 'iOS pide permiso de notificaciones para poder mostrar el número. No te mandaremos avisos. Se actualiza cada vez que abres la app.';
  return `<div class="panel"><p class="sys-title">Fuera de la app</p>
    <label class="f" style="margin-top:0">Número en el icono</label>
    <div class="chips">${[['', 'Nada'], ['level', 'Mi nivel'], ['pending', 'Misiones pendientes']].map(([k, t]) => `<button class="chip ${m === k ? 'on' : ''}" data-act="badge-mode" data-m="${k}" ${!supported && k ? 'disabled' : ''}>${t}</button>`).join('')}</div>
    <p class="muted small">${note}</p>
    <label class="f">Fondo de pantalla</label>
    <p class="muted small" style="margin-top:0">Crea una imagen con tu nivel, rango, clase y retrato para ponerla de fondo en el iPhone.</p>
    <button class="btn block" data-act="wallpaper">🖼 Crear fondo de pantalla</button></div>`;
}
async function toDataURL(url) {
  const b = await (await fetch(url)).blob();
  return new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
}
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
let wallpaperBlob = null;
async function buildWallpaper() {
  await Promise.all(["400 40px 'Space Mono'", "700 40px 'Space Mono'", "40px 'Archivo Black'"].map(f => document.fonts.load(f).catch(() => {})));
  const W = 1320, H = 2868, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const li = levelInfo(S.xp), rk = rankFor(li.lvl), fi = formIndex(li.lvl), cl = hunterClass();
  const acc = CLASS_HEX[cl.key] || '#e5a54b', [rcol, rdark] = RANK_HEX[rk.r], amber = '#e5a54b', ink = '#070605', text = '#ece2cc', muted = '#998c76';
  // fondo
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1813'); g.addColorStop(.55, '#15120e'); g.addColorStop(1, '#0c0a08');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rg = x.createRadialGradient(W / 2, 1450, 50, W / 2, 1450, 900); rg.addColorStop(0, acc + '33'); rg.addColorStop(1, acc + '00');
  x.fillStyle = rg; x.fillRect(0, 0, W, H);
  // retícula y ciudad
  x.strokeStyle = 'rgba(255,255,255,.035)'; x.lineWidth = 2;
  for (let i = 0; i < W; i += 66) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  x.fillStyle = '#0a0807';
  let bx = 0; const sky = [180, 260, 140, 320, 220, 380, 160, 290, 200, 340, 150, 270];
  for (let i = 0; bx < W; i++) { const w = 90 + (i * 53 % 80), h = sky[i % sky.length]; x.fillRect(bx, H - 300 - h * .45, w, h * .45 + 300); bx += w; }
  x.fillStyle = acc + '88';
  for (let i = 0; i < 26; i++) x.fillRect((i * 137) % W, H - 290 - (i * 71 % 130), 8, 8);
  // retrato con sus efectos
  const ax = 210, ay = 760, aw = 900, ah = Math.round(aw * 142 / 120);
  x.fillStyle = ink; x.fillRect(ax + 24, ay + 24, aw, ah);
  try {
    const data = await toDataURL(protaImg(fi));
    let svg = avatarSVG(fi, acc).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${aw}" height="${ah}" `).replace(/href="img\/[^"]+"/, `href="${data}"`);
    const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    x.drawImage(img, ax, ay, aw, ah);
  } catch (e) { x.fillStyle = '#2b241c'; x.fillRect(ax, ay, aw, ah); }
  x.strokeStyle = ink; x.lineWidth = 10; x.strokeRect(ax, ay, aw, ah);
  // insignia de rango
  x.save(); x.translate(ax + aw - 40, ay + 30); x.rotate(-4 * Math.PI / 180);
  x.font = "64px 'Archivo Black'"; const rw = Math.max(140, x.measureText(rk.title.toUpperCase()).width + 60);
  x.fillStyle = ink; x.fillRect(-rw + 80, -50, rw, 110); x.fillStyle = rcol; x.fillRect(-rw + 70, -60, rw, 110); x.strokeStyle = ink; x.lineWidth = 8; x.strokeRect(-rw + 70, -60, rw, 110);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(rk.title.toUpperCase(), 70 - rw / 2, 0); x.restore();
  // textos
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  const y0 = ay + ah + 150;
  x.font = "700 34px 'Space Mono'"; x.fillStyle = acc; x.fillText(`// ${FORMS[fi].name.toUpperCase()} · ${cl.name.toUpperCase()}`, ax, y0 - 40);
  x.font = "150px 'Archivo Black'"; x.fillStyle = rdark; x.fillText(String(li.lvl), ax + 150 + 10, y0 + 150 + 10);
  x.fillStyle = text; x.fillText(String(li.lvl), ax + 150, y0 + 150);
  x.font = "700 56px 'Space Mono'"; x.fillStyle = rcol; x.fillText('LV', ax, y0 + 70);
  x.font = "84px 'Archivo Black'"; x.fillStyle = text; x.textAlign = 'right';
  x.fillText((S.profile.name || 'Cazador').slice(0, 14), ax + aw, y0 + 70);
  x.font = "400 38px 'Space Mono'"; x.fillStyle = muted; x.fillText(`Rango ${rk.title}`, ax + aw, y0 + 140);
  x.textAlign = 'left';
  // barra XP segmentada
  const segs = 12, sw = (aw - (segs - 1) * 12) / segs, filled = Math.floor(li.cur / li.need * segs), by = y0 + 220;
  for (let i = 0; i < segs; i++) { x.save(); x.translate(ax + i * (sw + 12), by); x.transform(1, 0, -0.2, 1, 0, 0); x.fillStyle = i < filled ? rcol : '#3a3128'; x.fillRect(0, 0, sw, 34); x.restore(); }
  x.font = "400 34px 'Space Mono'"; x.fillStyle = muted;
  const pd = programDay();
  x.fillText(`${li.cur}/${li.need} XP`, ax, by + 90);
  x.textAlign = 'right'; x.fillText(pd <= PROGRAM_DAYS ? `DÍA ${pd}/${PROGRAM_DAYS}` : 'DESPERTADO', ax + aw, by + 90); x.textAlign = 'left';
  const mg = mainGoal();
  if (mg) { x.font = "700 32px 'Space Mono'"; x.fillStyle = amber; x.fillText(`★ ${mg.title}`.slice(0, 40), ax, by + 160); }
  // marca y scanlines
  x.font = "700 30px 'Space Mono'"; x.fillStyle = '#5d5248'; x.textAlign = 'center'; x.fillText('ASCENSO · SISTEMA DE DESPERTAR', W / 2, H - 120);
  x.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < H; i += 6) x.fillRect(0, i, W, 2);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
async function wallpaperModal() {
  openModal(`<div class="panel"><div class="row between"><p class="sys-title">Fondo de pantalla</p><button class="btn sm ghost" data-act="close-modal">✕</button></div>
    <div id="wp-prev" class="wp-prev"><p class="muted">Generando…</p></div>
    <button class="btn block" style="margin-top:12px" data-act="wp-share">⇪ Guardar / compartir</button>
    <p class="muted small" style="margin-bottom:0">Pulsa Guardar y elige «Guardar imagen». Luego en Fotos: Compartir › Usar como fondo. Repítelo cuando subas de nivel.</p></div>`);
  wallpaperBlob = await buildWallpaper();
  const el = document.getElementById('wp-prev');
  if (el && wallpaperBlob) el.innerHTML = `<img src="${URL.createObjectURL(wallpaperBlob)}" alt="Fondo de pantalla">`;
}
async function shareWallpaper() {
  if (!wallpaperBlob) wallpaperBlob = await buildWallpaper();
  const file = new File([wallpaperBlob], `ascenso-nivel-${levelInfo(S.xp).lvl}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Ascenso' }); } catch (e) { /* cancelado */ }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  }
}

/* ======================= Propósitos del año ======================= */
const STEP_XP = 30, GOAL_XP = 300;
const thisYear = () => +today().slice(0, 4);
const defaultGoalYear = () => (new Date().getMonth() === 11 ? thisYear() + 1 : thisYear());
function goalHabits(g) { return S.habits.filter(h => h.goalId === g.id && !h.archivedAt); }
function goalProgress(g) {
  const n = g.steps.length, d = g.steps.filter(x => x.doneAt).length;
  return { n, d, pct: g.doneAt ? 100 : n ? Math.round(d / n * 100) : 0 };
}
function goalConsistency(g) {
  const days = []; for (let i = 29; i >= 0; i--) days.push(addDays(today(), -i));
  let got = 0, need = 0;
  for (const h of goalHabits(g)) { const r = habitPctIn(h, days); if (r) { got += r.got; need += r.need; } }
  return need ? Math.round(Math.min(1, got / need) * 100) : null;
}
function mainGoal() {
  const y = thisYear();
  return S.goals.find(g => g.main && g.year === y && !g.doneAt) || S.goals.find(g => g.main && g.year === y + 1 && !g.doneAt);
}
function goalTag(h) {
  const g = h.goalId && S.goals.find(x => x.id === h.goalId);
  return g ? `<div class="goal-tag">${g.main ? '★' : '☆'} ${esc(g.title)}</div>` : '';
}
function yearInfo(y) {
  const t = today();
  if (y > thisYear()) return `Empieza en ${diffDays(t, `${y}-01-01`)} días`;
  if (y < thisYear()) return 'Año cerrado';
  const end = `${y}-12-31`, left = diffDays(t, end) + 1, total = diffDays(`${y}-01-01`, end) + 1;
  return `Quedan ${left} días · ${Math.round((total - left) / total * 100)}% del año`;
}
function mainGoalBanner() {
  const g = mainGoal();
  if (!g) return S.goals.length ? '' : `<button class="goal-banner empty" data-tab="goals"><span>★</span><span class="grow">Define tu propósito del año</span><span>›</span></button>`;
  const p = goalProgress(g);
  return `<button class="goal-banner" data-tab="goals"><span>★</span><span class="grow"><small>Propósito ${g.year}</small><b>${esc(g.title)}</b>
    <span class="mini-bar"><i style="width:${p.pct}%"></i></span></span><span class="gb-pct">${p.pct}%</span></button>`;
}
function renderGoals() {
  const years = [...new Set([thisYear(), defaultGoalYear(), ...S.goals.map(g => g.year)])].sort();
  const y = ui.gyear || (S.goals.some(g => g.year === defaultGoalYear()) || !S.goals.length ? defaultGoalYear() : Math.max(...S.goals.map(g => g.year)));
  const list = S.goals.filter(g => g.year === y).sort((a, b) => (b.main - a.main) || (!!a.doneAt - !!b.doneAt) || a.createdAt.localeCompare(b.createdAt));
  let html = `<div class="row between" style="align-items:flex-end"><div class="dayhead" style="font-size:34px;margin:0">PROPÓSITOS<br><span class="goal-year">${y}</span></div>
    <div class="chips" style="justify-content:flex-end">${years.map(x => `<button class="chip ${x === y ? 'on' : ''}" data-act="goal-year" data-y="${x}">${x}</button>`).join('')}</div></div>
    <p class="muted" style="margin:6px 0 14px">${yearInfo(y)}</p>`;
  if (!list.length) {
    html += `<div class="panel gold"><p class="sys-title">Tu año en un propósito</p>
      <p style="margin-top:0">Elige <b>un propósito principal</b> para ${y}. Divídelo en <b>subpropósitos</b> (hitos que tachas una vez) y en <b>microtareas</b> diarias o semanales que aparecen en tus misiones.</p>
      <p class="muted small">Ejemplo: «Correr una media maratón» → hitos: correr 5 km, 10 km, 15 km · microtareas: correr 3×/semana, estirar a diario.</p>
      <button class="btn block" data-act="goal-new">★ Crear propósito</button></div>`;
    return html;
  }
  for (const g of list) html += goalCard(g, g.main || ui.gopen === g.id || list.length === 1);
  html += `<button class="btn ghost block" data-act="goal-new">＋ Otro propósito</button>`;
  return html;
}
function goalCard(g, open) {
  const p = goalProgress(g), hs = goalHabits(g), cons = goalConsistency(g);
  const t = today(), L = S.log[t] || { done: {} };
  const a = ATTRS[g.attr];
  const head = `<div class="row between" data-act="goal-open" data-id="${g.id}" style="cursor:pointer">
      <div class="grow"><div class="goal-kicker">${g.main ? '★ Propósito principal' : '☆ Propósito'} · ${a.icon} ${a.name}</div>
      <div class="goal-title ${g.doneAt ? 'strike' : ''}">${esc(g.title)}</div></div><div class="goal-pct">${p.pct}%</div></div>
    <div class="bar"><i style="width:${p.pct}%"></i></div>`;
  if (!open) return `<div class="panel goal-card a-${g.attr}">${head}<div class="muted small" style="margin-top:6px">${p.d}/${p.n} subpropósitos · ${hs.length} microtareas</div></div>`;
  const steps = g.steps.map(s => `<div class="step ${s.doneAt ? 'done' : ''}"><button class="check" data-act="step-toggle" data-id="${g.id}" data-s="${s.id}">✓</button>
      <span class="grow">${esc(s.title)}${s.doneAt ? `<small class="muted"> · ${fmtDate(s.doneAt)}</small>` : ''}</span><button class="x-btn" data-act="step-del" data-id="${g.id}" data-s="${s.id}">✕</button></div>`).join('');
  const micro = hs.map(h => {
    const done = !!L.done[h.id], act = activeHabits(t).some(x => x.id === h.id);
    const wk = h.perWeek ? ` · ${weekCount(h, t)}/${h.perWeek} esta semana` : '';
    return `<div class="step ${done ? 'done' : ''}">${act ? `<button class="check" data-act="habit" data-id="${h.id}">✓</button>` : '<span class="check off">·</span>'}
      <span class="grow">${esc(h.name)}<small class="muted"> · ${freqLabel(h)}${wk}</small></span><button class="x-btn" data-act="edit-habit" data-id="${h.id}">editar</button></div>`;
  }).join('');
  const linkable = S.habits.filter(h => !h.archivedAt && !h.goalId);
  return `<div class="panel goal-card ${g.main ? 'gold' : ''} a-${g.attr}">${head}
    ${g.why ? `<p class="goal-why">«${esc(g.why)}»</p>` : ''}
    <div class="stats3" style="margin:10px 0"><div class="stat"><b>${p.d}/${p.n}</b><span>Subpropósitos</span></div><div class="stat"><b>${hs.length}</b><span>Microtareas</span></div><div class="stat"><b>${cons === null ? '—' : cons + '%'}</b><span>Constancia 30d</span></div></div>
    <label class="f">Subpropósitos · hitos (+${STEP_XP} XP)</label>
    ${steps || '<p class="muted small">Divide el propósito en 3–6 hitos concretos.</p>'}
    <div class="row" style="margin-top:6px"><input class="input grow" id="step-${g.id}" placeholder="Ej: Correr 10 km sin parar"><button class="btn" data-act="step-add" data-id="${g.id}">＋</button></div>
    <label class="f">Microtareas · diarias o semanales</label>
    ${micro || '<p class="muted small">Pequeñas acciones que aparecen en tus misiones y empujan el propósito cada día o cada semana.</p>'}
    <button class="btn block" style="margin-top:6px" data-act="new-habit" data-goal="${g.id}">＋ Microtarea nueva</button>
    ${linkable.length ? `<div class="row" style="margin-top:10px"><select class="input grow" id="link-${g.id}"><option value="">Una misión que ya tengo…</option>${linkable.map(h => `<option value="${h.id}">${esc(h.name)}</option>`).join('')}</select><button class="btn ghost" data-act="goal-link" data-id="${g.id}">Enlazar</button></div>` : ''}
    <div class="row" style="margin-top:14px;flex-wrap:wrap">
      ${g.main ? '' : `<button class="btn sm ghost" data-act="goal-main" data-id="${g.id}">★ Hacer principal</button>`}
      <button class="btn sm ghost" data-act="goal-edit" data-id="${g.id}">Editar</button><span class="grow"></span>
      <button class="btn sm ${g.doneAt ? 'ghost' : ''}" data-act="goal-done" data-id="${g.id}">${g.doneAt ? 'Reabrir' : `✓ Cumplido +${GOAL_XP}`}</button></div></div>`;
}
function goalModal(id) {
  const g = id ? S.goals.find(x => x.id === id) : { title: '', why: '', attr: 'disciplina', year: ui.gyear || defaultGoalYear(), main: !S.goals.some(x => x.main && x.year === (ui.gyear || defaultGoalYear())) };
  const ys = [thisYear(), thisYear() + 1];
  if (!ys.includes(g.year)) ys.unshift(g.year);
  openModal(`<div class="panel gold"><p class="sys-title">${id ? 'Editar' : 'Nuevo'} propósito</p>
    <label class="f">Propósito</label><input class="input" id="g-title" value="${esc(g.title)}" placeholder="Ej: Correr una media maratón">
    <label class="f">Por qué (tu motivo)</label><textarea class="input" id="g-why" placeholder="Ej: Quiero demostrarme que soy constante">${esc(g.why || '')}</textarea>
    <label class="f">Atributo</label><div class="chips" id="g-attr">${Object.entries(ATTRS).map(([k, a]) => `<button class="chip ${g.attr === k ? 'on' : ''}" data-v="${k}">${a.icon} ${a.name}</button>`).join('')}</div>
    <label class="f">Año</label><div class="chips" id="g-year">${ys.map(y => `<button class="chip ${g.year === y ? 'on' : ''}" data-v="${y}">${y}</button>`).join('')}</div>
    <label style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><span>★ Propósito principal del año</span><input type="checkbox" id="g-main" ${g.main ? 'checked' : ''}></label>
    <div class="row" style="margin-top:16px">${id ? `<button class="btn red sm" data-act="goal-del" data-id="${id}">Eliminar</button>` : ''}<span class="grow"></span>
    <button class="btn ghost" data-act="close-modal">Cancelar</button><button class="btn" data-act="goal-save" data-id="${id || ''}">Guardar</button></div></div>`);
  ['#g-attr', '#g-year'].forEach(sel => document.querySelectorAll(`${sel} .chip`).forEach(c => c.onclick = () => { document.querySelectorAll(`${sel} .chip`).forEach(x => x.classList.remove('on')); c.classList.add('on'); }));
}
function saveGoal(id) {
  const title = document.getElementById('g-title').value.trim();
  if (!title) { toast('Escribe tu propósito', true); return; }
  const data = { title, why: document.getElementById('g-why').value.trim(),
    attr: document.querySelector('#g-attr .chip.on')?.dataset.v || 'disciplina',
    year: +(document.querySelector('#g-year .chip.on')?.dataset.v || defaultGoalYear()),
    main: document.getElementById('g-main').checked };
  let g;
  if (id) { g = S.goals.find(x => x.id === id); Object.assign(g, data); }
  else { g = { id: uid(), ...data, steps: [], createdAt: today(), doneAt: null }; S.goals.push(g); addEvent(`Nuevo propósito ${g.year}: ${title}`, 'up'); }
  if (g.main) S.goals.forEach(x => { if (x !== g && x.year === g.year) x.main = false; });
  ui.gyear = g.year; ui.gopen = g.id;
  save(); closeModal(); render();
}
function deleteGoal(id) {
  S.goals = S.goals.filter(g => g.id !== id);
  S.habits.forEach(h => { if (h.goalId === id) h.goalId = null; });
  save(); render();
}
function setMainGoal(id) {
  const g = S.goals.find(x => x.id === id); if (!g) return;
  S.goals.forEach(x => { if (x.year === g.year) x.main = x === g; });
  save(); render();
}
function addStep(id) {
  const g = S.goals.find(x => x.id === id), inp = document.getElementById(`step-${id}`);
  const title = inp?.value.trim();
  if (!g || !title) { toast('Escribe el subpropósito', true); return; }
  g.steps.push({ id: uid(), title, doneAt: null });
  ui.gopen = id; save(); render();
}
function toggleStep(id, sid) {
  const g = S.goals.find(x => x.id === id), st = g?.steps.find(x => x.id === sid);
  if (!st) return;
  if (st.doneAt) { st.doneAt = null; S.xp -= STEP_XP; S.stats.goalSteps = Math.max(0, S.stats.goalSteps - 1); }
  else {
    st.doneAt = today(); S.stats.goalSteps++;
    gainXP(STEP_XP, g.attr, 1);
    addEvent(`Subpropósito: ${st.title} (+${STEP_XP} XP)`, 'up');
    if (g.steps.every(x => x.doneAt) && !g.doneAt) toast('Todos los hitos hechos. ¿Marcas el propósito como cumplido?');
  }
  ui.gopen = id; save(); render();
}
function delStep(id, sid) {
  const g = S.goals.find(x => x.id === id); if (!g) return;
  g.steps = g.steps.filter(x => x.id !== sid); ui.gopen = id; save(); render();
}
function toggleGoalDone(id) {
  const g = S.goals.find(x => x.id === id); if (!g) return;
  if (g.doneAt) { g.doneAt = null; S.xp -= GOAL_XP; S.stats.goalsDone = Math.max(0, S.stats.goalsDone - 1); save(); render(); return; }
  g.doneAt = today(); S.stats.goalsDone++;
  gainXP(GOAL_XP, g.attr, 3, true);
  addEvent(`★ Propósito cumplido: ${g.title} (+${GOAL_XP} XP)`, 'up');
  systemModal('PROPÓSITO CUMPLIDO', `<div class="big">${esc(g.title)}</div><p class="xp-chip">+${GOAL_XP} XP · ${ATTRS[g.attr].name} +3</p>`);
  save(); render();
}
function linkHabit(id) {
  const hid = document.getElementById(`link-${id}`)?.value;
  const h = hid && S.habits.find(x => x.id === hid);
  if (!h) { toast('Elige una misión', true); return; }
  h.goalId = id; ui.gopen = id; save(); render();
}

/* ======================= Logros y emblemas ======================= */
const ACHIEVEMENTS = [
  { id: 'first', icon: '◆', name: 'Primer paso', desc: 'Completa tu primera misión.', xp: 20, goal: 1, m: s => s.stats.habitsDone },
  { id: 'm50', icon: '◆', name: 'Rutina en marcha', desc: 'Completa 50 misiones.', xp: 75, goal: 50, m: s => s.stats.habitsDone },
  { id: 'm200', icon: '◆', name: 'Máquina', desc: 'Completa 200 misiones.', xp: 200, goal: 200, m: s => s.stats.habitsDone },
  { id: 'perfect', icon: '✓', name: 'Día perfecto', desc: 'Completa todas las misiones de un día.', xp: 30, goal: 1, m: s => s.stats.perfectDays },
  { id: 'perfect10', icon: '✓', name: 'Diez de diez', desc: 'Consigue 10 días perfectos.', xp: 120, goal: 10, m: s => s.stats.perfectDays },
  { id: 'streak3', icon: '🔥', name: 'En racha', desc: 'Racha de 3 días.', xp: 40, goal: 3, m: s => s.bestStreak },
  { id: 'streak7', icon: '🔥', name: 'Semana de hierro', desc: 'Racha de 7 días.', xp: 80, goal: 7, m: s => s.bestStreak },
  { id: 'cave7', icon: 'VII', name: 'Semana Infernal', desc: 'Completa siete días de Semana Infernal, con los cinco retos.', xp: 300, goal: 7, m: s => s.stats.caveDays },
  { id: 'streak21', icon: '🔥', name: 'Forja del hábito', desc: 'Racha de 21 días.', xp: 200, goal: 21, m: s => s.bestStreak },
  { id: 'streak66', icon: '🔥', name: 'Inquebrantable', desc: 'Racha de 66 días.', xp: 500, goal: 66, m: s => s.bestStreak },
  { id: 'hit1', icon: '⚔', name: 'Primer golpe', desc: 'Golpea a un jefe por primera vez.', xp: 20, goal: 1, m: s => s.stats.bossHits },
  { id: 'kill1', icon: '☠', name: 'Cazador de jefes', desc: 'Derrota a tu primer jefe.', xp: 100, goal: 1, m: s => s.stats.bossKills },
  { id: 'kill3', icon: '☠', name: 'Rompecreencias', desc: 'Derrota a 3 jefes.', xp: 250, goal: 3, m: s => s.stats.bossKills },
  { id: 'surprise1', icon: '⚡', name: 'Imprevisible', desc: 'Completa una misión sorpresa.', xp: 50, goal: 1, m: s => s.stats.surprisesDone },
  { id: 'surprise4', icon: '⚡', name: 'Listo para todo', desc: 'Completa 4 misiones sorpresa.', xp: 150, goal: 4, m: s => s.stats.surprisesDone },
  { id: 'penance', icon: '⛓', name: 'Redención', desc: 'Cumple una misión de castigo.', xp: 30, goal: 1, m: s => s.stats.penaltiesDone },
  { id: 'refl7', icon: '✎', name: 'Mirada interior', desc: 'Escribe 7 reflexiones.', xp: 60, goal: 7, m: s => s.stats.reflections },
  { id: 'refl30', icon: '✎', name: 'Cronista', desc: 'Escribe 30 reflexiones.', xp: 150, goal: 30, m: s => s.stats.reflections },
  { id: 'focus1', icon: '◷', name: 'Primera inmersión', desc: 'Termina una sesión de foco.', xp: 25, goal: 1, m: s => s.stats.focusSessions },
  { id: 'focus600', icon: '◷', name: 'Diez horas de foco', desc: 'Acumula 600 minutos de foco.', xp: 200, goal: 600, m: s => s.stats.focusMinutes },
  { id: 'breath5', icon: '◯', name: 'Pulmones de acero', desc: 'Haz 5 sesiones de respiración.', xp: 50, goal: 5, m: s => s.stats.breathSessions },
  { id: 'medit60', icon: '☯', name: 'Mente en calma', desc: 'Acumula 60 minutos de meditación.', xp: 80, goal: 60, m: s => s.stats.meditMinutes },
  { id: 'workout10', icon: '🏋', name: 'Hierro', desc: 'Registra 10 entrenos.', xp: 120, goal: 10, m: s => s.stats.workouts },
  { id: 'goalstep1', icon: '★', name: 'Primer paso', desc: 'Completa un subpropósito de un propósito del año.', xp: 25, goal: 1, m: s => s.stats.goalSteps },
  { id: 'goal1', icon: '★', name: 'Propósito cumplido', desc: 'Cumple un propósito del año.', xp: 200, goal: 1, m: s => s.stats.goalsDone },
  { id: 'book1', icon: '▤', name: 'Primer libro', desc: 'Termina un libro.', xp: 100, goal: 1, m: s => s.stats.booksDone },
  { id: 'release1', icon: '≈', name: 'Primera suelta', desc: 'Termina un ejercicio de Soltar.', xp: 20, goal: 1, m: s => s.stats.releases },
  { id: 'release30', icon: '≈', name: 'Mochila ligera', desc: 'Suelta 30 emociones.', xp: 150, goal: 30, m: s => s.stats.releases },
  { id: 'face1', icon: '»', name: 'Un paso más', desc: 'Haz algo que estabas evitando.', xp: 20, goal: 1, m: s => s.stats.faces },
  { id: 'face30', icon: '»', name: 'Mente con callo', desc: 'Da 30 pasos más.', xp: 150, goal: 30, m: s => s.stats.faces },
  { id: 'impulse1', icon: '◉', name: 'Manda la cabeza', desc: 'Aguanta un impulso.', xp: 20, goal: 1, m: s => s.stats.impulses },
  { id: 'impulse30', icon: '◉', name: 'Marea baja', desc: 'Aguanta 30 impulsos.', xp: 150, goal: 30, m: s => s.stats.impulses },
  { id: 'routine10', icon: '▶\uFE0E', name: 'Piloto automático', desc: 'Completa 10 rutinas.', xp: 80, goal: 10, m: s => s.stats.routines },
  { id: 'rescue1', icon: '⚑', name: 'De vuelta', desc: 'Rescata una racha rota.', xp: 50, goal: 1, m: s => s.stats.rescues },
  { id: 'reward1', icon: '⛁', name: 'Bien ganado', desc: 'Canjea tu primer premio.', xp: 20, goal: 1, m: s => s.stats.rewards },
  { id: 'principle10', icon: '✧', name: 'Alumno aplicado', desc: 'Aplica 10 principios del mentor.', xp: 80, goal: 10, m: s => s.stats.principlesApplied },
  { id: 'journal10', icon: '✎', name: 'Diario de a bordo', desc: 'Escribe 10 entradas en el diario.', xp: 60, goal: 10, m: s => s.stats.journalEntries },
  { id: 'seiza', icon: PATH_ICONS.seiza, name: 'Seiza', desc: 'Completa el reto Seiza.', xp: 30, goal: 1, m: s => s.stats.pathSeiza },
  { id: 'shokunin', icon: PATH_ICONS.shokunin, name: 'Shokunin', desc: 'Haz una tarea aburrida con la máxima precisión.', xp: 30, goal: 1, m: s => s.stats.pathShokunin },
  { id: 'gaman', icon: PATH_ICONS.gaman, name: 'Gaman', desc: 'Pasa un día entero sin quejarte.', xp: 50, goal: 1, m: s => s.stats.pathGaman },
  { id: 'gambaru', icon: PATH_ICONS.gambaru, name: 'Gambaru', desc: 'Termina algo que dejaste a medias.', xp: 100, goal: 1, m: s => s.stats.pathGambaru },
  { id: 'hara', icon: PATH_ICONS.hara, name: 'Hara Hachi Bu', desc: 'Completa el sendero Hara Hachi Bu.', xp: 100, goal: 1, m: s => s.stats.pathHara },
  { id: 'shugyo', icon: PATH_ICONS.shugyo, name: 'Shugyo', desc: 'Completa el sendero Shugyo.', xp: 500, goal: 1, m: s => s.stats.pathShugyo },
  { id: 'pica33', icon: PATH_ICONS.pica, name: 'Cuesta arriba', desc: 'Haz 33 flexiones pica en un día.', xp: 100, goal: 33, m: s => s.paths.best.pica || 0 },
  { id: 'ownpath', icon: PATH_ICONS.own, name: 'Camino propio', desc: 'Completa un sendero o reto creado por ti.', xp: 100, goal: 1, m: s => s.stats.pathOwn },
  { id: 'lvl5', icon: 'G', name: `Rango ${RANKS[1].title}`, desc: 'Llega al nivel 5.', xp: 50, goal: 5, m: s => levelInfo(s.xp).lvl },
  { id: 'lvl10', icon: 'C', name: `Rango ${RANKS[2].title}`, desc: 'Llega al nivel 10.', xp: 100, goal: 10, m: s => levelInfo(s.xp).lvl },
  { id: 'day33', icon: '▲', name: 'Medio camino', desc: 'Llega al día 33 del programa.', xp: 150, goal: 33, m: () => programDay() },
  { id: 'day66', icon: '▲', name: 'Despertar completado', desc: 'Llega al día 66 del programa.', xp: 500, goal: 66, m: () => programDay() },
];

function checkAchievements() {
  let changed = true;
  while (changed) {
    changed = false;
    for (const a of ACHIEVEMENTS) {
      if (S.achievements[a.id] || a.m(S) < a.goal) continue;
      S.achievements[a.id] = today();
      changed = true;
      addEvent(`Logro desbloqueado: ${a.name}`, 'up');
      systemModal('LOGRO DESBLOQUEADO', `<div class="emblem big-emblem on">${a.icon}</div><div class="big">${esc(a.name)}</div><p class="muted">${esc(a.desc)}</p><p class="xp-chip">+${a.xp} XP</p>`, 'gold');
      gainXP(a.xp, null, 0, true);
    }
  }
}
function emblemsPanel() {
  const got = ACHIEVEMENTS.filter(a => S.achievements[a.id]).length;
  const tiles = ACHIEVEMENTS.map(a => `<button class="emblem ${S.achievements[a.id] ? 'on' : ''}" data-act="open-ach" data-id="${a.id}" title="${esc(a.name)}">${a.icon}</button>`).join('');
  return `<div class="panel gold"><div class="row between"><p class="sys-title">Emblemas</p><span class="muted small">${got}/${ACHIEVEMENTS.length}</span></div><div class="emblems">${tiles}</div></div>`;
}
function openAchievement(id) {
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a) return;
  const cur = Math.min(a.m(S), a.goal);
  const when = S.achievements[a.id];
  openModal(`<div class="panel gold"><p class="sys-title">${when ? 'Logro desbloqueado' : 'Logro bloqueado'}</p>
    <div class="sys-banner"><div class="emblem big-emblem ${when ? 'on' : ''}">${a.icon}</div><div class="big">${esc(a.name)}</div><p class="muted">${esc(a.desc)}</p>
    ${when ? `<p class="small">Conseguido el ${fmtDate(when)}</p>` : `<div class="bar"><i style="width:${cur / a.goal * 100}%"></i></div><p class="muted small">${cur} / ${a.goal}</p>`}
    <p class="xp-chip">Recompensa: +${a.xp} XP</p></div>
    <button class="btn block" data-act="close-modal">Cerrar</button></div>`);
}

/* ======================= Temporizador de foco ======================= */
let audioCtx = null;
function unlockAudio() {
  try { audioCtx ||= new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch {}
}
function beep(times = 3) {
  if (!audioCtx) return;
  for (let i = 0; i < times; i++) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    const t0 = audioCtx.currentTime + i * 0.35;
    o.type = 'triangle'; o.frequency.value = 660;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.3, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
    o.connect(g).connect(audioCtx.destination); o.start(t0); o.stop(t0 + 0.32);
  }
}
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
const RING_C = 2 * Math.PI * 88;

const POMO = {
  clasico: { name: 'Clásico 25/5', work: 25, short: 5, long: 15, every: 4 },
  profundo: { name: 'Profundo 50/10', work: 50, short: 10, long: 20, every: 2 },
  corto: { name: 'Corto 15/3', work: 15, short: 3, long: 10, every: 4 },
};
const POMO_COUNTS = [1, 2, 3, 4, 6, 8];
function pomoDots(f) {
  return `<div class="pomo-dots">${Array.from({ length: f.total }, (_, i) => {
    const cls = i < f.done ? 'done' : (i === f.done && f.mode === 'work' ? 'cur' : '');
    return `<i class="${cls}"></i>${(i + 1) % f.every === 0 && i < f.total - 1 ? '<b></b>' : ''}`;
  }).join('')}</div>`;
}
function phaseLabel(f, mode = f.mode, kind = f.kind) {
  if (mode === 'work') return `Pomodoro ${Math.min(f.done + 1, f.total)}/${f.total}`;
  return kind === 'long' ? 'Descanso largo' : 'Descanso corto';
}
function focusSection() {
  let f = S.focus;
  if (f && !f.total) { S.focus = f = null; } // sesiones del formato antiguo
  const L = S.log[today()] || {};
  let html = '';
  if (f && (f.mode === 'work' || f.mode === 'break')) {
    const total = f.endAt - f.startAt, left = f.endAt - Date.now();
    const h = f.habitId && S.habits.find(x => x.id === f.habitId);
    html += `<div class="panel ${f.mode === 'break' ? 'purple' : ''}"><div class="row between"><p class="sys-title">${phaseLabel(f)}</p><span class="muted small">${POMO[f.preset]?.name || ''}</span></div>
      ${pomoDots(f)}
      <div class="ring-wrap"><svg viewBox="0 0 200 200" class="ring"><circle cx="100" cy="100" r="88" class="ring-bg"/>
      <circle cx="100" cy="100" r="88" class="ring-fg ${f.mode}" id="focus-ring" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C * (1 - Math.min(1, (total - left) / total))}"/></svg>
      <div class="ring-time" id="focus-time">${mmss(left)}</div></div>
      <p class="muted" style="text-align:center;margin-top:0">${f.mode === 'work' ? `${ATTRS[f.attr].icon} ${ATTRS[f.attr].name} · +${f.work} XP por pomodoro` : 'Levántate, bebe agua, mira lejos.'}
      <br>Llevas ${f.done} pomodoro${f.done === 1 ? '' : 's'} · ${f.doneMin} min${h ? `<br>Misión: <b>${esc(h.name)}</b>` : ''}</p>
      <div class="row">${f.mode === 'break' ? `<button class="btn grow" data-act="pomo-skip">⏭ Saltar descanso</button>` : ''}
      <button class="btn ghost grow" data-act="focus-cancel">■ Terminar</button></div>
      <p class="muted small" style="margin-bottom:0">${f.auto ? 'Las fases se encadenan solas con un pitido.' : 'Al acabar cada fase te espera para seguir.'} Puedes cerrar la app: el tiempo sigue contando.</p></div>`;
  } else if (f && f.mode === 'wait') {
    html += `<div class="panel gold"><p class="sys-title">${f.next === 'work' ? 'Descanso terminado' : 'Pomodoro completado'}</p>
      ${pomoDots(f)}
      <p style="margin-top:0">Llevas ${f.done} de ${f.total} · ${f.doneMin} min de foco.</p>
      <button class="btn block" data-act="pomo-next">▶ ${f.next === 'work' ? `Empezar ${phaseLabel(f, 'work')} (${f.work} min)` : `${phaseLabel(f, 'break', f.kind)} (${f.kind === 'long' ? f.long : f.short} min)`}</button>
      <div class="row" style="margin-top:8px">${f.next === 'break' ? `<button class="btn ghost grow" data-act="pomo-skip">Saltar descanso</button>` : ''}<button class="btn ghost grow" data-act="focus-cancel">Terminar</button></div></div>`;
  } else {
    const pk = ui.pomo || S.settings.pomo || 'clasico', P = POMO[pk];
    const n = ui.pomoCount || S.settings.pomoCount || 4;
    const auto = S.settings.pomoAuto !== false;
    const t = today();
    const Ld = S.log[t] || { done: {} };
    const pending = activeHabits(t).filter(h => !Ld.done[h.id]);
    const longs = Math.floor((n - 1) / P.every), shorts = n - 1 - longs;
    const totalMin = n * P.work + shorts * P.short + longs * P.long;
    html += `<div class="panel"><p class="sys-title">Pomodoro</p>
      <p class="muted" style="margin-top:0">Bloques de foco con descansos cortos y uno largo cada ${P.every}. Ganas 1 XP por minuto de foco.</p>
      <label class="f">Método</label><div class="chips">${Object.entries(POMO).map(([k, x]) => `<button class="chip ${k === pk ? 'on' : ''}" data-act="pomo-preset" data-k="${k}">${x.name}</button>`).join('')}</div>
      <label class="f">Pomodoros</label><div class="chips">${POMO_COUNTS.map(x => `<button class="chip ${x === n ? 'on' : ''}" data-act="pomo-count" data-n="${x}">${x}</button>`).join('')}</div>
      <p class="muted small">${n} × ${P.work} min foco${shorts ? ` · ${shorts} × ${P.short} min descanso` : ''}${longs ? ` · ${longs} × ${P.long} min descanso largo` : ''} · ≈ ${totalMin} min en total</p>
      <label class="f">Atributo que entrenas</label><div class="chips" id="f-attr">${Object.entries(ATTRS).map(([k, a]) => `<button class="chip ${k === (ui.focusAttr || 'oficio') ? 'on' : ''}" data-v="${k}">${a.icon} ${a.name}</button>`).join('')}</div>
      <label class="f">Sumar a la misión (opcional)</label>
      <select class="input" id="f-habit"><option value="">Ninguna</option>${pending.map(h => `<option value="${h.id}">${esc(h.name)}${h.target ? ` (${h.target} ${esc(h.unit)})` : ''}</option>`).join('')}</select>
      <label class="toggle-row" style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><span>Encadenar fases automáticamente</span><input type="checkbox" id="pomo-auto" ${auto ? 'checked' : ''}></label>
      <button class="btn block" style="margin-top:14px" data-act="focus-start">▶ Empezar ${n} pomodoro${n === 1 ? '' : 's'}</button>
      <p class="muted small" style="margin-bottom:0">Hoy: ${L.focusMin || 0} min · Total: ${S.stats.focusMinutes} min en ${S.stats.focusSessions} pomodoros</p></div>`;
  }
  return html;
}
function breathSection() {
  let html = '';
  const p = ui.breath || 'box';
  html += `<div class="panel purple"><p class="sys-title">Respiración guiada</p>
    <p class="muted" style="margin-top:0">Para bajar revoluciones antes de entrenar, trabajar o dormir. +${BREATH_XP} XP · Espíritu +1.</p>
    <div class="chips">${Object.entries(BREATH).map(([k, b]) => `<button class="chip ${k === p ? 'on' : ''}" data-act="breath-pattern" data-p="${k}">${b.name}</button>`).join('')}</div>
    <p class="muted small">${esc(BREATH[p].desc)}</p>
    <button class="btn block" data-act="breath-start">◯ Empezar</button></div>`;
  return html;
}
// selección de atributo en la pantalla de foco
document.addEventListener('click', e => {
  const c = e.target.closest('#f-attr .chip');
  if (!c) return;
  ui.focusAttr = c.dataset.v;
  document.querySelectorAll('#f-attr .chip').forEach(x => x.classList.toggle('on', x === c));
});

function startFocus() {
  unlockAudio();
  const pk = ui.pomo || S.settings.pomo || 'clasico', P = POMO[pk];
  const n = ui.pomoCount || S.settings.pomoCount || 4;
  const auto = document.getElementById('pomo-auto') ? document.getElementById('pomo-auto').checked : S.settings.pomoAuto !== false;
  Object.assign(S.settings, { pomo: pk, pomoCount: n, pomoAuto: auto });
  const now = Date.now();
  S.focus = { mode: 'work', kind: '', preset: pk, work: P.work, short: P.short, long: P.long, every: P.every, total: n, done: 0, doneMin: 0, auto,
    startAt: now, endAt: now + P.work * 60000, attr: ui.focusAttr || 'oficio', habitId: document.getElementById('f-habit')?.value || '' };
  save(); render();
}
function startPhase(mode, at) {
  const f = S.focus;
  const min = mode === 'work' ? f.work : (f.kind === 'long' ? f.long : f.short);
  Object.assign(f, { mode, startAt: at, endAt: at + min * 60000 });
}
// Termina la fase actual. Devuelve false si la secuencia ha acabado.
function endPhase(at) {
  const f = S.focus;
  if (f.mode === 'work') {
    f.done++; f.doneMin += f.work;
    S.stats.focusSessions++; S.stats.focusMinutes += f.work;
    const L = dayLog(today()); L.focusMin = (L.focusMin || 0) + f.work;
    gainXP(f.work, f.attr, Math.max(1, Math.round(f.work / 25)), true);
    if (f.done >= f.total) { finishPomodoro(true); return false; }
    f.kind = f.done % f.every === 0 ? 'long' : 'short';
    if (f.auto) startPhase('break', at); else Object.assign(f, { mode: 'wait', next: 'break' });
    toast(`Pomodoro ${f.done}/${f.total} ✓ +${f.work} XP · ${f.kind === 'long' ? 'descanso largo' : 'descanso'}`);
  } else {
    if (f.auto) startPhase('work', at); else Object.assign(f, { mode: 'wait', next: 'work' });
    toast(`A por el pomodoro ${f.done + 1}/${f.total}`);
  }
  return true;
}
function finishPomodoro(complete) {
  const f = S.focus;
  S.focus = null;
  if (!f || !f.done) { if (f) addEvent('Pomodoro abandonado sin completar ninguno', 'down'); return; }
  addEvent(`Pomodoro: ${f.done}/${f.total} · ${f.doneMin} min (+${f.doneMin} XP)`, 'up');
  const extra = creditHabit(f.habitId, f.doneMin);
  const pts = f.done * Math.max(1, Math.round(f.work / 25));
  systemModal(complete ? 'POMODORO COMPLETADO' : 'POMODORO TERMINADO', `<div class="big">${f.done} × ${f.work} min</div>${extra}<p class="xp-chip">+${f.doneMin} XP · ${ATTRS[f.attr].name} +${pts}</p>`);
}
function cancelFocus() {
  finishPomodoro(false);
  save(); render();
}
function skipBreak() {
  const f = S.focus;
  if (!f) return;
  if (f.mode === 'wait' && f.next === 'break' || f.mode === 'break') { startPhase('work', Date.now()); }
  else if (f.mode === 'wait') startPhase('work', Date.now());
  save(); render();
}
function nextPhase() {
  const f = S.focus;
  if (!f || f.mode !== 'wait') return;
  unlockAudio();
  startPhase(f.next, Date.now());
  save(); render();
}
function tickFocus() {
  let f = S.focus;
  if (!f || (f.mode !== 'work' && f.mode !== 'break')) return;
  if (!f.total) { S.focus = null; save(); return; }
  if (f.endAt <= Date.now()) {
    // al volver a la app pueden haber pasado varias fases
    let guard = 50;
    while (guard-- && S.focus && (S.focus.mode === 'work' || S.focus.mode === 'break') && S.focus.endAt <= Date.now()) {
      if (!endPhase(S.focus.endAt)) break;
    }
    beep(); save(); render(); return;
  }
  const left = f.endAt - Date.now();
  const el = document.getElementById('focus-time');
  if (el) el.textContent = mmss(left);
  const ring = document.getElementById('focus-ring');
  if (ring) ring.setAttribute('stroke-dashoffset', RING_C * (1 - (f.endAt - f.startAt - left) / (f.endAt - f.startAt)));
}

/* ======================= Respiración guiada ======================= */
const BREATH_XP = 10;
const BREATH = {
  box: { name: 'Caja 4-4-4-4', desc: 'Inhala 4 s, mantén 4, exhala 4, mantén 4. Cuatro rondas (~1 min). Calma y foco.', rounds: 4, phases: [['Inhala', 4, 'in'], ['Mantén', 4, 'hold'], ['Exhala', 4, 'out'], ['Mantén', 4, 'hold']] },
  relax: { name: 'Relajación 4-7-8', desc: 'Inhala 4 s, mantén 7, exhala 8. Cuatro rondas (~1,5 min). Ideal antes de dormir.', rounds: 4, phases: [['Inhala', 4, 'in'], ['Mantén', 7, 'hold'], ['Exhala', 8, 'out']] },
  coherence: { name: 'Coherencia 5-5', desc: 'Inhala 5 s, exhala 5. Doce ciclos (2 min). Equilibra el ritmo cardiaco.', rounds: 12, phases: [['Inhala', 5, 'in'], ['Exhala', 5, 'out']] },
};
let breathRun = null;
function startBreath() {
  const b = BREATH[ui.breath || 'box'];
  breathRun = { b, round: 0, phase: -1, timers: [] };
  openModal(`<div class="panel purple"><p class="sys-title">${esc(b.name)}</p><div class="sys-banner">
    <div class="breath-stage"><div class="breath-circle" id="b-circle"></div><div class="breath-label"><b id="b-phase">Prepárate</b><span id="b-count">3</span></div></div>
    <p class="muted small" id="b-round">Ronda 1 / ${b.rounds}</p></div>
    <button class="btn ghost block" data-act="breath-stop">Parar</button></div>`);
  let c = 3;
  const pre = setInterval(() => { c--; const el = document.getElementById('b-count'); if (el) el.textContent = c || ''; if (c <= 0) { clearInterval(pre); nextBreathPhase(); } }, 1000);
  breathRun.timers.push(pre);
}
function nextBreathPhase() {
  const r = breathRun;
  if (!r) return;
  r.phase++;
  if (r.phase >= r.b.phases.length) { r.phase = 0; r.round++; }
  if (r.round >= r.b.rounds) return stopBreath(true);
  const [label, secs, kind] = r.b.phases[r.phase];
  const circle = document.getElementById('b-circle');
  if (!circle) return stopBreath(false);
  circle.style.transitionDuration = `${secs}s`;
  if (kind === 'in') circle.classList.add('big');
  if (kind === 'out') circle.classList.remove('big');
  circle.dataset.kind = kind;
  document.getElementById('b-phase').textContent = label;
  document.getElementById('b-round').textContent = `Ronda ${r.round + 1} / ${r.b.rounds}`;
  let left = secs;
  document.getElementById('b-count').textContent = left;
  const iv = setInterval(() => { left--; const el = document.getElementById('b-count'); if (el && left > 0) el.textContent = left; }, 1000);
  r.timers.push(iv);
  r.timers.push(setTimeout(() => { clearInterval(iv); nextBreathPhase(); }, secs * 1000));
}
function stopBreath(completed) {
  if (!breathRun) return;
  breathRun.timers.forEach(t => { clearInterval(t); clearTimeout(t); });
  const b = breathRun.b;
  breathRun = null;
  if (completed) {
    const L = dayLog(today());
    L.breathMin = Math.round(((L.breathMin || 0) + b.rounds * b.phases.reduce((a, p) => a + p[1], 0) / 60) * 10) / 10;
  }
  closeModal();
  if (completed) {
    S.stats.breathSessions++;
    gainXP(BREATH_XP, 'espiritu', 1);
    addEvent('Sesión de respiración completada', 'up');
    save(); render();
  }
}

/* ======================= Herramientas ======================= */
const TOOLS = [
  { k: 'workout', g: 0, name: 'Entreno', desc: 'El plan y los tuyos', icon: '⚔', color: 'var(--moss)' },
  { k: 'focus', g: 0, name: 'Foco', desc: 'Trabaja por bloques', icon: '◷', color: 'var(--orange)' },
  { k: 'read', g: 0, name: 'Lectura', desc: 'Apunta lo que lees', icon: '▤', color: 'var(--amber)' },
  { k: 'routine', g: 0, name: 'Rutinas', desc: 'Varios pasos seguidos', icon: '▶\uFE0E', color: 'var(--amber)' },
  { k: 'medit', g: 1, name: 'Meditar', desc: 'Con temporizador', icon: '☯', color: 'var(--violet)' },
  { k: 'breath', g: 1, name: 'Respirar', desc: 'Respiración guiada', icon: '◯', color: 'var(--teal)' },
  { k: 'release', g: 1, name: 'Soltar', desc: 'Una emoción que pesa', icon: '≈', color: 'var(--teal)' },
  { k: 'impulse', g: 1, name: 'Impulso', desc: 'Aguanta la tentación', icon: '◉', color: 'var(--violet)' },
  { k: 'mentor', g: 2, name: 'Mentor', desc: 'El libro que aplicas', icon: '✧', color: 'var(--teal)' },
  { k: 'journal', g: 2, name: 'Diario', desc: 'Cómo ha ido el día', icon: '✎', color: 'var(--rose)' },
  { k: 'face', g: 2, name: 'Un paso más', desc: 'Haz lo que evitas', icon: '»', color: 'var(--rose)' },
  { k: 'paths', g: 2, name: 'Senderos', desc: 'Retos de uno o más días', icon: PATH_ICONS.shugyo, color: 'var(--orange)' },
  { k: 'cave', g: 2, name: 'Semana Infernal', desc: 'Siete días a tope', icon: '▲', color: 'var(--orange)' },
  { k: 'loot', g: 2, name: 'Botín', desc: 'Monedas por premios', icon: '⛁', color: 'var(--gold)' },
];
const TOOL_GROUPS = ['Hacer', 'Calmarte', 'Crecer'];
function renderTools() {
  const t = TOOLS.find(x => x.k === ui.tool);
  if (t) {
    const body = { focus: focusSection, medit: meditSection, breath: breathSection, workout: trainSection, read: readSection, journal: journalSection, mentor: mentorSection, release: releaseSection, face: faceSection, paths: pathsSection, routine: routineSection, impulse: impulseSection, loot: lootSection, cave: caveSection }[t.k]();
    return `<button class="btn ghost back" data-act="tool" data-t="">‹ Kit</button><h1 class="page-h"><span style="color:${t.color}">${t.icon}</span> ${t.name}</h1>${body}`;
  }
  const live = { focus: S.focus && ['work', 'break', 'wait'].includes(S.focus.mode), medit: !!S.medit, workout: !!S.train?.active, face: !!S.mentor?.facing, paths: !!S.paths.active.length, routine: !!S.routineRun, impulse: !!S.impulse, cave: !!S.cave?.on && !S.cave.closed };
  return pageHead('KIT', 'Elige qué quieres hacer.') + TOOL_GROUPS.map((n, g) => `<h2 class="group-h">${n}</h2><div class="tools">${TOOLS.filter(x => x.g === g).map(x => `<button class="tool" data-act="tool" data-t="${x.k}" style="--tc:${x.color}"><span class="ticon">${x.icon}</span><span class="grow"><b>${x.name}</b><small>${live[x.k] ? '● En marcha' : x.desc}</small></span></button>`).join('')}</div>`).join('');
}
function tickTools() { tickMedit(); tickRoutine(); tickImpulse(); }
/** Aplica minutos u otra cantidad a una misión elegida: suma progreso si es medible, o la completa. */
function creditHabit(habitId, amount, unit = 'min') {
  const h = habitId && S.habits.find(x => x.id === habitId);
  const L = dayLog(today());
  if (!h || (L.done[h.id] && !L.min?.[h.id]) || !activeHabits(today()).some(x => x.id === h.id)) return '';
  if (h.target && h.unit === unit) {
    addProgress(h.id, amount);
    return `<p>+${amount} ${esc(unit)} en <b>${esc(h.name)}</b>${dayLog(today()).done[h.id] ? ' ✓' : ''}</p>`;
  }
  if (L.min?.[h.id]) upgradeMin(h.id); else toggleHabit(h.id);
  return `<p>Misión completada: <b>${esc(h.name)}</b></p>`;
}
function habitSelect(id, filter = () => true) {
  const t = today(); const L = S.log[t] || { done: {} };
  const pending = activeHabits(t).filter(h => !L.done[h.id] && filter(h));
  return `<select class="input" id="${id}"><option value="">Ninguna</option>${pending.map(h => `<option value="${h.id}">${esc(h.name)}${h.target ? ` (${h.target} ${esc(h.unit)})` : ''}</option>`).join('')}</select>`;
}

// --- Meditación
const MEDIT_PRESETS = [5, 10, 15, 20, 30];
function meditSection() {
  const m = S.medit;
  if (m) {
    const total = m.endAt - m.startAt, left = m.endAt - Date.now();
    return `<div class="panel purple"><p class="sys-title">Meditando</p>
      <div class="ring-wrap"><svg viewBox="0 0 200 200" class="ring"><circle cx="100" cy="100" r="88" class="ring-bg"/>
      <circle cx="100" cy="100" r="88" class="ring-fg break" id="medit-ring" stroke-dasharray="${RING_C}" stroke-dashoffset="${RING_C * (1 - Math.min(1, (total - left) / total))}"/></svg>
      <div class="ring-time" id="medit-time">${mmss(left)}</div></div>
      <p class="muted" style="text-align:center">Siéntate cómodo, cierra los ojos y vuelve a la respiración cada vez que te distraigas. Sonará una campana al final.</p>
      <button class="btn ghost block" data-act="medit-cancel">Parar sin guardar</button></div>`;
  }
  const min = ui.meditMin || 10;
  return `<div class="panel purple"><p class="sys-title">Meditación</p>
    <p class="muted" style="margin-top:0">Temporizador silencioso con campana al empezar y al acabar. 1 XP por minuto · Espíritu.</p>
    <label class="f">Duración</label><div class="chips">${MEDIT_PRESETS.map(x => `<button class="chip ${x === min ? 'on' : ''}" data-act="medit-preset" data-min="${x}">${x} min</button>`).join('')}</div>
    <label class="f">Sumar a la misión (opcional)</label>${habitSelect('m-habit')}
    <button class="btn block" style="margin-top:14px" data-act="medit-start">☯ Empezar ${min} min</button>
    <p class="muted small" style="margin-bottom:0">Total: ${S.stats.meditMinutes} min en ${S.stats.meditSessions} sesiones</p></div>`;
}
function startMedit() {
  unlockAudio(); beep(1);
  const min = ui.meditMin || 10, now = Date.now();
  S.medit = { minutes: min, startAt: now, endAt: now + min * 60000, habitId: document.getElementById('m-habit')?.value || '' };
  save(); render();
}
function tickMedit() {
  const m = S.medit;
  if (!m) return;
  const left = m.endAt - Date.now();
  if (left <= 0) {
    S.medit = null; beep(2);
    S.stats.meditSessions++; S.stats.meditMinutes += m.minutes;
    const L = dayLog(today()); L.meditMin = (L.meditMin || 0) + m.minutes;
    const pts = Math.max(1, Math.round(m.minutes / 10));
    gainXP(m.minutes, 'espiritu', pts, true);
    addEvent(`Meditación: ${m.minutes} min`, 'up');
    const extra = creditHabit(m.habitId, m.minutes);
    systemModal('MEDITACIÓN COMPLETADA', `<div class="big">${m.minutes} min</div>${extra}<p class="xp-chip">+${m.minutes} XP · Espíritu +${pts}</p>`, 'purple');
    save(); render(); return;
  }
  const el = document.getElementById('medit-time'); if (el) el.textContent = mmss(left);
  const ring = document.getElementById('medit-ring'); if (ring) ring.setAttribute('stroke-dashoffset', RING_C * (1 - (m.endAt - m.startAt - left) / (m.endAt - m.startAt)));
}

// --- Lectura
// S.books: el libro actual (sin finishedAt) y los terminados. S.readList: los próximos, en orden de prioridad.
const currentBook = () => (S.books || []).find(b => !b.finishedAt) || null;
// unit 'pct' = ebook: total es 100 y page guarda el porcentaje. Sin unit = libro físico, en páginas.
const PCT_PAGES = 3; // cada 1 % de ebook cuenta como 3 páginas para el XP y la misión de leer
const isEbook = b => b.unit === 'pct';
const bookPct = b => b.total ? Math.round(Math.min(100, b.page / b.total * 100)) : null;
const bookPos = b => isEbook(b) ? `${b.page} %` : `página ${b.page}`;
const unitChips = (act, unit) => `<div class="chips">${[['', 'Físico · páginas'], ['pct', 'Ebook · %']].map(([k, n]) => `<button class="chip ${(unit || '') === k ? 'on' : ''}" data-act="${act}" data-u="${k}">${n}</button>`).join('')}</div>`;
const sameTitle = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
function readSection() {
  const cur = currentBook();
  const list = S.readList || [];
  const L = S.log[today()] || {};
  const done = (S.books || []).filter(b => b.finishedAt).map(b => `<div class="log-item">📖 ${esc(b.title)} <span class="muted">· ${isEbook(b) ? 'ebook' : `${b.total} págs`} · terminado ${fmtDate(b.finishedAt)}</span></div>`).join('');
  let now;
  if (cur) {
    const pct = bookPct(cur), eb = isEbook(cur);
    now = `<div class="panel" style="border-left:6px solid var(--amber)"><div class="row between"><p class="sys-title">Leyendo</p><button class="btn ghost sm" data-act="rl-edit" data-id="${cur.id}">✎ Editar</button></div>
      <div class="book-title">${esc(cur.title)}</div>${cur.author ? `<div class="muted">${esc(cur.author)}</div>` : ''}
      <div class="hbar" style="margin-top:12px"><i style="width:${pct || 0}%;background:var(--amber)"></i></div>
      <div class="row between muted small"><span>${eb ? 'Ebook' : `Página ${cur.page}${cur.total ? ` de ${cur.total}` : ''}`}</span><span>${pct === null ? 'Falta el total' : `${pct}%`}</span></div>
      ${pct === null ? `<div class="rl-ask"><b>¿Cuántas páginas tiene?</b><p class="muted small" style="margin:4px 0 8px">Sin ese dato la barra no puede avanzar. Lo que ya has leído se conserva. Si es un ebook, cámbialo en Editar.</p>
        <div class="row"><input class="input grow" id="b-settotal" type="number" inputmode="numeric" placeholder="Ej: 320"><button class="btn" data-act="book-total">Guardar</button></div></div>` : ''}
      <label class="f">${eb ? '¿Por qué porcentaje vas?' : 'Páginas leídas ahora'}</label>
      <div class="row"><input class="input grow" id="b-pages" type="number" inputmode="numeric" placeholder="${eb ? `Ej: ${Math.min(100, cur.page + 5)}` : 'Ej: 12'}"><button class="btn" data-act="book-read">Registrar</button></div>
      <p class="muted small">Hoy: ${L.readPages || 0} páginas · ${eb ? `Cada 1 % cuenta como ${PCT_PAGES} páginas · ` : ''}1 XP por página (máx. 60 al día) · Se suma a tu misión de leer.</p>
      <button class="btn ghost block sm" data-act="book-finish">✓ He terminado el libro</button></div>`;
  } else {
    now = `<div class="panel" style="border-left:6px solid var(--amber)"><p class="sys-title">Lectura</p>
      <p class="muted" style="margin:0">Lleva tu libro actual y las páginas que lees cada día. Suma a tu misión de leer.</p>
      ${list.length ? `<button class="btn block" style="margin-top:12px" data-act="rl-start" data-id="${list[0].id}"><span class="rl-cut">▸ Empezar ${esc(list[0].title)}</span></button>` : ''}</div>`;
  }
  return now + readListPanel(list, cur) + (done ? `<div class="panel gold"><p class="sys-title">Terminados</p>${done}</div>` : '');
}
function readListPanel(list, cur) {
  const rows = list.map((b, i) => {
    const meta = [b.author && esc(b.author), isEbook(b) ? 'ebook' : b.total && `${b.total} págs`, b.page && `vas por ${isEbook(b) ? 'el' : 'la'} ${bookPos(b)}`].filter(Boolean).join(' · ');
    return `<div class="rl-row ${i ? '' : 'first'}"><span class="rl-n">${i + 1}</span>
      <button class="rl-main" data-act="rl-edit" data-id="${b.id}" aria-label="Editar ${esc(b.title)}"><b>${esc(b.title)}</b>${meta ? `<small>${meta}</small>` : ''}</button>
      <button class="rl-mv" data-act="rl-move" data-id="${b.id}" data-d="-1" aria-label="Subir ${esc(b.title)}" ${i ? '' : 'disabled'}>▲</button>
      <button class="rl-mv" data-act="rl-move" data-id="${b.id}" data-d="1" aria-label="Bajar ${esc(b.title)}" ${i < list.length - 1 ? '' : 'disabled'}>▼</button>
      <button class="btn sm" data-act="rl-start" data-id="${b.id}">Leer</button></div>`;
  }).join('');
  return `<div class="panel"><div class="row between"><p class="sys-title">Próximas lecturas</p>${list.length ? `<span class="muted small">${list.length} en cola</span>` : ''}</div>
    ${rows || '<p class="muted small" style="margin:0">Apunta aquí los libros que quieres leer. El primero de la lista es el siguiente.</p>'}
    ${rows ? '<p class="muted small" style="margin-bottom:0">Ordena con ▲▼. Toca un título para editarlo o quitarlo.</p>' : ''}
    <label class="f">Añadir libro</label>${unitChips('b-unit', ui.bunit)}
    <input class="input" id="b-title" style="margin-top:8px" maxlength="120" placeholder="Título"><div class="row" style="margin-top:6px"><input class="input grow" id="b-author" maxlength="80" placeholder="Autor (opcional)">${ui.bunit ? '' : '<input class="input" id="b-total" type="number" inputmode="numeric" placeholder="Págs." style="width:30%">'}</div>
    <div class="row" style="margin-top:8px"><button class="btn ghost grow" data-act="rl-add">＋ A la lista</button>${cur ? '' : '<button class="btn grow" data-act="book-add">▸ Leer ya</button>'}</div></div>`;
}
/** Lee los campos de un libro (prefijo b- en la sección, rl- en la ventana de edición). */
function bookFields(prefix, unit) {
  const v = k => (document.getElementById(`${prefix}-${k}`)?.value || '').trim();
  if (!v('title')) { toast('Escribe el título', true); return null; }
  return { title: v('title'), author: v('author'), unit: unit || '', total: unit ? 100 : Math.max(0, Math.round(+v('total') || 0)) };
}
function newBookFromForm() {
  const f = bookFields('b', ui.bunit);
  if (!f) return null;
  if ([currentBook(), ...(S.readList || [])].some(b => b && sameTitle(b.title, f.title))) { toast('Ese libro ya lo tienes', true); return null; }
  ['title', 'author', 'total'].forEach(k => { const el = document.getElementById(`b-${k}`); if (el) el.value = ''; });
  return { id: uid(), ...f, page: 0 };
}
function addBook() {
  const b = !currentBook() && newBookFromForm();
  if (!b) return;
  (S.books ||= []).push({ ...b, startedAt: today(), finishedAt: null });
  save(); render();
}
function addToReadList() {
  const b = newBookFromForm();
  if (!b) return;
  (S.readList ||= []).push(b);
  save(); render(); toast('Añadido a la lista');
}
function moveInReadList(id, d) {
  const l = S.readList || [], i = l.findIndex(b => b.id === id), j = i + d;
  if (i < 0 || j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j], l[i]];
  save(); render();
}
/** Pasa un libro de la lista a lectura. Si había otro a medias, vuelve al principio de la lista con su página. */
function startFromReadList(id) {
  const next = (S.readList || []).find(b => b.id === id);
  if (!next) return;
  const go = () => {
    const cur = currentBook();
    S.readList = S.readList.filter(b => b.id !== id);
    if (cur) { S.books = S.books.filter(b => b !== cur); S.readList.unshift(cur); }
    (S.books ||= []).push({ ...next, startedAt: next.startedAt || today(), finishedAt: null });
    addEvent(`Empiezas a leer: ${next.title}`);
    const bk = MENTOR_BOOKS.find(x => isMentorBook(x, next));
    if (bk && bk.id !== S.mentor?.active) startMentorBook(bk.id); // el mentor y su jefe van con el libro que lees
    save(); render(); window.scrollTo(0, 0); toast('Libro en lectura');
  };
  const cur = currentBook();
  if (!cur) { go(); return; }
  confirmModal('Cambiar de libro', `Empiezas <b>${esc(next.title)}</b>. <b>${esc(cur.title)}</b> vuelve al principio de la lista y conserva por dónde vas (${bookPos(cur)}).`, go, 'Cambiar');
}
const findBook = id => [currentBook(), ...(S.readList || [])].find(b => b && b.id === id);
/** Edita el libro actual o uno de la lista. draft conserva lo escrito al cambiar entre físico y ebook. */
function readListModal(id, draft) {
  const b = findBook(id);
  if (!b) return;
  const d = draft || { title: b.title, author: b.author || '', unit: b.unit || '', total: isEbook(b) ? '' : b.total || '', page: b.page || '' };
  ui.bedit = { id, unit: d.unit };
  const cur = b === currentBook();
  openModal(`<div class="panel"><p class="sys-title">Editar libro</p>
    <label class="f">Título</label><input class="input" id="rl-title" maxlength="120" value="${esc(d.title)}">
    <label class="f">Autor</label><input class="input" id="rl-author" maxlength="80" value="${esc(d.author)}" placeholder="Opcional">
    <label class="f">Formato</label>${unitChips('rl-unit', d.unit)}
    <div class="row">${d.unit ? '' : `<div class="grow"><label class="f">Páginas en total</label><input class="input" id="rl-total" type="number" inputmode="numeric" value="${esc(d.total)}" placeholder="Ej: 320"></div>`}
      <div class="grow"><label class="f">${d.unit ? 'Voy por el %' : 'Voy por la página'}</label><input class="input" id="rl-page" type="number" inputmode="numeric" value="${esc(d.page)}" placeholder="0"></div></div>
    <div class="row" style="margin-top:16px">${cur ? '' : `<button class="btn red sm" data-act="rl-del" data-id="${b.id}">Quitar</button>`}<span class="grow"></span>
    <button class="btn ghost sm" data-act="close-modal">Cancelar</button><button class="btn sm" data-act="rl-save" data-id="${b.id}">Guardar</button></div></div>`);
}
function switchBookUnit(unit) {
  const { id, unit: from } = ui.bedit, b = findBook(id);
  if (!b || unit === from) return;
  const v = k => document.getElementById(`rl-${k}`)?.value.trim() || '';
  // Con el total de páginas se puede traducir la posición; sin él, hay que volver a escribirla.
  const total = +v('total') || (isEbook(b) ? 0 : b.total) || 0, pos = +v('page') || 0;
  const page = total && pos ? Math.min(unit ? 100 : total, Math.round(unit ? pos / total * 100 : pos / 100 * total)) : '';
  readListModal(id, { title: v('title'), author: v('author'), unit, total: total || '', page });
}
function saveReadList(id) {
  const b = findBook(id), f = b && bookFields('rl', ui.bedit.unit);
  if (!f) return;
  const raw = document.getElementById('rl-page').value.trim();
  if (b.page && !raw) { toast(f.unit ? 'Escribe por qué porcentaje vas' : 'Escribe por qué página vas', true); return; }
  const page = Math.max(0, Math.round(+raw || 0));
  if (f.total && page > f.total) { toast(f.unit ? 'El porcentaje no puede pasar de 100' : `El libro tiene ${f.total} páginas`, true); return; }
  const same = isEbook(b) === !!f.unit;
  Object.assign(b, f, { page, best: same ? Math.max(b.best || 0, page) : page });
  save(); closeModal(); render();
}
function setBookTotal() {
  const cur = currentBook(), n = Math.round(+document.getElementById('b-settotal').value || 0);
  if (!cur || n <= 0) { toast('Pon cuántas páginas tiene', true); return; }
  if (n < cur.page) { toast(`Ya vas por la página ${cur.page}: revisa el número`, true); return; }
  cur.total = n;
  save(); render(); toast('Total guardado');
}
function readPages() {
  const raw = document.getElementById('b-pages').value.trim();
  let n = Math.round(+raw || 0);
  const cur = currentBook();
  if (!cur) return;
  if (isEbook(cur)) {
    if (!raw || n < 0 || n > 100) { toast('Pon un porcentaje de 0 a 100', true); return; }
    // Solo suma lo que supera tu máximo: corregir hacia atrás no resta ni da XP dos veces.
    const best = Math.max(cur.best || 0, cur.page), gained = Math.max(0, n - best);
    cur.page = n; cur.best = Math.max(best, n);
    if (!gained) { if (n >= 100) finishBook(); else { save(); render(); toast(`Vas por el ${n} %`); } return; }
    n = gained * PCT_PAGES;
  } else {
    if (n <= 0) { toast('Pon cuántas páginas', true); return; }
    cur.page = cur.total ? Math.min(cur.total, cur.page + n) : cur.page + n;
  }
  const L = dayLog(today());
  const before = L.readPages || 0;
  L.readPages = before + n;
  const xp = Math.max(0, Math.min(60, L.readPages) - Math.min(60, before));
  const pts = Math.floor(L.readPages / 10) - Math.floor(before / 10);
  if (xp) gainXP(xp, 'mente', pts); else toast(`+${n} páginas`);
  const h = activeHabits(today()).find(x => x.target && /p[aá]g/i.test(x.unit || '') && !L.done[x.id]);
  if (h) addProgress(h.id, n);
  if (cur.total && cur.page >= cur.total) finishBook();
  else { save(); render(); }
}
function finishBook() {
  const cur = currentBook();
  if (!cur) return;
  cur.finishedAt = today(); if (!cur.total) cur.total = cur.page;
  S.stats.booksDone++;
  gainXP(100, 'mente', 5, true);
  addEvent(`Libro terminado: ${cur.title}`, 'up');
  const next = S.readList?.[0];
  systemModal('LIBRO TERMINADO', `<div class="big">📖</div><p><b>${esc(cur.title)}</b></p><p class="xp-chip">+100 XP · Mente +5</p>${next ? `<p class="muted small">Siguiente en tu lista:</p><button class="btn ghost block" data-act="rl-next" data-id="${next.id}"><span class="rl-cut">▸ Empezar ${esc(next.title)}</span></button>` : ''}`, 'gold');
  save(); render();
}

// --- Diario
const MOODS = ['😞', '🙁', '😐', '🙂', '😄'];
function journalSection() {
  const entries = (S.journal || []).slice(0, 40);
  const list = entries.map(j => `<div class="jentry"><div class="row between"><span class="muted small">${fmtDate(j.date)} · ${new Date(j.ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} ${j.mood ? MOODS[j.mood - 1] : ''}</span><button class="x-btn" data-act="journal-del" data-id="${j.id}">borrar</button></div>${j.q ? `<div class="jq">${esc(j.q)}</div>` : ''}<div class="jtext">${esc(j.text)}</div></div>`).join('') || '<p class="muted small">Tu diario está vacío.</p>';
  const L = S.log[today()] || {};
  const q = mentorPrompt();
  const qPanel = q ? `<div class="panel mentor-q"><p class="sys-title">Pregunta del mentor · ${esc(mentorBook().title)}</p>
      <div class="book-title" style="font-size:18px">${esc(q)}</div>
      ${L.mentorAnswered ? '<p class="muted small" style="margin-bottom:0">✓ Respondida hoy.</p>' : `<p class="muted small">Respóndela en tu entrada: +${ANSWER_XP} XP extra${liveBookBoss() ? ` y −${ANSWER_DMG} HP a ${esc(liveBookBoss().name)}` : ''}.</p>
      <button class="btn ${ui.jq ? '' : 'ghost'} block sm" data-act="journal-q">${ui.jq ? '✓ Respondiendo a esta pregunta' : 'Responder a esta pregunta'}</button>`}</div>` : '';
  return `${qPanel}<div class="panel purple" style="border-left:6px solid var(--rose)"><p class="sys-title">Diario</p>
      <p class="muted" style="margin-top:0">Escribe lo que quieras: lo que pasó, lo que sientes, lo que aprendiste. Es privado y se queda en tu iPhone.</p>
      <div class="row" style="gap:6px;margin-bottom:8px">${MOODS.map((m, i) => `<button class="mood ${ui.mood === i + 1 ? 'on' : ''}" data-act="journal-mood" data-m="${i + 1}">${m}</button>`).join('')}</div>
      <textarea class="input" id="j-text" style="min-height:120px" placeholder="${ui.jq && q && !L.mentorAnswered ? esc(q) : 'Hoy...'}"></textarea>
      <div class="row between" style="margin-top:8px"><span class="muted small">${L.journalXP ? 'XP de hoy ya ganado' : '+10 XP · Espíritu +1 (1ª entrada del día)'}</span><button class="btn" data-act="journal-save">Guardar</button></div></div>
    <div class="panel"><p class="sys-title">Entradas</p>${list}</div>`;
}
function saveJournal() {
  const text = document.getElementById('j-text').value.trim();
  if (!text) { toast('Escribe algo primero', true); return; }
  const L = dayLog(today());
  const q = ui.jq && !L.mentorAnswered ? mentorPrompt() : null;
  (S.journal ||= []).unshift({ id: uid(), date: today(), ts: Date.now(), text, mood: ui.mood || null, ...(q ? { q } : {}) });
  ui.mood = null; ui.jq = false;
  document.getElementById('j-text').value = '';
  S.stats.journalEntries++;
  if (!L.journalXP) { L.journalXP = true; gainXP(10, 'espiritu', 1); } else toast('Entrada guardada');
  if (q) {
    L.mentorAnswered = true;
    S.stats.mentorAnswers++;
    gainXP(ANSWER_XP, null, 0, true);
    const b = liveBookBoss();
    toast(`Pregunta respondida · +${ANSWER_XP} XP${b ? ` · −${ANSWER_DMG} HP` : ''}`);
    if (b) damageBoss(b, ANSWER_DMG, `Diario: ${q}`);
  }
  save(); render();
}

/* ======================= Mentor: libros para aplicar ======================= */
// Cada libro trae sus principios (resumidos con palabras propias), un jefe y preguntas para el diario.
// tool: el ejercicio del Kit que daña a su jefe. alias: otros títulos con los que puede estar apuntado en Lectura.
// Para añadir otro libro, basta con sumar un objeto a esta lista y su dibujo en BOOK_ARTS (jefes.js).
const MENTOR_BOOKS = [
  {
    id: 'dejar-ir', n: 1, title: 'Dejar ir', author: 'David R. Hawkins', attr: 'espiritu',
    tool: { k: 'release', name: 'Soltar', label: '≈ Soltar ahora', when: 'sueltas una emoción' },
    idea: 'Lo que sientes no es el problema. Lo que pesa es sujetarlo: pelearte con ello o alimentarlo con pensamientos. Si dejas que una emoción esté, sin resistirte, se va sola.',
    boss: { name: 'El Lastre', belief: 'Lo que siento me controla y tengo que aguantarlo', truth: 'Puedo sentirlo y dejarlo ir', hp: 300 },
    principles: [
      { t: 'Las emociones están de paso', d: 'Una emoción es como una ola: sube, llega arriba y baja. Lo que la hace durar es resistirse a ella y la historia que le contamos encima.', p: 'Cuando hoy aparezca una emoción fuerte, mira el reloj. Observa cuánto dura si no la alimentas.' },
      { t: 'Ni tragártela, ni soltarla encima de otro, ni huir', d: 'Con lo que sentimos solemos hacer tres cosas: reprimirlo, descargarlo en alguien o taparlo con distracciones (móvil, comida, ruido). Hay una cuarta salida: sentirlo hasta que se suelte.', p: 'Pilla un momento en el que ibas a coger el móvil para no sentir algo. Quédate 60 segundos con esa sensación.' },
      { t: 'Siente la sensación, no la historia', d: 'Los pensamientos son la leña del fuego. Deja a un lado el porqué y el quién tiene la culpa. Quédate con lo que notas en el cuerpo: presión, calor, un nudo.', p: 'Cuando te enfades o te agobies, pregúntate dónde lo notas en el cuerpo. Quédate ahí, sin explicaciones.' },
      { t: 'Rendirse no es perder', d: 'Soltar no es resignarse ni dejar de actuar. Es dejar de pelearte con lo que ya está pasando dentro de ti. Desde ahí decides mejor.', p: 'Elige algo que hoy no puedes cambiar y di por dentro: «vale, esto está aquí».' },
      { t: 'Debajo suele haber un querer', d: 'Muchas emociones esconden un deseo: querer controlar, querer que te aprueben o querer estar a salvo. Si sueltas ese querer, la emoción pierde fuerza.', p: 'Ante algo que te inquiete, pregúntate qué quieres ahí: ¿control, aprobación o seguridad? Prueba a soltar un poco ese querer.' },
      { t: 'Poco y a menudo', d: 'No hace falta una gran sesión. Soltar muchas cosas pequeñas durante el día vacía la mochila más que esperar al gran momento.', p: 'Haz tres sueltas cortas hoy, aunque sean de cosas pequeñas: el tráfico, una cola, un mensaje.' },
      { t: 'Si cuesta, te estás resistiendo', d: 'Soltar no se fuerza. Si notas esfuerzo, suelta también las ganas de hacerlo bien. Basta con permitir.', p: 'Si una suelta no sale, suelta la resistencia: «también puedo dejar ir esto».' },
      { t: 'De «tengo que» a «elijo»', d: 'Cuanto menos peso cargas, menos te empujan el miedo y la culpa. Pasas de obligarte a elegir, y la disciplina se vuelve más ligera.', p: 'Cambia hoy un «tengo que» por un «elijo» en una de tus misiones y nota la diferencia.' },
    ],
    prompts: [
      '¿Qué emoción te ha acompañado más hoy y qué hiciste con ella?',
      '¿Qué has intentado controlar hoy? ¿Qué pasaría si lo soltaras?',
      '¿En qué momento te has tragado algo que sentías?',
      '¿Qué has tapado hoy con el móvil, la comida o el ruido?',
      '¿Dónde notas hoy la tensión en el cuerpo?',
      '¿Qué aprobación has buscado hoy, y de quién?',
      '¿Qué miedo te ha frenado hoy? ¿Qué harías sin él?',
      '¿Qué has soltado hoy, aunque sea un poco?',
      '¿Qué «tengo que» de hoy podrías convertir en «elijo»?',
      '¿Con quién te has enfadado y qué querías en realidad?',
      '¿Qué te está costando aceptar ahora mismo?',
      '¿Qué carga llevas desde hace tiempo que ya no necesitas?',
      '¿Cuándo has estado más en calma hoy? ¿Qué lo hizo posible?',
      '¿Qué idea del libro has puesto en práctica hoy y qué notaste?',
    ],
  },
  {
    id: 'no-me-puedes-lastimar', n: 2, title: 'No me puedes lastimar', author: 'David Goggins', attr: 'disciplina',
    alias: /no me puedes lastimar|no puedes hacerme da[ñn]o|can.?t hurt me/i,
    tool: { k: 'face', name: 'Un paso más', label: '» Un paso más', when: 'haces algo que evitabas o sigues cuando querías parar' },
    idea: 'Tu cabeza te pide parar mucho antes de que llegues a tu límite. Según Goggins, cuando crees que no puedes más vas por el 40 %. Lo que falta se entrena haciendo cosas incómodas, un día detrás de otro.',
    boss: { name: 'El Cuarenta', belief: 'Ya no puedo más, he llegado a mi límite', truth: 'Cuando creo que no puedo más, voy por el 40 %', hp: 400 },
    principles: [
      { t: 'Mírate sin excusas', d: 'Delante del espejo no hay a quién engañar. Decirte la verdad sobre dónde estás no es machacarte: es saber desde dónde sales.', p: 'Ponte delante del espejo y di en voz alta una verdad que llevas tiempo esquivando. Después, el primer paso para cambiarla.' },
      { t: 'Haz cada día algo que no te apetezca', d: 'La mente cría callo igual que las manos: con roce y repetición. No hace falta que sea enorme, hace falta que sea incómodo y que lo hagas.', p: 'Elige lo que más pereza te dé hoy y hazlo lo primero.' },
      { t: 'El 40 %', d: 'La primera vez que quieres parar no es el final, es un aviso. Tu cabeza intenta ahorrar y protegerte. Casi siempre queda bastante más de lo que dice.', p: 'Cuando hoy quieras dejar algo, sigue un poco más: una página, cinco minutos, una tarea.' },
      { t: 'El tarro de las galletas', d: 'Ya has superado cosas difíciles. Si las tienes a mano, puedes sacar una cuando todo pesa y recordar de qué eres capaz.', p: 'Apunta en el Diario tres cosas duras que ya has superado. Ese es tu tarro.' },
      { t: 'Lo que te tocó y lo que haces con ello', d: 'Quizá no elegiste tus malas cartas. Escribirlas les quita peso y las convierte en combustible, pero jugarlas te toca a ti.', p: 'Escribe una excusa que sea verdad y que aun así ya no quieras usar.' },
      { t: 'Responde con trabajo', d: 'Cuando alguien duda de ti, la mejor respuesta no es discutir. Es un nivel de esfuerzo que nadie esperaba, empezando por ti.', p: 'Elige una tarea de hoy y hazla mejor de lo que te han pedido.' },
      { t: 'Imagina también lo difícil', d: 'Verte llegar ayuda. Ver antes el momento en el que querrás rendirte ayuda más, porque ya tendrás la respuesta preparada.', p: 'Piensa en lo más duro de mañana. Decide ahora qué harás cuando te entren ganas de dejarlo.' },
      { t: 'Tu día tiene más horas de las que crees', d: 'Hasta que no apuntas en qué se va el tiempo, no ves cuánto se escapa. Con el día por bloques, cada cosa tiene su hueco y el descanso también.', p: 'Planifica mañana por bloques, con el móvil en uno solo.' },
      { t: 'No te quedes en la meta', d: 'Después de un buen resultado llega la tentación de aflojar. Lo que has conseguido pasa a ser tu nuevo punto de partida.', p: 'Coge algo que ya te salga fácil y súbelo un poco hoy.' },
      { t: 'Revisa tus fallos en frío', d: 'Un fallo bien mirado vale más que una victoria sin pensar. Qué salió bien, qué salió mal y qué cambias la próxima vez.', p: 'Coge un fallo reciente y escribe esas tres respuestas. Ponle fecha al siguiente intento.' },
    ],
    prompts: [
      '¿Qué has evitado hoy, y qué te estabas ahorrando en realidad?',
      '¿En qué momento has querido parar? ¿Qué has hecho después?',
      '¿Qué verdad te costaría decirte hoy delante del espejo?',
      '¿Qué excusa has usado hoy? ¿Era verdad?',
      '¿Qué cosa difícil que ya superaste puedes meter en tu tarro?',
      '¿Qué has hecho hoy que no te apetecía nada?',
      '¿Dónde te has conformado hoy con el 40 %?',
      '¿En qué se te ha ido hoy el tiempo sin darte cuenta?',
      '¿Quién duda de ti, y qué trabajo le respondería?',
      '¿Qué fallo reciente merece otro intento? ¿Qué cambiarías?',
      '¿Qué va a ser lo más duro de mañana y cómo vas a responder?',
      '¿Qué te resulta ya tan fácil que toca subirlo?',
      '¿Qué te dirías hoy si fueras tu propio entrenador?',
      '¿Qué idea del libro has puesto en práctica hoy y qué ha pasado?',
    ],
  },
];
const PRINCIPLE_XP = 15, PRINCIPLE_DMG = 8, RELEASE_XP = 15, RELEASE_XP_PER_DAY = 3, ANSWER_XP = 10, ANSWER_DMG = 5, FACE_XP = 15, FACE_XP_PER_DAY = 3;
const DEFAULT_BOOK = MENTOR_BOOKS[1]; // el que se propone y se activa solo

const mentorBook = () => MENTOR_BOOKS.find(b => b.id === S.mentor?.active) || null;
const mentorStart = bk => S.mentor?.started?.[bk.id];
const bookBoss = bk => S.bosses.find(b => b.bookId === bk.id);
const liveBookBoss = () => { const bk = mentorBook(); const b = bk && bookBoss(bk); return b && !b.defeatedAt ? b : null; };
const bossBook = b => MENTOR_BOOKS.find(x => x.id === b.bookId);
/** Jefe de un libro que ahora no se está leyendo: conserva su vida y espera. */
const bossPaused = b => !!b.bookId && !b.defeatedAt && b.bookId !== S.mentor?.active;
/** El jefe activo, solo si este ejercicio es el de su libro. */
const toolBoss = k => mentorBook()?.tool.k === k ? liveBookBoss() : null;
const isMentorBook = (bk, b) => sameTitle(b.title, bk.title) || !!bk.alias?.test(b.title);
const mentorDay = bk => diffDays(mentorStart(bk), today()) + 1;
const dailyIndex = n => ((diffDays('2026-01-01', today()) % n) + n) % n;
const principleOfDay = bk => bk.principles[(mentorDay(bk) - 1) % bk.principles.length];
const mentorPrompt = () => { const bk = mentorBook(); return bk ? bk.prompts[dailyIndex(bk.prompts.length)] : null; };

/** Pone el libro en Lectura. Si había otro a medias, vuelve al principio de la lista con su página. Devuelve el que se aparta. */
function readMentorBook(bk, pct) {
  const books = (S.books ||= []), list = (S.readList ||= []);
  if (books.some(b => b.finishedAt && isMentorBook(bk, b))) return null;
  let cur = currentBook(), aside = null;
  if (!cur || !isMentorBook(bk, cur)) {
    aside = cur;
    const listed = list.find(b => isMentorBook(bk, b)); // si ya estaba apuntado, conserva sus datos
    S.readList = list.filter(b => b !== listed);
    if (aside) { S.books = books.filter(b => b !== aside); S.readList.unshift(aside); }
    cur = { id: uid(), title: bk.title, author: bk.author, total: 0, page: 0, startedAt: today(), ...listed, finishedAt: null };
    S.books.push(cur);
  }
  if (pct) { // por dónde va: sin XP, porque son páginas de antes
    if (!cur.total) Object.assign(cur, { unit: 'pct', total: 100, page: 0 });
    cur.page = Math.max(cur.page, Math.round(cur.total * pct / 100));
    if (isEbook(cur)) cur.best = Math.max(cur.best || 0, cur.page);
  }
  return aside;
}
/** Empieza un libro o retoma uno en pausa. El anterior queda en pausa con su jefe, su página y su historial. */
function startMentorBook(id, pct) {
  const bk = MENTOR_BOOKS.find(b => b.id === id);
  if (!bk) return;
  S.mentor ||= { active: null, started: {} };
  const old = mentorBook(), resumed = !!mentorStart(bk);
  S.mentor.active = bk.id;
  S.mentor.started[bk.id] ||= today();
  if (!bookBoss(bk) && !resumed) S.bosses.push({ id: uid(), bookId: bk.id, name: bk.boss.name, belief: bk.boss.belief, truth: bk.boss.truth, hp: bk.boss.hp, maxHp: bk.boss.hp, evidence: [], createdAt: today(), defeatedAt: null });
  const aside = readMentorBook(bk, pct);
  addEvent(`Libro ${bk.n} ${resumed ? 'retomado' : 'empezado'}: ${bk.title}`, 'up');
  save(); render();
  if (resumed) { toast(`Retomas «${bk.title}»`); return; }
  const paused = old && old !== bk ? old : null;
  systemModal(`LIBRO ${bk.n} · JEFE ${bk.n}`, `${bossArt(bookBoss(bk))}<div class="big">${esc(bk.boss.name)}</div><p>Ha aparecido un jefe ligado a <b>${esc(bk.title)}</b>.</p><p class="muted small">Pierde vida cada vez que ${bk.tool.when}, aplicas un principio o respondes la pregunta del día. Tiene ${bk.boss.hp} HP.</p>${paused ? `<p class="muted small"><b>${esc(paused.title)}</b> queda en pausa${aside ? ', guardado en Próximas lecturas por donde ibas' : ''}.</p>` : ''}`, 'danger');
}
function applyPrinciple() {
  const bk = mentorBook();
  const L = dayLog(today());
  if (!bk || L.principleApplied) return;
  L.principleApplied = true;
  S.stats.principlesApplied++;
  gainXP(PRINCIPLE_XP, bk.attr, 1);
  const b = liveBookBoss();
  if (b) damageBoss(b, PRINCIPLE_DMG, `Principio aplicado: ${principleOfDay(bk).t}`);
  save(); render();
}

function mentorSection() {
  const bk = mentorBook() || DEFAULT_BOOK;
  if (!mentorStart(bk)) {
    return `<div class="panel" style="border-left:6px solid var(--teal)"><p class="sys-title">Mentor · Libro ${bk.n}</p>
      <div class="book-title">${esc(bk.title)}</div><div class="muted">${esc(bk.author)}</div>
      <p class="mentor-idea">${esc(bk.idea)}</p>
      <p class="muted small">Al empezar: ${bk.principles.length} principios para aplicar mientras lees, el ejercicio «${bk.tool.name}» en el Kit, una pregunta diaria en el Diario y un jefe propio: <b>${esc(bk.boss.name)}</b>.</p>
      <button class="btn block" data-act="mentor-start" data-id="${bk.id}">✧ Empezar libro ${bk.n}</button></div>`;
  }
  const L = S.log[today()] || {};
  const pr = principleOfDay(bk);
  const b = bookBoss(bk);
  const count = (bk.tool.k === 'face' ? S.faces || [] : S.releases || []).filter(r => r.date >= mentorStart(bk)).length;
  const book = [...(S.books || []), ...(S.readList || [])].find(x => isMentorBook(bk, x));
  const pct = book ? bookPct(book) : null;
  const list = bk.principles.map((p, i) => `<details class="principle" ${p === pr ? 'open' : ''}><summary><span>${i + 1}</span>${esc(p.t)}</summary><p>${esc(p.d)}</p><p class="muted small">▸ Práctica: ${esc(p.p)}</p></details>`).join('');
  return `<div class="panel" style="border-left:6px solid var(--teal)">
      <div class="row between"><p class="sys-title">Mentor · Libro ${bk.n}</p><span class="muted small">Día ${mentorDay(bk)}</span></div>
      <div class="book-title">${esc(bk.title)}</div><div class="muted">${esc(bk.author)}${pct !== null ? ` · leído ${pct}%` : book?.page ? ` · pág. ${book.page}` : ''}</div>
      <p class="mentor-idea">${esc(bk.idea)}</p>
      ${b ? `<button class="mentor-boss ${b.defeatedAt ? 'dead' : ''}" data-act="open-boss" data-id="${b.id}">
        <div class="row between"><b>${b.defeatedAt ? '☠ ' : ''}Jefe ${bk.n}: ${esc(b.name)}</b><span class="muted small">${b.defeatedAt ? 'Derrotado' : `${b.hp}/${b.maxHp} HP`}</span></div>
        <div class="bar hp"><i style="width:${b.hp / b.maxHp * 100}%"></i></div></button>` : ''}
      <div class="row" style="gap:8px;margin-top:10px">
        <button class="btn grow" data-act="tool" data-t="${bk.tool.k}">${bk.tool.label}</button>
        <button class="btn ghost grow" data-act="tool" data-t="journal">✎ Pregunta del día</button></div>
      <p class="muted small" style="margin-bottom:0">${bk.tool.k === 'face' ? `${count} ${count === 1 ? 'paso' : 'pasos'} más` : `${count} ${count === 1 ? 'suelta' : 'sueltas'}`} · ${S.stats.principlesApplied} ${S.stats.principlesApplied === 1 ? 'principio aplicado' : 'principios aplicados'}</p></div>
    <div class="panel purple"><p class="sys-title">Principio de hoy</p>
      <div class="book-title" style="font-size:18px">${esc(pr.t)}</div>
      <p>${esc(pr.d)}</p>
      <p class="mentor-practice">▸ ${esc(pr.p)}</p>
      ${L.principleApplied ? '<p class="muted small" style="margin-bottom:0">✓ Aplicado hoy. Mañana toca otro.</p>' : `<button class="btn block" data-act="principle-apply">✓ Lo he aplicado hoy · +${PRINCIPLE_XP} XP</button>`}</div>
    <div class="panel"><p class="sys-title">Los ${bk.principles.length} principios</p>${list}
      <p class="muted small" style="margin-bottom:0">Resumen propio para aplicar el libro; no sustituye leerlo.</p></div>
    ${otherBooks(bk)}`;
}
function otherBooks(bk) {
  const rows = MENTOR_BOOKS.filter(x => x !== bk).map(x => {
    const b = bookBoss(x), on = mentorStart(x);
    const state = !on ? 'Sin empezar' : b?.defeatedAt ? `${x.boss.name} derrotado` : b ? `En pausa · ${b.name} ${b.hp}/${b.maxHp} HP` : 'En pausa';
    return `<div class="row between" style="gap:10px"><span class="grow"><b>${esc(x.title)}</b><br><span class="muted small">${esc(state)}</span></span><button class="btn ghost sm" data-act="mentor-start" data-id="${x.id}">${on ? 'Retomar' : 'Empezar'}</button></div>`;
  }).join('');
  return `<div class="panel"><p class="sys-title">Otros libros</p>${rows}<p class="muted small" style="margin-bottom:0">Al cambiar, el libro actual se queda en pausa con su jefe y su página.</p></div>`;
}

// --- Un paso más: hacer lo que se evita o seguir cuando se quiere parar
// S.mentor.facing guarda el paso en marcha, para poder cerrar la app mientras lo haces.
const FACE_KINDS = { avoid: 'Lo estoy evitando', quit: 'Quiero parar' };
const faceDmg = (hard, extra) => Math.round((8 + hard * 2) * (extra ? 1.4 : 1));
function faceSection() {
  const f = S.mentor?.facing, b = toolBoss('face');
  const left = Math.max(0, FACE_XP_PER_DAY - ((S.log[today()] || {}).faceXP || 0));
  const recent = (S.faces || []).slice(0, 8).map(x => `<div class="log-item">» ${esc(x.what)} <span class="muted">· ${fmtDate(x.date)}${x.extra ? ' · y más' : ''}${x.dmg ? ` · −${x.dmg} HP` : ''}</span></div>`).join('');
  const panel = f ? `<p class="muted" style="margin-top:0">${f.kind === 'quit' ? 'Sigue un poco más. Luego decides.' : 'Cuenta 5, 4, 3, 2, 1 y empieza. Solo el primer minuto.'}</p>
      <div class="book-title">${esc(f.what)}</div>
      <button class="btn block" style="margin-top:12px" data-act="face-done">✓ Hecho${b ? ` · −${faceDmg(f.hard)} HP` : ''}</button>
      <button class="btn red block" style="margin-top:8px" data-act="face-done" data-x="1">» Hecho, y un poco más${b ? ` · −${faceDmg(f.hard, true)} HP` : ''}</button>
      <button class="btn ghost block sm" style="margin-top:8px" data-act="face-drop">Esta vez no</button>`
    : `<p class="muted" style="margin-top:0">Para cuando estás esquivando algo o quieres dejarlo a medias. Dilo, hazlo y vuelve a contarlo.</p>
      <div class="chips">${Object.entries(FACE_KINDS).map(([k, n]) => `<button class="chip ${(ui.face || 'avoid') === k ? 'on' : ''}" data-act="face-kind" data-v="${k}">${n}</button>`).join('')}</div>
      <label class="f">${ui.face === 'quit' ? '¿Qué vas a seguir haciendo, y cuánto más?' : '¿Qué vas a hacer?'}</label><input class="input" id="face-what" maxlength="120" placeholder="${ui.face === 'quit' ? 'Ej: cinco páginas más' : 'Ej: esa llamada que llevo días dejando'}">
      <label class="f">¿Cuánto te cuesta? (0-10)</label><div class="row" style="gap:10px;align-items:center"><input type="range" id="face-hard" min="0" max="10" value="${ui.faceHard ?? 5}" class="grow" oninput="document.getElementById('face-hard-v').textContent=this.value"><b class="rel-num" id="face-hard-v">${ui.faceHard ?? 5}</b></div>
      <button class="btn block" style="margin-top:12px" data-act="face-go">» Voy a por ello</button>`;
  return `<div class="panel" style="border-left:6px solid var(--rose)"><p class="sys-title">Un paso más</p>${panel}
      <p class="muted small">${left ? `+${FACE_XP} XP · Disciplina +1 (te quedan ${left} con XP hoy)` : 'XP de hoy ya ganado, pero sigue sirviendo'}${b ? ` · Daña más a ${esc(b.name)} cuanto más te cueste` : ''}</p>
      <p class="muted small" style="margin-bottom:0">Incomodidad sí, lesión no: si hay dolor, mareo o una molestia rara, se para. En el entreno manda el plan de Miguel.</p></div>
    ${discomfortPanel()}
    ${recent ? `<div class="panel"><p class="sys-title">Últimos pasos</p>${recent}</div>` : ''}`;
}
/** La lista del Reto 3: lo que no gusta pero conviene. Es la misma que alimenta las misiones sorpresa (S.customChallenges). */
function discomfortPanel() {
  const rows = (S.customChallenges || []).map(c => `<div class="h-item"><div class="grow">${esc(c.t)}</div><button class="btn sm" data-act="list-face" data-id="${c.id}">Hoy</button><button class="btn sm ghost" data-act="del-challenge" data-id="${c.id}" aria-label="Quitar de la lista">✕</button></div>`).join('');
  return `<div class="panel gold"><p class="sys-title">Lo que me incomoda</p>
    <p class="muted" style="margin-top:0">Escribe lo que no te gusta hacer y sabes que te conviene. Dos días al azar por semana, el Sistema puede ponértelo como misión sorpresa.</p>
    ${rows}
    <div class="row" style="margin-top:10px;gap:8px"><input class="input grow" id="dl-text" maxlength="120" placeholder="Ej: planchar la ropa de la semana"><button class="btn" data-act="list-add" aria-label="Añadir a la lista">＋</button></div></div>`;
}
function faceGo() {
  const what = document.getElementById('face-what').value.trim();
  if (!what) { toast('Escribe qué vas a hacer', true); return; }
  S.mentor ||= { active: null, started: {} };
  S.mentor.facing = { kind: ui.face || 'avoid', what, hard: +document.getElementById('face-hard').value };
  document.getElementById('face-what').value = ''; ui.faceHard = null;
  save(); render(); window.scrollTo(0, 0);
}
function faceDone(extra) {
  const f = S.mentor?.facing;
  if (!f) return;
  const b = toolBoss('face'), L = dayLog(today()), dmg = b ? faceDmg(f.hard, extra) : 0;
  S.mentor.facing = null;
  S.faces = [{ id: uid(), date: today(), ts: Date.now(), ...f, extra, dmg }, ...(S.faces || [])].slice(0, 300);
  S.stats.faces++;
  let xpTxt = '';
  if ((L.faceXP || 0) < FACE_XP_PER_DAY) { L.faceXP = (L.faceXP || 0) + 1; gainXP(FACE_XP, 'disciplina', 1, true); xpTxt = `+${FACE_XP} XP · Disciplina +1`; }
  addEvent(`Un paso más: ${f.what}`, 'up');
  systemModal('UN PASO MÁS', `<div class="big">Hecho</div><p>${esc(f.what)}</p>${b ? `<p>−${dmg} HP a <b>${esc(b.name)}</b></p>` : ''}${xpTxt ? `<p class="xp-chip">${xpTxt}</p>` : ''}
    <p class="muted small">${extra ? 'Ahí estaba lo que faltaba del 40 %.' : 'Otra prueba de que podías.'}</p>`);
  if (b) damageBoss(b, dmg, `${f.kind === 'quit' ? 'Seguiste' : 'Lo hiciste'}${extra ? ', y un poco más' : ''}: ${f.what}`);
  save(); render();
}

// --- Ejercicio de soltar
const REL_EMOS = ['Miedo', 'Ansiedad', 'Ira', 'Culpa', 'Vergüenza', 'Pena', 'Apatía', 'Ansia', 'Orgullo', 'Frustración'];
const REL_WHERE = ['Pecho', 'Garganta', 'Estómago', 'Cabeza', 'Hombros', 'Mandíbula', 'Todo el cuerpo'];
let relTimer = null;
function releaseSection() {
  const recent = (S.releases || []).slice(0, 8).map(r => `<div class="log-item">≈ ${esc(r.emo)} <span class="muted">· ${r.before} → ${r.after} · ${fmtDate(r.date)}${r.dmg ? ` · −${r.dmg} HP` : ''}</span></div>`).join('');
  const L = S.log[today()] || {};
  const left = Math.max(0, RELEASE_XP_PER_DAY - (L.releaseXP || 0));
  const b = toolBoss('release');
  return `<div class="panel" style="border-left:6px solid var(--teal)"><p class="sys-title">Soltar</p>
      <p class="muted" style="margin-top:0">Para cuando algo te pesa: miedo, enfado, agobio, culpa. Tres pasos, unos 2 minutos: <b>notar</b> la emoción en el cuerpo, <b>aceptarla</b> sin pelear y <b>dejarla ir</b>.</p>
      <p class="muted small">${left ? `+${RELEASE_XP} XP · Espíritu +1 (te quedan ${left} con XP hoy)` : 'XP de hoy ya ganado, pero sigue sirviendo'}${b ? ` · Daña a ${esc(b.name)}` : ''}</p>
      <button class="btn block" data-act="rel-start">≈ Empezar</button></div>
    ${recent ? `<div class="panel"><p class="sys-title">Últimas sueltas</p>${recent}</div>` : ''}`;
}
function relOpen() {
  clearInterval(relTimer); relTimer = null;
  const r = ui.rel;
  const steps = `<div class="rel-steps">${['Notar', 'Aceptar', 'Soltar', 'Ahora'].map((s, i) => `<i class="${r.step > i + 1 ? 'done' : r.step === i + 1 ? 'cur' : ''}">${s}</i>`).join('')}</div>`;
  const slider = (id, v) => `<div class="row" style="gap:10px;align-items:center"><input type="range" id="${id}" min="0" max="10" value="${v}" class="grow" oninput="document.getElementById('${id}-v').textContent=this.value"><b class="rel-num" id="${id}-v">${v}</b></div>`;
  let body = '';
  if (r.step === 0) {
    body = `<p style="margin-top:0">¿Qué sientes ahora mismo?</p>
      <div class="chips">${REL_EMOS.map(e => `<button class="chip ${r.emo === e ? 'on' : ''}" data-act="rel-emo" data-v="${e}">${e}</button>`).join('')}</div>
      <label class="f">¿Qué ha pasado? (opcional)</label><input class="input" id="rel-what" value="${esc(r.what || '')}" placeholder="En pocas palabras">
      <label class="f">¿Con cuánta fuerza? (0-10)</label>${slider('rel-before', r.before ?? 6)}
      <button class="btn block" style="margin-top:12px" data-act="rel-next">Siguiente</button>`;
  } else if (r.step === 1) {
    body = `${steps}<div class="book-title">Nótala</div>
      <p>Cierra los ojos si puedes. No busques por qué ni de quién es la culpa: solo nota la sensación. ¿Dónde está? ¿Qué forma, peso o temperatura tiene?</p>
      <div class="chips">${REL_WHERE.map(w => `<button class="chip ${r.where === w ? 'on' : ''}" data-act="rel-where" data-v="${w}">${w}</button>`).join('')}</div>
      <div class="rel-timer" id="rel-count">20</div>
      <button class="btn block" data-act="rel-next">Siguiente</button>`;
  } else if (r.step === 2) {
    body = `${steps}<div class="book-title">Acéptala</div>
      <p>¿Puedes dejar que esté ahí, tal cual, sin intentar cambiarla? No tiene que gustarte. Solo permite que esté.</p>
      ${r.resist ? '<p class="mentor-practice">Vale. Entonces permite también esa resistencia: «no quiero sentir esto, y también está bien». Respira y vuelve a mirar la sensación.</p>' : ''}
      <div class="row" style="gap:8px"><button class="btn ghost grow" data-act="rel-resist">Me cuesta</button><button class="btn grow" data-act="rel-next">La permito</button></div>`;
  } else if (r.step === 3) {
    body = `${steps}<div class="book-title">Déjala ir</div>
      <p>Respira lento. Con cada exhalación, deja de sujetarla. No la empujes: imagina que se afloja y baja, como una ola que se retira.</p>
      <div class="breath-stage" style="width:180px;height:180px"><div class="breath-circle" id="rel-circle" style="transition-duration:5s"></div><div class="breath-label"><b id="rel-phase">Exhala</b><span id="rel-count">30</span></div></div>
      <button class="btn block" data-act="rel-next">Siguiente</button>`;
  } else {
    body = `${steps}<div class="book-title">¿Y ahora?</div>
      <p>Empezaste en <b>${r.first}</b>. ¿Con cuánta fuerza la notas ahora?</p>
      ${slider('rel-after', Math.max(0, (r.before ?? 6) - 3))}
      <p class="muted small">Si sigue alta, haz otra ronda. Soltar poco a poco también cuenta.</p>
      <div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost grow" data-act="rel-again">Otra ronda</button><button class="btn grow" data-act="rel-finish">Terminar</button></div>`;
  }
  openModal(`<div class="panel" style="border-left:6px solid var(--teal)"><div class="row between"><p class="sys-title">Soltar${r.emo ? ` · ${esc(r.emo)}` : ''}${r.round > 1 ? ` · ronda ${r.round}` : ''}</p><button class="btn sm ghost" data-act="rel-cancel">✕</button></div>${body}</div>`);
  if (r.step === 1 || r.step === 3) {
    let left = r.step === 1 ? 20 : 30, t = 0;
    const circle = document.getElementById('rel-circle');
    if (circle) requestAnimationFrame(() => circle.classList.add('big'));
    relTimer = setInterval(() => {
      left--; t++;
      const c = document.getElementById('rel-count');
      if (!c) { clearInterval(relTimer); return; }
      c.textContent = left > 0 ? left : '✓';
      if (circle && t % 5 === 0) { const inhale = !circle.classList.contains('big'); circle.classList.toggle('big', inhale); document.getElementById('rel-phase').textContent = inhale ? 'Inhala' : 'Exhala'; }
      if (left <= 0) { clearInterval(relTimer); beep(1); }
    }, 1000);
  }
}
function relNext() {
  const r = ui.rel;
  if (r.step === 0) {
    if (!r.emo) { toast('Elige qué sientes', true); return; }
    r.what = document.getElementById('rel-what').value.trim();
    r.before = +document.getElementById('rel-before').value;
    r.first ??= r.before;
  }
  if (r.step === 2) r.resist = false;
  r.step++;
  relOpen();
}
function relFinish() {
  clearInterval(relTimer);
  const r = ui.rel;
  const after = +document.getElementById('rel-after').value;
  const drop = Math.max(0, r.first - after);
  const L = dayLog(today());
  const b = toolBoss('release');
  const dmg = b ? 8 + drop * 4 : 0;
  (S.releases ||= []).unshift({ id: uid(), date: today(), ts: Date.now(), emo: r.emo, what: r.what || '', where: r.where || '', before: r.first, after, rounds: r.round, dmg });
  S.releases = S.releases.slice(0, 300);
  S.stats.releases++;
  ui.rel = null;
  closeModal();
  let xpTxt = '';
  if ((L.releaseXP || 0) < RELEASE_XP_PER_DAY) { L.releaseXP = (L.releaseXP || 0) + 1; gainXP(RELEASE_XP, 'espiritu', 1, true); xpTxt = `+${RELEASE_XP} XP · Espíritu +1`; }
  addEvent(`Soltaste: ${r.emo} (${r.first} → ${after})`, 'up');
  systemModal('SUELTA COMPLETADA', `<div class="big">${esc(r.emo)}</div><p>${r.first} → <b>${after}</b>${drop ? ` · ha bajado ${drop}` : ''}</p>
    ${b ? `<p>−${dmg} HP a <b>${esc(b.name)}</b></p>` : ''}${xpTxt ? `<p class="xp-chip">${xpTxt}</p>` : ''}
    <p class="muted small">${drop ? 'Bien hecho. Lo que no se resiste, se va.' : 'Aunque no haya bajado, has practicado. A veces se suelta un rato después.'}</p>`);
  if (b) damageBoss(b, dmg, `Soltaste ${r.emo.toLowerCase()} (${r.first} → ${after})${r.what ? `: ${r.what}` : ''}`);
  save(); render();
}

/* ======================= Clase de cazador ======================= */
const CLASSES = {
  cuerpo: { name: 'Berserker', icon: '⚔', desc: 'Tu fuerza está en el cuerpo: entrenas, te mueves y no negocias con el cansancio.' },
  mente: { name: 'Erudito', icon: '◈', desc: 'Acumulas conocimiento: lees, estudias y piensas antes de actuar.' },
  disciplina: { name: 'Asceta', icon: '⛨', desc: 'Tu arma es la disciplina: cumples aunque no tengas ganas.' },
  espiritu: { name: 'Oráculo', icon: '✧', desc: 'Miras hacia dentro: calma, reflexión y valor para enfrentarte a tus creencias.' },
  oficio: { name: 'Forjador', icon: '⚒', desc: 'Construyes: tu trabajo y tus proyectos son tu campo de batalla.' },
  balanced: { name: 'Vagabundo', icon: '✦', desc: 'Avanzas en todos los frentes a la vez, sin una especialidad clara. Versátil y difícil de encasillar.' },
  none: { name: 'Sin clase', icon: '?', desc: 'Completa misiones para que el Sistema te asigne una clase.' },
};
function hunterClass() {
  const entries = Object.entries(S.attrs).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((a, [, v]) => a + v, 0);
  if (total < 10) return { key: 'none', ...CLASSES.none, total, entries };
  const [topK, topV] = entries[0], [secK, secV] = entries[1];
  if (topV / total < 0.26) return { key: 'balanced', ...CLASSES.balanced, total, entries };
  const affinity = secV >= topV * 0.8 ? secK : null;
  return { key: topK, ...CLASSES[topK], affinity, total, entries };
}
function classPanel() {
  const c = hunterClass();
  const tiles = Object.entries(ATTRS).map(([k, a]) => `<div class="ctile ${k === c.key ? 'on' : ''}"><span>${a.icon}</span><b>${S.attrs[k] || 0}</b><small>${a.name.slice(0, 4)}</small></div>`).join('');
  return `<div class="panel class-card c-${c.key}">
    <div class="row between"><p class="sys-title">Análisis de cazador · Día ${programDay()}</p><span class="pill small-pill">🔥 ${S.streak}</span></div>
    <div class="class-name">${c.icon} ${esc(c.name)}</div>
    ${c.affinity ? `<div class="muted small" style="margin-bottom:6px">con afinidad de ${CLASSES[c.affinity].name}</div>` : ''}
    <p style="margin:4px 0 12px">${esc(c.desc)}</p>
    <div class="ctiles">${tiles}</div>
    <button class="btn ghost block sm" style="margin-top:12px" data-act="why-class">¿Por qué esta clase? →</button></div>`;
}
function whyClassModal() {
  const c = hunterClass();
  const rows = c.entries.map(([k, v]) => { const pct = c.total ? Math.round(v / c.total * 100) : 0; return `<div class="attr"><div class="row between"><span>${ATTRS[k].icon} ${ATTRS[k].name}</span><b>${pct}%</b></div><div class="bar"><i style="width:${pct}%"></i></div></div>`; }).join('');
  openModal(`<div class="panel"><p class="sys-title">¿Por qué ${esc(c.name)}?</p>
    <p style="margin-top:0">Tu clase sale del reparto de tus puntos de atributo (los ganas al completar misiones, retos y sesiones).</p>
    ${rows}
    <p class="muted small">· Si un atributo domina, te da su clase.<br>· Si el segundo está muy cerca (80% o más), aparece como afinidad.<br>· Si ninguno pasa del 26% del total, eres Vagabundo.<br>· La clase cambia a medida que cambian tus hábitos.</p>
    <button class="btn block" data-act="close-modal">Entendido</button></div>`);
}

/* ======================= Análisis ======================= */
const TIME_SOURCES = [
  { k: 'focusMin', name: 'Foco', color: 'var(--orange)' },
  { k: 'meditMin', name: 'Meditación', color: 'var(--violet)' },
  { k: 'breathMin', name: 'Respiración', color: 'var(--teal)' },
  { k: 'workoutMin', name: 'Entreno', color: 'var(--moss)' },
];
function rangeDays(range) {
  const t = today();
  let from = range === 'week' ? addDays(t, -6) : range === 'month' ? addDays(t, -29) : S.startDate;
  if (from < S.startDate) from = S.startDate;
  const days = [];
  for (let d = from; d <= t; d = addDays(d, 1)) days.push(d);
  return days;
}
/** Requeridas y hechas en un conjunto de días (incluye semanales prorrateadas). */
function completionIn(days) {
  let req = 0, done = 0;
  for (const d of days) { const L = S.log[d] || {}; const r = requiredHabits(d); req += r.length; done += r.filter(h => L.done?.[h.id]).length; }
  for (const h of S.habits.filter(x => x.perWeek)) {
    const act = days.filter(d => h.createdAt <= d && (!h.archivedAt || h.archivedAt > d));
    if (!act.length) continue;
    const need = Math.ceil(h.perWeek * act.filter(d => !restsOn(h, d)).length / 7);
    const got = act.filter(d => S.log[d]?.done?.[h.id]).length;
    req += need; done += Math.min(got, need);
  }
  return { req, done, pct: req ? done / req : 0 };
}
function habitPctIn(h, days) {
  const act = days.filter(d => h.createdAt <= d && (!h.archivedAt || h.archivedAt > d));
  if (h.perWeek) {
    if (!act.length) return null;
    const asked = act.filter(d => !restsOn(h, d)).length;
    if (!asked) return null;
    const need = Math.max(1, Math.ceil(h.perWeek * asked / 7));
    const got = act.filter(d => S.log[d]?.done?.[h.id]).length;
    return { got, need, pct: Math.min(1, got / need) };
  }
  const reqD = act.filter(d => dayMatches(h, d) && !restsOn(h, d) && !S.log[d]?.skipped?.[h.id]);
  if (!reqD.length) return null;
  const got = reqD.filter(d => S.log[d]?.done?.[h.id]).length;
  return { got, need: reqD.length, pct: got / reqD.length };
}
function analyticsPanels() {
  const range = ui.range || 'week';
  const days = rangeDays(range);
  const t = today();
  // tiempo invertido
  const time = TIME_SOURCES.map(src => ({ ...src, v: days.reduce((a, d) => a + (S.log[d]?.[src.k] || 0), 0) }));
  const totalMin = time.reduce((a, x) => a + x.v, 0);
  const fmtMin = m => m >= 60 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m)}m`;
  const timeBar = totalMin ? time.filter(x => x.v).map(x => `<i style="width:${x.v / totalMin * 100}%;background:${x.color}"></i>`).join('') : '';
  const legend = time.filter(x => x.v).map(x => `<div class="row between legend"><span><i style="background:${x.color}"></i>${x.name}</span><b>${fmtMin(x.v)}</b></div>`).join('') || '<p class="muted small">Usa Foco, Respiración o las herramientas para empezar a sumar tiempo.</p>';
  // gráfica
  let bars = [];
  if (range === 'week') {
    bars = days.map(d => ({ label: WEEKDAYS[parseDate(d).getDay()], ...completionIn([d]), cur: d === t }));
  } else {
    const weeks = {};
    for (const d of days) (weeks[weekStart(d)] ||= []).push(d);
    const keys = Object.keys(weeks).sort().slice(-(range === 'month' ? 5 : 12));
    bars = keys.map(k => ({ label: `${parseDate(k).getDate()}/${parseDate(k).getMonth() + 1}`, ...completionIn(weeks[k]), cur: k === weekStart(t) }));
  }
  const all = completionIn(days);
  const avg = Math.round(all.pct * 100);
  const chart = `<div class="chart"><div class="plot">${bars.map(b => `<div class="vbar-wrap"><div class="vbar ${b.cur ? 'cur' : ''}" style="height:${Math.round(b.pct * 100)}%"><span>${b.req ? Math.round(b.pct * 100) : '–'}</span></div></div>`).join('')}
    <div class="avgline" style="bottom:${avg}%"></div></div>
    <div class="xlabels">${bars.map(b => `<small>${b.label}</small>`).join('')}</div></div>`;
  // cifras
  const completions = days.reduce((a, d) => a + Object.keys(S.log[d]?.done || {}).length, 0);
  const activeDays = days.filter(d => Object.keys(S.log[d]?.done || {}).length).length;
  // por misión
  const hs = S.habits.filter(h => !h.archivedAt);
  const perHabit = hs.map(h => ({ h, r: habitPctIn(h, days) })).filter(x => x.r).sort((a, b) => b.r.pct - a.r.pct);
  const habitRows = perHabit.map(({ h, r }) => { const pct = Math.round(r.pct * 100); const col = pct >= 80 ? 'var(--moss)' : pct >= 50 ? 'var(--amber)' : 'var(--bad)';
    return `<div class="hstat"><div class="row between"><span class="grow">${esc(h.name)}</span><b class="big-pct">${pct}%</b></div>
      <div class="hbar"><i style="width:${pct}%;background:${col}"></i><em style="left:${avg}%"></em></div>
      <div class="row between muted small"><span>${r.got} de ${r.need} ${h.perWeek ? 'veces' : 'días'}</span><span>tu media ${avg}%</span></div></div>`; }).join('') || '<p class="muted">Sin datos todavía.</p>';
  // qué ha cambiado: últimos 7 días frente a los 7 anteriores
  const last7 = [], prev7 = [];
  for (let i = 0; i < 7; i++) { last7.push(addDays(t, -i)); prev7.push(addDays(t, -7 - i)); }
  const changes = hs.map(h => { const a = habitPctIn(h, last7.filter(d => d >= S.startDate)), b = habitPctIn(h, prev7.filter(d => d >= S.startDate)); return a && b ? { h, a: a.pct, b: b.pct, delta: Math.round((a.pct - b.pct) * 100) } : null; }).filter(Boolean)
    .sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  const changeRows = changes.map(c => `<div class="change"><div class="row between"><span class="grow">${esc(c.h.name)}</span><b style="color:${c.delta > 0 ? 'var(--moss)' : c.delta < 0 ? 'var(--bad)' : 'var(--muted)'}">${c.delta > 0 ? '↑ +' : c.delta < 0 ? '↓ ' : '= '}${c.delta}%</b></div>
    <div class="cmp"><small>Antes</small><div class="mini-bar"><i style="width:${c.b * 100}%;background:#6d6252"></i></div><small>${Math.round(c.b * 100)}%</small></div>
    <div class="cmp"><small>Ahora</small><div class="mini-bar"><i style="width:${c.a * 100}%"></i></div><small>${Math.round(c.a * 100)}%</small></div></div>`).join('') || '<p class="muted">Necesito al menos dos semanas de datos para comparar.</p>';
  const rangeName = { week: 'últimos 7 días', month: 'últimos 30 días', all: 'desde el inicio' }[range];
  return `<div class="panel"><p class="sys-title">Tiempo invertido</p>
      <div class="row between"><div class="huge">${fmtMin(totalMin)}</div><span class="muted small" style="text-align:right">${{ week: 'en los últimos 7 días', month: 'en los últimos 30 días', all: 'desde el inicio' }[range]}</span></div>
      <div class="stack">${timeBar}</div>${legend}</div>
    <div class="tabs range-tabs">${['week', 'month', 'all'].map(r => `<button class="tab ${range === r ? 'on' : ''}" data-act="range" data-r="${r}">${{ week: 'Semana', month: 'Mes', all: 'Todo' }[r]}</button>`).join('')}</div>
    <div class="panel"><div class="row between"><p class="sys-title">Cumplimiento ${range === 'week' ? 'diario' : 'semanal'}</p><span class="muted small">media ${avg}%</span></div>${chart}</div>
    <div class="stats3 boxes"><div class="stat"><b>${completions}</b><span>Misiones hechas</span></div><div class="stat"><b>${activeDays}</b><span>Días activos</span></div><div class="stat"><b>${(completions / Math.max(1, days.length)).toFixed(1)}</b><span>Por día</span></div></div>
    <div class="panel"><p class="sys-title">Tus misiones · ${rangeName}</p><p class="muted small" style="margin-top:0">Cuánto cumples cada una. La marca vertical es tu media.</p>${habitRows}</div>
    <div class="panel"><p class="sys-title">Qué ha cambiado</p><p class="muted small" style="margin-top:0">Últimos 7 días frente a los 7 anteriores.</p>${changeRows}</div>`;
}

/* ======================= Panel de misiones ======================= */
const freqLabel = h => h.perWeek ? `${h.perWeek}×/semana` : h.days?.length && h.days.length < 7 ? h.days.map(i => WEEKDAYS[i]).join(' ') : 'Diario';
function missionCard(h, L, tab) {
  const d = DIFFS[h.diff];
  const done = !!L.done[h.id], mini = !!L.min?.[h.id];
  const st = habitStreak(h);
  const prog = L.prog?.[h.id] || 0;
  const wk = h.perWeek ? weekCount(h, today()) : 0;
  const step = h.target ? stepFor(h) : 0;
  const pct = h.target ? Math.min(100, prog / h.target * 100) : 0;
  return `<div class="mission-card ${done ? 'done' : ''} a-${h.attr}">
    <div class="mission" data-act="habit" data-id="${h.id}" role="checkbox" aria-checked="${done}" tabindex="0">
      <div class="check">✓</div>
      <div class="grow">
        <div class="m-name">${esc(h.name)}</div>
        ${h.cue ? `<div class="m-cue">↳ ${esc(h.cue)}</div>` : ''}${goalTag(h)}<div class="m-meta">${st.n ? `<span class="streak">🔥 ${st.n}${st.unit}</span> ` : ''}${ATTRS[h.attr].icon} ${ATTRS[h.attr].name} ${h.perWeek ? ` · ${wk}/${h.perWeek} esta semana` : ''}</div>
      </div>
      <div class="xp-chip">+${habitGain(h, mini).xp}</div>
    </div>
    <button class="x-btn m-more" data-act="habit-menu" data-id="${h.id}" aria-label="Opciones de ${esc(h.name)}">⋯</button>
    ${tab === 'pend' && h.min && !done ? `<button class="min-row" data-dd="min" data-id="${h.id}"><span class="grow">Mínimo: ${esc(h.min)}</span><span>+${habitGain(h, true).xp}</span></button>` : ''}
    ${mini ? `<button class="min-row" data-dd="min-up" data-id="${h.id}"><span class="grow">Hiciste el mínimo. ¿Al final entera?</span><span>+${d.xp - habitGain(h, true).xp}</span></button>` : ''}
    ${h.target ? `<div class="m-prog"><button class="btn ghost" data-act="prog" data-id="${h.id}" data-d="-${step}" aria-label="Quitar ${step}">−${step}</button>
      <button class="m-count" data-act="habit-menu" data-id="${h.id}"><span><b>${prog}</b>/${h.target} ${esc(h.unit)}</span><span class="mini-bar"><i style="width:${pct}%"></i></span></button>
      <button class="btn" data-act="prog" data-id="${h.id}" data-d="${step}" aria-label="Sumar ${step}">+${step}</button></div>` : ''}
    ${tab === 'skip' ? `<button class="btn ghost card-btn" data-act="unskip" data-id="${h.id}">↺ Recuperar</button>` : ''}
  </div>`;
}
/** Todo lo que se puede hacer con una misión, al tocar ⋯ o su contador. */
function habitMenu(id) {
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  const L = dayLog(today()), done = !!L.done[id], left = Math.max(0, SKIPS_PER_WEEK - skipsThisWeek());
  const canSkip = !done && !L.skipped?.[id] && !h.perWeek && !inTruce(today());
  openModal(`<div class="panel"><div class="row between"><p class="sys-title">Misión</p><button class="x-btn" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <div class="book-title">${esc(h.name)}</div>
    <p class="muted" style="margin:4px 0 14px">${ATTRS[h.attr].icon} ${ATTRS[h.attr].name} · ${DIFFS[h.diff].name} · ${freqLabel(h)}</p>
    ${h.target ? `<label class="f" for="hm-n">Llevas hoy (${esc(h.unit)})</label><div class="row"><input class="input grow" id="hm-n" type="number" inputmode="numeric" min="0" value="${L.prog?.[id] || ''}" placeholder="0"><button class="btn" data-act="hm-set" data-id="${id}">Apuntar</button></div>` : ''}
    <button class="btn ${done ? 'ghost' : ''} block menu-b" data-act="hm-toggle" data-id="${id}">${done ? '↺ Marcar como no hecha' : `✓ Hecha · +${habitGain(h).xp} XP`}</button>
    ${canSkip ? `<button class="btn ghost block menu-b" data-act="hm-skip" data-id="${id}" ${left ? '' : 'disabled'}>Omitir hoy</button>
      <p class="muted small" style="margin:6px 0 0">${left ? `Sin castigo. Puedes omitir ${left} esta semana.` : 'Ya has omitido la de esta semana.'}</p>` : ''}
    <button class="btn ghost block menu-b" data-act="hm-edit" data-id="${id}">✎ Editar misión</button></div>`);
}
/** Aviso con «Deshacer» sobre la barra de abajo, por si se ha tocado sin querer. */
let undoFn = null, undoTimer = 0;
function offerUndo(text, fn) {
  undoFn = fn;
  clearTimeout(undoTimer); undoTimer = setTimeout(hideUndo, 6000);
  document.getElementById('undo-root').innerHTML = `<div class="undo"><span class="grow">${esc(text)}</span><button class="btn" data-act="undo">Deshacer</button></div>`;
}
function hideUndo() { undoFn = null; clearTimeout(undoTimer); document.getElementById('undo-root').innerHTML = ''; }
/** Hace un cambio en una misión de hoy y ofrece deshacerlo si ha servido para completarla. */
function markHabit(id, act) {
  const h = S.habits.find(x => x.id === id), d = today(), L = dayLog(d), was = !!L.done[id], prog = L.prog?.[id] || 0, rescued = S.stats.rescues;
  act();
  if (was || !L.done[id] || S.stats.rescues !== rescued) { hideUndo(); return; }
  offerUndo(`✓ ${h.name}`, () => {
    if (today() !== d || !L.done[id]) return;
    setHabitDone(h, false);
    if (h.target) (L.prog ||= {})[id] = prog;
    save(); render();
  });
}
function missionsPanel(t, L) {
  const all = activeHabits(t);
  const req = requiredHabits(t);
  const isSkipped = h => !!L.skipped?.[h.id];
  const pend = all.filter(h => !L.done[h.id] && !isSkipped(h) && !(h.perWeek && weekCount(h, t) >= h.perWeek));
  const done = all.filter(h => L.done[h.id] || (h.perWeek && weekCount(h, t) >= h.perWeek && !L.done[h.id]));
  const skipped = all.filter(h => isSkipped(h) && !L.done[h.id]);
  const tab = ui.mtab === 'skip' && !skipped.length ? 'pend' : ui.mtab || 'pend';
  const list = { pend, done, skip: skipped }[tab];
  const reqDone = req.filter(h => L.done[h.id]).length;
  let html = `<div class="panel"><div class="row between"><p class="sys-title">Misión diaria</p><span class="muted small">${inTruce(t) ? 'solo si te apetece' : `${reqDone}/${req.length}`}</span></div>
    <div class="tabs">
      <button class="tab ${tab === 'pend' ? 'on' : ''}" data-act="mtab" data-t="pend">Pendientes <b>${pend.length}</b></button>
      <button class="tab ${tab === 'done' ? 'on' : ''}" data-act="mtab" data-t="done">Hechas <b>${done.length}</b></button>
      ${skipped.length ? `<button class="tab ${tab === 'skip' ? 'on' : ''}" data-act="mtab" data-t="skip">Omitidas <b>${skipped.length}</b></button>` : ''}
    </div>`;
  if (!all.length) html += `<p class="muted">Hoy no tienes misiones. Crea una con el botón de abajo.</p>`;
  else if (!list.length) html += `<p class="muted">${tab === 'pend' ? 'Todo hecho por hoy. 💪' : 'Aún no has completado ninguna.'}</p>`;
  html += tab === 'pend' ? bySlot(list, h => missionCard(h, L, tab)) : list.map(h => missionCard(h, L, tab)).join('');
  if (tab === 'pend' && pend.length && !planReady()) html += '<button class="btn ghost block" style="margin-top:4px" data-dd="plan">Dales momento y un plan B ›</button>';
  if (tab === 'pend' && pend.length && !inTruce(t)) html += `<p class="muted small" style="margin:8px 0 0">${S.settings.hardMode ? 'Modo Duro: lo que no completes hoy te restará XP mañana. ' : ''}Toca ⋯ para omitir una misión o cambiarla.</p>`;
  html += '<button class="btn ghost block" style="margin-top:12px" data-act="new-habit">＋ Nueva misión</button>';
  return html + '</div>';
}

/* ======================= Ajustes e historial de retos ======================= */
function surpriseSettingsPanel() {
  const cats = S.settings.surpriseCats?.length ? S.settings.surpriseCats : Object.keys(CHALLENGE_CATS);
  const tier = currentTier();
  const custom = (S.customChallenges || []).map(c => `<div class="h-item"><div class="grow">${esc(c.t)}<div class="muted small">${CHALLENGE_CATS[c.c]}</div></div><button class="btn sm ghost" data-act="del-challenge" data-id="${c.id}">✕</button></div>`).join('');
  return `<div class="panel gold"><p class="sys-title">Retos sorpresa</p>
    <p class="muted" style="margin-top:0">Dos días al azar cada semana, para hacer algo que incomoda y te conviene. Tu rango actual da retos de nivel <b>${TIERS[tier].name}</b> (+${TIERS[tier].xp} XP / −${TIERS[tier].fail} XP). Tus retos de un día de Kit › Senderos también pueden salir; allí eliges cuáles.</p>
    <label class="f">Categorías</label>
    <div class="chips">${Object.entries(CHALLENGE_CATS).map(([k, n]) => `<button class="chip ${cats.includes(k) ? 'on' : ''}" data-act="cat-toggle" data-c="${k}">${n}</button>`).join('')}</div>
    <label class="f">Tu lista: lo que me incomoda</label>
    <p class="muted small" style="margin:0 0 8px">${custom ? 'Cuantas más cosas pongas, más sorpresas saldrán de aquí.' : 'Aún no has añadido nada. Lo que escribas podrá salirte como misión sorpresa.'}</p>
    ${custom}
    <input class="input" id="cc-text" maxlength="120" placeholder="Ej: planchar la ropa de la semana" style="margin-top:6px">
    <div class="row" style="margin-top:8px"><select class="input grow" id="cc-cat">${Object.entries(CHALLENGE_CATS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <button class="btn" data-act="add-challenge">＋</button></div></div>`;
}
function surpriseHistoryPanel() {
  const t = today();
  const items = Object.entries(S.surprises).sort((a, b) => b[1].date.localeCompare(a[1].date))
    .filter(([, s]) => s.date <= t && !s.truce && (s.text || s.resolved)).slice(0, 12);
  const done = Object.values(S.surprises).filter(s => s.done).length;
  const failed = Object.values(S.surprises).filter(s => s.resolved && !s.done && !s.truce).length;
  const rows = items.map(([, s]) => {
    const st = s.done ? '<span style="color:var(--good)">✓</span>' : s.resolved ? '<span style="color:var(--bad)">✗</span>' : '<span style="color:var(--gold)">⧗</span>';
    return `<div class="log-item">${st} ${esc(s.text || 'Reto no revelado')} <span class="muted">· ${fmtDate(s.date)}${s.tier ? ` · ${TIERS[s.tier].name}` : ''}</span></div>`;
  }).join('') || '<p class="muted">Aún no ha salido ningún reto.</p>';
  return `<div class="panel gold"><div class="row between"><p class="sys-title">Retos sorpresa</p><span class="muted small">${done} ✓ · ${failed} ✗</span></div>${rows}</div>`;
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
      <div class="row" style="margin-top:14px"><button class="btn ghost" data-act="ob-back">Atrás</button><button class="btn grow" data-act="ob-next">Continuar</button></div>
      <p class="muted small">Puedes dejarlo vacío y crearlo más tarde.</p></div>`;
  return `${steps}<div class="panel danger"><p class="sys-title">Modo Duro</p>
      <p style="margin-top:0">Si lo activas:</p>
      <p class="muted">· Las misiones que no completes te restan el XP que valían.<br>· Pierdes la racha.<br>· Al día siguiente aparece una misión de castigo.<br>· Además, dos días al azar cada semana aparecerá una misión sorpresa.</p>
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
    try { await navigator.share({ files: [file], title: 'Copia de Ascenso' }); backupDone(); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  backupDone();
}
function backupDone() { S.lastBackup = today(); save(); render(); toast('Copia guardada'); }
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!data || !data.startDate || !Array.isArray(data.habits)) throw new Error('formato');
      confirmModal('Importar copia', 'Esto reemplazará todos tus datos actuales por los de la copia.', () => {
        const st = fromData(data);
        autoSnapshot(true);
        S = st; save(); processDays(); initTrain(); render(); toast('Copia restaurada');
      }, 'Importar');
    } catch { toast('El archivo no es una copia válida', true); }
  };
  r.readAsText(file);
}

/* ======================= Eventos ======================= */
document.addEventListener('click', e => {
  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) { ui.tab = tabBtn.dataset.tab; ui.tool = ui.sys = ui.ptab = null; render(); window.scrollTo(0, 0); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  if (act === 'bg-close') { if (e.target === el && !el.querySelector('.sys-banner, .keep-open')) closeModal(); return; }
  switch (act) {
    case 'close-modal': closeModal(); break;
    case 'pomo-preset': ui.pomo = el.dataset.k; render(); break;
    case 'pomo-count': ui.pomoCount = +el.dataset.n; render(); break;
    case 'focus-start': startFocus(); break;
    case 'focus-cancel': confirmModal('Terminar pomodoro', 'Los pomodoros ya completados se guardan con su XP. El que está en marcha se pierde.', cancelFocus, 'Terminar'); break;
    case 'pomo-skip': skipBreak(); break;
    case 'pomo-next': nextPhase(); break;
    case 'breath-pattern': ui.breath = el.dataset.p; render(); break;
    case 'breath-start': startBreath(); break;
    case 'breath-stop': stopBreath(false); break;
    case 'open-ach': openAchievement(el.dataset.id); break;
    case 'tool-go': ui.tab = 'focus'; ui.tool = el.dataset.t; render(); window.scrollTo(0, 0); break;
    case 'tool': ui.tool = el.dataset.t; render(); window.scrollTo(0, 0); break;
    case 'medit-preset': ui.meditMin = +el.dataset.min; render(); break;
    case 'medit-start': startMedit(); break;
    case 'medit-cancel': S.medit = null; save(); render(); break;
    case 'book-add': addBook(); break;
    case 'rl-add': addToReadList(); break;
    case 'rl-move': moveInReadList(id, +el.dataset.d); break;
    case 'rl-start': startFromReadList(id); break;
    case 'rl-next': closeModal(); ui.tab = 'focus'; ui.tool = 'read'; startFromReadList(id); break;
    case 'b-unit': ui.bunit = el.dataset.u; render(); break;
    case 'book-total': setBookTotal(); break;
    case 'rl-edit': readListModal(id); break;
    case 'rl-unit': switchBookUnit(el.dataset.u); break;
    case 'rl-save': saveReadList(id); break;
    case 'rl-del': closeModal(); confirmModal('Quitar libro', 'Se quita de tus próximas lecturas.', () => { S.readList = S.readList.filter(b => b.id !== id); save(); render(); }, 'Quitar'); break;
    case 'book-read': readPages(); break;
    case 'book-finish': finishBook(); break;
    case 'journal-save': saveJournal(); break;
    case 'journal-q': ui.jq = !ui.jq; render(); break;
    case 'mentor-start': startMentorBook(id); break;
    case 'principle-apply': applyPrinciple(); break;
    case 'face-kind': ui.face = el.dataset.v; ui.faceHard = +document.getElementById('face-hard').value; render(); break;
    case 'face-go': faceGo(); break;
    case 'face-done': faceDone(!!el.dataset.x); break;
    case 'face-drop': S.mentor.facing = null; save(); render(); toast('Vale. Darte cuenta ya es algo'); break;
    case 'rel-start': unlockAudio(); ui.rel = { step: 0, round: 1 }; relOpen(); break;
    case 'rel-emo': ui.rel.emo = el.dataset.v; ui.rel.what = document.getElementById('rel-what').value; ui.rel.before = +document.getElementById('rel-before').value; relOpen(); break;
    case 'rel-where': ui.rel.where = el.dataset.v; document.querySelectorAll('[data-act=rel-where]').forEach(x => x.classList.toggle('on', x === el)); break;
    case 'rel-resist': ui.rel.resist = true; relOpen(); break;
    case 'rel-next': relNext(); break;
    case 'rel-again': ui.rel.before = +document.getElementById('rel-after').value; ui.rel.round++; ui.rel.step = 1; relOpen(); break;
    case 'rel-finish': relFinish(); break;
    case 'rel-cancel': clearInterval(relTimer); ui.rel = null; closeModal(); break;
    case 'journal-mood': ui.mood = +el.dataset.m; document.querySelectorAll('.mood').forEach(x => x.classList.toggle('on', x === el)); break;
    case 'journal-del': confirmModal('Borrar entrada', 'La entrada se eliminará del diario.', () => { S.journal = S.journal.filter(j => j.id !== id); save(); render(); }, 'Borrar'); break;
    case 'habit': markHabit(id, () => toggleHabit(id)); break;
    case 'prog': markHabit(id, () => addProgress(id, +el.dataset.d)); break;
    case 'habit-menu': habitMenu(id); break;
    case 'hm-toggle': closeModal(); markHabit(id, () => toggleHabit(id)); break;
    case 'hm-set': { const n = Math.max(0, Math.round(+document.getElementById('hm-n').value || 0)); closeModal(); markHabit(id, () => addProgress(id, n - (dayLog(today()).prog?.[id] || 0))); break; }
    case 'hm-skip': closeModal(); if (skipHabit(id)) offerUndo('Omitida por hoy', () => unskipHabit(id)); break;
    case 'hm-edit': habitModal(id); break;
    case 'undo': { const fn = undoFn; hideUndo(); fn?.(); break; }
    case 'sys': ui.sys = el.dataset.t; render(); window.scrollTo(0, 0); break;
    case 'ptab': ui.ptab = el.dataset.t; render(); window.scrollTo(0, 0); break;
    case 'unskip': unskipHabit(id); break;
    case 'mtab': ui.mtab = el.dataset.t; render(); break;
    case 'range': ui.range = el.dataset.r; render(); break;
    case 'why-class': whyClassModal(); break;
    case 'penalty': completePenalty(); break;
    case 'surprise': { const sp = todaysSurprise(); if (sp?.path && !sp.done && dayDef(sp.path)) openPathById(sp.path); else completeSurprise(); break; }
    case 'reroll': confirmModal('Cambiar reto', `Cambiar el reto de hoy por otro cuesta ${REROLL_COST} XP. Cada reto solo se puede cambiar una vez.`, rerollSurprise, 'Cambiar'); break;
    case 'cat-toggle': {
      const all = Object.keys(CHALLENGE_CATS);
      let cats = S.settings.surpriseCats?.length ? [...S.settings.surpriseCats] : [...all];
      const c = el.dataset.c;
      cats = cats.includes(c) ? cats.filter(x => x !== c) : [...cats, c];
      if (!cats.length) { toast('Deja al menos una categoría', true); break; }
      S.settings.surpriseCats = cats; save(); render(); break;
    }
    case 'add-challenge': {
      const t = document.getElementById('cc-text').value.trim();
      if (!t) { toast('Escribe el reto', true); break; }
      const c = document.getElementById('cc-cat').value;
      const a = { cuerpo: 'cuerpo', mente: 'mente', social: 'espiritu', negocio: 'oficio', incomodidad: 'disciplina' }[c];
      (S.customChallenges ||= []).push({ id: uid(), t, c, a });
      save(); toast('Reto añadido'); render(); break;
    }
    case 'list-add': {
      const inp = document.getElementById('dl-text'), txt = inp.value.trim();
      if (!txt) { toast('Escribe algo que te incomode', true); break; }
      inp.value = '';
      (S.customChallenges ||= []).push({ id: uid(), t: txt, c: 'incomodidad', a: 'disciplina' });
      save(); toast('Añadido a tu lista'); render(); break;
    }
    case 'list-face': {
      if (S.mentor?.facing) { toast('Termina antes el paso que tienes en marcha', true); break; }
      ui.face = 'avoid'; render();
      document.getElementById('face-what').value = (S.customChallenges || []).find(x => x.id === id)?.t || '';
      window.scrollTo(0, 0); toast('Di cuánto te cuesta y a por ello'); break;
    }
    case 'del-challenge': S.customChallenges = (S.customChallenges || []).filter(x => x.id !== id); save(); render(); break;
    case 'save-reflection': saveReflection(document.getElementById('reflection').value); break;
    case 'new-boss': newBossModal(); break;
    case 'create-boss':
      if (createBoss(document.getElementById('nb-belief').value, document.getElementById('nb-truth').value, document.getElementById('nb-name').value)) {
        save(); closeModal(); render();
        const b = S.bosses.at(-1);
        systemModal('NUEVO JEFE', `${bossArt(b)}<div class="big">${esc(b.name)}</div><p>«${esc(b.belief)}»</p><p class="muted small">Cada prueba que la contradiga le quita vida.</p>`, 'danger');
      }
      else toast('Escribe la creencia', true);
      break;
    case 'open-boss': openBoss(id); break;
    case 'boss-art': { const b = S.bosses.find(x => x.id === id); nextArt(b); save(); render(); openBoss(id); break; }
    case 'scene-skip': skipScene(); break;
    case 'hit-boss': { const txt = document.getElementById('boss-ev').value; if (!txt.trim()) { toast('Describe tu acción', true); break; } hitBoss(id, txt); if (S.bosses.find(b => b.id === id && !b.defeatedAt)) openBoss(id); break; }
    case 'delete-boss': closeModal(); confirmModal('Eliminar jefe', 'Se borrará el jefe y su historial.', () => { S.bosses = S.bosses.filter(b => b.id !== id); save(); render(); }, 'Eliminar'); break;
    case 'new-habit': habitModal(null, el.dataset.goal || ''); break;
    case 'goal-new': goalModal(null); break;
    case 'evolution': evolutionModal(); break;
    case 'goal-edit': goalModal(id); break;
    case 'goal-save': saveGoal(id || null); break;
    case 'goal-del': confirmModal('Eliminar propósito', 'Se borra el propósito y sus subpropósitos. Las misiones enlazadas se quedan, pero sin enlace.', () => deleteGoal(id), 'Eliminar'); break;
    case 'goal-year': ui.gyear = +el.dataset.y; render(); break;
    case 'goal-open': ui.gopen = ui.gopen === id ? null : id; render(); break;
    case 'goal-main': setMainGoal(id); break;
    case 'goal-done': toggleGoalDone(id); break;
    case 'step-add': addStep(id); break;
    case 'step-toggle': toggleStep(id, el.dataset.s); break;
    case 'step-del': delStep(id, el.dataset.s); break;
    case 'goal-link': linkHabit(id); break;
    case 'edit-habit': habitModal(id); break;
    case 'save-habit': saveHabit(id || null); break;
    case 'delete-habit': closeModal(); confirmModal('Eliminar misión', 'Deja de aparecer en tus misiones. Lo que ya hiciste se conserva en tu historial.', () => deleteHabit(id), 'Eliminar'); break;
    case 'save-profile':
      S.profile.name = document.getElementById('p-name').value.trim() || 'Cazador';
      S.profile.goal = document.getElementById('p-goal').value.trim();
      save(); toast('Perfil guardado'); render(); break;
    case 'export': exportData(); break;
    case 'badge-mode': setBadgeMode(el.dataset.m); break;
    case 'wallpaper': wallpaperModal(); break;
    case 'wp-share': shareWallpaper(); break;
    case 'import': document.getElementById('import-file').click(); break;
    case 'reset': confirmModal('Borrar todo', 'Se eliminarán misiones, propósitos, entrenos, libros, diario, retos y copias automáticas. No se puede deshacer. Para volver al día 1 sin perder eso, cancela y usa «Empezar de cero».', () => { [STORE_KEY, AUTO_KEY, BROKEN_KEY].forEach(k => localStorage.removeItem(k)); S = defaultState(); ui.ob = null; render(); }, 'Borrar'); break;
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
  if (e.target.id === 'animmode') { S.settings.anim = e.target.checked; save(); render(); }
  if (e.target.id === 'import-file' && e.target.files[0]) importData(e.target.files[0]);
});

// Al volver a la app (o cambiar de día) se recalcula todo.
let lastDay = today();
function refreshIfNewDay() {
  if (today() !== lastDay) { lastDay = today(); autoSnapshot(); processDays(); render(); }
  else if (closeIsDue() || phaseChanged()) { processDays(); render(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshIfNewDay(); });
setInterval(() => {
  refreshIfNewDay();
  const el = document.getElementById('sp-timer');
  if (el) el.textContent = timeLeft();
  tickFocus();
  tickTools();
}, 1000);

/* ======================= Inicio ======================= */
autoSnapshot();
processDays();
initTrain();
tickFocus();
tickTools();
render();
// El libro propuesto se activa solo la primera vez que se abre esta versión. Quien venía de «Dejar ir» ya iba por el 4 %.
if (S.startDate && !S.mentor?.started?.[DEFAULT_BOOK.id]) startMentorBook(DEFAULT_BOOK.id, S.mentor ? 4 : 0);
updateBadge();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});

// Para pruebas desde la consola
window.__ascenso = { get state() { return S; }, processDays, render, save };

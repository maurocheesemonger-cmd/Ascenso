/* Ascenso · Ritual: cerrar el día de ayer, informe semanal, detalle de cada día, temporadas y copias.
 * Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

/* ======================= Copia automática ======================= */
const AUTO_KEY = 'ascenso.v1.auto';     // copia diaria: { date, raw }
const BROKEN_KEY = 'ascenso.v1.danado'; // datos ilegibles, guardados por si se pueden recuperar
const BACKUP_EVERY = 14, BACKUP_SNOOZE = 3; // días

function readAuto() {
  try { const a = JSON.parse(localStorage.getItem(AUTO_KEY)); return a && a.raw ? a : null; } catch { return null; }
}
/** Guarda una copia del estado tal y como está ahora. Una al día, salvo que se fuerce antes de un cambio grande. */
function autoSnapshot(force) {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw || (!force && readAuto()?.date === today())) return;
    if (!JSON.parse(raw).startDate) return;
    localStorage.setItem(AUTO_KEY, JSON.stringify({ date: today(), ts: Date.now(), raw }));
  } catch (e) { console.warn('No se pudo hacer la copia automática', e); }
}
function restoreAuto() {
  const a = readAuto();
  if (!a) return;
  const data = fromData(JSON.parse(a.raw));
  autoSnapshot(true); // así también se puede deshacer la recuperación
  S = data;
  save(); processDays(); initTrain(); render();
  toast('Copia automática recuperada');
}
function autoLabel(a) {
  return new Date(a.ts).toLocaleString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
const backupAge = () => S.lastBackup ? diffDays(S.lastBackup, today()) : null;
function backupPanel() {
  const age = backupAge(), a = readAuto();
  const last = age === null ? 'Todavía no has guardado ninguna.' : age === 0 ? 'Última copia: hoy.' : `Última copia: hace ${age} ${age === 1 ? 'día' : 'días'}.`;
  return `<div class="panel"><p class="sys-title">Copia de seguridad</p>
    <p class="muted" style="margin-top:0">Tus datos solo están en este iPhone. Exporta una copia y guárdala en Archivos o iCloud. ${last}</p>
    <div class="row"><button class="btn grow" data-act="export">Exportar</button><button class="btn ghost grow" data-act="import">Importar</button></div>
    ${a ? `<button class="btn ghost block sm" style="margin-top:10px" data-rt="auto-restore">↺ Volver a la copia automática</button>
    <p class="muted small" style="margin-bottom:0">Copia automática del ${autoLabel(a)}. Sirve para deshacer un error, pero no si borras la app.</p>` : ''}
    <input type="file" id="import-file" accept="application/json,.json" class="hidden"></div>`;
}

/* ======================= Cerrar ayer ======================= */
const CLOSE_HOUR = 12; // hasta esta hora se puede marcar lo que se olvidó ayer
/** Lo que quedó sin marcar ayer, si todavía se puede marcar. null si ayer ya está cerrado. */
function yesterdayPending() {
  const y = addDays(today(), -1);
  if (!S.startDate || y < S.startDate || (S.lastProcessed && S.lastProcessed >= y)) return null;
  if (new Date().getHours() >= CLOSE_HOUR) return null;
  const L = S.log[y] || { done: {} };
  if (L.closed || inTruce(y)) return null;
  const sunday = parseDate(y).getDay() === 0;
  const habits = activeHabits(y).filter(h => !L.done?.[h.id] && !L.skipped?.[h.id] && (!h.perWeek || (sunday && weekCount(h, y) < h.perWeek)));
  const penalty = L.penalty && !L.penalty.done ? L.penalty : null;
  const surprise = Object.values(S.surprises).find(s => s.date === y && s.text && !s.done && !s.resolved) || null;
  return habits.length || penalty || surprise ? { y, habits, penalty, surprise } : null;
}
function yesterdayPanel() {
  const p = yesterdayPending();
  if (!p) return '';
  const row = (act, id, name, xp) => `<button class="yd-row" data-rt="${act}" data-id="${id}"><span class="check">✓</span><span class="grow">${esc(name)}</span><span class="xp-chip">+${xp}</span></button>`;
  const rows = [
    ...p.habits.map(h => row('yd-habit', h.id, h.name, DIFFS[h.diff].xp)
      + (h.min ? `<button class="min-row" data-dd="yd-min" data-id="${h.id}"><span class="grow">Mínimo: ${esc(h.min)}</span><span>+${habitGain(h, true).xp}</span></button>` : '')),
    p.surprise ? row('yd-surprise', '', `⚡ ${p.surprise.text}`, p.surprise.xp ?? XP.surprise) : '',
    p.penalty ? row('yd-penalty', '', `Castigo: ${p.penalty.text}`, XP.penaltyDone) : '',
  ].join('');
  return `<div class="panel yd"><p class="sys-title">¿Olvidaste algo ayer?</p>
    <p class="muted" style="margin-top:0">Marca lo que sí hiciste. Ayer se cierra a las ${CLOSE_HOUR}:00${S.settings.hardMode ? ' y lo que falte contará para el Modo Duro' : ''}.</p>
    ${rows}
    <button class="btn ghost block sm" style="margin-top:10px" data-rt="yd-close">Lo demás no lo hice · cerrar ayer</button></div>`;
}
function closeYesterday() {
  const y = addDays(today(), -1);
  dayLog(y).closed = true;
  processDays(); render();
}
/** Tras marcar algo de ayer: si ya no queda nada, el día se cierra solo. */
function afterYesterdayMark() {
  if (!yesterdayPending()) processDays(); else save();
  render();
}
/** Hay días sin cerrar y ya no se puede marcar nada en ellos (por ejemplo, han dado las 12:00). */
const closeIsDue = () => !!S.startDate && S.lastProcessed < addDays(today(), -1) && !yesterdayPending() && !awayPending();

/* ======================= Informe semanal ======================= */
const WEEKDAY_NAMES = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
const weekDays = ws => Array.from({ length: 7 }, (_, i) => addDays(ws, i)).filter(d => d >= S.startDate && d < today() && d <= (S.lastProcessed || ''));
const pct100 = x => Math.round(x * 100);

function weekReport(ws) {
  const days = weekDays(ws);
  if (days.length < 3) return null;
  const all = completionIn(days);
  if (!all.req) return null;
  const prevDays = weekDays(addDays(ws, -7));
  const prev = prevDays.length >= 3 ? completionIn(prevDays) : null;
  const rows = S.habits.filter(h => !h.archivedAt || h.archivedAt > days[0]).map(h => ({ h, r: habitPctIn(h, days), p: prevDays.length >= 3 ? habitPctIn(h, prevDays) : null }))
    .filter(x => x.r).sort((a, b) => b.r.pct - a.r.pct);
  const logs = days.map(d => S.log[d] || {});
  const minutes = logs.reduce((n, L) => n + TIME_SOURCES.reduce((a, s) => a + (L[s.k] || 0), 0), 0);
  const end = addDays(ws, 6);
  return {
    ws, end, days, all, prev, rows, minutes,
    bars: days.map(d => ({ d, ...completionIn([d]) })),
    perfect: logs.filter(L => L.summary?.total && L.summary.done === L.summary.total).length,
    trainings: (S.train?.logs || []).filter(l => l.date >= days[0] && l.date <= end).length,
    reflections: logs.filter(L => L.reflection).length,
  };
}
/** Día de la semana en el que más se falla, mirando las últimas 4 semanas. */
function weakWeekday(end) {
  const by = {}; const span = [];
  for (let i = 0; i < 28; i++) {
    const d = addDays(end, -i);
    if (d < S.startDate) break;
    span.push(d); (by[parseDate(d).getDay()] ||= []).push(d);
  }
  if (span.length < 14) return null;
  const daily = ds => { let r = 0, n = 0; for (const d of ds) { const hs = requiredHabits(d); r += hs.length; n += hs.filter(h => S.log[d]?.done?.[h.id]).length; } return r ? n / r : null; };
  const avg = daily(span);
  const worst = Object.entries(by).map(([wd, ds]) => ({ wd: +wd, pct: daily(ds) })).filter(x => x.pct !== null).sort((a, b) => a.pct - b.pct)[0];
  return worst && avg - worst.pct >= .15 ? { ...worst, avg } : null;
}
/** Uno o dos consejos concretos sacados de los datos de la semana. */
function weekAdvice(R) {
  const out = [];
  const live = R.rows.filter(x => !x.h.archivedAt);
  const weak = live[live.length - 1];
  if (weak && weak.r.pct < .5 && !weak.h.perWeek && weak.r.need >= 4) {
    const n = Math.min(5, Math.max(2, weak.r.got + 1));
    const twice = weak.p && weak.p.pct < .5;
    out.push({ text: `<b>${esc(weak.h.name)}</b> ${twice ? 'lleva dos semanas por debajo de la mitad' : `se ha quedado en ${weak.r.got} de ${weak.r.need}`}. Bájala a <b>${n} veces por semana</b> y cúmplela siempre, en vez de fallar a diario.`, habit: weak.h.id });
  }
  const wd = weakWeekday(R.days[R.days.length - 1]);
  if (wd) out.push({ text: `Los <b>${WEEKDAY_NAMES[wd.wd]}</b> son tu punto débil: ${pct100(wd.pct)}% frente a tu ${pct100(wd.avg)}% de media. Prepara ese día la noche anterior.` });
  if (!out.length && R.all.pct >= .9) {
    const easy = live.find(x => x.r.pct === 1 && x.h.diff < 3);
    out.push(easy ? { text: `Semana muy fuerte. <b>${esc(easy.h.name)}</b> ya te sale sola: súbele el objetivo o la dificultad.`, habit: easy.h.id } : { text: 'Semana muy fuerte. No toques nada: repítela.' });
  }
  if (!out.length) out.push({ text: weak && weak.r.pct < 1 ? `Vas bien. Esta semana pon el foco solo en <b>${esc(weak.h.name)}</b> (${weak.r.got} de ${weak.r.need}).` : 'Vas bien. Mantén el ritmo.' });
  return out.slice(0, 2);
}
const lastReportWeek = () => addDays(weekStart(today()), -7);
const reportWaiting = () => { const ws = lastReportWeek(); return S.reportSeen !== ws && S.lastProcessed >= addDays(ws, 6) && !!weekReport(ws); };
const weekLabel = ws => { const f = s => parseDate(s).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); return `${f(ws)} – ${f(addDays(ws, 6))}`; };

function openReport(ws = lastReportWeek()) {
  const R = weekReport(ws);
  if (!R) { toast('Todavía no hay una semana completa'); return; }
  if (ws === lastReportWeek() && S.reportSeen !== ws) { S.reportSeen = ws; save(); render(); }
  const delta = R.prev ? pct100(R.all.pct) - pct100(R.prev.pct) : null;
  const older = addDays(ws, -7), newer = addDays(ws, 7);
  const bars = R.bars.map(b => `<div class="rp-bar"><i style="height:calc((100% - 18px) * ${b.req ? Math.max(.04, b.pct) : 0})" class="${b.req && b.pct === 1 ? 'full' : ''}"></i><small>${WEEKDAYS[parseDate(b.d).getDay()]}</small></div>`).join('');
  const rows = R.rows.map(({ h, r }) => `<div class="rp-row"><span class="grow">${esc(h.name)}</span><span class="muted small">${(n => n ? `${n} en mínimo · ` : '')(R.days.filter(d => isMin(h, d)).length)}${r.got}/${r.need}</span><b style="color:${r.pct >= .8 ? 'var(--moss)' : r.pct >= .5 ? 'var(--amber)' : 'var(--bad)'}">${pct100(r.pct)}%</b></div>`).join('');
  const time = R.minutes >= 60 ? `${Math.floor(R.minutes / 60)}h ${Math.round(R.minutes % 60)}m` : `${Math.round(R.minutes)}m`;
  const advice = weekAdvice(R).map(a => `<div class="rp-tip"><span>▸</span><div class="grow">${a.text}${a.habit ? `<br><button class="btn sm" style="margin-top:8px" data-rt="rp-edit" data-id="${a.habit}">Ajustar misión</button>` : ''}</div></div>`).join('');
  openModal(`<div class="panel"><div class="row between"><p class="sys-title">Informe semanal</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <div class="row between rp-nav"><button class="btn sm ghost" data-rt="report" data-w="${older}" aria-label="Semana anterior" ${weekReport(older) ? '' : 'disabled'}>‹</button><span class="muted">${weekLabel(ws)}</span><button class="btn sm ghost" data-rt="report" data-w="${newer}" aria-label="Semana siguiente" ${newer <= lastReportWeek() && weekReport(newer) ? '' : 'disabled'}>›</button></div>
    <div class="row rp-head"><div class="huge">${pct100(R.all.pct)}%</div><div class="grow"><b>${R.all.done} de ${R.all.req} misiones</b><br><span class="small" style="color:${delta > 0 ? 'var(--moss)' : delta < 0 ? 'var(--bad)' : 'var(--muted)'}">${delta === null ? 'Tu primera semana con informe' : delta === 0 ? 'Igual que la semana anterior' : `${delta > 0 ? '↑ +' : '↓ −'}${Math.abs(delta)} puntos frente a la anterior`}</span></div></div>
    <div class="rp-chart">${bars}</div>
    <div class="rp-facts"><div><b>${R.perfect}</b><span>días perfectos</span></div><div><b>${R.trainings}</b><span>entrenos</span></div><div><b>${time}</b><span>en el Kit</span></div><div><b>${R.reflections}</b><span>reflexiones</span></div></div>
    <label class="f">Para esta semana</label>${advice}
    <label class="f">Misión a misión</label>${rows}
    <button class="btn block" data-act="close-modal" style="margin-top:14px">Cerrar</button></div>`);
}
function reportPanel() {
  const ws = lastReportWeek(), R = weekReport(ws);
  if (!R) return '';
  return `<button class="goal-banner" data-rt="report"><span>▤</span><span class="grow"><small>Informe semanal</small><b>${weekLabel(ws)}</b></span><span class="gb-pct">${pct100(R.all.pct)}%</span></button>`;
}
/** Un único aviso a la vez en Misiones: estación nueva, fin de programa, informe nuevo o copia pendiente. */
function noticeBanner() {
  const arc = arcNotice();
  if (arc) return arc;
  if (programDay() > PROGRAM_DAYS && !S.settings.seasonNoticeOff) return `<div class="notice"><button class="goal-banner" data-rt="season"><span>▲</span><span class="grow"><small>66 días completados</small><b>Empezar otra temporada</b></span><span>›</span></button><button class="notice-x" data-rt="season-off" aria-label="Ocultar aviso">✕</button></div>`;
  if (reportWaiting()) return `<button class="goal-banner" data-rt="report"><span>▤</span><span class="grow"><small>Nuevo</small><b>Tu informe de la semana</b></span><span>›</span></button>`;
  const age = backupAge(), snoozed = S.settings.backupSnooze && S.settings.backupSnooze > today();
  if (programDay() >= 7 && !snoozed && (age === null || age >= BACKUP_EVERY)) return `<div class="notice"><button class="goal-banner" data-act="export"><span>⛨</span><span class="grow"><small>${age === null ? 'Sin copia de seguridad' : `Última copia: hace ${age} días`}</small><b>Guardar copia ahora</b></span><span>›</span></button><button class="notice-x" data-rt="backup-later" aria-label="Recordar más tarde">✕</button></div>`;
  return '';
}

/* ======================= Detalle de un día ======================= */
function openDay(d) {
  if (d < S.startDate || d > today()) return;
  const L = S.log[d] || { done: {} };
  const hs = activeHabits(d).filter(h => !h.perWeek || L.done?.[h.id]);
  const rows = hs.map(h => { const ok = L.done?.[h.id], sk = L.skipped?.[h.id] || (!ok && inTruce(d));
    return `<div class="rp-row"><span style="color:${ok ? 'var(--good)' : sk || d === today() ? 'var(--muted)' : 'var(--bad)'}">${ok ? '✓' : sk || d === today() ? '–' : '✗'}</span><span class="grow">${esc(h.name)}</span><span class="muted small">${sk ? (inTruce(d) ? '' : 'omitida') : isMin(h, d) ? 'mínimo' : h.target && L.prog?.[h.id] ? `${L.prog[h.id]} ${esc(h.unit)}` : ''}</span></div>`; }).join('') || '<p class="muted">Ese día no había misiones.</p>';
  const sp = Object.values(S.surprises).find(s => s.date === d && s.text);
  const extra = [
    sp ? `<div class="rp-row"><span>⚡</span><span class="grow">${esc(sp.text)}</span><span class="muted small">${sp.done ? 'hecha' : sp.resolved ? 'fallida' : 'pendiente'}</span></div>` : '',
    ...pathsOfDay(d, sp?.path).map(x => `<div class="rp-row"><span>▲</span><span class="grow">${esc(x)}</span></div>`),
    L.penalty ? `<div class="rp-row"><span>⛓</span><span class="grow">${esc(L.penalty.text)}</span><span class="muted small">${L.penalty.done ? 'cumplido' : 'sin cumplir'}</span></div>` : '',
    ...(S.train?.logs || []).filter(l => l.date === d).map(l => `<div class="rp-row"><span>⚔</span><span class="grow">${l.session === FREE_ID ? esc(l.name) : `Entreno ${esc(l.session)}`}</span><span class="muted small">${l.minutes} min</span></div>`),
    ...TIME_SOURCES.filter(s => s.k !== 'workoutMin' && L[s.k]).map(s => `<div class="rp-row"><span>◷</span><span class="grow">${s.name}</span><span class="muted small">${Math.round(L[s.k])} min</span></div>`),
  ].join('');
  const texts = [
    L.reflection ? `<label class="f">Reflexión</label><div class="jtext">${esc(L.reflection)}</div>` : '',
    ...(S.journal || []).filter(j => j.date === d).map(j => `<label class="f">Diario ${j.mood ? MOODS[j.mood - 1] : ''}</label>${j.q ? `<div class="jq">${esc(j.q)}</div>` : ''}<div class="jtext">${esc(j.text)}</div>`),
  ].join('');
  openModal(`<div class="panel"><div class="row between"><p class="sys-title">${inTruce(d) ? 'Tregua' : `Día ${programDayOf(d)}`}</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <div class="row between rp-nav"><button class="btn sm ghost" data-rt="day" data-d="${addDays(d, -1)}" aria-label="Día anterior" ${d <= S.startDate ? 'disabled' : ''}>‹</button><b>${fmtDate(d)}</b><button class="btn sm ghost" data-rt="day" data-d="${addDays(d, 1)}" aria-label="Día siguiente" ${d >= today() ? 'disabled' : ''}>›</button></div>
    ${rows}${extra}${texts}</div>`);
}
function reflectionsPanel() {
  const ds = Object.keys(S.log).filter(d => S.log[d].reflection).sort().reverse();
  if (!ds.length) return '';
  const n = ui.allRefl ? ds.length : 3;
  return `<div class="panel purple"><div class="row between"><p class="sys-title">Tus reflexiones</p><span class="muted small">${ds.length}</span></div>
    ${ds.slice(0, n).map(d => `<button class="refl" data-rt="day" data-d="${d}"><small>${fmtDate(d)}</small>${esc(S.log[d].reflection)}</button>`).join('')}
    ${ds.length > 3 ? `<button class="btn ghost block sm" data-rt="all-refl">${ui.allRefl ? 'Ver menos' : `Ver las ${ds.length}`}</button>` : ''}</div>`;
}

/* ======================= Temporadas ======================= */
function seasonModal() {
  openModal(`<div class="panel gold"><div class="row between"><p class="sys-title">Empezar temporada</p><button class="btn sm ghost" data-act="close-modal" aria-label="Cerrar">✕</button></div>
    <p style="margin-top:0">Vuelves al <b>día 1 de ${PROGRAM_DAYS}</b> con todo ya preparado.</p>
    ${startPlanned() && today() < START_PLAN ? `<p class="gold" style="margin:0">Tu día 1 está previsto para el ${planDay()}. Si empiezas ahora, el día 1 será hoy.</p>` : ''}
    <label class="f">Se queda como está</label>
    <p class="muted" style="margin:0">Misiones, propósitos, rutinas, premios, plan, marcas e historial de entreno, senderos, libros, diario, retos propios y ajustes.</p>
    <label class="f">Empieza de cero</label>
    <p class="muted" style="margin:0">Nivel y XP, rango y retrato, atributos, rachas, emblemas, monedas y el mapa de ${PROGRAM_DAYS} días.</p>
    <label class="f">Tú eliges</label>
    <div class="row between season-opt"><label class="grow" for="ss-boss"><b>Jefes con la vida completa</b><br><span class="muted small">Los derrotados vuelven. Sus golpes quedan en el historial.</span></label><label class="switch"><input type="checkbox" id="ss-boss" checked><span></span></label></div>
    <div class="row between season-opt"><label class="grow" for="ss-train"><b>Entreno desde la S1</b><br><span class="muted small">Tus cargas y marcas no cambian.</span></label><label class="switch"><input type="checkbox" id="ss-train" checked><span></span></label></div>
    <p class="small">Lo que has hecho hasta hoy no se borra: queda archivado en Progreso › Temporadas.</p>
    <div class="row" style="margin-top:14px"><button class="btn ghost grow" data-act="close-modal">Ahora no</button><button class="btn grow" data-rt="season-go">Empezar hoy</button></div></div>`);
}
function startSeason() {
  const freshBosses = document.getElementById('ss-boss')?.checked, freshTrain = document.getElementById('ss-train')?.checked;
  save(); autoSnapshot(true);
  const planned = startPlanned() && today() >= START_PLAN; // el arranque previsto, no una temporada más
  const t = today(), base = defaultState();
  (S.seasons ||= []).push({
    n: S.seasons.length + 1, start: S.startDate, end: t, days: programDay(), xp: S.xp, lvl: levelInfo(S.xp).lvl, bestStreak: S.bestStreak,
    attrs: S.attrs, stats: S.stats, log: S.log, surprises: S.surprises, achievements: S.achievements, events: S.events, truces: S.truces, coins: S.loot.coins,
    habits: S.habits.map(h => ({ ...h })),
  });
  for (const k of ['xp', 'attrs', 'streak', 'bestStreak', 'log', 'surprises', 'events', 'stats', 'achievements', 'focus', 'truces', 'awayNo', 'rescue', 'rescuedAt', 'routineRun', 'impulse']) S[k] = base[k];
  S.medit = null;
  S.loot.coins = 0;
  if (freshBosses) resetBosses();
  if (freshTrain) resetTrainOrder();
  S.habits = S.habits.filter(h => !h.archivedAt).map(h => ({ ...h, createdAt: t }));
  S.startDate = t;
  S.lastProcessed = addDays(t, -1);
  S.milestonesSeen = [1];
  S.reportSeen = null;
  delete S.settings.seasonNoticeOff;
  delete S.settings.planOff;
  delete S.settings.prep;
  addEvent(`Empieza la temporada ${S.seasons.length + 1}`, 'up');
  processDays();
  closeModal();
  ui.tab = 'missions'; render(); window.scrollTo(0, 0);
  systemModal(planned ? 'EL DESPERTAR' : `TEMPORADA ${S.seasons.length + 1}`, `<div class="big">Día 1 / ${PROGRAM_DAYS}</div><p>El Sistema se ha reiniciado, ${esc(S.profile.name)}.</p><p class="muted">Tus misiones ya están listas.</p>`, 'gold');
}
function seasonsPanel() {
  if (!S.seasons?.length) return '';
  return `<div class="panel gold"><p class="sys-title">Temporadas</p>${[...S.seasons].reverse().map(s => `<div class="rp-row"><span class="grow"><b>Temporada ${s.n}</b><br><span class="muted small">${fmtDate(s.start)} – ${fmtDate(s.end)} · ${s.days} días</span></span><span class="muted small" style="text-align:right">Nivel ${s.lvl} · ${esc(rankFor(s.lvl).title)}<br>Racha ${s.bestStreak} · ${s.stats.habitsDone} misiones</span></div>`).join('')}</div>`;
}
function seasonPanel() {
  return `<div class="panel gold"><p class="sys-title">Empezar temporada</p>
    <p class="muted" style="margin-top:0">Vuelve al día 1 con el nivel a cero y conserva misiones, propósitos, entreno, libros y diario. Lo anterior queda archivado.</p>
    ${startPlanned() && today() < START_PLAN ? `<button class="btn block" data-st="prep">▲ Preparar el ${planDay()}</button><button class="btn ghost block sm" style="margin-top:10px" data-rt="season">Empezar hoy</button>` : '<button class="btn block" data-rt="season">▲ Empezar de cero</button>'}</div>`;
}

/* ======================= Borradores ======================= */
// Al repintar la pantalla, lo que se estaba escribiendo en estos campos se conserva.
const DRAFT_IDS = ['reflection', 'j-text', 'p-name', 'p-goal', 'b-title', 'b-author', 'b-total', 'face-what', 'imp-what', 'dl-text'];
function takeDrafts() {
  const out = [];
  for (const id of DRAFT_IDS) {
    const el = document.getElementById(id);
    if (!el || (el.value === el.defaultValue && document.activeElement !== el)) continue;
    out.push({ id, value: el.value, focus: document.activeElement === el, from: el.selectionStart, to: el.selectionEnd });
  }
  return out;
}
function putDrafts(drafts) {
  for (const d of drafts) {
    const el = document.getElementById(d.id);
    if (!el) continue;
    el.value = d.value;
    if (d.focus) { el.focus({ preventScroll: true }); if (d.from !== null) el.setSelectionRange(d.from, d.to); }
  }
}

/* ======================= Eventos ======================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-rt]');
  if (!el || el.disabled) return;
  const id = el.dataset.id;
  switch (el.dataset.rt) {
    case 'yd-habit': { const p = yesterdayPending(); if (!p) { processDays(); render(); break; } toggleHabit(id, p.y); fillCave(id, p.y); afterYesterdayMark(); break; }
    case 'yd-surprise': { const p = yesterdayPending(); if (dayDef(p?.surprise?.path)?.allday) { openDayPath(p.surprise.path, p.y); break; } if (p?.surprise) completeSurprise(p.surprise); afterYesterdayMark(); break; }
    case 'yd-penalty': { const p = yesterdayPending(); if (p?.penalty) completePenalty(p.y); afterYesterdayMark(); break; }
    case 'yd-close': closeYesterday(); break;
    case 'report': openReport(el.dataset.w); break;
    case 'rp-edit': habitModal(id); break;
    case 'day': openDay(el.dataset.d); break;
    case 'all-refl': ui.allRefl = !ui.allRefl; render(); break;
    case 'season': seasonModal(); break;
    case 'season-go': startSeason(); break;
    case 'season-off': S.settings.seasonNoticeOff = true; save(); render(); break;
    case 'backup-later': S.settings.backupSnooze = addDays(today(), BACKUP_SNOOZE); save(); render(); break;
    case 'auto-restore': confirmModal('Volver a la copia automática', `Tus datos volverán a como estaban el ${autoLabel(readAuto())}. Lo que tienes ahora pasará a ser la copia automática, por si quieres deshacerlo.`, restoreAuto, 'Volver'); break;
  }
});

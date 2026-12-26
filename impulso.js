/* Ascenso · Impulso (aguantar una tentación) y Botín (monedas para premios reales).
 * Se carga antes que app.js y usa sus funciones cuando ya están disponibles.
 */
'use strict';

/* ======================= Impulso ======================= */
// S.impulse = el que está en marcha { what, startAt, endAt, bossId }. S.impulses = historial.
const IMP_XP = 10, IMP_COINS = 2, IMP_DMG = 10, IMP_PER_DAY = 3;
const IMP_WHAT = ['Mirar el móvil', 'Picotear', 'Dulce', 'Saltarme el plan', 'Comprar algo', 'Dejarlo a medias'];
const IMP_LINES = [
  'No tienes que ganar para siempre. Solo este rato.',
  'Nota dónde lo sientes: boca, manos, pecho. Solo míralo.',
  'Sube, llega arriba y baja. Quédate a verlo bajar.',
  'Suelta el aire despacio, más largo que al cogerlo.',
  'Bebe un vaso de agua o cambia de habitación.',
  '¿Cómo te sentirás dentro de una hora si aguantas?',
];
const impBosses = () => S.bosses.filter(b => !b.defeatedAt && !b.kind && !bossPaused(b));
const impLine = m => IMP_LINES[Math.floor((Date.now() - m.startAt) / 20000) % IMP_LINES.length];
function impulseSection() {
  const m = S.impulse;
  if (m) {
    const left = m.endAt - Date.now(), b = S.bosses.find(x => x.id === m.bossId && !x.defeatedAt);
    return `<div class="panel" style="border-left:6px solid var(--violet)"><p class="sys-title">${left > 0 ? 'Aguanta la ola' : 'Tiempo cumplido'}</p>
      <div class="run-name">${esc(m.what)}</div>
      <div class="wave ${left > 0 ? '' : 'calm'}" aria-hidden="true"><i></i><i></i></div>
      ${left > 0 ? `<div class="imp-time" id="imp-time">${mmss(left)}</div><p class="imp-line" id="imp-line">${impLine(m)}</p>` : '<p class="imp-line">¿Ha bajado? Decide ahora, con la cabeza más fría.</p>'}
      <button class="btn block" data-im="held">✓ He aguantado${b ? ` · −${IMP_DMG} HP a ${esc(b.name)}` : ''}</button>
      <div class="row" style="margin-top:8px">${left > 0 ? '' : '<button class="btn ghost sm grow" data-im="more">Otros 3 min</button>'}<button class="btn ghost sm grow" data-im="fell">Esta vez he caído</button></div></div>`;
  }
  const what = ui.impWhat ?? IMP_WHAT[0], min = ui.impMin || 5, bosses = impBosses();
  const all = S.impulses, held = all.filter(x => x.held).length, bands = {};
  for (const x of all) bands[slotAt(new Date(x.ts).getHours())] = (bands[slotAt(new Date(x.ts).getHours())] || 0) + 1;
  const top = Object.entries(bands).sort((a, b) => b[1] - a[1])[0];
  const left = Math.max(0, IMP_PER_DAY - (S.log[today()]?.impXP || 0));
  return `<div class="panel" style="border-left:6px solid var(--violet)"><p class="sys-title">Impulso</p>
      <p class="muted" style="margin-top:0">Algo te tira y no quieres caer. No decidas ahora: aguanta unos minutos y decide después.</p>
      <label class="f">¿Qué te tira?</label><div class="chips">${IMP_WHAT.map(w => `<button class="chip ${what === w ? 'on' : ''}" data-im="what" data-v="${w}">${w}</button>`).join('')}</div>
      <input class="input" id="imp-what" style="margin-top:8px" maxlength="60" aria-label="Otra cosa" placeholder="Otra cosa…">
      <label class="f">¿Cuánto aguantas?</label><div class="chips">${[3, 5, 10].map(n => `<button class="chip ${min === n ? 'on' : ''}" data-im="min" data-v="${n}">${n} min</button>`).join('')}</div>
      ${bosses.length ? `<label class="f" for="imp-boss">Golpea a</label><select class="input" id="imp-boss">${bosses.map(b => `<option value="${b.id}" ${ui.impBoss === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>` : ''}
      <button class="btn block" style="margin-top:14px" data-im="go">◉ Aguantar</button>
      <p class="muted small" style="margin-bottom:0">${left ? `+${IMP_XP} XP · ⛁ +${IMP_COINS} si aguantas (te quedan ${left} con premio hoy)` : 'Premio de hoy ya ganado, pero sigue sirviendo'}. Caer no resta nada.</p></div>
    ${all.length ? `<div class="panel"><div class="row between"><p class="sys-title">Tus impulsos</p><span class="muted small">${held} de ${all.length} aguantados</span></div>
      ${all.length >= 5 ? `<p style="margin-top:0">Te llegan sobre todo por la <b>${SLOTS[top[0]].name.toLowerCase()}</b> (${top[1]} de ${all.length}).</p>` : ''}
      ${all.slice(0, 8).map(x => `<div class="log-item"><span style="color:${x.held ? 'var(--good)' : 'var(--muted)'}">${x.held ? '✓' : '–'}</span> ${esc(x.what)} <span class="muted">· ${fmtDate(x.date)}, ${new Date(x.ts).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}</span></div>`).join('')}</div>` : ''}`;
}
function endImpulse(held) {
  const m = S.impulse, L = dayLog(today());
  S.impulse = null;
  S.impulses = [{ id: uid(), date: today(), ts: m.startAt, what: m.what, min: Math.round((Date.now() - m.startAt) / 60000), held }, ...S.impulses].slice(0, 300);
  if (!held) { save(); render(); toast('Apuntado. No pierdes nada: ya sabes cuándo te pasa'); return; }
  S.stats.impulses++;
  let gain = '';
  if ((L.impXP || 0) < IMP_PER_DAY) { L.impXP = (L.impXP || 0) + 1; gainXP(IMP_XP, 'disciplina', 1, true); addCoins(IMP_COINS); gain = `<p class="xp-chip">+${IMP_XP} XP · Disciplina +1 · ⛁ +${IMP_COINS}</p>`; }
  addEvent(`Impulso aguantado: ${m.what}`, 'up');
  const b = S.bosses.find(x => x.id === m.bossId && !x.defeatedAt);
  systemModal('IMPULSO AGUANTADO', `<div class="big">${esc(m.what)}</div>${b ? `<p>−${IMP_DMG} HP a <b>${esc(b.name)}</b></p>` : ''}${gain}<p class="muted small">Has mandado tú.</p>`);
  if (b) damageBoss(b, IMP_DMG, `Aguantaste: ${m.what}`);
  save(); render();
}
function tickImpulse() {
  const m = S.impulse;
  if (!m || m.beeped) return;
  if (m.endAt <= Date.now()) { m.beeped = true; save(); beep(1); if (ui.tab === 'focus' && ui.tool === 'impulse') render(); return; }
  const el = document.getElementById('imp-time');
  if (!el) return;
  el.textContent = mmss(m.endAt - Date.now());
  const p = document.getElementById('imp-line'), line = impLine(m);
  if (p.textContent !== line) p.textContent = line;
}

/* ======================= Botín ======================= */
// S.loot = { coins, rewards: [{ id, name, cost }], log: [{ id, date, name, cost }] }
// Monedas: 1, 2 o 3 por misión según dificultad (1 si es la mínima), 10 por sorpresa, 30 por jefe, 2 por rutina o impulso.
const SURPRISE_COINS = 10, BOSS_COINS = 30;
const LOOT_IDEAS = [['Capítulo de una serie', 15], ['Mi comida favorita', 40], ['Tarde libre sin culpa', 80], ['Cena fuera', 150], ['Un capricho', 300]];
function addCoins(n, t = today()) {
  S.loot.coins += n;
  const L = dayLog(t); L.coins = (L.coins || 0) + n;
}
/** Media de monedas al día en la última semana, para decir cuánto falta. */
function coinRate() {
  let sum = 0, days = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(today(), -i); if (d < S.startDate) break; if (inTruce(d) || (i === 0 && !S.log[d]?.coins)) continue; sum += S.log[d]?.coins || 0; days++; }
  return days ? sum / days : 0;
}
function lootSection() {
  const { coins, rewards, log } = S.loot, rate = coinRate();
  const list = [...rewards].sort((a, b) => a.cost - b.cost).map(r => {
    const miss = r.cost - coins, days = rate > 0 ? Math.ceil(miss / rate) : 0;
    return `<div class="reward ${miss <= 0 ? 'ready' : ''}"><div class="row between"><div class="grow"><div class="m-name">${esc(r.name)}</div><div class="m-meta">${miss <= 0 ? 'Te lo has ganado' : `Te faltan ${miss}${days ? ` · a tu ritmo, ${days === 1 ? 'un día' : `unos ${days} días`}` : ''}`}</div></div><b class="cost">⛁ ${r.cost}</b></div>
      <div class="mini-bar"><i style="width:${Math.max(0, Math.min(100, coins / r.cost * 100))}%"></i></div>
      <div class="row between" style="margin-top:8px"><button class="btn sm ghost" data-im="r-edit" data-id="${r.id}">Editar</button><button class="btn sm" data-im="r-buy" data-id="${r.id}" ${miss > 0 ? 'disabled' : ''}>Canjear</button></div></div>`; }).join('');
  const ideas = LOOT_IDEAS.filter(([n]) => !rewards.some(r => r.name === n));
  return `<div class="panel gold"><div class="row between"><p class="sys-title">Botín</p></div>
      <div class="coins"><span>⛁</span>${coins}</div>
      <p class="muted" style="margin-top:0">Ganas monedas al cumplir y las cambias por premios de verdad que eliges tú.</p>
      ${list || '<p class="muted small">Pon tu primer premio.</p>'}
      <button class="btn ${list ? 'ghost' : ''} block" style="margin-top:12px" data-im="r-new">＋ Añadir premio</button>
      ${ideas.length ? `<label class="f">Ideas</label><div class="chips">${ideas.map(([n, c]) => `<button class="chip" data-im="r-new" data-n="${n}" data-c="${c}">${n} · ${c}</button>`).join('')}</div>` : ''}</div>
    <div class="panel"><p class="sys-title">Cómo se ganan</p>
      <div class="rp-row"><span class="grow">Misión fácil, normal o difícil</span><b>1 · 2 · 3</b></div><div class="rp-row"><span class="grow">Versión mínima</span><b>1</b></div>
      <div class="rp-row"><span class="grow">Rutina completa o impulso aguantado</span><b>${ROUTINE_COINS}</b></div><div class="rp-row"><span class="grow">Misión sorpresa</span><b>${SURPRISE_COINS}</b></div><div class="rp-row"><span class="grow">Jefe derrotado</span><b>${BOSS_COINS}</b></div></div>
    ${log.length ? `<div class="panel"><p class="sys-title">Canjeado</p>${log.slice(0, 10).map(x => `<div class="log-item">⛁ ${esc(x.name)} <span class="muted">· ${fmtDate(x.date)} · ${x.cost}</span></div>`).join('')}</div>` : ''}`;
}
function rewardModal(id, name = '', cost = '') {
  const r = S.loot.rewards.find(x => x.id === id) || { name, cost };
  openModal(`<div class="panel gold"><p class="sys-title">${id ? 'Editar' : 'Nuevo'} premio</p>
    <label class="f" for="rw-name">Premio</label><input class="input" id="rw-name" maxlength="60" value="${esc(r.name)}" placeholder="Ej: Cena fuera">
    <label class="f" for="rw-cost">Precio en monedas</label><input class="input" id="rw-cost" type="number" inputmode="numeric" min="1" value="${r.cost}" placeholder="Ej: 150">
    <p class="muted small">Un día completo con cinco misiones normales da 10.</p>
    <div class="row" style="margin-top:14px">${id ? `<button class="btn red sm" data-im="r-del" data-id="${id}">Quitar</button>` : ''}<span class="grow"></span><button class="btn ghost" data-act="close-modal">Cancelar</button><button class="btn" data-im="r-save" data-id="${id || ''}">Guardar</button></div></div>`);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-im]');
  if (!el || el.disabled) return;
  const id = el.dataset.id, v = el.dataset.v, m = S.impulse, loot = S.loot;
  const keep = () => { ui.impBoss = document.getElementById('imp-boss')?.value; };
  switch (el.dataset.im) {
    case 'what': keep(); ui.impWhat = v; document.getElementById('imp-what').value = ''; render(); break;
    case 'min': keep(); ui.impMin = +v; render(); break;
    case 'go': {
      keep(); unlockAudio();
      const own = document.getElementById('imp-what').value.trim();
      document.getElementById('imp-what').value = '';
      S.impulse = { what: own || ui.impWhat || IMP_WHAT[0], startAt: Date.now(), endAt: Date.now() + (ui.impMin || 5) * 60000, bossId: ui.impBoss || null };
      save(); render(); window.scrollTo(0, 0); break;
    }
    case 'more': if (m) { m.endAt = Date.now() + 180000; m.beeped = false; save(); render(); } break;
    case 'held': if (m) endImpulse(true); break;
    case 'fell': if (m) endImpulse(false); break;
    case 'r-new': rewardModal(null, el.dataset.n, el.dataset.c); break;
    case 'r-edit': rewardModal(id); break;
    case 'r-save': {
      const name = document.getElementById('rw-name').value.trim(), cost = Math.round(+document.getElementById('rw-cost').value);
      if (!name || !(cost > 0)) { toast('Pon un nombre y un precio', true); break; }
      const r = loot.rewards.find(x => x.id === id);
      if (r) Object.assign(r, { name, cost }); else loot.rewards.push({ id: uid(), name, cost });
      save(); closeModal(); render(); break;
    }
    case 'r-del': loot.rewards = loot.rewards.filter(x => x.id !== id); save(); closeModal(); render(); break;
    case 'r-buy': {
      const r = loot.rewards.find(x => x.id === id);
      if (!r || loot.coins < r.cost) break;
      confirmModal('Canjear premio', `<b>${esc(r.name)}</b> por ⛁ ${r.cost}. Te quedarán ${loot.coins - r.cost}.`, () => {
        loot.coins -= r.cost;
        loot.log = [{ id: uid(), date: today(), name: r.name, cost: r.cost }, ...loot.log].slice(0, 100);
        S.stats.rewards++;
        addEvent(`Premio canjeado: ${r.name}`, 'up');
        systemModal('PREMIO CANJEADO', `<div class="big">${esc(r.name)}</div><p>Te lo has ganado. Disfrútalo sin culpa.</p>`, 'gold');
        save(); render();
      }, 'Canjear');
      break;
    }
  }
});

/* Ascenso · animaciones: golpes a jefes, derrota y subida de nivel o de rango.
 * El estado final de cada escena es el diseño base en CSS y las animaciones solo llegan hasta él:
 * si están apagadas (Sistema › Animaciones, o "Reducir movimiento" en el iPhone) se ve el resultado directamente. */

const animOn = () => S.settings?.anim !== false;

/* ---------- Golpes ---------- */
// Un golpe dado desde otra pantalla (Entreno, Soltar, Diario...) se guarda y se ve al entrar en Jefes.
const pendingHits = {};
function noteHit(b, hpBefore, dmg) {
  if (dmg > 0) pendingHits[b.id] = { dmg: (pendingHits[b.id]?.dmg || 0) + dmg, from: pendingHits[b.id]?.from ?? hpBefore };
}
function takeHit(b) {
  const h = pendingHits[b.id];
  delete pendingHits[b.id];
  return h && !b.defeatedAt ? h : null;
}
const hpBar = (b, hit) => `<div class="bar hp"><i ${hit ? `class="drop" style="width:${b.hp / b.maxHp * 100}%;--from:${hit.from / b.maxHp * 100}%"` : `style="width:${b.hp / b.maxHp * 100}%"`}></i></div>`;

/* ---------- Escenas a pantalla completa ---------- */
function openScene(cls, color, label, html, { rays = true } = {}) {
  modalOpen = true;
  const embers = Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37 + 5) % 100}%;--s:${3 + i % 3 * 2}px;animation-delay:${(.5 + i * .21 % 2.4).toFixed(2)}s;animation-duration:${2.6 + i % 4 * .5}s"></i>`).join('');
  document.getElementById('modal-root').innerHTML = `<div class="cine ${cls}" style="--c:${color}" data-act="scene-skip" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">
    ${rays ? '<div class="cine-rays"></div>' : ''}<div class="cine-ring"></div><div class="cine-embers">${embers}</div><div class="cine-flash"></div>
    <div class="cine-in">${html}<button class="btn block cine-ok" data-act="close-modal">Continuar</button></div></div>`;
  document.querySelector('.cine').focus({ preventScroll: true });
}
const sceneOpen = () => !!document.querySelector('.cine');
/** Tocar en cualquier sitio adelanta la escena hasta el final. */
function skipScene() { document.querySelector('.cine')?.classList.add('skip'); }

/** before y after vienen de levelInfo(). */
function levelScene(before, after) {
  const rank = rankFor(after.lvl), newRank = rank.r !== rankFor(before.lvl).r;
  const form = formIndex(after.lvl), evo = form > formIndex(before.lvl);
  const color = newRank ? 'var(--rk)' : CLASS_HEX[hunterClass().key] || '#e5a54b';
  const title = newRank ? 'Nuevo rango' : evo ? 'Evolución' : 'Subida de nivel';
  const portraits = `${evo ? `<div class="cine-old">${myAvatar(before.lvl)}</div>` : ''}<div class="cine-new">${myAvatar(after.lvl)}</div>${newRank ? `<div class="rank-badge cine-stamp r-${rank.r}">${esc(rank.title)}</div>` : ''}`;
  modalQueue.push(() => openScene(`lvl r-${rank.r} ${evo ? 'evo-scene' : ''} ${newRank ? 'rank-scene' : ''}`, color, `${title}: nivel ${after.lvl}`, `
    <p class="sys-title">${title}</p>
    <div class="cine-port">${portraits}</div>
    <div class="cine-num" aria-label="Nivel ${after.lvl}"><span>LV</span><s aria-hidden="true">${before.lvl}</s><b>${after.lvl}</b></div>
    <div class="cine-txt">${evo ? `<b>Nueva forma: ${esc(FORMS[form].name)}</b><p>${esc(FORMS[form].desc)}</p>` : `<p>${newRank ? `Has alcanzado el rango ${esc(rank.title)}.` : 'Sigue así, cazador.'}</p>`}</div>`));
  if (!modalOpen) nextModal();
}
// [claro, oscuro] de cada rango para el fondo de pantalla; en la app los pone styles.css (.r-E … .r-S).
const RANK_HEX = { E: ['#b7aa92', '#7d725e'], D: ['#93b56c', '#648a42'], C: ['#62b0a6', '#2f8279'], B: ['#a08de0', '#6e58b8'], A: ['#dd7081', '#b03c52'], S: ['#edc452', '#c0861f'] };

/** Trozos triangulares de la ilustración, cada uno recortado a su tamaño para que el iPhone los mueva sin esfuerzo. */
function shards(svg) {
  const C = 5, R = 3, src = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const jit = (i, j, k) => ((Math.sin(i * 91.7 + j * 47.3 + k * 13.1) * 9973) % 1) * .3;
  const pt = (i, j) => [(i + (i && i < C ? jit(i, j, 1) : 0)) / C * 100, (j + (j && j < R ? jit(i, j, 2) : 0)) / R * 100];
  let out = '';
  for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) {
    const [a, b, c, d] = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
    for (const t of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const xs = t.map(p => p[0]), ys = t.map(p => p[1]);
      const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
      const cx = (xs[0] + xs[1] + xs[2]) / 3 - 50, cy = (ys[0] + ys[1] + ys[2]) / 3 - 50;
      out += `<i style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;width:${w.toFixed(2)}%;height:${h.toFixed(2)}%;clip-path:polygon(${t.map(p => `${((p[0] - x) / w * 100).toFixed(1)}% ${((p[1] - y) / h * 100).toFixed(1)}%`).join(',')});background-size:${(10000 / w).toFixed(1)}% ${(10000 / h).toFixed(1)}%;background-position:${(x / (100 - w) * 100).toFixed(2)}% ${(y / (100 - h) * 100).toFixed(2)}%;--x:${(cx * 5).toFixed(0)}px;--y:${(cy * 4 + 60).toFixed(0)}px;--r:${(cx * 6 + cy * 3).toFixed(0)}deg"></i>`;
    }
  }
  return `<div class="cine-shards" style='--art:${src.replace(/'/g, '%27')}'>${out}</div>`;
}
/** El jefe tiembla, se rompe y detrás aparece la nueva verdad. */
function bossDownScene(b, reward) {
  delete pendingHits[b.id];
  const svg = artSVG(artKey(b), 3), done = b.kind === 'gambaru';
  const behind = done ? ['Lo has terminado', b.belief] : ['Tu nueva verdad', b.truth || 'Ya no manda sobre ti.'];
  modalQueue.unshift(() => openScene('boss-down', BOSS_ART[artKey(b)].glow, `Jefe derrotado: ${b.name}`, `
    <p class="sys-title">Jefe derrotado</p>
    <div class="cine-boss"><div class="cine-truth"><small>${behind[0]}</small><b>${esc(behind[1])}</b></div>
      <div class="cine-whole">${svg}</div>${shards(svg)}</div>
    <div class="cine-name">${esc(b.name)}</div>
    <div class="cine-txt"><p>${done ? 'Te lo prometiste y lo has cumplido.' : `La creencia <i>«${esc(b.belief)}»</i> ha caído.`}</p><p class="xp-chip">${reward}</p></div>`, { rays: false }));
  if (!modalOpen) nextModal();
}

/* ---------- Ajuste en Sistema ---------- */
function animPanel() {
  return `<div class="panel"><p class="sys-title">Animaciones</p>
    <div class="row between"><span class="grow muted">Jefes que se mueven, golpes, subidas de nivel, XP, paisajes y lo que cae en cada arco. Si las apagas, los dibujos se quedan quietos.</span>
    <label class="switch"><input type="checkbox" id="animmode" aria-label="Animaciones" ${animOn() ? 'checked' : ''}><span></span></label></div></div>`;
}

/* ---------- XP volando hacia la barra ---------- */
let lastTap = null, xpFlight = null;
// Se apunta dónde se tocó antes de que la pantalla se repinte.
document.addEventListener('click', e => {
  const box = e.target.closest?.('.mission-card, .mission, .panel');
  lastTap = box ? { at: Date.now(), x: e.clientX, y: e.clientY, box: box.matches('.panel') ? null : box.getBoundingClientRect() } : null;
}, true);
const motionOk = () => animOn() && !matchMedia('(prefers-reduced-motion: reduce)').matches;
/** La llama gainXP. Junta las ganancias de un mismo toque y sale cuando la pantalla ya está repintada. */
function flyXP(before, after) {
  if (ui.tab !== 'missions' || !lastTap || Date.now() - lastTap.at > 400 || !motionOk()) return;
  if (xpFlight) { xpFlight.after = after; return; }
  xpFlight = { before, after, tap: lastTap };
  requestAnimationFrame(() => { const f = xpFlight; xpFlight = null; if (!modalOpen && f.after.lvl === f.before.lvl) launchXP(f); });
}
function launchXP({ before, after, tap }) {
  document.querySelector('.xp-fx')?.remove();
  const fx = document.createElement('div');
  fx.className = `xp-fx r-${rankFor(after.lvl).r}`;
  fx.setAttribute('aria-hidden', 'true');
  document.body.appendChild(fx);
  if (tap.box) fx.innerHTML = `<div class="xp-sweep" style="left:${tap.box.left}px;top:${tap.box.top}px;width:${tap.box.width}px;height:${tap.box.height}px"></div>`;
  const seg = i => Math.floor(i.cur / i.need * 12);
  // Si la barra no se ve porque has bajado, aparece una pequeña arriba.
  let bar = document.querySelector('.hero .segbar');
  if (!bar || bar.getBoundingClientRect().top < 0 || bar.getBoundingClientRect().bottom > innerHeight - 90) {
    fx.insertAdjacentHTML('beforeend', `<div class="xp-hud"><b>LV ${after.lvl}</b><div class="segbar">${Array.from({ length: 12 }, (_, i) => `<i class="${i < seg(after) ? 'on' : ''}"></i>`).join('')}</div></div>`);
    bar = fx.querySelector('.segbar');
  }
  const cells = [...bar.children], from = seg(before), to = seg(after);
  const r = cells[Math.min(11, to)].getBoundingClientRect(), tx = r.left + r.width / 2, ty = r.top + r.height / 2;
  for (let i = 0; i < 9; i++) {
    const s = document.createElement('i');
    s.className = 'xp-spark';
    fx.appendChild(s);
    const a = i / 9 * 6.28, bx = tap.x + Math.cos(a) * 34, by = tap.y + Math.sin(a) * 26;
    s.animate([
      { transform: `translate(${tap.x}px,${tap.y}px) scale(.4)`, opacity: 1 },
      { transform: `translate(${bx}px,${by}px) scale(1.3)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.5,0,.8,.5)' },
      { transform: `translate(${tx}px,${ty}px) scale(.6)`, opacity: 1 },
    ], { duration: 620, delay: i * 28, easing: 'ease-out', fill: 'backwards' }).onfinish = () => s.remove();
  }
  bar.style.setProperty('--wait', '.62s');
  bar.classList.add('gain');
  cells.slice(from, to).forEach(c => c.classList.add('fresh'));
  setTimeout(() => fx.remove(), 1900);
}

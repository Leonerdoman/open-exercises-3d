/* Mi entrenamiento: app de una sola página sobre open-exercises-3d.
   Los datos del usuario se guardan solo en este teléfono (localStorage). */
'use strict';

const STORE = 'oe3d-entreno-v1';
const DAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const DAY_LABEL = {lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves', viernes: 'Viernes', sabado: 'Sábado', domingo: 'Domingo'};
const GOAL_KG = 70;
const REST = {calentamiento: 90, trabajo: 120};

const CHALLENGES = [
  {id: 'piramide', name: 'Pirámide', short: 'Sube el peso y baja las repeticiones en cada serie.',
   how: ['En los ejercicios de 2 o más series haz 12, luego 10 y luego 8 repeticiones.', 'Sube un poco el peso en cada serie.', 'Los ejercicios al fallo y el calentamiento quedan igual.'],
   reps: [12, 10, 8]},
  {id: 'tempo', name: 'Menos peso, bajada lenta', short: 'Quita peso y baja en 3 segundos.',
   how: ['Usa cerca del 70 % del peso de siempre.', 'Baja en 3 segundos, pausa 1 y sube normal.', 'Las mismas repeticiones de siempre.'],
   factor: 0.7},
  {id: 'circuito', name: 'Circuito', short: 'Descansos cortos para mover más el corazón.',
   how: ['Descansa solo 45 segundos entre series.', 'Puedes alternar un ejercicio del primer grupo con uno del segundo.', 'Baja un poco el peso si no completas las repeticiones.'],
   rest: 45},
  {id: 'articulaciones', name: 'Cuida tus articulaciones', short: 'Mancuernas o polea en vez de barra y rango cómodo.',
   how: ['Cambia los ejercicios con barra por su versión con mancuerna o polea (botón Cambiar).', 'Trabaja en el rango que no moleste y deja 2 repeticiones en reserva.', 'Si algo duele, para ese ejercicio.']}
];

const CARDIO = [
  {id: 'gw-brisk-walk', label: 'Caminata rápida'},
  {id: 'gw-jog', label: 'Trote suave'},
  {id: 'gw-jog-in-place', label: 'Trote en el sitio'},
  {id: 'wger-320', label: 'Polichilenas'},
  {id: 'wger-983', label: 'Rodillas elevadas'}
];
const MOBILITY = ['gw-open-book', 'gw-breathing-360', 'gw-rock-back-fists', 'gw-dead-bug-heel-slide'];

let DATA = null;
let state = load();
let timer = {left: 0, id: null};

/* ---------- utilidades ---------- */
function load() {
  try { return Object.assign({log: {}, weights: [], challenge: null}, JSON.parse(localStorage.getItem(STORE) || '{}')); }
  catch (e) { return {log: {}, weights: [], challenge: null}; }
}
function save() { localStorage.setItem(STORE, JSON.stringify(state)); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])); }
function iso(d) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
function today() { return iso(new Date()); }
function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function weekKey(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const w = Math.ceil(((t - y0) / 86400000 + 1) / 7);
  return t.getUTCFullYear() + '-S' + String(w).padStart(2, '0');
}
function dayOfYear(d) { return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); }
function img(path) { return '../' + path; }
function maxOf(range) { const m = String(range).match(/(\d+)(?!.*\d)/); return m ? Number(m[1]) : null; }
function firstNum(range) { const m = String(range).match(/\d+/); return m ? Number(m[0]) : null; }
function nSets(sets) { const n = maxOf(sets); return n ? Math.min(n, 6) : 1; }
function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function sessionDate() { return state.viewDate || today(); }

/* ---------- datos del día ---------- */
function planFor(dateStr) {
  const d = parseDate(dateStr);
  const override = (state.log[dateStr] || {}).day;
  const dayName = override || DAYS[d.getDay()];
  const w = DATA.split.week.find(x => x.day === dayName);
  return {dayName, off: !w || w.off, blocks: w ? w.blocks : []};
}
function entry(dateStr) {
  if (!state.log[dateStr]) state.log[dateStr] = {blocks: {}, abs: {}, cardio: {}, mobility: {}};
  return state.log[dateStr];
}
function absVideoFor(dateStr) {
  const vids = DATA.abs.videos;
  return vids[dayOfYear(parseDate(dateStr)) % vids.length];
}
function lastTime(block, idx, beforeDate) {
  const dates = Object.keys(state.log).filter(d => d < beforeDate).sort().reverse();
  for (const d of dates) {
    const it = ((state.log[d].blocks || {})[block] || {})[idx];
    if (it && it.sets && it.sets.some(s => s.done)) return {date: d, sets: it.sets.filter(s => s.done)};
  }
  return null;
}
function challengeNow() {
  const c = state.challenge;
  if (c && c.week === weekKey(new Date())) return CHALLENGES.find(x => x.id === c.id) || null;
  return null;
}
function suggestion(item, ex, last) {
  if (!last || item.role === 'calentamiento') return null;
  const top = maxOf(item.reps);
  if (!top || /fallo/.test(item.reps)) return null;
  const all = last.sets.length >= nSets(item.sets) && last.sets.every(s => Number(s.reps) >= top);
  const kg = Math.max(...last.sets.map(s => Number(s.kg) || 0));
  if (!all || !kg) return null;
  const step = ex && (ex.eq || []).includes('dumbbell') ? 1 : 2.5;
  return 'La vez pasada llegaste a ' + top + ' en todas las series. Prueba con ' + (kg + step) + ' kg.';
}

/* ---------- vistas ---------- */
function render() {
  const tab = (location.hash || '#hoy').slice(1).split('/')[0];
  document.querySelectorAll('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  const v = document.getElementById('view');
  const views = {hoy: viewHoy, sesion: viewSesion, retos: viewRetos, progreso: viewProgreso, info: viewInfo};
  v.innerHTML = (views[tab] || viewHoy)();
  window.scrollTo(0, 0);
}

function streak() {
  // Semana cumplida: al menos 5 sesiones con abdomen y cardio hechos.
  const byWeek = {};
  for (const [d, e] of Object.entries(state.log)) {
    if (!e.closed) continue;
    const ok = e.abs && e.abs.done && e.cardio && e.cardio.done;
    const k = weekKey(parseDate(d));
    byWeek[k] = byWeek[k] || {ok: 0, total: 0};
    byWeek[k].total++; if (ok) byWeek[k].ok++;
  }
  const now = weekKey(new Date());
  let n = 0; const d = new Date();
  d.setDate(d.getDate() - 7);
  for (let i = 0; i < 104; i++) {
    const k = weekKey(d);
    if (byWeek[k] && byWeek[k].ok >= 5) { n++; d.setDate(d.getDate() - 7); } else break;
  }
  const cur = byWeek[now] || {ok: 0, total: 0};
  if (cur.ok >= 5) n++;
  return {weeks: n, thisWeek: cur.ok};
}

function weeklyWeights() {
  const byWeek = {};
  for (const w of state.weights) {
    const k = weekKey(parseDate(w.date));
    (byWeek[k] = byWeek[k] || []).push(Number(w.kg));
  }
  return Object.keys(byWeek).sort().map(k => ({week: k, avg: byWeek[k].reduce((a, b) => a + b, 0) / byWeek[k].length, n: byWeek[k].length}));
}

function viewHoy() {
  const ds = today();
  const plan = planFor(ds);
  const e = state.log[ds];
  const st = streak();
  const ww = weeklyWeights();
  const lastW = ww.length ? ww[ww.length - 1].avg : null;
  const ch = challengeNow();
  let h = '<div class="card"><h2>' + esc(DAY_LABEL[plan.dayName]) + '</h2>';
  if (plan.off) {
    h += '<p>Hoy es tu día libre. Te propongo caminar de 30 a 40 minutos y hacer movilidad suave.</p>';
  } else {
    h += '<p>' + plan.blocks.map(b => '<span class="badge acc">' + esc(DATA.split.blocks[b].title) + '</span>').join(' ') + '</p>';
    h += '<p class="muted small">Termina con abdomen (' + esc(absVideoFor(ds).title) + ') y cardio.</p>';
  }
  if (e && e.closed) h += '<p><span class="badge ok">Sesión cerrada</span></p>';
  h += '<div class="row"><a href="#sesion"><button class="primary">' + (e && e.closed ? 'Ver sesión' : (plan.off ? 'Empezar día libre' : 'Empezar sesión')) + '</button></a>';
  h += '<select id="day-pick" aria-label="Cambiar el día"><option value="">Hacer otro día…</option>' +
       DATA.split.week.filter(w => !w.off).map(w => '<option value="' + w.day + '">' + DAY_LABEL[w.day] + ': ' + w.blocks.map(b => DATA.split.blocks[b].title).join(' + ') + '</option>').join('') + '</select></div></div>';
  if (ch) h += '<div class="card"><h3>Reto de esta semana: ' + esc(ch.name) + '</h3><p class="muted small">' + esc(ch.short) + '</p></div>';
  h += '<div class="card"><h3>Abdomen y cardio</h3><p>Esta semana: <strong>' + st.thisWeek + ' de 6</strong> sesiones completas. Racha: <strong>' + st.weeks + '</strong> ' + (st.weeks === 1 ? 'semana' : 'semanas') + '.</p><p class="muted small">Una semana cuenta si haces abdomen y cardio en al menos 5 sesiones.</p></div>';
  h += '<div class="card"><h3>Peso</h3>' + (lastW ? '<p>Promedio de esta última semana: <strong>' + lastW.toFixed(1) + ' kg</strong>. Faltan ' + Math.max(0, lastW - GOAL_KG).toFixed(1) + ' kg para los 70.</p>' : '<p>Anota tu peso en Progreso para ver la tendencia.</p>') + '<a href="#progreso">Anotar peso</a></div>';
  return h;
}

function exCard(block, idx, item, ds, ex, cues, done) {
  const e = entry(ds);
  const rec = ((e.blocks[block] = e.blocks[block] || {})[idx] = e.blocks[block][idx] || {sets: []});
  const swapId = rec.swap || null;
  const shownId = swapId || item.match.exercise_id;
  const shown = shownId ? DATA.exercises[shownId] : null;
  const last = lastTime(block, idx, ds);
  const ch = challengeNow();
  const n = nSets(item.sets);
  let h = '<div class="card" id="ex-' + block + '-' + idx + '">';
  h += '<h3>' + esc(item.name_es) + '</h3>';
  h += '<p class="small">' + (item.role === 'calentamiento' ? '<span class="badge warn">Calentamiento</span>' : '') +
       '<span class="badge">' + esc(item.sets) + ' × ' + esc(item.reps) + '</span>' + (item.technique ? '<span class="badge">' + esc(item.technique) + '</span>' : '') + '</p>';
  if (shown && shown.anim) h += '<img class="ex-img" loading="lazy" src="' + esc(img(shown.anim)) + '" alt="' + esc(shown.name) + ', en movimiento">';
  else if (shown && shown.still) h += '<img class="ex-img" loading="lazy" src="' + esc(img(shown.still)) + '" alt="' + esc(shown.name) + '">';
  else h += '<p class="muted small">Este ejercicio no tiene animación en el repo. ' + esc(item.match.note || '') + '</p>';
  if (swapId) h += '<p class="small">Cambiado por: <strong>' + esc(shown.name) + '</strong></p>';
  else if (shown && item.match.quality !== 'exacta') h += '<p class="muted small">Animación parecida: ' + esc(shown.name) + '. ' + esc(item.match.note || '') + '</p>';
  if (cues) {
    h += '<details><summary>Postura</summary><ul class="cues">' + cues.cues.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul><p class="small"><strong>Evita:</strong> ' + esc(cues.avoid) + '</p>';
    if (shown && shown.steps.length) h += '<p class="muted small">Pasos: ' + shown.steps.map(esc).join(' ') + '</p>';
    h += '</details>';
  }
  if (last) h += '<p class="muted small">La vez pasada (' + esc(last.date) + '): ' + last.sets.map(s => esc(s.kg || 0) + ' kg × ' + esc(s.reps || 0)).join(', ') + '</p>';
  const sug = suggestion(item, shown, last);
  if (sug && !swapId) h += '<div class="hint">' + esc(sug) + '</div>';
  if (ch && ch.id === 'piramide' && n >= 2 && item.role !== 'calentamiento' && !/fallo/.test(item.reps)) h += '<div class="hint">Pirámide: 12, 10 y 8 repeticiones subiendo el peso.</div>';
  if (ch && ch.id === 'tempo' && item.role !== 'calentamiento') h += '<div class="hint">Bajada lenta: 3 segundos abajo, 1 de pausa.</div>';
  for (let s = 0; s < n; s++) {
    const cur = rec.sets[s] || {};
    const prev = last && last.sets[s] ? last.sets[s] : (last && last.sets[last.sets.length - 1]) || {};
    let repTarget = ch && ch.id === 'piramide' && n >= 2 && !/fallo/.test(item.reps) && item.role !== 'calentamiento' ? CHALLENGES[0].reps[Math.min(s, 2)] : (prev.reps || firstNum(item.reps) || '');
    let kgVal = cur.kg != null ? cur.kg : (prev.kg || '');
    if (cur.kg == null && ch && ch.id === 'tempo' && prev.kg) kgVal = Math.round(prev.kg * ch.factor * 2) / 2;
    h += '<div class="set' + (cur.done ? ' done' : '') + '"><span class="n">' + (s + 1) + '</span>' +
         '<input type="number" inputmode="decimal" step="0.5" min="0" placeholder="kg" aria-label="Peso serie ' + (s + 1) + '" data-k="kg" data-b="' + block + '" data-i="' + idx + '" data-s="' + s + '" value="' + esc(kgVal) + '">' +
         '<input type="number" inputmode="numeric" min="0" placeholder="reps" aria-label="Repeticiones serie ' + (s + 1) + '" data-k="reps" data-b="' + block + '" data-i="' + idx + '" data-s="' + s + '" value="' + esc(cur.reps != null ? cur.reps : repTarget) + '">' +
         '<button data-act="set" data-b="' + block + '" data-i="' + idx + '" data-s="' + s + '" data-role="' + esc(item.role) + '" aria-label="Marcar serie ' + (s + 1) + '">' + (cur.done ? '✓' : '○') + '</button></div>';
  }
  const swaps = (item.match.exercise_id && DATA.exercises[item.match.exercise_id]) ? DATA.exercises[item.match.exercise_id].swap : [];
  if (swaps.length && !done) {
    h += '<div class="row small"><span class="muted">¿Máquina ocupada?</span><select data-act="swap" data-b="' + block + '" data-i="' + idx + '"><option value="">Cambiar…</option>' +
         (swapId ? '<option value="__orig">Volver al original</option>' : '') +
         swaps.map(id => '<option value="' + id + '"' + (id === swapId ? ' selected' : '') + '>' + esc(DATA.exercises[id].name) + '</option>').join('') + '</select></div>';
  }
  return h + '</div>';
}

function viewSesion() {
  const ds = sessionDate();
  const plan = planFor(ds);
  const e = entry(ds);
  const ch = challengeNow();
  let h = '<div class="card"><h2>' + esc(DAY_LABEL[plan.dayName]) + ' · ' + esc(ds) + '</h2>';
  if (ch) h += '<p><span class="badge acc">Reto: ' + esc(ch.name) + '</span></p>';
  h += '<p class="muted small">Descansa de 1 a 3 minutos tras las series de trabajo y 90 segundos o menos en el calentamiento. El temporizador arranca solo al marcar una serie.</p></div>';
  if (plan.off) {
    h += '<div class="card"><h3>Día libre: movilidad</h3><ul class="list">' + MOBILITY.map(id => {
      const x = DATA.exercises[id]; if (!x) return '';
      const on = e.mobility && e.mobility[id];
      return '<li><label><input type="checkbox" data-act="mob" data-id="' + id + '"' + (on ? ' checked' : '') + '> ' + esc(x.name) + '</label>' + (x.anim ? '<img class="ex-img" loading="lazy" src="' + esc(img(x.anim)) + '" alt="' + esc(x.name) + '">' : '') + '</li>';
    }).join('') + '</ul></div>';
  } else {
    for (const b of plan.blocks) {
      const blk = DATA.split.blocks[b];
      h += '<h2 style="margin:16px 4px 8px;font-size:16px">' + esc(blk.title) + '</h2>';
      blk.items.forEach((it, i) => { h += exCard(b, i, it, ds, it.match.exercise_id ? DATA.exercises[it.match.exercise_id] : null, (DATA.cues[b] || [])[i], e.closed); });
    }
    const v = absVideoFor(ds);
    h += '<div class="card"><h2>Abdomen</h2><p class="small">' + esc(v.title) + ' · ' + esc(v.duration) + ' · ' + esc(v.channel) + '</p>';
    h += navigator.onLine ? '<div class="video"><iframe loading="lazy" src="' + esc(v.embed) + '" title="' + esc(v.title) + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'
                          : '<p class="muted small">El video necesita internet. Abajo tienes la lista para hacerla sin él.</p>';
    h += '<ol class="list small">' + v.items.map(it => {
      if (it.type === 'rest') return '<li class="muted">Descanso ' + it.rest_s + ' s</li>';
      const t = it.work_s ? it.work_s + ' s' : (it.work_s_by_level ? it.work_s_by_level.join(' / ') + ' s' : '');
      const r = it.rest_after_s ? ' + ' + it.rest_after_s + ' s de descanso' : '';
      return '<li>' + esc(it.name_es) + (it.side ? ' (' + esc(it.side) + ')' : '') + ' · ' + t + r + '</li>';
    }).join('') + '</ol>';
    h += statusRow('abs', e.abs) + '</div>';
    h += '<div class="card"><h2>Cardio</h2><p class="small">De 10 a 15 minutos suaves.</p><div class="row"><select id="cardio-type">' +
         CARDIO.map(c => '<option value="' + c.id + '"' + ((e.cardio.type || '') === c.id ? ' selected' : '') + '>' + c.label + '</option>').join('') +
         '</select><input id="cardio-min" type="number" inputmode="numeric" min="0" value="' + esc(e.cardio.min || 12) + '" aria-label="Minutos"> <span class="muted">min</span></div>' + statusRow('cardio', e.cardio) + '</div>';
  }
  const ready = plan.off || ((e.abs.done || e.abs.skipped) && (e.cardio.done || e.cardio.skipped));
  h += '<div class="card">' + (e.closed ? '<p><span class="badge ok">Sesión cerrada</span></p><button data-act="reopen">Reabrir sesión</button>'
    : '<button class="primary" data-act="close"' + (ready ? '' : ' disabled') + '>Cerrar sesión</button>' + (ready ? '' : '<p class="muted small">Para cerrar, marca el abdomen y el cardio como hechos o saltados.</p>')) + '</div>';
  return h;
}

function statusRow(kind, rec) {
  return '<div class="row" style="margin-top:8px"><button class="' + (rec.done ? 'ok' : '') + '" data-act="' + kind + '-done">' + (rec.done ? '✓ Hecho' : 'Hecho') + '</button>' +
         '<button data-act="' + kind + '-skip">' + (rec.skipped ? 'Saltado' : 'Saltar') + '</button></div>';
}

function viewRetos() {
  const wk = weekKey(new Date());
  const cur = challengeNow();
  const suggested = CHALLENGES[Number(wk.slice(-2)) % CHALLENGES.length];
  let h = '<div class="card"><h2>Retos</h2><p class="muted small">Un reto opcional por semana para hacer la sesión de otra forma. Te sugiero: <strong>' + esc(suggested.name) + '</strong>.</p></div>';
  for (const c of CHALLENGES) {
    const on = cur && cur.id === c.id;
    h += '<div class="card"><h3>' + esc(c.name) + (on ? ' <span class="badge ok">Activo</span>' : '') + '</h3><p class="small">' + esc(c.short) + '</p><ul class="cues small">' + c.how.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
         (on ? '<button data-act="ch-off">Quitar reto</button>' : '<button class="primary" data-act="ch-on" data-id="' + c.id + '">Hacerlo esta semana</button>') + '</div>';
  }
  return h;
}

function chart(ww) {
  if (ww.length < 2) return '';
  const W = 320, H = 140, P = 24;
  const vals = ww.map(w => w.avg).concat([GOAL_KG]);
  const lo = Math.floor(Math.min(...vals) - 1), hi = Math.ceil(Math.max(...vals) + 1);
  const x = i => P + i * (W - 2 * P) / (ww.length - 1);
  const y = v => H - P - (v - lo) * (H - 2 * P) / (hi - lo);
  const pts = ww.map((w, i) => x(i) + ',' + y(w.avg)).join(' ');
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Peso promedio por semana">' +
    '<line x1="' + P + '" x2="' + (W - P) + '" y1="' + y(GOAL_KG) + '" y2="' + y(GOAL_KG) + '" stroke="#3ecf8e" stroke-dasharray="4 4"/>' +
    '<text x="' + (W - P) + '" y="' + (y(GOAL_KG) - 4) + '" fill="#3ecf8e" font-size="10" text-anchor="end">70 kg</text>' +
    '<polyline points="' + pts + '" fill="none" stroke="#ff6a2b" stroke-width="2.5"/>' +
    ww.map((w, i) => '<circle cx="' + x(i) + '" cy="' + y(w.avg) + '" r="3" fill="#ff6a2b"/>').join('') +
    '<text x="' + P + '" y="12" fill="#9aa3ad" font-size="10">' + hi + ' kg</text><text x="' + P + '" y="' + (H - 6) + '" fill="#9aa3ad" font-size="10">' + lo + ' kg</text></svg>';
}

function viewProgreso() {
  const ww = weeklyWeights();
  const st = streak();
  let h = '<div class="card"><h2>Peso</h2><p class="muted small">Pésate por la mañana, en ayunas, unas veces por semana. La app usa el promedio de cada semana, porque el peso de un día sube y baja.</p>' +
          '<div class="row"><input id="w-date" type="date" value="' + today() + '"><input id="w-kg" type="number" inputmode="decimal" step="0.1" min="30" max="200" placeholder="kg"><button class="primary" data-act="w-add">Anotar</button></div>' + chart(ww);
  if (ww.length) {
    const first = ww[0].avg, last = ww[ww.length - 1].avg;
    h += '<p>Promedio actual: <strong>' + last.toFixed(1) + ' kg</strong> (' + (last - first <= 0 ? '' : '+') + (last - first).toFixed(1) + ' kg desde el inicio). Faltan ' + Math.max(0, last - GOAL_KG).toFixed(1) + ' kg para los 70.</p>';
    h += '<table><tr><th>Semana</th><th>Promedio</th><th>Pesajes</th></tr>' + ww.slice(-10).reverse().map(w => '<tr><td>' + w.week + '</td><td>' + w.avg.toFixed(1) + ' kg</td><td>' + w.n + '</td></tr>').join('') + '</table>';
  }
  if (state.weights.length) h += '<details><summary>Ver o borrar pesajes</summary><table>' + state.weights.slice().sort((a, b) => b.date.localeCompare(a.date)).map(w => '<tr><td>' + esc(w.date) + '</td><td>' + esc(w.kg) + ' kg</td><td><button data-act="w-del" data-d="' + esc(w.date) + '">Borrar</button></td></tr>').join('') + '</table></details>';
  h += '</div><div class="card"><h2>Abdomen y cardio</h2><p>Racha: <strong>' + st.weeks + '</strong> ' + (st.weeks === 1 ? 'semana' : 'semanas') + ' cumplidas. Esta semana: ' + st.thisWeek + ' de 6.</p></div>';
  const closed = Object.entries(state.log).filter(([, e]) => e.closed).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12);
  h += '<div class="card"><h2>Sesiones</h2>' + (closed.length ? '<table>' + closed.map(([d, e]) => '<tr><td>' + esc(d) + '</td><td>' + esc(DAY_LABEL[e.day || DAYS[parseDate(d).getDay()]]) + '</td><td>' + (e.abs && e.abs.done ? '<span class="badge ok">Abdomen</span>' : '<span class="badge">Sin abdomen</span>') + (e.cardio && e.cardio.done ? '<span class="badge ok">Cardio</span>' : '<span class="badge">Sin cardio</span>') + '</td></tr>').join('') + '</table>' : '<p class="muted">Todavía no hay sesiones cerradas.</p>') + '</div>';
  return h;
}

function viewInfo() {
  return '<div class="card"><h2>Cómo usarla</h2><ul class="cues small">' +
    '<li>Hoy abre la sesión que te toca. Si cambias de día, elige otro en “Hacer otro día”.</li>' +
    '<li>Anota peso y repeticiones y toca ○ para marcar la serie: arranca el descanso.</li>' +
    '<li>Si llegas al tope del rango en todas las series, la próxima vez te sugiere subir peso.</li>' +
    '<li>La sesión se cierra solo con abdomen y cardio hechos o saltados.</li>' +
    '<li>Funciona sin internet después de abrirla una vez. Los videos de abdomen sí necesitan internet.</li>' +
    '<li>Tus datos quedan solo en este teléfono, en este navegador.</li></ul>' +
    '<p class="muted small">Son sugerencias generales de entrenamiento, no consejo médico.</p></div>' +
    '<div class="card"><h2>Créditos</h2><p class="small">Ejercicios, imágenes, animaciones y textos: <a href="https://github.com/yupipi93/open-exercises-3d">open-exercises-3d</a>, bajo licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>. Basado en wger, Everkinetic, Z-Anatomy y BodyParts3D; el autor de cada imagen está en data/exercises.json. Algunos nombres y pasos en español son traducción automática.</p>' +
    '<p class="small">Videos de abdomen: canal ATHLEAN-X Español en YouTube, con el reproductor oficial. Los videos son del canal.</p>' +
    '<p class="small">Rutina, claves de postura y datos de esta app: CC BY-SA 4.0. Código: MIT.</p></div>';
}

/* ---------- acciones ---------- */
function startTimer(sec) {
  const box = document.getElementById('timer');
  timer.left = sec; box.classList.remove('hidden', 'end');
  clearInterval(timer.id);
  const tick = () => {
    document.getElementById('timer-time').textContent = fmt(timer.left);
    if (timer.left <= 0) {
      clearInterval(timer.id); box.classList.add('end');
      document.getElementById('timer-label').textContent = '¡A la siguiente serie!';
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      return;
    }
    timer.left--;
  };
  document.getElementById('timer-label').textContent = 'Descanso';
  tick(); timer.id = setInterval(tick, 1000);
}

document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-act],[data-t]');
  if (!t) return;
  if (t.dataset.t) {
    if (t.dataset.t === 'stop') { clearInterval(timer.id); document.getElementById('timer').classList.add('hidden'); }
    else { timer.left = Math.max(0, timer.left + Number(t.dataset.t)); document.getElementById('timer-time').textContent = fmt(timer.left); }
    return;
  }
  const ds = sessionDate();
  const e = entry(ds);
  const a = t.dataset.act;
  if (a === 'set') {
    const {b, i, s} = t.dataset;
    const rec = e.blocks[b][i];
    const card = t.closest('.card');
    const kg = card.querySelector('input[data-k=kg][data-s="' + s + '"]').value;
    const reps = card.querySelector('input[data-k=reps][data-s="' + s + '"]').value;
    const cur = rec.sets[s] || {};
    rec.sets[s] = {kg: kg === '' ? null : Number(kg), reps: reps === '' ? null : Number(reps), done: !cur.done};
    if (!e.day) e.day = planFor(ds).dayName;
    save();
    const row = t.closest('.set'); row.classList.toggle('done', rec.sets[s].done); t.textContent = rec.sets[s].done ? '✓' : '○';
    if (rec.sets[s].done) { const ch = challengeNow(); startTimer(ch && ch.rest ? ch.rest : REST[t.dataset.role] || 120); }
    return;
  }
  if (a === 'abs-done') { e.abs = {done: !e.abs.done, skipped: false, video: absVideoFor(ds).youtube_id}; }
  else if (a === 'abs-skip') { e.abs = {done: false, skipped: !e.abs.skipped}; }
  else if (a === 'cardio-done') { e.cardio = {done: !e.cardio.done, skipped: false, type: document.getElementById('cardio-type').value, min: Number(document.getElementById('cardio-min').value) || 0}; }
  else if (a === 'cardio-skip') { e.cardio = {done: false, skipped: !e.cardio.skipped}; }
  else if (a === 'close') { e.closed = true; e.day = e.day || planFor(ds).dayName; state.viewDate = null; }
  else if (a === 'reopen') { e.closed = false; }
  else if (a === 'ch-on') { state.challenge = {week: weekKey(new Date()), id: t.dataset.id}; }
  else if (a === 'ch-off') { state.challenge = null; }
  else if (a === 'w-add') {
    const d = document.getElementById('w-date').value, kg = Number(document.getElementById('w-kg').value);
    if (!d || !(kg > 30 && kg < 200)) return;
    state.weights = state.weights.filter(w => w.date !== d).concat([{date: d, kg}]);
  } else if (a === 'w-del') { state.weights = state.weights.filter(w => w.date !== t.dataset.d); }
  else return;
  save(); render();
});

document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.id === 'day-pick' && t.value) {
    const e = entry(today()); e.day = t.value; save(); location.hash = '#sesion'; render(); return;
  }
  if (t.dataset.act === 'swap') {
    const e = entry(sessionDate()); const rec = e.blocks[t.dataset.b][t.dataset.i];
    rec.swap = t.value === '__orig' ? null : (t.value || rec.swap); save(); render(); return;
  }
  if (t.dataset.act === 'mob') {
    const e = entry(sessionDate()); e.mobility = e.mobility || {}; e.mobility[t.dataset.id] = t.checked; e.day = e.day || planFor(sessionDate()).dayName; save(); return;
  }
  if (t.dataset.k) {
    const e = entry(sessionDate()); const rec = e.blocks[t.dataset.b][t.dataset.i];
    const cur = rec.sets[t.dataset.s] || {done: false};
    cur[t.dataset.k] = t.value === '' ? null : Number(t.value);
    rec.sets[t.dataset.s] = cur; save();
  }
});

function netStatus() { document.getElementById('net').textContent = navigator.onLine ? '' : 'Sin internet'; }
window.addEventListener('online', netStatus); window.addEventListener('offline', netStatus);
window.addEventListener('hashchange', render);

fetch('data.json').then(r => r.json()).then(d => { DATA = d; netStatus(); render(); })
  .catch(() => { document.getElementById('view').innerHTML = '<div class="card"><p>No pude cargar los datos. Abre la app una vez con internet.</p></div>'; });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

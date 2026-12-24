{
const E = LS, $ = id => document.getElementById(id), KEY = 'longstride1';
const COL = ['#ff7d33', '#ffd23f', '#4b95ff', '#ff78ad', '#a873ff'], EDGE = ['#c74a12', '#d59a10', '#2362c9', '#d43f7c', '#7440cf'], SLOW = '#3fc9b4';
const NAMES = ['Sword', 'Lightning', 'Shield', 'Heart', 'Star'];
const DOES = ['hits your target', 'hits every enemy', 'blocks attacks', 'heals you', 'charges your skill'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let s = null, meta = { wins: 0, sound: true, time: 8 }, busy = false, fast = false;

/* ---------- saving ---------- */
let settled = null; // while a turn is being shown, saves use its real result
const state = () => settled ? { s: JSON.parse(settled), meta } : { s, meta };
function save() { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch (e) { } }
function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.meta) { meta = Object.assign(meta, o.meta); if (o.s && o.s.v === 3) s = o.s; } } catch (e) { } } // older runs used other rules: keep the wins only

/* ---------- sound ---------- */
let ac; const NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
function beep(f, d, type, v, to) { if (!meta.sound) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v || .14, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
const note = n => { const f = 392 * Math.pow(2, NOTE[Math.min(n, NOTE.length - 1)] / 12); beep(f, .32, 'triangle', .17); beep(f * 2, .2, 'sine', .07); };
const buzz = n => { try { navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(n); } catch (e) { } };

/* ---------- board view ---------- */
const cv = $('board'), cx = cv.getContext('2d'); let C = 60, dpr = 1, view = new Map(), grid = [], parts = [], floats = [], pv = null, flash = 0;
function size() {
  const app = $('app'), fixed = $('plan').offsetHeight + $('me').offsetHeight + $('time').offsetHeight;
  C = Math.max(40, Math.floor(Math.min(app.clientWidth - 12, app.clientHeight - fixed - 182) / 6)); dpr = Math.min(3, devicePixelRatio || 1);
  cv.style.width = cv.style.height = C * 6 + 'px'; cv.width = cv.height = C * 6 * dpr;
}
function sync() { view = new Map(); grid = []; if (!s || !s.f) return; s.f.board.forEach((t, i) => { grid[i] = t.id; view.set(t.id, { k: t.k, x: E.X(i), y: E.Y(i), tx: E.X(i), ty: E.Y(i), a: 1, z: 1 }); }); }
function follow() { s.f.board.forEach((t, i) => { grid[i] = t.id; const v = view.get(t.id); if (v) { v.k = t.k; v.tx = E.X(i); v.ty = E.Y(i); } }); }

function icon(g, k, r) { // drawn around 0,0
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = r * .2; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (k === 0) { g.moveTo(r * .62, -r * .62); g.lineTo(r * .5, -r * .16); g.lineTo(-r * .14, r * .44); g.lineTo(-r * .44, r * .14); g.lineTo(r * .16, -r * .5); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-r * .56, r * .02); g.lineTo(-r * .02, r * .56); g.moveTo(-r * .34, r * .34); g.lineTo(-r * .6, r * .6); g.stroke(); }
  if (k === 1) { g.moveTo(r * .2, -r * .72); g.lineTo(-r * .46, r * .12); g.lineTo(-r * .04, r * .12); g.lineTo(-r * .2, r * .72); g.lineTo(r * .46, -r * .14); g.lineTo(r * .04, -r * .14); g.closePath(); g.fill(); }
  if (k === 2) { g.moveTo(0, -r * .64); g.lineTo(r * .54, -r * .42); g.quadraticCurveTo(r * .56, r * .36, 0, r * .68); g.quadraticCurveTo(-r * .56, r * .36, -r * .54, -r * .42); g.closePath(); g.fill(); }
  if (k === 3) { g.moveTo(0, r * .6); g.bezierCurveTo(-r, -r * .08, -r * .5, -r * .8, 0, -r * .26); g.bezierCurveTo(r * .5, -r * .8, r, -r * .08, 0, r * .6); g.fill(); }
  if (k === 4) { for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * .24 : r * .74; g.lineTo(Math.cos(q) * d, Math.sin(q) * d); } g.closePath(); g.fill(); }
}
function shape(g, k, r) { // each kind has its own outline, so colour is never the only clue
  g.beginPath();
  if (k === 0) g.roundRect(-r, -r, r * 2, r * 2, r * .34);
  else if (k === 1) { for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; g.lineTo(Math.cos(q) * r * 1.1, Math.sin(q) * r * 1.1); } g.closePath(); }
  else if (k === 2) { g.moveTo(-r, -r * .9); g.lineTo(r, -r * .9); g.lineTo(r, r * .2); g.quadraticCurveTo(r * .8, r * .9, 0, r * 1.08); g.quadraticCurveTo(-r * .8, r * .9, -r, r * .2); g.closePath(); }
  else if (k === 3) g.arc(0, 0, r * 1.04, 0, 7);
  else if (k === 4) { g.moveTo(0, -r * 1.16); g.lineTo(r * 1.16, 0); g.lineTo(0, r * 1.16); g.lineTo(-r * 1.16, 0); g.closePath(); }
  else { g.moveTo(-r * .9, r * .8); g.lineTo(-r, -r * .1); g.lineTo(-r * .4, -r * .9); g.lineTo(r * .5, -r * .8); g.lineTo(r, 0); g.lineTo(r * .8, r * .85); g.closePath(); }
}
function gem(g, k, r) { g.save(); g.translate(0, r * .13); shape(g, k, r); g.fillStyle = EDGE[k]; g.fill(); g.restore(); shape(g, k, r); g.fillStyle = COL[k]; g.fill(); icon(g, k, r * .78); }

const bcol = b => { const k = E.BONUS[b.type].k; return k < 0 ? SLOW : k ? COL[k] : '#ffe14d'; };
let T = 0;
function draw(t) {
  requestAnimationFrame(draw); const dt = Math.min(50, t - T || 16); T = t; tick();
  for (const [id, v] of view) { const q = 1 - Math.pow(v.k === 9 ? 1e-8 : 1e-6, dt / 1000 * 1.4); if (Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) > .004) { v.x += (v.tx - v.x) * q; v.y += (v.ty - v.y) * q; } else { v.x = v.tx; v.y = v.ty; } if (v.die) { v.a -= dt / 170; v.z += dt / 420; if (v.a <= 0) view.delete(id); } }
  const g = cx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, C * 6, C * 6); if (!s || !s.f) return;
  const f = s.f, pulse = .5 + .5 * Math.sin(t / 260), R = C * .36;
  for (let i = 0; i < 36; i++) { g.fillStyle = (E.X(i) + E.Y(i)) % 2 ? '#35243d' : '#2e1f36'; g.fillRect(E.X(i) * C, E.Y(i) * C, C, C); }
  if (!busy) for (const b of f.bonus) { const x = E.X(b.c) * C, y = E.Y(b.c) * C; g.globalAlpha = .55 + .25 * pulse; g.fillStyle = bcol(b); g.fillRect(x, y, C, C); g.globalAlpha = 1; g.strokeStyle = bcol(b); g.lineWidth = 4; g.strokeRect(x + 2, y + 2, C - 4, C - 4); }
  if (flash > 0) { g.fillStyle = `rgba(255,60,80,${flash})`; g.fillRect(0, 0, C * 6, C * 6); flash -= dt / 420; }
  const lit = new Set(); if (pv && !busy) pv.groups.forEach(q => q.cells.forEach(c => lit.add(grid[c])));
  if (!busy && f.path.length > 1) { const p = f.path.slice(-9); g.lineWidth = C * .1; g.lineCap = 'round'; for (let i = 1; i < p.length; i++) { g.strokeStyle = `rgba(255,255,255,${.7 * (i + 9 - p.length) / 9})`; g.beginPath(); g.moveTo((E.X(p[i - 1]) + .5) * C, (E.Y(p[i - 1]) + .5) * C); g.lineTo((E.X(p[i]) + .5) * C, (E.Y(p[i]) + .5) * C); g.stroke(); } }
  let hero = null;
  for (const [id, v] of view) {
    if (v.k === 9) { hero = v; continue; }
    g.save(); g.translate((v.x + .5) * C, (v.y + .47) * C); g.globalAlpha = Math.max(0, v.a); let z = v.z;
    if (lit.has(id)) { z *= 1.06 + .05 * pulse; g.save(); g.scale(z * 1.17, z * 1.17); shape(g, v.k, R); g.fillStyle = '#fff'; g.fill(); g.restore(); }
    g.scale(z, z); gem(g, v.k, R); g.restore();
  }
  if (hero) {
    const [a, b] = BEAST.tint(s.hunter), r = C * .43, low = f.php < 16;
    g.save(); g.translate((hero.x + .5) * C, (hero.y + .5) * C); if (drag) g.scale(1.14, 1.14);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 1.12, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(0, 0, r * .94, 0, 7); g.fill(); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r * .94, .35, Math.PI - .35); g.fill();
    g.fillStyle = '#ffd9bd'; g.beginPath(); g.arc(0, 0, r * .62, 0, 7); g.fill(); g.fillStyle = '#3b2433'; g.beginPath(); g.arc(0, -r * .08, r * .64, Math.PI, 0); g.lineTo(r * .3, -r * .3); g.lineTo(r * .02, -r * .06); g.lineTo(-r * .3, -r * .28); g.closePath(); g.fill();
    g.fillStyle = '#241829'; for (const q of [-1, 1]) { g.beginPath(); if (low) g.rect(q * r * .24 - r * .1, r * .1, r * .2, r * .07); else g.arc(q * r * .24, r * .12, r * .085, 0, 7); g.fill(); } g.restore();
  }
  if (!busy) for (const b of f.bonus) { let x = (E.X(b.c) + .5) * C; // label sits on top so a tile never hides it
    const B = E.BONUS[b.type], txt = B.tag(E.power(s)), y = (E.Y(b.c) + .84) * C; g.font = '800 13px "M PLUS Rounded 1c",sans-serif'; const w = g.measureText(txt).width + (B.k < 0 ? 10 : 26); x = Math.max(w / 2 + 1, Math.min(C * 6 - w / 2 - 1, x)); g.fillStyle = '#180f1c'; g.beginPath(); g.roundRect(x - w / 2, y - 9, w, 18, 9); g.fill(); g.strokeStyle = bcol(b); g.lineWidth = 2; g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(txt, x - w / 2 + (B.k < 0 ? 5 : 20), y + 1); if (B.k >= 0) { g.save(); g.translate(x - w / 2 + 11, y); icon(g, B.k, 8); g.restore(); } }
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .0009 * dt; p.l -= dt; g.globalAlpha = Math.max(0, p.l / 420); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } parts = parts.filter(p => p.l > 0);
  for (const p of floats) { p.l -= dt; p.y -= dt * .02; g.globalAlpha = Math.max(0, Math.min(1, p.l / 250)); g.font = `800 ${C * .34}px "M PLUS Rounded 1c",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#241829'; const w = g.measureText(p.txt).width / 2 + 4, x = Math.max(w, Math.min(C * 6 - w, p.x)); g.strokeText(p.txt, x, p.y); g.fillStyle = '#fff'; g.fillText(p.txt, x, p.y); } g.globalAlpha = 1; floats = floats.filter(p => p.l > 0);
}
function float(cells, txt) { const n = cells.length; floats.push({ x: cells.reduce((a, q) => a + E.X(q) + .5, 0) / n * C, y: cells.reduce((a, q) => a + E.Y(q) + .5, 0) / n * C, txt, l: 900 }); }
function burst(c, col) { if (calm) return; for (let i = 0; i < 6; i++) { const a = Math.random() * 7, v = .05 + Math.random() * .16; parts.push({ x: (E.X(c) + .5) * C, y: (E.Y(c) + .5) * C, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .1, r: 2 + Math.random() * 4, l: 420, c: col }); } }

/* ---------- words, bars and enemies ---------- */
const WORD = ['damage', 'to everyone', 'shield', 'health', 'star'], x2 = n => 'x' + (+n.toFixed(2)), scale = (el, n) => { el.style.transform = `scaleX(${Math.max(0, n)})`; };
const setHp = (now, after) => { const b = $('php'); scale(b.children[0], now / E.HP); scale(b.children[1], Math.min(now, after === undefined ? now : after) / E.HP); b.children[2].textContent = `${now} / ${E.HP}`; };
function foes(list, after) { // after: the forecast, shown as the pale part of each health bar
  const box = $('foes'), key = list.map(e => e.id).join(); if (box.dataset.key !== key) { box.dataset.key = key; box.className = list.length === 1 ? 'one' : ''; box.innerHTML = list.map((e, i) => `<button class="foe" data-i="${i}"><div class="pic">${BEAST.svg(e.id)}</div><span class="cd"></span><b>${e.name}</b><div class="bar"><i></i><u></u><span></span></div><div class="tr"></div></button>`).join(''); box.querySelectorAll('.foe').forEach(b => b.onclick = () => aim(+b.dataset.i)); }
  const alive = list.filter(e => e.hp > 0).length;
  list.forEach((e, i) => { const el = box.children[i], bar = el.querySelector('.bar'), cd = el.querySelector('.cd'), to = after && after[i] ? after[i].hp : e.hp; el.classList.toggle('dead', e.hp <= 0); el.classList.toggle('aim', alive > 1 && e.hp > 0 && s.f.target === i); el.disabled = e.hp <= 0;
    scale(bar.children[0], e.hp / e.max); scale(bar.children[1], Math.min(e.hp, to) / e.max); bar.children[2].textContent = `${e.hp} / ${e.max}`; cd.textContent = e.cd <= 1 ? `Hits ${E.hits(s.f, e)} now` : `Hits ${E.hits(s.f, e)} in ${e.cd}`; cd.classList.toggle('now', e.cd <= 1); el.querySelector('.tr').textContent = E.TRAIT[e.trait]; });
}
function aim(i) { if (busy || drag || s.screen !== 'fight' || s.f.foes[i].hp <= 0) return; s.f.target = i; beep(520, .07, 'sine', .07); hud(); save(); }
function hud() {
  if (!s || !s.f || busy) return; const f = s.f; pv = E.preview(s);
  foes(f.foes, pv.combos ? pv.foes : null); setHp(f.php, pv.end); $('guard').textContent = (f.block ? `${f.block} shield  ` : '') + (f.brace ? 'Braced' : f.extra ? '+5 seconds' : '');
  const n = E.need(s), h = E.HUNTERS[s.hunter], ready = f.sparks >= n, sk = $('skill'); sk.querySelector('b').textContent = ready ? h.skill : `${h.skill} ${f.sparks}/${n}`; scale(sk.querySelector('i'), f.sparks / n); sk.disabled = !ready || !!drag; sk.classList.toggle('ready', ready);
  if (f.path.length < 2) $('does').innerHTML = `Plan first. You get ${secs()} seconds.<br><span class="gold">${s.stats.turns % 2 && f.foes.filter(e => e.hp > 0).length > 1 ? 'Tap an enemy to aim swords.' : 'Marked tiles give a bonus.'}</span>`;
  else { const l = [pv.sword && `${pv.sword} sword`, pv.bolt && `${pv.bolt} lightning`, pv.guard && `${pv.guard} shield`, pv.heal && `+${pv.heal}`].filter(Boolean).join(', '); $('does').innerHTML = `<span class="gold">${pv.combos} combo${pv.combos === 1 ? '' : 's'} ${pv.combos > 1 ? x2(pv.mult) : ''}</span> ${pv.on ? `<span class="good">${E.BONUS[pv.on].text(E.power(s))}</span>` : ''}<br>${l || 'No matches yet'}`; }
  const coming = f.foes.filter(e => e.hp > 0 && e.cd <= 1).reduce((a, e) => a + E.hits(f, e), 0);
  $('takes').innerHTML = pv.won ? '<span class="good">Finishes it!</span>' : `${coming ? `${coming} coming` : 'No attack yet'}<br>` + (pv.end <= 0 ? '<span class="bad">You would fall</span>' : `<span class="${pv.end < f.php ? 'bad' : 'good'}">You end on ${pv.end}</span>`);
}
function scene(id) { const [a, b] = BEAST.sky(id); $('arena').style.setProperty('--sky', a); $('arena').style.setProperty('--sky2', b); }

/* ---------- moving: the clock starts with your first step, and letting go attacks ---------- */
let drag = null; const secs = () => E.time(s, meta.time);
const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / C - .5, (e.clientY - r.top) / C - .5]; };
function clock(n) { scale($('time').firstChild, n); $('time').classList.toggle('low', n < .3); }
function tick() { if (!drag || !drag.t0) return; const left = drag.ms - (performance.now() - drag.t0); clock(left / drag.ms); const n = Math.ceil(left / 1000); if (n <= 2 && n > 0 && n !== drag.beep) { drag.beep = n; beep(660, .07, 'square', .05); } if (left <= 0) end(); }
function end() { // time is up, or you let go
  if (!drag) return; const moved = s.f.path.length - 1; drag = null; clock(1);
  if (!pv.combos && moved <= 3) return putBack(); // a slip of the finger doesn't cost a turn
  play();
}
function putBack() { drag = null; clock(1); if (!s || !s.f || busy) return; while (E.undo(s)); follow(); hud(); }
cv.addEventListener('pointerdown', e => { if (busy) { fast = true; return; } if (!s || s.screen !== 'fight' || drag) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } const [x, y] = spot(e), hx = E.X(s.f.hero), hy = E.Y(s.f.hero); drag = { id: e.pointerId, ox: hx - x, oy: hy - y, t0: 0, ms: secs() * 1000 }; if (Math.hypot(x - hx, y - hy) < .75) drag.ox = drag.oy = 0; beep(300, .05, 'sine', .04); });
cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id || busy) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of evs.length ? evs : [e]) if (drag) go(q); });
function go(e) {
  let [x, y] = spot(e); x += drag.ox; y += drag.oy; const cl = v => Math.max(0, Math.min(5, v)); drag.ox += cl(x) - x; drag.oy += cl(y) - y; x = cl(x); y = cl(y); let any = false;
  for (let i = 0; i < 14; i++) {
    const h = s.f.hero, dx = x - E.X(h), dy = y - E.Y(h), ax = Math.abs(dx), ay = Math.abs(dy); if (Math.max(ax, ay) < .58) break;
    const r = E.step(s, ax >= ay ? h + Math.sign(dx) : h + 6 * Math.sign(dy)); if (r === 'far') break;
    if (!drag.t0) drag.t0 = performance.now(); any = true; beep(r === 'back' ? 260 : 420 + s.f.path.length % 12 * 14, .045, 'sine', .05);
  }
  if (any) { const n = pv ? pv.combos : 0; follow(); hud(); if (pv.combos > n) { note(pv.combos - 1); buzz(8); } }
}
cv.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) end(); });
cv.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) putBack(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && drag) putBack(); }); // a call or the lock screen never costs a turn
$('skill').onclick = () => { if (!busy && !drag && E.useSkill(s)) { [0, 2, 4].forEach((n, i) => setTimeout(() => note(n + 2), i * 70)); follow(); hud(); save(); } };
$('help').onclick = () => { if (!busy && !drag) howto(); };

/* ---------- playing a turn back ---------- */
const wait = ms => new Promise(r => setTimeout(r, fast ? ms * .3 : ms));
function shout(txt, el) { const p = $('pop'), r = (el || cv).getBoundingClientRect(); p.textContent = txt; p.style.top = r.top + (el ? r.height * .35 : C * 2.4) + 'px'; p.style.left = el ? r.left - 60 + 'px' : 0; p.style.right = el ? innerWidth - r.right - 60 + 'px' : 0; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
const foeEl = i => $('foes').children[i], kick = (i, c) => { const b = foeEl(i) && foeEl(i).querySelector('.pic'); if (!b) return; b.classList.remove('shake', 'lunge'); void b.offsetWidth; b.classList.add(c); };
async function play() {
  busy = true; fast = false; $('skill').disabled = true;
  const ghost = JSON.parse(JSON.stringify(s.f)), ev = E.strike(s), real = s.f; settled = JSON.stringify(s); save(); // the result is saved before the show starts
  s.f = ghost; ghost.path = [ghost.hero]; let gap = 330; $('takes').textContent = '';
  for (const e of ev) {
    if (e.t === 'pop') { for (const c of e.cells) { const v = view.get(grid[c]); if (v) v.die = true; burst(c, COL[e.k]); } float(e.cells, `+${e.v} ${WORD[e.k]}${e.k === 4 && e.v > 1 ? 's' : ''}`); if (e.combo > 1) shout(`${e.combo} combo ${x2(e.mult)}`); $('does').innerHTML = `<span class="gold">${e.combo} combo${e.combo > 1 ? 's ' + x2(e.mult) : ''}</span><br>${e.lucky ? 'Lucky match!' : NAMES[e.k] + ' ' + DOES[e.k]}`; note(e.combo - 1); buzz(12); await wait(gap); gap = Math.max(170, gap - 14); }
    if (e.t === 'fall') { const g = grid.slice(); e.moves.forEach(m => { if (m.from >= 0) g[E.at(E.X(m.c), m.from)] = null; }); e.moves.forEach(m => { let v = view.get(m.id); if (!v) { v = { k: m.k, x: E.X(m.c), y: m.from, a: 1, z: 1 }; view.set(m.id, v); } v.tx = E.X(m.c); v.ty = E.Y(m.c); g[m.c] = m.id; }); grid = g; await wait(300); }
    if (e.t === 'hit') {
      if (e.on) { shout(E.BONUS[e.on].text(E.power(s))); note(10); await wait(520); }
      const l = [e.sword && `${e.sword} sword`, e.bolt && `${e.bolt} lightning`, e.guard && `${e.guard} shield`, e.heal && `+${e.heal}`].filter(Boolean).join(', '); $('does').innerHTML = `<span class="gold">${e.combos} combo${e.combos === 1 ? '' : 's ' + x2(e.mult)}</span><br>${l || 'No damage'}`;
      setHp(e.php); $('guard').textContent = e.block ? `${e.block} shield` : ''; let any = false;
      foes(e.foes); e.loss.forEach((n, i) => { if (!n) return; any = true; kick(i, 'shake'); const d = document.createElement('div'); d.textContent = `-${n}`; d.style.cssText = 'position:absolute;top:18%;left:0;right:0;text-align:center;font:400 26px "Dela Gothic One",sans-serif;color:#fff;-webkit-text-stroke:6px #241829;paint-order:stroke fill;pointer-events:none'; foeEl(i).style.position = 'relative'; foeEl(i).append(d); setTimeout(() => d.remove(), 800); });
      if (any) { beep(220, .3, 'sawtooth', .16, 50); buzz(30); } await wait(any ? 720 : 200);
    }
    if (e.t === 'phase') { shout(e.text); beep(70, .7, 'sawtooth', .14, 160); foes(e.foes); kick(0, 'lunge'); await wait(1000); }
    if (e.t === 'held') { shout('Delayed!', foeEl(e.i)); kick(e.i, 'shake'); note(9); await wait(600); }
    if (e.t === 'mheal') { shout(`Heals ${e.n}`, foeEl(e.i)); foes(e.foes); beep(500, .3, 'sine', .08, 800); await wait(600); }
    if (e.t === 'attack') { kick(e.i, 'lunge'); await wait(160); flash = e.lost ? .5 : .15; beep(110, .35, 'sawtooth', .14, 45); shout(e.lost ? `-${e.lost}` : 'Blocked!'); $('takes').innerHTML = `Hit for ${e.raw}${e.lost < e.raw ? `<br><span class="good">Stopped ${e.raw - e.lost}</span>` : ''}`; if (e.lost) buzz([40, 30, 60]); setHp(e.php); $('guard').textContent = e.block ? `${e.block} shield` : ''; await wait(680); }
    if (e.t === 'win') { [0, 2, 4, 5, 7].forEach((n, i) => setTimeout(() => note(n), i * 90)); await wait(600); }
    if (e.t === 'lose') { beep(200, .9, 'sawtooth', .12, 40); await wait(800); }
  }
  s.f = real; settled = null; busy = false; sync(); if (s.screen === 'fight') hud(); else screen();
}

/* ---------- screens ---------- */
const over = $('over'), card = $('card');
function show(html, on) { card.innerHTML = html; over.classList.add('on'); over.scrollTop = 0; for (const k in on || {}) card.querySelectorAll(k).forEach(b => b.onclick = () => on[k](b)); }
const hide = () => over.classList.remove('on');
function begin(pick) { E.startFight(s, pick); save(); enter(); }
function enter() { hide(); scene(s.f.lead); $('foes').dataset.key = ''; sync(); size(); clock(1); hud(); }
const hearts = n => `<b class="${n < 25 ? 'bad' : 'good'}">${n} of ${E.HP} health</b>`;
function screen() {
  if (!s) return title();
  if (s.screen === 'fight') return enter();
  if (s.f) scene(s.f.lead);
  if (s.screen === 'choose') { const b = E.BOSS[s.boss]; scene(s.boss);
    show(`<h1>Hunt ${s.stage + 1} of 4</h1><p>You have ${hearts(s.php)}. At the end waits <b>${b.name}</b>. ${b.trick}</p>` + s.offers.map((o, i) => { const m = E.MON[o.id], r = E.RELICS[m.relic]; return `<button class="pick" data-i="${i}"><span>${BEAST.svg(o.id)}<span class="sm">${o.with.map(BEAST.svg).join('')}</span></span><span><h2>${m.name}</h2>${E.TRAIT[m.trait]}. With ${o.with.map(q => E.MON[q].name).join(' and ')}.<em>Prize: ${r.name}. ${r.text}</em></span></button>`; }).join(''), { '.pick': b => begin(s.offers[+b.dataset.i]) }); }
  if (s.screen === 'reward') { const r = E.RELICS[E.MON[s.f.lead].relic]; show(`<h1>You won</h1><p><b class="gold">${r.name}.</b> ${r.text}</p><p>You have ${hearts(s.f.php)}, and it carries into the next fight. Pick one:</p><div class="two"><button class="rest">Rest<small>+${Math.min(E.TUNE.rest, E.HP - s.f.php)} health</small></button><button class="train">Train<small>+10% damage for this run</small></button></div>`, { '.rest': () => { E.claim(s, true); save(); screen(); }, '.train': () => { E.claim(s, false); save(); screen(); } }); }
  if (s.screen === 'boss') { const b = E.BOSS[s.boss]; scene(s.boss); show(`<div style="height:170px">${BEAST.svg(s.boss)}</div><h1>${b.name}</h1><p>${b.trick}</p><p>You have ${hearts(s.php)} and ${s.relics.map(r => `<b class="gold">${E.RELICS[r].name}</b>`).join(', ')}.</p><button class="main">Start the fight</button>`, { '.main': () => begin(null) }); }
  if (s.screen === 'lost') { const back = Math.max(E.HP / 2, JSON.parse(s.snap).f.php); show(`<h1>${s.why.name} got you</h1><p>It hit for ${s.why.raw}${s.why.raw > s.why.lost ? `, and your shield stopped ${s.why.raw - s.why.lost}` : ' and you had no shield'}.</p><p>Trying again starts this same fight on the same board with ${back} health. You keep your prizes.</p><button class="main">Try this fight again</button><button class="new">New run</button>`, { '.main': () => { E.retry(s); save(); enter(); }, '.new': () => { s = null; save(); title(); } }); }
  if (s.screen === 'won') { if (!s.counted) { s.counted = true; meta.wins++; save(); } show(`<h1>${E.BOSS[s.boss].name} is down</h1><p>${s.stats.turns} turns. Best turn: ${s.stats.best} combos. Retries: ${s.stats.retries}.</p><p>Next run you get half a second less to move. The enemies stay the same.</p><button class="main">Hunt again</button>`, { '.main': () => { s = null; save(); title(); } }); }
}
function title() {
  s = null; scene('boar'); $('foes').innerHTML = ''; $('foes').dataset.key = ''; const heat = Math.min(4, meta.wins);
  show(`<h1>Longstride</h1><p>Plan one huge combo, then pull it off before the clock runs out.</p>${heat ? `<p class="gold"><b>Wins: ${meta.wins}. ${heat / 2} seconds less to move.</b></p>` : ''}<p><b>Pick your hunter</b></p>` + Object.entries(E.HUNTERS).map(([id, h]) => `<button class="pick" data-id="${id}">${BEAST.hunter(id)}<span><h2>${h.name}</h2>${h.rule}<em>${h.skill}: ${h.skillText}</em></span></button>`).join(''),
    { '.pick': b => { s = E.newRun(b.dataset.id, (Date.now() ^ (Math.random() * 1e9)) | 0, heat); save(); if (!meta.seen3) { meta.seen3 = true; howto(); } else screen(); } });
}
function howto() {
  const run = s && s.f, times = [6, 8, 10, 14];
  show(`<h1>How to play</h1><ol><li><b>Plan as long as you like.</b> The clock only starts when you move.</li><li><b>Drag your hunter</b> through the board. Every tile you pass swaps places with you. Letting go attacks.</li><li><b>Line up 3 or more</b> of a symbol, in as many groups as you can. Each extra group you plan adds 25% to everything.</li><li><b>End on a marked tile</b> to get its bonus.</li><li><b>Tap an enemy</b> to aim your swords at it. The label above it says when it attacks.</li></ol><div class="tiles">${NAMES.map((n, i) => `<div><canvas data-k="${i}" width="138" height="138"></canvas>${n}<br><span>${DOES[i]}</span></div>`).join('')}</div>${s && s.relics.length ? `<p><b>Your prizes</b></p>` + s.relics.map(r => `<p><b class="gold">${E.RELICS[r].name}.</b> ${E.RELICS[r].text}</p>`).join('') : ''}<button class="main">Got it</button><p><b>Seconds to move</b> (try a few and see what feels right)</p><div class="seg">${times.map(t => `<button class="t ${t === meta.time ? 'on' : ''}" data-t="${t}">${t}</button>`).join('')}</div><button class="snd">Sound: ${meta.sound ? 'on' : 'off'}</button>${run ? '<button class="new">Give up this run</button>' : ''}`,
    { '.main': () => { if (s && s.screen === 'fight') { hide(); hud(); } else screen(); }, '.t': b => { meta.time = +b.dataset.t; save(); card.querySelectorAll('.t').forEach(q => q.classList.toggle('on', q === b)); }, '.snd': b => { meta.sound = !meta.sound; b.textContent = `Sound: ${meta.sound ? 'on' : 'off'}`; save(); }, '.new': () => { s = null; save(); title(); } });
  card.querySelectorAll('canvas').forEach(c => { const g = c.getContext('2d'); g.translate(69, 66); gem(g, +c.dataset.k, 46); });
}

function boot(o) { load(); if (o && o.s && !s && o.s.v === 3) { s = o.s; meta = o.meta; } if (s && s.screen === 'fight') while (E.undo(s)); size(); screen(); requestAnimationFrame(draw); }
addEventListener('resize', size); document.addEventListener('contextmenu', e => e.preventDefault());
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(state);
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
window.DEV = { get s() { return s; }, set s(v) { s = v; screen(); }, get busy() { return busy; }, get drag() { return drag; }, E };
}

{
const E = LS, $ = id => document.getElementById(id), KEY = 'longstride1';
const COL = ['#ff7d33', '#ffd23f', '#4b95ff', '#ff78ad', '#a873ff', '#8d8794'], EDGE = ['#c74a12', '#d59a10', '#2362c9', '#d43f7c', '#7440cf', '#5c5763'];
const NAMES = ['Sword', 'Lightning', 'Shield', 'Heart', 'Star'];
const DOES = ['most damage', 'damage, ignores armour', 'blocks the hit', 'heals you', 'charges your skill'];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let s = null, meta = { wins: 0, seen: false, sound: true }, busy = false, fast = false;

/* ---------- saving ---------- */
let settled = null; // while a turn is being shown, saves use its real result
const state = () => settled ? { s: JSON.parse(settled), meta } : { s, meta };
function save() { try { localStorage.setItem(KEY, JSON.stringify(state())); } catch (e) { } }
function load() { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.meta) { meta = Object.assign(meta, o.meta); if (o.s && o.s.v === 2) s = o.s; } } catch (e) { } }

/* ---------- sound ---------- */
let ac; const NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
function beep(f, d, type, v, to) { if (!meta.sound) return; try { ac = ac || new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v || .14, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
const note = n => { const f = 392 * Math.pow(2, NOTE[Math.min(n, NOTE.length - 1)] / 12); beep(f, .32, 'triangle', .17); beep(f * 2, .2, 'sine', .07); };
const buzz = n => { try { navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(n); } catch (e) { } };

/* ---------- board view ---------- */
const cv = $('board'), cx = cv.getContext('2d'); let C = 60, dpr = 1, view = new Map(), grid = [], parts = [], floats = [], pv = null, flash = null, need = true;
function size() {
  const app = $('app'), fixed = $('plan').offsetHeight + $('me').offsetHeight + $('keys').offsetHeight;
  const w = Math.floor(Math.min(app.clientWidth - 16, app.clientHeight - fixed - 122)); C = Math.max(40, Math.floor(w / 6)); dpr = Math.min(3, devicePixelRatio || 1);
  cv.style.width = cv.style.height = C * 6 + 'px'; cv.width = cv.height = C * 6 * dpr; need = true;
}
function sync() { view = new Map(); grid = []; if (!s || !s.f) return; s.f.board.forEach((t, i) => { grid[i] = t.id; view.set(t.id, { k: t.k, x: E.X(i), y: E.Y(i), tx: E.X(i), ty: E.Y(i), a: 1, z: 1 }); }); need = true; }
function follow() { s.f.board.forEach((t, i) => { grid[i] = t.id; const v = view.get(t.id); if (v) { v.k = t.k; v.tx = E.X(i); v.ty = E.Y(i); } }); need = true; }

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
function gem(g, k, r) { g.save(); g.translate(0, r * .13); shape(g, k, r); g.lineJoin = 'round'; g.fillStyle = EDGE[k]; g.fill(); g.restore(); shape(g, k, r); g.fillStyle = COL[k]; g.fill(); if (k < 5) icon(g, k, r * .78); else { g.beginPath(); g.moveTo(-r * .4, -r * .9); g.lineTo(-r * .05, -r * .1); g.lineTo(-r * .4, r * .7); g.moveTo(-r * .05, -r * .1); g.lineTo(r, 0); g.strokeStyle = '#5c5763'; g.lineWidth = r * .13; g.stroke(); } }

function hatch(x, y, col, gap) { cx.save(); cx.beginPath(); cx.rect(x, y, C, C); cx.clip(); cx.strokeStyle = col; cx.lineWidth = C * .1; cx.beginPath(); for (let i = -C; i < C * 2; i += C * gap) { cx.moveTo(x + i, y + C); cx.lineTo(x + i + C, y); } cx.stroke(); cx.restore(); }
let T = 0;
function draw(t) {
  requestAnimationFrame(draw); const dt = Math.min(50, t - T || 16); T = t; let live = false;
  for (const [id, v] of view) { const q = 1 - Math.pow(v.k === 9 ? .0000001 : .000004, dt / 1000); if (Math.abs(v.tx - v.x) + Math.abs(v.ty - v.y) > .004) { v.x += (v.tx - v.x) * q; v.y += (v.ty - v.y) * q; live = true; } else { v.x = v.tx; v.y = v.ty; } if (v.die) { v.a -= dt / 170; v.z += dt / 420; live = true; if (v.a <= 0) view.delete(id); } }
  if (parts.length || floats.length) live = true;
  if (!need && !live && !flash && !(s && s.f)) return; need = false;
  const g = cx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, C * 6, C * 6); if (!s || !s.f) return;
  const f = s.f, it = f.intent, pulse = .5 + .5 * Math.sin(t / 260);
  for (let i = 0; i < 36; i++) {
    const x = E.X(i) * C, y = E.Y(i) * C; g.fillStyle = (E.X(i) + E.Y(i)) % 2 ? '#35243d' : '#2e1f36'; g.fillRect(x, y, C, C);
    if (it && it.cells.includes(i)) {
      { g.fillStyle = `rgba(255,40,64,${.34 + .14 * pulse})`; g.fillRect(x, y, C, C); hatch(x, y, 'rgba(255,90,105,.55)', .5);
        g.strokeStyle = '#ff4d60'; g.lineWidth = 3; g.beginPath(); // outline only the edge of the danger area
        const on = (a, b) => a >= 0 && b >= 0 && a < 6 && b < 6 && it.cells.includes(E.at(a, b)), a = E.X(i), b = E.Y(i);
        if (!on(a, b - 1)) { g.moveTo(x, y + 1.5); g.lineTo(x + C, y + 1.5); } if (!on(a, b + 1)) { g.moveTo(x, y + C - 1.5); g.lineTo(x + C, y + C - 1.5); } if (!on(a - 1, b)) { g.moveTo(x + 1.5, y); g.lineTo(x + 1.5, y + C); } if (!on(a + 1, b)) { g.moveTo(x + C - 1.5, y); g.lineTo(x + C - 1.5, y + C); } g.stroke(); }
    }
    if (it && it.gold && it.gold.includes(i)) { g.fillStyle = `rgba(255,225,77,${.5 + .25 * pulse})`; g.fillRect(x, y, C, C); g.strokeStyle = '#ffe14d'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, C - 4, C - 4); }
  }
  if (flash) { g.fillStyle = `rgba(255,255,255,${flash.a})`; for (const c of flash.cells) g.fillRect(E.X(c) * C, E.Y(c) * C, C, C); flash.a -= dt / 260; if (flash.a <= 0) flash = null; }
  const lit = new Set(); if (pv && !busy) pv.groups.forEach(q => q.cells.forEach(c => lit.add(grid[c])));
  if (!busy && f.path.length > 1) { const p = f.path.slice(-9); g.lineWidth = C * .1; g.lineCap = 'round'; for (let i = 1; i < p.length; i++) { g.strokeStyle = `rgba(255,255,255,${.85 * (i + 9 - p.length) / 9})`; g.beginPath(); g.moveTo((E.X(p[i - 1]) + .5) * C, (E.Y(p[i - 1]) + .5) * C); g.lineTo((E.X(p[i]) + .5) * C, (E.Y(p[i]) + .5) * C); g.stroke(); } }
  let hero = null; const R = C * .36;
  for (const [id, v] of view) {
    if (v.k === 9) { hero = v; continue; }
    g.save(); g.beginPath(); g.rect(0, 0, C * 6, C * 6); g.clip(); g.translate((v.x + .5) * C, (v.y + .47) * C); g.globalAlpha = Math.max(0, v.a);
    let z = v.z; if (lit.has(id)) { z *= 1.06 + .05 * pulse; g.save(); g.scale(z * 1.17, z * 1.17); shape(g, v.k, R); g.fillStyle = '#fff'; g.fill(); g.restore(); }
    g.scale(z, z); gem(g, v.k, R);
    if (it && it.mute === v.k) { g.globalAlpha *= .72; shape(g, v.k, R * 1.02); g.fillStyle = '#2e1f36'; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(-R * .6, R * .6); g.lineTo(R * .6, -R * .6); g.stroke(); }
    g.restore();
  }
  for (const c of Object.keys(f.fire)) { const x = (E.X(c) + .5) * C, y = (E.Y(c) + 1) * C - 3, h = C * (.3 + .05 * Math.sin(t / 90 + +c)); for (const [w, q, col] of [[.42, 1, '#ff5a1f'], [.22, .62, '#ffe14d']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x - C * w, y); g.quadraticCurveTo(x - C * w * .9, y - h * q * .5, x - C * w * .4, y - h * q * .8); g.lineTo(x - C * w * .2, y - h * q * .4); g.lineTo(x, y - h * q * 1.3); g.lineTo(x + C * w * .3, y - h * q * .45); g.lineTo(x + C * w * .6, y - h * q * .8); g.quadraticCurveTo(x + C * w, y - h * q * .3, x + C * w, y); g.fill(); } }
  if (it && it.weak) it.weak.forEach(c => { if (it.done.includes(c)) return; const x = (E.X(c) + .5) * C, y = (E.Y(c) + .5) * C, r = C * .46; g.strokeStyle = '#fff'; g.lineWidth = 4 + pulse * 2; g.beginPath(); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; g.moveTo(x + Math.cos(a + .35) * r, y + Math.sin(a + .35) * r); g.arc(x, y, r, a + .35, a + 1.22); } g.stroke(); g.strokeStyle = '#241829'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - r * .1, y - r * .9); g.lineTo(x + r * .14, y - r * .4); g.lineTo(x - r * .14, y); g.lineTo(x + r * .16, y + r * .4); g.lineTo(x, y + r * .9); g.stroke(); });
  if (hero) {
    const [a, b] = BEAST.tint(s.hunter), bad = pv && !busy && (pv.tooHurt || pv.end <= 0 || t < ouch), r = C * .43;
    g.save(); g.translate((hero.x + .5) * C, (hero.y + .5) * C); if (drag) g.scale(1.14, 1.14);
    g.fillStyle = bad ? '#ff3b4e' : '#fff'; g.beginPath(); g.arc(0, 0, r * 1.12, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.arc(0, 0, r * .94, 0, 7); g.fill();
    g.fillStyle = b; g.beginPath(); g.arc(0, 0, r * .94, .35, Math.PI - .35); g.fill();
    g.fillStyle = '#ffd9bd'; g.beginPath(); g.arc(0, 0, r * .62, 0, 7); g.fill(); g.fillStyle = '#3b2433'; g.beginPath(); g.arc(0, -r * .08, r * .64, Math.PI, 0); g.lineTo(r * .3, -r * .3); g.lineTo(r * .02, -r * .06); g.lineTo(-r * .3, -r * .28); g.closePath(); g.fill();
    g.fillStyle = '#241829'; for (const q of [-1, 1]) { g.beginPath(); if (bad) { g.rect(q * r * .24 - r * .1, r * .1, r * .2, r * .07); } else g.arc(q * r * .24, r * .12, r * .085, 0, 7); g.fill(); } g.restore();
  }
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .0009 * dt; p.l -= dt; g.globalAlpha = Math.max(0, p.l / 420); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1; parts = parts.filter(p => p.l > 0);
  for (const p of floats) { p.l -= dt; p.y -= dt * .02; g.globalAlpha = Math.max(0, Math.min(1, p.l / 250)); g.font = `800 ${C * p.z}px "M PLUS Rounded 1c",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#241829'; const w = g.measureText(p.txt).width / 2 + 4, x = Math.max(w, Math.min(C * 6 - w, p.x)); g.strokeText(p.txt, x, p.y); g.fillStyle = p.c; g.fillText(p.txt, x, p.y); } g.globalAlpha = 1; floats = floats.filter(p => p.l > 0);
}
let ouch = 0;
function float(cells, txt, c, z, l) { const n = cells.length; floats.push({ x: cells.reduce((a, q) => a + E.X(q) + .5, 0) / n * C, y: cells.reduce((a, q) => a + E.Y(q) + .5, 0) / n * C, txt, c, z: z || .36, l: l || 900 }); }
const WORD = ['damage', 'damage', 'shield', 'health', 'star'], x2 = n => '×' + (+n.toFixed(2));
const setHp = (now, ghost) => { $('php').firstElementChild.style.transform = `scaleX(${now / E.HP})`; $('php').lastElementChild.textContent = ghost || `${now} / ${E.HP}`; };
function burst(c, col) { if (calm) return; for (let i = 0; i < 6; i++) { const a = Math.random() * 7, v = .05 + Math.random() * .16; parts.push({ x: (E.X(c) + .5) * C, y: (E.Y(c) + .5) * C, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .1, r: 2 + Math.random() * 4, l: 420, c: col }); } }

/* ---------- words and bars ---------- */
function hud() {
  if (!s || !s.f) return; const f = s.f, m = E.foe(s), it = f.intent; pv = E.preview(s);
  $('mname').textContent = m.name; $('mhp').firstChild.style.transform = `scaleX(${f.hp / f.max})`; $('mnum').textContent = `${f.hp} / ${f.max}`;
  $('trick').textContent = f.stagger ? 'It is reeling! +50% damage this turn.' : f.boss && f.phase ? m.phases[f.phase] + '. ' + m.late[f.phase - 1] : m.trick;
  if (!busy) setHp(Math.max(0, f.php - pv.red), pv.red ? `${Math.max(0, f.php - pv.red)} / ${E.HP}  (red: -${pv.red})` : '');
  $('guard').textContent = (f.block ? `${f.block} shield  ` : '') + (f.brace ? 'Braced' : f.free ? "Red can't hurt you" : '');
  const n = E.need(s), h = E.HUNTERS[s.hunter], ready = f.sparks >= n; $('skill').querySelector('b').textContent = ready ? h.skill : `${h.skill} ${f.sparks}/${n}`; $('skill').querySelector('i').style.transform = `scaleX(${f.sparks / n})`; $('skill').disabled = busy || !ready; $('skill').classList.toggle('ready', ready && !busy);
  const moved = f.path.length > 1; $('undo').disabled = busy || !moved; $('reset').disabled = busy || !moved && !f.undone; $('reset').textContent = !moved && f.undone ? 'Put it back' : 'Start over'; $('strike').disabled = busy || pv.tooHurt;
  if (busy) return;
  const l2 = [pv.dmg && `${pv.dmg} damage`, pv.guard && `${pv.guard} shield`, pv.heal && `+${pv.heal} health`, pv.spark && `${pv.spark} star${pv.spark > 1 ? 's' : ''}`].filter(Boolean).join(', ');
  if (pv.tooHurt) $('does').innerHTML = '<span class="bad">The red would finish you.</span><br>Take some steps back.';
  else if (!moved && !pv.combos) $('does').innerHTML = (it.windup ? 'Match over the cracks.' : it.gold ? 'End on gold: +50% damage' : s.stats.turns < 2 ? 'Drag your hunter anywhere.' : 'Your move. Take your time.') + `<br><span class="bad">Red: -${E.redCost(s)} health a step</span>`;
  else $('does').innerHTML = `<span class="gold">${pv.combos} combo${pv.combos === 1 ? '' : 's'}${pv.combos > 1 ? ' ' + x2(pv.mult) : ''}</span>${pv.kill ? ' <span class="good">finishes it!</span>' : ''}<br>${l2 || 'No matches yet'}`;
  const top = pv.breaks ? '<span class="good">You break it!</span>' : pv.stun ? '<span class="good">You stun it!</span>' : it.windup === 2 ? `Winding up: ${it.dmg}` : `${it.windup ? it.name : 'Hits'} for ${it.dmg}`;
  $('takes').innerHTML = pv.tooHurt ? '' : `${top}<br>` + (pv.end <= 0 ? '<span class="bad">You would fall</span>' : `<span class="${pv.end < f.php ? 'bad' : 'good'}">You end on ${pv.end}</span>`);
  need = true;
}
function scene(id) { const [a, b] = BEAST.sky(id); $('arena').style.setProperty('--sky', a); $('arena').style.setProperty('--sky2', b); $('beast').innerHTML = BEAST.svg(id); }

/* ---------- dragging: no timer, and lifting your finger never ends the turn ---------- */
let drag = null;
const spot = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / C - .5, (e.clientY - r.top) / C - .5]; };
cv.addEventListener('pointerdown', e => { if (busy) { fast = true; return; } if (!s || s.screen !== 'fight') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } const [x, y] = spot(e), hx = E.X(s.f.hero), hy = E.Y(s.f.hero); drag = { id: e.pointerId, ox: hx - x, oy: hy - y }; if (Math.hypot(x - hx, y - hy) < .7) drag.ox = drag.oy = 0; beep(300, .05, 'sine', .04); need = true; });
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || busy) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const q of evs.length ? evs : [e]) go(q);
});
function go(e) {
  let [x, y] = spot(e); const red0 = pv ? pv.red : 0; x += drag.ox; y += drag.oy; const cl = v => Math.max(0, Math.min(5, v)); drag.ox += cl(x) - x; drag.oy += cl(y) - y; x = cl(x); y = cl(y); let any = false;
  for (let i = 0; i < 14; i++) {
    const h = s.f.hero, dx = x - E.X(h), dy = y - E.Y(h), ax = Math.abs(dx), ay = Math.abs(dy); if (Math.max(ax, ay) < .6) break;
    const px = Math.sign(dx), py = Math.sign(dy), tries = [], put = (a, b) => { const X = E.X(h) + a, Y = E.Y(h) + b; if ((a || b) && X >= 0 && Y >= 0 && X < 6 && Y < 6) tries.push(E.at(X, Y)); };
    if (E.has(s, 'wing') && ax > .5 && ay > .5) put(px, py); if (ax >= ay) { put(px, 0); if (ay > .6) put(0, py); } else { put(0, py); if (ax > .6) put(px, 0); }
    let r = 'far'; for (const c of tries) { r = E.step(s, c); if (r === 'ok' || r === 'back') break; }
    if (r !== 'ok' && r !== 'back') break;
    any = true; s.f.undone = null; beep(r === 'back' ? 260 : 420 + s.f.path.length % 12 * 14, .045, 'sine', .05);
  }
  if (any) { const n = pv ? pv.combos : 0; follow(); hud(); if (pv.red > red0) { float([s.f.hero], `-${pv.red - red0}`, '#ff8791', .42, 700); ouch = T + 260; beep(140, .14, 'square', .07, 80); buzz(18); } if (pv.combos > n) { note(pv.combos - 1); buzz(8); } }
}
const drop = e => { if (drag && e.pointerId === drag.id) { drag = null; need = true; if (s && s.f) save(); } };
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);

$('undo').onclick = () => { if (!busy && (s.f.undone = null, true) && E.undo(s)) { follow(); hud(); save(); } };
$('reset').onclick = () => { // one slip shouldn't lose a long plan, so this can be put back
  if (busy) return; const f = s.f; if (f.path.length > 1) { f.undone = f.path.slice(); while (E.undo(s)); } else if (f.undone) { for (const c of f.undone.slice(1)) E.step(s, c); f.undone = null; } follow(); hud(); save(); };
$('skill').onclick = () => { if (!busy && E.useSkill(s)) { [0, 2, 4].forEach((n, i) => setTimeout(() => note(n + 2), i * 70)); follow(); hud(); save(); } };
$('mute').onclick = () => { meta.sound = !meta.sound; $('mute').textContent = meta.sound ? 'Sound' : 'Muted'; save(); };
$('help').onclick = () => { if (!busy) howto(); };
$('strike').onclick = () => { if (!busy) play(); };

/* ---------- playing a turn back ---------- */
const wait = ms => new Promise(r => setTimeout(r, fast ? ms * .3 : ms));
function shout(txt, y) { const p = $('pop'), r = cv.getBoundingClientRect(); p.textContent = txt; p.style.top = r.top + (y === undefined ? C * 2.4 : y) + 'px'; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
const kick = (c) => { const b = $('beast'); b.classList.remove('shake', 'lunge'); void b.offsetWidth; b.classList.add(c); };
async function play() {
  if (pv && pv.tooHurt) return; const max = s.f.max; drag = null; busy = true; fast = false; hud();
  const ghost = JSON.parse(JSON.stringify(s.f)); const ev = E.strike(s), real = s.f; settled = JSON.stringify(s); save(); // the result is saved before the show starts
  s.f = ghost; s.f.path = [ghost.hero]; ghost.fire = ghost.fire || {};
  let gap = 330;
  for (const e of ev) {
    if (e.t === 'burn') { setHp(e.php); shout(`Red: -${e.n}`); beep(180, .3, 'sawtooth', .08, 70); await wait(480); }
    if (e.t === 'pop') { for (const c of e.cells) { const v = view.get(grid[c]); if (v) v.die = true; burst(c, COL[e.k]); } float(e.cells, e.mute ? 'silenced' : `+${e.v} ${WORD[e.k]}${e.k === 4 && e.v > 1 ? 's' : ''}`, '#fff'); if (e.combo > 1) shout(`${e.combo} combo ${x2(e.mult)}`); $('does').innerHTML = `<span class="gold">${e.combo} combo${e.combo > 1 ? 's ' + x2(e.mult) : ''}</span><br>${e.lucky ? 'Lucky match!' : NAMES[e.k] + ': ' + DOES[e.k]}`; if (e.mute) beep(120, .15, 'square', .05); else note(e.combo - 1); buzz(12); await wait(gap); gap = Math.max(170, gap - 12); }
    if (e.t === 'crack') { ghost.intent.done.push(e.c); burst(e.c, '#fff'); beep(900, .2, 'square', .07, 200); }
    if (e.t === 'stones') e.cells.forEach(c => { const v = view.get(grid[c]); if (v) v.die = true; burst(c, '#8d8794'); });
    if (e.t === 'fall') { const g = grid.slice(); e.moves.forEach(m => { if (m.from >= 0) g[E.at(E.X(m.c), m.from)] = null; }); e.moves.forEach(m => { let v = view.get(m.id); if (!v) { v = { k: m.k, x: E.X(m.c), y: m.from, a: 1, z: 1 }; view.set(m.id, v); } v.tx = E.X(m.c); v.ty = E.Y(m.c); g[m.c] = m.id; }); grid = g; await wait(300); }
    if (e.t === 'hit') {
      if (e.dmg) { kick('shake'); shout(String(e.dmg), -C * 2.1); beep(220, .3, 'sawtooth', .16, 50); buzz(30); }
      $('mhp').firstChild.style.transform = `scaleX(${e.hp / max})`; $('mnum').textContent = `${e.hp} / ${max}`; setHp(e.php); $('guard').textContent = e.block ? `${e.block} shield` : '';
      $('does').innerHTML = `<span class="gold">${e.combos} combo${e.combos === 1 ? '' : 's ' + x2(e.mult)}</span><br>${e.dmg} damage${e.guard ? `, ${e.guard} shield` : ''}${e.heal ? `, +${e.heal} health` : ''}`; $('takes').textContent = ''; await wait(700);
    }
    if (e.t === 'mheal') { shout(`It heals ${e.n}`, -C * 2.1); $('mhp').firstChild.style.transform = `scaleX(${e.hp / max})`; $('mnum').textContent = `${e.hp} / ${max}`; await wait(600); }
    if (e.t === 'broken') { shout('Broken!', -C * 2.1); kick('shake'); note(9); await wait(700); }
    if (e.t === 'stun') { shout('Stunned!', -C * 2.1); kick('shake'); note(9); await wait(700); }
    if (e.t === 'winding') { shout('Winding up', -C * 2.1); beep(80, .5, 'sawtooth', .1, 180); await wait(600); }
    if (e.t === 'attack') { kick('lunge'); await wait(160); flash = { cells: [...Array(36).keys()], a: .55 }; beep(110, .35, 'sawtooth', .14, 45); shout(e.lost ? `-${e.lost}` : 'Blocked!'); $('takes').innerHTML = `Hit for ${e.raw}<br>${e.lost < e.raw ? `<span class="good">Shield stopped ${e.raw - e.lost}</span>` : ''}`; if (e.lost) buzz([40, 30, 60]); setHp(e.php); $('guard').textContent = e.block ? `${e.block} shield` : ''; await wait(760); }
    if (e.t === 'stone') { const v = view.get(grid[e.c]); if (v) v.die = true; view.set(e.id, { k: 5, x: E.X(e.c), y: E.Y(e.c) - 1, tx: E.X(e.c), ty: E.Y(e.c), a: 1, z: 1 }); grid[e.c] = e.id; beep(90, .15, 'square', .07); await wait(90); }
    if (e.t === 'phase') { shout('It changes'); beep(70, .7, 'sawtooth', .14, 160); kick('lunge'); await wait(800); }
    if (e.t === 'win') { [0, 2, 4, 5, 7].forEach((n, i) => setTimeout(() => note(n), i * 90)); await wait(700); }
    if (e.t === 'lose') { beep(200, .9, 'sawtooth', .12, 40); await wait(800); }
  }
  s.f = real; settled = null; busy = false; sync(); if (s.screen === 'fight') hud(); else screen();
}

/* ---------- screens ---------- */
const over = $('over'), card = $('card');
function show(html, on) { card.innerHTML = html; over.classList.add('on'); over.scrollTop = 0; for (const k in on || {}) card.querySelectorAll(k).forEach(b => b.onclick = () => on[k](b)); }
const hide = () => over.classList.remove('on');
function begin(id, boss) { E.startFight(s, id, boss); save(); enter(); }
function enter() { hide(); scene(s.f.mon); sync(); size(); hud(); }
function screen() {
  if (!s) return title();
  if (s.screen === 'fight') return enter();
  if (s.f) scene(s.f.mon);
  if (s.screen === 'choose') { const b = E.BOSS[s.boss]; scene(s.boss);
    show(`<h1>Hunt ${s.stage + 1} of 4</h1><p>At the end: <b>${b.name}</b>. ${b.trick} Pick the hunt whose prize helps you most.</p>` + s.offers.map(id => { const m = E.MON[id], r = E.RELICS[m.relic]; return `<button class="pick" data-id="${id}">${BEAST.svg(id)}<span><h2>${m.name}</h2>${m.trick}<em>Prize: ${r.name}. ${r.text}</em></span></button>`; }).join(''), { '.pick': b => begin(b.dataset.id) }); }
  if (s.screen === 'reward') { const r = E.RELICS[E.MON[s.f.mon].relic]; show(`<h1>You got it</h1><p class="big gold" style="font-size:24px">${r.name}</p><p>${r.text} It lasts for the rest of this run.</p><button class="main">Keep going</button>`, { '.main': () => { E.claim(s); save(); screen(); } }); }
  if (s.screen === 'boss') { const b = E.BOSS[s.boss]; scene(s.boss); show(`<div style="height:170px">${BEAST.svg(s.boss)}</div><h1>${b.name}</h1><p>${b.trick} It changes twice as you wear it down.</p><p>You carry: ${s.relics.map(r => `<b class="gold">${E.RELICS[r].name}</b>`).join(', ')}.</p><button class="main">Start the fight</button>`, { '.main': () => begin(s.boss, true) }); }
  if (s.screen === 'lost') show(`<h1>${s.why.name} got you</h1><p>It hit for ${s.why.raw}${s.why.raw > s.why.lost ? `, and your shield stopped ${s.why.raw - s.why.lost}` : ' and you had no shield'}.${s.why.red ? ` Red tiles cost you ${s.why.red} that turn.` : ''} ${E.foe(s).name} had ${s.f.hp} of ${s.f.max} health left.</p><p>Trying again starts this same fight on the same board. You keep all your prizes.</p><button class="main">Try this fight again</button><button class="new">New run</button>`, { '.main': () => { E.retry(s); save(); enter(); }, '.new': () => { s = null; save(); title(); } });
  if (s.screen === 'won') { if (!s.counted) { s.counted = true; meta.wins++; save(); } show(`<h1>${E.foe(s).name} is down</h1><p>${s.stats.turns} turns. Best turn: ${s.stats.best} combos. Retries: ${s.stats.retries}.</p><p>Next run, red tiles hurt a little more. The monsters stay the same.</p><button class="main">Hunt again</button>`, { '.main': () => { s = null; save(); title(); } }); }
}
function title() {
  s = null; scene('boar'); const heat = Math.min(3, meta.wins);
  show(`<h1>Longstride</h1><p>Move as far as you like, plan one huge combo, then strike. Just watch the red tiles.</p>${heat ? `<p class="gold"><b>Wins: ${meta.wins}. Red tiles hurt ${heat} more.</b></p>` : ''}<p><b>Pick your hunter</b></p>` + Object.entries(E.HUNTERS).map(([id, h]) => `<button class="pick" data-id="${id}">${BEAST.hunter(id)}<span><h2>${h.name}</h2>${h.rule}<em>${h.skill}: ${h.skillText}</em></span></button>`).join(''),
    { '.pick': b => { s = E.newRun(b.dataset.id, (Date.now() ^ (Math.random() * 1e9)) | 0, heat); save(); if (!meta.seen2) { meta.seen2 = true; howto(); } else screen(); } });
}
function howto() {
  show(`<h1>How to play</h1><ol><li><b>Drag your hunter</b> as far as you like. Every tile you pass swaps places with you. No timer, no step limit, and lifting your finger is fine.</li><li><b>Line up 3 or more</b> of a symbol. Every extra group you plan adds 25% to your damage, shield and healing. Lucky ones that fall in add 10%.</li><li><b>Red tiles hurt</b> each time you step on one. Backing up or tapping Undo gives the health back.</li><li><b>Tap Strike.</b> You heal, then your shield goes up, then you attack, then the monster hits. It hits <b>every turn</b>.</li></ol><div class="tiles">${NAMES.map((n, i) => `<div><canvas data-k="${i}" width="138" height="138"></canvas>${n}<br><span style="font-weight:500">${DOES[i]}</span></div>`).join('')}</div>${s && s.relics.length ? `<p><b>Your prizes</b></p>` + s.relics.map(r => `<p><b class="gold">${E.RELICS[r].name}.</b> ${E.RELICS[r].text}</p>`).join('') : ''}<button class="main">Got it</button>${s && s.f ? '<button class="new">Give up this run</button>' : ''}`,
    { '.main': () => { if (s && s.screen === 'fight') hide(); else screen(); }, '.new': () => { s = null; save(); title(); } });
  card.querySelectorAll('canvas').forEach(c => { const g = c.getContext('2d'); g.translate(69, 66); gem(g, +c.dataset.k, 46); });
}

function boot(o) { load(); if (o && o.s && !s) { s = o.s; meta = o.meta; } $('mute').textContent = meta.sound ? 'Sound' : 'Muted'; size(); screen(); requestAnimationFrame(draw); }
addEventListener('resize', () => { size(); }); document.addEventListener('contextmenu', e => e.preventDefault());
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(state);
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
window.DEV = { get s() { return s; }, set s(v) { s = v; screen(); }, get busy() { return busy; }, E };
}

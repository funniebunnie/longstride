/* Longstride rules engine. No drawing here, so it can also run in node for balance tests. */
(function (root) {
  const W = 6, H = 6, N = W * H;
  const BLADE = 0, BOLT = 1, GUARD = 2, HEART = 3, SPARK = 4, HERO = 9;
  const PER = [4, 2, 2.6, 0.9, 1]; // value of each tile in a match: sword, lightning, shield, heart, star
  const HP = 60;

  /* ---------- random numbers that live in the save ---------- */
  function rnd(s) {
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const ri = (s, n) => Math.floor(rnd(s) * n);
  function shuffle(s, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(s, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const at = (x, y) => y * W + x, X = i => i % W, Y = i => Math.floor(i / W);

  /* ---------- hunters and prizes ---------- */
  const HUNTERS = {
    kestrel: { name: 'Kestrel', rule: '+2% damage for every point of health you are missing.', need: 8, skill: 'Second wind', skillText: '+5 seconds this turn.' },
    bram: { name: 'Bram', rule: 'Shields also hit your target, half as hard. Up to 25 unused shield carries over.', need: 10, skill: 'Brace', skillText: 'Enemy attacks do nothing this turn.' },
    wren: { name: 'Wren', rule: 'Groups of exactly 4 count as 2 combos.', need: 10, skill: 'Repaint', skillText: 'Turns every star into a sword.' }
  };
  const RELICS = {
    stride: { name: 'Boar tendon', text: 'Every enemy waits 1 extra turn before its first attack.' },
    wing: { name: 'Moth wing', text: '+2 seconds to move, every turn.' },
    hammer: { name: 'Stone hammer', text: 'Match 5 or more swords in one group to make your target wait 1 more turn.' },
    cinder: { name: 'Cinder charm', text: 'Bonus tiles are twice as strong.' },
    pearl: { name: 'Pearl shell', text: 'Start every turn with 6 shield.' },
    eye: { name: 'Owl eye', text: 'Your skill needs 4 fewer stars.' },
    claw: { name: 'Bear claw', text: 'Your biggest sword group each turn counts double.' },
    fang: { name: 'Eel fang', text: 'Each combo you plan adds 35% instead of 25%.' }
  };
  const BONUS = { // stop on one of these to get it
    power: { k: BLADE, n: 1, text: a => `+${50 * a}% damage`, tag: a => `+${50 * a}%` },
    wall: { k: GUARD, text: a => `${1 + a}x shield`, tag: a => `x${1 + a}` },
    herb: { k: HEART, text: a => `+${10 * a} health`, tag: a => `+${10 * a}` },
    star: { k: SPARK, text: a => `+${4 * a} stars`, tag: a => `+${4 * a}` },
    slow: { k: -1, text: a => `enemies wait ${a} more turn${a > 1 ? 's' : ''}`, tag: () => 'Wait' }
  };

  /* ---------- enemies: each has one trait that changes how you should match ---------- */
  const TRAIT = {
    brute: 'Slow, but hits hard', heal: 'Heals its group', shell: 'Swords do half', ward: 'Lightning does half',
    grow: 'Hits harder each time', guard: 'Others take half damage', slam: '6 combos delay it', combo: 'Under 5 combos does half'
  };
  const MON = {
    boar: { name: 'Bramble boar', hp: 1.1, dmg: 2.7, every: 3, trait: 'brute', relic: 'stride' },
    moth: { name: 'Glass moth', hp: 0.8, dmg: 1.1, every: 2, trait: 'heal', relic: 'wing' },
    tortoise: { name: 'Stoneback', hp: 0.85, dmg: 1.8, every: 2, trait: 'shell', relic: 'hammer' },
    lynx: { name: 'Ember lynx', hp: 0.8, dmg: 0.6, every: 1, trait: 'grow', relic: 'cinder' },
    crab: { name: 'Tide crab', hp: 0.9, dmg: 1.3, every: 2, trait: 'guard', relic: 'pearl' },
    owl: { name: 'Night owl', hp: 0.9, dmg: 1.8, every: 2, trait: 'ward', relic: 'eye' },
    bear: { name: 'Frost bear', hp: 1.2, dmg: 2.9, every: 3, trait: 'slam', relic: 'claw' },
    eel: { name: 'Sand eel', hp: 0.85, dmg: 1.8, every: 2, trait: 'combo', relic: 'fang' }
  };
  const BOSS = {
    stag: { name: 'Thunderhorn', trick: 'Lightning barely hurts it at first. Later it calls for help, then winds up a huge slam.',
      phases: [{ trait: 'ward', dmg: 1.7, every: 2 }, { trait: 'shell', dmg: 1.4, every: 2, call: ['lynx', 'owl'], text: 'It calls for help' }, { trait: 'slam', dmg: 2.8, every: 3, text: 'It is furious' }] },
    queen: { name: 'The Mire Queen', trick: 'Small combos barely hurt her. Later she calls guards, then hits harder every single turn.',
      phases: [{ trait: 'combo', dmg: 1.7, every: 2 }, { trait: 'heal', dmg: 1.4, every: 2, call: ['crab', 'eel'], text: 'She calls her guards' }, { trait: 'grow', dmg: 1, every: 1, text: 'She loses her temper' }] }
  };
  const TUNE = { hp: [120, 180, 250, 320], helper: 0.6, dmg: [9, 15, 21, 26], boss: 1450, bossDmg: 31, call: 210, rage: 8, rest: 15, train: 0.1 };

  /* ---------- board ---------- */
  let uid = 1;
  const tile = k => ({ k, id: uid++ });
  const kindAt = (b, i) => b[i] ? b[i].k : -1;
  function findGroups(b) {
    const hit = new Array(N).fill(false);
    const run = (list) => { let i = 0; while (i < list.length) { const k = kindAt(b, list[i]); let j = i + 1; while (j < list.length && kindAt(b, list[j]) === k) j++; if (k >= 0 && k < 5 && j - i >= 3) for (let q = i; q < j; q++) hit[list[q]] = true; i = j; } };
    for (let y = 0; y < H; y++) run([0, 1, 2, 3, 4, 5].map(x => at(x, y)));
    for (let x = 0; x < W; x++) run([0, 1, 2, 3, 4, 5].map(y => at(x, y)));
    const seen = new Array(N).fill(false), out = [];
    for (let i = 0; i < N; i++) if (hit[i] && !seen[i]) {
      const k = b[i].k, q = [i], cells = []; seen[i] = true;
      while (q.length) { const c = q.pop(); cells.push(c); for (const n of near(c)) if (hit[n] && !seen[n] && b[n].k === k) { seen[n] = true; q.push(n); } }
      out.push({ k, cells });
    }
    return out;
  }
  function near(c, diag) { const o = [], x = X(c), y = Y(c); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; if (!diag && dx && dy) continue; const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < W && b < H) o.push(at(a, b)); } return o; }
  function freshBoard(s, hero) {
    const b = new Array(N).fill(null);
    for (let i = 0; i < N; i++) b[i] = i === hero ? tile(HERO) : tile(ri(s, 5));
    for (let g = 0; g < 60; g++) { const m = findGroups(b); if (!m.length) break; for (const q of m) b[q.cells[ri(s, q.cells.length)]] = tile(ri(s, 5)); }
    return b;
  }

  /* ---------- run ---------- */
  function newRun(hunter, seed, heat) {
    const s = { v: 3, rng: seed | 0, hunter, heat: heat || 0, stage: 0, php: HP, train: 0, relics: [], screen: 'choose', stats: { best: 0, turns: 0, retries: 0 } };
    s.boss = ri(s, 2) ? 'stag' : 'queen';
    s.pool = shuffle(s, Object.keys(MON)); offer(s);
    return s;
  }
  function offer(s) { s.offers = s.pool.splice(0, 2).map(id => ({ id, with: shuffle(s, Object.keys(MON).filter(q => q !== id)).slice(0, s.stage ? 2 : 1) })); }
  const has = (s, r) => s.relics.includes(r);
  const need = s => HUNTERS[s.hunter].need - (has(s, 'eye') ? 4 : 0);
  const time = (s, base) => Math.max(4, base - s.heat * 0.5) + (has(s, 'wing') ? 2 : 0) + (s.f && s.f.extra ? 5 : 0);
  const power = s => has(s, 'cinder') ? 2 : 1; // strength of bonus tiles

  function make(s, id, lead, boss, cd) {
    const m = MON[id], hp = Math.round((boss ? TUNE.call : TUNE.hp[s.stage]) * m.hp * (lead ? 1 : TUNE.helper)), dmg = Math.round((boss ? TUNE.bossDmg : TUNE.dmg[s.stage]) * m.dmg * (lead ? 1 : boss ? 0.45 : 0.7));
    return { id, name: m.name, hp, max: hp, dmg, every: m.every, cd: cd + (has(s, 'stride') ? 1 : 0), trait: m.trait, held: false };
  }
  function startFight(s, pick) { // pick: one of s.offers, or nothing for the boss
    const hero = at(2 + ri(s, 2), 3), f = s.f = { boss: !pick, php: s.php, block: has(s, 'pearl') ? 6 : 0, sparks: s.sparks || 0, turn: 0, phase: 0, hero, path: [hero], target: 0, extra: false, brace: false };
    if (pick) { f.lead = pick.id; f.foes = [make(s, pick.id, true, false, MON[pick.id].every), ...pick.with.map((id, i) => make(s, id, false, false, 3 - i))]; }
    else { const b = BOSS[s.boss], p = b.phases[0]; f.lead = s.boss; f.foes = [{ id: s.boss, name: b.name, hp: TUNE.boss, max: TUNE.boss, dmg: Math.round(TUNE.bossDmg * p.dmg), every: p.every, cd: p.every + (has(s, 'stride') ? 1 : 0), trait: p.trait, held: false, boss: true }]; }
    f.sparks = Math.min(need(s), f.sparks);
    f.board = freshBoard(s, hero); f.bonus = newBonus(s);
    s.screen = 'fight'; s.snap = null; s.snap = JSON.stringify(s);
  }
  function retry(s) { const o = JSON.parse(s.snap), n = s.stats.retries + 1, snap = s.snap; for (const k of Object.keys(s)) delete s[k]; Object.assign(s, o); s.snap = snap; s.stats.retries = n; s.f.php = Math.max(HP / 2, s.f.php); return s; }
  function newBonus(s) { // two different ones, a little way off
    const h = s.f.hero, far = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b)), kinds = shuffle(s, ['power', 'power', 'wall', 'herb', 'star', 'slow']), out = [];
    for (const c of shuffle(s, [...Array(N).keys()])) { if (far(c, h) < 2 || out.some(o => far(c, o.c) < 3)) continue; const type = kinds.find(k => !out.some(o => o.type === k)); out.push({ c, type }); if (out.length === 2) break; }
    return out;
  }

  /* ---------- moving ---------- */
  function step(s, to) {
    const f = s.f; if (!near(f.hero).includes(to)) return 'far';
    if (f.path.length > 1 && f.path[f.path.length - 2] === to) { undo(s); return 'back'; }
    const b = f.board;[b[f.hero], b[to]] = [b[to], b[f.hero]]; f.hero = to; f.path.push(to); return 'ok';
  }
  function undo(s) { const f = s.f; if (f.path.length < 2) return false; f.path.pop(); const to = f.path[f.path.length - 1], b = f.board;[b[f.hero], b[to]] = [b[to], b[f.hero]]; f.hero = to; return true; }

  /* ---------- scoring ---------- */
  const units = (s, g) => s.hunter === 'wren' && g.cells.length === 4 ? 2 : 1;
  const value = g => PER[g.k] * g.cells.length * (1 + 0.15 * (g.cells.length - 3));
  const COMBO = 0.25, LUCKY = 0.1; // planned combos are worth more than lucky ones
  function total(s, groups) {
    const f = s.f, sum = [0, 0, 0, 0, 0]; let planned = 0, lucky = 0, top = 0, five = false;
    for (const g of groups) { if (g.lucky) lucky += units(s, g); else planned += units(s, g); sum[g.k] += g.k === SPARK ? g.cells.length : value(g); if (g.k === BLADE) { top = Math.max(top, value(g)); if (g.cells.length >= 5) five = true; } }
    if (has(s, 'claw')) sum[BLADE] += top;
    const mult = 1 + (has(s, 'fang') ? 0.35 : COMBO) * Math.max(0, planned - 1) + LUCKY * (planned ? lucky : Math.max(0, lucky - 1));
    const on = f.path.length > 1 || groups.length ? f.bonus.find(b => b.c === f.hero) : null, a = power(s), is = t => on && on.type === t;
    const bonus = 1 + TUNE.train * s.train + (s.hunter === 'kestrel' ? (HP - f.php) / 50 : 0) + (is('power') ? 0.5 * a : 0);
    const guard = Math.round(sum[GUARD] * mult * (is('wall') ? 1 + a : 1));
    return { combos: planned + lucky, mult, bonus, on: on && on.type, guard, heal: Math.round(sum[HEART] * mult) + (is('herb') ? 10 * a : 0), spark: sum[SPARK] + (is('star') ? 4 * a : 0), slow: is('slow') ? a : 0,
      sword: Math.round((sum[BLADE] + (s.hunter === 'bram' ? sum[GUARD] / 2 : 0)) * mult * bonus), bolt: Math.round(sum[BOLT] * mult * bonus), stun: has(s, 'hammer') && five };
  }
  const order = g => g.sort((a, b) => (a.k > 1) - (b.k > 1) || b.cells.length - a.cells.length || a.cells[0] - b.cells[0]);

  const hits = (f, e) => Math.round(e.dmg * (1 + 0.12 * Math.max(0, f.turn - (f.boss ? TUNE.rage + 5 : TUNE.rage)))); // long fights get angrier, so nobody can stall

  /* Everything after the matches. Works on a copy, so the forecast and the real turn can't disagree. */
  function resolve(s, t) {
    const f = s.f, foes = f.foes.map(e => ({ ...e })), ev = [], alive = () => foes.filter(e => e.hp > 0), snap = () => foes.map(e => ({ ...e }));
    let php = Math.min(HP, f.php + t.heal), block = f.block + t.guard, phase = f.phase, take = 0;
    const share = (e, sword) => (e.trait === (sword ? 'shell' : 'ward') ? 0.5 : 1) * (e.trait === 'combo' && t.combos < 5 ? 0.5 : 1) * (alive().some(q => q !== e && q.trait === 'guard') ? 0.5 : 1);
    if (t.bolt) { const cut = alive().map(e => [e, Math.round(t.bolt * share(e, false))]); for (const [e, n] of cut) e.hp = Math.max(0, e.hp - n); } // lightning hits everyone
    let left = t.sword; // swords hit your target, and what's left over carries on to the next
    for (const e of [foes[f.target], ...foes].filter(Boolean)) { if (left <= 0) break; if (e.hp <= 0) continue; const m = share(e, true), n = Math.round(left * m); if (n >= e.hp) { left -= e.hp / m; e.hp = 0; } else { e.hp -= n; left = 0; } }
    ev.push({ t: 'hit', foes: snap(), loss: foes.map((e, i) => f.foes[i].hp - e.hp), php, block, ...t });
    const over = () => foes[0].boss ? foes[0].hp <= 0 : !alive().length;
    if (over()) return { foes, ev, php, block, phase, take, won: true };
    if (foes[0].boss) { // bosses change twice
      const b = foes[0], p = b.hp > b.max * 0.66 ? 0 : b.hp > b.max * 0.33 ? 1 : 2;
      if (p > phase) { phase = p; const q = BOSS[b.id].phases[p]; b.trait = q.trait; b.dmg = Math.round(TUNE.bossDmg * q.dmg); b.every = q.every; b.cd = q.every + (p === 2 && q.every === 1 ? 1 : 0); b.held = false;
        if (q.call) { const live = foes.slice(1).filter(e => e.hp > 0); foes.length = 1; foes.push(...live, ...q.call.slice(live.length).map((id, i) => make(s, id, false, true, 3 - i))); }
        ev.push({ t: 'phase', text: q.text, foes: snap() }); }
    }
    for (const e of alive()) {
      if (t.slow) { e.cd += t.slow; }
      if (!e.held && (e.trait === 'slam' && t.combos >= 6 && e.cd === 1 || t.stun && e === foes[f.target])) { e.held = true; e.cd++; ev.push({ t: 'held', i: foes.indexOf(e) }); }
    }
    for (const e of alive()) if (e.trait === 'heal') { const n = Math.round((e.boss ? 14 : 5 + 2 * s.stage)); let any = false; for (const q of alive()) if (q.hp < q.max) { q.hp = Math.min(q.max, q.hp + n); any = true; } if (any) ev.push({ t: 'mheal', n, i: foes.indexOf(e), foes: snap() }); }
    for (const e of alive()) { if (--e.cd > 0) continue; e.cd = e.every; e.held = false;
      const raw = f.brace ? 0 : hits(f, e), lost = Math.max(0, raw - block); block = Math.max(0, block - raw); take += lost; php = Math.max(0, php - lost);
      if (e.trait === 'grow') e.dmg += 2;
      ev.push({ t: 'attack', i: foes.indexOf(e), name: e.name, raw, lost, php, block }); if (!php) break; }
    alive().filter(e => e.cd === 1).sort((a, b) => b.dmg - a.dmg).slice(2).forEach(e => { e.cd = 2; }); // never more than two attacks on one turn
    return { foes, ev, php, block, phase, take, won: false };
  }
  function preview(s) {
    const g = order(findGroups(s.f.board)), t = total(s, g), r = resolve(s, t);
    return { ...t, groups: g, foes: r.foes, take: r.take, end: r.php, won: r.won };
  }

  /* ---------- the turn: returns a list of events for the screen to play ---------- */
  function strike(s) {
    const f = s.f, b = f.board, ev = [], popped = [];
    uid = Math.max(uid, 1 + Math.max(...b.map(q => q.id))); // a reloaded page starts counting again, so skip ids already in use
    for (let w = 0; w < 10; w++) {
      const g = order(findGroups(b)); if (!g.length) break;
      for (const q of g) { q.lucky = w > 0; popped.push(q); const t = total(s, popped); ev.push({ t: 'pop', k: q.k, cells: q.cells, combo: t.combos, mult: t.mult, v: q.k === SPARK ? q.cells.length : Math.round(value(q)), lucky: q.lucky }); }
      for (const q of g) for (const c of q.cells) b[c] = null;
      const moves = [];
      for (let x = 0; x < W; x++) { // tiles fall past the hunter, who never moves
        const slots = []; for (let y = H - 1; y >= 0; y--) if (at(x, y) !== f.hero) slots.push(at(x, y));
        const keep = slots.map(c => b[c] && { t: b[c], from: Y(c) }).filter(Boolean); let fresh = 0;
        slots.forEach((c, i) => { let q = keep[i]; if (!q) { fresh++; q = { t: tile(ri(s, 5)), from: -fresh }; } b[c] = q.t; if (q.from !== Y(c)) moves.push({ id: q.t.id, k: q.t.k, c, from: q.from }); });
      }
      ev.push({ t: 'fall', moves });
    }
    const t = total(s, popped), r = resolve(s, t); ev.push(...r.ev);
    s.stats.best = Math.max(s.stats.best, t.combos); s.stats.turns++;
    f.foes = r.foes; f.php = r.php; f.phase = r.phase; f.sparks = Math.min(need(s), f.sparks + t.spark);
    if (r.won) { s.screen = f.boss ? 'won' : 'reward'; ev.push({ t: 'win' }); return ev; }
    if (!f.php) { const a = r.ev[r.ev.length - 1]; s.screen = 'lost'; s.why = { name: a.name, raw: a.raw, lost: a.lost }; ev.push({ t: 'lose' }); return ev; }
    if (!f.foes[f.target] || f.foes[f.target].hp <= 0) f.target = f.foes.findIndex(e => e.hp > 0);
    f.turn++; f.extra = f.brace = false; f.path = [f.hero];
    f.block = (s.hunter === 'bram' ? Math.min(25, r.block) : 0) + (has(s, 'pearl') ? 6 : 0);
    f.bonus = newBonus(s);
    return ev;
  }
  function useSkill(s) {
    const f = s.f; if (f.sparks < need(s) || f.path.length > 1) return false; f.sparks = 0;
    if (s.hunter === 'kestrel') f.extra = true;
    if (s.hunter === 'bram') f.brace = true;
    if (s.hunter === 'wren') f.board.forEach(t => { if (t.k === SPARK) t.k = BLADE; });
    return true;
  }
  function claim(s, rest) { // take the prize, then rest or train. Health and stars carry over.
    s.relics.push(MON[s.f.lead].relic); s.php = Math.min(HP, s.f.php + (rest ? TUNE.rest : 0)); if (!rest) s.train++; s.sparks = s.f.sparks; s.stage++; s.f = null; s.snap = null;
    if (s.stage >= 4) { s.screen = 'boss'; s.offers = []; } else { offer(s); s.screen = 'choose'; }
  }

  const API = { W, H, N, HP, HERO, _resetIds: () => { uid = 1; }, HUNTERS, RELICS, BONUS, TRAIT, MON, BOSS, X, Y, at, near, newRun, startFight, retry, step, undo, preview, strike, useSkill, claim, hits, need, time, power, has, findGroups, TUNE };
  if (typeof module !== 'undefined') module.exports = API; else root.LS = API;
})(typeof self !== 'undefined' ? self : this);

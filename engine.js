/* Longstride rules engine. No drawing here, so it can also run in node for balance tests. */
(function (root) {
  const W = 6, H = 6, N = W * H;
  const BLADE = 0, BOLT = 1, GUARD = 2, HEART = 3, SPARK = 4, STONE = 5, HERO = 9;
  const KIND = ['blade', 'bolt', 'guard', 'heart', 'spark', 'stone'];
  const PER = [4, 3, 3, 2, 1]; // value of each tile in a match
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

  /* ---------- shapes on the board ---------- */
  const at = (x, y) => y * W + x, X = i => i % W, Y = i => Math.floor(i / W);
  const all = f => { const o = []; for (let i = 0; i < N; i++) if (f(X(i), Y(i), i)) o.push(i); return o; };
  const lanes = (rows, cols) => all((x, y) => rows.includes(y) || cols.includes(x));
  const uniq = a => [...new Set(a)];
  const pair = v => [v, v < 5 ? v + 1 : v - 1];

  /* ---------- hunters, relics ---------- */
  const HUNTERS = {
    kestrel: { name: 'Kestrel', role: 'The runner', steps: 12, rule: '+4% damage for every step you use.', need: 10, skill: 'Second wind', skillText: '+6 steps this turn.' },
    bram: { name: 'Bram', role: 'The wall', steps: 10, rule: 'Guard matches also hit for the same amount. Unused guard carries over.', need: 10, skill: 'Brace', skillText: "This turn's attack does nothing to you." },
    wren: { name: 'Wren', role: 'The mixer', steps: 11, rule: '+18% damage for every different tile type you match in a turn.', need: 10, skill: 'Repaint', skillText: 'Turns every spark tile into a blade.' }
  };
  const RELICS = {
    stride: { name: 'Boar tendon', text: '+3 steps every turn.' },
    wing: { name: 'Moth wing', text: 'You can step diagonally.' },
    hammer: { name: 'Stone hammer', text: 'Matches of 5 or more count double.' },
    cinder: { name: 'Cinder charm', text: '+40% damage if you stop right beside a danger tile, but not on one.' },
    pearl: { name: 'Pearl shell', text: 'Start every turn with 8 guard.' },
    eye: { name: 'Owl eye', text: 'Your skill needs 4 fewer sparks.' },
    claw: { name: 'Bear claw', text: 'Your first match each turn counts triple.' },
    fang: { name: 'Eel fang', text: 'Combos multiply more: +40% each instead of +25%.' }
  };

  /* ---------- monsters: each has one trick, and a pattern you can read ---------- */
  const randRect = (s, w, h) => { const x0 = ri(s, W - w + 1), y0 = ri(s, H - h + 1); return all((x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h); };
  const around = (h, r) => all((x, y) => Math.max(Math.abs(x - X(h)), Math.abs(y - Y(h))) <= r);
  const windup = (name, dmg, weak) => ({ name, dmg, cells: all(() => true), windup: 2, weakN: weak });

  const MON = {
    boar: { name: 'Bramble boar', hp: 1, relic: 'stride', trick: 'Charges down whole lanes, starting from where you stand.',
      act(s, f) { const t = f.turn % 3, y = Y(f.hero), x = X(f.hero);
        return t === 0 ? { name: 'Charge', dmg: 16, cells: lanes(pair(y), []) } : t === 1 ? { name: 'Side charge', dmg: 16, cells: lanes([], pair(x)) } : { name: 'Trample', dmg: 20, cells: lanes([y], pair(x)) }; } },
    moth: { name: 'Glass moth', hp: 0.95, relic: 'wing', trick: 'Heals 12 whenever you make fewer than 3 combos.', heal: 12,
      act(s, f) { return f.turn % 2 ? { name: 'Falling dust', dmg: 15, cells: uniq([...randRect(s, 3, 3), ...randRect(s, 3, 3)]) } : { name: 'Wing gust', dmg: 14, cells: all((x, y) => (x + y + f.turn) % 3 === 0 || y === Y(f.hero)) }; } },
    tortoise: { name: 'Stoneback', hp: 0.85, relic: 'hammer', trick: 'Blade matches do 8 less. Bolts go straight through. Throws stones onto the board.', armor: 8,
      act(s, f) { return f.turn % 2 ? { name: 'Shell slam', dmg: 20, cells: around(f.hero, 1), stones: 1 } : { name: 'Rock toss', dmg: 14, cells: uniq([...randRect(s, 2, 3), ...randRect(s, 3, 2)]), stones: 3 }; } },
    lynx: { name: 'Ember lynx', hp: 1, relic: 'cinder', trick: 'Sets tiles on fire. Stepping through fire costs 3 health.',
      act(s, f) { return f.turn % 2 ? { name: 'Pounce', dmg: 18, cells: around(f.hero, 1), fire: 3 } : { name: 'Fire trail', dmg: 14, cells: lanes([ri(s, H)], [X(f.hero)]), fire: 5 }; } },
    crab: { name: 'Tide crab', hp: 1, relic: 'pearl', trick: 'Floods almost everything. Find the dry ground.',
      act(s, f) { if (f.turn % 3 === 2) return { name: 'Snap', dmg: 24, cells: around(f.hero, 1) };
        const a = randRect(s, 2, 2), b = randRect(s, 2, 1); return { name: 'Flood', dmg: 15, cells: all((x, y, i) => !a.includes(i) && !b.includes(i)) }; } },
    owl: { name: 'Night owl', hp: 0.95, relic: 'eye', trick: 'Silences one tile type each turn. Those matches do nothing.',
      act(s, f) { const m = ri(s, 4); return f.turn % 2 ? { name: 'Dive', dmg: 20, cells: lanes([], pair(X(f.hero))), mute: m } : { name: 'Feather ring', dmg: 15, cells: all((x, y) => x === 0 || y === 0 || x === 5 || y === 5), mute: m }; } },
    bear: { name: 'Frost bear', hp: 1.1, relic: 'claw', trick: 'Winds up a slam that hits everywhere. Match over its cracks to stop it.',
      act(s, f) { return f.turn % 3 === 0 ? { name: 'Swipe', dmg: 16, cells: lanes([Y(f.hero)], [X(f.hero)]) } : windup('Avalanche', 34, 2); } },
    eel: { name: 'Sand eel', hp: 1.15, relic: 'fang', trick: 'Shows gold openings. Stop on one for +50% damage.',
      act(s, f) { const cells = f.turn % 2 ? lanes(pair(Y(f.hero)), [ri(s, W)]) : uniq([...lanes([], [X(f.hero)]), ...randRect(s, 3, 3)]);
        return { name: f.turn % 2 ? 'Surge' : 'Burrow', dmg: 17, cells, openings: 2 }; } }
  };
  const BOSS = {
    stag: { name: 'Thunderhorn', trick: 'Lightning lanes, stones, and a wind-up you have to break.', like: ['stride', 'hammer', 'claw'],
      phases: ['Lightning lanes', 'It calls down stones and storms', 'It is furious'], late: ['Match beside stones to clear them.', 'Break every crack before Skyfall lands.'],
      act(s, f) { const p = f.phase, t = f.turn - f.phaseTurn, x = X(f.hero), y = Y(f.hero);
        if (p === 0) return t % 2 ? { name: 'Forked bolt', dmg: 18, cells: all((a, b) => Math.abs(a - x) === Math.abs(b - y) || b === y) } : { name: 'Crossing bolts', dmg: 16, cells: lanes([y], [x]) };
        if (p === 1) return t % 3 === 2 ? { name: 'Antler sweep', dmg: 20, cells: lanes(pair(y), [ri(s, W)]), stones: 2 } : t % 3 === 0 ? { name: 'Rockfall', dmg: 16, cells: around(f.hero, 1), stones: 3 } : windup('Skyfall', 36, 2);
        if (t % 3 === 0) return windup('Skyfall', 40, 3);
        const a = randRect(s, 2, 2); return { name: 'Storm surge', dmg: 22, cells: all((q, r, i) => !a.includes(i)), stones: 1, openings: 0 }; } },
    queen: { name: 'The Mire Queen', trick: 'Silences tiles, spreads fire, heals off weak combos.', like: ['wing', 'fang', 'eye'], heal: 18,
      phases: ['She silences the board', 'The marsh catches fire', 'She drinks deep'], late: ['Walking through fire costs 3 health.', 'She heals 18 if you make fewer than 3 combos.'],
      act(s, f) { const p = f.phase, t = f.turn - f.phaseTurn, x = X(f.hero), y = Y(f.hero), m = ri(s, 4);
        if (p === 0) return t % 2 ? { name: 'Lash', dmg: 18, cells: lanes(pair(y), []), mute: m } : { name: 'Bog ring', dmg: 15, cells: all((a, b) => a === 0 || b === 0 || a === 5 || b === 5), mute: m };
        if (p === 1) return t % 2 ? { name: 'Wildfire', dmg: 18, cells: lanes([], pair(x)), fire: 6 } : { name: 'Marsh gas', dmg: 16, cells: uniq([...randRect(s, 3, 3), ...randRect(s, 3, 3)]), fire: 5, openings: 1 };
        const a = randRect(s, 2, 2), b = randRect(s, 2, 1);
        return t % 2 ? { name: 'Grasp', dmg: 24, cells: around(f.hero, 1), mute: m, fire: 3 } : { name: 'Drown', dmg: 20, cells: all((q, r, i) => !a.includes(i) && !b.includes(i)), mute: m }; } }
  };
  const TUNE = { hp: [135, 205, 290, 380], boss: 1150, dmg: [1.3, 1.5, 1.7, 1.9], bossDmg: 1.9, rage: 7 };

  /* ---------- board ---------- */
  let uid = 1;
  const tile = k => ({ k, id: uid++ });
  const kindAt = (b, i) => b[i] ? b[i].k : -1;
  function findGroups(b) {
    const hit = new Array(N).fill(false);
    const run = (list) => { let i = 0; while (i < list.length) { const k = kindAt(b, list[i]); let j = i + 1; while (j < list.length && kindAt(b, list[j]) === k) j++; if (k >= 0 && k < STONE && j - i >= 3) for (let q = i; q < j; q++) hit[list[q]] = true; i = j; } };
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
    const s = { v: 1, rng: seed | 0, hunter, heat: heat || 0, stage: 0, relics: [], screen: 'choose', stats: { best: 0, turns: 0, retries: 0 } };
    s.boss = ri(s, 2) ? 'stag' : 'queen';
    s.pool = shuffle(s, Object.keys(MON));
    s.offers = s.pool.splice(0, 2);
    return s;
  }
  const has = (s, r) => s.relics.includes(r);
  const maxSteps = s => HUNTERS[s.hunter].steps - (s.heat || 0) + (has(s, 'stride') ? 3 : 0) + (s.f && s.f.bonus || 0);
  const need = s => HUNTERS[s.hunter].need - (has(s, 'eye') ? 4 : 0);
  const foe = s => s.f.boss ? BOSS[s.f.mon] : MON[s.f.mon];

  function startFight(s, mon, boss) {
    const hero = at(2 + ri(s, 2), 3), hp = Math.round(boss ? TUNE.boss : TUNE.hp[s.stage] * MON[mon].hp);
    s.f = { mon, boss: !!boss, hp, max: hp, php: HP, block: has(s, 'pearl') ? 8 : 0, sparks: 0, turn: 0, phase: 0, phaseTurn: 0, hero, start: hero, path: [hero], fire: {}, bonus: 0, brace: false, stagger: false, burnt: 0 };
    s.f.board = freshBoard(s, hero);
    s.f.intent = nextIntent(s);
    s.screen = 'fight';
    s.snap = null; s.snap = JSON.stringify(s);
  }
  function retry(s) { const o = JSON.parse(s.snap), n = s.stats.retries + 1, snap = s.snap; for (const k of Object.keys(s)) delete s[k]; Object.assign(s, o); s.snap = snap; s.stats.retries = n; return s; }

  function reachable(s) { // cells you can get to this turn
    const f = s.f, d = new Array(N).fill(99), q = [f.hero]; d[f.hero] = 0; const max = maxSteps(s) - 2;
    while (q.length) { const c = q.shift(); if (d[c] >= max) continue; for (const n of near(c, has(s, 'wing'))) if (d[n] > d[c] + 1 && kindAt(f.board, n) !== STONE) { d[n] = d[c] + 1; q.push(n); } }
    return d;
  }
  function nextIntent(s) {
    const f = s.f, m = foe(s);
    if (f.intent && f.intent.windup === 2 && !f.intent.broken) { f.intent.windup = 1; return f.intent; }
    const it = m.act(s, f), d = reachable(s);
    it.cells = it.cells.slice();
    // long fights get angrier, so nobody can stall
    const late = Math.max(0, f.turn - (f.boss ? TUNE.rage + 5 : TUNE.rage)); f.rage = late;
    it.dmg = Math.round(it.dmg * (f.boss ? TUNE.bossDmg : TUNE.dmg[s.stage]) * (it.windup ? 0.85 : 1) * (1 + 0.12 * late));
    if (!it.windup) { // always leave somewhere fair to stand
      const safe = d.map((v, i) => i).filter(i => d[i] < 99 && !it.cells.includes(i));
      if (safe.length < 3) { const opt = shuffle(s, d.map((v, i) => i).filter(i => d[i] < 99 && it.cells.includes(i))).slice(0, 3 - safe.length); it.cells = it.cells.filter(c => !opt.includes(c)); }
    }
    if (it.weakN) { const c = shuffle(s, all((x, y, i) => i !== f.hero && kindAt(f.board, i) !== STONE && x > 0 && x < 5 && y > 0 && y < 5)); it.weak = []; for (const i of c) { if (it.weak.length < it.weakN && it.weak.every(w => Math.abs(X(w) - X(i)) + Math.abs(Y(w) - Y(i)) > 2)) it.weak.push(i); } it.done = []; }
    if (it.openings) { const c = shuffle(s, all((x, y, i) => d[i] < 99 && !it.cells.includes(i) && i !== f.hero)); it.gold = c.slice(0, it.openings); }
    return it;
  }

  /* ---------- moving ---------- */
  function canStep(s, to) {
    const f = s.f, from = f.hero;
    if (!near(from, has(s, 'wing')).includes(to)) return 'far';
    if (f.path.length > 1 && f.path[f.path.length - 2] === to) return 'back';
    if (kindAt(f.board, to) === STONE) return 'stone';
    if (f.path.length - 1 >= maxSteps(s)) return 'tired';
    return 'ok';
  }
  function step(s, to) {
    const f = s.f, r = canStep(s, to);
    if (r === 'back') { undo(s); return r; }
    if (r !== 'ok') return r;
    const b = f.board;[b[f.hero], b[to]] = [b[to], b[f.hero]]; f.hero = to; f.path.push(to);
    return r;
  }
  function undo(s) { const f = s.f; if (f.path.length < 2) return false; f.path.pop(); const to = f.path[f.path.length - 1], b = f.board;[b[f.hero], b[to]] = [b[to], b[f.hero]]; f.hero = to; return true; }
  const fireCost = s => s.f.path.slice(1).filter(c => s.f.fire[c]).length * 3;

  /* ---------- scoring ---------- */
  function comboValue(s, g, index) {
    const f = s.f, it = f.intent, n = g.cells.length; let v = PER[g.k] * n * (1 + 0.15 * (n - 3));
    if (it.mute === g.k) return 0;
    if (g.k === BLADE && foe(s).armor) v = Math.max(0, v - foe(s).armor);
    if (has(s, 'hammer') && n >= 5) v *= 2;
    if (has(s, 'claw') && index === 0) v *= 3;
    return v;
  }
  function total(s, groups) { // groups in the order they popped
    const f = s.f, it = f.intent, c = groups.length; let dmg = 0, guard = 0, heal = 0, spark = 0; const kinds = new Set();
    groups.forEach((g, i) => { const v = comboValue(s, g, i); kinds.add(g.k); if (g.k === BLADE || g.k === BOLT) dmg += v; else if (g.k === GUARD) { guard += v; if (s.hunter === 'bram') dmg += v; } else if (g.k === HEART) heal += v; else if (v) spark += g.cells.length; });
    const mult = 1 + (has(s, 'fang') ? 0.4 : 0.25) * Math.max(0, c - 1); let bonus = 1;
    if (s.hunter === 'kestrel') bonus += 0.04 * (f.path.length - 1);
    if (s.hunter === 'wren') bonus += 0.18 * kinds.size;
    const danger = it.cells.includes(f.hero);
    if (has(s, 'cinder') && !danger && !it.windup && near(f.hero, true).some(n => it.cells.includes(n))) bonus += 0.4;
    if (it.gold && it.gold.includes(f.hero)) bonus += 0.5;
    if (f.stagger) bonus += 1;
    return { combos: c, dmg: Math.round(dmg * mult * bonus), guard: Math.round(guard * mult), heal: Math.round(heal * mult), spark, mult, bonus };
  }
  function preview(s) {
    const f = s.f, g = order(findGroups(f.board)), t = total(s, g), it = f.intent; t.groups = g;
    const cleared = new Set([].concat(...g.map(q => q.cells)));
    const left = it.weak ? it.weak.filter(w => !it.done.includes(w) && !cleared.has(w)) : [];
    t.breaks = !!(it.weak && !left.length);
    t.inDanger = it.windup ? it.windup === 1 && !t.breaks : it.cells.includes(f.hero);
    t.take = t.dmg >= f.hp || !t.inDanger || f.brace ? 0 : Math.max(0, it.dmg - f.block - t.guard);
    t.fire = fireCost(s); t.kill = t.dmg >= f.hp;
    return t;
  }
  // biggest matches first, so "first match" effects are predictable
  const order = g => g.sort((a, b) => (a.k > 1) - (b.k > 1) || b.cells.length - a.cells.length || a.cells[0] - b.cells[0]);

  /* ---------- the turn: returns a list of events for the screen to play ---------- */
  function strike(s) {
    const f = s.f, b = f.board, it = f.intent, ev = [], popped = [], m = foe(s);
    uid = Math.max(uid, 1 + Math.max(...b.map(q => q.id))); // a reloaded page starts counting again, so skip ids already in use
    const burn = fireCost(s); if (burn) { f.php = Math.max(1, f.php - burn); ev.push({ t: 'burn', n: burn, php: f.php }); }
    for (let w = 0; w < 10; w++) {
      const g = order(findGroups(b)); if (!g.length) break;
      for (const q of g) { popped.push(q); ev.push({ t: 'pop', k: q.k, cells: q.cells, combo: popped.length, mute: it.mute === q.k }); }
      const cleared = new Set([].concat(...g.map(q => q.cells))), stones = new Set();
      cleared.forEach(c => near(c).forEach(n => { if (kindAt(b, n) === STONE) stones.add(n); }));
      if (it.weak) for (const c of it.weak) if ((cleared.has(c) || stones.has(c)) && !it.done.includes(c)) { it.done.push(c); ev.push({ t: 'crack', c }); }
      if (stones.size) ev.push({ t: 'stones', cells: [...stones] });
      cleared.forEach(c => b[c] = null); stones.forEach(c => b[c] = null);
      const moves = [];
      for (let x = 0; x < W; x++) { // tiles fall past the hunter, who never moves
        const slots = []; for (let y = H - 1; y >= 0; y--) if (at(x, y) !== f.hero) slots.push(at(x, y));
        const keep = slots.map(c => b[c] && { t: b[c], from: Y(c) }).filter(Boolean); let fresh = 0;
        slots.forEach((c, i) => { let q = keep[i]; if (!q) { fresh++; q = { t: tile(ri(s, 5)), from: -fresh }; } b[c] = q.t; if (q.from !== Y(c)) moves.push({ id: q.t.id, k: q.t.k, c, from: q.from }); });
      }
      ev.push({ t: 'fall', moves });
    }
    const r = total(s, popped); ev.push({ t: 'sum', ...r });
    s.stats.best = Math.max(s.stats.best, r.combos); s.stats.turns++;
    f.stagger = false;
    f.php = Math.min(HP, f.php + r.heal); f.block += r.guard; f.sparks = Math.min(need(s), f.sparks + r.spark); f.hp = Math.max(0, f.hp - r.dmg);
    ev.push({ t: 'hit', dmg: r.dmg, hp: f.hp, php: f.php, block: f.block, sparks: f.sparks, combos: r.combos });
    if (!f.hp) { s.screen = f.boss ? 'won' : 'reward'; ev.push({ t: 'win' }); return ev; }
    if (m.heal && r.combos < 3 && (!f.boss || f.phase === 2)) { f.hp = Math.min(f.max, f.hp + m.heal); ev.push({ t: 'mheal', n: m.heal, hp: f.hp }); }

    /* monster's go */
    if (it.weak && it.done.length === it.weak.length) { it.broken = true; f.stagger = true; ev.push({ t: 'broken' }); }
    else if (it.windup === 2) ev.push({ t: 'winding', name: it.name });
    else {
      const on = it.cells.includes(f.hero), raw = on && !f.brace ? it.dmg : 0, lost = Math.max(0, raw - f.block);
      if (raw) f.block = Math.max(0, f.block - raw);
      f.php = Math.max(0, f.php - lost);
      ev.push({ t: 'attack', name: it.name, cells: it.cells, on, braced: on && f.brace, raw, lost, php: f.php, block: f.block });
      if (!f.php) { s.screen = 'lost'; s.why = { name: it.name, raw, lost }; ev.push({ t: 'lose' }); return ev; }
      for (const c of Object.keys(f.fire)) if (--f.fire[c] <= 0) delete f.fire[c];
      const free = shuffle(s, all((x, y, i) => i !== f.hero));
      if (it.fire) free.slice(0, it.fire).forEach(c => f.fire[c] = 2);
      if (it.stones) { let have = b.filter(q => q.k === STONE).length; for (const c of free) { if (have >= 6 || !it.stones) break; if (kindAt(b, c) !== STONE) { b[c] = tile(STONE); have++; it.stones--; ev.push({ t: 'stone', c, id: b[c].id }); } } }
    }
    f.turn++; f.bonus = 0; f.brace = false; f.path = [f.hero]; f.start = f.hero;
    f.block = (s.hunter === 'bram' ? f.block : 0) + (has(s, 'pearl') ? 8 : 0);
    if (f.boss) { const p = f.hp > f.max * 0.66 ? 0 : f.hp > f.max * 0.33 ? 1 : 2; if (p > f.phase) { f.phase = p; f.phaseTurn = f.turn; f.intent = null; ev.push({ t: 'phase', p, text: m.phases[p] }); } }
    f.intent = nextIntent(s);
    ev.push({ t: 'next' });
    return ev;
  }
  function useSkill(s) {
    const f = s.f; if (f.sparks < need(s)) return false; f.sparks = 0;
    if (s.hunter === 'kestrel') f.bonus += 6;
    if (s.hunter === 'bram') f.brace = true;
    if (s.hunter === 'wren') f.board.forEach(t => { if (t.k === SPARK) t.k = BLADE; });
    return true;
  }
  function claim(s) { // take the relic, then offer the next pair
    s.relics.push(MON[s.f.mon].relic); s.stage++; s.f = null; s.snap = null;
    if (s.stage >= 4) { s.screen = 'boss'; s.offers = []; } else { s.offers = s.pool.splice(0, 2); s.screen = 'choose'; }
  }

  const API = { W, H, N, HP, KIND, BLADE, BOLT, GUARD, HEART, SPARK, STONE, HERO, _resetIds: () => { uid = 1; }, HUNTERS, RELICS, MON, BOSS, X, Y, at, near, newRun, startFight, retry, canStep, step, undo, preview, strike, useSkill, claim, maxSteps, need, foe, has, findGroups, order, total, rnd, TUNE };
  if (typeof module !== 'undefined') module.exports = API; else root.LS = API;
})(typeof self !== 'undefined' ? self : this);

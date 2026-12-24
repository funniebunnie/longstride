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
  
  /* ---------- hunters, relics ---------- */
  const HUNTERS = {
    kestrel: { name: 'Kestrel', rule: '+10% damage for each red tile you step on, up to 10 tiles.', need: 10, skill: 'Second wind', skillText: "Red tiles can't hurt you this turn." },
    bram: { name: 'Bram', rule: 'Shields also hit the monster. Unused shield carries over.', need: 10, skill: 'Brace', skillText: "The monster's attack does nothing this turn." },
    wren: { name: 'Wren', rule: 'Groups of exactly 4 count as 2 combos.', need: 10, skill: 'Repaint', skillText: 'Turns every star into a sword.' }
  };
  const RELICS = {
    stride: { name: 'Boar tendon', text: "The first 3 red tiles you step on each turn don't hurt." },
    wing: { name: 'Moth wing', text: 'You can move diagonally.' },
    hammer: { name: 'Stone hammer', text: 'Match 5 or more swords in one group to stun the monster, so it skips its attack. Not two turns in a row.' },
    cinder: { name: 'Cinder charm', text: '+40% damage on any turn you touch no red tiles.' },
    pearl: { name: 'Pearl shell', text: 'Start every turn with 10 shield.' },
    eye: { name: 'Owl eye', text: 'Your skill needs 4 fewer stars.' },
    claw: { name: 'Bear claw', text: 'Your biggest sword group each turn counts double.' },
    fang: { name: 'Eel fang', text: 'Each combo you plan adds 35% instead of 25%.' }
  };

  /* ---------- monsters: each hits every turn, paints red tiles, and has one trick ---------- */
  const randRect = (s, w, h) => { const x0 = ri(s, W - w + 1), y0 = ri(s, H - h + 1); return all((x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h); };
  const around = (h, r) => all((x, y) => Math.max(Math.abs(x - X(h)), Math.abs(y - Y(h))) <= r);
  const wall = s => { const a = 1 + ri(s, 3); return [a, a + 1]; };
  const ring = () => all((x, y) => x === 0 || y === 0 || x === 5 || y === 5);
  const windup = (name, dmg, weak) => ({ name, dmg, cells: [], windup: 2, weakN: weak });

  const MON = {
    boar: { name: 'Bramble boar', hp: 1, relic: 'stride', trick: 'Its charge cuts the board in two.',
      act(s, f) { const t = f.turn % 3; return t === 0 ? { name: 'Charge', dmg: 20, cells: lanes(wall(s), []) } : t === 1 ? { name: 'Side charge', dmg: 20, cells: lanes([], wall(s)) } : { name: 'Trample', dmg: 25, cells: lanes([2 + ri(s, 2)], [2 + ri(s, 2)]) }; } },
    moth: { name: 'Glass moth', hp: 0.95, relic: 'wing', trick: 'Heals 25 if you make fewer than 5 combos.', heal: 25,
      act(s, f) { return f.turn % 2 ? { name: 'Falling dust', dmg: 20, cells: uniq([...randRect(s, 3, 3), ...randRect(s, 3, 3)]) } : { name: 'Wing gust', dmg: 18, cells: all((x, y) => (x + y + f.turn) % 3 === 0) }; } },
    tortoise: { name: 'Stoneback', hp: 0.8, relic: 'hammer', trick: 'Each sword group does 8 less. Lightning ignores that. Its stones block your way.', armor: 8,
      act(s, f) { return f.turn % 2 ? { name: 'Shell slam', dmg: 24, cells: around(f.hero, 1), stones: 1 } : { name: 'Rock toss', dmg: 18, cells: uniq([...randRect(s, 2, 3), ...randRect(s, 3, 2)]), stones: 3 }; } },
    lynx: { name: 'Ember lynx', hp: 1, relic: 'cinder', trick: 'Leaves fire that lasts 2 turns. Fire hurts twice as much as red.',
      act(s, f) { return f.turn % 2 ? { name: 'Pounce', dmg: 23, cells: around(f.hero, 1), fire: 3 } : { name: 'Fire trail', dmg: 19, cells: lanes([ri(s, H)], []), fire: 5 }; } },
    crab: { name: 'Tide crab', hp: 1, relic: 'pearl', trick: 'Floods half the board. The dry side keeps changing.',
      act(s, f) { const t = f.turn % 4; return { name: t === 3 ? 'Snap' : 'Flood', dmg: t === 3 ? 26 : 20, cells: all((x, y) => t === 0 ? x < 3 : t === 1 ? y < 3 : t === 2 ? x > 2 : y > 2) }; } },
    owl: { name: 'Night owl', hp: 0.95, relic: 'eye', trick: 'Silences one symbol each turn. It still makes combos, but does nothing else.',
      act(s, f) { const m = ri(s, 4); return f.turn % 2 ? { name: 'Dive', dmg: 22, cells: lanes([], wall(s)), mute: m } : { name: 'Feather ring', dmg: 19, cells: ring(), mute: m }; } },
    bear: { name: 'Frost bear', hp: 1.05, relic: 'claw', trick: 'Winds up a huge slam. Match over every crack to stop it.',
      act(s, f) { return f.turn % 3 === 0 ? { name: 'Swipe', dmg: 22, cells: lanes([2 + ri(s, 2)], [2 + ri(s, 2)]) } : windup('Avalanche', 46, 3); } },
    eel: { name: 'Sand eel', hp: 1.15, relic: 'fang', trick: 'Stop on a gold tile for +50% damage. They sit in the red.',
      act(s, f) { return { name: f.turn % 2 ? 'Surge' : 'Burrow', dmg: 21, cells: f.turn % 2 ? lanes(wall(s), []) : uniq([...randRect(s, 3, 3), ...randRect(s, 2, 3)]), openings: 2 }; } }
  };
  const BOSS = {
    stag: { name: 'Thunderhorn', trick: 'Lightning lanes, stones, and a huge slam you have to break.',
      phases: ['Lightning lanes', 'It calls down stones', 'It is furious'], late: ['Match beside stones to clear them.', 'Match over every crack to stop Skyfall.'],
      act(s, f) { const p = f.phase, t = f.turn - f.phaseTurn, x = X(f.hero), y = Y(f.hero);
        if (p === 0) return t % 2 ? { name: 'Forked bolt', dmg: 23, cells: all((a, b) => Math.abs(a - x) === Math.abs(b - y) || b === y) } : { name: 'Crossing bolts', dmg: 21, cells: lanes([2 + ri(s, 2)], [2 + ri(s, 2)]) };
        if (p === 1) return t % 3 === 2 ? windup('Skyfall', 44, 2) : t % 3 ? { name: 'Antler sweep', dmg: 24, cells: lanes(wall(s), []), stones: 2 } : { name: 'Rockfall', dmg: 21, cells: around(f.hero, 1), stones: 3 };
        return t % 3 === 0 ? windup('Skyfall', 48, 3) : { name: 'Storm surge', dmg: 26, cells: lanes(wall(s), [ri(s, W)]), stones: 1 }; } },
    queen: { name: 'The Mire Queen', trick: 'Silences symbols, spreads fire, and heals off weak combos.', heal: 30,
      phases: ['She silences the board', 'The marsh catches fire', 'She drinks deep'], late: ['Fire hurts twice as much as red.', 'She heals 30 if you make fewer than 5 combos.'],
      act(s, f) { const p = f.phase, t = f.turn - f.phaseTurn, m = ri(s, 4);
        if (p === 0) return t % 2 ? { name: 'Lash', dmg: 23, cells: lanes(wall(s), []), mute: m } : { name: 'Bog ring', dmg: 20, cells: ring(), mute: m };
        if (p === 1) return t % 2 ? { name: 'Wildfire', dmg: 23, cells: lanes([], [ri(s, W)]), fire: 6 } : { name: 'Marsh gas', dmg: 22, cells: uniq([...randRect(s, 3, 3), ...randRect(s, 3, 3)]), fire: 4, openings: 1 };
        return t % 2 ? { name: 'Grasp', dmg: 26, cells: around(f.hero, 1), mute: m, fire: 3 } : { name: 'Drown', dmg: 25, cells: all((x, y) => (f.turn % 4 < 2 ? x : y) < 3), mute: m }; } }
  };
  const TUNE = { hp: [140, 310, 460, 630], boss: 1900, dmg: [0.65, 1.05, 1.4, 1.75], bossDmg: 1.85, rage: 7, red: 3 };
  const HEAL_UNDER = 5;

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
    const s = { v: 2, rng: seed | 0, hunter, heat: heat || 0, stage: 0, relics: [], screen: 'choose', stats: { best: 0, turns: 0, retries: 0 } };
    s.boss = ri(s, 2) ? 'stag' : 'queen';
    s.pool = shuffle(s, Object.keys(MON));
    s.offers = s.pool.splice(0, 2);
    return s;
  }
  const has = (s, r) => s.relics.includes(r);
  const need = s => HUNTERS[s.hunter].need - (has(s, 'eye') ? 4 : 0);
  const foe = s => s.f.boss ? BOSS[s.f.mon] : MON[s.f.mon];

  function startFight(s, mon, boss) {
    const hero = at(2 + ri(s, 2), 3), hp = Math.round(boss ? TUNE.boss : TUNE.hp[s.stage] * MON[mon].hp);
    s.f = { mon, boss: !!boss, hp, max: hp, php: HP, block: has(s, 'pearl') ? 10 : 0, sparks: 0, turn: 0, phase: 0, phaseTurn: 0, hero, path: [hero], fire: {}, free: false, brace: false, stagger: false, stunWait: 0 };
    s.f.board = freshBoard(s, hero);
    s.f.intent = nextIntent(s);
    s.screen = 'fight';
    s.snap = null; s.snap = JSON.stringify(s);
  }
  function retry(s) { const o = JSON.parse(s.snap), n = s.stats.retries + 1, snap = s.snap; for (const k of Object.keys(s)) delete s[k]; Object.assign(s, o); s.snap = snap; s.stats.retries = n; return s; }

  function nextIntent(s) {
    const f = s.f, m = foe(s);
    if (f.intent && f.intent.windup === 2 && !f.intent.broken) { f.intent.windup = 1; return f.intent; }
    const it = m.act(s, f);
    // long fights get angrier, so nobody can stall
    const late = Math.max(0, f.turn - (f.boss ? TUNE.rage + 5 : TUNE.rage));
    it.dmg = Math.round(it.dmg * (f.boss ? TUNE.bossDmg : TUNE.dmg[s.stage]) * (1 + 0.12 * late));
    if (it.weakN) { const c = shuffle(s, all((x, y, i) => i !== f.hero && kindAt(f.board, i) !== STONE && x > 0 && x < 5 && y > 0 && y < 5)); it.weak = []; it.done = [];
      for (const i of c) if (it.weak.length < it.weakN && it.weak.every(w => Math.abs(X(w) - X(i)) + Math.abs(Y(w) - Y(i)) > 1)) it.weak.push(i);
      it.cells = uniq([].concat(...it.weak.map(w => [w, ...near(w)]))); }
    if (it.openings) it.gold = shuffle(s, it.cells.filter(i => i !== f.hero && kindAt(f.board, i) !== STONE)).slice(0, it.openings);
    return it;
  }

  /* ---------- moving: as far as you like, and every step can be taken back ---------- */
  function canStep(s, to) {
    const f = s.f;
    if (!near(f.hero, has(s, 'wing')).includes(to)) return 'far';
    if (f.path.length > 1 && f.path[f.path.length - 2] === to) return 'back';
    return kindAt(f.board, to) === STONE ? 'stone' : 'ok';
  }
  function step(s, to) {
    const f = s.f, r = canStep(s, to);
    if (r === 'back') { undo(s); return r; }
    if (r !== 'ok') return r;
    const b = f.board;[b[f.hero], b[to]] = [b[to], b[f.hero]]; f.hero = to; f.path.push(to);
    return r;
  }
  function undo(s) { const f = s.f; if (f.path.length < 2) return false; f.path.pop(); const to = f.path[f.path.length - 1], b = f.board;[b[f.hero], b[to]] = [b[to], b[f.hero]]; f.hero = to; return true; }
  const redCost = s => TUNE.red + s.heat;
  function redWalk(s) { // what the path so far has cost
    const f = s.f; let n = 0, hurt = 0, free = has(s, 'stride') ? 3 : 0;
    for (let i = 1; i < f.path.length; i++) { const c = f.path[i], fire = f.fire[c], red = f.intent.cells.includes(c); if (!fire && !red) continue; n++; if (free) { free--; continue; } hurt += redCost(s) * (fire ? 2 : 1); }
    return { n, hurt: f.free ? 0 : hurt };
  }

  /* ---------- scoring ---------- */
  const units = (s, g) => s.hunter === 'wren' && g.cells.length === 4 ? 2 : 1;
  function value(s, g) {
    const n = g.cells.length; let v = PER[g.k] * n * (1 + 0.15 * (n - 3));
    if (s.f.intent.mute === g.k) return 0;
    if (g.k === BLADE && foe(s).armor) v = Math.max(0, v - foe(s).armor);
    return v;
  }
  const COMBO = 0.25, LUCKY = 0.1; // planned combos are worth more than lucky ones
  function total(s, groups) {
    const f = s.f, it = f.intent; let dmg = 0, guard = 0, heal = 0, spark = 0, planned = 0, lucky = 0, top = 0, five = false;
    for (const g of groups) { const v = value(s, g); if (g.lucky) lucky += units(s, g); else planned += units(s, g);
      if (g.k === BLADE) { top = Math.max(top, v); if (v && g.cells.length >= 5) five = true; }
      if (g.k === BLADE || g.k === BOLT) dmg += v; else if (g.k === GUARD) { guard += v; if (s.hunter === 'bram') dmg += v; } else if (g.k === HEART) heal += v; else if (v) spark += g.cells.length; }
    if (has(s, 'claw')) dmg += top;
    const mult = 1 + (has(s, 'fang') ? 0.35 : COMBO) * Math.max(0, planned - 1) + LUCKY * (planned ? lucky : Math.max(0, lucky - 1)), red = redWalk(s); let bonus = 1;
    if (s.hunter === 'kestrel') bonus += 0.1 * Math.min(10, red.n);
    if (has(s, 'cinder') && !red.n) bonus += 0.4;
    if (it.gold && it.gold.includes(f.hero)) bonus += 0.5;
    if (f.stagger) bonus += 0.5;
    return { combos: planned + lucky, dmg: Math.round(dmg * mult * bonus), guard: Math.round(guard * mult), heal: Math.round(heal * mult), spark, mult, bonus, stun: has(s, 'hammer') && five && !f.stunWait };
  }
  // order of play: red tiles, hearts, shields, your attack, then the monster's
  function preview(s) {
    const f = s.f, g = order(findGroups(f.board)), t = total(s, g), it = f.intent; t.groups = g;
    const cleared = new Set([].concat(...g.map(q => q.cells)));
    t.breaks = !!(it.weak && it.weak.every(w => it.done.includes(w) || cleared.has(w)));
    t.red = redWalk(s).hurt; t.kill = t.dmg >= f.hp; t.tooHurt = t.red >= f.php;
    t.quiet = it.windup === 2;
    t.take = t.kill || t.breaks || t.stun || t.quiet || f.brace ? 0 : Math.max(0, it.dmg - f.block - t.guard);
    t.end = Math.max(0, Math.min(HP, f.php - t.red + t.heal) - t.take);
    return t;
  }
  const order = g => g.sort((a, b) => (a.k > 1) - (b.k > 1) || b.cells.length - a.cells.length || a.cells[0] - b.cells[0]);

  /* ---------- the turn: returns a list of events for the screen to play ---------- */
  function strike(s) {
    const f = s.f, b = f.board, it = f.intent, ev = [], popped = [], m = foe(s), red = redWalk(s).hurt;
    if (red >= f.php) return null; // you can't die on red tiles: take some steps back
    uid = Math.max(uid, 1 + Math.max(...b.map(q => q.id))); // a reloaded page starts counting again, so skip ids already in use
    if (red) { f.php -= red; ev.push({ t: 'burn', n: red, php: f.php }); }
    for (let w = 0; w < 10; w++) {
      const g = order(findGroups(b)); if (!g.length) break;
      for (const q of g) { q.lucky = w > 0; popped.push(q); const t = total(s, popped); ev.push({ t: 'pop', k: q.k, cells: q.cells, combo: t.combos, mult: t.mult, v: q.k === SPARK ? q.cells.length : Math.round(value(s, q)), lucky: q.lucky, mute: it.mute === q.k }); }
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
    f.stagger = false; f.stunWait = Math.max(0, f.stunWait - 1);
    f.php = Math.min(HP, f.php + r.heal); f.block += r.guard; f.sparks = Math.min(need(s), f.sparks + r.spark); f.hp = Math.max(0, f.hp - r.dmg);
    ev.push({ t: 'hit', dmg: r.dmg, hp: f.hp, php: f.php, block: f.block, heal: r.heal, guard: r.guard, sparks: f.sparks, combos: r.combos, mult: r.mult });
    if (!f.hp) { s.screen = f.boss ? 'won' : 'reward'; ev.push({ t: 'win' }); return ev; }
    if (m.heal && r.combos < HEAL_UNDER && (!f.boss || f.phase === 2)) { f.hp = Math.min(f.max, f.hp + m.heal); ev.push({ t: 'mheal', n: m.heal, hp: f.hp }); }

    /* monster's go: it always hits, unless you stopped it */
    if (it.weak && it.done.length === it.weak.length) { it.broken = true; f.stagger = true; ev.push({ t: 'broken' }); }
    else if (r.stun) { f.stunWait = 2; if (it.windup) it.broken = true; ev.push({ t: 'stun' }); }
    else if (it.windup === 2) ev.push({ t: 'winding', name: it.name });
    else {
      const raw = f.brace ? 0 : it.dmg, lost = Math.max(0, raw - f.block);
      f.block = Math.max(0, f.block - raw); f.php = Math.max(0, f.php - lost);
      ev.push({ t: 'attack', name: it.name, braced: f.brace, raw, lost, php: f.php, block: f.block });
      if (!f.php) { s.screen = 'lost'; s.why = { name: it.name, raw, lost, red }; ev.push({ t: 'lose' }); return ev; }
    }
    for (const c of Object.keys(f.fire)) if (--f.fire[c] <= 0) delete f.fire[c];
    const free = shuffle(s, all((x, y, i) => i !== f.hero));
    if (it.fire) free.slice(0, it.fire).forEach(c => f.fire[c] = 2);
    if (it.stones) { let have = b.filter(q => q.k === STONE).length, n = it.stones; for (const c of free) { if (have >= 6 || !n) break; if (kindAt(b, c) !== STONE) { b[c] = tile(STONE); have++; n--; ev.push({ t: 'stone', c, id: b[c].id }); } } }
    f.turn++; f.free = false; f.brace = false; f.path = [f.hero]; f.undone = null;
    f.block = (s.hunter === 'bram' ? f.block : 0) + (has(s, 'pearl') ? 10 : 0);
    if (f.boss) { const p = f.hp > f.max * 0.66 ? 0 : f.hp > f.max * 0.33 ? 1 : 2; if (p > f.phase) { f.phase = p; f.phaseTurn = f.turn; f.intent = null; ev.push({ t: 'phase', p, text: m.phases[p] }); } }
    f.intent = nextIntent(s);
    ev.push({ t: 'next' });
    return ev;
  }
  function useSkill(s) {
    const f = s.f; if (f.sparks < need(s)) return false; f.sparks = 0;
    if (s.hunter === 'kestrel') f.free = true;
    if (s.hunter === 'bram') f.brace = true;
    if (s.hunter === 'wren') f.board.forEach(t => { if (t.k === SPARK) t.k = BLADE; });
    return true;
  }
  function claim(s) { // take the relic, then offer the next pair
    s.relics.push(MON[s.f.mon].relic); s.stage++; s.f = null; s.snap = null;
    if (s.stage >= 4) { s.screen = 'boss'; s.offers = []; } else { s.offers = s.pool.splice(0, 2); s.screen = 'choose'; }
  }

  const API = { W, H, N, HP, KIND, BLADE, BOLT, GUARD, HEART, SPARK, STONE, HERO, _resetIds: () => { uid = 1; }, HUNTERS, RELICS, MON, BOSS, X, Y, at, near, newRun, startFight, retry, canStep, step, undo, preview, strike, useSkill, claim, redCost, redWalk, need, foe, has, findGroups, rnd, TUNE };
  if (typeof module !== 'undefined') module.exports = API; else root.LS = API;
})(typeof self !== 'undefined' ? self : this);

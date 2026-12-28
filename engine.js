// Rules only: no page code in here, so fights can be simulated in bulk.
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const chance = p => Math.random() < p;
const slotsAt = l => l >= 20 ? 3 : l >= 10 ? 2 : 1;
const petMul = l => 1 + (l - 1) * 0.07;

// A build: {name, ava, lvl, st, wep:[id,plus], arm:[id,plus]|null, charm, sk, pets:[[id,lvl]], petBonus, bonus}
function heroStats(o) {
  const a = AVA[o.ava], s = {}; for (const k in STATS) s[k] = 5 + (o.st[k] || 0) + (a.st[k] || 0);
  const w = WEP[o.wep[0]], wp = 1 + o.wep[1] * 0.06, ar = o.arm && ARM[o.arm[0]], ap = o.arm ? 1 + o.arm[1] * 0.08 : 1, sk = o.sk || {}, b = 1 + (o.bonus || 0);
  return {
    ...s,
    hp: Math.round((70 + o.lvl * 6 + s.vit * 8 + (ar ? ar.hp * ap : 0)) * (1 + (sk.hideskin || 0) * 0.07) * (o.charm === 'heart' ? 1.15 : 1) * b),
    atk: Math.round((w.dmg * wp + s.str * 1.5) * (1 + (sk.heavy || 0) * 0.06) * b),
    speed: Math.round((10 + s.spd * 0.45 + w.spd + (o.charm === 'feather' ? 3 : 0)) * 10) / 10,
    guard: Math.round(ar ? ar.g * ap : 0),
    crit: 0.04 + s.agi * 0.003 + w.crit + (sk.eye || 0) * 0.04 + (o.charm === 'tooth' ? 0.08 : 0),
    dodge: o.charm === 'feather' ? 0.05 : 0, e: w.e
  };
}
function petStats(id, lvl, bonus = 0) { const p = PET[id], m = petMul(lvl) * (1 + bonus); return { hp: Math.round(p.hp * m), atk: Math.round(p.atk * m), speed: p.spd, e: p.e }; }
const petBonusOf = o => (o.petBonus || 0) + ((o.sk || {}).bond || 0) * 0.07 + (o.charm === 'whistle' ? 0.12 : 0);
function heroUnit(o) {
  const s = heroStats(o);
  return { hero: true, name: o.name, look: { ava: o.ava, skin: o.skin || null, wep: o.wep[0], arm: o.arm ? o.arm[0] : null }, lvl: o.lvl, max: s.hp, hp: s.hp, atk: s.atk, spd: s.speed, agi: s.agi, guard: s.guard, crit: s.crit, dodge: s.dodge, e: s.e, tal: o.ava, sk: o.sk || {}, charm: o.charm, ranged: ['bow', 'staff'].includes(WEP[o.wep[0]].type), cast: WEP[o.wep[0]].type };
}
function petUnit(id, lvl, bonus = 0, boss = 0) {
  const s = petStats(id, lvl, bonus), p = PET[id];
  return { hero: false, name: boss ? 'Elder ' + p.n : p.n, pet: id, lvl, scale: boss ? 1.5 : 1, max: Math.round(s.hp * (boss ? 2.4 : 1)), hp: Math.round(s.hp * (boss ? 2.4 : 1)), atk: Math.round(s.atk * (boss ? 1.25 : 1)), spd: s.speed, agi: p.agi, guard: boss ? 15 : 0, crit: 0.06 + (p.ab === 'rend' ? 0.25 : 0), dodge: p.ab === 'swift' ? 0.18 : 0, e: p.e, ab: p.ab, sk: {} };
}
const teamOf = o => [heroUnit(o), ...(o.pets || []).map(([id, l]) => petUnit(id, l, petBonusOf(o)))];

class Battle {
  constructor(a, b, auto) {
    this.teams = [a, b]; this.units = [];
    this.teams.forEach((t, i) => t.forEach((u, j) => { Object.assign(u, { team: i, slot: j, id: this.units.length, g: Math.random() * 35, turns: 0, st: {}, used: {}, dead: false }); this.units.push(u); }));
    this.meter = this.teams.map(t => t[0].tal === 'boltz' ? 25 : 0); this.order = [null, null]; this.auto = [!!auto, true];
    this.turn = 0; this.over = false; this.winner = -1; this.tally = { crit: 0, rally: 0 };
    this.heroTeams = this.teams.map(t => t.some(u => u.hero));
  }
  alive(t) { return this.teams[t].filter(u => !u.dead); }
  canRally(t) { const l = this.teams[t][0]; return !this.over && l.hero && !l.dead && this.meter[t] >= 100; }
  command(t, k) { if (!this.canRally(t) || (k === 'charge' && this.alive(t).length < 2)) return false; this.order[t] = k; return true; }
  charge(u, n) {
    if (!this.teams[u.team][0].hero) return;
    const l = this.teams[u.team][0], k = (l.charm === 'drum' ? 1.35 : 1) * (l.tal === 'boltz' ? 1.1 : 1);
    this.meter[u.team] = Math.min(100, this.meter[u.team] + (u === l ? n : n * 0.45) * k);
  }
  target(u) {
    const f = this.alive(1 - u.team), w = f.map(x => x.ab === 'guard' ? 3.2 : x.hero ? 1.5 : 1); let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < f.length; i++) if ((r -= w[i]) <= 0) return f[i]; return f[f.length - 1];
  }
  hurt(t, dmg, ev, info) {
    dmg = Math.max(1, Math.round(dmg)); let save = false;
    if (dmg >= t.hp && t.tal === 'onyx' && !t.used.flame) { t.used.flame = 1; dmg = t.hp - 1; save = true; }
    t.hp = Math.max(0, t.hp - dmg); ev.push({ t: 'hit', u: t, dmg, hp: t.hp, ...info });
    if (save) ev.push({ t: 'say', u: t, s: 'LAST FLAME' });
    if (t.hp <= 0) {
      if (t.ab === 'rise' && !t.used.rise) { t.used.rise = 1; t.hp = Math.round(t.max * 0.45); t.st = {}; ev.push({ t: 'rise', u: t, hp: t.hp }); }
      else { t.dead = true; ev.push({ t: 'die', u: t }); }
    } else if (t.sk.wind && !t.used.wind && t.hp < t.max * 0.3) { t.used.wind = 1; this.heal(t, t.max * (0.1 + t.sk.wind * 0.08), ev, 'SECOND WIND'); }
    this.check(); return dmg;
  }
  heal(u, n, ev, s) { n = Math.min(u.max - u.hp, Math.round(n)); if (n <= 0 || u.dead) return; u.hp += n; ev.push({ t: 'heal', u, n, hp: u.hp, s }); }
  strike(u, t, mult, ev, opt = {}) {
    if (u.dead || t.dead || this.over) return false;
    const dodge = opt.sure ? 0 : clamp(0.04 + (t.agi - u.agi) * 0.006 + t.dodge, 0.03, 0.4);
    if (chance(dodge)) { ev.push({ t: 'miss', u: t }); this.charge(t, 8); return false; }
    let m = mult * (0.88 + Math.random() * 0.24), edge = 0;
    if (BEATS[u.e] === t.e) { m *= 1.25 + (u.sk.wheel || 0) * 0.08; edge = 1; } else if (BEATS[t.e] === u.e) { m *= 0.8; edge = -1; }
    const crit = opt.crit || (u.tal === 'vesper' && !u.used.ambush) || chance(u.crit); if (u.tal === 'vesper') u.used.ambush = 1;
    if (crit) { m *= u.tal === 'vesper' ? 2 : 1.7; if (u.team === 0 && u.hero) this.tally.crit++; }
    if (u.tal === 'juno' && u.hp < u.max * 0.4) m *= 1.25; if (t.tal === 'rook') m *= 0.9; if (t.st.ward) m *= 0.6;
    if (this.turn > 70) m *= 1 + (this.turn - 70) * 0.06;
    const d = this.hurt(t, u.atk * m * 100 / (100 + t.guard), ev, { crit, edge, e: u.e });
    this.charge(u, 13); this.charge(t, 11);
    if (u.charm === 'leech') this.heal(u, d * 0.12, ev);
    if (t.charm === 'burr' && !this.over && !u.dead) this.hurt(u, d * 0.15, ev, { small: 1 });
    if (!t.dead && !this.over) {
      if (u.ab === 'venom' && chance(0.4)) { t.st.poison = 3; ev.push({ t: 'say', u: t, s: 'POISON' }); }
      if (u.ab === 'burn' && chance(0.4)) { t.st.burn = 3; t.burnD = u.atk * 0.28; ev.push({ t: 'say', u: t, s: 'BURN' }); }
      if (u.ab === 'bite' && chance(0.2)) { t.st.stun = 1; ev.push({ t: 'say', u: t, s: 'STUN' }); }
    }
    return true;
  }
  check() { if (this.over) return; for (const t of [0, 1]) if (!this.teams[t].some(u => !u.dead && (u.hero || !this.heroTeams[t]))) { this.over = true; this.winner = 1 - t; } }
  rally(t, k, ev) {
    const l = this.teams[t][0]; this.meter[t] = 0; this.order[t] = null; if (t === 0) this.tally.rally++;
    ev.push({ t: 'rally', team: t, u: l, k });
    if (k === 'strike') { const g = this.alive(1 - t).sort((a, b) => b.hero - a.hero || a.hp - b.hp)[0]; ev.push({ t: 'act', u: l, g, k: l.ranged ? 'cast' : 'melee', big: 1 }); this.strike(l, g, 2.1, ev, { sure: 1 }); ev.push({ t: 'back', u: l }); }
    if (k === 'shield') for (const u of this.alive(t)) { this.heal(u, u.max * (u === l ? 0.2 : 0.12), ev); u.st = { ward: 2 }; ev.push({ t: 'say', u, s: 'WARD' }); }
    if (k === 'charge') for (const u of this.alive(t)) { if (u === l || this.over) continue; const g = this.target(u); ev.push({ t: 'act', u, g, k: u.ranged ? 'cast' : 'melee' }); this.strike(u, g, 0.95, ev); ev.push({ t: 'back', u }); }
  }
  aiPick(t) { const l = this.teams[t][0], n = this.alive(t).length; if (l.hp < l.max * 0.45 && chance(0.7)) return 'shield'; return n > 2 && chance(0.6) ? 'charge' : 'strike'; }
  step() {
    const ev = []; if (this.over) return ev; this.turn++;
    for (const t of [0, 1]) { if (!this.canRally(t)) { this.order[t] = null; continue; } if (this.auto[t] && !this.order[t]) this.order[t] = this.aiPick(t); if (this.order[t]) { this.rally(t, this.order[t], ev); return ev; } }
    const live = this.units.filter(u => !u.dead), dt = Math.min(...live.map(u => Math.max(0, 100 - u.g) / u.spd));
    live.forEach(u => u.g += dt * u.spd); const u = live.reduce((a, b) => b.g > a.g ? b : a); u.g -= 100; u.turns++; ev.push({ t: 'turn', u });
    if (u.st.ward) u.st.ward--;
    const cool = 1 - (u.sk.salve || 0) * 0.25;
    if (u.st.poison) { u.st.poison--; this.hurt(u, u.max * 0.035 * cool, ev, { dot: 'moss' }); }
    if (u.st.burn && !u.dead && !this.over) { u.st.burn--; this.hurt(u, u.burnD * cool, ev, { dot: 'ember' }); }
    if (u.dead || this.over) return ev;
    if (u.tal === 'bracken') this.heal(u, u.max * 0.022, ev); if (u.ab === 'heads') this.heal(u, u.max * 0.05, ev);
    if (u.st.stun) { u.st.stun = 0; ev.push({ t: 'say', u, s: 'STUNNED' }); return ev; }
    const g = this.target(u), kind = u.ranged ? 'cast' : 'melee';
    if ((u.ab === 'breath' && u.turns % 3 === 0) || (u.sk.sweep && chance(u.sk.sweep * 0.08))) {
      ev.push({ t: 'act', u, g, k: u.ab === 'breath' ? 'breath' : kind, s: u.ab === 'breath' ? '' : 'SWEEP' });
      for (const x of this.alive(1 - u.team)) this.strike(u, x, u.ab === 'breath' ? 0.75 : 0.6, ev); ev.push({ t: 'back', u }); return ev;
    }
    ev.push({ t: 'act', u, g, k: kind });
    if (u.ab === 'heads') for (let i = 0; i < 3; i++) this.strike(u, g, 0.44, ev);
    else {
      this.strike(u, g, 1, ev);
      if ((u.sk.flurry && chance(u.sk.flurry * 0.07)) || (u.tal === 'pip' && chance(0.22))) { if (!g.dead && !this.over) { ev.push({ t: 'say', u, s: 'AGAIN' }); this.strike(u, g, 0.8, ev); } }
      if (u.tal === 'saffi' && chance(0.35)) { const o = this.alive(1 - u.team).filter(x => x !== g); if (o.length && !this.over) this.strike(u, pick(o), 0.8, ev); }
    }
    ev.push({ t: 'back', u });
    if (g.sk.riposte && !g.dead && !u.dead && !this.over && chance(g.sk.riposte * 0.08)) { ev.push({ t: 'say', u: g, s: 'RIPOSTE' }); ev.push({ t: 'act', u: g, g: u, k: g.ranged ? 'cast' : 'melee' }); this.strike(g, u, 0.7, ev); ev.push({ t: 'back', u: g }); }
    return ev;
  }
  run() { while (!this.over && this.turn < 2000) this.step(); return this.winner; }
}

// ---------- rivals ----------
function rivalBuild(lvl, o = {}) {
  lvl = clamp(lvl, 1, MAXL + 6); const st = { str: 0, agi: 0, spd: 0, vit: 0 }, fav = pick(['str', 'agi', 'spd', 'vit']), ks = Object.keys(st);
  for (let i = 0; i < (lvl - 1) * 3; i++) st[chance(0.3) ? fav : pick(ks)]++;
  const best = (T, lag) => { const ok = Object.keys(T).filter(k => T[k].l <= Math.max(1, lvl - lag)); return ok[Math.max(0, ok.length - 1 - (chance(0.35) ? 1 : 0))]; };
  const plus = Math.min(MAXPLUS, Math.floor(lvl / 7 + Math.random() * 1.5)), sk = {}, sks = Object.keys(SKILL);
  for (let i = 0; i < Math.floor(lvl / 2); i++) { const k = pick(sks); if ((sk[k] || 0) < 3) sk[k] = (sk[k] || 0) + 1; }
  const own = Object.keys(PET).filter(k => PET[k].l <= lvl - 1), pets = [];
  if (!o.noPets) while (own.length && pets.length < slotsAt(lvl)) { const i = Math.max(0, own.length - 1 - Math.floor(Math.random() * 2)); const [id] = own.splice(i, 1); if (pets.length === 0 || chance(0.75)) pets.push([id, clamp(1 + Math.floor((lvl - PET[id].l) / 4), 1, MAXPET)]); }
  return { name: o.name || (chance(0.55) ? pick(NAMES) : pick(NAMES) + ' ' + pick(TITLES)), ava: o.ava || pick(Object.keys(AVA)), skin: 'skin' in o ? o.skin : chance(0.16) ? pick(Object.keys(SKIN)) : null, lvl, st, wep: [best(WEP, 1), plus], arm: lvl > 1 ? [best(ARM, 1), plus] : null, bonus: o.bonus || 0, charm: lvl > 8 && chance(0.6) ? pick(Object.keys(CHARM)) : null, sk, pets };
}
function depthTeam(f) {
  const lv = f * 1.25, own = Object.keys(PET).filter(k => PET[k].l <= Math.max(2, lv)), top = own.slice(-4), boss = f % 5 === 0, n = boss ? (f >= 15 ? 3 : 2) : Math.min(3, 1 + Math.floor((f + 1) / 4));
  const team = []; for (let i = 0; i < n; i++) { const id = boss && !i ? own[own.length - 1] : top[(f * 7 + i * 3) % top.length]; team.push(petUnit(id, clamp(1 + Math.floor((lv - PET[id].l) / 4), 1, 10), f * 0.012 + (n === 1 ? 0.25 : 0), boss && !i)); }
  // Scale the whole pack to one smooth difficulty curve, whatever beasts it holds.
  const H = team.reduce((a, u) => a + u.max, 0), A = team.reduce((a, u) => a + u.atk * u.spd / 14, 0), m = (70 + 8 * f + 0.95 * f * f) / Math.sqrt(H * A);
  for (const u of team) { u.max = u.hp = Math.round(u.max * m); u.atk = Math.round(u.atk * m); }
  return team;
}
// ---------- economy ----------
const xpNeed = l => 32 + l * 27;
const winXp = l => 14 + 6 * l, winGold = l => 25 + 9 * l;
const plusCost = (base, p) => Math.round((40 + base * 0.22) * (p + 1) / 5) * 5;
const feedCost = (id, l) => Math.round((30 + PET[id].cost * 0.12) * l / 5) * 5;
const buildCost = l => 150 * (l + 1) * (l + 1);

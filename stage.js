// The stage: draws the camp and plays fights back event by event.
const Stage = {
  actors: [], floats: [], kind: 'camp', shake: 0, power: 2, speed: 1, skip: false, big: 1.2, cur: null, hold: null, ids: '', last: 0, cam: { x: 160, y: 100, z: 1, tx: 160, ty: 100, tz: 1 }, calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  init(cv) { this.cv = cv; cv.width = SW; cv.height = SH; this.g = cv.getContext('2d'); FX.calm = this.calm; const loop = () => { const now = performance.now(), h = this.hold; if (!h || now < h[0] || now > h[1]) this.draw(now); requestAnimationFrame(loop); }; loop(); },
  wait(ms) { return this.skip ? null : new Promise(r => setTimeout(r, ms / this.speed)); },
  actor(u, x, y, dir) { return { u, x, y, hx: x, hy: y, dir, pose: null, hp: u.hp, ghost: u.hp, flash: 0, off: Math.random() * 1000, open: 0, s: u.hero ? this.big : 1.12 * (u.scale || 1) }; },
  reset(kind) { this.kind = kind; this.floats = []; FX.clear(); this.skip = false; this.ids = ''; this.hold = null; this.cam = { x: 160, y: 100, z: 1, tx: 160, ty: 100, tz: 1 }; },
  focus(x, y, z) { if (!this.calm && !this.skip) Object.assign(this.cam, { tx: x, ty: y, tz: z }); },
  wide() { this.cam.tz = 1; },
  // The hero menu: everyone lines up at camp and the chosen one steps forward.
  lineup(list, sel) {
    const ids = list.map(h => h.id + h.n).join(), P = i => [160 + (i - (list.length - 1) / 2) * Math.min(64, 276 / list.length), list[i].id === sel ? 163 : 141 + (i % 2) * 7];
    if (ids !== this.ids) { this.reset('camp'); this.ids = ids; this.big = 1.05; this.still = true; this.actors = list.map((h, i) => { const a = this.actor(teamOf(h.build)[0], ...P(i), i < list.length / 2 ? 1 : -1); a.id = h.id; return a; }); }
    this.actors.forEach((a, i) => { const [x, y] = P(i), was = a.sel; a.sel = a.id === sel; if (a.hy !== y) { a.hx = x; a.hy = y; if (!a.tw) this.move(a, x, y, 220, a.sel ? 12 : 0); } if (a.sel && !was) { a.pose = 'win'; FX.emit(16, { x, y: y - 24, v: 70, c: ['#fff6c0', '#ffc23d', '#f0642a'], ms: 800, floor: y }); clearTimeout(this.cheer); this.cheer = setTimeout(() => { if (a.pose === 'win') a.pose = null; }, 1100); } else if (!a.sel && a.pose === 'win') a.pose = null; });
  },
  parade() { if (!this.ids || this.calm) return; this.actors.forEach((a, i) => { a.x = -40 - i * 34; a.pose = null; a.run = true; const w = this.ids; this.move(a, a.hx, a.hy, 1000 + i * 90).then(() => { a.run = false; if (a.sel && this.ids === w) { a.pose = 'win'; setTimeout(() => { if (a.pose === 'win') a.pose = null; }, 1100); } }); }); },
  camp(build) {
    const [h, ...pets] = teamOf(build); this.reset('camp'); this.big = 1.2; const at = [[230, 146], [94, 154], [284, 167]];
    this.actors = [this.actor(h, 160, 146, 1), ...pets.map((p, i) => this.actor(p, at[i][0], at[i][1], i === 1 ? 1 : -1))]; this.still = true;
  },
  fight(b, kind) {
    dropSprites(); this.reset(kind); this.still = false; const war = b.teams.some(t => t.filter(u => u.hero).length > 1); this.big = war ? 1 : 1.2;
    const H = war ? [[130, 142], [100, 124], [88, 163], [58, 134], [46, 168]] : [[116, 146]], P = war ? [[22, 150]] : [[68, 127], [64, 166], [28, 147]], W = [[100, 150], [58, 128], [42, 167]];
    this.actors = []; b.teams.forEach((t, i) => { let h = 0, p = 0; for (const u of t) { const [x, y] = u.hero ? H[h++] : (b.heroTeams[i] ? P : W)[p++]; this.actors.push(this.actor(u, i ? SW - x : x, y, i ? -1 : 1)); } });
  },
  of(u) { return this.actors.find(a => a.u === u); },
  mid(a) { return a.u.hero ? 30 * a.s : 26 * a.s; },
  move(a, x, y, ms, arc = 0) { if (this.skip) { a.x = x; a.y = y; return; } a.tw = { x0: a.x, y0: a.y, x, y, t: performance.now(), ms: ms / this.speed, arc }; return this.wait(ms); },
  float(a, s, c, big) { if (this.skip) return; const now = performance.now(); for (const f of this.floats) if (f.a === a) f.y -= now - f.t < 420 ? 15 : 5; this.floats.push({ a, s, c, big, x: a.x, y: a.y - (a.u.hero ? 66 : 52) * a.s, t: now }); },
  jolt(p) { const now = performance.now(); this.shake = now; this.power = p; if (p >= 3 && !this.calm && !this.skip) this.hold = [now + 26, now + 26 + (p > 4 ? 100 : 60) / this.speed]; }, // heavy blows freeze for a moment
  tip(a) { const im = fighterSprite(a.u.look, a.pose === 'cast' ? 'cast' : 'idle0', a.s); return { x: a.x + a.dir * (im.tip[0] - FX0) * a.s, y: a.y + (im.tip[1] - FY0) * a.s }; },
  mouth(a) { const P = { dragon: [28, -38], hydra: [28, -32], bird: [28, -30] }[a.u.pet && PET[a.u.pet].art] || [22, -24]; return { x: a.x + a.dir * P[0] * a.s, y: a.y + P[1] * a.s }; },
  async play(e) {
    const a = this.of(e.u), C = { ember: '#ff9a4a', moss: '#b4e868', tide: '#8fe0ff', plain: '#fff3d6' }; FX.sp = this.speed; if (this.skip) FX.clear();
    if (e.t === 'rally') {
      this.float(a, { strike: 'HEROIC STRIKE', shield: 'STAND FIRM', charge: 'CHARGE' }[e.k], '#ffd257', 1); a.pose = 'win'; sfx('rally'); this.focus(a.x, a.y - 30, 1.22);
      if (!this.skip) { FX.dim(e.k === 'strike' ? 1500 : 800); FX.rays(a.x, a.y - this.mid(a), { strike: '#ffd257', shield: '#8fe0ff', charge: '#ff9a4a' }[e.k], 700); FX.sparks(a.x, a.y - 40, ['#fff6c0', '#ffc23d'], 22, 1.2, 14); if (e.k === 'charge') FX.speed(a.dir, 800); }
      await this.wait(640); a.pose = null; this.wide();
    }
    if (e.t === 'act') {
      const g = this.of(e.g), gx = g.hx, gy = g.hy, my = g.y - this.mid(g); this.cur = { a, big: e.big }; if (e.s) this.float(a, e.s, '#ffd257'); if (e.big) this.focus((a.x + gx * 2) / 3, gy - 58, 1.16); const sk = e.big && SKIN[a.u.look.skin];
      if (sk) { a.pose = 'cast'; await this.wait(180); a.pose = 'strike'; if (!this.skip) FX.swarm(sk.fx, a.x + a.dir * 20, a.y - 34, g.x, my, 430); sfx('shoot'); await this.wait(420); }
      if (e.k === 'melee') {
        a.run = true; if (!this.skip) FX.puff(a.x, a.y); const tx = gx - a.dir * (g.u.hero ? 34 : 30 + 12 * g.s) * (a.u.hero ? 1 : 1.12);
        if (e.big) { a.run = false; a.pose = 'wind'; await this.wait(180); await this.move(a, tx, gy + 1, 330, 58); } else await this.move(a, tx, gy + 1, 235, a.u.pet ? 10 : 0);
        a.run = false; if (!e.big) { a.pose = 'wind'; await this.wait(115); } a.pose = 'mid'; await this.wait(45); a.pose = 'strike'; a.open = 1; sfx('swing');
      } else if (e.k === 'breath') {
        a.pose = 'wind'; const m = this.mouth(a); if (!this.skip) FX.charge(m.x, m.y, a.u.e, 330); await this.wait(330); a.open = 1; a.pose = 'strike';
        if (!this.skip) { if (a.u.e === 'ember') { FX.flames(m.x, m.y, g.x, my + 6, 520); sfx('fire'); this.jolt(2); } else if (a.u.e === 'moss') { FX.gasjet(m.x, m.y, g.x, my + 6, 520); sfx('shoot'); } else FX.dim(900); }
        await this.wait(a.u.e === 'tide' ? 150 : 430);
      } else if (a.u.cast === 'bow') { a.pose = 'aim'; await this.wait(190); if (!this.skip) FX.arrow(a.x + a.dir * 26, a.y - 34 * a.s, g.x, my, 190, a.u.e); sfx('shoot'); a.pose = 'loose'; await this.wait(180); }
      else { a.pose = 'cast'; const t = this.tip(a); if (!this.skip) FX.charge(t.x, t.y, a.u.e, 280); sfx('tick'); await this.wait(270); a.pose = 'strike'; if (!this.skip && a.u.e === 'ember') { FX.fireball(t.x, t.y, g.x, my, 270, e.big ? 1.6 : 1); sfx('shoot'); await this.wait(255); } }
    }
    if (e.t === 'hit') {
      a.hp = e.hp; a.flash = performance.now(); a.pose = 'hurt'; const c = e.dot ? C[e.dot] : e.crit ? '#ffd257' : a.u.team ? '#fff3d6' : '#ffb3a0', y = a.y - this.mid(a), q = this.cur;
      this.float(a, (e.crit ? e.dmg + '!' : e.dmg) + (e.edge > 0 ? '+' : ''), c, e.crit);
      if (!this.skip) {
        if (e.dot === 'moss') { FX.gas(a.x, y, 4); sfx('tick'); } else if (e.dot) { FX.explode(a.x, y, 'ember', 0.45); sfx('tick'); } else if (e.small) { FX.sparks(a.x, y, EC.plain, 5, 0.5); sfx('tick'); }
        else if (q) { impactFx(q.a.u, a.x, y, q.a.dir, e.e, e.crit, q.big); if (e.crit) sfx('crit'); }
        if (!e.dot && !e.small) { a.push = { t: performance.now(), d: (q ? q.a.dir : -a.dir) * (e.crit ? 11 : 6) }; a.sq = { t: performance.now(), k: e.crit || (q && q.big) ? 0.24 : 0.13 }; if (e.crit && !this.calm && this.cam.tz === 1) { this.cam.x = a.x; this.cam.y = y; this.cam.tx = a.x; this.cam.ty = y; this.cam.z = 1.09; } this.jolt(q && q.big ? 5 : e.crit ? 3 : 1); }
      }
      await this.wait(e.dot || e.small ? 170 : q && q.big ? 460 : e.crit ? 330 : 240); if (a.pose === 'hurt') a.pose = null;
    }
    if (e.t === 'miss') {
      this.float(a, 'MISS', '#e0d6ea'); sfx('miss'); const x = a.x, q = this.cur; if (!this.skip && q && q.a.u.hero && q.a.u.e === 'tide') FX.bolt(a.x + a.dir * 20, a.y - 14, 0.6);
      a.pose = 'wind'; await this.move(a, x - a.dir * 16, a.y, 110, 9); await this.move(a, x, a.y, 130); a.pose = null;
    }
    if (e.t === 'say') {
      this.float(a, e.s, '#ffd257'); if (!this.skip && e.s === 'WARD') FX.dome(a.x, a.y - this.mid(a), 26 * a.s);
      if (!this.skip && e.s === 'STUN') FX.add(600, (k, now) => { for (let i = 0; i < 3; i++) { const w = now / 160 + i * 2.1; FX.b(a.x + Math.cos(w) * 15 - 1, a.y - 60 * a.s + Math.sin(w) * 4, 4, 4, '#ffd257'); } });
      await this.wait(140);
    }
    if (e.t === 'heal') { a.hp = e.hp; this.float(a, '+' + e.n, '#b4e868'); if (!this.skip) FX.heal(a.x, a.y - 14); if (e.s) this.float(a, e.s, '#b4e868'); await this.wait(150); }
    if (e.t === 'rise') { a.hp = e.hp; this.float(a, 'RISES', '#ffd257', 1); if (!this.skip) { FX.dim(700); FX.explode(a.x, a.y - this.mid(a), 'ember', 1.5); FX.rays(a.x, a.y - 26, '#ff9a4a', 700); } sfx('fire'); await this.wait(520); }
    if (e.t === 'die') { a.hp = 0; a.fall = performance.now(); a.pose = 'hurt'; a.dead = true; a.tr = null; sfx('die'); if (!this.skip) { FX.smoke(a.x, a.y - 8, 8, '#cdbfae'); FX.sparks(a.x, a.y - 16, EC.plain, 12, 0.9, 10); } await this.wait(360); }
    if (e.t === 'back') { a.open = 0; this.cur = null; this.wide(); if (a.dead) return; a.pose = null; if (a.x !== a.hx || a.y !== a.hy) await this.move(a, a.hx, a.hy, 220, 16); }
  },
  finish(w) { if (this.skip) FX.clear(); this.wide(); this.hold = null; if (w === 0) for (const c of ['#ffd257', '#e2434b', '#62c8f6', '#b4e868', '#fff3d6']) FX.emit(22, { x: 160, y: 14, w: 320, h: 60, v: 50, g: 80, drag: 0.9, sway: 7, hold: 1, c: [c], s: 3.4, ms: 2900, floor: 172 }); this.actors.forEach(a => { a.tw = null; a.run = false; a.open = 0; a.hp = a.u.hp; if (!a.u.dead) { a.x = a.hx; a.y = a.hy; a.pose = a.u.team === w ? 'win' : null; } else { a.dead = true; a.fall = a.fall || 1; } }); },
  ambient(g, now) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, t = this.calm ? 0 : now; FX.g = g;
    if (this.kind === 'arena') {
      for (let i = 0; i < 40; i++) { const x = (i * 47) % 318, r = i % 4, u = Math.sin(t / 160 + i * 2.1) > 0.4 ? 1 : 0; R(x, 72 + r * 6 - u * 2, 3, 3, i % 2 ? '#e8bd80' : '#d98a5a'); if (u && i % 5 === 0) R(x + 1, 68 + r * 6, 1, 3, '#f2c14e'); }
      for (const x of [58, 254]) { const f = Math.floor(t / 100 + x) % 3; R(x - 3, 92, 8, 3, '#4a2140'); R(x - 2, 85 - f, 6, 7 + f, '#f0642a'); R(x, 88 - f, 2, 4 + f, '#ffe28a'); }
      for (let i = 0; i < 12; i++) { const k = (t / 5200 + i / 12) % 1; g.globalAlpha = 0.55 * Math.sin(k * 3.14); R((i * 71 + k * 60) % SW, 165 - k * 90, 1, 1, '#ffe9a8'); }
    } else if (this.kind === 'camp') {
      const f = Math.floor(t / 110) % 3; R(114, 121, 16, 3, '#4a2c20'); R(117, 119, 10, 3, '#6b4530'); R(118, 112 - f, 8, 8 + f, '#f0642a'); R(120, 109 - f * 2, 3, 9, '#f0642a'); R(120, 114 - f, 4, 6 + f, '#ffd257'); g.globalAlpha = 0.12 + f * 0.02; FX.disc(122, 122, 34, '#ffc474', 0.27);
      for (let i = 0; i < 10; i++) { g.globalAlpha = Math.max(0, Math.sin(t / 700 + i * 1.7)) * 0.9; R((i * 53 + Math.sin(t / 1900 + i) * 16 + SW) % SW, 84 + (i * 29) % 74 + Math.cos(t / 1500 + i) * 5, 2, 2, '#fff2a0'); }
      for (let i = 0; i < 4; i++) { const k = (t / 2600 + i / 4) % 1; g.globalAlpha = 0.3 * (1 - k); FX.disc(122 + Math.sin(k * 5 + i) * 5, 106 - k * 46, 2 + k * 5, '#d8c0c8'); }
    } else if (this.kind === 'depths') {
      for (const x of [104, 216]) { const f = Math.floor(t / 110 + x) % 3; R(x - 1, 38 - f, 6, 8 + f, '#f0642a'); R(x + 1, 41 - f, 2, 5 + f, '#ffe28a'); }
      for (let i = 0; i < 5; i++) { const y = (t / 9 + i * 77) % 300; if (y < 105) R(20 + i * 68, y, 1, 3, '#8fd0e8'); } for (let i = 0; i < 4; i++) if (Math.sin(t / 900 + i * 2.3) > -0.7) { R(22 + i * 86, 82, 2, 2, '#ff5a4a'); R(27 + i * 86, 82, 2, 2, '#ff5a4a'); }
    } else {
      for (let i = 0; i < 5; i++) { const k = (t / 4200 + i / 5) % 1; g.globalAlpha = 0.35 * (1 - k); FX.disc(268 + Math.sin(k * 4 + i) * 6, 36 - k * 30, 3 + k * 7, '#4a4458'); } g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const k = (t / 6000 + i / 9) % 1; R(SW - ((i * 61 + k * SW) % SW), 60 + (i * 23) % 100 + Math.sin(k * 12) * 6, 2, 1, i % 2 ? '#e8d060' : '#c87a3a'); }
    }
    g.globalAlpha = 1;
  },
  draw(now) {
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    if (this.shake && now - this.shake < 240 && !this.calm) { const q = this.power * (1 - (now - this.shake) / 240); g.translate(Math.round(Math.sin(now / 11) * q), Math.round(Math.cos(now / 8) * q * 0.7)); }
    const c = this.cam, e = 1 - Math.exp(-Math.min(50, now - this.last) * this.speed / 95); this.last = now; c.z += (c.tz - c.z) * e; c.x += (c.tx - c.x) * e; c.y += (c.ty - c.y) * e; if (Math.abs(c.z - c.tz) < 0.004) c.z = c.tz;
    const cl = clamp(c.x - SW / c.z / 2, 0, SW - SW / c.z), ct = clamp(c.y - SH / c.z / 2, 0, SH - SH / c.z); if (c.z !== 1) { g.scale(c.z, c.z); g.translate(-cl, -ct); }
    g.drawImage(scene(this.kind), 0, 0); this.ambient(g, now); FX.draw(g, now, true);
    const list = this.actors.slice().sort((a, b) => a.y - b.y); g.fillStyle = 'rgba(35,18,31,.34)';
    for (const a of list) if (!a.dead) { g.beginPath(); g.ellipse(Math.round(a.x), Math.round(a.y), (a.u.hero ? 13 : 19) * a.s, 4.4, 0, 0, 7); g.fill(); }
    for (const a of list) if (a.sel && !a.tw) { const q = this.calm ? 0.5 : (Math.sin(now / 260) + 1) / 2; FX.g = g; g.globalAlpha = 0.24 + q * 0.12; FX.disc(a.x, a.y, 25, '#ffd257', 0.3); g.globalAlpha = 1; }
    for (const a of list) this.one(g, a, now);
    for (const a of list) if (a.sel && !a.tw) { const y = Math.round(a.y - 82 * a.s - (this.calm ? 0 : (Math.sin(now / 260) + 1) * 2)); FX.g = g; for (const [d, col] of [[1, INK], [0, '#ffd257']]) for (let i = 0; i < 5 + d; i++) FX.b(a.x - 5 - d + i, y + i - d, 11 + d * 2 - i * 2, 1 + d, col); }
    if (!this.still) for (const a of list) if (!a.dead) {
      const w = a.u.hero ? 30 : 26, x = Math.round(a.x - w / 2), y = Math.round(a.y + 5), k = a.hp / a.u.max; g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, 5); g.fillStyle = '#6a3a4a'; g.fillRect(x, y, w, 3);
      a.ghost = a.ghost > a.hp ? Math.max(a.hp, a.ghost - a.u.max * 0.012) : a.hp; g.fillStyle = '#fff3d6'; g.fillRect(x, y, Math.round(w * a.ghost / a.u.max), 3); g.fillStyle = k > 0.5 ? '#7cc25a' : k > 0.25 ? '#f2b43a' : '#e2434b'; g.fillRect(x, y, Math.max(1, Math.round(w * k)), 3);
      let q = x; for (const [s, c] of [['poison', '#a4dc62'], ['burn', '#ff8a4a'], ['ward', '#78d9ee'], ['stun', '#ffd257']]) if (a.u.st && a.u.st[s]) { g.fillStyle = INK; g.fillRect(q - 1, y + 5, 5, 5); g.fillStyle = c; g.fillRect(q, y + 6, 3, 3); q += 6; }
    }
    FX.draw(g, now, false);
    g.setTransform(1, 0, 0, 1, 0, 0); this.floats = this.floats.filter(f => now - f.t < 950); for (const f of this.floats) { const big = f.big || /^\d/.test(f.s) ? 2 : 1, half = String(f.s).length * 2 * big + 3, pop = now - f.t < 70 && big === 2 ? 3 : big; pixText(g, f.s, clamp((f.x - cl) * c.z, half, SW - half), clamp((f.y - ct) * c.z - Math.min(14, (now - f.t) / 30), 40, SH), f.c, pop); }
  },
  one(g, a, now) {
    let lift = 0, dash = 0, qx = 1, qy = 1; if (a.pose !== a.lp) { a.rec = !a.pose && (a.lp === 'strike' || a.lp === 'loose') ? now + 70 : 0; a.lp = a.pose; a.pt = now; }
    if (a.tw) { const k = Math.min(1, (now - a.tw.t) / a.tw.ms), q = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); dash = Math.sign(a.tw.x - a.tw.x0); a.x = a.tw.x0 + (a.tw.x - a.tw.x0) * q; a.y = a.tw.y0 + (a.tw.y - a.tw.y0) * q; lift = Math.sin(k * 3.14) * a.tw.arc; if (a.tw.arc > 20) { const v = Math.abs(Math.cos(k * 3.14)) * 0.12; qy += v; qx -= v * 0.7; } if (k >= 1) { if (a.tw.arc >= 14) { a.sq = { t: now, k: a.tw.arc > 20 ? 0.24 : 0.12 }; if (!this.skip) FX.puff(a.x, a.y); } a.tw = null; } }
    if (a.run && a.tw && !this.skip && now - (a.dust || 0) > 55) { a.dust = now; FX.emit(1, { x: a.x - a.dir * 8, y: a.y - 2, v: 24, arc: 1.6, g: -8, drag: 2, round: 1, al: 0.45, c: ['#f0dfc0', '#d9c09a'], ms: 460, s: 3 }); }
    if (a.sq) { const k = (now - a.sq.t) / 280; if (k < 1) { const w = Math.cos(k * 9) * (1 - k) * a.sq.k; qy -= w; qx += w * 0.8; } else a.sq = null; }
    const t = this.calm ? 0 : now + a.off, s = a.s; let img, ax, ay, hop = 0;
    if (a.u.hero) {
      const f = Math.floor(t / 125), ms = (now - (a.pt || 0)) * this.speed, base = f % 24 === 11 ? 'blink' : 'idle' + f % 8;
      const pose = a.dead ? 'hurt' : a.pose === 'win' ? ['win', 'win2', 'win1', 'win2'][Math.floor(t / 110) % 4] : CLIP[a.pose] ? clipFrame(a.pose, ms) : a.run ? 'run' + Math.floor(now * this.speed / 46) % 8 : a.rec > now ? 'rec' : base;
      a.fr = pose; img = fighterSprite(a.u.look, pose, s); ax = FX0 * s; ay = FY0 * s; if (a.pose === 'win' && !this.calm) hop = Math.abs(Math.sin(t / 190)) * 5;
    }
    else { const fr = a.run ? Math.floor(now / 80) % 2 : Math.floor(t / 430) % 2; img = petSprite(a.u.pet, fr, a.open, s); ax = 34 * s; ay = 60 * s; hop = a.run && !this.calm ? fr * 3 : a.pose === 'win' ? Math.abs(Math.sin(t / 170)) * 8 : 0; if (!this.calm) { const m = Math.min(1, (now - (a.pt || 0)) * this.speed / 110); if (a.pose === 'wind') { qy -= 0.14 * m; qx += 0.1 * m; } else if (a.pose === 'strike' || a.pose === 'mid') { const w = Math.max(0, 1 - (now - a.pt) * this.speed / 260); qx += 0.18 * w; qy -= 0.08 * w; } else if (!a.pose && !a.run) qy += Math.sin(t / 430) * 0.018; } }
    let px = 0; if (a.push) { const k = (now - a.push.t) / 200; if (k < 1) px = a.push.d * Math.sin(k * 3.14); else a.push = null; }
    const put = (dx, al) => {
      g.save(); g.translate(Math.round(a.x + px - dx), Math.round(a.y - hop - lift)); g.scale(a.dir * (this.calm ? 1 : qx), this.calm ? 1 : qy); g.globalAlpha = al;
      if (a.dead) { const k = Math.min(1, (now - a.fall) / 420); if (!a.u.hero) g.globalAlpha = Math.max(0, 1 - (now - a.fall) / 600); g.translate(0, a.u.hero ? -5 * k : 0); g.rotate(-Math.PI / 2 * (k < 0.7 ? k * k / 0.49 : 1 - Math.sin((k - 0.7) / 0.3 * 3.14) * 0.12)); }
      if (a.flash && now - a.flash < 80) g.filter = 'brightness(2.6)'; g.drawImage(img, Math.round(-ax), Math.round(-ay)); g.restore();
    };
    if (dash && !this.calm) { put(dash * 16, 0.18); put(dash * 8, 0.34); } put(0, 1);
    if (!a.u.hero || a.dead || this.calm) return;
    if (['wind2', 'mid', 's1', 'strike', 'over'].includes(a.fr) && a.u.look.wep && a.u.cast !== 'bow') { // the blade leaves a ribbon of light
      const lx = (img.tip[0] - FX0 - 7) * s, ly = (img.tip[1] - FY0 + 36) * s; if (a.fr === 'wind2') a.tr = []; const T = a.tr = a.tr || []; let an = Math.atan2(ly, lx); if (an > 1.7) an -= 6.283;
      if (!T.length || T[T.length - 1].f !== a.fr) T.push({ an, r: Math.hypot(lx, ly), t: now, f: a.fr });
    }
    if (a.tr && a.tr.length > 1) {
      FX.g = g; const C = EC[a.u.e] || EC.plain, T = a.tr; let live = false;
      for (let i = 1; i < T.length; i++) { const age = (now - T[i].t) * this.speed / 170; if (age >= 1) continue; live = true; g.globalAlpha = 0.85 * (1 - age); const p0 = T[i - 1], p1 = T[i], n = Math.max(4, Math.ceil(Math.abs(p1.an - p0.an) * p1.r / 1.6)); for (let j = 0; j <= n; j++) { const q = j / n, an = p0.an + (p1.an - p0.an) * q, w = (3 + i * 2) * (1 - age); for (let d = 0; d < w; d += 1.6) { const r = p0.r + (p1.r - p0.r) * q - d; FX.b(a.x + px + a.dir * (7 * s + Math.cos(an) * r), a.y - lift - 36 * s + Math.sin(an) * r, 2, 2, d < w * 0.3 ? C[0] : d < w * 0.7 ? C[1] : C[2]); } } }
      g.globalAlpha = 1; if (!live && a.fr !== 'over' && a.fr !== 'strike') a.tr = null;
    }
    const w = WEP[a.u.look.wep], ar = ARM[a.u.look.arm]; FX.g = g; // top gear glows and sheds sparks
    if (w && w.t >= 4) {
      const tx = a.x + px + a.dir * (img.tip[0] - FX0) * s, ty = a.y - hop - lift + (img.tip[1] - FY0) * s, C = EC[w.e], top = w.t > 4, n = top ? 7 : 4; g.globalAlpha = (top ? 0.3 : 0.18) + Math.sin(t / 180) * 0.06; FX.disc(tx, ty, top ? 15 : 11, C[2]); FX.disc(tx, ty, top ? 9 : 6, C[1]); g.globalAlpha = 1;
      for (let i = 0; i < n; i++) { const k = (t / 800 + i / n) % 1, z = k < 0.5 ? 2 : 1; FX.b(tx + Math.sin(i * 2.4 + k * 5) * 8 * s, ty + 7 - k * 22, z, z, C[k < 0.35 ? 0 : k < 0.7 ? 1 : 2]); }
    }
    if (ar && ar.t === 7) for (let i = 0; i < 5; i++) { const k = (t / 1500 + i / 5) % 1; g.globalAlpha = 1 - k; FX.b(a.x + px + Math.sin(i * 2 + k * 4) * 17, a.y - 6 - k * 56, 2, 2, '#d8f0ff'); }
    g.globalAlpha = 1;
  }
};

// ---------- sound ----------
let AC = null, soundOn = true, noiseBuf = null;
function sfx(k) {
  if (!soundOn || Stage.skip || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const N = { hit: [[170, 70, 0.09, 'square']], crit: [[320, 60, 0.16, 'sawtooth'], [640, 220, 0.1, 'square']], tick: [[240, 180, 0.05, 'square']], miss: [[500, 760, 0.07, 'triangle']], swing: [[420, 160, 0.07, 'triangle']], shoot: [[700, 260, 0.14, 'triangle']], fire: [[130, 40, 0.3, 'sawtooth']], bolt: [[1400, 90, 0.14, 'sawtooth'], [80, 36, 0.4, 'square', 0.05]], slam: [[95, 32, 0.28, 'square']], die: [[220, 40, 0.34, 'sawtooth']], bonk: [[520, 140, 0.16, 'square'], [900, 1300, 0.12, 'triangle', 0.1]], rally: [[330, 330, 0.09, 'square'], [440, 440, 0.09, 'square', 0.09], [660, 660, 0.18, 'square', 0.18]], win: [[523, 523, 0.1, 'square'], [659, 659, 0.1, 'square', 0.11], [784, 784, 0.1, 'square', 0.22], [1046, 1046, 0.26, 'square', 0.33]], lose: [[330, 300, 0.18, 'triangle'], [262, 230, 0.2, 'triangle', 0.2], [196, 150, 0.4, 'triangle', 0.42]], buy: [[880, 880, 0.06, 'square'], [1318, 1318, 0.14, 'square', 0.07]], tap: [[420, 380, 0.03, 'square']] }[k] || [];
    for (const [a, b, d, w, at = 0] of N) { const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime + at; o.type = w; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); v.gain.setValueAtTime(0.042, t); v.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(v).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
    const nz = { fire: [0.35, 900], bolt: [0.4, 3200], slam: [0.25, 420] }[k];
    if (nz) { if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain(), t = AC.currentTime; s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(nz[1], t); f.frequency.exponentialRampToValueAtTime(120, t + nz[0]); v.gain.setValueAtTime(0.09, t); v.gain.exponentialRampToValueAtTime(0.0005, t + nz[0]); s.connect(f).connect(v).connect(AC.destination); s.start(t); s.stop(t + nz[0]); }
  } catch (e) { /* sound is optional */ }
}

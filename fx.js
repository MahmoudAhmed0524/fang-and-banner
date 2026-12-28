// Fight effects. Each one is a short pixel animation: fn(k) draws it at progress k (0 to 1).
const EC = { ember: ['#fff6c0', '#ffc23d', '#f0642a', '#a02a34'], tide: ['#ffffff', '#c8f4ff', '#62c8f6', '#3a5ec8'], moss: ['#f4ffc0', '#b4e868', '#5fa83e', '#2c5a3c'], plain: ['#ffffff', '#fff0cc', '#d8c49a', '#8a7468'] };
const FX = {
  list: [], P: [], last: 0, g: null, sp: 1, calm: false,
  add(ms, fn, delay = 0, back = false) { this.list.push({ t: performance.now() + delay / this.sp, ms: ms / this.sp, fn, back }); },
  clear() { this.list = []; this.P = []; },
  // Particles with speed, gravity, drag, bounce, sway, and colour and size over their life.
  emit(n, o) {
    if (this.calm) return; const or = (v, d) => v === undefined ? d : v;
    for (let i = 0; i < n && this.P.length < 420; i++) {
      const a = or(o.a, -1.57) + (Math.random() - 0.5) * or(o.arc, 6.283), v = or(o.v, 60) * (0.35 + Math.random() * 0.65);
      this.P.push({ x: o.x + (Math.random() - 0.5) * or(o.w, 0), y: o.y + (Math.random() - 0.5) * or(o.h, 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: or(o.g, 170), drag: or(o.drag, 0), life: or(o.ms, 600) * (0.6 + Math.random() * 0.6), t: 0, c: o.c, s: or(o.s, 2) * (0.6 + Math.random() * 0.7), fl: o.floor, sway: o.sway || 0, ph: Math.random() * 6.28, al: or(o.al, 1), round: o.round, hold: o.hold });
    }
  },
  step(now) {
    const dt = Math.min(50, now - this.last) * this.sp, q = dt / 1000; this.last = now; if (!this.P.length) return;
    this.P = this.P.filter(p => (p.t += dt) < p.life);
    for (const p of this.P) {
      p.vy += p.g * q; p.vx -= p.vx * Math.min(1, p.drag * q); p.vy -= p.vy * Math.min(1, p.drag * q); p.x += p.vx * q; p.y += p.vy * q;
      if (p.fl !== undefined && p.y > p.fl && p.vy > 0) { p.y = p.fl; p.vy *= -0.45; p.vx *= 0.6; }
      const k = p.t / p.life, z = p.s * (p.hold ? 1 : p.round ? 0.6 + k * 0.8 : 1 - k * 0.65), c = p.c[Math.min(p.c.length - 1, Math.floor(k * p.c.length))], x = p.x + Math.sin(p.t / 170 + p.ph) * p.sway;
      this.g.globalAlpha = p.al * (k > 0.7 ? (1 - k) / 0.3 : 1); if (p.round) this.disc(x, p.y, z, c); else this.b(x - z / 2, p.y - z / 2, z, p.hold ? Math.max(1, z * Math.abs(Math.sin(p.t / 120 + p.ph))) : z, c);
    }
    this.g.globalAlpha = 1;
  },
  glow(x, y, r, c, ms, a = 0.24) { this.add(ms, k => { const g = this.g; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.3 * (1 - k) * (1 - k * 0.4); for (let i = 1; i < 9; i++) this.disc(x, y, r * i / 8, c); g.restore(); }); },
  star(x, y, big = 1) { this.add(170, k => { const r = 34 * big * (0.5 + k * 0.7), w = 5 * (1 - k) + 1; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2, l = i % 2 ? 0.6 : 1; this.path(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * l, y + Math.sin(a) * r * l, w, i % 2 ? '#ffe28a' : '#ffffff'); } }); },
  draw(g, now, back) { this.g = g; for (const f of this.list) { if (f.back !== back || now < f.t) continue; const k = (now - f.t) / f.ms; if (k < 1) f.fn(k, now); } if (!back) this.step(now); if (!back) this.list = this.list.filter(f => now < f.t + f.ms); },
  // ---- brushes ----
  b(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); },
  disc(x, y, r, c, sq = 1) { if (r < 0.6) return; this.g.fillStyle = c; x = Math.round(x); y = Math.round(y); const ry = r * sq; for (let j = -Math.floor(ry); j <= ry; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - j * j / (ry * ry))) * r); this.g.fillRect(x - w, y + j, w * 2 + 1, 1); } },
  ring(x, y, r, c, sq = 1, s = 2) { const n = Math.max(10, Math.floor(r * 3)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; this.b(x + Math.cos(a) * r, y + Math.sin(a) * r * sq, s, s, c); } },
  path(x0, y0, x1, y1, w, c) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) this.b(x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w, c); },
  alpha(a, fn) { const g = this.g; g.save(); g.globalAlpha *= clamp(a, 0, 1); fn(); g.restore(); },
  // ---- pieces ----
  sparks(x, y, cols, n, pow = 1, up = 0) { if (this.calm) return; const P = Array.from({ length: n }, () => { const a = Math.random() * 6.283, v = (18 + Math.random() * 34) * pow; return [Math.cos(a) * v, Math.sin(a) * v - up, pick(cols), 1 + Math.random() * 2.4]; }); this.add(480, k => { for (const [vx, vy, c, s] of P) { const e = 1 - (1 - k) * (1 - k); this.b(x + vx * e, y + vy * e + 34 * k * k, s * (1.3 - k), s * (1.3 - k), c); } }); },
  smoke(x, y, n, c = '#6a5a68') { const P = Array.from({ length: n }, () => [(Math.random() - 0.5) * 34, -10 - Math.random() * 26, 3 + Math.random() * 5]); this.add(700, k => this.alpha(0.6 * (1 - k), () => { for (const [dx, dy, r] of P) this.disc(x + dx * (0.4 + k), y + dy * k, r * (0.6 + k * 0.7), c); })); },
  flash(c, a = 0.5, ms = 130) { if (this.calm) return; this.add(ms, k => this.alpha(a * (1 - k), () => this.b(0, 0, SW, SH, c))); },
  explode(x, y, e, big = 1) {
    const C = EC[e]; this.add(330, k => { const r = (8 + 20 * Math.sqrt(k)) * big; if (k < 0.75) { this.disc(x, y, r, C[3]); this.disc(x, y, r * (0.86 - k * 0.3), C[2]); this.disc(x - 1, y - 2, r * (0.64 - k * 0.5), C[1]); this.disc(x - 1, y - 3, r * (0.4 - k * 0.6), C[0]); } this.ring(x, y, r * 1.35, C[1], 0.8, k > 0.6 ? 1 : 2); });
    this.sparks(x, y, C, 16 * big, big); this.smoke(x, y - 6, 6 * big); this.glow(x, y, 52 * big, C[2], 380); this.emit(13 * big, { x, y, v: 135 * big, arc: 3.6, c: C, floor: y + 24, ms: 950, s: 2.6 }); this.emit(7 * big, { x, y: y + 8, w: 30, v: 22, arc: 1, g: -30, sway: 3, c: C, ms: 1300, s: 1.8 }); this.add(420, k => { this.ring(x, y + 22, 10 + 34 * k * big, C[2], 0.26, k > 0.5 ? 1 : 2); }, 0, true);
  },
  fireball(x0, y0, x1, y1, ms, big = 1) {
    const C = EC.ember, H = []; this.add(ms, (k, now) => { const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * 3.14) * 12; this.emit(1, { x, y, h: 8, v: 34, g: 50, c: C, ms: 520, s: 2.4 }); const G = this.g; G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = 0.07; for (let i = 1; i < 6; i++) this.disc(x, y, 6 * i * big, C[2]); G.restore(); H.unshift([x, y]); if (H.length > 13) H.pop(); for (let i = H.length - 1; i > 0; i--) { const r = (8.5 - i * 0.6) * big; this.disc(H[i][0] + Math.sin(now / 30 + i * 2) * i * 0.35, H[i][1] - i * 0.7, r, i > 6 ? C[3] : i > 3 ? C[2] : C[1]); } this.disc(x, y, 9.5 * big, C[2]); this.disc(x + 1, y - 1, 7 * big, C[1]); this.disc(x + 2, y - 2, 4.4 * big, C[0]); });
  },
  bolt(x, y, big = 1) {
    const mk = (x0, y0, x1, y1, n, j) => { const P = [[x0, y0]]; for (let i = 1; i < n; i++) P.push([x0 + (x1 - x0) * i / n + (Math.random() - 0.5) * j, y0 + (y1 - y0) * i / n]); P.push([x1, y1]); return P; };
    const gen = () => { const m = mk(x + (Math.random() - 0.5) * 34, 6, x, y, 9, 22), br = [3, 5, 6].map(i => mk(m[i][0], m[i][1], m[i][0] + (Math.random() - 0.5) * 60, m[i][1] + 22 + Math.random() * 20, 4, 10)); return [m, ...br]; };
    let S0 = gen(), last = 0; const line = (P, w, c) => { for (let i = 1; i < P.length; i++) this.path(...P[i - 1], ...P[i], w, c); }, C = EC.tide;
    this.add(520, k => { this.alpha(1 - Math.max(0, k - 0.6) * 2.5, () => { for (const [dx, r] of [[-26, 9], [-12, 13], [5, 14], [20, 11], [32, 7]]) this.disc(x + dx, 4, r, '#3a3458', 0.7); for (const [dx, r] of [[-14, 8], [4, 10], [18, 7]]) this.disc(x + dx, 1, r, '#5a5480', 0.6); }); });
    this.add(300, (k, now) => { if (now - last > 55) { S0 = gen(); last = now; } const f = k > 0.6 ? (1 - k) / 0.4 : 1; S0.forEach((P, i) => { const w = (i ? 2 : 5) * big * f; line(P, w + 2, C[3]); line(P, w, C[2]); line(P, Math.max(1, w * 0.45), C[0]); }); this.disc(x, y, 12 * big * f, C[2]); this.disc(x, y, 7 * big * f, C[0]); }, 70);
    this.glow(x, y, 60 * big, C[3], 460, 0.3); this.emit(12 * big, { x, y: y + 10, v: 150 * big, arc: 3, c: C, floor: y + 24, ms: 700 });
    let Z = [], zt = 0; this.add(620, (k, now) => { if (now - zt > 60) { zt = now; Z = [0, 1, 2].map(() => mk(x + (Math.random() - 0.5) * 34, y + (Math.random() - 0.5) * 40, x + (Math.random() - 0.5) * 34, y + (Math.random() - 0.5) * 40, 4, 12)); } if (k < 0.85) for (const P of Z) line(P, 1, k < 0.4 ? C[0] : C[2]); }, 260); // static left on the target
    this.flash('#d8f4ff', 0.55, 160); this.sparks(x, y, C, 14 * big, 1.1); this.add(480, k => this.ring(x, y + 18, 8 + 38 * k * big, C[1], 0.24, 2), 70, true); this.add(620, k => this.alpha(1 - k, () => this.disc(x, y + 20, 15 * big, '#2a1f3a', 0.24)), 80, true);
  },
  vines(x, y, big = 1) {
    const C = EC.moss, V = Array.from({ length: 5 + big * 2 }, (_, i) => [(i - 2 - big) * 8 + Math.random() * 4, 26 + Math.random() * 22 * big, Math.random() * 6]);
    this.add(520, k => { const h = k < 0.35 ? k / 0.35 : k > 0.75 ? (1 - k) / 0.25 : 1; for (const [dx, H, ph] of V) { let px = x + dx, py = y + 22; for (let i = 1; i <= 8; i++) { if (i / 8 > h) break; const nx = x + dx * (1 - i * 0.07) + Math.sin(i * 1.1 + ph) * 4, ny = y + 22 - H * i / 8; this.path(px, py, nx, ny, 5 - i * 0.45, C[3]); this.path(px, py, nx, ny, 3 - i * 0.28, C[2]); if (i % 2) { this.b(nx + 2, ny, 3, 1, C[1]); this.b(nx - 4, ny, 3, 1, C[1]); } px = nx; py = ny; } } });
    this.sparks(x, y + 10, C, 10, 0.8, 16); this.glow(x, y + 8, 40 * big, C[3], 420); this.emit(12 * big, { x, y: y + 6, w: 30, v: 78, arc: 2.4, g: 46, drag: 1.4, sway: 5, c: [C[1], C[2], C[2], C[3]], ms: 1500, s: 3, floor: y + 24 });
  },
  slash(x, y, dir, e, r = 26, a0 = -2.1, a1 = 0.9, w = 7) { const C = EC[e]; this.add(230, k => { const h = a0 + (a1 - a0) * Math.min(1, k * 1.9), t = a0 + (a1 - a0) * Math.max(0, k * 1.9 - 0.9); for (let a = t; a < h; a += 0.045) { const q = (a - t) / (a1 - a0 + 0.001), ww = w * Math.sin(Math.min(1, q + 0.15) * 1.9) * (1 - k * 0.5); for (let i = 0; i < ww; i++) this.b(x + dir * Math.cos(a) * (r - i), y + Math.sin(a) * (r - i), 1.6, 1.6, i < ww * 0.3 ? C[0] : i < ww * 0.7 ? C[1] : C[2]); } }); },
  thrust(x, y, dir, e) { const C = EC[e]; this.add(220, k => { const L = 46 * Math.min(1, k * 2.4), f = 1 - k; for (const [oy, w, l] of [[0, 5, 1], [-7, 2, 0.6], [7, 2, 0.6]]) { this.path(x - dir * 30, y + oy, x - dir * 30 + dir * L * l, y + oy, w * f + 1, C[2]); this.path(x - dir * 26, y + oy, x - dir * 30 + dir * L * l, y + oy, w * f * 0.5 + 0.5, C[0]); } this.disc(x + dir * 8, y, 9 * f, C[1]); }); this.sparks(x + dir * 6, y, C, 8, 0.8); },
  slam(x, y, e, big = 1) {
    this.emit(9 * big, { x, y: y + 20, w: 26, v: 52 * big, arc: 3.1, g: 8, drag: 2.4, round: 1, al: 0.5, c: ['#e6d2b0', '#cdb08a', '#b09a88'], ms: 800, s: 5 });
    const C = EC[e], gy = y + 22, R = Array.from({ length: 7 + 4 * big }, () => [(Math.random() - 0.5) * 60 * big, 18 + Math.random() * 30 * big, 2 + Math.random() * 3]);
    this.add(520, k => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; this.alpha(1 - k, () => this.path(x, gy, x + Math.cos(a) * 30 * big, gy + Math.sin(a) * 8, 2, '#3a2230')); } this.ring(x, gy, 8 + 40 * big * Math.sqrt(k), C[1], 0.26, 3 - k * 2); this.ring(x, gy, 4 + 30 * big * Math.sqrt(k), C[2], 0.26, 2); }, 0, true);
    this.add(560, k => { for (const [dx, h, s] of R) { const px = x + dx * k, py = gy - Math.sin(k * 3.14) * h; this.b(px - 1, py - 1, s + 2, s + 2, INK); this.b(px, py, s, s, C[3]); this.b(px, py, s, 1, C[2]); } }); this.smoke(x, gy, 7, '#b09a88');
  },
  bite(x, y, c = '#fff6e0') { this.add(300, k => { const o = k < 0.4 ? 20 * (1 - k / 0.4) : 0, f = k > 0.75 ? 1 - (k - 0.75) * 4 : 1; this.alpha(f, () => { for (let i = -2; i <= 2; i++) for (let j = 0; j < 9; j++) { const w = 7 * (1 - j / 9); this.b(x + i * 8 - w / 2, y - 13 - o + j, w, 1, j < 1 ? '#c89a9a' : c); this.b(x + i * 8 - w / 2, y + 11 + o - j, w, 1, j < 1 ? '#c89a9a' : c); } }); }); this.sparks(x, y, ['#ff8a8a', '#ffffff'], 7, 0.6); },
  claws(x, y, dir, e, big = 1) { const C = EC[e]; this.add(270, k => { const h = Math.min(1, k * 2.4), t = Math.max(0, k * 1.8 - 0.8); for (const o of [-10, 0, 10]) for (let q = t; q < h; q += 0.025) { const w = Math.sin(q * 3.14) * 5 * big; this.b(x + dir * (-15 + q * 30) + o - w / 2, y - 22 * big + q * 44 * big, w + 1, 2, C[2]); this.b(x + dir * (-15 + q * 30) + o - w / 4, y - 22 * big + q * 44 * big, w / 2 + 1, 2, C[0]); } }); },
  gas(x, y, n = 9) { const C = EC.moss, P = Array.from({ length: n }, () => [(Math.random() - 0.5) * 50, (Math.random() - 0.5) * 34, 5 + Math.random() * 8]); this.add(640, k => this.alpha(0.75 * (1 - k * k), () => { for (const [dx, dy, r] of P) { this.disc(x + dx * (0.5 + k * 0.6), y + dy - k * 12, r * (0.5 + k * 0.7), C[2]); this.disc(x + dx * (0.5 + k * 0.6) - 2, y + dy - k * 12 - 2, r * (0.3 + k * 0.4), C[1]); } })); for (let i = 0; i < 3; i++) this.add(420, k => { this.ring(x + P[i][0] * 0.6, y - k * 22, 3, C[0], 1, 1); }, i * 90); },
  web(x, y) { this.add(620, k => { const r = 24 * Math.min(1, k * 4); this.alpha(k > 0.6 ? (1 - k) * 2.5 : 1, () => { for (let i = 0; i < 8; i++) { const a = i * 0.785; this.path(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, '#f4f0ff'); for (const q of [0.35, 0.65, 0.95]) this.path(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, x + Math.cos(a + 0.785) * r * q, y + Math.sin(a + 0.785) * r * q, 1, '#d8d0ee'); } }); }); },
  splash(x, y, e) { const C = EC[e]; this.add(330, k => { for (let i = 0; i < 9; i++) { const a = -3.14 * i / 8, r = 26 * Math.sqrt(k); this.disc(x + Math.cos(a) * r, y + 12 + Math.sin(a) * r * 1.1 + 26 * k * k, 4 * (1 - k) + 1, C[i % 2 + 1]); } }); },
  flames(x0, y0, x1, y1, ms) { const C = EC.ember, n = 34; for (let i = 0; i < n; i++) { const s = (Math.random() - 0.5), q = 0.75 + Math.random() * 0.4; this.add(300, k => { const w = k * q; this.disc(x0 + (x1 - x0) * w, y0 + (y1 - y0) * w + s * 62 * k, 2.5 + 11 * k * (1.1 - k * 0.5), k > 0.75 ? C[3] : k > 0.45 ? C[2] : k > 0.18 ? C[1] : C[0]); }, i / n * ms * 0.75); } },
  gasjet(x0, y0, x1, y1, ms) { const C = EC.moss; for (let i = 0; i < 26; i++) { const s = Math.random() - 0.5; this.add(340, k => this.alpha(0.85, () => this.disc(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + s * 56 * k, 2 + 10 * k, k > 0.6 ? C[3] : k > 0.25 ? C[2] : C[1])), i / 26 * ms * 0.7); } },
  arrow(x0, y0, x1, y1, ms, e) { const C = EC[e], d = Math.sign(x1 - x0); this.add(ms, k => { const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k - Math.sin(k * 3.14) * 8; for (let i = 1; i < 9; i++) this.b(x - d * i * 5, y + Math.sin(i + k * 20) * i * 0.3, 5 - i * 0.4, Math.max(1, 3 - i * 0.3), C[Math.min(3, 1 + Math.floor(i / 3))]); this.b(x - 9, y - 1, 18, 3, INK); this.b(x - 8, y, 16, 1, '#f3e2b8'); this.b(x + d * 8 - 2, y - 2, 5, 5, C[0]); }); },
  charge(x, y, e, ms) { const C = EC[e], P = Array.from({ length: 12 }, (_, i) => [i * 0.523, 20 + Math.random() * 12]); this.add(ms, k => { for (const [a, r] of P) this.b(x + Math.cos(a + k * 3) * r * (1 - k), y + Math.sin(a + k * 3) * r * (1 - k), 2, 2, C[1]); this.disc(x, y, 2 + 6 * k, C[2]); this.disc(x, y, 1 + 3.6 * k, C[0]); }); },
  dome(x, y, r = 28) { const C = EC.tide; this.add(760, k => { const q = Math.min(1, k * 4), R = r * q; this.alpha(k > 0.7 ? (1 - k) * 3.3 : 1, () => { this.alpha(0.24, () => this.disc(x, y, R, C[2], 1.05)); this.ring(x, y, R, C[1], 1.05, 2); for (let i = 0; i < 3; i++) { const a = -2.6 + k * 2.2 + i * 0.16; this.path(x + Math.cos(a) * R * 0.86, y + Math.sin(a) * R * 0.9, x + Math.cos(a + 0.3) * R * 0.86, y + Math.sin(a + 0.3) * R * 0.9, 2, C[0]); } }); }); },
  heal(x, y) { this.glow(x, y - 14, 34, '#5fa83e', 600); this.emit(10, { x, y, w: 30, v: 30, arc: 0.8, g: -22, sway: 3, c: ['#f4ffc0', '#b4e868', '#5fa83e'], ms: 900 }); const P = Array.from({ length: 8 }, () => [(Math.random() - 0.5) * 34, Math.random() * 22, Math.random() * 200]); for (const [dx, dy, d] of P) this.add(520, k => { const c = k > 0.6 ? '#5fa83e' : '#d4ff9a'; this.b(x + dx - 2, y - dy - k * 26, 5, 1.4, c); this.b(x + dx, y - dy - 2 - k * 26, 1.4, 5, c); }, d); },
  dim(ms) { this.add(ms, k => this.alpha(0.55 * Math.min(1, k * 6, (1 - k) * 6), () => this.b(-4, -4, SW + 8, SH + 8, '#140a24')), 0, true); },
  rays(x, y, c, ms) { if (this.calm) return; this.add(ms, k => this.alpha(0.5 * Math.min(1, (1 - k) * 3), () => { const g = this.g; g.fillStyle = c; for (let i = 0; i < 10; i++) { const a = i * 0.628 + k * 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 130, y + Math.sin(a) * 130); g.lineTo(x + Math.cos(a + 0.2) * 130, y + Math.sin(a + 0.2) * 130); g.fill(); } }), 0, true); },
  speed(dir, ms) { const L = Array.from({ length: 22 }, () => [Math.random() * SW, 40 + Math.random() * 130, 20 + Math.random() * 50]); this.add(ms, k => this.alpha(0.6 * (1 - k), () => { for (const [x, y, l] of L) this.b((x + dir * k * 420 + SW * 4) % (SW + 60) - 30, y, l, 1, '#fff6d8'); })); },
  puff(x, y) { this.emit(7, { x, y: y - 2, w: 16, v: 40, arc: 3, g: -6, drag: 3, round: 1, al: 0.5, c: ['#f0dfc0', '#e6d2b0', '#cdb08a'], ms: 520, s: 3.4 }); this.add(300, k => this.alpha(1 - k, () => { for (const d of [-1, 0, 1]) this.disc(x + d * 12 * k + d * 3, y - 3 - k * 5, 4 * (1 - k * 0.5), '#e6d2b0'); }), 0, true); },
  swarm(kind, x0, y0, x1, y1, ms) { for (let i = 0; i < 9; i++) { const s = (i - 4) * 9, h = Math.random() * 6; this.add(ms, (k, now) => { const c = swarmSprite(kind, Math.floor(now / 80 + i) % 2), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + Math.sin(k * 3.14) * s + Math.sin(k * 14 + h) * 4; const g = this.g; g.save(); g.translate(Math.round(x), Math.round(y)); if (x1 < x0) g.scale(-1, 1); g.drawImage(c, -9, -7); g.restore(); }, i * 26); } }
};
function swarmSprite(kind, f) { const k = 's/' + kind + f; if (!ART[k]) { const p = new Px(20, 15); SWARM[kind](p, f); ART[k] = p.line().canvas(); } return ART[k]; }

// Which effect belongs to which attacker.
function impactFx(u, x, y, dir, e, crit, big) {
  const k = crit || big ? 1.35 : 1, B = big ? 1.7 : k; if (crit || big) FX.star(x, y, big ? 1.4 : 1);
  FX.emit(crit || big ? 16 : 8, { x, y, a: dir > 0 ? -0.7 : -2.44, arc: 1.5, v: crit || big ? 210 : 145, c: EC[e] || EC.plain, floor: y + 26, ms: 620, s: 2.2 }); // chips fly away from the blow
  if (u.hero) {
    const w = u.cast;
    if (w === 'sword') FX.slash(x - dir * 8, y, dir, e, 28 * k, -2.2, 1.1, 8 * k);
    if (w === 'dagger') { FX.slash(x - dir * 8, y, dir, e, 22 * k, -1.9, 0.9, 5); setTimeout(() => FX.slash(x - dir * 8, y, dir, e, 24 * k, 1.6, -1.1, 5), Stage.skip ? 0 : 70 / FX.sp); }
    if (w === 'axe') { FX.slash(x - dir * 10, y - 4, dir, e, 32 * k, -2.6, 1.3, 11 * k); FX.slam(x, y, e, 0.7 * k); }
    if (w === 'hammer') FX.slam(x, y, e, 1.15 * k);
    if (w === 'spear') FX.thrust(x, y, dir, e);
    if (e === 'ember') FX.explode(x, y, e, w === 'staff' ? 1.25 * k : 0.62 * B); else if (e === 'tide') FX.bolt(x, y, 0.8 * B); else if (e === 'moss') FX.vines(x, y, 0.9 * B); else FX.sparks(x, y, EC.plain, 9 * k, 0.8);
    sfx(e === 'ember' ? 'fire' : e === 'tide' ? 'bolt' : w === 'hammer' || w === 'axe' ? 'slam' : 'hit'); return;
  }
  const a = PET[u.pet].art, ab = PET[u.pet].ab;
  if (a === 'slime') { FX.splash(x, y, 'tide'); sfx('hit'); }
  else if (a === 'quad') { if (ab === 'rend') FX.claws(x, y, dir, 'plain', k); else if (ab === 'guard') FX.slam(x, y, 'plain', 0.7); else FX.bite(x, y); if (ab === 'burn') FX.explode(x, y, 'ember', 0.6 * k); sfx(ab === 'burn' ? 'fire' : 'hit'); }
  else if (a === 'toad') { FX.splash(x, y, 'moss'); FX.gas(x, y, 5); sfx('hit'); }
  else if (a === 'bird') { FX.claws(x, y, dir, e, k); if (e === 'ember') { FX.explode(x, y, e, 0.95 * k); sfx('fire'); } else { FX.bolt(x, y, 0.6 * k); sfx('bolt'); } }
  else if (a === 'spider') { FX.web(x, y); FX.splash(x, y, 'moss'); sfx('hit'); }
  else if (a === 'golem') { FX.slam(x, y, 'plain', 1.3 * k); sfx('slam'); }
  else if (a === 'hydra') { FX.bite(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 16); if (crit) FX.bolt(x, y, 0.8); sfx(crit ? 'bolt' : 'hit'); }
  else { FX.claws(x, y, dir, e, k * 1.15); if (e === 'ember') { FX.explode(x, y, e, 0.85 * k); sfx('fire'); } else if (e === 'tide') { FX.bolt(x, y, k); sfx('bolt'); } else { FX.gas(x, y, 10); sfx('hit'); } }
}

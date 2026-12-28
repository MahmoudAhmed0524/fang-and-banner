// Pixel art. Every sprite is drawn by code onto a tiny grid: shapes get three
// tones from one light direction (top left), then a dark outline.
const INK = '#23121f';
const toneCache = {}, edge = {};
function mix(a, b, k) {
  const p = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map(i => Math.round(p(a, i) + (p(b, i) - p(a, i)) * k).toString(16).padStart(2, '0')).join('');
}
function tone(c, t) {
  if (!t) return c;
  const k = c + t;
  return toneCache[k] || (toneCache[k] = t > 0 ? mix(c, '#fff3c4', t * 0.22) : mix(c, '#2c1238', -t * 0.24));
}
class Px {
  constructor(w, h, s = 1) {
    this.s = s; this.w = Math.ceil(w * s); this.h = Math.ceil(h * s);
    this.d = new Array(this.w * this.h).fill(null);
  }
  put(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  scan(x0, y0, x1, y1, fn) {
    const s = this.s;
    for (let y = Math.max(0, Math.floor(y0 * s)); y <= Math.min(this.h - 1, Math.ceil(y1 * s)); y++)
      for (let x = Math.max(0, Math.floor(x0 * s)); x <= Math.min(this.w - 1, Math.ceil(x1 * s)); x++) {
        const c = fn((x + 0.5) / s, (y + 0.5) / s);
        if (c) this.put(x, y, c);
      }
  }
  ell(cx, cy, rx, ry, c, flat) {
    this.scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry;
      if (a * a + b * b > 1) return null;
      const l = -a * 0.5 - b * 0.85;
      return tone(c, flat ? 0 : l > 0.74 ? 2 : l > 0.36 ? 1 : l < -0.72 ? -2 : l < -0.28 ? -1 : 0);
    });
    return this;
  }
  limb(x0, y0, x1, y1, r0, r1, c, flat) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    this.scan(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / q));
      const ox = x - x0 - dx * t, oy = y - y0 - dy * t, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r) return null;
      const l = (-ox * 0.6 - oy * 0.8) / r;
      return tone(c, flat ? 0 : l > 0.72 ? 2 : l > 0.3 ? 1 : l < -0.74 ? -2 : l < -0.3 ? -1 : 0);
    });
    return this;
  }
  poly(pts, c, t = 0) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    this.scan(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? tone(c, t) : null;
    });
    return this;
  }
  dot(x, y, w, h, c) {
    const s = this.s, x0 = Math.round(x * s), y0 = Math.round(y * s);
    const ww = Math.max(1, Math.round(w * s)), hh = Math.max(1, Math.round(h * s));
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) this.put(x0 + i, y0 + j, c);
    return this;
  }
  line() {
    const o = this.d.slice(), { w, h } = this;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (this.d[y * w + x]) continue;
      const q = (y < h - 1 && this.d[(y + 1) * w + x]) || (x > 0 && this.d[y * w + x - 1]) || (x < w - 1 && this.d[y * w + x + 1]) || (y > 0 && this.d[(y - 1) * w + x]);
      if (q) o[y * w + x] = edge[q] || (edge[q] = mix(q, INK, 0.8)); // outline tinted by the colour it borders
    }
    this.d = o; return this;
  }
  canvas() {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    this.d.forEach((v, i) => {
      if (!v) return;
      const n = parseInt(v.slice(1), 16);
      im.data[i * 4] = n >> 16; im.data[i * 4 + 1] = n >> 8 & 255; im.data[i * 4 + 2] = n & 255; im.data[i * 4 + 3] = 255;
    });
    g.putImageData(im, 0, 0); return c;
  }
}

// ---------- beasts (76 x 64, feet at y 60, facing right) ----------
const BEAST = {
  slime(p, c, f, m) {
    p.ell(34, 48 + f, 17 + f, 12 - f, c); p.dot(18 - f, 55, 33 + f * 2, 4, tone(c, -1)); p.ell(27, 41 + f, 4, 2, '#ffffff', true);
    p.dot(38, 45 + f, 3, 5, INK); p.dot(46, 45 + f, 2, 5, INK); m ? p.ell(43, 54, 4, 3, '#7a2447', true) : p.dot(41, 53, 5, 1, INK);
  },
  quad(p, c, f, m, k) {
    const s = k.big || 0, by = 42 - s + f, hx = 51, hy = 32 - s + f;
    if (k.bush) { p.limb(17, by, 6, by - 10 + f * 2, 4, 6, c); p.ell(5, by - 13 + f * 2, 3.5, 4, k.b); }
    else p.limb(17, by - 2, 7, by - 9 + f * 3, 2.4, 1.4, c);
    for (const x of [21, 42]) p.limb(x + 4, by + 3, x + 5, 57, 3, 2.4, tone(c, -1));
    p.ell(32, by, 17, 9 + s, c); p.ell(33, by + 5, 11, 4, k.b, true);
    for (const x of [21, 42]) { p.limb(x - 1, by + 3, x, 57, 3.4, 2.6, c); p.ell(x + 1, 58, 3.6, 2.2, k.b); }
    if (k.mane) for (let i = 0; i < 6; i++) p.poly([[20 + i * 5, by - 7 - s], [21 + i * 5, by - 14 - s], [27 + i * 5, by - 7 - s]], k.mane);
    p.limb(43, by - 2, hx - 2, hy + 1, 7, 7, c);
    if (k.flop) p.ell(45, hy - 1, 3.6, 6.5, tone(c, -1)); else { p.poly([[43, hy - 4], [43, hy - 15], [50, hy - 6]], c, -1); p.poly([[49, hy - 5], [51, hy - 15], [56, hy - 5]], c); }
    p.ell(hx, hy, 8.6, 8, c); p.ell(hx + 8, hy + 3, k.pig ? 5 : 6, k.pig ? 5 : 3.6, k.b);
    if (m) { p.poly([[hx + 3, hy + 5], [hx + 13, hy + 5], [hx + 10, hy + 11], [hx + 4, hy + 9]], '#7a2036'); p.dot(hx + 10, hy + 5, 1, 2, '#fff'); }
    p.dot(hx + 12, hy + 1, 3, 2, INK); p.dot(hx + 2, hy - 2, 2, 3, INK);
    if (k.pig) { p.limb(hx + 7, hy + 8, hx + 12, hy + 1, 1.6, 0.8, '#fff3d6'); }
  },
  toad(p, c, f, m) {
    p.ell(22, 52, 9, 7, tone(c, -1)); p.ell(34, 46 + f, 19, 12 - f, c); p.ell(42, 51, 12, 6, '#e6dfa0', true);
    for (const [x, y] of [[22, 40], [29, 37], [19, 46], [34, 42]]) p.ell(x, y + f, 2, 1.7, '#a7583f');
    p.ell(38, 33 + f, 5, 5, c); p.ell(49, 34 + f, 5, 5, c); p.ell(39, 33 + f, 3, 3, '#ffd257', true); p.ell(50, 34 + f, 3, 3, '#ffd257', true); p.dot(39, 32 + f, 2, 3, INK); p.dot(50, 33 + f, 2, 3, INK);
    p.dot(34, 45 + f, 19, 1, INK); if (m) p.limb(50, 46, 70, 44, 2, 2.6, '#e8607a');
    p.limb(43, 52, 46, 58, 3, 2.5, c); p.limb(23, 55, 28, 59, 3, 2.2, c);
  },
  bird(p, c, f, m, k) {
    const y = 28 + f * 3;
    for (const i of [0, 1, 2]) p.limb(24, y + 6, 4 + i * 3, y + 9 + i * 6 + (k.fire ? f * 2 : 0), 3, 1.4, i % 2 ? k.b : c);
    f ? p.poly([[26, y + 2], [10, y + 20], [22, y + 22], [40, y + 5]], c, -1) : p.poly([[28, y], [10, y - 22], [26, y - 19], [41, y]], c, -1);
    p.ell(33, y + 5, 13, 8, c); p.ell(39, y + 8, 8, 5, k.b, true); p.ell(48, y - 2, 7.6, 7, c);
    if (k.fire) p.poly([[42, y - 7], [40, y - 17], [46, y - 11], [50, y - 18], [52, y - 7]], k.b);
    p.poly([[54, y - 5], [64, y + 1], [54, y + 2]], '#f2b43a'); if (m) p.poly([[54, y + 2], [61, y + 6], [53, y + 5]], '#d98a22');
    p.dot(50, y - 4, 2, 3, INK); p.dot(48, y - 6, 5, 1, INK);
    f ? p.poly([[32, y + 2], [18, y + 24], [31, y + 24], [44, y + 5]], c, 1) : p.poly([[31, y + 3], [20, y - 21], [35, y - 17], [43, y + 4]], c, 1);
    for (const x of [33, 40]) { p.limb(x, y + 12, x + 2, y + 18, 1.2, 1, '#d98a22'); p.dot(x + 1, y + 18, 5, 1, '#d98a22'); }
  },
  spider(p, c, f, m, k) {
    for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const x = 30 + i * 5, ex = 14 + i * 14 + s * 4, ky = 30 + (i % 3 ? 0 : 5) + (i + s & 1 ? f : 0); p.limb(x, 46, (x + ex) / 2 + (i < 2 ? -6 : 6), ky, 1.7, 1.5, tone(c, s ? 0 : -1)); p.limb((x + ex) / 2 + (i < 2 ? -6 : 6), ky, ex, 59, 1.5, 0.9, tone(c, s ? 0 : -1)); }
    p.ell(24, 40 + f, 14, 11, c); p.poly([[19, 35 + f], [28, 35 + f], [21, 45 + f], [30, 45 + f]], k.b); p.ell(43, 46, 9, 7.4, c);
    for (const [x, y] of [[43, 42], [48, 42], [41, 46], [46, 46]]) p.dot(x, y, 2, 2, '#ff5a6a'); p.limb(47, 51, 50, m ? 60 : 56, 1.5, 0.8, '#fff3d6'); p.limb(42, 51, 43, m ? 60 : 56, 1.5, 0.8, '#fff3d6');
  },
  golem(p, c, f, m, k) {
    p.limb(18, 32 + f, m ? 14 : 10, 50 + f, 6, 7, tone(c, -1)); p.limb(26, 48, 24, 57, 6, 6, tone(c, -1)); p.limb(41, 48, 43, 57, 6, 6, c);
    p.poly([[14, 24 + f], [34, 17 + f], [54, 25 + f], [50, 48], [36, 54], [20, 49]], c); p.poly([[14, 24 + f], [34, 17 + f], [54, 25 + f], [35, 30 + f]], c, 1); p.poly([[20, 49], [36, 54], [50, 48], [51, 42], [36, 46], [19, 42]], c, -1);
    p.poly([[32, 9 + f], [47, 7 + f], [52, 15 + f], [49, 24 + f], [34, 24 + f]], c); p.poly([[32, 9 + f], [47, 7 + f], [51, 12 + f], [33, 13 + f]], c, 1); p.dot(41, 16 + f, 3, 3, k.b); p.dot(47, 16 + f, 2, 3, k.b);
    p.ell(36, 37, 4, 4, k.b); p.poly([[14, 24 + f], [20, 19 + f], [29, 20 + f], [22, 26 + f]], '#79a844');
    m ? p.limb(50, 30, 64, 42, 6, 8, c) : p.limb(52, 31 + f, 57, 49 + f, 6, 7.4, c);
  },
  dragon(p, c, f, m, k) {
    const wy = f ? 0 : 7;
    p.poly([[30, 34], [16, 6 + wy], [40, 9 + wy], [43, 30]], k.w, -1);
    p.limb(22, 47, 9, 53, 6, 4, c); p.limb(9, 53, 3, 43, 4, 1.6, c); p.poly([[0, 44], [2, 35], [8, 42]], k.w);
    p.ell(40, 52, 5, 6, tone(c, -1)); p.ell(43, 58, 5, 2.4, tone(c, -1));
    p.ell(30, 44, 14, 12, c); p.ell(36, 48, 8, 8, k.b); for (let i = 0; i < 4; i++) p.dot(31 + (i > 2 ? 1 : 0), 42 + i * 4, 12, 1, tone(k.b, -1));
    p.limb(37, 37, 46, 24 + f, 7, 5, c); p.limb(41, 38, 49, 26 + f, 3, 2.4, k.b, true);
    const hx = 51, hy = 18 + f;
    p.limb(hx - 3, hy - 4, hx - 12, hy - 12, 2, 0.8, '#f3e2b8'); p.limb(hx, hy - 5, hx - 5, hy - 15, 2, 0.8, '#f3e2b8');
    if (m) { p.limb(hx + 4, hy + 5, hx + 12, hy + 10, 2.6, 1.8, c); p.poly([[hx + 5, hy + 3], [hx + 16, hy + 3], [hx + 11, hy + 9]], '#7a2036'); }
    p.ell(hx, hy, 8, 6.6, c); p.ell(hx + 9, hy + 2, 7, 4, c); p.dot(hx + 13, hy - 1, 2, 1, INK); p.dot(hx + 3, hy - 3, 3, 3, '#ffe36b'); p.dot(hx + 5, hy - 3, 1, 3, INK);
    if (!m) p.dot(hx + 6, hy + 4, 9, 1, INK); p.dot(hx + 11, hy + 5, 1, 2, '#fff');
    for (const [x, y] of [[38, 26], [33, 32], [20, 38], [13, 46]]) p.poly([[x - 3, y + 3], [x - 3, y - 4], [x + 4, y + 2]], k.w);
    p.ell(24, 51, 7, 7, c); p.ell(27, 58, 6, 2.6, c); for (const i of [0, 3, 6]) p.dot(26 + i, 59, 1, 2, '#fff3d6'); p.limb(38, 42, 47, 45 - f, 2.6, 2, c);
    p.poly([[26, 36], [4, 10 + wy], [17, 9 + wy], [27, 4 + wy], [36, 34]], k.w); p.limb(29, 36, 17, 9 + wy, 1.2, 1, c); p.limb(29, 36, 5, 11 + wy, 1.2, 1, c); p.limb(29, 36, 27, 5 + wy, 1.3, 1, c);
  },
  hydra(p, c, f, m, k) {
    p.limb(20, 51, 8, 55, 6, 4, c); p.limb(8, 55, 2, 47, 3.5, 1.4, c);
    const neck = (x0, y0, x1, y1, x2, y2, d) => {
      const cc = tone(c, d); p.limb(x0, y0, x1, y1, 5.4, 4.4, cc); p.limb(x1, y1, x2, y2, 4.4, 3.8, cc);
      p.poly([[x2 - 7, y2], [x2 - 11, y2 - 8], [x2 + 2, y2 - 5]], k.w); if (m) p.poly([[x2 + 2, y2 + 2], [x2 + 12, y2 + 3], [x2 + 7, y2 + 9], [x2 + 1, y2 + 7]], '#7a2036');
      p.ell(x2, y2, 6.6, 5.4, cc); p.ell(x2 + 7, y2 + 1.5, 5.4, 3.2, cc); p.dot(x2 + 2, y2 - 2, 3, 2, '#ffe36b'); p.dot(x2 + 4, y2 - 2, 1, 2, INK); p.dot(x2 + 8, y2 + 5, 1, 2, '#fff');
    };
    neck(24, 40, 13, 25, 21, 12 + f * 2, -1); neck(34, 40, 34, 22, 42, 9 - f * 2 + 3, -1);
    p.ell(29, 47, 18, 11, c); p.ell(36, 51, 10, 7, k.b); for (let i = 0; i < 3; i++) p.dot(30, 47 + i * 4, 14, 1, tone(k.b, -1));
    neck(41, 43, 50, 36, 56, 27 + f * 2, 0); p.ell(18, 56, 6, 4, c); p.ell(42, 57, 6, 3.4, c); for (const i of [0, 3]) { p.dot(20 + i, 58, 1, 2, '#fff3d6'); p.dot(44 + i, 58, 1, 2, '#fff3d6'); }
  }
};
const ART = {};
let spriteCount = 0; // old rivals are dropped so long sessions stay light
function dropSprites() { if (spriteCount < 500) return; spriteCount = 0; for (const q in ART) if (q.startsWith('f/')) delete ART[q]; }
function fighterSprite(look, pose = 'idle0', s = 1) {
  const k = ['f', look.ava, look.skin, look.wep, look.arm, pose, s].join('/');
  if (!ART[k]) { spriteCount++; ART[k] = drawFighter(look, pose, s); }
  return ART[k];
}
function petSprite(id, frame = 0, open = 0, scale = 1) {
  const k = ['p', id, frame, open, scale].join('/');
  if (!ART[k]) { const q = PET[id], p = new Px(76, 64, scale); BEAST[q.art](p, q.c, frame, open, q.k || {}); ART[k] = p.line().canvas(); }
  return ART[k];
}

// ---------- icons ----------
const ICON = {
  gold: p => { p.ell(8, 8, 6, 6.4, '#f2b43a'); p.dot(7, 5, 2, 6, '#a8651c'); },
  gem: p => { p.poly([[3, 5], [6, 2], [11, 2], [14, 5], [8.5, 14]], '#d8487c'); p.poly([[3, 5], [6, 2], [9, 5]], '#d8487c', 1); p.poly([[8, 5], [14, 5], [8.5, 14]], '#d8487c', -1); },
  horn: p => { p.limb(3, 11, 9, 10, 1.4, 2.4, '#e9d3a0'); p.limb(9, 10, 12, 4, 2.4, 3.2, '#e9d3a0'); p.dot(6, 9, 1, 4, '#b34b35'); },
  arena: p => { drawWeapon(p, 4, 13, -0.85, { type: 'dagger', c: '#dfe8ee' }); drawWeapon(p, 12, 13, -2.29, { type: 'dagger', c: '#aebccb' }); },
  hero: p => { p.ell(8, 8, 5.6, 6, '#aebccb'); p.dot(7, 7, 7, 2, INK); p.poly([[7, 2], [1, 1], [3, 7]], '#c8452f'); },
  pets: p => { p.ell(8, 10, 4, 3.6, '#c98a4b'); for (const [x, y] of [[3, 6], [6, 3], [10, 3], [13, 6]]) p.ell(x, y, 1.8, 2, '#c98a4b'); },
  shop: p => { p.poly([[2, 6], [14, 6], [12, 14], [4, 14]], '#a8683a'); p.dot(2, 3, 12, 3, '#c8452f'); p.dot(5, 3, 2, 3, '#fff3d6'); p.dot(10, 3, 2, 3, '#fff3d6'); p.dot(7, 9, 3, 3, '#f2b43a'); },
  depths: p => { p.poly([[2, 14], [2, 6], [5, 2], [11, 2], [14, 6], [14, 14]], '#8b7f8e'); p.poly([[5, 14], [5, 8], [7, 5], [10, 5], [11, 8], [11, 14]], '#2c1238'); p.dot(6, 10, 1, 1, '#ffd257'); p.dot(9, 10, 1, 1, '#ffd257'); },
  clan: p => { p.limb(4, 2, 4, 14, 0.9, 0.9, '#8a5a34'); p.poly([[5, 2], [14, 2], [12, 6], [14, 10], [5, 10]], '#c8452f'); p.dot(7, 4, 3, 3, '#f2b43a'); },
  ember: p => { p.poly([[8, 1], [13, 8], [12, 13], [8, 15], [4, 13], [3, 8], [6, 7]], '#e8562f'); p.poly([[8, 7], [10, 11], [8, 14], [6, 11]], '#ffd257'); },
  moss: p => { p.poly([[2, 13], [3, 5], [9, 2], [14, 2], [13, 9], [8, 13]], '#6aa53b'); p.limb(3, 13, 11, 5, 0.7, 0.6, '#35602b', true); },
  tide: p => { p.poly([[10, 1], [3, 9], [7, 9], [5, 15], [13, 6], [9, 6], [12, 1]], '#62c8f6'); p.poly([[10, 1], [3, 9], [6, 8], [11, 1]], '#e4fbff'); },
  plain: p => { p.ell(8, 8, 4, 4, '#a99a8c'); },
  heart: p => { p.ell(5.5, 6, 3.4, 3.4, '#d6404c'); p.ell(10.5, 6, 3.4, 3.4, '#d6404c'); p.poly([[2, 7], [14, 7], [8, 14]], '#d6404c'); },
  shield: p => { p.poly([[2, 3], [8, 1], [14, 3], [13, 10], [8, 15], [3, 10]], '#3f8f95'); p.poly([[8, 1], [14, 3], [13, 10], [8, 15]], '#3f8f95', -1); }
};
function charmIcon(c) { return p => { p.limb(4, 2, 8, 7, 0.7, 0.7, '#e9d3a0', true); p.limb(12, 2, 8, 7, 0.7, 0.7, '#e9d3a0', true); p.ell(8, 10, 4.2, 4.2, c); p.dot(6, 8, 1, 1, '#ffffff'); }; }
function wepIcon(w) { const m = { sword: 9, dagger: 4, axe: 10, hammer: 8, spear: 9, staff: 5, bow: 1 }[w.type] * (1 + (w.t - 1) * 0.1), a = w.type === 'bow' ? -0.5 : -0.85; return p => drawWeapon(p, 34 - Math.cos(a) * m, 34 - Math.sin(a) * m, a, w); }
const EMBLEM = ['fang', 'sun', 'eye', 'tower', 'moon', 'thorn'];
function crestDraw(e, c) {
  return p => {
    p.poly([[2, 1], [22, 1], [22, 18], [12, 26], [2, 18]], c); p.poly([[12, 1], [22, 1], [22, 18], [12, 26]], c, -1); const w = '#fff3d6';
    if (e === 'fang') { p.poly([[6, 6], [10, 6], [9, 17]], w); p.poly([[14, 6], [18, 6], [15, 17]], w); }
    if (e === 'sun') { p.ell(12, 11, 4, 4, w, true); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.limb(12 + Math.cos(a) * 6, 11 + Math.sin(a) * 6, 12 + Math.cos(a) * 7.4, 11 + Math.sin(a) * 7.4, 0.8, 0.8, w, true); } }
    if (e === 'eye') { p.poly([[4, 11], [12, 5], [20, 11], [12, 17]], w); p.ell(12, 11, 3, 3, INK, true); }
    if (e === 'tower') { p.dot(8, 8, 8, 10, w); p.dot(7, 5, 2, 4, w); p.dot(11, 5, 2, 4, w); p.dot(15, 5, 2, 4, w); p.dot(11, 13, 2, 5, INK); }
    if (e === 'moon') { p.ell(12, 11, 6, 6, w, true); p.ell(15, 9, 5, 5, tone(c, -1), true); }
    if (e === 'thorn') { p.limb(12, 5, 12, 19, 0.9, 0.9, w, true); for (const y of [7, 11, 15]) { p.limb(12, y + 2, 7, y - 1, 0.9, 0.6, w, true); p.limb(12, y + 2, 17, y - 1, 0.9, 0.6, w, true); } }
  };
}
const URLS = {};
function urlOf(key, w, h, fn) {
  if (!URLS[key]) { const p = new Px(w, h); fn(p); URLS[key] = p.line().canvas().toDataURL(); }
  return URLS[key];
}
const icon = (n, cls = '') => `<img class="ic ${cls}" alt="" src="${urlOf('i' + n, 16, 16, ICON[n])}">`;
function crop(cv, x, y, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, -x, -y); return c.toDataURL(); }
function face(look) { const k = 'face' + look.ava + look.skin; return URLS[k] || (URLS[k] = crop(fighterSprite({ ava: look.ava, skin: look.skin }), 17, 8, 48, 42)); }
function body(look) { const k = 'body' + [look.ava, look.skin, look.wep, look.arm]; return URLS[k] || (URLS[k] = fighterSprite(look).toDataURL()); }
function petUrl(id) { const k = 'pet' + id; return URLS[k] || (URLS[k] = petSprite(id).toDataURL()); }

// ---------- pixel lettering ----------
const GLYPH = { A: 25755, B: 65656, C: 34443, D: 65556, E: 74647, F: 74644, G: 34553, H: 55755, I: 72227, J: 11152, K: 55655, L: 44447, M: 57755, N: 65555, O: 25552, P: 65644, Q: 25563, R: 65655, S: 34216, T: 72222, U: 55557, V: 55552, W: 55775, X: 55255, Y: 55222, Z: 71247, 0: 75557, 1: 26227, 2: 71747, 3: 71717, 4: 55711, 5: 74717, 6: 74757, 7: 71122, 8: 75757, 9: 75717, '+': '02720', '-': '00700', '!': 22202 };
function pixText(g, str, x, y, c, s = 1) {
  str = String(str).toUpperCase(); x = Math.round(x - (str.length * 4 - 1) * s / 2); y = Math.round(y);
  const pass = (ox, oy, col) => {
    g.fillStyle = col;
    [...str].forEach((ch, i) => { const r = GLYPH[ch]; if (r === undefined) return; [...String(r)].forEach((n, j) => { for (let b = 0; b < 3; b++) if (+n >> (2 - b) & 1) g.fillRect(x + (i * 4 + b) * s + ox, y + j * s + oy, s, s); }); });
  };
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [0, 2]]) pass(a, b, INK);
  pass(0, 0, c);
}

// ---------- scenes ----------
const SW = 320, SH = 176, SCENES = {};
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function scene(kind) {
  if (SCENES[kind]) return SCENES[kind];
  const c = document.createElement('canvas'); c.width = SW; c.height = SH; const g = c.getContext('2d'), R = rnd(77);
  const B = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const sky = (cols, h) => { // ordered dither between bands
    const M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (let y = 0; y < h; y++) { const t = y / h * (cols.length - 1), i = Math.floor(t), k = t - i; for (let x = 0; x < SW; x++) { g.fillStyle = k > (M[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? cols[Math.min(i + 1, cols.length - 1)] : cols[i]; g.fillRect(x, y, 1, 1); } }
  };
  const hills = (y, amp, col, k) => { for (let x = 0; x < SW; x++) { const h = Math.sin(x / 31 * k) * amp + Math.sin(x / 13 * k + 2) * amp * 0.4; B(x, y - h, 1, SH, col); } };
  const ground = (y, a, b, d) => { B(0, y, SW, SH, a); B(0, y, SW, 2, tone(a, 1)); for (let i = 0; i < 190; i++) { const yy = y + 5 + R() * (SH - y - 5), w = 3 + (yy - y) / 6 * R(); B(R() * SW, yy, w, 1, R() > 0.5 ? b : d); } };
  if (kind === 'arena' || kind === 'camp') {
    sky(['#4a2a5e', '#a0406a', '#ec7a5c', '#ffc474'], 88); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(236, 52, 13, 0, 7); g.fill();
    for (const [x, y, w] of [[30, 20, 46], [66, 25, 34], [180, 14, 52], [270, 27, 40]]) { B(x, y, w, 3, '#f19a7a'); B(x + 6, y - 2, w - 18, 2, '#ffb98a'); }
  }
  if (kind === 'arena') {
    for (let x = -6; x < SW; x += 26) { B(x, 42, 26, 50, '#8f4a52'); B(x, 42, 26, 3, '#c57a62'); B(x + 7, 52, 12, 18, '#4a2140'); B(x + 9, 50, 8, 2, '#4a2140'); B(x + 20, 45, 2, 47, '#75394a'); }
    B(0, 72, SW, 28, '#5c2b45'); for (let r = 0; r < 4; r++) for (let x = (r % 2) * 3; x < SW; x += 6) { const col = ['#d98a5a', '#b9586a', '#5b9a96', '#e2b872', '#7a4a7c'][Math.floor(R() * 5)]; B(x, 74 + r * 6, 4, 5, tone(col, -1)); B(x + 1, 73 + r * 6, 3, 3, R() > 0.5 ? '#c98a62' : '#7d4a3a'); }
    B(0, 97, SW, 9, '#a45e50'); B(0, 97, SW, 2, '#d98f6b'); for (let x = 8; x < SW; x += 32) B(x, 99, 1, 7, '#75394a');
    for (const x of [24, 88, 216, 280]) { B(x, 40, 16, 44, '#b3303c'); B(x + 11, 40, 5, 44, '#8a2238'); B(x, 40, 16, 3, '#f2c14e'); B(x + 5, 54, 6, 8, '#f2c14e'); g.fillStyle = '#5c2b45'; g.beginPath(); g.moveTo(x, 85); g.lineTo(x + 8, 78); g.lineTo(x + 16, 85); g.fill(); }
    for (const x of [-8, 152, 304]) { B(x, 34, 20, 66, '#b9706a'); B(x + 13, 34, 7, 66, '#8f4a52'); B(x - 3, 30, 26, 6, '#e0a07a'); B(x - 2, 96, 24, 8, '#c57a62'); B(x + 4, 40, 1, 54, '#d98f6b'); B(x + 9, 40, 1, 54, '#a45e50'); }
    ground(106, '#e0a869', '#c78a52', '#f2c98a'); for (let i = 0; i < 26; i++) { const y = 114 + R() * 58, w = 1 + R() * 3; B(R() * SW, y, w + 1, 2, '#a86f42'); } for (const [x, y] of [[20, 166], [296, 160], [160, 172]]) { B(x, y, 9, 2, '#efe3c4'); B(x + 2, y + 2, 6, 1, '#a86f42'); }
  } else if (kind === 'camp') {
    hills(74, 9, '#8d4a70', 1); hills(88, 6, '#5e3560', 1.6);
    for (const [x, s] of [[14, 1], [46, 0.7], [286, 1], [256, 0.75], [306, 0.8]]) { B(x - 2, 96 - 14 * s, 4, 22 * s, '#3e2338'); for (let i = 0; i < 4; i++) B(x - (4 + i * 4) * s, 96 - (52 - i * 11) * s, (8 + i * 8) * s, 12 * s, i % 2 ? '#2f4a4c' : '#3a5b57'); }
    ground(104, '#7f9450', '#667c42', '#a5b160'); for (let i = 0; i < 46; i++) { const x = R() * SW, y = 108 + R() * 62; B(x, y, 1, 3, '#5a7038'); B(x + 1, y - 1, 1, 4, '#a5b160'); if (i % 4 === 0) { B(x + 4, y, 2, 2, ['#ffd86b', '#f3e6c8', '#e87a8a'][i % 3]); B(x + 4, y + 2, 1, 2, '#5a7038'); } }
    g.fillStyle = '#b3303c'; g.beginPath(); g.moveTo(74, 62); g.lineTo(40, 116); g.lineTo(108, 116); g.fill(); g.fillStyle = '#e8d2a0'; g.beginPath(); g.moveTo(74, 62); g.lineTo(56, 116); g.lineTo(70, 116); g.lineTo(82, 116); g.lineTo(94, 116); g.fill(); g.fillStyle = '#3e2338'; g.beginPath(); g.moveTo(74, 80); g.lineTo(65, 116); g.lineTo(84, 116); g.fill(); B(73, 50, 2, 13, '#8a5a34'); B(75, 50, 12, 6, '#f2c14e');
    B(228, 82, 4, 34, '#6b4530'); B(258, 82, 4, 34, '#6b4530'); B(224, 88, 42, 4, '#8a5a34'); for (const [x, c1] of [[232, '#aebccb'], [241, '#d98f6b'], [250, '#aebccb']]) { B(x, 80, 2, 30, c1); B(x - 2, 106, 6, 2, '#f2c14e'); }
  } else if (kind === 'depths') {
    B(0, 0, SW, SH, '#2a2138'); for (let y = 0; y < 104; y += 13) for (let x = (y / 13 % 2) * -14; x < SW; x += 28) { const k = R(); B(x + 1, y + 1, 26, 11, k > 0.7 ? '#4b3f5c' : k > 0.3 ? '#40354f' : '#382e47'); B(x + 1, y + 1, 26, 1, '#5d5070'); }
    for (const x of [40, 152, 264]) { B(x, 0, 18, 106, '#5d5070'); B(x + 12, 0, 6, 106, '#40354f'); B(x - 3, 98, 24, 8, '#6d6082'); }
    for (const x of [104, 216]) { B(x, 48, 4, 14, '#8a5a34'); B(x - 2, 46, 8, 4, '#6b4530'); g.fillStyle = 'rgba(255,170,80,.13)'; for (const r of [34, 24, 14]) { g.beginPath(); g.arc(x + 2, 42, r, 0, 7); g.fill(); } }
    ground(104, '#5f5266', '#4d4256', '#7a6b80');
  } else {
    sky(['#2f6f7c', '#6fae9f', '#f0d79a'], 84); hills(72, 11, '#7fa79a', 0.8); hills(88, 7, '#4f7f74', 1.5);
    B(250, 40, 44, 56, '#5b5568'); for (let i = 0; i < 5; i++) B(250 + i * 10, 34, 5, 7, '#5b5568'); B(266, 74, 12, 22, '#2c1f38'); B(284, 40, 10, 56, '#474256');
    for (let i = 0; i < 12; i++) { const x = 10 + i * 19 + R() * 8; B(x, 74, 1, 26, '#3e2338'); B(x + 1, 74, 8, 6, i % 2 ? '#b3303c' : '#d8a03a'); }
    ground(98, '#9aa355', '#7d8a45', '#bcc070'); for (let i = 0; i < 14; i++) B(R() * SW, 104 + R() * 66, 8 + R() * 12, 2, '#8a6a45');
  }
  return SCENES[kind] = c;
}

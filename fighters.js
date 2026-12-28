// Fighters, skins, weapons and armour. Gear has tiers (t): higher tiers get
// bigger silhouettes, ornaments and a glow on the stage.
const TIER = [null, ['Common', '#c9b48a'], ['Fine', '#9cc27a'], ['Rare', '#6fb0d8'], ['Epic', '#b48ae0'], ['Legendary', '#ffc24d']];
const GOLD = '#f0b63c', WOOD = '#8a5a34';

// ---------- skins: figures from old stories, drawn from scratch ----------
const SKIN = {
  dracula: { n: 'Count Dracula', head: 'drac', skin: '#d9d3dc', cloth: '#332838', trim: '#c01f38', legs: '#2a2230', boot: '#1c1622', cape: '#3a1826', lining: '#c01f38', fx: 'bat', d: 'Heroic strike sends a swarm of bats', gems: 60, usd: 4.99 },
  ape: { n: 'Ape King', head: 'ape', skin: '#8a6a58', cloth: '#4a3a40', trim: GOLD, legs: '#4a3a40', boot: '#3a2c32', big: 1.5, fx: 'rock', d: 'Heroic strike hurls boulders', gems: 80, usd: 6.99 },
  frank: { n: "Frankenstein's Creature", head: 'frank', skin: '#8fa8a0', cloth: '#5a4a3c', trim: '#3a3040', legs: '#454050', boot: '#2c2430', big: 0.8, fx: 'spark', d: 'Heroic strike throws live sparks', gems: 45, usd: 3.99 },
  mummy: { n: 'Mummy King', head: 'mummy', skin: '#dccb9c', cloth: '#dccb9c', trim: '#2f8f9a', legs: '#cdb988', boot: '#b8a273', wrap: 1, fx: 'scarab', d: 'Heroic strike calls scarabs', gems: 40, usd: 2.99 },
  medusa: { n: 'Medusa', head: 'medusa', skin: '#9cc27a', cloth: '#7a4a8a', trim: '#4f9a4a', legs: '#6a8f4a', boot: '#c99a3a', fx: 'snake', d: 'Heroic strike looses her snakes', gems: 60, usd: 4.99 },
  wukong: { n: 'Monkey King', head: 'wukong', skin: '#f0c89a', cloth: '#d8482f', trim: GOLD, legs: '#e0a83a', boot: '#3a2c40', cape: '#c8322f', lining: GOLD, fx: 'cloud', d: 'Heroic strike rides in on a cloud', gems: 70, usd: 5.99 },
  anubis: { n: 'Anubis', head: 'anubis', skin: '#3a3448', cloth: '#e8d9ae', trim: GOLD, legs: '#3a3448', boot: GOLD, fx: 'scarab', d: 'Heroic strike calls scarabs', gems: 60, usd: 4.99 },
  pumpkin: { n: 'Headless Rider', head: 'pumpkin', skin: '#4a3a4a', cloth: '#3a3044', trim: '#f07a2a', legs: '#2f2838', boot: '#221b2a', cape: '#2f2440', lining: '#f07a2a', fx: 'bat', d: 'Heroic strike sends a swarm of bats', gems: 45, usd: 3.99 },
  werewolf: { n: 'Werewolf', head: 'wolfman', skin: '#7a7488', cloth: '#7a7488', trim: '#a83a3a', legs: '#4f6a8a', boot: '#66607a', big: 0.9, fx: 'claw', d: 'Heroic strike tears with ghost claws', gems: 50, usd: 3.99 },
  beard: { n: 'Captain Blackbeard', head: 'beard', skin: '#d6a27c', cloth: '#7a2436', trim: GOLD, legs: '#e8d9ae', boot: '#2c2028', cape: '#4a1c2c', lining: '#7a2436', fx: 'coin', d: 'Heroic strike fires a broadside of gold', gems: 40, usd: 2.99 }
};

// ---------- weapons ----------
function drawWeapon(p, x, y, a, w) {
  const t = w.t || 1, c = w.c, ac = w.a || GOLD, z = 1 + (t - 1) * 0.1;
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const at = (d, n = 0) => [x + dx * d * z + nx * n * z, y + dy * d * z + ny * n * z];
  const seg = (d0, d1, r0, r1, col, n0 = 0, n1 = 0, flat) => p.limb(...at(d0, n0), ...at(d1, n1), r0, r1, col, flat);
  const poly = (pts, col, tn) => p.poly(pts.map(q => at(q[0], q[1])), col, tn);
  const gem = (d, r, n = 0) => { p.ell(...at(d, n), r, r, ac); p.dot(...at(d + 0.6, n - 0.8), 1, 1, '#ffffff'); };
  if (w.type === 'sword' || w.type === 'dagger') {
    const sw = w.type === 'sword', L = sw ? 21 + t * 2 : 13 + t * 2, gz = sw ? 1 : 0.6, b = (w.type === 'sword' ? 2.1 : 1.9) + t * 0.28;
    if (t >= 5) for (const s of [-1, 1]) for (const d of [7, 13, 19]) poly([[d, s * b * 0.6], [d + 2, s * (b + 2.6)], [d + 7, s * b * 0.6]], ac, 0);
    if (t === 3) for (const d of [6, 10]) poly([[d, -b], [d - 1.5, -b - 3], [d + 3, -b]], c, -1);
    poly([[3, -b], [L - 4, -b * 0.9], [L + 1, 0], [L - 4, b * 0.9], [3, b]], c); poly([[3, -b], [L - 4, -b * 0.9], [L + 1, 0], [3, -0.3]], c, 2);
    if (t >= 2) seg(5, L - 5, 0.5, 0.4, t >= 5 ? '#ffffff' : ac, 0, 0, true);
    seg(-4, 2, 1.3, 1.3, '#5a3040'); p.ell(...at(-5), 1.7, 1.7, GOLD);
    if (t >= 3) { poly([[1, -2 * gz], [2, -7.5 * gz], [6, -8 * gz], [4, -2 * gz]], GOLD); poly([[1, 2 * gz], [2, 7.5 * gz], [6, 8 * gz], [4, 2 * gz]], GOLD, -1); gem(2.6, 2.2 * gz); } else seg(3, 3, 1.4, 1.4, GOLD, -4.4, 4.4);
  } else if (w.type === 'axe') {
    seg(-7, 22, 1.4, 1.4, WOOD); if (t >= 3) for (const d of [-4, 0, 4]) seg(d, d + 1, 1.7, 1.7, ac);
    const blade = (s, k) => { poly([[11, s], [7, s * 9 * k], [10, s * 11 * k], [15, s * 12 * k], [21, s * 11 * k], [23, s * 8 * k], [19, s]], c, s < 0 ? 0 : -1); poly([[7, s * 9 * k], [10, s * 11 * k], [15, s * 12 * k], [21, s * 11 * k], [23, s * 8 * k], [15, s * 9 * k]], c, 2); };
    blade(-1, 1); if (t >= 4) { blade(1, 0.9); poly([[21, -2.4], [30, 0], [21, 2.4]], c, 1); gem(15, 2.8); } else if (t >= 2) gem(15, 1.8);
  } else if (w.type === 'hammer') {
    seg(-7, 16, 1.5, 1.5, WOOD); const h = 5 + t * 0.8;
    poly([[13, -h - 2], [23, -h - 2], [24, 0], [23, h + 2], [13, h + 2], [12, 0]], c); poly([[19, -h - 2], [23, -h - 2], [24, 0], [23, h + 2], [19, h + 2]], c, 1); poly([[12, -h - 2.6], [24, -h - 2.6], [24, -h], [12, -h]], t >= 3 ? ac : c, 1); poly([[12, h], [24, h], [24, h + 2.6], [12, h + 2.6]], t >= 3 ? ac : c, -1);
    if (t >= 5) { for (const n of [-6, 0, 6]) poly([[23, n - 2], [30, n], [23, n + 2]], ac, 1); seg(15, 21, 0.7, 0.7, '#e4fbff', -4, 4, true); seg(21, 15, 0.7, 0.7, '#e4fbff', -4, 4, true); } if (t >= 3) gem(18, 2.4);
  } else if (w.type === 'spear') {
    seg(-15, 19, 1.2, 1.2, WOOD); if (t >= 2) for (const d of [-12, 8, 14]) seg(d, d + 1.4, 1.7, 1.7, ac);
    if (t >= 4) { poly([[17, -2], [20, -7], [29, -8], [36, -2], [28, 1.5], [18, 2]], c); poly([[20, -7], [29, -8], [36, -2], [28, -4]], c, 2); poly([[17, 2], [22, 7], [24, 3]], ac, 1); gem(18, 2.4); poly([[14, 1], [6, 7], [9, 2]], '#d8436a'); }
    else { poly([[18, -3.8], [30, 0], [18, 3.8]], c); poly([[18, -3.8], [30, 0], [18, 0]], c, 2); }
  } else if (w.type === 'staff') {
    seg(-13, 13, 1.4, 1.6, t >= 3 ? '#5a3448' : WOOD); if (t >= 3) for (const d of [-9, -1, 7]) seg(d, d + 1.2, 1.9, 1.9, GOLD);
    poly([[12, -1], [15, -7], [23, -7], [18, -4], [15, 0]], GOLD); poly([[12, 1], [15, 7], [23, 7], [18, 4], [15, 0]], GOLD, -1);
    p.ell(...at(20), 5, 5, c); p.ell(...at(20), 2.8, 2.8, ac, true); p.dot(...at(21, -1.6), 1, 1, '#ffffff');
  } else if (w.type === 'bow') {
    const e = [at(-2, -17), at(4, -11), at(7, -5), at(7, 5), at(4, 11), at(-2, 17)];
    p.limb(...e[0], ...e[5], 0.5, 0.5, '#fff3d6', true); for (let i = 0; i < 5; i++) p.limb(...e[i], ...e[i + 1], i % 4 ? 1.9 : 1.4, i % 4 ? 1.9 : 1.4, c);
    if (t >= 2) { poly([[-2, -17], [-7, -19], [3, -12]], ac); poly([[-2, 17], [-7, 19], [3, 12]], ac); gem(7, 2.2); }
  }
}

// ---------- poses ----------
// arm: front arm angle, wa: weapon angle, l: stride, cp: cape sway
const POSE = {
  wind: { arm: -2.1, wa: -2.5, lean: -3, l: 5, bob: 1, cp: -1 }, wind2: { arm: -2.4, wa: -2.8, lean: -4.5, l: 6, bob: 1.6, cp: -3 },
  mid: { arm: -1.1, wa: -1.1, lean: 2, l: 7, cp: 5 }, strike: { arm: 0.1, wa: 0.35, lean: 5, l: 9, bob: 1, cp: 9 }, over: { arm: 0.5, wa: 0.85, lean: 6, l: 10, bob: 2, cp: 6 },
  aim: { arm: -0.05, wa: -0.05, lean: -2, l: 5 }, loose: { arm: -0.2, wa: -0.12, lean: -4, l: 6, cp: -2 },
  cast: { arm: -0.9, wa: -1.2, lean: 1, l: 5, bob: -1, cp: 6 }, cast2: { arm: -1.05, wa: -1.3, lean: 0, l: 5, bob: -1.6, cp: 9 },
  hurt0: { arm: 2.1, wa: 1.1, lean: -8, l: 6, hurt: 1, cp: -5 }, hurt: { arm: 1.7, wa: 0.8, lean: -5, l: 4, hurt: 1, cp: -2 },
  win: { arm: -1.35, wa: -1.5, bob: -1, cp: 3 }, win1: { arm: -1.1, wa: -1.3, bob: 0.4, cp: 6 }
};
const mixPose = (a, b, k) => { const o = { hurt: k < 0.5 ? a.hurt : b.hurt }; for (const q of ['arm', 'wa', 'bob', 'lean', 'l', 'cp']) o[q] = (a[q] || 0) * (1 - k) + (b[q] || 0) * k; return o; };
for (let i = 0; i < 8; i++) { // smooth breathing and running loops
  const f = i / 8 * 6.283, q = (1 - Math.cos(f)) / 2, c = Math.cos(f), n = Math.sin(f);
  POSE['idle' + i] = { arm: 0.55 + 0.14 * q, wa: -1 + 0.09 * q, bob: q * 1.1, cp: 1.4 - 1.4 * Math.cos(f - 0.8) };
  POSE['run' + i] = { run: 1, l: 9 * c, lf: Math.max(0, -n) * 5, lb: Math.max(0, n) * 5, arm: 0.6 - 0.32 * c, wa: -0.52 - 0.1 * c, lean: 3.4, bob: -Math.abs(n) * 1.6, cp: 7.5 + 1.8 * Math.sin(f * 2) };
}
POSE.blink = { ...POSE.idle3, blink: 1 };
for (const [k, a, b, q] of [['w1', 'idle0', 'wind', 0.4], ['w2', 'idle0', 'wind', 0.8], ['s1', 'mid', 'strike', 0.55], ['rec', 'over', 'idle0', 0.5], ['c1', 'idle0', 'cast', 0.5], ['a1', 'idle0', 'aim', 0.5], ['h2', 'hurt', 'idle0', 0.5], ['win2', 'win', 'win1', 0.5]]) POSE[k] = mixPose(POSE[a], POSE[b], q);
// A clip plays its frames in order and holds the last one: [frame, milliseconds]
const CLIP = {
  wind: [['w1', 35], ['w2', 40], ['wind', 60], ['wind2', 0]], mid: [['mid', 0]], strike: [['s1', 26], ['strike', 70], ['over', 0]], aim: [['a1', 60], ['aim', 0]], loose: [['loose', 0]],
  cast: [['c1', 60], ['cast', 110], ['cast2', 0]], hurt: [['hurt0', 90], ['hurt', 170], ['h2', 0]], rec: [['rec', 0]]
};
function clipFrame(name, ms) { for (const [f, d] of CLIP[name]) { if (!d || ms < d) return f; ms -= d; } }
const FW = 100, FH = 92, FX0 = 42, FY0 = 86; // sprite box and foot point

function drawFighter(look, pose, s = 1) {
  const p = new Px(FW, FH, s), o = POSE[pose], bob = o.bob || 0, lean = o.lean || 0, l = o.l || 0, cp = o.cp || 0;
  const sk = look.skin && SKIN[look.skin], A = sk || AVA[look.ava], ar = look.arm ? ARM[look.arm] : null, t = ar ? ar.t : 0, big = A.big || 0;
  const cloth = !sk && ar ? ar.c : A.cloth, X = FX0, hip = 65 + bob, sho = 50 + bob, cx = X + lean, hx = X + 1.5 + lean * 1.35, hy = 36 + bob - big;
  // cape
  const cape = A.cape || (!sk && t >= 6 ? ar.a : null), lin = A.lining || (cape && tone(cape, 1));
  if (cape) { p.poly([[cx - 7, sho - 4], [cx + 5, sho - 4], [X + 4, 78], [X - 13 - cp, 80 - cp * 0.6], [X - 15 - cp * 0.8, 66]], lin, -1); p.poly([[cx - 8, sho - 4], [cx - 1, sho - 4], [X - 6 - cp * 0.6, 79 - cp * 0.4], [X - 15 - cp, 81 - cp * 0.6], [X - 13 - cp * 0.7, 62]], cape); p.poly([[cx - 8, sho - 4], [cx - 5, sho - 3], [X - 12 - cp * 0.8, 78 - cp * 0.6], [X - 15 - cp, 81 - cp * 0.6], [X - 13 - cp * 0.7, 62]], cape, 1); }
  if (A.head === 'hood') p.poly([[cx - 4, sho - 5], [cx - 17 - cp, sho + 1 - cp * 0.3], [cx - 20 - cp, sho + 7 - cp * 0.5], [cx - 3, sho + 2]], A.trim);
  if (A.head === 'drac') { p.poly([[hx - 6, hy + 17], [hx - 19, hy - 7], [hx - 9, hy - 4], [hx + 2, hy + 12]], cape); p.poly([[hx - 4, hy + 15], [hx - 15, hy - 4], [hx - 8, hy - 2], [hx + 2, hy + 12]], lin, 1); }
  // back arm
  const bx = cx - 7 - big, ex = bx - 3.5 - lean * 0.3; p.limb(bx, sho, ex, sho + 8, 3.5 + big, 3 + big, cloth); p.limb(ex, sho + 8, ex + 3, sho + 14, 3 + big, 2.6 + big, sk ? A.skin : tone(cloth, -1)); p.ell(ex + 3.5, sho + 15.5, 3 + big * 0.6, 3 + big * 0.6, A.skin);
  // legs
  const leg = (ox, d, back) => {
    const lift = o.run ? (back ? o.lb : o.lf) : d < -4 ? 2 : 0, up = o.run ? lift * 0.6 : 0, kx = X + ox + d * 0.55 + 1.6 + up, ky = 74 + (back ? 0 : 0.5) - up, fx = X + ox + d, c = back ? tone(A.legs, -1) : A.legs;
    p.limb(X + ox * 0.8, hip, kx, ky, 4 + big * 0.6, 3.3 + big * 0.5, c); p.limb(kx, ky, fx, FY0 - 6 - lift, 3.2 + big * 0.5, 2.7 + big * 0.5, c);
    if (t >= 5) p.ell(kx + 0.8, ky, 3, 3, ar.a);
    p.limb(fx, FY0 - 8 - lift, fx + 0.5, FY0 - 4 - lift, 3.5 + big * 0.5, 3.3 + big * 0.5, back ? tone(A.boot, -1) : A.boot); p.ell(fx + 2.2, FY0 - 2.8 - lift, 5.2 + big * 0.5, 2.8, back ? tone(A.boot, -1) : A.boot);
    p.dot(fx - 3, FY0 - 10 - lift, 7, 1, t >= 5 ? ar.a : tone(A.boot, 1));
  };
  leg(-3.4 - big * 0.4, -l * 0.9 - 1.5, true); leg(3.4 + big * 0.4, l + 1.5, false);
  // torso
  p.limb(cx, sho + 2, X + lean * 0.4, hip - 3, 8.4 + big, 6.2 + big, cloth);
  if (!A.wrap && A.head !== 'ape' && A.head !== 'wolfman') p.poly([[X - 7 - big, hip - 2], [X + 7 + big, hip - 2], [X + 8.5 + big, hip + 5], [X + 2, hip + 3.5], [X - 2, hip + 6], [X - 8.5 - big, hip + 4.5]], cloth, -1);
  if (sk) torsoSkin(p, A, cx, sho, X, hip); else if (!ar) { p.poly([[cx - 1, sho - 5], [cx + 6, sho - 5], [cx + 3, sho + 4]], A.skin); p.limb(cx - 6, sho - 4, cx + 6, sho + 9, 0.9, 0.9, A.trim, true); }
  if (ar) armour(p, ar, cx, sho, X, hip, !!sk);
  p.limb(X - 6 - big + lean * 0.2, hip - 2, X + 7 + big + lean * 0.2, hip - 2, 1.5, 1.5, t >= 5 ? ar.a : '#5a3524', true); p.ell(X + 2 + lean * 0.2, hip - 2, 2.4, 2.2, GOLD); p.dot(X + 1.5 + lean * 0.2, hip - 2.6, 1, 1, '#fff3c4');
  if (A.head === 'frog') for (let i = 0; i < 6; i++) p.ell(cx - 6 + i * 2.6, sho - 1 + Math.sin(i / 5 * 3.14) * 5, 1.5, 1.5, '#c8452f');
  drawHead(p, A, hx, hy, o.hurt, o.blink);
  // front arm and weapon
  const sx = cx + 6.5 + big * 0.8, ax = sx + Math.cos(o.arm) * 7, ay = sho + Math.sin(o.arm) * 7, ha = o.arm - 0.45, wx = ax + Math.cos(ha) * (7 + big), wy = ay + Math.sin(ha) * (7 + big);
  let tip = [wx, wy];
  if (look.wep) { const w = WEP[look.wep], L = ({ dagger: 10, bow: 7 }[w.type] || 20) * (1 + ((w.t || 1) - 1) * 0.1); drawWeapon(p, wx, wy, o.wa, w); tip = [wx + Math.cos(o.wa) * L, wy + Math.sin(o.wa) * L]; }
  p.limb(sx, sho, ax, ay, 3.7 + big, 3.1 + big, cloth); p.limb(ax, ay, wx, wy, 3 + big, 2.6 + big, sk && !A.cape ? A.skin : tone(cloth, 1));
  if (t >= (sk ? 5 : 3)) p.limb(ax + (wx - ax) * 0.25, ay + (wy - ay) * 0.25, ax + (wx - ax) * 0.7, ay + (wy - ay) * 0.7, 3.4 + big, 3.2 + big, ar.c);
  p.ell(wx, wy, 3.1 + big * 0.6, 3.1 + big * 0.6, A.skin); if (t >= (sk ? 5 : 2)) shoulder(p, ar, sx - 0.5, sho - 2.5, 1);
  const c = p.line().canvas(); c.tip = tip; return c;
}
function torsoSkin(p, A, cx, sho, X, hip) {
  if (A.head === 'drac') { p.poly([[cx - 1, sho - 5], [cx + 7, sho - 5], [cx + 4, sho + 7]], '#f3ecec'); p.poly([[cx + 1, sho - 4], [cx + 5, sho - 4], [cx + 3.4, sho + 3]], A.trim); p.ell(cx + 3, sho - 3, 1.6, 1.6, GOLD); }
  if (A.head === 'ape') { p.ell(cx + 3, sho + 1, 5.6, 5, A.skin); p.limb(cx + 3, sho - 3, cx + 3, sho + 5, 0.4, 0.4, tone(A.skin, -2), true); p.ell(X + 2, hip - 7, 4.6, 4, A.skin); }
  if (A.head === 'frank') { p.poly([[cx, sho - 5], [cx + 7, sho - 5], [cx + 4, hip - 4], [cx + 2, hip - 4]], '#c9bfa8'); for (let i = 0; i < 4; i++) p.dot(cx - 5 + i * 1.2, sho + i * 3, 3, 1, '#2c2430'); }
  if (A.wrap) for (let i = 0; i < 5; i++) p.limb(cx - 8, sho - 3 + i * 4, cx + 8, sho - 1 + i * 4 - (i % 2) * 3, 0.45, 0.45, tone(A.skin, -2), true);
  if (A.head === 'medusa') { p.poly([[cx - 3, sho - 6], [cx + 8, sho - 6], [cx + 6, sho - 1], [cx - 2, sho - 1]], A.skin); p.limb(cx - 7, sho - 5, cx + 6, sho + 8, 1.1, 1.1, GOLD); for (let i = 0; i < 3; i++) p.dot(cx - 2 + i * 3, sho + 7 + i, 2, 1, tone(A.cloth, 2)); }
  if (A.head === 'wukong') { p.limb(cx - 7, sho - 4, cx + 7, sho + 7, 1.3, 1.3, GOLD); p.ell(cx + 1, sho + 2, 3, 3, GOLD); p.ell(cx + 1, sho + 2, 1.4, 1.4, '#d8482f', true); }
  if (A.head === 'anubis') { p.ell(cx + 1, sho - 2, 8.6, 5, '#2f6fa8'); p.ell(cx + 1, sho - 3, 7, 3.6, GOLD); for (const i of [-4, 0, 4]) p.dot(cx + i, sho + 1, 2, 2, '#d8482f'); }
  if (A.head === 'pumpkin') { for (const i of [0, 5, 10]) p.ell(cx + 3, sho - 1 + i, 1.2, 1.2, GOLD); p.poly([[cx - 6, sho - 6], [cx + 9, sho - 6], [cx + 3, sho]], A.trim); }
  if (A.head === 'wolfman') { p.ell(cx + 3, sho + 1, 5, 6, '#a9a3b4'); p.poly([[cx - 8, sho - 6], [cx - 2, sho - 6], [cx - 5, sho + 10], [cx - 8, sho + 6]], A.trim); }
  if (A.head === 'beard') { p.poly([[cx, sho - 5], [cx + 8, sho - 5], [cx + 5, hip - 4], [cx + 1, hip - 4]], '#f3e6c8'); for (const i of [0, 4, 8]) p.ell(cx - 2, sho + i, 1, 1, GOLD); p.limb(cx - 7, sho - 5, cx + 7, hip - 4, 1.2, 1.2, '#2c2028'); }
}
function armour(p, ar, cx, sho, X, hip, over) {
  const t = ar.t, c = ar.c, a = ar.a;
  if (over) { if (t >= 5) shoulder(p, ar, cx - 8, sho - 2, -1); return; } // a costume shows only the shoulder plates
  if (t === 1) { p.limb(cx - 1, sho - 4, cx + 2, sho + 7, 0.5, 0.5, tone(c, -2), true); p.poly([[cx - 5, sho + 5], [cx - 1, sho + 4], [cx - 1, sho + 9], [cx - 5, sho + 9]], a); for (const i of [0, 3, 6]) p.dot(cx, sho - 2 + i, 3, 1, '#f3e2b8'); }
  if (t === 2) { for (let i = -7; i < 9; i += 3) p.ell(cx + i, sho - 4, 2.6, 2.4, a); p.limb(cx - 6, sho + 6, cx + 7, sho + 5, 1, 1, tone(c, -2), true); for (const i of [-3, 1, 5]) p.dot(cx + i, sho + 5, 1, 1, GOLD); }
  if (t === 3) { for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) p.dot(cx - 6 + x * 2.4 + (y % 2), sho - 3 + y * 2.6, 1, 1, tone(c, (x + y) % 2 ? 2 : -2)); p.poly([[cx - 5, sho - 6], [cx + 8, sho - 6], [cx + 5, sho - 2], [cx - 3, sho - 2]], a); }
  if (t >= 4) {
    p.poly([[cx - 7, sho - 5], [cx + 9, sho - 5], [cx + 8, sho + 5], [X + 2, hip - 5], [cx - 6, sho + 6]], c); p.poly([[cx + 1.5, sho - 5], [cx + 9, sho - 5], [cx + 8, sho + 5], [X + 2, hip - 5]], c, 1);
    p.limb(cx + 1.5, sho - 5, X + 2, hip - 5, 0.5, 0.5, tone(c, -2), true); p.limb(cx - 6, sho - 5.4, cx + 8, sho - 5.4, 1, 1, a);
  }
  if (t === 4) { p.limb(cx - 5, sho + 5, cx + 7, sho, 0.7, 0.7, a, true); p.poly([[cx + 1, sho + 3], [cx + 3, sho - 3], [cx + 7, sho - 2], [cx + 5, sho + 3]], '#a4dc62'); }
  if (t >= 5) { p.ell(cx + 2, sho, 3.4, 3.4, a); p.ell(cx + 2, sho, 1.9, 1.9, ar.g2, true); p.dot(cx + 1.4, sho - 1.4, 1, 1, '#ffffff'); for (const i of [0, 3]) p.limb(X - 5, hip - 7 + i, X + 7, hip - 7 + i, 0.4, 0.4, tone(c, -2), true); }
  if (t === 6) for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) p.poly([[cx - 6 + x * 4, sho + 3 + y * 3], [cx - 3 + x * 4, sho + 3 + y * 3], [cx - 4.5 + x * 4, sho + 6 + y * 3]], c, x % 2 ? 2 : -1);
  if (t === 7) { p.limb(cx - 5, sho - 2, cx - 2, sho + 6, 0.6, 0.6, ar.g2, true); p.limb(cx + 8, sho - 2, cx + 6, sho + 6, 0.6, 0.6, ar.g2, true); }
  shoulder(p, ar, cx - 8, sho - 2, -1);
}
function shoulder(p, ar, x, y, s) {
  const t = ar.t, c = ar.c, a = ar.a; if (t < 2) return;
  if (t === 7) { p.poly([[x - 3 * s, y], [x - 11, y - 15], [x - 5, y - 9], [x - 5, y - 14], [x + 1, y - 5]], a); p.poly([[x - 3 * s, y], [x - 11, y - 15], [x - 6, y - 8], [x, y - 2]], a, 2); }
  if (t === 6) { p.poly([[x - 4, y - 2], [x - 6, y - 11], [x, y - 4]], a, 1); p.poly([[x, y - 3], [x + 1, y - 12], [x + 4, y - 2]], a); }
  p.ell(x, y, t >= 5 ? 6 : t >= 3 ? 5 : 4, t >= 5 ? 5 : 4, t === 2 ? a : c); if (t >= 4) p.limb(x - 4.5, y + 2.6, x + 4.5, y + 2.6, 0.9, 0.9, a); if (t >= 5) p.ell(x, y - 0.6, 1.8, 1.8, ar.g2);
}

function drawHead(p, A, x, y, hurt, blink) {
  const eye = (ex, ey, c = INK, w = '#ffffff') => { if (hurt) { p.dot(ex - 1, ey + 1.4, 3.4, 1, INK); return; } if (blink) { p.dot(ex - 0.5, ey + 1.6, 3, 1, INK); return; } if (w) p.dot(ex - 1, ey - 0.4, 3, 3.6, w); p.dot(ex + 0.4, ey, 1.6, 3, c); };
  const glow = (ex, ey, c) => hurt || blink ? p.dot(ex, ey + 1, 2.6, 1, c) : p.dot(ex, ey, 2.4, 2.6, c);
  const brow = (c, up = 0) => { p.limb(x + 1, y - 3.6 + up, x + 4.6, y - 2.8 - up, 0.6, 0.6, c, true); p.limb(x + 7, y - 2.8 - up, x + 10, y - 3.6 + up, 0.6, 0.6, c, true); };
  const face = (c, r = 10) => { p.ell(x - 8.4, y + 1.5, 2.2, 2.8, tone(c, -1)); p.ell(x, y, r + 0.6, r, c); p.ell(x + 4, y + 6, 6.4, 4.4, c); };
  const mouth = (c = '#7a2e34', w = 4) => hurt ? p.ell(x + 5.5, y + 6.4, 1.8, 1.6, c, true) : p.dot(x + 4, y + 6, w, 1, c);
  switch (A.head) {
    case 'knight':
      p.poly([[x - 1, y - 9], [x - 4, y - 20], [x - 12, y - 21], [x - 20, y - 14], [x - 22, y - 3], [x - 16, y - 8], [x - 10, y - 9]], A.trim); p.poly([[x - 4, y - 20], [x - 12, y - 21], [x - 20, y - 14], [x - 12, y - 15]], A.trim, 2);
      p.ell(x, y, 11.6, 11, '#aebccb'); p.poly([[x - 4, y + 5], [x + 12, y + 3], [x + 9, y + 12], [x - 2, y + 12]], '#aebccb', -1); p.limb(x + 1, y - 11, x + 4, y - 4, 1.4, 1, GOLD); p.poly([[x, y - 4], [x + 13, y - 3], [x + 12, y + 2], [x, y + 2]], INK); p.limb(x - 1, y - 4.6, x + 12.5, y - 3.6, 0.8, 0.8, '#e8f0f4', true);
      glow(x + 3, y - 2, '#ffd86b'); glow(x + 8.4, y - 2, '#ffd86b'); for (const i of [3, 6, 9]) p.dot(x + i, y + 5, 1, 4, '#4a5564'); p.ell(x - 5, y + 1, 2, 2, GOLD); break;
    case 'hood':
      p.poly([[x - 8, y - 6], [x - 8, y - 18], [x + 6, y - 9]], A.cloth, -1); p.ell(x, y, 12, 11.6, A.cloth); p.poly([[x - 2, y + 8], [x + 9, y + 8], [x + 6, y + 14], [x - 5, y + 13]], A.trim);
      p.ell(x + 4, y + 0.6, 8, 7.8, '#2b1a35', true); p.ell(x + 4.6, y + 1.4, 6.4, 4, A.skin); p.poly([[x - 2, y + 3], [x + 11, y + 3], [x + 8, y + 9], [x + 1, y + 9]], '#3f2f52'); eye(x + 2.4, y - 0.4, '#3a9a7a'); eye(x + 7.6, y - 0.4, '#3a9a7a'); brow('#2b1a35'); break;
    case 'antler':
      for (const s of [-1, 1]) { const b = x + s * 5 - 1; p.limb(b, y - 8, b + s * 4, y - 16, 1.7, 1.4, '#d8b27a'); p.limb(b + s * 4, y - 16, b + s * 3, y - 23, 1.4, 0.9, '#d8b27a'); p.limb(b + s * 4, y - 15, b + s * 10, y - 19, 1.3, 0.8, '#d8b27a'); p.limb(b + s * 2, y - 12, b + s * 7, y - 12.6, 1, 0.7, '#d8b27a'); }
      p.ell(x - 3, y + 1, 11, 12, A.trim); face(A.skin, 9.4); p.poly([[x - 10, y - 1], [x - 8, y - 10], [x + 4, y - 11], [x + 11, y - 5], [x + 4, y - 5], [x - 2, y - 2], [x - 5, y + 4]], A.trim); eye(x + 3, y); eye(x + 8, y); brow('#4a2c1a', 0.4); mouth(); p.dot(x + 2, y + 4, 2, 1, '#e08a6a'); p.poly([[x - 9, y - 6], [x - 4, y - 12], [x - 2, y - 5]], '#8cc152', 1); p.poly([[x - 11, y - 3], [x - 14, y - 9], [x - 6, y - 7]], '#8cc152'); break;
    case 'mohawk':
      p.poly([[x - 10, y + 1], [x - 16, y - 6], [x - 10, y - 8], [x - 13, y - 16], [x - 5, y - 13], [x - 3, y - 22], [x + 2, y - 14], [x + 8, y - 20], [x + 7, y - 7]], A.trim); p.poly([[x - 13, y - 16], [x - 5, y - 13], [x - 3, y - 22], [x + 2, y - 14], [x + 8, y - 20], [x + 5, y - 11], [x - 5, y - 10]], A.trim, 1);
      face(A.skin); eye(x + 3, y - 0.6); eye(x + 8, y - 0.6); brow('#3a1a14', -0.6); mouth('#f3e6c8', 5); p.limb(x + 1, y + 2, x + 10, y + 2.6, 0.8, 0.8, '#f3e6c8', true); p.ell(x - 8.4, y + 5, 1.4, 1.4, GOLD); break;
    case 'frog':
      p.ell(x - 3, y - 8, 5.4, 5.4, A.skin); p.ell(x + 7, y - 8, 5.4, 5.4, A.skin); p.ell(x + 0.5, y + 1, 13.4, 9.4, A.skin); p.ell(x + 4, y + 6, 9, 4.4, '#e9efae');
      p.ell(x - 2, y - 8.4, 3.6, 3.6, '#fff8df', true); p.ell(x + 8, y - 8.4, 3.6, 3.6, '#fff8df', true); if (hurt || blink) { p.dot(x - 5, y - 8, 6, 1, INK); p.dot(x + 5, y - 8, 6, 1, INK); } else { p.dot(x - 1.6, y - 10, 2, 4, INK); p.dot(x + 8.4, y - 10, 2, 4, INK); }
      p.limb(x - 5, y + 2, x + 13, y + 1.6, 0.6, 0.6, '#2f5a32', true); p.dot(x + 5, y - 2, 1, 1, '#2f5a32'); p.dot(x + 8, y - 2, 1, 1, '#2f5a32'); p.ell(x - 5, y + 4, 2, 1.4, '#e8a07a', true); break;
    case 'skull':
      p.poly([[x - 10, y - 3], [x - 14, y - 13], [x - 7, y - 11], [x - 5, y - 23], [x + 1, y - 14], [x + 6, y - 21], [x + 9, y - 6]], '#3fc492'); p.poly([[x - 7, y - 6], [x - 5, y - 16], [x, y - 11], [x + 4, y - 15], [x + 6, y - 6]], '#b9ffdc');
      p.ell(x, y - 1, 11, 10, A.skin); p.poly([[x - 1, y + 5], [x + 11, y + 4], [x + 9, y + 11], [x + 1, y + 11]], A.skin); p.ell(x + 3, y, 3.2, 3.6, INK, true); p.ell(x + 9.4, y, 2.4, 3.4, INK, true); if (!hurt) { glow(x + 2.4, y - 1, '#58f0b4'); glow(x + 8.6, y - 1, '#58f0b4'); }
      p.poly([[x + 6, y + 3], [x + 8, y + 3], [x + 7, y + 5]], INK); for (const i of [2, 4.6, 7.2]) p.dot(x + i, y + 7.4, 1, 3, INK); p.limb(x - 6, y - 6, x - 2, y - 2, 0.4, 0.4, '#a89a7a', true); break;
    case 'turban':
      face(A.skin); eye(x + 3, y); eye(x + 8, y); p.dot(x + 1, y - 0.6, 1, 1, INK); p.ell(x - 1, y - 7, 13, 7.6, A.cloth); p.limb(x - 12, y - 4, x + 9, y - 11, 1.8, 1.4, tone(A.cloth, 1)); p.limb(x - 11, y - 1.6, x + 11, y - 6, 1.7, 1.7, tone(A.cloth, 1)); p.poly([[x + 7, y - 9], [x + 11, y - 20], [x + 13, y - 11]], '#f3e6c8'); p.ell(x + 8, y - 7.4, 2.8, 2.8, GOLD); p.ell(x + 8, y - 7.4, 1.4, 1.4, '#d8436a', true);
      p.poly([[x - 7, y + 3.4], [x + 11, y + 3.4], [x + 6, y + 13], [x - 5, y + 11]], A.trim); p.poly([[x - 7, y + 3.4], [x + 11, y + 3.4], [x + 10, y + 5.4], [x - 6, y + 5.4]], A.trim, 2); break;
    case 'robot':
      p.limb(x - 3, y - 9, x - 5, y - 18, 1, 1, '#7c8792'); p.ell(x - 5, y - 20, 3, 3, '#ef5b4c'); p.poly([[x - 11, y - 10], [x + 10, y - 10], [x + 13, y - 6], [x + 13, y + 7], [x + 9, y + 11], [x - 9, y + 11], [x - 12, y + 7]], A.skin); p.poly([[x - 11, y - 10], [x + 10, y - 10], [x + 13, y - 6], [x - 12, y - 6]], A.skin, 2); p.poly([[x - 12, y + 6], [x + 13, y + 6], [x + 9, y + 11], [x - 9, y + 11]], A.skin, -1);
      p.ell(x + 5, y, 6.4, 6.4, '#7c5a30'); p.ell(x + 5, y, 5, 5, INK, true); p.ell(x + 5, y, 4, hurt || blink ? 1.2 : 4, '#7fe3ec', true); if (!hurt && !blink) { p.ell(x + 6, y, 1.6, 1.6, '#16606a', true); p.dot(x + 3, y - 2.4, 1.6, 1.6, '#ffffff'); } p.ell(x - 7, y, 3, 3, '#8d99a4'); p.ell(x - 7, y, 1.2, 1.2, '#4a5560', true); for (const i of [1, 4, 7]) p.dot(x + i, y + 8, 2, 1.4, INK); break;
    // ---- skins ----
    case 'drac':
      p.poly([[x - 8, y + 1], [x - 15, y - 4], [x - 8, y + 5]], A.skin, -1); face(A.skin, 9.8); p.poly([[x - 11, y + 3], [x - 11, y - 7], [x - 3, y - 12], [x + 6, y - 11], [x + 11, y - 5], [x + 7, y - 6.4], [x + 4.6, y - 2.6], [x + 1, y - 6.4], [x - 4, y - 4], [x - 6, y + 2]], '#2a2230'); p.limb(x - 7, y - 8, x + 4, y - 10.4, 0.8, 0.6, '#6a5a80', true);
      eye(x + 3, y - 0.4, '#d8203a', '#ffe6e6'); eye(x + 8, y - 0.4, '#d8203a', '#ffe6e6'); brow('#2a2230', -0.8); p.dot(x + 2.4, y + 5.6, 7, 1, '#8a1f34'); p.dot(x + 3, y + 6.6, 1, 2.4, '#ffffff'); p.dot(x + 7.4, y + 6.6, 1, 2.4, '#ffffff'); break;
    case 'ape':
      p.ell(x - 1, y - 6, 9, 9, A.cloth); p.ell(x - 1, y + 1, 13.4, 12, A.cloth); p.ell(x - 10, y + 1, 3, 3.6, A.skin); p.ell(x + 4, y - 2, 8.4, 5.6, A.skin); p.ell(x + 5.4, y + 5.4, 8.6, 6, tone(A.skin, 1)); p.limb(x - 3, y - 5.4, x + 12, y - 5, 2, 2, tone(A.cloth, -1));
      eye(x + 2, y - 2.6, INK, '#ffe9a0'); eye(x + 8.4, y - 2.6, INK, '#ffe9a0'); p.dot(x + 6, y + 2.6, 1.6, 1.4, INK); p.dot(x + 9.6, y + 2.6, 1.6, 1.4, INK); hurt ? p.ell(x + 6, y + 8, 3, 2, '#7a2036', true) : p.dot(x + 1, y + 7.6, 10, 1, INK); if (!hurt) { p.dot(x + 2, y + 6, 1.4, 1.8, '#fff'); p.dot(x + 9.4, y + 6, 1.4, 1.8, '#fff'); }
      p.poly([[x - 8, y - 11], [x - 9, y - 20], [x - 5, y - 15], [x - 1, y - 22], [x + 3, y - 15], [x + 8, y - 20], [x + 7, y - 10]], GOLD); p.ell(x - 1, y - 13, 1.7, 1.7, '#d8203a'); p.limb(x - 8, y - 10.6, x + 7, y - 10, 1, 1, tone(GOLD, 1)); break;
    case 'frank':
      p.poly([[x - 10, y - 11], [x + 9, y - 12], [x + 12, y - 4], [x + 11, y + 8], [x + 6, y + 12], [x - 6, y + 11], [x - 10, y + 5]], A.skin); p.poly([[x + 8, y - 5], [x + 12, y - 4], [x + 11, y + 8], [x + 6, y + 12], [x + 6, y]], A.skin, 1); p.poly([[x - 12, y + 2], [x - 13, y - 10], [x - 6, y - 16], [x + 8, y - 15], [x + 12, y - 8], [x + 7, y - 9], [x + 5, y - 5], [x + 1, y - 9], [x - 3, y - 4], [x - 6, y - 8], [x - 8, y + 2]], '#2f2838');
      eye(x + 2.6, y - 1, INK, '#ffe36b'); eye(x + 8, y - 1, '#5a7a9a', '#f4f4f0'); p.limb(x, y - 3.4, x + 11, y - 3.2, 1, 1, tone(A.skin, -2), true); p.limb(x - 6, y + 1, x - 1, y + 7, 0.5, 0.5, '#5a2f3a', true); for (const i of [0, 2, 4]) p.dot(x - 7 + i, y + 3 + i, 3, 1, '#5a2f3a'); p.dot(x + 3, y + 7, 6, 1, '#4a3a4a'); p.dot(x + 5, y + 6, 1, 3, '#4a3a4a'); break;
    case 'mummy':
      p.ell(x, y, 11, 10.6, A.skin); p.ell(x + 4, y + 6, 6.4, 4.8, A.skin); p.poly([[x, y - 3], [x + 11, y - 3], [x + 10, y + 3], [x, y + 3]], '#2c2030'); glow(x + 2.6, y - 1.4, '#7ff0f0'); glow(x + 7.6, y - 1.4, '#7ff0f0'); for (const [a, b, c, d] of [[-10, 3, 8, 6], [-9, -3, 0, -5], [-4, 9, 8, 7], [-7, 6, 4, 10]]) p.limb(x + a, y + b, x + c, y + d, 0.45, 0.45, tone(A.skin, -2), true); p.poly([[x - 9, y + 4], [x - 17, y + 8], [x - 15, y + 11], [x - 8, y + 8]], A.skin, -1);
      p.poly([[x - 12, y - 4], [x - 10, y - 13], [x + 2, y - 16], [x + 11, y - 10], [x + 12, y - 4]], GOLD); for (const i of [-8, -3, 2, 7]) p.poly([[x + i, y - 4], [x + i + 0.4, y - 13], [x + i + 2.4, y - 13], [x + i + 2.4, y - 4]], A.trim); p.poly([[x + 6, y - 9], [x + 9, y - 20], [x + 13, y - 17], [x + 11, y - 9]], GOLD, 1); p.dot(x + 10, y - 17, 1, 1, '#d8203a'); break;
    case 'medusa':
      for (const [a, b, c, d, f] of [[-8, 0, -17, -4, 1], [-7, -5, -16, -13, 0], [-4, -8, -8, -21, 1], [1, -9, 2, -23, 0], [5, -8, 12, -19, 1], [8, -5, 18, -10, 0]]) { const k = f ? A.trim : '#6fb04e'; p.limb(x + a, y + b, x + (a + c) / 2 + (f ? 3 : -3), y + (b + d) / 2, 2.4, 2.1, k); p.limb(x + (a + c) / 2 + (f ? 3 : -3), y + (b + d) / 2, x + c, y + d, 2.1, 1.8, k); p.ell(x + c + 1, y + d, 3, 2.3, k); p.dot(x + c + 1.6, y + d - 1, 1, 1, '#ffe36b'); p.dot(c < 0 ? x + c - 4 : x + c + 4, y + d + 0.6, 2, 1, '#e8304a'); }
      face(A.skin); eye(x + 3, y - 0.6, '#2c4a1a', '#ffe36b'); eye(x + 8, y - 0.6, '#2c4a1a', '#ffe36b'); brow('#35602b', -0.6); mouth('#8a1f54', 5); p.limb(x - 9, y - 5, x + 9, y - 7, 1.3, 1.3, GOLD); p.ell(x + 4, y - 7, 1.8, 1.8, '#d8436a'); break;
    case 'wukong':
      p.limb(x + 1, y - 8, x - 7, y - 21, 0.9, 0.9, '#d8203a'); p.limb(x - 7, y - 21, x - 18, y - 25, 0.9, 0.7, '#d8203a'); p.limb(x + 5, y - 8, x + 1, y - 22, 0.9, 0.9, '#d8203a'); p.limb(x + 1, y - 22, x - 8, y - 29, 0.9, 0.7, '#d8203a'); p.ell(x - 10, y + 1, 3.6, 4, '#b5702e'); p.ell(x - 10, y + 1, 2, 2.4, A.skin, true); p.ell(x - 0.5, y, 12, 11.6, '#b5702e'); p.ell(x + 2, y - 1, 5, 4.4, A.skin); p.ell(x + 8, y - 1, 4, 4.4, A.skin); p.ell(x + 5.4, y + 5, 7, 5, A.skin);
      eye(x + 2.6, y - 1.4, '#a83a10', '#fff0a0'); eye(x + 8, y - 1.4, '#a83a10', '#fff0a0'); p.dot(x + 5, y + 2.6, 3, 1, '#8a4a2c'); p.limb(x + 2, y + 6, x + 9, y + 5, 0.6, 0.6, '#8a2e24', true); p.limb(x - 11, y - 5, x + 11, y - 6, 1.7, 1.7, GOLD); p.ell(x + 5, y - 7, 2.6, 2.6, GOLD); p.ell(x + 5, y - 7, 1.2, 1.2, '#d8203a', true); break;
    case 'anubis':
      p.poly([[x - 10, y - 5], [x - 9, y - 26], [x - 2, y - 8]], A.skin); p.poly([[x - 8, y - 8], [x - 8, y - 20], [x - 4, y - 9]], GOLD); p.poly([[x - 1, y - 8], [x + 4, y - 26], [x + 6, y - 6]], A.skin, 1); p.poly([[x - 11, y - 7], [x + 2, y - 9], [x - 3, y + 14], [x - 13, y + 12]], '#2f6fa8'); for (const i of [0, 5, 10, 15]) p.limb(x - 12, y - 4 + i, x - 1, y - 6 + i, 0.9, 0.9, GOLD);
      p.ell(x + 1, y, 9.4, 9, A.skin); p.limb(x + 5, y + 2, x + 17, y + 5, 5, 2.6, A.skin); p.dot(x + 17, y + 2.6, 3, 2, INK); p.limb(x + 8, y + 6.4, x + 18, y + 7, 0.4, 0.4, INK, true); glow(x + 4, y - 2, '#ffd86b'); p.limb(x + 2, y - 2.6, x + 9, y - 1.6, 0.4, 0.4, GOLD, true); break;
    case 'pumpkin':
      p.limb(x - 1, y - 9, x + 2, y - 17, 2, 1.4, '#5f8a45'); p.poly([[x + 1, y - 12], [x + 9, y - 16], [x + 7, y - 10]], '#8cc152'); p.ell(x - 7, y + 1, 7, 10, A.trim); p.ell(x + 8, y + 1, 6.4, 10, A.trim); p.ell(x + 0.6, y + 1, 7, 11, A.trim); p.limb(x - 3.6, y - 8, x - 4, y + 10, 0.4, 0.4, tone(A.trim, -2), true);
      { const g = hurt ? '#a83a20' : '#ffe36b'; p.poly([[x, y - 1], [x + 3, y - 6], [x + 5, y]], g); p.poly([[x + 7, y], [x + 10, y - 6], [x + 12, y - 1]], g); p.poly([[x - 3, y + 3], [x + 1, y + 5], [x + 3, y + 3.4], [x + 6, y + 5.4], [x + 8, y + 3.4], [x + 13, y + 3], [x + 9, y + 8.6], [x + 6, y + 6.8], [x + 4, y + 9], [x + 1, y + 7]], g); } break;
    case 'wolfman':
      p.poly([[x - 10, y - 4], [x - 11, y - 18], [x - 2, y - 9]], A.skin, -1); p.poly([[x - 2, y - 7], [x + 2, y - 19], [x + 7, y - 7]], A.skin); p.poly([[x, y - 9], [x + 2, y - 15], [x + 4, y - 8]], '#d89a9a'); p.poly([[x - 10, y - 6], [x - 16, y - 1], [x - 12, y + 1], [x - 16, y + 7], [x - 10, y + 6], [x - 11, y + 13], [x + 4, y + 10], [x, y - 8]], A.skin, -1); p.ell(x + 1, y, 10.4, 9.6, A.skin); p.limb(x + 6, y + 3, x + 14, y + 4, 5, 3.4, '#b3adbe'); p.dot(x + 15, y + 0.6, 3.4, 2.4, INK);
      eye(x + 3.6, y - 2.4, INK, '#ffd24a'); p.limb(x + 1, y - 5.4, x + 9, y - 2.6, 0.8, 0.8, '#3a3448', true); p.dot(x + 7, y + 6.4, 10, 1, INK); for (const i of [8, 11, 14]) p.dot(x + i, y + 7, 1, 2, '#ffffff'); break;
    case 'beard':
      face(A.skin); p.poly([[x - 10, y + 1], [x + 1, y + 4], [x + 6, y + 3], [x + 12, y + 3.6], [x + 11, y + 12], [x + 6, y + 20], [x + 3, y + 15], [x - 1, y + 18], [x - 4, y + 12], [x - 10, y + 11]], '#2f2430'); p.poly([[x + 1, y + 4], [x + 6, y + 3], [x + 12, y + 3.6], [x + 9, y + 7], [x + 3, y + 7]], '#2f2430', 1); p.dot(x + 5, y + 6, 4, 1, '#d88a7a'); for (const i of [0, 7]) p.ell(x + i, y + 14 - i * 0.2, 1.3, 1.3, '#d8203a');
      eye(x + 8, y - 0.6); p.ell(x + 3, y + 0.6, 2.8, 2.8, INK, true); p.limb(x - 9, y - 3, x + 11, y - 1, 0.4, 0.4, INK, true); p.poly([[x - 17, y - 4], [x - 13, y - 13], [x - 3, y - 18], [x + 9, y - 16], [x + 17, y - 7], [x + 14, y - 3], [x + 4, y - 7], [x - 6, y - 5]], '#3a2c40'); p.limb(x - 15, y - 4.6, x - 5, y - 6.4, 0.9, 0.9, GOLD, true); p.limb(x - 5, y - 6.4, x + 14, y - 4.6, 0.9, 0.9, GOLD, true); p.ell(x + 3, y - 12, 2.7, 2.6, '#f3e6c8', true); p.dot(x + 1.6, y - 12.6, 1, 1, INK); p.dot(x + 3.8, y - 12.6, 1, 1, INK); p.dot(x + 1.6, y - 10, 3, 1, '#f3e6c8'); break;
  }
}

// ---------- swarm bits thrown by skins ----------
const SWARM = {
  bat: (p, f) => { p.ell(9, 7, 2.6, 3, '#3a2238'); p.poly(f ? [[8, 6], [1, 2], [2, 7], [5, 7]] : [[8, 6], [1, 9], [4, 8], [7, 9]], '#5a3454'); p.poly(f ? [[10, 6], [17, 2], [16, 7], [13, 7]] : [[10, 6], [17, 9], [14, 8], [11, 9]], '#5a3454'); p.dot(8, 6, 1, 1, '#ff4a5a'); p.dot(10, 6, 1, 1, '#ff4a5a'); },
  rock: p => { p.poly([[3, 5], [8, 1], [15, 3], [16, 9], [10, 13], [3, 11]], '#8d8494'); p.poly([[3, 5], [8, 1], [15, 3], [9, 6]], '#8d8494', 2); },
  spark: (p, f) => { p.poly(f ? [[9, 0], [5, 7], [9, 7], [6, 13], [14, 5], [10, 5]] : [[2, 4], [9, 5], [8, 2], [16, 8], [9, 8], [10, 12]], '#bff4ff'); },
  scarab: p => { p.ell(9, 7, 5.4, 4.4, '#2f8f9a'); p.ell(14, 7, 2.2, 2.2, GOLD); p.limb(4, 7, 13, 7, 0.4, 0.4, INK, true); for (const i of [6, 9, 12]) { p.dot(i, 2, 1, 1, INK); p.dot(i, 11, 1, 1, INK); } },
  snake: (p, f) => { p.limb(1, f ? 5 : 9, 6, f ? 9 : 5, 1.6, 2, '#6fb04e'); p.limb(6, f ? 9 : 5, 12, 7, 2, 2, '#6fb04e'); p.ell(14, 7, 3, 2.4, '#6fb04e'); p.dot(15, 6, 1, 1, '#ffe36b'); },
  cloud: p => { p.ell(5, 9, 4, 3, '#ffe9b0'); p.ell(9, 6, 5, 4, '#fff6da'); p.ell(13, 9, 4, 3, '#ffe9b0'); },
  claw: p => { for (const i of [0, 5, 10]) p.poly([[2 + i, 0], [5 + i, 6], [2 + i, 13], [3.4 + i, 6]], '#d8f4ff'); },
  coin: p => { p.ell(9, 7, 5, 5.6, GOLD); p.dot(8, 4, 2, 6, '#a8651c'); }
};

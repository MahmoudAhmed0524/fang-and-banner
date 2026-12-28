// Loading screen: a toothpick flies in and bonks a tuna while the sprites are drawn.
const Loader = {
  W: 320, H: 200, T: 6200,
  tuna(hit) {
    const p = new Px(120, 76), c = '#3a6fa0', b = '#dfe8ea';
    p.poly([[22, 38], [4, 12], [12, 12], [30, 32]], c); p.poly([[22, 38], [4, 66], [12, 66], [30, 44]], c, -1); // tail
    p.poly([[58, 22], [48, 4], [72, 19]], c, -1); p.poly([[60, 54], [48, 71], [74, 57]], '#e8b83a'); p.poly([[42, 25], [34, 10], [50, 22]], '#e8b83a');
    for (let i = 0; i < 4; i++) { p.poly([[24 + i * 5, 32 - i * 2], [22 + i * 5, 26 - i * 2], [28 + i * 5, 30 - i * 2]], '#e8b83a'); p.poly([[24 + i * 5, 45 + i * 2], [22 + i * 5, 51 + i * 2], [28 + i * 5, 47 + i * 2]], '#e8b83a'); }
    p.limb(26, 38, 60, 38, 4, 18, c); p.ell(72, 38, 36, 19, c); p.ell(74, 46, 31, 11, b); p.limb(34, 42, 60, 47, 2, 7, b); p.ell(70, 28, 24, 6, '#2a4f7c', true); p.ell(76, 24, 16, 2, '#6fa8d0', true);
    p.limb(86, 28, 84, 50, 0.7, 0.7, '#24456a', true); p.poly([[82, 42], [66, 50], [78, 47]], '#2a4f7c'); // gill and side fin
    if (hit) { for (const [x, y, u, v] of [[92, 28, 99, 35], [99, 28, 92, 35]]) p.limb(x, y, u, v, 0.8, 0.8, INK, true); p.ell(103, 45, 3.6, 4, '#7a2447'); }
    else { p.ell(95, 32, 5.4, 5.6, '#ffffff', true); p.ell(97, 32.5, 2.8, 3.4, INK, true); p.dot(97, 30, 1.6, 1.6, '#fff'); p.limb(97, 46, 106, 43, 0.7, 0.7, '#24456a', true); }
    p.ell(88, 40, 3, 1.8, '#f0a0a0', true); return p.line().canvas();
  },
  pick(g, x, y, a) { // a wooden toothpick with two sharp ends
    const dx = Math.cos(a), dy = Math.sin(a), L = 31; for (const [o, c] of [[2, INK], [0, '#e8bf7a']]) for (let i = -L - o; i <= L + o; i++) { const w = Math.min(4, (L + o - Math.abs(i)) * 0.42 + 0.6) + o; g.fillStyle = c; g.fillRect(Math.round(x + dx * i - w / 2), Math.round(y + dy * i - w / 2), Math.round(w), Math.round(w)); }
    for (let i = -L + 6; i <= L - 6; i++) { g.fillStyle = '#fff0c4'; g.fillRect(Math.round(x + dx * i - dy * -1.4 - 1), Math.round(y + dy * i - 1.6), 1, 1); }
    for (const i of [-15, -13, 13, 15]) { g.fillStyle = '#a86a34'; g.fillRect(Math.round(x + dx * i - 1.5), Math.round(y + dy * i - 1.5), 3, 3); }
  },
  sea() {
    const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; const g = c.getContext('2d'), M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cols = ['#5cc4d8', '#a4e0d8', '#ffe9b0', '#ffc88a'];
    for (let y = 0; y < 132; y++) { const t = y / 132 * 3, i = Math.floor(t), k = t - i; for (let x = 0; x < this.W; x++) { g.fillStyle = cols[k > (M[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? Math.min(3, i + 1) : i]; g.fillRect(x, y, 1, 1); } }
    g.fillStyle = '#2f8fa8'; g.fillRect(0, 128, this.W, this.H); FX.g = g; FX.disc(58, 46, 17, '#fff6d0'); for (const [x, y] of [[212, 30], [120, 22], [282, 58]]) { FX.disc(x, y, 10, '#ffffff', 0.7); FX.disc(x + 14, y + 2, 13, '#ffffff', 0.7); FX.disc(x + 29, y + 3, 8, '#ffffff', 0.7); }
    return c;
  },
  run() {
    const box = document.getElementById('load'), cv = box.querySelector('canvas'), bar = box.querySelector('i'), txt = box.querySelector('p'); cv.width = this.W; cv.height = this.H; const g = cv.getContext('2d'), sea = this.sea(), A = this.tuna(false), B = this.tuna(true), calm = Stage.calm;
    // real work done behind the animation: draw the sprites that the first screens need
    const jobs = []; for (const k in AVA) for (const p of ['idle0', 'idle2', 'idle4', 'idle6']) jobs.push(() => fighterSprite({ ava: k, wep: 'twig' }, p, 1.2)); for (const k in SKIN) jobs.push(() => fighterSprite({ ava: 'rook', skin: k }, 'idle0')); for (const k in PET) jobs.push(() => petUrl(k)); for (const k of ['camp', 'arena', 'depths', 'war']) jobs.push(() => scene(k));
    const total = jobs.length; let done = false, bonked = false, t0 = performance.now();
    return new Promise(res => {
      const end = () => { if (done) return; done = true; while (jobs.length) jobs.shift()(); box.classList.add('off'); setTimeout(() => box.remove(), 320); res(); }; box.onclick = end; const key = e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { removeEventListener('keydown', key); end(); } }; addEventListener('keydown', key);
      const work = setInterval(() => { if (done) return clearInterval(work); const s = performance.now(); while (jobs.length && performance.now() - s < 9) jobs.shift()(); const k = Math.min((total - jobs.length) / total, (performance.now() - t0) / this.T); bar.style.width = Math.round(k * 100) + '%'; if (k >= 1) { clearInterval(work); end(); } }, 24);
      const draw = () => {
        if (done) return; const now = performance.now(), k = Math.min(1, (now - t0) / this.T), HIT = 0.6; g.imageSmoothingEnabled = false; FX.g = g; g.drawImage(sea, 0, 0);
        const wave = (y, c, s, a) => { g.fillStyle = c; for (let x = 0; x < this.W; x++) { const h = Math.round(Math.sin(x / 15 + now / s) * a + Math.sin(x / 37 - now / s / 1.6) * a); g.fillRect(x, y + h, 1, this.H); } }; wave(132, '#2f8fa8', 620, 2); wave(142, '#4fb4c0', 460, 2);
        const h = clamp((k - HIT) / 0.36, 0, 1), hit = k >= HIT, bob = calm ? 0 : Math.sin(now / 260) * 4, tx = 206 + (hit ? h * 70 : 0), ty = 92 + bob - (hit ? Math.sin(h * 3.14) * 44 : 0) + (h > 0.5 ? (h - 0.5) * 120 : 0), rot = hit ? h * 5.4 : Math.sin(now / 300) * 0.06;
        const sq = hit && h < 0.14 ? 0.72 + h * 2 : 1; g.save(); g.translate(Math.round(tx), Math.round(ty)); g.rotate(rot); g.scale(-sq, 2 - sq); g.drawImage(hit ? B : A, -66, -38); if (hit) { g.rotate(0); this.pick(g, 50, 2, 0.12); } g.restore();
        if (!hit) { const q = k / HIT, e = q * 0.65 + q * q * 0.35, px = -44 + e * 170, py = 58 + Math.sin(q * 3.14) * -26 + q * 34, a = (1 - q) * 9.4; this.pick(g, px, py, a); for (let i = 0; i < 3; i++) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(px - 48 - i * 13), Math.round(py - 8 + i * 8), 9, 1); } }
        else { if (!bonked) { bonked = true; sfx('bonk'); } if (h < 0.4) { const r = 12 + h * 90; g.globalAlpha = 1 - h * 2.4; for (let i = 0; i < 10; i++) { const a = i * 0.628; FX.path(146 + Math.cos(a) * r * 0.6, 88 + Math.sin(a) * r * 0.6, 146 + Math.cos(a) * r, 88 + Math.sin(a) * r, 3, i % 2 ? '#ffffff' : '#ffd257'); } g.globalAlpha = 1; } if (h < 0.8) pixText(g, 'BONK!', 146, 50 - h * 16, '#ffd257', 4); for (let i = 0; i < 4; i++) { const a = now / 170 + i * 1.57; FX.b(tx + Math.cos(a) * 34, ty - 36 + Math.sin(a) * 9, 4, 4, '#ffd257'); } }
        wave(162, '#7fd0cc', 380, 3); wave(176, '#2f8fa8', 540, 2); if (h > 0.86) for (let i = 0; i < 12; i++) { const a = -3.14 * i / 11, r = (h - 0.86) * 300; FX.disc(276 + Math.cos(a) * r, 164 + Math.sin(a) * r * 1.4, 3.4, i % 2 ? '#ffffff' : '#a4e0e8'); }
        txt.textContent = hit ? 'Tuna down. Opening the gates' : 'Aiming the toothpick'; requestAnimationFrame(draw);
      }; draw();
    });
  }
};

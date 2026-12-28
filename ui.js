// Screens, progress and saving.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');
const KEY = 'fang-and-banner';
let S = null, tab = 'arena', sub = 'wep', B = null, busy = false, draft = { ava: 'rook', name: '' }, clanDraft = { e: 'fang', c: '#c8452f', name: '' }, oddsKey = '', odds = [];

// ---------- state ----------
const MAXH = 6; // hero places
let R = null, pickId = null, making = false; // the roster of heroes, the one highlighted in the menu, and whether a new one is being made
function fresh(ava, name, id = 'h' + Date.now().toString(36)) {
  return { v: 1, id, n: 0, name, ava, lvl: 1, xp: 0, gold: 80, gems: 3, pts: 2, sp: 0, st: { str: 0, agi: 0, spd: 0, vit: 0 }, sk: {}, weps: { twig: 0 }, wep: 'twig', arms: {}, arm: null, charms: [], charm: null, skins: [], skin: null, pets: { slime: 1 }, team: ['slime'], rating: 1000, best: 1000, wins: 0, losses: 0, streak: 0, horns: 1, floor: 1, foes: [], bounties: [], clan: null, war: null, auto: false, sound: soundOn, speed: 1 };
}
// Two heroes are always there: a new starter, and a test hero who owns everything.
const SEED = {
  starter: () => fresh('rook', 'Rook', 'starter'),
  tester() {
    const all = (T, v) => Object.fromEntries(Object.keys(T).map(k => [k, v])), s = Object.assign(fresh('juno', 'Test Champion', 'tester'), { test: 1, lvl: MAXL, pts: 0, gold: 999999, gems: 9999, st: { str: 30, agi: 30, spd: 29, vit: 30 }, sk: all(SKILL, 3), weps: all(WEP, MAXPLUS), wep: 'sun', arms: all(ARM, MAXPLUS), arm: 'star', charms: Object.keys(CHARM), charm: 'heart', skins: Object.keys(SKIN), pets: all(PET, MAXPET), team: ['red', 'hydra', 'phoenix'], rating: 2500, best: 2500, horns: 5, floor: 20 });
    const was = S; S = s; makeClan('Night Kettles', 'fang', '#c8452f'); for (const k in s.clan.b) s.clan.b[k] = 6; s.horns = 5; S = was; return s;
  }
};
const buildOf = s => ({ name: s.name, ava: s.ava, skin: s.skin, lvl: s.lvl, st: { ...s.st }, wep: [s.wep, s.weps[s.wep]], arm: s.arm ? [s.arm, s.arms[s.arm]] : null, charm: s.charm, sk: { ...s.sk }, pets: s.team.map(id => [id, s.pets[id]]), petBonus: s.clan ? s.clan.b.kennels * 0.04 : 0 });
const myBuild = () => buildOf(S);
const lands = () => S.war ? S.war.map.filter(o => o === 0).length : 0;
const goldBonus = () => (S.charm === 'coin' ? 0.15 : 0) + (S.clan ? S.clan.b.treasury * 0.06 + lands() * 0.03 : 0);
const league = r => LEAGUES.filter(l => r >= l[0]).pop();
function newFoes() { S.foes = [-1, 0, 1, 2].map(d => rivalBuild(Math.max(1, S.lvl + d), { bonus: S.lvl < 6 ? -0.12 : -0.05 })); }
const BOUNTY = {
  win: [3, n => `Win ${n} arena fights`], crit: [6, n => `Land ${n} critical hits`], rally: [4, n => `Use Rally ${n} times`],
  bold: [2, n => `Beat ${n} higher-level rivals`], depth: [2, n => `Clear ${n} floors in the Depths`], feed: [2, n => `Train pets or gear ${n} times`]
};
function fillBounties() { while (S.bounties.length < 3) { const k = pick(Object.keys(BOUNTY).filter(k => !S.bounties.some(b => b.k === k))); S.bounties.push({ k, n: BOUNTY[k][0], d: 0, gold: 40 + S.lvl * 18 }); } }
function tally(k, n = 1) { for (const b of S.bounties) if (b.k === k) b.d = Math.min(b.n, b.d + n); }
function gainXp(n, out) {
  if (S.lvl >= MAXL) return; S.xp += n;
  while (S.lvl < MAXL && S.xp >= xpNeed(S.lvl)) {
    S.xp -= xpNeed(S.lvl); S.lvl++; S.pts += 3; S.gems++; if (S.lvl % 2 === 0) S.sp++; out.up = S.lvl;
    if (S.clan) S.clan.members = S.clan.members.map(m => m.lvl < S.lvl - 1 ? rivalBuild(S.lvl - 1 + Math.floor(Math.random() * 3), { name: m.name, ava: m.ava, skin: m.skin || null, noPets: true }) : m);
  }
  if (S.lvl >= MAXL) S.xp = 0;
}

// ---------- saving: this browser at once, private cloud copy when signed in ----------
let cloud = null, cloudN = -1, dirty = false;
function save() { if (S) S.n++; R.n++; dirty = true; keep(); }
function keep() { try { localStorage.setItem(KEY + '-heroes', JSON.stringify(R)); } catch (e) { /* private mode */ } }
function valid(s) { return s && s.v === 1 && AVA[s.ava] && WEP[s.wep] && s.weps && s.pets && Array.isArray(s.team) && s.team.every(t => PET[t]) && s.lvl >= 1; }
// Reads a roster, or turns an older single-hero save into one.
function toRoster(o) {
  if (valid(o)) return { v: 2, n: o.n, cur: 'h0', list: [{ ...o, id: 'h0' }], gone: [], skins: o.skins || [] };
  return o && o.v === 2 && Array.isArray(o.list) ? { v: 2, n: +o.n || 0, cur: o.cur, list: o.list.filter(h => valid(h) && typeof h.id === 'string'), gone: Array.isArray(o.gone) ? o.gone : [], skins: Array.isArray(o.skins) ? o.skins : [] } : null;
}
function load() {
  let r = null; for (const k of [KEY + '-heroes', KEY]) if (!r) try { r = toRoster(JSON.parse(localStorage.getItem(k))); } catch (e) { /* no save */ }
  r = r || { v: 2, n: 0, cur: 'starter', list: [], gone: [], skins: [] }; for (const k in SEED) if (!r.list.some(h => h.id === k)) r.list.push(SEED[k]()); return r;
}
// Two copies of a roster become one: the further-along copy of each hero wins.
function mergeRoster(a, b) {
  const gone = [...new Set([...a.gone, ...b.gone])], list = a.list.map(h => { const o = b.list.find(x => x.id === h.id); return o && o.n > h.n ? o : h; });
  for (const o of b.list) if (!list.some(h => h.id === o.id)) list.push(o);
  return { v: 2, n: Math.max(a.n, b.n) + 1, cur: a.cur, list: list.filter(h => !gone.includes(h.id)), gone, skins: [...new Set([...a.skins, ...b.skins])] };
}
async function linkCloud() {
  try {
    if (!window.claude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; const ref = db.doc('data/users/' + id + '/save'), snap = await ref.get();
    if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;
    const c = snap.exists ? toRoster(JSON.parse(snap.data().json)) : null; if (!c) { cloud = ref; return; }
    const take = () => {
      if (busy) return setTimeout(take, 1500); const sig = r => r.list.map(h => h.id + ':' + h.n).join(), old = sig(R); R = mergeRoster(R, c); cloudN = c.n; dirty = true; keep(); cloud = ref; if (sig(R) === old) return;
      if (S) { const h = R.list.find(x => x.id === S.id); if (h) { S = h; ready(); } else S = null; } if (!R.list.some(h => h.id === pickId)) pickId = R.list[0].id; if (!making) render(); toast('Heroes loaded from your account');
    }; take();
  } catch (e) { cloud = null; }
}
let pushing = false;
async function push() { if (!cloud || pushing || !dirty || R.n <= cloudN) return; pushing = true; dirty = false; const n = R.n; try { await cloud.set({ json: JSON.stringify(R), n }); cloudN = n; } catch (e) { dirty = true; } pushing = false; }
setInterval(push, 12000); document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });

// ---------- small pieces ----------
let toastT; function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2400); }
const btn = (a, label, cls = '', off = false) => `<button data-a="${a}" class="${cls}" ${off ? 'disabled' : ''}>${label}</button>`;
const money = n => icon('gold') + ' ' + fmt(n), jewel = n => icon('gem') + ' ' + fmt(n);
const elem = e => `${icon(e)} ${ELEMS[e]}`;
const crest = (c, cls = 'crest') => `<img class="${cls}" alt="" src="${urlOf('c' + c.e + c.c, 24, 28, crestDraw(c.e, c.c))}">`;
const bar = (k, cls = 'bar') => `<div class="${cls}"><i style="width:${Math.round(clamp(k, 0, 1) * 100)}%"></i></div>`;
function dialog(html) { $('dlg').innerHTML = html; if (!$('dlg').open) $('dlg').showModal(); }
function closeDlg() { if ($('dlg').open) $('dlg').close(); }

// ---------- screens ----------
function header() {
  $('purse').innerHTML = !S ? '' : `<span title="Gold">${money(S.gold)}</span><span title="Gems">${jewel(S.gems)}</span>${S.clan ? `<span title="War horns">${icon('horn')} ${S.horns}/5</span>` : ''}${busy ? '' : btn('menu', 'Heroes', 'alt')}<button class="alt" data-a="sound" aria-pressed="${S.sound}">Sound ${S.sound ? 'on' : 'off'}</button>`;
  $('nav').hidden = !S || busy;
  const T = [['arena', 'Arena'], ['hero', 'Hero'], ['pets', 'Pets'], ['shop', 'Shop'], ['depths', 'Depths'], ['clan', 'Clan']];
  const mark = S && { arena: S.bounties.some(b => b.d >= b.n), hero: S.pts > 0 || S.sp > 0, clan: S.clan && S.horns >= 5 };
  $('nav').innerHTML = !S ? '' : T.map(([k, n]) => `<button data-a="tab|${k}" ${tab === k ? 'aria-current="page"' : ''}>${icon(k)}<span>${n}</span>${mark[k] ? '<u></u>' : ''}</button>`).join('');
  $('under').innerHTML = !S || busy ? '' : `<div class="xp"><b>Level ${S.lvl}</b>${bar(S.lvl >= MAXL ? 1 : S.xp / xpNeed(S.lvl))}<span>${S.lvl >= MAXL ? 'Max level' : `${fmt(S.xp)}/${fmt(xpNeed(S.lvl))} XP`}</span></div>`;
  $('plate').innerHTML = busy ? '' : S ? `<b>${esc(S.name)}</b><br>${S.skin ? SKIN[S.skin].n : AVA[S.ava].role}` : making ? `<b>${AVA[draft.ava].n}</b><br>${AVA[draft.ava].role}` : '';
}
function render() {
  const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.a : null;
  header(); $('panel').innerHTML = !S ? (making ? viewCreate() : viewMenu()) : busy ? viewFight() : ({ arena: viewArena, hero: viewHero, pets: viewPets, shop: viewShop, depths: viewDepths, clan: viewClan })[tab]();
  if (!S && !making) Stage.lineup(R.list.map(h => ({ id: h.id, n: h.n, build: buildOf(h) })), pickId); else if (!busy) Stage.camp(S ? myBuild() : buildOf(fresh(draft.ava, 'x')));
  if (f) { const e = [...document.querySelectorAll('[data-a]')].find(x => x.dataset.a === f); if (e && !e.disabled) e.focus({ preventScroll: true }); }
}
function viewMenu() {
  return `<h2>Choose your hero</h2><div class="list">${R.list.map(h => { const seed = SEED[h.id], a = AVA[h.ava], np = Object.keys(h.pets).length; return `<div class="card slot ${h.id === pickId ? 'on' : ''}"><button class="look" data-a="sel|${esc(h.id)}" aria-pressed="${h.id === pickId}" aria-label="Show ${esc(h.name)}"><img alt="" src="${body({ ava: h.ava, skin: h.skin, wep: h.wep, arm: h.arm })}"></button><div><h3>${esc(h.name)}</h3>${h.id === 'starter' ? '<span class="tag good">Starter</span>' : h.test ? '<span class="tag" style="background:#ffc24d">Test hero, owns everything</span>' : ''}<small>Level ${h.lvl} ${h.skin ? SKIN[h.skin].n : a.role.toLowerCase()}<br>${WEP[h.wep].n}, ${np} pet${np === 1 ? '' : 's'}${h.clan ? ', ' + esc(h.clan.name) : ''}</small></div><div class="btns">${btn('play|' + esc(h.id), 'Play')}${btn('del|' + esc(h.id), seed ? 'Reset' : 'Delete', 'pale')}</div></div>`; }).join('')}</div>
  ${R.list.length < MAXH ? btn('newhero', 'New hero', 'alt') : `<small>All ${MAXH} hero places are full. Delete one to make room.</small>`}`;
}
function viewCreate() {
  const a = AVA[draft.ava], s = Object.entries(a.st).map(([k, v]) => `+${v} ${STATS[k][0].toLowerCase()}`).join(', ');
  return `<h2>Choose your fighter</h2><div class="who">${Object.entries(AVA).map(([k, v]) => `<button data-a="ava|${k}" aria-pressed="${k === draft.ava}"><img alt="" src="${body({ ava: k, wep: 'twig' })}">${v.n}</button>`).join('')}</div>
  <div class="card"><h3>${a.tn}</h3><p>${a.td}. Starts with ${s}.</p></div>
  <label for="nm">Fighter name</label><input id="nm" maxlength="16" autocomplete="off" placeholder="${a.n}" value="${esc(draft.name)}">
  <div class="btns">${btn('menu', 'Back', 'pale')}${btn('start', 'Create hero')}</div>`;
}
function calcOdds() {
  const b = myBuild(), k = JSON.stringify([b, S.foes]); if (k === oddsKey) return odds; oddsKey = k;
  return odds = S.foes.map(f => { let w = 0; for (let i = 0; i < 40; i++) if (new Battle(teamOf(b), teamOf(f), true).run() === 0) w++; return w / 40; });
}
const oddTag = o => o >= 0.75 ? '<span class="tag good">Favoured</span>' : o >= 0.45 ? '<span class="tag">Even fight</span>' : o >= 0.2 ? '<span class="tag bad">Risky</span>' : '<span class="tag bad">Brutal</span>';
function viewArena() {
  const o = calcOdds(), next = LEAGUES.find(l => l[0] > S.rating);
  const tip = S.pts ? `You have ${S.pts} stat point${S.pts > 1 ? 's' : ''} to spend on the Hero screen.` : S.sp ? 'You have a skill point to spend on the Hero screen.' : S.wins === 0 ? 'Fights run on their own. When the Rally bar fills, choose how to use it.' : !S.arm && S.gold >= ARM.rag.cost ? 'You can afford your first armour in the Shop.' : !S.clan && S.lvl >= 3 ? 'You can join or found a clan now.' : '';
  return `<div class="row x"><div><h2>${league(S.rating)[1]}</h2><small>${fmt(S.rating)} rating${next ? `, ${next[0] - S.rating} to ${next[1]}` : ''}. ${S.wins} won, ${S.losses} lost${S.streak > 1 ? `, ${S.streak} in a row` : ''}.</small></div>${btn('refoes', 'New rivals', 'pale')}</div>
  ${tip ? `<p class="tip">${tip}</p>` : ''}
  <div class="list">${S.foes.map((f, i) => `<div class="card foe"><img alt="" src="${face(f)}"><div><h3>${esc(f.name)}</h3><small>Level ${f.lvl} ${AVA[f.ava].n}, ${elem(WEP[f.wep[0]].e)}</small><div class="row">${oddTag(o[i])}<span class="pets">${f.pets.map(([id]) => `<img alt="${PET[id].n}" title="${PET[id].n}" src="${petUrl(id)}">`).join('')}</span></div></div>${btn('fight|' + i, `Fight<br>${money(winGold(f.lvl) * (1 + goldBonus()))}`)}</div>`).join('')}</div>
  <h3>Bounties</h3><div class="list">${S.bounties.map((b, i) => `<div class="card"><div class="row x"><span>${BOUNTY[b.k][1](b.n)}</span>${b.d >= b.n ? btn('claim|' + i, `Claim ${money(b.gold)} ${jewel(1)}`) : `<span>${b.d}/${b.n}</span>`}</div>${bar(b.d / b.n, 'prog')}</div>`).join('')}</div>
  <div class="row x"><div><h3>Duel a friend</h3><small>Swap fighter codes and settle it.</small></div>${btn('duel', 'Open duel', 'alt')}</div>`;
}
function viewHero() {
  const h = heroStats(myBuild()), a = AVA[S.ava];
  return `<h2>${esc(S.name)}</h2><p>${a.tn}: ${a.td.toLowerCase()}.</p>
  <div class="nums">${[['Health', fmt(h.hp)], ['Attack', fmt(h.atk)], ['Speed', h.speed], ['Guard', h.guard], ['Critical', Math.round(h.crit * 100) + '%'], ['Element', ELEMS[h.e]]].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
  <div class="row x"><h3>Stats</h3><span class="tag ${S.pts ? 'good' : ''}">${S.pts} to spend</span></div>
  <div>${Object.entries(STATS).map(([k, [n, d]]) => `<div class="stat"><div>${n}<br><small>${d}</small></div><b>${h[k]}</b><button data-a="stat|${k}" aria-label="Add ${n}" ${S.pts ? '' : 'disabled'}>+</button></div>`).join('')}</div>
  <div class="row x"><h3>Skills</h3><span class="tag ${S.sp ? 'good' : ''}">${S.sp} to spend</span></div><small>You earn one skill point every two levels.</small>
  <div>${Object.entries(SKILL).map(([k, s]) => { const r = S.sk[k] || 0; return `<div class="stat"><div>${s.n}<br><small>${s.d(Math.max(1, r))}${r && r < 3 ? `. Next: ${s.d(r + 1)}` : ''}</small></div><b>${r}/3</b><button data-a="skill|${k}" aria-label="Learn ${s.n}" ${S.sp && r < 3 ? '' : 'disabled'}>+</button></div>`; }).join('')}</div>
  <div class="btns">${btn('respec', `Reset points ${jewel(5)}`, 'alt', S.gems < 5)}${btn('menu', 'Switch hero', 'pale')}</div>`;
}
function viewPets() {
  const pb = petBonusOf(myBuild());
  return `<div class="row x"><h2>Pets</h2><span class="tag">${S.team.length}/${slotsAt(S.lvl)} in your team</span></div><small>${S.lvl < 10 ? 'A second pet can join at level 10, a third at level 20.' : S.lvl < 20 ? 'A third pet can join at level 20.' : 'All three pet places are open.'} Ember beats Moss, Moss beats Storm, Storm beats Ember.</small>
  <div class="grid">${Object.entries(PET).map(([id, p]) => {
    const own = S.pets[id], on = S.team.includes(id), lock = !own && S.lvl < p.l, s = petStats(id, own || 1, own ? pb : 0), ab = ABIL[p.ab];
    const b = own ? `<div class="btns">${btn('team|' + id, on ? 'Rest' : 'Bring', on ? 'pale' : 'alt')}${own < MAXPET ? btn('feed|' + id, `Train<br>${money(feedCost(id, own))}`, '', S.gold < feedCost(id, own)) : btn('', 'Max', '', true)}</div>` : lock ? btn('', `Level ${p.l}`, '', true) : btn('buypet|' + id, `Buy ${money(p.cost)}`, '', S.gold < p.cost);
    return `<div class="card ${on ? 'on' : ''} ${lock ? 'lock' : ''}"><img class="pic" alt="${p.n}" src="${petUrl(id)}"><div><h3>${p.n}</h3><small>${own ? `Level ${own}. ` : ''}${elem(p.e)}<br>${s.hp} health, ${s.atk} attack<br><b>${ab[0]}</b>: ${ab[1].toLowerCase()}</small></div>${b}</div>`;
  }).join('')}</div>`;
}
function viewShop() {
  const T = [['wep', 'Weapons'], ['arm', 'Armour'], ['charm', 'Charms'], ['skin', 'Skins'], ['store', 'Gold and gems']]; let cards;
  if (sub === 'skin') cards = Object.entries(SKIN).map(([k, c]) => { const own = S.skins.includes(k), on = S.skin === k; return `<div class="card ${on ? 'on' : ''}"><img class="pic f" alt="${c.n}" src="${body({ ava: S.ava, skin: k, wep: S.wep })}"><div><h3>${c.n}</h3><small>${c.d}</small></div>${own ? btn('skinon|' + k, on ? 'Take off' : 'Wear', on ? 'pale' : 'alt') : `<div class="btns">${btn('skingem|' + k, jewel(c.gems), 'alt', S.gems < c.gems)}${btn('usd|skin|' + k, '$' + c.usd)}</div>`}</div>`; }).join('');
  else if (sub === 'store') cards = Object.entries(PACK).map(([k, c]) => `<div class="card"><img class="pic i" alt="" src="${urlOf('pk' + k, 64, 64, packIcon(c))}"><div><h3>${c.n}</h3><small>${fmt(c.v)} ${c.k}</small></div>${btn('usd|pack|' + k, '$' + c.usd)}</div>`).join('');
  else
  if (sub === 'charm') cards = Object.entries(CHARM).map(([k, c]) => { const own = S.charms.includes(k), on = S.charm === k; return `<div class="card ${on ? 'on' : ''}"><img class="pic i" alt="" src="${urlOf('ch' + k, 16, 16, charmIcon(c.c))}"><div><h3>${c.n}</h3><small>${c.d}</small></div>${own ? btn('wear|' + k, on ? 'Take off' : 'Wear', on ? 'pale' : 'alt') : btn('buycharm|' + k, `Buy ${jewel(c.cost)}`, '', S.gems < c.cost)}</div>`; }).join('');
  else {
    const W = sub === 'wep', D = W ? WEP : ARM, bag = W ? S.weps : S.arms, cur = W ? S.wep : S.arm;
    cards = Object.entries(D).map(([k, w]) => {
      const own = bag[k] !== undefined, p = own ? bag[k] : 0, on = cur === k, lock = !own && S.lvl < w.l, up = plusCost(w.cost, p);
      const txt = W ? `${elem(w.e)}<br>${Math.round(w.dmg * (1 + p * 0.06))} damage<br>${w.spd >= 0 ? '+' : ''}${w.spd} speed, ${Math.round(w.crit * 100)}% critical` : `${Math.round(w.hp * (1 + p * 0.08))} health<br>${Math.round(w.g * (1 + p * 0.08))} guard`;
      const pic = W ? urlOf('w' + k, 68, 68, wepIcon(w)) : body({ ava: S.ava, arm: k }), tier = TIER[W ? w.t : w.r];
      const b = own ? `<div class="btns">${btn(`equip|${k}`, on ? 'In use' : 'Use', 'alt', on)}${p < MAXPLUS ? btn(`forge|${k}`, `Forge<br>${money(up)}`, '', S.gold < up) : btn('', 'Max', '', true)}</div>` : lock ? btn('', `Level ${w.l}`, '', true) : btn(`buy|${k}`, `Buy ${money(w.cost)}`, '', S.gold < w.cost);
      return `<div class="card ${on ? 'on' : ''} ${lock ? 'lock' : ''}"><img class="pic ${W ? 'i' : 'f'}" style="--t:${tier[1]}" alt="" src="${pic}"><div><h3>${w.n}${p ? ' +' + p : ''}</h3><span class="tag" style="background:${tier[1]}">${tier[0]}</span><br><small>${txt}</small></div>${b}</div>`;
    }).join('');
  }
  return `<h2>Shop</h2><div class="tabs">${T.map(([k, n]) => btn('sub|' + k, n, sub === k ? '' : 'pale')).join('')}</div><small>${sub === 'skin' ? 'Skins change your look and your Heroic strike, never your strength. Epic and Legendary armour still shows its shoulder plates.' : sub === 'store' ? 'Store in test mode: payments are not connected, so nothing is charged.' : sub === 'charm' ? 'Wear one charm at a time. Gems come from levels, bounties, the Depths and clan wars.' : 'Forging never fails. Each step makes the item stronger, up to +10.'}</small><div class="grid">${cards}</div>`;
}
function packIcon(c) {
  return p => {
    const g = c.k === 'gold', coin = (x, y) => { if (g) { p.ell(x, y, 6, 6.4, '#f2b43a'); p.dot(x - 1, y - 3, 2, 6, '#a8651c'); } else { p.poly([[x - 6, y - 3], [x - 3, y - 6], [x + 3, y - 6], [x + 6, y - 3], [x, y + 7]], '#d8487c'); p.poly([[x - 6, y - 3], [x - 3, y - 6], [x + 1, y - 3]], '#d8487c', 2); } };
    if (c.z === 1) { p.ell(32, 42, 18, 15, '#a8683a'); p.poly([[24, 30], [40, 30], [44, 20], [20, 20]], '#a8683a', 1); p.limb(22, 30, 42, 30, 1.6, 1.6, '#f0d08a'); for (const [x, y] of [[26, 19], [37, 17], [32, 24], [50, 55], [14, 55]]) coin(x, y); return; }
    if (c.z === 3) for (const [x, y] of [[8, 52], [16, 58], [56, 52], [49, 58], [20, 10], [44, 9], [32, 5]]) coin(x, y);
    p.poly([[10, 22], [16, 8], [48, 8], [54, 22]], '#6b3a2c', -1); for (const [x, y] of [[18, 25], [27, 20], [36, 22], [45, 25], [32, 27], [23, 29], [41, 29]]) coin(x, y);
    p.poly([[8, 30], [56, 30], [53, 56], [11, 56]], c.z === 3 ? '#8a2c3c' : '#8a5030'); p.poly([[8, 30], [56, 30], [55, 35], [9, 35]], '#f0b63c', 1); for (const x of [14, 46]) p.poly([[x, 30], [x + 5, 30], [x + 4, 56], [x + 1, 56]], '#f0b63c'); p.ell(32, 40, 5, 5, '#f0b63c'); p.dot(31, 39, 2, 4, INK);
  };
}
function viewDepths() {
  const f = S.floor, t = depthTeam(f), boss = f % 5 === 0;
  return `<h2>The Depths, floor ${f}</h2><p>Wild beasts guard every floor. Every fifth floor has an elder, tougher than the rest. ${f > 1 ? `You have cleared ${f - 1}.` : ''}</p>
  <div class="grid">${t.map(u => `<div class="card"><img class="pic" alt="" src="${petUrl(u.pet)}"><div><h3>${u.name}</h3><small>${elem(u.e)}<br>${fmt(u.max)} health, ${fmt(u.atk)} attack<br>${ABIL[u.ab][1]}</small></div></div>`).join('')}</div>
  <div class="row x"><span>First clear: ${money(depthGold(f))} and ${jewel(boss ? 5 : 1)}</span>${btn('depth', boss ? 'Face the elder' : 'Go down')}</div>
  <div class="row">${Array.from({ length: 5 }, (_, i) => { const n = Math.floor((f - 1) / 5) * 5 + i + 1; return `<span class="tag ${n < f ? 'good' : ''}">${n % 5 ? 'Floor' : 'Elder'} ${n}</span>`; }).join('')}</div>`;
}
const depthGold = f => 40 + f * 34;
function viewClan() {
  if (S.lvl < 3) return `<h2>Clans</h2><p>Clans take fighters from level 3. You are level ${S.lvl}, so win a few more arena fights and come back.</p>${crest({ e: 'fang', c: '#c8452f' })}`;
  if (!S.clan) return `<h2>Join a clan</h2><div class="list">${CLANS.map((c, i) => `<div class="card foe">${crest(c)}<div><h3>${c.n}</h3><small>${c.d}</small></div>${btn('join|' + i, 'Join')}</div>`).join('')}</div>
    <h2>Or found your own</h2><label for="cn">Clan name</label><input id="cn" maxlength="20" autocomplete="off" placeholder="Night Kettles" value="${esc(clanDraft.name)}">
    <div class="crests">${EMBLEM.map(e => `<button data-a="ce|${e}" aria-label="Emblem ${e}" aria-pressed="${clanDraft.e === e}">${crest({ e, c: clanDraft.c })}</button>`).join('')}</div>
    <div class="crests">${['#c8452f', '#d08a2e', '#4f8a4a', '#2f7f94', '#5f4b8b', '#9a3a6a'].map((c, i) => `<button data-a="cc|${c}" aria-label="Colour ${i + 1}" aria-pressed="${clanDraft.c === c}">${crest({ e: clanDraft.e, c })}</button>`).join('')}</div>${btn('found', `Found clan ${money(300)}`, '', S.gold < 300)}`;
  const c = S.clan, W = S.war, own = [c, ...FOES.slice(1).map(f => f.c === c.c ? { ...f, c: f.alt } : f)];
  return `<div class="row">${crest(c)}<div><h2>${esc(c.name)}</h2><small>${c.members.length + 1} members, season ${W.season}, ${c.wins} war win${c.wins === 1 ? '' : 's'}</small></div></div>
  <h3>Clan war</h3><p class="sm">Take every land to win the season. Each attack costs one war horn, and every second arena win earns one. Each land you hold gives +3% gold.</p>
  <div class="map">${W.map.map((o, i) => { const go = canAttack(i); return `<button data-a="attack|${i}" class="${go ? 'go' : ''}" style="background:${mix(own[o].c, '#2a1726', 0.18)}" ${go ? '' : 'disabled'} aria-label="${LANDS[i]}, held by ${esc(o ? own[o].n : c.name)}">${crest(own[o], '')}<span>${LANDS[i]}</span></button>`; }).join('')}</div>
  <div class="row x"><span>${icon('horn')} ${S.horns}/5 horns</span><span>${lands()}/12 lands</span></div>
  ${W.log.length ? `<ul class="log" style="height:auto">${W.log.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
  <h3>War party</h3><small>You and your first pet fight beside four clanmates. Tap to swap them in or out.</small>
  <div class="who">${c.members.map((m, i) => `<button data-a="party|${i}" aria-pressed="${c.party.includes(i)}"><img alt="" src="${face(m)}">${esc(m.name.split(' ')[0])}<br><small>Lv ${m.lvl}</small></button>`).join('')}</div>
  <h3>Clan buildings</h3><div class="list">${Object.entries(BUILD).map(([k, b]) => { const l = c.b[k]; return `<div class="card"><div class="row x"><div><h3>${b.n}, level ${l}</h3><small>${b.d(l)}${l < 6 ? `. Next: ${b.d(l + 1).toLowerCase()}` : ''}</small></div>${l < 6 ? btn('build|' + k, `Build ${money(buildCost(l))}`, '', S.gold < buildCost(l)) : '<span class="tag good">Complete</span>'}</div></div>`; }).join('')}</div>
  ${btn('leave', 'Leave clan', 'pale')}`;
}

// ---------- clan war ----------
const near = i => [i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1, i - 4, i + 4].filter(j => j >= 0 && j < 12);
const canAttack = i => S.war.map[i] !== 0 && near(i).some(j => S.war.map[j] === 0);
const newMap = () => [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3];
function makeClan(name, e, c, b) {
  const members = NAMES.slice().sort(() => Math.random() - 0.5).slice(0, 7).map(n => rivalBuild(clamp(S.lvl - 1 + Math.floor(Math.random() * 3), 1, MAXL), { name: n, noPets: true }));
  S.clan = { name, e, c, members, party: [0, 1, 2, 3], wins: 0, b: { barracks: 0, kennels: 0, treasury: 0, walls: 0 } }; if (b) S.clan.b[b] = 1;
  S.war = { season: 1, map: newMap(), log: [] }; S.horns = Math.max(S.horns, 2);
}
function warTeams(i) {
  const me = myBuild(); me.pets = me.pets.slice(0, 1); const k = S.clan.b.barracks * 0.06, col = i % 4;
  return [[...teamOf(me), ...S.clan.party.map(j => heroUnit({ ...S.clan.members[j], bonus: k }))],
    Array.from({ length: 5 }, (_, n) => heroUnit({ ...rivalBuild(S.lvl + (n === 0 ? 1 : n > 2 ? -1 : 0), { noPets: true }), bonus: col * 0.03 + (S.war.season - 1) * 0.07 }))];
}
function raid() {
  const W = S.war; if (W.map.every(o => o === 0) || !chance(0.5)) return;
  const all = []; W.map.forEach((o, i) => { if (o) near(i).forEach(j => { if (W.map[j] !== o && j !== 4) all.push([o, j]); }); }); if (!all.length) return;
  const [o, j] = pick(all), was = W.map[j];
  if (was === 0) { if (chance(0.45 + S.clan.b.walls * 0.06)) W.log.unshift(`Your walls held ${LANDS[j]} against ${FOES[o].n}.`); else { W.map[j] = o; W.log.unshift(`${FOES[o].n} raided ${LANDS[j]} and took it.`); } }
  else if (chance(0.5)) { W.map[j] = o; W.log.unshift(`${FOES[o].n} took ${LANDS[j]} from ${FOES[was].n}.`); }
}

// ---------- fights ----------
const DO = { strike: ['Heroic strike', 'Huge sure hit'], shield: ['Stand firm', 'Heal, cleanse, ward'], charge: ['Charge', 'All allies attack'] };
function viewFight() {
  return `<div class="row x"><h2 id="ftitle">${esc(B.title)}</h2><span id="round" class="tag">Turn 0</span></div>
  <div><div class="row x"><b>Rally</b><small id="rtext">Fills as you trade blows</small></div><div class="meter" id="meter"><i style="width:0"></i></div></div>
  <div class="rally">${Object.entries(DO).map(([k, [n, d]], i) => `<button data-a="rally|${k}" disabled title="Key ${i + 1}">${n}<small>${d}</small></button>`).join('')}</div>
  <div class="btns">${btn('auto', `Auto rally ${S.auto ? 'on' : 'off'}`, S.auto ? 'alt' : 'pale')}${btn('speed', `Speed ${S.speed}x`, 'pale')}${btn('skip', 'Skip', 'pale')}</div>
  <ul class="log" id="log" aria-label="Fight log"></ul>`;
}
function log(s) { const l = $('log'); if (!l || Stage.skip) return; const li = document.createElement('li'); li.textContent = s; l.prepend(li); while (l.children.length > 40) l.lastChild.remove(); }
function hud() {
  if (!B) return; const [a, b] = [0, 1].map(t => { const l = B.b.teams[t][0], act = Stage.of(l), many = B.b.teams[t].length; return `<div class="vs"><b>${esc(l.name)}</b>${bar((act ? act.hp : l.hp) / l.max)}${l.hero ? bar(B.b.meter[t] / 100, 'bar r') : ''}<span>${fmt(act ? act.hp : l.hp)}/${fmt(l.max)}${many > 1 ? `, team ${B.b.alive(t).length}` : ''}</span></div>`; });
  $('hud').innerHTML = a + b; const m = B.b.meter[0], ready = B.b.canRally(0) && !B.b.order[0]; if (!$('meter')) return;
  $('meter').firstElementChild.style.width = m + '%'; $('meter').classList.toggle('full', m >= 100); $('round').textContent = 'Turn ' + B.b.turn;
  $('rtext').textContent = B.b.teams[0][0].dead ? 'Your fighter is down' : B.b.order[0] ? DO[B.b.order[0]][0] + ' next' : ready ? 'Ready. Choose one' : 'Fills as you trade blows';
  document.querySelectorAll('.rally button').forEach(x => { const k = x.dataset.a.split('|')[1]; x.disabled = !ready || (k === 'charge' && B.b.alive(0).length < 2); });
}
function describe(e) {
  const n = e.u.name;
  if (e.t === 'hit') return e.dot ? `${n} loses ${e.dmg} to ${e.dot === 'moss' ? 'poison' : 'burning'}` : e.small ? `${n} is pricked for ${e.dmg}` : `${n} takes ${e.dmg}${e.crit ? ', a critical hit' : ''}${e.edge > 0 ? ', strong element' : e.edge < 0 ? ', weak element' : ''}`;
  if (e.t === 'miss') return `${n} dodges`; if (e.t === 'die') return `${n} is down`; if (e.t === 'rise') return `${n} rises from the ashes`; if (e.t === 'rally') return `${n} calls: ${DO[e.k][0]}`; return '';
}
async function battle(a, b, kind, title, done) {
  if (busy) return; closeDlg(); busy = true; const bt = new Battle(a, b, S.auto); B = { b: bt, title }; Stage.speed = S.speed; Stage.fight(bt, kind); $('hud').hidden = false; render(); hud();
  if (matchMedia('(max-width:999px)').matches) $('top').scrollIntoView();
  const t0 = performance.now(), jobs = []; // draw the poses now, in small slices, so the fight itself stays smooth
  for (const x of Stage.actors) { const look = x.u.look; if (x.u.hero) { const no = [...(x.u.cast === 'bow' ? [] : ['a1', 'aim', 'loose']), ...(x.u.cast === 'staff' || look.skin ? [] : ['c1', 'cast', 'cast2'])]; for (const q in POSE) if (!no.includes(q)) jobs.push(() => fighterSprite(look, q, x.s)); } else for (const q of [0, 1, 2, 3]) jobs.push(() => petSprite(x.u.pet, q & 1, q >> 1, x.s)); }
  const warm = async (until, gap) => { while (jobs.length && B && B.b === bt && performance.now() - t0 < until) { const s = performance.now(); while (jobs.length && performance.now() - s < 8) jobs.shift()(); await new Promise(r => setTimeout(r, gap)); } };
  await warm(900, 0); warm(1e9, 20); await Stage.wait(Math.max(0, 500 - (performance.now() - t0)));
  while (!bt.over) { bt.auto[0] = S.auto || Stage.skip; const ev = bt.step(); for (const e of ev) { const s = describe(e); if (s) log(s); const p = Stage.play(e); hud(); await p; } if (!Stage.skip) await Stage.wait(70); }
  const win = bt.winner === 0; Stage.finish(bt.winner); hud(); Stage.skip = false; sfx(win ? 'win' : 'lose'); document.querySelectorAll('#panel button').forEach(x => x.disabled = true); await Stage.wait(win ? 1000 : 700);
  tally('crit', bt.tally.crit); tally('rally', bt.tally.rally); const r = done(win) || {}; save(); result(win, r);
}
function result(win, r) {
  const g = [r.xp && `<span>+${fmt(r.xp)} XP</span>`, r.gold && `<span>${money(r.gold)}</span>`, r.gems && `<span>${jewel(r.gems)}</span>`, r.horn && `<span>${icon('horn')} +1 horn</span>`, r.rating && `<span>${r.rating > 0 ? '+' : ''}${r.rating} rating</span>`].filter(Boolean).join('');
  dialog(`<h2>${r.title || (win ? 'Victory' : 'Defeat')}</h2><img class="hero" alt="" src="${fighterSprite({ ava: S.ava, skin: S.skin, wep: S.wep, arm: S.arm }, win ? 'win' : 'hurt').toDataURL()}">${r.text ? `<p>${esc(r.text)}</p>` : ''}${g ? `<div class="gain">${g}</div>` : ''}${r.up ? `<p class="tip">You reached level ${r.up}. You have ${S.pts} stat points${S.sp ? ` and ${S.sp} skill point${S.sp > 1 ? 's' : ''}` : ''} to spend.</p>` : ''}${!win && !r.text ? '<p>Spend your points, train a pet or forge your weapon, then try again.</p>' : ''}<div class="btns">${r.up ? btn('after|hero', 'Spend points', 'alt') : ''}${btn('after|' + tab, 'Continue')}</div>`);
}
function leave() { if (!busy) return; busy = false; B = null; $('hud').hidden = true; render(); }
function arenaFight(i) {
  const f = S.foes[i]; if (!f) return;
  battle(teamOf(myBuild()), teamOf(f), 'arena', `Against ${f.name}`, win => {
    const r = {};
    if (win) { S.wins++; S.streak++; tally('win'); if (f.lvl > S.lvl) tally('bold'); r.gold = Math.round(winGold(f.lvl) * (1 + goldBonus() + Math.min(5, S.streak - 1) * 0.04)); r.rating = [12, 18, 24, 34][i]; if (S.wins % 2 === 0 && S.horns < 5) { S.horns++; r.horn = S.clan ? 1 : 0; } r.xp = winXp(f.lvl); }
    else { S.losses++; S.streak = 0; r.gold = Math.round(winGold(f.lvl) * 0.2); r.rating = -Math.min(S.rating - 800, [16, 13, 11, 8][i]); r.xp = Math.round(winXp(f.lvl) * 0.3); }
    S.gold += r.gold; S.rating += r.rating; S.best = Math.max(S.best, S.rating); if (S.lvl >= MAXL) r.xp = 0; gainXp(r.xp, r); if (win || r.up) newFoes(); return r;
  });
}
function depthFight() {
  const f = S.floor;
  battle(teamOf(myBuild()), depthTeam(f), 'depths', `Floor ${f}`, win => {
    if (!win) return { text: 'The beasts hold this floor. Come back stronger, nothing is lost.' };
    const r = { title: `Floor ${f} cleared`, gold: depthGold(f), gems: f % 5 ? 1 : 5, xp: S.lvl >= MAXL ? 0 : Math.round(winXp(f)) }; S.floor++; S.gold += r.gold; S.gems += r.gems; tally('depth'); gainXp(r.xp, r); if (r.up) newFoes(); return r;
  });
}
function warFight(i) {
  if (!canAttack(i) || busy) return; if (S.horns < 1) return toast('You need a war horn. Win arena fights to earn one.'); if (S.clan.party.length < 4) return toast('Pick four clanmates for the war party first.');
  const [a, b] = warTeams(i), foe = FOES[S.war.map[i]];
  battle(a, b, 'war', `Battle for ${LANDS[i]}`, win => {
    S.horns--; const W = S.war, r = {};
    if (win) {
      W.map[i] = 0; S.clan.wins++; r.title = `${LANDS[i]} is yours`; r.gold = Math.round(winGold(S.lvl) * 1.6 * (1 + goldBonus())); r.gems = 1; r.xp = S.lvl >= MAXL ? 0 : winXp(S.lvl); W.log.unshift(`You took ${LANDS[i]} from ${foe.n}.`);
      if (S.clan.members.length < 15) { const used = S.clan.members.map(m => m.name), n = NAMES.filter(x => !used.includes(x)); S.clan.members.push(rivalBuild(S.lvl, { name: pick(n), noPets: true })); r.text = `${S.clan.members[S.clan.members.length - 1].name} heard of the win and joined your clan.`; }
      if (W.map.every(o => o === 0)) { r.gems += 15; r.title = `Season ${W.season} won`; r.text = 'Every land flies your banner. The rival clans regroup, stronger, for a new season.'; W.season++; W.map = newMap(); W.log = [`Season ${W.season} begins.`]; } else raid();
      S.gold += r.gold; S.gems += r.gems; gainXp(r.xp, r); if (r.up) newFoes();
    } else { W.log.unshift(`${foe.n} threw you back from ${LANDS[i]}.`); r.text = 'Swap your war party or build the Barracks before the next attack.'; raid(); }
    W.log = W.log.slice(0, 5); return r;
  });
}

// ---------- duel codes ----------
const toCode = b => 'FB1.' + btoa(unescape(encodeURIComponent(JSON.stringify(b))));
function fromCode(s) {
  try {
    s = s.trim(); if (!s.startsWith('FB1.') || s.length > 6000) return null; const o = JSON.parse(decodeURIComponent(escape(atob(s.slice(4)))));
    const has = (T, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(T, k), int = (v, a, b) => clamp(Math.floor(Number(v)) || 0, a, b); if (!has(AVA, o.ava) || !has(WEP, o.wep[0])) return null;
    const lvl = int(o.lvl, 1, MAXL), r = { name: String(o.name || 'Stranger').slice(0, 16), ava: o.ava, skin: has(SKIN, o.skin) ? o.skin : null, lvl, st: {}, sk: {}, pets: [], wep: [o.wep[0], int(o.wep[1], 0, MAXPLUS)], arm: o.arm && has(ARM, o.arm[0]) ? [o.arm[0], int(o.arm[1], 0, MAXPLUS)] : null, charm: has(CHARM, o.charm) ? o.charm : null, petBonus: clamp(Number(o.petBonus) || 0, 0, 0.24) };
    let left = (lvl - 1) * 3 + 2; for (const k in STATS) { r.st[k] = int(o.st && o.st[k], 0, left); left -= r.st[k]; } let sp = Math.floor(lvl / 2); for (const k in SKILL) { r.sk[k] = int(o.sk && o.sk[k], 0, Math.min(3, sp)); sp -= r.sk[k]; }
    for (const p of (Array.isArray(o.pets) ? o.pets : []).slice(0, slotsAt(lvl))) if (Array.isArray(p) && has(PET, p[0]) && !r.pets.some(q => q[0] === p[0])) r.pets.push([p[0], int(p[1], 1, MAXPET)]); return r;
  } catch (e) { return null; }
}
function duelDlg() { dialog(`<h2>Duel a friend</h2><label for="mine">Your fighter code</label><textarea id="mine" readonly>${toCode(myBuild())}</textarea>${btn('copy', 'Copy my code', 'alt')}<label for="theirs">Paste their code</label><textarea id="theirs" spellcheck="false"></textarea><small>Duels are for pride only. Rating and gold stay as they are.</small><div class="btns">${btn('close', 'Close', 'pale')}${btn('godu', 'Fight')}</div>`); }

// ---------- actions ----------
function pay(n, k = 'gold') { if (S[k] < n) { toast(k === 'gold' ? 'Not enough gold' : 'Not enough gems'); return false; } S[k] -= n; sfx('buy'); return true; }
const ACT = {
  tab(k) { tab = k; render(); if (innerWidth < 1000 && $('panel').getBoundingClientRect().top < 0) $('side').scrollIntoView(); }, sub(k) { sub = k; render(); },
  sound() { S.sound = soundOn = !S.sound; save(); header(); },
  ava(k) { draft.ava = k; render(); }, start() { if (!making || R.list.length >= MAXH) return; const h = fresh(draft.ava, draft.name.trim().slice(0, 16) || AVA[draft.ava].n); R.list.push(h); making = false; ACT.play(h.id); },
  fight(i) { arenaFight(+i); }, refoes() { newFoes(); save(); render(); }, claim(i) { const b = S.bounties[i]; if (!b || b.d < b.n) return; S.gold += b.gold; S.gems++; S.bounties.splice(i, 1); fillBounties(); sfx('buy'); save(); render(); },
  stat(k) { if (!S.pts) return; S.pts--; S.st[k]++; sfx('tap'); save(); render(); }, skill(k) { if (!S.sp || (S.sk[k] || 0) >= 3) return; S.sp--; S.sk[k] = (S.sk[k] || 0) + 1; sfx('tap'); save(); render(); },
  respec() { if (!pay(5, 'gems')) return; for (const k in S.st) { S.pts += S.st[k]; S.st[k] = 0; } for (const k in S.sk) S.sp += S.sk[k]; S.sk = {}; save(); render(); },
  menu() { if (busy) return; if (S) { pickId = S.id; save(); } S = null; making = false; render(); scrollTo(0, 0); },
  sel(id) { pickId = id; sfx('tap'); render(); },
  play(id) { const h = R.list.find(x => x.id === id); if (!h || busy) return; S = h; pickId = R.cur = id; tab = 'arena'; ready(); save(); render(); sfx('rally'); scrollTo(0, 0); },
  newhero() { if (R.list.length >= MAXH) return; making = true; draft = { ava: 'rook', name: '' }; render(); scrollTo(0, 0); },
  del(id) { const h = R.list.find(x => x.id === id), seed = SEED[id]; if (h) dialog(`<h2>${seed ? 'Reset' : 'Delete'} ${esc(h.name)}?</h2><p>${seed ? 'This puts the hero back to how they began. Everything they did since is lost.' : 'Their gold, pets, gear and clan are lost for good. Skins stay with your other heroes.'}</p><div class="btns">${btn('close', 'Keep', 'alt')}${btn('delyes|' + esc(id), seed ? 'Reset' : 'Delete')}</div>`); },
  delyes(id) { const i = R.list.findIndex(x => x.id === id); if (i < 0) return; const h = R.list[i]; if (!h.test) R.skins = [...new Set([...R.skins, ...h.skins])]; if (SEED[id]) { R.list[i] = SEED[id](); R.list[i].n = h.n + 1; } else { R.list.splice(i, 1); R.gone.push(id); } if (!R.list.some(x => x.id === pickId)) pickId = R.list[0].id; closeDlg(); save(); render(); },
  buypet(k) { if (S.pets[k] || S.lvl < PET[k].l || !pay(PET[k].cost)) return; S.pets[k] = 1; if (S.team.length < slotsAt(S.lvl)) S.team.push(k); toast(`${PET[k].n} joined you`); save(); render(); },
  team(k) { if (!S.pets[k]) return; if (S.team.includes(k)) S.team = S.team.filter(x => x !== k); else { if (S.team.length >= slotsAt(S.lvl)) S.team.pop(); S.team.push(k); } sfx('tap'); save(); render(); },
  feed(k) { const l = S.pets[k]; if (!l || l >= MAXPET || !pay(feedCost(k, l))) return; S.pets[k]++; tally('feed'); save(); render(); },
  buy(k) { const W = sub === 'wep', T = W ? WEP : ARM, bag = W ? S.weps : S.arms; if (!T[k] || bag[k] !== undefined || S.lvl < T[k].l || !pay(T[k].cost)) return; bag[k] = 0; if (W) S.wep = k; else S.arm = k; save(); render(); },
  equip(k) { if (sub === 'wep') S.wep = k; else S.arm = k; sfx('tap'); save(); render(); },
  forge(k) { const W = sub === 'wep', T = W ? WEP : ARM, bag = W ? S.weps : S.arms; if (bag[k] === undefined || bag[k] >= MAXPLUS || !pay(plusCost(T[k].cost, bag[k]))) return; bag[k]++; tally('feed'); save(); render(); },
  buycharm(k) { if (S.charms.includes(k) || !pay(CHARM[k].cost, 'gems')) return; S.charms.push(k); S.charm = k; save(); render(); }, wear(k) { S.charm = S.charm === k ? null : k; sfx('tap'); save(); render(); },
  skingem(k) { if (S.skins.includes(k) || !pay(SKIN[k].gems, 'gems')) return; S.skins.push(k); S.skin = k; save(); render(); toast(`You look like ${SKIN[k].n}`); },
  skinon(k) { if (!S.skins.includes(k)) return; S.skin = S.skin === k ? null : k; sfx('tap'); save(); render(); },
  usd(t, k) { const c = t === 'skin' ? SKIN[k] : PACK[k]; dialog(`<h2>${c.n}</h2><img class="hero" alt="" src="${t === 'skin' ? body({ ava: S.ava, skin: k, wep: S.wep }) : urlOf('pk' + k, 64, 64, packIcon(c))}"><div class="row x"><span>${t === 'skin' ? 'Skin' : fmt(c.v) + ' ' + c.k}</span><b class="price">$${c.usd}</b></div><p class="tip">Test mode. No payment service is connected yet, so you will not be charged and no card is needed.</p><div class="btns">${btn('close', 'Cancel', 'pale')}${STORE_TEST ? btn(`usdok|${t}|${k}`, 'Get it free') : ''}</div>`); },
  usdok(t, k) { if (!STORE_TEST) return; if (t === 'skin') { if (!S.skins.includes(k)) S.skins.push(k); S.skin = k; } else S[PACK[k].k] += PACK[k].v; sfx('buy'); closeDlg(); save(); render(); toast('Added for testing, nothing charged'); },
  depth() { depthFight(); }, attack(i) { warFight(+i); },
  join(i) { const c = CLANS[i]; makeClan(c.n, c.e, c.c, c.b); save(); render(); scrollTo(0, 0); }, ce(e) { clanDraft.e = e; render(); }, cc(c) { clanDraft.c = c; render(); },
  found() { if (!pay(300)) return; makeClan(clanDraft.name.trim().slice(0, 20) || 'Night Kettles', clanDraft.e, clanDraft.c); save(); render(); },
  leave() { dialog(`<h2>Leave ${esc(S.clan.name)}?</h2><p>You lose its buildings, members and lands.</p><div class="btns">${btn('close', 'Stay', 'alt')}${btn('leaveyes', 'Leave')}</div>`); }, leaveyes() { S.clan = null; S.war = null; closeDlg(); save(); render(); },
  party(i) { i = +i; const p = S.clan.party; if (p.includes(i)) S.clan.party = p.filter(x => x !== i); else { if (p.length >= 4) p.shift(); p.push(i); } sfx('tap'); save(); render(); },
  build(k) { const l = S.clan.b[k]; if (l >= 6 || !pay(buildCost(l))) return; S.clan.b[k]++; save(); render(); },
  rally(k) { if (B && B.b.command(0, k)) { sfx('tap'); hud(); } }, auto() { S.auto = !S.auto; save(); const x = document.querySelector('[data-a=auto]'); x.textContent = `Auto rally ${S.auto ? 'on' : 'off'}`; x.className = S.auto ? 'alt' : 'pale'; },
  speed() { S.speed = Stage.speed = S.speed % 3 + 1; save(); document.querySelector('[data-a=speed]').textContent = `Speed ${S.speed}x`; }, skip() { Stage.skip = true; },
  after(k) { tab = k; closeDlg(); leave(); }, close() { closeDlg(); }, duel() { duelDlg(); },
  async copy() { try { await navigator.clipboard.writeText($('mine').value); toast('Code copied'); } catch (e) { $('mine').focus(); $('mine').select(); toast('Press copy on your keyboard'); } },
  godu() { const f = fromCode($('theirs').value); if (!f) return toast('That code does not look right'); battle(teamOf(myBuild()), teamOf(f), 'arena', `Duel with ${f.name}`, w => ({ title: w ? 'Duel won' : 'Duel lost', text: w ? `${f.name} owes you a rematch.` : `${f.name} takes this one.` })); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || !b.dataset.a) return; const [k, ...v] = b.dataset.a.split('|'); if (ACT[k]) ACT[k](...v); });
document.addEventListener('input', e => { if (e.target.id === 'nm') draft.name = e.target.value; if (e.target.id === 'cn') clanDraft.name = e.target.value; });
document.addEventListener('keydown', e => { if (e.target.id === 'nm' && e.key === 'Enter') ACT.start(); if (busy && !$('dlg').open && ['1', '2', '3'].includes(e.key)) ACT.rally(Object.keys(DO)[e.key - 1]); });
$('dlg').addEventListener('close', () => { if (busy && B && B.b.over) leave(); });
$('stage').addEventListener('click', e => { if (S || making) return; const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * SW, a = Stage.actors.slice().sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (a && a.id) ACT.sel(a.id); });
// Makes the current hero fit to play. Skins are shared by every hero except the test one.
function ready() {
  if (!S.test) { R.skins = [...new Set([...R.skins, ...R.list.filter(h => !h.test).flatMap(h => h.skins || [])])].filter(k => SKIN[k]); S.skins = R.skins.slice(); }
  if (!S.skins.includes(S.skin)) S.skin = null; soundOn = S.sound; if (!S.foes.length) newFoes(); fillBounties();
}
R = load(); pickId = R.list.some(h => h.id === R.cur) ? R.cur : R.list[0].id; soundOn = R.list.find(h => h.id === pickId).sound; Stage.init($('stage')); render(); Loader.run().then(() => { if (!S && !making) Stage.parade(); }); linkCloud();
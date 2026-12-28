// Everything you can be, own or learn.
const MAXL = 40, MAXPLUS = 10, MAXPET = 10;
const STATS = { str: ['Strength', 'Harder hits'], agi: ['Agility', 'More dodges and critical hits'], spd: ['Speed', 'Acts more often'], vit: ['Vitality', 'More health'] };
const ELEMS = { ember: 'Ember', moss: 'Moss', tide: 'Storm', plain: 'Plain' };
const BEATS = { ember: 'moss', moss: 'tide', tide: 'ember' };

const AVA = {
  rook: { n: 'Rook', role: 'Oathbound knight', head: 'knight', skin: '#aebccb', cloth: '#4d6fa3', trim: '#c23b46', legs: '#6b7686', boot: '#4a5160', st: { vit: 3 }, tn: 'Bulwark', td: 'Takes 10% less damage' },
  vesper: { n: 'Vesper', role: 'Dusk stalker', head: 'hood', skin: '#d6a27c', cloth: '#6d4a8f', trim: '#c8475f', legs: '#3f2f52', boot: '#2f2340', st: { agi: 3 }, tn: 'Ambush', td: 'First strike is critical, and critical hits do double damage' },
  bracken: { n: 'Bracken', role: 'Antlered druid', head: 'antler', skin: '#c98d62', cloth: '#5f8a45', trim: '#7a4a2c', legs: '#6b4a30', boot: '#4a3020', st: { vit: 2, spd: 1 }, tn: 'Regrowth', td: 'Heals 2% of health every turn' },
  juno: { n: 'Juno', role: 'Pit brawler', head: 'mohawk', skin: '#9a5b3c', cloth: '#d9893a', trim: '#e2434b', legs: '#4a4358', boot: '#7a3b2a', st: { str: 3 }, tn: 'Grit', td: '+25% damage below 40% health' },
  pip: { n: 'Pip', role: 'Pond monk', head: 'frog', skin: '#6fb04e', cloth: '#e0b04a', trim: '#c8452f', legs: '#b5702e', boot: '#5c9340', st: { spd: 2, agi: 1 }, tn: 'Spring', td: '22% chance to strike again' },
  onyx: { n: 'Onyx', role: 'Restless bones', head: 'skull', skin: '#efe3c4', cloth: '#4b4560', trim: '#58d6a4', legs: '#d8c9a4', boot: '#3a3348', st: { str: 1, agi: 1, vit: 1 }, tn: 'Last flame', td: 'Survives one deadly blow per fight' },
  saffi: { n: 'Saffi', role: 'Dune dancer', head: 'turban', skin: '#b87748', cloth: '#2f9a98', trim: '#e6723f', legs: '#f0dcae', boot: '#8a4b2e', st: { agi: 2, spd: 1 }, tn: 'Whirl', td: '35% chance to also hit a second foe' },
  boltz: { n: 'Boltz', role: 'Clockwork guard', head: 'robot', skin: '#d99b45', cloth: '#8d6f5a', trim: '#7fe3ec', legs: '#7c8792', boot: '#5c6570', st: { str: 2, vit: 1 }, tn: 'Overclock', td: 'Rally starts at 25% and fills faster' }
};

const WEP = {
  twig: { n: 'Hedge Knife', type: 'dagger', t: 1, c: '#c9cfd4', l: 1, dmg: 8, spd: 3, crit: 0.05, e: 'plain', cost: 0 },
  spade: { n: 'Farmhand Axe', type: 'axe', t: 1, c: '#b7bfc7', l: 2, dmg: 12, spd: -1, crit: 0.05, e: 'plain', cost: 90 },
  reed: { n: 'Reed Spear', type: 'spear', t: 1, c: '#8fbf5a', l: 4, dmg: 14, spd: 1, crit: 0.04, e: 'moss', cost: 230 },
  cinder: { n: 'Cinder Blade', type: 'sword', t: 2, a: '#ffd257', c: '#ec7a45', l: 6, dmg: 18, spd: 1, crit: 0.05, e: 'ember', cost: 380 },
  brook: { n: 'Stormcall Bow', type: 'bow', t: 2, a: '#c8f4ff', c: '#4fa7c9', l: 9, dmg: 20, spd: 3, crit: 0.1, e: 'tide', cost: 600 },
  maul: { n: 'Quarry Maul', type: 'hammer', t: 3, a: '#8fd0e8', c: '#9b93a6', l: 12, dmg: 32, spd: -3, crit: 0.03, e: 'plain', cost: 850 },
  thorn: { n: 'Thornfang', type: 'dagger', t: 3, a: '#d8436a', c: '#7cc25a', l: 15, dmg: 28, spd: 5, crit: 0.14, e: 'moss', cost: 1150 },
  coal: { n: 'Coalheart Staff', type: 'staff', t: 3, a: '#ffd257', c: '#f0603a', l: 18, dmg: 37, spd: 1, crit: 0.06, e: 'ember', cost: 1500 },
  gale: { n: 'Thunder Glaive', type: 'spear', t: 4, a: '#ffd257', c: '#5cc4da', l: 22, dmg: 43, spd: 2, crit: 0.07, e: 'tide', cost: 2000 },
  oak: { n: 'Elderbark Axe', type: 'axe', t: 4, a: '#ffb03a', c: '#a3c95a', l: 26, dmg: 54, spd: -1, crit: 0.08, e: 'moss', cost: 2700 },
  sun: { n: 'Sunsplitter', type: 'sword', t: 5, a: '#ff7a2a', c: '#ffc24d', l: 31, dmg: 60, spd: 2, crit: 0.1, e: 'ember', cost: 3600 },
  deep: { n: 'Skybreaker Maul', type: 'hammer', t: 5, a: '#8fe0ff', c: '#4b86d1', l: 36, dmg: 78, spd: -2, crit: 0.08, e: 'tide', cost: 5000 }
};
const ARM = {
  rag: { n: 'Patched Tunic', c: '#a9744a', a: '#c98a5a', r: 1, t: 1, l: 1, hp: 8, g: 3, cost: 60 },
  hide: { n: 'Boarhide Vest', c: '#8a5236', a: '#e8d9b8', r: 1, t: 2, l: 4, hp: 24, g: 8, cost: 240 },
  chain: { n: 'Ringmail', c: '#8d98a6', a: '#4d6fa3', r: 2, t: 3, l: 9, hp: 48, g: 15, cost: 560 },
  bark: { n: 'Barkplate', c: '#6f8f3f', a: '#8a5a34', r: 3, t: 4, l: 14, hp: 80, g: 21, cost: 980 },
  brass: { n: 'Brass Cuirass', c: '#d39a3c', a: '#a8402c', g2: '#ffe28a', r: 4, t: 5, l: 20, hp: 120, g: 28, cost: 1700 },
  scale: { n: 'Wyrmscale', c: '#b8404a', a: '#3a2238', g2: '#ffb03a', r: 5, t: 6, l: 27, hp: 170, g: 36, cost: 2700 },
  star: { n: 'Moonsteel', c: '#c7dcea', a: '#5f8fe0', g2: '#bff4ff', r: 5, t: 7, l: 34, hp: 230, g: 46, cost: 4300 }
};
const CHARM = {
  coin: { n: 'Lucky Bit', c: '#f2c14e', d: '+15% gold from wins', cost: 4 },
  tooth: { n: 'Wolf Tooth', c: '#efe3c4', d: '+8% critical chance', cost: 6 },
  leech: { n: 'Leech Stone', c: '#a62f4a', d: 'Heals 12% of damage you deal', cost: 8 },
  burr: { n: 'Iron Burr', c: '#8d98a6', d: 'Returns 15% of damage taken', cost: 8 },
  whistle: { n: 'Bone Whistle', c: '#c98a4b', d: 'Pets gain 12% health and attack', cost: 10 },
  feather: { n: 'Swift Feather', c: '#5cc4da', d: '+3 speed and +5% dodge', cost: 12 },
  drum: { n: 'War Drum', c: '#e6723f', d: 'Rally fills 35% faster', cost: 12 },
  heart: { n: 'Giant Heart', c: '#d6404c', d: '+15% health', cost: 15 }
};
const SKILL = {
  heavy: { n: 'Heavy hand', d: r => `+${r * 6}% damage` },
  hideskin: { n: 'Thick skin', d: r => `+${r * 7}% health` },
  eye: { n: 'Keen eye', d: r => `+${r * 4}% critical chance` },
  riposte: { n: 'Riposte', d: r => `${r * 8}% chance to strike back when hit` },
  flurry: { n: 'Flurry', d: r => `${r * 7}% chance to strike twice` },
  sweep: { n: 'Sweep', d: r => `${r * 8}% chance to hit every foe at 60%` },
  wind: { n: 'Second wind', d: r => `Once per fight, heal ${10 + r * 8}% when below 30%` },
  bond: { n: 'Beast bond', d: r => `Pets gain ${r * 7}% health and attack` },
  wheel: { n: 'Element lore', d: r => `+${r * 8}% more damage when your element wins` },
  salve: { n: 'Cool blood', d: r => `Burn and poison hurt ${r * 25}% less` }
};
const ABIL = {
  guard: ['Guardian', 'Foes attack it more often'], bite: ['Hamstring', '20% chance to stun'], venom: ['Venom', '40% chance to poison'], burn: ['Scorch', '40% chance to burn'],
  rend: ['Rend', '+25% critical chance'], swift: ['Swift wings', '+18% dodge'], breath: ['Breath', 'Every third turn it hits all foes'], rise: ['Rise again', 'Returns once with 45% health'], heads: ['Many heads', 'Bites three times and regrows 5% a turn']
};
const PET = {
  slime: { n: 'Puddle', art: 'slime', c: '#58b7c9', l: 1, hp: 46, atk: 7, spd: 8, agi: 4, e: 'tide', ab: 'guard', cost: 0 },
  pup: { n: 'Mudpup', art: 'quad', c: '#b57b4a', k: { b: '#ecd2a0', flop: 1 }, l: 2, hp: 50, atk: 10, spd: 12, agi: 8, e: 'plain', ab: 'bite', cost: 120 },
  toad: { n: 'Bog Toad', art: 'toad', c: '#7d9c46', l: 4, hp: 74, atk: 12, spd: 9, agi: 6, e: 'moss', ab: 'venom', cost: 320 },
  fox: { n: 'Kindle Fox', art: 'quad', c: '#e2763a', k: { b: '#fff0d0', bush: 1 }, l: 6, hp: 72, atk: 17, spd: 15, agi: 14, e: 'ember', ab: 'burn', cost: 560 },
  boar: { n: 'Tusk Boar', art: 'quad', c: '#7d5a4c', k: { b: '#d9a58a', pig: 1, mane: '#45303a', big: 1 }, l: 8, hp: 128, atk: 17, spd: 9, agi: 6, e: 'plain', ab: 'guard', cost: 780 },
  hawk: { n: 'Gale Hawk', art: 'bird', c: '#8a6a52', k: { b: '#f0dcb4' }, l: 10, hp: 98, atk: 23, spd: 19, agi: 22, e: 'tide', ab: 'swift', cost: 1000 },
  spider: { n: 'Cave Weaver', art: 'spider', c: '#5a4670', k: { b: '#e0564e' }, l: 13, hp: 125, atk: 26, spd: 15, agi: 17, e: 'moss', ab: 'venom', cost: 1350 },
  wolf: { n: 'Dire Wolf', art: 'quad', c: '#6e7890', k: { b: '#ccd4de', bush: 1, big: 1 }, l: 16, hp: 158, atk: 34, spd: 18, agi: 20, e: 'plain', ab: 'rend', cost: 1750 },
  dragon: { n: 'Green Dragon', art: 'dragon', c: '#5fa04a', k: { b: '#ecdc94', w: '#d9803f' }, l: 19, hp: 215, atk: 38, spd: 14, agi: 16, e: 'moss', ab: 'breath', cost: 2400 },
  golem: { n: 'Cairn Golem', art: 'golem', c: '#93899a', k: { b: '#7fe3ec' }, l: 22, hp: 330, atk: 36, spd: 9, agi: 6, e: 'plain', ab: 'guard', cost: 2900 },
  phoenix: { n: 'Phoenix', art: 'bird', c: '#e0492f', k: { b: '#ffc24d', fire: 1 }, l: 25, hp: 210, atk: 50, spd: 20, agi: 26, e: 'ember', ab: 'rise', cost: 3500 },
  hydra: { n: 'Hydra', art: 'hydra', c: '#3f8f95', k: { b: '#e8d79a', w: '#c8475f' }, l: 29, hp: 340, atk: 56, spd: 14, agi: 16, e: 'tide', ab: 'heads', cost: 4600 },
  red: { n: 'Ruin Dragon', art: 'dragon', c: '#b83a42', k: { b: '#f2c98a', w: '#5a2a4a' }, l: 33, hp: 350, atk: 66, spd: 16, agi: 20, e: 'ember', ab: 'breath', cost: 6000 },
  moon: { n: 'Pale Dragon', art: 'dragon', c: '#b9c4e6', k: { b: '#fff3d6', w: '#6b5aa8' }, l: 38, hp: 400, atk: 76, spd: 20, agi: 28, e: 'tide', ab: 'breath', cost: 8000 }
};
const LEAGUES = [[0, 'Dust league'], [1100, 'Bronze league'], [1300, 'Iron league'], [1600, 'Silver league'], [2000, 'Gold league'], [2500, 'Champion league']];
const NAMES = 'Tamsin Orrick Nettle Bram Quill Sorrel Hob Maren Fennick Isolde Grub Wren Tolly Vashti Corvin Dill Ysolt Rusk Pepper Alder Mirelle Knuckle Saga Thrum Bexley Osric Lark Moth Gideon Pru Hester Rowan Sable Tig Ember Clove Jasper Nim Otto Vale'.split(' ');
const TITLES = ['the Loud', 'Half-Boot', 'of Mirefall', 'Two-Spoons', 'the Patient', 'Ashfoot', 'the Unpaid', 'Crowfriend', 'of the Steps', 'Gravelgut', 'the Third', 'Nightpan'];
const CLANS = [
  { n: 'Copper Fangs', e: 'fang', c: '#c8452f', b: 'barracks', d: 'Hard fighters. Starts with a level 1 Barracks.' },
  { n: 'Lantern Watch', e: 'sun', c: '#d08a2e', b: 'treasury', d: 'Careful traders. Starts with a level 1 Treasury.' },
  { n: 'Briar Kin', e: 'thorn', c: '#4f8a4a', b: 'kennels', d: 'Beast keepers. Starts with level 1 Kennels.' }
];
const FOES = [null, { n: 'Rust Crown', e: 'tower', c: '#75573c', alt: '#75573c' }, { n: 'Hollow Choir', e: 'moon', c: '#5f4b8b', alt: '#56606e' }, { n: 'Salt Wardens', e: 'eye', c: '#2f7f94', alt: '#3a4f9a' }];
const BUILD = {
  barracks: { n: 'Barracks', d: l => `Clanmates +${l * 6}% health and attack` },
  kennels: { n: 'Kennels', d: l => `Your pets +${l * 4}% health and attack` },
  treasury: { n: 'Treasury', d: l => `+${l * 6}% gold from wins` },
  walls: { n: 'Walls', d: l => `${45 + l * 6}% chance to hold a raided land` }
};
const LANDS = ['Miller Ford', 'Red Orchard', 'Old Quarry', 'Tin Bridge', 'Home Keep', 'Owlwood', 'Glass Fen', 'Sunken Row', 'Kiln Hill', 'Saltgate', 'Gallows Oak', 'Crown Rock'];
// Dollar packs. Payments are not connected: STORE_TEST grants them free, clearly labelled.
const STORE_TEST = true;
const PACK = {
  g1: { n: 'Pouch of gold', k: 'gold', v: 2000, usd: 0.99, z: 1 }, g2: { n: 'Chest of gold', k: 'gold', v: 12000, usd: 3.99, z: 2 }, g3: { n: 'Vault of gold', k: 'gold', v: 40000, usd: 9.99, z: 3 },
  j1: { n: 'Handful of gems', k: 'gems', v: 40, usd: 1.99, z: 1 }, j2: { n: 'Casket of gems', k: 'gems', v: 130, usd: 4.99, z: 2 }, j3: { n: 'Dragon hoard', k: 'gems', v: 400, usd: 12.99, z: 3 }
};
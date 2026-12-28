# Fang and Banner

A pixel art arena fighting game that runs in the browser. Create heroes, collect pets such as a green dragon and a hydra, forge gear, and lead a clan in five-on-five wars.

## Play

Open `index.html` in a browser. There is nothing to install or build.

## What is in it

- A hero menu with up to six heroes, including a level 1 starter and a fully unlocked test hero
- Eight fighters, ten costume skins, fourteen pets, twelve weapons and seven suits of armour
- Arena fights, the Depths, clan wars, and friend duels using fighter codes
- Art, animation and sound made in code, with no image or audio files

## Files

| File | Contents |
| --- | --- |
| `data.js` | Fighters, weapons, armour, pets and prices |
| `engine.js` | Fight rules and rivals |
| `art.js`, `fighters.js` | Pixel art |
| `fx.js`, `stage.js` | Effects, animation and sound |
| `loader.js` | Loading screen |
| `ui.js` | Menus, progress and saving |

## Good to know

- Progress is saved in the browser you play in.
- The store is in test mode. Payments are not connected, nothing is charged, and dollar items are given free. To turn that off, set `STORE_TEST` to `false` in `data.js`.
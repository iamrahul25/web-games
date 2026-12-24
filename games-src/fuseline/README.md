# Fuseline

A round-based tactical shooter against bots, on PC and phones. TypeScript and three.js; the site serves the bundle in `public/fuseline/`.

```
npm run build:fuseline   # after every change here: writes public/fuseline/game.js, game.css and fonts/
npm run check:fuseline   # types, tests, and that the bundle is up to date
```

Then open `/fuseline/index.html` on the dev server. For testing, add `?demo` (a bot plays for you), `?auto=tdm` (starts at once; also `defuse`, `gungame`,
`survival`, `range`), `level=hard`, `side=T`, `seed=5`, `q=low` or `touch`. `window.fuseline` is the app.

- `src/sim/`: the match without any drawing. Same seed, same match.
- `src/render/`, `src/ui/`, `src/audio/`, `src/input/`: what you see, hear and press.
- `src/save.ts`: the save and how it follows the player's account.
- `public/fuseline/assets/`: textures, baked light, the soldier, and small pictures of weapons and suits. The soldier is made by
  `tools/soldier.mjs` (its first lines say how); the rest was made by tools in the original project (light has to be baked again when the map changes).

## Credits

- Surface textures: Poly Haven, CC0
- Soldier: body and movements by Quaternius ("Universal Base Characters" and "Universal Animation Library"), CC0. The suit, helmet, boots,
  belt and colours are made by `tools/soldier.mjs`
- Fonts: Barlow, SIL Open Font License
- Weapons, map, effects and all sounds are made in code for this game

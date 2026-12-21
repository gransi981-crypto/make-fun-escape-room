# Module 7: The Orbital Greenhouse

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/gransi981-crypto/make-fun-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/gransi981-crypto/make-fun-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original escape-room game built for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

Life-support has sealed the greenhouse dome of an orbital station. Earth is
right there past the glass — but the only way out is the airlock, and it sits
behind **three chained locks**, all in one wide frame:

1. **Lock 1 · Vine shutter** — find the crank handle in the tool locker, fit
   it to the shutter's square socket and wind the vines away. Behind it, a
   painted star chart reads out a three-number drift.
2. **Lock 2 · Cryo-locker** — turn the dial safe to the chart's drift
   (turn, SET, turn, SET, turn, SET). Inside: a power fuse and the
   botanist's keycard.
3. **Lock 3 · Airlock** — seat the fuse, swipe the keycard, then type the
   keypad code: the plants' bloom-days, tallest to shortest. The clue has
   been growing in plain sight on the plant labels the whole time.

## Play

Open `game/index.html` in a desktop browser — static files, no build step,
no network. Click objects to examine and use them; select an inventory item,
then click where it belongs. Arrow keys + Enter, keypad digits, `H` for a
hint (once you've been stuck a while) and `Esc` to step back all work.
Every sound is synthesized with WebAudio; all art is drawn in code.

## Layout

- `game/index.html` — page shell: HUD, canvas stage, inventory dock
- `game/src/art.js` — the room, painted on one canvas
- `game/src/state.js` — puzzle state and the three-lock chain
- `game/src/ui.js` — inventory, lock pips, dial/keypad/win overlays
- `game/src/audio.js` — synthesized sound effects and station hum
- `game/src/main.js` — input wiring and the room's verbs
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (1280×480)

Hand in locally with `MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22+).

MIT licensed — see `LICENSE`.

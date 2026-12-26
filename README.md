# Space Racer

[![Space Racer](public/og-image.jpg)](https://spaceracer.totgu.com)

**Play it free at [spaceracer.totgu.com](https://spaceracer.totgu.com).**

Slide your ship through the glowing lane, dodge oncoming racers, and see how many you can pass.
Every 25 ships the scenery changes. After all seven levels, the lap counter goes up and the scenery starts again.

Built with TypeScript, [PixiJS 8](https://pixijs.com) and Vite.

## Controls

- **Mouse:** the ship follows the pointer. Click the buttons.
- **Touch:** drag a finger to steer; tap the buttons. The game is 16:9, so landscape works best.
- **Keyboard:** Enter or Space presses Start Run and Play Again.

To start a race, move the ship into the starting area at the bottom of the track and hold it there through the 3-2-1 countdown.
If you crash into a ship or a track wall, the run ends. Moving the ship above the glowing area pauses the race.

## Run it yourself

Requires Node.js 22.12 or newer.

```
npm install
npm run dev
```

Then open http://localhost:8138. The page reloads when you save a file.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 8138 with hot reload |
| `npm run build` | Type-checks, then builds the deployable game into `dist/` |
| `npm run preview` | Serves the `dist/` build on port 8139 |
| `npm run typecheck` | Type-checks only |

The build is static and uses relative paths, so the contents of `dist/` run from any static host or subfolder.
The leaderboard only switches on at totgu.com.

## Project layout

```
index.html              Page shell (Vite entry)
src/
  main.ts               Renderer, letterboxed 1920x1080 stage, loading bar, input, fixed 60 Hz loop
  game.ts               The game: title / race / run-complete screens, traffic, collisions, scoring, scenery
  config.ts             Layout and tuning constants (lanes, speeds, hit boxes, player ship size)
  assets.ts             Asset list and loader
  audio.ts              Race music, ship-pass sound, countdown beeps (Web Audio)
  ui.ts                 Text styles and small PixiJS helpers
public/                 Copied to the build as is: images (WebP), audio (MP3), icons, leaderboard overlay
branding/               App icon, shelf card, full-size player ship cutout
tools/cutout-ship.py    Cuts the player ship out of the app icon (Pillow, numpy, scipy); writes a PNG to convert to WebP
website/                The welcome page and leaderboard API behind spaceracer.totgu.com
```

On the dev server only, `window.__spaceRacer` exposes the running game for debugging.

## Background

Space Racer began as a tabletop game for the [Board](https://board.fun) console. This version was rewritten for the browser, with the original's gameplay and tuning, a new player ship, and mouse, touch and keyboard controls.

## License

The source code is under the [MIT License](LICENSE). The art, music and Space Racer name are not; see [ASSETS-LICENSE.md](ASSETS-LICENSE.md).

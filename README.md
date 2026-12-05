# Space Racer: web version

Slide your ship through the glowing lane, dodge oncoming racers, and see how many you can pass.
Every 25 ships the scenery changes. After all seven levels, the lap counter goes up and the scenery starts again.

This is a TypeScript + PixiJS 8 rewrite of Space Racer, which was originally a Board tabletop app.
The original web build had no source code, only a minified bundle. The game logic was rebuilt from the Unity port's C# scripts (`reference/unity-port/`), which are a line-for-line port of that build.
Gameplay, tuning, artwork and audio match the original. The one exception is the new player ship.

## Quick start

Requires Node.js 20 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

Then open http://localhost:8138. The page reloads when you save a file.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 8138 with hot reload |
| `npm run build` | Type-checks, then builds the deployable site into `dist/` |
| `npm run preview` | Serves the `dist/` build on port 8139 to check it before deploying |
| `npm run typecheck` | Type-checks only |

## Deploy

Run `npm run build` and upload what's inside `dist/` to any static host, such as GitHub Pages, Netlify, Cloudflare Pages or itch.io (zip it as an HTML5 game).
The build uses relative paths, so it works from a subfolder too. The whole site is about 4 MB.

## Controls

- **Mouse:** the ship follows the pointer. Click the buttons.
- **Touch:** drag a finger to steer; tap the buttons. The game is 16:9, so landscape works best.
- **Keyboard:** Enter or Space presses Start Run and Play Again.

To start a race, move the ship into the starting area at the bottom of the track and hold it there through the 3-2-1 countdown.
If you crash into a ship or a track wall, the run ends. Moving the ship above the glowing area pauses the race.

## Project layout

```
index.html              Page shell (Vite entry)
src/
  main.ts               Renderer, letterboxed 1920x1080 stage, loading bar, pointer/keyboard input, fixed 60 Hz loop
  game.ts               The game: title / race / run-complete screens, traffic, collisions, scoring, scenery
  config.ts             Layout and tuning constants (lanes, speeds, hit boxes, player ship size)
  assets.ts             Asset list and loader (levels, enemy ships, UI art, audio URLs)
  audio.ts              Race music, ship-pass sound, countdown beeps (Web Audio)
  ui.ts                 Text styles and small PixiJS helpers (text, sprites, buttons)
public/                 Copied to the build as is
  assets/Backgrounds/   7 level backgrounds (WebP)
  assets/Ships/         4 enemy ships (WebP)
  assets/Player/        The player ship (WebP)
  assets/UI/            Track, scoreboards, title border, logo, starting zone (WebP)
  assets/Audio/         Race loop and ship-pass sound (MP3)
  favicon, icons, og-image.jpg, manifest.webmanifest
tools/cutout-ship.py    Recreates the player ship cutout from the app icon
branding/               App icon, shelf card, full-size player ship cutout, MP3 soundtrack (title, gameplay, results)
reference/unity-port/   C# scripts and README from the Unity port: the spec this rewrite follows
legacy-web/             The original compiled web build, runnable, for side-by-side comparison
board-build/            The original Board package, unchanged (Board SDK files, piece model, source PNG/WAV assets)
```

`.claude/launch.json` defines three local servers: `space-racer-dev` (8138), `space-racer-preview` (8139) and `space-racer-legacy` (8137, the original bundle).

## What changed from the original

- **New player ship.** The pink ship from the app icon, with its dark background removed, replaces the original's simple vector ship. `tools/cutout-ship.py` makes it from `branding/Space-Racer-Icon-1024x1024.png`, which needs Pillow, numpy and scipy. Its size and engine-flame position are set in `src/config.ts` (`PLAYER_SHIP_HEIGHT`, `PLAYER_TRAIL_*`). Collision is unchanged.
- **Engine flames match each enemy ship.** Each ship's flames sit at its own nozzles, using the measurements from the Unity port.
- **Smaller downloads.** Images are WebP and audio is MP3, cutting the site from about 25 MB to about 4 MB. The originals are in `board-build/assets/`.
- **Clipped to the stage.** Ships no longer show in the letterbox bars.
- **Web-only.** The Board SDK code (piece tracking, console pause menu, console profiles) and the BoardFlight feedback/analytics layer are gone.
  - The start prompt now says "Move" instead of "Place".
  - The "Playing As" profile picker is gone, so the end screen's "Change Player" button is now "Main Menu".
- **Keyboard shortcut.** Enter or Space starts a run.
- **Dev hook.** On the dev server only, `window.__spaceRacer` exposes the running game for debugging and scripted playtests. The production build doesn't include it.

## Ideas for next steps

- Keyboard steering (arrow keys / A-D between lanes)
- A portrait layout for phones
- A high-score table, using `localStorage`
- Title and results music from `branding/Space-Racer-Soundtrack-MP3.zip`

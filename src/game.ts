import { Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import type { GameAudio } from "./audio";
import type { GameAssets, Level } from "./assets";
import {
  BACKGROUND_FADE,
  COLORS,
  CRASH_TIME,
  HIT_ABOVE,
  HIT_BELOW,
  HIT_HALF_WIDTH,
  LANES,
  PLAYER_SHIP_HEIGHT,
  PLAYER_TRAIL_HALF,
  PLAYER_TRAIL_START,
  POINTS_PER_SCENERY,
  RACER_POOL,
  SHIP_HALF_WIDTH,
  SHIP_SIZE,
  SPAWN_SPACING,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  STEER_LEFT,
  STEER_RIGHT,
  STEER_TOP,
  speed,
} from "./config";
import { button, centeredSprite, image, inside, node, shape, STYLES, text } from "./ui";

type ScreenId = "title" | "play" | "end";
type Phase = "waiting" | "countdown" | "go" | "racing";

export interface Point {
  x: number;
  y: number;
}

interface Racer {
  node: Container;
  trail: Trail;
  art: Sprite;
  active: boolean;
  scored: boolean;
  x: number;
  y: number;
}

interface Scroller {
  node: Container;
  baseY: number;
}

/** A two-frame engine flame. */
interface Trail {
  node: Container;
  frames: [Graphics, Graphics];
}

/**
 * Where each enemy ship's two flames go: [start below the ship centre, distance either side],
 * at the 210 px ship size. Measured from the artwork in the Unity port.
 */
const TRAIL_PLACEMENT: Record<string, [number, number]> = {
  "Pink-Dart": [65, 19],
  "Orange-Fork": [83, 11],
  "Purple-Manta": [58, 54],
  "Yellow-Pod": [82, 32.5],
};
const DEFAULT_TRAIL: [number, number] = [65, 19];

const START_BUTTON = { x: 760, y: 675, w: 400, h: 96 };
const RETRY_BUTTON = { x: 760, y: 650, w: 400, h: 96 };
const MENU_BUTTON = { x: 760, y: 765, w: 400, h: 65 };

/**
 * The Space Racer game: title, race and run-complete screens on a 1920x1080 stage.
 * A port of the original web build (v0.0.13) by way of the Unity port's SpaceRacerGame.cs.
 */
export class SpaceRacerGame {
  // ---- State ----
  private screen: ScreenId = "title";
  private phase: Phase = "waiting";
  private score = 0;
  private spawnTimer = 0;
  private lastLane = -1;
  private readonly laneIdle = [0, 0, 0];
  private scenery = 0;
  private lap = 1;

  private ship: Point | null = null;
  private offTrack = false;
  private countdownTime = 0;
  private countdownShown = 0;
  private goTimer = 0;

  private crash = 0;
  private scroll = 0;
  private shipArtIndex = 0;
  private trailTime = 0;

  private bgCurrent: Sprite;
  private bgNext: Sprite;
  private fadeTime = 0;
  private fading = false;

  private readonly levels: Level[];
  private readonly enemyArt: GameAssets["enemies"];

  // ---- Scene graph ----
  private readonly world: Container;
  private readonly raceScreen: Container;
  private readonly laneMarkers: Scroller[] = [];
  private readonly edgeLights: Scroller[] = [];
  private readonly racers: Racer[] = [];
  private readonly startingZone: Container;
  private readonly startPrompt: Container;
  private readonly countdown: Container;
  private readonly countdownText: Text;
  private readonly playerTrail: Trail;
  private readonly playerShip: Sprite;
  private readonly scoreText: Text;
  private readonly levelText: Text;
  private readonly lapText: Text;
  private readonly pausePanel: Container;
  private readonly titleScreen: Container;
  private readonly endScreen: Container;
  private readonly endScore: Text;

  constructor(
    stage: Container,
    assets: GameAssets,
    private readonly audio: GameAudio,
    version: string,
  ) {
    this.levels = assets.levels;
    this.enemyArt = assets.enemies;
    const ui = assets.ui;

    // ===== World (backdrop + race), shaken on crash =====
    this.world = node(stage, 0, 0, "world");
    const backdrop = node(this.world, 0, 0, "backdrop");
    shape(backdrop).rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(COLORS.backdrop);

    const openingBg = node(backdrop, 0, 0, "background");
    this.bgCurrent = new Sprite(Texture.EMPTY);
    this.bgNext = new Sprite(Texture.EMPTY);
    this.bgNext.visible = false;
    openingBg.addChild(this.bgCurrent, this.bgNext);
    this.loadBackground(false);

    const highway = node(backdrop, 0, 0, "highway");
    const glow = shape(highway);
    for (let a = 0; a < 24; a++) {
      const e = a * 4;
      const k = 1 - a / 24;
      for (const d of [486 - e - 4, 1434 + e]) {
        glow.rect(d, 0, 4, STAGE_HEIGHT).fill({ color: 67344, alpha: 0.12 * k });
        glow.rect(d, 0, 4, STAGE_HEIGHT).fill({ color: 4118254, alpha: 0.105 * k * k });
      }
    }
    image(highway, ui.track, 486, 0, 948, STAGE_HEIGHT);

    const markers = node(highway, 0, 0, "laneMarkers");
    for (const a of [820, 1100]) {
      for (let e = -160; e < 1200; e += 160) {
        const m = shape(markers, a, e);
        m.roundRect(-5, -24, 10, 48, 4).fill({ color: 6282733, alpha: 0.13 });
        m.roundRect(-2, -20, 4, 40, 2).fill({ color: 12843775, alpha: 0.52 });
        this.laneMarkers.push({ node: m, baseY: e });
      }
    }
    const lights = node(highway, 0, 0, "edgeLights");
    for (const a of [528, 1392]) {
      for (let e = -160; e < 1200; e += 160) {
        const m = shape(lights, a, e);
        m.roundRect(-4, -12, 8, 24, 3).fill({ color: 9106431, alpha: 0.55 });
        this.edgeLights.push({ node: m, baseY: e });
      }
    }

    // ===== Race screen =====
    this.raceScreen = node(this.world, 0, 0, "raceScreen");
    const traffic = node(this.raceScreen, 0, 0, "traffic");
    for (let i = 0; i < RACER_POOL; i++) {
      const n = node(traffic);
      const trail = buildTrail(n, DEFAULT_TRAIL[0], DEFAULT_TRAIL[1]);
      const art = centeredSprite(n, this.enemyArt[0].texture, SHIP_SIZE);
      n.visible = false;
      this.racers.push({ node: n, trail, art, active: false, scored: false, x: 0, y: 0 });
    }

    shape(this.raceScreen)
      .rect(STEER_LEFT, STEER_TOP, STEER_RIGHT - STEER_LEFT, STAGE_HEIGHT - STEER_TOP)
      .fill({ color: COLORS.steerArea, alpha: 0.09 })
      .rect(STEER_LEFT, STEER_TOP, STEER_RIGHT - STEER_LEFT, 3)
      .fill({ color: COLORS.steerArea, alpha: 0.35 });

    this.startingZone = node(this.raceScreen, 0, 0, "startingZone");
    image(this.startingZone, ui.startingZone, STEER_LEFT, 750, STEER_RIGHT - STEER_LEFT, 330);

    this.startPrompt = node(this.raceScreen, 0, 0, "startPrompt");
    text(this.startPrompt, "Move Your Ship into the Starting Area\nto Start Your Race!", STYLES.startPrompt, 960, 500, true);

    this.countdown = node(this.raceScreen, 0, 0, "countdown");
    shape(this.countdown)
      .roundRect(835, 420, 250, 160, 25)
      .fill({ color: COLORS.panel, alpha: 0.94 })
      .stroke({ color: COLORS.panelStroke, width: 3 });
    this.countdownText = text(this.countdown, "3", STYLES.big, 960, 500, true);

    this.playerTrail = buildTrail(this.raceScreen, PLAYER_TRAIL_START, PLAYER_TRAIL_HALF);
    this.playerShip = new Sprite(assets.player);
    this.playerShip.anchor.set(0.5);
    this.playerShip.scale.set(PLAYER_SHIP_HEIGHT / assets.player.height);
    this.raceScreen.addChild(this.playerShip);

    const scorePanel = node(this.raceScreen, 32, 48, "scorePanel");
    image(scorePanel, ui.scoreboard, 0, 0, 405, 223);
    text(scorePanel, "SHIPS PASSED", STYLES.label, 202.5, 44, true);
    this.scoreText = text(scorePanel, "0", STYLES.score, 202.5, 105, true);
    this.levelText = text(scorePanel, this.levels[0]?.name ?? "SPACE", STYLES.label, 202.5, 183, true);

    const lapPanel = node(this.raceScreen, 1450, 48, "lapPanel");
    image(lapPanel, ui.scoreboard, 0, 0, 220, 121);
    shape(lapPanel).roundRect(10, 13, 200, 95, 14).fill(1120034);
    text(lapPanel, "LAP", STYLES.label, 110, 24, true);
    this.lapText = text(lapPanel, "1", STYLES.lap, 110, 72, true);

    this.pausePanel = node(this.raceScreen, 0, 0, "pausePanel");
    shape(this.pausePanel)
      .roundRect(610, 420, 700, 210, 28)
      .fill({ color: COLORS.panel, alpha: 0.94 })
      .stroke({ color: COLORS.panelStroke, width: 3 });
    text(this.pausePanel, "PAUSED", STYLES.heading, 960, 480, true);
    text(this.pausePanel, "MOVE SHIP BACK TO THE GLOWING AREA", STYLES.body, 960, 555, true);
    this.pausePanel.visible = false;

    // ===== Title screen =====
    this.titleScreen = node(stage, 0, 0, "titleScreen");
    shape(this.titleScreen)
      .roundRect(450, 175, 1020, 720, 42)
      .fill({ color: COLORS.panel, alpha: 0.94 })
      .stroke({ color: COLORS.titleStroke, width: 3 });
    image(this.titleScreen, ui.titleBorder, 450, 175, 1020, 720);

    const logo = new Sprite(ui.logo);
    logo.anchor.set(0.5);
    logo.scale.set(Math.min(820 / ui.logo.width, 290 / ui.logo.height));
    logo.position.set(960, 355);
    this.titleScreen.addChild(logo);

    text(this.titleScreen, "Slide within the glowing area.\nDodge ships to score points.", STYLES.instructions, 960, 565, true);
    button(this.titleScreen, {
      ...START_BUTTON,
      radius: 30,
      fill: COLORS.buttonFill,
      stroke: COLORS.buttonStroke,
      strokeWidth: 5,
      label: "START RUN",
      style: STYLES.button,
    });
    text(this.titleScreen, `v${version}`, STYLES.small, 48, 1020);

    // ===== End screen =====
    this.endScreen = node(stage, 0, 0, "endScreen");
    shape(this.endScreen).rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill({ color: 0, alpha: 0.35 });
    shape(this.endScreen)
      .roundRect(550, 230, 820, 620, 38)
      .fill({ color: COLORS.panel, alpha: 0.96 })
      .stroke({ color: COLORS.titleStroke, width: 3 });
    image(this.endScreen, ui.gameOver, 550, 230, 820, 620);
    text(this.endScreen, "RUN COMPLETE", STYLES.heading, 960, 330, true);
    text(this.endScreen, "SHIPS PASSED", STYLES.instructions, 960, 430, true);
    this.endScore = text(this.endScreen, "0", STYLES.big, 960, 520, true);
    button(this.endScreen, {
      ...RETRY_BUTTON,
      radius: 30,
      fill: COLORS.buttonFill,
      stroke: COLORS.buttonStroke,
      strokeWidth: 5,
      label: "PLAY AGAIN",
      style: STYLES.button,
    });
    button(this.endScreen, {
      ...MENU_BUTTON,
      radius: 22,
      fill: COLORS.secondaryFill,
      stroke: COLORS.panelStroke,
      strokeWidth: 3,
      label: "MAIN MENU",
      style: STYLES.label,
    });

    this.setScreen("title");
  }

  // ================= Public API =================

  /** Advances the simulation by one fixed step (seconds). */
  step(dt: number): void {
    if (this.screen !== "play") return;

    if (this.phase === "waiting" || this.phase === "countdown") {
      const s = this.ship;
      const inZone =
        s !== null &&
        s.x >= STEER_LEFT + SHIP_HALF_WIDTH &&
        s.x <= STEER_RIGHT - SHIP_HALF_WIDTH &&
        s.y >= STEER_TOP &&
        s.y <= STAGE_HEIGHT;
      if (!inZone) {
        if (this.phase === "countdown") {
          this.phase = "waiting";
          this.startPrompt.visible = true;
          this.countdown.visible = false;
        }
        return;
      }
      if (this.phase === "waiting") {
        this.phase = "countdown";
        this.countdownTime = 0;
        this.countdownShown = 0;
        this.startPrompt.visible = false;
        this.countdown.visible = true;
        this.countdownText.text = "3";
        this.audio.playBeep(false);
        return;
      }
      this.countdownTime += dt;
      const z = Math.min(3, Math.floor(this.countdownTime));
      if (z > this.countdownShown) {
        this.countdownShown = z;
        this.countdownText.text = z === 3 ? "GO!" : String(3 - z);
        this.audio.playBeep(z === 3);
        if (z === 3) {
          this.phase = "go";
          this.goTimer = 0.7;
          this.startingZone.visible = false;
          this.audio.setMusic(true);
        }
      }
      if (this.phase === "countdown") return;
    }

    if (this.phase === "go") {
      this.goTimer -= dt;
      if (this.goTimer <= 0) {
        this.phase = "racing";
        this.countdown.visible = false;
      }
    }

    if (this.offTrack) return;

    if (this.crash > 0) {
      this.crash = Math.max(0, this.crash - dt);
      const d = CRASH_TIME - this.crash;
      const k = this.crash / CRASH_TIME;
      this.world.position.set(Math.sin(d * 75) * 14 * k, Math.sin(d * 93) * 9 * k);
      if (this.crash === 0) {
        this.world.position.set(0, 0);
        this.endRun();
      }
      return;
    }

    const ship = this.ship;
    if (!ship) return;

    this.trailTime += dt;
    const frame = Math.floor(this.trailTime * 8) % 2;
    setTrailFrame(this.playerTrail, frame);
    for (const r of this.racers) setTrailFrame(r.trail, frame);

    if (this.fading) {
      this.fadeTime = Math.min(BACKGROUND_FADE, this.fadeTime + dt);
      this.bgNext.alpha = this.fadeTime / BACKGROUND_FADE;
      if (this.fadeTime >= BACKGROUND_FADE) {
        this.bgCurrent.visible = false;
        [this.bgCurrent, this.bgNext] = [this.bgNext, this.bgCurrent];
        this.fading = false;
      }
    }

    if (ship.x - SHIP_HALF_WIDTH <= STEER_LEFT || ship.x + SHIP_HALF_WIDTH >= STEER_RIGHT) {
      this.startCrash();
      return;
    }

    const v = speed(this.score);
    this.scroll = (this.scroll + v * dt * 0.55) % 160;
    for (const s of this.laneMarkers) s.node.y = s.baseY + this.scroll;
    for (const s of this.edgeLights) s.node.y = s.baseY + this.scroll;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) this.spawn(v);

    for (const r of this.racers) {
      if (!r.active) continue;
      r.y += v * dt;
      r.node.position.set(r.x, r.y);

      if (Math.abs(r.x - ship.x) <= HIT_HALF_WIDTH && ship.y > r.y - HIT_ABOVE && ship.y < r.y + HIT_BELOW) {
        this.startCrash();
        return;
      }

      if (!r.scored && r.y > ship.y + HIT_ABOVE) {
        r.scored = true;
        this.score++;
        this.audio.playPass();
        this.scoreText.text = String(this.score);
        if (this.score % POINTS_PER_SCENERY === 0) this.nextScenery();
      }

      if (r.y > STAGE_HEIGHT + SHIP_SIZE / 2) {
        r.active = false;
        r.node.visible = false;
      }
    }
  }

  /** Called every frame with the pointer position on the stage. */
  render(ship: Point): void {
    this.ship = ship;
    const racing = this.screen === "play" && (this.phase === "go" || this.phase === "racing");
    this.offTrack = racing && (ship.y < STEER_TOP || ship.y > STAGE_HEIGHT);

    const paused = racing && this.offTrack && this.crash === 0;
    this.pausePanel.visible = paused;
    this.audio.setMusicPaused(paused);

    this.playerShip.position.set(ship.x, ship.y);
    this.playerTrail.node.position.set(ship.x, ship.y);
  }

  /** A click or tap at stage coordinates. */
  press(x: number, y: number): void {
    if (this.screen === "title") {
      if (inside(START_BUTTON, x, y)) this.startRun();
    } else if (this.screen === "end") {
      if (inside(RETRY_BUTTON, x, y)) this.startRun();
      else if (inside(MENU_BUTTON, x, y)) this.setScreen("title");
    }
  }

  /** Keyboard shortcut: Enter or Space presses the main button on menu screens. */
  confirm(): void {
    if (this.screen === "title" || this.screen === "end") this.startRun();
  }

  // ================= Internals =================

  private spawn(v: number): void {
    const free = this.racers.find((r) => !r.active);
    const spaced = this.racers.every((r) => !r.active || r.y >= -SHIP_SIZE / 2 + SPAWN_SPACING);
    if (free && spaced) {
      let lane = this.laneIdle.findIndex((n) => n >= 3);
      if (lane < 0) {
        lane = Math.floor(Math.random() * 3);
        if (lane === this.lastLane) lane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      for (let i = 0; i < this.laneIdle.length; i++) this.laneIdle[i] = i === lane ? 0 : this.laneIdle[i] + 1;
      this.lastLane = lane;

      const art = this.enemyArt[this.shipArtIndex++ % this.enemyArt.length];
      free.art.texture = art.texture;
      free.art.scale.set(SHIP_SIZE / Math.max(art.texture.width, art.texture.height));
      const [start, half] = TRAIL_PLACEMENT[art.name] ?? DEFAULT_TRAIL;
      drawTrail(free.trail, start, half);

      free.x = LANES[lane];
      free.y = -SHIP_SIZE / 2;
      free.scored = false;
      free.active = true;
      free.node.position.set(free.x, free.y);
      free.node.visible = true;
    }
    this.spawnTimer = free && spaced ? Math.max(0.45, SPAWN_SPACING / v) : 0.05;
  }

  private nextScenery(): void {
    const count = Math.max(1, this.levels.length);
    this.scenery = (this.scenery + 1) % count;
    if (this.scenery === 0) {
      this.lap++;
      this.updateLap();
    }
    this.loadBackground(true);
    this.levelText.text = this.levels[this.scenery]?.name ?? "SPACE";
  }

  private setScreen(screen: ScreenId): void {
    this.screen = screen;
    this.titleScreen.visible = screen === "title";
    this.raceScreen.visible = screen === "play";
    this.endScreen.visible = screen === "end";
    this.audio.setMusic(screen === "play" && (this.phase === "go" || this.phase === "racing"));
  }

  private startRun(): void {
    // The website's leaderboard overlay (public/leaderboard.js) listens for these two events.
    window.dispatchEvent(new CustomEvent("spaceracer:runstart"));
    this.phase = "waiting";
    this.countdownTime = 0;
    this.countdownShown = 0;
    this.goTimer = 0;
    this.startingZone.visible = true;
    this.startPrompt.visible = true;
    this.countdown.visible = false;
    this.crash = 0;
    this.world.position.set(0, 0);
    this.score = 0;
    this.lap = 1;
    this.updateLap();
    this.spawnTimer = 1.2;
    this.lastLane = -1;
    this.laneIdle.fill(0);
    this.scenery = 0;
    this.loadBackground(false);
    this.scoreText.text = String(this.score);
    this.levelText.text = this.levels[0]?.name ?? "SPACE";
    for (const r of this.racers) {
      r.active = false;
      r.node.visible = false;
    }
    this.setScreen("play");
  }

  private endRun(): void {
    this.endScore.text = String(this.score);
    this.setScreen("end");
    window.dispatchEvent(new CustomEvent("spaceracer:runend", { detail: { score: this.score, lap: this.lap } }));
  }

  private startCrash(): void {
    this.crash = CRASH_TIME;
  }

  private updateLap(): void {
    this.lapText.text = String(this.lap);
    this.lapText.scale.set(1);
    const w = this.lapText.width;
    if (w > 150) this.lapText.scale.set(150 / w);
  }

  private loadBackground(crossfade: boolean): void {
    const level = this.levels[this.scenery];
    if (!level) return;
    this.fading = false;
    this.bgNext.visible = false;
    this.bgCurrent.alpha = 1;

    const target = crossfade && this.bgCurrent.visible ? this.bgNext : this.bgCurrent;
    const tex = level.texture;
    target.texture = tex;
    const s = Math.max(STAGE_WIDTH / tex.width, STAGE_HEIGHT / tex.height);
    target.scale.set(s);
    target.position.set((STAGE_WIDTH - tex.width * s) / 2, (STAGE_HEIGHT - tex.height * s) / 2);
    target.visible = true;
    if (target === this.bgNext) {
      this.bgNext.parent?.addChild(this.bgNext); // draw on top
      this.bgNext.alpha = 0;
      this.fadeTime = 0;
      this.fading = true;
    } else {
      this.bgCurrent.alpha = 1;
    }
  }
}

function buildTrail(parent: Container, start: number, half: number): Trail {
  const n = node(parent);
  const frames: [Graphics, Graphics] = [shape(n), shape(n)];
  frames[1].visible = false;
  const trail = { node: n, frames };
  drawTrail(trail, start, half);
  return trail;
}

/** Draws both flame frames: flames centred at +-half, starting `start` below the ship centre. */
function drawTrail(trail: Trail, start: number, half: number): void {
  trail.frames.forEach((g, e) => {
    g.clear();
    for (const r of [-half - 6, half - 6]) {
      g.rect(r, start, 12, 16).fill(16774833);
      g.rect(r - 3, start + 16, 18, 18).fill(5498623);
      g.rect(r, start + 34, 12, e === 1 ? 22 : 34).fill({ color: 4103679, alpha: 0.85 });
      g.rect(r + (e === 1 ? 6 : -3), start + (e === 1 ? 62 : 76), 6, 10).fill({ color: 10707199, alpha: 0.7 });
    }
  });
}

function setTrailFrame(trail: Trail, frame: number): void {
  trail.frames[0].visible = frame === 0;
  trail.frames[1].visible = frame === 1;
}

/**
 * Layout and tuning constants. All coordinates are pixels on the 1920x1080 stage, y pointing down.
 * The numbers come from the original web build (v0.0.13), by way of the Unity port.
 */

export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

/** Fixed simulation step, and how much lag the loop will catch up on. */
export const STEP_MS = 1000 / 60;
export const CLAMP_MS = 100;
export const MAX_STEPS = 6;

/** Lane centres for enemy traffic. */
export const LANES = [680, 960, 1240] as const;
/** Enemy ship size (longest side). */
export const SHIP_SIZE = 210;
/** Collision box around each enemy, relative to its centre. */
export const HIT_HALF_WIDTH = 145;
export const HIT_ABOVE = 100;
export const HIT_BELOW = 65;
/** Minimum vertical gap between spawned enemies. */
export const SPAWN_SPACING = 350;
/** The glowing steering area the player must stay inside. */
export const STEER_LEFT = 574;
export const STEER_RIGHT = 1346;
export const STEER_TOP = 780;
/** Half the player's width, for the steering-area walls. */
export const SHIP_HALF_WIDTH = 54;
/** Screen shake time after a crash, in seconds. */
export const CRASH_TIME = 0.32;
/** Background crossfade time, in seconds. */
export const BACKGROUND_FADE = 1.5;
/** Ships to pass before the scenery changes. */
export const POINTS_PER_SCENERY = 25;
/** Number of pooled enemy ships. */
export const RACER_POOL = 12;

/** Track speed in stage pixels per second; rises with every 10 ships passed. */
export function speed(score: number): number {
  return 250 + 550 * Math.log(1 + Math.floor(score / 10) * 0.22);
}

/** The player ship sprite: drawn this tall, centred on the pointer. */
export const PLAYER_SHIP_HEIGHT = 124;
/** Player engine flames: start this far below the ship centre, this far either side. */
export const PLAYER_TRAIL_START = 50;
export const PLAYER_TRAIL_HALF = 12;

/** Default pointer position before the mouse moves. */
export const START_POINTER = { x: 960, y: 850 };

export const MUSIC_VOLUME = 0.45;
export const PASS_VOLUME = 0.12;

/** Fills from the original, as 0xRRGGBB. */
export const COLORS = {
  stageClear: 0x101018,
  backdrop: 596785,
  panel: 464162,
  panelStroke: 5622236,
  titleStroke: 3562354,
  buttonFill: 13968287,
  buttonStroke: 16758043,
  secondaryFill: 2181213,
  steerArea: 5563903,
} as const;

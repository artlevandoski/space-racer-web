import { Assets, Texture } from "pixi.js";

const base = import.meta.env.BASE_URL;
const url = (path: string) => base + "assets/" + path.split("/").map(encodeURIComponent).join("/");

export interface Level {
  /** Upper-case name shown on the scoreboard, e.g. "ORBITAL ARENA". */
  name: string;
  number: number;
  texture: Texture;
}

/** Scenery, in the order a run visits it. */
const LEVEL_FILES = [
  "Orbital Arena - Level 1",
  "Orbital City - Level 2",
  "Cratered moon - Level 3",
  "Amber Orbit - Level 4",
  "Nebula Raceway - Level 5",
  "Turquoise Canyon - Level 6",
  "Crimson Rift - Level 7",
];

/** Enemy ships, spawned in this order, round robin. */
const ENEMY_FILES = ["Orange-Fork", "Pink-Dart", "Purple-Manta", "Yellow-Pod"];

const UI_FILES = {
  track: "Orbital-Raceway-Track",
  startingZone: "starting zone",
  scoreboard: "Space-Racer-Scoreboard",
  titleBorder: "Space-Racer-Title-Border",
  logo: "Chunky Space Racer Toy Logo",
  gameOver: "Game Over Scoreboard",
} as const;

export type UiTextures = Record<keyof typeof UI_FILES, Texture>;

export interface GameAssets {
  levels: Level[];
  enemies: { name: string; texture: Texture }[];
  ui: UiTextures;
  player: Texture;
}

export const AUDIO = {
  raceLoop: url("Audio/race-loop.mp3"),
  shipPass: url("Audio/ship-pass.mp3"),
};

/** Loads every texture the game draws. `onProgress` gets 0..1. */
export async function loadAssets(onProgress: (p: number) => void): Promise<GameAssets> {
  const levelUrls = LEVEL_FILES.map((f) => url(`Backgrounds/${f}.webp`));
  const enemyUrls = ENEMY_FILES.map((f) => url(`Ships/${f}.webp`));
  const uiKeys = Object.keys(UI_FILES) as (keyof typeof UI_FILES)[];
  const uiUrls = uiKeys.map((k) => url(`UI/${UI_FILES[k]}.webp`));
  const playerUrl = url("Player/player-ship.webp");

  const all = [...levelUrls, ...enemyUrls, ...uiUrls, playerUrl];
  const textures = (await Assets.load<Texture>(all, onProgress)) as Record<string, Texture>;

  const levels = LEVEL_FILES.map((file, i) => {
    const m = /^(.+) - Level (\d+)$/i.exec(file)!;
    return { name: m[1].toUpperCase(), number: Number(m[2]), texture: textures[levelUrls[i]] };
  }).sort((a, b) => a.number - b.number);

  const ui = Object.fromEntries(uiKeys.map((k, i) => [k, textures[uiUrls[i]]])) as UiTextures;

  return {
    levels,
    enemies: ENEMY_FILES.map((name, i) => ({ name, texture: textures[enemyUrls[i]] })),
    ui,
    player: textures[playerUrl],
  };
}

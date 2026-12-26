import { Application, Container, Graphics, Text } from "pixi.js";
import { AUDIO, loadAssets } from "./assets";
import { GameAudio } from "./audio";
import { CLAMP_MS, COLORS, MAX_STEPS, STAGE_HEIGHT, STAGE_WIDTH, START_POINTER, STEP_MS } from "./config";
import { SpaceRacerGame, type Point } from "./game";

declare const __APP_VERSION__: string;

async function main(): Promise<void> {
  const canvas = document.getElementById("game") as HTMLCanvasElement;
  const app = new Application();
  await app.init({
    canvas,
    resizeTo: window,
    background: COLORS.stageClear,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
  });

  // The 1920x1080 stage, letterboxed to fit the window.
  const stage = new Container();
  app.stage.addChild(stage);
  // Clip to the stage so ships entering or leaving don't show in the letterbox bars.
  const stageMask = new Graphics().rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT).fill(0xffffff);
  stage.addChild(stageMask);
  stage.mask = stageMask;
  const fit = () => {
    const k = Math.min(app.screen.width / STAGE_WIDTH, app.screen.height / STAGE_HEIGHT);
    stage.scale.set(k);
    stage.position.set((app.screen.width - STAGE_WIDTH * k) / 2, (app.screen.height - STAGE_HEIGHT * k) / 2);
  };
  fit();
  app.renderer.on("resize", fit);

  // Loading bar.
  const loading = new Container();
  stage.addChild(loading);
  const label = new Text({
    text: "SPACE RACER",
    style: { fontFamily: "system-ui, sans-serif", fontWeight: "700", fontSize: 48, fill: "#ffbf34" },
  });
  label.anchor.set(0.5);
  label.position.set(960, 470);
  const bar = new Graphics();
  loading.addChild(label, bar);
  const drawBar = (p: number) => {
    bar.clear();
    bar.roundRect(660, 530, 600, 22, 11).stroke({ color: 0xd52f9f, width: 3 });
    bar.roundRect(664, 534, Math.max(0, 592 * p), 14, 7).fill(0xd52f9f);
  };
  drawBar(0);

  const assets = await loadAssets(drawBar);
  stage.removeChild(loading);
  loading.destroy({ children: true });

  const audio = new GameAudio(AUDIO.raceLoop, AUDIO.shipPass);
  const game = new SpaceRacerGame(stage, assets, audio, __APP_VERSION__);
  // Dev server only: lets the browser console (and automated playtests) inspect the game.
  if (import.meta.env.DEV) Object.assign(window, { __spaceRacer: game });

  // ---- Input: the ship follows the mouse, or a finger dragged across the screen ----
  let pointer: Point = { ...START_POINTER };
  const toStage = (e: PointerEvent): Point => {
    const p = stage.toLocal({ x: e.clientX, y: e.clientY });
    return { x: p.x, y: p.y };
  };
  canvas.addEventListener("pointermove", (e) => {
    pointer = toStage(e);
  });
  canvas.addEventListener("pointerdown", (e) => {
    pointer = toStage(e);
    game.press(pointer.x, pointer.y);
  });
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      game.confirm();
    }
  });

  // ---- Fixed 60 Hz simulation, rendered every frame ----
  let last = performance.now();
  let accumulator = 0;
  app.ticker.add(() => {
    const now = performance.now();
    accumulator = Math.min(accumulator + (now - last), CLAMP_MS);
    last = now;

    game.render(pointer);

    let steps = 0;
    while (accumulator >= STEP_MS && steps < MAX_STEPS) {
      game.step(STEP_MS / 1000);
      accumulator -= STEP_MS;
      steps++;
    }
    if (steps === MAX_STEPS) accumulator = 0;
  });

  // Don't let a long background tab count as lag to catch up on.
  document.addEventListener("visibilitychange", () => {
    last = performance.now();
    accumulator = 0;
  });

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    app.ticker.stop();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    last = performance.now();
    app.ticker.start();
  });
}

main().catch((e) => {
  console.error("[space-racer] Failed to start:", e);
  document.body.insertAdjacentHTML(
    "beforeend",
    '<p style="color:#fff1c7;font:700 20px system-ui;text-align:center;position:fixed;inset:45% 0 auto">' +
      "Space Racer couldn't start. Try reloading, or a browser with WebGL.</p>",
  );
});

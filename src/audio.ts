import { MUSIC_VOLUME, PASS_VOLUME } from "./config";

/**
 * Race music (a looping <audio> element) plus short sound effects through Web Audio.
 * Browsers block sound until the first click, tap or key press, so `unlock()` is wired to those
 * and the music retries whenever it's wanted but not yet playing.
 */
export class GameAudio {
  private readonly music: HTMLAudioElement;
  private musicWanted = false;
  private musicPaused = false;

  private ctx: AudioContext | null = null;
  private passBuffer: AudioBuffer | null = null;
  private passSource: AudioBufferSourceNode | null = null;

  constructor(musicUrl: string, private readonly passUrl: string) {
    this.music = new Audio(musicUrl);
    this.music.loop = true;
    this.music.volume = MUSIC_VOLUME;
    this.music.preload = "auto";

    const unlock = () => this.unlock();
    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.music.pause();
      else this.tryPlayMusic();
    });
  }

  /** Call from a user gesture: starts the audio context and any music that's waiting. */
  unlock(): void {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
        void this.loadPass();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx?.state === "suspended") void this.ctx.resume();
    this.tryPlayMusic();
  }

  private async loadPass(): Promise<void> {
    if (!this.ctx) return;
    try {
      const data = await (await fetch(this.passUrl)).arrayBuffer();
      this.passBuffer = await this.ctx.decodeAudioData(data);
    } catch (e) {
      console.warn("[space-racer] Could not load the ship-pass sound:", e);
    }
  }

  /** Race music on (racing) or off (stopped and rewound). */
  setMusic(on: boolean): void {
    this.musicWanted = on;
    if (!on) {
      this.musicPaused = false;
      this.music.pause();
      this.music.currentTime = 0;
    } else {
      this.tryPlayMusic();
    }
  }

  /** Pauses the music while the race is paused, without rewinding. */
  setMusicPaused(paused: boolean): void {
    if (this.musicPaused === paused) return;
    this.musicPaused = paused;
    if (paused) this.music.pause();
    else this.tryPlayMusic();
  }

  tryPlayMusic(): void {
    if (this.musicWanted && !this.musicPaused && !document.hidden && this.music.paused) {
      this.music.play().catch(() => {
        /* Not allowed yet; the next gesture retries. */
      });
    }
  }

  /** The "whoosh" when a ship is passed; restarts if one is already playing. */
  playPass(): void {
    if (!this.ctx || !this.passBuffer) return;
    try {
      this.passSource?.stop();
    } catch {
      /* already stopped */
    }
    const src = this.ctx.createBufferSource();
    src.buffer = this.passBuffer;
    const gain = this.ctx.createGain();
    gain.gain.value = PASS_VOLUME;
    src.connect(gain).connect(this.ctx.destination);
    src.start();
    this.passSource = src;
  }

  /** Countdown beep: a short 620 Hz tone, or a long 880 Hz tone for "GO!". */
  playBeep(go: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const frequency = go ? 880 : 620;
    const duration = go ? 0.55 : 0.16;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(1e-4, t);
    gain.gain.exponentialRampToValueAtTime(0.08, t + 0.015);
    gain.gain.setValueAtTime(0.08, t + duration - 0.03);
    gain.gain.exponentialRampToValueAtTime(1e-4, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }
}

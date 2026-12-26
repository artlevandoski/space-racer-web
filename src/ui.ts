import { Container, Graphics, Sprite, Text, TextStyle, Texture } from "pixi.js";

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

function style(fontSize: number, fill: string, stroke?: string, strokeWidth = 0, lineHeight?: number): TextStyle {
  return new TextStyle({
    fontFamily: FONT,
    fontWeight: "700",
    fontSize,
    fill,
    align: "center",
    lineHeight,
    stroke: stroke ? { color: stroke, width: strokeWidth, join: "round" } : undefined,
  });
}

/** Text styles from the original game. */
export const STYLES = {
  heading: style(54, "#fff1c7", "#631477", 5),
  big: style(112, "#ffbf34", "#631477", 7),
  body: style(30, "#b4c9de"),
  small: style(22, "#8ca8bd"),
  instructions: style(31, "#fff1c7", "#53216c", 4, 42),
  startPrompt: style(35, "#fff1c7", "#53216c", 4, 46),
  button: style(38, "#fff4cb", "#631477", 5),
  label: style(22, "#fff1c7", "#53216c", 3),
  lap: style(42, "#ffbf34", "#631477", 5),
  score: style(58, "#ffbf34", "#631477", 5),
};

export function node(parent: Container, x = 0, y = 0, label?: string): Container {
  const c = new Container({ label });
  c.position.set(x, y);
  parent.addChild(c);
  return c;
}

export function shape(parent: Container, x = 0, y = 0): Graphics {
  const g = new Graphics();
  g.position.set(x, y);
  parent.addChild(g);
  return g;
}

/** Text at (x, y): centred on it, or with its top-left corner there. */
export function text(parent: Container, value: string, s: TextStyle, x: number, y: number, centered = false): Text {
  const t = new Text({ text: value, style: s });
  if (centered) t.anchor.set(0.5);
  t.position.set(x, y);
  parent.addChild(t);
  return t;
}

/** A sprite stretched to w x h with its top-left corner at (x, y). */
export function image(parent: Container, tex: Texture, x: number, y: number, w: number, h: number): Sprite {
  const s = new Sprite(tex);
  s.position.set(x, y);
  s.width = w;
  s.height = h;
  parent.addChild(s);
  return s;
}

/** A sprite centred on its position, scaled so its longest side is `size`. */
export function centeredSprite(parent: Container, tex: Texture, size: number): Sprite {
  const s = new Sprite(tex);
  s.anchor.set(0.5);
  const k = size / Math.max(tex.width, tex.height);
  s.scale.set(k);
  parent.addChild(s);
  return s;
}

export interface ButtonSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  fill: number;
  stroke: number;
  strokeWidth: number;
  label: string;
  style: TextStyle;
}

export function button(parent: Container, b: ButtonSpec): Container {
  const c = node(parent, b.x, b.y);
  shape(c).roundRect(0, 0, b.w, b.h, b.radius).fill(b.fill).stroke({ color: b.stroke, width: b.strokeWidth });
  text(c, b.label, b.style, b.w / 2, b.h / 2, true);
  return c;
}

export function inside(b: { x: number; y: number; w: number; h: number }, x: number, y: number): boolean {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

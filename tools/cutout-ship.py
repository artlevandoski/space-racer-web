"""Cut the player ship out of the app icon (branding/Space-Racer-Icon-1024x1024.png).

The icon is a pink toy ship with a dark rim on a dark purple background. Everything
connected to the image border that is dark (the background and the dark rim) is treated
as background. Dark areas enclosed by pink (cockpit, wing vents) are kept. Edge pixels get
a soft alpha from their brightness, and their colour is un-premultiplied against black,
so the cut edge has no dark fringe.

Writes branding/player-ship-cutout.png (full size) and public/assets/Player/player-ship.png
(300 px wide, used by the game), cut to the pink body like the enemy ship art.

Usage: python tools/cutout-ship.py [source.png]   (needs Pillow, numpy, scipy)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "branding" / "Space-Racer-Icon-1024x1024.png"
OUT = ROOT / "public" / "assets" / "Player"


def cutout(rgb: np.ndarray, dark_max: int, lo: int, hi: int, use_luma: bool) -> np.ndarray:
    """Return RGBA. dark_max: brightness below which a pixel can be background.
    lo/hi: brightness ramp for the soft edge."""
    if use_luma:
        bright = rgb.mean(axis=2)
    else:
        bright = rgb.max(axis=2)
    dark = bright < dark_max
    labels, _ = ndimage.label(dark)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    border = border[border != 0]
    bg = np.isin(labels, border)

    # Soft alpha: solid inside, ramp across the edge band, zero in the background proper.
    alpha = np.ones(bright.shape, dtype=np.float32)
    ramp = np.clip((bright - lo) / float(hi - lo), 0.0, 1.0)
    alpha[bg] = ramp[bg]
    # Pixels deep inside the background (2+ px from the foreground) are fully clear.
    fg = ~bg
    near = ndimage.binary_dilation(fg, iterations=2)
    alpha[~near] = 0.0

    out = rgb.astype(np.float32)
    edge = (alpha > 0) & (alpha < 1)
    # The background is near-black, so observed ~= alpha * colour: un-premultiply.
    out[edge] = np.clip(out[edge] / alpha[edge, None], 0, 255)
    rgba = np.dstack([out, alpha * 255.0]).round().astype(np.uint8)
    return rgba


def crop(rgba: np.ndarray, pad: int = 4) -> Image.Image:
    ys, xs = np.nonzero(rgba[:, :, 3] > 8)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, rgba.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, rgba.shape[1])
    return Image.fromarray(rgba[y0:y1, x0:x1], "RGBA")


def main() -> None:
    rgb = np.asarray(Image.open(SRC).convert("RGB"))
    OUT.mkdir(parents=True, exist_ok=True)

    # Pink body only: the rim and background are all dark in the red channel's max.
    body = crop(cutout(rgb, dark_max=110, lo=70, hi=150, use_luma=False))
    body.save(ROOT / "branding" / "player-ship-cutout.png", optimize=True)  # full-size master
    # The game draws the ship ~130 px wide on a 1920x1080 stage; 300 px covers 2x screens.
    small = body.resize((300, round(body.height * 300 / body.width)), Image.LANCZOS)
    small.save(OUT / "player-ship.png", optimize=True)

    print("player-ship.png", small.size, "master", body.size)


if __name__ == "__main__":
    main()

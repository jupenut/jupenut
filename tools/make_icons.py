"""Makes the app icons from tools/icon-source.png (the curly quotes artwork).

Run with `npm run icons`; the PNGs are committed, so builds don't need this.

The artwork is a rounded tile on black with a glowing rim. Phones round the
corners themselves, so this crops just inside the rim and fills the tile's
corners with matching colour, giving a clean full square to round.
"""
import sys
from pathlib import Path

import cv2
import numpy as np

SOURCE = Path(__file__).with_name('icon-source.png')
INSET = 34          # pixels in from the tile's edge, past the glowing rim
TILE_RADIUS = 280   # the artwork's own corner rounding, in source pixels
CORNER = 0.225      # how much the app rounds corners where it draws them itself


def tile_bounds(img):
    ys, xs = np.where(img.max(axis=2) > 20)
    return xs.min(), ys.min(), xs.max(), ys.max()


def full_square(img):
    """The artwork as a full square with no black corners."""
    x0, y0, x1, y1 = tile_bounds(img)
    x0, y0, x1, y1 = x0 + INSET, y0 + INSET, x1 - INSET, y1 - INSET
    side = min(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    crop = img[cy - side // 2: cy - side // 2 + side, cx - side // 2: cx - side // 2 + side].copy()
    # Mark what lies outside the tile's rounded corners, then paint it in.
    r = TILE_RADIUS - INSET
    inside = np.zeros(crop.shape[:2], np.uint8)
    cv2.rectangle(inside, (r, 0), (side - r, side), 255, -1)
    cv2.rectangle(inside, (0, r), (side, side - r), 255, -1)
    for cxy in ((r, r), (side - r, r), (r, side - r), (side - r, side - r)):
        cv2.circle(inside, cxy, r, 255, -1, cv2.LINE_AA)
    inside = cv2.erode(inside, np.ones((25, 25), np.uint8))  # leave the rim's glow out too
    outside = cv2.bitwise_not(inside)
    small = cv2.resize(crop, (256, 256), interpolation=cv2.INTER_AREA)
    small_mask = cv2.resize(outside, (256, 256), interpolation=cv2.INTER_NEAREST)
    filled = cv2.inpaint(small, small_mask, 12, cv2.INPAINT_TELEA)
    filled = cv2.GaussianBlur(filled, (0, 0), 6)
    filled = cv2.resize(filled, (side, side), interpolation=cv2.INTER_CUBIC)
    soft = cv2.GaussianBlur(outside, (0, 0), 6).astype(np.float32)[..., None] / 255
    return (crop * (1 - soft) + filled * soft).astype(np.uint8)


def rounded_alpha(size):
    scale = 4
    big = size * scale
    r = int(big * CORNER)
    m = np.zeros((big, big), np.uint8)
    cv2.rectangle(m, (r, 0), (big - r, big), 255, -1)
    cv2.rectangle(m, (0, r), (big, big - r), 255, -1)
    for c in ((r, r), (big - r, r), (r, big - r), (big - r, big - r)):
        cv2.circle(m, c, r, 255, -1, cv2.LINE_AA)
    return cv2.resize(m, (size, size), interpolation=cv2.INTER_AREA)


def write(path, img):
    """Saves as a 256-colour PNG, which looks the same at icon sizes but is a
    fraction of the size (the app keeps its icons for offline use)."""
    from PIL import Image
    if img.shape[2] == 4:
        rgba = cv2.cvtColor(img, cv2.COLOR_BGRA2RGBA)
        Image.fromarray(rgba).quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(path)
    else:
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        Image.fromarray(rgb).quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(path)


def save(square, size, path, rounded=False):
    out = cv2.resize(square, (size, size), interpolation=cv2.INTER_AREA)
    if rounded:
        out = np.dstack([out, rounded_alpha(size)])
    write(path, out)


def maskable(square, size, safe=0.86):
    """Android may cut the icon to a circle, so the artwork is shrunk into the
    middle and its own edge colours are stretched out to fill the rest."""
    inner = int(size * safe)
    art = cv2.resize(square, (inner, inner), interpolation=cv2.INTER_AREA)
    pad = (size - inner) // 2
    out = cv2.copyMakeBorder(art, pad, size - inner - pad, pad, size - inner - pad, cv2.BORDER_REPLICATE)
    blurred = cv2.GaussianBlur(out, (0, 0), pad / 2)
    keep = np.zeros((size, size), np.float32)
    keep[pad + 4:pad + inner - 4, pad + 4:pad + inner - 4] = 1
    keep = cv2.GaussianBlur(keep, (0, 0), 4)[..., None]
    return (out * keep + blurred * (1 - keep)).astype(np.uint8)


def main(out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    square = full_square(cv2.imread(str(SOURCE)))
    save(square, 192, out / 'icon-192.png', rounded=True)
    save(square, 512, out / 'icon-512.png', rounded=True)
    write(out / 'icon-maskable-512.png', maskable(square, 512))
    # iOS rounds the corners itself, so the touch icon is a full square.
    save(square, 180, out / 'apple-touch-icon.png')
    save(square, 64, out / 'favicon.png', rounded=True)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'public/icons')

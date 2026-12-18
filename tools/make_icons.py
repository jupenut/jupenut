"""Draws the app icons: a page with lines of text and a tick, on the app's green.

Run once with `npm run icons`; the PNGs are committed, so builds don't need this.
"""
import math
import sys
from pathlib import Path

import cairocffi as cairo

GREEN = (0x1F / 255, 0x6F / 255, 0x5C / 255)
PAPER = (0.98, 0.97, 0.94)
INK = (0.62, 0.64, 0.62)


def rounded(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    ctx.close_path()


def draw(size, path, corner=True, safe=1.0):
    surface = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size)
    ctx = cairo.Context(surface)
    ctx.scale(size / 512, size / 512)
    if corner:
        rounded(ctx, 0, 0, 512, 512, 112)
    else:
        ctx.rectangle(0, 0, 512, 512)
    ctx.set_source_rgb(*GREEN)
    ctx.fill()

    # Shrink the artwork toward the centre for maskable icons.
    ctx.translate(256, 256)
    ctx.scale(safe, safe)
    ctx.translate(-256, -256)

    rounded(ctx, 136, 96, 240, 320, 24)
    ctx.set_source_rgb(*PAPER)
    ctx.fill()

    ctx.set_source_rgb(*INK)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_width(16)
    for i, width in enumerate([168, 168, 136, 168, 96]):
        y = 152 + i * 40
        ctx.move_to(172, y)
        ctx.line_to(172 + width, y)
        ctx.stroke()

    # The tick.
    ctx.set_source_rgb(*GREEN)
    ctx.set_line_width(34)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(250, 344)
    ctx.line_to(292, 384)
    ctx.line_to(372, 292)
    ctx.stroke()

    surface.write_to_png(str(path))


def main(out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    draw(192, out / 'icon-192.png')
    draw(512, out / 'icon-512.png')
    draw(512, out / 'icon-maskable-512.png', corner=False, safe=0.78)
    # iOS rounds the corners itself, so the touch icon is square.
    draw(180, out / 'apple-touch-icon.png', corner=False, safe=0.9)
    draw(64, out / 'favicon.png')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'public/icons')

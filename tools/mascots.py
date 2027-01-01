"""Redraws the twelve mascot pictures in tools/mascots as pixel art: public/mascots.png.

    python3 tools/mascots.py      (needs Pillow)

Twelve poses side by side, each in a cell of 48 x 46, feet on the bottom row.
"""
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
CELL, TALL = (48, 46), 43
COLORS = ["#fdf8f1", "#dcdbea", "#b3b2d0", "#8583ab", "#ff8a7a", "#d2434a", "#a32f42", "#6f2136", "#f5b5b0", "#e08a90", "#ffb52e", "#4aa8f0", "#2a2233"]
PALETTE = [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in COLORS]
EDGE = (70, 72, 96, 255)


def nearest(rgb, face):
    """The closest color. The eyes are amber and blue, never the red of the scarf."""
    return min(PALETTE[:4] + PALETTE[8:] if face else PALETTE, key=lambda p: 2 * (p[0] - rgb[0]) ** 2 + 3 * (p[1] - rgb[1]) ** 2 + 2 * (p[2] - rgb[2]) ** 2)


files = sorted((ROOT / "tools/mascots").glob("*.webp"))
sheet = Image.new("RGBA", (CELL[0] * len(files), CELL[1]))
for k, file in enumerate(files):
    big = Image.open(file).convert("RGBA")
    big = Image.merge("RGBA", (*ImageEnhance.Color(big.convert("RGB")).enhance(1.35).split(), big.getchannel("A")))
    wide = min(CELL[0] - 2, round(big.width * TALL / big.height))
    small = big.convert("RGBa").resize((wide, TALL), Image.Resampling.BOX).convert("RGBA")
    art = Image.new("RGBA", CELL)
    for y in range(TALL):
        for x in range(wide):
            r, g, b, a = small.getpixel((x, y))
            if a > 128:
                art.putpixel((x + (CELL[0] - wide) // 2, y + 2), (*nearest((r, g, b), y < 17), 255))
    solid = {(x, y) for y in range(CELL[1]) for x in range(CELL[0]) if art.getpixel((x, y))[3]}
    for x, y in {(x + i, y + j) for x, y in solid for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))} - solid:
        if 0 <= x < CELL[0] and 0 <= y < CELL[1]:
            art.putpixel((x, y), EDGE)
    sheet.paste(art, (k * CELL[0], 0))
out = ROOT / "public/mascots.png"
sheet.quantize(32).save(out, optimize=True)
print(len(files), "poses,", out.stat().st_size, "bytes")

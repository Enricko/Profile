"""Redraws the twelve mascot pictures in tools/mascots as pixel art: public/mascots.png.

    python3 tools/mascots.py      (needs Pillow)

Twelve poses side by side, each in a cell of 48 x 46, feet on the bottom row.
"""
import colorsys
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
CELL, TALL = (48, 46), 43
COLORS = ["#fdf8f1", "#dcdbea", "#b3b2d0", "#8583ab", "#ff8a7a", "#d2434a", "#a32f42", "#6f2136", "#f5b5b0", "#e08a90", "#ffb52e", "#4aa8f0", "#2a2233"]
LETTERS = "WSsldDRrPTEeK"
EDGE_COLOR = "#464860"


def rgb(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


PALETTE = [rgb(c) for c in COLORS]
FUR, FACE = [0, 1, 2, 3, 12], [0, 1, 2, 3, 8, 9, 12]


def nearest(v, among):
    return min(among, key=lambda i: 2 * (PALETTE[i][0] - v[0]) ** 2 + 3 * (PALETTE[i][1] - v[1]) ** 2 + 2 * (PALETTE[i][2] - v[2]) ** 2)


def small(big, size):
    """The picture at the size in pixels, as {(x, y): letter}, with a dark edge around it.
    An eye is only a few pixels then, so amber, blue and black count for more than the fur around them."""
    wide, high = size
    vivid = Image.merge("RGBA", (*ImageEnhance.Color(big.convert("RGB")).enhance(1.35).split(), big.getchannel("A")))
    soft = vivid.convert("RGBa").resize(size, Image.Resampling.BOX).convert("RGBA")
    kinds = []  # how much of every pixel is amber, blue, black, red
    data = big.convert("RGBA").get_flattened_data()
    masks = [bytearray(big.width * big.height) for _ in range(4)]
    for n, (r, g, b, a) in enumerate(data):
        if a < 128:
            continue
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if .07 < h < .17 and s > .5 and v > .45:
            masks[0][n] = 255
        elif .5 < h < .65 and s > .3:
            masks[1][n] = 255
        elif v < .3 and s < .5:
            masks[2][n] = 255
        elif (h < .04 or h > .94) and s > .55:
            masks[3][n] = 255
    for m in masks:
        kinds.append(Image.frombytes("L", big.size, bytes(m)).resize(size, Image.Resampling.BOX))
    art = {}
    for y in range(high):
        for x in range(wide):
            r, g, b, a = soft.getpixel((x, y))
            if a <= 128:
                continue
            amber, blue, black, red = (k.getpixel((x, y)) / 255 for k in kinds)
            if amber > .34:
                art[x, y] = "E"
            elif blue > .3:
                art[x, y] = "e"
            elif black > .5:
                art[x, y] = "K"
            else:
                # beside the amber, brown is the dark of the eye and not the scarf
                among = FUR if amber > .06 and y < high * .5 else range(len(PALETTE)) if red > .2 else FACE if r - g > 26 else FUR
                art[x, y] = LETTERS[nearest((r, g, b), among)]
    for x, y in {(x + i, y + j) for x, y in art for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(art):
        if 0 <= x < wide and 0 <= y < high:
            art[x, y] = "O"
    return art


def main():
    files = sorted((ROOT / "tools/mascots").glob("*.webp"))
    sheet = Image.new("RGBA", (CELL[0] * len(files), CELL[1]))
    inks = {**dict(zip(LETTERS, PALETTE)), "O": rgb(EDGE_COLOR)}
    for k, file in enumerate(files):
        big = Image.open(file).convert("RGBA")
        wide = min(CELL[0] - 2, round(big.width * TALL / big.height))
        cell = Image.new("RGBA", (round(CELL[0] * big.width / wide), round(CELL[1] * big.height / TALL)))
        cell.paste(big, (round((CELL[0] - wide) // 2 * big.width / wide), round(2 * big.height / TALL)))
        for (x, y), letter in small(cell, CELL).items():
            sheet.putpixel((k * CELL[0] + x, y), (*inks[letter], 255))
    out = ROOT / "public/mascots.png"
    sheet.quantize(32).save(out, optimize=True)
    print(len(files), "poses,", out.stat().st_size, "bytes")


if __name__ == "__main__":
    main()

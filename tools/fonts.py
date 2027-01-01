"""Makes the web fonts in public/fonts from the letters in src/art/glyphs.js.

    python3 -m venv /tmp/fonts && /tmp/fonts/bin/pip install fonttools brotli
    /tmp/fonts/bin/python tools/fonts.py

Lufria Pixel is the small alphabet, capitals 7 pixels tall. Its em is 10 pixels,
so the letters are sharp at font sizes of 10, 20, 30... Lufria Pixel Title is the
same alphabet drawn twice as fine (capitals 14 tall, em 20 pixels), sharp at 20,
40, 60...
"""
import json
import subprocess
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = Path(__file__).resolve().parent.parent
DUMP = "import { BODY, BIG } from './src/art/canvas.js'; console.log(JSON.stringify({ BODY, BIG }))"
FONTS = json.loads(subprocess.run(["node", "--input-type=module", "-e", DUMP], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
UNIT = 100  # font units in one pixel


def outlines(rows):
    """The edges of the filled pixels, joined into closed shapes."""
    on = {(x, y) for y, row in enumerate(rows) for x, v in enumerate(row) if v}
    edges = {}
    for x, y in on:  # clockwise on screen, so the ink is on the right
        for gone, a, b in (((x, y - 1), (x, y), (x + 1, y)), ((x + 1, y), (x + 1, y), (x + 1, y + 1)),
                           ((x, y + 1), (x + 1, y + 1), (x, y + 1)), ((x - 1, y), (x, y + 1), (x, y))):
            if gone not in on:
                edges.setdefault(a, []).append(b)
    shapes = []
    while edges:
        start = min(edges)
        shape, at, came = [], start, None
        while True:
            ways = edges[at]
            # where two pixels touch at a corner, stay with the one being traced
            way = ways[0]
            if len(ways) > 1 and came:
                dx, dy = at[0] - came[0], at[1] - came[1]
                way = next((w for w in ways if (w[0] - at[0], w[1] - at[1]) == (-dy, dx)), way)
            ways.remove(way)
            if not ways:
                del edges[at]
            if not came or (at[0] - came[0], at[1] - came[1]) != (way[0] - at[0], way[1] - at[1]):
                shape.append(at)
            came, at = at, way
            if at == start:
                break
        shapes.append(shape)
    return shapes


def build(name, letters, cap, em, gap, file):
    order, cmap, glyphs, widths = [".notdef"], {}, {}, {}
    box = [[x in (0, 3) or y in (0, cap - 1) for x in range(4)] for y in range(cap)]
    for ch, rows in [(None, box), *letters.items()]:
        pen = TTGlyphPen(None)
        for shape in outlines(rows):
            pts = [(x * UNIT, (cap - y) * UNIT) for x, y in shape]
            pen.moveTo(pts[0])
            for p in pts[1:]:
                pen.lineTo(p)
            pen.closePath()
        glyph = ".notdef" if ch is None else f"u{ord(ch):04X}"
        if ch is not None:
            order.append(glyph)
            cmap[ord(ch)] = glyph
        glyphs[glyph] = pen.glyph()
        widths[glyph] = ((len(rows[0]) + gap) * UNIT, 0)
    cmap[0xA0] = cmap[0x20]
    up, down = (cap + 2 * gap) * UNIT, 3 * gap * UNIT
    fb = FontBuilder(em * UNIT, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({g: (w, fb.font["glyf"][g].xMin if hasattr(fb.font["glyf"][g], "xMin") else 0) for g, (w, _) in widths.items()})
    fb.setupHorizontalHeader(ascent=up, descent=-down)
    fb.setupNameTable({"familyName": name, "styleName": "Regular", "copyright": "Enricko Putra Hartono"})
    fb.setupOS2(sTypoAscender=up, sTypoDescender=-down, sTypoLineGap=0, usWinAscent=up, usWinDescent=down, sCapHeight=cap * UNIT, sxHeight=(cap * 5 // 7) * UNIT)
    fb.setupPost()
    fb.font.flavor = "woff2"
    fb.save(ROOT / "public/fonts" / file)
    print(file, (ROOT / "public/fonts" / file).stat().st_size, "bytes,", len(order), "letters")


build("Lufria Pixel", FONTS["BODY"], cap=7, em=10, gap=1, file="lufria-pixel.woff2")
build("Lufria Pixel Title", FONTS["BIG"], cap=14, em=20, gap=2, file="lufria-pixel-title.woff2")

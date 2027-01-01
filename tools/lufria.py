"""Lufria for the scenes of the page, from the drawings in tools/mascots: src/art/lufria.json.

    python3 tools/lufria.py [lufria.json of the room on GitHub, with more poses]      (needs Pillow)

Some poses are a drawing as it is. For walking, standing and sitting, a drawing
is cut into head, body, arms, legs and tail, and put together again with the parts
turned. Only then is it made small, in the same way as the ones that fall
(mascots.py), so that all of them are one character. The head is that of the one
that waves, and its mouth is open: it is shut unless Lufria says something.
Every letter of the result is a pixel and stands for a color.
"""
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from mascots import COLORS, EDGE_COLOR, LETTERS, ROOT, small

Z = 3  # parts are turned three times as large, and lose nothing that way
W, H, X, GROUND = 260, 250, 120, 226  # the paper, in pixels of the drawings: where the feet stand on it
TALL = 50 / 200  # a drawing is 200 high, Lufria 50
FUR, SHADE, LINE = (250, 244, 242, 255), (222, 212, 215, 255), (38, 30, 36, 255)


def drawing(n: int) -> Image.Image:
    im = Image.open(ROOT / f"tools/mascots/chibi-{n:02d}.webp").convert("RGBA")
    return im.resize((im.width * Z, im.height * Z), Image.Resampling.LANCZOS)


def poly(im: Image.Image, points, keep=True) -> Image.Image:
    """Only what lies inside of the points, or only the rest."""
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).polygon([(x * Z, y * Z) for x, y in points], fill=255)
    if not keep:
        mask = ImageChops.invert(mask)
    out = im.copy()
    out.putalpha(ImageChops.multiply(im.getchannel("A"), mask))
    return out


def bare(im: Image.Image) -> Image.Image:
    """Without what is left of the scarf on it."""
    red = Image.new("L", im.size, 0)
    red.putdata([255 if r > 90 and r > g * 1.35 and r > b * 1.25 else 0 for r, g, b, _ in im.get_flattened_data()])
    im = im.copy()
    im.paste(Image.new("RGBA", im.size, FUR), (0, 0), ImageChops.multiply(red.filter(ImageFilter.MaxFilter(2 * Z + 1)), im.getchannel("A")))
    return im


def eyes(im: Image.Image):
    """Where the amber and the blue one are, (x, y) each."""
    found = []
    for like in (lambda r, g, b: r > 190 and 110 < g < 215 and b < 110 and r - b > 110, lambda r, g, b: b > 150 and b - r > 50 and g > r):
        at = [(n % im.width, n // im.width) for n, (r, g, b, a) in enumerate(im.get_flattened_data()) if a > 200 and n < im.width * 82 * Z and like(r, g, b)]
        xs, ys = sorted(x for x, _ in at), sorted(y for _, y in at)
        found.append((xs[len(xs) // 2] / Z, ys[len(ys) // 2] / Z))
    return found


class Paper:
    """Where the parts are put together. (x, y) are pixels of the drawing the part is from;
    `at` says where its point `pin` comes to lie, seen from the middle between the feet."""

    def __init__(self):
        self.im = Image.new("RGBA", (W * Z, H * Z))
        self.mouth = None  # an open one to shut: where the middle of its upper edge is, and the smile to put there

    def put(self, part, pin=(0, 0), at=(0, 0), turn=0.0, flip=False, dark=0.0):
        sheet = Image.new("RGBA", self.im.size)
        if flip:
            part = part.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            pin = (part.width / Z - pin[0], pin[1])
        px, py = (X + at[0]) * Z, (GROUND + at[1]) * Z
        sheet.paste(part, (round(px - pin[0] * Z), round(py - pin[1] * Z)))
        if turn:
            sheet = sheet.rotate(-turn, Image.Resampling.BICUBIC, center=(px, py))  # clockwise
        if dark:
            r, g, b, a = sheet.split()
            sheet = Image.merge("RGBA", (*(c.point(lambda v, k=k: int(v * (1 - dark * k))) for c, k in ((r, 1), (g, 1), (b, .7))), a))
        self.im.alpha_composite(sheet)
        return self


# ---- the parts, all from the drawing that waves ----------------------------
WAVE = drawing(1)
FEET = (85, 197)  # between its feet
ARM_UP = [(14, 62), (30, 66), (46, 69), (51, 82), (57, 93), (70, 98), (71, 109), (52, 119), (14, 104)]
ARM = [(107, 97), (114, 98), (138, 124), (138, 146), (114, 146), (110, 133)]
TAIL = [(-1, 116), (64, 116), (63, 128), (57, 141), (59, 160), (57, 178), (49, 185), (44, 200), (-1, 200)]
LEG_1 = [(62, 129), (87, 143), (88, 160), (79, 169), (78, 199), (46, 199), (50, 184), (57, 178), (59, 160), (54, 142)]
LEG_2 = [(87, 143), (89, 146), (109, 146), (110, 132), (119, 150), (115, 163), (109, 170), (112, 181), (124, 187), (122, 199), (90, 199), (88, 160)]
HEAD = [(28, -1), (134, -1), (136, 78), (112, 81), (104, 84), (96, 85), (84, 86), (75, 84), (64, 82), (57, 86), (52, 84), (52, 78), (50, 72), (46, 69), (30, 66), (24, 50)]

head = poly(WAVE, HEAD)
arm = bare(poly(WAVE, ARM))
paw = bare(poly(WAVE, ARM_UP))
tail = poly(WAVE, TAIL)
leg_1, leg_2 = poly(WAVE, LEG_1), poly(WAVE, LEG_2)
cheek = poly(drawing(9), [(22, 57), (42, 57), (62, 64), (64, 82), (50, 84), (22, 84)])  # the paw hides this one
body = WAVE
for part in (HEAD, ARM_UP, ARM, TAIL, LEG_1, LEG_2):
    body = poly(body, part, keep=False)
# the whole leg with a rounded top, to turn in the hip; and its two halves, to bend the knee
thigh = bare(poly(WAVE, [(87, 140), (92, 134), (104, 133), (112, 138), (119, 150), (115, 163), (110, 175), (89, 175), (88, 160)]))
shin = poly(WAVE, [(88, 161), (113, 161), (112, 181), (124, 187), (122, 199), (90, 199)])


def patch(im, spots, color=FUR):
    """Cover spots (x, y, rx, ry) with fur."""
    d = ImageDraw.Draw(im)
    for x, y, rx, ry in spots:
        d.ellipse([(x - rx) * Z, (y - ry) * Z, (x + rx) * Z, (y + ry) * Z], fill=color)
    return im


def lids(im):
    """Shut both eyes."""
    (ax, ay), (bx, by) = eyes(im)
    im = im.copy()
    spots = ((ax - 1, ay, 13), (bx + 1.5, by, 10.5))
    patch(im, [(x, y, w * 1.1, w * .74) for x, y, w in spots])
    d = ImageDraw.Draw(im)
    for x, y, w in spots:
        d.arc([(x - w) * Z, (y - w * .55) * Z, (x + w) * Z, (y + w * .75) * Z], 12, 168, fill=LINE, width=round(3.4 * Z))
    return im


def happy(im):
    """Shut eyes that smile, from the one with the heart."""
    im, heart = im.copy(), drawing(10)
    patch(im, [(66, 57, 14.5, 9.5), (102, 54, 11, 9)])
    for shape, (x, y) in (([(43, 55), (70, 55), (70, 69), (43, 69)], (10, -7)), ([(81, 45), (102, 45), (102, 60), (81, 60)], (10.5, 1))):
        part = poly(heart, shape)
        im.alpha_composite(part, (round(x * Z), max(0, round(y * Z))), (0, max(0, -round(y * Z))))
    return im


SMILE, ASLEEP = ("s...s", ".lll."), ("...s.", "sll..")


def face(p, at=(0, 0), turn=0.0, eyes="open", talk=False):
    """The head, its chin at (85, 84) of the drawing."""
    (x, y), t = at, math.radians(turn)
    p.put(cheek, (45, 77), (x - 35, y - 1), turn=turn)
    if not talk:
        p.mouth = (x + 4.5 * math.cos(t) + 14.5 * math.sin(t), y - 14.5 * math.cos(t) + 4.5 * math.sin(t), SMILE)
    return p.put({"open": lambda im: im, "shut": lids, "happy": happy}[eyes](head), (85, 84), at, turn=turn)


def hush(art, x, y, smile):
    """Shuts the mouth: fur over it, and a small smile in the grey of the other drawings."""
    x0, y0 = math.floor((X + x) * TALL), math.floor((GROUND + y) * TALL)
    for y in range(y0, y0 + 3):
        for x in range(x0 - 3, x0 + 4):
            if art.get((x, y)) in tuple("TRDrPlsS"):
                art[x, y] = "W"
    for y, row in enumerate(smile, y0):
        for i, ch in enumerate(row):
            if ch != ".":
                art[x0 - 2 + i, y] = ch
    return art


def standing(eyes="open", wag=0, wave=None, talk=False):
    p = Paper()
    p.put(tail, (62, 140), (62 - FEET[0], 140 - FEET[1]), turn=wag).put(leg_1, FEET).put(leg_2, FEET).put(body, FEET)
    if wave is None:
        p.put(arm, (109, 101), (-11, -95), flip=True, turn=6)
    p.put(arm, (109, 101), (24, -96), turn=8)
    face(p, (0, 84 - FEET[1]), eyes=eyes, talk=talk)
    if wave is not None:
        p.put(paw, (60, 104), (60 - FEET[0], 104 - FEET[1]), turn=wave)
    return p


def on_the_edge(eyes="open", kick=0):
    """On the edge of something, the legs hanging down. They swing in turns: kick is -1 or 1."""
    p, down = Paper(), 24
    p.put(tail, (62, 140), (-20, -44), turn=38)
    for side, part in ((-1, leg_1), (1, leg_2)):
        low = bare(poly(part, [(46, 148), (126, 148), (126, 200), (46, 200)]))
        swing = 5 if kick == side else 0
        p.put(low, (68 if side < 0 else 102, 160), (side * 13, -37 - swing), turn=-side * swing * 2)
    p.put(poly(body, [(40, 60), (130, 60), (130, 136), (109, 149), (88, 149), (64, 142)]), FEET, (0, down))
    p.put(arm, (109, 101), (-13, -95 + down), flip=True, turn=-2).put(arm, (109, 101), (25, -95 + down), turn=2)
    return face(p, (0, 84 - FEET[1] + down), eyes=eyes)


def walking(k):
    """To the right. k goes round once from 0 to 1, for two steps."""
    a = k * math.tau
    up = abs(math.sin(a)) * 5  # highest when one leg passes the other
    p = Paper()

    def leg(phase, hip, dark):
        b = a + phase
        swing = math.cos(b) * 27  # forward is positive
        bend = max(0.0, -math.sin(b)) * 46 + 4
        hx, hy, t = hip, -62 - up, math.radians(swing)
        p.put(shin, (100, 168), (hx + math.sin(t) * 31, hy + math.cos(t) * 31), turn=-swing + bend, dark=dark)
        p.put(thigh, (100, 138), (hx, hy), turn=-swing, dark=dark)

    def reach(phase, at, dark):
        p.put(arm, (109, 101), (at, -97 - up), turn=33 - math.cos(a + phase) * 30, dark=dark)

    reach(0, 19, .1)
    p.put(tail, (60, 140), (-24, -58 - up), turn=math.sin(a * 2) * 5)
    leg(math.pi, 10, .1)
    p.put(body, FEET, (0, -up))
    leg(0, -4, 0)
    reach(math.pi, -7, 0)
    return face(p, (3, -113 - up), turn=3)


def soft(points, size):
    """A rounded shape through the points, as a mask."""
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).polygon([((X + x) * Z, (GROUND + y) * Z) for x, y in points], fill=255)
    return mask.filter(ImageFilter.GaussianBlur(5 * Z)).point(lambda v: 255 if v > 127 else 0)


def shape(p, points, shades=()):
    """Plain fur with a line around it, and some shade."""
    inner = soft(points, p.im.size)
    p.im.paste(LINE, (0, 0), inner.filter(ImageFilter.MaxFilter(2 * Z + 1)))
    p.im.paste(FUR, (0, 0), inner)
    for shade in shades:
        p.im.paste(SHADE, (0, 0), ImageChops.multiply(inner, soft(shade, p.im.size)))


def behind(hands=None):
    """Sitting with the back to you. hands: which one is up, -1 or 1, while it types."""
    sad, p = drawing(7), Paper()
    p.put(poly(sad, [(124, 104), (200, 104), (200, 200), (128, 200), (134, 186), (131, 160), (126, 140)]), (88, 197))
    for side in (-1, 1):  # the arms reach forward, or hang down
        lift = 6 if hands == side else 0
        if hands is None:
            shape(p, [(side * x, y) for x, y in ((12, -96), (30, -84), (38, -52), (40, -12), (30, -2), (18, -4), (14, -40))], [[(side * x, y) for x, y in ((20, -60), (28, -60), (30, -2), (18, -2))]])
        else:
            shape(p, [(side * x, y - lift) for x, y in ((10, -100), (34, -92), (54, -72), (56, -58), (44, -48), (12, -54))], [[(side * x, y - lift) for x, y in ((12, -64), (36, -60), (40, -48), (12, -48))]])
    shape(p, [(-20, -100), (20, -100), (27, -70), (36, -42), (41, -20), (34, -3), (16, 1), (-16, 1), (-34, -3), (-41, -20), (-36, -42), (-27, -70)],
          [[(13, -70), (28, -60), (40, -24), (37, 2), (0, 4), (18, -18), (20, -44)], [(-8, -96), (18, -96), (14, -78), (-4, -80)], [(-41, -12), (-20, -5), (-4, 3), (-38, 4)]])
    d = ImageDraw.Draw(p.im)
    for line in (((-4, -74), (-6, -58), (-3, -46)), ((-3, -40), (-6, -28), (-4, -18)), ((-22, -40), (-25, -26)), ((12, -34), (10, -22))):
        d.line([((X + x) * Z, (GROUND + y) * Z) for x, y in line], fill=(176, 166, 174, 255), width=round(1.6 * Z), joint="curve")
    p.put(poly(sad, [(50, 84), (118, 84), (117, 100), (110, 108), (96, 117), (80, 121), (64, 117), (54, 108)]), (82, 197), (0, 4))
    # the head of the surprised one, with the hair of its crown where the face was
    back = poly(drawing(6), [(24, -1), (134, -1), (138, 74), (118, 78), (110, 80), (90, 84), (66, 81), (52, 78), (40, 80), (24, 70)])
    whole = back.getchannel("A")
    inner = ImageChops.multiply(whole.filter(ImageFilter.MinFilter(Z * 4 + 1)), whole.point(lambda v: 255 if v > 200 else 0))
    back.paste(Image.new("RGBA", back.size, FUR), (0, 0), inner)
    fur = Image.new("RGBA", back.size)
    crown = poly(drawing(7), [(58, 16), (70, 12), (92, 10), (104, 16), (112, 34), (108, 52), (96, 50), (86, 44), (76, 52), (60, 48), (48, 50), (50, 30)])
    for (x, y), turn, flip in (((84, 6), 0, False), ((58, 24), 14, True), ((112, 26), -12, False), ((84, 36), 0, True)):
        part = crown.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if flip else crown
        tile = Image.new("RGBA", back.size)
        tile.paste(part, (round((x - (part.width / Z - 80 if flip else 80)) * Z), round((y - 12) * Z)))
        fur.alpha_composite(tile.rotate(-turn, Image.Resampling.BICUBIC, center=(x * Z, y * Z)))
    fur.putalpha(ImageChops.multiply(fur.getchannel("A"), inner))
    back.alpha_composite(fur)
    low = Image.new("L", back.size, 0)
    ImageDraw.Draw(low).polygon([(x * Z, y * Z) for x, y in ((34, 62), (60, 72), (90, 76), (118, 68), (130, 58), (136, 90), (28, 90))], fill=150)
    back.paste(Image.new("RGBA", back.size, SHADE), (0, 0), ImageChops.multiply(low.filter(ImageFilter.GaussianBlur(3 * Z)), inner))
    return p.put(back, (82, 84), (0, -92))


def on_the_ground(eyes="open", talk=False, hands=None):
    """Sitting on the ground, on the legs and the tail of the one that sleeps. hands: "both"
    are held together in front, like those of the shy one, to hold something; a number is how
    far one of them, from the one with the heart, is on its way from a bowl (0) to the mouth (1)."""
    low, shy, p = drawing(8), drawing(4), Paper()
    p.put(poly(low, [(104, 122), (118, 114), (171, 112), (171, 200), (96, 200), (97, 191), (112, 186), (128, 182), (138, 166), (137, 148), (118, 142), (107, 143)]), (80, 197))
    shape(p, [(-18, -92), (18, -92), (26, -66), (31, -34), (28, -8), (-28, -8), (-31, -34), (-26, -66)], [[(12, -70), (27, -62), (33, -30), (28, -4), (10, -6), (18, -34)]])
    for leg in ([(8, 146), (20, 141), (36, 143), (50, 140), (55, 150), (56, 188), (40, 192), (22, 190), (8, 172)], [(100, 150), (104, 142), (118, 140), (138, 148), (139, 166), (128, 183), (112, 191), (100, 188)]):
        p.put(poly(low, leg), (80, 197))
    p.put(poly(low, [(44, 140), (46, 96), (60, 92), (80, 97), (98, 92), (113, 92), (114, 140), (104, 142), (104, 118), (92, 123), (66, 122), (54, 117), (54, 141)]), (80, 98), (0, -99))
    if hands == "both":
        for side in ([(21, 112), (25, 98), (36, 88), (46, 86), (54, 92), (54, 101), (49, 108), (45, 120), (38, 128), (28, 127)], [(55, 101), (55, 92), (62, 87), (70, 88), (78, 98), (86, 108), (90, 118), (85, 129), (74, 131), (64, 120), (58, 108)]):
            p.put(bare(poly(shy, side)), (57, 86), (0, -81))
    else:
        p.put(arm, (109, 101), (-13, -83), flip=True, turn=-14)
    if isinstance(hands, (int, float)):
        other = bare(poly(drawing(10), [(83, 90), (85, 82), (91, 79), (99, 80), (107, 86), (114, 97), (118, 104), (114, 114), (104, 118), (97, 112), (91, 107), (86, 106), (92, 99), (94, 92), (90, 88)]))
        p.put(other, (112, 110), (42 - 8 * hands, -72 - 2 * max(0, 2 * hands - 1)), turn=-35 * (1 - hands))
    return face(p, (0, -101), eyes=eyes, talk=talk)


def as_drawn(n, feet, *spots, shut=False, mouth=None):
    """A whole drawing, without what flies around it at the spots: the page draws its own."""
    im = drawing(n)
    for points in spots:
        im = poly(im, points, keep=False)
    p = Paper().put(lids(im) if shut else im, feet)
    p.mouth = mouth
    return p


POSES = {
    "stand": standing(), "stand1": standing(wag=7), "stand2": standing(wag=-7), "shut": standing("shut"),
    **{f"walk{i}": walking(i / 8) for i in range(8)},
    "wave1": standing(wave=-7), "wave2": standing(wave=9), "hi1": standing(wave=-7, talk=True), "hi2": standing(wave=9, talk=True),
    "leap": as_drawn(11, (62, 176), [(20, 180), (110, 180), (110, 200), (20, 200)]),
    "laugh": as_drawn(3, (68, 197), [(-1, 30), (11, 30), (18, 80), (-1, 80)], [(130, 40), (152, 40), (152, 80), (132, 80)]),
    "shy": as_drawn(4, (62, 197)), "cross": as_drawn(5, (92, 197), [(122, 70), (148, 70), (148, 100), (126, 104)]),
    "gasp": as_drawn(6, (84, 197), [(135, 20), (158, 20), (158, 52), (137, 52)]),
    "proud": as_drawn(9, (84, 197), [(4, 50), (22, 50), (22, 76), (4, 76)], [(124, 44), (140, 44), (140, 68), (121, 68)]),
    "heart": as_drawn(10, (80, 197), [(112, 38), (143, 38), (143, 84), (114, 84)]),
    "hug": as_drawn(12, (84, 197)), "hugshut": as_drawn(12, (84, 197), shut=True),
    "doze": as_drawn(8, (84, 197), [(122, 24), (172, 24), (172, 106), (113, 106), (113, 88), (130, 76), (130, 60)], mouth=(-3, -119, ASLEEP)),
    "back": behind(), "type1": behind(-1), "type2": behind(1),
}
ROOM = {  # only for the room on GitHub
    "edge": on_the_edge(), "edge1": on_the_edge(kick=-1), "edge2": on_the_edge(kick=1), "edgeshut": on_the_edge("shut"), "edgejoy": on_the_edge("happy"),
    "play": on_the_ground(hands="both"), "playshut": on_the_ground("shut", hands="both"), "playjoy": on_the_ground("happy", hands="both"),
    "meal": on_the_ground(), "mealshut": on_the_ground("shut"), "mealjoy": on_the_ground("happy"), "mealopen": on_the_ground(talk=True),
    "meal0": on_the_ground(hands=0), "meal1": on_the_ground(hands=.5), "meal2": on_the_ground(hands=1),
    "shyshut": as_drawn(4, (62, 197), shut=True),
}


def tidy(art):
    """Without crumbs: groups of a few pixels that hang in the air."""
    left, kept = set(art), {}
    while left:
        group, edge = set(), [left.pop()]
        while edge:
            x, y = edge.pop()
            group.add((x, y))
            near = {(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)} & left
            left -= near
            edge += near
        if len(group) > 60:
            kept |= {q: art[q] for q in group}
    return kept


def trim(art):
    """Without the single white pixels that stick out below, where the tail was cut off."""
    near = ((1, 0), (-1, 0), (0, 1))
    for x, y in [q for q, ch in art.items() if ch == "W" and all(art.get((q[0] + i, q[1] + j)) == "O" for i, j in near)]:
        art[x, y] = "O"
        if all(art.get((x + i, y + 1 + j), "O") == "O" for i, j in near):
            del art[x, y + 1]
    return art


def letters(name, paper):
    """A pose as rows of letters, and where its top left is, seen from the feet."""
    art = trim(tidy(small(paper.im, (round(W * TALL), round(H * TALL)))))
    if paper.mouth:
        hush(art, *paper.mouth)
    x0, x1 = min(x for x, _ in art), max(x for x, _ in art)
    y0, y1 = min(y for _, y in art), max(y for _, y in art)
    ground = y1 if name.startswith("walk") else round(GROUND * TALL)  # the lower foot of a walk is on the ground
    return {"x": x0 - round(X * TALL), "y": y0 - ground, "rows": ["".join(art.get((x, y), ".") for x in range(x0, x1 + 1)) for y in range(y0, y1 + 1)]}


def main():
    page = {name: letters(name, paper) for name, paper in POSES.items()}
    files = {ROOT / "src/art/lufria.json": page}
    for path in sys.argv[1:]:
        files[Path(path)] = page | {name: letters(name, paper) for name, paper in ROOM.items()}
    for path, made in files.items():
        lines = [f'  {json.dumps(n)}: {{ "x": {p["x"]}, "y": {p["y"]}, "rows": {json.dumps(p["rows"])} }}' for n, p in made.items()]
        path.write_text('{ "colors": ' + json.dumps({**dict(zip(LETTERS, COLORS)), "O": EDGE_COLOR}) + ',\n"poses": {\n' + ",\n".join(lines) + "\n} }\n")
        print(path, len(made), "poses,", path.stat().st_size, "bytes")


if __name__ == "__main__":
    main()

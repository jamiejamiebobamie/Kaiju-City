"""
The walking Peninsula in daytime (Jamie, playtest 42): Map.gif and the sea's tile recolored, frame by frame, to a day
palette: the sea blue (the bays and rivers lighter), the land brighter, the city's blocks pale, the glowing roads pale
grey, the foam white, and the moon's reflection on the sea turned to the sun's glint.

Run from the repo's root: python scripts/peninsulaDay.py
Writes public/Map-day.gif, public/levels/peninsula-water-tile-day.gif and public/levels/peninsula-bridge-east-day.png.
"""
from PIL import Image

MOON = {"x": 400, "y": 508, "rx": 66, "ry": 64}  # (on the moon's own middle, measured: Jamie, playtest 45 asked; was 405, 502)
# (a share of the glint's radius: the ball's color whole to 'inner', blending into the glint by 'outer'. Jamie, playtest 45:
# a gradient, no hard edge; was a disc of 0.5 with a 0.08 edge)
SUN_BALL = {"inner": 0.18, "outer": 0.78, "color": (255, 249, 218)}
LAND_UNDER_CITY = (8, 38, 69)  # (night's land under the city grid: made sea-blue by mistake. Tan now, as Jamie asked)
LAND_TAN = (226, 211, 182)  # (the moon's reflection, in Map.gif's pixels)


def clamp(v):
    return max(0, min(255, int(round(v))))


def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(clamp(a[k] + (b[k] - a[k]) * t) for k in range(3))


def day_water(r, g, b):
    return (clamp(30 + r * 1.2), clamp(98 + g * 1.15), clamp(162 + b * 0.62))


def to_day(c, x=None, y=None, has_moon=False):
    r, g, b = c
    lum = (r + g + b) / 3
    if has_moon and x is not None:
        d = ((x - MOON["x"]) / MOON["rx"]) ** 2 + ((y - MOON["y"]) / MOON["ry"]) ** 2
        if d <= 1:
            # the sun's glint: brightest in the middle and on the brightest specks; the sea between them warmed
            sea = day_water(0, 0, 0)
            # (Jamie, playtest 43: the moon's bright crescent still showed through as white: the glint now goes by how near
            # the middle a speck is, the old picture's brightness only a little, and never past the sun's yellow)
            if lum <= 12:
                glint = lerp(sea, (250, 222, 160), (1 - d) * 0.55)
            else:
                t = (1 - d) * 0.8 + (lum / 255) * 0.3
                glint = lerp(sea, (255, 232, 165), min(1, t * 1.15))
            # (Jamie, playtest 44) the sun's ball in the middle: half the glint's radius, a paler, brighter yellow, its edge
            # soft over SUN_BALL['soft'] of the radius; the glint round it as it was
            r = d ** 0.5
            t = max(0.0, min(1.0, (SUN_BALL["outer"] - r) / (SUN_BALL["outer"] - SUN_BALL["inner"])))
            return lerp(glint, SUN_BALL["color"], t * t * (3 - 2 * t))
    if c == LAND_UNDER_CITY:
        # (but for the few specks of it round the moon, out at sea)
        return day_water(r, g, b) if x is not None else LAND_TAN
    if lum < 14:  # the open sea (black at night)
        return day_water(r, g, b)
    if r > 200 and g > 90:  # the glowing roads
        return lerp((205, 200, 192), (246, 244, 238), (g - 90) / 160)
    if r > g + 12 and b > g and r > 45:  # the city's blocks (purples)
        return (clamp(118 + r * 0.45), clamp(112 + g * 0.5), clamp(108 + b * 0.38))
    if g >= r and g >= b - 8 and not (b > g + 8):  # land
        return (clamp(r * 1.75 + 18), clamp(g * 1.7 + 24), clamp(b * 1.35 + 8))
    return day_water(r, g, b)  # the sea, bays, rivers, foam


def convert(src, dst, has_moon):
    im = Image.open(src)
    frames, durations, cache = [], [], {}
    for n in range(im.n_frames):
        im.seek(n)
        durations.append(im.info.get("duration", 100))
        frame = im.convert("RGB")
        px = frame.load()
        w, h = frame.size
        out = Image.new("RGB", (w, h))
        opx = out.load()
        for yy in range(h):
            for xx in range(w):
                c = px[xx, yy]
                near = has_moon and abs(xx - MOON["x"]) <= MOON["rx"] and abs(yy - MOON["y"]) <= MOON["ry"]
                if near:
                    opx[xx, yy] = to_day(c, xx, yy, True)
                else:
                    if c not in cache:
                        cache[c] = to_day(c)
                    opx[xx, yy] = cache[c]
        frames.append(out)
    # one palette for every frame (no flicker between them)
    strip = Image.new("RGB", (frames[0].width, frames[0].height * len(frames)))
    for n, frame in enumerate(frames):
        strip.paste(frame, (0, n * frame.height))
    palette = strip.quantize(colors=255, method=Image.Quantize.MEDIANCUT)
    paletted = [frame.quantize(palette=palette, dither=Image.Dither.NONE) for frame in frames]
    paletted[0].save(dst, save_all=True, append_images=paletted[1:], duration=durations, loop=0, disposal=1)
    print("wrote", dst)


convert("public/Map.gif", "public/Map-day.gif", True)
convert("public/levels/peninsula-water-tile.gif", "public/levels/peninsula-water-tile-day.gif", False)


# the east bridge past the picture's edge (a PNG with its own transparency): its colors the same way
def convert_png(src, dst):
    im = Image.open(src).convert("RGBA")
    px = im.load()
    cache = {}
    for yy in range(im.height):
        for xx in range(im.width):
            r, g, b, a = px[xx, yy]
            if a == 0:
                continue
            if (r, g, b) not in cache:
                cache[(r, g, b)] = to_day((r, g, b))
            px[xx, yy] = (*cache[(r, g, b)], a)
    im.save(dst)
    print("wrote", dst)


convert_png("public/levels/peninsula-bridge-east.png", "public/levels/peninsula-bridge-east-day.png")

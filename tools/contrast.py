#!/usr/bin/env python3
"""tools/contrast.py — interface-review audit: MEASURED contrast from entry.png.
Usage: python3 tools/contrast.py
For each pair, samples rendered pixels in a tight rect around the element:
bg = most frequent colour in the rect; fg = median of the 1% of pixels whose
luminance is furthest from the bg (stroke centres, not AA edges).
Prints the WCAG ratio between the SAMPLED colours.
Exits 1 if any text pair is below 4.5:1 (AA) or any large-text pair below 3:1.
"""
from PIL import Image
from collections import Counter
import sys

im = Image.open("entry.png").convert("RGB")
PX = im.load()


def lum(rgb):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    l1, l2 = sorted((lum(a), lum(b)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def hx(rgb):
    return "#%02x%02x%02x" % rgb


def measure(rect, light_on_dark):
    x0, y0, x1, y1 = rect
    pixels = []
    for y in range(y0, y1):
        for x in range(x0, x1):
            pixels.append(PX[x, y])
    bg = Counter((r >> 2, g >> 2, b >> 2) for r, g, b in pixels).most_common(1)[0][0]
    bg = (bg[0] * 4 + 2, bg[1] * 4 + 2, bg[2] * 4 + 2)
    bg_l = lum(bg)
    # 1% of pixels furthest in luminance from bg, on the fg side
    cands = [p for p in pixels if (lum(p) > bg_l) == light_on_dark]
    cands.sort(key=lambda p: abs(lum(p) - bg_l), reverse=True)
    take = cands[: max(1, len(cands) // 100)]
    take.sort()
    fg = take[len(take) // 2]
    return fg, bg


def measure_color(rect, target_hex, tol=30):
    """Lead-body check: median of rendered pixels near the design colour."""
    t = tuple(int(target_hex[i:i + 2], 16) for i in (1, 3, 5))
    x0, y0, x1, y1 = rect
    hits = []
    for y in range(y0, y1):
        for x in range(x0, x1):
            p = PX[x, y]
            if all(abs(p[i] - t[i]) <= tol for i in range(3)):
                hits.append(p)
    hits.sort()
    fg = hits[len(hits) // 2]
    bg = Counter((r >> 2, g >> 2, b >> 2) for y in range(y0, y1) for x in range(x0, x1) for r, g, b in [PX[x, y]]).most_common(1)[0][0]
    bg = (bg[0] * 4 + 2, bg[1] * 4 + 2, bg[2] * 4 + 2)
    return fg, bg


# [name, rect, light_on_dark, min ratio]
CHECKS = [
    ("masthead date gold on navy", (60, 20, 960, 78), True, 4.5),
    ("ticker white on navy", (16, 94, 1008, 112), True, 4.5),
    ("numbers value crimson on paper", (120, 121, 1008, 140), False, 4.5),
    ("numbers label on paper", (16, 142, 1008, 156), False, 4.5),
    ("timeline ink on tan", (16, 160, 1008, 178), False, 4.5),
    ("region bar white on blue", (16, 180, 295, 198), True, 3.0),
    ("region bar white on red", (295, 180, 481, 198), True, 3.0),
    ("region bar white on green", (481, 180, 729, 198), True, 3.0),
    ("region bar white on gold", (729, 180, 853, 198), True, 3.0),
    ("region bar white on purple", (853, 180, 946, 198), True, 3.0),
    ("region bar white on dark", (946, 180, 1008, 198), True, 3.0),
    ("lead headline navy on paper", (16, 322, 334, 340), False, 4.5),
    ("CONFIRMED badge white on green", (266, 296, 334, 312), True, 4.5),
    ("CLAIM badge white on red", (948, 304, 989, 316), True, 4.5),
    ("TODAY badge white on gold", (560, 654, 603, 666), True, 4.5),
    ("small headline navy on paper", (16, 514, 208, 540), False, 4.5),
    ("brief text ink on paper", (16, 790, 640, 980), False, 4.5),
    ("datecheck ink on cream", (680, 895, 1008, 980), False, 4.5),
    ("footer muted on paper", (16, 990, 1008, 1006), False, 4.5),
]

failed = 0
for name, rect, lod, minimum in CHECKS:
    fg, bg = measure(rect, lod)
    r = ratio(fg, bg)
    ok = r >= minimum
    failed += 0 if ok else 1
    print(f"{'PASS' if ok else 'FAIL'} {r:5.2f}:1  {name}  (sampled {hx(fg)} on {hx(bg)}, min {minimum}:1)")
# Lead body + source: targeted colour match (headline navy overlaps the generic darkest-1%).
for _name, _rect, _hex in [
    ("lead body #26241f on paper", (16, 342, 334, 374), "#26241f"),
    ("lead source muted #605c54 on paper", (16, 386, 334, 402), "#605c54"),
]:
    fg, bg = measure_color(_rect, _hex)
    r = ratio(fg, bg)
    ok = r >= 4.5
    failed += 0 if ok else 1
    print(f"{'PASS' if ok else 'FAIL'} {r:5.2f}:1  {_name}  (sampled {hx(fg)} on {hx(bg)}, min 4.5:1)")
print("contrast audit: ALL PASS" if failed == 0 else f"contrast audit: {failed} FAILING pair(s)")
sys.exit(0 if failed == 0 else 1)

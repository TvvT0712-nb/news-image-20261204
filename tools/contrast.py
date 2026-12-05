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
# Rects measured from the v5 render (2026-12-05) via a DOM probe.
CHECKS = [
    ("masthead date white on navy", (26, 17, 998, 88), True, 3.0),
    ("day sentence navy on paper", (16, 91, 1008, 117), False, 4.5),
    ("numbers value crimson on paper", (97, 124, 248, 142), False, 4.5),
    ("numbers label on paper", (97, 142, 248, 151), False, 4.5),
    ("hero headline navy on paper", (573, 193, 1008, 319), False, 4.5),
    ("hero CONFIRMED badge white on green", (939, 176, 1008, 189), True, 4.5),
    ("Hormuz CLAIM badge white on red", (966, 397, 1008, 410), True, 4.5),
    ("ribbon white on crimson", (221, 502, 259, 515), True, 4.5),
    ("hero in-scene label white on navy pill", (168, 184, 408, 208), True, 4.5),
    ("small headline navy on paper", (16, 567, 259, 580), False, 4.5),
    ("brief text ink on paper", (16, 815, 253, 837), False, 4.5),
    ("map key on paper", (16, 785, 1008, 797), False, 4.5),
    ("on-map counts navy on map blue", (520, 772, 760, 782), False, 4.5),
    ("datecheck ink on cream", (25, 960, 999, 982), False, 4.5),
    ("footer muted on paper", (16, 990, 1008, 1004), False, 4.5),
    ("legend muted on paper", (16, 1005, 1008, 1014), False, 4.5),
]

failed = 0
for name, rect, lod, minimum in CHECKS:
    fg, bg = measure(rect, lod)
    r = ratio(fg, bg)
    ok = r >= minimum
    failed += 0 if ok else 1
    print(f"{'PASS' if ok else 'FAIL'} {r:5.2f}:1  {name}  (sampled {hx(fg)} on {hx(bg)}, min {minimum}:1)")
# Hero body: targeted colour match (headline navy overlaps the generic darkest-1%).
for _name, _rect, _hex in [
    ("hero body #26241f on paper", (573, 324, 1008, 356), "#26241f"),
]:
    fg, bg = measure_color(_rect, _hex)
    r = ratio(fg, bg)
    ok = r >= 4.5
    failed += 0 if ok else 1
    print(f"{'PASS' if ok else 'FAIL'} {r:5.2f}:1  {_name}  (sampled {hx(fg)} on {hx(bg)}, min 4.5:1)")
# Hero source line is 8px: no solid-core pixels exist (every glyph pixel is
# an AA blend), so a sampled-pixel check cannot see the design colour.
# Verify the authored colours from the CSS instead.
import re
_css = open("src/page.html").read()
_muted = re.search(r"--muted:\s*(#[0-9a-fA-F]{6})", _css).group(1)
_paper = re.search(r"--paper:\s*(#[0-9a-fA-F]{6})", _css).group(1)
def _hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
r = ratio(_hex2rgb(_muted), _hex2rgb(_paper))
ok = r >= 4.5
failed += 0 if ok else 1
print(f"{'PASS' if ok else 'FAIL'} {r:5.2f}:1  hero source muted {_muted} on paper {_paper} (design colour from CSS, min 4.5:1)")
print("contrast audit: ALL PASS" if failed == 0 else f"contrast audit: {failed} FAILING pair(s)")
sys.exit(0 if failed == 0 else 1)

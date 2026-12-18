"""Generates the Lux Path 'LP' mosaic mark as inline SVG (10x10 grid, each cell split into 4 triangles)."""
import random

GRID = [
    "..........",
    ".LL.PPPPq.",
    ".LL.PPGGP.",
    ".LL.PPGGP.",
    ".LL.PPPPr.",
    ".LL.PP....",
    ".LL.PP....",
    ".LLLLLLLL.",
    ".LLLLLLLL.",
    "..........",
]
# triangles: 0 top, 1 right, 2 bottom, 3 left (meeting at cell centre)
def tri(x, y, k, s=10):
    cx, cy = x + s / 2, y + s / 2
    pts = {
        0: [(x, y), (x + s, y)],
        1: [(x + s, y), (x + s, y + s)],
        2: [(x + s, y + s), (x, y + s)],
        3: [(x, y + s), (x, y)],
    }[k]
    (ax, ay), (bx, by) = pts
    return f"M{ax:g} {ay:g}L{bx:g} {by:g}L{cx:g} {cy:g}Z"


def svg(mode="night", animate=False, seed=7, cls="lp-mark"):
    rnd = random.Random(seed)
    if mode == "night":
        board, empty, line = "#1B2440", "#222C4B", "#121A30"
        cols = {"L": ["#F3EADB", "#EDE2CF", "#F7F0E4"], "P": ["#C5603B", "#D06B44", "#E07A4F"],
                "G": ["#F2C14E", "#FFD467", "#F6D27A"]}
    else:
        board, empty, line = "#FBF7EF", "#F1E6CF", "#FBF7EF"
        cols = {"L": ["#1F2A44", "#26335A", "#1B2440"], "P": ["#C5603B", "#D06B44", "#B9562F"],
                "G": ["#F2C14E", "#FFD467", "#F6D27A"]}
    out = [f'<svg class="{cls}" viewBox="-2 -2 104 104" aria-hidden="true" focusable="false">',
           f'<rect x="-2" y="-2" width="104" height="104" rx="8" fill="{board}"/>',
           '<g class="lp-empty">']
    for r, row in enumerate(GRID):
        for c, ch in enumerate(row):
            if ch == ".":
                out.append(f'<rect x="{c*10+.6:g}" y="{r*10+.6:g}" width="8.8" height="8.8" rx="1" fill="{empty}"/>')
    out.append('</g>')
    out.append(f'<g class="lp-tiles" stroke="{line}" stroke-width=".7" stroke-linejoin="round">')
    i = 0
    for r, row in enumerate(GRID):
        for c, ch in enumerate(row):
            if ch == ".":
                continue
            keep = [0, 1, 2, 3]
            kind = ch
            if ch == "q":  # top-right chamfer: keep left + bottom
                keep, kind = [2, 3], "P"
            if ch == "r":  # bottom-right chamfer: keep left + top
                keep, kind = [0, 3], "P"
            for k in keep:
                fill = rnd.choice(cols[kind])
                style = ""
                if animate:
                    dx = rnd.uniform(-160, 160); dy = rnd.uniform(-120, 160); rot = rnd.uniform(-220, 220)
                    d = (r + c) * 0.045 + rnd.uniform(0, .35)
                    style = f' style="--dx:{dx:.0f}px;--dy:{dy:.0f}px;--r:{rot:.0f}deg;--d:{d:.2f}s"'
                g = ' data-g="1"' if kind == "G" else ""
                out.append(f'<path class="t t-{kind}"{g} d="{tri(c*10, r*10, k)}" fill="{fill}"{style}/>')
                i += 1
    out.append('</g></svg>')
    return "".join(out)


if __name__ == "__main__":
    import sys
    print(svg(sys.argv[1] if len(sys.argv) > 1 else "night"))

#!/usr/bin/env python3
"""Vector diagrams for §1.1, drawn from the same geometry in SVG and PDF."""
from itertools import combinations
from pathlib import Path

import matplotlib as mpl

mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle

ROOT = Path(__file__).resolve().parents[1]
NAVY, ORANGE, INK = "#10136B", "#D97757", "#141413"
WIDTH = 360
mpl.rcParams.update({
    "mathtext.fontset": "cm", "figure.facecolor": "white", "pdf.fonttype": 42,
    "svg.fonttype": "path", "svg.hashsalt": "abstract-algebra-1-1",
    "lines.solid_capstyle": "round",
})


def canvas(height):
    fig = plt.figure(figsize=(WIDTH / 72, height / 72))
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, WIDTH), ylim=(0, height), aspect="equal")
    ax.axis("off")
    return ax


def save(ax, name):
    web = ROOT / "public/figures/abstract-algebra"
    print_dir = ROOT / "print/abstract-algebra-figures"
    for folder in (web, print_dir):
        folder.mkdir(parents=True, exist_ok=True)
    ax.figure.savefig(web / f"{name}.svg", metadata={"Date": None})
    ax.figure.savefig(print_dir / f"{name}.pdf", metadata={"CreationDate": None})
    plt.close(ax.figure)


def label(ax, x, y, tex, size=16, color=INK):
    ax.text(x, y, f"${tex}$", ha="center", va="center", color=color, fontsize=size, zorder=6)


def powerset():
    ax = canvas(226)
    # Ranks are cardinalities. Each edge adds exactly one element.
    coords = {}
    for rank, height in enumerate((17, 78, 148, 209)):
        level = list(combinations((1, 2, 3), rank))
        for index, node in enumerate(level):
            coords[node] = (180 + 121 * (index - (len(level) - 1) / 2), height)
    chain = [(), (1,), (1, 2), (1, 2, 3)]
    covers = [(a, b) for a in coords for b in coords if len(b) == len(a) + 1 and set(a) < set(b)]
    assert len(coords) == 8 and len(covers) == 12
    # Leave a gap around each mathematical label. At crossings, a narrow white
    # bridge makes the edge continuing through the crossing unambiguous.
    for a, b in covers:
        x0, y0 = coords[a]
        x1, y1 = coords[b]
        dx, dy = x1 - x0, y1 - y0
        shift = 14 * dx / dy
        xs, ys = (x0 + shift, x1 - shift), (y0 + 14, y1 - 14)
        highlight = a in chain and b in chain
        ax.plot(xs, ys, color="white", lw=5)
        ax.plot(xs, ys, color=ORANGE if highlight else NAVY, lw=2.7 if highlight else 1.4)
    for node, (x, y) in coords.items():
        tex = r"\{" + ",".join(map(str, node)) + r"\}" if node else r"\emptyset"
        label(ax, x, y, tex, size=17, color=NAVY)
    save(ax, "powerset")


def intervals():
    ax = canvas(208)
    origin, scale = 206, 130
    # Each row has the very same real coordinate scale. Mark the common
    # limiting endpoints outside all finite intervals.
    for sign in (-1, 1):
        pos = origin + sign * scale
        ax.plot((pos, pos), (27, 185), color=INK, lw=.7)
        label(ax, pos, 11, str(sign), size=15)
    for i, n in enumerate((1, 2, 4, 8)):
        y = 180 - 39 * i
        label(ax, 29, y, f"n={n}", size=15)
        radius = scale * (1 - 1/n)
        if n == 1:
            label(ax, origin, y + 16, "0", size=14)
            ax.add_patch(Circle((origin, y), 3.5, color=NAVY))
            continue
        ax.plot((origin - radius, origin + radius), (y, y), color=NAVY, lw=2)
        for sign in (-1, 1):
            x = origin + sign * radius
            ax.add_patch(Circle((x, y), 3.4, color=NAVY))
            label(ax, x + (4 if sign < 0 else 0), y + 17, ("-" if sign < 0 else "") + rf"\frac{{{n-1}}}{{{n}}}", size=16)
    y = 27
    label(ax, 29, y, r"\bigcup_n\,I_n", size=15)
    ax.plot((origin - scale, origin + scale), (y, y), color=ORANGE, lw=2.8)
    for sign in (-1, 1):
        ax.add_patch(Circle((origin + sign * scale, y), 3.7, facecolor="white",
                            edgecolor=ORANGE, lw=2, zorder=4))
    save(ax, "intervals")


if __name__ == "__main__":
    powerset()
    intervals()

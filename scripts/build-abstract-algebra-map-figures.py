#!/usr/bin/env python3
"""Render the finite mappings in §1.2 from a common SVG/PDF drawing."""
from pathlib import Path
from runpy import run_path

# Share the §1.1 palette, Computer Modern labels and vector export settings.
style = run_path(str(Path(__file__).with_name("build-abstract-algebra-figures.py")))
canvas, label, save = (style[k] for k in ("canvas", "label", "save"))
NAVY, ORANGE = style["NAVY"], style["ORANGE"]
style["mpl"].rcParams["svg.hashsalt"] = "abstract-algebra-1-2"
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch


def capsule(ax, x, low, high, radius, color=NAVY, weight=1.25):
    ax.add_patch(FancyBboxPatch(
        (x-radius, low-radius), 2*radius, high-low+2*radius,
        boxstyle=f"round,pad=0,rounding_size={radius}", edgecolor=color,
        linewidth=weight, facecolor="none"))


def arrow(ax, start, end, color=NAVY):
    ax.add_patch(FancyArrowPatch(
        start, end, arrowstyle="-|>", mutation_scale=14, lw=1.8,
        color=color, shrinkA=6, shrinkB=7, zorder=4))


def dot(ax, x, y, color=NAVY, hollow=False):
    ax.add_patch(Circle((x, y), 3.6, edgecolor=color, lw=1.6,
                        facecolor="white" if hollow else color, zorder=5))


def headers(ax, coords):
    for x, name in coords:
        label(ax, x, 188, name, size=19, color=NAVY)


def fibers():
    ax = canvas(205)
    headers(ax, [(73, "A"), (180, "f"), (287, "B")])
    capsule(ax, 73, 42, 134, 33)
    capsule(ax, 287, 42, 134, 33)
    capsule(ax, 73, 42, 88, 22, ORANGE, 1.6)
    for name, y, color in [("1", 134, NAVY), ("2", 88, ORANGE), ("3", 42, ORANGE)]:
        label(ax, 64, y, name, 18)
        dot(ax, 83, y, color)
    for name, y, color in [("a", 134, NAVY), ("b", 88, ORANGE), ("c", 42, ORANGE)]:
        label(ax, 296, y, name, 19)
        dot(ax, 277, y, color, hollow=(name == "c"))
    arrow(ax, (83, 134), (277, 134))
    arrow(ax, (83, 88), (277, 88), ORANGE)
    arrow(ax, (83, 42), (277, 83), ORANGE)
    save(ax, "fibers")


def composite():
    ax = canvas(205)
    headers(ax, [(44, "A"), (112, "f"), (180, "B"), (248, "g"), (316, "C")])
    capsule(ax, 44, 88, 134, 33)
    capsule(ax, 180, 42, 134, 33)
    capsule(ax, 316, 88, 134, 33)
    for y, source, middle, target in [(134, "1", "a", "u"), (88, "2", "b", "v")]:
        label(ax, 35, y, source, 18)
        dot(ax, 54, y)
        label(ax, 180, y, middle, 19)
        label(ax, 325, y, target, 19)
        dot(ax, 306, y)
        arrow(ax, (54, y), (172, y))
        arrow(ax, (188, y), (306, y))
    label(ax, 180, 42, "c", 19, ORANGE)
    arrow(ax, (188, 42), (306, 84), ORANGE)
    save(ax, "composite")


if __name__ == "__main__":
    fibers()
    composite()

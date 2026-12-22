#!/usr/bin/env python3
"""Two Gaussian lattice constructions for §4.7, in SVG and PDF."""
from math import atan2, cos, pi, sin, sqrt
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Circle, FancyArrowPatch, Polygon

style = run_path(str(Path(__file__).with_name("build-abstract-algebra-figures.py")))
canvas, label, save = (style[key] for key in ("canvas", "label", "save"))
NAVY, ORANGE, INK = (style[key] for key in ("NAVY", "ORANGE", "INK"))
style["mpl"].rcParams["svg.hashsalt"] = "abstract-algebra-a08"


def norm(z):
    return z.real**2 + z.imag**2


def ring(ax, pos, color):
    ax.add_patch(Circle(pos, 9, ec=color, fc="white", lw=1.3, zorder=4))


def division():
    a, b, q = 7 + 4j, 3 + 1j, 2 + 1j
    w, r = a * b.conjugate() / norm(b), a - b * q
    assert w == 2.5 + .5j and r == 2 - 1j and norm(r) == norm(b) / 2
    ax = canvas(228)

    def pt(z):
        return 112 + 156 * (z.real - w.real), 113 + 156 * (z.imag - w.imag)

    def line(z, u, color=NAVY, lw=1.1):
        ax.plot(*zip(pt(z), pt(u)), lw=lw, color=color)

    corners = [2, 3, 3 + 1j, q]
    assert all(norm(z - w) == .5 for z in corners)
    for z, u in zip(corners, corners[1:] + corners[:1]):
        line(z, u)
        line(z, w, "#8789B5", .85)
    # Projections of the selected half-diagonal onto the coordinate directions.
    line(q, w, ORANGE, 2.4)
    line(q, w + .5j, ORANGE, 1.8)
    line(w + .5j, w, ORANGE, 1.8)
    ax.plot([104, 104, 112], [191, 183, 183], color=ORANGE, lw=1.1)
    for x, y in [(77, 174), (126, 153)]:
        label(ax, x, y, r"\frac{1}{2}", 18)
    ring(ax, pt(q), ORANGE)
    for z in corners:
        ax.add_patch(Circle(pt(z), 4.2, color=NAVY, zorder=5))
    ax.add_patch(Circle(pt(w), 4.6, color=INK, zorder=5))
    label(ax, 112, 90, "w", 19)
    for x, y, text in [(34, 16, "2"), (190, 16, "3"), (190, 212, "3+i"),
                       (38, 214, "q=2+i")]:
        label(ax, x, y, text, 17, NAVY)
    label(ax, 285, 192, r"w=\frac{7+4i}{3+i}", 21)
    label(ax, 298, 149, r"=\frac{5}{2}+\frac{1}{2}i", 21)
    label(ax, 285, 99, r"|w-q|^2=\frac{1}{2}", 20, NAVY)
    label(ax, 285, 54, "r=2-i", 18)
    label(ax, 285, 24, "N(r)=5", 18)
    save(ax, "gaussian-division")


def five():
    ax = canvas(302)
    scale, centre = 52, (180, 150)

    def pt(z):
        return centre[0] + scale * z.real, centre[1] + scale * z.imag

    for k in (-2, -1, 1, 2):
        for unit in (1, 1j):
            ax.plot(*zip(pt(unit * (k - 2.2j)), pt(unit * (k + 2.2j))),
                    lw=.65, color="#CACBDE")
    for start, end in ((-2.84, 2.84), (-2.7j, 2.56j)):
        ax.add_patch(FancyArrowPatch(pt(start), pt(end), arrowstyle="-|>",
                                     mutation_scale=10, color=INK, lw=.9))
    label(ax, 339, 150, "a", 17)
    label(ax, 180, 289, "b", 17)
    ax.add_patch(Circle(centre, scale * sqrt(5), fc="none", ec=INK, lw=1.1))

    # Each arrow subtends one positive quarter turn.  They connect different
    # pairs to keep the two arcs disjoint at the same radius.
    for start, color in [(2 + 1j, NAVY), (-1 - 2j, ORANGE)]:
        angle = atan2(start.imag, start.real)
        points = []
        for k in range(61):
            t = angle + k * pi / 120
            points.append(pt(1.86 * complex(cos(t), sin(t))))
        ax.plot(*zip(*points[:-2]), lw=1.65, color=color)
        ax.add_patch(FancyArrowPatch(points[-4], points[-1], arrowstyle="-|>",
                                     mutation_scale=13, color=color, lw=1.65,
                                     shrinkA=0, shrinkB=0))

    def number(z):
        real, imag = int(z.real), int(z.imag)
        coef = "" if abs(imag) == 1 else str(abs(imag))
        return f"{real}{'+' if imag > 0 else '-'}{coef}i"

    all_points = set()
    for base, color in [(2 + 1j, NAVY), (2 - 1j, ORANGE)]:
        for k in range(4):
            z = (1j ** k) * base
            assert norm(z) == 5 and z not in all_points
            all_points.add(z)
            x, y = pt(z)
            if z == base:
                ring(ax, (x, y), color)
            if color == NAVY:
                ax.add_patch(Circle((x, y), 4.7, color=color, zorder=5))
            else:
                ax.add_patch(Polygon([(x - 6, y), (x, y - 6), (x + 6, y), (x, y + 6)],
                                     color=color, zorder=5))
            if abs(z.real) == 2:
                x += 40 if z.real > 0 else -40
            else:
                y += 23 if z.imag > 0 else -23
            label(ax, x, y, number(z), 17, NAVY if color == NAVY else INK)
    assert all_points == {a + 1j*b for a in range(-2, 3) for b in range(-2, 3)
                          if a*a + b*b == 5}
    save(ax, "gaussian-five")


if __name__ == "__main__":
    division()
    five()

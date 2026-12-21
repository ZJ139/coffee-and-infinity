#!/usr/bin/env python3
"""Orthographic illustrations for §§3.1–3.2. Run with NumPy and Matplotlib."""
from pathlib import Path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, pi, linspace

mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Circle

ROOT = Path(__file__).resolve().parents[1]
INK, BLUE, ORANGE = "#141413", "#10136B", "#D97757"
MESH, EDGE, FAINT = "#8f93bc", "#494e93", "#cfd1e3"
mpl.rcParams.update({
    "font.size": 16, "mathtext.fontset": "cm", "figure.facecolor": "white",
    "svg.hashsalt": "dg-surfaces", "svg.fonttype": "path", "pdf.fonttype": 42,
    "path.simplify": False, "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round",
})


def sheet():
    fig = plt.figure(figsize=(466/72, 222/72))
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, 466), ylim=(0, 222), aspect="equal")
    ax.axis("off")
    return ax


def save(ax, name):
    ax.figure.canvas.draw()
    for artist in (*ax.lines, *ax.patches, *ax.texts):
        rect = artist.get_window_extent().transformed(ax.transData.inverted())
        assert rect.x0 > 1 and rect.y0 > 1 and rect.x1 < 465 and rect.y1 < 221, (name, rect)
    for ext, folder, meta in (
        ("svg", "public/figures/differential-geometry", {"Date": None}),
        ("pdf", "print/differential-geometry-figures", {"CreationDate": None}),
    ):
        (ROOT/folder).mkdir(parents=True, exist_ok=True)
        ax.figure.savefig(ROOT/folder/f"{name}.{ext}", metadata=meta)
    plt.close(ax.figure)


def projection(center, scale, azimuth=0., elevation=0.):
    # Orthonormal rows preserve the scale in the viewing plane.
    a, e = azimuth, elevation
    axes = array([[cos(a), sin(a), 0], [-sin(a)*sin(e), cos(a)*sin(e), cos(e)]])
    assert np.allclose(axes @ axes.T, np.eye(2))
    return lambda p: center + scale * (axes @ p)


def label(ax, p, tex, color=INK, size=16):
    ax.text(*p, "$"+tex+"$", ha="center", va="center", color=color, fontsize=size, zorder=10)


def line(ax, points, color=MESH, width=.8, z=2):
    ax.plot(*array(points).T, color=color, lw=width, zorder=z)


def highlight(ax, points, color, width=2.3):
    line(ax, points, "white", width+1.8, 4)
    line(ax, points, color, width, 5)


def dot(ax, p, color=INK):
    ax.add_patch(Circle(p, radius=3., facecolor=color, edgecolor="white", lw=.8, zorder=9))


def arrow(ax, origin, tip, color=INK, width=1., size=10):
    ax.add_patch(FancyArrowPatch(origin, tip, arrowstyle="-|>", lw=width,
                                 mutation_scale=size, shrinkA=0, shrinkB=0, color=color, zorder=7))


def saddle(u, v):
    return array([u, v, (u*u-v*v)/2])


def chart():
    ax = sheet()
    left = projection([99, 111], 75, 0., pi/2)
    right = projection([345, 111], 75, .62, 1.02)
    for view, surface in ((left, lambda u, v: (u, v, 0.)), (right, saddle)):
        for swap, color, name in ((False, BLUE, "u"), (True, ORANGE, "v")):
            def path(t, k):
                return view(surface(k, t) if swap else surface(t, k))

            for k in linspace(-1, 1, 9):
                if k != 0:
                    boundary = abs(k) == 1.
                    line(ax, [path(t, k) for t in linspace(-1, 1, 29)],
                         EDGE if boundary else MESH, 1.15 if boundary else .72)
            highlight(ax, [path(t, 0.) for t in linspace(-1, 1, 45)], color)
            arrow(ax, path(.94, 0.), path(1., 0.), color, 1.55, 12)
            label(ax, path(1., 0.) + ([12, 0] if name == "u" else [0, 14]), name, color)
        dot(ax, view(surface(0., 0.)))
    label(ax, [36, 202], "D")
    label(ax, [270, 202], "S")
    arrow(ax, [201, 111], [232, 111], width=1.2, size=12)
    label(ax, [217, 126], r"\mathbf{r}")
    save(ax, "surface-chart")


def radial(theta, radius, height):
    return array([radius*cos(theta), radius*sin(theta), height])


def globe(ax, center, scale, azimuth, elevation):
    view = projection(center, scale, azimuth, elevation)

    def sphere(theta, phi):
        p = radial(theta, cos(phi), sin(phi))
        assert np.isclose(p @ p, 1.)
        return view(p)

    ax.add_patch(Circle(center, radius=scale, ec=EDGE, fc="#fafaff", lw=1.1, zorder=1))
    for theta in azimuth+linspace(-pi, pi, 13)[:-1]:
        edge = MESH if sin(theta-azimuth) < 0 else FAINT
        line(ax, [sphere(theta, s) for s in linspace(-pi/2, pi/2, 41)], edge, .65)
    for phi in linspace(-pi/2, pi/2, 7)[1:-1]:
        for half, color in ((-pi, MESH), (0, FAINT)):
            line(ax, [sphere(t+azimuth, phi) for t in linspace(half, half+pi, 41)],
                 EDGE if phi == 0. else color, 1.1 if phi == 0. else .65)
    return view, sphere


def seams():
    ax = sheet()
    a, e = -.69, .30
    cyl = projection([109, 104], 62, a, e)
    for h in linspace(-1.13, 1.13, 7):
        for half in (-pi, 0.):
            edge = h == 0 or abs(h) == 1.13
            color = EDGE if edge else (MESH if half else FAINT)
            line(ax, [cyl(radial(t+a, 1., h)) for t in linspace(half, half+pi, 41)],
                 color, 1.1 if edge else .65)
    for t in linspace(-pi, pi, 13)[:-1]:
        edge = t == -pi or t == 0
        line(ax, [cyl(radial(t+a, 1., h)) for h in (-1.13, 1.13)],
             EDGE if edge else (MESH if t < 0 else FAINT), 1.1 if edge else .65)
    ends = [cyl([-1, 0, h]) for h in (-1.13, 1.13)]
    highlight(ax, ends, ORANGE, 2.55)
    label(ax, [113, 205], r"u=\pm\pi", ORANGE)
    line(ax, [ends[1]+[0., 3.], [ends[1][0], 198], [81, 204]], ORANGE, 1., 5)
    _, sphere = globe(ax, [350, 108], 78, a, e)
    seam = [sphere(pi, s) for s in linspace(-pi/2, pi/2, 71)]
    highlight(ax, seam, ORANGE, 2.55)
    for p, name, delta in ((seam[0], "S", [0, -14]), (seam[-1], "N", [0, 15])):
        dot(ax, p, ORANGE)
        label(ax, p+delta, name)
    label(ax, [251, 161], r"\theta=\pm\pi", ORANGE)
    line(ax, [[247, 149], sphere(pi, .30)-[3., 0]], ORANGE, 1., 5)
    save(ax, "coordinate-seams")


def ruled():
    ax = sheet()
    rev = projection([112, 111], 51, 0., .265)
    screw = projection([352, 111], 42, 0., .238)

    def meridian(u, v):
        p = radial(u, np.hypot(1., v), v)
        assert np.isclose(p[0]**2+p[1]**2-p[2]**2, 1.)
        return rev(p)

    def helix(u, v):
        p = radial(v, u, v/2)
        assert np.allclose(np.cross([cos(v), sin(v), 0], [-u*sin(v), u*cos(v), .5]),
                           [.5*sin(v), -.5*cos(v), u])
        return screw(p)

    for u in linspace(-pi, pi, 17)[:-1]:
        edge = u == -pi or u == 0.
        line(ax, [meridian(u, v) for v in linspace(-1.4, 1.4, 29)],
             EDGE if edge else (MESH if u < 0 else FAINT), 1.12 if edge else .7)
    for v in linspace(-1.4, 1.4, 9):
        for start in (-pi, 0):
            edge = abs(v) == 1.4
            line(ax, [meridian(t, v) for t in linspace(start, start+pi, 43)],
                 EDGE if edge else (MESH if start else FAINT), 1.12 if edge else .7)
    highlight(ax, [meridian(t, 0.) for t in linspace(-pi, pi, 97)], BLUE)
    highlight(ax, [meridian(-1., v) for v in linspace(-1.4, 1.4, 43)], ORANGE)
    dot(ax, meridian(-1., 0.))
    label(ax, [33, 100], "u", BLUE, 18)
    label(ax, [192, 206], "v", ORANGE, 18)
    for u in linspace(-2., 2., 9):
        edge = abs(u) == 2. or u == 0.
        line(ax, [helix(u, v) for v in linspace(-4., 4., 71)],
             EDGE if edge else MESH, 1.15 if edge else .67)
    for v in linspace(-4., 4., 33):
        line(ax, [helix(-2., v), helix(2., v)], EDGE if abs(v) == 4. else MESH,
             1.12 if abs(v) == 4. else .67)
    highlight(ax, [helix(1.5, v) for v in linspace(-4., 4., 121)], ORANGE)
    highlight(ax, [helix(-2., 0.), helix(2., 0.)], BLUE)
    dot(ax, helix(1.5, 0.))
    label(ax, [448, 111], "u", BLUE, 18)
    label(ax, [255, 180], "v", ORANGE, 18)
    save(ax, "revolution-helicoid")


def plane(ax, view, side, z):
    points = [view([side*x, side*y, z]) for x, y in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    ax.fill(*array(points).T, color=BLUE, alpha=.055, zorder=3)
    line(ax, points+[points[0]], BLUE, .92, 3)


def tangent():
    ax = sheet()
    view = projection([143, 111], 76, .60, .74)
    plane(ax, view, 1.23, 0.)
    for swap, color, name in ((False, BLUE, "u"), (True, ORANGE, "v")):
        for k in linspace(-1.04, 1.04, 9):
            points = [view(saddle(k, t) if swap else saddle(t, k)) for t in linspace(-1.04, 1.04, 33)]
            if k == 0.:
                highlight(ax, points, color, 1.85)
            else:
                line(ax, points, EDGE if abs(k)==1.04 else MESH, .78)
    origin = view([0., 0., 0.])
    for v, name, color, offset in (
        ([1, 0, 0], r"\mathbf{r}_u", BLUE, [28, -10]),
        ([0, 1, 0], r"\mathbf{r}_v", ORANGE, [18, 27]),
        ([0, 0, 1], r"\mathbf{n}", INK, [11, -2]),
    ):
        line(ax, [origin, view(v)], "white", 3.6, 6)
        arrow(ax, origin, view(v), color, 1.65, 13)
        label(ax, view(v)+offset, name, color)
    dot(ax, origin)
    ax.add_patch(Circle(origin+[0, -20], radius=6.8, fc="white", ec="none", zorder=8))
    label(ax, origin+[0, -19], "p")
    center = array([375., 111.])
    arrow(ax, center-[73, 0], center+[68, 0])
    arrow(ax, center-[0, 77], center+[0, 83])
    label(ax, [455, 111], "t")
    label(ax, [375, 205], "z")
    for sign, color in ((1, BLUE), (-1, ORANGE)):
        t = linspace(-1.4, 1.4, 67)
        line(ax, center+47*np.c_[t, sign*t*t/2], color, 2.15)
        label(ax, [423, 111+74*sign], ("-" if sign < 0 else "")+r"\frac{t^2}{2}", color, 19)
    dot(ax, center)
    save(ax, "tangent-frame")


def comparison():
    ax = sheet()
    view, _ = globe(ax, [111, 85], 63, .62, .355)
    p = view([0., 0., 1.])
    plane(ax, view, 1.16, 1.)
    dot(ax, p)
    label(ax, p+[0, 15], "N")
    label(ax, [180, 190], "z=1", BLUE)
    cone = projection([351, 111], 70, .33, .28)
    for sign in (-1, 1):
        for radius in (1/3, 2/3, 1.):
            line(ax, [cone(radial(t, radius, sign*radius)) for t in linspace(0., 2*pi, 81)],
                 EDGE if radius==1. else MESH, 1.05 if radius==1. else .67)
    for t in linspace(0, 2*pi, 17)[:-1]:
        line(ax, [cone(radial(t, sign, sign)) for sign in (-1, 1)], FAINT, .8)
    directions = array([[1, 0, 1], [0, 1, 1], [-1, 0, 1]])
    assert np.isclose(abs(np.linalg.det(directions)), 2.)
    for v, name, offset in zip(directions, "ABC", [[15, 0], [0, 11], [-15, 0]]):
        assert v[0]**2+v[1]**2 == v[2]**2
        highlight(ax, [cone(-v), cone(v)], ORANGE, 2.1)
        dot(ax, cone(v), ORANGE)
        label(ax, cone(v)+offset, name)
    origin = cone([0., 0., 0.])
    dot(ax, origin)
    label(ax, origin+[21, 0], "O")
    save(ax, "pole-cone")


if __name__ == "__main__":
    chart()
    seams()
    ruled()
    tangent()
    comparison()

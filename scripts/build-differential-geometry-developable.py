#!/usr/bin/env python3
"""Local isometry, Mercator projection and ruled surfaces, §§3.5–3.6."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, pi, linspace

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, line, label, arrow, dot, highlight, projection, radial = (
    style[key] for key in ("sheet", "save", "line", "label", "arrow", "dot",
                           "highlight", "projection", "radial")
)
INK, BLUE, ORANGE, MESH, EDGE, FAINT = (
    style[key] for key in ("INK", "BLUE", "ORANGE", "MESH", "EDGE", "FAINT")
)
mpl.rcParams["svg.hashsalt"] = "dg-developable"


def fill(ax, path, color=BLUE, alpha=.04, z=1):
    ax.fill(*array(path).T, fc=color, ec="none", alpha=alpha, zorder=z)


def tube(ax, view, azimuth, heights, radius=lambda v: 1., divisions=16, offset=0.):
    # For the cone z=r the apparent contour solves sin(u−azimuth) = −tan(elevation).
    lo, hi = heights[0], heights[-1]

    def point(u, v):
        return view(radial(u, radius(v), v))

    for v in heights:
        if radius(v) == 0:
            continue
        for begin, end in ((-pi+offset, -offset), (-offset, pi+offset)):
            rim = v in (lo, hi)
            color = (EDGE if rim else MESH) if begin < -pi/2 else (MESH if rim else FAINT)
            line(ax, [point(a+azimuth, v) for a in linspace(begin, end, 65)],
                 color, 1.1 if rim else .72)
    for u in linspace(-pi, pi, divisions+1)[:-1]:
        edge = np.isclose(u, -pi+offset) or np.isclose(u, -offset)
        line(ax, [point(u+azimuth, v) for v in (lo, hi)],
             EDGE if edge else MESH if -pi+offset < u < -offset else FAINT, 1.1 if edge else .72)
    return point


def isometry():
    ax = sheet()
    flat = lambda x, y: array([133., 111.]) + 32*array([x, y])
    fill(ax, [flat(x, y) for x, y in ((-pi, -pi/2), (pi, -pi/2), (pi, pi/2), (-pi, pi/2))])
    heights = linspace(-pi/2, pi/2, 7)
    for y in heights:
        line(ax, [flat(-pi, y), flat(pi, y)], EDGE if y in (-pi/2, pi/2) else MESH)
    for x in linspace(-pi, pi, 13):
        line(ax, [flat(x, -pi/2), flat(x, pi/2)], BLUE if abs(x) == pi else MESH,
             2 if abs(x) == pi else .75)
    highlight(ax, [flat(x, x/3) for x in (-pi, pi)], ORANGE, 2.6)
    for x, name, side in ((-pi, "-", -1), (pi, "+", 1)):
        dot(ax, flat(x, 0.), BLUE)
        label(ax, flat(x, 0.) + [16*side, 0], "A_"+name, BLUE, 15)
        label(ax, flat(x, -pi/2) - [0, 14], r"-\pi" if x < 0 else r"\pi")
    label(ax, [133, 186], r"y=\frac{x}{3}", ORANGE, 18)
    label(ax, [133, 42], "0")
    arrow(ax, [271, 111], [303, 111], width=1.25, size=12)
    a = -pi/3
    roll = tube(ax, projection([381., 111.], 49., a, .155), a, heights, divisions=12)
    assert np.allclose(roll(-pi, 0.), roll(pi, 0.))
    assert not np.allclose(roll(-pi, -pi/3), roll(pi, pi/3))
    highlight(ax, [roll(pi, h) for h in (-pi/2, pi/2)], BLUE, 2.1)
    # The full helix including the far side is traced on a transparent surface.
    highlight(ax, [roll(x, x/3) for x in linspace(-pi, pi, 221)], ORANGE, 2.6)
    p = roll(pi, 0.)
    dot(ax, p, BLUE)
    line(ax, [p-[4, 0], p-[32, 0]], "white", 3, 6)
    line(ax, [p-[4, 0], p-[32, 0]], BLUE, .85, 7)
    label(ax, p-[42, 0], "A", BLUE)
    save(ax, "isometry-cylinder")


def mercator():
    ax = sheet()
    # Project the visible hemisphere orthographically, looking from (1,0,0).
    globe = projection([96., 113.], 86., pi/2, 0.)
    origin = array([331., 113.])
    left = lambda u, v: globe(radial(u, cos(v), sin(v)))
    right = lambda u, v: origin + 55*array([u, np.arcsinh(np.tan(v))])
    latitudes = np.arange(-2, 3)*pi/6
    longitudes = np.arange(-3, 4)*pi/6
    assert np.allclose(np.arcsinh(np.tan(latitudes)), np.log(np.tan(pi/4+latitudes/2)))
    assert np.allclose(np.diff([right(u, 0)[0] for u in longitudes]), 55*pi/6)
    for project in (left, right):
        cap = pi/2 if project is left else pi/3
        for u in longitudes:
            edge = abs(u) == pi/2
            line(ax, [project(u, v) for v in linspace(-cap, cap, 101)],
                 EDGE if edge else MESH, 1.1 if edge else .8)
        for k, v in enumerate(latitudes):
            line(ax, [project(u, v) for u in linspace(-pi/2, pi/2, 81)],
                 EDGE if k in (0, 2, 4) else MESH, 1.1 if k in (0, 2, 4) else .8)
            if project is right:
                label(ax, project(pi/2, v)+[23, 0], str((k-2)*30)+r"^\circ", size=14)
        # Follow two adjoining 30° by 30° cells through the projection.
        for k, color in enumerate((BLUE, ORANGE)):
            lower, upper = latitudes[2+k:4+k]
            frame = [project(0., lower), project(pi/6, lower)]
            frame.extend(project(pi/6, v) for v in linspace(lower, upper, 35))
            frame.extend((project(0., upper), project(0., lower)))
            fill(ax, frame, color, .16)
            line(ax, frame, color, 1.65, 4)
    arrow(ax, [198, 113], [227, 113], width=1.25, size=12)
    for u, name in ((-pi/2, "-90"), (0., "0"), (pi/2, "90")):
        label(ax, right(u, -pi/3)-[0, 14], name+r"^\circ", size=14)
    label(ax, [331, 201], r"x=u,\quad y=\log\tan(\frac{\pi}{4}+\frac{v}{2})", BLUE, 15)
    save(ax, "conformal-mercator")


def rulings():
    ax = sheet()
    a = pi/3
    cyl = projection([93., 119.], 61., a, .34)
    tube(ax, cyl, a, linspace(-1., 1., 9))
    saddle = projection([342., 116.], 62., -.79, .67)
    for u in linspace(-.8, .8, 11):
        line(ax, [saddle([u, v, u*v]) for v in (-1., 1.)], EDGE if abs(u) == .8 else MESH)
    for v in linspace(-1., 1., 13):
        line(ax, [saddle([u, v, u*v]) for u in (-.8, .8)], EDGE if abs(v) == 1. else MESH)
    for view in (cyl, saddle):
        cylinder = view is cyl
        p = lambda v: array([1., 0., v]) if cylinder else array([0., v, 0.])
        rv = p(1.) - p(0.)
        for v in (-.5, .5):
            ru = array([0., 1., 0.]) if cylinder else array([1., 0., v])
            normal = np.cross(ru, rv)
            assert np.allclose(normal, [1., 0., 0.] if cylinder else [-v, 0., 1.])
            normal /= np.linalg.norm(normal)
            patch = [view(p(v)+i*.47*ru+j*.24*rv) for i, j in
                     ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            fill(ax, patch, "white", .76, 3)
            fill(ax, patch, BLUE, .14, 3)
            line(ax, patch+[patch[0]], EDGE, 1.1, 3)
            tip = view(p(v) + (1.12 if cylinder else .84)*normal)
            line(ax, [view(p(v)), tip], "white", 3.8, 6)
            arrow(ax, view(p(v)), tip, BLUE, 1.95, 12)
            dot(ax, view(p(v)), INK)
            label(ax, tip+([14, -4] if cylinder else [-14 if v > 0 else 14, 9]),
                  r"\mathbf{n}_" + ("+" if v > 0 else "-"), BLUE, 15)
        highlight(ax, [view(p(v)) for v in (-1., 1.)], ORANGE)
    label(ax, [108, 17], r"\mathbf{n}_-=\mathbf{n}_+", BLUE)
    label(ax, [342, 17], r"\mathbf{n}_-\ne\mathbf{n}_+", BLUE)
    save(ax, "developable-rulings")


def tangent():
    ax = sheet()
    a = -pi/4
    tube(ax, projection([74., 121.], 49., a, .34), a, linspace(-1.35, 1.35, 8))
    cone = projection([224., 72.], 66., a, np.arctan(sin(pi/8)))
    tube(ax, cone, a, linspace(0., 1., 7), lambda v: v, offset=pi/8)
    dot(ax, cone([0., 0., 0.]), ORANGE)
    # r(u,v) = c(u) + v c'(u), on one side of the edge v=0.
    view = projection([380., 100.6], 28.5, .90, .96)
    limit = 1.5*pi

    def point(u, v):
        c = array([cos(u), sin(u), u])
        dc = array([-sin(u), cos(u), 1.])
        return view(c+v*dc)

    for u in linspace(-limit, limit, 49):
        line(ax, [point(u, 0.), point(u, 1.8)], EDGE if abs(u) == limit else MESH, .78)
    for v in linspace(.3, 1.8, 6):
        line(ax, [point(u, v) for u in linspace(-limit, limit, 181)], EDGE if v == 1.8 else FAINT,
             1.16 if v == 1.8 else .63)
    highlight(ax, [point(u, 0.) for u in linspace(-limit, limit, 261)], ORANGE)
    for x, k in ((74, "1"), (224, "2"), (380, "3")):
        label(ax, [x, 16], "("+k+")", BLUE, 16)
    save(ax, "developable-tangent")


if __name__ == "__main__":
    isometry()
    mercator()
    rulings()
    tangent()

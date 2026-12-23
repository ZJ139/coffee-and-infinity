#!/usr/bin/env python3
"""Fixed and moving axes, and the oriented boundary of a spherical patch, §§7.3–7.4."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from matplotlib.patches import Circle
from numpy import array, cos, linspace, pi, sin

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, line, label, dot, arrow = (style[k] for k in (
    "sheet", "save", "line", "label", "dot", "arrow"))
BLUE, ORANGE, MESH, EDGE, INK = (style[k] for k in (
    "BLUE", "ORANGE", "MESH", "EDGE", "INK"))
mpl.rcParams["svg.hashsalt"] = "dg-frames"


def export(ax, name):
    ax.figure.canvas.draw()
    boxes = [artist.get_window_extent() for artist in ax.texts]
    for i, box in enumerate(boxes):
        assert all(not box.overlaps(other) for other in boxes[i+1:]), name
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines()) + "\n")


def polar(t):
    return array([cos(t), sin(t)])


def plane():
    ax = sheet()
    theta, r, length = 3*pi/8, 114, 45
    for moving, x in enumerate((46, 278)):
        o = array([x, 38])
        a, b = o + r*polar(0), o + r*polar(theta)
        line(ax, [a, o, b], MESH, 1.25)
        line(ax, [o + r*polar(t) for t in linspace(0, theta, 121)], EDGE, 1.5)
        line(ax, [o + 34*polar(t) for t in linspace(0, theta-.13, 60)], INK, 1.1)
        arrow(ax, o+34*polar(theta-.18), o+34*polar(theta), INK, 1., 10)
        label(ax, o+50*polar(theta/2), r"\theta", INK, 18)
        dot(ax, o)
        label(ax, o-[13, 12], "O", INK, 17)
        label(ax, o+[r/2, -13], "r", INK, 18)
        for point, t in ((a, 0.), (b, theta)):
            u, v = polar(moving*t), polar(moving*t+pi/2)
            assert np.allclose([u@u, u@v, v@v, np.linalg.det([u, v])], [1, 0, 1, 1])
            for direction, color, tag in ((u, BLUE, "e_1" if moving else "i"),
                                          (v, ORANGE, "e_2" if moving else "j")):
                tip = point + length*direction
                line(ax, [point, tip], "white", 4.5, 6)
                arrow(ax, point, tip, color, 2.2, 15)
                label(ax, tip+15*direction, tag, color, 19)
            dot(ax, point)
    export(ax, "frame-space")


def sphere():
    ax = sheet()
    o, radius = array([109., 111.]), 99.
    # The rows form a positive orthonormal basis, with the eye in the last row.
    tilt, az = 5*pi/18, pi/4
    view = array([[-sin(az), cos(az), 0],
                  [-cos(tilt)*cos(az), -cos(tilt)*sin(az), sin(tilt)],
                  [sin(tilt)*cos(az), sin(tilt)*sin(az), cos(tilt)]])
    assert np.allclose(view @ view.T, np.eye(3)) and np.isclose(np.linalg.det(view), 1)

    def xyz(u, v):
        return array([sin(u)*cos(v), sin(u)*sin(v), cos(u)])

    def globe(u, v):
        return o + radius*(view[:2] @ xyz(u, v))

    ax.add_patch(Circle(o, radius, ec=EDGE, fc="white", lw=1.3, zorder=1))
    # Solve n·eye = 0 for each meridian and parallel to hide the far hemisphere.
    for v in linspace(0, 2*pi, 13)[:-1]:
        stop = pi/2 + np.arctan2(sin(tilt)*cos(v-az), cos(tilt))
        line(ax, [globe(u, v) for u in linspace(0, stop, 129)], MESH, .75)
    for u in linspace(0, pi, 7)[1:-1]:
        cutoff = -cos(u)*cos(tilt)/(sin(u)*sin(tilt))
        if cutoff < 1:
            span = np.arccos(max(-1, cutoff))
            equator = np.isclose(u, pi/2)
            line(ax, [globe(u, v) for v in linspace(az-span, az+span, 257)],
                 EDGE if equator else MESH, 1.1 if equator else .75)
    dot(ax, globe(0, 0))

    def chart(u, v):
        return array([268 + 144*u, 45 + 84*v])

    a, b, c = pi/6, pi/3, pi/2
    arrow(ax, chart(0, 0), [451, 45], width=1.2, size=11)
    arrow(ax, chart(0, 0), [268, 207], width=1.2, size=11)
    for p, text in (([451, 27], "u"), ([284, 204], "v"), ([253, 33], "0"),
                    (chart(0, c)-[16, 0], r"\frac{\pi}{2}"),
                    (chart(a, 0)-[0, 21], r"\frac{\pi}{6}"),
                    (chart(b, 0)-[0, 21], r"\frac{\pi}{3}")):
        label(ax, p, text, INK, 18)
    line(ax, [chart(0, c), chart(a, c)], MESH, 1.)
    # Counterclockwise for du∧dv: v increases at u=b and decreases at u=a.
    vertices = array([[a, 0], [b, 0], [b, c], [a, c], [a, 0]])
    edges = [linspace(p, q, 101) for p, q in zip(vertices, vertices[1:])]
    for u, v in np.vstack(edges):
        ru = array([cos(u)*cos(v), cos(u)*sin(v), -sin(u)])
        rv = sin(u)*array([-sin(v), cos(v), 0])
        assert np.allclose(np.cross(ru, rv), sin(u)*xyz(u, v))
        assert view[2]@xyz(u, v) > 0
    for mapping in (globe, chart):
        paths = [array([mapping(u, v) for u, v in edge]) for edge in edges]
        boundary = np.vstack(paths)
        x, y = boundary.T
        assert x[:-1]@y[1:] > y[:-1]@x[1:]
        ax.fill(x, y, color=ORANGE, alpha=.19, zorder=3)
        for i, path in enumerate(paths):
            color = ORANGE if i % 2 else BLUE
            line(ax, path, "white", 4., 4)
            line(ax, path, color, 2.3, 5)
            arrow(ax, path[44], path[57], color, 1.9, 16)
    export(ax, "frame-sphere")


if __name__ == "__main__":
    plane()
    sphere()

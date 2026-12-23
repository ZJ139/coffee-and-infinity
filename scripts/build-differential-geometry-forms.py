#!/usr/bin/env python3
"""The orientation of a parallelogram and area in polar coordinates, §§7.1–7.2."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, linspace, pi, sin

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, line, label, dot, arrow = (style[k] for k in (
    "sheet", "save", "line", "label", "dot", "arrow"))
BLUE, ORANGE, MESH, EDGE, INK = (style[k] for k in (
    "BLUE", "ORANGE", "MESH", "EDGE", "INK"))
mpl.rcParams["svg.hashsalt"] = "dg-forms"


def export(ax, name):
    ax.figure.canvas.draw()
    boxes = [artist.get_window_extent() for artist in ax.texts]
    for i, box in enumerate(boxes):
        assert all(not box.overlaps(other) for other in boxes[i+1:]), name
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


def polar(r, t):
    return r * array([cos(t), sin(t)])


def orientation():
    ax = sheet()
    a, b = array([2, 1]), array([-1, 2])
    for x, u, v, names in ((116, a, b, "a,b"), (350, b, a, "b,a")):
        det = u[0]*v[1]-u[1]*v[0]
        assert abs(det) == 5 and u@v == 0
        center = array([x, 124])
        o = center - 25*(u+v)
        w = o + 50*(u+v)
        ax.fill(*array([o, o+50*u, w, o+50*v]).T, color=BLUE, alpha=.045)
        line(ax, [o+50*u, w, o+50*v], EDGE, 1.45)
        for vec, name, offset in ((a, "a", [9, -15]), (b, "b", [-15, -8])):
            arrow(ax, o, o+50*vec, BLUE, 2.1, 15)
            label(ax, o+25*vec+offset, name, BLUE, 22)
        dot(ax, o)
        label(ax, o+[-16, -5], "O", INK, 17)
        # The turn begins parallel to the first vector and ends parallel to the second.
        start = np.arctan2(u[1], u[0])
        end = start + np.sign(det)*pi/2
        arc = array([o+38*polar(1, t) for t in linspace(start, end, 65)])
        assert np.allclose(arc[[0, -1]]-o, 38*array([u, v])/np.sqrt(5))
        line(ax, arc[:-6], ORANGE, 2.1, 6)
        arrow(ax, arc[-8], arc[-1], ORANGE, 1.85, 13)
        label(ax, center + (center-o)*.21, f"{det:+d}", BLUE, 23)
        label(ax, [x, 20], rf"\det({names})={det}", INK, 19)
    export(ax, "oriented-area")


def sectors():
    ax = sheet()
    # Four equal radial steps and four equal angular increments.
    radii, angles = linspace(1, 2, 5), linspace(0, pi/3, 5)
    pole = array([266, 41])

    def rectangle(r, t):
        return array([46+136*(r-1), 41+136*t])

    def sector(r, t):
        return pole+83*polar(r, t)

    for p, q in (([46, 41], [209, 41]), ([46, 41], [46, 198]),
                 (pole, [454, 41]), (pole, [266, 195])):
        arrow(ax, p, q, INK, 1.05, 10)
    for point, text in (([209, 23], "r"), ([46, 210], r"\theta"),
                        ([450, 23], "x"), ([266, 207], "y"),
                        ([251, 27], "O"), ([25, 183], r"\frac{\pi}{3}")):
        label(ax, point, text, INK, 18)
    for chart in (rectangle, sector):
        for r in (1, 2):
            label(ax, chart(r, 0)-[0, 18], str(r), INK, 17)
        for i in (0, 3):
            r0, r1 = radii[i:i+2]
            ts = linspace(angles[1], angles[2], 33)
            path = [chart(r0, t) for t in ts] + [chart(r1, t) for t in ts[::-1]]
            ax.fill(*array(path).T, color=ORANGE, alpha=.30)
        for k in range(5):
            boundary = k in (0, 4)
            color, width = (BLUE, 1.85) if boundary else (MESH, 1.05)
            line(ax, [chart(radii[k], t) for t in linspace(0, pi/3, 129)], color, width, 8)
            line(ax, [chart(r, angles[k]) for r in (1, 2)], color, width, 8)
    line(ax, [pole, sector(1, pi/3)], EDGE, 1.1)
    line(ax, [pole+24*polar(1, t) for t in linspace(0, pi/3, 49)], ORANGE, 1.6)
    label(ax, pole+50*polar(1, pi/6), r"\frac{\pi}{3}", INK, 19)
    arrow(ax, [204, 110], [242, 110], BLUE, 1.45, 12)
    # Verify lengths, orientation and areas against the exact polar Jacobian.
    for t in angles:
        for r in radii:
            assert np.isclose(np.linalg.norm(sector(r, t)-pole), 83*r)
            assert np.isclose(np.linalg.det([polar(1, t), polar(r, t+pi/2)]), r)
    areas = np.outer(np.diff(radii**2)/2, np.diff(angles))
    assert np.isclose(areas.sum(), pi/2)
    assert np.isclose(areas[3, 1]/areas[0, 1], 5/3)
    export(ax, "polar-area")


if __name__ == "__main__":
    orientation()
    sectors()

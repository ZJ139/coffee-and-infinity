#!/usr/bin/env python3
"""Four geometric constructions for §§5.1–5.4, exported in web and print form."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, linspace, pi, sin, sqrt

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save_pair, line, label, arrow, dot, highlight, projection, radial = (
    style[k] for k in ("sheet", "save", "line", "label", "arrow", "dot",
                       "highlight", "projection", "radial"))
INK, BLUE, ORANGE, MESH, EDGE, FAINT = (
    style[k] for k in ("INK", "BLUE", "ORANGE", "MESH", "EDGE", "FAINT"))
mpl.rcParams["svg.hashsalt"] = "dg-reconstruction"


def save(ax, name):
    save_pair(ax, name)
    svg = style["ROOT"] / "public/figures/differential-geometry" / f"{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


def direction(u):
    return array([cos(u), sin(u)])


def circle(ax, center, scale):
    line(ax, [center+scale*direction(t) for t in linspace(0, 2*pi, 181)], EDGE, 1.35)


def basis():
    ax = sheet()
    p = array([78, 55])
    a, b = array([108, 0]), array([108, 108])
    w = b-a
    line(ax, [p+a, p+b], MESH)
    arrow(ax, p, p+a, BLUE, 2, 13)
    arrow(ax, p, p+b, BLUE, 2, 13)
    arrow(ax, p+b, p+w, EDGE, 1.45, 11)
    arrow(ax, p, p+w, ORANGE, 2.2, 13)
    line(ax, p+array([[0, 9], [9, 9], [9, 0]]), INK, 1.1)
    label(ax, p+[55, -16], r"\mathbf{e}_1", BLUE)
    label(ax, p+[70, 46], r"\mathbf{e}_2", BLUE)
    label(ax, p+[54, 124], r"-\mathbf{e}_1", EDGE)
    label(ax, p+[-17, 58], r"\mathbf{w}", ORANGE)
    dot(ax, p)
    q = array([345, 110])
    circle(ax, q, 74)
    for i, t in enumerate((0, pi/2)):
        start = q+74*direction(t)
        arrow(ax, start, q, ORANGE, 1.9, 12)
        arrow(ax, start, start+74*direction(t+pi/2), BLUE, 1.9, 12)
        dot(ax, start)
        label(ax, start+([-38, 14] if i else [16, 37]), r"\mathbf{r}_u", BLUE)
        label(ax, start+([-12, -33] if i else [-37, -13]), r"\mathbf{n}", ORANGE)
    dot(ax, q)
    save(ax, "oblique-frame")


def alignment():
    ax = sheet()
    for i, center in enumerate((array([113, 111]), array([353, 111]))):
        circle(ax, center, 80)
        for phi, name in ((0, "P"), (pi/2, "B")):
            t = phi+i*pi/2
            p = center+80*direction(t)
            # The same scale is used for all four pairs of attached unit vectors.
            arrow(ax, p, p-48*direction(t), ORANGE, 2.25, 13)
            arrow(ax, p, p+48*direction(t+pi/2), BLUE, 2.25, 13)
            dot(ax, p)
            label(ax, p+15*direction(t), name+"'"*i)
        dot(ax, center)
    arrow(ax, [218, 163], [248, 163], INK, 1.2, 12)
    label(ax, [233, 183], r"\sigma")
    save(ax, "frame-alignment")


def paths():
    ax = sheet()
    start, end = array([40, 41]), array([178, 179])
    for p, t in (([211, 41], 'u'), ([40, 205], 'v')):
        arrow(ax, start, p, INK)
        label(ax, array(p)+([3, -13] if t == 'u' else [-14, 0]), t)
    for p, c in ((array([178, 41]), ORANGE), (array([40, 179]), BLUE)):
        for x, y in ((start, p), (p, end)):
            line(ax, [x, y], c, 2.5, 6)
            arrow(ax, x, .38*x+.62*y, c, 2.5, 15)
    dot(ax, start)
    dot(ax, end)
    label(ax, [28, 26], "O")
    label(ax, [178, 25], "h")
    label(ax, [25, 179], "k")
    label(ax, [178, 197], "(h,k)")
    view = projection([321, 82], 108, -.35, .70)
    zero = view(np.zeros(3))
    for v, t, shift in zip(np.eye(3), (r"\mathbf{e}_1", r"\mathbf{e}_2", r"\mathbf{n}_0"),
                           ([13, -2], [-12, 1], [-13, 0])):
        arrow(ax, zero, view(1.14*v), EDGE)
        label(ax, view(1.14*v)+shift, t, EDGE, 15)
    h = k = pi/3
    a = array([cos(h), 0., sin(h)])
    b = array([cos(h), -sin(h)*sin(k), sin(h)*cos(k)])
    assert np.allclose([a@a, b@b], 1)
    line(ax, [view(a), view(b)], MESH, 1.25)
    for v, t, c, shift in ((a, "uv", ORANGE, [8, 15]), (b, "vu", BLUE, [0, -15])):
        arrow(ax, zero, view(v), c, 2.25, 14)
        label(ax, view(v)+shift, r"\mathbf{t}_{"+t+"}", c, 16)
    dot(ax, zero)
    save(ax, "frame-paths")


def paraboloid():
    ax = sheet()
    p = array([41, 38])
    xy = lambda u: p+78*array([u, u*u/2])
    arrow(ax, p, p+[161, 0])
    arrow(ax, p, p+[0, 163])
    label(ax, [210, 28], 'u')
    label(ax, [28, 201], 'z')
    label(ax, [85, 185], r"z=\frac{u^2}{2}", BLUE, 18)
    highlight(ax, [xy(u) for u in linspace(0, 1.9, 89)], BLUE)
    line(ax, [p+[78, 0], xy(1), p+[0, 39]], MESH, 1.2)
    label(ax, [119, 23], "1")
    label(ax, [24, 77], r"\frac{1}{2}")
    dot(ax, xy(1))
    view = projection([340, 29], 57, .36, .56)
    def surface(u, v):
        return view(radial(v, u, u*u/2))
    for v in linspace(0, 2*pi, 21)[:-1]:
        line(ax, [surface(u, v) for u in linspace(0, 1.9, 55)], MESH, .74)
    for u in (.25, .5, .75, 1.25, 1.5, 1.75, 1.9):
        line(ax, [surface(u, v) for v in linspace(0, 2*pi, 121)],
             EDGE if u == 1.9 else MESH, 1.2 if u == 1.9 else .72)
    highlight(ax, [surface(1., v) for v in linspace(0, 2*pi, 121)], ORANGE, 2)
    highlight(ax, [surface(u, 0.) for u in linspace(0, 1.9, 81)], BLUE, 2)
    tip = view(array([1., 0., .5])+array([-1, 0, 1])/sqrt(2))
    arrow(ax, surface(1., 0.), tip, INK, 1.7, 12)
    dot(ax, surface(1., 0.))
    label(ax, tip+[-11, 7], r"\mathbf{n}", INK)
    save(ax, "reconstruction-paraboloid")


if __name__ == "__main__":
    basis()
    alignment()
    paths()
    paraboloid()

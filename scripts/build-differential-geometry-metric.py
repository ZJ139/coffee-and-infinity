#!/usr/bin/env python3
"""First fundamental form and coordinate nets, §§3.3–3.4 (NumPy/Matplotlib)."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, linspace, pi, sqrt

# Use the same physical dimensions, vector export, fonts and bounds checks as §§3.1–3.2.
style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, line, label, arrow, dot, highlight, projection = (
    style[key] for key in ("sheet", "save", "line", "label", "arrow", "dot", "highlight", "projection")
)
INK, BLUE, ORANGE, MESH, EDGE, FAINT = (
    style[key] for key in ("INK", "BLUE", "ORANGE", "MESH", "EDGE", "FAINT")
)
mpl.rcParams["svg.hashsalt"] = "dg-metric"


def wash(ax, points, color=BLUE, opacity=.045):
    ax.fill(*array(points).T, color=color, alpha=opacity, zorder=1)


def axes(ax, zero, x, y, names):
    """x and y are the axis endpoints, in print points relative to zero."""
    arrow(ax, zero, zero+[x, 0], width=.9)
    arrow(ax, zero, zero+[0, y], width=.9)
    label(ax, zero+[x+10, 0], names[0])
    label(ax, zero+[0, y+10], names[1])


def shear():
    ax = sheet()
    shear_map = array([[1., 1.], [0., 1.]])
    gram = shear_map.T @ shear_map
    assert gram[0, 1] == 1. and np.linalg.det(gram) == 1.
    # Identical scale on both sides. The arrows are the images of the unit basis.
    for i, (base, matrix) in enumerate(((array([34, 78]), np.eye(2)), (array([243, 78]), shear_map))):
        def point(u, v):
            return base + 60 * (matrix @ [u, v])

        wash(ax, [point(0, 0), point(2, 0), point(2, 1), point(0, 1)])
        for v in linspace(.5, 1, 2):
            line(ax, [point(0, v), point(2, v)], EDGE if v == 1 else MESH, 1.2 if v == 1 else .75)
        for u in (1., 2.):
            line(ax, [point(u, 0), point(u, 1)], EDGE if u == 2 else MESH, 1.2 if u == 2 else .75)
        axes(ax, base, 60*(2+i)+17, 85, (r"\theta", "z") if i else ("u", "v"))
        label(ax, base-[10, 11], "0", size=14)
        label(ax, point(2, 0)-[0, 12], "2", size=14)
        label(ax, base+[-10, 60], "1", size=14)
        if i:
            line(ax, [base+[0, 60], point(0, 1)], FAINT, .9)
            line(ax, [point(2, 1), base+[180, 0]], FAINT, .9)
            label(ax, base+[180, -12], "3", size=14)
            t = linspace(0, pi/4, 25)
            line(ax, base+23*np.c_[cos(t), sin(t)], INK, 1.15, 6)
            label(ax, base+[40, 14], r"45^\circ", size=13)
        else:
            line(ax, base+array([[0, 9], [9, 9], [9, 0]]), INK, 1.15, 6)
        for tip, color in ((point(1, 0), BLUE), (point(0, 1), ORANGE)):
            arrow(ax, base, tip, color, 2.35, 13)
        dot(ax, base)
        center = point(1, .5)[0]
        label(ax, [center, 189], r"(\theta,z)=(u+v,v)" if i else "(u,v)", BLUE, 17)
        label(ax, [center, 30], r"F=1,\quad A=2" if i else r"\Delta u\,\Delta v=2", size=17)
    arrow(ax, [191, 108], [222, 108], width=1.2, size=12)
    save(ax, "metric-shear")


def area():
    ax = sheet()
    # The graph z=(u²+v²)/2 on [1/4,5/4]² with the central [1/2,1]² highlighted.
    camera = projection(array([101., 15.]), 93., -pi/4, .26)

    def graph(u, v):
        return camera([u, v, (u*u+v*v)/2])

    def edge(swap, value, lo, hi):
        return [graph(value, t) if swap else graph(t, value) for t in linspace(lo, hi, 35)]

    boundary = (edge(False, .5, .5, 1.) + edge(True, 1., .5, 1.)
                + edge(False, 1., 1., .5) + edge(True, .5, 1., .5))
    wash(ax, boundary, ORANGE, .18)
    for swap in (False, True):
        for k in linspace(.25, 1.25, 9):
            line(ax, edge(swap, k, .25, 1.25), EDGE if k in (.25, 1.25) else MESH, .85)
        for k in (.5, 1.):
            highlight(ax, edge(swap, k, .5, 1.), ORANGE, 1.9)
    p = graph(.5, .5)
    dot(ax, p)
    line(ax, [p, p+[-37, -18]], "white", 3.3, 6)
    line(ax, [p, p+[-37, -18]], INK, .8, 7)
    label(ax, p+[-45, -18], "p")
    label(ax, [101, 12], r"\mathbf{r}(u,v)", BLUE, 17)
    # View the tangent patch along its own normal; lengths and angles are then exact.
    du = dv = .5
    ru, rv = array([1., 0., .5]), array([0., 1., .5])
    unit_u = ru / np.linalg.norm(ru)
    normal = np.cross(ru, rv)
    frame = array([unit_u, np.cross(normal/np.linalg.norm(normal), unit_u)])
    assert np.allclose(frame @ frame.T, np.eye(2))
    basis = frame @ np.column_stack((ru*du, rv*dv))
    assert np.isclose(np.linalg.det(basis), sqrt(1.5)/4)
    u, v = (205*basis).T
    p = array([275., 54.])
    wash(ax, [p, p+u, p+u+v, p+v], ORANGE, .13)
    for t in (.25, .5, .75):
        line(ax, [p+t*u, p+t*u+v], MESH, .72)
        line(ax, [p+t*v, p+t*v+u], MESH, .72)
    line(ax, [p+u, p+u+v, p+v], ORANGE, 1.9)
    for vec, text, offset in ((u, r"\mathbf{r}_u\,\Delta u", [0, -15]),
                              (v, r"\mathbf{r}_v\,\Delta v", [-31, 0])):
        arrow(ax, p, p+vec, BLUE, 2., 12)
        label(ax, p+vec/2+offset, text, BLUE)
    dot(ax, p)
    label(ax, p-[10, 10], "p")
    label(ax, [344, 193], "T_p S", BLUE, 17)
    label(ax, [344, 12], r"|\mathbf{r}_u\times\mathbf{r}_v|\,\Delta u\,\Delta v", size=16)
    arrow(ax, [182, 110], [220, 110], width=1.2, size=12)
    save(ax, "metric-area")


def labels():
    ax = sheet()
    # Label the horizontal line by y, and the radial line by x. Keep the same point in both charts.
    for i, base in enumerate((array([19, 31]), array([293, 31]))):
        def point(x, y):
            return base + array([90*x if i else 42*x*y, 47*y])

        axes(ax, base, 144 if i else 192, 164, ("x", "y") if i else ("u", "v"))
        wash(ax, [point(.4, 1), point(1.4, 1), point(1.4, 3), point(.4, 3)])
        if not i:
            for x in linspace(.4, 1.4, 6):
                line(ax, [base, point(x, 1)], FAINT, .85)
        for x in linspace(.4, 1.4, 6):
            if not np.isclose(x, 1):
                line(ax, [point(x, 1), point(x, 3)], ORANGE, 1.1)
        for y in linspace(1, 3, 5):
            if y != 2:
                line(ax, [point(.4, y), point(1.4, y)], EDGE, 1.1)
        for y in (1, 2, 3):
            line(ax, [base+[0, 47*y], point(.4, y)], FAINT, .7)
            label(ax, base+[-9, 47*y], str(y), size=14)
        highlight(ax, [point(1, 1), point(1, 3)], ORANGE, 2.3)
        highlight(ax, [point(.4, 2), point(1.4, 2)], BLUE, 2.3)
        dot(ax, point(1, 2))
        label(ax, point(1, 3)+[0, 16], "x=1" if i else "u=v", ORANGE, 16)
        label(ax, point(1.4, 2)+[22, 0], "y=2" if i else "v=2", BLUE, 15)
        if i:
            for x in (.4, 1, 1.4):
                line(ax, [base+[90*x, 0], point(x, 1)], FAINT, .8)
                label(ax, base+[90*x, -13], str(x), size=14)
        else:
            label(ax, base+[-8, -10], "O", size=14)
    arrow(ax, [204, 113], [260, 113], width=1.2, size=12)
    label(ax, [232, 134], r"x=\frac{u}{v}", size=17)
    label(ax, [232, 93], "y=v", size=16)
    save(ax, "orthogonal-labels")


def trajectories():
    ax = sheet()
    # k=1. Translate the solutions and intersect each with the same box in parameter space.
    for i, center in enumerate((array([111, 118]), array([349, 118]))):
        def point(u, v):
            return center+array([42*u, 42*v])

        for c in linspace(-2, 2, 9):
            a, b = ((c, -2), (c, 2)) if i else ((-2, c), (2, c))
            line(ax, [point(*a), point(*b)], EDGE, 1.)
        for c in linspace(-3.5, 3.5, 15):
            if i:
                u = array([max(-2, -2-c), min(2, 2-c)])
                v = u+c
                slope = (v[1] - v[0]) / (u[1] - u[0])
                assert np.isclose(-1. + slope, 0.)  # F + G dv/du
            else:
                limit = np.arctan(sqrt(2))/sqrt(2)
                if abs(c) > 2+limit:
                    continue
                bounds = np.clip(array([-2, 2])-c, -limit, limit)
                low, high = sqrt(2)*np.tan(sqrt(2)*bounds)
                v = linspace(low, high, 81)
                u = c+np.arctan(v/sqrt(2))/sqrt(2)
                assert np.allclose((v**2+2) * (.5/(1+v**2/2)) - 1., 0.)
            assert max(abs(u)) <= 2.+1e-9 and max(abs(v)) <= 2.+1e-9
            line(ax, [point(a, b) for a, b in zip(u, v)], ORANGE, 1.55 if c else 2.2, 4)
        arrow(ax, point(-2, -2.12), point(2.33, -2.12), width=.87)
        arrow(ax, point(-2.12, -2), point(-2.12, 2.15), width=.87)
        label(ax, point(2.55, -2.12), "u")
        label(ax, point(-2.35, 2.02), "v")
        label(ax, [center[0], 13], r"u=\mathrm{const.}" if i else r"v=\mathrm{const.}", BLUE, 16)
    save(ax, "orthogonal-trajectories")


if __name__ == "__main__":
    shear()
    area()
    labels()
    trajectories()

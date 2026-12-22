#!/usr/bin/env python3
"""Conformal distances, angle addition and surface triangulations, §§6.8–6.9."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from matplotlib.patches import Circle
from numpy import array, cos, linspace, pi, sin

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, projection, line, label, dot, arrow = (
    style[k] for k in ("sheet", "save", "projection", "line", "label", "dot", "arrow"))
BLUE, ORANGE, MESH, EDGE, INK, FAINT = (
    style[k] for k in ("BLUE", "ORANGE", "MESH", "EDGE", "INK", "FAINT"))
mpl.rcParams["svg.hashsalt"] = "dg-bonnet"


def export(ax, name):
    ax.figure.canvas.draw()
    boxes = [artist.get_window_extent() for artist in ax.texts]
    for i, box in enumerate(boxes):
        assert all(not box.overlaps(other) for other in boxes[i+1:]), name
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


def polar(t):
    return array([cos(t), sin(t)])


def ring(ax, origin, radius, color, width):
    ax.add_patch(Circle(origin, radius, facecolor="none", edgecolor=color, lw=width))


def radii():
    ax = sheet()
    scale = 55
    s = np.arange(1, 5)/2
    for sign, x, fn, inverse, text in (
        (1, 106, np.tan, np.arctan, r"g_+\quad r=\tan\frac{s}{2}"),
        (-1, 360, np.tanh, np.arctanh, r"g_-\quad r=\tanh\frac{s}{2}"),
    ):
        o = array([x, 126])
        radii = fn(s/2)
        assert np.allclose(2*inverse(radii), s) and np.all(np.diff(radii) > 0)
        assert (radii[-1] > 1) == (sign == 1)
        for r in radii[:-1]:
            ring(ax, o, scale*r, BLUE, 1.55)
        ring(ax, o, scale*radii[-1], ORANGE, 2.05)
        ring(ax, o, scale, MESH, 1.1)
        dot(ax, o)
        label(ax, [x, 18], text, INK, 18)
        for dy, r, color in ((25, radii[-1], ORANGE), (-25, 1, EDGE)):
            pt = o + [sign*np.sqrt((scale*r)**2-dy**2), dy]
            assert np.isclose(np.linalg.norm(pt-o), scale*r)
            end = array([233-28*sign, pt[1]])
            line(ax, [pt, end], "white", 2.8, 3)
            line(ax, [pt, end], color, .9, 4)
            ax.add_patch(Circle(pt, 1.8, fc=color, zorder=5))
    label(ax, [233, 151], "s=2", ORANGE, 18)
    label(ax, [233, 101], "r=1", EDGE, 18)
    export(ax, "conformal-radii")


def turn(u, v):
    return np.arctan2(u[0]*v[1]-u[1]*v[0], u@v)


def gluing():
    ax = sheet()
    a, b, c, d, e, f = array([[16, 185], [16, 67], [126, 34],
                               [126, 143], [236, 67], [236, 185]])
    # A_1 A_2 A_3 A_4 and A_5 A_6 A_7 A_8 run counterclockwise.
    for poly in ([a, b, c, d], [d, c, e, f]):
        for i in range(4):
            assert turn(poly[i]-poly[i-1], poly[(i+1) % 4]-poly[i]) > 0
    line(ax, [a, b, c, e, f, d, a], BLUE, 1.9)
    line(ax, [c, d], ORANGE, 1.6)
    for i, pt, offset in ((1, a, [0, 16]), (2, b, [0, -16]),
                          (7, e, [0, -16]), (8, f, [0, 16])):
        label(ax, pt+offset, f"A_{i}")
    for pt in (a, b, c, d, e, f):
        dot(ax, pt)
    label(ax, c-[0, 19], "A_3=A_6")
    label(ax, d+[0, 34], "A_4=A_5")
    for i, x in enumerate([61, 191], 1):
        o = array([x, 109])
        path = [o + 23*polar(t) for t in linspace(.25*pi, 1.98*pi, 70)]
        line(ax, path, BLUE, 1.4)
        arrow(ax, path[-5], path[-1], BLUE, 1.35, 10)
        label(ax, o, f"D_{i}", BLUE)
    for x, direction, i in ((118, 1, 4), (134, -1, 6)):
        p = array([x, 91])
        arrow(ax, p-[0, 23*direction], p+[0, 23*direction], ORANGE, 1.5, 12)
        label(ax, p-[16*direction, 0], f"C_{i}", ORANGE, 15)
    # At A_4 the incoming tangent f→d is extended through d.
    alpha4, alpha5 = turn(d-c, a-d), turn(d-f, c-d)
    merged = turn(d-f, a-d)
    assert merged < 0 and np.isclose(merged, alpha4+alpha5-pi)
    assert np.isclose(turn(c-b, e-c), turn(c-b, d-c)+turn(c-d, e-c)-pi)
    o = array([360, 140])
    theta = np.arctan2(*(f-d)[::-1])
    assert np.isclose(merged, -2*theta)
    line(ax, [o+83*polar(pi-theta), o, o+83*polar(theta)], BLUE, 1.9)
    line(ax, [o, o+83*polar(pi+theta)], MESH, 1.1)
    line(ax, [o, o-[0, 71]], ORANGE, 1.6)
    path = [o + 41*polar(t) for t in linspace(pi+theta, pi-theta, 60)]
    line(ax, path, ORANGE, 1.8)
    arrow(ax, path[-8], path[-1], ORANGE, 1.55, 10)
    dot(ax, o)
    label(ax, o+[0, 54], r"\widetilde\alpha_4<0", ORANGE, 19)
    label(ax, o+[54, -12], "A_4=A_5")
    label(ax, [360, 27], r"\widetilde\alpha_4=\alpha_4+\alpha_5-\pi", INK, 17)
    export(ax, "gb-gluing")


def cells():
    ax = sheet()
    o, radius = array([111, 126]), 83
    a, e = 3*pi/4, np.arcsin(1/np.sqrt(3))
    view = projection(o, radius, a, e)
    eye = array([sin(a)*cos(e), -cos(a)*cos(e), sin(e)])
    ring(ax, o, radius, EDGE, 1.3)
    for i in range(3):
        u, v = np.eye(3)[[i, (i+1) % 3]]
        # A point is visible precisely when its radius points towards the eye.
        t0 = np.arctan2(eye@v, eye@u) - pi/2
        for start, color, width, z in ((t0+pi, FAINT, 1.2, 2), (t0, BLUE, 1.75, 3)):
            points = [cos(t)*u+sin(t)*v for t in linspace(start, start+pi, 129)]
            assert abs(points[0]@eye) < 1e-12 and (points[64]@eye > 0) == (z == 3)
            line(ax, [view(p) for p in points], color, width, z)
        dot(ax, view(u), BLUE)
        dot(ax, view(-u), MESH)
    # Descending diagonals split the nine squares. Count vertices and edges
    # modulo the two translations, not as separate points on the cut edges.
    p = lambda i, j: array([274+54*i, 45+54*j])
    edges = set()
    for i in range(3):
        for j in range(3):
            for dx, dy in ((1, 0), (0, 1), (1, -1)):
                edges.add(frozenset([(i, j), ((i+dx) % 3, (j+dy) % 3)]))
            line(ax, [p(i, j+1), p(i+1, j)], EDGE, 1.25)
    assert len(edges) == 27 and len(set.union(*map(set, edges))) == 9
    for i in range(4):
        edge = i in (0, 3)
        line(ax, [p(i, 0), p(i, 3)], ORANGE if edge else BLUE, 2 if edge else 1.45)
        line(ax, [p(0, i), p(3, i)], BLUE, 2 if edge else 1.45)
        for j in range(4):
            dot(ax, p(i, j))
        if edge:
            arrow(ax, p(1.25, i), p(1.62, i), BLUE, 1.65, 13)
            for y in (1.48, 1.68):
                arrow(ax, p(i, y-.24), p(i, y), ORANGE, 1.65, 13)
    label(ax, [111, 18], r"(v,e,f)=(6,12,8)", INK, 17)
    label(ax, [355, 18], r"(v,e,f)=(9,27,18)", INK, 17)
    export(ax, "gb-cells")


def triangles():
    ax = sheet()
    for x, alpha, text in ((115, pi/2, r"\frac{\pi}{2}"), (351, pi/3, r"\frac{\pi}{3}")):
        view = projection([x, 100], 100, pi/2+alpha/2, .55)
        point = lambda t, u: array([cos(t)*cos(u), sin(t)*cos(u), sin(u)])
        a, b, n = point(0, 0), point(alpha, 0), array([0., 0., 1.])
        assert np.isclose(np.linalg.det([a, b, n]), sin(alpha))
        for t in linspace(0, alpha, 5)[1:-1]:
            line(ax, [view(point(t, u)) for u in linspace(0, pi/2, 65)], FAINT)
        for u in linspace(0, pi/2, 5)[1:-1]:
            line(ax, [view(point(t, u)) for t in linspace(0, alpha, 65)], FAINT)
        for p, q, length in ((a, b, alpha), (b, n, pi/2), (n, a, pi/2)):
            tangent = (q-(p@q)*p)/sin(length)
            assert np.isclose(np.linalg.norm(tangent), 1)
            arc = lambda t: view(cos(t)*p+sin(t)*tangent)
            line(ax, [arc(t) for t in linspace(0, length, 81)], BLUE, 2.05)
            arrow(ax, arc(.45*length), arc(.55*length), BLUE, 1.75, 13)
        # Project the actual angle markings, so that projected right angles
        # need not look like plane right angles.
        for p, q in ((a, b), (b, a)):
            v = (q-(p@q)*p)/sin(alpha)
            assert np.isclose(v@n, 0)
            mark = [p+.16*t for t in (v, v+n, n)]
            line(ax, [view(t/np.linalg.norm(t)) for t in mark], ORANGE, 1.8)
        line(ax, [view(point(t, pi/2-.26)) for t in linspace(0, alpha, 49)], ORANGE, 1.8)
        for p, name, offset in ((a, "A", [-15, -6]), (b, r"B_\alpha", [20, -6]),
                                (n, "N", [0, 16])):
            dot(ax, view(p))
            label(ax, view(p)+offset, name, INK, 18)
        label(ax, [x, 18], r"\alpha="+text, ORANGE, 21)
    export(ax, "gb-triangles")


if __name__ == "__main__":
    radii()
    gluing()
    cells()
    triangles()

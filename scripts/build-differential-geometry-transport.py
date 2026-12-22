#!/usr/bin/env python3
"""Parallel transport, chart transitions and the spherical octant, §§6.5–6.7."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from matplotlib.patches import Circle, Ellipse, Arc
from numpy import array, cos, sin, pi, linspace

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, projection, line, label, dot, arrow = (
    style[k] for k in ("sheet", "save", "projection", "line", "label", "dot", "arrow"))
BLUE, ORANGE, MESH, EDGE, INK, FAINT = (
    style[k] for k in ("BLUE", "ORANGE", "MESH", "EDGE", "INK", "FAINT"))
mpl.rcParams["svg.hashsalt"] = "dg-transport"


def export(ax, name):
    ax.figure.canvas.draw()
    boxes = [artist.get_window_extent() for artist in ax.texts]
    for i, box in enumerate(boxes):
        assert all(not box.overlaps(other) for other in boxes[i+1:]), name
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


def vector(ax, p, q):
    line(ax, [p, q], "white", 4.2, 6)
    arrow(ax, p, q, ORANGE, 2.3, 12)
    dot(ax, p)


def cylinder():
    ax = sheet()
    a, e, scale, h = 3*pi/4, .39, 56, 1.11
    view = projection([91, 112], scale, a, e)
    flat = lambda t, z: array([224, 112])+35*array([t, z])
    for z in (-h, h, 0):
        color, width = (BLUE, 1.9) if z == 0 else (EDGE, 1.1)
        ax.add_patch(Ellipse(view([0, 0, z]), 2*scale, 2*scale*sin(e),
                             fill=False, ec=color, lw=width, zorder=3))
        line(ax, [flat(0, z), flat(2*pi, z)], color, width)
    for t in linspace(0, 2*pi, 9):
        line(ax, [flat(t, -h), flat(t, h)], EDGE if t in (0, 2*pi) else FAINT)
        if t == 2*pi:
            continue
        edge = np.isclose(sin(t-a), 0)
        line(ax, [view([cos(t), sin(t), z]) for z in (-h, h)],
             EDGE if edge else MESH if sin(t-a) < 0 else FAINT, 1.1 if edge else .75)
    for t in linspace(0, 2*pi, 5)[:-1]:
        p = array([cos(t), sin(t), 0])
        v = array([-sin(t), cos(t), 0])
        assert np.allclose([p@v, v@v], [0, 1])
        vector(ax, view(p), view(p+.76*v))
        vector(ax, flat(t, 0), flat(t+.76, 0))
    dot(ax, flat(2*pi, 0))
    label(ax, [91, 205], r"\mathbf{e}_t", ORANGE, 19)
    label(ax, [91, 16], r"x^2+y^2=1", INK, 17)
    label(ax, [334, 171], r"(1,0)", ORANGE, 18)
    for t, name in ((0, "0"), (pi, r"\pi"), (2*pi, r"2\pi")):
        label(ax, flat(t, 0)+[0, -54], name)
    label(ax, [335, 20], r"(t,z)", INK, 17)
    arrow(ax, [179, 112], [208, 112], INK, 1.4, 12)
    export(ax, "cylinder-transport")


def cone():
    ax = sheet()
    h = .5
    r = np.sqrt(1-h*h)
    apex = array([0, 0, 1/h])
    length = np.linalg.norm(apex-[r, 0, h])
    alpha = 2*pi*r/length
    assert np.allclose([length, alpha], [np.sqrt(3), pi])
    scale, e = 66, .33
    center = array([100, 79])
    view = projection(center, scale, 0, e)
    ax.add_patch(Circle(center, scale, ec=EDGE, fc="none", lw=1.1))
    latitude = lambda t: array([r*cos(t), r*sin(t), h])
    # The apparent edges of the cone are the two rulings tangent to the
    # projected sphere. At contact their normals lie in the viewing plane.
    theta = np.arcsin(h*np.tan(e)/r)
    top = view(apex)
    for t in (theta, pi-theta):
        p = latitude(t)
        assert np.allclose([p@(apex-p), np.linalg.norm(view(p)-center)], [0, scale])
        line(ax, [top, view(p)], EDGE, 1.4)
    # Matplotlib measures Arc angles in the plane of the drawing.
    angle = lambda t: np.degrees(np.arctan2(sin(t)*sin(e), cos(t)))
    for t, u, color, width in ((theta, pi-theta, MESH, 1.2), (pi-theta, 2*pi+theta, BLUE, 2.0)):
        ax.add_patch(Arc(view([0, 0, h]), 2*r*scale, 2*r*scale*sin(e),
                         theta1=angle(t), theta2=angle(u), color=color, lw=width))
    p = latitude(-pi/2)
    line(ax, [top, view(p)], MESH, 1.2)
    dot(ax, top)
    label(ax, top+[15, 0], "O")
    for sign, name in ((1, "X"), (-1, r"\overline{X}")):
        q = view(p+array([.76*sign, 0, 0]))
        vector(ax, view(p), q)
        label(ax, q+[0, -18], name, ORANGE, 18)
    label(ax, view(p)+[0, -17], "p")
    label(ax, [100, 41], r"h=\frac{1}{2}", INK, 19)
    label(ax, [174, 130], "C", BLUE, 18)
    arrow(ax, [199, 109], [228, 109], INK, 1.4, 12)
    # Cut along the ruling through p. Increasing longitude sweeps out a
    # counterclockwise semicircle, with the same length as the latitude.
    o, radius = array([310, 111]), 81
    for size, width in ((radius, 2.1), (22, 1.1)):
        ax.add_patch(Arc(o, 2*size, 2*size, theta1=-90, theta2=90, color=BLUE, lw=width))
    line(ax, [o-[0, radius], o+[0, radius]], EDGE, 1.4)
    for sign, name in ((-1, "p"), (1, "p'")):
        pt = o+[0, sign*radius]
        vector(ax, pt, pt+[.76*radius/length, 0])
        label(ax, pt+[-13, 0], name)
        label(ax, pt+[51, 0], "X", ORANGE, 18)
    dot(ax, o)
    label(ax, o+[-13, 0], "O")
    label(ax, o+[51, 0], r"\alpha=\pi", BLUE, 16)
    label(ax, o+[-41, 43], r"\ell=\sqrt{3}", INK, 17)
    label(ax, o+[111, 0], r"2\pi r_0", BLUE, 17)
    export(ax, "latitude-cone")


def transition():
    ax = sheet()
    u, v = array([2, 0]), array([1, 1])
    w = u/(u@u)
    jac = (np.eye(2)-2*np.outer(u, u)/(u@u))/(u@u)
    assert np.allclose(w, [.5, 0]) and np.allclose(jac@v, [-.25, .25])
    assert np.allclose(jac.T@jac, np.eye(2)/16)
    for origin, p, q in (([67, 112], u, v), ([376, 112], w, jac@v)):
        o = array(origin)
        ax.add_patch(Circle(o, 49, ec=BLUE, fc="none", lw=1.6))
        line(ax, [o-[60, 0], o+[113 if p[0] > 1 else 65, 0]], MESH)
        line(ax, [o-[0, 65], o+[0, 65]], MESH)
        ax.add_patch(Circle(o, 2.3, fc="white", ec=EDGE, lw=1.1, zorder=4))
        vector(ax, o+49*p, o+49*(p+q))
    label(ax, [113, 21], r"u=(2,0)", INK, 18)
    label(ax, [376, 21], r"w=(\frac{1}{2},0)", INK, 18)
    label(ax, [113, 199], r"(1,1)", ORANGE, 18)
    label(ax, [376, 199], r"(-\frac{1}{4},\frac{1}{4})", ORANGE, 18)
    arrow(ax, [220, 112], [289, 112], INK, 1.4, 12)
    label(ax, [255, 145], r"\frac{u}{|u|^2}", INK, 23)
    export(ax, "stereo-overlap")


def octant():
    ax = sheet()
    ex, ey, ez = np.eye(3)
    view = projection([119, 103], 98, 3*pi/4, np.arcsin(1/np.sqrt(3)))
    nodes = [ex, ey, ez, ex]
    vectors = [ey, -ex, -ex, ez]
    for a, b, v, target in zip(nodes, nodes[1:], vectors, vectors[1:]):
        # On a unit great circle the tangential component along the arc is
        # transported with the tangent and the perpendicular one is constant.
        normal = np.cross(a, b)
        arc = lambda t: view(cos(t)*a+sin(t)*b)
        assert np.allclose(target, -(v@b)*a+(v@normal)*normal)
        line(ax, [arc(t) for t in linspace(0, pi/2, 61)], BLUE, 1.85)
        arrow(ax, arc(.72), arc(.84), BLUE, 1.6, 12)
    for p, v in zip(nodes, vectors):
        assert p@v == 0
        vector(ax, view(p), view(p+.68*v))
    for p, name, offset in zip(nodes, "ABN", ((-14, -6), (14, -6), (-12, 11))):
        label(ax, view(p)+offset, name, INK, 18)
    for i, (node, v) in enumerate(zip("ABNA", ("y", "x", "x", "z"))):
        y = 177-44*i
        label(ax, [297, y], node, INK, 18)
        label(ax, [381, y], "X_"+str(i)+"="+("-" if i in (1, 2) else "")+r"\mathbf{e}_"+v,
              ORANGE, 19)
    export(ax, "octant-transport")


if __name__ == "__main__":
    cylinder()
    cone()
    transition()
    octant()

#!/usr/bin/env python3
"""A parallel on a cylinder, its development, and signed offsets, §§7.5–7.6."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from matplotlib.patches import Circle
from numpy import array, cos, linspace, pi, sin

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, line, label, dot, arrow, highlight = (style[k] for k in (
    "sheet", "save", "line", "label", "dot", "arrow", "highlight"))
BLUE, ORANGE, MESH, EDGE, FAINT, INK = (style[k] for k in (
    "BLUE", "ORANGE", "MESH", "EDGE", "FAINT", "INK"))
mpl.rcParams["svg.hashsalt"] = "dg-applications"


def export(ax, name):
    ax.figure.canvas.draw()
    boxes = [artist.get_window_extent() for artist in ax.texts]
    for i, box in enumerate(boxes):
        assert all(not box.overlaps(other) for other in boxes[i+1:]), name
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines()) + "\n")


def vector(ax, start, tip, tag, offset, color):
    line(ax, [start, tip], "white", 4.5, 6)
    arrow(ax, start, tip, color, 2.1, 13)
    label(ax, tip+offset, tag, color, 18)



def curve():
    ax = sheet()
    # View from azimuth 126 degrees, above the horizontal plane.
    az, e = 7*pi/10, .42
    view = array([[-sin(az), cos(az), 0],
                  [-cos(az)*sin(e), -sin(az)*sin(e), cos(e)],
                  [cos(az)*cos(e), sin(az)*cos(e), sin(e)]])
    assert np.allclose(view @ view.T, np.eye(3)) and np.isclose(np.linalg.det(view), 1)

    def image(p):
        return array([110, 111]) + 77*(view[:2] @ p)

    def cylinder(u, v=0.):
        return image([cos(u), sin(u), v])  # use R as the unit of length

    for t in linspace(-pi/2, pi/2, 9):
        line(ax, [cylinder(az+t, v) for v in (-.96, .96)],
             EDGE if abs(t) == pi/2 else MESH, 1.25 if abs(t) == pi/2 else .65)
    for v in (-.96, -.48, .48, .96):
        rim = abs(v) == .96
        line(ax, [cylinder(t+az, v) for t in linspace(-pi/2, pi/2, 201)],
             EDGE if rim else MESH, 1.25 if rim else .65)
    line(ax, [cylinder(t+az, .96) for t in linspace(pi/2, 3*pi/2, 201)], EDGE, 1.25)
    # Draw only the visible semicircle; the complete turn is shown on the right.
    highlight(ax, [cylinder(t+az) for t in linspace(-pi/2, pi/2, 201)], BLUE, 1.85)
    u = pi/2
    n, T = array([cos(u), sin(u), 0]), array([-sin(u), cos(u), 0])
    P = np.cross(n, T)
    assert np.allclose([T@P, P@P, T@T, n@P, T@n], [0, 1, 1, 0, 0])
    assert n @ view[2] > 0 and np.allclose(P, [0, 0, 1])
    for vec, tag, shift, col in ((n, "n", [-10, -6], INK),
                                 (T, "T", [10, -9], BLUE),
                                 (P, "P", [28, -12], ORANGE)):
        vector(ax, image(n), image(n+.88*vec), tag, shift, col)
    dot(ax, image(n))

    # The two edges u=0 and u=2π represent the same generator.  Use the
    # same scale on both planar axes so that a unit frame develops isometrically.
    base, width = array([239, 111]), 204

    def flat(x, v=0.):
        return base + width/(2*pi)*array([x, v])

    for x in linspace(0, 2*pi, 5):
        line(ax, [flat(x, -2), flat(x, 2)], EDGE if x in (0, 2*pi) else FAINT, 1.)
    for v in (-2, -1, 1, 2):
        line(ax, [flat(0, v), flat(2*pi, v)], FAINT, .9)
    arrow(ax, flat(0, -2.25), flat(0, 2.6), size=12, width=1.2)
    label(ax, flat(0, 2.6)+[14, -1], "v", INK, 18)
    arrow(ax, flat(0), flat(2*pi)+[17, 0], size=12, width=1.2)
    label(ax, flat(0)+[-12, -12], "0")
    for x, dx in ((0, 1), (2*pi, -1)):
        arrow(ax, flat(x, -2.62)+[80*dx, 0], flat(x, -2.62), EDGE, 1., 11)
    label(ax, flat(pi, -2.62), r"2\pi R", EDGE, 16)
    label(ax, flat(2*pi)+[-25, 15], "Ru", INK, 17)
    line(ax, [flat(0), flat(2*pi)], BLUE, 1.85, 5)
    vector(ax, flat(u), flat(u+1.3), "T", [20, 13], BLUE)
    vector(ax, flat(u), flat(u, 1.3), "P", [13, 4], ORANGE)
    dot(ax, flat(u))
    export(ax, "curve-cylinder")


def parallel():
    ax = sheet()
    R, scale = 2, 22
    theta = pi/2
    n = array([cos(theta), sin(theta)])
    tangent = array([-sin(theta), cos(theta)])
    for x, a in ((77, 1), (233, -2), (389, -3)):
        o = array([x, 118])
        p, q = o+scale*R*n, o+scale*(R+a)*n
        assert np.allclose(q-p, scale*a*n)
        ax.add_patch(Circle(o, scale*R, ec=MESH, fc="none", lw=1.15))
        label(ax, [x, 22], f"a={a}", INK, 19)
        line(ax, [o, p, q], MESH, .9)
        dot(ax, p, EDGE)
        label(ax, p+[15, 11 if a < 0 else -12], "P", EDGE, 16)
        if R+a == 0:
            assert np.allclose(o, q)
            dot(ax, o, ORANGE)
            label(ax, o+[0, -17], "O=P_a", INK, 17)
            continue
        ax.add_patch(Circle(o, scale*abs(R+a), ec=BLUE, fc="none", lw=2.2, zorder=3))
        # X_theta = (R+a) e_theta, X_theta × X_z = (R+a)n.
        dt = (R+a)*tangent
        assert np.allclose(np.cross([*dt, 0], [0, 0, 1]), [*((R+a)*n), 0])
        sign = np.sign(R+a)
        vector(ax, q, q+sign*40*tangent, "T_a", [-sign*15, 4*sign], ORANGE)
        vector(ax, q, q+16*n, "n", [-11, 4] if a > 0 else [10, 3], BLUE)
        dot(ax, o)
        label(ax, o+[-11, -9 if a > 0 else 3], "O", INK, 16)
        dot(ax, q)
        label(ax, q+([19, 8] if a > 0 else [-6, -11]), "P_a", INK, 17)
    export(ax, "parallel-cylinder")


if __name__ == "__main__":
    curve()
    parallel()

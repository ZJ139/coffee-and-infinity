"""Exact spherical charts, circumference profiles and a Cayley isometry, §§6.3–6.4."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, pi, linspace

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, projection, line, label, dot, arrow = (
    style[k] for k in ("sheet", "save", "projection", "line", "label", "dot", "arrow"))
BLUE, ORANGE, MESH, EDGE, INK, FAINT = (
    style[k] for k in ("BLUE", "ORANGE", "MESH", "EDGE", "INK", "FAINT"))
mpl.rcParams["svg.hashsalt"] = "dg-coordinates"


def export(ax, name):
    ax.figure.canvas.draw()
    boxes = [artist.get_window_extent() for artist in ax.texts]
    for i, box in enumerate(boxes):
        assert all(not box.overlaps(other) for other in boxes[i+1:]), name
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


def strip():
    ax = sheet()
    # Longitude v along the equator, signed meridian distance u. Both
    # coordinates lie within the visible part of this orthographic view.
    U, V, tilt = .84, 1.05, .29
    assert cos(U)*cos(V)*cos(tilt) > sin(U)*sin(tilt)
    view = projection([354, 128], 101, pi/2, tilt)

    def sphere(u, v):
        r = array([cos(u)*cos(v), cos(u)*sin(v), sin(u)])
        du = array([-sin(u)*cos(v), -sin(u)*sin(v), cos(u)])
        dv = array([-r[1], r[0], 0])
        assert np.allclose([du@du, du@dv, dv@dv], [1, 0, cos(u)**2])
        return view(r)

    def plane(u, v):
        return array([110, 114]) + 89*array([v, u])

    for f in (plane, sphere):
        for v in linspace(-V, V, 7):
            line(ax, [f(u, v) for u in linspace(-U, U, 81)], BLUE, 1.45)
        for u in linspace(-U, U, 7):
            line(ax, [f(u, v) for v in linspace(-V, V, 81)], ORANGE, 2.8 if np.isclose(u, 0) else 1.3)
        dot(ax, f(0, 0))
        arrow(ax, f(U-.14, 0), f(U, 0), BLUE, 1.6, 12)
        arrow(ax, f(0, V-.17), f(0, V), ORANGE, 1.8, 12)
        label(ax, f(U, 0)+[0, 14], "u", BLUE, 18)
        label(ax, f(0, V)+[12, 0], "v", ORANGE, 18)
    label(ax, [110, 16], r"C:\ u=0", INK, 17)
    label(ax, [354, 16], r"G(u,v)=\cos^2 u", INK, 17)
    arrow(ax, [223, 113], [254, 113], INK, 1.3, 12)
    label(ax, [239, 129], r"\mathbf{r}", INK, 18)
    export(ax, "geodesic-strip")


def polar():
    ax = sheet()
    # Tilt the view enough to see the curvature but keep the full cap in sight.
    limit, elevation, scale = 1.05, 1.16, 84
    assert limit < elevation
    view = projection([349, 96], scale, 0., elevation)

    def sphere(s, theta):
        radial = array([cos(theta), sin(theta)])
        r = array([*(sin(s)*radial), cos(s)])
        ds = array([*(cos(s)*radial), -sin(s)])
        dt = array([-r[1], r[0], 0])
        assert np.allclose([r@r, ds@ds, ds@dt, dt@dt], [1, 1, 0, sin(s)**2])
        return view(r)

    def plane(s, theta):
        return array([107, 115])+scale*s*array([cos(theta), sin(theta)])

    for f in (plane, sphere):
        for theta in linspace(-pi, pi, 13)[:-1]:
            line(ax, [f(s, theta) for s in linspace(0, limit, 51)], BLUE, 1.25)
        for s in linspace(0, limit, 5)[1:]:
            line(ax, [f(s, theta) for theta in linspace(-pi, pi, 181)], ORANGE, 1.65)
        dot(ax, f(0, 0))
        arrow(ax, f(limit-.18, 0), f(limit, 0), BLUE, 1.8, 12)
        label(ax, f(limit, 0)+[12, 0], "s", BLUE, 18)
    label(ax, [107, 13], r"T_p S", INK, 17)
    label(ax, [349, 21], r"p=\exp_p(0)", INK, 17)
    label(ax, [349, 198], r"S^2", INK, 17)
    arrow(ax, [220, 113], [259, 113], INK, 1.3, 12)
    label(ax, [239, 132], r"\exp_p", INK, 17)
    export(ax, "normal-polar")


def profiles():
    ax = sheet()
    p = lambda s, j: array([59+155*s, 30+46*j])
    for j in (1, 2, 3):
        line(ax, [p(0, j), p(2, j)], FAINT, .7)
        label(ax, p(0, j)+[-13, 0], str(j), INK)
    for s in (1, 2):
        line(ax, [p(s, 0), p(s, np.sinh(s))], FAINT, .75)
        label(ax, p(s, 0)+[0, -15], str(s), INK)
    label(ax, [47, 16], "0", INK)
    arrow(ax, p(0, 0), p(2.42, 0), INK, 1.05, 11)
    arrow(ax, p(0, 0), p(0, 3.91), INK, 1.05, 11)
    label(ax, [448, 30], "s", INK, 18)
    label(ax, [116, 195], r"\frac{L(s)}{2\pi}", INK, 21)
    ss = linspace(0, 2, 161)
    assert np.all(sin(ss[1:]) < ss[1:]) and np.all(ss[1:] < np.sinh(ss[1:]))
    for k, values, color in ((-1, np.sinh(ss), BLUE), (0, ss, "#555555"), (1, sin(ss), ORANGE)):
        line(ax, [p(s, j) for s, j in zip(ss, values)], color, 2.35)
        label(ax, p(2, values[-1])+[43, 0], f"K={k}", color, 18)
    export(ax, "curvature-circles")


def cayley():
    ax = sheet()
    left = lambda w: array([102, 118])+87*array([w.real, w.imag])
    right = lambda z: array([351, 44])+72*array([z.real, z.imag])
    angle = linspace(0, pi, 161)
    line(ax, [left(np.exp(2j*t)) for t in angle], INK, 1.35)
    line(ax, [right(-1.36), right(1.36)], INK, 1.35)
    line(ax, [left(-1), left(1)], BLUE, 2.2)
    arrow(ax, right(0j), right(2.2j), BLUE, 2.2, 13)
    for radius in (1.25, 1., .5):
        # Use the inverse Cayley map so both panels have corresponding endpoints.
        z = radius*np.exp(1j*angle)
        w = (1j-z)/(1j+z)
        assert np.allclose(z, 1j*(1-w)/(1+w))
        assert np.allclose(abs(w[[0, -1]]), 1) and np.all(abs(w[1:-1]) < 1)
        if radius != 1:
            c = (1+radius**2)/(1-radius**2)
            assert np.allclose(abs(w-c)**2, c**2-1)  # orthogonal circles
        else:
            assert np.allclose(w.real, 0)
        color, width = (ORANGE, 2.6) if radius == .5 else (MESH, 1.1)
        line(ax, [left(x) for x in w], color, width)
        line(ax, [right(x) for x in z], color, width)
    for pos in (left(1/3), right(.5j)):
        dot(ax, pos)
    label(ax, [102, 16], r"|w|<1", INK, 16)
    label(ax, [351, 19], r"\mathrm{Im}\,z>0", INK, 16)
    label(ax, [228, 137], r"i\,\frac{1-w}{1+w}", INK, 18)
    arrow(ax, [203, 110], [250, 110], INK, 1.3, 12)
    export(ax, "hyperbolic-models")


if __name__ == "__main__":
    strip()
    polar()
    profiles()
    cayley()

#!/usr/bin/env python3
"""Gauss image, parameter shear and umbilic sections for §§4.3–4.4."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, linspace, pi, sin, sqrt

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save_pair, line, label, arrow, dot, highlight, projection, radial, globe = (
    style[key] for key in ("sheet", "save", "line", "label", "arrow", "dot",
                           "highlight", "projection", "radial", "globe")
)
INK, BLUE, ORANGE, MESH, EDGE, FAINT = (
    style[key] for key in ("INK", "BLUE", "ORANGE", "MESH", "EDGE", "FAINT")
)
mpl.rcParams["svg.hashsalt"] = "dg-principal"


def save(ax, name):
    save_pair(ax, name)
    svg = style["ROOT"] / "public/figures/differential-geometry" / f"{name}.svg"
    svg.write_text("\n".join(row.rstrip() for row in svg.read_text().splitlines()) + "\n")


def point(s, z):
    # R = 1. A rotation about the axis places the chosen point on the visible side.
    return radial(s-pi/2, 1., z)


def vector(ax, start, end, color):
    line(ax, [start, end], "white", 5., 6)
    arrow(ax, start, end, color, 2.1, 13)


def cylinder_grid(ax, view, height, shear=False):
    # Compare the two nets on exactly the same half-cylinder.
    for z in linspace(-height, height, 7):
        rim = np.isclose(abs(z), height)
        if rim:
            line(ax, [view(point(t, z)) for t in linspace(pi/2, 3*pi/2, 97)], FAINT, .98)
        line(ax, [view(point(t, z)) for t in linspace(-pi/2, pi/2, 97)],
             EDGE if rim else MESH, 1.13 if rim else .82)
    for s in (-pi/2, pi/2):
        line(ax, [view(point(s, z)) for z in (-height, height)], EDGE, 1.1)
    # u is constant along a generator or along a helix, respectively.
    for u in np.arange(-6, 7) * (pi/8):
        lo, hi = (-height, height)
        if shear:
            lo, hi = max(lo, -pi/2-u), min(hi, pi/2-u)
        elif abs(u) >= pi/2:
            continue
        if lo < hi:
            line(ax, [view(point(u+z if shear else u, z))
                      for z in linspace(lo, hi, 49)], MESH, .87)


def gauss():
    ax = sheet()
    view = projection([103., 113.], 76., 0., .32)
    cylinder_grid(ax, view, .90)
    _, sphere = globe(ax, array([358., 113.]), 84., 0., .32)
    left, right = -pi/4, 3*pi/8
    arc = linspace(left, right, 121)
    border = [view(point(s, -.6)) for s in arc]+[view(point(s, .6)) for s in arc[::-1]]
    ax.fill(*array(border).T, color="#fbede8", ec="none", zorder=1)
    highlight(ax, border+[border[0]], ORANGE, 2.1)
    label(ax, view(point(-.193, .152)), "D", size=16)
    highlight(ax, [sphere(s-pi/2, 0.) for s in arc], ORANGE, 3.)
    for s in (left, right):
        dot(ax, sphere(s-pi/2, 0.), ORANGE)
    s0 = pi/4
    for z, name in ((-.405, "p"), (.425, "q")):
        p = point(s0, z)
        n = point(s0, 0.)
        assert np.allclose(n, np.cross(point(s0+pi/2, 0.), [0., 0., 1.]))
        vector(ax, view(p), view(p + .85*n), BLUE)
        dot(ax, view(p), BLUE)
        label(ax, view(p)+[-12, -2], name, BLUE)
    dot(ax, sphere(s0-pi/2, 0.), BLUE)
    arrow(ax, [212, 120], [247, 120], INK, 1.25, 14)
    label(ax, [229, 137], "g", size=19)
    label(ax, [358, 14], r"g(p)=g(q)", BLUE)
    label(ax, [287, 191], r"\Sigma", EDGE)
    label(ax, [26, 204], "S", EDGE)
    save(ax, "gauss-cylinder")


def ellipse():
    ax = sheet()
    change = array([[1., 1.], [0., 1.]])
    metric = change.T @ change
    circles = array([[cos(t), sin(t)] for t in linspace(0., 2*pi, 241)])
    coeffs = np.linalg.solve(change, circles.T).T
    assert np.allclose(np.sum((coeffs @ metric)*coeffs, axis=1), 1.)
    for left, center, scale, curve, x, y in (
        (True, array([112., 101.]), 58., coeffs, "a", "b"),
        (False, array([354., 101.]), 65., circles, "a+b", "b")
    ):
        path = center + scale*curve
        ax.fill(*path.T, color="#f5f5fb", ec="none", zorder=1)
        line(ax, path, EDGE, 1.5)
        line(ax, [center-[96, 0], center+[80, 0]], INK, 1.)
        line(ax, [center-[0, 78], center+[0, 74]], INK, 1.)
        arrow(ax, center+[80, 0], center+[92 if left else 84, 0])
        arrow(ax, center+[0, 74], center+[0, 82])
        label(ax, center+[103 if left else 82, 0 if left else -15], x, size=15)
        label(ax, center+[11, 78], y, size=15)
        for index, color in ((0, BLUE), (1, ORANGE)):
            d = curve[60*index]
            target = np.eye(2)[index]
            assert np.allclose(change @ d if left else d, target)
            highlight(ax, [center-scale*d, center+scale*d], color, 2.3)
            for sign in (-1., 1.):
                dot(ax, center+sign*scale*d, color)
        if left:
            label(ax, center+[-66, 78], r"(-1,1)", ORANGE)
            label(ax, center+[62, 22], r"(1,0)", BLUE)
        else:
            label(ax, center+[-35, 76], r"(0,1)", ORANGE)
            label(ax, center+[37, 16], r"(1,0)", BLUE)
        dot(ax, center)
    arrow(ax, [222, 133], [251, 133], INK, 1.3, 12)
    label(ax, [112, 206], r"(a+b)^2+b^2=1", EDGE)
    label(ax, [354, 206], r"\|X\|=1", EDGE)
    save(ax, "principal-ellipse")


def cylinder():
    ax = sheet()
    h, z = .82, array([0., 0., 1.])
    p, t = point(0., 0.), point(pi/2, 0.)
    for shear, center in ((False, 115.), (True, 351.)):
        view = projection([center, 108.], 76., 0., .29)
        cylinder_grid(ax, view, h, shear)
        coordinate_vectors = array([t, t+z if shear else z]).T
        for c, d, color in (([1, 0], t, BLUE), ([-1 if shear else 0, 1], z, ORANGE)):
            assert np.allclose(coordinate_vectors @ c, d)
            vector(ax, view(p), view(p+.76*d), color)
        dot(ax, view(p))
        label(ax, [center, 205], r"(u+v,v)" if shear else r"(s,z)")
        label(ax, [center-42, 12], r"(1,0)", BLUE)
        label(ax, [center+40, 12], r"(-1,1)" if shear else r"(0,1)", ORANGE)
    save(ax, "principal-cylinder")


def umbilics():
    ax = sheet()
    # The only possible sections are x=0 and y=0, respectively.
    origin = array([110., 33.])
    parabola = lambda y: origin + 50.*array([y, y*y/2])
    arrow(ax, origin-[95, 0], origin+[97, 0])
    arrow(ax, origin-[0, 12], origin+[0, 144])
    label(ax, [217, 33], "y")
    label(ax, [122, 174], "z")
    label(ax, [110, 205], r"x=0,\quad 2z=y^2")
    line(ax, [parabola(y) for y in linspace(-1.82, 1.82, 181)], BLUE, 2.)
    line(ax, [parabola(-1), parabola(1)], FAINT, 1.25)
    for y in (-1, 1):
        # Check proportionality of the Hessian and the metric (graph chart).
        metric = np.diag([1., 1.+y*y])
        assert np.allclose(np.diag([.5, 1.]), .5*metric)
        q = parabola(y)
        line(ax, [q, q-[0, 25]], MESH, 1.)
        dot(ax, q, ORANGE)
        label(ax, q-[0, 40], str(y), size=15)
    label(ax, origin+[14, 42], r"\frac{1}{2}", size=18)
    center = array([348., 102.])
    axes = array([sqrt(3.), sqrt(2.), 1.])
    section = lambda x, z: center+52.*array([x, z])
    arrow(ax, center-[101, 0], center+[98, 0])
    arrow(ax, center-[0, 69], center+[0, 74])
    label(ax, [456, 102], "x")
    label(ax, [360, 173], "z")
    label(ax, [348, 205], r"y=0,\quad \frac{x^2}{3}+z^2=1")
    line(ax, [section(sqrt(3.)*cos(t), sin(t)) for t in linspace(0., 2*pi, 241)], BLUE, 2.)
    for i in (-1, 1):
        x = i*sqrt(1.5)
        line(ax, [section(x, -sqrt(.5)), section(x, sqrt(.5))], FAINT, 1.1)
        line(ax, [section(-sqrt(1.5), i*sqrt(.5)), section(sqrt(1.5), i*sqrt(.5))], FAINT, 1.1)
    form = np.diag(axes**-2)
    for i in (-1, 1):
        for j in (-1, 1):
            x, z = i*sqrt(1.5), j*sqrt(.5)
            q = array([x, 0., z])
            assert np.isclose(q @ form @ q, 1.)
            tangents = array([[0., 1., 0.], [z, 0., -x/3]])
            assert np.allclose(tangents @ form @ q, 0.)
            assert np.allclose(tangents @ form @ tangents.T, .5*(tangents @ tangents.T))
            dot(ax, section(x, z), ORANGE)
    label(ax, [348, 16], r"x^2=\frac{3}{2},\quad z^2=\frac{1}{2}", size=17)
    save(ax, "umbilic-points")


if __name__ == "__main__":
    gauss()
    ellipse()
    cylinder()
    umbilics()

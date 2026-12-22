#!/usr/bin/env python3
"""Signed Dupin levels and meridians of surfaces of revolution for §§4.5–4.6."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, cosh, exp, linspace, pi, sin, sqrt, tanh

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save_pair, line, label, arrow, dot, highlight, projection, radial = (
    style[key] for key in ("sheet", "save", "line", "label", "arrow", "dot",
                           "highlight", "projection", "radial")
)
INK, BLUE, ORANGE, MESH, EDGE, FAINT = (
    style[key] for key in ("INK", "BLUE", "ORANGE", "MESH", "EDGE", "FAINT")
)
mpl.rcParams["svg.hashsalt"] = "dg-dupin"


def save(ax, name):
    save_pair(ax, name)
    svg = style["ROOT"] / "public/figures/differential-geometry" / f"{name}.svg"
    svg.write_text("\n".join(row.rstrip() for row in svg.read_text().splitlines()) + "\n")


def levels():
    ax = sheet()
    for center, k, form, sign in ((77, 1, "2x^2+y^2", ">"),
                                  (233, -1, "2x^2-y^2", "<"),
                                  (389, 0, "2x^2", "=")):
        p = array([center, 108])
        label(ax, [center, 204], form, BLUE, 18)
        label(ax, [center, 15], "K"+sign+"0", size=17)
        arrow(ax, p-[61, 0], p+[63, 0])
        arrow(ax, p-[0, 68], p+[0, 70])
        label(ax, p+[67, -10], "x", size=15)
        label(ax, p+[10, 67], "y", size=15)

        def locus(x, y, value):
            assert np.allclose(2*x*x+k*y*y, value)
            path = p+36*np.column_stack((x, y))
            color = {1: BLUE, -1: ORANGE, 0: MESH}[value]
            line(ax, path, color, 2.15 if value else .97, 8 if value else 2)

        y = linspace(-1.7, 1.7, 97)
        if k > 0:
            t = linspace(0, 2*pi, 145)
            locus(cos(t)/sqrt(2), sin(t), 1)
        elif k == 0:
            for s in (-1., 1.):
                locus(np.full_like(y, s/sqrt(2)), y, 1)
        else:
            x = linspace(-sqrt((1.7**2-1)/2), sqrt((1.7**2-1)/2), 73)
            for s in (-1., 1.):
                locus(s*y/sqrt(2), y, 0)
                locus(s*sqrt((1+y*y)/2), y, 1)
                locus(x, s*sqrt(1+2*x*x), -1)
        dot(ax, p)
    save(ax, "dupin-levels")


def mesh(ax, view, profile, ts, rows, *, graph=False):
    """Draw the same meridian in an orthographic view, with level circles."""
    def point(t, v):
        r, z = profile(t)
        return view(radial(v, r, z))

    for v in linspace(-pi, pi, 17)[:-1]:
        edge = v == -pi or v == 0
        line(ax, [point(t, v) for t in ts], EDGE if edge else
             (MESH if graph or v < 0 else FAINT), 1.15 if edge else .75)
    for t in rows:
        edge = t == ts[0] or t == ts[-1]
        for start in (-pi, 0):
            line(ax, [point(t, v) for v in linspace(start, start+pi, 49)],
                 EDGE if edge else (MESH if graph or start else FAINT),
                 1.15 if edge else .75)
    return point


def bell():
    ax = sheet()
    origin = array([26., 54.])
    profile = lambda r: (r, exp(-r*r/2))
    curve = lambda r: origin+60*array(profile(r))
    label(ax, [111, 201], r"z=\exp\!\left(-\frac{\rho^2}{2}\right)", BLUE, 17)
    arrow(ax, origin-[10, 0], origin+[180, 0])
    arrow(ax, origin-[0, 12], origin+[0, 111])
    label(ax, origin+[190, 0], r"\rho")
    label(ax, origin+[12, 110], "z")
    label(ax, origin+[-11, -13], "0")
    label(ax, origin+[-11, 60], "1")
    label(ax, origin+[60, -14], "1", ORANGE)
    rmax = 2.75
    line(ax, [curve(1.), origin+[60, 0]], ORANGE, 1.1)
    line(ax, [curve(r) for r in linspace(0, rmax, 121)], BLUE, 2.25, 8)
    dot(ax, curve(1.), ORANGE)
    label(ax, [54, 136], "K>0", EDGE)
    label(ax, [145, 113], "K<0", EDGE)

    elevation = .69
    assert np.tan(elevation) > exp(-.5)  # No hidden sheet in this view.
    view = projection([342, 103], 42, 0., elevation)
    radii = linspace(0., rmax, 12)
    point = mesh(ax, view, profile, linspace(0., rmax, 49), radii[1:], graph=True)
    assert np.array_equal(np.sign((1-radii*radii)*exp(-radii*radii)),
                          np.sign(1-radii))  # sign of the Hessian determinant
    highlight(ax, [point(1., v) for v in linspace(-pi, pi, 145)], ORANGE, 2.55)
    label(ax, [342, 201], r"\rho=1", ORANGE, 18)
    line(ax, [[342, 188], point(1., pi/2)], ORANGE, 1.05, 6)
    save(ax, "dupin-contact")


def tractrix():
    ax = sheet()
    profile = lambda t: (1/cosh(t), t-tanh(t))
    origin = array([45., 31.])
    curve = lambda t: origin+85*array(profile(t))
    end = 2.58
    ts = linspace(0., end, 85)
    label(ax, [118, 205], r"y=\mathrm{sech}\,t,\quad z=t-\tanh t", BLUE, 16)
    arrow(ax, origin-[12, 0], origin+[138, 0])
    arrow(ax, origin-[0, 12], origin+[0, 151])
    label(ax, origin+[149, 0], "y")
    label(ax, origin+[12, 148], "z")
    label(ax, origin+[85, -15], "1")
    label(ax, origin+[-12, -12], "0")
    line(ax, [curve(t) for t in ts], ORANGE, 2.4, 8)
    # The segment of the tangent ending on the axis has unit length.
    t = 1.2
    r, z = profile(t)
    tangent = array([-r*tanh(t), tanh(t)**2])
    segment = array([0, t])-array([r, z])
    assert np.allclose(tangent, tanh(t)*segment)
    assert np.isclose(segment@segment, 1.)
    endpoint = origin+[0, 85*t]
    line(ax, [curve(t), endpoint], BLUE, 1.9, 8)
    dot(ax, curve(t), BLUE)
    dot(ax, endpoint, BLUE)
    dot(ax, curve(0.), ORANGE)
    label(ax, (curve(t)+endpoint)/2+[-12, -6], "1", BLUE)
    label(ax, endpoint-[12, 0], "t", BLUE)
    label(ax, [151, 75], "t=0", ORANGE)
    line(ax, [[147, 62], curve(0.)+[1, 5]], ORANGE, .95)

    view = projection([345, 38], 94, 0., .265)
    point = mesh(ax, view, profile, ts[::2], linspace(0., end**2, 11)**.5)
    highlight(ax, [point(t, -pi/3) for t in ts], ORANGE, 2.45)
    label(ax, [345, 205], "K=-1", BLUE, 18)
    save(ax, "pseudosphere")


def catenary():
    ax = sheet()
    profile = lambda z: (cosh(z), z)
    origin = array([33., 103.])
    curve = lambda z: origin+64*array(profile(z))
    ts = linspace(-1.2, 1.2, 97)
    assert np.isclose(cosh(0.), 1.) and np.isclose(np.sinh(0.), 0.)
    assert np.allclose(cosh(ts)**2, 1+np.sinh(ts)**2)  # r r'' = 1+r'^2
    label(ax, [112, 205], r"y=\cosh z", BLUE, 18)
    arrow(ax, origin-[12, 0], origin+[157, 0])
    arrow(ax, origin-[0, 87], origin+[0, 85])
    label(ax, origin+[169, 0], "y")
    label(ax, origin+[13, 83], "z")
    label(ax, origin+[-11, -12], "0")
    line(ax, [origin+[64, -73], origin+[64, 73]], MESH, 1.3)
    line(ax, [curve(z) for z in ts], ORANGE, 2.4, 8)
    dot(ax, curve(0.), BLUE)
    label(ax, curve(0.)+[-13, -16], "1", BLUE)
    label(ax, [69, 47], "y=1", EDGE)
    view = projection([345, 101], 57., 0., .21)
    point = mesh(ax, view, profile, ts[::2], ts[::12])
    highlight(ax, [point(z, -pi/3) for z in ts], ORANGE, 2.45)
    highlight(ax, [point(0., v) for v in linspace(-pi, pi, 145)], BLUE, 2.35)
    dot(ax, point(0., -pi/3), BLUE)
    label(ax, [345, 205], "H=0", BLUE, 18)
    save(ax, "catenoid")


if __name__ == "__main__":
    levels()
    bell()
    tractrix()
    catenary()

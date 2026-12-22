#!/usr/bin/env python3
"""Signed height, normal variation and normal curvature for §§4.1–4.2."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, pi, linspace

# The surface drawing helpers use the same orthographic scale in both axes.
style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, line, label, arrow, dot, highlight, projection, radial, saddle = (
    style[key] for key in ("sheet", "save", "line", "label", "arrow", "dot",
                           "highlight", "projection", "radial", "saddle")
)
INK, BLUE, ORANGE, MESH, EDGE, FAINT = (
    style[key] for key in ("INK", "BLUE", "ORANGE", "MESH", "EDGE", "FAINT")
)
mpl.rcParams["svg.hashsalt"] = "dg-normal"


def fill(ax, path):
    # Preblend against white so SVG readers that ignore opacity keep the arrows legible.
    ax.fill(*array(path).T, fc="#f3f3f8", ec="none", zorder=1)


def vector(ax, origin, tip, color, width=1.8):
    line(ax, [origin, tip], "white", width+2.5, 6)
    arrow(ax, origin, tip, color, width, 12)


def height():
    ax = sheet()
    view = projection([114., 108.], 88., -pi/4, .38)
    p = view([0, 0, 0])
    normal = array([0., 0., 1.])
    # The disk lies in the tangent plane; the two colored parabolas are sections.
    disk = [view(radial(t, 1.21, 0.)) for t in linspace(0, 2*pi, 181)]
    fill(ax, disk)
    line(ax, disk, EDGE, .92)
    for swap in (False, True):
        for k in linspace(-1., 1., 11):
            end = np.sqrt(1.1**2-k*k)
            line(ax, [view(saddle(k, t) if swap else saddle(t, k))
                      for t in linspace(-end, end, 49)], FAINT, .74)
    line(ax, [view(saddle(1.1*cos(t), 1.1*sin(t)))
              for t in linspace(0, 2*pi, 241)], MESH, 1.05)
    vector(ax, p, view(1.04*normal), INK, 1.45)
    label(ax, view(1.04*normal)+[12, 1], r"\mathbf{n}")
    label(ax, [218, 80], r"\Pi", EDGE)

    origin = array([278., 108.])
    plot = lambda t, z: origin+[130*t, 132*z]
    arrow(ax, origin-[14, 0], origin+[166, 0])
    arrow(ax, origin-[0, 82], origin+[0, 87])
    label(ax, [277, 206], r"\delta")
    label(ax, [454, 108], "t")
    label(ax, origin+[-10, -12], "0", size=14)
    label(ax, plot(1, 0)+[11, -13], "1", size=14)
    line(ax, [plot(1., -.5), plot(1., .5)], MESH)
    for sign, color in ((1, BLUE), (-1, ORANGE)):
        point = (lambda t: saddle(t, 0)) if sign > 0 else (lambda t: saddle(0, t))
        q = point(1.)
        foot = q - normal*(normal @ q)
        assert np.isclose(normal @ q, sign/2) and np.isclose(foot[2], 0.)
        highlight(ax, [view(point(t)) for t in linspace(0., 1., 75)], color)
        vector(ax, view(foot), view(q), color, 1.6)
        dot(ax, view(foot), INK)
        dot(ax, view(q), color)
        label(ax, view(q)+([8, 27] if sign > 0 else [-2, -23]), "Q_+" if sign > 0 else "Q_-", color)
        z = sign/2
        line(ax, [plot(0., z), plot(1., z)], FAINT)
        label(ax, plot(0., z)-[18, 0], ("" if sign > 0 else "-")+r"\frac{1}{2}", color, 18)
        line(ax, [plot(t, normal @ point(t)) for t in linspace(0., 1., 101)], color, 2.3)
        dot(ax, plot(1., z), color)
        label(ax, plot(.66, .70*sign),
              r"\delta(t,0)=\frac{t^2}{2}" if sign > 0 else r"\delta(0,t)=-\frac{t^2}{2}",
              color, 16)
    dot(ax, p)
    label(ax, p+[0, -15], "p")
    ax.texts[-1].set_bbox(dict(facecolor="white", edgecolor="none", pad=.25))
    save(ax, "second-height")


def cylinder():
    ax = sheet()
    # Equal grid lengths on the two surfaces, despite their different projections.
    flat = projection([117., 103.], 48., -.14, .80)
    cyl = projection([350., 110.], 48., pi/2, .26)
    t0 = pi/2
    values = linspace(-t0, t0, 7)
    plane = lambda u, v: array([u, v, 0.])
    curved = lambda u, v: radial(u, 1., v)
    corners = [flat(plane(u, v)) for u, v in [(-t0, -t0), (t0, -t0), (t0, t0), (-t0, t0)]]
    fill(ax, corners)
    for view, surface in ((flat, plane), (cyl, curved)):
        for k in values:
            edge = abs(k) == t0
            for swap in (False, True):
                line(ax, [view(surface(k, t) if swap else surface(t, k))
                          for t in linspace(-t0, t0, 71)],
                     EDGE if edge else MESH, 1.12 if edge else .74)
        highlight(ax, [view(surface(t, t)) for t in linspace(-t0, t0, 101)], ORANGE, 2.6)
        normals = []
        for t, suffix in ((-pi/3, "-"), (pi/3, "+")):
            p = surface(t, t)
            du = array([1., 0., 0.]) if view is flat else radial(t+pi/2, 1., 0.)
            dv = array([0., 1., 0.]) if view is flat else array([0., 0., 1.])
            normal = np.cross(du, dv)
            assert np.allclose(normal @ (du+dv), 0.) and np.isclose(normal @ normal, 1.)
            normals.append(normal)
            tip = view(p+normal)
            vector(ax, view(p), tip, BLUE, 1.9)
            dot(ax, view(p))
            offset = ([12, 6] if t > 0 else [-10, 12]) if view is flat else [16*np.sign(t), 0]
            label(ax, tip+offset,
                  r"\mathbf{n}_"+suffix, BLUE)
        assert np.isclose(normals[0] @ normals[1], 1 if view is flat else -.5)
    label(ax, [116, 201], r"(t,t,0)", INK)
    label(ax, [118, 18], r"\mathbf{n}_-=\mathbf{n}_+", BLUE)
    arrow(ax, [226, 105], [255, 105], width=1.3, size=12)
    label(ax, [351, 203], r"(\cos t,\sin t,t)", INK)
    label(ax, [350, 13], r"\mathbf{n}_-\ne\mathbf{n}_+", BLUE)
    save(ax, "second-cylinder")


def centers():
    ax = sheet()
    # Coordinates in the normal plane: n to the right and e = n × T upward.
    p, origin = array([178., 104.]), array([401., 104.])
    left = lambda x: p+134.*x
    right = lambda x: origin+60.*x
    for base, xstart, xend in ((p, 15, 216), (origin, 282, 440)):
        arrow(ax, [xstart, 104], [xend, 104])
        arrow(ax, base-[0, 84], base+[0, 80])
        label(ax, [xend+10, 104], r"\mathbf{n}", size=15)
        label(ax, base+[11, 81], r"\mathbf{e}", size=15)
        label(ax, base+[10, -12], "p")
        dot(ax, base)
    angles = linspace(0., 2*pi, 241)
    circle = [left(array([cos(t)-1., sin(t)])/2) for t in angles]
    fill(ax, circle)
    line(ax, circle, EDGE, 1.45)
    line(ax, [right(array([-1., y])) for y in (-1.35, 1.35)], MESH, 1.5)
    for q, color in ((1., ORANGE), (-1., ORANGE), (0., BLUE)):
        k = array([-1., q])
        c = k/(k @ k)
        assert np.isclose(c @ c + c[0], 0.) and np.isclose(c @ k, 1.)
        suffix = ("1" if q > 0 else "-1" if q < 0 else "0")
        for base, dest, symbol in ((p, left(c), "C"), (origin, right(k), "K")):
            vector(ax, base, dest, color, 1.7)
            dot(ax, dest, color)
            shift = [-23, q*6] if q != 0 else [-16, 14]
            label(ax, dest+shift, symbol+"_{"+suffix+"}", color, 15)
    label(ax, [112, 201], r"C(q)=\frac{(-1,q)}{1+q^2}", BLUE, 17)
    label(ax, [350, 203], r"K(q)=(-1,q)", BLUE, 17)
    save(ax, "normal-centers")


def euler():
    ax = sheet()
    center, radius = array([99., 108.]), 73.
    direction = lambda t: center+radius*array([cos(t), sin(t)])
    angles = linspace(0, 2*pi, 241)
    line(ax, [direction(t) for t in angles], MESH, 1.18)
    arrow(ax, center-[88, 0], center+[90, 0])
    arrow(ax, center-[0, 87], center+[0, 88])
    label(ax, [198, 108], "x")
    label(ax, [99, 206], "y")
    # Graph at the origin of z=xy with upward normal, in its orthonormal xy basis.
    form = array([[0., 1.], [1., 0.]])
    origin = array([244., 108.])
    graph = lambda t, k: origin+[184*t/pi, 60*k]
    arrow(ax, origin-[15, 0], origin+[202, 0])
    arrow(ax, origin-[0, 83], origin+[0, 84])
    label(ax, [244, 206], r"\kappa_n")
    label(ax, [455, 107], r"\theta")
    label(ax, origin+[-10, -12], "0", size=14)
    label(ax, graph(pi/2, 0)+[13, 14], r"\frac{\pi}{2}", size=18)
    label(ax, graph(pi, 0)+[8, -14], r"\pi")
    label(ax, [346, 203], r"\kappa_n=\sin 2\theta", BLUE)
    for sign, t, color in ((1, pi/4, BLUE), (-1, 3*pi/4, ORANGE)):
        d = array([cos(t), sin(t)])
        assert np.allclose(form @ d, sign*d)
        highlight(ax, [direction(t+pi), direction(t)], color, 2.1)
        for angle in (t, t+pi):
            dot(ax, direction(angle), color)
        label(ax, direction(t)+[14*sign, 17], "y=x" if sign > 0 else "y=-x", color)
        arc = linspace(t-pi/4, t+pi/4, 101)
        curvature = [array([cos(a), sin(a)]) @ form @ array([cos(a), sin(a)]) for a in arc]
        assert np.allclose(curvature, sin(2*arc))
        line(ax, [graph(0., sign), graph(t, sign), graph(t, 0.)], FAINT, 1.)
        label(ax, graph(0., sign)+[-13, 0], str(sign), color, 15)
        label(ax, graph(t, 0.)-[0, 16*sign], r"\frac{\pi}{4}" if sign > 0 else r"\frac{3\pi}{4}", color, 18)
        line(ax, [graph(a, k) for a, k in zip(arc, curvature)], color, 2.4, 4)
        dot(ax, graph(t, sign), color)
    dot(ax, center)
    save(ax, "normal-euler")


if __name__ == "__main__":
    height()
    cylinder()
    centers()
    euler()

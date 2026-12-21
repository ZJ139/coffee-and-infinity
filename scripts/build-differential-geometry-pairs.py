#!/usr/bin/env python3
"""Figures for §§2.7–2.8. Run with NumPy and Matplotlib. All coordinates in pt."""
from pathlib import Path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, pi, linspace

mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyArrowPatch

ROOT = Path(__file__).resolve().parents[1]
INK, BLUE, ORANGE = "#141413", "#10136B", "#D97757"
mpl.rcParams.update({
    "font.size": 16, "mathtext.fontset": "cm", "figure.facecolor": "white",
    "svg.hashsalt": "dg-pairs", "svg.fonttype": "path", "pdf.fonttype": 42,
    "path.simplify": False, "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round"
})


def sheet():
    fig = plt.figure(figsize=(466/72, 222/72))
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, 466), ylim=(0, 222), aspect="equal")
    ax.axis("off")
    return ax


def save(ax, stem):
    for fmt, folder, meta in (
        ("svg", "public/figures/differential-geometry", {"Date": None}),
        ("pdf", "print/differential-geometry-figures", {"CreationDate": None}),
    ):
        (ROOT/folder).mkdir(parents=True, exist_ok=True)
        ax.figure.savefig(ROOT/folder/f"{stem}.{fmt}", metadata=meta)
    plt.close(ax.figure)


def label(ax, p, tex, color=INK, size=16):
    ax.text(*p, "$"+tex+"$", ha="center", va="center", color=color, fontsize=size, zorder=8)


def stroke(ax, pts, color=INK, width=1.0, z=3):
    ax.plot(*array(pts).T, color=color, lw=width, zorder=z)


def dot(ax, p, color=INK):
    ax.add_patch(Circle(p, radius=3., facecolor=color, edgecolor="white", lw=.75, zorder=7))


def mark(ax, p, text, offset, color=INK):
    dot(ax, p, color)
    label(ax, p+offset, text, color)


def arrow(ax, a, b, color=INK, width=1., size=10, z=4):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", lw=width, mutation_scale=size,
                                 shrinkA=0, shrinkB=0, color=color, zorder=z))


def projection(origin, zoom, azimuth, elevation):
    a, e = azimuth, elevation
    axes = array([[cos(a), sin(a), 0], [-sin(a)*sin(e), cos(a)*sin(e), cos(e)]])
    assert np.allclose(axes @ axes.T, np.eye(2))
    return lambda p: origin+zoom*(axes @ p)


def helix(t, radius=1., rise=.5):
    return array([radius*cos(t), radius*sin(t), rise*t])


def involute(t, rise=.5):
    # Subtract arc length times unit tangent and check the same point in the section.
    velocity = array([-sin(t), cos(t), rise])
    q = helix(t, rise=rise) - t*velocity
    assert np.allclose(q, [cos(t)+t*sin(t), sin(t)-t*cos(t), 0.])
    assert np.isclose(velocity @ (t*helix(t, rise=0.)), 0.)
    return q


def bertrand():
    ax = sheet()
    view = projection(array([110., 95.]), 41, pi/4, .155)
    above = projection(array([351., 110.]), 42, 0, pi/2)
    for t in linspace(-pi, 2*pi, 43):
        normal = -helix(t, rise=0.)
        assert np.allclose(helix(t, 2.) + normal, helix(t))
        for r in (1., 2.):
            assert np.isclose(normal @ array([-r*sin(t), r*cos(t), .5]), 0.)
    arrow(ax, view([0, 0, -1.9]), view([0, 0, 3.]), width=.85)
    label(ax, [101, 207], "z")
    for radius, color in ((1., BLUE), (2., ORANGE)):
        stroke(ax, [view(helix(t, radius)) for t in linspace(-pi, 1.58*pi, 130)], color, 2.2)
        ax.add_patch(Circle(above([0, 0, 0]), 42*radius, ec=color, fill=False, lw=2.2))
    for i, t in enumerate([-pi*.75, pi*.25, pi*1.25]):
        center = view([0., 0., .5*t])
        a, b = [view(helix(t, r)) for r in (1., 2.)]
        stroke(ax, [center, b], width=.85)
        if i == 1:
            mark(ax, a, "P_1", [-20, 13], BLUE)
            mark(ax, b, "P_2", [12, -10], ORANGE)
            arrow(ax, a, a+[-31, 0], width=1.6, size=12)
            label(ax, a+[-21, -15], r"\mathbf{N}")
        else:
            dot(ax, a, BLUE)
            dot(ax, b, ORANGE)

    origin = above([0, 0, 0])
    ray = helix(pi/4, rise=0.)
    p, q = [above(r*ray) for r in (1., 2.)]
    arrow(ax, q, origin, width=1.5, size=12)
    mark(ax, origin, "O", [-12, -10])
    for i, point, color in ((1, p, BLUE), (2, q, ORANGE)):
        mark(ax, point, "P_"+str(i), [23, -5], color)
        d = array([-1., 1.])/np.sqrt(2)
        arrow(ax, point-14*d, point+29*d, color, 1.5, 11)
        n = -array([1., 1.])/np.sqrt(2)
        stroke(ax, [point+6*n, point+6*(n+d), point+6*d], width=.85)
    label(ax, [277, 209], "xy")
    label(ax, [351, 11], r"|P_2-P_1|=1")
    save(ax, "bertrand-helices")


T = 3*pi/4


def helix_unwinding():
    ax = sheet()
    view = projection(array([102., 84.]), 53, .21, .61)
    A = helix(0.)
    P, D, Q = helix(T), helix(T, rise=0.), involute(T)
    assert np.allclose([np.linalg.norm(D-P), np.linalg.norm(Q-D), np.linalg.norm(Q-P)],
                       T*array([.5, 1., np.sqrt(5)/2]))
    assert np.isclose((P-D) @ (Q-D), 0.)
    assert np.isclose(D @ (Q-D), 0.)
    corners = [view([x, y, 0]) for x, y in
               [(-1.40, -1.40), (1.93, -1.40), (1.93, 3.50), (-1.4, 3.50)]]
    ax.fill(*array(corners).T, color=BLUE, alpha=.036, zorder=0)
    stroke(ax, corners+[corners[0]], BLUE, .48, 1)
    stroke(ax, [view(helix(t, rise=0.)) for t in linspace(0, 2*pi, 96)], INK, .8)
    spine = [view(helix(t)) for t in linspace(0, T+.39, 62)]
    stroke(ax, [view(involute(t)) for t in linspace(0, T, 65)], ORANGE, 2.5)
    stroke(ax, [view(P), view(D), view(Q)], INK, 1.05)
    stroke(ax, spine, "white", 4.8)
    stroke(ax, spine, BLUE, 2.3)
    stroke(ax, [view(P), view(Q)], INK, 1.65)
    mark(ax, view(A), "A", [14, -10])
    mark(ax, view(D), "D", [-18, 12])
    mark(ax, view(P), "P", [4, 14], BLUE)
    mark(ax, view(Q), "Q", [17, 6], ORANGE)
    label(ax, [157, 15], "z=0")

    # The triangle at the right is shown without projection foreshortening.
    d = array([284., 71.])
    p, q = d+[0, 75], d+[150, 0]
    stroke(ax, [p, d], BLUE, 1.85)
    stroke(ax, [d, q], ORANGE, 1.85)
    stroke(ax, [p, q], INK, 1.65)
    stroke(ax, [d+[0, 9], d+[9, 9], d+[9, 0]])
    mark(ax, p, "P", [-5, 14], BLUE)
    mark(ax, d, "D", [-9, -11])
    mark(ax, q, "Q", [13, -5], ORANGE)
    label(ax, (p+d)/2+[-18, 0], r"\frac{t}{2}", BLUE, 20)
    label(ax, (q+d)/2+[0, -14], "t", ORANGE, 18)
    label(ax, (p+q)/2+[19, 24], r"\frac{\sqrt{5}}{2}t", INK, 20)
    label(ax, [356, 23], r"t=\frac{3\pi}{4}", INK, 19)
    save(ax, "helix-involute")


def circle_unwinding():
    ax = sheet()
    view = projection(array([96., 76.]), 52, 0., pi/2)
    O = view([0, 0, 0])
    A, P, Q = view(helix(0.)), view(helix(T, rise=0.)), view(involute(T))
    ax.add_patch(Circle(O, 52, ec=INK, fill=False, lw=.9))
    stroke(ax, [view(helix(t, rise=0.)) for t in linspace(0, T, 51)], BLUE, 2.35)
    stroke(ax, [view(involute(t, rise=0.)) for t in linspace(0, T, 68)], ORANGE, 2.35)
    stroke(ax, [O, P, Q], INK, 1.45)
    stroke(ax, [O, A])
    u, v = (O-P)/52, (Q-P)/(52*T)
    assert np.isclose(u@v, 0.)
    stroke(ax, [P+8*u, P+8*(u+v), P+8*v])
    stroke(ax, [O+17*array([cos(t), sin(t)]) for t in linspace(0, T, 25)])
    label(ax, O+[13, 26], "t")
    mark(ax, O, "O", [-9, -12])
    mark(ax, A, "A", [14, -4])
    mark(ax, P, "P", [-13, 7], BLUE)
    mark(ax, Q, "Q", [14, 6], ORANGE)
    label(ax, (P+Q)/2+[-19, 13], "t", size=18)
    label(ax, [213, 108], r"t=\frac{3\pi}{4}", size=19)
    label(ax, [213, 70], r"a=1")
    for sign, color in ((1, ORANGE), (-1, BLUE)):
        def curve(t):
            return array([280., 111.])+321*(involute(sign*t, rise=0.)[:2]-[1., 0.])
        stroke(ax, [curve(t) for t in linspace(0, .96, 45)], color, 2.35)
        t = .77
        arrow(ax, curve(t-sign*.03), curve(t+sign*.03), color, 1.6, 12)
        label(ax, [321, 111+62*sign], "t>0" if sign==1 else "t<0", color)
    mark(ax, array([280., 111.]), "A", [-14, 0])
    save(ax, "circle-involute")


def turning():
    ax = sheet()
    first = array([110., 110.])
    second = array([350., 38.])
    arrow(ax, first-[100, 0], first+[101, 0])
    arrow(ax, first-[0, 99], first+[0, 99])
    arrow(ax, second-[100, 0], second+[96, 0])
    arrow(ax, second-[0, 13], second+[0, 130])
    label(ax, first+[112, 0], "x")
    label(ax, first+[-11, 96], "y")
    label(ax, second+[106, 0], "x")
    label(ax, second+[-11, 128], r"\theta")
    label(ax, [44, 192], "y=x^3")
    label(ax, [350, 196], r"\theta=\arctan(3x^2)")
    for sign, color in ((-1, BLUE), (1, ORANGE)):
        x = linspace(0., sign, 70)
        stroke(ax, first+84*np.c_[x, x**3], color, 2.5)
        stroke(ax, second+88*np.c_[x, np.arctan(3*x*x)], color, 2.5)
        c = .78*sign
        p = first+84*array([c, c**3])
        direction = array([1., 3*c**2])
        tangent = direction/np.linalg.norm(direction)
        normal = array([-tangent[1], tangent[0]])
        arrow(ax, p-27*tangent, p+38*tangent, INK, 1.35, 11)
        arrow(ax, p, p+26*normal, INK, 1.35, 11)
        stroke(ax, [p+7*tangent, p+7*(tangent+normal), p+7*normal], width=.8, z=6)
        dot(ax, p, color)
        a = .75*sign
        point = second + 88*array([a, np.arctan(3*a*a)])
        direction = array([1., 6*a/(1+9*a**4)])
        tangent = direction/np.linalg.norm(direction)
        arrow(ax, point-12*tangent, point+14*tangent, color, 1.6, 12)
        label(ax, [350+56*sign, 59], r"\kappa_r<0" if sign==-1 else r"\kappa_r>0", color)
    dot(ax, first)
    dot(ax, second)
    label(ax, first+[10, -11], "0")
    label(ax, second+[11, -13], "0")
    save(ax, "signed-turn")


if __name__ == "__main__":
    bertrand()
    helix_unwinding()
    circle_unwinding()
    turning()

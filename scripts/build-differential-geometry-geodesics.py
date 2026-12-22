"""Exact coordinate plots for §§6.1–6.2, exported as matching SVG and vector PDF."""
from pathlib import Path
from runpy import run_path
import matplotlib as mpl
import numpy as np
from numpy import array, cos, sin, pi, linspace

style = run_path(str(Path(__file__).with_name('build-differential-geometry-surfaces.py')))
sheet, save, projection, line, highlight, label, dot, arrow = (
    style[k] for k in ('sheet', 'save', 'projection', 'line', 'highlight', 'label', 'dot', 'arrow'))
BLUE, ORANGE, MESH, EDGE, INK, FAINT = (style[k] for k in ('BLUE', 'ORANGE', 'MESH', 'EDGE', 'INK', 'FAINT'))
mpl.rcParams["svg.hashsalt"] = "dg-geodesics"


def export(ax, name):
    save(ax, name)
    svg = style["ROOT"] / f"public/figures/differential-geometry/{name}.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


def frame():
    ax = sheet()
    alpha = pi/7
    n = array([1., 0., 0.])
    T = array([0., cos(alpha), sin(alpha)])
    Q = np.cross(n, T)
    assert np.allclose(np.cross(T, Q), n)
    view = projection([105, 118], 60, 1.22, .34)

    def point(t, z):
        return view(array([cos(t), sin(t), z]))

    ts = linspace(-1.4, 1.16, 110)
    for z in linspace(-1.1, 1.1, 9):
        line(ax, [point(t, z) for t in ts], EDGE if abs(z) == 1.1 else MESH)
    for t in linspace(ts[0], ts[-1], 13):
        line(ax, [point(t, z) for z in (-1.1, 1.1)], MESH)
    highlight(ax, [point(t, t*np.tan(alpha)) for t in ts], BLUE, 2.6)
    for vec, name, shift in ((T, 'T', [10, 6]), (Q, 'Q', [-7, 14]), (n, 'n', [10, -7])):
        tip = view(n+vec)
        arrow(ax, view(n), tip, ORANGE if name == 'n' else INK, 1.8, 13)
        label(ax, tip+shift, name, ORANGE if name == 'n' else INK, 19)
    dot(ax, view(n), BLUE)
    # Develop the same arc onto the plane (R theta,z), R=1.
    p = lambda x, z: array([358, 106])+64*array([x, z])
    for u in linspace(-1.4, 1.4, 9):
        line(ax, [p(u, -1.1), p(u, 1.1)], FAINT)
    for z in linspace(-1.1, 1.1, 9):
        line(ax, [p(-1.4, z), p(1.4, z)], FAINT)
    arrow(ax, p(-1.44, 0), p(1.46, 0), EDGE)
    arrow(ax, p(0, -1.14), p(0, 1.3), EDGE)
    label(ax, [357, 202], 'z', EDGE)
    label(ax, [439, 90], 'x', EDGE)
    highlight(ax, [p(t, t*np.tan(alpha)) for t in (ts[0], ts[-1])], BLUE)
    for u, v, name, d in ((T[1], T[2], 'T', [2, 14]), (Q[1], Q[2], 'Q', [-10, 5])):
        arrow(ax, p(0, 0), p(u, v), INK, 1.7, 13)
        label(ax, p(u, v)+d, name, INK, 18)
    dot(ax, p(0, 0), BLUE)
    for artist in ax.texts:
        artist.set_bbox(dict(facecolor="white", edgecolor="none", pad=.35))
    label(ax, [355, 17], r'k_g=0', BLUE, 17)
    label(ax, [103, 17], r'k_n=-\cos^2\!\alpha/R', BLUE, 17)
    export(ax, 'darboux-frame')


def project():
    ax = sheet()
    view = projection([218, 52], 158, .12, .58)
    p = lambda x, y, z: view(array([x, y, z]))
    ts = linspace(-1., 1., 101)
    for y in linspace(-.1, 1.05, 6):
        line(ax, [p(x, y, 0) for x in (-1, 1)], FAINT, .75)
    for x in linspace(-1, 1, 11):
        line(ax, [p(x, y, 0) for y in (-.1, 1.05)], FAINT, .75)
        line(ax, [p(x, x*x, z) for z in (0., x*x/2)], EDGE, 1.05)
    for z, color in ((0., ORANGE), (.5, BLUE)):
        highlight(ax, [p(t, t*t, z*t*t) for t in ts], color)
    for x, y, z, name, d in ((.53, 0, 0, 'T', [8, -3]), (0, .64, 0, 'Q', [10, 2]), (0, 0, .81, 'n', [0, 12])):
        arrow(ax, p(0,0,0), p(x,y,z), INK, 1.5, 11)
        label(ax, p(x,y,z)+d, name, INK, 17)
    dot(ax, p(0, 0, 0))
    label(ax, [211, 36], 'p')
    label(ax, p(1, 1, .5)+[16, 1], 'C', BLUE, 20)
    label(ax, p(1, 1, 0)+[16, 0], r'\widetilde C', ORANGE, 19)
    label(ax, [404, 18], r'\Pi:\ z=0', EDGE, 17)
    export(ax, 'tangent-projection')


def lifts():
    ax = sheet()
    # Draw to scale with h = 4R, translating the lifts by integral periods.
    h = 4.
    p = lambda x, z: array([229, 46])+27*array([x, z])
    arrow(ax, p(-7.65, 0.), p(7.75, 0.), EDGE)
    arrow(ax, p(0., -.4), p(0., 5.68), EDGE)
    label(ax, [449, 46], 'x', EDGE)
    label(ax, [212, 199], 'z', EDGE)
    line(ax, [p(-7.2, h), p(7.2, h)], MESH)
    label(ax, p(7.7, h), 'h', EDGE)
    for k, title, xlab in ((-1, 'B_{-1}', r'-2\pi R'), (1, 'B_1', r'2\pi R'), (0, 'B_0', '0')):
        x = k*2*pi
        color = BLUE if k else ORANGE
        if k:
            line(ax, [p(x, 0), p(x, h)], MESH)
        highlight(ax, [p(0, 0), p(x, h)], color, 2.4)
        dot(ax, p(x,h), color)
        label(ax, p(x, h)+([0, 17] if k else [19, 12]), title, color, 18)
        label(ax, p(x, 0)+[0, -20], xlab, EDGE, 16)
        assert np.allclose([cos(x),sin(x),h], [1,0,h])
        assert np.isclose(np.linalg.norm(p(x,h)-p(0,0))/27, np.hypot(x,h))
    dot(ax, p(0, 0))
    label(ax, p(0,0)+[-19, -15], 'A', INK, 17)
    export(ax, 'cylinder-lifts')


def variation():
    ax = sheet()
    p = lambda s, t: array([103+82*s, 111+82*t*sin(s)])
    ss = linspace(0, pi, 101)
    for t in (-1., -.5, 0., .5, 1.):
        line(ax, [p(s, t) for s in ss], BLUE if t == 0 else EDGE, 2.5 if t == 0 else 1.15)
        assert np.allclose(p(0,t), p(0,0)) and np.allclose(p(pi,t), p(pi,0))
    for s in linspace(pi/6, 5*pi/6, 5):
        line(ax, [p(s, -1), p(s, 0)], MESH)
        arrow(ax, p(s,0), p(s,1), ORANGE, 1.9, 12)
    for s, txt, shift in ((0, '(0,0)', -33), (pi, r'(\pi,0)', 35)):
        dot(ax, p(s, 0), BLUE)
        label(ax, p(s,0)+[shift,0], txt, BLUE, 17)
    label(ax, [232, 207], r'V', ORANGE, 17)
    label(ax, [320, 182], r'C_1', EDGE, 17)
    label(ax, [320, 40], r'C_{-1}', EDGE, 17)
    label(ax, [253, 98], r'C_0', BLUE, 17)
    export(ax, 'fixed-variation')


if __name__ == '__main__':
    frame()
    project()
    lifts()
    variation()

#!/usr/bin/env python3
"""Vector diagrams for §2.6, generated with NumPy and Matplotlib."""
from pathlib import Path

import matplotlib as mpl
import numpy as np

mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyArrowPatch

ROOT = Path(__file__).resolve().parents[1]
INK, NAVY, ORANGE = "#141413", "#10136B", "#D97757"
mpl.rcParams.update({
    "font.size": 16, "mathtext.fontset": "cm", "figure.facecolor": "white",
    "svg.hashsalt": "dg-contact", "svg.fonttype": "path", "pdf.fonttype": 42,
    "path.simplify": False, "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round"
})


def sheet(height):
    width = 466
    fig = plt.figure(figsize=(width / 72, height / 72))
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, width), ylim=(0, height), aspect="equal")
    ax.axis("off")
    return ax


def save(ax, stem):
    for fmt, folder, meta in (
        ("svg", "public/figures/differential-geometry", {"Date": None}),
        ("pdf", "print/differential-geometry-figures", {"CreationDate": None}),
    ):
        (ROOT / folder).mkdir(parents=True, exist_ok=True)
        ax.figure.savefig(ROOT / folder / f"{stem}.{fmt}", metadata=meta)
    plt.close(ax.figure)


def label(ax, p, tex, color=INK, size=16):
    ax.text(*p, "$" + tex + "$", ha="center", va="center", color=color, fontsize=size, zorder=8)


def line(ax, pts, color=INK, width=1, z=3):
    ax.plot(*np.asarray(pts).T, color=color, lw=width, zorder=z)


def dot(ax, p, color=INK, r=2.9):
    ax.add_patch(Circle(p, radius=r, facecolor=color, edgecolor="white", lw=.75, zorder=7))


def arrow(ax, tail, head, color=INK, width=1, size=10, z=2):
    ax.add_patch(FancyArrowPatch(tail, head, arrowstyle="-|>", lw=width, mutation_scale=size,
                                 shrinkA=0, shrinkB=0, color=color, zorder=z))


def projections():
    ax = sheet(222)
    kappa = 2

    def model(s, tau):
        return np.array([s, kappa*s**2/2, kappa*tau*s**3/6])

    def plot(origin, scale, dims, tau):
        # Each view is an orthogonal projection, with equal units on both axes.
        a, b = dims
        origin = np.array(origin)
        w, h = scale + 9, scale + 8
        arrow(ax, origin - [w if a == 0 else 12, 0], origin + [w, 0])
        arrow(ax, origin - [0, h if b == 2 else 10], origin + [0, h])
        label(ax, origin + [w + 10, 0], "xyz"[a])
        label(ax, origin + [12, h], "xyz"[b])

        def point(s):
            return origin + scale * model(s, tau)[[a, b]]

        for sign, color in ((-1, NAVY), (1, ORANGE)):
            line(ax, [point(s) for s in np.linspace(0, sign, 57)], color, 2.25)
            # Arrow direction is increasing parameter, including on the incoming branch.
            s = .78 * sign
            arrow(ax, point(s-.055), point(s+.055), color, 1.6, 12, 6)
        dot(ax, origin, r=2.45)

    for s in np.linspace(-1, 1, 129):
        x, y, z = model(s, 3)
        assert np.allclose(model(s, -3), [x, y, -z])
        assert np.allclose([y, z, z*z], [x*x, x**3, y**3])
    plot((67, 79), 53, (0, 1), 3)
    label(ax, (67, 200), r"\kappa_0=2")
    label(ax, (67, 176), r"-1\leq t\leq 1")
    for y, color, legend in [(44, NAVY, "t<0"), (19, ORANGE, "t>0")]:
        line(ax, [[25, y], [50, y]], color, 2.6)
        label(ax, (83, y), legend)
    for y, tau in ((166, 3), (56, -3)):
        label(ax, (183, y), rf"\tau_0={tau}")
        plot((268, y), 38, (0, 2), tau)
        plot((373, y), 38, (1, 2), tau)
    save(ax, "local-projections")


def centers():
    ax = sheet(222)
    # Normal-plane coordinates (N, B), so T = N x B points towards the viewer.
    # c = rho'/tau is chosen independently of the projection example above.
    rho, c = 1., .75
    P, C, A = np.array([0., 0.]), np.array([rho, 0.]), np.array([rho, c])
    assert np.isclose(np.linalg.norm(A - P), 1.25)
    assert np.isclose((C - P) @ (A - C), 0.)
    ref = np.array([55., 103.])
    scale = 48.

    def at(p):
        return ref + scale*p

    for t in (-.7, 0., c):
        # The normal plane contains the centers and cuts the spheres in great circles.
        center = np.array([rho, t])
        radius = np.hypot(rho, t)
        for pt in (P, 2*C):
            assert np.isclose(np.linalg.norm(pt - center), radius)
        main = t == c
        ax.add_patch(Circle(at(center), radius*scale, fill=False, edgecolor=NAVY if main else INK,
                            lw=2.2 if main else .85, zorder=1))
        dot(ax, at(center), NAVY if main else INK)
    arrow(ax, ref - [23, 0], ref + [143, 0])
    arrow(ax, ref - [0, 82], ref + [0, 106])
    label(ax, ref + [159, 0], r"\mathbf{N}_0")
    label(ax, ref + [-18, 106], r"\mathbf{B}_0")
    label(ax, (24, 13), r"\odot\,\mathbf{T}_0")
    line(ax, [at(C) - [0, 100], at(C) + [0, 110]], ORANGE, 2)
    line(ax, [ref, at(A)], NAVY, 1.8)
    dot(ax, ref)
    label(ax, ref + [-20, -12], "P")
    label(ax, at(C) + [11, -12], "C")
    label(ax, at(A) + [13, -2], "A", NAVY)

    # Enlarge the same right triangle. The horizontal leg is the curvature radius,
    # the vertical leg the signed offset along B, the hypotenuse the sphere radius.
    p, q, a = np.array([242., 65.]) + 134*np.array([P, C, A])
    line(ax, [p, q], INK, 1.6)
    line(ax, [q, a], ORANGE, 2.1)
    line(ax, [p, a], NAVY, 2.1)
    line(ax, [q - [10, 0], q + [-10, 10], q + [0, 10]])
    for pos, offset, name in ((p, [-8, -11], "P"), (q, [9, -11], "C"), (a, [4, 13], "A")):
        color = NAVY if name == "A" else INK
        dot(ax, pos, color)
        label(ax, pos + offset, name, color)
    label(ax, (p + q)/2 + [0, -17], r"\rho_0=1", size=17)
    label(ax, (a + q)/2 + [44, 0], r"\frac{\rho'_0}{\tau_0}=\frac{3}{4}", size=20)
    label(ax, (p + a)/2 + [-28, 29], r"R=\frac{5}{4}", NAVY, 19)
    save(ax, "contact-centers")


if __name__ == "__main__":
    projections()
    centers()

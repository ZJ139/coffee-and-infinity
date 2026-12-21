#!/usr/bin/env python3
"""Two vector figures for §2.5. Only NumPy and Matplotlib are required."""
from pathlib import Path

import matplotlib as mpl
import numpy as np

mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyArrowPatch

ROOT = Path(__file__).resolve().parents[1]
SVG = ROOT / "public/figures/differential-geometry"
PDF = ROOT / "print/differential-geometry-figures"
INK, NAVY, ORANGE = "#141413", "#10136B", "#D97757"
PI = np.pi
mpl.rcParams.update({
    "font.size": 15, "mathtext.fontset": "cm", "figure.facecolor": "white",
    "svg.hashsalt": "dg-reconstruction", "svg.fonttype": "path", "pdf.fonttype": 42,
    "path.simplify": False, "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round"
})


def sheet(height):
    width = 466
    fig = plt.figure(figsize=(width / 72, height / 72))
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, width), ylim=(0, height), aspect="equal")
    ax.axis("off")
    return ax


def save(ax, stem):
    for folder in (SVG, PDF):
        folder.mkdir(parents=True, exist_ok=True)
    ax.figure.savefig(SVG / (stem + ".svg"), metadata={"Date": None})
    ax.figure.savefig(PDF / (stem + ".pdf"), metadata={"CreationDate": None})
    plt.close(ax.figure)


def label(ax, p, tex, color=INK, size=15):
    ax.text(*p, "$" + tex + "$", ha="center", va="center", color=color, fontsize=size, zorder=8)


def line(ax, pts, color=INK, width=1, z=3):
    ax.plot(*np.asarray(pts).T, color=color, lw=width, zorder=z)


def dot(ax, p, color=INK, r=2.9):
    ax.add_patch(Circle(p, radius=r, facecolor=color, edgecolor="white", lw=.75, zorder=7))


def arrow(ax, start, end, color=ORANGE, width=1.9, head=12):
    ax.add_patch(FancyArrowPatch(start, end, arrowstyle="-|>", lw=width, mutation_scale=head,
                                 shrinkA=0, shrinkB=0, color=color, zorder=6))


def helix():
    ax = sheet(227)
    # One orthographic view for both panels. Each orange arrow is the projection
    # of the same unit tangent before and after translation to the origin.
    a, b, tilt = -.47, np.sqrt(1 - .47**2), .30
    h, k = np.sin(tilt), np.cos(tilt)
    proj = np.array([[-a, b, 0], [-b*h, -a*h, k]])
    assert np.allclose(proj @ proj.T, np.eye(2))
    e3 = np.array([0., 0., 1.])
    base, origin = np.array([109., 41.]), np.array([337., 94.])
    scale, radius = 26, 78

    def point(t):
        return np.array([2*np.cos(t), 2*np.sin(t), t])

    def tangent(t):
        return np.array([-2*np.sin(t), 2*np.cos(t), 1.]) / np.sqrt(5.)

    arrow(ax, base - [0, 22], base + [0, 165], INK, 1, 10)
    label(ax, base + [-14, 164], r"\mathbf{e}_3")
    ts = np.linspace(0, 2.26 * PI, 289)
    line(ax, [base + scale * (proj @ point(t)) for t in ts], NAVY, 2.3)

    ax.add_patch(Circle(origin, radius, edgecolor=INK, lw=1, fill=False))
    ts = np.linspace(0, 2*PI, 241)
    equator = np.array([origin + radius * (proj @ [np.cos(t), np.sin(t), 0.]) for t in ts])
    line(ax, equator, INK, .7)
    arrow(ax, origin - [0, radius], origin + [0, 114], INK, 1, 10)
    label(ax, origin + [12, 114], r"\mathbf{e}_3")
    line(ax, [origin + radius * (proj @ tangent(t)) for t in ts], NAVY, 2.15)
    dot(ax, origin)
    label(ax, origin + [-11, -10], "O")
    label(ax, origin + [74, -57], "S^2", INK, 16)
    anchor = origin + radius * (proj @ tangent(.57))
    line(ax, [anchor, [398, 165], [452, 165]], INK, .85)
    label(ax, [427, 187], r"z=\frac{1}{\sqrt{5}}", INK, 18)

    for i, t in enumerate([0., PI]):
        T = tangent(t)
        assert np.isclose(T @ T, 1) and np.isclose(T @ e3, 1 / np.sqrt(5))
        p = base + scale * (proj @ point(t))
        v = radius * (proj @ T)
        arrow(ax, p, p + v)
        arrow(ax, origin, origin + v)
        dot(ax, p, NAVY)
        dot(ax, origin + v, ORANGE, 3.3)
        param = r"\pi" if i else "0"
        label(ax, p + ([-18, -14] if i else [19, -12]), r"\mathbf{r}(" + param + ")")
        label(ax, p + v + ([1, 13] if i else [18, -9]), r"\mathbf{T}(" + param + ")")
        label(ax, origin + v + ([-35, -10] if i else [37, -7]), r"\mathbf{T}(" + param + ")")
    save(ax, "reconstruction-helix")


def turn():
    ax = sheet(210)
    scale = 65
    # With theta = s + c sin s, the unit tangent is (cos theta, sin theta).
    # Integrate in the common arc length parameter at both resolutions.
    def trace(c, n):
        s = np.linspace(0, 2*PI, n+1)
        theta = s + c*np.sin(s)
        T = np.column_stack((np.cos(theta), np.sin(theta)))
        assert np.min(1 + c*np.cos(s)) > 0
        assert np.allclose(T[[0, -1]], [1., 0.])
        dr = (PI/n) * (T[1:] + T[:-1])
        return np.vstack(([0., 0.], np.cumsum(dr, axis=0)))

    for j, c in enumerate([0., .75]):
        path = trace(c, 8192)[::32]
        assert np.max(np.abs(path - trace(c, 4096)[::16])) * scale < .001
        assert np.isclose(path[-1, 1], 0)
        if j:
            assert -2.195 < path[-1, 0] < -2.194
        else:
            assert np.allclose(path[-1], 0)
        x = (89., 319.)[j]
        pts = np.array([x - scale*path[-1, 0]/2, 38]) + scale*path
        line(ax, pts, NAVY, 2.25)
        # These arrows point in the direction of increasing arc length.
        arrow(ax, pts[126], pts[130], NAVY, 1.6, 13)
        for p in ([pts[0], pts[-1]] if j else [pts[0]]):
            arrow(ax, p, p + [scale, 0])
            dot(ax, p, NAVY, 3.2)
        if j:
            label(ax, pts[0] + [0, -18], r"\mathbf{r}(0)")
            label(ax, pts[-1] + [0, -18], r"\mathbf{r}(2\pi)")
            label(ax, [x, 191], r"\kappa(s)=1+0.75\cos s", NAVY, 17)
        else:
            label(ax, pts[0] + [0, -18], r"\mathbf{r}(0)=\mathbf{r}(2\pi)")
            label(ax, [x, 191], r"\kappa(s)=1", NAVY, 17)
    save(ax, "reconstruction-turn")


if __name__ == "__main__":
    helix()
    turn()

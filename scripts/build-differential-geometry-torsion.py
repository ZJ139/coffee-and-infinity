#!/usr/bin/env python3
"""Vector figures for §2.4. Run with NumPy and Matplotlib (Agg, no TeX install)."""
from pathlib import Path
import math
import numpy as np
import matplotlib as mpl
mpl.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Polygon, FancyArrowPatch

ROOT = Path(__file__).resolve().parents[1]
SVG = ROOT / "public/figures/differential-geometry"
PDF = ROOT / "print/differential-geometry-figures"
NAVY, INK, ORANGE = "#10136B", "#141413", "#D97757"
mpl.rcParams.update({"svg.hashsalt": "dg-torsion", "svg.fonttype": "path",
                      "mathtext.fontset": "cm", "pdf.fonttype": 42, "font.size": 14,
                      "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round",
                      "path.simplify": False, "figure.facecolor": "white"})
A = np.array
PI = math.pi


def sheet(width, height):
    fig = plt.figure(figsize=(width/72, height/72))
    ax = fig.add_axes([0, 0, 1, 1], xlim=(0, width), ylim=(0, height), aspect="equal")
    ax.axis("off")
    return ax


def finish(ax, name):
    for folder in (SVG, PDF):
        folder.mkdir(parents=True, exist_ok=True)
    ax.figure.savefig(SVG / (name + ".svg"), metadata={"Date": None})
    ax.figure.savefig(PDF / (name + ".pdf"), metadata={"CreationDate": None})
    plt.close(ax.figure)


def label(ax, p, tex, color=INK, size=15):
    ax.text(*p, "$" + tex + "$", ha="center", va="center", color=color, fontsize=size, zorder=8)


def path(ax, pts, color=INK, width=1, z=3):
    ax.plot(*A(pts).T, lw=width, color=color, zorder=z)


def dot(ax, p, color=INK, r=2.3):
    ax.add_patch(Circle(p, radius=r, facecolor=color, edgecolor="white", lw=.7, zorder=7))


def arrow(ax, a, b, color=INK, width=1.5, head=11):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", lw=width, mutation_scale=head,
                                 shrinkA=0, shrinkB=0, color=color, zorder=6))


def planes():
    ax = sheet(468, 187)
    # Project the helix and the true tangent-normal parallelograms orthographically.
    x = A([-.1873, .6600, .7276])
    x = x / np.linalg.norm(x)
    y = A([.4342, -.6088, .6640])
    y -= (x @ y) * x
    y /= np.linalg.norm(y)
    tilt = PI / 15
    a, b = np.cos(tilt), np.sin(tilt)
    proj = A([[a,-b], [b,a]]) @ A([x, y])
    assert np.allclose(proj @ proj.T, np.eye(2))

    def point(t):
        return A([np.cos(t), np.sin(t), t])

    def basis(t):
        T = A([-np.sin(t), np.cos(t), 1]) / np.sqrt(2)
        N = A([-np.cos(t), -np.sin(t), 0])
        B = np.cross(T, N)
        F = A([T, N, B])
        assert np.allclose(F @ F.T, np.eye(3)) and np.isclose(np.linalg.det(F), 1)
        assert np.allclose(B, A([np.sin(t), -np.cos(t), 1]) / np.sqrt(2))
        return F

    def view(v):
        return A([110, 45]) + 62 * proj @ v

    for i, t in enumerate([0, PI / 2]):
        p, (T, N, B) = point(t), basis(t)
        P = view(p)
        corners = [view(p + u*T + v*N) for u,v in
                   [(-.73,-.84),(.73,-.84),(.73,.84),(-.73,.84)]]
        ax.add_patch(Polygon(corners, fill=False, edgecolor=INK, lw=.85, joinstyle="round"))
        tip = view(p + 1.23*B)
        arrow(ax, P, tip, ORANGE, 1.8)
        label(ax, tip + [0, 11], r"\mathbf{B}_%d" % i)
        dot(ax, P, NAVY, 2.8)
        label(ax, P + [7, -11] if not i else P + [9, -11], "P_%d" % i)
    curve = [view(point(t)) for t in np.linspace(-1.15, 2.91, 151)]
    path(ax, curve, NAVY, 2)
    # True angle in the plane of the two translated unit vectors.
    B0, B1 = basis(0)[2], basis(PI / 2)[2]
    angle = np.arccos(B0 @ B1)
    assert np.isclose(angle, PI / 3)
    O = A([386, 35])

    def fan(t, r):
        return O + r * A([np.sin(t), np.cos(t)])

    for i, t in enumerate([-angle/2, angle/2]):
        tip = fan(t, 116)
        arrow(ax, O, tip, ORANGE, 1.9)
        label(ax, tip + [0, 12], r"\mathbf{B}_%d" % i)
    path(ax, [fan(t, 42) for t in np.linspace(-angle/2, angle/2, 41)], NAVY, 1.25)
    label(ax, O + [0, 68], r"\frac{\pi}{3}", NAVY, 19)
    dot(ax, O)
    label(ax, O + [0, -13], "O")
    finish(ax, "torsion-planes")


def center():
    ax = sheet(445, 202)
    P = A([52., 54.])
    N, B = A([1., 0.]), A([0., 1.])
    rho, q, unit = 4, 3, 15.
    H = P + unit*rho*N
    C = H + unit*q*B
    radius = np.linalg.norm(C-P)
    assert np.isclose(radius/unit, 5) and np.isclose((C-H) @ (H-P), 0)
    ax.add_patch(Circle(C, radius, edgecolor=NAVY, facecolor="none", lw=1.35))
    arrow(ax, H, P+171*N, INK, 1.05)
    arrow(ax, P, P+116*B, INK, 1.05)
    label(ax, P + [184, 0], r"\mathbf{N}")
    label(ax, P + [0, 11+116], r"\mathbf{B}")
    path(ax, [H-8*N,H-8*N+8*B,H+8*B], INK, .8)
    path(ax, [P,C], NAVY, 2.0)
    path(ax, [P,H,C], ORANGE, 2.0)
    for p, name, d in [(P,"P",[-12,-11]), (H,"H",[0,-12]), (C,"C",[11,6])]:
        dot(ax, p, INK, 2.7)
        label(ax, p + d, name)
    label(ax, (P+H)/2 + [0,-10], r"\rho")
    label(ax, (H+C)/2 + [10,0], "q")
    label(ax, (P+C)/2 + [-8,10], "R", NAVY)
    label(ax, [338,120], r"C-P=\rho\,\mathbf{N}+q\,\mathbf{B}", INK, 16)
    label(ax, [338,80], r"R^2=\rho^2+q^2", NAVY, 17)
    finish(ax, "torsion-center")


if __name__ == "__main__":
    planes()
    center()

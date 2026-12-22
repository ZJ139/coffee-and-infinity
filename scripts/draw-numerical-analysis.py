"""Rebuild Chapter 1 figures from mathematical coordinates, in SVG and PDF."""
from math import exp, log, sqrt
from pathlib import Path
import matplotlib as mpl
mpl.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "public" / "figures" / "numerical-analysis"
PRINT = ROOT / "print" / "numerical-analysis-figures"
INK, BLUE, ORANGE = "#141413", "#10136B", "#D97757"
mpl.rcParams.update({
    "svg.fonttype": "path", "svg.hashsalt": "suli-mayers-1",
    "mathtext.fontset": "cm", "font.size": 17, "text.color": INK,
    "lines.solid_capstyle": "round", "lines.solid_joinstyle": "round",
    "pdf.fonttype": 42, "path.simplify": False,
})


def panel(xlim, ylim):
    fig = plt.figure(figsize=(6.3, 4.0), facecolor="white")
    ax = fig.add_axes((.015, .015, .97, .97), xlim=xlim, ylim=ylim)
    ax.set_axis_off()
    return fig, ax


def label(ax, x, y, math, color=INK, size=17, ha="center", va="center"):
    return ax.text(x, y, f"${math}$", ha=ha, va=va, fontsize=size,
                   color=color, zorder=8)


def line(ax, xs, ys, color=INK, width=1.0, z=2):
    ax.plot(xs, ys, color=color, linewidth=width, zorder=z)


def dot(ax, x, y, color, diameter=7):
    ax.plot(x, y, "o", markersize=diameter, markerfacecolor=color,
            markeredgecolor="white", markeredgewidth=.8, zorder=7)


def axes(ax, left, right, bottom, top, ox=0, oy=0):
    style = dict(arrowstyle="-|>", color=INK, lw=.95, mutation_scale=12,
                 shrinkA=0, shrinkB=0)
    ax.annotate("", (right, oy), (left, oy), arrowprops=style, zorder=1)
    ax.annotate("", (ox, top), (ox, bottom), arrowprops=style, zorder=1)
    ax.annotate("$x$", (right, oy), xytext=(4, 0), textcoords="offset points",
                ha="left", va="center")
    ax.annotate("$y$", (ox, top), xytext=(-6, 0), textcoords="offset points",
                ha="right", va="center")


def export(fig, name):
    WEB.mkdir(parents=True, exist_ok=True)
    PRINT.mkdir(parents=True, exist_ok=True)
    fig.savefig(WEB / (name + ".svg"), metadata={"Date": None})
    fig.savefig(PRINT / (name + ".pdf"), metadata={"CreationDate": None})
    plt.close(fig)


def staircase():
    fig, ax = panel((.878, 1.39), (.891, 1.395))
    a = .946
    axes(ax, a, 1.35, a, 1.365, a, a)
    for t in (1, 1.1, 1.2, 1.3):
        line(ax, [a-.004, a], [t, t])
        label(ax, a-.011, t, str(t), size=15, ha="right")
    x = np.linspace(a, 1.338, 301)
    line(ax, x, x, INK, 1.5)
    line(ax, x, np.log(2*x+1), BLUE, 2.2)
    for y, color, name in [(1.340, BLUE, r"y=\ln(2x+1)"), (1.279, INK, "y=x")]:
        line(ax, [.972, 1.010], [y, y], color, 2.1 if color==BLUE else 1.5)
        label(ax, 1.021, y, name, color, ha="left")
    orbit = [1.]
    for _ in range(5):
        orbit.append(log(2*orbit[-1]+1))
    xi = 1.2564312086261697
    assert abs(log(2*xi+1)-xi) < 1.e-14
    for t, name in [(1, "x_0=1"), (orbit[1], "x_1"), (orbit[2], "x_2"), (xi, r"\xi")]:
        line(ax, [t, t], [a, t], INK, .55, 1)
        label(ax, t, .918, name, size=16)
    for start, end in zip(orbit, orbit[1:]):
        line(ax, [start, start, end], [start, end, end], ORANGE, 2.4, 4)
    dot(ax, 1, 1, ORANGE, 6)
    dot(ax, xi, xi, BLUE, 8)
    label(ax, 1.248, 1.305, r"(\xi,\xi)", BLUE, ha="right")
    export(fig, "staircase")


def roots():
    fig, ax = panel((-2.92, 2.65), (-1.28, 5.52))
    axes(ax, -2.78, 2.38, -1.04, 5.24)
    x = np.linspace(-2.71, log(5.12), 401)
    line(ax, x, np.exp(x), BLUE, 2.3)
    line(ax, [-2.71, 2.19], [-.71, 4.19], ORANGE, 2.2)
    label(ax, .95, 4.61, "y=e^x", BLUE)
    label(ax, -1.51, 3.27, "y=x+2", ORANGE)
    line(ax, [-1.16, -.61], [2.94, 1.48], ORANGE, .95)
    neg, pos = -1.8414056604369606, 1.1461932206205825
    for t, name in [(neg, r"\xi_2"), (pos, r"\xi_1")]:
        assert abs(exp(t)-t-2) < 1.e-14
        line(ax, [t, t], [0, t+2], INK, .7, 1)
        dot(ax, t, t+2, INK, 8)
        label(ax, t, -.51, name, size=18)
    label(ax, -.13, -.40, "0", size=15)
    export(fig, "roots")


def tangent():
    fig, ax = panel((.913, 2.30), (-1.06, 3.0))
    axes(ax, 1, 2.215, -.88, 2.83, 1)
    label(ax, .970, -.22, "1", size=15, ha="right")
    for t in (1, 2):
        line(ax, [.991, 1], [t, t])
        label(ax, .970, t, str(t), ha="right", size=15)
    x = np.linspace(1.060, 2.17, 301)
    line(ax, x, x*x-2, BLUE, 2.35)
    # The tangent at (2, 2) has equation y = 4x - 6.
    line(ax, [1.426, 2.17], [-.296, 2.68], ORANGE, 1.9, 4)
    line(ax, [2, 2], [0, 2], INK, .7, 1)
    dot(ax, 2, 2, INK, 7.5)
    label(ax, 1.944, 2.30, "(2,2)", ha="right")
    label(ax, 2, -.225, "x_0=2")
    label(ax, 1.242, 1.74, "y=x^2-2", BLUE, ha="left")
    line(ax, [1.425, 1.596], [1.529, .602], BLUE, .95)
    label(ax, 1.718, .455, "y=4x-6", ORANGE, ha="left")
    line(ax, [1.807, 1.715], [.65, .818], ORANGE, .95)
    xi, x1 = sqrt(2), 1.5
    line(ax, [xi, x1], [0, 0], ORANGE, 3.0, 5)
    dot(ax, xi, 0, BLUE, 7.6)
    dot(ax, x1, 0, ORANGE, 7.6)
    line(ax, [xi, 1.347], [-.08, -.487], BLUE, .9)
    label(ax, 1.325, -.740, r"\sqrt{2}", BLUE)
    line(ax, [x1, 1.578], [-.055, -.409], ORANGE, .9)
    label(ax, 1.627, -.61, "x_1=1.5", ORANGE)
    export(fig, "tangent")


if __name__ == "__main__":
    staircase()
    roots()
    tangent()

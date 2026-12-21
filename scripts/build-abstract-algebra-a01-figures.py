#!/usr/bin/env python3
"""Three views of the same integer example, in matching SVG and PDF."""
from math import cos, sin, tau
from pathlib import Path
from runpy import run_path

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[k] for k in ('canvas', 'label', 'save'))
NAVY, ORANGE = style['NAVY'], style['ORANGE']
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a01'
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch, Circle


def fibers():
    ax = canvas(194)
    for r, x in [(0, 54), (1, 159), (9, 306)]:
        color = ORANGE if r == 1 else NAVY
        ax.add_patch(FancyBboxPatch((x - 36, 7), 72, 144, boxstyle='round,pad=0,rounding_size=30',
                                    ec=color, lw=1.7, fc='none'))
        label(ax, x, 175, f'[{r}]', 19, NAVY)
        for k in (-1, 0, 1):
            label(ax, x, 79 - k * 33, str(10 * k + r), 19)
        for y in (24, 134):
            for j in (-1, 0, 1):
                ax.add_patch(Circle((x, y + j * 4.4), 0.9, fc=color))
    label(ax, 232, 79, r'\cdots', 22, NAVY)
    save(ax, 'residue-fibers')


def translations():
    ax = canvas(172)
    seen = set()
    for parity, x, color in [(0, 89, NAVY), (1, 271, ORANGE)]:
        points = [(x + 68*sin(i*tau/5), 80 + 68*cos(i*tau/5)) for i in range(5)]
        for i, p in enumerate(points):
            n = (parity + 4*i) % 10
            seen.add(n)
            q = points[(i+1) % 5]
            ax.add_patch(FancyArrowPatch(p, q, shrinkA=16, shrinkB=17, arrowstyle='-|>',
                                         mutation_scale=14, color=color, lw=1.7))
            ax.add_patch(Circle(p, 13, ec=color, fc='white', lw=1.5))
            label(ax, *p, str(n), 17)
        label(ax, x, 80, '+4', 18, NAVY)
    assert seen == set(range(10))
    save(ax, 'translation-cycles')


def lattice():
    ax = canvas(172)
    points = {1:(180, 155), 2:(67, 86), 5:(293, 86), 10:(180, 17)}
    assert set(points) == {d for d in range(1, 11) if 10 % d == 0}
    for a in (1, 10):
        for b in (2, 5):
            x, y = points[a]
            u, v = points[b]
            ax.plot([x+(u-x)*t for t in (.21,.81)], [y+(v-y)*t for t in (.21,.81)],
                    color=NAVY if a == 1 else ORANGE, lw=1.8)
    for d, pos in points.items():
        label(ax, *pos, (str(d) if d > 1 else '') + r'\mathbb{Z}', 22, NAVY)
    save(ax, 'subgroup-lattice')


if __name__ == '__main__':
    fibers()
    translations()
    lattice()

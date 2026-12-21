#!/usr/bin/env python3
"""Vector diagrams for cosets, sign, factorisation and the butterfly lemma."""
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[key] for key in ('canvas', 'label', 'save'))
NAVY, ORANGE = style['NAVY'], style['ORANGE']
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a03'


def arrow(ax, start, end, color=NAVY, *, both=False, width=1.6):
    ax.add_patch(FancyArrowPatch(start, end, color=color, lw=width, zorder=3,
                                 arrowstyle='<|-|>' if both else '-|>',
                                 shrinkA=0, shrinkB=0, mutation_scale=13))


def parallel_cosets():
    ax = canvas(146)
    # The same vector alpha translates O and beta, respectively.
    origin, beta, dx = (62, 29), (118, 113), 104
    for (x, y), name in [(origin, 'H'), (beta, r'\beta+H')]:
        ax.plot((9, 283), (y, y), color=NAVY, lw=1.35)
        label(ax, 318, y, name, 18, NAVY)
        arrow(ax, (x, y), (x + dx, y), ORANGE, width=2.3)
        label(ax, x + dx/2, y - 15, r'\alpha', 19)
        ax.add_patch(Circle((x, y), 2.6, color=NAVY, zorder=5))
    arrow(ax, origin, beta, width=2.1)
    label(ax, 74, 72, r'\beta', 19)
    label(ax, origin[0], 13, 'O', 17)
    label(ax, beta[0] + dx, beta[1] + 17, r'\beta+\alpha', 18)
    save(ax, 'parallel-cosets')


def sign_fibres():
    ax = canvas(158)
    # Apply (1 2) on the left, so the items in each column correspond.
    top = ['e', r'(1\,2\,3)', r'(1\,3\,2)']
    bottom = [r'(1\,2)', r'(2\,3)', r'(1\,3)']
    for y, entries, sign in [(130, top, '+1'), (28, bottom, '-1')]:
        ax.add_patch(FancyBboxPatch((8, y-18), 190, 36, boxstyle='round,pad=0,rounding_size=7',
                                    fill=False, ec=NAVY, lw=1.45))
        for x, perm in zip((36, 99, 163), entries):
            label(ax, x, y, perm, 18)
        arrow(ax, (210, y), (272, y))
        label(ax, 241, y+15, r'\mathrm{sgn}', 16, NAVY)
        label(ax, 302, y, sign, 21, NAVY)
    arrow(ax, (51, 104), (51, 54), ORANGE, both=True)
    label(ax, 123, 79, r'\sigma\mapsto(1\,2)\sigma', 18)
    arrow(ax, (302, 109), (302, 49), ORANGE, both=True)
    label(ax, 253, 79, r't\mapsto-t', 18)
    save(ax, 'sign-fibres')


def factor_map():
    ax = canvas(151)
    for x, y, name in [(56, 120, 'G'), (304, 120, "G'"),
                       (56, 23, 'G/K'), (304, 23, r'\mathrm{Im}\, f')]:
        label(ax, x, y, name, 21, NAVY)
    arrow(ax, (82, 120), (278, 120))
    label(ax, 180, 137, 'f', 19)
    arrow(ax, (56, 100), (56, 44))
    label(ax, 74, 72, r'\pi', 19)
    arrow(ax, (94, 23), (266, 23), ORANGE, width=2)
    label(ax, 180, 41, r'\bar{f}', 20)
    arrow(ax, (304, 44), (304, 100))
    label(ax, 322, 72, 'j', 19)
    save(ax, 'factor-map')


def butterfly():
    ax = canvas(175)
    # Sloping edges indicate inclusion. The double lines mean normality.
    # Both middle nodes are lower than their counterparts on the wings.
    for x, y, group, normal in [(49, 155, 'K_1L', 'K_1N_2'),
                                (180, 102, 'L', 'D'),
                                (311, 155, 'K_2L', 'K_2N_1')]:
        label(ax, x, y, group, 20, NAVY)
        label(ax, x, y-82, normal, 20, NAVY)
        for d in (-2.3, 2.3):
            ax.plot((x+d, x+d), (y-17, y-65), color=ORANGE, lw=1.7)
    for y in (102, 20):
        for side in (-1, 1):
            ax.plot((180+side*20, 180+side*101), (y+8, y+41), color=NAVY, lw=1.5)
    save(ax, 'butterfly')


if __name__ == '__main__':
    parallel_cosets()
    sign_fibres()
    factor_map()
    butterfly()

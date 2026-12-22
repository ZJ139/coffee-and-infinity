#!/usr/bin/env python3
"""Draw §3.5 diagrams from the exponents and prime powers used in the text."""
from math import prod
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Rectangle

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[key] for key in ('canvas', 'label', 'save'))
NAVY, ORANGE = style['NAVY'], style['ORANGE']
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a05'


def kernel_growth():
    exponents = (4, 2, 1)
    heights = [sum(a >= j for a in exponents) for j in range(1, max(exponents)+1)]
    assert heights == [3, 2, 1, 1] and sum(heights[:2]) == 5
    ax = canvas(153)
    label(ax, 54, 134, r'b_j', 18, NAVY)
    for j, h in enumerate(heights):
        label(ax, 117+62*j, 134, str(h), 19, NAVY)
    for i, a in enumerate(exponents):
        y = 100 - 38*i
        label(ax, 54, y, r'C_{p^'+str(a)+'}' if a > 1 else 'C_p', 21, NAVY)
        for j in range(a):
            ax.add_patch(Rectangle((89+62*j, y-16), 56, 32, lw=1.25, ec=NAVY,
                                   fc=ORANGE if j < 2 else 'white'))
    save(ax, 'kernel-growth')


def invariant_columns():
    rows = {2: (1, 2, 3), 3: (1, 2), 5: (1,)}
    n = max(map(len, rows.values()))
    ax = canvas(166)
    xs = (116, 208, 300)
    matrix = []
    for i, (p, powers) in enumerate(rows.items()):
        row = [1]*(n-len(powers)) + [p**e for e in powers]
        matrix.append(row)
        y = 146 - 36*i
        label(ax, 37, y, f'p={p}', 17, NAVY)
        for x, value in zip(xs, row):
            label(ax, x, y, str(value), 21, ORANGE if value == 1 else NAVY)
    factors = [prod(col) for col in zip(*matrix)]
    assert factors == [2, 12, 360] and all(b % a == 0 for a, b in zip(factors, factors[1:]))
    ax.plot([7, 351], [52, 52], lw=1.1, color=NAVY)
    label(ax, 37, 25, r'h_j', 18, NAVY)
    for j, (x, value) in enumerate(zip(xs, factors)):
        label(ax, x, 25, str(value), 22, NAVY)
        if j:
            label(ax, x-46, 25, r'\mid', 20, ORANGE)
    save(ax, 'invariant-columns')


if __name__ == '__main__':
    kernel_growth()
    invariant_columns()

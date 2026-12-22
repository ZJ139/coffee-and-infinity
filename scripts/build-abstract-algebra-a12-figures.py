#!/usr/bin/env python3
"""Frobenius orbits, trace fibres, a cyclic shift and message flow for §§6.3–6.5."""
from itertools import product
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Circle, FancyArrowPatch, Rectangle
from matplotlib.path import Path as MplPath
from matplotlib.transforms import Affine2D

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[k] for k in ('canvas', 'label', 'save'))
NAVY, ORANGE, INK = (style[k] for k in ('NAVY', 'ORANGE', 'INK'))
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a12'


def finish(ax, name):
    save(ax, name)
    svg = style['ROOT'] / f'public/figures/abstract-algebra/{name}.svg'
    svg.write_text(''.join(line.rstrip() + '\n' for line in svg.read_text().splitlines()))


# Write a + b alpha as (a, b) with alpha^2 = -1. In the diagrams use -1 for b = 2.
def multiply(u, v):
    a, b = u
    c, d = v
    return ((a*c - b*d) % 3, (a*d + b*c) % 3)


def cube(u):
    return multiply(multiply(u, u), u)


def trace(u):
    a, b = u
    c, d = cube(u)
    assert (b + d) % 3 == 0
    return (a + c) % 3


def norm(u):
    x, y = multiply(u, cube(u))
    assert y == 0
    return x


def element(a, b):
    if b == 0:
        return str(a)
    sign = '-' if b == 2 else '+' if a else ''
    return (str(a) if a else '') + sign + r'\alpha'


def arrow(ax, path, color):
    ax.add_patch(FancyArrowPatch(path=path, arrowstyle='-|>', mutation_scale=14,
                                 lw=1.8, color=color))


def nine_orbits():
    ax = canvas(206)
    for a in range(3):
        x = 60 + 120*a
        for s in (1, -1):
            assert cube((a, s % 3)) == (a, -s % 3)
            label(ax, x, 103 + 83*s, element(a, s % 3), 23, NAVY)
            path = MplPath([(x + 12*s, 103 + 66*s), (x + 73*s, 103),
                            (x + 12*s, 103 - 66*s)],
                           [MplPath.MOVETO, MplPath.CURVE3, MplPath.CURVE3])
            arrow(ax, path, NAVY)
        assert cube((a, 0)) == (a, 0)
        label(ax, x, 103, element(a, 0), 23, INK)
        loop = Affine2D().scale(20).translate(x, 103)
        arrow(ax, loop.transform_path(MplPath.arc(75, 392)), ORANGE)
    finish(ax, 'nine-orbits')


def marker(ax, x, y, n):
    if n == 2:
        patch = Rectangle((x - 6, y - 6), 12, 12, facecolor=ORANGE)
    else:
        patch = Circle((x, y), 6 if n else 4, facecolor=NAVY if n else INK)
    ax.add_patch(patch)


def nine_traces():
    ax = canvas(224)
    for a in range(3):
        x = 60 + 120*a
        label(ax, x, 205, rf'\mathrm{{Tr}}={trace((a, 0))}', 20, NAVY)
        ax.plot((x - 47, x + 47), (185, 185), color=NAVY, lw=1.1)
        for b in (1, 0, -1):
            y = 114 + 44*b
            u = (a, b % 3)
            assert trace(u) == 2*a % 3 and norm(u) == (a*a + b*b) % 3
            marker(ax, x - 34, y, norm(u))
            label(ax, x + 10, y, element(*u), 21)
        marker(ax, x - 34, 18, a)
        label(ax, x + 10, 18, f'N={a}', 19)
    ax.plot((13, 347), (43, 43), color=NAVY, lw=1.1)
    finish(ax, 'nine-traces')


def trace_shifts():
    powers = [(1, 0)]
    for _ in range(8):
        powers.append(multiply(powers[-1], (1, 1)))
    assert powers.pop() == (1, 0)
    assert set(powers) == set(product(range(3), repeat=2)) - {(0, 0)}
    values = [trace(u) for u in powers]
    shifted = values[1:] + values[:1]
    differences = [(v - w) % 3 for v, w in zip(values, shifted)]
    assert differences == [trace(multiply((0, 2), u)) for u in powers]
    assert [differences.count(i) for i in range(3)] == [2, 3, 3]

    ax = canvas(160)
    for y, key, row in ((141, 't', range(8)), (99, 's_t', values),
                        (62, 's_{t+1}', shifted), (19, 's_t-s_{t+1}', differences)):
        label(ax, 46, y, key, 20)
        for t, n in enumerate(row):
            color = INK if key == 't' else (INK, NAVY, ORANGE)[n]
            label(ax, 111 + 33*t, y, str(n), 21 if key == 't' else 24, color)
    for y in (122, 40):
        ax.plot((5, 355), (y, y), color=NAVY, lw=1.1)
    finish(ax, 'trace-shifts')


def message_path():
    """An error-free channel carries C to both the receiver and the observer."""
    ax = canvas(164)
    for x, symbol in ((20, 'M'), (180, 'C'), (340, 'M')):
        label(ax, x, 86, symbol, 23)
    for x, op, key in ((100, 'E', 'K_e'), (260, 'D', 'K_d')):
        ax.add_patch(Rectangle((x - 22, 67), 44, 38, fc='white', ec=NAVY, lw=1.5))
        label(ax, x, 86, op, 23, NAVY)
        arrow(ax, MplPath([(x - 59, 86), (x - 26, 86)]), NAVY)
        arrow(ax, MplPath([(x + 26, 86), (x + 59, 86)]), NAVY)
        label(ax, x, 18, key, 21)
        arrow(ax, MplPath([(x, 35), (x, 63)]), ORANGE)
    arrow(ax, MplPath([(180, 102), (180, 129)]), INK)
    label(ax, 180, 146, r'C_{\mathrm{obs}}=C', 20)
    finish(ax, 'message-path')


if __name__ == '__main__':
    nine_orbits()
    nine_traces()
    trace_shifts()
    message_path()

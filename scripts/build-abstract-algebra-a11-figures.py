#!/usr/bin/env python3
"""Subfield lattice and two multiplication orbits for §§6.1–6.2."""
from math import cos, radians, sin
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Circle, FancyArrowPatch
from matplotlib.path import Path as MplPath
from matplotlib.transforms import Affine2D

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[k] for k in ('canvas', 'label', 'save'))
NAVY, ORANGE, INK = (style[k] for k in ('NAVY', 'ORANGE', 'INK'))
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a11'


def finish(ax, name):
    save(ax, name)
    svg = style['ROOT'] / f'public/figures/abstract-algebra/{name}.svg'
    svg.write_text(''.join(line.rstrip() + '\n' for line in svg.read_text().splitlines()))


def subfields():
    ax = canvas(254)
    coords = {}
    for row, degrees in enumerate(((1,), (2, 3, 5), (6, 10, 15), (30,))):
        for col, d in enumerate(degrees):
            coords[d] = (180 + 128 * (col - (len(degrees) - 1) / 2), 19 + 72 * row)
    assert sorted(coords) == [d for d in range(1, 31) if 30 % d == 0]
    # Every cover adjoins one prime factor. Draw the degree-five edges
    # last, with a white gap to distinguish crossings from vertices.
    for prime, dx in ((2, -128), (3, 0), (5, 128)):
        edges = [(d, d * prime) for d in coords if d * prime in coords]
        assert len(edges) == 4
        for lo, hi in edges:
            x, y = coords[lo]
            assert coords[hi] == (x + dx, y + 72)
            xs = (x + dx * 16 / 72, x + dx * 56 / 72)
            ys = (y + 16, y + 56)
            ax.plot(xs, ys, color='white', lw=8)
            ax.plot(xs, ys, color=ORANGE if prime == 5 else NAVY,
                    lw=2.6 if prime == 5 else 1.6)
    for d, (x, y) in coords.items():
        order = '2' if d == 1 else rf'2^{{{d}}}'
        tex = rf'\mathrm{{\mathbb{{F}}}}_{{{order}}}'
        label(ax, x, y, tex, 22, NAVY)
    finish(ax, 'subfields-thirty')


def arc(ax, cx, cy, r, start, stop, color, lw, tip):
    # MplPath.arc goes counterclockwise. Reflect for a clockwise arrow.
    direction = 1 if start < stop else -1
    transform = Affine2D().scale(r, r * direction).translate(cx, cy)
    path = transform.transform_path(MplPath.arc(direction * start, direction * stop))
    ax.add_patch(FancyArrowPatch(path=path, arrowstyle='-|>', mutation_scale=tip,
                                 lw=lw, color=color, zorder=2))


def nine_cycle():
    # Pairs encode a + b alpha, with alpha^2 = -1 over F_3.
    def multiply(u, v):
        a, b = u
        c, d = v
        return ((a*c - b*d) % 3, (a*d + b*c) % 3)

    def coordinate(a, b):
        if not b:
            return str(a)
        return (f'{a}+' if a else '') + ('2' if b == 2 else '') + r'\alpha'

    powers = [(1, 0)]
    for _ in range(8):
        powers.append(multiply(powers[-1], (1, 1)))
    assert powers.pop() == (1, 0) and len(set(powers)) == 8
    assert powers[6] == (0, 1)
    assert all(multiply(z, (0, 1)) == powers[(j - 2) % 8] for j, z in enumerate(powers))

    ax = canvas(284)
    cx, cy, radius = 180, 142, 103
    for j, z in enumerate(powers):
        angle = 45 * j
        dx, dy = cos(radians(angle)), sin(radians(angle))
        x, y = cx + radius * dx, cy + radius * dy
        arc(ax, cx, cy, radius, angle + 5, angle + 40, NAVY, 1.7, 13)
        if j % 2 == 0:
            arc(ax, cx, cy, radius - 19, angle - 3, angle - 87, ORANGE, 2.1, 14)
        ax.add_patch(Circle((x, y), 5 if j % 2 == 0 else 4,
                            fc=ORANGE if j % 2 == 0 else NAVY, ec='white', lw=.8, zorder=4))
        px = cx + (166 if j % 2 else 143) * dx
        py = cy + (144 if j % 2 else 125) * dy
        label(ax, px, py, rf'\zeta^{j}={coordinate(*z)}', 17, NAVY)
    for y, symbol, sign, color in ((cy + 19, r'\zeta', 1, NAVY),
                                   (cy - 19, r'\alpha', -1, ORANGE)):
        arc(ax, cx - 29, y, 10, 45 * sign, 345 * sign, color, 1.9, 12)
        label(ax, cx + 13, y, r'\times\,' + symbol, 20, INK)
    finish(ax, 'nine-cycle')


if __name__ == '__main__':
    subfields()
    nine_cycle()

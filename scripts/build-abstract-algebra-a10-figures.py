#!/usr/bin/env python3
"""The three cube roots of 2 in the complex plane, for §5.5."""
from cmath import exp, pi
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Arc, Circle, FancyArrowPatch
from matplotlib.path import Path as MplPath
from matplotlib.transforms import Affine2D

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[k] for k in ('canvas', 'label', 'save'))
NAVY, ORANGE, INK = (style[k] for k in ('NAVY', 'ORANGE', 'INK'))
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a10'


def cubic_roots():
    ax = canvas(244)
    cx, cy, scale = 178, 120, 72
    alpha = 2 ** (1 / 3)
    omega = exp(2j * pi / 3)
    roots = [alpha * omega ** k for k in range(3)]
    assert all(abs(z ** 3 - 2) < 1e-12 for z in roots)
    radius = scale * alpha
    for a, b in [((16, cy), (344, cy)), ((cx, 9), (cx, 236))]:
        ax.add_patch(FancyArrowPatch(a, b, arrowstyle='-|>', mutation_scale=10,
                                     lw=1, color=INK, shrinkA=0, shrinkB=0))
    label(ax, 335, cy - 14, r'\mathrm{Re}')
    label(ax, cx + 19, 231, r'\mathrm{Im}')
    label(ax, cx + 11, cy - 13, '0', 15)

    ax.add_patch(Circle((cx, cy), radius, fill=False, ec=NAVY, lw=1.2))
    # Multiplication by omega moves alpha counterclockwise along the circle.
    transform = Affine2D().scale(radius).translate(cx, cy)
    path = transform.transform_path(MplPath.arc(6, 114))
    ax.add_patch(FancyArrowPatch(path=path, arrowstyle='-|>', mutation_scale=14,
                                 lw=2.3, color=ORANGE, zorder=3))
    ax.add_patch(Arc((cx, cy), 48, 48, theta1=0, theta2=120, color=ORANGE, lw=1.8))
    label(ax, cx + 30, cy + 39, r'120^\circ', 17)
    label(ax, cx + 78, cy + 82, r'\times\,\omega', 20, NAVY)

    labels = [(18, -14, r'\alpha'), (-34, 9, r'\alpha\omega'),
              (-37, -10, r'\alpha\omega^2')]
    for z, (dx, dy, name) in zip(roots, labels):
        x, y = cx + scale * z.real, cy + scale * z.imag
        ax.plot([cx, x], [cy, y], color=NAVY, lw=1.6)
        ax.add_patch(Circle((x, y), 4.7, fc=NAVY, ec='white', lw=1, zorder=4))
        label(ax, x + dx, y + dy, name, 21, NAVY)
    save(ax, 'cubic-roots')
    svg = style['ROOT'] / 'public/figures/abstract-algebra/cubic-roots.svg'
    svg.write_text(''.join(line.rstrip() + '\n' for line in svg.read_text().splitlines()))


if __name__ == '__main__':
    cubic_roots()

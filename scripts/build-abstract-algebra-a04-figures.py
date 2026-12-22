#!/usr/bin/env python3
"""Draw the orbit representatives and rotation axes for §§3.3–3.4."""
from itertools import product
from pathlib import Path
from runpy import run_path

from matplotlib.patches import Circle, FancyArrowPatch, Polygon

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[key] for key in ('canvas', 'label', 'save'))
NAVY, ORANGE = style['NAVY'], style['ORANGE']
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a04'


def square_orbits():
    ax = canvas(96)
    representatives = [(), (0,), (0, 1), (0, 2), (0, 1, 2), (0, 1, 2, 3)]
    covered = set()
    for i, selected in enumerate(representatives):
        orbit = {frozenset((s*v + t) % 4 for v in selected)
                 for s in (-1, 1) for t in range(4)}
        assert covered.isdisjoint(orbit)
        covered.update(orbit)
        x = 30 + 60*i
        corners = [(x-17, 72), (x+17, 72), (x+17, 38), (x-17, 38)]
        ax.add_patch(Polygon(corners, closed=True, ec=NAVY, fill=False, lw=1.5))
        for k, point in enumerate(corners):
            on = k in selected
            ax.add_patch(Circle(point, 5.1, ec=NAVY, fc=NAVY if on else 'white', lw=1.5))
        label(ax, x, 14, str(len(orbit)), 18)
    assert len(covered) == 16
    save(ax, 'square-orbits')


def cube_axes():
    # Oblique projection. In the chosen view the top, front and right faces show.
    ax = canvas(133)
    for i, axis in enumerate(((0, 0, 1), (0, -1, 1), (1, -1, 1))):
        def project(v, scale=1):
            x, y, z = v
            return (60 + i*120 + (28*x+14*y)*scale, 67 + (28*z+11*y)*scale)

        for v in product((-1, 1), repeat=3):
            for j in range(3):
                if v[j] == 1:
                    continue
                u = list(v)
                u[j] = 1
                hidden = all(v[k] == (-1, 1, -1)[k] for k in range(3) if k != j)
                ax.plot(*zip(project(v), project(u)), lw=1.25, color=NAVY,
                        linestyle=(0, (3, 2)) if hidden else '-')
        ax.plot(*zip(project(axis, -1.48), project(axis, 1.48)), lw=2, color=ORANGE)
        for s in (-1, 1):
            ax.add_patch(Circle(project(axis, s), 3, color=ORANGE, zorder=5))
    save(ax, 'cube-axes')


def sylow_orbit():
    ax = canvas(106)
    for x, pair in [(60, r'1\,2'), (178, r'1\,3'), (300, r'2\,3')]:
        label(ax, x, 34, r'\langle ('+pair+r')\rangle', 20, NAVY)
    # Conjugation by the transposition (12) fixes one subgroup and swaps the others.
    for a, b, bend, tip in [((45, 51), (75, 51), -1.75, '-|>'),
                            ((185, 52), (293, 52), -0.36, '<|-|>')]:
        ax.add_patch(FancyArrowPatch(a, b, connectionstyle='arc3,rad='+str(bend),
                                     mutation_scale=14, arrowstyle=tip, lw=1.9, color=ORANGE))
    for x in (60, 239):
        label(ax, x, 90, r'(1\,2)', 17)
    save(ax, 'sylow-orbit')


if __name__ == '__main__':
    square_orbits()
    cube_axes()
    sylow_orbit()

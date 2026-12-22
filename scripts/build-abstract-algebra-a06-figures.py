#!/usr/bin/env python3
"""Draw the right translations of Example 4.5 and multiplication fibers mod 12."""
from pathlib import Path
from runpy import run_path

from matplotlib.patches import FancyArrowPatch, Rectangle

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[key] for key in ('canvas', 'label', 'save'))
NAVY, ORANGE = style['NAVY'], style['ORANGE']
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a06'


def tex_set(values):
    return r'\{' + ','.join(map(str, values)) + r'\}'


def klein_product():
    # Encode 0, a, b, c as 00, 01, 10, 11. The low bit of y acts on x.
    elements = ('0', 'a', 'b', 'c')
    rows = (126, 92, 58, 24)
    ax = canvas(193)
    for bit, center in enumerate((90, 270)):
        factors = [y for y in range(4) if y % 2 == bit]
        images = {tuple(x * (y % 2) for x in range(4)) for y in factors}
        assert len(images) == 1
        image = images.pop()
        label(ax, center, 173, r'y\in' + tex_set(elements[y] for y in factors), 19, NAVY)
        ax.plot([center-76, center+76], [151, 151], color=NAVY, lw=1)
        targets = {v: rows[v] if bit else sum(rows)/len(rows) for v in image}
        for v, height in targets.items():
            label(ax, center+50, height, elements[v], 22, NAVY)
        for x, y in enumerate(rows):
            label(ax, center-50, y, elements[x], 22, NAVY)
            target = targets[image[x]]
            # Separate the four arrowheads meeting the zero value.
            end = target + (y-target)*0.25 if not bit else target
            ax.add_patch(FancyArrowPatch(
                (center-36, y), (center+36, end), arrowstyle='-|>',
                mutation_scale=10, lw=1.5, color=ORANGE,
                shrinkA=0, shrinkB=0))
    save(ax, 'klein-product')


def residue_fibers():
    residues = range(12)
    fibers = {a: {y: [x for x in residues if a*x % 12 == y] for y in residues}
              for a in (3, 5)}
    outputs = [y for y in residues if fibers[3][y]]
    assert outputs == [0, 3, 6, 9] and fibers[3][6] == [2, 6, 10]
    assert all(fibers[5][y] == [5*y % 12] for y in residues)
    ax = canvas(216)
    col = {3: 163, 5: 292}
    label(ax, 47, 195, 'y', 19, NAVY)
    for a, x in col.items():
        label(ax, x, 195, rf'\{{x\mid {a}x=y\}}', 18, NAVY)
    ax.plot([6, 354], [175, 175], lw=1, color=NAVY)
    for i, y in enumerate(outputs):
        height = 155 - i*34
        if y == 6:
            ax.add_patch(Rectangle((6, height-16), 348, 32, lw=1.8,
                                   ec=ORANGE, fc='none'))
        label(ax, 47, height, str(y), 20, NAVY)
        for a, x in col.items():
            label(ax, x, height, tex_set(fibers[a][y]), 19, NAVY)
    label(ax, 47, 19, r'y\notin 3\mathbb{Z}_{12}', 17, NAVY)
    label(ax, col[3], 19, r'\emptyset', 19, NAVY)
    label(ax, col[5], 19, tex_set(['5y']), 19, NAVY)
    save(ax, 'residue-fibers')


if __name__ == '__main__':
    klein_product()
    residue_fibers()

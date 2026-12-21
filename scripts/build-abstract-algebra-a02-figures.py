#!/usr/bin/env python3
"""Draw the permutations in §2.3 and the orbits of addition by six in §2.4."""
from math import cos, sin, tau
from pathlib import Path
from runpy import run_path

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[name] for name in ('canvas', 'label', 'save'))
NAVY, ORANGE = style['NAVY'], style['ORANGE']
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a02'
from matplotlib.patches import Circle, FancyArrowPatch, Polygon


def edge(ax, p, q, color, *, gap=14, weight=1.6, z=2):
    ax.add_patch(FancyArrowPatch(p, q, arrowstyle='-|>', shrinkA=gap, shrinkB=gap,
                                 mutation_scale=12, lw=weight, color=color, zorder=z))


def composition():
    ax = canvas(168)
    # Each column uses the same vertical coordinate for a given symbol.
    x = [28, 180, 332]
    y = [0, 119, 70, 21]
    first, second = [0, 3, 2, 1], [0, 2, 3, 1]
    assert [second[first[i]] for i in range(1, 4)] == [1, 3, 2]
    label(ax, 104, 150, r'\tau=(1\,3)', 17, NAVY)
    label(ax, 256, 150, r'\sigma=(1\,2\,3)', 17, NAVY)
    for i in (3, 2, 1):
        nodes = list(zip(x, (y[i], y[first[i]], y[second[first[i]]])))
        ink = ORANGE if i == 1 else NAVY
        for a, b in zip(nodes, nodes[1:]):
            z = 2*(4-i)
            edge(ax, a, b, 'white', gap=15, weight=5.5, z=z)
            edge(ax, a, b, ink, gap=15, weight=2, z=z+1)
        for u, v in nodes:
            ax.add_patch(Circle((u, v), 12.5, ec=ink, lw=1.4, fc='white'))
            label(ax, u, v, str(y.index(v)), 18)
    save(ax, 'permutation-composition')


def symmetries():
    ax = canvas(131)
    for x, w, h, skew in [(63, 36, 36, 0), (187, 42, 26, 0), (302, 34, 26, 9)]:
        y = 65
        corners = [(x+a*w+b*skew, y+b*h) for a, b in [(-1,1),(1,1),(1,-1),(-1,-1)]]
        ax.add_patch(Polygon(corners, closed=True, fill=False, lw=1.9, ec=NAVY))
        for i, (u,v) in enumerate(corners, 1):
            label(ax, u + (4 if u>x else -4), v+(11 if v>y else -11), str(i), 15)
        ax.add_patch(Circle((x,y), 2.1, color=NAVY, zorder=5))
        if skew:
            label(ax,x+12,y,'O',15,NAVY)
            continue
        for a, b in [(w+5,0), (0,h+5)]:
            ax.plot((x-a,x+a),(y-b,y+b), color=ORANGE, lw=1.5)
        label(ax, x-w-15, y, 'H', 14, NAVY)
        label(ax, x, y+h+14, 'V', 14, NAVY)
        if w == h:
            for s in [-1,1]:
                ax.plot((x-w,x+w),(y-s*h,y+s*h), color=ORANGE, lw=1.3)
            label(ax,x-13,y+26,'D_1',13,NAVY)
            label(ax,x+13,y+26,'D_2',13,NAVY)
    save(ax,'plane-symmetries')


def powers():
    ax = canvas(128)
    seen = set()
    for start, x in enumerate((60, 180, 300)):
        ink = ORANGE if start == 1 else NAVY
        nodes = [(x+46*sin(i*tau/5), 62+46*cos(i*tau/5)) for i in range(5)]
        nums = [(start+6*i) % 15 for i in range(5)]
        assert nums[-1]+6 == start+15
        for i, p in enumerate(nodes):
            seen.add(nums[i])
            q = nodes[(i+1) % 5]
            edge(ax,p,q,ink,gap=14,weight=1.6)
            ax.add_patch(Circle(p,12.3,ec=ink,fc='white',lw=1.35))
            label(ax,*p,str(nums[i]),16)
        label(ax,x,62,'+6',17,NAVY)
    assert seen == set(range(15))
    save(ax,'cyclic-powers')


if __name__ == '__main__':
    composition()
    symmetries()
    powers()

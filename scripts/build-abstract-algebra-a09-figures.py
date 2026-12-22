#!/usr/bin/env python3
"""Diagrams for fields, embeddings and bases, drawn once for SVG and PDF."""
from pathlib import Path
from runpy import run_path
from matplotlib.patches import FancyArrowPatch, Circle

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[k] for k in ('canvas', 'label', 'save'))
NAVY, ORANGE, INK = (style[k] for k in ('NAVY', 'ORANGE', 'INK'))
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a09'


def arrow(ax, a, b, color=NAVY, width=1.4):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle='-|>', mutation_scale=11,
                                 lw=width, color=color, shrinkA=0, shrinkB=0))


def fractions():
    ax = canvas(222)
    arrow(ax, (14, 111), (344, 111), INK, 1)
    arrow(ax, (180, 11), (180, 210), INK, 1)
    label(ax, 166, 204, 'a', 18)
    label(ax, 342, 96, 'b', 18)
    for i in range(-7, 8):
        for j in range(-5, 6):
            if i and j:
                ax.add_patch(Circle((180+20*i, 111+20*j), .8, color='#b4b7c9'))
    ax.plot([34, 326], [111-292/3, 111+292/3], lw=1.55, color=NAVY)
    for k in [-2, -1, 1, 2]:
        x, y = 180+60*k, 111+40*k
        ax.add_patch(Circle((x, y), 4.4, color=ORANGE, zorder=5))
        label(ax, x + (26 if k > 0 else -26), y + (-12 if k > 0 else 13),
              rf'({3*k},{2*k})', 15, NAVY)
    ax.add_patch(Circle((180, 111), 4.2, fc='white', ec=INK, lw=1.4, zorder=5))
    label(ax, 165, 124, '0')
    label(ax, 82, 177, r'3a=2b', 18, NAVY)
    save(ax, 'fraction-rays')


def prime():
    ax = canvas(186)
    label(ax, 180, 167, r'\mathbb{Z}\ \longrightarrow\ F,\quad n\longmapsto n\cdot 1_F', 19, NAVY)
    for i, (kernel, ring, subfield) in enumerate([
            (r'(0)', r'\mathbb{Z}', r'\mathbb{Q}'),
            (r'(p)', r'\mathbb{Z}/(p)', r'\mathbb{F}_p')]):
        x = 83 + i*194
        arrow(ax, (164+32*i, 145), (x, 104))
        label(ax, x+(50 if i else -50), 132, kernel, 18, NAVY)
        label(ax, x, 86, ring, 20)
        arrow(ax, (x, 67), (x, 38), ORANGE, 1.8)
        label(ax, x, 19, subfield, 21, NAVY)
    label(ax, 180, 87, r'R_0', 17)
    label(ax, 180, 19, r'\mathrm{Frac}(R_0)', 16)
    save(ax, 'prime-subfield')


def evaluation():
    ax = canvas(196)
    label(ax, 180, 175, r'F[x]\ \longrightarrow\ F[\alpha],\quad f\longmapsto f(\alpha)', 19, NAVY)
    for i, (kernel, ring, field) in enumerate([
            (r'\ker=(0)', r'F[\alpha]\cong F[x]', r'F(\alpha)\cong F(x)'),
            (r'\ker=(m)', r'F[\alpha]\cong F[x]/(m)', r'F(\alpha)=F[\alpha]')]):
        x = 86 + 188*i
        arrow(ax, (166+28*i, 153), (x, 108))
        label(ax, x + (30 if i else -30), 139, kernel, 16, NAVY)
        label(ax, x, 86, ring, 17)
        arrow(ax, (x, 64), (x, 42), ORANGE, 1.8)
        label(ax, x, 21, field, 18, NAVY)
    save(ax, 'evaluation-kernel')


def tower():
    ax = canvas(176)
    for y, field in [(23, r'\mathbb{Q}'), (85, r'\mathbb{Q}(\sqrt{2})'),
                     (150, r'\mathbb{Q}(\sqrt{2},\sqrt{3})')]:
        label(ax, 80, y, field, 19, NAVY)
    for y in (42, 103):
        ax.plot([80, 80], [y, y+24], color=NAVY, lw=1.6)
        label(ax, 96, y+12, '2', 16)
    ax.plot([165, 350], [117, 117], color=NAVY, lw=1.2)
    ax.plot([218, 218], [12, 162], color=NAVY, lw=1.2)
    for x, u in [(251, '1'), (318, r'\sqrt{2}')]:
        label(ax, x, 143, u, 18, NAVY)
    for y, v in [(85, '1'), (33, r'\sqrt{3}')]:
        label(ax, 191, y, v, 18, NAVY)
    for k, u in enumerate(['1', r'\sqrt{2}', r'\sqrt{3}', r'\sqrt{6}']):
        x, y = 251 + 67*(k % 2), 85 - 52*(k//2)
        label(ax, x, y, u, 20)
        ax.plot([x-14, x+14], [y-17, y-17], color=ORANGE, lw=1.6)
    save(ax, 'tower-basis')


if __name__ == '__main__':
    fractions()
    prime()
    evaluation()
    tower()

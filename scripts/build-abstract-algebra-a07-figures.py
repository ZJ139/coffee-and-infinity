#!/usr/bin/env python3
"""From evaluation to a second quotient. Each diagram is shared by the web and PDF."""
from pathlib import Path
from runpy import run_path
from matplotlib.patches import FancyArrowPatch, Circle

style = run_path(str(Path(__file__).with_name('build-abstract-algebra-figures.py')))
canvas, label, save = (style[key] for key in ('canvas', 'label', 'save'))
NAVY, ORANGE, INK = (style[key] for key in ('NAVY', 'ORANGE', 'INK'))
style['mpl'].rcParams['svg.hashsalt'] = 'abstract-algebra-a07'


def arrow(ax, start, end, color=NAVY, lw=1.4):
    ax.add_patch(FancyArrowPatch(start, end, arrowstyle='-|>', mutation_scale=11,
                                 lw=lw, color=color, shrinkA=0, shrinkB=0))


def classes():
    ax = canvas(173)
    label(ax, 180, 154, r'\mathbb{Z}[x]/(x)\ \cong\ \mathbb{Z}', 19, NAVY)
    for i in range(6):
        res = i % 3
        x = 30 + i*60
        y = 60 + res*120
        c = ORANGE if res == 1 else NAVY
        arrow(ax, (x, 104), (y + (-6 if i < 3 else 6), 69), c, 1.9 if res == 1 else 1.2)
        label(ax, x, 121, str(i), 21, INK)
        if i < 3:
            label(ax, y, 51, r'\overline{'+str(res)+'}', 21, INK)
    label(ax, 180, 16, r'\mathbb{Z}[x]/(x,3)\ \cong\ \mathbb{Z}_3', 19, NAVY)
    save(ax, 'constant-classes')


def inclusions():
    ax = canvas(245)
    for s in (-1, 1):
        x = 180 + s*106
        ax.plot([180+s*29, x-s*19], [218, 170], color=NAVY, lw=1.4)
        ax.plot([180+s*29, x-s*19], [103, 147], color=NAVY, lw=1.4)
        p = 2 if s == -1 else 3
        label(ax, x, 156, rf'(x,{p})', 21, NAVY)
        ax.plot([x-27,x+27],[139,139],color=ORANGE,lw=2)
    ax.plot([180, 180], [78, 37], color=NAVY, lw=1.4)
    label(ax, 180, 225, r'\mathbb{Z}[x]', 20, NAVY)
    label(ax, 180, 92, '(x,6)', 21, NAVY)
    label(ax, 180, 20, '(x)', 21, NAVY)
    save(ax, 'ideal-inclusions')


def gaussian():
    ax = canvas(286)
    def pt(a,b):
        return 139 + 35*a, 142 + 35*b
    for k in range(-3,4):
        ax.plot(*zip(pt(k,-3),pt(k,3)),lw=.52,color=NAVY,alpha=.19)
        ax.plot(*zip(pt(-3,k),pt(3,k)),lw=.52,color=NAVY,alpha=.19)
    arrow(ax,pt(-3.4,0),pt(3.5,0),INK,1)
    arrow(ax,pt(0,-3.4),pt(0,3.55),INK,1)
    label(ax,272,141,'a',17)
    label(ax,139,275,'b',17)
    for sign,tex in ((1,'1+i'),(-1,'-1+i')):
        arrow(ax, pt(0,0),pt(sign*.89,.89),NAVY,1.8)
        label(ax,139+sign*56,195,tex,15,NAVY)
    def dot(pos, residue):
        ax.add_patch(Circle(pos,4,ec=ORANGE if residue else NAVY,
                            fc='white' if residue else NAVY,lw=1.7))
    for a in range(-3,4):
        for b in range(-3,4):
            r = (a+b)%2
            assert (r==0) == ((a+b)%2==0 and (b-a)%2==0)
            dot(pt(a,b),r)
    for r in (0,1):
        dot((297,163-42*r),r)
        label(ax,323,163-42*r,r'\overline{'+str(r)+'}',18,NAVY)
    for k in (-3,3):
        label(ax,pt(k,0)[0],126,str(k),14)
        label(ax,122,pt(0,k)[1]-11,str(k),14)
    save(ax,'gaussian-cosets')


def factorization():
    ax = canvas(176)
    label(ax, 49, 144, r'\mathbb{Z}[x]', 23, NAVY)
    label(ax, 305, 144, r'\mathbb{Z}', 23, NAVY)
    label(ax, 305, 27, r'\mathbb{Z}_p', 23, NAVY)
    arrow(ax, (85,144), (282,144))
    arrow(ax, (305,122), (305,50))
    arrow(ax, (66,125), (280,27), ORANGE, 1.9)
    label(ax, 181, 161, r'f\mapsto f(0)', 18)
    label(ax, 181, 125, r'\ker=(x)', 16, NAVY)
    label(ax, 261, 89, r'\ker=p\mathbb{Z}', 15, NAVY)
    label(ax, 332, 86, r'\pi_p', 18)
    label(ax, 78, 65, r'f\mapsto \overline{f(0)}', 18)
    label(ax, 78, 36, r'\ker=(x,p)', 17, NAVY)
    save(ax, 'evaluation-quotient')


if __name__ == '__main__':
    classes()
    inclusions()
    gaussian()
    factorization()

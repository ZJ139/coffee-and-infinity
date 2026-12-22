#!/usr/bin/env python3
"""§5.5. Compare the same parameter rectangle on three surfaces."""
from pathlib import Path
from runpy import run_path

import matplotlib as mpl
import numpy as np
from numpy import array, cos, linspace, pi, sin

style = run_path(str(Path(__file__).with_name("build-differential-geometry-surfaces.py")))
sheet, save, projection, line, highlight, label, dot = (
    style[k] for k in ("sheet", "save", "projection", "line", "highlight", "label", "dot"))
BLUE, ORANGE, MESH, EDGE = (style[k] for k in ("BLUE", "ORANGE", "MESH", "EDGE"))
mpl.rcParams["svg.hashsalt"] = "dg-intrinsic"


def plane(u, v):
    return array([v, 0., u])


def cylinder(u, v):
    return array([sin(v), -cos(v), u])


def sphere(u, v):
    return array([cos(u)*sin(v), -cos(u)*cos(v), sin(u)])


def strips():
    ax = sheet()
    a = pi/4
    grid = linspace(-a, a, 9)
    samples = linspace(-a, a, 49)
    for x, surface in ((78, plane), (237, cylinder), (390, sphere)):
        # Identical camera and scale, translated to align all three origins.
        view = projection([x, 104], 84, 0., .46)
        origin = surface(0., 0.)

        def point(u, v):
            return view(surface(u, v)-origin)

        for k in grid:
            boundary = abs(k) == a
            color, width = (EDGE, 1.15) if boundary else (MESH, .74)
            line(ax, [point(t, k) for t in (samples if surface is sphere else (-a, a))],
                 color, width)
            if k not in (0., a):
                line(ax, [point(k, t) for t in (samples if surface is not plane else (-a, a))],
                     color, width)
        for u, color in ((0., BLUE), (a, ORANGE)):
            # The label measures the spatial curve, not its projection.
            arc = array([surface(u, t) for t in samples])
            length = 2*a*(cos(u) if surface is sphere else 1.)
            assert np.isclose(np.linalg.norm(np.diff(arc, axis=0), axis=1).sum(),
                              length, rtol=5e-5)
            curve = [view(p-origin) for p in arc]
            highlight(ax, curve, color, 2.45)
            for end in (curve[0], curve[-1]):
                dot(ax, end, color)

        length_tex = r"\frac{\pi}{2\sqrt{2}}" if surface is sphere else r"\frac{\pi}{2}"
        label(ax, [x, 202], r"\ell="+length_tex, ORANGE, 19)
        label(ax, [x, 19], "K=1" if surface is sphere else "K=0", BLUE, 18)

    save(ax, "intrinsic-strips")
    svg = style["ROOT"] / "public/figures/differential-geometry/intrinsic-strips.svg"
    svg.write_text("\n".join(s.rstrip() for s in svg.read_text().splitlines())+"\n")


if __name__ == "__main__":
    strips()

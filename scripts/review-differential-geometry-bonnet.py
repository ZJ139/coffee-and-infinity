#!/usr/bin/env python3
"""Independent checks for §§6.8–6.9, using SymPy and NumPy."""
from collections import Counter
from itertools import product
from math import pi, sin, cos, atan2, sqrt
import numpy as np
import sympy as sp


count = Counter()


def exact(label, value):
    if sp.cancel(value) != 0:
        raise AssertionError((label, value))
    count['symbolic'] += 1


def close(label, actual, target):
    np.testing.assert_allclose(actual, target, rtol=0, atol=5e-12, err_msg=label)
    count['numerical'] += np.size(actual)


# Do not use the conformal formula. Build the Levi-Civita connection and
# commute covariant derivatives. The lowered output is in slot TWO.
u, v = coordinates = sp.symbols('u v', real=True)
indices = range(2)


def tensor(g):
    inverse = g.inv()
    gamma = {}
    for i, a, c in product(indices, repeat=3):
        gamma[i, a, c] = sp.factor(sum(
            inverse[i, b]*(sp.diff(g[a, b], coordinates[c])
                           + sp.diff(g[b, c], coordinates[a])
                           - sp.diff(g[a, c], coordinates[b]))/2
            for b in indices))
    for a, b, c, d in product(indices, repeat=4):
        value = sum(g[b, i] * (
            sp.diff(gamma[i, a, c], coordinates[d])
            - sp.diff(gamma[i, a, d], coordinates[c])
            + sum(gamma[j, a, c]*gamma[i, j, d] - gamma[j, a, d]*gamma[i, j, c]
                  for j in indices)) for i in indices)
        yield a, b, c, d, sp.factor(value)


for curvature in (-1, 0, 1):
    # The second chart reverses orientation and is nonlinear, with F nonzero.
    for chart in (sp.Matrix([u, v]), sp.Matrix([v+u*u, 2*u])):
        jac = chart.jacobian(coordinates)
        scale = 4/(1+curvature*chart.dot(chart))**2
        g = scale * jac.T * jac
        exact('squared Jacobian', g.det()-scale**2*jac.det()**2)
        for a, b, c, d, value in tensor(g):
            exact('component', value-curvature*(g[a, c]*g[b, d]-g[a, d]*g[b, c]))

# Inversion glues two spherical charts and reverses the plane orientation.
q = u*u+v*v
inversion = sp.Matrix([u, v])/q
jac = inversion.jacobian(coordinates)
exact('reflection', jac.det()+1/q**2)
for entry in jac.T*jac/(1+inversion.dot(inversion))**2 - sp.eye(2)/(1+q)**2:
    exact('chart overlap', entry)


def oriented(p, x, y):
    return atan2(p @ np.cross(x, y), x @ y)


def triangle(vertices):
    # Ambient rotations transport tangent vectors on great circles.
    x = np.array([0., 1., 0.])
    angles = []
    for i, p in enumerate(vertices):
        q, r = vertices[(i+1) % 3], vertices[i-1]
        axis = np.cross(p, q)
        length = atan2(np.linalg.norm(axis), p @ q)
        axis /= np.linalg.norm(axis)
        tin = (r @ p)*p - r
        tout = q - (p @ q)*p
        angles.append(oriented(p, tin, tout))
        x = x*cos(length)+np.cross(axis, x)*sin(length)+axis*(axis @ x)*(1-cos(length))
        close('tangent to sphere', x @ q, 0)
    return np.array(angles), x


nodes, weights = np.polynomial.legendre.leggauss(40)
for angle in (pi/7, pi/3, pi/2, 5*pi/6):
    ex, ey, ez = np.eye(3)
    b = cos(angle)*ex+sin(angle)*ey
    turns, x = triangle([ex, b, ez])
    reverse, y = triangle([ex, ez, b])
    close('turns', turns, [pi/2, pi/2, pi-angle])
    close('orientation', reverse.sum(), -turns.sum())
    # Integrate over the spherical wedge in colatitude, avoiding the pole.
    area = angle*pi/4 * (weights @ np.sin((nodes+1)*pi/4))
    close('disk', turns.sum()+area, 2*pi)
    close('transport', oriented(ex, ey, x), area)
    close('reverse transport', oriented(ex, ey, y), -area)
    for radius in (.5, 1., 3.):
        close('angle excess', ((pi-turns).sum()-pi)*radius**2, area*radius**2)

# A parallel bounds a cap. Directly use T'(s) in R^3 to test the boundary
# sign, including a cap of area > 2 pi. The frame rotates once at the pole.
for h in (-.9, -.3, 0., .4, .8):
    r = sqrt(1-h*h)
    n = np.array([r, 0., h])
    tangent = np.array([0., 1., 0.])
    curvature = np.array([-1/r, 0., 0.])
    line = 2*pi*r * (curvature @ np.cross(n, tangent))
    cap = 2*pi*(1-h)
    close('cap', cap+line, 2*pi)
    close('principal angle', [cos(cap), sin(cap)], [cos(-line), sin(-line)])

# Compute the Euler count from edge incidences, including seam identifications.
def cells(faces, expected):
    vertices = {a for face in faces for a in face}
    edges = Counter(frozenset((a, b)) for face in faces
                    for a, b in zip(face, face[1:]+face[:1]))
    assert all(len(e) == n == 2 for e, n in edges.items())
    close('closed triangulation', [len(vertices), len(edges), len(faces)], expected)
    return len(vertices)-len(edges)+len(faces)


sphere = list(product((1, -1), (2, -2), (3, -3)))
torus = []
for i, j in product(range(3), repeat=2):
    a, b, c, d = [(x % 3, y % 3) for x, y in ((i, j), (i+1, j), (i+1, j+1), (i, j+1))]
    torus.extend([(a, b, d), (b, c, d)])
close('eight octants', 2*pi*cells(sphere, [6, 12, 8]), 8*pi/2)
# The circular torus has K dA = cos(v) du dv.
close('torus total curvature', 2*pi*cells(torus, [9, 27, 18]),
      2*pi**2*(weights @ np.cos(pi*(1+nodes))))
print('Verified', dict(count))

#!/usr/bin/env python3
"""Independent checks for §§6.5–6.7. Requires NumPy and SymPy."""
from collections import Counter
from math import cos, sin, pi, sqrt

import numpy as np
import sympy as sp

counts = Counter()


def numeric(name, actual, expected):
    got = np.asarray(actual)
    np.testing.assert_allclose(got, expected, rtol=0, atol=2e-10, err_msg=name)
    counts['numerical'] += got.size


def exact(name, residual):
    for expr in list(residual) if isinstance(residual, sp.MatrixBase) else [residual]:
        if sp.cancel(sp.together(expr)) != 0:
            raise AssertionError((name, expr))
        counts['symbolic'] += 1


def transport(normal, initial, length, steps=2048):
    """Integrate X' = -<X,n'> n in ambient coordinates, without a moving frame."""
    def rhs(t, x):
        n, dn = normal(t)
        return -(x @ dn)*n

    dt = length/steps
    x = initial.copy()
    yield 0., x
    for i in range(steps):
        t = i*dt
        k1 = rhs(t, x)
        k2 = rhs(t+dt/2, x+dt*k1/2)
        k3 = rhs(t+dt/2, x+dt*k2/2)
        k4 = rhs(t+dt, x+dt*k3)
        x = x+dt*(k1+2*k2+2*k3+k4)/6
        yield (i+1)*dt, x


# §6.5. Keep the lift of the angle, not only the final direction modulo 2 pi.
ex, ey, ez = np.eye(3)
for h in (-.8, -.25, 0., .25, .5, .8):
    r = sqrt(1-h*h)

    def latitude(t):
        return np.array([r*cos(t), r*sin(t), h]), r*np.array([-sin(t), cos(t), 0.])

    angles = []
    for t, x in transport(latitude, ey, 2*pi):
        n, velocity = latitude(t)
        east = velocity/r
        north = np.cross(n, east)
        angles.append(np.arctan2(north @ x, east @ x))
    numeric('lifted angle', np.unwrap(angles)[-1], -2*pi*h)
    numeric('final tangent vector', x, cos(2*pi*h)*ey-sin(2*pi*h)*north)
    if h > 0:
        # Intersect the tangent plane with the axis, then use arc length.
        apex = ez/(n @ ez)
        slant = np.linalg.norm(apex-n)
        numeric('slant', slant, r/h)
        sweep = 2*pi*r/slant
        numeric('cone opening after development', sweep, 2*pi*h)
        numeric('constant plane vector in final frame', [east @ x, north @ x],
                [cos(sweep), -sin(sweep)])

u, v, t = sp.symbols('u v t', real=True)


def metric(position):
    jac = position.jacobian([u, v])
    return jac.T*jac


# Cylinder and punctured cone have the same metric as their cut-open images.
cylinder = sp.Matrix([sp.cos(u), sp.sin(u), v])
exact('cylinder development', sp.trigsimp(metric(cylinder))-sp.eye(2))
exact('horizontal acceleration normal', cylinder.jacobian([u, v]).T*cylinder.diff(u, 2))
k = sp.symbols('k', positive=True)
cone = sp.Matrix([k*v*sp.cos(u), k*v*sp.sin(u), v*sp.sqrt(1-k*k)])
sector = sp.Matrix([v*sp.cos(k*u), v*sp.sin(k*u)])
for position in (cone, sector):
    exact('cone development', sp.trigsimp(metric(position))-sp.diag((k*v)**2, 1))

# §6.6. Differentiate the two inverse stereographic maps separately.
q = u*u+v*v
north_chart = sp.Matrix([2*u, 2*v, q-1])/(1+q)
south_chart = sp.Matrix([2*u, 2*v, 1-q])/(1+q)
w = sp.Matrix([u, v])/q
transition = {u: w[0], v: w[1]}
J = w.jacobian([u, v])
exact('same point', south_chart.subs(transition, simultaneous=True)-north_chart)
exact('same embedded velocity',
      south_chart.jacobian([u, v]).applyfunc(sp.factor).subs(transition, simultaneous=True)*J
      -north_chart.jacobian([u, v]))
exact('signed area', J.det()+1/q**2)
exact('round metric', metric(north_chart)-4*sp.eye(2)/(1+q)**2)
exact('metric compatibility',
      J.T*metric(south_chart).applyfunc(sp.factor).subs(transition, simultaneous=True)*J-metric(north_chart))
point = {u: 2, v: 0}
vector = sp.Matrix([1, 1])
exact('overlap example', J.subs(point)*vector-sp.Matrix([-1, 1])/4)
exact('norm squared', (vector.T*metric(north_chart).subs(point)*vector)[0]-sp.Rational(8, 25))

# §6.7. Recover all eight symbols from the pulled-back Euclidean metric.
xy = sp.Matrix([u, v+u**2/2])
g = metric(xy)
exact('area density squared', g.det()-1)
inverse = g.inv()
a = (u, v)


def christoffel(k, i, j):
    return sum(inverse[k, m]*(g[j, m].diff(a[i])+g[i, m].diff(a[j])
                              -g[i, j].diff(a[m]))/2 for m in range(2))


gamma = [sp.Matrix(2, 2, lambda i, j: christoffel(k, i, j)) for k in range(2)]
exact('upper u', gamma[0])
exact('upper v', gamma[1]-sp.diag(1, 0))
path = sp.Matrix([t, -t**2/2])
along = dict(zip(a, path))
V = sp.Matrix([1, -t])
exact('straight line', xy.subs(along)-sp.Matrix([t, 0]))
exact('constant Cartesian vector', xy.jacobian(a).subs(along)*V-sp.Matrix([1, 0]))
exact('parallel equation', V.diff(t)+sp.Matrix([
    (path.diff(t).T*coeff.subs(along)*V)[0] for coeff in gamma]))

# Integrate on each short arc, taking its terminal vector as the next input.
# The initial and final tangent planes at A use the oriented basis (ey, ez).
for delta in (pi/2, pi/3, -pi/3):
    b = cos(delta)*ex+sin(delta)*ey
    nodes = (ex, b, ez, ex)
    x = ey
    for edge, (p, q) in enumerate(zip(nodes, nodes[1:])):
        tangent = q-(p @ q)*p
        tangent /= np.linalg.norm(tangent)

        def great_circle(s):
            return cos(s)*p+sin(s)*tangent, -sin(s)*p+cos(s)*tangent

        for _, x in transport(great_circle, x, np.arccos(p @ q), steps=256):
            pass
        expected = cos(delta)*ey+sin(delta)*(ez if edge == 2 else -ex)
        numeric('great-circle endpoint', x, expected)
    numeric('oriented spherical triangle', np.arctan2(ez @ x, ey @ x), delta)

print(f"G12: {counts['symbolic']} symbolic identities and {counts['numerical']} "
      f"numerical scalar checks passed ({sum(counts.values())} total).")

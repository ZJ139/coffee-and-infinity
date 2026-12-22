#!/usr/bin/env python3
"""Exact SymPy checks for §5.5. Run on regular coordinate patches (det g > 0)."""
from sympy import (Function, Matrix, cancel, cos, cosh, diag, exp, eye, log,
                   simplify, sin, sqrt, symbols, trigsimp)

u, v, c = symbols('u v c', real=True)
a, b = symbols('a b', real=True, nonzero=True)
R, t = symbols('R t', positive=True)
uv = (u, v)
count = 0


def check(label, value):
    global count
    for expr in list(value) if isinstance(value, Matrix) else [value]:
        residue = cancel(expr)
        if residue != 0 and simplify(trigsimp(residue)) != 0:
            raise AssertionError((label, residue))
        count += 1


def curvature(g):
    """Exercise 6, the two bordered determinants with their common minor g."""
    E, F, G = g[0, 0], g[0, 1], g[1, 1]
    A = F.diff(u, v) - (E.diff(v, 2) + G.diff(u, 2))/2
    B = Matrix([[A, E.diff(u)/2, F.diff(u)-E.diff(v)/2],
                [F.diff(v)-G.diff(u)/2, E, F], [G.diff(v)/2, F, G]])
    C = Matrix([[0, E.diff(v)/2, G.diff(u)/2],
                [E.diff(v)/2, E, F], [G.diff(u)/2, F, G]])
    return cancel((B.det() - C.det())/g.det()**2)


# Compare the determinant formula with the Levi-Civita connection for arbitrary
# E, F, G. Column j of Gamma[i] gives the coefficients of nabla_i d_j.
E, F, G = [Function(k)(u, v) for k in 'EFG']
g = Matrix([[E, F], [F, G]])
inverse = g.inv()
gamma = []
for x in range(2):
    low = Matrix(2, 2, lambda i, j: (g[i, j].diff(uv[x]) +
                 g[i, x].diff(uv[j]) - g[x, j].diff(uv[i]))/2)
    gamma.append(inverse*low)
P, Q = gamma
defect = Q.diff(u) - P.diff(v) + P*Q - Q*P
check('6: R1212', (g*defect)[0, 1] - g.det()*curvature(g))
check('5.30: constant rescaling', curvature(t*g) - curvature(g)/t)


def surface(label, patch, metric, expected):
    """Compare the metric determinant expression with the cross-product formula."""
    J = patch.jacobian(uv)
    induced = (J.T*J).applyfunc(trigsimp)
    check(label + ' metric', induced - metric)
    normal = J[:, 0].cross(J[:, 1]).applyfunc(trigsimp)
    second = Matrix(2, 2, lambda i, j: normal.dot(patch.diff(uv[i], uv[j])))
    check(label + ' extrinsic', second.applyfunc(trigsimp).det() - expected*induced.det()**2)
    check(label + ' intrinsic', curvature(induced) - expected)


# The example, including oblique coordinates.
surface('5.9', Matrix([a*u, b*v, (a*u**2+b*v**2)/2]),
        Matrix([[a**2*(1+u**2), a*b*u*v], [a*b*u*v, b**2*(1+v**2)]]),
        1/(a*b*(1+u**2+v**2)**2))
# The first exercise's conformal denominator may have either sign where nonzero.
r2 = u**2+v**2
f = Function('f')(u)
for i, (metric, expected) in enumerate([
    (eye(2)/(1+c*r2/4)**2, c),
    (eye(2)*a**2/v**2, -1/a**2),
    (eye(2)/(r2+c**2)**2, 4*c**2),
    (diag(1, exp(2*u/a)), -1/a**2),
    (diag(1, cosh(u/a)**2), -1/a**2),
    (diag(1, f), (f.diff(u)**2 - 2*f*f.diff(u, 2))/(4*f**2)),
], start=1):
    check(f'1({i})', curvature(metric) - expected)
for profile, expected in [(cos(u), 1), (1, 0), (exp(u), -1)]:
    check('warped metric', curvature(diag(1, profile**2)) - expected)

surface('2: sphere', R*Matrix([cos(u)*sin(v), -cos(u)*cos(v), sin(u)]),
        R**2*diag(1, cos(u)**2), 1/R**2)
surface('2: saddle', Matrix([u, v, u**2-v**2]),
        Matrix([[1+4*u**2, -4*u*v], [-4*u*v, 1+4*v**2]]), -4/(1+4*r2)**2)

source, target = diag(1, 1+u**2), diag(u**2/(u**2-1), u**2)
check('3: target', curvature(target) + 1/u**4)
for sign in (1, -1):
    U = sign*sqrt(1+u**2)
    J = Matrix([U, v]).jacobian(uv)
    check('3: pullback away from u=0', J.T*target.subs(u, U)*J - source)
    check('3: singular at the waist', J.det().subs(u, 0))

K = -1/(1+u**2)**2
surface('4: logarithmic meridian', Matrix([u*cos(v), u*sin(v), log(u)]),
        diag(1+1/u**2, u**2), K)
surface('4: helicoid', Matrix([u*cos(v), u*sin(v), v]), source, K)
# Curvature forces U = ±u on each patch. J then has second row (V_u, V_v).
# A vanishing off-diagonal entry forces V_u = 0 because V_v is nonzero.
Vu, Vv = symbols('Vu Vv')
for sign in (1, -1):
    J = Matrix([[sign, 0], [Vu, Vv]])
    pulled = J.T*source.subs(u, sign*u)*J
    check('4: mixed term', pulled[0, 1] - (1+u**2)*Vu*Vv)
    check('4: remaining discrepancy', pulled[0, 0].subs(Vu, 0) - (1+1/u**2) + 1/u**2)

metric = exp(2*v)*diag(1, a**2*(1+u**2))
K = cancel(curvature(metric))
check('5: common curvature', K + exp(-2*v)/(1+u**2)**2)
p = -log(-K)/2
dp = Matrix([p.diff(x) for x in uv])
check('5: gradient invariant', dp.dot(metric.inv()*dp)/(-K) + 4
      - (4+a**-2)*(1+u**2))
ratio = (4+a**-2)/(4+b**-2)
check('5: obstruction', (a**2 - b**2/ratio)*(4*a**2+1) - 4*a**2*(a**2-b**2))

# A local dilation in cylinder arc-length coordinates preserves every normal
# curvature, but the first form changes for t != 1. Choose the outward normal.
cylinder = Matrix([R*cos(u/R), R*sin(u/R), v])
surface('2: cylinder', cylinder, eye(2), 0)
dilated = cylinder.subs({u: t*u, v: t*v})
J = dilated.jacobian(uv)
n = Matrix([cos(t*u/R), sin(t*u/R), 0])
II = Matrix(2, 2, lambda i, j: n.dot(dilated.diff(uv[i], uv[j])))
check('7: dilated metric', J.T*J - t**2*eye(2))
check('7: dilated second form', II - t**2*diag(-1/R, 0))
print(f'G09: {count} scalar identities verified.')

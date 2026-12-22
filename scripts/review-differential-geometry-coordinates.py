#!/usr/bin/env python3
"""Symbolic cross-checks for §§6.3–6.4 on regular charts. Requires SymPy."""
from sympy import (Matrix, Function, S, cancel, cos, cosh, diag, exp, eye, log,
                   pi, simplify, sin, sinh, symbols, trigsimp)

u, v, s, K = symbols('u v s K', real=True)
a = symbols('a', positive=True)
count = 0


def check(label, residual):
    global count
    for expr in list(residual) if isinstance(residual, Matrix) else [residual]:
        val = cancel(expr)
        if val != 0 and simplify(trigsimp(val)) != 0:
            raise AssertionError((label, val))
        count += 1


def pullback(X, g):
    jac = X.jacobian([u, v])
    return jac.T * g * jac


# §6.3: compute both families on one sphere of radius a from the embedding.
flat = Matrix([cos(v/a)*cos(u/a), sin(v/a)*cos(u/a), sin(u/a)])*a
polar = Matrix([cos(v)*sin(u/a), sin(v)*sin(u/a), cos(u/a)])*a
check('equator strip', pullback(flat, eye(3)) - diag(1, cos(u/a)**2))
check('polar Gauss lemma', pullback(polar, eye(3)) - diag(1, a**2*sin(u/a)**2))
check('point vs equator', polar.subs({u: pi*a/2-u, v: v/a}, simultaneous=True)-flat)
for X in [flat, polar]:
    check('radial acceleration', X.diff(u, 2) + X/a**2)

# Compute all eight symbols and R^1_{212} directly from the metric.
x = (u, v)
h = Function('h')(u, v)
g = diag(1, h**2)
inverse = g.inv()


def gamma(k, i, j):
    return sum(inverse[k, m]*(g[m, j].diff(x[i])+g[m, i].diff(x[j])
                             -g[i, j].diff(x[m]))/2 for m in range(2))


check('upper u', Matrix(2, 2, lambda i, j: gamma(0, i, j))-diag(0, -h*h.diff(u)))
check('upper v', Matrix(2, 2, lambda i, j: gamma(1, i, j))
      -Matrix([[0, h.diff(u)], [h.diff(u), h.diff(v)]])/h)
R = gamma(0, 1, 1).diff(u)-gamma(0, 0, 1).diff(v)+sum(
    gamma(0, 0, m)*gamma(m, 1, 1)-gamma(0, 1, m)*gamma(m, 0, 1) for m in range(2))
check('curvature', R/g.det()+h.diff(u, 2)/h)

# §6.4: the initial data distinguish transverse displacements from angles.
for k, J in [(a**2, sin(a*s)/a), (S.Zero, s), (-a**2, sinh(a*s)/a)]:
    C = J.diff(s)
    check('initial data', Matrix([J, C-1, C.diff(s)]).subs(s, 0))
    check('Wronskian', C**2+k*J**2-1)
    for f in [J, C]:
        check('Jacobi equation', f.diff(s, 2)+k*f)
    area = 2*pi*(1-C)/k if k else pi*s**2
    check('coarea', area.diff(s)-2*pi*J)
    check('disk identity', (2*pi*J)**2-4*pi*area+k*area**2)
    check('parallel data', (C**2).series(s, 0, 3).removeO()-1+k*s**2)
    check('circumference deficit', (2*pi*J).series(s, 0, 4).removeO()
          -2*pi*s+pi*k*s**3/3)
    check('area deficit', area.series(s, 0, 5).removeO()-pi*s**2+pi*k*s**4/12)

# Derive the scale and connection independently in the two ambient signatures.
q = u**2+v**2
D = 4+K*q
phi = -log(D/4)
check('Riemann metric', -(D/4)**2*(phi.diff(u, 2)+phi.diff(v, 2))-K)
for sign in (1, -1):
    k = sign*a**2
    den = D.subs(K, k)
    X = Matrix([4*u, 4*v, (4-k*q)/a])/den
    eta = diag(1, 1, sign)
    check('quadric', (X.T*eta*X)[0]-1/k)
    check('projection', 2*X[:2, :]/(1+a*X[2])-Matrix([u, v]))
    check('induced form', pullback(X, eta)-16*eye(2)/den**2)
    for i in range(2):
        for j in range(i, 2):
            expected = -2*k*(x[i]*X.diff(x[j])+x[j]*X.diff(x[i]))/den
            if i == j:
                expected += 2*k*(u*X.diff(u)+v*X.diff(v))/den - 16*k*X/den**2
            check('ambient second derivatives', X.diff(x[i], x[j])-expected)
    section = Matrix([sin(a*s), 0, cos(a*s)] if sign == 1 else
                     [sinh(a*s), 0, cosh(a*s)])/a
    check('great circle or hyperbola', section.diff(s, 2)+k*section)

# The polar projection of a central plane is a line when its z coefficient vanishes.
A, B, H = symbols('A B H', real=True)
k = -a**2
plane = 4*A*u+4*B*v+H*(4-k*q)/a
check('diameter', plane.subs(H, 0)-4*(A*u+B*v))
cx, cy = 2*a*A/(k*H), 2*a*B/(k*H)
check('orthogonal circle', -a*plane/(k*H)-((u-cx)**2+(v-cy)**2-cx**2-cy**2-4/k))
check('ideal boundary', D.subs(K, k).subs(v**2, 4/a**2-u**2))

# §6.4 exercises 6 and 7. Compare pullbacks, including the factor four.
X = Matrix([2*v, 1-q])/((1+u)**2+v**2)
check('Cayley', pullback(X, eye(2)/(4*X[1]**2))-eye(2)/(1-q)**2)
check('disk curvature', -((1-q)**2)*sum((-log(1-q)).diff(t, 2) for t in x)+4)
check('scaled half plane', -4*v**2*(-log(2*v)).diff(v, 2)+4)
X = Matrix([v, exp(-u)])
check('horocycles', pullback(X, eye(2)/X[1]**2)-diag(1, exp(2*u)))
# tanh and sech in rational form.
X = exp(v)*Matrix([1-exp(2*u), 2*exp(u)])/(1+exp(2*u))
check('Fermi strip', pullback(X, eye(2)/X[1]**2)-diag(1, ((exp(u)+exp(-u))/2)**2))
print(f'G11: {count} scalar identities verified.')

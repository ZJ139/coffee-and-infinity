#!/usr/bin/env python3
"""Independent symbolic checks for §2.6. Run with SymPy."""
from sympy import (Function, Matrix, Rational, cos, diag, eye, factorial,
                   integrate, series, simplify, sin, sqrt, symbols, trigsimp)

count = 0


def check(expr):
    """Count scalar equalities, rejecting every nonzero symbolic residue."""
    global count
    for entry in (list(expr) if getattr(expr, 'is_Matrix', False) else [expr]):
        residue = simplify(trigsimp(entry))
        if residue != 0:
            raise AssertionError(residue)
        count += 1


def jet(expr, var, order):
    if getattr(expr, 'is_Matrix', False):
        return expr.applyfunc(lambda x: jet(x, var, order))
    return series(expr, var, 0, order + 1).removeO().expand()


def norm2(v):
    return v.dot(v)


def sphere(curve, center, radius2):
    return norm2(curve - center) - radius2


s, t, h = symbols('s t h', real=True)
a, k = symbols('a k', positive=True)
b, c, w, kp = symbols('b c w kp', real=True)
e1, e2, e3 = (eye(3)[:, i] for i in range(3))
K, U = (Function(name)(s) for name in ('kappa', 'tau'))
rho = 1/K
q = rho.diff(s)/U
H = rho*U + q.diff(s)
omega = Matrix([[0, -K, 0], [K, 0, -U], [0, U, 0]])


def moving_derivative(v):
    return v.diff(s) + omega*v


# Standard expansion and exercise 3: differentiate in a moving frame, then
# express all Taylor coefficients in the single frame at the base point.
an, bn, cn = (Function(name)(s) for name in ('a', 'b', 'c'))
check(moving_derivative(Matrix([an, bn, cn])) -
      Matrix([an.diff(s)-K*bn, bn.diff(s)+K*an-U*cn, cn.diff(s)+U*bn]))
d2 = moving_derivative(e1)
d3 = moving_derivative(d2)
d4 = moving_derivative(d3)
check(d2 - K*e2)
check(d3 - Matrix([-K**2, K.diff(s), K*U]))
check(d4 - Matrix([-3*K*K.diff(s), K.diff(s, 2)-K**3-K*U**2,
                   2*K.diff(s)*U+K*U.diff(s)]))
jet3 = h*e1 + h**2*d2/2 + h**3*d3/6
check(jet3 - Matrix([h-K**2*h**3/6, K*h**2/2+K.diff(s)*h**3/6, K*U*h**3/6]))
check(jet3[1]+jet3[1].subs(h, -h)-K*h**2)
check(3*(jet3[1]-jet3[1].subs(h, -h))-K.diff(s)*h**3)
check(6*jet3[2]-K*U*h**3)
check(jet(norm2(jet3.diff(h)), h, 2)-1)
speed0, acc0, jerk0 = symbols('speed0 acc0 jerk0')
third = jerk0*e1 + 3*speed0*acc0*d2 + speed0**3*d3
check(third - third.dot(e1)*e1 - third.dot(e2)*e2 - speed0**3*K*U*e3)

# Principal terms, three orthogonal projections and exercise 1.
model = Matrix([t, k*t**2/2, k*w*t**3/6])
x, y, z = model
check(y-k*x**2/2)
check(z-k*w*x**3/6)
check(z**2-2*w**2*y**3/(9*k))
check(model.subs(w, -w)-diag(1, 1, -1)*model)
v = model.diff(t)
check(norm2(v)-1-k**2*t**2-k**2*w**2*t**4/4)
T = v.subs(t, 0)
W = v.cross(v.diff(t)).subs(t, 0)
B = W/sqrt(norm2(W))
check(Matrix.hstack(T, B.cross(T), B)-eye(3))
check(sqrt(norm2(W))/norm2(T)**Rational(3, 2)-k)
check(W.dot(v.diff(t, 2)).subs(t, 0)/norm2(W)-w)

# Equal-arclength comparison: the osculating circle is unit speed.
circle = (sin(k*h)*e1+(1-cos(k*h))*e2)/k
check(norm2(circle.diff(h))-1)
check(norm2(circle-e2/k)-1/k**2)
check(jet(norm2(jet3-h*e1), h, 4)-K**2*h**4/4)
check(jet(jet3-circle.subs(k, K), h, 3)
      - h**3*(K.diff(s)*e2+K*U*e3)/6)
check(norm2(d3-circle.diff(h, 3).subs({h: 0, k: K}))-K.diff(s)**2-K**2*U**2)

# Sphere through the origin. Keep the center fixed while varying h.
u, v0 = symbols('u v0', real=True)
center = Matrix([u, v0, c])
defect = sphere(jet3, center, norm2(center)).expand()
check(defect.coeff(h, 1)+2*u)
check(defect.coeff(h, 2)-(1-K*v0))
check(3*defect.coeff(h, 3)-(u*K**2-v0*K.diff(s)-c*K*U))
check(defect.coeff(h, 3).subs({u: 0, v0: rho, c: q}))
check(defect.coeff(h, 3).subs({u: 0, v0: rho, U: 0})+rho*K.diff(s)/3)
offset = rho*e2 + q*e3
check(norm2(offset)-rho**2-q**2)
check(sphere(2*rho*e2, rho*e2+c*e3, rho**2+c**2))
check(sphere(circle, e2/k+c*e3, 1/k**2+c**2))

# Example: helix and the circle compared in the same orientation.
D = a*a+b*b
helix = Matrix([a*cos(t), a*sin(t), b*t])
V = helix.diff(t)
W = V.cross(V.diff(t))
check(norm2(V)-D)
check(norm2(W)-a**2*D)
check(W.dot(V.diff(t, 2))-b*norm2(W)/D)
T0 = V.subs(t, 0)/sqrt(D)
B0 = W.subs(t, 0)/(a*sqrt(D))
N0 = B0.cross(T0)
check(N0+e1)
arc = helix.subs(t, s/sqrt(D))
matching = a*e1+Matrix.hstack(T0, N0, B0)*circle.subs({k: a/D, h: s})
check(jet(arc-matching, s, 3)-a*b*B0*s**3/(6*D**2))
A0 = a*e1 + D*N0/a
helix_defect = sphere(helix, A0, D**2/a**2)
check(helix_defect-b**2*(t**2+2*cos(t)-2))
check(jet(helix_defect, t, 4)-b**2*t**4/12)

# Zero torsion at the origin does not decide crossing the osculating plane.
for m in (4, 5):
    curve = Matrix([t, t**2, t**m])
    V = curve.diff(t)
    W = V.cross(V.diff(t))
    check(W.subs(t, 0)-2*e3)
    check(W.dot(V.diff(t, 2))-2*m*(m-1)*(m-2)*t**(m-3))
    check(curve[2].subs(t, -t)-(-1)**m*curve[2])
    check(sphere(curve, e2/2+c*e3, Rational(1, 4)+c**2)
          - (t**4-2*c*t**m+t**(2*m)))

# Non-unit-speed example. Differentiate curvature w.r.t. arc length.
poly = Matrix([2*t, 2*t**2-t**3, 4*t**3/3])
V = poly.diff(t)
W = V.cross(V.diff(t))
speed = sqrt(norm2(V))
curvature = sqrt(norm2(W))/speed**3
torsion = W.dot(V.diff(t, 2))/norm2(W)
check(curvature.subs(t, 0)-1)
check(torsion.subs(t, 0)-1)
check((curvature.diff(t)/speed).subs(t, 0)+Rational(3, 4))
B0 = (W/sqrt(norm2(W))).subs(t, 0)
N0 = B0.cross((V/speed).subs(t, 0))
A0 = (N0/curvature+B0*(1/curvature).diff(t)/(speed*torsion)).subs(t, 0)
check(A0-e2-3*e3/4)
check(sqrt(norm2(A0))-Rational(5, 4))
check(sphere(poly, A0, norm2(A0))-(4*t**4-4*t**5+25*t**6/9))

# Parabola and curvature circle; two parabolas bending in opposite directions.
parabola = Matrix([t, t**2, 0])
length = integrate(jet(sqrt(norm2(parabola.diff(t))), t, 3), t)
check(length-t-2*t**3/3)
check(jet(parabola-circle.subs({k: 2, h: length}), t, 4)+t**4*e2)
mirror = diag(1, -1, 1)*parabola
check(norm2(mirror.diff(t))-norm2(parabola.diff(t)))
check(norm2(parabola-mirror)-4*t**4)

# Reflection (exercise 2) and fixed-center orthogonality (exercise 4).
Q = diag(1, 1, -1)
vecs = [Matrix(symbols(name+'1:4')) for name in ('v', 'a', 'j')]
V, L, J = vecs
check(norm2(Q*V)-norm2(V))
check((Q*V).cross(Q*L)+Q*(V.cross(L)))
check(norm2((Q*V).cross(Q*L))-norm2(V.cross(L)))
check((Q*V).cross(Q*L).dot(Q*J)+V.cross(L).dot(J))
check(offset.dot(e1))

# A: zero curvature and a cubic gap for two equal-speed parametrizations.
p1, p2 = Matrix([t, t**3, 0]), Matrix([t, 0, t**3])
check(norm2(p1.diff(t))-norm2(p2.diff(t)))
check(norm2(p1-p2)-2*t**6)

# B: reparametrization of the principal cubic by its own arc length.
length = integrate(jet(sqrt(norm2(model.diff(t))), t, 3), t)
inverse = s-k**2*s**3/6
check(jet(length.subs(t, inverse), s, 4)-s)
target = Matrix([s-k**2*s**3/6, k*s**2/2+kp*s**3/6, k*w*s**3/6])
check(jet(target-model.subs(t, inverse), s, 3)-kp*s**3*e2/6)

# C and D: compare motion of the sphere center with the quartic defect of
# the fixed sphere, computed independently from the fourth-order jet.
check(e1+moving_derivative(offset)-H*e3)
check(offset.dot(d3))
jet4 = jet3 + d4*h**4/24
fixed = sphere(jet4, offset, norm2(offset)).expand()
check(factorial(4)*fixed.coeff(h, 4)-2*K*U*H)
check(norm2(offset).diff(s)-2*q*H)
check(H.subs({K: 1, U: 1}).doit()-1)
check(norm2(offset).subs({K: 1, U: 1}).doit()-1)
print(f"§2.6: {count} scalar identities checked.")

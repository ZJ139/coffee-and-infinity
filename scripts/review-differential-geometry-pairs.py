#!/usr/bin/env python3
"""Exact checks for §§2.7–2.8. Run with Python 3 and SymPy.

Identities with denominators apply only on the regular branches identified
in the notes. Squared norms check magnitudes, determinants retain signs.
"""
from sympy import (Function, Matrix, Rational, asin, asinh, cos, cosh,
                   eye, log, simplify, sin, sinh, sqrt, symbols, tan,
                   tanh, trigsimp)

count = 0


def check(label, expr):
    """Require a vanishing symbolic residual in every component."""
    global count
    for x in (list(expr) if getattr(expr, 'is_Matrix', False) else [expr]):
        residue = simplify(trigsimp(x))
        if residue != 0:
            raise AssertionError(f'{label}: {residue}')
        count += 1


s, t, t0, b0, c, l, m = symbols('s t t0 b0 c lambda mu', real=True)
a, b = symbols('a b', positive=True)
K, U, L, angle = [Function(n)(s) for n in ('kappa', 'tau', 'lambda', 'angle')]
T, N, B = [eye(3)[:, i] for i in range(3)]
omega = Matrix([[0, -K, 0], [K, 0, -U], [0, U, 0]])


def D(v):
    """Differentiate in the right-handed Frenet frame of the base curve."""
    return v.diff(s) + omega*v


# §2.7. Do not normalize away the sign of torsion in a Bertrand pair.
v = T + D(L*N)
check('constant offset', v.dot(N) - L.diff(s))
check('exercise 4', D(v).dot(N) - (L.diff(s, 2) + K - L*(K**2 + U**2)))
v = T + D(l*N)
check('Bertrand velocity', v-U*(m*T+l*B) - (1-l*K-m*U)*T)
check('Bertrand speed squared', (U*(m*T+l*B)).dot(U*(m*T+l*B))-U**2*(l*l+m*m))
check('normal direction', D(m*T+l*B)-(m*K-l*U)*N)
# The only possible offset for this pair of invariants is lambda=mu=1.
p, q = Rational(1, 2)+s, Rational(1, 2)-s
check('linear relation', l*p+m*q-1-((l-m)*s+(l+m)/2-1))
w = v.subs({K: p, U: q, l: 1})
check('positive speed at 0', w.dot(w).subs(s, 0)-Rational(1, 2))
check('zero curvature at 0', w.cross(D(w).subs({K: p, U: q})).subs(s, 0))

# Orthogonality of an involute. For an evolute check collinearity without
# dividing by the binormal component, which may vanish at an ordinary point.
check('involute velocity', T+D((c-s)*T)-(c-s)*K*N)
rho = 1/K
off = rho*(N-tan(angle)*B)
deriv = (T+D(off)).subs(angle.diff(s), U)
check('evolute derivative', deriv-(rho.diff(s)+rho*U*tan(angle))*(N-tan(angle)*B))
check('evolute collinearity', off.cross(deriv))

# Exercises 1–3. Cross products give the angle with B and both curvatures.
for name, axis, speed2, cross in [
    ('tangent', T, 1+c**2*K**2, Matrix([c**2*K**2*U, -c*K*U,
                                          K*(1+c**2*K**2)+c*K.diff(s)])),
    ('binormal', B, 1+c**2*U**2, Matrix([c**2*U**3, c*U**2,
                                           K*(1+c**2*U**2)-c*U.diff(s)])),
]:
    v = T + D(c*axis)
    check(name+' speed', v.dot(v)-speed2)
    check(name+' cross product', v.cross(D(v))-cross)
    if axis == B:
        check('constant torsion', cross.dot(B).subs(U.diff(s), 0)-K*speed2)
        check('angle numerator', cross.dot(cross)-cross.dot(B)**2-c**2*U**4*speed2)

# Exercises 5–6. T and B have signed derivatives K*N and -U*N.
H = K**2+U**2
for axis, factor in [(T, K), (B, -U)]:
    v = D(axis)
    cross = v.cross(D(v))
    check('image velocity', v-factor*N)
    check('image curvature squared', cross.dot(cross)-factor**4*H)
    check('image torsion', cross.dot(D(D(v)))-factor**3*(K*U.diff(s)-U*K.diff(s)))

# Exercise 7, constant-speed example on a latitude circle.
h = sqrt(a**2+b0**2)
latitude = Matrix([a*cos(t/a), a*sin(t/a), b0])
primitive = Matrix([a**2*sin(t/a), -a**2*cos(t/a), b0*t])
check('spherical radius', latitude.dot(latitude)-h**2)
check('spherical speed', latitude.diff(t).dot(latitude.diff(t))-1)
check('unit tangent when h=1', primitive.diff(t)-latitude)

# Exercise 8. Calculate both taut-string trajectories from their own lengths.
helix = Matrix([a*cos(t), a*sin(t), b0*t])
circle = Matrix([a*cos(t), a*sin(t), b0*t0])
for curve, speed in [(helix, h), (circle, a)]:
    v = curve.diff(t)
    check('speed', v.dot(v)-speed**2)
    end = curve + speed*(t0-t)*(v/speed)
    check('section', end[2]-b0*t0)
    check('orthogonal', end.diff(t).dot(v))
    check('singular parameter', end.diff(t).dot(end.diff(t))-a**2*(t-t0)**2)
    check('oriented planar bending',
          end[0].diff(t)*end[1].diff(t, 2)-end[1].diff(t)*end[0].diff(t, 2)
          -a**2*(t-t0)**2)
    if curve == helix:
        first = end
    else:
        check('same endpoint', end-first)


def J(v):
    return Matrix([-v[1], v[0]])


def det(v, w):
    return J(v).dot(w)


# §2.8, exercises 1 and 7. Independent speed, signed numerator and center.
C, S, Ch, Sh = cos(t), sin(t), cosh(t), sinh(t)
d = 1+a**2*Sh**2
z = log(1/C+tan(t))
for name, r, speed2, delta, center in [
    ('ellipse', [a*C, b*S], a**2*S**2+b**2*C**2, a*b,
     [(a**2-b**2)*C**3/a, (b**2-a**2)*S**3/b]),
    ('hyperbola', [a*Ch, b*Sh], a**2*Sh**2+b**2*Ch**2, -a*b,
     [(a**2+b**2)*Ch**3/a, -(a**2+b**2)*Sh**3/b]),
    ('parabola', [t, a*t**2], 1+4*a**2*t**2, 2*a,
     [-4*a**2*t**3, 3*a*t**2+1/(2*a)]),
    ('cycloid', [a*(t-S), a*(1-C)], 2*a**2*(1-C), -a**2*(1-C),
     [a*(t+S), -a*(1-C)]),
    ('catenary', [t, a*Ch], d, a*Ch,
     [t-d*tanh(t), a*Ch+d/(a*Ch)]),
    ('tractrix', [a*C, a*(z-S)], a**2*tan(t)**2, -a**2*tan(t)**2,
     [a/C, a*z]),
]:
    r = Matrix(r)
    v = r.diff(t).applyfunc(trigsimp)
    check(name+' speed', v.dot(v)-speed2)
    check(name+' determinant', det(v, v.diff(t))-delta)
    check(name+' center', delta*(Matrix(center)-r)-speed2*J(v))

# Exercise 2. Use radial and positive angular components.
R = Function('R')(t)
v = Matrix([R.diff(t), R])
acc = v.diff(t)+J(v)
check('polar speed', v.dot(v)-R.diff(t)**2-R**2)
check('polar determinant', det(v, acc)-R**2-2*R.diff(t)**2+R*R.diff(t, 2))
# Exercise 3. Only two stationary points, yet three distinct sign changes.
fp = (t**2-1)*(1+2*t**2)
check('inflections', fp.diff(t)-2*t*(4*t**2-1))

# Exercises 4–5. For tangent (Q,-P) obtain the determinant directly and
# compare with the increasing-x formula via the signed factor Q**3.
x, y = symbols('x y')
P, Q = [Function(n)(x, y) for n in ('P', 'Q')]
field = Matrix([Q, -P])
num = -Q**2*P.diff(x)+P*Q*(P.diff(y)+Q.diff(x))-P**2*Q.diff(y)
check('1-form', det(field, field.jacobian([x, y])*field)-num)
slope = -P/Q
check('chain rule', Q**3*(slope.diff(x)+slope*slope.diff(y))-num)
F = Function('F')(x, y)
grad = Matrix([F.diff(x), F.diff(y)])
level = -J(grad)
check('level set', num.subs({P: grad[0], Q: grad[1]}).doit()
      +level.dot(grad.jacobian([x, y])*level))

# Exercise 6. Test the two branches of log|1+s| by writing 1+s=±u.
u = symbols('u', positive=True)
for sign in (-1, 1):
    f, g = cos(log(u)), sin(log(u))
    r = sign*u*Matrix([f+g, g-f])/2
    v = sign*r.diff(u)
    check('logarithmic velocity', v-Matrix([f, g]))
    check('logarithmic turning', det(v, sign*v.diff(u))-sign/u)
for r, signed in [
    (Matrix([asinh(s), sqrt(1+s**2)]), 1/(1+s**2)),
    (Matrix([asin(s)+s*sqrt(1-s**2), s**2])/2, 1/sqrt(1-s**2)),
]:
    v = r.diff(s).applyfunc(simplify)
    check('unit speed', v.dot(v)-1)
    check('prescribed curvature', det(v, v.diff(s))-signed)

# Exercise 8. Check lengths on the open arch (0,2π); the catenary's
# arclength is characterized by its derivative, not a scaled sinh(t).
for r, length, speed in [
    (Matrix([a*C, a*S]), a*t, a),
    (Matrix([a*(t-S), a*(1-C)]), 4*a*(1-cos(t/2)), 2*a*sin(t/2)),
    (Matrix([t, a*Ch]), Function('length')(t), sqrt(d)),
]:
    v = r.diff(t)
    check('unwinding speed', v.dot(v)-speed**2)
    end = r+(c-length)*v/speed
    velocity = end.diff(t)
    if length.is_Function:
        velocity = velocity.subs(length.diff(t), speed)
    else:
        check('length derivative', length.diff(t)-speed)
    check('unwinding orthogonality', velocity.dot(v))

print(f'§§2.7–2.8: {count} scalar identities checked.')

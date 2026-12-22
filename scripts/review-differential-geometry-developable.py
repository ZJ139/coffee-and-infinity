#!/usr/bin/env python3
"""Exact cross-checks of the formulas in §§3.5–3.6 (Python 3, SymPy).

All equalities refer to regular charts. They do not test global injectivity,
coverage of parameter families, or the hypotheses of existence theorems.
"""
from sympy import (Matrix, diag, eye, sin, cos, cosh, sinh, log, asinh, sqrt,
                   symbols, diff, simplify, trigsimp, expand_trig, limit)

count = 0


def check(name, expr):
    global count
    for v in list(expr) if isinstance(expr, Matrix) else [expr]:
        result = simplify(trigsimp(v))
        if result != 0:
            raise AssertionError((name, result))
        count += 1


def metric(name, r, x, y, E, F, G):
    X, Y = r.diff(x), r.diff(y)
    check(name, Matrix([X.dot(X)-E, X.dot(Y)-F, Y.dot(Y)-G]))


def triple(a, b, c):
    return a.dot(b.cross(c))


def radial(t):
    return Matrix([cos(t), sin(t), 0])


u, v, t, s, x, y, p, q, h, b, w, k = symbols('u v t s x y p q h b w k', real=True)
R, a, c, E, G = symbols('R a c E G', positive=True)
ex, ey, ez = (eye(3)[:, i] for i in range(3))

# §3.5. Work with columns; the textbook uses J = D.T.
D = Matrix(2, 2, symbols('d1:5'))
H = Matrix([[E, b], [b, G]])
U = Matrix([u, v])
check('pullback', (D*U).dot(H*D*U) - U.dot(D.T*H*D*U))
check('area', (D.T*H*D).det()-D.det()**2*H.det())
rot = Matrix([[0, -1], [1, 0]])
check('conjugate coordinate', H*rot*H-H.det()*rot)
check('diagonals', (D[:, 0]+D[:, 1]).dot(D[:, 0]-D[:, 1])
      -D[:, 0].dot(D[:, 0])+D[:, 1].dot(D[:, 1]))
omega = Matrix([[sqrt(E), b/sqrt(E)], [0, sqrt(E*G-b**2)/sqrt(E)]])
check('complex one-form', omega.T*omega-H)
check('coordinate determinant', omega.det()-sqrt(H.det()))
metric('paper cylinder', R*radial(x/R)+y*ez, x, y, 1, 0, 1)
metric('screw motion', u*radial(v)+(u+v)*ez, u, v, 2, 1, u**2+1)
# sqrt(1+u²) exp(i(v+arctan u)) = (1+iu) exp(iv).
metric('one-sheeted hyperboloid', radial(v)+u*radial(v).diff(v)+u*ez,
       u, v, 2, 1, 1+u**2)
metric('sphere', a*(cos(v)*radial(u)+sin(v)*ez), u, v, a**2*cos(v)**2, 0, a**2)
mercator = log((1+sin(v))/cos(v))
check('Mercator', cos(v)*diff(mercator, v)-1)
metric('Mercator cylinder', a*radial(u)+a*mercator*ez, u, v,
       a**2, 0, a**2/cos(v)**2)
for r in (a*cosh(t)*radial(u)+a*t*ez, a*sinh(t)*radial(u)+a*u*ez):
    metric('catenoid and helicoid', r, t, u, a**2*cosh(t)**2, 0, a**2*cosh(t)**2)
metric('half angles', a*(radial(t+w)+radial(t-w))+2*b*t*ez,
       w, t, 4*a**2*sin(w)**2, 0, 4*(a**2*cos(w)**2+b**2))
metric('rotation model', sqrt(q**2+c**2)*radial(t)+c*asinh(q/c)*ez,
       q, t, 1, 0, q**2+c**2)
check('isothermal coordinate', diff(asinh(q/c), q)**2*(q**2+c**2)-1)
metric('unrolled sector', s*radial(k*t), s, t, 1, 0, s**2*k**2)

# §3.6. Use arbitrary independent vector entries, then test the actual examples.
A, L, B = [Matrix(symbols(n+'1:4')) for n in ('A', 'L', 'B')]
T = triple(A, L, B)
check('two normals', (A+x*B).cross(L).cross((A+y*B).cross(L))-(x-y)*T*L)
check('change of ruling', triple(A+p*L+q*B, h*L, k*L+h*B)-h**2*T)
check('shifted directrix', (p*L+q*B+v*B).cross(L)-(q+v)*B.cross(L))
for sign in (1, -1):
    ell = radial(u).diff(u)+sign*ez
    check('hyperboloid', triple(radial(u).diff(u), ell, ell.diff(u))+sign)
check('saddle', triple(ex, ey+u*ez, ez)-1)
metric('tangent developable', Matrix([2*cos(s/2)-t*sin(s/2), 2*sin(s/2)+t*cos(s/2)]),
       s, t, 1+t**2/4, 1, 1)
basis = Matrix([[p, 1], [q+v*k, 0]])
check('unfold at a transition', basis.T*basis-Matrix([[p**2+(q+v*k)**2, p], [p, 1]]))
check('unfold determinant', basis.det()+q+v*k)
slant = radial(u)+t*(ey+ez)
check('envelope normal', slant.diff(u).cross(slant.diff(t))-radial(u)+sin(u)*ez)
check('envelope locus', slant[0]**2+(slant[1]-slant[2])**2-1)

l = Matrix([1, 3*u, 2*u**2])/3
check('1a', Matrix([u**2, 2*u**3, u**4]).diff(u)-6*u*l)
curve = radial(v)+v*ez
check('1b', curve+(u+v)*curve.diff(v)
      -Matrix([cos(v)-(u+v)*sin(v), sin(v)+(u+v)*cos(v), u+2*v]))
check('1c', triple(Matrix([a, b, 0]), Matrix([a, -b, 2*u]), 2*ez)+4*a*b)
check('1d', triple(sin(2*v).diff(v)*ez, radial(v), radial(v).diff(v))-2*cos(2*v))
check('2, arbitrary path', triple(Matrix([q, u**2*p, 0]), Matrix([u, v, 1]),
      Matrix([p, q, 0]))-u**2*p**2+q**2)
for sign in (1, -1):
    z = b+sign*u**2/2
    l = Matrix([u, z, 1])
    edge = Matrix([z, u**3/3, 0])-sign*u*l
    check('2, edge', edge.diff(u)+sign*l)
    check('2, space curve', triple(l, l.diff(u), l.diff(u, 2))-sign)
check('4', Matrix([0, -u**3, -2*u**6]).diff(u)+3*u**2*Matrix([1, u, u**4]).diff(u))
# Moving orthonormal Frenet frame (T,N,B), with curvature k, torsion h.
frame = Matrix([[0, -k, 0], [k, 0, -h], [0, h, 0]])
for l in (ey, ez):
    check('5', triple(ex, l, frame*l)-h)
l = cos(u)*ey+sin(u)*ez
check('6', triple(ex, l, frame*l+p*l.diff(u))-h-p)
l = p*ex+q*ey
check('7', triple(ex, l, frame*l+x*ex+y*ey)-q**2*h)
check('8', triple(ex, ey, frame*ey)-triple(ex, ez, frame*ez))
X = Matrix([t, 1-u*t, u**2*t/2])
normal = Matrix([u**2, 2*u, 2])
check('9, contact', X.dot(normal)-2*u)
check('9, characteristic', X.dot(normal.diff(u))-2)
check('9, rank', X.diff(u).cross(X.diff(t))-t*normal/2)
offset = cos(t)*ex+sin(t)*(2*ey-ez)/sqrt(5)
check('10, radius', offset.dot(offset)-1)
check('10, orthogonal radius', offset.dot(ey+2*ez))
check('12', ex.cross(p*ey+q*ez).dot(ex.cross(x*ey+y*ez))-p*x-q*y)
# Change a cylinder to a frustum. Translate the image before taking the limit.
scale = sqrt(1+b**2)
rho, theta = scale*(v+R/b), b*u/scale
X = Matrix([rho*sin(theta), rho*cos(theta)-scale*R/b])
metric('frustum', X, u, v, (R+b*v)**2, 0, 1+b**2)
check('cylinder limit', X.applyfunc(lambda f: limit(f, b, 0))-Matrix([R*u, v]))
print(f'§§3.5–3.6: {count} scalar identities checked.')

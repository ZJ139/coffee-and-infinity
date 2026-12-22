#!/usr/bin/env python3
"""Symbolic checks for §§4.1–4.2 (Python 3, SymPy).

Normals use the displayed parameter order unless explicitly supplied. For an
unnormalized vector w, the tested second coefficients equal |w| times L,M,N.
These local calculations assume regular points and the stated nonzero
denominators. They do not establish global coverage or differentiability.
"""
from sympy import (Matrix, Rational, Function, symbols, eye, sin, cos, sqrt, log, diff,
                   simplify, trigsimp, limit)

count = 0


def check(name, expr):
    global count
    for item in list(expr) if isinstance(expr, Matrix) else [expr]:
        residual = simplify(trigsimp(item))
        if residual != 0:
            raise AssertionError((name, residual))
        count += 1


u, v, t, p, q, h, k, m, z = symbols('u v t p q h k m z', real=True)
R, a, b = symbols('R a b', positive=True)
E, F, G, L, M, N = symbols('E F G L M N', real=True)
ex, ey, ez = (eye(3)[:, j] for j in range(3))


def radial(angle):
    return Matrix([cos(angle), sin(angle), 0])


def forms(name, r, second, first=None, w=None):
    """Compare the two ways of computing w·r_ij for i,j = u,v."""
    X, Y = r.diff(u), r.diff(v)
    if first is not None:
        check(name+' I', Matrix([X.dot(X), X.dot(Y), Y.dot(Y)]) - Matrix(first))
    if w is None:
        w = X.cross(Y)
    else:
        check(name+' normal', Matrix([w.dot(X), w.dot(Y)]))
    check(name+' II', Matrix([X.diff(u).dot(w), X.diff(v).dot(w),
                              Y.diff(v).dot(w)]) - Matrix(second))
    check(name+' derivative', Matrix([X.dot(w.diff(u)), X.dot(w.diff(v)),
                                      Y.dot(w.diff(v))]) + Matrix(second))


# §4.1. Under a reparametrization D = J^T with fixed normal, second
# derivatives of the parameter map contribute only tangent vectors.
D = Matrix(2, 2, symbols('d1:5'))
I = Matrix([[E, F], [F, G]])
II = Matrix([[L, M], [M, N]])
V = Matrix([p, q])
check('congruence', (D*V).dot(II*D*V)-V.dot(D.T*II*D*V))
check('discriminant', (D.T*II*D).det()-D.det()**2*II.det())
# Nonlinear shear (x,y)=(u,v+u²). Projecting before the Hessian
# transformation would retain a spurious term 2(v+u²) in the first entry.
chart = Matrix([u, v+u**2])
chart_D = chart.jacobian([u, v])
lift = Matrix([*chart, chart.dot(chart)/2])
normal = Matrix([-chart[0], -chart[1], 1])
check('sheared paraboloid', Matrix([[lift.diff(i, j).dot(normal) for j in (u, v)]
                                    for i in (u, v)])-chart_D.T*chart_D)
forms('plane', Matrix([u, v, 0]), (0, 0, 0), (1, 0, 1))
forms('cylinder', R*radial(u/R)+v*ez, (-1/R, 0, 0), (1, 0, 1))
check('signed height', limit(2*R*(cos(t/R)-1)/t**2, t, 0)+1/R)
forms('saddle', Matrix([u, v, (u**2-v**2)/2]), (1, 0, -1))

# Exercises 4.1.1 and 4.1.2. Parameter u is latitude in the ellipsoid.
er = radial(v)
ellipsoid = a*cos(u)*er + b*sin(u)*ez
forms('ellipsoid', ellipsoid, (a**2*b*cos(u), 0, a**2*b*cos(u)**3))
forms('paraboloid', Matrix([u, v, (u**2+v**2)/2]), (1, 0, 1))
forms('hyperbolic paraboloid', Matrix([a*(u+v), a*(u-v), 2*u*v]), (0, -4*a**2, 0))
f, g = Function('f')(u), Function('g')(u)
forms('general cylinder', Matrix([f, g, v]),
      (diff(f, u, 2)*diff(g, u)-diff(g, u, 2)*diff(f, u), 0, 0))
height = Function('H')(v)
forms('radial rulings', u*er+height*ez, (0, -diff(height, v), u*diff(height, v, 2)))
r = u*er+sin(2*v)*ez
check('implicit surface', r[2]*(r[0]**2+r[1]**2)-2*r[0]*r[1])
forms('implicit surface', r, (0, -2*cos(2*v), -4*u*sin(2*v)))
forms('cone', m*u*er+u*ez, (0, 0, m**2*u**2))
height = k**3/(u*v)
forms('xyz=k^3', Matrix([u, v, height]), (2*height/u**2, height/(u*v), 2*height/v**2))

# 4.1.3–6. Components in a moving right-handed Frenet frame.
tau, kp = symbols('tau kp', real=True)
frame = Matrix([[0, -k, 0], [k, 0, -tau], [0, tau, 0]])
X, Y = ex+v*k*ey, ex
check('tangent surface orientation', X.cross(Y)+v*k*ez)
check('tangent surface L with binormal', (frame*X+v*kp*ey).dot(ez)-v*k*tau)
check('tangent surface M', (frame*Y).dot(ez))
height = Function('z')(u, v)
hu, hv = diff(height, u), diff(height, v)
forms('graph', Matrix([u, v, height]),
      (diff(hu, u), diff(hu, v), diff(hv, v)), (1+hu**2, hu*hv, 1+hv**2))
X, Y, Z = [Matrix(symbols(s+'1:4')) for s in ('x', 'y', 'z')]
for sign in (1, -1):
    Q = Matrix([[cos(t), -sin(t), 0], [sin(t), cos(t), 0], [0, 0, sign]])
    check('isometry I', (Q*X).dot(Q*Y)-X.dot(Y))
    check('isometry II', (Q*X).cross(Q*Y).dot(Q*Z)-sign*X.cross(Y).dot(Z))
# Along the first ruling, the normal is constant, so II(ex,·)=0.
# The second transverse generator has nonzero v-component q.
change = Matrix([[1, p], [0, q]])
rank_one = II.subs({L: 0, M: 0})
check('second ruling', change.T*rank_one*change-Matrix([[0, 0], [0, N*q**2]]))

# §4.2. Direct spatial acceleration, including an arbitrary tangential
# acceleration, gives the same signed normal curvature as II/I.
gamma = R*radial(t)+(p*t+h*t**2/2)*ez
velocity, accel = gamma.diff(t).subs(t, 0), gamma.diff(t, 2).subs(t, 0)
speed2 = velocity.dot(velocity)
curvature = (accel-velocity*accel.dot(velocity)/speed2)/speed2
check('helix normal', curvature.dot(ex)+R/(R**2+p**2))
check('helix space', curvature.dot(curvature)-R**2*(R**2+p**2+h**2)/(R**2+p**2)**3)
# Offset of a centre of curvature from the surface point in (n, n x T).
offset = Matrix([k, h])/(k**2+h**2)
check('Meusnier circle', offset.dot(offset)-offset[0]/k)
check('reversed normal', (-offset[0]+1/(2*k))**2+offset[1]**2-1/(4*k**2))
# In an orthonormal basis, L,M,N are the entries of the second form.
direction = Matrix([cos(t), sin(t)])
check('double angle', direction.dot(II*direction)
      -(L+N)/2-(L-N)*cos(2*t)/2-M*sin(2*t))
check('Euler', p*cos(t)**2+q*sin(t)**2-(p+q)/2-(p-q)*cos(2*t)/2)
check('asymptotic directions', L*V.dot(II*V)-(L*p+M*q)**2+(M**2-L*N)*q**2)

# Exercises 4.2.1–4. The catenoid cross product points inward at the neck.
rho = sqrt(u**2+a**2)
r = rho*er+a*log(u+rho)*ez
forms('catenoid', r, (-a/rho, 0, a*rho), (1, 0, rho**2))
check('catenoid neck', (4*r.diff(u, 2)+4*r.diff(u, v)+r.diff(v, 2)).dot(-er).subs(u, 0)
      /(4+a**2)-(a**2-4)/(a*(4+a**2)))
r = Matrix([u, v, u**2/a**2+v**2/b**2])
forms('parabolic section', r, (2/a**2, 0, 2/b**2))
check('section tangent at origin', ez.cross(ez-k*ey)-k*ex)
# Unit tangent ex, unit normal ez. The plane goes through an arbitrary point.
projected = X+(eye(3)-ey*ey.T)*(X+t*ex+t**2*Y/2-X)
check('projected velocity', projected.diff(t).subs(t, 0)-ex)
check('projected curvature', projected.diff(t, 2).dot(ez)-Y.dot(ez))
gram = Matrix([[1, z], [z, 1]])
check('intersection', V.dot(gram.inv()*V)-(p**2+q**2-2*z*p*q)/(1-z**2))
check('parallel normals', gram.det()-(1-z**2))

# 4.2.5. The sphere's outward normal is prescribed independently of u,v.
r = R*(cos(u)*er+sin(u)*ez)
forms('sphere', r, (-R, 0, -R*cos(u)**2), (R**2, 0, R**2*cos(u)**2), w=r/R)
check('latitude first', r.diff(u).cross(r.diff(v))+R*cos(u)*r)
# Viviani curve: derivatives in the local orthonormal frame (e_r,e_theta,e_z).
C = k*(ex+radial(u)+2*sin(u/2)*ez)
basis = Matrix.hstack(radial(u), radial(u).diff(u), ez)
C1, C2, C3 = [basis.T*C.diff(u, j) for j in (1, 2, 3)]
W = C1.cross(C2)
check('Viviani binormal', W-k**2*Matrix([-sin(u/2)/2, -cos(u/2), 1]))
check('Viviani triple', W.dot(C3)-3*k**3*cos(u/2)/4)
check('Viviani surface normal', (C1+v*C2).cross(C1)+v*W)
check('Viviani diagonal numerator', (3*C2+u*C3).dot(-u*W)+3*u**2*k**3*cos(u/2)/4)
check('Viviani diagonal speed', (2*C1+u*C2).dot(2*C1+u*C2)
      -k**2*(4+u**2+(2*cos(u/2)-u*sin(u/2)/2)**2))
r = Matrix([u, v, k*u*v])
curve = r.subs(u, v**2)
w = r.diff(u).cross(r.diff(v)).subs(u, v**2)
check('saddle numerator', curve.diff(v, 2).dot(w)-4*k*v)
check('saddle speed', curve.diff(v).dot(curve.diff(v))-1-4*v**2-9*k**2*v**4)

# 4.2.6–7. For a nonzero curvature asymptotic arc, tau = II(T, n x T).
forms('helicoid', u*er+b*v*ez, (0, -b, 0), (1, 0, u**2+b**2))
forms('ruled saddle', Matrix([(u+v)/2, (u-v)/2, u*v]), (0, -Rational(1, 2), 0))
J = Matrix([[0, -1], [1, 0]])
row = Matrix([[q**2, -p*q, p**2], [E, F, G], [L, M, N]])
check('torsion determinant', V.dot(II*J*I*V)-row.det())
# On the helicoid, v-curves are ordinary circular helices away from the axis.
r = u*er+b*v*ez
X, Y, Z = [r.diff(v, j) for j in (1, 2, 3)]
check('helix torsion', X.cross(Y).dot(Z)/X.cross(Y).dot(X.cross(Y))-b/(u**2+b**2))

# 4.2.8. The two second derivatives at n=2 disagree. For n>2 the
# second jet is the one for the horizontal circle. All centres coincide.
for j in (1, 2, 3, 4):
    for sign in (-1, 1):
        branch = sign*(sign*t)**j
        c = R*radial(t)+branch*ez
        d1, d2 = [c.diff(t, i).subs(t, 0) for i in (1, 2)]
        check('height second jet', d2[2]-(2*sign if j == 2 else 0))
        check('one-sided normal component', d2[0]/d1.dot(d1)
              + (R/(R**2+1) if j == 1 else 1/R))
centre = R*ex+(-ex/R)/((-ex/R).dot(-ex/R))
check('centre at origin', centre)
check('common normal-plane circle', (centre[0]-R/2)**2+centre[2]**2-R**2/4)
print(f'§§4.1–4.2: {count} scalar identities checked.')

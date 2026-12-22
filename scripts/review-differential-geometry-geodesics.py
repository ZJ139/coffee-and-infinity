#!/usr/bin/env python3
"""Exact checks for §§6.1–6.2. Run with Python 3 and SymPy on regular patches."""
from sympy import (Function, Matrix, S, atan, cancel, cos, cosh, diag, exp, eye,
                   integrate, pi, simplify, sin, sinh, sqrt, symbols, trigsimp)

u, v, s, t, alpha = symbols('u v s t alpha', real=True)
a, b, c, R = symbols('a b c R', positive=True)
uv = (u, v)
count = 0


def check(label, value):
    global count
    for expr in list(value) if isinstance(value, Matrix) else [value]:
        residue = cancel(expr)
        if residue != 0 and simplify(trigsimp(residue)) != 0:
            raise AssertionError((label, residue))
        count += 1


def gamma_vv(g, velocity):
    """Contract both lower indices of the Levi-Civita symbols."""
    low = Matrix([sum((g[k, i].diff(uv[j]) + g[k, j].diff(uv[i])
                       - g[i, j].diff(uv[k]))*velocity[i]*velocity[j]/2
                      for i in range(2) for j in range(2)) for k in range(2)])
    return (g.inv()*low).applyfunc(cancel)


# Equations (1.5)–(1.7) and the cylinder example. No division by cos(alpha):
# the identities still hold on generators, where the Frenet frame fails.
angle = s*cos(alpha)/R
n = Matrix([cos(angle), sin(angle), 0])
curve = R*n + Matrix([0, 0, s*sin(alpha)])
T = curve.diff(s)
Q = n.cross(T)
frame = Matrix.hstack(T, Q, n)
kn, tau = -cos(alpha)**2/R, sin(alpha)*cos(alpha)/R
check('Darboux frame', frame.T*frame - eye(3))
check('Darboux derivatives', frame.diff(s) - frame*Matrix([
    [0, 0, -kn], [0, 0, -tau], [kn, tau, 0]]))
check('generator', T.diff(s).subs(alpha, pi/2))
check('parallel', T.diff(s).subs(alpha, 0) + n.subs(alpha, 0)/R)
cross = T.cross(T.diff(s))
check('Frenet torsion when cos(alpha) != 0',
      cross.dot(T.diff(s, 2)) - tau*cross.dot(cross))

# Exercises 6.1.2–3: independently parametrize both ellipsoid sections.
# The tangent at A points up, and at C it points along (a,-b,0).
p = Matrix([1 + cos(t), 1 - cos(t), sqrt(2)*sin(t)])/2
q = (Matrix([1, 1, 1]) + cos(t)*Matrix([-1, -1, 2])
     + sqrt(3)*sin(t)*Matrix([1, -1, 0]))/3
for i, xyz, normal, expected in [
    (2, p, Matrix([1, 0, 0]), -b/c**2),
    (3, q, Matrix([0, 0, 1]), 2*a*b/sqrt(a**2+b**2)**3)
]:
    check(f'6.1.{i} ellipsoid', xyz.dot(xyz) - 1)
    check(f'6.1.{i} plane', sum(xyz[:i]) - 1)
    check(f'6.1.{i} base point', xyz.subs(t, 0) - normal)
    section = diag(a, b, c)*xyz
    vel = section.diff(t).subs(t, 0)
    acc = section.diff(t, 2).subs(t, 0)
    check(f'6.1.{i} signed curvature',
          normal.dot(vel.cross(acc)) - expected*vel.norm()**3)

# (1.15) vs. Liouville (1.16) in an arbitrary orthogonal net.
A, B = [Function(k)(u, v) for k in 'AB']  # positive metric scale factors
omega = symbols('omega', real=True)
direction = Matrix([cos(alpha)/A, sin(alpha)/B])
rate = direction.jacobian((u, v, alpha))*Matrix([*direction, omega])
cov = rate + gamma_vv(diag(A**2, B**2), direction)
kg = A*B*Matrix.hstack(direction, cov).det()
check('Liouville', kg - omega + A.diff(v)*direction[0]/B - B.diff(u)*direction[1]/A)
sphere = R*Matrix([cos(u)*cos(v), cos(u)*sin(v), sin(u)])
check('6.1.4 inward normal', sphere.diff(u).cross(sphere.diff(v)) + R*cos(u)*sphere)
x, y = symbols('x y', real=True)
w = Matrix([x, y])
f = Function('f')(u)
scale = Function('h')(u)
rot = gamma_vv(diag(scale**2, f**2), w)
check('Clairaut integral', 2*f*f.diff(u)*x*y - f**2*rot[1])

# (1.25) vs. oriented area of (T, S T), including nonorthogonal coordinates.
E, F, G = [Function(k)(u, v) for k in 'EFG']
g = Matrix([[E, F], [F, G]])
L, M, N = symbols('L M N', real=True)
h = Matrix([[L, M], [M, N]])
det = Matrix([[y**2, -x*y, x**2], [E, F, G], [L, M, N]]).det()
check('torsion determinant', g.det()*Matrix.hstack(w, g.inv()*h*w).det() - det)
k1, k2 = symbols('k1 k2', real=True)
D = diag(k1, k2)
e = Matrix([cos(alpha), sin(alpha)])
J = Matrix([[0, -1], [1, 0]])
normal_curvature = e.dot(D*e)
geodesic_torsion = (J*e).dot(D*e)
check('6.1.7', normal_curvature.diff(alpha) - 2*geodesic_torsion)
check('6.1.9', normal_curvature**2 + geodesic_torsion**2
      - D.trace()*normal_curvature + D.det())
check('6.1.10', geodesic_torsion + geodesic_torsion.subs(alpha, alpha + pi/2))
for sign in (-1, 1):
    asymptote = Matrix([b, sign*a])/sqrt(a**2+b**2)
    image = diag(a**2, -b**2)*asymptote
    check('6.1.8 asymptotic', image.dot(asymptote))
    check('6.1.8 opposite torsions', image.dot(J*asymptote) + sign*a*b)

# (2.9) and (2.26): compare direct differentiation with the covariant
# acceleration. The length variation assumes unit speed only at t = 0.
acc = Matrix(symbols('ax ay'))
V = Matrix(symbols('V1 V2'))
dV = Matrix(symbols('dV1 dV2'))
dg = x*g.diff(u) + y*g.diff(v)
variation = V[0]*g.diff(u) + V[1]*g.diff(v)
acc_cov = acc + gamma_vv(g, w)
check('speed derivative', w.dot(dg*w + 2*g*acc) - 2*w.dot(g*acc_cov))
direct = w.dot(variation*w)/2 + dV.dot(g*w)
boundary_derivative = dV.dot(g*w) + V.dot(dg*w + g*acc)
check('first variation', direct - boundary_derivative + V.dot(g*acc_cov))
# (2.29) uses +sin(s) times the acceleration, so the variation is negative.
arc = Matrix([cos(s), sin(s)])
trial = arc + t*sin(s)*arc.diff(s, 2)
d_speed = trial.diff(s).dot(trial.diff(s)).diff(t).subs(t, 0)/2
for end in (0, pi):
    check('fixed endpoint', trial.subs(s, end) - arc.subs(s, end))
check('sign in (2.29)', integrate(trigsimp(d_speed), (s, 0, pi)) + 2)

# Exercises 6.2.5–6: graph equation from the gradient determinant, then
# independently from the Levi-Civita symbols of the graph metric.
m, z = symbols('m z', real=True)
height = Function('H')(u, v)
grad = Matrix([height.diff(u), height.diff(v)])
slope = Matrix([1, m])
quadratic = slope.dot(grad.jacobian(uv)*slope)
den = 1 + grad.dot(grad)
p, q = grad
graph = den*z - (p*m-q)*quadratic
velocity = Matrix([1, m, p+q*m])
second = Matrix([0, z, quadratic+q*z])
check('implicit graph', Matrix([-p, -q, 1]).dot(velocity.cross(second)) - graph)
geod = Matrix([0, z]) + gamma_vv(eye(2) + grad*grad.T, slope)
check('graph connection', den*Matrix.hstack(slope, geod).det() - graph)


def geodesic(label, metric, path, speed):
    """Check both the speed and the geodesic equation after ds = speed dt."""
    tangent = path.diff(t)
    values = dict(zip(uv, path))
    check(label + ' speed', tangent.dot(metric.subs(values)*tangent) - speed**2)
    check(label + ' acceleration', tangent.diff(t) +
          gamma_vv(metric, tangent).subs(values) - speed.diff(t)/speed*tangent)


# Exercise 6.2.4. Radial distance u > 0 from the vertex along a generator.
cone_metric = diag(1, u**2/2)
for sign in (-1, 1):
    cone = u*Matrix([cos(v), sin(v), sign])/sqrt(2)
    jac = cone.jacobian(uv)
    check('cone metric', jac.T*jac - cone_metric)
    geodesic('lifted line', cone_metric, Matrix([
        sqrt(t**2+b**2), sign*sqrt(2)*atan(t/b)]), S.One)
geodesic('generator on t > 0', cone_metric, Matrix([t, 0]), S.One)

# Exercise 6.2.9. Include the zero-momentum curves and the turning points.
geodesic('parabola', v*eye(2), Matrix([2*c*t, c**2+t**2]), 2*(c**2+t**2))
geodesic('vertical ray', v*eye(2), Matrix([0, exp(t)]), exp(3*t/2))
for sign in (-1, 1):
    metric = a**2*eye(2)/v**2
    geodesic('semicircle', metric, Matrix([
        R*sinh(t)/cosh(t), sign*R/cosh(t)]), a)
    geodesic('vertical', metric, Matrix([0, sign*exp(t)]), a)

# Exercise 6.2.7(3). A straight subarc can carry a twisting surface normal.
# Along the line (s,0,0) of a ruled strip the unit transverse field is Q.
phi = Function('phi')(s)
Q = Matrix([0, sin(phi), cos(phi)])
strip = Matrix([s, 0, 0]) + t*Q
normal = strip.diff(s).cross(strip.diff(t)).subs(t, 0)
check('straight subarc', strip.diff(s, 2).subs(t, 0))
check('unit normal along ruling origins', normal.dot(normal) - 1)
check('torsion on straight subarc', Q.diff(s).dot(normal) + phi.diff(s))
print(f'G10: {count} scalar identities verified.')

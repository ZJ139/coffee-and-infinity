#!/usr/bin/env python3
"""Exact, independent SymPy checks for the reconstruction lectures (§§5.1–5.4).

Run with python3 scripts/review-differential-geometry-reconstruction.py.
The frames have tangent vectors in columns 1 and 2 and use r_u cross r_v.
All comparisons are algebraic, on the regular charts specified in the lectures.
"""
from sympy import (I, Matrix, Rational, cancel, cos, cosh, diag, diff, eye,
                   hessian, log, pi, re, simplify, sin, sinh, sqrt, symbols,
                   trigsimp, zeros)

count = 0


def check(label, value):
    global count
    for expr in list(value) if isinstance(value, Matrix) else [value]:
        residue = cancel(expr)
        if residue != 0 and simplify(trigsimp(residue)) != 0:
            raise AssertionError((label, residue))
        count += 1


u, v, h, k, t = symbols('u v h k t', real=True)
a, rho, C = symbols('a rho C', positive=True)
uv = (u, v)
pair = range(2)
origin = {u: 0, v: 0}


def forms(name, r, area, g, b, params=uv):
    """Compare the induced forms. The positive density fixes the normal sign."""
    jac = r.jacobian(params)
    cross = jac[:, 0].cross(jac[:, 1]).applyfunc(trigsimp)
    n = (cross/area).applyfunc(simplify)
    check(name + ' metric', jac.T*jac-g)
    check(name + ' density', n.dot(n)-1)
    second = Matrix(2, 2, lambda i, j: n.dot(r.diff(params[i], params[j])))
    check(name + ' signed second form', second-b)
    return jac.row_join(n)


def connection(g, b):
    """Build the two frame matrices purely from the input data, not a surface."""
    inverse = g.inv().applyfunc(cancel)
    out = []
    for x in pair:
        low = Matrix(2, 2, lambda i, j: (
            g[i, j].diff(uv[x])+g[i, x].diff(uv[j])-g[j, x].diff(uv[i]))/2)
        m = zeros(3)
        m[:2, :2] = inverse*low
        m[:2, 2] = -inverse*b[:, x]
        m[2, :2] = b[x, :]
        out.append(m.applyfunc(cancel))
    return out


def residual(name, g, b, gauss, codazzi):
    """Check all blocks of the mixed derivative defect, including the position."""
    A, B = zeros(4), zeros(4)
    A[1:, 1:], B[1:, 1:] = connection(g, b)
    A[1, 0] = B[2, 0] = 1
    defect = A.diff(v)+B*A-B.diff(u)-A*B
    target = zeros(4)
    target[1, 2], target[2, 1] = -gauss, gauss
    target[3, 1:3] = Matrix([codazzi])
    target[1:3, 3] = -Matrix(codazzi)
    check(name, diag(1, g, 1)*defect-target)


# §5.1: the six Christoffel coefficients of a graph, including the oblique case.
f = u**2/2+u*v-v**2
p = Matrix([f.diff(u), f.diff(v)])
g = eye(2)+p*p.T
b = hessian(f, uv)
for j, m in enumerate(connection(g, b)):
    check('graph', m[:2, :2]-p*b[j, :]/(1+p.dot(p)))
    check('log density', m.trace()-diff(log(g.det()), uv[j])/2)
    check('inverse metric derivative', g.inv().diff(uv[j])
          + m[:2, :2]*g.inv()+g.inv()*m[:2, :2].T)

r = Matrix([cos(u), sin(u), -v])
inner = diag(1, 0)
frame = forms('inward cylinder', r, 1, eye(2), inner)
check('normal convention', frame[:, 2]+Matrix([cos(u), sin(u), 0]))
for j, m in enumerate(connection(eye(2), inner)):
    check('cylinder equations', frame.diff(uv[j])-frame*m)

# Nonlinear shear: g(0) = I does not force Gamma(0) = 0.
J = Matrix([u, v+u**2/2]).jacobian(uv)
g, b = J.T*J, J.T*inner*J
new = forms('shear', r.subs(v, v+u**2/2), 1, g, b)
check('inverse metric pullback', J*g.inv()*J.T-eye(2))
check('trace of shape operator', (g.inv()*b).trace()-1)
for j, m in enumerate(connection(g, b)):
    check('non-tensorial term', m[:2, :2]-J.inv()*J.diff(uv[j]))
    check('frame after shear', new.diff(uv[j])-new*m)
    check('Gram derivative', diag(g, 1).diff(uv[j])-m.T*diag(g, 1)-diag(g, 1)*m)

# §5.2: changing the order of the frame quotient or reflecting the parametrization.
Q = Matrix([[0, -1, 0], [1, 0, 0], [0, 0, 1]])
s = Matrix([3-sin(u), cos(u), -v])
moved = forms('second cylinder', s, 1, eye(2), inner)
check('left frame quotient', moved*frame.T-Q)
check('translation', s-Q*r-Matrix([3, 0, 0]))
flip = diag(1, 1, -1)
reflected = forms('reflection', flip*r, 1, eye(2), -inner)
check('cross-product sign', reflected[:, 2]+flip*frame[:, 2])
forms('swapped axes', Matrix([cos(v), sin(v), u]), 1, eye(2), diag(0, 1))
catenoid = a*Matrix([cosh(v)*cos(u), cosh(v)*sin(u), v])
helicoid = a*Matrix([sinh(v)*sin(u), -sinh(v)*cos(u), u])
area = a**2*cosh(v)**2
forms('catenoid', catenoid, area, area*eye(2), diag(-a, a))
forms('helicoid', helicoid, area, area*eye(2), Matrix([[0, a], [a, 0]]))

# P = symmetric error, K = inverse of the block Gram matrix. Use independent
# variables for all six errors and all three coefficients of the inverse metric.
x, y, z, l, m, n = symbols('x y z l m n')
P = Matrix([[x, y, l], [y, z, m], [l, m, n]])
e, d, w = symbols('e d w')
K = Matrix([[e, d, 0], [d, w, 0], [0, 0, 1]])
T = Matrix(3, 3, symbols('t:9'))
X = K*P
component = sum(K[i, j]*K[q, s]*P[i, q]*P[j, s]
                for i in pair for j in pair for q in pair for s in pair)
component += 2*sum(K[i, j]*P[i, 2]*P[j, 2] for i in pair for j in pair)+n*n
check('invariant coefficients', component-(X*X).trace())
dP = T.T*P+P*T
dK = -T*K-K*T.T
dX = dK*P+K*dP
check('commutator', dX-X*T+T*X)
check('conservation', (dX*X+X*dX).trace())

# §5.3: solve the two one-dimensional initial-value problems independently.
U, V = connection(eye(2), eye(2))
R = Matrix([[cos(h), 0, -sin(h)], [0, 1, 0], [sin(h), 0, cos(h)]])
S = Matrix([[1, 0, 0], [0, cos(k), -sin(k)], [0, sin(k), cos(k)]])
for rotation, angle, generator in [(R, h, U), (S, k, V)]:
    check('edge initial value', rotation.subs(angle, 0)-eye(3))
    check('edge ODE', rotation.diff(angle)-rotation*generator)
first = (R*S)[:, 0]
other = (S*R)[:, 0]
check('u then v', first-Matrix([cos(h), 0, sin(h)]))
check('v then u', other-Matrix([cos(h), -sin(h)*sin(k), sin(h)*cos(k)]))
check('diagram', other[1].subs({h: pi/3, k: pi/3})+Rational(3, 4))
check('area coefficient', (first-other).diff(h, k).subs({h: 0, k: 0})-eye(3)[:, 1])
residual('two unit matrices', eye(2), eye(2), -1, [0, 0])
residual('oblique cylinder', g, b, 0, [0, 0])
# On the same flat, skew chart, try inconsistent prescribed b. Here the
# connection has Gamma^2_11 = 1, and the covariant Codazzi defect is (1, 0).
residual('lowered normal column', g, eye(2), -1, [1, 0])
residual('nonconstant axial data', eye(2), diag(v+1, 0), 0, [1, 0])
residual('conformal exercise', u**2*eye(2), diag(1/sqrt(C*u*u-1),
         sqrt(C*u*u-1)), 0, [0, 0])
residual('CMC family', cosh(u)**2*eye(2),
         Matrix([[cos(t), sin(t)], [sin(t), -cos(t)]]), 0, [0, 0])

# A non-planar minimal surface with an umbilic at (0,0).
z = u+I*v
patch = Matrix([re(z-z**5/5), re(I*(z+z**5/5)), re(2*z**3/3)])
jac = patch.jacobian(uv)
density = (1+(u*u+v*v)**2)**2
check('conformal patch', jac.T*jac-density*eye(2))
check('minimality', patch.diff(u, 2)+patch.diff(v, 2))
for coord in uv:
    check('umbilic', jac.diff(coord).subs(origin))
normal = jac[:, 0].cross(jac[:, 1])/density
check('nearby non-umbilic', normal.dot(patch.diff(u, 2)).subs(v, 0)+4*u)

# Cone and closed-book transfer problem.
c = sqrt(2)/2
cone = rho*Matrix([c*cos(t/c), c*sin(t/c), c])
forms('cone', cone, rho, diag(1, rho**2), diag(0, rho), (rho, t))
q = Matrix([(2*u-v)/sqrt(5), (u+2*v)/sqrt(5)])
J = q.jacobian(uv)
check('rotated parameters', J.det()-1)
check('rotated second form', J.T*diag(5*(1-sqrt(5)*k*q[0]), 0)*J
      -(1-2*k*u+k*v)*Matrix([[4, -2], [-2, 1]]))

# §5.4: keep the Gauss and Codazzi failures separate.
residual('exercise 2a', eye(2), diag(1, -1), 1, [0, 0])
residual('exercise 2b', diag(1, cos(u)**2), diag(cos(u)**2, 1), 0,
         [0, -sin(u)*(1+cos(u)**4)/cos(u)])
for sign in (1, -1):
    # Work on the branch sign*u > 0. Both radius and angle reverse when u < 0.
    parabola = Matrix([sign*u*cos(sign*v), sign*u*sin(sign*v), u*u/2])
    forms('paraboloid', parabola, sign*u*sqrt(1+u*u),
          diag(1+u*u, u*u), diag(1, u*u)/sqrt(1+u*u))
    sphere = Matrix([2*u, sign*2*v, u*u+v*v-1])/(a*(1+u*u+v*v))
    conformal = 4/(a*a*(1+u*u+v*v)**2)
    forms('signed sphere', sphere, conformal, conformal*eye(2),
          sign*a*conformal*eye(2))
    check('Liouville equation', sum(diff(log(conformal), i, 2) for i in uv)
          +2*a*a*conformal)

wrong = Matrix([cos(u), 2*sin(u), -v])
candidate = wrong.diff(u, 2)
check('failed normalization', candidate.dot(candidate)-1-3*sin(u)**2)
check('failed orthogonality', candidate.dot(wrong.diff(u))+3*sin(u)*cos(u))
tangent = Matrix([cos(t), sin(t), 0])
inward = tangent.cross(Matrix([0, 0, -1]))
check('generalized cylinder normal', inward-Matrix([-sin(t), cos(t), 0]))
check('signed curvature', (k*tangent.diff(t)).dot(inward)-k)
strip = Matrix([rho*cos(a*t), rho*sin(a*t), 0])
forms('annulus', strip, a*rho, diag(1, a*a*rho*rho), zeros(2), (rho, t))
check('one circuit', strip.subs(t, 2*pi)-strip.subs(t, 0)
      -rho*Matrix([cos(2*pi*a)-1, sin(2*pi*a), 0]))
print(f'G08: {count} scalar identities verified.')

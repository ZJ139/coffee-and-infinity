#!/usr/bin/env python3
"""Exact checks for §§3.3–3.4. Run with Python 3 and SymPy.

Only independent entries of a symmetric form are counted. Calculations
apply on the regular chart in question. Existence of local coordinates,
angle conventions and admissible endpoints require separate arguments.
"""
from sympy import (Function, Matrix, Rational, atan, cos, diag, exp, eye, integrate,
                   log, simplify, sin, sqrt, symbols, trigsimp)

count = 0


def check(label, expr):
    global count
    for residual in (list(expr) if getattr(expr, 'is_Matrix', False) else [expr]):
        value = simplify(trigsimp(residual))
        if value != 0:
            raise AssertionError(f'{label}: {value}')
        count += 1


def form(label, M, e, f, g):
    check(label, Matrix([M[0, 0]-e, M[0, 1]-f, M[1, 1]-g]))


def gram(r, x, y):
    basis = r.jacobian([x, y])
    return (basis.T*basis).applyfunc(trigsimp)


def radial(angle):
    return Matrix([cos(angle), sin(angle), 0])


u, v, x, y, t, p, q, b = symbols('u v x y t p q b', real=True)
a, k, E, G = symbols('a k E G', positive=True)
F = symbols('F', real=True)
ez = Matrix([0, 0, 1])
e1, e2 = eye(2)[:, 0], eye(2)[:, 1]
U, V = [Matrix(symbols(f'{name}1:4')) for name in ('U', 'V')]
X, Y = Matrix([u, v]), Matrix([x, y])
M = Matrix([[E, F], [F, G]])
delta = E*G-F**2

# §3.3. The textbook's J has the derivatives of the old coordinates
# in rows indexed by the new coordinates. Tangent components are columns.
basis = Matrix.hstack(U, V)
normal = U.cross(V)
check('Gram determinant', (basis.T*basis).det()-normal.dot(normal))
J = Matrix(2, 2, symbols('j1:5'))
changed = basis*J.T
check('oriented area', changed[:, 0].cross(changed[:, 1])-J.det()*normal)
N = J*M*J.T
check('area density squared', N.det()-J.det()**2*delta)
check('inner product', X.dot(N*Y)-(J.T*X).dot(M*J.T*Y))
check('polarization', (X+Y).dot(M*(X+Y))-X.dot(M*X)-Y.dot(M*Y)-2*X.dot(M*Y))

# On the unrolled cylinder use a shear with arbitrary signed slope b.
cylinder = radial(u+b*v)+v*ez
skew = gram(cylinder, u, v)
form('cylinder', skew, 1, b, 1+b**2)
check('unrolled area', skew.det()-1)
check('unrolled speed', X.dot(skew*X)-(u+b*v)**2-v**2)
orthogonal = cylinder.subs({u: x-b*y, v: y})
form('undo the shear', gram(orthogonal, x, y), 1, 0, 1)
helical = cylinder.subs({u: x, v: y-b*x/(1+b**2)})
form('retain the helices', gram(helical, x, y), 1/(1+b**2), 0, 1+b**2)

# Examples. Both bisectors are tested against the unit tangent directions.
f, g = [Function(name)(v) for name in ('f', 'g')]
revolution = f*radial(u)+g*ez
form('revolution', gram(revolution, u, v), f**2, 0, f.diff(v)**2+g.diff(v)**2)
plus, minus = [e1/sqrt(E)+sign*e2/sqrt(G) for sign in (1, -1)]
check('bisectors are perpendicular', plus.dot(M*minus))
check('eliminate the common angle', G*(M*X)[0]**2-E*(M*X)[1]**2-delta*(E*u**2-G*v**2))

# Exercise 1. Compute the three forms from derivatives in Cartesian axes.
form('variable pitch', gram(u*radial(v)+f*ez, u, v), 1, 0, u**2+f.diff(v)**2)
h = Function('h')(u)
form('helical graph', gram(u*radial(v)+(h+b*v)*ez, u, v),
     1+h.diff(u)**2, b*h.diff(u), u**2+b**2)
c, s = cos(v), sin(v)
L = p*c**2+q*s**2
patch = Matrix([p*u*c, q*u*s, u**2*L])
form('quadratic graph', gram(patch, u, v),
     p**2*c**2+q**2*s**2+4*u**2*L**2,
     u*c*s*(q-p)*(q+p+4*u**2*L),
     u**2*(p**2*s**2+q**2*c**2)+4*u**4*(q-p)**2*s**2*c**2)
check('quadratic graph regularity', patch.diff(u).cross(patch.diff(v))
      -p*q*u*Matrix([-2*u*c, -2*u*s, 1]))

# Exercises 2–4. b in the stereographic formula is nonzero. At the
# vertex the polar chart degenerates, so differentiate the space curve.
d = u**2+v**2+b**2
stereo = Matrix([2*b*u, 2*b*v, d-2*b**2])/d
check('unit sphere', stereo.dot(stereo)-1)
form('stereographic scale', gram(stereo, u, v), 4*b**2/d**2, 0, 4*b**2/d**2)
form('polar chart', gram(u*radial(v), u, v), 1, 0, u**2)
velocity = (f*radial(v)).diff(v)
check('polar speed', velocity.dot(velocity)-f.diff(v)**2-f**2)
check('radial component', velocity.dot(radial(v))-f.diff(v))
spiral = t*radial(b*t**2)+t**2*ez/2
velocity = spiral.diff(t)
check('vertex velocity', velocity.subs(t, 0)-radial(0))
check('spiral speed', velocity.dot(velocity)-1-t**2-4*b**2*t**4)

# Exercise 5. Factor in homogeneous coordinates, including vertical directions.
product = (v*e1-u*e2)*(y*e1-x*e2).T
P, Q, R = product[0, 0], (product[0, 1]+product[1, 0])/2, product[1, 1]
check('two null directions', E*R-2*F*Q+G*P-X.dot(M*Y))
check('distinct directions', 4*(Q**2-P*R)-Matrix.hstack(X, Y).det()**2)

# Exercises 6–7. Latitude is restricted to the open interval between poles.
sphere = a*(cos(u)*radial(v)+sin(u)*ez)
S = gram(sphere, u, v)
form('latitude and longitude', S, a**2, 0, a**2*cos(u)**2)
longitude = b*log((1+sin(u))/cos(u))
check('constant slope against a meridian', cos(u)*longitude.diff(u)-b)
diagonal = sphere.subs(v, u).diff(u)
check('diagonal speed', diagonal.dot(diagonal)-a**2*(1+cos(u)**2))
check('meridian projection', diagonal.dot(sphere.diff(u).subs(v, u))/a-a)
check('parallel projection', diagonal.dot(sphere.diff(v).subs(v, u))/(a*cos(u))-a*cos(u))

# Exercise 8. a represents the absolute value of the parameter after
# interchanging the two edges if necessary. At each corner use outgoing rays.
metric = diag(1, u**2+a**2)
origin = metric.subs(u, 0)
check('line intersection', (e1-e2).dot(origin*(e1+e2))/(1+a**2)-(1-a**2)/(1+a**2))
edge = Matrix([a*v**2/2, v])
speed = a*(1+v**2/2)
check('parabolic speed', edge.diff(v).dot(metric.subs(u, edge[0])*edge.diff(v))-speed**2)
check('parabolic length', integrate(speed, (v, 0, 1))-7*a/6)
check('base length', integrate(sqrt(metric[0, 0]), (u, -a/2, a/2))-a)
check('cusp', edge.diff(v).subs(v, 0)-e2)
side, base = -edge.diff(v).subs(v, 1), -e1
check('base angle', side.dot(metric.subs(u, a/2)*base)/speed.subs(v, 1)-Rational(2, 3))
# Reverse the integration order, scale u=a*t, and use the even symmetry.
area = 2*a**2*integrate((1-t)*sqrt(1+t**2), (t, 0, 1))
check('triangular area', area-a**2*(log(1+sqrt(2))+(2-sqrt(2))/3))

# §3.4. Invert the coordinate differentials with both integrating factors.
a1, a2, b1, b2, rho, sigma = symbols('a1 a2 b1 b2 rho sigma', nonzero=True)
A = a1*b2-a2*b1
D = Matrix([[rho*b2, -rho*b1], [-sigma*a2, sigma*a1]])
check('coordinate Jacobian', D.det()-rho*sigma*A)
check('coordinate tangent directions',
      D.inv()-Matrix.hstack(Matrix([a1, a2])/(rho*A), Matrix([b1, b2])/(sigma*A)))
frame = Matrix.hstack(e1/sqrt(E), (E*e2-F*e1)/sqrt(E*delta))
form('Gram-Schmidt', frame.T*M*frame, 1, 0, 1)
labels = Matrix([u/v, v]).jacobian([u, v])
check('ray and horizontal labels', labels*Matrix.hstack(e1, X)-diag(1/v, v))

# For dv - v|v| du, check both smooth branches of the first integral
# c=v/(1+u|v|). Its second v-derivative has unequal traces when u != 0.
for sign in (-1, 1):
    first = v/(1+sign*u*v)
    check('first integral', first.diff(u)+sign*v**2*first.diff(v))
    check('integrating factor', first.diff(v)-1/(1+sign*u*v)**2)
    check('one-sided second derivative', first.diff(v, 2).subs(v, 0)+2*sign*u)

# Exercise 1. The columns of the derivative of the tangent developable
# in the Frenet frame are T+t*kappa*N and T. Set x=s, y=s+t.
kappa = symbols('kappa', real=True)
tangent = Matrix([[1, 1], [t*kappa, 0]])
check('edge of regression', tangent.det()+t*kappa)
inverse = Matrix([x, y-x]).jacobian([x, y])
form('tangent developable', inverse.T*tangent.T*tangent*inverse, t**2*kappa**2, 0, 1)

# Exercise 2. Differentiate again after replacing u by x-y/2.
surface = u*radial(v)+(u+v)*ez
form('before completing the square', gram(surface, u, v), 2, 1, 1+u**2)
surface = surface.subs({u: x-y/2, v: y})
form('after completing the square', gram(surface, x, y), 2, 0, (x-y/2)**2+Rational(1, 2))

# Exercise 3. Differentiate the trajectories as actual space curves.
twist = v*radial(u)+k*radial(u).diff(u)+k*u*ez
W = gram(twist, u, v)
form('twisted surface', W, v**2+2*k**2, -k, 1)
check('twisted regularity', W.det()-v**2-k**2)
along_v = b+atan(v/(sqrt(2)*k))/sqrt(2)
along_u = b+k*u
check('perpendicular to u-curves',
      twist.subs(u, along_v).diff(v).dot(twist.diff(u).subs(u, along_v)))
check('perpendicular to v-curves',
      twist.subs(v, along_u).diff(u).dot(twist.diff(v).subs(v, along_u)))

# Further problem D. Pull back the proposed diagonal form to the original
# coordinates. This avoids solving a transcendental equation for height.
accelerated = radial(u+v**2)+v*ez
scale = exp(2*u+2*v**2)
change = Matrix([u, v*scale]).jacobian([u, v])
check('variable shear Jacobian', change.det()-scale*(1+4*v**2))
new_metric = diag(1, scale**(-2))/(1+4*v**2)
pullback = change.T*new_metric*change
form('retain the variable-pitch curves', gram(accelerated, u, v)-pullback, 0, 0, 0)

print(f'§§3.3–3.4: {count} scalar identities checked.')

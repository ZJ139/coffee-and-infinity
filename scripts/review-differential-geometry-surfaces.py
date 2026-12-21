#!/usr/bin/env python3
"""Exact checks for §§3.1–3.2. Run with Python 3 and SymPy.

Derivatives and cross products are taken in the displayed parameter order.
Rational identities hold on their stated domains. Atlas coverage, locality,
and the existence or nonexistence of orientations need separate proofs.
"""
from sympy import (Function, Matrix, cos, exp, eye, pi, simplify, sin, sqrt,
                   symbols, trigsimp)

count = 0


def check(label, expr):
    global count
    for residual in (list(expr) if getattr(expr, 'is_Matrix', False) else [expr]):
        value = simplify(trigsimp(residual))
        if value != 0:
            raise AssertionError(f'{label}: {value}')
        count += 1


def area(r):
    return r.diff(u).cross(r.diff(v))


def norm2(w):
    return w.dot(w)


def radial(angle):
    return Matrix([cos(angle), sin(angle), 0])


u, v, t, b = symbols('u v t b', real=True)
a, R, d = symbols('a R d', positive=True)
ex, ez = eye(3)[:, 0], eye(3)[:, 2]
P, Q = [Matrix(symbols(f'{s}1:4')) for s in ('p', 'q')]
J = Matrix(2, 2, symbols('j1:5'))
basis = Matrix.hstack(P, Q)
new = basis*J
check('signed area under parameter change', new[:, 0].cross(new[:, 1])-J.det()*P.cross(Q))
height = Function('height')(u, v)
graph = Matrix([u, v, height])
check('graph normal', area(graph)-Matrix([-height.diff(u), -height.diff(v), 1]))

# §3.1, examples 1–4. Vanishing at the poles belongs to the extended
# spherical formula. The upper graph has a nonzero normal at the pole.
cylinder = a*radial(u)+b*v*ez
check('cylinder', area(cylinder)-a*b*radial(u))
sphere = a*(cos(v)*radial(u)+sin(v)*ez)
check('latitude chart', area(sphere)-a*cos(v)*sphere)
cap = Matrix([u, v, sqrt(a**2-u**2-v**2)])
check('pole graph', cap[2]*area(cap)-cap)
check('north pole', area(cap).subs({u: 0, v: 0})-ez)
f, g = [Function(name)(v) for name in ('f', 'g')]
revolution = f*radial(u)+g*ez
check('surface of revolution', area(revolution)-f*(g.diff(v)*radial(u)-f.diff(v)*ez))
helicoid = u*radial(v)+b*v*ez
check('helicoid', norm2(area(helicoid))-u**2-b**2)

# Example 5. The two coefficients can both be nonzero and cancel.
fan = (1+v)*radial(u)
check('ruled cancellation', area(fan)+(1+v)*ez)
# For a nonunit director L, let m=|L|, h=A'.L. Orthogonality is
# h + lambda' m^2 + lambda m m' = 0, including the derivative of m.
m, lam, h = [Function(name)(u) for name in ('m', 'lambda', 'h')]
check('director normalization', h+lam.diff(u)*m**2+lam*m*m.diff(u)
      -m*(h/m+(lam*m).diff(u)))

# Exercise 1. The ellipsoid uses scaled sphere graphs, exemplified by
# the cap above. The two sheets of the second hyperboloid include their poles.
r2 = u**2+v**2
single = sqrt(1+v**2)*radial(u)+v*ez
check('one-sheet chart', norm2(area(single))-1-2*v**2)
for sign in (-1, 1):
    double = Matrix([u, v, sign*sqrt(1+r2)])
    check('two-sheet chart', area(double)[2]-1)
    paraboloid = Matrix([a*u, d*v, (u**2+sign*v**2)/2])
    check('paraboloid', area(paraboloid)[2]-a*d)

# Exercise 2. The sign labels the omitted pole. On the overlap the raw
# transition reverses orientation, and swapping coordinates repairs it.
charts = {}
for sign in (-1, 1):
    r = Matrix([2*u, 2*v, sign*(r2-1)])/(1+r2)
    charts[sign] = r
    check('sphere equation', norm2(r)-1)
    check('stereographic orientation', area(r)+4*sign*r/(1+r2)**2)
    check('inverse chart', Matrix([r[0], r[1]])/(1-sign*r[2])-Matrix([u, v]))
transition = Matrix([u, v])/r2
check('overlap', charts[-1].subs({u: transition[0], v: transition[1]},
                                 simultaneous=True)-charts[1])
check('inversion', transition.jacobian([u, v]).det()+1/r2**2)
check('swap after inversion', transition[::-1, :].jacobian([u, v]).det()-1/r2**2)

# Exercises 3–4. Polar graph and principal normals of a circular helix.
polar = u*radial(v)+sqrt(a**2-u**2)*ez
check('polar graph', polar[2]*area(polar)-u*polar)
helix = a*radial(v)+b*v*ez
check('helix acceleration', helix.diff(v, 2)+a*radial(v))
check('principal normal ruling', helix-u*radial(v)-helicoid.subs(u, a-u))

# Exercise 5. Scale x,y,z by the semiaxes before computing on
# the unit one-sheet hyperboloid. The two linear families have opposite twists.
for sign in (-1, 1):
    ruled = radial(u)+sign*v*radial(u).diff(u)+v*ez
    check('hyperboloid', ruled[0]**2+ruled[1]**2-ruled[2]**2-1)
    check('hyperboloid regularity', norm2(area(ruled))-(1+2*v**2))
saddle = Matrix([a*(u+v), d*(u-v), u*v])/2
check('saddle', (saddle[0]/a)**2-(saddle[1]/d)**2-2*saddle[2])
check('saddle minor', area(saddle)[2]+a*d/2)

# Exercise 6. Keeping the full vector condition also covers parallel
# segments, coplanar endpoints, and a ruling that collapses to a point.
D = Matrix(symbols('d1:4'))
patch = u*P+v*Q+u*v*D
check('bilinear patch', area(patch)-P.cross(Q)-u*P.cross(D)-v*D.cross(Q))
check('affinely independent endpoints', area(patch).dot(D)-P.cross(Q).dot(D))
alpha, beta = symbols('alpha beta')
coplanar = u*P+v*Q+u*v*(alpha*P+beta*Q)
check('coplanar determinant', area(coplanar)-(1+alpha*v+beta*u)*P.cross(Q))

# Exercise 7. Keep the axial factor u rather than dividing by it.
def cyl(r):
    return (r[0]-a)**2+r[1]**2-a**2


check('two branches', cyl(helicoid)-u*(u-2*a*cos(v)))
spiral = a*(ex+radial(t))+b*t*ez/2
check('doubled angle', helicoid.subs(u, 2*a*cos(v))-spiral.subs(t, 2*v))
velocity = spiral.diff(t)
cross = velocity.cross(velocity.diff(t))
check('curvature', norm2(cross)-norm2(velocity)**3*(4*a/(4*a**2+b**2))**2)
check('torsion', cross.dot(velocity.diff(t, 2))-norm2(cross)*2*b/(4*a**2+b**2))

# Exercises 8–9. On a torus R > d. For the strip use the rotating
# orthonormal frame (radial, angular, vertical); its derivative is essential.
torus = (R+d*cos(v))*radial(u)+d*sin(v)*ez
check('torus orientation', area(torus)-d*(R+d*cos(v))*(cos(v)*radial(u)+sin(v)*ez))
strip = Matrix([3+v*sin(u/2), 0, v*cos(u/2)])
angular = Matrix([[0, -1, 0], [1, 0, 0], [0, 0, 0]])
strip_area = (strip.diff(u)+angular*strip).cross(strip.diff(v))
check('strip regularity', norm2(strip_area)-strip[0]**2-v**2/4)
check('strip seam', strip.subs({u: u+2*pi, v: -v})-strip)
check('normal reversal', strip_area.subs({u: u+2*pi, v: -v})+strip_area)

# §3.2. Distinguish all tangent directions of the polar graph from
# the three linearly independent generator velocities of the double cone.
cone = v*(radial(u)+ez)
check('cone tangent plane through apex', area(cone).dot(cone))
rays = [cone.diff(v).subs(u, angle) for angle in (0, pi/2, pi)]
check('independent generators', Matrix.hstack(*rays).det()-2)
skew = Matrix([u+v, v, 2*u])
check('oblique basis', area(skew)-Matrix([-2, 2, 1]))
check('oblique components', skew.diff(u)-skew.diff(v)-Matrix([0, -1, 2]))

# Exercises 1–3. The top parallel of a ring torus has vertical normals
# disjoint from the axis. Coplanarity alone does not imply intersection.
check('sphere radial normal', area(sphere).cross(sphere))
check('rotational velocity tangent', area(revolution).dot(ez.cross(revolution)))
check('vertical torus normal', area(torus).subs(v, pi/2)-R*d*ez)
check('distance to axis', norm2(torus.subs(v, pi/2).cross(ez))-R**2)

# Exercise 4. Check the divided difference, retaining its sign, and
# the derivative on each open interval between the three poles.
x, y, z, A, B, C, l, k = symbols('x y z A B C lambda mu', real=True)
q = Matrix([x, y, z])


def normal(parameter):
    return Matrix([coord/(constant-parameter) for coord, constant in zip(q, [A, B, C])])


def level(parameter):
    return q.dot(normal(parameter))-1


check('quadric derivative', level(l).diff(l)-norm2(normal(l)))
check('quadric orthogonality', level(l)-level(k)-(l-k)*normal(l).dot(normal(k)))

# Exercise 5. In the parameter basis the two coefficients are unequal.
# In the unit tangent directions the two positive lengths coincide.
path = {u: sqrt(2)*t, v: exp(t)}
tangent = cone.subs(path).diff(t)
U, V = cone.diff(u).subs(path), cone.diff(v).subs(path)
check('cone curve', tangent-sqrt(2)*U-exp(t)*V)
check('bisector', tangent.dot(U)/exp(t)-tangent.dot(V)/sqrt(2))

# Exercise 6. A vertical tangent plane need not be a singularity.
twisted = u*radial(v)+f*ez
n = area(twisted)
check('generalized helicoid', n-(u*ez-f.diff(v)*radial(v).diff(v)))
check('regularity on axis', norm2(n).subs(u, 0)-f.diff(v)**2)
check('horizontal projection', n[2]-u)

# Further problems. The direction of the sphere/helicoid intersection
# is retained up to the chosen order of the two normals.
product = x*y*z
gradient = Matrix([product.diff(coord) for coord in q])
intercepts = [q.dot(gradient)/partial for partial in gradient]
check('intercepts', intercepts[0]*intercepts[1]*intercepts[2]-27*product)
point = {u: 1, v: 0, b: 1}
nh = area(helicoid).subs(point)
ns = helicoid.subs(point)
check('orthogonal normals', nh.dot(ns))
check('intersection tangent', nh.cross(ns)-Matrix([0, 1, 1]))
check('strip central normal', strip_area.subs(v, 0)/3-Matrix([cos(u/2), 0, -sin(u/2)]))
for sign in (-1, 1):
    sheet = Matrix([u, v, sign*r2])
    check('common tangent plane', area(sheet).subs({u: 0, v: 0})-ez)

print(f'§§3.1–3.2: {count} scalar identities checked.')

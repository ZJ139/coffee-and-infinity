#!/usr/bin/env python3
"""Independent SymPy checks for §§4.5–4.6, on the regular charts in the text."""
from sympy import (Matrix, atan, cancel, cos, cosh, diag, diff, exp, eye,
                   hessian, log, simplify, sin, sqrt, symbols, tanh,
                   together, trigsimp)

count = 0


def check(label, value):
    global count
    for expr in list(value) if isinstance(value, Matrix) else [value]:
        residual = cancel(together(expr))
        if residual != 0 and simplify(trigsimp(residual)) != 0:
            raise AssertionError((label, residual))
        count += 1


u, v, k, ell, w, t = symbols("u v k ell w t", real=True)
a, b, R, r = symbols("a b R r", positive=True)
p, q, m, n, c = symbols("p q m n c", real=True)
E, F, G, L, M, N = symbols("E F G L M N", real=True)
origin = {u: 0, v: 0}


def forms(X):
    """Compute I, II times the area density, and the squared area density."""
    J = X.jacobian((u, v))
    normal = J[:, 0].cross(J[:, 1])
    A = J.T*J
    B = Matrix(2, 2, lambda i, j: normal.dot(X.diff((u, v)[i], (u, v)[j])))
    check('normal derivative', B+J.T*normal.jacobian((u, v)))
    check('Gram', A.det()-normal.dot(normal))
    if X.has(sin(v), cos(v)):
        A = A.applyfunc(trigsimp)
        B = B.applyfunc(trigsimp)
    return A, B, A.det()


def graph(f):
    return forms(Matrix([u, v, f]))


# §4.5. Explicit regular charts and signed normal curvatures.
for sign in (1, -1):
    f = u**2+sign*v**4
    A, B, D = graph(f)
    check('same tangent and Hessian', A.subs(origin)-eye(2))
    check('same principal curvatures', B.subs(origin)-diag(2, 0))
    check('opposite Hessian signs', B.det()-sign*24*v**2)
    check('cut by tangent plane', f.subs(u, v**2)-(1+sign)*v**4)

check('monkey saddle', hessian(u**3-3*u*v**2, (u, v)).det()+36*(u*u+v*v))
check('flat axes', hessian(u**4*v**4, (u, v)).det()+112*u**6*v**6)
radial = Matrix([cos(v), sin(v), 0])
axis = Matrix([0, 0, 1])
d = R+r*cos(u)
A, B, D = forms(d*radial+r*sin(u)*axis)
check('torus metric', A-diag(r*r, d*d))
check('inward orientation', B-r*d*diag(r, d*cos(u)))
check('torus Gauss curvature', B.det()-cos(u)*D**2/(r*d))

A, B, D = forms(Matrix([u**3, v**3, u+v]))
check('regular away from origin', D-9*(u**4+v**4+9*u**4*v**4))
check('flat loci', B-diag(-18*u*v**2, -18*v*u**2))
check('Gauss numerator', B.det()-324*u**3*v**3)
J = Matrix([[1-r*k, 0], [r*w, r]])
WJ = Matrix([[k, 0], [-w, -1]])
check('tube, cancellation of torsion', WJ*J.inv()-diag(k/(1-r*k), -1/r))

T = E*N+G*L-2*F*M
check('angle discriminant', T**2-4*(E*G-F**2)*(L*N-M**2)
      -(E*N-G*L)**2-4*(E*M-F*L)*(G*M-F*N))
x, y = Matrix([sqrt(b), sqrt(a)]), Matrix([-sqrt(b), sqrt(a)])
for h in (x, y):
    check('asymptotic', h.dot(diag(a, -b)*h))
check('signed cosine', x.dot(y)/(a+b)-(a-b)/(a+b))
check('squared cotangent', a*b*x.dot(y)**2/(4*a*b)-(a-b)**2/4)
for f, model in [(exp(u*u+v*v)-1, 2*eye(2)), (log(cos(u))-log(cos(v)), diag(-1, 1)),
                 ((u+3*v)**2, Matrix([[2, 6], [6, 18]]))]:
    check('quadratic model', hessian(f, (u, v)).subs(origin)-model)
s = u**2+v**2
f = exp(-s/2)
A, B, D = graph(f)
check('bell, sign circle', B.det()-(1-s)*exp(-s))
check('bell, area', D-1-s*exp(-s))

# §4.6. Compare a first integral with the original equation, before squaring.
def total(expr):
    return diff(expr, u)+q*diff(expr, p)


check('constant K', total(1/(1+p*p)+k*u*u)+2*(p*q-k*u*(1+p*p)**2)/(1+p*p)**2)
check('H zero', total(u*p/sqrt(1+p*p))*sqrt(1+p*p)**3-u*q-p*(1+p*p))
for slope, curvature in [(u/sqrt(a*a-u*u), 1/a**2), (-sqrt(a*a-u*u)/u, -1/a**2)]:
    check('sphere and pseudosphere', slope*diff(slope, u)-curvature*u*(1+slope**2)**2)
check('tractrix tangent length', (a/cosh(t))**2+(a*tanh(t))**2-a*a)
rho = a*cosh(u/a)
check('catenoid minimality', rho*diff(rho,u,2)-1-diff(rho,u)**2)
check('catenoid Gauss curvature', -diff(rho,u,2)/(rho*(1+diff(rho,u)**2)**2)+1/(a**2*cosh(u/a)**4))

A, B, D = graph(c*atan(v/u))
check('angular graph', (A.adjugate()*B).trace())
check('angular graph curvature', B.det()+D**2*c*c/(s+c*c)**2)
A, B, D = forms(u*radial+c*v*axis)
check('helicoid', (A.adjugate()*B).trace())
check('helicoid curvature', B.det()+c*c)
check('helicoid metric', D-u*u-c*c)
A, B, D = graph(log(cos(a*v)/cos(a*u))/a)
check('Scherk', (A.adjugate()*B).trace())

X = Matrix([3*u*(1+v*v)-u**3, 3*v*(1+u*u)-v**3, 3*(u*u-v*v)])
A, B, D = forms(X)
check('Enneper metric', A-9*(1+s)**2*eye(2))
check('Enneper curvature lines', B-54*(1+s)**2*diag(1, -1))
check('Enneper fixed u plane', X[0]+u*X[2]-3*u-2*u**3)
check('Enneper fixed v plane', X[1]-v*X[2]-3*v-2*v**3)
check('conformal Gauss map', (k-ell)*(k+ell)-k*k+ell*ell)
check('minimal graph PDE', ((eye(2)+Matrix([p,m])*Matrix([[p,m]])).adjugate()
      *Matrix([[q,n],[n,w]])).trace()-((1+m*m)*q-2*p*m*n+(1+p*p)*w))
check('meridian orthogonality', Matrix([p,1]).dot(Matrix([p,-p*p])))
check('translation parameter', total(-1/p)-q/p**2)
check('opposite K on corresponding patches',
      p*q/(R*(1+p*p)**2)+(-1/p)*(q/p**2)/(R*(1+1/p**2)**2))
print(f'G07: {count} scalar identities verified.')

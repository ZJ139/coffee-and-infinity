#!/usr/bin/env python3
"""Symbolic cross-checks for §§4.3–4.4. Run with Python 3 and SymPy.

All inverses are on the regular sets specified in the notes. The identities
do not by themselves establish existence of charts or exhaustiveness of loci.
"""
from sympy import (Matrix, cos, diag, diff, eye, integrate, pi, simplify, sin,
                   symbols, trigsimp, cancel, together)

count = 0


def check(label, expression):
    global count
    for term in list(expression) if isinstance(expression, Matrix) else [expression]:
        reduced = cancel(together(term))
        if reduced != 0 and simplify(trigsimp(reduced)) != 0:
            raise AssertionError((label, reduced))
        count += 1


u, v, t, phi, mu = symbols('u v t phi mu', real=True)
a, b, c, R, d = symbols('a b c R d', positive=True)
E, F, G, L, M, N = symbols('E F G L M N', real=True)
k, h, p, q = symbols('k h p q', real=True)
A, B = Matrix([[E, F], [F, G]]), Matrix([[L, M], [M, N]])
S = A.inv()*B
D, T, U = E*G-F**2, G*L-2*F*M+E*N, L*N-M**2

# §4.3. Normals, self-adjointness and the generalized Rayleigh quotient.
check('metric adjoint', S.T*A-B)
check('textbook row convention', S.T-B*A.inv())
w = Matrix([p, q])
check('normal curvature', (S*w).dot(A*w)-w.dot(B*w))
J = Matrix([[1, 1], [0, 1]])
Ac, Bc = J.T*J, J.T*diag(-1/R, 0)*J
Sc = Ac.inv()*Bc
check('cylinder diagonalization', Sc*J.inv()-J.inv()*diag(-1/R, 0))
check('orthogonal axes', (J.inv()).T*Ac*J.inv()-eye(2))
check('cylinder pencil', (Bc-mu*Ac).det()-mu*(mu+1/R))
check('incorrect Euclidean pencil', (Bc-mu*eye(2)).det()-mu*(mu+2/R))
check('cylinder normal reversal', (-Sc).trace()-1/R)
check('cylinder normal curvature', w.dot(Bc*w)+(p+q)**2/R)
check('cylinder length', w.dot(Ac*w)-(p+q)**2-q**2)
eu = k*cos(t)**2+h*sin(t)**2
check('perpendicular pair', eu+eu.subs(t, t+pi/2)-k-h)
check('fixed separation', eu+eu.subs(t, t+phi)-k-h-(k-h)*cos(phi)*cos(2*t+phi))
check('directional mean', integrate(eu, (t, 0, 2*pi))-pi*(k+h))
# The frame is (unit tangent, n cross tangent, surface normal).
e1, e2, n = (eye(3)[:, i] for i in range(3))
dn = -k*e1+h*e2
check('developable normal sweep', Matrix.hstack(e1, n, dn).det()+h)
check('singular offset', (e1+t*dn).cross(n).dot((e1+t*dn).cross(n))
      -(1-t*k)**2-t**2*h**2)

# §4.4. Check the polynomial and elimination before taking any ratios.
check('pencil', (B-mu*A).det()-(D*mu**2-T*mu+U))
check('real roots', T**2-4*D*U-(E*N-G*L-2*F*(E*M-F*L)/E)**2
      -4*D*(E*M-F*L)**2/E**2)
check('principal direction', Matrix.hstack(B*w, A*w).det()
      -((L*F-M*E)*p**2+(L*G-N*E)*p*q+(M*G-N*F)*q**2))
check('reparametrization', (J.T*A*J).inv()*(J.T*B*J)-J.inv()*S*J)
check('trace', S.trace()-T/D)
check('determinant', S.det()-U/D)
check('third form via normal derivative', S.T*A*S-B*A.inv()*B)
check('three forms', B*A.inv()*B-T/D*B+U/D*A)
check('Weingarten coefficients', S.T*D-Matrix([[G*L-F*M,E*M-F*L],
                                              [G*M-F*N,E*N-F*M]]))
check('opposite normal', (-S).det()-S.det())


def invariants(label, r, expected):
    """Use unnormalized r_u cross r_v. Compare norm², 2H norm³ and K norm⁴."""
    X = r.jacobian([u, v])
    P = X.T*X
    normal = X[:, 0].cross(X[:, 1])
    Q = -X.T*normal.jacobian([u, v])
    check(label+' normal', X.T*normal)
    check(label+' Hessian', Q-Matrix(2, 2, lambda i, j:
          normal.dot(r.diff((u, v)[i], (u, v)[j]))))
    check(label+' invariants', Matrix([P.det(), (P.adjugate()*Q).trace(), Q.det()])
          -Matrix(expected))


er = Matrix([cos(v), sin(v), 0])
invariants('helicoid', u*er+(u+v)*n, (1+2*u**2, 2+2*u**2, -1))
invariants('paraboloid', u*er+k*u**2*n,
           (u**2*(1+4*k**2*u**2), 4*k*u**3*(1+2*k**2*u**2), 4*k**2*u**4))
invariants('square root profile', u**2*er+k*u*n,
           (u**4*(4*u**2+k**2), k*u**4*(2*u**2+k**2), -2*k**2*u**6))
invariants('hyperbolic paraboloid', Matrix([a*(u+v), b*(u-v), 2*u*v]),
           (4*(a*a*b*b+a*a*(u-v)**2+b*b*(u+v)**2),
            8*a*b*(a*a-b*b+4*u*v), -16*a*a*b*b))
# A graph with slopes p, q. Scherk's diagonal Hessian gives H = 0.
Ag = eye(2)+Matrix([p, q])*Matrix([[p, q]])
Bs = diag(-k*(1+p*p), k*(1+q*q))
check('Scherk mean', (Ag.adjugate()*Bs).trace())
check('Scherk Gauss', Bs.det()+k*k*(1+p*p)*(1+q*q))
# Meridian r(s)=(g(s), f(s)); g' = cos t, f' = sin t, t' = h.
meridian = cos(t)*e1+sin(t)*n
normal = -sin(t)*e1+cos(t)*n
acceleration = meridian.diff(t)*h
Qr = diag(acceleration.dot(normal), (-R*e1).dot(normal))
check('surface of revolution', Qr.det()/R**2 + acceleration.dot(e1)/R)
# The tractrix for 0<u<pi/2, k>0; signed curvatures for the normal
# obtained by crossing the meridian direction with the latitude direction.
rho, zp = k*sin(u), k*cos(u)**2/sin(u)
speed = k*cos(u)/sin(u)
check('tractrix speed', diff(rho,u)**2+zp**2-speed**2)
check('pseudosphere', (diff(rho,u)*diff(zp,u)-diff(rho,u,2)*zp)*zp
      +speed**4*rho/k**2)
# Tube: components in the frame (T, radial normal, angular tangent).
tau = symbols('tau', real=True)
m = 1-d*k*cos(t)
X = Matrix([[m, 0], [0, 0], [d*tau, d]])
Y = Matrix([[-k*cos(t), 0], [0, 0], [tau, 1]])
check('tube regularity', (X.T*X).det()-d*d*m*m)
check('tube directions', -Y*Matrix([1, -tau])-k*cos(t)/m*X*Matrix([1, -tau]))
check('tube latitude', -Y[:, 1]+X[:, 1]/d)
check('tube mean', k*cos(t)/m-1/d-(2*d*k*cos(t)-1)/(d*m))
# Signed parallel offset via the differential, including multiple eigenvalues.
delta = 1-d*(k+h)+d*d*k*h
kp, hp = k/(1-d*k), h/(1-d*h)
check('parallel Jacobian', (1-d*k)*(1-d*h)-delta)
check('parallel Gauss', kp*hp-k*h/delta)
check('parallel mean', kp+hp-(k+h-2*d*k*h)/delta)
# Umbilics. Only squared coordinates enter these equalities, so both
# sign choices in each nonzero coordinate are covered.
Y2 = b*b*(a*a-b*b)
check('elliptic paraboloid', diag(1/a**2, 1/b**2)-diag(1, 1+Y2/b**4)/a**2)
X2, Z2 = a*a*(a*a-b*b)/(a*a-c*c), c*c*(b*b-c*c)/(a*a-c*c)
check('ellipsoid level', X2/a**2+Z2/c**2-1)
# The tangent frame at (x,0,z) consists of e_y and (z/c²,0,-x/a²).
check('ellipsoid normal curvature', Z2/c**4*(1/a**2-1/b**2)
      +X2/a**4*(1/c**2-1/b**2))
# Transfer tasks: folding Gauss map and changing both cylinder directions.
Af = eye(2)+Matrix([u*u, v])*Matrix([[u*u, v]])
check('folded graph', diag(2*u, 1).det()/Af.det()**2-2*u/(1+u**4+v**2)**2)
for chart, along_axis, along_circle in [
        (Matrix([[1,2],[0,1]]), [-2,1], [1,0]),
        (Matrix([[2,-1],[1,1]]), [1,2], [1,-1])]:
    metric, second = chart.T*chart, chart.T*diag(-1/R,0)*chart
    check('axis', second*Matrix(along_axis))
    check('latitude', (second+metric/R)*Matrix(along_circle))
    check('pairing', Matrix(along_circle).dot(metric*Matrix(along_axis)))
    check('roots', (second-mu*metric).det()-chart.det()**2*mu*(mu+1/R))
bad = Matrix([[2,-1],[2,-1]])
check('collapsed parametrization', (bad.T*(diag(-1/R, 0)-mu*eye(2))*bad).det())
print(f'{count} scalar checks passed (G06).')

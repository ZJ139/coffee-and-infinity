#!/usr/bin/env python3
"""Exact sign and compatibility checks for §§7.5–7.6. Use S = −dn, de_i = ω_i^j e_j."""
from sympy import (
    Function, Matrix, atan, cos, diag, diff, eye, factor, integrate, pi,
    simplify, sin, sqrt, symbols,
)

u, v = symbols("u v", real=True)
R, k = symbols("R k", positive=True)
checked = 0


def check(label, *residuals):
    global checked
    for expr in residuals:
        for scalar in list(expr) if isinstance(expr, Matrix) else [expr]:
            residual = simplify(factor(scalar))
            if residual != 0:
                raise AssertionError(f"{label}: {residual}")
            checked += 1


# A 1-form stores its du, dv coefficients. A 2-form stores its du∧dv coefficient.
def d(row):
    return diff(row[1], u) - diff(row[0], v)


def wedge(x, y):
    return x[0]*y[1] - x[1]*y[0]


def connection(w):
    return (Matrix([[d(w.row(0)), d(w.row(1))]]) * w / w.det()).applyfunc(simplify)


def darboux():
    a, b, c, t, rate, alpha = symbols("a b c t rate alpha")
    x, y = cos(t), sin(t)
    p, q = a*x + b*y, b*x + c*y
    frame = Matrix([[0, alpha, p], [-alpha, 0, q], [-p, -q, 0]])
    rot = Matrix([[x, y, 0], [-y, x, 0], [0, 0, 1]])
    kg, kn, tg = alpha + rate, x*p + y*q, x*q - y*p
    check("Darboux frame", (rate*rot.diff(t) + rot*frame)*rot.T
          - Matrix([[0, kg, kn], [-kg, 0, tg], [-kn, -tg, 0]]))
    H = (a+c)/2
    delta = sqrt((a-c)**2/4 + b**2)
    check("normal curvature / geodesic torsion", diff(kn, t)-2*tg,
          (kn-H)**2+tg**2-delta**2, (H+delta)*(H-delta)-(a*c-b**2),
          kn.subs(b, 0)-a*x**2-c*y**2, tg.subs(b, 0)-(c-a)*sin(2*t)/2)
    # A helix reduces to the horizontal circle at h=0.
    h = symbols("h", real=True)
    n = Matrix([cos(u), sin(u), 0])
    speed = sqrt(R**2+h**2)
    T = (R*n+Matrix([0, 0, h*u])).diff(u)/speed
    P = n.cross(T)
    check("cylinder", T.diff(u).dot(P), T.diff(u).dot(n)/speed+R/speed**2,
          P.diff(u).dot(n)/speed-h/speed**2)


def curves():
    A, B = (Function(name)(u, v) for name in ("A", "B"))
    check("Liouville", connection(diag(A, B))-Matrix([[-A.diff(v)/B, B.diff(u)/A]]))
    # On (u,v) = (t,−t) use the coordinate frame, then the adapted coframe.
    f = sqrt(u**2 + R**2)
    speed = sqrt(1 + f**2)
    kg = -u*(2 + f**2)/(f*speed**3)
    check("example 2, coordinate frame", (diff(-atan(f), u)-f.diff(u))/speed-kg)
    w = Matrix([[speed, (1-f**2)/speed], [0, 2*f/speed]])
    change = Matrix([[1, 1], [-1, 1]])
    # u = ξ+η. Both partial derivatives are therefore d/du.
    p = (w[0, 1]-w[0, 0]).diff(u)/w[1, 1]
    check("example 2, adapted frame", w.T*w-change.T*diag(1, f**2)*change, p/speed-kg)
    # Northern spherical cap. Its boundary has increasing longitude and latitude v.
    sphere = diag(R*cos(v), R)
    alpha = connection(sphere)
    check("cap boundary and curvature", alpha-Matrix([[sin(v), 0]]),
          -d(alpha)/sphere.det()-1/R**2,
          2*pi*(alpha[0]+integrate(sphere.det()/R**2, (v, v, pi/2))-1))

    theta = Function("theta")(u, v)
    w = Matrix([[1, cos(theta)], [0, sin(theta)]])
    alpha = connection(w)
    check("exercise 1, coordinate tangents", -d(alpha)/w.det()+theta.diff(u, v)/sin(theta),
          wedge(w.col(0), w.col(0).diff(u))+alpha[0]+theta.diff(u),
          wedge(w.col(1), w.col(1).diff(v))+alpha[1]-theta.diff(v))
    for sign, h in ((1, cos(theta/2)), (-1, sin(theta/2))):
        direction = Matrix([1, sign])
        tangent = w*direction
        rate = wedge(tangent, tangent.diff(u)+sign*tangent.diff(v))/(4*h**2)
        check("exercise 1, both bisectors", tangent.dot(tangent)-4*h**2,
              (rate+(alpha*direction)[0])/(2*h)-(sign*theta.diff(v)-theta.diff(u))/(4*h))
    m = symbols("m", real=True)
    # ε is sign(v) on each half-plane; the positive conformal factor is R/|v|.
    for eps in (-1, 1):
        factor_v = eps*R/v
        alpha = connection(eye(2)*factor_v)
        check("exercise 2", (alpha*Matrix([m, 1]))[0]/(factor_v*sqrt(1+m**2))
              - eps*m/(R*sqrt(1+m**2)))


def tube():
    # Columns are Frenet components. Differentiating a column requires the frame term.
    curvature, twist = symbols("curvature twist")
    tangent = Matrix([1, 0, 0])
    n = Matrix([0, cos(v), sin(v)])
    frenet = Matrix([[0, -curvature, 0], [curvature, 0, -twist], [0, twist, 0]])
    dn = Matrix.hstack(frenet*n, n.diff(v))
    dx = Matrix.hstack(tangent, 0*tangent)+R*dn
    h = 1 - R*curvature*cos(v)
    w = Matrix([[h, 0], [R*twist, R]])
    principal = diag(curvature*cos(v)/h, -1/R)
    check("exercise 3, outward tube", dx.T*dx-w.T*w, -dx.T*dn-w.T*principal*w,
          dx.col(0).cross(dx.col(1))+R*h*n, dx*Matrix([1, -twist])-h*tangent,
          principal[0, 0]-principal[1, 1]-1/(R*h))


def parallel():
    p, q, a = symbols("p q a")
    H, K = (p+q)/2, p*q
    D = 1-2*a*H+a**2*K
    dx = eye(2)-a*diag(p, q)
    shape = diag(p, q)*dx.inv()
    check("parallel", dx.det()-D, shape.trace()/2-(H-a*K)/D, shape.det()-K/D,
          shape.subs({p: -1/R, q: -1/R})+eye(2)/(R+a))
    # Do not replace the transported normal by the parameter-induced normal at a < −R.
    n = Matrix([cos(u), sin(u), 0])
    dx = ((R+a)*n + Matrix([0, 0, v])).jacobian([u, v])
    check("cylinder", dx.col(0).cross(dx.col(1))-(R+a)*n, dx.T*dx-diag((R+a)**2, 1),
          -n.jacobian([u, v])-dx*diag(-1/(R+a), 0), dx.col(0).subs(a, -R))


def backlund():
    ell, cot = symbols("ell cot", real=True)
    a, b, c = symbols("a b c")
    w = Matrix(2, 2, symbols("w:4"))
    x, y = w.row(0), w.row(1)
    h, j = a*x+b*y, b*x+c*y
    alpha = -y/ell-cot*h
    K = a*c-b**2
    # Substitute dω² and dω₁³ first. Compare the remaining coefficient with Gauss.
    dalpha = -wedge(x, alpha)/ell-cot*wedge(alpha, j)
    check("Bäcklund", y+ell*alpha+ell*cot*h, wedge(x, h)+wedge(y, j),
          dalpha-(1/ell**2+cot**2*K)*w.det(),
          -1/(ell**2*(1+(cos(u)/sin(u))**2))+sin(u)**2/ell**2)
    # Parallel normals. The correspondence and its two-parameter line family
    # are locally regular at u=0, while both planes have K=0.
    target = Matrix([u+ell*cos(u), v+ell*sin(u)])
    lines = Matrix([u, v*cos(u)-u*sin(u)])
    check("parallel normals", target.jacobian([u, v]).det().subs(u, 0)-1,
          lines.jacobian([u, v]).det().subs(u, 0)-1)


def negative_curvature():
    phi = Function("phi")(u, v)
    C, S = cos(phi/2), sin(phi/2)
    w, beta = diag(C/k, S/k), diag(S, -C)
    p, q = k*S/C, -k*C/S
    A, B = Function("a")(u)*C, Function("b")(v)*S
    check("Codazzi before rescaling", (p-q)*A.diff(v)+p.diff(v)*A,
          (p-q)*B.diff(u)-q.diff(u)*B)
    alpha = Matrix([[phi.diff(v)/2, phi.diff(u)/2]])
    check("inverse construction", connection(w)-alpha, w.T*beta-diag(C*S, -C*S)/k,
          d(beta.row(0))-wedge(alpha, beta.row(1)), d(beta.row(1))+wedge(alpha, beta.row(0)),
          beta.det()+k**2*w.det(), 2*(d(alpha)+beta.det())-phi.diff(u, 2)+phi.diff(v, 2)+sin(phi))
    # The orthogonal-coordinate formula divides by sqrt(EG). For a unit sphere
    # at latitude π/3, multiplying instead would change K from 1 to 1/4.
    numerator = diff(B.diff(u)/A, u)+diff(A.diff(v)/B, v)
    check("orthogonal metric", (numerator-d(connection(diag(A, B))))/(A*B),
          (diff(cos(v), v, 2)/cos(v)+1).subs(v, pi/3),
          4*(diff(cos(v), v, 2)*cos(v)).subs(v, pi/3)+1)
    directions = w*Matrix([[1, 1], [1, -1]])
    check("asymptotic angle", k**2*directions.T*directions-Matrix([[1, cos(phi)], [cos(phi), 1]]))
    # t=exp(u), 0<t<1. A surface of revolution tests I, II and the chosen normal.
    t = symbols("t", positive=True)
    C, S = (1-t**2)/(1+t**2), 2*t/(1+t**2)
    angle = 4*atan(t)
    radial, axis = Matrix([cos(v), sin(v), 0]), Matrix([0, 0, 1])
    X = (S*radial-(C+u)*axis)/k
    n = C*radial+S*axis

    def du(f):
        return f.diff(u)+t*f.diff(t)

    dx, dn = (Matrix.hstack(du(f), f.diff(v)) for f in (X, n))
    check("pseudosphere", du(du(angle))-sin(angle), dx.col(0).cross(dx.col(1))-C*S*n/k**2,
          dx.T*dx-diag(C**2, S**2)/k**2, -dx.T*dn-diag(C*S, -C*S)/k, C.subs(t, 1))


if __name__ == "__main__":
    darboux()
    curves()
    tube()
    parallel()
    backlund()
    negative_curvature()
    print(f"{checked} exact scalar checks passed for §§7.5–7.6.")

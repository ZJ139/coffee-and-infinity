#!/usr/bin/env python3
"""Exact checks for §§7.3–7.4, using the book's row convention de_i = ω_i^j e_j."""
from sympy import Function, Matrix, cos, diag, diff, eye, factor, simplify, sin, sqrt, symbols

u, v = symbols("u v", real=True)
checked = 0


def check(label, *residuals):
    global checked
    for value in residuals:
        entries = list(value) if isinstance(value, Matrix) else [value]
        for x in entries:
            if simplify(factor(x)) != 0:
                raise AssertionError(f"{label}: {simplify(x)}")
            checked += 1


def space():
    # For a general, non-orthonormal frame, the first column is homogeneous.
    frame = Matrix([[1, u*v, u+v, u**2], [0, 1, u, 0], [0, 0, 1, v], [0, 0, 0, 1]])
    a, b = (frame.diff(x) * frame.inv() for x in (u, v))
    check("both equations (3.20)", b.diff(u) - a.diff(v) - a*b + b*a)

    # Spherical coordinates (R=0) and exercise 7.3.3 (R>0) share the same axes.
    r, R, f = symbols("r R f", real=True)
    h = R + r*cos(v)
    p = Matrix([h*cos(u), h*sin(u), r*sin(v)])
    jac = p.jacobian([r, u, v])
    axes = (jac * diag(1, 1/h, 1/r)).T.applyfunc(simplify)
    check("right-handed r, longitude, latitude", jac.det()-h*r, axes.det()-1,
          axes*axes.T-eye(3), axes*jac-diag(1, h, r))
    check("(3.32)", axes.diff(u)*axes.T - Matrix([
        [0, cos(v), 0], [-cos(v), 0, sin(v)], [0, -sin(v), 0]]),
        axes.diff(v)*axes.T - Matrix([[0, 0, 1], [0, 0, 0], [-1, 0, 0]]))

    t = 1/sqrt(2)
    e = Matrix([[t*sin(f), t, -t*cos(f)], [t*sin(f), -t, -t*cos(f)], [-cos(f), 0, -sin(f)]])
    check("exercise 7.3.4", e.det()-1, e*e.T-eye(3),
          e.diff(f)*e.T - Matrix([[0, 0, -t], [0, 0, -t], [t, t, 0]]))


# A row stores the du, dv coefficients of a 1-form. A 2-form stores only its du∧dv coefficient.
def d(row):
    return diff(row[1], u) - diff(row[0], v)


def wedge(x, y):
    return x[0]*y[1] - x[1]*y[0]


def connection(w):
    return (Matrix([[d(w[0, :]), d(w[1, :])]]) * w / w.det()).applyfunc(simplify)


def surface(label, w, second, expected, curvature, deficit=0):
    # Rows of w are ω¹, ω². Rows of beta are ω₁³, ω₂³, obtained from II.
    alpha = connection(w)
    beta = (w.T.inv() * second).applyfunc(factor)
    b1, b2 = beta[0, :], beta[1, :]
    check(label, alpha-expected, w.T*beta-second,
          d(w[0, :])-wedge(alpha, w[1, :]), d(w[1, :])-wedge(w[0, :], alpha),
          -d(alpha)/w.det()-curvature, beta.det()/w.det()-curvature-deficit,
          d(b1)-wedge(alpha, b2), d(b2)+wedge(alpha, b1))


def rotate():
    # Both parameters can affect the angle. Start with a general coframe at a point.
    angle = Function("angle")(u, v)
    c, s = cos(angle), sin(angle)
    rot = Matrix([[c, s], [-s, c]])
    w = Matrix(2, 2, symbols("p:4"))
    a, b, h = symbols("a b h")
    beta = Matrix([[a, b], [b, h]]) * w
    rw, rb = rot*w, rot*beta
    # Derivative of the rotating axes gives precisely the added dθ.
    extra = Matrix([[(rot.diff(x)*rot.T)[0, 1] for x in (u, v)]])
    check("(4.34)–(4.37)", extra-Matrix([[angle.diff(u), angle.diff(v)]]),
          d(extra), rw.det()-w.det(), rw.T*rw-w.T*w, rw.T*rb-w.T*beta,
          rb.T*rb-beta.T*beta, rb.det()-beta.det())
    polar = diag(1, u)
    check("polar in a moving frame", connection(rot*polar)-connection(polar)-extra)
    x = Matrix(symbols("x:2"))
    check("(4.41)", Matrix.hstack(rw*x, rb*x).det()-Matrix.hstack(w*x, beta*x).det())


def examples():
    r = symbols("r", positive=True)
    surface("polar", diag(1, u), diag(0, 0), Matrix([[0, 1]]), 0)
    # Longitude then latitude, outward unit normal.
    sphere = diag(r*cos(v), r)
    surface("sphere", sphere, -sphere.T*sphere/r, Matrix([[sin(v), 0]]), 1/r**2)
    s = sqrt(1+u**2)
    surface("example 7.4.3", diag(s, u), diag(1/s, u**2/s), Matrix([[0, 1/s]]), 1/s**4)
    z = sqrt(u-v**2)
    flat = Matrix([[1/(2*z), -v/z], [0, 1]])
    check("exercise 7.4.2(2)", flat.T*flat-Matrix([[1, -2*v], [-2*v, 4*u]])/(4*z**2),
          connection(flat))
    psi = Function("psi")(u, v)
    w = Matrix([[1, cos(psi)], [0, sin(psi)]])
    alpha = connection(w)
    check("exercise 7.4.2(3)", alpha-Matrix([[-psi.diff(u), 0]]),
          -d(alpha)/w.det() + psi.diff(u, v)/sin(psi))


def exercise_five():
    # Use |a| as the positive scale A. Changing the sign of II preserves compatibility.
    A = symbols("A", positive=True)
    E, F, G = A**2+2*v**2, 2*u*v, A**2+2*u**2
    D = A**2 + 2*(u**2+v**2)
    w = Matrix([[sqrt(E), F/sqrt(E)], [0, A*sqrt(D/E)]])
    metric = Matrix([[E, F], [F, G]])
    check("exercise 7.4.5 metric", w.T*w-metric, metric.det()-A**2*D)
    expected = Matrix([[0, 2*A*u/(E*sqrt(D))]])
    printed = Matrix([[0, -A/sqrt(D)], [-A/sqrt(D), 0]])
    # deficit = K_II - K_I. The printed pair satisfies Codazzi but not Gauss.
    surface("7.4.5 as printed", w, printed, expected, -2/D**2, deficit=1/D**2)
    surface("7.4.5 with II scaled by sqrt(2)", w, sqrt(2)*printed, expected, -2/D**2)


if __name__ == "__main__":
    space()
    rotate()
    examples()
    exercise_five()
    print(f"{checked} exact scalar checks passed. Exercise 7.4.5: "
          "K_II - K_I = 1/D^2 as printed, 0 after scaling II by sqrt(2).")

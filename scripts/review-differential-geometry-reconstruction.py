#!/usr/bin/env python3
"""Independent symbolic checks for §2.5. Run with SymPy."""
from sympy import (Matrix, symbols, sqrt, eye, cos, sin, exp, cosh, sinh,
                   log, trigsimp, simplify, integrate, pi, Rational)

count = 0


def check(expr):
    global count
    for entry in (list(expr) if getattr(expr, 'is_Matrix', False) else [expr]):
        residue = simplify(trigsimp(entry))
        if residue != 0:
            raise AssertionError(residue)
        count += 1


def coefficient(k, t):
    return Matrix([[0, -k, 0], [k, 0, -t], [0, t, 0]])


def invariants(r, p, speed_sq, curvature_sq, torsion):
    v = r.diff(p)
    w = v.cross(v.diff(p))
    d = w.dot(w)
    check(v.dot(v) - speed_sq)
    check(d - curvature_sq * speed_sq**3)
    check(w.dot(v.diff(p, 2)) - torsion*d)


s, x = symbols("s x", positive=True)
t, u, b, c, h = symbols("t u b c h", real=True)
a = symbols("a", real=True, nonzero=True)
k, m = symbols("k m", positive=True)
A, B = coefficient(k, b), coefficient(m, c)
check(A + A.T)
check(A*B-B*A - (k*c-m*b)*Matrix([[0, 0, 1], [0, 0, 0], [-1, 0, 0]]))
y = Matrix(symbols("x1:4"))
check((B-A)*y - Matrix([c-b, 0, m-k]).cross(y))
check(A*Matrix([b, 0, k]))
G = Matrix(3, 3, symbols("g0:9"))
check(G*A*G.T + G*(G*A).T)

# Examples 1–5. The last integral is signed by pairing s and pi-s.
D = x*x+b*b
invariants(Matrix([x*cos(t), x*sin(t), b*t]), t, D, x*x/D**2, b/D)
w = sqrt(k*k+b*b)
invariants(Matrix([k*cos(w*s)/w**2, k*sin(w*s)/w**2, b*s/w]), s, 1, k*k, b)
theta = log(s)
p = Matrix([(s*(cos(theta)+sin(theta))-1)/2, (s*(sin(theta)-cos(theta))+1)/2, 0])
check(p.diff(s) - Matrix([cos(theta), sin(theta), 0]))
invariants(p, s, 1, s**(-2), 0)
u_curve = Matrix([2+2*sin(sinh(u)), -2*cos(sinh(u)), sinh(u)])
check(u_curve.diff(u).dot(u_curve.diff(u))-5*cosh(u)**2)
check(coefficient(1+s, 2*(1+s))*Matrix([2, 0, 1]))
check(cos(t+h*sin(t))+cos(pi-t+h*sin(pi-t))+2*sin(t)*sin(h*sin(t)))

# Exercises 1 and 2, using the phase instead of the arc length.
q = sqrt(1+c*c)
T = Matrix([cos(t), sin(t), c])/q
N = Matrix([-sin(t), cos(t), 0])
F = Matrix.hstack(T, N, T.cross(N))
check(F.T*F-eye(3))
check(F.det()-1)
check(F.diff(t)*q*k-F*coefficient(k, c*k))

# Exercise 3: verify the sign of torsion separately from squared curvature.
r1 = a*Matrix([3*t-t**3, 3*t*t, 3*t+t**3])
r2 = Matrix([t, t**2/(2*a), t**3/(6*a*a)])
r3 = Matrix([s+x*x/s, s-x*x/s, 2*x*log(s/x)])
invariants(r1, t, 18*a*a*(1+t*t)**2, 1/(9*a*a*(1+t*t)**4), 1/(3*a*(1+t*t)**2))
invariants(r2, t, (1+t*t/(2*a*a))**2, 16*a**6/(2*a*a+t*t)**4, 4*a**3/(2*a*a+t*t)**2)
invariants(r3, s, 2*(1+x*x/s**2)**2, (x*s*s/(x*x+s*s)**2)**2, x*s*s/(x*x+s*s)**2)
for j, curve in enumerate((r1, r2), start=1):
    v = curve.subs(a, -1).diff(t)
    W = v.cross(v.diff(t))
    check((W.dot(v.diff(t, 2))/W.dot(W)).subs(t, 0) + (Rational(1, 3) if j == 1 else 1))

# Exercises 4 and 5: a reflection would fail the determinant check.
Q4 = Matrix([[0, sqrt(3), -1], [2, 0, 0], [0, -1, -sqrt(3)]])/2
Q5 = Matrix([[1,-1,0],[1,1,0],[0,0,sqrt(2)]])/sqrt(2)
for Q in (Q4, Q5):
    check(Q.T*Q-eye(3))
    check(Q.det()-1)
check(Q4*Matrix([2*cos(t), 2*sin(t), -2*t]) -
      Matrix([t+sqrt(3)*sin(t), 2*cos(t), sqrt(3)*t-sin(t)]))
check((Q5*Matrix([cosh(t), sinh(t), t])+Matrix([0,0,1]) -
       Matrix([exp(-t)/sqrt(2), exp(t)/sqrt(2), t+1])).applyfunc(lambda z: z.rewrite(exp)))

# Exercises 6–7 and problems A and C.
kp, bp = symbols("kp bp")
check(Matrix.hstack(Matrix([0,1,0]), Matrix([-k,0,b]),
                    Matrix([-kp,-k*k-b*b,bp])).det()-(k*bp-b*kp))
for sign in (-1, 1):
    invariants(Matrix([t, sin(t), h+sign*cos(t)]), t, 2, Rational(1, 4), -Rational(sign, 2))
invariants(Matrix([sin(t), (1-cos(t))*cos(b), (1-cos(t))*sin(b)]), t, 1, 1, 0)
check(integrate(k*(t-u), (t, u, s))-k*(s-u)**2/2)
print(f"§2.5: {count} scalar identities checked.")

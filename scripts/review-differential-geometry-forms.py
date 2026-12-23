#!/usr/bin/env python3
"""Exact checks for §§7.1–7.2. Coordinates of two-forms in 3-space are yz, zx, xy."""
from itertools import combinations, permutations, product
from math import factorial
import sympy as s

checks = 0


def check(a, b):
    global checks
    if isinstance(a, s.MatrixBase):
        assert a.shape == b.shape
        for ai, bi in zip(a, b):
            check(ai, bi)
        return
    delta = s.trigsimp(s.factor(a-b))
    assert delta == 0, (a, b, delta)
    checks += 1


def sign(indices):
    return (-1)**sum(i > j for i, j in combinations(indices, 2))


def blade(a, b):
    if set(a).intersection(b):
        return 0, ()
    return sign(a+b), tuple(sorted(a+b))


# Test the alternating basis including scalars, repeated indices and degree > n.
inds = [i for r in range(5) for i in combinations(range(4), r)]
for a, b in product(inds, repeat=2):
    ab, ij = blade(a, b)
    ba, ji = blade(b, a)
    check(ab, (-1)**(len(a)*len(b))*ba)
    assert ij == ji
    for c in inds:
        bc, jk = blade(b, c)
        left, li = blade(ij, c)
        right, ri = blade(a, jk)
        check(ab*left, bc*right)
        if ab*left:
            assert li == ri

M = s.Matrix(3, 3, s.symbols('m:9'))
# Alternating the tensor of a 2-form with a 1-form versus wedging.
def f(i, j):
    return M[0, i]*M[1, j]-M[0, j]*M[1, i]


alt = sum(sign(p)*f(p[0], p[1])*M[2, p[2]] for p in permutations(range(3)))/factorial(3)
check(3*alt, M.det())
a, b, c, k = s.symbols('a b c k')
V = s.Matrix
check(V([-b, a, 0]).cross(V([-c/a, 0, 1])), V([a, b, c]))
check(V([0, -c, b]).cross(V([1, 0, 0])), V([0, b, c]))
check(V([c, 0, 0]).cross(V([0, 1, 0])), V([0, 0, c]))
A, B = V([2, 1]), V([-1, 2])
check(A.row_join(B+k*A).det(), 5)
check(B.row_join(A).det(), -5)
# Contractions of the Cartan relation with a basis pair give precisely the
# skew coefficients on the first block and every coefficient of the complement.
for i, j in combinations(range(3), 2):
    lhs = sum(int(i == t)*M[t, j] - int(j == t)*M[t, i] for t in range(2))
    check(lhs, M[i, j] - (M[j, i] if j < 2 else 0))

x, y, z, r, p, t, u, v = s.symbols('x y z r phi theta u v', real=True)
C, S = s.cos(t), s.sin(t)
xyz = (x, y, z)
def curl(w):
    return V([s.diff(w[k], xyz[j])-s.diff(w[j], xyz[k]) for j, k in ((1, 2), (2, 0), (0, 1))])


def div(w):
    return sum(s.diff(w[i], xyz[i]) for i in range(3))


phi, psi, eta = V([y*z, 0, 1]), V([s.sin(z), s.cos(z), 0]), V([0, 1, z])
check(phi.cross(psi), V([-s.cos(z), s.sin(z), y*z*s.cos(z)]))
check(psi.cross(eta), V([z*s.cos(z), -z*s.sin(z), s.sin(z)]))
check(eta.cross(phi), V([1, y*z**2, -y*z]))
check(curl(phi), V([0, y, -z]))
check(curl(psi), psi)
check(curl(eta), s.zeros(3, 1))
F, G, H = (s.Function(name)(*xyz) for name in 'FGH')
df, dg = (V([s.diff(h, i) for i in xyz]) for h in (F, G))
check(curl(F*dg+G*df), s.zeros(3, 1))
check(curl((F-G)*(df+dg)), 2*df.cross(dg))
check(div((F*dg).cross(G*df)), 0)
check(curl(G*df)+curl(F*dg), s.zeros(3, 1))
check(curl(df), s.zeros(3, 1))
check(div(curl(V([F, G, H]))), 0)

# Compute Jacobian minors directly, before using the orthogonal frames.
def pullback(point, chart, volume, coeff):
    J = point.jacobian(chart)
    check(J.det(), volume)
    for (i, j), expected in zip(((0, 1), (0, 2), (1, 2)), coeff):
        actual = sum(J.extract(rows, [i, j]).det() for rows in ((0, 1), (1, 2), (2, 0)))
        check(actual, expected)


cp, sp = s.cos(p), s.sin(p)
pullback(V([r*C*cp, r*C*sp, r*S]), (r, p, t), r**2*C,
         [r*C*(C-S*(cp+sp)), r*(sp-cp), r**2*C*(C*(cp+sp)+S)])
pullback(V([r*C, r*S, z]), (r, t, z), r, [r, S-C, r*(C+S)])
pullback(V([r*C, r*C, z]), (r, t, z), 0, [0, 0, 0])
d = 1+u*u+v*v
q = V([2*u, 2*v, 2-d])/d
check(q.dot(q), 1)
check(q.jacobian([u, v]).T*q, s.zeros(2, 1))
check(q.diff(u).cross(q.diff(v)), 4*q/d**2)
check(q.dot(q.diff(u).cross(q.diff(v))), 4/d**2)
for w, power in ((V([r*C, r*S]), 1), (V([r*C, -r*S]), -1)):
    J = w.jacobian([r, t])
    h = J.T*V([-w[1], w[0]])
    check(h, V([0, power*r*r]))
    check(s.diff(h[1], r)-s.diff(h[0], t), 2*J.det())
    check(J.det(), power*r)
    check(J.subs(r, 0).rank(), 1)
check(s.integrate(2*r, (r, 1, 2), (t, 0, s.pi/3)), (4-1)*s.pi/3)
for lo, hi, n in ((4, 5, 3), (7, 8, 5)):
    check(s.integrate(r, (r, s.Rational(lo, 4), s.Rational(hi, 4)), (t, 0, s.pi/12)), n*s.pi/128)
print(f'{checks} exact identities verified for exterior forms and coordinate changes.')

#!/usr/bin/env python3
"""§2.4 的独立符号复算。运行 python3 scripts/review-differential-geometry-torsion.py，依赖 SymPy。"""

import sympy as sp


def vec(x, y, z):
    return sp.Matrix([x, y, z])


def mixed(x, y, z):
    return x.cross(y).dot(z)


def norm2(x):
    return x.dot(x)


def check(label, actual, expected, reduce=sp.simplify):
    """按标量分量核对恒等式。各公式只在讲义明示的定义域内使用。"""
    global count
    delta = actual - expected
    components = list(delta) if isinstance(delta, sp.MatrixBase) else [delta]
    for d in components:
        error = reduce(d)
        if error != 0:
            raise AssertionError(f"{label}: {error}")
        count += 1


# 将 sin(2t), cos(2t) 等展开，按 cos²t + sin²t = 1 作精确多项式除法。
t, b = sp.symbols("t b", real=True)
a = sp.Symbol("a", positive=True)
S, C = sp.sin(t), sp.cos(t)
u, w = sp.symbols("u w", real=True)
sqrt2 = sp.sqrt(2)
count = 0


def circle(expr):
    p = sp.expand_trig(expr).subs({S: u, C: w})
    return sp.rem(sp.together(p).as_numer_denom()[0], w**2 + u**2 - 1, w)


def curve(label, r, speed2, D, J, torsion):
    p, q, h = (r.diff(t, n) for n in (1, 2, 3))
    check(label + " v²", norm2(p), speed2, circle)
    check(label + " D", norm2(p.cross(q)), D, circle)
    check(label + " J", mixed(p, q, h), J, circle)
    check(label + " τD", torsion * D, J, circle)


# 正、负螺距都包括在内。b=0 为圆。
curve("圆螺旋线", vec(a*C, a*S, b*t), a**2 + b**2,
      a**2*(a**2+b**2), a**2*b, b/(a**2+b**2))

# 题1，根号、负号及三角函数次数按原题核对。
curve("1(1)", a*vec(t, sqrt2*sp.log(t), 1/t), a**2*(1+t**2)**2/t**4,
      2*a**4*(1+t**2)**2/t**8, 2*sqrt2*a**3/t**6, sqrt2*t**2/(a*(1+t**2)**2))
curve("1(2)", vec(3*t-t**3, 3*t**2, 3*t+t**3), 18*(1+t**2)**2,
      648*(1+t**2)**2, 216, 1/(3*(1+t**2)**2))
d = b**2 + a**2*(1-C)**2
curve("1(3)", vec(a*(t-S), a*(1-C), b*t), 2*a**2*(1-C)+b**2,
      a**2*d, -a**2*b, -b/d)
f = S*C
curve("1(4)", vec(C**3, S**3, sp.cos(2*t)), 25*f**2,
      225*f**4, 36*f**3, 4/(25*f))

# 题2，直接对两个隐式方程连续求导，在原点各解一个二元线性方程组。
y, z = (sp.Function(name)(t) for name in ("y", "z"))
F = sp.Matrix([t + sp.sinh(t) - y - sp.sin(y),
               z + sp.exp(z) - (1+t) - sp.log(1+t)])
at_origin = {t: 0, y: 0, z: 0}
check("2 过原点", F.xreplace(at_origin), sp.zeros(2, 1))
check("2 隐函数条件", F.jacobian([y, z]).det().xreplace(at_origin), -4)
jet = []
for n in (1, 2, 3):
    unknowns = (y.diff(t, n), z.diff(t, n))
    Y, Z = sp.symbols("Y Z")
    equations = F.diff(t, n).xreplace({**at_origin, unknowns[0]: Y, unknowns[1]: Z})
    sol = sp.solve(equations, (Y, Z), dict=True)[0]
    at_origin.update({unknowns[0]: sol[Y], unknowns[1]: sol[Z]})
    jet.append(vec(t, y, z).diff(t, n).xreplace(at_origin))
check("2 三阶导数", sp.Matrix.hstack(*jet), sp.Matrix([[1, 0, 0], [1, 0, 1], [1, -1, 2]]))
check("2 叉积平方", norm2(jet[0].cross(jet[1])), 2)
check("2 挠率", mixed(*jet)/norm2(jet[0].cross(jet[1])), sp.Rational(1, 2))

# 题7，先用原参数求导，再把正平方根换成 A、B。用 A²=1+t、B²=1-t 约化。
A, B = sp.symbols("A B", positive=True)
p1, p2 = sp.sqrt(1+t), sp.sqrt(1-t)


def radicals(expr):
    powers = {p: (A if p.base == 1+t else B)**(2*p.exp)
              for p in expr.atoms(sp.Pow) if p.base in (1+t, 1-t) and p.exp.is_Rational}
    numerator = sp.together(expr.xreplace(powers)).as_numer_denom()[0]
    return sp.rem(sp.rem(numerator, A**2-1-t, A), B**2-1+t, B)


r = vec(p1**3/3, p2**3/3, t/sqrt2)
T7, N7, B7 = vec(p1/2, -p2/2, 1/sqrt2), vec(p2, p1, 0)/sqrt2, vec(-p1/2, p2/2, 1/sqrt2)
k7 = 1/(2*sqrt2*p1*p2)
V7 = sp.Matrix.hstack(T7, N7, B7)
check("7 单位切向量", r.diff(t), T7, radicals)
check("7 正交", V7.T*V7, sp.eye(3), radicals)
check("7 右手性", T7.cross(N7), B7, radicals)
check("7 曲率", T7.diff(t), k7*N7, radicals)
check("7 主法向量", N7.diff(t), k7*(B7-T7), radicals)
check("7 挠率", B7.diff(t), -k7*N7, radicals)
check("7 三重积", mixed(*(r.diff(t, n) for n in (1, 2, 3))), k7**3, radicals)

# 题10，在单位球上求导，含两极的参数延拓。
r = vec(S*C, S**2, C)
check("10 单位球", norm2(r), 1, circle)
curve("10", r, 1+S**2, 5+3*S**2, -6*S, -6*S/(5+3*S**2))

# 以下均用 (T,N,B) 的列坐标；向量的导数包含基底的变化。
T, N, B0 = sp.eye(3).columnspace()
k, tau, v, rho, q = (sp.Function(name)(t) for name in ("k", "tau", "v", "rho", "q"))
M = sp.Matrix([[0, -k, 0], [k, 0, -tau], [0, tau, 0]])


def derivative(x, speed=1):
    return x.diff(t) + speed*M*x


def transformed(label, velocity, speed, tangent, normal, k_new, tau_new):
    binormal = tangent.cross(normal)
    check(label+" 速度", velocity, speed*tangent)
    check(label+" 正交", sp.Matrix.hstack(tangent, normal, binormal).det(), 1)
    check(label+" T", derivative(tangent), speed*k_new*normal)
    check(label+" N", derivative(normal), speed*(-k_new*tangent+tau_new*binormal))
    check(label+" B", derivative(binormal), -speed*tau_new*normal)


# 题3，原挠率为非零常数，分别代入其符号，避免错误地以有向速度作弧长导数。
for sign in (-1, 1):
    abs_tau = sign*tau
    velocity = derivative(N/tau).subs(tau.diff(t), 0) - B0
    transformed(f"3 符号 {sign}", velocity, k/abs_tau, -sign*T, -sign*N, abs_tau, -tau**2/k)

# 题4—6，球心的导数、密切平面条件与瞬时角速度。
check("4 球心", (T + derivative(rho*N + q*B0)).subs({k: 1/rho, rho.diff(t): q*tau}),
      (q.diff(t)+rho*tau)*B0)
check("4 半径平方", (rho**2+q**2).diff(t).subs(rho.diff(t), q*tau), 2*q*(rho*tau+q.diff(t)))
X = vec(*sp.symbols("X_T X_N X_B"))
for direction, rhs in zip((B0, N, T), (-tau*X[1], -k*X[0]+tau*X[2], 1+k*X[1])):
    check("5 投影求导", T.dot(direction) + X.dot(derivative(direction)), rhs)
for direction in (T, N, B0):
    check("6 角速度", (tau*T+k*B0).cross(direction), derivative(direction))

# 题8，独立保留 v'、κ'、τ'，验证三重积中这些导数消去。无须除以 τ。
dT, dB = derivative(T, v), derivative(B0, v)
JT = mixed(T, dT, derivative(dT, v))
JB = mixed(B0, dB, derivative(dB, v))
check("8 T", JT, v**3*k**2*tau)
check("8 B", JB, v**3*k*tau**2)
check("8 乘积", JT*JB, v**6*k**3*tau**3)
check("8 零挠率", (JT*JB).subs(tau, 0), 0)
check("8 单位切向量的变化", norm2(dT), v**2*k**2)
check("8 次法向量的变化", norm2(dB), v**2*tau**2)

# 题9，原挠率为正。题11，对一般正交标架的内积求导。
transformed("9", B0, 1, B0, -N, tau, k)
check("11 Frenet 系数", M+M.T, sp.zeros(3))
L = sp.Matrix(3, 3, lambda i, j: sp.Symbol(f"l{i}{j}"))
for i in range(3):
    for j in range(i, 3):
        ei, ej = sp.eye(3)[:, i], sp.eye(3)[:, j]
        check("11 正交条件", (L.T*ei).dot(ej)+ei.dot(L.T*ej), L[i, j]+L[j, i])

print(f"§2.4 通过 {count} 项标量恒等式核对。")

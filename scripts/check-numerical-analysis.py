"""独立复算《数值分析》§1.1–1.4。用 Python 3 标准库，不依赖 PDF、网络或构建结果。

python3 scripts/check-numerical-analysis.py           同时核对仓库中的讲义表格
python3 scripts/check-numerical-analysis.py --numbers-only   只复算数值
"""
import argparse
import math
import re
from decimal import Decimal as D, ROUND_CEILING, localcontext
from fractions import Fraction
from pathlib import Path

TOL = D("5e-7")
NOTES = Path(__file__).resolve().parents[1] / "content/notes/numerical-analysis"


def check(condition, message):
    if not condition:
        raise AssertionError(message)


def fixed(x, places):
    return x.quantize(D(1).scaleb(-places))


def sig(x, digits):
    return fixed(x, digits - 1 - x.adjusted())


def orbit(step, initial, count):
    values = [D(initial)]
    for _ in range(count):
        values.append(step(values[-1]))
    return values


def root(f, lo, hi):
    """独立二分作参照，避免用待核验的迭代式计算真误差。"""
    a, b = D(lo), D(hi)
    check(f(a) * f(b) < 0, f"端点未异号：{a}, {b}")
    negative = f(a) < 0
    for _ in range(270):
        mid = (a + b) / 2
        if (f(mid) < 0) == negative:
            a = mid
        else:
            b = mid
    return (a + b) / 2


def cell(text):
    """仅识别本批表格中用到的整数、小数、分数和科学记数法。"""
    text = text.strip(" $").replace("−", "-").replace(" ", "")
    if text.startswith(r"\frac"):
        p, q = re.findall(r"\{(\d+)\}|(\d)", text)
        return Fraction(int("".join(p)), int("".join(q)))
    return D(re.sub(r"\\times10\^\{(-?\d+)\}", r"e\1", text))


def compare(section, expected):
    path = NOTES / f"ch01-s{section}.md"
    rows = [(n, line) for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1)
            if re.match(r"^\|\s*\$?[-−]?\d", line)]
    check(len(rows) == len(expected), f"{path.name}：{len(rows)} 行数据，应为 {len(expected)} 行")
    for (n, line), values in zip(rows, expected):
        actual = tuple(map(cell, line.strip().strip("|").split("|")))
        check(actual == values, f"{path.name} 第 {n} 行：{actual}，独立复算为 {values}")


def introduction():
    f = lambda x: x**5 - 4*x - 2
    a, b, x = map(D, ("1.5", "1.6", "1.51851"))
    m = 5*a**4 - 4
    check((f(a), f(b), m) == (D("-.40625"), D("2.08576"), D("21.3125")), "五次方程端点与导数")
    check(D("-4.863e-5") < f(x) < D("-4.862e-5"), "五次方程残差")
    check(0 < root(f, a, b)-x < D("4.863e-5")/m < D("2.29e-6"), "五次方程误差界")
    rows = []
    y = Fraction(2)
    for k in range(5):
        bound = (y*y-2)/2
        if k > 0:
            check(y.numerator**2 - 2*y.denominator**2 == 1, f"开方分子与分母 k={k}")
        if k == 3:
            check(bound < D("3.01e-6"), "开方第三步误差界")
        if k == 4:
            bound = (D(bound.numerator)/bound.denominator).quantize(D("1e-14"), rounding=ROUND_CEILING)
            check(bound == D("2.26e-12"), "开方第四步向上舍入")
        rows.append((k, y, bound))
        y = (y + 2/y)/2
    return rows


def simple_iteration():
    xi = root(lambda x: x.exp()-2*x-1, 1, 2)
    x = orbit(lambda y: (2*y+1).ln(), 1, 33)
    d = [None] + [b-a for a, b in zip(x, x[1:])]
    L = D(2)/3
    check(fixed(x[11], 6) == D("1.255800") and x[7] > D("1.25"), "例 1.2 初段")
    check(fixed((d[1]/(TOL*(1-L))).ln() / -L.ln(), 3) == D("32.779"), "例 1.3 先验阈值")
    actual = next(k for k in range(34) if abs(xi-x[k]) <= TOL)
    posterior = next(k for k in range(1, 34) if 2*d[k] <= TOL)
    prior = next(k for k in range(34) if L**k*d[1]/(1-L) <= TOL)
    check((actual, posterior, prior) == (24, 25, 33), "例 1.3 三种首次达标步数")
    check(x[26]-x[23] > D("5.9e-7") and 0 < xi-x[24] <= 4*d[24]/3 < D("4.21e-7"), "例 1.3 局部后验界")
    check(D("1.25643079") < x[24] < xi < x[24]+4*d[24]/3 < D("1.25643122"), "例 1.3 舍入区间")
    check(2*L**81/(81*(1-L**2)) < D("3e-16"), "对数截断余项")
    mu = 2/(2*xi+1)
    check(fixed(mu, 5) == D(".56934") and fixed(-mu.log10(), 5) == D(".24463"), "渐近收敛速率")

    # 例 1.6 逐步比较，再用整数幂精确核实交叉点两侧。
    u = D(1)
    for k in range(1, 10001):
        u *= D(".99")
        v = D(k+1)**-10
        if k == 4:
            check(v == D("1.024e-7") and u > D(".96"), "例 1.6 第四步")
        if u < v:
            break
    check(k == 9067 and D("1e-40") < u < v < D("1e-39"), "例 1.6 首次反超")
    for n in (9066, 9067):
        check((99**n * (n+1)**10 < 100**n) == (n == 9067), f"例 1.6 精确比较 k={n}")

    # 习题 1.1 取 c=3/4，检查负初值一步命中排斥点。习题 1.2 以 1/π 为坐标单位。
    step = lambda y: (y*y+D(".75"))/2
    check(step(D("-1.5")) == D("1.5") and step(D(".5")) == D(".5"), "习题 1.1")
    for j in (1, 10, 1000):
        # sin²(nπ/2) 精确等于 n mod 2，无需以浮点数近似 π。
        def mapped(t):
            n = 2/t
            check(n.denominator == 1, "习题 1.2 取样点")
            return -t*(n.numerator % 2)
        a, b = Fraction(1, j), Fraction(2, 2*j+1)
        check(mapped(a) == 0 and mapped(b) == -b and mapped(-b) == b, "习题 1.2 两条轨道")
    print(f"例 1.3 实际、后验、先验步数为 {actual}、{posterior}、{prior}。例 1.6 首次反超在第 {k} 步。")
    return [(i, fixed(x[i], 10), sig(2*d[i], 4)) for i in range(23, 27)]


def f(x):
    return x.exp()-x-2


def design(alpha, beta):
    g = orbit(lambda x: (x+2).ln(), 1, 12)
    h = orbit(lambda x: x.exp()-2, 1, 12)
    p = orbit(lambda x: x*(x.exp()-x)/2, 1, 12)
    check(fixed(1/(beta+2), 6) == D(".317844") and fixed(alpha+2, 6) == D(".158594"), "例 1.7 误差比")
    check(Fraction(8*2**21, math.factorial(21)) < D("4e-13"), "指数展开余项")
    for y, m, r, e in [(g[-1], D(1).exp()-1, D("4.74e-7"), D("2.76e-7")),
                       (h[-1], 1-D(-1).exp(), D("2.86e-7"), D("4.53e-7"))]:
        check(abs(f(fixed(y, 6))) < r and r/m < e, "例 1.7 取舍六位小数后的残差与误差界")
    return [(k, fixed(g[k], 6), fixed(h[k], 6), fixed(p[k], 6)) for k in (0, 1, 3, 6, 12)]


def newton(alpha, beta):
    def step(x):
        return x-f(x)/(x.exp()-1)

    x = orbit(step, 1, 4)
    check(abs(f(x[3]))/(D(1).exp()-1) < D("4.8e-8"), "牛顿法第三步误差界")
    check(fixed(abs(x[4]-beta)/(x[3]-beta)**2, 6) == D(".732971"), "牛顿法二次误差常数")
    rows = [(k, fixed(y, 12), sig(abs(f(y)), 3)) for k, y in enumerate(x)]

    for start, xi, expected in [(100, beta, 103), (-100, alpha, 3)]:
        x = orbit(step, start, expected)
        k = next((i for i, y in enumerate(x) if abs(y-xi) <= TOL), None)
        check(k == expected, f"习题 1.3 初值 {start} 的首次达标步数")
        rows.extend((start, j, sig(abs(x[j]-xi), 4)) for j in (k-1, k))

    def correction(y):
        r = f(y)
        return r*r/(f(y+r)-r)

    # 直接保留修正量，避免将它从 10 中减去后因精度不足而丢失。
    check(sig(correction(D(10)), 3) == D("3.81e-9557"), "习题 1.4 大正初值")
    s = lambda y: y-correction(y)
    negative = orbit(s, -10, 3)
    check([fixed(y, 12) for y in negative[1:]] ==
          list(map(D, ("-1.862331096451", "-1.841412070615", "-1.841405660438"))), "习题 1.4 负初值")
    e = [abs(y-beta) for y in orbit(s, 1, 6)]
    ratio = (2*beta).exp()/(2*(beta.exp()-1))
    check(fixed(ratio, 6) == D("2.306067") and abs(e[6]/e[5]**2-ratio) < D("1e-12"), "习题 1.4 极限")
    rows.extend((k, sig(e[k], 4), fixed(e[k+1]/e[k]**2, 4)) for k in range(6))

    small = lambda y: y.exp()-y-D("1.000000005")
    xi = root(small, 0, 1)
    c = xi.exp()/(2*(xi.exp()-1))
    check(fixed(c, 4) == D("5000.3333") and fixed((c/2).log10(), 3) == D("3.398"), "习题 1.5 常数")
    x = orbit(lambda y: y-small(y)/(y.exp()-1), ".0005", 7)
    for k in (0, 2, 4, 5, 6, 7):
        err = abs(x[k]-xi)
        rows.append((k, sig(err, 5), fixed(-(2*err).log10(), 3)))

    x = orbit(lambda y: y-(y.exp()-1-y)/(y.exp()-1), 1, 21)
    check(D(".5") < x[21]/x[20] < D(".5000005"), "习题 1.6 二重根线性误差比")
    rows.extend((k, fixed(x[k], places), fixed(x[k+1]/x[k], 6)) for k, places in [(0, 0), (5, 8), (10, 8), (20, 11)])
    print("习题 1.3 初值 100 和 −100 分别需要 103 步和 3 步。习题 1.4–1.6 误差常数核对通过。")
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--numbers-only", action="store_true", help="只复算数值，不读取讲义")
    args = parser.parse_args()
    with localcontext() as context:
        context.prec = 96
        alpha, beta = root(f, -2, -1), root(f, 1, 2)
        sections = [introduction(), simple_iteration(), design(alpha, beta), newton(alpha, beta)]
        if not args.numbers_only:
            for section, rows in enumerate(sections, 1):
                compare(section, rows)
            print(f"§1.1–1.4 共 {sum(map(len, sections))} 行数表与 96 位十进制及有理数复算结果一致。")

"""独立复算《数值分析》§1.1–14.6。用 Python 3 标准库，不依赖 PDF、网络或构建结果。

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
    text = text.replace(r"\infty", "Infinity")
    if text.startswith(r"\frac"):
        p, q = re.findall(r"\{(\d+)\}|(\d)", text)
        return Fraction(int("".join(p)), int("".join(q)))
    return D(re.sub(r"\\times10\^\{(-?\d+)\}", r"e\1", text))


def compare(section, expected, chapter=1):
    path = NOTES / f"ch{chapter:02d}-s{section}.md"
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


def secant(beta):
    x = [D(1), D(3)]
    for _ in range(9):
        u, v = x[-2:]
        fu, fv = f(u), f(v)
        x.append((u*fv - v*fu)/(fv-fu))
        check(abs(x[-1] - (v-fv*(v-u)/(fv-fu))) < D("1e-88"), "割线公式的两种写法")
    y = orbit(lambda t: t - f(t)/(t.exp()-1), 1, 7)
    check(fixed(x[5], 12) == D("1.145754740708"), "表 1.3 第五项校注")
    u, v = fixed(x[3], 6), fixed(x[4], 6)
    check(fixed((u*f(v)-v*f(u))/(f(v)-f(u)), 6) == D("1.145755"), "表 1.3 用舍入值复核")
    check(abs(f(x[7]))/(D(1).exp()-1) < D("9.15e-10"), "割线第七项残差界")
    check([next(i for i,t in enumerate(z) if abs(t-beta) < TOL) for z in (x,y)] == [7,3],
          "割线法与牛顿法实际达标的首个下标")
    q = (1+D(5).sqrt())/2
    constant = (beta+2)/(2*(beta+1))
    error = [abs(t-beta) for t in x]
    check(fixed(constant**(1/q), 6) == D(".825313"), "割线法渐近常数")
    check(fixed(error[8]/(error[7]*error[6]), 6) == fixed(constant, 6), "割线法乘积系数")
    check(fixed(D(2).ln()/q.ln()-1, 4) == D(".4404"), "求导代价临界值")
    for r in (-1, 1):
        for delta in (Fraction(1,10000), Fraction(-1,10000)):
            z = [-r+delta, r+delta]
            for _ in range(4):
                a, b = z[-2:]
                z.append((a*b+1)/(a+b))
            check(z[2] == delta/2 and all(abs(t-v) < 3*delta**2
                  for t,v in zip(z[3:], (r-delta,r+delta,r))), "习题 1.9 交换初值")
    return [(k, fixed(x[k], 6), fixed(y[k], 6)) for k in range(8)]


def bisection():
    """用有理数的指数级数界认证每次符号判断，独立于十进制指数函数。"""
    a, b = Fraction(1), Fraction(2)
    left, right = Fraction(11461925, 10**7), Fraction(11461935, 10**7)
    rows = []
    for k in range(23):
        x = (a+b)/2
        term = total = Fraction(1)
        for i in range(1, 21):
            term = term*x/i
            total += term
        low = total-x-2
        high = low + Fraction(8*2**21, math.factorial(21))
        check(low > 0 or high < 0, f"二分法第 {k} 次符号")
        check((b-a)/2 == Fraction(1, 2**(k+1)), f"二分法第 {k} 次半径")
        check(((b-a)/2 <= TOL) == (k >= 20), "半径判停步数")
        check((left < a < b < right) == (k >= 22), "六位小数舍入区间")
        if k < 6 or k >= 19:
            c = D(x.numerator)/x.denominator
            check(sig(D(low.numerator)/low.denominator, 4) ==
                  sig(D(high.numerator)/high.denominator, 4) == sig(f(c), 4),
                  f"二分法第 {k} 次残差")
            rows.append((k, x*2**(k+1), fixed(c, 9), sig(f(c), 4)))
        if low > 0:
            b = x
        else:
            a = x
    print("二分法 23 次中点符号与残差通过有理数界复算，半径与六位小数舍入分别在第 20、22 次折半后达标。")
    return rows


def global_behaviour():
    """§1.7。定点整数控制 Logistic 轨道误差，有理区间包围牛顿轨道。"""
    F = Fraction
    left, right, bound = F(".5008"), F(".5010"), F(1)
    for _ in range(4):
        check((2*left-1)*(2*right-1) > 0, "四周期区间跨越顶点")
        bound *= max(abs(7*(1-2*t)/2) for t in (left, right))
        left, right = sorted(7*t*(1-t)/2 for t in (left, right))
    check(F(".500880") < left < right < F(".500887") and bound < F(".035"), "吸引四周期")

    scale = 10**540
    check(4**813 * 10**50 < scale, "定点截断总误差界")
    y, sensitivity, hits, rows = 3*scale//4, D(1), [], []
    for k in range(1, 814):
        check(abs(scale-2*y)*250 > scale, "轨道太靠近临界点")
        sensitivity *= D("3.99")*(scale-2*y)/scale
        z = 399*y*(scale-y)//(100*scale)
        check(min(abs(100*z-70*scale), abs(100*z-71*scale))*10**48 > scale, "命中判别有歧义")
        if 70*scale < 100*z < 71*scale:
            hits.append(k)
            def rounded(v):
                value = fixed(D(v)/scale, 10)
                check(abs(D(v)/scale-value) < D("5e-11")-D("1e-50"), "十位小数舍入有歧义")
                return value
            rows.append((k-1, rounded(y), k, rounded(z)))
        if k == 812:
            check(fixed(abs(sensitivity).log10(), 4) == D("228.4333"), "式 (1.36) 的初值灵敏度")
        y = z
    check(hits == [17, 165, 455, 802, 813], "式 (1.36) 的命中下标")

    roots = (-1, 0, 1, 3)
    def h(x):
        return 1-x+sum(1/(x-r) for r in roots)
    def step(x):
        return x-1/h(x)

    a, b = F(".4457855"), F(".4457860")
    check(h(a) > h(b) > 0 and F("-.328") < a-1/h(b) < b-1/h(a) < F("-.327")
          and h(F("-.328")) < 0, "二步牛顿映射的定义域")
    check(step(step(a))-a < F("-.000009") and step(step(b))-b > F(".000007"), "二周期存在性")

    unit = 10**60
    for i in range(13):
        x0 = D(".4457840")+i*D(".0000005")
        lo = hi = F(x0)
        for k in range(40):
            target = next((r for r in roots if max(abs(lo-r), abs(hi-r)) <= F(1,100)), None)
            if lo >= 5 or hi <= -5:
                target = D("Infinity") if lo >= 5 else D("-Infinity")
            if target is not None:
                mid = fixed(D(lo.numerator)/lo.denominator, 6)
                check(max(abs(t-F(mid)) for t in (lo, hi)) < F(1, 2000000), "牛顿表末位舍入")
                rows.append((x0, k, mid, target))
                break
            check(lo > -5 and hi < 5 and all(hi < r-F(1,100) or lo > r+F(1,100) for r in roots),
                  "判定区间可能已经命中")
            check(h(lo)*h(hi) > 0, "牛顿步可能无定义")
            # H 递减且不变号，故 1/H 递增。每一步向外保留 60 位小数。
            lo, hi = F((lo-1/h(hi))*unit//1, unit), F(-((1/h(lo)-hi)*unit//1), unit)
        else:
            raise AssertionError(f"表 1.4 仍未分类：{x0}")
    print("§1.7 复核了四周期、五次区间命中、灵敏度与表 1.4 全部 13 条轨道。")
    return rows


def synthesis():
    """独立用分数计算三次方程的两次折半和四次牛顿步。"""
    F = Fraction
    p = lambda x: x**3-2*x+2
    step = lambda x: x-p(x)/(3*x*x-2)
    check(step(F(0)) == 1 and step(F(1)) == 0, "三次方程二周期")
    x = F(-3, 2)
    check(p(-2) < 0 < p(x) and p(-1) == 3 and p(x) == F(13,8), "两次折半")
    check(step(x) == F(-35,19), "右端切线未越界")
    rows = []
    for j in range(5):
        bound = abs(p(x))*4/19
        b = D(bound.numerator)/bound.denominator
        upper = b.quantize(D(1).scaleb(b.adjusted()-2), rounding=ROUND_CEILING)
        check(F(upper) >= bound, "误差界向上取整")
        rows.append((j, fixed(D(x.numerator)/x.denominator, 12), upper))
        x = step(x)
    z = F(rows[-1][1])
    check(-F(43,10**11)<p(z)<0 and F("-1.769292355")<z<z+F(1,10**10)<F("-1.769292345"),
          "三次方程八位小数舍入")
    return rows



def linear_systems():
    """Use exact rational arithmetic, counting loop operations separately."""
    F = Fraction
    def product(a, b):
        return [[sum(x*y for x,y in zip(row,col)) for col in zip(*b)] for row in a]

    a = [[1,1,1],[2,4,2],[-1,5,-4]]
    lower = [[1,0,0],[2,1,0],[-1,3,1]]
    upper = [[1,1,1],[0,2,0],[0,0,-3]]
    check(product(lower,upper) == a, "例 2.2 的三角因子")
    check(product(a,[[1],[2],[3]]) == [[6],[16],[-3]], "例 2.1 的解")
    d = 3
    for n in range(3,101):
        d = n*d+2*n-1
        check(d+1 == sum(math.factorial(n)//math.factorial(j) for j in range(n)), "式 (2.8)")
        check(sum((2*j-1)*math.comb(n,j) for j in range(2,n+1)) ==
              (n-1)*2**n-n+1, "保存子式")
    check(f"{2*d+1:.2e}" == "5.07e+158" and f"{101*d+100:.2e}" == "2.56e+160", "一百阶计数")
    a[0][0] = 0
    L = [[1,0,0],[-F(1,2),1,0],[0,F(1,7),1]]
    U = [[2,4,2],[0,7,-3],[0,0,F(10,7)]]
    check(product(L,U) == [a[1],a[2],a[0]], "例 2.3 旧乘子按行重排")
    a = [[-2,-3,2],[4,2,2],[2,5,3]]
    b = [[-10,1],[6,8],[9,2]]
    L = [[1,0,0],[F(1,2),1,0],[-F(1,2),-F(1,2),1]]
    U = [[4,2,2],[0,4,2],[0,0,4]]
    y,x = [[6,8],[6,-2],[-4,4]],[[1,2],[2,-1],[-1,1]]
    check(product(L,U) == [a[1],a[2],a[0]] and product(L,y) == [b[1],b[2],b[0]],
          "§2.5 带置换分解和两个右端")
    check(product(U,x) == y and product(a,x) == b, "§2.5 两列回代")
    check(product([[F(1,4),F(1,16),F(1,8)]],a) == [[0,0,1]], "转置求解")
    a = [[2,4,2],[1,0,3],[3,1,2]]
    numerator = [[-3,-6,12],[7,-2,-4],[1,10,-4]]
    check(product(a,numerator) == [[24,0,0],[0,24,0],[0,0,24]], "习题 2.6")
    for n in [*range(2,41),100,300,1000]:
        factor = sum(2*m*m+m for m in range(1,n))
        triangular = sum(4*m+1 for m in range(n))
        inverse = factor + sum(m*(m+1) for m in range(n)) + n**3
        check(6*factor == n*(n-1)*(4*n+1) and triangular == 2*n*n-n, "分解与前代回代")
        check(2*inverse == 4*n**3-n*n-n, "利用结构零的逆矩阵计数")
        if n == 3:
            check((factor+2*triangular,2*(factor+triangular),inverse+2*triangular) ==
                  (43,56,78), "三种方案对照")
        if n == 300:
            check(99*triangular < factor <= 100*triangular, "§2.6 问题 A")


def hilbert_bounds(n):
    """整数矩阵的逐分量商界。H 的公分母和 H 逆的符号变换均精确。"""
    F = Fraction
    scale = math.lcm(*range(1, 2*n))
    d = [(n-k) * math.comb(n+k, k) * math.comb(n, k) for k in range(n)]
    h = [[scale//(i+j+1) for j in range(n)] for i in range(n)]
    u = [[d[i]*d[j]//(i+j+1) for j in range(n)] for i in range(n)]
    check(all(sum((-1)**(k+j)*h[i][k]*u[k][j] for k in range(n)) == scale*(i == j)
              for i in range(n) for j in range(n)), f"希尔伯特逆矩阵 n={n}")

    def enclosure(a):
        x = [1]*n
        for _ in range(65):
            y = [sum(s*t for s,t in zip(row, x)) for row in a]
            ratios = list(map(F, y, x))
            lo, hi = min(ratios), max(ratios)
            if (hi-lo)*10**11 < lo:
                return lo, hi
            x = y
        raise AssertionError(f"谱半径界仍太宽 n={n}")
    a,b = enclosure(h)
    c,d = enclosure(u)
    return [(a/scale,b/scale), (1/d,1/c), (a*c/scale,b*d/scale)]


def hilbert_rounding(n):
    """15 位十进制部分选主元消元。消元后才以前代求解，再以有理数重算残差。"""
    from decimal import ROUND_HALF_EVEN
    F = Fraction
    h = [[F(1,i+j+1) for j in range(n)] for i in range(n)]
    x = list(range(1,n+1))
    def mv(z):
        return [sum(a*b for a,b in zip(row,z)) for row in h]
    def dec(t):
        return D(t.numerator)/t.denominator
    b = mv(x)
    with localcontext() as ctx:
        ctx.prec = 15
        ctx.rounding = ROUND_HALF_EVEN
        a = [list(map(dec,row)) for row in h]
        y = list(map(dec,b))
        for k in range(n):
            p = max(range(k,n), key=lambda i: abs(a[i][k]))
            a[k], a[p] = a[p], a[k]
            y[k], y[p] = y[p], y[k]
            check(a[k][k] != 0, f"第 {k+1} 个主元为零 n={n}")
            for i in range(k+1,n):
                a[i][k] /= a[k][k]
                for j in range(k+1,n):
                    a[i][j] -= a[i][k]*a[k][j]
        for i in range(n):
            for j in range(i):
                y[i] -= a[i][j]*y[j]
        for i in reversed(range(n)):
            for j in range(i+1,n):
                y[i] -= a[i][j]*y[j]
            y[i] /= a[i][i]
    error = [F(v)-w for v,w in zip(y,x)]
    def square(z):
        return sum(t*t for t in z)
    return dec(square(mv(error))/square(b)).sqrt(), dec(square(error)/square(x)).sqrt()


def hilbert_tables(numbers_only):
    """校验教材表 2.1、表 2.2 的误差界及独立的定精度实验。"""
    def rounded(q, digits):
        return sig(D(q.numerator)/q.denominator,digits)
    for n in range(2,13):
        low,high = hilbert_bounds(n)[-1]
        check(high < 10**15 if n <= 11 else low > 10**15, f"图 2.5 的精度线 n={n}")
        if n==12:
            check(rounded(low,3)==rounded(high,3)==D("1.71e16") and
                  rounded(1/high,3)==rounded(1/low,3)==D("5.84e-17"), "图 2.5 与问题 B")
    a = [[9,36,30],[36,192,180],[30,180,180]]
    x = [1,1,1]
    for lo,hi in [(75,408),(D('360.84'),D('374.08')),(D('371.90'),D('372.17'))]:
        y = [sum(u*v for u,v in zip(row,x)) for row in a]
        check(all(lo<=Fraction(v,u)<=hi for u,v in zip(x,y)), "三阶矩阵的分量比")
        x = y
    original = [('1.2e-15','8.5e-11'),('1.7e-15','1.3e-3'),('2.8e-15','4.1'),
                ('6.3e-15','8.7'),('1.9e-13','5.5e2')]
    table1,table2,extra = [],[],[]
    for n,(res,err) in zip(range(5,26,5),original):
        bounds = hilbert_bounds(n)
        check(all(rounded(a,2)==rounded(b,2) for a,b in bounds), f"表 2.1 舍入 n={n}")
        table1.append((n,*(rounded(a,2) for a,b in bounds)))
        cap = table1[-1][-1]*D(res)
        check(D(err) < cap, f"表 2.2 的定理 2.11 估计 n={n}")
        table2.append((n,D(res),D(err),cap))
        r,e = hilbert_rounding(n)
        check(e/r < bounds[-1][0], f"定精度消元误差界 n={n}")
        extra.append((n,sig(r,3),sig(e,3)))
    if not numbers_only:
        path = NOTES/'ch02-s8.md'
        rows = [tuple(map(cell,s.strip().strip('|').split('|')))
                for s in path.read_text(encoding='utf-8').splitlines() if re.match(r'^\|\s*\$?\d',s)]
        check(rows==table1+table2+extra, "§2.8 三张表中的数值与复核结果不符")
    print('§2.8 已核对五组极端特征值、教材的五组误差界和十五位十进制消元结果。')
    return table1, table2, extra


def least_squares():
    F = Fraction
    def mv(a,x):
        return [sum(u*v for u,v in zip(row,x)) for row in a]
    def residual(a,x,b):
        r = [i-j for i,j in zip(mv(a,x),b)]
        check(not any(mv(zip(*a),r)), "残差须与每列正交")
        return r
    a = [[3,1],[1,1],[4,2]]
    check(residual(a,[F(1,2),-F(1,6)],[1,0,2]) == [F(1,3),F(1,3),-F(1,3)], "三条观测")
    a = [[9,-6],[12,-8],[0,20]]
    q = [[F(3,5),0],[F(4,5),0],[0,1]]
    b = [300,600,900]
    for i,col in enumerate(zip(*a)):
        z = [15,0] if i==0 else [-10,20]
        check(mv(q,z) == list(col), "习题 2.15 的 QR 分解")
        check(mv(zip(*q),[row[i] for row in q]) == [int(i==j) for j in range(2)], "正交列")
    check(mv(zip(*q),b)==[660,900], "投影坐标")
    r = residual(a,[74,45],b)
    check(r==[96,-72,0] and sum(t*t for t in r)==120**2, "习题 2.15 的残差")
    check(1.0+(2.0**-27)**2==1.0 and F(1)+F(1,2**54)>1, "正规方程丢秩")
    a = [[1,1],[1,1]]
    x = mv([[F(1,4)]*2]*2,[2,4])
    check(x==[F(3,2)]*2 and residual(a,x,[2,4])==[1,-1], "秩一拟合")
    check(mv([[1,0,1],[0,1,1]],[0,1,1]) == [1,2] and
          mv([[-1,-1,1]],[0,1,1])==[0], "欠定方程最短解")
    for k in range(0,9,2):
        t = F(1,10**k)
        for j in range(2,11,2):
            d = F(1,10**j)
            for y,err in [([1+d,0],d),([1,d/t],d*10**k)]:
                r = mv([[1,0],[0,t]],y)
                check((r[0]-1)**2+r[1]**2==d*d and (y[0]-1)**2+y[1]**2==err*err, "残差实验")
    print("§2.7、§2.9、§2.10 残差实验、正交投影、正规方程与最短解已复核。")


def special_matrices():
    """以整数验证逆矩阵的分子，以有理数复算消元，单独模拟三位有效数字。"""
    F = Fraction

    def mv(a, x):
        return [sum(u*v for u,v in zip(row,x)) for row in a]

    def difference(x):
        z = [0,*x,0]
        return [2*b-a-c for a,b,c in zip(z,z[1:],z[2:])]

    # §3.1 给位移乘上公分母，直接检验各点的平衡方程。
    left, centre = [2,4,3,2,1], [1,2,3,2,1]
    both = [2*a+3*b for a,b in zip(left,centre)]
    check(difference(left)==[0,3,0,0,0] and difference(centre)==[0,0,2,0,0], "§3.1 单点载荷")
    check(both==[7,14,15,10,5] and difference(both)==[0,6,6,0,0], "§3.1 载荷叠加")

    a = [[4,6,2],[6,10,3],[2,3,5]]
    lower = [[2,0,0],[3,1,0],[1,0,2]]
    check([mv(lower,row) for row in lower]==a, "习题 3.1 Cholesky 分解")
    a = [[1,-2,2],[-2,5,-3],[2,-3,6]]
    lower = [[1,0,0],[-2,1,0],[2,1,1]]
    x, y, b = [2,0,1], [4,1,1], [4,-7,10]
    check([mv(lower,row) for row in lower]==a, "习题 3.2 Cholesky 分解")
    check(mv(lower,y)==b and mv(zip(*lower),x)==y and mv(a,x)==b, "习题 3.2 前代与回代")
    check(F(117,100)-F(108,100)**2==F(6,100)**2, "§3.2 问题 C 的精确主元")
    with localcontext() as ctx:
        ctx.prec = 3
        c,d = D("1.08"),D("1.17")
        check(d-c*c==0 and c.fma(-c,d).sqrt()==D("0.06"), "§3.2 乘积舍入与融合乘减")

    # 逐格遍历可更新的位置，另用带宽公式核对含边界在内的计数。
    for n in range(3,33):
        for p,q in [(0,1),(1,0),(1,1),(1,2),(2,1),(n-1,n-1)]:
            cost = 0
            for k in range(n):
                for i in range(k+1,min(n,k+p+1)):
                    cost += 1
                    for j in range(k+1,min(n,k+q+1)):
                        check(-p<=j-i<=q, "§3.3 带外填充")
                        cost += 2
            check(cost==sum(min(m,p)*(1+2*min(m,q)) for m in range(1,n)), "§3.3 带状消元计数")
            if p==q==1:
                check(cost==3*(n-1) and cost+2*(n-1)+1+3*(n-1)==8*n-7, "追赶法运算量")
            if (n,p,q)==(10,1,2):
                check(cost==43 and sum(-p<=j-i<=q for i in range(n) for j in range(n))==36,
                      "§3.3 十阶矩阵的带内位置与计算量")

        # 分别从两端固定、两端自由的对角元出发，核对末主元。
        for end in (2,1):
            diagonal = [end]+[2]*(n-2)+[end]
            pivots = [F(end)]
            for d in diagonal[1:]:
                pivots.append(d-1/pivots[-1])
            if end==2:
                check(pivots==[F(i+1,i) for i in range(1,n+1)] and math.prod(pivots)==n+1,
                      f"习题 3.3 主元与行列式 n={n}")
            else:
                check(diagonal==[2-(i==0)-(i==n-1) for i in range(n)] and pivots==[1]*(n-1)+[0],
                      f"定理 3.6 与习题 3.5 的零行和反例 n={n}")

        # 每个向量是 (n+1) 倍的逆矩阵列。差分核对列，累加核对行。
        N = n+1
        sums = [0]*n
        for k in range(1,N):
            column = [min(i,k)*(N-max(i,k)) for i in range(1,N)]
            check(difference(column)==[N*(i==k) for i in range(1,N)], f"习题 3.4 n={n} 第 {k} 列")
            sums = [a+b for a,b in zip(sums,column)]
        check(all(2*s==N*i*(N-i) for i,s in enumerate(sums,1)), "习题 3.4 行和")
        expected = F(N*N,2) if n%2 else F(n*(n+2),2)
        check(F(4*max(sums),N)==expected, f"习题 3.4 无穷范数条件数 n={n}")

    # 习题 3.8 不跳过原为零的带内位置。消元时下三角原位保存乘子。
    a = [[4,1,0,1],[1,4,1,0],[0,1,4,1],[1,0,1,4]]
    lu = [list(map(F,row)) for row in a]
    for k in range(3):
        for i in range(k+1,4):
            lu[i][k] /= lu[k][k]
            for j in range(k+1,4):
                lu[i][j] -= lu[i][k]*lu[k][j]
    check((lu[1][3],lu[3][1])==(F(-1,4),F(-1,15)), "习题 3.8 带内填充")
    print("§3.1–3.5 已核对点载荷、平方根分解、舍入、带内填充与 3–32 阶的主元、计数、逆和条件数。")


def nonlinear_systems(verify_text):
    # 独立地按两步闭式求平方坐标。奇、偶两列都从有理数出发。
    def coordinate(k, y0=Fraction(3,10)):
        t = Fraction(5,21)**(k//2)
        u = Fraction(3,4) - t/2
        v = Fraction(1,4) + (y0*y0-Fraction(1,4))*t
        if k%2:
            u,v = 1-v,(9-5*u)/21
        return tuple((D(a.numerator)/a.denominator).sqrt() for a in (u,v))

    def table(section, expected):
        if not verify_text:
            return
        lines = (NOTES/f"ch04-s{section}.md").read_text(encoding="utf-8").splitlines()
        actual = [tuple(map(cell,line.strip().strip("|").split("|"))) for line in lines
                  if re.match(r"^\|\s*\$?\d",line)]
        check(actual==expected,f"§4.{section} 数表与独立复算结果不符：{actual}，预期 {expected}")

    points = [coordinate(k) for k in range(51)]
    table(2,[(k, fixed(x,15),fixed(y,15)) for k,(x,y) in enumerate(points[:16])])
    check(points[1][1]>D("0.6") and fixed(points[15][1],5)==D("0.50001"),"例 4.4 越界及舍入")
    exact = (D(3).sqrt()/2,D("0.5"))
    rounded = lambda pair: tuple(fixed(c,15) for c in pair)
    check(rounded(points[48])!=rounded(exact) and rounded(points[49])==rounded(exact),
          "表 4.1 第 48、49 步的舍入区间")
    for start,q,n in [(0,D(3).sqrt()/2,249),(2,D("0.75"),119)]:
        d = max(abs(x-y) for x,y in zip(points[start+1],points[start]))
        bound = q**(n-start)*d/(1-q)
        check(bound<D("1e-15")<=bound/q,"式 (4.6) 对应步数")
    altered = [coordinate(k,Fraction(5033165,16777216)) for k in range(16)]
    check(fixed(altered[1][0],15)==D("0.953939197667987") and
          all(pts[k%2]==altered[k][k%2] for k,pts in enumerate(points[:16])),
          "表 4.1 初值舍入后扰动传播的方向")
    # 沿虚轴分区二分，与迭代吸引域着色的算法无关。
    rows = []
    for m in (1,2,3,10,100):
        T = (2*m+.5)*math.pi
        a,b = 2*m*math.pi,T
        for _ in range(60):
            y = (a+b)/2
            if y/math.tan(y)-math.log(y/math.sin(y))-2>0:
                a = y
            else:
                b = y
        x = math.log(y/math.sin(y))
        check(abs(math.exp(x)*math.cos(y)-x-2)<1.e-9,"非实根的实部方程")
        eta = math.hypot(x-math.log(T),y-T)
        rows.append((m,fixed(D(str(x)),8),fixed(D(str(y)),8),
                     fixed(D(str(T*eta/(math.log(T)+2))),6)))
    table(5,rows)
    print("第四章已核对例 4.4 的 16 行数表、步数与初值舍入，及习题 4.9 的五个非实根。")


def example45(verify_text):
    # 例 4.5：先消去 x 方向的增量，用有理数解二维方程，回代检验原三行。
    def f(x,y,z):
        return x*x+y*y+z*z-1, 2*x*x+y*y-4*z, 3*x*x-4*y+z*z

    def decimal(u):
        return D(u.numerator)/u.denominator

    x = y = z = Fraction(1,2)
    rows = []
    for k in range(6):
        r,s,t = f(x,y,z)
        rows.append((k, *(fixed(decimal(u),9) for u in (x,y,z)),
                     sig(decimal(max(map(abs,(r,s,t)))),4)))
        if k == 5:
            break
        a,b,c,d = 2*y,4*z+4,6*y+4,4*z
        h,j = s-2*r,t-3*r
        dy,dz = (d*h-b*j)/(a*d-b*c),(a*j-c*h)/(a*d-b*c)
        dx = (-r-2*y*dy-2*z*dz)/(2*x)
        check(2*x*dx+2*y*dy+2*z*dz == -r and
              4*x*dx+2*y*dy-4*dz == -s and
              6*x*dx-4*dy+2*z*dz == -t, f"例 4.5 第 {k+1} 次增量")
        x,y,z = x+dx,y+dy,z+dz
    printed = f(*map(D,("0.78521","0.49662","0.36992")))
    check(tuple(a*10**5 for a in printed) == tuple(map(D,("2.69749","6.09126","2.50387"))),
          "例 4.5 教材第 123 页印出坐标的残差")
    for y,sign in [(Fraction("0.49661139"),-1),(Fraction("0.49661140"),1)]:
        z = (2*y*y+4*y-1)/4
        check(sign*(y*y+2*z*z+4*z-2)>0 and Fraction("0.36992282")<z<Fraction("0.36992285")
              and Fraction("0.78519692")**2<1-y*y-z*z<Fraction("0.78519694")**2,
              "例 4.5 一元消去后的根区间")
    if verify_text:
        data = (NOTES/"ch04-s3.md").read_text(encoding="utf-8").splitlines()
        actual = [tuple(map(cell, line.strip().strip("|").split("|"))) for line in data
                  if re.match(r"^\|\s*\$?\d",line)]
        check(actual==rows,f"例 4.5：数表为 {actual}，有理数复算为 {rows}")
    print("例 4.5 已复算 6 行数值、投影根区间与教材第 123 页残差。")



def rounded_roots(verify_text):
    # Integer polynomial prod(3t-3j-1), ascending powers.
    c=[1]
    for j in range(1,17):
        c=[3*x-(3*j+1)*y for x,y in zip([0]+c,c+[0])]
    q=[Fraction(sig(D(x)/3**16,10)) for x in c]
    check(q[-3:]==[Fraction('9193.333333'),Fraction('-141.3333333'),1],"例 5.1 前三项")
    if not verify_text:
        return
    table=(NOTES/'ch05-s2.md').read_text()
    centers=[(Fraction(a),Fraction(b)) for a,b in re.findall(
        r'^\| \$([\d.]+)\$ \| \$([\d.]+)\$ \|$',table,re.M)]
    centers.extend([(x,-y) for x,y in centers if y])
    r=Fraction(1,10**9)
    check(len(centers)==16 and sum(y==0 for x,y in centers)==6,"例 5.1 根数")
    for i,(x,y) in enumerate(centers):
        check(all((x-a)**2+(y-b)**2>4*r*r for a,b in centers[:i]),"例 5.1 圆盘分离")
        # Shift q to the center by exact complex Horner arithmetic.
        pairs=[(q[-1],0)]
        for a in reversed(q[:-1]):
            pairs=[(u*x-v*y+h,u*y+v*x+k)
                   for (u,v),(h,k) in zip(pairs+[(0,0)],[(a,0)]+pairs)]
        bound=[abs(u)+abs(v) for u,v in pairs]
        B=max(map(abs,pairs[1]))
        K=sum(j*bound[j]*r**(j-1) for j in range(2,17))
        check(bound[0]<Fraction(73,1000)*B*r and K<7*r*B,
              f"例 5.1 收缩界，第 {i+1} 个圆盘")
    print("例 5.1 已用有理数核对 16 个互不相交的根圆盘及压缩常数。")


def symmetric_spectra(verify_text):
    A=[[4,1,2,1,2],[1,3,0,-3,4],[2,0,1,2,2],[1,-3,2,4,1],[2,4,2,1,1]]
    def dot(x,y):
        return sum(a*b for a,b in zip(x,y))
    def tridiagonal(M):
        # Recover both diagonals independently, without square roots.
        old=[0]*len(M)
        w=[Fraction(1)]+old[1:]
        a,b2=[],[]
        for j in range(len(M)):
            y=[dot(row,w) for row in M]
            a.append(dot(y,w)/dot(w,w))
            beta=dot(w,w)/dot(old,old) if j else 0
            b2.append(beta)
            old,w=w,[v-a[-1]*u-beta*t for v,u,t in zip(y,w,old)]
        check(not any(w),"三项递推终止")
        return a,b2
    a,b=tridiagonal(A)
    check(a==[4,Fraction(53,10),Fraction(97,1710),Fraction(20485,3933),Fraction(-36,23)]
          and b==[0,10,Fraction(171,100),Fraction(155480,29241),Fraction(6156,529)],"例 5.6")
    check(tridiagonal([[2,1,2,2],[1,-7,6,5],[2,6,2,-5],[2,5,-5,1]])==
          ([2,1,-11,6],[0,9,25,9]),"习题 5.2")
    def decimal(x):
        return D(x.numerator)/D(x.denominator)
    def count(a,b,t):
        prev,cur=0,1
        sign,total=1,0
        for i,(d,e) in enumerate(zip(a,b)):
            prev,cur=cur,(d-t)*cur-e*prev
            if not cur and i==len(a)-1:
                break
            s=(1 if cur>0 else -1) if cur else sign
            total+=s==sign
            sign=s
        return total
    # Compare all four jumps with the exact spectrum of (5.32).
    u,v=[3,-1,1,1],[0,1,4,1]
    for i in range(-128,129):
        t=D(i)/32
        check(count(u,v,t)==sum(x>t for x in (-D(6).sqrt(),2-D(2).sqrt(),D(6).sqrt(),2+D(2).sqrt())),
              f"例 5.7 阈值 {t}")
    check(count([2],[0],2)==0 and count([1,1,1],[0,1,1],1)==1,"施图姆零项")
    def bisect(a,b,H,j,n,places):
        lo,hi=-H,H
        rows=[]
        for k in range(1,n+1):
            t=(lo+hi)/2
            s=count(a,b,t)
            rows.append((k,fixed(t,places),s))
            if s>=j:
                lo=t
            else:
                hi=t
        return rows,lo,hi
    rows,lo,hi=bisect(u,v,D(4),2,18,16)
    check(lo<D(6).sqrt()<hi and fixed(lo,3)==fixed(hi,3)==D("2.449"),"例 5.7 正确舍入")
    a,b=list(map(decimal,a)),list(map(decimal,b))
    H=max(abs(x)+y.sqrt()+z.sqrt() for x,y,z in zip(a,b,b[1:]+[D(0)]))
    table,lo,hi=bisect(a,b,H,1,15,8)
    check(fixed(lo,3)==fixed(hi,3)==D("8.094") and table[-1][-1]==1
          and bisect(a,b,D("10.926"),1,15,16)[0][-1][-1]==0,"表 5.2 起点精度")
    if verify_text:
        lines=(NOTES/"ch05-s6.md").read_text().splitlines()
        actual=[tuple(map(cell,line.strip().strip("|").split("|"))) for line in lines
                if re.match(r"^\|\s*\$\d",line)]
        check(actual==rows+table,"例 5.7、5.8 的精确中点与计数")
    P=lambda x: (((40000*x-120000)*x-523300)*x+1081380)*x+1459321
    check(D('-1.13')<P(D('-1.009110'))<D('-1.12') and
          D('.48')<P(D('-1.009109'))<D('.49'),"例 5.5 孤立特征值")
    print("例 5.5—5.8、习题 5.2、257 个阈值与 33 行二分数据已复算。")


def jacobi_table(verify_text):
    # Recompute table 5.1 with Decimal and explicit orthogonal products.
    A=[[4,1,2,1,2],[1,3,0,-3,4],[2,0,1,2,2],[1,-3,2,4,1],[2,4,2,1,1]]
    def multiply(X,Y):
        return [[sum(x*y for x,y in zip(row,col)) for col in zip(*Y)] for row in X]
    pairs=[(i,j) for i in range(5) for j in range(i+1,5)]
    B=[list(map(D,row)) for row in A]
    U=[[D(i==j) for j in range(5)] for i in range(5)]
    rows=[]
    for k in range(5):
        diagonal=sum(B[i][i]**2 for i in range(5))
        L=2*sum(B[i][j]**2 for i,j in pairs)
        m=max(abs(B[i][j]) for i,j in pairs)
        check(abs(diagonal+L-131)<D("1e-85"),"表 5.1 平方和")
        rows.append((k,fixed(diagonal,3),fixed(L,8) if k<3 else sig(L,7),
                     fixed(m,6) if k<3 else sig(m,7)))
        if k==3:
            u=[row[0] for row in U]
            residual=sum((sum(x*y for x,y in zip(row,u))-B[0][0]*v)**2
                         for row,v in zip(A,u)).sqrt()
            check(sig(residual,3)==D("3.77e-6"),"例 5.3 向量残差")
        if k==4:
            break
        for p,q in pairs:
            b=B[p][q]
            if b==0:
                continue
            d=(B[q][q]-B[p][p])/2
            z=(d*d+b*b).sqrt()
            t=D(1) if not d else (z.copy_sign(d)-d)/b
            c=1/(1+t*t).sqrt()
            R=[[D(i==j) for j in range(5)] for i in range(5)]
            R[p][p]=R[q][q]=c
            R[p][q],R[q][p]=c*t,-c*t
            B=multiply(list(zip(*R)),multiply(B,R))
            U=multiply(U,R)
    if verify_text:
        lines=(NOTES/"ch05-s3.md").read_text().splitlines()
        actual=[tuple(map(cell,line.strip().strip("|").split("|"))) for line in lines
                if re.match(r"^\|\s*\$\d",line)]
        check(actual==rows,f"表 5.1 复算为 {rows}")
    print("例 5.3 已用高精度正交乘积核对五行数表和第三轮第一列的残差。")


def shifted_spectra(verify_text):
    # 从例 5.6 的精确数据出发。按列恢复 Q，使反迭代可以在原坐标独立复核。
    A=[[4,1,2,1,2],[1,3,0,-3,4],[2,0,1,2,2],[1,-3,2,4,1],[2,4,2,1,1]]
    a=[D(4),D(53)/10,D(97)/1710,D(20485)/3933,-D(36)/23]
    b=[-D(10).sqrt(),-3*D(19).sqrt()/10,26*D(230).sqrt()/171,-18*D(19).sqrt()/23]
    T=[[a[i] if i==j else b[min(i,j)] if abs(i-j)==1 else D(0)
        for j in range(5)] for i in range(5)]
    def dot(x,y):
        return sum(s*t for s,t in zip(x,y))
    def apply(M,x):
        return [dot(row,x) for row in M]
    def length(x):
        return dot(x,x).sqrt()
    def residual(M,x,mu):
        return length([s-mu*t for s,t in zip(apply(M,x),x)])
    def quotient(M,x):
        return dot(apply(M,x),x)/dot(x,x)
    columns=[[D(i==0) for i in range(5)]]
    for j in range(4):
        q=columns[j]
        old=columns[j-1] if j else [D(0)]*5
        columns.append([(v-a[j]*u-b[j-1]*w)/b[j]
                        for v,u,w in zip(apply(A,q),q,old)])
    Q=list(zip(*columns))
    check(all(abs(dot(x,y)-(i==j))<D('1e-85') and abs(dot(x,apply(A,y))-T[i][j])<D('1e-85')
              for i,x in enumerate(columns) for j,y in enumerate(columns)),"例 5.6 正交基与三对角化")

    # 在整个移位矩阵上旋转各行和各列，不假设第二条上副对角线为零。
    def step(M):
        n=len(M)
        mu=M[-1][-1]
        R=[[v-mu*(i==j) for j,v in enumerate(row)] for i,row in enumerate(M)]
        rotations=[]
        for p in range(n-1):
            x,y=R[p][p],R[p+1][p]
            r=length([x,y])
            c,s=(x/r,y/r) if r else (D(1),D(0))
            rotations.append((c,s))
            for j in range(n):
                x,y=R[p][j],R[p+1][j]
                R[p][j],R[p+1][j]=c*x+s*y,c*y-s*x
        for p,(c,s) in enumerate(rotations):
            for row in R:
                x,y=row[p],row[p+1]
                row[p],row[p+1]=c*x+s*y,c*y-s*x
        for i in range(n):
            R[i][i]+=mu
        check(all(abs(R[i][j]-R[j][i])<D("1e-85") and
                  (abs(i-j)<=1 or abs(R[i][j])<D("1e-85"))
                  for i in range(n) for j in range(n)),"例 5.9 换序后的对称性与带宽")
        return R
    M,rows,values,total=T,[],[],D(0)
    for n,steps in [(5,6),(4,1),(3,2)]:
        for k in range(steps+1):
            d,e=M[-1][-1],M[-1][-2]
            rows.append((n,k,fixed(d,12),fixed(e,12)))
            check((abs(e)<D('1e-7'))==(k==steps),f"例 5.9 第 {n} 阶块第 {k} 步分块判据")
            if k<steps:
                M=step(M)
        values.append(d)
        total+=abs(e)
        M=[row[:-1] for row in M[:-1]]
    center=(M[0][0]+M[1][1])/2
    radius=length([M[0][0]-center,M[0][1]])
    values.extend((center-radius,center+radius))
    check(total<D("5.36e-8") and [fixed(x,6) for x in values]==
          list(map(D,["-3.282417","-0.671121","1.689573","7.170259","8.093705"])),
          "例 5.9 分块扰动与五个特征值")
    if verify_text:
        compare(7,rows,5)

    # 例 5.10：先检查印出的两组坐标究竟满足哪个特征方程。
    u=[D(x)/10000 for x in (-249,-5952,-1920,-2885,7246)]
    v=[D(x)/10000 for x in (-249,-574,-3164,4256,8455)]
    theta=D("8.094")
    check(fixed(length([x-y for x,y in zip(apply(Q,v),u)]),6)==D("0.000033"),
          "例 5.10 两组教材坐标的变换")
    for M,x,large,small,rho in [(A,u,"11.37656","0.000504","-3.28241665"),
                                (T,v,"11.37658","0.000270","-3.28241667")]:
        check(fixed(residual(M,x,theta),5)==D(large) and
              fixed(residual(M,x,D("-3.2824")),6)==D(small) and fixed(quotient(M,x),8)==D(rho),
              "例 5.10 教材向量的两个残差与实际瑞利商")

    # 分解固定的移位三对角矩阵，反复对不同的右端项做前代与回代。
    pivots=[a[0]-theta]
    factors=[]
    for d,e in zip(a[1:],b):
        factors.append(e/pivots[-1])
        pivots.append(d-theta-e*factors[-1])
    v=[1/D(5).sqrt()]*5
    rows=[]
    for k in range(1,5):
        w=v[:]
        for i,m in enumerate(factors):
            w[i+1]-=m*w[i]
        w[-1]/=pivots[-1]
        for i in reversed(range(4)):
            w[i]=(w[i]-b[i]*w[i+1])/pivots[i]
        scale=length(w)
        v=[x/scale for x in w]
        rho=quotient(T,v)
        eta=residual(T,v,rho)
        rows.append((k,fixed(v[0],8),fixed(rho,12),sig(eta,4)))
        check((eta<D("1e-12"))==(k==4) and abs(residual(A,apply(Q,v),rho)-eta)<D("1e-85"),
              f"例 5.10 第 {k} 步的停止准则与原坐标残差")
    check([fixed(t,8) for t in v+apply(Q,v)]==list(map(D,[
          ".57239722","-.74099292",".19885502",".27287343","-.09637270",
          ".57239722",".50276580",".33594382",".06972006",".54942591"]))
          and fixed(residual(A,apply(Q,v),theta),6)==D("0.000295"),"例 5.10 第四步的两组向量")
    if verify_text:
        compare(8,rows,5)
    print("例 5.9、5.10 已复算 12 行移位 QR、4 行反迭代和两组教材坐标的误配。")


def spectral_errors(verify_text):
    # 例 5.11：直接按行列式展开，高精度二分后另用分数隔离每个舍入区间。
    def determinant(x,r):
        one=type(x)(1)
        return (x-1)*((x-r)*(x-one/5)-one/16)-(x-one/5)/4-r/4-r*r*(x-r)
    def spectrum(r,places):
        r0=D(r.numerator)/r.denominator
        roots=[]
        for i,(lo,hi,p) in enumerate(zip(["0","0.01","1"],["0.01","1","2"],places)):
            z=root(lambda x: determinant(x,r0),lo,hi)
            mid=Fraction(fixed(z,p))
            h=Fraction(1,2*10**p)
            check(Fraction(lo)<mid-h<mid+h<Fraction(hi) and
                  (-1)**i*determinant(mid-h,r)<0<(-1)**i*determinant(mid+h,r),
                  f"例 5.11 第 {i+1} 个根的有理数隔离")
            roots.append(z)
        return roots
    L=spectrum(Fraction(1,3),[12]*3)
    U=spectrum(Fraction("0.3333"),[12]*3)
    places=[12,10,9]
    V=spectrum(Fraction("0.33333333"),places)
    check([fixed(z,p) for z,p in zip(V,places)]==
          list(map(D,[".002687338072",".1223270673","1.408318925"])),"例 5.11 教材的八位小数输入")
    delta=[x-y for x,y in zip(L,U)]
    check(max(map(abs,delta))<D("3.3e-5")<D(1)/30000<D("3.34e-5") and
          [fixed(z*10**5,5) for z in delta]==list(map(D,["2.28464","-1.43874","2.48743"])) and
          fixed(100*delta[0]/L[0],3)==D(".850") and fixed(100*delta[2]/L[2],5)==D(".00177"),
          "例 5.11 扰动上界、绝对与相对变化")
    if verify_text:
        compare(10,[(i,fixed(x,12),fixed(y,12)) for i,(x,y) in enumerate(zip(L,U),1)],5)

    # 习题 5.10：正数归一化不改变方向与瑞利商。
    x,y=Fraction(1),Fraction(1)
    for k,(a,b) in enumerate([(2,5),(10,19)],1):
        x,y=y/2,(2*x+3*y)/4
        check(x>0 and x*b==y*a,f"习题 5.10 第 {k} 步的方向")
    u,v=2*x+2*y,2*x+5*y
    rho=(x*u+y*v)/(x*x+y*y)
    eta=abs(x*v-y*u)/(x*x+y*y)
    norm=(D((x*x+y*y).numerator)/(x*x+y*y).denominator).sqrt()
    components=[D(z.numerator)/z.denominator/norm for z in (x,y)]
    errors=[100*abs(z*D(5).sqrt()/j-1) for j,z in enumerate(components,1)]
    check([fixed(z,6) for z in components]==[D(".465746"),D(".884918")] and
          [fixed(z,2) for z in errors]==[D("4.14"),D("1.06")] and
          (2*x-y)/(x+2*y)==Fraction(1,48),"习题 5.10 单位向量分量误差与夹角")
    check(rho==Fraction(2765,461) and (6-rho)/6==Fraction(1,2766) and
          eta==Fraction(48,461) and eta**2/(rho-1)==6-rho,"习题 5.10 与 §5.11.4 误差等号")
    K,t=D(1000),D("1e-4")
    d=root(lambda z:z*(z+1)-K*t,0,1)
    gamma=K/(1+K*K).sqrt()
    check(fixed(d,6)==D(".091608") and fixed(d/t,0)==916 and
          d<=t*((1+gamma)/(1-gamma)).sqrt()<=D(".20000005"),"§5.11 非对称扰动与条件数")
    print("例 5.11 已验证 9 个有理数隔离区间，核对习题 5.10 与 §5.11 的放大倍数及等号。")



def interpolation(verify_text):
    # In t=x², approximate the rational function on each cell by evaluating
    # the original interpolation problem with Neville's scheme. Isolate the
    # unique maximum by ternary search, independently of the log derivative.
    source = "0.65 0.44 0.61 1.04 1.92 3.66 7.15 14.25 28.74 58.59 121.02 252.78"
    rows=[]
    for m,book in enumerate(map(D,source.split()),1):
        nodes=[(D(5)*j/m)**2 for j in range(m+1)]
        values=[1/(1+t) for t in nodes]
        def error(t):
            p=values.copy()
            for j in range(1,len(nodes)):
                for k in range(len(nodes)-j):
                    a,b=nodes[k],nodes[k+j]
                    p[k]=((t-a)*p[k+1]+(b-t)*p[k])/(b-a)
            return abs(1/(1+t)-p[0])
        peaks=[]
        for lo,hi in zip(nodes,nodes[1:]):
            for _ in range(72):
                u,v=(2*lo+hi)/3,(lo+2*hi)/3
                if error(u)<error(v):lo=u
                else:hi=v
            t=(lo+hi)/2
            check(fixed(lo.sqrt(),6)==fixed(hi.sqrt(),6),"表 6.1 极值点舍入")
            peaks.append((error(t),t.sqrt()))
        maximum,x=max(peaks)
        rows.append((2*m,book,fixed(x,6),fixed(maximum,6)))
    if verify_text:
        compare(3,rows,6)
    check(rows[9][3]==D("59.822309"),"表 6.1，20 次插值")
    check(fixed((6+3*D(1).exp()-D(-1).exp())/8,6)==D("1.723371"),"例 6.1")
    # Six-point interpolation of sin(x). Pi < 22/7 is enough.
    check(Fraction(225,math.factorial(6))*Fraction(22,7*16)**6<Fraction(2,100000),"习题 6.8")
    for n in range(1,25):
        product=math.prod(Fraction(2*i-1,n) for i in range(n+1))
        check(product==-Fraction(math.factorial(2*n),2**n*n**(n+1)*math.factorial(n)),"习题 6.4")
    for a in map(Fraction,[-3,1,2]):
        for j in range(-3,10):
            x=Fraction(j,7)
            p=3*a*a*x**3-2*a**3*x*x
            check(x**5-p==x**2*(x-a)**2*(x+2*a),"习题 6.10")
    # Use perturbed samples, not the bound, to check all six rows of §6.5.6.
    eps=D("1e-9")
    opt=root(lambda h:h**3-3*eps,0,1)
    f=lambda t:t+t**3/6
    expected=[]
    for h in [D(".1"),D(".01"),opt,D(".001"),D(".0001"),D(".000001")]:
        exact=(f(h)-f(-h))/(2*h)-1
        observed=((f(h)+eps)-(f(-h)-eps))/(2*h)-1
        check(abs(observed-(h*h/6+eps/h))<D("1e-89"),"中心差分误差")
        expected.append([sig(t,7) for t in (h,exact,observed-exact,observed)])
    if verify_text:
        table=(NOTES/"ch06-s5.md").read_text().split("| $h$ | $T$ | $R$ | $E(h)$ |")[1].split("\n\n")[0]
        def number(raw):
            s=raw.strip(" $")
            if s=="h_*":return sig(opt,7)
            if s.startswith("10^"):return D(10)**int(s[4:-1])
            return cell(s)
        check([[number(t) for t in row.split("|")[1:-1]] for row in table.splitlines()[2:]]==expected,
              "§6.5.6 两次含误差读数的实验表")
    print("第六章用内维尔递推与三分法复算 78 个局部峰值，核对 12 行最大误差和 6 行中心差分。")


def quadrature(verify_text):
    """Newton–Cotes by moment matching, Romberg by interpolation at zero."""
    F = Fraction
    def dec(q):
        return D(q.numerator)/D(q.denominator)

    # Solve the moment equations by exact elimination instead of integrating
    # cardinal polynomials. The unknowns are normalized weights on [-1,1].
    table = []
    for n in range(1,16):
        x = [F(2*j-n,n) for j in range(n+1)]
        a = [[u**k for u in x]+[F(int(k%2==0),k+1)] for k in range(n+1)]
        for k in range(n+1):
            p = next(i for i in range(k,n+1) if a[i][k])
            a[p],a[k] = a[k],a[p]
            a[k] = [v/a[k][k] for v in a[k]]
            for i in range(n+1):
                if i!=k:
                    a[i] = [v-a[i][k]*w for v,w in zip(a[i],a[k])]
        w = [row[-1] for row in a]
        check(w==w[::-1] and sum(w)==1, "习题 7.1")
        if n<=9:
            check([j for j,v in enumerate(w) if v<0]==([2,4,6] if n==8 else []), "§7.4 负权")
        if n==8:
            check(sum(map(abs,w))==F(6857,4725) and w[4]==-F(454,2835), "§7.2 九点权重")
        y = [1/(1+25*u*u) for u in x]
        value = 10*sum(v*t for v,t in zip(w,y))
        trap = F(10,n)*(sum(y)-(y[0]+y[-1])/2)
        if n==12:
            check(value==-F(8823449091740,28195651985501), "表 7.1 负面积")
        table.append((n,fixed(dec(value),5),fixed(dec(value),8),
                      fixed(dec(sum(map(abs,w))),6),fixed(dec(trap),6)))
    if verify_text:
        compare(4,table,7)

    # Outer nodes in exercise 7.7, the endpoint slopes of 7.11 and
    # Euler–Maclaurin coefficients from zero-mean antiderivatives.
    for k in range(5):
        e = F(1,k+1) - F(-(-1)**k+13*0**k+13-2**k,24)
        check(e==(F(11,30) if k==4 else 0), "习题 7.7")
    for k in range(5):
        moment = F(1+(-1)**k,k+1)
        slope = k*(1-(-1)**(k-1)) if k else 0
        rem = moment-(1+(-1)**k)+F(slope,3)
        check(rem==(F(16,15) if k==4 else 0), "习题 7.11")
    q = [F(0),F(-1)]
    cs = []
    for degree in range(2,14):
        q = [F(0)]+[v/(k+1) for k,v in enumerate(q)]
        if degree%2==0:
            q[0] = -sum(v/(k+1) for k,v in enumerate(q))
            cs.append(sum(q)/2**degree)
        else:
            check(sum(q)==0, "定义 7.3 奇次边界")
    check(cs==[F(-1,12),F(1,720),F(-1,30240),F(1,1209600),
               F(-1,47900160),F(691,1307674368000)], "注 7.1")
    for m in [1,2,3,4,8,16,32]:
        x = [F(i,m) for i in range(m+1)]
        t = sum(u**2*(1-u)**2 for u in x)/m
        check(F(1,30)-t==F(1,30*m**4), "习题 7.9 反例")

    def interpolate(t,k):
        z = [F(1,4**j) for j in range(k+1)]
        return sum(v*dec(math.prod(b/(b-a) for b in z if b!=a)) for v,a in zip(t,z))

    expected, ratios = [], []
    for mode in range(2):
        def integrand(x):
            return (-2*x).exp()/(1+4*x) if mode==0 else x**(D(1)/3)
        ns = [4,8,16,32,64]
        ts = [(sum(integrand(D(j)/m) for j in range(1,m))+
               (integrand(D(0))+integrand(D(1)))/2)/m for m in ns]
        for i,m in enumerate(ns):
            expected.append([m]+[fixed(interpolate(ts[i:],k),9) for k in range(5-i)])
        for i in range(3):
            def ratio(a,b,c):
                return (a-b)/(b-c)
            t = ts[i:i+3]
            r = ratio(*t)
            row = [ns[i],fixed(ratio(*(fixed(v,6) for v in t)),6),fixed(r,6)]
            if mode:
                row.append(fixed(r.ln()/D(2).ln(),6))
            ratios.append(row)
    if verify_text:
        s = (NOTES/"ch07-s7.md").read_text()
        rows = [[cell(v) for v in line.split('|') if v.strip()]
                for line in s.splitlines() if re.match(r'^\| \d+',line)]
        check(rows==expected+ratios, "表 7.3、7.4 及习题 7.9、7.10 复算")

    # Bound Simpson's sum by replacing exp(-2x) at each node with
    # exact rational Taylor bounds. The positive weights preserve order.
    n = 1024
    lo = hi = F(0)
    for i in range(n+1):
        x = F(i,n)
        term = s = F(1)
        for j in range(1,26):
            term *= -2*x/j
            s += term
        weight = F(1 if i in (0,n) else 2+2*(i%2),3*n)/(1+4*x)
        lo += weight*s
        hi += weight*(s-term)
    check(F("0.22045821936150")<lo<hi<F("0.22045821936152"), "§7.7 独立辛普森和")
    error = F(10240,180*n**4)
    check(F("0.22045821930")<lo-error<hi+error<F("0.22045821942"), "§7.7 独立积分界")
    print("第七章核对 15 组权重、6 个端点系数、30 格外推值与 6 行误差比，用有理数独立夹住表 7.3 的积分。")


def minimax(verify_text):
    """Use divided differences and an independent rational error certificate."""
    F = Fraction
    e = D(1).exp()
    d = (e-1).ln()
    # Integer polynomial arithmetic for Table 8.1.
    table = []
    prev, cur = [0], [1]
    for n in range(7):
        parts = []
        for j,c in reversed(list(enumerate(cur))):
            if c:
                factor = "" if abs(c)==1 and j else str(abs(c))
                parts.append(("+" if c>0 else "-")+factor+("x" if j else "")+
                             ("^"+str(j) if j>1 else ""))
        table.append(f"| $T_{n}$ | $"+ "".join(parts).lstrip("+")+"$ |")
        if n==0:
            prev,cur = [1],[0,1]
        else:
            prev,cur = cur,[2*x-y for x,y in zip([0]+cur,prev+[0,0])]

    # Interpolate by Newton differences at the five exact mapped zeros of T5.
    r = D(5).sqrt()
    radii = [((5+s*r)/8).sqrt()/2 for s in (1,-1)]
    nodes = [D('.5')+z for z in [-radii[0],-radii[1],0,*reversed(radii)]]
    c = [(2*x).exp() for x in nodes]
    for k in range(1,5):
        for j in range(4,k-1,-1):
            c[j] = (c[j]-c[j-1])/(nodes[j]-nodes[j-k])

    def residual(x, derivative=False):
        value, slope = c[-1], D(0)
        for j in range(3,-1,-1):
            slope = slope*(x-nodes[j])+value
            value = value*(x-nodes[j])+c[j]
        return (2*(2*x).exp()-slope) if derivative else (2*x).exp()-value

    locations = [D(0)]+[root(lambda x: residual(x,True),a,b)
                        for a,b in zip(nodes,nodes[1:])]+[D(1)]
    # Certify a narrow interval for E4 without relying on Remez convergence.
    w = list(map(F,["1.001485996604684","1.930266986262560","2.519655884907139",
                    "0.015726975663928","1.920434258887655"]))
    centres = [F(i,10**9) for i in (0,101161667,360422050,669529034,910268160,10**9)]
    E = F("0.001485996604684")
    tol = F(1,10**15)
    radius = F(1,10**9)
    remainder = F(8*2**29,math.factorial(29))

    def enclosure(x, derivative=False):
        taylor = sum((2*x)**j/math.factorial(j) for j in range(29))
        if derivative:
            a = 2*taylor-sum(j*w[j]*x**(j-1) for j in range(1,5))
            return a,a+2*remainder
        a = taylor-sum(coef*x**j for j,coef in enumerate(w))
        return a,a+remainder

    rows = []
    for i,(x,y) in enumerate(zip(locations,centres)):
        sign = (-1)**(i+1)
        lo,hi = enclosure(y)
        check(sign*E-tol<lo<=hi<sign*E+tol,"图 8.5 交错下界")
        if i in range(1,5):
            left,right = enclosure(y-radius,True),enclosure(y+radius,True)
            check(min(sign*z for z in left)>0 and max(sign*z for z in right)<0,
                  "图 8.5 驻点括区")
        rows.append((fixed(x,9),fixed(residual(x),9),D(y.numerator)/y.denominator,
                     fixed(D(sign*E.numerator)/E.denominator,9)))
    check(min(w)>0 and sum(k*(k-1)*w[k] for k in range(2,5))<32,"二阶导数界")
    check(F("0.00148599660468")<E-tol and E+tol+16*radius**2<F("0.00148599660469"),
          "最佳误差上下界")
    # Independent, high-precision sine/cosine series for Exercise 8.4.
    def trig(x, odd):
        v = term = x if odd else D(1)
        for j in range(2+odd,65,2):
            term *= -x*x/(j*(j-1))
            v += term
        return v
    sin1, s = trig(D(1),1),1-trig(D(1),0)
    t = root(lambda x:(1+x)*trig(x,0)-trig(x,1)-sin1,0,1)
    a = trig(t,0)
    u = root(lambda x:trig(x,1)-s,0,1)
    gap = (trig(u,0)-1+s*u)/2
    if verify_text:
        third = (NOTES/'ch08-s3.md').read_text()
        fourth = (NOTES/'ch08-s4.md').read_text()
        fifth = (NOTES/'ch08-s5.md').read_text()
        for val in (d,(1+(e-1)*(d-1))/2,t,a,a-sin1,gap,1+gap,s):
            check(str(fixed(val,12)) in third,"§8.3 直线及三角函数 "+str(val))
        check([l for l in fourth.splitlines() if l.startswith('| $T_')]==table,"表 8.1")
        compare(5,rows,chapter=8)
        for q in w:
            check(str(D(q.numerator)/q.denominator) in fifth,"图 8.5 证书系数")
        for val in ((1+e-2*e.sqrt())/4,(1+2*e-3*(D(2)/3).exp())/6,e*e/1920):
            check(str(fixed(val,9)) in fifth,"§8.5 误差 "+str(val))
    print("第八章核对表 8.1、图 8.5 的六对峰谷、最佳误差上下界及习题 8.4、8.6。")


def mean_square(verify_text):
    # Work in the monomial basis to check the orthogonal expansions independently.
    F = Fraction
    def inner(a,b,m):
        return sum(x*y*m[i+j] for i,x in enumerate(a) for j,y in enumerate(b))

    for k in range(-20,21):
        t = F(k,20)
        m = [F(2,i+1) if i%2==0 else 2*t/(i+2) for i in range(5)]
        r = [(3*t*t-5)/(15-5*t*t),-4*t/(15-5*t*t),1]
        check(all(inner(r,p,m)==0 for p in [[1],[0,1]]),"偏权直线残差")
        check(inner(r,r,m)>0,"偏权直线误差")

    m = [F(1,(j+1)**2) for j in range(5)]
    polynomials = [[1],[-F(1,4),1],[F(17,252),-F(5,7),1]]
    for j,p in enumerate(polynomials):
        check(all(inner(p,q,m)==0 for q in polynomials[:j]),"习题 9.1 的对数矩")
    check(inner(p,p,m)==F(647,226800),"对数权范数")
    m = [F(2,i+1) if i%2==0 else F(0) for i in range(7)]
    r = [0,-F(3,5),0,1]
    check(inner(r,r,m)==F(8,175),"习题 9.8")
    check(2*(1-F(3,2)+F(3,4))==F(1,2),"习题 9.10")

    def solve(m,b):
        rows = [m[i:i+len(b)]+[v] for i,v in enumerate(b)]
        for i,row in enumerate(rows):
            scale = row[i]
            check(scale>0,"正定矩阵主元")
            row[:] = [x/scale for x in row]
            for j,other in enumerate(rows):
                if i!=j:
                    other[:] = [x-other[i]*y for x,y in zip(other,row)]
        return [row[-1] for row in rows]

    e = D(1).exp()
    unif = [D(1)/(j+1) for j in range(9)]
    # Example 9.8, from the mixed moments of exp(x) and the energy identity.
    rhs = [e-1,D(1),e-2]
    p = solve(unif,rhs)
    norm = ((e*e-1)/2-inner(p,p,unif)).sqrt()
    check(fixed(norm,15)==D("0.005275930674892"),"例 9.8 范数")
    # Also integrate the square of the degree-32 Taylor residual over [0,1].
    r = [D(1)/math.factorial(i) for i in range(33)]
    for j,c in enumerate(p):
        r[j] -= c
    check(abs(inner(r,r,[D(1)/(j+1) for j in range(65)]).sqrt()-norm)<D(3)/math.factorial(33),
          "例 9.8 直接积分")
    print("例 9.8",fixed(norm,16))

    extrema=[]
    for weighted in (False,True):
        # Moments normalised to total mass 1. Taylor remainder <= 8*2^100/100!.
        m = [D(math.comb(2*j,j))/4**j if weighted else D(1)/(j+1) for j in range(104)]
        b = [sum(D(2)**i*m[i+j]/math.factorial(i) for i in range(100)) for j in range(5)]
        p = solve(m,b)
        check(max(abs(inner(p,[0]*j+[1],m)-b[j]) for j in range(5))<D('1e-90'),"四次投影矩")
        def err(x):
            return (2*x).exp()-sum(c*(x**j if j else 1) for j,c in enumerate(p))
        def deriv(x):
            return 2*(2*x).exp()-sum(j*p[j]*x**(j-1) for j in range(1,5))
        xs = [D(0)]+[root(deriv,D(a)/100,D(b)/100) for a,b in [(1,20),(21,49),(51,79),(80,99)]]+[D(1)]
        extrema.append([(fixed(x,9),fixed(err(x),9)) for x in xs])
        print("图",weighted,[fixed(c,15) for c in p],extrema[-1])
    if verify_text:
        check(str(fixed(norm,6)) in (NOTES/'ch09-s4.md').read_text(),"例 9.8 勘误")
        compare(5,[(*a,*b) for a,b in zip(*extrema)],chapter=9)
    print("第九章核对 41 组偏权投影、例 9.8、图 9.4 和 9.5 的十二个极值及习题。")


def gaussian(verify_text):
    """Check the moments independently, before rounding any printed entry."""
    F = Fraction
    for k in range(61):
        s = F(k,240)
        # Integrate powers by translating the origin to the midpoint.
        def pair(j):
            return sum(math.comb(j,2*i)*s**i/F(2)**(j-2*i) for i in range(j//2+1))
        check((F(1,3)-pair(2), F(1,4)-pair(3)) == (F(1,12)-s,F(3,2)*(F(1,12)-s)), "二三次误差")
        check((pair(2)==F(1,3))==(k==20), "唯一的高斯档位")
        if k==20:
            check(F(1,5)-pair(4)==F(1,180), "首个失准矩")
    # Use x^2 = -p x - q at both roots, instead of evaluating radicals.
    for p,q,m,error in [(F(-1), F(1,6), [F(1,j+1) for j in range(5)], F(1,180)),
                       (F(-5,7), F(17,252), [F(1,(j+1)**2) for j in range(5)], F(647,226800))]:
        discrete=m[:2]
        for j in range(2,5):
            discrete.append(-p*discrete[-1]-q*discrete[-2])
        check(discrete[:4]==m[:4] and m[4]-discrete[4]==error, "单位权与对数权")
    t=D(106).sqrt()
    for j in range(4):
        val=sum((D(1)/2-sign*9/(4*t))*((15+sign*t)/42)**j for sign in (-1,1))
        check(abs(val-D(1)/(j+1)**2)<D("1e-90"), "对数权节点和系数")
    check((F(1,4)-F(4,9)+F(2,9))/2==F(1,72), "习题 10.3 二阶常数")
    for m in range(1,17):
        for k in range(2*m+1):
            mean=math.fsum(math.cos(k*(2*j+1)*math.pi/(2*m)) for j in range(m))/m
            goal=1 if k==0 else -1 if k==2*m else 0
            check(abs(mean-goal)<5e-14, "习题 10.4 离散余弦矩")
    e=D(1).exp()
    rows=[]
    for m in (1,2,4,8,16):
        # Geometric progression as an independent check on the panel sum.
        u=D(1)/(2*m)
        midpoint=(e-1)*2*u/(u.exp()-(-u).exp())
        v=u/D(3).sqrt()
        gauss=midpoint*(v.exp()+(-v).exp())/2
        rows.append((m,sig(e-1-midpoint,9),sig(e-1-gauss,9)))
        check(1 < (e-1-midpoint)*24*m**2 < e and 1 < (e-1-gauss)*4320*m**4 < e,
              "复化余项")
        if m==1:
            check(fixed(gauss,12)==D("1.717896378008") and fixed(e-1-gauss,12)==D("0.000385450452"),
                  "例 10.2")
        # Test every coefficient of the three rules on the shared grid.
        for j in range(2*m+1):
            edge=j in (0,2*m)
            coarse=F(0) if j%2 else F(1 if edge else 2,2*m)
            fine=F(1 if edge else 2,4*m)
            middle=F(j%2,m)
            simpson=F(1 if edge else 4 if j%2 else 2,6*m)
            check(2*fine-coarse==middle and 3*simpson==4*fine-coarse==2*middle+coarse,
                  "习题 10.9 网格系数")
    check(min(range(1,6),key=lambda k:F(32,k**4)+F(1,(6-k)**4))==4, "非均匀分格")
    # Endpoint rules and their first nonzero errors.
    check([F(j==0,4)+F(3,4)*F(2,3)**j for j in range(4)]==[1,F(1,2),F(1,3),F(2,9)],"两点拉道")
    for j in range(7):
        G=0 if j%2 else 2*F(1,3)**(j//2)
        S=F((-1)**j+4*(j==0)+1,3)
        exact=F(1+(-1)**j,j+1)
        check((3*G+2*S)/5-exact==(F(8,315) if j==6 else 0),"高斯与洛巴托的组合")
    # Laguerre coefficients, no root finding or quadrature tables.
    for n in range(1,9):
        L=[F((-1)**j*math.comb(n,j),math.factorial(j)) for j in range(n+1)]
        p=[v-(j+1)*w for j,(v,w) in enumerate(zip(L,L[1:]+[0]))]
        def gram(shift):
            return sum(u*v*math.factorial(i+j+shift) for i,u in enumerate(p) for j,v in enumerate(p))
        for k in range(n):
            check(sum(c*math.factorial(j+k+1) for j,c in enumerate(p))==0, "拉盖尔改权")
        check(gram(0)/p[0]**2==F(1,n+1) and gram(1)/p[-1]**2==(n+1)*math.factorial(n)**2,
              "原点权与首个失准矩")
    if verify_text:
        compare(5,rows,chapter=10)
        example=(NOTES/'ch10-s3.md').read_text()
        check("1.717896378008" in example and "0.000385450452" in example,"例 10.2 舍入")
    print("第十章核对 61 档节点、两种权的四个矩、离散余弦、复化误差表、端点公式与半轴求积。")


def splines(verify_text):
    F = Fraction
    # Work backwards from the two endpoint accelerations and the difference of secants.
    for k in range(81):
        r = F(k,10)
        M = (18-r)/4
        v = F(1,4)-M/12
        first = lambda x: v*x+M*x**3/3
        mid_speed = v+M/4
        second = lambda x: F(1,8)+mid_speed*x+M*x*x/2+(r-M)*x**3/3
        check(first(F(1,2))==F(1,8) and second(F(1,2))==1, "里程插值")
        check(v==(r-6)/48 and first(F(1,4))==(r-2)/256, "出发速度与四分之一读数")
        if not k:
            check(first(F(1,6))==-F(1,72) and second(F(1,4))==F(63,128), "自然样条低谷与第二段中点")
    # L2 projection: the residual t(1-t)-1/6 is orthogonal to both linear shapes.
    for j in (0,1):
        check(F(1,j+2)-F(1,j+3)==F(1,6*(j+1)), "投影的平移量")
    for n in range(1,8):
        def S(p,t):
            return sum((-1)**i*math.comb(p+1,i)*max(t-i,0)**p for i in range(p+2))
        for j in range(-3,4*(n+2)+4):
            t=F(j,4)
            value=S(n,t)
            check(value==S(n,n+1-t) and (value>0)==(0<t<n+1) and value>=0, "B 样条支撑、对称性与正性")
            check(S(n+1,t)==t*value+(n+2-t)*S(n,t-1), "升次递推")
            if n==3:
                weights=[S(3,t-i+2)/6 for i in range(-3,9)]
                check(sum(weights)==1 and sum(w*(i*i-F(1,3)) for i,w in enumerate(weights,-3))==t*t,
                      "三次 B 样条单位分解与二次再现")

    # Example 11.3. Compute local coefficients in powers of z=x-u.
    h=F(5,3)
    f=lambda x:1/(1+x*x)
    p=lambda x:-2*x*f(x)**2
    X=[i*h for i in range(4)]
    D=[(f(v)-f(u))/h for u,v in zip(X,X[1:])]
    b,c=[6*(D[j]-D[j-1])/h for j in (1,2)]
    sigma=[F(0),(4*b-c)/15,(4*c-b)/15,F(0)]
    check(sigma[1:3]==[F(35982,120445),-F(18,120445)], "例 11.3 内点二阶导数")
    rows=[]
    for i,(u,v) in enumerate(zip(X,X[1:])):
        d=D[i]
        A,B=sigma[i:i+2]
        polynomials=[(d,0,0),
                     (d-h*(2*A+B)/6,A/2,(B-A)/(6*h)),
                     (p(u),(3*d-2*p(u)-p(v))/h,(p(u)+p(v)-2*d)/h**2)]
        row=[]
        for kind,(l,q,s) in enumerate(polynomials):
            def error(x):
                z=x-u
                return f(x)-f(u)-z*(l+z*(q+s*z))
            def numerator(x):
                z=x-u
                return -2*x-(1+x*x)**2*(l+z*(2*q+3*s*z))
            check(error(u)==error(v)==0,"端点函数值")
            # Bernstein coefficients of the derivative numerator, up to positive factors.
            # Recover coefficients of (1+t)^6 P((u+vt)/(1+t)) by exact interpolation.
            samples=[(1+j)**6*numerator((u+v*j)/(1+j)) for j in range(7)]
            coeff=[F(0)]*7
            basis=[F(1)]
            for j in range(7):
                for a,w in enumerate(basis):
                    coeff[a]+=samples[0]*w
                samples=[y-x for x,y in zip(samples,samples[1:])]
                basis=[(x-j*y)/(j+1) for x,y in zip([0]+basis,basis+[0])]
            signs=[w>0 for w in coeff if w]
            changes=sum(x!=y for x,y in zip(signs,signs[1:]))
            check(changes==(2 if i==0 and kind!=2 else 1), "驻点数上界")
            cuts=[u]+([F(1,2)] if changes==2 else [])+[v]
            values=[]
            for left,right in zip(cuts,cuts[1:]):
                a=left if numerator(left) else left+h/10000
                z=right if numerator(right) else right-h/10000
                neg=numerator(a)<0
                check(numerator(a)*numerator(z)<0, "驻点分离")
                for _ in range(54):
                    mid=(a+z)/2
                    if (numerator(mid)<0)==neg:
                        a=mid
                    else:
                        z=mid
                values.append(abs(error((a+z)/2)))
            row.append(f"{float(max(values)):.8f}")
        rows.append(row)
    if verify_text:
        example=(NOTES/'ch11-s5.md').read_text()
        table=[re.findall(r'0\.\d{8}',line) for line in example.splitlines() if line.startswith('| $[')]
        check(rows==table, f"例 11.3 误差表应为 {rows}")
    print("第十一章核对 81 档端点条件、线性投影、七阶以内的基函数，以及例 11.3 的 11 个内部驻点和 9 个最大误差。")


def euler_threshold(verify_text):
    """习题 12.6。用有理区间复核严格不等式，避免把高精度浮点数当成误差界。"""
    Q = Fraction
    L = 1 / (2 * D(4).ln())
    prior = 2500 * (L.exp() - 1) / L
    check(D("3010.3067") < prior < D("3010.3068"), "习题 12.6 先验充分步数")

    # 每次嵌套前向外取整，控制分母的长度。
    def down(x):
        return Q(math.floor(x * 10**14), 10**14)

    def log_bounds(x):
        check(1 <= x <= 7, "对数展开的自变量范围")
        q = (x-1) / (x+1)
        term, total = q, Q(0)
        for k in range(1, 82, 2):
            total += 2*term/k
            term *= q*q
        remainder = 2*term/(83*(1-q*q))
        check(remainder < Q(3, 10**12), "对数级数余项")
        return down(total), -down(-total-remainder)

    def speed(u):
        lo, hi = log_bounds(4+u*u)
        return log_bounds(lo)[0], log_bounds(hi)[1]

    a, b, c = map(Q, ("1.54275", "1.54285", "1.54265"))
    error = 3*Q("0.55")**3/(24*32**2)
    for v, base in ((a, Q("0.999898")), (b, Q("1.000060"))):
        dx = (v-1)/32
        lo = hi = Q(0)
        for j in range(32):
            lower, upper = speed(1+(j+Q(1, 2))*dx)
            lo += down(1/upper)
            hi -= down(-1/lower)
        check(base < dx*lo <= dx*hi < base+Q("0.000001"), f"32 段复化中点值 v={v}")
        check(dx*hi+error < 1 if v == a else dx*lo-error > 1, "真解的终点区间")
    f0, f1 = speed(Q(1))
    fc, fb = speed(c)[0], speed(b)[1]
    lower = fc * (log_bounds(fc/f1)[0]/2 - Q(1, 27*800)) / 800
    upper = fb * (log_bounds(fb/f0)[1]/2 + Q(1, 54*801)) / 801
    check(lower > Q("0.00010001") and upper < Q("0.00009999"), "800 步反证与 801 步保证")
    if verify_text:
        source = (NOTES/'ch12-s3.md').read_text()
        for token in ("3010.3067", "0.999898,0.999899", "1.000060,1.000061",
                      ">0.00010001", "<0.00009999", "N_0=801"):
            check(token in source, f"习题 12.6 缺少复核值 {token}")
        for n in (64, 128):
            h = D(1)/n
            local = (1-h).exp()*(h.exp()-1-h)
            global_error = D(1).exp() - (1+h)**n
            check(str(fixed(local, 8)) in source and str(fixed(global_error, 6)) in source,
                  f"图 12.3.1 欧拉法误差 N={n}")


def arctan_euler(verify_text):
    """例 12.2。由分离变量后的凸被积函数独立夹逼真解。"""
    def sums(z, n):
        h = (z-1)/n
        def g(j):
            return 1/math.atan(1+j*h)
        mid = h*math.fsum(g(j+0.5) for j in range(n))
        trap = h*(math.fsum(g(j) for j in range(1, n)) + (g(0)+g(n))/2)
        return mid, trap

    check(math.ceil(math.pi*(math.e-1)/0.04) == 135 and
          math.ceil(math.pi*math.expm1(0.5)/0.08) == 26, "例 12.2 两种先验步数")
    trap = sums(1.95609704, 4096)[1]
    mid = sums(1.95609705, 4096)[0]
    check(round(trap, 12) == 0.999999997438 and round(mid, 12) == 1.000000002193,
          "例 12.2 梯形与中点夹逼")
    # 再加密八倍，核对误差列最后一位的舍入。
    lo, hi = 1.9560970459, 1.9560970461
    check(sums(lo, 32768)[1] < 1 < sums(hi, 32768)[0], "例 12.2 终点区间")
    values = {}
    for n in range(1, 28):
        u = 1.
        for _ in range(n):
            u += math.atan(u)/n
        values[n] = u
    check(max(values[n] for n in range(1, 19)) == values[18] < lo-0.01 and
          values[19] > hi-0.01, "例 12.2 最少 19 步")
    rows = []
    for n in (18, 19, 27):
        y = values[n]
        check(round(lo-y, 8) == round(hi-y, 8), "例 12.2 最大误差舍入")
        rows.append((n, D(f"{y:.10f}"), D(f"{lo-y:.8f}")))
    if verify_text:
        source = (NOTES/'ch12-s2.md').read_text()
        check(f"{mid:.12f}" in source and f"{trap:.12f}" in source, "例 12.2 讲义夹逼值")
    return rows


def one_step_methods(verify_text):
    def derivative(c):
        a = 1 + 2*c*(1+c)
        return (1+c)*(2+4*c)/a - a.ln()

    peak = root(derivative, 1, 2)
    height = (1 + 2*peak*(1+peak)).ln() / (2*(1+peak))
    check(fixed(peak, 6) == D("1.714218") and fixed(height, 6) == D("0.429715"), "图 12.1 峰值")
    if verify_text:
        source = (NOTES/'ch12-s1.md').read_text()
        check(all(str(fixed(v, 6)) in source for v in (peak, height)), "图 12.1 峰值与讲义不符")
    euler_rows = arctan_euler(verify_text)
    euler_threshold(verify_text)

    # 例 12.3 从真解求出非齐次项，再与印刷的四次多项式逐点比较。
    def exact(x):
        return x - 4 + 6/(1+x)

    def rhs(x, u):
        y = exact(x)
        return 1 - 6/(1+x)**2 + (u-y)*(u+y)

    for j in range(9):
        x = Fraction(j, 5)
        g = (x**4 - 6*x**3 + 12*x**2 - 14*x + 9)/(1+x)**2
        check(rhs(x, 0) == -g, "式 (12.20) 的符号")

    endpoint = D("1.6")
    trapezium_rows, rows = [], []
    for n in (4, 8, 16, 32, 64, 128, 256):
        h = endpoint/n
        u = v = w = D(2)
        max_u, max_v, at = D(0), D(0), 0
        for j in range(n):
            x = j*h
            u += h*rhs(x, u)
            q = v + h*(rhs(x, v) + rhs(x+h, 0))/2
            check(1-2*h*q > 0, f"例 12.3 梯形法判别式 N={n}, j={j}")
            v = (1 - (1 - 2*h*q).sqrt())/h
            y = exact(x+h)
            if abs(y-u) > max_u:
                max_u, at = abs(y-u), j+1
            max_v = max(max_v, abs(y-v))
            k1 = h*rhs(x, w)
            k2 = h*rhs(x+h/2, w+k1/2)
            k3 = h*rhs(x+h/2, w+k2/2)
            k4 = h*rhs(x+h, w+k3)
            w += (k1+2*k2+2*k3+k4)/6
        if 8 <= n <= 64:
            euler_rows.append((n, h, fixed(u, 8), fixed(max_u, 8), at))
        if n <= 64:
            trapezium_rows.append((n, fixed(v, 8), fixed(max_v, 8)))
        errors = tuple(abs(exact(endpoint)-z) for z in (u, v, w))
        check(errors[0] > errors[1] > errors[2] > 0, f"图 12.4 误差 N={n}")
        if n >= 16:
            rows.append((n, *(sig(e, 7) for e in errors)))
        if n == 128:
            coarse = errors
    orders = [fixed((a/b).ln()/D(2).ln(), 4) for a, b in zip(coarse, errors)]
    check([row[-1] for row in euler_rows[3:]] == [4, 9, 20, 43], "图 12.2 欧拉法最大误差位置")
    check(trapezium_rows[0][-1] == D("0.19717236") and trapezium_rows[-1][-1] == D("0.00113720"),
          "图 12.3 隐式梯形法最大误差")
    check(orders == list(map(D, ("0.9586", "1.9994", "3.9815"))), "图 12.4 观测阶数")
    if verify_text:
        compare(2, euler_rows, chapter=12)
        compare(4, trapezium_rows, chapter=12)
        compare(5, rows, chapter=12)
        text = (NOTES/'ch12-s5.md').read_text()
        check(all(str(order) in text for order in orders), "图 12.4 讲义观测阶数")
    print("§12.1–12.5 复算皮卡区间峰值、例 12.2 最少 19 步、习题 12.6 的 800 与 801 步界及四张数表共 17 行。")


def multistep_methods(verify_text):
    """Independent polynomial, mode and trajectory checks for §§12.6–12.13."""
    F = Fraction

    def moment(alpha, beta, j):
        value = sum(c*i**j for i, c in enumerate(alpha))
        if j:
            value -= j * sum(c*i**(j-1) for i, c in enumerate(beta))
        return F(value, math.factorial(j))

    # Integrate monomials over [0,1], retaining the historical node offsets.
    for start, weights in [(-3, [-9,37,-59,55]), (-2, [1,-5,19,9])]:
        for j in range(4):
            check(sum(w*x**j for x,w in enumerate(weights,start)) == F(24,j+1),
                  f"亚当斯公式，节点 {start} 起，第 {j} 个矩")
    for a, b, p, first in [([-1,-9,9,1], [0,6,6,0], 4, F(1,10)),
                           ([1,-2,0,1], [0,0,1,0], 1, F(3,2)),
                           ([-11,-27,27,11], [3,27,27,3], 6, F(-3,140)),
                           ([1,-4,3], [0,0,2], 2, F(-2,3))]:
        check(all(moment(a,b,j)==0 for j in range(p+1)) and moment(a,b,p+1)==first,
              f"多步法 {a} 的精度与首项")
    # Two-step Simpson trajectories. Compare every node, including odd mesh points.
    for exponent in range(2,9):
        n = 2**exponent
        h = F(1,n)
        y = [i**2*h**2 + i**5*h**5 for i in range(n+1)]
        g = [2*i*h + 5*(i*h)**4 for i in range(n+1)]
        for start, peak in [(0,y[1]), (y[1],2*h**4/3)]:
            u = [0,start]
            for i in range(n-1):
                u.append(u[i]+h*(g[i]+4*g[i+1]+g[i+2])/3)
            check(max(abs(a-b) for a,b in zip(y,u))==peak and u[-1]-y[-1]==2*h**4/3,
                  f"图 12.9.1 起步与终点 N={n}")

    # Check the matrix independently of the projection formula used in the lab.
    for v, rate in [(4,7),(-3,14000)]:
        check((-8003+1999*v,23988-6004*v)==(-rate,-rate*v), "快慢方向")
    h = D(".004")
    d = (D("-27776.357")-(1-7*h)**12)/(1-14000*h)**12
    u, v = 1+d, 4-3*d
    rows = []
    for n in range(13):
        slow = (1-7*h)**n
        check(abs(u-slow-d*(1-14000*h)**n)<D("1e-71"), "逐步矩阵乘法与模态分解")
        rows.append((n, fixed((-7*n*h).exp(),3), fixed(1/(1+7*h)**n,3), fixed(slow,3), fixed(u,3)))
        u, v = u+h*(-8003*u+1999*v), v+h*(23988*u-6004*v)
    printed = "1.000 .972 .945 .918 .893 .868 .843 .820 .794 .941 -8.430 505.769 -27776.357"
    check([r[-1] for r in rows]==list(map(D,printed.split())), "表 12.1 末列")
    if verify_text:
        compare(11, rows, chapter=12)

    for k in range(1,7):
        a = [sum(F(1,j) for j in range(1,k+1))]
        a.extend(F((-1)**r*math.comb(k,r),r) for r in range(1,k+1))
        a.reverse()
        b = [0]*k+[1]
        check(all(moment(a,b,j)==0 for j in range(k+1)) and
              moment(a,b,k+1)==F(-1,k+1), f"BDF{k} 的阶与误差常数")
    polynomial = lambda r: r**3-4*r*r+12*r-24
    lo, hi = D("2.78529356"), D("2.78529357")
    check(polynomial(lo)<0<polynomial(hi) and 241*hi<672<242*lo, "RK4 稳定步数")
    check(F(12-6*56+56**2,12+6*56+56**2)==F(703,871), "高斯法乘子")
    # Unnormalized discrepancy in 12.15 and the variable-step formula in 12.13.
    check([moment([1,-2,1],[F(-1,2),0,F(1,2)],q) for q in range(5)]
          == [0,0,0,0,F(-1,12)], "习题 12.15 残差")
    for r in [F(1,4),F(1),F(3,2),F(5)]:
        weights = [1/(r*(1+r)), -(1+r)/r, (2+r)/(1+r)]
        check([sum(a*t**q for a,t in zip(weights,[-1-r,-1,0])) for q in range(3)]
              == [0,1,0], "非等距末点导数")
    print("§12.6–12.13 亚当斯权重、四组阶条件、14 条起步轨道、表 12.1 全 13 行、BDF1–6、RK4 与高斯法复算通过。")


def shooting_branches():
    """§13.7：全区间 RK4 打靶与半区间能量积分独立复算。"""
    def shoot(t, n):
        h = 2.0/n
        def slope(u):
            y, v, w, z = u
            return v, y*y, z, 2*y*w

        def offset(u, k, step):
            return tuple(a+step*b for a, b in zip(u, k))

        u = (1., t, 0., 1.)
        for j in range(n):
            a = slope(u)
            b = slope(offset(u, a, h/2))
            c = slope(offset(u, b, h/2))
            d = slope(offset(u, c, h))
            u = offset(u, [(p+2*q+2*r+s)/6 for p, q, r, s in zip(a, b, c, d)], h)
            if j+1 == n//2:
                center = u[0]
        return u[0]-1, u[2], center

    def newton(t, n):
        for k in range(12):
            f, df, center = shoot(t, n)
            if abs(f) <= 1e-12:
                return t, center, df, k
            check(abs(df) > 1e-8, "打靶导数过小")
            t -= f/df
        raise AssertionError("打靶迭代未达容差")

    # y=m+(1-m)z² 消去能量积分的根式奇点，复化辛普森求积。
    def duration(m, n=512):
        def value(j):
            y = m+(1-m)*(j/n)**2
            return math.sqrt(6*(1-m)/(y*y+y*m+m*m))
        return (value(0)+value(n)+math.fsum((4 if j%2 else 2)*value(j)
                                             for j in range(1,n)))/(3*n)

    for initial, lo, hi, t8, m8 in [(-7., -5., -3., -6.75568420, -4.07079994),
                                     (-.5, .5, .9, -.65251609, .71225634)]:
        check((duration(lo)-1)*(duration(hi)-1) < 0, "打靶半程时间包根")
        for _ in range(44):
            mid = (lo+hi)/2
            if (duration(mid) > 1) == (mid > 0):
                lo = mid
            else:
                hi = mid
        m = (lo+hi)/2
        exact = -math.sqrt(2*(1-m**3)/3)
        check(round(m, 8) == m8 and round(exact, 8) == t8, "能量积分核对初斜率及中点")
        check(abs(duration(m,1024)-1) < 1e-10, "能量积分加密")
        coarse = newton(initial, 512)
        t, center, df, k = newton(initial, 1024)
        check(abs(t-exact) < 2e-9 and abs(center-m) < 2e-9, "独立打靶复算")
        check(abs(coarse[0]-t) < 2e-8 and abs(coarse[1]-center) < 2e-8, "打靶步长减半")
        check(abs(df-(shoot(t+1e-5,1024)[0]-shoot(t-1e-5,1024)[0])/2e-5) < 1e-7,
              "变分方程与中心差商")


def boundary_problems():
    """Check discrete equations with exact fractions, independent of the browser solver."""
    F = Fraction
    for n in range(2, 65, 2):
        h = F(1,n)
        grid = [j*h for j in range(n+1)]
        for degree in (4,6):
            y = [x*x*(1-x)**2 if degree==4 else x**6-x for x in grid]
            g = [-2+12*x*(1-x) if degree==4 else -30*x**4 for x in grid]
            for order in (2,4):
                rhs = [g[j] if order==2 else (g[j-1]+10*g[j]+g[j+1])/12 for j in range(1,n)]
                # Discrete integration twice. End at zero by fixing the initial slope.
                slope = h*sum((1-j*h)*v for j,v in enumerate(rhs,1))
                u = [F(0),slope*h]
                for v in rhs:
                    u.append(2*u[-1]-u[-2]-h*h*v)
                check(u[-1]==0, "两次离散积分的右端值")
                e = [a-b for a,b in zip(y,u)]
                if degree==4:
                    expected = [-x*(1-x)*h**2 if order==2 else F(0) for x in grid]
                elif order==4:
                    expected = [F(3,2)*h**4*x*(1-x) for x in grid]
                    check(max(e)==F(3,8)*h**4, "习题 13.5 反例")
                else:
                    expected = [h*h*(5*(x**4-x)-3*h*h*(x*x-x))/2 for x in grid]
                check(e==expected, f"第十三章逐点误差 {degree}, {order}, {n}")
        y0, y1 = h*h/2, h**3+h*h*(1-h)/2
        check(2*((1+h)*y0-y1)/h**2==0, "混合边界的首行")
        for m in range(1,n):
            t = m*math.pi/n
            lam, mu = (m*math.pi)**2, 4*n*n*math.sin(t/2)**2
            check(0<lam-mu<=lam*lam/(12*n*n), "离散正弦的特征值误差")
    # Taylor moments for three-node averaging, applied at x=0 with h=1.
    def residual(k):
        return (F(k*(k-1),6)-2)/math.factorial(k)
    check([residual(k) for k in (4,6,8)]==[0,F(1,240),F(11,60480)], "习题 13.3—13.4")
    slopes = [1/(1+F(2*j+1,8)) for j in range(4)]
    check([round(4*float(a/sum(slopes)),3) for a in slopes]==[1.286,1.052,.890,.772],
          "等通量折线斜率")
    shooting_branches()
    print("§13.1–13.8 两种多项式与 32 种网格、罗宾边界、等通量折线、离散谱、四阶余项与两支打靶解复算通过。")


def finite_elements():
    """Check the Robin solve exactly and reproduce the adaptive run independently."""
    F = Fraction
    u = [0, F(47013,230552), F(1308,4117), F(81675,230552)]
    for j in (1,2):
        check(112*u[j]-53*(u[j-1]+u[j+1]) == 6, '14.8 interior')
    check(56*u[3]-53*u[2] == 3, '14.8 right endpoint')
    check(all(0 < u[j]-(1-math.cosh(1-j/3)/math.cosh(1)) < .00232 for j in (1,2,3)), '14.8 nodes')
    # Integrate the local weak form by the two Gauss points. Integer mesh
    # coordinates keep the marking history independent of floating-point bisection.
    root = 10+math.sqrt(110)
    other = 20-root
    c = math.expm1(other)/(10*(math.exp(root)-math.exp(other)))
    def exact(x):
        return c*math.exp(root*x) - (.1+c)*math.exp(other*x) + .1
    x = list(range(0,321,32))
    eta = [.0598314619083,.0149997353344,.00375256661672,.000938811712266,.000237275454279,.0000712658438084]
    err = [.00157061624922,.00042784829132,.000109541433134,.0000275190631261,.00000691632509141,.00000203733738617]
    for k,n in enumerate((10,20,40,51,67,86)):
        check(len(x)==n+1, '14.1 mesh size')
        A = [[0.]*(n+1) for _ in x]
        b = [0.]*(n+1)
        for j in range(n):
            h = (x[j+1]-x[j])/320
            d = (-1/h,1/h)
            for sign in (-1,1):
                t = .5+sign/math.sqrt(12)
                w = (1-t,t)
                for l in (0,1):
                    b[j+l] += h*w[l]/2
                    for m in (0,1):
                        A[j+l][j+m] += h*(d[l]*d[m]+w[l]*(20*d[m]+10*w[m]))/2
        # Eliminate from the right, then substitute from the left.
        for j in range(n-2,0,-1):
            a = A[j][j+1]/A[j+1][j+1]
            A[j][j] -= a*A[j+1][j]
            b[j] -= a*b[j+1]
        y = [0.]*(n+1)
        for j in range(1,n):
            y[j] = (b[j]-A[j][j-1]*y[j-1])/A[j][j]
        marks, squared = [], []
        for j in range(n):
            h = (x[j+1]-x[j])/320
            slope = (y[j+1]-y[j])/h
            residual = 1-20*slope-5*(y[j]+y[j+1])
            marks.append(h**5*(residual**2+(10*h*slope)**2/12)*((1+math.sqrt(500))/math.pi**2)**2)
            for t,w in ((.1834346424956498,.3626837833783620),(.525532409916329,.3137066458778873),
                        (.7966664774136267,.2223810344533745),(.9602898564975363,.1012285362903763)):
                for s in ((1-t)/2,(1+t)/2):
                    squared.append(w*h/2*(exact(x[j]/320+h*s)-y[j]-h*s*slope)**2)
        bound = math.sqrt(math.fsum(marks))
        actual = math.sqrt(math.fsum(squared))
        check(abs(bound/eta[k]-1)<1e-8 and abs(actual/err[k]-1)<1e-7, ('14.1 errors', k,bound,actual))
        check(actual<=bound and (bound<=1e-4)==(k==5), '14.1 stop')
        if k<5:
            x = sorted(x+[(x[j]+x[j+1])//2 for j,v in enumerate(marks) if n*v>1e-8])
    print("§14.1–14.6 习题 14.8 精确解、例 14.1 六轮网格、误差与上界已核对。")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--numbers-only", action="store_true", help="只复算数值，不读取讲义")
    args = parser.parse_args()
    boundary_problems()
    finite_elements()
    linear_systems()
    least_squares()
    special_matrices()
    hilbert_tables(args.numbers_only)
    print("§2.1–2.6 子式计数、矩阵恒等式、两列解与三种计算量已复算。")
    with localcontext() as context:
        context.prec = 96
        rounded_roots(not args.numbers_only)
        symmetric_spectra(not args.numbers_only)
        jacobi_table(not args.numbers_only)
        shifted_spectra(not args.numbers_only)
        spectral_errors(not args.numbers_only)
        interpolation(not args.numbers_only)
        quadrature(not args.numbers_only)
        minimax(not args.numbers_only)
        mean_square(not args.numbers_only)
        gaussian(not args.numbers_only)
        splines(not args.numbers_only)
        one_step_methods(not args.numbers_only)
        multistep_methods(not args.numbers_only)
        nonlinear_systems(not args.numbers_only)
        example45(not args.numbers_only)
        alpha, beta = root(f, -2, -1), root(f, 1, 2)
        sections = [introduction(), simple_iteration(), design(alpha, beta), newton(alpha, beta),
                    secant(beta), bisection(), global_behaviour(), synthesis()]
        if not args.numbers_only:
            for section, rows in enumerate(sections, 1):
                compare(section, rows)
            print(f"§1.1–1.8 共 {sum(map(len, sections))} 行数表与高精度十进制、定点整数及有理数复算结果一致。")

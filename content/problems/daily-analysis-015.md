---
title: "第 015 期｜变指数与收敛性"
description: "数学分析每日压轴题 · 正项级数"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析, 正项级数]
created_at: "2026-12-19"
updated_at: "2026-12-19"
math_font: cm-ams
page_style: s
---

## 问题 015

2026 年 12 月 19 日（北京时间）｜专题：正项级数。

设数列 $\{\varepsilon_n\}_{n\ge1}$ 满足 $0<\varepsilon_n\le\frac12$，不预先假定它单调或趋于零。证明下列两个条件等价：

（A）对每个满足 $a_n>0$ 且 $\sum_{n=1}^{\infty}a_n<\infty$ 的数列，都有
$$
\sum_{n=1}^{\infty}a_n^{\,1-\varepsilon_n}<\infty.
$$

（B）存在常数 $c>0$，使
$$
\sum_{n=1}^{\infty}\exp\!\left(-\frac{c}{\varepsilon_n}\right)<\infty.
$$

若（B）不成立，须实际构造一个满足 $\sum a_n<\infty$ 而 $\sum a_n^{1-\varepsilon_n}=\infty$ 的严格正数列，不能只证明每个固定常数的估计均不成立。

进一步，在 $\{\varepsilon_n\}$ 单调不增的附加条件下，证明（A）等价于
$$
\sup_{n\ge1}\varepsilon_n\log(n+1)<\infty.
$$

要求仅用本科数学分析方法，不直接引用函数空间定理或现成的变指数级数判别定理。这里 $\log$ 为自然对数。

建议独立思考 35—45 分钟。

<!-- daily-fold:提示 1 · 点击展开 -->

比较 $a_n^{1-\varepsilon_n}$ 与 $a_n$ 的比值。对很小的 $a_n$，这个比值可能很大；但相应项本身是否仍可由一个只依赖 $\varepsilon_n$ 的数控制？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

固定 $c>0$，以 $\exp(-c/\varepsilon_n)$ 为阈值，将 $a_n$ 分成两类。反方向需要一个反例同时利用越来越大的放大倍数；考虑在互不相交的有限指标段上分别规定 $a_n$。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

当（B）失败时，对每个整数 $j\ge1$，级数 $\sum_n\exp(-j/\varepsilon_n)$ 的任意尾部都发散。能否截取一个有限尾段，使其和刚刚达到 $e^{-j}$？注意每项不超过 $e^{-2j}$，且在该段取 $a_n=\exp(-j/\varepsilon_n)$ 后，变换恰好把每项放大 $e^j$ 倍。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 完整解答

自然的尝试是把新旧两项相除，期望用一个常数作比较。但比值为 $a_n^{-\varepsilon_n}$，即使 $\varepsilon_n\to0$，也无法控制任意快趋零的 $a_n$。真正需要区分的是“比值可控的项”和“虽然比值大、但本身足够小的项”。由比值等于 $e^c$ 反解 $a_n$，就得到题目中的指数阈值，因此这个阈值并非凭空猜出。

必要性的障碍在量词：针对每个常数找到一个坏的有限段，不等于找到一个使整个级数发散的数列。所求反例要求原级数的总质量有限，而变换后的总质量无限。因此让第 $j$ 段只消耗约 $e^{-j}$ 的质量，同时获得恰为 $e^j$ 的放大，便能使每一段的新质量至少为 $1$。每段何时停止也要控制，否则最后一项可能破坏原级数的收敛。

**证明。** 假设（B）成立，固定其中的 $c$，记
$$
b_n=\exp\!\left(-\frac c{\varepsilon_n}\right).
$$
对任意 $a>0$，若 $a\ge b_n$，则 $a^{-\varepsilon_n}\le e^c$，所以 $a^{1-\varepsilon_n}\le e^c a$。若 $0<a<b_n$，由于 $1-\varepsilon_n>0$，
$$
a^{1-\varepsilon_n}
\le b_n^{1-\varepsilon_n}
=e^c b_n.
$$
因此对所有 $n$ 和所有 $a>0$ 都有
$$
a^{1-\varepsilon_n}\le e^c(a+b_n).
$$
把 $a=a_n$ 代入并求和，由比较判别法即得（A）。这同时涵盖 $a_n\ge1$ 的情形，不必另加通项上界。

反过来，用反证所需的逆否命题：设（B）不成立，即对每个 $c>0$，相应正项级数都发散。令 $N_0=0$。已取定 $N_{j-1}$ 后，考察
$$
\sum_{n>N_{j-1}}\exp\!\left(-\frac j{\varepsilon_n}\right).
$$
它发散，故存在有限整数 $N_j>N_{j-1}$，使从 $N_{j-1}+1$ 开始的部分和首次达到 $e^{-j}$。由于 $\varepsilon_n\le1/2$，各项至多为 $e^{-2j}$，由“首次达到”的定义得到
$$
e^{-j}\le
\sum_{n=N_{j-1}+1}^{N_j}\exp\!\left(-\frac j{\varepsilon_n}\right)
\le e^{-j}+e^{-2j}.
\qquad (1)
$$
这个递归对每个 $j$ 都可进行。又因 $N_j\ge j$，这些首尾相接的有限段覆盖所有正整数。定义
$$
a_n=\exp\!\left(-\frac j{\varepsilon_n}\right)
\quad\text{当 }N_{j-1}<n\le N_j.
$$
每个 $a_n$ 都严格为正，由（1）及几何级数收敛，
$$
\sum_{n=1}^{\infty}a_n
\le\sum_{j=1}^{\infty}(e^{-j}+e^{-2j})<\infty.
$$
另一方面，在第 $j$ 段上恰有
$$
a_n^{1-\varepsilon_n}=e^j a_n,
$$
故
$$
\sum_{n=N_{j-1}+1}^{N_j}a_n^{1-\varepsilon_n}\ge1.
$$
于是到 $N_J$ 为止的新部分和至少为 $J$，趋于无穷。（A）失败，等价性得证。以上构造不要求 $\varepsilon_n$ 单调，也不要求它事先趋于零。

现在增加单调不增的假设。若
$$
M=\sup_{n\ge1}\varepsilon_n\log(n+1)<\infty,
$$
则 $M>0$，并有
$$
\exp\!\left(-\frac{2M}{\varepsilon_n}\right)
\le(n+1)^{-2}.
$$
故（B）成立，再由刚证明的等价关系得到（A）。这个方向其实不需要单调性。

反之，若（A）成立，取（B）中的 $c$，仍记 $b_n=\exp(-c/\varepsilon_n)$，并记 $B=\sum b_n<\infty$。由 $\varepsilon_n$ 单调不增，$b_n$ 也单调不增，因而
$$
nb_n\le\sum_{k=1}^n b_k\le B.
$$
取对数可得
$$
\frac c{\varepsilon_n}\ge\log n-\log B.
$$
当 $n$ 足够大时，右侧至少为 $\frac12\log(n+1)$，于是
$$
\varepsilon_n\log(n+1)\le2c.
$$
余下只有有限项，各项均有限，所以所求上确界有限。

回看假设与方法：首先，面对“对每个可求和数列都成立”的命题，不能只检验幂次或对数通项；应寻找对任意单项有效的阈值估计。其次，否定一个存在常数的条件时，可把越来越大的常数分别放在不同有限段上，再通过可求和的质量预算拼成同一个反例；这里的首次越过阈值保证了每段质量的上界。最后，单调性只在把级数的整体收敛转成逐点界 $nb_n\le B$ 时使用，前面的充要条件完全不依赖它。把这一逐点界擅自用于一般正项级数，或把 $\varepsilon_n\to0$ 当作新旧两项之比趋于 $1$ 的充分条件，都是本题最容易发生的条件误用。

本题为经过完整核验的训练变式，不作为历年原题或原创性声明。

<!-- /daily-fold -->

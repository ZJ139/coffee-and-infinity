---
title: "第 009 期｜平均收敛之后"
description: "由平均收敛恢复部分和收敛：单侧条件、定量误差与最优指数。"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析, 数项级数, 平均收敛]
created_at: "2026-12-13"
updated_at: "2026-12-13"
math_font: cm-ams
page_style: s
---

## 问题 009

2026 年 12 月 13 日（北京时间）｜主专题：数项级数与平均收敛。

设实数列 $\{a_n\}_{n\ge1}$ 的部分和与算术平均分别为
$$
S_0=0,\qquad S_n=\sum_{k=1}^n a_k,\qquad
\sigma_n=\frac1n\sum_{k=1}^n S_k.
$$
已知存在常数 $C\ge0$，使对每个 $n\ge1$ 都有
$$
a_n\ge-\frac Cn.
$$

（1）证明：若 $\sigma_n\to L\in\mathbb R$，则 $S_n\to L$。

（2）固定 $0<\alpha<1$。证明：若 $\sigma_n-L=O(n^{-\alpha})$，则
$$
S_n-L=O(n^{-\alpha/2}).
$$
并证明指数 $\alpha/2$ 不能提高：对每个这样的 $\alpha$，构造满足上述单侧条件的实数列，使 $\sigma_n=O(n^{-\alpha})$，但对每个 $\beta>\alpha/2$ 均有 $S_n\ne O(n^{-\beta})$。

这里 $u_n=O(n^{-\gamma})$ 指存在与 $n$ 无关的常数 $K,N$，使 $n\ge N$ 时 $|u_n|\le K n^{-\gamma}$。建议先独立思考 30—45 分钟。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

平均值可能掩盖个别项的偏离。但若某个 $S_n$ 偏大，它能否在很短的后续区间内降下来？若它偏小，前面的部分和又受到什么限制？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

分别考察 $S_{n+1},\ldots,S_{n+h}$ 与 $S_{n-h+1},\ldots,S_n$ 的平均值。用 $n\sigma_n$ 的差表示它们，注意平均误差会被放大约 $\frac nh$ 倍。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

在 $h\le\frac n2$ 时，单侧条件带来的局部误差为 $O(\frac hn)$。把它和 $O(\frac{n^{1-\alpha}}h)$ 平衡。证明最优性时，可直接构造部分和：让稀疏的峰具有相应高度和宽度，并控制每个峰的总面积。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 从两侧的平均夹住单项

直接从 $S_n=n\sigma_n-(n-1)\sigma_{n-1}$ 恢复单项，会把误差放大约 $n$ 倍。若把两个下标拉开 $h$ 项，先恢复一小段的平均，放大倍数就降为 $n/h$。差的方向由题设决定。偏高的值来不及在右边降下去，偏低的值说明左边也不可能太高。

**证明。** 记 $T_n=\sum_{k=1}^n(S_k-L)=n(\sigma_n-L)$，$T_0=0$。任取整数 $1\le h\le n/2$。当 $n<k\le n+h$ 时，累加单侧条件得 $S_k\ge S_n-Ch/n$。当 $n-h<k\le n$ 时，向后累加得 $S_n\ge S_k-2Ch/n$。分别取平均，恰好从两侧夹住同一个数，

$$
\frac{T_n-T_{n-h}}h-\frac{2Ch}n
\le S_n-L\le
\frac{T_{n+h}-T_n}h+\frac{Ch}n.\qquad (1)
$$

若 $\sigma_n\to L$，则 $T_n=o(n)$。固定 $0<\delta<1/2$，取 $h=\lfloor\delta n\rfloor$。令 $n\to\infty$，两端的差商都趋于零，故 $\limsup|S_n-L|\le2C\delta$。再令 $\delta\downarrow0$ 即得 $S_n\to L$。

若 $T_n=O(n^{1-\alpha})$，则（1）给出

$$
|S_n-L|\le K\left(\frac{n^{1-\alpha}}h+\frac hn\right).
$$

选 $h=\lfloor n^{1-\alpha/2}\rfloor$，对充分大的 $n$ 它在允许范围内，两项同阶，故 $S_n-L=O(n^{-\alpha/2})$。

**为什么这个速度恰好能达到。** 一个高度为 $H$ 的峰，在下标 $N$ 附近每次至多下降约 $1/N$，回到零大约需要 $NH$ 项，总和约为 $NH^2$。平均条件允许的总和是 $N^{1-\alpha}$，故可尝试 $H=N^{-\alpha/2}$。上升没有限制，可以直接跳到峰顶。

对 $N_j=2^j$，$j\ge1$，置 $m_j=\lfloor N_j^{1-\alpha/2}\rfloor$。直接规定部分和

$$
S_{N_j+r}=\frac{m_j-r}{N_j}\quad(0\le r<m_j),
$$

其余下标令 $S_n=0$，并令 $a_n=S_n-S_{n-1}$。因 $m_j<N_j$，各段不交。负增量只可能是 $-1/N_j$，且此时 $n\le N_j+m_j<2N_j$，故 $a_n\ge-2/n$，包括落回零的那一下。

每个峰的总和为 $m_j(m_j+1)/(2N_j)\le N_j^{1-\alpha}$。若 $N_J\le n<N_{J+1}$，则

$$
0\le n\sigma_n\le\sum_{j=1}^J2^{j(1-\alpha)}
\le K_\alpha n^{1-\alpha}.
$$

故 $\sigma_n=O(n^{-\alpha})$。但 $S_{N_j}\sim N_j^{-\alpha/2}$，对每个 $\beta>\alpha/2$ 都有 $N_j^\beta S_{N_j}\to\infty$。同一个例子排除了所有更大指数。

**回看。** 单侧条件没有给出 $|S_{n+1}-S_n|$ 的上界，跳到峰顶正是利用了这一点。估计中取得平衡的 $h$，在反例中就是一次偏离能持续的长度。$0<\alpha<1$ 还保证了各峰总和按几何级数增长。

本题由科大 2024 年数学分析第 10 题的平均收敛问题深化而来。原题使用 $a_n=o(1/n)$，这里另行讨论单侧条件和最优速度。

<!-- /daily-fold -->

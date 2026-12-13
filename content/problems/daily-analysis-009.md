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

## 思路分析

自然的恒等式 $S_n=n\sigma_n-(n-1)\sigma_{n-1}$ 会把平均值的误差放大到 $n$ 倍，因此仅用相邻两个平均值不足以恢复收敛。题设只控制负增量，不能估计 $|S_k-S_n|$；真正可用的是方向：后面的值不能比当前值低太多，前面的值不能比当前值高太多。于是用前后两个短区间的平均值夹住 $S_n$。

区间太短，平均误差被放大；区间太长，单侧增量累积过大。第（2）问的指数正来自这两个误差的平衡。要判断指数是否最优，就要让一个峰以允许的速度下降，使它对平均值的贡献只有“高度乘宽度”。

## 证明

令 $e_n=\sigma_n-L$，并令
$$
T_n=\sum_{k=1}^n(S_k-L)=ne_n.
$$
固定整数 $n\ge2$ 与 $1\le h\le\frac n2$。当 $n<k\le n+h$ 时，
$$
S_k-S_n=\sum_{j=n+1}^k a_j
\ge-C\sum_{j=n+1}^k\frac1j
\ge-\frac{Ch}{n}.
$$
把这 $h$ 个不等式相加，得到
$$
S_n-L\le\frac{T_{n+h}-T_n}{h}+\frac{Ch}{n}.
\qquad\text{（1）}
$$
另一方面，$n-h+1\le k\le n$ 时，
$$
S_n-S_k\ge-C\sum_{j=k+1}^n\frac1j
\ge-\frac{Ch}{n-h}.
$$
因此
$$
S_n-L\ge\frac{T_n-T_{n-h}}{h}-\frac{Ch}{n-h}.
\qquad\text{（2）}
$$
这两个式子只用到增量的下界，并未假设绝对值有界。

先设 $e_n\to0$。固定 $0<\delta<\frac12$，取 $h=\lfloor\delta n\rfloor$；对充分大的 $n$，它满足上述条件。由于 $T_m=me_m$，式（1）、（2）中的两个分式均趋于零。例如
$$
\left|\frac{T_{n+h}-T_n}{h}\right|
\le\frac{n+h}{h}|e_{n+h}|+\frac nh|e_n|
\longrightarrow0.
$$
故
$$
-\frac{C\delta}{1-\delta}
\le\liminf_{n\to\infty}(S_n-L)
\le\limsup_{n\to\infty}(S_n-L)
\le C\delta.
$$
这些上下极限是有限的，因为固定一个 $\delta$ 后已有双侧有界性。再令 $\delta\downarrow0$，便得到 $S_n\to L$。这也包括 $C=0$ 的情形。

再设 $|e_m|\le K m^{-\alpha}$ 对充分大的 $m$ 成立。当 $h\le\frac n2$ 且 $n$ 足够大时，$n-h,n,n+h$ 都与 $n$ 同阶。由（1）、（2），存在与 $n,h$ 无关的常数 $A,B$，使
$$
|S_n-L|\le A\frac{n^{1-\alpha}}h+B\frac hn.
\qquad\text{（3）}
$$
取
$$
h=\left\lfloor n^{1-\alpha/2}\right\rfloor.
$$
因为 $\alpha>0$，充分大的 $n$ 满足 $1\le h\le\frac n2$，且 $h$ 与 $n^{1-\alpha/2}$ 之比趋于一。代入（3）即得 $S_n-L=O(n^{-\alpha/2})$。

下面构造最优性例子。固定 $0<\alpha<1$，置 $p=\frac\alpha2$。选取正整数 $j_0$，使
$$
N_j=4^{j+j_0},\qquad N_j^{-p}\le\frac14
\quad(j\ge1).
$$
对整数 $n\ge0$ 定义
$$
S_n=\sum_{j=1}^{\infty}
\left(N_j^{-p}-\frac{|n-N_j|}{N_j}\right)_+,
\qquad (u)_+=\max\{u,0\},
$$
并令 $a_n=S_n-S_{n-1}$。第 $j$ 个峰只在
$$
|n-N_j|<N_j^{1-p}\le\frac{N_j}{4}
$$
时非零，其支撑包含在 $[\frac34N_j,\frac54N_j]$。这些区间彼此分离，故每个 $n$ 至多落在一个峰上；特别地 $S_0=0$，且这些 $S_n$ 正是所定义 $a_n$ 的部分和。

每个峰作为实变量的函数都是分段线性的，斜率绝对值至多 $\frac1{N_j}$。相邻整数不可能跨越两个峰。若 $a_n<0$，则 $n-1$ 位于某峰内或下降段的末端附近，并有
$$
a_n\ge-\frac1{N_j},\qquad
n\le N_j+N_j^{1-p}+1\le2N_j.
$$
因此 $a_n\ge-\frac2n$。若 $a_n\ge0$，同一不等式自然成立，故单侧条件可统一取 $C=2$。

第 $j$ 个峰的高度为 $N_j^{-p}$，非零整数点至多有 $2N_j^{1-p}+1$ 个，故其全部离散面积不超过
$$
(2N_j^{1-p}+1)N_j^{-p}
\le3N_j^{1-2p}=3N_j^{1-\alpha}.
$$
若该峰对 $\sum_{k=1}^n S_k$ 有贡献，则 $n>\frac34N_j$，从而 $N_j<\frac43n$。利用 $1-\alpha>0$ 与 $N_{j+1}=4N_j$，得到
$$
\begin{aligned}
0\le\sum_{k=1}^nS_k
&\le3\sum_{N_j<4n/3}N_j^{1-\alpha}\\
&\le
\frac{3(4n/3)^{1-\alpha}}{1-4^{-(1-\alpha)}}.
\end{aligned}
$$
因此 $\sigma_n=O(n^{-\alpha})$。但在峰顶，
$$
S_{N_j}=N_j^{-p},
\qquad N_j^\beta S_{N_j}=N_j^{\beta-p}\longrightarrow\infty
\quad(\beta>p).
$$
故对每个 $\beta>\frac\alpha2$，均有 $S_n\ne O(n^{-\beta})$。最优性得证。

## 可迁移的数学思想

- **平均信息要局部化。** 遇到累计和或平均值的收敛，先取两个相隔适当距离的累计和之差，得到局部平均；直接相邻相减往往会放大误差。
- **单侧条件要配合观察方向。** 下界限制下降速度：向后看给当前值的上界，向前看给下界。不能擅自把 $a_n\ge-C/n$ 改写成 $|a_n|\le C/n$。
- **误差平衡应与反例面积对应。** 估计中的两项确定窗口宽度；稀疏峰的高度、宽度和总面积则检验该尺度能否改进。本构造的面积求和使用 $\alpha<1$，不能不经修改外推到 $\alpha=1$。

最容易误用的是恒等式 $S_n=n\sigma_n-(n-1)\sigma_{n-1}$：$e_n\to0$ 不保证 $ne_n-(n-1)e_{n-1}\to0$。本题允许向上突增，真正排除持续偏离的是下降速度限制与平均收敛的共同作用。

## 选题依据与连续性记录

依据：已核读真题汇编中 2024 年数学分析第 10 题，其条件为 $a_n=o(1/n)$，由 $\sigma_n\to\sigma$ 推出 $S_n\to\sigma$。本题是围绕该结构整理的强化训练，增加单侧条件、定量速度和最优性构造，不是原卷题，不主张原创性。另核读 2025 年第六、七题，分别涉及一致收敛和幂级数端点性质；这里只说明近年存在相关考查，不据此宣称本命题连续复现或给出频率排名。

009｜2026-12-13｜数项级数与平均收敛｜单侧 $a_n\ge-C/n$ 下由平均恢复部分和，并证明速度指数减半最优｜前后移动窗口、误差平衡、稀疏三角峰｜已提供；训练变式，具体出处未核实｜已对照每日 001—008 的题面或连续记录及现有相关讲义，其他不可访问历史未作全面去重声明；下一期结合真题依据与去重结果确定，优先复核含参积分的交换条件。

<!-- /daily-fold -->

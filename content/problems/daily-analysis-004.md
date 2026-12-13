---
title: "第 004 期｜级数与函数逼近"
description: "级数与函数逼近 · 历史推送重构版"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-08"
updated_at: "2026-12-13"
math_font: cm-ams
page_style: s
---

据历史推送记录恢复题面与核心命题，证明和提示重新整理；非逐字原稿，未核实具体题目出处。

建议用时 30—45 分钟。

## 题目

设 $a_1\ge a_2\ge\cdots\ge0$，且 $a_n\to0$。证明正弦级数

$$
\sum_{n=1}^\infty a_n\sin(nx)
$$

在整个 $\mathbb R$ 上一致收敛，当且仅当

$$
\lim_{n\to\infty}na_n=0.
$$

在证明充分性时，给出对 $x$ 一致的有限尾和估计。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

一致柯西条件允许取依赖 $n$ 的点。试在一段长度约为 $n$ 的指标区间上，使正弦因子同时保持正且离零有统一距离。

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

由周期性与奇性，只需控制 $0\le x\le\pi$。固定 $x$ 时，正弦部分和的上界会随 $x\downarrow0$ 变差；在 $k$ 约为 $1/x$ 处分段。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

记 $A_N=\sup_{k\ge N}ka_k$。低频段用 $|\sin(kx)|\le kx$，高频段用分部求和和单调性，将两段都控制为 $A_N$ 的常数倍。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 同号累积与振荡抵消

一致收敛最难控制的是靠近整周期的点。这里有两股相反的作用。$x$ 越小，正弦越小，但同号项也能积累得越久。恰在 $kx$ 达到常数量级时，可以读出对系数的要求。

**证明。** 若级数一致收敛，允许在第 $n$ 个尾段选取专门的点 $x_n=\pi/(2n)$。从 $\lceil n/2\rceil$ 到 $n$，相位都在 $[\pi/4,\pi/2]$ 内。故

$$
0\le\frac{na_n}{2\sqrt2}
\le\sum_{k=\lceil n/2\rceil}^{n}a_k\sin(kx_n)\longrightarrow0.
$$

反之，设 $A_N=\sup_{k\ge N}ka_k\to0$。由奇性和周期性，只需估计 $0<x\le\pi$，在零点尾和为零。任取 $M\ge N$，以 $m=\lfloor1/x\rfloor$ 为界。对 $N\le k\le\min(m,M)$，每项绝对值不超过 $ka_kx\le A_Nx$，总和不超过 $mA_Nx\le A_N$。

剩下的一段从 $l=\max(N,m+1)$ 开始。若 $l\le M$，由等比求和及 $\sin(x/2)\ge x/\pi$，

$$
\left|B_j\right|=\left|\sum_{k=l}^{j}\sin(kx)\right|
\le\frac1{\sin(x/2)}\le\frac{\pi}{x}.
$$

此时 $lx>1$，用单调性作分部求和，

$$
\begin{aligned}
\left|\sum_{k=l}^M a_k\sin(kx)\right|
&=\left|a_M B_M+\sum_{j=l}^{M-1}(a_j-a_{j+1})B_j\right|\\
&\le\frac{\pi a_l}{x}\le\frac{\pi A_N}{lx}\le\pi A_N.
\end{aligned}
$$

空段按零计。合起来便有对每个 $M\ge N$ 都成立的估计

$$
\sup_{x\in\mathbb R}\left|\sum_{k=N}^M a_k\sin(kx)\right|
\le(1+\pi)A_N.
$$

右端趋于零，故由一致柯西准则得证。

**回看。** 同一尺度在两边各用了一次。必要性选一整段同号项测出大小，充分性到同号积累可能结束的地方才开始用抵消。若去掉单调性，系数差的绝对值总和就不能由首项控制。

<!-- /daily-fold -->

---
title: "第 004 期｜级数与函数逼近"
description: "级数与函数逼近 · 历史推送重构版"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-08"
updated_at: "2026-12-08"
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

## 思路分析

固定非零 $x$ 时，Dirichlet 判别法能控制级数；但 $x$ 接近零时正弦部分和的上界会变大。一致收敛所要求的额外衰减恰是 $na_n\to0$，需要把 $k x$ 小与大的两类指标分开处理。

## 证明

先设级数在 $\mathbb R$ 上一致收敛。取 $x_n=\pi/(2n)$，并记 $m_n=\lceil n/2\rceil$。对 $m_n\le k\le n$，有

$$
\frac{\pi}{4}\le kx_n\le\frac{\pi}{2},
\qquad \sin(kx_n)\ge\frac1{\sqrt2}.
$$

由 $a_k\ge a_n$，

$$
\sum_{k=m_n}^{n}a_k\sin(kx_n)
\ge\frac{(n-m_n+1)a_n}{\sqrt2}
\ge\frac{na_n}{2\sqrt2}.
$$

而 $m_n\to\infty$，由一致柯西条件知左端趋于零，故 $na_n\to0$。

反之，设 $na_n\to0$。令

$$
A_N=\sup_{k\ge N}ka_k.
$$

则 $A_N\to0$。由于有限尾和具有 $2\pi$ 周期并为奇函数，只需证明对所有 $x\in[0,\pi]$、整数 $M\ge N$ 存在统一估计。$x=0$ 时尾和为零，以下设 $0<x\le\pi$。

令 $K=\lfloor1/x\rfloor$。若低频区间非空，则

$$
\begin{aligned}
\left|\sum_{k=N}^{\min(M,K)}a_k\sin(kx)\right|
&\le x\sum_{k=N}^{\min(M,K)}ka_k\\
&\le xKA_N\le A_N.
\end{aligned}
$$

其余指标从 $l=\max(N,K+1)$ 开始。若 $l>M$，高频区间为空。否则对任意 $j\ge l$，几何级数恒等式给出

$$
\left|\sum_{k=l}^j\sin(kx)\right|
\le\frac1{\sin(x/2)}.
$$

记 $S_j=\sum_{k=l}^j\sin(kx)$。由分部求和，

$$
\sum_{k=l}^{M}a_k\sin(kx)
=a_M S_M+\sum_{k=l}^{M-1}(a_k-a_{k+1})S_k.
$$

结合单调性，

$$
\left|\sum_{k=l}^{M}a_k\sin(kx)\right|
\le\frac{a_l}{\sin(x/2)}.
$$

在 $0<x\le\pi$ 上，$\sin(x/2)\ge x/\pi$；又 $l>K$，所以 $lx>1$。故

$$
\frac{a_l}{\sin(x/2)}
\le\frac{\pi A_N}{lx}\le\pi A_N.
$$

合并两段，并将空区间的和约定为零，得到对所有 $x\in\mathbb R$、$M\ge N$ 都成立的估计

$$
\left|\sum_{k=N}^{M}a_k\sin(kx)\right|
\le (1+\pi)A_N.
$$

右端随 $N\to\infty$ 趋于零。一致柯西准则表明原级数在整个 $\mathbb R$ 上一致收敛。证毕。

## 可迁移的数学思想

- 检验一致收敛的必要条件时，可选随指标移动的点，而非局限于固定点的极限。
- 出现随参数退化的估计时，应在自然尺度上分段；此处的尺度是 $kx\approx1$。
- 分部求和利用单调性将系数差的绝对值之和化为端点值，但无单调性时不能沿用该估计。

<!-- /daily-fold -->

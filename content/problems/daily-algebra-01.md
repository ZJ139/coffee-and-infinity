---
title: "第 01 期｜秩、核、像与空间维数"
description: "矩阵方程的相容性及秩的取值范围"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-08"
updated_at: "2026-12-13"
math_font: cm-ams
page_style: s
---

2026 年 12 月 8 日 · 原创综合题 · 第 01 期重发

建议用时 35 分钟：先独立思考约 12 分钟，再按需要展开提示与解答。

## 题目

设数域 $\mathbb{F}$ 上的矩阵

$$
P\in\mathbb{F}^{n\times s},\quad B\in\mathbb{F}^{m\times s},
$$

$$
Q\in\mathbb{F}^{t\times m},\quad C\in\mathbb{F}^{t\times n}.
$$

考虑关于未知矩阵 $X\in\mathbb{F}^{m\times n}$ 的方程组

$$
XP=B,\qquad QX=C.
$$

**（1）** 证明方程组有解的充分必要条件为

$$
\ker P\subseteq\ker B,\qquad \mathrm{Im}\,C\subseteq\mathrm{Im}\,Q,
$$

$$
QB=CP.
$$

**（2）** 若方程组有解，记

$$
p=\mathrm{rank}\,P,\quad q=\mathrm{rank}\,Q,
$$

$$
b=\mathrm{rank}\,B,\quad c=\mathrm{rank}\,C,\quad d=\mathrm{rank}(QB).
$$

证明所有解的秩的最小值与最大值分别为

$$
r_{\min}=b+c-d,
$$

$$
r_{\max}=\min\{n-p+b,\ m-q+c\}.
$$

**（3）** 证明介于 $r_{\min}$ 与 $r_{\max}$ 之间的每一个整数均可作为某个解的秩。

<!-- daily-fold:提示 1 · 点击展开 -->

把矩阵理解为线性映射。$XP=B$ 究竟规定了 $X$ 在哪个子空间上的行为？$QX=C$ 又允许 $X$ 的取值沿着哪些方向改变？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

令 $D=\mathrm{Im}\,B$、$N=\ker Q$。对限制映射 $Q|_{\mathrm{Im}\,X}$ 使用秩—零化度定理，并比较 $D\cap N$ 与 $\mathrm{Im}\,X\cap N$。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

令 $U=\mathrm{Im}\,P$，尝试构造

$$
\mathbb{F}^n=U\oplus L\oplus K,
$$

使 $C(L)$ 补足 $C(U)$ 在 $\mathrm{Im}\,C$ 中缺少的部分，而 $K\subseteq\ker C$。哪些部分承担“必须补足的秩”，哪些部分可以自由调节？

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 先补足必需的像

把 $X$ 想成一张尚未填完的线性映射表。$XP=B$ 已经指定了它在 $\operatorname{Im}P$ 上的值，$QX=C$ 则只规定每个值经过 $Q$ 后要到哪里。能调节秩的地方，恰好是定义域里还没指定、又被 $C$ 送到零的方向。

**证明。** 记 $V=\mathbb F^n$，$U=\operatorname{Im}P$，$D=\operatorname{Im}B$，$N=\ker Q$。若有解，则 $P\alpha=0$ 必推出 $B\alpha=0$，$C$ 的像包含于 $Q$ 的像，且 $QB=QXP=CP$。这就得到三个必要条件。

反过来，由第一个条件可在 $U$ 上良定义 $T(P\alpha)=B\alpha$。于是 $T(U)=D$，第三个条件恰好说明 $QT=C|_U$。特别地，

$$
Q(D)=C(U),\qquad \dim C(U)=d,\qquad
\dim(D\cap N)=b-d.
$$

对任何可能的解，$Q$ 把 $\operatorname{Im}X$ 映满 $\operatorname{Im}C$，故

$$
\operatorname{rank}X=c+\dim(\operatorname{Im}X\cap N).
$$

交空间至少包含 $D\cap N$，至多为 $N$，故秩在 $b+c-d$ 与 $c+m-q$ 之间。又从 $U$ 扩基到 $V$ 只多出 $n-p$ 个向量，故秩还不超过 $b+n-p$。

**让每一个秩都出现。** 先只补足 $C(U)$ 缺少的 $c-d$ 个方向。在 $\operatorname{Im}C$ 中选 $C(U)$ 的补空间的一组基，为这些基向量各取一个 $C$ 下的原像，令其张成 $L$。于是 $C|_L$ 单射，$C(L)\cap C(U)=0$，且 $V=U+L+\ker C$。在 $\ker C$ 中给 $U\cap\ker C$ 取补空间 $K$，便有

$$
V=U\oplus L\oplus K,\qquad \dim K=n-p-c+d.
$$

直性可由对零关系先作用 $C$ 消去 $L$ 分量，再用 $K\cap U=0$ 看出。

在 $U$ 上取 $X=T$。在 $L$ 的每个基向量 $l$ 上，由第二个相容条件选 $Xl$ 使 $QXl=Cl$。于是 $X(L)$ 与 $D$ 直和，因为二者经 $Q$ 后分别落入互补的 $C(L)$ 和 $C(U)$，且 $Q$ 在 $X(L)$ 上单射。因此

$$
\dim X(U\oplus L)=b+c-d,\qquad X(U\oplus L)\cap N=D\cap N.
$$

在 $K$ 上先令 $X=0$，便得到最小秩的解，也证了相容条件的充分性。若要再添秩，在 $N$ 中给 $D\cap N$ 取补空间 $N_0$，其维数为 $m-q-b+d$。把 $X|_K$ 改为任意秩为 $j$ 的映射 $K\to N_0$，既不动 $XP$，也不动 $QX$。新像与旧像交为零，故秩恰为 $b+c-d+j$。取两边的基，令前 $j$ 个基向量对应、其余映为零，就能实现

$$
0\le j\le\min(n-p-c+d,\ m-q-b+d)
$$

中的每个整数。加上 $b+c-d$，上端恰为 $\min(n-p+b,m-q+c)$，三问同时得证。

**回看。** 若从一个任意特解出发加齐次解，两个像可能重叠。先让必须补足的像恰好够用，再把新增方向放进 $N_0$，秩才会逐个相加。

**闭卷自检。** 若 $P=B=0$，只剩 $QX=C$，如何不套公式直接读出秩的范围？

<!-- daily-fold:点击核对迁移自检 -->

先在 $\ker C$ 的补空间上把 $C$ 的一组像基提升为 $Q$ 的原像。这些原像线性无关，且其张成空间与 $\ker Q$ 交为零，已经贡献 $c$ 维。把 $\ker C$ 任意映入 $\ker Q$，可再增加从零到 $\min(n-c,m-q)$ 的任意整数维。故在相容时，秩从 $c$ 到 $\min(n,m-q+c)$ 取遍。

<!-- /daily-fold -->

<!-- /daily-fold -->

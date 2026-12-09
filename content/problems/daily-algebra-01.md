---
title: "第 01 期｜秩、核、像与空间维数"
description: "矩阵方程的相容性及秩的取值范围"
category: daily-algebra
subject: "高等代数 · 每日压轴题"
tags: [每日压轴题, 高等代数]
created_at: "2026-12-08"
updated_at: "2026-12-08"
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

**证明。** 将矩阵视为线性映射，记

$$
V=\mathbb{F}^n,\quad W=\mathbb{F}^m,
$$

$$
U=\mathrm{Im}\,P,\quad D=\mathrm{Im}\,B,\quad N=\ker Q.
$$

若方程组有解，则 $P\alpha=0$ 蕴含 $B\alpha=XP\alpha=0$，故 $\ker P\subseteq\ker B$。由 $QX=C$ 得 $\mathrm{Im}\,C\subseteq\mathrm{Im}\,Q$，而 $QB=QXP=CP$。三个条件均为必要条件。

反之，假设三个条件成立。定义

$$
T:U\longrightarrow W,\qquad T(P\alpha)=B\alpha.
$$

若 $P\alpha=P\beta$，则 $\alpha-\beta\in\ker P\subseteq\ker B$，从而 $B\alpha=B\beta$，所以 $T$ 定义良好，且显然线性。此外，

$$
QT(P\alpha)=QB\alpha=CP\alpha,
$$

故

$$
QT=C|_U,\qquad \mathrm{Im}\,T=D.
$$

原问题于是转化为：将 $T$ 从 $U$ 延拓到整个 $V$，同时保持 $QX=C$，并控制延拓的秩。下面先找出任意解必须满足的界，再统一构造满足这些界的解。

## 任意解的秩界

若 $X$ 是一个解，则 $D\subseteq\mathrm{Im}\,X$。对限制映射 $Q|_{\mathrm{Im}\,X}$ 使用秩—零化度定理，得到

$$
\mathrm{rank}\,X=\dim Q(\mathrm{Im}\,X)+\dim(\mathrm{Im}\,X\cap N)
$$

$$
=c+\dim(\mathrm{Im}\,X\cap N).\qquad (1)
$$

又对 $Q|_D$ 使用同一定理，有

$$
\dim(D\cap N)=\dim D-\dim Q(D)=b-d.
$$

由于 $D\cap N\subseteq\mathrm{Im}\,X\cap N$，式（1）给出

$$
\mathrm{rank}\,X\geq b+c-d.
$$

同时，$\dim N=m-q$，所以

$$
\mathrm{rank}\,X\leq m-q+c.
$$

另一方面，取 $U$ 在 $V$ 中的补空间 $U'$。由于 $X|_U=T$，有

$$
\mathrm{rank}\,X=\dim(X(U)+X(U'))
$$

$$
\leq b+\dim U'=n-p+b.
$$

因此每个解都满足

$$
b+c-d\leq\mathrm{rank}\,X\leq\min\{n-p+b,\ m-q+c\}.\qquad (2)
$$

## 适配约束的定义域分解

由相容条件 $QB=CP$，可知

$$
C(U)=\mathrm{Im}(CP)=\mathrm{Im}(QB),\qquad \dim C(U)=d.
$$

在 $\mathrm{Im}\,C$ 中选取 $C(U)$ 的补空间 $H$，即

$$
\mathrm{Im}\,C=C(U)\oplus H.
$$

取 $H$ 的一组基，在 $C$ 下逐一选取原像，以这些原像张成 $L$。于是 $C|_L:L\to H$ 是同构，因而

$$
\dim L=c-d.
$$

再在 $\ker C$ 中选取 $U\cap\ker C$ 的补空间 $K$，即

$$
\ker C=(U\cap\ker C)\oplus K.
$$

我们断言

$$
V=U\oplus L\oplus K.\qquad (3)
$$

事实上，对任意 $v\in V$，由 $Cv\in C(U)\oplus C(L)$，存在 $u\in U$、$l\in L$，使 $v-u-l\in\ker C$。再利用 $\ker C$ 的分解，可知 $V=U+L+K$。

若 $u+l+k=0$，施加 $C$ 得 $Cu+Cl=0$。由于 $C(U)\cap C(L)=\{0\}$，故 $Cu=Cl=0$。由 $C|_L$ 单射得 $l=0$；而此时 $u=-k$ 同时属于 $U\cap\ker C$ 与 $K$，故 $u=k=0$。式（3）得证，且

$$
\dim K=n-p-c+d.
$$

## 统一构造：可解性与所有整数秩

由于 $C(L)\subseteq\mathrm{Im}\,Q$，在 $L$ 的一组基上逐一选择 $C$ 值在 $Q$ 下的原像，并作线性延拓，得到映射

$$
S:L\longrightarrow W,\qquad QS=C|_L.
$$

任取线性映射 $R:K\to N$，利用式（3）定义

$$
X(u+l+k)=Tu+Sl+Rk.\qquad (4)
$$

由于 $X|_U=T$，立刻有 $XP=B$。又因为 $K\subseteq\ker C$，且 $R(K)\subseteq\ker Q$，所以

$$
QX(u+l+k)=QTu+QSl+QRk
$$

$$
=Cu+Cl=C(u+l+k).
$$

故式（4）确实给出一个解，可解性的充分性得证。

接下来控制其秩。若 $Sl\in D+N$，施加 $Q$ 得 $Cl\in Q(D)=C(U)$；而 $Cl\in H$，所以 $Cl=0$。由于 $C|_L$ 单射，$l=0$。因此

$$
S(L)\cap(D+N)=\{0\}.
$$

同时 $S$ 单射，故 $\dim S(L)=c-d$。由 $R(K)\subseteq N$，得到

$$
\mathrm{Im}\,X=(D+R(K))\oplus S(L),
$$

$$
\mathrm{rank}\,X=b+c-d+\dim R(K)-\dim(R(K)\cap D).\qquad (5)
$$

现在在 $N$ 中选取 $D\cap N$ 的补空间 $N_0$：

$$
N=(D\cap N)\oplus N_0.
$$

于是

$$
\dim N_0=m-q-b+d.
$$

将 $R$ 的值域限制在 $N_0$ 内。因为 $N_0\subseteq N$ 且 $N_0\cap(D\cap N)=\{0\}$，所以 $N_0\cap D=\{0\}$，式（5）简化为

$$
\mathrm{rank}\,X=b+c-d+\mathrm{rank}\,R.\qquad (6)
$$

令

$$
a=\dim K=n-p-c+d,\qquad e=\dim N_0=m-q-b+d.
$$

对任意整数 $0\leq j\leq\min\{a,e\}$，分别取 $K$、$N_0$ 的基 $k_1,\ldots,k_a$ 与 $z_1,\ldots,z_e$，定义 $R(k_i)=z_i$（$1\leq i\leq j$），其余基向量映为零，即得到秩恰为 $j$ 的映射。零维情形按空基理解，$j=0$ 时取零映射。

因此式（6）中的秩取遍从 $b+c-d$ 到

$$
b+c-d+\min\{n-p-c+d,\ m-q-b+d\}
$$

$$
=\min\{n-p+b,\ m-q+c\}
$$

之间的每一个整数。结合式（2），最小秩、最大秩及中间各整数秩的可达性全部得证。

## 关键观察与构造动机

**两个方程分别约束什么？** $XP=B$ 固定 $X$ 在 $U=\mathrm{Im}\,P$ 上的行为；$QX=C$ 规定 $Xv$ 经 $Q$ 观察后的结果，因而允许沿 $\ker Q$ 方向调整。这使“解矩阵方程”转化为“延拓一个已知映射”。

**为什么会出现 $b+c-d$？** 已有像空间 $D$ 贡献 $b$ 维；但它经 $Q$ 只能覆盖 $C(U)$ 的 $d$ 维。为了覆盖整个 $\mathrm{Im}\,C$，必须再补入 $c-d$ 个独立方向，所以不可压缩的秩是 $b+c-d$。严格的下界来自式（1）。

**为什么把定义域分成三块？** $U$ 承担已经固定的行为，$L$ 负责补齐 $C$ 像空间中缺少的方向，$K\subseteq\ker C$ 则留下真正可以自由调节的部分。这三种角色自然决定了式（3）。

**为什么还要选择 $N_0$？** 如果把自由部分映入 $D\cap N$，新增向量可能已经属于旧像空间，不能增加秩。选取补空间 $N_0$ 后，每增加一个独立像向量就恰好增加一个秩，得到式（6）。

**如何理解两个上界？** $n-p+b$ 来自定义域：$U$ 外只有 $n-p$ 个独立方向可用。$m-q+c$ 来自值域：已由 $Q$ 观察到的 $c$ 维之外，至多再容纳 $\ker Q$ 中的 $m-q$ 维。

**适用范围与考场识别。** 证明只使用有限维空间的补空间、基的延拓和秩—零化度定理，适用于任意数域。看到左右两侧同时约束未知矩阵，或要求“最小秩、最大秩、所有可能秩”时，可以优先寻找限制映射、核方向与适配的直和分解。

## 闭卷重构

合上解答，在 5 分钟内写出：三个相容条件；式（1）的来源；$U,L,K$ 的定义与维数；$N_0$ 的选择原因；如何构造秩恰为 $b+c-d+j$ 的解。

迁移自检：若 $P=0$ 且 $B=0$，问题退化为 $QX=C$。请独立推导最小秩与最大秩，再对照本题公式。

<!-- daily-fold:点击核对迁移自检 -->

此时 $p=b=d=0$。在 $\mathrm{Im}\,C\subseteq\mathrm{Im}\,Q$ 的前提下，最小秩为 $c$，最大秩为 $\min\{n,m-q+c\}$，其间每个整数均可达到。

<!-- /daily-fold -->

<!-- /daily-fold -->

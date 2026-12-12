---
title: "第 007 期｜振荡积分的误差能有多小？"
description: "从周期平均深入到两阶误差，确定所有聚点与极限存在的条件。"
category: daily-analysis
subject: "数学分析 · 每日压轴题"
tags: [每日压轴题, 数学分析]
created_at: "2026-12-11"
updated_at: "2026-12-12"
math_font: cm-ams
page_style: s
---

数学分析 · 第 007 期 · 2026 年 12 月 11 日（北京时间）

本题从周期平均的经典命题出发，追问其误差，属于深化训练。建议独立思考 35—45 分钟。

## 问题 007

给定实函数 $f\in C^2[0,1]$。对每个实数 $\lambda>0$，定义

$$
E_f(\lambda)=\int_0^1 f(x)|\cos(\lambda x)|\,dx
-\frac2\pi\int_0^1f(x)\,dx .
$$

**（1）** 证明 $E_f(\lambda)=O(\lambda^{-1})$。求当 $\lambda\to+\infty$ 时，$\lambda E_f(\lambda)$ 的全部聚点，并把所得集合的端点显式写出。

**（2）** 给出 $\lambda^2 E_f(\lambda)$ 在 $\lambda\to+\infty$ 时有有限极限的充要条件，求出此极限。进一步刻画何时有 $E_f(\lambda)=o(\lambda^{-2})$。

这里的聚点指沿某个实数列 $\lambda_n\to+\infty$ 得到的有限极限。不得预先把参数限制为周期的整数倍。

## 独立思考

<!-- daily-fold:提示 1 · 点击展开 -->

把两项合到同一个积分中。所得周期函数的平均值是多少？对它从零开始积分，经过一个完整周期后，原函数的值发生怎样的变化？

<!-- /daily-fold -->

<!-- daily-fold:提示 2 · 点击展开 -->

分部积分时单独保留上端点的项。检查第一次得到的原函数在一个周期内是否也具有零平均值，可利用关于半个周期的对称性。

<!-- /daily-fold -->

<!-- daily-fold:提示 3 · 点击展开 -->

第二个原函数的周期平均未必为零。把它拆成常数与零均值函数，再用固定相位的序列 $\lambda_n=n\pi+s$ 检验极限是否唯一。

<!-- /daily-fold -->

<!-- daily-fold:点击查看完整解答 -->

## 思路分析

周期平均只解释了误差趋于零。要知道放大后还剩什么，需要保留积分区间末端没有走完的那段周期。对去掉均值的函数取原函数，分部积分恰好把这段相位留在边界上。再做一次时，必须把第二个原函数自身的均值算进去。

## 证明

在实轴上定义

$$
g(t)=|\cos t|-\frac2\pi,\qquad
P(t)=\int_0^t g(u)\,du,\qquad
Q(t)=\int_0^t P(u)\,du .
$$

由于 $\int_0^\pi g=0$，函数 $P$ 以 $\pi$ 为周期。又因 $g(\pi-t)=g(t)$，代换给出 $P(\pi-t)=-P(t)$，所以 $\int_0^\pi P=0$。因此 $Q$ 也以 $\pi$ 为周期，且 $Q(\pi-t)=Q(t)$。两个原函数均有界，并且都在零点取零值。

### 边界项保存了相位

利用 $P'=g$ 和 $Q'=P$ 连续分部积分两次，得到精确等式

$$
\begin{aligned}
E_f(\lambda)
&=\frac{f(1)P(\lambda)}{\lambda}
-\frac1\lambda\int_0^1 f'(x)P(\lambda x)\,dx\\
&=\frac{f(1)P(\lambda)}{\lambda}
-\frac{f'(1)Q(\lambda)}{\lambda^2}\\
&\quad+\frac1{\lambda^2}\int_0^1 f''(x)Q(\lambda x)\,dx .
\end{aligned}
$$

后两项均为 $O(\lambda^{-2})$。这就证明了所需的阶估计，同时给出

$$
\lambda E_f(\lambda)=f(1)P(\lambda)+O(\lambda^{-1}).
$$

在 $0\le t\le\frac{\pi}{2}$ 上，$P(t)=\sin t-\frac{2t}{\pi}$。它两端为零，先增后减，最大值在 $\theta=\arccos\frac2\pi$ 处取得。由反对称性，$P$ 的值域为 $[-M,M]$，其中

$$
M=\sqrt{1-\frac4{\pi^2}}-\frac2\pi\arccos\frac2\pi .
$$

误差趋于零，故所有聚点都在闭区间 $[-|f(1)|M,|f(1)|M]$ 内。反之，区间内任一点都可以写成 $f(1)P(s)$，取 $\lambda_n=n\pi+s$ 即可达到。若 $f(1)=0$，这个区间退化为单点 $\{0\}$，结论仍成立。

### 第二个原函数的平均值

在前半个周期上直接积分得

$$
Q(t)=1-\cos t-\frac{t^2}{\pi}.
$$

利用 $Q(\pi-t)=Q(t)$，它的平均值为

$$
\begin{aligned}
\mu&=\frac1\pi\int_0^\pi Q(t)\,dt\\
&=\frac2\pi\int_0^{\frac{\pi}{2}}
\left(1-\cos t-\frac{t^2}{\pi}\right)dt\\
&=1-\frac2\pi-\frac{\pi}{12}.
\end{aligned}
$$

由于 $P$ 在前半周期内部为正，$Q(0)=0$ 且 $Q(\frac{\pi}{2})=1-\frac{\pi}{4}>0$，结合对称性知 $\mu>0$。

下面说明对任意 $h\in C[0,1]$ 都有

$$
\int_0^1h(x)Q(\lambda x)\,dx
\longrightarrow \mu\int_0^1h(x)\,dx .
$$

令 $B(t)=\int_0^t(Q(u)-\mu)\,du$。它是有界的周期函数。对任意固定子区间 $[a,b]$，

$$
\int_a^b \bigl(Q(\lambda x)-\mu\bigr)\,dx
=\frac{B(\lambda b)-B(\lambda a)}{\lambda}
\longrightarrow0.
$$

有限线性组合给出阶梯函数的结论。由一致连续性，对任意 $\varepsilon>0$ 可取固定的阶梯函数 $h_\varepsilon$ 使 $\|h-h_\varepsilon\|_\infty<\varepsilon$。替换所产生的误差至多为 $\varepsilon\|Q-\mu\|_\infty$，与 $\lambda$ 无关。先令 $\lambda\to+\infty$ 再令 $\varepsilon\to0$ 即完成证明。这里没有对 $f''$ 再求导。

### 有限极限的充要条件

若 $\lambda^2 E_f(\lambda)$ 有有限极限，则 $\lambda E_f(\lambda)\to0$，由第（1）问必有 $f(1)=0$。在此条件下，把平均公式用于 $h=f''$，得到

$$
\begin{aligned}
\lambda^2 E_f(\lambda)
={}&-f'(1)Q(\lambda)\\
&+\mu\bigl(f'(1)-f'(0)\bigr)+o(1).
\end{aligned}
$$

分别取 $\lambda_n=n\pi$ 与 $\lambda_n=n\pi+\frac{\pi}{2}$。由于 $Q(0)\ne Q(\frac{\pi}{2})$，两列极限相同的必要条件是 $f'(1)=0$。反过来，若 $f(1)=f'(1)=0$，上式立即给出

$$
\boxed{\lim_{\lambda\to+\infty}\lambda^2 E_f(\lambda)
=-\left(1-\frac2\pi-\frac{\pi}{12}\right)f'(0).}
$$

最后，$\mu>0$ 保证 $E_f(\lambda)=o(\lambda^{-2})$ 当且仅当

$$
f(1)=f'(1)=f'(0)=0 .
$$

这里没有关于 $f(0)$ 的限制。第一次分部积分的下端点项已由 $P(0)=0$ 自动消失。

## 考场迁移

**要估计阶数，先消去均值。** 零均值的周期函数才有周期原函数，每次分部积分都能换出一个参数的倒数。继续做之前，应重新检查原函数的均值。

**要证明极限不存在，可以固定相位。** 只看整周期会把两个边界项同时消去，恰好掩盖最需要识别的振荡。再选一个使原函数取不同值的相位，便能检验必要性。

**只剩连续性时，改用固定分割。** 先用阶梯函数逼近，再让参数增大。若让分段数随参数一起增长，就不能直接把每段的误差趋零相加。

<!-- /daily-fold -->

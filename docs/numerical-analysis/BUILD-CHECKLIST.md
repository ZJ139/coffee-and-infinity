# 数值分析 · 课程建设清单

教材为 Endre Süli 与 David F. Mayers 合著的 *An Introduction to Numerical Analysis*（Cambridge University Press，2003）。中文讲义保留原书章节、定义、定理、例与习题编号。正文独立讲解，原书未交代的条件、补充证明、勘误和独立训练分别标明。无需将原书上传至公开仓库。

[课程首页](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/) · [导读](https://zj139.github.io/coffee-and-infinity/notes/02d32997ca02560c5a06b91a/) · [习题索引与校注](https://zj139.github.io/coffee-and-infinity/notes/f22c773fbdd0db22f62514b9/)

## 范围与顺序

目录以教材印刷第 iii—vi 页为准。14 章 106 节含章末注记。§5.7.1、§5.7.2 从属于 §5.7，章末习题与附录另计。目录只链接实际存在的讲义，发布进度与正式站验收分别核对。

| 批次 | 教材范围 | 学习目标 |
| --- | --- | --- |
| N01 | §1.1—1.4 | 从残差和不动点构造可判停的算法，再用松弛和牛顿法加速 |
| N02 | §1.5—1.8 | 从差商过渡到割线法，对照二分法的区间保证，讨论全局行为，完成习题 1.9 起的余题 |
| N03 | §2.1—2.6 | 共享同一次消元与 LU 分解，比较选主元和多右端项的代价 |
| N04 | §2.7—2.10 | 从病态线性方程组到最小二乘，区分问题的条件与计算稳定性 |
| N05 | 第 3 章 | 利用正定性、带状结构与单调性 |
| N06 | 第 4 章 | 将第一章的方法推广到向量，讨论局部与全局收敛 |
| N07、N08 | §5.1—5.6、§5.7—5.11 | 从对称变换和特征值定位过渡到 QR 迭代、逆迭代与扰动 |
| N09、N10 | 第 6、7 章 | 从插值误差到数值微分、复化求积与外推 |
| N11、N12 | 第 8、9 章 | 比较一致最佳逼近与正交投影 |
| N13、N14 | 第 10、11 章 | 正交多项式如何给出高斯节点，分片低次多项式如何保留光滑性 |
| N15、N16 | §12.1—12.5、§12.6—12.13 | 单步法、线性多步法、稳定性与刚性 |
| N17、N18 | 第 13、14 章 | 从边值问题的差分离散到有限元与后验误差估计 |

每批可按内容密度再拆分。后续先核对实际目录与线上状态，避免重复。参考附录 A 的分析结论时就地写明所需条件。附录 B 作为教材历史资料另列。

## N01 校核记录

- [导读](https://zj139.github.io/coffee-and-infinity/notes/02d32997ca02560c5a06b91a/)从复化中点法切入，给出测量误差与计算成本的权衡。独立于 106 节。
- §1.1—1.4 对应印刷第 1—25 页，定义 1.1—1.7、定理 1.1—1.9、例 1.1—1.8，含章末第 35—37 页习题 1.1—1.8。每节 4 道原创训练，均有解答。
- 校注重点为定理 1.6 的有限步命中、定理 1.7 的松弛因子符号与习题 1.2 的定义域。习题 1.4、1.6、1.7 各自明确收敛阶所需条件。
- 网页源稿、独立 TeX 与逐节 A4 PDF 同步生成。导读、四节正文依次为 3、4、9、5、11 页。印刷版按指定傅里叶反演参考文档，正文使用 Fandol 宋体，标题加粗宋体，标准 Computer Modern 数学字形。
- 本地检查了 8 张数表 39 行、3 幅矢量图、33 个节内目录目标、8 个跨页习题目标。导读、正文、校注页共 1284 组公式图与 MathML。正式验收查对应提交的 Publish mathematics website 工作流中 verify-live 作业，逐一核对规范网址和 PDF 散列值。

## N02 校核记录

- [§1.5 割线法](https://zj139.github.io/coffee-and-infinity/notes/e97c9cfb90b51b593da5302e/)、[§1.6 二分法](https://zj139.github.io/coffee-and-infinity/notes/2cd3d319a0f1eb320d864ef2/)、[§1.7 迭代的全局行为](https://zj139.github.io/coffee-and-infinity/notes/15917346fc3318ce6d9cfbd4/)、[§1.8 注记](https://zj139.github.io/coffee-and-infinity/notes/ca284b822ed8425289112d1a/) 对应第 25—35 页，包含注 1.3、定义 1.8、定理 1.10、表 1.3、表 1.4 以及第 37—38 页习题 1.9—1.12。第一章 8 节、12 道教材题及 32 道原创题齐全。下一批 N03 从第 39 页 §2.1 开始。
- 本批 4 份逐节 PDF 依次为 6、6、8、5 页，沿用 N01 的版式和字体。含 3 幅同源矢量图。新讲义和修订后的索引合计 1029 组 SVG 与 MathML，新讲义有 24 个节内目录目标。索引直达全部 12 道章末题。
- 新增 5 张数表 41 行，第一章共 80 行。独立复算割线法第 5 项、二分法折半次数、Logistic 轨道前 813 步与灵敏度，用有理数区间复核表 1.4 的 13 行，另用精确分数核对章末三次方程的八位小数。教材式 (1.36) 的五个下标按给定初值各需加一。
- [牛顿法初值实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#newton-experiment) 比较表 1.4 的 12 对相邻初值。网页以双精度演示，严格的判定区间见 §1.7 与复算脚本。正式站验收会逐对检查终点，验证前进、后退和重置，并比对习题索引与正文标题。
- N01 的正式验收见[窄屏修正后的发布记录](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51130044474)。各次验收结果以相应发布工作流的 verify-live 作业为准。

## N03 校核记录

- [§2.1 引言](https://zj139.github.io/coffee-and-infinity/notes/c1866fdb87c6b76e952361d3/)、[§2.2 高斯消元法](https://zj139.github.io/coffee-and-infinity/notes/4b1a330921d68ea84d967146/)、[§2.3 LU 分解](https://zj139.github.io/coffee-and-infinity/notes/a695dfad6a614be18f4e4612/)、[§2.4 选主元](https://zj139.github.io/coffee-and-infinity/notes/da11f01dafca24fb8b95c33b/)、[§2.5 利用分解求解方程组](https://zj139.github.io/coffee-and-infinity/notes/d219f8d3c2e1264db3269d18/)、[§2.6 计算量](https://zj139.github.io/coffee-and-infinity/notes/46874afb485afa6e7f000ffa/) 覆盖第 39—58 页，含定义 2.1—2.5、定理 2.1—2.3、引理 2.1、例 2.1—2.4 与第 82—83 页习题 2.1—2.6。累计 14 / 106 节。下一批 N04 从 §2.7 第 58 页及习题 2.7 第 84 页开始。
- 复算了例 2.1 的行列式、例 2.2 的三角分解、例 2.3 换行后乘子的位置、两个右端项和转置方程、习题 2.6 的逆矩阵。第 55 页式 (2.25) 首因子右下块应为逆置换，见 §2.4.4。第 57 页区分乘法次数与四则运算总数。
- [计算量实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#lu-experiment) 比较固定系数矩阵时三种求解方式。共 5 种阶数、7 种右端项数，正式验收逐一对照按列累加的计数并检查重置。三阶两列的参考值依次为 43、56、78。
- 本批 6 份 PDF 依次为 5、6、6、6、5、6 页，共 34 页。含 3 幅同源矢量图、24 道原创题。新讲义的 1094 组公式与修订索引的 46 组公式已逐篇核对 SVG 和 MathML。6 节有 33 个节内目录目标，索引直达累计 18 道教材题。
- [N02 正式站验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51211241894/job/158200261598)已通过。[N03 首轮正式核验](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51224814155/job/158232141199)确认 6 篇讲义、下载、35 组实验与 18 个习题链接均通过，索引在 320 像素宽度下多出 4 像素。已将两处校注的页码与说明分开，最终验收以修订版的 verify-live 为准。

## N04 校核记录

- [§2.7 范数与条件数](https://zj139.github.io/coffee-and-infinity/notes/d9d92840b758ddc557398d19/)、[§2.8 希尔伯特矩阵](https://zj139.github.io/coffee-and-infinity/notes/b84a37ffe1716cf53175ad8a/)、[§2.9 最小二乘法](https://zj139.github.io/coffee-and-infinity/notes/9bbc2f4abb33ddf1f312f944/)、[§2.10 注记](https://zj139.github.io/coffee-and-infinity/notes/314165b3a1956c6b6b15e8ad/) 对应第 58—82 页，含定义 2.6—2.12、引理 2.2、定理 2.4—2.14、例 2.5—2.7 及第 84—86 页习题 2.7—2.15。第二章 10 节和 15 道教材题齐全。前两章共 18 / 106 节，27 道教材题及 72 道原创训练。下一批 N05 从第 87 页 §3.1 开始。
- 核对第 61 页凸性证明的指数、第 69 页有限扰动与无穷小扰动的区别、第 73 页渐近式的矩阵阶数、第 74 页表题的真解记号及第 82 页奇异值分解的尺寸。习题 2.7 单独说明取等所需的最优列和界。
- [残差实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#condition-experiment) 固定同样大小的偏差，比较沿不同方向的扰动。5 种系数与 5 种偏差共 25 组。数值、对数坐标与重置均纳入正式站核验。表 2.1 由分量比上下界复算，表 2.2 对照扰动估计，另按指定舍入顺序复算十五位十进制实验。三张表共 15 行。习题 2.15 用正交条件复查回代的结果与最小残差。
- 四份逐节 PDF 依次为 13、9、7、6 页，共 35 页。图 2.4—2.6 与网页矢量图同源。四节含 25 个节内目录目标、1261 组 LaTeX 公式与对应的 MathML。另核对索引 80 组公式。排印脚本在目录引起分页变化时继续编译到页码稳定。
- [N03 窄屏修正的正式验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51228686129/job/158253317587)已通过。本批正式站以含“数值分析 N04”的发布工作流 verify-live 结果为准。

## N05 校核记录

- [§3.1 引言](https://zj139.github.io/coffee-and-infinity/notes/b843cdbd64cbefa9ec1a0492/)、[§3.2 对称正定矩阵](https://zj139.github.io/coffee-and-infinity/notes/e29a19ad6fb306d605e19f49/)、[§3.3 三对角矩阵与带状矩阵](https://zj139.github.io/coffee-and-infinity/notes/68c1a0eb6eb42320f324e555/)、[§3.4 单调矩阵](https://zj139.github.io/coffee-and-infinity/notes/9db3f7e1adb85c7fa2bdd4bd/)、[§3.5 注记](https://zj139.github.io/coffee-and-infinity/notes/0d825fe255390493fbb5e8af/) 对应第 87—101 页。含定义 3.1—3.6、定理 3.1—3.7、例 3.1—3.3 与第 102—103 页习题 3.1—3.8。前三章共 23 / 106 节，35 道教材题及 92 道原创训练。下一批 N06 从第 104 页 §4.1 开始。
- 第 90 页顺序主子式判据须保留对称性。第 97 页区分追赶法分解与回代的条件。第 100—101 页定理 3.6 在相邻非对角元严格为负且行和非负的条件下，还需至少一个正行和。§3.4 分别用离散最小值原理和主元递推证明，§3.5 给出允许零邻项时的推广。另核对第 93—95 页的下标与符号、带状消元计数和习题 3.3、3.6、3.7 的适用范围。
- [点载荷实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#green-experiment) 展示逆矩阵的一列。7 种阶数共 50 个位置，正式验收从图上读回坐标，用三点差分检验各行、两端取值与斜率跳跃，并复核峰值、重置和深链接。复算脚本独立核验 3 至 32 阶的带宽计数、主元、行列式、逆矩阵全部 525 列及奇偶阶条件数，另查平方根分解、舍入与带内填充。
- 5 份 PDF 依次为 4、9、8、7、6 页，共 34 页，图 3.1—3.3 与网页矢量图同源。新稿有 29 个节内目录目标、1116 组 LaTeX 公式及对应的 MathML，索引另有 93 组。核对全部 35 道教材题的锚点。
- [N04 正式站验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51239869485/job/158285627129)已通过。N05 正式站证据见本批“数值分析 N05”发布工作流的 verify-live 作业。

## N06 校核记录

- [§4.1 引言](https://zj139.github.io/coffee-and-infinity/notes/a7b1fb6a130639ad624a95f5/)、[§4.2 联立迭代](https://zj139.github.io/coffee-and-infinity/notes/4f0f9d9cf13f163639c8e68c/)、[§4.3 松弛法与牛顿法](https://zj139.github.io/coffee-and-infinity/notes/6389fe0e59413b63de114f83/)、[§4.4 全局收敛性](https://zj139.github.io/coffee-and-infinity/notes/1c4e44d3007a08445796dc09/)、[§4.5 注记](https://zj139.github.io/coffee-and-infinity/notes/61042f582cd16ff087032f10/) 对应第 104—126 页，含引理 4.1、4.2、定义 4.1—4.6、定理 4.1—4.5、例 4.1—4.5 及第 126—129 页习题 4.1—4.9。各题随方法分配，索引按原书题号排列。前四章共 28 / 106 节，44 道教材题及 112 道原创训练。下一批 N07 从第 133 页 §5.1 开始。
- 例 4.4 原矩形不能保证自映。以两步递推复核表 4.1、初值精度与正确舍入。例 4.5 用分数消元核对增量、坐标和残差。三张数表共 27 行，含习题 4.9 的五个复根。第 119 页区分真实误差商与上界序列，第 123 页给出实方程组吸引域不共边界的反例。习题 4.3 用线段积分代替不成立的复中值等式。习题 4.9 明确编号和对数分支。另补全斯佩纳引理与布劳威尔不动点定理的证明。
- [圆与直线实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#circle-experiment) 在同一个圆上比较相交与相切两组方程。8 个初值共 44 种状态，覆盖初值即根、雅可比奇异、回退及重置。误差按递推式保留，验收用有理数和线性化方程独立核对。
- 五份 PDF 依次为 5、10、10、5、5 页，共 35 页。图 4.1—4.3 为矢量图，图 4.4—4.9 依第 130—132 页的六个窗口重算，组成两张三联图，保留未判定像素。网页与印刷版共用绘图脚本。五节含 33 个节内目录目标和 1294 组带 MathML 的 LaTeX 公式，校注索引另有 101 组。核对全课 44 个习题目标。
- [N05 正式站验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51246819940/job/158305812813)已通过。N06 以含“数值分析 N06”的发布工作流 verify-live 作业为准。

## N07 校核记录

- [§5.1 引言](https://zj139.github.io/coffee-and-infinity/notes/c537c2bc500e489fe9902b1d/)、[§5.2 特征多项式](https://zj139.github.io/coffee-and-infinity/notes/9764c1f3f613f9f1fc330092/)、[§5.3 雅可比方法](https://zj139.github.io/coffee-and-infinity/notes/ba4be4ef2d060138e2252d2a/)、[§5.4 盖尔施戈林圆盘定理](https://zj139.github.io/coffee-and-infinity/notes/c73f8eb02608d75a186727b4/)、[§5.5 豪斯霍尔德方法](https://zj139.github.io/coffee-and-infinity/notes/809c87226e6b7c5ff1cb77e7/) 和 [§5.6 三对角矩阵的特征值](https://zj139.github.io/coffee-and-infinity/notes/541526edb332248cd4476ecb/) 对应第 133—162 页。含定义 5.1—5.6、引理 5.1—5.4、定理 5.1—5.9、例 5.1—5.8 及第 175—178 页习题 5.1—5.4、5.12、5.13。累计 34 / 106 节、50 道教材题、136 道原创训练。下一批 N08 从第 162 页 §5.7 开始，包含 §5.7.1、§5.7.2，至 §5.11，补全习题 5.5—5.11。
- 例 5.1 用有理数检验十位系数舍入后全部十六个根的圆盘。例 5.3 用四轮串行旋转区分平方和与逐元误差。例 5.5 复核缩放半径和特征值区间。定理 5.7 区分反射因子和乘积的对称性。三项递推独立核对例 5.6 与习题 5.2。例 5.7 的第二大特征值为 √6，正确舍入到三位小数为 2.449。例 5.8 保留初始行和界的精度，解释表 5.2 中两次 8.094 的不同计数。复核施图姆序列的内部零、末项零及开区间计数。
- [雅可比旋转实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#jacobi-experiment) 在式 (5.16) 上比较经典法与按行串行法。每条轨迹从第 0 步至第 30 步，合计 62 种状态。用半角公式和完整的矩阵乘法复核选中位置、对角元、非对角平方和、最大绝对值与曲线坐标。支持回退、跳至轮末和重置。
- 六份 PDF 依次为 5、5、7、7、8、9 页，共 41 页。图 5.1、5.2 对应教材，图 5.3、5.4 为补充。六节有 39 个节内目录目标和 1425 组带辅助 MathML 的公式。索引另有 123 组，覆盖 50 道教材题。
- [N06 正式站验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51253016344/job/158325450599)已通过。N07 以含“数值分析 N07”的发布工作流 verify-live 作业为准。

## N08 校核记录

- [§5.7 QR 算法](https://zj139.github.io/coffee-and-infinity/notes/aa4598a94d70f80d14894359/)、[§5.8 用反迭代法求特征向量](https://zj139.github.io/coffee-and-infinity/notes/73622e6fd28c3d7c9ee6720c/)、[§5.9 瑞利商](https://zj139.github.io/coffee-and-infinity/notes/e3f6c589ed5e73dcf1fc6be1/)、[§5.10 扰动分析](https://zj139.github.io/coffee-and-infinity/notes/f3c62dad6ba551a13febdccb/) 和 [§5.11 注记](https://zj139.github.io/coffee-and-infinity/notes/5c3a76d2d1fb766e2950b3d9/) 对应第 162—175 页，含 §5.7.1、§5.7.2、定义 5.7、定理 5.10—5.16、例 5.9—5.11 及第 176—178 页习题 5.5—5.11。第五章 11 节、13 道教材题和 44 道原创训练齐全。累计 39 / 106 节、57 道教材题、156 道原创训练。下一批 N09 从第 179 页 §6.1 开始，范围为第六章多项式插值。
- 例 5.9 从式 (5.31) 未舍入的数据出发，分别经六次、一次及两次移位迭代分块。说明上三角因子的第二条上副对角线、奇异移位的旋转次序和阈值。例 5.10 两个坐标系中的教材向量都指向最小根。改用移位 8.094 和全一向量归一化后的初值求最大根，第四次残差范数约为 3.49 × 10⁻¹⁴。区分定理 5.10 的方向与符号。习题 5.11 补回牛顿线性化中缺少的一项。
- 三张新表共 19 行。以 96 位十进制运算核对移位 QR 和反迭代，以有理数隔离例 5.11 中三种输入的九个根。习题 5.10 从分量误差到瑞利商的相对误差，再到 §5.11.4 的单侧谱隙估计，后一估计恰好取到等号。补证一般的鲍尔–法伊克定理，区分谱间隙与特征向量矩阵的条件数。
- [QR 移位实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#shift-experiment) 对习题 5.8、5.9 各比较末元与固定移位。绝对阈值为百万分之一，最多十四步。两例分别展示十五和十三个步次，合计 56 组读数（含先停止一方的保留读数）。正式站专项使用特征基中的分量比独立核验移动轨迹、停点、回退、跳至终点和重置。
- 逐节 PDF 依次为 9、6、7、10、6 页，共 38 页。图 5.5—5.8 为补充，网页和 PDF 用同一绘图脚本。五节有 32 个节内目录目标和 1314 组带辅助 MathML 的公式。校注页另有 143 组，习题索引直达 57 道题。
- [N07 正式站验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51258658059/job/158345346755)已通过。N08 以含“数值分析 N08”的发布工作流 verify-live 作业为准。

## N09 校核记录

- [§6.1 引言](https://zj139.github.io/coffee-and-infinity/notes/14b65821d7bb9fcd7c8dc47d/)、[§6.2 拉格朗日插值](https://zj139.github.io/coffee-and-infinity/notes/540c9d4d32175cdb3e9bfd1a/)、[§6.3 收敛性](https://zj139.github.io/coffee-and-infinity/notes/6f5f39e8d1eb1e45942b95b0/)、[§6.4 埃尔米特插值](https://zj139.github.io/coffee-and-infinity/notes/5be10ecb0c77e611f9610eab/)、[§6.5 数值微分](https://zj139.github.io/coffee-and-infinity/notes/a8be96403b7ffc4ce83c9f56/)、[§6.6 注记](https://zj139.github.io/coffee-and-infinity/notes/eed05aae0878558e15d8f346/) 对应第 179—194 页，含引理 6.1、注 6.1、定义 6.1—6.4、定理 6.1—6.5、推论 6.1 和例 6.1—6.3。第 195—199 页习题 6.1—6.12 均有讲解，每节另有四道原创题。前六章累计 45 / 106 节、69 道教材题与 180 道原创训练。下一批 N10 从第 200 页 §7.1 开始，范围为第七章数值积分（一）。
- §6.1 从两个端点和二阶导数界确定中点的可能范围。§6.2 由基函数推导重心求值式。§6.3 在每个间隙求误差的对数导数零点，再由内维尔递推和三分法复核全部 78 个正半轴局部峰值及表 6.1 的十二行。20 次等距插值的连续最大误差约 59.822309。利用习题 6.4 和黎曼和补证最大误差无界，对照切比雪夫零点的收敛证明。
- §6.4 统一处理单节点和二重节点，核对定义 6.3 的式号与习题 6.9 的成对极限。§6.5 由两次带误差的读数复算六行中心差分表，证明给定误差界下的最优性，另接[中心差分 Python 实验](https://zj139.github.io/coffee-and-infinity/cs/computing/central-difference/)。§6.6 区分习题 6.11 中圆盘的交与并，补回围道积分估计的距离因子，给出两个反例。
- [龙格实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#runge-experiment)比较两组节点在 12 个偶数次数、三种检查点数下的抽查值与全区间峰值。前端使用偶对称误差乘积和分段二分。验收脚本直接求拉格朗日插值，用三分法独立检验 72 组读数、24 个曲线点及重置。
- 六份 PDF 依次为 5、8、7、8、7、6 页，共 41 页。网页与印刷版共用五幅矢量图的绘图程序。网页有 43 个节内目录目标及 1317 组配对公式，校注页另有 157 组。
- [N08 原发布](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51281458288/job/158435022097)已构建和部署，正式站校验未等到该次提交的版本号。其后 [#296 的正式站核验](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51285207498/job/158432697755)未执行本课专项。两批逐篇与逐份 PDF 核验均见含“数值分析 N09”的发布工作流 verify-live 作业。

## N10 校核记录

- [§7.1 引言](https://zj139.github.io/coffee-and-infinity/notes/e597ca41d8d60e90475e5bcc/)、[§7.2 牛顿–柯特斯公式](https://zj139.github.io/coffee-and-infinity/notes/32db4932ce38233e56eedf0c/)、[§7.3 误差估计](https://zj139.github.io/coffee-and-infinity/notes/67787e8f8bcaefc7b61ca3b4/)、[§7.4 再看龙格现象](https://zj139.github.io/coffee-and-infinity/notes/b36129423911679f9b1fa5a0/)、[§7.5 复化求积公式](https://zj139.github.io/coffee-and-infinity/notes/a61939e2d7cb6ea13a05c8e0/)、[§7.6 欧拉–麦克劳林展开](https://zj139.github.io/coffee-and-infinity/notes/7f878e3b0856e3947d4685c0/)、[§7.7 外推法](https://zj139.github.io/coffee-and-infinity/notes/9677572bfb1cb85c609df1da/)、[§7.8 注记](https://zj139.github.io/coffee-and-infinity/notes/0ede8e425f19f8bee0cc9aae/)对应第 200—220 页。含定义 7.1—7.3、定理 7.1—7.4、注 7.1、第 220—223 页习题 7.1—7.13 全解与 32 道原创题。前七章累计 53 / 106 节、82 道教材题与 212 道原创题。下一批 N11 从第 224 页 §8.1 开始，进入无穷范数下的多项式逼近。
- §7.1 从两次测速确定节点，复核第 201 页长复合函数的积分。§7.2—7.4 对照三次罗尔定理与皮亚诺核的证明，校正式 (7.7) 的绝对值积分，辨析习题 7.5 的等号。按矩条件用分数消元，复算表 7.1 的十五行。第八次已有负权，第九次又全为正。通过比较相邻网格的乘积，补证龙格函数求积误差的绝对值趋于无穷。
- §7.5 连接[复合梯形法 Python 实验](https://zj139.github.io/coffee-and-infinity/cs/computing/trapezoid/)，核对习题 7.13 在负半周期起点的相位。§7.6 递推六个系数，用平方积分判定符号。§7.7 以步长平方为变量，独立插值核对两表的 30 格与 6 行增量比。用有理数上下和以及辛普森误差界复核六位小数。补明习题 7.9、7.10 的非零首项，证明立方根的分数阶。§7.8 由正权重过渡到一致逼近和正交多项式。
- [外推实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#romberg-experiment)选取光滑函数、立方根、换元后的三次函数与 64 周期余弦波。从 4 段到 512 段，独立按整段累加与拉格朗日插值核对 32 种状态、144 个求积结果、绝对误差及增量比。正式站脚本另查折叠、链接、重置和四档布局。
- 八份 PDF 依次为 5、6、8、6、7、8、7、5 页，共 52 页，含七幅矢量图。新讲义有 56 个节内目录目标和 1451 组公式，校注页另有 176 组。核对逐页页码、书签、网页 SVG 与 MathML、82 个教材题入口。印刷脚本将正文中的站内课程和实验链接展开为正式网址。
- [N09 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51292190525/job/158472461832)通过，覆盖 N08 与 N09。N10 的发布与逐份 PDF、正式页面核验见提交标题含“数值分析 N10”的 Publish mathematics website 工作流。

## N11 校核记录

- [§8.1 引言](https://zj139.github.io/coffee-and-infinity/notes/36ee68b6ad977d1f1648cd9e/)、[§8.2 赋范线性空间](https://zj139.github.io/coffee-and-infinity/notes/65a148d8f704494fc14b4d96/)、[§8.3 无穷范数下的最佳逼近](https://zj139.github.io/coffee-and-infinity/notes/958cd03a711fff20f4a9ab70/)、[§8.4 切比雪夫多项式](https://zj139.github.io/coffee-and-infinity/notes/155735bb967ecfa518041db9/)、[§8.5 插值](https://zj139.github.io/coffee-and-infinity/notes/d8b84be02f8baad47a47e80f/) 与 [§8.6 注记](https://zj139.github.io/coffee-and-infinity/notes/db63ec36d17c48db400833c2/) 对应第 224—248 页。含定义 8.1—8.2、例 8.1—8.3、引理 8.1—8.2、定理 8.1—8.7、推论 8.1、表 8.1 与第 248—251 页习题 8.1—8.12 全解。前八章累计 59 / 106 节、94 道教材题与 236 道原创进阶题。下一批 N12 从第 252 页 §9.1 开始，进入二范数下的逼近。
- §8.1 比较抛物线的端点插值、最佳一致逼近与最小二乘。§8.2、8.6 分别由折线和伯恩斯坦多项式证明魏尔斯特拉斯定理。§8.3 补证系数有界，用满幅点的同号分组构造扰动，处理交错定理的必要性。习题 8.4 在正弦函数和平方的余弦上应用对称性与交错判据。
- §8.4 校正推论 8.1 的负号。§8.5 区分给定函数的最佳逼近和一类函数的最坏插值误差。用差商独立复核图 8.5 的插值结果，用有理数上下界和四个驻点区间核对指数函数的最佳四次误差。习题 8.6 保留印作重复节点的解，另算按等距节点补成右端点的解。
- [最佳直线实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#minimax-experiment)对应习题 8.9。斜率 13 档，截距 25 档。计算以十二分之一为单位。正式站脚本将 325 种状态分别与含折点的 97 个检查值比较，核对三个位置的误差、图上坐标、键盘操作、配平和重置。
- 逐节 PDF 为 5、8、11、6、7、6 页，共 43 页。网页与印刷版共用八幅矢量图的绘图程序。六节合计 44 个节内目录目标、1305 组带辅助 MathML 的公式，校注页另有 192 组。索引直达 94 道教材习题。
- [N10 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51304117422/job/158511196662)通过。N11 的发布、页面、交互与下载散列验收见提交标题含“数值分析 N11”的 Publish mathematics website 工作流 verify-live 作业。

## N12 校核记录

- [§9.1 引言](https://zj139.github.io/coffee-and-infinity/notes/0a614f7a861891afa37b22ba/)、[§9.2 内积空间](https://zj139.github.io/coffee-and-infinity/notes/805a9850586086214ab53a8c/)、[§9.3 二范数下的最佳逼近](https://zj139.github.io/coffee-and-infinity/notes/84064ab247bef51a61cf3362/)、[§9.4 正交多项式](https://zj139.github.io/coffee-and-infinity/notes/f9ef89d92ee6bf6c8453bd38/)、[§9.5 两种逼近的比较](https://zj139.github.io/coffee-and-infinity/notes/ba977f38d389dd96400d71f1/) 与 [§9.6 注记](https://zj139.github.io/coffee-and-infinity/notes/6e4107d35ea1ae2cf83cd106/) 对应第 252—273 页，含定义 9.1—9.4、引理 9.1、定理 9.1—9.5、例 9.1—9.8 和第 273—276 页习题 9.1—9.10 全解。前九章累计 65 / 106 节、104 道教材题、260 道原创进阶题。N13 从第 277 页 §10.1 开始，进入第十章数值积分（二）。
- [加权投影实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#projection-experiment)改变输入分布，同时显示拟合直线、平均输入处的支点、左端读数、平方误差积分与最大绝对误差。用有理数核对 41 组矩条件，另以三点高斯公式复核两项正交条件和五次被积多项式。
- 例 9.7 单列常数多项式的范数。对例 9.8 分别用能量差、泰勒残差直接积分和有理数包围复核，误差保留六位小数为 0.005276。补证连续误差有零区间时的变号结论，修正习题 9.6 的次数上界。
- 图 9.4、9.5 以两种正交基计算。复核脚本改由幂矩解正规方程，逐个检查两图中投影误差的端点值、内点位置与极值。以两组分部积分推导正交性和平方范数，接入下一章的高斯求积。
- 六节同源 PDF 依次为 6、7、6、9、7、6 页，共 41 页。六幅配图各有 SVG 与 PDF。正文共 43 个节内目录目标、1149 组带辅助 MathML 的公式，校注页另有 207 组。索引直达 104 道教材题。
- [N11 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51320203083/job/158565175694)已通过。N12 的正式页面、四档视口、实验与逐节下载散列见标题含“数值分析 N12”的 Publish mathematics website 工作流 verify-live 作业。

## N13 校核记录

- [§10.1 引言](https://zj139.github.io/coffee-and-infinity/notes/b2ec23e6ff490459c0654d9c/)、[§10.2 高斯求积公式的构造](https://zj139.github.io/coffee-and-infinity/notes/470c7d77bed6c109a844ac55/)、[§10.3 直接构造法](https://zj139.github.io/coffee-and-infinity/notes/dd4d6736da99f739bb656073/)、[§10.4 高斯求积的误差估计](https://zj139.github.io/coffee-and-infinity/notes/40bbdf6d07010039620dc64a/)、[§10.5 复化高斯求积公式](https://zj139.github.io/coffee-and-infinity/notes/20bb4b49dd47ed35e9e72fb7/)、[§10.6 拉道求积与洛巴托求积](https://zj139.github.io/coffee-and-infinity/notes/5d54bad8c64f9333eaaef081/) 与 [§10.7 注记](https://zj139.github.io/coffee-and-infinity/notes/96d33d7b724f7c5927552cf5/) 对应印刷第 277—288 页。含例 10.1—10.2、定理 10.1—10.2、定义 10.1 和第 288—291 页习题 10.1—10.9 全解。前十章累计 72 / 106 节、113 道教材题与 288 道原创训练。N14 从第 292 页 §11.1 开始，进入分片多项式逼近。
- [两点求积实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#gauss-experiment)从一分钟内的两次测速引出三次代数精度。以半间距的平方为参数，检查从中点到端点的 61 档。正式验收脚本从实际采样位置逐项复算四个函数的 244 个求积值与误差，另查坐标、读数、键盘、预设与折叠。
- 由埃尔米特基、带余除法与矩条件三条路线推导高斯公式。更正第 281 页末的权重方程，核对对数权与切比雪夫权，在余项证明中避免预设中值连续。对照第七章解释第 291 页梯形与辛普森公式的记号。
- 用等比数列求和复核五种分格下的十个误差。按网格系数核对习题 10.9。检查固定端点后第一个失准矩，直接按阶乘矩验证前八阶拉盖尔多项式改权后的正交性、原点权重和误差。
- 七份同源 PDF 依次为 5、6、5、5、6、6、5 页，共 38 页。另有七幅配图各自的 SVG 与 PDF。七节合计 46 个节内目录目标和 1081 组带辅助 MathML 的公式，校注页另有 225 组。逐节核对书签、页码与 113 道教材题的索引。
- [N12 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51331268867/job/158600863608)已通过。N13 的正式站四档视口、页面、实验与逐份下载散列见标题含“数值分析 N13”的 Publish mathematics website 工作流 verify-live 作业。

## N14 校核记录

- [§11.1 引言](https://zj139.github.io/coffee-and-infinity/notes/f88f67827651023735b01dd8/)、[§11.2 线性插值样条](https://zj139.github.io/coffee-and-infinity/notes/e99b85be97bbee2b5b124a2e/)、[§11.3 线性样条的基函数](https://zj139.github.io/coffee-and-infinity/notes/9505478fa9f20f17dc37a55e/)、[§11.4 三次样条](https://zj139.github.io/coffee-and-infinity/notes/e0cb2d51206cb70a5582da83/)、[§11.5 埃尔米特三次样条](https://zj139.github.io/coffee-and-infinity/notes/079990a235b38eaee4d950e4/)、[§11.6 三次样条的基函数](https://zj139.github.io/coffee-and-infinity/notes/3eb26a40df2f4d8fe0e5e16a/) 与 [§11.7 注记](https://zj139.github.io/coffee-and-infinity/notes/c75c6077cc251f3a26857e01/) 对应第 292—307 页，含定义 11.1—11.3、定理 11.1—11.5、引理 11.1、例 11.1—11.3 及第 307—309 页习题 11.1—11.7 全解。前十一章累计 79 / 106 节、120 道教材题、316 道原创进阶题。N15 从第 310 页 §12.1 开始，进入常微分方程初值问题，计划至 §12.5 龙格–库塔法。
- [样条端点实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#spline-experiment)固定三个里程读数，只改变终点加速度。用全程最小速度和四分之一时刻的读数分别判断有无倒退。验证脚本逐档检查 81 组参数下的速度、里程、低谷、1053 个曲线位置及三组预设。
- 构造初始导数证明习题 11.1 中条件的独立性，补证定理 11.3 的极小性与自然边界条件。区分埃尔米特样条与自然样条的反射条件。证明有限区间上三次 B 样条成基，讨论抛物线的二阶误差下界以及端点数据相容时的四阶估计。校注第 293、298、301、303、307 页的下标、边界和节次。
- 用有理运算核对抛物线的正交投影、七阶以内的基函数及升次递推。对例 11.3 的三种逐段插值，以符号变化数限制驻点个数，用二分法复算 11 个内部驻点处的误差，核对 9 个分段最大绝对误差。
- 七节同源 PDF 依次为 5、6、6、6、6、5、5 页，共 39 页。七幅配图各有 SVG 与 PDF。逐节核对书签、页码、47 个节内目录目标、965 组公式及辅助 MathML。校注页另有 233 组公式，索引直达 120 道教材题。
- [N13 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51347717746/job/158649788403)已通过。N14 正式站的四档视口、交互实验与全部下载文件散列见标题含“数值分析 N14”的 Publish mathematics website 工作流 verify-live 作业。

## N15 校核记录

- [§12.1 引言](https://zj139.github.io/coffee-and-infinity/notes/2e41fea68107ae3460514737/)、[§12.2 单步法](https://zj139.github.io/coffee-and-infinity/notes/a2ebf0096aeecfe5d1579ad3/)、[§12.3 相容性与收敛性](https://zj139.github.io/coffee-and-infinity/notes/b5858d6dafa995a40d9ae96c/)、[§12.4 一种隐式单步法](https://zj139.github.io/coffee-and-infinity/notes/764ef0b6481775b2c54ae4f7/)与[§12.5 龙格–库塔法](https://zj139.github.io/coffee-and-infinity/notes/8a7fc4cd433dddb81880f031/)对应第 310—329 页，含定义 12.1—12.2、定理 12.1—12.3、例 12.1—12.3 及第 355—357 页习题 12.1—12.10 全解。累计 84 / 106 节、130 道教材题、336 道原创进阶题。N16 从第 329 页 §12.6 线性多步法开始，计划至 §12.13 注记，习题从 12.11 续接。
- [单步法实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#ode-experiment)比较显式欧拉、隐式梯形与经典四阶龙格–库塔法。每种方法从 3 步至 64 步逐档核对，用一步乘子的幂复算 186 条轨迹的节点、终值及最大误差。区分振幅衰减、保持正值和终值准确这三个条件。
- 复核皮卡定理的矩形估计及迭代式的求和下标。例 12.2 由两种先验估计分别得到 135 步和 26 步，积分夹逼与逐步试算表明首次达标只需 19 步。例 12.3 按所给真解校正式 (12.20) 的符号，重算图 12.2—12.4。四张数表共 17 行。
- 习题 12.6 用时间差估计证明最小保证步数为 801，以有理数界核对 800 步反例和所有更细网格的上界。分清隐式方程的解、求解迭代的收敛与离散解的衰减。用辛普森求积和三个预测偏差的抵消证明经典四阶法的精度。
- 五节同源 PDF 依次为 7、7、6、7、8 页，共 35 页。五幅配图各有 SVG 与 PDF。逐节核对书签、页码、38 个节内目录目标、1084 组公式及辅助 MathML。校注页另有 260 组公式，索引直达 130 道教材题。
- [N14 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51360584419/job/158697606409)已通过。N15 正式站的四档视口、交互实验与全部下载文件散列见标题含“数值分析 N15”的 Publish mathematics website 工作流 verify-live 作业。

## N16 校核记录

- [§12.6 线性多步法](https://zj139.github.io/coffee-and-infinity/notes/63312325d45958155ad922f8/)、[§12.7 零稳定性](https://zj139.github.io/coffee-and-infinity/notes/1808e5c5230fee9b84084a4a/)、[§12.8 相容性](https://zj139.github.io/coffee-and-infinity/notes/122325341c8a8285b8aae4ff/)、[§12.9 达尔奎斯特定理](https://zj139.github.io/coffee-and-infinity/notes/de3124de0bfa7a4da353070a/)、[§12.10 方程组](https://zj139.github.io/coffee-and-infinity/notes/fd21627c727f5580e6ba922a/)、[§12.11 刚性方程组](https://zj139.github.io/coffee-and-infinity/notes/82b8234dc54a1715cae4cddb/)、[§12.12 隐式龙格–库塔法](https://zj139.github.io/coffee-and-infinity/notes/f5500752cc47bc7ed1b25e8a/)与[§12.13 注记](https://zj139.github.io/coffee-and-infinity/notes/3a40af847e4d9df20b9d8083/)对应第 329—354 页，含例 12.4—12.7、引理 12.1、定义 12.3—12.8、定理 12.4—12.6 与第 358—360 页习题 12.11—12.19 全解。第十二章完结。累计 92 / 106 节、139 道教材题、368 道原创进阶题。下一批 N17 从第 361 页 §13.1 起，进入常微分方程边值问题。
- 从已算出的斜率推导亚当斯公式。校正第 331 页的末项，补证第 335 页重根行列式及零根情形。以两种起步方式逐点比较辛普森递推的误差，补明第 340 页全局阶所需的起步精度。习题 12.15 保留印本，分别讨论不相容和归一化失效的情形。
- 补证两条达尔奎斯特障碍、BDF1—6 在负实轴上的稳定性、高斯配点法的阶数和 A 稳定性。用两支温度计的距离区分标量绝对稳定与非线性问题的收缩性。独立复算亚当斯权重、四组阶条件、14 条起步轨道、六个 BDF 误差常数、经典四阶法稳定步数和两级高斯法乘子。
- [刚性实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#stiff-experiment)分别推进快慢两项。由表 12.1 末值拟合快分量初值，直接做矩阵乘法复核全部 13 行。该解释不唯一。三种步长、三种扰动与十三个步号组成 117 种状态，逐一检验显式欧拉、隐式欧拉、真解和曲线坐标。
- 八份逐节 PDF 依次为 5、5、6、6、6、8、7、7 页，共 50 页。八幅配图各有 SVG 与 PDF。核对书签、页码、59 个节内目录目标、1562 组公式和辅助 MathML。校注页另有 275 组公式，索引直达 139 道教材题。
- [N15 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51486621332/job/159120191687)已通过。N16 正式站的四档视口、实验、键盘与下载散列核验见标题含“数值分析 N16”的 Publish mathematics website 工作流 verify-live 作业。

## N17 校核记录

- [§13.1 引言](https://zj139.github.io/coffee-and-infinity/notes/3058e1c4310f7c8732b4380c/)、[§13.2 模型问题](https://zj139.github.io/coffee-and-infinity/notes/9fe92e786afa97ae02e6d914/)、[§13.3 误差分析](https://zj139.github.io/coffee-and-infinity/notes/45a89acba129c2884ce8f9e5/)、[§13.4 含导数的边界条件](https://zj139.github.io/coffee-and-infinity/notes/a84f7615d98d0f1750a01f64/)、[§13.5 一般自伴问题](https://zj139.github.io/coffee-and-infinity/notes/8f06fdeafadf0743044f9eb9/)、[§13.6 施图姆–刘维尔特征值问题](https://zj139.github.io/coffee-and-infinity/notes/e46c40aea59128511c1d7ba5/)、[§13.7 打靶法](https://zj139.github.io/coffee-and-infinity/notes/8bba8152a344c8c9b092b071/)、[§13.8 注记](https://zj139.github.io/coffee-and-infinity/notes/fef9253293c65fa58e23fa82/)对应第 361—381 页，含定义 13.1、13.2，定理 13.1—13.9，引理 13.1、13.2 和第 381—384 页习题 13.1—13.9 全解。新增 32 道原创进阶题。累计 100 / 106 节、148 道教材题、400 道原创进阶题。
- 用两端固定的细弦引出整体方程。补证弱对角占优下的消元、最大值原理与混合边界的双侧比较，给出变系数情形不依赖单调性的稳定性估计。核对引理 13.1 的步长幂与式 (13.21) 的区间长度因子。用转角给振形编号，再由离散正弦说明高阶模式的误差。
- 由半程积分证明式 (13.29) 恰有两支解。用同步积分变分方程的打靶法与独立求积分别核对两个初斜率和中点值。对习题 13.3—13.5 保留原式的检验，重算积分余项的符号、尺度与八阶导数项。用一个内部节点否定印本中全局界的常数，证明最优常数为 1/1920。
- [边值问题实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#boundary-experiment)以四次、六次真解对比中心差分与四阶法。在 32 个偶数网格上分别用追赶法求解粗细两套方程。按离散积分和解析误差式独立复算，核对归一化曲线、中点以及加密前后的最大误差和误差比。
- 八份同源 PDF 依次为 5、5、6、4、5、5、7、6 页，共 43 页。八幅矢量图各有 SVG 与 PDF。核查 51 个节内目录目标、1213 组公式及辅助 MathML。校注页另有 300 组公式。
- [N16 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51497010162/job/159154386767)通过。N17 正式站四档视口、键盘交互、逐篇公式与 PDF 散列记录见标题含“数值分析 N17”的 Publish mathematics website 工作流 verify-live 作业。

## N18 校核记录与全书复习

- [§14.1 引言与模型问题](https://zj139.github.io/coffee-and-infinity/notes/787f171b8f63ffe253d594ef/)、[§14.2 瑞利–里茨原理与伽辽金原理](https://zj139.github.io/coffee-and-infinity/notes/c2a611fa009f2c9e5d240354/)、[§14.3 有限元法的构造](https://zj139.github.io/coffee-and-infinity/notes/3e152c1e774a29bb1f3b80c5/)、[§14.4 有限元法的误差分析](https://zj139.github.io/coffee-and-infinity/notes/7a1b9758f3a8c9a87e60d95d/)、[§14.5 利用对偶性作后验误差分析](https://zj139.github.io/coffee-and-infinity/notes/9f6172e229b90266c0bd8cf6/)、[§14.6 注记](https://zj139.github.io/coffee-and-infinity/notes/48828320e24fd3b06167d2ab/)对应印刷第 385—414 页。覆盖定义 14.1—14.4、定理 14.1—14.7、推论 14.1、14.2、引理 14.1、例 14.1 以及第 414—418 页习题 14.1—14.10。新增 24 道原创题及解答。
- 从 §13.8 的折线能量进入弱形式，说明齐次检验函数与边界提升的区别。由对称能量最小化导出正交性，按单元组装系统并推导插值界。补证函数的二阶均方误差与能量误差的后验界。末讲用一根弦的面积回到导读的仪器偏差问题。
- 复核第 390 页的边界符号、第 395 页的两种提升、第 398 页最佳逼近集合、第 402—403 页正弦载荷求积和第 407 页式 (14.37) 的积分区间。习题 14.8 用有理数验算自由端方程。习题 14.10 给出印式在常数依赖载荷时的证明，又用非均匀网格说明要求统一常数时必须修正估计。
- [自适应网格实验](https://zj139.github.io/coffee-and-infinity/math/numerical-analysis/#fem-experiment)有三档容差，共 19 组状态。以十等分起步，精确积分并按式 (14.48) 标记。容差为万分之一时，网格段数为 10、20、40、51、67、86。图 14.5 印作 10、12、24、34、64、86。正文保留两组记录。网页用追赶法和六点高斯求积，复算脚本用两点高斯组装、反向消元及八点高斯求积，逐轮核对上界、误差与停止条件。
- 新增 6 份 A4 PDF、6 份独立 TeX、6 幅同源矢量图。逐节页数见下表，共 40 页。新稿的 44 个节内目录目标和 1021 组公式、索引的 311 组公式已在本地核对。每组公式有相应的辅助 MathML。网页导航在导读、§13.8 与末讲接通，旧附件保持不变。
- [N17 正式站逐篇验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51504966299/job/159185171912)通过。N18 的正式核验以标题含“数值分析 N18”的发布工作流 verify-live 作业为准。日志按文件输出线上 SHA-256 与正式讲义网址，须与下表一一对应。

| 讲义 PDF | 页数 | SHA-256 |
| --- | ---: | --- |
| [§14.1](https://zj139.github.io/coffee-and-infinity/files/notes/numerical-analysis/numerical-analysis-14-1.pdf) | 6 | `aeec3f7dc60e94c8946866ca3f6e9ba6e6e3e7700120568b0d02ab700be4fb3b` |
| [§14.2](https://zj139.github.io/coffee-and-infinity/files/notes/numerical-analysis/numerical-analysis-14-2.pdf) | 7 | `4f02096cd2487f8ccd2c97c33b0644d53f87bccae049d51aff97ee5ebf09f5a8` |
| [§14.3](https://zj139.github.io/coffee-and-infinity/files/notes/numerical-analysis/numerical-analysis-14-3.pdf) | 6 | `0fb22b87210001a292447b54cdb5630265c32eb2f73bb0d5c5a8213ac0018b19` |
| [§14.4](https://zj139.github.io/coffee-and-infinity/files/notes/numerical-analysis/numerical-analysis-14-4.pdf) | 7 | `e2706e9489bfed3f766cfc5c69f79e1c822e23505e2d74fa50d3f93f94e33cdc` |
| [§14.5](https://zj139.github.io/coffee-and-infinity/files/notes/numerical-analysis/numerical-analysis-14-5.pdf) | 8 | `23d1f9f2ed8ba56d5b9211bd1ce614861be11e7b9b7f1359d47e3c2f6b6fb340` |
| [§14.6](https://zj139.github.io/coffee-and-infinity/files/notes/numerical-analysis/numerical-analysis-14-6.pdf) | 6 | `a807f0f9112ca62bf258dd8d2747b7741b17847dca2945103c2baaaf68912ff8` |

## 结课核对范围

14 章 106 节正文、导读和习题索引与教材校注，共 108 篇。逐节 PDF 加导读共 107 份。158 道教材习题在索引中按题号排列，解答随对应方法放入各节。每节 4 道原创训练，正文共 424 道。第 419—422 页附录 A 的实分析工具和第 423 页附录 B 的历史资源说明各自单列，不计入 106 节。

课程目录的各章习题行直达索引，附录两行也有对应入口。验收逐一核对这 16 个目标、158 个题目锚点、四档宽度、全部讲义与附件。此后复习可从末讲自测、章末题或实验返回有关推导。修订时保留原路径与核验记录。

## 复核与重建

新增逐节稿时，将使用 CM ams 的稿件名同步加入 `scripts/cm-bea.test.ts` 的数值分析清单。保持全站默认字体测试中的精确路径比对。校注页的粗体页码与后面的说明文字分开，窄屏下检查索引全文和正文。

```sh
python3 scripts/check-numerical-analysis.py
python3 scripts/draw-numerical-analysis.py
python3 scripts/build-numerical-analysis-pdf.py
npm run check
npm test
npm run build
npm run verify
node scripts/verify-numerical-analysis-live.mjs
```

插图使用 Matplotlib 和 NumPy。排印使用 Pandoc、XeLaTeX、xeCJK 与仓库字体。重建单节可向 PDF 脚本传入 ch01-s2 等稿件名。正式站复核需 Playwright 及 Chromium。课程发布提交标题含“数值分析”时，Pages 部署后自动检查 320、390、820、1440 像素宽度、目录与实验、公式及下载文件。

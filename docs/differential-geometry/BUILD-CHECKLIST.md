# 微分几何课程建设与验收清单

主教材：《微分几何1.pdf》，368页，印刷页与PDF物理页相差3。教材文件只用于私下核对，不提交公开仓库。

## 课程规则

- 正文严格按七章42节顺序；绪论和附录A/B/C单独记录。
- 权威目次、起始页码和验收状态：`src/differentialGeometryCatalog.json`。共42个条目，未发布项没有空链接。
- 数学正文：`content/notes/differential-geometry/`；网页直接读取，PDF由同一Markdown转换。不得分别编辑生成的TeX来改变数学内容。
- S样式使用共享 `assets/tex/s-style-boxes.sty`；CM bea使用共享 `assets/tex/cm-bea.sty`，即Beamer数学字体在A4文章版面中的配置。Fandol宋体与粗宋体；背景FAF9F5、正文141413、橙D97757、深蓝10136B。
- 每节依次经历：稿件完成、PR已提交、PR已合并、部署成功、正式网页与PDF已验收。只有最后状态计入正文完成进度。
- 每次继续先读取最新 main、本文件、catalog、校审页和未完成的发布。按最早未全部验收的主题批次续接，逐节编写、发布和验收。已上线的先验收，保留已完成的正文及学习记录。
- 七章正文 42/42 节均已正式验收，G01—G16 完成。绪论已单独验收，附录 A、B、C 另计 0/3。

## 本次记录

| 项目 | 绪论 | §1.1 |
| --- | --- | --- |
| 教材页 | 印刷1—4 / PDF4—7 | 印刷5—13 / PDF8—16；止于§1.2标题 |
| 数学正文 | introduction.md | ch01-s1.md |
| 重点 | 对象、不变量、内外蕴、局部整体、七章依赖 | 标架、Gram、坐标变换、SO(3)、等距与刚体运动 |
| 结论覆盖 | 预告不计作定理；1例完整证明 | 6定理+3命题+1推论；6定义 |
| 例题/习题 | 1例 | 5例；教材编号习题0；原创8题全解 |
| 图形 | 平面/圆柱用准确参数计算 | 2幅矩阵数据生成图，SVG/PDF同源 |
| 数学校审 | 第二轮完成 | 第二轮完成，见review及下表 |
| 稿件完成 | 是 | 是 |
| PR已提交 | [#183](https://github.com/ZJ139/coffee-and-infinity/pull/183) | 同PR |
| PR已合并 | 是，main `7d40348` | 同提交 |
| 部署成功 | [Pages 46600908334](https://github.com/ZJ139/coffee-and-infinity/actions/runs/46600908334)，build/deploy均成功 | 同部署 |
| 正式网页与PDF已验收 | 2026-12-01通过 | 2026-12-01通过 |

首轮验收后正文进度为 **1/42**（当前进度见下文§1.2验收记录）；绪论完成，附录0/3。下面记录的是已完成的正文首次部署验收，随后以独立提交回填验收标志，不将未部署的稿件提前计入完成量。

| 已验收资源 | 正式网页 | 正式PDF |
| --- | --- | --- |
| 绪论 | [绪论与课程知识框架](https://zj139.github.io/coffee-and-infinity/notes/e88b2945698578e66a4721d0/) | [4页PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-introduction.pdf) |
| §1.1 | [三维欧氏空间中的标架](https://zj139.github.io/coffee-and-infinity/notes/c2eaee75dafe2fbd23fd4813/) | [13页PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-1-1.pdf) |

[课程总目次](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/)与[数学校审记录](https://zj139.github.io/coffee-and-infinity/notes/410890478fbfa84541523f1e/)同时验收。四个页面均HTTP 200，目录锚点目标有效；绪论22处、§1.1共386处公式正常加载，2幅数学示意图显示正确，336个去重图形/公式资源下载核对通过。公式SVG仅忽略不同Cairo版本在根元素宽高数字后添加的pt单位，其viewBox与字形路径一致。

两份线上PDF与逐页验收文件逐字节相同，SHA-256如下：

- 绪论（238132字节）：`8d0e9868963fbc7304e7a0fa0b35edd7180662da1d2fad155266c72aac20930e`。
- §1.1（372253字节）：`28b45293d49362e70b665d6964b459638d5a7763f1ea72e863d766e2646bcc82`。

## 教材覆盖映射

| 教材页/编号 | 内容 | 讲义对应 |
| --- | --- | --- |
| 5—7 | 点、自由向量、加法数乘、点积叉积及其性质 | 1.1.1—1.1.2：仿射基础、Cauchy–Schwarz、三角不等式、叉积良定义及双线性 |
| 7，式(1.1) | 标架与点的唯一坐标 | 定义1.1.3与基展开 |
| 8，式(1.2)—(1.5) | 单位正交、叉积坐标、距离 | 1.1.2、1.1.3、1.1.5 |
| 8—9，式(1.6)—(1.9) | 正交标架与SO(3) | 1.1.5；Cayley局部坐标补证 |
| 9—10，式(1.10) | 坐标变换 | 定理1.1.2；行列约定转置说明 |
| 10—12，式(1.11)、定理1.1 | 刚体运动、等距变换 | 定理1.1.4—1.1.5，命题1.1.3 |
| 12—13 | 不变量 | 推论1.1.1，正文方法总结 |
| 13，式(1.12) | 仿射标架的度量系数与12自由度 | 定理1.1.1、1.1.3、1.1.6 |
| 书末351页起 | 习题提示从§2.1开始 | §1.1无编号习题，不虚列原题 |

## 第二轮数学校审

- 保距映射使用像标准基构成三维正交基，未假设满射；中点证法由保距推出连续性。
- 同Gram充分性计算Q^TQ=I；定向由detC/detB单独检查，不能由Gram推出。
- 点的像是Qp+b，向量像是Qv；坐标变换是被动操作。
- 度量变换采用合同C^TGC，非一般相似；一般基矩阵只用逆，正交基才用转置。
- Cayley公式先证I-K可逆，再证正交、行列式、显式逆及局部参数；不把方程计数当作证明。
- 三点非共线的保定向唯一性与四点非共面的等距唯一性分开；秩2延拓有两个正交选择但唯一保定向选择。
- Cholesky根号非零由逐次配方与正定性证明；没有直接调用未证明的分解定理。
- SO(3)旋转轴由det(Q-I)=0证明；限制到正交平面的二维旋转给出路径，未调用谱定理。
- 两幅图使用确定矩阵、正交投影；投影角不冒充空间夹角。图形生成脚本有Gram相等与投影正交校验。
- 已确认表述修正仅DG-001；DG-002—004为补证；DG-005为抽取失真排除。未来疑点尚待对应节核查。

## 构建与验收

- 图形：`python3 scripts/build-differential-geometry-figures.py`
- PDF：`python3 scripts/build-differential-geometry-pdf.py`
- 公式：`node --import tsx scripts/precompile-math.ts`
- 仓库门禁：`npm run check`、`npm test`、`npm run build`、`npm run verify`
- PDF逐页渲染验收：绪论4页、§1.1 13页，全部逐页检查；17个目录书签、34个内部跳转链接。中文Fandol宋体/粗宋体、CM bea数学字体嵌入；无Overfull、缺字或公式裁切。图中箭头显示范围已修正。
- 浏览器验收：桌面1363px，以及本地预览和正式站的390px、768px响应式视口通过。课程/讲义页面无整页横向溢出；长公式在自身容器横向滚动；目录点击定位和图形正常。此项是响应式模拟，不是实体iPad/Safari测试。正式站两份PDF下载与本地文件一致。
- 类型检查通过；160/160测试通过；32178个唯一公式预编译成功；构建1174页、878篇条目，验证1184个HTML及188661个本地链接/资源通过。当前执行器中tsx命令行IPC不可用，采用同等Node入口 `node --import tsx --test scripts/*.test.ts`、`node --import tsx scripts/build.tsx`；CI保留既有脚本。

## 后续

以本页顶部及推进索引中的验收状态为准。正文与教材原节一一对应，网页与 PDF 同时核验。

## 42节推进索引

| 节号 | 原小节 | 教材起始页 | 建设状态 |
| --- | --- | --- | --- |
| 1.1 | 三维欧氏空间中的标架 | 5 | 正式网页与PDF已验收，PR #183 |
| 1.2 | 向量函数 | 13 | 正式网页与PDF已验收，PR #185 |
| 2.1 | 正则参数曲线 | 17 | 正式网页与PDF已验收，PR #188 |
| 2.2 | 曲线的弧长 | 23 | 正式网页与PDF已验收，PR #194 |
| 2.3 | 曲线的曲率和 Frenet 标架 | 25 | 正式网页与PDF已验收，PR #197 |
| 2.4 | 曲线的挠率和 Frenet 公式 | 32 | 正式网页与PDF已验收，PR #208、#209 |
| 2.5 | 曲线论基本定理 | 38 | 正式网页与PDF已验收，PR #210 |
| 2.6 | 曲线参数方程在一点的标准展开 | 43 | 正式网页与PDF已验收，PR #217 |
| 2.7 | 存在对应关系的曲线偶 | 49 | 正式网页与PDF已验收，PR #222 |
| 2.8 | 平面曲线 | 54 | 正式网页与PDF已验收，PR #222 |
| 3.1 | 正则参数曲面 | 60 | 正式网页与PDF已验收，PR #226 |
| 3.2 | 切平面和法线 | 70 | 正式网页与PDF已验收，PR #226 |
| 3.3 | 第一基本形式 | 75 | 正式网页与PDF已验收，PR #232 |
| 3.4 | 曲面上正交参数曲线网的存在性 | 83 | 正式网页与PDF已验收，PR #232 |
| 3.5 | 保长对应和保角对应 | 87 | 正式网页与PDF已验收，PR #235 |
| 3.6 | 可展曲面 | 100 | 正式网页与PDF已验收，PR #235 |
| 4.1 | 第二基本形式 | 109 | 正式网页与PDF已验收，PR #239 |
| 4.2 | 法曲率 | 116 | 正式网页与PDF已验收，PR #239 |
| 4.3 | Weingarten 映射和主曲率 | 124 | 正式网页与PDF已验收，PR #243 |
| 4.4 | 主方向和主曲率的计算 | 131 | 正式网页与PDF已验收，PR #243 |
| 4.5 | Dupin 标形和曲面参数方程在一点的标准展开 | 139 | 正式网页与PDF已验收，PR #247 |
| 4.6 | 某些特殊曲面 | 144 | 正式网页与PDF已验收，PR #247 |
| 5.1 | 自然标架的运动公式 | 151 | 正式网页与PDF已验收，PR #252 |
| 5.2 | 曲面的唯一性定理 | 159 | 正式网页与PDF已验收，PR #252 |
| 5.3 | 曲面论基本方程 | 161 | 正式网页与PDF已验收，PR #252 |
| 5.4 | 曲面的存在性定理 | 166 | 正式网页与PDF已验收，PR #252 |
| 5.5 | Gauss 定理 | 170 | 正式网页与PDF已验收，PR #258 |
| 6.1 | 测地曲率和测地挠率 | 179 | 正式网页与PDF已验收，PR #262 |
| 6.2 | 测地线 | 188 | 正式网页与PDF已验收，PR #262 |
| 6.3 | 测地坐标系和法坐标系 | 198 | 正式网页与PDF已验收，PR #267 |
| 6.4 | 常曲率曲面 | 209 | 正式网页与PDF已验收，PR #267 |
| 6.5 | 曲面上切向量的平行移动 | 215 | 正式网页与PDF已验收，PR #272 |
| 6.6 | 抽象曲面 | 222 | 正式网页与PDF已验收，PR #272 |
| 6.7 | 抽象曲面上的几何学 | 226 | 正式网页与PDF已验收，PR #272 |
| 6.8 | 抽象曲面的曲率 | 235 | 正式网页与PDF已验收，PR #277 |
| 6.9 | Gauss-Bonnet 公式 | 243 | 正式网页与PDF已验收，PR #277 |
| 7.1 | 外形式 | 252 | 未发布 |
| 7.2 | 外微分形式和外微分 | 263 | 未发布 |
| 7.3 | 三维欧氏空间中的标架族 | 278 | 未发布 |
| 7.4 | 曲面上的正交标架场 | 287 | 未发布 |
| 7.5 | 曲面上的曲线 | 304 | 未发布 |
| 7.6 | 应用举例 | 313 | 未发布 |

## §1.2《向量函数》本轮建设（2026-12-01）

- 教材：印刷13—16页 / PDF16—19页；已核对PDF字形，第三部分的正则性遗漏不是抽取错误。
- 网页与PDF同源：ch01-s2.md；PDF由标准XeLaTeX生成，S样式；本节按用户指定使用NT，即依次加载newtxtext、newtxmath。中文仍为Fandol宋体与粗宋体。
- 覆盖：1引理、8定理、1推论、1命题、4定义；所有结论完整证明。6例、6道本节原创题及4道第一章综合题全部作答。教材编号原题0。
- 教材映射：式(2.1)—(2.5)→1.2.1；(2.6)→定理1.2.2；(2.7)→定理1.2.4；定理2.1→定理1.2.3；定理2.2→定理1.2.6—1.2.8。
- 补充：向量中值等式反例、投影中值不等式、积分余项、积分等号、活动标架及角速度、参数变换权重、仿射平面曲线判别。
- 校审：固定平面定理要求二阶可微（采用C²）；定向要求非零及连通；固定平面充分性保留a×a′非零。光滑反例在一个退化点拼接不同平面。混合积与叉积求导逐项校验符号；参数变换权重分别为三次与六次。
- 图形：向量导数分解图使用明确坐标，SVG/PDF同源；图中文字Fandol，无近似数据冒充数学结论。
- NT字体仅对显式math_font: nt生效。归档完整上游NewTX及必要依赖源码、许可；安装校验SHA-256，无网络下载依赖。网站仍保留原CM字体默认值。
- 验收状态：稿件完成、PR #185已合并、部署成功、正式网页与PDF已验收，计入正文2/42。

### §1.2发布前验收

- 标准XeLaTeX生成12页A4 PDF；10个目录书签、20个内部跳转，21个公式编号与网页源一致；逐页渲染检查，无Overfull、缺字或公式裁切。
- PDF嵌入Fandol宋体/粗宋体、TeXGyreTermesX与NewTX字体；数学字体测试与标准newtxtext+newtxmath直接编译的盒尺寸逐项一致，并检查不同字体缓存隔离。
- 网页359处公式，295个去重公式资源，1幅同源数学图；本节10个目录跳转及页面主内容锚点均存在。
- check通过；161/161测试通过；构建1175页、879条目；verify通过1185个HTML与189382个站内链接/资源。
- 本地浏览器无法连接执行器回环预览，因此本地网页检查为构建结构/资源检查；正式站视觉验收留待部署后进行，不声称完成手机或iPad实机测试。
- PDF SHA-256：36dc028142fc45170f6e2ac7dd09daf32d5312d3226ca1031a312f2fb1a16252。

### §1.2正式发布与验收

2026-12-01，正文进度更新为 **2/42**，第一章全部完成；绪论仍单独计入，下一节为 **§2.1《正则参数曲线》**。

- 内容PR：[#185](https://github.com/ZJ139/coffee-and-infinity/pull/185)，合并提交 `b7fadcf845717fd5c2bcbc7080f14b0d5a0a0924`。
- 首次正式部署：[Pages 46654618968](https://github.com/ZJ139/coffee-and-infinity/actions/runs/46654618968)，build与deploy均成功。
- 正式网页：[§1.2向量函数](https://zj139.github.io/coffee-and-infinity/notes/ad7b38c4765eba676cbfb314/)；[12页PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-1-2.pdf)。
- 正式网页全部359处公式、1幅图及样式资源HTTP检查通过；295个去重公式资源可用，四个NT正文WOFF2与本地文件逐字节一致。
- PDF正式下载与本地逐页验收文件逐字节一致，SHA-256：36dc028142fc45170f6e2ac7dd09daf32d5312d3226ca1031a312f2fb1a16252。
- 课程总目次和§1.1均能到达本节；本节10个目录锚点均有目标。
- 浏览器正式站完成桌面视觉与目录交互检查。
- 本次只回填catalog验收标志和两份建设记录，不改变已验收的数学正文或PDF。


## §2.1《正则参数曲线》本轮建设（2026-12-02）

- 同源正文：`content/notes/differential-geometry/ch02-s1.md`，标准LaTeX源由共享脚本转换，未单独改写数学内容。
- 用户本轮PDF排版要求优先：参照《利用初等微分方程与围道积分的傅里叶变换反演(1).pdf》，A4、11pt、左右23mm、上下22mm、1.10倍行距、黑白正文、Fandol宋体及粗宋体、Computer Modern。网页保留S样式并使用CM ams公式；已有PDF不重新生成。
- 覆盖：4定义、6定理、1推论、1命题、6例、教材6题及原创4题全解；4幅SVG/PDF同源精确图形。
- 图形生成：`python3 scripts/build-differential-geometry-curves.py`；PDF：`python3 scripts/build-differential-geometry-pdf.py ch02-s1`。
- 数学校审：单调投影、双边估计、正则换参的等价关系、局部分支、几何奇点、隐式秩条件及全部习题均复核。DG-008—013详见校审页；无待补证项目。
- 本地执行器缺失默认TeX格式搜索路径，使用仓库外包装脚本指向已安装TeX Live与现有格式；未改变网站公式渲染器，环境文件不提交。
- 稿件完成、PR #188已合并、部署成功，正式网页与PDF验收通过，计入正文3/42。

| 教材位置 | 教材内容 | 讲义对应 |
| --- | --- | --- |
| 17—18，式(1.1)—(1.5) | 参数曲线、导数、切线与正则点 | 2.1.1—2.1.2，定义1—3、定理1 |
| 18—19 | 正则换参、等价类、定向 | 2.1.3，定理2与推论1 |
| 19—20，例1—2 | 螺旋线、尖点及折角 | 2.1.6，例1—3；补任意参数均退化的证明 |
| 20—21，式(1.6)—(1.7) | 局部图像 | 2.1.4，定理3—5；补单调投影与分支说明 |
| 21—22，式(1.8)—(1.11) | 隐式方程、梯度与秩 | 2.1.5，定理6；例6与原创题C |
| 22，习题1—6；351，提示1、3、5 | 六道教材习题 | 2.1.7逐题完整解答，原条件核对及必要条件补足 |


### §2.1发布前验收

- 12页A4 PDF已全部逐页渲染检查，8个目录书签、16个内部跳转，20个编号公式；Fandol宋体/粗宋体及Computer Modern/AMS嵌入。没有Overfull、缺字、未定义引用或公式裁切。
- PDF SHA-256：`df506833341d331e066e95b29f163b78724647ae7882191477369bbc7d362651`（409332字节）。
- 新网页405处公式、315个去重公式资源、4幅图，8个目录锚点及主内容锚点有效；CM ams按文章生效，前一节NT与整站默认CM bea保留。
- 标量投影与分支论证进行了第二轮条件检查；使用符号代数独立核验球柱交线的两个约束、速度、梯度叉积和摆线接触点速度，10项残差均为零。
- check通过；161/161测试通过；32993个唯一公式预编译通过；构建1177页、881篇条目。正式站视觉、资源和PDF下载检查在部署后执行。


### §2.1正式发布与验收

2026-12-02，第二章首节正式验收通过，正文进度 **3/42**；下一节为 **§2.2《曲线的弧长》**。

- 内容PR：[#188](https://github.com/ZJ139/coffee-and-infinity/pull/188)，合并提交 `88b70ccf1c3007534c9da19738087ea822595749`。
- 正式部署：[Pages 46818522314](https://github.com/ZJ139/coffee-and-infinity/actions/runs/46818522314)，build/deploy成功。
- 正式网页：[§2.1正则参数曲线](https://zj139.github.io/coffee-and-infinity/notes/d188d92b3d00a19e37240a60/)；[12页PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-1.pdf)。
- 网页405处公式、315个去重公式资源、4幅图及样式资源HTTP核验通过；8个目录锚点及主内容锚点有效，课程目录和上一节可到达本节。
- 线上PDF与逐页验收文件逐字节一致：409332字节；SHA-256 `df506833341d331e066e95b29f163b78724647ae7882191477369bbc7d362651`。
- 正式站桌面视觉和目录点击检查通过；未声称手机/iPad实机验收。此前本地check、161/161测试、1177页构建、1187个HTML与190962个站内链接/资源verify通过。
- 本次验收回填仅修改catalog与两份记录，不再改动数学正文、PDF或图形。


## §2.2《曲线的弧长》编写与校审

2026-12-02按教材印刷23—25页、PDF26—28页完成本节，严格止于§2.3标题。CM bea（共享cm-bea.sty），Fandol宋体/粗宋体；PDF使用已核对的最高优先参考版式，网页保留S样式。源文件ch02-s2.md，网页和PDF数学内容同源；2幅精确图均有SVG/PDF版本。

| 教材位置 | 覆盖内容 | 讲义对应 |
| --- | --- | --- |
| 页23，式(2.1)及折线极限 | 长度及极限的几何意义 | 定义2.2.1、定理2.2.1、推论2.2.1；统一连续模误差补证 |
| 页23，式(2.2)—(2.3) | 坐标与换参不变性 | 定理2.2.2；补反向换参 |
| 页23—24，式(2.4)—(2.5) | 弧长函数、弧长参数、长度元素 | 定义2.2.2、定理2.2.3；区分非负长度与有向坐标 |
| 页24，定理2.1 | 单位速率判据 | 定理2.2.4；同定向平移、反向±s+c |
| 页24—25，习题1 | 5条曲线弧长 | 全部5问，保留实值范围和非负长度 |
| 页25，习题2—6 | 单位切向量、双柱面交线、定角、平面平行、积分初值 | 全部6个小问，补零速点、分支与方向 |

本节共4定理+1推论+1命题、2定义、5例、6题11小问、4道原创进阶题；2幅数学图。DG-014—017记录证明补充与条件澄清，无待补证结论。构建命令：python3 scripts/build-differential-geometry-arclength.py；python3 scripts/build-differential-geometry-pdf.py ch02-s2。

正式部署与线上验收均完成，正文进度4/42。


### §2.2本地验收证据

- 独立符号计算核验10组速度平方恒等式及抛物线弧长原函数；图形程序核验圆弧弦长公式及两个柱面约束。
- PDF为11页A4，Fandol宋体/粗宋体与CM bea字体嵌入；逐页检查并修复题1(4)跨页衔接，全部页无横向文字越界，无Overfull或缺字警告。
- PDF为363721字节；SHA-256：`e1f114272f14861fb68cdf8145733d2ab88c94cfd6a852355eac86870aae7f5e`。
- 本地网页299处公式、259个去重公式资源，全部CM bea；2幅图、8个本节目次锚点及主内容锚点完整，无公式解析错误；导出PDF与逐页校验文件逐字节一致。
- TypeScript检查通过；原测试160项通过，NT字体测试因本地缺少仓库固定字体运行时失败，补装后该字体文件4项测试全部通过；随后重新执行完整测试，161/161通过。构建1179页、883篇条目及整站verify通过。
- 本地执行器不允许tsx启动其IPC服务，使用同一tsx加载器的 `node --import tsx` 入口完成测试与构建；没有修改仓库脚本来规避测试。


### §2.2正式发布与验收

2026-12-02，[PR #194](https://github.com/ZJ139/coffee-and-infinity/pull/194)已合并，内容提交`629b0503809556d59c491f9885294127906aba52`；[Pages部署46876332318](https://github.com/ZJ139/coffee-and-infinity/actions/runs/46876332318)成功。

[正式讲义](https://zj139.github.io/coffee-and-infinity/notes/999c94b2ec898ca41d8b2eea/)与[11页CM bea PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-2.pdf)均验收通过。正式网页299处公式、259个去重公式资源、2幅图与样式资源可访问，8个本节目次锚点及主内容锚点完整；课程目录与§2.1均可到达本节。正式站完成桌面视觉与目录交互检查，不将其说成手机或iPad实机测试。

线上PDF与逐页检查的11页文件逐字节相同：363721字节；SHA-256 `e1f114272f14861fb68cdf8145733d2ab88c94cfd6a852355eac86870aae7f5e`。PDF含8个目录书签，字体嵌入通过。TypeScript检查、161/161测试、1179页构建和1189个HTML／192454个站内链接与资源检查通过。

本次仅回填验收标志与证据，正文、PDF和图形保持原发布版本。正文进度 **4/42**，下一节 **§2.3《曲线的曲率和 Frenet 标架》**（教材印刷25页／PDF28起）。


## §2.3《曲线的曲率和 Frenet 标架》编写与校审

2026-12-03，教材印刷25—32页（PDF28—35，止于§2.4标题）及书末351页已核对。源正文为ch02-s3.md。网页保留S样式；PDF采用用户指定参考讲义的黑白版式、Fandol宋体/粗宋体及标准Computer Modern（CM ams），不套用旧版彩色PDF框。

| 教材范围 | 讲义对应与补充 |
| --- | --- |
| 页25—26，定理3.1、式(3.1)—(3.3) | §2.3.1：切向转角极限、零角处理、曲率向量及半径 |
| 页26—27，定理3.2、式(3.4)—(3.6) | 直线判别、连通性、切线像弧长与退化点 |
| 页27—29，式(3.7)—(3.13) | §2.3.2—2.3.5：正交投影、一般参数公式、标架、附属平面、参数不变性与延拓 |
| 页29—31，例1—2、式(3.14)—(3.17) | 例1圆螺旋线、例2球柱交线；推广为隐式交线二阶线性系统 |
| 页31—32，习题1—9，共13小问 | §2.3.7按原编号完整解答；补正题2(1)、6的定义域与题7的除零漏洞 |
| 页351，习题5、7、8提示 | 直接复核单位向量和、标量零点及平方距离常量 |

本节共3定义、7定理、1命题，6例、教材9题13小问、4道原创进阶题；2幅SVG/PDF同源图。所有证明及构造均完整，未调用§2.4挠率和完整Frenet公式。数学校审条目DG-018—024见公开校审页。

复现命令：

- `python3 scripts/build-differential-geometry-curvature.py`：准确圆弦与螺旋线Frenet标架，验证正交、右手性和曲率圆。
- `python3 scripts/review-differential-geometry-curvature.py`：70项独立符号等式校验通过（需SymPy）。
- `python3 scripts/build-differential-geometry-pdf.py ch02-s3`：同源标准XeLaTeX，声明整体分页；不重新生成已发布附件。
- 公式预编译及仓库check、test、build、verify；完成后登记下方证据。

内容发布时维持正文4/42；现已完成正式网页与PDF核验，验收证据见下文。


### §2.3本地验收证据

- 70项独立符号等式校验通过；完整复核退化点、换参方向、连通性、隐式交线和全部习题的适用条件。
- PDF为16页A4，9个目录书签、18个内部链接；Fandol宋体/粗宋体及Computer Modern均嵌入，逐页视觉检查通过，无Overfull或缺字警告。定理声明与题目标题的跨页衔接已修正。
- PDF为420978字节；SHA-256：`fd72e368ea5c17de60c91b7993eeb4fa8c08fb51216a940c22a76e48d0367ecb`。
- 网页486处公式、383个去重公式资源，均按CM ams渲染；2幅图、9个本节目次锚点及主内容锚点完整，目录和上一节入口可达；导出PDF与逐页检查文件逐字节一致。
- TypeScript检查通过；更新显式字体选择清单后重新运行完整测试，161/161通过；34005个唯一公式预编译通过，整站1181页、885篇条目构建及verify通过。
- 本地执行器禁止tsx的IPC套接字，沿用`node --import tsx`执行同一测试及构建；不改动仓库运行脚本。正式站验收待部署后补记。


### §2.3正式发布与验收

2026-12-03，[PR #197](https://github.com/ZJ139/coffee-and-infinity/pull/197)已合并，内容提交`378bbcaff59082f88e4d3b9a6c5f64a3e0ffe8dc`；[Pages部署46932029654](https://github.com/ZJ139/coffee-and-infinity/actions/runs/46932029654)的build/deploy均成功。

[正式讲义](https://zj139.github.io/coffee-and-infinity/notes/4c6955b267f4611166c04390/)与[16页PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-3.pdf)验收通过。网页486处公式、383个去重公式资源、2幅图均完整；9个本节目次锚点及主内容锚点有效，课程目录和上一节入口可达。本页388个去重图片及样式资源均返回HTTP 200。

正式站已完成桌面视觉与目录点击检查：全部公式和插图加载正常，分数、基线、圆角内容框和标架图显示完整，页面没有横向整体溢出；不将桌面检查记作手机或iPad实机验收。

线上PDF与逐页检查版本逐字节相同：16页、9个书签、18个内部链接，420978字节；SHA-256 `fd72e368ea5c17de60c91b7993eeb4fa8c08fb51216a940c22a76e48d0367ecb`。远程TypeScript检查、161/161测试、34005条公式预编译、1181页构建及1191个HTML／194311个站内链接和资源检查均通过。

本次仅回填验收标志与证据，正文、PDF及图形保持已验收版本。正文进度 **5/42**，下一节 **§2.4《曲线的挠率和 Frenet 公式》**，教材印刷32页（PDF35）起。


## §2.4 曲线的挠率和 Frenet 公式

2026 年 12 月 21 日。以 ch02-s4.md 为网页与 PDF 的共同来源，采用 §2.3 的参考讲义版式和 CM ams 数学字体。下列校审记录对应首次发布稿。

| 教材位置 | 覆盖与补充 |
| --- | --- |
| 印刷第 32—34 页，定义 4.1、定理 4.1、式 (4.1)—(4.9) | 副法向的转动、正交标架与反对称矩阵、平面判别。补齐连通性和正曲率条件 |
| 第 35—36 页，定理 4.2、式 (4.10)—(4.16) | 由固定球心的坐标推出必要条件，给出挠率可以为零的一阶方程判据 |
| 第 36 页，式 (4.17)—(4.20)、定理 4.3 | 两种挠率推导、换参与反射、零曲率处拼接反例 |
| 第 36—38 页习题，第 31 页回引，第 352 页提示 | 原编号全部 11 题 14 小问，补证与反例见 DG-025—031 |

- 另有 5 个例题、4 道进阶题，2 幅图以同一绘图程序输出 SVG 与矢量 PDF。
- 复现命令为 python3 scripts/build-differential-geometry-torsion.py、python3 scripts/review-differential-geometry-torsion.py 和 python3 scripts/build-differential-geometry-pdf.py ch02-s4。
- SymPy 独立复算通过 140 项标量恒等式。定性推理另核对光滑性、连通性、零因子及非零分母。
- PDF 为 A4 共 16 页，9 个目录书签、18 个内部链接，Fandol 宋体和粗宋体、Computer Modern 字体均嵌入。逐页核对分页与插图，未见缺字和溢出。377005 字节，SHA-256 为 `defad3c2002eaa2826d23a51d4440df5b12467dc2b44aaa0210368dd76db0683`。
- 本地定向构建核对了 §2.3、§2.4、校审页和课程目录。§2.4 共 550 处公式、418 个去重公式 SVG、2 幅图、9 个本节目次锚点。导出 PDF 与校审稿逐字节一致。
- 本地 TypeScript 与 15 项课程、排版和分式相关测试通过。局部工作副本不含全站题库及旧 NT 运行包，整站测试、构建、链接检查交由 Pages 发布流程执行。

### §2.4 正式发布与验收

2026 年 12 月 21 日，[PR #208](https://github.com/ZJ139/coffee-and-infinity/pull/208) 合并至主分支，对应提交 [c36902f](https://github.com/ZJ139/coffee-and-infinity/commit/c36902f72ee0e5b365f5b88c9796939db06adc35)。[Pages 构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50704234232)均成功。206 项测试全部通过，预编译 36,655 条去重公式，构建 1,219 个页面，核验 1,236 个 HTML 文件和 222,246 个站内链接及资源。

原工作流的部署后检查未通过。首次遇到图片解码失败，重试时图片已正常加载，但检查脚本在桌面端漏查移入侧栏的目录。将查找范围扩展到整篇文章后，对同一正式版本进行[独立浏览器复测](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50706955642)，以下各项均通过。讲义、图形和 PDF 未作更改。

从[课程目录](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-2-4)和 §2.3 均可进入[本节讲义](https://zj139.github.io/coffee-and-infinity/notes/865cd5dca627ac830fc4c2b8/)。正式网页包含 550 处公式和相应的 MathML、2 幅插图及 11 道教材习题。9 个本节目次链接均有目标。在 Chromium 中将视口宽度分别设为 390、820 和 1440 像素，点击 §2.4.2 均能跳转，整页没有横向溢出。此次检查采用浏览器模拟视口，未进行手机或平板实机测试。

[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-4.pdf) 共 16 页，377005 字节。下载文件与逐页校审稿的 SHA-256 一致，均为 `defad3c2002eaa2826d23a51d4440df5b12467dc2b44aaa0210368dd76db0683`。

正文进度 **6/42**，绪论单独记录。下一节为 **§2.5《曲线论基本定理》**，从教材印刷第 38 页（PDF 第 41 页）开始。

本次验收后恢复原有 Pages 发布流程。已安装 Playwright 和 Chromium 的环境可在仓库根目录运行 `node scripts/verify-differential-geometry-live.mjs` 复查本节。

## §2.5 曲线论基本定理

2026 年 12 月 21 日。教材印刷第 38—43 页（PDF 第 41—46 页）及第 352—353 页提示。网页与 PDF 同源，沿用 §2.4 的参考讲义版式与 CM ams。校审条目 DG-032—038 见课程校审页。

| 教材范围 | 讲义对应与复核重点 |
| --- | --- |
| 页38—39，定理5.1、式 (5.1)—(5.3) | §2.5.1—2，平方和、相对转动两证，区分参数反向和镜面反射 |
| 页39，定理5.2、式 (5.4) | §2.5.3，补证参数对应与覆盖区间 |
| 页40—42，定理5.3、式 (5.5)—(5.14) | §2.5.4，逐次积分、正交性、手性与正则性。§2.5.5 给出自然方程的积分方法 |
| 页42，常曲率常挠率例题 | §2.5.6 例1，其余4例为补充。例5用积分证明首尾标架重合仍可不闭合 |
| 页43，习题2.5，及页352—353提示 | §2.5.7，7题9小问全解，订正第3题前两问的参数范围。§2.5.8 另有4道原创题，§2.5.9 为回顾与校审 |

- 复现两图与 PDF 可依次运行 `python3 scripts/build-differential-geometry-reconstruction.py` 和 `python3 scripts/build-differential-geometry-pdf.py ch02-s5`。插图由同一份数学数据导出 SVG 与矢量 PDF。
- 数学复核另运行 `python3 scripts/review-differential-geometry-reconstruction.py`，117 项标量恒等式通过。初值唯一性、可微性和分支条件另行核对。
- A4 共 16 页，9 个书签、18 个内部链接。Fandol 宋体、粗宋体和 Computer Modern 字体嵌入，逐页核对插图和分页，无溢出和缺字。402666 字节，SHA-256 为 `7793cc511b39b1a86384600f19316b43168a030e1d43f295cbb72af0db42ea6a`。
- 本地课程定向检查包含 TypeScript、15 项关联测试、目录及正文跳转、486 处公式与对应 MathML、403 份去重公式 SVG、2 图、9 个目录锚点和 PDF 字节比对。完整题库、NT 字体和全站测试、构建、资源校验由 Pages 工作流检查。正式页面可用 `node scripts/verify-differential-geometry-live.mjs 2.5` 核验，传入 2.4 可复查上一节。

### §2.5 正式发布与验收

2026 年 12 月 21 日，[PR #210](https://github.com/ZJ139/coffee-and-infinity/pull/210) 已合并到 [c960718](https://github.com/ZJ139/coffee-and-infinity/commit/c96071816323c23763c4c6a87dcd0aa623c87411)。[Pages 构建、部署和线上验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50762372719)全部成功。206 项测试通过，预编译 36,983 个去重公式，构建 1,220 个页面，核验 1,237 个 HTML 文件及 223,217 个站内链接与资源。

从[课程目录](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-2-5)与 [§2.4](https://zj139.github.io/coffee-and-infinity/notes/865cd5dca627ac830fc4c2b8/) 均可进入[本节讲义](https://zj139.github.io/coffee-and-infinity/notes/9384063cc7c526ebbcabc5ee/)。[浏览器复核](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50762372719/job/156653558684)确认 486 处公式及相应 MathML、403 个去重公式 SVG、两幅数学插图、7 道原题及 9 个目录锚点。Chromium 在 390、820 和 1440 像素视口下点击 §2.5.2 均能正确定位，页面没有横向溢出。测试使用模拟视口，手机与平板实机未测。

[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-5.pdf) 共 16 页、402666 字节，与逐页校审稿的 SHA-256 一致，均为 `7793cc511b39b1a86384600f19316b43168a030e1d43f295cbb72af0db42ea6a`。

正文已验收 **7/42**。下一节是 **§2.6《曲线参数方程在一点的标准展开》**，从教材印刷第 43 页（PDF 第 46 页）开始。

## §2.6 曲线参数方程在一点的标准展开

2026 年 12 月 21 日。核对教材印刷第 43—49 页及第 353 页提示（PDF 第 46—52、356 页）。网页与 PDF 同源，沿用 §2.5 的参考讲义版式与 CM ams。课程校审页记录 DG-039—046。

| 教材范围 | 讲义对应与复核重点 |
| --- | --- |
| 页43—44，式 (6.1)—(6.4) | §2.6.1，在固定标架中逐项求导，保留三个坐标的全部三次项 |
| 页45—46，式 (6.5)—(6.8)、图 2.6 | §2.6.2，消去参数得到三个投影，用前进方向区分挠率的符号。另核对页48的正交化 |
| 页45—47，式 (6.9)—(6.11)、定理6.1 | §2.6.3—4，两侧极限、等弧长重参数化、双向证明与曲率圆的唯一性 |
| 页47—48，式 (6.12)—(6.17)、定理6.2 | §2.6.5，球内外距离、球心与半径、零挠率及零曲率情形。§2.6.6 补充5例 |
| 页49，习题2.6，页353提示 | §2.6.7，教材4题全解。§2.6.8 另有原创4题，讨论零曲率、三次模型、四阶切触与球面曲线。§2.6.9 回顾方法 |

- 依次运行 `python3 scripts/build-differential-geometry-contact.py` 和 `python3 scripts/build-differential-geometry-pdf.py ch02-s6` 可复现两幅图和讲义。网页 SVG 与印刷用矢量 PDF 共用同一份数学数据。
- 运行 `python3 scripts/review-differential-geometry-contact.py` 复核 113 项标量恒等式。另行核对正则性、绝对值、定向、极限及退化条件。
- A4 共 14 页，9 个书签、18 个内部链接。Fandol 宋体、粗宋体和 Computer Modern 字体均已嵌入，逐页核对插图、公式与分页，未见溢出或缺字。368970 字节，SHA-256 为 `334475321483005323433ba16f9820081db6eb02d307888d384a951d9345848a`。
- 本地定向检查包括课程 TypeScript、15 项关联测试、目录与前后节跳转、412 处公式与对应 MathML、307 份去重公式 SVG、2 幅插图、9 个目录锚点和 PDF 字节比对。完整测试和全站构建由 Pages 工作流执行。可用 `node scripts/verify-differential-geometry-live.mjs 2.6` 核对正式页面，仍可传入 2.4 或 2.5 复查往期。

### §2.6 正式发布与验收

2026 年 12 月 21 日，[PR #217](https://github.com/ZJ139/coffee-and-infinity/pull/217) 合并至 [2258b6c](https://github.com/ZJ139/coffee-and-infinity/commit/2258b6c5aad06fcd381369400dd93d12d7457247)。[Pages 构建、部署和线上验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50806144563)全部通过。210 项测试通过，预编译 37,738 个去重公式，构建 1,225 个页面，核验 1,242 个 HTML 文件和 226,139 个站内链接与资源。

从[课程目录](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-2-6)和 [§2.5](https://zj139.github.io/coffee-and-infinity/notes/9384063cc7c526ebbcabc5ee/) 均可进入[本节讲义](https://zj139.github.io/coffee-and-infinity/notes/83e9cca7b6476d44632021fd/)。[正式页面复查](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50806144563/job/156807715768)核对了 412 处公式和对应的 MathML、307 份去重公式 SVG、2 幅数学插图、4 道教材习题及 9 个目录锚点。Chromium 模拟 390、820、1440 像素宽度时，点击 §2.6.2 均能定位到对应标题，整页无横向溢出。手机和平板未做实机测试。

[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-6.pdf) 共 14 页、368970 字节。线上下载文件与逐页校审稿的 SHA-256 一致，均为 `334475321483005323433ba16f9820081db6eb02d307888d384a951d9345848a`。

正文已验收 **8/42**，绪论单列。下一节为 **§2.7《存在对应关系的曲线偶》**，从教材印刷第 49 页（PDF 第 52 页）开始。


## G01　曲线偶与平面曲线

2026 年 12 月 21 日。圆螺旋线不断上升，为什么绷紧的线端始终留在一个水平面上？先按空间曲线的弧长求出端点，再用水平截圆的弧长重建同一点。两节各保留独立网页、同源 TeX 和 PDF、七分钟思考题、首读路线、深入证明、八道教材题全解、四道原创进阶题和两幅矢量图。

| 印刷页（PDF 页） | 核对内容 | 讲义与校审 |
| --- | --- | --- |
| 49—52（52—55） | 定义 7.1，式 (7.1)—(7.6)，定理 7.1、7.2 | §2.7 从共主法线推出定距、定角，核算偏移速度与候选曲率。DG-047、048 |
| 52—53（55—56） | 图 2.7，定义 7.2，定理 7.3、7.4，式 (7.7)—(7.12) | 渐伸线的切向消去，渐缩线的法平面方向角、积分常数、正则范围。DG-049、050 |
| 54、353（57、356） | 习题 2.7 第 1—8 题，第 7 题两问，第 4 题提示 | 常距轨迹、主次法线重合、两种球面像及逆问题、圆螺旋线与截圆。DG-051 |
| 54—57（57—60） | 图 2.8，式 (8.1)—(8.16) | §2.8 从左法向和相对曲率到方向角、曲线重建、一般参数及净转角。DG-052 |
| 57—58（60—61） | 定理 8.1，式 (8.17)—(8.19) | 旋转指标定理补证、分段光滑闭曲线和有向外角。DG-053 |
| 58—59、354（61—62、357） | 习题 2.8 第 1—8 题及第 4 题提示 | 第 1、7 题各六种曲线，第 6、8 题各三问。核对拐点反例、二阶导数负号、定向及端点。DG-054—056 |

图形由 `python3 scripts/build-differential-geometry-pairs.py` 生成，网页用 SVG，排印用矢量 PDF。运行 `python3 scripts/build-differential-geometry-pdf.py ch02-s7 ch02-s8` 从两份 Markdown 生成对应 TeX 与讲义。沿用 §2.6 的参考版式、Fandol 宋体与粗宋体、标准 Computer Modern 数学字体。运行 `python3 scripts/review-differential-geometry-pairs.py` 复核 109 项标量恒等式。定义域、反向换参、定理证明和图形另行核对。

| 讲义 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | --- | --- | --- | --- |
| §2.7 | 13 | 9 / 18 | 357754 | `f334a7aa00c0d8e3603f425f195df500e804ef3a90f253097277315b78203fa1` |
| §2.8 | 14 | 9 / 18 | 378046 | `130d235fef9774242c6c5944bd3257dd036af28f4eaa7864a6a239d54d53622c` |

本地核对两份 PDF 的分页、公式、图形、目录和字体。课程构建核对网页导航、公式与 MathML 数量、插图、目录锚点及下载文件。全站测试与链接检查由 Pages 在部署前运行。部署后分别执行 `node scripts/verify-differential-geometry-live.mjs 2.7` 和 `node scripts/verify-differential-geometry-live.mjs 2.8`，通过后再登记正式验收。

### G01 正式发布与验收

2026 年 12 月 21 日，[PR #222](https://github.com/ZJ139/coffee-and-infinity/pull/222) 的两节内容已合并至 [a4ad327](https://github.com/ZJ139/coffee-and-infinity/commit/a4ad327110ede6c5030944ef763136b30d3e7ec2)。[Pages 构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50822777374)通过，211 项测试通过，预编译 39121 个去重公式，构建 1230 个页面，核验 1247 份 HTML 和 230753 个站内链接与资源。

[正式域名浏览器验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50822777374/job/156873164530)逐节检查了课程目录、前一节入口、返回链接、公式和插图加载、页内定位与 PDF。Chromium 模拟宽度为 390、820、1440 像素。两篇正文均无整页横向溢出，第二个目录链接均能定位至相应标题。手机和平板未作实机测试。

- [§2.7 存在对应关系的曲线偶](https://zj139.github.io/coffee-and-infinity/notes/db426df9dbf4ec1afeaecc0e/) 可从[课程目录](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-2-7)进入。核对 379 处公式与 MathML、284 个去重公式 SVG、2 幅图、8 道教材题、4 道原创题、9 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-7.pdf) 共 13 页，357754 字节，与校审稿的 SHA-256 一致，为 `f334a7aa00c0d8e3603f425f195df500e804ef3a90f253097277315b78203fa1`。

- [§2.8 平面曲线](https://zj139.github.io/coffee-and-infinity/notes/e64d31126eb724b1d722891e/) 可从[课程目录](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-2-8)进入。核对 449 处公式与 MathML、375 个去重公式 SVG、2 幅图、8 道教材题、4 道原创题、9 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-2-8.pdf) 共 14 页，378046 字节，与校审稿的 SHA-256 一致，为 `130d235fef9774242c6c5944bd3257dd036af28f4eaa7864a6a239d54d53622c`。

第二章 8 节全部验收。正文累计 **10/42**，绪论、附录单列。下一批为 **G02，§3.1 正则参数曲面、§3.2 切平面和法线**，从印刷第 60 页（PDF 第 63 页）开始。

## G02 正则参数曲面、切平面和法线

球面北极可以另取图像坐标，双圆锥顶点则容纳三条线性无关的母线。补充两支抛物面相切的例子，说明所有可实现的速度即使构成二维平面，也不足以推出曲面正则。先核对参数的秩，再核对像集的整个邻域。

| 印刷页（PDF 页） | 教材内容 | 讲义与独立校审 |
| --- | --- | --- |
| 60—64（63—67） | 定义 1.1，式 (1.1)—(1.14)，图 3.1 | §3.1.1—4 选取投影子式，双向构造过渡函数，区分局部图像和像集。DG-057 |
| 64—68（67—71） | 例 1—5，式 (1.15)—(1.26)，图 3.2—3.5 | §3.1.5—6 圆柱、球、旋转面、正螺旋面、直纹面。区分球面图册与重复覆盖。直母线叉积相消的反例及准线改选。DG-058—060 |
| 68—70（71—73） | 习题 3.1 第 1—9 题 | 五类二次曲面，球极投影四问，半球，螺旋线的主法线，两族直母线，同分比正则性，交线的两个分支，圆环面与莫比乌斯带。DG-061—062 |
| 70—74（73—77） | 定义 2.1，式 (2.1)—(2.13)，图 3.6 | §3.2.1—4 双向实现速度，切平面与法线，正则等值面，切平面的一阶逼近与对偶基。DG-063—064 |
| 74—75、354（77—78、357） | 习题 3.2 第 1—6 题及前 3 题提示 | 比较球面、锥面和旋转面的局部判据，核查共面与相交。共焦二次曲面、圆锥角平分线两问、螺旋型曲面轴上点。DG-065—067 |

两节均有七分钟独立思考、首读路线、深入推导、四道原创题全解和合书自测。绪论、附录与个人学习记录保持原状。

- 图形用 `python3 scripts/build-differential-geometry-surfaces.py` 生成，共五幅同源 SVG 和矢量 PDF。
- 讲义用 `python3 scripts/build-differential-geometry-pdf.py ch03-s1 ch03-s2` 生成，网页、TeX 与 PDF 共用 Markdown 正文。沿用指定参考讲义版式，嵌入 Fandol 宋体、粗宋体和 Computer Modern。
- 复算用 `python3 scripts/review-differential-geometry-surfaces.py`，127 项标量恒等式通过。图册覆盖、接缝、反例、光滑性与必要性另核。

| 讲义 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | --- | --- | --- | --- |
| §3.1 | 16 | 9 / 18 | 455414 | `a9fbdb9ceea48a1247496bf5f82ab4acfb9969dae4a9ad88d1c95b169cb0a9ed` |
| §3.2 | 11 | 8 / 16 | 361021 | `b753e00a6a6be6fd5e64e3012e37691ad8f1def1e3009adabc32b7df2ac87d85` |

正式域名逐节运行 `node scripts/verify-differential-geometry-live.mjs 3.1` 和 `node scripts/verify-differential-geometry-live.mjs 3.2`，检查目录、前后节入口、公式、图片、页内定位、390 / 820 / 1440 像素视口与 PDF 正文文件。仅在两节各自通过后登记验收。

### G02 正式发布与验收

[PR #226](https://github.com/ZJ139/coffee-and-infinity/pull/226) 已合并至 [78792ec](https://github.com/ZJ139/coffee-and-infinity/commit/78792ecc5ec40fe451d5b9632819cd3dfb53bf28)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50841721625)通过。212 项测试通过，预编译 40320 个去重公式，生成 1234 个页面，核验 1251 份 HTML 及 234803 个站内链接与资源。

[正式域名逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50841721625/job/156930638669)核对了目录入口、上一节与下一节的链接、回到总目次、公式及辅助 MathML、插图和 PDF。Chromium 在 390、820、1440 像素模拟视口下均能通过目录定位到正文，页面均无整体横向溢出。未作手机和平板实机测试。

- [§3.1 正则参数曲面](https://zj139.github.io/coffee-and-infinity/notes/982d4612bec5ca125ea93879/) 和[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-3-1)均可访问。核对 581 处公式、451 个去重公式 SVG、3 幅图、9 道教材题、4 道进阶题和 9 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-3-1.pdf) 共 16 页，455414 字节，SHA-256 与逐页检查稿一致，为 `a9fbdb9ceea48a1247496bf5f82ab4acfb9969dae4a9ad88d1c95b169cb0a9ed`。

- [§3.2 切平面和法线](https://zj139.github.io/coffee-and-infinity/notes/a02aaf1b79b709f045756981/) 和[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-3-2)均可访问。核对 367 处公式、285 个去重公式 SVG、2 幅图、6 道教材题、4 道进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-3-2.pdf) 共 11 页，361021 字节，SHA-256 与逐页检查稿一致，为 `b753e00a6a6be6fd5e64e3012e37691ad8f1def1e3009adabc32b7df2ac87d85`。

正文已验收 **12/42**，绪论、附录单列。下一批为 **G03，§3.3 第一基本形式、§3.4 曲面上正交参数曲线网的存在性**，从印刷第 75 页（PDF 第 78 页）开始。

## G03 第一基本形式与正交参数曲线网

以单位圆柱的斜参数为例，先追踪同一条母线、同一对切方向和同一块曲面，再分别保留水平圆或螺旋线构造两张正交网。最后把匀速转动改成变速转动，检查除法漏掉的轨线。两节分别提供七分钟思考题、首读路线、深入推导、原题全解、四道原创进阶题与闭卷自测。

| 印刷页（PDF 页） | 核对范围 | 讲义处理 |
| --- | --- | --- |
| 75—78（78—81） | 式 (3.1)—(3.19)，定理 3.1 | §3.3.1—3 从自然基和极化公式推出正定性、合同变换与夹角。对照教材雅可比矩阵的行列约定 |
| 78—81（81—84） | 式 (3.20)—(3.25)，图 3.7，例 1、2 | §3.3.4—6 用圆柱检查弧长与积分区域，以抛物面重画面积元素。推导旋转面度量与角平分轨线 |
| 82—83（85—86） | 习题 3.3 全部 8 题，其中第 1、8 题各三问 | 球极投影、极点、竖直方向、经纬角和尖点内角。书末无本节单独提示。校审 DG-068—072 |
| 83—87（86—90）、321—323（324—326） | 引理及附录定理 1.2、定理 4.1 和 4.2、式 (4.1)—(4.16) | §3.4.1—5 从初值构造积分因子，对偶基和逆矩阵两次复核。问题 B 以反例说明积分因子的光滑性限制 |
| 87、355（90、358） | 习题 3.4 全部 3 题及第 2 题提示 | 切线面的正则范围、回代正交参数、分别解两组正交轨线。校审 DG-073—076 |

运行 `python3 scripts/build-differential-geometry-metric.py` 生成四组 SVG 与矢量 PDF。用 `python3 scripts/build-differential-geometry-pdf.py ch03-s3 ch03-s4` 从同一份网页正文生成各自的 TeX 与 PDF。沿用指定讲义版式，逐页检查公式、分页、图形、目录，嵌入 Fandol 宋体、粗宋体和 Computer Modern。运行 `python3 scripts/review-differential-geometry-metric.py` 复核 103 项标量恒等式。

| 讲义 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | --- | --- | --- | --- |
| §3.3 | 15 | 9 / 18 | 376555 | `4c6f85536b858a27d449b687b264feb8a56fc56cde6aec337f1ca0e0b01a5e6d` |
| §3.4 | 11 | 8 / 16 | 327739 | `35e4bba02285c9ab4a5f639a779e16dd8ab8393bf7136a32d34bb454c32e3fa6` |

正式部署后，依次执行 `node scripts/verify-differential-geometry-live.mjs 3.3` 和 `node scripts/verify-differential-geometry-live.mjs 3.4`，核验目录、相邻节跳转、公式与 MathML、图形、目录锚点、三种视口和 PDF 字节。以每节的正式检查结果登记进度。

### G03 正式发布与验收

[PR #232](https://github.com/ZJ139/coffee-and-infinity/pull/232) 已合并至 [7dcac08](https://github.com/ZJ139/coffee-and-infinity/commit/7dcac087149ec802b5c0570fe2cf65e457537170)。原排队任务由后续提交 [8aa7557](https://github.com/ZJ139/coffee-and-infinity/commit/8aa75574f16212626ac07614ccd10b839dda5292) 的[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50857375923)接续，两节讲义及验收步骤均保留。214 项测试通过，预编译 41738 个去重公式，生成 1239 个页面，核验 1256 份 HTML 及 239863 个站内链接与资源。

[正式域名逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50857375923/job/156993076240)核对了目录入口、上一节与下一节的链接、回到总目次、公式及辅助 MathML、插图和 PDF。Chromium 在 390、820、1440 像素模拟视口下均能通过目录定位到正文，页面均无整体横向溢出。未作手机和平板实机测试。

- [§3.3 第一基本形式](https://zj139.github.io/coffee-and-infinity/notes/943b4a16d5eac34f282a56ea/) 和[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-3-3)均可访问。核对 444 处公式、365 个去重公式 SVG、2 幅图、8 道教材题、4 道进阶题和 9 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-3-3.pdf) 共 15 页，376555 字节，SHA-256 与逐页检查稿一致，为 `4c6f85536b858a27d449b687b264feb8a56fc56cde6aec337f1ca0e0b01a5e6d`。

- [§3.4 曲面上正交参数曲线网的存在性](https://zj139.github.io/coffee-and-infinity/notes/f7cf3a8d4e2b6f418604a581/) 和[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-3-4)均可访问。核对 361 处公式、256 个去重公式 SVG、2 幅图、3 道教材题、4 道进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-3-4.pdf) 共 11 页，327739 字节，SHA-256 与逐页检查稿一致，为 `35e4bba02285c9ab4a5f639a779e16dd8ab8393bf7136a32d34bb454c32e3fa6`。

正文已验收 **14/42**，绪论、附录单列。下一批为 **G04，§3.5 保长对应和保角对应、§3.6 可展曲面**，从印刷第 87 页（PDF 第 90 页）开始。

## G04 保长、保角与可展曲面

从纸带卷成圆柱出发。§3.5 比较圆柱展开与墨卡托投影的长度比，分清局部保长、保角和整体单值性。§3.6 用母线上两点的切平面判断可展性，最后把纸卷改成圆台，考察锥度趋于零的极限。每节均含七分钟思考题、首读主线、深入推导、每道原题与四道原创进阶题全解、合书自测。

| 印刷页（PDF 页） | 教材范围 | 讲义与校审 |
| --- | --- | --- |
| 87—94（90—97） | 式 (5.1)—(5.21)、定义 5.1、定理 5.1—5.3、例 1 | §3.5.1—3 从速度到拉回矩阵，比较螺旋面与旋转双曲面的参数分支。DG-077—078 |
| 95—99（98—102）、333—334（336—337） | 定义 5.2、定理 5.4、5.5、式 (5.22)—(5.34)、例 2、附录定理 1.7 | §3.5.4—6 用两对直角和相似三角形绕开零分母。等温参数先证解析情形，另列三阶连续可微情形的补证及其所用外部定理。DG-079—080 |
| 99、355—356（102、358—359） | 习题 3.5 全部 5 题与第 2、3 题提示 | 悬链面与正螺旋面、旋转面、平面等距映射。DG-081 |
| 100—105（103—108） | 图 3.8、定义 6.1、定理 6.1—6.3、式 (6.1)—(6.19) | §3.6.1—4 补柱面与锥面留算，核对双直纹面与三类展开。增加不依赖有限分段的统一构造。DG-082—083 |
| 105—108、356—357（108—111、359—360） | 定义 6.2、式 (6.20)—(6.24)、例题、习题 3.6 全部 12 题，含第 1、2、3 题各小问及第 2、6、11、12 题提示 | 从判别方程回到相切定义，核查法向量、有限参数范围和乘积法则。DG-084—086 |

用 `python3 scripts/build-differential-geometry-developable.py` 生成四组 SVG 和 PDF 矢量图。用 `python3 scripts/build-differential-geometry-pdf.py ch03-s5 ch03-s6` 从网页正文生成两份 TeX 与 A4 PDF。Fandol 宋体、粗宋体和 Computer Modern 字体嵌入，逐页检查图形与分页。用 `python3 scripts/review-differential-geometry-developable.py` 验算 104 项标量恒等式。

| 讲义 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | --- | --- | --- | --- |
| §3.5 | 13 | 9 / 18 | 391378 | `f754d00de491b5cb83dc85947d0c39e35de8a8c584b5523e7a7da92bbc78a946` |
| §3.6 | 15 | 8 / 16 | 410570 | `e0da8aedff45631e1230fa55c1a4c624ae48f9389839dd54e854864ae36f9250` |

部署后分别执行 `node scripts/verify-differential-geometry-live.mjs 3.5` 和 `node scripts/verify-differential-geometry-live.mjs 3.6`。逐节核对正式域名下的课程与相邻页链接、公式与 MathML、图像解码、目录定位、三档模拟视口和 PDF 字节后登记验收。

### G04 正式发布与验收

[PR #235](https://github.com/ZJ139/coffee-and-infinity/pull/235) 合并至 [538a3bd](https://github.com/ZJ139/coffee-and-infinity/commit/538a3bd12299cd29814fbdd55c55bd33ca2ac835)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50936029989)通过 214 项测试，预编译 42324 个去重公式，生成 1241 个页面，核查 1258 份 HTML 和 241765 个站内链接与资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50936029989/job/157246640207)检查相邻页、总目次和附件链接、公式与辅助 MathML、图像解码和 PDF 下载内容。Chromium 在 390、820、1440 像素模拟视口下均能正确定位到正文，页面无整体横向溢出。未作手机和平板实机测试。

- [§3.5 保长对应和保角对应](https://zj139.github.io/coffee-and-infinity/notes/08801b3c706bb13faecddbab/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-3-5)。核对 460 处公式及对应 MathML、369 个去重公式 SVG、2 幅图、5 道教材题、4 道进阶题和 9 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-3-5.pdf) 共 13 页、391378 字节，SHA-256 与本地终稿一致，为 `f754d00de491b5cb83dc85947d0c39e35de8a8c584b5523e7a7da92bbc78a946`。

- [§3.6 可展曲面](https://zj139.github.io/coffee-and-infinity/notes/4ca7e2e8aba193ae686d857d/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-3-6)。核对 510 处公式及对应 MathML、397 个去重公式 SVG、2 幅图、12 道教材题、4 道进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-3-6.pdf) 共 15 页、410570 字节，SHA-256 与本地终稿一致，为 `e0da8aedff45631e1230fa55c1a4c624ae48f9389839dd54e854864ae36f9250`。

第三章六节已全部验收。正文累计 **16/42**，绪论、附录单列。下一批为 **G05，§4.1 第二基本形式、§4.2 法曲率**，从印刷第 109 页（PDF 第 112 页）起。

## G05 第二基本形式与法曲率

在纸面上画一条直线和一条与它相切的抛物线，将纸卷成圆柱。§4.1 计算两条曲线离开切平面的二阶高度，§4.2 将加速度投影到单位法线上，解释为何法曲率相同而空间曲率不同。两节分别保留七分钟思考、首读与深入路线、原题全解、四道原创进阶题和合书自测。

| 印刷页（PDF 页） | 教材范围 | 讲义与校审 |
| --- | --- | --- |
| 109—112（112—115） | 图 4.1，式 (1.1)—(1.14) | §4.1.1—3 推导二阶高度极限，用两种方法求换参公式，区分固定法向与重新取向。DG-087—088 |
| 112—115（115—118） | 平面与圆柱面例题，定理 1.1—1.2，式 (1.15)—(1.27) | §4.1.4—5 从相同度量比较外在形状，求常法向与固定球心。问题 C 补充二阶光滑情形。DG-089 |
| 116、357（119、360） | 习题 4.1 第 1—6 题，第 6 题提示 | 第 1 题五问、第 2 题三问，合计 12 个小问。核对退化参数、反射、两直线族横截性。DG-090—091 |
| 116—119（119—122） | 图 4.2，定义 2.1，定理 2.1，式 (2.1)—(2.9) | §4.2.1—2 由正交关系导出同向曲线的法曲率，配方求曲率中心圆。问题 A 证明取值范围。DG-092 |
| 119—123（122—126） | 平面、圆柱面、球面例题，定义 2.2—2.3，定理 2.2—2.4，式 (2.10)—(2.18) | §4.2.3—5 推导 Euler 公式，区分等主曲率、零二次型和零曲率点。DG-093—094 |
| 123—124、357—358（126—127、360—361） | 习题 4.2 第 1—8 题，第 3、4 题提示 | 第 5 题三问、第 6 题两问，合计 11 个小问。核查法截面投影、交线、挠率以及圆柱曲线二阶可导性。DG-095—096 |

用 `python3 scripts/build-differential-geometry-normal.py` 按方程生成四幅同源 SVG 和 PDF 图。执行 `python3 scripts/review-differential-geometry-normal.py`，196 项标量恒等式通过。用 `python3 scripts/build-differential-geometry-pdf.py ch04-s1 ch04-s2` 将两份网页正文转换成 TeX 并以 XeLaTeX 编译。按指定参考讲义核对 A4 版式、Fandol 宋体与粗宋体、Computer Modern 数学字体、标题字号、页眉和居中页码。逐页检查图注和公式，无缺字或超宽行。

| 讲义 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | --- | --- | --- | --- |
| §4.1 | 12 | 8 / 16 | 387720 | `b29589f4023b4e7752c472859e1d52cc92608aa2a797c0703f8873a9636ac352` |
| §4.2 | 13 | 8 / 16 | 343998 | `e2eb3decdab7d5273b4d99558b8101264ee1b260425237bc2c7ea8745ca0a656` |

正式站逐节核对命令为 `node scripts/verify-differential-geometry-live.mjs 4.1` 和 `node scripts/verify-differential-geometry-live.mjs 4.2`。检查相邻入口、课程目录、公式、图形、习题、三档视口的锚点和整页宽度，以及线上 PDF 与终稿的字节一致性。

### G05 正式发布与验收

[PR #239](https://github.com/ZJ139/coffee-and-infinity/pull/239) 已合并至 [f38b6ea](https://github.com/ZJ139/coffee-and-infinity/commit/f38b6ea2251b62165c254ba0333c32832124d12e)。[全站构建和部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50949187106)通过 215 项测试，预编译 43347 个去重公式，生成 1245 个页面，核查 1262 份 HTML 和 245520 个站内链接与资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50949187106/job/157292367585)检查了课程目录、相邻页跳转、公式和辅助 MathML、插图解码、目录定位和 PDF 内容。Chromium 在 390、820、1440 像素模拟视口下均能定位至正文，整页没有横向溢出。未做手机或平板实机测试。

- [§4.1 第二基本形式](https://zj139.github.io/coffee-and-infinity/notes/90756ee4cc82ef879b156b75/) 与[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-4-1)均可访问。核对 407 处公式和对应 MathML、347 个去重公式 SVG、2 幅图、6 道教材题、4 道原创进阶题及 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-4-1.pdf) 共 12 页，387720 字节，SHA-256 与逐页检查稿一致，为 `b29589f4023b4e7752c472859e1d52cc92608aa2a797c0703f8873a9636ac352`。

- [§4.2 法曲率](https://zj139.github.io/coffee-and-infinity/notes/3dd4ab5fc9d0d669cf0fc7b2/) 与[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-4-2)均可访问。核对 460 处公式和对应 MathML、366 个去重公式 SVG、2 幅图、8 道教材题、4 道原创进阶题及 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-4-2.pdf) 共 13 页，343998 字节，SHA-256 与逐页检查稿一致，为 `e2eb3decdab7d5273b4d99558b8101264ee1b260425237bc2c7ea8745ca0a656`。

正文已验收 **18/42**，绪论和附录单列。下一批为 **G06，§4.3 Weingarten 映射和主曲率、§4.4 主方向和主曲率的计算**，从印刷第 124 页（PDF 第 127 页）起。

## G06　Weingarten 映射、主曲率与主方向

以同一圆柱的弧长、高度为基准，换到斜参数后对照法向导数、法曲率极值、广义特征方程三种算法。首读抓住单位向量约束，深入阅读再处理脐点、球面像覆盖次数与平行面。两节各含七分钟思考题、四道原创进阶题和闭卷自测。附录 §2 随读，未计入附录验收。

| 印刷页（PDF 页） | 教材覆盖 | 核查结果 |
| --- | --- | --- |
| 124—128（127—131） | 图 4.3、式 (3.1)—(3.17)、定理 3.1—3.4、平点与圆点命题 | §4.3.1—4 从单位法向的切映射证明自伴性、极值刻画和 Euler 公式，配读附录 §2 第 334—337 页。DG-097—098 |
| 128—130、358（131—133、361） | 定义 3.1、式 (3.18)—(3.21)、定理 3.5—3.6、例 1—2、习题 1—6 和第 3 题提示 | §4.3.5—6 核查法线可展面、旋转面、定角条件、给定一点的正交网和角平均。DG-099—100 |
| 131—135（134—138） | 式 (4.1)—(4.22)、定理 4.1—4.4 | §4.4.1—4 比较两种求解次序与矩阵约定，保留竖直方向和重根。DG-101—102 |
| 136—137（139—140） | 式 (4.23)—(4.30)、定理 4.5 | §4.4.5 与问题 C 核对像面积、第三基本形式及重叠例子。DG-103 |
| 137—139、358（140—142、361） | 习题 1—9 和第 6—8 题提示 | 第 3、6、8、9 题分别有 4、3、2、2 问，全节共 16 问。核对正则域、管面、平行面、脐点和对偶基。DG-104—105 |

运行 `python3 scripts/build-differential-geometry-principal.py` 生成四组 SVG 与 PDF 图，核对投影、方向、椭圆及脐点坐标。`python3 scripts/review-differential-geometry-principal.py` 的 121 项标量验算通过。`python3 scripts/build-differential-geometry-pdf.py ch04-s3 ch04-s4` 从网页 Markdown 生成 TeX 与 PDF。按参考讲义核对字号、A4 版心、Fandol 宋体与粗宋体、Computer Modern、页眉和页码。逐页检查插图、图注和公式，未见缺字或超宽行。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | --- | --- | --- | --- |
| §4.3 | 11 | 8 / 16 | 331579 | `76eedbb875446b8787c8e4f45e1e4db9b4e2c9aff59b7cce637c325c032476de` |
| §4.4 | 13 | 8 / 16 | 377123 | `1be4ad6dba356899c52d7735e49bcd0173ca85ef6f98f0bda59e9eb1482a6c12` |

正式站逐节复核命令为 `node scripts/verify-differential-geometry-live.mjs 4.3` 和 `node scripts/verify-differential-geometry-live.mjs 4.4`。分别检查目录和相邻页、公式与 MathML、插图、题目数、三种视口下的锚点与文档宽度、正式 PDF 的字节一致性。

### G06 正式发布与验收

[PR #243](https://github.com/ZJ139/coffee-and-infinity/pull/243) 合并至 [3d62ae1](https://github.com/ZJ139/coffee-and-infinity/commit/3d62ae1d331e95abb727bbf7857f55fa39c06639)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50964262369)通过 216 项测试，预编译 44129 个去重公式，生成 1248 个页面，核查 1265 份 HTML 和 248292 个站内链接与资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50964262369/job/157340278248)确认目录、相邻页、公式与辅助 MathML、图形和 PDF 均可访问。Chromium 在 390、820、1440 像素模拟视口下均能从目录定位到正文，整页无横向溢出。未使用实体手机或平板。

- [§4.3 Weingarten 映射和主曲率](https://zj139.github.io/coffee-and-infinity/notes/5998150fc8b92f923f38bf73/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-4-3)。核查 337 处公式和对应 MathML、269 个去重公式 SVG、2 幅图、6 道教材题、4 道原创进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-4-3.pdf) 共 11 页，331579 字节，与逐页校对稿一致，SHA-256 为 `76eedbb875446b8787c8e4f45e1e4db9b4e2c9aff59b7cce637c325c032476de`。

- [§4.4 主方向和主曲率的计算](https://zj139.github.io/coffee-and-infinity/notes/8e082d7a92b5ff8f309f89f1/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-4-4)。核查 394 处公式和对应 MathML、333 个去重公式 SVG、2 幅图、9 道教材题、4 道原创进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-4-4.pdf) 共 13 页，377123 字节，与逐页校对稿一致，SHA-256 为 `1be4ad6dba356899c52d7735e49bcd0173ca85ef6f98f0bda59e9eb1482a6c12`。

正文累计验收 **20/42**，绪论与附录单列。下一批为 **G07，§4.5 Dupin 标形和曲面参数方程在一点的标准展开、§4.6 某些特殊曲面**，从印刷第 139 页（PDF 第 142 页）起。

## G07　Dupin 标形与特殊曲面（§4.5—4.6）

本批从曲面的二阶高度出发，区分一点处的结论与邻域中的约束。§4.5 用同一退化二次型下的三种交集检验结论，§4.6 把 §4.5 习题 6（2）与其二次模型沿横轴比较，追问平均曲率能否处处为零。两节均含七分钟题、首读主线、深入推导、教材习题全解、四道原创进阶题及变式自测。旧节 §4.4 仅补下一节入口。

| 印刷页（PDF 物理页） | 逐项核对 | 讲义落点与校审 |
| --- | --- | --- |
| 139—141（142—144） | 式 (5.1)—(5.14)，标形、主坐标、标准展开 | §4.5.1—2，核实零方向、法向反转与换元余项。DG-106 |
| 142—144（145—147） | 式 (5.15)，图 4.4—4.7、点型表和例题 | §4.5.3—5，实际交线、环面及高阶接触。DG-107 |
| 144（147）、358—359（361—362） | 习题 1—8，共 11 问。提示 1、4、5、8 | §4.5.6。第 4 题两问、第 6 题三问。核对角度、管面正则性和三条零方向的证明。DG-108—110 |
| 144—147（147—150） | 式 (6.1)—(6.14)，图 4.8 | §4.6.1—3，旋转面第一积分、可取区间、伪球面尖边。DG-111—112 |
| 147—149（150—152） | 式 (6.15)—(6.22)，图 4.9 | §4.6.4—5，悬链面两支与腰圆、面积一阶变分。DG-113 |
| 149—150（152—153）、359（362） | 习题 1—8，共 12 问。提示 3（2）、7（1） | §4.6.6。第 2、3、4、7 题各两问。核对逆命题、平面曲率线、正交轨线与平点。DG-114—116 |

运行 `python3 scripts/build-differential-geometry-dupin.py` 同源绘制标形、钟面、伪球面及悬链面。运行 `python3 scripts/review-differential-geometry-dupin.py` 独立检查 133 项标量恒等式。使用 `python3 scripts/build-differential-geometry-pdf.py ch04-s5 ch04-s6` 从网页正文生成 TeX 和 A4 讲义，沿用参考版式。两节的目录均含 8 个落点。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §4.5 | 11 | 8 / 16 | 374759 | `401660fe582995119960359752f99bb3c2006345b8412a135e9c12ffabdc7770` |
| §4.6 | 12 | 8 / 16 | 384925 | `09d264ea4edef5e4d75f9b11b8a1be08959f46dc6b81145c2805ef0922509a35` |

正式站按节运行 `node scripts/verify-differential-geometry-live.mjs 4.5` 和 `node scripts/verify-differential-geometry-live.mjs 4.6`，检查目录、相邻页、公式及 MathML、图形、习题、三档视口下的锚点与页面宽度，并比对正式 PDF 的散列值。验收结果如下。

### G07 正式发布与验收

[PR #247](https://github.com/ZJ139/coffee-and-infinity/pull/247) 已合并至 [c232a82](https://github.com/ZJ139/coffee-and-infinity/commit/c232a82fbd64cebe3c373015f0a9518b85f28e8f)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50974679545)通过 217 项测试，预编译 45038 个去重公式，生成 1252 个页面，核查 1269 份 HTML 和 251626 个站内链接与资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50974679545/job/157379399265)通过。两节的目录入口、相邻页导航、公式图像、辅助 MathML、插图和 PDF 已核对。Chromium 在 390、820 和 1440 像素视口下均可由目录定位到正文，整页无横向溢出。此次为浏览器模拟，未使用实体手机或平板。

- [§4.5 Dupin 标形和曲面参数方程在一点的标准展开](https://zj139.github.io/coffee-and-infinity/notes/81028221107821f6dc6ca9c2/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-4-5)。核查 337 处公式、286 个去重公式 SVG、2 幅图、8 道教材题、4 道原创进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-4-5.pdf) 共 11 页，374759 字节，与逐页校对稿一致，SHA-256 为 `401660fe582995119960359752f99bb3c2006345b8412a135e9c12ffabdc7770`。

- [§4.6 某些特殊曲面](https://zj139.github.io/coffee-and-infinity/notes/56a326fc300bb5abc5677736/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-4-6)。核查 414 处公式、337 个去重公式 SVG、2 幅图、8 道教材题、4 道原创进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-4-6.pdf) 共 12 页，384925 字节，与逐页校对稿一致，SHA-256 为 `09d264ea4edef5e4d75f9b11b8a1be08959f46dc6b81145c2805ef0922509a35`。

第四章六节全部通过。正文累计验收 **22/42**，绪论与附录单列。下一批为 **G08，§5.1—5.4 曲面怎样由两种基本形式重建**，从印刷第 151 页（PDF 第 154 页）起。建议先读自然标架的运动公式与唯一性，再读曲面论基本方程与存在性。

## G08　曲面怎样由两种基本形式重建

一张平面纸可以卷成圆柱。保持纸上所有长度不变，能否让原本笔直的母线也以单位曲率弯曲，同时保持两族坐标线都是曲率线？先读 §5.1—5.2，找出已有的解为什么只能差一次刚体运动。再读 §5.3—5.4，从参数矩形上走两条路，检验能否真正造出解。

| 印刷页（PDF 物理页） | 核对范围 | 讲义落点 |
| --- | --- | --- |
| 151—158（154—161）、359—360（362—363） | 式 (1.1)—(1.28)、图形曲面例题、习题 1—5 及提示 1、2、5 | §5.1.1—6，逆度量、升降指标、换参和面积元。DG-117—119 |
| 159—161（162—164） | 定理 2.1、2.2，式 (2.1)—(2.8)，习题 1—3，含留证，书末无独立提示 | §5.2.1—5，商矩阵、差向量及守恒量。DG-120—122 |
| 161—166（164—169）、360（363） | 式 (3.1)—(3.23)，习题 1—5，含法向方程留证和提示 3、4 | §5.3.1—6，Gauss 与 Codazzi 方程、正交主参数及常平均曲率。DG-123—126 |
| 166—170（169—173）、360（363） | 定理 4.1，式 (4.1)—(4.16)，习题 1—4 含两组相容性判断及两问成比例数据，提示 3 | §5.4.1—6，矩形上求解与延拓、旋转抛物面、全脐面。DG-127—129 |

正文四节均有七分钟题、首读与深入路线、教材习题全解、四道原创进阶题与换条件自测。教材本段没有编号图，另绘四张配图。附录 §1 定理 1.1、1.3 随 §5.4 引用，附录仍单列。§4.6 只增加下一节链接。

- `python3 scripts/build-differential-geometry-reconstruction.py` 按同一坐标数据导出 SVG 与 PDF。
- `python3 scripts/review-differential-geometry-reconstruction.py` 复核 441 项标量恒等式，包括圆柱内法向、两条路径、换参、旋转抛物面两支、球面两种定向及环域反例。
- `python3 scripts/build-differential-geometry-pdf.py ch05-s1 ch05-s2 ch05-s3 ch05-s4` 从网页正文生成 TeX 和 A4 讲义。逐页核对图文、页眉、书签、内部链接与字体。四节共 38 页。网页正文在本地生成 973 个公式图像及对应 MathML，逐一核对 31 个目录目标。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §5.1 | 10 | 8 / 16 | 292756 | `66f07869020a3627644bdcd04543dbd0285ae99005639f1c4c590fbc9f60e786` |
| §5.2 | 8 | 7 / 14 | 268493 | `838e863f26e63bed56c9825d9aa259166683b7847386fe9f85e10f30f01cdbe8` |
| §5.3 | 10 | 8 / 16 | 292702 | `bf1fe0b0c4d86ec7dff4688a1afe3a521f0b5bdbe6f687a2fc5f57e161d65ba2` |
| §5.4 | 10 | 8 / 16 | 321842 | `4ba8c7213fc9281c90501e09c4e097cc4d3d32c77293c0d5193cb30f80552570` |

逐节运行 `node scripts/verify-differential-geometry-live.mjs 5.1` 至 `5.4`，以正式域名、三档视口、目录与相邻讲义链接、公式图像、辅助 MathML、插图、习题和 PDF 散列值为验收依据。

### G08 正式发布与验收

[PR #252](https://github.com/ZJ139/coffee-and-infinity/pull/252) 合并至 [dadbdd6](https://github.com/ZJ139/coffee-and-infinity/commit/dadbdd6ab48a01972914b7736e46a5823308b70f)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50998866273)通过 219 项测试，预编译 46784 个去重公式，生成 1261 个页面，核对 1278 份 HTML 和 258181 个站内链接与资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/50998866273/job/157468130391)已通过。四节均已核查总目次、上一节与下一节之间的跳转、公式和插图加载、题数与目录锚点。Chromium 模拟 390、820 和 1440 像素视口，12 次目录定位均正确，整页无横向溢出。未使用实体手机或平板。四份线上 PDF 的校验值均与逐页校对稿一致。

- [§5.1 自然标架的运动公式](https://zj139.github.io/coffee-and-infinity/notes/5a9578626589a1c15aa6b599/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-5-1)。5 道教材题，4 道原创题，8 个目录目标，222 处公式及对应的 MathML，186 个去重公式 SVG，1 幅插图。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-5-1.pdf) 共 10 页，292756 字节，SHA-256 为 `66f07869020a3627644bdcd04543dbd0285ae99005639f1c4c590fbc9f60e786`。

- [§5.2 曲面的唯一性定理](https://zj139.github.io/coffee-and-infinity/notes/272ad226b441c3f53d618b71/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-5-2)。3 道教材题，4 道原创题，7 个目录目标，211 处公式及对应的 MathML，173 个去重公式 SVG，1 幅插图。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-5-2.pdf) 共 8 页，268493 字节，SHA-256 为 `838e863f26e63bed56c9825d9aa259166683b7847386fe9f85e10f30f01cdbe8`。

- [§5.3 曲面论基本方程](https://zj139.github.io/coffee-and-infinity/notes/3c75a25b5fc90e522f9756b3/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-5-3)。5 道教材题，4 道原创题，8 个目录目标，290 处公式及对应的 MathML，233 个去重公式 SVG，1 幅插图。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-5-3.pdf) 共 10 页，292702 字节，SHA-256 为 `bf1fe0b0c4d86ec7dff4688a1afe3a521f0b5bdbe6f687a2fc5f57e161d65ba2`。

- [§5.4 曲面的存在性定理](https://zj139.github.io/coffee-and-infinity/notes/ad6252c9a02e5d6280a1a9c1/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-5-4)。4 道教材题，4 道原创题，8 个目录目标，250 处公式及对应的 MathML，211 个去重公式 SVG，1 幅插图。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-5-4.pdf) 共 10 页，321842 字节，SHA-256 为 `4ba8c7213fc9281c90501e09c4e097cc4d3d32c77293c0d5193cb30f80552570`。

正文累计验收 **26/42**，绪论与附录单列。下一批为 **G09，§5.5 Gauss 定理**，从印刷第 170 页（PDF 第 173 页）起。先把相容方程除以度量行列式，再比较平面、圆柱和球面的局部保长问题。

## G09　Gauss 定理与内蕴曲率

| 印刷页（PDF 页） | 教材范围 | 讲义与复核 |
| --- | --- | --- |
| 170—172（173—175） | 定理 5.1，式 (5.1)—(5.5) | §5.5.1—3，主曲率乘积、正交与等温公式、同尺度网格。DG-130 |
| 172—173（175—176） | 定理 5.2、5.3，式 (5.6)—(5.8) | §5.5.4，非脐点附近的直母线和局部展开。DG-131 |
| 173—175（176—178） | 二次曲面例，式 (5.9)—(5.17) | §5.5.5，正交相似与避开顶点的开片。DG-132 |
| 175—177（178—180） | 定理 5.4，式 (5.18)—(5.30) | §5.5.6，法曲率保持、正则性和定向。DG-133 |
| 177—178、361（180—181、364） | 习题 1—7，第 1 题六问，第 2 题三种曲面，书末提示 2、4、6 | §5.5.7，局部换元、混合项、双行列式、圆柱伸缩。DG-134—136 |

- 由同一 Markdown 生成网页、TeX 和 14 页 A4 PDF。除教材内容外，含七分钟题、首读与深入路线、原创问题 A—D 全解和变式自测。原节没有编号图，图 5.5.1 为补绘。
- `python3 scripts/build-differential-geometry-intrinsic.py` 生成 SVG 与矢量 PDF，数值核查六条横线的空间弧长。`python3 scripts/review-differential-geometry-intrinsic.py` 通过 73 项标量恒等式复核。
- `python3 scripts/build-differential-geometry-pdf.py ch05-s5` 三遍 XeLaTeX，无缺字或越界警告。核对 9 个书签和 18 个目录链接，逐页检查。PDF 为 362160 字节，SHA-256 为 `1ac8b5a355efa40b35a44406bfac74e469253d9fae1dfbd611a1151fcbb5a884`。
- 本地对照正文 395 处公式与辅助 MathML，检查 9 个二级标题、目录和前后节链接。§5.4 只增加下一节入口。正式域名运行 `node scripts/verify-differential-geometry-live.mjs 5.5` 核对目录、正文、公式图、习题、四档屏宽和 PDF。

### G09 正式发布与验收

[PR #258](https://github.com/ZJ139/coffee-and-infinity/pull/258) 合并至 [3c6f5bb](https://github.com/ZJ139/coffee-and-infinity/commit/3c6f5bbe3ab887b4cdbb7fb042521d96e375ea6d)。[构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51021180716)通过 220 项测试，预编译 47732 个去重公式，生成 1266 个页面，核对 1283 份 HTML 和 261834 个站内链接及资源。

[§5.5 Gauss 定理](https://zj139.github.io/coffee-and-infinity/notes/ffed75badd3df5791eba2381/) 与[课程目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-5-5)已通过[正式站验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51021180716/job/157534979338)。§5.4 与 §5.5 双向链接、9 个目录目标、395 处公式及对应 MathML、345 个去重公式 SVG、1 幅补图、7 道教材题和 4 道原创题均已核对。Chromium 模拟 320、390、820、1440 像素视口，均能由目录定位至正文，整页无横向溢出。未使用实体手机或平板。

[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-5-5.pdf) 共 14 页，362160 字节，与校对稿一致。SHA-256 为 `1ac8b5a355efa40b35a44406bfac74e469253d9fae1dfbd611a1151fcbb5a884`。

第五章五节全部通过，正文累计验收 **27/42**。绪论和附录单列。下一批为 **G10，§6.1 测地曲率和测地挠率、§6.2 测地线**，从印刷第 179 页（PDF 第 182 页）起。沿圆柱螺旋线分解曲率向量，再用展开图检验局部与整体最短性。

## G10　测地曲率、测地挠率与测地线（§6.1—6.2）

同一条圆柱螺旋线贯穿两节。先从空间加速度解释什么叫在曲面上直走，再将圆柱展开，辨别固定绕数时的最短路与任意两点间的最短路。两节均含七分钟题、首读主线、深入推导、教材全解、四道原创题与变式自测。§5.5 仅补下一项入口。

| 印刷页（PDF 页） | 教材内容 | 讲义与校审 |
| --- | --- | --- |
| 179—182（182—185） | 式 (1.1)—(1.10)、图 6.1—6.2、定理 1.1 | §6.1.1—2，标架、固定切平面投影及辅助柱面。DG-137 |
| 182—187（185—190） | 式 (1.11)—(1.26)、定理 1.2—1.4 | §6.1.3—5，保长对应的定向、Liouville 公式、形算子和渐近曲线。DG-138—139 |
| 187—188、362（190—191、365） | 习题 1—10，提示 2、7、8、9 | §6.1.6，椭球截线、经纬定向与法曲率角导数。DG-140—141 |
| 188—192（191—195） | 定义 2.1、定理 2.1—2.2、例 1—3、式 (2.1)—(2.15) | §6.2.1—4，测地线方程、初值、转折与圆柱展开。DG-142—143 |
| 193—196（196—199） | 图 6.3、式 (2.16)—(2.29)、定理 2.3 及推论 | §6.2.5—6，端点项、负号、短弧最短。DG-144—145 |
| 197—198、362（200—201、365） | 习题 1—12，提示 3、7、10 | §6.2.7，第 5、9 题各两问，第 7 题三问，第 12 题含两项追问。DG-146—148 |

- `python3 scripts/build-differential-geometry-geodesics.py` 绘制四幅同源矢量图。前三幅教材图意各有相应的坐标例子，另补圆柱展开与三种绕数。
- `python3 scripts/review-differential-geometry-geodesics.py` 独立核对 99 项标量恒等式。包括测地挠率符号、两个椭球截面、弧长第一变分、圆锥展开与习题 9 的全部解族。
- `python3 scripts/build-differential-geometry-pdf.py ch06-s1 ch06-s2` 由网页正文生成 TeX 和 PDF。逐页复核 25 页 A4 讲义、宋体与粗宋、Computer Modern、图注和书签，无越界或缺字。网页本地渲染核对 795 处公式及 MathML、17 个目录目标和相邻讲义链接。
- 正式域名逐节运行 `node scripts/verify-differential-geometry-live.mjs 6.1` 与 `node scripts/verify-differential-geometry-live.mjs 6.2`，核查 320、390、820、1440 像素下的目录跳转和整页宽度，逐图解码，并对照下载文件的 SHA-256。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §6.1 | 12 | 8 / 16 | 347424 | `cba630c7987ab6e93988e420979fc84d043b011f7beb69ae292929fa049ea04a` |
| §6.2 | 13 | 9 / 18 | 374733 | `3ac2b4e7e1f66bd9d372eda9e82233e640ab4aac7af0731acb6e8ec3ac09e3c9` |

### G10 正式发布与验收

[PR #262](https://github.com/ZJ139/coffee-and-infinity/pull/262) 已合并至 [87ad6e4](https://github.com/ZJ139/coffee-and-infinity/commit/87ad6e4252ffc01143c624cbda17818990c59ebc)。[构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51042092584)通过 221 项测试，预编译 48414 个去重公式，生成 1269 个页面，核对 1286 份 HTML 和 264352 个站内链接及资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51042092584/job/157620574171)确认课程入口、前后节导航、公式与辅助 MathML、插图、习题和 PDF 均通过。Chromium 在 320、390、820、1440 像素模拟视口下均可由目录定位正文，整页无横向溢出。未做实体设备测试。两份下载文件的 SHA-256 均与逐页校对稿一致。

- [§6.1 测地曲率和测地挠率](https://zj139.github.io/coffee-and-infinity/notes/bb4653b7eb280b64c969dec2/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-1)。386 处公式和对应的 MathML、301 个去重公式图像、2 幅插图、10 道教材题、4 道原创进阶题、8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-1.pdf) 共 12 页，347424 字节，SHA-256 为 `cba630c7987ab6e93988e420979fc84d043b011f7beb69ae292929fa049ea04a`。

- [§6.2 测地线](https://zj139.github.io/coffee-and-infinity/notes/494a04121db72231b431d759/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-2)。409 处公式和对应的 MathML、327 个去重公式图像、2 幅插图、12 道教材题、4 道原创进阶题、9 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-2.pdf) 共 13 页，374733 字节，SHA-256 为 `3ac2b4e7e1f66bd9d372eda9e82233e640ab4aac7af0731acb6e8ec3ac09e3c9`。

正文累计验收 **29/42**，绪论和附录单列。下一批为 **G11，§6.3 测地坐标系和法坐标系、§6.4 常曲率曲面**，从印刷第 198 页（PDF 第 201 页）起。先比较从一点出发与从一条曲线垂直出发，再由小测地圆的周长读出曲率。

## G11　测地坐标系、法坐标系与常曲率曲面（§6.3—6.4）

比较同一对经线在赤道和北极出发时的间距变化。由 Gauss 引理得到横向长度的方程，再以小测地圆检验曲率。两节各有七分钟题、首读主线与深入推导、教材习题全解、四道原创进阶题全解和变式自测。§6.2 仅补下一节入口。

| 印刷页（PDF 页） | 教材范围 | 讲义与校审 |
| --- | --- | --- |
| 198—201（201—204） | 定理 3.1—3.3、图 6.4、式 (3.1)—(3.6) | §6.3.1—2，正交轨线、等号条件、螺旋线反例与赤道初值。DG-149—150 |
| 201—208（204—211） | 定理 3.4、3.5，Gauss 引理，图 6.5，式 (3.7)—(3.32) | §6.3.3—5，指数映射、原点处微分、变分端点与光滑延拓。DG-150—151 |
| 208—209（211—212） | 习题 1—3，书末无独立提示 | §6.3.6，联络系数与曲率、基线二阶项、周长和面积两个极限。DG-152 |
| 209—213（212—216） | 定理 4.1、式 (4.1)—(4.18)、中心截线的逆命题 | §6.4.1—5，局部保长、等温因子、两种投影、洛伦兹内积与平行线。DG-153—156 |
| 214—215、362—363（217—218、365—366） | 习题 1—7，提示 3、6、7 | §6.4.6，第 3 题两种符号及几何意义，第 4 题标架和两种方程，第 5 题含直径，第 6、7 题保长映射与逆。DG-155—158 |

- `python3 scripts/build-differential-geometry-coordinates.py` 计算单位球面上的平行坐标与极坐标网、三种曲率的小圆周长、圆盘与半平面的对应。四幅图分别输出同源 SVG 和矢量 PDF。
- `python3 scripts/review-differential-geometry-coordinates.py` 复算 115 项标量恒等式，分别从参数、度量和投影检查符号、初值与尺度。
- `python3 scripts/build-differential-geometry-pdf.py ch06-s3 ch06-s4` 从网页正文生成 TeX 和 A4 讲义。逐页核查 22 页、书签、内部跳转、字体与图注，无缺字和越界。网页本地核对 606 处公式与辅助 MathML、16 个目录目标及相邻节次互链。
- 正式站逐节执行 `node scripts/verify-differential-geometry-live.mjs 6.3` 和 `node scripts/verify-differential-geometry-live.mjs 6.4`，检查目录和导航、公式及插图解码、习题数量、四档视口与 PDF 散列值。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §6.3 | 10 | 8 / 16 | 340735 | `a9f1c634065dd9b959b033a4acf8852e5a1e1fcb4938b44d7e4fc5acc55a44d4` |
| §6.4 | 12 | 8 / 16 | 352128 | `b8d2d7cabc85fb2c5475a7cac8583914c3eda4a21ca732a73a4e8526ac518c34` |

### G11 正式发布与验收

[PR #267](https://github.com/ZJ139/coffee-and-infinity/pull/267) 已合并至 [029dfbd](https://github.com/ZJ139/coffee-and-infinity/commit/029dfbd16c45521bc7f8107b733487a903e861f2)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51070983479)通过。本批与抽象代数 A11 同次发布，验收版本为 [b8106f6](https://github.com/ZJ139/coffee-and-infinity/commit/b8106f66e6eff35c2c5877b2838bd0bac1dd2776)。通过 225 项测试，预编译 49106 个去重公式，生成 1273 个页面，核对 1290 份 HTML 和 266943 个站内链接及资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51070983479/job/157714371120)通过。核查课程入口、§6.2 至 §6.4 之间的双向导航、公式与辅助 MathML、插图、题数和目录。Chromium 在 320、390、820、1440 像素模拟视口下均能从目录定位到正文，整页无横向溢出。未使用实体手机或平板。两份线上 PDF 的 SHA-256 均与逐页校对稿一致。

- [§6.3 测地坐标系和法坐标系](https://zj139.github.io/coffee-and-infinity/notes/56d4798002b0be75dea99d54/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-3)。280 处公式和对应的 MathML、214 个去重公式图像、2 幅插图、3 道教材题、4 道原创进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-3.pdf) 共 10 页，340735 字节，SHA-256 为 `a9f1c634065dd9b959b033a4acf8852e5a1e1fcb4938b44d7e4fc5acc55a44d4`。

- [§6.4 常曲率曲面](https://zj139.github.io/coffee-and-infinity/notes/c66163cb39f4a2ac22521359/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-4)。326 处公式和对应的 MathML、271 个去重公式图像、2 幅插图、7 道教材题、4 道原创进阶题和 8 个目录目标。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-4.pdf) 共 12 页，352128 字节，SHA-256 为 `b8d2d7cabc85fb2c5475a7cac8583914c3eda4a21ca732a73a4e8526ac518c34`。

正文累计验收 **31/42**，绪论和附录单列。下一批为 **G12，§6.5—6.7 平行移动与抽象曲面**，从印刷第 215 页（PDF 第 218 页）起。先在圆柱与球面上沿路移动切向量，再用度量和联络说明为什么返回起点时方向可能改变。

## G12　平行移动与抽象曲面（§6.5—6.7）

在圆柱上辨认一个贴着曲面却在空间中转动的箭头，在球面纬圆上用两种方法求闭路转角。换用两张坐标图追踪同一个速度，再从度量恢复平行移动，最后沿八分体的三条边逐段复算。每节均设七分钟题、首读与深入路线、四道原创进阶题全解和变式自测。§6.4 仅补下一节入口。

| 印刷页（PDF 页） | 教材范围 | 讲义与校审 |
| --- | --- | --- |
| 215—219（218—222） | 定义 5.1—5.3、定理 5.1—5.4、式 (5.1)—(5.19) | §6.5.1—4，投影、内积法则留证、初值与相切条件。DG-159—160 |
| 220—222、364（223—225、367） | 图 6.6、球面例、式 (5.20)—(5.22)、习题 1 两问及 2、3，提示 2 | §6.5.4—6，切锥与标架、弧长、局部和整体的区别。DG-161—162 |
| 222—224（225—227） | 式 (6.1)—(6.4)，切向量、方向导数、自然标架 | §6.6.1—3，三图相容、函数芽、导子与速度。DG-163 |
| 224—226（227—229） | 式 (6.5)—(6.8)，度量与自然基 | §6.6.4—6，度量合同与球面换图。DG-164 |
| 226—229（229—232） | 式 (7.1)—(7.7)，长度与面积 | §6.7.1—2，弧长的光滑逆、单位分解。DG-165 |
| 229—232（232—235） | 式 (7.8)—(7.14)，协变微分 | §6.7.3，度量相容、无挠与换基。DG-166 |
| 232—235（235—238） | 式 (7.15)—(7.19)，平行场、测地曲率与测地线 | §6.7.4—6，平行方程、定向与第一变分。DG-167 |

§6.6 和 §6.7 均无独立教材习题、编号图或书末提示，补题均列为原创。印刷第 364 页仅给 §6.5 第 2 题提示。四幅图中一幅按教材图 6.6 的构造取特殊高度，另三幅为补绘。独立校验见 `scripts/review-differential-geometry-transport.py`。

- 运行 `python3 scripts/build-differential-geometry-transport.py`，输出四组同源 SVG 和矢量 PDF。独立复算通过 50 项符号恒等式与 66 项数值检查。
- 运行 `python3 scripts/build-differential-geometry-pdf.py ch06-s5 ch06-s6 ch06-s7`，由网页正文生成 TeX 和 A4 讲义。逐页核对 29 页，字体、插图、书签和内部跳转通过，无缺字和越界。
- 网页预编译 632 个去重公式，核对 822 处公式及辅助 MathML 和 24 个目录目标。Chromium 本地模拟 320 至 1440 像素共十档视口，检查目录跳转、侧栏收放与公式滚动。
- 正式站逐节运行 `node scripts/verify-differential-geometry-live.mjs`，分别传入 6.5、6.6 和 6.7，检查目录、相邻导航、图像解码、习题数量、四档视口与下载文件散列值。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §6.5 | 10 | 8 / 16 | 326885 | `9597644a51289f91cba9d3ce39f2e75ddc5521c0c773bfdecb9d2f6e0bbd717d` |
| §6.6 | 9 | 8 / 16 | 302188 | `17901f90deb5d3d20bad6610366bc491f4852f52ee6c3210cbede91e70cf74bd` |
| §6.7 | 10 | 8 / 16 | 340535 | `c401852a2dab38723804a88c5f0f55ce11ec392c9bceefcd1c404f8123bb3537` |

### G12 正式发布与验收

[PR #272](https://github.com/ZJ139/coffee-and-infinity/pull/272) 已合并至 [e3c1217](https://github.com/ZJ139/coffee-and-infinity/commit/e3c121727ad6580643a811bd0198f0e91913d2cf)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51103684110)通过 226 项测试，预编译 49623 个去重公式，生成 1276 个页面，核对 1293 份 HTML 和 268687 个站内链接及资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51103684110/job/157822428939)通过。课程入口、§6.4 至 §6.7 的双向导航、公式与辅助 MathML、插图和习题数均已核对。Chromium 模拟 320、390、820、1440 像素视口，目录均可定位到正文，整页无横向溢出。未使用实体手机或平板。三份线上 PDF 的 SHA-256 均与逐页校对稿一致。

- [§6.5 曲面上切向量的平行移动](https://zj139.github.io/coffee-and-infinity/notes/d5543e91472a1fe44c728a8d/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-5)。261 处公式及对应 MathML、222 个去重公式图像、2 幅插图、8 个目录目标。教材 3 题（第 1 题两问），另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-5.pdf) 共 10 页，326885 字节，SHA-256 为 `9597644a51289f91cba9d3ce39f2e75ddc5521c0c773bfdecb9d2f6e0bbd717d`。

- [§6.6 抽象曲面](https://zj139.github.io/coffee-and-infinity/notes/8faeb80963ee4c6b04f80bb3/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-6)。244 处公式及对应 MathML、191 个去重公式图像、1 幅插图、8 个目录目标。教材无独立习题组，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-6.pdf) 共 9 页，302188 字节，SHA-256 为 `17901f90deb5d3d20bad6610366bc491f4852f52ee6c3210cbede91e70cf74bd`。

- [§6.7 抽象曲面上的几何学](https://zj139.github.io/coffee-and-infinity/notes/b4d447ae4fd3404d5f8c0312/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-7)。317 处公式及对应 MathML、263 个去重公式图像、1 幅插图、8 个目录目标。教材无独立习题组，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-7.pdf) 共 10 页，340535 字节，SHA-256 为 `c401852a2dab38723804a88c5f0f55ce11ec392c9bceefcd1c404f8123bb3537`。

正文累计验收 **34/42**，绪论和附录单列。下一批为 **G13，§6.8 抽象曲面的曲率、§6.9 Gauss-Bonnet 公式**，从印刷第 235 页（PDF 第 238 页）起。用球面八分体的转角检验角盈与曲率积分，再把两条经线的夹角改为六十度。

## G13　抽象曲率与 Gauss–Bonnet 公式（§6.8—6.9）

沿单位球面八分体的三条大圆弧走回起点，手中的平行向量转过一个直角。把赤道换成一段纬圆，三处内角完全不变，箭头却少转了一段。§6.8 用球极投影计算这段差值，§6.9 则沿纬圆积分，找出少掉的转角。

| 印刷页（PDF 页） | 教材范围 | 讲义与校审 |
| --- | --- | --- |
| 235—238（238—241） | 式 (8.1)—(8.5) | §6.8.1—2，交换顺序、Lie 括号与坐标变换。DG-168 |
| 239—240（242—243） | 式 (8.6)—(8.10) | §6.8.3—4，降指标、行列式、转角密度与局部平坦性。DG-169—170 |
| 240—243（243—246） | 例 1、例 2 | §6.8.5—6，反演、补点与双曲圆盘。DG-171 |
| 243—245（246—248） | 定理 9.1、式 (9.1)—(9.7) | §6.9.1—2，外角约定、Liouville 公式和旋转指标。DG-172 |
| 245—247（248—250） | 式 (9.8)—(9.13)、图 6.7 | §6.9.2—4，分段求和、区域拼接、角盈。DG-173—174 |
| 247—249（250—252） | 图 6.8、式 (9.14) | §6.9.5，闭曲面、三角剖分与 Euler 示性数。DG-175 |
| 249—251（252—254） | 式 (9.15)—(9.21) | §6.9.6，连续取角与平行移动。DG-176 |

两节均无独立教材习题组。书末印刷第 364 页（PDF 第 367 页）最后一条提示属于 §6.5。两节分别安排七分钟题、首读和深入路线、四道原创进阶题全解及变式自测。教材图 6.7、6.8 按拼接和剖分关系重绘，另补测地圆及球面三角形对照图。

- `python3 scripts/build-differential-geometry-bonnet.py` 生成四组矢量 SVG 与 PDF，检验半径、公共端点外角、正投影视向和周期格的边数。
- `python3 scripts/review-differential-geometry-bonnet.py` 通过 107 项符号和 87 项数值检查。用非线性反向坐标复算曲率张量，独立以空间转动、球面积分与边界外角核对闭路转角。
- `python3 scripts/build-differential-geometry-pdf.py ch06-s8 ch06-s9` 从正文生成 TeX 和 PDF。逐页检查 21 页 A4 讲义，核对 Fandol 宋体、粗宋、Computer Modern、图注、书签和内部链接，无越界和缺字。
- 本地预编译 477 个去重公式，核对 609 处公式与 MathML、16 个目录目标及邻节链接。Chromium 模拟 320 至 1440 像素的十档视口，检查公式滚动、目录定位与侧栏收放。
- 正式站以 `node scripts/verify-differential-geometry-live.mjs` 分别传入 6.8 和 6.9，逐节核查页面、导航、图像解码、题数、四档视口及下载文件散列值。

| 节次 | A4 页数 | 书签 / 内部链接 | PDF 字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §6.8 | 10 | 8 / 16 | 342733 | `a69cc9bbe58b55c0e7317af0f1b912ffa4f8c1f98bce407ed7e1e7f4a6ec80e8` |
| §6.9 | 11 | 8 / 16 | 365898 | `8124407a2d782cb4cac59c27ae90cc1180fac5d85ab8cb3ff95249efa4b727c6` |

### G13 正式发布与验收

[PR #277](https://github.com/ZJ139/coffee-and-infinity/pull/277) 已合并至 [6e531f9](https://github.com/ZJ139/coffee-and-infinity/commit/6e531f9f725e0e6e7b2e62420bc1c1cd1ccca4a1)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51124638594)通过 232 项测试，预编译 51288 个去重公式，生成 1287 个页面，核对 1304 份 HTML 和 274778 个站内链接及资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51124638594/job/157904951395)通过。课程入口、§6.7 至 §6.9 的双向导航、公式、辅助 MathML、四幅插图和八道原创进阶题均已核对。Chromium 模拟 320、390、820、1440 像素视口，目录均可定位到正文，整页无横向溢出。未使用实体手机或平板。两份正式 PDF 的 SHA-256 均与逐页校对稿一致。

- [§6.8 抽象曲面的曲率](https://zj139.github.io/coffee-and-infinity/notes/a9ecc41420908635fb24a726/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-8)。328 处公式及对应 MathML、277 个去重公式图像、1 幅插图、8 个目录目标。教材无独立习题组，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-8.pdf) 共 10 页，342733 字节，SHA-256 为 `a69cc9bbe58b55c0e7317af0f1b912ffa4f8c1f98bce407ed7e1e7f4a6ec80e8`。

- [§6.9 Gauss-Bonnet 公式](https://zj139.github.io/coffee-and-infinity/notes/8d3fc057e978f498b7af5c08/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-6-9)。281 处公式及对应 MathML、224 个去重公式图像、3 幅插图、8 个目录目标。教材无独立习题组，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-6-9.pdf) 共 11 页，365898 字节，SHA-256 为 `8124407a2d782cb4cac59c27ae90cc1180fac5d85ab8cb3ff95249efa4b727c6`。

第六章全部九节通过，正文累计验收 **36/42**。绪论单列，附录仍为 0/3。下一批为 **G14，§7.1 外形式、§7.2 外微分形式和外微分**，从印刷第 252 页（PDF 第 255 页）起。在直角坐标与极坐标下分别计算同一个一形式的外微分，核对有向面积的符号和极点的处理。

## G14　外形式、楔积与外微分（§7.1—7.2）

沿平行四边形走一圈，把每条边起点的位置向量与该边位移的行列式相加，会得到有向面积的两倍。交换邻边，结果变号。沿扇环走一圈，同一条规律又给出外弧和内弧的贡献之差。

| 印刷页（PDF 页） | 教材内容 | 讲义与校审 |
| --- | --- | --- |
| 252—255（255—258） | 式 (1.1)—(1.15) | §7.1.1—2，对偶基、张量积基与交替性。DG-177 |
| 256—258（259—261） | 定义 1.1、例 1—2、定理 1.1，式 (1.16)—(1.22) | §7.1.2—3，反对称化与外积的系数。DG-178 |
| 259—262（262—265） | 定理 1.2、1.3，式 (1.23)—(1.33) | §7.1.4—5，行列式、外代数和 Cartan 引理。DG-179—180 |
| 262—263（265—266） | 习题 7.1 第 1—6 题 | §7.1.6 全解。结合律另给分组证明 |
| 263—269（266—272） | 定义 2.1、例 1—2，式 (2.1)—(2.17) | §7.2.1，换坐标与曲面面积元。DG-181 |
| 269—275（272—278） | 定义 2.2、定理 2.1—2.3、例 3—4，式 (2.18)—(2.29) | §7.2.2—4，外微分、混合偏导和拉回。DG-182 |
| 275—276（278—279） | 积分换元、式 (2.30)、例 5 | §7.2.4—5，扇环边界和 Stokes 公式。DG-183 |
| 277—278（280—281） | 习题 7.2 第 1—7 题 | §7.2.6 全解，核齐第 1、2、5、6、7 题的 2、4、2、2、5 个小问。DG-184 |

两节均无教材编号图。平行四边形与极坐标扇环为本讲补图。书末提示止于印刷第 364 页的 §6.5。两节各附七分钟思考题、四道原创进阶题及全解、变式自测与核对。

- `python3 scripts/build-differential-geometry-forms.py` 用坐标生成两组 SVG 和 PDF，校对边界方向、行列式、着色小格和总面积。
- `python3 scripts/review-differential-geometry-forms.py` 通过 4431 项精确等式检查。其中 4352 项穷举四维外代数基元的交换律与结合律，其余检查反对称化、坐标子式、投影和积分。
- `python3 scripts/build-differential-geometry-pdf.py ch07-s1 ch07-s2` 从两篇正文生成 TeX 与 A4 讲义。核对 Fandol 宋体、粗宋、Computer Modern、图注和书签，无缺字及超出版心的公式。
- 本地预编译 621 个去重公式，核对 773 处数学图像及对应 MathML、16 个目录目标、相邻节次和教材题号。
- 部署后以 `node scripts/verify-differential-geometry-live.mjs` 分别传入 7.1 和 7.2，检查正式目录、正文、十档视口及 PDF 的 SHA-256。

| 节次 | A4 页数 | 书签与内部链接 | 文件字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §7.1 | 11 | 8 / 16 | 300309 | `00195ef44e065fcbc80cc03d1e5007dc77d068640af362b0e0b18185b5aa78e3` |
| §7.2 | 14 | 8 / 16 | 351686 | `70656cfc6fe73d479a58c1835560bb578df60eea75638db7003e71c4ad72bfa1` |

### G14 正式发布与验收

[PR #280](https://github.com/ZJ139/coffee-and-infinity/pull/280) 已合并至 [1b65d2f](https://github.com/ZJ139/coffee-and-infinity/commit/1b65d2f01173b92fc34099d8768144b390bed663)。[全站构建与部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51210953046)通过 232 项测试，预编译 51790 个去重公式，生成 1289 个页面，核查 1306 份 HTML 和 276360 个站内链接及资源。

[正式站逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51210953046/job/158190201573)通过。已核对课程目录、§6.9 与 §7.1、§7.1 与 §7.2 的双向导航、公式与辅助 MathML、插图及题数。Chromium 在 320、360、375、390、430、768、820、1024、1100 和 1440 像素模拟视口中均能从目次定位到正文，整页无横向溢出。未使用实体手机或平板。两份正式 PDF 的 SHA-256 与校对稿一致。

- [§7.1 外形式](https://zj139.github.io/coffee-and-infinity/notes/bef22bafd0e0ff5f8076f1cd/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-7-1)。374 处公式及对应 MathML、303 个去重公式图像、1 幅插图、8 个目录目标。教材 6 题，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-7-1.pdf) 共 11 页，300309 字节，SHA-256 为 `00195ef44e065fcbc80cc03d1e5007dc77d068640af362b0e0b18185b5aa78e3`。

- [§7.2 外微分形式和外微分](https://zj139.github.io/coffee-and-infinity/notes/95763e692334e26911efee15/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-7-2)。399 处公式及对应 MathML、340 个去重公式图像、1 幅插图、8 个目录目标。教材 7 题，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-7-2.pdf) 共 14 页，351686 字节，SHA-256 为 `70656cfc6fe73d479a58c1835560bb578df60eea75638db7003e71c4ad72bfa1`。

正文累计验收 **38/42**。绪论单列，附录仍为 0/3。下一批为 **G15，§7.3 三维欧氏空间中的标架族、§7.4 曲面上的正交标架场**，从印刷第 278 页（PDF 第 281 页）起。让标架旋转一个随位置变化的角，比较联络形式与曲率的变化。

## G15　空间活动标架与曲面结构方程（§7.3—7.4）

把标架转过一个随位置变化的角，怎样分清标架本身的转动和曲面的弯曲？平面上用固定轴和径向轴分解同一位移，再把标架放到球面，沿两条经线和两条纬线围成的小块逐边积分。

| 印刷页（PDF 页） | 教材内容 | 讲义与校审 |
| --- | --- | --- |
| 278—281（281—284） | 式 (3.1)—(3.14)、定理 3.1 | §7.3.1—3，相对分量、正交约束与结构方程。DG-185 |
| 281—283（284—286）及 330（333） | 式 (3.15)—(3.20)、定理 3.2、3.3 和正交情形，附录定理 1.5 | §7.3.3—4，拉回、局部存在、单连通与刚体运动。DG-186 |
| 283—286（286—289） | 式 (3.21)—(3.32)、例 1—4 | §7.3.5，固定点、曲线的两种标架、球坐标。DG-187—188 |
| 286—287（289—290） | 习题 7.3 第 1—4 题 | §7.3.6 全解，核对球坐标、柱坐标、圆柱外部及给定函数的标架 |
| 287—293（290—296） | 式 (4.1)—(4.23)、例 1、定理 4.1 | §7.4.1—3，自然标架与 §5.3 对照、两种配方、联络的唯一性。DG-189 |
| 294—297（297—300） | 式 (4.24)—(4.27) 及变式、例 2—3 | §7.4.3—4，正交坐标和旋转抛物面。DG-190 |
| 297—303（300—306） | 式 (4.28)—(4.41)、定理 4.2、例 4—8 | §7.4.5—6，协变微分、换标架、曲率与对称二次型。DG-191 |
| 303—304（306—307） | 习题 7.4 第 1—5 题 | §7.4.7 全解，第 1、2 题各三问，第 5 题给出原式矛盾和相容修订。DG-192—193 |

两节均无教材编号图。平面两副标架和球面区域与参数矩形均为本讲补图。书末提示止于第 364 页的 §6.5。两节各有七分钟思考题、四道原创进阶题及全解、换条件的闭卷自测与核对。附录仅作交叉核对，单独记录。

- `python3 scripts/build-differential-geometry-frames.py` 按参数式生成两组 SVG 和 PDF，检查正交性、可见性、方向和图中文字。
- `python3 scripts/review-differential-geometry-frames.py` 通过 167 项精确等式检查，包含平面、球面、抛物面、随点转角与习题 7.4 第 5 题的两套数据。
- `python3 scripts/build-differential-geometry-pdf.py ch07-s3 ch07-s4` 从网页正文生成 TeX 与 A4 讲义。已核对 Fandol 宋体、粗宋、Computer Modern、页眉、图注、分页和书签，无缺字及超出版心的公式。
- 本地预编译 684 个去重公式，核对 829 处数学图像与对应 MathML、17 个目录目标、习题编号、前后节次和全部 PDF 内部链接。
- 正式站按节调用 `node scripts/verify-differential-geometry-live.mjs`，分别传入 7.3 和 7.4，检查正式入口、下载、相邻节次和十档浏览器视口。

| 节次 | A4 页数 | 书签与内部链接 | 文件字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §7.3 | 13 | 8 / 16 | 325034 | `358d89137f1bca4d57a3b9a27cf493b7414d4f94d1107937c6d0c06c8d5ca947` |
| §7.4 | 14 | 9 / 18 | 374351 | `bd95c1687e1e291f210b5282cc3a1834641d870510922085d44bc0ee79b7ae31` |

### G15 正式发布与验收

[讲义与配图 #284](https://github.com/ZJ139/coffee-and-infinity/pull/284) 已合并至 [735371d](https://github.com/ZJ139/coffee-and-infinity/commit/735371d91ce917a00d1aa57951807387c0092fb0)。首次构建发现数值分析第二章六个新文件缺少 CM ams 路径登记，未触发部署。[修复 #285](https://github.com/ZJ139/coffee-and-infinity/pull/285) 仅补全测试中的六个路径，保留字体与校验条件。[38fe0a1 的全站构建和部署](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51224814155) 通过 232 项测试，预编译 53473 个去重公式，生成 1301 个页面，核查 1318 份 HTML 和 282559 个站内链接及资源。

[正式站微分几何逐节验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51224814155/job/158232141199) 第 9 项已通过。课程目录、§7.2 与 §7.3、§7.3 与 §7.4 的双向导航、题数、插图及公式与辅助 MathML 均已核对。在 Chromium 的 320、360、375、390、430、768、820、1024、1100、1440 像素模拟视口中，目次定位正确，整页无横向溢出。未使用实体手机或平板。两份正式 PDF 的 SHA-256 与校对稿一致。

本次工作流的构建与部署均成功。微分几何验收之后，独立的数值分析校审页在 320 像素视口测得 324 像素，导致该轮总状态为失败。此处仅登记已通过的微分几何两节。

- [§7.3 三维欧氏空间中的标架族](https://zj139.github.io/coffee-and-infinity/notes/a17e6776a73fb2044b79cb7a/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-7-3)。351 处公式及对应 MathML、306 个去重公式图像、1 幅插图、8 个目录目标。教材 4 题，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-7-3.pdf) 共 13 页，325034 字节，SHA-256 为 `358d89137f1bca4d57a3b9a27cf493b7414d4f94d1107937c6d0c06c8d5ca947`。

- [§7.4 曲面上的正交标架场](https://zj139.github.io/coffee-and-infinity/notes/90006e4019e2456a182b4058/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-7-4)。478 处公式及对应 MathML、392 个去重公式图像、1 幅插图、9 个目录目标。教材 5 题，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-7-4.pdf) 共 14 页，374351 字节，SHA-256 为 `bd95c1687e1e291f210b5282cc3a1834641d870510922085d44bc0ee79b7ae31`。

正文累计验收 **40/42**。绪论单列，附录仍为 0/3。下一批为 **G16，§7.5 曲面上的曲线、§7.6 应用举例**，从印刷第 304 页（PDF 第 307 页）起。以沿曲线的适配标架重算测地曲率，再比较平行曲面的主曲率和正则性，核对 Bäcklund 定理及负常曲率曲面的例子。

## G16　用活动标架重做曲面问题（§7.5—7.6）

活动标架究竟省掉了哪些计算？在§7.5 曲面上的曲线 沿圆柱水平圆选轴，在§7.6 应用举例 沿法线移动整个圆柱。最后用等弧长渐近线网，把 §7.5 习题 1 的曲率公式与 §7.6 例 3 的方程相互核对。

| 印刷页（PDF 页） | 教材内容 | 讲义与校审 |
| --- | --- | --- |
| 304—307（307—310） | 式 (5.1)—(5.22) | §7.5.1—2，沿线标架、主方向与脐点。DG-194—195 |
| 307—310（310—313） | 式 (5.23)、例 1—2 | §7.5.3—4，Liouville 公式、配方法和独立复算。DG-196 |
| 311—312（314—315） | 式 (5.24)—(5.28)、例 3 | §7.5.5，环域与小圆上的转数、Gauss–Bonnet 公式。DG-197 |
| 312（315） | 习题 7.5 第 1—3 题 | §7.5.6，第一题三问、半平面直线与管状曲面。DG-198 |
| 313—314（316—317） | 式 (6.1)—(6.11)、例 1 | §7.6.1—2，平行曲面的主曲率、面积与微分秩。DG-199 |
| 314—316（317—319） | 式 (6.12)—(6.16)、例 2 | §7.6.3，Bäcklund 定理与退化情形。DG-200 |
| 316—317（319—320） | 式 (6.17)—(6.28)、例 3 与留证 | §7.6.4—6，曲率线坐标、正弦–Gordon 方程、逆构造与旋转面。DG-201 |
| 346、348、350（349、351、353） | 附录 C 的参数式与度量程序 | §7.6.2、§7.6.8，圆柱及单位球验算。DG-202 |

两节均无教材编号图。圆柱的展开与平行截面是按参数式绘制的两幅补图。§7.6 无独立教材习题，例 3 的逆命题已补证。书末提示止于印刷第 364 页的 §6.5。两节各有七分钟思考题、四道原创进阶题及解答、改变条件的闭卷自测与核对。

- `python3 scripts/build-differential-geometry-applications.py` 同源生成两组 SVG 和 PDF，检查标注边界、方向与比例。
- `python3 scripts/review-differential-geometry-applications.py` 通过 115 项精确标量等式核对，包含管面两个基本形式、公切线外积、正交网曲率与负常曲率旋转面的显式参数。
- `python3 scripts/build-differential-geometry-pdf.py ch07-s5 ch07-s6` 从同一网页正文生成两份 TeX 和 A4 讲义。逐页核对图注、分页、页眉、书签与链接，检查 Fandol 宋体、粗宋和 Computer Modern 的嵌入与缺字。
- 本地预编译 515 个去重公式，核对输出 HTML 中的 653 处公式与辅助 MathML、16 个目次目标、习题编号和两张配图。正式站分别运行 `node scripts/verify-differential-geometry-live.mjs 7.5` 和 `node scripts/verify-differential-geometry-live.mjs 7.6`。

| 节次 | A4 页数 | 书签与内部链接 | 文件字节数 | SHA-256 |
| --- | ---: | ---: | ---: | --- |
| §7.5 | 13 | 8 / 16 | 338613 | `967edab957277e0ceadfdffa8a717276c9056c04aabf06ca2fe19b23ca383724` |
| §7.6 | 10 | 8 / 16 | 315227 | `9d75eed9abf51390232dad5185f874416eec7cb13492eef183777c00b0703712` |

### G16 正式发布与验收

[讲义与配图 #289](https://github.com/ZJ139/coffee-and-infinity/pull/289) 已合并至 [f20137c](https://github.com/ZJ139/coffee-and-infinity/commit/f20137cd733ec83d78b9c37cb83f4fb87fd0c6a7)。[全站构建、部署与正式验收](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51236424336) 均通过。全站 233 项测试通过，预编译 53843 个去重公式，核查 1320 份 HTML 和 283913 个站内链接及资源。

[正式域名逐节检查](https://github.com/ZJ139/coffee-and-infinity/actions/runs/51236424336/job/158274149571) 的第 8、9 项核对了七章目录、§7.4 至 §7.6 的双向导航、下载入口、插图、题数、目次定位、公式图像与辅助 MathML。Chromium 模拟视口宽度为 320、360、375、390、430、768、820、1024、1100、1440 像素。§7.6 在 360 像素时文档宽 361 像素，符合原有 1 像素容差，其余各档均与视口等宽。未使用实体手机或平板。两份正式 PDF 的 SHA-256 均与逐页校对稿一致。

- [§7.5 曲面上的曲线](https://zj139.github.io/coffee-and-infinity/notes/730c53ecb8a58d45f26546ca/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-7-5)。376 处公式和对应 MathML、297 个去重公式图像、1 幅插图、8 个目次目标。教材 3 题全解，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-7-5.pdf) 共 13 页，338613 字节，SHA-256 为 `967edab957277e0ceadfdffa8a717276c9056c04aabf06ca2fe19b23ca383724`。

- [§7.6 应用举例](https://zj139.github.io/coffee-and-infinity/notes/251c63e22d396f16dd9f73a4/) 与[目录入口](https://zj139.github.io/coffee-and-infinity/math/differential-geometry/#section-7-6)。277 处公式和对应 MathML、238 个去重公式图像、1 幅插图、8 个目次目标。教材无独立习题，例 3 的逆命题已补证，另有 4 道原创进阶题。[正式 PDF](https://zj139.github.io/coffee-and-infinity/files/notes/differential-geometry/differential-geometry-7-6.pdf) 共 10 页，315227 字节，SHA-256 为 `9d75eed9abf51390232dad5185f874416eec7cb13492eef183777c00b0703712`。

七章正文 **42/42** 节已正式验收，G01—G16 全部完成。绪论另计，已验收。附录 A、B、C 另计，独立验收 0/3。复习可从 §7.5 习题 1 和 §7.6 问题 D 开始，用渐近线网重新推出正弦–Gordon 方程。

# Coffee & Infinity（咖啡与无穷）· GitHub 公开书房

网站、字体、数学公式和附件全部托管在 GitHub。读者无需登录；站主通过 GitHub 登录管理。网页由 Pages 发布，大附件存放在 Releases，GitHub Actions 校验通过后自动更新网站。

部署目标：https://zj139.github.io/coffee-and-infinity/

[搜索分页、分享卡片、LaTeX 编译器与链接检查说明](docs/browser-tools.md)

## 复变函数讲义

数学板块的 [复变函数](https://zj139.github.io/coffee-and-infinity/math/complex-functions/) 栏目依史济怀、刘太顺教材建立九章四十八节目录。已完成第一至第八章共 42 节讲义，各章依次收录 63、74、49、91、58、28、25、43 道教材原题（共 431 道），定理、性质附证明，原题疑误另列校注；第九章六节待编。各章讲义 PDF 由 `python scripts/build-complex-functions-pdf.py --chapter N` 从 Markdown 生成（需 Pandoc、XeLaTeX 与 xeCJK）；第四章的既有校审附录在重新生成时保留。中文采用 Fandol 宋体，数学采用 Computer Modern，排版参数沿用既定参考文件。

## 上传资料

文件通过 [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) 分发，每份附件必须 **小于 2 GiB**，最大为 2,147,483,647 字节。书房取消了原有的 50 GB 资料总量限制。实际使用仍受 GitHub 服务规则、请求频率和网站发布空间约束。

1. 打开网站底部“管理资料”，选择栏目、英语分类和文件，填写标题与简介。
2. 点击“检查容量并准备上传”。超出单文件限制、用量数据异常或容量查询失败时，不会生成上传入口。
3. 点击“前往 GitHub 上传”。登录 GitHub 后，确认页面的标签、标题和资料说明；若说明未自动填入，点击书房中的“复制资料说明”后粘贴。
4. 在 GitHub 页面底部附件框选择刚才的同一个文件，等待上传完成，再点击 **Publish release**。保持正式发布状态，不选 Pre-release。
5. 在 **Actions → Publish mathematics website** 等待绿色成功标记，再刷新网站。资料会按说明中的栏目自动收录。

每次选择一份文件。PDF、Markdown、TXT、ZIP、RAR、7Z 都支持；文件保持原始字节，不压缩、不拆分、不解压。Releases 中的 Markdown/TXT 作为可下载的附件，网页正文请用“新建文章”编辑。新上传的大附件不会复制到 Pages 发布包，也不进入 Git 提交历史。

修改 Release 说明、发布或删除 Release 会触发更新。如果只改动附件后没有出现发布任务，请在 Actions 的该工作流中点击 **Run workflow** 手动更新。

网页文章继续保存在下列目录；管理页的“新建文章”会打开对应的 GitHub 编辑器：

| 目录 | 栏目 |
| --- | --- |
| `content/notes/` | 讲义 |
| `content/problems/` | 题库 |
| `content/essays/` | 随笔 |
| `content/books/` | 书架 |
| `content/papers/` | 论文 |
| `content/links/` | 链接，使用下述 Markdown 格式并填写 source_url |
| `content/english/` | 英语 |

现有 `content/` 附件继续使用原地址。[GitHub 普通仓库文件](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)单个上限为 100 MiB，直接从网页上传到仓库时上限为 25 MiB。大附件请用上方 Releases 流程。搜索覆盖标题、简介、主题、标签、网址和网页正文，不搜索附件内文。

### 容量计算与发布校验

管理页的已用量包括当前 `content/` 资料（同一附件只计一次）与本仓库全部 Releases 附件，也计入旧版本、未分类附件及草稿附件。统计不包括 Git 历史、站点程序、字体和 Actions 产物。表尺以十进制 GB 显示，从 1 GB 起按需翻倍，只用于展示用量，不代表账户配额、可用余额或预留空间。

上传前重新查询公开 Releases，仓库资料与草稿用量取自最近一次成功发布的认证快照。匿名读者无法查看草稿，草稿状态变更后统计可能暂时有偏差。GitHub Actions 使用只读 `GITHUB_TOKEN` 遍历所有 Release 与附件分页，核对文件大小和已用字节数。查询失败、编号重复、数据异常或单件超限时停止更新，保留上一版网站。

管理页只检查元数据并生成 GitHub 上传入口。GitHub 原生界面独立执行平台规则。网页说明的修改或删除不会自动清除已上传的附件。

### 网站发布空间

[管理资料](https://zj139.github.io/coffee-and-infinity/manage/) 显示两个独立分区，合计 **2 GB**。这里按十进制计量。主站和课程分区各有 1 GB 上限，余量不能互借。Releases 附件单独存储，构建仅读取元数据，生成的介绍页和搜索索引仍计入主站。

- 主站遵守 [GitHub Pages 单站上限](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)。原始公式图、丘赛三份完整讲义及现有附件继续在主站。构建完成与写入发布清单后都会检查大小，超过 900 MB 提醒，超过 1 GB 停止部署。
- 知识阅读器使用同仓库独立的 [course-readers 分支](https://github.com/ZJ139/coffee-and-infinity/tree/course-readers)，本项目为当前版本设置 1 GB 预算。每份 HTML 内置正文、公式和字体。单文件控制在 90 MB 以内，历史版本仅占用 Git 仓库空间。构建与分发隔离，只有写入此分支的作业有内容写权限。文件不变时复用现有提交，旧版主站继续引用原来的固定版本。
- 发布时逐文件比对分区与本次构建。主站保留同站合订版和所有课程原入口。可从合订本逐字节还原的单科文件不再重复占用主站空间。主站超过 970 MB 时再分流其他副本，最后才分流合订版。原网址不变，在线阅读与“下载网页版”优先使用能逐字节还原的同站合订版，否则从固定版本读取，校验 SHA-256 后再打开或下载。分流时需要浏览器启用 JavaScript，请使用目录里的下载按钮保存完整 HTML。离线打开已下载的文件不需要网络。
- 新增课程时在 `scripts/build-knowledge-readers.mjs` 中生成 `dist/knowledge/<slug>.html`，同步登记课程目录 `math/<slug>/`、阅读器链接和验收数据。分支自动收录生成的独立 HTML。每次发布会在 Chromium 内强制测试空间紧张时的读取和下载。两分区精确用量与版本见 `publication-capacity.json`。若主站自身超限，优先将新增大附件放在 Releases 中。

### Release 资料说明格式

管理页会自动生成以下字段，`library: true` 用于识别资料。普通软件 Release 不生成文章，但其中的附件仍计入容量。

```yaml
---
library: true
section: books
category: ""
title: "资料标题"
description: "简介"
subject: ""
tags: []
---
可在这里写网页正文和数学公式。
```

一份 Release 可以包含多份附件，每份都须小于 2 GiB，并生成各自的资料入口。入口地址按附件 ID 生成，改标题不会改变地址；删除并重新上传附件会产生新地址。

**公开仓库里的全部文件和提交历史都可访问。草稿、私人文件、密码及密钥不要上传；即使从网页隐藏，也不能让仓库文件变成私有。** 已误传敏感资料时，仅删除最新版本不能清除历史。

## 写文章与公式

“管理资料 → 开始写作”提供数学文档、习题分享、学习感悟、题目收录、书籍收录五种模板，可查看复制或在 GitHub 编辑器中填写。模板不会自动发布；先修改文件名、补齐标题与正文再提交。内容归属、既有视觉规范及手机／电脑验收步骤见 [网站起步与验收说明](docs/website-foundation.md)。

管理页的“新建文章”会打开 GitHub 编辑器。输入以 `.md` 结尾的文件名，填写文字后提交。格式如下（这段仅为格式说明，不会生成示例文章）：

```markdown
---
title: "文章标题"
description: "简介"
subject: "数学分析"
tags: [极限, 证明]
updated_at: "2026-10-12"
---

在这里写正文。行内公式写作 $a^2+b^2=c^2$。

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$
```

可选字段：`source_url` 为完整的 HTTP/HTTPS 来源网址；`attachment` 为相对于 `content/` 的原始附件路径，例如 `notes/讲义.pdf`。附件必须已经存在，或与 Markdown 在同一次提交中上传。被引用的附件不会重复生成一篇文章。`created_at` / `updated_at` 未填写时使用文件最近 Git 提交日期。日期建议加双引号。

在 `content/links/` 新建 Markdown 时必须填写 `source_url`。站点不执行 Markdown 内的 HTML 和脚本。为保持原网站行为，Markdown 图片显示替代文字。

正文标题会生成可用于页内导航的锚点。例如 `## 细节题` 可用 `[细节题](#细节题)` 跳转。锚点保留中文、字母、数字、下划线与连字符，英文转小写，删除其他标点，空白改为连字符；同页重复标题按顺序加 `-1`、`-2` 等后缀以避免冲突；页面保留 `main` 供“跳到正文”链接使用，同名标题会从 `main-1` 开始。使用标准 Markdown 链接即可，无需写 HTML。`npm run verify` 会同时检查本地 HTML 链接的锚点是否存在。

在 GitHub 中打开 `.md` 文件并点击铅笔可修改。移动或重命名文件会改变网页地址。删除资料并成功发布后，网站入口和网站地图会移除它；GitHub 提交历史仍保留，可在 GitHub 恢复。

题库专题可以使用独占一行的二级标题，例如 `## 2020S17`。题库与搜索结果会自动显示这些题号的页内直达链接（识别 `20` 开头的四位年份、`A` 或 `S`、两位序号）；代码块中的示例标题会被忽略。将简写题号（如 `20S17`）写入正文即可沿用全文搜索，不会拆分成重复条目。

### 教材习题与竞赛真题

2026-10-25 收录 7 份原始 PDF（共 477 页）：科大数分 v1、绿皮高代 v0、楼分析 v1 上册与 v2 下册、丘维声高代 v2、解析几何问题、数学类 CMC 真题汇总。题库新增六个习题集入口，楼分析两册在同一习题集下分别展示。资料页注明收录范围，提供在线阅读与下载；原始字节与文件名保持不变。逐文件页数、大小与 SHA-256 见 `docs/reviews/problem-pdfs-2026-10-25.json`。

### CMC 逐套试卷目录

“数学类 CMC 真题”习题集按第 1—17 届展示初赛、决赛入口，资料页支持按届次和比赛阶段组合筛选，并保留无需 JavaScript 的完整 Markdown 目录。初赛 30 套（含第 13、14 届补赛）、决赛 30 套，各套标明 PDF 实际页码及纸面页码范围；原附件及下载地址不变。PDF 前四页是封面和目录，链接使用实际页序 `#page=N`。阅读器不支持自动跳页时可依据页面显示的页码查找。

完整映射与逐套正文散列见 `docs/reviews/cmc-paper-directory.json`；`python3 scripts/review-cmc-directory.py` 核对原文件散列、175 页、60 个题名、目录和正文起止页、重复整套及所有 Markdown 跳转。该校验已纳入测试；它只判断当前汇编内部的收录与编排一致性，不推定外部竞赛的缺卷。只增强 `problems/cmc-mathematics-papers.md`，其他题库文章沿用原渲染。

### 高等代数 PDF 年份目录

题库首页按习题集展示卡片。“复旦大学高等代数每周一题习题解答”进入 2014—2023 年目录，再选择合辑阅读或下载。栏目地址为 `/problems/collections/fudan-weekly/`；旧 `/problems/years/YYYY/` 地址继续可用。当前共 36 份 A/S 历次解答、249 道题。七份跨年合辑在两年目录中都链接到同一附件。

另设“期末考试大题解答”入口，按入学年级归档。目前收录 14级高代 I、II 期末 07、08 四题，共 4 页。条目使用 `category: final-exams/2014`，不写入 A/S 的 `problem_ids`；题库卡片进入 `/problems/collections/final-exams/`，再按入学年级阅读。单份解答直接打开正文，多份资料才显示年级列表；旧年级网址自动转到正文。

2026-10-24 增补 `23S04-S10.pdf`（8 页）、`23S11-S15.pdf`（6 页）与 `14级期末大题解答.pdf`（4 页），全部保留原始字节与 LaTeX 排版。

PDF 条目用 `problem_ids: [2020S14, 2020S15, 2021A01]` 声明实际包含的完整题号。年份从题号提取，不使用上传时间；重复或非法题号会阻止构建。年份页为 `/problems/years/2020/` 这样的静态页面，无需 JavaScript 即可访问，逐题网页文章仍保留原地址。

2026-10-22 首批 33 份 PDF 按既定傅里叶反演样本统一导出：A4、23 mm 页边距、11pt 正文、1.12 倍基线间距、3pt 段间距；正文 Fandol 宋体，标题加粗宋体，数学 Computer Modern / AMS。题目按连续章节排版，避免为每题强制另起一页造成大片留白。源码位于 `print/fudan/`，逐份校验记录见 `docs/reviews/fudan-pdf-archive.json`。其中两份使用保留的语义 LaTeX 源码，其余从原 PDF 恢复可搜索的文字与公式字形位置，再以标准 XeLaTeX 重新排版；未嵌入旧 PDF 页面或栅格截图。

2026-10-23 增量收录 `22A12-A15_23S01-S03.pdf`（7 页），含 2022A12—A15、2023S01—S03，在 2022、2023 年目录共用同一附件。对照原件复核七题证明后，仅将正文行距校正为参考样本的 1.12 倍；保留原有分题分页及全部解答。可维护 LaTeX 源码见 `print/fudan/22A12-A15_23S01-S03.tex`，核查记录见 `docs/reviews/fudan-2022a12-2023s03.md`。原有 33 份附件及链接保持不变。

总专题可在 `category: reading-types` 下添加 `reading_topics` 数组，填写实际涵盖的子分类（例如 `[reading-types/detail, reading-types/inference]`）。正文必须有对应中文二级标题（如 `## 细节题`、`## 推理题`）。文章会在这些子分类中显示，并提供直达章节的链接；未声明的分类不会因标签文字相同而自动收录。构建验证会检查章节链接目标。

## 页面目录与导航

首页以固定顺序展示三个入口：**数学、题库与作答、英语**。桌面并列、手机依次排列；顶部主导航始终提供三个方向。移除了装饰图、宣传语和重复侧栏，最近更新按真实更新时间降序展示六份资料，同时间按文章 ID 升序。

`/math/` 是数学总览，按讲义、题库、论文、文章排列。原有 `notes/`、`problems/`、`papers/`、`essays/` 阅读地址不变；书架与参考链接保留在页脚和数学总览。每周一题栏目内的“按题号查找网页解答”链接到专题章节。题库及习题集内搜索保留全文和题号查找，输入关键词后显示匹配资料；清空后返回目录。旧题库的年份、期末与题号锚点保留为对应入口。

习题集定义位于 `src/ProblemCollections.tsx`，按 `category` 显式归属；每周一题使用 `fudan-weekly`，期末沿用 `final-exams/YYYY`。新增习题集时添加实际栏目定义及对应资料；空栏目不显示，未归属资料保留在“其他题目与解答”。目录统计按资料去重，跨年合辑在相关年份重复展示但总数只计一份，网页解答与 PDF 不相加为题数。只有一份普通资料的习题集（目前为科大数分、解析几何）直接打开正文；包含年份、章节、届次选择的目录以及多文件习题集继续保留。旧目录网址兼容跳转，跳转页不加入网站地图；首页和数学总览使用同一套直达规则。

中文统一使用与数学 PDF 同源的 Fandol 宋体：正文使用 Regular（400），大标题使用 Bold（700），普通导航使用常规体；英文使用与参考 PDF 相同的 Latin Modern Roman。阅读页正文约 19–21 px、1.55 倍行高，行宽上限为 42.6 个正文汉字（桌面约 895 px）；段间距约 0.274 em，连续正文段首缩进两字，标题居中。

## 英语目录

英语页面与首页提供九个资料分类，并新增独立的“考研作文练习”入口：

| 入口 | `content/english/` 下的目录 / `category` |
| --- | --- |
| 往年考研真题 | `exams` |
| 真题阅读解答 | `reading-answers` |
| 作文 | `writing` |
| 文章与直译 | `translation` |
| 长难句 | `sentences` |
| 不同句式 | `sentence-patterns` |
| 核心单词 | `core-vocabulary` |
| 熟词僻义 | `vocabulary` |
| 阅读技巧 | `reading-types` |
| 考研作文练习 | 独立练习页 `/english/writing-practice/` |

“作文”进入独立目录 `/english/writing/`：顶部提供“2008—2026 英语一作文总结与20类加分句型”，随后展示“2008—2014 年英语一写作精讲”及七个年份入口；其他范文按题目年份从早到晚排列，同年小作文、大作文并列，分类方法与背诵训练另列。年份取自唯一 `YYYY年` 标签，未标明或有歧义的资料保留在“分类与训练”，不按上传日期猜测。置顶专题在 `src/WritingDirectory.tsx` 中明确指定，不会因旧索引的修改时间而改变；其年度内容不在历年列表中重复展示。原 `?category=writing` 入口、全文搜索和文章链接继续可用。2024—2026 年新增六篇完整范文，每年一页、大小作文分节，列入历年作文并与总结及句型页面双向链接；各页提供原卷第8页、审题、词数、逐段逻辑、可背句式、搭配和失分点。图表数值及原卷散列见 `docs/reviews/writing-2024-2026.json`。

点击“往年考研真题”后显示年份网格，按试卷年份从新到旧排列。点击年份直接打开该年的 PDF 阅读，或使用“下载附件”保存原文件；仍可使用上方搜索框查找。年份取自试卷标题、附件文件名或标签，不使用上传日期；没有明确年份的资料仍保留入口。“长难句”提供年份目录；其他分类及“全部英语”继续显示资料列表。

“文章与直译”现提供 1998—2026 年阅读资料目录。点击年份进入该年的原文、逐段直译、单词三类 PDF，可在线阅读、下载，或进入文章目录按 Text 1—4 的页码跳转。共 87 份原始 PDF、464 页，文件逐字节保留；核查记录与 SHA-256 见 `docs/reviews/reading-1998-2007.json`、`docs/reviews/reading-2008-2014.json` 与 `docs/reviews/reading-2015-2026.json`。年份总目录 `/english/translation/` 和 `/english/translation/years/1998/` 等年份页均为静态页面，可直接分享；分类搜索仍覆盖所有年份。年份取自唯一 `YYYY年` 标签，类型取自“阅读原文”“阅读直译”“阅读单词”之一，未标明或有歧义的资料保留在“其他文章与直译资料”中。

真题阅读解答的入口为 `/english/reading-answers/`，按年份从新到旧排列；点击年份后显示 Text 1～Text 4，点击已收录的 Text 直接进入解答。原有 `?category=reading-answers` 入口同步显示年份目录，搜索时显示匹配的文章。文章使用 `tags: ["2020年", "Text 1"]` 标注所属年份与篇目；缺少或存在多个年份／篇目标记的资料保留在“其他阅读解答”，未收录篇目不生成空链接。

原有 `reading-logic`（阅读逻辑）入口继续保留。七种阅读题型位于 `reading-types/` 下：`detail`、`main-idea`、`inference`、`meaning`、`attitude`、`example`、`structure`，对应细节题、主旨题、推理题、词义句意题、作者态度题、例证题、篇章结构题。放在 `content/english/` 根目录的文件为待分类；Markdown 也可用 `category` 字段指定分类。新增分类尚无内容时显示真实空状态，上传页使用同一套分类。

`content/english/sentences/sentence-v1-index.md` 是 Sentence-v1 总目录；L01—L37、F01—F37为经典长难句与词熟句难的74个独立条目，沿用 `sentences` 分类。首页“长难句”先显示年份，点击后选择 Text 1—4，再进入该篇的句子与解析；未收录的 Text 明确显示“暂未收录”。年份和 Text 从条目的唯一 `YYYY年`、`Text N` 标签提取，不使用更新时间、正文或相关导航中的年份。总目录与未标注来源的资料保留在年份网格下方。输入搜索词后可搜索全部长难句，不受当前年份限制。年份与 Text 使用静态页面，可直接访问、分享和使用浏览器前进后退；长难句与阅读直译年份页将全部年份收在“切换年份”中，展开即可选择，关闭时优先展示当前内容；句子文章顶部提供返回对应 Text 的入口。目录按分类、年份、Text和句号导航，每条支持语法/障碍标签检索及同篇两类互跳。74条均按“原句、句子拆解、句子直译、重要单词、原创拓展”排列，Text目录与搜索结果直接展示原句。原句逐条与既有来源散列校验一致，并链接到仓库已有试卷的对应PDF页；原创训练明确标为非真题原句。总目录另有8组原创对照练习。2026-10-25整理记录见 `docs/reviews/sentence-v1-reorganization.md`。

Sentence-v1 的每条原句下提供“查看同篇阅读直译”，打开该年份、Text 已核实的 PDF 起始页，并显示直译资料段号。手机阅读器若不支持页码跳转，可按显示的页码手动查阅，或使用“文章目录与页码”入口。原文与直译资料的分段方式不同时分别标注。74 条映射与29年份索引的复核记录见 `docs/reviews/sentence-v1-reading-links.md`；`python3 scripts/review-sentence-reading.py` 可重新核对现有 PDF 与映射。

“不同句式”与作文、真题并列，按阅读优先排列三个分类：`sentence-patterns/complex`（长难句句式，7课）、`sentence-patterns/common`（常见句式，5课）、`sentence-patterns/writing`（写作高级句式，1篇含10个模板）。总导读 `content/english/sentence-patterns/reading-first-guide.md` 保留四步拆句法、12类结构速查表和学习顺序，阅读短课沿用R01—R12编号并支持上一课、下一课、参考答案导航；写作专题用W01—W10作章节锚点。课程与Sentence-v1相互链接，全文和标签沿用现有检索；原PDF不公开。语法复核记录见 `docs/reviews/sentence-patterns-web.md`。Markdown速查表使用标准GFM表格，窄屏可在表格内横向滚动，键盘也可聚焦滚动区域。“管理资料 → 整理不同句式”及原有附件上传入口保持可用，栏目选中状态与键盘焦点沿用蓝色。

## 考研作文练习

英语栏目与首页新增“考研作文练习”（`/english/writing-practice/`），2007—2026 共20个年份入口。每年从既有原卷第8页提供小作文、大作文原题与题图，并分别提供原稿、修改稿两个横线作答区，桌面并排、手机上下对照。2007—2009为分卷前英语试卷。题面转录与原卷散列记录于 `src/writing-practice.json`，原始PDF保持不变。

文字与手写图片使用当前浏览器的 IndexedDB 自动保存，亦可手动保存；按年份、题型、稿件版本独立存储。无需登录，练习不会上传到公开仓库。清理站点数据或更换浏览器不会自动同步；请使用“导出本年备份”保留文字和图片，再在同一年页面导入。每个区可保存4张、每张不超过5 MB的 JPG/PNG/WebP/GIF 图片，支持原图预览与移除。复制原稿及导入覆盖已有内容前需要确认；导入先校验完整备份，再原子写入。存储失败会明确显示未保存，跨标签页冲突不会静默覆盖。

## 自动发布与本机检查

GitHub 仓库 **Settings → Pages → Source** 选择 **GitHub Actions**。推送到 main，或发布、编辑、删除 Release，会运行检查、内容与容量测试、构建、链接验证，全部成功后才发布；失败会保留上一个成功版本。在 Actions 查看错误，修正资料并再次提交即可。

本机使用 Node.js 22.13 或更新版本，并安装 XeLaTeX、standalone/AMS 宏包和 Poppler（pdftocairo、pdffonts）；构建需要访问 GitHub API，本机未配置 `GITHUB_TOKEN` 时只能统计公开 Releases（页面会显示核对范围）。Actions 已配置只读令牌用于完整发布校验：

```sh
npm ci
npm run check
npm test
npm run build
npm run verify
npm run preview
```

预览：http://127.0.0.1:4178/coffee-and-infinity/ 。发布只上传 `dist/`，不依赖本机电脑持续运行。

`site.config.json` 集中配置仓库和网址。首页、栏目、文章均预先生成完整 HTML；搜索在浏览器内进行。`robots.txt` 和 `sitemap.xml` 随构建生成，搜索与管理页为 noindex。搜索引擎收录由搜索引擎决定，GitHub Pages 无法保证所有网络均可访问。

## 字体与内容

保留纯白阅读背景。屏幕与打印中文统一使用 Fandol Song 的真实常规体与粗体，英文采用参考文件 `22S16-S18_22A01-A04.pdf` 中的 Latin Modern Roman：正文用 Roman 10，标题用 Roman 12 Bold，均随站提供真实的常规、粗体及斜体字形。这是常见试卷与论文风格的排版选择，不宣称为考试机构指定字体。静态页面的可见公式由 XeLaTeX 排版并转换为矢量 SVG，KaTeX 提供辅助阅读的 MathML。选择「阅读设置 → 数学公式 → KaTeX · CM ams」后，浏览器用站内 KaTeX 和配套字体重新排版行内及独立公式，含公式文章的正文和公式中的中文跟随系统字体。公式粗细选「标准」时，CM ams 原稿 SVG 使用 TeX 原始轮廓，KaTeX 按字号分别校正常规字母、数字与圆括号的笔画。等号、分数线、根号与显式粗体保留原有笔画。选择会保存在当前浏览器中。打印、禁用脚本或公式加载失败时保留原稿 SVG。屏幕正文为 19–21 px、1.55 倍行高，使用 400 常规体与 0.22 px 轻微描边；标题和强调文字使用真实粗体，不叠加描边。数学文章中的行内与独立公式采用 CM bea 字形，以 2026-11-23 的 Beamer 参考图为粗细标准，允许略细；屏幕仅在导出 SVG 字形内部添加 0.04 PDF pt 的清晰居中轮廓，不使用模糊阴影，保留字号、TeX 间距、基线和 3pt 防裁切出血。导出资源地址带外观指纹，粗细调整后引用新的公式图片。打印仍使用原始字形。网页打印采用 A4、23 mm 页边距和 LaTeX 11 pt 正文的实际尺寸、约 1.39 倍行高、3 pt 段间距，配有页眉、页码；题库按题号分页。

旧 Noto Serif SC 与 Liberation Serif 资源保留在仓库中，网页不再加载。Latin Modern 的 WOFF2 仅转换封装，保留原字形与字宽，来源与 GUST 字体许可证见 `public/fonts/latin-modern/`。

网页、公式中的中文与数学 PDF 使用同源 Fandol。Fandol 字体随站部署，原始 OTF 位于 `assets/fonts/fandol/`，网页使用同一字体的 WOFF2 编码；许可证为带字体嵌入例外的 GPL-3.0，见 `public/fonts/fandol/COPYING`。公式以内容和排版器版本缓存到忽略的 `.latex-cache/`，发布只复制本次实际用到的公式。编译禁止 shell、文件读取命令和宏定义；公式编译错误会阻止发布。

Debian / Ubuntu 可用 `sudo apt-get install texlive-xetex texlive-latex-extra texlive-fonts-recommended lmodern poppler-utils poppler-data` 安装构建工具。GitHub Actions 已执行相同安装，并缓存公式以加快后续发布。数学类打印版沿用《利用初等微分方程与围道积分的傅里叶变换反演(1).pdf》的版式：A4 纸、23 mm 页边距、11pt 正文、1.12 倍基线间距、3pt 段间距，中文为 Fandol 宋体、标题为加粗宋体、数学为 Computer Modern。编译 `print/` 下的 XeLaTeX 源码另需安装 `texlive-lang-chinese`（提供 xeCJK）；具体编译命令见对应源码开头。附件与外部资料的使用条件以原作者和来源说明为准。

此目录不包含原 Sites 的数据库、R2 数据、草稿或本机私有资料。2026-10-12 迁移时，原站公开网站地图没有文章条目，因此初始目录保留真实空状态。


### 真题阅读解答的作答规范

先呈现原文、粉色定位与逐段直译，再逐题列出题干（直译放在括号内）。每道题按 A、B、C、D 顺序排布，每个选项后立即附直译、正误判断、理由与干扰项规律；四项分析保持在各自的列表项内。共同的原文证据、上下文分析、推理与生词策略在本题末尾总结，最后给出全篇总结。章节标题和题号格式见 AGENTS.md；原文与题目保持双向定位，页内跳转不新增浏览历史。

### 楼红卫 B 组题解章节目录

楼红卫习题集入口 `/problems/collections/lou-analysis/` 优先展示 B 组解答，按原书“章 → 节 → 原题号”组织。已收录章节各有静态目录 `/problems/collections/lou-analysis/chapters/N/`；每题显示连续编号 Bxx、题目主题及原书题号，直接定位原有完整证明。跨七题批次的同一节合并展示，目录从题解正文的原题号生成，不按发布日期猜测章节。

上册原题资料页同步提供章节入口；批次题解页的题号导航按节分组，可返回所属章节或本节全部题解。原有题解网址、题号锚点和证明保持可用。原发布批次收在可展开的次级目录，原题 PDF 单独列在资料区；搜索继续覆盖全部批次正文。

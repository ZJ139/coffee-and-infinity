# 搜索、分享、链接检查与浏览器编译

## 入口与数据

在数学总览底部的「书架」「参考链接」旁打开「LaTeX 编译器」。手机与平板还可以从学习目录的「常用栏目」进入。项目路径是 `/coffee-and-infinity/latex/`。

搜索保留 `/search/`、`?q=` 和 `?category=`。无查询时每页最多 24 条，后续页使用 `/search/page/2/` 等静态路径。查询时由 Worker 首次读取 `search/<版本>/index.bin`，在本机无损解压并匹配全文、阅读专题、计算机科学课程和高等代数题号。查询结果使用 `?q=Python&page=2` 等可复制的网址。首次全文搜索仍需要下载和解析全部索引，翻页会复用已加载的索引与匹配结果。禁用 JavaScript 时仍可逐页浏览。

`src/sharing.mjs` 在构建期写入每页的 Open Graph 与 Twitter Card 数据。普通文章优先采用已有简介，再取正文中的段落或资料名称。目录页按标题和栏目生成，独立阅读器和在线整卷在嵌入字体前写入元数据。图片共用 `public/icons/share.png`，1200 × 630，地址由 `site.config.json` 的站点网址生成。分享抓取器不需要执行脚本。正式网址上的效果需在发布后重新抓取，部分平台会缓存旧卡片。

## 在本机生成 PDF

1. 保留示例试编译，或把完整的单文件文稿粘贴进编辑器。按「编译」或 Ctrl / ⌘ + Enter。
2. 预览可以翻页。选择「保存源码」或「下载 PDF」保存到设备。页面不上传文稿，也不在本地持久保存草稿。
3. 遇到错误时展开编译日志查看行号。缺失的宏包不会从外部下载。「停止」会销毁当前 Worker，下次从干净的文件系统开始。引擎加载限时 90 秒，实际编译限时 30 秒。

| 仓库位置 | 用途 | 原始文件大小 |
| --- | --- | ---: |
| `src/LatexLab.tsx` 和 `public/latex/editor.{js,css}` | 页面、编辑和预览控制 | 编辑脚本与样式约 8 KB |
| `public/latex/runtime/` | SwiftLaTeX 的 pdfTeX、启动代码和压缩宏包，不含许可文件 | 8,425,205 字节 |
| `public/latex/pdfjs/` | Mozilla PDF.js 5.6.205 的两个预览模块，不含许可文件 | 1,789,872 字节 |

英文文稿首次点击编译加载 8.43 MB，成功后预览再加载 1.79 MB。含中文或 ctex、xeCJK、fontspec、unicode-math 的文稿改用 XeLaTeX，首次另加载 `public/latex/runtime-xe/` 约 30 MB（XeTeX 与 xdvipdfmx 引擎、宏包和 Fandol 中文字体），英文文稿不加载这一目录。其中引擎 `.wasm` 与宏包 `texlive-xe.bin` 以 base64 文本分块存放（清单见该目录 `chunks.json`），worker 加载时解码拼回原字节。其他页面不加载这些运行文件。运行时内存还要容纳 WASM、文件系统和预览画布，手机建议中文文稿先从短文档开始。

现代手机浏览器须支持 WebAssembly、Web Worker 和 DecompressionStream 的 gzip 解压。建议使用新版 Safari 或 Chrome，先尝试短文档。低内存设备可能被系统回收标签页，编译前可先保存源码。预览只绘制当前页，预览模块不兼容时仍可下载 PDF。

英文引擎是 pdfLaTeX，中文引擎是 XeLaTeX 加 xdvipdfmx。支持英文、中文、数学公式、article、report、book、amsmath、amssymb、amsthm、geometry、mathtools、bm、xcolor、ctex、xeCJK、fontspec、unicode-math 等。中文字体为开源 Fandol 宋体（常规与粗体）和黑体（常规），楷体、仿宋和黑体粗体请求会映射到这三份字体；数学字体为 Latin Modern Math 正常字重，英文文稿为 Computer Modern 正常字重，不使用粗体数学字体。不包含完整 TeX Live、外部图片或自定义文件上传。Shell Escape 已禁用。源代码、许可及版本见 `public/latex/runtime/NOTICE.txt` 和 `public/latex/pdfjs/LICENSE`。PDF.js 取自 pdfjs-dist 5.6.205 的 legacy/build 目录，保留原始文件。

日常构建直接复制静态文件。仅在更新宏包时使用 `node scripts/latex/pack.mjs public/latex/runtime /usr/share/texlive/texmf-dist` 和 `node scripts/latex/pack-xe.mjs public/latex/runtime-xe /usr/share/texlive/texmf-dist`，复核许可、数据摘要和体积，再运行 `node scripts/latex/verify-engine.mjs public/latex/runtime` 与 `node scripts/latex/verify-xe.mjs public/latex/runtime-xe`。请用网站或本地 HTTP 预览，直接双击 HTML 文件会遇到浏览器的 Worker 跨源限制。

## 验收与报告

- 「Verify website without deployment」在 review 分支上只读构建，使用临时本地 Git 树核对课程阅读器。没有推送课程分区、上传 Pages 包或部署的步骤。验收产物包括搜索页、编译器截图、容量和链接报告。
- 「Audit published links」在正式发布工作流成功后、每周日北京时间 03:17 及手动触发时检查正式站。扫描站点地图与链接到的 HTML、锚点、样式、静态资源、分享图片、下载与外部链接。对公式图片使用发布前的全量本地检查，避免每周反复请求大量相同文件。
- 进入 Actions 的该次运行查看摘要，下载 `link-audit-…` 产物中的 `report.md` 和 `report.json`，保留 30 天。报告列出来源、链接和原因。失效站内链接、外链 404 或 410 会让检查失败，外站限流、超时等列为待复核。这项检查不会自行更改链接或触发部署。
- 在完整构建后运行 `python3 scripts/link-audit.py --dist dist` 可离线检查全部 HTML 和 CSS。运行 `python3 scripts/link-audit.test.py` 可独立验证检查器。正式站检查用 `python3 scripts/link-audit.py --live`。

## 容量与文件保真

- 主站仍按 GitHub Pages 的 1 GB 上限校验。构建日志记录公式图和全文索引在无损编码前后的字节数，正式部署后的实际用量可在管理页查看。
- 只对坐标能精确还原的公式字形使用整数路径，保留分数线、原始色值、定位点、等效描边和打印模式。原有 LaTeX 源文、附件和文章地址均不变。
- 同站合订本可逐字节还原的单科阅读器共用一份资源，另有独立分区内的原件。使用课程目录中的「下载网页版」可以保存完整的离线文件。单科入口加载和还原需要 JavaScript。
- 大附件经管理页进入 GitHub Releases，单件必须小于 2 GiB。网站不再设 50 GB 总量上限。上传前仍会核对已有用量，具体服务限制遵从 GitHub。网页、封面与索引占用主站空间，外置附件本身不计入 Pages 构建体积。
- 全文索引按需解压，使用浏览器原生 DecompressionStream，缺少该接口时回退到同站 tiny-inflate 1.0.3。浏览器只在首次提交搜索时请求索引，每次只把当前页传回界面。

# 第一个月　从一列数字到成绩汇总程序

用四周做出一个能读表、指出错误行、按科目统计人数和平均分的程序。样例里每人每科只有一条有效记录，程序实际统计的是有效记录数。同一人同一科出现两次，就会计入两次。

先用包里的虚构样例。练习时可以自己编几条数据，请勿上传真实成绩、姓名或学号。全部练习和项目都可以在本机完成。

## 1　第一次打开这个包

从课程页下载 `month-01.zip`，完整解压到一个新文件夹。打开它，确认能看见 `README.md`、`check.py` 和 `scores.py`。后面所说的“项目目录”就是这个文件夹。直接在压缩包里双击脚本，容易错过输出或找不到旁边的文件。

每周做五课，每课预留两小时。可以用 20 分钟补基础，25 分钟预测和修改示例，55 分钟自己写，最后 20 分钟做自测与复盘。

| 周次 | 课号 | 这一周交什么 |
|---|---|---|
| 第 1 周 | 01–05 | 三个统计函数，能解释空列表和常数列 |
| 第 2 周 | 06–10 | 用字典按科目整理记录，手算核对三条小样本 |
| 第 3 周 | 11–15 | 读取 CSV，记录错误行和原因，生成汇总表 |
| 第 4 周 | 16–20 | 写测试、拆分模块，用 Git 记录修改，独立运行项目 |

每课先读 `lessons/01.md` 这样的题目文件，再改同号的 `starter/01.py`。可以用文本编辑器打开这两类文件，保存时选 UTF-8。做完才去看 `solutions/01.py`。另外附有 `week-01.ipynb`，已装 Jupyter 的同学可以用它做第一周的分步练习。使用普通的 Python 脚本即可完成整个月的课程。

## 2　安装 Python，准备一个独立环境

从 [Python 官网](https://www.python.org/downloads/) 下载安装 Python 3，建议使用 3.11 或更新版本。编辑器可用 [Visual Studio Code](https://code.visualstudio.com/)。本月脚本只用 Python 标准库，无需安装第三方包。

虚拟环境是项目目录中的一个独立文件夹。第一次执行创建命令即可，以后新开终端只需要重新激活。下面每行是一条命令，输入一行，按一次回车。任选自己的系统操作。

### Windows

在文件资源管理器打开项目目录，单击地址栏，输入 `cmd` 后按回车，打开命令提示符。若安装时看到将 Python 添加到 PATH 的选项，可以勾选。先运行以下命令。

```bat
dir
py -3 --version
py -3 -m venv .venv
.venv\Scripts\activate.bat
python --version
```

若找不到 `py`，先试 `python --version`。如果显示 Python 3，可改用 `python -m venv .venv` 创建环境。在 PowerShell 中也可以直接用 `.\.venv\Scripts\python.exe check.py 1` 运行，无需修改系统执行策略。

### macOS

打开“终端”，输入 `cd` 加一个空格，把解压后的项目文件夹拖到终端窗口，再按回车。接着运行以下命令。

```sh
ls
python3 --version
python3 -m venv .venv
source .venv/bin/activate
python --version
```

### 两个系统通用

确认上面 `dir` 或 `ls` 的输出中有 `check.py`。以下示例假定环境已激活。运行 `python -c "import sys; print(sys.executable)"`，看到路径包含 `.venv` 就表示选中了这里的解释器。结束学习后可输入 `deactivate` 离开环境。

## 3　先做一道题

1. 读 `lessons/01.md`，在纸上写出四行预测结果。
2. 运行 `python starter/01.py`，观察初始输出。打开 `starter/01.py`，按题意替换占位内容，保存。
3. 运行 `python check.py 1`。每课会对照打印内容，再检查四个变量或函数调用。输出相同仍可能有某个新样本算错。
4. 失败时，先看第一处“预期”和“实际”。例如 `4` 是整数，`'4'` 是字符串，`4.0` 是浮点数。这里比较的是结果的文字表示，类型也要注意。检查完记得删掉临时调试输出。
5. 能在空白文件里重写关键几行，再进入下一题。检查器会运行本机文件里的代码，只运行你写的或已经读过的程序。

| 想做什么 | 在项目目录运行 |
|---|---|
| 检查第 7 课自己的答案 | `python check.py 7` |
| 检查第 7 课参考解 | `python check.py 7 --solutions` |
| 检查自己的全部练习 | `python check.py --all` |
| 验证全部参考解 | `python check.py --all --solutions` |

未完成的练习显示失败很正常。全部参考解应显示“通过 20 / 20 课”。自己的进度看不带 `--solutions` 的结果。若程序一直运行，可按 Ctrl+C 中止，检查循环是否会结束。

## 4　运行一次完整项目

先在纸上算清样例。数学有 80、90、70、80、80 五条有效记录，平均 80 分。英语有三条，平均 70 分。物理有两条，平均 90 分。还有三条记录需要说明为什么跳过。

```sh
python scores.py
python test_scores.py
python scores.py scores.csv
```

第一条命令读取程序中的虚构样例，只在终端显示结果。第二条执行十项断言，应显示“10 项检查全部通过”。请使用普通模式运行，添加 `-O` 会禁用断言。第三条从当前目录读取同一份样例并生成 `summary.csv`。

输入表头要严格写作 `name,subject,score`。脚本能读取 UTF-8 文件，包括带 BOM 的版本。表头错误时会提示先修正，不生成汇总文件。其余行先检查列数，再去除字段两端的空白，检查姓名、科目和分数。分数必须能转成整数，范围为 0 到 100，两个端点都可以取。

对照终端中的四行诊断信息，表头也算一行。

```text
第 12 行 · 分数缺失
第 13 行 · 分数越界
第 14 行 · 分数非整数
有效 10 条，跳过 3 条
```

打开新生成的 `summary.csv`，应看到以下内容。科目按 Python 的默认字符串顺序排列，均值保留两位小数。

```csv
subject,count,mean
数学,5,80.00
物理,2,90.00
英语,3,70.00
```

程序会保护已经存在的 `summary.csv`。下一次有文件输入时，先把旧汇总另存为 `summary-first.csv`，再运行。若只想看屏幕输出，用 `python scores.py` 就够了。

## 5　从头做自己的版本

把随附的 `scores.py` 留作参考。新建一个叫 `mine` 的文件夹，先只复制 `scores.csv` 和 `test_scores.py` 进去。进入这个目录后，用自己的代码实现下列函数。每写完一层，先用两三条数据检验，再写下一层。

| 放在哪个文件 | 写哪些函数 | 先验证什么 |
|---|---|---|
| `data_io.py` | `check_row(row)`、`clean(text)` | 一行分数为 0 时保留，缺分时返回原因。整表返回有效记录和错误列表 |
| `stats.py` | `summarize(records)`、`summary_csv(records)` | 每科得到记录数和均值，空表只输出表头；调换行序后汇总不变 |
| `scores.py` | `report(text)`、`main(filename=None)` | 打印错误行和统计结果，读取输入文件，保护已有输出 |

一个 `.py` 文件就可以作为一个模块。在 `mine/scores.py` 顶部加入下面两行，让主程序和测试都能按原来的名字找到这四个函数。用到 `csv`、`io` 的模块需要自行导入它们。

```python
from data_io import check_row, clean
from stats import summarize, summary_csv
```

测试还会从 `scores.py` 导入 `SAMPLE`，可从随附的 `scores.py` 复制这段虚构样例常量。保留它作为固定测试数据。把启动程序的代码放进下面的条件块，这样测试导入模块时不会意外执行主程序。

```python
if __name__ == "__main__":
    import sys
    main(sys.argv[1] if len(sys.argv) == 2 else None)
```

在项目目录执行 `cd mine`，运行 `python test_scores.py` 和 `python scores.py scores.csv`。完成后执行 `cd ..` 回到项目目录。若导入报错，先核对文件名、所在文件夹以及函数拼写。自己的文件请避开 `csv.py`、`math.py` 等标准库名称。

## 6　用 Git 记录三次小修改

安装 [Git](https://git-scm.com/downloads)，新开终端，用 `git --version` 确认安装成功。只在自己新建的 `mine` 目录练习。先执行 `git init` 和 `git status`，在该目录新建文本文件 `.gitignore`，填入以下三行。文件名末尾不要加 `.txt`。

```text
__pycache__/
.venv/
summary*.csv
```

每完成一项功能再执行对应的一组命令。第一组只加入自己创建的文件和包内虚构样例。若首次提交提示身份未配置，可用 `git config user.name "Student"` 和 `git config user.email "student@example.invalid"` 在这个本地仓库设置练习用身份。

```sh
git add .gitignore data_io.py scores.csv
git diff --cached
git commit -m "校验成绩并记录错误行"

git add stats.py
git commit -m "按科目汇总并生成 CSV"

python test_scores.py
git add scores.py test_scores.py
git commit -m "接入命令行并通过样例测试"
git log --oneline
```

每次提交前都可以用 `git diff --cached` 查看将提交的内容。若出现分页界面，按 `q` 退出。上述提交保存在本机，练习无需远程仓库。

## 7　验收与自测

十项项目断言依次核对有效行数和三条错误、零分、满分、负分、列数、表头、分组统计、倒序不变、空表和完整汇总文本。尝试在自己的代码里把上界从包含 100 改成不含 100，观察哪条断言先失败，随后恢复正确条件并重跑。

- [ ] 自己的 20 讲练习全部通过，能口述标准化公式的适用条件。
- [ ] 在 `mine` 里独立运行十项测试，能说清每个模块接收什么、返回什么。
- [ ] 复制虚构数据到 `trial.csv`，删掉数学 90 分那一行，算出新的平均分，再用 `python scores.py trial.csv` 核对。
- [ ] 在 `mine` 写一份自己的 `README.md`，注明运行命令、输入格式和预期结果。新开终端，仅按自己的说明完成一次运行。

最后回答三道题，先手算再看答案。

1. 缺失分数直接填 0，会对英语平均分造成什么影响？
2. 删掉数学 90 分那条记录，数学平均分变成多少？其他科目会变化吗？
3. 把所有有效记录的分数放在一起，直接对三个科目的平均分再取平均，能保证得到相同结果吗？

**核对答案**

1. 英语总分仍是 210，记录数从 3 变成 4，均值从 70 降为 52.5。缺测与真实零分含义不同。
2. 数学变成 310 除以 4，得到 77.50 分。英语、物理不变。删除整行后，后面几条错误的行号会提前一行。
3. 原样例的十条有效记录总分 790，总平均为 79。三个科目均值的简单平均为 80。每科记录数不同，合并时要用记录数加权。

"""Build the offline Python lessons with the standard library only."""

import argparse
import ast
import json
from pathlib import Path
import zipfile


SITE = Path(__file__).resolve().parents[1]
COURSE = SITE / "src/cs/ai"
PROJECT = COURSE / "project"

# Only the published exercises and their existing checks enter this program.
# The CLI selects a number, never a path or an expression to evaluate.
RUNNER = r'''"""在解压目录中运行 python check.py 1，或 python check.py --all --solutions。"""

import argparse
import contextlib
import io
import runpy
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent
LESSONS = __LESSONS__


def check(number, folder):
    lesson = LESSONS[number - 1]
    path = ROOT / folder / f"{number:02}.py"
    print(f"{number:02}  {lesson['title']}")
    output = io.StringIO()
    try:
        with contextlib.redirect_stdout(output):
            namespace = runpy.run_path(str(path), run_name="__main__")
    except (Exception, SystemExit) as error:
        print(f"  运行失败  {type(error).__name__}  {error}")
        return False
    actual = output.getvalue().rstrip("\r\n")
    passed = actual == lesson["expected"]
    if not passed:
        print("  请核对打印内容和换行。")
        print("  预期", repr(lesson["expected"]))
        print("  实际", repr(actual))
    for case in lesson["checks"]:
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                # Published calls are embedded at build time, as in the course worker.
                value = repr(eval(case["call"], namespace))
        except (Exception, SystemExit) as error:
            value = f"{type(error).__name__}  {error}"
        if value != case["expected"]:
            passed = False
            print("  检查", case["call"])
            print("  预期", case["expected"])
            print("  实际", value)
    if passed:
        print(f"  通过打印内容和 {len(lesson['checks'])} 项检查。")
    return passed


def main():
    parser = argparse.ArgumentParser(description="按课号运行本地自测。")
    parser.add_argument("number", nargs="?", type=int, choices=range(1, len(LESSONS) + 1))
    parser.add_argument("--solutions", action="store_true", help="检查参考解")
    parser.add_argument("--all", action="store_true", help="依次检查所有课")
    args = parser.parse_args()
    if (args.number is None) == (not args.all):
        parser.error("请指定一个课号或使用 --all，二者只选一个。")
    if not __debug__:
        parser.error("请去掉 -O 或 -OO，让断言生效。")
    folder = "solutions" if args.solutions else "starter"
    numbers = range(1, len(LESSONS) + 1) if args.all else [args.number]
    print("正在检查参考解" if args.solutions else "正在检查自己的练习")
    # Exercises are standalone Python programs. None requires interactive input.
    sys.stdin = io.StringIO("")
    sys.argv = [sys.argv[0]]
    passed = sum(check(number, folder) for number in numbers)
    print(f"通过 {passed} / {len(numbers)} 课")
    return int(passed != len(numbers))


if __name__ == "__main__":
    raise SystemExit(main())
'''


def exercise_text(number, lesson):
    body = "\n\n".join(lesson["paragraphs"])
    cases = "\n".join(f'- `{c["call"]}` 应得到 `{c["expected"]}`。' for c in lesson["checks"])
    return f"""# 第 {number:02} 课　{lesson['title']}

{lesson['summary']}

{body}

## 先预测，再运行

```python
{lesson['example']}
```

{lesson['explanation']}

## 亲手练习

{lesson['task']}

修改 `starter/{number:02}.py`，然后回到解压目录运行 `python check.py {number}`。

预期打印内容如下。

```text
{lesson['expected']}
```

## 自测

{cases}

## 提示

{lesson['hint']}

## 再走一步

{lesson['extension']}

{lesson['review']['question']}

想好后再往下看。

{lesson['review']['answer']}

完成后再对照 [参考解](../solutions/{number:02}.py)。
"""


def sample_text(source):
    for node in ast.parse(source).body:
        if isinstance(node, ast.Assign) and any(
            isinstance(name, ast.Name) and name.id == "SAMPLE" for name in node.targets
        ):
            sample = ast.literal_eval(node.value)
            if isinstance(sample, str):
                return sample
    raise ValueError("scores.py must define SAMPLE as a string literal")


def collect():
    files = {name: (PROJECT / name).read_text(encoding="utf-8")
             for name in ("README.md", "scores.py", "test_scores.py")}
    files["scores.csv"] = sample_text(files["scores.py"])
    files["week-01.ipynb"] = (SITE / "public/cs-ai/week-01.ipynb").read_text(encoding="utf-8")
    checks = []
    for week in range(1, 5):
        source = COURSE / f"week-{week:02}.json"
        lessons = json.loads(source.read_text(encoding="utf-8"))
        if len(lessons) != 5:
            raise ValueError(f"{source} must contain five lessons")
        for lesson in lessons:
            number = len(checks) + 1
            if len(lesson["checks"]) != 4:
                raise ValueError(f"Lesson {number} must have four checks")
            for case in lesson["checks"]:
                compile(case["call"], f"check {number}", "eval")
            checks.append({key: lesson[key] for key in ("title", "expected", "checks")})
            files[f"lessons/{number:02}.md"] = exercise_text(number, lesson)
            files[f"starter/{number:02}.py"] = lesson["starter"].rstrip("\n") + "\n"
            files[f"solutions/{number:02}.py"] = lesson["solution"].rstrip("\n") + "\n"
    # JSON strings and arrays here are also valid Python literals.
    files["check.py"] = RUNNER.replace("__LESSONS__", json.dumps(checks, ensure_ascii=False, indent=4))
    for name, text in files.items():
        if name.endswith(".py"):
            compile(text, name, "exec")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    output = parser.parse_args().output
    if output.suffix.lower() != ".zip":
        parser.error("Specify the output .zip file")
    files = collect()
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w") as archive:
        for name, text in sorted(files.items()):
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, text.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED,
                             compresslevel=9)
    print(f"{output} · {len(files)} files")


if __name__ == "__main__":
    main()

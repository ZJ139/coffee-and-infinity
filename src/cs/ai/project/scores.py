"""在网页运行内置样本，或在本机执行 python3 scores.py scores.csv。"""
import csv
import io
import sys
from pathlib import Path

SAMPLE = """name,subject,score
甲,数学,80
甲,英语,60
乙,数学,90
甲,物理,85
丙,数学,70
乙,英语,80
丁,数学,80
乙,物理,95
丙,英语,70
戊,数学,80
己,英语,
庚,物理,101
辛,数学,缺考
"""


def check_row(row):
    if len(row) != 3:
        return None, "列数错误"
    name, subject, raw = [value.strip() for value in row]
    if not name:
        return None, "姓名为空"
    if not subject:
        return None, "科目为空"
    if not raw:
        return None, "分数缺失"
    try:
        score = int(raw)
    except ValueError:
        return None, "分数非整数"
    if not 0 <= score <= 100:
        return None, "分数越界"
    return (name, subject, score), ""


def clean(text):
    reader = csv.reader(io.StringIO(text))
    if next(reader, None) != ["name", "subject", "score"]:
        return [], [(1, "表头错误")]
    records, errors = [], []
    for row in reader:
        record, reason = check_row(row)
        if reason:
            errors.append((reader.line_num, reason))
        else:
            records.append(record)
    return records, errors


def summarize(records):
    groups = {}
    for name, subject, score in records:
        groups.setdefault(subject, []).append(score)
    result = {}
    for subject, scores in groups.items():
        result[subject] = (len(scores), sum(scores) / len(scores))
    return result


def summary_csv(records):
    output = io.StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["subject", "count", "mean"])
    table = summarize(records)
    for subject in sorted(table):
        count, mean = table[subject]
        writer.writerow([subject, count, f"{mean:.2f}"])
    return output.getvalue()


def report(text):
    records, errors = clean(text)
    for line, reason in errors:
        print(f"第 {line} 行 · {reason}")
    if errors and errors[0][0] == 1:
        return None
    print(f"有效 {len(records)} 条，跳过 {len(errors)} 条")
    return summary_csv(records)


def main(filename=None):
    text = SAMPLE if filename is None else Path(filename).read_text(encoding="utf-8-sig")
    result = report(text)
    if result is None:
        print("请先修正表头。")
        return
    print(result, end="")
    if filename is not None:
        target = Path("summary.csv")
        if target.exists():
            print("summary.csv 已存在。请先另存旧文件再运行。")
            return
        with target.open("x", encoding="utf-8", newline="") as file:
            file.write(result)
        print("已保存 summary.csv")


if __name__ == "__main__":
    main(sys.argv[1] if "__file__" in globals() and len(sys.argv) == 2 else None)

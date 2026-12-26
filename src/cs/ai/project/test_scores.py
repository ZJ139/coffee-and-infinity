"""在终端运行 python3 test_scores.py，输出通过后再试着改坏一个条件。"""
from scores import SAMPLE, check_row, clean, summarize, summary_csv

rows, errors = clean(SAMPLE)
assert len(rows) == 10 and errors == [(12, "分数缺失"), (13, "分数越界"), (14, "分数非整数")]
assert check_row(["甲", "数学", "0"])[0] == ("甲", "数学", 0)
assert check_row(["乙", "物理", "100"])[0] == ("乙", "物理", 100)
assert check_row(["甲", "英语", "-1"])[1] == "分数越界"
assert check_row(["甲", "英语"])[1] == "列数错误"
assert clean("name,score\n甲,80\n") == ([], [(1, "表头错误")])
assert summarize(rows) == {"数学": (5, 80.0), "英语": (3, 70.0), "物理": (2, 90.0)}
assert summary_csv(rows) == summary_csv(rows[::-1])
assert summary_csv([]) == "subject,count,mean\n"
assert summary_csv(rows) == "subject,count,mean\n数学,5,80.00\n物理,2,90.00\n英语,3,70.00\n"
print("10 项检查全部通过")

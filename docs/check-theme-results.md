# Obsidian LifeOS 主题汇总里只有一条任务，为什么日记里能搜到三条？

打开[示例库 1.21.0](https://github.com/quanru/obsidian-example-lifeos/releases/tag/1.21.0) 英文或简体中文包里的 `LifeOS Theme Vault`。在 2026 年 10 月 15 日的日记中搜索 `#learn/typescript`，除了普通记录，还能看到三个复选框。按[主题收录规则](theme-notes.md)，学习主题的默认未完成任务列表预期只保留一条。

## 先看原文

简体中文路径为 `0. 周期笔记/2026/Daily/10/2026-10-15.md`。表格以未编辑的文件为准，空行也计入行号。

| 行号 | 内容 | 应如何归类 |
| --- | --- | --- |
| 5 | 用类型缩小避免不必要的类型断言 | 普通记录 |
| 6 | 写一个联合类型的练习 | 学习主题的未完成任务 |
| 7 | 读完入门介绍 | 已完成，默认未完成列表不显示 |
| 10 | 整理三个可以公开的作品 | 另一个主题，标签是 `#project/website` |
| 15 | 这个习惯任务不应出现在主题汇总中 | 在「习惯」小节，标签相同但不在日常记录范围内 |

打开 `主题/学习 TypeScript/README.md`，切换到阅读模式。任务查询需要启用 Dataview，等待索引完成再核对。若只想读原文，打开上面的日记就可以。为了观察状态变化，可以在独立副本里勾选第 6 行，再回到主题列表检查。原有的习惯任务应继续留在日记里。

## 把同一份日记交给命令行时

下面是另一项测试。在未改动的主题示例库根目录运行，每条命令都限定到当前目录。比较结果时只看 `file` 以 `2026-10-15.md` 结尾的条目。

```bash
lifeos --version
lifeos tasks todo vault=. --json
lifeos tasks todo vault=. tag=learn/typescript --json
```

在 Linux 上，LifeOS CLI **0.1.22 和 0.1.31** 对中英文示例都给出同一结果。第一条任务查询返回第 6、10 行。加上标签参数后只剩第 10 行，它的标签是另一个主题。这与想要保留学习任务的目标相反。这个结果仅描述上述 CLI 调用，不能据此推断 Obsidian 内的主题视图也有同样的行为。

需要核对时，可以从未加标签参数的完整结果中筛选。下面的 Python 3 命令只读标准输入，发现结果截断会停止。

```bash
lifeos tasks todo vault=. --json | python3 -c '
import json, sys
d = json.load(sys.stdin)
if d["totalCount"] != len(d["items"]):
    sys.exit("Incomplete export")
for t in d["items"]:
    if t["file"].endswith("/2026-10-15.md") and "learn/typescript" in t.get("tags", []):
        print(t["file"], t["line"], t["text"])
'
```

在这个例子里应得到第 6 行。换到自己的库时，去掉固定日期前先决定日期范围，保留路径和行号。无法读到某个文件时，记作「未核实」。

## A quick check for an English vault

Open `0. Periodic Notes/2026/Daily/10/2026-10-15.md` in the English Theme example. The open learning task is on line 6. Line 7 is done, line 10 belongs to the website and line 15 is a habit. A simple text search finds more than the open-task view should show.

The two CLI versions tested above returned the website task when given the learning tag. Check the unfiltered output and inspect each task's tags before acting on an AI-generated list. The test covers exported files and CLI results. The in-app expectations come from the [theme guide](theme-notes.en.md).

[Choose a starter](choose-a-starter.md) · [LifeOS Skill](https://github.com/quanru/lifeos-skill)

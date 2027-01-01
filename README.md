# 越秀汇报与培训课件 · V6.1

每次做汇报，最头疼的往往是手里有一堆材料，却不知道老板最关心哪件事，哪组数据能说明白，上台第一句又该怎么讲。

我把几位老板亲自辅导我做汇报时提过的问题、看重的维度，以及自己反复改稿的经验，整理成了这个 Codex Skill。它能帮你从一堆材料里理出主线，再做成可离线放映的交互式 HTML 或可编辑的 PowerPoint。

## V6.1 调整了做汇报的顺序

1. **先想清楚听众要听什么。** 如果散会后大家只记得一句话，你希望是哪一句？
2. **再把每一页讲顺。** 这一页想说明什么？哪条事实能撑住这个判断？讲完怎么自然过渡到下一页？
3. **最后再做画面。** 根据讲法选图表、排版和动效。做好后对着画面试讲，看看重点是否一眼能找到。

## 一起把它改得更好用

我把这个 Skill 分享出来，就是想集思广益。你遇到过老板哪一句追问，让你回去重做了整份汇报？有没有哪个改法，一下就把事情讲清楚了？欢迎到 [Issues](https://github.com/Cryicy/yuexiu-company-presentation/issues) 聊聊。举例时请隐去内部信息和个人资料。

希望大家都能少熬夜改稿，多一点上台的底气，轻轻松松把汇报讲好。

## 先看一份完整示例

下载并解压仓库，用浏览器打开 [八页年度汇报](assets/annual-stage.html)。示例使用虚构数据，展示如何从年度总览讲到关键决策、结果和下一步安排。

- [年度价值复盘](assets/value-explorer.html) 用虚构数据演示如何从汇总指标追到单项计算依据。
- [图示与动效](assets/motion-lab.html) 展示不同的图示和讲解节奏。
- [视觉参考手册](assets/reference-book/index.html) 提供版式与视觉规范参考。
- [审稿工作台](assets/review-studio.html) 用于浏览与批注。

## 在 Codex 中使用

将包含 [SKILL.md](SKILL.md) 的完整目录命名为 `yuexiu-company-presentation`，放入 `~/.codex/skills/`。已有同名版本时先备份。新开会话后，可以这样提需求。

> 用 $yuexiu-company-presentation 把附件整理成一份 10 分钟的部门年度汇报。听众是业务负责人，重点讲清今年解决了什么问题、有哪些证据、明年需要哪些支持。先给大纲，标出待核数字，确认后再做离线 HTML。

制作时可查阅 [年度汇报与连续讲述](references/annual-story.md) 和 [放映与验收说明](references/annual-stage.md)。交付前用 `scripts/` 中的脚本辅助检查排版和放映效果。

[查看 V6.1 与 V6.0 的差异](https://github.com/Cryicy/yuexiu-company-presentation/compare/v6.0...v6.1)

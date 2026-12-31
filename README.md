# 越秀汇报与培训课件 · V6.0

面向越秀业务汇报与培训的 Codex Skill。从听众最关心的问题出发，帮你梳理汇报主线、核对数据与结论，再把材料做成可离线放映的交互式 HTML 或可编辑的 PowerPoint。

## 先看一份完整示例

下载并解压仓库，用浏览器打开 [八页年度汇报](assets/annual-stage.html)。示例使用虚构数据，展示如何从年度总览讲到关键决策、结果和下一步安排。

- [图示与动效](assets/motion-lab.html) 展示不同的图示和讲解节奏。
- [视觉参考手册](assets/reference-book/index.html) 提供版式与视觉规范参考。
- [审稿工作台](assets/review-studio.html) 用于浏览与批注。

## 在 Codex 中使用

将包含 [SKILL.md](SKILL.md) 的完整目录命名为 `yuexiu-company-presentation`，放入 `~/.codex/skills/`。已有同名版本时先备份。新开会话后，可以这样提需求。

> 用 $yuexiu-company-presentation 把附件整理成一份 10 分钟的部门年度汇报。听众是业务负责人，重点讲清今年解决了什么问题、有哪些证据、明年需要哪些支持。先给大纲，标出待核数字，确认后再做离线 HTML。

制作时可查阅 [年度汇报与连续讲述](references/annual-story.md) 和 [放映与验收说明](references/annual-stage.md)。交付前用 `scripts/` 中的脚本辅助检查排版和放映效果。

## 版本说明

`v6.0` 保存原始 Skill 包及本说明。独立的个人述职和部门总结样章未收录。

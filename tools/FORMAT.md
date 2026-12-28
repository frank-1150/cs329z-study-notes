# 内容格式 / Content format

每讲一个目录 `content/lNN/`，按文件名顺序拼接其中的 `*.md`。`node tools/build.mjs` 生成网页，`node tools/build.mjs --check NN` 只校验一讲。

```
title-zh: 多智能体系统：何时用、怎么协作、为什么失败
title-en: Multi-Agent Systems: When to Use Them and Why They Fail
speaker: Michael Ryan
tldr-zh: 三到五句，说清这一讲回答了什么问题、给出什么结论。
tldr-en: ...

## 中文小节标题 || English section title
[[slide 12]]
@12:49
zh: 中文段落。**加粗**、`代码`、[链接](https://…)、公式 \( O(nk) \)。
en: English restatement of the same paragraph.
[[slide 13,14]]
@13:25
zh: ...
en: ...
note-zh: 笔者注（一段）
note-en: ...

# takeaways
- 中文要点 || English takeaway

# glossary
- 智能体 | agent | —

# sources
- 标题 | https://…
```

- 每个 `@MM:SS` 段落时间码必须是字幕底稿中真实出现的起始时间；超过 60 分钟写 `62:18`。
- 段内换行无效；要列点就另起以 `- ` 开头的行（紧跟在 `zh:` 或 `en:` 或 `note-*:` 之后）。
- `note-zh` 内允许 Markdown 表格（`| a | b |`，第二行 `|---|---|`）。
- 学生提问以 `**学生提问：**` / `**Student:**` 开头，讲者回答另起一段或以 `**讲者：**` / `**Speaker:**` 开头。
- 公式只用 `\( … \)` 和 `\[ … \]`，美元符号按普通文字处理。
- 不展示的课件页写 `omit-slides: 3 (重复动画), 7 (…)`，放在文件头。
- `[[frame 2]]` 插入第 2 张课堂画面（YouTube 公开缩略图，无精确时间）。
- `[[shot 17:06]]` 插入该时间点的录像截图，图片放在 `assets/frames/lNN-t秒数.webp`（用 `fetch_from_youtube.py --frames` 截取）。
- `[[cell 13]]` 插入 `cells.json` 里的演示代码单元及其输出（目前只有第 5 讲）。
- 文件头写 `en-source: captions` 表示 `en:` 是官方英文字幕原文。这时 `en:` 一字不能改，只能在相邻段落之间移动整句。

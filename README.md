# Stanford CS329Z 双语学习笔记

**中文** · [English](README.en.md)

[在线阅读 · GitHub Pages](https://frank-1150.github.io/cs329z-study-notes/) · [官方课程](https://cs329z.stanford.edu/)

Stanford CS329Z **Engineering AI Agents**（Fall 2026，Diyi Yang、Michael Ryan、John Yang）的图文学习笔记。全课 19 讲，目前完成 17 讲，第 11、12 讲待补。目标是不看录像也能跟完整门课：每讲按课堂顺序逐段转述讲解和问答，课件图放在对应段落旁，时间码可以跳回录像，金色框是笔者注。各讲页面可切换中文、English 和对照三种视图，目录页只有中文。

| 讲次 | 内容 | 要点 |
| --- | --- | --- |
| 01 | [什么是智能体系统](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture01.html) | 课程安排、智能体简史、架构组成与开放挑战 |
| 02 | [给构建者的大语言模型](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture02.html) | 解码、注意力与上下文长度、训练流程、推理扩展与上下文工程 |
| 03 | [检索增强生成（RAG）](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture03.html) | 索引、BM25 与稠密检索、重排、ColBERT、智能体式 RAG |
| 04 | [工具使用与函数调用](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture04.html) | Toolformer、Gorilla、MCP、工具评测与失败模式 |
| 05 | [框架与编排](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture05.html) | DSPy、LangGraph、开源执行框架与可观测性 |
| 06 | [智能体设计模式](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture06.html) | 五种工作流、ReAct、CodeAct 与上下文管理 |
| 07 | [智能体记忆架构](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture07.html) | 四类记忆、MemGPT、反思整合与记忆维护 |
| 08 | [多智能体系统](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture08.html) | 编排模式、交接与 A2A、协作设施和失败原因 |
| 09 | [智能体优化](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture09.html) | MIPROv2、GEPA、SFT、GRPO 与在策略蒸馏 |
| 10 | [Terminal-Bench](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture10.html) | Ryan Marten、Alex Shaw：终端任务基准的设计 |
| 11 | 智能体需要什么数据（笔记待补，[录像](https://www.youtube.com/watch?v=HbgZFwWj4vY)、[课件](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf)） | 轨迹与环境、人工示范、网络挖掘、合成数据与奖励作弊 |
| 12 | 数据选择与质量（笔记待补，[录像](https://www.youtube.com/watch?v=y2cwbmOy12U)、[课件](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf)） | 筛选策略、标注实践、从轨迹构建数据集 |
| 13 | [评测基础与基准设计](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture13.html) | 任务定义与评测协议、好基准的性质与可靠性 |
| 14 | [对谈吴恩达](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture14.html) | 错误分析、智能体工作流与学习 AI 的建议 |
| 15 | [大模型评审与评测设施](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture15.html) | 评分器类型、评审偏差、pass@k 与 pass^k |
| 16 | [SWE-bench 的诞生与演进](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture16.html) | Carlos Jimenez、Alexander Wettig：代码能力评测 |
| 17 | [智能体安全与护栏](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture17.html) | 隐私、提示注入、红队、沙箱与人在回路 |
| 18 | [编码智能体](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture18.html) | SWE-agent、OpenHands、Agentless、mini-SWE-agent 与脚手架 |
| 19 | [主动式智能体](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture19.html) | 通用用户模型、下一步动作预测与介入时机 |

## 内容怎么来的

- **英文栏**：官方英文字幕原文，由 Stanford Online 发布，保留口误和识别错误。第 15、16、18、19 讲直接取自 YouTube 字幕，其余取自 [christpor/stanford-cs329z-agent-course](https://github.com/christpor/stanford-cs329z-agent-course)。
- **中文讲解**：先依据带时间码的韩文字幕（[lpaiu-cs/stanford-korean-subtitles](https://github.com/lpaiu-cs/stanford-korean-subtitles)，MIT）和官方课件写成，再对照英文原文逐段校正。去掉了口头语和重复，不是逐词直译。
- **图片**：课件图来自课程官网发布的 PDF，另有少量录像截图。第 14、16 讲官网没有课件。
- **第 5 讲演示代码**：来自讲师公开的 [cs329z/lecture5-frameworks](https://github.com/cs329z/lecture5-frameworks)（MIT，© 2026 cs329z），输出是 notebook 存档的结果。
- **笔者注**：补充推导、背景和勘误，不属于讲者原话。

## 本地修改

正文在 `content/lNN/*.md`，格式见 [tools/FORMAT.md](tools/FORMAT.md)。改完重新生成网页：

```bash
npm install && npm run build
```

`npm run check -- 08` 只校验第 8 讲。`python3 tools/fetch_from_youtube.py` 可在自己的电脑上下载英文字幕、按时间点截图。直接打开 `index.html` 就能离线阅读。

## 声明

本项目为独立学习笔记，与 Stanford 无官方关联。原课件、录像与其中引用的材料归各自权利人所有。同系列：[CS336 学习笔记](https://github.com/frank-1150/cs336-study-notes)。

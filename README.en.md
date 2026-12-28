# Stanford CS329Z Bilingual Study Notes

[中文](README.md) · **English**

[Read online · GitHub Pages](https://frank-1150.github.io/cs329z-study-notes/) · [Official course](https://cs329z.stanford.edu/)

Illustrated notes on Stanford CS329Z, **Engineering AI Agents** (Fall 2026, taught by Diyi Yang, Michael Ryan and John Yang). The course has 19 lectures, and 17 are done; lectures 11 and 12 are still to come. The goal is that you can follow the whole course without watching the recordings. The notes for each lecture follow the talk and the Q&A passage by passage, in classroom order, with slides next to the passage they belong to, timecodes that jump back to the recording, and editorial notes in gold boxes. Every lecture page can be read in Chinese, in English, or side by side; the home page is in Chinese.

| No. | Lecture | Topics |
| --- | --- | --- |
| 01 | [What Are Agentic Systems?](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture01.html?lang=en) | Course logistics, a short history of agents, architecture components, open challenges |
| 02 | [LLMs for Builders](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture02.html?lang=en) | Decoding, attention and context length, the training pipeline, inference scaling, context engineering |
| 03 | [Retrieval-Augmented Generation](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture03.html?lang=en) | Indexing, BM25 and dense retrieval, reranking, ColBERT, agentic RAG |
| 04 | [Tool Use & Function Calling](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture04.html?lang=en) | Toolformer, Gorilla, MCP, tool evaluation, failure modes |
| 05 | [Frameworks & Orchestration](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture05.html?lang=en) | DSPy, LangGraph, open-source harnesses, observability |
| 06 | [Agent Design Patterns & Scaffolds](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture06.html?lang=en) | Five workflows, ReAct, CodeAct, context management |
| 07 | [Agent Memory Architectures](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture07.html?lang=en) | Four kinds of memory, MemGPT, reflection and consolidation, memory maintenance |
| 08 | [Multi-Agent Systems](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture08.html?lang=en) | Orchestration patterns, handoffs and A2A, coordination infrastructure, why systems fail |
| 09 | [Optimization](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture09.html?lang=en) | MIPROv2, GEPA, SFT, GRPO, on-policy distillation |
| 10 | [Terminal-Bench](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture10.html?lang=en) | Ryan Marten and Alex Shaw on designing a terminal-task benchmark |
| 11 | What Data Do Agents Need? (notes to come; [video](https://www.youtube.com/watch?v=HbgZFwWj4vY), [slides](https://web.stanford.edu/class/cs329z/slides/lecture11.pdf)) | Trajectories and environments, human demonstrations, data mined from the web, synthetic data, reward hacking |
| 12 | Data Selection & Quality (notes to come; [video](https://www.youtube.com/watch?v=y2cwbmOy12U), [slides](https://web.stanford.edu/class/cs329z/slides/lecture12.pdf)) | Filtering strategies, annotation practice, building datasets from trajectories |
| 13 | [Evaluation Fundamentals & Benchmark Design](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture13.html?lang=en) | Task formulation and evaluation protocol, properties of good benchmarks, reliability |
| 14 | [Fireside Chat with Andrew Ng](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture14.html?lang=en) | Error analysis, agentic workflows, advice on learning AI |
| 15 | [LLM-as-Judge & Evaluation Infrastructure](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture15.html?lang=en) | Grader types, judge biases, pass@k and pass^k |
| 16 | [Guest Lecture: SWE-bench](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture16.html?lang=en) | Carlos Jimenez and Alexander Wettig on evaluating coding ability |
| 17 | [Agent Safety & Guardrails](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture17.html?lang=en) | Privacy, prompt injection, red teaming, sandboxes, human in the loop |
| 18 | [Coding & Software Agents](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture18.html?lang=en) | SWE-agent, OpenHands, Agentless, mini-SWE-agent, scaffolds |
| 19 | [Proactive Agents](https://frank-1150.github.io/cs329z-study-notes/cs329z_lecture19.html?lang=en) | General user models, next-action prediction, when to step in |

## Where the content comes from

- **English column**: the official English captions published by Stanford Online, verbatim, including slips of the tongue and recognition errors. Lectures 15, 16, 18 and 19 come straight from the YouTube captions; the rest come from [christpor/stanford-cs329z-agent-course](https://github.com/christpor/stanford-cs329z-agent-course).
- **Chinese column**: first written from timecoded Korean captions ([lpaiu-cs/stanford-korean-subtitles](https://github.com/lpaiu-cs/stanford-korean-subtitles), MIT) and the official slides, then corrected passage by passage against the English captions. Filler and repetition are removed, so it is not a word-for-word translation.
- **Images**: slides come from the PDFs on the course website, plus a few frames from the recordings. The website has no slides for lectures 14 and 16.
- **Lecture 5 demo code**: from the instructors' public repository [cs329z/lecture5-frameworks](https://github.com/cs329z/lecture5-frameworks) (MIT, © 2026 cs329z). The outputs are the ones saved in the notebook.
- **Editorial notes**: added derivations, background and corrections. They are not the speakers' words.

## Editing locally

The text lives in `content/lNN/*.md`; the format is described in [tools/FORMAT.md](tools/FORMAT.md) (in Chinese). Rebuild the pages after a change:

```bash
npm install && npm run build
```

`npm run check -- 08` checks lecture 8 only. `python3 tools/fetch_from_youtube.py` downloads English captions and grabs frames at given times, and is meant to run on your own computer. Open `index.html` directly to read offline.

## Notice

These are independent study notes with no official connection to Stanford. The slides, the recordings and the material they cite belong to their respective owners. In the same series: [CS336 study notes](https://github.com/frank-1150/cs336-study-notes).

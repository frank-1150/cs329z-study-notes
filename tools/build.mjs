// 用法: node tools/build.mjs            生成全部已有内容的页面
//       node tools/build.mjs --check 08  只校验第 8 讲（可用 KO_DIR 指向字幕底稿目录做覆盖率检查）
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const ROOT = path.resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
let katex;
try { katex = require('katex'); } catch { katex = require(process.env.KATEX_PATH || 'katex'); }
const REPO = 'https://github.com/frank-1150/cs329z-study-notes';
const SITE = 'https://frank-1150.github.io/cs329z-study-notes/';
const lectures = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/lectures.json'), 'utf8'));
const pad = n => String(n).padStart(2, '0');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const secs = t => { const p = t.split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
const mmss = s => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;

export function parse(n) {
  const dir = path.join(ROOT, 'content', 'l' + pad(n));
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort();
  if (!files.length) return null;
  const err = [], cellFile = path.join(dir, 'cells.json'), L = { cells: fs.existsSync(cellFile) ? JSON.parse(fs.readFileSync(cellFile, 'utf8')) : {}, head: {}, sections: [], takeaways: [], glossary: [], sources: [], err };
  let sec = null, para = null, field = null, tail = null;
  const setField = (o, k, v) => { if (o[k] !== undefined) err.push(`重复字段 ${k}: ${v.slice(0, 40)}`); o[k] = v; field = [o, k]; };
  for (const f of files) for (const [i, raw] of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).entries()) {
    const line = raw.trimEnd(), at = `${f}:${i + 1}`;
    let m;
    if (!line.trim()) { if (field) field = null; continue; }
    if ((m = line.match(/^# (takeaways|glossary|sources)\s*$/))) { tail = m[1]; field = null; continue; }
    if ((m = line.match(/^## (.+)$/))) {
      const p = m[1].split('||').map(s => s.trim());
      if (p.length !== 2) err.push(`${at} 小节标题需要 "中文 || English"`);
      sec = { zh: p[0], en: p[1] || p[0], items: [], at }; L.sections.push(sec); para = null; field = null; tail = null; continue;
    }
    if (tail) {
      m = line.match(/^- (.+)$/); if (!m) { err.push(`${at} 列表格式错误`); continue; }
      const p = m[1].split(tail === 'takeaways' ? '||' : / \| /).map(s => s.trim());
      if (p.length < 2) err.push(`${at} ${tail} 缺少分隔符`);
      L[tail].push(p); continue;
    }
    if ((m = line.match(/^\[\[(slide|frame|cell) ([\d, ]+)\]\]\s*$/))) {
      if (!sec) { err.push(`${at} 图片在小节之外`); continue; }
      sec.items.push({ type: m[1], nums: m[2].split(',').map(x => +x), at }); field = null; continue;
    }
    if ((m = line.match(/^\[\[shot ([\d:]+(?:, *[\d:]+)*)\]\]\s*$/))) {
      if (!sec) { err.push(`${at} 图片在小节之外`); continue; }
      sec.items.push({ type: 'shot', nums: m[1].split(',').map(x => secs(x.trim())), at }); field = null; continue;
    }
    if ((m = line.match(/^@\s*(\d+:\d\d(?::\d\d)?)\s*$/))) {
      if (!sec) { err.push(`${at} 段落在小节之外`); continue; }
      para = { type: 'p', t: secs(m[1]), at }; sec.items.push(para); field = null; continue;
    }
    if ((m = line.match(/^(title-zh|title-en|speaker|tldr-zh|tldr-en|omit-slides|en-source):\s*(.*)$/)) && !sec) { setField(L.head, m[1], m[2]); continue; }
    if ((m = line.match(/^(zh|en):\s*(.*)$/)) && para) { setField(para, m[1], m[2]); continue; }
    if ((m = line.match(/^note-(zh|en):\s*(.*)$/)) && sec) {
      let nt = sec.items.at(-1);
      if (!nt || nt.type !== 'note' || nt[m[1]] !== undefined) { nt = { type: 'note', at }; sec.items.push(nt); }
      setField(nt, m[1], m[2]); continue;
    }
    if (field) { field[0][field[1]] += '\n' + line; continue; }
    err.push(`${at} 无法识别: ${line.slice(0, 70)}`);
  }
  return L;
}

let mathErr = [];
function inline(s) {
  const keep = [];
  const hold = h => `\u0001${keep.push(h) - 1}\u0002`;
  s = s.replace(/`([^`]+)`/g, (_, c) => hold(`<code>${esc(c)}</code>`));
  const tex = (x, d) => { try { return katex.renderToString(x.trim(), { displayMode: d, throwOnError: true, strict: false }); } catch (e) { mathErr.push(x + ' → ' + e.message); return `<span class="math-error">${esc(x)}</span>`; } };
  s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, x) => hold(tex(x, true))).replace(/\\\(([\s\S]+?)\\\)/g, (_, x) => hold(tex(x, false)));
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\((https?:[^\s)]+(?:\([^\s)]*\)[^\s)]*)?)\)/g, (_, a, u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${a}</a>`);
  s = s.replace(/\*\*(.+?)\*\*/g, (_, b) => /^(学生提问|学生|讲者|老师|主持人|Student|Speaker|Host|Audience|观众|Andrew Ng|Diyi Yang|Michael Ryan|John Yang|Alex Shaw|Ryan Marten|Carlos Jimenez|Alexander Wettig)[^：:]*[：:]$/.test(b) ? `<span class="q">${b}</span>` : `<strong>${b}</strong>`);
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>');
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[+i]);
}
function block(s, lang, cls = '') {
  const a = `class="${lang} ${cls}" lang="${lang === 'zh' ? 'zh-CN' : 'en'}"`;
  const out = []; let buf = [], list = [], tab = [];
  const flush = () => {
    if (buf.length) out.push(`<p>${inline(buf.join(lang === 'zh' ? '' : ' '))}</p>`), buf = [];
    if (list.length) out.push(`<ul class="speech-list">${list.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`), list = [];
    if (tab.length) {
      const rows = tab.map(r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      const body = rows.filter((r, i) => !(i === 1 && r.every(c => /^:?-+:?$/.test(c))));
      out.push(`<div class="table-wrap"><table><thead><tr>${body[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); tab = [];
    }
  };
  // 说话人切换时另起一段
  s = s.replace(/([^\n])\s*(\*\*(?:学生提问|学生|讲者|主持人|观众|Student|Speaker|Host|Audience|Andrew Ng|Diyi Yang|Michael Ryan|John Yang|Alex Shaw|Ryan Marten|Carlos Jimenez|Alexander Wettig)[^*]{0,12}[：:]\*\*)/g, '$1\n\u0003$2');
  for (const l of s.split('\n')) {
    let t = l.trim(); if (!t) continue;
    if (t[0] === '\u0003') { flush(); t = t.slice(1); }
    if (/^- /.test(t)) { if (buf.length || tab.length) flush(); list.push(t.slice(2)); }
    else if (/^\|.*\|$/.test(t)) { if (buf.length || list.length) flush(); tab.push(t); }
    else { if (list.length || tab.length) flush(); buf.push(t); }
  }
  flush();
  return `<div ${a}>${out.join('')}</div>`;
}
const bi = (zh, en, tag = 'span') => `<${tag} class="zh" lang="zh-CN">${zh}</${tag}><${tag} class="en" lang="en">${en}</${tag}>`;

function check(n, L) {
  const E = [...L.err], Wn = [], S = `assets/slides/l${pad(n)}`;
  for (const k of ['title-zh', 'title-en', 'speaker', 'tldr-zh', 'tldr-en']) if (!L.head[k]) E.push('缺少文件头 ' + k);
  const total = lectures.find(x => x.n === n).pages || 0;
  const used = new Map(), paras = [];
  for (const s of L.sections) {
    if (!s.items.some(i => i.type === 'p')) E.push(`${s.at} 小节没有段落`);
    if (!s.items.some(i => i.type === 'note')) Wn.push(`${s.at} 小节「${s.zh}」没有笔者注`);
    for (const it of s.items) {
      if (it.type === 'p') { paras.push(it); for (const k of ['zh', 'en']) if (!it[k]?.trim()) E.push(`${it.at} 缺少 ${k}`); }
      if (it.type === 'note') for (const k of ['zh', 'en']) if (!it[k]?.trim()) E.push(`${it.at} 笔者注缺少 ${k}`);
      if (it.type === 'slide') for (const x of it.nums) { if (!x || x > total) E.push(`${it.at} 课件页 ${x} 不存在`); if (used.has(x)) Wn.push(`${it.at} 课件页 ${x} 重复使用`); used.set(x, 1); if (!fs.existsSync(path.join(ROOT, S, String(x).padStart(3, '0') + '.webp'))) E.push(`${it.at} 缺少图片文件 ${S}/${String(x).padStart(3, '0')}.webp`); }
      if (it.type === 'cell') for (const x of it.nums) if (!L.cells[x]) E.push(`${it.at} 演示单元 ${x} 不存在`);
      if (it.type === 'shot') for (const x of it.nums) if (!fs.existsSync(path.join(ROOT, `assets/frames/l${pad(n)}-t${x}.webp`))) E.push(`${it.at} 没有 ${mmss(x)} 的截图`);
      if (it.type === 'frame') for (const x of it.nums) if (![1, 2, 3].includes(x)) E.push(`${it.at} 课堂画面只有 1–3`);
      const all = (it.zh || '') + (it.en || '');
      if (/[\uac00-\ud7af]/.test(all)) E.push(`${it.at} 含韩文`);
      if (it.zh && !/[\u4e00-\u9fff]/.test(it.zh)) E.push(`${it.at} zh 没有中文`);
      if (it.en && /[\u4e00-\u9fff]/.test(it.en)) Wn.push(`${it.at} en 含中文`);
    }
  }
  const caps = L.head['en-source'] === 'captions';
  if (caps && process.env.KO_DIR) {
    const f = path.join(process.env.KO_DIR, 'l' + pad(n), 'en_full.txt'), norm = s => s.replace(/\s+/g, ' ').trim();
    const a = norm(paras.map(p => p.en).join(' ')).split(' '), b = norm(fs.readFileSync(f, 'utf8')).split(' ');
    const k = b.findIndex((w, i) => w !== a[i]);
    if (k >= 0 || a.length !== b.length) E.push(`英文原字幕与来源不一致，首处差异在第 ${k} 词: 笔记「${a.slice(Math.max(0, k - 4), k + 8).join(' ')}」 来源「${b.slice(Math.max(0, k - 4), k + 8).join(' ')}」`);
  }
  const om = new Set(); for (const m of (L.head['omit-slides'] || '').replace(/[（(][^）)]*[）)]/g, '').matchAll(/(\d+)(?:\s*[-–]\s*(\d+))?/g)) for (let i = +m[1]; i <= +(m[2] || m[1]); i++) om.add(i);
  const miss = []; for (let i = 1; i <= total; i++) if (!used.has(i) && !om.has(i)) miss.push(i);
  if (miss.length) E.push('既未使用也未列入 omit-slides 的课件页: ' + miss.join(','));
  for (let i = 1; i < paras.length; i++) if (paras[i].t <= paras[i - 1].t) E.push(`${paras[i].at} 时间码未递增`);
  if (process.env.KO_DIR) {
    const ko = fs.readFileSync(path.join(process.env.KO_DIR, 'l' + pad(n), 'ko.txt'), 'utf8').split('\n').map(l => l.match(/^\[(\d+:\d\d)\|(\d+)\] (.*)$/)).filter(Boolean).map(m => ({ t: +m[2], x: m[3] }));
    const set = new Set(ko.map(k => k.t));
    for (const p of paras) if (!set.has(p.t)) E.push(`${p.at} 时间码 ${mmss(p.t)} 不在底稿中`);
    let bad = 0;
    for (let i = 0; i < paras.length; i++) {
      const a = paras[i].t, b = paras[i + 1]?.t ?? 1e9, src = ko.filter(k => k.t >= a && k.t < b).map(k => k.x).join('');
      const r = (paras[i].zh || '').length / Math.max(1, src.length), w = (paras[i].en || '').split(/\s+/).length / Math.max(1, src.length);
      if (src.length > 80 && r < 0.5) { bad++; Wn.push(`${paras[i].at} 中文偏短（${(paras[i].zh || '').length} 字 / 底稿 ${src.length} 字符，比例 ${r.toFixed(2)}），检查是否漏内容`); }
      if (!caps && src.length > 80 && w < 0.22) Wn.push(`${paras[i].at} 英文偏短（比例 ${w.toFixed(2)}）`);
      if (src.length > 900) Wn.push(`${paras[i].at} 一段覆盖了 ${src.length} 字符，考虑拆分`);
    }
    if (ko.length && paras.length && paras[0].t > ko[0].t) E.push('开头没有覆盖');
    Wn.unshift(`统计: ${L.sections.length} 节, ${paras.length} 段, 中文 ${paras.reduce((s, p) => s + (p.zh || '').length, 0)} 字, 英文 ${paras.reduce((s, p) => s + (p.en || '').split(/\s+/).length, 0)} 词, 底稿 ${ko.reduce((s, k) => s + k.x.length, 0)} 字符, 课件 ${used.size}/${total} 页, 底稿最后时间 ${mmss(ko.at(-1)?.t || 0)}, 笔记最后时间 ${mmss(paras.at(-1)?.t || 0)}`);
  }
  if (L.takeaways.length < 5) E.push('takeaways 少于 5 条'); if (L.glossary.length < 8) E.push('glossary 少于 8 条'); if (!L.sources.length) Wn.push('没有 sources');
  return { E, Wn };
}

function page(n, L, have) {
  const M = lectures.find(x => x.n === n), yt = `https://www.youtube.com/watch?v=${M.video}`;
  const img = (kind, x) => {
    const slide = kind === 'slide', shot = kind === 'shot', src = shot ? `assets/frames/l${pad(n)}-t${x}.webp` : slide ? `assets/slides/l${pad(n)}/${String(x).padStart(3, '0')}.webp` : `assets/frames/l${pad(n)}-${x}.webp`;
    const alt = shot ? `Lecture ${n} · Video ${mmss(x)}` : slide ? `Lecture ${n} · Slide ${x}` : `Lecture ${n} · Classroom frame ${x}`;
    const cap = shot ? `${bi('录像截图', 'Video frame')}<a href="${yt}&t=${x}s" target="_blank" rel="noopener noreferrer">▶ ${mmss(x)}</a>` : slide ? bi(`课件第 ${x} 页`, `Slide ${x}`) + (M.slides ? `<a href="${M.slides}#page=${x}" target="_blank" rel="noopener noreferrer">PDF ↗</a>` : '')
      : bi('课堂画面（YouTube 公开缩略图，时间点未知）', 'Classroom frame (public YouTube thumbnail, exact time unknown)');
    return `<figure class="slide-figure"><button type="button" class="slide-trigger" aria-label="放大 / Enlarge"><img loading="lazy" decoding="async" width="${slide ? 1440 : 1280}" height="${slide ? 810 : 720}" src="${src}" alt="${alt}"></button><figcaption>${cap}</figcaption></figure>`;
  };
  const caps = L.head['en-source'] === 'captions';
  const cell = (c, x, fold) => {
    const clip = c.out.split('\n'), long = clip.length > 16 || c.out.length > 1500;
    const pre = `<pre><code>${esc(c.out)}</code></pre>`;
    const label = `${bi(fold ? '展开可复制的代码与完整输出' : '课堂演示代码与输出', fold ? 'Show copyable code and full output' : 'Demo code and output')} · cell ${x}`;
    return `${fold ? `<details class="demo"><summary class="demo-label">${label}</summary>` : `<div class="demo"><div class="demo-label">${label}</div>`}<pre><code>${esc(c.code)}</code></pre>${c.img ? `<div class="demo-img"><img loading="lazy" src="${c.img}" width="${c.size[0]}" height="${c.size[1]}" alt="Cell ${x} output"></div>` : c.out ? (long ? `<details><summary>${bi(`展开输出（${clip.length} 行）`, `Show output (${clip.length} lines)`)}</summary>${pre}</details>` : pre.replace('<pre>', '<pre class="out">')) : ''}</${fold ? 'details' : 'div'}>`;
  };
  const starts = L.sections.map(s => s.items.find(i => i.type === 'p')?.t ?? 0);
  const end = secs(M.end);
  const N = L.sections.length;
  const secHtml = L.sections.map((s, i) => {
    const a = starts[i], b = starts[i + 1] ?? end;
    const body = s.items.map((it, i) => {
      if (['slide', 'frame', 'shot'].includes(it.type)) return `<div class="slides${it.nums.length > 1 ? ' multi' : ''}">${it.nums.map(x => img(it.type, x)).join('')}</div>`;
      if (it.type === 'note') return `<aside class="note"><div class="note-label">${bi('笔者注', 'EDITORIAL NOTE')}</div>${block(it.zh, 'zh')}${block(it.en, 'en')}</aside>`;
      if (it.type === 'cell') return it.nums.map(x => cell(L.cells[x], x, s.items[i - 1]?.type === 'slide')).join('');
      const tm = `<a class="paragraph-time" href="${yt}&t=${it.t}s" target="_blank" rel="noopener noreferrer">${mmss(it.t)}</a>`;
      return `<div class="speech-row" id="t${it.t}">${['zh', 'en'].map(l => (l === 'en' && caps ? `<div class="en sp" lang="en"><p>${esc(it.en)}</p></div>` : block(it[l], l, 'sp')).replace(/^(<div [^>]*>)/, '$1' + tm)).join('')}</div>`;
    }).join('\n');
    return `<section class="chapter" id="s${i + 1}"><span class="number">${pad(i + 1)} / ${pad(N)}</span><h2 class="pair-title">${bi(inline(s.zh), inline(s.en))}</h2><div class="section-meta"><a href="${yt}&t=${a}s" target="_blank" rel="noopener noreferrer">▶ ${mmss(a)}–${mmss(b)}</a></div>${body}</section>`;
  }).join('\n');
  const idx = have.indexOf(n), prev = have[idx - 1], next = have[idx + 1];
  const file = k => `cs329z_lecture${pad(k)}.html`, meta = k => lectures.find(x => x.n === k);
  const nav = `<div class="nav-lectures">${prev ? `<a href="${file(prev)}" title="${esc(meta(prev).zh)}">← <span>${pad(prev)}</span></a>` : ''}<a class="all" href="./index.html#lessons">${bi('目录', 'Index')}</a>${next ? `<a href="${file(next)}" title="${esc(meta(next).zh)}"><span>${pad(next)}</span> →</a>` : ''}</div>`;
  const pager = `<nav class="pager" aria-label="上一讲 / 下一讲">${prev ? `<a class="prev" href="${file(prev)}"><small>${bi('← 上一讲', '← Previous')}</small>${pad(prev)} · ${bi(meta(prev).zh, meta(prev).en)}</a>` : ''}${next ? `<a class="next" href="${file(next)}"><small>${bi('下一讲 →', 'Next →')}</small>${pad(next)} · ${bi(meta(next).zh, meta(next).en)}</a>` : ''}</nav>`;
  const link = (t, u) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`;
  const seen = new Set(M.readings.map(r => r.u));
  const sources = `<ul class="sources">${link(`Lecture ${n} video · Stanford Online`, yt)}${M.slides ? link(`Lecture ${n} slides (PDF)`, M.slides) : ''}${M.code ? link('Lecture code', M.code) : ''}${link('CS329Z course site', 'https://cs329z.stanford.edu/')}
${M.readings.length ? `<li class="group-label">${bi('官方阅读材料', 'Assigned readings')}</li>${M.readings.map(r => link(r.t + (r.extra ? ' (additional)' : ''), r.u)).join('')}` : ''}
${L.sources.some(s => !seen.has(s[1])) ? `<li class="group-label">${bi('笔者注引用', 'Cited in the notes')}</li>${L.sources.filter(s => !seen.has(s[1])).map(s => link(s[0], s[1])).join('')}` : ''}</ul>`;
  const tzh = L.head['title-zh'], ten = L.head['title-en'];
  return `<!doctype html>
<html lang="zh-CN" data-lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<meta name="description" content="Stanford CS329Z Fall 2026 第 ${n} 讲图文学习笔记：${esc(tzh)}"><meta property="og:title" content="CS329Z 第 ${n} 讲 · ${esc(tzh)}"><meta property="og:url" content="${SITE}${file(n)}">
<title>CS329Z 第 ${n} 讲 · ${esc(tzh)}</title>
<script>(()=>{const q=new URLSearchParams(location.search).get('lang'),v=['zh','en','bi'];let s;try{s=localStorage.getItem('cs329z-lang')}catch{}document.documentElement.dataset.lang=v.includes(q)?q:(v.includes(s)?s:'zh')})();</script>
<link rel="stylesheet" href="assets/katex/katex.min.css"><link rel="stylesheet" href="assets/lecture.css"></head>
<body><header class="topbar"><a class="brand" href="./index.html">CS329Z<small>STANFORD · FALL 2026</small></a>${nav}<div class="toplinks"><a href="#takeaways">${bi('核心要点', 'Key takeaways')}</a><a href="#glossary">${bi('术语表', 'Glossary')}</a><button type="button" class="nav-toggle" aria-label="目录 / Contents" aria-expanded="false">☰</button><div class="language-switch" role="group" aria-label="语言 / Language"><button type="button" data-set-lang="zh" aria-pressed="false">中文</button><button type="button" data-set-lang="en" aria-pressed="false">English</button><button type="button" data-set-lang="bi" aria-pressed="false">对照</button></div></div></header>
<div class="layout"><nav class="sidebar" aria-label="时间戳目录 / Timestamped contents"><div class="toc-title">${bi('本讲目录', 'CONTENTS')}</div><ol class="toc">${L.sections.map((s, i) => `<li><a href="#s${i + 1}"><time>${mmss(starts[i])}</time>${bi(inline(s.zh), inline(s.en))}</a></li>`).join('')}</ol></nav>
<main class="main" id="top"><header class="hero"><div class="kicker">Engineering AI Agents · Lecture ${n}</div><h1 class="pair-title">${bi(inline(tzh), inline(ten))}</h1>
<div class="meta"><span>${esc(L.head.speaker)}</span><span>${M.date}</span><span>${bi(`${N} 节`, `${N} sections`)}</span><span>${bi(`录像 ${M.end}`, `Video ${M.end}`)}</span><span><a href="${yt}" target="_blank" rel="noopener noreferrer">${bi('录像', 'Video')} ↗</a></span>${M.slides ? `<span><a href="${M.slides}" target="_blank" rel="noopener noreferrer">${bi('课件 PDF', 'Slides PDF')} ↗</a></span>` : ''}</div>
<div class="tldr">${block(L.head['tldr-zh'], 'zh').replace(/^<div class="zh /, '<div class="zh ')}${block(L.head['tldr-en'], 'en')}</div>
<div class="intro">${bi('正文按课堂顺序逐段转述讲解与问答，去掉了口头语和重复。金色框是笔者注，不属于讲者原话。点时间码可跳回录像核对，点图片可放大。', 'The text follows the lecture paragraph by paragraph, with filler removed. Gold boxes are editorial notes, not the speaker’s words. Timestamps jump to the video; click an image to enlarge it.', 'p')}${caps ? bi('英文栏是官方英文字幕原文，保留口误和识别错误；中文据此译写，更正写在笔者注里。', 'The English column is the official captions verbatim, slips and caption errors included. The Chinese follows it; corrections appear in the notes.', 'p') : bi('本讲没有找到英文原字幕。讲解依据社区整理的韩文字幕与官方材料互相核对写成，英文栏是转述。引用讲者原话前请回看录像。', 'No English captions were available for this lecture. It was written from community Korean subtitles checked against official material, and the English column is a restatement. Check the video before quoting the speaker.', 'p')}</div><p class="key-hint">${bi('快捷键：<kbd>J</kbd> / <kbd>K</kbd> 下一节、上一节，<kbd>←</kbd> / <kbd>→</kbd> 上一讲、下一讲', 'Shortcuts: <kbd>J</kbd> / <kbd>K</kbd> next or previous section, <kbd>←</kbd> / <kbd>→</kbd> previous or next lecture')}</p></header>
${secHtml}
<section class="tail" id="takeaways"><h2 class="pair-title">${bi('本讲核心要点', 'Key takeaways')}</h2><ol class="takeaways">${L.takeaways.map(t => `<li>${bi(inline(t[0]), inline(t[1] || ''))}</li>`).join('')}</ol></section>
<section class="tail" id="glossary"><h2 class="pair-title">${bi('中英术语对照表', 'Bilingual glossary')}</h2><table class="glossary"><thead><tr><th>${bi('中文', 'Chinese')}</th><th>English</th><th>${bi('缩写', 'Abbreviation')}</th></tr></thead><tbody>${L.glossary.map(g => `<tr><td lang="zh-CN">${inline(g[0])}</td><td lang="en">${inline(g[1])}</td><td>${inline(g[2] || '—')}</td></tr>`).join('')}</tbody></table></section>
<section class="tail" id="sources"><h2 class="pair-title">${bi('材料与参考', 'Sources and references')}</h2>${sources}${pager}
<p class="footnote">${bi('本页为辅助学习的转述与解读，不是 Stanford 官方讲义。课件与视频内容归原作者所有。', 'A study aid, not official Stanford notes. Slides and video belong to their original authors.')} ${bi('字幕时间轴与韩文译文来自', 'Subtitle timing and Korean text from')} <a href="https://github.com/lpaiu-cs/stanford-korean-subtitles" target="_blank" rel="noopener noreferrer">lpaiu-cs/stanford-korean-subtitles</a> (MIT)。${caps ? ([15, 16, 18, 19].includes(n) ? bi('英文字幕取自 Stanford Online 发布的 YouTube 录像。', 'English captions from the Stanford Online YouTube video.') : `${bi('英文字幕由 Stanford Online 发布，文本取自', 'English captions by Stanford Online, via')} <a href="https://github.com/christpor/stanford-cs329z-agent-course" target="_blank" rel="noopener noreferrer">christpor/stanford-cs329z-agent-course</a>。`) : ''}${Object.keys(L.cells).length ? `${bi('演示代码来自', 'Demo code from')} <a href="https://github.com/cs329z/lecture5-frameworks" target="_blank" rel="noopener noreferrer">cs329z/lecture5-frameworks</a> (MIT, © 2026 cs329z)。` : ''}</p></section></main></div>
<a class="backtop" href="#top" aria-label="回到顶部 / Back to top">↑</a><dialog id="image-dialog"><div class="dialogbar"><span class="zoom-label"></span><button type="button">✕</button></div><img alt=""></dialog><script src="assets/lecture.js"></script></body></html>
`;
}

function indexPage(have, all) {
  const tpl = fs.readFileSync(path.join(ROOT, 'tools/index.template.html'), 'utf8');
  const groups = [...new Set(lectures.map(l => l.group))].map(g => {
    const [zh, en] = g.split('|');
    return `<div class="group"><h3>${zh} <span lang="en">${en}</span></h3><ol>${lectures.filter(l => l.group === g).map(l => have.includes(l.n)
      ? `<li><a class="lesson" href="./cs329z_lecture${pad(l.n)}.html"><span class="number">${pad(l.n)}</span><span><strong>${esc(l.zh)}</strong><small>${esc(l.sub)}</small></span><span class="read">阅读 →</span></a></li>`
      : `<li><div class="lesson todo"><span class="number">${pad(l.n)}</span><span><strong>${esc(l.zh)}</strong><small>笔记待补 · ${l.slides ? `<a href="${l.slides}">课件 PDF</a> · ` : ''}<a href="https://www.youtube.com/watch?v=${l.video}">录像</a></small></span></div></li>`).join('')}</ol></div>`;
  }).join('\n');
  return tpl.replaceAll('{{COUNT}}', have.length).replace('{{GROUPS}}', groups);
}

const arg = process.argv.slice(2);
if (arg[0] === '--check') {
  let fail = false;
  for (const a of arg.slice(1)) {
    const n = +a, L = parse(n); if (!L) { console.log(`第 ${n} 讲没有内容`); process.exit(1); }
    const r = check(n, L); mathErr = []; page(n, L, lectures.map(l => l.n)); r.E.push(...mathErr.map(x => '公式错误: ' + x));
    console.log(`== 第 ${n} 讲 ==`); r.Wn.forEach(w => console.log('警告', w)); r.E.forEach(e => console.log('错误', e)); console.log(r.E.length ? `未通过：${r.E.length} 个错误` : '通过');
    fail ||= r.E.length > 0;
  }
  process.exit(fail ? 1 : 0);
} else {
  const parsed = new Map(); for (const l of lectures) { const L = parse(l.n); if (L && L.sections.length) parsed.set(l.n, L); }
  const have = [...parsed.keys()]; let bad = 0;
  for (const [n, L] of parsed) { const { E } = check(n, L); if (E.length) { bad++; console.log(`第 ${n} 讲有 ${E.length} 个错误`); } fs.writeFileSync(path.join(ROOT, `cs329z_lecture${pad(n)}.html`), page(n, L, have)); }
  fs.writeFileSync(path.join(ROOT, 'index.html'), indexPage(have, parsed));
  console.log(`生成 ${have.length} 讲` + (mathErr.length ? `，公式错误 ${mathErr.length}` : '')); process.exit(bad || mathErr.length ? 1 : 0);
}

#!/usr/bin/env python3
"""在你自己的电脑上运行：下载英文字幕，并从录像里截取画面。

云端机器会被 YouTube 要求登录验证，所以这一步要在平时能正常看 YouTube 的电脑上做。
需要 yt-dlp 和 ffmpeg（macOS：brew install yt-dlp ffmpeg）。

  python3 tools/fetch_from_youtube.py                 # 缺英文原文的讲次：下载字幕
  python3 tools/fetch_from_youtube.py --subs 11 15    # 指定讲次的字幕
  python3 tools/fetch_from_youtube.py --frames 5 16   # 指定讲次每个小节开头截一张图
  python3 tools/fetch_from_youtube.py --frames 5 --at 10:20 25:49   # 指定时间点

结果写到 youtube/ 目录。截图只请求对应时间点附近的数据，不下载整段录像。
"""
import argparse, json, pathlib, re, subprocess, sys, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "youtube"
LECTURES = {x["n"]: x for x in json.loads((ROOT / "content/lectures.json").read_text("utf-8"))}


def seconds(t):
    return sum(int(p) * 60 ** i for i, p in enumerate(reversed(t.split(":"))))


def notes(n):
    return [p.read_text("utf-8") for p in sorted((ROOT / f"content/l{n:02d}").glob("*.md"))]


def needs_captions(n):
    return not any("en-source: captions" in t for t in notes(n))


def section_starts(n):
    out = []
    for text in notes(n):
        for part in re.split(r"^## ", text, flags=re.M)[1:]:
            m = re.search(r"^@\s*([\d:]+)", part, flags=re.M)
            if m:
                out.append(seconds(m[1]))
    return out


def subs(n):
    url = "https://www.youtube.com/watch?v=" + LECTURES[n]["video"]
    r = subprocess.run(["yt-dlp", "--skip-download", "--write-subs", "--sub-langs", "en.*",
                        "--sub-format", "vtt", "-o", str(OUT / "subs" / f"l{n:02d}.%(ext)s"), url])
    return r.returncode == 0


def frames(n, times):
    url = "https://www.youtube.com/watch?v=" + LECTURES[n]["video"]
    r = subprocess.run(["yt-dlp", "-g", "-f", "bv*[height<=720][vcodec^=avc1]/bv*[height<=720]", url],
                       capture_output=True, text=True)
    if r.returncode:
        print(r.stderr.strip()[-400:])
        return False
    stream, folder, good = r.stdout.split()[0], OUT / "frames" / f"l{n:02d}", 0
    folder.mkdir(parents=True, exist_ok=True)
    for t in times:
        dst = folder / f"{t:05d}.jpg"
        if not dst.exists():
            # 往后偏 2 秒，避开小节切换的瞬间
            subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t + 2), "-i", stream,
                            "-frames:v", "1", "-q:v", "3", "-y", str(dst)])
        good += dst.exists()
    print(f"第 {n} 讲：{good}/{len(times)} 张 → {folder}")
    return good == len(times)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--subs", nargs="*", type=int, metavar="讲次")
    a.add_argument("--frames", nargs="+", type=int, metavar="讲次")
    a.add_argument("--at", nargs="+", metavar="MM:SS")
    o = a.parse_args()
    bad = [n for n in (o.subs or []) + (o.frames or []) if n not in LECTURES]
    if bad:
        a.error(f"没有这些讲次: {bad}")
    if o.at and len(o.frames or []) != 1:
        a.error("--at 要和单独一讲的 --frames 一起用")
    (OUT / "subs").mkdir(parents=True, exist_ok=True)
    failed = []
    if o.subs is not None or not o.frames:
        for n in o.subs or [n for n in LECTURES if needs_captions(n)]:
            if not subs(n):
                failed.append(f"字幕 {n}")
            time.sleep(3)
    for n in o.frames or []:
        times = [seconds(t) for t in o.at] if o.at else section_starts(n)
        if not times:
            print(f"第 {n} 讲还没有笔记，请用 --at 指定时间点")
            failed.append(f"截图 {n}")
        elif not frames(n, times):
            failed.append(f"截图 {n}")
    if failed:
        sys.exit("未完成: " + "、".join(failed))


if __name__ == "__main__":
    main()

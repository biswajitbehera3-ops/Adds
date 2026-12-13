#!/usr/bin/env python3
"""Pacing of a reference video: cut times, average shot length, cuts per minute, longest holds.

    python3 -I scripts/cut_stats.py <video> [--threshold 0.3] [--tsv out.tsv]

Uses ffmpeg scene detection (select='gt(scene,T)'). 0.3 suits graphics-heavy explainers; use 0.2 for
studio angle changes on dark sets (Raj Shamani-style), 0.4 for noisy handheld footage.
"""
import argparse, re, statistics, subprocess, sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--threshold", type=float, default=0.3)
    ap.add_argument("--tsv")
    a = ap.parse_args()

    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video]).decode().strip())
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", a.video, "-an", "-vf", f"select='gt(scene,{a.threshold})',showinfo",
         "-f", "null", "-"], capture_output=True, text=True)
    cuts = [float(m) for m in re.findall(r"pts_time:([0-9.]+)", p.stderr)]
    bounds = [0.0] + cuts + [dur]
    shots = [b - a_ for a_, b in zip(bounds, bounds[1:]) if b - a_ > 0.04]
    if not shots:
        sys.exit("no shots found")
    longest = sorted(((b - a_, a_) for a_, b in zip(bounds, bounds[1:])), reverse=True)[:5]
    print(f"duration      {dur:8.1f} s")
    print(f"cuts          {len(cuts):8d}")
    print(f"avg shot      {statistics.mean(shots):8.2f} s")
    print(f"median shot   {statistics.median(shots):8.2f} s")
    print(f"cuts/minute   {len(cuts) / (dur / 60):8.1f}")
    print("longest holds " + ", ".join(f"{d:.1f}s @ {int(s // 60)}:{s % 60:04.1f}" for d, s in longest))
    if a.tsv:
        with open(a.tsv, "w") as f:
            f.write("cut\ttime_s\n")
            for i, c in enumerate(cuts):
                f.write(f"{i}\t{c:.3f}\n")


if __name__ == "__main__":
    main()

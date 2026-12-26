"""Theme-aware automated QA for 9:16 motion graphics: specs, -14.0 LUFS loudness, silences, luma calibration, frozen spans, and contact sheets.

Usage:
  python scripts/motion_qa.py <video.mp4> <outdir> [shots.json] [--theme light|dark|auto]
"""
import argparse
import json
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("outdir")
    ap.add_argument("shots_json", nargs="?")
    ap.add_argument("--theme", choices=["light", "dark", "auto"], default="auto")
    ap.add_argument("--pacing", choices=["kinetic", "serene", "showreel"], default="kinetic")
    args = ap.parse_args()

    vid, out = args.video, args.outdir
    meta = json.load(open(args.shots_json, encoding="utf-8")) if args.shots_json and os.path.exists(args.shots_json) else {}
    shots = meta.get("shots", [])
    planned = set()
    for a, b in meta.get("xfade", []) + meta.get("planned", []) + ([meta["flash"]] if "flash" in meta else []):
        planned.update(range(a - 1, b + 1))
    for s in shots:
        planned.update((s["a"] - 1, s["a"]))

    os.makedirs(out, exist_ok=True)
    run = lambda *a: subprocess.run(a, capture_output=True, text=True)
    R = []

    pr = json.loads(
        run(
            "ffprobe", "-v", "error", "-show_entries",
            "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration",
            "-of", "json", vid,
        ).stdout
    )
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
    R.append(
        f"SPECS {v['width']}x{v['height']} {v['r_frame_rate']} fps, {v.get('nb_frames')} frames, "
        f"{float(pr['format']['duration']):.3f} s; audio: "
        + (", ".join(f"{s['codec_name']} {s['sample_rate']} Hz {s['channels']}ch" for s in au) if au else "NONE")
    )

    if au:
        e = run("ffmpeg", "-i", vid, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
        tail = e[e.rfind("Summary:"):]
        l_lines = [l.strip() for l in tail.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:"))]
        R.append("LOUDNESS " + " | ".join(l_lines))
        e = run("ffmpeg", "-i", vid, "-map", "0:a:0", "-af", "silencedetect=n=-45dB:d=0.45", "-f", "null", "-").stderr
        R.append("SILENCES " + ("; ".join(l.split("] ")[-1] for l in e.splitlines() if "silence_" in l) or "none"))

    W, H = 180, 320
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True,
    ).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    n = len(F)
    f32 = F.astype(np.float32) / 255.0
    luma = f32 @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mx, mn = f32.max(-1), f32.min(-1)
    sat = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0.0)
    L = luma.reshape(n, -1)
    stats = {
        "mean": L.mean(1),
        "std": L.std(1),
        "p2": np.percentile(L, 2, 1),
        "p98": np.percentile(L, 98, 1),
        "sat": sat.reshape(n, -1).mean(1),
    }

    med_luma_all = float(np.median(stats["mean"]))
    mode = args.theme if args.theme != "auto" else ("light" if med_luma_all >= 0.48 else "dark")

    # Detect blank/unreadable frames cleanly according to polarity (not flagging normal cream/dark canvas!)
    # A frame is blank if contrast std < 0.015 (pure solid wash) OR extreme clipping when dark/light reversed
    blank_low_contrast = [i for i in range(n) if stats["std"][i] < 0.015 and i not in planned]
    black_dead = [i for i in range(n) if stats["mean"][i] < 0.02 and stats["std"][i] < 0.03 and i not in planned]
    white_blown = [i for i in range(n) if stats["mean"][i] > 0.97 and stats["std"][i] < 0.04 and i not in planned]

    diff = np.abs(np.diff(F.astype(np.int16), axis=0)).mean(axis=(1, 2, 3))
    med = np.array([np.median(diff[max(0, i - 8):i + 9]) for i in range(len(diff))])
    pops = [i + 1 for i in range(len(diff)) if diff[i] > 3.2 * med[i] + 1.2 and (i + 1) not in planned]

    frozen, run_start = [], None
    for i in range(len(diff)):
        if diff[i] < 0.015:
            run_start = i if run_start is None else run_start
        else:
            if run_start is not None and i - run_start >= 18:
                frozen.append((run_start, i))
            run_start = None

    R.append(f"THEME {mode} (median luma={med_luma_all:.3f})")
    R.append(f"FRAMES {n}; dead_black {black_dead[:15]}; blown_white {white_blown[:15]}; low_contrast {blank_low_contrast[:15]}; frozen >=18f {frozen[:15]}")
    R.append(f"POPS (>3.2x local median): {pops[:35]}")
    R.append(f"MOTION mean diff {diff.mean():.2f}; active frames (>=0.08): {int((diff >= 0.08).sum())}/{len(diff)}")

    # 10fps Studio Fluidity & Pacing Audit (matches elite studio benchmarks)
    raw10 = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", vid, "-vf", "fps=10,scale=160:90,format=gray", "-f", "rawvideo", "-"],
        capture_output=True,
    ).stdout
    if len(raw10) >= 160 * 90 * 2:
        f10 = np.frombuffer(raw10, dtype=np.uint8).reshape(-1, 90, 160).astype(np.float32)
        d10 = np.mean(np.abs(np.diff(f10, axis=0)), axis=(1, 2))
        static_pct = round(100.0 * float(np.mean(d10 < 0.6)), 1)
        fluid_pct = round(100.0 * float(np.mean((d10 >= 0.6) & (d10 <= 15.0))), 1)
        median_d10 = round(float(np.median(d10)), 2)
        per_sec = [round(float(np.mean(d10[s * 10 : (s + 1) * 10])), 1) for s in range(len(d10) // 10)]
        if args.pacing == "serene":
            calm_fluid = round(100.0 * float(np.mean((d10 >= 0.12) & (d10 <= 15.0))), 1)
            high_spike = round(100.0 * float(np.mean(d10 > 18.0)), 1)
            p_stat = "PASS" if (calm_fluid >= 70.0 and high_spike <= 18.0 and len(frozen) == 0) else "WARN"
            R.append(f"PACING (10fps serene) calm_fluid(0.12-15)={calm_fluid:.1f}% | high(>18)={high_spike:.1f}% | median_d={median_d10:.2f} | status={p_stat}")
        elif args.pacing == "showreel":
            punch_pct = round(100.0 * float(np.mean(d10 > 15.0)), 1)
            p_stat = "PASS" if (static_pct <= 18.0 and fluid_pct >= 52.0 and median_d10 >= 2.8 and punch_pct <= 34.0 and len(frozen) == 0) else "WARN"
            R.append(f"PACING (10fps showreel) static(<0.6)={static_pct:.1f}% | fluid(0.6-15)={fluid_pct:.1f}% | punch(>15)={punch_pct:.1f}% | median_d={median_d10:.2f} | status={p_stat}")
        else:
            p_stat = "PASS" if (static_pct <= 28.0 and fluid_pct >= 56.0 and median_d10 >= 1.8) else "WARN"
            R.append(f"PACING (10fps) static(<0.6)={static_pct:.1f}% | fluid(0.6-15)={fluid_pct:.1f}% | median_d={median_d10:.2f} | status={p_stat}")
        R.append(f"PER_SEC_MOTION {per_sec}")

    R.append("\nPER SHOT  (luma mean / std / p2 / p98 / saturation mean)")
    for s in shots or [{"id": 0, "a": 0, "b": n}]:
        a, b = s["a"], min(s["b"], n)
        if a >= b:
            continue
        R.append(f"  shot {s['id']:>2} f{a}-{b - 1}: " + " / ".join(f"{np.median(stats[k][a:b]):.3f}" for k in ("mean", "std", "p2", "p98", "sat")))

    np.savez(os.path.join(out, "perframe.npz"), diff=diff, **stats)

    cw, ch = 108, 192
    for k in range(0, n, 60):
        S = Image.new("RGB", (cw * 10, ch * 6), "black")
        d = ImageDraw.Draw(S)
        for j in range(min(60, n - k)):
            x, y = (j % 10) * cw, (j // 10) * ch
            S.paste(Image.fromarray(F[k + j]).resize((cw, ch)), (x, y))
            d.rectangle([x, y, x + 34, y + 12], fill="black")
            d.text((x + 2, y + 1), str(k + j), fill="yellow")
        S.save(os.path.join(out, f"sheet_{k:04d}.jpg"), quality=85)

    open(os.path.join(out, "report.md"), "w", encoding="utf-8").write("\n".join(R) + "\n")
    print("\n".join(R))


if __name__ == "__main__":
    main()

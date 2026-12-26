"""Sculptural Studio Audio Mastering Engine v14.5 for Motion Graphics.

Combines a REAL custom/licensed music track with:
- Broadcast mastering EQ (mud cut, vocal/synth presence lift, silky studio air shelf)
- Automated time-varying low-pass filter sweeps (opening intros, underwater portal dips, outro breaks)
- Pro trailer vacuum mute pockets (e.g., 0.09s pre-drop breath before kick impact)
- Outro reverb throw + optional key-matched delicate harmonic glass resolve chord
- Unique, non-repetitive real recorded SFX events (strict anti-repetition audit)
- Broadband foley_bus (42 Hz - 16.5 kHz) with stereo imaging & BS.1770-4 mastering (-14.2 LUFS / <= -1.2 dBTP)
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any

import numpy as np
from scipy import ndimage, signal

SCRIPT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPT_DIR))
import dsp  # noqa: E402


DEFAULT_SFX_DIRS = [
    SCRIPT_DIR.parent / "assets" / "sfx",
    Path.cwd() / "assets" / "sfx",
]

NOTE_MAP = {
    "C": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3, "E": 4,
    "F": 5, "F#": 6, "GB": 6, "G": 7, "G#": 8, "AB": 8, "A": 9,
    "A#": 10, "BB": 10, "B": 11,
}


def note_to_hz(name: str) -> float:
    s = name.strip().upper()
    if len(s) >= 2 and s[1] in ("#", "B"):
        pc, octave = s[:2], int(s[2:])
    else:
        pc, octave = s[:1], int(s[1:])
    midi = (octave + 1) * 12 + NOTE_MAP[pc]
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def find_sfx_file(name: str, extra_dir: Path | None = None) -> Path:
    p = Path(name)
    if p.exists():
        return p
    search = ([extra_dir] if extra_dir else []) + DEFAULT_SFX_DIRS
    for d in search:
        cand = d / name
        if cand.exists():
            return cand
        for ext in (".mp3", ".ogg", ".wav", ".m4a"):
            c2 = d / f"{name}{ext}"
            if c2.exists():
                return c2
    raise FileNotFoundError(f"SFX file not found: {name} (searched {search})")


def decode_audio(path: Path, start: float = 0.0, duration: float | None = None) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error"]
    if start > 0:
        cmd += ["-ss", f"{start:.4f}"]
    cmd += ["-i", str(path)]
    if duration is not None:
        cmd += ["-t", f"{duration:.4f}"]
    cmd += ["-f", "f32le", "-ar", str(dsp.SR), "-ac", "2", "-"]
    raw = subprocess.check_output(cmd)
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).T.astype(np.float64)


def pitch_shift_simple(x: np.ndarray, semitones: float) -> np.ndarray:
    if abs(semitones) < 1e-3:
        return x
    ratio = 2.0 ** (semitones / 12.0)
    n_in = x.shape[1]
    n_out = max(16, int(round(n_in / ratio)))
    idx = np.linspace(0, n_in - 1, n_out)
    xp = np.arange(n_in, dtype=np.float64)
    out = np.empty((x.shape[0], n_out), dtype=np.float64)
    for ch in range(x.shape[0]):
        out[ch] = np.interp(idx, xp, x[ch])
    return out


def pan_stereo(x: np.ndarray, pan: float) -> np.ndarray:
    p = float(np.clip(pan, -1.0, 1.0))
    mono = 0.5 * (x[0] + x[1])
    w = 0.5 * (x[0] - x[1])
    th = (p + 1.0) * np.pi / 4.0
    gl = np.cos(th) * np.sqrt(2.0)
    gr = np.sin(th) * np.sqrt(2.0)
    return np.stack([mono * gl + w * 0.55, mono * gr - w * 0.55])


def apply_dynamic_lpf(x: np.ndarray, zones: list[dict[str, Any]]) -> np.ndarray:
    """Smoothly crossfade wet low-pass filtered copies over [t0, t1] zones (click-free, zero artifacts)."""
    if not zones:
        return x
    n = x.shape[1]
    out = x.copy()
    for z in zones:
        t0 = float(z["t0"])
        t1 = float(z["t1"])
        f0 = float(z.get("f0", 800.0))
        f1 = float(z.get("f1", 18000.0))
        wet_mix = float(z.get("mix", 1.0))
        a = max(0, dsp.ns(t0))
        b = min(n, dsp.ns(t1))
        if b - a < 64:
            continue
        # Block-stepped log-frequency sweep across 18ms overlapped Hann grains
        seg = out[:, a:b]
        filtered = np.zeros_like(seg)
        grain = 1024
        hop = 256
        win = np.hanning(grain)
        weight = np.zeros(seg.shape[1], dtype=np.float64)
        for pos in range(0, max(1, seg.shape[1] - grain + 1), hop):
            u = pos / max(1, seg.shape[1] - grain)
            fc = f0 * ((f1 / max(f0, 40.0)) ** u)
            fc = float(np.clip(fc, 120.0, dsp.SR * 0.44))
            sos = signal.butter(3, fc, btype="lowpass", fs=dsp.SR, output="sos")
            sub = signal.sosfiltfilt(sos, seg[:, pos : pos + grain], axis=-1) if grain > 64 else seg[:, pos : pos + grain]
            filtered[:, pos : pos + grain] += sub * win[None, :]
            weight[pos : pos + grain] += win
        # Handle tail safely
        rem = weight < 1e-4
        if np.any(rem):
            filtered[:, rem] = seg[:, rem]
            weight[rem] = 1.0
        filtered /= weight[None, :]

        # Smooth entry/exit envelope so zero edge pop
        env = np.full(seg.shape[1], wet_mix, dtype=np.float64)
        fi = min(seg.shape[1] // 4, dsp.ns(float(z.get("fade_in", 0.03))))
        fo = min(seg.shape[1] // 4, dsp.ns(float(z.get("fade_out", 0.05))))
        if fi > 0:
            env[:fi] = np.linspace(0.0, wet_mix, fi)
        if fo > 0:
            env[-fo:] = np.linspace(wet_mix, 0.0, fo)
        out[:, a:b] = seg * (1.0 - env[None, :]) + filtered * env[None, :]
    return out


def apply_mute_windows(x: np.ndarray, windows: list[dict[str, Any]]) -> np.ndarray:
    """Apply tight rhythmic mute / dip pockets (e.g. 0.09s pre-drop vacuum breath)."""
    n = x.shape[1]
    gain = np.ones(n, dtype=np.float64)
    for w in windows:
        t0 = float(w["t0"])
        t1 = float(w["t1"])
        db = float(w.get("db", -18.0))
        fi = dsp.ns(float(w.get("fade_in", 0.012)))
        fo = dsp.ns(float(w.get("fade_out", 0.012)))
        a = max(0, dsp.ns(t0))
        b = min(n, dsp.ns(t1))
        if b - a < 8:
            continue
        depth = dsp.dbg(db)
        env = np.full(b - a, depth, dtype=np.float64)
        if fi > 0 and fi < b - a:
            env[:fi] = np.linspace(1.0, depth, fi)
        if fo > 0 and fo < b - a:
            env[-fo:] = np.linspace(depth, 1.0, fo)
        gain[a:b] = np.minimum(gain[a:b], env)
    return x * gain[None, :]


def synth_glass_resolve_chord(notes: list[str], dur: float = 2.15) -> np.ndarray:
    """Subtle crystalline felt-glass chord locked to the music's detected root key."""
    n = dsp.ns(dur)
    t = np.arange(n, dtype=np.float64) / dsp.SR
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)
    for i, note in enumerate(notes):
        f = note_to_hz(note)
        att = 1.0 - np.exp(-t / (0.045 + i * 0.015))
        dec = np.exp(-t / (1.05 + i * 0.14))
        # Subtle warm chorus detune + soft bell overtone
        sig = (
            0.55 * np.sin(2.0 * np.pi * f * t)
            + 0.28 * np.sin(2.0 * np.pi * (f * 1.0022) * t + 0.4)
            + 0.14 * np.sin(2.0 * np.pi * (f * 2.0) * t) * np.exp(-t / 0.55)
            + 0.06 * np.sin(2.0 * np.pi * (f * 3.0) * t) * np.exp(-t / 0.25)
        ) * att * dec
        pan_val = -0.35 + (i / max(1, len(notes) - 1)) * 0.70
        st = pan_stereo(np.stack([sig, sig]), pan_val)
        left += st[0]
        right += st[1]
    stereo = np.stack([left, right]) / max(1, len(notes) * 0.72)
    stereo = dsp.hp(stereo, 180.0, order=2)
    stereo = dsp.lp(stereo, 7200.0, order=2)
    return dsp.fades(stereo, fin=0.02, fout=0.45)


def detect_kicks_and_bpm(music: np.ndarray) -> tuple[float, list[float], list[float]]:
    mono = 0.5 * (music[0] + music[1])
    sr = dsp.SR
    b, a = signal.butter(4, 140.0, btype="low", fs=sr)
    low = signal.filtfilt(b, a, mono)
    env = ndimage.uniform_filter1d(np.abs(low), max(1, int(0.015 * sr)))
    thr = max(0.08, float(np.percentile(env, 78)) * 0.72)
    peaks, _ = signal.find_peaks(env, distance=int(0.36 * sr), height=thr, prominence=thr * 0.45)
    kicks = [round(float(pk / sr), 3) for pk in peaks]
    _, times, zxx = signal.stft(mono, fs=sr, nperseg=2048, noverlap=1536)
    mag = np.abs(zxx)
    flux = np.maximum(0.0, np.diff(mag, axis=1, prepend=mag[:, :1])).sum(axis=0)
    fps = sr / 512.0
    bpm = 120.0
    if len(kicks) >= 4:
        diffs = np.diff(kicks)
        valid = diffs[(diffs > 0.36) & (diffs < 0.78)]
        if len(valid) >= 3:
            bpm = round(60.0 / float(np.median(valid)), 2)
    smooth = ndimage.uniform_filter1d(flux, size=max(3, int(0.35 * fps)), mode="nearest")
    on_idx, _ = signal.find_peaks(flux, height=smooth * 1.35 + flux.max() * 0.08, distance=int(0.14 * fps))
    onsets = [round(float(times[i]), 3) for i in on_idx[:120]]
    return bpm, kicks, onsets


def audit_sfx_repetition(events: list[dict[str, Any]]) -> list[str]:
    counts = Counter(Path(e["file"]).name.lower() for e in events)
    warnings: list[str] = []
    for fname, cnt in sorted(counts.items()):
        if cnt > 2:
            warnings.append(f"ANTI-REPETITION WARNING: {fname} used {cnt}x (aim for <= 2x, ideally 1x unique SFX)")
    return warnings


def main() -> None:
    ap = argparse.ArgumentParser(description="Sculptural studio mastering mixer (v14.5).")
    ap.add_argument("--music", required=True)
    ap.add_argument("--start", type=float, default=0.0)
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--fade-in", type=float, default=0.05)
    ap.add_argument("--fade-out", type=float, default=0.60)
    ap.add_argument("--sub-cut", type=float, default=32.0)
    ap.add_argument("--mud-cut-db", type=float, default=-2.8)
    ap.add_argument("--presence-db", type=float, default=3.2)
    ap.add_argument("--air-db", type=float, default=3.6)
    ap.add_argument("--sfx-dir", default=None)
    ap.add_argument("--sfx-plan", default=None)
    ap.add_argument("--target-lufs", type=float, default=-14.2)
    ap.add_argument("--ceil-db", type=float, default=-1.2)
    ap.add_argument("--out", default="public/audio/mix.wav")
    ap.add_argument("--beats-out", default=None)
    args = ap.parse_args()

    music_path = Path(args.music).expanduser().resolve()
    if not music_path.exists():
        raise SystemExit(f"Music file not found: {music_path}")

    n_total = dsp.ns(args.duration)
    music = decode_audio(music_path, start=args.start, duration=args.duration + 0.15)
    music = np.pad(music, ((0, 0), (0, n_total - music.shape[1]))) if music.shape[1] < n_total else music[:, :n_total]

    # 1) Broadcast clarity EQ (de-mud + presence + silky air shelf)
    music = dsp.hp(music, args.sub_cut, order=2)
    if abs(args.mud_cut_db) > 0.05:
        music = dsp.peq(music, 235.0, args.mud_cut_db, q=0.95)
    if abs(args.presence_db) > 0.05:
        music = dsp.peq(music, 2850.0, args.presence_db, q=0.85)
    if abs(args.air_db) > 0.05:
        music = dsp.shelf(music, 8200.0, args.air_db, kind="high", q=0.707)

    # Gentle stereo widening on upper band (>260 Hz) so mix feels expansive like a flagship reel
    mid = 0.5 * (music[0] + music[1])
    side = 0.5 * (music[0] - music[1])
    side_hi = dsp.hp(side, 260.0, order=2)
    side_lo = side - side_hi
    side = side_lo + side_hi * 1.24
    music = np.stack([mid + side, mid - side])

    music = dsp.norm_to(music, -14.8, mode="integrated")
    bpm, kicks, onsets = detect_kicks_and_bpm(music)
    print(f"MUSIC  {music_path.name} [{args.start:.3f}s..{args.start + args.duration:.3f}s] | BPM={bpm} | kicks={len(kicks)}")
    if args.beats_out:
        bp = Path(args.beats_out)
        bp.parent.mkdir(parents=True, exist_ok=True)
        bp.write_text(json.dumps({"bpm": bpm, "start": args.start, "duration": args.duration, "kicks": kicks, "onsets": onsets}, indent=2), encoding="utf-8")

    plan: dict[str, Any] = {}
    if args.sfx_plan:
        loaded = json.loads(Path(args.sfx_plan).expanduser().resolve().read_text(encoding="utf-8"))
        plan = loaded if isinstance(loaded, dict) else {"events": loaded}

    # 2) Automated LPF filter sweeps + trailer mute pockets
    filter_zones = plan.get("filter_zones", [])
    if filter_zones:
        music = apply_dynamic_lpf(music, filter_zones)
    mute_windows = plan.get("mute_windows", [])
    if mute_windows:
        music = apply_mute_windows(music, mute_windows)

    # Optional outro reverb throw (freezes the cut energy into an airy club tail)
    outro_cut = plan.get("outro_break_at", None)
    tail_wet = np.zeros((2, n_total), dtype=np.float64)
    if outro_cut is not None:
        cut_idx = min(n_total - 1, max(0, dsp.ns(float(outro_cut))))
        grab_a = max(0, cut_idx - dsp.ns(0.45))
        burst = np.zeros((2, n_total), dtype=np.float64)
        burst[:, grab_a:cut_idx] = music[:, grab_a:cut_idx] * dsp.ramp(cut_idx - grab_a)[None, :]
        big_ir = dsp.make_ir(rt60=1.85, seed=202, hf=1.4, density_lp=6400)
        tail_wet = dsp.convolve_st(dsp.hp(burst, 180.0, order=2), big_ir) * 0.95
        # Drop the dry beat smoothly after outro_cut
        fade_len = min(n_total - cut_idx, dsp.ns(0.28))
        if fade_len > 0:
            music[:, cut_idx : cut_idx + fade_len] *= np.linspace(1.0, 0.0, fade_len)[None, :]
            music[:, cut_idx + fade_len :] = 0.0

    music = dsp.fades(music, fin=args.fade_in, fout=args.fade_out)

    # 3) Optional key-matched crystalline resolve chord on outro
    resolve_cfg = plan.get("resolve_chord", None)
    resolve_bus = np.zeros((2, n_total), dtype=np.float64)
    if resolve_cfg and resolve_cfg.get("notes"):
        ch = synth_glass_resolve_chord(resolve_cfg["notes"], float(resolve_cfg.get("dur", 2.15)))
        ch_ir = dsp.make_ir(rt60=1.6, seed=77, hf=1.6, density_lp=7800)
        ch = ch * 0.72 + dsp.convolve_st(ch, ch_ir) * 0.45
        dsp.place(resolve_bus, ch, float(resolve_cfg.get("t", 13.40)), gain=float(resolve_cfg.get("gain", 0.24)))

    # 4) Varied unique broadband real SFX layers
    foley = np.zeros((2, n_total), dtype=np.float64)
    duck_env = np.ones(n_total, dtype=np.float64)
    extra_dir = Path(args.sfx_dir).expanduser().resolve() if args.sfx_dir else None
    sfx_events = plan.get("events", [])
    sfx_cache: dict[Path, np.ndarray] = {}

    for ev in sfx_events:
        fp = find_sfx_file(ev["file"], extra_dir)
        if fp not in sfx_cache:
            sfx_cache[fp] = decode_audio(fp)
        clip = sfx_cache[fp].copy()

        t0 = float(ev.get("trim_start", 0.0))
        td = ev.get("trim_dur", None)
        if t0 > 0 or td is not None:
            i0 = dsp.ns(t0)
            i1 = i0 + dsp.ns(float(td)) if td is not None else clip.shape[1]
            clip = clip[:, i0 : min(clip.shape[1], i1)]

        if ev.get("reverse", False):
            clip = clip[:, ::-1].copy()

        pitch_st = float(ev.get("pitch", 0.0))
        if abs(pitch_st) > 1e-3:
            clip = pitch_shift_simple(clip, pitch_st)

        # Normalize each clip gently to peak 0.75 so gain values act consistently across Mixkit assets
        pk = float(np.max(np.abs(clip)))
        if pk > 1e-4:
            clip = clip * (0.75 / pk)

        if ev.get("hp") is not None:
            clip = dsp.hp(clip, float(ev["hp"]), order=2)
        if ev.get("lp") is not None:
            clip = dsp.lp(clip, float(ev["lp"]), order=2)

        clip = dsp.fades(clip, fin=float(ev.get("fade_in", 0.005)), fout=float(ev.get("fade_out", 0.04)))
        clip = pan_stereo(clip, float(ev.get("pan", 0.0)))
        t_at = float(ev["t"])
        dsp.place(foley, clip, t_at, gain=float(ev.get("gain", 0.35)))

        duck_db = float(ev.get("duck_db", 0.0))
        if duck_db < -0.1:
            dur_d = max(0.14, min(0.85, clip.shape[1] / dsp.SR))
            a = max(0, dsp.ns(t_at - 0.015))
            b = min(n_total, dsp.ns(t_at + dur_d))
            if b > a:
                env = np.full(b - a, dsp.dbg(duck_db), dtype=np.float64)
                ri = min((b - a) // 3, dsp.ns(0.02))
                ro = min((b - a) // 2, dsp.ns(0.18))
                if ri > 0:
                    env[:ri] = np.linspace(1.0, dsp.dbg(duck_db), ri)
                if ro > 0:
                    env[-ro:] = np.linspace(dsp.dbg(duck_db), 1.0, ro)
                duck_env[a:b] = np.minimum(duck_env[a:b], env)

    if sfx_events:
        counts = Counter(Path(e["file"]).name for e in sfx_events)
        print(f"SFX    unique={len(counts)} | total={len(sfx_events)} | " + ", ".join(f"{k}={v}x" for k, v in sorted(counts.items())))
        for w in audit_sfx_repetition(sfx_events):
            print("WARN   " + w)

    # Keep foley crisp broadband with subtle studio room glue
    foley = dsp.hp(foley, 42.0, order=2)
    foley = dsp.lp(foley, 16500.0, order=2)
    ir = dsp.make_ir(rt60=0.45, seed=19, hf=1.8, density_lp=6200)
    foley_wet = foley + 0.08 * dsp.convolve_st(foley, ir)

    mix = music * duck_env[None, :] + tail_wet + resolve_bus + foley_wet
    # Gentle analog soft-clip glue saturation (+1 dB warmth without harsh clipping)
    mix = np.tanh(mix * 1.12) / 1.12
    mix = dsp.norm_to(mix, args.target_lufs, mode="integrated")
    mix, _ = dsp.limiter(mix, ceil_db=args.ceil_db, look=0.003, rel=0.075)

    cur_lufs = dsp.integrated(mix)
    if np.isfinite(cur_lufs) and abs(cur_lufs - args.target_lufs) > 0.25:
        mix *= dsp.dbg(args.target_lufs - cur_lufs)
        mix, _ = dsp.limiter(mix, ceil_db=args.ceil_db, look=0.003, rel=0.075)

    out_path = Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    dsp.write_wav(str(out_path), mix, bits=24)

    spec = dsp.audit_commercial_audio(mix)
    print(
        f"MASTER {out_path.name} | I={dsp.integrated(mix):.2f} LUFS | TP={dsp.true_peak(mix):.2f} dBTP | "
        f"LRA={dsp.lra(mix):.2f} LU | warm={spec['warm_body_pct']}% | pres={spec['presence_pct']}% | "
        f"air={spec['harsh_air_pct']}% | cent={spec['centroid_hz']} Hz | dyn={spec['dyn_range_db']} dB | "
        f"stereo={spec['stereo_sm']}"
    )


if __name__ == "__main__":
    main()

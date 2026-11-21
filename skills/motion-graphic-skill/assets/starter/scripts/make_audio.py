#!/usr/bin/env python3
"""Warm 112 BPM Felt/Marimba Studio Groove + Transition Arpeggio Sweeps + CC0 Foley SFX (18.0s).
Clean editorial agency audio mastered to -14.8 LUFS / -1.2 dBTP with SPEAKER_PRESENCE >= 40%.
"""
import json
import pathlib
import sys
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import dsp


def env_ad(n, att_s, dec_s):
    t = np.arange(n) / dsp.SR
    return np.minimum(1.0, t / max(att_s, 1e-4)) * np.exp(-np.maximum(0.0, t - att_s) / max(dec_s, 1e-4))


def synth_warm_kick(r):
    n = dsp.ns(0.18)
    t = np.arange(n) / dsp.SR
    f = 48.0 + 105.0 * np.exp(-t / 0.014)
    body = np.sin(np.cumsum(dsp.TAU * f / dsp.SR)) * np.exp(-t / 0.050)
    tap = dsp.bp(r.standard_normal(n), 900.0, 3200.0, 2) * np.exp(-t / 0.005) * 0.35
    sig = body * 0.85 + tap
    return sig / (np.max(np.abs(sig)) + 1e-9)


def synth_soft_rim(r):
    n = dsp.ns(0.09)
    t = np.arange(n) / dsp.SR
    snap = dsp.bp(r.standard_normal(n), 1400.0, 5600.0, 2) * np.exp(-t / 0.012)
    wood = np.sin(dsp.TAU * 820.0 * t) * np.exp(-t / 0.008) * 0.50
    sig = snap * 0.72 + wood
    return sig / (np.max(np.abs(sig)) + 1e-9)


def synth_shaker(r, accent=1.0):
    n = dsp.ns(0.045)
    t = np.arange(n) / dsp.SR
    hi = dsp.bp(r.standard_normal(n), 4200.0, 10500.0, 2)
    return (hi / (np.max(np.abs(hi)) + 1e-9)) * np.exp(-t / 0.012) * 0.42 * accent


def synth_warm_bass(freq, dur):
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    env = env_ad(n, 0.008, max(0.09, dur * 0.62))
    raw = (
        0.58 * np.sin(dsp.TAU * freq * t)
        + 0.72 * np.sin(dsp.TAU * 2.0 * freq * t)
        + 0.44 * np.sin(dsp.TAU * 3.0 * freq * t)
        + 0.18 * np.sin(dsp.TAU * 4.0 * freq * t)
    )
    sig = dsp.lp(raw, 1600.0, 2) * env
    return sig / (np.max(np.abs(sig)) + 1e-9)


def synth_marimba_felt(freq, dur):
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    env = env_ad(n, 0.004, max(0.08, dur * 0.48))
    sig = (
        0.72 * np.sin(dsp.TAU * freq * t)
        + 0.34 * np.sin(dsp.TAU * freq * 2.0 * t) * np.exp(-t / 0.12)
        + 0.16 * np.sin(dsp.TAU * freq * 4.0 * t) * np.exp(-t / 0.04)
    ) * env
    return sig / (np.max(np.abs(sig)) + 1e-9)


def place_transition_gliss(dst, t_start, midi_notes, step_s=0.065, gain=0.28):
    """Tactile 4-note wooden marimba glissando panned across stereo field during visual transitions."""
    for idx, m_note in enumerate(midi_notes):
        pan_p = -0.35 + (idx / max(1, len(midi_notes) - 1)) * 0.70
        tone = synth_marimba_felt(m2f(m_note), 0.36)
        dsp.place(dst, dsp.pan(tone, pan_p), t_start + idx * step_s, gain)


def place_sfx_clip(dst, clip, t_start, gain=1.0, max_dur=None, take_tail=False, pan_pos=0.0, fade_in=0.006, fade_out=0.045):
    arr = clip.copy()
    if max_dur is not None:
        m = dsp.ns(max_dur)
        if arr.shape[1] > m:
            arr = arr[:, -m:] if take_tail else arr[:, :m]
    n = arr.shape[1]
    if n < 8:
        return
    fi = min(n // 3, dsp.ns(fade_in))
    fo = min(n // 2, dsp.ns(fade_out))
    if fi > 1:
        arr[:, :fi] *= np.linspace(0.0, 1.0, fi)[None, :]
    if fo > 1:
        arr[:, -fo:] *= np.linspace(1.0, 0.0, fo)[None, :]
    l_g = 1.0 - max(0.0, pan_pos) * 0.38
    r_g = 1.0 + min(0.0, pan_pos) * 0.38
    arr[0] *= l_g
    arr[1] *= r_g
    arr = arr / (float(np.max(np.abs(arr))) + 1e-9)
    dsp.place(dst, arr, t_start, gain)


def m2f(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def main():
    proj = pathlib.Path(__file__).resolve().parent.parent
    tl = json.loads((proj / "src" / "timeline.json").read_text(encoding="utf-8"))
    dur = float(tl["duration"])
    n_tot = dsp.ns(dur)
    ev = tl["events"]

    sfx_dir = proj / "assets" / "sfx"
    clips = {
        k: dsp.load_audio_sfx(sfx_dir / f"{k}.ogg")
        for k in ("click", "pop", "tick", "typing", "whoosh", "swoosh_fast", "ding")
    }

    music = np.zeros((2, n_tot))
    sfx = np.zeros((2, n_tot))
    r = dsp.rng(202611)

    # 1. Warm 112 BPM Studio Groove (Fmaj7 -> Em7 -> Dm9 -> Cmaj7)
    bpm = 112.0
    beat = 60.0 / bpm
    half = beat * 0.5
    chords = [
        (53, [65, 69, 72, 76]),  # Fmaj7
        (52, [64, 67, 71, 74]),  # Em7
        (50, [62, 65, 69, 72]),  # Dm7
        (48, [60, 64, 67, 71]),  # Cmaj7
    ]

    step_idx = 0
    ts = 0.0
    while ts < dur - 0.30:
        bar_idx = step_idx // 8
        sub = step_idx % 8
        root_m, notes = chords[bar_idx % len(chords)]

        if sub in (0, 3, 6):
            dsp.place(music, dsp.pan(synth_warm_kick(r), 0.0), ts, 0.34 if sub == 0 else 0.24)
        if sub in (2, 6) and ts >= 0.4:
            dsp.place(music, dsp.pan(synth_soft_rim(r), 0.12), ts, 0.30)
        dsp.place(music, dsp.pan(synth_shaker(r, accent=1.1 if sub % 2 == 1 else 0.7), -0.22 if sub % 2 == 0 else 0.22), ts, 0.22)

        if sub in (0, 4):
            dsp.place(music, dsp.pan(synth_warm_bass(m2f(root_m), beat * 1.6), 0.0), ts, 0.34)

        note_m = notes[(sub + bar_idx) % len(notes)]
        pan_n = -0.26 + (sub % 4) * 0.17
        dsp.place(music, dsp.pan(synth_marimba_felt(m2f(note_m), half * 1.45), pan_n), ts, 0.30)

        if sub == 0:
            for ci, cm in enumerate(notes[:3]):
                dsp.place(music, dsp.pan(synth_marimba_felt(m2f(cm), beat * 2.2), -0.20 + ci * 0.20), ts + ci * 0.018, 0.18)

        ts += half
        step_idx += 1

    # 2. Organic CC0 Foley + Tactile Transition Sweeps Synced to All 4 Scene Transitions
    place_sfx_clip(sfx, clips["pop"], ev["untangleSnap"] - 0.04, gain=0.62)

    # Transition 1 (3.28s - 3.92s): Coral-Navy Iris Portal Expand
    place_sfx_clip(sfx, clips["whoosh"], ev["wipeToPrompt"], gain=0.78, max_dur=0.58)
    place_sfx_clip(sfx, clips["pop"], ev["wipeToPrompt"] + 0.24, gain=0.52)
    place_transition_gliss(sfx, ev["wipeToPrompt"] + 0.05, [65, 69, 72, 76], step_s=0.06, gain=0.26)

    place_sfx_clip(sfx, clips["typing"], ev["typeStart"], gain=0.45, max_dur=1.55)
    place_sfx_clip(sfx, clips["click"], ev["typeClick"] - 0.04, gain=0.68)
    place_sfx_clip(sfx, clips["ding"], ev["typeClick"] + 0.12, gain=0.48, max_dur=0.55)

    # Transition 2 (7.08s - 7.72s): Diagonal Triple-Band Architectural Shutter Wipe
    place_sfx_clip(sfx, clips["swoosh_fast"], ev["wipeToAssembly"], gain=0.80, max_dur=0.55)
    place_sfx_clip(sfx, clips["pop"], ev["wipeToAssembly"] + 0.25, gain=0.54)
    place_transition_gliss(sfx, ev["wipeToAssembly"] + 0.04, [64, 67, 71, 76], step_s=0.06, gain=0.26)

    for idx, k in enumerate(["block1", "block2", "block3", "block4"]):
        place_sfx_clip(sfx, clips["pop"], ev[k] - 0.04, gain=0.58 + idx * 0.04, pan_pos=-0.20 + idx * 0.14)

    # Transition 3 (10.88s - 11.54s): Multi-Layer Flowing Wave Crest Wipe
    place_sfx_clip(sfx, clips["whoosh"], ev["wipeToWave"], gain=0.82, max_dur=0.60)
    place_sfx_clip(sfx, clips["swoosh_fast"], ev["wipeToWave"] + 0.14, gain=0.65, max_dur=0.46)
    place_transition_gliss(sfx, ev["wipeToWave"] + 0.05, [62, 65, 69, 74], step_s=0.065, gain=0.28)
    place_sfx_clip(sfx, clips["pop"], ev["wavePeak"] - 0.03, gain=0.55)

    # Transition 4 (14.48s - 15.12s): Marigold & Coral Botanical Sun-Bloom Wipe
    place_sfx_clip(sfx, clips["whoosh"], ev["wipeToResolve"], gain=0.76, max_dur=0.58)
    place_sfx_clip(sfx, clips["pop"], ev["wipeToResolve"] + 0.24, gain=0.50)
    place_transition_gliss(sfx, ev["wipeToResolve"] + 0.05, [60, 64, 67, 72], step_s=0.065, gain=0.28)
    place_sfx_clip(sfx, clips["ding"], ev["resolveHold"], gain=0.54, max_dur=1.25)

    ir = dsp.make_ir(rt60=0.62, seed=404, pre=0.012, hf=1.05, density_lp=6800.0)
    wet_m = dsp.convolve_st(music, ir) * 0.16
    wet_s = dsp.convolve_st(sfx, ir) * 0.12

    mix = (music + wet_m) * 0.72 + (sfx + wet_s) * 0.85
    mix = dsp.fades(mix, 0.012, 0.45)

    target_lufs = -14.8
    gain_db = target_lufs - dsp.integrated(mix)
    for _ in range(5):
        y, _ = dsp.limiter(mix * dsp.dbg(gain_db), ceil_db=-1.2)
        cur_i = dsp.integrated(y)
        if abs(cur_i - target_lufs) < 0.04:
            break
        gain_db += target_lufs - cur_i

    out_wav = proj / "public" / "audio" / "mix.wav"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    dsp.write_wav(str(out_wav), y, bits=24)

    spec = dsp.audit_spectrum(y)
    print(f"Mastered {out_wav} | dur={dur:.2f}s | I={dsp.integrated(y):.2f} LUFS | TP={dsp.true_peak(y):.2f} dBTP | LRA={dsp.lra(y):.2f} LU")
    print(f"SPECTRUM: 20-120={spec['20-120']}% | 120-350={spec['120-350']}% | 350-1200={spec['350-1200']}% | 1200-4k={spec['1200-4000']}% | 4k-16k={spec['4000-16000']}% | SPEAKER_PRESENCE(350-16k)={spec['mid_high_pct']}%")


if __name__ == "__main__":
    main()

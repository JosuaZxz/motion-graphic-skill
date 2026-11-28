#!/usr/bin/env python3
"""Starter Studio Audio + Real Foley Sync Script (v7.0 studio_synth).
Pairs warm studio underscore with split-bus real mechanical typing and physical mouse click foley
(-14.2 LUFS / -1.2 dBTP).
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import dsp
import studio_synth as ss


def main():
    proj = pathlib.Path(__file__).resolve().parent.parent
    tl = json.loads((proj / "src" / "timeline.json").read_text(encoding="utf-8"))
    dur = float(tl["duration"])
    ev = tl.get("events", {})
    sfx_dir = proj / "assets" / "sfx"

    # Lush maj9 / m9 progression @ 104 BPM
    chords = [
        (53, [65, 69, 72, 76, 79]),  # Fmaj9
        (52, [64, 67, 71, 74, 79]),  # Em9
        (50, [62, 65, 69, 72, 76]),  # Dm9
        (48, [60, 64, 67, 71, 74]),  # Cmaj9
    ]

    def place_foley(foley, r, sdir):
        typing_specs = tl.get("typing", {})
        for spec in typing_specs.values():
            char_times, spaces = ss.build_typing_char_times(
                str(spec["text"]), float(spec["start"]), float(spec["end"])
            )
            ss.place_real_typing(
                foley,
                sdir,
                char_times,
                r,
                gain=0.76,
                enter_at=float(spec["enterAt"]) if "enterAt" in spec else None,
                space_indices=spaces,
            )

        click_specs = tl.get("clicks", {})
        for cspec in click_specs.values():
            ss.place_real_mouse_click(
                foley,
                sdir,
                float(cspec["t"]),
                gain=float(cspec.get("gain", 0.86)),
                screen_x=float(cspec.get("x", 960.0)),
            )

        for k, t_ev in ev.items():
            kl = k.lower()
            if "drop" in kl or "impact" in kl or "logo" in kl or "end" in kl or "finale" in kl:
                dsp.place(foley, ss.foley_layered_hit(r, 52.0), max(0.0, float(t_ev) - 0.015), 0.44)
            elif "wipe" in kl or "tile" in kl or "pan" in kl or "zoom" in kl or "slide" in kl or "pull" in kl or "push" in kl:
                dsp.place(foley, ss.foley_magnetic_swipe(r, 0.36, 1), max(0.0, float(t_ev) - 0.12), 0.30)
            elif "click" in kl:
                ss.place_real_mouse_click(foley, sdir, float(t_ev), gain=0.84)

    y, m = ss.render_commercial_soundtrack(
        duration=dur,
        bpm=104.0,
        chords=chords,
        groove_start=min(3.0, dur * 0.14),
        groove_end=max(0.0, dur - 2.6),
        breakdown_ranges=[(max(0.0, dur - 4.8), max(0.0, dur - 2.6))],
        style="studio_minimal",
        foley_fn=place_foley,
        sfx_dir=sfx_dir,
        target_lufs=-14.2,
    )

    out_wav = proj / "public" / "audio" / "mix.wav"
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    dsp.write_wav(str(out_wav), y, bits=24)
    print(
        f"Mastered {out_wav} | dur={dur:.2f}s | I={dsp.integrated(y):.2f} LUFS | "
        f"TP={dsp.true_peak(y):.2f} dBTP | warmBody={m['warm_body_pct']}% | "
        f"harshAir={m['harsh_air_pct']}% | centroid={m['centroid_hz']}Hz | dyn={m['dyn_range_db']}dB"
    )


if __name__ == "__main__":
    main()

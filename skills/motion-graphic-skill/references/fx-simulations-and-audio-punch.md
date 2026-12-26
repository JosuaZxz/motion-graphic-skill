# Dynamic FX Simulations, Speed-Ramp Camera & Studio Audio Craft (v4.0)

Distilled from flagship launch commercials (`EDITKIT`, `Nava OS 1.0`, `LunariaOS`), `Barty-Bart/motion-graphics`, and `iart-ai/motion-skills`.

---

## 1. Cohesive Product World & Macro Camera Rhythm
Constant jumping across disconnected visual rooms (neon stripes -> random 3D balls -> portal -> white phones) breaks product credibility. Keep the film anchored inside **ONE** cohesive visual universe:

- **Motion Within the First 15 Frames (`<= 0.5s`):** Open cleanly with calm baseline text reveal, razor light horizon (`SoftHorizonOpening`), or kinetic pain-point window stack.
- **Beat Cadence (`HIT -> Breathe -> Tactile Morph`):**
  1. **`HIT` (`6-10` frames):** Cursor click, `KeycapShortcutRow` tap, or `easeOutExpo` panel morph landing precisely on the beat.
  2. **`BREATHE` (`18-45` frames):** Smooth `0.4-1.2x` ambient drift or cursor curve drag so UI interactions, bezier curves, and typography read effortlessly.
  3. **`MACRO ZOOM & AUTO-TILE` (`1.45x - 1.95x`):** Fly camera directly onto tactile sliders, keycaps, curves, or watch `AutoTilingSplitStage` smoothly part `100% -> 48% / 48%` inside the same desktop canvas.

---

## 2. Tactile Interactive UI Choreography (`LaunchMotionKit v4.0`)
- **`SoftHorizonOpening`:** Obsidian `#07090F` -> quiet baseline copy -> glowing center horizon beam expanding vertically into the studio canvas.
- **`InteractiveCursorLayer`:** Real outlined pointer traveling curved waypoints with velocity tilt, press compression, and click tap ripples.
- **`KeycapShortcutRow`:** Tactile 3D beveled keycaps (`Cmd + K`, `Super + Space`) physically depressing synced with mechanical thock foley.
- **`AutoTilingSplitStage`:** Zero abrupt slide swap: primary panel slides flush-left (`48%`) while companion canvas springs into `48%` right.
- **`StudioCaptionFooter`:** Whisper-small architectural section tag + calm single-line sentence anchored softly near the bottom edge (zero boxy badges or numbered `01 ·` clutter).

---

## 3. Warm Commercial Music + Tactile Foley Engine (`studio_synth.py` + `dsp.py`)

> [!IMPORTANT]
> **Warm Neo-Soul Grooves & Damped Tactile Foley Over Shrill Beeps:** Raw high-pitched `4-16 kHz` marimba arpeggios and unfiltered shakers sound robotic and fatiguing. Calibrate every commercial mix with **`scripts/studio_synth.py`** to match flagship reference trailers (`Nava OS`, `EDITKIT`, `LunariaOS`).

### Calibrated Commercial Audio Targets (`audit_commercial_audio()` in `dsp.py`)
After generating `public/audio/mix.wav`, always inspect the printed commercial metrics:
- **Warm Body (`20 Hz - 1,200 Hz`):** **`>= 72%`** (thick Rhodes electric piano voicings, felt pads, round sub bass `35-140 Hz`, pillowy kick).
- **Spectral Centroid Median:** **`220 Hz - 850 Hz`** (never piercing `> 2,000 Hz` metallic hiss).
- **Harsh Highs (`4,000 Hz - 16,000 Hz`):** **`<= 6.5%`** (enforce gentle `-4 dB` high-shelf tilt above `4.2 kHz` + `lp @ 3.0-3.6 kHz` on foley clips).
- **Dynamic Breathing Range (`P95 / P20` RMS):** **`>= 5.5 dB`** (quiet intro tension + dramatic drum drop breakdown before finale + warm trailing decay, NOT `0.7 dB` brickwall flatness).
- **True Sidechain Pumping & Tactile Foley:** Always duck pads/Rhodes `-4 dB` beneath pocket kicks (`apply_sidechain`), use low-passed lubed keycap thocks (`foley_keycap_thock`), warm bandpass air whooshes (`foley_velvet_whoosh`), and deep `78 -> 34 Hz` sub drops (`foley_sub_drop`).
- **Mastering Spec (`48 kHz`, Stereo):** Integrated **`-14.0` to `-14.8 LUFS`**, True Peak **`<= -1.2 dBTP`**.

## 4. Upbeat & Minimal Commercial Audio Profiles (`studio_synth.py` v6.0)
Calibrated from DSP spectrum audits across both upbeat SaaS spots and minimalist dark design trailers (`Linear Releases`, `Raycast 2026`, `Figma Motion`, `Ordinary Folk Reel II`):
- **`style="studio_minimal"` (Default for `Linear` / `Raycast` / Editorial SaaS spots):** Warm sustained Rhodes chords, subtle mallet top pulses (`synth_marimba_pluck` @ `0.20`), deep octave bass, tight wood rimshot, and ultra-clean dark air ceiling (`lp @ 6.8 kHz`, zero harsh white-noise shimmer).
  - Target metrics: `warm_body_pct >= 84%`, **`presence_pct (1200-4000 Hz) = 4.2%-7.6%`**, **`harsh_air_pct (4k-16k) <= 1.2%`**, **`centroid_hz = 260-420 Hz`**, **`dyn_range_db = 8.5-15.0 dB`**.
- **`style="google_upbeat"` (High-Energy Bouncy Rhythm):** `116 - 122 BPM` staccato piano stabs (`synth_bright_piano_stab`), bright marimba runs, finger snaps, soft shaker, plus `0.30 - 0.55 s` **mute pockets** (`mute_ranges`).
  - Target metrics: `warm_body_pct = 75%-88%`, `presence_pct = 5.0%-9.5%`, `harsh_air_pct = 1.2%-3.8%`, `centroid_hz = 350-540 Hz`, `dyn_range_db = 8.5-13.5 dB`.
- **Layered Cinema Foley:** Use 4-layer impacts (`foley_layered_hit`), magnetic detent switches (`foley_soft_switch`), and velocity-swept air pans (`foley_magnetic_swipe`) rather than repetitive toy pops.

---

## 5. Literal Real Foley & Split Bus Mastering (v7.0)
Synthetic sine-wave blips sound artificial whenever viewers see real typing or a mouse pointer clicking a button. Always keep musical warmth AND physical tactile realism cleanly separated across buses:

1. **Split Mastering Buses (`studio_synth.py` v7.0):** Apply style low-pass EQ (`6.4 kHz` roll-off on `studio_minimal`) and long room reverb **strictly to `music_bus`**. Keep **`foley_bus` broadband (`hp @ 42 Hz`, `lp @ 16.5 kHz`, reverb `<= 0.035`)** so recorded switch transients from `3.5 kHz` to `15 kHz` snap crisply through warm music.
2. **Real Mechanical Typing (`place_real_typing`):** Slice `assets/sfx/typing.ogg` around detected acoustic peaks via `extract_typing_slices`, cycle slices round-robin with subtle pitch/velocity variation, and place strokes at exact timestamps returned by `build_typing_char_times(text, start, end)` (1:1 identical formula to TypeScript `getTypedPrefix()` in `src/lib/motion.ts`). Duck the music bed `-4.2` to `-4.5 dB` via `duck_ranges` underneath typing phrases.
3. **Real Physical Mouse Clicks (`place_real_mouse_click`):** Load genuine physical switch audio from `assets/sfx/click.ogg` (button DOWN at `+5ms`, button UP release at `+58ms`), align transient `-5ms` ahead of exact cursor click frame, pan subtly by `screenX`, and open a brief `mute_ranges` silence pocket (`~0.55s`) for hero macro CTA clicks (`Publish`, `Confirm`, `Run`).

---

## 6. Showreel Kinetic & Diegetic SFX Showcase Engines (`studio_synth.py` v9.0)
- **`render_showreel_kinetic_score(duration, bpm=120, hit_times, mute_windows, finale_at)`:** Built from forensic audits of `107-120 BPM` viral 60fps showreels (`LRA 3.5-6.5 LU`, `warmBody >= 76%`, `centroid 280-520 Hz`). Combines `synth_showreel_sub_kick`, `synth_showreel_clap`, 8th-note sub-bass pulse, exponential `synth_noise_riser` sweeps leading directly into polarity flips, hard `mute_windows`, and `synth_shimmer_resolve` on the finale logo.
- **`render_diegetic_sfx_bed(duration, foley_fn)`:** Ultra-minimal airy harmonic bed giving 100% stage to crisp playful SFX (`foley_bouncy_boing`, `foley_glint_chime`, `foley_halftone_sweep`, `typing.ogg`, `click.ogg`) with `LRA 5.0-9.0 LU` and strict `-1.2 dBTP` limiting (zero clipping!).

## 7. Real Custom Music + Anti-Repetition CC0 SFX (`scripts/mix_custom_audio.py`, v14.0)

Synthetic `np.sin()` / `scipy` music beds and repeated cut risers sound robotic beside flagship studio reels. For showreels and commercial spots, **default to `scripts/mix_custom_audio.py`**:

```bash
python scripts/mix_custom_audio.py \
  --music path/to/custom_or_mixkit_track.mp3 \
  --start 13.993 --duration 15.5 \
  --sfx-plan sfx_plan.json \
  --beats-out public/audio/beats.json \
  --target-lufs -14.2 --ceil-db -1.2 \
  --out public/audio/mix.wav \
  --spectrogram out/qa/audio_spectrogram.png
```

- **Auto Kick-Drum Sync:** Low-passes `<140 Hz` to detect real kick hits and exports `kicks` + `bpm` to `public/audio/beats.json`. Lock every Carrier-Object bridge directly onto a real kick timestamp!
- **Strict Anti-Repetition Audit:** Logs exact usage counts per `.ogg` SFX file and emits `ANTI-REPETITION WARNING` if `riser.ogg`, `whoosh.ogg`, `swoosh_fast.ogg`, or `impact.ogg` exceeds **2 uses** in one film. Vary `pitch` (semitones), `pan`, `hp`, `lp`, and `reverse` per event.
- **Dynamic Music Ducking:** Optional per-event `duck_db` gently ducks the real song under hero clicks/pops/typing without destroying the track's studio groove.
- **Sculptural Studio Mastering (v14.5):** Supports broadcast clarity EQ (`--mud-cut-db`, `--presence-db`, `--air-db` lifting muffled centroids into `320-460 Hz`), automated `filter_zones` LPF sweeps (intro swells, underwater portal dips), trailer `mute_windows` (`0.08-0.12s` pre-drop vacuum breaths), `outro_break_at` reverb throws, and key-matched `resolve_chord` glass chimes.
- **Licensing Safety:** Never commit downloaded Mixkit/stock `.mp3` files into GitHub repos; accept user-supplied `--music` or fetch transiently during local renders. Always listen to the finished track first to reject vocal producer tags!

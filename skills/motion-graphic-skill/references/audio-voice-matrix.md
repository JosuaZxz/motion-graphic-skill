# Audio, Sound-Last Sequencing, Natural Male Narration & `-14.0 LUFS` Mastering

Target specs measured across analyzed commercial reels (`-14.0` to `-14.1 LUFS` unified platform loudness).

## 0. Mandatory Sequencing Rule: Visuals First, Sound Design Last
- **Lock visuals and shot durations FIRST before finalizing SFX, music, and VO.** If you place sound effects too early and later revise animation timing, every hit slips out of sync.
- **Duration-Locked Voiceover:** Once the storyboard/video duration (e.g., `15s`, `20s`, `30s`) and exact shot windows are locked, write the narration script strictly to fit each shot window (`2.4 - 2.9 wps` calm explainer or `3.2 - 3.7 wps` brisk commercial), generate VO (`Fish Audio s2-pro` or `ElevenLabs` / `Higgsfield`), and verify Whisper word timestamps align cleanly with shot cues.
- **External Studio SFX Packs (`public/assets/sfx/`):** Check `public/assets/sfx/` first! If the user drops professional foley files (e.g., Ocular Sounds, Artlist SaaS whooshes/clicks/risers) into the project folder, score every morph, click, slide, and cut using those real WAV/MP3 files placed at exact frame timestamps in `make_audio.py`, falling back to procedural `sfx_gen.py` only when no user SFX pack is supplied.
- **Length-Matched Music Bed:** Generate or load a custom music track matched to the exact runtime and mood (e.g., `Suno`, `Higgsfield seed_audio`, or `instruments.py` procedural underscore) and sidechain-duck it smoothly under voiceover.

## 1. Audio Modes
1. **Voiceover + Underscore + SFX (`EN` or `ID`):**
   - Ideal for `25 - 60s` explainers, build logs, tool tours, and multi-step workflows.
   - Set `AUDIO_MODE = "voiceover"` and `VOICE_LANG = "en"` or `"id"` in `scripts/gen_voice.py`.
2. **Beat-Synced Visual Reel (`beat_only`):**
   - Ideal for `10 - 21s` shader demos, code refactor loops, or crisp silent-scroll typography showcases.
   - Set `AUDIO_MODE = "beat_only"` in `scripts/gen_voice.py` / `scripts/make_audio.py` to generate a punchy procedural groove + velocity-matched SFX (`~4.5 - 5.5` hits per `10s`) locked to `src/timeline.json` with zero narration.

## 2. Verified Natural Conversational Male Voices (Fish Audio `s2-pro`)
Pass `FISH_API_KEY` solely via runtime environment variable. Never store keys in scripts or assets.
Always keep Fish prosody speed in the natural range (`0.98 - 1.05`) and keep copy tight enough that FFmpeg `atempo <= 1.08` so speech remains human and calm rather than rushed.

### English (`en`)
- **`Ethan` (`536d3a5e000945adb7038665781a4aca`):** Median `F0 ~ 105.3 Hz`. Warm natural baritone storyteller; `100%` clean Whisper phonetic fidelity. Recommended default for dev/tech Reels.
- **`Adam` (`722523118ee94709b661502c76b016b7`):** Median `F0 ~ 112.1 Hz`. Slightly brighter young creator tone for brisk SaaS/social hooks.
- **`Adrian` (`bf322df2096a46f18c579d0baa36f41d`):** Median `F0 ~ 109.8 Hz`. Steady calm documentary narrator.

### Bahasa Indonesia (`id`)
- **`Pria Muda Jelas` (`a819cf68dbeb4a5a991954250bd5ab24`):** Median `F0 ~ 121.2 Hz`. Cleanest Indonesian conversational clarity with minimal slurring on tech terms. Recommended default for ID creator Reels.
- **`Toren` (`248cf6d6ff744c2ba09d379de5c118ae`):** Median `F0 ~ 140.4 Hz`. Clear informative explainer baritone.
- **`Slax` (`bdb838c0b3fe4782acac358b10500594`):** Deep authoritative Indonesian narrator.

### Vocal Chain (`gen_voice.py`)
- Trim dead air with `-55 dB` threshold (`start_silence=0.03`, `end_silence=0.04`).
- Vocal EQ: `highpass=f=65,acompressor=threshold=-18dB:ratio=2.2:attack=5:release=60,aresample=48000`.
- Word alignment via `faster-whisper` (`WhisperModel("small", device="cpu", compute_type="int8")`) using explicit `language="en"` or `"id"` mapped deterministically back onto display punctuation tokens via `SequenceMatcher`.
- Keep speech ratio around `70% - 85%` of total duration (`0.15s - 0.65s` gaps between scene beats; `>= 1.6s` closing hold for CTA absorption).

## 3. Procedural Music, Whip-Pan SFX & `-14.0 LUFS` Mastering (`make_audio.py`)
- Read `src/timeline.json` as the single timing contract. Place every whoosh `0.06s` before a whip-pan peak, mechanical ticks directly on cursor clicks/steps, and warm D-major/Bm7 harmonic chimes on hero clamps & CTA stamps.
- Sidechain-duck music bed (`-5.8 dB`) and SFX (`-2.3 dB`) smoothly around spoken intervals in `public/audio/words.json`.
- Master final stereo `48 kHz` 24-bit WAV (`public/audio/mix.wav`) via iterative BS.1770-4 gain + lookahead true-peak limiting to **`-14.0 LUFS`** integrated, True Peak ceiling **`-1.2 dBTP`**, `LRA ~ 1.5 - 3.0 LU`.

# Dynamic FX Simulations, Speed-Ramp Camera & Mobile-Speaker Audio Punch

Distilled from commercial FX reels, `Barty-Bart/motion-graphics` (`explainer-high-energy`, `sound-effects`), and `iart-ai/motion-skills` (`motion-art-direction`, `shot-composition`).

---

## 1. Pacing Rhythm: `HIT -> Hold -> Object-Carried Wipe`
Constant slow camera orbiting reads lifeless and passive. Follow clear rhythmic alternation:
- **Motion Within the First 15 Frames (`<= 0.5s`):** Open cleanly with immediate motion (spring headline mask reveal, object-carried dot/spark expansion, or splash impact). Never ramp up from empty black void.
- **Beat Cadence (`One Move, Then Breathe`):**
  1. **`HIT` (`6-10` frames):** Fast incoming spring/easeOutExpo snap, Mantaflow fluid splash impact, or 3D cube wave pulse landing right on a beat.
  2. **`HOLD / BREATHE` (`15-24` frames / `>= 0.3s`):** Motion settles deliberately into gentle ambient drift so headlines, UI states, and numbers can be read effortlessly.
  3. **`CARRIED WIPE / WHIP` (`7-14` frames):** An anchor shape (circle, dot, card edge, pill) expands into a screen-wide **OKLCH `ObjectFloodWipe`**, a `KineticLiquidWipe` curtain, or a `7-8f` directional `WhipMotionBlur` (`0` blind fades to black).
- **One "Wow" Moment Per Piece (`motion-art-direction` Restraint):** Pick ONE signature centerpiece beat (e.g., 3D fluid explosion or height-ramped geometric ripple); keep surrounding beats ultra-clean so they frame the payoff instead of competing.

---

## 2. Stylized 2.5D & Mantaflow Dynamic FX Library (Blender 5.2 Headless)
Match FX shading directly to the piece's chosen palette rather than creating disconnected dark CGI glass!

### A. Stylized Cel / Matte Mantaflow Liquid Splash (`Engine A2`)
To make 3D water/liquid splashes look cleanly illustrated and cohesive with vector UI (`editorialPop` / `highEnergyCoralDark`):
1. Build a standard Blender Mantaflow `FLUID` Domain (`domain_type = "LIQUID"`, `resolution_max = 64-96`, `use_mesh = True`, `mesh_scale = 2`) + directional `INFLOW` jet + collider `EFFECTOR`.
2. Bake headless (`bpy.ops.fluid.bake_data()` + `bpy.ops.fluid.bake_mesh()`), then assign a **3-Band Stylized Cel Shader** (`make_cel_material` in `scripts/stylized_blender_lib.py`) using opaque brand swatches (e.g., Vermilion `#FF4F1A` midtone, Bright Coral `#FF8A65` highlight, Deep Rust `#B82908` shadow) + optional subtle `#0B0B10` inverted-hull outline under **`view_transform = "Standard"`** + `film_transparent = True`.
3. Result: Crisp, readable 3D splash physics that looks 100% hand-directed inside the flat/2.5D motion palette!

*(For `Engine A1` hardware commercials only: keep `EnergyFluidGlass` high-IOR `1.333` refractive water over motivated studio lighting.)*

### B. Height-Ramped Geometric Cube / Block Wave (`Barty-Bart` High-Energy Style)
Create a grid of chamfered cubes/pillars (`7x7` or `9x9`) rippled smoothly by radial sine + damped spring height `z(r, t)` driven in Python, shaded cleanly across `3` OKLCH palette stops by world Z-elevation (base deep tone -> mid accent -> peak cream highlight). Zero textures or noisy reflections needed!

### C. Stylized 3D Tapered Swirl Ribbons (`BEZIER`)
Create `2-3` 3D NURBS/Bezier helical curves with animated `bevel_factor_start` / `bevel_factor_end` whipping dynamically around the hero subject (`10-14` frames), shaded in flat/cel primary & accent swatches matching 2D vector `RadialSwirlBurst` arcs.

### D. Camera Speed-Ramping & `1/3` Rule Travel
- Keep focal subjects within `Orthographic` or telephoto `95-135mm` framing so perspective matches 2D cards cleanly.
- Obey the **1/3 Rule** (`shot-composition`): do not slide UI cards across `>1/3` of the frame without an easing overshoot or paired scale/depth change. Pick ONE camera intent per beat (`push` OR `pan` OR `pull-back`).

---

## 3. Foley SFX Kit (`assets/sfx/`) & Mandatory Mobile-Speaker Audio Rule

> [!IMPORTANT]
> **Real CC0 Foley + Stereo Transition Glissandos Over Raw Beeps:** The starter includes verified **CC0 1.0** `.ogg` sound effects in `assets/sfx/` (`whoosh.ogg`, `swoosh_fast.ogg`, `click.ogg`, `pop.ogg`, `tick.ogg`, `typing.ogg`, `ding.ogg`, `riser.ogg`, `impact.ogg`; see `assets/sfx/CC0_SOURCES.md`). Decode and mix real CC0 SFX layers on exact animation frames (`from = hitFrame - 2` or `-3`) alongside 4-note stereo marimba transition glissandos (`place_transition_gliss` in `scripts/make_audio.py`) so every visual transition has a matching audio sweep!

### Spectrum Verification Target (`audit_spectrum()` in `dsp.py`)
After generating `public/audio/mix.wav`, always measure and enforce mobile/laptop speaker clarity:
- **`350 Hz - 16,000 Hz` Combined Presence + Air Energy (`SPEAKER_PRESENCE`):** MUST be **`>= 30%`** (target `35% - 85%`) so mixes cut loudly on phone/laptop speakers.
- **`20 Hz - 120 Hz` Sub-Bass Energy:** Keep `<= 45%`; always layer sub fundamentals with **2nd, 3rd, and 5th harmonics** + gentle waveshaping (`tanh`).
- **Mastering Spec (`48 kHz`, Stereo):** Integrated loudness **`-14.0 LUFS` to `-16.0 LUFS`**, True Peak **`<= -1.2 dBTP`** (or `< -4.0 dBTP` headroom if heavy AAC transcode expected).
- **Spoken Voiceover Option (`EN` / `ID`):** Check `$env:FISH_API_KEY` at Stage 4 start; duck music bed `-8 to -12 dB` whenever narration plays.

"""Studio Commercial Audio & Tactile Foley Engine v4.0 (numpy + scipy only).

Calibrated against modern product/OS launch commercials (Nava OS, LunariaOS, EDITKIT):
- Lush Neo-Soul Fender Rhodes & warm felt pads (sustained voicings, not spiky 8th-note bleeps)
- Deep analog sub-bass + soft pillowy kick with true sidechain pumping
- Tactile low-passed mechanical UI foley (keycap thocks, soft glass whooshes, cursor clicks)
- Dynamic breathing arrangement (sparse intro -> beat drop -> calm breakdown -> resolved finale)
- Warm analog spectral curve: centroid 220-750 Hz, 20-1200 Hz body >= 75%, 4k-16k air <= 5%.
"""
import pathlib
import numpy as np
import dsp


def m2f(midi_note: float) -> float:
    return 440.0 * (2.0 ** ((midi_note - 69.0) / 12.0))


def _env_asr(n: int, att_s: float, dec_s: float, rel_s: float = 0.08) -> np.ndarray:
    t = np.arange(n) / dsp.SR
    dur = n / dsp.SR
    a = np.minimum(1.0, t / max(1e-4, att_s))
    d = 0.55 + 0.45 * np.exp(-np.maximum(0.0, t - att_s) / max(1e-4, dec_s))
    r = np.clip((dur - t) / max(1e-4, rel_s), 0.0, 1.0)
    return a * d * (r ** 1.4)


def synth_rhodes_voice(freq: float, dur: float, vel: float = 0.82, stereo_pan: float = 0.0) -> np.ndarray:
    """Warm Fender Rhodes electric piano tine + gentle bell transient + analog chorus."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    env = _env_asr(n, 0.006, max(0.28, dur * 0.65), min(0.22, dur * 0.28))
    body = (
        1.00 * np.sin(dsp.TAU * freq * t)
        + 0.42 * np.sin(dsp.TAU * (freq * 2.0) * t) * np.exp(-t / 0.65)
        + 0.24 * np.sin(dsp.TAU * (freq * 3.0) * t) * np.exp(-t / 0.32)
        + 0.14 * np.sin(dsp.TAU * (freq * 4.0) * t) * np.exp(-t / 0.18)
    )
    tine = 0.28 * vel * np.sin(dsp.TAU * (freq * 5.02) * t) * np.exp(-t / 0.065)
    vibrato = 1.0 - 0.11 * (0.5 + 0.5 * np.sin(dsp.TAU * 3.8 * t))
    sig = np.tanh((body * env + tine) * 1.18)
    sig = dsp.lp(sig, 5200.0, 2)
    sig = sig * vibrato * vel
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.pan(sig, stereo_pan)


def synth_felt_chord(midi_notes: list[int], dur: float, vel: float = 0.65) -> np.ndarray:
    """Warm slow-blooming stereo felt pad chord for calm openings and breakdowns."""
    n = dsp.ns(dur)
    out = np.zeros((2, n))
    for i, m in enumerate(midi_notes):
        f = m2f(m)
        t = np.arange(n) / dsp.SR
        env = _env_asr(n, min(0.42, dur * 0.32), dur * 0.85, min(0.35, dur * 0.3))
        v1 = np.sin(dsp.TAU * (f * 0.997) * t + i * 0.7)
        v2 = np.sin(dsp.TAU * (f * 1.003) * t + i * 1.9)
        sub_h = 0.28 * np.sin(dsp.TAU * (f * 2.0) * t)
        mono = dsp.lp((v1 + v2 + sub_h) * env, 1180.0, 2)
        pan_pos = -0.35 + (i / max(1, len(midi_notes) - 1)) * 0.70
        dsp.place(out, dsp.pan(mono, pan_pos), 0.0, 0.26 * vel)
    pk = float(np.max(np.abs(out))) + 1e-9
    return (out / pk) * 0.85


def synth_moog_sub(freq: float, dur: float, glide_from: float | None = None) -> np.ndarray:
    """Deep round 808/Moog sub bass with warm 2nd/3rd overtones (audible on phones & subs)."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    f0 = glide_from if glide_from is not None else freq * 1.14
    f_inst = freq + (f0 - freq) * np.exp(-t / 0.022)
    ph = dsp.phase(f_inst)
    env = _env_asr(n, 0.008, max(0.18, dur * 0.75), min(0.09, dur * 0.2))
    raw = (
        1.00 * np.sin(ph)
        + 0.42 * np.sin(2.0 * ph) * np.exp(-t / 0.28)
        + 0.16 * np.sin(3.0 * ph) * np.exp(-t / 0.16)
    )
    sig = np.tanh(raw * 1.3) * env
    sig = dsp.lp(sig, 460.0, 2)
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.st(sig)


def synth_pocket_kick(r) -> np.ndarray:
    """Pillowy modern FKJ/Apple studio kick (soft sub thump + warm leather knock)."""
    n = dsp.ns(0.24)
    t = np.arange(n) / dsp.SR
    f = 45.0 + 62.0 * np.exp(-t / 0.018)
    body = np.sin(dsp.phase(f)) * np.exp(-t / 0.078)
    knock = dsp.bp(r.standard_normal(n), 280.0, 1400.0, 2) * np.exp(-t / 0.006) * 0.24
    sig = dsp.lp(np.tanh((body + knock) * 1.25), 1800.0, 2)
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.st(sig)


def synth_wood_rim(r) -> np.ndarray:
    """Warm organic wood rimshot / muffled snap without piercing white-noise blast."""
    n = dsp.ns(0.12)
    t = np.arange(n) / dsp.SR
    wood = 0.65 * np.sin(dsp.TAU * 235.0 * t) * np.exp(-t / 0.016) + 0.45 * np.sin(dsp.TAU * 575.0 * t) * np.exp(-t / 0.011)
    brush = dsp.bp(dsp.colored(n, r, slope=1.0), 900.0, 3200.0, 2) * np.exp(-t / 0.018) * 0.55
    sig = dsp.lp(wood + brush, 3400.0, 2)
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.pan(sig, 0.08)


def synth_brush_hat(r, accent: float = 1.0) -> np.ndarray:
    """Soft swung vinyl-brush hat tucked warm under the chords."""
    n = dsp.ns(0.055)
    t = np.arange(n) / dsp.SR
    tex = dsp.bp(dsp.colored(n, r, slope=1.0), 2100.0, 5200.0, 2)
    sig = (tex / (np.max(np.abs(tex)) + 1e-9)) * np.exp(-t / 0.014) * accent
    return sig


def apply_sidechain(buf: np.ndarray, kick_times: list[float], duck_db: float = -4.2, rel_s: float = 0.19) -> np.ndarray:
    """Smooth rhythmic pump ducking pads and bass beneath kick hits."""
    n = buf.shape[1]
    gain = np.ones(n)
    floor_g = 10.0 ** (duck_db / 20.0)
    r_len = dsp.ns(rel_s)
    att = dsp.ns(0.008)
    for kt in kick_times:
        k0 = dsp.ns(kt)
        if k0 >= n or k0 < -r_len:
            continue
        for j in range(max(0, k0), min(n, k0 + att + r_len)):
            dt = (j - k0) / dsp.SR
            if dt < 0.008:
                u = dt / 0.008
                g = 1.0 - (1.0 - floor_g) * u
            else:
                u = (dt - 0.008) / rel_s
                g = floor_g + (1.0 - floor_g) * (1.0 - np.exp(-3.4 * u))
            gain[j] = min(gain[j], g)
    return buf * gain[None, :]


def foley_keycap_thock(r) -> np.ndarray:
    """Creamy mechanical keyswitch bottom-out thock (145 Hz body + damped 950 Hz click)."""
    n = dsp.ns(0.085)
    t = np.arange(n) / dsp.SR
    thock = np.sin(dsp.TAU * 155.0 * t * np.exp(-t / 0.03)) * np.exp(-t / 0.014)
    click = dsp.bp(dsp.colored(n, r, slope=0.7), 700.0, 2400.0, 2) * np.exp(-t / 0.004) * 0.45
    sig = dsp.lp(thock * 0.8 + click, 2600.0, 2)
    return sig / (np.max(np.abs(sig)) + 1e-9)


def foley_velvet_whoosh(r, dur: float = 0.42, pitch_dir: int = 1) -> np.ndarray:
    """Warm air-and-sub sweep whoosh with zero harsh treble hiss."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = np.linspace(0.0, 1.0, n)
    env = np.sin(np.pi * u) ** 1.35
    nz = dsp.colored(n, r, slope=1.25)
    f_sweep = (180.0 + 680.0 * (u ** 1.4)) if pitch_dir >= 0 else (820.0 - 600.0 * (u ** 0.7))
    air = dsp.shape(nz, lambda T, F: np.exp(-((F[:, None] - np.interp(T, np.linspace(0, dur, len(f_sweep)), f_sweep)[None, :]) / 420.0) ** 2))
    sub = np.sin(dsp.TAU * (52.0 if pitch_dir >= 0 else 44.0) * t) * (env ** 1.5) * 0.55
    sig = dsp.lp((air * 0.65 + sub) * env, 2400.0, 2)
    return sig / (np.max(np.abs(sig)) + 1e-9)


def foley_sub_drop(f0: float = 78.0, f1: float = 34.0, dur: float = 0.90) -> np.ndarray:
    """Warm cinematic low-end boom drop."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.095)
    sig = np.sin(dsp.phase(f)) * np.minimum(1.0, t / 0.008) * np.exp(-t / (dur * 0.42))
    sig = np.tanh(sig * 1.35)
    return dsp.st(sig / (np.max(np.abs(sig)) + 1e-9))


def synth_marimba_pluck(freq: float, dur: float = 0.42, vel: float = 0.85, stereo_pan: float = 0.0) -> np.ndarray:
    """Google-style bright woody marimba / studio felt mallet pluck with crisp upper presence."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / max(0.08, dur * 0.34)) * np.clip((dur - t) / 0.02, 0.0, 1.0)
    body = (
        1.00 * np.sin(dsp.TAU * freq * t)
        + 0.45 * np.sin(dsp.TAU * (freq * 3.98) * t) * np.exp(-t / 0.055)
        + 0.22 * np.sin(dsp.TAU * (freq * 2.0) * t) * np.exp(-t / 0.14)
    )
    mallet = 0.34 * np.sin(dsp.TAU * min(3800.0, freq * 6.2) * t) * np.exp(-t / 0.012)
    sig = dsp.lp((body * env + mallet * np.minimum(1.0, t / 0.0015)) * vel, 5400.0, 2)
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.pan(sig, stereo_pan)


def synth_bright_piano_stab(midi_notes: list[int], dur: float = 0.32, vel: float = 0.80) -> np.ndarray:
    """Tight staccato upright studio piano chord stab for upbeat Google-style grooves."""
    n = dsp.ns(dur)
    out = np.zeros((2, n))
    for i, m in enumerate(midi_notes):
        f = m2f(m)
        t = np.arange(n) / dsp.SR
        env = np.minimum(1.0, t / 0.004) * np.exp(-t / max(0.08, dur * 0.44)) * np.clip((dur - t) / 0.025, 0.0, 1.0)
        raw = (
            1.00 * np.sin(dsp.TAU * f * t)
            + 0.52 * np.sin(dsp.TAU * (f * 2.0) * t) * np.exp(-t / 0.19)
            + 0.32 * np.sin(dsp.TAU * (f * 3.0) * t) * np.exp(-t / 0.11)
            + 0.18 * np.sin(dsp.TAU * (f * 4.0) * t) * np.exp(-t / 0.065)
        )
        hammer = 0.28 * np.sin(dsp.TAU * min(4200.0, f * 7.1) * t) * np.exp(-t / 0.014)
        mono = dsp.lp(np.tanh((raw * env + hammer) * 1.15), 4800.0, 2)
        pan_pos = -0.34 + (i / max(1, len(midi_notes) - 1)) * 0.68
        dsp.place(out, dsp.pan(mono, pan_pos), 0.0, (0.34 * vel) / max(1.0, len(midi_notes) * 0.55))
    pk = float(np.max(np.abs(out))) + 1e-9
    return (out / pk) * 0.90


def synth_finger_snap(r) -> np.ndarray:
    """Crisp dry studio finger snap / rim pop with tight 1.4k-3.6k presence."""
    n = dsp.ns(0.095)
    t = np.arange(n) / dsp.SR
    tone = 0.55 * np.sin(dsp.TAU * (920.0 + 750.0 * np.exp(-t / 0.006)) * t) * np.exp(-t / 0.014)
    crack = dsp.bp(r.standard_normal(n), 1300.0, 4400.0, 2) * np.exp(-t / 0.009) * 0.72
    sig = dsp.lp(tone + crack, 5200.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), 0.10)


def synth_silky_shaker(r, accent: float = 1.0) -> np.ndarray:
    """Airy brushed shaker adding gentle 4.2k-8.2k air polish without harshness."""
    n = dsp.ns(0.05)
    t = np.arange(n) / dsp.SR
    nz = dsp.bp(r.standard_normal(n), 4100.0, 8200.0, 2)
    sig = (nz / (np.max(np.abs(nz)) + 1e-9)) * np.minimum(1.0, t / 0.004) * np.exp(-t / 0.015) * accent
    return sig


def foley_water_pop(f0: float = 410.0, f1: float = 1320.0, dur: float = 0.068, stereo_pan: float = 0.0) -> np.ndarray:
    """Signature Google bubble / water-bloop pop for UI pill expands & card reveals."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = t / dur
    f_inst = f0 + (f1 - f0) * (u ** 0.72)
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / 0.018) * np.clip((dur - t) / 0.012, 0.0, 1.0)
    tone = np.sin(dsp.phase(f_inst)) + 0.18 * np.sin(2.0 * dsp.phase(f_inst))
    sig = dsp.lp(tone * env, 4600.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_ui_snap(r, pitch_hz: float = 680.0, stereo_pan: float = 0.0) -> np.ndarray:
    """Crisp tactile pointer click / reticle snap."""
    n = dsp.ns(0.042)
    t = np.arange(n) / dsp.SR
    pop = np.sin(dsp.TAU * pitch_hz * np.exp(-t / 0.012) * t) * np.exp(-t / 0.008)
    click = dsp.bp(r.standard_normal(n), 1400.0, 4800.0, 2) * np.exp(-t / 0.0035) * 0.55
    sig = dsp.lp(pop * 0.75 + click, 5200.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_crisp_whoosh(r, dur: float = 0.36, pitch_dir: int = 1, stereo_pan: float = 0.0) -> np.ndarray:
    """Glossy airy motion-swipe whoosh with clean upper presence up to 5.4 kHz."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = np.linspace(0.0, 1.0, n)
    env = np.sin(np.pi * u) ** 1.45
    nz = dsp.colored(n, r, slope=0.65)
    f_sweep = (260.0 + 1850.0 * (u ** 1.35)) if pitch_dir >= 0 else (2100.0 - 1650.0 * (u ** 0.75))
    air = dsp.shape(nz, lambda T, F: np.exp(-((F[:, None] - np.interp(T, np.linspace(0, dur, len(f_sweep)), f_sweep)[None, :]) / 680.0) ** 2))
    sub = np.sin(dsp.TAU * (64.0 if pitch_dir >= 0 else 52.0) * t) * (env ** 1.6) * 0.42
    sig = dsp.lp((air * 0.78 + sub) * env, 5600.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def place_warm_sfx(dst: np.ndarray, clip: np.ndarray, t_start: float, gain: float = 0.45, lp_hz: float = 3400.0, pan_pos: float = 0.0, max_dur: float | None = None):
    """Place an external CC0 clip after gentle warm low-pass filtering so treble stays velvet-smooth."""
    arr = dsp.st(clip).copy()
    if max_dur is not None:
        m = dsp.ns(max_dur)
        arr = arr[:, :m]
    arr = dsp.lp(arr, lp_hz, 2)
    n = arr.shape[1]
    if n < 16:
        return
    arr = dsp.fades(arr, 0.005, min(0.06, n / dsp.SR * 0.35))
    if pan_pos != 0.0:
        mono = 0.5 * (arr[0] + arr[1])
        arr = dsp.pan(mono, pan_pos)
    pk = float(np.max(np.abs(arr))) + 1e-9
    dsp.place(dst, arr / pk, t_start, gain)


_TYPING_SLICE_CACHE: dict[str, list[np.ndarray]] = {}


def _resample_pitch(mono: np.ndarray, ratio: float) -> np.ndarray:
    """Linearly resample mono foley slice for natural key-to-key pitch variation."""
    if abs(ratio - 1.0) < 1e-3 or len(mono) < 16:
        return mono
    n_out = max(16, int(round(len(mono) / ratio)))
    x_old = np.linspace(0.0, 1.0, len(mono))
    x_new = np.linspace(0.0, 1.0, n_out)
    return np.interp(x_new, x_old, mono)


def extract_typing_slices(sfx_dir: pathlib.Path | None) -> list[np.ndarray]:
    """Slice real recorded typing.ogg into individual clean physical keystrokes."""
    key = str(sfx_dir.resolve()) if sfx_dir is not None else "__none__"
    if key in _TYPING_SLICE_CACHE:
        return _TYPING_SLICE_CACHE[key]

    slices: list[np.ndarray] = []
    typing_path = sfx_dir / "typing.ogg" if sfx_dir is not None else None
    if typing_path is not None and typing_path.exists():
        raw = dsp.load_audio_sfx(typing_path)
        mono = 0.5 * (raw[0] + raw[1])
        hop = 240
        win = 960
        rms_vals: list[float] = []
        positions: list[int] = []
        for idx in range(0, max(1, len(mono) - win), hop):
            seg = mono[idx : idx + win]
            rms_vals.append(float(np.sqrt(np.mean(seg ** 2))))
            positions.append(idx + win // 2)
        rms_arr = np.array(rms_vals) if rms_vals else np.array([0.0])
        thresh = max(1e-4, 0.14 * float(np.max(rms_arr)))
        min_gap = dsp.ns(0.075)
        pre = dsp.ns(0.008)
        post = dsp.ns(0.088)
        last_peak = -min_gap * 2
        for i in range(1, len(rms_arr) - 1):
            if rms_arr[i] >= thresh and rms_arr[i] >= rms_arr[i - 1] and rms_arr[i] >= rms_arr[i + 1]:
                center = positions[i]
                if center - last_peak >= min_gap:
                    s0 = max(0, center - pre)
                    s1 = min(len(mono), center + post)
                    seg = mono[s0:s1].copy()
                    if len(seg) >= dsp.ns(0.035):
                        seg = dsp.hp(seg, 85.0, 2)
                        seg = dsp.lp(seg, 16500.0, 2)
                        n_in = min(len(seg) // 4, dsp.ns(0.0025))
                        n_out = min(len(seg) // 2, dsp.ns(0.014))
                        if n_in > 1:
                            seg[:n_in] *= np.linspace(0.0, 1.0, n_in)
                        if n_out > 1:
                            seg[-n_out:] *= np.linspace(1.0, 0.0, n_out)
                        pk = float(np.max(np.abs(seg))) + 1e-9
                        slices.append(seg / pk)
                        last_peak = center

    if not slices:
        r_fb = dsp.rng(447909)
        slices = [foley_keycap_thock(r_fb) for _ in range(6)]
    _TYPING_SLICE_CACHE[key] = slices
    return slices


def build_typing_char_times(text: str, start_sec: float, end_sec: float) -> tuple[list[float], set[int]]:
    """Compute deterministic character timestamps matching getTypingCharTimes() in src/lib/motion.ts."""
    import math

    n = len(text)
    if n <= 0:
        return [], set()
    span = max(0.0, end_sec - start_sec)
    times: list[float] = []
    spaces: set[int] = set()
    for i, ch in enumerate(text):
        base = start_sec + (i / max(1, n - 1)) * span if n > 1 else start_sec
        jitter = math.sin(i * 2.17 + 0.5) * 0.012
        tc = max(start_sec, min(end_sec, base + jitter))
        times.append(tc)
        if ch == " ":
            spaces.add(i)
    return times, spaces


def place_real_typing(
    foley: np.ndarray,
    sfx_dir: pathlib.Path | None,
    char_times: list[float],
    r,
    gain: float = 0.74,
    pan_range: tuple[float, float] = (-0.16, 0.16),
    enter_at: float | None = None,
    space_indices: set[int] | None = None,
):
    """Place genuine sliced mechanical keyboard strokes synced 1:1 to on-screen character timestamps."""
    slices = extract_typing_slices(sfx_dir)
    n_tot = max(1, len(char_times) - 1)
    for idx, tc in enumerate(char_times):
        is_space = bool(space_indices and idx in space_indices)
        clip = slices[(idx * 5 + 3) % len(slices)]
        ratio = 0.85 if is_space else float(r.uniform(0.95, 1.06))
        varied = _resample_pitch(clip, ratio)
        u = idx / n_tot
        pan_pos = pan_range[0] + (pan_range[1] - pan_range[0]) * u + float(r.uniform(-0.04, 0.04))
        vel_g = gain * (1.14 if is_space else float(r.uniform(0.84, 1.06)))
        dsp.place(foley, dsp.pan(varied, float(np.clip(pan_pos, -0.45, 0.45))), max(0.0, tc - 0.005), vel_g)

    if enter_at is not None and slices:
        enter_clip = _resample_pitch(slices[0], 0.80)
        dsp.place(foley, dsp.pan(enter_clip, 0.14), max(0.0, enter_at - 0.005), gain * 1.24)


def place_real_mouse_click(
    foley: np.ndarray,
    sfx_dir: pathlib.Path | None,
    t_click: float,
    gain: float = 0.86,
    screen_x: float = 960.0,
    double_click: bool = False,
):
    """Place genuine recorded mouse microswitch press+release click synced dead-on click frame."""
    click_path = sfx_dir / "click.ogg" if sfx_dir is not None else None
    if click_path is not None and click_path.exists():
        raw = dsp.load_audio_sfx(click_path)
        mono = 0.5 * (raw[0] + raw[1])
        mono = mono[: dsp.ns(0.095)].copy()
        mono = dsp.hp(mono, 95.0, 2)
        mono = dsp.lp(mono, 16500.0, 2)
        n_out = min(len(mono) // 3, dsp.ns(0.010))
        if n_out > 1:
            mono[-n_out:] *= np.linspace(1.0, 0.0, n_out)
        mono /= float(np.max(np.abs(mono))) + 1e-9
    else:
        r_fb = dsp.rng(671105)
        mono_st = foley_ui_snap(r_fb, 680.0, 0.0)
        mono = 0.5 * (mono_st[0] + mono_st[1])

    pan_pos = float(np.clip((screen_x - 960.0) / 960.0 * 0.38, -0.38, 0.38))
    dsp.place(foley, dsp.pan(mono, pan_pos), max(0.0, t_click - 0.005), gain)
    if double_click:
        dsp.place(foley, dsp.pan(mono, pan_pos), max(0.0, t_click + 0.130), gain * 0.90)


def render_commercial_soundtrack(
    duration: float,
    bpm: float,
    chords: list[tuple[int, list[int]]],
    groove_start: float,
    groove_end: float,
    breakdown_ranges: list[tuple[float, float]] | None = None,
    mute_ranges: list[tuple[float, float]] | None = None,
    duck_ranges: list[tuple[float, float, float]] | None = None,
    style: str = "warm_rhodes",
    foley_fn=None,
    sfx_dir: pathlib.Path | None = None,
    target_lufs: float = -14.2,
    seed: int = 202611,
):
    """Master a commercial launch music bed + split-bus tactile foley mix to target_lufs / -1.2 dBTP.

    style:
      - "warm_rhodes": Neo-Soul Fender Rhodes & pocket wood drums (Apple / Editorial spots)
      - "google_upbeat": Crisp upbeat staccato piano, woody marimba sparkle, tight octave bass, finger snaps & mute pockets
      - "studio_minimal": Sustained warm Rhodes voicings, restrained pulse, deep breathing bass, crystal-clean foley bus
      - "kinetic_percussive": Syncopated dry wood/rim percussion, driving sub stabs & kalimba motifs for kinetic typography/3D reels
    """
    r = dsp.rng(seed)
    n_tot = dsp.ns(duration)
    music = np.zeros((2, n_tot))
    duck_target = np.zeros((2, n_tot))
    foley = np.zeros((2, n_tot))

    beat = 60.0 / bpm
    bar = beat * 4.0
    kick_times: list[float] = []
    kick_clip = synth_pocket_kick(r)
    rim_clip = synth_finger_snap(r) if style == "google_upbeat" else synth_wood_rim(r)
    breakdown_ranges = breakdown_ranges or []
    mute_ranges = mute_ranges or []
    duck_ranges = duck_ranges or []

    def in_breakdown(ts: float) -> bool:
        return any(a <= ts < b for (a, b) in breakdown_ranges)

    def in_mute(ts: float) -> bool:
        return any(a <= ts < b for (a, b) in mute_ranges)

    # 1. Sustained Felt Pads & Rhodes/Piano Chord Progression
    bar_idx = 0
    t_bar = 0.0
    is_google = style == "google_upbeat"
    is_minimal = style == "studio_minimal"
    is_kinetic = style == "kinetic_percussive"
    while t_bar < duration - 0.45:
        root_m, notes = chords[bar_idx % len(chords)]
        seg_dur = min(bar + 0.25, duration - t_bar)
        pad_g = (0.14 if (is_google or is_kinetic) else (0.24 if is_minimal else 0.30)) if (t_bar < groove_start or in_breakdown(t_bar)) else (0.11 if is_kinetic else (0.12 if is_google else (0.18 if is_minimal else 0.22)))
        if not in_mute(t_bar):
            dsp.place(duck_target, synth_felt_chord(notes[:3], seg_dur, vel=0.74), t_bar, pad_g)

        if groove_start - 0.1 <= t_bar < groove_end and not in_breakdown(t_bar) and not in_mute(t_bar):
            if is_kinetic:
                # Dry punchy kalimba/marimba syncopation + deep tight sub stabs for editorial/kinetic reels
                for off, vel_k in [(0.0, 0.85), (beat * 1.5, 0.72), (beat * 3.0, 0.80)]:
                    tk = t_bar + off
                    if tk < groove_end - 0.14 and not in_mute(tk):
                        dsp.place(duck_target, synth_bright_piano_stab(notes[:4], beat * 0.46, vel=vel_k), tk, 0.32)
                for boff, bnote, bg in [(0.0, root_m - 12, 0.38), (beat * 1.5, root_m - 12, 0.26), (beat * 2.5, root_m - 5, 0.28)]:
                    tb = t_bar + boff
                    if tb < groove_end - 0.14 and not in_mute(tb):
                        dsp.place(duck_target, synth_moog_sub(m2f(bnote), beat * 0.48), tb, bg)
                for ai, aoff in enumerate([beat * 0.5, beat * 1.25, beat * 2.0, beat * 2.75, beat * 3.5]):
                    ta = t_bar + aoff
                    if ta < groove_end - 0.12 and not in_mute(ta):
                        mnote = notes[ai % len(notes)] + (12 if ai % 2 == 0 else 0)
                        dsp.place(duck_target, synth_marimba_pluck(m2f(mnote), beat * 0.38, vel=0.82, stereo_pan=-0.30 + (ai % 3) * 0.30), ta, 0.28)
            elif is_google:
                # Upbeat staccato piano chord stabs on beats 1, 2-and, 4
                stab_offsets = [0.0, beat * 1.5, beat * 3.0]
                for si, off in enumerate(stab_offsets):
                    ts_stab = t_bar + off
                    if ts_stab < groove_end - 0.15 and not in_mute(ts_stab):
                        vel_s = 0.88 if si == 0 else (0.76 if si == 1 else 0.82)
                        dsp.place(duck_target, synth_bright_piano_stab(notes, beat * 0.62, vel=vel_s), ts_stab, 0.36)
                dsp.place(duck_target, synth_moog_sub(m2f(root_m - 12), beat * 0.78), t_bar, 0.34)
                for boff, bnote, bg in [(beat * 1.0, root_m, 0.20), (beat * 2.0, root_m - 12, 0.30), (beat * 2.5, root_m - 5, 0.24), (beat * 3.5, root_m, 0.22)]:
                    tb = t_bar + boff
                    if tb < groove_end - 0.15 and not in_mute(tb):
                        dsp.place(duck_target, synth_moog_sub(m2f(bnote), beat * 0.44), tb, bg)
                arp_steps = [0.0, beat * 0.5, beat * 1.0, beat * 1.75, beat * 2.5, beat * 3.25]
                for ai, aoff in enumerate(arp_steps):
                    ta = t_bar + aoff
                    if ta < groove_end - 0.12 and not in_mute(ta):
                        mnote = notes[ai % len(notes)] + (12 if ai % 2 == 1 else 0)
                        pan_m = -0.34 + (ai % 4) * 0.22
                        dsp.place(duck_target, synth_marimba_pluck(m2f(mnote), beat * 0.55, vel=0.80, stereo_pan=pan_m), ta, 0.28)
            elif is_minimal:
                # Linear / Raycast / Ordinary Folk craft: sustained warm Rhodes voicings, crisp syncopated mallet pulse, deep breathing bass
                for ci, cm in enumerate(notes[:4]):
                    pan_c = -0.36 + (ci / 3.0) * 0.72
                    dsp.place(
                        duck_target,
                        synth_rhodes_voice(m2f(cm), seg_dur * 0.88, vel=0.80 - ci * 0.05, stereo_pan=pan_c),
                        t_bar + ci * 0.018,
                        0.21,
                    )
                dsp.place(duck_target, synth_moog_sub(m2f(root_m - 12), beat * 1.6), t_bar, 0.34)
                if t_bar + beat * 2.5 < groove_end and not in_mute(t_bar + beat * 2.5):
                    dsp.place(duck_target, synth_moog_sub(m2f(root_m - 5), beat * 1.15, glide_from=m2f(root_m - 12)), t_bar + beat * 2.5, 0.27)
                # Sparse tactile marimba/pluck motif at 1.2k-3.2k presence (never frantic)
                for aoff, idx_n in [(0.0, 2), (beat * 1.5, 3), (beat * 3.0, 1)]:
                    ta = t_bar + aoff
                    if ta < groove_end - 0.12 and not in_mute(ta):
                        pan_m = 0.28 if idx_n % 2 == 0 else -0.28
                        dsp.place(duck_target, synth_marimba_pluck(m2f(notes[idx_n % len(notes)] + 12), beat * 0.85, vel=0.78, stereo_pan=pan_m), ta, 0.30)
            else:
                for ci, cm in enumerate(notes):
                    pan_c = -0.32 + (ci / max(1, len(notes) - 1)) * 0.64
                    dsp.place(
                        duck_target,
                        synth_rhodes_voice(m2f(cm), seg_dur * 0.92, vel=0.78 - ci * 0.04, stereo_pan=pan_c),
                        t_bar + ci * 0.022,
                        0.22,
                    )
                dsp.place(duck_target, synth_moog_sub(m2f(root_m - 12), beat * 2.4), t_bar, 0.34)
                mel_note = notes[-1] + (12 if bar_idx % 2 == 1 else 0)
                dsp.place(
                    duck_target,
                    synth_rhodes_voice(m2f(mel_note), beat * 1.6, vel=0.72, stereo_pan=0.26 if bar_idx % 2 == 0 else -0.26),
                    t_bar + beat * 1.5,
                    0.20,
                )
                if t_bar + beat * 2.5 < groove_end and not in_breakdown(t_bar + beat * 2.5):
                    dsp.place(
                        duck_target,
                        synth_moog_sub(m2f(root_m - 5), beat * 1.45, glide_from=m2f(root_m - 12)),
                        t_bar + beat * 2.5,
                        0.26,
                    )
        t_bar += bar
        bar_idx += 1

    # Resolved final maj9 tonic chord on last section cleanly tailing out
    if groove_end < duration - 0.4:
        fin_root, fin_notes = chords[-1]
        dsp.place(music, synth_moog_sub(m2f(fin_root - 12), min(2.4, duration - groove_end)), groove_end, 0.28)
        for ci, cm in enumerate(fin_notes):
            dsp.place(
                music,
                synth_rhodes_voice(m2f(cm), duration - groove_end - 0.1, vel=0.78, stereo_pan=-0.30 + ci * 0.18),
                groove_end + ci * 0.028,
                0.25,
            )
        if is_google or is_minimal:
            dsp.place(music, synth_marimba_pluck(m2f(fin_notes[-1] + 12), 0.90, vel=0.76, stereo_pan=0.14), groove_end, 0.18)

    # 2. Pocket Drum Groove (with slight swing & style-specific crispness)
    step = 0
    ts = 0.0
    half_b = beat * 0.5
    while ts < groove_end - 0.12:
        if ts >= groove_start - 0.02 and not in_breakdown(ts) and not in_mute(ts):
            sub = step % 8
            swing = (0.008 if is_google else 0.011) if (sub % 2 == 1) else 0.0
            t_hit = ts + swing
            kick_steps = (0, 3, 4, 6) if (is_google or is_kinetic) else ((0, 3, 6) if is_minimal else (0, 3, 5))
            if sub in kick_steps:
                gain_k = (0.48 if is_kinetic else 0.44) if sub == 0 else (0.34 if sub == 4 else 0.25)
                dsp.place(music, kick_clip, t_hit, gain_k)
                kick_times.append(t_hit)
            if sub in (2, 6) and ts >= groove_start + 0.15:
                dsp.place(music, rim_clip, t_hit, 0.48 if is_kinetic else (0.40 if is_google else (0.44 if is_minimal else 0.36)))
            if is_google:
                sh_g = 0.28 if (sub % 2 == 1) else 0.17
                dsp.place(music, dsp.pan(synth_silky_shaker(r, 1.0 if sub % 2 == 1 else 0.65), -0.16), t_hit, sh_g)
            elif is_kinetic and sub % 2 == 1:
                dsp.place(music, dsp.pan(synth_brush_hat(r, 0.95), 0.22 if sub == 3 else -0.22), t_hit, 0.16)
            elif is_minimal and sub % 2 == 1:
                dsp.place(music, dsp.pan(synth_brush_hat(r, 0.72), 0.22), t_hit, 0.10)
            elif sub % 2 == 1:
                dsp.place(music, dsp.pan(synth_brush_hat(r, 0.9), 0.18), t_hit, 0.13)
        ts += half_b
        step += 1

    ducked = apply_sidechain(duck_target, kick_times, duck_db=-4.5 if is_google else -4.2, rel_s=0.16 if is_google else 0.19)
    music += ducked

    # 3. Custom Tactile Foley Cues
    if foley_fn is not None:
        foley_fn(foley, r, sfx_dir)

    # 4. Split Mastering Bus: Warm Musical Polish on music_bus + Broadband Crystal Clarity on foley_bus
    ir = dsp.make_ir(rt60=0.58 if is_google else 0.68, seed=707, pre=0.014, hf=1.65 if is_google else 1.45, density_lp=5400.0 if is_google else 4200.0)
    wet_m = dsp.convolve_st(music, ir) * (0.13 if is_google else 0.16)
    music_bus = music + wet_m

    if duck_ranges:
        duck_env = np.ones(n_tot)
        ramp_n = max(1, dsp.ns(0.08))
        for t0, t1, db_val in duck_ranges:
            i0 = max(0, dsp.ns(t0))
            i1 = min(n_tot, dsp.ns(t1))
            if i1 <= i0:
                continue
            target_g = 10.0 ** (float(db_val) / 20.0)
            seg_len = i1 - i0
            env_seg = np.full(seg_len, target_g)
            rn = min(ramp_n, seg_len // 3)
            if rn > 1:
                env_seg[:rn] = np.linspace(1.0, target_g, rn)
                env_seg[-rn:] = np.linspace(target_g, 1.0, rn)
            duck_env[i0:i1] = np.minimum(duck_env[i0:i1], env_seg)
        music_bus = music_bus * duck_env[None, :]

    if is_google:
        music_bus = dsp.peq(music_bus, 2250.0, 6.6, q=0.72)
        music_bus = dsp.shelf(music_bus, 4800.0, 3.8, kind="high")
        music_bus = dsp.lp(music_bus, 12800.0, 2)
        music_bus = dsp.shelf(music_bus, 92.0, 0.2, kind="low")
    elif is_kinetic:
        music_bus = dsp.peq(music_bus, 2150.0, 5.2, q=0.70)
        music_bus = dsp.shelf(music_bus, 4400.0, 0.4, kind="high")
        music_bus = dsp.lp(music_bus, 8800.0, 2)
        music_bus = dsp.shelf(music_bus, 88.0, 0.4, kind="low")
    elif style == "studio_minimal":
        music_bus = dsp.peq(music_bus, 2200.0, 9.2, q=0.62)
        music_bus = dsp.shelf(music_bus, 4600.0, -2.5, kind="high")
        music_bus = dsp.lp(music_bus, 6400.0, 2)
        music_bus = dsp.shelf(music_bus, 85.0, 0.2, kind="low")
    else:
        music_bus = dsp.peq(music_bus, 2100.0, 4.2, q=0.75)
        music_bus = dsp.shelf(music_bus, 6200.0, -2.0, kind="high")
        music_bus = dsp.shelf(music_bus, 95.0, 0.2, kind="low")

    # Preserve 3.5-16.5 kHz switch snap on foley_bus (minimal tight room glue, zero heavy low-pass)
    wet_f = dsp.convolve_st(foley, ir) * 0.035
    foley_bus = dsp.hp(foley + wet_f, 42.0, 2)
    foley_bus = dsp.lp(foley_bus, 16500.0, 2)

    raw_mix = music_bus * 0.86 + foley_bus * 0.94
    raw_mix = dsp.fades(raw_mix, 0.015, 0.55)

    gain_db = target_lufs - dsp.integrated(raw_mix)
    y = raw_mix
    for _ in range(6):
        y, _ = dsp.limiter(raw_mix * dsp.dbg(gain_db), ceil_db=-1.2)
        cur_i = dsp.integrated(y)
        if abs(cur_i - target_lufs) < 0.05:
            break
        gain_db += target_lufs - cur_i

    metrics = dsp.audit_commercial_audio(y)
    return y, metrics


def foley_layered_hit(r, f_sub: float = 54.0, stereo_pan: float = 0.0) -> np.ndarray:
    """4-layer commercial studio impact: 54 Hz sub thump + warm felt body + crisp 12ms transient click."""
    n = dsp.ns(0.32)
    t = np.arange(n) / dsp.SR
    sub = np.sin(dsp.TAU * (f_sub * 0.72 + f_sub * 0.9 * np.exp(-t / 0.032)) * t) * np.exp(-t / 0.11) * 0.78
    body = dsp.bp(dsp.colored(n, r, slope=0.9), 260.0, 1250.0, 2) * np.exp(-t / 0.042) * 0.48
    tick = np.sin(dsp.TAU * 1650.0 * t) * np.exp(-t / 0.0045) * 0.36
    sig = dsp.lp(np.tanh((sub + body + tick) * 1.2), 4200.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_soft_switch(r, pitch_hz: float = 520.0, stereo_pan: float = 0.0) -> np.ndarray:
    """Muted magnetic tactile UI detent click without toy bubble chirps."""
    n = dsp.ns(0.048)
    t = np.arange(n) / dsp.SR
    detent = np.sin(dsp.TAU * pitch_hz * np.exp(-t / 0.009) * t) * np.exp(-t / 0.008)
    micro = dsp.bp(r.standard_normal(n), 950.0, 3200.0, 2) * np.exp(-t / 0.004) * 0.42
    sig = dsp.lp(detent * 0.8 + micro, 3800.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_magnetic_swipe(r, dur: float = 0.38, pitch_dir: int = 1, stereo_pan: float = 0.0) -> np.ndarray:
    """Velvet low-passed spatial camera pan air whoosh with subtle sub glide."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = np.linspace(0.0, 1.0, n)
    env = np.sin(np.pi * u) ** 1.4
    nz = dsp.colored(n, r, slope=1.05)
    f_sweep = (190.0 + 1100.0 * (u ** 1.3)) if pitch_dir >= 0 else (1280.0 - 1020.0 * (u ** 0.8))
    air = dsp.shape(nz, lambda T, F: np.exp(-((F[:, None] - np.interp(T, np.linspace(0, dur, len(f_sweep)), f_sweep)[None, :]) / 460.0) ** 2))
    sub = np.sin(dsp.TAU * (52.0 if pitch_dir >= 0 else 44.0) * t) * (env ** 1.6) * 0.48
    sig = dsp.lp((air * 0.68 + sub) * env, 3200.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_wood_tick(r, pitch_hz: float = 780.0, stereo_pan: float = 0.0) -> np.ndarray:
    """Dry pitched rosewood percussion tick for staccato kinetic typography and cuts."""
    n = dsp.ns(0.055)
    t = np.arange(n) / dsp.SR
    wood = np.sin(dsp.TAU * pitch_hz * t) * np.exp(-t / 0.008) + 0.45 * np.sin(dsp.TAU * (pitch_hz * 1.98) * t) * np.exp(-t / 0.004)
    tap = dsp.bp(r.standard_normal(n), 900.0, 4200.0, 2) * np.exp(-t / 0.003) * 0.40
    sig = dsp.lp(wood * 0.8 + tap, 5400.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_paper_snap(r, dur: float = 0.14, stereo_pan: float = 0.0) -> np.ndarray:
    """Tactile heavy cardstock snap and fold sound for mixed-media editorial collage cuts."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    snap = dsp.bp(dsp.colored(n, r, slope=0.65), 650.0, 3800.0, 2) * np.exp(-t / 0.022)
    thump = np.sin(dsp.TAU * 138.0 * np.exp(-t / 0.014) * t) * np.exp(-t / 0.024) * 0.62
    sig = dsp.lp(snap * 0.78 + thump, 4800.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_brush_stroke(r, dur: float = 0.28, stereo_pan: float = 0.0) -> np.ndarray:
    """Organic marker/brush sweep synced to hand-drawn SVG underlines and ink circles."""
    n = dsp.ns(dur)
    u = np.linspace(0.0, 1.0, n)
    env = (np.sin(np.pi * u) ** 0.85) * np.exp(-u * 0.7)
    tex = dsp.bp(dsp.colored(n, r, slope=0.8), 880.0, 4100.0, 2)
    sig = dsp.lp(tex * env, 4600.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_kinetic_pop(f0: float = 220.0, f1: float = 640.0, dur: float = 0.095, stereo_pan: float = 0.0) -> np.ndarray:
    """Warm woody hollow pop for geometric shape morphs and starburst blooms."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = t / dur
    f_inst = f0 + (f1 - f0) * (u ** 0.65)
    env = np.minimum(1.0, t / 0.0025) * np.exp(-t / 0.024)
    sig = dsp.lp(np.sin(dsp.phase(f_inst)) * env, 3800.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


# =========================================================================
# v8.0 Organic Chill Multi-Instrument Synthesis & Scoring Engine
# =========================================================================

def synth_felt_piano_note(
    freq: float,
    dur: float,
    vel: float = 0.78,
    stereo_pan: float = 0.0,
    r=None,
) -> np.ndarray:
    """Physical-modeled upright felt piano: wool-felt hammer attack, stiff-wire inharmonicity, warm wood body."""
    if r is None:
        r = dsp.rng(int(round(freq * 100)) + 19)
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR

    # 1. Soft wool-felt hammer excitation (24ms muffled contact noise)
    n_ham = min(n, dsp.ns(0.026))
    ham = r.standard_normal(n_ham) * np.sin(np.linspace(0.0, np.pi, n_ham)) ** 1.4
    ham_cut = min(max(freq * 3.8, 750.0), 2600.0)
    ham = dsp.lp(ham, ham_cut, 2)
    exc = np.zeros(n)
    exc[:n_ham] = ham / (np.max(np.abs(ham)) + 1e-9) * (0.14 * vel)

    # 2. Stiff piano wire inharmonic partials across dual slightly detuned unison strings
    B = 0.00028
    harmonic_weights = [1.00, 0.44, 0.24, 0.13, 0.07, 0.035]
    body = np.zeros(n)
    for k_idx, amp in enumerate(harmonic_weights, start=1):
        fk = k_idx * freq * np.sqrt(1.0 + B * (k_idx ** 2))
        if fk >= dsp.SR * 0.42:
            continue
        tau_k = max(0.09, dur * 0.68 / (k_idx ** 0.72))
        env_k = np.minimum(1.0, t / 0.011) * np.exp(-t / tau_k)
        s1 = np.sin(dsp.TAU * (fk * 0.99965) * t + k_idx * 0.31)
        s2 = np.sin(dsp.TAU * (fk * 1.00035) * t + k_idx * 1.17)
        body += 0.5 * amp * (s1 + s2) * env_k

    rel_fade = np.clip((dur - t) / min(0.18, dur * 0.25), 0.0, 1.0)
    raw = (body * 0.88 + exc) * rel_fade * vel
    warm = np.tanh(dsp.peq(raw, 260.0, 2.8, q=0.9) * 1.18)
    warm = dsp.lp(warm, 3400.0, 2)
    warm /= np.max(np.abs(warm)) + 1e-9
    return dsp.pan(warm, stereo_pan)


def synth_nylon_guitar_pluck(
    freq: float,
    dur: float,
    vel: float = 0.75,
    stereo_pan: float = 0.0,
    r=None,
) -> np.ndarray:
    """Fast vectorized extended Karplus-Strong nylon acoustic guitar pluck with strike comb & hollow body warmth."""
    if r is None:
        r = dsp.rng(int(round(freq * 137)) + 41)
    n = dsp.ns(dur)
    period = max(8, min(n // 2, int(round(dsp.SR / max(40.0, freq)))))

    # Blend warm pluck transient with shaped noise burst & strike-position comb filter
    t_exc = np.arange(period) / dsp.SR
    nz = dsp.lp(r.standard_normal(period), 3400.0, 2)
    sine_warm = np.sin(dsp.TAU * freq * t_exc)
    exc = 0.55 * (nz / (np.max(np.abs(nz)) + 1e-9)) + 0.45 * sine_warm
    k_pos = max(1, int(round(0.18 * period)))
    if k_pos < period:
        comb = exc.copy()
        comb[k_pos:] -= 0.62 * exc[:-k_pos]
        exc = comb

    # Vectorized period-by-period waveguide decay (0.5ms per note)
    damping = 0.9942
    out = np.zeros(n)
    out[:period] = exc
    prev = exc.copy()
    pos = period
    while pos < n:
        L = min(period, n - pos)
        nxt = np.empty_like(prev)
        nxt[:-1] = prev[1:]
        nxt[-1] = prev[0]
        blk = damping * (0.52 * prev + 0.48 * nxt)
        out[pos : pos + L] = blk[:L]
        prev = blk
        pos += L

    t = np.arange(n) / dsp.SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t / max(0.45, dur * 0.85)) * np.clip((dur - t) / min(0.10, dur * 0.2), 0.0, 1.0)
    sig = out * env * vel
    sig = dsp.peq(sig, 115.0, 2.8, q=1.2)
    sig = dsp.peq(sig, 225.0, 2.0, q=1.1)
    sig = dsp.lp(sig, 3800.0, 2)
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.pan(sig, stereo_pan)


def synth_juno_analog_pad(midi_notes: list[int], dur: float, vel: float = 0.65) -> np.ndarray:
    """Lush Juno-106 inspired analog stereo pad with breathing brightness contour & BBD chorus."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    mono = np.zeros(n)
    att = min(0.85, dur * 0.30)
    rel = min(0.75, dur * 0.28)
    env = np.minimum(1.0, t / max(0.02, att)) * np.clip((dur - t) / max(0.02, rel), 0.0, 1.0)

    for idx, m in enumerate(midi_notes):
        f0 = 440.0 * (2.0 ** ((m - 69.0) / 12.0))
        detunes = [0.9959, 1.0, 1.0041]
        for dv in detunes:
            f = f0 * dv
            for h_idx, h_amp in enumerate([1.0, 0.50, 0.32, 0.18, 0.10, 0.05], start=1):
                fh = f * h_idx
                if fh < dsp.SR * 0.40:
                    mono += (h_amp / 3.0) * np.sin(dsp.TAU * fh * t + idx * 0.6 + dv * 4.0)

    mono = np.tanh((mono / max(1, len(midi_notes))) * env * 1.15)
    # Slow breathing analog filter sweep
    dark = dsp.lp(mono, 640.0, 2)
    bright = dsp.lp(mono, 2150.0, 2)
    contour = np.sin(np.pi * np.linspace(0.0, 1.0, n)) ** 1.3
    filtered = dark * (1.0 - 0.55 * contour) + bright * (0.55 * contour)

    # Anti-phase BBD stereo chorus (12ms +/- 3.2ms @ 0.42 Hz)
    indices = np.arange(n, dtype=float)
    d_l = (0.012 + 0.0032 * np.sin(dsp.TAU * 0.42 * t)) * dsp.SR
    d_r = (0.012 - 0.0032 * np.sin(dsp.TAU * 0.42 * t)) * dsp.SR
    ch_l = 0.65 * filtered + 0.35 * np.interp(np.clip(indices - d_l, 0, n - 1), indices, filtered)
    ch_r = 0.65 * filtered + 0.35 * np.interp(np.clip(indices - d_r, 0, n - 1), indices, filtered)
    out = np.stack([ch_l, ch_r]) * vel
    pk = float(np.max(np.abs(out))) + 1e-9
    return (out / pk) * 0.85


def synth_upright_bass(freq: float, dur: float, glide_from: float | None = None, vel: float = 0.80) -> np.ndarray:
    """Warm woody upright acoustic bass with gentle finger attack and smooth legato glide."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    f0 = glide_from if glide_from is not None else freq * 1.08
    f_inst = freq + (f0 - freq) * np.exp(-t / 0.042)
    ph = dsp.phase(f_inst)
    env = np.minimum(1.0, t / 0.016) * np.exp(-t / max(0.35, dur * 0.72)) * np.clip((dur - t) / min(0.09, dur * 0.2), 0.0, 1.0)
    raw = (
        1.00 * np.sin(ph)
        + 0.48 * np.sin(2.0 * ph) * np.exp(-t / 0.32)
        + 0.18 * np.sin(3.0 * ph) * np.exp(-t / 0.16)
    )
    sig = dsp.lp(np.tanh(raw * env * 1.25) * vel, 540.0, 2)
    sig /= np.max(np.abs(sig)) + 1e-9
    return dsp.st(sig)


def synth_reverse_piano_swell(midi_notes: list[int], dur: float = 1.6, vel: float = 0.60) -> np.ndarray:
    """Musically pitched reverse felt-piano hall bloom synced seamlessly into phrase drops."""
    n = dsp.ns(dur)
    fwd = np.zeros((2, n))
    for i, m in enumerate(midi_notes):
        f = m2f(m)
        note = synth_felt_piano_note(f, dur * 0.95, vel=vel, stereo_pan=-0.35 + (i / max(1, len(midi_notes) - 1)) * 0.70)
        dsp.place(fwd, note, 0.0, 0.35)
    ir = dsp.make_ir(rt60=1.25, seed=913, pre=0.018, hf=1.4, density_lp=3800.0)
    wet = dsp.convolve_st(fwd, ir)[:, :n]
    rev = (fwd * 0.45 + wet * 0.55)[:, ::-1]
    u = np.linspace(0.0, 1.0, n)
    env = (u ** 2.1) * np.clip((1.0 - u) / 0.025, 0.0, 1.0)
    out = rev * env[None, :]
    pk = float(np.max(np.abs(out))) + 1e-9
    return (out / pk) * 0.85


def synth_vinyl_room_air(dur: float, r, level: float = 0.012) -> np.ndarray:
    """Warm intimate room floor + subtle micro-dust texture for organic human presence."""
    n = dsp.ns(dur)
    air_l = dsp.bp(dsp.colored(n, r, slope=1.25), 180.0, 3200.0, 2)
    air_r = dsp.bp(dsp.colored(n, r, slope=1.25), 180.0, 3200.0, 2)
    air = np.stack([air_l, air_r])
    air /= np.max(np.abs(air)) + 1e-9
    n_dust = max(6, int(dur * 3.0))
    for _ in range(n_dust):
        idx = int(r.integers(dsp.ns(0.2), max(dsp.ns(0.3), n - dsp.ns(0.1))))
        amp = float(r.uniform(0.12, 0.45)) * float(r.choice([-1.0, 1.0]))
        ch = int(r.integers(0, 2))
        air[ch, idx] += amp
    air = dsp.lp(air, 2600.0, 2)
    return air * level


def render_chill_organic_score(
    duration: float = 24.0,
    bpm: float = 80.0,
    foley_fn=None,
    target_lufs: float = -14.2,
    seed: int = 80842,
) -> tuple[np.ndarray, dict]:
    """Synthesize a lush 4-act 80 BPM chill commercial score (Felt Piano, Nylon Guitar, Juno Pad, Upright Bass)."""
    r = dsp.rng(seed)
    n_tot = dsp.ns(duration)
    music = np.zeros((2, n_tot))
    duck_target = np.zeros((2, n_tot))
    foley = np.zeros((2, n_tot))

    beat = 60.0 / bpm  # 0.75s at 80 BPM
    eighth = beat * 0.5  # 0.375s
    bar = beat * 4.0  # 3.00s

    # Lush 8-bar progression in F Major / D Minor
    progression = [
        (0.0, 3.0, 53, [65, 69, 72, 76, 79]),     # Bar 1: Fmaj9 (Act 1)
        (3.0, 3.0, 50, [62, 65, 69, 72, 76]),     # Bar 2: Dm9   (Act 1)
        (6.0, 3.0, 52, [64, 67, 71, 74, 79]),     # Bar 3: Em7   (Act 2 Groove enters)
        (9.0, 3.0, 48, [60, 64, 67, 71, 74]),     # Bar 4: C6/9  (Act 2)
        (12.0, 3.0, 46, [58, 62, 65, 69, 72]),    # Bar 5: Bbmaj9(Act 3 Pad swells)
        (15.0, 1.5, 45, [57, 60, 64, 67, 72]),    # Bar 6a: Am7  (Act 3 Breakdown)
        (16.5, 1.5, 48, [60, 62, 65, 67, 72]),    # Bar 6b: C9sus4 + reverse swell
        (18.0, 1.5, 43, [55, 58, 62, 65, 69]),    # Bar 7a: Gm9  (Act 4 Bloom)
        (19.5, 1.5, 48, [60, 64, 67, 71, 74]),    # Bar 7b: C6/9
        (21.0, 3.0, 53, [65, 69, 72, 76, 79, 84]) # Bar 8: Fmaj9 (Resolved finale)
    ]

    # Act 1..4 Felt Piano Voicings with human chord roll + micro jitter
    for t0, seg_d, _rt, notes in progression:
        if t0 >= duration - 0.15:
            continue
        ndur = min(max(1.4, seg_d + 0.55), duration - t0 - 0.04)
        for ci, m in enumerate(notes):
            roll = ci * float(r.uniform(0.024, 0.038)) + float(r.uniform(-0.005, 0.005))
            t_note = max(0.0, t0 + roll)
            vel = (0.76 - ci * 0.045) * float(r.uniform(0.92, 1.05))
            pan_p = -0.32 + (ci / max(1, len(notes) - 1)) * 0.64
            target_buf = music if (t0 < 6.0 or (15.0 <= t0 < 18.0) or t0 >= 21.0) else duck_target
            dsp.place(target_buf, synth_felt_piano_note(m2f(m), ndur, vel=vel, stereo_pan=pan_p, r=r), t_note, 0.25)

    # Intimate Felt Piano Sparse Top Melody (Bars 1-2 & 7-8)
    melody_notes = [
        (0.75, 81, 1.6, 0.72),   # A5
        (2.25, 79, 1.4, 0.66),   # G5
        (3.75, 76, 1.8, 0.70),   # E5
        (5.25, 74, 1.3, 0.64),   # D5
        (18.75, 84, 1.5, 0.68),  # C6
        (20.25, 81, 1.6, 0.72),  # A5
        (21.35, 84, 2.5, 0.74),  # C6 final ring
    ]
    for tm, mm, dm, vm in melody_notes:
        if tm < duration - 0.2:
            dsp.place(music, synth_felt_piano_note(m2f(mm), min(dm, duration - tm), vel=vm, stereo_pan=0.14, r=r), tm, 0.22)

    # Warm Upright Bass (Groove Acts 2, 3a, 4a + Finale tonic root)
    bass_lines = [
        (6.00, 1.45, 41, 41), (7.875, 1.05, 45, 40),
        (9.00, 1.45, 36, 48), (10.875, 1.05, 43, 36),
        (12.00, 1.45, 34, 46), (13.875, 1.05, 41, 34),
        (18.00, 1.45, 43, 34), (19.50, 1.45, 36, 43),
        (21.00, 2.85, 41, 36),
    ]
    for tb, db, mb, m_prev in bass_lines:
        if tb < duration - 0.15:
            dsp.place(
                duck_target if (6.0 <= tb < 15.0 or 18.0 <= tb < 21.0) else music,
                synth_upright_bass(m2f(mb), min(db, duration - tb), glide_from=m2f(m_prev), vel=0.82),
                tb,
                0.34,
            )

    # Karplus-Strong Double-Tracked Nylon Guitar Counter-Melody (Acts 2 & 3 breakdown harmonics)
    guitar_phrases = [
        (6.375, 69, -0.34, 0.72), (7.125, 72, 0.34, 0.68), (8.250, 74, -0.30, 0.70),
        (9.375, 76, 0.32, 0.74), (10.125, 74, -0.32, 0.68), (11.250, 72, 0.30, 0.70),
        (12.375, 77, -0.34, 0.72), (13.125, 76, 0.34, 0.68), (14.250, 74, -0.28, 0.70),
        (15.375, 79, 0.36, 0.64), (16.125, 76, -0.36, 0.60),
        (18.375, 77, -0.32, 0.72), (19.125, 79, 0.32, 0.70), (20.250, 81, 0.0, 0.74),
    ]
    for tg, mg, pang, vg in guitar_phrases:
        if tg < duration - 0.25:
            dsp.place(duck_target, synth_nylon_guitar_pluck(m2f(mg), 1.65, vel=vg, stereo_pan=pang, r=r), tg, 0.20)

    # Act 3 & Act 4 Lush Juno-106 Stereo Chorus Pads + Musically-Pitched Reverse Piano Swell
    pad_spans = [
        (11.85, 3.45, [58, 62, 65, 69], 0.16),      # Bbmaj9 swell
        (14.90, 3.25, [60, 64, 67, 72], 0.18),      # Breakdown floating halo
        (18.00, 3.20, [58, 62, 65, 69], 0.17),      # Bloom pad
        (20.90, 3.05, [60, 65, 69, 72, 76], 0.20),  # Finale warm halo
    ]
    for tp, dp, nlist, gp in pad_spans:
        if tp < duration - 0.3:
            dsp.place(duck_target if tp < 20.8 else music, synth_juno_analog_pad(nlist, min(dp, duration - tp), vel=0.66), tp, gp)

    # Pitched reverse piano riser right into Bar 7 bloom (16.40 -> 18.00s)
    dsp.place(music, synth_reverse_piano_swell([60, 62, 65, 67, 72], dur=1.60, vel=0.62), 16.40, 0.30)

    # Swung 80 BPM Chill Pocket Drums (Active 6.00-15.00s and 18.00-21.00s; muted in Act 1, Breakdown, and Bar 8 Finale)
    kick_clip = synth_pocket_kick(r)
    rim_clip = synth_wood_rim(r)
    kick_times: list[float] = []
    for t_win0, t_win1 in [(6.0, 15.0), (18.0, 21.0)]:
        step = 0
        ts = t_win0
        while ts < min(t_win1, duration) - 0.05:
            sub = step % 8
            swing = 0.018 if (sub % 2 == 1) else 0.0
            th = ts + swing + float(r.uniform(-0.004, 0.004))
            if sub in (0, 3, 5):
                gk = 0.42 if sub == 0 else (0.28 if sub == 3 else 0.22)
                dsp.place(music, kick_clip, th, gk * float(r.uniform(0.92, 1.06)))
                kick_times.append(th)
            if sub in (2, 6):
                dsp.place(music, rim_clip, th, 0.34 * float(r.uniform(0.88, 1.08)))
            elif sub == 7 and r.random() < 0.55:
                dsp.place(music, rim_clip, th, 0.14)
            hat_pan = 0.24 if (sub % 2 == 1) else -0.24
            dsp.place(music, dsp.pan(synth_brush_hat(r, 0.85 if sub % 2 == 1 else 0.48), hat_pan), th, 0.095)
            ts += eighth
            step += 1

    music += apply_sidechain(duck_target, kick_times, duck_db=-3.6, rel_s=0.26)
    music += synth_vinyl_room_air(duration, r, level=0.012)

    if foley_fn is not None:
        foley_fn(foley, r, None)

    # Lush Dark Studio Hall Reverb + Analog Tape Warmth on music_bus; clean foley_bus
    ir = dsp.make_ir(rt60=1.15, seed=707, pre=0.016, hf=1.45, density_lp=4200.0)
    wet_m = dsp.convolve_st(music, ir)[:, :n_tot] * 0.24
    music_bus = np.tanh((music + wet_m) * 1.12)
    music_bus = dsp.peq(music_bus, 240.0, 1.4, q=0.85)
    music_bus = dsp.peq(music_bus, 2100.0, 3.0, q=0.72)
    music_bus = dsp.shelf(music_bus, 4500.0, -2.8, kind="high")
    music_bus = dsp.lp(music_bus, 6800.0, 2)

    wet_f = dsp.convolve_st(foley, ir)[:, :n_tot] * 0.05
    foley_bus = dsp.hp(foley + wet_f, 42.0, 2)
    foley_bus = dsp.lp(foley_bus, 16500.0, 2)

    raw_mix = dsp.fades(music_bus * 0.90 + foley_bus * 0.88, 0.02, 0.65)
    gain_db = target_lufs - dsp.integrated(raw_mix)
    y = raw_mix
    for _ in range(6):
        y, _ = dsp.limiter(raw_mix * dsp.dbg(gain_db), ceil_db=-1.2)
        cur_i = dsp.integrated(y)
        if abs(cur_i - target_lufs) < 0.05:
            break
        gain_db += target_lufs - cur_i

    metrics = dsp.audit_commercial_audio(y)
    return y, metrics


# =========================================================================
# v9.0 World-Class Showreel Kinetic & Diegetic SFX Showcase Audio Engines
# Grounded in forensic DSP audits of viral 60fps reels (107-120 BPM).
# =========================================================================

def synth_showreel_sub_kick(r) -> np.ndarray:
    """Punchy modern showreel kick with tight sub transient and warm leather click."""
    n = dsp.ns(0.28)
    t = np.arange(n) / dsp.SR
    f = 46.0 + 115.0 * np.exp(-t / 0.014)
    body = np.sin(dsp.phase(f)) * np.exp(-t / 0.11)
    click = dsp.bp(r.standard_normal(n), 420.0, 2200.0, 2) * np.exp(-t / 0.005) * 0.30
    sig = dsp.lp(np.tanh((body + click) * 1.45), 2600.0, 2)
    return dsp.st(sig / (np.max(np.abs(sig)) + 1e-9))


def synth_showreel_clap(r) -> np.ndarray:
    """Tight layered studio rim/clap for 116-124 BPM showreel backbeats."""
    n = dsp.ns(0.16)
    t = np.arange(n) / dsp.SR
    burst = np.zeros(n)
    for dt in (0.0, 0.009, 0.017):
        idx = dsp.ns(dt)
        if idx < n:
            L = n - idx
            env = np.exp(-np.arange(L) / dsp.SR / 0.022)
            burst[idx:] += dsp.bp(r.standard_normal(L), 950.0, 4200.0, 2) * env * 0.55
    wood = np.sin(dsp.TAU * 320.0 * t) * np.exp(-t / 0.014) * 0.42
    sig = dsp.lp(burst + wood, 4800.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), 0.04)


def synth_noise_riser(dur: float, r, f0: float = 220.0, f1: float = 4200.0) -> np.ndarray:
    """Exponential filter-swept tension riser locked cleanly into beat drops and polarity flips."""
    n = dsp.ns(dur)
    u = np.linspace(0.0, 1.0, n)
    t = np.arange(n) / dsp.SR
    nz = dsp.colored(n, r, slope=0.7)
    f_curve = f0 * ((f1 / max(40.0, f0)) ** (u ** 1.45))
    air = dsp.shape(nz, lambda T, F: np.exp(-((F[:, None] - np.interp(T, t, f_curve)[None, :]) / 460.0) ** 2))
    tone = np.sin(dsp.phase(110.0 * (2.0 ** (u * 2.0)))) * 0.25
    env = (u ** 1.9) * np.clip((1.0 - u) / 0.03, 0.0, 1.0)
    sig = dsp.lp((air * 0.85 + tone) * env, 5400.0, 2)
    return dsp.st(sig / (np.max(np.abs(sig)) + 1e-9))


def synth_shimmer_resolve(midi_notes: list[int], dur: float = 2.2) -> np.ndarray:
    """Luminous harmonic resolve chord with gentle stereo sparkle for finale logo lockups."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    out = np.zeros((2, n))
    for i, m in enumerate(midi_notes):
        f = m2f(m)
        env = np.minimum(1.0, t / 0.018) * np.exp(-t / max(0.75, dur * 0.72)) * np.clip((dur - t) / 0.28, 0.0, 1.0)
        tone = (
            1.0 * np.sin(dsp.TAU * f * t)
            + 0.34 * np.sin(dsp.TAU * (f * 2.0) * t) * np.exp(-t / 0.65)
            + 0.14 * np.sin(dsp.TAU * (f * 3.0) * t) * np.exp(-t / 0.35)
        )
        pan_p = -0.42 + (i / max(1, len(midi_notes) - 1)) * 0.84
        dsp.place(out, dsp.pan(dsp.lp(tone * env, 4600.0, 2), pan_p), i * 0.028, 0.30)
    pk = float(np.max(np.abs(out))) + 1e-9
    return (out / pk) * 0.90


def foley_glint_chime(freq: float = 1318.5, dur: float = 0.55, stereo_pan: float = 0.18) -> np.ndarray:
    """Crisp crystalline glass glint chime synced to folder catches & corner sparkles."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    sig = (
        0.65 * np.sin(dsp.TAU * freq * t) * np.exp(-t / 0.19)
        + 0.35 * np.sin(dsp.TAU * (freq * 1.50) * t) * np.exp(-t / 0.14)
        + 0.20 * np.sin(dsp.TAU * (freq * 2.02) * t) * np.exp(-t / 0.09)
    )
    sig *= np.minimum(1.0, t / 0.002)
    return dsp.pan(dsp.lp(sig / (np.max(np.abs(sig)) + 1e-9), 7200.0, 2), stereo_pan)


def foley_bouncy_boing(f0: float = 280.0, f1: float = 820.0, dur: float = 0.14, stereo_pan: float = 0.0) -> np.ndarray:
    """Playful elastic bubble/pop sound for UI icon springs and mascot pops."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = t / max(1e-4, dur)
    f_inst = f0 + (f1 - f0) * (u ** 0.55) + 45.0 * np.sin(dsp.TAU * 18.0 * t) * np.exp(-t / 0.04)
    env = np.minimum(1.0, t / 0.003) * np.exp(-t / 0.036)
    sig = dsp.lp((np.sin(dsp.phase(f_inst)) + 0.18 * np.sin(2.0 * dsp.phase(f_inst))) * env, 4800.0, 2)
    return dsp.pan(sig / (np.max(np.abs(sig)) + 1e-9), stereo_pan)


def foley_halftone_sweep(r, dur: float = 0.55) -> np.ndarray:
    """Granular airy sweep synced to pixel/halftone iris wipe transitions."""
    n = dsp.ns(dur)
    t = np.arange(n) / dsp.SR
    u = np.linspace(0.0, 1.0, n)
    gate = 0.55 + 0.45 * np.abs(np.sin(dsp.TAU * 22.0 * t))
    nz = dsp.bp(dsp.colored(n, r, slope=0.55), 580.0, 5200.0, 2)
    sub = np.sin(dsp.phase(92.0 + 180.0 * u)) * 0.40
    env = np.sin(np.pi * u) ** 1.15
    sig = dsp.lp((nz * gate * 0.72 + sub) * env, 5600.0, 2)
    return dsp.st(sig / (np.max(np.abs(sig)) + 1e-9))


def render_showreel_kinetic_score(
    duration: float = 15.0,
    bpm: float = 120.0,
    hit_times: list[float] | None = None,
    mute_windows: list[tuple[float, float]] | None = None,
    finale_at: float | None = None,
    foley_fn=None,
    target_lufs: float = -14.2,
    seed: int = 130120,
) -> tuple[np.ndarray, dict]:
    """116-124 BPM world-class showreel soundtrack: punchy sub kicks, claps, bass stabs,
    beat-synced noise risers, clean mute pockets & harmonic shimmer resolve chord."""
    r = dsp.rng(seed)
    n_tot = dsp.ns(duration)
    music = np.zeros((2, n_tot))
    duck_target = np.zeros((2, n_tot))
    foley = np.zeros((2, n_tot))

    beat = 60.0 / bpm
    eighth = beat * 0.5
    fin_t = finale_at if finale_at is not None else max(2.0, duration - 2.3)
    mutes = mute_windows or []
    hits = hit_times or [2.0, 4.5, 6.5, 9.0, 11.2, fin_t]

    def in_mute(ts: float) -> bool:
        return any(a <= ts < b for (a, b) in mutes)

    # Modern dark-editorial synth progression (F minor -> Db maj7 -> Eb add9 -> C7sus4 -> Fmaj9 resolve)
    prog_bars = [
        (0.0, 2.0, 41, [53, 60, 63, 68]),        # Fm7 intro
        (2.0, 2.0, 41, [53, 60, 63, 68, 72]),    # Fm9 drop
        (4.0, 2.0, 37, [49, 56, 60, 63, 68]),    # Dbmaj9
        (6.0, 2.0, 39, [51, 58, 62, 65, 70]),    # Eb6/9
        (8.0, 2.0, 36, [48, 55, 58, 62, 65]),    # Cm9
        (10.0, max(1.0, fin_t - 10.0), 37, [49, 56, 60, 63, 68]),  # Dbmaj9 build
    ]
    for t0, sd, rt, ch in prog_bars:
        if t0 >= min(duration, fin_t):
            continue
        use_d = min(sd, fin_t - t0)
        if use_d < 0.25:
            continue
        dsp.place(duck_target, synth_juno_analog_pad(ch, use_d + 0.15, vel=0.66), t0, 0.26)
        if t0 >= 2.0:
            # Rhythmic 8th-note sub bass drive (balanced so upper chords shine cleanly)
            tb = t0
            b_idx = 0
            while tb < min(fin_t, t0 + sd) - 0.05:
                if not in_mute(tb):
                    f_sub = m2f(rt + (12 if b_idx % 4 == 3 else 0))
                    dsp.place(duck_target, synth_moog_sub(f_sub, eighth * 0.88), tb, 0.34 if b_idx % 2 == 0 else 0.22)
                tb += eighth
                b_idx += 1

    # Crisp 120 BPM drum groove (enters after 2.0s intro riser, drops out cleanly at finale_at)
    kick = synth_showreel_sub_kick(r)
    clap = synth_showreel_clap(r)
    kick_times: list[float] = []
    ts = 2.0
    step = 0
    while ts < min(fin_t, duration) - 0.05:
        if not in_mute(ts):
            sub = step % 8
            if sub in (0, 2, 4, 6):
                dsp.place(music, kick, ts, 0.48 if sub in (0, 4) else 0.36)
                kick_times.append(ts)
            if sub in (2, 6):
                dsp.place(music, clap, ts, 0.44)
            dsp.place(music, dsp.pan(synth_brush_hat(r, 0.88 if sub % 2 == 1 else 0.50), 0.26 if sub % 2 else -0.26), ts, 0.15)
        ts += eighth
        step += 1

    # Risers & 4-layer sub impact hits locked cleanly to visual polarity flips
    dsp.place(music, synth_noise_riser(min(1.65, max(0.5, hits[0] - 0.1)), r, 200.0, 3800.0), max(0.0, hits[0] - 1.65), 0.34)
    for ht in hits:
        if 0.0 <= ht < duration - 0.1:
            dsp.place(foley, foley_layered_hit(r, f_sub=52.0, stereo_pan=0.0), ht, 0.48)
            if ht >= 4.0 and ht < fin_t:
                r_dur = min(1.05, ht - 0.2)
                dsp.place(music, synth_noise_riser(r_dur, r, 320.0, 4200.0), max(0.0, ht - r_dur), 0.24)

    # Hard mute pocket envelopes for breath before hero reveals
    mute_env = np.ones(n_tot)
    for a, b in mutes:
        i0, i1 = max(0, dsp.ns(a)), min(n_tot, dsp.ns(b))
        if i1 > i0:
            fade = min(dsp.ns(0.015), (i1 - i0) // 3)
            mute_env[i0:i1] = 0.08
            if fade > 1:
                mute_env[i0 : i0 + fade] = np.linspace(1.0, 0.08, fade)
                mute_env[i1 - fade : i1] = np.linspace(0.08, 1.0, fade)

    music += apply_sidechain(duck_target, kick_times, duck_db=-4.8, rel_s=0.18)
    music *= mute_env[None, :]

    # Lush Harmonic Shimmer Resolve Chord on finale logo lockup
    if fin_t < duration - 0.2:
        rem = duration - fin_t
        dsp.place(music, synth_shimmer_resolve([53, 60, 64, 67, 72, 76], dur=rem), fin_t, 0.56)
        dsp.place(music, synth_moog_sub(m2f(41), min(rem, 2.2)), fin_t, 0.34)

    if foley_fn is not None:
        foley_fn(foley, r, None)

    # Bright-warm studio balance matching top 120 BPM showreel benchmarks (centroid ~280-450 Hz)
    ir = dsp.make_ir(rt60=0.95, seed=1309, pre=0.012, hf=1.65, density_lp=6200.0)
    wet_m = dsp.convolve_st(music, ir)[:, :n_tot] * 0.20
    music_bus = np.tanh((music + wet_m) * 1.14)
    music_bus = dsp.hp(music_bus, 34.0, 2)
    music_bus = dsp.peq(music_bus, 260.0, -0.8, q=0.8)
    music_bus = dsp.peq(music_bus, 2400.0, 4.2, q=0.68)
    music_bus = dsp.shelf(music_bus, 5200.0, -0.8, kind="high")
    music_bus = dsp.lp(music_bus, 10500.0, 2)

    wet_f = dsp.convolve_st(foley, ir)[:, :n_tot] * 0.04
    foley_bus = dsp.hp(foley + wet_f, 42.0, 2)
    foley_bus = dsp.lp(foley_bus, 16500.0, 2)

    raw_mix = dsp.fades(music_bus * 0.90 + foley_bus * 0.94, 0.012, 0.38)
    gain_db = target_lufs - dsp.integrated(raw_mix)
    y = raw_mix
    for _ in range(6):
        y, _ = dsp.limiter(raw_mix * dsp.dbg(gain_db), ceil_db=-1.2)
        cur_i = dsp.integrated(y)
        if abs(cur_i - target_lufs) < 0.05:
            break
        gain_db += target_lufs - cur_i

    metrics = dsp.audit_commercial_audio(y)
    return y, metrics


def render_diegetic_sfx_bed(
    duration: float = 10.0,
    foley_fn=None,
    target_lufs: float = -14.8,
    seed: int = 130900,
) -> tuple[np.ndarray, dict]:
    """Minimal airy harmonic cushion giving 100% spotlight to crisp literal diegetic SFX (strict -1.2 dBTP)."""
    r = dsp.rng(seed)
    n_tot = dsp.ns(duration)
    music = synth_vinyl_room_air(duration, r, level=0.008)
    dsp.place(music, synth_juno_analog_pad([60, 67, 71, 74], duration, vel=0.35), 0.0, 0.09)
    foley = np.zeros((2, n_tot))
    if foley_fn is not None:
        foley_fn(foley, r, None)

    ir = dsp.make_ir(rt60=0.80, seed=1312, pre=0.010, hf=1.5, density_lp=4800.0)
    wet_f = dsp.convolve_st(foley, ir)[:, :n_tot] * 0.045
    foley_bus = dsp.hp(foley + wet_f, 42.0, 2)
    foley_bus = dsp.lp(foley_bus, 16500.0, 2)

    raw_mix = dsp.fades(music * 0.55 + foley_bus * 1.0, 0.015, 0.35)
    gain_db = target_lufs - dsp.integrated(raw_mix)
    y = raw_mix
    for _ in range(6):
        y, _ = dsp.limiter(raw_mix * dsp.dbg(gain_db), ceil_db=-1.2)
        cur_i = dsp.integrated(y)
        if abs(cur_i - target_lufs) < 0.05:
            break
        gain_db += target_lufs - cur_i

    metrics = dsp.audit_commercial_audio(y)
    return y, metrics


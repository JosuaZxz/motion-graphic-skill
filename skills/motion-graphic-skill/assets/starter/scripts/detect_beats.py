"""Extract musical tempo (BPM), beat timestamps, and onset transients into src/timeline.json.

Uses librosa when installed, falling back seamlessly to SciPy/NumPy STFT spectral-flux peak picking.
"""
import argparse
import json
import os
import wave
import numpy as np
from scipy import ndimage, signal


def read_mono_wav(path: str) -> tuple[np.ndarray, int]:
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        sw = w.getsampwidth()
        raw = w.readframes(w.getnframes())
    if sw == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    elif sw == 3:
        b = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 3)
        s = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        s = np.where(s & 0x800000, s - 0x1000000, s)
        data = s.astype(np.float64) / 8388608.0
    else:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float64) / 2147483648.0
    if ch > 1:
        data = data.reshape(-1, ch).mean(axis=1)
    return data, sr


def detect_spectral_flux(y: np.ndarray, sr: int) -> tuple[float, list[float], list[float]]:
    nperseg = 2048
    hop = 512
    _, times, Zxx = signal.stft(y, fs=sr, nperseg=nperseg, noverlap=nperseg - hop)
    mag = np.abs(Zxx)
    diff = np.maximum(0.0, np.diff(mag, axis=1, prepend=mag[:, :1]))
    flux = diff.sum(axis=0)
    if flux.max() > 0:
        flux = flux / flux.max()

    # Onset peaks (strict prominence & 140ms minimum refractory window)
    min_dist = max(1, int(0.14 * sr / hop))
    smooth_env = ndimage.uniform_filter1d(flux, size=max(3, int(0.35 * sr / hop)), mode="nearest")
    onset_idx, _ = signal.find_peaks(flux, height=smooth_env * 1.35 + 0.08, distance=min_dist, prominence=0.06)
    onsets = [round(float(times[i]), 3) for i in onset_idx]

    # Tempo estimation via autocorrelation across 85..150 BPM
    ac = np.correlate(flux - flux.mean(), flux - flux.mean(), mode="full")[len(flux) - 1 :]
    fps_flux = sr / hop
    lo_lag = max(1, int(round(fps_flux * 60.0 / 150.0)))
    hi_lag = min(len(ac) - 1, int(round(fps_flux * 60.0 / 85.0)))
    best_lag = lo_lag + int(np.argmax(ac[lo_lag : hi_lag + 1])) if hi_lag > lo_lag else int(fps_flux * 0.52)
    bpm = round(60.0 * fps_flux / max(1, best_lag), 1)

    beat_sec = 60.0 / bpm
    total_sec = len(y) / sr
    # Phase-align grid to strongest initial onset within first 1.2s
    early = [o for o in onsets if 0.0 <= o <= 1.2]
    t0 = early[0] if early else 0.0
    beats = []
    cur = t0 % beat_sec
    while cur < total_sec:
        beats.append(round(float(cur), 3))
        cur += beat_sec
    return bpm, beats, onsets


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("audio_wav", nargs="?", default="public/audio/mix.wav")
    ap.add_argument("--timeline", default="src/timeline.json")
    args = ap.parse_args()

    if not os.path.exists(args.audio_wav):
        raise SystemExit(f"Audio not found: {args.audio_wav}")

    try:
        import librosa  # type: ignore
        y, sr = librosa.load(args.audio_wav, sr=22050, mono=True)
        tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
        bpm = round(float(np.atleast_1d(tempo)[0]), 1)
        beats = [round(float(x), 3) for x in librosa.frames_to_time(beat_frames, sr=sr)]
        onset_frames = librosa.onset.onset_detect(y=y, sr=sr, backtrack=True)
        onsets = [round(float(x), 3) for x in librosa.frames_to_time(onset_frames, sr=sr)]
    except Exception:
        y, sr = read_mono_wav(args.audio_wav)
        bpm, beats, onsets = detect_spectral_flux(y, sr)

    tl = json.load(open(args.timeline, encoding="utf-8")) if os.path.exists(args.timeline) else {}
    tl["bpm"] = bpm
    tl["beats"] = beats
    tl["onsets"] = onsets[:120]
    with open(args.timeline, "w", encoding="utf-8") as f:
        json.dump(tl, f, indent=2)
    print(f"Detected tempo={bpm} BPM, beats={len(beats)}, onsets={len(onsets)} -> {args.timeline}")


if __name__ == "__main__":
    main()

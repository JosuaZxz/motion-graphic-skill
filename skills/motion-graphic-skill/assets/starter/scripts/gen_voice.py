"""Synthesize natural male narration (EN or ID via Fish Audio s2-pro) + Whisper word timestamps, OR write silent timeline for beat_only mode."""
from difflib import SequenceMatcher
import json
import os
import re
import subprocess
import numpy as np
import requests
from faster_whisper import WhisperModel
from dsp import SR, ns, read_wav, write_wav, st

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
VOICE_DIR = os.path.join(ROOT, "public", "audio")

# Modes: "voiceover" | "beat_only"
AUDIO_MODE = os.environ.get("AUDIO_MODE", "voiceover")
VOICE_LANG = os.environ.get("VOICE_LANG", "en")  # "en" | "id"

VOICES = {
    "en": os.environ.get("FISH_REF_ID", "536d3a5e000945adb7038665781a4aca"),  # Ethan (~105 Hz conversational)
    "id": os.environ.get("FISH_REF_ID", "a819cf68dbeb4a5a991954250bd5ab24"),  # Pria Muda Jelas (~121 Hz clear ID)
}
CACHE_DIR = os.path.join(VOICE_DIR, f"_lines_fish_{VOICE_LANG}")
MODEL_HDR = "s2-pro"
FPS = 30

# Starter 3-beat script (replace with project script; keep speed ~1.00-1.05 for natural cadence)
# Tuple: (line_id, display_text, tts_text, fish_speed, lead_in_sec, gap_after_sec)
SCRIPT_LINES = [
    (
        "s1_hook",
        "Every scroll stops on clean typography and motion that moves through one clear space.",
        "Every scroll stops on clean typography and motion that moves through one clear space.",
        1.02,
        0.25,
        0.55,
    ),
    (
        "s2_demo",
        "No disconnected slides, just smooth whip-pans, interactive UI, and sound locked to every frame.",
        "No disconnected slides, just smooth whip pans, interactive U I, and sound locked to every frame.",
        1.02,
        0.20,
        0.55,
    ),
    (
        "s3_cta",
        "Comment MOTION below and I'll send you every template and link you need.",
        "Comment MOTION below and I'll send you every template and link you need.",
        1.00,
        0.20,
        1.80,
    ),
]


def norm_word(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def align_tokens(display_tokens: list[str], raw_words: list[tuple[str, float, float]], total_dur: float) -> list[dict]:
    n = len(display_tokens)
    if not raw_words:
        step = total_dur / max(1, n)
        return [{"w": tok, "s": i * step, "e": (i + 1) * step} for i, tok in enumerate(display_tokens)]

    exp_norm = [norm_word(t) for t in display_tokens]
    got_norm = [norm_word(w[0]) for w in raw_words]
    sm = SequenceMatcher(None, exp_norm, got_norm, autojunk=False)
    anchors: list[tuple[int, float, float]] = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                _, ws, we = raw_words[j1 + k]
                anchors.append((i1 + k, ws, we))
        elif tag == "replace" and i2 > i1 and j2 > j1:
            span_s, span_e = raw_words[j1][1], raw_words[j2 - 1][2]
            cnt = i2 - i1
            for k in range(cnt):
                anchors.append((i1 + k, span_s + (span_e - span_s) * (k / cnt), span_s + (span_e - span_s) * ((k + 1) / cnt)))

    starts: list[float | None] = [None] * n
    ends: list[float | None] = [None] * n
    for idx, ws, we in anchors:
        starts[idx] = ws
        ends[idx] = we

    last_t = max(0.0, raw_words[0][1])
    i = 0
    while i < n:
        if starts[i] is not None:
            last_t = float(ends[i])  # type: ignore[arg-type]
            i += 1
            continue
        j = i
        while j < n and starts[j] is None:
            j += 1
        next_t = float(starts[j]) if j < n else raw_words[-1][2]  # type: ignore[arg-type]
        next_t = max(last_t + 0.05 * (j - i), next_t)
        cnt = j - i
        for k in range(cnt):
            starts[i + k] = last_t + (next_t - last_t) * (k / cnt)
            ends[i + k] = last_t + (next_t - last_t) * ((k + 1) / cnt)
        last_t = next_t
        i = j

    out = []
    prev_e = 0.0
    for idx, tok in enumerate(display_tokens):
        s = max(prev_e, float(starts[idx] or 0.0))
        e = max(s + 0.05, min(total_dur, float(ends[idx] or (s + 0.05))))
        out.append({"w": tok, "s": s, "e": e})
        prev_e = s
    return out


def write_beat_only(total_sec: float = 14.0) -> None:
    os.makedirs(VOICE_DIR, exist_ok=True)
    total_frames = int(round(total_sec * FPS))
    words_json = os.path.join(VOICE_DIR, "words.json")
    with open(words_json, "w", encoding="utf-8") as f:
        json.dump({"audioMode": "beat_only", "totalSec": total_sec, "totalFrames": total_frames, "fps": FPS, "words": []}, f, indent=2)
    print(f"Wrote beat_only words.json ({total_sec:.2f}s / {total_frames} frames)")


def main() -> None:
    if AUDIO_MODE == "beat_only":
        write_beat_only()
        return

    api_key = os.environ.get("FISH_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("FISH_API_KEY environment variable is required when AUDIO_MODE='voiceover'.")

    os.makedirs(CACHE_DIR, exist_ok=True)
    ref_id = VOICES.get(VOICE_LANG, VOICES["en"])
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json", "model": MODEL_HDR}
    wm = WhisperModel("small", device="cpu", compute_type="int8")

    cursor_sec = 0.0
    segments_audio: list[tuple[float, np.ndarray]] = []
    all_words: list[dict] = []
    line_records: list[dict] = []

    for lid, disp_text, tts_text, fspeed, lead_in, gap_after in SCRIPT_LINES:
        raw_mp3 = os.path.join(CACHE_DIR, f"{lid}.mp3")
        trim_wav = os.path.join(CACHE_DIR, f"{lid}_trim.wav")
        eq_wav = os.path.join(CACHE_DIR, f"{lid}_eq.wav")

        if not os.path.exists(raw_mp3):
            resp = requests.post(
                "https://api.fish.audio/v1/tts",
                headers=headers,
                json={"text": tts_text, "reference_id": ref_id, "format": "mp3", "normalize": True, "temperature": 0.54, "top_p": 0.66, "prosody": {"speed": fspeed}},
                timeout=60,
            )
            resp.raise_for_status()
            with open(raw_mp3, "wb") as f:
                f.write(resp.content)

        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-i", raw_mp3,
            "-af", "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.04,areverse",
            "-ar", str(SR), "-ac", "1", trim_wav,
        ], check=True)
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-i", trim_wav,
            "-af", "highpass=f=65,acompressor=threshold=-18dB:ratio=2.2:attack=5:release=60,aresample=48000",
            "-ar", str(SR), "-ac", "1", eq_wav,
        ], check=True)

        wav_raw, _ = read_wav(eq_wav)
        wav_data = wav_raw[0] if wav_raw.ndim > 1 else wav_raw
        dur = len(wav_data) / SR

        scene_start = cursor_sec
        speech_start = round(scene_start + lead_in, 4)
        speech_end = round(speech_start + dur, 4)
        scene_end = round(round((speech_end + gap_after) * FPS) / FPS, 4)

        segs, _ = wm.transcribe(eq_wav, language=VOICE_LANG, word_timestamps=True, initial_prompt=disp_text, vad_filter=False)
        raw_words = [(w.word.strip(), max(0.0, float(w.start)), max(float(w.start) + 0.04, float(w.end))) for seg in segs for w in (seg.words or [])]

        tokens = align_tokens(disp_text.split(), raw_words, dur)
        for t in tokens:
            s_abs = round(speech_start + t["s"], 4)
            e_abs = round(max(s_abs + 0.05, speech_start + t["e"]), 4)
            all_words.append({"w": t["w"], "s": s_abs, "e": e_abs, "startMs": int(round(s_abs * 1000)), "endMs": int(round(e_abs * 1000)), "line": lid})

        segments_audio.append((speech_start, wav_data))
        line_records.append({"id": lid, "sceneStart": round(scene_start, 4), "speechStart": speech_start, "speechEnd": speech_end, "sceneEnd": scene_end, "dur": round(dur, 3), "text": disp_text})
        cursor_sec = scene_end

    total_frames = int(round(cursor_sec * FPS))
    total_dur = total_frames / FPS
    master_voice = np.zeros(int(round(total_dur * SR)), dtype=np.float64)
    for sp_start, arr in segments_audio:
        i0 = ns(sp_start)
        i1 = min(len(master_voice), i0 + len(arr))
        if i1 > i0:
            master_voice[i0:i1] += arr[: i1 - i0]

    write_wav(os.path.join(VOICE_DIR, "voice.wav"), st(master_voice), 24)
    with open(os.path.join(VOICE_DIR, "words.json"), "w", encoding="utf-8") as f:
        json.dump({"audioMode": "voiceover", "lang": VOICE_LANG, "refId": ref_id, "totalSec": round(total_dur, 4), "totalFrames": total_frames, "fps": FPS, "lines": line_records, "words": all_words}, f, indent=2)

    timeline = {
        "fps": FPS,
        "totalSec": round(total_dur, 4),
        "totalFrames": total_frames,
        "stations": [
            {"id": r["id"], "start": r["sceneStart"], "speech": r["speechStart"], "end": r["sceneEnd"]}
            for r in line_records
        ],
    }
    with open(os.path.join(ROOT, "src", "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(timeline, f, indent=2)

    print(f"Summary: {total_dur:.3f}s ({total_frames} frames), words={len(all_words)}")


if __name__ == "__main__":
    main()

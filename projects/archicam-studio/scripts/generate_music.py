"""Compose an original Calm Architectural Luxury soundtrack locally (48 kHz stereo WAV).

Zero external samples, zero API calls. 90 BPM (beat = 20 frames @ 30fps, 1 bar = 80 frames).
Designed for smooth ducking beneath French architectural narration.
"""
import json
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)

RATE = 48000
BPM = 90.0
BEAT = 60.0 / BPM          # 0.666667s -> 20 frames @ 30fps
BAR = BEAT * 4             # 2.666667s -> 80 frames @ 30fps
DURATION = 96.0            # 36 bars (~96s, cleanly longer than any 65-85s cut)


def mtof(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def add_note(buf: np.ndarray, start_s: float, dur_s: float, midi: float, amp: float, pan: float, kind: str) -> None:
    i0 = int(round(start_s * RATE))
    n = min(int(round(dur_s * RATE)), len(buf) - i0)
    if i0 < 0 or n <= 0:
        return
    t = np.arange(n, dtype=np.float32) / RATE
    f = mtof(midi)

    if kind == "piano":
        # Warm felt-piano tone: gentle attack, soft harmonic partials
        attack = 1.0 - np.exp(-t * 140.0)
        decay = np.exp(-t * 1.95) * np.minimum(1.0, (dur_s - t) * 18.0)
        sig = (
            np.sin(2 * np.pi * f * t)
            + 0.28 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 2.6)
            + 0.09 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 4.5)
        ) * attack * decay
    elif kind == "pad":
        # Lush warm string/pad swell across bar
        env = np.minimum(t / 0.85, 1.0) * np.minimum((dur_s - t) / 0.95, 1.0)
        env = np.clip(env, 0.0, 1.0)
        sig = (
            0.65 * np.sin(2 * np.pi * f * t)
            + 0.35 * np.sin(2 * np.pi * (f * 1.0018) * t)
            + 0.14 * np.sin(2 * np.pi * (f * 2.0) * t)
        ) * env
    else:
        # Sub-warm acoustic upright bass root
        attack = 1.0 - np.exp(-t * 60.0)
        decay = np.exp(-t * 1.6) * np.minimum(1.0, (dur_s - t) * 14.0)
        sig = (
            0.85 * np.sin(2 * np.pi * f * t)
            + 0.22 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3.0)
        ) * attack * decay

    left_gain = np.sqrt(max(0.0, (1.0 - pan) * 0.5)) * amp
    right_gain = np.sqrt(max(0.0, (1.0 + pan) * 0.5)) * amp
    buf[i0 : i0 + n, 0] += sig * left_gain
    buf[i0 : i0 + n, 1] += sig * right_gain


def compose() -> None:
    n_samples = int(round(DURATION * RATE))
    mix = np.zeros((n_samples, 2), dtype=np.float32)

    # Architectural Progression: Dm9 -> Bbmaj7 -> Fmaj7 -> C6/A
    chords = [
        {"bass": 38, "pad": [50, 57, 60, 64], "arp": [62, 65, 69, 72, 74, 72]},
        {"bass": 34, "pad": [46, 53, 57, 60], "arp": [58, 62, 65, 69, 70, 69]},
        {"bass": 41, "pad": [53, 57, 60, 64], "arp": [60, 64, 67, 72, 76, 72]},
        {"bass": 45, "pad": [48, 55, 60, 64], "arp": [60, 64, 67, 71, 74, 71]},
    ]

    bar_idx = 0
    t_bar = 0.0
    while t_bar < DURATION - 0.5:
        c = chords[bar_idx % len(chords)]
        # Warm string pad holding each bar
        for j, note in enumerate(c["pad"]):
            add_note(mix, t_bar, BAR + 0.35, note, amp=0.055, pan=(j - 1.5) * 0.28, kind="pad")

        # Deep acoustic bass on beat 1 and beat 3
        add_note(mix, t_bar, BEAT * 2.2, c["bass"], amp=0.14, pan=0.0, kind="bass")
        add_note(mix, t_bar + BEAT * 2.5, BEAT * 1.4, c["bass"] + 7, amp=0.075, pan=0.05, kind="bass")

        # Gentle felt-piano arpeggio pattern synced on 8th notes
        offsets = [0.0, 0.5, 1.0, 1.5, 2.0, 3.0]
        for k, beat_off in enumerate(offsets):
            note = c["arp"][k % len(c["arp"])]
            pan = -0.35 + 0.7 * (k / max(1, len(offsets) - 1))
            add_note(mix, t_bar + beat_off * BEAT, BEAT * 1.85, note, amp=0.095, pan=pan, kind="piano")

        # Subtle uplifting signature bell note every 2 bars
        if bar_idx % 2 == 1:
            add_note(mix, t_bar + BEAT * 3.5, BEAT * 2.2, c["arp"][-1] + 12, amp=0.045, pan=0.25, kind="piano")

        t_bar += BAR
        bar_idx += 1

    # Soft studio brush pulse on beats 2 & 4 after bar 2
    rng = np.random.default_rng(4242)
    b = 2
    while b * BAR < DURATION - 1.0:
        for beat_hit in (1.0, 3.0):
            at = b * BAR + beat_hit * BEAT
            i0 = int(round(at * RATE))
            n = min(int(0.09 * RATE), n_samples - i0)
            if n > 0:
                lt = np.arange(n, dtype=np.float32) / RATE
                noise = rng.normal(0.0, 1.0, n).astype(np.float32)
                noise = np.convolve(noise, np.ones(7, dtype=np.float32) / 7.0, mode="same")
                brush = noise * np.exp(-lt * 52.0) * (1.0 - np.exp(-lt * 900.0)) * 0.022
                mix[i0 : i0 + n, 0] += brush
                mix[i0 : i0 + n, 1] += brush * 0.9
        b += 1

    # Gentle stereo fade in/out + warm soft-clip normalization
    t_all = np.arange(n_samples, dtype=np.float32) / RATE
    master_env = np.minimum(t_all / 1.5, 1.0) * np.minimum((DURATION - t_all) / 3.0, 1.0)
    mix *= np.clip(master_env, 0.0, 1.0)[:, None]
    mix = np.tanh(mix)
    peak = float(np.max(np.abs(mix)))
    if peak > 1e-6:
        mix *= 0.24 / peak

    pcm = (np.clip(mix, -1.0, 1.0) * 32767.0).astype("<i2").tobytes()
    out_wav = OUT_DIR / "archicam_theme.wav"
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(RATE)
        wf.writeframes(pcm)

    meta = {
        "file": "audio/archicam_theme.wav",
        "sampleRate": RATE,
        "channels": 2,
        "bpm": BPM,
        "durationSeconds": DURATION,
        "framesPerBeatAt30Fps": 20,
    }
    (OUT_DIR / "music_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"Musique composée localement -> {out_wav} ({DURATION}s @ {RATE} Hz)")


if __name__ == "__main__":
    compose()

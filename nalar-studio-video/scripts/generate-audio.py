#!/usr/bin/env python3
"""
Deterministic 120 BPM studio electronic score + frame-accurate SFX generator for NALAR (22.0s @ 30fps, 660 frames).
Outputs 44.1 kHz stereo PCM WAV into public/audio/nalar-soundtrack.wav with zero external audio dependencies.
"""
import math
import os
import random
import struct
import wave

SAMPLE_RATE = 44100
DURATION_SEC = 22.0
FPS = 30
NUM_SAMPLES = int(SAMPLE_RATE * DURATION_SEC)

# Clean deterministic seed so soundtrack matches identically across runs
rng = random.Random(20261230)

left = [0.0] * NUM_SAMPLES
right = [0.0] * NUM_SAMPLES


def add_stereo(t_start: float, dur: float, fn, amp: float = 0.2, pan: float = 0.0):
    i0 = max(0, int(t_start * SAMPLE_RATE))
    i1 = min(NUM_SAMPLES, int((t_start + dur) * SAMPLE_RATE))
    l_gain = amp * math.cos((pan + 1.0) * math.pi / 4.0)
    r_gain = amp * math.sin((pan + 1.0) * math.pi / 4.0)
    # Center-balance at pan=0 => both ~0.707 * amp
    if abs(pan) < 1e-6:
        l_gain = amp
        r_gain = amp
    for i in range(i0, i1):
        lt = (i - i0) / SAMPLE_RATE
        s = fn(lt, dur)
        left[i] += s * l_gain
        right[i] += s * r_gain


def add_kick(t: float, punch: float = 0.45):
    def fn(lt: float, dur: float):
        env = math.exp(-lt * 16.0)
        freq = 54.0 + 130.0 * math.exp(-lt * 42.0)
        phase = 2.0 * math.pi * (54.0 * lt + (130.0 / 42.0) * (1.0 - math.exp(-lt * 42.0)))
        click = math.exp(-lt * 220.0) * 0.45
        return (math.sin(phase) + click) * env

    add_stereo(t, 0.28, fn, amp=punch, pan=0.0)


def add_snare(t: float, amp: float = 0.22):
    # Pre-bake noise slice deterministically
    n_len = int(0.18 * SAMPLE_RATE)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n_len)]

    def fn(lt: float, dur: float):
        idx = min(n_len - 1, int(lt * SAMPLE_RATE))
        body = math.sin(2.0 * math.pi * 195.0 * lt) * math.exp(-lt * 28.0)
        nz = noise[idx] * math.exp(-lt * 22.0)
        return 0.45 * body + 0.65 * nz

    add_stereo(t, 0.18, fn, amp=amp, pan=0.05)


def add_hat(t: float, amp: float = 0.08, pan: float = 0.18):
    n_len = int(0.06 * SAMPLE_RATE)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n_len)]

    def fn(lt: float, dur: float):
        idx = min(n_len - 1, int(lt * SAMPLE_RATE))
        prev = noise[max(0, idx - 1)]
        hp = noise[idx] - 0.85 * prev  # bright hi-hat feel
        return hp * math.exp(-lt * 65.0)

    add_stereo(t, 0.06, fn, amp=amp, pan=pan)


def add_pluck(t: float, freq: float, dur: float = 0.34, amp: float = 0.16, pan: float = 0.0):
    def fn(lt: float, d: float):
        attack = min(1.0, lt / 0.008)
        env = attack * math.exp(-lt * 10.5)
        f1 = math.sin(2.0 * math.pi * freq * lt)
        f2 = 0.35 * math.sin(2.0 * math.pi * freq * 2.0 * lt) * math.exp(-lt * 16.0)
        f3 = 0.15 * math.sin(2.0 * math.pi * freq * 3.0 * lt) * math.exp(-lt * 24.0)
        return (f1 + f2 + f3) * env

    add_stereo(t, dur, fn, amp=amp, pan=pan)


def add_pad_chord(t: float, freqs: list[float], dur: float, amp: float = 0.09):
    def fn(lt: float, d: float):
        fade_in = min(1.0, lt / 0.12)
        fade_out = min(1.0, max(0.0, (d - lt) / 0.25))
        s = 0.0
        for idx, f in enumerate(freqs):
            detune = 1.0 + (idx - 1) * 0.0022
            s += math.sin(2.0 * math.pi * f * lt) * 0.65
            s += math.sin(2.0 * math.pi * f * detune * lt) * 0.35
        return (s / max(1, len(freqs))) * fade_in * fade_out

    add_stereo(t, dur, fn, amp=amp, pan=0.0)


def add_whoosh(t: float, dur: float = 0.32, amp: float = 0.18, up: bool = True):
    n_len = int(dur * SAMPLE_RATE)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n_len)]
    lp = 0.0

    def fn(lt: float, d: float):
        nonlocal lp
        idx = min(n_len - 1, int(lt * SAMPLE_RATE))
        u = lt / max(1e-6, d)
        env = math.sin(math.pi * u) ** 1.4
        cutoff = 0.04 + (0.36 * u if up else 0.36 * (1.0 - u))
        lp = lp + cutoff * (noise[idx] - lp)
        return lp * env

    add_stereo(t, dur, fn, amp=amp, pan=-0.12 if up else 0.12)


def add_radar_ping(t: float):
    def fn(lt: float, d: float):
        env = min(1.0, lt / 0.005) * math.exp(-lt * 6.5)
        tone = math.sin(2.0 * math.pi * 1174.66 * lt) + 0.35 * math.sin(2.0 * math.pi * 1760.0 * lt)
        return tone * env

    add_stereo(t, 0.55, fn, amp=0.18, pan=0.0)


def add_crt_zap(t: float, dur: float = 0.45):
    def fn(lt: float, d: float):
        u = lt / max(1e-6, d)
        env = min(1.0, lt / 0.01) * math.exp(-lt * 5.0)
        buzz = math.sin(2.0 * math.pi * 60.0 * lt) * 0.45
        drop = math.sin(2.0 * math.pi * (420.0 * (1.0 - 0.7 * u)) * lt) * 0.55
        return (buzz + drop) * env

    add_stereo(t, dur, fn, amp=0.22, pan=0.0)


def add_logo_chime(t: float):
    # Uplifting crystal major-9th triad for NALAR brand reveal
    notes = [587.33, 739.99, 880.0, 1174.66, 1479.98]  # D5 F#5 A5 D6 F#6
    for idx, f in enumerate(notes):
        def make_fn(freq_val: float):
            def fn(lt: float, d: float):
                env = min(1.0, lt / 0.008) * math.exp(-lt * 3.8)
                return (math.sin(2.0 * math.pi * freq_val * lt) + 0.25 * math.sin(4.0 * math.pi * freq_val * lt)) * env
            return fn
        add_stereo(t + idx * 0.045, 0.95, make_fn(f), amp=0.11, pan=(idx - 2) * 0.14)


def add_sub_boom(t: float):
    def fn(lt: float, d: float):
        env = math.exp(-lt * 4.5)
        f = 78.0 * math.exp(-lt * 3.2) + 38.0
        return math.sin(2.0 * math.pi * f * lt) * env

    add_stereo(t, 0.85, fn, amp=0.40, pan=0.0)


# 1) Groove grid at 120 BPM (beat = 0.5s). Tension drops during dark CRT beat (7.5s-10.0s), swells big at 10.0s!
chord_prog = [
    [293.66, 369.99, 440.00],  # D major (D4 F#4 A4)
    [246.94, 293.66, 369.99],  # B minor (B3 D4 F#4)
    [196.00, 246.94, 293.66],  # G major (G3 B3 D4)
    [220.00, 277.18, 329.63],  # A major (A3 C#4 E4)
]

melody_freqs = [587.33, 739.99, 880.00, 659.25, 587.33, 739.99, 987.77, 880.00]

beat_idx = 0
t = 0.0
while t < 20.5:
    bar = beat_idx // 4
    beat_in_bar = beat_idx % 4
    in_crt_drop = 7.45 <= t < 9.95
    in_outro = t >= 20.2

    if not in_crt_drop and not in_outro:
        # Four-on-the-floor kick after hook (t >= 1.0), gentle tick at intro
        if t >= 1.0:
            add_kick(t, punch=0.44 if t >= 10.0 else 0.34)
            if beat_in_bar in (1, 3):
                add_snare(t, amp=0.22 if t >= 10.0 else 0.16)
            add_hat(t + 0.25, amp=0.09 if t >= 10.0 else 0.06, pan=0.18 if beat_in_bar % 2 == 0 else -0.18)

        # Arpeggiated plucks driving SaaS momentum
        chord = chord_prog[bar % len(chord_prog)]
        add_pluck(t, melody_freqs[beat_idx % len(melody_freqs)], amp=0.13 if t >= 10.0 else 0.10, pan=-0.15 if beat_idx % 2 == 0 else 0.15)
        add_pluck(t + 0.25, chord[(beat_in_bar + 1) % 3], amp=0.09, pan=0.18 if beat_idx % 2 == 0 else -0.18)

        # Warm studio pad per bar once app/3D enters
        if beat_in_bar == 0:
            add_pad_chord(t, chord, 1.95, amp=0.12 if t >= 10.0 else 0.06)

    t += 0.5
    beat_idx += 1

# 2) Frame-accurate transition SFX cues matching scene cuts @ 30fps
# 0.93s (f28) Radar ping + zoom whoosh
add_radar_ping(0.93)
add_whoosh(1.25, dur=0.28, amp=0.20, up=True)
add_radar_ping(1.65)
# 2.67s (f80) Ribbon sweeps & fan-out whoosh
add_whoosh(2.67, dur=0.25, amp=0.18, up=True)
add_whoosh(3.75, dur=0.22, amp=0.14, up=False)
add_whoosh(5.15, dur=0.30, amp=0.22, up=True)
# 6.60s (f198) Whip pan into Progres melambat.
add_whoosh(6.55, dur=0.32, amp=0.24, up=False)
# 8.07s (f242) CRT blackout power-cut & glitch zap
add_crt_zap(8.05, dur=0.50)
add_whoosh(9.50, dur=0.30, amp=0.25, up=True)
# 9.73s (f292) HERO 3D Scroll Landing Page arrival impact!
add_sub_boom(9.73)
add_logo_chime(9.78)
# Feature badge pops
for ft in [10.4, 10.9, 11.4, 11.9, 12.4]:
    add_pluck(ft, 1174.66, dur=0.14, amp=0.11, pan=0.0)
# 14.40s (f432) Workspace bento strip & pill stack transitions
add_whoosh(14.35, dur=0.28, amp=0.22, up=True)
for st_idx, st_t in enumerate([15.85, 16.25, 16.65]):
    add_pluck(st_t, [587.33, 659.25, 880.0][st_idx], dur=0.24, amp=0.16, pan=0.0)
# 18.00s (f540) Twin-Leaf Logo reveal + Chime @ settle (f566 = 18.87s)
add_whoosh(17.95, dur=0.26, amp=0.19, up=False)
add_logo_chime(18.82)
# 20.40s (f612) Dark @Haedar. Signature sub-drop outro
add_sub_boom(20.40)

# Soft limiter & WAV export
out_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "audio")
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "nalar-soundtrack.wav")

with wave.open(out_path, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SAMPLE_RATE)
    frames = bytearray()
    for i in range(NUM_SAMPLES):
        # Soft tanh saturation preserves warmth without clipping
        ls = math.tanh(left[i] * 0.92) * 0.92
        rs = math.tanh(right[i] * 0.92) * 0.92
        frames.extend(struct.pack("<hh", int(ls * 32767), int(rs * 32767)))
    wf.writeframes(bytes(frames))

print(f"Generated {out_path} ({os.path.getsize(out_path)} bytes, {DURATION_SEC}s)")

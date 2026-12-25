#!/usr/bin/env python3
"""Generate the Travel Rats achievement sounds (original, royalty-free).

Pure Python, no dependencies. Run from mobile/:
    python3 scripts/generate-sounds.py
Writes short 16-bit mono WAV files to assets/sounds/.
"""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
PEAK = 0.45  # quiet on purpose; fine-tune playback with VOLUME in src/lib/sounds.ts
OUT = Path(__file__).resolve().parent.parent / 'assets' / 'sounds'

NOTES = {'G4': 392.0, 'C5': 523.25, 'D5': 587.33, 'E5': 659.26, 'F#5': 739.99, 'G5': 783.99,
         'A5': 880.0, 'B5': 987.77, 'C6': 1046.5, 'D6': 1174.66, 'E6': 1318.51, 'G6': 1567.98,
         'A6': 1760.0, 'C7': 2093.0, 'D7': 2349.32, 'E7': 2637.02, 'F#6': 1479.98}


def wave_value(kind, phase):
    if kind == 'sine':
        return math.sin(phase)
    if kind == 'triangle':
        return 2 / math.pi * math.asin(math.sin(phase))
    if kind == 'square':  # band-limited (first odd harmonics) so it stays soft
        return sum(math.sin(phase * h) / h for h in (1, 3, 5, 7)) * 0.9
    if kind == 'pluck':  # kalimba-like: mostly fundamental, a touch of octave
        return math.sin(phase) + 0.18 * math.sin(phase * 2)
    if kind == 'bell':  # inharmonic partials fade faster than the fundamental
        return math.sin(phase) + 0.35 * math.sin(phase * 2.76) + 0.15 * math.sin(phase * 5.4)
    raise ValueError(kind)


def tone(freq, dur, kind='sine', vol=0.5, attack=0.005, decay=None, vibrato=0.0, glide_to=None):
    """One note with an attack and an exponential (or sustained) decay."""
    n = int(dur * RATE)
    decay = decay if decay is not None else dur / 3
    out, phase = [], 0.0
    for i in range(n):
        t = i / RATE
        f = freq if glide_to is None else freq + (glide_to - freq) * (t / dur)
        if vibrato:
            f *= 1 + vibrato * math.sin(2 * math.pi * 5.5 * t) * min(1, t / 0.15)
        phase += 2 * math.pi * f / RATE
        env = min(1, t / attack) * math.exp(-t / decay)
        env *= min(1, (n - i) / (0.015 * RATE))  # click-free tail
        out.append(vol * env * wave_value(kind, phase))
    return out


def noise(dur, vol, decay, rng):
    n = int(dur * RATE)
    return [vol * math.exp(-(i / RATE) / decay) * rng.uniform(-1, 1) for i in range(n)]


def mix(length, parts):
    buf = [0.0] * int(length * RATE)
    for start, samples in parts:
        offset = int(start * RATE)
        for i, value in enumerate(samples):
            if offset + i < len(buf):
                buf[offset + i] += value
    return buf


def echo(buf, delays=((0.11, 0.12),)):
    out = list(buf)
    for delay, gain in delays:
        d = int(delay * RATE)
        for i in range(d, len(buf)):
            out[i] += buf[i - d] * gain
    return out


def save(name, buf):
    peak = max(abs(v) for v in buf) or 1
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b''.join(struct.pack('<h', int(v / peak * PEAK * 32767)) for v in buf))


def arpeggio(notes, start, spacing, kind, vol, dur):
    return [(start + i * spacing, tone(NOTES[n], dur, kind, vol, decay=dur / 2.5)) for i, n in enumerate(notes)]


def pluck(note, start, vol=0.3, dur=0.4, decay=0.12):
    return (start, tone(NOTES[note], dur, 'pluck', vol, attack=0.004, decay=decay))


def main():
    rng = random.Random(7)

    # Check-in: a soft paper tap and two light plucks.
    save('stamp', echo(mix(0.55, [
        (0.0, tone(240, 0.05, 'sine', 0.25, attack=0.002, decay=0.015, glide_to=140)),
        pluck('B5', 0.05, 0.22, 0.2, 0.06),
        pluck('E6', 0.12, 0.26, 0.4, 0.12),
    ])))

    # Medals grow by one note per metal: copper 2, silver 3, gold 4 + a quiet shimmer.
    save('medal-copper', echo(mix(0.6, [pluck('C6', 0.0), pluck('E6', 0.09, dur=0.5, decay=0.15)])))
    save('medal-silver', echo(mix(0.7, [
        pluck('D6', 0.0), pluck('F#6', 0.08), pluck('A6', 0.16, dur=0.5, decay=0.16),
        (0.16, tone(NOTES['A6'], 0.5, 'sine', 0.06, attack=0.03, decay=0.2)),
    ])))
    save('medal-gold', echo(mix(1.0, [
        pluck('C6', 0.0), pluck('E6', 0.07), pluck('G6', 0.14), pluck('C7', 0.21, dur=0.7, decay=0.2),
        (0.21, tone(NOTES['G6'], 0.7, 'sine', 0.06, attack=0.06, decay=0.3, vibrato=0.004)),
        *[(0.3 + i * 0.09, tone(NOTES[rng.choice(['D7', 'E7'])], 0.12, 'sine', 0.035, decay=0.04)) for i in range(4)],
    ])))

    # Level up: a light rising chime that settles on a soft, held note.
    save('level-up', echo(mix(1.0, [
        pluck('G5', 0.0, 0.22), pluck('C6', 0.08, 0.24), pluck('E6', 0.16, 0.26),
        pluck('G6', 0.26, 0.28, dur=0.7, decay=0.25),
        (0.26, tone(NOTES['C6'], 0.7, 'sine', 0.08, attack=0.05, decay=0.3, vibrato=0.004)),
    ])))

    # Item unlocked: five tiny, quiet sparkles.
    save('unlock', echo(mix(0.6, [
        (i * 0.05, tone(NOTES[n], 0.2, 'sine', 0.16, attack=0.003, decay=0.06))
        for i, n in enumerate(['E6', 'G6', 'A6', 'C7', 'E7'])
    ])))


if __name__ == '__main__':
    main()

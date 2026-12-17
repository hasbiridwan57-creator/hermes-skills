"""Music bed for 'Malam Menuju Fajar' — 120s cinematic pixel cityscape.
Synthwave pad progression (A minor) + rain/whoosh ambience + a riser into the dawn shot.
Run from procedural-sfx/scripts/."""
from sfx import Mix
from sfx.synth import pad, envelope, whoosh, riser, impact, chime
import numpy as np

DURATION = 120.0
mix = Mix(DURATION, seed=11)

# A minor progression: Am - F - C - G (8s each, loops 3x over 96s) then resolve to Am -> F -> Am
A2, C3, E3, F2, G2, D3 = 110.0, 130.81, 164.81, 87.31, 98.0, 146.83
prog = [
    (0,   [A2, C3, E3]),
    (8,   [F2, C3, D3]),
    (16,  [C3, E3, G2]),
    (24,  [G2, D3, F2]),
    (32,  [A2, C3, E3]),
    (40,  [F2, C3, D3]),
    (48,  [C3, E3, G2]),
    (56,  [G2, D3, F2]),
    (64,  [A2, C3, E3]),
    (72,  [F2, C3, D3]),
    (80,  [C3, E3, G2]),
    (88,  [G2, D3, F2]),
    (96,  [A2, C3, E3]),
    (104, [F2, A2, C3]),
    (112, [A2, C3, E3]),
]

# pad bed (stereo). Apply our own gain envelope by scaling segments via put_stereo at each chord.
def _env_gain(t):
    pts = [(0, 0.0), (6, 0.035), (88, 0.035), (92, 0.05), (112, 0.05), (120, 0.0)]
    for (t0, g0), (t1, g1) in zip(pts, pts[1:]):
        if t0 <= t <= t1:
            return g0 + (g1 - g0) * (t - t0) / max(t1 - t0, 1e-6)
    return 0.0

chords = prog
for idx, (start, freqs) in enumerate(chords):
    end = chords[idx + 1][0] if idx + 1 < len(chords) else DURATION
    seg_dur = end - start
    if seg_dur <= 0:
        continue
    # render a single chord segment and fade it at both ends
    left, right = pad(seg_dur, [(0.0, freqs)], detune=0.6)
    # manual fade in/out on the segment
    n = left.shape[-1] if hasattr(left, "shape") else len(left)
    fade = np.ones(n)
    fi = int(0.6 * 48000); fo = int(0.6 * 48000)
    fade[:fi] = np.linspace(0, 1, fi)
    fade[-fo:] = np.linspace(1, 0, fo)
    left = left * fade; right = right * fade
    mid_gain = _env_gain(start + seg_dur / 2)
    mix.put_stereo(start, left, right, gain=max(mid_gain, 0.01))

# rain: dense filtered noise via many soft whooshes (band noise) throughout night shots 0-90s
import random
random.seed(7)
t = 0.0
while t < 92.0:
    dur = random.uniform(0.5, 1.2)
    f0 = random.uniform(1800, 3200)
    f1 = random.uniform(1500, 2800)
    s = whoosh(dur, f0, f1, peak=0.02)
    pan = random.uniform(-0.6, 0.6)
    mix.put(t, s, gain=0.9, pan=pan)
    t += random.uniform(0.08, 0.22)

# rain fades out by dawn (drips only 92-100s)
t = 92.0
while t < 100.0:
    dur = random.uniform(0.4, 0.9)
    s = whoosh(dur, 2200, 1800, peak=0.012)
    mix.put(t, s, gain=0.7, pan=random.uniform(-0.4, 0.4))
    t += random.uniform(0.3, 0.6)

# riser into dawn (shot4 starts at 90s), impact at first sunlight ~93s
mix.put(84.0, riser(6.0, 220.0, 880.0), gain=0.5)
mix.put(90.0, impact(2.2), gain=0.85)

# gentle chime payoff at sunrise
mix.put(90.5, chime([440.0, 554.37, 659.25], 3.5, tau=0.9), gain=0.55)

stats = mix.master(target_lufs=-14.0)
mix.write("bed.wav")
print("stats", stats)

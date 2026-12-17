"""Demo cue sheet — builds a short sound bed for a 12 s motion graphic.

Every beat is an ABSOLUTE time (seconds), so no timeline.json is needed.
Use this as a template for videos built outside the claude-motion repo.

    python3 scripts/render.py scripts/cues_demo.py --out out/demo.wav
"""
from sfx.synth import blip, chime, click, impact, pad, pop, riser, whoosh

DURATION = 12.0
OUT = "out/demo.wav"
TARGET_LUFS = -14.0

# D major bed: Dmaj7(add9) -> Bm7 -> Gmaj9 -> A. Frequencies in Hz.
BED = [
    (0.0, [146.83, 220.0, 293.66, 369.99, 554.37]),   # Dmaj7(add9)
    (3.0, [123.47, 220.0, 293.66, 369.99, 493.88]),   # Bm7
    (6.0, [98.0, 196.0, 293.66, 369.99, 440.0]),      # Gmaj9
    (9.0, [110.0, 220.0, 277.18, 329.63, 440.0]),     # A
]
POP_NOTES = [1046.5, 1318.5, 1568.0, 2093.0]


def score(mix, tl):
    put = mix.put
    # music bed under everything
    mix.put_stereo(0, *pad(DURATION, BED), gain=0.03)

    # hook: whoosh + chime
    put(0.2, whoosh(0.9, 200, 1400, peak=0.3), 0.10)
    put(0.4, chime([1318.5, 1975.5, 2637.0], dur=1.6, tau=0.5), 0.10)

    # three items popping in
    for i in range(3):
        t = 2.0 + i * 0.25
        put(t, pop(900 + i * 180, 380 + i * 80), 0.32, -0.4 + i * 0.4)
        put(t + 0.005, blip(POP_NOTES[i] / 2, dur=0.4, tau=0.12), 0.10, -0.4 + i * 0.4)

    # build-up into the payoff
    put(6.0, riser(2.0, 260, 5200), 0.22)

    # the single impact at the drop
    put(8.0, impact(), 0.34)
    put(8.0, whoosh(0.7, 5000, 300, peak=0.15, q=0.6), 0.14)

    # outro chime
    put(10.5, chime([587.33, 880.0, 1174.66, 1479.98], dur=1.4, tau=0.6), 0.18)

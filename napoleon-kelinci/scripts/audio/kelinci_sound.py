# Original soundtrack for "Napoleon vs Kelinci" (Paris, July 1807): a Napoleonic-era score (harpsichord,
# plucked strings, a natural horn, light timpani) plus tonal SFX (coach wheels, hooves, rabbit thumps, button
# cracks, the pen gate, a trumpet fanfare) locked to the voice words.
# Standard mix: music +3 dB over the SFX baseline, SFX -6 dB relative to music, voice unchanged;
# master to -15 LUFS with a true peak below 0.9.
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import (SR, TAU, ns, tt, rng, dbg, lp, hp, bp, peq, reson, colored, smooth_noise, fades, phase, modal,
                 make_ir, convolve_st, pan, widen, integrated, momentary_max, short_term, true_peak, read_wav, write_wav, place)

ROOT = os.path.dirname(os.path.dirname(HERE))   # project root
OUT = os.path.join(ROOT, "out", "kelinci")
os.makedirs(OUT, exist_ok=True)
DUR = 4340 / 30.0                                # exactly the picture length (144.667 s)
N = ns(DUR)
r0 = rng(7)

def m2f(m): return 440.0 * 2 ** ((m - 69) / 12.0)

# ---------------- instruments (additive / modal / physical, no noise whooshes) ----------------
def harpsichord(f, dur=1.6, vel=0.5, r=None):
    """a plucked key: bright harmonic stack with a fast attack and a two-stage decay"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(1, 12):
        det = 1 + 0.0009 * k * k                      # slight stretch, like a real string
        a = (k ** -0.85) * np.exp(-t * (2.2 + k * 1.4)) * (0.6 + 0.4 * np.exp(-t * 40))
        y += a * np.sin(TAU * f * det * k * t + r.uniform(0, TAU))
    y += 0.3 * reson(y, f * 3.1, 2.0)
    return fades(y * vel * 0.5, 0.002, 0.12)

def pluck(f, dur=1.1, vel=0.5, r=None):
    """plucked violin / harp string: Karplus-Strong, damped, a little body resonance"""
    r = r or rng(0)
    n = ns(dur); p = max(2, int(SR / f)); buf = r.uniform(-1, 1, p); out = np.zeros(n); idx = 0; prev = 0.0
    for i in range(n):
        cur = buf[idx]; out[i] = cur; buf[idx] = 0.5 * (cur + prev) * 0.995; prev = cur; idx = (idx + 1) % p
    body = reson(out, 260, 1.4) * 0.5 + reson(out, 700, 2.0) * 0.25
    return fades((out * 0.6 + body) * vel, 0.002, 0.08)

def horn(f, dur=1.2, vel=0.5, r=None):
    """natural horn: a soft mellow brass tone with a slow swell"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.18) * np.minimum(1, np.maximum(0, (dur - t) / 0.35))
    ph = phase(f * (1 + 0.003 * smooth_noise(n, r, 4.0)))
    y = sum((k ** -1.1) * np.sin(k * ph + 0.2 * k) * np.exp(-t * (0.4 + 0.2 * k)) for k in range(1, 7))
    return fades(lp(y, 1400) * env * vel * 0.5, 0.02, 0.2)

def timpani(f=98, vel=0.6, r=None):
    """kettle drum: pitch-dropping modes and a felt beater thump"""
    r = r or rng(0)
    t = tt(1.1)
    y = np.exp(-t / 0.35) * np.sin(phase(f * (1 + 0.12 * np.exp(-t / 0.03))))
    y += 0.5 * np.exp(-t / 0.2) * np.sin(phase(1.52 * f) + 0.7)
    y += 0.25 * np.exp(-t / 0.12) * np.sin(phase(2.31 * f) + 1.3)
    thump = lp(r.standard_normal(len(t)), 220, 2) * np.exp(-t / 0.02) * 0.4
    return fades((y + thump) * vel, 0.001, 0.25)

def side_drum(vel=0.5, r=None):
    """military side drum: taut head + snare buzz, a short rudiment"""
    r = r or rng(0)
    t = tt(0.22)
    head = sum(a * np.exp(-t / tau) * np.sin(TAU * f * t + r.uniform(0, TAU)) for f, a, tau in [(210, 1.0, 0.07), (420, 0.5, 0.04)])
    buzz = bp(r.standard_normal(len(t)), 1400, 7000, 2) * np.exp(-t / 0.04) * 0.5
    return fades((head + buzz) * vel, 0.0005, 0.05)

# ---------------- SFX (tonal, never a noise whoosh) ----------------
def thump(vel=0.5, r=None, f0=70):
    """a rabbit's hind foot on turf: a small soft drum"""
    r = r or rng(0)
    t = tt(0.12)
    y = np.exp(-t / 0.02) * np.sin(phase(f0 * (1 + 0.8 * np.exp(-t / 0.005))))
    y += 0.3 * modal(0.12, [(f0 * 3.2, 0.4, 0.02)], r)
    return fades(y * vel, 0.0005, 0.03)

def button_crack(vel=0.5, r=None, f=1500):
    """a brass button bitten through: a tiny sharp crack with a metallic ring"""
    r = r or rng(0)
    return fades(modal(0.25, [(f, 0.6, 0.03), (f * 1.9, 0.4, 0.02), (f * 3.1, 0.2, 0.012)], r), 0.0002, 0.05) * vel

def hoof(vel=0.5, r=None, f=150):
    """a horse's hoof on packed earth"""
    r = r or rng(0)
    t = tt(0.14)
    y = np.exp(-t / 0.025) * np.sin(phase(f * (1 + 0.6 * np.exp(-t / 0.006))))
    y += 0.35 * modal(0.14, [(f * 2.4, 0.4, 0.03), (f * 4.1, 0.2, 0.02)], r)
    return fades(y * vel, 0.0005, 0.04)

def wheel_roll(dur, vel=0.4, r=None):
    """a coach's iron-rimmed wheels on gravel: a low creak and a wooden knock repeating faster with speed"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    creak = reson(np.sign(np.sin(TAU * (2.2 + 0.5 * np.sin(TAU * 0.7 * t)) * t)) * 0.2, 480, 7.0)
    creak *= 0.5 + 0.5 * np.abs(smooth_noise(n, r, 3.0))
    knock = np.zeros(n)
    period = 0.11
    k = 0
    while k * period < dur:
        i = ns(k * period)
        m = min(ns(0.09), n - i)
        if m > 0: knock[i:i + m] += hoof(0.5, rng(k), 96)[:m]
        k += 1
    return fades((creak * 0.4 + knock * 0.6) * vel, 0.05, 0.2)

def gate(vel=0.5, r=None, dur=0.7):
    """a wicker pen gate swung open: a wooden creak and a soft thud at the end"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    gro = np.sin(phase(180 + 60 * smooth_noise(n, r, 5.0) + 40 * (t / dur))) * (0.4 + 0.6 * np.abs(smooth_noise(n, r, 8.0)))
    y = reson(gro, 420, 4.0) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.1)
    out = np.zeros(n + ns(0.4))
    out[:n] += y * vel
    th = thump(vel * 1.4, rng(3), 90)
    out[n:n + len(th)] += th[:len(out) - n]
    return out

def fanfare(vel=0.6, r=None):
    """a short imperial trumpet call: three rising brass notes"""
    r = r or rng(0)
    notes = [62, 66, 69, 74]
    out = np.zeros(ns(1.4))
    for i, m in enumerate(notes):
        x = horn(m2f(m), 0.42 if i < 3 else 0.8, vel * (0.8 if i < 3 else 1.0), rng(i))
        k = ns(i * 0.16)
        m_ = min(len(x), len(out) - k); out[k:k + m_] += x[:m_]
    return out

def crackle(dur, vel=0.3, r=None):
    """commotion of a laughing crowd: rhythmic tiny wooden pops on a soft tonal bed"""
    r = r or rng(0)
    n = ns(dur)
    bed = lp(colored(n, r, 1.0), 900) * 0.25
    pops = np.zeros(n)
    k = 0
    tt2 = 0.0
    while tt2 < dur - 0.1:
        i = ns(tt2)
        x = button_crack(0.25, rng(k), 900 + 500 * ((k * 37) % 7) / 7)
        m = min(len(x), n - i); pops[i:i + m] += x[:m]
        tt2 += 0.09 + 0.07 * ((k * 13) % 5) / 5
        k += 1
    return fades((bed + pops) * vel, 0.05, 0.1)

# ---------------- the score ----------------
# Sections follow the story (seconds), one chord each; a period-flavoured progression in D minor turning
# to D major for the celebrate / luckily beats and ending on a G major grin.
CH = {
  "Dm": [50, 57, 62, 65], "Gm": [43, 55, 58, 62], "Bb": [46, 53, 58, 62], "F": [53, 57, 60, 65],
  "A7": [45, 52, 57, 61], "D": [50, 57, 62, 66], "G": [43, 50, 55, 59], "Em": [52, 55, 59, 64],
}
# (start s, end s, chord, intensity 0..1, drums)
SECT = [
  (0.00, 11.90, "Dm", 0.45, False),     # 1 hook
  (11.90, 21.95, "A7", 0.5, False),     # 2 not the Russians
  (21.95, 33.60, "Gm", 0.5, False),     # 3-4 celebrate
  (33.60, 46.05, "Bb", 0.48, False),    # 5-6 order, Berthier
  (46.05, 57.30, "F", 0.55, False),     # 7-9 hundreds, pets, hungry
  (57.30, 72.80, "Dm", 0.6, True),      # 10-13 pen, charge, dinner, laugh
  (72.80, 81.50, "A7", 0.7, True),      # 14-15 climb, buttons, aim
  (81.50, 91.60, "D", 0.7, False),      # 16 lucky
  (91.60, 109.10, "Gm", 0.6, True),     # 17-18 unlucky, wings (chase drums)
  (109.10, 121.00, "Bb", 0.42, False),  # 20 cat, not attacking
  (121.00, 132.00, "F", 0.45, False),   # 22-23 Chandler
  (132.00, 141.50, "D", 0.65, True),    # 24-25 conquer, aboard
  (141.50, DUR, "G", 0.55, False),      # the twist hold
]

def score():
    music = np.zeros(N)
    def add(x, t0):
        k = ns(t0); m = min(len(x), N - k)
        if m > 0: music[k:k + m] += x[:m]
    for i, (t0, t1, ch, inten, _) in enumerate(SECT):
        dur = t1 - t0 + 0.4
        notes = CH[ch]
        # harpsichord arpeggio on the chord, played in bars of four
        beat = 0.34
        k = 0
        t = t0 + 0.05
        pat = [0, 2, 1, 3, 2, 1, 3, 2]
        while t < t1 - 0.2:
            m = notes[pat[k % len(pat)]] + (12 if k % 8 in (5, 7) else 0)
            add(harpsichord(m2f(m), 1.3, 0.16 + 0.12 * inten, rng(i * 50 + k)), t)
            t += beat; k += 1
        # a long bowed bass note (the plucked cello) and a horn line
        add(pluck(m2f(notes[0] - 12), 1.6, 0.34, rng(i * 7 + 1)), t0 + 0.02)
        if inten >= 0.5:
            add(horn(m2f(notes[2]), min(1.5, (t1 - t0) * 0.4), 0.30, rng(i)), t0 + (t1 - t0) * 0.35)
            add(horn(m2f(notes[0] + 12), min(1.0, (t1 - t0) * 0.25), 0.24, rng(i + 1)), t0 + (t1 - t0) * 0.68)
        # timpani on the big paragraphs
        if inten >= 0.58:
            add(timpani(m2f(notes[0] - 24), 0.3 * inten, rng(int(t0))), t0 + 0.02)
    # military side drum in the chase paragraphs
    for (t0, t1, ch, inten, drums) in SECT:
        if not drums: continue
        k = 0; t = t0 + 0.2
        while t < t1 - 0.2:
            add(side_drum(0.14 * inten * (0.85 + 0.15 * (k % 4 == 0)), rng(k + int(t))), t)
            if k % 4 == 2:
                add(side_drum(0.1 * inten, rng(k + 99)), t + 0.17)
            t += 0.34; k += 1
    return music

# ---------------- SFX events (locked to the verified word times of vo.mp3) ----------------
def sfx():
    fx = np.zeros(N)
    def put(x, t, g=1.0, p=0.0):
        y = pan(x, p)
        k = ns(t); m = min(y.shape[1], N - k)
        if m > 0: fx[k:k + m] += y[:, :m].mean(0) * g
    # a horn fanfare as the title card lands
    put(fanfare(0.55, rng(1)), 0.35, 0.8, 0.0)
    # the rabbits thumping: bursts in the charge and climb paragraphs
    for (a, b, rate, g) in [(46.5, 53.8, 2.6, 0.45), (57.6, 73.0, 3.2, 0.5), (73.3, 81.6, 4.2, 0.55), (81.7, 91.6, 3.0, 0.45)]:
        t = a; k = 0
        while t < b:
            put(thump(0.35 + 0.2 * (k % 3 == 0), rng(k + int(t)), 66 + 10 * (k % 4)), t, g, -0.2 + 0.4 * (k % 2))
            t += 1.0 / rate; k += 1
    # the pen gate on "Kandang dibuka"
    put(gate(0.7, rng(11), 0.6), 46.55, 0.9, -0.1)
    # buttons cracking + boots gnawed on "kancing" / "sepatu botnya"
    for k, tt2 in enumerate(np.arange(68.9, 70.4, 0.13)): put(button_crack(0.4, rng(k), 1400 + 300 * (k % 3)), tt2, 0.7, 0.15)
    for k, tt2 in enumerate(np.arange(71.0, 72.2, 0.21)): put(button_crack(0.3, rng(k + 40), 700 + 120 * (k % 3)), tt2, 0.55, -0.1)
    # the coach: wheels and hooves under "kereta kencana"
    put(wheel_roll(3.2, 0.5, rng(21)), 83.4, 0.85, 0.2)
    put(wheel_roll(2.6, 0.45, rng(22)), 86.6, 0.8, 0.2)
    for k, tt2 in enumerate(np.arange(89.5, 91.4, 0.14)): put(hoof(0.4, rng(k + 60), 140), tt2, 0.6, -0.2 + 0.4 * (k % 2))
    # the general's quote: a quill scratching
    t = 98.2; k = 0
    while t < 100.4:
        put(button_crack(0.12, rng(k + 70), 2200), t, 0.4, 0.25)
        t += 0.17 + 0.06 * ((k * 37) % 5) / 5; k += 1
    # the neighbour cat: a soft "murr" (two-note horn, low)
    put(horn(m2f(52), 0.5, 0.3, rng(31)), 110.9, 0.55, 0.15)
    put(horn(m2f(57), 0.4, 0.25, rng(32)), 113.1, 0.5, 0.15)
    # the crowd laughing on "tertawa"
    put(crackle(1.6, 0.4, rng(41)), 59.2, 0.7, 0.0)
    # the coach again at the end (forced aboard)
    put(wheel_roll(2.4, 0.4, rng(23)), 138.0, 0.8, -0.2)
    # the twist: a last timpani and a horn
    put(timpani(m2f(38), 0.45, rng(51)), 141.0, 0.9, 0.0)
    put(horn(m2f(55), 1.8, 0.35, rng(52)), 141.4, 0.7, 0.0)
    return fx

# ---------------- mix ----------------
def main():
    vo, sr = read_wav(os.path.join(OUT, "vo_48k.wav"))
    assert sr == SR
    v = np.zeros((2, N))
    mon = vo[0]
    m_ = min(len(mon), N)
    v[:, :m_] = np.stack([mon[:m_], mon[:m_]])
    music = np.stack([score(), np.roll(score(), ns(0.011))])
    fx = sfx()
    # reverb on the music only (a warm hall tail), a shorter room on the SFX
    ir = make_ir(1.5, 5, hf=0.6, early=[(0.02, 0.4, -0.4), (0.035, 0.3, 0.5)])
    music = music * 0.72 + convolve_st(music, ir) * 0.42
    fxw = np.stack([fx, np.roll(fx, ns(0.008))])
    ir2 = make_ir(0.8, 6, hf=0.8)
    fxw = fxw * 0.82 + convolve_st(fxw, ir2) * 0.26
    # levels: voice at unity; music ~10 LU under the voice; SFX 6 dB under the music (the standard balance)
    Lv = integrated(v)
    music *= dbg((Lv - 10.0) - integrated(music))
    fxw *= dbg((Lv - 16.0) - integrated(fxw))
    mix = v + music + fxw
    # master to -15 LUFS, then a look-ahead peak limiter to <= -1.4 dBTP (peak < 0.9)
    mix *= dbg(-15.0 - integrated(mix))
    ceil = 0.85
    env = np.abs(mix).max(0)
    look = ns(0.005)
    env = np.maximum(env, np.roll(env, -look))
    need = np.minimum(1.0, ceil / np.maximum(env, 1e-9))
    a = np.exp(-1.0 / (0.06 * SR))
    sm = np.empty_like(need)
    g = 1.0
    for i in range(len(need)):
        tgt = need[i]
        g = tgt if tgt < g else g + (tgt - g) * (1 - a)
        sm[i] = g
    mix = mix * sm
    write_wav(os.path.join(OUT, "mix.wav"), np.clip(mix, -1, 1), bits=24)
    write_wav(os.path.join(OUT, "stem_voice.wav"), v, bits=24)
    write_wav(os.path.join(OUT, "stem_music.wav"), music, bits=24)
    write_wav(os.path.join(OUT, "stem_sfx.wav"), fxw, bits=24)
    rep = {"voice_LUFS": round(float(integrated(v)), 2), "music_LUFS": round(float(integrated(music)), 2),
           "sfx_LUFS": round(float(integrated(fxw)), 2), "mix_LUFS": round(float(integrated(mix)), 2),
           "mix_true_peak_dB": round(float(true_peak(mix)), 2), "mix_peak": round(float(np.max(np.abs(mix))), 4),
           "music_minus_sfx_dB": round(float(integrated(music) - integrated(fxw)), 2), "dur_s": round(DUR, 3)}
    print(json.dumps(rep, indent=1))
    with open(os.path.join(OUT, "sound_report.json"), "w") as f:
        json.dump(rep, f, indent=1)

if __name__ == "__main__":
    main()

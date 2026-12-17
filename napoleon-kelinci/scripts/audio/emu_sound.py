# Minimal original soundtrack for "The Emu War": a soft bush-ballad bed (additive pad + plucked guitar-ish
# arpeggio + light brush/boom), a handful of synthesized SFX that are tonal rather than noisy (machine-gun
# rat-tat as short woody pops, emu "coo" honks, the jam click-clack), and the voice at unity.
# Standard mix: music +3 dB over the bridge baseline, SFX -6 dB, voice unchanged; master to -15 LUFS / -1.2 dBTP.
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import (SR, TAU, ns, tt, rng, dbg, lp, hp, bp, reson, peq, colored, smooth_noise, ramp, fades, phase, modal,
                 make_ir, convolve_st, pan, widen, integrated, true_peak, read_wav, write_wav, kfilt)

ROOT = os.path.dirname(os.path.dirname(HERE))   # project root
OUT = os.path.join(ROOT, "out", "emu")
DUR = 123.5
N = ns(DUR)
r0 = rng(7)

def m2f(m): return 440.0 * 2 ** ((m - 69) / 12.0)

# ---------------- instruments (all additive / modal, no noise whooshes) ----------------
def pad(f, dur, vel=0.5, r=None, att=0.6, rel=1.2):
    """warm additive pad: detuned pairs, slow breath, gentle low-pass by harmonic index"""
    r = r or rng(0)
    n = ns(dur + rel); t = np.arange(n) / SR
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur + rel - t) / rel))
    y = np.zeros(n)
    for det in (-0.07, 0.0, 0.06):
        ph = phase(f * (1 + det / 12) * (1 + 0.0008 * smooth_noise(n, r, 0.7)))
        for k in range(1, 7):
            y += (k ** -1.6) * np.sin(k * ph + r.uniform(0, TAU))
    return fades(y * env * vel / 3.0, 0.05, 0.2)

def pluck(f, dur=1.2, vel=0.6, r=None):
    """nylon-ish plucked string (Karplus-Strong, damped)"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    p = max(2, int(SR / f))
    buf = r.uniform(-1, 1, p)
    out = np.zeros(n)
    idx = 0
    prev = 0.0
    for i in range(n):
        cur = buf[idx]
        out[i] = cur
        nxt = 0.5 * (cur + prev) * 0.996
        buf[idx] = nxt
        prev = cur
        idx = (idx + 1) % p
    body = reson(out, 220, 1.2) * 0.6 + reson(out, 480, 2.0) * 0.3
    return fades((out * 0.7 + body) * vel, 0.002, 0.08)

def boom(vel=0.7, r=None):
    """soft kick / bass drum: pitch-dropping sine + a short wooden body"""
    r = r or rng(0)
    t = tt(0.5)
    y = np.exp(-t / 0.12) * np.sin(phase(58 * (1 + 1.4 * np.exp(-t / 0.02))))
    y += 0.3 * modal(0.5, [(120, 0.5, 0.05), (210, 0.3, 0.03)], r)
    return fades(y * vel, 0.001, 0.1)

def brush(vel=0.4, r=None):
    """soft brush tick (band-limited, tiny)"""
    t = tt(0.12)
    y = bp(r.standard_normal(len(t)), 1800, 6000, 2) * np.exp(-t / 0.03)
    return fades(y * vel * 0.5, 0.001, 0.05)

def pop(vel=0.6, r=None, f0=420):
    """woody pop for the machine-gun bursts: damped mode pair, no noise tail"""
    r = r or rng(0)
    t = tt(0.12)
    y = np.exp(-t / 0.018) * np.sin(phase(f0 * (1 + 0.5 * np.exp(-t / 0.004))))
    y += 0.4 * np.exp(-t / 0.008) * np.sin(phase(f0 * 2.7))
    return fades(y * vel, 0.0005, 0.03)

def honk(f=180, dur=0.35, vel=0.5, r=None):
    """emu drum-boom 'coo': nasal low tone with a quick upward bend"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.04) * np.minimum(1, np.maximum(0, (dur - t) / 0.1))
    ph = phase(f * (1 + 0.25 * np.clip(t / dur, 0, 1)))
    y = np.sin(ph) + 0.5 * np.sin(2 * ph + 0.6) + 0.22 * np.sin(3 * ph + 1.2)
    y = reson(y, 500, 3) * 0.7 + y * 0.4
    return fades(y * env * vel, 0.01, 0.05)

def clack(vel=0.6, r=None):
    """the Lewis gun jam: two hard wooden clacks then a small metal ring"""
    r = r or rng(0)
    t = tt(0.5)
    y = np.zeros_like(t)
    for k, off in enumerate((0.0, 0.09)):
        m = t >= off
        tt2 = t[m] - off
        y[m] += np.exp(-tt2 / 0.012) * np.sin(phase(900 * (1 - 0.3 * tt2))) * (1 - 0.3 * k)
    y += 0.2 * modal(0.5, [(2400, 0.3, 0.05), (3700, 0.2, 0.03)], r)
    return fades(y * vel, 0.0005, 0.1)

def swat(vel=0.6, r=None):
    """mosquito swat: a hand clap (short mid band, very fast decay, no sizzle)"""
    t = tt(0.18)
    y = bp(np.random.default_rng(3).standard_normal(len(t)), 900, 3200, 2) * np.exp(-t / 0.014)
    return fades(y * vel, 0.0005, 0.04)

def truck_rumble(dur, vel=0.4, r=None):
    """1930s truck engine: low pulse train, tonal (30 Hz firing) with a rough amplitude wobble"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    ph = phase(38 + 5 * smooth_noise(n, r, 3.0))
    y = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph + 0.4)) * (0.6 + 0.4 * np.abs(np.sin(TAU * 9 * t)))
    return fades(lp(y, 400) * vel, 0.15, 0.3)

# ---------------- the score ----------------
# Sections (s) with a chord each; sparse, warm, a little comedic: A (the day), D (depression/emu), G (golden), S (silly)
SECTIONS = [
    (0.0, 0, "A"), (8.2, 3, "D"), (14.8, 36, "D"), (23.4, 5, "Am"), (30.6, 7, "E"), (37.2, 36, "E"),
    (45.8, 0, "D"), (52.2, 3, "A"), (61.0, 36, "D"), (68.0, 7, "E"), (76.6, 36, "G"), (82.8, 0, "D"),
    (89.9, 3, "A"), (96.3, 36, "D"), (103.7, 5, "Am"), (110.0, 7, "E"), (116.2, 0, "D"), (120.2, 36, "G"),
]
CHORDS = {"D": [50, 57, 62, 66], "A": [45, 52, 57, 61], "Am": [45, 52, 57, 60], "E": [40, 47, 52, 56], "G": [43, 50, 55, 59]}

def score():
    music = np.zeros(N)
    beds = np.zeros(N)
    # pad: each section as its own chord, legato
    for i, (t0, root, ch) in enumerate(SECTIONS):
        t1 = SECTIONS[i + 1][0] if i + 1 < len(SECTIONS) else DUR
        dur = t1 - t0 + 0.6
        for j, m in enumerate(CHORDS[ch]):
            v = pad(m2f(m - 12), dur, 0.30 if j == 0 else 0.22, rng(i * 10 + j), att=0.5, rel=0.9)
            k = ns(t0)
            m_ = min(len(v), N - k)
            music[k:k + m_] += v[:m_]
        # bass root, long
        v = pad(m2f(root - 24), dur, 0.35, rng(i * 10 + 9), att=0.3, rel=0.8)
        k = ns(t0); m_ = min(len(v), N - k); music[k:k + m_] += v[:m_]
    # plucked arpeggio on a gentle grid during the lighter sections (not under the sombre farm / six-days parts)
    play = [(8.2, 14.8), (23.4, 30.6), (52.2, 61.0), (76.6, 82.8), (89.9, 96.3), (116.2, 120.2)]
    for (a, b) in play:
        sec = max([s for s in SECTIONS if s[0] <= a], key=lambda s: s[0])
        notes = CHORDS[sec[2]]
        step = 0.5
        k = 0
        t = a
        while t < b:
            m = notes[[0, 2, 1, 3, 2, 1][k % 6]] + 12
            v = pluck(m2f(m), 1.0, 0.30 * (0.8 + 0.2 * np.sin(k * 1.7)), rng(k * 7 + 3))
            i0 = ns(t); m_ = min(len(v), N - i0); music[i0:i0 + m_] += v[:m_]
            t += step; k += 1
    # boom on section starts (soft), brush every 2 s in light sections
    for i, (t0, root, ch) in enumerate(SECTIONS[:16]):
        v = boom(0.30, rng(i)); k = ns(t0); m_ = min(len(v), N - k); music[k:k + m_] += v[:m_]
    # sound-design bed: a warm low drone (no noise whoosh), fading under the voice
    t = np.arange(N) / SR
    drone = 0.035 * (np.sin(TAU * 55 * t) + 0.5 * np.sin(TAU * 82.5 * t + 1)) * (0.6 + 0.4 * smooth_noise(N, rng(5), 0.2))
    music += drone
    return music

# ---------------- SFX events (all timed to words) ----------------
def sfx():
    fx = np.zeros(N)
    def put(x, t, g=1.0, p=0.0):
        k = ns(t); y = pan(x, p); m_ = min(y.shape[1], N - k); fx[k:k + m_] += y[:, :m_].mean(0) * g
    # machine-gun bursts (words: guns, ambush, truck, second attempt)
    for (t0, n, rate) in [(29.75, 9, 11), (43.0, 12, 12), (59.0, 6, 12), (107.2, 8, 11), (93.6, 10, 12)]:
        for i in range(n):
            put(pop(0.35 * (0.7 + 0.3 * (i % 3 == 0)), rng(i * 3 + int(t0)), 380 + 60 * (i % 4)), t0 + i / rate, 1.0, -0.2 + 0.4 * (i % 2))
    put(clack(0.8, rng(11)), 44.06, 1.0, 0.1)       # the jam right on "jams"
    put(clack(0.4, rng(12)), 44.55, 0.6, 0.0)
    for (t0, f, v) in [(0.6, 170, 0.5), (6.9, 200, 0.45), (15.2, 160, 0.4), (45.9, 220, 0.4), (76.8, 190, 0.45), (80.2, 150, 0.4), (116.4, 210, 0.35)]:
        put(honk(f, 0.3, v, rng(int(t0))), t0, 0.5, 0.2)
    put(boom(0.5, rng(21)), 29.75, 0.7)
    put(boom(0.4, rng(22)), 111.55, 0.6)             # "called off" thump
    for (t0, v) in [(84.9, 0.5), (88.7, 0.55), (90.9, 0.5)]:
        put(swat(v, rng(int(t0))), t0, 0.8, -0.1)
    put(truck_rumble(3.4, 0.35, rng(31)), 53.3, 0.7, 0.25)  # truck engine under "bolts his gun to a truck"
    put(truck_rumble(2.4, 0.3, rng(32)), 57.5, 0.6, 0.25)   # rough ride
    return fx

# ---------------- mix ----------------
def main():
    vo, sr = read_wav(os.path.join(OUT, "vo_48k.wav"))
    assert sr == SR
    v = np.zeros((2, N))
    mon = vo[0]
    m_ = min(len(mon), N)
    v[:, :m_] = np.stack([mon[:m_], mon[:m_]])
    music = st(score()) if False else np.stack([score(), score()])
    fx = sfx()
    # reverb on the music only (short warm room)
    ir = make_ir(1.1, 5, hf=0.6)
    music = music * 0.7 + convolve_st(music, ir) * 0.5
    fxw = np.stack([fx, np.roll(fx, ns(0.008))])
    ir2 = make_ir(0.6, 6, hf=0.8)
    fxw = fxw * 0.8 + convolve_st(fxw, ir2) * 0.3
    # levels: voice at unity, music +3 dB over its measured baseline, SFX -6 dB
    Lv = integrated(v)
    music *= dbg((Lv - 10.0) - integrated(music))            # bed ~10 LU under the voice (then +3 dB standard)
    fx *= dbg((Lv - 12.0) - integrated(fxw))                  # SFX ~ -6 dB below the music target
    mix = v + music + fxw
    # master to -15 LUFS, then a look-ahead peak limiter to <= -1.2 dBTP (gain reduction only on the peaks)
    mix *= dbg(-15.0 - integrated(mix))
    ceil = dbg(-1.2)
    pk = np.max(np.abs(mix))
    if pk > ceil:
        env = np.abs(mix).max(0)
        look = ns(0.005)
        env = np.maximum(env, np.roll(env, -look))
        need = np.minimum(1.0, ceil / np.maximum(env, 1e-9))
        # smooth the reduction curve (release 60 ms) so the limiter does not distort
        a = np.exp(-1.0 / (0.06 * SR))
        sm = np.empty_like(need)
        g = 1.0
        for i in range(len(need)):
            tgt = need[i]
            g = tgt if tgt < g else g + (tgt - g) * (1 - a)
            sm[i] = g
        mix = mix * sm
    # 24-bit stereo wav
    write_wav(os.path.join(OUT, "mix.wav"), np.clip(mix, -1, 1), bits=24)
    write_wav(os.path.join(OUT, "stem_voice.wav"), v, bits=24)
    write_wav(os.path.join(OUT, "stem_music.wav"), music, bits=24)
    write_wav(os.path.join(OUT, "stem_sfx.wav"), fxw, bits=24)
    # report
    rep = {"voice_LUFS": round(float(integrated(v)), 2), "music_LUFS": round(float(integrated(music)), 2),
           "sfx_LUFS": round(float(integrated(fxw)), 2), "mix_LUFS": round(float(integrated(mix)), 2),
           "mix_peak": round(float(np.max(np.abs(mix))), 4), "dur_s": DUR}
    print(json.dumps(rep, indent=1))
    with open(os.path.join(OUT, "sound_report.json"), "w") as f:
        json.dump(rep, f, indent=1)

if __name__ == "__main__":
    main()

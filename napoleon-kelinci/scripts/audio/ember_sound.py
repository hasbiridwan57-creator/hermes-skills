# Original soundtrack for "Perang Ember" (War of the Bucket, 1325): a warm modal pad with a low trumpet
# (a crumhorn-ish reed) and light medieval war drums (tabor + timpani, both synthesised), plus tonal SFX
# (steps, shield dings, spear thuds, the town gate, the bucket swinging, wind) locked to the voice words.
# Standard mix: music +3 dB over the SFX baseline, SFX -6 dB relative to music, voice unchanged;
# master to -15 LUFS and a true peak below 0.9.
import os, sys, json
import numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from dsp import (SR, TAU, ns, tt, rng, dbg, lp, hp, bp, peq, reson, colored, smooth_noise, fades, phase, modal,
                 make_ir, convolve_st, pan, widen, integrated, momentary_max, short_term, true_peak, read_wav, write_wav, place)

ROOT = os.path.dirname(os.path.dirname(HERE))   # project root
OUT = os.path.join(ROOT, "out", "ember")
os.makedirs(OUT, exist_ok=True)
DUR = 3186 / 30.0                                # exactly the picture length (106.2 s)
N = ns(DUR)
r0 = rng(7)

def m2f(m): return 440.0 * 2 ** ((m - 69) / 12.0)

# ---------------- instruments (all additive / modal, no noise whooshes) ----------------
def pad(f, dur, vel=0.5, r=None, att=0.6, rel=1.2, bright=1.0):
    """warm additive pad: detuned pairs, slow breath, gentle low-pass by harmonic index"""
    r = r or rng(0)
    n = ns(dur + rel); t = np.arange(n) / SR
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur + rel - t) / rel))
    y = np.zeros(n)
    for det in (-0.07, 0.0, 0.06):
        ph = phase(f * (1 + det / 12) * (1 + 0.0008 * smooth_noise(n, r, 0.7)))
        for k in range(1, 7):
            y += (k ** -1.6) * np.sin(k * ph + r.uniform(0, TAU))
    y = lp(y, 900 * bright + 500, 2)
    return fades(y * env * vel / 3.0, 0.05, 0.2)

def trumpet(f, dur, vel=0.5, r=None):
    """low medieval trumpet / reed: a buzzy harmonic stack with a slow attack and a little pitch sag"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.12) * np.minimum(1, np.maximum(0, (dur - t) / 0.25))
    f0 = f * (1 + 0.004 * smooth_noise(n, r, 5.0) - 0.006 * np.clip(t / dur, 0, 1))
    ph = phase(f0)
    y = sum((k ** -0.9) * np.sin(k * ph + 0.3 * k) for k in range(1, 9))
    y = reson(y, f * 2, 2.0) * 0.5 + y * 0.6
    return fades(lp(y, 1800) * env * vel * 0.35, 0.02, 0.1)

def bell(f, dur=2.4, vel=0.5, r=None):
    """church-bell-ish: inharmonic partials, long decay"""
    r = r or rng(0)
    modes = [(f, 1.0, 1.4), (f * 2.0, 0.55, 0.9), (f * 2.4, 0.42, 0.75), (f * 3.0, 0.3, 0.6), (f * 4.2, 0.2, 0.4), (f * 5.3, 0.12, 0.3)]
    return fades(modal(dur, modes, r), 0.002, 0.4) * vel

def tabor(vel=0.5, r=None, pitch=1.0):
    """small medieval snare drum: taut drumhead (membrane modes) + snare buzz"""
    r = r or rng(0)
    t = tt(0.25)
    head = sum(a * np.exp(-t / tau) * np.sin(TAU * f * pitch * t + r.uniform(0, TAU)) for f, a, tau in [(196, 1.0, 0.09), (392, 0.6, 0.05), (610, 0.3, 0.03)])
    buzz = bp(r.standard_normal(len(t)), 1200, 6500, 2) * np.exp(-t / 0.035) * 0.5
    return fades((head + buzz) * vel, 0.0005, 0.05)

def timpani(f=98, vel=0.6, r=None):
    """big kettle drum: pitch-dropping modes + a soft felt beater thump"""
    r = r or rng(0)
    t = tt(1.1)
    y = np.exp(-t / 0.35) * np.sin(phase(f * (1 + 0.12 * np.exp(-t / 0.03))))
    y += 0.5 * np.exp(-t / 0.2) * np.sin(phase(1.52 * f) + 0.7)
    y += 0.25 * np.exp(-t / 0.12) * np.sin(phase(2.31 * f) + 1.3)
    thump = lp(r.standard_normal(len(t)), 220, 2) * np.exp(-t / 0.02) * 0.4
    return fades((y + thump) * vel, 0.001, 0.25)

def step(vel=0.4, r=None):
    """a boot on packed earth: a dull low thud with a tiny leather creak"""
    r = r or rng(0)
    t = tt(0.16)
    y = np.exp(-t / 0.03) * np.sin(phase(85 * (1 + 0.5 * np.exp(-t / 0.008))))
    y += 0.25 * np.exp(-t / 0.015) * bp(r.standard_normal(len(t)), 500, 1400, 1)
    return fades(y * vel, 0.001, 0.04)

def shield_ding(vel=0.5, r=None, f=1180):
    """steel on steel: two bright modes and a short ring"""
    r = r or rng(0)
    return fades(modal(0.7, [(f, 0.7, 0.35), (f * 1.47, 0.5, 0.22), (f * 2.1, 0.3, 0.14), (f * 2.86, 0.2, 0.08)], r), 0.0005, 0.2) * vel

def spear_thud(vel=0.5, r=None):
    """a spear butt planted in the ground / a wooden shaft hit"""
    r = r or rng(0)
    t = tt(0.3)
    y = np.exp(-t / 0.05) * np.sin(phase(120 * (1 + 0.8 * np.exp(-t / 0.01))))
    y += 0.4 * modal(0.3, [(330, 0.6, 0.05), (520, 0.4, 0.03)], r)
    return fades(y * vel, 0.001, 0.08)

def gate_creak(vel=0.5, r=None, dur=0.9):
    """the town gate: heavy timber groan + a final boom as it shuts"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    gro = np.sin(phase(140 + 40 * smooth_noise(n, r, 6.0) + 30 * np.clip(t / dur, 0, 1))) * (0.4 + 0.6 * np.abs(smooth_noise(n, r, 9.0)))
    gro = reson(gro, 380, 3.0) * 0.6
    y = gro * np.minimum(1, t / 0.1) * np.minimum(1, (dur - t) / 0.1)
    out = np.zeros(n + ns(0.6))
    out[:n] += y * vel
    b = timpani(72, vel * 1.2, r)
    out[n:] += b[:len(out) - n]
    return out

def bucket_swing(vel=0.4, r=None, dur=1.4):
    """a wooden bucket on its handle: pitched knock, then the handle's creak as it swings"""
    r = r or rng(0)
    n = ns(dur); t = np.arange(n) / SR
    creak = reson(np.sign(np.sin(TAU * (1.4 + 0.4 * np.sin(TAU * 0.5 * t)) * t)) * 0.3, 620, 8.0)
    creak *= np.exp(-t / (dur * 0.7)) * 0.6
    body = modal(dur, [(196, 0.5, 0.4), (312, 0.35, 0.3), (520, 0.2, 0.2)], r)
    return fades((body + creak) * vel, 0.002, 0.2)

def crowd_murmur(dur, vel=0.3, r=None):
    """a distant crowd: shaped low band of noise with slow amplitude waves (no hiss on top)"""
    r = r or rng(0)
    n = ns(dur)
    x = colored(n, r, slope=1.2, lo=60)
    x = bp(x, 220, 1100, 2)
    x *= 0.5 + 0.5 * np.abs(smooth_noise(n, r, 1.3))
    return fades(x * vel, 0.4, 0.6)

def wind(dur, vel=0.25, r=None):
    """a soft low wind bed (dark noise, slow gusts), tonal enough to sit under the voice"""
    r = r or rng(0)
    n = ns(dur)
    x = colored(n, r, slope=2.0, lo=40)
    x = lp(x, 700, 2)
    x *= 0.35 + 0.65 * (0.5 + 0.5 * smooth_noise(n, r, 0.35))
    return fades(x * vel, 1.0, 1.2)

# ---------------- the score ----------------
# Modal 1325-ish harmony, one chord per story paragraph (D minor home, a Phrygian lift for the feud, a bright
# A-major turn on "untungnya" and a G major ending on the twist).
CH = {
  "Dm": [50, 57, 62, 65], "Eb": [51, 58, 63, 67], "F": [53, 60, 65, 69], "Gm": [55, 62, 67, 70],
  "A": [45, 52, 57, 61], "Bb": [46, 53, 58, 62], "C": [48, 55, 60, 64], "G": [43, 50, 55, 59],
}
# (start s, end s, chord, intensity 0..1, flag for the war drums)
SECT = [
  (0.0, 9.3, "Dm", 0.45, False),      # hook
  (9.3, 23.1, "Eb", 0.5, False),      # 1325, two camps
  (23.1, 33.7, "F", 0.55, False),     # Bologna / Modena / neighbours
  (33.7, 44.8, "Gm", 0.7, True),      # not the bucket, Monteveglio, 32 000
  (44.8, 52.0, "A", 0.6, True),       # 7 000, a quarter
  (52.0, 59.8, "Dm", 0.8, True),      # the flight, the dead
  (59.8, 67.3, "Bb", 0.55, False),    # luckily / unluckily
  (67.3, 76.4, "F", 0.5, False),      # trophy from the well
  (76.4, 87.9, "C", 0.4, False),      # the slipper analogy
  (87.9, 99.6, "Bb", 0.5, False),     # seven hundred years, the poet
  (99.6, DUR, "G", 0.6, False),       # the twist
]

def score():
    music = np.zeros(N)
    def add(x, t0):
        k = ns(t0); m = min(len(x), N - k)
        if m > 0:
            music[k:k + m] += x[:m]
    for i, (t0, t1, ch, inten, _) in enumerate(SECT):
        dur = t1 - t0 + 0.6
        notes = CH[ch]
        # pad chord
        for j, m in enumerate(notes):
            add(pad(m2f(m), dur, 0.26 * inten + 0.1, rng(i * 10 + j), att=0.5, rel=0.9), t0)
        # bass root, long
        add(pad(m2f(notes[0] - 24), dur, 0.3 * inten + 0.1, rng(i * 10 + 9), att=0.3, rel=0.8), t0)
        # low trumpet line: the chord's fifth then root, entering half-way (not everywhere)
        if inten >= 0.5:
            add(trumpet(m2f(notes[1]), min(1.6, (t1 - t0) * 0.45), 0.35, rng(i)), t0 + (t1 - t0) * 0.35)
            add(trumpet(m2f(notes[0] + 12), min(1.1, (t1 - t0) * 0.3), 0.28, rng(i + 1)), t0 + (t1 - t0) * 0.62)
        # a bell at each paragraph start (soft)
        if i in (0, 3, 7, 10):
            add(bell(m2f(notes[0] + 12), 2.6, 0.10, rng(i)), t0 + 0.1)
    # war drums: tabor pulse in the battle paragraphs, timpani accents at their starts
    for (t0, t1, ch, inten, drums) in SECT:
        if not drums:
            continue
        beat = 60.0 / (96 + 18 * inten)
        k = 0
        t = t0 + 0.2
        while t < t1 - 0.15:
            add(tabor(0.22 * inten * (0.8 + 0.2 * (k % 4 == 0)), rng(k + int(t)), 1.0 + 0.06 * (k % 2)), t)
            if k % 4 == 2:
                add(tabor(0.16 * inten, rng(k + 99), 1.35), t + beat * 0.5)
            t += beat
            k += 1
        add(timpani(m2f(CH[ch][0] - 24), 0.34 * inten, rng(i0 := int(t0))), t0 + 0.05)
    return music

# ---------------- SFX events (all timed to words from words.json) ----------------
def sfx():
    fx = np.zeros(N)
    def put(x, t, g=1.0, p=0.0):
        y = pan(x, p)
        k = ns(t); m = min(y.shape[1], N - k)
        if m > 0:
            fx[k:k + m] += y[:, :m].mean(0) * g
    # a soft wind bed under the whole short
    fx += wind(DUR, 0.16, rng(3))[:N]
    # marching boots for the armies (32 000 at 40.5-44, 7 000 at 45.3-47.5), and the flight at 52-56
    for (a, b, rate, g) in [(40.5, 44.2, 2.4, 0.5), (45.3, 47.4, 2.2, 0.42), (52.2, 56.0, 3.6, 0.55), (91.0, 99.5, 1.4, 0.2)]:
        t = a
        k = 0
        while t < b:
            put(step(0.3 + 0.1 * (k % 2), rng(k + int(t))), t, g, -0.15 + 0.3 * (k % 2))
            t += 1.0 / rate
            k += 1
    # shield clash (the three-hundred-year feud) on "bermusuhan"
    put(shield_ding(0.7, rng(11), 950), 20.28, 0.9, -0.1)
    put(shield_ding(0.45, rng(12), 1420), 20.34, 0.7, 0.2)
    put(spear_thud(0.6, rng(13)), 21.58, 0.7, 0.1)
    # cavalry/castle capture: creak + thud on "kastil" / "Monteveglio"
    put(gate_creak(0.35, rng(14), 0.55), 37.5, 0.65, -0.2)
    # the gathering: crowd murmur swelling on "mengerahkan" -> "32 ribu"
    put(crowd_murmur(3.2, 0.4, rng(15)), 41.0, 0.8, 0.0)
    put(crowd_murmur(2.2, 0.3, rng(16)), 46.4, 0.65, 0.1)
    # the flight: gate groan on "masuk ke kotanya"
    put(gate_creak(0.5, rng(17), 0.7), 54.8, 0.8, 0.0)
    # the ironic pair: a bright bell for "untungnya", a dull low one for "sayangnya"
    put(bell(m2f(81), 2.2, 0.35, rng(18)), 60.44, 0.8, 0.15)
    put(bell(m2f(62), 2.4, 0.4, rng(19)), 63.94, 0.9, -0.15)
    # the bucket: knocked, then swinging
    put(bucket_swing(0.5, rng(20), 1.6), 69.6, 0.8)
    put(bucket_swing(0.35, rng(21), 1.2), 72.9, 0.7, 0.1)
    put(bucket_swing(0.3, rng(22), 1.0), 75.32, 0.6, -0.1)
    # the slipper: a soft flip-flop
    put(step(0.3, rng(23)), 80.22, 0.6, 0.2)
    put(step(0.25, rng(24)), 80.62, 0.5, 0.2)
    # the tower: a bell as it is hung
    put(bell(m2f(74), 3.0, 0.4, rng(25)), 86.92, 0.8, 0.0)
    # the poet's quill scratching
    t = 93.88
    k = 0
    while t < 96.0:
        put(spear_thud(0.08, rng(k + 70)), t, 0.35, 0.25)
        t += 0.18 + 0.07 * ((k * 37) % 5) / 5
        k += 1
    # the twist: a last bell and a bucket knock
    put(bell(m2f(79), 3.4, 0.45, rng(26)), 103.7, 0.9, 0.0)
    put(bucket_swing(0.4, rng(27), 1.4), 104.6, 0.6, 0.0)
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
    # reverb on the music only (a warm church-ish tail)
    ir = make_ir(1.6, 5, hf=0.6, early=[(0.02, 0.5, -0.4), (0.035, 0.4, 0.5)])
    music = music * 0.7 + convolve_st(music, ir) * 0.45
    fxw = np.stack([fx, np.roll(fx, ns(0.008))])
    ir2 = make_ir(0.9, 6, hf=0.8)
    fxw = fxw * 0.8 + convolve_st(fxw, ir2) * 0.28
    # levels: voice at unity; music ~10 LU under the voice; SFX 6 dB under the music (the standard balance)
    Lv = integrated(v)
    music *= dbg((Lv - 10.0) - integrated(music))
    fxw *= dbg((Lv - 16.0) - integrated(fxw))
    mix = v + music + fxw
    # master to -15 LUFS, then a look-ahead peak limiter to <= -1.4 dBTP (peak < 0.9)
    mix *= dbg(-15.0 - integrated(mix))
    ceil = 0.85
    pk = np.max(np.abs(mix))
    if pk > ceil:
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

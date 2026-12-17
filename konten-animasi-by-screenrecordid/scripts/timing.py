#!/usr/bin/env python3
# konten-animasi v1 - dibuat oleh Hendry Dwi Agusman
"""Gabung file VO (bila lebih dari satu), hitung start/dur tiap adegan + CAPTIONS, ekspor .srt, simpan ke checkpoint.

  python timing.py CHECKPOINT-nama.md --audio VO1-4.wav VO5-8.wav   # urut; digabung dengan jeda natural
  python timing.py CHECKPOINT-nama.md --audio voice.mp3             # satu file
  python timing.py CHECKPOINT-nama.md --audio a.wav b.wav --gap 1.0 # paksa jeda tiap sambungan (dtk; bisa "0.6,1.0")
  python timing.py CHECKPOINT-nama.md --estimate                    # tanpa audio: 2,5 kata/dtk + jeda 0,4 dtk

Gabung: ujung awal/akhir tiap file dirapikan (sisa 0,05 dtk), lalu disisipkan jeda seragam: 0,6 dtk bila
sambungan masih di bagian naskah yang sama, 1,0 dtk bila sambungan jatuh di pergantian bagian (kolom `bagian`).
Posisi sambungan di naskah diperkirakan dari proporsi durasi audio terhadap jumlah kata. Fade 15 ms di tiap ujung.
Hasil: vo-gabungan.m4a di folder checkpoint (dipakai juga untuk MP4).

Timing: batas adegan ditaruh menurut proporsi kata, lalu ditempel ke jeda bicara terdekat (maks 1,2 dtk).
Adegan mulai 0,3 dtk sebelum suaranya. Durasi final video = durasi audio + 0,8 dtk.
"""
import argparse, json, re, subprocess, sys, pathlib, tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import checkpoint as ck

WPS, GAP, LEAD, TAIL, MAXW = 2.5, 0.4, 0.3, 0.8, 8
GAP_SAMA, GAP_PINDAH = 0.6, 1.0
WORD = re.compile(r"[^\W_]+", re.U)


def nwords(s):
    return len(WORD.findall(re.sub(r"<[^>]+>", " ", s)))


def ffdur(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(f)],
                       capture_output=True, text=True)
    if r.returncode or not r.stdout.strip():
        sys.exit("Tidak bisa membaca audio: %s" % f)
    return float(r.stdout)


def ff(args):
    r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + args, capture_output=True, text=True)
    if r.returncode:
        sys.exit("ffmpeg gagal: " + r.stderr.strip()[-400:])


def merge_audio(files, scenes, w, out, forced):
    tmp = pathlib.Path(tempfile.mkdtemp())
    trim = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
            "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
            "aformat=sample_rates=48000:channel_layouts=stereo")
    parts, durs = [], []
    for i, f in enumerate(files):
        t = tmp / ("p%d.wav" % i)
        ff(["-i", str(f), "-af", trim, str(t)])
        d = ffdur(t)
        f2 = tmp / ("f%d.wav" % i)
        ff(["-i", str(t), "-af", "afade=t=in:d=0.015,afade=t=out:st=%.3f:d=0.015" % max(0, d - 0.015), str(f2)])
        parts.append(f2); durs.append(d)
    # perkiraan posisi sambungan di naskah
    cumw, acc = [], 0
    for x in w:
        acc += x; cumw.append(acc)
    W, D = sum(w), sum(durs)
    gaps, laporan, acc_d = [], [], 0
    for k in range(len(files) - 1):
        acc_d += durs[k]
        pos = W * acc_d / D
        j = min(range(len(cumw) - 1), key=lambda i: abs(cumw[i] - pos)) if len(cumw) > 1 else 0
        pindah = len(scenes) > j + 1 and scenes[j].get("bagian") and scenes[j].get("bagian") != scenes[j + 1].get("bagian") \
            and abs(cumw[j] - pos) <= max(4, w[j] * 0.5)
        g = forced[k] if forced else (GAP_PINDAH if pindah else GAP_SAMA)
        gaps.append(g)
        laporan.append("Sambungan %d (file %d -> %d): sekitar akhir adegan %s%s, jeda %.1f dtk"
                       % (k + 1, k + 1, k + 2, scenes[j].get("no", j + 1),
                          " (pindah bagian %s -> %s)" % (scenes[j].get("bagian"), scenes[j + 1].get("bagian")) if pindah else "", g))
    inputs, chain = [], ""
    n = 0
    for i, p in enumerate(parts):
        inputs += ["-i", str(p)]; chain += "[%d:a]" % n; n += 1
        if i < len(gaps):
            s = tmp / ("s%d.wav" % i)
            ff(["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "%.3f" % gaps[i], str(s)])
            inputs += ["-i", str(s)]; chain += "[%d:a]" % n; n += 1
    ff(inputs + ["-filter_complex", chain + "concat=n=%d:v=0:a=1[o]" % n, "-map", "[o]", "-c:a", "aac", "-b:a", "192k", str(out)])
    return laporan


def caption_chunks(text):
    out = []
    for sent in re.split(r"(?<=[.!?…])\s+", re.sub(r"<[^>]+>", "", text).strip()):
        w = sent.split()
        if not w:
            continue
        n = -(-len(w) // MAXW)
        size = -(-len(w) // n)
        out += [" ".join(w[i:i + size]) for i in range(0, len(w), size)]
    return out


def speech_map(speech):
    total = sum(b - a for a, b in speech)
    def at(x):
        x = max(0.0, min(total, x))
        for a, b in speech:
            if x <= b - a:
                return a + x
            x -= b - a
        return speech[-1][1]
    return total, at


def srt_time(x):
    ms = int(round(x * 1000))
    return "%02d:%02d:%02d,%03d" % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ckpt")
    ap.add_argument("--audio", nargs="+")
    ap.add_argument("--gap", help="jeda paksa per sambungan, mis. 0.6 atau 0.6,1.0")
    ap.add_argument("--estimate", action="store_true")
    a = ap.parse_args()
    if not a.audio and not a.estimate:
        ap.error("pakai --audio atau --estimate")
    st = ck.load(a.ckpt)
    scenes = st.get("naskah", {}).get("scenes", [])
    if not scenes:
        sys.exit("Checkpoint belum berisi naskah.")
    w = [max(1, nwords(s.get("vo", ""))) for s in scenes]
    folder = pathlib.Path(a.ckpt).resolve().parent
    laporan = []

    if a.audio and len(a.audio) > 1:
        forced = None
        if a.gap:
            g = [float(x) for x in a.gap.split(",")]
            forced = (g * (len(a.audio) - 1))[:len(a.audio) - 1] if len(g) == 1 else g
            if len(forced) != len(a.audio) - 1:
                sys.exit("--gap harus 1 angka atau %d angka." % (len(a.audio) - 1))
        out = folder / "vo-gabungan.m4a"
        laporan = merge_audio(a.audio, scenes, w, out, forced)
        a.audio = [str(out)]

    if a.audio:
        audio = a.audio[0]
        r = subprocess.run([sys.executable, str(pathlib.Path(__file__).parent / "probe_audio.py"), audio],
                           capture_output=True, text=True)
        if r.returncode:
            sys.exit(r.stderr or r.stdout)
        pr = json.loads(r.stdout)
        speech, dur = pr["speech"] or [[0, pr["duration"]]], pr["duration"]
        total, at = speech_map(speech)
        gaps = [(speech[i][1] + speech[i + 1][0]) / 2 for i in range(len(speech) - 1)]
        cum, bounds = 0, []
        for x in w:
            bounds.append(at(total * cum / sum(w)) if cum else speech[0][0])
            cum += x
        for i in range(1, len(bounds)):
            near = min(gaps, key=lambda g: abs(g - bounds[i]), default=None)
            if near is not None and abs(near - bounds[i]) <= 1.2 and near > bounds[i - 1] + 1:
                bounds[i] = near
        ends = bounds[1:] + [speech[-1][1]]
        end_total = dur + TAIL
        src = "audio"
    else:
        t, bounds, ends = 0.3, [], []
        for x in w:
            bounds.append(t); t += x / WPS; ends.append(t); t += GAP
        end_total = t + TAIL - GAP
        dur, src = None, "perkiraan"

    timing, caps = [], []
    for i, s in enumerate(scenes):
        start = max(0.0, bounds[i] - LEAD) if i else 0.0
        nxt = max(0.0, bounds[i + 1] - LEAD) if i + 1 < len(scenes) else end_total
        timing.append({"no": s.get("no", i + 1), "start": round(start, 2), "dur": round(max(2.0, nxt - start), 2)})
        chunks = caption_chunks(s.get("vo", ""))
        cw = [max(1, len(c.split())) for c in chunks]
        acc = 0
        for c, n in zip(chunks, cw):
            ca = bounds[i] + (ends[i] - bounds[i]) * acc / sum(cw); acc += n
            cb = bounds[i] + (ends[i] - bounds[i]) * acc / sum(cw)
            caps.append({"a": round(ca, 2), "b": round(cb, 2), "text": c})

    slug = st.get("slug", "proyek")
    srt = folder / (slug + ".srt")
    srt.write_text("\n".join("%d\n%s --> %s\n%s\n" % (i + 1, srt_time(c["a"]), srt_time(c["b"]), c["text"])
                             for i, c in enumerate(caps)), encoding="utf-8")
    files = {"caption_srt": srt.name}
    patch = {"timing": timing, "captions": caps, "timing_sumber": src, "files": files}
    if a.audio:
        patch["audio"] = {"file": pathlib.Path(a.audio[0]).name, "duration": dur}
        files["audio"] = pathlib.Path(a.audio[0]).name
    st = ck.merge(st, patch)
    pathlib.Path(a.ckpt).write_text(ck.render(st), encoding="utf-8")

    for l in laporan:
        print(l)
    final = timing[-1]["start"] + timing[-1]["dur"]
    print("Timing (%s), durasi final %.1f dtk:" % (src, final))
    for x, s in zip(timing, scenes):
        print("  %-3s %6.2f +%5.2f  %s" % (x["no"], x["start"], x["dur"], s.get("vo", "")[:50]))
    target = st.get("keputusan", {}).get("durasi_target")
    if target and dur and abs(final - target) > target * 0.2:
        print("CATATAN: durasi final %.0f dtk, target %s dtk (selisih lebih dari 20%%). Video tetap mengikuti audio." % (final, target))
    if final > 125:
        print("INFO: durasi %.0f dtk (sekitar %d adegan). Tidak ada batas durasi; kerjakan animasi per batch dan render per potongan bila panjang." % (final, len(timing)))
    print("Caption: %d baris, %s. Tersimpan di checkpoint." % (len(caps), srt.name))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# konten-animasi v1 - dibuat oleh Hendry Dwi Agusman
"""Build the copy-friendly HTML page for a Gemini TTS voice-over job.

Usage: python build_page.py job.json output.html
Prints an integrity report; exits 1 if the chunks do not match the cleaned text.
"""
import json, re, sys, pathlib

TAG = re.compile(r"<[^>]+>")
WORD = re.compile(r"[^\W_]+", re.UNICODE)
MAX_CHARS = 1000        # warn above this (target is 500-800)
WORDS_PER_SEC = 2.5     # ~150 wpm, rough Indonesian narration pace
PAUSE_SEC = {"short pause": 0.4, "sigh": 0.8, "laugh": 0.8, "gasp": 0.5, "breath": 0.5, "cough": 0.6}

def words(text):
    return [w.lower() for w in WORD.findall(TAG.sub(" ", text))]

def est_seconds(text):
    secs = len(words(text)) / WORDS_PER_SEC
    for tag in re.findall(r"<([^>]+)>", text):
        secs += PAUSE_SEC.get(tag.strip().lower(), 0.4)
    return round(secs, 1)

def build(job):
    chunks = job["chunks"]
    report = {"problems": [], "notes": []}
    src = words(job.get("source_text", ""))
    cleaned = words(job.get("cleaned_text", ""))
    joined = [w for c in chunks for w in words(c["text"])]
    report["source_words"], report["cleaned_words"], report["chunk_words"] = len(src), len(cleaned), len(joined)
    report["match"] = cleaned == joined
    if not report["match"]:
        i = next((k for k, (a, b) in enumerate(zip(cleaned, joined)) if a != b), min(len(cleaned), len(joined)))
        report["problems"].append(
            "Teks potongan tidak sama dengan naskah bersih. Selisih mulai di kata ke-%d: naskah '%s' vs potongan '%s'."
            % (i + 1, " ".join(cleaned[i:i + 4]), " ".join(joined[i:i + 4])))
    if src and abs(len(src) - len(cleaned)) > max(8, len(src) * 0.08):
        report["notes"].append("Jumlah kata naskah asli (%d) dan naskah bersih (%d) cukup berbeda. Cek apakah ada bagian yang terbuang." % (len(src), len(cleaned)))
    total = 0.0
    for c in chunks:
        c["chars"] = len(c["text"])
        c["secs"] = est_seconds(c["text"])
        total += c["secs"]
        if c["chars"] > MAX_CHARS:
            report["problems"].append("%s terlalu panjang (%d karakter)." % (c["id"], c["chars"]))
        if not re.search(r"[.!?\u2026\u201d\"]\s*$", TAG.sub("", c["text"]).strip()):
            report["problems"].append("%s tidak berakhir di akhir kalimat." % c["id"])
    report["total_secs"] = round(total, 1)
    job["report"] = report
    return job

def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    job = build(json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")))
    tpl = (pathlib.Path(__file__).parent.parent / "assets" / "tts-template.html").read_text(encoding="utf-8")
    data = json.dumps(job, ensure_ascii=False).replace("</", "<\\/")
    pathlib.Path(sys.argv[2]).write_text(tpl.replace("/*__DATA__*/null", data), encoding="utf-8")
    r = job["report"]
    print("Kata: asli %d | bersih %d | potongan %d | cocok: %s" % (r["source_words"], r["cleaned_words"], r["chunk_words"], r["match"]))
    print("Estimasi total: %.0f detik (%d potongan)" % (r["total_secs"], len(job["chunks"])))
    for p in r["problems"] + r["notes"]:
        print("-", p)
    sys.exit(0 if r["match"] and not r["problems"] else 1)

if __name__ == "__main__":
    main()

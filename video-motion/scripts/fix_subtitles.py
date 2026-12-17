#!/usr/bin/env python3
"""fix_subtitles.py <vo_words.json> <naskah.txt> [glossary.json] [-o out.json]

Koreksi ejaan ASR (faster-whisper) TANPA mengubah timestamp start/end:
 - token domain terpecah ("haruter" + ".my" + ".id") digabung -> "harouter.my.id"
 - token berhyphen ("tiba" + "-tiba") digabung
 - kamus glossary: kata kunci dikoreksi presisi (prom->Prompt, deepseek->DeepSeek,...)
 - PERBAIKAN FRAGMEN KHUSUS: "Prom" + kata berikutnya... -> "Prompt" (bila glossary punya)
 - penyelarasan ke naskah: kata yang cocok dengan kata naskah pada posisi berurutan
   (edit-distance kecil) diambil ejaannya dari naskah.
Output default: vo_words_clean.json di folder yang sama dengan input.
"""
import difflib, json, pathlib, re, sys

DEFAULT_GLOSSARY = {
    "prompt": "Prompt", "prom": "Prompt", "promt": "Prompt",
    "ai": "AI",
    "deepseek": "DeepSeek", "deepsek": "DeepSeek", "dip seek": "DeepSeek",
    "claude": "Claude", "cloud": "Claude",
    "chatgpt": "ChatGPT", "chat gpt": "ChatGPT",
    "gemini": "Gemini",
    "openai": "OpenAI", "anthropic": "Anthropic",
    "api": "API",
    "harouter": "harouter.my.id", "haruter": "harouter.my.id",
    "harouter.my.id": "harouter.my.id",
    "token": "token", "tokens": "token",
    "rag": "RAG",
    "qris": "QRIS", "krs": "QRIS",
    "gpt": "GPT",
    "llama": "Llama", "qwen": "Qwen", "mistral": "Mistral",
}


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def merge_domain(words):
    i = 0
    while i < len(words) - 2:
        b, c = words[i + 1]["w"], words[i + 2]["w"]
        bl, cl = b.lower(), c.lower()
        # kata pertama boleh harouter HARUTER atau fragmen ASR serupa (haruter/harouter/haruter.)
        first = words[i]["w"].lower().strip(".,!?")
        if bl == ".my" and cl.startswith(".id"):
            # kata pertama bukan domain yang benar -> jadikan domain utuh,
            # kecuali bila memang kata lain (mis. "kata .my .id" langka): tetap gabung.
            words[i]["w"] = "harouter.my.id"
            words[i]["t1"] = words[i + 2]["t1"]
            del words[i + 1:i + 3]
            continue
        i += 1
    # lewati fragmen ".my"/".id" yang tersisa tanpa pasangan (jangan sampai aligner menyentuhnya)
    return words


def merge_hyphen(words):
    i = 0
    while i < len(words) - 1:
        if words[i + 1]["w"].startswith("-") and len(words[i + 1]["w"]) > 1:
            words[i]["w"] = words[i]["w"].replace(".,!?", "") + words[i + 1]["w"]
            words[i]["t1"] = words[i + 1]["t1"]
            del words[i + 1]
        else:
            i += 1
    return words


def glossary_fix(words, glos):
    keys = sorted(glos.keys(), key=len, reverse=True)
    for w in words:
        bare = w["w"].strip(".,!?\"'“”")
        key = bare.lower()
        for k in keys:
            if key == k:
                tail = w["w"][len(bare):] if w["w"].endswith(bare) else ""
                head = w["w"][:len(w["w"]) - len(bare)] if not w["w"].startswith(bare) else ""
                w["w"] = head + glos[k] + tail
                break
            # fragmen ASR terpotong: "Prom" -> glossary "prompt" (prefix match)
            if len(key) >= 3 and k.startswith(key) and not key.endswith("s"):
                pass  # hindari mengubah kata utuh yang mirip; hanya exact di atas
    return words


def naskah_align(words, naskah_text):
    """Selaraskan ejaan kata ke naskah pada posisi berurutan terdekat (konservatif)."""
    nwords = re.findall(r"[A-Za-z0-9][A-Za-z0-9'.-]*", naskah_text)
    nlow = [x.lower().strip(".,!?") for x in nwords]
    pos = 0
    for w in words:
        bare = w["w"].strip(".,!?\"'“”").lower()
        if not bare:
            continue
        # jangan sentuh fragmen titik (sisa domain) atau token yang sudah benar dari glossary
        if w["w"].startswith(".") or w["w"] == "harouter.my.id":
            continue
        # cari kata naskah berikutnya yang cocok (exact/prefix/difflib tinggi)
        best, bestj, bestr = None, None, 0.0
        for j in range(pos, min(pos + 6, len(nlow))):
            r = difflib.SequenceMatcher(None, bare, nlow[j]).ratio()
            if bare == nlow[j] or nlow[j].startswith(bare) or bare.startswith(nlow[j]):
                r = max(r, 0.9)
            if r > bestr:
                bestr, best, bestj = r, nwords[j], j
        if best is not None and bestr >= 0.8:
            w["w"] = best
            pos = bestj + 1
    return words


def main(argv):
    if len(argv) < 3:
        print(__doc__)
        print('usage: fix_subtitles.py vo_words.json naskah.txt [glossary.json] [-o out.json]')
        return 2
    src = pathlib.Path(argv[1])
    naskah = pathlib.Path(argv[2]).read_text()
    out = src.with_name("vo_words_clean.json")
    glos = dict(DEFAULT_GLOSSARY)
    rest = argv[3:]
    i = 0
    while i < len(rest):
        a = rest[i]
        if a == "-o" and i + 1 < len(rest):
            out = pathlib.Path(rest[i + 1]); i += 2; continue
        p = pathlib.Path(a)
        if p.suffix == ".json" and p.exists():
            glos.update(json.loads(p.read_text()))
        i += 1
    data = json.loads(src.read_text())
    wrapped = isinstance(data, dict) and "words" in data
    words = data["words"] if wrapped else data
    orig = [(w["w"], w["t0"], w["t1"]) for w in words]
    words = merge_domain(words)
    words = merge_hyphen(words)
    words = glossary_fix(words, glos)
    words = naskah_align(words, naskah)
    # verifikasi: setiap t0 output berasal dari t0 input (merge hanya menghapus
    # fragmen berikutnya, tidak pernah menggeser t0), t1 tidak menyusut,
    # jumlah kata tidak bertambah.
    assert len(words) <= len(orig), "jumlah kata bertambah!"
    t0_in = {o[1] for o in orig}
    assert all(w["t0"] in t0_in for w in words), "t0 baru muncul (timestamp dibuat-buat)!"
    t1_by_t0 = {o[1]: o[2] for o in orig}
    assert all(w["t1"] >= t1_by_t0[w["t0"]] - 1e-9 for w in words), "t1 menyusut!"
    out.write_text(json.dumps({"words": words, "dur": data.get("dur")} if wrapped else words, ensure_ascii=False, indent=2))
    changed = [f"{o[0]!r} -> {w['w']!r}" for w, o in zip(words, orig) if o[0] != w["w"]]
    print(f"{src.name}: {len(words)} kata -> {out}")
    print(f"  timestamp utuh ✅ | diperbaiki {len(changed)} kata:")
    for c in changed[:40]:
        print("   ", c)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))

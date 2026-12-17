"""Align the script (ground truth text) to the whisper word timings.
Captions then show correct Indonesian spelling while keeping real timings."""
import json, re, difflib

def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())

script = [w for w in re.split(r"\s+", open("vo/teks-vo.txt").read().replace("\n\n", " \n ")) if w and w != "\n"]
tr = json.load(open("vo/words.json"))
a = [norm(w) for w in script]
b = [norm(w["w"]) for w in tr]
sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
out = []
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1):
            out.append({"w": script[i1 + k], "s": tr[j1 + k]["s"], "e": tr[j1 + k]["e"]})
    elif op == "replace":
        # map script tokens onto the transcript span proportionally
        span = tr[j1:j2]
        for k in range(i2 - i1):
            if span:
                idx = round(k * (len(span) - 1) / max(1, i2 - i1 - 1)) if i2 - i1 > 1 else 0
                out.append({"w": script[i1 + k], "s": span[idx]["s"], "e": span[idx]["e"]})
            else:
                out.append({"w": script[i1 + k], "s": None, "e": None})
    elif op == "delete":  # in script but not heard: interpolate later
        for k in range(i2 - i1):
            out.append({"w": script[i1 + k], "s": None, "e": None})
    # insert: transcript tokens not in script -> drop
# interpolate missing timings between neighbours
for i, w in enumerate(out):
    if w["s"] is not None:
        continue
    prev = next((out[j] for j in range(i - 1, -1, -1) if out[j]["e"] is not None), None)
    nxt = next((out[j] for j in range(i + 1, len(out)) if out[j]["s"] is not None), None)
    if prev and nxt:
        w["s"], w["e"] = prev["e"], nxt["s"] if nxt["s"] > prev["e"] else prev["e"] + 0.05
    elif prev:
        w["s"], w["e"] = prev["e"], prev["e"] + 0.2
    elif nxt:
        w["s"], w["e"] = max(0, nxt["s"] - 0.2), nxt["s"]
    else:
        w["s"], w["e"] = 0, 0.2
json.dump([{"w": w["w"], "s": round(w["s"], 2), "e": round(w["e"], 2)} for w in out], open("vo/words_aligned.json", "w"), ensure_ascii=False, indent=0)
print(len(out), "kata selaras; akhir:", out[-1]["e"], "s")

"""Anchor caption words to the exact paragraph boundaries measured from the VO PCM.
Whisper drifts up to ~0.7 s at paragraph transitions; within a paragraph it is fine.
Method: anchor each paragraph's first whisper word to its PCM start, then remap the
timeline piecewise-linearly between anchors (the last word end anchors to the PCM end)."""
import json

words = json.load(open("vo/words_aligned.json"))
bounds = json.load(open("vo/part_bounds.json"))
ends = [b["end"] for b in bounds]

anchors = []  # (whisper_t, pcm_t)
for b in bounds:
    for w in words:
        mid = (w["s"] + w["e"]) / 2
        if b["start"] <= mid < b["end"]:
            anchors.append((w["s"], b["start"]))
            break
anchors.append((words[-1]["e"], ends[-1]))
anchors.sort()

def remap(t):
    if t <= anchors[0][0]:
        return t + (anchors[0][1] - anchors[0][0])
    for (w0, p0), (w1, p1) in zip(anchors, anchors[1:]):
        if t <= w1:
            if w1 - w0 < 1e-6:
                return t + (p1 - w1)
            k = (t - w0) / (w1 - w0)
            return p0 + k * (p1 - p0)
    return t + (anchors[-1][1] - anchors[-1][0])

out = [{"w": w["w"], "s": round(max(0.0, remap(w["s"])), 3), "e": round(max(0.05, remap(w["e"])), 3)} for w in words]
for i in range(1, len(out)):
    if out[i]["s"] < out[i - 1]["e"]:
        out[i]["s"] = out[i - 1]["e"]
    if out[i]["e"] <= out[i]["s"]:
        out[i]["e"] = out[i]["s"] + 0.08
json.dump(out, open("vo/words_synced.json", "w"), ensure_ascii=False, indent=0)
print("anchors:", [(round(a, 2), round(b, 2)) for a, b in anchors])
print("first:", out[0], "last:", out[-1], "| VO end:", ends[-1])

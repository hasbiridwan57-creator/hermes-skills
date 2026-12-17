import soundfile as sf, numpy as np, json
from faster_whisper import WhisperModel
audio, sr = sf.read("vo/vo_norm_16k.wav")
print("sr:", sr, "dur:", len(audio)/sr, flush=True)
m = WhisperModel("small", device="cpu", compute_type="int8")
segs, info = m.transcribe(audio.astype(np.float32), language="id", word_timestamps=True, vad_filter=False, beam_size=5, temperature=0)
words = []
for s in segs:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start,2), "e": round(w.end,2)})
json.dump(words, open("vo/words.json","w"), indent=0)
print("words:", len(words))
txt = " ".join(w["w"] for w in words)
print(txt[:600]); print("..."); print(txt[-400:])

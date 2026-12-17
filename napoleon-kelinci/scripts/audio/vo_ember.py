# Decode the final Indonesian VO (public/vo.mp3, 24 kHz mono mp3) to 48 kHz mono WAV for the mix.
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from dsp import SR, write_wav

src = os.path.join(ROOT, "vo", "vo_48k_src.wav")
if not os.path.exists(src):
    sys.exit("run: ffmpeg -y -i public/vo.mp3 -ar 48000 -ac 1 -c:a pcm_s16le vo/vo_48k_src.wav first")
sr, x = wavfile.read(src)
x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)
if x.ndim > 1:
    x = x.mean(1)
if sr != SR:
    x = signal.resample_poly(x, SR, sr)
out = os.path.join(ROOT, "out", "ember", "vo_48k.wav")
os.makedirs(os.path.dirname(out), exist_ok=True)
write_wav(out, x, bits=24)
print("vo_48k.wav", len(x) / SR, "s", SR, "Hz")

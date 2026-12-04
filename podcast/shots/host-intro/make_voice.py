# Kokoro (hm_omega) voice for each line, placed at its shot start; writes voice.wav + env.json (25 fps mouth envelope)
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
T = "/root/lemo-opuscar/core/tts/"; k = Kokoro(T + "kokoro-v1.0.onnx", T + "voices-v1.0.bin")
SR, FPS, SHOT = 24000, 25, 6.0
out = np.zeros(int(30 * SR), np.float32); segs = []
for i, ln in enumerate(json.load(open("lines.json"))):
    a, sr = k.create(ln["deva"], voice="hm_omega", speed=(1.1 if i in (1, 3) else 1.0), lang="hi"); assert sr == SR
    st = i * SHOT + (0.15 if i in (1, 3) else 0.4); n = min(len(a), int((i + 1) * SHOT * SR) - int(st * SR))
    if n < len(a): print("WARN line", i + 1, "too long", round(len(a) / SR, 2))
    out[int(st * SR):int(st * SR) + n] += a[:n]; segs.append([round(st, 2), round(st + n / SR, 2)])
    print(ln["shot"], round(len(a) / SR, 2), "s")
sf.write("voice.wav", out, SR)
hop = SR // FPS; rms = np.array([np.sqrt(np.mean(out[j*hop:(j+1)*hop] ** 2)) for j in range(len(out) // hop)])
env = np.clip(rms / (np.percentile(rms[rms > 1e-4], 95) + 1e-9), 0, 1)
env = np.convolve(env, [0.25, 0.5, 0.25], "same")
json.dump({"fps": FPS, "env": [round(float(x), 3) for x in env], "segs": segs}, open("env.json", "w"))

import json, sys, soundfile as sf
from kokoro_onnx import Kokoro
T = "/root/lemo-opuscar/core/tts/"
k = Kokoro(T + "kokoro-v1.0.onnx", T + "voices-v1.0.bin")
for v in ["hm_omega", "hm_psi"]:
    for ln in json.load(open(sys.argv[1])):
        a, sr = k.create(ln["deva"], voice=v, speed=1.05, lang="hi")
        sf.write(f"{sys.argv[2]}/kokoro_{v}_{ln['id']}.wav", a, sr); print(v, ln["id"], round(len(a)/sr, 1), "s")

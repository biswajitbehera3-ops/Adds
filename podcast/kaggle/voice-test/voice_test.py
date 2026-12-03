LINES = [{"id": "L1", "who": "questioner", "roman": "Ruko ruko ruko... seedha bolo, ye ground stop hota kya hai?", "deva": "रुको रुको रुको... सीधा बोलो, ये ग्राउंड स्टॉप होता क्या है?", "mixed": "रुको रुको रुको... सीधा बोलो, ये ground stop होता क्या है?"}, {"id": "L2", "who": "genius", "roman": "Simple bhasha mein? Jab airport pe traffic bahut zyada ho jaye, toh order aata hai: abhi koi flight udaan nahi bharegi.", "deva": "सिंपल भाषा में? जब एयरपोर्ट पे ट्रैफ़िक बहुत ज़्यादा हो जाए, तो ऑर्डर आता है: अभी कोई फ़्लाइट उड़ान नहीं भरेगी।", "mixed": "Simple भाषा में? जब airport पे traffic बहुत ज़्यादा हो जाए, तो order आता है: अभी कोई flight उड़ान नहीं भरेगी।"}, {"id": "L3", "who": "genius", "roman": "Aur socho, ek chhota sa computer glitch, aur hazaaron flights ek saath ruk jaati hain!", "deva": "और सोचो, एक छोटा सा कंप्यूटर ग्लिच, और हज़ारों फ़्लाइट्स एक साथ रुक जाती हैं!", "mixed": "और सोचो, एक छोटा सा computer glitch, और हज़ारों flights एक साथ रुक जाती हैं!"}]
# Voice test (CPU): Indic Parler-TTS (Apache-2.0) and OmniVoice (VoiceStudio's default engine, NON-COMMERCIAL weights,
# reference only). Same 3 Hinglish lines as the local Kokoro test. Each engine runs in its own subprocess.
import json, os, subprocess, sys, textwrap, time
# Indic Parler-TTS is gated on Hugging Face: the owner accepts its terms on huggingface.co and adds a read token
# as the Kaggle secret HF_TOKEN (Add-ons > Secrets, switched on for this notebook). Never hard-code the token.
try:
    from kaggle_secrets import UserSecretsClient
    os.environ["HF_TOKEN"] = UserSecretsClient().get_secret("HF_TOKEN")
    print("HF token: found", flush=True)
except Exception as e:
    print("HF token: NOT found -", type(e).__name__, flush=True)
json.dump(LINES, open("/kaggle/working/lines.json", "w"), ensure_ascii=False)
PARLER = textwrap.dedent("""
import json, time, torch, soundfile as sf
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
m = ParlerTTSForConditionalGeneration.from_pretrained("ai4bharat/indic-parler-tts")
tok = AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts")
dtok = AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path)
V = {
 "rohit_calm": "Rohit's voice is calm, intelligent and warm, with a moderate speed and slightly low pitch. He speaks in a clear, engaging conversational style. The recording is of very high quality, with the speaker's voice sounding clear and very close up.",
 "aman_lively": "Aman's voice is lively, curious and expressive, with a slightly fast pace and moderate pitch, like a friend asking a sharp question. The recording is of very high quality, with the speaker's voice sounding clear and very close up.",
}
for vn, desc in V.items():
    for ln in json.load(open("/kaggle/working/lines.json")):
        for script in ["deva", "mixed"]:
            t = time.time(); torch.manual_seed(7)
            d = dtok(desc, return_tensors="pt"); p = tok(ln[script], return_tensors="pt")
            g = m.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
            a = g.cpu().numpy().squeeze()
            sf.write(f"/kaggle/working/parler_{vn}_{ln['id']}_{script}.wav", a, m.config.sampling_rate)
            print("parler", vn, ln["id"], script, round(len(a) / m.config.sampling_rate, 1), "s", round(time.time() - t), "s cpu", flush=True)
""")
OMNI = textwrap.dedent("""
import json, time, torch, soundfile as sf
from omnivoice import OmniVoice
m = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
V = {"omni_male_mid": "male, middle-aged, moderate pitch, indian accent", "omni_male_young": "male, young adult, high pitch, indian accent"}
for vn, ins in V.items():
    for ln in json.load(open("/kaggle/working/lines.json")):
        t = time.time(); torch.manual_seed(7)
        try:
            a = m.generate(text=ln["mixed"], instruct=ins)[0]
        except Exception as e:
            print("omni fail", vn, ln["id"], e, flush=True); continue
        sf.write(f"/kaggle/working/omni_{vn}_{ln['id']}.wav", a, 24000)
        print("omni", vn, ln["id"], round(len(a) / 24000, 1), "s", round(time.time() - t), "s cpu", flush=True)
""")
def run(pip, src, name):
    t = time.time()
    r = subprocess.run(pip, shell=True, capture_output=True, text=True); print(name, "pip rc", r.returncode, r.stderr[-1500:], flush=True)
    open(f"/kaggle/working/_{name}.py", "w").write(src)
    r = subprocess.run([sys.executable, f"/kaggle/working/_{name}.py"], capture_output=True, text=True)
    print(r.stdout[-6000:], r.stderr[-3000:], name, "done", round(time.time() - t), "s", flush=True)
# v2: Parler only, in an isolated Python 3.11 venv (v1 clashed with Kaggle's transformers/protobuf). OmniVoice done in v1.
VENV = ("pip install -q uv && uv venv -q /kaggle/working/pv --python 3.11 && "
        "uv pip install -q --python /kaggle/working/pv/bin/python torch==2.5.1 torchaudio==2.5.1 --index-url https://download.pytorch.org/whl/cpu && "
        "uv pip install -q --python /kaggle/working/pv/bin/python git+https://github.com/huggingface/parler-tts.git soundfile 'protobuf<6'")
r = subprocess.run(VENV, shell=True, capture_output=True, text=True); print("venv rc", r.returncode, r.stderr[-2500:], flush=True)
open("/kaggle/working/_parler.py", "w").write(PARLER)
r = subprocess.run(["/kaggle/working/pv/bin/python", "/kaggle/working/_parler.py"], capture_output=True, text=True)
print(r.stdout[-6000:], r.stderr[-3000:], "parler done", flush=True)
import shutil; shutil.rmtree("/kaggle/working/pv", ignore_errors=True)

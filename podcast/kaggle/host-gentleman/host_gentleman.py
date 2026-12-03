# Gentleman host (Genius candidate): 3D animated-film look from the user's reference render. Text-only, SDXL fine-tune.
# Prompts stay under CLIP's 77-token limit (style + identity first, outfit after).
import subprocess, time
t0 = time.time()
subprocess.run("pip install -q -U diffusers transformers accelerate", shell=True, timeout=900)
import torch
from diffusers import StableDiffusionXLPipeline, AutoencoderKL
from PIL import Image, ImageDraw
vae = AutoencoderKL.from_pretrained("madebyollin/sdxl-vae-fp16-fix", torch_dtype=torch.float16)
pipe = StableDiffusionXLPipeline.from_pretrained("Lykon/dreamshaper-xl-1-0", vae=vae, torch_dtype=torch.float16, variant="fp16").to("cuda")
STYLE = "3d animated movie character, pixar style render, soft studio light, plain grey background"
MAN = "friendly man in his 40s, dark wavy curly hair, round tortoiseshell glasses, thick eyebrows, warm smile"
FIT = "charcoal tweed blazer, rust orange sweater, light blue collar shirt, dark trousers, brown loafers"
NEG = ("photo, real person, 2d, anime, deformed, extra fingers, bad hands, multiple people, text, watermark, "
       "cropped head, cropped feet, beard, close-up")
SHOTS = {
    "full": (f"{STYLE}, full body head to toe, {MAN}, {FIT}, holding notepad and pen, standing", 896, 1344),
    "half": (f"{STYLE}, waist up portrait facing camera, {MAN}, {FIT}", 1024, 1024),
}
tiles = []
for name, (p, w, h) in SHOTS.items():
    for seed in [11, 12, 13, 14, 15, 16]:
        img = pipe(prompt=p, negative_prompt=NEG, width=w, height=h, num_inference_steps=36, guidance_scale=6.5,
                   generator=torch.Generator("cuda").manual_seed(seed)).images[0]
        img.save(f"/kaggle/working/gent_{name}_seed{seed}.png")
        tiles.append((f"{name} seed {seed}", img)); print(len(tiles), f"{time.time()-t0:.0f}s", flush=True)
tw, th = 320, 460
sheet = Image.new("RGB", (tw * 6, (th + 28) * 2), "white"); d = ImageDraw.Draw(sheet)
for i, (lab, img) in enumerate(tiles):
    x, y = (i % 6) * tw, (i // 6) * (th + 28)
    im = img.copy(); im.thumbnail((tw, th)); sheet.paste(im, (x, y + 28)); d.text((x + 4, y + 6), lab, fill="black")
sheet.save("/kaggle/working/gent_all.jpg", quality=90)
print("done", f"{time.time()-t0:.0f}s")

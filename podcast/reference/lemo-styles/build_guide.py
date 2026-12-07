#!/usr/bin/env python3
"""Lemo-Opuscar style guide for the Kenny and Ginny channel.
Builds:  lemo-styles-guide.pdf  (3 frames per style + when to use it)
         lemo-styles-catalogue.mp4 (every style's 3 s clip with its name, in category order)
Inputs: styles.json, frames/<slug>_<0..2>.jpg, clips/<slug>.mp4 (made from the library's demo films)."""
import json, os, subprocess
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth

HERE = os.path.dirname(os.path.abspath(__file__))
NAVY, ROYAL, GLOW, MUSTARD, CREAM, INK, SLATE = (HexColor(c) for c in
    ("#041237", "#193E8E", "#3373CD", "#E2BC3F", "#F6F1E7", "#111418", "#8A8F98"))

# when to reach for it on OUR channel (Hinglish explainer / news, two hosts). Empty = rarely useful for us.
OURS = {
    "news-package": "Breaking news: lower-thirds, headline straps, vote counts. EP01: April fail / December pass.",
    "caption-news": "A news story told in big on-screen captions over footage — Shorts and fast recaps.",
    "countdown": "Deadlines and live timers (a vote count, a launch, an expiry).",
    "visual-investigation": "What really happened in a viral clip: freeze, circle, timeline, evidence.",
    "telestrator": "Draw on a frozen clip (arrows, circles) — viral clip breakdowns.",
    "newsreel": "History flashbacks (1947, 1971, the Emergency) in old-film look.",
    "kino-montage": "Dramatic, serious turning points; protest or power stories.",
    "chalkboard": "Teach one idea step by step, write → wipe → rewrite. Myth vs truth.",
    "whiteboard": "How something works, a big diagram that grows. Kid-simple explainers.",
    "sketchnote": "Summary page of a whole episode (the 5 rules of the bill).",
    "marker-paper": "Quick hand-drawn analogy (the school = constituency).",
    "ipad-sketch": "Sketch-while-you-talk explainers; fast and friendly.",
    "stick-explainer": "Very simple people stories with stick figures.",
    "one-line": "A single line drawing that morphs — elegant transitions.",
    "halftone-dossier": "Old official records / case files (the 1971 freeze, laws, documents).",
    "archive-lighttable": "Old photos and documents laid on a light table — history and evidence.",
    "vintage-collage": "Satire and history collages; political cartoons feel.",
    "comic-history": "Funny history stories (needs an image generator ✦).",
    "flat-space-explainer": "Scale explainers (how big, how many) — population vs seats.",
    "pictogram-motion": "People counted as icons — 17 lakh vs 26 lakh per MP.",
    "swiss-motion": "Bold kinetic typography — titles, hooks, the 543 → 816 slam.",
    "text-flash-cuts": "Fast word-flash hooks for Shorts (needs an image generator ✦).",
    "spy-titles": "Mystery / conspiracy title sequences.",
    "iso-infographic": "How a system works, isometric: the two doors, the commission table.",
    "blueprint": "How a machine or project is built (cars, rockets, bridges).",
    "teardown": "Exploded view of a product (phones, EVs, chips).",
    "hardcore-info": "Dense technical deep-dives.",
    "precise-mechanism": "Colour-coded mechanisms — how an engine or a vote-counting machine works.",
    "instruction-manual": "Step-by-step 'how to' in manual drawings.",
    "assembly-line-diagram": "A process with stages — how a bill becomes law.",
    "dark-keynote": "AI and tech launches, product reveals.",
    "hologram-hud": "Futuristic tech, AI, space, defence.",
    "living-screencast": "Apps and websites explained on a screen.",
    "spreadsheet": "Budget and number stories told inside a spreadsheet.",
    "desktop-flythrough": "Apps and digital products flying across a desk.",
    "satellite-briefing": "Where it happened: real satellite views, borders, troop moves.",
    "map-explainer": "3D map explainers — south vs north, states by population.",
    "transit-map": "Steps left in a process as a metro line — 'aage kya?' (EP01 ending).",
    "dataviz": "Charts that tell a story — +50% per state, seat shares.",
    "data-physical": "Numbers as real objects (coins, blocks) — budgets, costs.",
    "white-model": "Projection on a white 3D model — cities, buildings, projects.",
    "pip-simulation": "Run an experiment with little characters — gerrymandering picnic (made for EP01).",
    "briefing-board": "Engineering / project briefing boards.",
    "dark-documentary": "Serious, dark investigations (scams, disasters).",
    "security-xray": "What's hidden inside (smuggling, products).",
    "thermal-camera": "Heat, climate, night operations.",
    "microscope": "Science and health — viruses, cells.",
    "lidar-survey": "3D scans of places and monuments.",
    "colored-pencil": "Science illustration — nature, health, space.",
    "urban-sketch": "Cities and travel stories.",
    "watercolor": "Nature, weather, travel — calm stories.",
    "game-show": "Quiz rounds — 'True or False?' claim checks with the hosts.",
    "microgame": "Fast mini-game style quiz for Shorts.",
    "tilt-shift": "Toy-like real places — city stories.",
    "lowpoly-island": "Geography and islands, light and playful.",
    "paper-popup": "Story-book reveals for history or geography.",
}
FIRST = {"news-package", "caption-news", "countdown", "satellite-briefing", "dataviz", "transit-map",
         "visual-investigation", "telestrator", "archive-lighttable", "data-physical", "spreadsheet", "teardown",
         "hardcore-info", "precise-mechanism", "blueprint", "iso-infographic", "whiteboard", "stick-explainer",
         "sketchnote", "ipad-sketch", "flat-space-explainer", "dark-keynote", "hologram-hud", "newsreel",
         "halftone-dossier", "comic-history", "dark-documentary", "kino-montage", "map-explainer", "pip-simulation"}
NEEDS_IMG = {"comic-history", "manga-panels", "text-flash-cuts"}


def load():
    S = sorted([s for s in json.load(open(os.path.join(HERE, "styles.json"))) if s.get("ok")], key=lambda s: int(s["num"]))
    order = []
    for s in S:
        if s["category_en"] not in order: order.append(s["category_en"])
    return S, order


def wrap(text, font, size, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if stringWidth(t, font, size) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def pdf(S, order):
    W, H = A4; M = 34
    c = canvas.Canvas(os.path.join(HERE, "lemo-styles-guide.pdf"), pagesize=A4)
    c.setTitle("Lemo-Opuscar styles — Kenny and Ginny guide")
    # cover
    c.setFillColor(NAVY); c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColor(MUSTARD); c.setFont("Helvetica-Bold", 30); c.drawString(M, H - 120, "Lemo-Opuscar")
    c.setFillColor(CREAM); c.setFont("Helvetica-Bold", 20); c.drawString(M, H - 150, "99 film styles — which one, when")
    c.setFont("Helvetica", 11.5)
    y = H - 195
    for line in [
        "One row per style: three frames from its demo film, what it is best for,",
        "and when to use it on Kenny and Ginny.",
        "",
        "MUSTARD tag  = a style to reach for first on our channel (project rule).",
        "* tag        = needs a paid image generator (ask before using).",
        "",
        "The moving 3-second clip of every style is in  lemo-styles-catalogue.mp4",
        "(same order as this PDF) and in the clips/ folder.",
        "",
        "Pick by the story, not by the look:",
        "  breaking news        -> news-package, caption-news, countdown",
        "  where it happened    -> satellite-briefing, map-explainer, transit-map",
        "  a viral clip         -> visual-investigation, telestrator, archive-lighttable",
        "  numbers              -> dataviz, data-physical, pictogram-motion, spreadsheet",
        "  how a thing works    -> teardown, precise-mechanism, blueprint, iso-infographic",
        "  simple concept       -> whiteboard, chalkboard, stick-explainer, sketchnote",
        "  AI / tech            -> dark-keynote, hologram-hud",
        "  history              -> newsreel, halftone-dossier, comic-history",
        "  serious / dramatic   -> dark-documentary, kino-montage",
        "  run an experiment    -> pip-simulation",
    ]:
        c.drawString(M, y, line); y -= 17
    c.setFillColor(SLATE); c.setFont("Helvetica", 8.5)
    c.drawString(M, 40, "Frames and clips are from the library's own demo films (github.com/lemomo-ai/lemo-opuscar), for internal reference only.")
    c.showPage()

    fw, fh = 118, 66; rowh = fh + 62
    for cat in order:
        items = [s for s in S if s["category_en"] == cat]
        y = H - M
        def header(y):
            c.setFillColor(NAVY); c.rect(0, y - 30, W, 38, fill=1, stroke=0)
            c.setFillColor(MUSTARD); c.setFont("Helvetica-Bold", 15); c.drawString(M, y - 18, cat)
            return y - 48
        y = header(y)
        for s in items:
            if y - rowh < 30:
                c.showPage(); y = header(H - M)
            slug = s["slug"]
            c.setFillColor(INK); c.setFont("Helvetica-Bold", 12.5)
            name = f'{s["num"]}. {s["en"]}'
            c.drawString(M, y - 12, name)
            nx = M + stringWidth(name, "Helvetica-Bold", 12.5) + 8
            c.setFont("Helvetica", 9); c.setFillColor(SLATE); c.drawString(nx, y - 12, slug)
            tx = nx + stringWidth(slug, "Helvetica", 9) + 8
            if slug in FIRST:
                c.setFillColor(MUSTARD); c.roundRect(tx, y - 15, 62, 13, 3, fill=1, stroke=0)
                c.setFillColor(NAVY); c.setFont("Helvetica-Bold", 7.5); c.drawString(tx + 5, y - 11.5, "USE FIRST"); tx += 68
            if slug in NEEDS_IMG:
                c.setFillColor(HexColor("#FF4D4D")); c.setFont("Helvetica-Bold", 9); c.drawString(tx, y - 12, "* image generator")
            for i in range(3):
                p = os.path.join(HERE, "frames", f"{slug}_{i}.jpg")
                if os.path.exists(p): c.drawImage(p, M + i * (fw + 6), y - 20 - fh, fw, fh)
            bx = M + 3 * (fw + 6) + 4; bw = W - M - bx
            ty = y - 30
            c.setFillColor(ROYAL); c.setFont("Helvetica-Bold", 8.5); c.drawString(bx, ty, "BEST FOR"); ty -= 11
            c.setFillColor(INK); c.setFont("Helvetica", 8.5)
            for ln in wrap(", ".join(s.get("uses", [])), "Helvetica", 8.5, bw)[:2]: c.drawString(bx, ty, ln); ty -= 10.5
            ty -= 3
            c.setFillColor(ROYAL); c.setFont("Helvetica-Bold", 8.5); c.drawString(bx, ty, "ON OUR CHANNEL"); ty -= 11
            c.setFillColor(INK if slug in OURS else SLATE); c.setFont("Helvetica", 8.5)
            for ln in wrap(OURS.get(slug, "Rarely — a look for special episodes."), "Helvetica", 8.5, bw)[:3]: c.drawString(bx, ty, ln); ty -= 10.5
            c.setFillColor(SLATE); c.setFont("Helvetica-Oblique", 8)
            for ln in wrap(f'Demo film: "{s.get("film","")}" - {s.get("line","")}', "Helvetica-Oblique", 8, 3 * (fw + 6) - 6)[:2]:
                c.drawString(M, y - 30 - fh, ln); y -= 9.5
            y -= rowh - 9.5
        c.showPage()
    c.save()


def catalogue(S, order):
    lst = os.path.join(HERE, "cat_list.txt"); parts = []
    tmp = os.path.join(HERE, "_tmp"); os.makedirs(tmp, exist_ok=True)
    font = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    n = 0
    for cat in order:
        for s in [x for x in S if x["category_en"] == cat]:
            n += 1
            out = os.path.join(tmp, f"{n:03d}.mp4")
            label = f'{s["num"]}  {s["en"]}'.replace(":", "\\:").replace("'", "")
            sub = f'{cat}  ·  {s["slug"]}'.replace(":", "\\:").replace("'", "")
            vf = ("scale=960:540:force_original_aspect_ratio=decrease,pad=960:540:(ow-iw)/2:(oh-ih)/2:color=0x041237,fps=25,"
                  f"drawbox=x=0:y=470:w=960:h=70:color=0x041237@0.82:t=fill,"
                  f"drawtext=fontfile={font}:text='{label}':x=20:y=480:fontsize=26:fontcolor=0xE2BC3F,"
                  f"drawtext=fontfile={font}:text='{sub}':x=20:y=512:fontsize=16:fontcolor=0xF6F1E7")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(HERE, "clips", s["slug"] + ".mp4"), "-vf", vf,
                            "-c:v", "libx264", "-crf", "26", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-an", out], check=True)
            parts.append(out)
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart",
                    os.path.join(HERE, "lemo-styles-catalogue.mp4")], check=True)
    for p in parts: os.remove(p)
    os.remove(lst); os.rmdir(tmp)


if __name__ == "__main__":
    S, order = load()
    pdf(S, order)
    catalogue(S, order)
    print("ok", len(S), "styles")

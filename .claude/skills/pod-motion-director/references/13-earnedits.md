# 13 · EarnEdits: After-Effects-grade edits as an idea library

EarnEdits sells After Effects project templates of viral-style edits. We don't own a subscription and can't open
`.aep` files here (Linux, no After Effects). What we use is their **free preview videos** on each product page: they
show professional timing, transitions and layouts we can study and rebuild in our own tools.

## Links (read these pages when looking for effect ideas)

| Page | What's there |
|---|---|
| https://earnedits.com/product-category/viral-edits/ | Viral Edits (~42 projects): fast business/story reels, collage, kinetic type — **start here** |
| https://earnedits.com/product-category/storytelling-edits/ | Narrative documentary edits: archive, papers, maps, timelines |
| https://earnedits.com/product-category/vox-edits/ | VOX-style explainers: paper textures, highlighted documents, charts, maps |
| https://earnedits.com/product-category/mo-graph-edits/ | Motion-graphics: kinetic numbers, icons, shapes, transitions |
| https://earnedits.com/product-category/retro-edits/ | Retro/VHS/film looks |
| https://earnedits.com/product-category/saas-ui-animation/ | UI and product screens (useful for app/phone claim cards) |
| https://earnedits.com/product-category/ai-ae/ | AI + After Effects workflows |
| https://earnedits.com/product-category/best-sellers/ | What sells most — a proxy for what audiences respond to |
| https://earnedits.com/our-plan/ | Pricing ($29/month or $119/year, 14-day refund at the time we checked) |
| https://earnedits.com/rights-and-license-agreement/ | Licence: project files may not be uploaded or shared anywhere |

Product pages we studied: "Twitter — the brand that disappeared overnight" (basis of our Chapter 3 collage timing),
"Elon Musk days away from failure", "The Baader-Meinhof phenomenon", "Rulvas: the cost of looking like everyone
else", "Presentation sells product", "The frozen fly", and the 13-principles tutorial (our principles source).

## How to use it (procedure)

1. Fetch the category page with Firecrawl `scrape` (or `firecrawl_map` for the product list). Read product titles and
   pick 3–5 whose **story job** matches the beat (a downfall, a reversal, a number reveal, a process).
2. Each product page embeds a preview from Bunny Stream (`iframe.mediadelivery.net` / `vz-0613ca57-492.b-cdn.net`,
   both allowed in this environment). Download the preview MP4 to the scratchpad.
3. `scripts/frame_index.sh <preview.mp4> <out> 0.25` (4 frames a second) and `scripts/cut_stats.py <preview.mp4>`.
4. Log the shot list: time, shot length, what moves, how it enters/exits, text behaviour, transition, sound.
5. Map each technique to our toolkit (HyperFrames recipe, Remotion move, Manim chart) and to the house style.
6. Rebuild the **grammar** with our content and our artwork; never trace their frames.
7. Put one preview frame next to ours on the show-why sheet.

## How to choose the right effect from their library

| Our beat | Look in | What to take |
|---|---|---|
| Hook / reversal | Viral Edits | first 3 s energy, giant word slams, fast collage cuts |
| News event | Storytelling, VOX | newspaper stacks, highlight wipes, date chips |
| Number reveal | Mo-graph | counter styles, number slams, icon rows |
| Concept explain | VOX | paper layers, arrows, map pushes, labelled diagrams |
| Person intro | Storytelling, Viral | cut-out + name tag entrances, outline glow |
| Chapter turn | Mo-graph, Retro | transitions (blur, light-leak, tear) — use sparingly |
| Phone / app claim | SaaS UI | phone frames, chat bubbles, UI pop-ins |

Judge every idea with the rubric in `references/03-picking-effects.md`; reject anything that fights the house system.

## Buying decision (recorded)

Not bought. Only worth it if someone edits in After Effects on a Mac/Windows machine; the licence forbids putting the
project files in our repo or sharing them; most content is English business reels, not our look. The free previews
give us what we need.

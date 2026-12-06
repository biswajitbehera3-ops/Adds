# EP01 — Explainer graphics: research + prompts
v1 · 2026-12-06 · timecodes are estimates from the script word count (locked after the voice track).

## 1. What the best explainer channels do (look-and-learn)
Views ÷ that channel's own median (last 30 uploads, public listing, 2026-12-06):

| Channel | Top video | × median | What the title promises |
|---|---|---|---|
| HinExp (2D animated, Hindi) | Why Toyota Killed Its Own Best-Selling Car (4.8M) | **46×** | hidden "why" behind a familiar thing |
| Vox | Creatine, debunked (1.4M) | **14×** | myth vs fact verdict |
| HinExp | How Hero Honda Split (1.8M) | 17× | the story behind a split |
| Kurzgesagt | AI Just Crossed the Terrifying Line — Now What? (24M) | 3.7× | big change + "now what" |
| Johnny Harris | The Modern Middle East, Explained (8.1M) | 2.2× | the whole map, explained |
| Think School | One Bill, Unlimited Power? (delimitation, 5.7M) | 5.7× | power behind one bill |
| Drishti IAS | Delimitation: Why the Fight…? (5.4M) | 277× | calm teacher explains the fight |

**Shared structure:** a familiar thing + a hidden mechanism + a verdict ("why", "debunked", "now what").
EP01 already has all three: the seat freeze (hidden why), the claim check (verdict), "aage kya" (now what).

**Graphic techniques they are known for** (general knowledge of these channels' styles — not frame-checked here,
because this environment cannot stream YouTube video):
| Channel | Signature graphic technique | Our equivalent |
|---|---|---|
| Kurzgesagt | one consistent flat illustrated world, simple icons, scale comparisons, bold colour coding | our 2D hand-drawn world, amber = Ginny, teal = Kenny |
| Johnny Harris | maps on paper texture, hand-drawn marker on maps, documents/clippings on a desk, 3D earth zooms | lemo-opuscar `archive-lighttable`, `satellite-briefing`, `telestrator` |
| Vox | annotated charts, highlight-the-key-number, collage on paper, myth-vs-fact cards | pod-manim charts + verdict stamps |
| Think School / HinExp | kinetic Hindi-English text, India map, simple characters reacting to the data | pod-motion-library `kinetic hook`, `map ping`; our hosts as reactions |
| Dhruv Rathee | newspaper clippings, highlighted screenshot text, map zooms | lemo-opuscar `news-package`, `halftone-dossier` |

**Our edge:** two characters react *inside* the graphics (Kenny's face pops in with a one-liner),
every number is sourced on screen, and every claim gets a verdict stamp. No big channel does all three in Hinglish.

## 2. One visual language for every graphic
- **World:** warm paper `#F6F1E7`, ink lines `#111418`, hand-drawn 2D look matching the hosts (textured line, flat colour, one shadow tone).
- **Colour code:** amber `#FFC83D` = Ginny / facts / "haan"; teal `#2EC4B6` = Kenny / questions; news red `#FF4D4D` = allegations, FAILED, warnings; green `#7BC47F` = SACH.
- **Type:** Inter Display Black for numbers and titles; Inter for labels; Hinglish in Roman; Devanagari only for short emphasis words.
- **Motion:** quick ease-out pops (0.3-0.5 s), counts that roll, maps that draw themselves; cuts on the voice (librosa onsets) and on music beats.
- **Host cameos:** 25% size, bottom corner, one expression from the character sheet + a 3-6 word speech bubble.
- **Sources:** small grey source tag bottom-left on every number ("BBC / PRS, Dec 2026", "Census 2011").
- **Labels:** any illustration of a process that did not literally happen says "ILLUSTRATION".

## 3. Graphic prompts, in script order
Each block = what the graphic must show; it is the brief given to the named skill.

### G01 · 0:00 · Cold-open title — "543 → 816"
Skill: pod-effects `kinetic-hook` (HyperFrames) + video-shotcraft `text-as-mask` recipe
```
16:9, paper background. "543" slams in centre (Inter Display Black, ink), holds 0.4 s, then rolls like an
odometer to "816" in amber. Behind the digits, a hemicycle of tiny seats fills in from left to right.
Under it, kinetic subtitle word-by-word: "Aapka vote. Naya naksha." Kenny cameo bottom-right, shocked face,
bubble "816?!". 3 s. Cut on the drum hit.
```

### G02 · 0:22 · Chapter roadmap
Skill: HyperFrames registry (chapter list / progress tracker)
```
Five hand-drawn checkpoints on a dotted path across the screen: 1 Matlab kya? · 2 50 saal ka freeze ·
3 April vs December · 4 Viral claims ka sach · 5 Aage kya? Each ticks on with a pencil-check sound as Ginny
lists it. Path in ink, active checkpoint amber. Reused as a 2 s bumper at every chapter change, with the
current chapter highlighted.
```

### G03 · 0:49 · School = constituency analogy
Skill: pod-manim (animated illustration) or lemo-opuscar `stick-explainer`
```
Cartoon school, side view. Class 7-A: 40 desks, one kid with a "MONITOR" badge. Class 7-B: desks multiply
from 40 to 80, the same single monitor starts sweating. Labels slide in on cue: class = CONSTITUENCY,
monitor = MP, principal = PARLIAMENT. Finish by morphing the school building into the outline of India
with constituency borders drawn inside it.
```

### G04 · 1:57 · 1971 → 1976 → 2001 → 2026 freeze timeline
Skill: lemo-opuscar `newsreel` / `halftone-dossier`
```
Old-newsreel look on paper: year stamps slam down one by one — 1971 "543 seats fixed", 1976 "FREEZE (25 saal)",
2001 "FREEZE again (25 saal)", 2026 "freeze khatam". A padlock icon locks the number 543 and unlocks at 2026.
Halftone archive texture, ink-red stamps. Label: "Source: Constitution amendments (42nd, 84th)".
```

### G05 · 2:20 · South vs north population (the pizza)
Skill: lemo-opuscar `dataviz` (map) + pod-manim pizza
```
India map. Kerala and Tamil Nadu glow green with tag "population control ✓"; UP and Bihar glow orange
"abadi tezi se badhi". Then a 543-slice pizza: slices stay the same while the family sitting at the
north side grows. Kenny cameo: "Pizza utna hi, khaane wale badh gaye!"
```

### G06 · 2:58 · One vote, unequal value
Skill: pod-manim
```
Two balance scales side by side. Left: Kerala — 1 MP icon on one pan, about 17 lakh people icons on the other.
Right: Bihar — 1 MP vs about 26 lakh. Bihar's pan sinks lower. Big caption: "Ek MP = 17 lakh vs 26 lakh".
Source tag: "Census 2011 ÷ seats".
```

### G07 · 3:30 · The two doors
Skill: lemo-opuscar `iso-infographic`
```
Two isometric doors on paper. Door 1 "Population se baanto": opening it shows the North's share growing,
the South's shrinking. Door 2 "Sab barabar % se badhao": opening it shows every state growing evenly, the
vote-value gap stays. Each door has a small pros/cons card. Door 1 tinted orange, Door 2 tinted teal.
Reused later: Door 1 glows red at the April fail, Door 2 gets a green tick at the December pass.
```

### G08 · 4:25 · Women's reservation (33%)
Skill: pod-manim hemicycle
```
Parliament hemicycle; one third of the seats turn gold, one by one, sweeping left to right.
Card: "Nari Shakti Vandan Adhiniyam, 2023 — 33% seats". A lock icon on the card reads
"pehle census + delimitation". Label stays factual; no faces of real MPs.
```

### G09 · 5:06 · April FAIL vs December PASS
Skill: pod-effects `odometer` (two versions already rendered) + lemo-opuscar `news-package`
```
Split screen calendar. Left "APRIL 2026": red FAILED stamp. Right "1 DEC" Lok Sabha odometer 363 haan / 166 na
(amber), then "3 DEC" Rajya Sabha 177 / 65 (teal). Small note: "Two-thirds majority chahiye".
Source: "BBC, The Hindu, Dec 2026". Under it a fairness card: left "Opposition ka aarop" (red, ALLEGATION),
right "Government ka jawab" (teal).
```

### G10 · 6:55 · What the bill does — 5 points
Skill: pod-manim hemicycle + bar chart; video-shotcraft `deck-deal-flyin` for the 5 cards
```
Hemicycle grows from 543 to about 816 seats with a counter. Then a bar chart, each state's bar +50%:
UP 80→120, Maharashtra 48→72, West Bengal 42→63, Bihar 40→60, Tamil Nadu 39→59, Karnataka 28→42.
Then five cards deal in like playing cards: +50% sabko · hissa freeze 2051 tak · 2011 census · 33% mahilayein
2029 se · Rajya Sabha 245 hi. Source tag: "BBC / PRS, Dec 2026".
```

### G11 · 7:55 · Viral claim check (5 claims)
Skill: HyperFrames (phone UI) + pod-effects stamp
```
A phone frame in Kenny's hand; a WhatsApp-style bubble slides in with each claim (generic chat UI, no
WhatsApp logo). On Ginny's verdict a rubber stamp hits: GALAT (red), SACH (green), ABHI PATA NAHI (amber),
SACH — amount official nahi (green), AAROP — saboot nahi (red). Stamp lands on the voice onset (librosa).
```

### G12 · 8:47 · Gerrymandering picnic (claim 3)
Skill: pod-manim — storyboard already approved in `storyboard/` (9 frames)
```
Animate the approved storyboard: 9 kids (5 zoo, 4 park) walk into three groups; fair grouping ZOO 2 – PARK 1;
regroup animation (kids slide between circles) → ZOO 1 – PARK 2; PACKING highlight on group 1, CRACKING on
groups 2-3; then kids → voters, circles → constituencies, teacher → "Delimitation Commission ?".
Label "ILLUSTRATION" visible throughout.
```

### G13 · 12:08 · Who draws the map
Skill: lemo-opuscar `iso-infographic`
```
Isometric round table: chair = Supreme Court judge (serving/retired), Chief Election Commissioner or nominee,
State Election Commissioner; around it 5 MPs + 5 MLAs per state with "salah, vote nahi" tags.
A court gavel icon gets crossed out over the final map: "Ouster clause — court mein challenge nahi".
Two speech cards: supporters vs critics. No real faces — generic silhouettes.
```

### G14 · 12:48 · Aage kya — countdown to 2029
Skill: lemo-opuscar `countdown` / `transit-map`
```
Metro-map style route with stations: ✅ Lok Sabha → ✅ Rajya Sabha → ⏳ Aadhe states ki assemblies →
⏳ President → ⏳ Delimitation Commission → 🗳️ 2029 chunav. A train (amber) sits between Rajya Sabha and the
states station, blinking "YOU ARE HERE". Ends on a big "2029".
```

### G15 · 13:04 · Payoff card
Skill: pod-motion-library `quote card`
```
Paper card, big ink type: "Ek naksha. 25 saal. Aapka vote." Ginny and Kenny cameos either side,
Ginny calm nod, Kenny thumbs-up. 3 s.
```

## 4. How they get made (all free, local)
| Tool | Used for |
|---|---|
| **pod-manim** (Manim CE) | hemicycle, bar charts, scales, picnic animation, school morph |
| **lemo-opuscar** (99 styles) | newsreel timeline, India dataviz map, iso-infographics, countdown/transit map |
| **pod-effects + HyperFrames registry** | kinetic hook, odometers, stamps, chapter bumper, phone UI |
| **video-shotcraft** | camera moves and card-deal / text-as-mask recipes |
| **librosa** | snap pops and stamps to word onsets and music beats |
| **pod-captions / pod-sound / pod-render** | captions, SFX + music, final Remotion render |
| **pod-review-gate** | frame check: sources visible, labels present, no host face covered |

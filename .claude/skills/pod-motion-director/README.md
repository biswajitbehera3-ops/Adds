# pod-motion-director — skill folder

A Claude Code skill that makes any new session work as the Kenny & Ginny channel's motion-graphics director.

## Install

Put this whole folder at `<project>/.claude/skills/pod-motion-director/` (project skill) or
`~/.claude/skills/pod-motion-director/` (all projects). Start a new Claude Code session; the skill loads by itself
whenever a task involves motion graphics. Nothing to configure.

## What's inside

```
pod-motion-director/
├── SKILL.md                         2-minute onboarding: the bar, workflow, house style, 13 principles,
│                                    effect matrix, tool map, hard rules (Claude reads this first)
├── references/                      opened only when the job needs them
│   ├── 01-house-style.md            colours with meanings, type, building blocks, layout, light
│   ├── 02-animation-principles.md   the 13 principles: tutorial line, our rule, numbers, mistakes, timing table
│   ├── 03-picking-effects.md        line tags → effect → runner-up → tool → reference frames; scoring rubric
│   ├── 04-reference-library.md      what Think School / Dhruv / Nitish / Raj Shamani / marksoy teach, per frame
│   ├── 05-tools-hyperframes.md      CLI, project skeleton, contract gotchas, patterns we built, 3D, checking
│   ├── 06-tools-remotion.md         studio camera setups, overlays, captions, assembly order
│   ├── 07-tools-lemo-opuscar.md     when to use a Lemo style, pick-by-story table, fitting it in, licence
│   ├── 08-tools-manim-and-registry.md  Manim for exact charts; registry parts; sampling skills
│   ├── 09-editing-grammar.md        screen-time targets, hooks, proof cadence, camera grammar, host comedy
│   ├── 10-sound-design.md           action → sound table, levels, music bed, sync
│   ├── 11-new-styles.md             style DNA card, process, learning a style from a video, ideas bank
│   ├── 12-review-checklist.md       stills-before-render checklist and how to send to the owner
│   ├── 13-earnedits.md              EarnEdits links, how to study previews, which category for which beat
│   └── 14-do-dont.md                the owner's corrections
├── assets/
│   ├── reference-frames/            60 labelled stills from the studied videos + INDEX.md
│   ├── our-builds/                  frames of our approved builds (race hemicycle, Chapter 3 collage)
│   └── templates/
│       ├── gsap-recipes.js          copy-paste functions for every principle (stamp, arc-in, counter, …)
│       ├── house-style.css          design tokens and classes
│       ├── hyperframes-scene-skeleton.html  a working scene (passes `hyperframes check`)
│       ├── beat-sheet-template.md
│       └── style-dna-card.md
├── scripts/
│   ├── frame_index.sh               timed index sheets + exact-time map from any reference video
│   ├── cut_stats.py                 average shot length, cuts/minute, longest holds
│   └── show_why_sheet.py            the "reference vs ours, why / why not" sheet
└── evals/test-prompts.md            prompts to check a new session behaves correctly
```

## Notes

- League Gothic and Playfair Display are not installed in the cloud container; add their font files to a project's
  `assets/fonts/` (see the comment in `house-style.css`) or the big numbers fall back to a serif.
- The reference frames are study material from other creators' videos; they are not for publishing.
- Paths like `podcast/...` refer to the Adds repository this skill was built in.

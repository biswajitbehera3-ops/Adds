# Skill scan, 24 Dec 2026 (SkillSpector e48d771, static scan `--no-llm`)

Nothing here is installed yet. Each was cloned to scratch, scanned, and its flagged code read. No script from any of them was run.

## ExpoKit (github.com/ExpoKit/ExpoKit, commit da1c475, MIT)
A library of ready-made app parts for Expo, plus a small skill that tells an AI how to add them. 47 free parts and about 30 chart types; 58 of the website's 102 parts are paid (Pro) and not in the repo.

| Part | Score | Verdict | Why |
|---|---:|---|---|
| Skill (`skills/expokit`) | 12 | APPROVE | Only instructions. The 4 medium flags are `npx` commands. |
| Installer (`packages/cli`) | 96 | CAUTION | The 4 high flags are its own login file for paid items and a printed config example. Real reasons for care: it always fetches the newest version (`@latest`), and it reports the name of each part added to expokit.in unless `DO_NOT_TRACK=1`. |
| 47 free components, 6 groups | 0 to 34 | APPROVE | The 5 high flags are ordinary character lists for Arabic and Indian scripts and emoji. No network use, except `theme-transition` (on web it re-reads photos already on the page). |
| `lib/places` | 0 | not needed | Sends place searches to a web service. |
| Charts, templates | 0 to 15 | APPROVE | No high flags. |

**How to use it here:** copy the free source files we need from this pinned commit and re-skin them; do not run the installer. Its parts use React Native's older `Animated`; our app already has Reanimated, so take the design details and keep our motion code.

## Design skills considered for the build
| Skill | Score | Verdict | Use |
|---|---:|---|---|
| expo/skills `expo-animation` (759923e, MIT) | 12 | APPROVE | when and how to animate on phones |
| expo/skills `expo-design-system` (MIT) | 0 | APPROVE | one source for colours, spacing and type; audit for hard-coded values |
| anthropics/skills `frontend-design` (719bc4d, Apache-2.0) | 13 | APPROVE | avoiding template looks; the high flag is a writing tip ("errors don't apologize") |
| expo/skills `expo-ui`, `expo-native-ui` | 12, 19 | CAUTION | run `@latest` tools; not needed for this build |

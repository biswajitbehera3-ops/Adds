/**
 * The app's looks. One skin per salon: every colour, glow and font the screens use comes from
 * here, so giving another salon its own look means adding a skin, not touching a screen.
 *
 *  - ember  Mirror Unisex Salon (design-studies/mirror/BUILD-PLAN.md): orange-to-copper glow, one
 *           red card for what needs someone now, one gold card for money, white = tap this next.
 *  - brown  the first look: brown studio, gold accents.
 *
 * Rules the names carry: `action` is only the next thing to tap, `more` only opens more,
 * `chosen*` marks a selection, status is said in words with `dot*` beside it.
 */
type Stops = { colors: [string, string, ...string[]]; at: [number, number, ...number[]] };
/** A soft light: centre and radii as fractions of the box, colour, and how strong it is in the middle and halfway. */
export type Light = { x: number; y: number; rx: number; ry: number; color: string; mid: number; midAt: number };
export type CardTone = "hot" | "money" | "third";
export type Surface = Stops & { lights: Light[] };

export type FontSet = { light: string; regular: string; medium: string; strong: string };

export type Skin = {
  id: string;
  backdrop: Surface;
  cards: Record<CardTone, Surface>;
  font: FontSet;
  /** Behind everything while a screen loads, and the colour of the lock-screen style pages. */
  deep: string;
  cream: string;
  soft: string;
  faint: string;
  /** Text on a filled button or chip. */
  ink: string;
  /** The one thing to tap next. */
  action: string;
  /** Opens more. */
  more: string;
  moreInk: string;
  /** Money, progress and other figures drawn as shapes. */
  gold: string;
  gold2: string;
  goldA: (a: number) => string;
  /** The wash behind something worth noticing. */
  tint: (a: number) => string;
  /** White-ish hairlines and washes at any strength. */
  veil: (a: number) => string;
  /** Dark washes at any strength, for fields and panels. */
  shade: (a: number) => string;
  card: string;
  card2: string;
  line: string;
  hair: string;
  field: string;
  fieldLine: string;
  sheet: string;
  sheetDeep: string;
  scrim: string;
  dock: string;
  dockOn: string;
  round: string;
  chosen: string;
  chosenInk: string;
  chosenLine: string;
  ok: string;
  late: string;
  warn: string;
  leave: string;
  dotOk: string;
  dotLate: string;
  dotLeave: string;
  dotWarn: string;
  absent: string;
  danger: string;
  dangerWash: string;
  badge: string;
  badgeInk: string;
  bubble: string;
  bubbleInk: string;
  /** The lamps of the bulb mirror (sign-in, opening) and the light around an arch. */
  bulb: string;
  bulbGlow: string;
  /** One colour per stylist column in the whole-salon day. */
  stylists: string[];
};

const rgba = (rgb: string) => (a: number) => `rgba(${rgb},${a})`;

const outfit: FontSet = { light: "SalonOutfit_300", regular: "SalonOutfit_400", medium: "SalonOutfit_500", strong: "SalonOutfit_600" };

export const ember: Skin = {
  id: "ember",
  backdrop: {
    colors: ["#160A06", "#24100A", "#341A0E", "#5E2D16", "#8A4622", "#945030", "#955737", "#8D5E47", "#7F5E4F"],
    at: [0, 0.08, 0.2, 0.34, 0.48, 0.6, 0.73, 0.86, 1],
    lights: [
      { x: 0.84, y: 0.52, rx: 0.7, ry: 0.26, color: "#A84E16", mid: 0.5, midAt: 0.45 },
      { x: 0.8, y: 0.2, rx: 0.62, ry: 0.3, color: "#B65411", mid: 0.75, midAt: 0.38 },
    ],
  },
  cards: {
    hot: { colors: ["#C92206", "#A41904", "#5A0F05", "#260D09"], at: [0, 0.36, 0.66, 1], lights: [{ x: 0.18, y: 0, rx: 0.75, ry: 0.7, color: "#FF3C14", mid: 0.66, midAt: 0.42 }] },
    money: { colors: ["#5E2C09", "#783B07", "#9E5904", "#C07403"], at: [0, 0.34, 0.66, 1], lights: [{ x: 0.6, y: 1.05, rx: 0.9, ry: 0.6, color: "#DA8A00", mid: 0.56, midAt: 0.45 }] },
    third: { colors: ["#4A2113", "#7E3B22", "#A4583A"], at: [0, 0.6, 1], lights: [] },
  },
  font: outfit,
  deep: "#1D0D07",
  cream: "#FFFFFF",
  soft: "rgba(255,255,255,0.95)",
  faint: "rgba(255,255,255,0.86)",
  ink: "#2A120A",
  action: "#FFFFFF",
  more: "#E36C15",
  moreInk: "#FFFFFF",
  gold: "#FFFFFF",
  gold2: "#FFFFFF",
  goldA: rgba("255,255,255"),
  tint: (a) => `rgba(40,16,6,${Math.min(0.6, a * 2.2).toFixed(2)})`,
  veil: rgba("255,255,255"),
  shade: rgba("40,16,6"),
  card: "rgba(40,16,6,0.34)",
  card2: "rgba(40,16,6,0.18)",
  line: "rgba(255,255,255,0.22)",
  hair: "rgba(255,255,255,0.24)",
  field: "rgba(40,16,6,0.42)",
  fieldLine: "rgba(255,255,255,0.32)",
  sheet: "#3B2720",
  sheetDeep: "#2C1B15",
  scrim: "#080302",
  dock: "#3B2720",
  dockOn: "#5C4740",
  round: "rgba(40,16,6,0.42)",
  chosen: "rgba(255,255,255,0.10)",
  chosenInk: "#FFFFFF",
  chosenLine: "rgba(255,255,255,0.88)",
  ok: "#FFFFFF",
  late: "#FFF1EA",
  warn: "#FFF0E8",
  leave: "#FFF3DC",
  dotOk: "#FFFFFF",
  dotLate: "#FF9A4D",
  dotLeave: "#F2BE4B",
  dotWarn: "#FF6A3D",
  absent: "rgba(255,106,61,0.34)",
  danger: "#FF7A50",
  dangerWash: "rgba(255,90,48,0.22)",
  badge: "#EE7A22",
  badgeInk: "#2A120A",
  bubble: "rgba(24,9,4,0.46)",
  bubbleInk: "#FFFFFF",
  bulb: "#FFF1CF",
  bulbGlow: "#FFA92E",
  stylists: ["#FFFFFF", "#EE7A22", "#E9AE34", "#FFC7A1", "#FF7A50", "#D9B59B"],
};

const urbanist: FontSet = { light: "Urbanist_500Medium", regular: "Urbanist_500Medium", medium: "Urbanist_700Bold", strong: "Urbanist_800ExtraBold" };

export const brown: Skin = {
  id: "brown",
  backdrop: { colors: ["#8E5B4E", "#4A3029", "#1A1210"], at: [0, 0.42, 1], lights: [] },
  cards: {
    hot: { colors: ["#A65B42", "#7A3E2E", "#3A2019"], at: [0, 0.45, 1], lights: [{ x: 0.18, y: 0, rx: 0.75, ry: 0.7, color: "#B96A4A", mid: 0.32, midAt: 0.45 }] },
    money: { colors: ["#4A2F1E", "#6E4A2C", "#9A6A3E"], at: [0, 0.5, 1], lights: [{ x: 0.6, y: 1.05, rx: 0.9, ry: 0.6, color: "#B98350", mid: 0.4, midAt: 0.45 }] },
    third: { colors: ["#3A2620", "#5A3B30", "#7A5243"], at: [0, 0.6, 1], lights: [] },
  },
  font: urbanist,
  deep: "#1A1210",
  cream: "#FFF8F1",
  soft: "rgba(255,248,241,0.84)",
  faint: "rgba(255,248,241,0.66)",
  ink: "#2A1A12",
  action: "#E4A67B",
  more: "#E4A67B",
  moreInk: "#2A1A12",
  gold: "#E4A67B",
  gold2: "#F5C9A0",
  goldA: rgba("228,166,123"),
  tint: rgba("228,166,123"),
  veil: rgba("255,244,236"),
  shade: rgba("26,18,16"),
  card: "rgba(26,18,16,0.30)",
  card2: "rgba(255,244,236,0.16)",
  line: "rgba(255,244,236,0.20)",
  hair: "rgba(255,244,236,0.16)",
  field: "rgba(26,18,16,0.50)",
  fieldLine: "rgba(255,244,236,0.24)",
  sheet: "#3A2620",
  sheetDeep: "#2A1B16",
  scrim: "#080504",
  dock: "#261611",
  dockOn: "#4A3029",
  round: "rgba(26,18,16,0.42)",
  chosen: "rgba(228,166,123,0.18)",
  chosenInk: "#FFF8F1",
  chosenLine: "#E4A67B",
  ok: "#A9E2B9",
  late: "#FFD9CC",
  warn: "#FFD6C6",
  leave: "#DCE6FA",
  dotOk: "#9CCB8F",
  dotLate: "#F0A86A",
  dotLeave: "#9FB8E6",
  dotWarn: "#F08C6A",
  absent: "rgba(240,140,106,0.3)",
  danger: "#F08C6A",
  dangerWash: "rgba(240,140,106,0.14)",
  badge: "#F08C6A",
  badgeInk: "#2A1210",
  bubble: "rgba(37,77,52,0.55)",
  bubbleInk: "#DFF3E4",
  bulb: "#FFEBD2",
  bulbGlow: "#E4A67B",
  stylists: ["#E4A67B", "#E9B7C4", "#B9D3A0", "#B5C6EC", "#E9D59A", "#D7B3E8"],
};

export const SKINS: Record<string, Skin> = { ember, brown };

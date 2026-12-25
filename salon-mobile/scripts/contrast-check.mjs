// WCAG 2.2 readability check for every look in src/theme/skins.ts: small words need 4.5:1, large
// words (24 and up) and shapes 3:1. Colours are read from the skins themselves and each surface is
// sampled the way src/components/Surface.tsx paints it, so a new salon's skin is checked by itself.
import fs from "node:fs";
import ts from "typescript";

const src = fs.readFileSync(new URL("../src/theme/skins.ts", import.meta.url), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { SKINS } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

/** "#RRGGBB" or "rgba(r,g,b,a)" → [r, g, b, a]. */
function parse(c) {
  if (c.startsWith("#")) return [...c.slice(1).match(/../g).map((x) => parseInt(x, 16)), 1];
  const n = c.match(/[\d.]+/g).map(Number);
  return [n[0], n[1], n[2], n[3] ?? 1];
}
const over = (top, under) => under.slice(0, 3).map((u, i) => top[i] * top[3] + u * (1 - top[3]));
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const between = (stops, t) => {
  let i = 1;
  while (i < stops.length - 1 && stops[i][0] < t) i++;
  const [a, b] = [stops[i - 1], stops[i]];
  const u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1)));
  return a[1].map((v, k) => v + (b[1][k] - v) * u);
};
function paint(s, x, y) {
  let c = between(s.colors.map((h, i) => [s.at[i], parse(h).slice(0, 3)]), y);
  for (const l of s.lights) {
    const d = Math.hypot((x - l.x) / l.rx, (y - l.y) / l.ry);
    if (d >= 1) continue;
    const a = between([[0, [1]], [l.midAt, [l.mid]], [(1 + l.midAt) / 2, [l.mid * 0.42]], [1, [0]]], d)[0];
    c = over([...parse(l.color).slice(0, 3), a], c);
  }
  return c;
}
/** Every point of a surface in a box given as fractions: [x from, x to, y from, y to]. */
const area = (s, [x0, x1, y0, y1]) => Array.from({ length: 441 }, (_, i) => paint(s, x0 + ((x1 - x0) * (i % 21)) / 20, y0 + ((y1 - y0) * Math.floor(i / 21)) / 20));

let fail = 0;
let n = 0;
function check(skin, name, fg, unders, need) {
  const worst = Math.min(...unders.map((u) => ratio(over(parse(fg), u), u)));
  n++;
  if (worst < need) fail++;
  if (worst < need || process.argv.includes("--all")) console.log(`${worst < need ? "FAIL" : "PASS"}  ${worst.toFixed(2)}:1  (needs ${need})  ${skin}: ${name}`);
}

for (const g of Object.values(SKINS)) {
  // Everywhere a screen puts words: inside the side margins and below the phone's own status bar.
  const page = area(g.backdrop, [0.03, 0.97, 0.05, 1]);
  const on = (wash, unders) => unders.map((u) => over(parse(wash), u));
  const solid = (c) => [parse(c).slice(0, 3)];
  const words = { cream: g.cream, soft: g.soft, warn: g.warn, late: g.late, leave: g.leave };
  for (const [k, c] of Object.entries(words)) {
    check(g.id, `${k} words on the glow`, c, page, 4.5);
    check(g.id, `${k} words on a panel`, c, on(g.card, page), 4.5);
    check(g.id, `${k} words on a sheet`, c, solid(g.sheet), 4.5);
  }
  check(g.id, "faint words on a sheet", g.faint, solid(g.sheet), 4.5);
  check(g.id, "words in a field", g.cream, on(g.field, page), 4.5);
  check(g.id, "chosen words", g.chosenInk, on(g.chosen, on(g.card, page)), 4.5);
  check(g.id, "words on the menu bar", g.soft, solid(g.dock), 4.5);
  check(g.id, "words on the menu bar, chosen", g.cream, solid(g.dockOn), 4.5);
  // On a card the label and note sit in the middle band, the big figure (52) below them.
  for (const tone of ["hot", "money", "third"]) {
    check(g.id, `small words on the ${tone} card`, g.soft, area(g.cards[tone], [0.05, 0.8, 0.37, 0.58]), 4.5);
    check(g.id, `the figure on the ${tone} card`, g.cream, area(g.cards[tone], [0.05, 0.6, 0.64, 0.89]), 3);
  }
  check(g.id, "words on the main button", g.ink, solid(g.action), 4.5);
  check(g.id, "words on the danger button", g.ink, solid(g.danger), 4.5);
  check(g.id, "number on a badge", g.badgeInk, solid(g.badge), 4.5);
  check(g.id, "arrow on the round 'more' button", g.moreInk, solid(g.more), 3);
}
console.log(`${fail ? "FAIL" : "PASS"}  ${n} colour pairs in ${Object.keys(SKINS).length} looks, ${fail} too hard to read`);
process.exitCode = fail ? 1 : 0;

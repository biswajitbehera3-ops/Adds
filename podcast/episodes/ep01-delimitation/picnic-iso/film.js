// Same Kids, New Lines — EP01 picnic / gerrymandering insert in "Isometric People Scene".
// One school playground. Nine kids (5 ZOO in orange, 4 PARK in blue) stand on painted spots; chalk lines group them.
// Fair rows → ZOO 2–1. Lines rubbed out; new lines round the SAME standing kids → PARK 2–1. Packing / cracking, then a scale jump.
// Every group result is computed from who stands inside its line. Everything is a function of t.
import { C, W, H, LEGS, iso, tri, mix, hex, css, TAU, clamp, lerp, seg, ss, eo, eio, hash,
  onPlane, quad, fillPoly, rect, tracePath, phraseLayout, phraseWorld, floorType, phraseBox, drawPerson } from './kit.js';

export const DUR = 47;
// ---------- palette: channel blue/yellow inside the style's colour logic ----------
const PAL = {
  ground: '#EAE2D3', joint: '#DDD3C1', pad: '#E4D9C5', ink: '#2A2E29',
  accent: '#C7961A', accentLt: '#EBD596',            // deep mustard (readable on the pale ground): ONLY the rule
  subject: '#193E8E', subjectLt: '#6F86BE',            // royal blue: the school building, benches
  chalk: "#FFFFFF",                                    // marking colour: the chalk lines
  zoo: '#D9822B', park: '#4F86C6', teacher: '#D3C29E',
  zooLt: '#F1C597', parkLt: '#B9D0EC',
};
C.accent = PAL.accent; C.accentLt = PAL.accentLt; C.ink = PAL.ink;   // floor type accent = mustard

// ---------- the vote ----------
const D = 1.8;                                           // spot spacing (m)
const GRID = ['ZZP', 'ZZP', 'ZPP'];                       // [r][c]
const FAIR = [[[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]]];      // [c, r] — three rows
const NEWG = [[[0, 0], [0, 1], [0, 2]], [[1, 0], [2, 0], [2, 1]], [[1, 1], [1, 2], [2, 2]]];      // packed column + two L-shapes
const vote = (grid, cells) => cells.filter(([c, r]) => grid[r][c] === 'Z').length * 2 > cells.length ? 'Z' : 'P';
const tally = (grid, gs) => { const v = gs.map(g => vote(grid, g)); return { zoo: v.filter(x => x === 'Z').length, park: v.filter(x => x === 'P').length, v }; };
const FT = tally(GRID, FAIR), NT = tally(GRID, NEWG);
if (FT.zoo !== 2 || NT.park !== 2) throw new Error('vote logic broken');
// cell (c, r) → world: rows run along x (down-right), columns along y (down-left)
const spot = (c, r, ox = 0, oy = 0) => ({ x: ox + (r - 1) * D, y: oy + (c - 1) * D });

// ---------- timing ----------
export const T = {
  title: .4, walk0: .8, order: 6.2, ft2: 6.6, fair: [10.0, 11.7, 13.4], fairD: 1.5, vt1: [16.6, 17.1, 17.6], tally1: 18.6,
  erase0: 22.6, erase1: 24.6, ft6: 25.0, newL: [26.0, 27.8, 29.6], newD: [1.6, 1.6, 1.6], vt2: [32.0, 32.6, 33.4], vt2slow: 1.4,
  tally2: 35.0, pack: 38.4, crack: 39.9, jump0: 41.6, jump1: 43.6, ftEnd: 43.0,
};
export const SHOT_LIST = [[0, 6], [6, 10], [10, 22.4], [22.4, 25.8], [25.8, 38.2], [38.2, 41.6], [41.6, DUR]];

// ---------- cast ----------
const KIDS = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  const i = r * 3 + c, team = GRID[r][c], s = spot(c, r);
  KIDS.push({ i, c, r, team, ...s, x0: s.x + 7.5, t0: T.walk0 + i * .32, p: { h: 1.22 + hash(i * 3.3) * .08, top: team === 'Z' ? PAL.zoo : PAL.park, legs: LEGS[i % 4], hairLong: hash(i * 7.1) > .55 ? 1 : 0 } });
}
KIDS.forEach(k => { k.g1 = FAIR.findIndex(g => g.some(([c, r]) => c === k.c && r === k.r)); k.g2 = NEWG.findIndex(g => g.some(([c, r]) => c === k.c && r === k.r)); k.win1 = FT.v[k.g1] === k.team; k.win2 = NT.v[k.g2] === k.team; });
const TEACHER = { p: { h: 1.72, top: PAL.teacher, legs: '#4B4F5A', skirt: '#59534A', hairLong: 1 } };
// four more yards for the scale jump, each with its own 3×3 and its own lines
const YARDS = [[-14, -14], [-14, 0], [0, -14], [-14, 14]].map(([ox, oy], b) => {
  const g = [0, 1, 2].map(r => [0, 1, 2].map(c => hash(b * 31 + r * 7 + c * 3 + 5) < .55 ? 'Z' : 'P').join(''));
  const groups = b % 2 ? NEWG : FAIR; return { ox, oy, grid: g, groups, t: tally(g, groups) };
});

// ---------- geometry helpers ----------
function outline(cells, ox = 0, oy = 0) {
  const set = new Set(cells.map(([c, r]) => c + ',' + r)), E = [];
  for (const [c, r] of cells) {
    const s = spot(c, r, ox, oy), x0 = s.x - D / 2, x1 = s.x + D / 2, y0 = s.y - D / 2, y1 = s.y + D / 2;
    if (!set.has((c - 1) + ',' + r)) E.push([[x0, y0], [x1, y0]]);
    if (!set.has(c + ',' + (r + 1))) E.push([[x1, y0], [x1, y1]]);
    if (!set.has((c + 1) + ',' + r)) E.push([[x1, y1], [x0, y1]]);
    if (!set.has(c + ',' + (r - 1))) E.push([[x0, y1], [x0, y0]]);
  }
  const L = [E[0][0], E[0][1]]; E.splice(0, 1);
  while (E.length) { const l = L[L.length - 1]; const i = E.findIndex(e => Math.abs(e[0][0] - l[0]) < 1e-6 && Math.abs(e[0][1] - l[1]) < 1e-6); if (i < 0) break; L.push(E[i][1]); E.splice(i, 1); }
  return L;
}
const FAIRO = FAIR.map(g => outline(g)), NEWO = NEWG.map(g => outline(g));
const YARDO = YARDS.map(Y => Y.groups.map(g => outline(g, Y.ox, Y.oy)));
function chalk(g, pts, u, col = PAL.chalk, w = .16) { // a chalk line drawn up to fraction u
  if (u <= 0) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w * iso.cam.k;
  tracePath(g, pts.map(([x, y]) => iso.P(x, y, .002)), u); g.restore();
}
function tint(g, cells, col, a, ox = 0, oy = 0) {
  if (a <= 0) return; const m = .07;
  for (const [c, r] of cells) { const s = spot(c, r, ox, oy); fillPoly(g, quad(rect(s.x - D / 2 + m, s.x + D / 2 - m, s.y - D / 2 + m, s.y + D / 2 - m), .001), col, a); }
}

// ---------- floor type ----------
const PH = {
  title: { x: 5.2, y: 4.6, t0: T.title, t1: 5.6, step: .12, scale: .9, lines: [[['ONE PICNIC', 'n']], [['9 KIDS', 'na']]] },
  count: { x: 5.2, y: 4.6, t0: T.ft2, t1: 9.7, step: .12, scale: .85, lines: [[['5', 'na'], [' ZOO', 'n']], [['4', 'na'], [' PARK', 'n']]] },
  t1: { x: 5.4, y: 4.4, t0: T.tally1, t1: 22.4, step: .12, scale: .95, lines: [[['ZOO ', 'n'], ['2', 'na']], [['PARK ', 'n'], ['1', 'n']]] },
  same: { x: 5.2, y: 5.0, t0: T.ft6, t1: 31.4, step: .12, scale: .78, lines: [[['SAME KIDS.', 'n']], [['NEW LINES.', 'n']]] },
  t2: { x: 5.4, y: 4.4, t0: T.tally2, t1: 38.0, step: .12, scale: .95, lines: [[['ZOO ', 'n'], ['1', 'n']], [['PARK ', 'n'], ['2', 'na']]] },
  pack: { x: 5.0, y: 5.6, t0: T.pack, t1: 41.4, step: .1, scale: .75, lines: [[['PACKING', 'na']], [['all the zoo fans squeezed into one group', 'en']]] },
  crack: { x: 8.6, y: 5.6, t0: T.crack, t1: 41.4, step: .1, scale: .75, lines: [[['CRACKING', 'na']], [['the other zoo fans split up, so they lose', 'en']]] },
  end: { x: 10.2, y: 14.5, t0: T.ftEnd, t1: 99, step: .1, scale: 1.3, lines: [[['KIDS = VOTERS', 'n']], [['GROUPS = CONSTITUENCIES', 'n']]] },
};
const LAY = Object.fromEntries(Object.entries(PH).map(([k, P]) => [k, phraseLayout(P)]));

// ---------- camera: translate + zoom only (iso angle fixed) ----------
const CAM = {
  open: { x: -1.5, y: -1.5, z: 1.2, k: 60 }, yard: { x: 1.6, y: 1.4, z: 0, k: 92 }, push: { x: 1.4, y: 1.2, z: 0, k: 100 },
  pack: { x: 3.4, y: 2.6, z: 0, k: 80 }, wide: { x: -1.5, y: -1.5, z: 0, k: 30 },
};
const KEY = (a, b, u) => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) });
function camAt(t) {
  if (t < 6) return KEY(CAM.open, CAM.yard, eio(seg(t, 0, 5.4)));
  if (t < T.newL[0]) return KEY(CAM.yard, CAM.push, ss(seg(t, 6, 22)) * .6);
  if (t < T.pack - .6) return KEY(KEY(CAM.yard, CAM.push, .6), CAM.push, ss(seg(t, T.newL[0], T.tally2)));
  if (t < T.jump0) return KEY(CAM.push, CAM.pack, eio(seg(t, T.pack - .6, T.pack + .4)));
  return KEY(CAM.pack, CAM.wide, eio(seg(t, T.jump0, T.jump1)));
}

// ---------- the place: a school playground ----------
// Ground = packed-earth playground; a painted play court holds the 3×3 spots; markings (court lines, a hopscotch, a
// running lane) are flat paint. Props stand only on the FAR sides (−x, −y) so nothing tall hides the kids or the floor type.
const PG = { earth: '#E3D2B2', earthJoint: '#D6C3A1', court: '#D9C7A4', paint: '#FFFFFF', lane: '#C9876A', laneLine: '#F3E7D6',
  wall: '#E8DCC6', grass: '#9DB98A', sand: '#EAD7A8' };
function ground(g) {
  g.fillStyle = PG.earth; g.fillRect(0, 0, W, H);
  g.save(); g.strokeStyle = PG.earthJoint; g.lineWidth = 1; g.globalAlpha = .45; g.beginPath();      // faint rake marks in the earth
  for (let x = -40; x <= 40; x += 4) { g.moveTo(...iso.P(x, -40, 0)); g.lineTo(...iso.P(x, 40, 0)); }
  for (let y = -40; y <= 40; y += 4) { g.moveTo(...iso.P(-40, y, 0)); g.lineTo(...iso.P(40, y, 0)); }
  g.stroke(); g.restore();
  // grass strip along the far wall and round the school
  fillPoly(g, quad(rect(-12, 11.5, -12.5, -10.2), .0003), PG.grass);
  // running lane: a long red-earth track along the far (up-right) side, two lanes
  fillPoly(g, quad(rect(-6.2, 11, -9.9, -7.6), .0004), PG.lane);
  for (const y of [-9.85, -8.75, -7.65]) fillPoly(g, quad(rect(-6.2, 11, y, y + .07), .0005), PG.laneLine);
  // hopscotch painted on the left side (camera side but flat)
  const hop = [[0, 0], [1, 0], [2, -.5], [2, .5], [3, 0], [4, -.5], [4, .5], [5, 0]];
  for (const [i, j] of hop) { const x0 = -5.6 + i * .75, y0 = 6.2 + j * .75; g.save(); g.strokeStyle = PG.paint; g.globalAlpha = .9; g.lineWidth = .06 * iso.cam.k; g.beginPath(); quad(rect(x0, x0 + .75, y0, y0 + .75), .0006).forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.restore(); }
  // sandpit at the far-left corner
  fillPoly(g, quad(rect(-5.2, -2.2, -6.6, -3.8), .0004), PG.sand);
}
function yardPad(g, ox, oy, a = 1) { // the painted play court the class stands on
  fillPoly(g, quad(rect(ox - 3.6, ox + 3.6, oy - 3.6, oy + 3.6), .0005), PG.court, a);
  g.save(); g.globalAlpha = .85 * a; g.strokeStyle = PG.paint; g.lineWidth = .07 * iso.cam.k; g.beginPath();
  quad(rect(ox - 3.45, ox + 3.45, oy - 3.45, oy + 3.45), .0006).forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.restore();
}
function spots(g, ox = 0, oy = 0, a = 1) { // nine painted spots (where the kids stand)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const s = spot(c, r, ox, oy); g.save(); g.globalAlpha = .55 * a; g.fillStyle = '#C8B48F'; g.beginPath(); const [cx, cy] = iso.P(s.x, s.y, .001); g.ellipse(cx, cy, .36 * iso.cam.k * .87, .36 * iso.cam.k * .5, 0, 0, TAU); g.fill(); g.restore(); }
}
function tree(x, y, s = 1) { iso.box(x, y, 0, .35 * s, .35 * s, 1.6 * s, tri('#7A5B3E', .2, .2)); iso.box(x - 1 * s, y - 1 * s, 1.6 * s, 2.35 * s, 2.35 * s, 1.3 * s, tri('#5F8A5A', .25, .2), { bias: -.65 * s }); }
function school() { // the school block behind the yard (far side), blue, with a door and windows on the faces seen by the camera
  const t3 = tri(PAL.subject, .3, .2);
  iso.box(-8.6, -7.2, 0, 2.2, 14.4, 3.0, t3, { bias: -1.5, decal: (I, b) => {
    for (let k = 0; k < 7; k++) if (k !== 3) onPlane(I.g, b.x + b.w, b.y + 1.0 + k * 2.0, 2.4, 'yz', g2 => { g2.fillStyle = '#DCE4F2'; g2.fillRect(-1.1, 0, 1.0, .9); });
    onPlane(I.g, b.x + b.w, b.y + 7.0, 2.3, 'yz', g2 => { g2.fillStyle = '#F3E7C4'; g2.fillRect(-1.3, 0, 1.4, 2.3); });   // the door, in a warm light tone
  } });
  iso.box(-8.8, -7.4, 3.0, 2.6, 14.8, .25, tri('#E9E1D0', .2, .2), { bias: -1.5 });
  // low boundary wall along the far (up-right) side, beyond the running lane
  iso.box(-6.4, -10.6, 0, 17.6, .35, .9, tri(PG.wall, .2, .2), { bias: -.45 });
  for (const [x, y] of [[-6.0, -6.4], [-6.0, 6.0]]) {      // two benches in the subject hue
    iso.box(x, y, .35, .5, 1.6, .1, tri(PAL.subjectLt, .2, .2), { bias: -.4 });
    iso.box(x + .05, y + .1, 0, .4, .12, .35, tri(PAL.subject, .2, .2)); iso.box(x + .05, y + 1.38, 0, .4, .12, .35, tri(PAL.subject, .2, .2));
  }
  // swings on the far side: two posts, a top bar, two seats
  { const x = 3.0, y = -6.6; const P = tri('#8A6A4A', .2, .2);
    iso.box(x, y, 0, .15, .15, 2.2, P); iso.box(x + 2.6, y, 0, .15, .15, 2.2, P); iso.box(x, y, 2.2, 2.75, .15, .12, P);
    for (const dx of [.7, 1.8]) { iso.box(x + dx, y + .02, .55, .02, .02, 1.65, tri('#6B6B6B', .2, .2)); iso.box(x + dx - .2, y - .15, .45, .45, .4, .08, tri(PAL.subjectLt, .2, .2)); } }
  // a small slide near the swings
  { const x = 7.4, y = -7.0; iso.box(x, y, 0, .6, .6, 1.4, tri(PAL.subject, .2, .2)); iso.box(x + .6, y + .05, .2, 1.6, .5, .1, tri('#E2BC3F', .2, .2)); }
  // trees along the far wall and by the sandpit
  tree(-6.6, -8.6); tree(10.0, -9.0, .9); tree(-6.6, 9.0, .9);
}

// ---------- people ----------
const SPEED = 1.5, STRIDE = .5;
function kidState(k, t) {
  const walk = (k.x0 - k.x) / SPEED, u = seg(t, k.t0, k.t0 + walk);
  let x = lerp(k.x0, k.x, u), walking = u > 0 && u < 1, phase = (k.x0 - x) / STRIDE * Math.PI, hop = 0;
  for (const [vt, win, show] of [[T.vt1[k.g1] + .3, k.win1, t < T.erase0], [T.vt2[k.g2] + (k.g2 === 2 ? T.vt2slow * .6 : .3), k.win2, true]]) {
    const a = seg(t, vt, vt + .5); if (show && win && a > 0 && a < 1) hop = Math.max(hop, Math.sin(Math.PI * a) * .18);
  }
  return { x, y: k.y, walking, phase, hop, vis: t >= k.t0 };
}
function teacherAt(t) { // she walks along the yard edge, stopping beside the group being drawn
  const xs = [-1.8, 0, 1.8], Y = 3.6; // walks off to the far corner after the last line
  const stops = [[T.fair[0] - 1.2, -3.2], [T.fair[0], xs[0]], [T.fair[1], xs[1]], [T.fair[2], xs[2]], [T.erase0, xs[2]], [T.erase1, xs[0]], [T.newL[0], -1.8], [T.newL[1], 0], [T.newL[2], 1.8], [T.tally2 - .2, 1.8], [T.tally2 + 1.6, -3.0]];
  let x = stops[0][1], walking = false;
  for (let i = 1; i < stops.length; i++) { const [t0, x0] = stops[i - 1], [t1, x1] = stops[i]; if (t >= t0) { const d = Math.abs(x1 - x0) / SPEED, u = seg(t, t1 - d - .05, t1 - .05); x = lerp(x0, x1, u); if (u > 0 && u < 1) walking = true; } }
  return { x, y: Y, walking, phase: x / STRIDE * Math.PI, vis: t >= T.fair[0] - 3.2, a: ss(seg(t, T.fair[0] - 3.2, T.fair[0] - 2.4)) };
}

// ---------- render ----------
let REC = null;
export function render(g, t, Q) {
  iso.g = g; iso.cam = camAt(t);
  ground(g);
  const jump = seg(t, T.jump0, T.jump1);
  // extra yards (the scale jump): appear as the camera pulls out
  if (jump > 0) YARDS.forEach((Y, b) => { const a = ss(seg(t, T.jump0 + .3 + b * .15, T.jump0 + .9 + b * .15)); yardPad(g, Y.ox, Y.oy, a); Y.groups.forEach((cells, i) => tint(g, cells, Y.t.v[i] === 'Z' ? PAL.zooLt : PAL.parkLt, .8 * a, Y.ox, Y.oy)); YARDO[b].forEach(pts => chalk(g, pts, a, PAL.chalk, .16)); });
  yardPad(g, 0, 0); spots(g);
  // order lighting: a disc in the team colour pops under each kid in order (5 ZOO first, then 4 PARK)
  const ord = [...KIDS.filter(k => k.team === 'Z'), ...KIDS.filter(k => k.team === 'P')];
  ord.forEach((k, j) => { const a = ss(seg(t, T.order + j * .16, T.order + j * .16 + .25)) * (1 - ss(seg(t, T.fair[0], T.fair[0] + .6))); if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = k.team === 'Z' ? PAL.zooLt : PAL.parkLt; const [cx, cy] = iso.P(k.x, k.y, .001); g.beginPath(); g.ellipse(cx, cy, .55 * iso.cam.k * .87, .55 * iso.cam.k * .5, 0, 0, TAU); g.fill(); g.restore(); } });
  // fair rows: tint the winner, then chalk; rubbed out by the teacher (wipe from far to near along x)
  const er = seg(t, T.erase0, T.erase1);
  FAIR.forEach((cells, i) => {
    const gone = ss(seg(er, i * .3, i * .3 + .45)), a = ss(seg(t, T.vt1[i], T.vt1[i] + .4)) * (1 - gone);
    tint(g, cells, FT.v[i] === 'Z' ? PAL.zooLt : PAL.parkLt, .9 * a);
    const u = ss(seg(t, T.fair[i], T.fair[i] + T.fairD)); g.save(); g.globalAlpha = 1 - gone; chalk(g, FAIRO[i], u); g.restore();
  });
  // new lines round the same kids; the third group's colour turns slowly
  NEWG.forEach((cells, i) => {
    const dur = i === 2 ? T.vt2slow : .4, a = ss(seg(t, T.vt2[i], T.vt2[i] + dur));
    const packPulse = i === 0 && t > T.pack ? 1 : 0;
    tint(g, cells, NT.v[i] === 'Z' ? PAL.zooLt : PAL.parkLt, .9 * a);
    chalk(g, NEWO[i], ss(seg(t, T.newL[i], T.newL[i] + T.newD[i])));
    if (packPulse) chalk(g, NEWO[0], ss(seg(t, T.pack, T.pack + 1.0)), PAL.accent, .16);     // "stand here": the packed group in the accent
    if (i > 0 && t > T.crack) chalk(g, NEWO[i], ss(seg(t, T.crack + (i - 1) * .35, T.crack + (i - 1) * .35 + .9)), PAL.accent, .12);   // the two cracked groups traced in the accent
  });
  // floor type
  for (const [k, P] of Object.entries(PH)) floorType(g, t, P, LAY[k]);
  if (REC) for (const [k, P] of Object.entries(PH)) { const L = LAY[k]; if (t >= L[0].tc && t < P.t1) REC.push({ id: k, text: L.map(c => c.ch).join(''), ...phraseBox(P, L) }); }
  // the world: school + people, painter-sorted
  school();
  for (const k of KIDS) { const s = kidState(k, t); if (!s.vis) continue; iso.bill(s.x, s.y, s.hop, gg => drawPerson(gg, k.p, { walking: s.walking, phase: s.phase })); globalThis.__POS?.push({ i: k.i, k: 'w', x: s.x, y: s.y, a: 1 }); }
  const te = teacherAt(t); if (te.vis) { const a0 = iso.alpha; iso.bill(te.x, te.y, 0, gg => { gg.globalAlpha = te.a; drawPerson(gg, TEACHER.p, { walking: te.walking, phase: te.phase }); }); }
  if (jump > 0) YARDS.forEach((Y, b) => { const a = ss(seg(t, T.jump0 + .3 + b * .15, T.jump0 + .9 + b * .15)); if (a <= 0) return;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const s = spot(c, r, Y.ox, Y.oy), z = Y.grid[r][c]; iso.bill(s.x, s.y, 0, gg => { gg.globalAlpha = a; drawPerson(gg, { h: 1.25, top: z === 'Z' ? PAL.zoo : PAL.park, legs: LEGS[(r + c) % 4] }, {}); }); } });
  iso.flush();
  // corner tag
  g.save(); g.font = '600 22px Newsreader'; g.fillStyle = 'rgba(42,46,41,.62)'; g.fillText('ILLUSTRATION', 64, H - 54); g.restore();
}
export function texts(t) { REC = []; const cv = new OffscreenCanvas(W, H); render(cv.getContext('2d'), t, new URLSearchParams()); const o = REC; REC = null; return o; }

// ---------- sound events ----------
export function events() {
  const ev = [], E = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  for (const [k, L] of Object.entries(LAY)) for (const c of L) E(c.tc, 'char', { accent: c.col === PAL.accent ? 1 : 0, key: k });
  KIDS.forEach(k => { const walk = (k.x0 - k.x) / SPEED; for (let s = 0; s < walk; s += .33) E(k.t0 + s, 'step', { pan: 0 }); });
  KIDS.forEach((k, j) => E(T.order + j * .16, 'pop', { team: k.team }));
  T.fair.forEach(t0 => E(t0, 'chalk', { d: T.fairD })); T.newL.forEach((t0, i) => E(t0, 'chalk', { d: T.newD[i] }));
  T.vt1.forEach((t0, i) => E(t0, 'verdict', { win: FT.v[i] })); T.vt2.forEach((t0, i) => E(t0 + (i === 2 ? .6 : 0), 'verdict', { win: NT.v[i], slow: i === 2 ? 1 : 0 }));
  E(T.tally1, 'tally'); E(T.tally2, 'tally'); E(T.erase0, 'rub', { d: T.erase1 - T.erase0 }); E(T.pack, 'mark'); E(T.crack, 'mark');
  E(T.jump0, 'whoosh'); E(T.jump1 + .2, 'end');
  return ev.sort((a, b) => a.t - b.t);
}

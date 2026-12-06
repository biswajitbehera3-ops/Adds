// Same Kids, New Lines (46 s) — EP01 insert, Blob Simulation style.
// Nine Pips vote on a picnic: butter = ZOO (5), cobalt = PARK (4). Fair groups (three rows) → ZOO 2–1.
// The lines are wiped and redrawn around the SAME standing Pips (packing + cracking) → PARK 2–1.
// Every group result is computed from who stands inside its line (majority), never typed in by hand.
import * as THREE from 'three';
import { makeStage, makeBoard, makeFloor, decal, W, H } from './stage.js';
import { Crowd, makeMats } from './blob.js';
import { PALETTE } from './palette.js';

export const DUR = 46;
const ZOO = new THREE.Color(PALETTE.team.butter), PARK = new THREE.Color(PALETTE.team.cobalt);
const ZOOHEX = PALETTE.team.butter, PARKHEX = PALETTE.team.cobalt, INK = PALETTE.ink, MINT = PALETTE.mint;

export const CUE = {
  pop0: .3, cu0: 4.0, rise0: 6.2, rise1: 8.0, walk0: 8.2, walk1: 10.6,
  fair: [11.0, 12.8, 14.6], fairD: 1.6, verdict1: 17.2, tally1: 18.6,
  wipe0: 20.6, wipe1: 22.2, newL: [22.8, 24.8, 26.9], newD: [1.6, 1.8, 1.9],
  v2: [29.4, 30.2, 31.4], v2slow: 2.0, tally2: 33.8, pack: 37.2, crack: 38.9,
  scale0: 41.0, extraPop: 41.4, extraLines: 42.6, extraTint: 43.8, endText: 43.6, still: 44.6,
};

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ss = u => u * u * (3 - 2 * u);
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const eo = u => 1 - Math.pow(1 - u, 3);
const backOut = (u, k = 1.9) => 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const L = (a, b, u) => a + (b - a) * u;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const angLerp = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * u; };

// ———————— the vote ————————
const D = 2.0, BX = 3, BZ = 0;                 // main block: 3×3 seats, spacing D, centred at (BX, BZ)
const seat = (c, r, ox = BX, oz = BZ) => [ox + (c - 1) * D, oz + (r - 1) * D];
// voter grid [row][col]: Z = wants the zoo, P = wants the park  (5 Z, 4 P)
const GRID = ['ZZP', 'ZZP', 'ZPP'];
const FAIR = [[[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]]];          // three rows
const NEWG = [[[0, 0], [0, 1], [0, 2]], [[1, 0], [2, 0], [2, 1]], [[1, 1], [1, 2], [2, 2]]];          // packed column + two cracked L-shapes
const vote = (grid, cells) => { const z = cells.filter(([c, r]) => grid[r][c] === 'Z').length; return z * 2 > cells.length ? 'Z' : 'P'; };
const tally = (grid, groups) => { const v = groups.map(g => vote(grid, g)); return { zoo: v.filter(x => x === 'Z').length, park: v.filter(x => x === 'P').length, v }; };
const FAIRT = tally(GRID, FAIR), NEWT = tally(GRID, NEWG);
// four more blocks for the scale reveal (seeded), each cut into three rows
const EXTRA = [[-5.5, -7.6], [11.5, -7.6], [-5.5, 7.6], [11.5, 7.6]].map(([ox, oz], b) => {
  const g = [0, 1, 2].map(r => [0, 1, 2].map(c => hash(b * 31 + r * 7 + c * 3 + 5) < .55 ? 'Z' : 'P').join(''));
  return { ox, oz, grid: g, groups: (b % 2 ? NEWG : FAIR), t: tally(g, b % 2 ? NEWG : FAIR) };
});

export async function build() {
  window.SIMINFO = { fair: FAIRT, redrawn: NEWT, extra: EXTRA.map(e => e.t) };
  if (FAIRT.zoo !== 2 || NEWT.park !== 2) throw new Error('vote logic does not give the script result');

  // ———————— stage ————————
  const S = makeStage({ fov: 34, fog: [40, 110], bg: PALETTE.hazeOpen, ssaa: +(new URLSearchParams(location.search).get('ss') || 1.5) });
  S.sun.shadow.mapSize.set(2048, 2048);
  const { scene, camera, post, g } = S;
  makeBoard(scene, { w: 32, d: 26, x: 2.5, z: 0, thick: .5, radius: .5, minor: 1, major: 5 });
  makeFloor(scene, PALETTE.floor, -.5);
  const mats = makeMats('C');
  const crowd = new Crowd(scene, mats, 80);
  S.setSun([-.5, .9, .45], V(2.5, 0, 0), 17);

  // ———————— the Pips ————————
  const pips = [];
  { let zi = 0, pi = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const team = GRID[r][c], k = team === 'Z' ? zi++ : pi++;
      const bar = team === 'Z' ? [-8.2 + k * 1.15, -1.1] : [-8.2 + k * 1.15, 1.5];
      const [sx, sz] = seat(c, r);
      pips.push({ id: r * 3 + c, c, r, team, color: team === 'Z' ? ZOO : PARK, bar, sx, sz,
        popT: CUE.pop0 + (team === 'Z' ? k : 5 + k) * .16, walkT: CUE.walk0 + (r * 3 + c) * .13, size: .9 * (.96 + hash(r * 3 + c + 9) * .08), tilt: (hash(r * 3 + c + 5) - .5) * .08 });
    }
  }
  const extras = [];
  EXTRA.forEach((b, bi) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const [x, z] = seat(c, r, b.ox, b.oz); const team = b.grid[r][c];
    extras.push({ bi, c, r, team, color: team === 'Z' ? ZOO : PARK, x, z, popT: CUE.extraPop + (bi * 9 + r * 3 + c) * .03, size: .9 * (.96 + hash(100 + bi * 9 + r * 3 + c) * .08) }); } });
  // which group each Pip is in, before and after the redraw
  const groupOf = (groups, c, r) => groups.findIndex(g0 => g0.some(([a, b]) => a === c && b === r));
  for (const p of pips) { p.g1 = groupOf(FAIR, p.c, p.r); p.g2 = groupOf(NEWG, p.c, p.r); p.win1 = FAIRT.v[p.g1] === p.team; p.win2 = NEWT.v[p.g2] === p.team; }

  // ———————— printed matter on the board (canvas decals, redrawn when they change) ————————
  const mkDyn = (w, h, x, z, px = 150) => {
    const m = decal(scene, { w, h, x, z, px, draw: () => {} });
    const tex = m.material.map, c = tex.image, gg = c.getContext('2d'); gg.setTransform(1, 0, 0, 1, 0, 0);
    return { m, tex, c, g: gg, px, w, h, x0: x - w / 2, z0: z - h / 2, key: '' };
  };
  const BLK = mkDyn(11.4, 7.2, BX, BZ, 140);              // main block: lines and group tints
  const TAL = mkDyn(15, 7.4, -6.6, .2, 110);            // left: the count bars and the tally
  const NOTE = mkDyn(5.4, 4.6, 11.0, .2, 120);            // under the block: PACKING / CRACKING
  const EXT = EXTRA.map(b => mkDyn(7.2, 7.2, b.ox, b.oz, 110));
  const MARG = decal(scene, { w: 6, h: .8, x: 14.6, z: 11.9, rot: 0, px: 120, draw: (gg, w, h) => { gg.fillStyle = INK; gg.globalAlpha = .55; gg.font = '600 .34px InterL'; gg.textAlign = 'right'; gg.fillText('ILLUSTRATION', w - .1, .5); } });

  // outline of a group of cells: walk the boundary edges into one loop (cells are D×D squares around the seats)
  function outline(cells, ox = BX, oz = BZ) {
    const set = new Set(cells.map(([c, r]) => c + ',' + r)), edges = [];
    for (const [c, r] of cells) {
      const x0 = ox + (c - 1.5) * D, z0 = oz + (r - 1.5) * D, x1 = x0 + D, z1 = z0 + D;
      if (!set.has(c + ',' + (r - 1))) edges.push([[x0, z0], [x1, z0]]);
      if (!set.has((c + 1) + ',' + r)) edges.push([[x1, z0], [x1, z1]]);
      if (!set.has(c + ',' + (r + 1))) edges.push([[x1, z1], [x0, z1]]);
      if (!set.has((c - 1) + ',' + r)) edges.push([[x0, z1], [x0, z0]]);
    }
    const loop = [edges[0][0], edges[0][1]]; edges.splice(0, 1);
    while (edges.length) { const last = loop[loop.length - 1]; const i = edges.findIndex(e => Math.abs(e[0][0] - last[0]) < 1e-6 && Math.abs(e[0][1] - last[1]) < 1e-6); if (i < 0) break; loop.push(edges[i][1]); edges.splice(i, 1); }
    loop.pop();
    // drop collinear points
    return loop.filter((p, i) => { const a = loop[(i - 1 + loop.length) % loop.length], b = loop[(i + 1) % loop.length]; return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-6; });
  }
  const FAIRO = FAIR.map(cs => outline(cs)), NEWO = NEWG.map(cs => outline(cs));
  const EXTO = EXTRA.map(b => b.groups.map(cs => outline(cs, b.ox, b.oz)));
  const plen = pts => pts.reduce((s, p, i) => s + Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1]), 0);
  // draw a loop in decal space: fill tint (alpha fa), then an inset stroke drawn up to fraction u
  function drawGroup(dd, pts, u, colLine, fillHex, fa, width = .16, pulse = 0) {
    const gg = dd.g, P = pts.map(([x, z]) => [(x - dd.x0) * dd.px, (z - dd.z0) * dd.px]);
    const path = () => { gg.beginPath(); P.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); gg.closePath(); };
    gg.save(); path(); gg.clip();
    if (fa > 0) { gg.globalAlpha = fa; gg.fillStyle = fillHex; path(); gg.fill(); gg.globalAlpha = 1; }
    if (u > 0) {
      const len = plen(pts) * dd.px; gg.setLineDash([len * u, len * 2]); gg.lineDashOffset = 0;
      gg.lineJoin = 'round'; gg.lineCap = 'round'; gg.strokeStyle = colLine; gg.lineWidth = (width * 2 + pulse) * dd.px; path(); gg.stroke(); gg.setLineDash([]);
    }
    gg.restore();
  }
  const cellText = (dd, str, x, z, font, col, a = 1, align = 'center') => { const gg = dd.g; gg.globalAlpha = a; gg.fillStyle = col; gg.font = font.replace(/([\d.]+)px/, (m, n) => (n * dd.px).toFixed(1) + 'px'); gg.textAlign = align; gg.textBaseline = 'middle'; gg.fillText(str, (x - dd.x0) * dd.px, (z - dd.z0) * dd.px); gg.globalAlpha = 1; };

  function paintBlock(t) {
    // state key: only redraw when something visible changed
    const dd = BLK, gg = dd.g, px = dd.px;
    gg.clearRect(0, 0, dd.c.width, dd.c.height);
    const wipeU = seg(t, CUE.wipe0, CUE.wipe1);
    // phase 1: fair rows
    if (t < CUE.wipe1) {
      FAIRO.forEach((pts, i) => {
        const u = ss(seg(t, CUE.fair[i], CUE.fair[i] + CUE.fairD)), vt = CUE.verdict1 + i * .5, fa = .34 * ss(seg(t, vt, vt + .4));
        drawGroup(dd, pts, u, INK, FAIRT.v[i] === 'Z' ? ZOOHEX : PARKHEX, fa);
        const [, zc] = seat(0, i); if (u > .9) cellText(dd, 'GROUP ' + (i + 1), BX - 3 * D / 2 - .2, zc, '800 .3px InterL', INK, .75 * ss(seg(u, .9, 1)), 'right');
        const ra = ss(seg(t, vt + .2, vt + .6)); if (ra > 0) cellText(dd, FAIRT.v[i] === 'Z' ? 'ZOO' : 'PARK', BX + 3 * D / 2 + .25, zc, '600 .46px Fredoka', FAIRT.v[i] === 'Z' ? '#B8861A' : PARKHEX, ra, 'left');
      });
      if (wipeU > 0) { // the wipe: a mint band sweeps left to right and leaves clean board behind it
        const xw = (dd.x0 + wipeU * (dd.w + 1.4) - .7 - dd.x0) * px;
        gg.save(); gg.globalCompositeOperation = 'destination-out'; gg.fillStyle = '#000'; gg.fillRect(0, 0, Math.max(0, xw - .35 * px), dd.c.height); gg.restore();
        if (wipeU < 1) { gg.globalAlpha = .85; gg.fillStyle = MINT; gg.fillRect(xw - .35 * px, 0, .3 * px, dd.c.height); gg.globalAlpha = 1; }
      }
    }
    // phase 2: new lines around the same Pips
    if (t >= CUE.newL[0]) {
      NEWO.forEach((pts, i) => {
        const u = ss(seg(t, CUE.newL[i], CUE.newL[i] + CUE.newD[i]));
        const vt = CUE.v2[i], dur = i === 2 ? CUE.v2slow : .4, fa0 = (i === 0 ? .42 : .34) * ss(seg(t, vt, vt + dur));
        const packPulse = i === 0 ? .5 + .5 * Math.sin(Math.PI * 2 * seg(t, CUE.pack, CUE.pack + 1.2)) * (t > CUE.pack && t < CUE.pack + 1.2 ? 1 : 0) : 0;
        const crackPulse = i > 0 ? (t > CUE.crack && t < CUE.crack + 1.2 ? Math.sin(Math.PI * seg(t, CUE.crack, CUE.crack + 1.2)) : 0) : 0;
        drawGroup(dd, pts, u, MINT, NEWT.v[i] === 'Z' ? ZOOHEX : PARKHEX, fa0 + .12 * (packPulse + crackPulse), .17, .06 * (packPulse + crackPulse));
        const lab = [[BX - 3 * D / 2 - .2, BZ - .25], [BX + 3 * D / 2 + .25, BZ - D - .25], [BX + 3 * D / 2 + .25, BZ + D - .25]][i];
        if (u > .9) cellText(dd, 'GROUP ' + (i + 1), lab[0], lab[1], '800 .3px InterL', INK, .75 * ss(seg(u, .9, 1)), i === 0 ? 'right' : 'left');
        const ra = ss(seg(t, vt + dur * .6, vt + dur * .6 + .4)); if (ra > 0) cellText(dd, NEWT.v[i] === 'Z' ? 'ZOO' : 'PARK', lab[0], lab[1] + .5, '600 .46px Fredoka', NEWT.v[i] === 'Z' ? '#B8861A' : PARKHEX, ra, i === 0 ? 'right' : 'left');
      });
    }
    dd.tex.needsUpdate = true;
  }

  function paintTally(t) {
    const dd = TAL, gg = dd.g; gg.clearRect(0, 0, dd.c.width, dd.c.height);
    const a0 = ss(seg(t, CUE.pop0, CUE.pop0 + .5));
    // the two printed bars (5 and 4 slots) the Pips pop into; they fade once the Pips have walked off
    const barA = a0 * (1 - ss(seg(t, CUE.walk1, CUE.walk1 + .6)));
    const bar = (z, n, hex, label, k) => {
      const x0 = -8.75, w = n * 1.15, y0 = z - .5;
      gg.globalAlpha = barA; gg.fillStyle = new THREE.Color(hex).lerp(new THREE.Color(PALETTE.barPaper), .78).getStyle(); gg.fillRect((x0 - dd.x0) * dd.px, (y0 - dd.z0) * dd.px, w * dd.px, 1.0 * dd.px);
      gg.strokeStyle = INK; gg.lineWidth = .02 * dd.px; gg.globalAlpha = barA * .45; gg.strokeRect((x0 - dd.x0) * dd.px, (y0 - dd.z0) * dd.px, w * dd.px, 1.0 * dd.px); gg.globalAlpha = 1;
      const ca = barA * ss(seg(t, CUE.pop0 + 1.6 + k * .25, CUE.pop0 + 2.0 + k * .25));
      cellText(dd, String(n), x0 + w + .3, z + .02, '600 .62px Fredoka', INK, ca, 'left');
      cellText(dd, label, x0 + w + .95, z + .02, '800 .3px InterL', INK, ca, 'left');
    };
    bar(-1.1, 5, ZOOHEX, 'WANT THE ZOO', 0); bar(1.5, 4, PARKHEX, 'WANT THE PARK', 1);
    // the tally: printed big where the bars were
    const T = (z0, ta, tb, zoo, park, winner) => {
      const a = ss(seg(t, ta, ta + .45)) * (1 - ss(seg(t, tb, tb + .35)));
      if (a <= 0) return;
      cellText(dd, 'ZOO', -8.6, z0 - .55, '800 .36px InterL', INK, a * .75, 'left'); cellText(dd, 'PARK', -5.2, z0 - .55, '800 .36px InterL', INK, a * .75, 'left');
      cellText(dd, String(zoo), -8.6, z0 + .35, '600 1.25px Fredoka', winner === 'Z' ? new THREE.Color(ZOOHEX).multiplyScalar(.78).getStyle() : INK, a, 'left');
      cellText(dd, '–', -6.6, z0 + .35, '600 1.0px Fredoka', INK, a * .6, 'left');
      cellText(dd, String(park), -5.2, z0 + .35, '600 1.25px Fredoka', winner === 'P' ? PARKHEX : INK, a, 'left');
      const ua = ss(seg(t, ta + .5, ta + .9)); gg.globalAlpha = a * ua; gg.fillStyle = MINT;
      const ux = winner === 'Z' ? -8.6 : -5.2; gg.fillRect((ux - dd.x0) * dd.px, (z0 + 1.05 - dd.z0) * dd.px, 1.0 * dd.px * ua, .09 * dd.px); gg.globalAlpha = 1;
      cellText(dd, winner === 'Z' ? 'ZOO WINS' : 'PARK WINS', -8.6, z0 + 1.55, '800 .34px InterL', INK, a * ss(seg(t, ta + .7, ta + 1.1)), 'left');
    };
    T(-.4, CUE.tally1, CUE.wipe0, FAIRT.zoo, FAIRT.park, FAIRT.zoo > FAIRT.park ? 'Z' : 'P');
    T(-.4, CUE.tally2, 99, NEWT.zoo, NEWT.park, NEWT.zoo > NEWT.park ? 'Z' : 'P');
    dd.tex.needsUpdate = true;
  }

  function paintNote(t) {
    const dd = NOTE; dd.g.clearRect(0, 0, dd.c.width, dd.c.height);
    const a = ss(seg(t, CUE.pack, CUE.pack + .4)), b = ss(seg(t, CUE.crack, CUE.crack + .4));
    const X = 8.7;
    cellText(dd, 'PACKING', X, -1.55, '800 .44px InterL', INK, a, 'left');
    cellText(dd, 'zoo fans squeezed', X, -1.0, '400 .3px InterL', INK, a * .8, 'left');
    cellText(dd, 'into group 1', X, -.6, '400 .3px InterL', INK, a * .8, 'left');
    cellText(dd, 'CRACKING', X, .55, '800 .44px InterL', INK, b, 'left');
    cellText(dd, 'the other 2 split up', X, 1.1, '400 .3px InterL', INK, b * .8, 'left');
    cellText(dd, 'so they lose 2 and 3', X, 1.5, '400 .3px InterL', INK, b * .8, 'left');
    dd.tex.needsUpdate = true;
  }

  function paintExtras(t) {
    EXT.forEach((dd, bi) => { dd.g.clearRect(0, 0, dd.c.width, dd.c.height);
      const b = EXTRA[bi];
      EXTO[bi].forEach((pts, i) => { const t0 = CUE.extraLines + bi * .15 + i * .2, u = ss(seg(t, t0, t0 + .8)), fa = .34 * ss(seg(t, CUE.extraTint + bi * .12, CUE.extraTint + bi * .12 + .4));
        drawGroup(dd, pts, u, bi % 2 ? MINT : INK, b.t.v[i] === 'Z' ? ZOOHEX : PARKHEX, fa); });
      dd.tex.needsUpdate = true; });
  }

  // ———————— camera: set-ups joined by spherical interpolation ————————
  const sph = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const F = (look, dir, dist, fov = 34, shift = 0, aper = 10) => ({ look, dir: dir.clone().normalize(), dist, fov, shift, aper });
  const blend = (a, b, u) => { const q = new THREE.Quaternion().setFromUnitVectors(a.dir, b.dir), dir = a.dir.clone().applyQuaternion(new THREE.Quaternion().slerp(q, u));
    return { look: a.look.clone().lerp(b.look, u), dir, dist: Math.exp(L(Math.log(a.dist), Math.log(b.dist), u)), fov: L(a.fov, b.fov, u), shift: L(a.shift, b.shift, u), aper: L(a.aper, b.aper, u) }; };
  const hero = pips.find(p => p.team === 'Z' && p.bar[0] < -8);                 // the first zoo fan in the bar
  const OPEN = t => F(V(-5.6, 0, .3), sph(.35 - .12 * seg(t, 0, 4), .9), L(13.5, 12.5, seg(t, 0, 4)), 34, 60, 8);
  const CU = t => F(V(hero.bar[0] + .1, .38, hero.bar[1]), sph(.25 + .1 * seg(t, CUE.cu0, CUE.rise0), .26), L(3.4, 3.0, ss(seg(t, CUE.cu0, CUE.rise0))), 30, 40, 55);
  const OVER = t => F(V(-1.4, 0, .6), sph(.03 + .05 * Math.sin(t * .11), 1.5), 18.2, 34, 90, 6);
  const OBLQ = t => F(V(3.2, 0, .7), sph(.18 - .1 * seg(t, CUE.newL[0], CUE.v2[0]), 1.02), L(14.5, 13.2, ss(seg(t, CUE.newL[0], CUE.v2[0]))), 34, 40, 10);
  const LOW = t => F(V(4.0, .3, 1.2), sph(.55 + .08 * seg(t, CUE.v2[0], CUE.tally2), .5), L(7.6, 6.8, ss(seg(t, CUE.v2[0], CUE.tally2))), 32, 0, 30);
  const NOTES = t => F(V(5.4, 0, .3), sph(.03, 1.5), 16.5, 34, 60, 6);
  const WIDE = t => F(V(3.0, 0, .3), sph(.08, 1.25), L(24, 37, eio(seg(t, CUE.scale0, CUE.still))), 34, 120, 6);
  const KEYS = [
    [0, OPEN], [CUE.cu0, CU, 'cut'], [CUE.rise0, OVER, 1.8], [CUE.newL[0] - .4, OBLQ, 1.0], [CUE.v2[0], LOW, 'cut'], [CUE.tally2 - .2, OVER, 'cut'], [CUE.pack - .6, NOTES, 1.0], [CUE.scale0, WIDE, 1.2],
  ];
  function cam(t) {
    let k = 0; while (k + 1 < KEYS.length && KEYS[k + 1][0] <= t) k++;
    const [t0, f, tr] = KEYS[k];
    if (k === 0 || tr === 'cut' || tr === undefined) return f(t);
    const u = eio(seg(t, t0, t0 + tr)); return u >= 1 ? f(t) : blend(KEYS[k - 1][1](t), f(t), u);
  }
  function applyCam(c) { camera.position.copy(c.look).addScaledVector(c.dir, c.dist); camera.fov = c.fov; camera.setViewOffset(W, H, 0, -c.shift, W, H); camera.updateProjectionMatrix(); camera.lookAt(c.look); camera.updateMatrixWorld(); }
  const project = (x, y, z) => { const v = V(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };

  // ———————— Pip acting ————————
  const STRIDE = .32;
  function pipState(p, t) {
    if (t < p.popT) return null;
    const pu = seg(t, p.popT, p.popT + .34);
    let s = p.size * clamp(backOut(pu, 2.2), 0, 1.15), hop = 0, sq = 1, lean = 0, yaw = .2 * (hash(p.id) - .5), expr = 'neutral', x = p.bar[0], z = p.bar[1];
    // walk from the bar to the seat (straight line, hop by distance travelled)
    const wd = 1.6, wu = seg(t, p.walkT, p.walkT + wd), e = eio(wu);
    if (t >= p.walkT) {
      x = L(p.bar[0], p.sx, e); z = L(p.bar[1], p.sz, e);
      const dist = Math.hypot(p.sx - p.bar[0], p.sz - p.bar[1]) * e, ph = dist / STRIDE, mv = Math.sin(Math.PI * wu);
      hop = mv * Math.pow(Math.abs(Math.sin(Math.PI * ph)), 1.5) * .16 * p.size; sq = 1 + mv * .08 * Math.cos(2 * Math.PI * ph); lean = mv * .16;
      yaw = angLerp(Math.atan2(p.sx - p.bar[0], p.sz - p.bar[1]), .15 * (hash(p.id + 3) - .5), ss(seg(wu, .8, 1)));
      if (wu < .05) { const a = seg(t, p.walkT - .25, p.walkT); sq *= 1 - .06 * Math.sin(Math.PI * a); }   // crouch before setting off
    }
    // breathing when idle
    sq *= 1 + .022 * Math.sin(2 * Math.PI * (Math.min(t, CUE.still) * .85 + hash(p.id + 21))) * (t < CUE.still ? 1 : 0);
    // expressions through the film
    expr = t < CUE.pop0 + 2.3 ? 'surprised' : 'happy';
    if (t > CUE.walk0) expr = 'keen';
    if (t > CUE.walk1) expr = 'neutral';
    const v1 = CUE.verdict1 + p.g1 * .5;
    if (t > v1 + .3) expr = p.win1 ? 'happy' : 'sad';
    if (t > CUE.wipe0) expr = 'surprised';
    if (t > CUE.newL[0] + .6) expr = 'neutral';
    const v2 = CUE.v2[p.g2] + (p.g2 === 2 ? CUE.v2slow * .55 : .3);
    if (t > v2) expr = p.win2 ? 'happy' : 'sad';
    // cheer hop for the winners at each verdict; the losers sink a little
    for (const [vt, win] of [[v1 + .3, p.win1], [v2, p.win2]]) {
      const u = seg(t, vt, vt + .55); if (u > 0 && u < 1) { if (win) { hop += Math.sin(Math.PI * u) * .22 * p.size; sq *= 1 + .07 * Math.sin(Math.PI * u); } else sq *= 1 - .05 * Math.sin(Math.PI * Math.min(u * 2, 1)); }
    }
    if (t > v2 + .55 && !p.win2) sq *= .95;
    // during the wipe they look at the lines vanishing (towards the sweep)
    if (t > CUE.wipe0 && t < CUE.newL[0] + .6) yaw = angLerp(yaw, -1.2 + .5 * hash(p.id), ss(seg(t, CUE.wipe0, CUE.wipe0 + .5)) * (1 - ss(seg(t, CUE.newL[0], CUE.newL[0] + .6))));
    // blink at every expression change (computed from the timeline above)
    const changes = [CUE.pop0 + 2.3, CUE.walk0, CUE.walk1, v1 + .3, CUE.wipe0, CUE.newL[0] + .6, v2];
    let fk = 1; for (const c of changes) { const d = Math.abs(t - c); if (d < .075) fk = Math.min(fk, d / .075); }
    return { x, z, yaw, s, hop, squash: sq, lean, expr, faceK: fk, color: p.color, tilt: p.tilt };
  }

  // ———————— sound events ————————
  const EV = [];
  const evAt = (t, type, x, z, extra = {}) => { applyCam(cam(t)); const [sx, , vz] = project(x, .3, z), d = camera.position.distanceTo(V(x, .3, z)), on = sx > -100 && sx < W + 100 && vz < 1; EV.push({ t: +t.toFixed(3), type, pan: +clamp(sx / W * 2 - 1, -1, 1).toFixed(3), g: +(on ? clamp(6 / d, .15, 1) : .15).toFixed(3), ...extra }); };
  pips.forEach(p => evAt(p.popT, 'pop', p.bar[0], p.bar[1], { team: p.team }));
  pips.forEach(p => { const dist = Math.hypot(p.sx - p.bar[0], p.sz - p.bar[1]); let prev = 0; for (let k = 1; k <= 48; k++) { const wu = k / 48, e = eio(wu), ph = Math.floor(dist * e / STRIDE); if (ph > prev) { prev = ph; evAt(p.walkT + wu * 1.6, 'step', L(p.bar[0], p.sx, e), L(p.bar[1], p.sz, e)); } } });
  CUE.fair.forEach(t0 => EV.push({ t: t0, type: 'pen', d: CUE.fairD, g: .6 }));
  [0, 1, 2].forEach(i => EV.push({ t: +(CUE.verdict1 + i * .5).toFixed(3), type: 'verdict', win: FAIRT.v[i], g: .8 }));
  EV.push({ t: CUE.tally1, type: 'tally', g: 1 });
  EV.push({ t: CUE.wipe0, type: 'wipe', d: CUE.wipe1 - CUE.wipe0, g: .7 });
  CUE.newL.forEach((t0, i) => EV.push({ t: t0, type: 'pen', d: CUE.newD[i], g: .6 }));
  CUE.v2.forEach((t0, i) => EV.push({ t: +(t0 + (i === 2 ? CUE.v2slow * .55 : .3)).toFixed(3), type: 'verdict', win: NEWT.v[i], slow: i === 2 ? 1 : 0, g: .8 }));
  EV.push({ t: CUE.tally2, type: 'tally', g: 1 });
  EV.push({ t: CUE.pack, type: 'note', g: .6 }, { t: CUE.crack, type: 'note', g: .6 });
  extras.forEach(p => EV.push({ t: +p.popT.toFixed(3), type: 'pop', g: .25, pan: 0, team: p.team }));
  EV.push({ t: CUE.extraLines, type: 'pen', d: 1.4, g: .35 }, { t: CUE.still, type: 'end', g: 1 });
  for (const [k, v] of Object.entries(CUE)) if (typeof v === 'number') EV.push({ t: v, type: 'cue', name: k });
  EV.sort((a, b) => a.t - b.t); window.EV = EV;

  // ———————— type in the clean top band ————————
  let REC = null;
  const text = (str, x, y, font, a, align = 'left', col = INK) => { if (a <= .001) return; g.globalAlpha = a; g.fillStyle = col; g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(str, x, y); if (REC) { const w = g.measureText(str).width; REC.push({ id: str.slice(0, 24), text: str, x0: align === 'center' ? x - w / 2 : x, y0: y - 40, x1: (align === 'center' ? x - w / 2 : x) + w, y1: y + 8, a }); } g.globalAlpha = 1; };
  const win = (t, a, b, d = .4) => ss(seg(t, a, a + d)) * (1 - ss(seg(t, b, b + .3)));
  const HEADS = [
    [.6, CUE.cu0 - .2, '9 kids. 1 picnic.', '5 want the zoo · 4 want the park'],
    [CUE.fair[0] - .2, CUE.verdict1 - .1, 'Fair groups', 'three rows of three · each group gets one vote'],
    [CUE.wipe0 + .3, CUE.newL[0] + 3.4, 'Now the teacher redraws the groups', 'nobody moves · nobody changes their mind'],
    [CUE.tally2 + .2, CUE.pack - .1, 'Same 9 kids. Same choices.', 'only the lines changed — and the result flipped'],
    [CUE.endText, 99, 'Kids = voters. Groups = constituencies.', 'whoever draws the lines can change the winner'],
  ];
  function overlay(t) {
    g.clearRect(0, 0, W, H);
    for (const [a, b, h1, h2] of HEADS) { const k = win(t, a, b, .45), dy = (1 - eo(seg(t, a, a + .45))) * 12;
      if (k <= 0) continue;
      g.font = '600 54px Fredoka'; g.globalAlpha = .82 * k; g.fillStyle = PALETTE.hazeOpen; g.beginPath(); g.roundRect(84, 52, Math.max(g.measureText(h1).width, 900) + 60, 140, 18); g.fill(); g.globalAlpha = 1;
      text(h1, 116, 116 + dy, '600 54px Fredoka', k); text(h2, 118, 164 + dy, '400 30px InterL', .78 * k); }
  }

  // ———————— frame ————————
  function render(t) {
    const c = cam(t); applyCam(c);
    post.dof.maxCoc = 8; post.dof.aper = c.aper; post.dof.focus = c.dist;
    scene.fog.near = L(10, 40, clamp((c.dist - 4) / 20, 0, 1)); scene.fog.far = L(32, 120, clamp((c.dist - 4) / 20, 0, 1));
    paintBlock(t); paintTally(t); paintNote(t); paintExtras(t);
    crowd.reset();
    const pts = [];
    for (const p of pips) { const st = pipState(p, t); if (st) { pts.push(st); } }
    for (const p of extras) { if (t < p.popT) continue; const u = seg(t, p.popT, p.popT + .34), sq = 1 + .022 * Math.sin(2 * Math.PI * (Math.min(t, CUE.still) * .85 + hash(p.bi * 9 + p.c))) * (t < CUE.still ? 1 : 0);
      pts.push({ x: p.x, z: p.z, yaw: .3 * (hash(p.bi + p.r) - .5), s: p.size * clamp(backOut(u, 2.2), 0, 1.15), squash: sq, expr: 'neutral', color: p.color }); }
    // bodies never interpenetrate (drawing only)
    for (let it = 0; it < 3; it++) for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], dx = b.x - a.x, dz = b.z - a.z, need = .54 * (a.s + b.s); const d = Math.hypot(dx, dz); if (d >= need || d < 1e-6) continue; const push = (need - d) / 2; a.x -= dx / d * push; a.z -= dz / d * push; b.x += dx / d * push; b.z += dz / d * push; }
    for (const p of pts) crowd.add(p);
    crowd.done();
    post.composer.render();
    overlay(t);
  }
  window.TEXTS = t => { REC = []; render(t); const out = REC; REC = null; return out; };
  return { render, dur: DUR };
}

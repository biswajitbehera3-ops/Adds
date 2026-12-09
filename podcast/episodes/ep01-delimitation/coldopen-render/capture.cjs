// Frames for the cold-open render (25 fps, program time):
//   boards/b1_NNNN.jpg, boards/b2_NNNN.jpg  - the hand-drawn boards, re-timed to Ginny's voice by a time map
//   cards/NNNNN.png                          - transparent hand-drawn cards over the studio (blank frames are linked)
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
const FPS = 25, END = 42.04, OUT = process.argv[2];
// program time -> board time (piecewise linear), measured from the speech pauses of clips c02/c03
const BOARDS = {
  1: {from: 12.95, to: 16.92, map: [[12.95, 0], [13.45, 1.0], [14.3, 2.4], [15.5, 3.0], [15.9, 3.4], [16.35, 4.3], [16.92, 5.0]]},
  2: {from: 20.0, to: 28.72, map: [[20.0, -0.3], [20.3, 0], [22.6, 1.9], [23.1, 2.5], [24.0, 3.0], [24.1, 3.4], [24.8, 4.6], [25.3, 5.0], [26.2, 5.6], [27.8, 6.0], [28.1, 6.4], [28.72, 6.9]]},
};
const warp = (m, t) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t <= m[i][0]) { const [a, x] = m[i - 1], [b, y] = m[i]; return x + (y - x) * (t - a) / (b - a); } return m[m.length - 1][1]; };
const CARDS = [[2.45, 5.0], [7.3, 10.6], [29.75, 32.55], [35.75, END]];
(async () => {
  for (const d of ['boards', 'cards']) fs.mkdirSync(path.join(OUT, d), {recursive: true});
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../../reference/motion-options/handdrawn/motion.html'));
  await p.waitForFunction(() => window.READY);
  // board 2: the Kenny sticker and his bubble belong to an earlier line - hide them
  await p.evaluate(() => document.querySelectorAll('#b2 .st, #b2 .tape, #b2 .bub').forEach((e) => e.remove()));
  for (const [k, B] of Object.entries(BOARDS)) {
    await p.evaluate((k) => window.show(+k), k);
    const f0 = Math.round(B.from * FPS), f1 = Math.round(B.to * FPS);
    for (let f = f0; f < f1; f++) { await p.evaluate((t) => window.setT(Math.max(0, t)), warp(B.map, f / FPS));
      await p.screenshot({path: `${OUT}/boards/b${k}_${String(f).padStart(5, '0')}.jpg`, quality: 92}); }
  }
  await p.goto('file://' + path.resolve(__dirname, 'overlays.html')); await p.waitForFunction(() => window.READY);
  const blank = `${OUT}/cards/blank.png`; await p.evaluate(() => window.setT(-1)); await p.screenshot({path: blank, omitBackground: true});
  for (let f = 0; f < Math.round(END * FPS); f++) { const t = f / FPS, dst = `${OUT}/cards/${String(f).padStart(5, '0')}.png`;
    if (CARDS.some(([a, z]) => t >= a && t <= z)) { await p.evaluate((t) => window.setT(t), t); await p.screenshot({path: dst, omitBackground: true}); }
    else { try { fs.unlinkSync(dst); } catch (e) {} fs.symlinkSync(path.resolve(blank), dst); } }
  await b.close(); console.log('done');
})();

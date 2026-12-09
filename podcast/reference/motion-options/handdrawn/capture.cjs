// node capture.cjs <outdir> : frames for the video (30 fps) + key stills per board
const {chromium} = require('playwright'); const out = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1920, height: 1080}});
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + __dirname + '/motion.html'); await p.waitForFunction(() => window.READY);
  let n = 0;
  for (const i of [1, 2, 3, 4]) { const D = await p.evaluate((i) => window.show(i), i);
    for (let f = 0; f < Math.round(D * 30); f++) { await p.evaluate((t) => window.setT(t), f / 30);
      await p.screenshot({path: `${out}/f/${String(n++).padStart(5, '0')}.jpg`, quality: 90}); } }
  await b.close(); console.log('frames', n); })();

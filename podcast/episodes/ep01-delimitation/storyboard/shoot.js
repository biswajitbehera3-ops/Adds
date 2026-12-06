const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1920,height:1080}, deviceScaleFactor:1});
  await p.goto('file://' + process.cwd() + '/storyboard.html'); await p.waitForTimeout(500);
  const n = await p.$$eval('.f', e => e.length);
  for (let i = 0; i < n; i++) await (await p.$('#f'+i)).screenshot({ path: `frame_${String(i+1).padStart(2,'0')}.png` });
  await b.close();
})();

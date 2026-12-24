import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
const b=await chromium.launch();const p=await b.newPage({viewport:{width:560,height:900},deviceScaleFactor:2});await p.goto("file://"+process.argv[2]+"#guide=1&s=home");await p.waitForTimeout(400);await p.locator("#guide").screenshot({path:process.argv[3]});await b.close();

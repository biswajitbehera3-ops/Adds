const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+__dirname+'/boards.html');await p.waitForTimeout(800);
for(const i of [1,2,3,4]){await (await p.$('#b'+i)).screenshot({path:`b${i}.png`})}await b.close()})();

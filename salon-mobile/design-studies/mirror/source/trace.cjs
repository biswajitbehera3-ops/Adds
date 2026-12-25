const p=require(process.argv[2]+"/node_modules/potrace"),fs=require("fs");const K=6;const out={};
(async()=>{for(const f of fs.readdirSync(".").filter(f=>/^m_.*\.png$/.test(f))){const k=f.slice(2,-4);
 out[k]=await new Promise((r,j)=>p.trace(f,{turdSize:200,optTolerance:.6,alphaMax:1.0},(e,s)=>{if(e)return j(e);let d=/ d="([^"]+)"/.exec(s)[1];
 d=d.replace(/-?\d+(\.\d+)?/g,n=>(+n/K).toFixed(1).replace(/\.0$/,""));r(d)}));}
 fs.writeFileSync("logo.json",JSON.stringify(out));for(const k in out)console.log(k,out[k].length);})();

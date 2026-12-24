// The colour rules, checked on every screen: only the 9 colours (plus the logo's own), and never more than one marigold button.
import { createRequire } from "module"; const { chromium } = createRequire("/")("playwright");
import fs from "fs"; const TH=JSON.parse(fs.readFileSync(new URL("./themes.json",import.meta.url)));
const hex=c=>{const m=c.match(/[\d.]+/g);return !m||(m.length>3&&+m[3]==0)?null:"#"+m.slice(0,3).map(x=>(+x).toString(16).padStart(2,"0")).join("").toUpperCase()};
const b=await chromium.launch(); let bad=0; const S={login:"",checkin:"",home:"",counter:"&sel=mh,spa",visit:"",receipt:"",customers:"",customersO:"&role=o",reminders:"",calendar:"",live:"",earnings:"",staff:"",prices:""};
for(const T of Object.keys(TH)){const OK=Object.values(TH[T].c);
await Promise.all(Object.entries(S).map(async([k,q])=>{const p=await b.newPage({viewport:{width:390,height:844}});await p.goto(`file://${process.argv[2]}#bare=1&t=${T}&s=${k.replace("O","")}${q}`);await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const c=[],sun=[];for(const e of document.querySelectorAll("#phone, #phone *")){if(e.closest(".mk"))continue;const s=getComputedStyle(e);for(const v of [s.backgroundColor,s.color,...(e instanceof SVGElement?[s.fill,s.stroke,s.stopColor]:[]),...(parseFloat(s.borderTopWidth)?[s.borderTopColor]:[])])c.push(v);if(s.backgroundColor=="rgb(238, 156, 0)")sun.push(e.innerText.trim()||e.getAttribute("aria-label"))}return{c:[...new Set(c)],sun}});
const x=[...new Set(r.c.filter(v=>/^rgb/.test(v)).map(hex).filter(v=>v&&v!="#000000"&&!OK.includes(v)))];const f=x.length||r.sun.length>1;bad+=!!f;console.log(f?"BAD ":"ok  ",T.padEnd(8),k.padEnd(11),"marigold:",r.sun.join(" + ")||"none",x.length?"other colours: "+x:"")}))}await b.close();process.exit(bad?1:0);

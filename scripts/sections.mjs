import { readFileSync, writeFileSync } from "node:fs";

const site="https://nirmalya-portfolio.vercel.app";
const repo="https://github.com/nirmalya-ghosh/";
const cyan="#60e7ed", blue="#91bbff", mint="#77efc1", gold="#ffd082";
const text=(y,s,size=23,color="#dceaff",weight=400,x=28,delay=0)=>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" class="enter" style="animation-delay:${delay}ms">${s}</text>`;
const arrow=`<path class="arrow" d="M666 47l19-19m-16 0h16v16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
const css=`text{font-family:Arial,Helvetica,sans-serif}
@media(prefers-reduced-motion:no-preference){
.enter{animation:enter .7s ease-out backwards}
.arrow{animation:nudge 4.2s ease-in-out infinite}
.runner{animation:slide 7s linear infinite}
.beacon{transform-origin:center;transform-box:fill-box;animation:beacon 2.5s ease-out infinite}
.focus{animation:focus 9s ease-in-out infinite}
@keyframes enter{from{opacity:.25;transform:translateY(8px)}}
@keyframes nudge{0%,60%,100%{transform:translate(0)}75%{transform:translate(4px,-4px)}}
@keyframes slide{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes beacon{from{transform:scale(.5);opacity:1}to{transform:scale(2);opacity:0}}
@keyframes focus{0%,25%{fill:#60e7ed}40%,95%{fill:white}}
}`;
function card(id,h,accent,body,alt,url,extra=""){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${h}" viewBox="0 0 720 ${h}" color="${accent}">
<title>${alt}</title>
<style>${css}${extra}</style>
<defs><linearGradient id="base" x2="1" y2=".4"><stop stop-color="#091b38"/><stop offset="1" stop-color="#102b50"/></linearGradient></defs>
<rect width="720" height="${h}" rx="16" fill="url(#base)"/>
<path d="M22 1H698" class="runner" stroke="currentColor" stroke-width="2" pathLength="1" stroke-dasharray=".13 .87"/>
${body}
</svg>\n`;
 writeFileSync("assets/"+id+".svg",svg);
 return `[![${alt}](assets/${id}.svg)](${url})`;
}
const intro=card("about",213,mint,`
<circle cx="36" cy="36" r="6" fill="currentColor"/><circle class="beacon" cx="36" cy="36" r="9" fill="none" stroke="currentColor" stroke-width="2"/>
${text(43,"OPEN TO INTERNSHIPS AND RESEARCH",19,mint,700,58)}
${arrow}
${text(90,"I’m Nirmalya, a second-year CS student at KIIT.",28,"white",700,28,120)}
${text(129,"I work on software, machine learning and cybersecurity.",23,"#dceaff",400,28,300)}
${text(172,"My starting point",20,blue,600,28,450)}
<g transform="translate(212 172)">
${["Did my SOS reach a responder?","Why did the bridge risk score change?","What can a dashboard actually tell me?"].map((q,i)=>`<text class="question q${i}" fill="white" font-size="22">${q}</text>`).join("\n")}
</g>`,"Nirmalya Ghosh · Second-year Computer Science at KIIT · Open to internships and research in software engineering, AI/ML and cybersecurity",site+"/recruiter",`
.q1,.q2{opacity:0}
@media(prefers-reduced-motion:no-preference){
.question{animation:question 15s infinite both}
.q1{animation-delay:-10s}.q2{animation-delay:-5s}
@keyframes question{0%,29%{opacity:1;transform:translateY(0)}32%,96%{opacity:0;transform:translateY(-5px)}97%{opacity:0;transform:translateY(5px)}100%{opacity:1;transform:translateY(0)}}
}`);
const scene=readFileSync("assets/projects.svg","utf8");
const scenes=scene.slice(scene.indexOf('<g stroke="#5be9ec"'),scene.indexOf('<text x="160"')).trim().replace(/<\/g>$/,"").split(/\r?\n(?=<g stroke=)/);
const motion=scene.slice(scene.indexOf("@media"),scene.indexOf("</style>"));
const projects=[
 ["PRANSETU","Offline emergency response",cyan,"pransetu#request-flow",
 "I designed the delivery states for an SOS. The app distinguishes",
 "a local save, server receipt and operator acknowledgment.",
 "Kotlin · Jetpack Compose · Room · Supabase","Simulate a network outage"],
 ["StructureX","Echelon 2026 winner",blue,"structure-x#walkthrough",
 "I helped Team Decoders build a dashboard showing how four",
 "signals from three models contribute to one bridge risk score.",
 "Python · FastAPI · PyTorch · XGBoost","Explore the risk dashboard"],
 ["Vitalis","Workforce wellness",mint,"vitalis",
 "I built a check-in prototype with a camera preview and a timeline.",
 "The demo simulates wellness readings independently of the video.",
 "React · FastAPI · MongoDB","Walk through a check-in"]
].map(([name,tag,color,slug,a,b,stack,cta],i)=>{
 const graphic=`<g transform="translate(439 8) scale(.79)" stroke-linecap="round" stroke-linejoin="round" fill="none"><g transform="translate(${-320*i} 0)">${scenes[i]}</g></g>`;
 const banner=card("work-"+i,231,color,`${text(37,"0"+(i+1)+"   /   "+tag.toUpperCase(),18,color,700)}
${text(85,name,39,"white",700,27,120)}
${graphic}
${text(128,a,22,"#e1efff",400,28,220)}
${text(158,b,22,"#e1efff",400,28,320)}
${text(206,stack,20,color,600,28,420)}
<g transform="translate(0 160)">${arrow}</g>`,name+" · "+tag+". "+a+" "+b+" "+stack,site+"/projects/"+slug,motion);
 return banner+"\n\n**["+name+" source]("+repo+(i===2?"vitalis":name)+")**"+(i===0?" · [My architecture PR]("+repo+"PRANSETU/pull/1)":"")+" · ["+cta+" ↗]("+site+"/projects/"+slug+")";
}).join("\n\n");
const notes=[
 ["AWS GLITCH","How can two reviewers avoid spending the same funds?","writing#budget","AWS_GLITCH"],
 ["ASTRA-X","Why did precision change when recall stayed the same?","writing#sky","ASTRA-X"],
 ["Sentinel Swarm","When should an analyst approve an AI recommendation?","projects/sentinel-swarm","sentinel-swarm"],
 ["AadhaarInsight Pro","How well did the forecast work across 36 regions?","projects/aadhaarinsight-pro","UIDAI_DATA_HACKATHON_2026_NIRMALYAGHOSH"]
];
const journal=notes.map(([name,q,path],i)=>card("note-"+i,99,[cyan,blue,mint,gold][i],
 text(37,"0"+(i+1)+"    /    "+name,21,[cyan,blue,mint,gold][i],700)+arrow+text(75,q,23,"white",500,28,180),
 name+" · "+q,site+"/"+path)).join("\n\n")+"\n\n**Source code** · "+notes.map(([name,,,slug])=>"["+name+"]("+repo+slug+")").join(" · ");
const experience=[
 ["Oasis Infobyte","DEC 2025 – JAN 2026","I built responsive interfaces as a web development intern","and received Star Performer recognition.","#internships"],
 ["NASA","JUNE 2026","NASA recognized my responsible security reporting","with a letter from the Office of the Chief Information Officer.","achievements#recognition"]
].map(([name,date,a,b,path],i)=>card("milestone-"+i,151,gold,`
<path stroke="#6c7792" d="M38 0V151"/><circle cx="38" cy="43" r="7" fill="currentColor"/><circle cx="38" cy="43" r="10" class="beacon" stroke="currentColor" fill="none"/>
${text(52,name,29,"white",700,71)}${text(50,date,18,gold,600,410)}${arrow}
${text(93,a,22,"#e1efff",400,71,160)}${text(123,b,22,"#e1efff",400,71,270)}`,name+" · "+date+". "+a+" "+b,site+"/"+path)).join("\n\n");
const f="README.md";
let md=readFileSync(f,"utf8").replace(/\r\n/g,"\n");
function section(start,end,body){
 const a=md.indexOf(start),b=md.indexOf(end,a);
 if(a<0||b<a)throw Error(start);
 md=md.slice(0,a+start.length)+"\n\n"+body+"\n\n"+md.slice(b);
}
section("</p>\n\n<!-- about -->","## Developer activity",intro+"\n\n<details>\n<summary>About me · text version</summary>\n\nI’m **Nirmalya Ghosh**, a second-year B.Tech Computer Science student at **KIIT University**. I’m open to internships, research and collaborations in software engineering, AI/ML and cybersecurity.\n\n</details>");
section("<!-- project cards -->","## Engineering notes",projects);
section("## Engineering notes","[All projects]",journal);
section("## Experience and recognition","<details>\n<summary>Read the projects",experience);
writeFileSync(f,md);


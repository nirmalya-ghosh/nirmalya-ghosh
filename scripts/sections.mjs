import { readFileSync, writeFileSync } from "node:fs";

const site="https://nirmalya-portfolio.vercel.app";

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
 writeFileSync("assets/"+id+".svg",svg.replace(/[ ]+$/gm, String()));
 return `[![${alt}](assets/${id}.svg?v=edu1)](${url})`;
}
const intro=card("about",213,mint,`
<circle cx="36" cy="36" r="6" fill="currentColor"/><circle class="beacon" cx="36" cy="36" r="9" fill="none" stroke="currentColor" stroke-width="2"/>
${text(43,"OPEN TO INTERNSHIPS AND RESEARCH",19,mint,700,58)}
${arrow}
${text(90,"Nirmalya Ghosh · Year 2, Semester 4",28,"white",700,28,120)}
${text(129,"I work on software, machine learning and cybersecurity.",23,"#dceaff",400,28,300)}
${text(172,"What I study",20,blue,600,28,450)}
<g transform="translate(212 172)">
${["How algorithms handle large inputs","How models learn from noisy data","How networks handle failures"].map((q,i)=>`<text class="question q${i}" fill="white" font-size="22">${q}</text>`).join("\n")}
</g>`,"Nirmalya Ghosh · Second-year Computer Science at KIIT · Open to internships and research in software engineering, AI/ML and cybersecurity",site+"/recruiter",`
.q1,.q2{opacity:0}
@media(prefers-reduced-motion:no-preference){
.question{animation:question 15s infinite both}
.q1{animation-delay:-10s}.q2{animation-delay:-5s}
@keyframes question{0%,29%{opacity:1;transform:translateY(0)}32%,96%{opacity:0;transform:translateY(-5px)}97%{opacity:0;transform:translateY(5px)}100%{opacity:1;transform:translateY(0)}}
}`);
const experience=[
 ["Oasis Infobyte","DEC 2025 – JAN 2026","I built responsive interfaces as a web development intern","and received Star Performer recognition.","#internships"],
 ["NASA","JUNE 2026","NASA recognized my responsible security reporting","with a letter from the Office of the Chief Information Officer.","achievements#recognition"]
].map(([name,date,a,b,path],i)=>card("milestone-"+i,151,gold,`
<path stroke="#6c7792" d="M38 0V151"/><circle cx="38" cy="43" r="7" fill="currentColor"/><circle cx="38" cy="43" r="10" class="beacon" stroke="currentColor" fill="none"/>
${text(52,name,29,"white",700,71)}${text(50,date,18,gold,600,410)}${arrow}
${text(93,a,22,"#e1efff",400,71,160)}${text(123,b,22,"#e1efff",400,71,270)}`,name+" · "+date+". "+a+" "+b,site+"/"+path)).join("\n\n");

const schools=[
 ["2025 – 2029","KIIT University · Bhubaneswar","B.Tech in Computer Science and Engineering","Year 2 · Semester 4"],
 ["2023 – 2025","Beachwood School","CBSE Class XII · Mathematics and Computer Science"],
 ["2012 – 2023","St. Xavier’s School","ICSE Class X · 95%"]
];
const education=card("education",344,cyan,`
<path d="M54 268V51" stroke="#355784" stroke-width="3"/>
<path class="runner" d="M54 268V51" stroke="${cyan}" stroke-width="4" pathLength="1" stroke-dasharray=".26 .74"/>
${schools.map(([dates,name,course,year],i)=>{
 const y=[51,169,267][i],color=[cyan,blue,gold][i];
 return `<circle cx="54" cy="${y}" r="8" fill="${color}"/>
 <circle class="beacon" cx="54" cy="${y}" r="11" stroke="${color}" fill="none" style="animation-delay:-${i*.8}s"/>
 ${text(y+7,dates,19,color,700,86,i*180)}
 ${text(y+7,name,26,"white",700,241,i*180)}
 ${text(y+43,course,22,"#dceaff",400,86,i*180+110)}
 ${year?text(y+75,year,20,color,600,86,230):""}`
}).join("\n")}`,schools.map(row=>row.join(" · ")).join(". "),site+"/#journey");

const groups=[
 ["Programming","Python · C++ · C · Java · Kotlin · TypeScript",cyan,"M-9 -9L-18 0L-9 9M9 -9L18 0L9 9M4 -15L-4 15"],
 ["AI and machine learning","PyTorch · XGBoost · SHAP · Data analysis",blue,"M-15 -9L0 0L15 -9M0 0V15M-15 -9V9L0 0L15 9V-9"],
 ["Web and mobile","React · Next.js · FastAPI · Jetpack Compose",mint,"M-17 -13H17V13H-17ZM-17 -5H17M-11 -9H-8"],
 ["Cloud and databases","AWS Lambda · DynamoDB · MongoDB · Supabase",gold,"M-12 10C-24 10 -22 -6 -12 -6C-6 -23 12 -16 12 -5C25 -3 22 10 12 10Z"],
 ["Security and systems","Responsible disclosure · Networking · Git", "#c1acff","M0 -17L15 -11Q16 9 0 17Q-16 9 -15 -11ZM-6 0L-1 5L7 -4"]
];
const skills=card("skills",489,blue,groups.map(([title,list,color,path],i)=>{
 const y=52+i*96;
 return `<g transform="translate(56 ${y})" stroke="${color}" fill="none">
 <circle r="31" opacity=".22"/><circle class="orbit" style="animation-delay:-${i}s" r="31" stroke-width="3" stroke-dasharray="24 170.78" />
 <path class="symbol" d="${path}" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" pathLength="1" style="animation-delay:${i*.17}s"/>
 </g>
 ${text(y-3,title,25,color,700,112,i*100)}
 ${text(y+30,list,23,"white",400,112,i*100+150)}
 ${i<4?`<path d="M112 ${y+50}H685" stroke="#294568"/>`:""}`;
}).join("\n"),groups.map(([title,list])=>title+" · "+list).join(". "),site+"/#skills",`
@media(prefers-reduced-motion:no-preference){
.orbit{animation:spin 5s linear infinite}
.symbol{stroke-dasharray:1;animation:draw 1.4s ease-out backwards}
@keyframes spin{to{stroke-dashoffset:-194.78}}
@keyframes draw{from{stroke-dashoffset:1}}
}`);
const file="README.md";
const md=readFileSync(file,"utf8").replace(/\r\n/g,"\n");
const section=`<!-- profile:start -->
${intro}

## Education

${education}

## Technical skills

${skills}

<details>
<summary>Education and skills · text version</summary>

${schools.map(row=>"- "+row.join(" · ")).join("\n")}

${groups.map(([title,list])=>"- **"+title+"** · "+list).join("\n")}

</details>

## Experience and recognition

${experience}

<!-- profile:end -->`;
writeFileSync(file,md.replace(/<!-- profile:start -->[\s\S]*?<!-- profile:end -->/,section));


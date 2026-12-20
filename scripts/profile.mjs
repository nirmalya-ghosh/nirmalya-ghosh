import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";

const owner="nirmalya-ghosh", username="nirmalya2127";
const now=new Date();
const stamp=now.toISOString().slice(0,16).replace("T"," ")+" UTC";
const xml=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const fmt=n=>Number(n).toLocaleString("en-US");
const palette=["#50e1dc","#74aaff","#c5a2ff","#ffbf77","#fb8fa5"];
const text=(x,y,s,size=18,color="#e6f1ff",weight=500)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}">${xml(s)}</text>`;
const rect=(x,y,w,h,c,r=5)=>`<rect ${(h===12&&c!=="#1c3458")||h===18?'class="fill" ':""}x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
function panel(title,subtitle,body){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 300" width="900" height="300" role="img">
<title>${xml(title+" · "+subtitle)}</title>
<style>
text{font-family:Segoe UI,Arial,sans-serif}
@media(prefers-reduced-motion:no-preference){
.bar,.fill,.spark{transform-box:fill-box;transform-origin:bottom}
.bar{animation:rise .9s ease-out both}
.fill{transform-origin:left;animation:grow 1.1s ease-out both}
.spark{transform-origin:center;animation:breathe 2.8s ease-in-out infinite}
.beam{animation:scan 8s ease-in-out infinite}
@keyframes rise{from{transform:scaleY(.05)}}
@keyframes grow{from{transform:scaleX(.03)}}
@keyframes breathe{50%{opacity:.3;transform:scale(.7)}}
@keyframes scan{0%{transform:translateX(-200px)}70%,100%{transform:translateX(910px)}}
}
</style>
<defs><linearGradient id="shine"><stop stop-color="#50e1dc" stop-opacity="0"/><stop offset="1" stop-color="#50e1dc"/></linearGradient></defs>
${rect(0,0,900,300,"#091b38",20)}
${text(30,39,title,22,palette[0],700)}${text(557,38,subtitle,16,"#adc6eb")}
<path stroke="#274668" d="M30 137H870"/>
<rect class="beam" y="136" x="0" width="160" height="2" fill="url(#shine)"/>
<circle class="spark" cx="854" cy="32" r="6" fill="#50e1dc"/>
${body}
</svg>\n`;
}
function metrics(items){
 return items.map(([label,value],i)=>text(30+i*218,94,value,33,"white",700)+text(30+i*218,119,label,16,"#bed3ef")).join("");
}
async function query(url,query,headers){
 const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({query}),signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw Error("HTTP "+res.status);
 const {data,errors}=await res.json();
 if(errors?.length)throw Error(errors[0].message);
 return data;
}
async function github(){
 const token=process.env.GH_TOKEN||execFileSync("gh",["auth","token"],{encoding:"utf8"}).trim();
 const fields=`nodes{name url pushedAt stargazerCount forkCount primaryLanguage{name}} pageInfo{hasNextPage endCursor}`;
 const repos=[];
 let cursor=null,user;
 do{
   const {user:u}=await query("https://api.github.com/graphql",`{user(login:"${owner}"){
     repositories(first:100,after:${JSON.stringify(cursor)},privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){${fields}}
     contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}
   }}`,{Authorization:"Bearer "+token});
   user=u;repos.push(...u.repositories.nodes);
   cursor=u.repositories.pageInfo.hasNextPage?u.repositories.pageInfo.endCursor:null;
 }while(cursor);
 const days=user.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays).filter(d=>d.date<=stamp.slice(0,10)).slice(-28);
 assert(days.length===28&&repos.length);
 const sum=ds=>ds.reduce((a,b)=>a+b.contributionCount,0);
 const daily=days.slice(-14).map(d=>d.contributionCount);
 const recent=days.slice(-28);
 const langs=new Map();
 for(const r of repos)if(r.primaryLanguage)langs.set(r.primaryLanguage.name,(langs.get(r.primaryLanguage.name)||0)+1);
 const top=[...langs].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,4);
 const stars=repos.reduce((s,r)=>s+r.stargazerCount,0);
 const total=sum(recent);
 const active=recent.filter(d=>d.contributionCount>0).length;
 let svg=metrics([["Public repos (excl. forks)",repos.length],["Stars earned",stars],["Contributions · 28d",fmt(total)],["Active days · 28d",active+" / 28"]]);
 svg+=text(30,162,"Daily contributions · 14 days",18,"white",600)+text(511,162,"Primary language · public repos",18,"white",600);
 daily.forEach((n,i)=>{
   const h=67*n/Math.max(1,...daily),x=31+i*32;
   svg+=text(x,258-h,fmt(n),13,"#caddfa",600)+`<g class="bar" style="animation-delay:${i*45}ms">${rect(x,267-h,25,Math.max(1,h),i===13?palette[0]:"#477fee",3)}</g>`;
 });
 svg+=text(30,288,days.at(-14).date,13,"#adc6eb")+text(392,288,days.at(-1).date,13,"#adc6eb");
 top.forEach(([name,n],i)=>{
   const y=182+i*27;
   svg+=text(511,y+13,name.slice(0,14),16)+rect(651,y,178,12,"#1c3458")+rect(651,y,178*n/top[0][1],12,palette[i])+text(846,y+13,n,16);
 });
 const recentRepos=repos.filter(r=>r.name!==owner&&r.pushedAt).sort((a,b)=>b.pushedAt.localeCompare(a.pushedAt)).slice(0,3);
 const rows=recentRepos.map(r=>"| ["+r.name.replaceAll("_","\\_")+"]("+r.url+") | "+(r.primaryLanguage?.name||"—")+" | "+r.pushedAt.slice(0,10)+" |").join("\n");
 return {file:"github",svg:panel("GITHUB   /   ACTIVITY","Snapshot   ·   "+stamp,svg),
   md:`**${total} contributions** over 28 days · **${active} active days** · Latest push · [${recentRepos[0].name}](${recentRepos[0].url})

[![GitHub activity: ${total} contributions over 28 days, ${active} active days, ${repos.length} public non-fork repositories](assets/github.svg?v=${now.getTime()})](https://github.com/${owner}?tab=repositories)

<details>
<summary>Recently pushed repositories · ${stamp}</summary>

| Repository | Primary language | Last push (UTC) |
| :--- | :--- | :--- |
${rows}

</details>`};
}
async function leetcode(){
 const {matchedUser:u,userContestRanking:rank,recentAcSubmissionList:solves}=await query("https://leetcode.com/graphql/",`{
 matchedUser(username:"${username}"){submitStatsGlobal{acSubmissionNum{difficulty count}} languageProblemCount{languageName problemsSolved} userCalendar{streak totalActiveDays}}
 userContestRanking(username:"${username}"){rating attendedContestsCount topPercentage}
 recentAcSubmissionList(username:"${username}",limit:3){title titleSlug timestamp}
 }`,{Referer:"https://leetcode.com/u/"+username+"/"});
 const counts=Object.fromEntries(u.submitStatsGlobal.acSubmissionNum.map(x=>[x.difficulty,x.count]));
 const {All,Easy,Medium,Hard}=counts;
 assert(All>0&&All===Easy+Medium+Hard&&rank?.rating>0);
 const rating=Math.round(rank.rating);
 let svg=metrics([["Problems solved",fmt(All)],["Contest rating",rating],["Contests entered",rank.attendedContestsCount],["Contest standing",rank.topPercentage?"Top "+rank.topPercentage+"%":"—"]]);
 svg+=text(30,162,"Solved by difficulty",18,"white",600)+text(511,162,"Problems solved by language",18,"white",600);
 let x=30;
 for(const [i,[name,n]] of [["Easy",Easy],["Medium",Medium],["Hard",Hard]].entries()){
   const w=431*n/All,c=[palette[0],palette[3],palette[4]][i];
   svg+=rect(x,184,Math.max(0,w-3),18,c)+text(31+i*147,239,n,24,c,700)+text(31+i*147,263,name,16);
   x+=w;
 }
 const languages=u.languageProblemCount.sort((a,b)=>b.problemsSolved-a.problemsSolved).slice(0,3);
 languages.forEach(({languageName,problemsSolved:n},i)=>{
   const y=185+i*32;
   svg+=text(511,y+12,languageName,16)+rect(648,y,170,12,"#1c3458")+rect(648,y,170*n/languages[0].problemsSolved,12,palette[i])+text(835,y+12,n,16);
 });
 const links=solves.filter(s=>/^[a-z0-9-]+$/.test(s.titleSlug)).map(s=>"- ["+s.title.replace(/[^a-zA-Z0-9 .,()'?!:+-]/g,"")+"](https://leetcode.com/problems/"+s.titleSlug+"/) · "+new Date(s.timestamp*1000).toISOString().slice(0,10)).join("\n");
 return {file:"leetcode",svg:panel("LEETCODE   /   PROBLEM SOLVING","Snapshot   ·   "+stamp,svg),
 md:`**${All} problems solved** · **${rating} contest rating** · [LeetCode profile](https://leetcode.com/u/${username}/)

[![LeetCode: ${All} solved — ${Easy} easy, ${Medium} medium, ${Hard} hard. Contest rating ${rating}](assets/leetcode.svg?v=${now.getTime()})](https://leetcode.com/u/${username}/)

<details>
<summary>Recent accepted problems · ${stamp}</summary>

${links}

</details>`};
}

let readme=readFileSync("README.md","utf8").replace(/\r\n/g,"\n");
for(const fetchReport of [github,leetcode]){
 try{
   const {file,svg,md}=await fetchReport();
   const start="<!-- "+file+":start -->",end="<!-- "+file+":end -->";
   const a=readme.indexOf(start),b=readme.indexOf(end);
   assert(a>=0&&b>a);
   const path="assets/"+file+".svg";
   const normalized=s=>s.replace(/\?v=\d+/g,"?v=").replace(/\d{4}-\d\d-\d\d \d\d:\d\d UTC/g,"").replace(/\r\n/g,"\n");
   const block=start+"\n"+md+"\n"+end;
   let previous="";
   try{previous=readFileSync(path,"utf8")}catch(e){if(e.code!=="ENOENT")throw e}
   if(normalized(previous)===normalized(svg)&&normalized(readme.slice(a,b+end.length))===normalized(block))continue;
   writeFileSync(path,svg);
   readme=readme.slice(0,a)+block+readme.slice(b+end.length);
   console.log("Updated",file);
 }catch(e){
   console.error(fetchReport.name,"kept previous snapshot:",e.message);
   process.exitCode=1;
 }
}
if(readme!==readFileSync("README.md","utf8").replace(/\r\n/g,"\n"))writeFileSync("README.md",readme);

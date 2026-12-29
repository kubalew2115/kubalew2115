import {writeFileSync} from 'node:fs'
const query = `query {user(login:"kubalew2115"){
 contributionsCollection {totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar {totalContributions weeks { contributionDays {date contributionCount weekday} }}}
 repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){totalCount nodes{stargazerCount primaryLanguage{name}}}
}}`
const {data,errors}=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GH_TOKEN},body:JSON.stringify({query})}).then(r=>r.json())
if(errors) throw Error(JSON.stringify(errors))
const {repositories:r,contributionsCollection:c}=data.user
const {weeks,totalContributions}=c.contributionCalendar
const days=weeks.flatMap(w=>w.contributionDays)
const counts=days.map(d=>d.contributionCount)
let best=0,run=0
for(const n of counts) best=Math.max(best,run=n?run+1:0)
const langs={}
for(const {primaryLanguage:l} of r.nodes) if(l) langs[l.name]=(langs[l.name]||0)+1
const mint='#89ead0',iris='#c4acff'
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600" font-family="Arial,sans-serif">
<style>@media(prefers-reduced-motion:reduce){.snake{display:none}}</style>
<linearGradient id="bg" x2="1" y2="1"><stop stop-color="#12232d"/><stop offset="1" stop-color="#1b162d"/></linearGradient>`
function card(x,y,w,h){svg+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="url(#bg)" stroke="#384158"/>`}
function label(x,y,s,size=16,color='#dfe6fa'){svg+=`<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${s}</text>`}
card(1,1,478,196);card(491,1,408,196)
label(24,33,'PAST YEAR   /   '+days.at(-1).date,15,mint)
;[[totalContributions,'Contributions'],[c.totalCommitContributions,'Commits'],[c.totalPullRequestContributions,'Pull requests'],[c.totalIssueContributions,'Issues']].forEach(([n,s],i)=>{
 const x=24+i%2*228,y=76+Math.floor(i/2)*68
 label(x,y,n,31);label(x,y+21,s,16,iris)
})
label(514,33,'PRIMARY LANGUAGE   /   PUBLIC REPOS',15,iris)
Object.entries(langs).sort((a,b)=>b[1]-a[1]).slice(0,5).forEach(([s,n],i)=>{
 const y=65+i*27
 label(514,y,s.replaceAll('&','&amp;')); label(850,y,n)
 svg+=`<rect x="660" y="${y-11}" width="${170*n/Math.max(...Object.values(langs))}" height="10" rx="5" fill="${i%2?iris:mint}"/>`
})
card(1,210,898,242)
label(24,241,'WEEKLY CONTRIBUTIONS',15,mint)
label(665,241,'SNAKE   /   DAILY GRID',15,iris)
const totals=weeks.map(w=>w.contributionDays.reduce((a,d)=>a+d.contributionCount,0))
const dx=848/weeks.length
let path=''
weeks.forEach(({contributionDays},i)=>{
 const x=25+i*dx
 path+=(i?' L':'M')+(x+6)+' '+(308-48*totals[i]/Math.max(1,...totals))
 for(const {weekday,contributionCount:n} of contributionDays)
 svg+=`<rect x="${x}" y="${327+weekday*15}" width="12" height="12" rx="3" fill="${n?mint:'#354059'}" opacity="${n?0.35+0.65*n/Math.max(...counts):0.65}"/>`
})
svg+=`<path d="${path}" fill="none" stroke="${iris}" stroke-width="3"/>`
let route='M31 333'
for(let j=0;j<7;j++) route+=(j?' v15':'')+' H'+(j%2?31:31+dx*(weeks.length-1))
route+=' v22 H18 V333 Z'
for(let i=0;i<8;i++) svg+=`<rect class="snake" x="-6" y="-6" width="12" height="12" rx="4" fill="${i?iris:'white'}" opacity="${1-i/10}"><animateMotion path="${route}" dur="38s" begin="-${10-i/10}s" repeatCount="indefinite"/></rect>`
;[[best+' days','Longest streak'],[Math.max(...counts),'Best day · contributions'],[r.totalCount,'Public repos · excl. forks']].forEach(([v,s],i)=>{
 const x=1+i*304
 card(x,465,290,133)
 svg+=`<path transform="translate(${x+24} 507)" d="M8 0H40V13Q40 30 24 30Q8 30 8 13Z M8 5H0Q0 21 10 21 M40 5H48Q48 21 38 21 M24 30V42 M13 42H35" fill="none" stroke="${i===1?iris:mint}" stroke-width="3"/>`
 label(x+88,525,v,26);label(x+88,552,s,15)
})
writeFileSync('assets/activity.svg',svg+'</svg>\n')

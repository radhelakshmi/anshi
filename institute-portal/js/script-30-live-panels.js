/* RL-33 Live Panels + automatic kaam: Command Centre, System Notices, Captain Desk, Accountability */
(function(){
'use strict';
const $=i=>document.getElementById(i);
const h=v=>esc(v??'');
const css=`.lv{border:1px solid #87345633;border-radius:18px;background:#fff;padding:14px;margin:0 0 16px;color:#2b1520}
.lv h3{margin:0 0 4px;color:#641d38}.lv h4{margin:14px 0 6px;color:#641d38}.lv .lv-sub{font-size:12px;color:#7a6570}
.lv-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:10px 0}
.lv-kpi{background:#f9eef1;border-radius:12px;padding:10px}.lv-kpi small{display:block;font-size:11px;color:#7a6570}.lv-kpi b{font-size:20px;color:#4b1838}
.lv-scroll{overflow-x:auto}.lv table{width:100%;border-collapse:collapse;font-size:13px}.lv th{background:#4b1838;color:#fff;text-align:left;padding:7px 8px;white-space:nowrap;text-transform:none;letter-spacing:0;font-size:12px}.lv td{padding:7px 8px;border-bottom:1px solid #87345622;vertical-align:top}
.lv table{min-width:0!important;table-layout:auto}.lv th,.lv td{min-width:0!important;white-space:normal!important;padding:6px 4px!important;font-size:12px!important;word-break:normal!important;overflow-wrap:normal!important}
.lv-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-top:10px}
.lv-box{border-radius:12px;padding:10px 12px}.lv-box ul{margin:6px 0 0;padding-left:18px}.lv-good{background:#e9f6ef}.lv-weak{background:#fdecee}.lv-next{background:#fff5e0}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');

const table=(head,rows,empty)=>rows.length?`<div class="lv-scroll"><table><thead><tr>${head.map(x=>`<th>${h(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${h(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<p class="lv-sub">${h(empty)}</p>`;
const kpi=(l,v)=>`<div class="lv-kpi"><small>${h(l)}</small><b>${h(v)}</b></div>`;
const list=(cls,title,a,empty)=>`<div class="lv-box ${cls}"><b>${title}</b><ul>${(a.length?a:[empty]).map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`;
const STATE={done:'✅ Done',running:'▶️ Running',review:'🕓 Captain review',pending:'⏳ Pending'};
const stamp=()=>new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
const err=s=>s.errors.length?`<p class="lv-sub">⚠️ Could not load: ${h(s.errors.join(', '))}</p>`:'';
function panel(id,parent,before){let n=$(id);if(!n&&parent){n=document.createElement('section');n.id=id;n.className='lv';parent.insertBefore(n,before||null)}return n}
const isMember=()=>{const p=$('memberPortal');return p&&!p.classList.contains('hidden')&&currentMember};
const isAdmin=()=>{const p=$('adminApp');return p&&!p.classList.contains('hidden')};

function memberDash(s){
 const root=$('memberPersonalIntelligence');if(!root)return;
 const box=panel('rlLiveDash',root,root.firstChild);
 box.innerHTML=`<h3>⚡ Today’s Live Dashboard</h3><div class="lv-sub">${h(RL.dt(today()))} · ${stamp()}</div>
 <div class="lv-kpis">${kpi('Target',`${s.todayT.length-s.pending.length}/${s.todayT.length}`)}${kpi('Study today',RL.hm(s.study))}${kpi('Target time left',RL.hm(s.need))}${kpi('Time left today',RL.hm(s.available))}${kpi('Day rating',s.rating.toFixed(1)+'/10')}</div>
 ${s.need>s.available?'<p>⚠️ Remaining work exceeds the time left today. Do the most important target first.</p>':''}
 ${s.todayT.map(x=>`<div class="lv-t"><b>${h(x.title)}</b><span>${h(STATE[x.state])}</span>${bar(x.state==='done'?100:x.plan?x.spent/x.plan*100:0)}<small>${h(RL.hm(x.spent))} of ${h(RL.hm(x.plan))} · ${h(RL.hm(x.left))} left</small></div>`).join('')||'<p>No targets assigned today.</p>'}
 <h4>Last 7 days</h4>${table(['Day','Study','Target','Report','Score'],s.week.slice().reverse().map(w=>[RL.sd(w.d),RL.hm(w.study),w.total?`${w.done}/${w.total}`:'-',w.report||'No',w.score??'-']),'')}
 <div class="lv-cols">${list('lv-good','💪 Strength',s.good,'Will appear when data arrives')}${list('lv-weak','🛠️ Gaps',s.weak,'No major gaps')}${list('lv-next','👉 Next steps',s.actions,'All up to date')}</div>
 ${s.staleTimers?`<p class="lv-sub">⏱️ ${s.staleTimers} old timer(s) left running were not counted.</p>`:''}${err(s)}`;
}
function memberNow(s){
 const host=$('memberSystemNotices');if(!host)return;
 const box=panel('rlLiveNow',host,$('rl33SystemNoticeList'));
 const rows=[];
 s.pending.forEach(x=>rows.push(['Today’s target',x.title,x.state==='running'?'Session running':'Pending']));
 s.missed.forEach(x=>rows.push(['Chhoota target',x.title,RL.dt(x.target_date)]));
 s.missingReports.forEach(d=>rows.push(['Daily report','Not submitted',RL.dt(d)]));
 s.returned.forEach(r=>rows.push(['Report wapas aayi','Sudhar kar dobara bhejo',RL.dt(r.report_date)]));
 s.exams.filter(x=>x.left<=7).forEach(x=>rows.push(['Exam',`${x.subject}: ${x.name}`,x.left?x.left+' days left':'Today']));
 box.innerHTML=`<h4 style="margin-top:0">🔴 Live status (${rows.length})</h4>${table(['Item','Detail','When / status'],rows,'All clear, nothing pending ✨')}<div class="lv-sub">${stamp()} par live data se. Neeche purane official notices hain.</div>`;
}
let memberBusy=false;
async function refreshMember(){
 if(!isMember()||memberBusy||document.hidden)return;memberBusy=true;
 try{const id=currentMember,s=await RL.snapshot(id);if(id===currentMember){memberDash(s);memberNow(s)}}catch(e){console.warn('RL-33 live member:',e)}finally{memberBusy=false}
}

function captainDash(rows){
 const root=$('rl33CaptainIntelligence');if(!root)return;
 const box=panel('rlTeamLive',root,root.querySelector('.rl33-pi-grid'));
 const open=[...box.querySelectorAll('details[open]')].map(d=>d.dataset.id);
 const need=x=>x.weak.length*2+x.pending.length+x.missed.length;
 const stat=x=>{const n=x.todayT.length,d=n-x.pending.length;return{n,d,r:!n||!d?0:d<n?1:2}};
  const sorted=[...rows].sort((a,b)=>stat(a).r-stat(b).r||need(b)-need(a));
 box.innerHTML=`<h3>⚡ Live Member Insight</h3><div class="lv-sub">${h(RL.dt(today()))} · ${stamp()} · members needing attention first</div>
 <div class="lv-kpis">${kpi('Members',rows.length)}${kpi('Today’s targets',`${RL.sum(rows.map(x=>x.todayT.length-x.pending.length))}/${RL.sum(rows.map(x=>x.todayT.length))}`)}${kpi('Study today (team)',RL.hm(RL.sum(rows.map(x=>x.study))))}${kpi('Missing reports (7 days)',RL.sum(rows.map(x=>x.missingReports.length)))}</div>
 ${sorted.map(x=>{const t=stat(x);return`<details data-id="${h(x.id)}" ${open.includes(String(x.id))?'open':''}><summary>${['🔴','🟡','🟢'][t.r]} <b>${h(x.name)}</b> · ${t.n?`${t.d}/${t.n} targets`:'no target'} · ${h(RL.hm(x.study))} today${bar(t.n?t.d/t.n*100:0)}</summary><p>7 days: ${h(RL.hm(x.weekStudy))} · Score: ${x.score==null?'-':x.score.toFixed(1)} · Report today: ${h(x.reportToday?.status||'No')} · Missing reports: ${x.missingReports.length}</p><div class="lv-cols">${list('lv-good','💪 Strength',x.good,'Not enough data yet')}${list('lv-weak','🛠️ Gaps',x.weak,'No major gaps')}${list('lv-next','👉 Captain guidance',x.actions,'All good, appreciate the effort')}</div></details>`}).join('')}${err(rows[0]||{errors:[]})}`;
}
const bar=p=>`<i><em style="width:${Math.min(100,Math.round(p))}%"></em></i>`;
const skin=document.createElement('style');
skin.textContent=`
#rlLiveDash,#rlTeamLive{background:#140a2b!important;border:2px solid #ffd36a!important;border-radius:22px;padding:16px}
:is(#rlLiveDash,#rlTeamLive) :is(h3,h4,p,div,b,small,span,summary,li,td){color:#fff!important;-webkit-text-fill-color:#fff!important}
:is(#rlLiveDash,#rlTeamLive) :is(.lv-kpi,.lv-t,.lv-box,details,td){background:#2a1650!important;border-color:#ffffff30!important}
:is(#rlLiveDash,#rlTeamLive) .lv-kpi:nth-child(4n+1){background:linear-gradient(145deg,#be185d,#500724)!important}
:is(#rlLiveDash,#rlTeamLive) .lv-kpi:nth-child(4n+2){background:linear-gradient(145deg,#2563eb,#1e1b6b)!important}
:is(#rlLiveDash,#rlTeamLive) .lv-kpi:nth-child(4n+3){background:linear-gradient(145deg,#0d9488,#134e4a)!important}
:is(#rlLiveDash,#rlTeamLive) .lv-kpi:nth-child(4n){background:linear-gradient(145deg,#d97706,#78350f)!important}
:is(#rlLiveDash,#rlTeamLive) :is(.lv-t,details){border-radius:14px;padding:12px;margin:8px 0}
.lv-t span{float:right}:is(.lv-t,#rlTeamLive) i{display:block;height:8px;border-radius:9px;background:#ffffff25;margin:8px 0;overflow:hidden}
:is(.lv-t,#rlTeamLive) em{display:block;height:100%;background:#ffd36a}`;
skin.textContent+=`
html body #rlLiveDash#rlLiveDash :is(h3,h4),html body #rlTeamLive#rlTeamLive :is(h3,h4){color:#ffd36a!important;-webkit-text-fill-color:#ffd36a!important;opacity:1!important}
html body #rlLiveDash#rlLiveDash :is(.lv-kpi small,.lv-kpi b,.lv-sub,th),html body #rlTeamLive#rlTeamLive :is(.lv-kpi small,.lv-kpi b,.lv-sub){color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}`;
skin.textContent+=`
html body #adminApp #rlTeamLive#rlTeamLive h3,html body #memberPortal #rlLiveDash#rlLiveDash h3{color:#ffd36a!important;-webkit-text-fill-color:#ffd36a!important;opacity:1!important}`;
const TOP='html body :is(#rlLiveDash,#rlTeamLive):not(#a):not(#b):not(#c):not(#d):not(#e)';
skin.textContent+=`
${TOP} :is(p,div,b,strong,small,span,summary,li,td,th){color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}
${TOP} :is(h3,h4):not(#f){color:#ffd36a!important;-webkit-text-fill-color:#ffd36a!important;opacity:1!important}`;
document.head.appendChild(skin);
const members=()=>(D.members||[]).filter(m=>m.id);
let teamBusy=false;
async function refreshTeam(){
 if(!isAdmin()||teamBusy||document.hidden||!members().length)return;teamBusy=true;
 try{captainDash(await RL.team(members()))}catch(e){console.warn('RL-33 live team:',e)}finally{teamBusy=false}
}

/* Automatic: (1) pichhle 7 band dino ka check, (2) aaj ki briefing, (3) jo kaam ho chuka uske alert Resolved */
let autoRunning=null;
async function automate(){
 const log=[],flag=k=>{try{return localStorage.getItem('rlAuto:'+k)===today()}catch(e){return false}},mark=k=>{try{localStorage.setItem('rlAuto:'+k,today())}catch(e){}};
 if(!flag('alerts')){
  let ok=0;
  for(let i=7;i>=1;i--){const {error}=await sb.rpc('rl_generate_accountability_alerts',{p_date:RL.day(-i)});if(error){log.push('Alert check failed: '+error.message);break}ok++}
  if(ok===7){mark('alerts');log.push('Last 7 days checked')}
 }
 if(!flag('brief')&&members().length){
  let bad=0;for(const m of members()){const {error}=await sb.rpc('rl_admin_generate_member_briefing',{p_member_id:m.id,p_date:today()});if(error)bad++}
  if(!bad){mark('brief');log.push('Today’s briefing created for all members')}else log.push(`${bad} member briefings failed`);
 }
 const a=await sb.from('member_accountability_alerts').select('id,member_id,alert_type,reference_date,reference_key,status').neq('status','Resolved');
 if(a.error){log.push('Alerts did not load');return log}
 const tids=[],dates=[];
 a.data.forEach(x=>{const m=String(x.reference_key||'').match(/^target:(\d+)$/);if(m)tids.push(m[1]);if(/report/i.test(x.alert_type)&&x.reference_date)dates.push(x.reference_date)});
 const tg=tids.length?(await sb.from('member_targets').select('id,execution_status').in('id',tids)).data||[]:[];
 const rp=dates.length?(await sb.from('member_daily_reports').select('member_id,report_date,status').in('report_date',dates)).data||[]:[];
 let n=0;
 for(const x of a.data){
  const m=String(x.reference_key||'').match(/^target:(\d+)$/);
  const ok=m?tg.some(t=>String(t.id)===m[1]&&['completed','cancelled'].includes(String(t.execution_status).toLowerCase())):/report/i.test(x.alert_type)&&rp.some(r=>r.member_id===x.member_id&&r.report_date===x.reference_date&&['Submitted','Approved'].includes(r.status));
  if(ok){const r=await sb.rpc('rl33_review_accountability_alert',{p_alert_id:+x.id,p_new_status:'Resolved'});if(!r.error&&r.data===true)n++}
 }
 if(n)log.push(`${n} old alerts auto-resolved (work already done)`);
 return log;
}
window.rlAutomate=()=>autoRunning||(autoRunning=automate().finally(()=>autoRunning=null));
function autoNote(log){const host=$('rl33GenerateMessage');if(host&&log.length){host.textContent='🤖 Auto: '+log.join(' · ');host.className='rl33-p2-message success'}}

const oMember=loadMember;loadMember=async function(id){await oMember(id);setTimeout(refreshMember,0)};
const oAdmin=loadAdmin;loadAdmin=async function(){await oAdmin();setTimeout(async()=>{try{const log=await rlAutomate();autoNote(log)}catch(e){console.warn('RL-33 auto:',e)}refreshTeam()},0)};
const oPage=showPage;showPage=function(p){oPage(p);if(p==='accountability')rlAutomate().then(autoNote).catch(e=>console.warn(e))};
setInterval(()=>{refreshMember();refreshTeam()},60000);
document.addEventListener('visibilitychange',()=>{refreshMember();refreshTeam()});
})();

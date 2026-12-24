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
const STATE={done:'✅ Poora',running:'▶️ Chal raha',review:'🕓 Captain review',pending:'⏳ Baaki'};
const stamp=()=>new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
const err=s=>s.errors.length?`<p class="lv-sub">⚠️ Load nahi hua: ${h(s.errors.join(', '))}</p>`:'';
function panel(id,parent,before){let n=$(id);if(!n&&parent){n=document.createElement('section');n.id=id;n.className='lv';parent.insertBefore(n,before||null)}return n}
const isMember=()=>{const p=$('memberPortal');return p&&!p.classList.contains('hidden')&&currentMember};
const isAdmin=()=>{const p=$('adminApp');return p&&!p.classList.contains('hidden')};

function memberDash(s){
 const root=$('memberPersonalIntelligence');if(!root)return;
 const box=panel('rlLiveDash',root,root.firstChild);
 box.innerHTML=`<h3>⚡ Aaj ka Live Dashboard</h3><div class="lv-sub">${h(RL.dt(today()))} · ${stamp()} par update</div>
 <div class="lv-kpis">${kpi('Target',`${s.todayT.length-s.pending.length}/${s.todayT.length}`)}${kpi('Aaj padhai',RL.hm(s.study))}${kpi('Target me baaki',RL.hm(s.need))}${kpi('Aaj ka samay baaki',RL.hm(s.available))}${kpi('Din ka rating',s.rating.toFixed(1)+'/10')}</div>
 ${s.need>s.available?'<p>⚠️ Bacha hua kaam aaj ke bache samay se zyada hai. Sabse zaroori target pehle lo.</p>':''}
 ${table(['Target','Plan','Hua','Baaki','Status'],s.todayT.map(x=>[x.title,RL.hm(x.plan),RL.hm(x.spent),RL.hm(x.left),STATE[x.state]]),'Aaj koi target assign nahi hua.')}
 <h4>Pichhle 7 din</h4>${table(['Din','Padhai','Target','Report','Score'],s.week.slice().reverse().map(w=>[RL.sd(w.d),RL.hm(w.study),w.total?`${w.done}/${w.total}`:'-',w.report||'Nahi',w.score??'-']),'')}
 <div class="lv-cols">${list('lv-good','💪 Strength',s.good,'Data aate hi dikhega')}${list('lv-weak','🛠️ Kami',s.weak,'Koi badi kami nahi')}${list('lv-next','👉 Ab kya karein',s.actions,'Sab up to date hai')}</div>
 ${s.staleTimers?`<p class="lv-sub">⏱️ ${s.staleTimers} purana timer band nahi hua tha, use ginti me nahi liya.</p>`:''}${err(s)}`;
}
function memberNow(s){
 const host=$('memberSystemNotices');if(!host)return;
 const box=panel('rlLiveNow',host,$('rl33SystemNoticeList'));
 const rows=[];
 s.pending.forEach(x=>rows.push(['Aaj ka target',x.title,x.state==='running'?'Session chal raha hai':'Abhi baaki']));
 s.missed.forEach(x=>rows.push(['Chhoota target',x.title,RL.dt(x.target_date)]));
 s.missingReports.forEach(d=>rows.push(['Daily report','Submit nahi hui',RL.dt(d)]));
 s.returned.forEach(r=>rows.push(['Report wapas aayi','Sudhar kar dobara bhejo',RL.dt(r.report_date)]));
 s.exams.filter(x=>x.left<=7).forEach(x=>rows.push(['Exam',`${x.subject}: ${x.name}`,x.left?x.left+' din baad':'Aaj']));
 box.innerHTML=`<h4 style="margin-top:0">🔴 Abhi ki live sthiti (${rows.length})</h4>${table(['Kya','Detail','Kab / haal'],rows,'Sab clear hai, kuch pending nahi ✨')}<div class="lv-sub">${stamp()} par live data se. Neeche purane official notices hain.</div>`;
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
 const sorted=[...rows].sort((a,b)=>need(b)-need(a));
 box.innerHTML=`<h3>⚡ Live Member Insight</h3><div class="lv-sub">${h(RL.dt(today()))} · ${stamp()} par update · jise dhyan chahiye wo upar</div>
 <div class="lv-kpis">${kpi('Members',rows.length)}${kpi('Aaj ke target',`${RL.sum(rows.map(x=>x.todayT.length-x.pending.length))}/${RL.sum(rows.map(x=>x.todayT.length))}`)}${kpi('Aaj padhai (team)',RL.hm(RL.sum(rows.map(x=>x.study))))}${kpi('Missing reports (7 din)',RL.sum(rows.map(x=>x.missingReports.length)))}</div>
 ${table(['Member','Aaj target','Aaj padhai','7 din padhai','Score','Report aaj','Missing report'],sorted.map(x=>[x.name,`${x.todayT.length-x.pending.length}/${x.todayT.length}`,RL.hm(x.study),RL.hm(x.weekStudy),x.score==null?'-':x.score.toFixed(1),x.reportToday?.status||'Nahi',x.missingReports.length]),'Koi member nahi.')}
 ${sorted.map(x=>`<details data-id="${h(x.id)}" ${open.includes(String(x.id))?'open':''}><summary><b>${h(x.name)}</b> · strength ${x.good.length}, kami ${x.weak.length}</summary><div class="lv-cols">${list('lv-good','💪 Strength',x.good,'Abhi data kam hai')}${list('lv-weak','🛠️ Kami',x.weak,'Koi badi kami nahi')}${list('lv-next','👉 Captain guidance',x.actions,'Appreciate karein, sab theek hai')}</div></details>`).join('')}${err(rows[0]||{errors:[]})}`;
}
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
  for(let i=7;i>=1;i--){const {error}=await sb.rpc('rl_generate_accountability_alerts',{p_date:RL.day(-i)});if(error){log.push('Alert check nahi chala: '+error.message);break}ok++}
  if(ok===7){mark('alerts');log.push('Pichhle 7 din ka check ho gaya')}
 }
 if(!flag('brief')&&members().length){
  let bad=0;for(const m of members()){const {error}=await sb.rpc('rl_admin_generate_member_briefing',{p_member_id:m.id,p_date:today()});if(error)bad++}
  if(!bad){mark('brief');log.push('Aaj ki briefing sab members ke liye ban gayi')}else log.push(`${bad} member ki briefing nahi bani`);
 }
 const a=await sb.from('member_accountability_alerts').select('id,member_id,alert_type,reference_date,reference_key,status').neq('status','Resolved');
 if(a.error){log.push('Alerts load nahi hue');return log}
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
 if(n)log.push(`${n} purane alert apne aap Resolved hue (kaam ho chuka tha)`);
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

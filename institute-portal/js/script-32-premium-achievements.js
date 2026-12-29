/* class har 1 April ko apne aap badhti hai (base = session 2026-27) */
window.RL33_CLASS=id=>{
  const n=new Date(Date.now()+19800000),y=n.getUTCFullYear(),m=n.getUTCMonth()+1;
  const base={'RL33-M02':7,'RL33-M03':-1,'RL33-M08':11,'RL33-M09':7}[id]??12,l=base+(m<4?y-1:y)-2026;
  const sem=(l-13)*2+(m>=8?1:m<=3?2:0);
  const label=l===-2?'Nursery':l===-1?'LKG':l===0?'UKG':l<=12?'Class '+l:sem<1?'College Entry':sem>6?'Graduate':'BAPSH Sem '+sem;
  const g=l<0?[.75,9,54]:l===0?[1,12.5,75]:l<=8?[3,37.5,225]:l<=10?[3.5,43.75,262.5]:l===11?[4,50,300]:[5,62.5,375];
  return{level:l,label,g};
};
(()=>{
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const key=ms=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const nice=d=>new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'});
 const bar=p=>`<div class="pa-bar"><i style="width:${Math.min(100,Math.max(0,p))}%"></i></div>`;
 const P='#memberPortal #paDash';
 const css=document.createElement('style');css.textContent=`${P}{background:#fffdfb!important;border:1px solid #eadfe4;border-radius:20px;padding:14px;margin-top:12px;box-shadow:0 8px 28px rgba(74,21,51,.08)}
${P} :is(div,span,h4,b,strong,li,small,p,summary){color:#3b1630!important;-webkit-text-fill-color:#3b1630!important;opacity:1}
${P} h4{font:700 23px 'Cormorant Garamond',Georgia,serif;margin:26px 0 12px;padding-bottom:6px;border-bottom:1px solid #eadfe4}
${P} .pa-hero{display:flex;flex-wrap:wrap;align-items:center;gap:14px;padding:18px;border-radius:16px;background:linear-gradient(135deg,#3d0f2c,#6b1f42 60%,#9a6a3c)!important}
${P} .pa-hero :is(div,span,b,small){color:#fff!important;-webkit-text-fill-color:#fff!important}
${P} .pa-ring{width:88px;height:88px;border-radius:50%;display:grid;place-items:center;flex:none}
${P} .pa-ring div{width:72px;height:72px;border-radius:50%;background:#4a1533!important;display:grid;place-content:center;text-align:center;line-height:1.2}
${P} .pa-ring b{font-size:20px}${P} .pa-ring small{font-size:10px}
${P} .pa-name{flex:1;min-width:150px}${P} .pa-eye{font-size:11px;font-weight:800;letter-spacing:.2em}
${P} .pa-title{font:700 34px/1.2 'Cormorant Garamond',Georgia,serif}
${P} .pa-streak{padding:8px 18px;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.1);text-align:center}
${P} .pa-streak b{display:block;font-size:24px}
@media(max-width:600px){${P} .pa-streak{width:100%}}
${P} .pa-note{font-size:12px;margin:14px 2px 8px}
${P} .pa-chips{display:flex;flex-wrap:wrap;gap:8px}
${P} .pa-chip{font-size:13px;padding:5px 12px;border-radius:99px;background:#fbf5f3!important;border:1px solid #eadfe4}
${P} details{margin-top:12px;font-size:13px;line-height:1.7;background:#f8f4f6;border-radius:12px;padding:10px 14px}
${P} summary{cursor:pointer;font-weight:800}
${P} .pa-tabs{display:flex;gap:4px;margin:16px 0 14px;padding:5px;background:#f4e9ee!important;border-radius:14px}
${P} .pa-tabs button{flex:1;min-height:44px;border:0;border-radius:10px;padding:8px 4px;background:transparent!important;color:#6f4a60!important;-webkit-text-fill-color:#6f4a60!important;font-weight:800;cursor:pointer}
${P} .pa-tabs button[aria-pressed=true]{background:#4a1533!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
${P} .pa-mile{margin-bottom:10px;font-weight:800}
${P} .pa-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:12px}
@media(min-width:600px){${P} :is(.pa-grid[data-n="4"],.pa-two){grid-template-columns:repeat(2,minmax(0,1fr))}}
${P} .pa-c{display:flex;flex-direction:column;gap:6px;background:#fff!important;border:1px solid #eadfe4;border-top:4px solid #cbbcc4;border-radius:16px;padding:14px;font-size:14px;line-height:1.5}
${P} .pa-c b{font-size:18px}
${P} .pa-won{background:#fffaf0!important;border-color:#ecd9ae;border-top-color:#b98a3c}
${P} .pa-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
${P} .pa-icon{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:22px;background:#f7edf1!important}
${P} .pa-tag{font-size:11px;font-weight:800;padding:4px 10px;border-radius:99px;background:#f1ecef!important}
${P} .pa-won .pa-tag{background:#1f8a55!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
${P} .pa-rule{flex:1;font-size:13px;color:#6f6570!important;-webkit-text-fill-color:#6f6570!important}
${P} .pa-val{font-weight:800}
${P} .pa-c small{border-top:1px solid #eadfe4;padding-top:8px;font-size:12px}
${P} .pa-royal{border-top-color:#8a2a52;background:#fbf6f4!important}
${P} .pa-row{border-top-width:1px;margin-bottom:8px}
${P} .pa-row .pa-top b{white-space:nowrap}
${P} [hidden]{display:none!important}
${P} .pa-bar{height:8px;background:#eeeaec!important;border-radius:8px;overflow:hidden}${P} .pa-bar i{display:block;height:100%;background:linear-gradient(90deg,#1b834c,#4fbd7a)}
${P} ul{margin:4px 0 0;padding-left:20px}

${P}{background:radial-gradient(500px at 0 0,#6d1b6f,transparent),radial-gradient(600px at 100% 40%,#123a7a,transparent),#140a2b!important;border:2px solid #f5c95c;-webkit-print-color-adjust:exact;print-color-adjust:exact}
${P} *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
${P} :is(div,span,b,strong,li,small,p,summary){color:#fff!important;-webkit-text-fill-color:#fff!important}
${P} h4{color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important;border-color:rgba(255,227,154,.35)}
${P} .pa-hero{background:linear-gradient(120deg,#7c3aed,#db2777 55%,#f59e0b)!important;border:2px solid #ffe39a}
${P} .pa-ring div{background:#2a1052!important}
${P} .pa-chip,${P} details{background:rgba(255,255,255,.1)!important;border-color:rgba(255,255,255,.25)}
${P} .pa-tabs{background:rgba(255,255,255,.1)!important}
${P} .pa-tabs button{color:#fff!important;-webkit-text-fill-color:#fff!important}
${P} .pa-tabs button[aria-pressed=true]{background:linear-gradient(90deg,#ffe9a8,#f5b942)!important;color:#2a1052!important;-webkit-text-fill-color:#2a1052!important}
${P} .pa-c{background:linear-gradient(145deg,var(--a,#3b2168),var(--b,#1d1140))!important;border:1px solid rgba(255,255,255,.28)}
${P} .pa-won{border:2px solid #ffe39a}
${P} .pa-royal{border:2px solid #ffe39a;box-shadow:inset 0 0 0 3px rgba(20,10,43,.6),inset 0 0 0 4px rgba(255,227,154,.55);padding:18px}
${P} .pa-icon,${P} .pa-tag{background:rgba(255,255,255,.18)!important}
${P} .pa-won .pa-tag{background:#ffe39a!important;color:#3a1a00!important;-webkit-text-fill-color:#3a1a00!important}
${P} .pa-rule{color:#efe6ff!important;-webkit-text-fill-color:#efe6ff!important}
${P} .pa-c small{border-color:rgba(255,255,255,.25)}
${P} .pa-bar{background:rgba(255,255,255,.22)!important}${P} .pa-bar i{background:linear-gradient(90deg,#fff3bf,#ffc83d)}
${P} .pa-print{width:100%;margin-top:14px;min-height:46px;border:0;border-radius:40px;background:linear-gradient(90deg,#ffe9a8,#f5b942)!important;color:#2a1052!important;-webkit-text-fill-color:#2a1052!important;font-weight:800;cursor:pointer}
#memberPersonalIntelligence .rl33-pi-accordion-body>h3[hidden]{display:none!important}`;
 /* website theme: maroon, gold, cream */
 const Q='html body #memberPortal #paDash:not(#z1):not(#z2)';
 css.textContent+=`
${Q}{background:#fffaf5!important;border:1px solid #e6cfa0!important}
${Q} :is(div,span,b,strong,li,small,p,summary){color:#3d1530!important;-webkit-text-fill-color:#3d1530!important}
${Q} h4{color:#641d38!important;-webkit-text-fill-color:#641d38!important;border-color:#e6cfa0!important}
${Q} .pa-hero{background:linear-gradient(135deg,#3d0f2c,#6b1f42 62%,#9a6b3f)!important;border:2px solid #e8c57e!important}
${Q} .pa-hero :is(div,span,b,small){color:#fff!important;-webkit-text-fill-color:#fff!important}
${Q} .pa-ring div{background:#4a1230!important}
${Q} :is(.pa-chip,details){background:#fff!important;border:1px solid #ead9c4!important}
${Q} .pa-tabs{background:#f4e9ea!important}
${Q} .pa-tabs button{color:#6b1f42!important;-webkit-text-fill-color:#6b1f42!important;font-size:14px}
${Q} .pa-tabs button[aria-pressed=true]{background:#6b1f42!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
${Q} .pa-c{background:#fff!important;border:1px solid #ead9c4!important;border-top:4px solid #6b1f42!important;box-shadow:0 6px 16px rgba(74,21,51,.08)!important}
${Q} .pa-c.pa-won{background:linear-gradient(180deg,#fff3cf,#fffdf6)!important;border:2px solid #c99b45!important}
${Q} .pa-c.pa-royal{background:linear-gradient(180deg,#fff3cf,#fff)!important;border:2px solid #c99b45!important;box-shadow:none!important}
${Q} :is(.pa-icon,.pa-tag){background:#f7edf1!important}
${Q} .pa-won .pa-tag{background:#1f7a4d!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
${Q} .pa-rule{color:#6f5361!important;-webkit-text-fill-color:#6f5361!important}
${Q} .pa-bar{background:#f1e6e8!important}
${Q} .pa-bar i{background:linear-gradient(90deg,#6b1f42,#c99b45)!important}
${Q} .pa-print{background:#6b1f42!important;color:#ffe7b0!important;-webkit-text-fill-color:#ffe7b0!important}`;
 document.head.appendChild(css);
 let last=0,busy=false,who=null,tab=0;
 function printBox(box){
  const w=window.open('','_blank');
  if(!w){alert('Allow pop-ups to print');return}
  const c=box.cloneNode(true);
  c.querySelectorAll('.pa-print,.pa-tabs,details').forEach(x=>x.remove());
  c.querySelectorAll('[data-p]').forEach((x,i)=>{x.hidden=false;x.insertAdjacentHTML('afterbegin',`<h4>${['☀️ Daily','⚔️ 15 Days','👑 90 Days'][i]}</h4>`)});
  const name=box.ownerDocument.title;
  w.document.write(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${h(name)} - Samman</title><style>${css.textContent}
  @page{size:A4;margin:0}
  *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  html,body{margin:0;background:#fffaf5;font-family:system-ui,sans-serif}
  .bg{position:fixed;inset:0;background:#fffaf5;z-index:-1}
  table{width:100%;border-collapse:collapse}td{padding:0 8mm}.gap{height:9mm}
  #memberPortal #paDash{background:#fffaf5!important;border:0;box-shadow:none;margin:0;padding:0}
  #memberPortal #paDash .pa-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  #memberPortal #paDash :is(.pa-c,.pa-hero,.pa-chips){break-inside:avoid;box-shadow:none}
  #memberPortal #paDash h4{break-after:avoid}
  #memberPortal #paDash [data-p]{break-inside:avoid}
  </style><div class="bg"></div><table><thead><tr><td class="gap"></td></tr></thead><tbody><tr><td><div id="memberPortal">${c.outerHTML}</div></td></tr></tbody><tfoot><tr><td class="gap"></td></tr></tfoot></table>`);
  w.document.close();
  setTimeout(()=>{w.focus();w.print()},600);
 }
 async function render(){
  const anchor=document.getElementById('rl33PiAchievementProgress');
  if(!anchor||!currentMember||busy)return;
  if(document.getElementById('paDash')&&who===currentMember&&Date.now()-last<60000)return;
  busy=true;
  try{
   const id=currentMember,today=key(Date.now()),ago=n=>key(Date.now()-n*864e5);
   const q=(t,c)=>sb.from(t).select(c).eq('member_id',id);
   const res=await Promise.all([
    q('member_targets','execution_status,target_date').gte('target_date',ago(89)),
    q('member_study_sessions','session_date,started_at,ended_at,paused_seconds,planned_minutes,status').eq('status','completed').gte('session_date',ago(89)),
    q('member_tests','subject,test_name,marks_obtained,total_marks,test_date').order('test_date',{ascending:false}),
    q('member_exam_schedules','test_name,subject,exam_date').eq('is_published',true).gte('exam_date',today),
    q('member_school_exams','exam_name,subject_name,exam_date').eq('is_published',true).gte('exam_date',today),
    q('member_daily_reports','report_date,status,revision_done,english_practice,screen_minutes,study_minutes,target_status').gte('report_date',ago(89))]);
   const bad=res.find(r=>r.error);if(bad)throw bad.error;
   const [targets,sessions,testsRaw,ex1,ex2,reports]=res.map(r=>r.data||[]);
   const within=(d,a,b)=>d>=ago(b)&&d<=ago(a);
   const hrs=x=>Math.min(Math.max(0,(new Date(x.ended_at)-new Date(x.started_at))/1000-(x.paused_seconds||0)),(x.planned_minutes||1440)*60)/3600;
   const dayH={},repH={};sessions.forEach(x=>dayH[x.session_date]=(dayH[x.session_date]||0)+hrs(x));
   reports.forEach(r=>{if(r.status==='Approved'&&String(r.target_status||'').toLowerCase()!=='holiday')repH[r.report_date]=Math.max(repH[r.report_date]||0,Number(r.study_minutes||0)/60)});
   Object.entries(repH).forEach(([d,v])=>dayH[d]=Math.max(dayH[d]||0,v));
   const study=(a,b)=>Object.keys(dayH).filter(d=>within(d,a,b)).reduce((s,d)=>s+dayH[d],0);
   const tg=(a,b)=>{const l=targets.filter(t=>within(t.target_date,a,b)&&t.execution_status!=='Cancelled'),done=l.filter(t=>t.execution_status==='Completed').length;return{n:l.length,done,days:new Set(l.map(t=>t.target_date)).size,p:l.length?Math.round(done/l.length*100):0}};
   const holiday=r=>String(r.target_status||'').toLowerCase()==='holiday';
   const ok=reports.filter(r=>r.status==='Approved'&&!holiday(r));
   const rdays=n=>new Set(ok.filter(r=>within(r.report_date,0,n-1)).map(r=>r.report_date)).size;
   const tests=testsRaw.filter(t=>t.total_marks>0).map(t=>({...t,p:Math.round(t.marks_obtained/t.total_marks*100)}));
   const recent=tests.filter(t=>within(t.test_date,0,89)),avg=recent.length?Math.round(recent.reduce((s,t)=>s+t.p,0)/recent.length):0;
   const d0=tg(0,0),d15=tg(0,14),prev15=tg(15,29),d90=tg(0,89),today_h=study(0,0),r0=ok.find(r=>r.report_date===today);
   const screen=r0&&r0.screen_minutes!=null?Number(r0.screen_minutes):null;
   const sr=await sb.rpc('rl33_streaks'),sk=(sr.data||[]).find(x=>x.member_id===id);
   const streak=sk?sk.current_streak:'—',best=sk?sk.best_streak:'—';
   /* [icon, naam, shart, mila?, progress %, abhi] */
   const num=(icon,name,rule,val,goal,unit,extra=true)=>[icon,name,rule,extra&&val>=goal,val/goal*100,`${Math.floor(val*10)/10} / ${goal} ${unit}`];
   const yes=(icon,name,rule,v)=>[icon,name,rule,!!v,v?100:0,v?'Done':r0?'Not done today':'Awaiting report approval'];
   const gain=d15.p-prev15.p;
   /* class goal: [din ke, 15 din ke, 90 din ke ghante] */
   const G=window.RL33_CLASS(id).g;
   const groups=[
    ['☀️ Daily',[
     ['🔥','Sankalp','All of today’s targets',d0.n>0&&d0.done===d0.n,d0.p,d0.n?`${d0.done} / ${d0.n} targets`:'No target today'],
     num('📚','Gyan Deepak',`${G[0]<1?'45 minutes':G[0]+' hours'} in a day (timer or report, whichever is higher)`,today_h,G[0],'hours'),
     yes('🔁','Smriti Veer','Revision',r0&&r0.revision_done),
     yes('🗣️','Vani Veer','English practice',r0&&r0.english_practice),
     ['🏹','Ekagra','Screen time up to 2 hours',screen!==null&&screen<=120,screen!==null&&screen<=120?100:0,screen===null?'Awaiting report approval':`${(screen/60).toFixed(1)} hours screen`]]],
    ['⚔️ 15 Days',[
     num('🛡️','Shoorveer',`85% targets done + targets on 10 days (now ${d15.days})`,d15.p,85,'%',d15.days>=10),
     num('⏳','Tapasvi',`${G[1]} study hours`,study(0,14),G[1],'hours'),
     num('📜','Niyam Rakshak','12 days of reports',rdays(15),12,'days'),
     ['🌅','Shreya Sahas','Targets 10% better than the previous 15 days, or 90%+ in both',prev15.n>0&&d15.n>0&&(gain>=10||(d15.p>=90&&prev15.p>=90)),prev15.n?gain*10:0,prev15.n?`${gain>0?'+':''}${gain}% change`:'No earlier record']]],
    ['👑 90 Days',[
     num('☸️','Sudarshan Samman',`90% targets done + targets on 60 days (now ${d90.days})`,d90.p,90,'%',d90.days>=60),
     num('🏔️','Maharathi',`${G[2]} study hours`,study(0,89),G[2],'hours'),
     num('🎓','Vidya Shiromani','85% test average (at least 3 tests)',avg,85,'%',recent.length>=3),
     num('🛡️','Param Shoorveer','80 days of reports',rdays(90),80,'days')]]];
   const count=g=>g[1].filter(a=>a[3]).length,won=groups.reduce((s,g)=>s+count(g),0);
   const aw=await sb.rpc('rl33_sync_awards',{p_member_id:String(id)});
   const got=Object.fromEntries((aw.data||[]).map(x=>[x.k,x]));
   const times=n=>aw.error?'Count not connected yet':got[n]?`🏅 × ${got[n].times} · last ${nice(got[n].last_on)}`:'🏅 × 0';
   const title=won>=12?'RL-33 Ratna':won>=9?'Maharathi':won>=6?'Shoorveer':won>=3?'Veer':'Sadhak';
   const COL={Sankalp:['#e11d48','#5b0f33'],'Gyan Deepak':['#2563eb','#1e1b6b'],'Smriti Veer':['#7c3aed','#2e1065'],'Vani Veer':['#0891b2','#123a5c'],Ekagra:['#65a30d','#1f3d14'],Shoorveer:['#2563eb','#1e1b6b'],Tapasvi:['#ea580c','#6b1230'],'Niyam Rakshak':['#059669','#064e4a'],'Shreya Sahas':['#c026d3','#3b1266'],'Sudarshan Samman':['#4f46e5','#211a5e'],Maharathi:['#0f766e','#0b2f4a'],'Vidya Shiromani':['#b45309','#4a1033'],'Param Shoorveer':['#be123c','#3f0d2b']};
   const card=a=>`<div class="pa-c${a[3]?' pa-won':''}" style="--a:${COL[a[1]][0]};--b:${COL[a[1]][1]}"><div class="pa-top"><span class="pa-icon">${a[0]}</span><span class="pa-tag">${a[3]?'✓ Earned':'🔒 Pending'}</span></div><b>${a[1]}</b><div class="pa-rule">${a[2]}</div>${bar(a[4])}<div class="pa-val">${a[5]}</div><small>${times(a[1])}</small></div>`;
   const exams=[...ex1.map(e=>({n:e.test_name,s:e.subject,d:e.exam_date})),...ex2.map(e=>({n:e.exam_name,s:e.subject_name,d:e.exam_date}))].sort((a,b)=>a.d.localeCompare(b.d));
   const norm=s=>String(s||'').trim().toLowerCase();
   const plan=e=>{const days=Math.round((new Date(e.d)-new Date(today))/864e5),old=tests.find(t=>norm(t.subject)===norm(e.s));
    const goal=old?Math.min(100,old.p+(old.p<60?15:old.p<85?8:3)):75;
    const steps=days<=1?['Revise short notes and formulae','No new topics; sleep on time']:days<=4?['One full revision daily','One timed sample paper','Note your mistakes separately']:['Split the syllabus across the days','A practice test every 2 days','Revision only in the last 3 days'];
    return `<div class="pa-c" style="margin-bottom:10px"><strong>${h(e.s)} · ${h(e.n)}</strong><div>${nice(e.d)} · ${days===0?'Today':days+' days left'}</div><div>${old?`Last score ${old.p}% → `:''}Goal ${goal}%</div><ul>${steps.map(s=>`<li>${s}</li>`).join('')}</ul></div>`};
   let box=document.getElementById('paDash');if(!box){box=document.createElement('div');box.id='paDash';anchor.parentElement.appendChild(box);}
   anchor.style.display='none';
   box.innerHTML=`<div class="pa-hero"><div class="pa-ring" style="background:conic-gradient(#f5d58a ${won/13*100}%,rgba(255,255,255,.2) 0)"><div><b>${won}/13</b><small>awards</small></div></div><div class="pa-name"><div class="pa-eye">✦ RL-33 SAMMAN ✦</div><div class="pa-title">👑 ${title}</div></div><div class="pa-streak"><b>🔥 ${streak}</b><small>day streak · best ${best}</small></div></div>
   <button type="button" class="pa-print">🖨️ Print / Save PDF</button>
   <div class="pa-note">Since June 2026</div><div class="pa-chips">${aw.error?'<span class="pa-chip">SQL setup pending</span>':(aw.data||[]).map(x=>`<span class="pa-chip">${h(x.k)} <b>×${x.times}</b></span>`).join('')||'<span class="pa-chip">No awards recorded yet</span>'}</div>
   <details><summary>How is this counted?</summary>Daily: today · 15 Days: last 15 days · 90 Days: last 90 days.<br>Awards x / 13: awards whose condition is currently met.<br>Title: 0–2 Sadhak, 3–5 Veer, 6–8 Shoorveer, 9–11 Maharathi, 12–13 RL-33 Ratna.<br>Streak: consecutive days since 1 June 2026 with a score of 80 or more (Study 45, Targets 40, Routine 10: revision, English, screen up to 2 hours; Streak 5: 1 mark per streak day, up to 5). Holidays and pending reports pause the streak.</details>
   <div class="pa-tabs">${groups.map((g,i)=>`<button type="button" data-t="${i}" aria-pressed="${i===tab}">${g[0]}</button>`).join('')}</div>
   ${groups.map((g,i)=>`<div data-p="${i}"${i===tab?'':' hidden'}><div class="pa-mile">Earned: ${count(g)} / ${g[1].length}</div><div class="pa-grid" data-n="${g[1].length}">${g[1].map(card).join('')}</div></div>`).join('')}
   <h4>🏛️ SHAHI SAMMAN</h4><div class="pa-grid pa-two"><div class="pa-c pa-royal" style="--a:#92650f;--b:#4a1033"><b>👑 Lakshmi Chaturdarsh</b><div>The best in study, character, kindness and service. Awarded by the Captain.<br><br>2025: Priya Gupta · Shreya<br>2026: Priya Gupta · Anshika</div></div><div class="pa-c pa-royal" style="--a:#0e7490;--b:#2a1052"><b>🌟 Pranshi Netritva</b><div>Responsibility and helping everyone. Awarded by the Captain.</div></div></div>
   <h4>📝 PAST RESULTS</h4>${tests.slice(0,5).map(t=>`<div class="pa-c pa-row"><div class="pa-top"><div><strong>${h(t.subject)}</strong><div class="pa-rule">${h(t.test_name)} · ${nice(t.test_date)}</div></div><b>${t.marks_obtained}/${t.total_marks} (${t.p}%)</b></div>${bar(t.p)}</div>`).join('')||'<div class="pa-c">No results recorded yet.</div>'}
   <h4>🎓 EXAM PLAN</h4>${exams.slice(0,4).map(plan).join('')||'<div class="pa-c">No upcoming published exams.</div>'}`;
   box.onclick=e=>{if(e.target.closest('.pa-print'))return printBox(box);const b=e.target.closest('[data-t]');if(!b)return;tab=+b.dataset.t;box.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));box.querySelectorAll('[data-p]').forEach(x=>x.hidden=+x.dataset.p!==tab)};
   who=id;last=Date.now();
  }catch(e){console.warn('Premium achievements:',e)}finally{busy=false}
 }
 setInterval(render,3000);
})();

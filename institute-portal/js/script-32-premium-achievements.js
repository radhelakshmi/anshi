(()=>{
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const key=ms=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const nice=d=>new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'});
 const bar=p=>`<div class="pa-bar"><i style="width:${Math.min(100,Math.max(0,p))}%"></i></div>`;
 const P='#memberPortal #paDash';
 const css=document.createElement('style');css.textContent=`${P}{background:linear-gradient(165deg,#2a0a1f,#541a39 60%,#3a0f2b);border:2px solid #c9a45c;box-shadow:inset 0 0 0 4px #2a0a1f,inset 0 0 0 5px rgba(201,164,92,.5);border-radius:20px;padding:16px;margin-top:12px}
${P} :is(div,span,h4,b,strong,li,small){color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1}
${P} :is(h4,.pa-gold,.pa-c b,.pa-title){color:#ffd98a!important;-webkit-text-fill-color:#ffd98a!important}
${P} h4{font-family:'Cormorant Garamond',Georgia,serif;font-size:20px;margin:22px 0 10px;padding-bottom:6px;border-bottom:1px solid rgba(255,217,138,.35);letter-spacing:.05em}
${P} .pa-hero{text-align:center;padding:8px 0}${P} .pa-title{font:700 30px 'Cormorant Garamond',Georgia,serif}
${P} .pa-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:600px){${P} .pa-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
${P} .pa-c{background:rgba(255,255,255,.08);border:1px solid rgba(255,217,138,.35);border-radius:14px;padding:12px;font-size:14px;line-height:1.5}
${P} .pa-c b{display:block;font-size:19px}
${P} .pa-won{border:2px solid #ffd98a;background:linear-gradient(160deg,rgba(255,217,138,.25),rgba(255,255,255,.07))}
${P} .pa-tabs{display:flex;gap:6px;margin:14px 0 10px}
${P} .pa-tabs button{flex:1;border:1px solid #c9a45c;border-radius:30px;padding:10px 4px;background:transparent;color:#ffd98a!important;-webkit-text-fill-color:#ffd98a!important;font-weight:800;cursor:pointer}
${P} .pa-tabs button[aria-pressed=true]{background:#ffd98a;color:#3a0f2b!important;-webkit-text-fill-color:#3a0f2b!important}
${P} [hidden]{display:none!important}
${P} .pa-bar{height:8px;background:rgba(255,255,255,.2);border-radius:8px;margin:8px 0 4px;overflow:hidden}${P} .pa-bar i{display:block;height:100%;background:#ffd98a}
${P} ul{margin:8px 0 0;padding-left:20px}
#memberPersonalIntelligence .rl33-pi-accordion-body>h3[hidden]{display:none!important}`;
 document.head.appendChild(css);
 let last=0,busy=false,who=null,tab=0;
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
    q('member_daily_reports','report_date,status,revision_done,english_practice,screen_minutes,target_status').gte('report_date',ago(89))]);
   const bad=res.find(r=>r.error);if(bad)throw bad.error;
   const [targets,sessions,testsRaw,ex1,ex2,reports]=res.map(r=>r.data||[]);
   const within=(d,a,b)=>d>=ago(b)&&d<=ago(a);
   const hrs=x=>Math.min(Math.max(0,(new Date(x.ended_at)-new Date(x.started_at))/1000-(x.paused_seconds||0)),(x.planned_minutes||1440)*60)/3600;
   const study=(a,b)=>sessions.filter(x=>within(x.session_date,a,b)).reduce((s,x)=>s+hrs(x),0);
   const tg=(a,b)=>{const l=targets.filter(t=>within(t.target_date,a,b)&&t.execution_status!=='Cancelled'),done=l.filter(t=>t.execution_status==='Completed').length;return{n:l.length,done,days:new Set(l.map(t=>t.target_date)).size,p:l.length?Math.round(done/l.length*100):0}};
   const holiday=r=>String(r.target_status||'').toLowerCase()==='holiday';
   const ok=reports.filter(r=>r.status==='Approved'&&!holiday(r));
   const rdays=n=>new Set(ok.filter(r=>within(r.report_date,0,n-1)).map(r=>r.report_date)).size;
   const tests=testsRaw.filter(t=>t.total_marks>0).map(t=>({...t,p:Math.round(t.marks_obtained/t.total_marks*100)}));
   const recent=tests.filter(t=>within(t.test_date,0,89)),avg=recent.length?Math.round(recent.reduce((s,t)=>s+t.p,0)/recent.length):0;
   const d0=tg(0,0),d15=tg(0,14),prev15=tg(15,29),d90=tg(0,89),today_h=study(0,0),r0=ok.find(r=>r.report_date===today);
   const screen=r0&&r0.screen_minutes!=null?Number(r0.screen_minutes):null;
   let streak=0;for(let i=0;i<90;i++){const d=ago(i),r=reports.find(x=>x.report_date===d);if(r&&r.status==='Approved'&&!holiday(r))streak++;else if(i===0||(r&&(holiday(r)||r.status==='Submitted')))continue;else break}
   /* [icon, naam, shart, mila?, progress %, abhi] */
   const num=(icon,name,rule,val,goal,unit,extra=true)=>[icon,name,rule,extra&&val>=goal,val/goal*100,`${Math.floor(val*10)/10} / ${goal} ${unit}`];
   const yes=(icon,name,rule,v)=>[icon,name,rule,!!v,v?100:0,v?'Ho gaya':r0?'Aaj nahi hua':'Report approval ka intezaar'];
   const gain=d15.p-prev15.p;
   const groups=[
    ['☀️ Daily',[
     ['🔥','Sankalp','Aaj ke sab targets',d0.n>0&&d0.done===d0.n,d0.p,d0.n?`${d0.done} / ${d0.n} targets`:'Aaj target nahi mila'],
     num('📚','Gyan Deepak','4 ghante padhai',today_h,4,'ghante'),
     yes('🔁','Smriti Veer','Revision',r0&&r0.revision_done),
     yes('🗣️','Vani Veer','English practice',r0&&r0.english_practice),
     ['🏹','Ekagra','Screen time 2 ghante tak',screen!==null&&screen<=120,screen!==null&&screen<=120?100:0,screen===null?'Report approval ka intezaar':`${(screen/60).toFixed(1)} ghante screen`]]],
    ['⚔️ 15 Days',[
     num('🛡️','Shoorveer','85% targets (kam se kam 10 din ke)',d15.p,85,'%',d15.days>=10),
     num('⏳','Tapasvi','50 ghante padhai',study(0,14),50,'ghante'),
     num('📜','Niyam Rakshak','12 din report',rdays(15),12,'din'),
     ['🌅','Shreya Sahas','Pichhle 15 din se 10% behtar targets',prev15.n>0&&d15.n>0&&gain>=10,prev15.n?gain*10:0,prev15.n?`${gain>0?'+':''}${gain}% badlav`:'Purana record nahi']]],
    ['👑 90 Days',[
     num('☸️','Sudarshan Samman','90% targets (kam se kam 60 din ke)',d90.p,90,'%',d90.days>=60),
     num('🏔️','Maharathi','300 ghante padhai',study(0,89),300,'ghante'),
     num('🎓','Vidya Shiromani','85% test average (kam se kam 3 test)',avg,85,'%',recent.length>=3),
     num('🛡️','Param Shoorveer','80 din report',rdays(90),80,'din')]]];
   const count=g=>g[1].filter(a=>a[3]).length,won=groups.reduce((s,g)=>s+count(g),0);
   const aw=await sb.rpc('rl33_sync_awards',{p_member_id:String(id)});
   const got=Object.fromEntries((aw.data||[]).map(x=>[x.k,x]));
   const times=n=>aw.error?'Ginti abhi connect nahi hui':got[n]?`🏅 × ${got[n].times} · aakhri ${nice(got[n].last_on)}`:'🏅 × 0';
   const title=won>=12?'RL-33 Ratna':won>=9?'Maharathi':won>=6?'Shoorveer':won>=3?'Veer':'Sadhak';
   const card=a=>`<div class="pa-c${a[3]?' pa-won':''}"><b>${a[0]} ${a[1]}</b><div>${a[2]}</div>${bar(a[4])}<div class="pa-gold">${a[5]}</div><div>${a[3]?'✅ Abhi mila hua':'🔒 Abhi baaki'}</div><small>${times(a[1])}</small></div>`;
   const exams=[...ex1.map(e=>({n:e.test_name,s:e.subject,d:e.exam_date})),...ex2.map(e=>({n:e.exam_name,s:e.subject_name,d:e.exam_date}))].sort((a,b)=>a.d.localeCompare(b.d));
   const norm=s=>String(s||'').trim().toLowerCase();
   const plan=e=>{const days=Math.round((new Date(e.d)-new Date(today))/864e5),old=tests.find(t=>norm(t.subject)===norm(e.s));
    const goal=old?Math.min(100,old.p+(old.p<60?15:old.p<85?8:3)):75;
    const steps=days<=1?['Short notes aur formulae/points dohrao','Naya topic mat uthao, time par so jao']:days<=4?['Roz ek full revision','Ek sample paper time lagakar','Galtiyan alag likho']:['Syllabus ko dino me baanto','Har 2 din me ek practice test','Aakhri 3 din sirf revision'];
    return `<div class="pa-c" style="margin-bottom:10px"><strong>${h(e.s)} · ${h(e.n)}</strong><div>${nice(e.d)} · ${days===0?'Aaj':days+' din baaki'}</div><div>${old?`Pichhla score ${old.p}% → `:''}Goal ${goal}%</div><ul>${steps.map(s=>`<li>${s}</li>`).join('')}</ul></div>`};
   let box=document.getElementById('paDash');if(!box){box=document.createElement('div');box.id='paDash';anchor.parentElement.appendChild(box);}
   anchor.style.display='none';
   box.innerHTML=`<div class="pa-hero"><div class="pa-gold">✦ RL-33 SAMMAN ✦</div><div class="pa-title">👑 ${title}</div><div>Abhi ke awards: ${won} / 13 · 🔥 Report streak: ${streak} din</div></div>
   <div class="pa-c" style="margin-top:10px"><div class="pa-gold">June 2026 se ab tak</div>${aw.error?'SQL setup baaki hai':(aw.data||[]).map(x=>`${h(x.k)} × ${x.times}`).join(' · ')||'Abhi koi award darj nahi'}</div>
   <div class="pa-tabs">${groups.map((g,i)=>`<button type="button" data-t="${i}" aria-pressed="${i===tab}">${g[0]}</button>`).join('')}</div>
   ${groups.map((g,i)=>`<div data-p="${i}"${i===tab?'':' hidden'}><div class="pa-gold" style="margin-bottom:8px;font-weight:800">Mile: ${count(g)} / ${g[1].length}</div><div class="pa-grid">${g[1].map(card).join('')}</div></div>`).join('')}
   <h4>🏛️ SHAHI SAMMAN</h4><div class="pa-grid"><div class="pa-c"><b>👑 Lakshmi Chaturdarsh</b><div>Sarvashreshtha: padhai, charitra, daya aur seva. Captain dwara.</div></div><div class="pa-c"><b>🌟 Pranshi Netritva</b><div>Zimmedari aur sabki madad. Captain dwara.</div></div></div>
   <h4>📝 PICHHLE RESULTS</h4>${tests.slice(0,5).map(t=>`<div class="pa-c" style="margin-bottom:8px">${h(t.subject)} · ${h(t.test_name)} · ${nice(t.test_date)}<b>${t.marks_obtained}/${t.total_marks} (${t.p}%)</b>${bar(t.p)}</div>`).join('')||'<div class="pa-c">Abhi koi result record nahi hai.</div>'}
   <h4>🎓 EXAM PLAN</h4>${exams.slice(0,4).map(plan).join('')||'<div class="pa-c">Koi published exam aane wala nahi hai.</div>'}`;
   box.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tab=+b.dataset.t;box.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));box.querySelectorAll('[data-p]').forEach(x=>x.hidden=+x.dataset.p!==tab)};
   who=id;last=Date.now();
  }catch(e){console.warn('Premium achievements:',e)}finally{busy=false}
 }
 setInterval(render,3000);
})();

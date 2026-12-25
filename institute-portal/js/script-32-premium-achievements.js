(()=>{
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const key=ms=>new Date(ms).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const nice=d=>new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'});
 const bar=p=>`<div class="pa-bar"><i style="width:${Math.min(100,Math.max(0,p))}%"></i></div>`;
 const css=document.createElement('style');css.textContent=`#paDash{background:linear-gradient(160deg,#3b1028,#6a2145);border-radius:18px;padding:14px;color:#fff;margin-top:12px}
#memberPortal #paDash :is(h4,b,strong,div,li){color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1}
#memberPortal #paDash h4{color:#ffd98a!important;-webkit-text-fill-color:#ffd98a!important;font-size:18px;margin:22px 0 10px;padding-bottom:6px;border-bottom:1px solid rgba(255,217,138,.35);letter-spacing:.04em}
#paDash .pa-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:600px){#paDash .pa-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
#paDash .pa-c{background:rgba(255,255,255,.1);border:1px solid rgba(255,217,138,.4);border-radius:14px;padding:12px;font-size:15px;line-height:1.5}
#memberPortal #paDash .pa-c b{display:block;font-size:24px;margin-top:4px;color:#ffe7b0!important;-webkit-text-fill-color:#ffe7b0!important}
#paDash .pa-badge{display:flex;align-items:center;gap:8px;font-weight:700}
#paDash .pa-locked{border-style:dashed;background:transparent}
#memberPortal #paDash .pa-locked{color:#d9c3cf!important;-webkit-text-fill-color:#d9c3cf!important}
#paDash ul{margin:8px 0 0;padding-left:20px}
#paDash .pa-bar{height:8px;background:rgba(255,255,255,.2);border-radius:8px;margin-top:8px;overflow:hidden}#paDash .pa-bar i{display:block;height:100%;background:#ffd98a}
#memberPortal #paDash .pa-imp{margin-top:16px;background:#fff4d6;color:#4a2a00!important;-webkit-text-fill-color:#4a2a00!important;border-left:6px solid #d99a1b;border-radius:10px;padding:12px;font-weight:700}
#memberPersonalIntelligence .rl33-pi-accordion-body>h3[hidden]{display:none!important}`;
 document.head.appendChild(css);
 let last=0,busy=false,who=null;
 async function render(){
  const anchor=document.getElementById('rl33PiAchievementProgress');
  if(!anchor||!currentMember||busy)return;
  if(document.getElementById('paDash')&&who===currentMember&&Date.now()-last<60000)return;
  busy=true;
  try{
   const id=currentMember,today=key(Date.now()),ago=n=>key(Date.now()-n*864e5);
   const q=(t,c)=>sb.from(t).select(c).eq('member_id',id);
   const res=await Promise.all([
    q('member_targets','execution_status,target_date'),
    q('member_study_sessions','session_date,started_at,ended_at,paused_seconds,planned_minutes,status').eq('status','completed'),
    q('member_tests','subject,test_name,marks_obtained,total_marks,test_date').order('test_date',{ascending:false}),
    q('member_exam_schedules','test_name,subject,exam_date').eq('is_published',true).gte('exam_date',today),
    q('member_school_exams','exam_name,subject_name,exam_date').eq('is_published',true).gte('exam_date',today),
    q('member_daily_reports','report_date,revision_done,english_practice').gte('report_date',ago(6))]);
   const bad=res.find(r=>r.error);if(bad)throw bad.error;
   const [targets,sessions,testsRaw,ex1,ex2,reports]=res.map(r=>r.data||[]);
   const hrs=x=>Math.min(Math.max(0,(new Date(x.ended_at)-new Date(x.started_at))/1000-(x.paused_seconds||0)),(x.planned_minutes||1440)*60)/3600;
   const study=(a,b)=>sessions.filter(x=>x.session_date>=ago(b)&&x.session_date<=ago(a)).reduce((s,x)=>s+hrs(x),0);
   const due=targets.filter(t=>t.target_date<=today&&t.execution_status!=='Cancelled');
   const rate=list=>list.length?Math.round(list.filter(t=>t.execution_status==='Completed').length/list.length*100):0;
   const week=due.filter(t=>t.target_date>=ago(6)),wk=rate(week),now=study(0,6),prev=study(7,13),total=sessions.reduce((s,x)=>s+hrs(x),0);
   const tests=testsRaw.filter(t=>t.total_marks>0).map(t=>({...t,p:Math.round(t.marks_obtained/t.total_marks*100)}));
   const best=tests.reduce((m,t)=>!m||t.p>m.p?t:m,null);
   const rev=reports.filter(r=>r.revision_done).length,eng=reports.filter(r=>r.english_practice).length;
   const badges=[['🌱','Pehla target',targets.some(t=>t.execution_status==='Completed')],['🎯','50 targets',targets.filter(t=>t.execution_status==='Completed').length>=50],['📚','100 ghante',total>=100],['🏆','Test me 80%+',best&&best.p>=80],['💯','Test me 90%+',best&&best.p>=90],['🔁','5 din revision',rev>=5],['🗣️','5 din English',eng>=5],['🚀','Hafte me 80% target',week.length&&wk>=80],['📈','Pichhle hafte se aage',now>prev&&prev>0]];
   const exams=[...ex1.map(e=>({n:e.test_name,s:e.subject,d:e.exam_date})),...ex2.map(e=>({n:e.exam_name,s:e.subject_name,d:e.exam_date}))].sort((a,b)=>a.d.localeCompare(b.d));
   const norm=s=>String(s||'').trim().toLowerCase();
   const plan=e=>{const days=Math.round((new Date(e.d)-new Date(today))/864e5),old=tests.find(t=>norm(t.subject)===norm(e.s));
    const goal=old?Math.min(100,old.p+(old.p<60?15:old.p<85?8:3)):75;
    const steps=days<=1?['Short notes aur formulae/points dohrao','Naya topic mat uthao, time par so jao']:days<=4?['Roz ek full revision','Ek sample paper time lagakar','Galtiyan alag likho']:['Syllabus ko dino me baanto','Har 2 din me ek practice test','Aakhri 3 din sirf revision'];
    return `<div class="pa-c" style="margin-bottom:10px"><strong>${h(e.s)} · ${h(e.n)}</strong><div>${nice(e.d)} · ${days===0?'Aaj':days+' din baaki'}</div><div>${old?`Pichhla score ${old.p}% → `:''}Goal ${goal}%</div><ul>${steps.map(s=>`<li>${s}</li>`).join('')}</ul></div>`};
   const focus=week.length&&wk<60?'Sabse pehle pending targets kam karo.':rev<4?'Agle 7 din me kam se kam 5 din revision karo.':eng<4?'Roz 10 minute English practice jodo.':'Raftaar achhi hai, ab ek extra practice test jodo.';
   const stat=(l,v,p)=>`<div class="pa-c">${l}<b>${v}</b>${p===undefined?'':bar(p)}</div>`;
   let box=document.getElementById('paDash');if(!box){box=document.createElement('div');box.id='paDash';anchor.parentElement.appendChild(box);}
   anchor.style.display='none';
   box.innerHTML=`<h4 style="margin-top:0">✨ LIVE PROGRESS</h4><div class="pa-grid">${stat('7 din ke targets',wk+'%',wk)}${stat('Overall targets',rate(due)+'%',rate(due))}${stat('7 din padhai',now.toFixed(1)+' h')}${stat('Pichhla hafta',prev.toFixed(1)+' h')}${stat('Total padhai',Math.floor(total)+' h')}${stat('Best score',best?best.p+'%':'—')}</div>
   <h4>🏅 ACHIEVEMENTS</h4><div class="pa-grid">${badges.map(b=>`<div class="pa-c pa-badge${b[2]?'':' pa-locked'}">${b[2]?b[0]:'🔒'} ${b[1]}</div>`).join('')}</div>
   <h4>📝 PICHHLE RESULTS</h4>${tests.slice(0,5).map(t=>`<div class="pa-c" style="margin-bottom:8px">${h(t.subject)} · ${h(t.test_name)} · ${nice(t.test_date)}<b>${t.marks_obtained}/${t.total_marks} (${t.p}%)</b>${bar(t.p)}</div>`).join('')||'<div class="pa-c">Abhi koi result record nahi hai.</div>'}
   <h4>🎓 EXAM PLAN</h4>${exams.slice(0,4).map(plan).join('')||'<div class="pa-c">Koi published exam aane wala nahi hai.</div>'}
   <h4>🧭 AAGE KA PLAN</h4><div class="pa-c">${focus}</div>
   <div class="pa-imp">⚠️ Zaroori: ${exams[0]?`${h(exams[0].s)} ka exam ${nice(exams[0].d)} ko hai. Aaj hi uski taiyari ka ek target poora karo.`:'Aaj ka target poora karo aur raat ko report bhejo.'}</div>`;
   who=id;last=Date.now();
  }catch(e){console.warn('Premium achievements:',e)}finally{busy=false}
 }
 setInterval(render,3000);
})();

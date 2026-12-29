(()=>{
 const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 let busy=false;
 async function show(){
  if(busy||typeof currentMember==='undefined'||!currentMember)return;busy=true;
  try{await draw()}catch(e){console.warn('Carry forward:',e)}finally{busy=false}
 }
 async function draw(){
  const host=document.getElementById('memberTargetsSection');if(!host||!currentMember)return;
  let box=document.getElementById('rlCarry');
  if(!box){box=document.createElement('section');box.id='rlCarry';box.className='rl33-review-panel';host.appendChild(box);}
  const from=new Date(Date.now()-7*864e5).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
  /* taaza targets lao, taaki Captain ka approve turant dikhe */
  const tg=await sb.from('member_targets').select('*').eq('member_id',currentMember).gte('target_date',from);
  const list=(tg.data||D.targets||[]).filter(t=>String(t.member_id)===String(currentMember)&&t.target_date<day()&&t.target_date>=from&&t.target_date>='2026-12-24'/* 80% rule isi din se */&&t.execution_status!=='Cancelled');
  if(!list.length){box.innerHTML='';return;}
  const {data,error}=await sb.from('member_study_sessions').select('target_id,started_at,ended_at,paused_seconds,approval_status').eq('member_id',currentMember).eq('status','completed').in('target_id',list.map(t=>String(t.id)));
  if(error){box.textContent='Carry-forward did not load: '+error.message;return;}
  const rows=list.map(t=>({t,spent:(data||[]).filter(s=>s.target_id===String(t.id)).reduce((a,s)=>a+Math.max(0,(new Date(s.ended_at)-new Date(s.started_at))/1000-(s.paused_seconds||0)),0)}))
   // 80% timer padhai = complete. Usse kam ho to carry forward
   .filter(({t,spent})=>spent<t.planned_minutes*48-60/* 1 minute tak ka farak maaf */&&(t.execution_status!=='Completed'||spent>0));
  if(!rows.length){box.innerHTML='';return;}
  box.innerHTML='<h3>Carry Forward Targets</h3>'+rows.map(({t,spent})=>{
   const left=Math.max(1,Math.ceil((t.planned_minutes*48-spent)/60));
   return `<article class="rl33-review-card"><b>${h(t.title)}</b><p>${h(t.target_date)} · ${left} min left</p><button class="rl33-review-primary" onclick="rl33StartCarryForwardTimer('${h(t.id)}',${left})">Resume</button></article>`;
  }).join('');
 }
 setInterval(()=>{const p=document.getElementById('memberPortal');if(!document.hidden&&p&&!p.classList.contains('hidden'))show()},15000);
 const old=loadMember;loadMember=async function(id){await old(id);await show();};
})();

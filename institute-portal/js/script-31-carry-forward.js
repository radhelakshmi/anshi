(()=>{
 const day=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 async function show(){
  const host=document.getElementById('memberTargetsSection');if(!host||!currentMember)return;
  let box=document.getElementById('rlCarry');
  if(!box){box=document.createElement('section');box.id='rlCarry';box.className='rl33-review-panel';host.appendChild(box);}
  const from=new Date(Date.now()-7*864e5).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
  const list=(D.targets||[]).filter(t=>String(t.member_id)===String(currentMember)&&t.target_date<day()&&t.target_date>=from&&!['Completed','Cancelled'].includes(t.execution_status));
  if(!list.length){box.innerHTML='';return;}
  const {data,error}=await sb.from('member_study_sessions').select('target_id,started_at,ended_at,paused_seconds').eq('member_id',currentMember).eq('status','completed').in('target_id',list.map(t=>String(t.id)));
  if(error){box.textContent='Carry-forward load nahi hua: '+error.message;return;}
  box.innerHTML='<h3>Carry Forward Targets</h3>'+list.map(t=>{
   const spent=(data||[]).filter(s=>s.target_id===String(t.id)).reduce((a,s)=>a+Math.max(0,(new Date(s.ended_at)-new Date(s.started_at))/1000-(s.paused_seconds||0)),0);
   const left=Math.max(1,Math.ceil((t.planned_minutes*60-spent)/60));
   return `<article class="rl33-review-card"><b>${h(t.title)}</b><p>${h(t.target_date)} · ${left} min baaki</p><button class="rl33-review-primary" onclick="rl33StartCarryForwardTimer('${h(t.id)}',${left})">Resume</button></article>`;
  }).join('');
 }
 const old=loadMember;loadMember=async function(id){await old(id);await show();};
})();

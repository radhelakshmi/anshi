
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const day=()=>typeof today==='function'?today():(typeof istDate==='function'?istDate():new Date().toLocaleDateString('en-CA'));
 let busy=false,lastSignature='';
 const norm=v=>String(v??'').toLowerCase();
 async function syncLiveTargetStatus(){
  // sb/currentMember/D are top-level lexical bindings in this application, not necessarily window properties.
  if(busy||typeof sb==='undefined'||typeof currentMember==='undefined'||!currentMember)return;
  busy=true;
  try{
   const d=day();
   const [tr,sr]=await Promise.all([
    sb.from('member_targets').select('id,member_id,title,execution_status,review_status,target_date').eq('member_id',currentMember).eq('target_date',d).order('id'),
    sb.from('member_study_sessions').select('id,target_id,status,approval_status,started_at,ended_at,paused_seconds,pause_started_at,session_date').eq('member_id',currentMember).eq('session_date',d).order('started_at',{ascending:false})
   ]);
   if(tr.error)throw tr.error;if(sr.error)throw sr.error;
   const targets=tr.data||[],sessions=sr.data||[],latest={};
   sessions.forEach(x=>{const k=String(x.target_id);if(x.target_id&&!latest[k])latest[k]=x;});
   const statusFor=t=>{
    const x=latest[String(t.id)],state=norm(x?.status),exec=norm(t.execution_status);
    if(exec==='completed')return 'Completed';
    if(state==='active')return 'In Progress';
    if(state==='paused')return 'In Progress · Paused';
    if(state==='completed')return 'Session Completed · Awaiting Captain Review';
    if(state==='incomplete')return 'Session Incomplete';
    return t.execution_status||'Not Started';
   };
   const signature=targets.map(t=>`${t.id}:${t.execution_status}:${latest[String(t.id)]?.status||'none'}:${latest[String(t.id)]?.id||''}`).join('|');
   if(signature===lastSignature)return;lastSignature=signature;
   // Keep any in-memory target collection current without depending on window.D.
   if(typeof D!=='undefined'&&Array.isArray(D.targets))targets.forEach(t=>{const old=D.targets.find(x=>String(x.id)===String(t.id));if(old){old.live_session_status=latest[String(t.id)]?.status||null;old.live_execution_status=statusFor(t);}});
   // Today's Targets: match by displayed title, with ordered fallback for legacy markup.
   const cards=[...document.querySelectorAll('#todayTargets .daily-target-card')];
   targets.forEach((t,i)=>{const card=cards.find(c=>c.textContent.includes(t.title))||cards[i];if(!card)return;let state=card.querySelector('.rl33-unified-target-state');if(!state){state=document.createElement('small');state.className='rl33-unified-target-state target-duration';card.appendChild(state);}state.textContent=statusFor(t);});
    // Live target status is presented once in the Progress & Improvement Board; System Notices contains notices only.
   const reviewHost=$('rl33TodayTargetReviewRows');
   if(reviewHost){[...reviewHost.querySelectorAll('.rl33-fix-target')].forEach(row=>{const title=row.querySelector('strong')?.textContent?.trim();const t=targets.find(x=>String(x.title).trim()===String(title));if(!t)return;const x=latest[String(t.id)],right=row.children[1];if(!right)return;const state=statusFor(t);if(x&&['active','paused'].includes(norm(x.status)))right.innerHTML=`<span class="rl33-fix-state">${esc(state)}</span>`;else if(x&&norm(x.status)==='completed'&&norm(t.execution_status)!=='completed')right.innerHTML='<span class="rl33-fix-state">Session Completed · Awaiting Captain Review</span>';else if(x&&norm(x.status)==='incomplete')right.innerHTML='<span class="rl33-fix-state">Session Incomplete</span>';else if(norm(t.execution_status)==='completed')right.innerHTML='<span class="rl33-fix-state">Completed · Captain Approved</span>';});}
  }catch(e){console.warn('Unified live target status sync:',e?.message||e)}finally{busy=false;}
 }
 // Run after member data and DOM are available; continue polling for timer changes.
 const start=()=>{syncLiveTargetStatus();setInterval(syncLiveTargetStatus,3000);};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.rl33RefreshUnifiedTargetStatuses=syncLiveTargetStatus;
})();


(()=>{
 const $=id=>document.getElementById(id);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const todayKey=()=>new Date().toLocaleDateString('en-CA');
 let busy=false;
 function panel(){
  const host=$('memberTargetsSection'); if(!host||$('rl33TodayTargetReview'))return;
  const box=document.createElement('section'); box.id='rl33TodayTargetReview';
  box.innerHTML='<h3>Submit Today’s Targets for Captain Review</h3><p class="rl33-fix-intro">A completed and Captain-approved study session is evidence. Submit the target separately so it appears in the Captain’s review desk. Only Captain approval marks it Completed.</p><div id="rl33TodayTargetReviewRows">Loading target review status…</div>';
  host.appendChild(box);
 }
 async function refresh(){
  panel(); const host=$('rl33TodayTargetReviewRows');
  if(!host||typeof currentMember==='undefined'||!currentMember||typeof sb==='undefined')return;
  const day=todayKey();
  const targets=((typeof D!=='undefined'&&D.targets)||[]).filter(t=>String(t.member_id)===String(currentMember)&&String(t.target_date)===day);
  if(!targets.length){host.innerHTML='<div class="rl33-fix-state">No targets assigned for today.</div>';return;}
  const ids=targets.map(t=>String(t.id));
  const [sessRes,reviewRes]=await Promise.all([
   sb.from('member_study_sessions').select('id,target_id,status,approval_status,ended_at').eq('member_id',currentMember).in('target_id',ids).eq('status','completed').not('ended_at','is',null),
   sb.from('rl33_target_reviews').select('id,target_id,status').eq('member_id',currentMember).in('target_id',ids).order('created_at',{ascending:false})
  ]);
  if(sessRes.error){host.innerHTML='<div class="rl33-fix-state">Could not load session evidence: '+esc(sessRes.error.message)+'</div>';return;}
  if(reviewRes.error){host.innerHTML='<div class="rl33-fix-state">Apply the companion SQL migration first: '+esc(reviewRes.error.message)+'</div>';return;}
  const evidence=new Set((sessRes.data||[]).filter(x=>x.approval_status==='Approved').map(x=>String(x.target_id)));
  const latest={}; (reviewRes.data||[]).forEach(x=>{if(!latest[String(x.target_id)])latest[String(x.target_id)]=x;});
  host.innerHTML=targets.map(t=>{
   const id=String(t.id), rv=latest[id], done=String(t.execution_status).toLowerCase()==='completed';
   let state='',button='';
   if(done){state='Completed · Captain approved';}
   else if(rv&&rv.status==='Submitted'){state='Submitted · Awaiting Captain decision';}
   else if(rv&&rv.status==='Awaiting Member'){state='Awaiting member submission';}
   else if(rv&&rv.status==='Rejected'){state='Rejected · Contact Captain';}
   else if(!evidence.has(id)){state='Study session approval required';}
   else {state=rv&&rv.status==='Returned'?'Returned · Ready to resubmit':'Session approved · Ready to submit';button=`<button class="rl33-fix-submit" ${busy?'disabled':''} onclick="rl33SubmitTodayTarget('${esc(id)}')">${rv&&rv.status==='Returned'?'Resubmit for Review':'Submit for Review'}</button>`;}
   return `<div class="rl33-fix-target"><div><strong>${esc(t.title)}</strong><small>${esc(t.execution_status||'—')} · ${esc(t.review_status||'Not Required')}</small></div><div>${button||`<span class="rl33-fix-state">${esc(state)}</span>`}</div></div>`;
  }).join('');
 }
 window.rl33SubmitTodayTarget=async targetId=>{
  if(busy)return; busy=true; await refresh();
  const {data,error}=await sb.rpc('rl33_member_submit_assigned_target_review',{p_target_id:String(targetId),p_member_note:null});
  busy=false;
  if(error){alert('Could not submit target for Captain review: '+error.message);await refresh();return;}
  alert('Target submitted successfully. It is now waiting in the Captain’s Target Review Desk.');
  await refresh();
  if(typeof loadMember==='function'&&currentMember){try{await loadMember(currentMember);}catch(e){console.warn(e)}}
 };
 const previousLoadMember=window.loadMember;
 if(typeof previousLoadMember==='function')window.loadMember=async function(id){await previousLoadMember(id);await refresh();};
 document.addEventListener('DOMContentLoaded',()=>{panel();refresh().catch(e=>console.warn('Target review panel:',e));});
 setTimeout(()=>refresh().catch(e=>console.warn('Target review panel:',e)),1200);
})();

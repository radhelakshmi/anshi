
/* RL-33 target-wise daily report + Captain verification + member notice */
(()=>{
 const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const targetRows=()=> (D.targets||[]).filter(x=>x.target_date===today()).slice(0,3);
 function mountTargetReport(){
  const form=$('dailyForm');if(!form||$('rlDailyTargetList'))return;
  ['rS1','rS2','rS3','rTargetsDone','rStudy'].forEach(id=>{const el=$(id);if(el){const wrap=el.closest('label')||el.parentElement;if(wrap)wrap.style.display='none';el.required=false;if(id==='rStudy')el.disabled=true;}});
  const screen=$('rScreen')?.closest('div');
  const host=document.createElement('div');host.id='rlDailyTargetList';host.className='rl-daily-target-list';
  host.innerHTML='<h4 style="margin:8px 0 0;color:#57203f">Target-wise Daily Completion</h4><p class="muted" style="margin:0">Select the actual result for every assigned target. Session counts and study time are calculated automatically.</p><div id="rlDailyTargetRows"></div><div id="rlDailySessionSummary" class="rl-target-report-summary"></div>';
  if(screen?.parentElement)screen.parentElement.insertBefore(host,screen);else form.insertBefore(host,form.firstChild);
  renderTargetInputs();
 }
 function elapsedSeconds(row){
  if(!row?.started_at)return 0;
  const start=new Date(row.started_at).getTime();
  const stop=row.ended_at?new Date(row.ended_at).getTime():Date.now();
  const livePause=row.status==='paused'&&row.pause_started_at?Math.max(0,Math.floor((Date.now()-new Date(row.pause_started_at).getTime())/1000)):0;
  return Math.max(0,Math.floor((stop-start)/1000)-Math.max(0,Number(row.paused_seconds)||0)-livePause);
 }
 function renderTargetInputs(sessions=window.rl33TodaySessions||[]){
  const host=$('rlDailyTargetRows');if(!host)return;
  const targets=targetRows();
  host.innerHTML=targets.length?targets.map((t,i)=>{
   const row=sessions.find(x=>String(x.target_id)===String(t.id));
   const state=row?.status==='completed'?'completed':row?(['active','paused'].includes(row.status)?'inprogress':'pending'):'pending';
   const actual=row?elapsedSeconds(row):0;
   const label=state==='completed'?'Completed':state==='inprogress'?'Session in progress':'Not completed / Pending';
   return `<div class="rl-daily-target-item" data-target-id="${esc(t.id)}"><div><b>0${i+1}. ${esc(t.title)}</b><small>${esc(t.details||'')} · Planned ${Number(t.planned_minutes||0)} minutes</small><small class="rl-auto-target-status ${state}">${label} · Actual study ${Math.floor(actual/60)}m ${actual%60}s</small></div><input type="hidden" class="rl-target-result" value="${state==='completed'?'completed':'pending'}"><textarea class="field rl-target-reason" maxlength="500" placeholder="Reason / what remains (optional)"></textarea></div>`;
  }).join(''):'<p class="muted">No targets assigned for today.</p>';
  renderSessionSummary(sessions);
 }
 function renderSessionSummary(rows=window.rl33TodaySessions||[]){
  const box=$('rlDailySessionSummary');if(!box)return;
  const completed=rows.filter(x=>x.status==='completed').length,incomplete=rows.filter(x=>x.status==='incomplete').length,active=rows.filter(x=>['active','paused'].includes(x.status)).length;
  const seconds=rows.reduce((sum,x)=>sum+elapsedSeconds(x),0);
  box.innerHTML=`<strong>Automatic Study Session Summary</strong><br>Sessions started: ${rows.length} · Completed: ${completed} · Incomplete: ${incomplete} · Active: ${active}<br><b>Total actual study time: ${Math.floor(seconds/3600)}h ${Math.floor(seconds%3600/60)}m ${seconds%60}s</b><br><small>Every active second is counted, including short or incomplete sessions. Paused time is excluded.</small>`;
 }
 function collectTargets(sessions=[]){
  return targetRows().map(t=>{
   const row=sessions.find(x=>String(x.target_id)===String(t.id));
   const status=t.execution_status==='Completed'||(row?.status==='completed'&&elapsedSeconds(row)>=(Number(t.planned_minutes)||Infinity)*48)?'completed':'pending';
   const el=[...document.querySelectorAll('#rlDailyTargetRows .rl-daily-target-item')].find(x=>String(x.dataset.targetId)===String(t.id));
   return {target_id:String(t.id),title:t.title,status,reason:el?.querySelector('.rl-target-reason')?.value?.trim()||'',actual_study_seconds:row?elapsedSeconds(row):0,planned_minutes:Number(t.planned_minutes)||0,session_status:row?.status||'not_started'};
  });
 }
 function sessionSummary(rows){
  const all=rows||[];return {sessions_started:all.length,sessions_completed:all.filter(x=>x.status==='completed').length,sessions_incomplete:all.filter(x=>x.status==='incomplete').length,study_minutes:Math.round(all.filter(x=>x.status==='completed').reduce((a,x)=>a+(Number(x.elapsed_seconds)||0),0)/60)};
 }
 function renderMemberPending(report){
  const portal=$('memberPortal');if(!portal)return;
  let box=$('rlMemberTargetNotice');if(!box){box=document.createElement('section');box.id='rlMemberTargetNotice';box.className='rl-member-pending-targets';const anchor=$('memberEvents')||$('memberReviewSection');if(anchor)anchor.parentElement.insertBefore(box,anchor);}
  const list=Array.isArray(report?.target_details)?report.target_details:[];
  if(report?.status!=='Approved'||!list.length){box.style.display='none';return;}
  const pending=list.filter(x=>x.status!=='completed');
  box.style.display='block';box.innerHTML=`<h3>Official Notice Board · Captain's Target Review · ${esc(report.report_date)}</h3><p>Your daily report has been approved. Follow the target-wise status below.</p><ul>${list.map(x=>`<li><b>${esc(x.title)}</b> — ${x.status==='completed'?'Completed':'Pending · '+esc(x.reason||'Please complete this target')}</li>`).join('')}</ul>${pending.length?'<b>Action required:</b> Complete the pending targets and discuss the carry-forward plan with the Captain.':'<b>All assigned targets were marked completed.</b>'}`;
 }
 const originalLoadMember=loadMember;
 loadMember=async function(id){await originalLoadMember(id);mountTargetReport();renderTargetInputs();let approved=(D.reports||[]).filter(x=>x.report_date===today()&&x.status==='Approved').sort((a,b)=>String(b.approved_at||'').localeCompare(String(a.approved_at||'')))[0];renderMemberPending(approved);};
 const originalDailySubmit=$('dailyForm').onsubmit;
 $('dailyForm').onsubmit=async function(e){
  e.preventDefault();
  const msg=$('dailyMsg');try{
   // Target status is derived only from the timer's database row; members cannot self-mark completion.
   // A member may submit a daily report even when no targets were assigned today.
   const existing=(D.reports||[]).find(x=>x.report_date===today()&&x.status==='Returned');
   const {data:sessions,error:sessionError}=await sb.from('member_study_sessions').select('*').eq('member_id',currentMember).eq('session_date',today()).order('started_at');
   if(sessionError)throw new Error('Could not load timer records: '+sessionError.message);
   if((sessions||[]).some(x=>['active','paused'].includes(x.status)))throw new Error('Please end the active study session before submitting the Daily Report.');
   const elapsedSecs=x=>{let start=new Date(x.started_at).getTime(),end=x.ended_at?new Date(x.ended_at).getTime():Date.now(),livePause=x.status==='paused'&&x.pause_started_at?Math.max(0,Math.floor((Date.now()-new Date(x.pause_started_at).getTime())/1000)):0;return Math.max(0,Math.floor((end-start)/1000)-Math.max(0,Number(x.paused_seconds)||0)-livePause);};
   const allSessions=sessions||[];
   // Study hours include every active second from every session, even if ended early.
   const totalSeconds=allSessions.reduce((sum,x)=>sum+elapsedSecs(x),0);
   const minutes=Math.floor(totalSeconds/60);
   const qualified=allSessions.filter(x=>x.status==='completed');
   const summary={sessions_started:allSessions.length,sessions_completed:qualified.length,sessions_incomplete:allSessions.filter(x=>x.status==='incomplete').length,study_minutes:minutes,study_seconds:totalSeconds};
   window.rl33TodaySessions=allSessions;
   const targets=collectTargets(allSessions);
   renderTargetInputs(allSessions);
   const completedTargets=targets.filter(x=>x.status==='completed').length;
   const row={member_id:currentMember,report_date:today(),session_1:qualified.length>=1,session_2:qualified.length>=2,session_3:qualified.length>=3,revision_done:$('rRevision').value==='true',english_practice:$('rEnglish').value==='true',study_minutes:minutes,screen_minutes:Math.round(Number($('rScreen').value||0)*60),targets_completed:completedTargets,target_status:targets.length>0&&completedTargets===targets.length?'Completed':completedTargets>0?'Partial':'Not completed',target_details:targets,better_work:$('rBetter').value==='true',better_work_note:$('rBetterNote').value.trim(),reflection:$('rReflection').value,status:'Submitted'};
   const query=existing?sb.from('member_daily_reports').update(row).eq('id',existing.id).eq('status','Returned'):sb.from('member_daily_reports').insert(row);
   const saved=await query;if(saved.error)throw new Error(saved.error.message);
   const sync=await sb.from('member_study_sessions').update({approval_status:'Pending',report_submitted_at:new Date().toISOString()}).eq('member_id',currentMember).eq('session_date',today()).in('status',['completed','incomplete']);
   if(sync.error)throw new Error('Report saved, but session link update failed: '+sync.error.message);
   msg.textContent=`Submitted for Captain review. ${summary.sessions_started} sessions recorded; ${summary.sessions_completed} qualified; ${summary.sessions_incomplete} incomplete.`;
   await loadMember(currentMember);
  }catch(err){msg.textContent='Could not submit: '+err.message;}
 };
 const originalOpenReview=openReview;
 openReview=function(id){
  originalOpenReview(id);const r=(D.reports||[]).find(x=>x.id===id);if(!r)return;
  const details=Array.isArray(r.target_details)?r.target_details:[];
  const host=$('reviewBody');if(details.length){host.insertAdjacentHTML('beforeend',`<hr><h3>Target-wise Completion Verification</h3><div class="tablewrap"><table><thead><tr><th>Target</th><th>Member Status</th><th>Reason / Pending Work</th></tr></thead><tbody>${details.map(x=>`<tr><td>${esc(x.title)}</td><td><span class="badge ${x.status==='completed'?'ok':'warn'}">${x.status==='completed'?'Completed':'Pending'}</span></td><td>${esc(x.reason||'—')}</td></tr>`).join('')}</tbody></table></div>`);}
 };
 const originalDecision=reviewDecision;
 reviewDecision=async function(status){
  const r=(D.reports||[]).find(x=>x.id===reviewId);await originalDecision(status);
  if(r&&status==='Approved'&&Array.isArray(r.target_details)){
   const pending=r.target_details.filter(x=>x.status!=='completed');
   if(pending.length)toast('Captain approval saved. Pending target reminders will appear in this member’s Notice Board when the portal refreshes.');
  }
 };
 document.addEventListener('DOMContentLoaded',()=>{mountTargetReport();renderTargetInputs();});
})();

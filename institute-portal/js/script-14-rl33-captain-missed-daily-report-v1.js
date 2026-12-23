
(()=>{
 const $=id=>document.getElementById(id);
 const form=$('captainMissedReportForm'); if(!form)return;
 $('cmrDate').max=new Date().toISOString().slice(0,10);
 form.addEventListener('submit',async e=>{e.preventDefault();const msg=$('cmrMsg');msg.textContent='Submitting…';
 try{
  const memberId=$('cmrMember').value,reportDate=$('cmrDate').value,reason=$('cmrReason').value.trim();
  if(!memberId||!reportDate||!reason)throw new Error('Member, report date and missed-report reason are required.');
  if(reportDate>=new Date().toISOString().slice(0,10))throw new Error('This option is only for a previous date. Use the member portal for today’s report.');
  const {data:sessionRows,error:se}=await sb.from('member_study_sessions').select('*').eq('member_id',memberId).eq('session_date',reportDate).order('started_at');
  if(se)throw se; const rows=sessionRows||[];
  const elapsed=x=>{const a=new Date(x.started_at).getTime(),b=x.ended_at?new Date(x.ended_at).getTime():Date.now();return Math.max(0,Math.floor((b-a)/1000)-Math.max(0,Number(x.paused_seconds)||0));};
  const seconds=rows.reduce((a,x)=>a+elapsed(x),0),minutes=Math.max(0,Math.round(Number($('cmrStudy').value)*60));
  const qualified=rows.filter(x=>x.status==='completed');
  const targets=typeof collectTargets==='function'?collectTargets(rows):[];
  const completed=targets.length?targets.filter(x=>x.status==='completed').length:Number($('cmrTargets').value);
  const payload={session_1:$('cmrS1').checked||qualified.length>=1,session_2:$('cmrS2').checked||qualified.length>=2,session_3:$('cmrS3').checked||qualified.length>=3,revision_done:$('cmrRevision').value==='true',english_practice:$('cmrEnglish').value==='true',study_minutes:minutes,screen_minutes:Math.round(Number($('cmrScreen').value)*60),targets_completed:completed,target_status:targets.length?(completed===targets.length?'Completed':completed?'Partial':'Not completed'):completed===3?'Completed':completed?'Partial':'Not completed',target_details:targets,better_work:$('cmrBetter').value==='true',better_work_note:$('cmrBetterNote').value.trim(),reflection:$('cmrReflection').value.trim(),captain_entry_reason:reason,session_minutes_from_timer:Math.floor(seconds/60)};
  const {data,error}=await sb.rpc('rl33_captain_submit_missed_daily_report',{p_member_id:memberId,p_report_date:reportDate,p_payload:payload,p_reason:reason});
  if(error)throw error; msg.textContent='Missed report submitted into the Daily Report Review Center. Status: Submitted. Captain entry is marked separately.';form.reset();await loadAdmin();
 }catch(err){msg.textContent='Could not submit: '+(err.message||String(err));}
 });
})();

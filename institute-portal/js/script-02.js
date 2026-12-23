
/* RL-33 Exam Schedule Database Integration */
(function(){
 const $id=id=>document.getElementById(id);
 const safe=v=>typeof esc==='function'?esc(v??''):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const dateLabel=v=>{if(!v)return '—';const [y,m,d]=String(v).slice(0,10).split('-').map(Number);return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'}).format(new Date(Date.UTC(y,m-1,d,6,30)))};
 const timeLabel=v=>v?String(v).slice(0,5):'—';
 let schoolRows=[],scheduleRows=[],editing={kind:null,id:null};
 function memberOptions(){return (D.members||[]).map(m=>`<option value="${safe(m.id)}">${safe(m.full_name)} · ${safe(m.id)}</option>`).join('')}
 function panel(kind){
  const school=kind==='school', title=school?'School Examination Schedule':'RL-33 Test Schedule';
  const table=school?'member_school_exams':'member_exam_schedules';
  const fields=school?['exam_name','subject_name']:['test_name','subject'];
  const heading=school?'SCHOOL EXAMINATION CONTROL':'RL-33 TEST CONTROL';
  return `<div class="card pad rl-exam-admin-panel" id="${kind}SchedulePanel" style="margin-top:18px">
   <div class="section-head"><div><div class="rl-card-kicker">${heading}</div><h2>${title}</h2><p class="muted">Create, update and publish member-wise examination schedules.</p></div><span class="badge">SUPABASE CONNECTED</span></div>
   <form id="${kind}ScheduleForm"><input type="hidden" name="id">
    <div class="rl-form-grid">
     <label>Member<select class="field" name="member_id" required><option value="">Select member</option>${memberOptions()}</select></label>
     <label>${school?'Examination / Term':'Test name'}<input class="field" name="${fields[0]}" required maxlength="140"></label>
     <label>Subject<input class="field" name="${fields[1]}" required maxlength="100"></label>
     ${school?'':`<label>Test category<select class="field" name="test_type"><option>Weekly Test</option><option>Monthly Assessment</option><option>Mission Evaluation</option><option>Special Examination</option></select></label>`}
     <label>Exam date<input class="field" type="date" name="exam_date" required></label>
     <label>Start time<input class="field" type="time" name="start_time"></label>
     <label>End time<input class="field" type="time" name="end_time"></label>
     <label>Duration (minutes)<input class="field" type="number" min="1" name="duration_minutes"></label>
     <label>Examination centre<input class="field" name="examination_centre" maxlength="180"></label>
     <label style="grid-column:1/-1">Instructions<textarea class="field" name="instructions" rows="2"></textarea></label>
    </div>
    <div class="toolbar"><button class="btn primary" type="submit">Save Schedule</button><button class="btn light" type="button" data-reset-kind="${kind}">Clear Form</button><span class="muted" id="${kind}ScheduleMsg" role="status"></span></div>
   </form>
   <div class="tablewrap"><table><thead><tr><th>Member</th><th>Exam / Test</th><th>Subject</th><th>Date</th><th>Time</th><th>Centre</th><th>Status</th><th>Actions</th></tr></thead><tbody id="${kind}ScheduleRows"><tr><td colspan="8">Loading schedules…</td></tr></tbody></table></div>
  </div>`;
 }
 function ensureAdminPanels(){
  const school=$id('page-schoolbranch'), rl=$id('page-rlexambranch');
  if(school&&!$id('schoolSchedulePanel'))school.insertAdjacentHTML('beforeend',panel('school'));
  if(rl&&!$id('rlSchedulePanel'))rl.insertAdjacentHTML('beforeend',panel('rl'));
 }
 function renderRows(kind){
  const rows=kind==='school'?schoolRows:scheduleRows, target=$id(kind+'ScheduleRows');
  if(!target)return;
  target.innerHTML=rows.length?rows.map(r=>`<tr><td>${safe(memberName(r.member_id))}<br><small>${safe(r.member_id)}</small></td><td>${safe(kind==='school'?r.exam_name:r.test_name)}</td><td>${safe(kind==='school'?r.subject_name:r.subject)}</td><td>${dateLabel(r.exam_date)}</td><td>${timeLabel(r.start_time)}${r.end_time?' – '+timeLabel(r.end_time):''}</td><td>${safe(r.examination_centre||'—')}</td><td><span class="badge ${r.is_published?'ok':'warn'}">${r.is_published?'Published':'Draft'}</span></td><td><button class="btn light" type="button" data-edit-schedule="${kind}:${r.id}">Edit</button> <button class="btn ${r.is_published?'light':'gold'}" type="button" data-publish-schedule="${kind}:${r.id}:${!r.is_published}">${r.is_published?'Unpublish':'Publish'}</button> <button class="btn danger" type="button" data-delete-schedule="${kind}:${r.id}">Delete</button></td></tr>`).join(''):`<tr><td colspan="8">No schedules have been added yet.</td></tr>`;
 }
 async function fetchAdminSchedules(){
  if(!Array.isArray(D.members)||!D.members.length){const mr=await sb.from('members').select('id,full_name').order('full_name');if(mr.error)throw mr.error;D.members=mr.data||[]}
  const [a,b]=await Promise.all([sb.from('member_school_exams').select('*').order('exam_date'),sb.from('member_exam_schedules').select('*').order('exam_date')]);
  if(a.error)throw a.error;if(b.error)throw b.error;schoolRows=a.data||[];scheduleRows=b.data||[];ensureAdminPanels();renderRows('school');renderRows('rl');
 }
 function formRow(kind,id){
  const rows=kind==='school'?schoolRows:scheduleRows,r=rows.find(x=>String(x.id)===String(id));if(!r)return;
  const f=$id(kind+'ScheduleForm');Object.entries(r).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v??''});f.scrollIntoView({behavior:'smooth',block:'center'});
 }
 function resetForm(kind){const f=$id(kind+'ScheduleForm');if(f){f.reset();f.elements.id.value='';$id(kind+'ScheduleMsg').textContent=''}}
 async function saveSchedule(kind,form){
  const fd=new FormData(form),id=fd.get('id'),school=kind==='school';
  const row={member_id:fd.get('member_id'),exam_date:fd.get('exam_date'),start_time:fd.get('start_time')||null,end_time:fd.get('end_time')||null,duration_minutes:fd.get('duration_minutes')?Number(fd.get('duration_minutes')):null,examination_centre:fd.get('examination_centre')||null,instructions:fd.get('instructions')||null};
  if(school){row.exam_name=fd.get('exam_name');row.subject_name=fd.get('subject_name')}else{row.test_name=fd.get('test_name');row.subject=fd.get('subject');row.test_type=fd.get('test_type')}
  if(row.start_time&&row.end_time&&row.end_time<=row.start_time)throw new Error('End time must be later than start time.');
  const q=id?sb.from(school?'member_school_exams':'member_exam_schedules').update(row).eq('id',id):sb.from(school?'member_school_exams':'member_exam_schedules').insert(row);
  const {error}=await q;if(error)throw error;resetForm(kind);await fetchAdminSchedules();toast(id?'Schedule updated.':'Schedule saved as draft.');
 }
 function countdownMarkup(item){
  const ms=v=>{const [y,m,d]=String(v).slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d)};const diff=Math.round((ms(item.date)-ms(today()))/86400000);
  return {diff,label:diff===0?'TODAY':diff===1?'TOMORROW':diff<0?'COMPLETED':`${diff} DAYS TO GO`};
 }
 function renderNextExam(items){
  const ms=v=>{const [y,m,d]=String(v).slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d)};const todayMs=ms(today());
  const upcoming=(items||[]).filter(x=>x.date&&ms(x.date)>=todayMs).sort((a,b)=>a.date.localeCompare(b.date));
  const groups=[
   {id:'cbseCountdownCard',key:'CBSE Board Examination',title:'CBSE Board Examination'},
   {id:'schoolCountdownCard',key:'School Examination',title:'School Examination'},
   {id:'rl33CountdownCard',key:'RL-33 Internal Test',title:'RL-33 Examination'}
  ];
  groups.forEach(g=>{
   const card=$id(g.id);if(!card)return;
   const list=upcoming.filter(x=>x.branch===g.key),next=list[0];
   const heading=card.querySelector('h3'),detail=card.querySelector('.rl-countdown-next'),number=card.querySelector('.rl-countdown-number strong'),unit=card.querySelector('.rl-countdown-number span'),bar=card.querySelector('.rl-countdown-track i'),percent=card.querySelector('.rl-countdown-foot b'),foot=card.querySelector('.rl-countdown-foot span');
   if(!next){heading.textContent=g.title;detail.textContent='No published upcoming examination.';number.textContent='—';unit.textContent='AWAITING SCHEDULE';bar.style.width='0%';percent.textContent='—';foot.textContent='30-DAY COUNTDOWN';card.dataset.upcomingCount='0';return;}
   const diff=Math.max(0,Math.round((ms(next.date)-todayMs)/86400000));
   const pct=Math.max(0,Math.min(100,Math.round(((30-Math.min(30,diff))/30)*100)));
   heading.textContent=next.title||g.title;
   detail.textContent=`${dateLabel(next.date)} · ${next.day||''}${next.time&&next.time!=='—'?' · '+next.time:''}${next.centre?' · '+next.centre:''} · ${list.length} upcoming ${list.length===1?'paper':'papers'}`;
   number.textContent=diff;unit.textContent=diff===0?'EXAM TODAY':diff===1?'DAY LEFT':'DAYS LEFT';
   bar.style.width=pct+'%';percent.textContent=pct+'%';foot.textContent='30-DAY COUNTDOWN';card.dataset.upcomingCount=String(list.length);
  });
 }
 async function memberCbseData(){
  const body=$id('memberCbseDateRows');
  const sessionsResult=await sb.from('public_exam_sessions').select('*').eq('is_published',true).order('created_at',{ascending:false});
  if(sessionsResult.error)throw sessionsResult.error;
  const sessions=sessionsResult.data||[];const ids=sessions.map(x=>x.id);
  let subjects=[];
  if(ids.length){const subjectResult=await sb.from('public_date_sheet_subjects').select('*').in('exam_id',ids).order('display_order').order('exam_date');if(subjectResult.error)throw subjectResult.error;subjects=subjectResult.data||[];}
  const sessionMap=new Map(sessions.map(x=>[String(x.id),x]));
  const class12Subjects=subjects.filter(x=>{const session=sessionMap.get(String(x.exam_id));return !session?.class_name||String(session.class_name).toLowerCase().includes('xii')||String(session.class_name).toLowerCase().includes('12')});
  if(body)body.innerHTML=class12Subjects.length?class12Subjects.map(x=>`<tr><td>${safe(x.subject_name)}</td><td>${dateLabel(x.exam_date)}</td><td>${safe(cbseDay(x.exam_date))}</td><td>${timeLabel(x.start_time)}${x.end_time?' – '+timeLabel(x.end_time):''}</td><td>—</td></tr>`).join(''):'<tr><td colspan="5" class="rl-date-empty">No published Class XII CBSE date sheet is available yet.</td></tr>';
  return class12Subjects.map(x=>({date:x.exam_date,title:x.subject_name,branch:'CBSE Board Examination',day:cbseDay(x.exam_date),time:`${timeLabel(x.start_time)}${x.end_time?' – '+timeLabel(x.end_time):''}`,centre:''}));
 }
 async function memberScheduleData(memberId){
  const [a,b]=await Promise.all([sb.from('member_school_exams').select('*').eq('member_id',memberId).eq('is_published',true).order('exam_date'),sb.from('member_exam_schedules').select('*').eq('member_id',memberId).eq('is_published',true).order('exam_date')]);
  if(a.error)throw a.error;if(b.error)throw b.error;
  const schoolRows=a.data||[],rlRows=b.data||[];
  const fill=(id,rows,school)=>{const target=$id(id);if(!target)return;target.innerHTML=rows.length?rows.map(r=>`<tr><td>${safe(school?r.subject_name:r.test_name)}${!school&&r.subject?' · '+safe(r.subject):''}</td><td>${dateLabel(r.exam_date)}<br><small>${safe(cbseDay(r.exam_date))}</small></td><td>${timeLabel(r.start_time)}${r.end_time?' – '+timeLabel(r.end_time):''}</td><td>${safe(r.examination_centre||'—')}</td></tr>`).join(''):`<tr><td colspan="4" class="rl-date-empty">No published ${school?'school examination':'RL-33 test'} schedules for your profile.</td></tr>`;};
  fill('memberSchoolDateRows',schoolRows,true);fill('memberRl33DateRows',rlRows,false);
  const cbse=await memberCbseData();
  const combined=[...cbse,...schoolRows.map(r=>({date:r.exam_date,title:r.exam_name+' · '+r.subject_name,branch:'School Examination',day:cbseDay(r.exam_date),time:`${timeLabel(r.start_time)}${r.end_time?' – '+timeLabel(r.end_time):''}`,centre:r.examination_centre||''})),...rlRows.map(r=>({date:r.exam_date,title:r.test_name+' · '+(r.subject||'Assessment'),branch:'RL-33 Internal Test',day:cbseDay(r.exam_date),time:`${timeLabel(r.start_time)}${r.end_time?' – '+timeLabel(r.end_time):''}`,centre:r.examination_centre||''}))];
  renderNextExam(combined);
 }

 document.addEventListener('submit',async e=>{if(e.target.getAttribute('id')==='schoolScheduleForm'||e.target.getAttribute('id')==='rlScheduleForm'){e.preventDefault();const kind=e.target.getAttribute('id').startsWith('school')?'school':'rl';try{await saveSchedule(kind,e.target)}catch(err){$id(kind+'ScheduleMsg').textContent=err.message;toast(err.message)}}});
 document.addEventListener('click',async e=>{
  const reset=e.target.closest('[data-reset-kind]');if(reset){resetForm(reset.dataset.resetKind);return}
  const edit=e.target.closest('[data-edit-schedule]');if(edit){const [k,id]=edit.dataset.editSchedule.split(':');formRow(k,id);return}
  const pub=e.target.closest('[data-publish-schedule]');if(pub){const [k,id,val]=pub.dataset.publishSchedule.split(':');const table=k==='school'?'member_school_exams':'member_exam_schedules';const {error}=await sb.from(table).update({is_published:val==='true'}).eq('id',id);if(error)return toast(error.message);await fetchAdminSchedules();toast(val==='true'?'Schedule published.':'Schedule unpublished.');return}
  const del=e.target.closest('[data-delete-schedule]');if(del){const [k,id]=del.dataset.deleteSchedule.split(':');if(!confirm('Delete this schedule permanently?'))return;const {error}=await sb.from(k==='school'?'member_school_exams':'member_exam_schedules').delete().eq('id',id);if(error)return toast(error.message);await fetchAdminSchedules();toast('Schedule deleted.')}
 });
 // CBSE Board Date Sheet: full admin CRUD using the existing public tables.
 let cbseSessions=[],cbseSubjects=[],activeCbseId='';
 function cbsePanel(){return `<div class="card pad" id="cbseAdminPanel" style="margin-top:18px">
  <div class="section-head"><div><div class="rl-card-kicker">OFFICIAL BOARD SCHEDULE CONTROL</div><h2>CBSE Date Sheet Management</h2><p class="muted">Create an examination session, then add each subject with its date and timing.</p></div><span class="badge">SUPABASE CONNECTED</span></div>
  <form id="cbseSessionForm"><input type="hidden" name="id"><div class="rl-form-grid">
   <label>Exam name<input class="field" name="exam_name" required maxlength="140" placeholder="CBSE Class XII Board Examination"></label>
   <label>Class<select class="field" name="class_name"><option>Class XII</option><option>Class X</option></select></label>
   <label>Academic session<input class="field" name="academic_session" required placeholder="2026–27"></label>
   <label style="grid-column:1/-1">General instructions<textarea class="field" name="instructions" rows="2"></textarea></label>
  </div><div class="toolbar"><button class="btn primary" type="submit">Save Exam Session</button><button class="btn light" type="button" id="cbseSessionClear">Clear</button><span id="cbseSessionMsg" class="muted" role="status"></span></div></form>
  <div class="tablewrap"><table><thead><tr><th>Exam</th><th>Class</th><th>Session</th><th>Status</th><th>Actions</th></tr></thead><tbody id="cbseSessionsRows"><tr><td colspan="5">Loading sessions…</td></tr></tbody></table></div>
  <div class="divider" style="margin:20px 0"></div>
  <div class="section-head"><div><div class="rl-card-kicker">SUBJECT-WISE TIMETABLE</div><h3>Add / Edit Subject</h3></div></div>
  <form id="cbseSubjectForm"><input type="hidden" name="id"><div class="rl-form-grid">
   <label>Exam session<select class="field" name="exam_id" id="cbseExamSelect" required><option value="">Select exam session</option></select></label>
   <label>Subject name<input class="field" name="subject_name" required maxlength="120" placeholder="English Core"></label>
   <label>Exam date<input class="field" type="date" name="exam_date" required></label>
   <label>Start time<input class="field" type="time" name="start_time"></label>
   <label>End time<input class="field" type="time" name="end_time"></label>
   <label>Display order<input class="field" type="number" name="display_order" min="0" value="0"></label>
   <label style="grid-column:1/-1">Subject instructions<textarea class="field" name="instructions" rows="2"></textarea></label>
  </div><div class="toolbar"><button class="btn primary" type="submit">Save Subject</button><button class="btn light" type="button" id="cbseSubjectClear">Clear</button><span id="cbseSubjectMsg" class="muted" role="status"></span></div></form>
  <div class="tablewrap"><table><thead><tr><th>Subject</th><th>Date</th><th>Day</th><th>Time</th><th>Exam Session</th><th>Actions</th></tr></thead><tbody id="cbseSubjectsRows"><tr><td colspan="6">Select a session to view subjects.</td></tr></tbody></table></div>
 </div>`}
 function ensureCbsePanel(){const page=$id('page-cbsebranch');if(!page||$id('cbseAdminPanel'))return;const hero=page.querySelector('.rl-page-hero');if(hero)hero.insertAdjacentHTML('afterend',cbsePanel());const old=page.querySelector('.rl-admin-grid');if(old)old.style.display='none';}
 function cbseDay(v){if(!v)return '—';const [y,m,d]=String(v).slice(0,10).split('-').map(Number);return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long'}).format(new Date(Date.UTC(y,m-1,d,6,30)))}
 async function fetchCbse(){ensureCbsePanel();const [a,b]=await Promise.all([sb.from('public_exam_sessions').select('*').order('created_at',{ascending:false}),sb.from('public_date_sheet_subjects').select('*').order('display_order').order('exam_date')]);if(a.error)throw a.error;if(b.error)throw b.error;cbseSessions=a.data||[];cbseSubjects=b.data||[];const sel=$id('cbseExamSelect');if(sel){const old=activeCbseId||sel.value;sel.innerHTML='<option value="">Select exam session</option>'+cbseSessions.map(x=>`<option value="${safe(x.id)}">${safe(x.exam_name)} · ${safe(x.academic_session)}</option>`).join('');if(cbseSessions.some(x=>String(x.id)===String(old)))sel.value=old;else if(cbseSessions[0])sel.value=cbseSessions[0].id;activeCbseId=sel.value}
 const sr=$id('cbseSessionsRows');if(sr)sr.innerHTML=cbseSessions.map(x=>`<tr><td>${safe(x.exam_name)}</td><td>${safe(x.class_name)}</td><td>${safe(x.academic_session)}</td><td><span class="badge ${x.is_published?'ok':'warn'}">${x.is_published?'Published':'Draft'}</span></td><td><button class="btn light" type="button" data-cbse-edit-session="${safe(x.id)}">Edit</button> <button class="btn ${x.is_published?'light':'gold'}" type="button" data-cbse-publish="${safe(x.id)}:${!x.is_published}">${x.is_published?'Unpublish':'Publish'}</button> <button class="btn danger" type="button" data-cbse-delete-session="${safe(x.id)}">Delete</button></td></tr>`).join('')||'<tr><td colspan="5">No exam sessions created.</td></tr>';renderCbseSubjects();}
 function renderCbseSubjects(){const t=$id('cbseSubjectsRows');if(!t)return;const rows=cbseSubjects.filter(x=>String(x.exam_id)===String(activeCbseId));t.innerHTML=rows.map(x=>`<tr><td>${safe(x.subject_name)}</td><td>${dateLabel(x.exam_date)}</td><td>${safe(cbseDay(x.exam_date))}</td><td>${timeLabel(x.start_time)}${x.end_time?' – '+timeLabel(x.end_time):''}</td><td>${safe(cbseSessions.find(s=>String(s.id)===String(x.exam_id))?.exam_name||'—')}</td><td><button class="btn light" type="button" data-cbse-edit-subject="${safe(x.id)}">Edit</button> <button class="btn danger" type="button" data-cbse-delete-subject="${safe(x.id)}">Delete</button></td></tr>`).join('')||'<tr><td colspan="6">No subjects added for this session yet.</td></tr>'}
 function clearCbseForm(id){const f=$id(id);if(f){f.reset();f.elements.id.value='';if(id==='cbseSubjectForm'&&activeCbseId)f.elements.exam_id.value=activeCbseId}const msg=$id(id==='cbseSessionForm'?'cbseSessionMsg':'cbseSubjectMsg');if(msg)msg.textContent=''}
 document.addEventListener('change',e=>{if(e.target.id==='cbseExamSelect'){activeCbseId=e.target.value;renderCbseSubjects()}});
 document.addEventListener('submit',async e=>{
  if(e.target.getAttribute('id')==='cbseSessionForm'){e.preventDefault();const f=e.target,fd=new FormData(f),id=fd.get('id');const row={exam_name:fd.get('exam_name'),class_name:fd.get('class_name'),academic_session:fd.get('academic_session'),instructions:fd.get('instructions')||null};try{const q=id?sb.from('public_exam_sessions').update(row).eq('id',id):sb.from('public_exam_sessions').insert(row);const {error}=await q;if(error)throw error;clearCbseForm('cbseSessionForm');await fetchCbse();toast(id?'CBSE exam session updated.':'CBSE exam session saved.')}catch(err){$id('cbseSessionMsg').textContent=err.message;toast(err.message)}}
  if(e.target.getAttribute('id')==='cbseSubjectForm'){e.preventDefault();const f=e.target,fd=new FormData(f),id=fd.get('id'),row={exam_id:fd.get('exam_id'),subject_name:fd.get('subject_name'),exam_date:fd.get('exam_date'),start_time:fd.get('start_time')||null,end_time:fd.get('end_time')||null,display_order:Number(fd.get('display_order')||0),instructions:fd.get('instructions')||null};try{if(row.start_time&&row.end_time&&row.end_time<=row.start_time)throw new Error('End time must be later than start time.');const q=id?sb.from('public_date_sheet_subjects').update(row).eq('id',id):sb.from('public_date_sheet_subjects').insert(row);const {error}=await q;if(error)throw error;activeCbseId=row.exam_id;clearCbseForm('cbseSubjectForm');await fetchCbse();toast(id?'CBSE subject updated.':'CBSE subject saved.')}catch(err){$id('cbseSubjectMsg').textContent=err.message;toast(err.message)}}
 });
 document.addEventListener('click',async e=>{
  if(e.target.id==='cbseSessionClear'){clearCbseForm('cbseSessionForm');return}if(e.target.id==='cbseSubjectClear'){clearCbseForm('cbseSubjectForm');return}
  const es=e.target.closest('[data-cbse-edit-session]');if(es){const r=cbseSessions.find(x=>String(x.id)===es.dataset.cbseEditSession),f=$id('cbseSessionForm');if(r)Object.entries(r).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v??''});f.scrollIntoView({behavior:'smooth',block:'center'});return}
  const ep=e.target.closest('[data-cbse-publish]');if(ep){const [id,val]=ep.dataset.cbsePublish.split(':');const {error}=await sb.from('public_exam_sessions').update({is_published:val==='true'}).eq('id',id);if(error)return toast(error.message);await fetchCbse();toast(val==='true'?'CBSE date sheet published.':'CBSE date sheet unpublished.');return}
  const esd=e.target.closest('[data-cbse-delete-session]');if(esd){if(!confirm('Delete this exam session? Its subject rows may need to be deleted first.'))return;const {error}=await sb.from('public_exam_sessions').delete().eq('id',esd.dataset.cbseDeleteSession);if(error)return toast(error.message);activeCbseId='';await fetchCbse();toast('Exam session deleted.');return}
  const sj=e.target.closest('[data-cbse-edit-subject]');if(sj){const r=cbseSubjects.find(x=>String(x.id)===sj.dataset.cbseEditSubject),f=$id('cbseSubjectForm');if(r)Object.entries(r).forEach(([k,v])=>{if(f.elements[k])f.elements[k].value=v??''});f.scrollIntoView({behavior:'smooth',block:'center'});return}
  const sd=e.target.closest('[data-cbse-delete-subject]');if(sd){if(!confirm('Delete this subject row?'))return;const {error}=await sb.from('public_date_sheet_subjects').delete().eq('id',sd.dataset.cbseDeleteSubject);if(error)return toast(error.message);await fetchCbse();toast('Subject row deleted.')}
 });
 const oldAdmin=loadAdmin;
 loadAdmin=async function(){await oldAdmin();try{await fetchAdminSchedules()}catch(e){toast('Schedule tables: '+e.message)}try{await fetchCbse()}catch(e){toast('CBSE tables: '+e.message)}};
 const oldMember=loadMember;
 loadMember=async function(id){await oldMember(id);try{await memberScheduleData(id)}catch(e){toast('Could not load published schedules: '+e.message)}};
})();

// RL-33 Event Branch: Supabase CRUD + admin register + member timeline.
(function(){
 const eventDateLabel = value => {
  if(!value) return 'Date to be announced';
  const raw=String(value).slice(0,10),parts=raw.split('-');
  if(parts.length!==3)return raw;
  return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'short',year:'numeric'}).format(new Date(Date.UTC(Number(parts[0]),Number(parts[1])-1,Number(parts[2]),6,30)));
 };
 const eventTimeLabel = value => {
  if(!value)return '';
  const [h,m]=String(value).slice(0,5).split(':').map(Number);
  if(!Number.isFinite(h)||!Number.isFinite(m))return String(value).slice(0,5);
  const d=new Date();d.setHours(h,m,0,0);
  return d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
 };
 const eventDateInput = value => value ? String(value).slice(0,10) : '';
 let eventRows=[];
 function renderAdminEvents(){
  const body=$('adminEventRows');if(!body)return;
  const sorted=[...eventRows].sort((a,b)=>String(b.event_date||'').localeCompare(String(a.event_date||'')));
  body.innerHTML=sorted.map(x=>{
   const time=[eventTimeLabel(x.start_time),eventTimeLabel(x.end_time)].filter(Boolean).join(' – ')||'—';
   return `<tr><td><b>${esc(x.event_name)}</b><small style="display:block;color:var(--muted,#777)">${esc(x.event_category||'RL-33 Event')}</small></td><td>${esc(eventDateLabel(x.event_date))}</td><td>${esc(time)}</td><td>${esc(x.venue||'—')}</td><td>${x.audience==='all'?'All members':'Selected members'}</td><td><span class="badge ${x.is_published?'ok':'warn'}">${x.is_published?'Published':'Draft'}</span><div class="member-admin-actions" style="margin-top:7px"><button class="btn light" type="button" data-event-view="${esc(x.id)}">View letter</button><button class="btn light" type="button" data-event-edit="${esc(x.id)}">Edit</button><button class="btn ${x.is_published?'light':'gold'}" type="button" data-event-publish="${esc(x.id)}">${x.is_published?'Unpublish':'Publish'}</button><button class="btn danger" type="button" data-event-delete="${esc(x.id)}">Delete</button></div></td></tr>`;
  }).join('')||'<tr><td colspan="6" class="rl-empty">No events have been created yet.</td></tr>';
 }
 function renderMemberEvents(rows){
  const box=$('memberEventCards');if(!box)return;
  const nowKey=eventDateInput(today());
  const sorted=[...rows].sort((a,b)=>String(a.event_date||'').localeCompare(String(b.event_date||'')));
  const eventById=new Map(sorted.map(x=>[String(x.id),x]));
  box.innerHTML=sorted.map(x=>{
   const d=eventDateInput(x.event_date),ms=v=>{const [y,m,day]=String(v).split('-').map(Number);return Date.UTC(y,m-1,day)};
   const days=d?Math.round((ms(d)-ms(nowKey))/86400000):null;
   const countdown=days===null?'Date to be announced':days>1?`${days} days to go`:days===1?'Tomorrow':days===0?'Today':`${Math.abs(days)} days ago`;
   const time=[eventTimeLabel(x.start_time),eventTimeLabel(x.end_time)].filter(Boolean).join(' – ');
   const category=String(x.event_category||'RL-33 Official Event');
   const shortDescription=String(x.description||'Official event details and instructions will be available in the complete letter.');
   const short=shortDescription.length>112?shortDescription.slice(0,109).trimEnd()+'…':shortDescription;
   return `<article class="rl-event-card rl-event-compact-card">
     <div class="rl-event-card-top"><span class="rl-card-kicker">${esc(category)}</span><span class="rl-event-mini-mark">RL-33</span></div>
     <h3>${esc(x.event_name)}</h3>
     <p class="rl-event-summary">${esc(short)}</p>
     <div class="rl-event-meta"><span>${esc(eventDateLabel(x.event_date))}</span>${time?`<span>${esc(time)}</span>`:''}${x.venue?`<span>${esc(x.venue)}</span>`:''}</div>
     <div class="rl-event-card-bottom"><span class="badge ${days!==null&&days>=0?'ok':'warn'}">${esc(countdown)}</span><button class="rl-event-open" type="button" data-open-event="${esc(x.id)}">OPEN EVENT DETAILS <b>→</b></button></div>
   </article>`;
  }).join('')||'<div class="rl-event-empty"><b>No upcoming events</b><span>Published RL-33 events will appear here.</span></div>';

  box.onclick=e=>{
   const button=e.target.closest('[data-open-event]');
   if(!button)return;
   const item=eventById.get(String(button.dataset.openEvent));
   if(!item)return;
   const time=[eventTimeLabel(item.start_time),eventTimeLabel(item.end_time)].filter(Boolean).join(' – ')||'To be announced';
   const date=eventDateLabel(item.event_date);
   const modal=$('rl33EventLetterModal');
   if(!modal)return;
   $('rl33EventLetterContent').innerHTML=`
     <div class="rl-event-letter-kicker">RL-33 STUDIOS · OFFICIAL EVENT LETTER</div>
     <div class="rl-event-letter-head"><span>${esc(item.event_category||'OFFICIAL RL-33 EVENT')}</span><small>AUTHORISED PROGRAMME</small></div>
     <h2>${esc(item.event_name||'RL-33 Official Event')}</h2>
     <div class="rl-event-letter-meta">
       <div><small>DATE</small><b>${esc(date)}</b></div>
       <div><small>TIME</small><b>${esc(time)}</b></div>
       <div><small>VENUE</small><b>${esc(item.venue||'To be announced')}</b></div>
     </div>
     <section><h3>Official Announcement</h3><p>${esc(item.description||'Further information will be shared by RL-33 Administration.').replace(/\\n/g,'<br>')}</p></section>
     ${item.preparation?`<section class="rl-letter-preparation"><h3>Preparation & Instructions</h3><p>${esc(item.preparation)}</p></section>`:''}
     <section><h3>Participation</h3><p>${item.audience==='all'?'All RL-33 members are invited to participate.':'Participation details will be communicated by RL-33 Administration.'}</p></section>
     <div class="rl-event-letter-signature"><img src="sign.png" alt="Captain Lakshmi Gupta signature"><div><b>Lakshmi Gupta</b><small>CAPTAIN · RL-33</small><span>By the Authority of RL-33 Administration</span></div></div>`;
   modal.classList.add('show');
   document.body.classList.add('rl-event-modal-open');
  };
 }
 async function fetchAdminEvents(){
  const {data,error}=await sb.from('public_events').select('*').order('event_date',{ascending:true,nullsFirst:false});
  if(error)throw error;eventRows=data||[];window.__rl33AdminEventRows=eventRows;renderAdminEvents();
 }
 async function fetchMemberEvents(){
  const {data,error}=await sb.from('public_events').select('id,event_name,description,event_date,venue,is_published,event_category,start_time,end_time,audience,preparation').eq('is_published',true).eq('audience','all').order('event_date',{ascending:true,nullsFirst:false});
  if(error)throw error;renderMemberEvents(data||[]);
 }
 function clearEventForm(){
  const f=$('rl33EventForm');if(!f)return;f.reset();$('eventEditId').value='';$('eventSaveButton').textContent='Save Event';$('eventAudience').value='all';
 }
 const eventForm=$('rl33EventForm');
 if(eventForm){
  eventForm.addEventListener('submit',async e=>{
   e.preventDefault();
   const id=$('eventEditId').value;
   const date=$('eventDate').value;
   const start=$('eventStart').value||null,end=$('eventEnd').value||null;
   if(start&&end&&end<=start)return toast('End time must be later than start time.');
   const audience=$('eventAudience').value;
   if(audience!=='all')return toast('Selected-member events are not enabled yet. Please choose All members.');
   const row={event_name:$('eventTitle').value.trim(),event_category:$('eventCategory').value,event_date:date?`${date}T12:00:00Z`:null,start_time:start,end_time:end,venue:$('eventVenue').value.trim()||null,audience,preparation:$('eventPreparation').value.trim()||null,description:$('eventDescription').value.trim()||null,updated_at:new Date().toISOString()};
   if(!row.event_name||!date)return toast('Please enter event title and date.');
   const btn=$('eventSaveButton');btn.disabled=true;btn.textContent='Saving…';
   try{
    const q=id?sb.from('public_events').update(row).eq('id',id):sb.from('public_events').insert(row);
    const {error}=await q;if(error)throw error;
    clearEventForm();await fetchAdminEvents();toast(id?'Event updated successfully.':'Event saved as draft. Publish it from the Event Register.');
   }catch(err){toast('Event save failed: '+(err.message||err));}
   finally{btn.disabled=false;btn.textContent=$('eventEditId').value?'Update Event':'Save Event';}
  });
  eventForm.addEventListener('reset',()=>{setTimeout(()=>{if($('eventEditId'))$('eventEditId').value='';if($('eventSaveButton'))$('eventSaveButton').textContent='Save Event';},0)});
 }
 document.addEventListener('click',async e=>{
  const edit=e.target.closest('[data-event-edit]');
  if(edit){const x=eventRows.find(r=>String(r.id)===edit.dataset.eventEdit);if(!x)return;
   $('eventEditId').value=x.id;$('eventTitle').value=x.event_name||'';$('eventCategory').value=x.event_category||'Official RL-33 Event';$('eventDate').value=eventDateInput(x.event_date);$('eventStart').value=x.start_time||'';$('eventEnd').value=x.end_time||'';$('eventVenue').value=x.venue||'';$('eventAudience').value=x.audience||'all';$('eventPreparation').value=x.preparation||'';$('eventDescription').value=x.description||'';$('eventSaveButton').textContent='Update Event';$('rl33EventForm').scrollIntoView({behavior:'smooth',block:'center'});return;
  }
  const publish=e.target.closest('[data-event-publish]');
  if(publish){const x=eventRows.find(r=>String(r.id)===publish.dataset.eventPublish);if(!x)return;const next=!x.is_published;const {error}=await sb.from('public_events').update({is_published:next,updated_at:new Date().toISOString()}).eq('id',x.id);if(error)return toast('Publish update failed: '+error.message);try{await fetchAdminEvents();toast(next?'Event published.':'Event unpublished.')}catch(err){toast(err.message)}return;}
  const del=e.target.closest('[data-event-delete]');
  if(del){const x=eventRows.find(r=>String(r.id)===del.dataset.eventDelete);if(!x||!confirm(`Delete event “${x.event_name}”? This cannot be undone.`))return;const {error}=await sb.from('public_events').delete().eq('id',x.id);if(error)return toast('Delete failed: '+error.message);if($('eventEditId').value===String(x.id))clearEventForm();try{await fetchAdminEvents();toast('Event deleted.')}catch(err){toast(err.message)} }
 });
 const baseAdminLoad=loadAdmin;
 loadAdmin=async function(){await baseAdminLoad();try{await fetchAdminEvents()}catch(e){toast('Event register could not load: '+e.message)}};
 const baseMemberLoad=loadMember;
 loadMember=async function(id){await baseMemberLoad(id);try{await fetchMemberEvents()}catch(e){toast('Published events could not load: '+e.message)}};
})();


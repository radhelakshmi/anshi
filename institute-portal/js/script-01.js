
const sb=window.supabase.createClient('https://brlptuyehzdrduslnzeg.supabase.co','sb_publishable_qzyAVRpJJ69mHw9Y3PQ30w_LsIgWgg2');const $=id=>document.getElementById(id),today=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).reduce((a,x)=>(a[x.type]=x.value,a),{});return `${p.year}-${p.month}-${p.day}`},month=()=>today().slice(0,7),money=n=>'₹'+Number(n||0).toLocaleString('en-IN'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let role='admin',D={students:[],attendance:[],fees:[],studentTests:[],members:[],missions:[],targets:[],reports:[],memberTests:[],studySessions:[],notices:[]},currentMember='',reviewId=null;

async function debugStudyAuth() {
    const { data, error } = await sb.auth.getUser();

    console.log("STUDY AUTH DEBUG:", {
        userId: data?.user?.id ?? null,
        email: data?.user?.email ?? null,
        currentMember: currentMember,
        error: error?.message ?? null
    });
}

debugStudyAuth();function toast(x){$('toast').textContent=x;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2500)}function openModal(id){$(id).classList.add('show')}function closeModal(id){$(id).classList.remove('show')}document.querySelectorAll('.modalbg').forEach(x=>x.onclick=e=>{if(e.target===x)x.classList.remove('show')});
const loginRoleCopy={admin:{kicker:"THE CAPTAIN'S DESK",title:'Welcome, Captain.',subtitle:'Lead with integrity. Govern with responsibility. Inspire through action.',label:'Admin registered email',placeholder:'Enter registered email'},student:{kicker:'THE ACADEMIC JOURNEY',title:'Welcome, Scholar.',subtitle:'Every day of discipline builds a stronger tomorrow.',label:'Student ID',placeholder:'Enter Student ID'},member:{kicker:'THE RL-33 COMMUNITY',title:'Welcome, Member.',subtitle:'Your commitment matters. Your contribution makes us stronger.',label:'Member ID',placeholder:'Enter Member ID'}};
function setLoginRole(nextRole){role=nextRole;document.querySelectorAll('[data-role]').forEach(x=>x.classList.toggle('active',x.dataset.role===role));const copy=loginRoleCopy[role];$('loginRoleKicker').textContent=copy.kicker;$('loginRoleTitle').textContent=copy.title;$('loginRoleSubtitle').textContent=copy.subtitle;$('loginLabel').textContent=copy.label;$('loginId').placeholder=copy.placeholder;$('loginMsg').textContent='';}
document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>setLoginRole(b.dataset.role));
$('toggleLoginPassword').onclick=()=>{const input=$('loginPassword');const showing=input.type==='password';input.type=showing?'text':'password';$('toggleLoginPassword').textContent=showing?'Hide':'Show';$('toggleLoginPassword').setAttribute('aria-label',showing?'Hide password':'Show password')};
$('loginForm').onsubmit=async e=>{e.preventDefault();$('loginMsg').textContent='Signing in…';try{const id=$('loginId').value.trim();const email=role==='student'?`${id.toLowerCase()}@students.rl-institute.invalid`:role==='member'?`${id.toLowerCase()}@members.rl33.invalid`:id;const {data,error}=await sb.auth.signInWithPassword({email,password:$('loginPassword').value});if(error)throw error;const p=await sb.from('profiles').select('role,student_id,member_id').eq('user_id',data.user.id).single();if(p.error)throw p.error;if(!p.data||p.data.role!==role)throw new Error('Account role does not match selected login.');await openPortal(role,p.data);$('loginMsg').textContent='';}catch(x){$('loginMsg').textContent='Login failed: '+(x?.message||'Please try again.');}};
/* Dashboard turant kholo, records peeche load hote rahen */
async function openPortal(kind,profile){
 const job=kind==='admin'?loadAdmin():kind==='student'?loadStudent(profile.student_id):loadMember(profile.member_id);
 const portal=$(kind==='admin'?'adminApp':kind==='student'?'studentPortal':'memberPortal');
 const note=document.createElement('div');note.setAttribute('role','status');note.textContent='⏳ Records load ho rahe hain…';
 note.style.cssText='position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:99999;background:#5b1a3a;color:#fff;padding:10px 18px;border-radius:99px;font-weight:700;white-space:nowrap;box-shadow:0 6px 20px #0005';
 portal.inert=true;portal.classList.remove('hidden');$('loginGate').classList.add('hidden');document.body.appendChild(note);
 try{await job}
 catch(x){portal.classList.add('hidden');$('loginGate').classList.remove('hidden');throw x}
 finally{portal.inert=false;note.remove()}
}
async function signOut(){await sb.auth.signOut();location.reload()}function showPage(p){if(p==='memberdossier'){p='memberreports';setTimeout(()=>document.getElementById('adminComprehensiveAssessment')?.scrollIntoView({behavior:'smooth',block:'start'}),80);}document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+p));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===p));$('pageTitle').textContent=({home:'Central Dashboard',institute:'RL-INSTITUTE',members:'RL-33 Members',cbsebranch:'CBSE Board Schedule',schoolbranch:'School Examination',rlexambranch:'RL-33 Examination Branch',eventbranch:'RL-33 Event Branch'}[p]||p);if(p==='studentreports')renderStudentReport();if(p==='memberreports')renderMemberProgress();if(p==='memberdossier')renderRl33Dossier('admin')};document.querySelectorAll('.nav button[data-page]').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
/* Supabase ek baar me 1000 rows deta hai, isliye tukdon me poora data */
async function rlAll(t,s){let out=[];for(let f=0;;f+=1000){const r=await sb.from(t).select(s).order('id').range(f,f+999);if(r.error)return r;out=out.concat(r.data||[]);if((r.data||[]).length<1000)return{data:out,error:null}}}
/* April-May ka reconstructed data: sirf dikhane ke liye, label ke saath. Load na ho to dashboard chalta rahe. */
async function rlHistory(id){let out=[];for(let n=0;;n+=1000){let q=sb.from('rl33_member_progress_reports').select('*').eq('record_origin','Historical Reconstruction');if(id)q=q.eq('member_id',id);const r=await q.order('member_id').order('report_date').order('id').range(n,n+999);if(r.error){console.warn('history',r.error.message);return out}out=out.concat((r.data||[]).map(x=>({...x,id:'H'+x.id,status:'Approved',reconstructed:true})));if((r.data||[]).length<1000)return out}}
async function loadAdmin(){const qs=[['students','*'],['attendance','*'],['fee_payments','*'],['test_marks','*'],['members','*'],['member_missions','*'],['member_targets','*'],['member_daily_reports','*'],['member_tests','*'],['member_notices','*'],['member_study_sessions','*']];let rs=await Promise.all(qs.map(([t,s])=>rlAll(t,s)));let bad=rs.find(x=>x.error);if(bad)throw bad.error;[D.students,D.attendance,D.fees,D.studentTests,D.members,D.missions,D.targets,D.reports,D.memberTests,D.notices]=rs.map(x=>x.data||[]);let pr=await sb.from('profiles').select('user_id,role,member_id');D.profiles=pr.error?[]:(pr.data||[]);D.studySessions=rs[10]?.data||[];D.reports=D.reports.concat(await rlHistory());D.reports.sort((a,b)=>String(b.report_date).localeCompare(String(a.report_date)));D.targets.sort((a,b)=>String(b.target_date).localeCompare(String(a.target_date)));renderAdmin()}
function memberName(id){return D.members.find(x=>x.id===id)?.full_name||id}function studentName(id){return D.students.find(x=>x.id===id)?.full_name||id}function opts(a,name){return '<option value="">Select</option>'+a.map(x=>`<option value="${esc(x.id)}">${esc(x.id)} — ${esc(x[name])}</option>`).join('')}

function noticeAuthor(n,profiles,members){
 const p=(profiles||[]).find(x=>x.user_id===n.created_by);
 if(p&&p.member_id){const m=(members||[]).find(x=>String(x.id)===String(p.member_id));if(m)return `${m.full_name} · Member ID: ${m.id}`;}
 if(p&&p.role==='admin')return 'RL-33 Administration · Admin';
 return 'RL-33 Administration';
}
function renderNoticeCards(items,profiles=[],mode='member'){
 const allowed=(items||[]).filter(n=>{const a=String(n.audience||'Everyone').toLowerCase();return mode==='admin'||a==='everyone'||a==='all members';}).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
 return allowed.map(n=>{const pr=String(n.priority||'Normal'),cls=pr.toLowerCase()==='urgent'?'urgent':pr.toLowerCase()==='important'?'important':'',dt=n.created_at?new Date(n.created_at).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'',message=String(n.message||''),preview=message.length>300?message.slice(0,300).trimEnd()+'…':message,author=noticeAuthor(n,profiles,D.members||[]);return `<article class="notice-premium"><div class="notice-top"><span class="notice-tag ${cls}">${esc(pr.toUpperCase())}</span><span class="muted" style="font-size:11px">${esc(n.audience||'Everyone')} ${dt?'· '+esc(dt):''}</span></div><div class="notice-title">${esc(n.title)}</div><div class="notice-message notice-message-preview">${esc(preview)}</div>${message.length>300?`<button type="button" class="btn light notice-read-more" onclick="openNoticeReadMore(this)" data-notice-title="${esc(n.title||'Official Notice')}" data-notice-message="${esc(message)}" data-notice-author="${esc(author)}" data-notice-date="${esc(dt)}">Read More</button>`:''}<div class="notice-by">PUBLISHED BY · ${esc(author)}</div></article>`;}).join('')||'<div class="card pad muted">No notices have been published for this audience yet.</div>';
}
function openNoticeReadMore(button){
 let modal=document.getElementById('rl33PublicNoticeModal');
 if(!modal){modal=document.createElement('div');modal.id='rl33PublicNoticeModal';modal.className='rl33-notice-modal';modal.hidden=true;modal.innerHTML='<div class="rl33-notice-modal-backdrop" data-public-notice-close></div><section class="rl33-notice-modal-panel" role="dialog" aria-modal="true" aria-labelledby="rl33PublicNoticeTitle"><button type="button" class="rl33-notice-modal-close" data-public-notice-close aria-label="Close notice">×</button><span class="rl33-notice-modal-kicker">RL-33 · OFFICIAL NOTICE</span><h3 id="rl33PublicNoticeTitle"></h3><div class="rl33-notice-modal-meta"></div><div class="rl33-notice-modal-message"></div></section>';document.body.appendChild(modal);modal.addEventListener('click',e=>{if(e.target.closest('[data-public-notice-close]'))modal.hidden=true});}
 modal.querySelector('#rl33PublicNoticeTitle').textContent=button.dataset.noticeTitle||'Official Notice';
 modal.querySelector('.rl33-notice-modal-meta').textContent=[button.dataset.noticeDate,button.dataset.noticeAuthor].filter(Boolean).join(' · ');
 modal.querySelector('.rl33-notice-modal-message').textContent=button.dataset.noticeMessage||'No additional details.';
 modal.hidden=false;
}

const joinedBy=(s,m)=>{const j=String(s.joining_date||'').slice(0,m.length);return !j||j<=m};
function renderAdmin(){$('iStudents').textContent=D.students.length;$('iTests').textContent=D.studentTests.length;let mk=month();$('iCollected').textContent=money(D.fees.filter(x=>String(x.fee_month).slice(0,7)===mk).reduce((a,x)=>a+Number(x.amount),0));$('iPending').textContent=money(D.students.filter(s=>joinedBy(s,mk)).reduce((a,s)=>a+Math.max(0,Number(s.monthly_fee)-D.fees.filter(x=>x.student_id===s.id&&String(x.fee_month).slice(0,7)===mk).reduce((b,x)=>b+Number(x.amount),0)),0));$('studentsTable').innerHTML=D.students.map(s=>`<tr><td>${esc(s.id)}</td><td><b>${esc(s.full_name)}</b></td><td>${esc(s.class_name)}</td><td>${money(s.monthly_fee)}</td><td>${esc(s.status)}</td></tr>`).join('');$('membersTable').innerHTML=D.members.map(m=>`<tr><td>${esc(m.id)}</td><td><b>${esc(m.full_name)}</b></td><td>${esc(m.position)}</td><td>${esc(m.designation||'—')}</td><td>${esc(m.status)}</td><td><div class="member-admin-actions"><button class="btn light" onclick="editMember('${esc(m.id)}')">Edit Profile</button><button class="btn gold" onclick="adminOpenMemberCard('${esc(m.id)}')">ID Card</button></div></td></tr>`).join('');$('mCount').textContent=D.members.length;$('mPending').textContent=D.reports.filter(x=>x.status==='Submitted').length;$('mMissions').textContent=D.missions.filter(x=>x.status==='Active').length;$('mApproved').textContent=D.reports.filter(x=>x.status==='Approved').length;let so=opts(D.students,'full_name'),mo=opts(D.members,'full_name');['fpStudent','smStudent','reportStudent'].forEach(id=>$(id).innerHTML=so);['miMember','taMember','mtMember','progressMember','dossierAdminMember'].forEach(id=>{if($(id)){const old=$(id).value;$(id).innerHTML=mo;if(old&&D.members.some(m=>String(m.id)===String(old)))$(id).value=old;else if(id==='dossierAdminMember'&&D.members.length)$(id).value=D.members[0].id;}});if($('cmrMember'))$('cmrMember').innerHTML=mo;renderAttendance();renderFees();$('studentTestsTable').innerHTML=D.studentTests.sort((a,b)=>String(b.test_date).localeCompare(a.test_date)).map(x=>`<tr><td>${esc(studentName(x.student_id))}</td><td>${esc(x.test_name)}</td><td>${esc(x.test_date)}</td><td><b>${x.marks_obtained}/${x.total_marks}</b></td><td>${esc(x.teacher_remark||'')}</td></tr>`).join('');renderReviews();renderMissions();$('memberTestsTable').innerHTML=D.memberTests.map(x=>`<tr><td>${esc(memberName(x.member_id))}</td><td>${esc(x.test_type)}</td><td>${esc(x.subject)}</td><td>${esc(x.test_name)}</td><td><b>${x.marks_obtained}/${x.total_marks}</b></td><td>${esc(x.test_date)}</td></tr>`).join('');$('noticesList').innerHTML=renderNoticeCards(D.notices,D.profiles||[],'admin');renderRl33Dossier('admin')}
function renderAttendance(){let d=$('attDate').value||today();$('attDate').value=d;$('attTable').innerHTML=D.students.filter(s=>joinedBy(s,d)).map(s=>{let r=D.attendance.find(x=>x.student_id===s.id&&x.attendance_date===d);return `<tr><td>${esc(s.full_name)}</td><td>${esc(s.class_name)}</td><td><select class="field att" data-id="${esc(s.id)}"><option></option>${['Present','Absent','Late','Leave'].map(v=>`<option ${r?.status===v?'selected':''}>${v}</option>`).join('')}</select></td></tr>`}).join('')}
$('attDate').onchange=renderAttendance;function markAll(v){document.querySelectorAll('.att').forEach(x=>x.value=v)}async function saveAttendance(){let {data:{user}}=await sb.auth.getUser(),rows=[...document.querySelectorAll('.att')].filter(x=>x.value).map(x=>({student_id:x.dataset.id,attendance_date:$('attDate').value,status:x.value,marked_by:user.id}));let r=await sb.from('attendance').upsert(rows,{onConflict:'student_id,attendance_date'});if(r.error)return toast(r.error.message);await loadAdmin();toast('Attendance saved')}
function renderFees(){let mk=$('feeMonth').value||month();$('feeMonth').value=mk;$('feeTable').innerHTML=D.students.map(s=>{let paid=D.fees.filter(x=>x.student_id===s.id&&String(x.fee_month).slice(0,7)===mk).reduce((a,x)=>a+Number(x.amount),0),before=!joinedBy(s,mk),due=before?0:Math.max(0,Number(s.monthly_fee)-paid);return `<tr><td>${esc(s.full_name)}</td><td>${money(s.monthly_fee)}</td><td>${money(paid)}</td><td>${money(due)}</td><td><span class="badge ${due?'warn':'ok'}">${before?'Before admission':due?'Pending':'Paid'}</span></td></tr>`}).join('')}
function renderReviews(){$('reviewsTable').innerHTML=D.reports.sort((a,b)=>String(b.report_date).localeCompare(a.report_date)).map(r=>{const holiday=String(r.target_status||'').toLowerCase()==='holiday';return `<tr><td>${esc(r.report_date)}</td><td><b>${esc(memberName(r.member_id))}</b></td><td>${holiday?'<span class="rl-holiday-status-pill">HOLIDAY</span>':'STUDY'}</td><td>${holiday?'—':[r.session_1,r.session_2,r.session_3].filter(Boolean).length+'/3'}</td><td>${holiday?'—':r.revision_done?'Yes':'No'}</td><td>${holiday?'—':r.english_practice?'Yes':'No'}</td><td>${holiday?'—':(Number(r.study_minutes||0)/60).toFixed(1)+'h'}</td><td>${holiday?'—':Number(r.targets_completed??(r.target_status==='Completed'?3:r.target_status==='Partial'?1:0))+'/3'}</td><td>${holiday?esc(r.reflection||'—'):esc(r.better_work_note||r.reflection||'—')}</td><td><span class="badge ${r.status==='Approved'?'ok':r.status==='Returned'?'bad':'warn'}">${r.status}</span></td><td>${r.status==='Submitted'?`<button class="btn gold" onclick="openReview(${r.id})">${holiday?'Review Holiday':'Review Study'}</button>`:'—'}</td></tr>`}).join('')}
function missionDays(x){const ms=v=>{const [y,m,d]=String(v||'').slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d)};let now=ms(today()),a=ms(x.start_date),b=x.end_date?ms(x.end_date):null,total=b!==null?Math.max(1,Math.round((b-a)/86400000)+1):null,day=Math.max(1,Math.round((now-a)/86400000)+1),left=b!==null?Math.max(0,Math.ceil((b-now)/86400000)):null,pct=total?Math.max(0,Math.min(100,day/total*100)):0;return{day,left,total,pct}}
function renderMissions(){$('missionsList').innerHTML=D.missions.map(x=>{let d=missionDays(x),cat=x.category||'Academic';return `<div class="mission-admin-card"><div class="row"><div><span class="category-pill ${cat==='Character'?'character':''}">${esc(cat)}</span> <span class="badge">${esc(x.status)}</span><h3 style="margin:8px 0 2px">${esc(x.title)}</h3><b>${esc(memberName(x.member_id))}</b></div><button class="btn light" onclick="editMission(${x.id})">Edit</button></div><p class="muted">${esc(x.start_date)} → ${esc(x.end_date||'Ongoing')}${d.left!=null?' · '+d.left+' days left':''}</p><p><b>Lead:</b> ${esc(x.mission_lead||'—')} &nbsp; <b>Dedicated to:</b> ${esc(x.dedicated_to||'—')}</p><p>${esc(x.objective||'')}</p></div>`}).join('')||'<p class="muted">No missions.</p>';const todayIst=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date()),groups={};D.targets.filter(x=>x.target_date>=todayIst&&x.details!=='\u2063').forEach(x=>{const k=x.target_date+'|'+x.member_id;(groups[k]??=[]).push(x)});$('targetsList').innerHTML=Object.entries(groups).sort((a,b)=>a[0].localeCompare(b[0])).slice(0,10).map(([k,arr])=>{arr.sort((a,b)=>Number(a.sequence_no||0)-Number(b.sequence_no||0)||String(a.created_at||a.id||'').localeCompare(String(b.created_at||b.id||'')));let [date,mid]=k.split('|');return `<details class="daily-target-panel rl33-admin-target-disclosure"><summary class="daily-target-heading"><b>${esc(memberName(mid))}</b><span class="badge">${esc(date)} · ${arr.length}/3 targets</span><span class="rl33-admin-expand-hint">View targets</span></summary><div class="daily-target-grid">${[0,1,2].map(i=>arr[i]?`<div class="daily-target-card"><span class="target-number">0${i+1}</span><b>${esc(arr[i].title)}</b><p>${esc(arr[i].details||'')}</p><span class="notice-tag">${esc(arr[i].priority||'Normal')}</span></div>`:`<div class="daily-target-card empty"><span class="target-number">0${i+1}</span><b>Not set</b><p>Target not entered</p></div>`).join('')}</div></details>`}).join('')+(Object.keys(groups).length>10?`<p class="muted">${Object.keys(groups).length-10} more later dates will appear here.</p>`:'')||'<p class="muted">No targets assigned.</p>'}
function resetMissionForm(){$('missionForm').reset();$('miEditId').value='';$('missionModalTitle').textContent='Create Mission';$('miStart').value=today()}
function editMission(id){let x=D.missions.find(m=>m.id===id);if(!x)return;$('miEditId').value=x.id;$('miMember').value=x.member_id;$('miTitle').value=x.title;$('miCategory').value=x.category||'Academic';$('miPhase').value=x.phase||'';$('miLead').value=x.mission_lead||'';$('miDedicated').value=x.dedicated_to||'';$('miStatus').value=x.status;$('miStart').value=x.start_date;$('miEnd').value=x.end_date||'';$('miObjective').value=x.objective||'';$('missionModalTitle').textContent='Edit Mission';openModal('missionModal')}
$('studentForm').onsubmit=async e=>{e.preventDefault();let b={studentId:$('stId').value.trim(),password:$('stPass').value,fullName:$('stName').value.trim(),className:$('stClass').value.trim(),parentName:$('stParent').value.trim(),parentPhone:$('stPhone').value.replace(/\D/g,''),monthlyFee:Number($('stFee').value),joiningDate:$('stJoin').value||null,status:'Active',notes:''};let r=await sb.functions.invoke('create-student',{body:b});if(r.error||r.data?.error)return toast(r.data?.error||r.error.message);const bt=$('stBatch').value.trim();if(bt){const u=await sb.from('students').update({batch_time:bt}).eq('id',b.studentId);if(u.error)alert('Student created, but batch timing was not saved: '+u.error.message)}closeModal('studentModal');e.target.reset();await loadAdmin();toast('Student created')};
let memberPhotoPreviewUrl='';
$('mbPhoto').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;if(!/^image\/(png|jpeg|webp)$/.test(f.type))return toast('Please choose JPG, PNG or WebP image');if(f.size>5*1024*1024)return toast('Photo must be 5 MB or smaller');const u=URL.createObjectURL(f);$('mbPhotoPreview').src=u;$('mbPhotoPreview').style.display='block';$('mbPhotoStatus').textContent=f.name;});
function openAddMember(){ $('memberForm').reset();$('mbEditId').value='';$('mbId').readOnly=false;$('mbPass').required=true;$('mbPasswordHint').textContent='(minimum 8 characters)';$('mbPass').placeholder='Set initial password';$('memberModalTitle').textContent='Add RL-33 Member';$('memberSaveButton').textContent='Create Member Account';$('mbPhotoPreview').src='';$('mbPhotoPreview').style.display='none';$('mbPhotoStatus').textContent='No photo selected';$('memberForm').dataset.mode='add';openModal('memberModal');}
async function uploadMemberPhoto(file,memberId){
 if(!file)return null;
 const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
 const path=`${String(memberId).replace(/[^a-zA-Z0-9_-]/g,'_')}/${Date.now()}.${ext}`;
 const up=await sb.storage.from('member-photos').upload(path,file,{upsert:true,contentType:file.type,cacheControl:'3600'});
 if(up.error)throw new Error('Photo upload failed: '+up.error.message);
 const pub=sb.storage.from('member-photos').getPublicUrl(path);
 return pub.data.publicUrl;
}
$('memberForm').onsubmit=async e=>{
 e.preventDefault();
 const isEdit=e.currentTarget.dataset.mode==='edit',id=$('mbId').value.trim(),file=$('mbPhoto').files?.[0];
 if(!isEdit&&$('mbPass').value.length<8)return toast('Password must be at least 8 characters');
 try{
  $('memberSaveButton').disabled=true;$('memberSaveButton').textContent='Saving…';
  let photoUrl=isEdit?(D.members.find(x=>x.id===$('mbEditId').value)?.photo_url||null):null;
  if(file)photoUrl=await uploadMemberPhoto(file,id);
  const profileFields={aim:$('mbAim').value.trim()||null,session:$('mbSession').value.trim()||null,photo_url:photoUrl,inspired_by:$('mbInspired').value.trim()||null,devotee_of:$('mbDevotee').value.trim()||null,dream:$('mbDream').value.trim()||null,why:$('mbWhy').value.trim()||null};
  if(isEdit){
   const oldId=$('mbEditId').value;
   const row={full_name:$('mbName').value.trim(),position:$('mbPosition').value,designation:$('mbDesignation').value.trim()||null,responsibility:$('mbResponsibility').value.trim()||null,joining_date:$('mbJoin').value||null,status:$('mbStatus').value,...profileFields};
   const r=await sb.from('members').update(row).eq('id',oldId).select('id');
   if(r.error)throw r.error;
   if(!r.data?.length)throw new Error('Not saved: Supabase did not allow the update (check the RLS policy of the members table).');
  }else{
   const b={memberId:id,password:$('mbPass').value,fullName:$('mbName').value.trim(),position:$('mbPosition').value,designation:$('mbDesignation').value.trim(),responsibility:$('mbResponsibility').value.trim(),joiningDate:$('mbJoin').value||null,status:$('mbStatus').value,...profileFields};
   const r=await sb.functions.invoke('create-member',{body:b});
   if(r.error||r.data?.error)throw new Error(r.data?.error||r.error.message);
  }
  closeModal('memberModal');$('memberForm').reset();await loadAdmin();toast(isEdit?'Member profile updated':'Member account created');
 }catch(err){toast(err.message||'Could not save member');}
 finally{$('memberSaveButton').disabled=false;$('memberSaveButton').textContent=$('memberForm').dataset.mode==='edit'?'Save Member Changes':'Create Member Account';}
};
function editMember(id){
 const m=D.members.find(x=>x.id===id);if(!m)return;
 $('memberForm').reset();$('mbEditId').value=m.id;$('mbId').value=m.id;$('mbId').readOnly=true;
 $('mbPass').required=false;$('mbPass').value='';$('mbPass').placeholder='Password is managed in Supabase Auth';$('mbPasswordHint').textContent='(leave blank — password is not editable here)';
 $('mbName').value=m.full_name||'';$('mbPosition').value=m.position||'Member';$('mbDesignation').value=m.designation||'';
 $('mbJoin').value=m.joining_date||'';$('mbStatus').value=m.status||'Active';$('mbResponsibility').value=m.responsibility||'';
 $('mbAim').value=m.aim||'';$('mbSession').value=m.session||'';$('mbInspired').value=m.inspired_by||'';$('mbDevotee').value=m.devotee_of||'';
 $('mbDream').value=m.dream||'';$('mbWhy').value=m.why||'';$('mbPhotoPreview').src=m.photo_url||'';$('mbPhotoPreview').style.display=m.photo_url?'block':'none';$('mbPhotoStatus').textContent=m.photo_url?'Current member photo':'No photo uploaded';
 $('memberModalTitle').textContent='Edit Member Profile';$('memberSaveButton').textContent='Save Member Changes';$('memberForm').dataset.mode='edit';openModal('memberModal');
}
function memberCardMarkup(m){
 const activeMissions=(D.missions||[]).filter(x=>String(x.member_id)===String(m.id)&&x.status==='Active');
 const missionText=activeMissions.map(x=>x.title).join(' · ')||'No active mission assigned';
 const photo=m.photo_url||'';
 const photoHtml=photo?`<img class="idcard-photo" src="${esc(photo)}" alt="Member photo">`:`<div class="idcard-photo" style="display:grid;place-items:center;color:#7b3157;font-size:9px;font-weight:900">PHOTO</div>`;
 const front=`<article class="rl-idcard idcard-front"><div class="idcard-brand"><img src="logo.png" alt="RL-33"><div><strong>RL-33</strong><small>MEMBER MISSION CENTRE</small><em>ESTABLISHED 2024</em></div></div><div class="idcard-motto">ONE MISSION · NINE SOULS · ONE LEGACY</div>${photoHtml}<div class="idcard-name">${esc(m.full_name||'Member')}</div><div class="idcard-designation">${esc(m.designation||m.position||'Member')}</div><div class="idcard-id"><small>MEMBER ID</small><b>${esc(m.id)}</b></div><div class="idcard-front-meta"><div><small>SESSION</small><b>${esc(m.session||'Not recorded')}</b></div><div><small>AIM</small><b>${esc(m.aim||'Not recorded')}</b></div></div><div class="idcard-footer">OFFICIAL RL-33 MEMBER IDENTITY</div></article>`;
 const back=`<article class="rl-idcard idcard-back"><div class="idcard-brand"><img src="logo.png" alt="RL-33"><div><strong>RL-33</strong><small>MEMBER MISSION RECORD</small></div></div><div class="idcard-back-title">Mission Identity</div><div class="idcard-back-sub">SECOND ANNIVERSARY · 2026</div><div class="idcard-back-item"><small>JOINING DATE</small><b>${esc(m.joining_date||'Not recorded')}</b></div><div class="idcard-back-item"><small>RESPONSIBILITY</small><b>${esc(m.responsibility||'Not recorded')}</b></div><div class="idcard-back-item"><small>ASSIGNED MISSIONS</small><b>${esc(missionText)}</b></div><div class="idcard-back-item"><small>INSPIRED BY</small><b>${esc(m.inspired_by||'Not recorded')}</b></div><div class="idcard-back-item"><small>DEVOTEE OF</small><b>${esc(m.devotee_of||'Not recorded')}</b></div><div class="idcard-back-item"><small>DREAM</small><b>${esc(m.dream||'Not recorded')}</b></div><div class="idcard-back-item"><small>WHY / PURPOSE</small><b>${esc(m.why||'Not recorded')}</b></div><div class="idcard-signature idcard-captain-signature"><img src="sign.png" alt="Captain Signature" onerror="this.style.display='none'"><small>CAPTAIN · RL-33</small></div></article>`;
 return front+back;
}
function openMemberCard(){const m=D.members.find(x=>String(x.id)===String(currentMember));if(!m)return toast('Member record not loaded');$('idCardPrintArea').innerHTML=memberCardMarkup(m);openModal('memberCardModal');}
function adminOpenMemberCard(id){const m=D.members.find(x=>String(x.id)===String(id));if(!m)return; $('idCardPrintArea').innerHTML=memberCardMarkup(m);openModal('memberCardModal');}
function printMemberCard(){document.body.classList.add('print-idcard-mode');window.print();setTimeout(()=>document.body.classList.remove('print-idcard-mode'),700);}
$('missionForm').onsubmit=async e=>{e.preventDefault();let row={member_id:$('miMember').value,title:$('miTitle').value.trim(),category:$('miCategory').value,phase:$('miPhase').value.trim(),mission_lead:$('miLead').value.trim(),dedicated_to:$('miDedicated').value.trim(),objective:$('miObjective').value.trim(),start_date:$('miStart').value,end_date:$('miEnd').value||null,status:$('miStatus').value},id=$('miEditId').value,r=id?await sb.from('member_missions').update(row).eq('id',id):await sb.from('member_missions').insert(row);if(r.error)return toast(r.error.message);closeModal('missionModal');resetMissionForm();await loadAdmin();toast(id?'Mission updated':'Mission created')};$('targetForm').onsubmit=async e=>{e.preventDefault();let member=$('taMember').value,date=$('taDate').value,priority=$('taPriority').value,rows=[];for(let i=1;i<=3;i++){let title=$('taTitle'+i).value.trim();if(!title){if(i===1)return toast('Target 1 is required.');continue;}let h=Number($('taHours'+i).value),m=Number($('taMinutes'+i).value),planned=h*60+m;if(!Number.isInteger(h)||!Number.isInteger(m)||h<0||h>24||m<0||m>59||planned<=0)return toast('Set a valid duration greater than zero for Target '+i+'.');rows.push({member_id:member,target_date:date,title,details:$('taDetails'+i).value.trim(),priority,planned_minutes:planned,execution_status:'Not Started'});}if(!rows.length)return toast('Add at least one target.');let r=await sb.from('member_targets').insert(rows);if(r.error){if(String(r.error.message||'').toLowerCase().includes('planned_minutes'))return toast('Supabase migration required: add planned_minutes to member_targets first.');return toast(r.error.message);}closeModal('targetModal');e.target.reset();$('taDate').value=today();await loadAdmin();toast(rows.length+' daily target(s) saved')};
[2,3].forEach(i=>{['taHours','taMinutes'].forEach(k=>$(k+i).required=false);});function updateTargetPlanSummary(){let total=0,count=0;for(let i=1;i<=3;i++){if($('taTitle'+i).value.trim()){count++;total+=Number($('taHours'+i).value||0)*60+Number($('taMinutes'+i).value||0);}}$('targetPlanSummary').textContent=count+' target(s) assigned · Total planned duration: '+Math.floor(total/60)+'h '+(total%60)+'m.';}[1,2,3].forEach(i=>['taTitle','taHours','taMinutes'].forEach(k=>$(k+i).addEventListener('input',updateTargetPlanSummary)));$('memberTestForm').onsubmit=async e=>{e.preventDefault();let sc=Number($('mtScore').value),tot=Number($('mtTotal').value);if(sc>tot)return toast('Marks cannot exceed total');let r=await sb.from('member_tests').insert({member_id:$('mtMember').value,test_type:$('mtType').value,subject:$('mtSubject').value,test_name:$('mtName').value,test_date:$('mtDate').value,marks_obtained:sc,total_marks:tot,remark:$('mtRemark').value});if(r.error)return toast(r.error.message);closeModal('memberTestModal');e.target.reset();await loadAdmin();toast('Member test saved')};$('noticeForm').onsubmit=async e=>{e.preventDefault();let {data:{user}}=await sb.auth.getUser(),r=await sb.from('member_notices').insert({title:$('noTitle').value,message:$('noMessage').value,priority:$('noPriority').value,audience:$('noAudience').value,created_by:user.id});if(r.error)return toast(r.error.message);closeModal('noticeModal');e.target.reset();await loadAdmin();toast('Notice published')};
$('feeForm').onsubmit=async e=>{e.preventDefault();const fs=D.students.find(s=>s.id===$('fpStudent').value);if(fs&&!joinedBy(fs,$('fpMonth').value)&&!confirm('This month is before the admission date. Save anyway?'))return;let {data:{user}}=await sb.auth.getUser(),r=await sb.from('fee_payments').insert({receipt_number:'RL-'+Date.now(),student_id:$('fpStudent').value,amount:Number($('fpAmount').value),payment_date:$('fpDate').value,fee_month:$('fpMonth').value+'-01',payment_method:$('fpMethod').value,created_by:user.id});if(r.error)return toast(r.error.message);closeModal('feeModal');e.target.reset();await loadAdmin();toast('Payment saved')};$('studentTestForm').onsubmit=async e=>{e.preventDefault();let sc=Number($('smScore').value),tot=Number($('smTotal').value);if(sc>tot)return toast('Marks cannot exceed total');let r=await sb.from('test_marks').insert({student_id:$('smStudent').value,test_name:$('smTest').value,test_date:$('smDate').value,marks_obtained:sc,total_marks:tot,teacher_remark:$('smRemark').value});if(r.error)return toast(r.error.message);closeModal('studentTestModal');e.target.reset();await loadAdmin();toast('Student result saved')};

function openReview(id){
  reviewId=id;
  let r=D.reports.find(x=>x.id===id);
  if(!r)return;
  const holiday=String(r.target_status||'').toLowerCase()==='holiday';
  let sessions=[r.session_1,r.session_2,r.session_3].filter(Boolean).length;
  let targets=Number(r.targets_completed??(r.target_status==='Completed'?3:r.target_status==='Partial'?1:0));
  let auto=Math.min(10,sessions+(r.revision_done?2:0)+(r.english_practice?1:0)+(targets>=3?2:targets>=1?1:0)+(r.study_minutes>=120?1:0)+(r.better_work?1:0));
  $('reviewBody').innerHTML=holiday?`<div class="rl-review-holiday-banner">RL-33 OFFICIAL HOLIDAY DECLARATION</div><b>${esc(memberName(r.member_id))} · ${esc(r.report_date)}</b><p><b>Declaration type:</b> Holiday</p><p><b>Member's reason:</b> ${esc(r.reflection||'No reason supplied')}</p><p><b>Submitted:</b> ${r.submitted_at?new Date(r.submitted_at).toLocaleString('en-IN'):'—'}</p><p>This entry will be counted as a holiday only after Captain approval. It will not contribute to study hours, sessions, targets or academic score.</p>`:`<b>${esc(memberName(r.member_id))} · ${esc(r.report_date)}</b><p><b>Academic:</b> Sessions ${sessions}/3 · Revision ${r.revision_done?'Done':'No'} · English ${r.english_practice?'Done':'No'} · Targets ${targets}/3</p><p><b>Character / Routine:</b> Study ${(r.study_minutes/60).toFixed(1)}h · Screen ${(r.screen_minutes/60).toFixed(1)}h · Better work ${r.better_work?'Yes':'No'}</p><p>${esc(r.better_work_note||'')}</p><p><b>Reflection:</b> ${esc(r.reflection||'No reflection')}</p>`;
  $('reviewScore').closest('label')?.classList.toggle('hidden',holiday);
  $('reviewScore').value=holiday?'':auto;
  $('reviewRemark').value='';
  openModal('reviewModal');
}

async function reviewDecision(status){
  let {data:{user}}=await sb.auth.getUser();
  let reviewed=D.reports.find(x=>x.id===reviewId);
  const holiday=String(reviewed?.target_status||'').toLowerCase()==='holiday';
  let patch={status,admin_remark:$('reviewRemark').value};
  if(status==='Approved'){
    patch.score=holiday?null:Number($('reviewScore').value);
    patch.approved_at=new Date().toISOString();
    patch.approved_by=user.id;
  }else{
    patch.score=null;
    patch.approved_at=null;
    patch.approved_by=null;
  }
  let r=await sb.from('member_daily_reports').update(patch).eq('id',reviewId).eq('status','Submitted');
  if(r.error)return toast(r.error.message);
  closeModal('reviewModal');
  $('reviewScore').closest('label')?.classList.remove('hidden');
  await loadAdmin();
  toast(status==='Approved'?'Approved and locked':'Returned for correction');
}

function renderStudentReport(){
  let id=$('reportStudent').value,s=D.students.find(x=>x.id===id);
  if(!s)return $('studentReport').innerHTML='<p class="muted">Select a student.</p>';
  let tests=D.studentTests.filter(x=>x.student_id===id),att=D.attendance.filter(x=>x.student_id===id);
  let present=att.filter(x=>['Present','Late'].includes(x.status)).length;
  let avg=tests.length?tests.reduce((a,x)=>a+Number(x.marks_obtained)/Number(x.total_marks)*100,0)/tests.length:0;
  $('studentReport').innerHTML=`<div style="text-align:center"><img src="logo.png" style="width:80px"><h1>RL-INSTITUTE</h1><p>Stronger Foundation, Confident Learning.</p></div><hr><h2>${esc(s.full_name)}</h2><p>ID: ${esc(s.id)} · Class: ${esc(s.class_name)}</p><h3>Academic Summary</h3><p>Test Average: <b>${tests.length?avg.toFixed(1)+'%':'—'}</b> · Attendance: <b>${att.length?Math.round(present/att.length*100)+'%':'—'}</b></p><table><tr><th>Test</th><th>Date</th><th>Score</th></tr>${tests.map(x=>`<tr><td>${esc(x.test_name)}</td><td>${esc(x.test_date)}</td><td>${x.marks_obtained}/${x.total_marks}</td></tr>`).join('')}</table><p style="margin-top:30px">Admin Signature: ____________________</p>`;
}

function toggleProgressDates(){
  let period=$('progressPeriod')?.value||'weekly';
  let monthInput=$('progressMonth'),from=$('progressFrom'),to=$('progressTo');
  if(monthInput)monthInput.style.display=period==='monthly'?'':'none';
  if(from)from.style.display=period==='custom'?'':'none';
  if(to)to.style.display=period==='custom'?'':'none';
  if(period==='monthly'&&monthInput&&!monthInput.value)monthInput.value=month();
}

function rl33DossierGrade(p){return p>=90?'A+':p>=80?'A':p>=70?'B+':p>=60?'B':p>=50?'C':p>=40?'D':'E'}
function rl33DossierPeriod(from,to){return `${from||'Beginning'} — ${to||'Present'}`}
function applyRl33DossierPeriod(mode){
 const prefix=mode==='admin'?'dossierAdmin':'dossierMember',sel=$(prefix+'Period'),from=$(prefix+'From'),to=$(prefix+'To');if(!sel||!from||!to)return;
 const now=new Date(),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;let a,b;
 if(sel.value==='monthly'){a=new Date(now.getFullYear(),now.getMonth(),1);b=new Date(now.getFullYear(),now.getMonth()+1,0)}
 else if(sel.value==='quarterly'){const q=Math.floor(now.getMonth()/3);a=new Date(now.getFullYear(),q*3,1);b=new Date(now.getFullYear(),q*3+3,0)}
 else if(sel.value==='yearly'){a=new Date(now.getFullYear(),0,1);b=new Date(now.getFullYear(),11,31)}
 else if(sel.value==='all'){from.value='';to.value='';renderRl33Dossier(mode);return}
 else {renderRl33Dossier(mode);return}
 from.value=iso(a);to.value=iso(b);renderRl33Dossier(mode);
}
function renderRl33Dossier(mode){
 const admin=mode==='admin', memberId=admin?$('dossierAdminMember')?.value:currentMember;
 const host=$(admin?'rl33AdminDossierPaper':'rl33MemberDossierPaper');if(!host||!memberId)return;
 const fromValue=$(admin?'dossierAdminFrom':'dossierMemberFrom')?.value||'',toValue=$(admin?'dossierAdminTo':'dossierMemberTo')?.value||'',from=fromValue||'0001-01-01',to=toValue||'9999-12-31';
 if(from>to){host.innerHTML='<p class="muted">From date must be on or before To date.</p>';return}
 const member=(D.members||[]).find(x=>String(x.id)===String(memberId));if(!member){host.innerHTML='<p class="muted">Member record is not available.</p>';return}
 const tests=(D.memberTests||[]).filter(x=>String(x.member_id)===String(memberId)&&String(x.test_date||'')>=from&&String(x.test_date||'')<=to);
 const reports=(D.reports||[]).filter(x=>String(x.member_id)===String(memberId)&&x.status==='Approved'&&String(x.report_date||'')>=from&&String(x.report_date||'')<=to);
 const types=[['School Test','SCHOOL EXAMINATION'],['RL-33 LNCF Mains','RL-33 LNCF MAINS'],['RL-33 LNCF Prelims','RL-33 LNCF PRELIMS'],['RL-33 Test','RL-33 WEEKLY TEST']];
 const escv=v=>esc(v??'—');
 const testSection=(type,label)=>{const rows=tests.filter(x=>x.test_type===type).sort((a,b)=>String(a.test_date).localeCompare(String(b.test_date)));const subjects=[...new Set(rows.map(x=>String(x.subject||'Unspecified Subject').trim()))].sort();const summary=subjects.map(subject=>{const sr=rows.filter(x=>String(x.subject||'Unspecified Subject').trim()===subject),obt=sr.reduce((a,x)=>a+Number(x.marks_obtained||0),0),max=sr.reduce((a,x)=>a+Number(x.total_marks||0),0),pct=max?obt/max*100:null;return `<tr><td>${escv(subject)}</td><td>${sr.length}</td><td>${max?`${obt} / ${max}`:'—'}</td><td>${pct===null?'—':pct.toFixed(1)+'%'}</td><td>${pct===null?'—':rl33DossierGrade(pct)}</td></tr>`}).join('');const detail=rows.map(x=>{let max=Number(x.total_marks||0),obt=Number(x.marks_obtained||0);return `<tr><td>${escv(x.test_date)}</td><td>${escv(x.subject)}</td><td>${escv(x.test_name)}</td><td>${max?obt+' / '+max:'—'}</td><td>${max?(obt/max*100).toFixed(1)+'%':'—'}</td><td>${escv(x.remark)}</td></tr>`}).join('');let total=rows.reduce((a,x)=>a+Number(x.marks_obtained||0),0),maximum=rows.reduce((a,x)=>a+Number(x.total_marks||0),0),pct=maximum?total/maximum*100:null;return `<section class="rl33-dossier-section"><div class="rl33-dossier-section-title"><span>${label}</span><b>${rows.length} TEST${rows.length===1?'':'S'}</b></div><div class="rl33-dossier-kpis"><div><small>TESTS RECORDED</small><strong>${rows.length}</strong></div><div><small>TOTAL MARKS</small><strong>${maximum?total+' / '+maximum:'—'}</strong></div><div><small>WEIGHTED AVERAGE</small><strong>${pct===null?'—':pct.toFixed(1)+'%'}</strong></div><div><small>GRADE</small><strong>${pct===null?'—':rl33DossierGrade(pct)}</strong></div></div><h4>Subject-wise Consolidated Result</h4><div class="tablewrap"><table><thead><tr><th>Subject</th><th>Tests</th><th>Obtained / Maximum</th><th>Aggregate</th><th>Grade</th></tr></thead><tbody>${summary||'<tr><td colspan="5">No test conducted / no attempt recorded in this period.</td></tr>'}</tbody></table></div><h4>Individual Test Register</h4><div class="tablewrap"><table><thead><tr><th>Date</th><th>Subject</th><th>Test name</th><th>Marks</th><th>%</th><th>Remark</th></tr></thead><tbody>${detail||'<tr><td colspan="6">No test conducted / no attempt recorded.</td></tr>'}</tbody></table></div></section>`};
 const study=reports.reduce((a,x)=>a+Number(x.study_minutes||0),0),screen=reports.reduce((a,x)=>a+Number(x.screen_minutes||0),0),days=reports.length,sessionCount=reports.reduce((a,x)=>a+[x.session_1,x.session_2,x.session_3].filter(Boolean).length,0),sessionPct=days?sessionCount/(days*3)*100:null,revision=days?reports.filter(x=>x.revision_done===true).length/days*100:null,english=days?reports.filter(x=>x.english_practice===true).length/days*100:null,targetDone=reports.reduce((a,x)=>a+Number(x.targets_completed??(x.target_status==='Completed'?3:x.target_status==='Partial'?1:0)),0),targetPct=days?targetDone/(days*3)*100:null;
 const periodSessions=(D.studySessions||[]).filter(x=>String(x.member_id)===String(memberId)&&String(x.session_date||'')>=from&&String(x.session_date||'')<=to),approvedSessions=periodSessions.filter(x=>x.status==='completed'&&x.approval_status==='Approved'&&x.ended_at),timerMinutes=approvedSessions.reduce((a,x)=>a+Math.max(0,(new Date(x.ended_at)-new Date(x.started_at))/60000-Number(x.paused_seconds||0)/60),0);
 let previousLabel='Previous-period comparison unavailable for an all-records report.',previousTests=[],previousReports=[];
 if(fromValue&&toValue){const start=new Date(fromValue+'T00:00:00Z'),end=new Date(toValue+'T00:00:00Z'),span=Math.round((end-start)/86400000)+1,prevEnd=new Date(start.getTime()-86400000),prevStart=new Date(prevEnd.getTime()-(span-1)*86400000),iso=d=>d.toISOString().slice(0,10),pf=iso(prevStart),pt=iso(prevEnd);previousTests=(D.memberTests||[]).filter(x=>String(x.member_id)===String(memberId)&&String(x.test_date||'')>=pf&&String(x.test_date||'')<=pt);previousReports=(D.reports||[]).filter(x=>String(x.member_id)===String(memberId)&&x.status==='Approved'&&String(x.report_date||'')>=pf&&String(x.report_date||'')<=pt);previousLabel=`${pf} — ${pt}`;}
 const weightedPct=arr=>{const max=arr.reduce((a,x)=>a+Number(x.total_marks||0),0),obt=arr.reduce((a,x)=>a+Number(x.marks_obtained||0),0);return max?obt/max*100:null},currentStudyAvg=days?study/days:null,previousStudyAvg=previousReports.length?previousReports.reduce((a,x)=>a+Number(x.study_minutes||0),0)/previousReports.length:null;
 const categoryComparisons=[['School Test','School Test'],['RL-33 Test','RL-33 Weekly Test'],['RL-33 LNCF Mains','RL-33 LNCF Mains'],['RL-33 LNCF Prelims','RL-33 LNCF Prelims']].map(([type,label])=>({label,current:weightedPct(tests.filter(x=>x.test_type===type)),previous:weightedPct(previousTests.filter(x=>x.test_type===type))}));
 const subjectResults=[...new Set(tests.map(x=>`${x.test_type}|||${String(x.subject||'Unspecified Subject').trim()}`))].map(k=>{const [type,subject]=k.split('|||'),rows=tests.filter(x=>x.test_type===type&&String(x.subject||'Unspecified Subject').trim()===subject);return {type,subject,pct:weightedPct(rows),count:rows.length}}).filter(x=>x.pct!==null).sort((a,b)=>b.pct-a.pct),topSubject=subjectResults[0],reviewSubject=subjectResults.length>1?subjectResults[subjectResults.length-1]:null;
 const periodTargets=(D.targets||[]).filter(x=>String(x.member_id)===String(memberId)&&String(x.target_date||'')>=from&&String(x.target_date||'')<=to),completedTargets=periodTargets.filter(x=>x.execution_status==='Completed'),reviewedTargets=periodTargets.filter(x=>x.review_status==='Approved'||x.review_status==='Reviewed');
 const generated=new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit',month:'long',year:'numeric'});
 host.innerHTML=`<header class="rl33-dossier-cover"><div class="rl33-dossier-brand"><img src="logo.png" alt="RL-33 emblem"><div><small>RL-33 · ESTABLISHED 2024</small><h2>COMPREHENSIVE ACADEMIC ASSESSMENT</h2><p>MEMBER PERFORMANCE DOSSIER · MISSION LP-2030</p></div></div><div class="rl33-dossier-member"><div><small>MEMBER NAME</small><strong>${escv(member.full_name)}</strong></div><div><small>MEMBER ID</small><strong>${escv(member.id)}</strong></div><div><small>POSITION / DESIGNATION</small><strong>${escv(member.position)}${member.designation?' · '+escv(member.designation):''}</strong></div><div><small>REPORTING PERIOD</small><strong>${rl33DossierPeriod(fromValue,toValue)}</strong></div></div><div class="rl33-dossier-meta">REPORT NO. · RL33-CA-${String(member.id).replace(/[^a-z0-9]/gi,'').slice(-8)}-${generated.replace(/[^0-9]/g,'')} <span>•</span> REPORT GENERATED · ${generated} <span>•</span> DATA BASIS · APPROVED DAILY REPORTS & RECORDED MEMBER TESTS</div></header><section class="rl33-dossier-section"><div class="rl33-dossier-section-title"><span>01 · EXECUTIVE PERFORMANCE SUMMARY</span><b>VERIFIED ACTIVITY</b></div><div class="rl33-dossier-kpis"><div><small>APPROVED REPORT DAYS</small><strong>${days}</strong></div><div><small>RECORDED STUDY TIME</small><strong>${(study/60).toFixed(1)} h</strong></div><div><small>AVG STUDY / REPORT DAY</small><strong>${days?(study/days/60).toFixed(1)+' h':'—'}</strong></div><div><small>AVG SCREEN / REPORT DAY</small><strong>${days?(screen/days/60).toFixed(1)+' h':'—'}</strong></div></div><div class="rl33-dossier-metric-grid">
<div class="rl33-dossier-metric-card ${sessionPct===null?'is-na':sessionPct>=90?'is-excellent':sessionPct>=80?'is-strong':sessionPct>=60?'is-developing':sessionPct>=40?'is-growing':'is-low'}"><div class="rl33-dossier-metric-top"><b>SESSION ATTENDANCE</b><strong>${sessionPct===null?'—':sessionPct.toFixed(1)+'%'}</strong></div><div class="rl33-dossier-meter"><span style="width:${sessionPct===null?0:Math.max(0,Math.min(100,sessionPct))}%"></span></div><small>${sessionPct===null?'No approved data':`${sessionCount} attended session(s) across ${days} approved report day(s)`}</small></div>
<div class="rl33-dossier-metric-card ${revision===null?'is-na':revision>=90?'is-excellent':revision>=80?'is-strong':revision>=60?'is-developing':revision>=40?'is-growing':'is-low'}"><div class="rl33-dossier-metric-top"><b>REVISION CONSISTENCY</b><strong>${revision===null?'—':revision.toFixed(1)+'%'}</strong></div><div class="rl33-dossier-meter"><span style="width:${revision===null?0:Math.max(0,Math.min(100,revision))}%"></span></div><small>${revision===null?'No approved data':'Recorded from approved daily reports'}</small></div>
<div class="rl33-dossier-metric-card ${english===null?'is-na':english>=90?'is-excellent':english>=80?'is-strong':english>=60?'is-developing':english>=40?'is-growing':'is-low'}"><div class="rl33-dossier-metric-top"><b>ENGLISH PRACTICE</b><strong>${english===null?'—':english.toFixed(1)+'%'}</strong></div><div class="rl33-dossier-meter"><span style="width:${english===null?0:Math.max(0,Math.min(100,english))}%"></span></div><small>${english===null?'No approved data':'Recorded from approved daily reports'}</small></div>
<div class="rl33-dossier-metric-card ${targetPct===null?'is-na':targetPct>=90?'is-excellent':targetPct>=80?'is-strong':targetPct>=60?'is-developing':targetPct>=40?'is-growing':'is-low'}"><div class="rl33-dossier-metric-top"><b>DAILY TARGET COMPLETION</b><strong>${targetPct===null?'—':targetPct.toFixed(1)+'%'}</strong></div><div class="rl33-dossier-meter"><span style="width:${targetPct===null?0:Math.max(0,Math.min(100,targetPct))}%"></span></div><small>${targetPct===null?'No approved data':`${targetDone} completed target(s) out of ${days*3} report-day slots`}</small></div>
</div><p class="rl33-dossier-note">Study and screen-time figures are calculated from approved daily reports only. Test results are reported separately below. Missing records are shown as unavailable, not as zero performance.</p></section>${types.map(([type,label],i)=>testSection(type,`0${i+2} · ${label}`)).join('')}<section class="rl33-dossier-section"><div class="rl33-dossier-section-title"><span>06 · PERIOD COMPARISON & ACADEMIC INSIGHTS</span><b>DATA-LED</b></div><p><b>Comparison period:</b> ${escv(previousLabel)}</p><div class="rl33-dossier-kpis"><div><small>CURRENT AVG DAILY STUDY</small><strong>${currentStudyAvg===null?'—':(currentStudyAvg/60).toFixed(1)+' h'}</strong></div><div><small>PREVIOUS AVG DAILY STUDY</small><strong>${previousStudyAvg===null?'—':(previousStudyAvg/60).toFixed(1)+' h'}</strong></div><div><small>CURRENT TEST RECORDS</small><strong>${tests.length}</strong></div><div><small>PREVIOUS TEST RECORDS</small><strong>${previousTests.length}</strong></div></div><h4>Test Category Comparison · Kept Separate</h4><div class="tablewrap"><table><thead><tr><th>Assessment category</th><th>Current aggregate</th><th>Previous aggregate</th><th>Change</th></tr></thead><tbody>${categoryComparisons.map(c=>`<tr><td>${escv(c.label)}</td><td>${c.current===null?'No attempt':c.current.toFixed(1)+'%'}</td><td>${c.previous===null?'No attempt':c.previous.toFixed(1)+'%'}</td><td>${c.current===null||c.previous===null?'Not comparable':`${c.current>=c.previous?'+':''}${(c.current-c.previous).toFixed(1)} pp`}</td></tr>`).join('')}</tbody></table></div><p>${fromValue&&toValue?'Each assessment category is compared only with the same category in the previous equal-length period.':'Select a bounded reporting period to enable previous-period comparison.'}</p><p>${topSubject?`Highest recorded subject aggregate: ${escv(topSubject.subject)} (${escv(topSubject.type)}) — ${topSubject.pct.toFixed(1)}% across ${topSubject.count} test(s).`: 'No subject-level test evidence is available for an academic strength assessment.'} ${reviewSubject?`Lowest recorded subject aggregate for review: ${escv(reviewSubject.subject)} (${escv(reviewSubject.type)}) — ${reviewSubject.pct.toFixed(1)}% across ${reviewSubject.count} test(s). This is a review indicator, not a definitive weakness judgement.`:''}</p></section><section class="rl33-dossier-section"><div class="rl33-dossier-section-title"><span>07 · STUDY & TARGET EXECUTION</span><b>VERIFIED RECORDS</b></div><div class="rl33-dossier-kpis"><div><small>APPROVED TIMER SESSIONS</small><strong>${approvedSessions.length}</strong></div><div><small>TIMER STUDY TIME</small><strong>${(timerMinutes/60).toFixed(1)} h</strong></div><div><small>TARGETS ASSIGNED</small><strong>${periodTargets.length}</strong></div><div><small>TARGETS COMPLETED</small><strong>${completedTargets.length}</strong></div></div><p>Timer figures include only completed, Captain-approved study sessions with an end time. Daily report study minutes are displayed separately above and are not added to timer minutes, preventing double counting.</p><p>Captain-reviewed targets: ${reviewedTargets.length}. Target completion rate: ${periodTargets.length?(completedTargets.length/periodTargets.length*100).toFixed(1)+'%':'No target records in this period'}.</p></section><section class="rl33-dossier-section"><div class="rl33-dossier-section-title"><span>08 · ASSESSMENT & DEVELOPMENT NOTES</span><b>DATA-LED REVIEW</b></div><p>${tests.length?'Test records are available for subject-wise review. The aggregate percentages above use total marks obtained divided by total maximum marks; they are not simple averages of test percentages.':'No test records are available in the selected period. Academic grades and subject strengths cannot be assigned without assessment evidence.'}</p><p>${days?'Routine indicators reflect approved daily reports only. Interpret them alongside the academic test record.':'No approved daily reports were recorded in the selected period; routine performance cannot be assessed.'}</p><div class="rl33-dossier-note"><b>Grading note:</b> The displayed grade bands are an indicative reporting scale: A+ 90–100, A 80–89.9, B+ 70–79.9, B 60–69.9, C 50–59.9, D 40–49.9, E below 40. RL-33 may formally approve or revise this scale before official adoption.</div></section><footer class="rl33-dossier-footer"><div><b>RL-33 · ONE MISSION · NINE SOULS · ONE LEGACY</b><small>Confidential member academic record · Share only with authorised member / administration.</small></div><div class="rl33-dossier-sign"><img src="sign.png" alt="Captain signature"><b>Lakshmi Gupta</b><small>CAPTAIN · RL-33</small></div></footer>`;
}
function printRl33Dossier(mode){
 const id=mode==='admin'?'rl33AdminDossierPaper':'rl33MemberDossierPaper';
 if(!$(id)?.innerHTML.trim())return toast('Generate the report first');
 const cls=mode==='admin'?'rl33-dossier-print-admin':'rl33-dossier-print-member';
 const cleanup=()=>{document.body.classList.remove(cls);window.removeEventListener('afterprint',cleanup);};
 document.body.classList.add(cls);window.addEventListener('afterprint',cleanup,{once:true});window.print();setTimeout(cleanup,5000);
}
function printAdminProgress(){
 if(!$('memberProgress')?.innerHTML.trim())return toast('Generate the Progress Report first');
 const cleanup=()=>{document.body.classList.remove('admin-progress-print');window.removeEventListener('afterprint',cleanup);};
 document.body.classList.add('admin-progress-print');window.addEventListener('afterprint',cleanup,{once:true});window.print();setTimeout(cleanup,5000);
}
function renderMemberProgress(){
  let id=$('progressMember').value;
  let period=$('progressPeriod')?.value||'weekly';
  toggleProgressDates();
  if(!id){
    $('memberProgress').innerHTML='<p class="muted">Select a member.</p>';
    return;
  }
  renderProgressInto(id,'memberProgress',period);
}

function reportRange(period,rangeOverride=null){
  const parse=v=>{const [y,m,d]=String(v).slice(0,10).split('-').map(Number);return Date.UTC(y,m-1,d)};
  const fmt=n=>new Date(n).toISOString().slice(0,10);
  const todayMs=parse(today());let from,to;
  if(rangeOverride){
    if(rangeOverride.type==='monthly'){
      const v=String(rangeOverride.month||$('memberReportMonth')?.value||$('progressMonth')?.value||month()).trim();
      const m=v.match(/^(\d{4})-(0[1-9]|1[0-2])$/);if(!m)return null;
      const y=Number(m[1]),mo=Number(m[2]);from=Date.UTC(y,mo-1,1);to=Date.UTC(y,mo,0);
    }else if(rangeOverride.type==='custom'){
      if(!rangeOverride.from||!rangeOverride.to||rangeOverride.from>rangeOverride.to)return null;from=parse(rangeOverride.from);to=parse(rangeOverride.to);
    }else if(rangeOverride.type==='weekly'){
      const dow=(new Date(todayMs).getUTCDay()+6)%7;from=todayMs-dow*86400000;to=from+6*86400000;
    }else{from=Date.UTC(2000,0,1);to=Date.UTC(2099,11,31)}
  }else if(period==='weekly'){
    const dow=(new Date(todayMs).getUTCDay()+6)%7;from=todayMs-dow*86400000;to=from+6*86400000;
  }else if(period==='monthly'){
    const v=$('progressMonth')?.value||month();const m=v.match(/^(\d{4})-(0[1-9]|1[0-2])$/);if(!m)return null;const y=Number(m[1]),mo=Number(m[2]);from=Date.UTC(y,mo-1,1);to=Date.UTC(y,mo,0);
  }else if(period==='custom'){
    const f=$('progressFrom')?.value,t=$('progressTo')?.value;if(!f||!t||f>t)return null;from=parse(f);to=parse(t);
  }else{from=Date.UTC(2000,0,1);to=Date.UTC(2099,11,31)}
  return {start:new Date(from),end:new Date(to+86400000-1)};
}

function progressStats(id,period='all',source=D.reports,rangeOverride=null){
  let q=reportRange(period,rangeOverride);
  if(!q)return {r:[],holidays:[],sessions:0,possible:0,sess:0,rev:0,eng:0,targets:0,targetPossible:0,tar:0,study:0,screen:0,better:0,score:0};
  const approved=source.filter(x=>x.member_id===id&&x.status==='Approved'&&new Date(Date.UTC(...String(x.report_date).split('-').map((v,i)=>Number(v)-(i===1?1:0)),12))>=q.start&&new Date(Date.UTC(...String(x.report_date).split('-').map((v,i)=>Number(v)-(i===1?1:0)),12))<=q.end);
  const holidays=approved.filter(x=>String(x.target_status||'').toLowerCase()==='holiday');
  const r=approved.filter(x=>String(x.target_status||'').toLowerCase()!=='holiday');
  let sessions=r.reduce((a,x)=>a+[x.session_1,x.session_2,x.session_3].filter(Boolean).length,0);
  let possible=r.length*3;
  let rev=r.length?r.filter(x=>x.revision_done).length/r.length*100:0;
  let eng=r.length?r.filter(x=>x.english_practice).length/r.length*100:0;
  let targets=r.reduce((a,x)=>a+Number(x.targets_completed??(x.target_status==='Completed'?3:x.target_status==='Partial'?1:0)),0);
  let study=r.length?r.reduce((a,x)=>a+Number(x.study_minutes||0),0)/r.length:0;
  let screen=r.length?r.reduce((a,x)=>a+Number(x.screen_minutes||0),0)/r.length:0;
  let better=r.length?r.filter(x=>x.better_work).length/r.length*100:0;
  let score=r.length?r.reduce((a,x)=>a+Number(x.score||0),0)/r.length:0;
  return {r,holidays,approved,studyDays:r.length,holidayDays:holidays.length,totalReportedDays:approved.length,sessions,possible,sess:possible?sessions/possible*100:0,rev,eng,targets,targetPossible:r.length*3,tar:r.length?targets/(r.length*3)*100:0,study,screen,better,score};
}

function mins(v){
  let h=Math.floor(v/60),m=Math.round(v%60);
  return `${h}h ${String(m).padStart(2,'0')}m`;
}

function renderProgressInto(id,target,period='all',rangeOverride=null){
  const m=D.members.find(x=>x.id===id); if(!m)return;
  const q=reportRange(period,rangeOverride);
  if(!q){$(target).innerHTML='<p class="muted">Please select valid From and To dates. From date must not be after To date.</p>';return;}
  const p=progressStats(id,period,D.reports,rangeOverride);
  const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const fromKey=q.start.toISOString().slice(0,10),toKey=q.end.toISOString().slice(0,10);
  const tests=D.memberTests.filter(x=>x.member_id===id&&x.test_date&&(period==='all'||(String(x.test_date).slice(0,10)>=fromKey&&String(x.test_date).slice(0,10)<=toKey)));
  const school=tests.filter(x=>x.test_type==='School Test'),rl=tests.filter(x=>x.test_type==='RL-33 Test');
  const avg=a=>a.length?a.reduce((s,x)=>s+(Number(x.total_marks)>0?Number(x.marks_obtained)/Number(x.total_marks)*100:0),0)/a.length:null;
  const schoolAvg=avg(school),rlAvg=avg(rl);
  const testRows=a=>a.length?a.slice().sort((x,y)=>String(y.test_date).localeCompare(String(x.test_date))).map(x=>`<tr><td>${esc(x.test_date)}</td><td>${esc(x.subject||'—')}</td><td>${esc(x.test_name||'—')}</td><td>${esc(x.marks_obtained)}/${esc(x.total_marks)}</td><td>${Number(x.total_marks)>0?(Number(x.marks_obtained)/Number(x.total_marks)*100).toFixed(1)+'%':'—'}</td><td>${esc(x.remark||'—')}</td></tr>`).join(''):'<tr><td colspan="6" class="rl-progress-empty">No test recorded in this reporting period.</td></tr>';
  const missions=D.missions.filter(x=>x.member_id===id&&x.status==='Active');
  const academic=missions.filter(x=>(x.category||'Academic')==='Academic'),character=missions.filter(x=>x.category==='Character');
  const label=period==='weekly'?'WEEKLY · MONDAY–SUNDAY':period==='monthly'?'MONTHLY · CALENDAR MONTH':period==='custom'?'CUSTOM DATE RANGE':'OVERALL MISSION RECORD';
  const rangeText=`${q.start.toLocaleDateString('en-IN',{timeZone:'UTC'})} – ${q.end.toLocaleDateString('en-IN',{timeZone:'UTC'})}`;
  const selectedMonth=rangeOverride?.month||$('progressMonth')?.value||'';
  const periodDetail=period==='monthly'&&selectedMonth?new Date(selectedMonth+'-01T12:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'}):rangeText;
  const records=[...p.r].sort((a,b)=>String(b.report_date).localeCompare(String(a.report_date)));
  const tone=v=>v>=90?'excellent':v>=80?'strong':v>=60?'steady':v>=40?'developing':v>0?'low':'zero';
  const bar=(name,value)=>{const n=Math.max(0,Math.min(100,Number(value)||0));return `<div class="rlp-bar-row"><span>${name}</span><div class="rlp-track"><i class="rlp-fill ${tone(n)}" style="width:${n}%"></i></div><b>${n.toFixed(0)}%</b></div>`;};
  const testTable=(title,a)=>`<div class="rlp-subtable"><h4>${title} <span>${a.length} ${a.length===1?'record':'records'}</span></h4><div class="tablewrap"><table class="rl-progress-data-table"><thead><tr><th>Date</th><th>Subject</th><th>Test</th><th>Score</th><th>%</th><th>Remark</th></tr></thead><tbody>${testRows(a)}</tbody></table></div></div>`;
  const missionRows=a=>a.length?a.map(x=>`<tr><td>${esc(x.title)}</td><td><strong>${missionDays(x).left??'—'} days left</strong></td></tr>`).join(''):'<tr><td colspan="2" class="rl-progress-empty">No active mission in this category.</td></tr>';
  $(target).innerHTML=`
  <div class="rlp-report">
    <header class="rlp-cover"><div class="rlp-brand"><img src="logo.png" alt="RL-33 emblem" onerror="this.style.display='none'"><div><b>RL-33</b><span>MEMBER MISSION CENTRE · ESTABLISHED 2024</span><small>ONE MISSION · NINE SOULS · ONE LEGACY</small></div></div><div class="rlp-cover-title"><small>OFFICIAL MEMBER PERFORMANCE RECORD</small><h1>Member Progress Report</h1>${p.r.some(x=>x.reconstructed)?`<p><b>Includes ${p.r.filter(x=>x.reconstructed).length} reconstructed records (not original reports)</b></p>`:''}<p>${label} · ${esc(periodDetail)}</p></div><div class="rlp-identity"><div><small>MEMBER NAME</small><b>${esc(m.full_name||'—')}</b></div><div><small>MEMBER ID</small><b>${esc(m.id||'—')}</b></div><div><small>POSITION / DESIGNATION</small><b>${esc(m.position||'Member')} · ${esc(m.designation||'—')}</b></div><div><small>REPORTING PERIOD</small><b>${esc(periodDetail)}</b></div></div><div class="rlp-verified">VERIFIED DATA · ADMIN-APPROVED DAILY REPORTS ONLY</div></header>
    <div class="rlp-kpis"><div class="rlp-kpi c-rose"><small>Study days</small><b>${p.studyDays}</b><span>Approved records</span></div><div class="rlp-kpi c-gold"><small>Holidays</small><b>${p.holidayDays}</b><span>Approved declarations</span></div><div class="rlp-kpi c-blue"><small>School tests</small><b>${school.length}</b><span>${schoolAvg===null?'No test recorded':schoolAvg.toFixed(1)+'% average'}</span></div><div class="rlp-kpi c-green"><small>RL-33 tests</small><b>${rl.length}</b><span>${rlAvg===null?'No test recorded':rlAvg.toFixed(1)+'% average'}</span></div></div>
    <section class="rlp-overview"><div class="rlp-score"><small>AVERAGE REPORT SCORE</small><strong>${p.r.length?p.score.toFixed(1):'—'}<em>/10</em></strong><b>${p.r.length?(p.score*10).toFixed(0)+'%':'No approved score'}</b></div><div class="rlp-bars"><h3>Performance Overview</h3>${bar('Session attendance',p.sess)}${bar('Revision completion',p.rev)}${bar('English practice',p.eng)}${bar('Daily target completion',p.tar)}</div></section>
    <div class="rlp-quickstats"><div><small>Sessions</small><b>${p.sessions}/${p.possible}</b></div><div><small>Targets</small><b>${p.targets}/${p.targetPossible}</b></div><div><small>Average study</small><b>${p.r.length?mins(p.study):'—'}</b></div><div><small>Average screen</small><b>${p.r.length?mins(p.screen):'—'}</b></div></div>
    <div class="rlp-details">
      <details open><summary><span class="num">01</span><b>Academic Mission Progress</b><small>Attendance · revision · tests · active missions</small></summary><div class="rlp-detail-body"><div class="tablewrap"><table class="rl-progress-data-table"><thead><tr><th>Academic indicator</th><th>Recorded achievement</th></tr></thead><tbody><tr><td>Study session attendance</td><td><b>${p.sess.toFixed(0)}%</b></td></tr><tr><td>Revision completion</td><td><b>${p.rev.toFixed(0)}%</b></td></tr><tr><td>English practice</td><td><b>${p.eng.toFixed(0)}%</b></td></tr><tr><td>Daily target completion</td><td><b>${p.tar.toFixed(0)}%</b></td></tr><tr><td>School test average</td><td><b>${schoolAvg===null?'No test conducted':schoolAvg.toFixed(1)+'%'}</b></td></tr><tr><td>RL-33 test average</td><td><b>${rlAvg===null?'No test conducted':rlAvg.toFixed(1)+'%'}</b></td></tr>${missionRows(academic)}</tbody></table></div></div></details>
      <details><summary><span class="num">02</span><b>Character & Routine Progress</b><small>Study balance · responsibility · missions</small></summary><div class="rlp-detail-body"><div class="tablewrap"><table class="rl-progress-data-table"><thead><tr><th>Routine indicator</th><th>Recorded achievement</th></tr></thead><tbody><tr><td>Average study time</td><td><b>${p.r.length?mins(p.study):'—'}</b></td></tr><tr><td>Average screen time</td><td><b>${p.r.length?mins(p.screen):'—'}</b></td></tr><tr><td>Better-work consistency</td><td><b>${p.better.toFixed(0)}%</b></td></tr>${missionRows(character)}</tbody></table></div></div></details>
      <details><summary><span class="num">03</span><b>School Examination Records</b><small>${school.length} test records · separate school assessment</small></summary><div class="rlp-detail-body">${testTable('School tests',school)}</div></details>
      <details><summary><span class="num">04</span><b>RL-33 Test Records</b><small>${rl.length} test records · internal assessment</small></summary><div class="rlp-detail-body">${testTable('RL-33 tests',rl)}</div></details>
      <details><summary><span class="num">05</span><b>Approved Daily Records</b><small>${p.r.length} study records · ${p.holidays.length} holidays</small></summary><div class="rlp-detail-body"><div class="rlp-record-mini"><b>Study records (${records.length})</b><div class="tablewrap"><table class="rl-progress-data-table"><thead><tr><th>Date</th><th>Sessions</th><th>Targets</th><th>Study</th><th>Screen</th><th>Score</th></tr></thead><tbody>${records.length?records.map(x=>`<tr><td>${esc(x.report_date)}</td><td>${[x.session_1,x.session_2,x.session_3].filter(Boolean).length}/3</td><td>${Number(x.targets_completed??(x.target_status==='Completed'?3:x.target_status==='Partial'?1:0))}/3</td><td>${mins(x.study_minutes||0)}</td><td>${mins(x.screen_minutes||0)}</td><td>${x.score??'—'}/10</td></tr>`).join(''):'<tr><td colspan="6">No approved study records.</td></tr>'}</tbody></table></div></div><div class="rlp-record-mini"><b>Holiday declarations (${p.holidays.length})</b><div class="tablewrap"><table class="rl-progress-data-table"><thead><tr><th>Date</th><th>Reason</th><th>Approval</th></tr></thead><tbody>${p.holidays.length?p.holidays.map(x=>`<tr><td>${esc(x.report_date)}</td><td>${esc(x.reflection||'Not recorded')}</td><td>${x.approved_at?new Date(x.approved_at).toLocaleDateString('en-IN'):'Approved'}</td></tr>`).join(''):'<tr><td colspan="3">No approved holiday declarations.</td></tr>'}</tbody></table></div></div></div></details>
    </div>
    <footer class="rlp-footer"><div><b>RL-33 · CENTRAL MANAGEMENT</b><span>Confidential member progress record · Generated from approved entries</span></div><div class="rlp-sign"><img src="sign.png" alt="Captain signature" onerror="this.style.display='none'"><b>CAPTAIN · RL-33</b></div></footer>
  </div>`;
}

async function loadStudent(id){
  let [s,a,t,f]=await Promise.all([
    sb.from('students').select('*').eq('id',id).single(),
    sb.from('attendance').select('*').eq('student_id',id).order('attendance_date',{ascending:false}),
    sb.from('test_marks').select('*').eq('student_id',id).order('test_date',{ascending:false}),
    sb.from('fee_payments').select('*').eq('student_id',id).order('payment_date',{ascending:false})
  ]);
  if([s,a,t,f].some(x=>x.error))throw new Error([s,a,t,f].find(x=>x.error).error.message);
  let st=s.data,att=a.data,tests=t.data,fees=f.data;
  let p=att.filter(x=>['Present','Late'].includes(x.status)).length;
  let avg=tests.length?tests.reduce((q,x)=>q+Number(x.marks_obtained)/Number(x.total_marks)*100,0)/tests.length:0;
  $('studentName').textContent=st.full_name;
  $('studentMeta').textContent=`${st.id} • ${st.class_name}`;
  $('sAttendance').textContent=att.length?Math.round(p/att.length*100)+'%':'—';
  $('sAverage').textContent=tests.length?avg.toFixed(1)+'%':'—';
  $('sFee').textContent=money(st.monthly_fee);
  $('sStatus').textContent=st.status;
  $('sTests').innerHTML=tests.map(x=>`<p><b>${esc(x.test_name)}</b> — ${x.marks_obtained}/${x.total_marks}<br><span class="muted">${esc(x.test_date)} · ${esc(x.teacher_remark||'')}</span></p>`).join('')||'No tests yet.';
  $('sFees').innerHTML=fees.map(x=>`<p><b>${money(x.amount)}</b> · ${esc(String(x.fee_month).slice(0,7))}<br><span class="muted">${esc(x.payment_date)} · ${esc(x.payment_method)}</span></p>`).join('')||'No payments yet.';
  $('sAttList').innerHTML=att.slice(0,20).map(x=>`${esc(x.attendance_date)} — <b>${esc(x.status)}</b>`).join('<br>')||'No attendance yet.';
  $('sReport').innerHTML=`<h2>RL-INSTITUTE Student Progress</h2><h3>${esc(st.full_name)}</h3><p>${esc(st.id)} · ${esc(st.class_name)}</p><p>Attendance: <b>${$('sAttendance').textContent}</b> · Test Average: <b>${$('sAverage').textContent}</b></p>`;
}

let memberPeriod='weekly';
function memberReportRange(){
  if(memberPeriod==='monthly'){
    const selected=String($('memberReportMonth')?.value||'').trim();
    return {type:'monthly',month:/^\d{4}-(0[1-9]|1[0-2])$/.test(selected)?selected:month()};
  }
  if(memberPeriod==='custom')return {type:'custom',from:$('memberReportFrom')?.value,to:$('memberReportTo')?.value};
  return {type:memberPeriod};
}
function renderCurrentMemberReport(){
  if(!currentMember)return;
  const monthly=memberPeriod==='monthly',custom=memberPeriod==='custom';
  $('memberMonthWrap')?.classList.toggle('hidden',!monthly);
  $('memberFromWrap')?.classList.toggle('hidden',!custom);
  $('memberToWrap')?.classList.toggle('hidden',!custom);
  $('memberApplyRange')?.classList.toggle('hidden',!monthly&&!custom);
  renderProgressInto(currentMember,'memberPrintable',memberPeriod,memberReportRange());
}
function printMemberProgress(){
  document.body.classList.add('member-report-print');
  const cleanup=()=>{
    document.body.classList.remove('member-report-print');
    window.removeEventListener('afterprint',cleanup);
  };
  window.addEventListener('afterprint',cleanup,{once:true});
  window.print();
  setTimeout(cleanup,5000);
}
async function loadMember(id){currentMember=id;let [m,mi,ta,r,t,n,ss]=await Promise.all([sb.from('members').select('*').eq('id',id).single(),sb.from('member_missions').select('*').eq('member_id',id).order('start_date',{ascending:false}),sb.from('member_targets').select('*').eq('member_id',id).order('target_date'),sb.from('member_daily_reports').select('*').eq('member_id',id).order('report_date',{ascending:false}),sb.from('member_tests').select('*').eq('member_id',id).order('test_date',{ascending:false}),sb.from('member_notices').select('*').order('created_at',{ascending:false}),sb.from('member_study_sessions').select('*').eq('member_id',id).order('session_date',{ascending:false})]);if([m,mi,ta,r,t,n,ss].some(x=>x.error))throw new Error([m,mi,ta,r,t,n,ss].find(x=>x.error).error.message);let mem=m.data,mis=mi.data||[],targets=ta.data||[],reports=(r.data||[]).concat(await rlHistory(id)).sort((a,b)=>String(b.report_date).localeCompare(String(a.report_date))),tests=t.data||[],notices=n.data||[];D.studySessions=ss.data||[];let approved=reports.filter(x=>x.status==='Approved');D.members=[mem];let pr=await sb.from('profiles').select('user_id,role,member_id');D.profiles=pr.error?[]:(pr.data||[]);D.missions=mis;D.targets=targets;D.reports=reports;D.memberTests=tests;let p=progressStats(id,'all',reports);const memberPhotoUrl=String(mem.photo_url||'').trim();const memberPhoto=$('memberProfilePhoto');memberPhoto.onerror=()=>{memberPhoto.style.display='none';};memberPhoto.onload=()=>{memberPhoto.style.display='block';};memberPhoto.src=memberPhotoUrl;memberPhoto.style.display=memberPhotoUrl?'block':'none';$('memName').textContent=mem.full_name;if($('memberWelcomeName'))$('memberWelcomeName').textContent=mem.full_name;if($('memberHeaderName'))$('memberHeaderName').textContent=mem.full_name;if($('memberHeaderMeta'))$('memberHeaderMeta').textContent=`${mem.id} · ${mem.position||'Member'}${mem.designation?' · '+mem.designation:''}`;
if($('examMemberName')&&$('memberWelcomeName'))$('examMemberName').textContent=$('memberWelcomeName').textContent;if($('memberNoticeIdentity'))$('memberNoticeIdentity').textContent=`${mem.full_name} · ID: ${mem.id}`;$('memRole').textContent=`${mem.position} • ${mem.designation||''}`;$('memberProfileDetails').innerHTML=[
 ['MEMBER ID',mem.id],['POSITION',mem.position],['DESIGNATION',mem.designation||'—'],['JOINED',mem.joining_date||'—'],
 ['AIM',mem.aim||'Not recorded'],['SESSION',mem.session||'Not recorded'],['INSPIRED BY',mem.inspired_by||'Not recorded'],['DEVOTEE OF',mem.devotee_of||'Not recorded'],['DREAM',mem.dream||'Not recorded'],['WHY / PURPOSE',mem.why||'Not recorded'],['RESPONSIBILITY',mem.responsibility||'—']
].map(([k,v])=>`<div class="member-detail-item"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('');const scorePct=approved.length?Math.max(0,Math.min(100,(Number(p.score)||0)*10)):0;$('memScore').textContent=approved.length?p.score.toFixed(1):'—';$('memScorePercent').textContent=approved.length?scorePct.toFixed(0)+'%':'—';$('memberScoreBar').style.width=scorePct+'%';$('memberScoreGraphLabel').textContent=approved.length?scorePct.toFixed(0)+'% average':'No score data';$('memberPerformanceCount').textContent=approved.length?approved.length+' approved report'+(approved.length===1?'':'s'):'0 approved reports';$('memberPerformanceStatus').textContent=approved.length?'APPROVED DATA':'AWAITING RECORDS';$('memSessions').textContent=approved.length?p.sess.toFixed(0)+'%':'—';$('memRevision').textContent=approved.length?p.rev.toFixed(0)+'%':'—';$('memTargets').textContent=approved.length?p.tar.toFixed(0)+'%':'—';$('memEnglish').textContent=approved.length?p.eng.toFixed(0)+'%':'—';let active=mis.filter(x=>x.status==='Active');$('memberMissions').innerHTML=active.map(x=>{let d=missionDays(x),cat=x.category||'Academic';return `<div class="mission-card ${cat==='Character'?'character':''}"><small>${esc(cat.toUpperCase())} MISSION</small><h2>${esc(x.title)}</h2><div class="meta"><span class="chip">${esc(x.phase||'Active')}</span><span class="chip">Day ${d.day}${d.total?' / '+d.total:''}</span></div><div class="days">${d.left==null?'Ongoing':d.left+' days left'}</div><p>${esc(x.objective||'')}</p><p><b>Mission Lead:</b> ${esc(x.mission_lead||'—')}<br><b>Dedicated To:</b> ${esc(x.dedicated_to||'—')}</p><div class="mission-progress-head"><span class="mission-progress-title">MISSION COMPLETION</span><strong class="mission-progress-percent">${d.total?d.pct.toFixed(1)+'%':'—'}</strong></div><div class="progressbar" role="progressbar" aria-label="Mission completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${d.total?d.pct.toFixed(1):0}"><span style="width:${d.total?d.pct:0}%"></span></div></div>`}).join('')||'<div class="card pad">No active mission assigned.</div>';let ac=active.filter(x=>(x.category||'Academic')==='Academic'),ch=active.filter(x=>x.category==='Character');const meter=(label,value)=>{const v=Math.max(0,Math.min(100,Number(value)||0));return `<div class="member-meter-row"><div class="member-meter-label"><span>${label}</span><b>${v.toFixed(0)}%</b></div><div class="member-meter-track"><span style="width:${v}%"></span></div></div>`};$('academicProgress').innerHTML=`<div class="member-progress-count"><b>${ac.length} active academic mission(s)</b><span>Approved daily report averages</span></div><div class="member-meter-list">${meter('Session Attendance',p.sess)}${meter('Revision Completion',p.rev)}${meter('English Practice',p.eng)}${meter('Daily Target Completion',p.tar)}</div>`;$('characterProgress').innerHTML=`<div class="member-progress-count"><b>${ch.length} active character / routine mission(s)</b><span>Daily routine averages from approved reports</span></div><div class="member-routine-kpis"><div class="member-routine-kpi study"><small>AVERAGE STUDY HOURS</small><strong>${mins(p.study)}</strong><span>Recorded study time</span></div><div class="member-routine-kpi screen"><small>AVERAGE SCREEN TIME</small><strong>${mins(p.screen)}</strong><span>Recorded screen time</span></div><div class="member-routine-kpi focus"><small>BETTER-WORK ROUTINE</small><strong>${p.better.toFixed(0)}%</strong><span>Positive routine records</span></div></div><div class="member-meter-list routine-meter">${meter('Better-work Consistency',p.better)}</div>`;let todays=targets.filter(x=>x.target_date===today()).slice(0,3);$('todayTargets').innerHTML=`<div class="daily-target-panel"><div class="daily-target-heading"><b>Today's Targets</b><span class="badge">${todays.length}/3 assigned</span></div><div class="daily-target-grid">${[0,1,2].map(i=>todays[i]?`<div class="daily-target-card"><span class="target-number">0${i+1}</span><b>${esc(todays[i].title)}</b><p>${esc(todays[i].details||'')}</p><span class="notice-tag">${esc(todays[i].priority||'Normal')}</span><small class="target-duration">Planned: ${Math.floor(Number(todays[i].planned_minutes||0)/60)}h ${Number(todays[i].planned_minutes||0)%60}m</small></div>`:`<div class="daily-target-card empty"><span class="target-number">0${i+1}</span><b>No target assigned</b><p>This slot is optional.</p></div>`).join('')}</div></div>`;$('memberNotices').innerHTML=renderNoticeCards(notices,D.profiles||[],'member');$('memberDailyHistory').innerHTML=reports.slice(0,10).map(x=>{const holiday=String(x.target_status||'').toLowerCase()==='holiday';return `<p><b>${esc(x.report_date)}</b> · <span class="badge ${x.status==='Approved'?'ok':x.status==='Returned'?'bad':'warn'}">${x.status}</span> · <b>${holiday?'HOLIDAY':'STUDY REPORT'}</b>${holiday?`<br><span class="muted">${esc(x.reflection||'Reason not recorded')}</span>`:x.score!=null?' · '+x.score+'/10':''}<br><span class="muted">${esc(x.admin_remark||'')}</span></p>`}).join('')||'No reports yet.';{const old=reports.filter(x=>x.reconstructed);if(old.length)$('memberDailyHistory').insertAdjacentHTML('beforeend',`<details><summary>April–May · Reconstructed records (${old.length})</summary>${old.map(x=>`<p><b>${esc(x.report_date)}</b> · <span class="badge warn">Reconstructed</span> · ${mins(Number(x.study_minutes||0))}</p>`).join('')}</details>`)}$('memberTestHistory').innerHTML=tests.map(x=>`<p><b>${esc(x.test_type)} · ${esc(x.subject)}</b><br>${esc(x.test_name)} — ${x.marks_obtained}/${x.total_marks}</p>`).join('')||'No tests yet.';let existing=reports.find(x=>x.report_date===today());$('dailyForm').classList.toggle('hidden',!!existing&&existing.status!=='Returned');$('holidayForm').classList.toggle('hidden',!!existing&&existing.status!=='Returned');$('holidayDeclarationPanel').classList.toggle('hidden',!!existing&&existing.status!=='Returned');$('dailyMsg').textContent=existing?`Today's ${String(existing.target_status||'').toLowerCase()==='holiday'?'holiday declaration':'study report'} is ${existing.status}. ${existing.status==='Returned'?'You may correct and resubmit it.':'Captain approval is required; approved records are locked.'}`:'';$('holidayMsg').textContent=existing&&String(existing.target_status||'').toLowerCase()==='holiday'?`Today's holiday declaration is ${existing.status}.`:'';if($('memberReportMonth')&&!$('memberReportMonth').value)$('memberReportMonth').value=month();renderCurrentMemberReport();renderRl33Dossier('member')}
document.querySelectorAll('[data-memperiod]').forEach(b=>b.onclick=()=>{memberPeriod=b.dataset.memperiod;document.querySelectorAll('[data-memperiod]').forEach(x=>x.classList.toggle('active',x===b));renderCurrentMemberReport()});
$('memberApplyRange')?.addEventListener('click',renderCurrentMemberReport);
$('memberReportMonth')?.addEventListener('change',renderCurrentMemberReport);
$('memberReportFrom')?.addEventListener('change',renderCurrentMemberReport);
$('memberReportTo')?.addEventListener('change',renderCurrentMemberReport);
$('dailyForm').onsubmit=async e=>{e.preventDefault();let done=Number($('rTargetsDone').value),row={member_id:currentMember,report_date:today(),session_1:$('rS1').checked,session_2:$('rS2').checked,session_3:$('rS3').checked,revision_done:$('rRevision').value==='true',english_practice:$('rEnglish').value==='true',study_minutes:Math.round(Number($('rStudy').value)*60),screen_minutes:Math.round(Number($('rScreen').value)*60),targets_completed:done,target_status:done===3?'Completed':done>0?'Partial':'Not completed',better_work:$('rBetter').value==='true',better_work_note:$('rBetterNote').value.trim(),reflection:$('rReflection').value,status:'Submitted'},existing=D.reports.find(x=>x.report_date===today()&&x.status==='Returned'),q=existing?sb.from('member_daily_reports').update(row).eq('id',existing.id).eq('status','Returned'):sb.from('member_daily_reports').insert(row),res=await q;if(res.error)return $('dailyMsg').textContent='Could not submit: '+res.error.message;$('dailyMsg').textContent='Submitted for Captain review.';await loadMember(currentMember)};
$('holidayForm').onsubmit=async e=>{e.preventDefault();const reason=$('holidayReason').value.trim(),details=$('holidayDetails').value.trim();if(!reason)return $('holidayMsg').textContent='Please select a holiday reason.';const existing=D.reports.find(x=>x.report_date===today());if(existing&&existing.status!=='Returned')return $('holidayMsg').textContent=`Today's report is already ${existing.status}. Only one report can be submitted per day.`;const row={member_id:currentMember,report_date:today(),session_1:false,session_2:false,session_3:false,revision_done:false,english_practice:false,study_minutes:0,screen_minutes:0,targets_completed:0,target_status:'Holiday',better_work:false,better_work_note:null,reflection:reason+(details?' — '+details:''),status:'Submitted',score:null,admin_remark:null,approved_at:null,approved_by:null};$('holidaySubmitButton').disabled=true;const q=existing?sb.from('member_daily_reports').update(row).eq('id',existing.id).eq('status','Returned'):sb.from('member_daily_reports').insert(row);const res=await q;if(res.error){$('holidayMsg').textContent='Could not submit holiday: '+res.error.message;$('holidaySubmitButton').disabled=false;return;}$('holidayMsg').textContent='Holiday declaration submitted to the Captain for approval.';await loadMember(currentMember)};
['attDate','fpDate','smDate','mtDate','miStart','taDate'].forEach(id=>$(id).value=today());
if($('progressMonth'))$('progressMonth').value=month();$('feeMonth').value=month();$('fpMonth').value=month();

// Accessible three-dot navigation control; existing page handlers remain intact.
(function(){
 const app=document.getElementById('adminApp');
 const side=app&&app.querySelector('.side');
 if(!app||!side)return;
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='side-toggle';toggle.setAttribute('aria-label','Open navigation menu');toggle.setAttribute('title','Navigation menu');toggle.textContent='⋮';
 app.appendChild(toggle);
 toggle.addEventListener('click',()=>{
   if(window.matchMedia('(max-width: 650px)').matches){app.classList.toggle('mobile-nav-open');toggle.setAttribute('aria-label',app.classList.contains('mobile-nav-open')?'Close navigation menu':'Open navigation menu');}
   else{app.classList.toggle('sidebar-collapsed');toggle.setAttribute('aria-label',app.classList.contains('sidebar-collapsed')?'Show sidebar':'Hide sidebar');}
 });
 side.querySelectorAll('[data-page]').forEach(btn=>btn.addEventListener('click',()=>app.classList.remove('mobile-nav-open')));
 window.addEventListener('resize',()=>{if(!window.matchMedia('(max-width: 650px)').matches)app.classList.remove('mobile-nav-open')});
})();


function setAdminDrawer(open){
  const app=$('adminApp'),btn=$('adminDrawerToggle'),backdrop=$('adminDrawerBackdrop');
  if(!app)return;
  app.classList.toggle('drawer-open',!!open);
  if(btn){btn.setAttribute('aria-expanded',open?'true':'false');btn.setAttribute('aria-label',open?'Close navigation':'Open navigation');btn.textContent=open?'×':'☰';}
  if(backdrop)backdrop.setAttribute('aria-hidden',open?'false':'true');
}
document.addEventListener('DOMContentLoaded',()=>{const memberContactPanel=$('memberContact'),memberPortalRoot=$('memberPortal');if(memberContactPanel&&memberPortalRoot)memberPortalRoot.appendChild(memberContactPanel);
  const adminToggle=$('adminDrawerToggle');
  if(adminToggle)adminToggle.addEventListener('click',()=>setAdminDrawer(!$('adminApp').classList.contains('drawer-open')));
  document.querySelectorAll('.nav button[data-page]').forEach(b=>b.addEventListener('click',()=>setAdminDrawer(false)));
  document.querySelectorAll('[data-drawer]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.getAttribute('data-drawer'),drawer=$(id);
    if(drawer){drawer.classList.toggle('open');const opened=drawer.classList.contains('open');b.setAttribute('aria-expanded',opened?'true':'false');b.setAttribute('aria-label',opened?'Close navigation':'Open navigation');b.textContent=opened?'×':'☰';}
  }));
  document.querySelectorAll('[data-close-drawer]').forEach(b=>b.addEventListener('click',()=>{
    const drawer=$(b.getAttribute('data-close-drawer'));if(drawer)drawer.classList.remove('open');
    document.querySelectorAll('[data-drawer="'+b.getAttribute('data-close-drawer')+'"]').forEach(x=>{x.setAttribute('aria-expanded','false');x.textContent='☰';});
  }));
  document.querySelectorAll('[data-drawer-link]').forEach(a=>a.addEventListener('click',()=>{
    const drawer=$(a.getAttribute('data-drawer-link'));if(drawer)drawer.classList.remove('open');
    document.querySelectorAll('[data-drawer="'+a.getAttribute('data-drawer-link')+'"]').forEach(x=>{x.setAttribute('aria-expanded','false');x.textContent='☰';});
  }));
});

/* Member dashboard: sirf recent 5, baaki button se */
['memberDailyHistory','memberTestHistory'].forEach(id=>{
 const list=$(id);if(!list)return;
 const btn=document.createElement('button');btn.type='button';btn.className='btn light';btn.style.marginTop='10px';
 let all=false;
 const apply=()=>{const items=[...list.children];items.forEach((x,i)=>x.style.display=all||i<5?'':'none');btn.hidden=items.length<=5;btn.textContent=all?'▲ Sirf recent 5':`▼ Sabhi dekhein (${items.length})`};
 btn.onclick=()=>{all=!all;apply()};list.after(btn);new MutationObserver(apply).observe(list,{childList:true});apply();
});

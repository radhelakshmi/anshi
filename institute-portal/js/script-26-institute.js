/* Institute: Captain Manager aur student ke homework, timetable, material, leave */
(function(){
const $id=i=>document.getElementById(i);
const d=v=>v?String(v).slice(0,10).split('-').reverse().join('-'):'-';
const tbl=(h,rows)=>rows.length?`<div style="overflow-x:auto"><table class="rc"><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.join('')}</tr>`).join('')}</table></div>`:'<p>Abhi koi record nahi.</p>';
const td=v=>`<td>${esc(v??'-')}</td>`;
const card=(t,h)=>`<div class="card pad" style="margin-bottom:12px"><h3>${t}</h3>${h}</div>`;
const F=(k,l,t='text',o)=>({k,l,t,o});
const cls=F('class_name','Class','class'),sub=F('subject','Subject','subject'),stu=F('student_id','Student','student');
const CLASSES=['Nursery','LKG','UKG',...Array.from({length:12},(_,i)=>'Class '+(i+1))];
const SUBJECTS=['English','Hindi','Maths','EVS','Science','Social Science','Computer','Sanskrit','General Knowledge','Drawing','All Subjects'];
const M={
'Students / Batch':{t:'students',pk:'id',nodel:1,noadd:1,f:[F('id','Student ID'),F('full_name','Naam'),cls,F('batch_time','Batch timing'),F('joining_date','Admission date','date'),F('monthly_fee','Monthly fee','number'),F('parent_name','Parent'),F('parent_phone','Phone','tel'),F('dob','Janm tithi','date'),F('address','Address'),F('status','Status','select',['Active','Inactive'])]},
'Homework':{t:'homework',f:[cls,F('student_id','Kiske liye','target'),sub,F('title','Kaam'),F('details','Detail'),F('assigned_date','Diya','date'),F('due_date','Jama karna','date')]},
'Date Sheet':{t:'student_exams',f:[cls,F('exam_name','Exam'),sub,F('exam_date','Date','date'),F('start_time','Time','time'),F('syllabus','Syllabus')]},
'Timetable':{t:'timetable',f:[cls,F('day','Din','select',['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']),F('time_slot','Time'),sub,F('teacher','Teacher')]},
'Material':{t:'study_material',f:[cls,sub,F('title','Title'),F('link','Link','url')]},
'Holiday':{t:'holidays',f:[F('holiday_date','Date','date'),F('title','Chhutti')]},
'Star':{t:'student_stars',f:[F('student_name','Student ka naam'),F('month','Date','date'),F('reason','Kis liye')]}
};
const required=['id','full_name','class_name','user_id','login_id','student_id','subject','title','exam_name','exam_date','day','time_slot','link','holiday_date','student_name','month','joining_date'];
document.body.insertAdjacentHTML('beforeend','<div id="imPage" hidden style="position:fixed;inset:0;z-index:9995;overflow:auto;background:#f7f4f2;color:#222;padding:14px"><button class="btn light" id="imX">Band karein</button><div id="stuTabsA" style="display:flex;gap:6px;overflow-x:auto;margin:10px 0"></div><div id="imBody"></div></div>');
let students=[],edit=null,current='Review';
async function open(name){
 current=name;edit=null;const body=$id('imBody');body.textContent='Load ho raha hai…';
 students=(await sb.from('students').select('id,full_name,class_name').order('full_name')).data||[];
 if(name==='Review')return review();
 const m=M[name],pk=m.pk||'id';let q=sb.from(m.t).select('*').limit(500);if(m.filter)q=q.eq(...m.filter);
 const r=await q;if(r.error){body.textContent='Error: '+r.error.message+' (SQL run hua hai?)';return}
 const classes=[...new Set([...CLASSES,...students.map(s=>s.class_name),...r.data.map(x=>x.class_name)].filter(Boolean))];
 const opt=(v,l=v)=>`<option value="${esc(v)}">${esc(l)}</option>`;
 const input=f=>{const i='id="f_'+f.k+'" class="field"';
  if(f.t==='class')return `<select ${i}>${opt('','Class chunein')}${classes.map(c=>opt(c)).join('')}</select>`;
  if(f.t==='select')return `<select ${i}>${f.o.map(o=>opt(o)).join('')}</select>`;
  if(f.t==='student'||f.t==='target')return `<select ${i}>${opt('',f.t==='target'?'Poori class':'Student chunein')}${students.map(s=>opt(s.id,s.full_name+' · '+s.class_name)).join('')}</select>`;
  if(f.t==='subject')return `<input ${i} list="imSubjects" placeholder="Chunein ya likhein">`;
  return `<input ${i} type="${f.t}">`};
 const nameOf=v=>students.find(s=>s.id===v)?.full_name||v;
 const show=(x,f)=>f.t==='date'?d(x[f.k]):f.t==='target'?(x[f.k]?nameOf(x[f.k]):'Poori class'):x[f.k];
 body.innerHTML=`<datalist id="imSubjects">${SUBJECTS.map(s=>`<option value="${s}">`).join('')}</datalist>`
  +card(name+' · bharein',`<div class="im-form">${m.f.map(f=>`<label><span>${f.l}</span>${input(f)}</label>`).join('')}</div><button class="btn gold im-save" id="imSave">Save karein</button>${m.noadd?'<p class="im-note">Naya student: Students page par Add Student dabayein. Yahan sirf Edit hota hai.</p>':''}`)
  +card('Saved list',tbl([...m.f.map(f=>f.l),'Action'],r.data.map((x,i)=>[...m.f.map(f=>td(show(x,f))),`<td><button class="im-act" data-e="${i}">Edit</button>${m.nodel?'':` <button class="im-act im-del" data-d="${i}">Delete</button>`}</td>`])));
 const target=$id('f_student_id'),klass=$id('f_class_name');
 if(target&&klass)target.onchange=()=>{const s=students.find(s=>s.id===target.value);if(s)klass.value=s.class_name};
 document.querySelectorAll('#stuTabsA button').forEach(b=>b.classList.toggle('on',b.textContent===name));
 body.onclick=async e=>{
  const b=e.target;
  if(b.dataset.e!=null){edit=r.data[b.dataset.e];m.f.forEach(f=>$id('f_'+f.k).value=edit[f.k]??'');$id('imPage').scrollTop=0}
  else if(b.dataset.d!=null&&confirm('Delete karein?')){const x=await sb.from(m.t).delete().eq(pk,r.data[b.dataset.d][pk]);if(x.error)alert(x.error.message);open(name)}
  else if(b.id==='imSave'){if(m.noadd&&!edit)return alert('Pehle list me Edit dabayein');const row={...m.fix};
   for(const f of m.f){const v=$id('f_'+f.k).value.trim();if(!v&&required.includes(f.k))return alert(f.l+' bharein');if(v)row[f.k]=v;else if(edit&&(f.t!=='target'||edit[f.k]))row[f.k]=null}
   if(edit&&row.monthly_fee===null)delete row.monthly_fee;if(row.assigned_date===null)delete row.assigned_date;
   const x=edit?await sb.from(m.t).update(row).eq(pk,edit[pk]):await sb.from(m.t).insert(row);
   if(x.error)return alert(row.student_id&&name==='Homework'&&/student_id/.test(x.error.message)?'Ek student ka homework dene ke liye pehle Supabase me HOMEWORK_STUDENT.sql run karein.':x.error.message);open(name)}
 };
}
async function review(){
 document.querySelectorAll('#stuTabsA button').forEach(b=>b.classList.toggle('on',b.textContent==='Review'));
 const [h,l]=await Promise.all([sb.from('homework_submissions').select('*,homework(title,subject)').eq('status','Submitted'),sb.from('leave_requests').select('*').eq('status','Pending')]);
 const body=$id('imBody');if(h.error||l.error){body.textContent='Error: '+(h.error||l.error).message+' (SQL run karein)';return}
 const n=id=>students.find(s=>s.id===id)?.full_name||id;
 const btn=(t,id,a,b)=>`<td><button data-t="${t}" data-id="${id}" data-s="${a}">${a}</button> <button data-t="${t}" data-id="${id}" data-s="${b}">${b}</button></td>`;
 body.innerHTML=card('Homework review',tbl(['Student','Subject','Kaam','Faisla'],h.data.map(x=>[td(n(x.student_id)),td(x.homework.subject),td(x.homework.title),btn('homework_submissions',x.id,'Approved','Returned')])))
  +card('Chhutti ki application',tbl(['Student','Kab','Wajah','Faisla'],l.data.map(x=>[td(n(x.student_id)),td(d(x.from_date)+' se '+d(x.to_date)),td(x.reason),btn('leave_requests',x.id,'Approved','Rejected')])));
 body.onclick=async e=>{const b=e.target;if(!b.dataset.s)return;const x=await sb.from(b.dataset.t).update({status:b.dataset.s}).eq('id',b.dataset.id);if(x.error)alert(x.error.message);review()};
}
['Review',...Object.keys(M)].forEach(k=>{const b=document.createElement('button');b.textContent=k;b.className='btn light';b.onclick=()=>open(k);$id('stuTabsA').appendChild(b)});
$id('imX').onclick=()=>{$id('imPage').hidden=true;counts()};
const openAt=k=>{$id('imPage').hidden=false;open(k)};
const LABEL={Review:'Homework / Leave Approve','Homework':'Homework Add','Students / Batch':'Batch Timing','Date Sheet':'Date Sheet','Timetable':'Timetable','Material':'Study Material','Holiday':'Holiday','Star':'Star Student'};
function homeCard(){
 const page=$id('page-home');if(!page||$id('imHome'))return;
 const c=document.createElement('div');c.id='imHome';c.style.cssText='margin:16px 0;padding:18px;border-radius:20px;border-left:6px solid #d9b56a;background:linear-gradient(110deg,#4b1838,#873456);color:#fff';
 c.innerHTML='<small>RL-INSTITUTE</small><h2 style="color:#fff;margin:4px 0">Institute Control</h2><p id="imCount"></p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px"></div>';
 Object.entries(LABEL).forEach(([k,v])=>{const b=document.createElement('button');b.type='button';b.textContent=v;b.style.cssText='padding:15px 10px;border:0;border-radius:14px;background:#fff7ea;color:#4b1838;font-weight:800';b.onclick=()=>openAt(k);c.lastElementChild.appendChild(b)});
 const hero=page.querySelector('.admin-identity');hero?hero.after(c):page.prepend(c);
}
async function counts(){
 const [h,l]=await Promise.all([sb.from('homework_submissions').select('id').eq('status','Submitted'),sb.from('leave_requests').select('id').eq('status','Pending')]);
 if($id('imCount'))$id('imCount').textContent=h.error||l.error?'Pehle INSTITUTE_ALL.sql run karein.':`Approve ke liye pending: ${h.data.length} homework, ${l.data.length} chhutti`;
}
let wasA=false;
setInterval(()=>{const a=!!$id('adminApp')&&!$id('adminApp').classList.contains('hidden');if(a){homeCard();if(!wasA)counts()}else if(wasA){$id('imPage').hidden=true;$id('imBody').textContent=''}wasA=a},1000);

/* ---- student ---- */
window.rlExtra=async function(id,st){
 const q=(t,o)=>sb.from(t).select('*').order(o);
 const [h,s,tt,sm,ho,lv,star]=await Promise.all([q('homework','assigned_date'),sb.from('homework_submissions').select('*').eq('student_id',id),q('timetable','time_slot'),q('study_material','subject'),q('holidays','holiday_date').gte('holiday_date',today()),sb.from('leave_requests').select('*').eq('student_id',id).order('from_date',{ascending:false}),sb.from('student_stars').select('*').order('month',{ascending:false}).limit(3)]);
 if([h,s,tt,sm,ho,lv,star].some(x=>x.error)){$id('stuHw').innerHTML=card('Homework','<p>Data load nahi hua.</p>');return}
 const sub=x=>s.data.find(y=>y.homework_id===x.id), list=h.data.filter(x=>!x.student_id||x.student_id===id).reverse(), done=list.filter(x=>sub(x)?.status==='Approved').length;
 const progress=list.length?`${done}/${list.length} approved (${Math.round(done*100/list.length)}%)`:'Abhi koi homework nahi';
 $id('stuHw').innerHTML=card('Homework: '+progress,tbl(['Date','Subject','Kaam','Jama karna','Status'],list.map(x=>{const y=sub(x);return [td(d(x.assigned_date)),td(x.subject),td(x.title+(x.details?' — '+x.details:'')+(x.student_id?' (sirf aapke liye)':'')),td(d(x.due_date)),`<td>${y&&y.status!=='Returned'?(y.status==='Approved'?'Approved':'Review me'):`${y?'Dobara karein<br>':''}<button data-hw="${x.id}" data-sid="${y?.id||''}">Mark complete</button>`}</td>`]})));
 const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 $id('stuTime').innerHTML=card('Batch timing',`<p><b>${esc(st.batch_time||'Abhi set nahi')}</b></p>`)+card('Timetable',tbl(['Din','Time','Subject','Teacher'],[...tt.data].sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)).map(x=>[td(x.day),td(x.time_slot),td(x.subject),td(x.teacher)])))+card('Chhuttiyan',tbl(['Date','Naam'],ho.data.map(x=>[td(d(x.holiday_date)),td(x.title)])));
 $id('stuMat').innerHTML=card('Study Material',tbl(['Subject','Title','Link'],sm.data.map(x=>[td(x.subject),td(x.title),/^https:\/\//i.test(x.link)?`<td><a href="${esc(x.link)}" target="_blank" rel="noopener">Kholein</a></td>`:td('-')])));
 $id('stuLeave').innerHTML=card('Chhutti ki application','<p>Kab se <input type="date" id="lvF"> kab tak <input type="date" id="lvT"></p><p><input id="lvR" placeholder="Wajah" maxlength="300"></p><button class="btn primary" id="lvSend">Bhejein</button>'+tbl(['Se','Tak','Wajah','Status'],lv.data.map(x=>[td(d(x.from_date)),td(d(x.to_date)),td(x.reason),td(x.status)])));
 $id('stuHome').insertAdjacentHTML('beforeend',card('Homework progress',`<p>${progress}</p>`)+(star.data.length?card('Star Students',star.data.map(x=>`<p><b>${esc(x.student_name)}</b> ${esc(x.reason||'')}</p>`).join('')):''));
 $id('rcCard')?.lastElementChild.insertAdjacentHTML('beforebegin',`<p><b>Homework:</b> ${progress}</p>`);
 $id('studentPortal').onclick=async e=>{const b=e.target;let x;
  if(b.dataset.hw){b.disabled=true;x=b.dataset.sid?await sb.from('homework_submissions').update({status:'Submitted'}).eq('id',b.dataset.sid):await sb.from('homework_submissions').insert({homework_id:+b.dataset.hw,student_id:id})}
  else if(b.id==='lvSend'){const from=$id('lvF').value,to=$id('lvT').value,reason=$id('lvR').value.trim();if(!from||!to||!reason||to<from)return alert('Sahi date aur wajah bharein');b.disabled=true;x=await sb.from('leave_requests').insert({student_id:id,from_date:from,to_date:to,reason})}
  else return;
  if(x.error){b.disabled=false;return alert(x.error.message)}
  window.rlRefresh();
 };
};
})();

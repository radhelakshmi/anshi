/* Student Centre: tabs, profile, fees due (admission date se), date sheet, report card */
(function(){
const PHONE='919625706356';
const FEES_FROM=''; /* jaise '2026-04': isse pehle ke mahine due me na gine */
const $id=i=>document.getElementById(i);
const dt=d=>d?new Date(String(d).slice(0,10)+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'-';
const left=d=>Math.round((Date.parse(d)-Date.parse(today()))/864e5);
const table=(head,rows)=>rows.length?`<div style="overflow-x:auto"><table class="rc"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>Abhi koi record nahi.</p>';
const grade=p=>p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=40?'D':'E';
document.head.insertAdjacentHTML('beforeend',`<style>#stuTabs{display:flex;gap:8px;overflow-x:auto;margin:14px 0}#stuTabs button{white-space:nowrap;border:1px solid #87345655;border-radius:22px;padding:10px 16px;background:#fff;color:#4b1838;font-weight:700}#stuTabs button.on{background:#873456;color:#fff}
.stu-off{display:none!important}table.rc{width:100%;border-collapse:collapse}table.rc td,table.rc th{border:1px solid #ccc;padding:7px;text-align:left}
@media print{body.rc-print *{visibility:hidden}body.rc-print #rcCard,body.rc-print #rcCard *{visibility:visible}body.rc-print #rcCard{position:absolute;left:0;top:0;width:100%;margin:0}}</style>`);
window.addEventListener('afterprint',()=>document.body.classList.remove('rc-print'));
function dues(st,paid){
 const fee=+st.monthly_fee||0, join=String(st.joining_date||'');
 if(!fee||!join||st.status!=='Active')return null;
 const day=String(Math.min(+join.slice(8,10),28)).padStart(2,'0');
 let m=join.slice(0,7);if(FEES_FROM&&m<FEES_FROM)m=FEES_FROM;
 const list=[];let total=0,next='';
 for(let i=0;i<240&&!next;i++){
  const got=paid.filter(p=>String(p.fee_month).slice(0,7)===m).reduce((a,p)=>a+Number(p.amount),0), due=m+'-'+day;
  if(got<fee){if(due<today()){list.push(due);total+=fee-got}else next=due}
  const [y,n]=m.split('-').map(Number);m=n===12?(y+1)+'-01':y+'-'+String(n+1).padStart(2,'0');
 }
 return {list,total,next};
}
const TABS={home:'🏠 Home',att:'🗓️ Attendance',test:'📝 Tests',fee:'💰 Fees',date:'📚 Date Sheet',hw:'📒 Homework',time:'⏰ Timetable',mat:'📂 Material',leave:'🙏 Leave',card:'🎓 Report Card'};
let tab='home';
function parts(){return {home:['studentOverview','studentStats','stuHome','studentContact'],att:['studentAttendance','stuAtt'],test:['studentTests'],fee:['stuFee','studentFees'],date:['stuDate'],card:['rcWrap'],hw:['stuHw'],time:['stuTime'],mat:['stuMat'],leave:['stuLeave']}}
function show(t){
 tab=t;const p=parts();
 Object.entries(p).forEach(([k,ids])=>ids.forEach(i=>$id(i)?.classList.toggle('stu-off',k!==t)));
 $id('studentTests')?.parentElement.classList.toggle('stu-off',t!=='test'&&t!=='fee');
 [...$id('stuTabs').children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));
}
function setup(){
 if($id('stuTabs'))return;
 const wrap=$id('studentOverview').parentElement, nav=document.createElement('div');nav.id='stuTabs';
 Object.entries(TABS).forEach(([k,v])=>{const b=document.createElement('button');b.textContent=v;b.dataset.t=k;b.onclick=()=>show(k);nav.appendChild(b)});
 wrap.prepend(nav);
 ['stuHome','stuAtt','stuFee','stuDate','rcWrap','stuHw','stuTime','stuMat','stuLeave'].forEach(i=>{const d=document.createElement('div');d.id=i;d.style.margin='14px 0';wrap.insertBefore(d,$id('studentContact'))});
 /* purana report panel aur print button chhupao */
 $id('studentReportPanel').classList.add('stu-off');$id('studentReportPanel').nextElementSibling?.classList.add('stu-off');
 /* menu / Quick Access se bhi sahi tab khule */
 const map={studentOverview:'home',studentStats:'home',studentContact:'home',studentAttendance:'att',studentTests:'test',studentFees:'fee'};
 Object.entries(map).forEach(([i,t])=>{const e=$id(i);if(e)e.scrollIntoView=function(o){show(t);Element.prototype.scrollIntoView.call(this,o)}});
 $id('studentPortal').addEventListener('click',e=>{const h=e.target.closest('a[href^="#student"]')?.getAttribute('href').slice(1);if(h)show(h==='studentReportPanel'?'card':map[h]||'home')},true);
}
const card=(title,html)=>`<div class="card pad" style="margin-bottom:12px"><h3>${title}</h3>${html}</div>`;
async function render(){
 const u=(await sb.auth.getUser()).data.user;if(!u)return;
 const id=(await sb.from('profiles').select('student_id').eq('user_id',u.id).maybeSingle()).data?.student_id;if(!id)return;
 setup();
 const r=await Promise.all([
  sb.from('students').select('*').eq('id',id).single(),
  sb.from('fee_payments').select('fee_month,amount').eq('student_id',id),
  sb.from('attendance').select('attendance_date,status').eq('student_id',id).order('attendance_date',{ascending:false}),
  sb.from('test_marks').select('*').eq('student_id',id).order('test_date',{ascending:false}),
  sb.from('member_notices').select('title,message').eq('published',true).in('audience',['All Students','Everyone']).order('created_at',{ascending:false}).limit(5),
  sb.from('student_exams').select('*').gte('exam_date',today()).order('exam_date')]);
 const [s,f,a,t,n,x]=r;if(s.error)return;
 const st=s.data, d=f.error?null:dues(st,f.data), exams=x.data||[];
 const att=a.data||[], tests=t.data||[];
 const count=l=>k=>l.filter(y=>y.status===k).length;
 window.rlFeeText=d&&d.list.length?`Fees baaki: ${money(d.total)}`:'';
 let fee='<p>Fees ki jaankari abhi uplabdh nahi hai.</p>';
 if(d){
  const msg=`Namaste, main ${st.full_name} (${st.class_name}, ID ${id}). Fees ke baare me baat karni hai.`;
  fee=(d.list.length?`<p style="color:#c0392b;font-weight:800">⚠️ ${money(d.total)} due hai. Due date: ${d.list.map(dt).join(', ')}</p>`:'<p>✅ Record ke hisaab se koi fees due nahi.</p>')+`<p>Agli due date: <b>${dt(d.next)}</b></p><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}">💬 WhatsApp par contact karein</a>`;
 }
 const exam=exams[0], count1=exam?`<p style="font-size:30px;font-weight:800;color:#873456">${left(exam.exam_date)?left(exam.exam_date)+' din baaki':'Aaj exam hai!'}</p><p>${esc(exam.subject)} · ${dt(exam.exam_date)}</p>`:`<p>${x.error?'Date sheet load nahi hui.':'Abhi koi exam schedule nahi hai.'}</p>`;
 $id('stuHome').innerHTML=(d&&d.list.length?card('Fees Alert',fee):'')+card('⏳ Agla Exam',count1)
  +card('👤 My Profile',table(['Detail','Jaankari'],[['Naam',st.full_name],['Student ID',id],['Class',st.class_name],['Parent',st.parent_name||'-'],['Admission date',dt(st.joining_date)],['Monthly fee',money(st.monthly_fee)]]))
  +card('📢 Notice Board',(n.data||[]).map(y=>`<p><b>${esc(y.title)}</b><br>${esc(y.message||'')}</p>`).join('')||'<p>Koi naya notice nahi.</p>');
 $id('stuFee').innerHTML=card('💰 Fees Status',fee);
 const months=[...new Set(att.map(y=>y.attendance_date.slice(0,7)))];
 const attRows=months.map(m=>{const l=att.filter(y=>y.attendance_date.startsWith(m)),c=count(l);return [dt(m+'-01').replace(/^1 /,''),c('Present'),c('Late'),c('Absent'),c('Leave'),Math.round((c('Present')+c('Late'))*100/l.length)+'%']});
 const attTable=table(['Mahina','Present','Late','Absent','Leave','%'],attRows);
 $id('stuAtt').innerHTML=card('Mahine ke hisaab se',attTable);
 $id('stuDate').innerHTML=card('📚 Date Sheet',table(['Date','Subject','Exam','Time','Syllabus','Baaki'],exams.map(y=>[dt(y.exam_date),y.subject,y.exam_name,(y.start_time||'-').slice(0,5),y.syllabus||'-',left(y.exam_date)+' din'])));
 const got=tests.reduce((q,y)=>q+ +y.marks_obtained,0), max=tests.reduce((q,y)=>q+ +y.total_marks,0), p=max?got*100/max:null;
 $id('rcWrap').innerHTML=`<div class="card pad" id="rcCard" style="border:3px double #873456;background:#fff;color:#222">
 <div style="text-align:center"><img src="logo.png" alt="" style="width:74px"><h2>RL-INSTITUTE</h2><p><b>STUDENT REPORT CARD</b><br>Jaari: ${dt(today())}</p></div>
 ${table(['Naam','ID','Class','Parent','Admission'],[[st.full_name,id,st.class_name,st.parent_name||'-',dt(st.joining_date)]])}
 <h3>Tests</h3>${table(['Test','Date','Marks','%','Grade','Remark'],tests.map(y=>{const q=y.marks_obtained*100/y.total_marks;return [y.test_name,dt(y.test_date),`${y.marks_obtained}/${y.total_marks}`,q.toFixed(0),grade(q),y.teacher_remark||'-']}))}
 <p><b>Total: ${got}/${max}${p==null?'':` · ${p.toFixed(1)}% · Grade ${grade(p)}`}</b></p>
 <h3>Attendance</h3>${attTable}
 <div style="display:flex;justify-content:space-between;margin-top:30px"><span>Parent ke hastakshar: ________</span><span style="text-align:center"><img src="sign.png" alt="" style="width:110px"><br>Captain</span></div></div>
 <button class="btn primary" id="rcPrint">🖨️ Print / PDF save</button>`;
 $id('rcPrint').onclick=()=>{document.body.classList.add('rc-print');window.print()};
 if(a.error||t.error)$id('rcWrap').innerHTML=card('Report Card','<p>Data poora load nahi hua, refresh karein.</p>');
 await window.rlExtra?.(id,st);
 window.rlRefresh=render;
 show(tab);
}
const on=i=>$id(i)&&!$id(i).classList.contains('hidden');
let was=false,wasA=false;
setInterval(()=>{const s=on('studentPortal'),a=on('adminApp');
 if(s&&!was){tab='home';render().catch(e=>console.warn('Student:',e.message))}
 if(!s&&was){['stuHome','stuAtt','stuFee','stuDate','rcWrap','stuHw','stuTime','stuMat','stuLeave'].forEach(i=>{if($id(i))$id(i).textContent=''});window.rlFeeText=''}
 was=s;wasA=a},1000);
})();

/* Student Centre: tabs, profile, fees due (admission date se), date sheet, report card */
(function(){
const PHONE='919625706356';
const FEES_FROM=''; /* jaise '2026-04': isse pehle ke mahine due me na gine */
const $id=i=>document.getElementById(i);
const dt=d=>d?new Date(String(d).slice(0,10)+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'-';
const left=d=>Math.round((Date.parse(d)-Date.parse(today()))/864e5);
const table=(head,rows)=>rows.length?`<div style="overflow-x:auto"><table class="rc"><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>Abhi koi record nahi.</p>';
const grade=p=>p>=90?'A+':p>=80?'A':p>=70?'B':p>=60?'C':p>=40?'D':'E';
document.head.insertAdjacentHTML('beforeend',`<style>.stu-off{display:none!important}
.stuS{margin:18px 0}.stuH{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 22px;border-radius:20px;border-left:6px solid #d9b56a;background:linear-gradient(110deg,#4b1838,#73213f 65%,#96536a);color:#fff;box-shadow:0 8px 22px #0002}
.stuH h2{color:#fff;margin:4px 0}.stuH p{margin:0 0 10px}.stuH small{font-weight:800;letter-spacing:.1em}.stuH>b{background:#fff3e3;color:#73213f;border-radius:14px;padding:12px 16px;font-size:22px}.stuK{border:0;border-radius:24px;padding:10px 18px;background:#fff7ea;color:#4b1838;font-weight:800}
.stuB{display:none;padding-top:12px}.stuS.open .stuB{display:block}.stuB .card{border-radius:18px;border-top:4px solid #873456;margin:0 0 12px;overflow-wrap:anywhere}
table.rc{width:100%;border-collapse:collapse}table.rc td,table.rc th{border-bottom:1px solid #eadde2;padding:10px 8px;text-align:left;overflow-wrap:normal}table.rc th{background:#f8edf1;color:#4b1838}</style>`);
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
const SEC={home:['Homepage','Attendance, marks, profile aur notices',['studentStats','stuHome']],att:['Attendance','Mahine aur din ke hisaab se haaziri',['stuAtt','studentAttendance']],test:['Tests & Marks','Aapke test ke number',['studentTests']],hw:['Homework','Date ke hisaab se kaam aur approval',['stuHw']],date:['Date Sheet','Exam ki date aur countdown',['stuDate']],time:['Batch & Timetable','Timing, timetable aur chhuttiyan',['stuTime']],mat:['Study Material','Notes aur practice',['stuMat']],fee:['Fees','Due date aur payment history',['stuFee','studentFees']],leave:['Chhutti Application','Captain ko application bhejein',['stuLeave']],card:['Report Card','Print ya PDF save karein',['rcWrap']],contact:['Official Contact','RL-33 se sampark',['studentContact']]};
function show(t){
 const s=$id('sec_'+t);if(!s)return;s.classList.add('open');s.querySelector('.stuK').textContent='▲ Band karein';
}
function setup(){
 if($id('sec_home'))return;
 const actions=document.querySelector('#studentPortal .portal-top-actions');
 actions.insertAdjacentHTML('beforebegin','<div class="rl33-header-clock sx-clock" data-rl33-clock=""><span class="rl33-clock-date"></span><strong class="rl33-clock-time"></strong><small>IST</small></div><div class="sx-me" id="sxMe"></div>');
 const wrap=$id('studentOverview').parentElement, grid=$id('studentTests').parentElement;
 Object.entries(SEC).forEach(([k,[title,info,ids]],i)=>{
  const s=document.createElement('section');s.id='sec_'+k;s.className='stuS';const no=String(i+1).padStart(2,'0');
  s.innerHTML=`<div class="stuH"><div><small>RL-33 · STUDENT WORKSPACE · BRANCH ${no}</small><h2>${title}</h2><p>${info}</p><button type="button" class="stuK">▼ Kholen</button></div><b>${no}</b></div><div class="stuB"></div>`;
  ids.forEach(x=>{let e=$id(x);if(!e){e=document.createElement('div');e.id=x}s.lastElementChild.appendChild(e)});
  s.querySelector('.stuK').onclick=()=>{const o=s.classList.toggle('open');s.querySelector('.stuK').textContent=o?'▲ Band karein':'▼ Kholen'};
  wrap.appendChild(s);
 });
 grid.classList.add('stu-off');
 $id('studentReportPanel').classList.add('stu-off');$id('studentReportPanel').nextElementSibling?.classList.add('stu-off');
 const map={studentStats:'home',studentContact:'contact',studentAttendance:'att',studentTests:'test',studentFees:'fee',studentReportPanel:'card'};
 Object.entries(map).forEach(([i,t])=>{const e=$id(i);if(e&&i!=='studentReportPanel')e.scrollIntoView=function(o){show(t);Element.prototype.scrollIntoView.call(this,o)}});
 $id('studentPortal').addEventListener('click',e=>{const h=e.target.closest('a[href^="#student"]')?.getAttribute('href').slice(1);if(map[h]){show(map[h]);if(h==='studentReportPanel')$id('sec_card').scrollIntoView()}},true);
 show('home');
}
function printCard(){
 const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';
 f.srcdoc=`<base href="${document.baseURI}"><title>Report Card</title><style>body{font-family:sans-serif;color:#222;margin:12px}#rcCard{border:3px double #873456;padding:16px}table{width:100%;border-collapse:collapse;font-size:12px}td,th{border:1px solid #999;padding:5px;text-align:left}th{background:#f3e4ea}h2,h3{color:#4b1838}tr{break-inside:avoid}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}</style>${$id('rcCard').outerHTML}`;
 f.onload=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};
 document.body.appendChild(f);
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
  fee=(d.list.length?`<p style="color:#c0392b;font-weight:800">${money(d.total)} due hai. Due date: ${d.list.map(dt).join(', ')}</p>`:'<p>Record ke hisaab se koi fees due nahi.</p>')+`<p>Agli due date: <b>${dt(d.next)}</b></p><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}">WhatsApp par contact karein</a>`;
 }
 const exam=exams[0], count1=exam?`<p style="font-size:30px;font-weight:800;color:#873456">${left(exam.exam_date)?left(exam.exam_date)+' din baaki':'Aaj exam hai!'}</p><p>${esc(exam.subject)} · ${dt(exam.exam_date)}</p>`:`<p>${x.error?'Date sheet load nahi hui.':'Abhi koi exam schedule nahi hai.'}</p>`;
 const pctAtt=att.length?Math.round((att.filter(y=>y.status==='Present'||y.status==='Late').length)*100/att.length):null;
 const sum=tests.reduce((q,y)=>[q[0]+ +y.marks_obtained,q[1]+ +y.total_marks],[0,0]), pctTest=sum[1]?Math.round(sum[0]*100/sum[1]):null;
 const tile=(c,l,v,h)=>`<div class="sx-tile ${c}"><small>${l}</small><b>${v}</b><span>${h}</span></div>`;
 const bar=(l,p,v,c)=>`<div class="sx-bar"><span>${esc(l)}</span><i><em class="${c}" style="width:${Math.max(0,Math.min(100,p))}%"></em></i><b>${v}</b></div>`;
 const byMonth=[...new Set(att.map(y=>y.attendance_date.slice(0,7)))].slice(0,6).reverse().map(m=>{const l=att.filter(y=>y.attendance_date.startsWith(m)),p=Math.round(l.filter(y=>y.status==='Present'||y.status==='Late').length*100/l.length);return bar(dt(m+'-01').replace(/^0?1 /,''),p,p+'%','g')}).join('');
 const byTest=tests.slice(0,8).map((y,i)=>{const p=Math.round(y.marks_obtained*100/y.total_marks);return bar(y.test_name,p,p+'%','c'+(i%4))}).join('');
 $id('stuHome').innerHTML=`<div class="sx-tiles">${tile('t1','Attendance',pctAtt==null?'-':pctAtt+'%',att.length+' din ka record')}${tile('t2','Test average',pctTest==null?'-':pctTest+'%',pctTest==null?'Abhi test nahi':'Grade '+grade(pctTest))}${tile('t3','Fees baaki',d?money(d.total):'-',d&&d.next?'Agli: '+dt(d.next):'Record uplabdh nahi')}${tile('t4','Agla exam',exams[0]?left(exams[0].exam_date)+' din':'-',exams[0]?esc(exams[0].subject):'Schedule nahi')}</div>`
  +(d&&d.list.length?card('Fees Alert',fee):'')
  +card('Attendance graph',byMonth||'<p>Abhi koi record nahi.</p>')+card('Test graph',byTest||'<p>Abhi koi record nahi.</p>')
  +card('My Profile',table(['Detail','Jaankari'],[['Naam',st.full_name],['Student ID',id],['Class',st.class_name],['Parent',st.parent_name||'-'],['Admission date',dt(st.joining_date)],['Monthly fee',money(st.monthly_fee)]]))
  +card('Notice Board',(n.data||[]).map(y=>`<div class="sx-note"><b>${esc(y.title)}</b><p>${esc(y.message||'')}</p></div>`).join('')||'<p>Koi naya notice nahi.</p>');
 $id('sTests').innerHTML=(byTest?byTest:'')+table(['Test','Date','Marks','Grade','Remark'],tests.map(y=>[y.test_name,dt(y.test_date),`${y.marks_obtained}/${y.total_marks}`,grade(y.marks_obtained*100/y.total_marks),y.teacher_remark||'-']));
 $id('sFees').innerHTML=table(['Mahina','Amount'],(f.data||[]).slice().sort((p,q)=>String(q.fee_month).localeCompare(p.fee_month)).map(y=>[dt(y.fee_month).replace(/^0?1 /,''),money(y.amount)]));
 $id('sAttList').innerHTML=att.length?`<div class="sx-days">${att.slice(0,62).map(y=>`<span class="sx-${esc(y.status)}"><b>${dt(y.attendance_date).replace(/ \d{4}$/,'')}</b>${esc(y.status)}</span>`).join('')}</div>`:'<p>Abhi koi record nahi.</p>';
 const me=$id('sxMe');if(me)me.innerHTML=`<strong>${esc(st.full_name)}</strong><span>${esc(id)} · ${esc(st.class_name)}</span>`;
 $id('stuFee').innerHTML=card('Fees Status',fee);
 const months=[...new Set(att.map(y=>y.attendance_date.slice(0,7)))];
 const attRows=months.map(m=>{const l=att.filter(y=>y.attendance_date.startsWith(m)),c=count(l);return [dt(m+'-01').replace(/^1 /,''),c('Present'),c('Late'),c('Absent'),c('Leave'),Math.round((c('Present')+c('Late'))*100/l.length)+'%']});
 const attTable=table(['Mahina','Present','Late','Absent','Leave','%'],attRows);
 $id('stuAtt').innerHTML=card('Mahine ke hisaab se',attTable);
 $id('stuDate').innerHTML=(exams.length?`<div class="sx-tiles">${exams.slice(0,4).map((y,i)=>`<div class="sx-tile t${i%4+1}"><small>${esc(y.exam_name||'Exam')}</small><b>${left(y.exam_date)} din</b><span>${esc(y.subject)} · ${dt(y.exam_date)}</span></div>`).join('')}</div>`:'')+card('Date Sheet',table(['Date','Subject','Exam','Time','Syllabus','Baaki'],exams.map(y=>[dt(y.exam_date),y.subject,y.exam_name,(y.start_time||'-').slice(0,5),y.syllabus||'-',left(y.exam_date)+' din'])));
 const got=tests.reduce((q,y)=>q+ +y.marks_obtained,0), max=tests.reduce((q,y)=>q+ +y.total_marks,0), p=max?got*100/max:null;
 $id('rcWrap').innerHTML=`<div class="card pad" id="rcCard" style="border:3px double #873456;background:#fff;color:#222">
 <div style="text-align:center"><img src="logo.png" alt="" style="width:74px"><h2>RL-INSTITUTE</h2><p><b>STUDENT REPORT CARD</b><br>Jaari: ${dt(today())}</p></div>
 ${table(['Naam','ID','Class','Parent','Admission'],[[st.full_name,id,st.class_name,st.parent_name||'-',dt(st.joining_date)]])}
 <h3>Tests</h3>${table(['Test','Date','Marks','%','Grade','Remark'],tests.map(y=>{const q=y.marks_obtained*100/y.total_marks;return [y.test_name,dt(y.test_date),`${y.marks_obtained}/${y.total_marks}`,q.toFixed(0),grade(q),y.teacher_remark||'-']}))}
 <p><b>Total: ${got}/${max}${p==null?'':` · ${p.toFixed(1)}% · Grade ${grade(p)}`}</b></p>
 <h3>Attendance</h3>${attTable}
 <div style="display:flex;justify-content:space-between;margin-top:30px"><span>Parent ke hastakshar: ________</span><span style="text-align:center"><img src="sign.png" alt="" style="width:110px"><br>Captain</span></div></div>
 <button class="btn primary" id="rcPrint">Print / PDF save</button>`;
 $id('rcPrint').onclick=printCard;
 if(a.error||t.error)$id('rcWrap').innerHTML=card('Report Card','<p>Data poora load nahi hua, refresh karein.</p>');
 await window.rlExtra?.(id,st);
 window.rlRefresh=render;
}
const on=i=>$id(i)&&!$id(i).classList.contains('hidden');
let was=false,wasA=false;
setInterval(()=>{const s=on('studentPortal'),a=on('adminApp');
 if(s&&!was){render().catch(e=>console.warn('Student:',e.message))}
 if(!s&&was){['stuHome','stuAtt','stuFee','stuDate','rcWrap','stuHw','stuTime','stuMat','stuLeave'].forEach(i=>{if($id(i))$id(i).textContent=''});window.rlFeeText=''}
 was=s;wasA=a},1000);
})();

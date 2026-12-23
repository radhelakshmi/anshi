/* Premium Student Centre + Admin ke naye forms. SQL: PREMIUM_SETUP.sql */
(function(){
const $=i=>document.getElementById(i), BUCKET='student-photos';
const h=v=>esc(v??'');
const dmy=d=>d?new Date(String(d).slice(0,10)+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'-';
const rupees=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const card=(t,b)=>`<div class="card pad px-card"><h3>${t}</h3>${b}</div>`;
const table=(head,rows)=>rows.length?`<div style="overflow-x:auto"><table class="rc"><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>Abhi koi record nahi.</p>';
const setupMsg='<p class="px-muted">Ye hissa abhi chalu nahi hai.</p>';
const DREAMS=['Doctor','Teacher','IAS / IPS Officer','Engineer','Scientist','Police','Army / Defence','Artist','Sports Player','Kuch aur'];
const CLASSES=['Nursery','LKG','UKG',...Array.from({length:12},(_,i)=>'Class '+(i+1))];
const phone=p=>{let d=String(p||'').replace(/\D/g,'').replace(/^0+/,'');if(d.length===10)d='91'+d;return d.length>=11&&d.length<=15?d:''};
const photoUrl=async path=>path?(await sb.storage.from(BUCKET).createSignedUrl(path,3600)).data?.signedUrl||'':'';
function printHtml(title,html){
 const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';
 f.srcdoc=`<base href="${document.baseURI}"><title>${h(title)}</title><style>body{font-family:sans-serif;color:#222;margin:14px}table{width:100%;border-collapse:collapse;font-size:12px}td,th{border:1px solid #999;padding:6px;text-align:left}h2,h3{color:#4b1838}.px-print{border:3px double #873456;border-radius:14px;padding:16px}.px-id{max-width:330px;margin:auto;text-align:center}.px-photo{width:110px;height:130px;object-fit:cover;border-radius:12px;border:3px solid #d9b56a}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}</style><div class="px-print">${html}</div>`;
 f.onload=()=>setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)},400);
 document.body.appendChild(f);
}

/* ================= STUDENT ================= */
const SECTIONS=[['today','Aaj ka Kaam','Chhote task aur class diary','sec_home'],['me','Mera Sapna aur ID Card','Sapna, photo aur pehchaan patr','sec_today'],['grow','Meri Tarakki','Badge, subject report aur mahine ki report','sec_me']];
function sections(){
 SECTIONS.forEach(([k,title,info,after])=>{
  if($('sec_'+k)||!$(after))return;
  const s=document.createElement('section');s.id='sec_'+k;s.className='stuS';
  s.innerHTML=`<div class="stuH"><div><small></small><h2>${title}</h2><p>${info}</p><button type="button" class="stuK">▼ Kholen</button></div><b></b></div><div class="stuB" id="px_${k}"></div>`;
  s.querySelector('.stuK').onclick=()=>{const o=s.classList.toggle('open');s.querySelector('.stuK').textContent=o?'▲ Band karein':'▼ Kholen'};
  $(after).after(s);
 });
 document.querySelectorAll('#studentPortal .stuS').forEach((s,i)=>{const no=String(i+1).padStart(2,'0');s.querySelector('.stuH small').textContent='RL-33 · STUDENT WORKSPACE · BRANCH '+no;s.querySelector('.stuH>b').textContent=no});
}
let timer=null;
async function student(id,st){
 sections();if(!$('px_today'))return;
 const mine=q=>q.eq('student_id',id);
 const [ex,dr,tk,dn,di,fe,at,tm,hw,hs]=await Promise.all([
  mine(sb.from('student_extra').select('*')).maybeSingle(), mine(sb.from('student_dreams').select('*')).maybeSingle(),
  sb.from('student_tasks').select('*').order('task_date',{ascending:false}).limit(100), mine(sb.from('student_task_done').select('*')),
  sb.from('class_diary').select('*').order('diary_date',{ascending:false}).limit(40),
  mine(sb.from('fee_payments').select('*')), mine(sb.from('attendance').select('attendance_date,status')), mine(sb.from('test_marks').select('*')),
  sb.from('homework').select('*'), mine(sb.from('homework_submissions').select('*'))]);
 const extra=ex.data||{}, dream=dr.data||{}, photo=await photoUrl(extra.photo_path);
 const tasks=(tk.data||[]).filter(t=>t.student_id?t.student_id===id:t.class_name===st.class_name);
 const done=new Set((dn.data||[]).map(x=>x.task_id)), day=today();
 const todays=tasks.filter(t=>t.task_date===day), att=at.data||[], tests=tm.data||[];

 /* Home: sandesh */
 $('pxMsg')?.remove();
 $('stuHome').insertAdjacentHTML('afterbegin',`<div id="pxMsg" class="px-hello">${photo?`<img src="${h(photo)}" alt="">`:''}<div><b>Namaste ${h(st.full_name)}!</b>${extra.teacher_message?`<p>${h(extra.teacher_message)}</p><small>— Lakshmi Ma'am</small>`:'<p>Aaj bhi mann lagakar padhna.</p>'}${dream.dream?`<p class="px-dreamline">Mera sapna: <b>${h(dream.dream)}</b></p>`:''}</div></div>`);

 /* Aaj ka kaam + diary */
 const diary=(di.data||[]).filter(x=>x.class_name===st.class_name);
 $('px_today').innerHTML=card('Aaj ka Kaam',tk.error||dn.error?setupMsg:todays.length?`<p><b>${todays.filter(t=>done.has(t.id)).length}/${todays.length}</b> poore</p>`+todays.map(t=>`<label class="px-task"><input type="checkbox" data-task="${h(t.id)}" ${done.has(t.id)?'checked':''}><span>${h(t.title)}</span></label>`).join(''):'<p>Aaj koi task nahi.</p>')
  +card('Class Diary: aaj kya padha',di.error?setupMsg:table(['Date','Subject','Kya padhaya'],diary.slice(0,15).map(x=>[dmy(x.diary_date),h(x.subject),h(x.topic)])))
  +(/Class (6|7|8|9|10|11|12)$/.test(st.class_name)?card('Study Timer','<p class="px-clockbig" id="pxTime">00:00</p><button class="btn primary" id="pxStart">Shuru</button> <button class="btn light" id="pxStop">Roko</button><p class="px-muted">Ye sirf abhi ke liye hai, save nahi hota.</p>'):'');
 $('px_today').querySelectorAll('[data-task]').forEach(c=>c.onchange=async()=>{
  c.disabled=true;const tid=+c.dataset.task;
  const r=c.checked?await sb.from('student_task_done').insert({task_id:tid,student_id:id}):await sb.from('student_task_done').delete().eq('task_id',tid).eq('student_id',id);
  if(r.error){alert(r.error.message);c.checked=!c.checked;c.disabled=false;return}
  window.rlRefresh?.();
 });
 if($('pxStart')){let sec=0;clearInterval(timer);
  $('pxStart').onclick=()=>{clearInterval(timer);timer=setInterval(()=>{sec++;const e=$('pxTime');if(e)e.textContent=String(sec/60|0).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')},1000)};
  $('pxStop').onclick=()=>clearInterval(timer);}

 /* Sapna + ID card */
 const idCard=`<div class="px-id"><img src="logo.png" alt="" style="width:56px"><h3>RL-INSTITUTE · STUDENT ID</h3>${photo?`<img class="px-photo" src="${h(photo)}" alt="Photo">`:'<div class="px-nophoto">Photo abhi nahi</div>'}<h2>${h(st.full_name)}</h2><p><b>ID:</b> ${h(id)} · <b>Class:</b> ${h(st.class_name)}</p><p><b>Parent:</b> ${h(st.parent_name||'-')}<br><b>Admission:</b> ${dmy(st.joining_date)}</p>${dream.dream?`<p><b>Sapna:</b> ${h(dream.dream)}</p>`:''}</div>`;
 $('px_me').innerHTML=card('Mera Sapna',dr.error?setupMsg:`<p>Bade hokar kya banna hai?</p><select class="field px-in" id="pxDream"><option value="">Chunein</option>${[...new Set([...DREAMS,dream.dream].filter(Boolean))].map(x=>`<option ${x===dream.dream?'selected':''}>${h(x)}</option>`).join('')}</select><textarea class="field px-in" id="pxWhy" maxlength="300" placeholder="Kyun banna hai?">${h(dream.why)}</textarea><button class="btn gold" id="pxSaveDream">Sapna save karein</button>`)
  +card('ID Card',idCard+'<button class="btn primary" id="pxPrintId">ID Card print / PDF</button>');
 $('pxPrintId').onclick=()=>printHtml('ID Card',idCard);
 if($('pxSaveDream'))$('pxSaveDream').onclick=async()=>{const v=$('pxDream').value;if(!v)return alert('Sapna chunein');
  const r=await sb.from('student_dreams').upsert({student_id:id,dream:v,why:$('pxWhy').value.trim(),updated_at:new Date().toISOString()});
  if(r.error)return alert(r.error.message);alert('Sapna save ho gaya');window.rlRefresh?.()};

 /* Badge, subject, mahina */
 const month=day.slice(0,7), ma=att.filter(a=>a.attendance_date.startsWith(month));
 const sub={};tests.forEach(t=>{const s=sub[t.test_name.trim()]||=[0,0];s[0]+=+t.marks_obtained;s[1]+=+t.total_marks});
 const subjects=Object.entries(sub).map(([n,[a,b]])=>[n,Math.round(a*100/b)]).sort((a,b)=>b[1]-a[1]);
 const myHw=(hw.data||[]).filter(x=>x.student_id?x.student_id===id:x.class_name===st.class_name), ok=new Set((hs.data||[]).filter(x=>x.status==='Approved').map(x=>x.homework_id));
 const badges=[
  ['Poori Haaziri','Is mahine 5+ din, ek bhi absent nahi',ma.length>=5&&ma.every(a=>a.status==='Present'||a.status==='Late')],
  ['Chamakta Sitara','Kisi test me 90% ya zyada',tests.some(t=>t.marks_obtained*100/t.total_marks>=90)],
  ['Homework Hero','Saara homework approved',myHw.length>0&&myHw.every(x=>ok.has(x.id))],
  ['Mehnati','10 task poore kiye',done.size>=10],
  ['Sapne Wala','Apna sapna likha',!!dream.dream]];
 const months=[...new Set([month,...att.map(a=>a.attendance_date.slice(0,7)),...tests.map(t=>String(t.test_date).slice(0,7))])].sort().reverse();
 $('px_grow').innerHTML=card('Mere Badge',`<div class="px-badges">${badges.map(([n,i,on])=>`<div class="${on?'on':''}"><i>★</i><b>${n}</b><span>${i}</span></div>`).join('')}</div>`)
  +card('Subject Report',table(['Subject','Average','Kaisa hai'],subjects.map(([n,p])=>[h(n),p+'%',p>=75?'<span class="px-good">Mazboot</span>':'<span class="px-work">Mehnat chahiye</span>'])))
  +(extra.weekly_remark?card('Is hafte ka remark',`<p>${h(extra.weekly_remark)}</p>`):'')
  +card('Mahine ki Report (parents ke liye)',`<select class="field px-in" id="pxMonth">${months.map(m=>`<option value="${m}">${dmy(m+'-01').replace(/^0?1 /,'')}</option>`).join('')}</select><div id="pxReport"></div><button class="btn primary" id="pxPrintReport">Report print / PDF</button>`);
 const report=()=>{const m=$('pxMonth').value,a=att.filter(x=>x.attendance_date.startsWith(m)),t=tests.filter(x=>String(x.test_date).startsWith(m)),tt=tasks.filter(x=>x.task_date.startsWith(m));
  $('pxReport').innerHTML=`<h3>${h(st.full_name)} · ${h(st.class_name)} · ${dmy(m+'-01').replace(/^0?1 /,'')}</h3><p><b>Haaziri:</b> ${a.filter(x=>x.status==='Present'||x.status==='Late').length}/${a.length} din</p><p><b>Task poore:</b> ${tt.filter(x=>done.has(x.id)).length}/${tt.length}</p>${table(['Test','Marks'],t.map(x=>[h(x.test_name),`${x.marks_obtained}/${x.total_marks}`]))}${extra.weekly_remark?`<p><b>Teacher remark:</b> ${h(extra.weekly_remark)}</p>`:''}`};
 report();$('pxMonth').onchange=report;
 $('pxPrintReport').onclick=()=>printHtml('Monthly Report',$('pxReport').innerHTML);

 /* Fees receipt */
 const pays=(fe.data||[]).slice().sort((a,b)=>String(b.fee_month).localeCompare(a.fee_month));
 $('pxReceipts')?.remove();
 $('stuFee').insertAdjacentHTML('beforeend',`<div id="pxReceipts">${card('Fees Receipt',table(['Mahina','Amount','Receipt'],pays.map((p,i)=>[dmy(p.fee_month).replace(/^0?1 /,''),rupees(p.amount),`<button class="px-btn" data-rc="${i}">Download</button>`])))}</div>`);
 $('pxReceipts').querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{const p=pays[b.dataset.rc];
  printHtml('Fees Receipt',`<div style="text-align:center"><img src="logo.png" alt="" style="width:70px"><h2>RL-INSTITUTE</h2><h3>FEES RECEIPT</h3></div>${table(['Detail','Jaankari'],[['Receipt No.',h(p.receipt_number||'-')],['Student',h(st.full_name)+' ('+h(id)+')'],['Class',h(st.class_name)],['Fees mahina',dmy(p.fee_month).replace(/^0?1 /,'')],['Amount',rupees(p.amount)],['Payment date',dmy(p.payment_date)],['Tarika',h(p.payment_method||'-')]])}<p style="text-align:right"><img src="sign.png" alt="" style="width:110px"><br>Captain</p>`)});
}
const base=window.rlExtra;
window.rlExtra=async(id,st)=>{await base?.(id,st);try{await student(id,st)}catch(e){console.warn('Premium:',e.message)}};

/* ================= ADMIN ================= */
let students=[];
const opt=(v,l=v)=>`<option value="${h(v)}">${h(l)}</option>`;
const field=(l,c)=>`<label><span>${l}</span>${c}</label>`;
const stuSelect=first=>`<select class="field" id="pxStu">${opt('',first)}${students.map(s=>opt(s.id,s.full_name+' · '+s.class_name)).join('')}</select>`;
const clsSelect=first=>`<select class="field" id="pxCls">${opt('',first)}${[...new Set([...CLASSES,...students.map(s=>s.class_name)])].map(c=>opt(c)).join('')}</select>`;
const fail=(b,e)=>b.innerHTML=card('Setup baaki',`<p>Supabase me PREMIUM_SETUP.sql run karein.</p><p class="px-muted">${h(e.message)}</p>`);
function shrink(file){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);c.toBlob(b=>b?ok(b):no(Error('Photo nahi bani')),'image/jpeg',.85)};i.onerror=()=>no(Error('Ye photo nahi khuli'));i.src=URL.createObjectURL(file)})}

async function profileTab(body){
 body.innerHTML=card('Photo, Sandesh aur Remark',`<div class="im-form">${field('Student',stuSelect('Student chunein'))}${field('Photo (nayi ho to)','<input class="field" type="file" id="pxFile" accept="image/*">')}${field('Bachche ke liye sandesh','<input class="field" id="pxMessage" maxlength="200">')}${field('Is hafte ka remark','<input class="field" id="pxRemark" maxlength="300">')}</div><div id="pxPrev"></div><button class="btn gold im-save" id="pxSave">Save karein</button>`);
 let row={};
 $('pxStu').onchange=async()=>{const id=$('pxStu').value;row={};$('pxMessage').value=$('pxRemark').value='';$('pxPrev').innerHTML='';$('pxFile').value='';if(!id)return;
  const [r,d]=await Promise.all([sb.from('student_extra').select('*').eq('student_id',id).maybeSingle(),sb.from('student_dreams').select('*').eq('student_id',id).maybeSingle()]);
  if(r.error)return fail(body,r.error);if($('pxStu')?.value!==id)return;row=r.data||{};$('pxMessage').value=row.teacher_message||'';$('pxRemark').value=row.weekly_remark||'';
  const u=await photoUrl(row.photo_path);$('pxPrev').innerHTML=(u?`<img class="px-photo" src="${h(u)}" alt="Photo">`:'')+(d.data?.dream?`<p>Sapna: <b>${h(d.data.dream)}</b> ${h(d.data.why||'')}</p>`:'')};
 $('pxSave').onclick=async()=>{const id=$('pxStu').value;if(!id)return alert('Student chunein');const b=$('pxSave');b.disabled=true;
  try{let path=row.photo_path||null;const f=$('pxFile').files[0];
   if(f){path=id+'/photo.jpg';const u=await sb.storage.from(BUCKET).upload(path,await shrink(f),{upsert:true,contentType:'image/jpeg'});if(u.error)throw u.error}
   const r=await sb.from('student_extra').upsert({student_id:id,photo_path:path,teacher_message:$('pxMessage').value.trim(),weekly_remark:$('pxRemark').value.trim(),updated_at:new Date().toISOString()});if(r.error)throw r.error;
   alert('Save ho gaya');$('pxStu').onchange()}
  catch(e){alert(e.message)}b.disabled=false};
}
async function listTab(body,{title,tableName,dateKey,textKey,textLabel,subject,perStudent}){
 const r=await sb.from(tableName).select('*').order(dateKey,{ascending:false}).limit(60);if(r.error)return fail(body,r.error);
 const who=x=>x.student_id?students.find(s=>s.id===x.student_id)?.full_name||x.student_id:x.class_name;
 body.innerHTML=card(title+' · bharein',`<div class="im-form">${field('Class',clsSelect('Class chunein'))}${perStudent?field('Sirf ek student (optional)',stuSelect('Poori class')):''}${field('Date',`<input class="field" type="date" id="pxDate" value="${today()}">`)}${subject?field('Subject','<input class="field" id="pxSub" maxlength="60">'):''}${field(textLabel,'<input class="field" id="pxText" maxlength="300">')}</div><button class="btn gold im-save" id="pxSave">Save karein</button>`)
  +card('Saved list',table(['Date','Kiske liye',...(subject?['Subject']:[]),textLabel,'Action'],r.data.map(x=>[dmy(x[dateKey]),h(who(x)),...(subject?[h(x.subject)]:[]),h(x[textKey]),`<button class="im-act im-del" data-x="${h(x.id)}">Delete</button>`])));
 if(perStudent)$('pxStu').onchange=()=>{const s=students.find(s=>s.id===$('pxStu').value);if(s)$('pxCls').value=s.class_name};
 $('pxSave').onclick=async()=>{const row={class_name:$('pxCls').value,[dateKey]:$('pxDate').value,[textKey]:$('pxText').value.trim()};
  if(subject)row.subject=$('pxSub').value.trim();if(perStudent&&$('pxStu').value)row.student_id=$('pxStu').value;
  if(Object.values(row).some(v=>!v))return alert('Sab box bharein');
  const x=await sb.from(tableName).insert(row);if(x.error)return alert(x.error.message);listTab(body,arguments[1]||{title,tableName,dateKey,textKey,textLabel,subject,perStudent})};
 body.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete karein?'))return;const x=await sb.from(tableName).delete().eq('id',b.dataset.x);if(x.error)return alert(x.error.message);listTab(body,{title,tableName,dateKey,textKey,textLabel,subject,perStudent})});
}
function whatsappTab(body){
 body.innerHTML=card('Parents ko WhatsApp Notice',`<div class="im-form">${field('Class',clsSelect('Sabhi class'))}${field('Ya ek student',stuSelect('Chuni hui class ke sab'))}${field('Title','<input class="field" id="pxTitle" maxlength="100" placeholder="Jaise: PTM">')}</div><textarea class="field px-in" id="pxText" maxlength="900" placeholder="Notice likhein"></textarea><label class="px-task"><input type="checkbox" id="pxBoard"><span>Website ke Notice Board par bhi daalein (sab students ko dikhega)</span></label><button class="btn gold im-save" id="pxMake">List banayein</button><p class="px-muted">Har parent ke aage button dabayein. WhatsApp message ke saath khulega, wahan Send dabayein.</p><div id="pxList"></div>`);
 $('pxMake').onclick=async()=>{const title=$('pxTitle').value.trim(),msg=$('pxText').value.trim();if(!title||!msg)return alert('Title aur notice likhein');
  const one=$('pxStu').value,cls=$('pxCls').value;
  if($('pxBoard').checked){if(one||cls)return alert('Notice Board sabko dikhta hai. Board ke liye "Sabhi class" rakhein, ya tick hata dein.');
   const u=(await sb.auth.getUser()).data.user;const x=await sb.from('member_notices').insert({title,message:msg,audience:'All Students',published:true,created_by:u.id});if(x.error)return alert(x.error.message);$('pxBoard').checked=false}
  const list=students.filter(s=>one?s.id===one:s.status!=='Inactive'&&(!cls||s.class_name===cls));
  $('pxList').innerHTML=table(['Student','Class','WhatsApp'],list.map(s=>{const p=phone(s.parent_phone),text=`*RL-INSTITUTE: ${title}*\nPriya ${s.parent_name||'Abhibhavak'} ji (${s.full_name}),\n${msg}\n- Lakshmi Ma'am`;return [h(s.full_name),h(s.class_name),p?`<a class="px-wa" target="_blank" rel="noopener" href="https://wa.me/${p}?text=${encodeURIComponent(text)}">Bhejein</a>`:'Phone number nahi hai']}))};
}
const TABS={'Photo / Remark':profileTab,
 'Aaj ka Kaam':b=>listTab(b,{title:'Aaj ka Kaam',tableName:'student_tasks',dateKey:'task_date',textKey:'title',textLabel:'Task',perStudent:true}),
 'Class Diary':b=>listTab(b,{title:'Class Diary',tableName:'class_diary',dateKey:'diary_date',textKey:'topic',textLabel:'Kya padhaya',subject:true}),
 'WhatsApp Notice':whatsappTab};
async function openTab(name){
 const body=$('imBody');$('imPage').hidden=false;body.onclick=null;body.textContent='Load ho raha hai…';
 document.querySelectorAll('#stuTabsA button').forEach(b=>b.classList.toggle('on',b.textContent===name));
 const r=await sb.from('students').select('*').order('full_name');if(r.error)return fail(body,r.error);students=r.data||[];
 TABS[name](body);
}
function adminButtons(){
 const bar=$('stuTabsA'),home=$('imHome');
 if(bar&&!bar.dataset.px){bar.dataset.px=1;Object.keys(TABS).forEach(n=>{const b=document.createElement('button');b.className='btn light';b.textContent=n;b.onclick=()=>openTab(n);bar.appendChild(b)})}
 if(home&&!home.dataset.px){home.dataset.px=1;Object.keys(TABS).forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.className='px-home';b.onclick=()=>openTab(n);home.lastElementChild.appendChild(b)})}
}
setInterval(adminButtons,800);
})();

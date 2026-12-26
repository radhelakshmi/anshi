/* RL-33 UPSC Desk */
(()=>{
const $=i=>document.getElementById(i);
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ist=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date());
const add=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const SENIOR=['RL33-M01','RL33-M04','RL33-M05','RL33-M06','RL33-M07'],PRELIMS='2030-05-26';
const PAPERS=['Prelims GS','CSAT','Mains GS1','Mains GS2','Mains GS3','Mains GS4','Optional PSIR','Essay'];
const SUBJECTS={
 'School':[0,['English','Hindi','History','Political Science','Sociology','Physical Education','Maths','Science','Social Science','Sanskrit']],
 'BA Political Science (Hons)':[0,['Political Theory','Indian Government and Politics','Comparative Politics','International Relations','Political Thought','Public Administration']],
 'UPSC Prelims':[200,['General Studies','CSAT']],
 'UPSC Mains':[250,['Essay','GS 1','GS 2','GS 3','GS 4']],
 'UPSC Optional':[250,['PSIR Paper 1','PSIR Paper 2']]};
const st={};
const level=id=>st[id]||(st[id]={tab:'today',paper:'Prelims GS',period:'month'});

async function load(id){
 const senior=SENIOR.includes(id),q=async p=>{const r=await p;if(r.error)throw r.error;return r.data||[]};
 const[syl,top,log,tests,reports,targets]=await Promise.all([
  senior?q(sb.from('rl33_upsc_syllabus').select('*').order('sort')):[],
  q(sb.from('rl33_upsc_topics').select('*').eq('member_id',id)),
  q(sb.from('rl33_upsc_log').select('*').eq('member_id',id).order('log_date',{ascending:false}).order('id',{ascending:false}).limit(1000)),
  q(sb.from('member_tests').select('subject,test_type,test_name,marks_obtained,total_marks,test_date').eq('member_id',id).order('test_date',{ascending:false}).limit(1000)),
  q(sb.from('member_daily_reports').select('report_date,study_minutes,targets_completed,status,target_status').eq('member_id',id).order('report_date',{ascending:false}).limit(1000)),
  q(sb.from('member_targets').select('title,execution_status').eq('member_id',id).eq('target_date',ist()).order('sequence_no'))]);
 const b=await sb.rpc('rl33_upsc_board');
 return{id,senior,syl,top,log,tests,reports,targets,board:b.data||[]};
}
const due=x=>x.stage<3?add(x.read_on,[1,7,30][x.stage]):null;
const pct=l=>l.length?Math.round(l.reduce((s,t)=>s+100*t.marks_obtained/t.total_marks,0)/l.length):null;
const grade=p=>p==null?'-':p>=90?'A+':p>=80?'A':p>=65?'B':p>=50?'C':'D';

function report(d,period){
 const t=ist(),from=period==='week'?add(t,-6):period==='month'?t.slice(0,8)+'01':'2000-01-01';
 const tests=d.tests.filter(x=>x.test_date>=from&&x.test_date<=t&&+x.total_marks>0);
 const reps=d.reports.filter(x=>x.report_date>=from&&x.status==='Approved');
 const logs=d.log.filter(x=>x.log_date>=from),ans=logs.filter(x=>x.kind==='answer'&&x.score!=null);
 const by=k=>Object.entries(tests.reduce((a,x)=>((a[x[k]||'-']??=[]).push(x),a),{})).map(([n,l])=>[n,l.length,pct(l)]).sort((a,b)=>b[2]-a[2]);
 return{tests,p:pct(tests),hours:Math.round(reps.reduce((s,x)=>s+ +x.study_minutes,0)/6)/10,targets:reps.reduce((s,x)=>s+ +x.targets_completed,0),
  answers:ans.length,aavg:ans.length?(ans.reduce((s,x)=>s+ +x.score,0)/ans.length).toFixed(1):'-',news:new Set(logs.filter(x=>x.kind==='news').map(x=>x.log_date)).size,
  subjects:by('subject'),types:by('test_type')};
}
const table=(head,rows)=>rows.length?`<div class="up-scroll"><table><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${h(c)}</td>`).join('')}</tr>`).join('')}</table></div>`:'<p>No records yet.</p>';
const kpis=l=>`<div class="up-kpis">${l.map(([a,b])=>`<div><small>${a}</small><b>${h(b)}</b></div>`).join('')}</div>`;

function reportHtml(d,period){
 const r=report(d,period);
 return kpis([['Grade',grade(r.p)],['Test average',r.p==null?'-':r.p+'%'],['Study hours',r.hours],['Targets done',r.targets],['Answers',r.answers],['Answer avg /10',r.aavg],['Newspaper days',r.news]])
 +'<h4>Subject wise</h4>'+table(['Subject','Tests','Average %'],r.subjects)+'<h4>Exam type wise</h4>'+table(['Type','Tests','Average %'],r.types)
 +'<h4>Test marks</h4>'+table(['Date','Test','Subject','Marks'],r.tests.slice(0,40).map(x=>[x.test_date,x.test_name,x.subject,x.marks_obtained+'/'+x.total_marks]));
}
function awards(d){
 const n=k=>d.log.filter(x=>x.kind===k).length,gs=d.tests.filter(x=>+x.total_marks>0);
 const list=[['📚','Syllabus Sankalp','Read 10 topics',d.top.length,10],['🔁','Revision Yoddha','Complete 30 revisions',d.top.reduce((s,x)=>s+x.stage,0),30],
  ['✍️','Lekhak Samman','Write 30 answers',n('answer'),30],['📰','Samachar Sadhak','30 newspaper days',new Set(d.log.filter(x=>x.kind==='news').map(x=>x.log_date)).size,30],
  ['🧠','Error Conqueror','Fix 20 mistakes',d.log.filter(x=>x.kind==='mistake'&&x.done).length,20],['⏳','Tapasya 500','500 study hours',Math.floor(d.reports.filter(x=>x.status==='Approved').reduce((s,x)=>s+ +x.study_minutes,0)/60),500],
  ['🎯','Lakshya 80','10+ tests, average 80%',pct(gs)>=80?Math.min(10,gs.length):0,10],['🏛️','LBSNAA Sankalp','Read the full syllabus',d.top.length,d.syl.length||52]];
 const show=d.senior?list:list.filter((_,i)=>[4,5,6].includes(i));
 return`<div class="up-grid">${show.map(([i,a,b,v,m])=>`<div class="up-card${v>=m?' won':''}"><big>${v>=m?i:'🔒'}</big><b>${a}</b><small>${b}</small><i><em style="width:${Math.min(100,100*v/m)}%"></em></i><small>${Math.min(v,m)}/${m}</small></div>`).join('')}</div>`;
}
function boardHtml(d){
 const score=x=>x.topics*2+x.revisions+x.tested*2+x.answers+x.news_days*0.5+(+x.test_pct||0);
 return table(['#','Name','Topics','Revision','Answers','Answer avg','News days','Test %'],[...d.board].sort((a,b)=>score(b)-score(a)).map((x,i)=>[i+1,x.name,x.topics,x.revisions,x.answers,x.answer_avg??'-',x.news_days,x.test_pct??'-']));
}
const form=(kind,ph,extra='')=>`<form class="up-form" data-kind="${kind}"><select name="subject">${PAPERS.map(p=>`<option>${p}</option>`).join('')}<option>School</option></select><input name="title" required maxlength="200" placeholder="${ph}"><textarea name="note" maxlength="2000" rows="2" placeholder="Short note"></textarea>${extra}<button class="up-go">Save</button></form>`;
const entries=(l,kind)=>l.filter(x=>x.kind===kind).slice(0,15).map(x=>`<div class="up-item${x.done?' done':''}"><div><b>${h(x.title)}</b><small>${h(x.log_date)} · ${h(x.subject)}${x.score!=null?' · '+h(x.score)+'/10':''}</small>${x.note?`<p>${h(x.note)}</p>`:''}</div><span>${kind==='mistake'?`<button type="button" data-fix="${x.id}">${x.done?'↩':'✓ Fixed'}</button>`:''}<button type="button" data-del="${x.id}" aria-label="Delete">✕</button></span></div>`).join('')||'<p>No entries yet.</p>';

function view(d){
 const s=level(d.id),t=ist(),name=Object.fromEntries(d.syl.map(x=>[x.key,x]));
 if(s.tab==='today'){
  const dues=d.top.filter(x=>due(x)&&due(x)<=t&&name[x.topic]);
  const open=d.log.filter(x=>x.kind==='mistake'&&!x.done);
  return(d.senior?kpis([['Prelims 2030 in',Math.max(0,Math.ceil((Date.parse(PRELIMS)-Date.parse(t))/864e5))+' days*'],['Syllabus',d.top.length+'/'+d.syl.length],['Due today',dues.length],['Open mistakes',open.length]]):'')
  +'<h4>🎯 Today’s targets</h4>'+(d.targets.map(x=>`<div class="up-item${x.execution_status==='Completed'?' done':''}"><b>${x.execution_status==='Completed'?'✅':'⬜'} ${h(x.title)}</b></div>`).join('')||'<p>No target added for today yet.</p>')
  +(d.senior?'<h4>🔁 Today’s revision</h4>'+(dues.map(x=>`<div class="up-item"><div><b>${h(name[x.topic].title)}</b><small>${h(name[x.topic].paper)} · revision ${x.stage+1}/3</small></div><span><button type="button" data-rev="${h(x.topic)}">✓ Done</button></span></div>`).join('')||'<p>No revision due today.</p>')+'<p class="up-note">*Estimated date for Prelims 2030.</p>':'');
 }
 if(s.tab==='syllabus'){
  const m=Object.fromEntries(d.top.map(x=>[x.topic,x]));
  return`<div class="up-chips">${PAPERS.map(p=>`<button type="button" data-paper="${p}" aria-pressed="${p===s.paper}">${p}</button>`).join('')}</div>`
  +d.syl.filter(x=>x.paper===s.paper).map(x=>{const y=m[x.key];return`<div class="up-item${y?' done':''}"><div><b>${h(x.title)}</b><small>${y?`Read ${y.read_on} · revision ${y.stage}/3${y.tested?' · tested':''}`:'Not started'}</small></div><span>${y?`<button type="button" data-test="${h(x.key)}">${y.tested?'Test ✓':'Mark tested'}</button><button type="button" data-undo="${h(x.key)}" aria-label="Undo">↩</button>`:`<button type="button" data-read="${h(x.key)}">Mark as read</button>`}</span></div>`}).join('');
 }
 if(s.tab==='news')return'<h4>📰 Current affairs diary</h4>'+form('news','Today’s news / topic')+entries(d.log,'news');
 if(s.tab==='answer')return'<h4>✍️ Answer writing</h4>'+form('answer','Sawal','<input name="score" type="number" min="0" max="10" step="0.5" placeholder="Apna score /10">')+entries(d.log,'answer');
 if(s.tab==='mistake')return'<h4>🧠 Mistake diary</h4>'+form('mistake','Which question went wrong?')+entries(d.log,'mistake');
 if(s.tab==='report')return`<div class="up-chips">${[['week','Weekly'],['month','Monthly'],['all','Overall']].map(([k,n])=>`<button type="button" data-period="${k}" aria-pressed="${k===s.period}">${n}</button>`).join('')}<button type="button" data-print="1">🖨 Print</button></div><div class="up-report">${reportHtml(d,s.period)}</div>`;
 if(s.tab==='awards')return awards(d);
 return'<h4>🏛️ UPSC Preparation Board</h4>'+boardHtml(d);
}
function render(box){
 const d=box.data,s=level(d.id);
 const tabs=d.senior?[['today','Today'],['syllabus','Syllabus'],['news','News'],['answer','Answer'],['mistake','Mistakes'],['report','Report Card'],['awards','Awards'],['board','Board']]:[['today','Today'],['mistake','Mistakes'],['report','Report Card'],['awards','Awards']];
 if(!tabs.some(x=>x[0]===s.tab))s.tab='today';
 const pick=box.id==='upAdmin'?`<select class="up-pick">${((typeof D!=='undefined'&&D.members)||[]).filter(m=>m.status==='Active'&&m.id!=='RL33-M03').map(m=>`<option value="${h(m.id)}"${m.id===d.id?' selected':''}>${h(m.full_name)}</option>`).join('')}</select>`:'';
 box.innerHTML=`<div class="up-head"><small>✦ RL-33 · MISSION LP-2030 ✦</small><h3>🏛️ ${d.senior?'UPSC Desk':'Study Desk'}</h3></div>${pick}<div class="up-tabs">${tabs.map(([k,n])=>`<button type="button" data-tab="${k}" aria-pressed="${k===s.tab}">${n}</button>`).join('')}</div><div class="up-body">${view(d)}</div>`;
}
async function refresh(box,id){
 box.dataset.me=id;
 try{const d=await load(id);if(box.dataset.me!==id)return;box.data=d;render(box)}
 catch(e){box.data=null;box.innerHTML=`<p>UPSC Desk could not load: ${h(e.message)}. Please check that RL33_UPSC.sql has been run.</p>`}
}
async function save(box,p){const r=await p;if(r.error){alert('Could not save: '+r.error.message);return false}await refresh(box,box.dataset.me);return true}
function wire(box){
 box.onclick=async e=>{
  const b=e.target.closest('button');if(!b||b.closest('form')||!box.data)return;
  const d=box.data,s=level(d.id),x=b.dataset,T=()=>sb.from('rl33_upsc_topics'),L=()=>sb.from('rl33_upsc_log'),of=k=>d.top.find(y=>y.topic===k);
  if(x.tab||x.paper||x.period){if(x.tab)s.tab=x.tab;if(x.paper)s.paper=x.paper;if(x.period)s.period=x.period;return render(box)}
  if(x.print){const w=window.open('','_blank');if(!w)return alert('Please allow pop-ups');const name=((typeof D!=='undefined'&&D.members)||[]).find(m=>m.id===d.id)?.full_name||d.id;
   w.document.write(`<!doctype html><meta charset="utf-8"><title>Report Card ${h(name)}</title><style>body{font:13px sans-serif;margin:24px;color:#2a1030;-webkit-print-color-adjust:exact;print-color-adjust:exact}table{width:100%;border-collapse:collapse}td,th{border:1px solid #c99b45;padding:5px;text-align:left}th{background:#fff1cc}tr{break-inside:avoid}.up-kpis{display:flex;flex-wrap:wrap;gap:8px}.up-kpis div{border:2px solid #c99b45;border-radius:10px;padding:8px 14px}.up-kpis small{display:block}</style><h2>RL-33 Report Card · ${h(name)}</h2><p>${{week:'Weekly',month:'Monthly',all:'Overall'}[s.period]} · ${ist()}</p>${reportHtml(d,s.period)}`);
   w.document.close();setTimeout(()=>w.print(),300);return}
  b.disabled=true;
  if(x.read)await save(box,T().insert({member_id:d.id,topic:x.read}));
  else if(x.rev)await save(box,T().update({stage:of(x.rev).stage+1,last_on:ist()}).eq('member_id',d.id).eq('topic',x.rev));
  else if(x.test)await save(box,T().update({tested:!of(x.test).tested}).eq('member_id',d.id).eq('topic',x.test));
  else if(x.undo){if(confirm('Remove the record for this topic?'))await save(box,T().delete().eq('member_id',d.id).eq('topic',x.undo))}
  else if(x.fix)await save(box,L().update({done:!d.log.find(y=>y.id==x.fix).done}).eq('id',x.fix));
  else if(x.del){if(confirm('Delete this entry?'))await save(box,L().delete().eq('id',x.del))}
  b.disabled=false;
 };
 box.onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),b=f.querySelector('button');b.disabled=true;
  await save(box,sb.from('rl33_upsc_log').insert({member_id:box.data.id,kind:f.dataset.kind,subject:v.subject,title:v.title.trim(),note:v.note.trim(),score:v.score?+v.score:null}));b.disabled=false};
 box.onchange=e=>{if(e.target.classList.contains('up-pick'))refresh(box,e.target.value)};
}
function box(key){const b=document.createElement('section');b.id=key;b.className='up';wire(b);return b}

/* Test form: pick a subject by category */
function testForm(){
 const input=$('mtSubject');if(!input||$('mtCategory'))return;
 const sel=document.createElement('select');sel.id='mtCategory';sel.className='field';
 sel.innerHTML='<option value="">Choose from the subject list…</option>'+Object.entries(SUBJECTS).map(([g,[,l]])=>`<optgroup label="${g}">${l.map(x=>`<option value="${g}|${x}">${x}</option>`).join('')}</optgroup>`).join('');
 sel.onchange=()=>{const[g,x]=sel.value.split('|');if(!x)return;input.value=x;const total=SUBJECTS[g][0];if(total&&!$('mtTotal').value)$('mtTotal').value=total};
 input.before(sel);
}

const css=document.createElement('style'),R='html body .up:not(#a):not(#b):not(#c)';
css.textContent=`
.up{margin:20px 0;padding:clamp(10px,3vw,22px);border-radius:22px;border:1px solid #e6cfa0}
.up *{box-sizing:border-box}
${R}{background:#fffaf5!important}
${R} :is(h3,h4,p,div,span,b,small,big,td,th,strong){color:#3d1530!important;-webkit-text-fill-color:#3d1530!important;opacity:1!important}
${R} .up-head{text-align:center;padding:18px;border-radius:16px;background:linear-gradient(120deg,#3d0f2c,#6b1f42,#9a5b45)!important}
${R} .up-head :is(h3,small){color:#fff!important;-webkit-text-fill-color:#fff!important;margin:2px 0}
.up-head h3{font:700 30px 'Cormorant Garamond',Georgia,serif}.up h4{margin:16px 0 8px;font-size:17px}.up p{margin:6px 0;font-size:13px}
.up-tabs,.up-chips{display:flex;gap:6px;overflow-x:auto;margin:10px 0;padding-bottom:4px}
${R} button{flex:none;min-height:36px;margin:0;padding:7px 13px;border:1px solid #d8b56a;border-radius:99px;background:#fff!important;color:#5a1a3a!important;-webkit-text-fill-color:#5a1a3a!important;font-weight:800;font-size:12px;cursor:pointer;box-shadow:none!important;width:auto}
${R} :is(button[aria-pressed=true],button.up-go){background:#5a1a3a!important;color:#ffe7b0!important;-webkit-text-fill-color:#ffe7b0!important}
.up-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px}
.up-kpis>div{padding:12px;border-radius:14px;border:1px solid #e6cfa0;background:#fff1cc}.up-kpis small{display:block;font-size:11px}.up-kpis b{font-size:22px}
.up-item{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;margin-bottom:7px;border:1px solid #ead9c4;border-radius:13px}
.up-item>div{min-width:0;overflow-wrap:anywhere}.up-item small{display:block;font-size:11px}.up-item span{display:flex;gap:5px;flex:none}
${R} .up-item{background:#fff!important}${R} .up-item.done{background:#eef8ee!important;border-color:#a9d3ab}
.up-form{display:grid;gap:8px;margin-bottom:14px}
${R} :is(input,textarea,select){width:100%;padding:10px;border:1px solid #d8c3a5;border-radius:10px;background:#fff!important;color:#2a1030!important;-webkit-text-fill-color:#2a1030!important;font:inherit}
.up-scroll{overflow-x:auto}.up table{width:100%;border-collapse:collapse;font-size:12px}.up td,.up th{padding:7px;border-bottom:1px solid #ead9c4;text-align:left}
.up-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:9px}
.up-card{display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;padding:14px 8px;border-radius:16px;border:1px solid #ead9c4}
.up-card big{font-size:30px}.up-card i{width:100%;height:7px;border-radius:9px;background:#eee0e3;overflow:hidden}.up-card em{display:block;height:100%;background:#8a2a52}
${R} .up-card{background:#fff!important}${R} .up-card.won{background:#fff0c4!important;border:2px solid #c99b45}
.up-note{font-size:11px!important}
${R} table{min-width:0!important}${R} th{background:#fff1cc!important;color:#3d1530!important;-webkit-text-fill-color:#3d1530!important;white-space:normal}`;
document.head.appendChild(css);

let busy=false;
async function tick(){
 if(busy||document.hidden||typeof D==='undefined')return;busy=true;
 try{
  testForm();
  const mp=$('memberPortal'),admin=$('adminApp');
  if(mp&&!mp.classList.contains('hidden')&&currentMember&&currentMember!=='RL33-M03'){
   let b=$('upMember');
   if(!b){const after=$('member-ranking-branch');if(after){
     const sec=document.createElement('section');sec.className='member-branch';sec.id='member-upsc-branch';b=box('upMember');sec.append(b);after.before(sec);
     const drawer=$('memberDrawer');if(drawer){const a=document.createElement('a');a.href='#member-upsc-branch';a.textContent='★ UPSC Desk';a.setAttribute('data-drawer-link','memberDrawer');drawer.append(a)}}}
   if(b&&b.dataset.me!==String(currentMember))await refresh(b,currentMember);
  }
  if(admin&&!admin.classList.contains('hidden')){
   const root=$('rl33CaptainIntelligence');
   if(root&&!$('upAdmin')){const first=((D.members||[]).find(m=>m.id==='RL33-M04')||(D.members||[])[0]);
    if(first){const b=box('upAdmin'),g=root.querySelector('.rl33-pi-grid');g?g.before(b):root.appendChild(b);await refresh(b,first.id)}}
  }
 }catch(e){console.warn('UPSC Desk:',e)}finally{busy=false}
}
setInterval(tick,3000);
})();

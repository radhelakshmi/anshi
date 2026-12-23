/* Talk to Shree: full-page chat, live Supabase data (RLS ke andar). Rule-based, AI model nahi. */
(function(){
const css=`#stBtn{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9990;border:0;border-radius:30px;padding:13px 18px;background:#873456;color:#fff;font-weight:800;box-shadow:0 6px 18px #0005}
#stPage{position:fixed;inset:0;z-index:10000;background:#f7ece8;display:flex;flex-direction:column;color:#2b1520}#stPage[hidden],#stBtn[hidden]{display:none}
#stHead{background:#4b1838;color:#fff;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;display:flex;justify-content:space-between;align-items:center}
#stHead button,#stChips button{border:1px solid #87345655;border-radius:20px;padding:7px 13px;background:#fff;color:#4b1838;white-space:nowrap}
#stLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.stM{max-width:82%;padding:9px 12px;border-radius:14px;background:#fff;white-space:pre-wrap;align-self:flex-start;line-height:1.45}.stM.me{align-self:flex-end;background:#f6cfdc}
#stChips{display:flex;gap:6px;overflow-x:auto;padding:6px 10px}
#stForm{display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}#stForm input{flex:1;min-width:0;border:0;border-radius:22px;padding:12px 15px}#stForm button{border:0;border-radius:22px;padding:0 18px;background:#873456;color:#fff}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
document.body.insertAdjacentHTML('beforeend','<button id="stBtn" hidden>💬 Talk to Shree</button><div id="stPage" hidden><div id="stHead"><b>🌸 Shree</b><button id="stX">✕ Band karein</button></div><div id="stLog" aria-live="polite"></div><div id="stChips"></div><form id="stForm"><input id="stIn" placeholder="Shree se baat karo…" autocomplete="off" maxlength="600"><button>Bhejo</button></form></div>');
const q=id=>document.getElementById(id), shown=id=>q(id)&&!q(id).classList.contains('hidden');
const role=()=>shown('memberPortal')?'member':shown('studentPortal')?'student':shown('adminApp')?'admin':'';
let uid='',history=[],diary=false;
const key=()=>'shreeChat:'+uid;
const day=off=>new Date(Date.parse(today())+off*864e5).toISOString().slice(0,10);
const hm=m=>Math.floor(m/60)+'h '+Math.round(m%60)+'m';
function draw(m){const d=document.createElement('div');d.className='stM'+(m.me?' me':'');d.textContent=m.text;q('stLog').appendChild(d);q('stLog').scrollTop=1e9;}
async function add(text,me){
 const m={text,me:!!me,at:new Date().toISOString()};history.push(m);draw(m);
 try{localStorage.setItem(key(),JSON.stringify(history.slice(-200)))}catch(e){}
 const {error}=await sb.from('shree_messages').insert({user_id:uid,from_user:m.me,body:text});
 if(error)console.warn('Shree chat sirf is phone par save hui:',error.message);
}
async function load(){
 const {data}=await sb.auth.getUser();if(!data.user)return false;uid=data.user.id;
 const r=await sb.from('shree_messages').select('from_user,body,created_at').eq('user_id',uid).order('created_at',{ascending:false}).limit(200);
 history=[];
 if(!r.error&&r.data.length)history=r.data.reverse().map(x=>({me:x.from_user,text:x.body,at:x.created_at}));
 else try{history=JSON.parse(localStorage.getItem(key()))||[]}catch(e){}
history=history.filter(m=>Date.now()-Date.parse(m.at)<30*864e5);
 q('stLog').textContent='';history.forEach(draw);return true;
}
/* Sirf base tables (RLS wali) padhte hain */
const get=async p=>{const r=await p;if(r.error)console.warn('Shree:',r.error.message);return r.error?null:r.data};
const sorry='Are, ye data abhi load nahi ho paya. Thodi der me phir poochhna 🤗';
const dt=d=>d?new Date(String(d).slice(0,10)+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'-';
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null, f1=v=>v==null?'-':v.toFixed(1), sum=a=>a.reduce((x,y)=>x+y,0);
const uniq=a=>[...new Set(a)];
let members=[],picked='';
const mid=()=>role()==='member'?currentMember:picked;
const nameOf=id=>members.find(m=>m.id===id)?.full_name||'';
const mine=(t,c='*')=>sb.from(t).select(c).eq('member_id',mid());
async function name(){if(role()==='admin')return 'Captain ji';if(role()!=='member')return 'Mere Priy';const m=await get(sb.from('members').select('full_name').eq('id',currentMember).maybeSingle());return m?.full_name?.split(' ')[0]||'Mere Priy';}
const reports=()=>get(mine('member_daily_reports').gte('report_date',day(-29)).order('report_date'));
const testsQ=()=>get(mine('member_tests').order('test_date',{ascending:false}).limit(300));
const pct=t=>+t.total_marks?100*t.marks_obtained/t.total_marks:0;
async function marks(q=''){
 const t=await testsQ();if(!t)return sorry;if(!t.length)return 'Abhi koi test marks darj nahi hain 📘';
 const all=uniq(t.map(x=>x.subject||'Other')), ask=all.filter(s=>q.toLowerCase().includes(s.toLowerCase()));
 return (ask.length?ask:all).map(s=>{
  const l=t.filter(x=>(x.subject||'Other')===s), best=l.reduce((a,x)=>pct(x)>pct(a)?x:a), last=l[0], a=avg(l.map(pct)), d=l[1]?pct(last)-pct(l[1]):null;
  const tip=a<60?'⚠️ Kamzori hai: roz 30 min revision, phir chhota test.':a<80?'👍 Theek hai: galat sawaal dobara lagao.':'🌟 Mazboot subject, weekly revision rakho.';
  let out=`📘 ${s}: avg ${f1(a)}% (${l.length} test)\nPichhla: ${last.marks_obtained}/${last.total_marks}, ${dt(last.test_date)}${d==null?'':` (${d>=0?'▲':'▼'} ${Math.abs(d).toFixed(0)}%)`}\nSabse achha: ${f1(pct(best))}%, ${dt(best.test_date)}\n${tip}`;
  if(ask.length)out+='\n'+l.slice(0,10).map(x=>`• ${dt(x.test_date)} ${x.test_name}: ${x.marks_obtained}/${x.total_marks}${x.remark?' ('+x.remark+')':''}`).join('\n');
  return out;}).join('\n\n');
}
async function study(){
 const s=await get(mine('member_study_sessions').gte('session_date',day(-13)));if(!s)return sorry;
 const mins=x=>{const end=x.ended_at||(x.status==='paused'?x.pause_started_at:x.status==='active'?new Date().toISOString():null);return end?Math.max(0,(Date.parse(end)-Date.parse(x.started_at))/1000-(x.paused_seconds||0))/60:0};
 const on=d=>sum(s.filter(x=>x.session_date===d&&x.status!=='cancelled').map(mins));
 const week=[...Array(7)].map((_,i)=>({d:day(i-6),m:on(day(i-6))})), prev=sum([...Array(7)].map((_,i)=>on(day(i-13)))), total=sum(week.map(x=>x.m)), best=week.reduce((a,x)=>x.m>a.m?x:a), zero=week.slice(0,6).filter(x=>!x.m);
 return `⏱️ Aaj ${hm(on(today()))}, kal ${hm(on(day(-1)))}\n7 din: ${hm(total)} (usse pehle ${hm(prev)}) ${total>=prev?'▲ badhiya ✨':'▼ kami aayi hai'}\nRoz ka avg: ${hm(total/7)}${best.m?`\nSabse achha din: ${dt(best.d)}, ${hm(best.m)}`:''}${zero.length?`\nTimer record nahi: ${zero.map(x=>dt(x.d).replace(/ \d{4}$/,'')).join(', ')}`:''}`;
}
async function progress(){
 const r=await reports();if(!r)return sorry;if(!r.length)return 'Pichhle 30 din me koi daily report nahi hai 📝';
 const sc=r.filter(x=>x.status==='Approved'&&x.score!=null), span=(a,b)=>sc.filter(x=>x.report_date>=day(a)&&x.report_date<=day(b)).map(x=>+x.score), w=r.filter(x=>x.report_date>=day(-6));
 const best=sc.reduce((a,x)=>!a||+x.score>+a.score?x:a,null), low=sc.reduce((a,x)=>!a||+x.score<+a.score?x:a,null);
 const screen=avg(w.map(x=>x.screen_minutes||0));
 return `📈 Score avg: 7 din ${f1(avg(span(-6,0)))}, usse pehle ${f1(avg(span(-13,-7)))}, 30 din ${f1(avg(span(-29,0)))}${best?`\nSabse achha: ${best.score} (${dt(best.report_date)})\nSabse kam: ${low.score} (${dt(low.report_date)})`:''}\n7 din me ${w.length} report, revision ${w.filter(x=>x.revision_done).length} din, English ${w.filter(x=>x.english_practice).length} din${screen==null?'':`\n📱 Screen avg ${hm(screen)}${screen>=300?' ⚠️ zyada hai, thoda kam karo':''}`}`;
}
async function targets(){
 const t=await get(mine('member_targets').gte('target_date',day(-6)).lte('target_date',today()).order('target_date',{ascending:false}).order('sequence_no'));if(!t)return sorry;
 const now=t.filter(x=>x.target_date===today()), p=now.filter(x=>x.execution_status!=='Completed'), old=t.filter(x=>x.target_date<today()&&x.execution_status!=='Completed');
 let out=!now.length?'🎯 Aaj koi target nahi aaya hai':p.length?`🎯 Aaj ${now.length-p.length}/${now.length} ho gaye. Pending:\n${p.map(x=>`• ${x.title}${x.planned_minutes?` (${x.planned_minutes} min)`:''}`).join('\n')}\nPehle "${p[0].title}" karte hain ❤️`:`🎉 Aaj ke saare ${now.length} target poore!`;
 if(t.length)out+=`\n\n7 din: ${t.filter(x=>x.execution_status==='Completed').length}/${t.length} poore`;
 if(old.length)out+='\nPichhle chhoote:\n'+old.slice(0,6).map(x=>`• ${x.title} (${dt(x.target_date)})`).join('\n');
 return out;
}
async function exams(){
 const [a,b,c]=await Promise.all([get(mine('member_exam_schedules').eq('is_published',true).gte('exam_date',today())),get(mine('member_school_exams').eq('is_published',true).gte('exam_date',today())),get(sb.from('public_date_sheet_subjects').select('subject_name,exam_date,public_exam_sessions!inner(exam_name,class_name,is_published)').eq('public_exam_sessions.is_published',true).gte('exam_date',today()))]);
 const l=[...(a||[]).map(x=>[x.exam_date,`${x.subject}: ${x.test_name}`]),...(b||[]).map(x=>[x.exam_date,`${x.subject_name}: ${x.exam_name}`]),...(c||[]).map(x=>[x.exam_date,`${x.subject_name}: ${x.public_exam_sessions.exam_name} (Class ${x.public_exam_sessions.class_name})`])].sort();
 const note=!a||!b||!c?'\n(Kuch date sheet load nahi hui.)':'';
 if(!l.length)return '📚 Koi aane wala exam nahi dikh raha'+note;
 const left=Math.round((Date.parse(l[0][0])-Date.parse(today()))/864e5);
 return '📚 Date sheet:\n'+l.slice(0,12).map(x=>`• ${dt(x[0])} ${x[1]}`).join('\n')+`\n\nAgla exam ${left?left+' din baad':'aaj'} hai. ${left<=2?'Ab sirf revision karo, naya mat padho 🤗':'Roz thoda revision shuru karo ✨'}`+note;
}
async function news(){
 const [n,g,e]=await Promise.all([get(mine('member_system_notices').eq('is_read',false).order('created_at',{ascending:false}).limit(30)),get(sb.from('member_notices').select('title,audience').eq('published',true).in('audience',['All Members','Everyone']).order('created_at',{ascending:false}).limit(5)),get(sb.from('public_events').select('event_name,event_date,venue').eq('is_published',true).gte('event_date',today()).order('event_date').limit(5))]);
 const c={};(n||[]).forEach(x=>c[x.title]=(c[x.title]||0)+1);
 const l=[...(g||[]).map(x=>'📢 '+x.title),...Object.entries(c).map(([k,v])=>`📌 ${k}${v>1?` (${v} baar)`:''}`),...(e||[]).map(x=>`🎉 ${x.event_name}: ${dt(x.event_date)}${x.venue?', '+x.venue:''}`)];
 return (l.length?l.join('\n'):'Koi naya notice nahi hai ✨')+(!n||!g||!e?'\n(Kuch data load nahi hua.)':'');
}
async function goals(){
 const [m,g,a]=await Promise.all([get(mine('member_missions').order('start_date',{ascending:false}).limit(8)),get(mine('member_personal_goals').order('target_date').limit(8)),get(mine('member_achievements').order('achieved_on',{ascending:false}).limit(5))]);
 if(!m||!g||!a)return sorry;
 const l=[...m.map(x=>`🚀 ${x.title} (${x.status}${x.end_date?', '+dt(x.end_date)+' tak':''})`),...g.map(x=>`🎯 ${x.goal_title} (${x.status}${x.target_date?', '+dt(x.target_date):''})`),...a.map(x=>`🏆 ${x.achievement_title}, ${dt(x.achieved_on)}`)];
 return l.length?l.join('\n'):'Abhi koi mission ya goal darj nahi hai ✨';
}
async function full(){const p=await Promise.all([targets(),study(),progress(),marks(),exams()]);return (role()==='admin'?'👤 '+nameOf(mid())+'\n\n':'')+p.join('\n\n');}
async function team(){
 const [r,t,s]=await Promise.all([get(sb.from('member_daily_reports').select('member_id,report_date,status,score,study_minutes').gte('report_date',day(-6))),get(sb.from('member_targets').select('member_id,execution_status').eq('target_date',today())),get(sb.from('member_daily_reports').select('member_id').eq('status','Submitted'))]);
 if(!r||!t||!s||!members.length)return sorry;
 const rows=members.map(m=>{const mr=r.filter(x=>x.member_id===m.id), mt=t.filter(x=>x.member_id===m.id);return {m,score:avg(mr.filter(x=>x.status==='Approved'&&x.score!=null).map(x=>+x.score)),study:sum(mr.map(x=>x.study_minutes||0)),done:mt.filter(x=>x.execution_status==='Completed').length,all:mt.length,today:mr.some(x=>x.report_date===today())}}).sort((a,b)=>(b.score??-1)-(a.score??-1));
 return `📝 ${s.length} report review ke liye pending\n\n7 din ki ranking (approved score):\n`+rows.map((x,i)=>`${i+1}. ${x.m.full_name}: score ${f1(x.score)}, padhai ${hm(x.study)}, aaj target ${x.done}/${x.all}${x.today?'':', aaj report nahi'}`).join('\n');
}
async function student(){
 const [a,t]=await Promise.all([get(sb.from('attendance').select('status')),get(sb.from('test_marks').select('test_name,marks_obtained,total_marks,test_date').order('test_date',{ascending:false}).limit(10))]);
 if(!a||!t)return sorry;
 return (window.rlFeeText?'⚠️ '+window.rlFeeText+'\n':'')+`Attendance: ${a.filter(x=>x.status==='Present').length}/${a.length} din present\n`+(t.length?t.map(x=>`📘 ${x.test_name}: ${x.marks_obtained}/${x.total_marks} (${dt(x.test_date)})`).join('\n'):'Abhi koi test marks nahi hain');
}
const acts={'📋 Puri report':full,'🎯 Targets':targets,'📘 Marks':marks,'⏱️ Padhai':study,'📈 Progress':progress,'📚 Date sheet':exams,'📢 Notice':news,'🚀 Mission/Goal':goals};
async function reply(t){
 if(diary){diary=false;if(!/\?|target|mark|report|exam|test|padh/i.test(t))return 'Ye jaankar achha laga 🤗 Maine chat me sambhal liya.';}
 const q=t.toLowerCase(), r=role();
 if(r==='student')return student();
 if(r==='admin'){const m=members.find(m=>m.full_name.toLowerCase().split(' ').some(w=>w.length>2&&q.includes(w)));if(m){picked=m.id;chips();}else if(/sab|team|rank|pending|member/.test(q)||!picked)return team();}
 const hit=/mark|number|subject|kamzor|weak|improve/.test(q)?marks(t):/date ?sheet|exam|kab hai/.test(q)?exams():/target|pending/.test(q)?targets():/padh|study|ghant|hour/.test(q)?study():/progress|score|screen|trend|week|haft/.test(q)?progress():/notice|event/.test(q)?news():/mission|goal|achiev/.test(q)?goals():null;
 const subj=hit?null:await testsQ();
 const out=hit?await hit:subj?.some(x=>x.subject&&q.includes(x.subject.toLowerCase()))?await marks(t):/report|haal|detail|sab/.test(q)||(r==='admin'&&picked)?await full():'Haan na 🤗 Aap poochh sakte ho: "marks me kamzori", "study time", "date sheet", "pending target" ya "puri report" ✨';
 return r==='admin'&&!/^👤/.test(out)?`👤 ${nameOf(picked)}\n${out}`:out;
}
function chip(k,fn){const b=document.createElement('button');b.type='button';b.textContent=k;b.onclick=async()=>{diary=false;await add(k,true);await add(await fn())};q('stChips').appendChild(b);return b}
function chips(){
 q('stChips').textContent='';const r=role();
 if(r==='student')return chip('📊 Mera update',student);
 if(r==='admin'){chip('👥 Team haal',team);members.forEach(m=>{const b=chip((m.id===picked?'✓ ':'👤 ')+m.full_name,full);const run=b.onclick;b.onclick=()=>{picked=m.id;chips();run()}});if(!picked)return;}
 Object.entries(acts).forEach(([k,f])=>chip(k,()=>f()));
}
async function greet(){
 const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date()),part=h<12?'am':h<17?'noon':h<21?'eve':'night';
 const flag=key()+':greet';if(localStorage.getItem(flag)===today()+part)return;localStorage.setItem(flag,today()+part);
 const n=await name(), r=role();
 const hi={am:`Good Morning ${n} 🤗 Aaj ka din kaise shuru hua?`,noon:`${n}, kaisa chal raha hai din? ☕`,eve:`${n}, aaj ki ek achhi cheez batao 🌷`,night:`${n}, aaj ka hisaab dekh lein 🌙`}[part];
 diary=part==='eve'&&r==='member';
 await add(diary?hi:hi+'\n'+await(r==='admin'?team():r==='member'?targets():student()));
}
async function open(){
 if(!await load())return;q('stPage').hidden=false;picked='';
 members=role()==='admin'?await get(sb.from('members').select('id,full_name').order('full_name'))||[]:[];
 chips();await greet();q('stLog').scrollTop=1e9;
}
q('stBtn').onclick=open;q('stX').onclick=()=>q('stPage').hidden=true;
q('stForm').onsubmit=async e=>{e.preventDefault();const t=q('stIn').value.trim();if(!t)return;q('stIn').value='';await add(t,true);await add(await reply(t));};
let since=Date.now();
setInterval(()=>{const r=role();const x=q('stBtn');x.hidden=!r||!!document.querySelector('.drawer-open,.portal-drawer.open');if(!r){q('stPage').hidden=true;q('stLog').textContent='';history=[];uid='';since=Date.now();return}
 if(uid&&Date.now()-since>72e5&&!document.hidden){since=Date.now();add('2 ghante ho gaye, paani piya kya? 💧🤗');q('stBtn').textContent='💬 Shree ka message';}
 if(!q('stPage').hidden)q('stBtn').textContent='💬 Talk to Shree';},1000);
})();

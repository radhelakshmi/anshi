/* RL-33 Live Engine: ek hi jagah se saari ginti (Shree, Command Centre, Notices, Captain Desk).
   Sab kuch base tables se abhi ka data lekar calculate hota hai (RLS lagu rehti hai). */
(function(){
'use strict';
const day=(off=0,base=today())=>new Date(Date.parse(base)+off*864e5).toISOString().slice(0,10);
const dt=d=>d?new Date(String(d).slice(0,10)+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'-';
const sd=d=>dt(d).replace(/,? \d{4}$/,'');
const hm=m=>{m=Math.max(0,Math.round(m||0));return m<60?m+'m':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')};
const sum=a=>a.reduce((x,y)=>x+y,0), avg=a=>a.length?sum(a)/a.length:null;
const done=t=>String(t.execution_status||'').toLowerCase()==='completed';
const cancelled=t=>String(t.execution_status||'').toLowerCase()==='cancelled';
const hourIST=()=>+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date());
const minsToMidnight=()=>{const [h,m]=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date()).split(':').map(Number);return 1440-(h*60+m)};
const part=()=>{const h=hourIST();return h<4?'night':h<12?'am':h<17?'noon':h<21?'eve':'night'};

/* Timer minutes. Jo timer band nahi hua aur aaj ka nahi hai, wo ginti me nahi (isi se 700+ ghante dikhte the). */
function sessionMins(s){
 if(String(s.status).toLowerCase()==='cancelled'||!s.started_at)return 0;
 let end=s.ended_at;
 if(!end){
  if(s.session_date!==today())return 0;
  end=s.status==='paused'?s.pause_started_at:s.status==='active'?new Date().toISOString():null;
 }
 if(!end)return 0;
 const m=((Date.parse(end)-Date.parse(s.started_at))/1000-(+s.paused_seconds||0))/60;
 return m>0?Math.min(m,720):0;
}
const stale=s=>!s.ended_at&&s.session_date<today()&&['active','paused'].includes(s.status);

async function q(p,errors,label){const r=await p;if(r.error){console.warn('RL-33 '+label+':',r.error.message);errors.push(label);return []}return r.data||[]}

async function fetchRaw(ids){
 const e=[], t=today();
 const of=(table,cols='*')=>sb.from(table).select(cols).in('member_id',ids);
 const [targets,sessions,reports,tests,ex,school,pub,notices,goals,missions,achievements]=await Promise.all([
  q(of('member_targets').gte('target_date',day(-29)).lte('target_date',day(7)).order('target_date',{ascending:false}),e,'targets'),
  q(of('member_study_sessions').gte('session_date',day(-29)),e,'study timer'),
  q(of('member_daily_reports').gte('report_date',day(-29)).order('report_date',{ascending:false}),e,'daily reports'),
  q(of('member_tests').order('test_date',{ascending:false}).limit(1000),e,'test marks'),
  q(of('member_exam_schedules').eq('is_published',true).gte('exam_date',t),e,'RL exams'),
  q(of('member_school_exams').eq('is_published',true).gte('exam_date',t),e,'school exams'),
  q(sb.from('public_date_sheet_subjects').select('subject_name,exam_date,public_exam_sessions!inner(exam_name,class_name,is_published)').eq('public_exam_sessions.is_published',true).gte('exam_date',t),e,'board date sheet'),
  q(of('member_system_notices').order('created_at',{ascending:false}).limit(200),e,'notices'),
  q(of('member_personal_goals').order('target_date'),e,'goals'),
  q(of('member_missions').order('start_date',{ascending:false}),e,'missions'),
  q(of('member_achievements').order('achieved_on',{ascending:false}).limit(100),e,'achievements')
 ]);
 return {targets,sessions,reports,tests,ex,school,pub,notices,goals,missions,achievements,errors:e};
}

/* Ek member ka poora hisaab */
function compute(raw,id){
 const mine=a=>a.filter(x=>String(x.member_id)===String(id));
 const t=today(), targets=mine(raw.targets).filter(x=>!cancelled(x)), sessions=mine(raw.sessions), reports=mine(raw.reports), tests=mine(raw.tests);
 const reportOn=d=>reports.find(x=>x.report_date===d);
 const studyOn=d=>{const r=reportOn(d);if(r&&['Submitted','Approved'].includes(r.status)&&r.study_minutes!=null)return +r.study_minutes;const m=sum(sessions.filter(x=>x.session_date===d).map(sessionMins));return m||+(r?.study_minutes||0)};

 const todayT=targets.filter(x=>x.target_date===t).sort((a,b)=>(a.sequence_no||0)-(b.sequence_no||0)).map(x=>{
  const s=sessions.filter(y=>String(y.target_id)===String(x.id));
  const spent=sum(s.map(sessionMins)), plan=+x.planned_minutes||0, live=s.some(y=>!y.ended_at&&y.session_date===t&&['active','paused'].includes(y.status));
  const state=done(x)?'done':live?'running':s.some(y=>y.status==='completed')?'review':'pending';
  return {...x,plan,spent,state,left:state==='pending'||state==='running'?Math.max(0,plan-spent):0};
 });
 const pending=todayT.filter(x=>x.state==='pending'||x.state==='running');
 const need=sum(pending.map(x=>x.left)), available=minsToMidnight();

 const week=[...Array(7)].map((_,i)=>{const d=day(i-6),tt=targets.filter(x=>x.target_date===d),r=reportOn(d);return {d,study:studyOn(d),total:tt.length,done:tt.filter(done).length,report:r?.status||'',score:r?.status==='Approved'&&r.score!=null?+r.score:null,screen:r?+r.screen_minutes||0:null}});
 const weekStudy=sum(week.map(x=>x.study)), prevStudy=sum([...Array(7)].map((_,i)=>studyOn(day(i-13))));
 const past=targets.filter(x=>x.target_date<t&&x.target_date>=day(-6));
 const missed=past.filter(x=>!done(x));
 /* report sirf un dino ki maangte hain jab member active tha ya target mila tha */
 const started=[...reports.map(x=>x.report_date),...targets.map(x=>x.target_date)].sort()[0]||t;
 const missingReports=[...Array(7)].map((_,i)=>day(-i-1)).filter(d=>d>=started&&!['Submitted','Approved'].includes(reportOn(d)?.status));
 const returned=reports.filter(x=>x.status==='Returned');
 const scores=week.filter(x=>x.score!=null).map(x=>x.score);
 const screens=week.filter(x=>x.screen!=null).map(x=>x.screen);

 const pct=x=>+x.total_marks?100*x.marks_obtained/x.total_marks:null;
 const subjects=[...new Set(tests.map(x=>(x.subject||'Other').trim()))].map(name=>{
  const l=tests.filter(x=>(x.subject||'Other').trim()===name&&pct(x)!=null);if(!l.length)return null;
  return {name,list:l,n:l.length,avg:avg(l.map(pct)),last:l[0],lastPct:pct(l[0]),change:l[1]?pct(l[0])-pct(l[1]):null};
 }).filter(Boolean).sort((a,b)=>b.avg-a.avg);

 const exams=[...mine(raw.ex).map(x=>({d:x.exam_date,subject:x.subject,name:x.test_name})),...mine(raw.school).map(x=>({d:x.exam_date,subject:x.subject_name,name:x.exam_name})),...raw.pub.map(x=>{const c=String(x.public_exam_sessions.class_name||'').replace(/^(class\s*)+/i,'');return {d:x.exam_date,subject:x.subject_name,name:x.public_exam_sessions.exam_name+(c?` (Class ${c})`:'')}})]
  .map(x=>({...x,subject:String(x.subject||'').trim(),name:String(x.name||'').trim(),left:Math.round((Date.parse(x.d)-Date.parse(t))/864e5)})).sort((a,b)=>a.d.localeCompare(b.d));

 const good=[],weak=[];
 const rate=past.length?Math.round(100*past.filter(done).length/past.length):null;
 if(rate!=null)(rate>=80?good:rate<60?weak:[]).push(`Targets: pichhle dino me ${rate}% poore (${past.length-missed.length}/${past.length})`);
 if(weekStudy>prevStudy&&weekStudy)good.push(`Padhai badhi hai: ${hm(weekStudy)} (pehle ${hm(prevStudy)})`);
 else if(prevStudy&&weekStudy<prevStudy*.8)weak.push(`Padhai ghati hai: ${hm(weekStudy)} (pehle ${hm(prevStudy)})`);
 subjects.filter(s=>s.avg>=75).slice(0,3).forEach(s=>good.push(`${s.name}: average ${s.avg.toFixed(0)}%`));
 subjects.filter(s=>s.avg<60).forEach(s=>weak.push(`${s.name}: average sirf ${s.avg.toFixed(0)}%`));
 subjects.filter(s=>s.change!=null&&s.change<=-10&&s.avg>=60).forEach(s=>weak.push(`${s.name}: pichhla test ${Math.abs(s.change).toFixed(0)}% neeche`));
 if(scores.length){const a=avg(scores);(a>=8?good:a<6?weak:[]).push(`Report score: ${a.toFixed(1)}/10`)}
 if(missingReports.length)weak.push(`${missingReports.length} din ki daily report nahi mili`);
 if(screens.length&&avg(screens)>=300)weak.push(`Screen time zyada: roz ${hm(avg(screens))}`);
 const rev=week.filter(x=>reportOn(x.d)?.revision_done).length;if(rev>=5)good.push(`Revision regular: 7 me ${rev} din`);

 const actions=[];
 const soon=exams.filter(x=>x.left<=3);
 if(soon.length)actions.push(`${soon[0].subject} exam ${soon[0].left?soon[0].left+' din me':'aaj'} hai: pehle uska revision`);
 if(pending.length){const p=pending.find(x=>x.state==='running')||pending[0];actions.push(`"${p.title}" ${p.state==='running'?'chal raha hai, poora karo':'abhi shuru karo'}${p.left?` (${hm(p.left)})`:''}`)}
 if(subjects.length&&subjects[subjects.length-1].avg<60)actions.push(`${subjects[subjects.length-1].name} ko roz 30 min do`);
 if(missed.length)actions.push(`Pichhle ${missed.length} chhoote target me se ek aaj nipta do`);
 if(hourIST()>=18&&!['Submitted','Approved'].includes(reportOn(t)?.status))actions.push('Sone se pehle daily report submit karo');

 /* Din ka rating: targets 60, padhai 25, report 15. Target na ho to baaki do se. */
 const planned=sum(todayT.map(x=>x.plan)), study=studyOn(t);
 const parts=[[todayT.length?todayT.filter(x=>x.state==='done'||x.state==='review').length/todayT.length:null,60],[planned?Math.min(1,study/planned):null,25],[['Submitted','Approved'].includes(reportOn(t)?.status)?1:0,15]].filter(x=>x[0]!=null);
 const rating=10*sum(parts.map(x=>x[0]*x[1]))/sum(parts.map(x=>x[1]));

 return {id,targets,todayT,pending,need,available,study,planned,week,weekStudy,prevStudy,missed,missingReports,returned,reportToday:reportOn(t),reports,reportOn,studyOn,sessions,staleTimers:sessions.filter(stale).length,subjects,tests,exams,good,weak,actions:actions.slice(0,4),rating,
  score:avg(scores),screen:avg(screens),rate,notices:mine(raw.notices),goals:mine(raw.goals),missions:mine(raw.missions),achievements:mine(raw.achievements),errors:raw.errors};
}
const snapshot=async id=>compute(await fetchRaw([id]),id);
async function team(members){const raw=await fetchRaw(members.map(m=>m.id));return members.map(m=>({...compute(raw,m.id),name:m.full_name||m.id}))}

/* Purane, dohraye hue aur ab-laagu-nahi insights hatao */
function cleanInsights(rows,targets){
 const seen=new Set(),t=today();
 return [...rows].sort((a,b)=>String(b.insight_date||'').localeCompare(String(a.insight_date||''))).filter(x=>{
  const text=`${x.insight_type||''} ${x.title||''} ${x.message||''}`;
  const ref=String(x.source_reference||'').match(/^target:(\d+)$/);
  if(ref){const tg=(targets||[]).find(y=>String(y.id)===ref[1]);if(tg&&(done(tg)||cancelled(tg)))return false}
  if(/exam/i.test(text)){const d=String(x.message||'').match(/\d{4}-\d{2}-\d{2}/);if(d&&d[0]<t)return false}
  if(/screen/i.test(text)&&x.insight_date<day(-7))return false;
  const k=[x.member_id,x.title,String(x.message||'').replace(/\s+/g,' ').trim()].join('|');
  if(seen.has(k))return false;seen.add(k);return true;
 });
}

window.RL={day,dt,sd,hm,sum,avg,done,part,hourIST,minsToMidnight,sessionMins,snapshot,team,cleanInsights};
})();

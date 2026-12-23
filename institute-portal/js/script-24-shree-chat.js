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
 q('stLog').textContent='';history.forEach(draw);return true;
}
/* query fail ho to null: Shree kabhi galat "0" na bole */
const get=async p=>{const r=await p;return r.error?null:r.data};
const sorry='Are, ye data abhi nahi mil paya. Thodi der me phir poochhna 🤗';
const mine=(t,c)=>sb.from(t).select(c).eq('member_id',currentMember);
async function name(){if(role()!=='member')return 'Mere Priy';const m=await get(sb.from('members').select('full_name').eq('id',currentMember).maybeSingle());return m?.full_name?.split(' ')[0]||'Mere Priy';}
const reports=()=>get(mine('member_daily_reports','report_date,status,score,study_minutes,screen_minutes,session_1,session_2,session_3').gte('report_date',day(-13)).order('report_date'));
async function targets(){
 const t=await get(mine('member_targets','title,execution_status').eq('target_date',today()).order('id'));
 if(!t)return sorry;if(!t.length)return 'Aaj ke liye abhi koi target nahi aaya hai ✨';
 const p=t.filter(x=>x.execution_status!=='Completed');
 return p.length?`${t.length-p.length}/${t.length} target ho gaye. Pending:\n• ${p.map(x=>x.title).join('\n• ')}\nChalo pehle "${p[0].title}" khatam karte hain ❤️`:`Aapne to kamaal kar diya! Saare ${t.length} target poore 🎉`;
}
async function study(){
 const s=await get(mine('member_study_sessions','session_date,started_at,ended_at,paused_seconds,status').gte('session_date',day(-1)));
 if(!s)return sorry;
 const mins=d=>s.filter(x=>x.session_date===d&&x.status!=='cancelled'&&(x.ended_at||x.status==='active')).reduce((a,x)=>a+Math.max(0,((x.ended_at?Date.parse(x.ended_at):Date.now())-Date.parse(x.started_at))/1000-(x.paused_seconds||0))/60,0);
 const a=mins(today()),b=mins(day(-1));
 return `Aaj timer pe ${hm(a)} padhai hui hai, kal ${hm(b)} thi. ${a>=b?'Haan na, bahut badhiya ✨':'Chalo aaj thoda aur kar lete hain 🤗'}`;
}
async function progress(){
 const r=await reports();if(!r)return sorry;
 const avg=(from,to)=>{const v=r.filter(x=>x.status==='Approved'&&x.score!=null&&x.report_date>=day(from)&&x.report_date<=day(to)).map(x=>+x.score);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null};
 const now=avg(-6,0),old=avg(-13,-7);
 if(now==null||old==null)return 'Compare karne ke liye dono hafton ki approved reports chahiye ✨';
 return `Pichhle 7 din ka avg score ${now.toFixed(1)}, usse pehle ${old.toFixed(1)}. ${now>=old?'Aap improve kar rahe ho! 🎉':'Koi baat nahi, is hafte sambhal lenge ❤️'}`;
}
async function report(){
 const r=await reports();if(!r)return sorry;
 const x=r.find(x=>x.report_date===today());
 const head=x?`Daily report: ${[x.session_1,x.session_2,x.session_3].filter(Boolean).length}/3 session, screen time ${hm(x.screen_minutes||0)} (${x.status}).${x.screen_minutes>=300?' Screen thoda zyada ho gaya, ab aankhon ko rest do 🌙':''}`:'Aaj ki daily report abhi bhari nahi hai 📝';
 return head+'\n'+await targets()+'\n'+await study();
}
async function news(){
 const [n,e,x]=await Promise.all([
  get(mine('rl33_member_notice_board','title').eq('is_read',false).order('created_at',{ascending:false}).limit(3)),
  get(sb.from('public_events').select('event_name,event_date').eq('is_published',true).eq('audience','all').gte('event_date',today()).order('event_date').limit(3)),
  get(mine('member_exam_schedules','*').eq('is_published',true).gte('exam_date',today()).order('exam_date').limit(3))]);
 const l=[...(n||[]).map(i=>'📌 '+i.title),...(e||[]).map(i=>`🎉 ${i.event_name}: ${i.event_date}`),...(x||[]).map(i=>`📚 ${i.subject||i.title||i.exam_name||'Exam'}: ${i.exam_date}`)];
 const miss=!n||!e||!x?'\n(Kuch data load nahi ho paya.)':'';
 return (l.length?'Ye dekho:\n'+l.join('\n'):'Abhi koi naya notice ya exam nahi dikh raha ✨')+miss;
}
async function other(){
 if(role()==='admin'){const r=await get(sb.from('member_daily_reports').select('id').eq('status','Submitted'));return r?`Captain ji, ${r.length} daily report review ke liye pending hain 📝`:sorry;}
 const [a,t]=await Promise.all([get(sb.from('attendance').select('status')),get(sb.from('test_marks').select('test_name,marks_obtained,total_marks').order('test_date',{ascending:false}).limit(3))]);
 if(!a||!t)return sorry;
 return `Attendance: ${a.filter(x=>x.status==='Present').length}/${a.length} din present.\n`+(t.length?t.map(x=>`📘 ${x.test_name}: ${x.marks_obtained}/${x.total_marks}`).join('\n'):'Abhi koi test marks nahi hain.')+'\nAap kar loge ❤️';
}
const acts={'🎯 Targets':targets,'⏱️ Padhai':study,'📈 Progress':progress,'📋 Aaj ka report':report,'📢 Notice/Exam':news};
async function reply(t){
 if(diary){diary=false;return 'Kitni pyaari baat hai 🤗 Ye maine humari chat me sambhal li hai.';}
 if(role()!=='member')return other();
 if(/target|pending/i.test(t))return targets();
 if(/padh|study|hour|ghant/i.test(t))return study();
 if(/progress|score|week|hafte/i.test(t))return progress();
 if(/report|session|screen/i.test(t))return report();
 if(/notice|exam|test|event/i.test(t))return news();
 return 'Haan na, sun rahi hoon 🤗 Abhi main targets, padhai, progress, report aur notice/exam ke baare me bata sakti hoon. Niche button dabao ✨';
}
async function greet(){
 const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date()),part=h<12?'am':h<17?'noon':h<21?'eve':'night';
 const flag=key()+':greet';if(localStorage.getItem(flag)===today()+part)return;localStorage.setItem(flag,today()+part);
 const n=await name();
 if(part==='eve'){diary=true;return add(`${n}, aaj ka din kaisa gaya? Ek achhi cheez batao jisse aap khush hue 🌷`);}
 const hi={am:`Good Morning ${n} 🤗 Aaj aap kaisi ho?`,noon:`Are ${n}, kaisa chal raha hai din? ☕`,night:`${n}, aaj ka hisaab dekh lein, phir aaram 🌙`}[part];
 await add(hi+(role()==='member'?'\n'+await(part==='night'?report():targets()):'\n'+await other()));
}
async function open(){
 if(!await load())return;q('stPage').hidden=false;
 q('stChips').textContent='';
 Object.entries(role()==='member'?acts:{'📊 Mera update':other}).forEach(([k,f])=>{const b=document.createElement('button');b.textContent=k;b.onclick=async()=>{diary=false;await add(k,true);await add(await f())};q('stChips').appendChild(b)});
 await greet();q('stLog').scrollTop=1e9;
}
q('stBtn').onclick=open;q('stX').onclick=()=>q('stPage').hidden=true;
q('stForm').onsubmit=async e=>{e.preventDefault();const t=q('stIn').value.trim();if(!t)return;q('stIn').value='';await add(t,true);await add(await reply(t));};
let since=Date.now();
setInterval(()=>{const r=role();q('stBtn').hidden=!r;if(!r){q('stPage').hidden=true;q('stLog').textContent='';history=[];uid='';since=Date.now();return}
 if(uid&&Date.now()-since>72e5&&!document.hidden){since=Date.now();add('2 ghante ho gaye, paani piya kya? 💧🤗');q('stBtn').textContent='💬 Shree ka message';}
 if(!q('stPage').hidden)q('stBtn').textContent='💬 Talk to Shree';},1000);
})();

/* Talk to Shree: full-page chat, live Supabase data (RLS ke andar). Rule-based, AI model nahi. */
(function(){
const css=`#stBtn{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9990;border:0;border-radius:30px;padding:13px 18px;background:#873456;color:#fff;font-weight:800;box-shadow:0 6px 18px #0005}
#stPage{position:fixed;inset:0;z-index:10000;background:#f7ece8;display:flex;flex-direction:column;color:#2b1520}#stPage[hidden],#stBtn[hidden]{display:none}
#stHead{background:#4b1838;color:#fff;padding:calc(12px + env(safe-area-inset-top)) 14px 12px;display:flex;justify-content:space-between;align-items:center}
#stHead button,#stChips button{border:1px solid #87345655;border-radius:20px;padding:7px 13px;background:#fff;color:#4b1838;white-space:nowrap}
#stLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
.stM{max-width:82%;padding:9px 12px;border-radius:14px;background:#fff;overflow-wrap:anywhere;align-self:flex-start;line-height:1.45;flex:none}.stM.me{white-space:pre-wrap}.stM.wide{max-width:100%;width:100%;padding:8px}.stM h4{margin:10px 0 4px;color:#641d38;font-size:15px}.stM h4:first-child{margin-top:0}.stM ul{margin:2px 0;padding-left:20px}.stQ{background:#fff3e2;border-left:3px solid #c98a2b;border-radius:6px;padding:5px 8px;margin:5px 0}.stT{overflow-x:auto;margin:4px 0}.stT table{border-collapse:collapse;width:100%;font-size:13px}.stT th{background:#4b1838;color:#fff;text-align:left;padding:5px 6px;text-transform:none;letter-spacing:0;font-size:12px}.stT td{border-bottom:1px solid #87345622;padding:5px 6px;overflow-wrap:normal}.stT table{min-width:0!important}.stT th,.stT td{min-width:0!important;white-space:normal!important;padding:5px 4px!important;font-size:12px!important;overflow-wrap:break-word;word-break:normal}.stM.me{align-self:flex-end;background:#f6cfdc}
#stChips{display:flex;gap:6px;overflow-x:auto;padding:6px 10px}
.stO{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.stO button{border:1px solid #87345655;border-radius:18px;padding:8px 12px;background:#fdf0f4;color:#4b1838}
#stForm{display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom))}#stForm input{flex:1;min-width:0;border:0;border-radius:22px;padding:12px 15px}#stForm button{border:0;border-radius:22px;padding:0 18px;background:#873456;color:#fff}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+`
#stPage{background:#fbf7f8}#stLog,#stChips,#stForm{width:100%;max-width:780px;margin:0 auto;box-sizing:border-box}
#stLog{gap:14px;padding:16px 12px}.stM{border-radius:4px 18px 18px 18px;box-shadow:0 2px 10px #4b183812}.stM.me{align-self:flex-end;background:#873456;color:#fff;border-radius:18px 4px 18px 18px}
#stHead b::after{content:' · aapki study assistant';font-weight:400;font-size:13px;opacity:.8}
#stForm input{border:1px solid #87345640!important;box-shadow:0 4px 16px #4b183818;background:#fff;color:#2b1520}.stDot{font-style:italic;opacity:.7}
</style>`);
document.body.insertAdjacentHTML('beforeend','<button id="stBtn" hidden>💬 Talk to Shree</button><div id="stPage" hidden><div id="stHead"><b>🌸 Shree</b><button id="stX">✕ Band karein</button></div><div id="stLog" aria-live="polite"></div><div id="stChips"></div><form id="stForm"><input id="stIn" placeholder="Shree se baat karo…" autocomplete="off" maxlength="600"><button>Bhejo</button></form></div>');
const q=id=>document.getElementById(id), shown=id=>q(id)&&!q(id).classList.contains('hidden');
const role=()=>shown('memberPortal')?'member':shown('studentPortal')?'student':shown('adminApp')?'admin':'';
let uid='',history=[],diary=false;
const key=()=>'shreeChat:'+uid;
function render(d,text){
 let tb=null,ul=null;
 String(text).split('\n').forEach(line=>{
  const el=(tag,t,c)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;if(c)n.className=c;return n};
  if(line.startsWith('| ')&&line.endsWith(' |')){ul=null;const cells=line.slice(2,-2).split(' | ');
   if(!tb){const w=el('div',null,'stT');tb=el('table');w.appendChild(tb);d.appendChild(w);const tr=el('tr');cells.forEach(c=>tr.appendChild(el('th',c)));tb.appendChild(tr)}
   else{const tr=el('tr');cells.forEach(c=>tr.appendChild(el('td',c)));tb.appendChild(tr)}return}
  tb=null;
  if(line.startsWith('- ')){if(!ul){ul=el('ul');d.appendChild(ul)}ul.appendChild(el('li',line.slice(2)));return}
  ul=null;
  if(line.startsWith('? ')){const w=el('div',null,'stO');line.slice(2).split(' | ').forEach(o=>{const b=el('button',o);b.type='button';b.onclick=()=>[...q('stChips').children].find(c=>c.textContent===o)?.click();w.appendChild(b)});d.appendChild(w);return}
  if(line.startsWith('# '))d.appendChild(el('h4',line.slice(2)));
  else if(line.startsWith('> '))d.appendChild(el('div',line.slice(2),'stQ'));
  else d.appendChild(el('div',line||'\u00a0'));
 });
}
function draw(m){const d=document.createElement('div');d.className='stM'+(m.me?' me':/\n\||^\|/.test(m.text)?' wide':'');if(m.me)d.textContent=m.text;else render(d,m.text);q('stLog').appendChild(d);q('stLog').scrollTop=m.me?1e9:Math.max(0,d.offsetTop-q('stLog').offsetTop-8);}
/* database me ek message 4000 akshar tak: lamba jawab heading par tod kar bhejte hain */
function split(text){const out=[''];String(text).split(/\n(?=# )/).forEach(b=>{const i=out.length-1;if(out[i]&&out[i].length+b.length+1>4000)out.push(b.slice(0,4000));else out[i]=(out[i]?out[i]+'\n'+b:b).slice(0,4000)});return out}
async function add(text,me){
 if(!uid)return;for(const part of split(text))await addOne(part,me);
}
async function addOne(text,me){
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
/* Saari ginti RL engine (script-29) se. Jawab chhote "markup" me: # heading, |table|, - list, > tip */
const get=async p=>{const r=await p;if(r.error)console.warn('Shree:',r.error.message);return r.error?null:r.data};
const sorry='Are, ye data abhi load nahi ho paya. Thodi der me phir poochhna 🤗';
const {day,dt,sd,hm,sum}=RL;
let members=[],picked='';
const mid=()=>role()==='member'?currentMember:picked;
const nameOf=id=>members.find(m=>m.id===id)?.full_name||'';
async function me(){const p=await get(sb.from('profiles').select('student_id').eq('user_id',uid).maybeSingle());return p?.student_id?await get(sb.from('students').select('*').eq('id',p.student_id).maybeSingle()):null}
async function name(){if(role()==='admin')return 'Captain ji';if(role()==='student'){const s=await me();return s?.full_name?.split(' ')[0]||'dost'}if(role()!=='member')return 'Mere Priy';const m=await get(sb.from('members').select('full_name').eq('id',currentMember).maybeSingle());return m?.full_name?.split(' ')[0]||'Mere Priy';}
const clean=v=>String(v??'-').replace(/[|\n]+/g,' ').trim();
const T=(head,rows)=>[head,...rows].map(r=>'| '+r.map(clean).join(' | ')+' |').join('\n');
const L=a=>a.map(x=>'- '+clean(x)).join('\n');
const J=(...a)=>a.filter(Boolean).join('\n');
const STATE={done:'✅ Poora',running:'▶️ Chalu',review:'🕓 Review',pending:'⏳ Baaki'};
const f1=v=>v==null?'-':v.toFixed(1);

const V={
 targets:s=>J('# 🎯 Aaj ke target',s.todayT.length?T(['Target','Plan','Hua','Baaki','Status'],s.todayT.map(x=>[x.title,hm(x.plan),hm(x.spent),hm(x.left),STATE[x.state]])):'Aaj abhi koi target assign nahi hua.',
   s.todayT.length?`> ${s.todayT.length-s.pending.length}/${s.todayT.length} ho gaye${s.pending.length?`, ${s.pending.length} bache hain`:'. Kamaal kar diya 🎉'}`:'',
   s.missed.length?'# Pichhle chhoote\n'+T(['Target','Din'],s.missed.slice(0,8).map(x=>[x.title,sd(x.target_date)])):''),
 time:s=>J('# ⏳ Samay ka hisaab',T(['Cheez','Kitna'],[['Raat 12 baje tak',hm(s.available)],['Target me baaki kaam',hm(s.need)],['Aaj padh chuke',hm(s.study)],['Aaj ka total plan',hm(s.planned)]]),
   !s.todayT.length?'> Aaj koi target nahi hai, apna revision plan bana lo.':!s.pending.length?'> Sab target ho gaye, ab chain se revision ya aaram 😌':s.need>s.available?'> ⚠️ Kaam zyada hai aur samay kam. Sabse zaroori target pehle uthao.':s.available-s.need<90?'> Time tight hai, ab phone door rakho aur shuru ho jao 💪':`> Aaram se ho jayega. Abhi "${s.pending[0].title}" shuru karo.`),
 study:s=>J('# ⏱️ Padhai (7 din)',T(['Din','Padhai'],s.week.slice().reverse().map(w=>[sd(w.d),hm(w.study)])),
   T(['Jod','Kitna'],[['Is hafte',hm(s.weekStudy)],['Pichhle hafte',hm(s.prevStudy)],['Roz ka average',hm(s.weekStudy/7)]]),
   s.weekStudy>=s.prevStudy?'> ▲ Pichhle hafte se achha chal raha hai ✨':'> ▼ Pichhle hafte se kam hai, aaj se pakad lo.',
   s.staleTimers?`> ${s.staleTimers} purana timer band nahi hua tha, use nahi gina.`:''),
 progress:s=>J('# 📈 Progress',T(['Din','Target','Padhai','Score','Screen'],s.week.slice().reverse().map(w=>[sd(w.d),w.total?`${w.done}/${w.total}`:'-',hm(w.study),w.score??'-',w.screen==null?'-':hm(w.screen)])),
   `> 7 din ka score average: ${f1(s.score)}/10${s.screen==null?'':` · screen roz ${hm(s.screen)}`}`),
 marks:(s,q='')=>{if(!s.tests.length)return 'Abhi koi test marks darj nahi hain 📘';
   const ask=s.subjects.filter(x=>q.toLowerCase().includes(x.name.toLowerCase()));
   if(ask.length)return ask.map(x=>J(`# 📘 ${x.name}`,T(['Date','Test','Marks'],x.list.slice(0,10).map(y=>[sd(y.test_date),y.test_name,`${y.marks_obtained}/${y.total_marks}`])),`> Average ${x.avg.toFixed(0)}%. ${x.avg<60?'Kamzori hai: roz 30 min do, phir chhota test.':x.avg<80?'Theek hai: galat sawaal dobara lagao.':'Mazboot hai, weekly revision rakho 🌟'}`)).join('\n');
   return J('# 📘 Subject-wise marks',T(['Subject','Average','Pichhla','Badlav','Haal'],s.subjects.map(x=>[x.name,x.avg.toFixed(0)+'%',`${x.last.marks_obtained}/${x.last.total_marks}`,x.change==null?'-':(x.change>=0?'▲':'▼')+Math.abs(x.change).toFixed(0)+'%',x.avg<60?'⚠️ Kamzor':x.avg<80?'👍 Theek':'🌟 Mazboot'])),'> Kisi ek subject ka naam likho to uske saare test dikha dunga.')},
 strength:s=>J('# 💪 Strength',s.good.length?L(s.good):'Abhi itna data nahi ki pakka bata saku.','# 🛠️ Kami',s.weak.length?L(s.weak):'Koi badi kami nahi dikh rahi ✨','# 👉 Ab kya karna hai',s.actions.length?L(s.actions):'- Isi tarah chalte raho'),
 exams:s=>!s.exams.length?'📚 Koi aane wala exam nahi dikh raha':J('# 📚 Date sheet',T(['Date','Subject','Exam','Baaki'],s.exams.slice(0,15).map(x=>[sd(x.d),x.subject,x.name,x.left?x.left+' din':'Aaj'])),`> Agla exam ${s.exams[0].left?s.exams[0].left+' din baad':'aaj'} hai. ${s.exams[0].left<=2?'Ab sirf revision, naya mat padho 🤗':'Roz thoda revision shuru karo ✨'}`),
 reports:s=>J('# 📝 Daily reports',T(['Din','Status','Score'],s.week.slice().reverse().map(w=>[sd(w.d),w.report||'Nahi bheji',w.score??'-'])),s.missingReports.length?`> Missing: ${s.missingReports.map(sd).join(', ')}`:'> Koi report missing nahi 👏'),
 goals:s=>{const rows=[...s.missions.map(x=>['🚀 Mission',x.title,x.status,x.end_date?dt(x.end_date):'-']),...s.goals.map(x=>['🎯 Goal',x.goal_title,x.status,x.target_date?dt(x.target_date):'-']),...s.achievements.slice(0,5).map(x=>['🏆 Jeet',x.achievement_title,'Mila',dt(x.achieved_on)])];return rows.length?J('# 🚀 Mission aur goal',T(['Type','Naam','Status','Kab tak'],rows.slice(0,20))):'Abhi koi mission ya goal darj nahi hai ✨'},
 review:s=>J('# 🌙 Aaj ka review',T(['Cheez','Aaj'],[['Target',s.todayT.length?`${s.todayT.length-s.pending.length}/${s.todayT.length}`:'-'],['Padhai',hm(s.study)+(s.planned?` / ${hm(s.planned)} plan`:'')],['Report',s.reportToday?.status||'Abhi nahi bheji'],['Rating',s.rating.toFixed(1)+'/10']]),
   s.rating>=8?'> Bahut badhiya din! Aise hi rehna 🌟':s.rating>=5?'> Thik din tha, kal thoda aur zor lagayenge 💪':'> Aaj thoda peeche reh gaye. Koi baat nahi, kal ek chhote target se shuru karenge 🤗',
   s.pending.length?'# Reh gaya\n'+L(s.pending.map(x=>`${x.title} (${hm(x.left)})`)):'',
   s.weak.length?'# Sudharna hai\n'+L(s.weak.slice(0,3)):'',s.good.length?'# Achha raha\n'+L(s.good.slice(0,3)):'',
   'Kal ke liye\n'.replace(/^/,'# ')+L(s.actions.length?s.actions:['Subah sabse mushkil target pehle'])),
 date:(s,d)=>{const t=s.targets.filter(x=>x.target_date===d),r=s.reportOn(d);return J(`# 🗓️ ${dt(d)}`,T(['Cheez','Haal'],[['Padhai',hm(s.studyOn(d))],['Report',r?.status||'Nahi'],['Score',r?.score??'-'],['Screen',r?hm(r.screen_minutes):'-']]),t.length?T(['Target','Status'],t.map(x=>[x.title,x.execution_status||'Pending'])):'Is din koi target record nahi.')}
};
async function news(s){
 const [g,e]=await Promise.all([get(sb.from('member_notices').select('title,audience').eq('published',true).in('audience',['All Members','Everyone']).order('created_at',{ascending:false}).limit(5)),get(sb.from('public_events').select('event_name,event_date,venue').eq('is_published',true).gte('event_date',today()).order('event_date').limit(5))]);
 const live=[...s.pending.map(x=>['Aaj ka target',x.title]),...s.missingReports.map(d=>['Report missing',sd(d)]),...s.returned.map(r=>['Report wapas',sd(r.report_date)])];
 return J('# 🔴 Abhi pending',live.length?T(['Kya','Detail'],live.slice(0,12)):'Kuch pending nahi ✨',g?.length?'# 📢 Notice\n'+L(g.map(x=>x.title)):'',e?.length?'# 🎉 Events\n'+T(['Event','Date','Jagah'],e.map(x=>[x.event_name,sd(x.event_date),x.venue||'-'])):'');
}
function briefing(s,n){
 const p=RL.part();
 const hi={am:`Good Morning ${n} 🤗 Chalo aaj ka plan dekhte hain.`,noon:`${n}, din kaisa chal raha hai? ☕ Ye raha abhi ka haal.`,eve:`Good Evening ${n} 🌷 Dekhte hain kitna hua, kitna bacha.`,night:`${n}, sone se pehle aaj ka hisaab dekh lein 🌙`}[p];
 if(p==='night')return J(hi,V.review(s));
 const exam=s.exams[0]&&s.exams[0].left<=7?`> 📚 ${s.exams[0].subject} exam ${s.exams[0].left?s.exams[0].left+' din me':'aaj'}`:'';
 return J(hi,V.targets(s),V.time(s),exam,p==='am'?'':V.strength(s),p==='am'&&s.actions.length?'# 👉 Aaj ka focus\n'+L(s.actions):'');
}
async function snap(){const s=await RL.snapshot(mid());if(s.errors.length>5)throw new Error('load');return s}
/* RL-33 Samman */
const AW=[['☀️ Daily',['Sankalp','Gyan Deepak','Smriti Veer','Vani Veer','Ekagra']],['⚔️ 15 din',['Shoorveer','Tapasvi','Niyam Rakshak','Shreya Sahas']],['👑 90 din',['Sudarshan Samman','Maharathi','Vidya Shiromani','Param Shoorveer']]];
async function awards(onlyToday){
  const id=String(mid()),res=await sb.rpc('rl33_sync_awards',{p_member_id:id});
  if(res.error){console.warn('Shree awards:',res.error);return '# 🏅 Awards\n> Awards ka record abhi nahi khul paya.'}
  if(onlyToday){
    const t=await sb.from('member_awards').select('award_key').eq('member_id',id).eq('award_date',today());
    if(t.error)return '# 🏅 Aaj ke awards\n> Aaj ka record abhi nahi khul paya.';
    return '# 🏅 Aaj ke awards\n'+(t.data.length?L(t.data.map(x=>x.award_key))+`\n> Aaj ${t.data.length} award mile 🎉`:'> Aaj abhi koi award darj nahi hua. Report approve hone ke baad phir dekhna 💪');
  }
  const got=Object.fromEntries((res.data||[]).map(x=>[x.k,x])),sum=(res.data||[]).reduce((a,x)=>a+Number(x.times),0);
  return `# 🏆 June 2026 se ab tak: ${sum} awards\n`+AW.map(([g,names])=>`# ${g}\n`+T(['Award','Kitni baar','Aakhri'],names.map(n=>[n,got[n]?got[n].times:0,got[n]?String(got[n].last_on).split('-').reverse().join('-'):'-']))).join('\n');
}
const showAwards=async only=>{try{const out=await awards(only);return role()==='admin'?`# 👤 ${nameOf(picked)}\n${out}`:out}catch(e){console.warn('Shree awards:',e);return sorry}};
async function run(fn){try{let out=await fn(await snap());if(out.startsWith('# 🌙 Aaj ka review'))out+='\n'+await awards(true);return role()==='admin'?`# 👤 ${nameOf(picked)}\n${out}`:out}catch(e){console.warn('Shree:',e);return sorry}}
const full=()=>run(s=>J(V.targets(s),V.time(s),V.progress(s),V.marks(s),V.strength(s),V.exams(s)));
async function team(){
 if(!members.length)return sorry;
 let rows;try{rows=await RL.team(members)}catch(e){return sorry}
 const review=rows.reduce((a,x)=>a+x.reports.filter(r=>r.status==='Submitted').length,0);
 const sorted=rows.sort((a,b)=>b.rating-a.rating), help=rows.filter(x=>x.weak.length);
 return J('# 👥 Team ka aaj',T(['Member','Target','Padhai','Score 7d','Report','Rating'],sorted.map(x=>[x.name,`${x.todayT.length-x.pending.length}/${x.todayT.length}`,hm(x.study),f1(x.score),x.reportToday?.status||'Nahi',x.rating.toFixed(1)])),`> ${review} report review ke liye pending`,help.length?'# Jinhe dhyan chahiye\n'+L(help.map(x=>`${x.name}: ${x.weak.slice(0,2).join('; ')}`)):'','> Kisi member ka naam likho to uski detail dunga.');
}
async function hello(){
 const n=await name(),r=role(),p=RL.part();
 const hi={am:`Good morning ${n}! ☀️ Uth gaye? Badhiya.`,noon:`Hello ${n}! 😊 Din kaisa ja raha hai?`,eve:`Good evening ${n}! 🌷 Thak gaye kya?`,night:`${n}, abhi tak jaag rahe ho? 🌙`}[p];
 const opts=r==='member'?Object.keys(acts):r==='student'?SA.map(x=>x[0]).concat('❓ Website help'):[...q('stChips').children].map(c=>c.textContent);
 return J(hi,'Batao, kya jaanna hai? Neeche se chuno ya seedha likh do.','? '+opts.join(' | '));
}
function help(t=''){
 const q=t.toLowerCase();
 if(role()!=='member')return role()==='admin'?'Kisi member ka naam likho ya neeche se chuno. "Team haal" se sabka ek saath dikhega.':'"Mera update" dabao, attendance, marks aur fees ka haal mil jayega.';
 const G=[[/report/,'Daily report','"Submit Daily Report" me details bharo, phir "Submit for Admin Review" dabao.'],[/holiday|chutti/,'Chutti','"Holiday Declaration" bharo aur Captain approval ke liye bhejo.'],[/target|timer/,'Targets','"🎯 Today\'s Targets" me apna target dekho aur wahi se padhai shuru karo.'],[/goal/,'Goal','"07.1 Personal Goal" me title aur date likh kar "Save Goal" dabao.'],[/exam|date/,'Exams','"Examination & Event Centre" me Board, School aur RL-33 ki dates hain.'],[/id ?card/,'ID card','"My Digital ID Card" kholo.'],[/progress|marks/,'Progress','"My Progress Reports" aur "07.3 Weekly Progress" dekho.']];
 const hit=G.filter(g=>g[0].test(q));
 return J('# ❓ Website kaise use karein',L((hit.length?hit:G).map(g=>`${g[1]}: ${g[2]}`)));
}
async function stu(k){
 const s=await me();if(!s)return sorry;
 const today_=day(0), mine=x=>(!x.student_id||x.student_id===s.id)&&(!x.class_name||x.class_name===s.class_name);
 if(k==='hw'){const [h,d]=await Promise.all([get(sb.from('homework').select('*').order('assigned_date',{ascending:false}).limit(60)),get(sb.from('homework_submissions').select('*').eq('student_id',s.id))]);if(!h||!d)return sorry;
  const open=h.filter(mine).filter(x=>{const y=d.find(z=>z.homework_id===x.id);return !y||y.status==='Returned'});
  return open.length?J('# 📝 Baaki homework',T(['Subject','Kaam','Jama karna'],open.slice(0,8).map(x=>[x.subject,x.title,x.due_date?dt(x.due_date):'-'])),'> Ho jaye to "Homework" section me "Mark complete" dabana 👍'):'Koi homework baaki nahi. Shabash! 🌟'}
 if(k==='fee'){const f=await get(sb.from('fee_payments').select('fee_month,amount').eq('student_id',s.id).order('fee_month',{ascending:false}).limit(6));if(!f)return sorry;
  return J('# 💰 Fees',window.rlFeeText||'Abhi koi baaki fees nahi dikh rahi ✅',f.length?T(['Mahina','Jama'],f.map(x=>[x.fee_month,'₹'+x.amount])):'','> Poori detail "Fees" section me hai.')}
 if(k==='exam'){const e=await get(sb.from('student_exams').select('*').gte('exam_date',today_).order('exam_date').limit(30));if(!e)return sorry;const l=e.filter(mine);
  return l.length?J('# 🗓️ Aane wale exam',T(['Date','Subject','Exam'],l.map(x=>[dt(x.exam_date),x.subject,x.exam_name]))):'Abhi koi exam date nahi aayi 📘'}
 if(k==='time'){const t=await get(sb.from('timetable').select('*'));if(!t)return sorry;const l=t.filter(mine);
  return J('# ⏰ Timing',`Batch: ${s.batch_time||'abhi set nahi'}`,l.length?T(['Din','Time','Subject'],l.map(x=>[x.day,x.time_slot,x.subject])):'')}
 const a=await get(sb.from('attendance').select('attendance_date,status').eq('student_id',s.id));if(!a)return sorry;
 if(k==='att')return a.length?`📅 Aap ${a.length} me se ${a.filter(x=>x.status==='Present').length} din present rahe.`:'Abhi attendance darj nahi hui.';
 const m=await get(sb.from('test_marks').select('test_name,marks_obtained,total_marks').eq('student_id',s.id).order('test_date',{ascending:false}).limit(10));if(!m)return sorry;
 return m.length?J('# 📘 Test marks',T(['Test','Marks'],m.map(x=>[x.test_name,`${x.marks_obtained}/${x.total_marks}`]))):'Abhi koi test marks nahi aaye 📘';
}
const SA=[['📝 Homework','hw',/home ?work|kaam|hw/],['💰 Fees','fee',/fee|paisa/],['📅 Attendance','att',/attend|haazri|haziri|present/],['📘 Marks','marks',/mark|test|number|result/],['🗓️ Exam date','exam',/exam|date ?sheet|paper/],['⏰ Timing','time',/time|batch|class kab/]];
const student=async()=>[await stu('hw'),await stu('att'),await stu('fee'),await stu('exam')].join('\n');
const acts={'❓ Website help':()=>help(),'🏅 Awards':()=>showAwards(false),'📚 Exams':()=>run(V.exams),'📝 Reports':()=>run(V.reports),'🚀 Goals':()=>run(V.goals),'🔴 Pending':()=>run(news),'📋 Puri report':full,'🎯 Targets':()=>run(V.targets),'⏳ Samay':()=>run(V.time),'💪 Kami/Strength':()=>run(V.strength),'📘 Marks':()=>run(V.marks),'⏱️ Padhai':()=>run(V.study),'📈 Progress':()=>run(V.progress),'🌙 Aaj ka review':()=>run(V.review),'📝 Reports':()=>run(V.reports),'📚 Date sheet':()=>run(V.exams),'📢 Notice':()=>run(news),'🚀 Mission/Goal':()=>run(V.goals)};
const MONTHS=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function askedDate(q){
 if(/parso/.test(q))return day(-2);
 if(/\bkal\b|yesterday/.test(q)&&!/exam|karna|karu|plan/.test(q))return day(-1);
 const m=q.match(/\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);if(!m)return null;
 let y=+today().slice(0,4),d=`${y}-${String(MONTHS.indexOf(m[2])+1).padStart(2,'0')}-${m[1].padStart(2,'0')}`;
 return d>today()?(y-1)+d.slice(4):d;
}
const INTENTS=[
 [/review|kaisa raha|rating|din kaisa/,'review'],[/kami|kamzor|weak|strength|strong|improve|sudhar|kaha galti|guide|salah|advice|kya karu|kya padh|plan/,'strength'],
 [/time|samay|waqt|kitna bach|der/,'time'],[/mark|number|subject|test|result/,'marks'],[/date ?sheet|exam|paper|kab hai/,'exams'],
 [/notice|alert|event|pending kya/,'news'],[/target|pending|task|bacha|baki|baaki/,'targets'],[/padh|study|ghant|hour/,'study'],
 [/screen|progress|score|trend|week|haft/,'progress'],[/mission|goal|achiev/,'goals'],[/report/,'reports']];
async function reply(t){
 if(diary){diary=false;if(!/\?|target|mark|report|exam|test|padh|time|samay|review/i.test(t))return 'Ye jaankar achha laga 🤗 Maine chat me sambhal liya.';}
 const q=t.toLowerCase(), r=role();
 if(/^\W*(hi+|h[ae]llo+|hey+|namaste|good ?(morning|evening|night|afternoon)|radhe radhe|jai shree \w+)(\s+(shree|ji))?\W*$/.test(q))return hello();
 if(/kaise ho\b/.test(q))return 'Main mast hoon 😄 Aap sunao, aaj kya dekhna hai?';
 if(/website|help|madad|kaise (bhej|kar|dekh|bhar|use|chala|banau)/.test(q))return help(q);
 if(r==='student'){const h=SA.find(x=>x[2].test(q));return h?stu(h[1]):hello()}
 if(r==='admin'){const m=members.find(m=>m.full_name.toLowerCase().split(' ').some(w=>w.length>2&&q.includes(w)));if(m){picked=m.id;chips();}else if(/sab|team|rank|member/.test(q)||!picked)return team();}
  if(/award|achie?v|achiv|samman|badge|troph/.test(q))return showAwards(/aaj|today/.test(q));
 if(/puri|poori|full|sab kuch|detail/.test(q))return full();
 const d=askedDate(q);if(d)return run(s=>V.date(s,d));
 if(/^\W*(hi+|hello|hey|namaste|good (morning|evening|night|afternoon)|radhe|jai)\b/.test(q)){const n=await name();return run(s=>briefing(s,n))}
 let s;try{s=await snap()}catch(e){return sorry}
 const subject=s.subjects.some(x=>q.includes(x.name.toLowerCase()));
 const hit=subject&&!/exam|date/.test(q)?'marks':INTENTS.find(x=>x[0].test(q))?.[1];
 if(hit)return run(x=>hit==='news'?news(x):V[hit](x,q));
 if(/aaj|haal|today|kaisa/.test(q))return run(x=>J(V.targets(x),V.time(x)));
 return J('Ye main abhi samajh nahi paaya 🤗 Aise poochh sakte ho:',L(['"aaj kitna time bacha hai"','"meri kami aur strength batao"','"History ke marks"','"23 Dec ko kya hua"','"aaj ka review do"','"puri report"']));
}
async function think(fn){const d=document.createElement('div');d.className='stM stDot';d.textContent='Shree likh rahi hai…';q('stLog').appendChild(d);q('stLog').scrollTop=1e9;try{const out=await fn();d.remove();if(out)await add(out)}catch(e){d.remove();await add(sorry)}}
function chip(k,fn){const b=document.createElement('button');b.type='button';b.textContent=k;b.onclick=async()=>{diary=false;await add(k,true);await think(fn)};q('stChips').appendChild(b);return b}
function chips(){
 q('stChips').textContent='';const r=role();
 if(r==='student'){chip('❓ Website help',()=>help());SA.forEach(x=>chip(x[0],()=>stu(x[1])));return chip('📊 Mera update',student)}
 if(r==='admin'){chip('👥 Team haal',team);chip('❓ Website help',()=>help());members.forEach(m=>{const b=chip((m.id===picked?'✓ ':'👤 ')+m.full_name,full);const run=b.onclick;b.onclick=()=>{picked=m.id;chips();run()}});if(!picked)return;}
 Object.entries(acts).forEach(([k,f])=>{if(r!=='admin'||k!=='❓ Website help')chip(k,f)});
}
/* Chat kholte hi: har time-slot me pehli baar poori briefing, baad me ek line ka live haal */
async function greet(){
 const p=RL.part(), flag=key()+':greet', first=localStorage.getItem(flag)!==today()+p, r=role();
 localStorage.setItem(flag,today()+p);
 const n=await name();
 if(r==='admin'){if(first)await add(`Namaste ${n} 🤗\n`+await team());return}
 if(r==='student'){if(first)await add(await hello());return}
 if(first)return add(p==='night'?await run(s=>briefing(s,n)):await hello());
 try{const s=await snap();await add(`> Abhi: ${s.todayT.length-s.pending.length}/${s.todayT.length} target, padhai ${hm(s.study)}, target me ${hm(s.need)} baaki, din me ${hm(s.available)} bache.`)}catch(e){}
}
/* Raat 9 ke baad chat khuli ho to review khud aa jata hai */
async function nightReview(){
 if(role()!=='member'||RL.hourIST()<21||!uid)return;
 const flag=key()+':greet';if(localStorage.getItem(flag)===today()+'night')return;
 localStorage.setItem(flag,today()+'night');const n=await name();await add(await run(s=>briefing(s,n)));
}
async function open(){
 if(!await load())return;q('stPage').hidden=false;picked='';
 members=role()==='admin'?await get(sb.from('members').select('id,full_name').order('full_name'))||[]:[];
 chips();const who=q('stWho');if(who)who.textContent=role()==='admin'?'Captain, aapki ek pyari si sakhi':`${await name()}, ${role()==='student'?'aapki choti si friend':'aapka Execution aur Accountability Partner'}`;await greet();
}
q('stBtn').onclick=open;q('stX').onclick=()=>q('stPage').hidden=true;
q('stForm').onsubmit=async e=>{e.preventDefault();const t=q('stIn').value.trim();if(!t)return;q('stIn').value='';await add(t,true);await think(()=>reply(t));};
let since=Date.now();
setInterval(()=>{const r=role();const x=q('stBtn');x.hidden=!r||!!document.querySelector('.drawer-open,.portal-drawer.open');if(!r){q('stPage').hidden=true;q('stLog').textContent='';history=[];uid='';since=Date.now();return}
 if(uid&&Date.now()-since>72e5&&!document.hidden){since=Date.now();add('2 ghante ho gaye, paani piya kya? 💧🤗');q('stBtn').textContent='💬 Shree ka message';}
 if(!q('stPage').hidden){q('stBtn').textContent='💬 Talk to Shree';nightReview();}},1000);
})();

/* RL-33: minimize buttons + Shree, the built-in website guide (pre-written answers, not an AI) */
(function(){
 const $=id=>document.getElementById(id);
 /* Har topic: [naam, jawab, search words]. Jawab badalna ho to yahin badlein. */
 const T={
  memberOverview:['Homepage','Yeh aapka homepage hai. Yahan se missions, progress reports aur baaki services tak ja sakte hain.','home overview shuru'],
  memberRecord:['Member record aur ID card','Yahan aapki official details hain. Quick Access mein "Digital ID Card" se card dekh aur print kar sakte hain. Print (Large) bada card deta hai, Print (Wallet Size) chhota.','id card print profile details photo'],
  memberMissionsSection:['Missions','Yahan aapko diye gaye active missions dikhte hain.','mission'],
  memberTargetsSection:['Aaj ke Targets','Captain ke diye hue aaj ke targets yahan hain. Study ka time timer se record hota hai.','target timer study padhai aaj'],
  memberReviewSection:['Daily Report','Din ke ant mein yeh report Captain ko bhejni hoti hai. "Kholen" dabakar form bharein. Approve hone ke baad report lock ho jati hai.','daily report submit review revision'],
  holidayDeclarationPanel:['Holiday Declaration','Jis din padhai nahi hui, us din yeh chhota form bharein. Captain ke approve karne ke baad hi holiday maani jati hai.','holiday chhutti leave'],
  memberExamCentre:['Exam Date Sheet','CBSE, School aur RL-33 tests ki date yahan dikhti hai. Jo schedule publish hua hai wahi dikhta hai.','exam test date sheet cbse school countdown'],
  memberEvents:['Events aur Notices','RL-33 ke programmes aur notices. "Open Event Details" se poori jaankari milti hai.','event notice announcement celebration'],
  memberPersonalIntelligence:['Personal Command Centre','Goals, daily briefing, weekly progress, achievements aur weekly reflection. Progress ke aankde aapki verified activity se apne aap bante hain.','goal briefing weekly reflection achievement'],
  memberAveragePanel:['Performance','Yeh score aapki approved reports se apne aap banta hai.','performance score average'],
  memberReportsSection:['Progress Reports','Approved record se weekly aur monthly progress report. Yahan se print bhi kar sakte hain.','progress report monthly print comprehensive'],
  studentStats:['Meri Performance','Aapki attendance aur marks ka saar.','performance marks'],
  studentTests:['Mere Tests','Aapke test ke number yahan dikhte hain.','test marks result'],
  studentFees:['Fee History','Ab tak jama hui fees ka record.','fee fees payment receipt'],
  studentAttendance:['Attendance','Aapki haaziri ka record.','attendance haaziri'],
  studentReportPanel:['Mera Report Card','Aapka report card. Print / Save PDF se nikaal sakte hain.','report card print'],
  'page-home':['Central Dashboard','Yeh Captain ka main dashboard hai. Menu (☰) ya Quick Access se kisi bhi kaam par ja sakte hain.','home dashboard'],
  'page-members':['RL-33 Members','Members ka official record. Naya member banayein ya profile badlein.','member add edit'],
  'page-missions':['Missions aur Targets','Pehle mission banayein, phir members ko din ke targets dein.','mission target assign'],
  'page-reviews':['Daily Reviews','Members ki daily reports yahan aati hain. Approve karne par report lock ho jati hai.','review approve daily report'],
  'page-cbsebranch':['CBSE Date Sheet','Pehle exam session save karein, phir subjects jodein. Publish karne par hi members ko dikhega.','cbse date sheet exam add'],
  'page-schoolbranch':['School Examination','Member chunkar exam bharein aur Save karein. Draft ko Publish karna zaroori hai.','school exam schedule add'],
  'page-rlexambranch':['RL-33 Test Schedule','Test bharkar Save karein, phir Publish dabayein taaki member ko dikhe.','rl33 test schedule add'],
  'page-eventbranch':['Events','Naya event banayein aur publish karein.','event create'],
  'page-notices':['Notice Board','Yahan se notice likhkar publish karein.','notice'],
  'page-memberreports':['Progress Reports','Member ki progress report record se apne aap banti hai. Print bhi kar sakte hain.','progress report print comprehensive'],
  'page-membertests':['Member Tests','Members ke test number jodein.','member test'],
  'page-students':['Students','Institute ke students ke account aur profile.','student add'],
  'page-attendance':['Attendance','Haaziri lagakar Save Attendance dabayein.','attendance'],
  'page-fees':['Fees','Record Payment se fees darj karein.','fee payment'],
  'page-studenttests':['Student Tests','Students ke results jodein.','result test'],
  'page-studentreports':['Student Reports','Student chunkar report card print karein.','student report card'],
  'page-institute':['RL-INSTITUTE','Tuition management ka saar.','institute tuition']
 };
 const portal=()=>['adminApp','memberPortal','studentPortal'].map($).find(p=>p&&!p.classList.contains('hidden'));
 const mine=()=>{const p=portal();return p?Object.keys(T).filter(k=>p.querySelector('#'+k)):[]};
 function here(){
  const p=portal();if(!p)return;
  if(p.id==='adminApp')return p.querySelector('.page.active')?.id;
  let best;mine().forEach(k=>{const r=$(k).getBoundingClientRect();if(r.height&&r.top<innerHeight*.5)if(!best||r.top>best[1])best=[k,r.top]});
  return best?.[0];
 }
 /* ---- minimize ---- */
 function toggleable(box,host,startClosed){
  if(!box||!host||host.querySelector(':scope>.rl-toggle'))return;
  const b=document.createElement('button');b.type='button';b.className='rl-toggle';
  box.rlSet=min=>{box.classList.toggle('rl-min',min);b.textContent=min?'▼ Kholen':'▲ Minimize';b.setAttribute('aria-expanded',String(!min))};
  b.onclick=()=>box.rlSet(!box.classList.contains('rl-min'));
  host.appendChild(b);box.rlSet(startClosed);
 }
 /* Menu ya Quick Access se aane par band hissa khud khul jaye */
 function reveal(el){
  if(!el)return;
  for(let n=el;n;n=n.parentElement)if(n.rlSet)n.rlSet(false);
  el.querySelectorAll?.('.rl-min').forEach(n=>n.id!=='holidayDeclarationPanel'&&n.rlSet?.(false));
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(a&&a.hash.length>1)reveal($(a.hash.slice(1)));
  const q=e.target.closest('.rl-quick-action');if(q&&q.dataset.kind==='anchor'){reveal($(q.dataset.value));setTimeout(()=>$(q.dataset.value)?.scrollIntoView({block:'start'}),50)}
 },true);
 /* ---- Shree panel ---- */
 const box=document.createElement('section');box.id='rlShree';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','Shree, website guide');
 box.innerHTML='<header><div><b>✦ Shree</b><small>Aapki personal assistant · RL-33 guide</small></div><button type="button" aria-label="Band karein">✕</button></header><div class="sh-body" aria-live="polite"></div><input type="text" placeholder="Kya jaanna hai? Jaise: holiday, ID card">';
 document.body.appendChild(box);
 const body=box.querySelector('.sh-body'),input=box.querySelector('input');
 box.querySelector('header button').onclick=()=>box.hidden=true;
 document.addEventListener('keydown',e=>{if(e.key==='Escape')box.hidden=true});
 function say(text,keys){
  body.textContent='';
  const p=document.createElement('p');p.className='sh-say';p.textContent=text;body.appendChild(p);
  const c=document.createElement('div');c.className='sh-chips';body.appendChild(c);
  keys.forEach(k=>{const b=document.createElement('button');b.type='button';b.textContent=T[k][0];b.onclick=()=>explain(k,true);c.appendChild(b)});
  body.scrollTop=0;
 }
 function explain(k,offerGo){
  say(T[k][0]+': '+T[k][1],mine().filter(x=>x!==k));
  if(!offerGo)return;
  const go=document.createElement('button');go.type='button';go.textContent='➜ Mujhe wahan le chalo';
  go.onclick=()=>{box.hidden=true;if(k.startsWith('page-'))window.showPage(k.slice(5));else{reveal($(k));$(k).scrollIntoView({behavior:'smooth',block:'start'})}};
  body.querySelector('.sh-chips').prepend(go);
 }
 function open(k){
  if(!portal())return;box.hidden=false;input.value='';
  if(k&&T[k])return explain(k,false);
  const h=here(),name=($('memberWelcomeName')||{}).textContent;
  const hi='Namaste'+(portal().id==='memberPortal'&&name?' '+name.trim():'')+'! Main Shree hoon. ';
  say(hi+(h&&T[h]?'Abhi aap "'+T[h][0]+'" par hain. '+T[h][1]:'Niche se chunein ya apna sawaal likhein.'),mine());
 }
 input.addEventListener('input',()=>{
  const words=input.value.toLowerCase().split(/\s+/).filter(w=>w.length>1);if(!words.length)return;
  const hits=mine().filter(k=>words.some(w=>(T[k][0]+' '+T[k][2]).toLowerCase().includes(w)));
  if(hits.length)explain(hits[0],true);else say('Is baare mein mujhe abhi jaankari nahi hai. Niche se chunein, ya Captain se poochhein.',mine());
 });
 const shreeButton=(cls,label,k)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',e=>{e.stopPropagation();document.querySelectorAll('.rl-quick-menu').forEach(m=>m.hidden=true);document.querySelectorAll('.portal-drawer.open').forEach(d=>d.querySelector('.drawer-close')?.click());open(k)});return b};
 /* ---- buttons lagana ---- */
 function setup(){
  document.querySelectorAll('.rl-quick-menu').forEach(m=>{if(!m.querySelector('.rl-shree-open'))m.prepend(shreeButton('rl-shree-open','✦ Shree · Aapki Personal Assistant'))});
  document.querySelectorAll('.portal-drawer').forEach(d=>{if(!d.querySelector('.rl-shree-open'))d.querySelector('.drawer-heading').after(shreeButton('rl-shree-open','✦ Shree se poochhein'))});
  const review=$('memberReviewSection'),holiday=$('holidayDeclarationPanel');
  if(review)toggleable(review,review.querySelector('.rl-daily-report-hero-copy'),true);
  if(holiday)toggleable(holiday,holiday.querySelector('.rl-holiday-heading>div'),true);
  document.querySelectorAll('.member-branch:not(#member-home-branch)').forEach(s=>toggleable(s,s.querySelector('.member-branch-head>div'),false));
  /* Apne aap banne wale hisson par Shree ka naam */
  ['memberAveragePanel','memberReportsSection','memberPersonalIntelligence','page-memberreports'].forEach(k=>{const s=$(k);if(s&&!s.querySelector(':scope>.rl-shree-tag'))s.prepend(shreeButton('rl-shree-tag','✦ Shree · aapki personal assistant: yeh kya hai?',k))});
  document.querySelectorAll('#adminApp .page').forEach(s=>{if(T[s.id]&&s.id!=='page-home'&&!s.querySelector(':scope>.rl-shree-tag'))s.prepend(shreeButton('rl-shree-tag','✦ Shree: yeh page kya hai?',s.id))});
 }
 setup();setTimeout(setup,1500);
 new MutationObserver(()=>{if(portal()){clearTimeout(setup.t);setup.t=setTimeout(setup,300)}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
})();

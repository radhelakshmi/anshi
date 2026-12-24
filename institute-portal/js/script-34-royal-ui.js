/* Royal theme: admin home, tuition, data entry aur Shree chat */
(function(){
const css=`
#page-home .admin-identity{min-height:0!important;padding:26px 18px!important;border:1px solid #c9a45c;box-shadow:inset 0 0 0 5px #4b183800,inset 0 0 0 6px #c9a45c66,0 14px 34px #4b183826}
#wsOver,#page-institute .stat{background:#fffdf9!important;border:1px solid #c9a45c66!important;border-top:4px solid #c9a45c!important;box-shadow:0 8px 24px #4b183814}
#wsOver h3{margin:0 0 12px;color:#4b1838;border-bottom:1px solid #c9a45c66;padding-bottom:8px}
#wsOver div{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
#page-institute .hero{text-align:center;border-bottom:5px solid #c9a45c;background:linear-gradient(135deg,#35102a,#73213f)!important}
#page-institute .stats{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important}
#imHome{border-left:0!important;border:1px solid #c9a45c!important;background:#fbf6ee!important;color:#4b1838!important;box-shadow:0 12px 30px #4b183818}
#imHome>h2{color:#4b1838!important;text-align:center}#imHome>small,#imHome>p{display:block;text-align:center}
#imHome .wsGrid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
#imHome .wsG{border:1px solid #c9a45c55;border-top:4px solid #73213f}#imHome .wsG h3{text-align:center}
@media(max-width:560px){#imHome .wsGrid{grid-template-columns:1fr!important}}
#imPage{background:#f8f3ec!important}#imPage>*{max-width:900px;margin-left:auto!important;margin-right:auto!important}
#imTitle{display:flex;align-items:center;gap:12px;margin-top:10px!important;padding:16px;border-radius:18px;background:linear-gradient(135deg,#35102a,#73213f);color:#fff;border-bottom:4px solid #c9a45c}
#imTitle img{width:52px;height:52px;border-radius:50%;border:2px solid #c9a45c}#imTitle b{display:block;font-size:1.3rem}
#imPage #stuTabsA{border:1px solid #c9a45c55}
#imBody>*{border-top:4px solid #c9a45c!important;box-shadow:0 8px 24px #4b183812}
#imBody h2,#imBody h3{border-bottom:1px solid #c9a45c66;padding-bottom:10px}

#stPage{background:radial-gradient(circle at 50% 0,#fffaf0,#f6ece6 70%)!important}
#stPage::before,#stPage::after{content:'';position:absolute;width:46px;height:46px;border:2px solid #c9a45c;pointer-events:none}
#stPage::before{left:8px;bottom:8px;border-width:0 0 2px 2px;border-radius:0 0 0 16px}#stPage::after{right:8px;bottom:8px;border-width:0 2px 2px 0;border-radius:0 0 16px 0}
#stHead{position:relative;justify-content:center!important;text-align:center;background:linear-gradient(160deg,#2f0d25,#6d1f42)!important;border-bottom:3px solid #c9a45c;box-shadow:0 6px 20px #4b183833}
#stHead img{display:block;width:62px;height:62px;margin:0 auto 4px;border-radius:50%;border:2px solid #e6c87e;box-shadow:0 0 0 4px #c9a45c33}
#stHead b{display:block;font:700 1.6rem 'Cormorant Garamond',Georgia,serif;letter-spacing:.04em;color:#f6dfa6}#stHead b::after{content:none!important}
#stWho{display:block;font-size:13px;color:#fff;opacity:.9}
#stX{position:absolute;right:10px;top:calc(10px + env(safe-area-inset-top));font-size:13px}
.stM:not(.me){border:1px solid #c9a45c55;background:#fffdf9!important}
.stM.me{background:linear-gradient(135deg,#73213f,#4b1838)!important}
#stChips button,.stO button{border:1px solid #c9a45c!important;background:#fffaf0!important}
#stForm{padding-bottom:calc(16px + env(safe-area-inset-bottom))!important}
#stForm input{border:1.5px solid #c9a45c!important}#stForm button{background:linear-gradient(135deg,#73213f,#4b1838)!important;border:1.5px solid #c9a45c!important}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
const head=document.getElementById('stHead'),b=head?.querySelector('b');
if(b){const w=document.createElement('div');w.innerHTML='<img src="logo.png" alt="RL-33"><b>Shree</b><span id="stWho"></span>';b.replaceWith(w)}
const tabs=document.getElementById('stuTabsA');
tabs?.insertAdjacentHTML('beforebegin','<div id="imTitle"><img src="logo.png" alt=""><div><b>RL-Institute</b>Data bharne ka kaksh</div></div>');
})();
/* Princess royal theme aur saare sujhaav */
(function(){
const $=i=>document.getElementById(i);
document.head.insertAdjacentHTML('beforeend',`<style>
#stPage{background:radial-gradient(#d9a44122 1.5px,transparent 2px) 0 0/26px 26px,linear-gradient(180deg,#fff6f9,#fde8ef 55%,#fbeedd)!important;color:#4a1234}
#stHead{background:linear-gradient(160deg,#5a0f3c,#a8336a)!important;border-radius:0 0 30px 30px}
#stHead b::before{content:'👑 '}
.stM:not(.me){border:1.5px solid #d9a441!important;border-radius:6px 22px 22px 22px!important;box-shadow:0 6px 18px #a8336a1f!important}
.stM.me{background:linear-gradient(135deg,#c2477c,#7a1f52)!important;border:1.5px solid #e6c87e;border-radius:22px 6px 22px 22px!important}
.stM h4{color:#8b1e57!important;font-family:'Cormorant Garamond',Georgia,serif;font-size:1.25rem;border-bottom:1px solid #d9a44188}
.stM th{background:#8b2a5c!important;color:#fff3d6!important}.stM td{background:#fffafc}
.stM details{border:1px solid #d9a44177;border-radius:14px;margin:8px 0;padding:6px 10px;background:#fff}.stM summary{font-weight:800;color:#8b1e57;padding:5px 0}
#stChips{flex-wrap:wrap;justify-content:center;max-height:28vh;overflow-y:auto!important}
#stChips:not(.all) button:not(.stKey),.stO:not(.all) button:not(.stKey):not(.stMore){display:none}
#stMore,.stMore{align-self:center;margin:2px auto;border:0!important;background:none!important;color:#8b1e57;font-weight:800;text-decoration:underline;padding:6px}
#stForm{margin-bottom:8px!important;padding:8px!important;border:2px solid #d9a441;border-radius:32px;background:#fff;width:calc(100% - 20px)!important}
#stForm input{border:0!important;box-shadow:none!important}#stForm button{background:linear-gradient(135deg,#c2477c,#7a1f52)!important}
#page-home,#page-institute,#imPage{background:linear-gradient(180deg,#fff7fa,#fbeedd)!important}
#page-home .admin-identity,#page-institute .hero,#imTitle{background:linear-gradient(135deg,#5a0f3c,#a8336a)!important;border:1.5px solid #d9a441!important;border-radius:26px!important}
#wsToday{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:14px 0}
#wsToday button{border:1.5px solid #d9a441;border-radius:18px;background:#fff;color:#5a0f3c;padding:12px;font-weight:700}#wsToday b{display:block;font-size:1.5rem}
#stuTabsA button{border-radius:20px!important}#stuTabsA span{flex-basis:100%;font:700 1.1rem 'Cormorant Garamond',Georgia,serif;color:#8b1e57}
#imBody button.gold,#imBody .wsSave{position:sticky;bottom:10px;z-index:5;width:100%;background:linear-gradient(135deg,#c2477c,#7a1f52)!important;border:1.5px solid #d9a441!important;color:#fff!important}
</style>`);
const MAIN=/Targets|Padhai|Marks|Aaj ka review|Homework|Fees|Attendance|Exam date|Team haal/;
function mark(box){[...box.querySelectorAll(':scope>button:not(.stMore)')].forEach(b=>b.classList.toggle('stKey',MAIN.test(b.textContent)))}
function toggle(box,b){const open=box.classList.toggle('all');b.textContent=open?'Kam dikhayein ▲':'Aur dekhein ▼'}
function makeMore(box){const m=document.createElement('button');m.type='button';m.className='stMore';m.textContent='Aur dekhein ▼';m.onclick=()=>toggle(box,m);return m}
const chips=$('stChips'),log=$('stLog');
if(chips){const m=makeMore(chips);m.id='stMore';chips.after(m);new MutationObserver(()=>mark(chips)).observe(chips,{childList:true})}
function dress(msg){
 msg.querySelectorAll('.stO').forEach(o=>{if(o.querySelector('.stMore'))return;mark(o);if(o.querySelector('.stKey'))o.appendChild(makeMore(o));else o.classList.add('all')});
 const heads=[...msg.querySelectorAll(':scope>h4')];if(heads.length<2)return;
 let opened=false;heads.forEach(h=>{const d=document.createElement('details');const s=document.createElement('summary');s.textContent=h.textContent;h.before(d);d.appendChild(s);h.remove();while(d.nextSibling&&d.nextSibling.tagName!=='H4'&&d.nextSibling.tagName!=='DETAILS')d.appendChild(d.nextSibling);if(d.children.length<2)d.replaceWith(Object.assign(document.createElement('h4'),{textContent:s.textContent}));else if(!opened)d.open=opened=true});
}
if(log)new MutationObserver(l=>l.forEach(r=>r.addedNodes.forEach(n=>n.classList?.contains('stM')&&dress(n)))).observe(log,{childList:true});

const G=[['Approval aur sandesh',/review|whatsapp/i],['Students',/students|batch|photo|star/i],['Padhai',/homework|diary|kaam|material/i],['Schedule',/date|timetable|holiday/i]];
function tabs(){const bar=$('stuTabsA');if(!bar)return;
 if(!bar.querySelector('span'))G.forEach(([t],i)=>{const s=document.createElement('span');s.textContent=t;s.style.order=i*2;bar.appendChild(s)});
 bar.querySelectorAll('button').forEach(b=>{const i=G.findIndex(g=>g[1].test(b.textContent));b.style.order=(i<0?0:i)*2+1});
 $('imBody')?.querySelectorAll('button').forEach(b=>{if(/save/i.test(b.textContent))b.classList.add('wsSave')});
}
function order(){const p=$('page-institute'),s=p?.querySelector('.stats'),h=p?.querySelector('.hero');if(s&&h&&h.nextElementSibling!==s)h.after(s);const c=$('imHome');if(s&&c&&s.nextElementSibling!==c)s.after(c)}
let busy=false;
async function today(){
 const home=$('page-home');if(!home||busy||$('adminApp')?.classList.contains('hidden'))return;busy=true;
 try{
  const n=async(t,s)=>{const r=await sb.from(t).select('id',{count:'exact',head:true}).eq('status',s);return r.error?'–':r.count};
  const [rep,hw,lv]=await Promise.all([n('member_daily_reports','Submitted'),n('homework_submissions','Submitted'),n('leave_requests','Pending')]);
  let box=$('wsToday');if(!box){box=document.createElement('div');box.id='wsToday';const a=home.querySelector('.admin-identity');a?a.after(box):home.prepend(box)}
  box.textContent='';
  [['Reports review',rep,'reviews'],['Homework',hw,'institute'],['Chhutti',lv,'institute'],['Fees baaki',$('iPending')?.textContent||'–','fees']].forEach(([t,v,p])=>{const b=document.createElement('button');b.type='button';b.innerHTML='<b></b>';b.firstChild.textContent=v;b.append(t);b.onclick=()=>showPage(p);box.appendChild(b)});
 }finally{busy=false}
}
setInterval(()=>{tabs();order()},1000);setTimeout(today,3000);setInterval(today,60000);
})();

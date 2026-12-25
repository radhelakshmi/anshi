/* RL-33 Muqabla: database ke data se (virtual members ka data RL33_VIRTUAL.sql banata hai) */
(()=>{
const $=i=>document.getElementById(i);
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hm=m=>{m=Math.round(m);return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};
const iso=t=>new Date(t).toISOString().slice(0,10);
const todayIST=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
const nowHour=()=>{const [a,b]=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).split(':').map(Number);return a+b/60};
/* class aur khaasiyat */
const INFO={'RL33-M01':['12','Revision me tez'],'RL33-M04':['12','Asli data'],'RL33-M05':['12','Raat ko tez'],'RL33-M06':['12','Subah ki sherni'],'RL33-M07':['12','Roz ek jaisi mehnat'],
 'RL33-M08':['11','Dheere par pakki'],'RL33-M02':['7','Ganit pasand'],'RL33-M09':['7','Kahaniyan padhna pasand'],'RL33-M03':['N','Sirf khel aur seekhna']};
function build(data){
 const rows=data.filter(x=>INFO[x.member_id]).map(x=>({...x,cls:INFO[x.member_id][0],tag:INFO[x.member_id][1],me:x.member_id==='RL33-M04',week:+x.week_minutes}));
 const by=c=>rows.filter(x=>x.cls===c).sort((a,b)=>b.week-a.week);
 const list=by('12'),pos=list.findIndex(x=>x.me),mine=list[pos];
 const msg=!mine?'':pos?`${list[pos-1].name} is hafte aapse ${hm(list[pos-1].week-mine.week)} aage hai. Pakad lo! 🔥`:'Aap is hafte sabse aage hain. Jagah bachaye rakhein! 👑';
 const card=(x,i,rank)=>`<div class="vr-c${x.me?' vr-me':''}"><div><b>${rank?['🥇','🥈','🥉'][i]||'#'+(i+1):'📖'} ${h(x.name)}</b> <span class="vr-t">${x.me?'⭐ Aap':'🤖 Virtual'}</span></div><small>${h(x.tag)}</small><div class="vr-n">${hm(x.week)}<small> is hafte</small></div><small>Aaj ${hm(+x.today_minutes)} · Target ${x.done}/${x.total} · Screen ${x.screen==null?'-':hm(x.screen)}</small></div>`;
 const act=['🔤 A se E tak','🔢 1 se 10 tak ginti','🎨 Rang bharna','🐘 Jaanwaron ke naam','🎵 Ek nayi rhyme','🔺 Aakar pehchanna'][new Date().getDate()%6];
 return`<h3>⚔️ RL-33 Muqabla</h3><p>${h(msg)}</p>${[['🎓 Class 12','12'],['📘 Class 11','11'],['✏️ Class 7','7']].map(([title,c])=>{const l=by(c);return`<h4>${title}</h4><div class="vr-g">${l.map((x,i)=>card(x,i,l.length>1)).join('')}</div>`}).join('')}
 <h4>🧸 Nanhi Anshi · Nursery</h4><div class="vr-g"><div class="vr-c"><b>🌟 Aaj ki masti</b> <span class="vr-t">🤖 Virtual</span><div class="vr-n">${act}</div><small>Koi ranking nahi</small></div></div>`;
}

const css=document.createElement('style');
css.textContent=`.vr{margin:18px 0;padding:18px;border-radius:20px;background:linear-gradient(135deg,#140a2b,#3b1550)}
html body .vr:not(#a):not(#b):not(#c) :is(h3,h4,p,div,span,b,small){color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important;margin:0}
html body .vr:not(#a):not(#b):not(#c) :is(h3,h4){color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important;margin:14px 0 8px}
.vr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:10px}
.vr-c{padding:12px;border-radius:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2)}
.vr-me{border:2px solid #ffe39a;background:rgba(255,227,154,.2)}
html body .vr .vr-n{font-size:22px;font-weight:800;margin:6px 0}
.vr small{font-size:12px}.vr-t{font-size:11px}`;
document.head.appendChild(css);

let busy=false,last={};
async function show(key,id,place){
 if(Date.now()-(last[key]||0)<60000&&$(key)?.dataset.id===String(id))return;
 last[key]=Date.now();
 const r=await sb.rpc('rl33_muqabla');
 if(r.error){console.warn('Muqabla:',r.error.message);return}
 let box=$(key);if(!box){box=document.createElement('section');box.id=key;box.className='vr';if(!place(box))return}
 box.dataset.id=id;box.innerHTML=build(r.data||[]);
}
const isKanha=m=>m&&/^kanha/i.test(m.full_name||'');
async function tick(){
 if(busy||document.hidden||typeof D==='undefined')return;busy=true;
 try{
  const mp=$('memberPortal'),admin=$('adminApp');
  if(mp&&!mp.classList.contains('hidden')&&currentMember){
   const found=(D.members||[]).find(m=>String(m.id)===String(currentMember));
   const name=found?.full_name||$('memName')?.textContent.trim();
   if(isKanha({full_name:name}))await show('vrMember',currentMember,b=>{const a=$('memberRecord');if(a)a.before(b);return !!a});
   else $('vrMember')?.remove();
  }
  if(admin&&!admin.classList.contains('hidden')){
   const k=(D.members||[]).find(isKanha),root=$('rl33CaptainIntelligence');
   if(k&&root)await show('vrAdmin',k.id,b=>{const g=root.querySelector('.rl33-pi-grid');g?g.before(b):root.appendChild(b);return true});
  }
 }catch(e){console.warn('Virtual rivals:',e)}finally{busy=false}
}
setInterval(tick,3000);
})();

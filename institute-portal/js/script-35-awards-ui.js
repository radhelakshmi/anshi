/* RL-33: Captain hero fix, report me awards, Captain awards board, Member Information design */
(()=>{
const $=i=>document.getElementById(i);
/* Records (website "Our Achievements" se) */
window.RL33_HONOURS={
 chaturdarsh:[['2025','Priya Gupta · Shreya'],['2026','Priya Gupta (2 years in a row) · Anshika (youngest)']],
 academic:[['Priya Gupta',100],['Pragya',100],['Lakshmi Gupta',99.4],['Anshika',96],['Aarushi',94],['Manish Gupta',91]],
 member:{'RL33-M01':['🎓 99.4% (2025–26)'],'RL33-M02':['👑 Lakshmi Chaturdarsh 2025','👑 Lakshmi Chaturdarsh 2026','🎓 100% (2025–26)'],
  'RL33-M03':['👑 Lakshmi Chaturdarsh 2026','🎓 96% (2025–26)'],'RL33-M06':['🎓 94% (2025–26)'],
  'RL33-M08':['👑 Lakshmi Chaturdarsh 2025'],'RL33-M09':['🎓 100% (2025–26)']}
};
const honour=id=>{const l=window.RL33_HONOURS.member[id];return l?`<p style="margin:8px 0">${l.map(h).join(' &nbsp;·&nbsp; ')}</p>`:''};
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const AW={Sankalp:'🔥','Gyan Deepak':'📚','Smriti Veer':'🔁','Vani Veer':'🗣️',Ekagra:'🏹',Shoorveer:'🛡️',Tapasvi:'⏳','Niyam Rakshak':'📜','Shreya Sahas':'🌅','Sudarshan Samman':'☸️',Maharathi:'🏔️','Vidya Shiromani':'🎓','Param Shoorveer':'🛡️','Lakshmi Chaturdarsh':'👑','Pranshi Netritva':'🌟'};
const HUE=['#be123c','#1d4ed8','#6d28d9','#0e7490','#3f6212','#c2410c','#047857','#a21caf','#4338ca'];
const nice=d=>d?new Date(String(d).slice(0,10)+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'-';
const css=document.createElement('style');
const M='html body #memberPortal #memberRecord #memberProfileDetails';
css.textContent=`
/* 1. logo ke peeche wala text ab card ke neeche */
html body #adminApp .portal-identity.admin-identity::after{position:static!important;inset:auto!important;transform:none!important;display:block!important;width:auto!important;height:auto!important;max-width:340px!important;margin:22px auto 0!important;padding:12px 0 0!important;border:0!important;border-top:1px solid rgba(240,216,169,.45)!important;border-radius:0!important;background:none!important}
/* 2. awards */
.aw35{margin:18px 0;padding:18px;border-radius:20px;background:linear-gradient(135deg,#2a1052,#4a1533);-webkit-print-color-adjust:exact;print-color-adjust:exact}
html body .aw35 :is(h3,div,span,b,small,p),html body #adminApp .aw35 :is(h3,div,span,b,small,p,summary),html body #memberPortal .aw35 :is(h3,div,span,b,small,p){color:#fff!important;-webkit-text-fill-color:#fff!important;margin:0}
html body .aw35 h3,html body #adminApp .aw35 h3,html body #memberPortal .aw35 h3{color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important;font:700 24px 'Cormorant Garamond',Georgia,serif}
.aw35 .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px}
.aw35 .c{padding:12px;border-radius:14px;border:1px solid rgba(255,227,154,.6);break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html body .aw35 .c b{display:block;font-size:26px}
.aw35 small{font-size:11px}
html body .aw35 .c[data-rep]{text-align:center;cursor:pointer;box-shadow:0 8px 18px rgba(74,21,51,.12)}
html body .aw35 img.awph{display:block;width:84px!important;height:84px!important;margin:0 auto 8px;border-radius:50%;border:3px solid #c99b45;object-fit:cover;object-position:50% 20%}
html body .aw35:not(#a):not(#b):not(#c) :is(p,small,span,b,summary){color:#fff!important;-webkit-text-fill-color:#fff!important;opacity:1!important}
.rl33-dossier-paper *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
/* 3. captain desk */
html body #adminApp #rlTeamLive h3{color:#641d38!important;-webkit-text-fill-color:#641d38!important}
#rlTeamLive details{border:1px solid #87345626;border-radius:12px;padding:10px 12px;margin-top:8px;background:#fdf8fa}
#rlTeamLive summary{cursor:pointer}
/* 4. member information */
${M}{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))!important;gap:14px!important}
${M}>.member-detail-item{grid-column:auto!important;position:relative;min-height:0!important;padding:16px!important;border:0!important;border-radius:18px!important;background:linear-gradient(135deg,var(--a),#2a0f26)!important;box-shadow:0 8px 20px rgba(42,15,38,.18)!important}
${M}>.member-detail-item :is(small,b){color:#fff!important;-webkit-text-fill-color:#fff!important}
${M}>.member-detail-item small{display:block;font-size:11px!important;letter-spacing:.14em;color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important}
${M}>.member-detail-item b{display:block;margin-top:6px;font:700 17px/1.45 Manrope,system-ui,sans-serif!important;overflow-wrap:anywhere}
${M}>.member-detail-item small::before{content:var(--i);display:grid;place-items:center;width:38px;height:38px;margin-bottom:10px;border-radius:12px;background:rgba(255,255,255,.18);font-size:20px;letter-spacing:0;-webkit-text-fill-color:initial}
${M}>.member-detail-item:is(:nth-child(9),:nth-child(10),:nth-child(11)){grid-column:1/-1!important;border:2px solid #e8c271!important}
`+['🪪','🏛️','🎖️','📅','🎯','🗓️','✨','🙏','🌠','💖','🤝'].map((ic,i)=>`${M}>:nth-child(${i+1}){--i:'${ic}';--a:${HUE[i%HUE.length]}}`).join('');
const Z='html body .aw35:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h)';
css.textContent+=`
${Z} .g>div.c{text-align:center;border:1px solid #e3c98f!important;border-top:4px solid #6b1f42!important;border-radius:18px;background:linear-gradient(180deg,#fff,#fff8ea)!important;box-shadow:0 8px 18px #4a153318}
${Z} .g>div.c.sp{border:2px solid #d4a017!important;background:linear-gradient(145deg,#fff1b8,#fffaf0 55%,#ffe59a)!important;box-shadow:0 0 0 3px #6b1f42,0 8px 20px #d4a01755}
${Z} .g{gap:14px;padding:3px}
${Z} .split{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin-top:8px}
${Z} .split span{padding:3px 9px;border-radius:20px;font-size:11px;font-weight:800;background:#f7edf1!important;color:#4a1533!important;-webkit-text-fill-color:#4a1533!important}
${Z} .split span.s{background:#6b1f42!important;color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important}
${Z} .g>div.c :is(span:not(.s),b,small){color:#3d0f2b!important;-webkit-text-fill-color:#3d0f2b!important}
${Z}#spDash{background:#fffaf5!important;border:2px solid #d4a017}
${Z}#spDash :is(h3,p){color:#4a1533!important;-webkit-text-fill-color:#4a1533!important}`;
document.head.appendChild(css);

/* special awards: sirf lock ho chuke winners */
const SP={chaturdarsh:['👑','Lakshmi Chaturdarsh'],netritva:['🌟','Pranshi Netritva'],masik:['🏵️','Pri-Anshi Monthly']};
let spc,spAt=0;
function special(){
 if(!spc||Date.now()-spAt>60000){spAt=Date.now();spc=sb.rpc('rl33_annual_awards').then(r=>{if(r.error)console.warn('Special awards:',r.error.message);return(r.data||[]).filter(x=>x.locked)})}
 return spc;
}
async function specials(id){
 const rows=(await special()).filter(x=>String(x.member_id)===String(id));
 return Object.keys(SP).map(k=>{const l=rows.filter(x=>x.award===k).map(x=>x.period).sort();
  return{k:SP[k][1],times:l.length,sp:1,when:l.length?(k==='masik'?new Date(l.at(-1)+'T00:00:00').toLocaleDateString('en-GB',{month:'short',year:'numeric'}):l.at(-1).slice(0,4)):''}}).filter(x=>x.times);
}
async function awards(id){
 const[r,sp]=await Promise.all([sb.rpc('rl33_sync_awards',{p_member_id:String(id)}),specials(id)]);
 if(r.error)throw r.error;
 return[...sp,...(r.data||[]).filter(x=>+x.times>0&&!sp.some(y=>y.k===x.k)).sort((a,b)=>b.times-a.times)];
}
const total=a=>a.reduce((s,x)=>s+Number(x.times),0),spTotal=a=>total(a.filter(x=>x.sp));
const cards=a=>a.map((x,i)=>`<div class="c${x.sp?' sp':''}" style="background:linear-gradient(145deg,${HUE[i%HUE.length]},#2a0f26)"><span>${AW[x.k]||(x.sp?'🏵️':'🏅')} ${h(x.k)}</span><b>× ${h(x.times)}</b><small>${x.sp?'⭐ Special · '+h(x.when):'Last: '+nice(x.last_on)}</small></div>`).join('');
const split=a=>`<div class="split"><span class="s">⭐ Special ${spTotal(a)}</span><span>🏅 Regular ${total(a)-spTotal(a)}</span></div>`;

/* member dashboard me sabse upar special awards */
setInterval(async()=>{
 const host=$('paDash');if(!host||typeof currentMember==='undefined'||!currentMember)return;
 const a=await specials(currentMember),key=currentMember+JSON.stringify(a),old=$('spDash');
 if(old&&old.dataset.k===key&&host.firstChild===old)return;
 old?.remove();
 const box=document.createElement('section');box.id='spDash';box.className='aw35';box.dataset.k=key;
 box.innerHTML=`<h3>⭐ Special Awards · ${total(a)}</h3>${a.length?`<div class="g">${cards(a)}</div>`:'<p>No special award yet. Keep going!</p>'}`;
 host.prepend(box);
},3000);

/* report: dossier banne par awards section jodo */
function watchReport(paperId){
 const host=$(paperId);if(!host)return;
 const add=async()=>{
  const id=host.querySelector('.rl33-dossier-member>div:nth-child(2) strong')?.textContent.trim();
  if(!id||host.querySelector('.aw35'))return;
  const box=document.createElement('section');box.className='aw35';box.innerHTML='<h3>🏆 Awards &amp; Honours</h3><p>Loading…</p>';
  host.appendChild(box);
  try{const a=await awards(id);
   box.innerHTML=`<h3>🏆 Awards &amp; Honours</h3>${honour(id)}<p>Since June 2026: <b>${total(a)}</b> awards · ${a.length} types</p>${split(a)}${a.length?`<div class="g">${cards(a)}</div>`:'<p>No awards recorded yet.</p>'}`;
  }catch(e){console.warn('Report awards:',e);box.innerHTML='<h3>🏆 Awards &amp; Honours</h3><p>Awards could not be opened.</p>'}
 };
 new MutationObserver(add).observe(host,{childList:true});add();
}

/* captain desk: team awards board */
let busy=false,last=0;
async function board(){
 const root=$('rl33CaptainIntelligence'),app=$('adminApp');
 if(!root||!app||app.classList.contains('hidden')||document.hidden||busy||typeof D==='undefined'||!D.members?.length)return;
 if($('aw35Board')&&Date.now()-last<300000)return;
 busy=true;
 try{
  const ph=await sb.rpc('rl33_photos'),PH=Object.fromEntries((ph.data||[]).map(x=>[x.member_id,x.photo_url]));
  const rows=await Promise.all(D.members.filter(m=>m.id).map(async m=>{try{return{m,a:await awards(m.id)}}catch(e){return{m,a:null}}}));
  rows.sort((x,y)=>total(y.a||[])-total(x.a||[]));
  let box=$('aw35Board');
  if(!box){box=document.createElement('section');box.id='aw35Board';box.className='aw35';const grid=root.querySelector('.rl33-pi-grid');grid?grid.before(box):root.appendChild(box)}
  const open=[...box.querySelectorAll('details[open]')].map(d=>d.dataset.id);
  const sum=rows.reduce((s,r)=>s+total(r.a||[]),0),top=rows.find(r=>r.a&&total(r.a)>0);
  box.innerHTML=`<h3>🏆 Team Awards Board</h3><p>Total team awards: <b>${sum}</b>${top?` · Leading: <b>${h(top.m.full_name)}</b>`:''}</p>
  <div class="g">${rows.map((r,i)=>`<div class="c" role="button" tabindex="0" data-rep="${h(r.m.id)}" style="background:linear-gradient(145deg,${HUE[i%HUE.length]},#2a0f26)">${PH[r.m.id]?`<img class="awph" src="${h(PH[r.m.id])}" alt="">`:''}<span>${r.a&&total(r.a)?['🥇','🥈','🥉'][i]||'🏅':'▫️'} ${h(r.m.full_name||r.m.id)}</span><b>${r.a?total(r.a):'—'}</b><small>${r.a?(r.a.length?'total awards':'No awards yet'):'Could not load'}</small>${r.a?split(r.a):''}</div>`).join('')}</div>
  ${rows.filter(r=>r.a?.length).map(r=>`<details data-id="${h(r.m.id)}" style="margin-top:10px" ${open.includes(String(r.m.id))?'open':''}><summary style="cursor:pointer;color:#fff">${h(r.m.full_name)} – view awards</summary><div class="g">${cards(r.a)}</div></details>`).join('')}`;
  last=Date.now();
 }finally{busy=false}
}

/* joining date ko padhne layak banao */
function watchProfile(){
 const host=$('memberProfileDetails');if(!host)return;
 const fix=()=>{const b=host.children[3]?.querySelector('b');if(b&&/^\d{4}-\d{2}-\d{2}$/.test(b.textContent))b.textContent=nice(b.textContent)};
 new MutationObserver(fix).observe(host,{childList:true});fix();
}
watchReport('rl33MemberDossierPaper');watchReport('rl33AdminDossierPaper');watchProfile();
setInterval(board,3000);
})();

/* RL-33: profile photo, member information aur mission cards ki finishing */
(()=>{
const P='html body #memberPortal #memberRecord:not(#z1):not(#z2)',I=P+' #memberProfileDetails>.member-detail-item',K='html body #memberPortal:not(#z1):not(#z2) #memberMissions .mission-card';
const s=document.createElement('style');
s.textContent=`
${P} .member-profile-avatar-wrap{width:clamp(112px,28vw,156px)!important;height:clamp(112px,28vw,156px)!important;flex:none}
${P} #memberProfilePhoto{width:100%!important;height:100%!important;padding:0!important;border-radius:50%!important;border:4px solid #e8c57e!important;box-shadow:0 0 0 5px rgba(255,255,255,.18),0 12px 26px rgba(0,0,0,.35)!important;object-fit:cover!important;object-position:50% 12%!important}
${I}{background:linear-gradient(180deg,#fff,#fff8ee)!important;border:1px solid #ead9c4!important;border-top:4px solid #6b1f42!important;box-shadow:0 6px 16px rgba(74,21,51,.08)!important}
${I} small{color:#8a6428!important;-webkit-text-fill-color:#8a6428!important}
${I} b{color:#3d1530!important;-webkit-text-fill-color:#3d1530!important}
${I} small::before{background:#f7edf1!important}
${P} #memberProfileDetails>.member-detail-item:is(:nth-child(9),:nth-child(10)){background:linear-gradient(135deg,#3d0f2c,#6b1f42 65%,#8a5a3c)!important;border:2px solid #e8c57e!important}
${P} #memberProfileDetails>.member-detail-item:is(:nth-child(9),:nth-child(10)) :is(small,b){color:#fff!important;-webkit-text-fill-color:#fff!important}
${K}{display:flex;flex-direction:column;box-shadow:0 12px 26px rgba(61,15,44,.22)!important}
${K} .meta .chip{font-weight:800}
${K} .meta .chip:first-child{background:#f5d58a!important;color:#3d0f2c!important;-webkit-text-fill-color:#3d0f2c!important}
${K} .rl-obj{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
${K} .rl-obj{background:transparent!important}
${K} .rl-obj.rl-full{display:block!important;-webkit-line-clamp:unset}
${K} .rl-more{align-self:flex-start;margin:0 0 8px;padding:6px 14px;border-radius:99px;border:1px solid #f5d58a!important;background:transparent!important;color:#f5d58a!important;-webkit-text-fill-color:#f5d58a!important;font-weight:700;cursor:pointer}
${K} .mission-progress-head{margin-top:auto}`;
document.head.appendChild(s);
const host=document.getElementById('memberMissions');if(!host)return;
const fix=()=>host.querySelectorAll('.mission-card:not([data-rl])').forEach(c=>{
 c.dataset.rl=1;
 const chip=c.querySelector('.meta .chip'),v=chip?.textContent.trim();
 if(/^\d+$/.test(v||''))chip.textContent='Phase '+v;
 const p=c.querySelector('.days+p');
 if(p&&p.textContent.length>130){p.className='rl-obj';const b=document.createElement('button');b.type='button';b.className='rl-more';b.textContent='Read more';
  b.onclick=()=>{b.textContent=p.classList.toggle('rl-full')?'Show less':'Read more'};p.after(b)}
});
new MutationObserver(fix).observe(host,{childList:true});fix();
})();

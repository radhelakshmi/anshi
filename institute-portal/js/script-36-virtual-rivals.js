/* RL-33 Ranking Dashboard */
(()=>{
const $=i=>document.getElementById(i);
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const hm=m=>{m=Math.round(m);return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};
const TABS=[['today','Today'],['week','This Week'],['month','This Month'],['all','All-time']];
const ICON={Sankalp:'🔥','Gyan Deepak':'🪔','Smriti Veer':'🧠','Vani Veer':'🗣️',Ekagra:'🎯',Shoorveer:'⚔️',Tapasvi:'🕉️','Niyam Rakshak':'🛡️','Shreya Sahas':'🚀','Sudarshan Samman':'☸️',Maharathi:'🏹','Vidya Shiromani':'📜','Param Shoorveer':'👑'};
const HON=()=>window.RL33_HONOURS||{member:{},chaturdarsh:[],academic:[]};
/* latest Chaturdarsh winners */
let CD={year:'2026',ids:['RL33-M02','RL33-M03']};
const isCD=id=>CD.ids.includes(id),badge=id=>isCD(id)?`<span class="rk-cd">👑 Chaturdarsh ${CD.year}</span>`:'';
const state={tab:'week',cls:'',open:null,hon:'ch'};

function range(t){
 const n=new Date(Date.now()+19800000),f=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 if(t==='today')return n.toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})+', '+f(n);
 const d=new Date(n);
 if(t==='week')d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
 else if(t==='month')d.setUTCDate(1);
 else d.setTime(Date.UTC(2026,5,1));
 return f(d)+' – '+f(n);
}
function scored(rows,period){
 const list=rows.filter(r=>r.period===period),maxAw=Math.max(1,...list.map(r=>+r.awards)),today=period.endsWith('today');
 return list.map(r=>{
  const c=window.RL33_CLASS(r.member_id),cls=c.label;
  const goal=+r.goal||c.g[0]*60*r.days,got=r.goal?+r.counted:Math.min(goal,+r.study),study=Math.min(1,got/goal),target=r.slots>0?Math.min(1,r.done/r.slots):0,routine=Math.min(1,r.routine/(3*r.days));
  const test=(+r.test_pct||0)/100,screen=r.screen==null?0:Math.max(0,Math.min(1,(360-r.screen)/240));
  const sp=STREAK[r.member_id]?.streak_points;
  const parts=today?[['Study',study,45],['Targets',target,40],...(sp==null?[['Routine',routine,15]]:[['Routine',routine,10],['Streak',sp/5,5]])]
   :[['Study',study,30],['Targets',target,25],['Test marks',test,25],['Routine',routine,10],['Screen control',screen,5],['Awards',r.awards/maxAw,5]];
  /* Nursery ke test na hon to baaki hisson se 100 mein score */
  const use=c.level<=0&&r.test_pct==null?parts.filter(p=>p[0]!=='Test marks'):parts,k=100/use.reduce((s,p)=>s+p[2],0);
  const fair=use.map(p=>[p[0],p[1],+(p[2]*k).toFixed(1)]);
  return{...r,cls,level:c.level,goal,got,parts:fair,score:use.reduce((s,p)=>s+p[1]*p[2],0)*k};
 }).sort((a,b)=>b.score-a.score||b.study-a.study||String(a.name).localeCompare(String(b.name)));
}
const avatar=(n,url)=>{const l=h(String(n||'?').trim().charAt(0).toUpperCase());return url?`<img src="${h(url)}" alt="${h(n)}" data-l="${l}" onerror="this.replaceWith(this.dataset.l)">`:l};
let PHOTO={},STREAK={};
const fire=id=>STREAK[id]?` <span class="rl-fire">🔥 ${STREAK[id].current_streak}</span>`:'';

/* naam se member dhoondo (honours me naam likhe hain) */
const first=v=>String(v).replace(/^\s*(queen|king)\s+/i,'').trim().split(' ')[0].toLowerCase();
const who=(rows,n)=>rows.find(r=>first(r.name)===first(n));
const hcard=(rows,n,line,big)=>{const r=who(rows,n);return`<div class="rl-h"${r?` role="button" tabindex="0" data-rep="${h(r.member_id)}"`:''}><div class="rl-ph">${avatar(n,r&&PHOTO[r.member_id])}</div><b>${h(r?r.name:n)}</b>${big?`<strong>${h(big)}</strong>`:''}<small>${h(line)}</small></div>`};
function honours(rows){
 const H=HON();
 const ch=H.chaturdarsh.slice().reverse().map(([y,s])=>`<h4>${h(y)}</h4><div class="rl-grid">${s.split(' · ').map(v=>{const[n,x]=v.replace(')','').split(' (');return hcard(rows,n,x?'👑 '+x:'👑 Lakshmi Chaturdarsh')}).join('')}</div>`).join('');
 const ac=H.academic.map(([n,p],i,a)=>hcard(rows,n,'Rank '+(a.findIndex(z=>z[1]===p)+1)+' · View report',p+'%')).join('');
 return`<div class="rk-roll"><div class="rl-sw">${[['ch','👑 Lakshmi Chaturdarsh'],['ac','🎓 Academic Report'],['nt','🌟 Pranshi Netritva'],['ms','🏵️ Pri-Anshi Monthly']].map(([k,n])=>`<div role="button" tabindex="0" data-hon="${k}" class="${state.hon===k?'on':''}">${n}</div>`).join('')}</div>${state.hon==='ac'?`<h4>Academic Excellence 2025–26</h4><div class="rl-grid">${ac}</div>`:`<div class="a40" data-award="${{ch:'chaturdarsh',nt:'netritva',ms:'masik'}[state.hon]}"></div>`}</div>`;
}

/* member report (popup) */
async function report(id){
 let d=$('rlRep');
 if(!d){d=document.createElement('dialog');d.id='rlRep';document.body.appendChild(d);d.onclick=e=>{if(e.target===d||e.target.closest('.x'))d.close()}}
 d.innerHTML='<p>Opening report…</p>';if(!d.open)d.showModal();d.dataset.id=id;
 const[rk,ph,rt,aw,ra]=await Promise.all([sb.rpc('rl33_ranking'),sb.rpc('rl33_photos'),
  sb.rpc('rl33_report_tests',{p_member_id:String(id)}),
  sb.rpc('rl33_sync_awards',{p_member_id:String(id)}),sb.rpc('rl33_ranking_awards')]);
 /* SQL abhi na chala ho to purana tareeka */
 const ts=rt.error?await sb.from('member_tests').select('subject,test_name,marks_obtained,total_marks,test_date').eq('member_id',id).order('test_date',{ascending:false}):rt;
 if(d.dataset.id!==String(id))return;
 const rows=rk.data||[],m=rows.find(r=>r.member_id===id&&r.period==='all')||rows.find(r=>r.member_id===id)||{name:id};
 const url=((ph.data||[]).find(x=>x.member_id===id)||{}).photo_url||PHOTO[id];
 const box=a=>`<div class="st">${a.map(([l,v])=>`<div><small>${l}</small><b>${h(v)}</b></div>`).join('')}</div>`;
 const T=(ts.data||[]).filter(t=>+t.total_marks>0).map(t=>({...t,p:t.marks_obtained/t.total_marks*100}));
 const sum=k=>T.reduce((s,t)=>s+Number(t[k]),0),pc=v=>v.toFixed(1)+'%';
 const per=TABS.map(([k,n])=>[n,rows.find(r=>r.member_id===id&&r.period===k)]).filter(x=>x[1]);
 let got=(aw.data||[]).filter(a=>+a.times>0);
 if(!got.length)got=(ra.data||[]).filter(a=>a.member_id===id&&a.period==='all'&&+a.times>0).map(a=>({k:a.award,times:a.times}));
 const hon=HON().member[id]||[];
 const sk=((await sb.rpc('rl33_streaks')).data||[]).find(x=>x.member_id===id);
 if(d.dataset.id!==String(id))return;
 d.innerHTML=`<div class="rl-top"><div class="x" role="button" tabindex="0" aria-label="Close">✕</div><div class="rl-ph">${avatar(m.name,url)}</div><h3>${h(m.name)}</h3><p>${h(window.RL33_CLASS(id).label)}</p>${hon.map(a=>`<span>${h(a)}</span>`).join('')}</div>
 ${sk?`<h4>🔥 Streak (since 1 June)</h4>${box([['Current',sk.current_streak+' days'],['Best',sk.best_streak+' days'],['Rule','Score 80+']])}`:''}
 <h4>📚 Study and targets</h4>${per.length?`<table><tr><th>Period<th>Study<th>Targets</tr>${per.map(([n,r])=>`<tr><td>${n}<td>${hm(r.study)}<td>${r.done}/${r.slots}`).join('')}</table>`:'<p>No data found.</p>'}
 <h4>📝 Test marks</h4>${ts.error?'<p>Test marks could not be loaded.</p>':T.length?box([['Total marks',sum('marks_obtained')+' / '+sum('total_marks')],['Average',pc(sum('marks_obtained')/sum('total_marks')*100)],['Highest',pc(Math.max(...T.map(t=>t.p)))],['Lowest',pc(Math.min(...T.map(t=>t.p)))],['Total tests',T.length],['Latest',pc(T[0].p)]])+`<table><tr><th>Subject / Test<th>Marks<th>%</tr>${T.map(t=>`<tr><td>${h(t.subject)}<small>${h(t.test_name)} · ${h(t.test_date)}</small><td>${t.marks_obtained}/${t.total_marks}<td>${Math.round(t.p)}`).join('')}</table>`:'<p>No test marks available for this member.</p>'}
 <h4>🏅 Awards</h4>${got.length?box(got.map(a=>[(ICON[a.k]||'🏅')+' '+h(a.k),'× '+a.times])):'<p>No awards to show.</p>'}`;
}
document.addEventListener('click',e=>{const c=e.target.closest('[data-rep]');if(c)report(c.dataset.rep).catch(x=>{console.warn('Report:',x);const d=$('rlRep');if(d)d.innerHTML='<p>The report could not be opened.</p><div class="x">✕ Close</div>'})});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-rep],[data-hon],#rlRep .x')){e.preventDefault();e.target.click()}});

function render(box){
 const rows=box.rows,meId=box.dataset.me,t=state.tab;
 const pick=l=>state.cls?l.filter(x=>x.cls===state.cls):l;
 const list=pick(scored(rows,t)),prev=pick(scored(rows,'p_'+t));
 /* RL Points: ek din max 100. Sabke liye din barabar, isliye order score jaisa hi */
 const PD=Math.max(1,...list.map(x=>+x.days||1)),pts=x=>Math.round(x.score*PD);
 const gap=i=>{const me=pts(list[i]);if(i===0){if(list.length<2)return'👑 You are on top';const d=(me-pts(list[1]));return+d?`👑 Leading by ${d} point${d==1?'':'s'}`:'🤝 Tied at the top'}
  const up=list[i-1],d=(pts(up)-me);return+d?`⬆️ ${d} point${d==1?'':'s'} behind ${h(String(up.name).trim())}. Earn more than that to move ahead!`:`🤝 Level with ${h(String(up.name).trim())}. One good report can move you ahead!`};
 const move=(x,i)=>{const j=prev.findIndex(p=>p.member_id===x.member_id);if(j<0||!prev[j].score)return'<span class="rk-mv">–</span>';const d=j-i;return d>0?`<span class="rk-mv rk-up">▲ ${d}</span>`:d<0?`<span class="rk-mv rk-down">▼ ${-d}</span>`:'<span class="rk-mv">●</span>'};
 const meI=list.findIndex(x=>x.member_id===meId),me=list[meI];
 let mine='';
 if(me){
  const up=list[meI-1];let tip='You are in the lead. Keep it up!';
  if(up){const gap=up.score-me.score,w=me.parts[0][2],need=gap/w*me.goal,room=me.goal-me.got;
   tip=need<=room?`Study about ${hm(need+1)} more to move ahead of ${h(String(up.name).trim())}.`:`${h(String(up.name).trim())} is ${gap.toFixed(1)} points ahead. Focus on study, targets and tests.`}
  mine=`<div class="rk-me"><div class="rk-big">#${meI+1}</div><div class="rk-mid"><small>YOUR RANK</small><b>${h(me.name)}</b><p>${tip}</p></div><div class="rk-score"><b>${me.score.toFixed(1)}</b><small class="rk-p10">${pts(me)} Points</small>${move(me,meI)}</div></div>`;
 }
 const pod=list.length>=3?`<div class="rk-pod">${[1,0,2].map(i=>{const x=list[i];return`<div role="button" tabindex="0" data-rep="${h(x.member_id)}" class="rk-p p${i+1}${x.member_id===meId?' mine':''}${isCD(x.member_id)?' cd':''}"><div class="rk-av">${avatar(x.name,PHOTO[x.member_id])}</div><b>${h(x.name)}${fire(x.member_id)}</b>${badge(x.member_id)}<strong>${x.score.toFixed(1)}</strong><small class="rk-p10">${pts(x)} Points</small><span class="rk-medal">${['🥇','🥈','🥉'][i]}</span></div>`}).join('')}</div>`:'';
 const awards=id=>(box.awards||[]).filter(a=>a.member_id===id&&a.period===t).map(a=>`<span>${ICON[a.award]||'🏅'} ${h(a.award)} <b>×${h(a.times)}</b></span>`).join('');
 const item=(x,i)=>`<details class="rk-row${i<3?' top'+(i+1):''}${x.member_id===meId?' mine':''}${isCD(x.member_id)?' cd':''}" data-id="${h(x.member_id)}"${state.open===x.member_id?' open':''}><summary><span class="rk-no">${i+1}</span><span class="rk-av">${avatar(x.name,PHOTO[x.member_id])}</span><span class="rk-name"><b>${h(x.name)}${(HON().member[x.member_id]||[]).some(a=>a.startsWith('👑'))&&!isCD(x.member_id)?' 👑':''}${fire(x.member_id)} ${badge(x.member_id)}</b><small>${x.cls} · ${hm(x.study)}</small><small class="rk-gap">${gap(i)}</small><i><em style="width:${x.score}%"></em></i></span><span class="rk-pts"><b>${x.score.toFixed(1)}</b><small class="rk-p10">${pts(x)} Points</small>${move(x,i)}</span></summary>
  <div class="rk-det">${[['📚 Study',hm(x.study)],['🎯 Targets',`${x.done}/${x.slots}`],['📝 Test avg',x.test_pct==null?'-':Math.round(x.test_pct)+'%'],['📱 Screen / day',x.screen==null?'-':hm(x.screen)],['🏅 Awards',x.awards]].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
  <div class="rk-aw">${awards(x.member_id)}</div>
  ${(HON().member[x.member_id]||[]).length?`<div class="rk-hon">${HON().member[x.member_id].map(a=>`<span>${h(a)}</span>`).join('')}</div>`:''}
  <div class="rl-go" role="button" tabindex="0" data-rep="${h(x.member_id)}">📄 View full report</div>
  <div class="rk-parts">${x.parts.map(p=>`<div><small>${p[0]}</small><i><em style="width:${p[1]*100}%"></em></i><b>${(p[1]*p[2]).toFixed(1)}/${p[2]}</b></div>`).join('')}</div></details>`;
 box.innerHTML=`<div class="rk-head"><h3>🏆 RL-33 Excellence Branch</h3><small>LEADERBOARD</small><p>One Mission · Nine Souls · One Legacy</p></div>
 <div class="rk-tabs">${TABS.map(([k,n])=>`<button type="button" data-tab="${k}" aria-pressed="${k===t}">${n}</button>`).join('')}</div>
 <div class="rk-date">📅 ${range(t)}</div>
 <div class="rk-chips">${[['','All'],...[...new Map(scored(rows,t).sort((a,b)=>b.level-a.level).map(x=>[x.cls,x.cls]))]].map(([k,n])=>`<button type="button" data-cls="${k}" aria-pressed="${k===state.cls}">${n}</button>`).join('')}</div>
 ${mine}${pod}<div class="rk-list">${list.map(item).join('')||'<p>No data yet.</p>'}</div>
 ${honours(rows)}
 <p class="rk-note">${t==='today'?'Today’s score: Study 45 · Targets 40 · Routine 10 · Streak 5':'Score: Study 30 · Targets 25 · Test 25 · Routine 10 · Screen 5 · Awards 5'}. Study is measured against each class goal.</p>`;
}

const css=document.createElement('style'),R='html body .rk:not(#a):not(#b):not(#c)';
css.textContent=`
.rk{margin:20px 0;padding:clamp(12px,3vw,24px);border-radius:24px;background:#fffaf5;border:1px solid #e6cfa0;box-shadow:0 14px 36px rgba(74,21,51,.12)}
.rk *{box-sizing:border-box}
${R} :is(h3,p,div,span,b,small,strong){color:#3d1530!important;-webkit-text-fill-color:#3d1530!important;opacity:1!important;margin:0}
${R} .rk-head{text-align:center;padding:22px 12px;border-radius:18px;background:linear-gradient(135deg,#3d0f2c,#6b1f42 62%,#9a5b45)!important;border:1px solid #d8b56a}
${R} .rk-head :is(h3,p,small){color:#fff!important;-webkit-text-fill-color:#fff!important}
${R} .rk-head h3{font:700 clamp(28px,6vw,40px) 'Cormorant Garamond',Georgia,serif;margin:4px 0}
.rk-head small{letter-spacing:.18em;font-size:10px;font-weight:800}
.rk-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:14px 0 10px;padding:5px;border-radius:14px;background:#f4e9ea}
${R} button{min-height:40px;border:0;border-radius:10px;background:transparent!important;color:#7a4b63!important;-webkit-text-fill-color:#7a4b63!important;font-weight:800;cursor:pointer;box-shadow:none!important;padding:6px 10px;margin:0}
${R} button[aria-pressed=true]{background:#5a1a3a!important;color:#ffe7b0!important;-webkit-text-fill-color:#ffe7b0!important}
.rk-chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:4px;margin-bottom:12px;padding:0 5px}
.rk-tabs button,.rk-chips button{width:100%;min-width:0;white-space:nowrap;font-size:12px}
${R} .rk-chips button{border:1px solid #e6cfa0;border-radius:99px;min-height:34px;font-size:12px}
.rk-me{display:flex;align-items:center;gap:14px;padding:16px;border-radius:18px;margin-bottom:14px}
${R} .rk-me{background:linear-gradient(135deg,#f8e7bd,#fff6df)!important;border:2px solid #c99b45}
${R} .rk-big{font:800 36px 'Cormorant Garamond',Georgia,serif}
.rk-mid{flex:1;min-width:0}.rk-mid b{display:block;font-size:18px}.rk-mid p{font-size:13px}.rk-mid small{font-size:10px;letter-spacing:.14em;font-weight:800}
.rk-score{text-align:right}.rk-score b{font-size:26px}
.rk-score .rk-mv{display:block}
.rk-pod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch;margin-bottom:14px}
.rk-p{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:18px 8px;min-height:190px;border-radius:18px}
${R} .rk-p{background:#fff!important;border:1px solid #ead9c4}
${R} .rk-p.p1{background:#fff0c4!important;border:2px solid #c99b45}
${R} .rk-p.p2{background:#f1f3f7!important;border:2px solid #9aa5b8}
${R} .rk-p.p3{background:#fbe9dc!important;border:2px solid #c07a45}
${R} .rk-row.top1{background:#fff3cf!important;border:2px solid #c99b45}
${R} .rk-row.top2{background:#f1f3f7!important;border:2px solid #9aa5b8}
${R} .rk-row.top3{background:#fbe9dc!important;border:2px solid #c07a45}
${R} .rk-p.mine,${R} .rk-row.mine{border:2px solid #8a2a52}
.rk-p b{font-size:13px;overflow-wrap:anywhere}.rk-p strong{font-size:20px}
.rk-av{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:800;border:2px solid #d8b56a}
${R} .rk-av{background:linear-gradient(135deg,#5a1a3a,#8a2a52)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
.rk-av{overflow:hidden}
html body .rk:not(#a):not(#b):not(#c) .rk-av img{display:block!important;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;border:0!important;border-radius:0!important;transform:scale(1.45);transform-origin:50% 12%;box-sizing:border-box!important;padding:0!important;background:transparent!important;object-fit:cover!important;object-position:50% 0!important}
.rk-row{border-radius:16px;margin-bottom:8px;border:1px solid #ead9c4;overflow:hidden}
${R} .rk-row{background:#fff!important}
.rk-row summary{display:flex;align-items:center;gap:10px;padding:10px 12px;cursor:pointer;list-style:none}
.rk-row summary::-webkit-details-marker{display:none}
.rk-no{width:22px;text-align:center;font-weight:800}
.rk-name{flex:1;min-width:0;display:block}.rk-name b,.rk-name small{display:block}.rk-name small{font-size:11px}
.rk i{display:block;height:6px;border-radius:9px;background:#f1e6e8;overflow:hidden}
.rk em{display:block;height:100%;background:linear-gradient(90deg,#8a2a52,#d8a94f)}
.rk-pts{text-align:right;display:block}.rk-pts b{display:block;font-size:17px}
.rk-mv{font-size:11px;font-weight:800}
${R} .rk-mv.rk-up{color:#1a7f4b!important;-webkit-text-fill-color:#1a7f4b!important}
${R} .rk-mv.rk-down{color:#b3261e!important;-webkit-text-fill-color:#b3261e!important}
.rk-det{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;padding:0 12px 10px}
${R} .rk-det>div{background:#fbf3f0!important;border-radius:10px;padding:8px}
.rk-det small{display:block;font-size:11px}
.rk-aw{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px}.rk-aw:not(:empty){padding-bottom:10px}
.rk-aw>span{border-radius:99px;padding:5px 10px;font-size:12px}
${R} .rk-aw>span{background:#fff1cf!important;border:1px solid #d8b56a}
.rk-parts{padding:0 12px 12px}.rk-parts>div{display:grid;grid-template-columns:100px 1fr 58px;gap:8px;align-items:center;font-size:12px;margin-top:6px}.rk-parts b{text-align:right}
.rk-hon{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px}
${R} .rk-hon span{background:#fff1cc!important;border:1px solid #c99b45;border-radius:99px;padding:5px 10px;font-size:11px;font-weight:800}
.rk-roll{margin-top:16px;padding:14px;border-radius:18px}
${R} .rk-roll{background:#fff!important;border:2px solid #c99b45}
${R} .rk-roll h4{color:#5a1a3a!important;-webkit-text-fill-color:#5a1a3a!important;font:700 20px 'Cormorant Garamond',Georgia,serif;margin:8px 0}
.rk-roll>div{display:flex;gap:10px;padding:7px 0;border-top:1px solid #f0e2cc;font-size:13px}.rk-roll>div span{flex:1}
.rk-note{font-size:11px;text-align:center;margin-top:10px!important}`;
css.textContent+=`
${R}{background:#140a2b!important;border-color:#ffd36a}
${R} :is(h3,h4,p,div,span,b,small,strong){color:#fff!important;-webkit-text-fill-color:#fff!important}
${R} .rk-head{background:linear-gradient(100deg,#7c3aed,#db2777,#f59e0b)!important}
${R} :is(.rk-tabs,.rk-row,.rk-roll,.rk-me,.rk-det>div){background:#2a1650!important}
${R} button{color:#e9ddff!important;-webkit-text-fill-color:#e9ddff!important}
${R} button[aria-pressed=true]{background:#ffd36a!important;color:#2a1650!important;-webkit-text-fill-color:#2a1650!important}
${R} .rk-pod{align-items:end}
${R} .rk-p.p1,${R} .rk-row.top1{background:linear-gradient(145deg,#d97706,#78350f)!important}
${R} .rk-p.p2,${R} .rk-row.top2{background:linear-gradient(145deg,#64748b,#1e293b)!important}
${R} .rk-p.p3,${R} .rk-row.top3{background:linear-gradient(145deg,#c2410c,#5b1a10)!important}
${R} .rk-p.p1{min-height:224px}
${R} .rk-row.mine{border-color:#f472b6}`;
css.textContent+=`
${R} .rk-roll h4{color:#ffd36a!important;-webkit-text-fill-color:#ffd36a!important}
.rk-acs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
${R} .rk-roll .rk-ac{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:16px 8px;border:2px solid #ffd36a;border-radius:18px;background:linear-gradient(145deg,#7c3aed,#3b1266)!important}
.rk-roll .rk-ac b{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:18px;background:#ffd36a}
${R} .rk-roll .rk-ac b{color:#2a1650!important;-webkit-text-fill-color:#2a1650!important}
.rk-roll .rk-ac span{flex:1;font-weight:800;font-size:14px}.rk-ac strong{font-size:22px}`;
css.textContent+=`
${R} .rk-list i,${R} .rk-parts i{height:10px;background:rgba(0,0,0,.45)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)!important}
${R} .rk-list em,${R} .rk-parts em{background:linear-gradient(90deg,#22d3ee,#a7f3d0)!important;border-radius:9px}
${R} .rk-row.top1 .rk-name em{background:linear-gradient(90deg,#fde68a,#fffbeb)!important}
${R} .rk-row.top2 .rk-name em{background:linear-gradient(90deg,#cbd5e1,#fff)!important}
${R} .rk-row.top3 .rk-name em{background:linear-gradient(90deg,#fdba74,#ffedd5)!important}
${R} .rk-mv.rk-up{color:#6ee7a8!important;-webkit-text-fill-color:#6ee7a8!important}
${R} .rk-mv.rk-down{color:#ff9d9d!important;-webkit-text-fill-color:#ff9d9d!important}`;
css.textContent+=`
${R} .rk-hon span,${R} .rk-aw>span,${R} .rk-aw>span b{color:#2a1650!important;-webkit-text-fill-color:#2a1650!important}
${R} .rk-list .rk-row .rk-name em{background:linear-gradient(90deg,#22d3ee,#4ade80,#facc15,#fb923c,#f472b6)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.7)}
${R} .rk-parts>div:nth-child(1) em{background:linear-gradient(90deg,#22d3ee,#67e8f9)!important}
${R} .rk-parts>div:nth-child(2) em{background:linear-gradient(90deg,#22c55e,#86efac)!important}
${R} .rk-parts>div:nth-child(3) em{background:linear-gradient(90deg,#facc15,#fef08a)!important}
${R} .rk-parts>div:nth-child(4) em{background:linear-gradient(90deg,#f472b6,#fbcfe8)!important}
${R} .rk-parts>div:nth-child(5) em{background:linear-gradient(90deg,#a78bfa,#ddd6fe)!important}
${R} .rk-parts>div:nth-child(6) em{background:linear-gradient(90deg,#fb923c,#fed7aa)!important}
`;
/* member photo: upar se na kate (profile, ID card) */
css.textContent+=`
html body #memberProfilePhoto,html body img.member-profile-avatar{box-sizing:border-box!important;padding:8px 5px 0!important;background:#fff!important;object-fit:cover!important;object-position:50% 0!important}
html body img.idcard-photo{object-position:50% 0!important}`;
/* podium: badi photo aur medal */
css.textContent+=`
${R} .rk-p{justify-content:flex-end;gap:10px;min-height:272px}
${R} .rk-p.p1{min-height:348px}
${R} .rk-p .rk-av{width:min(120px,85%);height:auto;aspect-ratio:1;font-size:clamp(24px,7vw,34px)}
${R} .rk-p.p1 .rk-av{width:min(152px,95%);font-size:clamp(28px,8vw,38px)}
${R} .rk-p .rk-medal{font-size:clamp(34px,10vw,50px);line-height:1.15}
${R} .rk-p.p1 .rk-medal{font-size:clamp(42px,12vw,64px)}`;
/* premium: honours, report */
const Z='html body .rk:not(#z1):not(#z2):not(#z3):not(#z4):not(#z5):not(#z6):not(#z7):not(#z8)';
css.textContent+=`
${Z} .rl-sw{display:grid;grid-template-columns:1fr 1fr;gap:6px}
${Z} .rl-sw>div{padding:12px 6px;text-align:center;border-radius:12px;border:1px solid #e6cfa0;font-weight:800;cursor:pointer}
${Z} .rl-sw>div.on{background:#6b1f42!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
${Z} .rk-roll h4{text-align:center;margin:16px 0 10px;font-size:22px}
.rl-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
${Z} .rl-h{width:calc(50% - 5px);max-width:200px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:16px 8px;border-radius:20px;border:2px solid #c99b45;background:linear-gradient(180deg,#fff3cf,#fff 70%)!important;box-shadow:0 8px 20px rgba(74,21,51,.12);cursor:pointer}
.rl-ph{width:104px;height:104px;flex:none;border-radius:50%;overflow:hidden;border:3px solid #c99b45;box-shadow:0 0 0 4px #fff,0 0 0 6px #6b1f42;display:grid;place-items:center;font:700 38px Georgia,serif;background:#f4e9ea;margin:6px}
.rl-ph img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:50% 20%!important}
.rl-h strong{font-size:26px}.rl-h small{font-size:11px}
${Z} .rl-go{margin:0 12px 10px;padding:12px;text-align:center;border-radius:12px;background:#6b1f42!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-weight:800;cursor:pointer}
.rk-p,.rk-row{box-shadow:0 6px 16px rgba(74,21,51,.1)}.rk-p{cursor:pointer}
#rlRep{width:min(560px,94vw);max-height:90vh;padding:14px;border:2px solid #c99b45;border-radius:22px;background:#fffaf5;font:500 14px Manrope,system-ui,sans-serif;overflow:auto}
#rlRep::backdrop{background:rgba(30,6,18,.75)}
html body #rlRep :is(div,p,span,b,small,h3,h4,td,th){color:#2b1520!important;-webkit-text-fill-color:#2b1520!important;margin:0}
html body #rlRep .rl-top{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px;border-radius:16px;background:linear-gradient(135deg,#3d0f2c,#6b1f42 62%,#9a6b3f)}
html body #rlRep .rl-top :is(h3,p,span,.x){color:#fff!important;-webkit-text-fill-color:#fff!important}
#rlRep h3{font:700 30px 'Cormorant Garamond',Georgia,serif}
#rlRep .x{position:absolute;right:10px;top:8px;padding:8px 12px;cursor:pointer;font-size:18px}
html body #rlRep h4{font:700 21px 'Cormorant Garamond',Georgia,serif;margin:18px 0 8px;color:#641d38!important;-webkit-text-fill-color:#641d38!important}
#rlRep .st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:8px}
#rlRep .st>div{background:#fff;border:1px solid #ead9c4;border-radius:12px;padding:8px}
#rlRep .st :is(small,b){display:block;font-size:11px}#rlRep .st b{font-size:15px}
#rlRep table{width:100%;border-collapse:collapse;background:#fff}
#rlRep :is(td,th){padding:7px;border-bottom:1px solid #ead9c4;text-align:left}#rlRep td small{display:block;font-size:11px}
html body #rlRep .rl-top{display:flex!important;flex-direction:column!important;flex:none!important;height:auto!important;min-height:0!important;max-height:none!important;position:relative!important;overflow:visible!important;margin:0!important}
html body #rlRep .rl-top>*{position:static!important;flex:none!important;transform:none!important}
html body #rlRep .rl-top>.x{position:absolute!important}
html body #rlRep .rl-top .rl-ph{width:104px!important;height:104px!important;overflow:hidden!important;margin:6px!important}
html body #rlRep th{position:static!important;background:#5a1a3a!important;color:#fff!important;-webkit-text-fill-color:#fff!important}`;
css.textContent+='html body .rk:not(#a):not(#b):not(#c):not(#d) div.rk-date{margin:8px 0;padding:8px;border-radius:12px;background:#fff3d6!important;text-align:center;font-weight:800;font-size:14px;color:#4a1533!important;-webkit-text-fill-color:#4a1533!important}';
const Q='html body .rk:not(#a):not(#b):not(#c):not(#d):not(#e):not(#f):not(#g):not(#h)';
css.textContent+=`${Q} :is(details.rk-row.cd,div.rk-p.cd){border:3px solid #d4a017!important;box-shadow:0 0 0 3px #6b1f42,0 8px 22px #d4a01766!important;background:linear-gradient(120deg,#fff1b8,#fffaf0 55%,#ffe59a)!important}
${Q} details.rk-row.cd{margin:10px 3px}
${Q} span.rk-cd{display:inline-block;padding:3px 9px;border-radius:20px;background:#6b1f42!important;border:1px solid #d4a017;font-size:11px;font-weight:800;white-space:nowrap;color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important}`;
css.textContent+=`${Q} small.rk-gap{display:block;font-size:11px;font-weight:700;line-height:1.35;margin:2px 0 4px;color:#8a2a52!important;-webkit-text-fill-color:#8a2a52!important}
.rk-pts small,.rk-p>small{display:block;font-size:10px;white-space:nowrap}
${Q} .rk-list span.rk-pts>b{display:block;font-size:26px;line-height:1.15}
${Q} div.rk-p>strong{font-size:30px}
${Q} small.rk-p10{display:block;font-size:13px;font-weight:800;color:#6b1f42!important;-webkit-text-fill-color:#6b1f42!important}`;
document.head.appendChild(css);

let busy=false;const last={};
async function show(key,me,place){
 const old=$(key);
 if(old&&old.dataset.me===String(me)&&Date.now()-last[key]<120000)return;
 if(!old&&Date.now()-(last[key]||0)<15000)return;
 last[key]=Date.now();
 const r=await sb.rpc('rl33_ranking');
 if(r.error){console.warn('Ranking:',r.error.message);return}
 const g=await sb.rpc('rl33_goals');
 if(g.error)console.warn('Goals:',g.error.message);
 const G=Object.fromEntries((g.data||[]).map(x=>[x.member_id+'|'+x.period,x]));
 (r.data||[]).forEach(x=>{const y=G[x.member_id+'|'+x.period];if(y){x.goal=+y.goal;x.counted=+y.study}});
 let box=$(key);
 if(!box){box=document.createElement('section');box.id=key;box.className='rk';if(!place(box))return;
  box.onclick=e=>{const b=e.target.closest('button'),s=e.target.closest('summary'),o=e.target.closest('[data-hon]');
   if(o){state.hon=o.dataset.hon;render(box)}
   else if(b){if(b.dataset.tab)state.tab=b.dataset.tab;else state.cls=b.dataset.cls;state.open=null;render(box)}
   else if(s){const id=s.parentElement.dataset.id;state.open=s.parentElement.open?null:id}};}
 const a=await sb.rpc('rl33_ranking_awards');
 const p=await sb.rpc('rl33_photos');
 const st=await sb.rpc('rl33_streaks');
 if(!st.error)STREAK=Object.fromEntries((st.data||[]).map(x=>[x.member_id,x]));
 if(!p.error)PHOTO=Object.fromEntries((p.data||[]).map(m=>[m.member_id,m.photo_url]));
 const w=await sb.rpc('rl33_annual_awards');
 const won=(w.data||[]).filter(x=>x.award==='chaturdarsh'&&x.locked),top=won.map(x=>x.period).sort().pop();
 if(top)CD={year:top.slice(0,4),ids:won.filter(x=>x.period===top).map(x=>x.member_id)};
 box.dataset.me=me;box.rows=r.data||[];box.awards=a.data||[];render(box);
}
async function tick(){
 if(busy||document.hidden||typeof D==='undefined')return;busy=true;
 try{
  const mp=$('memberPortal'),admin=$('adminApp');
  if(mp&&!mp.classList.contains('hidden')&&currentMember)await show('rkMember',currentMember,b=>{const a=$('member-ranking-branch');if(a)a.append(b);return !!a});
  if(admin&&!admin.classList.contains('hidden')){
   const root=$('rl33CaptainIntelligence');
   if(root)await show('rkAdmin','',b=>{const g=root.querySelector('.rl33-pi-grid');g?g.before(b):root.appendChild(b);return true});
  }
 }catch(e){console.warn('Ranking:',e)}finally{busy=false}
}
setInterval(tick,3000);
})();

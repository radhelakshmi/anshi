/* RL-33 Test Overview Analysis */
(()=>{
const anchor=document.getElementById('memberPrintable'); if(!anchor) return;
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=x=>100*x.marks_obtained/x.total_marks, f=n=>n.toFixed(1)+'%';
const band=p=>p>=90?['g','Strength']:p>=75?['y','Improve']:['r','Weak'];
const sum=(a,k)=>a.reduce((s,x)=>s+Number(x[k]),0), total=a=>100*sum(a,'marks_obtained')/sum(a,'total_marks');
document.head.insertAdjacentHTML('beforeend',`<style>
#rlTA#rlTA#rlTA{margin:16px 0;padding:14px;border-radius:20px;background:#fffdfa!important;border:1px solid #eadfd9;-webkit-print-color-adjust:exact}
#rlTA#rlTA#rlTA *{box-sizing:border-box;color:#342432!important;-webkit-text-fill-color:#342432!important}
#rlTA#rlTA#rlTA>h3{font:700 clamp(21px,3vw,28px)/1.2 'Cormorant Garamond',Georgia,serif;margin:14px 0 10px;padding:12px 14px;border-radius:12px;border-left:5px solid #7a55b5;background:linear-gradient(100deg,#f7edf1,#fffaf7)!important;color:#482039!important;-webkit-text-fill-color:#482039!important}
#rlTA#rlTA#rlTA>h3:first-child{margin-top:0;padding:22px 18px;border:0;border-radius:16px;background:linear-gradient(118deg,#351326 0%,#67213f 58%,#8b3d5c 82%,#9a713b 100%)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#rlTA#rlTA#rlTA>h4{font:700 20px 'Cormorant Garamond',Georgia,serif;margin:16px 0 8px;color:#4b1832!important;-webkit-text-fill-color:#4b1832!important}
#rlTA#rlTA#rlTA button{border:1px solid #d9c3cc;background:#fff!important;border-radius:99px;padding:9px 15px;margin:0 6px 6px 0;font-weight:700}
#rlTA#rlTA#rlTA button.on{background:#67213f!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
#rlTA#rlTA#rlTA .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:9px}
#rlTA#rlTA#rlTA .card{background:linear-gradient(145deg,#fff,#fff9f8)!important;border:1px solid #eadfd9;border-top:3px solid #8c3457;border-radius:12px;padding:12px;min-width:0}
#rlTA#rlTA#rlTA .card:nth-child(4n+2){border-top-color:#c59a4d}#rlTA#rlTA#rlTA .card:nth-child(4n+3){border-top-color:#4f74b3}#rlTA#rlTA#rlTA .card:nth-child(4n){border-top-color:#2f8f7a}
#rlTA#rlTA#rlTA .card b.big{display:block;font:700 26px Georgia,serif;color:#4b1832!important;-webkit-text-fill-color:#4b1832!important}
#rlTA#rlTA#rlTA .track{position:relative;height:11px;background:#eee8ea!important;border-radius:9px;margin:7px 0}
#rlTA#rlTA#rlTA .track i{display:block;height:100%;border-radius:9px}
#rlTA#rlTA#rlTA .track:after{content:"";position:absolute;left:90%;top:-3px;bottom:-3px;width:2px;background:#4b1832!important}
#rlTA#rlTA#rlTA .g{background:#2f9e68!important}#rlTA#rlTA#rlTA .y{background:#d7a43f!important}#rlTA#rlTA#rlTA .r{background:#c94f6d!important}
#rlTA#rlTA#rlTA .tag{padding:2px 9px;border-radius:9px;font-size:12px;font-weight:800;color:#fff!important;-webkit-text-fill-color:#fff!important}
#rlTA#rlTA#rlTA .cols{display:flex;align-items:flex-end;gap:6px;height:175px;overflow-x:auto}
#rlTA#rlTA#rlTA .col{flex:1 0 34px;text-align:center;font-size:11px}
#rlTA#rlTA#rlTA .col i{display:block;border-radius:6px 6px 0 0;margin:3px 4px}
#rlTA#rlTA#rlTA .wrap{overflow-x:auto}
#rlTA#rlTA#rlTA table{width:100%;border-collapse:collapse}
#rlTA#rlTA#rlTA th,#rlTA#rlTA#rlTA td{padding:8px;text-align:left;border-bottom:1px solid #eadfd9;background:#fff!important;white-space:nowrap}
#rlTA#rlTA#rlTA th{background:#193957!important;color:#fff!important;-webkit-text-fill-color:#fff!important}
@media print{#rlTA#rlTA#rlTA{display:none}}
</style>`);
const box=document.createElement('section'); box.id='rlTA'; anchor.after(box);
let all=[], type='All', owner=null;
const closed=()=>{owner=null;box.innerHTML=`<h3>📊 Test Overview Analysis</h3><p>School aur RL-33 ke saare tests, ek click mein.</p><button data-open>Analyse tests</button>`};

function analyse(list){
 const groups={};
 list.forEach(x=>(groups[(x.subject||'Other').trim()]??=[]).push(x));
 return Object.entries(groups).map(([name,l])=>{
  const full=l.filter(x=>x.total_marks>=50), use=full.length?full:l;   /* bade paper ki tulna bade paper se */
  const last=use.at(-1), prev=use.at(-2), avg=total(l), now=P(last);
  return {name,avg,last,now,change:prev?now-P(prev):null,need:Math.max(0,Math.ceil(.9*last.total_marks-last.marks_obtained))};
 }).sort((a,b)=>a.now-b.now);
}
const tip=s=>s.now>=90?'Level banaye rakho: hafte mein 1 revision aur 1 mock.':s.now>=75?'Galtiyon ki list banao, kate hue topics dobara likho aur hafte mein 2 timed test do.':'Roz 45 min: NCERT dobara, short notes, phir likhkar practice. 7 din mein re-test.';
const move=c=>c==null?'Tulna ke liye aur test chahiye':c>0?`▲ ${f(c)} badha`:c<0?`▼ ${f(-c)} kam hua`:'Koi badlav nahi';

function draw(){
 const types=['All',...new Set(all.map(x=>x.test_type))];
 const list=type==='All'?all:all.filter(x=>x.test_type===type);
 let html=`<h3>📊 Test Overview Analysis</h3><div>${types.map(t=>`<button data-type="${h(t)}" class="${t===type?'on':''}">${h(t)}</button>`).join('')}<button data-close>▲ Close</button></div>`;
 if(!list.length){box.innerHTML=html+'<p>Abhi koi test record nahi hai.</p>';return}
 /* School aur RL-33 ko alag-alag analyse karte hain */
 const kinds=[...new Set(list.map(x=>x.test_type))];
 kinds.forEach(k=>{
  const l=list.filter(x=>x.test_type===k), s=analyse(l), o=total(l), best=s.at(-1), low=s[0];
  html+=`<h3>${h(k)} · ${l.length} tests</h3><div class="grid">
<div class="card">Overall<b class="big">${f(o)}</b>${sum(l,'marks_obtained')}/${sum(l,'total_marks')}</div>
<div class="card">90%+ subjects<b class="big">${s.filter(x=>x.now>=90).length}/${s.length}</b>latest paper</div>
<div class="card">Strongest<b class="big">${f(best.now)}</b>${h(best.name)}</div>
<div class="card">Sabse kamzor<b class="big">${f(low.now)}</b>${h(low.name)}</div></div>
<h4>Test trend (purane se naye)</h4><div class="cols">${l.map(x=>`<div class="col">${Math.round(P(x))}<i class="${band(P(x))[0]}" style="height:${P(x)*1.1}px"></i>${h(String(x.subject||'').slice(0,4))}<br>${h(String(x.test_date).slice(5,10))}</div>`).join('')}</div>
<h4>Subject analysis (priority order)</h4><div class="grid">${s.map(x=>`<div class="card"><b>${h(x.name)}</b> <span class="tag ${band(x.now)[0]}">${band(x.now)[1]}</span><div class="track"><i class="${band(x.now)[0]}" style="width:${x.now}%"></i></div>Latest ${x.last.marks_obtained}/${x.last.total_marks} (${f(x.now)}) · Average ${f(x.avg)}<br>${move(x.change)}<br>${x.need?`90% ke liye +${x.need} marks`:'✅ 90% target poora'}<br>💡 ${tip(x)}</div>`).join('')}</div>`;
 });
 html+=`<h4>Saare test records</h4><div class="wrap"><table><tr><th>Date</th><th>Type</th><th>Subject</th><th>Test</th><th>Marks</th><th>%</th></tr>${[...list].reverse().map(x=>`<tr><td>${h(x.test_date)}</td><td>${h(x.test_type)}</td><td>${h(x.subject)}</td><td>${h(x.test_name)}</td><td>${h(x.marks_obtained)}/${h(x.total_marks)}</td><td>${f(P(x))}</td></tr>`).join('')}</table></div>`;
 box.innerHTML=html;
}
box.addEventListener('click',async e=>{
 const b=e.target.closest('button'); if(!b) return;
 if(b.hasAttribute('data-close')) return closed();
 if(b.dataset.type){ if(owner!==currentMember) return closed(); type=b.dataset.type; return draw(); }
 const id=currentMember; b.textContent='Loading…';
 const r=await sb.from('member_tests').select('*').eq('member_id',id).order('test_date');
 if(r.error||id!==currentMember){b.textContent='Load nahi hua, dobara try karein';return}
 all=r.data.filter(x=>Number(x.total_marks)>0); owner=id; type='All'; draw();
});
closed();
})();

/* RL-33 Test Analysis Dashboard v4 */
(()=>{
const anchor=document.getElementById('memberPrintable'); if(!anchor) return;
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P=x=>100*x.marks_obtained/x.total_marks, f=n=>n.toFixed(1)+'%';
const sum=(a,k)=>a.reduce((s,x)=>s+Number(x[k]),0), total=a=>100*sum(a,'marks_obtained')/sum(a,'total_marks');
const C={g:'#23865a',y:'#b7791f',r:'#b83b5e',m:'#67213f',gold:'#c59a4d',blue:'#4f74b3'};
const band=p=>p>=90?['g','Strong']:p>=75?['y','Improve']:['r','Needs work'];
const day=d=>{const t=new Date(String(d).slice(0,10)+'T00:00:00');return isNaN(t)?String(d??''):t.toLocaleDateString('en-GB',{day:'2-digit',month:'short'})};
const byDate=a=>[...a].sort((x,y)=>String(x.test_date).localeCompare(String(y.test_date)));
const diff=d=>d==null?'<span class="ta-d">Not enough data</span>':Math.abs(d)<.05?'<span class="ta-d">No change</span>':`<span class="ta-d ${d>0?'ta-up':'ta-down'}">${d>0?'▲':'▼'} ${Math.abs(d).toFixed(1)}</span>`;
const plan=p=>p>=90?'Keep the level: 1 revision and 1 mock test every week.':p>=75?'Make a mistake list, rewrite lost topics and take 2 timed tests a week.':'Study 45 minutes daily: revise NCERT, make short notes, practise writing. Re-test in 7 days.';

const css=`
#rlTA#rlTA#rlTA{margin:16px 0;padding:12px;border-radius:20px;background:#fffdfa!important;border:1px solid #eadfd9;font-size:14px;line-height:1.45}
#rlTA#rlTA#rlTA *{box-sizing:border-box;color:#342432!important;-webkit-text-fill-color:currentColor!important}
#rlTA#rlTA#rlTA .ta-hero{padding:18px;border-radius:16px;background:linear-gradient(118deg,#351326,#67213f 60%,#9a713b)!important}
#rlTA#rlTA#rlTA .ta-hero *{color:#fff!important}
#rlTA#rlTA#rlTA .ta-hero b{display:block;font:700 26px/1.2 'Cormorant Garamond',Georgia,serif}
#rlTA#rlTA#rlTA .ta-bar{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
#rlTA#rlTA#rlTA button{border:1px solid #d9c3cc;background:#fff!important;border-radius:99px;padding:8px 14px;font-weight:700;cursor:pointer}
#rlTA#rlTA#rlTA button.on{background:#67213f!important;border-color:#67213f;color:#fff!important}
#rlTA#rlTA#rlTA .ta-tabs{border-bottom:1px solid #eadfd9;padding-bottom:10px}
#rlTA#rlTA#rlTA .ta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:10px;margin-bottom:10px}
#rlTA#rlTA#rlTA .ta-kpis{grid-template-columns:repeat(auto-fit,minmax(135px,1fr))}
#rlTA#rlTA#rlTA .ta-card{background:#fff!important;border:1px solid #eadfd9;border-radius:14px;padding:14px;min-width:0;box-shadow:0 3px 10px #3513260d}
#rlTA#rlTA#rlTA h4{margin:0 0 8px;font:700 19px 'Cormorant Garamond',Georgia,serif;color:#4b1832!important}
#rlTA#rlTA#rlTA .ta-big{display:block;font:700 27px Georgia,serif;color:#4b1832!important}
#rlTA#rlTA#rlTA .ta-muted{color:#75666f!important;font-size:12px}
#rlTA#rlTA#rlTA .ta-scroll{overflow-x:auto}
#rlTA#rlTA#rlTA svg{display:block}
#rlTA#rlTA#rlTA .ta-row{margin:9px 0}
#rlTA#rlTA#rlTA .ta-row div{display:flex;justify-content:space-between;gap:8px}
#rlTA#rlTA#rlTA .ta-track{display:block;height:10px;background:#f0e9ec!important;border-radius:9px;overflow:hidden}
#rlTA#rlTA#rlTA .ta-track i{display:block;height:100%;border-radius:9px}
#rlTA#rlTA#rlTA .ta-d{display:inline!important;position:static!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;transform:none!important;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important;font-weight:800!important}
#rlTA#rlTA#rlTA .ta-d:before,#rlTA#rlTA#rlTA .ta-d:after{content:none!important}
#rlTA#rlTA#rlTA .ta-up{color:#23865a!important}#rlTA#rlTA#rlTA .ta-down{color:#b83b5e!important}
#rlTA#rlTA#rlTA .ta-tag{padding:2px 9px;border-radius:9px;font-size:12px;font-weight:800;color:#fff!important}
#rlTA#rlTA#rlTA .ta-next{border-left:5px solid #c59a4d;margin-bottom:10px}
#rlTA#rlTA#rlTA table{width:100%;border-collapse:collapse}
#rlTA#rlTA#rlTA th,#rlTA#rlTA#rlTA td{padding:9px;text-align:left;border-bottom:1px solid #eadfd9;white-space:nowrap}
#rlTA#rlTA#rlTA th{background:#193957!important;color:#fff!important}
#rlTA#rlTA#rlTA input[type=search]{width:100%;padding:10px;border:1px solid #d9c3cc;border-radius:10px;background:#fff!important;margin-bottom:8px}
@media print{#rlTA#rlTA#rlTA{display:none}}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style>`);
const box=document.createElement('section'); box.id='rlTA'; anchor.after(box);
let all=[], type='', tab='Overview', sub='', owner=null, preview=false;
const hero='<div class="ta-hero"><b>Test Analysis Dashboard</b><span>School and RL-33 tests are always analysed separately.</span></div>';
const closed=()=>{owner=null;box.innerHTML=hero+'<div class="ta-bar"><button data-open>Analyse tests</button></div>'};

/* Full papers (50+ marks) are compared with full papers only */
function analyse(list){
 const groups={};
 byDate(list).forEach(x=>(groups[(x.subject||'Other').trim()]??=[]).push(x));
 return Object.entries(groups).map(([name,l])=>{
  const full=l.filter(x=>x.total_marks>=50), use=full.length?full:l;
  const last=use.at(-1), old=use.slice(0,-1), now=P(last), avg=total(use);
  const best=old.length?Math.max(...old.map(P)):null;
  return {name,all:l,last,now,avg,best,vb:best==null?null:now-best,va:old.length?now-avg:null,
   need:Math.max(0,Math.ceil(.9*last.total_marks-last.marks_obtained))};
 }).sort((a,b)=>a.now-b.now);
}

/* Charts */
function line(tests,labelSubject){
 const w=Math.max(300,tests.length*52+40), x=i=>tests.length<2?w/2:40+i*(w-64)/(tests.length-1), y=v=>20+(100-v)*1.5;
 let s=`<div class="ta-scroll"><svg width="${w}" height="215" viewBox="0 0 ${w} 215" role="img" aria-label="Score trend in percent">`;
 [0,25,50,75,100].forEach(v=>s+=`<line x1="30" x2="${w-6}" y1="${y(v)}" y2="${y(v)}" stroke="#eee6e9"/><text x="2" y="${y(v)+4}" font-size="10" fill="#75666f">${v}</text>`);
 s+=`<line x1="30" x2="${w-6}" y1="${y(90)}" y2="${y(90)}" stroke="${C.g}" stroke-dasharray="5 4"/>`;
 s+=`<polyline fill="none" stroke="${C.m}" stroke-width="2.5" points="${tests.map((t,i)=>x(i)+','+y(P(t))).join(' ')}"/>`;
 tests.forEach((t,i)=>s+=`<circle cx="${x(i)}" cy="${y(P(t))}" r="5" fill="${C[band(P(t))[0]]}"><title>${h(t.subject)} ${h(t.test_name)}: ${f(P(t))}</title></circle><text x="${x(i)}" y="${y(P(t))-9}" text-anchor="middle" font-size="11" font-weight="700" fill="#342432">${Math.round(P(t))}</text><text x="${x(i)}" y="190" text-anchor="middle" font-size="10" fill="#342432">${h(day(t.test_date))}</text>${labelSubject?`<text x="${x(i)}" y="205" text-anchor="middle" font-size="10" fill="#75666f">${h(String(t.subject||'').slice(0,4))}</text>`:''}`);
 return s+'</svg></div><span class="ta-muted">Dashed line = 90% target</span>';
}
const hbar=(label,p,color,right)=>`<div class="ta-row"><div><span>${label}</span><span>${right??f(p)}</span></div><span class="ta-track"><i style="width:${Math.min(100,Math.max(0,p))}%;background:${color}!important"></i></span></div>`;
function donut(p,color){
 return `<svg width="130" height="130" viewBox="0 0 42 42" style="margin:auto" role="img" aria-label="${f(p)}"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#f0e9ec" stroke-width="6"/><circle cx="21" cy="21" r="15.9" fill="none" stroke="${color}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="25"/><text x="21" y="23" text-anchor="middle" font-size="7" font-weight="700" fill="#342432">${Math.round(p)}%</text></svg>`;
}
const kpi=(label,value,note)=>`<div class="ta-card">${label}<b class="ta-big">${value}</b><span class="ta-muted">${note}</span></div>`;

/* Views */
function overview(l,s){
 const low=s[0], top=s.at(-1), counts=['g','y','r'].map(k=>s.filter(x=>band(x.now)[0]===k).length);
 return `<div class="ta-grid ta-kpis">${kpi('Overall score',f(total(l)),sum(l,'marks_obtained')+'/'+sum(l,'total_marks')+' marks')}${kpi('Tests taken',l.length,s.length+' subjects')}${kpi('Strongest',f(top.now),h(top.name))}${kpi('Needs attention',f(low.now),h(low.name))}</div>
<div class="ta-card ta-next"><h4>Next action</h4>${low.need?`<b>${h(low.name)}</b>: ${low.need} more mark${low.need>1?'s':''} to reach 90%. ${plan(low.now)}`:'Every subject is at 90% or above. Keep revising weekly.'}</div>
<div class="ta-card" style="margin-bottom:10px"><h4>Score trend (all tests)</h4>${line(byDate(l),true)}</div>
<div class="ta-grid"><div class="ta-card"><h4>Latest score by subject</h4>${s.map(x=>hbar(h(x.name),x.now,C[band(x.now)[0]])).join('')}</div>
<div class="ta-card"><h4>Subject status</h4>${['Strong (90+)','Improve (75–89)','Needs work (below 75)'].map((t,i)=>hbar(t,100*counts[i]/s.length,C[['g','y','r'][i]],counts[i])).join('')}</div></div>`;
}
function subjects(l,s){
 const x=s.find(v=>v.name===sub)||s[0]; sub=x.name; const [k,t]=band(x.now);
 return `<div class="ta-bar">${s.map(v=>`<button data-sub="${h(v.name)}" class="${v.name===sub?'on':''}">${h(v.name)}</button>`).join('')}</div>
<div class="ta-grid"><div class="ta-card"><h4>${h(x.name)} <span class="ta-tag" style="background:${C[k]}!important">${t}</span></h4>${donut(x.now,C[k])}<p>Latest: <b>${x.last.marks_obtained}/${x.last.total_marks}</b> on ${h(day(x.last.test_date))}<br>vs Previous best: ${diff(x.vb)}<br>vs Subject average: ${diff(x.va)}<br>vs Overall score: ${diff(x.now-total(l))}</p></div>
<div class="ta-card"><h4>Comparison</h4>${hbar('Latest',x.now,C.m)}${x.best==null?'':hbar('Previous best',x.best,C.gold)}${hbar('Subject average',x.avg,C.blue)}${hbar('Overall score',total(l),'#8a7b84')}<h4 style="margin-top:14px">Marks in latest test</h4>${hbar('Scored',x.now,C.g,x.last.marks_obtained)}${hbar('Lost',100-x.now,C.r,x.last.total_marks-x.last.marks_obtained)}</div></div>
<div class="ta-card" style="margin-bottom:10px"><h4>${h(x.name)} score history</h4>${line(x.all)}${x.all.some(t=>t.total_marks<50)?'<div class="ta-muted">Comparisons use papers of 50+ marks only; smaller tests appear in this chart.</div>':''}</div>
<div class="ta-card ta-next"><h4>Study plan</h4>${x.need?x.need+(x.need>1?' more marks':' more mark')+' to reach 90%. ':'90% target achieved. '}${plan(x.now)}</div>`;
}
function report(l,s){
 const items=(a,fn,none)=>a.length?'<ul>'+a.map(x=>'<li>'+fn(x)+'</li>').join('')+'</ul>':`<p class="ta-muted">${none}</p>`;
 const card=(title,body)=>`<div class="ta-card"><h4>${title}</h4>${body}</div>`;
 const up=s.filter(x=>x.vb>0), down=s.filter(x=>x.vb<0), one=s.filter(x=>x.best==null), weak=s.filter(x=>x.now<90), good=s.filter(x=>x.now>=90);
 return `<div class="ta-card ta-next"><h4>Conclusion</h4>Overall score is <b>${f(total(l))}</b>. ${good.length} of ${s.length} subjects are at 90% or above. ${weak.length?`First priority is <b>${h(weak[0].name)}</b> (${f(weak[0].now)}).`:'Focus on keeping this level.'}</div>
<div class="ta-grid">${card('Strengths',items(good.reverse(),x=>`${h(x.name)}: ${f(x.now)}`,'No subject at 90% yet.'))}
${card('Where you are lacking',items(weak,x=>`${h(x.name)}: ${x.need} mark${x.need>1?'s':''} short of 90%`,'No gaps.'))}
${card('Improved',items(up,x=>`${h(x.name)}: ${diff(x.vb)} above previous best`,'No new personal best.'))}
${card('Dropped',items(down,x=>`${h(x.name)}: ${diff(x.vb)} below previous best`,'No drop.'))}</div>
${card('Action plan',items(weak,x=>`<b>${h(x.name)}</b>: ${plan(x.now)}`,plan(100)))}
${one.length?`<p class="ta-muted">Only one comparable test so far: ${one.map(x=>h(x.name)).join(', ')}.</p>`:''}`;
}
const table=l=>`<div class="ta-scroll"><table><tr><th>Date</th><th>Type</th><th>Subject</th><th>Test</th><th>Marks</th><th>Score</th></tr>${byDate(l).reverse().map(x=>`<tr><td>${h(day(x.test_date))} ${h(String(x.test_date).slice(0,4))}</td><td>${h(x.test_type)}</td><td>${h(x.subject)}</td><td>${h(x.test_name)}</td><td>${h(x.marks_obtained)}/${h(x.total_marks)}</td><td>${f(P(x))}</td></tr>`).join('')}</table></div>`;
const records=l=>`<div class="ta-card"><h4>All test records</h4><input type="search" placeholder="Search subject, test or date" aria-label="Search records">${table(l)}<div class="ta-bar"><button data-csv>Download CSV</button><button data-upload>Preview a CSV file</button><input type="file" accept=".csv" hidden></div><div class="ta-muted">CSV columns: test_date, test_type, subject, test_name, marks_obtained, total_marks. Preview only, nothing is saved to the database.</div></div>`;

const pick=()=>all;
const kinds=l=>[...new Set(l.map(x=>x.test_type))];
function draw(){
 const list=pick(), types=kinds(all);
 if(!types.includes(type)) type=types[0];
 const btn=(a,attr,cur)=>a.map(t=>`<button data-${attr}="${h(t)}" class="${t===cur?'on':''}">${h(t)}</button>`).join('');
 let body='';
 if(!list.length) body='<p>No test records yet.</p>';
 else{
  /* One test type at a time: School and RL-33 are never mixed */
  const k=type, l=list.filter(x=>x.test_type===k), s=analyse(l);
  if(tab==='Records') body=records(list);
  else body=`<h4>${h(k)} · ${l.length} tests</h4>`+{Overview:overview,Subjects:subjects,Report:report}[tab](l,s);
 }
 box.innerHTML=hero+`<div class="ta-bar">${btn(types,'type',type)}</div><div class="ta-bar ta-tabs">${btn(['Overview','Subjects','Report','Records'],'tab',tab)}</div>${preview?'<p class="ta-card ta-next">Showing the uploaded CSV preview. Close to return to your saved records.</p>':''}${body}<div class="ta-bar"><button data-print>Print / Save PDF</button><button data-close>Close</button></div>`;
 box.querySelectorAll('.ta-scroll').forEach(e=>{if(e.querySelector('svg'))e.scrollLeft=e.scrollWidth});
}

function download(){
 const keys=['test_date','test_type','subject','test_name','marks_obtained','total_marks'];
 const cell=v=>{let s=String(v??''); if(/^[=+\-@]/.test(s)) s="'"+s; return '"'+s.replace(/"/g,'""')+'"'};
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\ufeff'+[keys.join(','),...pick().map(x=>keys.map(k=>cell(x[k])).join(','))].join('\n')],{type:'text/csv'}));
 a.download='rl33-test-records.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function parseCSV(text){
 const rows=[[]]; let v='',q=false; text=text.replace(/^\ufeff/,'');
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){v+='"';i++}else q=false}else v+=c}
  else if(c==='"')q=true; else if(c===','){rows.at(-1).push(v);v=''} else if(c==='\n'){rows.at(-1).push(v);v='';rows.push([])} else if(c!=='\r')v+=c;
 }
 rows.at(-1).push(v);
 const head=rows.shift().map(s=>s.trim().toLowerCase());
 return rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,(r[i]??'').trim()])))
  .map(x=>({...x,test_type:x.test_type||'School Test',marks_obtained:Number(x.marks_obtained),total_marks:Number(x.total_marks)}))
  .filter(x=>x.subject&&x.total_marks>0&&x.marks_obtained>=0&&x.marks_obtained<=x.total_marks);
}
function print(){
 const w=window.open('','_blank'); if(!w){alert('Please allow pop-ups to print the report.');return}
 const list=pick();
 const parts=kinds(list).map(k=>{const l=list.filter(x=>x.test_type===k),s=analyse(l);return `<h2>${h(k)}</h2>`+overview(l,s)+report(l,s)}).join('');
 w.document.write(`<!doctype html><meta charset="utf-8"><title>RL-33 Test Report</title><style>${css.replace(/@media print\{.*\}\}/,'')}body{font-family:Arial,sans-serif;margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.card{break-inside:avoid}</style><section id="rlTA">${hero}${parts}<div class="ta-card"><h4>All test records</h4>${table(list)}</div></section>`);
 w.document.close(); setTimeout(()=>{w.focus();w.print()},300);
}

box.addEventListener('input',e=>{
 if(e.target.type!=='search') return;
 const q=e.target.value.toLowerCase();
 box.querySelectorAll('tr').forEach((r,i)=>r.hidden=i>0&&!r.textContent.toLowerCase().includes(q));
});
box.addEventListener('change',async e=>{
 if(e.target.type!=='file'||!e.target.files[0]) return;
 const rows=parseCSV(await e.target.files[0].text());
 if(!rows.length){alert('No valid rows found. Check the column names.');return}
 if(owner!==currentMember) return closed();
 all=rows; type=''; preview=true; draw();
});
box.addEventListener('click',async e=>{
 const b=e.target.closest('button'); if(!b) return;
 if(b.hasAttribute('data-close')) return closed();
 if(b.hasAttribute('data-open')){
  const id=currentMember; b.textContent='Loading…';
  const r=await sb.from('member_tests').select('*').eq('member_id',id).order('test_date');
  if(r.error||id!==currentMember){b.textContent='Could not load. Tap to retry';return}
  all=r.data.filter(x=>Number(x.total_marks)>0); owner=id; type=''; tab='Overview'; sub=''; preview=false; return draw();
 }
 if(owner!==currentMember) return closed();
 if(b.dataset.type) type=b.dataset.type;
 else if(b.dataset.tab) tab=b.dataset.tab;
 else if(b.dataset.sub) sub=b.dataset.sub;
 else if(b.hasAttribute('data-csv')) return download();
 else if(b.hasAttribute('data-upload')) return box.querySelector('input[type=file]').click();
 else if(b.hasAttribute('data-print')) return print();
 draw();
});
closed();
})();

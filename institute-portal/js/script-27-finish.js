/* Finishing: admin menu button, class dropdown, mobile par table ko card banana */
(function(){
const $id=i=>document.getElementById(i);
const CLASSES=['Nursery','LKG','UKG',...Array.from({length:12},(_,i)=>'Class '+(i+1))];
function classSelect(){
 const old=$id('stClass');if(!old||old.tagName==='SELECT')return;
 const s=document.createElement('select');s.id='stClass';s.className='field';s.required=old.required;
 s.innerHTML='<option value="">Class chunein</option>'+CLASSES.map(c=>`<option>${c}</option>`).join('');
 old.replaceWith(s);
}
function instituteButton(){
 const nav=document.querySelector('#adminApp .nav');if(!nav||$id('navInstituteControl'))return;
 const after=nav.querySelector('[data-page="institute"]');if(!after)return;
 const b=document.createElement('button');b.type='button';b.id='navInstituteControl';b.className='nav-student';b.textContent='Homework & Timetable';
 b.onclick=()=>{window.setAdminDrawer?.(false);document.querySelector('#imHome button')?.click()};
 after.after(b);
}
/* quick access: student aur member alag */
function splitTiles(){
 const grid=document.querySelector('#page-home .quick-grid');if(!grid||grid.dataset.split)return;
 const member=/'(members|reviews|missions|membertests|memberreports)'|rl33CaptainIntelligence/, common=/'notices'/;
 const tiles=[...grid.children], pick=fn=>tiles.filter(t=>fn(t.getAttribute('onclick')||''));
 const groups=[['Student Section',pick(c=>!member.test(c)&&!common.test(c))],['Member Section',pick(c=>member.test(c))],['Common',pick(c=>common.test(c))]];
 grid.dataset.split='1';
 groups.forEach(([title,list])=>{const h=document.createElement('h3');h.className='sx-group';h.textContent=title;grid.append(h,...list)});
}
function labelTables(){
 document.querySelectorAll('table.rc, table.rl-branch-table').forEach(t=>{
  if(t.closest('#rcCard'))return;
  const heads=[...t.querySelectorAll('th')].map(h=>h.textContent.trim());
  if(heads[0]==='Detail'){t.classList.add('sx-pair');return}
  t.querySelectorAll('tr').forEach(r=>[...r.children].forEach((c,i)=>{if(c.tagName==='TD'&&c.colSpan===1&&!c.dataset.label&&heads[i])c.dataset.label=heads[i]}));
 });
}
/* naya student: ID apne aap (RLS03, RLS04 ...) */
let idOpen=false;
async function autoId(){
 const m=$id('studentModal'),f=$id('stId');if(!m||!f)return;
 const open=m.classList.contains('show');if(open===idOpen)return;idOpen=open;if(!open)return;
 f.value='';f.readOnly=true;f.placeholder='ID ban rahi hai...';
 const r=await sb.rpc('rl_next_student_id');
 if(!r.error&&typeof r.data==='string')f.value=r.data;
 else{f.readOnly=false;f.placeholder='ID likhein (NEXT_ID.sql run nahi hua)'}
}
if($id('studentModal'))new MutationObserver(autoId).observe($id('studentModal'),{attributes:true,attributeFilter:['class']});
function run(){classSelect();instituteButton();splitTiles();labelTables()}
let wait=0;new MutationObserver(()=>{clearTimeout(wait);wait=setTimeout(run,60)}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('load',run);run();
})();

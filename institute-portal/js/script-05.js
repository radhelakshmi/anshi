
/* RL-33 Royal Edition quick-access dock. Navigation only targets existing screens/anchors. */
(()=>{
 const configs=[
  {root:'adminApp',label:'Captain Quick Access',items:[
   ['Overview','page','home'],['Members','page','members'],['Assign Targets','page','missions'],
   ['Daily Reviews','page','reviews'],['Missions','page','missions'],['Member Tests','page','membertests'],
   ['Notices & Events','page','notices'],['Performance Reports','page','memberreports'],['Institute','page','institute']
  ]},
  {root:'memberPortal',label:'Member Quick Access',items:[
   ['My Overview','anchor','memberOverview'],['Active Missions','anchor','memberMissionsSection'],
   ['Study Execution','anchor','rlStudyHub'],['Today’s Targets','anchor','memberTargetsSection'],
   ['Daily Report','anchor','memberReviewSection'],['Performance','anchor','memberAveragePanel'],
   ['Progress Reports','anchor','memberReportsSection'],['Digital ID Card','idcard',''],['Announcements','anchor','memberEvents']
  ]},
  {root:'studentPortal',label:'Student Quick Access',items:[
   ['Overview','anchor','studentOverview'],['My Performance','anchor','studentStats'],
   ['My Tests','anchor','studentTests'],['Attendance','anchor','studentAttendance'],
   ['Fee History','anchor','studentFees'],['My Report','anchor','studentReportPanel'],['Contact','anchor','studentContact']
  ]}
 ];
 configs.forEach(cfg=>{
  const root=document.getElementById(cfg.root);if(!root||root.querySelector('.rl-quick-dock'))return;
  const dock=document.createElement('div');dock.className='rl-quick-dock';
  const toggle=document.createElement('button');toggle.type='button';toggle.className='rl-quick-toggle';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label',cfg.label);toggle.innerHTML='<span aria-hidden="true">✦</span><b>Quick Access</b>';
  const menu=document.createElement('div');menu.className='rl-quick-menu';menu.hidden=true;menu.setAttribute('aria-label',cfg.label);
  cfg.items.forEach(([label,kind,value])=>{
   const b=document.createElement('button');b.type='button';b.className='rl-quick-action';b.textContent=label;b.dataset.kind=kind;b.dataset.value=value;menu.appendChild(b);
  });
  dock.append(toggle,menu);root.appendChild(dock);
  const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false')};
  toggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)menu.querySelector('button')?.focus()});
  menu.addEventListener('click',e=>{
   const b=e.target.closest('button[data-kind]');if(!b)return;
   if(b.dataset.kind==='page'&&typeof window.showPage==='function')window.showPage(b.dataset.value);
   if(b.dataset.kind==='anchor'){
    const target=document.getElementById(b.dataset.value);
    if(target)target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    else if(b.dataset.value==='rlStudyHub')document.getElementById('memberTargetsSection')?.scrollIntoView({behavior:'smooth',block:'start'});
   }
   if(b.dataset.kind==='idcard'&&typeof window.openMemberCard==='function')window.openMemberCard();
   close();toggle.focus();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus()}});
  document.addEventListener('click',e=>{if(!dock.contains(e.target))close()});
 });
})();

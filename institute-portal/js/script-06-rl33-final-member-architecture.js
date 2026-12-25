
(function(){
  function el(tag,cls,id){const n=document.createElement(tag);if(cls)n.className=cls;if(id)n.id=id;return n;}
  function branch(id,num,title,desc){
    const section=el('section','member-branch',id);
    const head=el('div','member-branch-head');
    const left=el('div','');const kicker=el('small','');kicker.textContent='RL-33 · MEMBER WORKSPACE · BRANCH '+num;
    const heading=el('h2','');heading.textContent=title;const para=el('p','');para.textContent=desc;
    left.append(kicker,heading,para);const index=el('div','member-branch-index');index.textContent=num;
    head.append(left,index);section.append(head);return section;
  }
  function organiseMember(){
    const portal=document.getElementById('memberPortal');
    const wrap=portal&&portal.querySelector('.portal-wrap');
    if(!wrap||wrap.dataset.organised==='yes')return;
    const get=id=>document.getElementById(id);
    const home=branch('member-home-branch','01','Homepage','Your personal welcome, mission snapshot and quick access to every member service.');
    const personal=branch('member-personal-branch','02','Personal Information','Your official member identity, personal details and digital ID card.');
    const mission=branch('member-mission-branch','03','Mission Centre','Active missions, academic and character progress, and today’s assigned targets.');
    const exam=branch('member-examination-branch','04','Academic Centre & Date Sheet','Your personalised board, school and RL-33 examination schedules and date sheets.');
    const events=branch('member-events-branch','05','Events & Notices','Official announcements, event details, dates and member notices.');
    const daily=branch('member-dailyreports-branch','06','Study Progression','Assigned targets, planned duration, study timer, session history and daily report submission.');
    const intelligence=branch('member-command-branch','07','Personal Command Centre','Personal goals, daily briefing, progress insights, achievements, weekly reflection and dashboard preferences.');
    const ranking=branch('member-ranking-branch','08','RL-33 Ranking','Aaj, hafta, mahina aur all-time competition ranking.');
    const reports=branch('member-reportcard-branch','09','Progress Report','Academic progress, character and routine progress, performance graphs and approved reports.');
    const contact=branch('member-contact-branch','10','Official Contact','Official RL-33 support and communication details.');

    const overview=get('memberOverview'),record=get('memberRecord'),examCentre=get('memberExamCentre');
    const average=get('memberAveragePanel'),missions=get('memberMissionsSection'),targets=get('memberTargetsSection');
    const review=get('memberReviewSection'),memberReports=get('memberReportsSection'),contactCard=get('memberContact');
    const eventsCard=get('memberEvents'),pi=get('memberPersonalIntelligence');
    const progressGrid=wrap.querySelector('.member-progress-grid');
    const targetGrid=targets&&targets.closest('.grid2');
    const notices=get('memberNotices'),noticeCard=notices&&notices.closest('.card');
    const recentGrid=wrap.querySelector(':scope > .grid2:last-of-type');

    if(overview)home.append(overview);
    if(record)personal.append(record);
    if(missions)mission.append(missions);
    if(examCentre){
      const examTitle=examCentre.querySelector('.rl-centre-heading h2');
      const examDesc=examCentre.querySelector('.rl-centre-heading p');
      if(examTitle)examTitle.textContent='Academic & Examination Centre';
      if(examDesc)examDesc.textContent='Personalised board, school and RL-33 examination schedules, countdowns and date sheets.';
      exam.append(examCentre);
    }
    if(eventsCard)events.append(eventsCard);
    if(noticeCard)events.append(noticeCard);
    if(targets)daily.append(targets);
    if(targetGrid&&targetGrid!==recentGrid)targetGrid.remove();
    if(review)daily.append(review);
    if(recentGrid){
      recentGrid.classList.add('member-daily-history-grid');
      recentGrid.querySelectorAll(':scope > .card').forEach(c=>c.classList.add('member-daily-history-card'));
      daily.append(recentGrid);
    }
    if(pi)intelligence.append(pi);
    if(progressGrid)reports.append(progressGrid);
    if(average)reports.append(average);
    if(memberReports)reports.append(memberReports);
    if(contactCard)contact.append(contactCard);

    [home,personal,mission,exam,events,daily,intelligence,ranking,reports,contact].forEach(b=>wrap.append(b));
    wrap.dataset.organised='yes';

    const drawer=get('memberDrawer');
    if(drawer){
      const links=[
        ['#member-home-branch','01 · Homepage'],
        ['#member-personal-branch','02 · Personal Information'],
        ['#member-mission-branch','03 · Mission Centre'],
        ['#member-examination-branch','04 · Academic Centre & Date Sheet'],
        ['#member-events-branch','05 · Events & Notices'],
        ['#member-dailyreports-branch','06 · Study Progression'],
        ['#member-command-branch','07 · Personal Command Centre'],
        ['#member-ranking-branch','08 · RL-33 Ranking'],
        ['#member-reportcard-branch','09 · Progress Report'],
        ['#member-contact-branch','10 · Official Contact']
      ];
      drawer.querySelectorAll('a[data-drawer-link="memberDrawer"]').forEach(a=>a.remove());
      links.forEach(([href,label])=>{const a=document.createElement('a');a.href=href;a.textContent=label;a.setAttribute('data-drawer-link','memberDrawer');drawer.append(a);});
    }
  }
  function organiseAdminNav(){
    const nav=document.querySelector('#adminApp .nav');
    if(!nav||nav.dataset.organised==='yes')return;
    const buttons={};nav.querySelectorAll('button[data-page]').forEach(b=>buttons[b.dataset.page]=b);
    const groups=[
      ['MAIN WORKSPACE',['home'],'main'],
      ['STUDENT SECTION · RL-INSTITUTE',['institute','students','attendance','fees','studenttests','studentreports'],'student'],
      ['MEMBER SECTION · RL-33',['members','missions','reviews','accountability','membertests','memberreports','cbsebranch','schoolbranch','rlexambranch'],'member'],
      ['COMMON · EVENTS & NOTICES',['eventbranch','notices'],'common']
    ];
    nav.innerHTML='';
    groups.forEach((group,i)=>{
      if(i)nav.append(document.createElement('hr'));
      const label=document.createElement('span');label.className='nav-group-label nav-'+group[2];label.textContent=group[0];nav.append(label);
      group[1].forEach(key=>{if(buttons[key]){buttons[key].classList.add('nav-'+group[2]);nav.append(buttons[key]);}});
    });
    nav.dataset.organised='yes';
  }
  function setMulticolourGraphs(){
    const palettes=['linear-gradient(90deg,#6877c8,#a6afea)','linear-gradient(90deg,#2f907a,#8ad0b2)','linear-gradient(90deg,#c35f86,#edb4c9)','linear-gradient(90deg,#bf8b35,#e9ca7a)','linear-gradient(90deg,#4387b7,#9bd1e9)','linear-gradient(90deg,#986ab3,#d1a9e2)'];
    document.querySelectorAll('.rl-report-chart .rl-chart-row').forEach((row,i)=>{const fill=row.querySelector('.rl-chart-fill');if(fill)fill.style.background=palettes[i%palettes.length];});
  }
  function run(){
    organiseMember();organiseAdminNav();setMulticolourGraphs();
    const drawer=document.getElementById('memberDrawer');
    if(drawer&&!drawer.dataset.scrollspy){
      drawer.dataset.scrollspy='yes';
      drawer.addEventListener('click',e=>{
        const a=e.target.closest('a[href^="#member-"]');if(!a)return;
        drawer.classList.remove('open');
        document.querySelectorAll('[data-drawer="memberDrawer"]').forEach(x=>x.setAttribute('aria-expanded','false'));
        const target=document.querySelector(a.getAttribute('href'));
        if(target)setTimeout(()=>target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'}),30);
      });
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  const observer=new MutationObserver(()=>{const portal=document.getElementById('memberPortal');if(portal&&!portal.classList.contains('hidden'))run();});
  observer.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('load',run);
})();

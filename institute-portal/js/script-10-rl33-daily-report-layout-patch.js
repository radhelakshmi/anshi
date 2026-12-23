
(function(){
  function makeBox(title, cls){
    const box=document.createElement('section');
    box.className='rl-daily-box '+cls;
    const h=document.createElement('h4');h.textContent=title;box.appendChild(h);
    return box;
  }
  function buildDailyBoxes(){
    const form=document.getElementById('dailyForm');
    if(!form || form.dataset.rlBoxesBuilt==='yes') return false;
    const sourceGrid=form.querySelector('.grid2');
    const targetHost=form.querySelector('#rlDailyTargetList');
    if(!sourceGrid || !targetHost) return false;

    const routine=makeBox('01 · Study & Routine Checks','rl-daily-routine-box');
    const targets=makeBox('02 · Study Target Box','rl-daily-target-box');
    const sessions=makeBox('03 · Automatic Study Session Summary','rl-daily-session-box');
    const reflection=makeBox('04 · Responsibility & Daily Reflection','rl-daily-reflection-box');

    const pick=(id)=>document.getElementById(id);
    ['rRevision','rEnglish','rScreen'].forEach(id=>{
      const el=pick(id); if(!el)return;
      const wrapper=el.closest('.grid2 > div')||el.parentElement;
      if(wrapper && form.contains(wrapper)) routine.appendChild(wrapper);
    });
    const hiddenBucket=document.createElement('div');
    hiddenBucket.className='rl-daily-hidden-fields';
    hiddenBucket.hidden=true;
    ['rTargetsDone','rStudy','rS1','rS2','rS3'].forEach(id=>{
      const el=pick(id); if(!el)return;
      const wrapper=el.closest('.grid2 > div')||el.closest('.grid3 > label')||el.parentElement;
      if(wrapper && form.contains(wrapper)) hiddenBucket.appendChild(wrapper);
    });
    targets.appendChild(targetHost);

    const summary=targetHost.querySelector('#rlDailySessionSummary');
    if(summary) sessions.appendChild(summary);
    const rows=targetHost.querySelector('#rlDailyTargetRows');
    if(rows) targets.appendChild(rows);
    const targetTitle=targetHost.querySelector('h4');
    if(targetTitle) targetTitle.remove();
    const targetIntro=targetHost.querySelector('p');
    if(targetIntro) targets.appendChild(targetIntro);
    targetHost.appendChild(hiddenBucket);

    ['rBetter'].forEach(id=>{
      const el=pick(id);if(!el)return;
      const wrapper=el.closest('.grid2 > div')||el.parentElement;
      if(wrapper && form.contains(wrapper)) reflection.appendChild(wrapper);
    });
    const noteLabel=[...form.children].find(x=>x.tagName==='LABEL' && /Better work.*responsibility note/i.test(x.textContent));
    const note=pick('rBetterNote');
    const reflectionLabel=[...form.children].find(x=>x.tagName==='LABEL' && /Daily reflection/i.test(x.textContent));
    const reflectionField=pick('rReflection');
    [noteLabel,note,reflectionLabel,reflectionField].forEach(node=>{if(node && form.contains(node))reflection.appendChild(node);});

    form.insertBefore(routine,form.firstChild);
    form.insertBefore(targets,routine.nextSibling);
    form.insertBefore(sessions,targets.nextSibling);
    form.insertBefore(reflection,sessions.nextSibling);
    if(sourceGrid && sourceGrid.querySelectorAll(':scope > div').length===0) sourceGrid.remove();
    form.dataset.rlBoxesBuilt='yes';
    return true;
  }
  function tableSummary(){
    const box=document.getElementById('rlDailySessionSummary');
    if(!box || box.querySelector('table'))return;
    const raw=box.textContent||'';
    const vals={
      started:(raw.match(/Sessions started:\s*(\d+)/i)||[])[1],
      completed:(raw.match(/Qualified\s*\/\s*completed:\s*(\d+)/i)||[])[1],
      incomplete:(raw.match(/Incomplete:\s*(\d+)/i)||[])[1],
      active:(raw.match(/Active:\s*(\d+)/i)||[])[1]
    };
    if(!Object.values(vals).some(v=>v!==undefined))return;
    const title=document.createElement('strong');title.textContent='Automatic Study Session Summary';
    const table=document.createElement('table');
    table.innerHTML='<thead><tr><th>Sessions started</th><th>Qualified / completed</th><th>Incomplete</th><th>Active</th></tr></thead><tbody><tr><td>'+ (vals.started??'0') +'</td><td>'+(vals.completed??'0')+'</td><td>'+(vals.incomplete??'0')+'</td><td>'+(vals.active??'0')+'</td></tr></tbody>';
    const note=document.createElement('small');note.textContent='Only timer records are counted. No manual session-count entry is required.';
    box.replaceChildren(title,table,note);
  }
  function run(){
    buildDailyBoxes();
    tableSummary();
    const summary=document.getElementById('rlDailySessionSummary');
    if(summary && !summary.dataset.rlObserver){
      summary.dataset.rlObserver='yes';
      new MutationObserver(()=>tableSummary()).observe(summary,{childList:true,subtree:true,characterData:true});
    }
  }
  let tries=0;
  const timer=setInterval(()=>{run();tries++;if(document.getElementById('dailyForm')?.dataset.rlBoxesBuilt==='yes'||tries>80)clearInterval(timer);},250);
  document.addEventListener('DOMContentLoaded',run);
  window.addEventListener('load',run);
})();


(function(){
 let undo=[];
 function reset(){undo.forEach(f=>f());undo=[];document.body.classList.remove('rlx-print');document.querySelectorAll('.rlx-chain,.rlx-target').forEach(e=>e.classList.remove('rlx-chain','rlx-target'))}
 function printOnly(t){
  reset();t.classList.add('rlx-target');
  for(let e=t.parentElement;e&&e!==document.documentElement;e=e.parentElement)e.classList.add('rlx-chain');
  document.body.classList.add('rlx-print');
  t.querySelectorAll('details:not([open])').forEach(d=>{d.open=true;undo.push(()=>d.open=false)});
  t.querySelectorAll('.rlc-closed').forEach(s=>{s.classList.remove('rlc-closed');undo.push(()=>s.classList.add('rlc-closed'))});
  setTimeout(()=>{window.print();setTimeout(()=>document.addEventListener('click',reset,{once:true}),3000)},150);
 }
 window.printMemberProgress=function(){const t=document.getElementById('memberPrintable');if(!t||!t.innerHTML.trim())return toast('Generate the Progress Report first');printOnly(t)};
 window.printRl33Dossier=function(mode){const t=document.getElementById(mode==='admin'?'rl33AdminDossierPaper':'rl33MemberDossierPaper');if(!t||!t.innerHTML.trim())return toast('Generate the report first');printOnly(t)};

 const gate=document.getElementById('loginGate');if(!gate)return;
 const h=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date()));
 const hi=h<12?'Good Morning':h<17?'Good Afternoon':'Good Evening';
 loginRoleCopy.admin.title=hi+', Captain.';loginRoleCopy.student.title=hi+', Scholar.';loginRoleCopy.member.title=hi+', Member.';
 const title=document.getElementById('loginRoleTitle');title.textContent=loginRoleCopy[role].title;
 gate.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>{title.classList.remove('rl-fade');void title.offsetWidth;title.classList.add('rl-fade')}));
 const clock=gate.querySelector('.rl33-login-clock');
 if(clock){const day=Math.floor((Date.now()+19800000-Date.UTC(2024,10,15))/86400000)+1;clock.insertAdjacentHTML('afterend','<div class="rl-live"><i></i>LIVE · Day '+day+' of the RL-33 journey</div>')}
 const logo=gate.querySelector('.login-brand img');
 if(logo){const w=document.createElement('span');w.className='rl-ring';logo.before(w);w.append(logo)}
 for(let i=0;i<16;i++){const p=document.createElement('span');p.className='rl-petal';p.style.cssText=`left:${(i*6.4)%100}%;animation-duration:${9+i%6*2}s;animation-delay:-${i*1.3}s`;gate.append(p)}
 const msg=document.getElementById('loginMsg'),form=document.getElementById('loginForm');
 new MutationObserver(()=>form.classList.toggle('rl-busy',msg.textContent.startsWith('Signing'))).observe(msg,{childList:true,characterData:true,subtree:true});
})();

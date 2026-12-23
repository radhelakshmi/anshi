
(function(){
 const gate=document.getElementById('loginGate');if(!gate)return;
 const $g=id=>document.getElementById(id),card=gate.querySelector('.login-card'),form=$g('loginForm');
 const roles={
  admin:['👑','Captain','Lead with Wisdom, Guide with Grace.','#7a2448','#fbe3ea','captain'],
  student:['📚','Student','Learn Today, Achieve Tomorrow.','#a62f66','#fde0ee','student'],
  member:['🌸','Member','Together We Shine.','#6a4a9c','#ece2fa','member']};
 gate.querySelectorAll('[data-role]').forEach(b=>{const r=roles[b.dataset.role];if(!r)return;
  b.style.setProperty('--accent',r[3]);b.style.setProperty('--tint',r[4]);
  b.innerHTML=`<span class="pr-face">${r[0]}<img alt="" src="assets/images/role-${r[5]}.png" onerror="this.remove()"></span><span class="pr-name">${r[1]}</span><span class="pr-msg">${r[2]}</span>`;
  loginRoleCopy[b.dataset.role].subtitle=r[2];});
 const box=document.createElement('div');box.className='pr-card';form.before(box);
 box.append(form,$g('loginMsg'));const back=gate.querySelector('.login-back-link');if(back)box.append(back);
 const row=document.createElement('div');row.className='pr-row';
 row.innerHTML='<label><input type="checkbox" id="prRemember"> Remember my ID</label><a target="_blank" rel="noopener" href="https://wa.me/919625706356?text=RL-33%20Portal%3A%20I%20forgot%20my%20password.">Forgot password?</a>';
 form.querySelector('.login-password-wrap').after(row);
 const submit=[...form.querySelectorAll('button')].find(b=>b.id!=='toggleLoginPassword');if(submit)submit.textContent='👑 Royal Sign In';
 const key=()=>'rl33-id-'+role,remember=$g('prRemember');
 const fill=()=>{let v='';try{v=localStorage.getItem(key())||''}catch(e){}$g('loginId').value=v;remember.checked=!!v};
 gate.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>{$g('loginPassword').value='';fill()}));
 form.addEventListener('submit',()=>{try{remember.checked?localStorage.setItem(key(),$g('loginId').value.trim()):localStorage.removeItem(key())}catch(e){}});
 function greet(){
  const h=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Kolkata'}).format(new Date()));
  const g=h>=5&&h<12?'Good Morning':h>=12&&h<17?'Good Afternoon':h>=17&&h<21?'Good Evening':'Good Night';
  loginRoleCopy.admin.title=g+', Captain.';loginRoleCopy.student.title=g+', Scholar.';loginRoleCopy.member.title=g+', Member.';
  $g('loginRoleTitle').textContent=loginRoleCopy[role].title;$g('loginRoleSubtitle').textContent=loginRoleCopy[role].subtitle;}
 greet();setInterval(greet,60000);fill();
 const foot=card.querySelector('.login-footer');
 if(foot){foot.innerHTML='RL-33 • BUILT ON DISCIPLINE<br>DREAM BIGGER • ACHIEVE TOGETHER<br>ESTABLISHED 2024';card.append(foot)}
})();

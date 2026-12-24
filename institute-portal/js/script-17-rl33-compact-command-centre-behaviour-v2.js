
(function(){
  const root=document.getElementById('memberPortal'); if(!root) return;
  const scoreColour=p=>p>=90?'#16845f':p>=80?'#168f9b':p>=60?'#bd8a22':p>=40?'#d87932':'#c34d70';
  function decoratePiCards(){
    root.querySelectorAll('#memberPersonalIntelligence .rl33-pi-card').forEach((card)=>{
      if(card.dataset.compactReady==='1') return;
      const heading=card.querySelector(':scope > h3'); if(!heading) return;
      const row=document.createElement('div'); row.className='rl33-pi-toggle-row';
      heading.parentNode.insertBefore(row,heading); row.appendChild(heading);
      const button=document.createElement('button'); button.type='button'; button.className='rl33-pi-toggle'; button.textContent='Show details'; button.setAttribute('aria-expanded','false');
      row.appendChild(button);
      const body=document.createElement('div'); body.className='rl33-pi-body';
      const nodes=Array.from(card.childNodes).filter(n=>n!==row);
      nodes.forEach(n=>body.appendChild(n)); card.appendChild(body); body.hidden=true;
      button.addEventListener('click',()=>{const open=body.hidden;body.hidden=!open;button.textContent=open?'Hide details':'Show details';button.setAttribute('aria-expanded',String(open));});
      card.dataset.compactReady='1';
    });
  }
  function decorateProgressCards(){
    root.querySelectorAll('.member-progress-card').forEach(card=>{
      if(card.dataset.compactReady==='1') return;
      const title=card.querySelector(':scope > .member-progress-title'); if(!title) return;
      const button=document.createElement('button');button.type='button';button.className='rl33-branch08-toggle';button.textContent='Show details';button.setAttribute('aria-expanded','false');title.appendChild(button);
      const body=document.createElement('div');body.className='rl33-branch08-body';
      const nodes=Array.from(card.childNodes).filter(n=>n!==title);nodes.forEach(n=>body.appendChild(n));card.appendChild(body);body.hidden=true;
      button.addEventListener('click',()=>{const open=body.hidden;body.hidden=!open;button.textContent=open?'Hide details':'Show details';button.setAttribute('aria-expanded',String(open));});
      card.dataset.compactReady='1';
    });
  }
  function colourBars(){
    root.querySelectorAll('.member-score-fill,.rl33-score-fill,.progress-fill,.progress-bar-fill,.member-progress-fill,.rl33-progress-fill,[role="progressbar"]').forEach(el=>{
      let raw=el.getAttribute('aria-valuenow')||el.dataset.progress||el.dataset.percent||'';
      if(!raw){const w=(el.style.width||'').trim();if(w.endsWith('%'))raw=w.slice(0,-1);}
      if(!raw){const txt=(el.textContent||'').trim().match(/(\d+(?:\.\d+)?)\s*%/);if(txt)raw=txt[1];}
      const n=Number(raw);if(Number.isFinite(n)&&raw!==''){const c=scoreColour(Math.max(0,Math.min(100,n)));if(el.style.getPropertyValue('--rl33-score-colour')!==c)el.style.setProperty('--rl33-score-colour',c);}
    });
  }
  function refresh(){/* PI cards: script-18 ka accordion kaafi hai */decorateProgressCards();colourBars();}
  refresh();
  const observer=new MutationObserver(()=>refresh());observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['style','aria-valuenow','data-progress','data-percent']});
  document.addEventListener('click',()=>setTimeout(colourBars,80),true);
})();

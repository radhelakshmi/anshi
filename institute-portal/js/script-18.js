
/* RL-33 UI-only enhancements: compact expandable personal panels + score bands. */
(function(){
  function scoreBand(n){return n>=100?'excellent':n>=80?'strong':n>=60?'steady':n>=40?'developing':'low';}
  function enhance(){
    document.querySelectorAll('#memberPersonalIntelligence .rl33-pi-card:not(.rl33-pi-accordion)').forEach(card=>{
      const heading=card.querySelector('h3'); if(!heading)return;
      const desc=card.querySelector(':scope > p');
      const details=document.createElement('details');
      details.className=card.className+' rl33-pi-accordion';
      const summary=document.createElement('summary');
      summary.className='rl33-pi-accordion-summary';
      const title=document.createElement('b'); title.textContent=heading.textContent;
      const arrow=document.createElement('span'); arrow.className='rl33-pi-chevron'; arrow.textContent='＋';
      summary.append(title,arrow);
      if(desc){const copy=document.createElement('small');copy.textContent=desc.textContent;summary.append(copy);}
      const body=document.createElement('div');body.className='rl33-pi-accordion-body';
      heading.hidden=true;body.append(heading);
      Array.from(card.children).forEach(node=>{if(node!==desc)body.append(node);});
      details.append(summary,body);card.replaceWith(details);
      details.addEventListener('toggle',()=>{arrow.textContent=details.open?'−':'＋';});
    });
    const score=document.getElementById('memberScoreBar');
    if(score){const n=parseFloat(score.style.width)||0;score.classList.remove('low','developing','steady','strong','excellent');score.classList.add(scoreBand(n));}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance);else enhance();
  const observer=new MutationObserver(()=>enhance());
  if(document.documentElement)observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['style']});
})();

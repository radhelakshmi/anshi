
/* RL-33 event register preview bridge */
document.addEventListener('click',function(e){
 const b=e.target.closest('[data-event-view]');
 if(!b)return;
 const id=String(b.dataset.eventView||'');
 const row=(window.__rl33AdminEventRows||[]).find(x=>String(x.id)===id);
 if(!row)return;
 const modal=document.getElementById('rl33EventLetterModal');
 const content=document.getElementById('rl33EventLetterContent');
 if(!modal||!content)return;
 const escText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmtDate=v=>v?new Date(String(v).slice(0,10)+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'}):'To be announced';
 const fmtTime=v=>v?new Date('1970-01-01T'+v).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'';
 const time=[fmtTime(row.start_time),fmtTime(row.end_time)].filter(Boolean).join(' – ')||'To be announced';
 content.innerHTML=`<div class="rl-event-letter-kicker">RL-33 STUDIOS · OFFICIAL EVENT LETTER</div><div class="rl-event-letter-head"><span>${escText(row.event_category||'OFFICIAL RL-33 EVENT')}</span><small>${row.is_published?'PUBLISHED NOTICE':'DRAFT PREVIEW'}</small></div><h2>${escText(row.event_name||'RL-33 Event')}</h2><div class="rl-event-letter-meta"><div><small>DATE</small><b>${fmtDate(row.event_date)}</b></div><div><small>TIME</small><b>${escText(time)}</b></div><div><small>VENUE</small><b>${escText(row.venue||'To be announced')}</b></div></div><section><h3>Official Announcement</h3><p>${escText(row.description||'Further information will be shared by RL-33 Administration.').replace(/\\n/g,'<br>')}</p></section>${row.preparation?`<section class="rl-letter-preparation"><h3>Preparation & Instructions</h3><p>${escText(row.preparation)}</p></section>`:''}<section><h3>Participation</h3><p>${row.audience==='all'?'All RL-33 members are invited to participate.':'Participation details will be communicated by RL-33 Administration.'}</p></section><div class="rl-event-letter-signature"><img src="sign.png" alt="Captain Lakshmi Gupta signature"><div><b>Lakshmi Gupta</b><small>CAPTAIN · RL-33</small><span>By the Authority of RL-33 Administration</span></div></div>`;
 modal.classList.add('show');document.body.classList.add('rl-event-modal-open');
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){const m=document.getElementById('rl33EventLetterModal');if(m)m.classList.remove('show');document.body.classList.remove('rl-event-modal-open')}});

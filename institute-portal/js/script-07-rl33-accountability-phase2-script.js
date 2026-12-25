
(()=> {
 'use strict';
 const $p=id=>document.getElementById(id);
 const escP=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const localISO=()=>today();
 const previousClosedDate=()=>new Date(Date.parse(today()+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 const say=(id,msg,kind='')=>{const n=$p(id);if(n){n.textContent=msg;n.className='rl33-p2-message '+kind}};
 const noticeTypeLabel=v=>String(v||'System notice').replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
 const alertTypeLabel=v=>{const t=String(v||'').toLowerCase();if(t.includes('target'))return 'Incomplete Daily Targets';if(t.includes('report'))return 'Missing Daily Reports';if(t.includes('test'))return 'Scheduled Test Result Missing';return noticeTypeLabel(v)||'Accountability Alert'};
 let noticeTimes={},noticeRows=[],alertRows=[],contactRows=[],accountabilityTargets=[],memberFilter='all',statusFilter='all',typeFilter='all';

 // 3 din se purane Resolved alert aur padhe hue notice sirf screen se hatte hain
 const older3=d=>!!d&&Date.now()-new Date(d).getTime()>3*864e5;

 function ensureMemberPanels(){
  const portal=$p('memberPortal');if(!portal||!window.currentMember && !currentMember)return;
  const contact=$p('memberContact');
  if(contact&&!$p('memberOfficialContact')){
   const box=document.createElement('section');box.id='memberOfficialContact';box.className='rl33-p2-card';
   box.innerHTML=`<div class="rl33-p2-head"><div><h3>Official Contact Information</h3><p>Optional private WhatsApp contact for official RL-33 communication.</p></div><span class="rl33-p2-chip">PRIVATE · MEMBER CONTROLLED</span></div>
    <div class="rl33-p2-grid"><div class="rl33-p2-field"><label for="rl33WhatsAppNumber">WhatsApp Number (include country code)</label><input id="rl33WhatsAppNumber" type="tel" inputmode="numeric" autocomplete="tel" maxlength="15" placeholder="e.g. 919876543210"></div><div class="rl33-p2-field"><label>Contact status</label><div id="rl33ContactStatus" class="rl33-p2-empty">Loading your contact preference…</div></div></div>
    <label class="rl33-p2-consent"><input id="rl33CaptainConsent" type="checkbox"><span>I voluntarily consent to the RL-33 Captain contacting me through this WhatsApp number regarding official missions, targets, academic progress and accountability.</span></label>
    <div class="rl33-p2-actions"><button type="button" class="btn gold" id="rl33SaveContact">Save Changes</button><button type="button" class="btn light" id="rl33RemoveContact">Remove Number</button></div><div id="rl33ContactMessage" class="rl33-p2-message" role="status" aria-live="polite"></div>`;
   contact.appendChild(box);
   $p('rl33WhatsAppNumber').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,15)});
   $p('rl33SaveContact').addEventListener('click',saveMemberContact);
   $p('rl33RemoveContact').addEventListener('click',removeMemberContact);
  }
  const noticeAnchor=$p('memberNotices');
  if(noticeAnchor&&!$p('memberSystemNotices')){
   const card=document.createElement('section');card.id='memberSystemNotices';card.className='rl33-p2-card';
   card.innerHTML=`<div class="rl33-p2-head"><div><h3>System Notices</h3><p>Private accountability and system notices addressed only to your member account.</p></div><button type="button" class="btn light" id="rl33RefreshNotices">Refresh</button></div><div id="rl33SystemNoticeList"><div class="rl33-p2-empty">Loading notices…</div></div>`;
   const host=noticeAnchor.closest('.card')||noticeAnchor.parentElement;
   if(host&&host.parentElement)host.parentElement.insertBefore(card,host.nextSibling);else portal.appendChild(card);
   $p('rl33RefreshNotices').addEventListener('click',loadMemberNotices);
  }
 }
 async function loadMemberContact(){
  if(!currentMember)return;
  const {data,error}=await sb.from('member_private_contacts').select('member_id,whatsapp_number,captain_contact_consent,updated_at').eq('member_id',currentMember).maybeSingle();
  if(error){say('rl33ContactMessage','Could not load contact preferences: '+error.message,'error');return}
  if($p('rl33WhatsAppNumber'))$p('rl33WhatsAppNumber').value=String(data?.whatsapp_number||'').replace(/\D/g,'');
  if($p('rl33CaptainConsent'))$p('rl33CaptainConsent').checked=!!data?.captain_contact_consent;
  if($p('rl33ContactStatus'))$p('rl33ContactStatus').textContent=data?.whatsapp_number?(data.captain_contact_consent?'Number saved · Captain contact consent enabled':'Number saved · Captain contact consent disabled'):'No WhatsApp number saved';
 }
 async function saveMemberContact(){
  if(!currentMember)return;
  const number=($p('rl33WhatsAppNumber')?.value||'').replace(/\D/g,'');
  const consent=!!$p('rl33CaptainConsent')?.checked;
  if(number&&(number.length<8||number.length>15)){say('rl33ContactMessage','Enter a valid international number with 8–15 digits, including country code.','error');return}
  if(consent&&!number){say('rl33ContactMessage','Add a WhatsApp number before enabling consent.','error');return}
  const b=$p('rl33SaveContact');b.disabled=true;
  try{
   if(!number){
    const {error}=await sb.from('member_private_contacts').update({whatsapp_number:null,captain_contact_consent:false,updated_at:new Date().toISOString()}).eq('member_id',currentMember);
    if(error)throw error;
    if($p('rl33CaptainConsent'))$p('rl33CaptainConsent').checked=false;
   }else{
    const {error}=await sb.from('member_private_contacts').upsert({member_id:currentMember,whatsapp_number:number,captain_contact_consent:consent,updated_at:new Date().toISOString()},{onConflict:'member_id'});
    if(error)throw error;
   }
   say('rl33ContactMessage','Contact preferences saved successfully.','success');await loadMemberContact();
  }catch(e){say('rl33ContactMessage','Save failed: '+(e.message||'Unknown error'),'error')}
  finally{b.disabled=false}
 }
 async function removeMemberContact(){
  if(!currentMember)return;
  const b=$p('rl33RemoveContact');b.disabled=true;
  try{const {error}=await sb.from('member_private_contacts').update({whatsapp_number:null,captain_contact_consent:false,updated_at:new Date().toISOString()}).eq('member_id',currentMember);if(error)throw error;
   if($p('rl33WhatsAppNumber'))$p('rl33WhatsAppNumber').value='';
   if($p('rl33CaptainConsent'))$p('rl33CaptainConsent').checked=false;
   if($p('rl33ContactStatus'))$p('rl33ContactStatus').textContent='No WhatsApp number saved';
   say('rl33ContactMessage','Number removed and Captain contact consent disabled.','success');
  }catch(e){say('rl33ContactMessage','Could not remove number: '+e.message,'error')}
  finally{b.disabled=false}
 }
  function ensureMemberNoticeModal(){
   let modal=document.getElementById('rl33MemberNoticeModal');if(modal)return modal;
   modal=document.createElement('div');modal.id='rl33MemberNoticeModal';modal.className='rl33-notice-modal';modal.hidden=true;
   modal.innerHTML=`<div class="rl33-notice-modal-backdrop" data-close-member-notice></div><section class="rl33-notice-modal-panel" role="dialog" aria-modal="true" aria-labelledby="rl33NoticeModalTitle"><button type="button" class="rl33-notice-modal-close" data-close-member-notice aria-label="Close notice">×</button><span class="rl33-notice-modal-kicker">RL-33 · OFFICIAL NOTICE</span><h3 id="rl33NoticeModalTitle"></h3><div class="rl33-notice-modal-meta"></div><div class="rl33-notice-modal-message"></div></section>`;
   document.body.appendChild(modal);modal.addEventListener('click',e=>{if(e.target.closest('[data-close-member-notice]'))modal.hidden=true});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)modal.hidden=true});return modal;
  }
  function openMemberNotice(id){
   const n=(noticeRows||[]).find(x=>String(x.id)===String(id));if(!n)return;const modal=ensureMemberNoticeModal();
   modal.querySelector('#rl33NoticeModalTitle').textContent=n.title||'System Notice';
   modal.querySelector('.rl33-notice-modal-meta').textContent=`${noticeTypeLabel(n.notice_type)} · ${n.reference_date||n.created_at?.slice(0,10)||'Date unavailable'}`;
   modal.querySelector('.rl33-notice-modal-message').style.whiteSpace='pre-wrap';modal.querySelector('.rl33-notice-modal-message').textContent=n.message||'No additional details.';modal.hidden=false;
  }
 async function loadMemberNotices(){
  if(!currentMember)return;
  const host=$p('rl33SystemNoticeList');if(host)host.innerHTML='<div class="rl33-p2-empty">Loading private notices…</div>';
  const {data,error}=await sb.from('rl33_member_notice_board').select('id,member_id,notice_type,title,message,reference_date,reference_key,created_at,is_read').eq('member_id',currentMember).order('created_at',{ascending:false});
  if(error){if(host)host.innerHTML=`<div class="rl33-p2-empty">Could not load notices: ${escP(error.message)}</div>`;return}
  noticeRows=data||[];
  const tm=await sb.from('member_system_notices').select('id,read_at,resolved_at').eq('member_id',currentMember);
  noticeTimes=Object.fromEntries((tm.data||[]).map(x=>[x.id,x]));
  renderMemberNotices();
 }
 function resolveLiveTarget(referenceKey,title,message,targets){
  const key=String(referenceKey??'').trim();
  const text=[title||'',message||''].join(' ').toLowerCase();
  if(key){const k=key.replace(/^target:/,'');const byId=(targets||[]).find(t=>String(t.id)===k);if(byId)return byId;if(/^target:/.test(key))return null;}
  return (targets||[]).find(t=>t.title&&text.includes(String(t.title).toLowerCase()))||null;
 }
 function renderMemberNotices(){
  const host=$p('rl33SystemNoticeList');if(!host)return;
  const liveTargets=(D&&D.targets)||[];
  const reported=new Set(((D&&D.reports)||[]).filter(r=>['Submitted','Approved'].includes(r.status)).map(r=>r.report_date));
   const visible=(noticeRows||[]).filter(n=>{const t=noticeTimes[n.id]||{};if((n.is_read&&older3(t.read_at))||older3(t.resolved_at))return false;if(/report/i.test(n.notice_type||'')&&reported.has(n.reference_date))return false;const target=resolveLiveTarget(n.reference_key,n.title,n.message,liveTargets);return !(target&&target.execution_status==='Completed'&&/incomplete target|target incomplete|not marked.*complete/i.test(`${n.notice_type||''} ${n.title||''} ${n.message||''}`));});
   // Target execution is shown only in the Progress & Improvement Board.
   const noticeHtml=visible.length?visible.map(n=>{const message=String(n.message||'');const preview=message.length>260?message.slice(0,260).trimEnd()+'…':message;return `<article class="rl33-p2-notice ${n.is_read?'':'unread'}"><div class="rl33-p2-alert-top"><b>${escP(n.title||'System Notice')}</b><span class="rl33-p2-chip">${n.is_read?'READ':'UNREAD'}</span></div><p class="rl33-notice-preview">${escP(preview)}</p><div class="rl33-p2-meta"><span>${escP(noticeTypeLabel(n.notice_type))}</span><span>${escP(n.reference_date||n.created_at?.slice(0,10)||'Date unavailable')}</span></div><div class="rl33-p2-actions"><button type="button" class="btn light" data-open-member-notice="${escP(n.id)}">Read More</button>${n.is_read?'':`<button type="button" class="btn light" data-system-read="${escP(n.id)}">Mark as Read</button>`}</div></article>`}).join(''):'<div class="rl33-p2-empty">No active system notices. Jo kaam ho chuka hai uske notice yahan se apne aap hat jate hain.</div>';
   host.innerHTML=`<section class="rl33-notice-board-list"><div class="rl33-progress-subhead"><b>Official system notices</b><span>${visible.length} notice${visible.length===1?'':'s'}</span></div>${noticeHtml}</section>`;
   host.querySelectorAll('[data-system-read]').forEach(b=>b.addEventListener('click',()=>markNoticeRead(b.dataset.systemRead)));
   host.querySelectorAll('[data-open-member-notice]').forEach(b=>b.addEventListener('click',()=>openMemberNotice(b.dataset.openMemberNotice)));
  }
 async function markNoticeRead(id){
  const {data,error}=await sb.rpc('rl33_mark_system_notice_read',{p_notice_id:Number(id)});
  if(error){toast('Could not mark notice as read: '+error.message);return}
  if(data!==true){toast('Notice read status was not confirmed.');return}
  await loadMemberNotices();
 }
 async function initMemberPhase2(){
  ensureMemberPanels();await Promise.all([loadMemberContact(),loadMemberNotices()]);
 }

 function ensureAdminPage(){
  const app=$p('adminApp'),content=app?.querySelector('.main .content'),nav=app?.querySelector('.side .nav');if(!content||!nav)return;
  if(!nav.querySelector('[data-page="accountability"]')){
   const b=document.createElement('button');b.type='button';b.dataset.page='accountability';b.textContent='Accountability Alert Centre';nav.appendChild(b);
   b.addEventListener('click',()=>showPage('accountability'));
  }
  if(!$p('page-accountability')){
   const page=document.createElement('section');page.id='page-accountability';page.className='page';
   page.innerHTML=`<div class="hero goldhero"><small>RL-33 · PHASE 2 · CENTRAL ACCOUNTABILITY</small><h1>Accountability Alert Centre</h1><p>Review database-generated member alerts and follow up with consent-based communication.</p></div>
    <section class="rl33-p2-card"><div class="rl33-p2-head"><div><h2>Daily Accountability Check</h2><p>Generate notices and alerts for the previous closed day only. This is a controlled admin action; it is not run on every page render.</p></div><span class="rl33-p2-chip">ADMIN CONTROLLED</span></div>
    <div class="rl33-p2-actions"><button class="btn gold" id="rl33GenerateAlerts">Run Previous-Day Check</button><button class="btn light" id="rl33RefreshAlerts">Refresh Alerts</button></div><div id="rl33GenerateMessage" class="rl33-p2-message" role="status" aria-live="polite"></div></section>
    <section class="rl33-p2-card"><div class="rl33-p2-head"><div><h2>Member Accountability Alerts</h2><p>Only actual records returned by the Supabase database are displayed.</p></div><span id="rl33AlertCount" class="rl33-p2-chip">0 ALERTS</span></div>
    <div class="rl33-p2-filter"><select id="rl33AlertTypeFilter" aria-label="Filter alert category"><option value="all">All categories</option><option value="target">Incomplete Daily Targets</option><option value="report">Missing Daily Reports</option><option value="test">Scheduled Test Result Missing</option><option value="screen">High Screen Time</option><option value="score">Low Score</option></select><select id="rl33AlertStatusFilter" aria-label="Filter alert status"><option value="all">All statuses</option><option value="Open">Open</option><option value="Reviewed">Reviewed</option><option value="Resolved">Resolved</option></select><select id="rl33AlertMemberFilter" aria-label="Filter member"><option value="all">All members</option></select></div>
    <div id="rl33AlertList"><div class="rl33-p2-empty">Load alerts to begin.</div></div></section>`;
   content.appendChild(page);
   $p('rl33GenerateAlerts').addEventListener('click',generatePreviousDay);
   $p('rl33RefreshAlerts').addEventListener('click',loadAdminAlerts);
   $p('rl33AlertTypeFilter').addEventListener('change',e=>{typeFilter=e.target.value;renderAdminAlerts()});
   $p('rl33AlertStatusFilter').addEventListener('change',e=>{statusFilter=e.target.value;renderAdminAlerts()});
   $p('rl33AlertMemberFilter').addEventListener('change',e=>{memberFilter=e.target.value;renderAdminAlerts()});
  }
 }
 async function assertAdmin(){
  const {data,error}=await sb.auth.getUser();if(error||!data?.user)throw new Error('A valid signed-in session is required.');
  const p=await sb.from('profiles').select('role').eq('user_id',data.user.id).single();
  if(p.error)throw p.error;if(p.data?.role!=='admin')throw new Error('Administrator permission is required.');
 }
 async function generatePreviousDay(){
  const b=$p('rl33GenerateAlerts');b.disabled=true;say('rl33GenerateMessage','Checking previous closed day…');
  try{await assertAdmin();const date=previousClosedDate();
   const {data,error}=await sb.rpc('rl_generate_accountability_alerts',{p_date:date});if(error)throw error;
   say('rl33GenerateMessage',`Check completed for ${date}. Database response: ${JSON.stringify(data??{})}`,'success');await loadAdminAlerts();
  }catch(e){say('rl33GenerateMessage','Accountability check failed: '+(e.message||'Unknown error'),'error')}
  finally{b.disabled=false}
 }
 async function loadAdminAlerts(){
  const host=$p('rl33AlertList');if(host)host.innerHTML='<div class="rl33-p2-empty">Loading alerts…</div>';
  try{await assertAdmin();
   const extra=await sb.rpc('rl33_generate_extra_alerts');if(extra.error)say('rl33GenerateMessage','Screen/score alert nahi bane: '+extra.error.message,'error');
   const {data,error}=await sb.from('member_accountability_alerts').select('id,member_id,alert_type,title,message,reference_date,reference_key,status,created_at,reviewed_at').order('created_at',{ascending:false});
   if(error)throw error;const rank={Open:0,Reviewed:1,Resolved:2};alertRows=(data||[]).sort((a,b)=>(rank[a.status]??0)-(rank[b.status]??0)||String(b.reference_date||'').localeCompare(String(a.reference_date||'')));
   const targetIds=[...new Set(alertRows.map(a=>String(a.reference_key||'').match(/^target:(\d+)$/)?.[1]).filter(Boolean))];
   accountabilityTargets=[];
   if(targetIds.length){const t=await sb.from('member_targets').select('id,title,execution_status,review_status,target_date').in('id',targetIds);if(t.error)throw t.error;accountabilityTargets=t.data||[];}
   const ids=[...new Set(alertRows.map(a=>String(a.member_id)).filter(Boolean))];
   contactRows=[];
   if(ids.length){const c=await sb.from('member_private_contacts').select('member_id,whatsapp_number,captain_contact_consent').in('member_id',ids);if(c.error)throw c.error;contactRows=c.data||[];}
   const mf=$p('rl33AlertMemberFilter');if(mf){const old=memberFilter;mf.innerHTML='<option value="all">All members</option>'+ids.map(id=>`<option value="${escP(id)}">${escP(memberName(id))} · ${escP(id)}</option>`).join('');mf.value=ids.includes(old)?old:'all';memberFilter=mf.value;}
   renderAdminAlerts();
  }catch(e){if(host)host.innerHTML=`<div class="rl33-p2-empty">Could not load alerts: ${escP(e.message||'Unknown error')}. Check the authenticated admin role, RLS policies and table permissions.</div>`;$p('rl33AlertCount').textContent='—'}
 }
 function renderAdminAlerts(){
  const host=$p('rl33AlertList');if(!host)return;
  const rows=alertRows.filter(a=>{
   if(a.status==='Resolved'&&older3(a.reviewed_at||a.created_at))return false;
   const t=String(a.alert_type||'').toLowerCase();
   const category=t.includes('target')?'target':t.includes('report')?'report':t.includes('test')?'test':t.includes('screen')?'screen':t.includes('score')?'score':'other';
   return (typeFilter==='all'||category===typeFilter)&&(statusFilter==='all'||a.status===statusFilter)&&(memberFilter==='all'||String(a.member_id)===memberFilter);
  });
  $p('rl33AlertCount').textContent=`${rows.length} ALERT${rows.length===1?'':'S'}`;
  host.innerHTML=rows.length?rows.map(a=>{
   const contact=contactRows.find(c=>String(c.member_id)===String(a.member_id));
   const valid=!!contact?.captain_contact_consent&&/^\d{8,15}$/.test(String(contact?.whatsapp_number||''));
   const st=['Open','Reviewed','Resolved'].includes(a.status)?a.status:'Open';
   const targetId=String(a.reference_key||'').match(/^target:(\d+)$/)?.[1];
   const liveTarget=targetId?accountabilityTargets.find(t=>String(t.id)===targetId):null;
   const isCompletedTarget=liveTarget&&['completed','cancelled'].includes(String(liveTarget.execution_status||'').toLowerCase());
   const displayMessage=isCompletedTarget?`This target is now ${liveTarget.execution_status}. The earlier incomplete-target alert has been resolved${a.reviewed_at?' on '+new Date(a.reviewed_at).toLocaleString('en-IN'):''}.`:(a.message||'');
   return `<article class="rl33-p2-alert"><div class="rl33-p2-alert-top"><span class="rl33-p2-chip">${escP(alertTypeLabel(a.alert_type))}</span><span class="rl33-p2-chip ${st.toLowerCase()}">${escP(st)}</span></div>
    <h4>${escP(a.title||alertTypeLabel(a.alert_type))}</h4><div class="rl33-p2-meta"><b>${escP(memberName(a.member_id))}</b><span>Member ID: ${escP(a.member_id)}</span><span>Reference: ${escP(a.reference_date||'—')}</span><span>Created: ${escP(a.created_at?new Date(a.created_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}):'—')}</span></div>
    <p>${escP(displayMessage)}</p><div class="rl33-p2-meta"><span>Reference key: ${escP(a.reference_key||'—')}</span>${liveTarget?`<span>Current target: ${escP(liveTarget.execution_status||'Unknown')} · Review: ${escP(liveTarget.review_status||'—')}</span>`:''}<span>Reviewed: ${escP(a.reviewed_at?new Date(a.reviewed_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}):'—')}</span></div>
    <div class="rl33-p2-actions"><select aria-label="Update alert status" data-alert-status="${escP(a.id)}"><option ${st==='Open'?'selected':''}>Open</option><option ${st==='Reviewed'?'selected':''}>Reviewed</option><option ${st==='Resolved'?'selected':''}>Resolved</option></select><button type="button" class="btn light" data-save-alert="${escP(a.id)}">Save Status</button><button type="button" class="btn gold" data-send-notice="${escP(a.id)}">Notice bhejo</button>${valid?`<button type="button" class="btn gold" data-wa-alert="${escP(a.id)}">Contact Member on WhatsApp</button>`:'<span class="rl33-p2-chip">WhatsApp contact unavailable — consent or number missing.</span>'}</div><div id="rl33AlertMsg-${escP(a.id)}" class="rl33-p2-message" role="status"></div></article>`;
  }).join(''):'<div class="rl33-p2-empty">No accountability alerts match these filters.</div>';
  host.querySelectorAll('[data-save-alert]').forEach(b=>b.addEventListener('click',()=>updateAlertStatus(b.dataset.saveAlert)));
  host.querySelectorAll('[data-send-notice]').forEach(b=>b.addEventListener('click',()=>sendNotice(b.dataset.sendNotice)));
  host.querySelectorAll('[data-wa-alert]').forEach(b=>b.addEventListener('click',()=>openWhatsAppDraft(b.dataset.waAlert)));
 }
 async function updateAlertStatus(id){
  const a=alertRows.find(x=>String(x.id)===String(id));const select=document.querySelector(`[data-alert-status="${CSS.escape(String(id))}"]`);if(!a||!select)return;
  const status=select.value;const b=document.querySelector(`[data-save-alert="${CSS.escape(String(id))}"]`);b.disabled=true;
  try{await assertAdmin();const {data,error}=await sb.rpc('rl33_review_accountability_alert',{p_alert_id:Number(id),p_new_status:status});if(error)throw error;if(data!==true)throw new Error('Alert status change was not confirmed.');
   a.status=status;a.reviewed_at=status==='Open'?null:new Date().toISOString();toast('Alert status updated through the authorised review function.');renderAdminAlerts();
  }catch(e){say('rl33AlertMsg-'+id,'Could not update alert: '+e.message,'error')}
  finally{if(b)b.disabled=false}
 }
 function noticeText(a){
  const t=accountabilityTargets.find(x=>'target:'+x.id===a.reference_key);
  return `*RL-33 · OFFICIAL NOTICE*\n\nDate: ${today()}\nTo: ${memberName(a.member_id)} (${a.member_id})\nSubject: ${a.title||alertTypeLabel(a.alert_type)}\nReference date: ${a.reference_date}\n\n${a.message}${t?`\nTarget: ${t.title}`:''}\n\nKripya RL-33 Portal par jaakar ise poora karein.\n\nBy order,\nCaptain · RL-33`;
 }
 async function sendNotice(id){
  const a=alertRows.find(x=>String(x.id)===String(id));if(!a)return;
  const c=contactRows.find(x=>String(x.member_id)===String(a.member_id));
  const wa=c?.captain_contact_consent&&/^\d{8,15}$/.test(String(c.whatsapp_number||''));
  const text=noticeText(a);
  // Window click ke saath hi kholni padti hai, warna browser rok deta hai
  const w=wa?window.open('','_blank'):null;if(w)w.opener=null;
  const {error}=await sb.rpc('rl33_send_alert_notice',{p_alert_id:Number(id),p_message:text});
  if(error){if(w)w.close();say('rl33AlertMsg-'+id,'Notice nahi gaya: '+error.message,'error');return}
  if(w)w.location.href='https://wa.me/'+c.whatsapp_number+'?text='+encodeURIComponent(text);
  say('rl33AlertMsg-'+id,w?'Portal notice gaya. WhatsApp me Send dabayein.':'Portal notice gaya. WhatsApp nahi khula.','success');
 }
 async function openWhatsAppDraft(id){
  const a=alertRows.find(x=>String(x.id)===String(id));if(!a)return;
  try{await assertAdmin();
   const {data,error}=await sb.from('member_private_contacts').select('member_id,whatsapp_number,captain_contact_consent').eq('member_id',a.member_id).maybeSingle();
   if(error)throw error;
   if(!data?.captain_contact_consent||!/^\d{8,15}$/.test(String(data?.whatsapp_number||'')))throw new Error('WhatsApp contact unavailable — consent or number missing.');
   const message=noticeText(a);
   const url='https://wa.me/'+data.whatsapp_number+'?text='+encodeURIComponent(message);
   window.open(url,'_blank','noopener,noreferrer');
  }catch(e){toast(e.message||'Could not open WhatsApp draft.')}
 }

 const originalLoadMember=loadMember;
 loadMember=async function(id){await originalLoadMember(id);try{await initMemberPhase2()}catch(e){console.error('RL-33 Phase 2 member modules:',e);}};
 const originalLoadAdmin=loadAdmin;
 loadAdmin=async function(){await originalLoadAdmin();ensureAdminPage();};
 const originalShowPage=showPage;
 showPage=function(p){originalShowPage(p);if(p==='accountability'){if($p('pageTitle'))$p('pageTitle').textContent='Accountability Alert Centre';ensureAdminPage();loadAdminAlerts().catch(e=>say('rl33GenerateMessage',e.message,'error'));}};
 document.addEventListener('DOMContentLoaded',()=>{ensureAdminPage();});
})();

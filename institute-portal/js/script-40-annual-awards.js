/* RL-33: Chaturdarsh, Pranshi Netritva, Pri-Anshi Masik */
(()=>{
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const N={chaturdarsh:'👑 Lakshmi Chaturdarsh',netritva:'🌟 Pranshi Netritva',masik:'🏵️ Pri-Anshi Monthly Award'};
let cache,at=0;
async function load(){
 if(cache&&Date.now()-at<60000)return cache;
 at=Date.now();
 return cache=Promise.all([sb.rpc('rl33_annual_awards'),sb.rpc('rl33_ranking'),sb.rpc('rl33_photos')]).then(([a,r,p])=>{
  if(a.error)throw a.error;
  const name={},pic={};(r.data||[]).forEach(x=>name[x.member_id]=x.name);(p.data||[]).forEach(x=>pic[x.member_id]=x.photo_url||x.url);
  return{rows:a.data||[],name,pic};
 });
}
const title=x=>x.award==='masik'?new Date(x.period+'T00:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'}):x.period.slice(0,4);
function draw({rows,name,pic},k){
 const list=rows.filter(x=>x.award===k).sort((a,b)=>b.period.localeCompare(a.period)||a.place-b.place);
 return[...new Set(list.map(x=>x.period))].map(g=>{const l=list.filter(x=>x.period===g);
  return`<h4>${N[k]} · ${title(l[0])} · ${l[0].locked?'Winners':'Winning Probability'}</h4><div class="rl-grid">${l.map(x=>{const n=name[x.member_id]||x.member_id;
   return`<div class="rl-h" role="button" tabindex="0" data-rep="${h(x.member_id)}"><div class="rl-ph">${pic[x.member_id]?`<img src="${h(pic[x.member_id])}" alt="">`:h(n[0])}</div><b>${h(n)}</b><strong>${['First','Second','Third'][x.place-1]||x.place}</strong><small>View report</small></div>`}).join('')}</div>`}).join('')||'<p>No records yet.</p>';
}
const s=document.createElement('style');
s.textContent='html body .rk-roll>div.a40{display:block;border:0;padding:0}';
document.head.appendChild(s);
new MutationObserver(()=>{
 document.querySelectorAll('.a40[data-award]:not([data-done])').forEach(box=>{
  box.dataset.done=1;box.textContent='Loading awards…';
  load().then(d=>box.innerHTML=draw(d,box.dataset.award)).catch(e=>{cache=null;console.warn(e);box.textContent='Awards could not be loaded.'});
 });
}).observe(document.body,{childList:true,subtree:true});
})();

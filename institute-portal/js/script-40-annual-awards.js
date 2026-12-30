/* RL-33: Chaturdarsh, Pranshi Netritva, Pri-Anshi Masik */
(()=>{
const h=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const N={chaturdarsh:'👑 Lakshmi Chaturdarsh',netritva:'🌟 Pranshi Netritva',masik:'🏵️ Pri-Anshi Masik'};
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
function draw({rows,name,pic}){
 return Object.keys(N).map(k=>{
  const list=rows.filter(x=>x.award===k).sort((a,b)=>b.period.localeCompare(a.period)||a.place-b.place);
  const groups=[...new Set(list.map(x=>x.period))];
  return`<h3>${N[k]}</h3>`+(groups.map(g=>{const l=list.filter(x=>x.period===g);
   return`<h4>${title(l[0])} · ${l[0].locked?'🔒 Winner':'Winning Probability (abhi aage)'}</h4><div class="a40g">${l.map(x=>`<div class="a40c">${pic[x.member_id]?`<img src="${h(pic[x.member_id])}" alt="">`:''}<b>${h(name[x.member_id]||x.member_id)}</b><small>${x.place===1?'Pratham':'Dwitiya'}</small></div>`).join('')}</div>`}).join('')||'<p>Abhi record nahi hai.</p>');
 }).join('');
}
const s=document.createElement('style');
s.textContent='.a40{margin-top:16px;padding:14px;border-radius:18px;border:2px solid #c99b45;background:#fff;text-align:center}.a40 *{color:#4a1533!important;-webkit-text-fill-color:#4a1533!important}.a40g{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.a40c{display:flex;flex-direction:column;align-items:center;width:140px;padding:10px;border:1px solid #c99b45;border-radius:14px}.a40c img{width:72px;height:72px;border-radius:50%;object-fit:cover}';
document.head.appendChild(s);
new MutationObserver(()=>{
 document.querySelectorAll('.rk-roll:not([data-a40])').forEach(el=>{
  el.dataset.a40=1;const box=document.createElement('div');box.className='a40';box.textContent='Awards load ho rahe hain…';el.after(box);
  load().then(d=>box.innerHTML=draw(d)).catch(e=>{cache=null;console.warn(e);box.textContent='Awards nahi khul paye.'});
 });
}).observe(document.body,{childList:true,subtree:true});
})();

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
 return`<div class="a40t">${N[k]}</div>`+([...new Set(list.map(x=>x.period))].map(g=>{const l=list.filter(x=>x.period===g),w=l[0].locked;
  return`<div class="a40p">${title(l[0])}<span>${w?'🔒 Winners':'✨ Winning Probability'}</span></div><div class="a40g">${l.map(x=>{const n=name[x.member_id]||x.member_id;
   return`<div class="a40c p${x.place}"><em>${x.place===1?'🥇 First':'🥈 Second'}</em>${pic[x.member_id]?`<img src="${h(pic[x.member_id])}" alt="">`:`<i>${h(n[0])}</i>`}<b>${h(n)}</b></div>`}).join('')}</div>`}).join('')||'<p>No records yet.</p>');
}
const s=document.createElement('style'),A='html body .rk-roll>div.a40';
s.textContent=`html body .rk-roll .rl-sw{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
${A}{display:block;margin-top:12px;padding:18px 10px;border:2px solid #d4a94f;border-radius:20px;background:linear-gradient(160deg,#4a1533,#22091a)!important;text-align:center}
${A} *{color:#fff!important;-webkit-text-fill-color:#fff!important}
${A} .a40t{font:700 26px 'Cormorant Garamond',Georgia,serif;color:#ffe39a!important;-webkit-text-fill-color:#ffe39a!important}
.a40p{margin:20px 0 10px;font-weight:800}.a40p span{display:inline-block;margin-left:8px;padding:3px 10px;border:1px solid #d4a94f;border-radius:20px;font-size:11px}
.a40g{display:grid;grid-template-columns:repeat(2,minmax(0,190px));gap:12px;justify-content:center}
.a40c{padding:14px 8px 16px;border-radius:18px;border:1px solid #cfd6e2;background:linear-gradient(160deg,#ffffff24,#ffffff08);box-shadow:0 10px 24px #0006}
.a40c.p1{border:2px solid #ffd66b;background:linear-gradient(160deg,#b8862f66,#ffffff0a)}
.a40c em{display:block;font-style:normal;font-weight:800;font-size:13px;letter-spacing:.08em;margin-bottom:10px}
.a40c :is(img,i){display:grid;place-items:center;width:96px;height:96px;margin:0 auto 10px;border-radius:50%;border:3px solid #ffd66b;object-fit:cover;object-position:50% 20%;font-style:normal;font-size:34px}
.a40c b{font-size:16px}`;
document.head.appendChild(s);
new MutationObserver(()=>{
 document.querySelectorAll('.a40[data-award]:not([data-done])').forEach(box=>{
  box.dataset.done=1;box.textContent='Loading awards…';
  load().then(d=>box.innerHTML=draw(d,box.dataset.award)).catch(e=>{cache=null;console.warn(e);box.textContent='Awards could not be loaded.'});
 });
}).observe(document.body,{childList:true,subtree:true});
})();

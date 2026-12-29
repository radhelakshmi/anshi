/* Quick Access aur Talk to Shree ko floating se hata kar ☰ menu ke andar */
(function(){
const style=document.createElement('style');
style.textContent=`html body .rl-quick-dock:not(#z1):not(#z2):not(#z3),html body #stBtn:not(#z1):not(#z2):not(#z3){display:none!important}
html body .mt-box{grid-column:1/-1;flex:none;display:grid;gap:8px;margin:12px 0;padding:0 8px}
html body .mt-box button{width:100%;min-height:46px;text-align:left;padding:10px 14px;border-radius:12px;border:1px solid #e8c57e!important;background:#4a1230!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-weight:700;cursor:pointer}
html body .mt-box .mt-list{display:grid;gap:6px;padding-left:10px}
html body .mt-box .mt-list[hidden]{display:none}`;
document.head.appendChild(style);
const btn=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',e=>{e.stopPropagation();fn(b)});return b};
function close(id){
 if(id==='adminApp')document.getElementById('adminDrawerBackdrop')?.click();
 else document.querySelector(`[data-close-drawer="${id}"]`)?.click();
}
const place=()=>[['adminApp','#adminApp .side','adminApp'],['memberPortal','#memberDrawer','memberDrawer'],['studentPortal','#studentDrawer','studentDrawer']].forEach(([root,sel,drawer])=>{
 const host=document.querySelector(sel);if(!host||host.querySelector('.mt-box'))return;
 const box=document.createElement('div');box.className='mt-box';
 const list=document.createElement('div');list.className='mt-list';list.hidden=true;
 const shree=btn('💬 Talk to Shree',()=>{close(drawer);document.getElementById('stBtn')?.click()});
 const quick=btn('✦ Quick Access ▾',b=>{
  list.hidden=!list.hidden;b.setAttribute('aria-expanded',String(!list.hidden));
  if(list.hidden)return;
  list.replaceChildren(...[...document.querySelectorAll(`#${root} .rl-quick-action:not(.rl-shree-open)`)].map(a=>btn(a.textContent,()=>{close(drawer);setTimeout(()=>a.click(),250)})));
 });
 box.append(shree,quick,list);
 const first=host.querySelector(':scope>.nav,:scope>nav,:scope>.drawer-links');
 host.insertBefore(box,first);
});
place();setInterval(place,1000);
})();

(()=>{
const R='html body .rk:not(#a):not(#b):not(#c)';
const st=document.createElement('style');
st.textContent=`
#memberProfilePhoto{object-fit:cover!important;object-position:center top!important}
#memberDailyHistory:not(.all)>:nth-child(n+6),#memberTestHistory:not(.all)>:nth-child(n+6){display:none!important}
.more-btn{display:block;width:100%;margin-top:10px;padding:10px;border:1px solid #c99b45;border-radius:12px;background:#fff6df;color:#5a1a3a;font-weight:800;cursor:pointer}
${R} .rk-pod{align-items:end!important;gap:6px}
${R} .rk-p{display:flex!important;flex-direction:column;align-items:center;text-align:center;padding:12px 4px!important;min-width:0}
${R} .rk-p.p1{padding:20px 4px 32px!important}
${R} .rk-p .rk-av{width:clamp(76px,22vw,120px)!important;height:clamp(76px,22vw,120px)!important;border:3px solid #c99b45;font-size:30px}
${R} .rk-p.p1 .rk-av{width:clamp(96px,28vw,150px)!important;height:clamp(96px,28vw,150px)!important}
${R} .rk-p b{font-size:13px!important;margin-top:6px}
${R} .rk-p>span{order:5;font-size:40px!important;line-height:1.1}
${R} .rk-p.p1>span{font-size:54px!important}
${R} .rk-av{border-radius:50%!important;overflow:hidden;flex:none;display:flex!important;align-items:center;justify-content:center}
.rk .rk-av img{width:100%;height:100%;object-fit:cover;object-position:center top}
`;
document.head.appendChild(st);

let photos={},loaded=0;
async function load(){
  if(Date.now()-loaded<30000)return;
  loaded=Date.now();
  const r=await sb.from('members').select('id,name,photo_url');
  if(r.error){console.warn('Photos:',r.error.message);return}
  (r.data||[]).forEach(m=>{if(m.photo_url){photos[m.id]=m.photo_url;photos['n:'+m.name]=m.photo_url}});
  paint();
}
function paint(){
  document.querySelectorAll('.rk .rk-row,.rk .rk-p').forEach(el=>{
    const av=el.querySelector('.rk-av');
    const url=photos[el.dataset.id]||photos['n:'+el.querySelector('b')?.textContent.replace(' 👑','')];
    if(!av||!url||av.dataset.done)return;
    av.dataset.done=1;
    const letter=av.textContent,img=new Image();
    img.alt='';
    img.onerror=()=>{av.textContent=letter};
    img.src=url;
    av.replaceChildren(img);
  });
}
function more(){
  ['memberDailyHistory','memberTestHistory'].forEach(id=>{
    const box=document.getElementById(id);if(!box)return;
    let b=document.getElementById(id+'More');
    if(!b){
      b=document.createElement('button');b.type='button';b.id=id+'More';b.className='more-btn';
      b.onclick=()=>{box.classList.toggle('all');more()};
      box.after(b);
    }
    const n=box.children.length,text=box.classList.contains('all')?'Kam dikhayein':`Sab dekhein (${n})`;
    if(b.textContent!==text)b.textContent=text;
    b.hidden=n<=5;
  });
}
let wait;
new MutationObserver(()=>{clearTimeout(wait);wait=setTimeout(()=>{
  more();
  if(document.querySelector('.rk .rk-av')){paint();load()}
},150)}).observe(document.body,{childList:true,subtree:true});
})();

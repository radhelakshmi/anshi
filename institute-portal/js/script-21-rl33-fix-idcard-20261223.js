
(function(){
 const CSS=`
:host{display:block}
*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:18px}
.card{width:340px;height:540px;position:relative;overflow:hidden;border-radius:20px;color:#fff8ea;font-family:Manrope,Arial,sans-serif;text-align:center;display:flex;flex-direction:column;background:radial-gradient(circle at 100% 0,#7a2b55 0,transparent 55%),linear-gradient(165deg,#2b0b22,#4d1438 55%,#2b0b22);zoom:var(--z,1);line-height:1.3}
.card:before{content:"";position:absolute;inset:7px;border:1.5px solid #d9b56c;border-radius:14px;pointer-events:none}
.card:after{content:"";position:absolute;inset:11px;border:.5px solid #d9b56c66;border-radius:11px;pointer-events:none}
.head{display:flex;align-items:center;justify-content:center;gap:10px;padding:22px 22px 10px;text-align:left}
.head img{width:44px;height:44px;border-radius:50%;background:#fff8ea;border:2px solid #d9b56c;object-fit:cover}
.head b{display:block;font:700 22px Cinzel,Georgia,serif;letter-spacing:.1em;color:#f6dc9c}
.head small{display:block;font-size:8.5px;font-weight:800;letter-spacing:.2em;color:#f3dfc0}
.line{height:1px;margin:0 26px;background:linear-gradient(90deg,transparent,#d9b56c,transparent)}
.motto{font-size:8.5px;font-weight:800;letter-spacing:.14em;color:#f0d395;padding:11px 14px 0}
.photo{width:136px;height:164px;margin:14px auto 0;border-radius:68px 68px 14px 14px;border:3px solid #e6c57c;box-shadow:0 0 0 4px #e6c57c33;background:#fff8ea;color:#7b3157;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;overflow:hidden;flex:none}
.photo img{width:100%;height:100%;object-fit:cover;object-position:50% 0}
.name{font:700 27px/1.15 "Cormorant Garamond",Georgia,serif;padding:12px 22px 0;overflow-wrap:anywhere}
.role{font-size:10px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:#f6d58f;padding:4px 22px 0}
.id{align-self:center;margin-top:9px;padding:5px 18px;border:1px solid #d9b56c;border-radius:20px;font-size:13px;font-weight:800;letter-spacing:.14em;max-width:290px;overflow-wrap:anywhere}
.meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:auto 22px 0}
.meta div{border-top:1px solid #d9b56c88;padding:6px 4px 0;min-width:0}
small.k{display:block;font-size:8px;font-weight:800;letter-spacing:.16em;color:#efcf87}
.meta b{display:block;font-size:11px;margin-top:2px;overflow-wrap:anywhere}
.foot{font-size:8px;font-weight:800;letter-spacing:.2em;color:#f0d395;padding:10px 0 20px}
.title{font:700 18px Cinzel,Georgia,serif;color:#f6dc9c;padding-top:9px}
.body{flex:1;min-height:0;overflow:hidden;margin:6px 24px 0;text-align:left;--fs:11px}
.row{padding:calc(var(--fs)*.38) 0;border-bottom:1px solid #d9b56c40}
.row small.k{font-size:calc(var(--fs)*.72)}
.row b{display:block;font-size:var(--fs);font-weight:600;line-height:1.28;overflow-wrap:anywhere}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sign{flex:none;width:170px;height:50px;margin:7px auto 20px;border-radius:8px;background:#fff8ea;color:#4d1438;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:3px}
.sign img{height:29px;max-width:150px;object-fit:contain}
.sign small{font-size:7.5px;font-weight:800;letter-spacing:.18em}
/* Ivory Rose Gold */
.card{color:#3d0f2b;background:linear-gradient(160deg,#fffdf8,#fbeee6 55%,#f3d9cf);border:7px solid #6b1f42}
.card:before{inset:1px;border:1.5px solid #c58a72}.card:after{inset:5px;border:1px solid #c58a72}
.head{flex-direction:column;gap:7px;padding:17px 16px 9px;text-align:center;border-bottom:1px solid #c58a7255;margin:0 18px}
.head img{width:76px;height:76px;background:#fff;border-color:#c58a72}
.head small{font-size:8px;letter-spacing:.14em;color:#9a5a45}
.photo{width:160px;height:160px;border-radius:50%;border:4px solid #c58a72;box-shadow:0 0 0 4px #fffaf3,0 0 0 5px #6b1f42;margin-top:14px}
.photo img{object-position:50% 15%}
.name{color:#8a2f55;padding-top:11px}.role,small.k,.foot{color:#9a5a45}
.id{background:#6b1f42;color:#ffe9c2;border-color:#c58a72}
.low{display:flex;justify-content:space-between;align-items:flex-end;margin:auto 24px 0;text-align:left}
.low b{display:block;font-size:11px;margin-bottom:4px;max-width:190px;overflow-wrap:anywhere}
.qr{width:68px;height:68px;padding:2px;border:1px solid #c58a72;border-radius:7px;background:#fff;image-rendering:pixelated;flex:none}
.foot{padding:9px 0 13px}
.title{color:#8a2f55}.row{border-bottom-color:#c58a7255}.row.last{border-bottom:0}
.sign{width:auto;height:auto;margin:4px 20px 0;background:none;color:#9a5a45}
.sign img{height:32px;mix-blend-mode:multiply}`;
 let data=null;
 const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const v=x=>e(x||'Not recorded');
 function cards(m){
  const missions=(D.missions||[]).filter(x=>String(x.member_id)===String(m.id)&&x.status==='Active').map(x=>x.title).join(' · ')||'No active mission assigned';
  const row=(k,t)=>`<div class="row"><small class="k">${k}</small><b>${t}</b></div>`;
  const head=`<div class="head"><img src="assets/rl33-logo.webp" alt="RL-33" onerror="this.onerror=null;this.src='logo.png'"><small>ONE MISSION · NINE SOULS · ONE LEGACY</small></div>`;
  let qr='';if(window.qrcode){const q=qrcode(0,'M');q.addData(`${m.id} | ${m.full_name||'Member'}`);q.make();qr=`<img class="qr" src="${q.createDataURL(6,2)}" alt="QR">`}
  return `<div class="sheet">
  <article class="card">${head}
   <div class="photo">${m.photo_url?`<img src="${e(m.photo_url)}" alt="Member photo">`:'PHOTO'}</div>
   <div class="name">${e(m.full_name||'Member')}</div><div class="role">${e(m.designation||m.position||'Member')}</div><div class="id">${e(m.id)}</div>
   <div class="low"><div><small class="k">SESSION</small><b>${v(m.session)}</b><small class="k">AIM</small><b>${v(m.aim)}</b></div>${qr}</div>
   <div class="foot">ESTABLISHED 2024 · OFFICIAL IDENTITY</div></article>
  <article class="card">${head}<div class="title">Mission Identity</div>
   <div class="body"><div class="two">${row('JOINING DATE',v(/^\d{4}-\d\d-\d\d$/.test(m.joining_date)?new Date(m.joining_date+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):m.joining_date))}${row('RESPONSIBILITY',v(m.responsibility))}</div>
   ${row('ASSIGNED MISSIONS',e(missions))}<div class="two">${row('INSPIRED BY',v(m.inspired_by))}${row('DEVOTEE OF',v(m.devotee_of))}</div>${row('DREAM',v(m.dream))}${row('WHY / PURPOSE',v(m.why)).replace('"row"','"row last"')}</div>
   <div class="sign"><img src="sign.png" alt="" onerror="this.style.visibility='hidden'"><small>CAPTAIN · RL-33</small></div><div class="foot">ESTABLISHED 2024 · OFFICIAL IDENTITY</div></article></div>`;
 }
 /* Shadow DOM keeps the old site styles away from the card */
 function mount(host,extra){const r=host.shadowRoot||host.attachShadow({mode:'open'});r.innerHTML=`<style>${CSS}${extra||''}</style>${cards(data)}`;return r}
 function fit(r){const b=r.querySelector('.body');if(!b||!b.clientHeight)return;let s=11.5;b.style.setProperty('--fs',s+'px');while(s>6&&b.scrollHeight>b.clientHeight){s-=.25;b.style.setProperty('--fs',s+'px')}}
 function preview(){
  const host=document.getElementById('rl33CardHost');if(!host||!data)return;
  const z=Math.min(1,(host.clientWidth||340)/340);
  const r=mount(host,`.card{--z:${z<1?z:1}}`);fit(r);
  if(document.fonts)document.fonts.ready.then(()=>fit(r));
 }
 window.memberCardMarkup=function(m){data=m;setTimeout(preview,60);return '<div id="rl33CardHost" style="width:100%;min-height:200px"></div>'};
 function cleanup(){document.body.classList.remove('rl33-printing-id');document.getElementById('rl33IdRoot')?.remove();document.getElementById('rl33IdPrintCss')?.remove()}
 window.printMemberCard=async function(wallet){
  if(!data)return;cleanup();
  const style=document.createElement('style');style.id='rl33IdPrintCss';
  style.textContent=`#rl33IdRoot{position:fixed;left:-10000px;top:0;width:190mm}
  @media print{@page{size:A4 portrait;margin:10mm;@top-left{content:none;border:0}@top-center{content:none;border:0}@top-right{content:none;border:0}@bottom-left{content:none;border:0}@bottom-center{content:none;border:0}@bottom-right{content:none;border:0}}
  html body.rl33-printing-id{background:#fff!important;margin:0!important;padding:0!important;min-height:0!important;height:auto!important}
  html body.rl33-printing-id>*:not(#rl33IdRoot):not(style){display:none!important}
  html body.rl33-printing-id::before,html body.rl33-printing-id::after{content:none!important}
  html body.rl33-printing-id>#rl33IdRoot{display:block!important;position:static!important;width:100%!important;visibility:visible!important}}`;
  const root=document.createElement('div');root.id='rl33IdRoot';
  document.body.appendChild(root);document.body.appendChild(style);
  /* Large: 90mm wide cards. Wallet: real 54mm ID size */
  const r=mount(root,`.card{--z:${wallet?0.6:1}}.sheet{gap:${wallet?'8mm':'6mm'};flex-wrap:nowrap}`);
  document.body.classList.add('rl33-printing-id');
  await Promise.all([...r.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  if(document.fonts)await document.fonts.ready;
  fit(r);
  window.print();
  /* Android builds the preview late, so clean up only when the user touches the page again */
  setTimeout(()=>document.addEventListener('pointerdown',cleanup,{once:true,capture:true}),800);
 };
 const bar=document.querySelector('#memberCardModal .idcard-actions'),area=document.getElementById('idCardPrintArea');
 if(area){area.classList.remove('member-idcard-wrap');area.style.margin='14px 0'}
 if(bar){const b=bar.querySelector('button');b.textContent='Print (Large)';b.onclick=()=>printMemberCard(false);b.removeAttribute('onclick');b.onclick=()=>printMemberCard(false);
  const w=document.createElement('button');w.type='button';w.className='btn light';w.textContent='Print (Wallet Size)';w.onclick=()=>printMemberCard(true);b.after(w)}
 const note=document.querySelector('#memberCardModal .form>p');if(note)note.textContent='Print dialog mein “Background graphics” on rakhein.';
})();

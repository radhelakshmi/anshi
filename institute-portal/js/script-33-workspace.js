/* Admin workspace: tuition aur member alag, grouped institute tabs */
(function(){
const $=i=>document.getElementById(i);
document.head.insertAdjacentHTML('beforeend',`<style>
#imHome .wsGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
#imHome .wsG{background:#fffdfb;border-radius:16px;padding:12px}#imHome .wsG h3{margin:0 0 8px;color:#4b1838;font-size:1.15rem}
#imHome .wsG button{display:block;width:100%;text-align:left;margin:6px 0 0!important;padding:12px!important;border:1px solid #eadde5!important;border-radius:12px!important;background:#fff!important;color:#4b1838!important;font-weight:700}
#imPage #stuTabsA{flex-wrap:wrap;background:#fff;padding:10px;border-radius:16px;box-shadow:0 4px 18px #4b183814}
#wsOver{margin:16px 0;padding:16px;border-radius:18px;background:#fff;color:#2b1520;border:1px solid #eadde5}#wsOver div{display:flex;flex-wrap:wrap;gap:8px}
#wsOver button{flex:1 1 180px;padding:14px;border:1px solid #eadde5;border-radius:14px;background:#fdf6f8;color:#4b1838;text-align:left;font-weight:700}
</style>`);
const GROUPS=[['Approval aur sandesh',/approve|whatsapp/i],['Students',/batch|photo|star/i],['Padhai',/homework|diary|kaam|material/i],['Schedule',/date|timetable|holiday/i]];
function institute(){
 const c=$('imHome'),page=$('page-institute');if(!c||!page)return;
 if(c.parentElement!==page){const hero=page.querySelector('.hero');hero?hero.after(c):page.prepend(c)}
 let g=c.querySelector('.wsGrid');
 if(!g){g=document.createElement('div');g.className='wsGrid';GROUPS.forEach(([t])=>g.insertAdjacentHTML('beforeend',`<div class="wsG"><h3>${t}</h3></div>`));c.appendChild(g)}
 c.querySelectorAll('button').forEach(b=>{if(b.closest('.wsG'))return;const i=GROUPS.findIndex(x=>x[1].test(b.textContent));g.children[i<0?0:i].appendChild(b)});
 [...c.children].forEach(x=>{if(x!==g&&x.tagName==='DIV'&&!x.children.length)x.remove()});
}
function exams(){
 const from=$('page-institute'),to=$('page-members'),a=from?.querySelector('.rl-branch-intro');if(!a||!to)return;
 const box=a.parentElement===from?null:a.parentElement;
 from.querySelector('.rl-phase-note')?.remove();
 if(box)to.appendChild(box);else [a,from.querySelector('.rl-branch-grid')].forEach(x=>x&&to.appendChild(x));
}
function overview(){
 const home=$('page-home');if(!home||$('wsOver'))return;
 home.insertAdjacentHTML('beforeend','<div id="wsOver"><h3>Reports aur progress</h3><div></div></div>');
 [['Member progress reports','memberreports'],['Member daily reviews','reviews'],['Student progress reports','studentreports'],['Tuition management','institute']].forEach(([t,p])=>{const b=document.createElement('button');b.type='button';b.textContent=t+' ›';b.onclick=()=>showPage(p);$('wsOver').lastElementChild.appendChild(b)});
 const a=home.querySelector('.admin-identity');if(a)a.after($('wsOver'));
}
const run=()=>{exams();overview();institute()};
run();setInterval(run,1000);
})();

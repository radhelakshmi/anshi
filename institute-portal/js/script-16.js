
(function(){
var root=document.getElementById('memberComprehensiveDossier');if(!root)return;
function setup(){root.querySelectorAll('.rl33-dossier-section:not([data-rlc])').forEach(function(sec,i){
var t=sec.querySelector(':scope>.rl33-dossier-section-title');if(!t)return;
sec.dataset.rlc=1;if(i)sec.classList.add('rlc-closed');
t.tabIndex=0;t.setAttribute('role','button');t.setAttribute('aria-expanded',!i);
function flip(){t.setAttribute('aria-expanded',!sec.classList.toggle('rlc-closed'))}
t.addEventListener('click',flip);
t.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
});}
new MutationObserver(setup).observe(root,{childList:true,subtree:true});setup();
})();

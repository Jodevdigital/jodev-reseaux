(()=>{
const $=s=>document.querySelector(s);

/* le rideau se lève au défilement */
const sec=$('#rideau'),stage=sec.querySelector('.stage'),top=$('.top');
let target=0,cur=0,raf=0;
function measure(){
 const r=sec.getBoundingClientRect(),run=sec.offsetHeight-innerHeight;
 target=Math.min(1,Math.max(0,-r.top/(run*.82)));
 top.classList.toggle('solid',scrollY>30);
 if(!raf)raf=requestAnimationFrame(tick);
}
function tick(){
 raf=0;cur+=(target-cur)*.16;if(Math.abs(target-cur)<.0008)cur=target;
 const e=cur<.5?2*cur*cur:1-Math.pow(-2*cur+2,2)/2;
 sec.style.setProperty('--p',e.toFixed(4));
 if(cur!==target)raf=requestAnimationFrame(tick);
}
addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);measure();

/* horaires (affiche de la boutique) */
const H={1:[9,18],2:[9,18],3:[9,18],4:[9,19],5:[9,19],6:[9,19],0:[9,17]};
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const now=new Date(),d=now.getDay(),h=now.getHours()+now.getMinutes()/60,[o,c]=H[d];
const open=h>=o&&h<c;
const txt=open?`Ouvert, jusqu'à ${c}h`:(h<o?`Fermé, ouvre aujourd'hui à ${o}h`:`Fermé, ouvre demain à ${H[(d+1)%7][0]}h`);
['#status','#status2'].forEach(s=>{const st=$(s);st.classList.toggle('on',open);st.querySelector('span').textContent=txt});
$('#openline').textContent=open?`Ouvert en ce moment, jusqu'à ${c}h.`:`Fermé en ce moment. ${h<o?`Ouverture aujourd'hui à ${o}h.`:`Ouverture demain à ${H[(d+1)%7][0]}h.`}`;
$('#hours').innerHTML=[1,2,3,4,5,6,0].map(k=>`<tr${k===d?' class="today"':''}><th>${J[k]}</th><td>${H[k][0]}h – ${H[k][1]}h</td></tr>`).join('');

/* leurs mots */
const Q=['«\u00a0Cher Père Noël, cette année je veux des fleurs sans avoir à les demander.\u00a0»','«\u00a0Cher Père Noël, j\'ai mis des fleurs sur ma liste. En haut de la liste.\u00a0»','«\u00a0Cher Père Noël, je préfère les bouquets aux bonnes résolutions.\u00a0»'];
let qi=0;const q=$('#quote');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{q.classList.add('fade');setTimeout(()=>{qi=(qi+1)%Q.length;q.textContent=Q[qi];q.classList.remove('fade')},450)},5200);

/* liens vers la demande */
document.querySelectorAll('[data-occ]').forEach(a=>a.addEventListener('click',()=>{const s=$('#focc');[...s.options].forEach((op,j)=>{if(op.text===a.dataset.occ)s.selectedIndex=j})}));
const fd=$('#fdate');const t=new Date(Date.now()+864e5);fd.min=new Date().toISOString().slice(0,10);fd.value=t.toISOString().slice(0,10);
$('#form').addEventListener('submit',e=>{e.preventDefault();$('#ok').hidden=false});
})();

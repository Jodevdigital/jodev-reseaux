(()=>{
const $=s=>document.querySelector(s);
/* friterie | traiteur */
const duo=$('#duo'),clip=$('#clip'),knob=$('#knob');
let v=50,drag=false,touched=false;
function set(p){v=Math.max(0,Math.min(100,p));clip.style.clipPath=`inset(0 ${100-v}% 0 0)`;knob.style.left=v+'%';knob.setAttribute('aria-valuenow',Math.round(v));duo.classList.toggle('lt',v<35);duo.classList.toggle('gt',v>65)}
const pos=e=>{const r=duo.getBoundingClientRect();return((e.clientX-r.left)/r.width)*100};
duo.addEventListener('pointerdown',e=>{drag=true;touched=true;duo.setPointerCapture(e.pointerId);set(pos(e))});
duo.addEventListener('pointermove',e=>{if(drag)set(pos(e))});
['pointerup','pointercancel'].forEach(t=>duo.addEventListener(t,()=>drag=false));
knob.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){set(v-5);touched=true}if(e.key==='ArrowRight'){set(v+5);touched=true}});
set(50);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){let t0=null;const hint=ts=>{if(touched)return;t0??=ts;const k=(ts-t0)/1000;if(k>3.2){set(50);return}set(50+Math.sin(k*Math.PI/1.6)*22);requestAnimationFrame(hint)};setTimeout(()=>requestAnimationFrame(hint),900)}

/* calcul de pièces */
const g=$('#guests'),go=$('#gout'),res=$('#result'),chips=[...document.querySelectorAll('#form-chips button')];
let per=8;
function calc(){const n=+g.value;go.textContent=n;res.innerHTML=per?`Environ <b>${(n*per).toLocaleString('fr-FR')} pièces</b> pour ${n} invités.`:`Buffet repas pour <b>${n} personnes</b> : on compose le menu avec vous.`}
g.addEventListener('input',calc);
chips.forEach(c=>c.addEventListener('click',()=>{chips.forEach(x=>x.setAttribute('aria-checked',x===c));per=+c.dataset.p;calc()}));
calc();

/* horaires (Google) */
const H={0:[[18.5,20.75]],1:null,2:null,3:[[11.5,13.5]],4:[[11.5,13.5],[18.5,21]],5:[[11.5,13.5],[18.5,21]],6:[[11.5,13.5],[18.5,21]]};
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const f=x=>{const h=Math.floor(x),m=Math.round((x-h)*60);return h+'h'+(m?String(m).padStart(2,'0'):'')};
const now=new Date(),d=now.getDay(),h=now.getHours()+now.getMinutes()/60,t=H[d];let msg,open=false;
if(t){const s=t.find(([a,b])=>h>=a&&h<b);if(s){open=true;msg=`Ouvert, jusqu'à ${f(s[1])}`}else{const n=t.find(([a])=>h<a);if(n)msg=`Fermé, ouvre à ${f(n[0])}`}}
if(!msg){for(let k=1;k<8;k++){const x=H[(d+k)%7];if(x){msg=`Fermé, ouvre ${k===1?'demain':J[(d+k)%7].toLowerCase()} à ${f(x[0][0])}`;break}}}
const st=$('#status');st.classList.toggle('on',open);st.querySelector('span').textContent=msg;$('#openline').textContent=msg+'.';
$('#hours').innerHTML=[1,2,3,4,5,6,0].map(k=>`<tr${k===d?' class="today"':''}><th>${J[k]}</th><td>${H[k]?H[k].map(([a,b])=>f(a)+' – '+f(b)).join(' · '):'Fermé'}</td></tr>`).join('');
$('#form').addEventListener('submit',e=>{e.preventDefault();$('#ok').hidden=false});
})();

(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- statut d'ouverture (heure de Paris) ---- */
const H=JSON.parse($('#hours').textContent);
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function paris(){const p=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return new Date(+g('year'),+g('month')-1,+g('day'),+g('hour'),+g('minute'))}
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const slots=d=>{const k=key(d);return k in H.sp?H.sp[k]:(H.reg[d.getDay()]||[])};
const mins=t=>{const[a,b]=t.split(':');return a*60+ +b};
const fh=t=>{const[a,b]=t.split(':');return (+a)+' h'+(b!=='00'?' '+b:'')};
function status(){
  const now=paris(),m=now.getHours()*60+now.getMinutes();
  for(const [o,c] of slots(now)){if(m>=mins(o)&&m<mins(c))return{on:true,t:'Ouvert, jusqu\'à '+fh(c)}}
  for(let i=0;i<14;i++){const d=new Date(now);d.setDate(d.getDate()+i);for(const [o] of slots(d)){if(i>0||mins(o)>m){
    const quand=i===0?'aujourd\'hui':i===1?'demain':JOURS[d.getDay()]+' '+d.getDate();return{on:false,t:'Fermé, réouverture '+quand+' à '+fh(o)}}}}
  return{on:false,t:'Fermé'};
}
function paint(){const s=status();for(const el of [$('#status'),$('#status2')]){el.className='status '+(s.on?'on':'off');el.querySelector('span').textContent=s.t}
  const d=paris().getDay();$$('#week tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d))}
paint();setInterval(paint,60000);

/* ---- visite horizontale des rayons ---- */
const tour=$('#tournee'),track=$('#track'),sts=$$('.st'),N=sts.length,tn=$('#tn'),bar=$('#tbar');
let cur=-1;
function tourFrame(){
  const r=tour.getBoundingClientRect(),vh=innerHeight,len=tour.offsetHeight-vh;
  const p=Math.min(1,Math.max(0,-r.top/len));
  // petite pause sur chaque rayon : progression en paliers adoucis
  const seg=p*(N-1),i=Math.floor(seg),f=seg-i;
  const ease=f<.18?0:f>.82?1:(f-.18)/.64;
  const pos=Math.min(N-1,i+(reduce?Math.round(f):ease*ease*(3-2*ease)));
  track.style.transform=`translate3d(${-pos*100}vw,0,0)`;
  sts.forEach((st,k)=>{const d=k-pos;
    st.querySelector('.big').style.transform=`translate3d(${d*-38}vw,0,0)`;
    const [a,b,c]=st.querySelectorAll('.st-ph img');
    a.style.transform=`translate3d(${d*8}vw,0,0)`;
    b.style.transform=`translate3d(${d*22}vw,${Math.abs(d)*6}vh,0) rotate(${d*-12}deg)`;
    c.style.transform=`translate3d(${d*34}vw,0,0) rotate(${3+d*8}deg)`;
  });
  const n=Math.round(pos);
  if(n!==cur){cur=n;const a=getComputedStyle(sts[n]).getPropertyValue('--a');tour.style.setProperty('--a',a);tn.textContent=String(n+1).padStart(2,'0')}
  bar.style.width=(p*100)+'%';
}

/* ---- texte qui s'allume mot par mot ---- */
const lit=$('#lit');
(function split(){const out=[];lit.childNodes.forEach(nd=>{if(nd.nodeType===3){nd.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w))out.push(document.createTextNode(w));else{const s=document.createElement('span');s.className='w';s.textContent=w;out.push(s)}})}else out.push(nd)});lit.textContent='';out.forEach(n=>lit.appendChild(n))})();
const units=[...lit.querySelectorAll('.w,img')];
function litFrame(){const r=lit.getBoundingClientRect(),vh=innerHeight;const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));const k=Math.round(p*units.length);units.forEach((u,i)=>u.classList.toggle('on',i<k))}

/* ---- photo pleine page + ronds flottants ---- */
const fbg=$('.fbg'),bg=fbg.querySelector('.bg'),fl=$$('.fl');
function fbgFrame(){const r=fbg.getBoundingClientRect(),vh=innerHeight;if(r.bottom<0||r.top>vh)return;const p=(vh-r.top)/(vh+r.height)-.5;
  bg.style.transform=`translate3d(0,${p*-10}%,0)`;fl.forEach((f,i)=>f.style.transform=`translate3d(0,${p*(-160-i*90)}px,0)`)}

let tick=false;function frame(){tick=false;tourFrame();litFrame();fbgFrame()}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();

/* ---- liste avec aperçu photo ---- */
const peek=$('#peek'),list=$('#list'),wrap=$('.cmd-l');
list.querySelectorAll('li').forEach(li=>{li.addEventListener('mouseenter',()=>{peek.src=li.dataset.img;peek.classList.add('on')});li.addEventListener('mouseleave',()=>peek.classList.remove('on'))});
wrap.addEventListener('mousemove',e=>{const r=wrap.getBoundingClientRect();peek.style.left=(e.clientX-r.left+140)+'px';peek.style.top=(e.clientY-r.top)+'px'});

/* ---- formulaire de démonstration ---- */
const form=$('#form'),res=$('#res'),date=$('#date');
const t=paris();const min=new Date(t);min.setDate(min.getDate()+2);date.min=key(min);
// premier jour ouvert à partir de J+2
for(let i=0;i<14;i++){const d=new Date(min);d.setDate(d.getDate()+i);if(slots(d).length){date.value=key(d);break}}
form.addEventListener('submit',e=>{e.preventDefault();res.className='res';
  if(form.website.value){return}
  const d=date.value?new Date(date.value+'T12:00'):null;
  if(!form.nom.value.trim()){res.className='res err';res.textContent='Indiquez votre nom.';return}
  if(!form.tel.checkValidity()||!form.tel.value){res.className='res err';res.textContent='Indiquez un numéro de téléphone valide.';return}
  if(!d||date.value<date.min){res.className='res err';res.textContent='Les plateaux se commandent au moins 2 jours avant.';return}
  const s=slots(d);if(!s.length){res.className='res err';res.textContent='Le magasin est fermé ce jour-là. Choisissez un autre jour.';return}
  const jour=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  res.className='res ok';res.textContent=`Démonstration : ${form.plat.value} pour ${form.pers.value} personnes, retrait ${jour} (${s.map(([o,c])=>fh(o)+' – '+fh(c)).join(' · ')}). Rien n'a été envoyé.`;
});
})();

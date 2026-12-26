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

/* ---- texte qui s'allume mot par mot ---- */
const lit=$('#lit');
(function split(){const out=[];lit.childNodes.forEach(nd=>{if(nd.nodeType===3){nd.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w))out.push(document.createTextNode(w));else{const s=document.createElement('span');s.className='w';s.textContent=w;out.push(s)}})}else out.push(nd)});lit.textContent='';out.forEach(n=>lit.appendChild(n))})();
const units=[...lit.querySelectorAll('.w,img')];
function litFrame(){const r=lit.getBoundingClientRect(),vh=innerHeight;const p=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.3)));const k=Math.round(p*units.length);units.forEach((u,i)=>u.classList.toggle('on',i<k))}

/* ---- cartes empilées ---- */
const cards=$$('.card');
function stackFrame(){
  const vh=innerHeight;
  cards.forEach((c,i)=>{
    const r=c.getBoundingClientRect();
    const next=cards[i+1];
    // entrée : la photo se dévoile pendant que la carte monte
    const enter=Math.min(1,Math.max(0,1-r.top/vh));
    c.style.setProperty('--clip',((1-enter)*38).toFixed(2)+'%');
    c.querySelector('.big').style.transform=`translate3d(${(1-enter)*18}vw,0,0)`;
    c.querySelector('.rnd').style.transform=`translate3d(0,${(1-enter)*120}px,0) rotate(${(1-enter)*-20}deg)`;
    // recouvrement : la carte recule quand la suivante arrive
    let cover=0;
    if(next){const nr=next.getBoundingClientRect();cover=Math.min(1,Math.max(0,1-nr.top/vh))}
    if(reduce)cover=0;
    c.style.transform=cover?`scale(${1-cover*.06})`:'';
    c.style.setProperty('--dim',(cover*.45).toFixed(3));
  });
}

/* miniatures : changer la grande photo */
cards.forEach(c=>{const main=c.querySelector('.main');const bs=c.querySelectorAll('.thumbs button');bs[0].classList.add('on');
  bs.forEach(b=>b.addEventListener('click',()=>{if(b.classList.contains('on'))return;bs.forEach(x=>x.classList.toggle('on',x===b));
    main.classList.add('swap');const im=new Image();im.onload=()=>{main.src=b.dataset.src;main.alt=b.getAttribute('aria-label');main.classList.remove('swap')};im.src=b.dataset.src}))});

/* ---- photo pleine page + ronds flottants ---- */
const fbg=$('.fbg'),bg=fbg.querySelector('.bg'),fl=$$('.fl');
function fbgFrame(){const r=fbg.getBoundingClientRect(),vh=innerHeight;if(r.bottom<0||r.top>vh)return;const p=(vh-r.top)/(vh+r.height)-.5;
  bg.style.transform=`translate3d(0,${p*-12}%,0)`;fl.forEach((f,i)=>f.style.transform=`translate3d(0,${p*(-180-i*90)}px,0)`)}

let tick=false;function frame(){tick=false;litFrame();stackFrame();fbgFrame()}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();

/* ---- liste des occasions avec aperçu photo ---- */
const peek=$('#peek'),wrap=$('.occ-l');
$$('#list li').forEach(li=>{li.addEventListener('mouseenter',()=>{peek.src=li.dataset.img;peek.classList.add('on')});li.addEventListener('mouseleave',()=>peek.classList.remove('on'))});
wrap.addEventListener('mousemove',e=>{const r=wrap.getBoundingClientRect();peek.style.left=Math.min(r.width-150,e.clientX-r.left+180)+'px';peek.style.top=(e.clientY-r.top)+'px'});

/* ---- réservation d'atelier (démonstration) ---- */
const AT={arbre:{nom:'Atelier arbre éternel',date:'samedi 23 janvier',px:55},seches:{nom:'Composition fleurs séchées',date:'samedi 20 février',px:36}};
const sel=$('#at'),nOut=$('#n'),sum=$('#sum'),res=$('#res'),form=$('#book');let n=1;
const eur=v=>v.toLocaleString('fr-FR')+' €';
function upd(){const a=AT[sel.value];nOut.textContent=n;$$('.at').forEach(x=>x.classList.toggle('on',x.dataset.id===sel.value));
  sum.innerHTML=`${n} × ${eur(a.px)} = <b>${eur(n*a.px)}</b> · acompte à la réservation : <b>${eur(n*10)}</b>, le reste le jour de l'atelier.`}
$('#minus').onclick=()=>{if(n>1){n--;upd()}};
$('#plus').onclick=()=>{if(n<5){n++;upd()}else{res.className='res err';res.textContent='5 personnes maximum par créneau.'}};
sel.onchange=upd;
$$('.at').forEach(x=>x.addEventListener('click',()=>{sel.value=x.dataset.id;upd();form.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}));
upd();
form.addEventListener('submit',e=>{e.preventDefault();res.className='res';
  if(form.website.value)return;
  if(!form.nom.value.trim()){res.className='res err';res.textContent='Indiquez votre nom.';return}
  if(!form.tel.value||!form.tel.checkValidity()){res.className='res err';res.textContent='Indiquez un numéro de téléphone valide.';return}
  const a=AT[sel.value];
  res.className='res ok';res.textContent=`Démonstration : ${n} place${n>1?'s':''} pour « ${a.nom} », ${a.date}, ${form.slot.value}. Acompte de ${eur(n*10)}. Rien n'a été envoyé.`;
});
})();

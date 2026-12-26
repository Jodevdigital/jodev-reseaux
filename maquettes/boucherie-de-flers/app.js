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
    const quand=i===0?'aujourd\'hui':i===1?'demain':JOURS[d.getDay()];return{on:false,t:'Fermé, réouverture '+quand+' à '+fh(o)}}}}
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

/* ---- la vitrine : volets qui se lèvent un par un ---- */
const V=[
 {w:'Bœuf',t:'Bœuf',e:'à griller, à mijoter',a:'#d3263b',bg:'#120a0b',img:'boeuf-bavette',r:'boeuf-hache',d:'Faux-filet, bavette, côtes et pièces à rôtir, taillés à la demande. Le haché est fait devant vous, à la quantité voulue.',c:['Faux-filet','Bavette','Côte de bœuf','Haché']},
 {w:'Veau',t:'Veau',e:'côtes, jarret, escalopes',a:'#e58f8a',bg:'#130d0d',img:'veau-cotes',r:'veau-osso',d:'Côtes de veau, jarret pour l\'osso-buco, épaule et collier pour la blanquette. On vous conseille la bonne pièce pour votre recette.',c:['Côtes','Osso-buco','Blanquette','Escalopes']},
 {w:'Volaille',t:'Volailles',e:'entières ou découpées',a:'#e6b14a',bg:'#13100a',img:'volaille',r:'escalopes',d:'Poulets entiers, filets, cuisses, ailes et pilons. Découpés et préparés au comptoir, prêts pour le four ou la poêle.',c:['Poulet entier','Filets','Cuisses','Ailes & pilons']},
 {w:'Marinade',t:'Marinades',e:'prêtes à cuire',a:'#f06a2b',bg:'#140c08',img:'mar-piece',r:'mar-barquette',d:'Pièces de bœuf, poulet et brochettes déjà marinées. Il ne reste qu\'à les poser sur le grill ou au four.',c:['Poulet mariné','Brochettes','Pièces marinées']},
 {w:'Merguez',t:'Saucisses',e:'& merguez',a:'#d9542f',bg:'#140a09',img:'saucisses',r:'merguez',d:'Merguez, saucisses de bœuf et de poulet, en chapelet ou à la pièce. Le classique du barbecue comme du couscous.',c:['Merguez','Saucisses de poulet','Saucisses de bœuf']},
 {w:'Paupiette',t:'Paupiettes',e:'& rôtis ficelés',a:'#c94f6d',bg:'#120a0d',img:'paupiettes',r:'roti',d:'Paupiettes, rôtis et roulades ficelés à la main, garnis et présentés en vitrine. Une préparation du boucher, prête à cuire.',c:['Paupiettes','Rôtis','Roulades']}
];
const N=V.length,S=window.innerWidth<=760?4:6;
const stage=$('#stage'),pin=$('.vit-pin'),vit=$('.vit');
const layers=V.map((v,i)=>{const L=document.createElement('div');L.className='layer';L.style.zIndex=i+1;
  for(let j=0;j<S;j++){const s=document.createElement('div');s.className='strip';
    s.style.left=(j*100/S)+'%';s.style.width='calc('+(100/S)+'% + 1px)';
    s.style.backgroundImage=`url(img/${v.img}.webp)`;
    s.style.backgroundSize=`${S*100}% auto`;
    L.appendChild(s)}
  stage.appendChild(L);return L});
function sizeStrips(){const W=stage.clientWidth,Hh=stage.clientHeight;
  V.forEach((v,i)=>{const im=new Image();im.onload=()=>{const k=Math.max(W/im.width,Hh/im.height),bw=im.width*k,bh=im.height*k,ox=(W-bw)/2,oy=(Hh-bh)/2;
    [...layers[i].children].forEach((s,j)=>{s.style.backgroundSize=`${bw}px ${bh}px`;s.style.backgroundPosition=`${ox-j*W/S}px ${oy}px`})};im.src=`img/${v.img}.webp`})}
sizeStrips();addEventListener('resize',sizeStrips);
const dots=$('#dots');V.forEach(()=>dots.appendChild(document.createElement('i')));
let cur=-1;const giant=$('#giant'),rnd=$('#rnd');
function setItem(i){if(i===cur)return;cur=i;const v=V[i];
  document.documentElement.style.setProperty('--acc',v.a);pin.style.background=v.bg;
  $('#vn').textContent=String(i+1).padStart(2,'0');
  $('#vt').innerHTML=v.t+'<em>'+v.e+'</em>';$('#vd').textContent=v.d;
  $('#vc').innerHTML=v.c.map(x=>'<li>'+x+'</li>').join('');
  giant.textContent=v.w;rnd.src=`img/${v.r}-s.webp`;
  [...dots.children].forEach((d,k)=>d.classList.toggle('on',k===i))}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function vitFrame(){
  const r=vit.getBoundingClientRect(),vh=innerHeight,span=r.height-vh;
  const p=Math.min(1,Math.max(0,-r.top/span))*(N-1); // 0..N-1
  const base=Math.floor(p),t=p-base;
  layers.forEach((L,i)=>{
    let e; if(i<=base)e=1; else if(i===base+1)e=t; else e=0;
    [...L.children].forEach((s,j)=>{
      const k=reduce?(e>.5?1:0):ease(Math.min(1,Math.max(0,(e*1.5)-j*(.5/(S-1)))));
      s.style.clipPath=`inset(${((1-k)*100).toFixed(2)}% 0 0 0)`});
  });
  setItem(Math.min(N-1,Math.round(p)));
  const f=p-Math.round(p); // -0.5..0.5 autour de chaque article
  giant.style.transform=(innerWidth<=760?'':'translateY(-50%) ')+`translateX(${(f*-40).toFixed(2)}vw)`;
  rnd.style.transform=`translateY(${(Math.abs(f)*160).toFixed(1)}px) rotate(${(f*30).toFixed(1)}deg) scale(${(1-Math.abs(f)*.5).toFixed(3)})`;
}

/* ---- photo pleine page + ronds flottants ---- */
const fbg=$('.fbg'),bg=fbg.querySelector('.bg'),fl=$$('.fl');
function fbgFrame(){const r=fbg.getBoundingClientRect(),vh=innerHeight;if(r.bottom<0||r.top>vh)return;const p=(vh-r.top)/(vh+r.height)-.5;
  bg.style.transform=`translate3d(0,${p*-12}%,0)`;fl.forEach((f,i)=>f.style.transform=`translate3d(0,${p*(-180-i*90)}px,0)`)}

let tick=false;function frame(){tick=false;litFrame();vitFrame();fbgFrame()}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);frame();

/* ---- liste à commander avec aperçu photo ---- */
const peek=$('#peek'),wrap=$('.occ-l');
$$('#list li').forEach((li,i)=>{li.addEventListener('mouseenter',()=>{peek.src=li.dataset.img;peek.classList.add('on')});li.addEventListener('mouseleave',()=>peek.classList.remove('on'));
  li.addEventListener('click',()=>{$('#what').selectedIndex=i;$('#order').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})})});
wrap.addEventListener('mousemove',e=>{const r=wrap.getBoundingClientRect();peek.style.left=Math.min(r.width-140,e.clientX-r.left+170)+'px';peek.style.top=(e.clientY-r.top)+'px'});

/* ---- commande (démonstration) : jours et créneaux tirés des horaires ---- */
const day=$('#day'),slot=$('#slot');
(function days(){const now=paris();let added=0;for(let i=1;i<12&&added<6;i++){const d=new Date(now);d.setDate(d.getDate()+i);if(!slots(d).length)continue;
  const o=document.createElement('option');o.value=key(d);o.textContent=JOURS[d.getDay()]+' '+d.getDate()+(i===1?' (demain)':'');day.appendChild(o);added++}})();
function fillSlots(){const [y,m,dd]=day.value.split('-');const d=new Date(+y,m-1,+dd);slot.innerHTML='';
  for(const [o,c] of slots(d)){for(let t=mins(o);t+30<=mins(c);t+=60){const a=t,b=Math.min(t+60,mins(c));const f=x=>Math.floor(x/60)+' h'+(x%60?' '+String(x%60).padStart(2,'0'):'');
    const op=document.createElement('option');op.textContent=f(a)+' – '+f(b);slot.appendChild(op)}}}
day.onchange=fillSlots;fillSlots();
let n=4;const nOut=$('#n'),res=$('#res'),form=$('#order');
$('#minus').onclick=()=>{if(n>1){n--;nOut.textContent=n}};
$('#plus').onclick=()=>{if(n<20){n++;nOut.textContent=n}};
form.addEventListener('submit',e=>{e.preventDefault();res.className='res';
  if(form.website.value)return;
  if(!form.nom.value.trim()){res.className='res err';res.textContent='Indiquez votre nom.';return}
  if(!form.tel.value||!form.tel.checkValidity()){res.className='res err';res.textContent='Indiquez un numéro de téléphone valide.';return}
  res.className='res ok';res.textContent=`Démonstration : ${$('#what').value.toLowerCase()} pour ${n} personne${n>1?'s':''}, retrait ${day.options[day.selectedIndex].textContent}, ${slot.value}. Rien n'a été envoyé.`;
});
})();

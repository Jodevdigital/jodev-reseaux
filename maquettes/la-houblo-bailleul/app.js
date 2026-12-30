(()=>{const $=s=>document.querySelector(s),B=document.body,calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* horaires affichés par La Houblo */
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],H=[null,[10,24],[10,24],[16,24],[10,24],[10,25],[10,26]],hh=h=>String(h%24).padStart(2,'0')+'h';
const paris=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'})),jr=paris.getDay(),t=paris.getHours()+paris.getMinutes()/60;
const el=$('#jour');if(H[jr]){el.textContent=J[jr]+' : le bar ouvre de '+hh(H[jr][0])+' à '+hh(H[jr][1])}else{el.textContent='Fermé le dimanche, on rouvre lundi à 10h';el.classList.add('f')}
const eE=$('#jourE');eE.textContent=[null,1,1,0,1,1,2][jr]?(jr===6?'Samedi : service le soir':J[jr]+' : service midi et soir'):(jr===3?'Pas de service le mercredi':'Fermé le dimanche');if(jr===0||jr===3)eE.classList.add('f');
$('#hor').innerHTML=[1,2,3,4,5,6,0].map(i=>`<tr class="${i===jr?'auj':''}"><td>${J[i]}</td><td>${H[i]?hh(H[i][0])+' à '+hh(H[i][1]):'fermé'}</td></tr>`).join('');
/* le sous-bock : deux faces et une tranche en liège */
const d=$('#disque'),EP=7;let html='';for(let i=-EP+1;i<EP;i+=2)html+=`<i style="transform:translateZ(${i}px)"></i>`;
d.innerHTML=html+`<img src="img/sousbock.webp" alt="Sous-bock en liège de La Houblo" style="transform:translateZ(${EP}px)"><img src="img/sousbock-estam.webp" alt="Le même sous-bock, côté Estam'" style="transform:rotateY(180deg) translateZ(${EP}px)">`;
let a=0,v=0,but=0,tire=false,x0=0,xp=0,bouge=0,tx=0,ty=0,tlx=0,tly=0;let cote='bar';
const fb=$('.f-bar'),fe=$('.f-est');fb.classList.add('dev');fe.classList.add('der');
function fond(c){const n=c==='bar'?fb:fe,o=c==='bar'?fe:fb,r=$('#sous').getBoundingClientRect(),s=$('.scene').getBoundingClientRect(),x=r.left+r.width/2-s.left,y=r.top+r.height/2-s.top;n.className=n.className.replace(/dev|der/g,'')+' dev';o.className=o.className.replace(/dev|der/g,'')+' der';if(calme)return;n.getAnimations().forEach(k=>k.cancel());n.animate([{clipPath:`circle(${r.width*.3}px at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(s.width,s.height)}px at ${x}px ${y}px)`}],{duration:900,easing:'cubic-bezier(.3,.6,.2,1)'})}
function met(c){if(c===cote)return;cote=c;B.dataset.cote=c;fond(c);$('#mini img').src=c==='bar'?'img/sousbock-estam.webp':'img/sousbock.webp';ids();const r=document.querySelector(`input[name=c][value=${c}]`);if(r){r.checked=true;maj()}}
function ids(){document.querySelectorAll('.cote section').forEach(s=>{const c=s.closest('.cote').classList.contains('c-bar')?'bar':'estam',i=[...s.parentNode.children].indexOf(s)+1;s.id=(c===cote?'s':'x')+i})}ids();
let der=0;function boucle(n){const dt=Math.min(.03,(n-der)/1000||.016);der=n;if(!tire){v+=(-70*(a-but)-9*v)*dt;a+=v*dt}tx+=(tlx-tx)*.08;ty+=(tly-ty)*.08;
const lev=Math.abs(Math.sin(a*Math.PI/180));d.style.transform=`translateY(${-lev*6}%) rotateX(${-ty*9+lev*8}deg) rotateY(${a+tx*10}deg) rotateZ(${lev*7-4}deg)`;$('.ombre').style.opacity=1-lev*.6;
const k=((Math.round(a/180)%2)+2)%2;met(k?'estam':'bar');requestAnimationFrame(boucle)}requestAnimationFrame(boucle);
const s=$('#sous');s.addEventListener('pointerdown',e=>{tire=true;x0=xp=e.clientX;bouge=0;v=0;s.setPointerCapture(e.pointerId)});
s.addEventListener('pointermove',e=>{if(!tire)return;const dx=e.clientX-xp;xp=e.clientX;bouge+=Math.abs(dx);a+=dx*.62;v=dx*32});
const lache=()=>{if(!tire)return;tire=false;if(bouge<6){but=Math.round(a/180)*180+180;v=520}else{but=Math.round((a+v*.22)/180)*180}};s.addEventListener('pointerup',lache);s.addEventListener('pointercancel',lache);
s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();but=Math.round(a/180)*180+180}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tlx=e.clientX/innerWidth-.5;tly=e.clientY/innerHeight-.5}},{passive:true});
/* la page entière se retourne comme le sous-bock */
const F=$('#faces'),mini=$('#mini');let occ=false;
mini.onclick=()=>{if(occ)return;occ=true;const L=[...document.querySelectorAll(`.c-${cote==='bar'?'bar':'est'} section`)];let i=L.findIndex(q=>q.getBoundingClientRect().bottom>innerHeight*.5);const dans=i>=0&&F.getBoundingClientRect().top<innerHeight*.5;
const bas=()=>{but=but+180;a=but;v=0;met(((but/180)%2+2)%2?'estam':'bar');if(dans){document.documentElement.style.scrollBehavior='auto';document.querySelectorAll(`.c-${cote==='bar'?'bar':'est'} section`)[i].scrollIntoView();document.documentElement.style.scrollBehavior=''}};
if(calme||!dans){bas();occ=false;return}
const org=()=>F.style.transformOrigin=`50% ${innerHeight/2-F.getBoundingClientRect().top}px`;org();
F.animate([{transform:'perspective(1700px) rotateY(0) scale(1)'},{transform:'perspective(1700px) rotateY(90deg) scale(.86)'}],{duration:300,easing:'ease-in'}).onfinish=()=>{bas();org();F.animate([{transform:'perspective(1700px) rotateY(-90deg) scale(.86)'},{transform:'perspective(1700px) rotateY(0) scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>occ=false}};
const vu=()=>{const r=$('#reserver').getBoundingClientRect().top;mini.classList.toggle('on',scrollY>innerHeight*.7&&r>innerHeight*.92)};addEventListener('scroll',vu,{passive:true});vu();
/* rangée des pressions à la souris */
const R=$('#rang');let g=false,gx=0;R.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){g=true;gx=e.clientX}});addEventListener('pointermove',e=>{if(g){R.scrollLeft-=e.clientX-gx;gx=e.clientX}});addEventListener('pointerup',()=>g=false);
/* réservation, démonstration */
let jour=null,heure=null,nb=4;const jo=$('#jours'),he=$('#heures');const c=()=>document.querySelector('input[name=c]:checked').value;
const service=(k,i)=>{if(!H[i])return[];if(k==='bar'){const o=[];for(let h=H[i][0];h<H[i][1];h+=2)o.push(hh(h));return o}if(k==='priv')return i===3?['Soir']:['Midi','Après-midi','Soir'];const m=['12h00','12h30','13h00'],q=['19h00','19h30','20h00','20h30'];return i===3?[]:i===6?q:[...m,...q]};
function maj(){jo.innerHTML=[1,2,3,4,5,6,0].map(i=>`<button type="button" data-j="${i}" ${service(c(),i).length?'':'disabled'} aria-pressed="${i===jour}">${J[i]}</button>`).join('');if(jour!==null&&!service(c(),jour).length){jour=null}const o=jour===null?[]:service(c(),jour);if(!o.includes(heure))heure=null;he.innerHTML=o.length?o.map(h=>`<button type="button" aria-pressed="${h===heure}">${h}</button>`).join(''):'<em style="padding-top:.55rem;font-style:normal;opacity:.75">Choisissez d\'abord le jour</em>'}maj();
jo.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){jour=+b.dataset.j;maj()}};he.onclick=e=>{const b=e.target.closest('button');if(b){heure=b.textContent;maj()}};
document.querySelectorAll('input[name=c]').forEach(r=>r.onchange=()=>{if(r.value==='priv'&&nb<15){nb=20;$('#nb').value=nb}maj()});
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{nb=Math.max(1,Math.min(90,nb+ +b.dataset.n));$('#nb').value=nb});
document.querySelectorAll('[data-c]').forEach(l=>l.addEventListener('click',()=>{const r=document.querySelector(`input[name=c][value=${l.dataset.c}]`);r.checked=true;r.onchange()}));
$('#f').onsubmit=e=>{e.preventDefault();const r=$('#ret'),n=$('#nom').value.trim(),m=$('#mail').value.trim();if(jour===null||!heure)return r.textContent='Il manque le jour ou l\'heure.';if(!n||!/^\S+@\S+\.\S+$/.test(m))return r.textContent='Il manque votre nom ou un email valide.';
r.textContent=`Démonstration : ${n}, ${nb} personne${nb>1?'s':''}, ${{bar:'au bar',estam:"Côté Estam'",priv:'en privatisation'}[c()]}, ${J[jour].toLowerCase()}, ${heure}. Rien n'est envoyé.`};
})();

(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
const demo=$('#demo');const dh=()=>document.documentElement.style.setProperty('--dh',demo.offsetHeight+'px');dh();addEventListener('resize',dh);
// 5 vrais avant / après du salon
const N=5,shots=$('#shots');
for(let i=0;i<N;i++){const d=document.createElement('div');d.className='shot';d.innerHTML=`<img class="av" src="img/av${i}.webp" alt="Avant le toilettage, chien n°${i+1}"><img class="ap" src="img/ap${i}.webp" alt="Après le toilettage, chien n°${i+1}">`;shots.appendChild(d)}
const S=$$('.shot'),caps=$$('.cap'),blade=$('#blade'),tav=$('#tav'),tap=$('#tap'),num=$('#num'),sec=$('#seance'),top=$('#top'),hint=$('.hint');
let cur=0;
function loop(){
  const r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight;
  const tgt=clamp(-r.top/tot,0,1)*(N+1.0);cur+=(tgt-cur)*0.12;if(Math.abs(tgt-cur)<1e-4)cur=tgt;
  const k=Math.min(N-1,Math.floor(cur)),f=cur-k; // segment courant
  S.forEach((s,i)=>{s.style.opacity=i===k?1:0;s.style.zIndex=i===k?2:1});
  // la tondeuse passe entre 0.25 et 0.8 du segment
  const w=k===N-1&&cur>=N?1:ease(clamp((f-0.22)/0.58,0,1));
  const ap=S[k].querySelector('.ap');ap.style.clipPath=`inset(0 0 0 ${(1-w)*100}%)`;
  blade.style.left=((1-w)*100)+'%';blade.style.opacity=(w>0&&w<1)?1:0;
  tav.style.opacity=w<0.5?1:0;tap.style.opacity=w>=0.5?1:0;
  num.textContent=String(k+1).padStart(2,'0');
  caps.forEach((c,i)=>{const d=Math.abs(cur-(i+0.15));const o=i===0?1-clamp((cur-0.42)/0.25,0,1):1-clamp((d-0.3)/0.25,0,1);c.style.opacity=o;c.style.transform=`translateY(calc(-50% + ${(cur-i-0.15)*-24}px))`});
  hint.style.opacity=1-clamp(cur*3,0,1);
  top.classList.toggle('solid',r.bottom<innerHeight*1.02);
  requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// horaires en direct + fermeture de Noël (affiche du salon : du 24 décembre au 2 janvier inclus)
const H={0:[],1:[[840,1080]],2:[[480,720],[840,1080]],3:[[480,720],[840,1080]],4:[[480,720],[840,1080]],5:[[480,720],[840,1080]],6:[[570,810]]};
function now(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}))}
function upd(){const n=now(),d=n.getDay(),m=n.getHours()*60+n.getMinutes();
 const t=n.getFullYear()*10000+(n.getMonth()+1)*100+n.getDate();
 const conge=t>=20261224&&t<=20270102;
 $$('#hrs tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d));
 const st=$('#status'),c=$('#conge');
 if(conge){st.textContent='Fermé pour les vacances de Noël';st.style.setProperty('--dot','#e0738a');c.textContent="Vacances de Noël : le salon est fermé du 24 décembre au 2 janvier inclus. Réouverture le samedi 3 janvier à 9h30. Belles fêtes à vous et à vos loulous !"}
 else{c.textContent='';const o=H[d].some(([a,b])=>m>=a&&m<b);st.textContent=o?'Ouvert en ce moment':'Fermé pour le moment';st.style.setProperty('--dot',o?'#2fbd73':'#c4473a')}}
upd();setInterval(upd,60000);

// fiche de rendez-vous (démo, rien n'est envoyé)
const f=$('#fiche'),ph=$('#fphoto img'),sig=$('#sig');
const P={chien:'av0',chat:'chat',rongeur:'lapin'};
function fill(){const a=f.a.value,n=f.nom.value.trim().replace(/[<>&]/g,'');
 const src='img/'+P[a]+'.webp';if(!ph.src.endsWith(src)){ph.style.opacity=0;setTimeout(()=>{ph.src=src;ph.onload=()=>ph.style.opacity=1},150)}
 sig.innerHTML='Fiche de <b>'+(n||({chien:'votre chien',chat:'votre chat',rongeur:'votre rongeur'})[a])+'</b>'}
f.addEventListener('input',fill);f.addEventListener('change',fill);fill();
f.addEventListener('submit',e=>{e.preventDefault();if(f.site.value)return;const msg=$('#msg');
 if(!f.checkValidity()){msg.textContent='Merci d\u2019indiquer votre nom et votre e-mail.';return}
 msg.textContent='Démonstration : dans le vrai site, la fiche arriverait au salon. Ici, rien n\u2019est envoyé.'});
})();

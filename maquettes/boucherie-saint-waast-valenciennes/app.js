(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
const demo=$('#demo');const dh=()=>document.documentElement.style.setProperty('--dh',demo.offsetHeight+'px');dh();addEventListener('resize',dh);
// la vitrine : on la longe en faisant défiler
const sec=$('#vitrine'),track=$('#track'),intro=$('#intro'),ard=$('#ardoise'),anum=$('#anum'),atxt=$('#atxt'),bar=$('#bar'),hint=$('#hint'),top=$('#top');
const CH=['Saucisses et plats préparés','Porc, saucisson et saucisses','Le bœuf, nature ou mariné','Pâtés et boudins noirs','Boudins blancs et feuilletés'];
let cur=0,last=-1;
function loop(){
 const r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight;
 const p=clamp(-r.top/tot,0,1);cur+=(p-cur)*0.1;if(Math.abs(p-cur)<1e-4)cur=p;
 const i0=clamp(cur/0.12,0,1); // l'intro s'efface
 intro.style.opacity=1-ease(i0);intro.style.transform=`translateY(${-ease(i0)*40}px)`;
 const q=clamp((cur-0.08)/0.72,0,1); // trajet le long de la vitrine (le panneau rouge couvre la fin)
 const max=track.scrollWidth-innerWidth;track.style.transform=`translate3d(${-ease(q)*max}px,0,0)`;
 bar.style.width=(q*100)+'%';
 ard.style.opacity=clamp((cur-0.07)*12,0,1);
 const imgs=track.children;let k=0,acc=0,x=ease(q)*max+innerWidth*0.4;
 for(let j=0;j<imgs.length;j++){acc+=imgs[j].offsetWidth;if(x<acc){k=j;break}k=j}
 if(k!==last){last=k;anum.textContent=String(k+1).padStart(2,'0')+' / 05';atxt.textContent=CH[k]}
 hint.style.opacity=clamp((cur-0.06)*12,0,1)*(1-clamp((cur-0.3)*8,0,1));
 top.classList.toggle('solid',r.bottom<innerHeight*1.02);
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// la pile de plateaux (vraies photos)
const pile=$('#pile'),P=['p1','p2','p3','p4','p5','p6','p7','p8'];$('#ptot').textContent=P.length;
let idx=0;const rot=()=>(Math.random()*16-8).toFixed(1);
P.slice().reverse().forEach((n,j)=>{const f=document.createElement('figure');f.innerHTML=`<img src="img/${n}.webp" alt="Plateau de charcuterie préparé à la boucherie" loading="lazy">`;f.style.transform=`translate(-50%,-50%) rotate(${rot()}deg)`;f.style.zIndex=j;pile.appendChild(f)});
const figs=[...pile.children].reverse();
function next(){const f=figs[idx%figs.length];
 f.style.transform=`translate(${innerWidth<860?'60%':'40%'},-60%) rotate(25deg)`;f.classList.add('gone');
 setTimeout(()=>{f.classList.remove('gone');const z=Math.min(...figs.map(x=>+x.style.zIndex))-1;f.style.zIndex=z;f.style.transform=`translate(-50%,-50%) rotate(${rot()}deg)`},650);
 idx++;$('#pcount').textContent=(idx%figs.length)+1}
pile.addEventListener('click',next);$('#pnext').addEventListener('click',next);
pile.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}});

// horaires en direct
const H={0:[],1:[[570,780],[930,1140]],2:[[570,780],[930,1140]],3:[],4:[[570,780],[930,1140]],5:[[570,780],[930,1140]],6:[[570,780],[930,1140]]};
function now(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}))}
function upd(){const n=now(),d=n.getDay(),m=n.getHours()*60+n.getMinutes(),t=n.getFullYear()*10000+(n.getMonth()+1)*100+n.getDate();
 let sl=H[d];if(t===20261231)sl=[[570,870]];if(t===20270101)sl=[];
 $$('#hrs tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d));
 const o=sl.some(([a,b])=>m>=a&&m<b),st=$('#status');st.textContent=o?'Ouvert en ce moment':'Fermé pour le moment';st.style.setProperty('--dot',o?'#2fa86a':'#c0392b');
 $('#fnote').textContent=t<=20270101?'Fêtes : jeudi 31 décembre de 9h30 à 14h30, fermé le 1er janvier.':''}
upd();setInterval(upd,60000);

// commande (démo, rien n'est envoyé)
const f=$('#bon'),tk=$('#ticket'),date=$('#date');date.min=new Date(Date.now()+86400000*2).toISOString().slice(0,10);
function tick(){const n=clamp(+f.pers.value||0,0,200);tk.textContent=`${f.quoi.value} · ${n} personne${n>1?'s':''}${f.date.value?' · retrait le '+new Date(f.date.value).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}):''}`}
f.addEventListener('input',tick);tick();
f.addEventListener('submit',e=>{e.preventDefault();if(f.site.value)return;const msg=$('#msg');
 if(!f.checkValidity()){msg.textContent='Merci d\u2019indiquer le jour de retrait, votre nom et votre e-mail.';return}
 msg.textContent='Démonstration : dans le vrai site, la commande arriverait à la boucherie. Ici, rien n\u2019est envoyé.'});
})();

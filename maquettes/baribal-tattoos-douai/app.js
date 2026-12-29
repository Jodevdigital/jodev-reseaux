(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
const demo=$('#demo');const dh=()=>document.documentElement.style.setProperty('--dh',demo.offsetHeight+'px');dh();addEventListener('resize',dh);
// dessin -> stencil -> encre
const sec=$('#encre'),l1=$('.l1'),l2=$('.l2'),caps=$$('.cap'),steps=$$('.steps li'),top=$('#top');
let cur=0;
function loop(){const r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight;
 const p=clamp(-r.top/tot,0,1)*4.2;cur+=(p-cur)*0.12;if(Math.abs(p-cur)<1e-4)cur=p;
 const s=ease(clamp((cur-1.1)/0.8,0,1));l1.style.clipPath=`inset(0 0 ${(1-s)*100}% 0)`; // le stencil se pose de haut en bas
 const e=ease(clamp((cur-2.2)/0.9,0,1));l2.style.setProperty('--r',(e*95)+'%'); // l'encre s'étale
 const C=[0,1.0,1.9,3.0];caps.forEach((c,i)=>{const d=Math.abs(cur-C[i]);const o=i===0?1-clamp((cur-0.35)/0.3,0,1):1-clamp((d-0.32)/0.25,0,1);c.style.opacity=o;c.style.transform=`translateY(calc(-50% + ${(cur-C[i])*-26}px))`});
 const k=cur<1.5?0:cur<2.5?1:2;steps.forEach((li,i)=>li.classList.toggle('on',i===k));
 top.classList.toggle('solid',r.bottom<innerHeight*1.02);
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// avant / après du cover-up
const ba=$('#ba'),bb=$('#bb'),h=$('#handle');let drag=false;
function set(x){const R=ba.getBoundingClientRect();const v=clamp((x-R.left)/R.width*100,0,100);bb.style.clipPath=`inset(0 ${100-v}% 0 0)`;h.style.left=v+'%';h.setAttribute('aria-valuenow',Math.round(v))}
ba.addEventListener('pointerdown',e=>{drag=true;ba.setPointerCapture(e.pointerId);set(e.clientX)});
ba.addEventListener('pointermove',e=>{if(drag)set(e.clientX)});
ba.addEventListener('pointerup',()=>drag=false);
h.addEventListener('keydown',e=>{const v=+h.getAttribute('aria-valuenow');const R=ba.getBoundingClientRect();if(e.key==='ArrowLeft')set(R.left+R.width*(v-5)/100);if(e.key==='ArrowRight')set(R.left+R.width*(v+5)/100)});

// le carnet : on tourne les pages (vraies réalisations)
const W=[['corbeau','Corbeau, mollet'],['roses','Roses, avant-bras'],['rose','Rose, main'],['fini2','Clés, cou'],['taureau','Taureau, bras']];
const book=$('#book');$('#kt').textContent=String(W.length).padStart(2,'0');
W.slice().reverse().forEach(([n,l])=>{const d=document.createElement('div');d.className='page';d.innerHTML=`<img src="img/${n}.webp" alt="Tatouage réalisé au salon : ${l}" loading="lazy">`;book.appendChild(d)});
const pages=[...book.children].reverse();let pi=0;
function lab(){$('#kn').textContent=String(pi%W.length+1).padStart(2,'0');$('#kl').textContent=W[pi%W.length][1]}lab();
function turn(){const pg=pages[pi%pages.length];pg.classList.add('flip');
 setTimeout(()=>{pg.style.transition='none';pg.classList.remove('flip');book.prepend(pg);void pg.offsetWidth;pg.style.transition=''},950);pi++;lab()}
book.addEventListener('click',turn);$('#turn').addEventListener('click',turn);
book.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();turn()}});

// mur de flashs (leurs vrais flashs ; le n°2 porte déjà le bandeau « Vendu » de leur publication)
const wall=$('#wall');[['flash1',1,0],['flash2',2,0],['flash3',3,0],['flash4',4,0],['flash5',5,0]].forEach(([n,num,sold])=>{const d=document.createElement('div');d.className='fla'+(sold?' sold':'');d.innerHTML=`<img src="img/${n}.webp" alt="Flash ornemental n°${num}${sold?', déjà vendu':''}" loading="lazy">`;wall.appendChild(d)});

// horaires en direct
function now(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'}))}
function upd(){const n=now(),d=n.getDay(),m=n.getHours()*60+n.getMinutes();$$('#hrs tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d));
 const o=d>=2&&d<=6&&m>=600&&m<1080,st=$('#status');st.textContent=o?'Le salon est ouvert':'Le salon est fermé pour le moment';st.style.setProperty('--dot',o?'#4caf7a':'#b3261e')}
upd();setInterval(upd,60000);

// fiche projet (démo, rien n'est envoyé)
const f=$('#fiche'),sum=$('#sum');
function s(){sum.textContent=`${f.style.value}, ${f.zone.value.toLowerCase()}, taille ${f.taille.value.split(' (')[0].toLowerCase()}.`}
f.addEventListener('input',s);f.addEventListener('change',s);s();
f.addEventListener('submit',e=>{e.preventDefault();if(f.site.value)return;const msg=$('#msg');
 if(!f.checkValidity()){msg.textContent='Merci d\u2019indiquer votre prénom et votre e-mail.';return}
 msg.textContent='Démonstration : dans le vrai site, votre projet arriverait au salon. Ici, rien n\u2019est envoyé.'});
})();

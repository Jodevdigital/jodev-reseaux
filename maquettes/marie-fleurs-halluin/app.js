(()=>{
const S=[
 {k:'noel',n:'Noël',t:'Arche de roses rouges, sapins givrés, poinsettias et étoiles lumineuses. Toute la boutique passe en rouge et blanc.'},
 {k:'valentin',n:'Saint-Valentin',t:'Roses géantes, roses éternelles sous cloche et petits cœurs en bois. On vous aide à choisir.'},
 {k:'printemps',n:'Printemps',t:'Orchidées blanches, anthuriums rouges et pots aux cerises. La boutique s\'éclaircit.'},
 {k:'ete',n:'Été',t:'Tournesols, marguerites qui sourient et transat rose. Même la boutique part en vacances.'}
];
const $=s=>document.querySelector(s);
const L=$('#layers'),dots=$('#dots'),sec=$('#saisons');
S.forEach((s,i)=>{
 const d=document.createElement('div');d.className='layer';d.style.zIndex=10+i;
 d.innerHTML=`<picture><source media="(max-width:900px)" srcset="img/s-${s.k}-m.webp"><img src="img/s-${s.k}.webp" alt="La boutique Marie Fleurs en décor de ${s.n}" ${i?'loading="lazy"':''}></picture><span class="edge"></span>`;
 L.appendChild(d);
 const li=document.createElement('li');li.innerHTML=`<button aria-label="${s.n}"><span>${s.n}</span></button>`;
 li.firstChild.onclick=()=>{const r=sec.getBoundingClientRect(),top=scrollY+r.top,len=sec.offsetHeight-innerHeight;scrollTo({top:top+len*(i/(S.length-1))*0.999+2,behavior:'smooth'})};
 dots.appendChild(li);
});
const layers=[...L.children],btns=[...dots.querySelectorAll('button')];
let cur=-1;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(){
 const r=sec.getBoundingClientRect(),len=sec.offsetHeight-innerHeight;
 const p=Math.min(1,Math.max(0,-r.top/len))*(S.length-1);
 layers.forEach((l,i)=>{
  if(i===0)return;
  const v=Math.min(1,Math.max(0,p-(i-1)));      // 0..1 wipe for layer i
  const e=reduce?(v>.5?1:0):v;
  l.style.clipPath=`inset(0 0 0 ${(1-e)*100}%)`;
  l.querySelector('.edge').style.opacity=(e>0&&e<1)?1:0;
  l.querySelector('img').style.transform=`scale(${1.08-0.08*e})`;
 });
 const idx=Math.round(p);
 if(idx!==cur){cur=idx;$('#sname').textContent=S[idx].n;$('#stxt').textContent=S[idx].t;btns.forEach((b,j)=>b.setAttribute('aria-current',j===idx));$('#hint').style.opacity=idx?0:1}
}
addEventListener('scroll',()=>requestAnimationFrame(frame),{passive:true});addEventListener('resize',frame);frame();

/* horaires (affiche « nouveaux horaires à partir du 1er septembre ») */
const H={0:null,1:null,2:[[10,12],[15,18.5]],3:[[10,12],[15,18.5]],4:[[10,12],[15,18.5]],5:[[10,12],[15,18.5]],6:[[9,12.5],[15,18]]};
const J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const f=x=>{const h=Math.floor(x),m=Math.round((x-h)*60);return h+'h'+(m?String(m).padStart(2,'0'):'')};
const now=new Date(),d=now.getDay(),h=now.getHours()+now.getMinutes()/60;
const today=H[d];let msg,open=false;
if(today){const s=today.find(([a,b])=>h>=a&&h<b);if(s){open=true;msg=`Ouvert, jusqu'à ${f(s[1])}`}else{const n=today.find(([a])=>h<a);msg=n?`Fermé, rouvre à ${f(n[0])}`:'Fermé pour aujourd\'hui'}}
else msg='Fermé aujourd\'hui';
if(!open&&!(today&&today.find(([a])=>h<a))){for(let k=1;k<8;k++){const t=H[(d+k)%7];if(t){msg+=` · rouvre ${k===1?'demain':J[(d+k)%7].toLowerCase()} à ${f(t[0][0])}`;break}}}
const st=$('#status');st.classList.toggle('on',open);st.querySelector('span').textContent=msg;
$('#openline').textContent=msg+'.';
$('#hours').innerHTML=[1,2,3,4,5,6,0].map(k=>`<tr${k===d?' class="today"':''}><th>${J[k]}</th><td>${H[k]?H[k].map(([a,b])=>f(a)+' – '+f(b)).join(' · '):'Fermé'}</td></tr>`).join('');
$('#form').addEventListener('submit',e=>{e.preventDefault();$('#ok').hidden=false});
})();

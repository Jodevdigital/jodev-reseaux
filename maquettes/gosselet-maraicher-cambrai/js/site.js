(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const NS="http://www.w3.org/2000/svg";
const ROWS=[{"n": "Laitue verte", "g": "Salades", "p": [[9.66, 20.57], [50.38, 22.04], [50.38, 25.63], [9.39, 24.15]]}, {"n": "Laitue rouge", "g": "Salades", "p": [[9.39, 24.9], [50.38, 26.38], [50.38, 29.98], [9.12, 28.49]]}, {"n": "Feuille verte", "g": "Salades", "p": [[9.12, 29.24], [50.38, 30.73], [50.38, 34.33], [8.85, 32.83]]}, {"n": "Feuille rouge", "g": "Salades", "p": [[8.85, 33.58], [50.38, 35.08], [50.38, 38.84], [8.57, 37.33]]}, {"n": "Batavia verte", "g": "Salades", "p": [[8.57, 38.09], [50.38, 39.6], [50.38, 43.36], [8.29, 41.84]]}, {"n": "Céleris vert", "g": "Salades", "p": [[8.01, 47.1], [50.38, 48.63], [50.38, 52.56], [7.71, 51.01]]}, {"n": "Chou vert", "g": "Choux", "p": [[7.12, 61.19], [50.38, 62.76], [50.38, 66.94], [6.82, 65.36]]}, {"n": "Chou rouge", "g": "Choux", "p": [[6.82, 66.12], [50.38, 67.69], [50.38, 71.79], [6.52, 70.2]]}, {"n": "Chou cabus blanc", "g": "Choux", "p": [[6.52, 70.95], [50.38, 72.54], [50.38, 76.8], [6.2, 75.21]]}, {"n": "Chou fleur", "g": "Choux", "p": [[6.2, 75.96], [50.38, 77.56], [50.38, 81.82], [5.89, 80.21]]}, {"n": "Chou brocolis", "g": "Choux", "p": [[5.89, 80.97], [50.38, 82.57], [50.38, 87.0], [5.57, 85.39]]}, {"n": "Ciboulette", "g": "Aromates", "p": [[51.12, 22.35], [90.38, 23.5], [90.56, 26.94], [51.12, 25.78]]}, {"n": "Citronnelle", "g": "Aromates", "p": [[51.12, 26.53], [90.56, 27.69], [90.76, 31.21], [51.12, 30.04]]}, {"n": "Coriandre", "g": "Aromates", "p": [[51.12, 30.79], [90.76, 31.96], [90.95, 35.48], [51.12, 34.31]]}, {"n": "Estragon", "g": "Aromates", "p": [[51.12, 35.06], [90.95, 36.23], [91.15, 39.83], [51.12, 38.65]]}, {"n": "Laurier", "g": "Aromates", "p": [[51.12, 39.41], [91.15, 40.58], [91.35, 44.27], [51.12, 43.08]]}, {"n": "Lavande", "g": "Aromates", "p": [[51.12, 43.84], [91.35, 45.02], [91.55, 48.79], [51.12, 47.6]]}, {"n": "Menthe", "g": "Aromates", "p": [[51.12, 48.35], [91.55, 49.54], [91.76, 53.31], [51.12, 52.12]]}, {"n": "Origan / Marjolaine", "g": "Aromates", "p": [[51.12, 52.87], [91.76, 54.06], [91.97, 57.92], [51.12, 56.71]]}, {"n": "Oseille", "g": "Aromates", "p": [[51.12, 57.47], [91.97, 58.67], [92.18, 62.6], [51.12, 61.4]]}, {"n": "Persil frisé", "g": "Aromates", "p": [[51.12, 62.15], [92.18, 63.36], [92.39, 67.29], [51.12, 66.08]]}, {"n": "Persil plat", "g": "Aromates", "p": [[51.12, 66.83], [92.39, 68.05], [92.61, 72.06], [51.12, 70.84]]}, {"n": "Romarin", "g": "Aromates", "p": [[51.12, 71.6], [92.61, 72.82], [92.83, 77.0], [51.12, 75.78]]}, {"n": "Sarriette", "g": "Aromates", "p": [[51.12, 76.53], [92.83, 77.76], [93.05, 81.86], [51.12, 80.63]]}, {"n": "Sauge", "g": "Aromates", "p": [[51.12, 81.38], [93.05, 82.61], [93.27, 86.8], [51.12, 85.56]]}, {"n": "Thym / Thym citron", "g": "Aromates", "p": [[51.12, 86.31], [93.27, 87.55], [93.5, 91.82], [51.12, 90.58]]}];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- liste du moment : surligneur sur la vraie feuille ---------- */
const panier=new Map();
const zones=$("#zones"),fluo=$("#fluo");
const traits=new Map();
const mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const lerp=(a,b,t)=>a+(b-a)*t;
ROWS.forEach((r,i)=>{
  const pts=r.p.map(p=>p.join(",")).join(" ");
  const z=mk("polygon",{points:pts,class:"zone",tabindex:"0",role:"checkbox","aria-checked":"false","aria-label":r.n+" ("+r.g+")"});
  const s=mk("polygon",{points:pts,class:"surv"});
  z.addEventListener("click",()=>basculer(i));
  z.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter"){e.preventDefault();basculer(i)}});
  zones.append(z,s);r.el=z;
});
function trait(i){
  const r=ROWS[i],[a,b,c,d]=r.p;
  const per=r.g==="Aromates"?1.42:1.5;
  const lg=Math.min(b[0]-a[0]-.6,r.n.length*per+1.6);
  const x0=a[0]-.25,x1=a[0]+lg;
  const t1=(x1-a[0])/(b[0]-a[0]);
  const yTop=t=>lerp(a[1],b[1],t),yBot=t=>lerp(d[1],c[1],t);
  const h=t=>yBot(t)-yTop(t);
  const j=()=>(Math.random()-.5)*.35;
  const top0=yTop(0)+h(0)*.1+j(),bot0=yBot(0)-h(0)*.15+j();
  const top1=yTop(t1)+h(t1)*.08+j(),bot1=yBot(t1)-h(t1)*.18+j();
  const path=`M${x0+.5},${top0} L${x1-.3},${top1} Q${x1+.35},${(top1+bot1)/2} ${x1-.1},${bot1} L${x0+.2},${bot0} Q${x0-.3},${(top0+bot0)/2} ${x0+.5},${top0}Z`;
  const id="c"+i,cp=mk("clipPath",{id}),rect=mk("rect",{x:x0-1,y:0,width:0,height:100});
  cp.append(rect);
  const g=mk("g",{"clip-path":`url(#${id})`});
  g.append(cp,mk("path",{d:path}));
  g.append(mk("path",{d:path,transform:`translate(0 ${(Math.random()-.5)*.25})`,opacity:".35"}));
  fluo.append(g);
  return {g,rect,w:x1-x0+2};
}
function anim(rect,from,to,ms,done){
  if(reduce){rect.setAttribute("width",to);done&&done();return}
  const t0=performance.now();
  const f=now=>{const k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);rect.setAttribute("width",Math.max(0,from+(to-from)*e));k<1?requestAnimationFrame(f):done&&done()};
  requestAnimationFrame(f);
}
function basculer(i){
  const r=ROWS[i];
  if(traits.has(i)){const t=traits.get(i);traits.delete(i);anim(t.rect,t.w,0,220,()=>t.g.remove());r.el.setAttribute("aria-checked","false");panier.delete(r.n)}
  else{const t=trait(i);traits.set(i,t);anim(t.rect,0,t.w,420);r.el.setAttribute("aria-checked","true");panier.set(r.n,{g:r.g,q:1,i})}
  rendre();
}

/* ---------- crémerie ---------- */
$$(".parfums").forEach(box=>{
  const lib={beurre:"Beurre",yaourt:"Yaourt",flan:"Flan"}[box.dataset.type];
  box.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);
    const nom=lib+" "+b.textContent.toLowerCase();
    on?panier.set(nom,{g:"Crémerie",q:1,b}):panier.delete(nom);
    rendre();
    const n=$$(".parfums button[aria-pressed=true]").length;
    $("#choix").textContent=n?`${n} produit${n>1?"s":""} de la crémerie dans votre liste.`:"Touchez vos parfums préférés : on les ajoute à votre liste.";
  });
});

/* ---------- panier ---------- */
const ul=$("#lignes");
function rendre(){
  ul.textContent="";
  for(const [nom,o] of panier){
    const li=document.createElement("li");
    li.innerHTML=`<span><span class="nom"></span><span class="grp"></span></span><span class="qte"><button type="button" aria-label="Un de moins">−</button><output></output><button type="button" aria-label="Un de plus">+</button></span>`;
    li.querySelector(".nom").textContent=nom;li.querySelector(".grp").textContent=o.g;li.querySelector("output").textContent=o.q;
    const [m,p]=li.querySelectorAll("button");
    p.onclick=()=>{o.q=Math.min(30,o.q+1);rendre()};
    m.onclick=()=>{if(o.q>1){o.q--;rendre()}else if(o.i!==undefined){basculer(o.i)}else{o.b.click()}};
    ul.append(li);
  }
  const n=panier.size;
  $("#vide").hidden=n>0;
  $("#nb").textContent=n?`${n} article${n>1?"s":""}`:"vide";
  $("#envoyer").disabled=!n;
  $("#barre-liste").textContent=n?`Ma liste (${n})`:"Ma liste";
}
$("#retrait").addEventListener("submit",e=>{
  e.preventDefault();
  const f=e.target;
  if(f.site.value)return;
  if(!f.prenom.value.trim()){f.prenom.focus();return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())){f.email.focus();return}
  $("#demo").classList.add("on");
});

/* ---------- prochain marché (mercredi et samedi matin) ---------- */
(function(){
  const now=new Date(),jours=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],mois=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
  const d=new Date(now);let txt,st;
  const auj=(d.getDay()===3||d.getDay()===6)&&d.getHours()<12;
  if(auj){txt="C'est <strong>ce matin</strong> : on vous attend au Marché couvert.";st="Marché couvert ce matin · place Robert-Leroy"}
  else{
    do{d.setDate(d.getDate()+1)}while(d.getDay()!==3&&d.getDay()!==6);
    const ecart=Math.round((new Date(d.toDateString())-new Date(now.toDateString()))/864e5);
    const quand=ecart===1?"demain matin":`${jours[d.getDay()]} ${d.getDate()} ${mois[d.getMonth()]}, au matin`;
    txt=`Prochain marché : <strong>${quand}</strong>.`;st=`Prochain Marché couvert · ${quand}`;
  }
  $("#prochain").innerHTML=txt;$("#statut").textContent=st;
  const j=d.getDay();
  $$("#horaire div").forEach(x=>x.classList.toggle("on",+x.dataset.j===j));
})();

/* ---------- du champ à l'étal ---------- */
const piste=$("#piste"),figs=$$("#cadre figure"),imgs=figs.map(f=>f.querySelector("img")),lis=$$("#etapes li"),cpt=$("#compteur");
const big=matchMedia("(min-width:981px)");
let last=-1;
function etal(){
  if(!big.matches)return;
  const r=piste.getBoundingClientRect(),tot=r.height-innerHeight;
  const p=Math.min(1,Math.max(0,-r.top/tot)),f=Math.min(figs.length-1,p*(figs.length-1)*1.15);
  figs.forEach((fg,i)=>{
    if(i>0){const k=Math.min(1,Math.max(0,f-(i-1)));const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;fg.style.clipPath=`inset(${(1-e)*100}% 0 0 0)`}
    const loc=Math.min(1,Math.max(0,f-i+1));imgs[i].style.transform=`scale(${1.12-.1*loc}) translateY(${(1-loc)*2}%)`;
  });
  const idx=Math.min(figs.length-1,Math.round(f));
  if(idx!==last){last=idx;lis.forEach((l,i)=>l.classList.toggle("on",i===idx));cpt.textContent=`0${idx+1} / 0${figs.length}`}
}
let tick=false;
addEventListener("scroll",()=>{if(!tick){tick=true;requestAnimationFrame(()=>{etal();tick=false})}},{passive:true});
addEventListener("resize",etal);etal();
if(!big.matches)$$(".etapes .ph").forEach(p=>p.hidden=false);
})();

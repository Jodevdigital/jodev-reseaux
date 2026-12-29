(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=t=>t*t*(3-2*t);
const demo=$('#demo');const setDh=()=>document.documentElement.style.setProperty('--dh',demo.offsetHeight+'px');setDh();addEventListener('resize',setDh);
const mont=$('#montage'),ph1=$('.ph1'),ph2=$('.ph2'),haze=$('.haze'),water=$('.water'),tower=$('.tower'),count=$('.count'),et=$('#etage'),caps=$$('.cap'),top=$('#top'),hint=$('.hint');
const ETAGES=9;let cur=0,tgt=0;
function prog(){const r=mont.getBoundingClientRect();const tot=mont.offsetHeight-innerHeight;return clamp(-r.top/tot,0,1)}
function frame(){
  tgt=prog()*5.2;cur+=(tgt-cur)*0.12;if(Math.abs(tgt-cur)<.0005)cur=tgt;
  const p=cur;
  // phase 0-1 : photo four, 1-2 : choux glacés (wipe from right), 2-2.6 : photos shrink away, haze appears
  const w2=ease(clamp(p-0.55,0,1));
  ph2.style.opacity=w2>0?1:0;ph2.style.clipPath=`inset(0 0 0 ${(1-w2)*100}%)`;
  const out=ease(clamp((p-1.8)/0.8,0,1));
  [ph1,ph2].forEach(e=>{e.style.clipPath=e===ph2?`inset(${out*50}% ${out*50}% ${out*50}% ${Math.max((1-w2)*100,out*50)}% round ${out*40}px)`:`inset(${out*50}% round ${out*40}px)`});
  haze.style.opacity=out;water.style.opacity=out;
  // tower build 2.4-4.2
  const b=clamp((p-2.3)/1.4,0,1);
  tower.style.opacity=b>0?1:0;
  tower.style.clipPath=`inset(${(1-b)*100}% -20% 0 -20%)`;
  tower.style.transform=`translateX(-50%) translateY(${(1-ease(clamp((p-2.2)/0.6,0,1)))*8}vh)`;
  count.style.opacity=clamp((p-2.4)*4,0,1)*(1-clamp((p-4.3)*3,0,1));
  et.textContent=Math.max(1,Math.ceil(b*ETAGES));
  count.querySelector('span').textContent=b>=1?'étages':'étage'+(Math.ceil(b*ETAGES)>1?'s':'');
  // captions
  const centers=[0,1.0,1.6,2.9,3.95];
  caps.forEach((c,i)=>{const d=Math.abs(p-centers[i]);const o=i===0?1-clamp(p/0.45,0,1):1-clamp((d-0.18)/0.3,0,1);c.style.opacity=o;c.style.transform=`translateY(calc(-50% + ${(p-centers[i])*-30}px))`});
  hint.style.opacity=.85*(1-clamp(p*3,0,1));
  top.classList.toggle('solid',mont.getBoundingClientRect().bottom<innerHeight*1.02);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// occasions (vraies photos So Choux)
const OCC=[
 {img:'mariage',pa:'tour-blanche',lead:"Une tour de choux haute, fleurie dans vos couleurs, montée pour le grand jour.",l:["Fleurs fraîches et marguerites en sucre","Plaque au nom des mariés","Parfums de choux au choix"]},
 {img:'bapteme',pa:'roses',lead:"Le prénom et la date sur la plaque, des fleurs jaunes ou roses, des choux variés.",l:["Plaque « Baptême » personnalisée","Choux nature, rochers et fruités","Décor assorti à la fête"]},
 {img:'anniv',pa:'tour-fetes',lead:"La pièce montée ne sert pas qu'aux mariages : elle fait aussi les anniversaires.",l:["Plaque « Joyeux anniversaire »","Choux craquelins et rochers chocolat","Toutes les hauteurs"]},
 {img:'chiffre',pa:'lettre',lead:"Un chiffre ou une lettre en choux, pour un âge ou une initiale.",l:["Chiffres pour les anniversaires","Lettres et prénoms","Fleurs et décor au choix"]},
 {img:'halloween',pa:'paques',lead:"Citrouilles à Halloween, nids à Pâques, rennes à Noël : les choux suivent le calendrier.",l:["Halloween : les choux citrouilles","Pâques : le nid et ses poussins","Noël : le renne des neiges"]}
];
const oimg=$('#oimg'),opa=$('#opa'),olead=$('#olead'),olist=$('#olist');
function setOcc(k){const o=OCC[k];$$('.occ button').forEach((b,i)=>{b.classList.toggle('on',i==k);b.setAttribute('aria-selected',i==k)});
 oimg.style.opacity=0;opa.style.opacity=0;
 setTimeout(()=>{oimg.src='img/'+o.img+'.webp';opa.src='img/'+o.pa+'.webp';oimg.alt='Pièce montée So Choux : '+$$('.occ button')[k].textContent;opa.alt='';oimg.onload=()=>oimg.style.opacity=1;opa.onload=()=>opa.style.opacity=1},200);
 olead.textContent=o.lead;olist.innerHTML=o.l.map(x=>'<li>'+x+'</li>').join('')}
$$('.occ button').forEach(b=>b.addEventListener('click',()=>setOcc(+b.dataset.k)));setOcc(0);
['anniv','chiffre','halloween','bapteme','tour-blanche','roses','tour-fetes','lettre','paques'].forEach(n=>{const i=new Image();i.src='img/'+n+'.webp'});

// boutique : statut en direct (heure de Paris)
function paris(){const s=new Date().toLocaleString('en-US',{timeZone:'Europe/Paris'});return new Date(s)}
const H={1:[],2:[[600,750],[840,1110]],3:[[600,750],[840,1050]],4:[[600,750],[840,1110]],5:[[600,750],[840,1110]],6:[[570,750],[840,1140]],0:[]};
function status(){const n=paris(),d=n.getDay(),m=n.getHours()*60+n.getMinutes(),y=n.getFullYear(),mo=n.getMonth()+1,da=n.getDate();
 let sl=H[d];const st=$('#status');
 if(y===2026&&mo===12&&da===31)sl=[[540,1020]];
 if(y===2026&&mo===12&&da===29)sl=[[600,750],[840,1110]];
 $$('#hrs tr').forEach(r=>r.classList.toggle('today',+r.dataset.d===d));
 const open=sl.some(([a,b])=>m>=a&&m<b);
 if(open){st.textContent='Ouvert en ce moment';st.style.setProperty('--dot','#3bb273')}
 else if(d===0&&!(mo===12&&da>=28)){st.textContent='Dimanche : retrait des commandes';st.style.setProperty('--dot','#e2a93b')}
 else{st.textContent='Fermé pour le moment';st.style.setProperty('--dot','#c4473a')}
 const fn=$('#fnote');
 if(y===2026&&mo===12&&(da<29||(da===29&&m<1110)))fn.textContent="Nouvel An : commandes jusqu'au lundi 29 décembre. Mercredi 31 décembre, ouvert de 9h à 17h.";
 else if(y===2026&&mo===12&&da<=31)fn.textContent="Mercredi 31 décembre : ouvert de 9h à 17h. Belle fin d'année !";
 else fn.textContent='';
}
status();setInterval(status,60000);

// bon de commande (démo, rien n'est envoyé)
const f=$('#bon'),date=$('#date'),inv=$('#inv'),recap=$('#recap'),mini=$('#mini');
const tm=new Date(Date.now()+86400000*3);date.min=tm.toISOString().slice(0,10);
$('#no').textContent='N° '+String(Math.floor(Math.random()*9000)+1000);
function upd(){const n=clamp(+inv.value||0,0,300);const fete=f.fete.value;const pr=f.pr.value.trim();
 const h=clamp(n/120,0.25,1);mini.style.clipPath=`inset(${(1-h)*100}% -10% 0 -10%)`;
 recap.innerHTML=`<b>${fete}${pr?' de '+pr.replace(/[<>&]/g,''):''}</b> · ${n} invités.<br>So Choux vous répond par e-mail avec la hauteur conseillée et le devis.`}
f.addEventListener('input',upd);upd();
f.addEventListener('submit',e=>{e.preventDefault();const msg=$('#msg');
 if(f.site.value)return;
 if(!f.checkValidity()){msg.textContent='Merci de remplir la date, le nombre d\u2019invités, votre nom et votre e-mail.';return}
 msg.textContent='Démonstration : dans le vrai site, votre demande arriverait chez So Choux. Ici, rien n\u2019est envoyé.';});
})();

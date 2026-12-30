(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Paris time + status
const hours={0:[[720,870]],1:[],2:[[720,840]],3:[[720,840],[1140,1320]],4:[[720,840],[1140,1320]],5:[[720,840],[1140,1320]],6:[[720,840],[1140,1320]]};
function paris(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return{d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),m:+g('hour')%24*60+ +g('minute')}}
const fmt=m=>Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
function status(){const {d,m}=paris(),el=$('#status');const t=hours[d];const cur=t.find(([a,b])=>m>=a&&m<b);
 if(cur){el.textContent='Ouvert, jusqu’à '+fmt(cur[1]);el.className='status is-open';}
 else{const nx=t.find(([a])=>a>m);let txt;if(nx)txt='Fermé, ouvre à '+fmt(nx[0]);else{for(let i=1;i<8;i++){const dd=(d+i)%7;if(hours[dd].length){txt='Fermé, ouvre '+(i===1?'demain':['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][dd])+' à '+fmt(hours[dd][0][0]);break}}}el.textContent=txt;el.className='status is-closed';}
 $$('#hours tr').forEach(r=>r.classList.toggle('is-today',+r.dataset.d===d));}
status();setInterval(status,60000);
// header
const sec=document.querySelector('#signature');const hd=$('#hd'),mbar=$('#mbar'),resa=$('#resa');
addEventListener('scroll',()=>{hd.classList.toggle('is-solid',scrollY>40);const r=resa.getBoundingClientRect(),g=sec.getBoundingClientRect();mbar.classList.toggle('on',scrollY>innerHeight*.8&&!(r.top<innerHeight&&r.bottom>0)&&!(g.top<10&&g.bottom>innerHeight))},{passive:true});
// signature plate
const ids=['183','187','185','152','181','056'];const plate=$('#plate');
const imgs=ids.map((id,i)=>{const im=new Image();im.src='img/rig/'+id+'.webp';im.alt='';im.decoding='async';if(i>1)im.loading='lazy';plate.appendChild(im);return im});
$('#sigT').textContent=ids.length;
let tgt=0,cur=0;
const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
function prog(){const r=sec.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))}
function draw(p){const f=p*(ids.length-1),i=Math.min(ids.length-1,Math.floor(f)),t=f-i;const hold=.4;const e=t<hold?0:(t-hold)/(1-hold);const ee=e*e*(3-2*e);
 imgs.forEach((im,k)=>{let o=0,r=0,s=1;if(k===i){o=1;r=p*20;}else if(k===i+1){o=ee;r=p*20-(1-ee)*28;s=1+(1-ee)*.05;}
  im.style.opacity=o;im.style.zIndex=k===i+1?2:1;im.style.transform=red?'none':`rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`});
 $('#sigN').textContent=Math.min(ids.length,Math.round(f)+1);}
function tick(){tgt=prog();cur+= (tgt-cur)*.12;if(Math.abs(tgt-cur)<.0005)cur=tgt;draw(cur);requestAnimationFrame(tick)}
draw(0);requestAnimationFrame(tick);
// menu
const W={r:'rouge',b:'blanc',p:'rosé'};
const M={
entrees:[['Gravlax de filet de canard','Miel, vinaigre de cidre et romarin, condiment de maïs torréfié.','13,90','b','AOC Graves, Château Haut Selve 2023'],
['Cromesquis de Saint-Jacques au comté','Noisettes et chapelure panko, sauce aux cacahuètes.','15,90','b','AOC Bourgogne Rully Chardonnay 2022'],
['Gnocchis forestiers','Gratinés au panko et à la mozzarella, jus corsé, échalotes.','12,90','r','AOC Saint-Émilion Grand Cru 2015'],
['Poulpe en tempura','Mayonnaise infusée au poireau.','14,90','r','AOP Côtes du Rhône Villages Semaska 2022'],
['Planche charcuterie fromage','Sélection de 3 charcuteries et de 3 fromages. Petite ou grande.','15,00 / 25,00'],
['Saucisson','En fonction des arrivages.','5,90']],
plats:[['Rigatoni à la truffe et Saint-Jacques snackées','Le plat signature de la maison.','22,90','r','AOP Château Laborde, Lalande-de-Pomerol 2019'],
['Tartare de bœuf','Supplément truffe : +4,00.','17,90','p','AOP Domaine des Peirecèdes, Le Fil d’Ariane 2024'],
['Médaillon de porc','Lard grillé croustillant, condiment feta et tomates séchées.','19,90','b','AOP Bourgogne Aligoté « Philippe Girard » 2023'],
['Langue de chat tranchée','Sauce « Café de Paris ».','20,90','r','AOC Graves, Château Haut Selve 2020'],
['Salade des Gourmets','Ceviche de saumon frais, burrata, vinaigrette citron-basilic, toast à l’ail.','18,90','p','AOC Château Marmorières « Le Couple Français » 2024'],
['Burger des Gourmets','Brioche au beurre, poulet pané au panko, oignons frits, lard grillé, sauce cheddar à la moutarde, pickles de chou.','18,90','r','AOP Pic-Saint-Loup « La Bonne Pioche » 2022'],
['Risotto curry','Volaille et chorizo façon poke bowl.','17,90','b','IGP Malvasia Callas 2018'],
['Poisson blanc rôti','Crème de petits pois et écrasé de pommes de terre.','21,90','b','AOP Limoux Chardonnay, Domaine de l’Aigle 2023'],
['Bavette des Gourmets','Sauce échalote à l’ancienne.','16,90','r','AOP Terrasses du Larzac 2022']],
desserts:[['Brioche perdue','Boule de glace à la vanille, caramel au beurre salé et cacahuètes.','6,90'],['Café des Gourmets','Assortiment de 3 mini-gourmandises.','7,90'],['Crumble revisité','Aux fraises et à la vanille.','7,90'],['Entremets façon tiramisu','Biscuit boudoir, mousse vanille et insert café.','6,90'],['Opéra des Gourmets','Biscuit Joconde, nougat-spéculoos et nappage caramel.','7,90']],
glaces:[['Dame blanche','3 boules vanille, chantilly, nappage chocolat chaud maison.','7,90'],['Dame noire','3 boules chocolat, chantilly, nappage chocolat chaud maison.','7,90'],['Café liégeois','3 boules café, chantilly, expresso.','7,90'],['Colonel','3 boules citron vert, vodka.','8,90'],['Commandant','3 boules poire, poire cognac.','8,90'],['Coupe des Gourmets','Vanille, nougat, caramel, chantilly, brisures spéculoos et nappage caramel au beurre salé.','8,90']],
cocktails:[['Les 3 Gourmets','Le cocktail de la maison, à base de crème de mûre.','7,00'],['Moscow Mule','Ginger beer, vodka, citron vert.','6,50'],['Mojito classique','Rhum blanc, citron vert, menthe, sucre de canne, eau pétillante.','8,00'],['Apérol Spritz / Saint-Germain Spritz','Prosecco, eau pétillante.','8,50'],['Maï-Taï','Rhum blanc et rhum brun, citron vert, sucre de canne, orgeat, Grand Marnier.','8,50'],['Strawberry','Jus de fraise, sucre de canne au basilic, vodka, citron vert.','8,90'],['Whisky Sour','Whisky, citron vert, sucre de canne, blanc d’œuf.','8,90'],['Cocktail sans alcool','','7,00']],
bulles:[['Crémant Bestheim','Coupe 5,00 · bouteille 32,00','5,00'],['Champagne Canard-Duchêne brut','Coupe 9,00 · bouteille 52,00','9,00'],['Champagne Canard-Duchêne blanc de blancs','Coupe 11,00 · bouteille 60,00','11,00'],['Champagne Aspasie cuvée 2013','La bouteille','54,00']]};
const menu=$('#menu');
function show(k){menu.innerHTML=M[k].map(([n,d,p,w,wl])=>`<div class="it"><div class="it__top"><span class="it__n">${n}</span><span class="it__p">${p}</span></div>${d?`<p class="it__d">${d}</p>`:''}${w?`<span class="it__w"><span class="wine wine--${w}"></span>${wl}</span>`:''}</div>`).join('')}
show('entrees');
$$('#tabs button').forEach(b=>b.addEventListener('click',()=>{$$('#tabs button').forEach(x=>x.setAttribute('aria-selected',x===b));show(b.dataset.t)}));
// resa
const dIn=$('#rDate'),nSel=$('#rN');for(let i=1;i<=12;i++)nSel.add(new Option(i+(i>1?' personnes':' personne'),i));nSel.value=2;
const iso=d=>d.toISOString().slice(0,10);const today=new Date();dIn.min=iso(today);
let first=new Date(today);while(first.getDay()===1)first.setDate(first.getDate()+1);dIn.value=iso(first);
const svc=$$('#rSvc input');
function upd(){const d=new Date(dIn.value+'T12:00');const wd=d.getDay();const soir=wd>=3&&wd<=6;svc[1].disabled=!soir;if(!soir)svc[0].checked=true;
 const msg=$('#rMsg');if(wd===1){msg.textContent='Le restaurant est fermé le lundi.';msg.className='resa__msg err'}else{msg.textContent='';msg.className='resa__msg'}}
dIn.addEventListener('change',upd);upd();
$('#resaForm').addEventListener('submit',e=>{e.preventDefault();const f=e.target,msg=$('#rMsg');if(f.site.value)return;
 const d=new Date(dIn.value+'T12:00');if(d.getDay()===1){msg.textContent='Le restaurant est fermé le lundi.';msg.className='resa__msg err';return}
 if(!f.nom.value.trim()||!f.contact.value.trim()){msg.textContent='Indiquez votre nom et un moyen de vous joindre.';msg.className='resa__msg err';return}
 const ds=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 msg.textContent=`Demande prête : ${nSel.value} couvert(s), ${ds}, ${f.svc.value}. (Démonstration, rien n’a été envoyé.)`;msg.className='resa__msg ok'});
})();

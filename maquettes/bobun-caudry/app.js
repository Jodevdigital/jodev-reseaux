(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const eur=n=>n.toFixed(2).replace('.',',')+' €';

/* ---------- le plat à l'affiche : leurs vraies photos, la scène change avec le plat ---------- */
const D=[
 ['135','#2a160c',0,'Le plat maison','Le BÔBUN signature','Vermicelles de riz, bœuf sauté, nems croustillants, carottes, concombre, soja et menthe fraîche.'],
 ['088','#0b0a09',0,'Bol du jour','Vermicelles, poulet et crudités','Poulet, vermicelles de riz, papaye râpée, tomates cerises, cacahuètes, coriandre et menthe.'],
 ['157','#2a160a',0,'À partager','La crêpe croustillante','Crêpe dorée et garnie, salade fraîche et sauce aux cacahuètes pour tremper.'],
 ['061','#ebe7e1',1,'Street food','Bao au poulet croustillant','Pain vapeur moelleux, poulet croustillant, sauce pimentée, sésame, ciboule et crudités.'],
 ['067','#3a3d42',0,'Au wok','Nouilles sautées aux crevettes','Nouilles plates sautées au wok, crevettes, ciboule. Servies dans leur bol kraft.'],
 ['122','#3a2a1c',0,'Fraîcheur','Le bol omelette','Omelette fine, farce maison, salade et sauce aux cacahuètes à part.']];
const heroEl=$('#hero'),media=$('#hMedia'),rail=$('#rail');
D.forEach((d,i)=>{const im=new Image();im.src='img/h'+d[0]+'.webp';im.alt='';im.className='hp'+(i?'':' on');im.decoding='async';media.appendChild(im);
  const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-label',d[4]);if(!i)b.className='on';
  b.innerHTML='<img src="img/t'+d[0]+'.webp" alt="" width="220" height="220"><span>'+d[4]+'</span>';b.onclick=()=>{stopAuto();show(i,b);};rail.appendChild(b);});
const pics=$$('.hp',media);let cur=0,busy=false;
function paint(i){const d=D[i];heroEl.style.setProperty('--bg',d[1]);heroEl.classList.toggle('light',!!d[2]);}
paint(0);
function show(i,from){if(i===cur||busy)return;busy=true;const d=D[i],old=pics[cur],nw=pics[i];
  const mr=media.getBoundingClientRect();let ox=50,oy=50;
  if(from){const r=from.getBoundingClientRect();ox=(r.left+r.width/2-mr.left)/mr.width*100;oy=(r.top+r.height/2-mr.top)/mr.height*100;}
  nw.style.zIndex=3;old.style.zIndex=2;nw.classList.add('on');
  const dur=reduce?1:950;
  nw.animate([{clipPath:`circle(0% at ${ox}% ${oy}%)`,transform:'scale(1.1)'},{clipPath:`circle(160% at ${ox}% ${oy}%)`,transform:'scale(1)'}],{duration:dur,easing:'cubic-bezier(.6,0,.2,1)'});
  paint(i);
  const box=$('.dish');box.classList.add('swap');
  setTimeout(()=>{$('#dK').textContent=d[3];$('#dName').textContent=d[4];$('#dDesc').textContent=d[5];box.classList.remove('swap');},reduce?0:260);
  $$('button',rail).forEach((b,j)=>b.classList.toggle('on',j===i));
  setTimeout(()=>{old.classList.remove('on');old.style.zIndex='';nw.style.zIndex='';cur=i;busy=false;},dur+30);}
let auto=setInterval(()=>{if(document.hidden)return;if(heroEl.getBoundingClientRect().bottom<0)return;const n=(cur+1)%D.length;show(n,$$('button',rail)[n]);},5200);
function stopAuto(){clearInterval(auto);}
let sx=null;heroEl.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;sx=e.clientX;});
addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>50){stopAuto();const n=(cur+(dx<0?1:D.length-1))%D.length;show(n,$$('button',rail)[n]);}});

/* ---------- la carte de la semaine (du 7 au 13 décembre) ---------- */
const M=[['Entrées & gourmandises',[
  ['Nem poulet','',1],['Samoussa bœuf','',1.5],['Beignet de crevette','',1.5],['Beignet de crevette pomme de terre','',2],
  ['Corndog raclette ou maroilles · petit','new',3],['Corndog raclette ou maroilles · grand','new',6],['Corndog boudin blanc, raclette ou maroilles','new',6]]],
 ['Nos plats',[['Soupe phở','Nouilles, poulet, boulettes de bœuf et pâté vietnamien',11],['Crousty poulet','',11]]],
 ['Dessert',[['Perle de coco','',2]]]];
const menu=$('#menu');const bag=new Map();
M.forEach(([t,items])=>{const h=document.createElement('h3');h.textContent=t;menu.appendChild(h);
  items.forEach(([n,sub,p])=>{const row=document.createElement('div');row.className='item';
    const isNew=sub==='new';
    row.innerHTML='<b>'+n+(isNew?'<span class="tag">Nouveau</span>':'')+(!isNew&&sub?'<small>'+sub+'</small>':'')+'</b><span class="price">'+eur(p)+'</span><button class="add" type="button" aria-label="Ajouter '+n+'">+</button>';
    $('.add',row).addEventListener('click',ev=>{const cur=bag.get(n);bag.set(n,{p,q:(cur?cur.q:0)+1});renderBag();const b=ev.currentTarget;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');});
    menu.appendChild(row);});});
function renderBag(){const ul=$('#bagList');ul.innerHTML='';let t=0;
  if(!bag.size)ul.innerHTML='<li class="empty">Ajoutez des plats avec le bouton +.</li>';
  bag.forEach((v,k)=>{t+=v.p*v.q;const li=document.createElement('li');li.innerHTML='<span>'+v.q+' × '+k+'</span><span>'+eur(v.p*v.q)+' <button type="button" aria-label="Retirer '+k+'">✕</button></span>';
    $('button',li).onclick=()=>{v.q--;if(v.q<=0)bag.delete(k);renderBag();};ul.appendChild(li);});
  $('#bagTot').textContent=eur(t);}
$('#where').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#where button').forEach(x=>x.classList.toggle('on',x===b));});
$('#bagForm').addEventListener('submit',e=>{e.preventDefault();const m=$('#bagMsg');const n=$('#bagName').value.trim();
  if(!bag.size){m.className='msg err';m.textContent='Votre commande est vide.';return;}
  if(!n){m.className='msg err';m.textContent='Indiquez votre prénom pour le retrait.';return;}
  m.className='msg';m.textContent='Démo : commande au nom de '+n+', à retirer à '+$('#bagTime').value+' ('+$('#where .on').dataset.w+'), '+$('#bagTot').textContent+' à régler sur place.';});

/* ---------- devis traiteur ---------- */
$$('.chips').forEach(c=>c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(c.classList.contains('multi'))b.classList.toggle('on');else $$('button',c).forEach(x=>x.classList.toggle('on',x===b));}));
let q=30;$$('[data-q]').forEach(b=>b.addEventListener('click',()=>{q=Math.max(10,Math.min(400,q+ +b.dataset.q));$('#dvQ').textContent=q;}));
{const d=new Date();d.setDate(d.getDate()+14);$('#dvDate').min=new Date().toISOString().slice(0,10);$('#dvDate').value=d.toISOString().slice(0,10);}
$('#devis').addEventListener('submit',e=>{e.preventDefault();const m=$('#dvMsg');const n=$('#dvName').value.trim(),t=$('#dvTel').value.trim();
  if(!n||t.length<6){m.className='msg err';m.textContent='Indiquez votre nom et un téléphone ou un email.';return;}
  const f=$('[data-g=f] .on').textContent,r=$$('[data-g=r] .on').map(x=>x.textContent.toLowerCase());
  const d=new Date($('#dvDate').value+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  m.className='msg';m.textContent='Démo : demande « '+f.toLowerCase()+' » pour '+q+' invités le '+d+(r.length?' ('+r.join(', ')+')':'')+' transmise à BÔBUN.';});

/* ---------- mobile bar ---------- */
const mb=$('.mbar'),hero=$('.hero'),carte=$('#carte');
addEventListener('scroll',()=>{const h=hero.getBoundingClientRect(),c=carte.getBoundingClientRect();mb.classList.toggle('show',h.bottom<0&&!(c.top<innerHeight*.6&&c.bottom>innerHeight*.4));},{passive:true});
})();

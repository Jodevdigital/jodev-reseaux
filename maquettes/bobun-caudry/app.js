(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const eur=n=>n.toFixed(2).replace('.',',')+' €';

/* ---------- the turntable: their four real bowls, shot from above ---------- */
const D=[
 ['riz-saute','Riz sauté','Riz sauté aux petits pois et carottes, saucisse grillée, omelette en lanières.'],
 ['poulet-hoisin','Poulet hoisin','Poulet grillé à la sauce hoisin, riz blanc, carottes râpées et salade.'],
 ['nouilles-sautees','Nouilles sautées','Nouilles plates sautées, poulet laqué, champignon noir et poivron.'],
 ['porc-croustillant','Porc croustillant','Poitrine de porc à la peau croustillante, riz blanc, sauce pimentée et crudités.']];
const cv=$('#stage'),g=cv.getContext('2d');
let S=600,dpr=1,phi=0,omega=0,drag=null,front=0,shadow=null;
const imgs=D.map(d=>{const i=new Image();i.src='img/'+d[0]+'.webp';i.onload=()=>draw();return i;});
function size(){dpr=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();S=r.width;cv.width=Math.round(S*dpr);cv.height=Math.round(S*dpr);
  const d=Math.max(8,Math.round(S*.38*dpr*1.25));shadow=document.createElement('canvas');shadow.width=shadow.height=d;const s=shadow.getContext('2d');
  const gr=s.createRadialGradient(d/2,d/2,d*.28,d/2,d/2,d/2);gr.addColorStop(0,'rgba(0,0,0,.62)');gr.addColorStop(.55,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');s.fillStyle=gr;s.fillRect(0,0,d,d);
  draw();}
function draw(){
  if(!shadow)return;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,S,S);
  const c=S/2,R=S*.29,Dm=S*.38;
  const pos=D.map((_,i)=>{const p=phi+i*Math.PI/2;return[c-R*Math.sin(p),c+R*Math.cos(p),p];});
  pos.forEach(([x,y])=>{const d=Dm*1.25;g.drawImage(shadow,x-d/2+S*.022,y-d/2+S*.034,d,d);});
  pos.forEach(([x,y,p],i)=>{const im=imgs[i];if(!im.complete||!im.naturalWidth)return;g.save();g.translate(x,y);g.rotate(p);g.drawImage(im,-Dm/2,-Dm/2,Dm,Dm);g.restore();});
}
function nearest(){let best=0,bd=9;D.forEach((_,i)=>{const p=((phi+i*Math.PI/2)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);const d=Math.min(p,2*Math.PI-p);if(d<bd){bd=d;best=i;}});return best;}
function setFront(i){if(i===front)return;front=i;const box=$('.dish');box.classList.add('swap');setTimeout(()=>{$('#dName').textContent=D[i][1];$('#dDesc').textContent=D[i][2];box.classList.remove('swap');},reduce?0:220);}
let target=null,raf=0;
function loop(){raf=0;
  if(!drag){
    if(target===null&&Math.abs(omega)<.004){target=Math.round(phi/(Math.PI/2))*Math.PI/2;}
    if(target!==null){const f=(target-phi)*.12;omega=omega*.72+f;if(Math.abs(target-phi)<.0008&&Math.abs(omega)<.0008){phi=target;omega=0;target=null;draw();setFront(nearest());return;}}
    else omega*=.95;
    phi+=omega;
  }
  draw();setFront(nearest());raf=requestAnimationFrame(loop);}
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop);};
const ang=e=>{const r=cv.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);};
cv.addEventListener('pointerdown',e=>{drag={a:ang(e)};omega=0;target=null;cv.setPointerCapture(e.pointerId);kick();$('.stage-hint').style.visibility='hidden';});
cv.addEventListener('pointermove',e=>{if(!drag)return;const a=ang(e);let d=a-drag.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;phi+=d;omega=omega*.5+d*.5;drag.a=a;});
const up=()=>{if(!drag)return;drag=null;omega=Math.max(-.25,Math.min(.25,omega));kick();};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const step=s=>{target=(target!==null?target:Math.round(phi/(Math.PI/2))*Math.PI/2)+s*Math.PI/2;if(reduce){phi=target;target=null;draw();setFront(nearest());return;}kick();};
$('#next').addEventListener('click',()=>step(-1));$('#prev').addEventListener('click',()=>step(1));
size();addEventListener('resize',size);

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

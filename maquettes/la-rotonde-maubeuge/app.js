(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var MS=[[720,810],[1140,1380]];
var H={0:MS,1:MS,2:MS,3:[[720,810]],4:MS,5:MS,6:MS};
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 ')}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute),ymd:o.year+o.month+o.day}}
var now=paris();
(function(){
  var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Ouvert, service jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  if(nx){s.textContent='Ferm\u00e9, r\u00e9ouvre \u00e0 '+hm(nx[0]);return}
  var d=(now.d+1)%7;s.textContent='Ferm\u00e9, r\u00e9ouvre demain \u00e0 '+hm(H[d][0][0]);
})();

/* menus de f\u00eates (recopi\u00e9s de leurs affiches), affich\u00e9s jusqu'au jour J */
var F=[
 {until:'20261231',k:'Jeudi 31 d\u00e9cembre 2026',t:'Menu de la Saint-Sylvestre',p:'98 \u20ac',ps:'par personne, boissons non comprises',l:['Assiette de mises en bouche','Duo de foie gras et aspic de saumon','Nage de homard et de scampis','Sorbet maison','Tournedos de b\u0153uf, \u00e9cras\u00e9 de pommes de terre, jus cors\u00e9, duxelles de champignons','Trio de desserts maison','Caf\u00e9 et sa truffe au chocolat']},
 {until:'20270101',k:'Vendredi 1er janvier 2027',t:'Menu du Nouvel An',p:'48 \u20ac',ps:'par personne',l:['Assiette de mises en bouche','Duo de foie gras et saumon fum\u00e9','M\u00e9daillon de sole','Pithiviers de tournedos de b\u0153uf','Dessert des Ind\u00e9cis']}
].filter(function(f){return now.ymd<=f.until})[0];
if(F){$('#fetes').hidden=false;$('#feK').textContent=F.k;$('#feT').textContent=F.t;$('#feL').innerHTML=F.l.map(function(x){return '<li>'+x+'</li>'}).join('');$('#feP').innerHTML=F.p+'<small>'+F.ps+'</small>'}

/* un verre, une assiette */
var C=[59,58,49,56,53,51,48];
var P=[[63,'Saint-Jacques en coquille'],[61,'Pi\u00e8ce de b\u0153uf, pur\u00e9e et jus'],[80,'Poisson, beurre aux c\u00e2pres'],[65,'Crevettes \u00e0 l\u2019ail et au persil'],[70,'Tartare de b\u0153uf'],[71,'Tartare de saumon'],[68,'Mijot\u00e9 en cocotte'],[67,'Poisson et pur\u00e9e de vitelotte']];
var rc=$('#rc'),rp=$('#rp');
function fill(el,list,side){list.forEach(function(it,i){var f=document.createElement('figure');var src=side==='c'?'img/c/'+it+'.webp':'img/p/'+it[0]+'.webp';
  f.innerHTML='<img src="'+src+'" alt="'+(side==='c'?'Un cocktail du bar de La Rotonde':it[1])+'" width="1000" height="1250" '+(i>1?'loading="lazy"':'')+'><figcaption><b>'+(side==='c'?'Le bar':'La cuisine')+'</b><span>'+(side==='c'?'Cocktail '+(i+1)+' / '+list.length:it[1])+'</span></figcaption>';el.appendChild(f)})}
fill(rc,C,'c');fill(rp,P,'p');
function idx(el){return Math.round(el.scrollTop/el.clientHeight)}
function upd(){var c=idx(rc)%C.length,p=idx(rp)%P.length;$('#combo').innerHTML='Ce soir : cocktail n\u00b0'+(c+1)+', puis <em>'+P[p][1]+'</em>.'}
var t;[rc,rp].forEach(function(el){el.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(upd,90)},{passive:true});
  el.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();el.scrollTo({top:(idx(el)+(e.key==='ArrowDown'?1:-1))*el.clientHeight,behavior:'smooth'})}})});
$('#spin').onclick=function(){[[rc,C.length],[rp,P.length]].forEach(function(a){var el=a[0],n=a[1],i=idx(el),j=i;while(j===i)j=Math.floor(Math.random()*n);el.scrollTo({top:j*el.clientHeight,behavior:'smooth'})})};
upd();

/* r\u00e9servation (d\u00e9mo) */
var fD=$('#fD'),fS=$('#fS');
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
fD.min=iso(new Date());fD.value=iso(new Date());
function sv(){var d=new Date(fD.value+'T12:00');fS.innerHTML='';if(isNaN(d))return;H[d.getDay()].forEach(function(r){var o=document.createElement('option');o.textContent=(r[0]<900?'Midi':'Soir')+' ('+hm(r[0])+' \u2013 '+hm(r[1])+')';fS.appendChild(o)})}
fD.addEventListener('change',sv);sv();
$('#resa').addEventListener('submit',function(e){e.preventDefault();var ok=$('#ok');ok.hidden=false;
  if(!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  var d=new Date(fD.value+'T12:00');ok.textContent='Merci ! Table pour '+($('#fC').value||2)+', le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+', '+fS.value.split(' (')[0].toLowerCase()+'. La Rotonde vous rappelle pour confirmer. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)'});
})();

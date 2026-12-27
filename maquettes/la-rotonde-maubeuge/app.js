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

/* l'assiette tourne sur la table */
var P=[[63,'Saint-Jacques en coquille','Noix snack\u00e9es, l\u00e9gumes glac\u00e9s'],[61,'Pi\u00e8ce de b\u0153uf','Sauce au jus, pur\u00e9e de patate douce'],[71,'Tartare de saumon','Cr\u00e8me fra\u00eeche, citron'],[80,'Poisson meuni\u00e8re','Beurre aux c\u00e2pres, galette de l\u00e9gumes'],[65,'Crevettes \u00e0 l\u2019ail','Persillade, huile verte'],[69,'Saumon fum\u00e9','Cr\u00e8me, citron, tuile'],[68,'Mijot\u00e9 en cocotte','Sauce brune, oignons nouveaux'],[67,'Poisson grill\u00e9','Pur\u00e9e de vitelotte et carotte']];
var ol=$('#dishes'),plate=$('#plate'),A=$('#pA'),B=$('#pB'),front=A,back=B,cur=0;
P.forEach(function(p,i){var li=document.createElement('li');li.dataset.i=i;li.innerHTML='<span class="t">'+p[1]+'</span>';ol.appendChild(li);var im=new Image();im.src='img/r/'+p[0]+'.webp'});
A.alt=P[0][1];
function show(i){if(i===cur)return;cur=i;back.src='img/r/'+P[i][0]+'.webp';back.alt=P[i][1];back.style.opacity=1;front.style.opacity=0;var t=front;front=back;back=t;
  [].forEach.call(ol.children,function(li,k){li.classList.toggle('on',k===i)})}
ol.children[0].classList.add('on');
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)show(+e.target.dataset.i)})},{rootMargin:'-45% 0px -45% 0px'});
[].forEach.call(ol.children,function(li){io.observe(li)});
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches,tk=false;
function rot(){tk=false;var r=$('#carte').getBoundingClientRect();var p=-r.top/Math.max(1,r.height);plate.style.transform='rotate('+(p*540).toFixed(1)+'deg)'}
if(!rm)addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(rot)}},{passive:true});rot();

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

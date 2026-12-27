(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var MS=[[690,840],[1110,1230]];
var H={0:[[720,840]],1:[],2:MS,3:MS,4:MS,5:MS,6:[[1110,1290]]};
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].length?H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9'}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute)}}
var now=paris();

(function(){
  var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Ouvert, service jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  if(nx){s.textContent='Ferm\u00e9, r\u00e9ouvre \u00e0 '+hm(nx[0]);return}
  for(var k=1;k<8;k++){var d=(now.d+k)%7;if(H[d].length){s.textContent='Ferm\u00e9, r\u00e9ouvre '+(k===1?'demain':J[d].toLowerCase())+' \u00e0 '+hm(H[d][0][0]);break}}
})();

/* traiteur : vous f\u00eatez quoi ? (photos : leurs r\u00e9alisations) */
var EV=[
 {n:'Un anniversaire',s:'g\u00e2teau chiffre',f:301,c:'G\u00e2teau chiffre au chocolat, pour un anniversaire'},
 {n:'Un bapt\u00eame',s:'g\u00e2teau, macarons',f:297,c:'G\u00e2teau chiffre aux fraises et macarons'},
 {n:'Un mariage',s:'buffet',f:294,c:'Buffet : wraps, mini-sandwichs et verrines'},
 {n:'Un repas d\u2019entreprise',s:'planches',f:'079',c:'Planches ap\u00e9ritives : charcuterie, fromages, fritures'},
 {n:'Une r\u00e9union de famille',s:'fromages',f:300,c:'Plateau de fromages et fruits'}
];
var MAT=['Pompe \u00e0 bi\u00e8re','R\u00e9chauds et maintien au chaud','Mange-debout','Cr\u00eapi\u00e8res','Potelets et cordon rouge','Barnum / tonnelle','\u00c9cran 4K grand format'];
var ev=0,nb=30,occ=$('#occ'),feImg=$('#feImg'),feCap=$('#feCap');
EV.forEach(function(e,i){var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.innerHTML=e.n+' <small>'+e.s+'</small>';b.onclick=function(){setEv(i)};li.appendChild(b);occ.appendChild(li)});
MAT.forEach(function(m){var b=document.createElement('button');b.type='button';b.textContent=m;b.setAttribute('aria-pressed','false');b.onclick=function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true')};$('#mat').appendChild(b)});
function setEv(i){
  ev=i;[].forEach.call(occ.querySelectorAll('button'),function(b,k){b.setAttribute('aria-selected',k===i?'true':'false');if(k===i&&innerWidth<760)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
  var e=EV[i],ni=new Image();ni.src='img/ev/'+e.f+'.webp';feImg.classList.add('out');
  var sw=function(){setTimeout(function(){feImg.src=ni.src;feImg.alt=e.c;feCap.textContent=e.c;feImg.classList.remove('on');feImg.classList.remove('out');void feImg.offsetWidth;feImg.classList.add('on')},220)};
  ni.decode?ni.decode().then(sw,sw):sw();
}
function setN(v){nb=Math.max(10,Math.min(300,v));$('#nVal').textContent=nb}
$('#nMinus').onclick=function(){setN(nb-(nb>50?10:5))};$('#nPlus').onclick=function(){setN(nb+(nb>=50?10:5))};
$('#feGo').onclick=function(){
  var m=[].filter.call($('#mat').children,function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.textContent});
  $('#dvT').value=EV[ev].n.replace(/^Un(e)? /,function(x){return x})+' pour environ '+nb+' invit\u00e9s.'+(m.length?'\nMat\u00e9riel \u00e0 louer : '+m.join(', ')+'.':'');
  $('#devis').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(function(){$('#dvD').focus({preventScroll:true})},700);
};
setEv(0);
window.addEventListener('load',function(){EV.forEach(function(e){var i=new Image();i.src='img/ev/'+e.f+'.webp'})});
$('#dv').addEventListener('submit',function(e){e.preventDefault();var ok=$('#dvOk');ok.hidden=false;
  ok.textContent=$('#dvC').value.trim().length<6?'Indiquez un t\u00e9l\u00e9phone ou un e-mail pour vous r\u00e9pondre.':'Merci ! Ô Gueul\u2019Ton revient vers vous avec un devis. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)'});

/* r\u00e9servation (d\u00e9mo) */
var fD=$('#fD'),fS=$('#fS');
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var t=new Date();while(!H[t.getDay()].length)t.setDate(t.getDate()+1);fD.min=iso(new Date());fD.value=iso(t);
function sv(){var d=new Date(fD.value+'T12:00');fS.innerHTML='';if(isNaN(d)||!H[d.getDay()].length){fS.innerHTML='<option>Ferm\u00e9 ce jour-l\u00e0</option>';fS.disabled=true;return}fS.disabled=false;H[d.getDay()].forEach(function(r){var o=document.createElement('option');o.textContent=(r[0]<900?'Midi':'Soir')+' ('+hm(r[0])+' \u2013 '+hm(r[1])+')';fS.appendChild(o)})}
fD.addEventListener('change',sv);sv();
$('#resa').addEventListener('submit',function(e){
  e.preventDefault();var ok=$('#ok');ok.hidden=false;
  if(fS.disabled){ok.textContent='Le restaurant est ferm\u00e9 ce jour-l\u00e0 : choisissez un autre jour.';return}
  if(!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  var d=new Date(fD.value+'T12:00');
  ok.textContent='Merci ! Table pour '+($('#fC').value||2)+', le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+', '+fS.value.split(' (')[0].toLowerCase()+'. Le restaurant vous rappelle pour confirmer. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)';
});
})();

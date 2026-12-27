(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var WK=[[510,720],[840,1080]];
var H={0:[],1:WK,2:WK,3:WK,4:WK,5:WK,6:[]};
var CONGE_FIN=Date.UTC(2027,0,4,7,30); /* 4 janvier 2027, 8h30 heure de Paris */
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].length?H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9'}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute)}}
var now=paris(),conge=Date.now()<CONGE_FIN;

/* horaires + statut */
(function(){
  var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span');
  if(conge){s.textContent='Ferm\u00e9 pour les f\u00eates, r\u00e9ouverture le 4 janvier \u00e0 8h30';$('#conge').textContent='Cong\u00e9s de fin d\u2019ann\u00e9e : ferm\u00e9 du 24 d\u00e9cembre midi au 4 janvier 8h30. Joyeuses f\u00eates \u00e0 tous !';return}
  var cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Atelier ouvert jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  if(nx){s.textContent='Ferm\u00e9, r\u00e9ouvre \u00e0 '+hm(nx[0]);return}
  for(var k=1;k<8;k++){var d=(now.d+k)%7;if(H[d].length){s.textContent='Ferm\u00e9, r\u00e9ouvre '+(k===1?'demain':J[d].toLowerCase())+' \u00e0 '+hm(H[d][0][0]);break}}
})();

/* l'atelier en accéléré */
var JOBS=[
 {t:'Kit distribution et pompe \u00e0 eau',s:'Distribution',f:[['j53','Le kit neuf, avant la pose'],['j55','Ancienne courroie et pompe d\u00e9pos\u00e9es'],['j54','Courroie neuve en place'],['j57','Contr\u00f4le avant remontage']]},
 {t:'Carburateur : d\u00e9montage et nettoyage',s:'Carburation',f:[['j12','Le carburateur d\u00e9pos\u00e9'],['j11','D\u00e9mont\u00e9 pi\u00e8ce par pi\u00e8ce'],['j13','Toutes les pi\u00e8ces \u00e0 plat'],['j14','Au bain \u00e0 ultrasons']]},
 {t:'Injecteur 1.3 CDTI',s:'Injection',f:[['j02','Le moteur, avant l\u2019extraction'],['j38','L\u2019injecteur extrait'],['j37','L\u2019injecteur et ses joints']]},
 {t:'Berceau et silentblocs',s:'Train avant',f:[['j18','Le berceau d\u00e9pos\u00e9'],['j17','Les silentblocs us\u00e9s'],['j19','Les pi\u00e8ces neuves arrivent'],['j21','Neuves, pr\u00eates \u00e0 poser']]},
 {t:'Cam\u00e9ra de recul, Peugeot Boxer',s:'\u00c9lectricit\u00e9',f:[['j07','Avant : le feu stop d\u2019origine'],['j08','Le kit : feu stop cam\u00e9ra et \u00e9cran'],['j05','Apr\u00e8s : la cam\u00e9ra dans le feu stop']]},
 {t:'R\u00e9novation d\u2019optique',s:'Optiques',f:[['j50','Phare jauni, carrosserie prot\u00e9g\u00e9e'],['j49','Apr\u00e8s r\u00e9novation']]}
];
var jobs=$('#jobs'),frames=$('#frames'),track=$('#track'),stage=$('#stage'),hint=$('#hint');
var cur=0,idx=0,imgs=[],btns=[],auto=null,touched=false;
JOBS.forEach(function(j,i){
  var li=document.createElement('li'),b=document.createElement('button');b.type='button';b.setAttribute('role','tab');
  b.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span>'+j.t+'</span><small>'+j.s+' \u00b7 '+j.f.length+' photos</small>';
  b.onclick=function(){stop();load(i);};li.appendChild(b);jobs.appendChild(li);
});
function load(i){
  cur=i;var j=JOBS[i];
  [].forEach.call(jobs.querySelectorAll('button'),function(b,k){b.setAttribute('aria-selected',k===i?'true':'false')});
  frames.innerHTML='';track.innerHTML='';imgs=[];btns=[];
  track.style.gridTemplateColumns='repeat('+j.f.length+',minmax(0,1fr))';
  j.f.forEach(function(f,k){
    var im=new Image();im.src='img/job/'+f[0]+'.webp';im.alt=f[1];im.width=1000;im.height=1250;im.decoding='async';frames.appendChild(im);imgs.push(im);
    var b=document.createElement('button');b.type='button';b.textContent=f[1];b.onclick=function(){stop();go(k)};track.appendChild(b);btns.push(b);
  });
  idx=-1;go(0);
}
function go(k){
  var j=JOBS[cur];k=Math.max(0,Math.min(j.f.length-1,k));if(k===idx)return;idx=k;
  imgs.forEach(function(im,n){im.classList.toggle('on',n===k)});
  btns.forEach(function(b,n){b.classList.toggle('on',n===k);b.classList.toggle('done',n<k)});
  $('#capN').textContent=String(k+1).padStart(2,'0')+' / '+String(j.f.length).padStart(2,'0');
  $('#capT').textContent=j.f[k][1];
}
function fromX(x){var r=stage.getBoundingClientRect(),n=JOBS[cur].f.length;go(Math.floor(Math.max(0,Math.min(.9999,(x-r.left)/r.width))*n))}
function stop(){if(auto){clearInterval(auto);auto=null}if(!touched){touched=true;hint.classList.add('gone')}}
var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches,drag=false;
stage.addEventListener('pointermove',function(e){if(fine||drag){stop();fromX(e.clientX)}});
stage.addEventListener('pointerdown',function(e){drag=true;stop();fromX(e.clientX)});
window.addEventListener('pointerup',function(){drag=false});
stage.addEventListener('touchmove',function(e){if(e.touches[0])fromX(e.touches[0].clientX)},{passive:true});
stage.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){stop();go(idx+1);e.preventDefault()}if(e.key==='ArrowLeft'){stop();go(idx-1);e.preventDefault()}});
load(0);
/* lecture automatique une fois, à l'arrivée sur la section */
if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion:reduce)').matches){
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();if(touched)return;go(0);auto=setInterval(function(){var n=JOBS[cur].f.length;if(idx>=n-1){clearInterval(auto);auto=null;return}go(idx+1)},1100)}},{threshold:.6});
  io.observe(stage);
}
/* précharge les autres interventions */
window.addEventListener('load',function(){JOBS.forEach(function(j){j.f.forEach(function(f){var i=new Image();i.src='img/job/'+f[0]+'.webp'})})});

/* rendez-vous (démo) */
var fD=$('#fD'),fS=$('#fS');
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var first=new Date();first.setDate(first.getDate()+1);var cf=new Date(2027,0,4);if(first<cf)first=cf;
while(!H[first.getDay()].length)first.setDate(first.getDate()+1);
fD.min=iso(first);fD.value=iso(first);
function slots(){
  var d=new Date(fD.value+'T12:00');fS.innerHTML='';
  if(isNaN(d)||!H[d.getDay()].length){fS.innerHTML='<option>Garage ferm\u00e9 ce jour-l\u00e0</option>';fS.disabled=true;return}
  fS.disabled=false;H[d.getDay()].forEach(function(r){for(var m=r[0];m<=r[1]-60;m+=30){var o=document.createElement('option');o.textContent=hm(m);fS.appendChild(o)}});
}
fD.addEventListener('change',slots);slots();
$('#rdv-form').addEventListener('submit',function(e){
  e.preventDefault();var ok=$('#ok');ok.hidden=false;
  if(fS.disabled){ok.textContent='Choisissez un jour du lundi au vendredi.';return}
  if(!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  var d=new Date(fD.value+'T12:00');
  ok.textContent='Merci ! '+$('#fI').value+($('#fV').value.trim()?' pour votre '+$('#fV').value.trim():'')+', le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+' \u00e0 '+fS.value+'. Le garage vous rappelle pour confirmer. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)';
});
})();

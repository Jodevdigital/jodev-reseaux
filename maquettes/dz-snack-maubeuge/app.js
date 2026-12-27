(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],R=[[660,840],[1080,1380]];
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});
var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday),m=(+o.hour)*60+(+o.minute);
[1,2,3,4,5,6,0].forEach(function(k){var tr=document.createElement('tr');if(k===d)tr.className='now';tr.innerHTML='<td>'+J[k]+'</td><td>11h\u201314h \u00b7 18h\u201323h</td>';$('#hours').appendChild(tr)});
var st=$('#status'),cur=R.filter(function(r){return m>=r[0]&&m<r[1]})[0],nx=R.filter(function(r){return r[0]>m})[0];
st.querySelector('span').textContent=cur?'Ouvert jusqu\u2019\u00e0 '+hm(cur[1]):nx?'Ferm\u00e9, rouvre \u00e0 '+hm(nx[0]):'Ferm\u00e9, rouvre demain \u00e0 11h';if(cur)st.classList.add('open');
/* pain noir / pain dor\u00e9 : leurs deux burgers d\u00e9tour\u00e9s */
var hero=$('#hero'),bs=document.querySelectorAll('.switch button');
bs.forEach(function(b){b.onclick=function(){hero.dataset.pain=b.dataset.p;bs.forEach(function(x){x.setAttribute('aria-checked',x===b)})}});
/* le burger suit l\u00e9g\u00e8rement le pointeur */
var bg=$('#burger');if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  hero.addEventListener('pointermove',function(e){var r=bg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    bg.style.setProperty('--ry',(x*10)+'deg');bg.style.setProperty('--rx',(-y*8)+'deg');bg.style.setProperty('--x',(x*14)+'px');bg.style.setProperty('--y',(y*10)+'px')});
  hero.addEventListener('pointerleave',function(){['--ry','--rx','--x','--y'].forEach(function(p){bg.style.removeProperty(p)})})}
})();

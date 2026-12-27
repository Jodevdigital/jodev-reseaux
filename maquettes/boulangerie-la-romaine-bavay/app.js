(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var W=[[240,1110]];
var H={0:[[240,750]],1:[[420,1110]],2:W,3:W,4:W,5:W,6:[[240,1050]]};
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].length?H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9'}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute),ymd:o.year+o.month+o.day}}
var now=paris();
(function(){
  var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Ouvert jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  if(nx){s.textContent='Ferm\u00e9, ouvre \u00e0 '+hm(nx[0]);return}
  var d=(now.d+1)%7;s.textContent='Ferm\u00e9, ouvre demain \u00e0 '+hm(H[d][0][0]);
})();
/* trompe-l'oeil : coordonn\u00e9es dans l'image 1179x900 */
var P=[[583,420,1],[267,140],[340,300],[573,140],[813,320],[133,447],[980,607],[53,220]];
var stage=$('#stage'),box=$('#spots'),hint=$('#hint'),done=false,tries=0;
P.forEach(function(p,i){var b=document.createElement('button');b.type='button';b.className='spot';b.style.left=(p[0]/1179*100)+'%';b.style.top=(p[1]/900*100)+'%';b.setAttribute('aria-label','Pomme '+(i+1));
  var t=document.createElement('span');t.className='tag';t.style.left=b.style.left;t.style.top=((p[1]-95)/900*100)+'%';
  b.onclick=function(){if(done)return;tries++;
    if(p[2]){done=true;stage.style.setProperty('--x',b.style.left);stage.style.setProperty('--y',b.style.top);stage.classList.add('won');t.className='tag win on';t.textContent='La p\u00e2tisserie trompe-l\u2019\u0153il';
      hint.textContent=tries===1?'Bien vu, du premier coup. Gla\u00e7age vert, tige en chocolat, et un biscuit dessous.':'C\u2019\u00e9tait celle du milieu : gla\u00e7age vert, tige en chocolat, et un biscuit dessous.'}
    else{t.className='tag on';t.textContent='Vraie pomme';b.classList.remove('no');void b.offsetWidth;b.classList.add('no');hint.textContent=tries<3?'Non, celle-ci se croque telle quelle. Essayez encore.':'Indice : regardez ce qui se cache dessous.'}};
  box.appendChild(b);box.appendChild(t)});
/* galettes : affich\u00e9 jusqu'au 31 janvier 2027 */
if(now.ymd<='20270131'){$('#galette').hidden=false;
  var gd=$('#gd');function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
  var t=new Date();t.setDate(t.getDate()+1);gd.min=iso(new Date());gd.value=iso(t);
  $('#gf').onsubmit=function(e){e.preventDefault();var ok=$('#gok');ok.hidden=false;
    if(!$('#gn').value.trim()||$('#gt').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
    var g=this.g.value,s=this.t.value,pr={4:15,6:23,8:30}[s],d=new Date(gd.value+'T12:00');
    ok.textContent='Merci ! Galette '+g+' pour '+s+' personnes ('+pr+' \u20ac), \u00e0 retirer le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)'}}
})();

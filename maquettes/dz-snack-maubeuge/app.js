(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var D=[[660,840],[1080,1380]],H={0:D,1:D,2:D,3:D,4:D,5:D,6:D};
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 ')}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute)}}
var now=paris();
(function(){var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Ouvert jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  s.textContent=nx?'Ferm\u00e9, rouvre \u00e0 '+hm(nx[0]):'Ferm\u00e9, rouvre demain \u00e0 11h'})();
/* les sp\u00e9cialit\u00e9s g\u00e9antes, recopi\u00e9es de leur carte */
var T={pain:['Pain rond','#e2a24c',34],painb:['Pain','#e2a24c',34],pita:['Pita','#ead9b0',30],boeuf:['Steak de b\u0153uf','#5b2b1b',46,1],poulet:['Steak de poulet','#c98030',40],galette:['Galette de pommes de terre','#e9c35a',30],oeuf:['\u0152uf','#fff4c9',28],fromage:['Fromage','#ffc21a',18],tenders:['Tenders','#d4893a',36],cordon:['Cordon bleu','#c27632',36],brochette:['Brochette de poulet','#a5532b',36,1],crudites:['Crudit\u00e9s','#3c9a4a',24,1],sauce:['Sauce blanche','#f6f1e7',18]};
var G=[
 {n:'Le 800G',p:15,d:'Le plus gros de la carte',l:['pain','fromage','fromage','oeuf','galette','boeuf','poulet','poulet','pain']},
 {n:'Le XXL',p:12,d:'B\u0153uf et poulet',l:['pain','fromage','fromage','oeuf','poulet','boeuf','pain']},
 {n:'Le Monstre',p:12,d:'Avec des tenders',l:['painb','fromage','galette','tenders','boeuf','painb']},
 {n:'Le Burger g\u00e9ant',p:11,d:'Celui de la photo',l:['painb','fromage','fromage','oeuf','galette','poulet','boeuf','painb']},
 {n:'Le Tropical',p:11,d:'Dans une pita',l:['pita','sauce','crudites','fromage','galette','brochette','pita']},
 {n:'Le DZ',p:11,d:'Avec un cordon bleu',l:['painb','fromage','fromage','oeuf','galette','cordon','boeuf','painb']}
];
var L=$('#glist'),S=$('#stack');
G.forEach(function(g,i){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.innerHTML='<b>'+g.n+'<small>'+g.d+'</small></b><span>'+g.p+' \u20ac</span>';b.onclick=function(){pick(i)};L.appendChild(b)});
function pick(i){var g=G[i];[].forEach.call(L.children,function(b,k){b.setAttribute('aria-selected',k===i?'true':'false')});
  $('#gN').textContent=g.n;$('#gP').textContent=g.p+' \u20ac';S.innerHTML='';
  var n=g.l.length,cnt=0;g.l.forEach(function(k,j){var t=T[k],d=document.createElement('div');d.className='layer'+(j===0?' top':'')+(j===n-1?' bot':'')+(t[3]?' dark':'');d.style.background=t[1];d.style.height=t[2]+'px';d.textContent=t[0];d.style.animationDelay=((n-1-j)*70)+'ms';S.appendChild(d);if(j>0&&j<n-1)cnt++});
  $('#gC').textContent=cnt+' \u00e9tages entre les deux pains, d\u2019apr\u00e8s la carte DZ Snack.'}
pick(0);
})();

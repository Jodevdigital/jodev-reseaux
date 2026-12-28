(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
/* Horaires (affiche du restaurant) : minutes depuis minuit */
var H={0:[[1080,1320]],1:[[690,840],[1080,1350]],2:[[690,840],[1080,1350]],3:[[690,840],[1080,1350]],4:[[690,840],[1080,1350]],5:[[690,840],[1080,1380]],6:[]};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});
var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday),m=(+o.hour)*60+(+o.minute);
[1,2,3,4,5,6,0].forEach(function(k){var tr=document.createElement('tr');if(k===d)tr.className='now';
  tr.innerHTML='<td>'+J[k]+'</td><td>'+(H[k].length?H[k].map(function(r){return hm(r[0])+' \u2013 '+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9')+'</td>';$('#hours').appendChild(tr)});
var st=$('#status'),cur=H[d].filter(function(r){return m>=r[0]&&m<r[1]})[0],nx=H[d].filter(function(r){return r[0]>m})[0],txt;
if(cur){txt='Ouvert jusqu\u2019\u00e0 '+hm(cur[1]);st.classList.add('open')}
else if(nx)txt='Ferm\u00e9, ouvre \u00e0 '+hm(nx[0]);
else{for(var i=1;i<8;i++){var k=(d+i)%7;if(H[k].length){txt='Ferm\u00e9, rouvre '+(i===1?'demain':J[k].toLowerCase())+' \u00e0 '+hm(H[k][0][0]);break}}}
st.querySelector('span').textContent=txt;

/* La carte : format par format, prix repris de leur carte */
var A=function(l){return l.split('|').map(function(r){var p=r.split(':');return [p[0],p[1]?+p[1]:null,p[2]?+p[2]:null]})};
var F=[
 {id:'sandwich',t:'Sandwichs',img:'sandwich',cap:'Le sandwich kebab',c:['Sans frites','Avec frites'],
  r:A('V\u00e9g\u00e9tarien:5.5:6.5|Kebab:6:7|Poulet:6.5:7.5|Agneau:8:9|Steak:6:7|Boulette:6:7|Merguez:6:7|Fricadelle:6:7|Cervelas:6:7|Poulycroc:6:7|Mexicanos:6:7|Nuggets:6:7|Cordon bleu:6:7|Tenders:6:7')},
 {id:'galette',t:'Galettes',img:'galette',cap:'Galettes dor\u00e9es au grill',c:['Sans frites','Avec frites'],
  r:A('V\u00e9g\u00e9tarien:6:7|Kebab:6.5:7.5|Poulet:7.5:8.5|Steak:7.5:8.5|Boulette:7.5:8.5|Merguez:7.5:8.5|Mexicanos:7.5:8.5|Fricadelle:7.5:8.5|Nuggets:7.5:8.5|Cordon bleu:7.5:8.5|Tenders:7.5:8.5|Mixte:9:10|3 mixte:10:11')},
 {id:'four',t:'Gratin\u00e9s au four',img:'gratin',cap:'Les pides gratin\u00e9es au four',c:['Sans frites','Avec frites'],
  r:A('Kebab au four:8:9|Poulet au four:9:10|Boulette au four:9:10|Merguez au four:9:10|Fricadelle au four:9:10|Nuggets au four:9:10|Mexicanos au four:9:10|Mixte au four:10.5:11.5')},
 {id:'assiette',t:'Assiettes',img:'assiette',cap:'Assiettes kebab et poulet',c:null,
  r:A('Kebab:10|V\u00e9g\u00e9tarien:9|Boulette:10.5|Merguez:10.5|Mexicanos:10.5|Fricadelle:10.5|Cervelas:10.5|Steak:10.5|Nuggets:10.5|Cordon bleu:10.5|Tenders:10.5|Poulet:11|Agneau:13|Mixte:15')},
 {id:'bowl',t:'Bowls',img:'bowl',cap:'Le mini bowl gratin\u00e9',c:['Mini bowl','Bowl'],
  r:A('Kebab:7.5:9|Cordon bleu:7.5:9|Tenders:7.5:9|Fricadelle:7.5:9|Mexicanos:7.5:9|Cervelas:7.5:9|Nuggets:7.5:9|Poulet:7.5:11|Steak:7.5:11|Merguez:7.5:11|Boulette:7.5:11|Poulycroc:7.5:11|2 viandes::13|3 viandes::14.5')},
 {id:'panini',t:'Paninis',img:'panini',cap:'Le panini grill\u00e9',c:null,
  r:A('3 fromages:5|Thon:5.5|Poulet en tranches:5.5|Kebab:7|Brochette poulet:7.5|Merguez:7.5|Boulette:7.5|Steak:7.5|Mexicanos:7.5|Fricadelle:7.5|Mixte:9')},
 {id:'burger',t:'Burgers',img:'burger',cap:'Le burger b\u0153uf',c:['Sans frites','Avec frites'],
  r:A('Cheeseburger:3:5.5|Burger b\u0153uf:6:7|Burger poulet:6:7')}
];
var eur=function(v){return v==null?'\u2014':v.toFixed(2).replace('.',',')+'\u00a0\u20ac'};
var tabs=$('#tabs'),rows=$('#rows'),flip=$('#flip'),fb=flip.querySelectorAll('button'),pimg=$('#pimg'),pfig=pimg.parentNode,col=0,curF=null;
F.forEach(function(f,i){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=f.t;b.dataset.i=i;b.onclick=function(){show(i,true)};tabs.appendChild(b)});
F.forEach(function(f){var im=new Image();im.src='img/'+f.img+'.webp'});
function setCol(c){col=c;flip.dataset.c=c;fb.forEach(function(b){b.setAttribute('aria-checked',+b.dataset.c===c)});
  rows.querySelectorAll('.pr').forEach(function(p){p.classList.toggle('c1',c===1)})}
function show(i,anim){var f=F[i];curF=f;
  tabs.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-selected',+b.dataset.i===i)});
  $('#ptitle').textContent=f.t;$('#pcap').textContent=f.cap;
  var go=function(){pimg.src='img/'+f.img+'.webp';pimg.alt=f.cap;pfig.classList.remove('sw')};
  if(anim){pfig.classList.add('sw');setTimeout(go,300)}else go();
  rows.innerHTML=f.r.map(function(r){var two=f.c&&r[2]!=null,a=f.c?r[1]:r[1],b=f.c?r[2]:r[1];
    return '<li'+(f.c&&r[1]==null?' class="na"':'')+'><span>'+r[0]+'</span><i class="dots"></i><span class="pr"><span>'+eur(a)+'</span><span>'+eur(b)+'</span></span></li>'}).join('');
  if(f.c){flip.hidden=false;fb[0].textContent=f.c[0];fb[1].textContent=f.c[1];setCol(col)}else{flip.hidden=true}
  $('#pnote').textContent=f.id==='bowl'?'Bowls gratin\u00e9s au four, en format mini ou classique.':f.id==='four'?'Les gratin\u00e9s sortent du four, sur place ou \u00e0 emporter.':''}
fb.forEach(function(b){b.onclick=function(){setCol(+b.dataset.c)}});
show(0,false);
})();

(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var W=[[540,750],[840,1140]];
var H={0:[],1:[],2:W,3:W,4:W,5:W,6:[[540,750],[840,1080]]};
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].length?H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9'}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute),ymd:o.year+o.month+o.day}}
var now=paris();
if(now.ymd<='20261231'){$('#fetes').hidden=false;if(now.ymd==='20261231')H[4]=[[540,750],[840,1080]]}
(function(){
  var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Ouvert jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  if(nx){s.textContent='Ferm\u00e9, r\u00e9ouvre \u00e0 '+hm(nx[0]);return}
  for(var k=1;k<8;k++){var d=(now.d+k)%7;if(H[d].length){s.textContent='Ferm\u00e9, r\u00e9ouvre '+(k===1?'demain':J[d].toLowerCase())+' \u00e0 '+hm(H[d][0][0]);break}}
})();

/* catalogue des fêtes 2026-2027 (prix au kilo recopiés) ; u = kg par personne */
var F=[
 {n:'B\u0153uf',o:'Blonde d\u2019Aquitaine',img:'boeuf',l:[['R\u00f4ti de b\u0153uf aloyau','',29.95,.2],['R\u00f4ti de b\u0153uf filet','',43.90,.2],['Tournedos faux-filet','1 pi\u00e8ce par personne',34.90,.18],['Tournedos filet','1 pi\u00e8ce par personne',43.90,.16],['Viande \u00e0 fondue','coup\u00e9e sur demande',29.95,.25]]},
 {n:'Veau',o:'du Limousin',img:'veau',l:[['R\u00f4ti de veau','quasi, noix ou noix p\u00e2tissi\u00e8re',31.55,.2],['R\u00f4ti de veau Orloff','',31.55,.2],['Filet mignon de veau','',46.80,.18],['Paupiettes de veau','1 pi\u00e8ce par personne',19.95,.15]]},
 {n:'Agneau',o:'fran\u00e7ais',img:'agneau',l:[['Gigot d\u2019agneau entier','selle d\u00e9soss\u00e9e',24.90,.25],['Carr\u00e9 d\u2019agneau','pr\u00e9tranch\u00e9 \u00e0 la demande',24.90,.25],['\u00c9paule d\u2019agneau','enti\u00e8re',18.90,.25]]},
 {n:'Porc',o:'Bleu Blanc C\u0153ur',img:'porc',l:[['R\u00f4ti de porc au filet','',12.19,.2],['Carr\u00e9 de porc','pr\u00e9tranch\u00e9 sur demande',10.88,.25],['Filet mignon de porc','',19.80,.18],['Filet mignon Orloff et chorizo','',19.80,.2]]}
];
function eur(v){return v.toFixed(2).replace('.',',')+'\u00a0\u20ac'}
function kgs(v){return v.toFixed(2).replace('.',',')+'\u00a0kg'}
var N=6,sel=[],C=$('#cards'),Q=[];
F.forEach(function(f){var c=document.createElement('article');c.className='card';
  c.innerHTML='<img src="img/c-'+f.img+'.webp" alt="La vitrine boucherie" width="900" height="558" loading="lazy"><h3>'+f.n+'</h3><p class="lab">'+f.o+'</p>';
  f.l.forEach(function(x){var it={n:x[0],k:x[1],p:x[2],u:x[3]};var d=document.createElement('div');d.className='it';
    d.innerHTML='<span class="n">'+it.n+'</span>'+(it.k?'<span class="k">'+it.k+'</span>':'')+'<span class="q"></span>';
    var b=document.createElement('button');b.type='button';b.textContent='+';b.setAttribute('aria-label','Ajouter '+it.n);b.setAttribute('aria-pressed','false');
    b.onclick=function(){var i=sel.indexOf(it);if(i<0)sel.push(it);else sel.splice(i,1);b.classList.toggle('on',i<0);b.textContent=i<0?'\u2713':'+';b.setAttribute('aria-pressed',i<0?'true':'false');draw()};
    d.appendChild(b);c.appendChild(d);Q.push({it:it,el:d.querySelector('.q')})});
  C.appendChild(c)});
function w(it){return Math.max(.3,Math.round(it.u*N*20)/20)}
function upd(flash){Q.forEach(function(q){var k=w(q.it);q.el.innerHTML=kgs(k)+' \u00b7 <b>'+eur(k*q.it.p)+'</b>';if(flash){q.el.classList.remove('flash');void q.el.offsetWidth;q.el.classList.add('flash')}});$('#nb').textContent=N;$('#rg').value=N;$('#shN').textContent=N;draw()}
function setN(v){v=Math.max(1,Math.min(30,v));if(v===N)return;N=v;upd(true)}
$('#minus').onclick=function(){setN(N-1)};$('#plus').onclick=function(){setN(N+1)};$('#rg').oninput=function(){setN(+this.value)};
function draw(){var ul=$('#lines'),tot=0,h='';
  sel.forEach(function(it,i){var k=w(it);tot+=k*it.p;h+='<li><span>'+it.n+'<small>'+kgs(k)+' environ</small></span><span>'+eur(k*it.p)+'</span><button class="x" data-r="'+i+'" aria-label="Retirer">\u00d7</button></li>'});
  ul.innerHTML=h;$('#total').textContent=sel.length?'Total indicatif : '+eur(tot):'';
  [].forEach.call(ul.querySelectorAll('[data-r]'),function(b){b.onclick=function(){var it=sel[+b.dataset.r];sel.splice(+b.dataset.r,1);Q.forEach(function(q){if(q.it===it){var bt=q.el.parentNode.querySelector('button');bt.classList.remove('on');bt.textContent='+';bt.setAttribute('aria-pressed','false')}});draw()}});
  $('#bar').hidden=!sel.length;$('#barT').textContent=sel.length+' morceau'+(sel.length>1?'x':'')+' \u00b7 '+N+' pers. \u00b7 '+eur(tot);if(!sel.length)$('#sheet').hidden=true}
upd(false);
$('#bar').onclick=function(){$('#sheet').hidden=false;$('#close').focus()};
$('#close').onclick=function(){$('#sheet').hidden=true};
$('#sheet').onclick=function(e){if(e.target===this)this.hidden=true};
document.addEventListener('keydown',function(e){if(e.key==='Escape')$('#sheet').hidden=true});
/* date de retrait : prochain jour ouvert */
var fD=$('#fD');function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var t=new Date();t.setDate(t.getDate()+1);while(!H[t.getDay()].length)t.setDate(t.getDate()+1);fD.min=iso(new Date());fD.value=iso(t);
$('#send').onclick=function(){var ok=$('#ok');ok.hidden=false;
  if(!sel.length){ok.textContent='Ajoutez au moins un article.';return}
  var d=new Date(fD.value+'T12:00');if(isNaN(d)||!H[d.getDay()].length){ok.textContent='La boucherie est ferm\u00e9e ce jour-l\u00e0 (dimanche et lundi) : choisissez un autre jour.';return}
  if(!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  ok.textContent='Merci ! Votre commande de '+sel.length+' morceau'+(sel.length>1?'x':'')+' est pr\u00eat pour le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'. La boucherie vous rappelle pour confirmer. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)'};
})();

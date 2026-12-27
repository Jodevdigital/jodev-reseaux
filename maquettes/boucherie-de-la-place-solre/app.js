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

/* catalogue des f\u00eates 2026-2027 (prix au kilo recopi\u00e9s) */
var F=[
 {n:'B\u0153uf Blonde d\u2019Aquitaine',img:'v4',l:[['R\u00f4ti de b\u0153uf aloyau',29.95],['R\u00f4ti de b\u0153uf',27.55],['R\u00f4ti de b\u0153uf filet',43.90],['Tournedos faux-filet',34.90],['Tournedos filet',43.90],['Viande \u00e0 fondue','coup\u00e9e sur demande',29.95]]},
 {n:'Veau du Limousin',img:'v5',l:[['R\u00f4ti de veau','quasi, noix ou noix p\u00e2tissi\u00e8re',31.55],['R\u00f4ti de veau Orloff',31.55],['Filet mignon de veau',46.80],['Paupiettes de veau',19.95]]},
 {n:'Agneau fran\u00e7ais',img:'v3',l:[['Gigot d\u2019agneau entier','selle d\u00e9soss\u00e9e',24.90],['Tranches de gigot',25.60],['Carr\u00e9 d\u2019agneau','pr\u00e9tranch\u00e9 \u00e0 la demande',24.90],['\u00c9paule d\u2019agneau enti\u00e8re',18.90]]},
 {n:'Porc Bleu Blanc C\u0153ur',img:'v2',l:[['R\u00f4ti de porc au filet',12.19],['Carr\u00e9 de porc','pr\u00e9tranch\u00e9 sur demande',10.88],['Filet mignon de porc',19.80],['Filet mignon Orloff et chorizo',19.80]]}
];
F.forEach(function(f){f.l=f.l.map(function(x){return x.length===2?{n:x[0],s:'',p:x[1]}:{n:x[0],s:x[1],p:x[2]}})});
var fi=0,lines=[],fam=$('#fam'),items=$('#items'),img=$('#bonImg');
function eur(v){return v.toFixed(2).replace('.',',')+'\u00a0\u20ac'}
F.forEach(function(f,i){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=f.n;b.onclick=function(){setF(i)};fam.appendChild(b)});
function setF(i){fi=i;[].forEach.call(fam.children,function(b,k){b.setAttribute('aria-selected',k===i?'true':'false')});
  items.innerHTML='';F[i].l.forEach(function(it){var li=document.createElement('li');li.innerHTML='<span class="nm">'+it.n+(it.s?'<small>'+it.s+'</small>':'')+'</span><span class="pr">'+eur(it.p)+'/kg</span>';var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Ajouter '+it.n+' au bon');b.textContent='+';b.onclick=function(){add(it);b.textContent='\u2713';setTimeout(function(){b.textContent='+'},900)};li.appendChild(b);items.appendChild(li)});
  var src='img/'+F[i].img+'.webp';if(img.getAttribute('src')!==src){img.classList.add('out');setTimeout(function(){img.src=src;img.onload=function(){img.classList.remove('out')}},250)}}
function add(it){var ex=lines.filter(function(l){return l.it===it})[0];if(ex)ex.p+=2;else lines.push({it:it,p:4,fresh:true});draw()}
function draw(){var tb=$('#lines'),rows='',tot=0;
  for(var i=0;i<Math.max(5,lines.length);i++){var l=lines[i];
    if(l){var kg=Math.round(l.p*0.2*20)/20;tot+=kg*l.it.p;rows+='<tr'+(l.fresh?' class="new"':'')+'><td class="h">'+l.it.n+'</td><td class="h n"><select data-i="'+i+'" aria-label="Nombre de personnes">'+[2,4,6,8,10,12,15,20].map(function(v){return '<option'+(v===l.p?' selected':'')+'>'+v+'</option>'}).join('')+(([2,4,6,8,10,12,15,20].indexOf(l.p)<0)?'<option selected>'+l.p+'</option>':'')+'</select></td><td class="h w">'+kg.toFixed(2).replace('.',',')+' kg</td><td class="x"><button data-r="'+i+'" aria-label="Retirer">\u00d7</button></td></tr>';l.fresh=false}
    else rows+='<tr><td></td><td></td><td></td><td></td></tr>'}
  tb.innerHTML=rows;
  $('#total').innerHTML=lines.length?'Total indicatif : <b>'+eur(tot)+'</b>':'';
  [].forEach.call(tb.querySelectorAll('select'),function(s){s.onchange=function(){lines[+s.dataset.i].p=+s.value;draw()}});
  [].forEach.call(tb.querySelectorAll('[data-r]'),function(b){b.onclick=function(){lines.splice(+b.dataset.r,1);draw()}});
}
setF(0);draw();
/* date de retrait : prochain jour ouvert */
var fD=$('#fD');function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
var t=new Date();t.setDate(t.getDate()+1);while(!H[t.getDay()].length)t.setDate(t.getDate()+1);fD.min=iso(new Date());fD.value=iso(t);
$('#send').onclick=function(){var ok=$('#ok');ok.hidden=false;
  if(!lines.length){ok.textContent='Ajoutez au moins un article avec le bouton +.';return}
  var d=new Date(fD.value+'T12:00');if(isNaN(d)||!H[d.getDay()].length){ok.textContent='La boucherie est ferm\u00e9e ce jour-l\u00e0 (dimanche et lundi) : choisissez un autre jour.';return}
  if(!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  ok.textContent='Merci ! Votre bon de '+lines.length+' article'+(lines.length>1?'s':'')+' est pr\u00eat pour le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+'. La boucherie vous rappelle pour confirmer. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)'};
})();

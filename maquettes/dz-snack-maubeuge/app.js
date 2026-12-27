(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
/* horaires Google : 7j/7 11h-14h et 18h-23h */
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'],R=[[660,840],[1080,1380]];
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});
var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday),m=(+o.hour)*60+(+o.minute);
[1,2,3,4,5,6,0].forEach(function(k){var tr=document.createElement('tr');if(k===d)tr.className='now';tr.innerHTML='<td>'+J[k]+'</td><td>11h\u201314h \u00b7 18h\u201323h</td>';$('#hours').appendChild(tr)});
var st=$('#status'),cur=R.filter(function(r){return m>=r[0]&&m<r[1]})[0],nx=R.filter(function(r){return r[0]>m})[0];
st.querySelector('span').textContent=cur?'Ouvert jusqu\u2019\u00e0 '+hm(cur[1]):nx?'Ferm\u00e9, rouvre \u00e0 '+hm(nx[0]):'Ferm\u00e9, rouvre demain \u00e0 11h';if(cur)st.classList.add('open');
/* comptoir : formules et viandes recopi\u00e9es de leur carte */
var F=[{n:'Tacos',img:'f-tacos',max:3,p:[8,12,15]},{n:'Galette',img:'f-galette',max:1,p:[7.5]},{n:'Hamburger',img:'f-hamburger',max:1,p:[7.5]},{n:'Sandwich',img:'f-sandwich',max:1,p:[6]},{n:'Assiette',img:'f-assiette',max:1,p:[10]}];
var V=['Brochette de b\u0153uf','Brochette de dinde','Mixte de b\u0153uf','Mixte de dinde','Chicken chika','Steak de poulet','Steak de dinde','Steak hach\u00e9','Double steak hach\u00e9','Tenders x5','Cordon bleu','Merguez','Fricadelle','Mexicanos','Nuggets x5','Poully croc','Fish'];
var fi=0,sel=[],T=$('#tabs'),M=$('#meats'),img=$('#fImg');
F.forEach(function(f,i){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=f.n;b.onclick=function(){setF(i)};T.appendChild(b)});
V.forEach(function(v){var b=document.createElement('button');b.type='button';b.textContent=v+(v==='Double steak hach\u00e9'?' +2\u00a0\u20ac':'');b.setAttribute('aria-pressed','false');b.onclick=function(){tog(v)};M.appendChild(b)});
function eur(x){return (x%1?x.toFixed(2).replace('.',','):String(x))}
function setF(i){fi=i;var f=F[i];if(sel.length>f.max)sel=sel.slice(0,f.max);
  [].forEach.call(T.children,function(b,k){b.setAttribute('aria-selected',k===i?'true':'false')});
  img.classList.add('fade');setTimeout(function(){img.src='img/'+f.img+'.webp';img.alt=f.n+' de DZ Snack';img.onload=function(){img.classList.remove('fade')}},180);
  $('#hint').textContent=f.max>1?'Choisis jusqu\u2019\u00e0 3 viandes (1 = 8 \u20ac, 2 = 12 \u20ac, 3 = 15 \u20ac)':'Choisis ta viande';upd()}
function tog(v){var k=sel.indexOf(v),f=F[fi];if(k>-1)sel.splice(k,1);else{if(f.max===1)sel=[v];else if(sel.length<f.max)sel.push(v)}upd()}
function upd(){var f=F[fi],n=Math.max(1,sel.length),p=f.max>1?f.p[n-1]:f.p[0];
  if(sel.indexOf('Double steak hach\u00e9')>-1)p+=2;if($('#fr').checked)p+=4;
  [].forEach.call(M.children,function(b,k){var on=sel.indexOf(V[k])>-1;b.setAttribute('aria-pressed',on);b.disabled=!on&&f.max>1&&sel.length>=f.max});
  $('#fPrice').textContent=eur(p);
  var name=f.n+(f.max>1?' '+n+' viande'+(n>1?'s':''):'');
  $('#recap').textContent=name+(sel.length?' \u00b7 '+sel.join(', '):'')+($('#fr').checked?' \u00b7 frites':'')+' \u00b7 '+eur(p)+' \u20ac'}
$('#fr').onchange=upd;setF(0);
})();

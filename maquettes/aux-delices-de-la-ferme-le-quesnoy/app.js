(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var H={0:[],1:[],2:[[510,750],[930,1110]],3:[[510,750],[930,1110]],4:[[510,750],[930,1110]],5:[[510,750],[870,1110]],6:[[510,750],[840,1020]]};
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
function txt(d){return H[d].length?H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9'}
function paris(){var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:d<0?new Date().getDay():d,m:(+o.hour)*60+(+o.minute)}}
var now=paris();

/* horaires + statut */
(function(){
  var tb=$('#hours');[1,2,3,4,5,6,0].forEach(function(d){var tr=document.createElement('tr');if(d===now.d)tr.className='now';tr.innerHTML='<td>'+J[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),cur=H[now.d].filter(function(r){return now.m>=r[0]&&now.m<r[1]})[0];
  if(cur){st.classList.add('open');s.textContent='Boutique ouverte jusqu\u2019\u00e0 '+hm(cur[1]);return}
  var nx=H[now.d].filter(function(r){return r[0]>now.m})[0];
  if(nx){s.textContent='Ferm\u00e9, r\u00e9ouvre \u00e0 '+hm(nx[0]);return}
  for(var k=1;k<8;k++){var d=(now.d+k)%7;if(H[d].length){s.textContent='Ferm\u00e9, r\u00e9ouvre '+(k===1?'demain':J[d].toLowerCase())+' \u00e0 '+hm(H[d][0][0]);break}}
})();

/* la semaine */
var W={
 1:{h:'Le lundi, on se repose.',t:'Rendez-vous mardi à 8h30.',p:null},
 2:{h:'Retour en vitrine.',t:'La vitrine du boucher, présentée au Trophée Bouchers d’Or 2025.',p:'h000',fit:1},
 3:{h:'La vitrine des saucisses.',t:'Saucisses et brochettes maison, photographiées un mercredi.',p:'h018'},
 4:{h:'Côté billot.',t:'Une côte de bœuf sur le billot, un jeudi.',p:'h052'},
 5:{h:'On prépare le week-end.',t:'Un plateau de fromages pour un buffet, un vendredi.',p:'h024'},
 6:{h:'Le comptoir du samedi.',t:'Brochettes, saucisses et grillades, un samedi matin.',p:'h079'},
 0:{h:'Le traiteur est chez vous.',t:'Boutique fermée : jambon à la broche sur la braise, chez les clients.',p:'h049'}
};
var days=$('#days'),ph=$('#wkph'),cur=null;
[1,2,3,4,5,6,0].forEach(function(d){
  var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.d=d;
  if(!H[d].length)b.className='off';
  b.innerHTML='<b>'+J[d].toLowerCase()+(d===now.d?'<em>Aujourd\u2019hui</em>':'')+'</b><small>'+(H[d].length?hm(H[d][0][0])+' \u2013 '+hm(H[d][H[d].length-1][1]):'Boutique ferm\u00e9e')+'</small>';
  b.onclick=function(){show(d)};days.appendChild(b);
});
function show(d){
  if(d===cur)return;cur=d;
  [].forEach.call(days.children,function(b){b.setAttribute('aria-selected',+b.dataset.d===d?'true':'false')});
  var w=W[d];$('#dpH').textContent=w.h;$('#dpT').textContent=w.t;
  var old=ph.querySelectorAll('img,.closed');
  [].forEach.call(old,function(o){o.classList.add('out');setTimeout(function(){o.remove()},500)});
  if(w.p){var im=new Image();im.src='img/big/'+w.p+'.webp';im.alt=w.t;im.className='out'+(w.fit?' fit':'');im.width=1080;im.height=1620;
    var put=function(){ph.appendChild(im);requestAnimationFrame(function(){requestAnimationFrame(function(){im.classList.remove('out')})})};
    im.decode?im.decode().then(put,put):put();}
  else{var c=document.createElement('div');c.className='closed out';c.textContent='ferm\u00e9';ph.appendChild(c);requestAnimationFrame(function(){requestAnimationFrame(function(){c.classList.remove('out')})})}
  var sb=days.querySelector('[aria-selected=true]');if(sb&&days.scrollWidth>days.clientWidth)days.scrollLeft=Math.max(0,sb.offsetLeft-days.offsetLeft-60);
}
ph.innerHTML='';show(now.d);
window.addEventListener('load',function(){[0,2,3,4,5,6].forEach(function(d){var i=new Image();i.src='img/big/'+W[d].p+'.webp'})});

/* formulaire traiteur (d\u00e9mo) */
var C=['Jambon \u00e0 la broche','Pa\u00eblla','Buffet froid','Planches ap\u00e9ro','Mini-burgers','Mignardises','Plat chaud'];
var chips=$('#chips');C.forEach(function(c){var b=document.createElement('button');b.type='button';b.textContent=c;b.setAttribute('aria-pressed','false');b.onclick=function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true')};chips.appendChild(b)});
var t=new Date(Date.now()+14*864e5);$('#fD').min=new Date().toISOString().slice(0,10);$('#fD').value=t.toISOString().slice(0,10);
$('#traiteur-form').addEventListener('submit',function(e){
  e.preventDefault();var ok=$('#ok');ok.hidden=false;
  var sel=[].filter.call(chips.children,function(b){return b.getAttribute('aria-pressed')==='true'}).map(function(b){return b.textContent.toLowerCase()});
  if(!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.textContent='Indiquez votre nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  var d=new Date($('#fD').value);
  ok.textContent='Merci ! '+$('#fE').value+' pour '+($('#fG').value||'?')+' personnes le '+(isNaN(d)?'?':d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))+(sel.length?' : '+sel.join(', '):'')+'. Damien vous rappelle pour le devis. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)';
});
})();

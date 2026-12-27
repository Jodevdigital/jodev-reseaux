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
 1:{h:'La boutique est ferm\u00e9e.',t:'Rendez-vous mardi matin \u00e0 8h30.',p:[]},
 2:{h:'Retour en vitrine.',t:'La boutique rouvre apr\u00e8s le lundi : la vitrine du boucher et le plat du jour.',p:[['h000','La vitrine du boucher, pr\u00e9sent\u00e9e au Troph\u00e9e Bouchers d\u2019Or 2025'],['h044','Plateaux de charcuterie et rosbif'],['h055','Plateau de charcuterie']]},
 3:{h:'Mercredi, saucisses et buffets.',t:'La vitrine des saucisses maison, et les buffets qui se pr\u00e9parent.',p:[['h018','La vitrine des saucisses et brochettes'],['h020','Saucisse \u00e0 l\u2019oignon'],['h140','Mignardises pour un buffet'],['h141','Verrines sucr\u00e9es'],['h142','Brochettes ap\u00e9ritives'],['h145','Buffet du midi']]},
 4:{h:'Jeudi, c\u00f4t\u00e9 billot.',t:'C\u00f4tes de b\u0153uf, saucisses et plateaux ap\u00e9ro.',p:[['h052','C\u00f4te de b\u0153uf'],['h053','C\u00f4tes de b\u0153uf, d\u00e9coupe du jour'],['h081','Les saucisses du comptoir'],['h084','Boudins et saucisses'],['h134','Plateau ap\u00e9ro et Mont d\u2019Or']]},
 5:{h:'Vendredi, on pr\u00e9pare le week-end.',t:'Brochettes marin\u00e9es, faux-filet, fromages et commandes de buffets.',p:[['h077','Brochettes marin\u00e9es'],['h133','Faux-filet en vitrine'],['h024','Plateau de fromages'],['h155','Volailles pour un buffet'],['h156','Brochettes tomate-mozzarella']]},
 6:{h:'Samedi, comptoir et broche.',t:'Le comptoir est plein, et le traiteur part en \u00e9v\u00e9nement.',p:[['h079','Le comptoir du samedi'],['h080','C\u00f4te \u00e0 l\u2019os'],['h025','Mini-burgers pour un buffet'],['h036','Grande planche charcuterie et fromage'],['h091','Jambons \u00e0 la broche'],['h040','Jambon \u00e0 la broche sur la braise']]},
 0:{h:'Dimanche, le traiteur est chez vous.',t:'Boutique ferm\u00e9e : la cuisine est sur place, pour vos f\u00eates.',p:[['h049','Jambon \u00e0 la broche, chez les clients'],['h051','Planche avec camembert r\u00f4ti'],['h121','Planche charcuterie et fromages'],['h118','Buffet de mini-sandwichs']]}
};
var days=$('#days'),strip=$('#strip');
[1,2,3,4,5,6,0].forEach(function(d){
  var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.d=d;
  if(!H[d].length)b.className='off';
  b.innerHTML=(d===now.d?'<em>Aujourd\u2019hui</em>':'')+'<b>'+J[d].toLowerCase()+'</b><small>'+(H[d].length?hm(H[d][0][0])+' \u2013 '+hm(H[d][H[d].length-1][1]):'Boutique ferm\u00e9e')+'</small>';
  b.onclick=function(){show(d)};days.appendChild(b);
});
function show(d){
  [].forEach.call(days.children,function(b){b.setAttribute('aria-selected',+b.dataset.d===d?'true':'false')});
  var w=W[d];$('#dpH').textContent=w.h;$('#dpT').textContent=w.t;
  strip.innerHTML=w.p.length?w.p.map(function(p,i){return '<figure class="card" style="animation-delay:'+(i*60)+'ms"><img src="img/sem/'+p[0]+'.webp" alt="'+p[1].replace(/"/g,'')+'" width="720" height="1008"'+(i>2?' loading="lazy"':'')+'><p>'+p[1]+'</p></figure>'}).join(''):'<div class="empty">Le lundi, on se repose. La vitrine revient mardi.</div>';
  strip.scrollLeft=0;
  var sb=days.querySelector('[aria-selected=true]');if(sb&&days.scrollWidth>days.clientWidth)days.scrollLeft=Math.max(0,sb.offsetLeft-days.offsetLeft-60);
}
show(now.d);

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

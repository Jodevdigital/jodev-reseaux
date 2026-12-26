(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};

/* ---------- Peinture du drapeau sur l'enseigne (pixels réels de la photo) ---------- */
var paint=$('#paint');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function startPaint(){
  if(reduce){paint.style.setProperty('--p','140%');paint.classList.add('done');return}
  var t0=null,D=1700;
  function step(t){
    if(!t0)t0=t;
    var k=Math.min(1,(t-t0)/D);
    var e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    paint.style.setProperty('--p',(20+e*74).toFixed(2)+'%');
    if(k<1)requestAnimationFrame(step);else paint.classList.add('done');
  }
  requestAnimationFrame(step);
}
var imgs=paint.querySelectorAll('img'),n=0;
function ready(){if(++n===imgs.length)setTimeout(startPaint,450)}
imgs.forEach(function(i){if(i.complete&&i.naturalWidth)ready();else{i.addEventListener('load',ready);i.addEventListener('error',ready)}});

/* ---------- Horaires et statut en direct ---------- */
var H={1:[[11,0],[18,0]],2:[[10,0],[19,30]],3:[[10,0],[19,0]],4:[[10,0],[19,30]],5:[[9,0],[20,0]],6:[[9,0],[20,0]],0:[[11,0],[19,0]]};
var FERIES={'12-25':[[11,0],[18,0]],'1-1':[[11,0],[18,0]]};
function slot(d){var k=(d.getMonth()+1)+'-'+d.getDate();return FERIES[k]||H[d.getDay()]}
function fmt(h,m){return h+' h'+(m?' '+(m<10?'0':'')+m:'')}
function status(){
  var now=new Date(),s=slot(now),min=now.getHours()*60+now.getMinutes();
  var a=s[0][0]*60+s[0][1],b=s[1][0]*60+s[1][1],el=$('#status'),txt;
  if(min>=a&&min<b){el.className='status open';txt='Ouvert, jusqu\u2019à '+fmt(s[1][0],s[1][1])}
  else{
    el.className='status closed';
    if(min<a)txt='Fermé, ouvre à '+fmt(s[0][0],s[0][1]);
    else{var t=new Date(now);t.setDate(t.getDate()+1);var s2=slot(t);txt='Fermé, ouvre demain à '+fmt(s2[0][0],s2[0][1])}
  }
  el.querySelector('span').textContent=txt;
  var row=document.querySelector('#tab tr[data-d="'+now.getDay()+'"]');if(row)row.classList.add('today');
}
status();setInterval(status,60000);

/* ---------- Arrivages (prix des affiches du magasin) ---------- */
var P=[
 {id:'divella',c:'it',n:'Pâtes Divella',f:'Sachet de 500 g',p:1.5,o:'4 sachets 5 € · 20 sachets 18,99 € + 4 boîtes de légumes offertes',lots:[[4,5],[20,18.99]]},
 {id:'zaffiri',c:'it',n:'Pâtes Zaffiri Calabrese',f:'Paquet de 500 g',p:3.5,o:'3 paquets 10 €',lots:[[3,10]]},
 {id:'cerignola',c:'it',n:'Olives Bella di Cerignola',f:'Grand bocal Novella',p:12.99},
 {id:'tomsec',c:'it',n:'Tomates séchées',f:'Grand bocal Novella',p:12.99},
 {id:'peperon',c:'it',n:'Poivrons farcis au thon',f:'Grand bocal Novella',p:17.99},
 {id:'olnat',c:'it',n:'Olives naturelles',f:'Grand bocal Novella',p:14.99},
 {id:'anchois',c:'it',n:'Anchois',f:'Boîte de 1 kg · nature, ail ou piquante',p:17.99},
 {id:'aperitivo',c:'it',n:'Aperitivo italiano',f:'Aperol + Prosecco Mellisimo + Taralucci au piment',p:19.99},
 {id:'reglisse',c:'it',n:'Crème de réglisse Medulla',f:'La bouteille',p:11.99,o:'2 bouteilles 20 €',lots:[[2,20]]},
 {id:'peche',c:'it',n:'Crème de pêche Medulla',f:'La bouteille',p:11.99,o:'2 bouteilles 20 €',lots:[[2,20]]},
 {id:'estathe',c:'bo',n:'Estathé pêche',f:'Pack 6 × 1,5 L',p:19.99},
 {id:'estcan',c:'bo',n:'Estathé pêche',f:'Canette 33 cl',p:1.75,o:'3 pour 5 €',lots:[[3,5]]},
 {id:'fanta',c:'bo',n:'Fanta orange italienne',f:'Pack 6 × 1,5 L',p:4.99,o:'10 packs 44,99 €',lots:[[10,44.99]]},
 {id:'redbull',c:'bo',n:'Red Bull pack XXL',f:'24 canettes de 25 cl',p:25.99},
 {id:'redbullmix',c:'bo',n:'Red Bull mixte',f:'24 × 25 cl, 6 parfums',p:29.99},
 {id:'pepsi',c:'bo',n:'Pepsi Cherry',f:'24 × 33 cl',p:8.99,o:'3 packs 24,99 €',lots:[[3,24.99]]},
 {id:'maaza',c:'bo',n:'Jus Maaza',f:'Brique de 1 L',p:1},

 {id:'biscuits',c:'su',n:'Colis collation',f:'14 paquets de biscuits',p:10},
 {id:'lays',c:'su',n:'Chips Lay\u2019s',f:'Sachet de 145 g, 4 goûts',p:.8,o:'3 sachets 2 €',lots:[[3,2]]},
 {id:'ramen',c:'su',n:'Nouilles ramen',f:'Sachet de 100 g',p:.7,o:'3 sachets 1 €',lots:[[3,1]]},
 {id:'lenor',c:'hy',n:'Lessive Lenor',f:'Bidon de 6 L, 130 lavages',p:13.99,o:'3 bidons 39,99 €',lots:[[3,39.99]]},
 {id:'fabuloso',c:'hy',n:'Adoucissant Fabuloso',f:'La bouteille',p:3.5,o:'3 bouteilles 9,99 €',lots:[[3,9.99]]},
 {id:'panda',c:'hy',n:'Maxi rouleaux Panda',f:'Essuie-tout 2 plis',p:2,o:'3 pour 5 € · 6 pour 8 € · 18 pour 20 €',lots:[[3,5],[6,8],[18,20]]},
 {id:'chicons',c:'fr',n:'Chicons de Belgique',f:'Caisse de 5 kg',p:3.5}
];
function eur(v){return v.toFixed(2).replace('.',',')+'\u00a0€'}
function cost(it,q){
  // meilleur prix avec les lots affichés
  var best=[],lots=(it.lots||[]).slice().sort(function(a,b){return a[0]-b[0]});
  best[0]=0;
  for(var i=1;i<=q;i++){
    var c=best[i-1]+it.p;
    for(var j=0;j<lots.length;j++)if(lots[j][0]<=i)c=Math.min(c,best[i-lots[j][0]]+lots[j][1]);
    best[i]=c;
  }
  return best[q];
}
var grid=$('#grid'),Q={};
grid.innerHTML=P.map(function(it){
  var e=eur(it.p).split(',');
  return '<li class="card" data-c="'+it.c+'" data-id="'+it.id+'">'+
   '<div class="ct"><h3>'+it.n+'</h3><p>'+it.f+'</p>'+(it.o?'<p class="lot">'+it.o+'</p>':'')+'</div>'+
   '<p class="pr"><b>'+e[0]+'</b><span>,'+e[1].replace('\u00a0€','')+' €</span></p>'+
   '<div class="qty"><button class="add" aria-label="Ajouter '+it.n+' à ma liste">+</button></div>'+
  '</li>';
}).join('');

$('#chips').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  this.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
  var c=b.dataset.c;
  grid.querySelectorAll('.card').forEach(function(card){card.hidden=!(c==='all'||card.dataset.c===c)});
});

function byId(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i]}
function render(){
  var ids=Object.keys(Q).filter(function(k){return Q[k]>0}),total=0,count=0;
  $('#items').innerHTML=ids.map(function(id){
    var it=byId(id),q=Q[id],c=cost(it,q);total+=c;count+=q;
    return '<li><span class="nm">'+it.n+'<small>'+it.f+'</small></span>'+
      '<span class="st"><button data-a="-" data-id="'+id+'" aria-label="Retirer un">−</button><b>'+q+'</b><button data-a="+" data-id="'+id+'" aria-label="Ajouter un">+</button></span>'+
      '<span class="cc">'+eur(c)+'</span></li>';
  }).join('');
  var has=ids.length>0;
  $('#empty').hidden=has;$('#tot').hidden=!has;$('#ready').hidden=!has;
  $('#sum').textContent=eur(total);
  $('#barN').textContent=count+' article'+(count>1?'s':'');$('#barS').textContent=eur(total);
  bar.hidden=!has||listVisible;
  grid.querySelectorAll('.card').forEach(function(card){
    var q=Q[card.dataset.id]||0,box=card.querySelector('.qty');
    box.innerHTML=q?'<button data-a="-" data-id="'+card.dataset.id+'" aria-label="Retirer un">−</button><b>'+q+'</b><button data-a="+" data-id="'+card.dataset.id+'" aria-label="Ajouter un">+</button>':'<button class="add" aria-label="Ajouter à ma liste">+</button>';
  });
  $('#ticket').hidden=true;
}
function onClick(e){
  var b=e.target.closest('button');if(!b)return;
  var id=b.dataset.id||(b.closest('.card')&&b.closest('.card').dataset.id);if(!id)return;
  if(b.classList.contains('add')||b.dataset.a==='+')Q[id]=(Q[id]||0)+1;
  else if(b.dataset.a==='-')Q[id]=Math.max(0,(Q[id]||0)-1);
  render();
}
grid.addEventListener('click',onClick);
$('#items').addEventListener('click',onClick);

var bar=$('#bar'),list=$('#list'),listVisible=false;
if('IntersectionObserver' in window){
  new IntersectionObserver(function(en){listVisible=en[0].isIntersecting;render()},{threshold:.15}).observe(list);
}
bar.addEventListener('click',function(){list.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})});

$('#ready').addEventListener('click',function(){
  var ids=Object.keys(Q).filter(function(k){return Q[k]>0}),total=0;
  var lines=ids.map(function(id){var it=byId(id),c=cost(it,Q[id]);total+=c;return '<li><span>'+Q[id]+' × '+it.n+'</span><span>'+eur(c)+'</span></li>'}).join('');
  var t=$('#ticket');
  t.innerHTML='<p class="th">ITALIA@DISCOUNT · Caudry</p><ul>'+lines+'</ul><p class="tt"><span>Total estimé</span><b>'+eur(total)+'</b></p>'+
   '<p class="tn">Démonstration : rien n\u2019est envoyé. Sur le vrai site, la liste pourrait être envoyée au magasin par WhatsApp pour mettre les articles de côté.</p>';
  t.hidden=false;
});
render();
})();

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

/* ---------- En-tête ---------- */
var top=$('#top');function hd(){top.classList.toggle('solid',scrollY>innerHeight*.75)}
addEventListener('scroll',hd,{passive:true});hd();

/* ---------- Prix vedettes : un produit par palier ---------- */
var V=JSON.parse($('#ved').textContent),ved=$('#vedettes'),vpin=ved.querySelector('.ved-pin'),gp=$('#gp'),vb=[].slice.call(document.querySelectorAll('#vrail button')),vi=-1;
function p2(n){return (n<10?'0':'')+n}
function setV(i){
  if(i===vi)return;vi=i;var d=V[i];
  vpin.style.setProperty('--a',d.a);
  $('#vn').textContent=p2(i+1);$('#vc').textContent=d.c;
  $('#vname').innerHTML=d.n1+' <em>'+d.n2+'</em>';$('#vf').textContent=d.f;$('#vp').textContent=d.p+'\u00a0€';$('#vo').textContent=d.o;
  gp.textContent=d.p;
  ['#vname','#vf','#vp','#vo'].forEach(function(s){var e=$(s);e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')});
  vb.forEach(function(b,k){b.classList.toggle('on',k===i)});
}
function onVed(){
  var r=ved.getBoundingClientRect(),span=ved.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/span)),f=p*V.length,i=Math.min(V.length-1,Math.floor(f));
  setV(i);if(!reduce)gp.style.setProperty('--gx',((.5-(f-i))*14).toFixed(2)+'vw');
}
vb.forEach(function(b,k){b.addEventListener('click',function(){var span=ved.offsetHeight-innerHeight;scrollTo({top:ved.offsetTop+span*(k+.5)/V.length,behavior:reduce?'auto':'smooth'})})});
setV(0);

/* ---------- Récit mot par mot ---------- */
var story=$('#story'),parts=[];
[].slice.call(story.childNodes).forEach(function(n){
  if(n.nodeType===3){var fr=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){fr.appendChild(document.createTextNode(t));return}var sp=document.createElement('span');sp.className='w';sp.textContent=t;fr.appendChild(sp);parts.push(sp)});n.parentNode.replaceChild(fr,n)}
  else parts.push(n);
});
function onStory(){var r=story.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.78-r.top)/(r.height+innerHeight*.25))),n=reduce?parts.length:Math.round(p*parts.length);parts.forEach(function(e,k){e.classList.toggle('lit',k<n)})}
var tk=0;function sc(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;onVed();onStory()})}
addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);onVed();onStory();


})();

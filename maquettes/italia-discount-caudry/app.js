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

})();

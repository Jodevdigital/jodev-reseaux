(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
var top=$('#top'),show=$('#rayon');
function hd(){top.classList.toggle('solid',scrollY>show.offsetHeight-innerHeight*1.2)}

/* ---------- En rayon : un produit par palier de défilement ---------- */
var D=JSON.parse($('#items').textContent),pin=$('#pin'),word=$('#word'),frame=$('#frame'),tag=$('#tag'),
    ph=[].slice.call(frame.querySelectorAll('.ph')),rb=[].slice.call(document.querySelectorAll('#rail button')),cur=0;
function p2(n){return (n<10?'0':'')+n}
function anim(e){e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')}
function setI(i){
  if(i===cur)return;var d=D[i];
  ph.forEach(function(im,k){im.classList.toggle('out',k===cur);im.classList.toggle('on',k===i);if(k!==i&&k!==cur)im.classList.remove('out')});
  cur=i;
  pin.style.setProperty('--a',d.a);
  word.textContent=d.w;
  $('#sn').textContent=p2(i+1);$('#sc').textContent=d.c;
  $('#sname').innerHTML=d.n1+' <em>'+d.n2+'</em>';$('#sdesc').textContent=d.f;
  $('#sp').textContent=d.p+'\u00a0€';$('#su').textContent=d.u;$('#so').textContent=d.o;
  ['#sname','#sdesc'].forEach(function(s){anim($(s))});anim(tag);
  rb.forEach(function(b,k){b.classList.toggle('on',k===i)});
}
function onShow(){
  var r=show.getBoundingClientRect(),span=show.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/span)),f=p*D.length,i=Math.min(D.length-1,Math.floor(f));
  setI(i);
  if(!reduce){var k=f-i;word.style.setProperty('--gx',((.5-k)*16).toFixed(2)+'vw');frame.style.setProperty('--r',((k-.5)*10).toFixed(2)+'deg')}
}
rb.forEach(function(b,k){b.addEventListener('click',function(){var span=show.offsetHeight-innerHeight;scrollTo({top:show.offsetTop+span*(k+.5)/D.length,behavior:reduce?'auto':'smooth'})})});
rb[0].classList.add('on');
ph.forEach(function(im,k){if(k>0){var i=new Image();i.src=im.src}});

/* ---------- Récit mot par mot ---------- */
var story=$('#story'),parts=[];
[].slice.call(story.childNodes).forEach(function(n){
  if(n.nodeType===3){var fr=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){fr.appendChild(document.createTextNode(t));return}var sp=document.createElement('span');sp.className='w';sp.textContent=t;fr.appendChild(sp);parts.push(sp)});n.parentNode.replaceChild(fr,n)}
  else parts.push(n);
});
function onStory(){var r=story.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.8-r.top)/(r.height+innerHeight*.2))),n=reduce?parts.length:Math.round(p*parts.length);parts.forEach(function(e,k){e.classList.toggle('lit',k<n)})}

/* ---------- Façade plein écran : léger parallaxe ---------- */
var fbg=$('.fbg'),fimg=$('#fbg'),fl=[].slice.call(document.querySelectorAll('.fl'));
function onFbg(){if(reduce)return;var r=fbg.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var p=(r.top+r.height/2-innerHeight/2)/innerHeight;fimg.style.setProperty('--py',(p*-60).toFixed(1)+'px');fl.forEach(function(e,k){e.style.setProperty('--fy',(p*(90+k*50)).toFixed(1)+'px')})}

/* ---------- Liste des prix : aperçu photo au survol ---------- */
var peek=$('#peek');
if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
  [].slice.call(document.querySelectorAll('#listino li[data-img]')).forEach(function(li){
    li.addEventListener('mouseenter',function(){peek.src=li.getAttribute('data-img');peek.classList.add('on')});
    li.addEventListener('mouseleave',function(){peek.classList.remove('on')});
  });
  addEventListener('mousemove',function(e){peek.style.left=(e.clientX+150)+'px';peek.style.top=e.clientY+'px'},{passive:true});
}

var tk=0;function sc(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;onShow();onStory();onFbg();hd()})}
addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);sc();
})();

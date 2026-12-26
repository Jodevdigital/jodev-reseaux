(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Horaires (carte du magasin + affiche « Semaine du Nouvel An ») ---------- */
var H={1:[[6,30],[19,0]],2:[[6,30],[19,0]],3:null,4:[[6,30],[19,0]],5:[[6,30],[19,0]],6:[[6,30],[19,0]],0:[[7,0],[13,0]]};
var SP={'2026-12-25':null,'2026-12-26':null,'2026-12-27':null,'2026-12-28':[[6,30],[19,0]],'2026-12-29':[[6,30],[19,0]],'2026-12-30':[[6,30],[17,30]],'2026-12-31':[[7,0],[16,0]],'2027-1-1':null,'2027-1-2':null,'2027-1-3':null};
function key(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function slot(d){var k=key(d);return Object.prototype.hasOwnProperty.call(SP,k)?SP[k]:H[d.getDay()]}
function fmt(h,m){return h+' h'+(m?' '+(m<10?'0':'')+m:'')}
var J=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function nextOpen(from){var t=new Date(from);for(var i=1;i<10;i++){t.setDate(t.getDate()+1);var s=slot(t);if(s)return{d:new Date(t),s:s,i:i}}return null}
function status(){
  var now=new Date(),s=slot(now),min=now.getHours()*60+now.getMinutes(),el=$('#status'),txt;
  if(s&&min>=s[0][0]*60+s[0][1]&&min<s[1][0]*60+s[1][1]){el.className='status open';txt='Ouvert, jusqu\u2019à '+fmt(s[1][0],s[1][1])}
  else{
    el.className='status closed';
    if(s&&min<s[0][0]*60+s[0][1])txt='Fermé, ouvre à '+fmt(s[0][0],s[0][1]);
    else{var n=nextOpen(now);txt=n?('Fermé, réouverture '+(n.i===1?'demain':J[n.d.getDay()]+' '+n.d.getDate())+' à '+fmt(n.s[0][0],n.s[0][1])):'Fermé'}
  }
  el.querySelector('span').textContent=txt;
  var row=document.querySelector('#tab tr[data-d="'+now.getDay()+'"]');if(row)row.classList.add('today');
}
status();setInterval(status,60000);

/* ---------- En-tête ---------- */
var top=$('#top'),show=$('#vitrine');
function hd(){top.classList.toggle('solid',scrollY>show.offsetHeight-innerHeight*1.2)}

/* ---------- Vitrine : un produit par palier de défilement ---------- */
var D=JSON.parse($('#items').textContent),pin=$('#pin'),word=$('#word'),
    ph=[].slice.call(document.querySelectorAll('#media .ph')),rb=[].slice.call(document.querySelectorAll('#rail button')),cur=0;
function p2(n){return (n<10?'0':'')+n}
function anim(e){e.classList.remove('swap');void e.offsetWidth;e.classList.add('swap')}
function setI(i){
  if(i===cur)return;cur=i;var d=D[i];
  ph.forEach(function(im,k){im.classList.toggle('on',k===i)});
  pin.style.setProperty('--a',d.a);word.textContent=d.w;
  $('#sn').textContent=p2(i+1);$('#sc').textContent=d.c;
  $('#sname').innerHTML=d.n1+' <em>'+d.n2+'</em>';$('#sdesc').textContent=d.f;$('#sp').textContent=d.p;
  ['#sname','#sdesc','#sp'].forEach(function(s){anim($(s))});anim(word);
  rb.forEach(function(b,k){b.classList.toggle('on',k===i)});
}
function onShow(){
  var r=show.getBoundingClientRect(),span=show.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/span)),f=p*D.length,i=Math.min(D.length-1,Math.floor(f));
  setI(i);
  if(!reduce){var k=f-i;word.style.setProperty('--gx',((.3-k)*12).toFixed(2)+'vw');ph[i].style.setProperty('--z',(1.02+k*.08).toFixed(3))}
}
rb.forEach(function(b,k){b.addEventListener('click',function(){var span=show.offsetHeight-innerHeight;scrollTo({top:show.offsetTop+span*(k+.5)/D.length,behavior:reduce?'auto':'smooth'})})});
if(rb[0])rb[0].classList.add('on');
ph.forEach(function(im,k){if(k>0){var i=new Image();i.src=im.src}});

/* ---------- Récit mot par mot ---------- */
var story=$('#story'),parts=[];
[].slice.call(story.childNodes).forEach(function(n){
  if(n.nodeType===3){var fr=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){fr.appendChild(document.createTextNode(t));return}var sp=document.createElement('span');sp.className='w';sp.textContent=t;fr.appendChild(sp);parts.push(sp)});n.parentNode.replaceChild(fr,n)}
  else parts.push(n);
});
function onStory(){var r=story.getBoundingClientRect(),p=Math.min(1,Math.max(0,(innerHeight*.8-r.top)/(r.height+innerHeight*.2))),n=reduce?parts.length:Math.round(p*parts.length);parts.forEach(function(e,k){e.classList.toggle('lit',k<n)})}

/* ---------- Façade : léger parallaxe ---------- */
var fbg=$('.fbg'),fimg=$('#fbg'),fl=[].slice.call(document.querySelectorAll('.fl'));
function onFbg(){if(reduce)return;var r=fbg.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var p=(r.top+r.height/2-innerHeight/2)/innerHeight;fimg.style.setProperty('--py',(p*-60).toFixed(1)+'px');fl.forEach(function(e,k){e.style.setProperty('--fy',(p*(90+k*50)).toFixed(1)+'px')})}

/* ---------- Commande (démonstration, rien n'est envoyé) ---------- */
var form=$('#form'),di=$('#d'),ok=$('#ok');
function iso(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
var t0=new Date();t0.setDate(t0.getDate()+2);di.min=iso(t0);
di.addEventListener('change',function(){var v=di.value.split('-'),d=new Date(+v[0],+v[1]-1,+v[2]);di.setCustomValidity(slot(d)?'':'La boulangerie est fermée ce jour-là.')});
form.addEventListener('submit',function(e){
  e.preventDefault();
  if(form.website.value)return;
  if(!form.checkValidity()){form.reportValidity();return}
  var v=di.value.split('-'),d=new Date(+v[0],+v[1]-1,+v[2]),s=slot(d);
  ok.textContent='Démonstration : votre demande ('+form.g.value+', '+form.n.value+' personnes) serait transmise à la boulangerie, pour un retrait le '+J[d.getDay()]+' '+d.getDate()+' à partir de '+fmt(s[0][0],s[0][1])+'. Rien n\u2019a été envoyé.';
});

var tk=0;function sc(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;onShow();onStory();onFbg();hd()})}
addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);sc();
})();

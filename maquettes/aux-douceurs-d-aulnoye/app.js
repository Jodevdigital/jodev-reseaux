(function(){
'use strict';
var sec=document.getElementById('buffet'),L=sec.querySelectorAll('.layer'),S=document.querySelectorAll('#steps li'),bar=document.getElementById('bar'),cur=-1,tick=false;
function upd(){tick=false;var r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/tot));
  /* 3 temps : le 2e et le 3e s'ouvrent en iris depuis le centre du plat */
  var a=Math.min(1,Math.max(0,(p-.22)/.2)),b=Math.min(1,Math.max(0,(p-.6)/.2));
  L[1].style.setProperty('--r',(a*a*(3-2*a)*150)+'%');L[2].style.setProperty('--r',(b*b*(3-2*b)*150)+'%');
  var i=p<.32?0:p<.7?1:2;if(i!==cur){cur=i;S.forEach(function(s,k){s.classList.toggle('on',k===i)})}
  bar.style.width=(p*100)+'%'}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd();
var f=document.getElementById('form'),dt=document.getElementById('dt'),n=document.getElementById('note');
var t=new Date();t.setDate(t.getDate()+3);dt.min=t.toISOString().slice(0,10);
f.addEventListener('submit',function(e){e.preventDefault();
  if(!f.checkValidity()){n.className='note';n.textContent='Merci de remplir la date, le nombre de personnes, votre nom et votre téléphone.';return}
  var ty=f.querySelector('input[name=t]:checked').value,d=new Date(dt.value+'T12:00');
  n.className='note ok';n.textContent='Démonstration : votre demande « '+ty+' » pour '+document.getElementById('nb').value+' personnes le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+' serait envoyée au traiteur, qui vous rappelle.'});
})();

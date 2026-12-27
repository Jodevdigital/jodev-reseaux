(function(){
'use strict';
var sec=document.getElementById('buffet'),tr=document.getElementById('track'),bar=document.getElementById('bbar'),bn=document.getElementById('bn'),nm=document.getElementById('bname'),F=tr.children,cur=-1,tk=false;
function upd(){tk=false;var r=sec.getBoundingClientRect(),tot=sec.offsetHeight-innerHeight,p=Math.min(1,Math.max(0,-r.top/tot)),max=tr.scrollWidth-innerWidth;
  /* on avance le long de la table : le défilement vertical fait glisser le buffet */
  tr.style.transform='translate3d('+(-p*Math.max(0,max))+'px,0,0)';bar.style.width=(p*100)+'%';
  var c=innerWidth/2,best=0,bd=1e9;for(var i=0;i<F.length;i++){var b=F[i].getBoundingClientRect(),d=Math.abs(b.left+b.width/2-c);if(d<bd){bd=d;best=i}}
  if(best!==cur){cur=best;bn.textContent=String(best+1).padStart(2,'0');nm.textContent=F[best].querySelector('b').textContent}}
addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd();
var f=document.getElementById('form'),dt=document.getElementById('dt'),n=document.getElementById('note');
var t=new Date();t.setDate(t.getDate()+3);dt.min=t.toISOString().slice(0,10);
f.addEventListener('submit',function(e){e.preventDefault();
  if(!f.checkValidity()){n.className='note';n.textContent='Merci de remplir la date, le nombre de personnes, votre nom et votre téléphone.';return}
  var ty=f.querySelector('input[name=t]:checked').value,d=new Date(dt.value+'T12:00');
  n.className='note ok';n.textContent='Démonstration : votre demande « '+ty+' » pour '+document.getElementById('nb').value+' personnes le '+d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})+' serait envoyée au traiteur.'});
})();

(function(){
'use strict';
var reduit=matchMedia('(prefers-reduced-motion: reduce)').matches;
var tete=document.getElementById('tete');
addEventListener('scroll',function(){tete.classList.toggle('plein',scrollY>40)},{passive:true});

/* ---------- 1. Le souvenir : la photo noir et blanc reprend ses couleurs sous le pinceau ---------- */
var heros=document.getElementById('heros'),toile=document.getElementById('toile'),ctx=toile.getContext('2d');
var masque=document.createElement('canvas'),mctx=masque.getContext('2d');
var couleur=document.createElement('canvas'),cctx=couleur.getContext('2d');
var gris=document.createElement('canvas'),gctx=gris.getContext('2d');
var pinceau=document.getElementById('pinceau'),jauge=document.getElementById('jauge');
var img=new Image(),pret=false,sale=true,dpr=1,W=0,H=0,cadre=null,fini=false,dernier=null;
var mobile=matchMedia('(max-width:760px)').matches;
img.src=mobile?'photos/hero-m.webp':'photos/hero.webp';
img.onload=function(){pret=true;taille();indiceAuto()};
function taille(){
  dpr=Math.min(devicePixelRatio||1,2);
  W=heros.clientWidth;H=heros.clientHeight;
  [toile,masque,couleur,gris].forEach(function(c){c.width=W*dpr;c.height=H*dpr});
  // cadrage "cover", centré un peu plus haut pour garder les visages
  var r=Math.max(W/img.width,H/img.height),w=img.width*r,h=img.height*r;
  cadre=[(W-w)/2,(H-h)*0.35,w,h];
  gctx.setTransform(dpr,0,0,dpr,0,0);
  gctx.filter='grayscale(1) contrast(1.22) brightness(.8)';
  gctx.drawImage(img,cadre[0],cadre[1],cadre[2],cadre[3]);gctx.filter='none';
  mctx.setTransform(dpr,0,0,dpr,0,0);
  if(fini){mctx.fillStyle='#000';mctx.fillRect(0,0,W,H)}
  sale=true;
}
addEventListener('resize',function(){if(pret){mobile=matchMedia('(max-width:760px)').matches;taille()}});
function touche(x,y,r,force){
  var g=mctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(0,0,0,'+force+')');g.addColorStop(.55,'rgba(0,0,0,'+force*0.55+')');g.addColorStop(1,'rgba(0,0,0,0)');
  mctx.fillStyle=g;mctx.beginPath();mctx.arc(x,y,r,0,7);mctx.fill();sale=true;
}
function trait(x,y){
  var r=Math.max(70,Math.min(W,H)*0.11);
  if(dernier){var dx=x-dernier[0],dy=y-dernier[1],d=Math.hypot(dx,dy),n=Math.ceil(d/(r*.25));
    for(var i=1;i<=n;i++)touche(dernier[0]+dx*i/n,dernier[1]+dy*i/n,r,.4)}
  else touche(x,y,r,.5);
  dernier=[x,y];
}
function rendu(){
  if(pret&&sale){
    sale=false;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,toile.width,toile.height);
    ctx.drawImage(gris,0,0);
    cctx.setTransform(1,0,0,1,0,0);cctx.globalCompositeOperation='source-over';cctx.clearRect(0,0,couleur.width,couleur.height);
    cctx.setTransform(dpr,0,0,dpr,0,0);cctx.drawImage(img,cadre[0],cadre[1],cadre[2],cadre[3]);
    cctx.setTransform(1,0,0,1,0,0);cctx.globalCompositeOperation='destination-in';cctx.drawImage(masque,0,0);
    ctx.drawImage(couleur,0,0);
  }
  requestAnimationFrame(rendu);
}
requestAnimationFrame(rendu);
function mesure(){ // part de la photo déjà en couleur
  var w=40,h=Math.round(40*H/W),t=document.createElement('canvas');t.width=w;t.height=h;
  var c=t.getContext('2d');c.drawImage(masque,0,0,w,h);var d=c.getImageData(0,0,w,h).data,s=0;
  for(var i=3;i<d.length;i+=4)s+=d[i];var p=s/(255*w*h);
  jauge.style.width=Math.min(100,p*100/0.6)+'%';
  if(p>0.6&&!fini)toutReveler();
}
var mesureT=null;
function bouge(e){
  var b=toile.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  pinceau.style.transform='translate('+x+'px,'+y+'px)';
  if(fini)return;trait(x,y);
  clearTimeout(mesureT);mesureT=setTimeout(mesure,120);
}
toile.addEventListener('pointermove',bouge);
toile.addEventListener('pointerdown',function(e){dernier=null;bouge(e)});
toile.addEventListener('pointerleave',function(){dernier=null});
function toutReveler(){
  if(fini)return;fini=true;var t0=performance.now();
  document.getElementById('indice-txt').textContent='Votre souvenir, en couleur.';
  jauge.style.width='100%';
  (function fondu(t){var k=Math.min(1,(t-t0)/900);mctx.fillStyle='rgba(0,0,0,'+(0.08+k*0.25)+')';mctx.fillRect(0,0,W,H);sale=true;if(k<1)requestAnimationFrame(fondu);else{mctx.fillStyle='#000';mctx.fillRect(0,0,W,H)}})(t0);
}
document.getElementById('tout').addEventListener('click',toutReveler);
function indiceAuto(){ // un seul geste lent pour montrer l'effet, sur la vraie photo
  if(reduit){toutReveler();return}
  var t0=performance.now(),d=1500;
  if(mobile)document.getElementById('indice-txt').textContent='Faites défiler ou touchez la photo : votre jour reprend ses couleurs.';
  (function pas(t){var k=Math.min(1,(t-t0)/d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    var x=W*(0.25+0.6*e),y=H*(0.62-0.2*Math.sin(e*Math.PI));trait(x,y);if(k<1)requestAnimationFrame(pas);else{dernier=null;mesure()}})(t0);
}
// sur téléphone, le défilement continue de colorer la photo
if(mobile){addEventListener('scroll',function(){if(fini||!pret)return;var k=Math.min(1,scrollY/(H*0.5));
  var x=W*(0.15+0.7*((k*3)%1)),y=H*(0.25+0.5*k);trait(x,y);clearTimeout(mesureT);mesureT=setTimeout(mesure,150);
  if(k>=1)toutReveler()},{passive:true})}

/* ---------- 2. Noël : compte à rebours réel ---------- */
(function(){var n=new Date(),a=n.getFullYear(),noel=new Date(a,11,25);if(n>noel)noel=new Date(a+1,11,25);
  document.getElementById('j').textContent=Math.ceil((noel-n)/864e5)})();

/* ---------- 3. Le cortège : défilement horizontal piloté par le scroll ---------- */
var piste=document.getElementById('piste'),ruban=document.getElementById('ruban'),compteur=document.getElementById('compteur');
var romains=['I','II','III','IV','V','VI'];
function cortege(){
  if(matchMedia('(max-width:860px)').matches)return;
  var b=piste.getBoundingClientRect(),total=piste.offsetHeight-innerHeight,k=Math.min(1,Math.max(0,-b.top/total));
  var depl=ruban.scrollWidth-innerWidth;ruban.style.transform='translate3d('+(-k*depl)+'px,0,0)';
  compteur.textContent=romains[Math.min(5,Math.round(k*5))]+' / VI';
  // léger travelling dans chaque cadre, comme une caméra qui suit la calèche
  figs.forEach(function(f){var r=f.getBoundingClientRect(),c=(r.left+r.width/2-innerWidth/2)/innerWidth;f.firstElementChild.style.transform='scale(1.1) translate3d('+(-c*4)+'%,0,0)'});
}
var figs=[].slice.call(ruban.querySelectorAll('figure'));
addEventListener('scroll',cortege,{passive:true});addEventListener('resize',cortege);cortege();

/* ---------- 4. Le carton d'arrivée ---------- */
var P={
  mariee:{t:"Arrivée de la mariée",ph:'hero-m',l:"à cheval, menée à pied"},
  caleche:{t:"La calèche des mariés",ph:'caleche-maries',l:"de la mairie à la salle"},
  cavalier:{t:"Le cavalier d'honneur",ph:'cavalier',l:"en tenue de cérémonie"},
  shooting:{t:"Séance photo",ph:'shooting',l:"avec le frison noir"},
  noel:{t:"La calèche du Père Noël",ph:'parade',l:"pour la parade de Noël"},
  defile:{t:"Défilé et fête",ph:'parade-2',l:"carnaval, fête de village"}
};
// communes (coordonnées réelles), distance route ≈ 1,25 × vol d'oiseau depuis Caudry
var C=[['Caudry',50.1256,3.4128],['Cambrai',50.1760,3.2350],['Le Cateau-Cambrésis',50.1036,3.5414],['Solesmes',50.1847,3.4994],['Bertry',50.0878,3.4433],['Beauvois-en-Cambrésis',50.1394,3.3800],['Avesnes-les-Aubert',50.1975,3.3797],['Clary',50.0786,3.3989],['Walincourt-Selvigny',50.0614,3.3383],['Viesly',50.1533,3.4672],['Neuvilly',50.1428,3.5197],['Busigny',50.0350,3.4769],['Masnières',50.1150,3.2083],['Iwuy',50.2347,3.3214],['Le Quesnoy',50.2478,3.6383],['Valenciennes',50.3570,3.5235],['Douai',50.3714,3.0800],['Saint-Quentin',49.8465,3.2876],['Maubeuge',50.2775,3.9727],['Arras',50.2910,2.7775],['Lille',50.6292,3.0573],['Amiens',49.8941,2.2958]];
var sel=document.getElementById('commune');
C.forEach(function(c,i){var o=document.createElement('option');o.value=i;o.textContent=c[0];sel.appendChild(o)});sel.value=1;
function km(a,b){var R=6371,r=Math.PI/180,dl=(b[1]-a[1])*r,dg=(b[2]-a[2])*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dg/2)*Math.sin(dg/2);return 2*R*Math.asin(Math.sqrt(x))}
var photoBox=document.getElementById('carton-photo'),imgs={};
Object.keys(P).forEach(function(k){var i=new Image();i.src='photos/'+P[k].ph+'-800.webp';i.alt='';photoBox.appendChild(i);imgs[k]=i});
var dateIn=document.getElementById('date');
var auj=new Date();dateIn.min=auj.toISOString().slice(0,10);
var form=document.getElementById('form');
function maj(){
  var k=form.p.value,p=P[k];
  Object.keys(imgs).forEach(function(x){imgs[x].classList.toggle('vu',x===k)});
  document.getElementById('c-titre').textContent=p.t;
  var c=C[+sel.value],d=Math.round(km(C[0],c)*1.25),t=document.getElementById('trajet');
  t.innerHTML=+sel.value===0?'<b>À Caudry</b> : pas de trajet, le cheval arrive frais.':'<b>'+c[0]+'</b> : environ <b>'+d+' km</b> par la route depuis Caudry, soit '+(d<35?'un trajet court en van.':d<80?'un trajet en van d\'environ '+Math.round(d/60*60/5)*5+' minutes.':'un déplacement dans la région, à prévoir ensemble.');
  var txt=p.l+', à '+c[0];
  if(dateIn.value){var dt=new Date(dateIn.value+'T12:00');txt='Le '+dt.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+', '+txt;
    if(k==='noel'&&dt.getMonth()!==11&&dt.getMonth()!==0)txt+=' (hors saison de Noël ?)';}
  else txt=txt.charAt(0).toUpperCase()+txt.slice(1);
  document.getElementById('c-ligne').textContent=txt;
  var n=document.getElementById('nom').value.trim();
  document.getElementById('c-noms').textContent=n||'Vos prénoms';
}
form.addEventListener('input',maj);form.addEventListener('change',maj);maj();
document.querySelectorAll('[data-presta]').forEach(function(a){a.addEventListener('click',function(){var r=form.querySelector('input[value="'+a.dataset.presta+'"]');if(r){r.checked=true;maj()}})});
form.addEventListener('submit',function(e){e.preventDefault();if(form.site.value)return;document.getElementById('demo').classList.add('vu')});
})();

(function(){
'use strict';
var $=function(s){return document.querySelector(s)};

/* ---------- Horaires (Google) ---------- */
var JOURS=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
var H={0:[],1:[[600,780],[840,1140]],2:[],3:[[600,780],[840,1140]],4:[[600,780],[840,1170]],5:[[600,780],[840,1170]],6:[[540,720],[780,1080]]};
function hm(m){var h=Math.floor(m/60),mm=m%60;return h+'h'+(mm?String(mm).padStart(2,'0'):'')}
function txt(d){return H[d].length?H[d].map(function(r){return hm(r[0])+'\u2013'+hm(r[1])}).join(' · '):'Fermé'}
function paris(){var p=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());var o={};p.forEach(function(x){o[x.type]=x.value});var wd=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday);return{d:wd<0?new Date().getDay():wd,m:(+o.hour)*60+(+o.minute)}}
(function(){
  var n=paris(),tb=$('#hours'),order=[1,2,3,4,5,6,0];
  order.forEach(function(d){var tr=document.createElement('tr');if(d===n.d)tr.className='now';tr.innerHTML='<td>'+JOURS[d]+'</td><td>'+txt(d)+'</td>';tb.appendChild(tr)});
  var st=$('#status'),s=st.querySelector('span'),open=H[n.d].some(function(r){return n.m>=r[0]&&n.m<r[1]});
  if(open){var r=H[n.d].filter(function(r){return n.m>=r[0]&&n.m<r[1]})[0];st.classList.add('open');s.textContent='Ouvert, jusqu\u2019\u00e0 '+hm(r[1])}
  else{var next=H[n.d].filter(function(r){return r[0]>n.m})[0];
    if(next)s.textContent='Ferm\u00e9, r\u00e9ouvre \u00e0 '+hm(next[0]);
    else{for(var k=1;k<8;k++){var d=(n.d+k)%7;if(H[d].length){s.textContent='Ferm\u00e9, r\u00e9ouvre '+(k===1?'demain':JOURS[d].toLowerCase())+' \u00e0 '+hm(H[d][0][0]);break}}}}
})();

/* ---------- Nuancier ---------- */
var NA='Nails art, d\u00e9co (french, paillettes, effets\u2026)';
var SETS=[
 {id:'u063',n:'Blanc lait, french paillet\u00e9e or',m:'Ongles courts \u00b7 finition brillante',l:[['Pose de vernis semi permanent','30 \u20ac'],['French','1 \u20ac / ongle'],['Incrustation paillette','0,50 \u20ac / ongle']]},
 {id:'u065',n:'Noir laqu\u00e9',m:'Ongles courts \u00b7 carr\u00e9 arrondi',l:[['Pose de vernis semi permanent','30 \u20ac'],['Gainage ongle court','35 \u20ac']]},
 {id:'u067',n:'Bordeaux nacr\u00e9',m:'Ongles longs \u00b7 carr\u00e9',l:[['Gainage ongle long','37 \u20ac'],['Effet (sir\u00e8ne, perle, nacre\u2026)','0,50 \u20ac / ongle']]},
 {id:'u068',n:'Gris perle',m:'Ongles longs \u00b7 carr\u00e9',l:[['Gainage ongle long','37 \u20ac'],['Pose gel X (pose am\u00e9ricaine)','40 \u20ac']]},
 {id:'u075',n:'Rouge de No\u00ebl et petit renne',m:'Longueur moyenne \u00b7 nail art',l:[['Pose de vernis semi permanent + renfort','32 \u20ac'],[NA,'d\u00e8s 0,50 \u20ac / ongle']]},
 {id:'u076',n:'Rouge et paillettes argent',m:'Longueur moyenne \u00b7 accent paillet\u00e9',l:[['Pose de vernis semi permanent','30 \u20ac'],['Incrustation paillette','0,50 \u20ac / ongle']]},
 {id:'u077',n:'Noir, nude et nacre',m:'Ongles courts \u00b7 mix de teintes',l:[['Gainage ongle court','35 \u20ac'],['Effet (sir\u00e8ne, perle, nacre\u2026)','0,50 \u20ac / ongle']]},
 {id:'u078',n:'Noir et nude scintillant',m:'Longueur moyenne \u00b7 amande douce',l:[['Pose de vernis semi permanent','30 \u20ac'],['Incrustation paillette','0,50 \u20ac / ongle']]},
 {id:'u080',n:'Prune et french paillet\u00e9e',m:'Ongles longs \u00b7 carr\u00e9',l:[['Gainage ongle long','37 \u20ac'],['French','1 \u20ac / ongle']]},
 {id:'u081',n:'Bordeaux et french ros\u00e9e',m:'Ongles longs \u00b7 carr\u00e9',l:[['Gainage ongle long','37 \u20ac'],['French','1 \u20ac / ongle'],['Incrustation paillette','0,50 \u20ac / ongle']]},
 {id:'u082',n:'Bordeaux amande',m:'Ongles longs \u00b7 amande',l:[['Gainage ongle long','37 \u20ac'],['Pose chablon (long / extra long)','55 \u20ac / 65 \u20ac']]},
 {id:'u083',n:'Vert de gris',m:'Longueur moyenne \u00b7 amande',l:[['Pose de vernis semi permanent','30 \u20ac'],['Gainage ongle court','35 \u20ac']]}
];
var fan=$('#fan'),blades=[],N=SETS.length,pos=0,target=0,cur=-1,raf=0;
SETS.forEach(function(s,i){
  var b=document.createElement('div');b.className='blade';b.setAttribute('role','option');b.setAttribute('aria-label',s.n);
  b.innerHTML='<img src="img/fan/'+s.id+'.webp" alt="" width="300" height="465"'+(i>5?' loading="lazy"':'')+'>';
  b.addEventListener('click',function(){if(!moved){var d=i-pos;d=((d%N)+N+N/2)%N-N/2;target=Math.round(pos+d);go()}});
  fan.appendChild(b);blades.push(b);
});
var pv=document.createElement('div');pv.className='pivot';fan.appendChild(pv);
function step(){return innerWidth<900?10:9}
function lift(){return innerWidth<900?20:30}
function draw(){
  var st=step(),L=lift();
  blades.forEach(function(b,i){
    var d=i-pos;d=((d%N)+N+N/2)%N-N/2;var a=d*st,ad=Math.abs(d),up=L*Math.max(0,1-ad);
    b.style.transform='rotate('+a.toFixed(2)+'deg) translateY('+(-up).toFixed(1)+'px)';
    b.style.zIndex=String(100-Math.round(ad*4));
    b.style.opacity=ad>5.4?'0':'1';b.style.pointerEvents=ad>5.4?'none':'';
    b.classList.toggle('dim',ad>.5);
    b.setAttribute('aria-selected',ad<.5?'true':'false');
  });
  var k=((Math.round(pos)%N)+N)%N;if(k!==cur)show(k);
}
function tick(){pos+=(target-pos)*.16;if(Math.abs(target-pos)<.002)pos=target;draw();if(pos!==target||drag)raf=requestAnimationFrame(tick);else raf=0}
function go(){if(!raf)raf=requestAnimationFrame(tick)}
var A=$('#poseA'),B=$('#poseB'),front=A;
function show(k){
  cur=k;var s=SETS[k];
  $('#count').textContent=String(k+1).padStart(2,'0')+' / '+N;
  $('#poseN').textContent=s.n;$('#poseM').textContent=s.m;
  $('#poseL').innerHTML=s.l.map(function(r){return '<li><span>'+r[0]+'</span><b>'+r[1]+'</b></li>'}).join('');
  var back=front===A?B:A;back.style.opacity='0';
  back.onload=function(){back.style.opacity='1';front.style.opacity='0';front=back};
  back.alt='Pose compl\u00e8te : '+s.n+', r\u00e9alis\u00e9e \u00e0 l\u2019institut';
  back.src='img/set/'+s.id+'.webp';
  $('#poseR').dataset.k=k;
}
A.style.opacity='0';B.style.opacity='0';
var drag=false,moved=false,x0=0,p0=0;
fan.addEventListener('pointerdown',function(e){drag=true;moved=false;x0=e.clientX;p0=pos;fan.classList.add('drag')});
addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-x0;if(Math.abs(dx)>6)moved=true;if(!moved)return;target=p0-dx/(innerWidth<900?44:62);pos=target;draw()});
addEventListener('pointerup',function(){if(!drag)return;drag=false;fan.classList.remove('drag');if(moved){target=Math.round(target);go();setTimeout(function(){moved=false},0)}});
fan.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){target=Math.round(target)+1;go();e.preventDefault()}if(e.key==='ArrowLeft'){target=Math.round(target)-1;go();e.preventDefault()}});
$('#next').onclick=function(){target=Math.round(target)+1;go()};
$('#prev').onclick=function(){target=Math.round(target)-1;go()};
addEventListener('resize',draw);
draw();

/* ---------- Carte ---------- */
var C={
 mimines:{t:'Mimines',g:[['Onglerie',"Mimines",[
  ['Manucure russe \u00e0 sec','20 \u20ac','Bol de trempage, soin des ongles, huile cuticules, cr\u00e8me mains, vernis transparent'],
  ['Manucure spa','35 \u20ac','Bol de trempage, soin des ongles, gommage, masque, modelage des mains, huile cuticules, cr\u00e8me de finition'],
  ['Pose de vernis classique','7 \u20ac'],['Pose de vernis semi permanent','30 \u20ac'],['Pose de vernis semi permanent + renfort','32 \u20ac'],
  ['Gainage ongle court','35 \u20ac'],['Remplissage gainage ongle court','30 \u20ac'],['Gainage ongle long','37 \u20ac'],['Remplissage gainage ongle long','32 \u20ac'],
  ['Pose chablon (max taille 2)','50 \u20ac'],['Remplissage chablon (max taille 2)','45 \u20ac'],['Pose chablon (long / extra long)','55 \u20ac / 65 \u20ac'],['Remplissage chablon (long / extra long)','50 \u20ac / 60 \u20ac'],
  ['Pose gel X (pose am\u00e9ricaine)','40 \u20ac'],['D\u00e9pose gel, capsule\u2026 cliente + manucure','10 \u20ac'],['D\u00e9pose gel, capsule\u2026 ext\u00e9rieur + manucure','17 \u20ac'],
  ['D\u00e9pose de vernis semi permanent + manucure','7 \u20ac'],['D\u00e9pose de vernis semi permanent + manucure (pose ext\u00e9rieur)','14 \u20ac']]]]},
 petons:{t:'Petons',g:[['Onglerie','Petons',[
  ['P\u00e9di russe \u00e0 sec','25 \u20ac','Bain de pied, soin des ongles, huile cuticules, cr\u00e8me pieds, vernis transparent'],
  ['P\u00e9di russe spa','45 \u20ac','Bain de pied, soin des ongles, gommage, masque, modelage des pieds, huile cuticules, beurre de karit\u00e9'],
  ['P\u00e9di russe traitement callosit\u00e9','55 \u20ac','Soin des ongles, soin des callosit\u00e9s, modelage, huile cuticules, beurre de karit\u00e9'],
  ['Pose de vernis semi permanent','30 \u20ac'],['Rallongement ongle hallux','35 \u20ac'],['Pose de vernis classique','7 \u20ac'],
  ['Forfait p\u00e9di russe + vernis semi permanent','65 \u20ac'],['Forfait p\u00e9di russe callosit\u00e9 + vernis semi permanent','75 \u20ac'],
  ['D\u00e9pose + p\u00e9di russe \u00e0 sec (cliente)','7 \u20ac'],['D\u00e9pose + p\u00e9di russe \u00e0 sec (pose ext\u00e9rieur)','10 \u20ac']]]]},
 deco:{t:'Nail art',g:[['Nails art, d\u00e9co\u2026','',[
  ['Baby boomer','1 \u20ac / ongle'],['French','1 \u20ac / ongle'],['Incrustation paillette','0,50 \u20ac / ongle'],['Baby color','1 \u20ac / ongle'],['Strass','0,50 \u20ac / ongle'],['Effet (sir\u00e8ne, perle, nacre\u2026)','0,50 \u20ac / ongle'],['Stickers','0,50 \u20ac / ongle']]]]},
 regard:{t:'Regard',g:[['Regard','',[
  ['Coloration sourcils','12 \u20ac'],['Coloration cils','15 \u20ac'],['Forfait coloration + sourcils','23 \u20ac'],['Rehaussement classique','32 \u20ac'],['Rehaussement + coloration','45 \u20ac'],['Forfait rehaussement + coloration + soin','55 \u20ac'],['Brow lift','45 \u20ac'],['Brow lift + coloration','55 \u20ac'],
  ['Extension de cils \u00e0 cils \u00ab pose compl\u00e8te \u00bb','50 \u20ac'],['Remplissage cils \u00e0 cils \u00ab 2 semaines \u00bb','20 \u20ac'],['Remplissage cils \u00e0 cils \u00ab 3 semaines \u00bb','35 \u20ac'],
  ['Extension de cils mixte \u00ab pose compl\u00e8te \u00bb','55 \u20ac'],['Remplissage mixte \u00ab 2 semaines \u00bb','25 \u20ac'],['Remplissage mixte \u00ab 3 semaines \u00bb','40 \u20ac'],
  ['Extension de cils volume russe \u00ab pose compl\u00e8te \u00bb','65 \u20ac'],['Remplissage volume russe \u00ab 2 semaines \u00bb','35 \u20ac'],['Remplissage volume russe \u00ab 3 semaines \u00bb','50 \u20ac'],
  ['D\u00e9pose de cils cliente','7 \u20ac'],['D\u00e9pose de cils ext\u00e9rieur','13 \u20ac']]],
  ['Maquillage permanent','Consultation obligatoire 30 minutes gratuite',[
  ['Sourcils (technique powder brow) + retouche (6 \u00e0 8 semaines)','250 \u20ac'],['Entretien sourcils moins de 18 mois','100 \u20ac'],['Entretien sourcils plus de 18 mois','140 \u20ac'],
  ['Candy lips + retouche (6 \u00e0 8 semaines)','270 \u20ac'],['Entretien candy lips moins de 18 mois','140 \u20ac'],['Entretien candy lips plus de 18 mois','180 \u20ac']]]]},
 femme:{t:'\u00c9pilations femme',g:[
  ['\u00c9pilations visage femme','',[['Sourcils lignes inf\u00e9rieures','10 \u20ac'],['Sourcils complets (lignes inf\u00e9rieures & sup\u00e9rieures)','13 \u20ac'],['Moustache','6 \u20ac'],['Nez','6 \u20ac'],['Joues','7 \u20ac'],['Menton','7 \u20ac']]],
  ['\u00c9pilations corps femme','',[['Aisselles','10 \u20ac'],['Bras','14 \u20ac'],['Demi-jambes','14 \u20ac'],['Jambes compl\u00e8tes','24 \u20ac'],['Cuisses','12 \u20ac'],['Fesses','10 \u20ac'],['Maillot simple','14 \u20ac'],['Maillot \u00e9chancr\u00e9','20 \u20ac'],['Maillot int\u00e9gral + sillon interfessier','28 \u20ac']]],
  ['\u00c9pilations au fil','',[['Sourcils lignes inf\u00e9rieures','13 \u20ac'],['Sourcils complets (lignes inf\u00e9rieures & sup\u00e9rieures)','16 \u20ac'],['Moustache','9 \u20ac'],['Joues','10 \u20ac'],['Menton','10 \u20ac']]]]},
 homme:{t:'\u00c9pilations homme',g:[
  ['\u00c9pilations visage homme','',[['Sourcils lignes inf\u00e9rieures','11 \u20ac'],['Sourcils complets (lignes inf\u00e9rieures & sup\u00e9rieures)','14 \u20ac'],['Nez','7 \u20ac'],['Oreilles','7 \u20ac'],['Pommettes','8 \u20ac']]],
  ['\u00c9pilations corps homme','',[['Aisselles','12 \u20ac'],['Dos','22 \u20ac'],['\u00c9paules','14 \u20ac'],['Torse','22 \u20ac'],['Jambes compl\u00e8tes','26 \u20ac']]]]}
};
var tabs=$('#tabs'),list=$('#list'),keys=Object.keys(C);
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function openTab(k){
  [].forEach.call(tabs.children,function(b){b.setAttribute('aria-selected',b.dataset.k===k?'true':'false')});
  list.innerHTML=C[k].g.map(function(g){return '<h4>'+esc(g[0])+(g[1]?'<em>'+esc(g[1])+'</em>':'')+'</h4>'+g[2].map(function(r){return '<div class="row"><span>'+esc(r[0])+(r[2]?'<small>'+esc(r[2])+'</small>':'')+'</span><b>'+r[1]+'</b></div>'}).join('')}).join('');
}
keys.forEach(function(k){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.k=k;b.textContent=C[k].t;b.onclick=function(){openTab(k)};tabs.appendChild(b)});
openTab('mimines');
[].forEach.call(document.querySelectorAll('[data-tab]'),function(a){a.addEventListener('click',function(){openTab(a.dataset.tab)})});

/* ---------- Formulaire (démo) ---------- */
var fP=$('#fP'),fD=$('#fD'),fH=$('#fH');
keys.forEach(function(k){var og=document.createElement('optgroup');og.label=C[k].t;C[k].g.forEach(function(g){g[2].forEach(function(r){var o=document.createElement('option');o.textContent=r[0]+' \u2014 '+r[1];og.appendChild(o)})});fP.appendChild(og)});
var o0=document.createElement('option');o0.textContent='Choisir une prestation';o0.value='';o0.selected=true;fP.insertBefore(o0,fP.firstChild);
(function(){var now=new Date(),c=0;for(var i=1;c<14&&i<30;i++){var d=new Date(now.getTime()+i*864e5),w=d.getDay();if(!H[w].length)continue;c++;var o=document.createElement('option');o.value=w;o.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});fD.appendChild(o)}})();
function slots(){var w=+fD.value;fH.innerHTML='';H[w].forEach(function(r,i){var o=document.createElement('option');o.textContent=(i===0?'Matin':'Apr\u00e8s-midi')+' ('+hm(r[0])+' \u2013 '+hm(r[1])+')';fH.appendChild(o)})}
fD.onchange=slots;slots();
$('#poseR').addEventListener('click',function(){var s=SETS[+this.dataset.k];if(!s)return;var want=s.l[0][0]+' \u2014 '+s.l[0][1];[].forEach.call(fP.options,function(o){if(o.textContent===want)o.selected=true})});
$('#form').addEventListener('submit',function(e){
  e.preventDefault();var ok=$('#ok');
  if(!fP.value||!$('#fN').value.trim()||$('#fT').value.replace(/\D/g,'').length<10){ok.hidden=false;ok.textContent='Choisissez une prestation et indiquez votre pr\u00e9nom et un num\u00e9ro \u00e0 10 chiffres.';return}
  ok.hidden=false;ok.textContent='Merci '+$('#fN').value.trim()+' ! Demande not\u00e9e pour '+fD.options[fD.selectedIndex].text+', '+fH.value.toLowerCase()+'. Maureen vous rappelle pour confirmer l\u2019heure. (D\u00e9mo : rien n\u2019a \u00e9t\u00e9 envoy\u00e9.)';
});
})();

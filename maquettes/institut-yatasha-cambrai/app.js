(function(){
'use strict';
function hex(h){h=h.trim().replace('#','');return [parseInt(h.substr(0,2),16)/255,parseInt(h.substr(2,2),16)/255,parseInt(h.substr(4,2),16)/255];}

/* ---------- Nuancier : vraie pose, teinte posée sur la photo ---------- */
var cv=document.getElementById('ongles'),sw=document.getElementById('sw'),paln=document.getElementById('pal-n');
var S={a:[0,0,0,0],b:[0,0,0,0],p:1,anim:null,draw:null};
function pick(btn){
  if(btn.classList.contains('on'))return;
  [].forEach.call(sw.children,function(b){b.classList.toggle('on',b===btn);});
  paln.textContent=btn.dataset.n;
  var first=btn===sw.children[0];
  var c=first?[0,0,0,0]:hex(getComputedStyle(btn).getPropertyValue('--c')).concat(1);
  // couleur affichée actuellement devient le départ
  S.a=S.b; S.b=c; S.p=0;
  var t0=performance.now(),dur=1100;
  cancelAnimationFrame(S.anim);
  (function f(now){S.p=Math.min(1,(now-t0)/dur);S.draw&&S.draw();if(S.p<1)S.anim=requestAnimationFrame(f);})(t0);
}
sw.addEventListener('click',function(e){var b=e.target.closest('button');if(b)pick(b);});

(function(){
  var gl=cv.getContext('webgl',{antialias:false});if(!gl)return;
  var vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var fs=['precision highp float;',
  'uniform sampler2D B,M;uniform vec4 ca,cb;uniform float pr;uniform vec2 sc,of;varying vec2 v;',
  'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
  'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
  'vec3 tint(vec3 o,vec4 c){if(c.w<.5)return o;float l=dot(o,vec3(.299,.587,.114));float mx=max(o.r,max(o.g,o.b)),mn=min(o.r,min(o.g,o.b));',
  ' float sa=(mx-mn)/(mx+1e-4);float sp=clamp((l-.70)/.2,0.,1.)*clamp(1.-sa*1.6,0.,1.);',
  ' vec3 b=clamp(c.rgb*pow(l/.6,1.15),0.,1.);return mix(b,max(b,vec3(l*1.05)),sp);}',
  'void main(){vec2 u=v*sc+of;vec3 o=texture2D(B,u).rgb;float m=texture2D(M,u).r;',
  ' float th=(1.-u.y)*.72+u.x*.28+n(u*vec2(60.,9.))*.07;',
  ' float k=smoothstep(th-.025,th+.025,pr*1.25-.12);',
  ' vec3 c=mix(tint(o,ca),tint(o,cb),k);',
  ' gl_FragColor=vec4(mix(o,c,m),1.);}'].join('\n');
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(x));return null;}return x;}
  var a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);if(!a||!b)return;
  var pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  var U={};['B','M','ca','cb','pr','sc','of'].forEach(function(k){U[k]=gl.getUniformLocation(pr,k);});
  var im=[],n=0;['photos/ongles-pose.webp','photos/ongles-masque.png'].forEach(function(s,i){var x=new Image();x.onload=function(){im[i]=x;if(++n===2)go();};x.src=s;});
  function tex(x,u){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,x);
    [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(function(p){gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}
  function size(){
    var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);gl.viewport(0,0,cv.width,cv.height);
    var ia=1080/700,ca=r.width/r.height,sx=1,sy=1;if(ca>ia)sy=ia/ca;else sx=ca/ia;
    var fx=.58,fy=.46; // centre sur les ongles
    var ox=Math.min(1-sx,Math.max(0,fx-sx/2)),oy=Math.min(1-sy,Math.max(0,fy-sy/2));
    gl.uniform2f(U.sc,sx,sy);gl.uniform2f(U.of,ox,oy);S.draw();
  }
  function go(){
    tex(im[0],0);tex(im[1],1);gl.uniform1i(U.B,0);gl.uniform1i(U.M,1);
    S.draw=function(){gl.uniform4fv(U.ca,S.a);gl.uniform4fv(U.cb,S.b);gl.uniform1f(U.pr,S.p);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
    size();addEventListener('resize',size);cv.dataset.pret='1';
  }
})();

/* ---------- La carte ---------- */
var SOINS=[
 {t:'Visage',img:'photos/soin-visage.webp',p:'Des soins adaptés à chaque peau, pour hydrater, éclairer et lisser.',l:['Soin visage sur diagnostic','LPG visage (Endermologie)','Hydragloss lèvres','Taches pigmentaires']},
 {t:'Corps & LPG',img:'photos/res-231.webp',p:'La technologie LPG pour affiner, raffermir et lisser la peau.',l:['CellU M6 Intégral','Cures minceur et fermeté','Soins du corps','Épilations et lumière pulsée']},
 {t:'Le regard',img:'photos/res-180.webp',p:'Cils et sourcils travaillés avec précision, pour un regard qui reste naturel.',l:['Rehaussement de cils à la kératine','Extensions cil à cil et volume russe','Microblading','Coloration des cils']},
 {t:'Ongles',img:'photos/ongles-soin.webp',p:'Gel, semi-permanent, french, babyboomer et nail art, en protégeant l’ongle naturel.',l:['Pose gel','Semi-permanent','Nail art et bijoux','Dépose douce']},
 {t:'Massages & head spa',img:'photos/massage.webp',p:'Un vrai moment pour soi, du dos jusqu’au cuir chevelu.',l:['Massage relaxant','Head spa','Offres bien-être']},
 {t:'Regen X',img:'photos/res-118.webp',p:'Un protocole en plusieurs séances pour stimuler la pousse.',l:['Diagnostic au microscope','Cheveux','Barbe et sourcils']}
];
var menu=document.getElementById('menu'),soin=document.getElementById('soin');
SOINS.forEach(function(s,i){
  var d=document.createElement('div');d.className='cat';
  d.innerHTML='<img src="'+s.img+'" alt="" loading="lazy"><div><h3>'+s.t.replace('&','&amp;')+' <small>0'+(i+1)+'</small></h3><p>'+s.p+'</p><ul>'+
    s.l.map(function(x){return '<li><a href="#rdv" data-s="'+x+'"><span>'+x+'</span><i>Réserver</i></a></li>';}).join('')+'</ul></div>';
  menu.appendChild(d);
  var g=document.createElement('optgroup');g.label=s.t;s.l.forEach(function(x){var o=document.createElement('option');o.textContent=x;g.appendChild(o);});soin.appendChild(g);
});
menu.addEventListener('click',function(e){var a=e.target.closest('a[data-s]');if(a){soin.value=a.dataset.s;majCadeau();}});

/* ---------- Avant / après ---------- */
var cmp=document.getElementById('compare');
function setP(x){x=Math.max(2,Math.min(98,x));cmp.style.setProperty('--p',x+'%');cmp.setAttribute('aria-valuenow',Math.round(x));}
function fromEv(e){var r=cmp.getBoundingClientRect();setP((e.clientX-r.left)/r.width*100);}
var drag=false;
cmp.addEventListener('pointerdown',function(e){drag=true;cmp.setPointerCapture(e.pointerId);fromEv(e);});
cmp.addEventListener('pointermove',function(e){if(drag||e.pointerType==='mouse')fromEv(e);});
cmp.addEventListener('pointerup',function(){drag=false;});
cmp.addEventListener('keydown',function(e){var v=+cmp.getAttribute('aria-valuenow');if(e.key==='ArrowLeft')setP(v-5);if(e.key==='ArrowRight')setP(v+5);});

/* ---------- Rendez-vous / carte cadeau (démo) ---------- */
var f=document.getElementById('form'),kind='rdv',pour=document.getElementById('pour');
var cf=document.querySelector('#cadFor span'),cs=document.getElementById('cadS');
function majCadeau(){cf.textContent=pour.value.trim()||'…';cs.textContent=soin.value||'Un soin au choix';}
pour.addEventListener('input',majCadeau);soin.addEventListener('change',majCadeau);majCadeau();
f.querySelector('.seg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;kind=b.dataset.k;
  [].forEach.call(f.querySelectorAll('.seg button'),function(x){x.classList.toggle('on',x===b);});
  [].forEach.call(f.querySelectorAll('.k-rdv,.k-cadeau'),function(x){x.hidden=!x.classList.contains('k-'+kind);});});
document.querySelector('a[href="#cadeau"]').addEventListener('click',function(){f.querySelector('[data-k="cadeau"]').click();});
f.addEventListener('submit',function(e){e.preventDefault();var ok=document.getElementById('ok');ok.hidden=false;
  if(f.site_web.value)return;
  if(!f.prenom.value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value)){ok.textContent='Indiquez votre prénom et un e-mail valide.';return;}
  ok.textContent='Démonstration : votre demande ('+(kind==='rdv'?'rendez-vous':'carte cadeau')+', '+soin.value+') serait arrivée à l’institut. Rien n’a été envoyé.';});
})();

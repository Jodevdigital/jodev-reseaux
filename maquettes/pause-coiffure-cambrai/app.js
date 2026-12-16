(function(){
'use strict';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var NOISE='float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
 'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
 'float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15;}';
function glApp(cv,fs,srcs,ready){
  var gl=cv.getContext('webgl',{antialias:false});if(!gl)return null;
  var vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(x));return null;}return x;}
  var a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);if(!a||!b)return null;
  var pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  var ims=[],k=0,tx=[];
  srcs.forEach(function(s,i){if(typeof s!=='string'){ims[i]=s;if(++k===srcs.length)go();return;}var im=new Image();im.onload=function(){ims[i]=im;if(++k===srcs.length)go();};im.src=s;});
  function go(){
    ims.forEach(function(im,i){var t=gl.createTexture();tx[i]=t;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr,'T'+i),i);});
    var app={gl:gl,u:function(n){return gl.getUniformLocation(pr,n);},draw:function(){gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},upd:function(i,src){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);},
      size:function(){var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);gl.viewport(0,0,cv.width,cv.height);return r;}};
    ready(app);cv.dataset.pret='1';
  }
  return true;
}
function cover(r,iw,ih,fx,fy){var ia=iw/ih,ca=r.width/r.height,sx=1,sy=1;if(ca>ia)sy=ia/ca;else sx=ca/ia;
  return [sx,sy,Math.min(1-sx,Math.max(0,fx-sx/2)),Math.min(1-sy,Math.max(0,fy-sy/2))];}

/* ---------- Le plafond ciel : les vraies feuilles bougent ---------- */
var ciel=document.getElementById('ciel');
glApp(ciel,['precision highp float;uniform sampler2D T0,T1;uniform float t;uniform vec4 c;varying vec2 v;',NOISE,
 'void main(){vec2 u=v*c.xy+c.zw;vec4 m=texture2D(T1,u);float pan=m.b,fol=m.g;',
 ' vec2 w=vec2(fb(u*7.+vec2(t*.22,t*.05))-.5,fb(u*7.+vec2(4.1-t*.17,1.3+t*.08))-.5);',
 ' float gust=.6+.4*sin(t*.35+u.x*2.);',
 ' vec2 d=w*.012*gust*pan*(.35+.65*fol);',
 ' vec3 col=texture2D(T0,u+d).rgb;',
 ' float sun=1.+.07*pan*(fb(u*5.+vec2(t*.12,-t*.09))-.5)*(1.-fol*.5);',
 ' gl_FragColor=vec4(col*sun,1.);}'].join('\n'),['photos/plafond.jpg','photos/plafond-masque.png'],function(a){
  var U={t:a.u('t'),c:a.u('c')},vis=true,t0=performance.now();
  function size(){var r=a.size();var c=cover(r,1410,1404,.5,.42);a.gl.uniform4f(U.c,c[0],c[1],c[2],c[3]);}
  size();addEventListener('resize',size);
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(ciel);
  (function f(now){requestAnimationFrame(f);if(!vis)return;a.gl.uniform1f(U.t,reduce?0:(now-t0)/1000);a.draw();})(t0);
});

/* ---------- La vitrine selon la saison ---------- */
var vit=document.getElementById('vit'),dial=document.getElementById('dial');
var V={from:0,to:0,p:1,app:null};
glApp(vit,['precision highp float;uniform sampler2D T0,T1,T2;uniform float a,b,p;varying vec2 v;',NOISE,
 'vec3 pick(float i,vec2 u){return i<.5?texture2D(T0,u).rgb:(i<1.5?texture2D(T1,u).rgb:texture2D(T2,u).rgb);}',
 'void main(){vec3 A=pick(a,v),B=pick(b,v);',
 ' float d=clamp(length(A-B)*1.6,0.,1.);',
 ' float th=fb(v*6.)*.65+(1.-v.y)*.35-d*.25;',
 ' float k=smoothstep(th-.06,th+.06,p*1.3-.15);',
 ' gl_FragColor=vec4(mix(A,B,k),1.);}'].join('\n'),
 ['photos/vitrine-automne.jpg','photos/vitrine-noel.jpg','photos/vitrine-saint-valentin.jpg'],function(a){
  V.app=a;var U={a:a.u('a'),b:a.u('b'),p:a.u('p')};
  V.draw=function(){a.gl.uniform1f(U.a,V.from);a.gl.uniform1f(U.b,V.to);a.gl.uniform1f(U.p,V.p);a.draw();};
  a.size();V.draw();addEventListener('resize',function(){a.size();V.draw();});
});
dial.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||!V.draw)return;var i=+b.dataset.i;if(i===V.to&&V.p>=1)return;
  [].forEach.call(dial.children,function(x){x.setAttribute('aria-checked',x===b);});
  V.from=V.p>=.5?V.to:V.from;V.to=i;V.p=0;var t0=performance.now(),dur=reduce?1:1400;
  (function f(now){V.p=Math.min(1,(now-t0)/dur);V.draw();if(V.p<1)requestAnimationFrame(f);})(t0);});


/* ---------- En-tête ---------- */
var top=document.querySelector('.top');
function sc(){top.classList.toggle('sc',scrollY>40);}sc();addEventListener('scroll',sc,{passive:true});

/* ---------- Le coup de peigne : avant -> après sur la vraie photo ---------- */
(function(){
var frame=document.getElementById('frame'),cv=document.getElementById('peigne'),cur=document.getElementById('cur'),hint=document.getElementById('hint'),
    hero=document.querySelector('.hero'),bar=document.getElementById('mbar'),val=document.getElementById('mval'),tout=document.getElementById('tout');
var MW=492,MH=750,M=document.createElement('canvas');M.width=MW;M.height=MH;var mx=M.getContext('2d');
mx.fillStyle='#000';mx.fillRect(0,0,MW,MH);
var S=document.createElement('canvas');S.width=41;S.height=62;var sx=S.getContext('2d',{willReadFrequently:true});
var app=null,dirty=true,active=0,last=null,frameN=0,pct=0,teeth=[],auto=null,lastT=0,CW=74;
function newTeeth(){teeth=[];var n=22;for(var i=0;i<n;i++){var o=(i+Math.random()*.8)/n-.5;teeth.push({o:o,w:1+Math.random()*1.8,a:(.55+Math.random()*.45)*Math.exp(-Math.pow(o*2.6,2))});}}
newTeeth();
var R=Math.round(CW*.95),SP=document.createElement('canvas');SP.width=SP.height=R*2;(function(){var g=SP.getContext('2d'),gr=g.createRadialGradient(R,R,0,R,R,R);
for(var i=0;i<=10;i++){var t=i/10;gr.addColorStop(t,'rgba(255,255,255,'+Math.exp(-t*t*3.2).toFixed(3)+')');}g.fillStyle=gr;g.fillRect(0,0,R*2,R*2);})();
var carry=0;
function seg(a,b,w,al){mx.strokeStyle='rgba(255,255,255,'+al.toFixed(3)+')';mx.lineWidth=w;mx.beginPath();mx.moveTo(a.x,a.y);mx.lineTo(b.x,b.y);mx.stroke();}
function stroke(a,b){
  var now=performance.now();if(now-lastT>260)newTeeth();lastT=now;
  var dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<.5)return;
  var nx=-dy/d,ny=dx/d;
  mx.globalCompositeOperation='lighter';mx.lineCap='butt';
  mx.globalAlpha=.032;var t=carry;while(t<d){mx.drawImage(SP,a.x+dx*t/d-R,a.y+dy*t/d-R);t+=5;}carry=t-d;mx.globalAlpha=1;
  for(var i=0;i<teeth.length;i++){var t=teeth[i],o=t.o*CW;seg({x:a.x+nx*o,y:a.y+ny*o},{x:b.x+nx*o,y:b.y+ny*o},t.w,t.a);}
  mx.globalCompositeOperation='source-over';dirty=true;active=now;
}
function pos(e){var r=frame.getBoundingClientRect();return {px:e.clientX-r.left,py:e.clientY-r.top,x:(e.clientX-r.left)/r.width*MW,y:(e.clientY-r.top)/r.height*MH};}
function move(e){var p=pos(e);cur.style.transform='translate('+p.px+'px,'+p.py+'px)';
  if(e.pointerType!=='mouse'&&!frame.classList.contains('drag'))return;
  if(last&&!auto){stroke(last,p);hint.classList.add('off');}last=p;}
frame.addEventListener('pointerenter',function(e){last=pos(e);newTeeth();});
frame.addEventListener('pointermove',move);
frame.addEventListener('pointerdown',function(e){frame.classList.add('drag');last=pos(e);newTeeth();try{frame.setPointerCapture(e.pointerId);}catch(_){}});
function up(e){frame.classList.remove('drag');if(e.pointerType!=='mouse')last=null;}
frame.addEventListener('pointerup',up);frame.addEventListener('pointercancel',up);
frame.addEventListener('pointerleave',function(){last=null;});

function measure(){sx.drawImage(M,0,0,41,62);var d=sx.getImageData(0,0,41,62).data,s=0;for(var i=0;i<d.length;i+=4)s+=Math.min(1,d[i]/200);
  pct=s/(d.length/4);var p=Math.min(100,Math.round(pct*100/.93));bar.style.transform='scaleX('+p/100+')';val.textContent=(p>=100?'Après':p+' %');
  hero.classList.toggle('done',p>=100);tout.textContent=p>=100?'Recommencer':'Tout peigner';}

tout.addEventListener('click',function(){
  if(pct*100/.93>=100){mx.fillStyle='#000';mx.fillRect(0,0,MW,MH);dirty=true;measure();hint.classList.remove('off');return;}
  hint.classList.add('off');var cols=[],x=10;while(x<MW-4){cols.push(x);x+=46;}
  var t0=performance.now(),per=reduce?1:430,gap=reduce?0:170;
  auto=cols.map(function(c,i){return {x:c,s:t0+i*gap,ph:Math.random()*6,prev:null};});
  auto.per=per;newTeeth();
});
function runAuto(now){var all=true;auto.forEach(function(c){var k=(now-c.s)/auto.per;if(k<0){all=false;return;}var kk=Math.min(1,k);if(k<1)all=false;
  var e=1-Math.pow(1-kk,2.2),y=-10+e*(MH+20),p={x:c.x+Math.sin(y/120+c.ph)*12,y:y};if(c.prev)stroke(c.prev,p);c.prev=kk<1?p:null;});
  if(all)auto=null;}

glApp(cv,['precision highp float;uniform sampler2D T0,T1,T2;uniform vec2 px;varying vec2 v;',NOISE,
 'float L(vec2 u){return dot(texture2D(T1,u).rgb,vec3(.3,.59,.11));}',
 'void main(){vec2 w=vec2((n(vec2(v.y*9.,v.x*2.))-.5)*.07+(n(vec2(v.y*23.+4.,v.x*5.))-.5)*.016,0.);',
 ' float m=texture2D(T2,v+w).r;',
 ' float c=(L(v)+L(v+vec2(0.,px.y*3.))+L(v-vec2(0.,px.y*3.)))/3.,hp=c-(L(v+vec2(px.x*4.,0.))+L(v-vec2(px.x*4.,0.))+L(v+vec2(px.x*9.,0.))+L(v-vec2(px.x*9.,0.)))*.25;',
 ' float s=n(vec2(v.x*120.,v.y*5.));',
 ' float th=.5-hp*2.2+(s-.5)*.4;float k=smoothstep(th-.16,th+.16,m*1.15-.05);',
 ' vec3 A=texture2D(T0,v).rgb;vec3 B=texture2D(T1,v-vec2(0.,(1.-k)*.004)).rgb;',
 ' vec3 col=mix(A,B,k);',
 ' gl_FragColor=vec4(col,1.);}'].join('\n'),['photos/avant.jpg','photos/apres.jpg',M],function(a){
  app=a;a.gl.uniform2f(a.u('px'),1/985,1/1500);a.size();addEventListener('resize',function(){a.size();dirty=true;});
  var vis=true;if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(frame);
  (function f(now){requestAnimationFrame(f);if(!vis)return;
    if(auto)runAuto(now);
    if(!reduce&&now-active<1600){mx.globalCompositeOperation='lighten';mx.globalAlpha=.93;mx.drawImage(M,0,2);mx.globalAlpha=1;mx.globalCompositeOperation='source-over';dirty=true;}
    if(dirty){a.upd(2,M);a.draw();dirty=false;if(++frameN%8===0)measure();}
  })(performance.now());
  window.jdPeigne={stroke:stroke,measure:measure,M:M};
});
})();

/* ---------- Nuancier ---------- */
var kl=document.getElementById('klist'),kph=document.getElementById('kph'),kims=kph.querySelectorAll('img'),keys=['043','047','045','022','021'];
function showK(b){if(b.getAttribute('aria-pressed')==='true')return;var i=keys.indexOf(b.dataset.k);
  [].forEach.call(kl.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x===b);});
  [].forEach.call(kims,function(im,j){im.classList.remove('was');if(im.classList.contains('on')&&j!==i){im.classList.remove('on');im.classList.add('was');}});
  kims[i].loading='eager';kims[i].classList.add('on');}
kl.addEventListener('click',function(e){var b=e.target.closest('button');if(b)showK(b);});
kl.addEventListener('pointerover',function(e){var b=e.target.closest('button');if(b&&e.pointerType==='mouse')showK(b);});

/* ---------- Rendez-vous (démo) ---------- */
var f=document.getElementById('f');
[].forEach.call(document.querySelectorAll('[data-p]'),function(a){a.addEventListener('click',function(){var r=f.querySelector('input[value="'+a.dataset.p+'"]');if(r)r.checked=true;});});
f.addEventListener('submit',function(e){e.preventDefault();var ok=document.getElementById('ok');ok.hidden=false;if(f.site_web.value)return;
  if(!f.prenom.value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value)){ok.textContent='Indiquez votre prénom et un e-mail valide.';return;}
  ok.textContent='Démonstration : votre demande ('+f.p.value+') serait arrivée au salon. Rien n’a été envoyé.';});
})();

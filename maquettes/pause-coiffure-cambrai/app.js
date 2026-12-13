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
  var ims=[],k=0;
  srcs.forEach(function(s,i){var im=new Image();im.onload=function(){ims[i]=im;if(++k===srcs.length)go();};im.src=s;});
  function go(){
    ims.forEach(function(im,i){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr,'T'+i),i);});
    var app={gl:gl,u:function(n){return gl.getUniformLocation(pr,n);},draw:function(){gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},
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

/* ---------- Avant / après : appui long ---------- */
[].forEach.call(document.querySelectorAll('.pair'),function(el){
  function on(){el.classList.add('on');}function off(){el.classList.remove('on');}
  el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointerleave',off);el.addEventListener('pointercancel',off);
  el.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();on();}});
  el.addEventListener('keyup',off);el.addEventListener('contextmenu',function(e){e.preventDefault();});
});

/* ---------- Rendez-vous (démo) ---------- */
var f=document.getElementById('f');
[].forEach.call(document.querySelectorAll('[data-p]'),function(a){a.addEventListener('click',function(){var r=f.querySelector('input[value="'+a.dataset.p+'"]');if(r)r.checked=true;});});
f.addEventListener('submit',function(e){e.preventDefault();var ok=document.getElementById('ok');ok.hidden=false;if(f.site_web.value)return;
  if(!f.prenom.value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value)){ok.textContent='Indiquez votre prénom et un e-mail valide.';return;}
  ok.textContent='Démonstration : votre demande ('+f.p.value+') serait arrivée au salon. Rien n’a été envoyé.';});
})();

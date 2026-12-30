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


/* ---------- Le rayon : les vraies guirlandes scintillent ---------- */
var cv=document.getElementById('rayon'),P={x:-1,y:-1,tx:-1,ty:-1,e:0};
glApp(cv,['precision highp float;uniform sampler2D T0,T1;uniform float t;uniform vec4 c;uniform vec3 m;uniform float asp;varying vec2 v;',NOISE,
 'void main(){vec2 u=v*c.xy+c.zw;vec3 col=texture2D(T0,u).rgb;vec4 k=texture2D(T1,u);float sp=k.r,ph=k.b*6.283;',
 ' float tw=pow(.5+.5*sin(t*2.6+ph*3.),6.);',
 ' vec2 d=(v-m.xy)*vec2(asp,1.);float near=exp(-dot(d,d)*9.)*m.z;',
 ' float g=sp*(tw*.9+near*2.2);',
 ' vec3 warm=vec3(1.,.93,.78);col+=warm*g*1.15;',
 ' col+=warm*near*.06;',
 ' float st=sp*tw;vec2 o=vec2(.0016,0.);col+=warm*.35*(texture2D(T1,u+o).r+texture2D(T1,u-o).r+texture2D(T1,u+o.yx*1.3).r+texture2D(T1,u-o.yx*1.3).r)*tw*.25;',
 ' gl_FragColor=vec4(col,1.);}'].join('\n'),['photos/rayon.jpg','photos/rayon-eclats.png'],function(a){
  var U={t:a.u('t'),c:a.u('c'),m:a.u('m'),asp:a.u('asp')},vis=true,t0=performance.now(),r;
  function size(){r=a.size();var c=cover(r,1600,1200,.5,.55);a.gl.uniform4f(U.c,c[0],c[1],c[2],c[3]);a.gl.uniform1f(U.asp,r.width/r.height);}
  size();addEventListener('resize',size);
  cv.addEventListener('pointermove',function(e){var b=cv.getBoundingClientRect();P.tx=(e.clientX-b.left)/b.width;P.ty=(e.clientY-b.top)/b.height;if(P.x<0){P.x=P.tx;P.y=P.ty;}P.on=1;});
  cv.addEventListener('pointerleave',function(){P.on=0;});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(cv);
  (function f(now){requestAnimationFrame(f);if(!vis)return;var tt=(now-t0)/1000;
    if(P.x<0||!P.on){var ax=.5+.3*Math.sin(tt*.23),ay=.62+.12*Math.sin(tt*.31);P.tx=P.on?P.tx:ax;P.ty=P.on?P.ty:ay;if(P.x<0){P.x=ax;P.y=ay;}}
    P.x+=(P.tx-P.x)*.08;P.y+=(P.ty-P.y)*.08;P.e+=((P.on?1:.55)-P.e)*.05;
    a.gl.uniform1f(U.t,reduce?0:tt);a.gl.uniform3f(U.m,P.x,P.y,P.e);a.draw();})(t0);
});

/* ---------- Mettre de côté : l'article vole jusqu'au compteur ---------- */
var cote=document.getElementById('cote'),nEl=document.getElementById('n'),tir=document.getElementById('tiroir'),voile=document.getElementById('voile'),
    tlist=document.getElementById('tlist'),tvide=document.getElementById('tvide'),sel={};
function render(){var ids=Object.keys(sel);nEl.textContent=ids.length;tvide.hidden=ids.length>0;tlist.innerHTML='';
  ids.forEach(function(id){var s=sel[id],li=document.createElement('li');li.innerHTML='<img alt="" src="'+s.src+'"><span><b></b><small></small></span><button type="button">Retirer</button>';
    li.querySelector('b').textContent=s.nom;li.querySelector('small').textContent=s.px;
    li.querySelector('button').addEventListener('click',function(){toggle(document.querySelector('.p[data-id="'+id+'"]'));});tlist.appendChild(li);});}
function fly(img){if(reduce)return Promise.resolve();var a=img.getBoundingClientRect(),b=nEl.getBoundingClientRect();
  var cl=img.cloneNode();cl.className='vol';cl.style.left=a.left+'px';cl.style.top=a.top+'px';cl.style.width=a.width+'px';cl.style.height=a.height+'px';document.body.appendChild(cl);
  var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2),s=Math.min(.16,44/a.height);
  var an=cl.animate([{transform:'translate(0,0) scale(1) rotate(0deg)'},{transform:'translate('+dx*.45+'px,'+(dy*.45-120)+'px) scale('+(.55)+') rotate(-8deg)',offset:.45},{transform:'translate('+dx+'px,'+dy+'px) scale('+s+') rotate(6deg)',opacity:.9}],{duration:820,easing:'cubic-bezier(.45,0,.25,1)'});
  return an.finished.then(function(){cl.remove();cote.classList.remove('bump');void cote.offsetWidth;cote.classList.add('bump');});}
function toggle(p){var id=p.dataset.id,btn=p.querySelector('.add'),img=p.querySelector('.ph img');
  if(sel[id]){delete sel[id];btn.classList.remove('on');btn.textContent='Mettre de côté';p.classList.remove('gone');render();return;}
  sel[id]={nom:p.querySelector('h3').textContent,px:p.querySelector('.px').textContent,src:img.getAttribute('src')};
  btn.classList.add('on');btn.textContent='Mis de côté ✓';p.classList.add('gone');fly(img).then(render);}
document.getElementById('grid').addEventListener('click',function(e){var b=e.target.closest('.add');if(b)toggle(b.closest('.p'));});
function open(o){tir.hidden=!o;voile.hidden=!o;cote.setAttribute('aria-expanded',o);if(o)document.getElementById('fermer').focus();}
cote.addEventListener('click',function(){open(true);});document.getElementById('fermer').addEventListener('click',function(){open(false);});voile.addEventListener('click',function(){open(false);});
addEventListener('keydown',function(e){if(e.key==='Escape')open(false);});
render();

/* ---------- Formulaire (démo) ---------- */
var f=document.getElementById('f');
f.addEventListener('submit',function(e){e.preventDefault();var ok=document.getElementById('ok');ok.hidden=false;if(f.site_web.value)return;
  if(!Object.keys(sel).length){ok.textContent='Mettez au moins un article de côté.';return;}
  if(!f.prenom.value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value)){ok.textContent='Indiquez votre prénom et un e-mail valide.';return;}
  ok.textContent='Démonstration : le magasin aurait reçu votre liste ('+Object.keys(sel).length+' article(s)) et vous aurait confirmé par e-mail. Rien n’a été envoyé.';});
})();

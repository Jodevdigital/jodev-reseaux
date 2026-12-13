(function(){
'use strict';
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Façade : les vraies ampoules de la photo ---------- */
var cv=document.getElementById('facade');
var st={on:1,onT:1,mode:reduce?0:1,visible:true};
var modes=document.getElementById('modes');
function setMode(m){st.mode=m;[].forEach.call(modes.children,function(b){b.classList.toggle('on',+b.dataset.m===m);});}
setMode(st.mode);
modes.addEventListener('click',function(e){var b=e.target.closest('button');if(b)setMode(+b.dataset.m);});

function initGL(){
  var gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false});
  if(!gl)return;
  var vs='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var fs=[
  'precision highp float;',
  'uniform sampler2D B,L,P;uniform float t,on,mode;uniform vec2 px;varying vec2 v;',
  'float h(float x){return fract(sin(x*91.7)*43758.5453);}',
  'void main(){',
  ' vec3 base=texture2D(B,v).rgb;vec3 bl=texture2D(L,v).rgb;vec4 pk=texture2D(P,v);',
  ' float ph=pk.r,gl=pk.g;',
  ' vec3 bloom=vec3(0.);',
  ' for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a));',
  '  bloom+=texture2D(L,v+d*px*3.).rgb+texture2D(L,v+d*px*7.).rgb*.6;}',
  ' bloom/=12.8;',
  ' float tw=1.;',
  ' if(mode>.5&&mode<1.5){float s=sin(t*(1.1+ph*3.2)+ph*61.);tw=.3+.75*smoothstep(-.5,1.,s);}',
  ' else if(mode>1.5&&mode<2.5){float w=sin((v.x*2.2+v.y*4.)*3.1-t*2.4);tw=.12+1.*smoothstep(-.3,1.,w);}',
  ' else if(mode>2.5){float k=floor(t*7.+ph*13.);float r=h(k+ph*173.);tw=.32+.18*sin(t*2.+ph*40.)+(r>.94?1.9:0.);}',
  ' tw=mix(1.,tw,step(.03,ph));',
  ' float off=1.-on;',
  ' vec3 c=base*mix(1.,.4,gl*off);',
  ' c=mix(c,c*vec3(.82,.9,1.12),gl*off);',
  ' c+=bl*(.12+tw*1.08)*on+bloom*tw*on*vec3(1.6,1.32,.95);',
  ' gl_FragColor=vec4(c,1.);',
  '}'].join('\n');
  function sh(tp,src){var s=gl.createShader(tp);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(s));return null;}return s;}
  var pr=gl.createProgram(),a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);
  if(!a||!b)return;
  gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
  var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  var U={};['B','L','P','t','on','mode','px'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});
  var srcs=['photos/facade-base.webp','photos/facade-bulbs.png','photos/facade-pack.png'],loaded=0,imgs=[];
  srcs.forEach(function(s,i){var im=new Image();im.onload=function(){imgs[i]=im;if(++loaded===3)go();};im.src=s;});
  function tex(im,unit){var tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);}
  function size(){var r=cv.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);gl.viewport(0,0,cv.width,cv.height);}
  function go(){
    tex(imgs[0],0);tex(imgs[1],1);tex(imgs[2],2);
    gl.uniform1i(U.B,0);gl.uniform1i(U.L,1);gl.uniform1i(U.P,2);
    gl.uniform2f(U.px,1/1028,1/1032);
    size();window.addEventListener('resize',size);
    cv.dataset.pret='1';
    var t0=performance.now(),last=t0;
    function f(now){
      requestAnimationFrame(f);
      var dt=Math.min(.05,(now-last)/1000);last=now;
            if(!st.visible)return;
      gl.uniform1f(U.t,(now-t0)/1000);gl.uniform1f(U.on,st.on);gl.uniform1f(U.mode,st.mode);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
    requestAnimationFrame(f);
  }
  if('IntersectionObserver' in window){new IntersectionObserver(function(e){st.visible=e[0].isIntersecting;}).observe(cv);}
}
try{initGL();}catch(e){console.warn(e);}

/* ---------- Métiers : photo qui suit le curseur ---------- */
var fol=document.getElementById('follow'),rows=document.getElementById('rows');
if(window.matchMedia('(hover:hover)').matches){
  var fx=0,fy=0,tx=0,ty=0,run=false;
  rows.addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;if(!run){run=true;loop();}});
  [].forEach.call(rows.children,function(li){
    li.addEventListener('mouseenter',function(e){if(fol.getAttribute('src')!==li.dataset.img)fol.src=li.dataset.img;if(!fx){fx=e.clientX;fy=e.clientY;}fol.classList.add('show');});
  });
  rows.addEventListener('mouseleave',function(){fol.classList.remove('show');});
  function loop(){fx+=(tx-fx)*.16;fy+=(ty-fy)*.16;fol.style.left=fx+'px';fol.style.top=fy+'px';
    if(Math.abs(tx-fx)+Math.abs(ty-fy)>.5)requestAnimationFrame(loop);else run=false;}
}

/* ---------- Façades : la rue défile ---------- */
var street=document.getElementById('street'),track=document.getElementById('track'),prog=document.getElementById('prog');
var desk=window.matchMedia('(min-width:901px)');
function rue(){
  if(!desk.matches){track.style.transform='';return;}
  var r=street.getBoundingClientRect(),h=street.offsetHeight-window.innerHeight;
  var p=Math.min(1,Math.max(0,-r.top/h));
  var max=track.scrollWidth-window.innerWidth+48;
  track.style.transform='translate3d('+(-p*max)+'px,0,0)';
  prog.style.width=(p*100)+'%';
}
window.addEventListener('scroll',rue,{passive:true});window.addEventListener('resize',rue);rue();

/* ---------- Formulaire de commande (démo) ---------- */
var form=document.getElementById('cmd'),tabs=form.querySelectorAll('.tabs button'),kind='bouquet';
function setTab(k){
  kind=k;
  [].forEach.call(tabs,function(b){var on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);});
  [].forEach.call(form.querySelectorAll('[class*="k-"]'),function(el){el.hidden=!el.classList.contains('k-'+k);});
  var ph={bouquet:"Pour l'anniversaire de ma mère, elle adore les pivoines…",deuil:'Couleurs souhaitées, heure de la cérémonie…',mariage:'Thème, couleurs, lieu de la réception…',facade:'Votre vitrine, vos couleurs, la date de pose souhaitée…'};
  form.msg.placeholder=ph[k];
}
form.querySelector('.tabs').addEventListener('click',function(e){var b=e.target.closest('button');if(b)setTab(b.dataset.k);});
[].forEach.call(document.querySelectorAll('[data-tab]'),function(a){a.addEventListener('click',function(){setTab(a.dataset.tab);});});
setTab('bouquet');
var larg=document.getElementById('larg'),lo=document.getElementById('lo');
larg.addEventListener('input',function(){lo.textContent=larg.value+' m';});
form.addEventListener('submit',function(e){
  e.preventDefault();
  var ok=document.getElementById('ok');
  if(form.site_web.value){return;}
  if(!form.nom.value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.mail.value)){
    ok.hidden=false;ok.textContent='Indiquez votre nom et un e-mail valide.';return;}
  var lab={bouquet:'bouquet',deuil:'composition de deuil',mariage:'mariage',facade:'décoration de façade'}[kind];
  ok.hidden=false;
  ok.textContent='Démonstration : votre demande de '+lab+' serait arrivée chez Eden Fleurs. Rien n’a été envoyé.';
});
})();

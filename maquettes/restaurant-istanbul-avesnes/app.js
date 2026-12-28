(function(){
'use strict';
var $=function(s){return document.querySelector(s)};

/* ===== Horaires (affiche du restaurant), heure de Paris ===== */
var H={0:[[1080,1320]],1:[[690,840],[1080,1350]],2:[[690,840],[1080,1350]],3:[[690,840],[1080,1350]],4:[[690,840],[1080,1350]],5:[[690,840],[1080,1380]],6:[]};
var J=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
function hm(m){var h=Math.floor(m/60),x=m%60;return h+'h'+(x?String(x).padStart(2,'0'):'')}
var o={};new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});
var d=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(o.weekday),m=(+o.hour)*60+(+o.minute);
[1,2,3,4,5,6,0].forEach(function(k){var tr=document.createElement('tr');if(k===d)tr.className='now';
  tr.innerHTML='<td>'+J[k]+'</td><td>'+(H[k].length?H[k].map(function(r){return hm(r[0])+' \u2013 '+hm(r[1])}).join(' \u00b7 '):'Ferm\u00e9')+'</td>';$('#hours').appendChild(tr)});
var st=$('#status'),cur=H[d].filter(function(r){return m>=r[0]&&m<r[1]})[0],nx=H[d].filter(function(r){return r[0]>m})[0],txt;
if(cur){txt='Ouvert jusqu\u2019\u00e0 '+hm(cur[1]);st.classList.add('open')}
else if(nx)txt='Ferm\u00e9, ouvre \u00e0 '+hm(nx[0]);
else{for(var i=1;i<8;i++){var k=(d+i)%7;if(H[k].length){txt='Ferm\u00e9, rouvre '+(i===1?'demain':J[k].toLowerCase())+' \u00e0 '+hm(H[k][0][0]);break}}}
st.querySelector('span').textContent=txt;

/* ===== La carte complète (prix repris de leur carte) ===== */
var A=function(l){return l.split('|').map(function(r){var p=r.split(':');return [p[0],p[1]?+p[1]:null,p[2]?+p[2]:null]})};
var F=[
 {id:'sandwich',t:'Sandwichs',img:'sandwich',w:912,h:2000,pos:'50% 42%',alt:'Sandwich kebab au pain turc',c:['Seul','Frites'],
  r:A('V\u00e9g\u00e9tarien:5.5:6.5|Kebab:6:7|Poulet:6.5:7.5|Agneau:8:9|Steak:6:7|Boulette:6:7|Merguez:6:7|Fricadelle:6:7|Cervelas:6:7|Poulycroc:6:7|Mexicanos:6:7|Nuggets:6:7|Cordon bleu:6:7|Tenders:6:7')},
 {id:'galette',t:'Galettes',img:'galette',w:1600,h:730,pos:'50% 50%',alt:'Galettes dor\u00e9es au grill',c:['Seule','Frites'],
  r:A('V\u00e9g\u00e9tarien:6:7|Kebab:6.5:7.5|Poulet:7.5:8.5|Steak:7.5:8.5|Boulette:7.5:8.5|Merguez:7.5:8.5|Mexicanos:7.5:8.5|Fricadelle:7.5:8.5|Nuggets:7.5:8.5|Cordon bleu:7.5:8.5|Tenders:7.5:8.5|Mixte:9:10|3 mixte:10:11')},
 {id:'four',t:'Gratin\u00e9s au four',img:'four',w:1400,h:1400,pos:'50% 50%',alt:'Pides gratin\u00e9es au four, tomate et fromage fondu',c:['Seul','Frites'],
  r:A('Kebab au four:8:9|Poulet au four:9:10|Boulette au four:9:10|Merguez au four:9:10|Fricadelle au four:9:10|Nuggets au four:9:10|Mexicanos au four:9:10|Mixte au four:10.5:11.5')},
 {id:'assiette',t:'Assiettes',img:'assiette',w:1600,h:1422,pos:'50% 50%',alt:'Assiette kebab, frites et salade',c:null,
  r:A('Kebab:10|V\u00e9g\u00e9tarien:9|Boulette:10.5|Merguez:10.5|Mexicanos:10.5|Fricadelle:10.5|Cervelas:10.5|Steak:10.5|Nuggets:10.5|Cordon bleu:10.5|Tenders:10.5|Poulet:11|Agneau:13|Mixte:15')},
 {id:'bowl',t:'Bowls gratin\u00e9s',img:'bowl',w:1260,h:1488,pos:'50% 50%',alt:'Mini bowl gratin\u00e9',c:['Mini','Bowl'],
  r:A('Kebab:7.5:9|Cordon bleu:7.5:9|Tenders:7.5:9|Fricadelle:7.5:9|Mexicanos:7.5:9|Cervelas:7.5:9|Nuggets:7.5:9|Poulet:7.5:11|Steak:7.5:11|Merguez:7.5:11|Boulette:7.5:11|Poulycroc:7.5:11|2 viandes::13|3 viandes::14.5')},
 {id:'panini',t:'Paninis',img:'panini',w:736,h:1000,pos:'50% 50%',alt:'Panini grill\u00e9',c:null,
  r:A('3 fromages:5|Thon:5.5|Poulet en tranches:5.5|Kebab:7|Brochette poulet:7.5|Merguez:7.5|Boulette:7.5|Steak:7.5|Mexicanos:7.5|Fricadelle:7.5|Mixte:9')},
 {id:'burger',t:'Burgers',img:'burger',w:1600,h:739,pos:'50% 50%',alt:'Burger b\u0153uf, salade et tomate',c:['Seul','Frites'],wide:1,
  r:A('Cheeseburger:3:5.5|Burger b\u0153uf:6:7|Burger poulet:6:7')}
];
var eur=function(v){return v==null?'\u2014':v.toFixed(2).replace('.',',')+'\u00a0\u20ac'};
$('#boards').innerHTML=F.map(function(f){
  return '<article class="board'+(f.wide?' wide':'')+'" id="c-'+f.id+'"><figure><img src="img/'+f.img+'.webp" alt="'+f.alt+'" width="'+f.w+'" height="'+f.h+'" style="object-position:'+f.pos+'"></figure>'+
  '<div class="bd"><div class="bh"><h3>'+f.t+'</h3>'+(f.c?'<p class="cols"><span>'+f.c[0]+'</span><span>'+f.c[1]+'</span></p>':'')+'</div><ul class="rows">'+
  f.r.map(function(r){return '<li><span class="n">'+r[0]+'</span>'+(f.c?'<span class="p">'+eur(r[1])+'</span><span class="p f">'+eur(r[2])+'</span>':'<span class="p f">'+eur(r[1])+'</span>')+'</li>'}).join('')+'</ul></div></article>'}).join('');

/* ===== La broche qui tourne (WebGL, à partir de leur vraie photo) ===== */
var fig=$('#spit'),cv=$('#gl'),img=$('#spitimg'),deg=$('#deg');
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function startGL(){
  var gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return;
  var W=img.naturalWidth,Hh=img.naturalHeight;
  var c2=document.createElement('canvas');c2.width=W;c2.height=Hh;var x2=c2.getContext('2d');x2.drawImage(img,0,0);
  var px;try{px=x2.getImageData(0,0,W,Hh).data}catch(e){return}
  /* bords gauche/droite de la broche, ligne par ligne */
  var Ls=new Float32Array(Hh),Rs=new Float32Array(Hh),y,x;
  for(y=0;y<Hh;y++){var l=-1,r=-1;for(x=0;x<W;x++){if(px[(y*W+x)*4+3]>110){if(l<0)l=x;r=x}}Ls[y]=l<0?NaN:l/W;Rs[y]=r<0?NaN:(r+1)/W}
  var sm=function(a){var o=new Float32Array(Hh);for(var y=0;y<Hh;y++){var s=0,n=0;for(var k=-6;k<=6;k++){var v=a[y+k];if(v===v&&y+k>=0&&y+k<Hh){s+=v;n++}}o[y]=n?s/n:0}return o};
  Ls=sm(Ls);Rs=sm(Rs);
  var rowB=new Uint8Array(Hh*4);
  for(y=0;y<Hh;y++){var a=Math.round(Ls[y]*65535),b=Math.round(Rs[y]*65535);rowB[y*4]=a>>8;rowB[y*4+1]=a&255;rowB[y*4+2]=b>>8;rowB[y*4+3]=b&255}
  /* profil de lumière selon la position sur le cylindre */
  var NB=64,acc=new Float32Array(NB),cnt=new Float32Array(NB);
  for(y=0;y<Hh;y+=2){var L=Ls[y]*W,R=Rs[y]*W;if(R-L<20)continue;for(x=Math.ceil(L);x<R;x+=2){var dd=(x-(L+R)/2)/((R-L)/2),bi=Math.min(NB-1,Math.max(0,Math.floor((dd+1)/2*NB))),p=(y*W+x)*4;if(px[p+3]<200)continue;acc[bi]+=.3*px[p]+.59*px[p+1]+.11*px[p+2];cnt[bi]++}}
  var prof=new Uint8Array(NB*4),pv=[];for(var i=0;i<NB;i++)pv[i]=cnt[i]?acc[i]/cnt[i]:0;
  for(i=0;i<NB;i++){var s=0,n=0;for(var k=-3;k<=3;k++){var v=pv[i+k];if(v){s+=v;n++}}var q=n?s/n:128;prof[i*4]=Math.min(255,Math.max(8,q));prof[i*4+3]=255}
  /* bande déroulée : 3 copies de la face visible, fondues entre elles, lumière neutralisée */
  var SW=960,strip=new Uint8Array(SW*Hh*4),pm=0,pc=0;for(i=0;i<NB;i++){if(cnt[i]){pm+=prof[i*4];pc++}}pm/=pc;
  var pfa=function(dd){var f=Math.min(NB-1,Math.max(0,(dd+1)/2*NB-.5)),i0=Math.floor(f),i1=Math.min(NB-1,i0+1),t=f-i0;return prof[i0*4]*(1-t)+prof[i1*4]*t};
  var CW=2*Math.PI/3,AMP=.8;
  for(y=0;y<Hh;y++){var L=Ls[y]*W,R=Rs[y]*W,cx=(L+R)/2,rr=(R-L)/2;if(rr<4)continue;
    for(var j=0;j<SW;j++){var th=-Math.PI+2*Math.PI*(j+.5)/SW,cr=0,cg=0,cb=0,ws=0;
      for(var kk=0;kk<3;kk++){var ce=-Math.PI+(kk+.5)*CW,ph2=th-ce;ph2=(ph2+3*Math.PI)%(2*Math.PI)-Math.PI;var ab=Math.abs(ph2);if(ab>1.25)continue;
        var w=ab<.8?1:Math.pow(Math.cos((ab-.8)/.45*Math.PI/2),2);var al=ph2*AMP,dd=Math.sin(al),sx=Math.round(cx+rr*dd*.97);sx=Math.min(W-1,Math.max(0,sx));
        var q=(y*W+sx)*4,g=pm/Math.max(20,pfa(dd*.97));cr+=w*px[q]*g;cg+=w*px[q+1]*g;cb+=w*px[q+2]*g;ws+=w}
      var o2=(y*SW+j)*4;if(ws>0){strip[o2]=Math.min(255,cr/ws);strip[o2+1]=Math.min(255,cg/ws);strip[o2+2]=Math.min(255,cb/ws)}strip[o2+3]=255}}
  var vs='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  var fs='precision highp float;varying vec2 u;uniform sampler2D T,RW,PF,ST;uniform float ph,tm,pm;const float PI=3.14159265;'+
   'float dec(vec2 v){return (v.x*255.*256.+v.y*255.)/65535.;}'+
   'void main(){vec4 rw=texture2D(RW,vec2(u.y,.5));float L=dec(rw.rg),R=dec(rw.ba);float c=(L+R)*.5,r=(R-L)*.5;'+
   'vec4 o=texture2D(T,u);'+
   'if(r>.01){float d=clamp((u.x-c)/r,-.999,.999);float th=asin(d)+ph;float su=fract((th+PI)/(2.*PI));'+
   'vec3 s=texture2D(ST,vec2(su,u.y)).rgb;float sh=texture2D(PF,vec2((d+1.)*.5,.5)).r*255./pm;'+
   'float e=smoothstep(.9,.999,abs(d));o.rgb=mix(s*sh*(.8+.22*sqrt(1.-d*d)),o.rgb,e*.5);}'+
   'o.rgb*=1.+.05*sin(tm*1.7+u.y*6.);gl_FragColor=vec4(o.rgb*o.a,o.a);}';
  function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  function tex(unit,w,h,data,el,lin){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,lin?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,lin?gl.LINEAR:gl.NEAREST);
    if(el)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,el);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data)}
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  tex(0,0,0,null,c2,true);tex(1,Hh,1,rowB,null,false);tex(2,NB,1,prof,null,true);tex(3,SW,Hh,strip,null,true);
  gl.uniform1i(gl.getUniformLocation(pr,'T'),0);gl.uniform1i(gl.getUniformLocation(pr,'RW'),1);gl.uniform1i(gl.getUniformLocation(pr,'PF'),2);gl.uniform1i(gl.getUniformLocation(pr,'ST'),3);gl.uniform1f(gl.getUniformLocation(pr,'pm'),pm);
  var uph=gl.getUniformLocation(pr,'ph'),utm=gl.getUniformLocation(pr,'tm');
  function size(){var dpr=Math.min(2,devicePixelRatio||1),b=cv.getBoundingClientRect();cv.width=Math.round(b.width*dpr);cv.height=Math.round(b.height*dpr);gl.viewport(0,0,cv.width,cv.height)}
  size();addEventListener('resize',size);
  fig.classList.add('gl');
  var ph=0,vel=0,last=performance.now(),lastY=scrollY,vis=true,run=false;
  addEventListener('scroll',function(){var dy=scrollY-lastY;lastY=scrollY;vel+=dy*.0045},{passive:true});
  new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&!run){run=true;last=performance.now();requestAnimationFrame(fr)}}).observe(fig);
  function fr(now){var dt=Math.min(.05,(now-last)/1000);last=now;
    vel*=Math.pow(.04,dt);ph+=(RM?0:.42)*dt+vel*dt*10;
    gl.uniform1f(uph,ph);gl.uniform1f(utm,RM?0:now/1000);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    deg.textContent=Math.floor(((ph*180/Math.PI)%360+360)%360)+'\u00b0';
    if(vis)requestAnimationFrame(fr);else run=false}
  run=true;requestAnimationFrame(fr);
}
if(img.complete&&img.naturalWidth)startGL();else img.addEventListener('load',startGL);
})();

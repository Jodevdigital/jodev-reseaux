(()=>{
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOP=[12.0, 14.0, 15.0, 17.0, 18.0, 20.0, 21.0, 23.0, 24.0, 26.0, 27.0, 29.0, 30.0, 32.0, 33.0, 35.0, 37.0, 38.0, 40.0, 41.0, 43.0, 44.0, 46.0, 47.0, 49.0, 50.0, 52.0, 53.0, 55.0, 56.0, 58.0, 73.0, 74.0, 75.0, 76.0, 77.0, 77.0, 78.0, 79.0, 80.0, 81.0, 82.0, 83.0, 84.0, 84.0, 85.0, 86.0, 87.0, 88.0, 89.0, 90.0, 91.0, 91.0, 92.0, 93.0, 94.0, 95.0, 96.0, 97.0, 98.0, 99.0, 99.0, 100.0, 101.0, 102.0, 103.0, 104.0, 105.0, 106.0, 114.0, 115.0, 115.0, 116.0, 117.0, 117.0, 118.0, 119.0, 119.0, 120.0, 121.0, 121.0, 122.0, 123.0, 123.0, 124.0, 125.0, 125.0, 126.0, 126.0, 127.0, 128.0, 128.0, 129.0, 130.0, 130.0, 131.0, 132.0, 132.0, 133.0, 134.0, 134.0, 135.0, 136.0, 136.0, 137.0, 138.0, 137.2, 135.5, 133.8, 133.0, 132.0, 132.0, 131.0, 130.0, 130.0, 129.0, 129.0, 128.0, 127.0, 127.0, 126.0, 126.0, 125.0, 124.0, 124.0, 123.0, 123.0, 122.0, 121.0, 121.0, 120.0, 120.0, 119.0, 118.0, 118.0, 117.0, 117.0, 116.0, 98.0, 80.0, 80.0, 79.0, 79.0, 78.0, 78.0, 77.0, 77.0, 76.0, 76.0, 75.0, 75.0, 75.0, 74.0, 74.0, 73.0, 73.0, 72.0, 72.0, 71.0, 71.0, 70.0, 70.0, 70.0, 69.0, 69.0, 68.0, 83.0, 121.0, 159.0, 169.5, 152.5, 135.5, 118.5, 101.5, 84.5, 77.0, 79.0, 82.0, 84.0, 86.0, 88.0, 90.0, 93.0, 95.0, 97.0, 99.0, 102.0, 104.0, 106.0, 108.0, 111.0, 113.0, 115.0, 117.0, 119.0, 122.0, 124.0, 126.0, 128.0, 144.0, 145.0, 145.0, 146.0, 147.0, 148.0, 148.0, 149.0, 130.0, 129.0, 128.0, 128.0, 127.0, 126.0, 126.0, 125.0, 124.0, 124.0, 123.0, 122.0, 121.0, 121.0, 120.0, 119.0, 119.0, 118.0, 117.0, 117.0, 116.0, 135.0, 157.0, 161.0, 161.0, 161.0, 161.0, 161.0, 161.0, 161.0, 161.0, 161.0, 161.0, 161.0, 160.0, 160.0, 160.0, 160.0, 160.0, 133.0, 132.0, 132.0, 57.0, 56.0, 55.0, 55.0, 54.0, 53.0, 52.0, 51.0, 50.0, 49.0, 48.0, 47.0, 46.0, 45.0, 44.0, 43.0, 42.0, 41.0, 41.0, 40.0, 39.0];

/* en-tête */
const top=$("#top");
const surScroll=()=>top.classList.toggle("plein",scrollY>40);
addEventListener("scroll",surScroll,{passive:true});surScroll();

/* ---------- papel picado : les vraies guirlandes de la terrasse bougent au vent ---------- */
(function(){
  const scene=$("#scene"),fond=$("#fond"),cv=$("#papel");
  if(reduce)return;
  const gl=cv.getContext("webgl",{premultipliedAlpha:true,alpha:true});
  if(!gl)return;
  const W=1080,H=1351,Y0=370,BH=250;
  const vs=`attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
  const fs=`precision mediump float;varying vec2 v;uniform sampler2D B,T;uniform float t,g;const vec2 S=vec2(1080.,250.);
  void main(){vec2 p=v*S;float tp=texture2D(T,vec2(v.x,.5)).r*255.;float k=clamp((p.y-tp)/85.,0.,1.);k*=k;
  float ph=p.x*.03+t*1.5;float a=g*(.62+.38*sin(t*.37));
  float dx=k*a*(3.*sin(ph)+1.4*sin(ph*2.1+t*.8));float dy=k*a*(1.6*sin(ph*1.4+t*1.2+1.));
  vec4 c=texture2D(B,(p-vec2(dx,dy))/S);c.rgb*=1.+.10*k*a*cos(ph*1.6+t*1.1);gl_FragColor=c;}`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const la=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  const tex=(u,unit)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(pr,u),unit);return t};
  tex("T",1);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,TOP.length,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array(TOP.map(x=>Math.max(0,Math.min(255,Math.round(x))))));
  const ut=gl.getUniformLocation(pr,"t"),ug=gl.getUniformLocation(pr,"g");
  const img=new Image();img.src="photos/papel.webp";
  const bg=new Image();bg.src="photos/terrasse-fond.webp";
  let pret=0;const go=()=>{if(++pret<2)return;
    tex("B",0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    fond.src=bg.src;place();$("#vent").hidden=false;requestAnimationFrame(boucle)};
  img.onload=go;bg.onload=go;
  function place(){
    const r=scene.getBoundingClientRect(),s=Math.max(r.width/W,r.height/H);
    const ox=(r.width-W*s)/2,oy=(r.height-H*s)/2,dpr=Math.min(2,devicePixelRatio||1);
    Object.assign(cv.style,{left:ox+"px",top:(oy+Y0*s)+"px",width:W*s+"px",height:BH*s+"px"});
    cv.width=Math.round(W*s*dpr);cv.height=Math.round(BH*s*dpr);gl.viewport(0,0,cv.width,cv.height);
  }
  addEventListener("resize",place);
  let rafale=0,visible=true;
  scene.addEventListener("pointermove",e=>{rafale=Math.min(1.6,rafale+Math.abs(e.movementX||0)*.004)},{passive:true});
  new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(scene);
  const t0=performance.now();
  function boucle(now){
    requestAnimationFrame(boucle);if(!visible)return;
    rafale*=.985;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(ut,(now-t0)/1000);gl.uniform1f(ug,1+rafale);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
})();

/* ---------- réservation sur les vraies photos ---------- */
const TABLES={
  salle:[{x:440,y:930,c:2,t:"la table bleue et jaune, au milieu de la salle"},{x:320,y:795,c:4,t:"la table près de la chaise orange"},{x:130,y:735,c:6,t:"la grande tablée, côté fenêtre"},{x:1030,y:1060,c:2,t:"la table rouge, côté comptoir"}],
  terrasse:[{x:370,y:1100,c:2,t:"la table ronde au premier rang"},{x:800,y:770,c:2,t:"la table ronde près du mur"},{x:300,y:660,c:4,t:"le coin du fond, sous les guirlandes"}]
};
let lieu="salle",table=null,nb=2,heure=null;
const zone=$("#lieu"),lum=$("#lumiere"),choix=$("#choix-table");
function pins(){
  $$(".pt").forEach(p=>p.remove());
  TABLES[lieu].forEach((tb,i)=>{
    const b=document.createElement("button");b.type="button";b.className="pt";b.setAttribute("aria-pressed","false");
    b.style.left=tb.x/1080*100+"%";b.style.top=tb.y/1351*100+"%";
    b.setAttribute("aria-label",`Choisir ${tb.t}, ${tb.c} couverts`);
    b.innerHTML=`<span>${tb.c} couverts</span>`;
    b.onclick=()=>choisir(i,b);zone.append(b);
  });
}
function choisir(i,b){
  const tb=TABLES[lieu][i];table=tb;
  $$(".pt").forEach(p=>p.setAttribute("aria-pressed",p===b));
  lum.style.left=b.style.left;lum.style.top=b.style.top;lum.classList.remove("on");void lum.offsetWidth;lum.classList.add("on");
  zone.classList.add("choisi");$("#ticket").classList.remove("on");
  choix.innerHTML=`Vous avez choisi <b>${tb.t}</b> (${lieu==="salle"?"en salle":"en terrasse"}).`;
  nb=tb.c;$("#nb").textContent=nb;
}
$$(".bascule button").forEach(b=>b.onclick=()=>{
  lieu=b.dataset.lieu;table=null;
  $$(".bascule button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  $$(".vue").forEach(v=>v.hidden=v.dataset.vue!==lieu);
  lum.classList.remove("on");zone.classList.remove("choisi");
  choix.textContent=lieu==="salle"?"Touchez une table sur la photo, ou laissez-nous choisir.":"La terrasse, sous les papel picado : touchez une table.";
  pins();
});
pins();
$("#moins").onclick=()=>{nb=Math.max(1,nb-1);$("#nb").textContent=nb};
$("#plus").onclick=()=>{nb=Math.min(30,nb+1);$("#nb").textContent=nb};
const d=$("#date"),auj=new Date();d.min=auj.toISOString().slice(0,10);
const dem=new Date(auj);dem.setDate(dem.getDate()+1);d.value=dem.toISOString().slice(0,10);
function heures(){
  const h=$("#heures");h.textContent="";heure=null;
  const l=$("#service").value==="midi"?["12:00","12:30","13:00","13:30"]:["19:00","19:30","20:00","20:30","21:00","21:30"];
  l.forEach((x,i)=>{const b=document.createElement("button");b.type="button";b.textContent=x.replace(":","h");b.setAttribute("aria-pressed","false");
    b.onclick=()=>{heure=b.textContent;$$("#heures button").forEach(y=>y.setAttribute("aria-pressed",y===b))};h.append(b)});
}
$("#service").onchange=heures;heures();
$("#carnet").addEventListener("submit",e=>{
  e.preventDefault();
  if($("#site").value)return;
  const nom=$("#nom"),em=$("#email");
  if(!heure){$("#heures button").focus();$("#heures").animate([{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"none"}],{duration:250});return}
  if(!nom.value.trim()){nom.focus();return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())){em.focus();return}
  const dt=new Date(d.value+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
  const t=$("#ticket");
  t.innerHTML=`<strong>Table pour ${nb}</strong>${dt} à ${heure}, ${lieu==="salle"?"en salle":"en terrasse"}${table?", "+table.t:""}.<small>Ceci est une démo : rien n'a été envoyé. Sur le vrai site, la demande arrive au restaurant et vous recevez la confirmation par e-mail.</small>`;
  t.querySelector("strong").textContent=`Table pour ${nb} · ${nom.value.trim().slice(0,40)}`;
  t.classList.add("on");
});

/* ---------- rail des assiettes ---------- */
const rail=$("#rail");
const pas=()=>rail.querySelector("figure").offsetWidth+18;
$("#prec").onclick=()=>rail.scrollBy({left:-pas()*2,behavior:"smooth"});
$("#suiv").onclick=()=>rail.scrollBy({left:pas()*2,behavior:"smooth"});
let x0=null,s0=0,bouge=false;
rail.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;x0=e.clientX;s0=rail.scrollLeft;bouge=false});
addEventListener("pointermove",e=>{if(x0===null)return;const dx=e.clientX-x0;if(Math.abs(dx)>4){bouge=true;rail.classList.add("tire")}rail.scrollLeft=s0-dx});
addEventListener("pointerup",()=>{if(x0!==null){x0=null;rail.classList.remove("tire")}});

/* ---------- soirée : léger parallaxe ---------- */
const so=$("#soiree");
if(!reduce)addEventListener("scroll",()=>{const r=so.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;so.style.transform=`translateY(${(r.top/innerHeight)*-8}%)`},{passive:true});
})();

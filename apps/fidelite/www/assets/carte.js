(function(){
  'use strict';
  var B=document.getElementById('body'),API=B.dataset.api,SLUG=B.dataset.slug,INI=B.dataset.ini,SHOP=B.dataset.shop;
  var $=function(id){return document.getElementById(id)};
  var EN=document.documentElement.lang==='en';
  var TX={
    'Erreur':'Error','Carte de fidélité':'Loyalty card','Passages':'Visits',
    'Carte complète, la roue vous attend':'Card complete, the wheel awaits',
    'Au {n}<sup>e</sup> passage, un cadeau à gagner':'On visit {n}, a prize to win',
    'Carte complète':'Card complete','{n} passages validés. Votre cadeau vous attend.':'{n} visits validated. Your prize is waiting.',
    'Tourner la roue':'Spin the wheel','Valider mon passage':'Validate my visit',
    'Récupérer ma carte':'Recover my card',
    'Tapez le numéro de votre ancienne carte, puis demandez au commerçant de taper son code.':'Type your previous card number, then ask the merchant to type their code.',
    'Validation en caisse':'Validation at the till',
    'Tendez votre téléphone : le commerçant tape son code secret.':'Hand over your phone: the merchant types their secret code.',
    'Votre carte est récupérée.':'Your card has been recovered.','Connexion impossible':'Connection failed'
  };
  function T(s,n){var r=EN&&TX[s]||s;return n==null?r:r.replace('{n}',n)}
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var S=null,busy=false,mode='stamp',typed='';
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var CHECK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';
  var GIFT='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="6" width="12" height="8" rx="1"/><path d="M8 6v8M2 9.5h12M8 6C7 3 4.2 3 4.6 4.9 5 6.4 8 6 8 6s3 .4 3.4-1.1C11.8 3 9 3 8 6z"/></svg>';
  var GUIL=(function(){var s='<svg class="deco guil" viewBox="0 0 200 200">';for(var i=0;i<20;i++){var r=16+i*4.4;s+='<ellipse cx="100" cy="100" rx="'+r.toFixed(1)+'" ry="'+(r*.6).toFixed(1)+'" transform="rotate('+(i*9)+' 100 100)"/>'}return s+'</svg>'})();
  function deco(){return GUIL+'<i class="deco sheen"></i>'}

  function call(data){
    data.c=SLUG;
    return fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data)})
      .then(function(r){return r.json().then(function(j){if(!r.ok){var e=new Error(j.error||T('Erreur'));e.bad=j.bad;throw e}return j})});
  }

  function render(anim){
    var full=S.stamps>=S.total,h=deco()+'<div class="pass-top"><span>'+T('Carte de fidélité')+'</span><span>'+esc(S.number)+'</span></div>';
    h+='<div class="pass-val"><div><small>'+T('Passages')+'</small><b'+(anim>=0?' class="tick"':'')+'>'+S.stamps+'<span>/ '+S.total+'</span></b></div><div class="gift">'+(full?T('Carte complète, la roue vous attend'):T('Au {n}<sup>e</sup> passage, un cadeau à gagner',S.total))+'</div></div><div class="stamps">';
    for(var i=0;i<S.total;i++){var on=i<S.stamps,last=i===S.total-1;h+='<div class="st'+(on?' on':'')+(last?' last':'')+(i===anim?' pop':'')+'">'+(last?GIFT:(on?CHECK:''))+'</div>'}
    $('pass').innerHTML=h+'</div>';
    $('passBack').innerHTML=deco()+'<div class="pass-top"><span>'+T('Carte de fidélité')+'</span><span>'+esc(S.number)+'</span></div><div class="bk"><div class="bk-ic">'+GIFT+'</div><b>'+T('Carte complète')+'</b><small>'+T('{n} passages validés. Votre cadeau vous attend.',S.total)+'</small></div>';
    $('flip').classList.toggle('flipped',full);
    var mb=$('mainBtn');mb.disabled=false;mb.textContent=full?T('Tourner la roue'):T('Valider mon passage');
    $('vBlk').hidden=!S.vouchers.length;
    $('vList').innerHTML=S.vouchers.map(function(v){return '<li><span>'+esc(v.prize)+'</span><b>'+esc(v.code)+'</b></li>'}).join('');
    $('hBlk').hidden=!S.history.length;
    $('hist').innerHTML=S.history.map(function(x){return '<li><span>'+esc(x[0])+'</span><span>'+esc(x[1])+'</span></li>'}).join('');
    if(anim>=0){var c=$('card3d');c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}
  }

  /* feuille du code commerçant */
  function openSheet(m){mode=m;typed='';dots();$('shErr').textContent='';
    var r=m==='restore';$('restoreNo').hidden=!r;$('restoreNo').value='';
    $('shTitle').textContent=r?T('Récupérer ma carte'):T('Validation en caisse');
    $('shSub').textContent=r?T('Tapez le numéro de votre ancienne carte, puis demandez au commerçant de taper son code.'):T('Tendez votre téléphone : le commerçant tape son code secret.');
    document.body.classList.add('open');if(r)setTimeout(function(){$('restoreNo').focus()},300)}
  function closeSheet(){document.body.classList.remove('open')}
  function dots(){var d=$('dots').children;for(var i=0;i<4;i++)d[i].classList.toggle('on',i<typed.length)}
  function bad(msg){var d=$('dots');d.classList.remove('err');void d.offsetWidth;d.classList.add('err');$('shErr').textContent=msg;setTimeout(function(){typed='';dots()},400)}
  $('pad').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||busy)return;
    if(b.dataset.k==='x'){closeSheet();return}
    if(b.dataset.k==='b'){typed=typed.slice(0,-1);dots();return}
    if(typed.length>=4)return;typed+=b.textContent;dots();$('shErr').textContent='';
    if(typed.length===4){busy=true;
      var req=mode==='restore'?{a:'restore',pin:typed,number:$('restoreNo').value}:{a:'stamp',pin:typed};
      call(req).then(function(j){busy=false;closeSheet();var before=S?S.stamps:0;S=j;
        if(mode==='restore'){render();toast(T('Votre carte est récupérée.'));return}
        setTimeout(function(){render(S.stamps-1);if(S.stamps>=S.total){$('flip').classList.remove('flipped');setTimeout(function(){$('flip').classList.add('flipped');setTimeout(function(){layer('wheelLayer')},1400)},700)}},250)})
      .catch(function(e){busy=false;bad(e.message)});
    }
  });
  $('sheetBg').addEventListener('click',closeSheet);
  $('restoreBtn').addEventListener('click',function(){openSheet('restore')});

  $('mainBtn').addEventListener('click',function(){if(!S)return;S.stamps>=S.total?layer('wheelLayer'):openSheet('stamp')});
  $('laterBtn').addEventListener('click',function(){layer(null)});
  $('okBtn').addEventListener('click',function(){layer(null);render();window.scrollTo(0,0)});

  /* roue */
  function drawWheel(){
    var n=S.prizes.length,c=128,R=110,A=360/n,s='<defs><radialGradient id="shade" cx="50%" cy="50%" r="50%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient><filter id="bglow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    s+='<circle cx="'+c+'" cy="'+c+'" r="127" fill="#17171A"/><circle cx="'+c+'" cy="'+c+'" r="126" fill="none" stroke="#2E2E33" stroke-width="1.5"/>';
    function pt(r,deg){var t=(deg-90)*Math.PI/180;return [(c+r*Math.cos(t)).toFixed(2),(c+r*Math.sin(t)).toFixed(2)]}
    function seg(i,r){var p0=pt(r,i*A),p1=pt(r,(i+1)*A);return 'M'+c+' '+c+'L'+p0[0]+' '+p0[1]+'A'+r+' '+r+' 0 0 1 '+p1[0]+' '+p1[1]+'Z'}
    var i;
    for(i=0;i<n;i++){
      var fill=i%2?'#FAFAF8':S.color,txt=i%2?'#0B0B0C':'#FFFFFF';
      if(n%2&&i===n-1)fill='#D9D9D6',txt='#0B0B0C';
      s+='<path class="sg" d="'+seg(i,R)+'" fill="'+fill+'"/>';
      var mid=(i+.5)*A,left=mid>180,lab=S.prizes[i]||'',lines=[lab];
      if(lab.length>10&&lab.indexOf(' ')>0){var w=lab.split(' '),best=1,bd=99;for(var j=1;j<w.length;j++){var d=Math.abs(w.slice(0,j).join(' ').length-w.slice(j).join(' ').length);if(d<bd){bd=d;best=j}}lines=[w.slice(0,best).join(' '),w.slice(best).join(' ')]}
      var ml=Math.max.apply(null,lines.map(function(l){return l.length})),fs=Math.min(12,Math.max(8,66/(ml*.58)));
      var tx=left?c-R+13:c+R-13,anc=left?'start':'end',ys=lines.length>1?[c-2,c+fs]:[c+4];
      s+='<g transform="rotate('+(left?mid+90:mid-90)+' '+c+' '+c+')">'+lines.map(function(l,j){return '<text x="'+tx+'" y="'+ys[j].toFixed(1)+'" text-anchor="'+anc+'" fill="'+txt+'" font-family="Geist,sans-serif" font-size="'+fs.toFixed(1)+'" font-weight="600">'+esc(l)+'</text>'}).join('')+'</g>';
    }
    s+='<circle cx="'+c+'" cy="'+c+'" r="'+R+'" fill="url(#shade)"/><path id="hl" d="'+seg(0,R)+'" fill="#FFE6A0"/>';
    for(i=0;i<n;i++){var q=pt(R,i*A);s+='<line x1="'+c+'" y1="'+c+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="rgba(0,0,0,.12)" stroke-width="1"/>'}
    s+='<circle cx="'+c+'" cy="'+c+'" r="'+R+'" fill="none" stroke="#0B0B0C" stroke-width="2"/>';
    for(i=0;i<n;i++){var g=pt(R-1,i*A);s+='<circle cx="'+g[0]+'" cy="'+g[1]+'" r="3.4" fill="#F2F2F0" stroke="#8A8A90" stroke-width="1"/>'}
    for(i=0;i<24;i++){var bb=pt(119,i*15);s+='<circle class="bulb" cx="'+bb[0]+'" cy="'+bb[1]+'" r="3.3"/>'}
    $('wheel').innerHTML='<svg viewBox="0 0 256 256">'+s+'</svg>';
  }
  var angle=0,spinning=false,ptrA=0,chase=0,blink=0;
  function bulbsSet(fn){var b=document.querySelectorAll('#wheel .bulb');for(var i=0;i<b.length;i++)b[i].classList.toggle('on',fn(i))}
  setInterval(function(){
    if(!$('wheelLayer').classList.contains('show')||spinning)return;chase++;
    if(blink>0){blink--;bulbsSet(function(i){return (i+chase)%2===0});return}
    bulbsSet(function(i){return (i+chase)%3===0});
  },reduce?1000:180);
  (function ptrLoop(){ptrA*=.8;if(Math.abs(ptrA)<.2)ptrA=0;$('ptr').style.transform='translateX(-50%) rotate('+ptrA.toFixed(2)+'deg)';requestAnimationFrame(ptrLoop)})();
  function spin(){
    if(spinning||busy)return;busy=true;$('spinBtn').disabled=true;$('laterBtn').disabled=true;
    call({a:'spin'}).then(function(j){
      busy=false;spinning=true;
      var n=S.prizes.length,A=360/n,k=j.k;
      var target=360-(k+.5)*A+(Math.random()*.6-.3)*A;
      var base=angle-(angle%360),end=base+360*7+target,start=angle,dur=reduce?50:6200,t0=performance.now(),last=Math.floor(start/A);
      $('hl').classList.remove('go');
      (function frame(now){
        var t=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-t,4);
        angle=start+(end-start)*e;$('wheel').style.transform='rotate('+angle.toFixed(2)+'deg)';
        var sg=Math.floor(angle/A);if(sg!==last){last=sg;if(ptrA>-12)ptrA=-26;if(navigator.vibrate&&!reduce&&t<.9)try{navigator.vibrate(4)}catch(x){}}
        var st=Math.floor(angle/9);bulbsSet(function(i){return (i+st)%4===0});
        if(t<1)requestAnimationFrame(frame);else won(j,k);
      })(t0);
    }).catch(function(e){busy=false;$('spinBtn').disabled=false;$('laterBtn').disabled=false;toast(e.message)});
  }
  function won(j,k){
    var hl=$('hl');hl.setAttribute('d',document.querySelectorAll('#wheel .sg')[k].getAttribute('d'));
    hl.classList.remove('go');void hl.getBoundingClientRect();hl.classList.add('go');
    blink=12;spinning=false;
    setTimeout(function(){
      $('spinBtn').disabled=false;$('laterBtn').disabled=false;
      $('won').textContent=j.prize;$('wcode').textContent=j.code;
      S=j;layer('wonLayer');confetti();
    },reduce?100:1500);
  }
  $('spinBtn').addEventListener('click',spin);
  function layer(id){['wheelLayer','wonLayer'].forEach(function(x){$(x).classList.toggle('show',x===id)});if(id==='wheelLayer')drawWheel()}
  function confetti(){
    if(reduce)return;
    var cv=$('confetti'),dpr=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;var x=cv.getContext('2d');x.scale(dpr,dpr);
    var cols=[S.color,'#FFFFFF','#F4B400','#FFE6A0','#D9D9D6'],P=[];
    for(var i=0;i<160;i++){var a=-Math.PI/2+(Math.random()-.5)*2.2,v=7+Math.random()*10;
      P.push({x:W/2+(Math.random()-.5)*40,y:H*.42,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:4+Math.random()*5,h:7+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length],f:Math.random()*6})}
    var t0=performance.now();
    (function f(now){var t=now-t0;x.clearRect(0,0,W,H);
      P.forEach(function(p){p.vy+=.3;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.f+=.2;
        x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.f));x.globalAlpha=Math.max(0,1-t/3200);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});
      if(t<3200)requestAnimationFrame(f);else x.clearRect(0,0,W,H)})(t0);
  }
  var tt;function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},3600)}

  call({a:'state'}).then(function(j){S=j;render()}).catch(function(e){$('mainBtn').textContent=T('Connexion impossible');toast(e.message)});
})();

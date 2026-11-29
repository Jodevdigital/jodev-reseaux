(function(){
  var COLORS=['#8E2F22','#1E4D3A','#1F3B66','#A86A12','#0B0B0C'];
  var state={shop:'Maison Lefort',total:10,stamps:7,pin:'1234',brand:COLORS[0],
    prizes:['Un café','Une viennoiserie','-10 %','Une baguette','Un dessert','Double tampon']};
  var $=function(id){return document.getElementById(id)};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var CHECK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';
  var GIFT='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="6" width="12" height="8" rx="1"/><path d="M8 6v8M2 9.5h12M8 6C7 3 4.2 3 4.6 4.9 5 6.4 8 6 8 6s3 .4 3.4-1.1C11.8 3 9 3 8 6z"/></svg>';

  function initials(){var w=state.shop.replace(/[^A-Za-zÀ-ÿ ]/g,'').trim().split(/\s+/);return ((w[0]||'J')[0]+((w[1]||w[0]||'D')[0])).toUpperCase()}

  var GUIL=(function(){var s='<svg class="deco guil" viewBox="0 0 200 200">';for(var i=0;i<20;i++){var r=16+i*4.4;s+='<ellipse cx="100" cy="100" rx="'+r.toFixed(1)+'" ry="'+(r*.6).toFixed(1)+'" transform="rotate('+(i*9)+' 100 100)"/>'}return s+'</svg>'})();
  function deco(){return GUIL+'<i class="deco sheen"></i>'}
  function passHTML(stamps,anim){
    var full=stamps>=state.total,h=deco()+'<div class="pass-top"><span>Carte de fidélité</span><span>N° 0142</span></div>';
    h+='<div class="pass-val"><div><small>Passages</small><b'+(anim>=0?' class="tick"':'')+'>'+stamps+'<span>/ '+state.total+'</span></b></div><div class="gift">'+(full?'Carte complète, la roue vous attend':'Au '+state.total+'<sup>e</sup> passage, un cadeau à gagner')+'</div></div><div class="stamps">';
    for(var i=0;i<state.total;i++){var on=i<stamps,last=i===state.total-1;
      h+='<div class="st'+(on?' on':'')+(last?' last':'')+(i===anim?' pop':'')+'">'+(last?GIFT:(on?CHECK:''))+'</div>';}
    return h+'</div>';
  }
  function renderPass(anim){
    $('pass').innerHTML=passHTML(state.stamps,anim);
    $('passBack').innerHTML=deco()+'<div class="pass-top"><span>Carte de fidélité</span><span>N° 0142</span></div><div class="bk"><div class="bk-ic">'+GIFT+'</div><b>Carte complète</b><small>'+state.total+' passages validés. Votre cadeau vous attend.</small></div>';
    if(anim>=0){var c=$('card3d');c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit')}
    $('miniPass').innerHTML=passHTML(Math.min(state.stamps,state.total),-1);
    var full=state.stamps>=state.total;
    $('mainBtn').textContent=full?'Tourner la roue':'Valider mon passage';
  }
  var hist=[['Mardi 24 nov.','+1 passage'],['Samedi 21 nov.','+1 passage'],['Jeudi 19 nov.','+1 passage']];
  function renderHist(){$('hist').innerHTML=hist.slice(0,3).map(function(x){return '<li><span>'+x[0]+'</span><span>'+x[1]+'</span></li>'}).join('')}

  function setShop(n){
    state.shop=n||'Votre commerce';
    document.querySelectorAll('[data-shop]').forEach(function(e){e.textContent=state.shop});
    document.querySelectorAll('[data-ini]').forEach(function(e){e.textContent=initials()});
    if(document.getElementById('pass').innerHTML)renderPass();
  }
  function setBrand(c){
    state.brand=c;document.documentElement.style.setProperty('--brand',c);
    document.querySelectorAll('.sw').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.c===c))});
    drawWheel();
  }

  function drawWheel(){
    var n=state.prizes.length,c=128,R=110,S=360/n,s='<defs><radialGradient id="shade" cx="50%" cy="50%" r="50%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient><filter id="bglow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    s+='<circle cx="'+c+'" cy="'+c+'" r="127" fill="#17171A"/><circle cx="'+c+'" cy="'+c+'" r="126" fill="none" stroke="#2E2E33" stroke-width="1.5"/>';
    function pt(r,deg){var t=(deg-90)*Math.PI/180;return [(c+r*Math.cos(t)).toFixed(2),(c+r*Math.sin(t)).toFixed(2)]}
    function seg(i,r){var p0=pt(r,i*S),p1=pt(r,(i+1)*S);return 'M'+c+' '+c+'L'+p0[0]+' '+p0[1]+'A'+r+' '+r+' 0 0 1 '+p1[0]+' '+p1[1]+'Z'}
    for(var i=0;i<n;i++){
      var fill=i%2?'#FAFAF8':state.brand,txt=i%2?'#0B0B0C':'#FFFFFF';
      s+='<path d="'+seg(i,R)+'" fill="'+fill+'"/>';
      var mid=(i+.5)*S,left=mid>180,lab=state.prizes[i]||'',lines=[lab];
      if(lab.length>10&&lab.indexOf(' ')>0){var w=lab.split(' '),best=1,bd=99;for(var j=1;j<w.length;j++){var d=Math.abs(w.slice(0,j).join(' ').length-w.slice(j).join(' ').length);if(d<bd){bd=d;best=j}}lines=[w.slice(0,best).join(' '),w.slice(best).join(' ')]}
      var ml=Math.max.apply(null,lines.map(function(l){return l.length})),fs=Math.min(12,Math.max(8,66/(ml*.58)));
      var tx=left?c-R+13:c+R-13,anc=left?'start':'end',ys=lines.length>1?[c-2,c+fs]:[c+4];
      s+='<g transform="rotate('+(left?mid+90:mid-90)+' '+c+' '+c+')">'+lines.map(function(l,j){return '<text x="'+tx+'" y="'+ys[j].toFixed(1)+'" text-anchor="'+anc+'" fill="'+txt+'" font-family="Geist,sans-serif" font-size="'+fs.toFixed(1)+'" font-weight="600">'+esc(l)+'</text>'}).join('')+'</g>';
    }
    s+='<circle cx="'+c+'" cy="'+c+'" r="'+R+'" fill="url(#shade)"/><path id="hl" d="'+seg(0,R)+'" fill="#FFE6A0"/>';
    for(i=0;i<n;i++){var q=pt(R,i*S);s+='<line x1="'+c+'" y1="'+c+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="rgba(0,0,0,.12)" stroke-width="1"/>'}
    s+='<circle cx="'+c+'" cy="'+c+'" r="'+R+'" fill="none" stroke="#0B0B0C" stroke-width="2"/>';
    for(i=0;i<n;i++){var g=pt(R-1,i*S);s+='<circle cx="'+g[0]+'" cy="'+g[1]+'" r="3.4" fill="#F2F2F0" stroke="#8A8A90" stroke-width="1"/>'}
    for(i=0;i<24;i++){var bb=pt(119,i*15);s+='<circle class="bulb" cx="'+bb[0]+'" cy="'+bb[1]+'" r="3.3"/>'}
    $('wheel').innerHTML='<svg viewBox="0 0 256 256">'+s+'</svg>';
    winK=-1;
  }

  /* roue : rotation physique, ampoules, languette */
  var angle=0,spinning=false,ptrA=0,chase=0,winK=-1,blink=0;
  function bulbsSet(fn){var b=document.querySelectorAll('#wheel .bulb');for(var i=0;i<b.length;i++)b[i].classList.toggle('on',fn(i))}
  setInterval(function(){
    if(!$('wheelLayer').classList.contains('show')||spinning)return;
    chase++;
    if(blink>0){blink--;bulbsSet(function(i){return (i+chase)%2===0});return}
    bulbsSet(function(i){return (i+chase)%3===0});
  },reduce?1000:180);
  function ptrLoop(){ptrA*=.8;if(Math.abs(ptrA)<.2)ptrA=0;$('ptr').style.transform='translateX(-50%) rotate('+ptrA.toFixed(2)+'deg)';requestAnimationFrame(ptrLoop)}
  requestAnimationFrame(ptrLoop);
  function spin(){
    if(spinning)return;spinning=true;$('spinBtn').style.opacity='.35';
    var n=state.prizes.length,S=360/n,k=Math.floor(Math.random()*n);
    var target=360-(k+.5)*S+(Math.random()*.6-.3)*S;
    var base=angle-(angle%360),end=base+360*7+target,start=angle,dur=reduce?50:6200,t0=performance.now(),last=Math.floor(start/S);
    $('hl').classList.remove('go');
    (function frame(now){
      var t=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-t,4);
      angle=start+(end-start)*e;$('wheel').style.transform='rotate('+angle.toFixed(2)+'deg)';
      var sg=Math.floor(angle/S);if(sg!==last){last=sg;if(ptrA>-12)ptrA=-26}
      var st=Math.floor(angle/9);bulbsSet(function(i){return (i+st)%4===0});
      if(t<1)requestAnimationFrame(frame);else won(k);
    })(t0);
  }
  function won(k){
    var hl=$('hl');hl.setAttribute('d',document.querySelectorAll('#wheel path')[k].getAttribute('d'));
    hl.classList.remove('go');void hl.getBoundingClientRect();hl.classList.add('go');
    blink=12;spinning=false;
    setTimeout(function(){
      $('spinBtn').style.opacity='';
      $('won').textContent=state.prizes[k];
      var vc=initials()+'-'+Math.floor(1000+Math.random()*9000);$('wcode').textContent=vc;
      vouchers.unshift([vc,state.prizes[k],'N° 0142',"À l'instant",false]);renderRew(vc);
      layer('wonLayer');confetti();
      bump('k3');pushFeed('w','N° 0142 a gagné : '+state.prizes[k].toLowerCase());
      rows[0][3]='Cadeau gagné';rows[0][1]=state.total;renderRows();
    },reduce?100:1500);
  }
  function layer(id){
    ['wheelLayer','wonLayer'].forEach(function(x){$(x).classList.toggle('show',x===id)});
    $('screen').classList.toggle('dark',!!id);
  }
  function confetti(){
    if(reduce)return;
    var cv=$('confetti'),sc=$('screen'),dpr=Math.min(2,devicePixelRatio||1),W=sc.clientWidth,H=sc.clientHeight;
    cv.width=W*dpr;cv.height=H*dpr;var x=cv.getContext('2d');x.scale(dpr,dpr);
    var cols=[state.brand,'#FFFFFF','#F4B400','#FFE6A0','#D9D9D6'],P=[];
    for(var i=0;i<150;i++){var a=-Math.PI/2+(Math.random()-.5)*2.2,v=6+Math.random()*9;
      P.push({x:W/2+(Math.random()-.5)*40,y:H*.42,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:4+Math.random()*5,h:7+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%cols.length],f:Math.random()*6})}
    var t0=performance.now();
    (function f(now){var t=now-t0;x.clearRect(0,0,W,H);
      P.forEach(function(p){p.vy+=.28;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.f+=.2;
        x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.f));x.globalAlpha=Math.max(0,1-t/3200);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()});
      if(t<3200)requestAnimationFrame(f);else x.clearRect(0,0,W,H)})(t0);
  }
  function flipCard(on){$('flip').classList.toggle('flipped',on)}

  /* inclinaison de la carte */
  (function(){var c=$('card3d'),tl=$('tilt');
    c.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      c.classList.add('hov');tl.style.transform='rotateY('+(px*16).toFixed(2)+'deg) rotateX('+(-py*14).toFixed(2)+'deg)';c.style.setProperty('--sx',(px*90).toFixed(1)+'%')});
    c.addEventListener('pointerleave',function(){c.classList.remove('hov');tl.style.transform=''});
  })();

  var typed='';
  function openSheet(){typed='';dots();$('screen').classList.add('open')}
  function closeSheet(){$('screen').classList.remove('open')}
  function dots(){var d=$('dots').children;for(var i=0;i<4;i++)d[i].classList.toggle('on',i<typed.length)}
  $('pad').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.k==='x'){closeSheet();return}
    if(b.dataset.k==='b'){typed=typed.slice(0,-1);dots();return}
    if(typed.length>=4)return;typed+=b.textContent;dots();
    if(typed.length===4)setTimeout(function(){
      if(typed===state.pin){closeSheet();setTimeout(addStamp,250)}
      else{var d=$('dots');d.classList.remove('err');void d.offsetWidth;d.classList.add('err');setTimeout(function(){typed='';dots()},400)}
    },150);
  });
  $('sheetBg').addEventListener('click',closeSheet);

  function addStamp(){
    if(state.stamps>=state.total)return;
    state.stamps++;renderPass(state.stamps-1);
    hist.unshift(["Aujourd'hui",'+1 passage']);renderHist();
    bump('k2');chartToday();pushFeed('s','N° 0142 : passage validé');
    clients[0][2]=state.stamps;clients[0][3]="À l'instant";renderCli('N° 0142');
    rows[0][1]=state.stamps;rows[0][2]="À l'instant";rows[0][3]=state.stamps>=state.total?'Carte complète':'Actif';renderRows();
    if(state.stamps>=state.total)setTimeout(function(){flipCard(true);setTimeout(function(){toast('Carte complète : la roue des cadeaux est débloquée.')},900)},700);
  }
  $('mainBtn').addEventListener('click',function(){state.stamps>=state.total?layer('wheelLayer'):openSheet()});
  $('spinBtn').addEventListener('click',spin);
  $('restartBtn').addEventListener('click',function(){state.stamps=0;renderPass();layer(null);flipCard(false);$('appv').scrollTop=0;rows[0][1]=0;rows[0][3]='Nouvelle carte';renderRows()});
  $('fillBtn').addEventListener('click',function(){
    layer(null);closeSheet();flipCard(false);
    var start=state.stamps,i=start;
    (function next(){ if(i<state.total){state.stamps=++i;renderPass(i-1);setTimeout(next,reduce?0:160)} else setTimeout(function(){flipCard(true);setTimeout(function(){layer('wheelLayer')},1500)},500)})();
    if(innerWidth<1100)document.querySelector('.phone').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
  });
  $('reviewBtn').addEventListener('click',function(){bump('k4');pushFeed('g','Un client a ouvert votre page d\'avis Google');toast('Dans la vraie version, ce bouton ouvre directement la page d\'avis Google de '+state.shop+'.')});
  var tt;function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},3400)}
  function bump(id){var e=$(id);e.textContent=String(+e.textContent+1);e.classList.add('bump');setTimeout(function(){e.classList.remove('bump')},900)}

  /* graphique */
  var data=[9,12,10,14,11,16,18,8,13,12,15,17,19,21,10,14,13,16,18,20,23,11,15,14,17,19,22,24,13,18];
  function drawChart(){
    var W=520,H=150,max=30,n=data.length,step=W/(n-1),pts=data.map(function(v,i){return [i*step,H-8-(v/max)*(H-16)]});
    var line=pts.map(function(p,i){return (i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('');
    var grid='';for(var g=1;g<4;g++){var y=(H/4)*g;grid+='<line x1="0" x2="'+W+'" y1="'+y+'" y2="'+y+'" stroke="#EEEEEB" stroke-width="1"/>'}
    var last=pts[n-1];
    $('chart').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none">'+grid+'<path d="'+line+'L'+W+' '+H+'L0 '+H+'Z" fill="rgba(11,11,12,.05)"/><path d="'+line+'" fill="none" stroke="#0B0B0C" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="4" fill="var(--brand)" stroke="#fff" stroke-width="2"/></svg>';
  }
  function chartToday(){data[data.length-1]++;drawChart()}

  var feed=[['s','N° 0139 : passage validé','4 min'],['w','N° 0087 a gagné : un café','22 min'],['g','Un client a ouvert votre page d\'avis Google','1 h'],['s','Nouvelle carte : N° 0141','2 h']];
  function renderFeed(f){$('feed').innerHTML=feed.slice(0,4).map(function(x,i){return '<li'+(f&&i===0?' class="fresh"':'')+'><span class="dot '+x[0]+'"></span><p>'+esc(x[1])+'</p><time>'+x[2]+'</time></li>'}).join('')}
  function pushFeed(t,m){feed.unshift([t,m,'maintenant']);renderFeed(true)}

  var rows=[['N° 0142',7,'Mardi','Actif'],['N° 0139',4,'Il y a 4 min','Actif'],['N° 0087',0,'Il y a 22 min','Cadeau gagné'],['N° 0141',1,'Il y a 2 h','Nouvelle carte'],['N° 0120',9,'Hier','Actif']];
  function renderRows(){$('tbody').innerHTML=rows.map(function(r){var p=Math.min(r[1],state.total);return '<tr><td class="num">'+r[0]+'</td><td><span class="prog"><i><b style="width:'+(p/state.total*100)+'%"></b></i>'+p+'/'+state.total+'</span></td><td>'+r[2]+'</td><td><span class="badge'+(r[3]==='Cadeau gagné'||r[3]==='Carte complète'?' ok':'')+'">'+r[3]+'</span></td></tr>'}).join('')}

  /* navigation de l'espace */
  $('sideNav').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    $('sideNav').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-current',String(x===b))});
    ['dash','cli','rew','qr','set'].forEach(function(v){$('v-'+v).classList.toggle('on',b.dataset.v===v)})});

  $('sw').innerHTML=COLORS.map(function(c){return '<button type="button" class="sw" data-c="'+c+'" style="background:'+c+'" aria-label="Couleur"></button>'}).join('');
  $('sw').addEventListener('click',function(e){var b=e.target.closest('.sw');if(b)setBrand(b.dataset.c)});
  $('fShop').addEventListener('input',function(e){setShop(e.target.value.trim())});
  $('fPin').addEventListener('input',function(e){e.target.value=e.target.value.replace(/\D/g,'');if(e.target.value.length===4){state.pin=e.target.value;document.querySelectorAll('.pin-v').forEach(function(x){x.textContent=state.pin})}});
  $('seg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    $('seg').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
    state.total=+b.dataset.n;state.stamps=Math.min(state.stamps,state.total-1);renderPass();renderRows();renderCli();
    layer(null);flipCard(false)});
  $('prizes').innerHTML=state.prizes.map(function(p,i){return '<input class="inp" data-i="'+i+'" value="'+esc(p)+'" maxlength="18" aria-label="Cadeau '+(i+1)+'">'}).join('');
  $('prizes').addEventListener('input',function(e){state.prizes[+e.target.dataset.i]=e.target.value||'Surprise';drawWheel()});

  /* clients */
  var clients=[['N° 0142','12 oct.',7,'Mardi'],['N° 0141','28 nov.',1,'Il y a 2 h'],['N° 0139','3 nov.',4,'Il y a 4 min'],['N° 0120','15 sept.',9,'Hier'],['N° 0118','9 sept.',8,'Samedi'],['N° 0104','30 août',2,'Il y a 6 jours'],['N° 0099','21 août',10,'Jeudi'],['N° 0087','2 août',0,'Il y a 22 min'],['N° 0063','11 juil.',5,'Lundi'],['N° 0041','27 juin',3,'Il y a 2 sem.']];
  var cliF='all';
  function renderCli(flash){
    var q=$('cliSearch').value.replace(/\D/g,'');
    $('cliBody').innerHTML=clients.filter(function(c){var p=Math.min(c[2],state.total);
      if(q&&c[0].replace(/\D/g,'').indexOf(q)<0)return false;
      if(cliF==='near')return p>=state.total-2&&p<state.total;
      if(cliF==='done')return p>=state.total||c[0]==='N° 0087';
      return true}).map(function(c){var p=Math.min(c[2],state.total),full=p>=state.total;
      return '<tr'+(flash===c[0]?' class="flash"':'')+'><td class="num">'+c[0]+'</td><td>'+c[1]+'</td><td><span class="prog"><i><b style="width:'+(p/state.total*100)+'%"></b></i>'+p+'/'+state.total+'</span></td><td>'+c[3]+'</td><td style="text-align:right">'+(full?'<span class="badge ok">Carte complète</span>':'<button class="plus" type="button" data-c="'+c[0]+'">+1 passage</button>')+'</td></tr>'}).join('')||'<tr><td colspan="5" style="color:var(--mute)">Aucune carte trouvée.</td></tr>';
  }
  $('cliSearch').addEventListener('input',function(){renderCli()});
  $('cliFilter').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;cliF=b.dataset.f;$('cliFilter').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});renderCli()});
  $('cliBody').addEventListener('click',function(e){var b=e.target.closest('.plus');if(!b)return;var id=b.dataset.c;
    if(id==='N° 0142'){addStamp();return}
    clients.forEach(function(c){if(c[0]===id){c[2]++;c[3]="À l'instant"}});bump('k2');chartToday();pushFeed('s',id+' : passage ajouté à la main');renderCli(id)});

  /* récompenses */
  var vouchers=[['ML-4821','Une viennoiserie','N° 0087',"Aujourd'hui",false],['ML-3307','Un café','N° 0099','Hier',false],['ML-9154','-10 %','N° 0112','Mardi',false],['ML-2268','Un dessert','N° 0075','Samedi',true],['ML-6410','Un café','N° 0058','Vendredi',true]];
  function renderRew(flash){
    $('rewBody').innerHTML=vouchers.slice(0,6).map(function(v){return '<tr'+(flash===v[0]?' class="flash"':'')+'><td class="num">'+v[0]+'</td><td>'+esc(v[1])+'</td><td class="num">'+v[2]+'</td><td>'+v[3]+'</td><td>'+(v[4]?'<span class="badge">Utilisé</span>':'<button class="use" type="button" data-v="'+v[0]+'">Marquer utilisé</button>')+'</td></tr>'}).join('');
    $('r1').textContent=vouchers.filter(function(v){return !v[4]}).length;
  }
  function useV(code){var c=code.trim().toUpperCase(),f=null;vouchers.forEach(function(v){if(v[0]===c)f=v});var m=$('vMsg');
    if(!f){m.className='vmsg no';m.textContent='Code inconnu. Vérifiez le code sur le téléphone du client.';return}
    if(f[4]){m.className='vmsg no';m.textContent='Ce bon a déjà été utilisé.';return}
    f[4]=true;m.className='vmsg ok';m.textContent='Bon valide : '+f[1].toLowerCase()+'. Il est maintenant marqué comme utilisé.';
    $('r2').textContent=String(+$('r2').textContent+1);renderRew(f[0]);pushFeed('w',f[2]+' a utilisé son bon : '+f[1].toLowerCase())}
  $('vBtn').addEventListener('click',function(){useV($('vCode').value)});
  $('vCode').addEventListener('keydown',function(e){if(e.key==='Enter')useV(this.value)});
  $('rewBody').addEventListener('click',function(e){var b=e.target.closest('.use');if(b)useV(b.dataset.v)});
  document.querySelectorAll('.dl').forEach(function(b){b.addEventListener('click',function(){var m=$('dlMsg');m.className='vmsg';m.style.color='var(--mute)';m.textContent='Dans la vraie version, le fichier se télécharge à vos couleurs.'})});

  setShop(state.shop);setBrand(state.brand);renderPass();renderHist();drawChart();renderFeed();renderRows();renderCli();renderRew();

  addEventListener('scroll',function(){$('nav').classList.toggle('scrolled',scrollY>8)},{passive:true});
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}})},{threshold:.1});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
})();

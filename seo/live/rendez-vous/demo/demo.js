(function(){
  var $=function(id){return document.getElementById(id)};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var DJ=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
  var DJL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  var MO=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  var MOL=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  var COLORS=['#1E4D3A','#1F3B66','#7A3E5C','#8E2F22','#A86A12','#0B0B0C'];
  var HH=48; /* hauteur d'une heure dans l'agenda */
  var CHEV='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 3l5 5-5 5"/></svg>';
  var CHECK='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>';
  var MAILIC='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5L8 9l5.5-4.5"/></svg>';
  var SMSIC='<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 2.5c3.6 0 6.5 2.3 6.5 5.2S11.6 13 8 13c-.7 0-1.4-.1-2-.3L3 14l.8-2.4C2.4 10.6 1.5 9.2 1.5 7.7 1.5 4.8 4.4 2.5 8 2.5z"/></svg>';

  var PRESETS={
    coiffure:{label:'Coiffure',shop:'Atelier Clémence',sub:'Salon de coiffure',color:'#1E4D3A',days:[0,0,1,1,1,1,1],open:540,close:1140,lunch:true,
      svc:[['Coupe femme',45,32],['Coupe homme',30,19],['Couleur et coupe',90,68],['Balayage',120,89],['Brushing',30,24],['Coupe enfant',20,13]]},
    esthetique:{label:'Esthétique',shop:'Institut Lila',sub:'Institut de beauté',color:'#7A3E5C',days:[0,0,1,1,1,1,1],open:570,close:1110,lunch:true,
      svc:[['Soin du visage',60,55],['Pose semi-permanent',45,30],['Épilation jambes',30,25],['Beauté des pieds',60,42],['Massage relaxant',60,60],['Épilation sourcils',15,10]]},
    garage:{label:'Garage',shop:'Garage des Tilleuls',sub:'Entretien et réparation',color:'#1F3B66',days:[0,1,1,1,1,1,1],open:480,close:1080,lunch:true,
      svc:[['Vidange et filtres',60,69,1],['Révision complète',120,149,1],['Montage de pneus',60,40,1],['Diagnostic',30,45],['Recharge climatisation',60,69],['Plaquettes de frein',90,89,1]]},
    toilettage:{label:'Toilettage',shop:'Toilettage Patoune',sub:'Toilettage canin',color:'#A86A12',days:[0,0,1,1,1,1,1],open:540,close:1080,lunch:true,
      svc:[['Bain et séchage',60,35,1],['Toilettage complet',120,55,1],['Tonte',90,45,1],['Démêlage',60,30],['Coupe des griffes',15,10]]}
  };
  var NAMES=['Julie M.','Sophie L.','Nadia B.','Thomas R.','Léa P.','Marc D.','Inès K.','Chloé V.','Hugo S.','Manon T.','Sarah G.','Paul F.','Emma C.','Lucas H.','Zoé A.','Karim O.','Laura N.','Antoine B.','Jade R.','Nicolas P.','Camille L.','Océane D.','Yanis M.','Pauline G.'];

  var S={}, B={}, uid=0;
  var NOW=new Date();
  function dk(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function addD(d,n){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);return x}
  function fromK(k){var p=k.split('-');return new Date(+p[0],+p[1]-1,+p[2])}
  function hm(m){return Math.floor(m/60)+':'+('0'+(m%60)).slice(-2)}
  function dur(m){if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+('0'+r).slice(-2):'')}
  function euro(s){return (s.f?'<small>dès</small>':'')+s.p+' €'}
  function euroT(s){return (s.f?'dès ':'')+s.p+' €'}
  var TODAY=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()), TK=dk(TODAY), NOWM=NOW.getHours()*60+NOW.getMinutes();
  function monday(d){var w=(d.getDay()+6)%7;return addD(d,-w)}
  function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function rng(seed){var a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function lunchS(){return 720} function lunchE(){return 780}
  function initials(){var w=S.shop.replace(/[^A-Za-zÀ-ÿ ]/g,'').trim().split(/\s+/).filter(function(x){return x.length>1||w.length===1});if(!w.length)return 'J';return ((w[0]||'J')[0]+((w[1]||'')[0]||'')).toUpperCase()}

  /* ---------- données d'exemple ---------- */
  function load(key){
    var P=PRESETS[key];
    S={preset:key,shop:P.shop,sub:P.sub,color:P.color,days:P.days.slice(),open:P.open,close:P.close,lunch:P.lunch,remind:S.remind||'veille',channel:S.channel||'mail',week:0,view:S.view||'agenda',
      services:P.svc.map(function(a){return{id:++uid,n:a[0],d:a[1],p:a[2],f:!!a[3],on:true}}),appts:[],mine:null,news:0};
    for(var o=-14;o<=35;o++){
      var d=addD(TODAY,o),k=dk(d),dow=d.getDay();
      if(!S.days[dow])continue;
      var r=rng(hash(key+k)),p=o<0?.6:o===0?.58:o<=2?.5:o<=6?.4:o<=13?.3:.18;
      var t=S.open;
      while(t<S.close){
        if(S.lunch&&t>=lunchS()&&t<lunchE()){t=lunchE();continue}
        if(r()<p){
          var tries=0,sv=null;
          while(tries++<6){var c=S.services[Math.floor(r()*S.services.length)];var e=t+c.d;
            if(e<=S.close&&!(S.lunch&&t<lunchE()&&e>lunchS())){sv=c;break}}
          if(sv){S.appts.push({id:++uid,k:k,s:t,d:sv.d,n:sv.n,c:NAMES[Math.floor(r()*NAMES.length)],src:r()<.62?'web':'tel'});t+=Math.ceil(sv.d/15)*15;if(r()<.35)t+=30;continue}
        }
        t+=30;
      }
    }
  }

  function apptsOn(k){return S.appts.filter(function(a){return a.k===k}).sort(function(a,b){return a.s-b.s})}
  function isOpen(d){return !!S.days[d.getDay()]}
  function freeSlots(k,len){
    var d=fromK(k);if(!isOpen(d)||k<TK)return [];
    var list=apptsOn(k),out=[];
    for(var t=S.open;t+len<=S.close;t+=30){
      if(k===TK&&t<NOWM+60)continue;
      if(S.lunch&&t<lunchE()&&t+len>lunchS())continue;
      var busy=list.some(function(a){return t<a.s+a.d&&a.s<t+len});
      if(!busy)out.push(t);
    }
    return out;
  }

  /* ---------- habillage ---------- */
  function applyBrand(){
    document.documentElement.style.setProperty('--brand',S.color);
    document.querySelectorAll('[data-shop]').forEach(function(e){e.textContent=S.shop});
    document.querySelectorAll('[data-ini]').forEach(function(e){e.textContent=initials()});
    $('urlT').textContent='rdv.jodevdigital.com/'+S.shop.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,18);
  }

  /* ---------- téléphone ---------- */
  var cur=1;
  function go(n,dir){
    var from=$('pv'+cur),to=$('pv'+n);
    from.classList.remove('on','fwd','back');
    to.classList.remove('fwd','back');void to.offsetWidth;
    to.classList.add('on',dir<0?'back':'fwd');to.scrollTop=0;cur=n;
    dock();
  }
  function shopHead(){
    var d=TODAY,open=isOpen(d),closed=!open||NOWM>=S.close;
    var st=closed?'<i class="cl"></i>Fermé · réservez en ligne 24 h/24':'<i></i>Ouvert aujourd\'hui · '+hm(S.open)+' – '+hm(S.close);
    return '<div class="shop"><span class="avatar">'+esc(initials())+'</span><div><b>'+esc(S.shop)+'</b><small>'+st+'</small></div></div>';
  }
  function stepBar(n){var h='<div class="steps">';for(var i=1;i<=3;i++)h+='<i class="'+(i<=n?'on':'')+'"></i>';return h+'</div>'}
  function backB(){return '<button type="button" class="back-b" data-back><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 3L5 8l5 5"/></svg>Retour</button>'}
  function svcById(id){for(var i=0;i<S.services.length;i++)if(S.services[i].id===id)return S.services[i];return null}

  function renderP1(flashId){
    var h=shopHead()+stepBar(1)+'<div class="ph">Choisissez une prestation</div><div class="phs">Paiement sur place, le jour du rendez-vous.</div><div class="svcs">';
    var on=S.services.filter(function(s){return s.on});
    on.forEach(function(s){h+='<button type="button" class="svc'+(s.id===flashId?' new':'')+'" data-svc="'+s.id+'"><div><b>'+esc(s.n)+'</b><span>'+dur(s.d)+'</span></div><em>'+euro(s)+'</em>'+CHEV+'</button>'});
    if(!on.length)h+='<div class="none">Aucune prestation en ligne pour le moment.</div>';
    $('pv1').innerHTML=h+'</div>';
  }
  function renderP2(){
    var s=svcById(B.svc);if(!s){go(1,-1);return}
    var h=backB()+stepBar(2)+'<div class="chip-svc"><i>'+CHECK+'</i>'+esc(s.n)+' · '+dur(s.d)+'</div><div class="ph">Choisissez votre créneau</div><div class="dstrip" id="dstrip">';
    var first=null;
    for(var o=0;o<14;o++){
      var d=addD(TODAY,o),k=dk(d),fs=freeSlots(k,s.d),open=isOpen(d);
      if(fs.length&&!first)first=k;
      var lab=!open?'fermé':!fs.length?'complet':fs.length>8?'<i></i><i></i><i></i>':fs.length>3?'<i></i><i></i>':'<i></i>';
      h+='<button type="button" class="dd" data-day="'+k+'"'+(fs.length?'':' disabled')+' aria-pressed="'+(B.day===k)+'"><small>'+(o===0?'auj.':DJ[d.getDay()])+'</small><b>'+d.getDate()+'</b><em>'+lab+'</em></button>';
    }
    h+='</div>';
    if(!B.day||!freeSlots(B.day,s.d).length){B.day=first;B.time=null}
    if(B.day){
      h=h.replace('data-day="'+B.day+'" aria-pressed="false"','data-day="'+B.day+'" aria-pressed="true"');
      var fs2=freeSlots(B.day,s.d),am=fs2.filter(function(t){return t<720}),pm=fs2.filter(function(t){return t>=720});
      if(B.time!=null&&fs2.indexOf(B.time)<0)B.time=null;
      var dd=fromK(B.day),j=0;
      function grid(lbl,arr){if(!arr.length)return '';var g='<div class="slab">'+lbl+'</div><div class="slots">';arr.forEach(function(t){g+='<button type="button" class="sl" data-t="'+t+'" aria-pressed="'+(B.time===t)+'" style="animation-delay:'+(j++*18)+'ms">'+hm(t)+'</button>'});return g+'</div>'}
      h+=grid('Matin · '+DJL[dd.getDay()]+' '+dd.getDate()+' '+MO[dd.getMonth()],am)+grid('Après-midi',pm);
    }else h+='<div class="none">Plus aucun créneau dans les 15 prochains jours.</div>';
    $('pv2').innerHTML=h;
    var sel=$('pv2').querySelector('.dd[aria-pressed=true]');
    if(sel){var st=$('dstrip');if(sel.offsetLeft-st.offsetLeft+60>st.clientWidth)st.scrollLeft=sel.offsetLeft-st.offsetLeft-14}
  }
  function contactLabel(){return S.channel==='sms'?'Téléphone portable':'E-mail'}
  function renderP3(){
    var s=svcById(B.svc),d=fromK(B.day);
    var h=backB()+stepBar(3)+'<div class="ph">Vos coordonnées</div><div class="phs">Pour vous envoyer la confirmation et le rappel.</div>';
    h+='<div class="sum"><div><span>Prestation</span><b>'+esc(s.n)+'</b></div><div><span>Le</span><b>'+DJL[d.getDay()]+' '+d.getDate()+' '+MOL[d.getMonth()]+'</b></div><div><span>À</span><b>'+hm(B.time)+' · '+dur(s.d)+'</b></div><div><span>Prix</span><b>'+euroT(s)+', sur place</b></div></div>';
    h+='<div class="pf"><label for="pName">Prénom et nom</label><input class="inp" id="pName" value="'+esc(B.name)+'" autocomplete="off"><label for="pCt">'+contactLabel()+'</label><input class="inp" id="pCt" value="'+esc(S.channel==='sms'?B.tel:B.mail)+'" autocomplete="off"></div>';
    h+='<div class="chk"><i>'+CHECK+'</i><span>Recevoir un rappel '+remWhen()+' par '+(S.channel==='sms'?'SMS':'e-mail')+'.</span></div><p class="fine">Exemple : aucune donnée n\'est envoyée depuis cette démo.</p>';
    $('pv3').innerHTML=h;
    $('pName').addEventListener('input',function(){B.name=this.value});
    $('pCt').addEventListener('input',function(){if(S.channel==='sms')B.tel=this.value;else B.mail=this.value});
  }
  function remWhen(){return S.remind==='veille'?'la veille à 18 h':S.remind==='matin'?'le matin à 8 h':'2 h avant'}
  function remDate(a){
    var d=fromK(a.k);
    if(S.remind==='veille'){var p=addD(d,-1);return {d:p,m:1080}}
    if(S.remind==='matin')return {d:d,m:480};
    return {d:d,m:Math.max(0,a.s-120)};
  }
  function renderP4(){
    var a=S.mine,s=svcById(B.svc)||{n:a.n},d=fromK(a.k),burst='';
    for(var i=0;i<10;i++)burst+='<i style="--a:'+(i*36)+'deg"></i>';
    var h='<div class="ok-wrap"><div class="okc"><span class="burst">'+burst+'</span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32"/><path d="M20 33l8 8 16-17"/></svg></div><h4>C\'est réservé&nbsp;!</h4><p>Confirmation envoyée à '+esc(S.channel==='sms'?B.tel:B.mail)+'</p></div>';
    h+='<div class="tick"><div class="calic"><small>'+MO[d.getMonth()].replace('.','')+'</small><b>'+d.getDate()+'</b><span>'+DJL[d.getDay()]+'</span></div><div class="tick-r"><b>'+hm(a.s)+' – '+hm(a.s+a.d)+'</b><span>'+esc(a.n)+'</span><small>'+esc(S.shop)+' · '+euroT(s.p!=null?s:{p:'',f:0})+'</small></div></div>';
    h+='<div class="remline"><span class="ri">'+(S.channel==='sms'?SMSIC:MAILIC)+'</span><div><b>Rappel '+remWhen()+'</b><br><span>Par '+(S.channel==='sms'?'SMS':'e-mail')+', avec un lien pour annuler.</span></div></div>';
    $('pv4').innerHTML=h;
  }
  function dock(){
    var b=$('dockBtn'),on=false;
    if(cur===2&&B.time!=null){var d=fromK(B.day);b.innerHTML='Continuer <small>· '+DJ[d.getDay()]+' '+d.getDate()+' à '+hm(B.time)+'</small>';b.className='pbtn brand';on=true}
    else if(cur===3){b.innerHTML='Confirmer le rendez-vous';b.className='pbtn brand';on=true}
    else if(cur===4){b.innerHTML='Voir le rappel '+(S.remind==='veille'?'de la veille':S.remind==='matin'?'du matin':'2 h avant');b.className='pbtn';on=true}
    $('dock').classList.toggle('on',on);
  }
  function renderPhone(){
    if(cur===1)renderP1();else if(cur===2)renderP2();else if(cur===3)renderP3();else renderP4();
    dock();
  }

  $('appv').addEventListener('click',function(e){
    var t=e.target.closest('button');if(!t)return;
    if(t.hasAttribute('data-back')){if(cur===2){go(1,-1);renderP1()}else if(cur===3){renderP2();go(2,-1)}return}
    if(t.dataset.svc){B.svc=+t.dataset.svc;B.time=null;renderP2();go(2,1);return}
    if(t.dataset.day){B.day=t.dataset.day;B.time=null;renderP2();dock();return}
    if(t.dataset.t){B.time=+t.dataset.t;$('pv2').querySelectorAll('.sl').forEach(function(x){x.setAttribute('aria-pressed',x===t)});dock();return}
    if(t.id==='dockBtn'){
      if(cur===2){renderP3();go(3,1)}
      else if(cur===3)confirmBooking(t);
      else if(cur===4)showLock();
    }
  });

  function confirmBooking(btn){
    var s=svcById(B.svc);
    if(freeSlots(B.day,s.d).indexOf(B.time)<0){ptoast('Ce créneau vient d\'être pris. Choisissez-en un autre.');renderP2();go(2,-1);return}
    var nm=(B.name||'Client').trim().split(/\s+/),short=nm[0]+(nm[1]?' '+nm[1][0].toUpperCase()+'.':'');
    var a={id:++uid,k:B.day,s:B.time,d:s.d,n:s.n,c:short,src:'web',mine:true,fresh:true};
    if(S.mine&&S.mine.fresh)S.mine.fresh=false;
    S.appts.push(a);S.mine=a;S.news++;
    var w=Math.round((monday(fromK(a.k))-monday(TODAY))/(7*864e5));
    var src=btn.getBoundingClientRect();
    S.week=w;showView('agenda');
    renderCal(a.id);renderKpis(true);renderResa(a.id);renderRem();
    var cnt=$('cnt');cnt.textContent=S.news;cnt.classList.add('on');
    renderP4();go(4,1);
    var tgt=document.querySelector('.ev[data-id="'+a.id+'"]');
    var d=fromK(a.k);
    dtoast('Nouvelle réservation en ligne',short+' · '+a.n+' · '+DJ[d.getDay()]+' '+d.getDate()+' à '+hm(a.s));
    if(tgt)fly(src,tgt,hm(a.s));
  }

  function fly(src,tgt,label){
    var r=tgt.getBoundingClientRect(),vh=innerHeight,vw=innerWidth;
    var visible=r.top>0&&r.bottom<vh&&r.left>0&&r.right<vw;
    if(reduce||!visible||!document.body.animate||vw<1100){land(tgt);return}
    tgt.style.opacity='0';
    var el=document.createElement('div');el.className='fly';el.textContent=label;document.body.appendChild(el);
    var w=el.offsetWidth,h=el.offsetHeight;
    var x0=src.left+src.width/2-w/2,y0=src.top+src.height/2-h/2,x1=r.left+r.width/2-w/2,y1=r.top+Math.min(r.height,24)/2-h/2;
    var cx=(x0+x1)/2,cy=Math.min(y0,y1)-160,kf=[],N=24;
    function pt(t){var u=1-t;return[u*u*x0+2*u*t*cx+t*t*x1,u*u*y0+2*u*t*cy+t*t*y1]}
    for(var i=0;i<=N;i++){var t=i/N,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,p=pt(e),sc=1+Math.sin(Math.PI*t)*.35;kf.push({transform:'translate('+p[0]+'px,'+p[1]+'px) scale('+(i===N?.7:sc)+')',opacity:i===N?.2:1})}
    var an=el.animate(kf,{duration:1050,easing:'linear'});
    for(var j=1;j<7;j++)(function(j){var dot=document.createElement('i');dot.className='trail';document.body.appendChild(dot);
      var kk=kf.map(function(f){return{transform:f.transform.replace(/scale\([^)]*\)/,'scale('+(1-j*.12)+')').replace(/translate\(([-\d.]+)px,([-\d.]+)px\)/,function(m,a,b){return 'translate('+(+a+w/2)+'px,'+(+b+h/2)+'px)'}),opacity:.5-j*.06}});
      var ad=dot.animate(kk,{duration:1050,delay:j*28,easing:'linear'});ad.onfinish=function(){dot.remove()}})(j);
    an.onfinish=function(){el.remove();tgt.style.opacity='';land(tgt)};
  }
  function land(tgt){tgt.classList.remove('land');void tgt.offsetWidth;tgt.classList.add('land')}

  var ptT;function ptoast(m){var t=$('ptoast');t.textContent=m;t.classList.add('on');clearTimeout(ptT);ptT=setTimeout(function(){t.classList.remove('on')},2600)}
  var dtT;function dtoast(a,b){$('dtT').textContent=a;$('dtS').textContent=b;var t=$('dtoast');t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(dtT);dtT=setTimeout(function(){t.classList.remove('on')},4200)}

  /* écran verrouillé */
  function showLock(){
    var a=S.mine;if(!a)return;
    var r=remDate(a),d=fromK(a.k),sms=S.channel==='sms';
    var sameDay=dk(r.d)===a.k;
    $('lkD').textContent=DJL[r.d.getDay()].charAt(0).toUpperCase()+DJL[r.d.getDay()].slice(1)+' '+r.d.getDate()+' '+MOL[r.d.getMonth()];
    $('lkT').textContent=hm(r.m);$('sbT').textContent=hm(r.m);
    var when=sameDay?'aujourd\'hui à '+hm(a.s):'demain, '+DJL[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]+' à '+hm(a.s);
    $('notif').innerHTML='<div class="nh"><span class="ap '+(sms?'s':'m')+'">'+(sms?SMSIC:MAILIC)+'</span><b>'+(sms?'Messages':'Mail')+'</b><span>maintenant</span></div><div class="nt">'+esc(S.shop)+'</div><div class="nb">Rappel : '+when+', '+esc(a.n.toLowerCase())+'. Un empêchement ? Annulez en un clic.</div>';
    $('nacts').style.display='';$('lkRes').className='lk-res';
    var L=$('lock');L.classList.remove('in');L.classList.add('on');$('screen').classList.add('dark');
    setTimeout(function(){L.classList.add('in')},reduce?0:650);
  }
  function hideLock(){$('lock').classList.remove('on','in');$('screen').classList.remove('dark');$('sbT').textContent='9:41'}
  $('lkBack').addEventListener('click',function(){hideLock();B.svc=null;B.day=null;B.time=null;renderP1();go(1,-1)});
  $('nOk').addEventListener('click',function(){
    var a=S.mine;a.conf=true;
    $('nacts').style.display='none';
    var r=$('lkRes');r.innerHTML='<b>Merci, à bientôt&nbsp;!</b><span>Votre venue est confirmée. '+esc(S.shop)+' le voit dans son agenda.</span>';r.className='lk-res on';
    renderCal();renderResa(a.id);dtoast('Venue confirmée',a.c+' · '+a.n+' à '+hm(a.s));
  });
  $('nCx').addEventListener('click',function(){
    var a=S.mine;
    $('nacts').style.display='none';
    var r=$('lkRes');r.innerHTML='<b>Rendez-vous annulé</b><span>Le créneau de '+hm(a.s)+' est de nouveau libre pour un autre client.</span><button type="button" id="lkAgain">Reprendre un rendez-vous</button>';r.className='lk-res on';
    $('lkAgain').onclick=function(){hideLock();B.time=null;renderP2();go(2,-1)};
    cancelAppt(a,true);
  });
  function cancelAppt(a,byClient){
    var el=document.querySelector('.ev[data-id="'+a.id+'"]');
    var done=function(){S.appts=S.appts.filter(function(x){return x!==a});if(S.mine===a)S.mine=null;renderCal();renderKpis(false);renderResa();renderRem();if(cur===2)renderP2()};
    if(byClient){var d=fromK(a.k);dtoast('Rendez-vous annulé par le client',a.c+' · '+DJ[d.getDay()]+' '+d.getDate()+' à '+hm(a.s)+' : créneau libéré')}
    if(el&&!reduce){el.classList.add('cx');setTimeout(done,320)}else done();
  }

  /* ---------- espace commerçant ---------- */
  function showView(v){
    S.view=v;
    document.querySelectorAll('#sideNav button').forEach(function(b){b.setAttribute('aria-current',b.dataset.v===v)});
    document.querySelectorAll('.view').forEach(function(x){x.classList.toggle('on',x.dataset.view===v)});
    closePop();
    if(v==='resa'){S.news=0;$('cnt').classList.remove('on')}
  }
  $('sideNav').addEventListener('click',function(e){var b=e.target.closest('button');if(b)showView(b.dataset.v)});

  function baseWeek(){return (TODAY.getDay()===0&&!S.days[0])?1:0}
  function weekDays(){
    var m=addD(monday(TODAY),S.week*7),out=[];
    for(var i=0;i<7;i++){var d=addD(m,i);if(i===6&&!S.days[0])continue;out.push(d)}
    return out;
  }
  function renderCal(landId){
    var days=weekDays(),H=HH,span=S.close-S.open,ht=span/60*H;
    var m0=days[0],m1=days[days.length-1];
    $('wkL').textContent=m0.getDate()+(m0.getMonth()!==m1.getMonth()?' '+MO[m0.getMonth()]:'')+' – '+m1.getDate()+' '+MO[m1.getMonth()];
    var cal=$('cal');cal.style.setProperty('--cols',days.length);cal.style.setProperty('--hh',H+'px');
    var h='<div></div>';
    days.forEach(function(d){h+='<div class="'+(dk(d)===TK?'td':'')+'">'+DJ[d.getDay()]+' <b>'+d.getDate()+'</b></div>'});
    $('calH').innerHTML=h;
    var b='<div class="tcol" style="height:'+ht+'px">';
    for(var t=Math.ceil((S.open+1)/60)*60;t<S.close;t+=60)b+='<span style="top:'+((t-S.open)/60*H)+'px">'+hm(t)+'</span>';
    b+='</div>';
    days.forEach(function(d){
      var k=dk(d),open=isOpen(d),past=k<TK;
      b+='<div class="dcol'+(open?'':' closed')+(past?' past':'')+'" data-k="'+k+'" style="height:'+ht+'px">';
      if(open){
        if(S.lunch)b+='<div class="lunch" style="top:'+((lunchS()-S.open)/60*H)+'px;height:'+((lunchE()-lunchS())/60*H)+'px"></div>';
        if(k===TK&&NOWM>S.open){var y=Math.min(NOWM,S.close)-S.open;b+='<div class="pastov" style="height:'+(y/60*H)+'px"></div>';if(NOWM<S.close)b+='<div class="now" style="top:'+(y/60*H)+'px"></div>'}
        apptsOn(k).forEach(function(a){
          var top=(a.s-S.open)/60*H+1,hh=a.d/60*H-2;if(a.s+a.d<=S.open||a.s>=S.close)return;
          var cls='ev '+(a.src==='off'?'off':a.mine?'mine':a.src)+(a.id===landId?' land':'');
          var inner=a.src==='off'?'<b>Bloqué</b>':hh>=34?'<b><span class="t">'+hm(a.s)+'</span>'+esc(a.c)+(a.conf?' ✓':'')+'</b><span>'+esc(a.n)+'</span>':'<b><span class="t">'+hm(a.s)+'</span>'+esc(a.c)+'</b>';
          b+='<div class="'+cls+'" data-id="'+a.id+'" style="top:'+top+'px;height:'+hh+'px">'+inner+'</div>';
        });
      }
      b+='</div>';
    });
    $('calB').innerHTML=b;
    renderKpis(false);
  }
  var lastK={};
  function renderKpis(bump){
    var days=weekDays(),keys=days.map(dk),list=S.appts.filter(function(a){return keys.indexOf(a.k)>=0&&a.src!=='off'&&isOpen(fromK(a.k))});
    var web=list.filter(function(a){return a.src==='web'}).length,booked=0,openM=0;
    list.forEach(function(a){booked+=a.d});
    days.forEach(function(d){if(isOpen(d))openM+=S.close-S.open-(S.lunch?lunchE()-lunchS():0)});
    var sent=list.filter(function(a){var r=remDate(a);var rk=dk(r.d);return rk<TK||(rk===TK&&r.m<=NOWM)}).length;
    var v={k1:list.length,k2:web,k3:(openM?Math.round(booked/openM*100):0)+' %',k4:sent||list.length};$('k4l').textContent=sent?'Rappels envoyés':'Rappels programmés';
    Object.keys(v).forEach(function(id){var e=$(id),nv=String(v[id]);if(bump&&lastK[id]!==undefined&&lastK[id]!==nv){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');setTimeout(function(){e.classList.remove('bump')},1600)}e.textContent=nv;lastK[id]=nv});
    $('k2p').textContent=list.length?Math.round(web/list.length*100)+' %':'';
  }
  $('wkP').onclick=function(){S.week--;renderCal()};
  $('wkN').onclick=function(){S.week++;renderCal()};
  $('todayB').onclick=function(){S.week=baseWeek();renderCal()};

  /* clic dans l'agenda */
  var pop=$('pop'),popA=null;
  function closePop(){pop.classList.remove('on');popA=null}
  $('calB').addEventListener('click',function(e){
    e.stopPropagation();
    var ev=e.target.closest('.ev');
    if(ev){var id=+ev.dataset.id,a=S.appts.filter(function(x){return x.id===id})[0];if(a)openPop(a,ev);return}
    var col=e.target.closest('.dcol');if(!col||col.classList.contains('closed'))return;
    closePop();
    var r=col.getBoundingClientRect(),m=S.open+Math.floor((e.clientY-r.top)/HH*2)*30;
    if(m<S.open||m+30>S.close)return;
    if(S.lunch&&m<lunchE()&&m+30>lunchS())return;
    var k=col.dataset.k,busy=apptsOn(k).some(function(a){return m<a.s+a.d&&a.s<m+30});if(busy)return;
    var a={id:++uid,k:k,s:m,d:30,n:'Créneau bloqué',c:'',src:'off'};S.appts.push(a);
    renderCal();var el=document.querySelector('.ev[data-id="'+a.id+'"]');if(el)el.classList.add('blk-new');
    if(cur===2)renderP2();
  });
  document.addEventListener('click',function(e){if(popA&&!pop.contains(e.target))closePop()});
  function openPop(a,el){
    popA=a;var d=fromK(a.k);
    var h;
    if(a.src==='off'){h='<h6>Créneau bloqué</h6><p class="s">'+DJL[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]+', '+hm(a.s)+' – '+hm(a.s+a.d)+'</p><p class="s" style="margin:8px 0 12px">Les clients ne peuvent pas réserver ce créneau.</p><div class="acts"><button type="button" class="mbtn dark" data-act="unb">Débloquer</button></div>'}
    else{var rs=remStatus(a);
      h='<h6>'+esc(a.c)+(a.mine?' <span class="badge web" style="margin-left:4px">Nouveau</span>':'')+'</h6><p class="s">'+esc(a.n)+'</p><dl><dt>Le</dt><dd>'+DJ[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()]+'</dd><dt>Heure</dt><dd>'+hm(a.s)+' – '+hm(a.s+a.d)+'</dd><dt>Origine</dt><dd>'+(a.src==='web'?'Réservé en ligne':'Par téléphone')+'</dd><dt>Rappel</dt><dd>'+rs+'</dd>'+(a.conf?'<dt>Venue</dt><dd style="color:var(--ok)">Confirmée</dd>':'')+'</dl><div class="acts"><button type="button" class="mbtn" data-act="close">Fermer</button><button type="button" class="mbtn danger" data-act="cx">Annuler</button></div>'}
    pop.innerHTML=h;
    var cr=$('cal').getBoundingClientRect(),er=el.getBoundingClientRect();
    var x=er.right-cr.left+6,y=er.top-cr.top;
    if(x+240>cr.width)x=er.left-cr.left-242;
    if(x<4)x=4;
    y=Math.max(4,Math.min(y,cr.height-pop.offsetHeight-4));
    pop.style.left=x+'px';pop.style.top=y+'px';
    pop.classList.remove('on');void pop.offsetWidth;pop.classList.add('on');
  }
  pop.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||!popA)return;var a=popA;
    if(b.dataset.act==='close')closePop();
    if(b.dataset.act==='unb'){closePop();S.appts=S.appts.filter(function(x){return x!==a});renderCal();if(cur===2)renderP2()}
    if(b.dataset.act==='cx'){closePop();cancelAppt(a,false);if(a===S.mine&&cur===4){ptoast('Le salon a annulé ce rendez-vous. Vous avez été prévenu par e-mail.')}}
  });

  function remStatus(a){
    var r=remDate(a),rk=dk(r.d);
    if(rk<TK||(rk===TK&&r.m<=NOWM))return 'Envoyé';
    return (rk===TK?'auj.':DJ[r.d.getDay()]+' '+r.d.getDate())+' à '+hm(r.m);
  }
  function upcoming(){
    return S.appts.filter(function(a){return a.src!=='off'&&(a.k>TK||(a.k===TK&&a.s>=NOWM))&&isOpen(fromK(a.k))}).sort(function(a,b){return a.k<b.k?-1:a.k>b.k?1:a.s-b.s});
  }
  function renderResa(flashId){
    var list=upcoming().slice(0,9),h='';
    if(flashId){var f=S.appts.filter(function(x){return x.id===flashId})[0];if(f&&list.indexOf(f)<0){list.pop();list.push(f)}}
    list.forEach(function(a){var d=fromK(a.k),rs=remStatus(a);
      h+='<tr'+(a.id===flashId?' class="flash"':'')+'><td>'+(a.k===TK?'Aujourd\'hui':DJ[d.getDay()]+' '+d.getDate()+' '+MO[d.getMonth()])+'</td><td class="mono">'+hm(a.s)+'</td><td>'+esc(a.c)+(a.conf?' <span class="badge ok">Confirmé</span>':'')+'</td><td>'+esc(a.n)+'</td><td><span class="badge'+(a.src==='web'?' web':'')+'">'+(a.src==='web'?'En ligne':'Téléphone')+'</span></td><td>'+(rs==='Envoyé'?'<span class="badge ok">Envoyé</span>':'<span style="color:var(--mute);font-size:12.5px">'+rs+'</span>')+'</td></tr>'});
    $('resBody').innerHTML=h||'<tr><td colspan="6" style="color:var(--mute)">Aucun rendez-vous à venir.</td></tr>';
  }

  /* prestations */
  var DURS=[15,20,30,45,60,75,90,120,150,180];
  function renderSvc(){
    var h='';
    S.services.forEach(function(s){
      var o='';DURS.forEach(function(d){o+='<option value="'+d+'"'+(d===s.d?' selected':'')+'>'+dur(d)+'</option>'});
      h+='<tr data-sid="'+s.id+'"><td><input class="inp" data-f="n" value="'+esc(s.n)+'" maxlength="28"></td><td><select class="inp dur" data-f="d">'+o+'</select></td><td><span class="eur"><input class="inp num" data-f="p" type="number" min="0" max="999" value="'+s.p+'"></span></td><td><button type="button" class="sw-t" role="switch" aria-checked="'+s.on+'" aria-label="Proposer en ligne" data-f="on"></button></td></tr>';
    });
    $('svcBody').innerHTML=h;
  }
  function svcChange(e){
    var tr=e.target.closest('tr');if(!tr)return;var s=svcById(+tr.dataset.sid),f=e.target.dataset.f;if(!s||!f)return;
    if(f==='n')s.n=e.target.value||'Prestation';
    if(f==='d')s.d=+e.target.value;
    if(f==='p')s.p=Math.max(0,Math.min(999,+e.target.value||0));
    if(f==='on'){s.on=!s.on;e.target.setAttribute('aria-checked',s.on)}
    if(cur===1)renderP1(s.id);else if(B.svc===s.id&&(f==='on'&&!s.on)){B.svc=null;renderP1();go(1,-1)}else renderPhone();
  }
  $('svcBody').addEventListener('input',svcChange);
  $('svcBody').addEventListener('change',function(e){if(e.target.tagName==='SELECT')return;});
  $('svcBody').addEventListener('click',function(e){if(e.target.dataset.f==='on')svcChange(e)});
  $('addSvc').onclick=function(){var s={id:++uid,n:'Nouvelle prestation',d:30,p:20,f:false,on:true};S.services.push(s);renderSvc();var ins=$('svcBody').querySelectorAll('tr');var last=ins[ins.length-1].querySelector('input');last.focus();last.select();if(cur!==1){B.svc=null;go(1,-1)}renderP1(s.id)};

  /* rappels */
  function renderRem(){
    document.querySelectorAll('#remSeg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.r===S.remind)});
    document.querySelectorAll('#chSeg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===S.channel)});
    var a=upcoming()[0]||{k:dk(addD(TODAY,1)),s:630,n:S.services[0].n,c:'Julie M.'};
    var ex=S.mine||upcoming().filter(function(x){return remStatus(x)!=='Envoyé'})[0]||a,d=fromK(ex.k);
    var when=(S.remind==='veille'?'demain, ':'aujourd\'hui, ')+DJL[d.getDay()]+' '+d.getDate()+' '+MOL[d.getMonth()]+' à '+hm(ex.s);
    var first=ex.c.split(' ')[0];
    var h;
    if(S.channel==='mail'){
      h='<div class="mail"><div class="mail-h">De : <b>'+esc(S.shop)+'</b><br>Objet : <b>Rappel de votre rendez-vous</b></div><div class="mail-b"><div class="mh"><span class="avatar">'+esc(initials())+'</span>'+esc(S.shop)+'</div><p>Bonjour '+esc(first)+',<br>petit rappel de votre rendez-vous :</p><div class="card"><b>'+when.charAt(0).toUpperCase()+when.slice(1)+'</b><span>'+esc(ex.n)+'</span></div><div class="bt"><span>Je confirme</span><span>Annuler</span></div></div></div>';
    }else{
      h='<div class="sms"><small>SMS · '+esc(S.shop)+'</small><div class="bubble">'+esc(S.shop)+' : bonjour '+esc(first)+', rappel de votre rendez-vous '+when+' ('+esc(ex.n.toLowerCase())+'). Pour annuler : rdv.jodevdigital.com/a/7K2</div></div>';
    }
    $('remPrev').innerHTML=h;
    var rows='';upcoming().filter(function(x){return remStatus(x)!=='Envoyé'}).slice(0,4).forEach(function(x){rows+='<tr><td>'+esc(x.c)+'</td><td style="color:var(--mute)">'+esc(x.n)+'</td><td style="text-align:right;white-space:nowrap">'+remStatus(x)+'</td></tr>'});
    $('remBody').innerHTML=rows.replace(/<td/g,'<td style="white-space:nowrap"').replace(/style="white-space:nowrap" style="/g,'style="white-space:nowrap;')||'<tr><td style="color:var(--mute)">Aucun rappel prévu.</td></tr>';
  }
  $('remSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.remind=b.dataset.r;renderRem();renderResa();renderKpis(false);renderPhone()});
  $('chSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.channel=b.dataset.c;renderRem();renderPhone()});

  /* réglages */
  var DORD=[1,2,3,4,5,6,0],DL=['L','M','M','J','V','S','D'];
  function renderSet(){
    $('fName').value=S.shop;
    var sw='';COLORS.forEach(function(c){sw+='<button type="button" class="sw" style="background:'+c+'" data-c="'+c+'" aria-pressed="'+(c===S.color)+'" aria-label="Couleur '+c+'"></button>'});$('swatches').innerHTML=sw;
    var dh='';DORD.forEach(function(i,j){dh+='<button type="button" data-d="'+i+'" aria-pressed="'+(!!S.days[i])+'" title="'+DJL[i]+'">'+DL[j]+'</button>'});$('days').innerHTML=dh;
    var o1='',o2='';for(var t=420;t<=660;t+=30)o1+='<option value="'+t+'"'+(t===S.open?' selected':'')+'>'+hm(t)+'</option>';for(t=960;t<=1260;t+=30)o2+='<option value="'+t+'"'+(t===S.close?' selected':'')+'>'+hm(t)+'</option>';
    $('fOpen').innerHTML=o1;$('fClose').innerHTML=o2;
    $('fLunch').setAttribute('aria-checked',S.lunch);
  }
  function settingsChanged(){renderCal();renderResa();renderRem();renderPhone()}
  $('fName').addEventListener('input',function(){S.shop=this.value.trim()||'Mon commerce';applyBrand();renderPhone();renderRem()});
  $('swatches').addEventListener('click',function(e){var b=e.target.closest('.sw');if(!b)return;S.color=b.dataset.c;this.querySelectorAll('.sw').forEach(function(x){x.setAttribute('aria-pressed',x===b)});applyBrand()});
  $('days').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var i=+b.dataset.d;S.days[i]=S.days[i]?0:1;b.setAttribute('aria-pressed',!!S.days[i]);if(cur===2)B.day=null;settingsChanged()});
  $('fOpen').addEventListener('change',function(){S.open=+this.value;settingsChanged()});
  $('fClose').addEventListener('change',function(){S.close=+this.value;settingsChanged()});
  $('fLunch').addEventListener('click',function(){S.lunch=!S.lunch;this.setAttribute('aria-checked',S.lunch);settingsChanged()});

  /* choix du métier */
  var ps='';Object.keys(PRESETS).forEach(function(k){ps+='<button type="button" data-p="'+k+'" aria-pressed="false">'+PRESETS[k].label+'</button>'});$('presetSeg').innerHTML=ps;
  function setPreset(k){
    load(k);B={svc:null,day:null,time:null,name:'Camille Durand',mail:'camille.durand@exemple.fr',tel:'06 12 34 56 78'};
    document.querySelectorAll('#presetSeg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.p===k)});
    applyBrand();hideLock();$('cnt').classList.remove('on');
    S.week=baseWeek();renderSet();renderSvc();renderRem();renderResa();renderCal();
    $('pv'+cur).classList.remove('on','fwd','back');cur=1;$('pv1').classList.add('on');renderP1();dock();
    showView(S.view);
  }
  $('presetSeg').addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b.getAttribute('aria-pressed')!=='true')setPreset(b.dataset.p)});
  setPreset('coiffure');

  /* calculateur */
  var cN=$('cN'),cP=$('cP'),shown=0;
  function fmt(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
  function calc(){
    var n=+cN.value,p=+cP.value,y=n*p*12;
    cN.style.setProperty('--p',(n/20*100)+'%');cP.style.setProperty('--p',((p-10)/140*100)+'%');
    $('cNv').textContent=n;$('cPv').textContent=p+' €';$('cYl').textContent=fmt(y)+' € / an';
    var mx=Math.max(y,180);$('bL').style.width=(y/mx*100)+'%';$('bC').style.width=(180/mx*100)+'%';
    var from=shown,t0=performance.now();shown=y;
    if(reduce){$('cY').textContent=fmt(y)+' €';return}
    (function step(t){var k=Math.min(1,(t-t0)/450),e=1-Math.pow(1-k,3);$('cY').textContent=fmt(from+(y-from)*e)+' €';if(k<1)requestAnimationFrame(step)})(t0);
  }
  cN.addEventListener('input',calc);cP.addEventListener('input',calc);calc();

  /* apparitions */
  var nav=$('nav');addEventListener('scroll',function(){nav.classList.toggle('scrolled',scrollY>8)},{passive:true});
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});document.querySelectorAll('.rv').forEach(function(e){io.observe(e)})}
  else document.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')});
})();

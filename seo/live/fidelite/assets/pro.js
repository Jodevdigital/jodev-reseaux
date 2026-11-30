(function(){
  'use strict';
  // QR codes du présentoir
  if (window.qrcode) document.querySelectorAll('[data-qr]').forEach(function(el){
    var q = qrcode(0, 'M'); q.addData(el.getAttribute('data-qr')); q.make();
    el.innerHTML = q.createSvgTag({cellSize: 4, margin: 0, scalable: true});
  });
  document.querySelectorAll('[data-print]').forEach(function(b){ b.addEventListener('click', function(){ window.print(); }); });
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var t = b.getAttribute('data-copy'), old = b.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function(){
        b.textContent = b.getAttribute('data-done'); setTimeout(function(){ b.textContent = old; }, 1600);
      }).catch(function(){ window.prompt('', t); });
    });
  });
  // Couleur personnalisée : décoche les pastilles
  document.querySelectorAll('[data-color]').forEach(function(c){
    c.addEventListener('input', function(){ document.querySelectorAll('.swatches input[type=radio]').forEach(function(r){ r.checked = false; }); });
  });
  // Confirmation avant une action importante
  document.querySelectorAll('form[data-confirm]').forEach(function(f){
    f.addEventListener('submit', function(e){ if (!window.confirm(f.getAttribute('data-confirm'))) e.preventDefault(); });
  });
})();

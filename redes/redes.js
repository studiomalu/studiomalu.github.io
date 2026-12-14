(function () {
  var S = window.SM, h = '', R = S.portfolios.rubros;
  h += '<section id="redes" class="sm v3">' +
    '<div class="sm-wrap"><div class="sm-caja">';
  h += '<span class="sm-ceja">Nuevo en el estudio</span><h2>Redes, mails y portfolios.<br><span class="sm-resalte">De eso nos ocupamos.</span></h2>' +
       '<p class="sm-sub">Contenido para tus redes, mailing que sale solo y páginas para mostrar tu trabajo.</p>';
  h += '<div class="sm-tabs" role="tablist" aria-label="Servicios de redes">' +
       '<button role="tab" aria-selected="true" aria-controls="sm-p1" id="sm-t1">Redes sociales</button>' +
       '<button role="tab" aria-selected="false" aria-controls="sm-p2" id="sm-t2" tabindex="-1">Mailing</button>' +
       '<button role="tab" aria-selected="false" aria-controls="sm-p3" id="sm-t3" tabindex="-1">Portfolios</button></div>';
  h += '<div class="sm-panel" role="tabpanel" id="sm-p1" aria-labelledby="sm-t1"><div class="sm-paquetes">';
  S.paquetes.forEach(function (p) {
    h += '<article class="sm-paq' + (p.top ? ' sm-paq--top' : '') + '"><div class="sm-paq-big"><span class="sm-num">' + (p.posts + p.reels) + '</span><span>publicaciones<br>al mes</span></div>' +
      '<h3>' + p.nombre + '</h3><p class="sm-redes">' + p.redes + '</p>' +
      '<ul class="sm-ok">' + p.items.map(function (i) { return '<li>' + S.check + i + '</li>'; }).join('') + '</ul>' +
      '<div class="sm-paq-pie"><b>' + p.precio + '<small>por mes</small></b><a class="sm-btn ' + (p.top ? 'sm-btn--naranja' : 'sm-btn--tinta') + '" href="' + S.wa('Hola, me interesa el plan ' + p.nombre + ' de redes') + '">Quiero este</a></div></article>';
  });
  h += '</div></div>';
  h += '<div class="sm-panel" role="tabpanel" id="sm-p2" aria-labelledby="sm-t2" hidden><div class="sm-mailbox"><div><h3>Mailing que sale solo.</h3>' +
       '<p>Un bot manda los mails en el momento justo y nuestro equipo arma los textos y mira qué funciona. Vos no tocás nada.</p>' +
       '<p><b>' + S.mailing.precio + '</b> · incluido en Marca completa</p>' +
       '<a class="sm-btn sm-btn--tinta" href="' + S.wa('Hola, me interesa el mailing automático') + '">Quiero sumarlo</a></div>' +
       '<div class="sm-pasos">' + S.mailing.pasos.map(function (p) { return '<div>' + p + '</div>'; }).join('') + '</div></div></div>';
  h += '<div class="sm-panel" role="tabpanel" id="sm-p3" aria-labelledby="sm-t3" hidden><div class="sm-portbox"><div class="sm-rub-lista" role="tablist" aria-label="Rubros">';
  R.forEach(function (r, i) { h += '<button role="tab" data-r="' + i + '" aria-selected="' + (i ? 'false' : 'true') + '"><b>' + r.nombre + '</b><span>' + r.bajada + '</span></button>'; });
  h += '<p class="sm-precio">Pago único ' + S.portfolios.precio + '</p></div>' +
       '<div class="sm-nav"><div class="sm-nav-barra"><i></i><i></i><i></i><span class="sm-url"></span></div><div class="sm-nav-cuerpo"></div></div></div></div>';
  h += '<div class="sm-abajo">' + S.equipo(true) + '<a class="sm-btn sm-btn--tinta" href="' + S.wa('Hola, quiero info de redes y portfolios') + '">Escribinos</a></div>';
  h += '</div></div></section>';
  S.montar(h, function (raiz) {
    var tabs = raiz.querySelectorAll('.sm-tabs [role=tab]');
    function elegir(t) {
      tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; raiz.querySelector('#' + b.getAttribute('aria-controls')).hidden = !on; });
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { elegir(b); });
      b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); elegir(n); } });
    });
    var cuerpo = raiz.querySelector('.sm-nav-cuerpo'), url = raiz.querySelector('.sm-url');
    function rubro(i) {
      var r = R[i], oscuro = i === 1;
      raiz.querySelectorAll('.sm-rub-lista [role=tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-r') == i); });
      url.textContent = r.titulo.toLowerCase().replace(/[^a-z]+/g, '') + '.com.ar';
      cuerpo.innerHTML = '<h3>' + r.titulo + '</h3><p>' + r.sub + '</p>' + S.galeria(r.tono, i === 2) +
        '<div class="sm-nav-puntos">' + r.puntos.map(function (p) { return '<span>' + p + '</span>'; }).join('') + '</div>';
      cuerpo.style.background = oscuro ? '#141416' : '#fff'; cuerpo.style.color = oscuro ? '#f2ede6' : '#16233a';
      S.pintar(cuerpo);
    }
    raiz.querySelectorAll('.sm-rub-lista [role=tab]').forEach(function (b) { b.addEventListener('click', function () { rubro(+b.getAttribute('data-r')); }); });
    rubro(0);
  });
})();

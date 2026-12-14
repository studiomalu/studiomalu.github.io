/* Contenido compartido por las 3 versiones. Precios confirmados 09/12/2026 (20% abajo del mercado). */
window.SM = {
  wa: function (t) { return 'https://wa.me/5491150196418?text=' + encodeURIComponent(t); },
  paquetes: [
    { nombre: 'Presencia', para: 'Para estar activo sin pensarlo.', precio: '$160.000', posts: 8, reels: 0,
      redes: 'Instagram + Facebook',
      items: ['8 posteos al mes', '2 historias por semana', 'Calendario del mes para aprobar', 'Diseño con tu marca'] },
    { nombre: 'Crecimiento', para: 'Para sumar seguidores y consultas.', precio: '$280.000', posts: 12, reels: 4, top: true,
      redes: 'Instagram, Facebook y TikTok',
      items: ['12 posteos + 4 reels al mes', 'Historias 3 veces por semana', 'Informe mensual simple'] },
    { nombre: 'Marca completa', para: 'Para que las redes vendan.', precio: '$440.000', posts: 20, reels: 8,
      redes: 'Todas las redes que uses',
      items: ['20 posteos + 8 reels al mes', 'Historias todos los días', 'Publicidad paga (la pauta va aparte)', 'Mailing automático incluido'] }
  ],
  mailing: {
    precio: 'desde $60.000/mes',
    pasos: ['Alguien deja su mail', 'Le llega la bienvenida', 'Recibe la oferta del mes', 'Vuelve a comprar']
  },
  portfolios: {
    precio: 'desde $250.000',
    rubros: [
      { id: 'modelos', nombre: 'Modelos', bajada: 'Tu book online, para mandar a agencias con un link.', puntos: ['Book por sesión', 'Medidas para castings', 'Botón para contratarte'], tono: ['#d9c7b8', '#a8907f', '#6f5d52', '#e8dcd0', '#8b7466'], titulo: 'Valentina R.', sub: 'Modelo · Buenos Aires' },
      { id: 'tatuajes', nombre: 'Estudios de tatuaje', bajada: 'Tus trabajos ordenados por estilo, y turnos por WhatsApp.', puntos: ['Galería por estilo y artista', 'Flashes disponibles', 'Turnos y seña por WhatsApp'], tono: ['#1d1d1f', '#3a3a3c', '#5b2a1e', '#2b2b2e', '#7a3b26'], titulo: 'Tinta Norte', sub: 'Estudio de tatuajes' },
      { id: 'actores', nombre: 'Actores', bajada: 'Tu reel, tus trabajos y tu CV en una página de presentación.', puntos: ['Reel y videos destacados', 'CV y trabajos', 'Contacto de tu representante'], tono: ['#24324a', '#3c4f6e', '#c08a3e', '#1a2436', '#5d7091'], titulo: 'Tomás Herrera', sub: 'Actor · Teatro y TV' }
    ]
  }
};

/* Inserta la sección después de "Servicios" y suma "Redes" al menú. */
window.SM.montar = function (html, alListo) {
  var n = 0;
  var t = setInterval(function () {
    var s = document.getElementById('servicios'), p = document.getElementById('precios');
    if ((!s || !p) && ++n < 100) return;
    clearInterval(t);
    if (!s || document.getElementById('redes')) return;
    if (window.SM.sep) s.insertAdjacentHTML('afterend', window.SM.sep);
    (p || s).insertAdjacentHTML('afterend', html);
    var link = Array.prototype.find.call(document.querySelectorAll('header a'), function (a) { return /Equipo/.test(a.textContent); });
    if (link && !document.querySelector('header a[href="#redes"]')) {
      var nuevo = link.cloneNode(true); nuevo.textContent = 'Redes'; nuevo.setAttribute('href', '#redes');
      link.parentNode.insertBefore(nuevo, link);
    }
    if (alListo) alListo(document.getElementById('redes'));
  }, 100);
};

window.SM.equipo = function (claro) {
  return '<div class="sm-quienes' + (claro ? ' sm-quienes--claro' : '') + '">' +
    '<span class="sm-caras"><img src="equipo/magali.jpg" alt=""><span class="sm-cm">CM</span><img class="sm-chica" src="equipo/matias.jpg" alt=""></span>' +
    '<span>Lo hacen <b>Magali</b> (diseño) y <b>nuestro Community Manager</b>, con Matías.</span></div>';
};

window.SM.check = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

/* Colores por JS (la CSP de la web no deja estilos en línea en el HTML). */
window.SM.galeria = function (tonos, video) {
  var h = '<div class="sm-galeria">';
  for (var i = 0; i < 6; i++) h += '<i data-c="' + tonos[i % tonos.length] + '"' + (video && i === 0 ? ' class="sm-play"' : '') + '></i>';
  return h + '</div>';
};
window.SM.pintar = function (raiz) {
  raiz.querySelectorAll('[data-c]').forEach(function (el) { el.style.background = el.getAttribute('data-c'); });
  raiz.querySelectorAll('[data-bg]').forEach(function (el) { el.style.backgroundImage = 'url(' + el.getAttribute('data-bg') + ')'; });
};

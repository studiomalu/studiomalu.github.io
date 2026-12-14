// Datos de la demo Casa Lino. Marcas, productos y precios inventados (demo de Studio malu).
// moneda: "USD" o "ARS". img: fotos/<archivo>.webp (CC0, ver CREDITOS.md)
window.RUBROS = {
  dec: {
    nombre: "Deco y muebles", marca: "Casa Lino", lema: "muebles y deco",
    color: "#7d8f7a", tinta: "#23262a", fondo: "#f1efea", fuentes: "family=Manrope:wght@200;300;400;600&family=IBM+Plex+Mono:wght@400", moneda: "ARS",
    beneficios: ["Fabricación propia", "Envío y armado incluido", "12 cuotas sin interés", "Garantía de 2 años", "Asesoría de ambientes"],
    hero: [
      { titulo: "Tu casa,<br>más tuya.", bajada: "Muebles de fabricación propia y deco elegida para durar.", fotos: ["dec-6", "dec-1", "dec-4"] },
      { titulo: "Comedores<br>para juntarse.", bajada: "Mesas y sillas a medida, en madera maciza y con armado incluido.", fotos: ["dec-3", "dec-7", "dec-5"] },
      { titulo: "Verde en<br>cada rincón.", bajada: "Macetas, plantas y objetos para darle vida a tu living.", fotos: ["dec-5", "dec-4", "dec-2"] }
    ],
    categorias: [
      { nombre: "Living", desde: 380000, img: "dec-6", palabra: "Descanso" },
      { nombre: "Comedor", desde: 210000, img: "dec-3", palabra: "Mesa" },
      { nombre: "Plantas", desde: 9500, img: "dec-4", palabra: "Verde" },
      { nombre: "Exterior", desde: 145000, img: "dec-7", palabra: "Patio" }
    ],
    productos: [
      { id: "d1", nombre: "Sofá Lino 3 cuerpos", img: "dec-6", precio: 890000, sello: "Más vendido", variantes: ["2,00 m", "2,20 m"], colores: ["#e9e4da", "#8c8f86", "#3e4a3f"], specs: { Material: "Lino y pino", Medidas: "200 × 90 cm", Armado: "Incluido", Entrega: "15 días" } },
      { id: "d2", nombre: "Juego de mesa + 2 sillas", img: "dec-1", precio: 340000, sello: "Nuevo", variantes: ["Mesa 80 cm", "Mesa 100 cm"], colores: ["#c9a27a", "#222"], specs: { Material: "Paraíso y multilaminado", Medidas: "Ø 80 cm", Armado: "Incluido", Entrega: "10 días" } },
      { id: "d3", nombre: "Maceta Cubo + suculenta", img: "dec-4", precio: 14900, sello: "Regalo", variantes: ["Chica", "Grande"], colores: ["#fafafa", "#d9cfc1"], specs: { Material: "Cemento", Medidas: "12 × 12 cm", Armado: "—", Entrega: "48 h" } },
      { id: "d4", nombre: "Mesa comedor 8 personas", img: "dec-3", precio: 760000, sello: "A medida", variantes: ["2,00 m", "2,40 m"], colores: ["#3a3a3a", "#b08b62"], specs: { Material: "Eucalipto macizo", Medidas: "200 × 95 cm", Armado: "Incluido", Entrega: "20 días" } }
    ],
    plan: { corto: "Asesoría", etiqueta: "Asesoría de ambientes", titulo: "Te ayudamos a armar el ambiente.", texto: "Contanos qué ambiente querés armar y te pasamos una propuesta con medidas y presupuesto estimado.", img: "dec-2",
      campo: "¿Qué ambiente?", opciones: [["Living completo", 1450000], ["Comedor para 6", 980000], ["Dormitorio", 1120000], ["Balcón o patio", 420000]], estado: false, cta: "Pedir propuesta" },
    faq: [
      ["¿Los muebles son de fabricación propia?", "Sí, los hacemos en nuestro taller y por eso podemos cambiar medidas y telas."],
      ["¿El envío incluye armado?", "Sí, en CABA y GBA. Al interior lo mandamos por transporte con instrucciones."],
      ["¿Cuánto tarda un mueble a medida?", "Entre 10 y 20 días hábiles según el modelo."],
      ["¿Tienen cuotas?", "12 cuotas sin interés con tarjetas bancarias, o 15% off por transferencia."],
      ["¿Puedo ver los muebles?", "Sí, en nuestro showroom de lunes a sábado de 10 a 19."]
    ]
  }
};
